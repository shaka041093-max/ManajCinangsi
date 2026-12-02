const fs = require('fs');

let raw = fs.readFileSync('d:/APLIKASI/Projek Aplikasi/WebCinangsi/scratch/opensid_letters.json', 'utf8');
if (raw.charCodeAt(0) === 0xFEFF) raw = raw.slice(1);
const opensid = JSON.parse(raw);

// Mapping nama agar selaras dengan nama template cetak WebCinangsi
const nameMap = {
  'Keterangan Usaha': 'Surat Keterangan Usaha',
  'Pengantar Laporan Kehilangan': 'Surat Pengantar Kehilangan',
  'Keterangan Pengantar': 'Surat Keterangan Umum',
  'Keterangan Penduduk': 'Surat Keterangan Penduduk',
  'Pengantar Izin Keramaian': 'Surat Ijin Keramaian',
  'Keterangan Pergi Kawin': 'Surat Keterangan Pergi Kawin (Numpang Nikah)',
  'Pernyataan Belum Memiliki Akta Lahir': 'Surat Pernyataan Belum Memiliki Akta Lahir (SPTJM)',
  'Keterangan Domisili Usaha': 'Surat Keterangan Domisili Usaha',
  'Keterangan JAMKESOS': 'Surat Keterangan JAMKESOS / Reaktivasi BPJS',
  'Keterangan Jual Beli': 'Surat Keterangan Jual Beli',
  'Keterangan KTP dalam Proses': 'Surat Keterangan KTP dalam Proses',
  'Keterangan Kurang Mampu': 'Surat Keterangan Tidak Mampu',
  'Keterangan Beda Identitas': 'Surat Keterangan Beda Nama',
  'Keterangan Wali Hakim': 'Surat Keterangan Wali Hakim',
  'Pengantar Surat Keterangan Catatan Kepolisian': 'Surat Pengantar SKCK',
  'Permohonan Cerai': 'Surat Permohonan Cerai',
  'Keterangan Domisili': 'Surat Keterangan Domisili',
  'Keterangan Lahir Mati': 'Surat Keterangan Lahir Mati',
  'Pengantar Permohonan Penerbitan Buku Pas Lintas': 'Surat Pengantar Permohonan Penerbitan Pas Lintas Batas',
  'Keterangan Kepemilikan Kendaraan': 'Surat Keterangan Kepemilikan Kendaraan',
  'Keterangan Penghasilan Orang Tua': 'Surat Keterangan Penghasilan Orang Tua',
  'Biodata Penduduk': 'Surat Biodata Penduduk (F-1.01)',
  'Perintah Perjalanan Dinas': 'Surat Perintah Perjalanan Dinas (SPPD)',
  'Permohonan Duplikat Buku Nikah': 'Surat Permohonan Duplikat Surat Nikah',
  'Keterangan Kepemilikan Tanah': 'Surat Keterangan Kepemilikan Tanah',
  'Permohonan Duplikat Kelahiran': 'Surat Permohonan Duplikat Akta Kelahiran',
  'Permohonan Kartu Keluarga': 'Surat Permohonan Kartu Keluarga Baru',
  'Keterangan Pengantar Rujuk atau Cerai': 'Surat Pengantar Cerai / Rujuk',
  'Permohonan Perubahan Kartu Keluarga': 'Surat Permohonan Perubahan Kartu Keluarga',
  'Kuasa': 'Surat Kuasa Administrasi Desa',
  'Keterangan Izin Orang Tua Suami Istri': 'Surat Keterangan Izin Orang Tua / Suami / Istri',
  'Keterangan Untuk Nikah Warga Non Muslim': 'Surat Keterangan Nikah Non-Muslim',
  'Keterangan Kematian': 'Surat Keterangan Kematian',
  'Keterangan Beda Identitas KIS': 'Surat Keterangan Beda Identitas KIS',
  'Keterangan Penghasilan Ayah': 'Surat Keterangan Penghasilan Ayah',
  'Keterangan Penghasilan Ibu': 'Surat Keterangan Penghasilan Ibu',
  'Pernyataan Penguasaan Fisik Bidang Tanah SPORADIK': 'Surat Pernyataan Penguasaan Fisik Bidang Tanah (SPORADIK)',
  'Keterangan Kelahiran': 'Surat Keterangan Kelahiran',
  'Keterangan Pindah Penduduk': 'Surat Pengantar Pindah',
  'Keterangan Nikah': 'Surat Keterangan Nikah',
  'Permohonan Akta Lahir': 'Surat Permohonan Akta Kelahiran',
  'Keterangan Bepergian': 'Surat Keterangan Bepergian / Jalan',
  'Keterangan Harga Tanah': 'Surat Keterangan Taksiran Harga Tanah'
};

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
  if (nama === 'Pernyataan Belum Memiliki Akta Lahir' || (nama && nama.includes('Belum Memiliki Akta'))) {
    return ['F-2.03'];
  }
  if (nama === 'Keterangan Lahir Mati' || (nama && nama.includes('Lahir Mati'))) {
    return ['F-2.09'];
  }
  if (nama === 'Keterangan Belum Menikah' || (nama && nama.includes('Belum Menikah'))) {
    return ['SP-BM'];
  }
  if (nama.includes('Nikah') || nama.includes('Kawin')) {
    return ['Model N-1', 'Model N-2', 'Model N-4', 'Model N-5', 'Model N-6', 'SPS', 'SWN'];
  }
  if (!raw) {
    if (nama.includes('SPORADIK')) return ['Surat Pernyataan Penguasaan Fisik (SPORADIK)', 'Berita Acara Kesaksian Batas Tanah'];
    if (nama.includes('Kepemilikan Tanah')) return ['Kutipan Register Buku C Desa'];
    if (nama.includes('Rujuk atau Cerai')) return ['Surat Pengantar Permohonan Cerai / Rujuk', 'Surat Pernyataan Duduk Perkara Perselisihan'];
    if (nama.includes('Perintah Perjalanan Dinas')) return ['Surat Perintah Tugas (SPT)', 'Lembar Visum Perjalanan Dinas SPPD'];
    return undefined;
  }
  const parts = raw.split(',').map(s => s.trim());
  return parts.map(p => {
    if (p === 'F-1.01') return 'Formulir F-1.01 SIAK Biodata Penduduk WNI (Lengkap)';
    if (p === 'F-1.02') return 'Formulir F-1.02 Pendaftaran Penduduk Rentan';
    if (p === 'F-1.03') return 'Formulir F-1.03 (SKPWNI)';
    if (p === 'F-1.06') return 'Pernyataan Beda Identitas Dokumen';
    if (p === 'F-1.08') return 'Formulir F-1.08 Pindah Luar Negeri';
    if (p === 'F-1.15') return 'Formulir Permohonan KK Baru (F-1.15)';
    if (p === 'F-1.16') return 'Formulir Perubahan KK (F-1.16)';
    if (p === 'F-1.25') return 'Formulir F-1.25 Pindah Antar Kecamatan';
    if (p === 'F-1.27') return 'Formulir F-1.27 Pindah Antar Desa';
    if (p === 'F-2.01-KELAHIRAN') return 'Formulir Pelaporan Kelahiran (F-2.01)';
    if (p === 'F-2.01-KEMATIAN') return 'Formulir Pelaporan Kematian (F-2.01)';
    if (p === 'F-2.12') return 'Formulir Pelaporan Nikah Non-Muslim (F-2.12)';
    if (p === 'N-1') return 'Model N-1: Pengantar Nikah';
    if (p === 'N-2') return 'Model N-2: Permohonan Kehendak Nikah';
    if (p === 'N-4') return 'Model N-4: Surat Izin Orang Tua';
    if (p === 'N-5') return 'Model N-5: Surat Izin Orang Tua Calon Pengantin';
    if (p === 'N-6') return 'Model N-6: Surat Kematian Suami / Istri';
    if (p === 'SPS') return 'Model N-3: Persetujuan Calon Mempelai';
    if (p === 'SWN') return 'Surat Keterangan Wali Nikah';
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
    return [...base, 'Surat Pengantar RT / RW', 'Dokumen Pendukung Lainnya'];
  }
  if (n.includes('kelahiran')) {
    return [...base, 'Surat Keterangan Lahir (RS / Bidan)', 'Buku Nikah / Akta Perkawinan'];
  }
  if (n.includes('kematian')) {
    return [...base, 'Surat Keterangan Kematian (RS / Medis)', 'KTP-el Jenazah'];
  }
  if (n.includes('pindah')) {
    return [...base, 'Surat Pengantar RT / RW', 'Dokumen Alamat Tujuan'];
  }
  return [...base, 'Surat Pengantar RT / RW'];
}

