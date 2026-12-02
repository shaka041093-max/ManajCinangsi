'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
} from 'lucide-react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { HeroSlide, HeroSliderInfo } from '@/lib/types';
import { normalizeLegacyVillageName } from '@/lib/village-identity';

// Kurva easing sinematik untuk transisi kamera & filmstrip horizontal
const EASE_ZOOM: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_PAN: [number, number, number, number] = [0.65, 0, 0.35, 1];

/**
 * Konstanta Kamera & Filmstrip Horizontal:
 * - CARD_PITCH_PCT = 107.5%: Jarak pusat-ke-pusat antar kartu pada filmstrip (100% lebar stage + 7.5% celah).
 * - ZOOM_SCALE_DESKTOP = 0.305: Saat kamera zoom-out ke 0.305x:
 *   • Kartu tengah menempati [34.75%, 65.25%] (lebar 30.5%)
 *   • Kartu kiri menempati  [1.96%, 32.46%]  (lebar 30.5%, celah ~28-30px)
 *   • Kartu kanan menempati [67.54%, 98.04%] (lebar 30.5%, celah ~28-30px)
 *   • Kartu ke-2 di kiri/kanan berada tepat di luar layar (< 0% dan > 100%) sehingga tampil TEPAT 3 kartu utuh!
 */
const CARD_PITCH_PCT = 107.5;
const ZOOM_SCALE_DESKTOP = 0.305;
const ZOOM_SCALE_MOBILE = 0.56;

const KEEP_UPPERCASE = new Set([
  'UMKM', 'PBB', 'PBB-P2', 'KTP', 'KK', 'RT', 'RW', 'BUMDES', 'APBD', 'APBDES', 'WIB', 'SKTM', 'SKU',
]);

/**
 * Memformat judul menjadi Title Case modern 2 baris yang rapi & proporsional:
 * - Menjaga akronim tetap kapital (UMKM, PBB-P2, RT/RW, dll.)
 * - Memecah cerdas pada kata penghubung (& / dan) atau titik keseimbangan karakter
 *   agar baris atas & bawah seimbang dan tidak pernah terpotong canggung.
 */
function formatTwoLineTitle(input: string): [string, string] {
  if (!input) return ['Desa', 'Cinangsi'];
  const trimmed = input.trim().replace(/\s+/g, ' ');
  const titleCased = /[a-z]/.test(trimmed)
    ? trimmed
    : trimmed
        .split(' ')
        .map((word) => {
          if (word === '&') return '&';
          const clean = word.replace(/[^A-Z0-9-]/gi, '').toUpperCase();
          if (KEEP_UPPERCASE.has(clean)) return word.toUpperCase();
          if (word.length <= 1) return word.toUpperCase();
          return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
        })
        .join(' ');

  const words = titleCased.split(' ').filter(Boolean);
  if (words.length === 1) return [words[0], ''];
  if (words.length === 2) return [words[0], words[1]];

  // Jika ada '&' atau 'Dan' di tengah, pecah tepat setelah '&' / sebelum kata terakhir agar rapi
  const ampIdx = words.findIndex((w, i) => (w === '&' || w.toLowerCase() === 'dan') && i > 0 && i < words.length - 1);
  if (ampIdx !== -1) {
    return [words.slice(0, ampIdx + 1).join(' '), words.slice(ampIdx + 1).join(' ')];
  }

  // Pilih titik potong 2 baris dengan selisih panjang karakter paling seimbang
  let bestSplit = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const leftLen = words.slice(0, i).join(' ').length;
    const rightLen = words.slice(i).join(' ').length;
    const diff = Math.abs(leftLen - rightLen);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSplit = i;
    }
  }
  return [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
}

function optimizeHeroImageUrl(url: string): string {
  if (!url) return url;
  if (url.includes('res.cloudinary.com') && url.includes('/image/upload/') && !url.includes('f_auto')) {
    return url.replace('/image/upload/', '/image/upload/f_auto,q_auto:good,w_1600/');
  }
  if (url.includes('images.unsplash.com') && url.includes('w=2000')) {
    return url.replace('w=2000', 'w=1400&auto=format&fit=crop');
  }
  return url;
}

