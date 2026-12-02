'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar } from 'lucide-react';
import { AgendaDesaPublicView } from '@/components/agenda/AgendaDesaPublicView';
import { PresentationSheet } from './PresentationSheet';
import { listItemStagger, VIEWPORT_ONCE } from './motion-variants';

export function AgendaSection() {
  return (
    <PresentationSheet
      id="agenda-desa-section"
      sectionNumber="04"
      deckLabel="Agenda & Jadwal"
    >
      {/* Header Ringkas Bergaya Slide 4 "Company History / Timeline" */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 sm:mb-6">
        <div>
          <h2 className="font-hero font-bold text-2xl sm:text-3xl tracking-tight text-[#061E2B] dark:text-white leading-tight">
            Agenda Kegiatan <span className="text-[#0E7490] dark:text-cyan-400">Desa Cinangsi</span>
          </h2>
          <p className="mt-1 font-hero text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Jadwal kedinasan, musyawarah, serta kegiatan kemasyarakatan yang terintegrasi langsung
          </p>
        </div>
        <Link
          href="/pelayanan-desa?tab=agenda-desa"
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-full bg-[#0E7490] hover:bg-[#061E2B] text-white font-hero text-xs font-semibold transition-all duration-200"
        >
          <Calendar className="h-3.5 w-3.5" />
          <span>Kalender Lengkap</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Konten Agenda Publik dalam Container Bersih */}
      <div className="rounded-[20px] bg-[#F4F8FA] dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 p-3.5 sm:p-5">
        <AgendaDesaPublicView isLanding={true} />
      </div>

      {/* Footer Strip */}
      <motion.div
        variants={listItemStagger}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        className="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left"
      >
        <p className="font-hero text-[11px] text-slate-500 dark:text-slate-400">
          * Terintegrasi langsung dengan Google Calendar resmi Pemerintah Desa Cinangsi.
        </p>
        <Link
          href="/pelayanan-desa?tab=agenda-desa"
          className="inline-flex items-center gap-1.5 font-hero text-xs font-bold text-[#0E7490] dark:text-cyan-400 hover:underline"
        >
          <span>Buka Seluruh Jadwal</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </motion.div>
    </PresentationSheet>
  );
}