let code = `import type {
  OpenSidFormIsian,
  OpenSidKodeIsian,
  OpenSidMargin,
} from './opensid-surat-engine';
import type { OpenSidQrSignatureSettings } from './opensid-qr-signature';

export interface LampiranBindingConfig {
  attachmentId: string;
  kode: string;
  nama: string;
  autoPrint: boolean;
  perluMeterai?: boolean;
  nominalMeterai?: string;
  customNotes?: string;
}

export interface PermohonanSuratItem {
  id: string;
  jenisSurat: string;
  urlSurat?: string;
  klasifikasi: string;
  kodeSurat: string;
  uraian: string;
  keterangan?: string;
  isActive?: boolean;
  favorit?: boolean;
  mandiri?: boolean;
  jenis?: 1 | 2 | 3 | 4; // 1 / 3 = Bawaan Sistem, 2 / 4 = Surat Khusus Desa
  kategori?: 'Kependudukan' | 'Pernikahan' | 'Pertanahan' | 'Ekonomi & Usaha' | 'Sosial & Bantuan' | 'Umum';
  pemohonSurat?: 'warga' | 'non_warga';
  masaBerlaku?: string;
  masaBerlakuValue?: number;
  satuanMasaBerlaku?: 'D' | 'W' | 'M' | 'Y' | 'd' | 'w' | 'y';
  orientasi?: 'Potrait' | 'Landscape';
  ukuran?: string;
  marginGlobal?: boolean;
  margin?: OpenSidMargin;
  header?: 0 | 1 | 2; // 1 = Semua Halaman, 2 = Halaman Awal Saja, 0 = Tanpa Kop
  footer?: boolean;
  logoGaruda?: boolean;
  qrCode?: boolean;
  qrCodeTte?: boolean;
  qrSettings?: OpenSidQrSignatureSettings;
  kecamatan?: boolean;
  formatNomorGlobal?: boolean;
  formatNomor?: string;
  sumberPendudukBerulang?: boolean;
  syaratSurat?: string[];
  lampiran?: string[];
  lampiranConfig?: LampiranBindingConfig[];
  template?: string;
  templateDesa?: string;
  formIsian?: OpenSidFormIsian;
  kodeIsian?: OpenSidKodeIsian[];
  createdAt?: string;
  updatedAt?: string;
}

export const DOKUMEN_SYARAT_STANDAR = [
  'KTP-el Pemohon / Pelapor',
  'Kartu Keluarga (KK)',
  'Surat Pengantar RT / RW',
  'Buku Nikah / Kutipan Akta Perkawinan',
  'Kutipan Akta Kelahiran',
  'Surat Keterangan Kematian (RS / Medis)',
  'Surat Keterangan Pindah (SKPWNI)',
  'Bukti Kepemilikan Tanah (Letter C / SPPT PBB / Sertifikat)',
  'Ijazah Terakhir',
  'Paspor / Dokumen Perjalanan',
  'Surat Pernyataan Bermeterai',
  'Foto Tempat Usaha / Bukti Usaha',
  'Surat Kuasa Bermeterai',
  'KTP Saksi Batas Tanah',
  'Dokumen Pendukung Lainnya',
];

export const SEED_PERMOHONAN_SURAT: PermohonanSuratItem[] = [\n`;

