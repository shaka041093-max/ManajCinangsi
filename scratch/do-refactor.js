const fs = require('fs');
const path = require('path');

const srcDir = path.resolve('src/lib/lampiran');
const tmplDir = path.resolve('src/lib/lampiran/templates');

if (!fs.existsSync(srcDir)) fs.mkdirSync(srcDir, { recursive: true });
if (!fs.existsSync(tmplDir)) fs.mkdirSync(tmplDir, { recursive: true });

const content = fs.readFileSync('src/lib/lampiran-surat-data.ts', 'utf8');
const lines = content.split(/\r?\n/);

function getSlice(startMarker, endMarker) {
  const startIdx = lines.findIndex(l => l.includes(startMarker));
  let endIdx = endMarker ? lines.findIndex((l, i) => i > startIdx && l.includes(endMarker)) : lines.length;
  if (startIdx === -1 || (endMarker && endIdx === -1)) {
    throw new Error(`Cannot find markers: ${startMarker} -> ${endMarker}`);
  }
  return lines.slice(startIdx, endIdx).join('\n').trim();
}

// 1. types.ts
const typesCode = `import type { OpenSidKodeIsian } from '../opensid-surat-engine';

export type OpenSidKodeIsianItem = OpenSidKodeIsian;

${getSlice('export interface LampiranMarginConfig', 'export const MASTER_LAMPIRAN_SURAT')}
`;
fs.writeFileSync(path.join(srcDir, 'types.ts'), typesCode, 'utf8');
console.log('Created src/lib/lampiran/types.ts');

// 2. master-data.ts
const masterDataCode = `import type { LampiranSuratItem } from './types';

${getSlice('export const MASTER_LAMPIRAN_SURAT', 'export function getDefaultLampiranFormIsian')}
`;
fs.writeFileSync(path.join(srcDir, 'master-data.ts'), masterDataCode, 'utf8');
console.log('Created src/lib/lampiran/master-data.ts');

// 3. form-isian.ts
const formIsianCode = `import type { LampiranSuratItem, OpenSidKodeIsianItem } from './types';

${getSlice('export function getDefaultLampiranFormIsian', 'export function buildF101LandscapeHtml')}
`;
fs.writeFileSync(path.join(srcDir, 'form-isian.ts'), formIsianCode, 'utf8');
console.log('Created src/lib/lampiran/form-isian.ts');

// 4. Templates
const templates = [
  { name: 'f-101.ts', start: 'export function buildF101LandscapeHtml', end: 'export function buildF102PortraitHtml' },
  { name: 'f-102.ts', start: 'export function buildF102PortraitHtml', end: 'export function buildF103PortraitHtml' },
  { name: 'f-103.ts', start: 'export function buildF103PortraitHtml', end: 'export function buildF106PortraitHtml' },
  { name: 'f-106.ts', start: 'export function buildF106PortraitHtml', end: 'export function buildF108PortraitHtml' },
  { name: 'f-108.ts', start: 'export function buildF108PortraitHtml', end: 'export function buildF115PortraitHtml' },
  { name: 'f-115.ts', start: 'export function buildF115PortraitHtml', end: 'export function buildF116PortraitHtml' },
  { name: 'f-116.ts', start: 'export function buildF116PortraitHtml', end: 'export function buildF125PortraitHtml' },
  { name: 'f-125.ts', start: 'export function buildF125PortraitHtml', end: 'export function buildF201PortraitHtml' },
  { name: 'f-201.ts', start: 'export function buildF201PortraitHtml', end: 'export function buildF203PortraitHtml' },
  { name: 'f-203.ts', start: 'export function buildF203PortraitHtml', end: 'export function buildF204PortraitHtml' },
  { name: 'f-204.ts', start: 'export function buildF204PortraitHtml', end: 'export function buildF212PortraitHtml' },
  { name: 'f-212.ts', start: 'export function buildF212PortraitHtml', end: 'export function getDefaultLampiranHtmlTemplate' },
];

templates.forEach(t => {
  const code = `import type { OpenSidRenderContext } from '../../opensid-surat-engine';

${getSlice(t.start, t.end)}
`;
  fs.writeFileSync(path.join(tmplDir, t.name), code, 'utf8');
  console.log(`Created src/lib/lampiran/templates/${t.name}`);
});

