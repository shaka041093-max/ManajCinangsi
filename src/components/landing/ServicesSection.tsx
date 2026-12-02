'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { doc } from 'firebase/firestore';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { ServiceCardConfig, ServiceCardsSettingsInfo } from '@/lib/types';
import { DEFAULT_SERVICE_CARDS } from '@/lib/default-service-cards';
import { PresentationSheet } from './PresentationSheet';
import {
  staggerContainer,
  cardFadeUp,
  VIEWPORT_ONCE,
  SPRING_TACTILE,
} from './motion-variants';

export function ServicesSection() {
  const firestore = useFirestore();

  const serviceCardsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'serviceCards');
  }, [firestore]);

  const { data: remoteData } = useDoc<ServiceCardsSettingsInfo>(serviceCardsRef, {
    suppressGlobalError: true,
  });

  const [cards, setCards] = React.useState<ServiceCardConfig[]>(DEFAULT_SERVICE_CARDS);

  const resolveCardImage = (
    foundUrl: string | undefined,
    defUrl: string | undefined
  ): string | undefined => {
    if (!foundUrl) return defUrl;
    const isOldPlaceholder =
      foundUrl.includes('toac8ivq1eaxjmkzlq9v') ||
      foundUrl.includes('photo-1526304640581') ||
      foundUrl.includes('photo-1497366216548') ||
      foundUrl.includes('photo-1500382017468') ||
      foundUrl.includes('photo-1506744038136') ||
      foundUrl.includes('photo-1511632765486') ||
      foundUrl.includes('photo-1529156069898') ||
      foundUrl.includes('photo-1517457373958');
    return isOldPlaceholder ? defUrl : foundUrl;
  };

  React.useEffect(() => {
    try {
      const cached = localStorage.getItem('cached_service_cards_v3');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const merged = DEFAULT_SERVICE_CARDS.map((def) => {
            const found = parsed.find((c: any) => c.id === def.id);
            if (!found) return def;
            return {
              ...def,
              ...found,
              imageUrl: resolveCardImage(found.imageUrl, def.imageUrl),
            };
          });
          setCards(merged);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  React.useEffect(() => {
    if (remoteData?.cards && Array.isArray(remoteData.cards) && remoteData.cards.length > 0) {
      const merged = DEFAULT_SERVICE_CARDS.map((def) => {
        const found = remoteData.cards?.find((c) => c.id === def.id);
        if (!found) return def;
        return {
          ...def,
          ...found,
          imageUrl: resolveCardImage(found.imageUrl, def.imageUrl),
        };
      });
      setCards(merged);
      try {
        localStorage.setItem('cached_service_cards_v3', JSON.stringify(merged));
      } catch {
        // ignore
      }
    }
  }, [remoteData]);

  return (
    <PresentationSheet
      id="layanan-desa"
      sectionNumber="02"
      deckLabel="Layanan Mandiri"
      variant="ocean"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-7 border-b border-white/15">
        <div>
          <h2 className="font-display font-semibold text-2xl sm:text-3xl lg:text-[38px] tracking-[-0.025em] text-white leading-[1.15]">
            Layanan Mandiri Terpadu
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-cyan-100/85 max-w-[60ch]">
            Akses cepat pengurusan surat menyurat, cek pajak PBB-P2, dan informasi desa bebas pungutan.
          </p>
        </div>
        <Link
          href="/pelayanan-desa/"
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-full bg-white/15 hover:bg-[#f4c430] text-white hover:text-[#061E2B] border border-white/25 text-xs font-semibold transition-colors duration-200"
        >
          <span>Semua Layanan</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 4 Kartu Putih Vertikal di atas Latar Ocean Teal (persis Slide "Business Areas") */}
      <motion.div
        variants={staggerContainer(0.07, 0.04)}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {cards.map((item, idx) => {
          const currentImg = item.imageUrl || DEFAULT_SERVICE_CARDS[idx]?.imageUrl;
          const isPriority = item.id === 'surat' || item.id === 'pbb';

          return (
            <motion.div
              key={item.id}
              variants={cardFadeUp}
              whileHover={{ y: -6 }}
              transition={SPRING_TACTILE}
              className="h-full"
            >
              <Link
                href={item.href}
                className="group flex flex-col justify-between h-full rounded-[22px] bg-white dark:bg-[#0d1c2b] text-[#061E2B] dark:text-white p-4 shadow-[0_14px_34px_rgba(3,20,30,0.28)] border border-white/80 dark:border-white/10 transition-all duration-300"
              >
                {/* Header Kartu: Judul + Tombol Lingkaran Panah (→) */}
                <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100 dark:border-white/10">
                  <div className="min-w-0">
                    <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#0E7490] dark:text-cyan-400 block truncate">
                      {item.category || 'LAYANAN WARGA'}
                    </span>
                    <h3 className="font-hero font-bold text-sm sm:text-[15px] text-[#061E2B] dark:text-white group-hover:text-[#0E7490] dark:group-hover:text-cyan-300 transition-colors line-clamp-1 mt-0.5">
                      {item.title}
                    </h3>
                  </div>
                  <span className="h-7 w-7 rounded-full bg-[#EBF5F8] group-hover:bg-[#0E7490] text-[#0E7490] group-hover:text-white dark:bg-white/10 dark:text-cyan-300 flex items-center justify-center shrink-0 transition-all duration-200">
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>

                {/* Thumbnail Gambar */}
                <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 mb-3">
                  {currentImg ? (
                    <Image
                      src={currentImg}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 92vw, 25vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      loading="lazy"
                      unoptimized
                      suppressHydrationWarning
                    />
                  ) : (
                    <div className="w-full h-full bg-[#062433]" />
                  )}
                </div>

                {/* Deskripsi + Bottom Ocean Teal Pill Tag */}
                <div className="flex-1 flex flex-col justify-between gap-3">
                  <p className="font-hero text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {item.subtitle}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full font-hero text-[10px] font-bold uppercase tracking-wider ${
                        isPriority
                          ? 'bg-[#061E2B] text-[#f4c430] dark:bg-[#f4c430] dark:text-[#061E2B]'
                          : 'bg-[#EBF5F8] text-[#0E7490] dark:bg-cyan-950/60 dark:text-cyan-300'
                      }`}
                    >
                      {item.badge || 'LAYANAN'}
                    </span>
                    <span className="font-hero text-[11px] font-bold text-[#0E7490] dark:text-cyan-300 group-hover:underline">
                      Akses →
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>
    </PresentationSheet>
  );
}
