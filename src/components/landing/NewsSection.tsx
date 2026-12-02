'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useMemoFirebase, useCollection, useFirestore, useDoc } from '@/firebase';
import { collection, query, orderBy, limit, doc } from 'firebase/firestore';
import { ArrowRight, Video, Newspaper, Calendar, User } from 'lucide-react';
import { News } from '@/lib/types';
import { formatDisplayDate } from './landing-utils';
import { PresentationSheet, CardSilhouetteOverlay } from './PresentationSheet';
import {
  staggerContainer,
  cardFadeUp,
  VIEWPORT_ONCE,
  SPRING_TACTILE,
} from './motion-variants';

const DEFAULT_NEWS_ITEMS = [
  {
    id: 'hero-jalan-poros',
    title: 'Pembangunan Jalan Poros Penghubung Antar Dusun Selesai Direalisasikan',
    subtitle:
      'Akses transportasi antar dusun kini semakin lancar dan aman, memacu pertumbuhan ekonomi komoditas pertanian serta UMKM warga desa.',
    category: 'SOROTAN UTAMA',
    author: 'Tim Redaksi Cinangsi',
    date: new Date(),
    imageUrl:
      'https://images.unsplash.com/photo-1541872703-74c5e44368f9?q=75&w=720&auto=format&fit=crop',
    isHeadline: true,
  },
  {
    id: 'panen-organik',
    title: 'Panen Raya Padi Organik Meningkat Signifikan Musim Tanam Ini',
    subtitle:
      'Inovasi penerapan pupuk organik cair buatan kelompok tani lokal berhasil mendongkrak hasil panen lahan sawah.',
    category: 'PERTANIAN',
    author: 'Gapoktan Cinangsi',
    date: new Date(Date.now() - 86400000 * 2),
    imageUrl:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'pelatihan-umkm',
    title: 'Pelatihan Literasi Digital & Etalase Online Bagi Usaha Mikro Warga',
    subtitle:
      'Pelaku UMKM dibekali keterampilan promosi dan katalog digital untuk memperluas jangkauan pasar.',
    category: 'EKONOMI KREATIF',
    author: 'Kaur Perencanaan',
    date: new Date(Date.now() - 86400000 * 4),
    imageUrl:
      'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'adminduk-keliling',
    title: 'Layanan Jemput Bola Administrasi Kependudukan Keliling Dusun',
    subtitle: 'Perekaman KTP-el dan pembaruan KK dilayani langsung di tiap pos dusun.',
    category: 'PELAYANAN',
    author: 'Kasi Pemerintahan',
    date: new Date(Date.now() - 86400000 * 5),
    imageUrl:
      'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'bank-sampah',
    title: 'Pemberdayaan Bank Sampah Mandiri Tingkat Rukun Warga',
    subtitle: 'Pengelolaan daur ulang sampah anorganik menjadi sumber kas RT.',
    category: 'LINGKUNGAN',
    author: 'Pengurus Bank Sampah',
    date: new Date(Date.now() - 86400000 * 7),
    imageUrl:
      'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'posyandu-cegah-stunting',
    title: 'Sosialisasi Pencegahan Stunting & Gizi Seimbang Balita',
    subtitle: 'Pemberian makanan tambahan bergizi bagi keluarga sasaran prioritas.',
    category: 'KESEHATAN',
    author: 'Bidan & Kader Desa',
    date: new Date(Date.now() - 86400000 * 9),
    imageUrl:
      'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'sanggar-seni',
    title: 'Sanggar Karawitan Remaja Desa Sukses Raih Prestasi Daerah',
    subtitle: 'Generasi muda desa melestarikan warisan seni budaya leluhur.',
    category: 'KEBUDAYAAN',
    author: 'Pegiat Seni Desa',
    date: new Date(Date.now() - 86400000 * 12),
    imageUrl:
      'https://images.unsplash.com/photo-1511632765486-a01980e01a18?q=80&w=600&auto=format&fit=crop',
  },
];