const INTRO_VILLAGE_SLIDE: HeroSlide = {
  id: 'slide-intro-cinangsi',
  tag: 'Portal Resmi Desa',
  title: 'Desa Cinangsi',
  subtitle: 'Kecamatan Gandrungmangu • Kabupaten Cilacap',
  description:
    'Pusat layanan publik mandiri, keterbukaan informasi pemerintahan, serta etalase potensi alam dan karya warga Desa Cinangsi.',
  imageUrl: '/images/layanan/card_kabar_desa.jpg',
  actionText: 'Jelajahi Desa',
  actionUrl: '/profil-desa/',
};

const DEFAULT_SLIDES: HeroSlide[] = [
  INTRO_VILLAGE_SLIDE,
  {
    id: 'slide-1',
    tag: 'Layanan Mandiri',
    title: 'Pelayanan Digital',
    subtitle: 'Administrasi Surat Online 24 Jam',
    description:
      'Ajukan berbagai surat keterangan desa secara online dari rumah dengan pelacakan status transparan dan cepat.',
    imageUrl: '/images/layanan/card_surat_mandiri.jpg',
    actionText: 'Ajukan Surat',
    actionUrl: '/layanan-surat/',
  },
  {
    id: 'slide-2',
    tag: 'Pesona & Ketahanan Pangan',
    title: 'Kekayaan Alam',
    subtitle: 'Hamparan Persawahan & Potensi Agraris',
    description:
      'Kawasan agraris subur penopang ketahanan pangan yang dikelola masyarakat dengan semangat gotong royong.',
    imageUrl:
      'https://images.unsplash.com/photo-1602989106211-81de671c23a9?auto=format&fit=crop&w=1400&q=85',
    actionText: 'Lihat Potensi',
    actionUrl: '/potensi-desa/',
  },
  {
    id: 'slide-3',
    tag: 'Transparansi Data',
    title: 'Profil Desa',
    subtitle: 'Sejarah, Visi Misi & Statistik Terbuka',
    description:
      'Mengenal rekam jejak sejarah, struktur pemerintahan, serta data kependudukan dan pembangunan Desa Cinangsi.',
    imageUrl: '/images/layanan/card_statistik_data.jpg',
    actionText: 'Lihat Profil',
    actionUrl: '/profil-desa/',
  },
  {
    id: 'slide-4',
    tag: 'Ekonomi Rakyat',
    title: 'UMKM Desa',
    subtitle: 'Sentra Kreativitas & Produk Unggulan',
    description:
      'Mendorong daya saing produk lokal UMKM, kerajinan tangan, dan hasil olahan masyarakat Desa Cinangsi.',
    imageUrl: '/images/layanan/card_sentra_umkm.jpg',
    actionText: 'Jelajahi UMKM',
    actionUrl: '/umkm-dan-industri-kreatif/',
  },
];

