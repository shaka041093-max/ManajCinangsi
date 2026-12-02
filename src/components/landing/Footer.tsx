'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Mail,
  MapPin,
  Phone,
  Clock3,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  FileText,
  ArrowRight,
} from 'lucide-react';
import { Logo } from '@/components/logo';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { FooterLogosInfo, HeroSliderInfo, SocialLinksInfo } from '@/lib/types';
import { useVillageIdentity } from '@/lib/village-identity';
import Image from 'next/image';
import { useMemo, useRef, useEffect } from 'react';
import { VisitorCounter } from './VisitorCounter';
import { CardSilhouetteOverlay } from './PresentationSheet';
import { EASE_OUT_EXPO, VIEWPORT_ONCE } from './motion-variants';

const REPETITIONS = 8;

const DEFAULT_FACEBOOK_URL =
  'https://www.facebook.com/Desa%20Cinangsi%2CGandrungmangu%2CCilacap/?locale=id_ID';
const DEFAULT_INSTAGRAM_URL = 'https://www.instagram.com/desa_cinangsi/';
const DEFAULT_TIKTOK_URL = 'https://www.tiktok.com/@mascamat.gandrungmangu';
const DEFAULT_YOUTUBE_URL = 'https://www.youtube.com/@Mascamat.Gandrungmangu';

const DEFAULT_FOOTER_PANORAMA_IMAGES = [
  'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?q=80&w=1600',
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1600',
  'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1600',
];

