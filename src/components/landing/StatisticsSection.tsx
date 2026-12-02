'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMemoFirebase, useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { ArrowUpRight, BarChart3, PieChart, Users, Home, MapPin } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { PresentationSheet, CardSilhouetteOverlay } from './PresentationSheet';
import {
  staggerContainer,
  metricReveal,
  VIEWPORT_ONCE,
  EASE_OUT_EXPO,
  SPRING_TACTILE,
} from './motion-variants';

const StatisticsCharts = dynamic(
  () => import('./StatisticsCharts').then((mod) => mod.StatisticsCharts),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 w-full items-center justify-center rounded-2xl bg-[#F2F6F8] dark:bg-white/5 p-6 text-slate-500 dark:text-slate-400 font-hero text-xs sm:text-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-4 h-4 border-2 border-[#0E7490] border-t-transparent rounded-full animate-spin" />
          <span>Memuat Grafik Demografi...</span>
        </div>
      </div>
    ),
  }
);

export function StatisticsSection() {
  const [viewMode, setViewMode] = useState<'summary' | 'charts'>('summary');
  const firestore = useFirestore();

  const statsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'statistics');
  }, [firestore]);

  const { data: statsDoc } = useDoc<any>(statsRef);

  const totalPenduduk = statsDoc?.total ? Number(statsDoc.total).toLocaleString('id-ID') : '8.236';
  const totalKK = statsDoc?.totalKK ? Number(statsDoc.totalKK).toLocaleString('id-ID') : '2.640';
  const male = statsDoc?.maleCount ?? 4220;
  const female = statsDoc?.femaleCount ?? 4016;
  const totalNum = male + female || 1;
  const malePct = ((male / totalNum) * 100).toFixed(1);
  const femalePct = ((female / totalNum) * 100).toFixed(1);
  const maleFormatted = Number(male).toLocaleString('id-ID');
  const femaleFormatted = Number(female).toLocaleString('id-ID');

  return (
    <PresentationSheet
      id="statistik-desa"
      sectionNumber="06"
      deckLabel="Statistik & Demografi"
    >
      {/* Header + Switcher Bergaya Slide 6 "Core Competencies" */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h2 className="font-hero font-bold text-2xl sm:text-3xl lg:text-[34px] tracking-tight text-[#061E2B] dark:text-white leading-tight">
            Statistik <span className="text-[#0E7490] dark:text-cyan-400">Kependudukan &amp; Wilayah</span>
          </h2>
          <p className="mt-1 font-hero text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl">
            Data riil demografi, komposisi penduduk, dan pembagian wilayah dusun di Desa Cinangsi secara terbuka
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-1 rounded-full bg-[#F1F5F8] dark:bg-white/5 border border-slate-200/80 dark:border-white/10">
            <button
              type="button"
              onClick={() => setViewMode('summary')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-hero text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'summary'
                  ? 'bg-[#061E2B] dark:bg-[#0E7490] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#061E2B] dark:hover:text-white'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Ringkasan Data</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('charts')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-hero text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'charts'
                  ? 'bg-[#061E2B] dark:bg-[#0E7490] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#061E2B] dark:hover:text-white'
              }`}
            >
              <PieChart className="h-3.5 w-3.5" />
              <span>Grafik Interaktif</span>
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {viewMode === 'summary' ? (
          <motion.div
            key="summary"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.38 }}
            className="space-y-5"
          >
            {/* 3 KARTU METRIK BESAR SIGNATURE SLIDE 6 ("Core Competencies": Ice-Gray / Ocean Teal / Deep Marine Navy) */}
            <motion.div
              variants={staggerContainer(0.09, 0.04)}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5"
            >
              {/* Card 1: Soft Ice-Gray */}
              <motion.div
                variants={metricReveal}
                whileHover={{ y: -5 }}
                transition={SPRING_TACTILE}
                className="rounded-[24px] bg-[#F1F5F8] dark:bg-[#122231] border border-slate-200/80 dark:border-white/10 p-6 flex flex-col justify-between min-h-[220px]"
              >
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-white dark:bg-white/10 font-hero text-[10.5px] font-bold text-[#061E2B] dark:text-cyan-200 shadow-2xs">
                    Total Penduduk
                  </span>
                  <Users className="h-5 w-5 text-[#0E7490] dark:text-cyan-400" />
                </div>

                <div className="my-5 flex items-baseline justify-end gap-1.5">
                  <span className="font-hero font-extrabold text-4xl sm:text-5xl tracking-tight text-[#061E2B] dark:text-white tabular-nums">
                    {totalPenduduk}
                  </span>
                  <span className="font-hero text-sm font-semibold text-[#0E7490] dark:text-cyan-300">
                    Jiwa
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-300/60 dark:border-white/10 text-xs font-hero text-slate-600 dark:text-slate-300 space-y-1">
                  <p>• Laki-laki: <strong className="text-[#061E2B] dark:text-white">{maleFormatted}</strong> ({malePct}%)</p>
                  <p>• Perempuan: <strong className="text-[#061E2B] dark:text-white">{femaleFormatted}</strong> ({femalePct}%)</p>
                </div>
              </motion.div>

              {/* Card 2: Ocean Teal dengan Siluet Ombak */}
              <motion.div
                variants={metricReveal}
                whileHover={{ y: -5 }}
                transition={SPRING_TACTILE}
                className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#0E7490] to-[#085266] text-white p-6 flex flex-col justify-between min-h-[220px] shadow-[0_16px_38px_rgba(14,116,144,0.28)]"
              >
                <CardSilhouetteOverlay pattern="waves" />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-white text-[#0E7490] font-hero text-[10.5px] font-bold">
                    Kepala Keluarga
                  </span>
                  <Home className="h-5 w-5 text-cyan-200" />
                </div>

                <div className="relative z-10 my-5 flex items-baseline justify-end gap-1.5">
                  <span className="font-hero font-extrabold text-4xl sm:text-5xl tracking-tight text-white tabular-nums">
                    {totalKK}
                  </span>
                  <span className="font-hero text-sm font-semibold text-cyan-200">
                    KK
                  </span>
                </div>

                <div className="relative z-10 pt-3 border-t border-white/20 text-xs font-hero text-cyan-50/90 space-y-1">
                  <p>• Persebaran merata di <strong>3 Wilayah Dusun</strong></p>
                  <p>• Tambangan (35%) • Tanjungwangi (33%) • Sindeh (32%)</p>
                </div>
              </motion.div>

              {/* Card 3: Deep Marine Navy dengan Siluet Geometris */}
              <motion.div
                variants={metricReveal}
                whileHover={{ y: -5 }}
                transition={SPRING_TACTILE}
                className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#061E2B] to-[#0b2c3d] text-white p-6 flex flex-col justify-between min-h-[220px] shadow-[0_16px_38px_rgba(6,30,43,0.28)]"
              >
                <CardSilhouetteOverlay pattern="geometric" />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-white text-[#061E2B] font-hero text-[10.5px] font-bold">
                    Wilayah Administrasi
                  </span>
                  <MapPin className="h-5 w-5 text-[#f4c430]" />
                </div>

                <div className="relative z-10 my-5 flex items-baseline justify-end gap-2">
                  <span className="font-hero font-extrabold text-4xl sm:text-5xl tracking-tight text-white tabular-nums">
                    35
                  </span>
                  <span className="font-hero text-sm font-semibold text-[#f4c430]">
                    RT / 4 RW
                  </span>
                </div>

                <div className="relative z-10 pt-3 border-t border-white/15 text-xs font-hero text-slate-300 space-y-1">
                  <p>• Data kependudukan terverifikasi resmi BPS &amp; Desa</p>
                  <p>• Koordinasi aktif pamong desa &amp; pengurus RT/RW</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Strip Bar Komposisi Gender + Tautan Data Lengkap */}
            <div className="rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between text-xs font-hero font-bold">
                  <span className="text-[#061E2B] dark:text-white uppercase tracking-wider">
                    Rasio Komposisi Gender
                  </span>
                  <span className="text-[#0E7490] dark:text-cyan-300 font-mono">
                    L {malePct}% • P {femalePct}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
                  <motion.div
                    initial={{ width: '0%' }}
                    whileInView={{ width: `${malePct}%` }}
                    viewport={VIEWPORT_ONCE}
                    transition={{ duration: 1.0, ease: EASE_OUT_EXPO }}
                    className="h-full bg-[#0E7490]"
                  />
                  <motion.div
                    initial={{ width: '0%' }}
                    whileInView={{ width: `${femalePct}%` }}
                    viewport={VIEWPORT_ONCE}
                    transition={{ duration: 1.0, ease: EASE_OUT_EXPO, delay: 0.15 }}
                    className="h-full bg-[#f4c430]"
                  />
                </div>
              </div>

              <Link
                href="/statistik?tab=kependudukan"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#061E2B] hover:bg-[#0E7490] dark:bg-[#f4c430] dark:hover:bg-white text-white dark:text-[#061E2B] font-hero text-xs font-bold uppercase tracking-wider shrink-0 transition-all"
              >
                <span>Data Statistik Lengkap</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="charts"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.38 }}
          >
            <StatisticsCharts />
          </motion.div>
        )}
      </AnimatePresence>
    </PresentationSheet>
  );
}
