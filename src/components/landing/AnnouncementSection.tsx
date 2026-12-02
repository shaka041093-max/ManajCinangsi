'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useMemoFirebase, useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { ArrowRight, Megaphone, Calendar, User } from 'lucide-react';
import { Announcement } from '@/lib/types';
import { formatDisplayDate } from './landing-utils';
import { PresentationSheet, CardSilhouetteOverlay } from './PresentationSheet';
import {
  staggerContainer,
  listItemStagger,
  cardFadeUp,
  VIEWPORT_ONCE,
  SPRING_TACTILE,
} from './motion-variants';

export type AnnouncementDisplay = {
  id: string;
  title: string;
  content: string;
  authorName: string;
  publishDate: any;
  imageUrl?: string;
  tag?: string;
};

const DEFAULT_ANNOUNCEMENTS: AnnouncementDisplay[] = [
  {
    id: 'musrenbang',
    title: 'Musyawarah Perencanaan Desa (Musrenbangdes RKPDes)',
    content:
      'Pemerintah Desa Cinangsi mengundang seluruh unsur BPD, RT/RW, dan tokoh masyarakat untuk menetapkan prioritas pembangunan tahun anggaran berjalan bertempat di Pendopo Balai Desa.',
    authorName: 'Sekretariat Desa Cinangsi',
    publishDate: '20 Nov 2026',
    imageUrl: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=1200&auto=format&fit=crop',
    tag: 'MAKLUMAT',
  },
  {
    id: 'blt-dana-desa',
    title: 'Penyaluran Bantuan Langsung Tunai (BLT-DD) Tahap I',
    content:
      'Pemberitahuan kepada keluarga penerima manfaat (KPM) mengenai jadwal pencairan bantuan tunai bertempat di Pendopo Balai Desa Cinangsi.',
    authorName: 'Kaur Keuangan Desa',
    publishDate: '18 Nov 2026',
    imageUrl: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?q=80&w=800&auto=format&fit=crop',
    tag: 'BANSOS',
  },
  {
    id: 'sppt-pbb',
    title: 'Sosialisasi Jatuh Tempo & Pelunasan Pajak PBB-P2',
    content:
      'Pemberitahuan batas akhir pelunasan PBB-P2 desa. Layanan jemput bola pembayaran dibuka setiap akhir pekan di pos dusun.',
    authorName: 'Kasi Pemerintahan',
    publishDate: '15 Nov 2026',
    imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=800&auto=format&fit=crop',
    tag: 'PBB-P2',
  },
  {
    id: 'posyandu-balita',
    title: 'Layanan Terpadu Posyandu Balita & Skrining Lansia',
    content:
      'Agenda rutin penimbangan, imunisasi lengkap, serta skrining kesehatan gratis bagi balita dan lansia se-Desa Cinangsi.',
    authorName: 'Kader Kesehatan Desa',
    publishDate: '12 Nov 2026',
    imageUrl: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?q=80&w=800&auto=format&fit=crop',
    tag: 'KESEHATAN',
  },
];

