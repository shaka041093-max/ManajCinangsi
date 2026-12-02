'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Maximize2,
  UploadCloud,
  Download,
  Loader2,
  Sparkles,
  CheckCircle2,
  Sliders,
  AlertCircle,
  ZoomIn,
  ZoomOut,
  Cpu,
  Zap,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

type UpscaleEngine = 'upscayl-gpu' | 'browser-ai';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const MODEL_LABELS: Record<string, string> = {
  'ultrasharp-4x': 'UltraSharp 4× (Foto Buram & Detail Tajam — Disarankan)',
  'upscayl-standard-4x': 'Upscayl Standard 4× (Real-ESRGAN Foto Umum)',
  'upscayl-lite-4x': 'Upscayl Lite 4× (Cepat & Seimbang)',
  'remacri-4x': 'Remacri 4× (Tekstur Alami & Wajah)',
  'high-fidelity-4x': 'High Fidelity 4× (Dokumen, Teks & Foto)',
  'digital-art-4x': 'Digital Art 4× (Logo, Stempel & Ilustrasi)',
  'realesrgan-x4plus': 'Real-ESRGAN x4plus (Umum)',
};

export default function UpscalerToolPage() {
  const [engine, setEngine] = useState<UpscaleEngine>('browser-ai');
  const [gpuAvailable, setGpuAvailable] = useState(false);
  const [gpuModels, setGpuModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState('ultrasharp-4x');
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [origDims, setOrigDims] = useState<{ w: number; h: number } | null>(null);
  const [resultUrl, setResultUrl] = useState('');
  const [resultDims, setResultDims] = useState<{ w: number; h: number } | null>(null);
  const [resultSize, setResultSize] = useState<number | null>(null);
  const [scale, setScale] = useState<2 | 3 | 4>(4);
  const [outputFormat, setOutputFormat] = useState<'png' | 'webp' | 'jpg'>('png');
  const [splitPos, setSplitPos] = useState(50);
  const [zoomView, setZoomView] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  // Auto-detect Upscayl GPU lokal saat halaman dibuka (aman untuk cloud hosting!)
  useEffect(() => {
    let active = true;
    fetch('/api/tools/upscale-local')
      .then((r) => r.json())
      .then((j) => {
        if (!active) return;
        if (j.available && Array.isArray(j.models) && j.models.length > 0) {
          setGpuAvailable(true);
          setGpuModels(j.models);
          setEngine('upscayl-gpu');
          const preferred = ['ultrasharp-4x', 'high-fidelity-4x', 'upscayl-standard-4x', 'remacri-4x'].find((m) =>
            j.models.includes(m)
          );
          setSelectedModel(preferred || j.models[0]);
        } else {
          setGpuAvailable(false);
          setEngine('browser-ai');
        }
      })
      .catch(() => {
        if (active) {
          setGpuAvailable(false);
          setEngine('browser-ai');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectFile = (file: File) => {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    const url = URL.createObjectURL(file);
    setSourceFile(file);
    setSourceUrl(url);
    setResultUrl('');
    setResultDims(null);
    setResultSize(null);
    setProgressPct(0);
    setStatusText('');
    setErrorMsg('');

    const img = new Image();
    img.onload = () => setOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = url;
  };

  const handleUpscale = async () => {
    if (!sourceFile || !sourceUrl) {
      fileRef.current?.click();
      return;
    }

    setIsProcessing(true);
    setErrorMsg('');
    setProgressPct(10);

    let upscaler: any = null;

    try {
      if (engine === 'upscayl-gpu' && gpuAvailable) {
        setStatusText(`Menjalankan Upscayl GPU (${selectedModel}, ${scale}×)...`);
        setProgressPct(35);

        const fd = new FormData();
        fd.append('file', sourceFile);
        fd.append('model', selectedModel);
        fd.append('scale', String(scale));
        fd.append('format', outputFormat);

        const res = await fetch('/api/tools/upscale-local', {
          method: 'POST',
          body: fd,
        });

        if (!res.ok) {
          const j = await res.json().catch(() => null);
          throw new Error(j?.error || `Upscayl GPU gagal (status ${res.status})`);
        }

        const outBlob = await res.blob();
        const outUrl = URL.createObjectURL(outBlob);

        const outImg = new Image();
        outImg.src = outUrl;
        await new Promise((resolve, reject) => {
          outImg.onload = resolve;
          outImg.onerror = () => reject(new Error('Gagal membaca gambar hasil Upscayl GPU.'));
        });

        if (resultUrl) URL.revokeObjectURL(resultUrl);
        setResultUrl(outUrl);
        setResultDims({ w: outImg.naturalWidth, h: outImg.naturalHeight });
        setResultSize(outBlob.size);
        setProgressPct(100);
        setStatusText(`Selesai! Upscayl GPU (${selectedModel}) ${scale}× berhasil.`);
        setSplitPos(50);
      } else {
        // Fallback Cloud-Safe: Browser AI ESRGAN (UpscalerJS + TensorFlow.js WebGL)
        setStatusText(`Memuat Browser AI ESRGAN ${scale}× (TensorFlow.js WebGL)...`);
        const [{ default: Upscaler }, modelMod] = await Promise.all([
          import('upscaler'),
          scale === 2
            ? import('@upscalerjs/esrgan-medium/2x')
            : scale === 3
            ? import('@upscalerjs/esrgan-medium/3x')
            : import('@upscalerjs/esrgan-medium/4x'),
        ]);

        const model = (modelMod as any).default || modelMod;
        upscaler = new Upscaler({ model });

        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = sourceUrl;
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = () => reject(new Error('Gagal memuat gambar sumber.'));
        });

        const maxInputEdge = scale === 4 ? 960 : scale === 3 ? 1200 : 1600;
        let inputSource: HTMLImageElement | HTMLCanvasElement = img;
        if (Math.max(img.naturalWidth, img.naturalHeight) > maxInputEdge) {
          const r = maxInputEdge / Math.max(img.naturalWidth, img.naturalHeight);
          const preCanvas = document.createElement('canvas');
          preCanvas.width = Math.round(img.naturalWidth * r);
          preCanvas.height = Math.round(img.naturalHeight * r);
          const preCtx = preCanvas.getContext('2d');
          if (preCtx) {
            preCtx.imageSmoothingEnabled = true;
            preCtx.imageSmoothingQuality = 'high';
            preCtx.drawImage(img, 0, 0, preCanvas.width, preCanvas.height);
            inputSource = preCanvas;
          }
        }

        const upscaledBase64: string = await upscaler.upscale(inputSource, {
          output: 'base64',
          patchSize: 64,
          padding: 4,
          awaitNextFrame: true,
          progress: (pct: number) => {
            const rounded = Math.max(5, Math.min(99, Math.round(pct * 100)));
            setProgressPct(rounded);
            setStatusText(`Rekonstruksi Browser AI ESRGAN ${scale}×: ${rounded}%`);
          },
        });

        const outImg = new Image();
        outImg.src = upscaledBase64;
        await new Promise((resolve, reject) => {
          outImg.onload = resolve;
          outImg.onerror = () => reject(new Error('Gagal merender hasil Browser AI.'));
        });

        const outCanvas = document.createElement('canvas');
        outCanvas.width = outImg.naturalWidth;
        outCanvas.height = outImg.naturalHeight;
        const outCtx = outCanvas.getContext('2d');
        if (!outCtx) throw new Error('Canvas tidak tersedia.');
        if (outputFormat === 'jpg') {
          outCtx.fillStyle = '#ffffff';
          outCtx.fillRect(0, 0, outCanvas.width, outCanvas.height);
        }
        outCtx.drawImage(outImg, 0, 0);

        const mime =
          outputFormat === 'png'
            ? 'image/png'
            : outputFormat === 'webp'
            ? 'image/webp'
            : 'image/jpeg';

        const blob = await new Promise<Blob>((resolve, reject) => {
          outCanvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Gagal mengekspor gambar hasil AI.'))),
            mime,
            outputFormat === 'png' ? undefined : 0.94
          );
        });

        if (resultUrl) URL.revokeObjectURL(resultUrl);
        setResultUrl(URL.createObjectURL(blob));
        setResultDims({ w: outCanvas.width, h: outCanvas.height });
        setResultSize(blob.size);
        setProgressPct(100);
        setStatusText(`Selesai! Browser AI ESRGAN ${scale}×.`);
        setSplitPos(50);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal menjalankan upscaler.');
    } finally {
      if (upscaler && typeof upscaler.dispose === 'function') {
        try {
          await upscaler.dispose();
        } catch {
          // ignore
        }
      }
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!resultUrl) return;
    const base = (sourceFile?.name || 'image').replace(/\.[^.]+$/, '');
    const tag = engine === 'upscayl-gpu' ? selectedModel : `esrgan-${scale}x`;
    const a = document.createElement('a');
    a.href = resultUrl;
    a.download = `${base}-${tag}.${outputFormat}`;
    a.click();
  };

  return (
    <div className="space-y-4 sm:space-y-5 w-full min-w-0">
      {/* Header */}
      <div className="rounded-[22px] bg-gradient-to-br from-[#061E2B] via-[#0A3A4A] to-[#061E2B] text-white p-6 sm:p-8 border border-cyan-400/15 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold text-cyan-300">
              <Zap className="h-3.5 w-3.5 text-[#f4c430]" />
              <span>Tools Manajemen Desa • Dual-Engine AI Upscaler (Upscayl GPU + Browser AI)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-white">
              AI Image Upscaler (Upscayl Real-ESRGAN 4×)
            </h1>
            <p className="text-xs sm:text-sm text-cyan-100/80 max-w-2xl">
              Perbaiki foto buram, pasfoto, dan scan dokumen menjadi tajam setara 4K menggunakan mesin asli <strong>Upscayl GPU (Real-ESRGAN / UltraSharp 4×)</strong> saat berjalan lokal, dengan fallback otomatis <strong>Browser AI ESRGAN</strong> saat di-hosting di cloud.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold shrink-0 self-start">
            <span className={`h-2.5 w-2.5 rounded-full ${gpuAvailable ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
            <span className="text-cyan-100">
              {gpuAvailable ? 'Upscayl GPU Aktif' : 'Mode Cloud (Browser AI)'}
            </span>
          </div>
        </div>
      </div>

      {/* Engine Switcher */}
      <div className="rounded-[22px] bg-white dark:bg-[#0D1722] border border-slate-200/80 dark:border-white/10 p-4 grid sm:grid-cols-2 gap-3">
        <button
          type="button"
          disabled={!gpuAvailable || isProcessing}
          onClick={() => setEngine('upscayl-gpu')}
          className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${
            !gpuAvailable ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
          } ${
            engine === 'upscayl-gpu'
              ? 'bg-[#EEF5F8] dark:bg-cyan-500/15 border-[#0E7490]'
              : 'bg-[#F4F8FA] dark:bg-white/[0.03] border-slate-200/70 dark:border-white/10'
          }`}
        >
          <Zap className="h-5 w-5 text-[#0E7490] dark:text-cyan-300 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#061E2B] dark:text-white">
              Upscayl GPU Lokal (Real-ESRGAN / UltraSharp 4×)
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {gpuAvailable
                ? `Terdeteksi ${gpuModels.length} model AI asli Upscayl — memperbaiki blur & artefak JPEG dalam ~3 detik.`
                : 'Tidak terdeteksi di server ini (otomatis beralih ke Browser AI saat hosting cloud).'}
            </p>
          </div>
        </button>

        <button
          type="button"
          disabled={isProcessing}
          onClick={() => setEngine('browser-ai')}
          className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer ${
            engine === 'browser-ai'
              ? 'bg-[#EEF5F8] dark:bg-cyan-500/15 border-[#0E7490]'
              : 'bg-[#F4F8FA] dark:bg-white/[0.03] border-slate-200/70 dark:border-white/10'
          }`}
        >
          <Globe className="h-5 w-5 text-[#0E7490] dark:text-cyan-300 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#061E2B] dark:text-white">
              Browser AI ESRGAN (Aman untuk Cloud Hosting)
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Berjalan 100% di browser klien via TensorFlow.js WebGL tanpa perlu GPU server.
            </p>
          </div>
        </button>
      </div>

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
            <p className="text-sm font-semibold text-[#061E2B] dark:text-white truncate">
              {sourceFile ? sourceFile.name : 'Pilih Foto / Gambar Buram'}
            </p>
            {origDims && sourceFile && (
              <p className="text-xs font-mono text-[#0E7490] dark:text-cyan-300 mt-1">
                Asli: {origDims.w} × {origDims.h} px • {formatBytes(sourceFile.size)}
              </p>
            )}
          </div>

          <div className="rounded-[22px] bg-white dark:bg-[#0D1722] border border-slate-200/80 dark:border-white/10 p-4 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#061E2B] dark:text-white">
              <Sliders className="h-4 w-4 text-[#0E7490]" />
              <span>Pengaturan Upscale</span>
            </div>

            {engine === 'upscayl-gpu' && gpuModels.length > 0 && (
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Model AI Upscayl (GPU)</Label>
                <select
                  value={selectedModel}
                  disabled={isProcessing}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D1722] px-3 text-xs font-medium"
                >
                  {gpuModels.map((m) => (
                    <option key={m} value={m}>
                      {MODEL_LABELS[m] || m}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Faktor Pembesaran</Label>
              <div className="grid grid-cols-3 gap-2">
                {([2, 3, 4] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => setScale(s)}
                    className={`py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                      scale === s
                        ? 'bg-[#061E2B] text-white border-[#061E2B] dark:bg-cyan-400 dark:text-[#061E2B]'
                        : 'bg-[#F4F8FA] dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {s}×
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Format Unduhan</Label>
              <div className="grid grid-cols-3 gap-2">
                {(['png', 'webp', 'jpg'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => setOutputFormat(f)}
                    className={`py-1.5 rounded-lg text-[11px] font-mono font-bold uppercase border cursor-pointer ${
                      outputFormat === f
                        ? 'bg-[#0E7490] text-white border-[#0E7490]'
                        : 'bg-[#F4F8FA] dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="button"
              onClick={handleUpscale}
              disabled={isProcessing || !sourceFile}
              className="w-full h-11 rounded-xl bg-[#061E2B] hover:bg-[#0E7490] text-white font-semibold text-xs gap-2"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-[#f4c430]" />}
              <span>
                {isProcessing
                  ? `Memproses (${progressPct}%)...`
                  : engine === 'upscayl-gpu'
                  ? `Perjelas & Upscale ${scale}× (GPU)`
                  : `Jalankan Browser AI ${scale}×`}
              </span>
            </Button>

            {isProcessing && (
              <div className="space-y-1.5">
                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#0E7490] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 truncate">{statusText}</p>
              </div>
            )}

            {resultUrl && (
              <Button
                type="button"
                onClick={handleDownload}
                className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs gap-2"
              >
                <Download className="h-4 w-4" />
                <span>
                  Unduh ({resultDims?.w}×{resultDims?.h} px{resultSize ? ` • ${formatBytes(resultSize)}` : ''})
                </span>
              </Button>
            )}
          </div>
        </div>

        {/* Preview */}
        <div className="lg:col-span-8 min-w-0 rounded-[22px] bg-white dark:bg-[#0D1722] border border-slate-200/80 dark:border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              {resultUrl && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
              <h3 className="text-sm font-bold text-[#061E2B] dark:text-white">
                {resultDims
                  ? `Hasil: ${origDims?.w}×${origDims?.h} → ${resultDims.w}×${resultDims.h} px`
                  : 'Pratinjau Gambar'}
              </h3>
            </div>
            {resultUrl && (
              <div className="flex items-center gap-3 flex-wrap">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setZoomView((z) => !z)}
                  className="h-8 text-xs gap-1.5"
                >
                  {zoomView ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
                  <span>{zoomView ? 'Tampilan Penuh' : 'Zoom Detail 200%'}</span>
                </Button>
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
              <Cpu className="h-8 w-8 opacity-40" />
              <span>Unggah foto buram di panel kiri untuk memperjelas &amp; memperbesar hingga 4×.</span>
            </div>
          ) : (
            <div className="relative w-full min-h-[260px] sm:min-h-[360px] max-h-[540px] rounded-2xl overflow-hidden bg-slate-100 dark:bg-black/40 border border-slate-200/80 dark:border-white/10 flex items-center justify-center">
              <img
                src={resultUrl || sourceUrl}
                alt="Hasil Upscale AI"
                className={`max-h-[400px] sm:max-h-[520px] w-auto object-contain select-none transition-transform duration-300 ${
                  zoomView ? 'scale-[2]' : 'scale-100'
                }`}
              />
              {resultUrl && (
                <div
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
                >
                  <img
                    src={sourceUrl}
                    alt="Gambar Asli"
                    className={`max-h-[400px] sm:max-h-[520px] w-auto object-contain select-none transition-transform duration-300 ${
                      zoomView ? 'scale-[2]' : 'scale-100'
                    }`}
                  />
                </div>
              )}
              {resultUrl && (
                <>
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-[#f4c430] shadow pointer-events-none"
                    style={{ left: `${splitPos}%` }}
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 text-white text-[10px] font-mono font-bold pointer-events-none">
                    SEBELUM ({origDims?.w}×{origDims?.h})
                  </span>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#061E2B]/90 text-[#f4c430] text-[10px] font-mono font-bold pointer-events-none">
                    {engine === 'upscayl-gpu' ? selectedModel : `AI ESRGAN ${scale}×`} ({resultDims?.w}×{resultDims?.h})
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