// default-templates.ts
const defaultTemplatesCode = `import type { LampiranSuratItem } from '../types';
import { buildF101LandscapeHtml } from './f-101';
import { buildF102PortraitHtml } from './f-102';
import { buildF103PortraitHtml } from './f-103';
import { buildF106PortraitHtml } from './f-106';
import { buildF108PortraitHtml } from './f-108';
import { buildF115PortraitHtml } from './f-115';
import { buildF116PortraitHtml } from './f-116';
import { buildF125PortraitHtml } from './f-125';
import { buildF201PortraitHtml } from './f-201';
import { buildF203PortraitHtml } from './f-203';
import { buildF204PortraitHtml } from './f-204';
import { buildF212PortraitHtml } from './f-212';

${getSlice('export function getDefaultLampiranHtmlTemplate', 'export function resolveLampiranAlias')}
`;
fs.writeFileSync(path.join(tmplDir, 'default-templates.ts'), defaultTemplatesCode, 'utf8');
console.log('Created src/lib/lampiran/templates/default-templates.ts');

// templates/index.ts
const templatesIndexCode = `export * from './f-101';
export * from './f-102';
export * from './f-103';
export * from './f-106';
export * from './f-108';
export * from './f-115';
export * from './f-116';
export * from './f-125';
export * from './f-201';
export * from './f-203';
export * from './f-204';
export * from './f-212';
export * from './default-templates';
`;
fs.writeFileSync(path.join(tmplDir, 'index.ts'), templatesIndexCode, 'utf8');
console.log('Created src/lib/lampiran/templates/index.ts');

// 5. engine.ts
const engineCode = `import {
  buildDummyPreviewContext,
  replaceOpenSidKodeIsian,
  type OpenSidRenderContext,
} from '../opensid-surat-engine';
import type { LampiranSuratItem } from './types';
import { MASTER_LAMPIRAN_SURAT } from './master-data';
import { getDefaultLampiranFormIsian, getDefaultLampiranKodeIsian } from './form-isian';
import {
  buildF101LandscapeHtml,
  buildF102PortraitHtml,
  buildF103PortraitHtml,
  buildF106PortraitHtml,
  buildF108PortraitHtml,
  buildF115PortraitHtml,
  buildF116PortraitHtml,
  buildF125PortraitHtml,
  buildF201PortraitHtml,
  buildF203PortraitHtml,
  buildF204PortraitHtml,
  buildF212PortraitHtml,
  getDefaultLampiranHtmlTemplate,
} from './templates';

${getSlice('export function resolveLampiranAlias', null)}
`;
fs.writeFileSync(path.join(srcDir, 'engine.ts'), engineCode, 'utf8');
console.log('Created src/lib/lampiran/engine.ts');

// 6. Rewrite lampiran-surat-data.ts as the barrel façade
const barrelCode = `/**
 * LAMPIRAN SURAT DATA & ENGINE (Modular Barrel Entrypoint)
 *
 * Berkas ini berfungsi sebagai fasad re-export utama agar seluruh modul
 * pemanggil (admin, cetak, preview) tetap bekerja mulus tanpa perubahan import path.
 *
 * Seluruh kode telah direfaktor dan dipecah modular ke dalam direktori:
 * \`src/lib/lampiran/\`
 *   ├── types.ts                      # Definisi tipe LampiranSuratItem, config kotak & margin
 *   ├── master-data.ts                # Metadata 52 lampiran resmi (MASTER_LAMPIRAN_SURAT)
 *   ├── form-isian.ts                 # Form isian & kode isian lampiran
 *   ├── templates/                    # Modul HTML per jenis lampiran (F-1.01 s/d F-2.12)
 *   └── engine.ts                     # Engine alias, pencarian, dan render lampiran cetak
 */

export * from './lampiran/types';
export * from './lampiran/master-data';
export * from './lampiran/form-isian';
export * from './lampiran/templates';
export * from './lampiran/engine';
`;
fs.writeFileSync('src/lib/lampiran-surat-data.ts', barrelCode, 'utf8');
console.log('Rewrote src/lib/lampiran-surat-data.ts as clean barrel file');

