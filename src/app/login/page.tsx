'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { useToast } from '@/hooks/use-toast';
import {
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowLeft,
  Globe,
  Landmark,
  CheckCircle2,
  ArrowRight,
  LogOut,
  Building2,
  Sparkles,
  Clock,
  UserCheck,
  ShieldAlert,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { cn } from '@/lib/utils';

type WorkspaceType = 'website' | 'manajemen';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { auth, firestore, user, isUserLoading } = useFirebase();

  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [workspace, setWorkspace] = useState<WorkspaceType>('website');
  const [isAlreadyLoggedIn, setIsAlreadyLoggedIn] = useState(false);
  const [loggedInEmail, setLoggedInEmail] = useState('');
  const [isAbsensiModalOpen, setIsAbsensiModalOpen] = useState(false);

  // Periksa apakah admin benar-benar memiliki sesi Firebase Auth aktif
  useEffect(() => {
    if (isUserLoading || typeof window === 'undefined') return;

    const activeUser = user || auth?.currentUser;
    const activeEmail = activeUser?.email?.toLowerCase() || '';

    if (!activeUser || !activeEmail || activeEmail.endsWith('@cinangsi.id')) {
      localStorage.removeItem('isAdmin');
      localStorage.removeItem('adminEmail');
      localStorage.removeItem('lastWorkspace');
      setIsAlreadyLoggedIn(false);
      setLoggedInEmail('');
      return;
    }

    const verifyExistingSession = async () => {
      if (firestore) {
        try {
          const citizenSnap = await getDoc(doc(firestore, 'citizens', activeUser.uid));
          if (citizenSnap.exists()) {
            const userSnap = await getDoc(doc(firestore, 'users', activeUser.uid));
            const role = userSnap.exists() ? userSnap.data()?.role : null;
            if (!['admin', 'superadmin', 'admin_desa'].includes(role)) {
              localStorage.removeItem('isAdmin');
              localStorage.removeItem('adminEmail');
              localStorage.removeItem('lastWorkspace');
              setIsAlreadyLoggedIn(false);
              setLoggedInEmail('');
              return;
            }
          }
        } catch (err) {
          console.error('Error verifying existing session:', err);
        }
      }

      localStorage.setItem('isAdmin', 'true');
      localStorage.setItem('adminEmail', activeEmail);
      setIsAlreadyLoggedIn(true);
      setLoggedInEmail(activeEmail);
    };

    verifyExistingSession();
  }, [user, auth, isUserLoading, firestore]);

  const heroRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'heroImage', 'default');
  }, [firestore]);

  const { data: heroData } = useDoc<{ imageUrl: string }>(heroRef);
  const heroImageUrl =
    heroData?.imageUrl || 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2000';

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      toast({
        title: 'Input Belum Lengkap',
        description: 'Silakan masukkan email dan kata sandi yang terdaftar di autentifikator.',
        variant: 'destructive',
      });
      return;
    }

    // 0. ISOLASI AKSES: Cegah akun Admin Absensi & Perangkat Absensi login di Portal Admin Web / Manajemen
    if (
      cleanEmail === 'admincinangsi' ||
      cleanEmail === 'admincinangsi@cinangsi.id' ||
      cleanEmail === 'admin@cinangsi.id'
    ) {
      toast({
        title: 'Akses Ditolak di Portal Ini',
        description:
          'Akun Administrator Absensi berdiri sendiri khusus untuk presensi. Silakan gunakan Portal Admin Absensi (/absensi-admin/login).',
        variant: 'destructive',
      });
      return;
    }

    if (cleanEmail.endsWith('@cinangsi.id')) {
      toast({
        title: 'Akses Ditolak di Portal Ini',
        description:
          'Akun Perangkat Desa tidak memiliki izin ke Pengaturan Web dan Manajemen Desa. Silakan login melalui Portal Presensi Mandiri (/absensi/login).',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      if (!auth) {
        throw new Error('Layanan autentikasi Firebase belum siap. Silakan muat ulang halaman.');
      }

      const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);
      const authedEmail = userCredential.user.email?.toLowerCase() || '';

      if (authedEmail.endsWith('@cinangsi.id') || authedEmail === 'admincinangsi@cinangsi.id') {
        await auth.signOut();
        throw new Error(
          'Akun Presensi Desa / Admin Absensi tidak diperkenankan mengakses Pengaturan Web & Manajemen. Silakan login pada portal yang sesuai.'
        );
      }

      if (firestore) {
        const citizenSnap = await getDoc(doc(firestore, 'citizens', userCredential.user.uid));
        if (citizenSnap.exists()) {
          const userSnap = await getDoc(doc(firestore, 'users', userCredential.user.uid));
          const role = userSnap.exists() ? userSnap.data()?.role : null;
          if (!['admin', 'superadmin', 'admin_desa'].includes(role)) {
            await auth.signOut();
            throw new Error(
              'Akun warga tidak memiliki izin ke Pengaturan Web & Manajemen Desa. Silakan masuk melalui Portal Warga (/portal).'
            );
          }
        }
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('isAdmin', 'true');
        localStorage.setItem('adminEmail', authedEmail);
        localStorage.setItem('lastWorkspace', workspace);
      }

      toast({
        title: 'Login Berhasil',
        description:
          workspace === 'website'
            ? 'Membuka Panel Pengaturan Website Desa...'
            : 'Membuka Sistem Manajemen Operasional Desa...',
      });

      if (workspace === 'website') {
        router.push('/admin/surat');
      } else {
        router.push('/manajemen/dashboard');
      }
    } catch (error: any) {
      console.error('Firebase Login Error:', error);

      let errorMessage = 'Email atau kata sandi salah. Silakan periksa akun di autentifikator.';

      if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/wrong-password' ||
        error.code === 'auth/user-not-found'
      ) {
        errorMessage = 'Email atau kata sandi tidak cocok dengan akun terdaftar di autentifikator.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Format email yang Anda masukkan tidak valid.';
      } else if (error.code === 'auth/user-disabled') {
        errorMessage = 'Akun ini telah dinonaktifkan di Firebase Console.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Terlalu banyak percobaan gagal. Akses diblokir sementara demi keamanan.';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Gagal terhubung ke server autentikasi. Periksa koneksi internet Anda.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast({
        title: 'Akses Ditolak',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDirectNavigation = (target: WorkspaceType) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('lastWorkspace', target);
    }
    if (target === 'website') {
      router.push('/admin/surat');
    } else {
      router.push('/manajemen/dashboard');
    }
  };

  const handleLogoutSession = async () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('isAdmin');
      localStorage.removeItem('adminEmail');
      localStorage.removeItem('lastWorkspace');
    }
    if (auth) {
      await auth.signOut();
    }
    setIsAlreadyLoggedIn(false);
    toast({
      title: 'Sesi Diakhiri',
      description: 'Anda telah keluar. Silakan masukkan akun untuk login kembali.',
    });
  };

  return (
    <div className="w-full min-h-screen lg:h-screen lg:grid lg:grid-cols-12 bg-white dark:bg-[#070b10] font-sans overflow-x-hidden">
      {/* Kolom Kiri: Form Login & Pilihan Ruang Kerja */}
      <div className="lg:col-span-6 xl:col-span-6 flex flex-col justify-between p-4 sm:p-6 lg:p-6 xl:p-8 min-h-screen lg:min-h-0 lg:h-full lg:overflow-y-auto">
        {/* Topbar */}
        <div className="shrink-0 mb-3 sm:mb-4">
          <div className="flex items-center justify-between gap-2">
            <Logo />
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Tombol Absensi di Topbar */}
              <button
                type="button"
                onClick={() => setIsAbsensiModalOpen(true)}
                className="neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] sm:text-[11px] font-hero font-bold uppercase tracking-wider text-[#0E7490] transition-all cursor-pointer active:scale-95"
              >
                <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#0E7490]" />
                <span>Absensi</span>
              </button>
              <Link
                href="/"
                className="neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] sm:text-[11px] font-hero font-bold uppercase tracking-wider text-[#061E2B] hover:text-[#0E7490] transition-all cursor-pointer"
              >
                <ArrowLeft className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                <span>Web Publik</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Card Form Tengah Corporate Presentation Sheet */}
        <div className="mx-auto w-full max-w-[450px] my-auto py-2 sm:py-4">
          <div className="neu-card-elevated rounded-[28px] sm:rounded-[36px] p-5 sm:p-7 xl:p-8">
            {/* Header Form */}
            <div className="mb-4 space-y-1">
              <span className="neu-pill px-3 py-0.5 rounded-full text-[9px] sm:text-[9.5px] font-hero font-bold uppercase tracking-widest text-[#0E7490] inline-block">
                Autentikasi Aparatur Desa
              </span>
              <h1 className="text-xl sm:text-2xl font-hero font-extrabold uppercase tracking-tight text-[#061E2B] dark:text-white leading-tight">
                Portal Masuk Admin
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 font-sans font-normal leading-relaxed">
                Pilih ruang kerja yang ingin Anda kelola setelah masuk.
              </p>
            </div>

            {/* Jika sesi login sudah aktif di browser */}
            {isAlreadyLoggedIn ? (
              <div className="space-y-4 animate-in fade-in duration-300">
                <div className="neu-inset p-3.5 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="neu-convex h-9 w-9 rounded-xl text-emerald-800 flex items-center justify-center font-bold text-xs uppercase shadow-xs">
                      {loggedInEmail ? loggedInEmail.substring(0, 2).toUpperCase() : 'AD'}
                    </div>
                    <div>
                      <p className="text-xs font-sans font-bold text-slate-900 truncate max-w-[180px]">
                        {loggedInEmail || 'Administrator Aktif'}
                      </p>
                      <p className="text-[10px] text-emerald-700 font-sans font-medium">Sesi login telah terverifikasi</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogoutSession}
                    className="neu-btn h-8 px-2.5 text-[11px] text-red-600 hover:text-red-700 rounded-xl gap-1"
                  >
                    <LogOut className="h-3 w-3" />
                    Keluar
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10.5px] font-sans font-bold uppercase tracking-wider text-slate-600">
                    PILIH RUANG KERJA TUJUAN:
                  </Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleDirectNavigation('website')}
                      className="neu-convex text-left p-3.5 rounded-2xl hover:-translate-y-0.5 transition-all group flex flex-col justify-between h-32 cursor-pointer"
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="neu-pill h-8 w-8 rounded-xl text-slate-900 flex items-center justify-center shadow-xs">
                          <Globe className="h-4 w-4 text-emerald-700" />
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-emerald-700 group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <div>
                        <h3 className="font-sans font-extrabold text-xs sm:text-[13px] text-slate-900 uppercase tracking-tight">
                          Pengaturan Web
                        </h3>
                        <p className="text-[9.5px] text-slate-600 font-sans leading-tight mt-0.5">
                          CMS Berita, Pengumuman, Surat &amp; Profil
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDirectNavigation('manajemen')}
                      className="neu-convex text-left p-3.5 rounded-2xl hover:-translate-y-0.5 transition-all group flex flex-col justify-between h-32 cursor-pointer"
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="neu-pill h-8 w-8 rounded-xl text-emerald-800 flex items-center justify-center shadow-xs">
                          <Landmark className="h-4 w-4 text-emerald-700" />
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-emerald-700 group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <div>
                        <h3 className="font-sans font-extrabold text-xs sm:text-[13px] text-slate-900 uppercase tracking-tight">
                          Manajemen Desa
                        </h3>
                        <p className="text-[9.5px] text-slate-600 font-sans leading-tight mt-0.5">
                          Agenda, SPPD, Notulen AI, Drive, Absensi
                        </p>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Form Login dengan Akun Autentifikator */
              <form onSubmit={handleEmailLogin} className="space-y-3.5">
                {/* Pilihan Ruang Kerja Terpadu */}
                <div className="space-y-1">
                  <Label className="text-[10px] sm:text-[10.5px] font-sans font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
                    <span>PILIH RUANG KERJA :</span>
                    <span className="neu-pill px-2 py-0.5 rounded-full text-[9px] text-emerald-800 font-bold uppercase">
                      {workspace === 'website' ? 'Pengaturan Website' : 'Sistem Manajemen'}
                    </span>
                  </Label>
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    {/* Kartu 1: Pengaturan Website */}
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setWorkspace('website')}
                      onKeyDown={(e) => e.key === 'Enter' && setWorkspace('website')}
                      className={cn(
                        'cursor-pointer relative p-3 rounded-2xl transition-all flex flex-col justify-between text-left select-none',
                        workspace === 'website'
                          ? 'neu-convex border-2 border-emerald-600/40 shadow-sm'
                          : 'neu-inset opacity-85 hover:opacity-100'
                      )}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div
                          className={cn(
                            'h-7 w-7 rounded-lg flex items-center justify-center',
                            workspace === 'website'
                              ? 'neu-pill text-emerald-800 font-bold'
                              : 'text-slate-500'
                          )}
                        >
                          <Globe className="h-3.5 w-3.5" />
                        </div>
                        {workspace === 'website' && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 fill-emerald-600/20" />
                        )}
                      </div>
                      <div>
                        <span className="text-[11px] sm:text-xs font-sans font-extrabold uppercase tracking-tight block text-slate-900">
                          Pengaturan Web
                        </span>
                        <span className="text-[8.5px] sm:text-[9px] text-slate-500 font-sans block leading-tight mt-0.5">
                          CMS &amp; Web Publik
                        </span>
                      </div>
                    </div>

                    {/* Kartu 2: Manajemen Desa */}
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setWorkspace('manajemen')}
                      onKeyDown={(e) => e.key === 'Enter' && setWorkspace('manajemen')}
                      className={cn(
                        'cursor-pointer relative p-3 rounded-2xl transition-all flex flex-col justify-between text-left select-none',
                        workspace === 'manajemen'
                          ? 'neu-convex border-2 border-emerald-600/40 shadow-sm'
                          : 'neu-inset opacity-85 hover:opacity-100'
                      )}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div
                          className={cn(
                            'h-7 w-7 rounded-lg flex items-center justify-center',
                            workspace === 'manajemen'
                              ? 'neu-pill text-emerald-800 font-bold'
                              : 'text-slate-500'
                          )}
                        >
                          <Landmark className="h-3.5 w-3.5" />
                        </div>
                        {workspace === 'manajemen' && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 fill-emerald-600/20" />
                        )}
                      </div>
                      <div>
                        <span className="text-[11px] sm:text-xs font-sans font-extrabold uppercase tracking-tight block text-slate-900">
                          Manajemen Desa
                        </span>
                        <span className="text-[8.5px] sm:text-[9px] text-slate-500 font-sans block leading-tight mt-0.5">
                          Operasional &amp; SPPD
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Input Email Autentifikator */}
                <div className="space-y-1 pt-1">
                  <Label
                    htmlFor="email"
                    className="font-sans font-bold text-[10.5px] sm:text-[11px] uppercase tracking-wider text-slate-700 flex items-center gap-1.5"
                  >
                    <Mail className="h-3.5 w-3.5 text-emerald-700" />
                    Email Akun Autentifikator
                  </Label>
                  <div className="neu-inset rounded-2xl p-1">
                    <Input
                      id="email"
                      type="email"
                      placeholder="Masukkan email terdaftar..."
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={isLoading}
                      autoComplete="email"
                      className="h-10 border-0 bg-transparent focus-visible:ring-0 shadow-none font-medium text-xs sm:text-sm text-slate-900 placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* Input Kata Sandi */}
                <div className="space-y-1">
                  <Label
                    htmlFor="password"
                    className="font-sans font-bold text-[10.5px] sm:text-[11px] uppercase tracking-wider text-slate-700 flex items-center gap-1.5"
                  >
                    <Lock className="h-3.5 w-3.5 text-emerald-700" />
                    Kata Sandi
                  </Label>
                  <div className="neu-inset rounded-2xl p-1 relative flex items-center">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Masukkan kata sandi..."
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                      autoComplete="current-password"
                      className="h-10 pr-10 border-0 bg-transparent focus-visible:ring-0 shadow-none font-medium text-xs sm:text-sm text-slate-900 placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                      className="absolute right-3 h-8 w-8 flex items-center justify-center text-slate-400 hover:text-slate-700 focus:outline-none transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Tombol Submit Neumorphic Primary Dark */}
                <Button
                  type="submit"
                  className="neu-btn-dark w-full h-11 sm:h-12 rounded-2xl font-sans font-bold text-white uppercase tracking-wider text-xs sm:text-[12.5px] transition-all mt-3 cursor-pointer"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                      Memverifikasi...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-emerald-400" />
                      Masuk ke {workspace === 'website' ? 'Pengaturan Website' : 'Manajemen Desa'}
                    </span>
                  )}
                </Button>
              </form>
            )}

            {/* SEKSI PORTAL ABSENSI DENGAN TOMBOL ABSENSI KARYAWAN & ADMIN ABSENSI */}
            <div className="mt-4 pt-3.5 border-t border-stone-300/60 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3 w-3 text-emerald-700" />
                  <span className="text-[10px] sm:text-[10.5px] font-sans font-bold uppercase tracking-wider text-slate-800">
                    Portal Absensi Aparatur
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAbsensiModalOpen(true)}
                  className="text-[9.5px] sm:text-[10px] text-emerald-700 hover:text-emerald-900 font-sans font-bold uppercase hover:underline cursor-pointer"
                >
                  Lihat Detail &rarr;
                </button>
              </div>

              {/* DUA TOMBOL NEUMORPHIC: Absensi Karyawan & Admin Absensi */}
              <div className="grid grid-cols-2 gap-2.5">
                {/* Tombol 1: Absensi Karyawan */}
                <Link
                  href="/absensi/login"
                  className="neu-convex group relative p-3 rounded-2xl hover:-translate-y-0.5 transition-all flex flex-col justify-between text-left"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="h-7 w-7 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                      <UserCheck className="h-3.5 w-3.5" />
                    </div>
                    <ArrowRight className="h-3 w-3 text-emerald-700 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div>
                    <span className="text-[11px] sm:text-xs font-sans font-bold uppercase tracking-tight block text-slate-900 group-hover:text-emerald-900">
                      Absensi Karyawan
                    </span>
                    <span className="text-[8.5px] sm:text-[9px] text-slate-500 font-sans block leading-tight mt-0.5">
                      Presensi GPS &amp; Selfie
                    </span>
                  </div>
                </Link>

                {/* Tombol 2: Admin Absensi */}
                <Link
                  href="/absensi-admin/login"
                  className="neu-convex group relative p-3 rounded-2xl hover:-translate-y-0.5 transition-all flex flex-col justify-between text-left"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="h-7 w-7 rounded-xl bg-slate-800 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                    </div>
                    <ArrowRight className="h-3 w-3 text-slate-700 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div>
                    <span className="text-[11px] sm:text-xs font-sans font-bold uppercase tracking-tight block text-slate-900">
                      Admin Absensi
                    </span>
                    <span className="text-[8.5px] sm:text-[9px] text-slate-500 font-sans block leading-tight mt-0.5">
                      Monitoring &amp; Rekap
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center pt-2 shrink-0">
          <p className="text-[9.5px] sm:text-[10px] font-sans font-semibold uppercase tracking-widest text-slate-500">
            Pemerintah Desa Cinangsi • Terintegrasi Cloud &amp; Google Drive
          </p>
        </div>
      </div>

      {/* DIALOG POPUP: PORTAL ABSENSI APARATUR (PILIHAN KARYAWAN & ADMIN) */}
      <Dialog open={isAbsensiModalOpen} onOpenChange={setIsAbsensiModalOpen}>
        <DialogContent className="max-w-md p-6 rounded-[28px] sm:rounded-[32px] bg-white dark:bg-[#0D1722] border border-slate-200/80 dark:border-white/10 shadow-2xl">
          <DialogHeader className="space-y-1.5 pb-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-sans font-bold tracking-wide bg-[#EEF5F8] dark:bg-cyan-500/15 text-[#0E7490] dark:text-cyan-300 border border-[#0E7490]/15 dark:border-cyan-400/25">
                Layanan Presensi Desa
              </span>
            </div>
            <DialogTitle className="text-xl sm:text-2xl font-display font-semibold tracking-tight text-[#061E2B] dark:text-white">
              Pilih Portal Absensi
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-600 dark:text-slate-300 font-sans">
              Silakan pilih portal absensi aparatur desa sesuai hak akses dan kebutuhan Anda:
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 pt-2">
            {/* Pilihan 1: Absensi Karyawan */}
            <Link
              href="/absensi/login"
              onClick={() => setIsAbsensiModalOpen(false)}
              className="neu-convex flex items-start gap-3.5 p-4 rounded-2xl hover:-translate-y-0.5 transition-all group cursor-pointer"
            >
              <div className="h-11 w-11 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                <UserCheck className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-sans font-bold text-sm text-slate-900 uppercase tracking-tight">
                    Absensi Karyawan
                  </h4>
                  <span className="neu-pill text-[9px] font-sans font-bold px-2 py-0.5 rounded-full text-emerald-800 uppercase">
                    Mandiri GPS
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 font-sans leading-relaxed mt-1">
                  Masuk untuk absensi harian perangkat/staf desa menggunakan verifikasi titik radius GPS dan foto kamera secara mandiri.
                </p>
                <div className="mt-2 flex items-center gap-1 text-[11px] font-sans font-bold text-emerald-800 group-hover:translate-x-0.5 transition-transform">
                  <span>Buka Absensi Karyawan</span>
                  <ArrowRight className="h-3 w-3" />
                </div>
              </div>
            </Link>

            {/* Pilihan 2: Admin Absensi */}
            <Link
              href="/absensi-admin/login"
              onClick={() => setIsAbsensiModalOpen(false)}
              className="neu-convex flex items-start gap-3.5 p-4 rounded-2xl hover:-translate-y-0.5 transition-all group cursor-pointer"
            >
              <div className="h-11 w-11 rounded-xl bg-slate-800 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                <ShieldAlert className="h-5 w-5 text-amber-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-sans font-bold text-sm text-slate-900 uppercase tracking-tight">
                    Admin Absensi
                  </h4>
                  <span className="neu-pill text-[9px] font-sans font-bold px-2 py-0.5 rounded-full text-slate-700 uppercase">
                    Monitoring
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 font-sans leading-relaxed mt-1">
                  Dashboard monitoring kehadiran harian, input izin/sakit/dinas luar manual, verifikasi status, dan rekap laporan PDF bulanan.
                </p>
                <div className="mt-2 flex items-center gap-1 text-[11px] font-sans font-bold text-slate-800 group-hover:translate-x-0.5 transition-transform">
                  <span>Buka Admin Absensi</span>
                  <ArrowRight className="h-3 w-3" />
                </div>
              </div>
            </Link>
          </div>
        </DialogContent>
      </Dialog>

      {/* Kolom Kanan: Visual Hero / Showcase */}
      <div className="hidden lg:block lg:col-span-6 xl:col-span-6 relative bg-[#061E2B] overflow-hidden">
        <Image
          src={heroImageUrl}
          alt="Desa Cinangsi"
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover object-center opacity-40 brightness-[0.75]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#061E2B] via-[#061E2B]/65 to-[#0E7490]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#04151F] via-transparent to-[#061E2B]/40" />

        <div className="absolute bottom-12 left-10 right-10 text-white space-y-4 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-cyan-300/30 text-[10px] font-hero font-bold uppercase tracking-widest text-cyan-200">
            <Sparkles className="h-3 w-3 text-cyan-300" />
            Portal Terpadu Pengaturan &amp; Manajemen Desa
          </div>
          <h2 className="text-3xl sm:text-4xl font-hero font-extrabold uppercase tracking-tight leading-tight text-white">
            Satu Pintu Akses, Seluruh Layanan Desa Terpadu.
          </h2>
          <p className="text-xs sm:text-sm text-cyan-50/85 font-normal leading-relaxed">
            Kelola konten website publik secara mandiri atau jalankan manajemen administrasi, arsip Drive, notulensi AI, SPPD, dan presensi GPS aparatur desa dalam satu platform harmonis.
          </p>
          <div className="pt-2 flex items-center gap-3 text-[10px] font-hero font-bold uppercase tracking-widest text-cyan-200/75">
            <span>Website CMS</span>
            <span>•</span>
            <span>Manajemen Operasional</span>
            <span>•</span>
            <span>Absensi GPS</span>
          </div>
        </div>
      </div>
    </div>
  );
}