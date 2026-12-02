const fs = require('fs');

let raw = fs.readFileSync('d:/APLIKASI/Projek Aplikasi/WebCinangsi/scratch/opensid_letters.json', 'utf8');
if (raw.charCodeAt(0) === 0xFEFF) {
  raw = raw.slice(1);
}
const opensid = JSON.parse(raw);

function getKategori(nama) {
  const n = nama.toLowerCase();
  if (n.includes('nikah') || n.includes('kawin') || n.includes('wali hakim') || n.includes('cerai') || n.includes('rujuk') || n.includes('suami istri')) {
    return 'Pernikahan';
  }
  if (n.includes('tanah') || n.includes('jual beli') || n.includes('sporadik')) {
    return 'Pertanahan';
  }
  if (n.includes('usaha') || n.includes('kendaraan')) {
    return 'Ekonomi & Usaha';
  }
  if (n.includes('kurang mampu') || n.includes('jamkesos') || n.includes('penghasilan')) {
    return 'Sosial & Bantuan';
  }
  if (n.includes('penduduk') || n.includes('ktp') || n.includes('keluarga') || n.includes('kelahiran') || n.includes('kematian') || n.includes('lahir mati') || n.includes('pindah') || n.includes('akta lahir') || n.includes('biodata') || n.includes('beda identitas')) {
    return 'Kependudukan';
  }
  return 'Umum';
}

function getKlasifikasi(kategori) {
  switch (kategori) {
    case 'Kependudukan': return 'KEPENDUDUKAN & PENCATATAN SIPIL';
    case 'Pernikahan': return 'KESEJAHTERAAN RAKYAT / KUA';
    case 'Pertanahan': return 'AGRARIA / PERTANAHAN';
    case 'Ekonomi & Usaha': return 'PEREKONOMIAN & INDUSTRI';
    case 'Sosial & Bantuan': return 'SOSIAL & KESEJAHTERAAN';
    default: return 'PEMERINTAHAN & UMUM';
  }
}

function mapLampiran(raw, nama) {
  if (!raw) {
    if (nama.includes('SPORADIK')) return ['Surat Pernyataan Penguasaan Fisik (SPORADIK)', 'Berita Acara Kesaksian Batas Tanah'];
    if (nama.includes('Kepemilikan Tanah')) return ['Kutipan Register Buku C Desa'];
    if (nama.includes('Duplikat')) return ['Surat Keterangan Saksi Kehilangan Akta'];
    return undefined;
  }
  const parts = raw.split(',').map(s => s.trim());
  return parts.map(p => {
    if (p === 'F-1.01') return 'Formulir F-1.01 SIAK Biodata Penduduk WNI (Lengkap)';
    if (p === 'F-1.02') return 'Formulir F-1.02 Pendaftaran Penduduk Rentan';
    if (p === 'F-1.03') return 'Formulir F-1.03 (SKPWNI)';
    if (p === 'F-1.06') return 'Formulir F-1.06 (Pernyataan Beda Identitas)';
    if (p === 'F-1.08') return 'Formulir F-1.08 Pindah Luar Negeri';
    if (p === 'F-1.15') return 'Formulir F-1.15 (Permohonan KK Baru)';
    if (p === 'F-1.16') return 'Formulir F-1.16 (Perubahan KK)';
    if (p === 'F-1.25') return 'Formulir F-1.25 Pindah Antar Kecamatan';
    if (p === 'F-1.27') return 'Formulir F-1.27 Pindah Antar Desa';
    if (p === 'F-2.01-KELAHIRAN') return 'Formulir F-2.01 (Pelaporan Kelahiran)';
    if (p === 'F-2.01-KEMATIAN') return 'Formulir F-2.01 (Pelaporan Kematian)';
    if (p === 'F-2.12') return 'Formulir F-2.12 (Pencatatan Nikah Non-Muslim)';
    if (p === 'N-1') return 'Model N-1: Pengantar Nikah';
    if (p === 'N-2') return 'Model N-2: Permohonan Kehendak Nikah';
    if (p === 'N-4') return 'Model N-4: Surat Persetujuan Calon Pengantin';
    if (p === 'N-5') return 'Model N-5: Surat Izin Orang Tua';
    if (p === 'N-6') return 'Model N-6: Keterangan Kematian Suami/Istri';
    if (p === 'SPS') return 'Surat Persetujuan Mempelai (SPS)';
    if (p === 'SWN') return 'Surat Wali Nikah (SWN)';
    return p;
  });
}