opensid.forEach((item, idx) => {
  const id = 'prm-' + String(idx + 1).padStart(2, '0');
  const mappedName = nameMap[item.nama] || (item.nama.startsWith('Surat ') ? item.nama : 'Surat ' + item.nama);
  const kategori = getKategori(item.nama);
  const klasifikasi = getKlasifikasi(kategori);
  const lampiran = mapLampiran(item.lampiran, item.nama);
  const syarat = getSyarat(item.nama, kategori);
  let satuan = (item.satuan_masa_berlaku || 'M').toUpperCase();
  if (satuan !== 'D' && satuan !== 'M' && satuan !== 'Y') satuan = 'M';
  const val = item.masa_berlaku || 1;
  const masaStr = satuan === 'D' ? val + ' Hari' : satuan === 'M' ? val + ' Bulan' : val + ' Tahun';

  code += `  {
    id: '${id}',
    jenisSurat: '${mappedName}',
    urlSurat: '${item.url_surat}',
    klasifikasi: '${klasifikasi}',
    kodeSurat: '${item.kode_surat || '400.12'}',
    uraian: 'Layanan penerbitan ${mappedName} mengacu standar regulasi OpenSID & Permendagri.',
    isActive: true,
    favorit: ${Boolean(item.favorit)},
    mandiri: ${item.mandiri !== false},
    jenis: 1,
    kategori: '${kategori}',
    masaBerlaku: '${masaStr}',
    masaBerlakuValue: ${val},
    satuanMasaBerlaku: '${satuan}',
    orientasi: '${item.orientasi || 'Potrait'}',
    ukuran: '${item.ukuran || 'A4'}',
    logoGaruda: ${Boolean(item.logo_garuda)},
    qrCode: ${item.qr_code !== false},
    header: ${item.header ?? 1},
    footer: ${item.footer === '1' || item.footer === 1},
    syaratSurat: ${JSON.stringify(syarat)},
${lampiran ? `    lampiran: ${JSON.stringify(lampiran)},\n` : ''}  },\n`;
});

code += `];\n`;

fs.writeFileSync('d:/APLIKASI/Projek Aplikasi/WebCinangsi/src/lib/permohonan-surat-data.ts', code, 'utf8');
console.log('Successfully wrote to src/lib/permohonan-surat-data.ts');
