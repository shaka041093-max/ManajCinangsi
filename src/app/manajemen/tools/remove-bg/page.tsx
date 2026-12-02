'use client';

import React, { useState, useRef } from 'react';
import {
  Scissors,
  UploadCloud,
  Download,
  Loader2,
  Sparkles,
  Server,
  Globe,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Palette,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type BgEngine = 'browser' | 'rembg-local';

const BG_PRESETS = [
  { id: 'transparent', label: 'Transparan', value: 'transparent' },
  { id: 'red', label: 'Merah Pasfoto', value: '#dc2626' },
  { id: 'blue', label: 'Biru Pasfoto', value: '#1d4ed8' },
  { id: 'white', label: 'Putih Bersih', value: '#ffffff' },
  { id: 'navy', label: 'Ocean Navy', value: '#061E2B' },
];

const REMBG_MODELS = [
  { id: 'u2net', label: 'u2net (Umum & Cepat)' },
  { id: 'isnet-general-use', label: 'isnet-general-use (Akurasi Tinggi)' },
  { id: 'birefnet-general', label: 'birefnet-general (Detail Rambut/Objek)' },
  { id: 'u2net_human_seg', label: 'u2net_human_seg (Khusus Pasfoto/Orang)' },
];

export default function RemoveBgToolPage() {
  const [engine, setEngine] = useState<BgEngine>('browser');
  const [rembgUrl, setRembgUrl] = useState('http://127.0.0.1:7000/api/remove');
  const [rembgModel, setRembgModel] = useState('u2net');
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState('');
  const [bgColor, setBgColor] = useState('transparent');
  const [splitPos, setSplitPos] = useState(50);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSelectFile = (file: File) => {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setSourceFile(file);
    setSourceUrl(URL.createObjectURL(file));
    setResultBlob(null);
    setResultUrl('');
    setErrorMsg('');
  };

  const handleProcess = async () => {
    if (!sourceFile) {
      fileRef.current?.click();
      return;
    }
    setIsProcessing(true);
    setErrorMsg('');
    setProgressText('Menyiapkan model segmentasi AI...');

    try {
      let outBlob: Blob;

      if (engine === 'browser') {
        const { removeBackground } = await import('@imgly/background-removal');
        outBlob = await removeBackground(sourceFile, {
          device: 'cpu',
          model: 'isnet_fp16',
          output: { format: 'image/png', quality: 0.95 },
          progress: (key: string, current: number, total: number) => {
            const pct = total > 0 ? Math.round((current / total) * 100) : 0;
            setProgressText(`Memproses AI (${key.replace('fetch:', 'unduh model ').replace('compute:', 'inferensi ')}) ${pct}%`);
          },
        });
      } else {
        setProgressText(`Menghubungi server lokal rembg (${rembgModel})...`);
        const fd = new FormData();
        fd.append('file', sourceFile);
        const target = `${rembgUrl}${rembgUrl.includes('?') ? '&' : '?'}model=${encodeURIComponent(rembgModel)}`;
        const res = await fetch(`/api/tools/local-proxy?target=${encodeURIComponent(target)}`, {
          method: 'POST',
          body: fd,
        });
        if (!res.ok) {
          const errJson = await res.json().catch(() => null);
          throw new Error(errJson?.error || `Server rembg mengembalikan status ${res.status}`);
        }
        outBlob = await res.blob();
      }

      if (resultUrl) URL.revokeObjectURL(resultUrl);
      setResultBlob(outBlob);
      setResultUrl(URL.createObjectURL(outBlob));
      setProgressText('Selesai!');
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          'Gagal menghapus background. Jika memakai mode rembg lokal, pastikan perintah "rembg s --port 7000" sedang berjalan.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = async () => {
    if (!resultBlob || !resultUrl) return;
    const base = (sourceFile?.name || 'image').replace(/\.[^.]+$/, '');

    if (bgColor === 'transparent') {
      const a = document.createElement('a');
      a.href = resultUrl;
      a.download = `${base}-nobg.png`;
      a.click();
      return;
    }

    // Composite dengan warna latar belakang pilihan (misal merah/biru pasfoto)
    const img = new Image();
    img.src = resultUrl;
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${base}-bg-${bgColor.replace('#', '')}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  };

  return (
    <div className="space-y-4 sm:space-y-5 w-full min-w-0">
      {/* Header */}
      <div className="rounded-[22px] bg-gradient-to-br from-[#061E2B] via-[#0A3A4A] to-[#061E2B] text-white p-6 sm:p-8 border border-cyan-400/15 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold text-cyan-300">
              <Scissors className="h-3.5 w-3.5 text-[#f4c430]" />
              <span>Tools Manajemen Desa • AI Background Removal (rembg)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-white">
              Remove Background &amp; Ganti Latar Pasfoto
            </h1>
            <p className="text-xs sm:text-sm text-cyan-100/80 max-w-2xl">
              Hapus latar belakang foto aparatur, pasfoto warga, atau produk UMKM secara otomatis dengan AI langsung di browser (ONNX WebAssembly) atau terhubung ke server lokal <code className="text-[#f4c430]">danielgatis/rembg</code>.
            </p>
          </div>
          <a
            href="https://github.com/danielgatis/rembg"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-cyan-200 hover:text-white underline self-start shrink-0"
          >
            github.com/danielgatis/rembg
          </a>
        </div>
      </div>

      {/* Engine Selector */}
      <div className="rounded-[22px] bg-white dark:bg-[#0D1722] border border-slate-200/80 dark:border-white/10 p-5 space-y-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setEngine('browser')}
            className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer ${
              engine === 'browser'
                ? 'bg-[#EEF5F8] dark:bg-cyan-500/15 border-[#0E7490] dark:border-cyan-400'
                : 'bg-[#F4F8FA] dark:bg-white/[0.03] border-slate-200/70 dark:border-white/10'
            }`}
          >
            <Globe className="h-5 w-5 text-[#0E7490] dark:text-cyan-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-[#061E2B] dark:text-white">Browser AI (Langsung Jalan • Tanpa Install)</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Menjalankan model segmentasi neural ONNX/WASM langsung di browser Anda secara gratis &amp; privat.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setEngine('rembg-local')}
            className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer ${
              engine === 'rembg-local'
                ? 'bg-[#EEF5F8] dark:bg-cyan-500/15 border-[#0E7490] dark:border-cyan-400'
                : 'bg-[#F4F8FA] dark:bg-white/[0.03] border-slate-200/70 dark:border-white/10'
            }`}
          >
            <Server className="h-5 w-5 text-[#0E7490] dark:text-cyan-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-[#061E2B] dark:text-white">Server Lokal rembg (Python CLI)</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Hubungkan ke <code className="font-mono">rembg s --port 7000</code> untuk model BiRefNet / IS-Net GPU.
              </p>
            </div>
          </button>
        </div>

        {engine === 'rembg-local' && (
          <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-white/10">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Endpoint Lokal rembg</Label>
              <Input value={rembgUrl} onChange={(e) => setRembgUrl(e.target.value)} className="h-9 text-xs font-mono" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Model rembg</Label>
              <select
                value={rembgModel}
                onChange={(e) => setRembgModel(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D1722] px-3 text-xs font-medium"
              >
                {REMBG_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Upload & Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        <div className="lg:col-span-4 space-y-4 min-w-0">
          <div
            onClick={() => fileRef.current?.click()}
            className="rounded-[22px] border-2 border-dashed border-slate-300 dark:border-white/15 hover:border-[#0E7490] bg-white dark:bg-[#0D1722] p-6 text-center cursor-pointer transition-all"
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleSelectFile(f);
              }}
            />
            <div className="mx-auto h-12 w-12 rounded-2xl bg-[#EEF5F8] dark:bg-cyan-500/15 text-[#0E7490] dark:text-cyan-300 flex items-center justify-center mb-3">
              <UploadCloud className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-[#061E2B] dark:text-white">
              {sourceFile ? sourceFile.name : 'Pilih Foto / Gambar'}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Format JPG, PNG, WEBP</p>
          </div>

          <Button
            type="button"
            onClick={handleProcess}
            disabled={isProcessing || !sourceFile}
            className="w-full h-11 rounded-xl bg-[#061E2B] hover:bg-[#0E7490] text-white font-semibold text-xs gap-2"
          >
            {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-[#f4c430]" />}
            <span>{isProcessing ? progressText || 'Memproses...' : 'Hapus Background Sekarang'}</span>
          </Button>

          {/* Background Color Presets */}
          <div className="rounded-[22px] bg-white dark:bg-[#0D1722] border border-slate-200/80 dark:border-white/10 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#061E2B] dark:text-white">
              <Palette className="h-4 w-4 text-[#0E7490]" />
              <span>Warna Latar Hasil</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {BG_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setBgColor(p.value)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                    bgColor === p.value
                      ? 'border-[#0E7490] bg-[#EEF5F8] dark:bg-cyan-500/15 text-[#061E2B] dark:text-white font-semibold'
                      : 'border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <span
                    className="h-4 w-4 rounded-full border border-slate-300 shrink-0"
                    style={{
                      background:
                        p.value === 'transparent'
                          ? 'repeating-conic-gradient(#cbd5e1 0% 25%, #fff 0% 50%) 50% / 8px 8px'
                          : p.value,
                    }}
                  />
                  <span className="truncate">{p.label}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Label className="text-[11px] text-slate-500">Warna Kustom:</Label>
              <input
                type="color"
                value={bgColor === 'transparent' ? '#ffffff' : bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-7 w-10 rounded border border-slate-300 cursor-pointer"
              />
            </div>
          </div>

          {resultUrl && (
            <Button
              type="button"
              onClick={handleDownload}
              className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs gap-2"
            >
              <Download className="h-4 w-4" />
              <span>Unduh Hasil PNG</span>
            </Button>
          )}
        </div>

        {/* Preview Stage */}
        <div className="lg:col-span-8 min-w-0 rounded-[22px] bg-white dark:bg-[#0D1722] border border-slate-200/80 dark:border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#061E2B] dark:text-white flex items-center gap-2">
              {resultUrl ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Perbandingan Sebelum &amp; Sesudah</span>
                </>
              ) : (
                <span>Pratinjau Gambar</span>
              )}
            </h3>
            {resultUrl && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>Geser:</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={splitPos}
                  onChange={(e) => setSplitPos(Number(e.target.value))}
                  className="w-28 accent-[#0E7490]"
                />
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30 p-3 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {!sourceUrl ? (
            <div className="h-80 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 flex flex-col items-center justify-center text-slate-400 text-xs gap-2">
              <Scissors className="h-8 w-8 opacity-40" />
              <span>Unggah gambar di panel kiri untuk memulai penghapusan latar belakang.</span>
            </div>
          ) : (
            <div
              className="relative w-full min-h-[240px] sm:min-h-[340px] max-h-[400px] sm:max-h-[520px] rounded-2xl overflow-hidden border border-slate-200/80 dark:border-white/10 flex items-center justify-center"
              style={{
                background:
                  bgColor === 'transparent'
                    ? 'repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%) 50% / 18px 18px'
                    : bgColor,
              }}
            >
              {/* Result or Source */}
              <img
                src={resultUrl || sourceUrl}
                alt="Hasil Remove BG"
                className="max-h-[340px] sm:h-[500px] w-auto object-contain select-none"
              />
              {resultUrl && (
                <div
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
                >
                  <img
                    src={sourceUrl}
                    alt="Gambar Asli"
                    className="max-h-[340px] sm:h-[500px] w-auto object-contain select-none"
                  />
                </div>
              )}
              {resultUrl && (
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-[#f4c430] shadow pointer-events-none"
                  style={{ left: `${splitPos}%` }}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