export function AnnouncementSection() {
  const firestore = useFirestore();

  const announcementsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'announcements'), orderBy('publishDate', 'desc'), limit(6));
  }, [firestore]);

  const { data: remoteAnnouncements } = useCollection<Announcement>(announcementsQuery, {
    suppressGlobalError: true,
  });

  const items: AnnouncementDisplay[] = useMemo(() => {
    const tags = ['MAKLUMAT', 'BANSOS', 'PBB-P2', 'KESEHATAN'];
    if (remoteAnnouncements && remoteAnnouncements.length > 0) {
      const list: AnnouncementDisplay[] = remoteAnnouncements.map((item, idx) => ({
        ...item,
        imageUrl: item.imageUrl || DEFAULT_ANNOUNCEMENTS[idx % DEFAULT_ANNOUNCEMENTS.length].imageUrl,
        tag: (item as any).tag || tags[idx % tags.length],
      }));
      DEFAULT_ANNOUNCEMENTS.forEach((def) => {
        if (list.length < 4 && !list.some((c) => c.id === def.id)) {
          list.push(def);
        }
      });
      return list;
    }
    return DEFAULT_ANNOUNCEMENTS;
  }, [remoteAnnouncements]);

  const featured = items[0] || DEFAULT_ANNOUNCEMENTS[0];

  return (
    <PresentationSheet
      id="pengumuman-desa"
      sectionNumber="07"
      deckLabel="Maklumat Resmi"
    >
      {/* Header Band Ocean Teal dengan Siluet Pohon Kelapa & Geometris */}
      <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-r from-[#062433] via-[#0a5266] to-[#0E7490] text-white p-5 sm:p-7 mb-5 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_12px_32px_rgba(6,30,43,0.16)]">
        <CardSilhouetteOverlay pattern="geometric" />
        <div className="relative z-10 space-y-1">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-200">
            <Megaphone className="h-3.5 w-3.5 text-cyan-300" />
            <span>Maklumat &amp; Edaran Resmi</span>
          </div>
          <h2 className="font-hero font-bold text-xl sm:text-2xl lg:text-[28px] tracking-tight text-white leading-tight">
            Pengumuman &amp; Informasi Warga
          </h2>
        </div>
        <Link
          href="/pengumuman/"
          className="relative z-10 inline-flex items-center gap-2 self-start sm:self-auto px-4.5 py-2 rounded-full bg-white hover:bg-cyan-200 text-[#061E2B] font-hero text-xs font-bold transition-all shrink-0 shadow-sm"
        >
          <span>Semua Pengumuman</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Layout 2 Kolom Seimbang & Presisi (Kiri 4 Baris Rapat, Kanan Kartu Sorotan Sejajar Tinggi) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* KIRI (7 cols): 4 Baris Maklumat Rapi & Proporsional */}
        <motion.div
          variants={staggerContainer(0.07, 0.03)}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="lg:col-span-7 flex flex-col justify-between gap-3"
        >
          {items.slice(0, 4).map((item, idx) => (
            <motion.div
              key={item.id || idx}
              variants={listItemStagger}
              whileHover={{ x: 4 }}
              transition={SPRING_TACTILE}
            >
              <Link
                href={`/pengumuman/detail?id=${item.id}`}
                className="group flex items-center gap-3.5 p-3.5 sm:px-4 sm:py-3.5 rounded-2xl bg-[#F3F7F9] dark:bg-white/[0.04] hover:bg-[#E6F1F5] dark:hover:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 transition-all"
              >
                {/* Pill Kategori Kiri (Mengacu Slide 9 Referensi) */}
                <span
                  className={`inline-flex items-center justify-center px-3 py-1.5 rounded-full font-hero text-[10px] font-bold uppercase tracking-wider shrink-0 w-24 sm:w-28 text-center shadow-2xs ${
                    idx === 0
                      ? 'bg-[#0E7490] text-white'
                      : 'bg-[#061E2B] text-white dark:bg-cyan-950 dark:text-cyan-200'
                  }`}
                >
                  {item.tag || 'EDARAN'}
                </span>

                {/* Judul, Ringkasan & Tanggal */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-[10.5px] font-mono text-[#0E7490] dark:text-cyan-300 mb-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 shrink-0" />
                      {formatDisplayDate(item.publishDate)}
                    </span>
                    <span className="text-slate-300 dark:text-slate-600">•</span>
                    <span className="truncate font-hero text-slate-500 dark:text-slate-400">
                      {item.authorName || 'Pemerintah Desa'}
                    </span>
                  </div>
                  <h3 className="font-hero font-bold text-xs sm:text-[13.5px] text-[#061E2B] dark:text-white group-hover:text-[#0E7490] dark:group-hover:text-cyan-300 transition-colors line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="font-hero text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                    {item.content}
                  </p>
                </div>

                {/* Tombol Lingkaran Panah Kanan */}
                <span className="h-8 w-8 rounded-full bg-white dark:bg-white/10 group-hover:bg-[#0E7490] text-[#0E7490] group-hover:text-white dark:text-cyan-300 border border-slate-200/80 dark:border-white/10 flex items-center justify-center shrink-0 transition-all">
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* KANAN (5 cols): Kartu Pratinjau Maklumat Utama Sejajar Tinggi */}
        <motion.div
          variants={cardFadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="lg:col-span-5 flex"
        >
          <div className="w-full rounded-[22px] bg-[#F3F7F9] dark:bg-[#0f2230] border border-slate-200/85 dark:border-white/10 p-4 sm:p-5 flex flex-col justify-between gap-3.5">
            <div className="space-y-3">
              {/* Thumbnail dengan Overlay Badge & Tanggal agar Hemat Ruang Vertikal */}
              <div className="relative w-full h-44 sm:h-48 rounded-2xl overflow-hidden bg-[#061E2B]">
                <Image
                  src={featured.imageUrl || DEFAULT_ANNOUNCEMENTS[0].imageUrl || ''}
                  alt={featured.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#061E2B]/80 via-transparent to-black/20" />
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0E7490] text-white font-hero text-[10px] font-bold uppercase tracking-wider shadow-sm">
                  Sorotan Utama
                </div>
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10.5px] font-mono text-cyan-100">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-cyan-300" />
                    {formatDisplayDate(featured.publishDate)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-hero text-white/90 truncate max-w-[160px]">
                    <User className="h-3 w-3 text-cyan-300 shrink-0" />
                    {featured.authorName || 'Sekretariat Desa'}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <h3 className="font-hero font-bold text-sm sm:text-base text-[#061E2B] dark:text-white leading-snug line-clamp-2">
                  {featured.title}
                </h3>
                <p className="font-hero text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                  {featured.content}
                </p>
              </div>
            </div>

            <Link
              href={`/pengumuman/detail?id=${featured.id}`}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#061E2B] hover:bg-[#0E7490] text-white font-hero text-xs font-bold uppercase tracking-wider transition-all"
            >
              <span>Baca Maklumat Lengkap</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </motion.div>
      </div>
    </PresentationSheet>
  );
}
