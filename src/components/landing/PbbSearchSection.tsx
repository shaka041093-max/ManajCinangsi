'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Receipt,
  CheckCircle2,
  AlertCircle,
  MapPin,
  User,
  Calendar,
  MessageCircle,
  X,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { useVillageIdentity, normalizePhoneToWa } from '@/lib/village-identity';
import { doc, collection, query, where, getDocs, limit } from 'firebase/firestore';
import { PbbRecord, PbbSettings } from '@/lib/types';
import { DhkpRecord } from '@/types/pbb';
import { PresentationSheet } from './PresentationSheet';

const DEMO_PBB_RECORDS: Record<string, PbbRecord> = {
  '330107000100100010': {
    noUrut: 1,
    dhkp: '001/01',
    namaPemilikTanah: 'SUWARNO HADI',
    alamatPemilikTanah: 'RT 02 / RW 01 DUSUN CINANGSI',
    nop: '33.01.070.001.001-0001.0',
    tahun: 2026,
    namaWp: 'SUWARNO HADI',
    alamatObjek: 'DUSUN CINANGSI RT 02 RW 01',
    alamatWp: 'DUSUN CINANGSI RT 02 RW 01',
    luasBumi: 420,
    luasBangunan: 96,
    njopBumi: 84000000,
    njopBangunan: 57600000,
    njopSppt: 141600000,
    pbbYangDibayar: 78500,
    denda: 0,
    keterangan: 'LUNAS',
    petugasPemungut: 'Bpk. Ahmad (Kadus I)',
    tanggalBayar: '12/03/2026',
    tunggakanTahunLalu: 0,
  },
  '330107000100200020': {
    noUrut: 2,
    dhkp: '001/02',
    namaPemilikTanah: 'SITI AMINAH',
    alamatPemilikTanah: 'RT 04 / RW 02 DUSUN CIWANGI',
    nop: '33.01.070.001.002-0002.0',
    tahun: 2026,
    namaWp: 'SITI AMINAH',
    alamatObjek: 'DUSUN CIWANGI RT 04 RW 02',
    alamatWp: 'DUSUN CIWANGI RT 04 RW 02',
    luasBumi: 350,
    luasBangunan: 0,
    njopBumi: 52500000,
    njopBangunan: 0,
    njopSppt: 52500000,
    pbbYangDibayar: 42000,
    denda: 0,
    keterangan: 'BELUM BAYAR',
    petugasPemungut: 'Bpk. Slamet (Kadus II)',
    tanggalBayar: '',
    tunggakanTahunLalu: 0,
  },
  '330107000800100090': {
    noUrut: 9,
    dhkp: '001/09',
    namaPemilikTanah: 'KARSEM',
    alamatPemilikTanah: 'RT 2 RW 1',
    nop: '33.01.070.008.001.0009.0',
    tahun: 2026,
    namaWp: 'RUSLAN BIN ARSAME',
    alamatObjek: 'KP BLOK 001, RT: 000, RW: 00',
    alamatWp: 'RW 01 RT 002 -- CILACAP',
    luasBumi: 2177,
    luasBangunan: 0,
    njopBumi: 139328000,
    njopBangunan: 0,
    njopSppt: 139328000,
    pbbYangDibayar: 62698,
    denda: 0,
    keterangan: 'BELUM BAYAR',
    petugasPemungut: 'RASIWAN',
    tanggalBayar: '',
    tunggakanTahunLalu: 0,
  },
};

const QUICK_DEMO_NOPS = [
  { label: 'Contoh Lunas', nop: '33.01.070.001.001-0001.0' },
  { label: 'Contoh Tagihan', nop: '33.01.070.008.001.0009.0' },
];

