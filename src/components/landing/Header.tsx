'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Menu,
  ChevronDown,
  Search,
  User,
  Globe2,
  FileText,
  ChevronRight,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { NightModeSwitch } from '@/components/ui/NightModeSwitch';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Image from 'next/image';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { VillageLogoInfo } from '@/lib/types';
import { doc } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { useVillageIdentity } from '@/lib/village-identity';

interface PrimaryNavItem {
  href: string;
  label: string;
  fullLabel?: string;
  isHome?: boolean;
}

const primaryNavItems: PrimaryNavItem[] = [
  { href: '/', label: 'Home', isHome: true },
  { href: '/pelayanan-desa/', label: 'Pelayanan' },
  { href: '/profil-desa/', label: 'Profil' },
  { href: '/statistik/', label: 'Statistik' },
  { href: '/tata-kelola-desa/', label: 'Tata Kelola', fullLabel: 'Tata Kelola' },
  { href: '/BeritaDesa/', label: 'Berita' },
];

const moreLinkGroups = [
  {
    group: 'Layanan Warga',
    items: [
      { href: '/layanan-surat/', label: 'Layanan Surat Mandiri' },
      { href: '/#pbb-section', label: 'Cek Pajak PBB-P2' },
      { href: '/pengaduan/', label: 'Pengaduan Warga' },
      { href: '/nomor-penting/', label: 'Kontak & Nomor Penting' },
    ],
  },
  {
    group: 'Transparansi & Publik',
    items: [
      { href: '/pelayanan-desa?tab=agenda-desa', label: 'Agenda Kegiatan Desa' },
      { href: '/pengumuman/', label: 'Pengumuman Resmi' },
      { href: '/desa-anti-korupsi/', label: 'Desa Anti Korupsi' },
      { href: '/pemilu-pilkada/', label: 'Data Pemilu & Pilkada' },
    ],
  },
  {
    group: 'Potensi & Ekonomi',
    items: [
      { href: '/potensi-desa/', label: 'Potensi & Wisata Desa' },
      { href: '/umkm-dan-industri-kreatif/', label: 'UMKM & Produk Warga' },
    ],
  },
];

const moreLinks = moreLinkGroups.flatMap((g) => g.items);

