const fs = require('fs');

// ========================================================
// 1. UPDATE opensid-surat-engine.ts
// ========================================================
function updateEngine() {
  const file = 'src/lib/opensid-surat-engine.ts';
  let content = fs.readFileSync(file, 'utf8');

  // Pastikan formatPenomoranSuratOpenSid dan penanganan nomor surat menormalkan romawi menjadi KAPITAL
  // Tambahkan fungsi normalisasi romawi
  const normalizeRomanSearch = 'export function formatPenomoranSuratOpenSid(params: {';
  if (!content.includes('normalizeRomanNumeralsInDocNumber')) {
    const helperCode = `export function normalizeRomanNumeralsInDocNumber(docNum: string): string {
  if (!docNum) return '';
  return docNum.replace(/(^|[/\\\\.-])(x[ivx]*|v?i{1,3}|ix|iv)(?=[/\\\\.-]|$)/gi, (_m, prefix, roman) => {
    return prefix + roman.toUpperCase();
  });
}

export function formatPenomoranSuratOpenSid(params: {`;
    content = content.replace(normalizeRomanSearch, helperCode);
  }

  // Di dalam formatPenomoranSuratOpenSid, pastikan output dinormalisasi
  content = content.replace(
    'return output;\n}',
    'return normalizeRomanNumeralsInDocNumber(output);\n}'
  );

  // Di dalam applyOpenSidCasePattern:
  // Pastikan isDocumentCodeOrNumber menormalkan romawi menjadi KAPITAL
  const oldDocCode = `  if (isDocumentCodeOrNumber) {
    // Pastikan singkatan angka romawi di nomor surat / kode tetap UPPERCASE
    return replacementValue.replace(/\\b(x[ivx]*|v?i{1,3}|ix|iv)\\b/gi, (m) => m.toUpperCase());
  }`;

  const newDocCode = `  if (isDocumentCodeOrNumber) {
    // Pastikan singkatan angka romawi di nomor surat / kode tetap UPPERCASE
    return normalizeRomanNumeralsInDocNumber(replacementValue);
  }`;
  content = content.replace(oldDocCode, newDocCode);

  // Di dalam replaceOpenSidKodeIsian:
  // Normalisasi nomorSurat di awal fungsi
  content = content.replace(
    '  const nomorSurat =\n    ctx.nomorSurat ||',
    '  const nomorSurat = normalizeRomanNumeralsInDocNumber(\n    ctx.nomorSurat ||'
  );
  content = content.replace(
    '      tanggal: now,\n    });',
    '      tanggal: now,\n    }));'
  );

  // Di bagian tanda tangan non-QR: perpendek tinggi ttd menjadi 45px - 50px dan bersihkan <br><br><br><br>
  const oldNonQrBlock = `    result = result.replace(
      /(<tr[^>]*style=["'][^"']*height:\\s*)(?:8[0-9]|9[0-9]|1[0-3][0-9])px([^"']*["'][^>]*>)/gi,
      '$150px$2',
    );
    result = result.replace(
      /(<td[^>]*style=["'][^"']*height:\\s*)(?:8[0-9]|9[0-9]|1[0-3][0-9])px([^"']*["'][^>]*>)/gi,
      '$150px$2',
    );`;

  const newNonQrBlock = `    result = result.replace(
      /(<tr[^>]*style=["'][^"']*height:\\s*)(?:[6-9][0-9]|1[0-9][0-9]|200)px([^"']*["'][^>]*>)/gi,
      '$145px$2',
    );
    result = result.replace(
      /(<td[^>]*style=["'][^"']*height:\\s*)(?:[6-9][0-9]|1[0-9][0-9]|200)px([^"']*["'][^>]*>)/gi,
      '$145px$2',
    );
    // Bersihkan br bertumpuk di dalam kolom ttd manual agar jarak proporsional dan tidak terlalu tinggi
    result = result.replace(/(?:<br\\s*\\/?>\\s*){2,}/gi, '<br />');`;

  content = content.replace(oldNonQrBlock, newNonQrBlock);

  // Pastikan sisa-sisa [qr_code] dan [qr_bsre] terhapus bersih saat non-QR
  const oldQrCleanup = `    result = result.replace(/\\[\\s*(?:qr_code|qr_bsre|qr|qrcode|kode_qr|qr_tte)\\s*\\]/gi, '');`;
  const newQrCleanup = `    result = result.replace(/\\[\\s*(?:qr_code|qr_bsre|qr|qrcode|kode_qr|qr_tte)\\s*\\]/gi, '');
    result = result.replace(/<div[^>]*text-align:\\s*center[^>]*>\\s*(?:<br\\s*\\/?>\\s*)*\\s*<\\/div>/gi, '');`;
  content = content.replace(oldQrCleanup, newQrCleanup);

  fs.writeFileSync(file, content, 'utf8');
  console.log('Successfully updated opensid-surat-engine.ts');
}

