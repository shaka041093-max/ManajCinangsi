const { buildF101LandscapeHtml } = require('../src/lib/lampiran/templates/f-101');

const dummyCtx = {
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
    alamat: 'Cinangsi RT. 001 RW. 005',
    rt: '001',
    rw: '005',
    dusun: 'Cinangsi',
    nama_ayah: 'Muhtar',
    nik_ayah: '-',
    nama_ibu: 'Baroah Alm',
    nik_ibu: '-',
    hubungan_kk: 'Kepala Keluarga'
  },
  familyMembers: [
    {
      nama: 'Siti Aminah',
      nik: '3301104402850002',
      shdk: 'Istri',
      tempat_lahir: 'Cilacap',
      tanggal_lahir: '1985-04-12',
      jenis_kelamin: 'Perempuan',
      agama: 'Islam',
      pendidikan_kk: 'SLTA / Sederajat',
      pekerjaan: 'Mengurus Rumah Tangga',
      nama_ayah: 'Slamet',
      nama_ibu: 'Karsinah'
    }
  ],
  formValues: {
    form_telepon: '081234567890',
    form_email: 'agus@email.com',
    form_alamat_sebelumnya: '-',
    form_dokumen_pasport: '-',
    form_akta_lahir: '3301-LT-12052015-0012',
    form_akta_perkawinan: '123/45/V/2010',
    form_tanggalperkawinan: '2010-05-15',
    form_cacat: 'Tidak Ada'
  },
  namaDesa: 'Cinangsi',
  namaKecamatan: 'Gandrungmangu',
  namaKabupaten: 'Cilacap',
  namaProvinsi: 'Jawa Tengah'
};

const html = buildF101LandscapeHtml(dummyCtx);
const pages = html.split('<!-- PAGE_BREAK -->');
console.log('Pages count:', pages.length);
pages.forEach((p, idx) => {
  console.log(`Page ${idx + 1} length:`, p.length);
});
console.log('Contains Tabel 1-7 in Page 2:', pages[1].includes('(1)') && pages[1].includes('(7)'));
console.log('Contains Tabel 8-15 in Page 2:', pages[1].includes('(8)') && pages[1].includes('(15)'));
console.log('Contains Tabel 16-23 in Page 2:', pages[1].includes('(16)') && pages[1].includes('(23)'));
console.log('Contains Tabel 24-33 in Page 3:', pages[2].includes('(24)') && pages[2].includes('(33)'));
console.log('Contains Tabel 34-41 in Page 3:', pages[2].includes('(34)') && pages[2].includes('(41)'));
console.log('Contains Head of family name:', html.includes('AGUS ABDUL MUTOLIB'));
console.log('Contains PERNYATAAN:', pages[2].includes('PERNYATAAN'));
console.log('Contains Mengetahui Kadis:', pages[2].includes('Kepala Dinas Kependudukan'));
