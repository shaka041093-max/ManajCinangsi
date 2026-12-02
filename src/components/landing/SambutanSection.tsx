'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useMemoFirebase, useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useVillageIdentity } from '@/lib/village-identity';
import {
  ArrowRight,
  Clock,
  ShieldCheck,
  Sparkles,
  BadgeCheck,
  FileCheck2,
  Landmark,
  Users,
} from 'lucide-react';
import { PresentationSheet, CardSilhouetteOverlay } from './PresentationSheet';
import {
  staggerContainer,
  cardFadeUp,
  listItemStagger,
  VIEWPORT_ONCE,
  SPRING_TACTILE,
} from './motion-variants';

export function SambutanSection() {
  const firestore = useFirestore();
  const { identity } = useVillageIdentity();
  const profileRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'default');
  }, [firestore]);

  const { data: profileData } = useDoc<{
    kadesPhotoUrl?: string;
    description?: string;
    imageUrl?: string;
  }>(profileRef, { suppressGlobalError: true });

  const rawKadesPhoto =
    profileData?.kadesPhotoUrl ||
    'https://res.cloudinary.com/tmonlpbl/image/upload/f_auto,q_auto,w_320/v1793929224/pemerintahan-desa/inrjz83hif3krkcrbelj.jpg';
  const kadesPhoto = rawKadesPhoto.includes('res.cloudinary.com') && !rawKadesPhoto.includes('/f_auto')
    ? rawKadesPhoto.replace('/image/upload/', '/image/upload/f_auto,q_auto,w_320/')
    : rawKadesPhoto;

  const coreValues = [
    { label: 'Bebas Pungli', sub: '100% Gratis Rp 0', icon: ShieldCheck },
    { label: 'Layanan Cepat', sub: 'Surat Online 24/7', icon: FileCheck2 },
    { label: 'Transparan', sub: 'Terbuka & Akuntabel', icon: Landmark },
    { label: 'Responsif', sub: 'Mengabdi untuk Warga', icon: Sparkles },
  ];

  const missions = [
    {
      num: '01',
      title: 'Pelayanan Publik Prima',
      desc: `Jam layanan Balai Desa ${identity.jamLayanan} didukung portal mandiri 24 jam.`,
      icon: Clock,
    },
    {
      num: '02',
      title: 'Transformasi Digital Desa',
      desc: 'Pengurusan surat pengantar, adminduk, dan cek PBB-P2 secara daring tanpa antre.',
      icon: FileCheck2,
    },
    {
      num: '03',
      title: 'Tata Kelola Bersih & Terbuka',
      desc: 'Publikasi APBDes, statistik kependudukan, dan agenda pembangunan secara terbuka.',
      icon: ShieldCheck,
    },
    {
      num: '04',
      title: 'Kemandirian Ekonomi Warga',
      desc: 'Penguatan potensi pertanian, UMKM lokal, dan gotong royong masyarakat desa.',
      icon: Users,
    },
  ];

  return (
    <PresentationSheet
      id="jelajahi-desa"
      sectionNumber="01"
      deckLabel="Visi & Sambutan"
    >
      {/* Judul Section Editorial */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-7 border-b border-slate-200/80 dark:border-white/10">
        <div>
          <h2 className="font-display font-semibold text-2xl sm:text-3xl lg:text-[38px] tracking-[-0.025em] text-[#061E2B] dark:text-white leading-[1.15]">
            Sambutan &amp; Visi Pemerintahan
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Pemerintah {identity.sebutanDesa} {identity.namaDesa}, {identity.sebutanKecamatan}{' '}
            {identity.namaKecamatan}, {identity.sebutanKabupaten} {identity.namaKabupaten}
          </p>
        </div>
        <Link
          href="/profil-desa/"
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-full bg-[#EEF5F8] hover:bg-[#0E7490] text-[#0E7490] hover:text-white dark:bg-cyan-950/60 dark:text-cyan-300 dark:hover:bg-cyan-400 dark:hover:text-[#061E2B] text-xs font-semibold transition-colors duration-200"
        >
          <span>Profil Lengkap Desa</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Layout 2 Kolom Editorial: Sambutan Kiri + Prioritas Kanan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* KOLOM KIRI (7 cols): Portrait & Kutipan Kepala Desa + 4 Komitmen Pelayanan */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#062230] via-[#0a4d60] to-[#083847] text-white p-5 sm:p-7">
            <CardSilhouetteOverlay pattern="village" />
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-4 flex justify-center sm:justify-start">
                <div className="relative w-32 h-40 sm:w-full sm:h-52 rounded-xl overflow-hidden border border-white/20 bg-[#062433]">
                  <Image
                    src={kadesPhoto}
                    alt={`Kepala Desa ${identity.namaKepalaDesa}`}
                    fill
                    sizes="(max-width: 640px) 140px, 220px"
                    className="object-cover object-top"
                    loading="lazy"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#061E2B]/90 to-transparent" />
                  <div className="absolute bottom-2.5 left-2.5 right-2.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#f4c430] text-[#061E2B] text-[9.5px] font-bold">
                      <BadgeCheck className="h-3 w-3" />
                      Kepala Desa
                    </span>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-8 space-y-3 text-center sm:text-left">
                <h3 className="font-display font-semibold text-xl sm:text-2xl text-white leading-snug tracking-[-0.015em]">
                  Melayani dengan Tulus, Mengabdi untuk Kemandirian Warga
                </h3>
                <p className="text-xs sm:text-sm text-cyan-50/90 leading-relaxed max-w-[60ch]">
                  &ldquo;Transformasi digital ini adalah langkah nyata agar setiap warga dapat mengurus
                  surat pengantar, memeriksa pajak PBB-P2, serta memantau pembangunan desa secara cepat,
                  pasti, dan bebas pungutan liar.&rdquo;
                </p>
                <div className="pt-2 border-t border-white/15 flex flex-wrap items-center justify-center sm:justify-between gap-2 text-xs">
                  <span className="font-bold text-white">
                    {identity.namaKepalaDesa}
                  </span>
                  <span suppressHydrationWarning className="font-mono text-[11px] text-cyan-200/90">
                    {identity.periodeKepalaDesa}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Komitmen Pelayanan (Clean Hairline Grid) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {coreValues.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.label}
                  className="rounded-xl bg-[#F4F8FA] dark:bg-white/[0.03] border border-[#061E2B]/[0.07] dark:border-white/[0.08] p-3.5 flex flex-col gap-1.5"
                >
                  <Icon className="h-4 w-4 text-[#0E7490] dark:text-cyan-300" />
                  <span className="text-xs font-bold text-[#061E2B] dark:text-white leading-tight mt-0.5">
                    {val.label}
                  </span>
                  <span className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                    {val.sub}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* KOLOM KANAN (5 cols): Daftar Prioritas Bersih dengan Hairline Divider */}
        <div className="lg:col-span-5 rounded-2xl bg-[#F4F8FA] dark:bg-[#0A141E] border border-[#061E2B]/[0.07] dark:border-white/[0.08] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-lg sm:text-xl text-[#061E2B] dark:text-white tracking-[-0.015em]">
              Prioritas Pembangunan &amp; Layanan
            </h3>

            <div className="divide-y divide-slate-200/80 dark:divide-white/10">
              {missions.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.num}
                    className="flex items-start gap-3.5 py-3.5 first:pt-1 last:pb-1"
                  >
                    <div className="h-8 w-8 rounded-lg bg-white dark:bg-cyan-950/60 border border-[#061E2B]/[0.07] dark:border-white/10 text-[#0E7490] dark:text-cyan-300 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-[13.5px] font-bold text-[#061E2B] dark:text-white leading-snug">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Link
            href="/layanan-surat/"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#061E2B] hover:bg-[#0E7490] dark:bg-[#f4c430] dark:hover:bg-white text-white dark:text-[#061E2B] text-xs font-bold transition-colors duration-200"
          >
            <span>Ajukan Surat Mandiri</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </PresentationSheet>
  );
}
