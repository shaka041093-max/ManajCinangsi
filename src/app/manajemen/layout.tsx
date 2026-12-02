'use client';

import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { ManajemenSidebar } from '@/components/layout/ManajemenSidebar';
import { BottomNav } from '@/components/layout/BottomNav';
import { Toaster } from '@/components/ui/toaster';
import { Button } from '@/components/ui/button';
import { Settings, Loader2, ArrowRightLeft } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useFirestore } from '@/firebase';
import { useVillageIdentity } from '@/lib/village-identity';
import { doc, getDoc } from 'firebase/firestore';

function ManagementGuard({ children }: { children: React.ReactNode }) {
  const { auth, user, isUserLoading } = useFirebase();
  const db = useFirestore();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  useVillageIdentity();

  useEffect(() => {
    if (!isUserLoading) {
      const activeUser = user || auth?.currentUser;

      if (!activeUser) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('isAdmin');
          localStorage.removeItem('adminEmail');
          localStorage.removeItem('lastWorkspace');
        }
        setAuthorized(false);
        router.replace('/login');
        return;
      }

      const checkManagementAccess = async () => {
        const email = activeUser.email?.toLowerCase() || '';

        // 1. ISOLASI: Blokir akun Admin Absensi & Perangkat Absensi dari Manajemen Desa
        if (email.endsWith('@cinangsi.id') || email === 'admincinangsi@cinangsi.id') {
          if (db) {
            try {
              const personelSnap = await getDoc(doc(db, 'personel', activeUser.uid));
              if (personelSnap.exists()) {
                const pData = personelSnap.data();
                if (pData.role === 'perangkat') {
                  setAuthorized(false);
                  router.replace('/absensi/dashboard');
                  return;
                }
                if (pData.role === 'admin_absensi' || pData.username === 'admincinangsi') {
                  setAuthorized(false);
                  router.replace('/absensi-admin/dashboard');
                  return;
                }
              }
            } catch (err) {
              console.error('Error verifying personel in management:', err);
            }
          }

          if (email.startsWith('admincinangsi') || email === 'admin@cinangsi.id') {
            setAuthorized(false);
            router.replace('/absensi-admin/dashboard');
            return;
          }

          setAuthorized(false);
          router.replace('/absensi/dashboard');
          return;
        }

        // 2. Izinkan akun Admin Web / Manajemen Desa resmi & akun autentifikator non-warga
        const isOfficialStaff =
          email === 'desacinangsi@gmail.com' ||
          email === 'pemdesacinangsi@gmail.com';

        if (isOfficialStaff) {
          setAuthorized(true);
          return;
        }

        if (db) {
          try {
            const citizenSnap = await getDoc(doc(db, 'citizens', activeUser.uid));
            if (citizenSnap.exists()) {
              const userSnap = await getDoc(doc(db, 'users', activeUser.uid));
              const role = userSnap.exists() ? userSnap.data()?.role : null;
              if (!['admin', 'superadmin', 'admin_desa'].includes(role)) {
                if (typeof window !== 'undefined') {
                  localStorage.removeItem('isAdmin');
                  localStorage.removeItem('adminEmail');
                  localStorage.removeItem('lastWorkspace');
                }
                setAuthorized(false);
                router.replace('/login');
                return;
              }
            }
          } catch (err) {
            console.error('Error verifying management access:', err);
          }
        }

        setAuthorized(true);
      };

      checkManagementAccess();
    }
  }, [user, auth, isUserLoading, router, db]);

  if (isUserLoading || !authorized) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFB] dark:bg-[#070D14] font-sans">
        <div className="flex flex-col items-center bg-white dark:bg-[#0D1722] p-8 rounded-2xl border border-[#061E2B]/10 dark:border-white/10 shadow-sm">
          <div className="h-12 w-12 rounded-xl bg-[#EEF5F8] dark:bg-cyan-950/60 flex items-center justify-center mb-4">
            <Loader2 className="h-6 w-6 animate-spin text-[#0E7490] dark:text-cyan-300" />
          </div>
          <p className="text-xs font-bold text-[#061E2B] dark:text-slate-200 uppercase tracking-wider">
            Memverifikasi Akses Manajemen Desa...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default function ManajemenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#F8FAFB] dark:bg-[#070D14]">
        <div className="flex flex-col items-center bg-white dark:bg-[#0D1722] p-8 rounded-2xl border border-[#061E2B]/10 dark:border-white/10 shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-[#0E7490] dark:text-cyan-300" />
        </div>
      </div>
    );
  }

  return (
    <ManagementGuard>
      <SidebarProvider>
        <div className="flex min-h-screen w-full overflow-hidden bg-[#F8FAFB] dark:bg-[#070D14] font-sans transition-colors duration-300">
          <ManajemenSidebar />
          <SidebarInset className="flex-1 flex flex-col min-w-0 bg-[#F8FAFB] dark:bg-[#070D14] transition-colors duration-300">
            {/* Header Mobile */}
            <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between border-b border-cyan-300/15 bg-[#061E2B] px-4 md:hidden text-white shadow-xs">
              <div className="flex items-center gap-2">
                <SidebarTrigger className="h-9 w-9 rounded-xl bg-[#0E7490] hover:bg-[#08586e] text-white shadow-md active:scale-95 transition-all" />
                <span className="font-hero font-extrabold text-sm text-white uppercase tracking-wider">Manajemen Desa</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Link href="/admin/surat">
                  <Button variant="outline" size="sm" className="h-8 px-2.5 text-[10px] font-condensed font-extrabold uppercase text-slate-200 bg-white/5 border-cyan-300/20 hover:bg-white/10 hover:text-white gap-1 rounded-full">
                    <ArrowRightLeft className="h-3.5 w-3.5 text-cyan-300" />
                    <span className="hidden min-[380px]:inline">Web Admin</span>
                  </Button>
                </Link>
                <Button variant="ghost" size="icon" asChild className="rounded-full h-8 w-8 text-slate-300 hover:text-white hover:bg-white/10">
                  <Link href="/manajemen/settings">
                    <Settings className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-1 w-full max-w-screen-2xl mx-auto p-0 overflow-y-auto bg-white dark:bg-[#070b10] neu-canvas transition-colors duration-300">
              <div className="pb-24 md:pb-8">
                {children}
              </div>
            </main>
          </SidebarInset>
        </div>
        <BottomNav />
        <Toaster />
      </SidebarProvider>
    </ManagementGuard>
  );
}
