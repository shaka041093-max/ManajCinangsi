import { NextRequest, NextResponse } from 'next/server';
import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import os from 'os';

const execFileAsync = promisify(execFile);

export const runtime = 'nodejs';

function findUpscaylInstallation(): { binPath: string; modelsDir: string; models: string[] } | null {
  const candidates = [
    process.env.UPSCAYL_BIN_PATH || '',
    path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Upscayl', 'resources', 'bin', 'upscayl-bin.exe'),
    path.join(process.env.LOCALAPPDATA || '', 'Programs', 'upscayl', 'resources', 'bin', 'upscayl-bin.exe'),
    'C:\\Program Files\\Upscayl\\resources\\bin\\upscayl-bin.exe',
    'C:\\Program Files (x86)\\Upscayl\\resources\\bin\\upscayl-bin.exe',
    '/usr/bin/upscayl-bin',
    '/opt/Upscayl/resources/bin/upscayl-bin',
  ].filter(Boolean);

  for (const binPath of candidates) {
    if (fs.existsSync(binPath)) {
      const resourcesDir = path.dirname(path.dirname(binPath));
      const modelsDir = path.join(resourcesDir, 'models');
      let models: string[] = [];
      if (fs.existsSync(modelsDir)) {
        models = Array.from(
          new Set(
            fs
              .readdirSync(modelsDir)
              .filter((f) => f.endsWith('.param'))
              .map((f) => f.replace(/\.param$/, ''))
          )
        ).sort();
      }
      return { binPath, modelsDir, models };
    }
  }
  return null;
}

export async function GET() {
  const found = findUpscaylInstallation();
  if (!found) {
    return NextResponse.json({ available: false, models: [] });
  }
  return NextResponse.json({
    available: true,
    models: found.models,
  });
}

export async function POST(req: NextRequest) {
  const found = findUpscaylInstallation();
  if (!found) {
    return NextResponse.json(
      { error: 'Mesin lokal Upscayl (upscayl-bin) tidak tersedia di server ini. Gunakan mode Browser AI.' },
      { status: 503 }
    );
  }

  let tmpDir = '';
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ error: 'File gambar wajib dikirim.' }, { status: 400 });
    }

    const requestedModel = String(formData.get('model') || 'ultrasharp-4x').trim();
    const validModel = found.models.includes(requestedModel)
      ? requestedModel
      : found.models[0] || 'realesrgan-x4plus';

    const scaleRaw = Number(formData.get('scale') || 4);
    const scale = [2, 3, 4].includes(scaleRaw) ? scaleRaw : 4;

    const fmtRaw = String(formData.get('format') || 'png').toLowerCase();
    const format = ['png', 'jpg', 'webp'].includes(fmtRaw) ? fmtRaw : 'png';

    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'upscayl-cinangsi-'));
    const inExt = (file.name.split('.').pop() || 'png').replace(/[^a-zA-Z0-9]/g, '') || 'png';
    const inputPath = path.join(tmpDir, `input.${inExt}`);
    const outputPath = path.join(tmpDir, `output.${format}`);

    const arrBuf = await file.arrayBuffer();
    fs.writeFileSync(inputPath, Buffer.from(arrBuf));

    const args = [
      '-i',
      inputPath,
      '-o',
      outputPath,
      '-m',
      found.modelsDir,
      '-n',
      validModel,
      '-s',
      String(scale),
      '-f',
      format,
    ];

    await execFileAsync(found.binPath, args, {
      timeout: 120000,
      windowsHide: true,
    });

    if (!fs.existsSync(outputPath)) {
      throw new Error('Upscayl selesai tetapi file output tidak ditemukan.');
    }

    const outBuffer = fs.readFileSync(outputPath);
    const mime =
      format === 'png' ? 'image/png' : format === 'webp' ? 'image/webp' : 'image/jpeg';

    return new NextResponse(outBuffer, {
      status: 200,
      headers: {
        'content-type': mime,
        'x-upscayl-model': validModel,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.stderr || err?.message || 'Gagal menjalankan Upscayl GPU lokal.' },
      { status: 500 }
    );
  } finally {
    if (tmpDir && fs.existsSync(tmpDir)) {
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      } catch {
        // ignore cleanup error
      }
    }
  }
}
