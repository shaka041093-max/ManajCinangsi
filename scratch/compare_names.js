const fs = require('fs');

let raw = fs.readFileSync('d:/APLIKASI/Projek Aplikasi/WebCinangsi/scratch/opensid_letters.json', 'utf8');
if (raw.charCodeAt(0) === 0xFEFF) raw = raw.slice(1);
const opensid = JSON.parse(raw);

// Existing names in WebCinangsi
const existing = [
  'Surat Keterangan Umum',
  'Surat Keterangan Tidak Mampu',
  'Surat Pengantar SKCK',
  'Surat Pengantar Pindah',
  'Surat Keterangan Kematian',
  'Surat Keterangan Kelahiran',
  'Surat Keterangan Usaha',
  'Surat Keterangan Nikah',
  'Surat Keterangan Domisili Usaha',
  'Surat Keterangan Jual Beli',
  'Surat Keterangan Beda Nama',
  'Surat Keterangan Penghasilan Orang Tua',
  'Surat Pengantar Kehilangan',
  'Surat Pernyataan Penguasaan Fisik Bidang Tanah (SPORADIK)',
  'Surat Keterangan Kepemilikan Tanah',
  'Surat Keterangan Belum Menikah',
  'Surat Keterangan Domisili',
  'Surat Ijin Keramaian',
  'Surat Keterangan Moyang',
  'Surat Keterangan Pemakaman',
  'Surat Keterangan Wali',
  'Surat Keterangan Reaktivasi BPJS Kesehatan',
  'Surat Pengantar Umum',
  'Surat Keterangan Pergi Kawin (Numpang Nikah)',
  'Surat Keterangan Wali Hakim',
  'Surat Keterangan KTP dalam Proses',
  'Surat Keterangan Beda Identitas KIS',
  'Surat Keterangan Penghasilan Ayah',
  'Surat Keterangan Penghasilan Ibu',
  'Surat Permohonan Kartu Keluarga Baru',
  'Surat Permohonan Perubahan Kartu Keluarga',
  'Surat Permohonan Akta Kelahiran',
  'Surat Pernyataan Belum Memiliki Akta Lahir (SPTJM)',
  'Surat Permohonan Duplikat Akta Kelahiran',
  'Surat Permohonan Duplikat Surat Nikah',
  'Surat Keterangan Lahir Mati',
  'Surat Keterangan Kepemilikan Kendaraan',
  'Surat Keterangan Nikah Non-Muslim',
  'Surat Kuasa Administrasi Desa',
  'Surat Pengantar Cerai / Rujuk',
  'Surat Biodata Penduduk (F-1.01)',
  'Surat Keterangan Penduduk',
  'Surat Perintah Perjalanan Dinas (SPPD)'
];

console.log('Total existing in WebCinangsi:', existing.length);
console.log('Total in OpenSID:', opensid.length);

// Compare names
opensid.forEach(o => {
  const match = existing.find(e => e.toLowerCase().includes(o.nama.toLowerCase()) || o.nama.toLowerCase().includes(e.replace('Surat ', '').toLowerCase()));
  console.log(`${o.nama} -> ${match || 'BARU / BELUM ADA'}`);
});