export function PbbSearchSection() {
  const [nopInput, setNopInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchResult, setSearchResult] = useState<PbbRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const firestore = useFirestore();

  const pbbSettingsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'pbbSettings');
  }, [firestore]);

  const { identity } = useVillageIdentity();
  const { data: pbbSettings } = useDoc<PbbSettings>(pbbSettingsRef);

  const waContact = pbbSettings?.contactWhatsApp
    ? normalizePhoneToWa(pbbSettings.contactWhatsApp)
    : identity.whatsappSiaga;

  const cleanNop = (val: string) => val.replace(/[^0-9a-zA-Z]/g, '').trim().toUpperCase();

  const normalizeTaxAmount = (val: any): number => {
    if (val === undefined || val === null || val === '') return 0;
    if (typeof val === 'number') {
      if (!Number.isInteger(val)) {
        const parts = String(val).split('.');
        if (parts.length === 2 && parts[1].length === 3 && val < 1000) {
          return Math.round(val * 1000);
        }
      }
      return Math.round(val);
    }
    const str = String(val).trim().replace(/\s+/g, '');
    if (!str) return 0;

    let cleaned = str.replace(/rp\.?/gi, '');
    if (/^\d+,\d{3}$/.test(cleaned)) {
      cleaned = cleaned.replace(/,/g, '');
    } else if (/^\d+\.\d{3}$/.test(cleaned)) {
      cleaned = cleaned.replace(/\./g, '');
    } else if (/^\d{1,3}([.,]\d{3})+$/.test(cleaned)) {
      cleaned = cleaned.replace(/[.,]/g, '');
    } else {
      cleaned = cleaned.replace(/,/g, '.');
    }

    let num = parseFloat(cleaned);
    if (isNaN(num)) return 0;
    if (!Number.isInteger(num) && num < 1000) {
      const parts = String(num).split('.');
      if (parts.length === 2 && parts[1].length === 3) {
        num = Math.round(num * 1000);
      }
    }
    return Math.round(num);
  };

  const formatRupiah = (val: number | string | undefined | null) => {
    const num = normalizeTaxAmount(val);
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  const mapDhkpToPbbRecord = (item: DhkpRecord): PbbRecord => {
    const isLunas = item.statusBayar === 'Lunas';
    const cleanRw = item.rw ? String(item.rw).padStart(3, '0') : '001';
    const cleanRt = item.rt ? String(item.rt).padStart(3, '0') : '001';
    const letak = item.alamatOp || `${item.dusun || 'Desa Cinangsi'} RT ${cleanRt} RW ${cleanRw}`;

    return {
      nop: item.nop,
      namaWp: item.namaWp,
      alamatWp: item.alamatWp || '-',
      alamatObjek: letak,
      tahun: item.tahun || '2026',
      luasBumi: normalizeTaxAmount(item.luasBumi),
      luasBangunan: normalizeTaxAmount(item.luasBangunan),
      njopBumi: normalizeTaxAmount(item.njopBumi),
      njopBangunan: normalizeTaxAmount(item.njopBangunan),
      njopSppt: normalizeTaxAmount(item.njopSppt),
      pbbYangDibayar: normalizeTaxAmount(item.ketetapanNominal),
      denda: 0,
      tunggakanTahunLalu: 0,
      keterangan: isLunas ? 'LUNAS' : 'BELUM BAYAR',
      tanggalBayar: item.tglBayar || (isLunas ? 'Lunas Terverifikasi' : ''),
      petugasPemungut: item.penarikNama || 'Petugas PBB Desa',
      dhkp: `${item.blok || '001'}/${cleanRt}`,
      noUrut: item.rt || '1',
      namaPemilikTanah: item.namaWp,
      alamatPemilikTanah: item.alamatWp || letak,
    };
  };

  const handleSearch = async (e?: React.FormEvent, customNop?: string) => {
    if (e) e.preventDefault();
    const queryStr = customNop !== undefined ? customNop : nopInput;
    if (customNop !== undefined) {
      setNopInput(customNop);
    }
    const cleanTarget = cleanNop(queryStr);

    if (!cleanTarget) {
      setErrorMessage('Silakan masukkan Nomor Objek Pajak (NOP) Anda.');
      setSearchResult(null);
      setHasSearched(true);
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    setSearchResult(null);
    setHasSearched(true);
    setIsDemoMode(false);

    try {
      if (typeof window !== 'undefined') {
        try {
          const cachedPbb = sessionStorage.getItem(`pbb_nop_cache_${cleanTarget}`);
          if (cachedPbb) {
            setSearchResult(JSON.parse(cachedPbb));
            setIsLoading(false);
            return;
          }
        } catch {}
      }

      if (!firestore) {
        throw new Error('Koneksi database tidak tersedia.');
      }

      const colRef = collection(firestore, 'pbb_dhkp');

      const qExact = query(colRef, where('nop', '==', queryStr.trim()), limit(1));
      let snapshot = await getDocs(qExact);

      if (snapshot.empty && cleanTarget.length >= 8) {
        const qPrefix = query(
          colRef,
          where('nop', '>=', queryStr.trim()),
          where('nop', '<=', queryStr.trim() + '\uf8ff'),
          limit(1)
        );
        snapshot = await getDocs(qPrefix);
      }

      if (snapshot.empty && cleanTarget.length >= 10) {
        const prefix = queryStr.trim().substring(0, 10);
        const qFuzzy = query(
          colRef,
          where('nop', '>=', prefix),
          where('nop', '<=', prefix + '\uf8ff'),
          limit(5)
        );
        const fuzzySnap = await getDocs(qFuzzy);
        const matchedDoc = fuzzySnap.docs.find((d) => {
          const data = d.data() as DhkpRecord;
          return cleanNop(data.nop || '') === cleanTarget;
        });

        if (matchedDoc) {
          const matchedData = { id: matchedDoc.id, ...matchedDoc.data() } as DhkpRecord;
          const mapped = mapDhkpToPbbRecord(matchedData);
          if (typeof window !== 'undefined') {
            try {
              sessionStorage.setItem(`pbb_nop_cache_${cleanTarget}`, JSON.stringify(mapped));
            } catch {}
          }
          setSearchResult(mapped);
          return;
        }
      }

      if (!snapshot.empty) {
        const foundDoc = snapshot.docs[0];
        const data = { id: foundDoc.id, ...foundDoc.data() } as DhkpRecord;
        const mapped = mapDhkpToPbbRecord(data);
        if (typeof window !== 'undefined') {
          try {
            sessionStorage.setItem(`pbb_nop_cache_${cleanTarget}`, JSON.stringify(mapped));
          } catch {}
        }
        setSearchResult(mapped);
      } else {
        const demoMatch =
          DEMO_PBB_RECORDS[cleanTarget] ||
          Object.values(DEMO_PBB_RECORDS).find((item) => cleanNop(item.nop) === cleanTarget);
        if (demoMatch) {
          setSearchResult(demoMatch);
          setIsDemoMode(true);
        } else {
          setErrorMessage(
            `Nomor Objek Pajak (NOP) "${queryStr}" tidak ditemukan di Master Data DHKP Desa Cinangsi. Pastikan NOP yang Anda masukkan sudah benar.`
          );
        }
      }
    } catch (err: any) {
      console.error('PBB Search Firestore Error:', err);
      const demoMatch =
        DEMO_PBB_RECORDS[cleanTarget] ||
        Object.values(DEMO_PBB_RECORDS).find((item) => cleanNop(item.nop) === cleanTarget);
      if (demoMatch) {
        setSearchResult(demoMatch);
        setIsDemoMode(true);
      } else {
        setErrorMessage(
          err.message || 'Terjadi kesalahan saat memeriksa data NOP ke server. Silakan coba kembali.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleWhatsApp = (record: PbbRecord) => {
    const isPaid = Boolean(
      (record.tanggalBayar && record.tanggalBayar.trim() !== '' && record.tanggalBayar.trim() !== '-') ||
        record.keterangan?.toUpperCase().includes('LUNAS')
    );
    const statusText = isPaid
      ? `LUNAS (Tanggal Bayar: ${record.tanggalBayar || '-'})`
      : 'BELUM LUNAS';
    const message = `Halo Petugas PBB Desa Cinangsi,%0A%0ASaya ingin konfirmasi data SPPT PBB-P2:%0A- NOP: ${record.nop}%0A- Nama WP: ${record.namaWp}%0A- Alamat Objek: ${record.alamatObjek}%0A- PBB Dibayar: ${formatRupiah(record.pbbYangDibayar)}%0A- Status Terdata: ${statusText}%0A%0AMohon informasi lebih lanjut. Terima kasih.`;
    window.open(`https://wa.me/${waContact.replace(/[^0-9]/g, '')}?text=${message}`, '_blank');
  };

  const hasTanggalBayar = Boolean(
    searchResult?.tanggalBayar &&
      searchResult.tanggalBayar.trim() !== '' &&
      searchResult.tanggalBayar.trim() !== '-' &&
      searchResult.tanggalBayar.trim() !== '0'
  );
  const hasKeteranganLunas = Boolean(
    searchResult?.keterangan && searchResult.keterangan.toUpperCase().includes('LUNAS')
  );
  const isLunas = hasTanggalBayar || hasKeteranganLunas;

  const totalWajibBayar = searchResult
    ? (Number(searchResult.pbbYangDibayar) || 0) +
      (Number(searchResult.denda) || 0) +
      (Number(searchResult.tunggakanTahunLalu) || 0)
    : 0;

  return (
    <PresentationSheet
      id="pbb-section"
      sectionNumber="05"
      deckLabel="Layanan PBB-P2"
      variant="ocean"
      silhouette="waves"
    >
      {/* Header Bergaya Tema Biru Ocean Teal dengan Siluet */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-hero font-bold text-2xl sm:text-3xl lg:text-[34px] tracking-tight text-white leading-tight">
            Cek Tagihan <span className="text-[#f4c430]">Pajak PBB-P2 Online</span>
          </h2>
          <p className="mt-1 font-hero text-xs sm:text-sm text-cyan-100/85 max-w-2xl">
            Periksa rincian ketetapan pajak, luas objek bumi &amp; bangunan, serta status pelunasan SPPT PBB-P2 berbasis Nomor Objek Pajak (NOP)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {QUICK_DEMO_NOPS.map((demo) => (
            <button
              key={demo.nop}
              type="button"
              onClick={() => handleSearch(undefined, demo.nop)}
              className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-[#f4c430] text-white hover:text-[#061E2B] border border-white/25 backdrop-blur-sm font-hero text-[11px] font-semibold transition-all cursor-pointer"
            >
              {demo.label}
            </button>
          ))}
        </div>
      </div>

      {/* Form Pencarian NOP Frosted Glass di atas Tema Biru */}
      <div className="rounded-[22px] bg-white/10 backdrop-blur-md border border-white/20 p-4 sm:p-5 mb-5 shadow-[0_12px_32px_rgba(3,20,30,0.2)]">
        <form onSubmit={(e) => handleSearch(e)} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0E7490] pointer-events-none" />
            <Input
              id="pbb-nop-input"
              name="nop"
              aria-label="Nomor Objek Pajak (NOP)"
              type="text"
              value={nopInput}
              onChange={(e) => setNopInput(e.target.value)}
              placeholder="Masukkan 18 digit NOP (contoh: 33.01.070.001.001-0001.0)"
              className="w-full h-12 pl-11 pr-10 rounded-full bg-white text-[#061E2B] placeholder:text-slate-400 font-mono text-xs sm:text-sm border-0 shadow-sm focus-visible:ring-2 focus-visible:ring-[#f4c430]"
            />
            {nopInput && (
              <button
                type="button"
                onClick={() => {
                  setNopInput('');
                  setSearchResult(null);
                  setHasSearched(false);
                  setErrorMessage('');
                }}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#061E2B] cursor-pointer"
                aria-label="Bersihkan NOP"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Button
            type="submit"
            disabled={isLoading}
            className="h-12 px-7 rounded-full bg-[#f4c430] hover:bg-white text-[#061E2B] font-hero font-bold text-xs uppercase tracking-wider shrink-0 cursor-pointer shadow-[0_8px_24px_rgba(244,196,48,0.28)] transition-all"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Mencari...
              </>
            ) : (
              <>
                <Receipt className="h-4 w-4 mr-2" />
                Cek Tagihan PBB
              </>
            )}
          </Button>
        </form>
      </div>

      {/* Hasil Pencarian atau Info Ringkas (Kartu Putih Kontras Tinggi di atas Latar Biru) */}
      <AnimatePresence mode="wait">
        {errorMessage && (
          <motion.div
            key="pbb-error"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl bg-rose-950/60 backdrop-blur-md border border-rose-300/30 p-4 flex items-start gap-3 text-rose-100 text-xs sm:text-sm font-hero"
          >
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-300" />
            <div className="flex-1">
              <p className="font-semibold">{errorMessage}</p>
            </div>
          </motion.div>
        )}

        {searchResult ? (
          <motion.div
            key="pbb-result"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Kartu Kiri: Identitas Wajib Pajak & Objek */}
              <div className="lg:col-span-7 rounded-[20px] overflow-hidden border border-white/80 dark:border-white/15 bg-white dark:bg-[#0d1c2b] shadow-[0_14px_34px_rgba(3,20,30,0.25)]">
                <div className="px-5 py-3 bg-[#0E7490] text-white flex items-center justify-between gap-2">
                  <span className="font-hero text-xs font-bold uppercase tracking-wider">
                    Identitas Wajib Pajak &amp; Objek
                  </span>
                  <span className="font-mono text-[11px] bg-white/20 px-2.5 py-0.5 rounded-full">
                    SPPT {searchResult.tahun || '2026'}
                  </span>
                </div>
                <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-hero text-[#061E2B] dark:text-white">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">
                      Nomor Objek Pajak (NOP)
                    </span>
                    <span className="font-mono font-bold text-sm text-[#061E2B] dark:text-white">
                      {searchResult.nop}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">
                      Nama Wajib Pajak
                    </span>
                    <span className="font-bold text-sm text-[#061E2B] dark:text-white inline-flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-[#0E7490]" />
                      {searchResult.namaWp}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">
                      Letak Objek Pajak
                    </span>
                    <span className="font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#0E7490] shrink-0" />
                      {searchResult.alamatObjek}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">
                      Luas Bumi / Bangunan
                    </span>
                    <span className="font-bold text-[#061E2B] dark:text-white">
                      {searchResult.luasBumi || 0} m² / {searchResult.luasBangunan || 0} m²
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">
                      Petugas Pemungut
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {searchResult.petugasPemungut || 'Petugas PBB Desa'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Kartu Kanan: Rincian Tagihan & Status */}
              <div className="lg:col-span-5 rounded-[20px] overflow-hidden border border-white/80 dark:border-white/15 bg-white dark:bg-[#0d1c2b] shadow-[0_14px_34px_rgba(3,20,30,0.25)] flex flex-col justify-between">
                <div className="px-5 py-3 bg-[#061E2B] text-white flex items-center justify-between gap-2">
                  <span className="font-hero text-xs font-bold uppercase tracking-wider">
                    Status &amp; Ketetapan
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      isLunas
                        ? 'bg-emerald-500 text-white'
                        : 'bg-[#f4c430] text-[#061E2B]'
                    }`}
                  >
                    {isLunas ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                    {isLunas ? 'LUNAS' : 'BELUM BAYAR'}
                  </span>
                </div>
                <div className="p-5 space-y-3 text-[#061E2B] dark:text-white">
                  <div>
                    <span className="text-[10px] font-hero uppercase tracking-wider text-slate-400 font-semibold block">
                      Total PBB-P2 Terhutang
                    </span>
                    <span className="font-hero font-extrabold text-2xl sm:text-3xl text-[#061E2B] dark:text-white tabular-nums">
                      {formatRupiah(totalWajibBayar)}
                    </span>
                  </div>
                  {isLunas && searchResult.tanggalBayar && (
                    <div className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-700 dark:text-emerald-400">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Dibayar: {searchResult.tanggalBayar}</span>
                    </div>
                  )}
                  {isDemoMode && (
                    <p className="text-[11px] font-hero text-amber-700 dark:text-amber-300">
                      * Menampilkan data simulasi contoh NOP.
                    </p>
                  )}
                  <div className="pt-2 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      onClick={() => handleWhatsApp(searchResult)}
                      className="flex-1 rounded-full bg-[#0E7490] hover:bg-[#061E2B] text-white font-hero text-xs font-bold cursor-pointer"
                    >
                      <MessageCircle className="h-3.5 w-3.5 mr-1.5" />
                      Konfirmasi via WA
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setNopInput('');
                        setSearchResult(null);
                        setHasSearched(false);
                      }}
                      className="rounded-full font-hero text-xs cursor-pointer text-[#061E2B] dark:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : !hasSearched ? (
          /* Ringkasan Dual-Card Putih Bersih di atas Tema Biru */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-[20px] overflow-hidden border border-white/80 dark:border-white/15 bg-white dark:bg-[#0d1c2b] shadow-[0_14px_34px_rgba(3,20,30,0.22)]">
              <div className="px-5 py-2.5 bg-[#0E7490] text-white font-hero text-xs font-bold uppercase tracking-wider">
                Cara Cek Tagihan PBB-P2
              </div>
              <div className="p-4 sm:p-5 space-y-2 font-hero text-xs text-slate-600 dark:text-slate-300">
                <p>1. Siapkan <strong className="text-[#061E2B] dark:text-white">18 digit Nomor Objek Pajak (NOP)</strong> yang tertera pada lembar SPPT Anda.</p>
                <p>2. Ketik NOP pada kolom pencarian di atas (dengan atau tanpa tanda titik/strip).</p>
                <p>3. Klik <strong className="text-[#061E2B] dark:text-white">Cek Tagihan PBB</strong> untuk melihat rincian luas tanah, nominal, dan status pelunasan.</p>
              </div>
            </div>

            <div className="rounded-[20px] overflow-hidden border border-white/80 dark:border-white/15 bg-white dark:bg-[#0d1c2b] shadow-[0_14px_34px_rgba(3,20,30,0.22)]">
              <div className="px-5 py-2.5 bg-[#061E2B] text-white font-hero text-xs font-bold uppercase tracking-wider">
                Transparansi &amp; Konfirmasi Pembayaran
              </div>
              <div className="p-4 sm:p-5 space-y-2 font-hero text-xs text-slate-600 dark:text-slate-300">
                <p>• Data tersinkronisasi langsung dengan <strong className="text-[#061E2B] dark:text-white">Master DHKP Pemerintah Desa Cinangsi</strong>.</p>
                <p>• Pembayaran dapat dilakukan melalui kolektor dusun resmi atau kanal perbankan daerah.</p>
                <p>• Gunakan tombol <strong className="text-[#061E2B] dark:text-white">Konfirmasi via WA</strong> pada hasil pencarian untuk verifikasi cepat.</p>
              </div>
            </div>
          </div>
        ) : null}
      </AnimatePresence>
    </PresentationSheet>
  );
}