export function Header() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const firestore = useFirestore();
  const { identity } = useVillageIdentity();
  const logoRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageLogo', 'default');
  }, [firestore]);

  const { data: logoData, isLoading: isLogoLoading } = useDoc<VillageLogoInfo>(logoRef, {
    suppressGlobalError: true,
  });

  // Pada halaman depan (/), header menggunakan desain Architectural Sculpted Dual-Wing saat scrollY <= 24,
  // dan beralih mulus ke Floating Capsule saat di-scroll atau pada halaman dalam.
  const isLanding = pathname === '/' || pathname === '';
  const isSolid = !isLanding || isScrolled;

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const brandBlock = (
    <Link
      href="/"
      className="flex items-center gap-2 sm:gap-2.5 shrink-0 transition-all hover:opacity-90 active:scale-[0.98]"
    >
      {isLogoLoading ? (
        <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-slate-200/70 dark:bg-slate-800/70 animate-pulse shrink-0" />
      ) : logoData?.logoImageUrl ? (
        <div className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl overflow-hidden p-0.5 shrink-0 bg-white/80 dark:bg-slate-800/80 border border-stone-200/80 dark:border-white/10">
          <Image
            src={logoData.logoImageUrl}
            alt="Logo Desa Cinangsi"
            width={36}
            height={36}
            className="h-full w-full object-contain pointer-events-none select-none"
            priority
          />
        </div>
      ) : (
        <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl shrink-0 bg-[#061E2B] text-white dark:bg-[#0E7490] dark:text-white">
          <Globe2 className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
        </div>
      )}
      <div className="flex flex-col text-left">
        <span className="font-hero font-extrabold tracking-[0.05em] sm:tracking-[0.06em] text-[11px] sm:text-[13px] uppercase leading-none text-[#061E2B] dark:text-white">
          {identity.sebutanDesa.toUpperCase()} {identity.namaDesa.toUpperCase()}
        </span>
        <span className="text-[7px] sm:text-[8.5px] font-hero uppercase tracking-[0.14em] sm:tracking-[0.2em] font-semibold mt-0.5 sm:mt-1 text-[#0E7490] dark:text-cyan-300">
          {identity.namaKecamatan.toUpperCase()} • {identity.namaKabupaten.toUpperCase()}
        </span>
      </div>
    </Link>
  );

  const mobileControls = (
    <div className="flex items-center gap-1.5 lg:hidden">
      <NightModeSwitch size="sm" />

      <Link
        href="/login/"
        className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full bg-[#EBF5F8] hover:bg-[#d8ecf2] dark:bg-white/10 dark:hover:bg-white/20 text-[#061E2B] dark:text-white transition-all"
        aria-label="Admin"
      >
        <User className="h-3.5 w-3.5" />
      </Link>

      <Sheet open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
        <SheetTrigger asChild>
          <button
            type="button"
            className="h-8 w-8 flex items-center justify-center rounded-full bg-[#061E2B] hover:bg-[#0E7490] dark:bg-[#0E7490] text-white transition-all cursor-pointer"
            aria-label="Buka menu navigasi"
          >
            <Menu className="h-4 w-4" />
          </button>
        </SheetTrigger>
        <SheetContent
          side="right"
          className="w-[310px] min-[400px]:w-[340px] max-w-[88vw] border-l border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#070b10] text-[#061E2B] dark:text-slate-100 p-4 min-[400px]:p-5 shadow-2xl flex flex-col justify-between overflow-y-auto"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Menu Navigasi</SheetTitle>
            <SheetDescription>Menu navigasi desa</SheetDescription>
          </SheetHeader>

          <div className="flex flex-col gap-4">
            {/* Header Brand */}
            <div className="flex items-center gap-3 pb-3.5 border-b border-slate-200/80 dark:border-white/10 pr-8">
              {logoData?.logoImageUrl ? (
                <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl overflow-hidden neu-inset p-1 border border-slate-200/80 dark:border-white/10 shrink-0">
                  <Image
                    src={logoData.logoImageUrl}
                    alt="Logo Desa Cinangsi"
                    width={36}
                    height={36}
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl neu-inset text-[#0E7490] dark:text-cyan-300 shrink-0 border border-slate-200/80 dark:border-white/10">
                  <Globe2 className="h-5 w-5" />
                </div>
              )}
              <div className="flex flex-col text-left">
                <span className="font-hero font-extrabold uppercase text-[#061E2B] dark:text-white tracking-[0.12em] text-xs sm:text-sm leading-none">
                  {identity.sebutanDesa.toUpperCase()} {identity.namaDesa.toUpperCase()}
                </span>
                <span className="text-[9px] font-hero font-bold text-[#0E7490] dark:text-cyan-300 tracking-[0.18em] uppercase mt-1">
                  {identity.namaKecamatan.toUpperCase()} • {identity.namaKabupaten.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Primary Navigation */}
            <div className="space-y-1.5">
              {primaryNavItems.map((item) => {
                const active = item.isHome
                  ? pathname === '/' || pathname === ''
                  : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileSheetOpen(false)}
                    className={cn(
                      'px-4 py-2.5 rounded-2xl text-xs font-hero font-bold uppercase tracking-wider flex items-center justify-between transition-all duration-200',
                      active
                        ? 'neu-btn-dark text-white shadow-md border-0'
                        : 'neu-btn text-[#061E2B] dark:text-slate-200 hover:text-[#0E7490]'
                    )}
                  >
                    <span>{item.label}</span>
                    {active ? (
                      <span className="w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_8px_#67e8f9]" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 opacity-40 shrink-0" />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Secondary Links Container */}
            <div className="neu-inset rounded-[22px] p-2.5 space-y-1">
              <div className="px-2.5 pt-1 pb-1">
                <p className="text-[10px] font-hero font-extrabold uppercase tracking-widest text-[#0E7490] dark:text-cyan-300">
                  Layanan &amp; Informasi
                </p>
              </div>
              {moreLinks.map((link) => {
                const active =
                  pathname.startsWith(link.href) && link.href !== '/#pbb-section';
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileSheetOpen(false)}
                    className={cn(
                      'px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-between',
                      active
                        ? 'bg-[#0E7490]/15 text-[#061E2B] dark:text-cyan-300 font-bold'
                        : 'text-slate-700 dark:text-slate-300 hover:text-[#0E7490] hover:bg-white/70 dark:hover:bg-white/5'
                    )}
                  >
                    <span className="truncate">{link.label}</span>
                    <ChevronRight className="h-3.5 w-3.5 opacity-40 shrink-0 ml-1" />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Night Mode Switch di menu mobile */}
          <div className="mt-3 flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#F3F7F9] dark:bg-white/5 border border-slate-200/80 dark:border-white/10">
            <div className="flex flex-col">
              <span className="text-xs font-hero font-bold uppercase tracking-wider text-[#061E2B] dark:text-white">
                Tampilan Malam
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Mode gelap (Night Mode)
              </span>
            </div>
            <NightModeSwitch size="sm" />
          </div>

          {/* Bottom Actions */}
          <div className="pt-3.5 border-t border-slate-200/80 dark:border-white/10 flex flex-col gap-2 mt-3">
            <Link href="/layanan-surat/" onClick={() => setMobileSheetOpen(false)}>
              <Button className="neu-btn-primary text-white w-full h-11 rounded-2xl font-hero font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 border-0 shadow-md">
                <FileText className="h-4 w-4 text-white" />
                <span>Buat Surat Mandiri</span>
              </Button>
            </Link>
            <div className="flex gap-2">
              <Link
                href="/#pbb-section"
                onClick={() => setMobileSheetOpen(false)}
                className="flex-1"
              >
                <Button
                  variant="outline"
                  className="neu-btn text-[#061E2B] dark:text-slate-200 w-full h-9 rounded-xl font-hero font-bold text-[11px] uppercase tracking-wider"
                >
                  <Search className="h-3.5 w-3.5 mr-1.5 text-[#0E7490] dark:text-cyan-300" />
                  PBB-P2
                </Button>
              </Link>
              <Link
                href="/login/"
                onClick={() => setMobileSheetOpen(false)}
                className="flex-1"
              >
                <Button
                  variant="outline"
                  className="neu-btn text-[#061E2B] dark:text-slate-200 w-full h-9 rounded-xl font-hero font-bold text-[11px] uppercase tracking-wider"
                >
                  <User className="h-3.5 w-3.5 mr-1.5 text-[#0E7490] dark:text-cyan-300" />
                  Admin
                </Button>
              </Link>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );

  /* ═════════════════════════════════════════════════════════════════════════════
     MODE 1: ARCHITECTURAL SCULPTED DUAL-WING HEADER (LANDING TOP — SESUAI CONTOH)
     Sayap kiri putih (Logo) + lekuk S-curve halus + navigasi tengah terbuka +
     lekuk S-curve halus + sayap kanan putih (CTA pill gelap + tombol bulat ↗)
     ═════════════════════════════════════════════════════════════════════════════ */
  if (!isSolid) {
    return (
      <header className="fixed top-0 left-0 z-50 w-full pointer-events-none transition-all duration-300">
        {/* Top Rim Bridge menyatu mulus dengan warna putih bersih landing page */}
        <div className="w-full h-[8px] sm:h-[12px] lg:h-[14px] bg-[#FFFFFF] dark:bg-[#070b10] pointer-events-auto" />

        <div className="relative flex items-start justify-between w-full -mt-[8px] sm:-mt-[12px] lg:-mt-[14px]">
          {/* ─── LEFT WING: LOGO TAB + S-CURVE CONNECTOR ─── */}
          <div className="relative flex items-start shrink-0 pointer-events-auto">
            <div className="h-[54px] sm:h-[64px] lg:h-[68px] pl-3.5 sm:pl-6 lg:pl-8 pr-2.5 sm:pr-5 bg-[#FFFFFF] dark:bg-[#070b10] flex items-center">
              {brandBlock}
            </div>
            {/* Kurva S-Curve halus menyambungkan Left Wing ke bibir atas */}
            <svg
              viewBox="0 0 46 68"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="h-[54px] sm:h-[64px] lg:h-[68px] w-[26px] sm:w-[40px] lg:w-[46px] shrink-0 -ml-[1px] text-white dark:text-[#070b10]"
            >
              <path
                d="M0 0H46V12C26 12 24 68 0 68V0Z"
                fill="currentColor"
              />
            </svg>
            {/* Concave fillet lembut di sudut bawah-kiri sejajar bingkai luar Hero */}
            <svg
              viewBox="0 0 22 22"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="absolute left-2 sm:left-3 lg:left-3.5 top-[54px] sm:top-[64px] lg:top-[68px] h-[18px] w-[18px] sm:h-[22px] sm:w-[22px] text-white dark:text-[#070b10] pointer-events-none"
            >
              <path d="M0 0H22C9.85 0 0 9.85 0 22V0Z" fill="currentColor" />
            </svg>
          </div>

          {/* ─── CENTER RECESSED ARCH: MINIMALIST EDITORIAL NAV LINKS ─── */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden lg:flex flex-1 items-center justify-center h-[68px] pt-2.5 px-3 xl:px-6 pointer-events-auto"
          >
            <div className="flex items-center gap-3 xl:gap-6 2xl:gap-7">
              {primaryNavItems.map((item) => {
                const isActive = item.isHome ? isLanding : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'relative font-hero text-[12.5px] xl:text-[13.5px] tracking-[0.01em] transition-all duration-200 whitespace-nowrap py-1 drop-shadow-[0_2px_8px_rgba(3,20,30,0.65)]',
                      isActive
                        ? 'text-white font-bold after:content-[""] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[2px] after:bg-cyan-300 after:rounded-full'
                        : 'text-white/90 hover:text-white font-medium'
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {/* Dropdown "Lainnya" */}
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 font-hero text-[12.5px] xl:text-[13.5px] font-medium tracking-[0.01em] text-white/90 hover:text-white transition-all outline-none whitespace-nowrap cursor-pointer py-1 drop-shadow-[0_2px_8px_rgba(3,20,30,0.65)]">
                  <span>Lainnya</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-85" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="center"
                  className="mt-3 w-64 rounded-2xl p-2.5 border border-cyan-300/20 bg-[#061E2B]/95 backdrop-blur-2xl text-white shadow-2xl space-y-2"
                >
                  {moreLinkGroups.map((group, gIdx) => (
                    <div key={group.group} className={gIdx > 0 ? 'pt-2 border-t border-white/10' : ''}>
                      <div className="px-3 pb-1 text-[10px] font-semibold tracking-wider text-cyan-300/80 uppercase">
                        {group.group}
                      </div>
                      {group.items.map((link) => (
                        <DropdownMenuItem
                          key={link.href}
                          asChild
                          className="rounded-xl px-3 py-2 text-xs font-medium text-slate-100 hover:text-cyan-300 hover:bg-white/10 focus:bg-white/10 focus:text-cyan-300 transition-colors cursor-pointer"
                        >
                          <Link href={link.href}>{link.label}</Link>
                        </DropdownMenuItem>
                      ))}
                    </div>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </nav>

          {/* ─── RIGHT WING: S-CURVE CONNECTOR + DARK CTA PILL (TANPA TOMBOL PANAH) ─── */}
          <div className="relative flex items-start shrink-0 pointer-events-auto">
            {/* Kurva S-Curve halus cermin menyambungkan bibir atas ke Right Wing */}
            <svg
              viewBox="0 0 46 68"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="h-[54px] sm:h-[64px] lg:h-[68px] w-[26px] sm:w-[40px] lg:w-[46px] shrink-0 -mr-[1px] text-white dark:text-[#070b10]"
            >
              <path
                d="M46 0H0V12C20 12 22 68 46 68V0Z"
                fill="currentColor"
              />
            </svg>

            <div className="h-[54px] sm:h-[64px] lg:h-[68px] pl-1.5 sm:pl-3.5 pr-3.5 sm:pr-6 lg:pr-8 bg-[#FFFFFF] dark:bg-[#070b10] flex items-center gap-2">
              {/* Desktop Utility & Clean Pill CTA */}
              <div className="hidden lg:flex items-center gap-1.5 xl:gap-2">
                <Link
                  href="/#pbb-section"
                  aria-label="Pencarian PBB"
                  className="h-8 w-8 flex items-center justify-center rounded-full text-slate-600 hover:text-[#0E7490] hover:bg-[#EBF5F8] dark:text-slate-300 dark:hover:text-cyan-300 dark:hover:bg-white/10 transition-all"
                  title="Cek Pajak PBB-P2"
                >
                  <Search className="h-3.5 w-3.5" />
                </Link>

                <Link
                  href="/login/"
                  aria-label="Portal Admin Desa"
                  className="h-8 w-8 flex items-center justify-center rounded-full text-slate-600 hover:text-[#0E7490] hover:bg-[#EBF5F8] dark:text-slate-300 dark:hover:text-cyan-300 dark:hover:bg-white/10 transition-all"
                  title="Portal Admin Desa"
                >
                  <User className="h-3.5 w-3.5" />
                </Link>

                <NightModeSwitch size="sm" />

                <Link
                  href="/layanan-surat/"
                  className="ml-1 inline-flex items-center justify-center h-9 xl:h-10 px-4 xl:px-5 rounded-full bg-[#061E2B] hover:bg-[#0E7490] dark:bg-[#0E7490] dark:hover:bg-cyan-400 text-white dark:hover:text-[#061E2B] font-hero font-semibold text-xs tracking-[0.02em] shadow-sm transition-all duration-200 hover:scale-[1.02] active:scale-95 whitespace-nowrap"
                >
                  Surat Mandiri
                </Link>
              </div>

              {/* Mobile Controls */}
              {mobileControls}
            </div>

            {/* Concave fillet lembut di sudut bawah-kanan sejajar bingkai luar Hero */}
            <svg
              viewBox="0 0 22 22"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="absolute right-2 sm:right-3 lg:right-3.5 top-[54px] sm:top-[64px] lg:top-[68px] h-[18px] w-[18px] sm:h-[22px] sm:w-[22px] text-white dark:text-[#070b10] pointer-events-none"
            >
              <path d="M22 0H0C12.15 0 22 9.85 22 22V0Z" fill="currentColor" />
            </svg>
          </div>
        </div>
      </header>
    );
  }

  /* ═════════════════════════════════════════════════════════════════════════════
     MODE 2: SCROLLED / INNER PAGES — FLOATING PORCELAIN CAPSULE HEADER
     ═════════════════════════════════════════════════════════════════════════════ */
  return (
    <header className="fixed top-0 left-0 z-50 w-full py-2 sm:py-3 px-2.5 sm:px-5 lg:px-8 transition-all duration-300 pointer-events-none">
      <div className="mx-auto flex items-center justify-between h-14 sm:h-[62px] max-w-7xl px-3 sm:px-4 lg:px-5 xl:px-6 rounded-full bg-white/95 dark:bg-[#070b10]/95 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 shadow-[0_12px_36px_rgba(15,23,42,0.08),0_2px_6px_rgba(15,23,42,0.03)] dark:shadow-[0_16px_48px_rgba(0,0,0,0.75)] pointer-events-auto transition-all duration-300">
        {/* Brand / Logo (Left) */}
        <div className="mr-2 xl:mr-4 shrink-0">{brandBlock}</div>

        {/* Center Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2 shrink-0">
          {primaryNavItems.map((item) => {
            const isActive = item.isHome ? isLanding : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'font-hero text-[12px] xl:text-[13px] tracking-[0.01em] transition-all px-3 py-1.5 rounded-full relative whitespace-nowrap',
                  isActive
                    ? 'bg-[#0E7490] text-white dark:bg-[#0E7490] dark:text-white font-semibold shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:text-[#0E7490] dark:hover:text-cyan-300 hover:bg-[#EBF5F8] dark:hover:bg-white/5 font-medium'
                )}
              >
                {item.label}
              </Link>
            );
          })}

          {/* Dropdown "Lainnya" */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1 font-hero text-[12px] xl:text-[13px] font-medium text-slate-700 dark:text-slate-300 hover:text-[#0E7490] dark:hover:text-cyan-300 hover:bg-[#EBF5F8] dark:hover:bg-white/5 transition-all px-3 py-1.5 rounded-full outline-none whitespace-nowrap cursor-pointer">
              <span>Lainnya</span>
              <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="mt-2 w-64 rounded-2xl p-2.5 bg-white/95 dark:bg-[#061E2B]/95 backdrop-blur-2xl border border-slate-200/90 dark:border-cyan-300/20 text-[#061E2B] dark:text-white shadow-xl space-y-2"
            >
              {moreLinkGroups.map((group, gIdx) => (
                <div key={group.group} className={gIdx > 0 ? 'pt-2 border-t border-slate-200/75 dark:border-white/10' : ''}>
                  <div className="px-3 pb-1 text-[10px] font-semibold tracking-wider text-[#0E7490] dark:text-cyan-300/80 uppercase">
                    {group.group}
                  </div>
                  {group.items.map((link) => (
                    <DropdownMenuItem
                      key={link.href}
                      asChild
                      className="rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-[#0E7490] dark:hover:text-cyan-300 hover:bg-[#EBF5F8] dark:hover:bg-white/5 focus:bg-[#EBF5F8] dark:focus:bg-white/5 transition-colors cursor-pointer"
                    >
                      <Link href={link.href}>{link.label}</Link>
                    </DropdownMenuItem>
                  ))}
                </div>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        {/* Right Action Icons + Dual CTA */}
        <div className="hidden lg:flex items-center gap-1.5 xl:gap-2 shrink-0 ml-2 xl:ml-4">
          <Link
            href="/#pbb-section"
            aria-label="Pencarian PBB"
            className="h-8 w-8 flex items-center justify-center rounded-full bg-[#F3F7F9] hover:bg-[#EBF5F8] dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 hover:text-[#0E7490] dark:text-slate-200 dark:hover:text-cyan-300 transition-all hover:scale-105 active:scale-95"
            title="Cek Pajak PBB-P2"
          >
            <Search className="h-3.5 w-3.5" />
          </Link>

          <Link
            href="/login/"
            aria-label="Masuk Akun / Admin"
            className="h-8 w-8 flex items-center justify-center rounded-full bg-[#F3F7F9] hover:bg-[#EBF5F8] dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 hover:text-[#0E7490] dark:text-slate-200 dark:hover:text-cyan-300 transition-all hover:scale-105 active:scale-95"
            title="Portal Admin Desa"
          >
            <User className="h-3.5 w-3.5" />
          </Link>

          <NightModeSwitch size="sm" />

          <Link
            href="/layanan-surat/"
            className="ml-0.5 inline-flex items-center justify-center h-9 px-4 rounded-full bg-[#061E2B] hover:bg-[#0E7490] dark:bg-[#0E7490] dark:hover:bg-cyan-400 text-white dark:hover:text-[#061E2B] font-hero font-semibold text-xs tracking-[0.02em] shadow-sm transition-all hover:scale-[1.02] active:scale-95 whitespace-nowrap"
          >
            Surat Mandiri
          </Link>
        </div>

        {/* Mobile Controls */}
        {mobileControls}
      </div>
    </header>
  );
}