// ========================================================
// 2. UPDATE opensid-print-template.tsx
// ========================================================
function updatePrintTemplate() {
  const file = 'src/app/print/_components/opensid-print-template.tsx';
  let content = fs.readFileSync(file, 'utf8');

  // Pastikan normalizeRomanNumeralsInDocNumber diimport jika belum
  if (!content.includes('normalizeRomanNumeralsInDocNumber')) {
    content = content.replace(
      "import { toTitleCaseIndonesian } from '@/lib/opensid-surat-engine';",
      "import { toTitleCaseIndonesian, normalizeRomanNumeralsInDocNumber } from '@/lib/opensid-surat-engine';"
    );
  }

  // Ekstraksi otomatis RT dan RW jika kosong atau bernilai '00'/'0'
  const oldAlamatLogic = `    const rawAlamat =
      fd.address ||
      fd.alamat ||
      fd.currentAddressStreet ||
      (fd.currentAddressRt && fd.currentAddressRw
        ? \`\${identity.sebutanDesa} \${identity.namaDesa}, RT \${fd.currentAddressRt} / RW \${fd.currentAddressRw}, Kec. \${identity.namaKecamatan}, Kab. \${identity.namaKabupaten}\`
        : \`\${identity.sebutanDesa} \${identity.namaDesa}, Kec. \${identity.namaKecamatan}, Kab. \${identity.namaKabupaten}\`);`;

  const newAlamatLogic = `    const rawAlamat =
      fd.address ||
      fd.alamat ||
      fd.currentAddressStreet ||
      (fd.currentAddressRt && fd.currentAddressRw
        ? \`\${identity.sebutanDesa} \${identity.namaDesa}, RT \${fd.currentAddressRt} / RW \${fd.currentAddressRw}, Kec. \${identity.namaKecamatan}, Kab. \${identity.namaKabupaten}\`
        : \`\${identity.sebutanDesa} \${identity.namaDesa}, Kec. \${identity.namaKecamatan}, Kab. \${identity.namaKabupaten}\`);

    // Helper ekstrak RT dan RW dari teks alamat jika belum terisi terpisah
    const extractRtRw = (text?: string) => {
      if (!text) return { rt: '', rw: '' };
      const mRt = text.match(/\\brt\\s*[:./\\-]?\\s*0*(\\d+)/i);
      const mRw = text.match(/\\brw\\s*[:./\\-]?\\s*0*(\\d+)/i);
      return {
        rt: mRt ? mRt[1].padStart(3, '0') : '',
        rw: mRw ? mRw[1].padStart(3, '0') : '',
      };
    };

    const extractedAsal = extractRtRw(\`\${rawAlamat} \${fd.currentAddressStreet || ''}\`);
    const resolvedRtAsal = fd.currentAddressRt && fd.currentAddressRt !== '0' && fd.currentAddressRt !== '00' && fd.currentAddressRt !== '000'
      ? fd.currentAddressRt
      : (extractedAsal.rt || '001');
    const resolvedRwAsal = fd.currentAddressRw && fd.currentAddressRw !== '0' && fd.currentAddressRw !== '00' && fd.currentAddressRw !== '000'
      ? fd.currentAddressRw
      : (extractedAsal.rw || '001');

    const extractedTujuan = extractRtRw(\`\${rawStreetTujuan} \${rawDesaTujuan}\`);
    const resolvedRtTujuan = rawRtTujuan && rawRtTujuan !== '0' && rawRtTujuan !== '00' && rawRtTujuan !== '000'
      ? rawRtTujuan
      : extractedTujuan.rt;
    const resolvedRwTujuan = rawRwTujuan && rawRwTujuan !== '0' && rawRwTujuan !== '00' && rawRwTujuan !== '000'
      ? rawRwTujuan
      : extractedTujuan.rw;`;

  content = content.replace(oldAlamatLogic, newAlamatLogic);

  // Update rawIndividu rt & rw
  content = content.replace(
    "rt: pi.rt || fd.rt || fd.currentAddressRt || '001',",
    "rt: pi.rt || fd.rt || resolvedRtAsal,"
  );
  content = content.replace(
    "rw: pi.rw || fd.rw || fd.currentAddressRw || '001',",
    "rw: pi.rw || fd.rw || resolvedRwAsal,"
  );

  // Update dynamicFormValues tujuan
  content = content.replace("form_rt_tujuan: rawRtTujuan,", "form_rt_tujuan: resolvedRtTujuan,");
  content = content.replace("rt_tujuan: rawRtTujuan,", "rt_tujuan: resolvedRtTujuan,");
  content = content.replace("form_rw_tujuan: rawRwTujuan,", "form_rw_tujuan: resolvedRwTujuan,");
  content = content.replace("rw_tujuan: rawRwTujuan,", "rw_tujuan: resolvedRwTujuan,");
  content = content.replace("destinationAddressRt: rawRtTujuan,", "destinationAddressRt: resolvedRtTujuan,");
  content = content.replace("destinationAddressRw: rawRwTujuan,", "destinationAddressRw: resolvedRwTujuan,");

  // Normalisasi nomor surat di ctx
  content = content.replace(
    "nomorSurat: submission.documentNumber || (submission as any).docNumber || '-',",
    "nomorSurat: normalizeRomanNumeralsInDocNumber(submission.documentNumber || (submission as any).docNumber || '-'),"
  );

  fs.writeFileSync(file, content, 'utf8');
  console.log('Successfully updated opensid-print-template.tsx');
}