export function Footer() {
  const firestore = useFirestore();
  const { identity } = useVillageIdentity();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const hasInitializedRef = useRef(false);

  const footerLogosRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'footerLogos', 'default');
  }, [firestore]);

  const { data: footerLogosData } = useDoc<FooterLogosInfo>(footerLogosRef, {
    suppressGlobalError: true,
  });

  const socialLinksRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'socialLinks');
  }, [firestore]);

  const { data: socialLinksData } = useDoc<SocialLinksInfo>(socialLinksRef, {
    suppressGlobalError: true,
  });

  const heroSliderRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'heroSlider');
  }, [firestore]);

  const { data: heroSliderData } = useDoc<HeroSliderInfo>(heroSliderRef, {
    suppressGlobalError: true,
  });

  const footerPanoramaImages = useMemo(() => {
    const rawSlides = Array.isArray(heroSliderData?.slides) ? heroSliderData.slides : [];
    const validUrls = rawSlides
      .map((s) => (s?.imageUrl || '').trim())
      .filter(Boolean);

    if (validUrls.length === 0) return DEFAULT_FOOTER_PANORAMA_IMAGES;

    // Utamakan 3 gambar unik dari Hero Slider; jika kurang dari 3, ulangi dari daftar gambar Hero Slider
    const uniqueUrls = Array.from(new Set(validUrls));
    const result: string[] = [];
    for (let i = 0; i < 3; i++) {
      result.push(uniqueUrls[i % uniqueUrls.length]);
    }
    return result;
  }, [heroSliderData]);

  const facebookUrl: string = socialLinksData?.facebook || DEFAULT_FACEBOOK_URL;
  const instagramUrl: string = socialLinksData?.instagram || DEFAULT_INSTAGRAM_URL;
  const tiktokUrl: string = socialLinksData?.tiktok || DEFAULT_TIKTOK_URL;
  const youtubeUrl: string = socialLinksData?.youtube || DEFAULT_YOUTUBE_URL;

  const activeLogo = useMemo(() => {
    if (!footerLogosData) return [];
    if (Array.isArray(footerLogosData.items) && footerLogosData.items.length > 0) {
      return footerLogosData.items.filter((item) => item && item.url);
    }
    return [
      { url: footerLogosData.logo1Url, link: footerLogosData.logo1Link },
      { url: footerLogosData.logo2Url, link: footerLogosData.logo2Link },
      { url: footerLogosData.logo3Url, link: footerLogosData.logo3Link },
      { url: footerLogosData.logo4Url, link: footerLogosData.logo4Link },
    ].filter((logo) => logo.url);
  }, [footerLogosData]);

  const getPitch = () => {
    if (!scrollContainerRef.current) return 0;
    const children = scrollContainerRef.current.children;
    if (children.length >= 2) {
      const el0 = children[0] as HTMLElement;
      const el1 = children[1] as HTMLElement;
      const diff = el1.offsetLeft - el0.offsetLeft;
      if (diff > 0) return diff;
    }
    return scrollContainerRef.current.scrollWidth / REPETITIONS;
  };

  useEffect(() => {
    if (activeLogo.length === 0) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    const initPos = () => {
      if (hasInitializedRef.current && el.scrollLeft > 0) return;
      const pitch = getPitch();
      if (pitch > 0) {
        el.scrollLeft = pitch * 3;
        hasInitializedRef.current = true;
      }
    };

    const t1 = setTimeout(initPos, 50);
    const t2 = setTimeout(initPos, 300);

    const handleResize = () => {
      const pitch = getPitch();
      if (pitch > 0) {
        if (el.scrollLeft < pitch * 1.5 || el.scrollLeft > pitch * 5.5) {
          el.scrollLeft = pitch * 3;
        }
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', handleResize);
    };
  }, [activeLogo]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || activeLogo.length === 0) return;

    let timeoutId: NodeJS.Timeout;
    const handleScroll = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        const pitch = getPitch();
        if (pitch <= 0) return;
        if (el.scrollLeft >= pitch * 5) {
          el.scrollLeft -= pitch * 2;
        } else if (el.scrollLeft <= pitch * 1.5) {
          el.scrollLeft += pitch * 2;
        }
      }, 150);
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      clearTimeout(timeoutId);
      el.removeEventListener('scroll', handleScroll);
    };
  }, [activeLogo]);

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const pitch = getPitch();
    if (pitch <= 0) {
      el.scrollBy({ left: direction === 'left' ? -250 : 250, behavior: 'smooth' });
      return;
    }
    const step = typeof window !== 'undefined' && window.innerWidth < 640 ? 180 : 300;
    if (direction === 'right') {
      if (el.scrollLeft >= pitch * 4.5) el.scrollLeft -= pitch * 2;
      el.scrollBy({ left: step, behavior: 'smooth' });
    } else {
      if (el.scrollLeft <= pitch * 2) el.scrollLeft += pitch * 2;
      el.scrollBy({ left: -step, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative mx-auto max-w-7xl px-3 sm:px-5 lg:px-8 pt-4 pb-8 sm:pb-10 space-y-5">
      {/* 1. Banner Logo Mitra & Lembaga Terkait */}
      {activeLogo.length > 0 && (
        <div className="rounded-[22px] bg-white dark:bg-[#0c1622] border border-slate-200/80 dark:border-white/10 px-4 py-3.5 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => scroll('left')}
              className="h-9 w-9 rounded-full bg-[#F2F6F8] hover:bg-[#0E7490] text-[#061E2B] hover:text-white dark:bg-white/10 dark:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              aria-label="Gulir ke logo sebelumnya"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div
              ref={scrollContainerRef}
              className="flex flex-1 items-center justify-start gap-5 overflow-x-auto no-scrollbar py-1"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {Array.from({ length: REPETITIONS }).map((_, setIdx) => (
                <div key={setIdx} className="flex shrink-0 items-center gap-5">
                  {activeLogo.map((logo, idx) => (
                    <div
                      key={`${setIdx}-${idx}`}
                      className="rounded-xl bg-[#F6F9FA] dark:bg-white/5 px-3 py-2 h-14 flex shrink-0 items-center justify-center border border-slate-200/60 dark:border-white/10"
                    >
                      {logo.link ? (
                        <a
                          href={logo.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex h-full items-center justify-center hover:opacity-85"
                        >
                          <Image
                            src={logo.url!}
                            alt={`Logo Mitra ${idx + 1}`}
                            width={220}
                            height={100}
                            className="h-8 w-auto max-w-[130px] object-contain"
                          />
                        </a>
                      ) : (
                        <Image
                          src={logo.url!}
                          alt={`Logo Mitra ${idx + 1}`}
                          width={220}
                          height={100}
                          className="h-8 w-auto max-w-[130px] object-contain"
                        />
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scroll('right')}
              className="h-9 w-9 rounded-full bg-[#F2F6F8] hover:bg-[#0E7490] text-[#061E2B] hover:text-white dark:bg-white/10 dark:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              aria-label="Gulir ke logo berikutnya"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* 2. Closing Sheet Bergaya Slide 10 ("Thank You / Closing Presentation Card") */}
      <motion.footer
        initial={{ opacity: 0, y: 28, scale: 0.985 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.72, ease: EASE_OUT_EXPO }}
        className="overflow-hidden rounded-[26px] sm:rounded-[32px] bg-white dark:bg-[#0c1622] border border-slate-200/80 dark:border-white/10 shadow-[0_18px_55px_rgba(6,30,43,0.08)]"
      >
        {/* Top 3-Panel Panoramic Photo Header + Curved Arch (sinkron dengan Hero Slider /admin/settings) */}
        <div className="relative h-28 sm:h-36 w-full grid grid-cols-3 gap-0.5 bg-[#061E2B] overflow-hidden">
          {footerPanoramaImages.map((imgUrl, i) => (
            <div key={`${imgUrl}-${i}`} className="relative h-full w-full">
              <Image
                src={imgUrl}
                alt={`Panorama Desa ${identity.namaDesa || 'Cinangsi'} ${i + 1}`}
                fill
                sizes="34vw"
                className="object-cover brightness-90"
                unoptimized
              />
            </div>
          ))}
          <div className="absolute inset-0 bg-gradient-to-b from-[#061E2B]/30 via-transparent to-[#061E2B]/60 pointer-events-none" />
          {/* Lengkungan Putih Naik di Tengah (Signature Closing Slide) */}
          <svg
            viewBox="0 0 1440 70"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="absolute bottom-0 inset-x-0 w-full h-8 sm:h-12 text-white dark:text-[#0c1622] block"
            preserveAspectRatio="none"
          >
            <path d="M0,70 Q720,-20 1440,70 Z" fill="currentColor" />
          </svg>
        </div>

        {/* Centered Closing Statement & Action Pills */}
        <div className="px-5 sm:px-10 pt-5 pb-8 text-center max-w-3xl mx-auto space-y-3">
          <span className="inline-block px-3 py-0.5 rounded-full bg-[#EBF5F8] dark:bg-cyan-950/60 text-[#0E7490] dark:text-cyan-300 font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
            Portal Resmi Pemerintah Desa
          </span>
          <h3 className="font-hero font-bold text-2xl sm:text-3xl tracking-tight text-[#061E2B] dark:text-white">
            Terima Kasih Telah Mengunjungi {identity.sebutanDesa} {identity.namaDesa}
          </h3>
          <p className="font-hero text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Butuh bantuan layanan administrasi atau informasi mendesak? Kami siap melayani Anda secara cepat, transparan, dan bebas pungutan.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`https://wa.me/${(identity.whatsappSiaga || '6285227011212').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Halo Admin ${identity.sebutanDesa} ${identity.namaDesa}, saya membutuhkan informasi layanan`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#061E2B] hover:bg-[#0E7490] dark:bg-[#f4c430] dark:hover:bg-white text-white dark:text-[#061E2B] font-hero text-xs font-bold uppercase tracking-wider transition-all"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Hubungi Siaga</span>
            </a>
            <Link
              href="/layanan-surat/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#EBF5F8] hover:bg-[#0E7490] text-[#0E7490] hover:text-white dark:bg-white/10 dark:text-white font-hero text-xs font-bold uppercase tracking-wider transition-all"
            >
              <FileText className="h-4 w-4" />
              <span>Ajukan Surat Mandiri</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Footer Directory & Contact Strip (Tema Biru Ocean Teal -> Deep Marine Navy + Siluet) */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#0a4d60] via-[#0a3b4d] to-[#061E2B] text-cyan-50/90 px-5 sm:px-10 py-8 sm:py-10">
          <CardSilhouetteOverlay pattern="village" />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-3.5">
              <Logo />
              <p className="font-hero text-xs text-cyan-100/80 leading-relaxed max-w-sm">
                Portal resmi pelayanan masyarakat {identity.sebutanDesa} {identity.namaDesa},{' '}
                {identity.sebutanKecamatan} {identity.namaKecamatan}, {identity.sebutanKabupaten}{' '}
                {identity.namaKabupaten}.
              </p>

              {/* Logo Sosial Media Resmi (Facebook, Instagram, TikTok, YouTube) */}
              <div className="flex items-center gap-2.5 pt-1">
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook Desa Cinangsi"
                  title="Facebook Desa Cinangsi"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm transition-all duration-200 hover:border-[#f4c430] hover:bg-[#f4c430] hover:text-[#061E2B] hover:scale-105"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>

                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram Desa Cinangsi"
                  title="Instagram Desa Cinangsi"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm transition-all duration-200 hover:border-[#f4c430] hover:bg-[#f4c430] hover:text-[#061E2B] hover:scale-105"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>

                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok Desa Cinangsi"
                  title="TikTok Desa Cinangsi"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm transition-all duration-200 hover:border-[#f4c430] hover:bg-[#f4c430] hover:text-[#061E2B] hover:scale-105"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.02 1.59 4.23.82.94 1.93 1.63 3.16 2.01v3.74c-1.39-.02-2.77-.42-3.95-1.16-.72-.45-1.36-1.02-1.87-1.7v7.66c0 1.25-.26 2.47-.79 3.6-1.06 2.22-3.15 3.8-5.6 4.21-1.35.23-2.74.15-4.05-.24-2.26-.67-4.14-2.31-5.11-4.47-.6-1.34-.84-2.82-.7-4.29.28-2.9 2.06-5.46 4.81-6.42 1.27-.45 2.64-.5 3.94-.16v3.83c-.8-.28-1.68-.28-2.47.01-1.33.49-2.28 1.77-2.39 3.18-.12 1.63.89 3.16 2.46 3.51.68.15 1.39.11 2.05-.12.98-.35 1.72-1.19 1.92-2.2.06-.31.08-.63.08-.94V0h.02z" />
                  </svg>
                </a>

                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube Desa Cinangsi"
                  title="YouTube Desa Cinangsi"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm transition-all duration-200 hover:border-[#f4c430] hover:bg-[#f4c430] hover:text-[#061E2B] hover:scale-105"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 grid grid-cols-2 gap-6 font-hero text-xs">
              <div>
                <h4 className="font-bold uppercase tracking-[0.16em] text-white mb-3 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#f4c430]" />
                  <span>Layanan Publik</span>
                </h4>
                <ul className="space-y-2 text-cyan-100/80">
                  <li><Link href="/layanan-surat/" className="hover:text-[#f4c430] transition-colors">Surat Mandiri</Link></li>
                  <li><Link href="/#pbb-section" className="hover:text-[#f4c430] transition-colors">Cek Pajak PBB-P2</Link></li>
                  <li><Link href="/pelayanan-desa/" className="hover:text-[#f4c430] transition-colors">Standar Pelayanan</Link></li>
                  <li><Link href="/pengaduan/" className="hover:text-[#f4c430] transition-colors">Pengaduan Warga</Link></li>
                  <li><Link href="/nomor-penting/" className="hover:text-[#f4c430] transition-colors">Nomor Penting</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold uppercase tracking-[0.16em] text-white mb-3 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#f4c430]" />
                  <span>Informasi Desa</span>
                </h4>
                <ul className="space-y-2 text-cyan-100/80">
                  <li><Link href="/profil-desa/" className="hover:text-[#f4c430] transition-colors">Profil Desa</Link></li>
                  <li><Link href="/statistik/" className="hover:text-[#f4c430] transition-colors">Statistik Penduduk</Link></li>
                  <li><Link href="/tata-kelola-desa/" className="hover:text-[#f4c430] transition-colors">Tata Kelola (APBDes)</Link></li>
                  <li><Link href="/BeritaDesa/" className="hover:text-[#f4c430] transition-colors">Kabar Desa</Link></li>
                  <li><Link href="/pengumuman/" className="hover:text-[#f4c430] transition-colors">Pengumuman</Link></li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-2.5 font-hero text-xs text-cyan-100/80">
              <h4 className="font-bold uppercase tracking-[0.16em] text-white mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f4c430]" />
                <span>Kontak Kantor Desa</span>
              </h4>
              <p className="flex gap-2">
                <MapPin className="h-4 w-4 text-[#f4c430] shrink-0 mt-0.5" />
                <span>{identity.alamatDesa}</span>
              </p>
              <p className="flex gap-2">
                <Phone className="h-4 w-4 text-[#f4c430] shrink-0 mt-0.5" />
                <span>{identity.teleponDesa}</span>
              </p>
              <p className="flex gap-2">
                <Mail className="h-4 w-4 text-[#f4c430] shrink-0 mt-0.5" />
                <span className="truncate">{identity.emailDesa}</span>
              </p>
              <p className="flex gap-2">
                <Clock3 className="h-4 w-4 text-[#f4c430] shrink-0 mt-0.5" />
                <span>{identity.jamLayanan}</span>
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-8 pt-5 border-t border-white/15 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-cyan-100/75">
            <span>
              © 2026 Pemerintah {identity.sebutanDesa} {identity.namaDesa}. Hak cipta dilindungi.
            </span>
            <VisitorCounter />
          </div>
        </div>
      </motion.footer>
    </div>
  );
}
