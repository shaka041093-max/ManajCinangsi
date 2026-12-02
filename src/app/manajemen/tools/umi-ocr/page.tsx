'use client';

import React, { useState, useRef } from 'react';
import {
  ScanText,
  UploadCloud,
  Copy,
  Download,
  Loader2,
  Sparkles,
  Server,
  Globe,
  CheckCircle2,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type OcrEngine = 'browser' | 'umi-local';

declare global {
  interface Window {
    pdfjsLib?: any;
  }
}

async function ensurePdfJsLoaded(): Promise<any> {
  if (typeof window !== 'undefined' && window.pdfjsLib) return window.pdfjsLib;
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.onload = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve();
      } else {
        reject(new Error('pdf.js gagal dimuat.'));
      }
    };
    script.onerror = () => reject(new Error('Gagal memuat pdf.js dari CDN.'));
    document.head.appendChild(script);
  });
  return window.pdfjsLib;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      resolve(res.includes(',') ? res.split(',')[1] : res);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function UmiOcrToolPage() {
  const [engine, setEngine] = useState<OcrEngine>('browser');
  const [umiUrl, setUmiUrl] = useState('http://127.0.0.1:1224/api/ocr');
  const [lang, setLang] = useState<'ind' | 'eng' | 'ind+eng'>('ind+eng');
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [extractedText, setExtractedText] = useState('');
  const [confidence, setConfidence] = useState<number | null>(null);
  const [progressPct, setProgressPct] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSelectFile = (file: File) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSourceFile(file);
    setPreviewUrl(file.type.startsWith('image/') ? URL.createObjectURL(file) : '');
    setExtractedText('');
    setConfidence(null);
    setErrorMsg('');
    setProgressPct(0);
  };

  const handleRunOcr = async () => {
    if (!sourceFile) {
      fileRef.current?.click();
      return;
    }

    setIsProcessing(true);
    setErrorMsg('');
    setExtractedText('');
    setConfidence(null);
    setProgressPct(5);

    try {
      if (engine === 'umi-local') {
        setStatusMsg('Mengirim gambar ke server lokal Umi-OCR (HTTP API)...');
        if (!sourceFile.type.startsWith('image/')) {
          throw new Error('Mode Umi-OCR HTTP API (/api/ocr) menerima gambar (JPG/PNG/WEBP). Untuk PDF, gunakan mode Browser OCR.');
        }
        const base64 = await fileToBase64(sourceFile);
        const res = await fetch(`/api/tools/local-proxy?target=${encodeURIComponent(umiUrl)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            base64,
            options: { 'data.format': 'text' },
          }),
        });
        const j = await res.json();
        if (!res.ok || j.error) {
          throw new Error(j.error || `Umi-OCR mengembalikan status ${res.status}`);
        }
        if (j.code === 100 && typeof j.data === 'string') {
          setExtractedText(j.data);
        } else if (Array.isArray(j.data)) {
          setExtractedText(j.data.map((d: any) => d.text || '').join('\n'));
        } else {
          setExtractedText(JSON.stringify(j, null, 2));
        }
        setProgressPct(100);
        setStatusMsg('Selesai (Umi-OCR Lokal)');
      } else {
        const Tesseract = await import('tesseract.js');
        const isPdf = sourceFile.type === 'application/pdf' || sourceFile.name.toLowerCase().endsWith('.pdf');

        if (isPdf) {
          setStatusMsg('Memuat halaman PDF untuk OCR...');
          const pdfjsLib = await ensurePdfJsLoaded();
          const buf = await sourceFile.arrayBuffer();
          const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
          const maxPages = Math.min(pdf.numPages, 10);
          const pageTexts: string[] = [];
          let totalConf = 0;

          for (let p = 1; p <= maxPages; p++) {
            setStatusMsg(`Merender & memindai OCR halaman ${p} / ${maxPages}...`);
            const page = await pdf.getPage(p);
            const viewport = page.getViewport({ scale: 2.0 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const ctx = canvas.getContext('2d');
            if (!ctx) continue;
            await page.render({ canvasContext: ctx, viewport }).promise;
            const dataUrl = canvas.toDataURL('image/png');

            const res = await Tesseract.recognize(dataUrl, lang, {
              logger: (m: any) => {
                if (m.status === 'recognizing text' && typeof m.progress === 'number') {
                  const overall = ((p - 1 + m.progress) / maxPages) * 100;
                  setProgressPct(Math.round(overall));
                }
              },
            });
            pageTexts.push(`--- Halaman ${p} ---\n${res.data.text.trim()}`);
            totalConf += res.data.confidence || 0;
          }

          setExtractedText(pageTexts.join('\n\n'));
          setConfidence(Math.round(totalConf / Math.max(1, maxPages)));
          setProgressPct(100);
          setStatusMsg(`Selesai (${maxPages} halaman PDF dipindai)`);
        } else {
          setStatusMsg('Memindai teks dari gambar...');
          const res = await Tesseract.recognize(sourceFile, lang, {
            logger: (m: any) => {
              if (m.status) setStatusMsg(m.status);
              if (typeof m.progress === 'number') setProgressPct(Math.round(m.progress * 100));
            },
          });
          setExtractedText(res.data.text.trim());
          setConfidence(Math.round(res.data.confidence || 0));
          setProgressPct(100);
          setStatusMsg('Selesai!');
        }
      }
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          'Gagal melakukan OCR. Jika memakai mode Umi-OCR lokal, pastikan HTTP Server di Umi-OCR (port 1224) aktif.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = (ext: 'txt' | 'md') => {
    if (!extractedText) return;
    const base = (sourceFile?.name || 'hasil-ocr').replace(/\.[^.]+$/, '');
    const blob = new Blob([extractedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${base}-ocr.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-4 sm:space-y-5 w-full min-w-0">
      {/* Header */}
      <div className="rounded-[22px] bg-gradient-to-br from-[#061E2B] via-[#0A3A4A] to-[#061E2B] text-white p-6 sm:p-8 border border-cyan-400/15 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold text-cyan-300">
              <ScanText className="h-3.5 w-3.5 text-[#f4c430]" />
              <span>Tools Manajemen Desa • Ekstraksi Teks OCR (Umi-OCR)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-white">
              Umi-OCR • Pindai Teks dari Gambar &amp; PDF
            </h1>
            <p className="text-xs sm:text-sm text-cyan-100/80 max-w-2xl">
              Ubah hasil foto surat, KTP, KK, notulen, maupun PDF hasil scan menjadi teks yang bisa disalin &amp; diedit langsung di browser (Tesseract OCR) atau terhubung ke HTTP API lokal <code className="text-[#f4c430]">hiroi-sora/Umi-OCR</code>.
            </p>
          </div>
          <a
            href="https://github.com/hiroi-sora/Umi-OCR"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-cyan-200 hover:text-white underline self-start shrink-0"
          >
            github.com/hiroi-sora/Umi-OCR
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
                ? 'bg-[#EEF5F8] dark:bg-cyan-500/15 border-[#0E7490]'
                : 'bg-[#F4F8FA] dark:bg-white/[0.03] border-slate-200/70 dark:border-white/10'
            }`}
          >
            <Globe className="h-5 w-5 text-[#0E7490] dark:text-cyan-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-[#061E2B] dark:text-white">Browser OCR (Tesseract.js • Langsung Jalan)</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Mendukung Gambar (JPG/PNG/WEBP) &amp; PDF hingga 10 halaman langsung di browser tanpa install.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setEngine('umi-local')}
            className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer ${
              engine === 'umi-local'
                ? 'bg-[#EEF5F8] dark:bg-cyan-500/15 border-[#0E7490]'
                : 'bg-[#F4F8FA] dark:bg-white/[0.03] border-slate-200/70 dark:border-white/10'
            }`}
          >
            <Server className="h-5 w-5 text-[#0E7490] dark:text-cyan-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-[#061E2B] dark:text-white">Umi-OCR Desktop HTTP API (Lokal)</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Hubungkan ke PaddleOCR/RapidOCR dari aplikasi Umi-OCR lokal (<code className="font-mono">127.0.0.1:1224</code>).
              </p>
            </div>
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-white/10">
          {engine === 'browser' ? (
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Bahasa Pengenalan Teks</Label>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as any)}
                className="w-full h-9 rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D1722] px-3 text-xs font-medium"
              >
                <option value="ind+eng">Bahasa Indonesia + English (Disarankan)</option>
                <option value="ind">Bahasa Indonesia saja</option>
                <option value="eng">English saja</option>
              </select>
            </div>
          ) : (
            <div className="space-y-1 sm:col-span-2">
              <Label className="text-xs font-semibold">Endpoint HTTP API Umi-OCR</Label>
              <Input value={umiUrl} onChange={(e) => setUmiUrl(e.target.value)} className="h-9 text-xs font-mono" />
            </div>
          )}
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        <div className="lg:col-span-5 space-y-4 min-w-0">
          <div
            onClick={() => fileRef.current?.click()}
            className="rounded-[22px] border-2 border-dashed border-slate-300 dark:border-white/15 hover:border-[#0E7490] bg-white dark:bg-[#0D1722] p-6 text-center cursor-pointer transition-all"
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*,application/pdf"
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
              {sourceFile ? sourceFile.name : 'Pilih Gambar atau File PDF'}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">JPG, PNG, WEBP, atau PDF hasil scan</p>
          </div>

          {previewUrl && (
            <div className="rounded-2xl overflow-hidden border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0D1722] p-2">
              <img src={previewUrl} alt="Pratinjau Dokumen" className="max-h-64 w-full object-contain rounded-xl" />
            </div>
          )}

          {sourceFile && !previewUrl && (
            <div className="rounded-xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 p-4 flex items-center gap-3">
              <FileText className="h-6 w-6 text-rose-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#061E2B] dark:text-white truncate">{sourceFile.name}</p>
                <p className="text-[11px] text-slate-500">Dokumen PDF siap dipindai OCR per halaman</p>
              </div>
            </div>
          )}

          <Button
            type="button"
            onClick={handleRunOcr}
            disabled={isProcessing || !sourceFile}
            className="w-full h-11 rounded-xl bg-[#061E2B] hover:bg-[#0E7490] text-white font-semibold text-xs gap-2"
          >
            {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-[#f4c430]" />}
            <span>{isProcessing ? `Memindai (${progressPct}%)...` : 'Jalankan OCR Sekarang'}</span>
          </Button>

          {isProcessing && (
            <div className="space-y-1.5">
              <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[#0E7490] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 truncate">{statusMsg}</p>
            </div>
          )}
        </div>

        {/* Output Text */}
        <div className="lg:col-span-7 min-w-0 rounded-[22px] bg-white dark:bg-[#0D1722] border border-slate-200/80 dark:border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              {extractedText && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
              <h3 className="text-sm font-bold text-[#061E2B] dark:text-white">
                Hasil Teks OCR
              </h3>
              {confidence !== null && (
                <span className="px-2 py-0.5 rounded-full bg-[#EEF5F8] dark:bg-cyan-500/15 text-[#0E7490] dark:text-cyan-300 text-[10px] font-mono font-bold">
                  Akurasi ~{confidence}%
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!extractedText}
                onClick={() => {
                  navigator.clipboard.writeText(extractedText);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="h-8 text-xs gap-1"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? 'Disalin!' : 'Salin'}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!extractedText}
                onClick={() => handleDownload('txt')}
                className="h-8 text-xs gap-1"
              >
                <Download className="h-3.5 w-3.5" />
                .TXT
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!extractedText}
                onClick={() => handleDownload('md')}
                className="h-8 text-xs gap-1"
              >
                <Download className="h-3.5 w-3.5" />
                .MD
              </Button>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30 p-3 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <Textarea
            value={extractedText}
            onChange={(e) => setExtractedText(e.target.value)}
            rows={16}
            placeholder="Teks hasil pemindaian OCR akan muncul di sini dan dapat langsung Anda sunting atau salin..."
            className="font-mono text-xs leading-relaxed rounded-xl bg-[#F4F8FA] dark:bg-white/[0.03] border-slate-200/80 dark:border-white/10"
          />
        </div>
      </div>
    </div>
  );
}
