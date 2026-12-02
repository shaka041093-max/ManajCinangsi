'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Header } from '@/components/landing/Header';
import { HeroSection } from '@/components/landing/HeroSection';
import { QuickActionDock } from '@/components/landing/QuickActionDock';
import { SambutanSection } from '@/components/landing/SambutanSection';
import { BackgroundPattern } from '@/components/landing/BackgroundPattern';
import { FullpageScrollController } from '@/components/landing/FullpageScrollController';

// Skeleton transisi ringan & proporsional saat section bawah dimuat
const SectionLoader = () => (
  <div className="min-h-[360px] py-16 w-full flex items-center justify-center select-none">
    <div className="flex flex-col items-center gap-2.5">
      <div className="w-6 h-6 border-2 border-[#0E7490]/25 border-t-[#0E7490] dark:border-cyan-400/25 dark:border-t-cyan-400 rounded-full animate-spin" />
      <span className="text-[11px] font-hero font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-[0.2em]">
        Memuat Bagian...
      </span>
    </div>
  </div>
);

// Code-splitting untuk seluruh section di bawah lipatan awal (below the fold)
const ServicesSection = dynamic(
  () => import('@/components/landing/ServicesSection').then((mod) => mod.ServicesSection),
  { loading: () => <SectionLoader /> }
);
const NewsSection = dynamic(
  () => import('@/components/landing/NewsSection').then((mod) => mod.NewsSection),
  { loading: () => <SectionLoader /> }
);
const AgendaSection = dynamic(
  () => import('@/components/landing/AgendaSection').then((mod) => mod.AgendaSection),
  { loading: () => <SectionLoader /> }
);
const PbbSearchSection = dynamic(
  () => import('@/components/landing/PbbSearchSection').then((mod) => mod.PbbSearchSection),
  { loading: () => <SectionLoader /> }
);
const StatisticsSection = dynamic(
  () => import('@/components/landing/StatisticsSection').then((mod) => mod.StatisticsSection),
  { loading: () => <SectionLoader /> }
);
const AnnouncementSection = dynamic(
  () => import('@/components/landing/AnnouncementSection').then((mod) => mod.AnnouncementSection),
  { loading: () => <SectionLoader /> }
);
const UmkmSection = dynamic(
  () => import('@/components/landing/UmkmSection').then((mod) => mod.UmkmSection),
  { loading: () => <SectionLoader /> }
);
const CitizenHubSection = dynamic(
  () => import('@/components/landing/CitizenHubSection').then((mod) => mod.CitizenHubSection),
  { loading: () => <SectionLoader /> }
);
const Footer = dynamic(
  () => import('@/components/landing/Footer').then((mod) => mod.Footer),
  { loading: () => <div className="min-h-[240px]" /> }
);

/**
 * Wrapper viewport-deferred agar section di bawah lipatan layar hanya di-mount & melakukan fetch
 * saat mendekati viewport (atau saat pengguna melompat ke anchor #id).
 * Mengurangi beban TBT, ukuran DOM awal, dan jumlah request jaringan awal secara drastis.
 */
function DeferredSection({
  id,
  minHeight = 'min-h-[420px]',
  children,
}: {
  id: string;
  minHeight?: string;
  children: React.ReactNode;
}) {
  const [shouldRender, setShouldRender] = useState(false);
  const holderRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (shouldRender) return;

    // Jika URL memiliki hash menuju section ini, segera render
    if (typeof window !== 'undefined' && window.location.hash === `#${id}`) {
      setShouldRender(true);
      return;
    }

    const el = holderRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldRender(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin: '480px 0px' }
    );

    observer.observe(el);

    const onHashChange = () => {
      if (window.location.hash === `#${id}`) {
        setShouldRender(true);
      }
    };
    window.addEventListener('hashchange', onHashChange);

    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [id, shouldRender]);

  if (shouldRender) {
    return <>{children}</>;
  }

  return (
    <div
      id={id}
      ref={holderRef}
      className={`w-full ${minHeight} scroll-mt-20 sm:scroll-mt-24 snap-section`}
    />
  );
}

export default function LandingPage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#F8FAFB] dark:bg-[#070D14] text-[#061E2B] dark:text-slate-100 overflow-x-clip transition-colors duration-300">
      <BackgroundPattern />
      <FullpageScrollController />
      <Header />
      <main className="relative space-y-2 sm:space-y-4">
        {/* 1. Hero Sambutan Utama + Pintasan Layanan Instan */}
        <HeroSection />
        <QuickActionDock />

        {/* 2. Anjungan Layanan Mandiri & Alur Surat (Prioritas Akses Warga) */}
        <DeferredSection id="layanan-desa">
          <ServicesSection />
        </DeferredSection>

        {/* 3. Profil Kepemimpinan & Identitas Desa */}
        <SambutanSection />

        {/* 4. Kabar & Warta Terkini: Warta Desa Cinangsi */}
        <DeferredSection id="berita-desa">
          <NewsSection />
        </DeferredSection>

        {/* 5. Layanan Unggulan: Cek Pajak PBB-P2 Online */}
        <DeferredSection id="pbb-section">
          <PbbSearchSection />
        </DeferredSection>

        {/* 6. Agenda Kegiatan Kedinasan & Kemasyarakatan Desa */}
        <DeferredSection id="agenda-desa-section">
          <AgendaSection />
        </DeferredSection>

        {/* 7. Transparansi & Data Kependudukan */}
        <DeferredSection id="statistik-desa">
          <StatisticsSection />
        </DeferredSection>

        {/* 8. Pengumuman Resmi & Maklumat */}
        <DeferredSection id="pengumuman-desa">
          <AnnouncementSection />
        </DeferredSection>

        {/* 9. Etalase Produk UMKM & Ekonomi Kreatif Warga */}
        <DeferredSection id="umkm-desa">
          <UmkmSection />
        </DeferredSection>

        {/* 10. Pusat Partisipasi, Aspirasi & Layanan Cepat Warga */}
        <DeferredSection id="kontak-warga">
          <CitizenHubSection />
        </DeferredSection>
      </main>
      <div id="footer-desa" className="relative snap-section">
        <DeferredSection id="footer-desa-inner" minHeight="min-h-[260px]">
          <Footer />
        </DeferredSection>
      </div>
    </div>
  );
}
