'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useFirestore, useMemoFirebase, useDoc } from '@/firebase';
import { doc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { Users, Calendar, Globe, Radio } from 'lucide-react';

interface MainStats {
  total?: number;
  today?: number;
  thisMonth?: number;
  lastDate?: string;
  lastMonth?: string;
}

interface PeriodStats {
  count?: number;
}

const TIME_ZONE = 'Asia/Jakarta';

/** Mengembalikan kunci tanggal & bulan berdasarkan zona waktu WIB. */
function getDateKeys(date = new Date()) {
  const dayKey = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
  return { dayKey, monthKey: dayKey.slice(0, 7) };
}

/** Hook animasi hitung naik agar perubahan angka terasa "live". */
function useCountUp(target: number | null, duration = 900) {
  const [value, setValue] = useState<number | null>(target);
  const fromRef = useRef<number>(target ?? 0);

  useEffect(() => {
    if (target === null) return;
    const from = fromRef.current;
    if (from === target) {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = Math.round(from + (target - from) * eased);
      setValue(current);
      if (p < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      fromRef.current = target;
    };
  }, [target, duration]);

  return value;
}

/** Angka statistik dengan animasi + efek kilat saat bertambah. */
function StatValue({ value, highlight = false }: { value: number | null; highlight?: boolean }) {
  const animated = useCountUp(value);
  const [flash, setFlash] = useState(false);
  const prev = useRef<number | null>(value);

  useEffect(() => {
    if (value !== null && prev.current !== null && value > prev.current) {
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 900);
      prev.current = value;
      return () => clearTimeout(t);
    }
    prev.current = value;
  }, [value]);

  if (animated === null) {
    return <span className="inline-block h-3 w-8 rounded bg-slate-700/70 animate-pulse align-middle" />;
  }

  return (
    <span
      className={[
        'font-mono tabular-nums text-[11px] sm:text-xs transition-all duration-500',
        highlight ? 'font-black text-cyan-300' : 'font-bold text-white',
        flash ? 'scale-110 text-cyan-200 drop-shadow-[0_0_6px_rgba(103,232,249,0.7)]' : '',
      ].join(' ')}
    >
      {animated.toLocaleString('id-ID')}
    </span>
  );
}

export function VisitorCounter() {
  const firestore = useFirestore();
  const [keys] = useState(() => getDateKeys());
  const [optimisticStats, setOptimisticStats] = useState<MainStats | null>(null);

  // HEMAT KUOTA: Cukup gunakan 1 dokumen tunggal (counters/visitors) dengan cache 15 menit (BUKAN 3 listener realtime!)
  const mainRef = useMemoFirebase(
    () => (firestore ? doc(firestore, 'counters', 'visitors') : null),
    [firestore]
  );

  const main = useDoc<MainStats>(mainRef, { cacheTtl: 15 * 60 * 1000, suppressGlobalError: true });

  // Catat kunjungan (maksimal 1x per perangkat per hari via localStorage, hanya 1 Read + 1 Write dokumen tunggal)
  useEffect(() => {
    if (!firestore) return;
    const { dayKey, monthKey } = keys;
    const visitKey = `Cinangsi_visit_${dayKey}`;
    if (typeof window === 'undefined') return;
    try {
      if (localStorage.getItem(visitKey) || sessionStorage.getItem(visitKey)) return;
      localStorage.setItem(visitKey, 'pending');
      sessionStorage.setItem(visitKey, 'pending');
    } catch {
      return;
    }

    const mainDoc = doc(firestore, 'counters', 'visitors');

    runTransaction(firestore, async (tx) => {
      const mainSnap = await tx.get(mainDoc);
      const m = (mainSnap.data() || {}) as MainStats;

      const prevMonth = m.lastMonth === monthKey ? Number(m.thisMonth) || 0 : 0;
      const prevDay = m.lastDate === dayKey ? Number(m.today) || 0 : 0;

      const newMonth = prevMonth + 1;
      const newDay = prevDay + 1;
      const newTotal = (Number(m.total) || 0) + 1;

      const updated: MainStats = {
        total: newTotal,
        thisMonth: newMonth,
        today: newDay,
        lastDate: dayKey,
        lastMonth: monthKey,
      };

      tx.set(
        mainDoc,
        {
          ...updated,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      return updated;
    })
      .then((updated) => {
        setOptimisticStats(updated);
        try {
          localStorage.setItem(visitKey, 'true');
          sessionStorage.setItem(visitKey, 'true');
        } catch {}
      })
      .catch((err) => {
        try {
          localStorage.removeItem(visitKey);
          sessionStorage.removeItem(visitKey);
        } catch {}
        console.debug('Visitor counter tracking info:', err);
      });
  }, [firestore, keys]);

  // Kalkulasi tampilan dari 1 dokumen terpadu
  const activeData = optimisticStats || main.data;
  const loaded = (!main.isLoading || !!optimisticStats) && !!firestore;

  const todayCount = !loaded
    ? null
    : activeData?.lastDate === keys.dayKey
      ? Number(activeData?.today) || 0
      : 0;

  const monthCount = !loaded
    ? null
    : activeData?.lastMonth === keys.monthKey
      ? Number(activeData?.thisMonth) || 0
      : 0;

  const totalCount = !loaded ? null : Math.max(Number(activeData?.total) || 0, monthCount ?? 0);

  const monthLabel = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    timeZone: TIME_ZONE,
  }).format(new Date());

  return (
    <div className="inline-flex flex-wrap items-center gap-2 sm:gap-3 rounded-xl sm:rounded-full bg-[#04151F]/85 border border-cyan-300/25 px-3.5 py-1.5 sm:px-4 sm:py-2 backdrop-blur-md shadow-lg text-xs">
      {/* Label & Realtime Indicator */}
      <div className="flex items-center gap-2 pr-1">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-300 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-300" />
        </span>
        <span className="text-[10px] sm:text-[11px] font-hero font-bold uppercase tracking-wider text-slate-200">
          Pengunjung
        </span>
        <span className="text-[8px] sm:text-[9px] font-mono font-semibold uppercase tracking-wider text-cyan-200 bg-cyan-400/10 border border-cyan-300/25 px-1.5 py-0.5 rounded-full flex items-center gap-1">
          <Radio className="h-2 w-2 animate-pulse text-cyan-300" />
          Live
        </span>
      </div>

      <div className="hidden sm:block h-3.5 w-px bg-white/15" />

      {/* Hari Ini */}
      <div className="flex items-center gap-1.5 px-1 text-slate-300">
        <Users className="h-3 w-3 text-cyan-300 shrink-0" />
        <span className="text-[10px] sm:text-[11px]">Hari ini:</span>
        <StatValue value={todayCount} />
      </div>

      <div className="h-3.5 w-px bg-white/15" />

      {/* Bulan Ini */}
      <div
        className="flex items-center gap-1.5 px-1 text-slate-300"
        title={`Total kunjungan bulan ${monthLabel}`}
      >
        <Calendar className="h-3 w-3 text-cyan-300 shrink-0" />
        <span className="text-[10px] sm:text-[11px]">Bulan ini:</span>
        <StatValue value={monthCount} />
      </div>

      <div className="h-3.5 w-px bg-white/15" />

      {/* Total */}
      <div
        className="flex items-center gap-1.5 pl-1 text-slate-300"
        title="Total kunjungan sepanjang waktu"
      >
        <Globe className="h-3 w-3 text-cyan-300 shrink-0" />
        <span className="text-[10px] sm:text-[11px]">Total:</span>
        <StatValue value={totalCount} highlight />
      </div>
    </div>
  );
}
