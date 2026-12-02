'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  MessageSquareWarning,
  ArrowRight,
  ShieldCheck,
  Clock,
  PhoneCall,
  Lock,
} from 'lucide-react';
import { PresentationSheet, CardSilhouetteOverlay } from './PresentationSheet';
import {
  staggerContainer,
  listItemStagger,
  VIEWPORT_ONCE,
} from './motion-variants';
import { doc } from 'firebase/firestore';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { ImportantNumbersData } from '@/lib/types';
import { useVillageIdentity } from '@/lib/village-identity';

export function CitizenHubSection() {
  const firestore = useFirestore();
  const { identity } = useVillageIdentity();
  const numbersRef = useMemoFirebase(
    () => (firestore ? doc(firestore, 'villageProfile', 'importantNumbers') : null),
    [firestore],
  );
  const { data: numbersData } = useDoc<ImportantNumbersData>(numbersRef, {
    suppressGlobalError: true,
  });

  const servicePhone = numbersData?.servicePhoneNumber?.trim() || identity.teleponDesa;
  const servicePhoneHref = `tel:${servicePhone.replace(/[^0-9+]/g, '')}`;

  const findContact = (keyword: string) =>
    numbersData?.contacts?.find((c) => c.label.toLowerCase().includes(keyword.toLowerCase()));

  const bidanContact = findContact('bidan');
  const kadesContact = findContact('kepala desa');

  const guarantees = [
    { num: '01', text: 'Kerahasiaan identitas pelapor terjamin aman', icon: Lock },
    { num: '02', text: 'Respon verifikasi cepat maksimal 2x24 jam', icon: Clock },
    { num: '03', text: 'Tindak lanjut laporan akuntabel & transparan', icon: ShieldCheck },
  ];

  const emergencyContacts = [
    {
      label: `Pelayanan Utama ${identity.sebutanDesa} ${identity.namaDesa}`,
      phone: servicePhone,
      href: servicePhoneHref,
      code: '01',
    },
    {
      label: bidanContact?.label || 'Bidan Desa (Ibu & Anak)',
      phone: bidanContact?.number || servicePhone,
      href: `tel:${(bidanContact?.number || servicePhone).replace(/[^0-9+]/g, '')}`,
      code: '02',
    },
    {
      label: kadesContact?.label || `Kantor Balai ${identity.sebutanDesa} ${identity.namaDesa}`,
      phone: kadesContact?.number || servicePhone,
      href: `tel:${(kadesContact?.number || servicePhone).replace(/[^0-9+]/g, '')}`,
      code: '03',
    },
  ];

  return (
    <PresentationSheet
      id="kontak-warga"
      sectionNumber="09"
      deckLabel="Partisipasi & Siaga"
    >
      {/* Top Dark Ocean Panoramic Banner dengan Siluet Ombak */}
      <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-r from-[#061E2B] via-[#0a4658] to-[#0E7490] text-white p-6 sm:p-8 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <CardSilhouetteOverlay pattern="waves" />
        <div className="relative z-10 space-y-1.5 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/15 font-mono text-[10px] uppercase tracking-[0.18em] text-[#f4c430]">
            Pusat Interaksi &amp; Layanan Cepat
          </span>
          <h2 className="font-hero font-bold text-2xl sm:text-3xl tracking-tight text-white">
            Partisipasi Warga &amp; Kontak Siaga 24 Jam
          </h2>
          <p className="font-hero text-xs sm:text-sm text-cyan-100/85">
            Kanal pengaduan masyarakat yang rahasia serta daftar nomor darurat siaga Desa Cinangsi.
          </p>
        </div>
        <Link
          href="/pengaduan/"
          className="relative z-10 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#f4c430] hover:bg-white text-[#061E2B] font-hero text-xs font-bold uppercase tracking-wider shrink-0 transition-all"
        >
          <MessageSquareWarning className="h-4 w-4" />
          <span>Buat Pengaduan</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 2-Column Clean Dotted-Leader Directory (persis bagian bawah Slide 1 "Index") */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Kolom Kiri: Jaminan Pengaduan & Aspirasi */}
        <motion.div
          variants={staggerContainer(0.08, 0.04)}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="rounded-[22px] bg-[#F3F7F9] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-hero font-bold text-base sm:text-lg text-[#061E2B] dark:text-white">
                Pengaduan &amp; Aspirasi Warga
              </h3>
              <span className="px-3 py-0.5 rounded-full bg-[#0E7490] text-white font-mono text-[10px] font-bold uppercase">
                Rahasia
              </span>
            </div>

            <div className="space-y-3">
              {guarantees.map((g) => {
                const Icon = g.icon;
                return (
                  <motion.div
                    key={g.num}
                    variants={listItemStagger}
                    className="flex items-center gap-3 pb-2.5 border-b border-dashed border-slate-300/80 dark:border-white/15 last:border-0 last:pb-0"
                  >
                    <span className="h-7 w-7 rounded-full bg-[#061E2B] dark:bg-[#0E7490] text-white flex items-center justify-center shrink-0">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-hero text-xs sm:text-[13px] font-medium text-slate-700 dark:text-slate-200 flex-1">
                      {g.text}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-[#0E7490] dark:text-cyan-400">
                      {g.num}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <Link
            href="/pengaduan/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#061E2B] hover:bg-[#0E7490] text-white font-hero text-xs font-bold uppercase tracking-wider transition-all"
          >
            <span>Sampaikan Aspirasi Sekarang</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>

        {/* Kolom Kanan: Direktori Nomor Darurat Siaga 24 Jam */}
        <motion.div
          variants={staggerContainer(0.08, 0.04)}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="rounded-[22px] bg-[#F3F7F9] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-hero font-bold text-base sm:text-lg text-[#061E2B] dark:text-white">
                Kontak Penting &amp; Darurat
              </h3>
              <span className="px-3 py-0.5 rounded-full bg-rose-600 text-white font-mono text-[10px] font-bold uppercase">
                Siaga 24/7
              </span>
            </div>

            <div className="space-y-3">
              {emergencyContacts.map((c) => (
                <motion.a
                  key={c.code}
                  variants={listItemStagger}
                  href={c.href}
                  className="group flex items-center gap-3 pb-2.5 border-b border-dashed border-slate-300/80 dark:border-white/15 last:border-0 last:pb-0 hover:translate-x-1 transition-transform"
                >
                  <span className="h-7 w-7 rounded-full bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 text-[#0E7490] dark:text-cyan-300 flex items-center justify-center shrink-0">
                    <PhoneCall className="h-3.5 w-3.5" />
                  </span>
                  <span className="font-hero text-xs sm:text-[13px] font-semibold text-[#061E2B] dark:text-white group-hover:text-[#0E7490] dark:group-hover:text-cyan-300 flex-1 truncate">
                    {c.label}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#0E7490] dark:text-[#f4c430] shrink-0">
                    {c.phone}
                  </span>
                </motion.a>
              ))}
            </div>
          </div>

          <Link
            href="/nomor-penting/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#EBF5F8] hover:bg-[#0E7490] text-[#0E7490] hover:text-white dark:bg-cyan-950/60 dark:text-cyan-300 dark:hover:bg-cyan-500 dark:hover:text-[#061E2B] font-hero text-xs font-bold uppercase tracking-wider transition-all"
          >
            <span>Lihat Semua Nomor Penting</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>
      </div>
    </PresentationSheet>
  );
}