// ========================================================
// 3. UPDATE TEMPLATE LAMPIRAN (F-1.08, F.1-25, F.1-27, F-1.03)
// ========================================================
function updateLampiranTemplates() {
  const templates = [
    'src/lib/lampiran/templates/f-108.ts',
    'src/lib/lampiran/templates/f-125.ts',
    'src/lib/lampiran/templates/f-127.ts',
    'src/lib/lampiran/templates/f-103.ts',
  ];

  for (const tPath of templates) {
    if (!fs.existsSync(tPath)) continue;
    let content = fs.readFileSync(tPath, 'utf8');

    // Pastikan ada helper extractRtRwFromText
    if (!content.includes('function extractRtRwFromText')) {
      const helper = `function extractRtRwFromText(addressText?: string | null): { rt: string; rw: string } {
  if (!addressText) return { rt: '', rw: '' };
  const mRt = addressText.match(/\\brt\\s*[:./\\-]?\\s*0*(\\d+)/i);
  const mRw = addressText.match(/\\brw\\s*[:./\\-]?\\s*0*(\\d+)/i);
  return {
    rt: mRt ? mRt[1] : '',
    rw: mRw ? mRw[1] : '',
  };
}\n\n`;
      content = content.replace('export function build', helper + 'export function build');
    }

    // Normalisasi rtAsal dan rwAsal
    const oldRtRwAsal = `  const rtAsal = vIndividu?.rt || fValues['currentAddressRt'] || fValues['rt'] || fValues['form_rt'] || '';
  const rwAsal = vIndividu?.rw || fValues['currentAddressRw'] || fValues['rw'] || fValues['form_rw'] || '';`;

    const newRtRwAsal = `  const rawRtAsal = vIndividu?.rt || fValues['currentAddressRt'] || fValues['rt'] || fValues['form_rt'] || '';
  const rawRwAsal = vIndividu?.rw || fValues['currentAddressRw'] || fValues['rw'] || fValues['form_rw'] || '';
  const fullAlamatAsal = \`\${vIndividu?.alamat || ''} \${fValues['currentAddressStreet'] || ''} \${fValues['alamat'] || ''} \${fValues['address'] || ''}\`;
  const extractedAsal = extractRtRwFromText(fullAlamatAsal);
  let rtAsal = (rawRtAsal || '').toString().trim();
  let rwAsal = (rawRwAsal || '').toString().trim();
  if (!rtAsal || rtAsal === '0' || rtAsal === '00' || rtAsal === '000') {
    rtAsal = extractedAsal.rt || '1';
  }
  if (!rwAsal || rwAsal === '0' || rwAsal === '00' || rwAsal === '000') {
    rwAsal = extractedAsal.rw || '1';
  }`;

    if (content.includes(oldRtRwAsal)) {
      content = content.replace(oldRtRwAsal, newRtRwAsal);
    }

    // Normalisasi rtPindah dan rwPindah
    const oldRtRwPindah = `  const rtPindah = fValues['form_rt_tujuan'] || fValues['rt_tujuan'] || fValues['destinationAddressRt'] || fValues['destinationRt'] || fValues['rtTujuan'] || '';
  const rwPindah = fValues['form_rw_tujuan'] || fValues['rw_tujuan'] || fValues['destinationAddressRw'] || fValues['destinationRw'] || fValues['rwTujuan'] || '';`;

    const newRtRwPindah = `  const rawRtPindah = fValues['form_rt_tujuan'] || fValues['rt_tujuan'] || fValues['destinationAddressRt'] || fValues['destinationRt'] || fValues['rtTujuan'] || '';
  const rawRwPindah = fValues['form_rw_tujuan'] || fValues['rw_tujuan'] || fValues['destinationAddressRw'] || fValues['destinationRw'] || fValues['rwTujuan'] || '';
  const fullAlamatPindah = \`\${fValues['form_alamat_tujuan'] || ''} \${fValues['alamat_tujuan'] || ''} \${fValues['destinationStreet'] || ''} \${fValues['destinationAddress'] || ''}\`;
  const extractedPindah = extractRtRwFromText(fullAlamatPindah);
  let rtPindah = (rawRtPindah || '').toString().trim();
  let rwPindah = (rawRwPindah || '').toString().trim();
  if (!rtPindah || rtPindah === '0' || rtPindah === '00' || rtPindah === '000') {
    rtPindah = extractedPindah.rt || '';
  }
  if (!rwPindah || rwPindah === '0' || rwPindah === '00' || rwPindah === '000') {
    rwPindah = extractedPindah.rw || '';
  }`;

    if (content.includes(oldRtRwPindah)) {
      content = content.replace(oldRtRwPindah, newRtRwPindah);
    }

    fs.writeFileSync(tPath, content, 'utf8');
    console.log('Successfully updated lampiran template:', tPath);
  }
}

updateEngine();
updatePrintTemplate();
updateLampiranTemplates();