const QUICK_LINKS = [
  { label: 'Surat Mandiri', href: '/layanan-surat/' },
  { label: 'Cek PBB-P2', href: '#pbb-section' },
  { label: 'Statistik', href: '/statistik/' },
];

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export function HeroSection() {
  // Indeks virtual kontinu (... -1, 0, 1, 2, 3, 4, 5 ...) agar transisi loop tidak pernah melompat mundur
  const [trackIndex, setTrackIndex] = useState(0);
  const [isZoomedOut, setIsZoomedOut] = useState(false);
  const [showText, setShowText] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);

  const seqRef = useRef(0);
  const trackIndexRef = useRef(0);
  const isZoomedOutRef = useRef(false);

  useEffect(() => {
    trackIndexRef.current = trackIndex;
  }, [trackIndex]);

  useEffect(() => {
    isZoomedOutRef.current = isZoomedOut;
  }, [isZoomedOut]);

  useEffect(() => {
    const checkViewport = () => {
      setIsMobileView(window.innerWidth < 640);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport, { passive: true });
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  // Batalkan sequence tertunda saat komponen unmount
  useEffect(() => {
    return () => {
      seqRef.current += 1;
    };
  }, []);

  const firestore = useFirestore();
  const sliderRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'heroSlider');
  }, [firestore]);

  const { data: sliderData } = useDoc<HeroSliderInfo>(sliderRef, {
    suppressGlobalError: true,
  });

  const slides = React.useMemo(() => {
    if (sliderData?.slides && Array.isArray(sliderData.slides) && sliderData.slides.length > 0) {
      const firestoreSlides = sliderData.slides;
      const firstTitle = (firestoreSlides[0]?.title || '').trim().toUpperCase();
      const hasVillageIntroFirst =
        firstTitle === 'DESA CINANGSI' || firstTitle.startsWith('DESA CINANGSI');

      const normalizedSlides = hasVillageIntroFirst
        ? firestoreSlides
        : [
            {
              ...INTRO_VILLAGE_SLIDE,
              imageUrl: firestoreSlides[0]?.imageUrl || INTRO_VILLAGE_SLIDE.imageUrl,
            },
            ...firestoreSlides,
          ];

      return normalizedSlides.map((s, idx) => ({
        ...s,
        id: s.id || `hero-slide-${idx}`,
        tag: normalizeLegacyVillageName(s.tag || ''),
        title: normalizeLegacyVillageName(s.title || ''),
        subtitle: normalizeLegacyVillageName(s.subtitle || ''),
        description: normalizeLegacyVillageName(s.description || ''),
        actionText: normalizeLegacyVillageName(s.actionText || ''),
        imageUrl: optimizeHeroImageUrl(
          s.imageUrl || DEFAULT_SLIDES[idx % DEFAULT_SLIDES.length]?.imageUrl
        ),
      }));
    }
    return DEFAULT_SLIDES;
  }, [sliderData]);

  const totalSlides = Math.max(slides.length, 1);
  const safeIndex = ((trackIndex % totalSlides) + totalSlides) % totalSlides;
  const activeSlide = slides[safeIndex] || slides[0];
  // Perpindahan slide ditetapkan tepat setiap 6 detik (6000ms)
  const holdDurationMs = 6000;

  const slideShortcut = React.useMemo(() => {
    const titleUpper = (activeSlide.title || '').trim().toUpperCase();
    if (titleUpper.includes('PROFIL')) {
      return {
        url: activeSlide.actionUrl || '/profil-desa/',
        text: activeSlide.actionText || 'Lihat Profil',
      };
    }
    if (titleUpper.includes('PELAYANAN') || titleUpper.includes('LAYANAN')) {
      return {
        url: activeSlide.actionUrl || '/layanan-surat/',
        text: activeSlide.actionText || 'Ajukan Surat',
      };
    }
    if (titleUpper.includes('PERTANIAN') || titleUpper.includes('POTENSI') || titleUpper.includes('ALAM')) {
      return {
        url: activeSlide.actionUrl || '/potensi-desa/',
        text: activeSlide.actionText || 'Lihat Potensi',
      };
    }
    if (titleUpper.includes('UMKM')) {
      return {
        url: activeSlide.actionUrl || '/umkm-dan-industri-kreatif/',
        text: activeSlide.actionText || 'Jelajahi UMKM',
      };
    }
    return {
      url: activeSlide.actionUrl || '/profil-desa/',
      text: activeSlide.actionText || 'Jelajahi Desa',
    };
  }, [activeSlide]);

  /**
   * Koreografi 5-Tahap Persis Prototipe Pinterest:
   * 1. Text Exit terlebih dahulu di atas foto Full-Bleed (~300ms)
   * 2. Camera Zoom-Out ke 3 kartu sejajar (kartu aktif mengecil tepat ke slot TENGAH, kartu kiri & kanan masuk dari tepi layar) (~820ms)
   * 3. Horizontal Strip Pan menggeser seluruh deretan kartu sehingga slide tujuan berada tepat di TENGAH (~780ms)
   * 4. Camera Zoom-In memperbesar kartu tengah baru ke Full-Bleed 100%, mendorong kartu kiri & kanan keluar layar (~840ms)
   * 5. Text Enter bertahap dari atas ke bawah (Baris 1 -> Baris 2 -> Deskripsi -> CTA)
   */
  const runCameraTransition = useCallback(
    async (targetVirtualIdx: number) => {
      if (slides.length <= 1) return;
      const mySeq = ++seqRef.current;
      setIsAnimating(true);

      // Tahap 1 & 2: Jika masih Full-Bleed, keluarkan teks dulu lalu Zoom-Out kamera
      if (!isZoomedOutRef.current) {
        setShowText(false);
        await sleep(250);
        if (seqRef.current !== mySeq) return;

        setIsZoomedOut(true);
        await sleep(760); // 680ms animasi zoom-out + 80ms jeda visual 3 kartu
        if (seqRef.current !== mySeq) return;
      } else {
        setShowText(false);
      }

      // Tahap 3: Geser filmstrip horizontal ke kartu tujuan (jika berbeda slot)
      if (targetVirtualIdx !== trackIndexRef.current) {
        setTrackIndex(targetVirtualIdx);
        await sleep(740); // 640ms animasi pan horizontal + 100ms settle di tengah
        if (seqRef.current !== mySeq) return;
      } else {
        await sleep(140);
        if (seqRef.current !== mySeq) return;
      }

      // Tahap 4: Zoom-In kamera dari kartu tengah baru ke Full-Bleed 100%
      setIsZoomedOut(false);
      await sleep(720);
      if (seqRef.current !== mySeq) return;

      // Tahap 5: Tampilkan teks bertahap setelah foto 100% Full-Bleed
      setShowText(true);
      setIsAnimating(false);
    },
    [slides.length]
  );

  // Autoplay loop otomatis mengikuti koreografi kamera referensi
  useEffect(() => {
    if (isAnimating || isHoverPaused || slides.length <= 1) return;

    const timer = setTimeout(() => {
      runCameraTransition(trackIndexRef.current + 1);
    }, holdDurationMs);

    return () => clearTimeout(timer);
  }, [trackIndex, isAnimating, isHoverPaused, slides.length, holdDurationMs, runCameraTransition]);

  const handleStep = useCallback(
    (delta: number) => {
      runCameraTransition(trackIndexRef.current + delta);
    },
    [runCameraTransition]
  );

  const handleJumpToSlide = useCallback(
    (targetModIdx: number) => {
      const currentVirtual = trackIndexRef.current;
      const currentMod = ((currentVirtual % totalSlides) + totalSlides) % totalSlides;
      if (targetModIdx === currentMod && !isZoomedOutRef.current) return;

      // Pilih jalur terdekat ke depan/belakang pada filmstrip
      let diff = targetModIdx - currentMod;
      if (diff > totalSlides / 2) diff -= totalSlides;
      if (diff < -totalSlides / 2) diff += totalSlides;
      runCameraTransition(currentVirtual + diff);
    },
    [totalSlides, runCameraTransition]
  );

  const handleDiscover = (e: React.MouseEvent) => {
    e.preventDefault();
    const target = document.getElementById('jelajahi-desa');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollBy({ top: window.innerHeight * 0.9, behavior: 'smooth' });
    }
  };

  // Render jendela virtual [-3 .. +3] di sekitar trackIndex agar kartu tidak pernah unmount saat bergeser
  const virtualWindow = React.useMemo(() => {
    const items: { virtualIdx: number; slide: HeroSlide; modIdx: number }[] = [];
    for (let offset = -3; offset <= 3; offset++) {
      const vIdx = trackIndex + offset;
      const mIdx = ((vIdx % totalSlides) + totalSlides) % totalSlides;
      items.push({
        virtualIdx: vIdx,
        slide: slides[mIdx] || slides[0],
        modIdx: mIdx,
      });
    }
    return items;
  }, [trackIndex, slides, totalSlides]);

  const [titleLine1, titleLine2] = formatTwoLineTitle(activeSlide.title);
  const longestLineLen = Math.max(titleLine1.length, titleLine2.length);
  const headlineSizeClass =
    longestLineLen > 15
      ? 'text-[30px] xs:text-[36px] sm:text-[46px] lg:text-[52px] xl:text-[58px]'
      : 'text-[36px] xs:text-[44px] sm:text-[54px] lg:text-[62px] xl:text-[68px]';
  const chapterStr = String(safeIndex + 1).padStart(2, '0');
  const totalStr = String(totalSlides).padStart(2, '0');
  const targetCameraScale = isZoomedOut
    ? isMobileView
      ? ZOOM_SCALE_MOBILE
      : ZOOM_SCALE_DESKTOP
    : 1;

  return (
    <section
      id="hero-roto-section"
      className="relative min-h-[100svh] lg:h-[100dvh] lg:max-h-[1040px] lg:min-h-[640px] w-full bg-[#FFFFFF] dark:bg-[#070b10] p-2 sm:p-3 lg:p-3.5 snap-section"
    >
      <div className="relative h-full min-h-[calc(100svh-16px)] sm:min-h-[calc(100svh-24px)] lg:min-h-0 w-full rounded-[20px] sm:rounded-[26px] lg:rounded-[28px] overflow-hidden bg-gradient-to-br from-[#061E2B] via-[#082B3D] to-[#041520] text-white flex flex-col justify-between select-none">
        {/* Ambient Ocean Teal Glow & Micro Dot-Matrix khas Tema Corporate Presentation Deck (terlihat saat Zoom-Out 3 Kartu) */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[420px] sm:w-[960px] sm:h-[540px] rounded-full blur-[110px]"
            style={{
              background:
                'radial-gradient(circle, rgba(14, 116, 144, 0.42) 0%, rgba(56, 189, 248, 0.14) 48%, transparent 75%)',
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.85) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
        </div>

        {/* ═══════════════════ 1. 2D CAMERA RIG + CONTINUOUS HORIZONTAL FILMSTRIP ═══════════════════ */}
        <motion.div
          initial={false}
          animate={{ scale: targetCameraScale }}
          transition={{ duration: isZoomedOut ? 0.68 : 0.72, ease: EASE_ZOOM }}
          style={{ transformOrigin: '50% 50%' }}
          className="absolute inset-0 z-10 will-change-transform"
        >
          {/* Horizontal Track yang bergeser mulus 1 pitch kartu saat fase Pan */}
          <motion.div
            initial={false}
            animate={{ x: `${-trackIndex * CARD_PITCH_PCT}%` }}
            transition={{ duration: 0.64, ease: EASE_PAN }}
            className="absolute inset-0 will-change-transform"
          >
            {virtualWindow.map(({ virtualIdx, slide, modIdx }) => {
              const isCenterCard = virtualIdx === trackIndex;
              const isNeighborCard = Math.abs(virtualIdx - trackIndex) === 1;
              const [cardLine1, cardLine2] = formatTwoLineTitle(slide.title);

              return (
                <motion.div
                  key={virtualIdx}
                  onClick={() => {
                    if (isZoomedOut && isNeighborCard) {
                      runCameraTransition(virtualIdx);
                    }
                  }}
                  initial={false}
                  animate={{
                    borderRadius: isZoomedOut ? '44px' : '0px',
                    filter: isZoomedOut
                      ? isCenterCard
                        ? 'brightness(1.02)'
                        : 'brightness(0.72)'
                      : 'brightness(1)',
                  }}
                  transition={{ duration: 0.65, ease: EASE_ZOOM }}
                  style={{
                    left: `${virtualIdx * CARD_PITCH_PCT}%`,
                  }}
                  className={`absolute top-0 w-full h-full overflow-hidden bg-[#061E2B] will-change-transform ${
                    isZoomedOut
                      ? isCenterCard
                        ? 'shadow-[0_32px_90px_rgba(4,21,32,0.85),0_0_42px_rgba(56,189,248,0.28)] ring-[3px] ring-cyan-300/65'
                        : 'shadow-[0_24px_70px_rgba(4,21,32,0.75)] ring-2 ring-cyan-200/25 hover:ring-cyan-300/50'
                      : ''
                  } ${isZoomedOut && isNeighborCard ? 'cursor-pointer' : ''}`}
                >
                  {/* Foto Utama Slide */}
                  <motion.div
                    initial={false}
                    animate={{
                      scale: !isZoomedOut && isCenterCard ? 1.02 : 1.0,
                    }}
                    transition={{ duration: 4.5, ease: 'easeOut' }}
                    className="absolute inset-0 will-change-transform"
                  >
                    <Image
                      src={slide.imageUrl}
                      alt={slide.title}
                      fill
                      priority={Math.abs(virtualIdx - trackIndex) <= 1}
                      sizes="100vw"
                      className="object-cover object-center sm:object-[60%_center] contrast-[1.05]"
                    />
                  </motion.div>

                  {/* Overlay Kartu Bergaya Tema Ocean Teal & Deep Marine Navy saat Mode 3 Kartu (Zoom-Out) */}
                  <motion.div
                    initial={false}
                    animate={{ opacity: isZoomedOut ? 1 : 0 }}
                    transition={{ duration: 0.4, ease: EASE_ZOOM }}
                    className="pointer-events-none absolute inset-0 flex flex-col justify-between p-8 sm:p-12 lg:p-14 bg-gradient-to-t from-[#061E2B]/92 via-[#061E2B]/25 to-[#061E2B]/35"
                  >
                    {/* Header Kartu selaras PresentationSheet */}
                    <div className="flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-[#061E2B]/80 border border-cyan-300/35 backdrop-blur-md">
                        <span
                          className={`h-3.5 w-3.5 rounded-full ${
                            isCenterCard
                              ? 'bg-[#f4c430] shadow-[0_0_12px_rgba(244,196,48,0.8)]'
                              : 'bg-cyan-300'
                          }`}
                        />
                        <span className="font-mono text-xl sm:text-2xl font-bold tracking-[0.16em] text-cyan-100">
                          {String(modIdx + 1).padStart(2, '0')}
                        </span>
                      </span>

                      <span className="px-5 py-2 rounded-full bg-[#0E7490]/85 border border-cyan-200/30 font-hero text-lg sm:text-xl font-bold uppercase tracking-[0.12em] text-white truncate max-w-[65%]">
                        {slide.tag || 'Desa Cinangsi'}
                      </span>
                    </div>

                    {/* Judul & Subjudul Kartu di Bagian Bawah */}
                    <div className="space-y-2">
                      <h3 className="font-hero font-extrabold text-white text-3xl sm:text-4xl lg:text-5xl leading-[1.08] tracking-tight drop-shadow-[0_4px_16px_rgba(4,21,32,0.8)]">
                        {cardLine1} <span className="text-cyan-300">{cardLine2}</span>
                      </h3>
                      {slide.subtitle && (
                        <p className="font-hero text-lg sm:text-xl lg:text-2xl font-semibold text-cyan-100/85 truncate">
                          {slide.subtitle}
                        </p>
                      )}
                    </div>
                  </motion.div>

                  {/* Vignette Deep Marine Navy & Ocean Teal saat Full-Bleed agar selaras penuh dengan tema website */}
                  <motion.div
                    initial={false}
                    animate={{ opacity: !isZoomedOut && isCenterCard ? 1 : 0 }}
                    transition={{ duration: 0.55, ease: EASE_ZOOM }}
                    className="pointer-events-none absolute inset-0"
                  >
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(96deg, rgba(6,30,43,0.94) 0%, rgba(6,30,43,0.80) 36%, rgba(14,116,144,0.28) 66%, rgba(6,30,43,0.16) 100%)',
                      }}
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(4,21,32,0.72) 0%, rgba(6,30,43,0.08) 28%, rgba(6,30,43,0.16) 72%, rgba(4,21,32,0.92) 100%)',
                      }}
                    />
                  </motion.div>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>

        {/* Top Vignette Halus Statis selaras Deep Marine Navy agar Navigasi Header selalu terbaca jelas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-24 z-20 bg-gradient-to-b from-[#041520]/80 via-[#061E2B]/25 to-transparent"
        />

        {/* Spacer untuk Fixed Header */}
        <div className="h-16 sm:h-[72px] lg:h-[78px] shrink-0 pointer-events-none relative z-20" />

        {/* ═══════════════════ 2. EDITORIAL CONTENT STACK (SELARAS TEMA CORPORATE PRESENTATION DECK) ═══════════════════ */}
        <div className="relative z-20 flex-1 min-h-0 flex items-center w-full pointer-events-none">
          <div className="mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-16 xl:px-20 pt-6 sm:pt-10 pb-6">
            <AnimatePresence mode="wait">
              {showText && !isZoomedOut && (
                <motion.div
                  key={`editorial-text-${safeIndex}`}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  onMouseEnter={() => setIsHoverPaused(true)}
                  onMouseLeave={() => setIsHoverPaused(false)}
                  className="max-w-xl lg:max-w-2xl flex flex-col items-start text-left pointer-events-auto"
                >
                  {/* Pill Badge khas Tema Website (Ocean Teal + Titik Emas/Cyan) */}
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 8 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.42, delay: 0, ease: EASE_ZOOM },
                      },
                      exit: {
                        opacity: 0,
                        y: -6,
                        transition: { duration: 0.16, delay: 0, ease: EASE_ZOOM },
                      },
                    }}
                    className="mb-3.5 sm:mb-4 inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#061E2B]/75 border border-cyan-300/30 backdrop-blur-md shadow-[0_6px_20px_rgba(6,30,43,0.35)]"
                  >
                    <span className="h-2 w-2 rounded-full bg-[#f4c430] shadow-[0_0_8px_rgba(244,196,48,0.7)] shrink-0" />
                    <span className="font-hero text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-cyan-100">
                      {activeSlide.tag || 'Portal Resmi Desa Cinangsi'}
                    </span>
                  </motion.div>

                  {/* Judul Besar Editorial (Fraunces Serif + Highlight Cyan khas Tema Website) */}
                  <h1
                    className={`font-display font-semibold text-white ${headlineSizeClass} leading-[1.08] tracking-[-0.025em] drop-shadow-[0_4px_24px_rgba(4,21,32,0.55)]`}
                  >
                    <span className="block overflow-hidden pt-[0.04em] pb-[0.16em] -mb-[0.1em]">
                      <motion.span
                        className="block will-change-transform text-white"
                        variants={{
                          hidden: { y: '110%', opacity: 0 },
                          visible: {
                            y: '0%',
                            opacity: 1,
                            transition: { duration: 0.52, delay: 0.04, ease: EASE_ZOOM },
                          },
                          exit: {
                            y: '-85%',
                            opacity: 0,
                            transition: { duration: 0.22, delay: 0.05, ease: EASE_ZOOM },
                          },
                        }}
                      >
                        {titleLine1}
                      </motion.span>
                    </span>
                    {titleLine2 && (
                      <span className="block overflow-hidden pt-[0.04em] pb-[0.16em] -mb-[0.1em]">
                        <motion.span
                          className="block will-change-transform text-cyan-300"
                          variants={{
                            hidden: { y: '110%', opacity: 0 },
                            visible: {
                              y: '0%',
                              opacity: 1,
                              transition: { duration: 0.52, delay: 0.14, ease: EASE_ZOOM },
                            },
                            exit: {
                              y: '-85%',
                              opacity: 0,
                              transition: { duration: 0.18, delay: 0, ease: EASE_ZOOM },
                            },
                          }}
                        >
                          {titleLine2}
                        </motion.span>
                      </span>
                    )}
                  </h1>

                  {/* Sub Judul Tegas Beraksen Garis Ocean Cyan */}
                  {activeSlide.subtitle && (
                    <motion.p
                      variants={{
                        hidden: { opacity: 0, y: 12 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: { duration: 0.46, delay: 0.22, ease: EASE_ZOOM },
                        },
                        exit: {
                          opacity: 0,
                          y: -8,
                          transition: { duration: 0.18, delay: 0, ease: EASE_ZOOM },
                        },
                      }}
                      className="mt-3 sm:mt-4 pl-3 border-l-2 border-cyan-300/80 font-hero text-xs sm:text-[13.5px] font-semibold tracking-[0.06em] uppercase text-cyan-200"
                    >
                      {activeSlide.subtitle}
                    </motion.p>
                  )}

                  {/* Deskripsi Ringkas 2–3 Baris */}
                  {activeSlide.description && (
                    <motion.p
                      variants={{
                        hidden: { opacity: 0, y: 14 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: { duration: 0.5, delay: 0.28, ease: EASE_ZOOM },
                        },
                        exit: {
                          opacity: 0,
                          y: -8,
                          transition: { duration: 0.18, delay: 0, ease: EASE_ZOOM },
                        },
                      }}
                      className="mt-2.5 sm:mt-3 font-sans text-[13px] sm:text-[14px] font-normal text-cyan-50/80 leading-[1.65] max-w-md line-clamp-2 sm:line-clamp-3"
                    >
                      {activeSlide.description}
                    </motion.p>
                  )}

                  {/* Tombol CTA Pill Ocean Teal khas Tema Website */}
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 14 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.48, delay: 0.35, ease: EASE_ZOOM },
                      },
                      exit: {
                        opacity: 0,
                        y: -8,
                        transition: { duration: 0.16, delay: 0, ease: EASE_ZOOM },
                      },
                    }}
                    className="mt-6 sm:mt-7 flex items-center gap-3"
                  >
                    <Link
                      href={slideShortcut.url}
                      className="group inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#0E7490] to-[#0284c7] hover:from-white hover:to-white text-white hover:text-[#061E2B] border border-cyan-300/40 shadow-[0_12px_28px_rgba(14,116,144,0.42)] transition-all duration-300 font-hero text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em]"
                    >
                      <span>{slideShortcut.text}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ═══════════════════ 3. STATIONARY MINIMAL BOTTOM INDICATOR BAR (OCEAN TEAL THEME) ═══════════════════ */}
        <div className="relative z-20 w-full shrink-0 border-t border-cyan-300/15 bg-[#061E2B]/55 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16 xl:px-20 py-3.5 sm:py-4 flex items-center justify-between gap-4">
            {/* Left: Ocean Cyan Counter + Minimal Prev/Next */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_8px_#67e8f9]" />
                <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-cyan-100/85 tabular-nums">
                  {chapterStr} / {totalStr}
                </span>
              </div>

              <div className="hidden xs:flex items-center gap-1.5 pl-1">
                <button
                  type="button"
                  disabled={isAnimating}
                  onClick={() => handleStep(-1)}
                  aria-label="Slide Sebelumnya"
                  className="h-7 w-7 rounded-full border border-cyan-300/25 bg-[#061E2B]/60 text-cyan-100/80 hover:text-white hover:bg-[#0E7490] hover:border-cyan-300/60 disabled:opacity-40 flex items-center justify-center transition-all cursor-pointer"
                >
                  <ArrowLeft className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  disabled={isAnimating}
                  onClick={() => handleStep(1)}
                  aria-label="Slide Berikutnya"
                  className="h-7 w-7 rounded-full border border-cyan-300/25 bg-[#061E2B]/60 text-cyan-100/80 hover:text-white hover:bg-[#0E7490] hover:border-cyan-300/60 disabled:opacity-40 flex items-center justify-center transition-all cursor-pointer"
                >
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Center: Stationary Minimal Horizontal Progress / Slide Segments */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {slides.map((s, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={s.id || idx}
                    type="button"
                    disabled={isAnimating}
                    onClick={() => handleJumpToSlide(idx)}
                    aria-label={`Pilih Slide ${idx + 1}: ${s.title}`}
                    className="relative flex h-6 items-center justify-center cursor-pointer focus:outline-none group"
                  >
                    <span
                      className={`relative block h-[2.5px] rounded-full overflow-hidden transition-all duration-500 ${
                        isActive
                          ? 'w-10 sm:w-14 bg-white/20'
                          : 'w-4 sm:w-6 bg-white/20 group-hover:bg-cyan-200/50'
                      }`}
                    >
                      {isActive && !isAnimating && (
                        <motion.span
                          key={`prog-${trackIndex}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: isHoverPaused ? 0 : 1 }}
                          transition={{
                            duration: holdDurationMs / 1000,
                            ease: 'linear',
                          }}
                          className="absolute inset-0 origin-left bg-cyan-300"
                        />
                      )}
                      {isActive && isAnimating && (
                        <span className="absolute inset-0 bg-cyan-300" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right: Quiet Quick Links + Scroll Cue */}
            <div className="flex items-center gap-4 sm:gap-5">
              <nav
                aria-label="Akses Cepat"
                className="hidden md:flex items-center gap-4 text-[11.5px] font-hero font-semibold text-cyan-100/75"
              >
                {QUICK_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="hover:text-cyan-300 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <a
                href="#jelajahi-desa"
                onClick={handleDiscover}
                className="group inline-flex items-center gap-1.5 text-[11.5px] font-hero font-semibold text-cyan-100/90 hover:text-white transition-colors cursor-pointer"
              >
                <span>Jelajahi</span>
                <ChevronDown className="h-3.5 w-3.5 text-cyan-300 transition-transform duration-300 group-hover:translate-y-0.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