export function NewsSection() {
  const [activeTab, setActiveTab] = useState<'news' | 'video'>('news');
  const firestore = useFirestore();

  const newsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'news'), orderBy('updatedAt', 'desc'), limit(10));
  }, [firestore]);

  const { data: remoteNews } = useCollection<News>(newsQuery);

  const profileRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'default');
  }, [firestore]);

  const { data: profileData } = useDoc<{ youtubeVideoUrl?: string }>(profileRef);

  const getYoutubeEmbedUrl = (url: string | undefined) => {
    if (!url) return null;
    const match = url.match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/))([\w-]{11})/
    );
    const videoId = match ? match[1] : url;
    return `https://www.youtube.com/embed/${videoId}`;
  };

  const youtubeEmbedUrl = getYoutubeEmbedUrl(profileData?.youtubeVideoUrl);

  const allArticles = useMemo(() => {
    if (remoteNews && remoteNews.length > 0) {
      const combined = remoteNews.map((item, idx) => ({
        ...item,
        category: (item as any).category || (idx === 0 ? 'SOROTAN UTAMA' : 'KABAR DESA'),
        imageUrl:
          item.imageUrl || DEFAULT_NEWS_ITEMS[idx % DEFAULT_NEWS_ITEMS.length].imageUrl,
      }));
      DEFAULT_NEWS_ITEMS.forEach((def) => {
        if (combined.length < 7 && !combined.some((c) => c.id === def.id)) {
          combined.push(def as any);
        }
      });
      return combined;
    }
    return DEFAULT_NEWS_ITEMS as any[];
  }, [remoteNews]);

  const heroArticle = allArticles[0] || DEFAULT_NEWS_ITEMS[0];
  const gridArticles = allArticles.slice(1, 5);
  const quickArticles = allArticles.slice(5, 7);

  return (
    <PresentationSheet
      id="berita-desa"
      sectionNumber="03"
      deckLabel="Warta & Publikasi"
    >
      {/* Header + Tab Switcher Bergaya Slide 3 "Company Overview" */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-7">
        <div>
          <h2 className="font-hero font-bold text-2xl sm:text-3xl lg:text-[34px] tracking-tight text-[#061E2B] dark:text-white leading-tight">
            Kabar &amp; Warta <span className="text-[#0E7490] dark:text-cyan-400">Desa Cinangsi</span>
          </h2>
          <p className="mt-1 font-hero text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Publikasi resmi kegiatan pemerintahan, pembangunan, dan prestasi masyarakat desa
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-1 rounded-full bg-[#F1F5F8] dark:bg-white/5 border border-slate-200/80 dark:border-white/10">
            <button
              type="button"
              onClick={() => setActiveTab('news')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-hero text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'news'
                  ? 'bg-[#061E2B] dark:bg-[#0E7490] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#061E2B] dark:hover:text-white'
              }`}
            >
              <Newspaper className="h-3.5 w-3.5" />
              <span>Warta Terkini</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('video')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-hero text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'video'
                  ? 'bg-[#061E2B] dark:bg-[#0E7490] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#061E2B] dark:hover:text-white'
              }`}
            >
              <Video className="h-3.5 w-3.5" />
              <span>Video Profil</span>
            </button>
          </div>

          <Link
            href="/BeritaDesa/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EBF5F8] hover:bg-[#0E7490] text-[#0E7490] hover:text-white dark:bg-cyan-950/60 dark:text-cyan-300 font-hero text-xs font-semibold transition-all"
          >
            <span>Semua Berita</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'news' ? (
          <motion.div
            key="news-grid"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.38 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch"
          >
            {/* KIRI (7 cols): 2x2 Ice-Cyan Cards + Dark Navy Highlight Bar (persis Slide "Company Overview") */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              <motion.div
                variants={staggerContainer(0.07, 0.04)}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
              >
                {gridArticles.map((art: any, idx: number) => (
                  <motion.div
                    key={art.id || idx}
                    variants={cardFadeUp}
                    whileHover={{ y: -4 }}
                    transition={SPRING_TACTILE}
                  >
                    <Link
                      href={`/BeritaDesa/detail?id=${art.id}`}
                      className="group flex flex-col justify-between h-full rounded-2xl bg-[#F2F7F9] dark:bg-white/[0.04] hover:bg-[#E7F2F6] dark:hover:bg-white/[0.08] border border-slate-200/70 dark:border-white/10 p-4 transition-all duration-200"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#0E7490] text-white font-hero text-[9.5px] font-bold uppercase tracking-wider">
                            {art.category || 'KABAR DESA'}
                          </span>
                          <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                            {formatDisplayDate(art.updatedAt || art.date)}
                          </span>
                        </div>
                        <h3 className="font-hero font-bold text-sm text-[#061E2B] dark:text-white group-hover:text-[#0E7490] dark:group-hover:text-cyan-300 transition-colors line-clamp-2 leading-snug">
                          {art.title}
                        </h3>
                        <p className="font-hero text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {art.subtitle || art.content}
                        </p>
                      </div>
                      <div className="pt-3 mt-2 flex items-center justify-between text-[11px] font-hero font-semibold text-[#0E7490] dark:text-cyan-400">
                        <span className="truncate text-slate-500 dark:text-slate-400 font-normal">
                          {art.author || 'Redaksi Desa'}
                        </span>
                        <span className="shrink-0 group-hover:translate-x-0.5 transition-transform">
                          Baca →
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </motion.div>

              {/* Dark Marine Navy Bottom Quick-News Strip dengan Siluet Geometris */}
              <div className="relative overflow-hidden rounded-2xl bg-[#061E2B] dark:bg-[#08131d] text-white p-4 space-y-2.5">
                <CardSilhouetteOverlay pattern="geometric" />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-300">
                    Arsip Sorotan Lainnya
                  </span>
                  <Link
                    href="/BeritaDesa/"
                    className="font-hero text-[11px] font-semibold text-[#f4c430] hover:underline"
                  >
                    Indeks Berita →
                  </Link>
                </div>
                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {quickArticles.map((art: any, idx: number) => (
                    <Link
                      key={art.id || idx}
                      href={`/BeritaDesa/detail?id=${art.id}`}
                      className="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors"
                    >
                      <span className="font-hero text-xs font-medium text-white/95 group-hover:text-[#f4c430] line-clamp-1">
                        {art.title}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-cyan-300 shrink-0 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* KANAN (5 cols): Tall Rounded Editorial Featured Headline Photo (persis sisi kanan Slide 3) */}
            <motion.div
              variants={cardFadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="lg:col-span-5"
            >
              <Link
                href={`/BeritaDesa/detail?id=${heroArticle.id}`}
                className="group relative flex flex-col justify-end h-full min-h-[340px] lg:min-h-[420px] rounded-[24px] overflow-hidden bg-[#061E2B] p-6 text-white shadow-[0_16px_42px_rgba(6,30,43,0.18)]"
              >
                <Image
                  src={heroArticle.imageUrl || DEFAULT_NEWS_ITEMS[0].imageUrl}
                  alt={heroArticle.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#061E2B]/95 via-[#061E2B]/45 to-transparent pointer-events-none" />

                <div className="relative z-10 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#0E7490] text-white font-hero text-[10px] font-bold uppercase tracking-wider">
                      {heroArticle.category || 'SOROTAN UTAMA'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-cyan-100/90">
                      <Calendar className="h-3 w-3 text-[#f4c430]" />
                      {formatDisplayDate(heroArticle.updatedAt || heroArticle.date)}
                    </span>
                  </div>

                  <h3 className="font-hero font-bold text-lg sm:text-xl text-white leading-snug line-clamp-3 group-hover:text-cyan-200 transition-colors">
                    {heroArticle.title}
                  </h3>

                  <p className="font-hero text-xs text-slate-200/90 line-clamp-2 leading-relaxed">
                    {heroArticle.subtitle || heroArticle.content}
                  </p>

                  <div className="pt-2 flex items-center justify-between border-t border-white/15">
                    <span className="inline-flex items-center gap-1.5 font-hero text-[11px] text-cyan-100/85">
                      <User className="h-3.5 w-3.5 text-[#f4c430]" />
                      {heroArticle.author || 'Tim Redaksi Desa'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f4c430] text-[#061E2B] font-hero text-[11px] font-bold transition-transform group-hover:scale-105">
                      <span>Selengkapnya</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="video-profil"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.38 }}
            className="rounded-[22px] overflow-hidden bg-[#061E2B] border border-slate-200/80 dark:border-white/10"
          >
            {youtubeEmbedUrl ? (
              <div className="relative aspect-video w-full">
                <iframe
                  src={youtubeEmbedUrl}
                  title="Video Profil Desa Cinangsi"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full"
                />
              </div>
            ) : (
              <div className="py-16 px-6 text-center text-cyan-100 space-y-2">
                <Video className="h-10 w-10 mx-auto text-[#f4c430]" />
                <p className="font-hero text-sm font-semibold text-white">
                  Video Profil Desa Cinangsi Belum Ditautkan
                </p>
                <p className="font-hero text-xs text-cyan-200/75">
                  Admin dapat menambahkan tautan YouTube melalui Pengaturan Profil Desa.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </PresentationSheet>
  );
}