function getSyarat(nama, kategori) {
  const base = ['KTP-el Pemohon / Pelapor', 'Kartu Keluarga (KK)'];
  const n = nama.toLowerCase();
  if (n.includes('nikah') || n.includes('kawin')) {
    return [...base, 'Kutipan Akta Kelahiran', 'Ijazah Terakhir', 'Foto Gandeng 2x3 dan 4x6', 'Surat Pengantar RT / RW'];
  }
  if (n.includes('tanah') || n.includes('sporadik')) {
    return [...base, 'Bukti Kepemilikan Tanah (Letter C / SPPT PBB / Sertifikat)', 'KTP Saksi Batas Tanah'];
  }
  if (n.includes('usaha')) {
    return [...base, 'Foto Tempat Usaha / Bukti Usaha', 'Surat Pengantar RT / RW'];
  }
  if (n.includes('kurang mampu') || n.includes('jamkesos')) {
    return [...base, 'Foto Rumah / Kondisi Ekonomi', 'Surat Pengantar RT / RW'];
  }
  if (n.includes('kelahiran')) {
    return [...base, 'Surat Keterangan Lahir (RS/Bidan)', 'Buku Nikah / Akta Perkawinan'];
  }
  if (n.includes('kematian')) {
    return [...base, 'Surat Kematian dari Rumah Sakit / Medis', 'KTP Jenazah'];
  }
  if (n.includes('pindah')) {
    return [...base, 'Surat Pengantar RT / RW', 'Alamat Lengkap Tujuan Pindah'];
  }
  if (n.includes('kehilangan') || n.includes('skck')) {
    return [...base, 'Surat Pengantar RT / RW', 'Dokumen Pendukung'];
  }
  return [...base, 'Surat Pengantar RT / RW'];
}

const result = opensid.map((item, idx) => {
  const idNum = String(idx + 1).padStart(2, '0');
  const id = `prm-${idNum}`;
  const jenisSurat = item.nama.startsWith('Surat ') || item.nama.startsWith('Pengantar ') || item.nama.startsWith('Perintah ') || item.nama.startsWith('Kuasa') || item.nama.startsWith('Pernyataan ')
    ? (item.nama === 'Kuasa' ? 'Surat Kuasa Administrasi Desa' : (item.nama.startsWith('Surat ') ? item.nama : `Surat ${item.nama}`))
    : `Surat ${item.nama}`;
  
  const kategori = getKategori(item.nama);
  const klasifikasi = getKlasifikasi(kategori);
  const lampiran = mapLampiran(item.lampiran, item.nama);
  const syaratSurat = getSyarat(item.nama, kategori);
  
  const satuan = item.satuan_masa_berlaku || 'M';
  const val = item.masa_berlaku || 1;
  const masaBerlakuStr = satuan === 'D' ? `${val} Hari` : satuan === 'M' ? `${val} Bulan` : `${val} Tahun`;

  return {
    id,
    jenisSurat,
    urlSurat: item.url_surat,
    klasifikasi,
    kodeSurat: item.kode_surat || '400.12',
    uraian: `Layanan penerbitan ${jenisSurat} sesuai tata kelola standar OpenSID & Permendagri.`,
    isActive: true,
    favorit: item.favorit || false,
    mandiri: item.mandiri ?? true,
    jenis: 1,
    kategori,
    masaBerlaku: masaBerlakuStr,
    masaBerlakuValue: val,
    satuanMasaBerlaku: satuan,
    orientasi: item.orientasi || 'Potrait',
    ukuran: item.ukuran || 'A4',
    logoGaruda: item.logo_garuda || false,
    qrCode: item.qr_code ?? true,
    header: item.header ?? 1,
    footer: item.footer === '1' || item.footer === 1,
    syaratSurat,
    ...(lampiran ? { lampiran } : {})
  };
});

fs.writeFileSync('d:/APLIKASI/Projek Aplikasi/WebCinangsi/scratch/generated_seeds.json', JSON.stringify(result, null, 2), 'utf8');
console.log('Successfully generated', result.length, 'seeds.');
