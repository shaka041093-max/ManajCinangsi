const fs = require('fs');
const { replaceOpenSidKodeIsian } = require('../src/lib/opensid-surat-engine');

const templateData = JSON.parse(fs.readFileSync('src/lib/opensid-templates.json', 'utf8'));
const biodataSurat = templateData.find(s => s.url_surat === 'sistem-surat-biodata-penduduk');

const dummyCtx = {
  judulSurat: 'SURAT BIODATA PENDUDUK (F-1.01)',
  kodeSurat: 'S-03',
  nomorSurat: '400.12.2.1/014/XI/2026',
  tanggalSurat: '03 November 2026',
  individu: {
    nama: 'AGUS ABDUL MUTOLIB',
    nik: '3301100402820001',
    no_kk: '3301101312100005',
    kepala_kk: 'AGUS ABDUL MUTOLIB',
    tempat_lahir: 'Cilacap',
    tanggal_lahir: '1982-02-04',
    jenis_kelamin: 'Laki-Laki',
    agama: 'Islam',
    pendidikan_kk: 'SLTA / Sederajat',
    pekerjaan: 'Wiraswasta',
    status_kawin: 'Kawin Tercatat',
    hubungan_kk: 'Kepala Keluarga',
    alamat: 'Cinangsi RT. 001 RW. 005',
    nama_ayah: 'Muhtar',
    nik_ayah: '-',
    nama_ibu: 'Baroah Alm',
    nik_ibu: '-'
  },
  formValues: {
    form_alamat_sebelumnya: '-',
    form_dokumen_pasport: '-',
    form_tanggal_akhir_paspor: '-',
    form_akta_lahir: '3301-LT-12052015-0012',
    form_akta_perkawinan: '123/45/V/2010',
    form_tanggalperkawinan: '2010-05-15',
    form_akta_perceraian: '-',
    form_tanggalperceraian: '-',
    form_cacat: 'Tidak Ada',
    form_keperluan: 'Persyaratan Kependudukan'
  },
  namaDesa: 'Cinangsi',
  namaKecamatan: 'Gandrungmangu',
  namaKabupaten: 'Cilacap',
  namaProvinsi: 'Jawa Tengah'
};

const resultHtml = replaceOpenSidKodeIsian(biodataSurat.template, dummyCtx);

// Cek apakah masih ada tag mentah dalam kurung siku
const remainingTags = resultHtml.match(/\[[A-Za-z0-9_]+\]/g) || [];
console.log('Remaining bracketed tags:', remainingTags);
console.log('Contains Nama Kepala Keluarga AGUS ABDUL MUTOLIB:', resultHtml.includes('Agus Abdul Mutolib') || resultHtml.includes('AGUS ABDUL MUTOLIB'));
console.log('Contains Tempat Lahir Cilacap:', resultHtml.includes('Cilacap'));
console.log('Contains Akta Lahir 3301-LT:', resultHtml.includes('3301-LT-12052015-0012'));
console.log('Contains Akta Nikah 123/45/V/2010:', resultHtml.includes('123/45/V/2010'));
console.log('Contains Kelainan Fisik / Mental Tidak Ada:', resultHtml.includes('Tidak Ada'));

