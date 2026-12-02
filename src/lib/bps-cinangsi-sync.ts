import { Firestore, doc, getDoc, setDoc, collection, getDocs, addDoc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { DEFAULT_VILLAGE_STATISTICS } from './statistik-default-data';
import { SEED_STATISTIK_SOSIAL } from './statistik-sosial-data';
import { DEFAULT_PELAYANAN_CONTENT, PELAYANAN_CONTENT_DOC } from './pelayanan-content';
import { SOLID_JALAN_KABUPATEN_CINANGSI, SOLID_JALAN_DESA_CINANGSI } from './solid-jalan-cinangsi';

/**
 * Data resmi Desa Cinangsi hasil ekstraksi dari:
 * BPS Kabupaten Cilacap — Kecamatan Gandrungmangu Dalam Angka 2025 (Volume 36, 2025, Data Tahun 2024)
 * File referensi tersimpan di: /public/data/kecamatan-gandrungmangu-dalam-angka-2025.md
 */
export const BPS_CINANGSI_2025_PROFILE_PAYLOAD = {
  luasWilayah: 7.17,
  luasWilayahKm2: 7.17,
  persentaseLuasKecamatan: '6,01%',
  totalPenduduk: 7254,
  jumlahPenduduk: 7254,
  persentasePendudukKecamatan: '6,19%',
  jumlahLakiLaki: 3679,
  jumlahPerempuan: 3575,
  pendudukLakiLaki: '3.679',
  pendudukPerempuan: '3.575',
  kepadatanPenduduk: '1.012 jiwa/km²',
  rasioJenisKelamin: '102,91',
  jumlahRW: 7,
  jumlahRw: '7',
  jumlahRT: 43,
  jumlahRt: '43',
  jarakKecamatan: 14,
  jarakKecamatanKm: 14,
  jarakKabupaten: 58,
  jarakKabupatenKm: 58,
  ketinggianMdpl: '±15 mdpl',
  kodeWilayahKemendagri: '33.01.10.2005',
  kodePos: '53254',
  batasUtara: 'Desa Rungkang / Kecamatan Karangpucung',
  batasTimur: 'Desa Karanggintung',
  batasSelatan: 'Desa Kertajaya / Desa Muktisari',
  batasBarat: 'Kecamatan Cipari & Kecamatan Sidareja',
  koordinatLat: '-7.4658',
  koordinatLng: '108.8817',
  deskripsiPeta:
    'Desa Cinangsi terletak di bagian utara Kecamatan Gandrungmangu dengan luas 7,17 km² (6,01% luas kecamatan), berjarak 14 km dari ibu kota Kecamatan Gandrungmangu dan 58 km dari ibu kota Kabupaten Cilacap. Wilayahnya bercorak pedesaan agraris dengan lahan persawahan produktif, perkebunan, permukiman warga di 7 RW / 43 RT, serta pusat aktivitas perdagangan Pasar Cinangsi.',
  catatanWilayahDusun:
    'Berdasarkan data administrasi dan BPS Master File Desa (MFD) 2024, Desa Cinangsi (Kode Kemendagri 33.01.10.2005, Kode Pos 53254) terbagi ke dalam 7 RW dan 43 RT yang mencakup beberapa dusun, antara lain Dusun Cinangsi Timur, Dusun Darmajaya, dan Dusun Cibriluk.',
  catatanSumberBps:
    'Badan Pusat Statistik Kabupaten Cilacap. Kecamatan Gandrungmangu Dalam Angka 2025, Volume 36, 2025 (Katalog 1102001.3301100, Data Tahun 2024).',
  sejarahTimeline: [
    {
      period: 'Toponimi & Babad Alas',
      title: 'Asal-Usul Nama "Cinangsi" & Pembukaan Lahan',
      desc: 'Berada di zona perbatasan budaya Sunda–Jawa Banyumasan (Cilacap barat), nama "Cinangsi" merujuk pada unsur toponimi "Ci-" (cai/air/sungai) dan "Nangsi" (pohon nangsi / Pipturus argenteus) — menggambarkan kawasan sumber air yang dibuka para sesepuh perintis menjadi permukiman agraris.',
    },
    {
      period: 'Penataan Wilayah Administratif',
      title: 'Pembentukan Dusun, 7 RW & 43 RT',
      desc: 'Desa Cinangsi (Kode Wilayah Kemendagri 33.01.10.2005, Kode Pos 53254) menata wilayah seluas 7,17 km² ke dalam dusun-dusun — antara lain Dusun Cinangsi Timur, Dusun Darmajaya/Darmayasa, dan Dusun Cibriuk/Cibriluk — yang terbagi menjadi 7 RW dan 43 RT (BPS MFD 2024).',
    },
    {
      period: 'Penguatan Ekonomi & Pendidikan',
      title: 'Pasar Cinangsi & Tumbuhnya Lembaga Pendidikan',
      desc: 'Pasar Cinangsi berkembang sebagai simpul perdagangan lokal warga, disertai kehadiran satuan pendidikan formal seperti SDN Cinangsi 01–03, MI Islamiyah Cinangsi, MTs Assalam Gandrungmangu, dan TK Handayani.',
    },
    {
      period: 'Era Transformasi Digital (2024–2025)',
      title: 'Pelayanan Publik Digital & Keterbukaan Data',
      desc: 'Dengan penduduk 7.254 jiwa (BPS 2025, 68,31% usia produktif), Pemerintah Desa Cinangsi menghadirkan layanan surat online, transparansi APBDes, dan keterbukaan statistik desa berbasis digital.',
    },
  ],
  kenaliHighlights: [
    'Luas 7,17 km² (6,01% luas Kecamatan Gandrungmangu)',
    'Penduduk 7.254 Jiwa (3.679 Laki-laki & 3.575 Perempuan, 2024)',
    '7 RW & 43 RT • Kode Wilayah 33.01.10.2005 • Kode Pos 53254',
    '14 km ke Pusat Kecamatan Gandrungmangu',
    '58 km ke Ibu Kota Kabupaten Cilacap',
    'Kepadatan 1.012 jiwa/km² • Rasio Jenis Kelamin 102,91',
  ],
  sejarahTitle: 'Sejarah Desa Cinangsi',
  sejarahAsalUsul: `TOPONIMI & ASAL-USUL NAMA CINANGSI
Secara geografis dan kultural, Desa Cinangsi berada di wilayah barat Kabupaten Cilacap yang merupakan zona pertemuan budaya Jawa Banyumasan dan Sunda/Galuh. Dalam kajian toponimi wilayah barat Cilacap, awalan "Ci-" (dari kata cai yang berarti air, mata air, atau sungai) dipadukan dengan kata "Nangsi" yang merujuk pada pohon nangsi (Pipturus argenteus). Penamaan ini menggambarkan kawasan perairan atau aliran sungai yang dahulu banyak ditumbuhi pohon nangsi saat para sesepuh perintis membuka hutan (babad alas) menjadi lahan pertanian dan permukiman.

KEDUDUKAN & PERKEMBANGAN WILAYAH ADMINISTRATIF
Desa Cinangsi merupakan salah satu dari 14 desa administratif di wilayah Kecamatan Gandrungmangu, Kabupaten Cilacap, Provinsi Jawa Tengah (Kode Wilayah Kemendagri 33.01.10.2005, Kode Pos 53254). Wilayah Desa Cinangsi terletak di bagian utara Kecamatan Gandrungmangu dengan luas 7,17 km² (6,01% luas kecamatan), berjarak 14 km dari ibu kota Kecamatan Gandrungmangu dan 58 km dari ibu kota Kabupaten Cilacap. Secara administratif, desa ini terbagi dalam beberapa dusun — antara lain Dusun Cinangsi Timur, Dusun Darmajaya/Darmayasa, dan Dusun Cibriuk/Cibriluk — serta mencakup 7 Rukun Warga (RW) dan 43 Rukun Tetangga (RT) berdasarkan Pemutakhiran Master File Desa (MFD) BPS 2024.

DINAMIKA SOSIAL, PASAR CINANGSI & PENDIDIKAN
Kehidupan ekonomi masyarakat Desa Cinangsi bertumpu pada sektor pertanian pangan, perkebunan, peternakan, serta perdagangan rakyat yang berpusat di kawasan Pasar Cinangsi. Berdasarkan publikasi resmi BPS Kabupaten Cilacap (Kecamatan Gandrungmangu Dalam Angka 2025), penduduk Desa Cinangsi berjumlah 7.254 jiwa (3.679 laki-laki dan 3.575 perempuan), dengan 4.955 jiwa (68,31%) berada pada kelompok usia produktif 15–64 tahun. Di bidang pendidikan, warga dilayani oleh SDN Cinangsi 01 (Jl. H. Ibrahim, Cinangsi Timur), SDN Cinangsi 02 (Dusun Darmajaya), SDN Cinangsi 03 (Jl. Desa Cinangsi), MI Islamiyah Cinangsi (Jl. H. Ibrahim No. 3 RT 02 RW 02), MTs Assalam Gandrungmangu (Jl. Masjid Baitussalam No. 01), TK Handayani, serta PAUD/RA dan TPQ.`,
  sejarahContent: `TOPONIMI & ASAL-USUL NAMA CINANGSI
Secara geografis dan kultural, Desa Cinangsi berada di wilayah barat Kabupaten Cilacap yang merupakan zona pertemuan budaya Jawa Banyumasan dan Sunda/Galuh. Dalam kajian toponimi wilayah barat Cilacap, awalan "Ci-" (dari kata cai yang berarti air, mata air, atau sungai) dipadukan dengan kata "Nangsi" yang merujuk pada pohon nangsi (Pipturus argenteus). Penamaan ini menggambarkan kawasan perairan atau aliran sungai yang dahulu banyak ditumbuhi pohon nangsi saat para sesepuh perintis membuka hutan (babad alas) menjadi lahan pertanian dan permukiman.

KEDUDUKAN & PERKEMBANGAN WILAYAH ADMINISTRATIF
Desa Cinangsi merupakan salah satu dari 14 desa administratif di wilayah Kecamatan Gandrungmangu, Kabupaten Cilacap, Provinsi Jawa Tengah (Kode Wilayah Kemendagri 33.01.10.2005, Kode Pos 53254). Wilayah Desa Cinangsi terletak di bagian utara Kecamatan Gandrungmangu dengan luas 7,17 km² (6,01% luas kecamatan), berjarak 14 km dari ibu kota Kecamatan Gandrungmangu dan 58 km dari ibu kota Kabupaten Cilacap. Secara administratif, desa ini terbagi dalam beberapa dusun — antara lain Dusun Cinangsi Timur, Dusun Darmajaya/Darmayasa, dan Dusun Cibriuk/Cibriluk — serta mencakup 7 Rukun Warga (RW) dan 43 Rukun Tetangga (RT) berdasarkan Pemutakhiran Master File Desa (MFD) BPS 2024.

DINAMIKA SOSIAL, PASAR CINANGSI & PENDIDIKAN
Kehidupan ekonomi masyarakat Desa Cinangsi bertumpu pada sektor pertanian pangan, perkebunan, peternakan, serta perdagangan rakyat yang berpusat di kawasan Pasar Cinangsi. Berdasarkan publikasi resmi BPS Kabupaten Cilacap (Kecamatan Gandrungmangu Dalam Angka 2025), penduduk Desa Cinangsi berjumlah 7.254 jiwa (3.679 laki-laki dan 3.575 perempuan), dengan 4.955 jiwa (68,31%) berada pada kelompok usia produktif 15–64 tahun. Di bidang pendidikan, warga dilayani oleh SDN Cinangsi 01 (Jl. H. Ibrahim, Cinangsi Timur), SDN Cinangsi 02 (Dusun Darmajaya), SDN Cinangsi 03 (Jl. Desa Cinangsi), MI Islamiyah Cinangsi (Jl. H. Ibrahim No. 3 RT 02 RW 02), MTs Assalam Gandrungmangu (Jl. Masjid Baitussalam No. 01), TK Handayani, serta PAUD/RA dan TPQ.`,
  amanatNilaiLuhur:
    'Membangun Desa Cinangsi berpijak pada semangat gotong royong, menjaga kerukunan lintas dusun dan generasi, serta menghadirkan tata kelola pemerintahan yang transparan dan melayani demi kemakmuran seluruh warga.',
  catatanVerifikasiSejarah:
    'Data wilayah (7,17 km²), administrasi (7 RW / 43 RT, Kode Kemendagri 33.01.10.2005), kependudukan (7.254 jiwa), dan satuan pendidikan telah diverifikasi terhadap BPS Kabupaten Cilacap (Kecamatan Gandrungmangu Dalam Angka 2025, Vol. 36) serta Kemendikdasmen. Rincian silsilah tokoh pendiri (ki buyut) dan daftar Kepala Desa terdahulu dapat dilengkapi langsung sesuai arsip resmi Pemerintah Desa Cinangsi.',
  potensiPertanian:
    'Dengan luas wilayah 7,17 km² (717 Ha), sektor pertanian pangan (padi sawah, palawija, hortikultura, dan tanaman biofarmaka) menjadi penopang utama ekonomi warga Desa Cinangsi.',
  potensiUmkm:
    'Keberadaan Pasar Cinangsi serta usaha mikro, perdagangan, dan jasa rumah tangga di 7 RW / 43 RT menjadi penggerak perputaran ekonomi lokal, diperkuat sinergi BUMDes & BUMDesma Mandiri Gandrungmangu.',
  sektorPeternakan:
    'Pengembangan peternakan rakyat (unggas, kambing, sapi) dan budidaya perikanan air tawar untuk diversifikasi pendapatan dan pemenuhan protein warga Desa Cinangsi.',
};

export interface SyncBpsResult {
  profilUpdated: boolean;
  statistikUpdated: boolean;
  sosialUpdated: boolean;
  pelayananContentUpdated: boolean;
  pelayananDocAdded: boolean;
  jalanKabupatenSynced: number;
  jalanDesaSynced: number;
}

/**
 * Menyelaraskan 3 ruas Jalan Kabupaten & 22 ruas Jalan Desa khusus Desa Cinangsi
 * dari portal resmi SOLID Kecamatan Gandrungmangu (solid.gandrungmangu.id) ke Firestore.
 * Menggunakan ID deterministik (solid-kab-*, solid-desa-*) sehingga aman diklik ulang tanpa duplikasi.
 */
export async function syncSolidRoadsToFirestore(firestore: Firestore): Promise<{
  jalanKabupatenSynced: number;
  jalanDesaSynced: number;
}> {
  const batch = writeBatch(firestore);

  for (const item of SOLID_JALAN_KABUPATEN_CINANGSI) {
    const docId = item.id || `solid-kab-${item.noRuas}`;
    batch.set(
      doc(firestore, 'jalanKabupaten', docId),
      {
        ...item,
        id: docId,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  for (const item of SOLID_JALAN_DESA_CINANGSI) {
    const docId = item.id || `solid-desa-${item.noUrut}`;
    batch.set(
      doc(firestore, 'jalanDesa', docId),
      {
        ...item,
        id: docId,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  await batch.commit();
  return {
    jalanKabupatenSynced: SOLID_JALAN_KABUPATEN_CINANGSI.length,
    jalanDesaSynced: SOLID_JALAN_DESA_CINANGSI.length,
  };
}

/**
 * Menyelaraskan seluruh data Desa Cinangsi dari BPS 2025 ke Firestore secara aman (non-destructive merge):
 * - villageProfile/default (mempertahankan foto/konten yang sudah diisi admin)
 * - villageProfile/statistics (Statistik Kependudukan, Pendidikan, Kesehatan, Ekonomi, Pembangunan, SDGs, Indeks)
 * - statisticsSocial/default (Statistik Sosial / DTSEN jika belum ada)
 * - settings/pelayananDesa (Konten 9 tab Pelayanan Desa jika belum ada)
 * - pelayananDocs (menambahkan publikasi BPS 2025 di Pojok Baca jika belum ada)
 */
export async function syncAllBpsCinangsi2025ToFirestore(
  firestore: Firestore,
  options?: { scope?: 'all' | 'profil' | 'statistik' | 'pelayanan' | 'jalan' }
): Promise<SyncBpsResult> {
  const scope = options?.scope || 'all';
  const result: SyncBpsResult = {
    profilUpdated: false,
    statistikUpdated: false,
    sosialUpdated: false,
    pelayananContentUpdated: false,
    pelayananDocAdded: false,
    jalanKabupatenSynced: 0,
    jalanDesaSynced: 0,
  };

  // 1. Profil Desa (villageProfile/default)
  if (scope === 'all' || scope === 'profil') {
    const profileRef = doc(firestore, 'villageProfile', 'default');
    const snap = await getDoc(profileRef);
    const existing = snap.exists() ? snap.data() : {};

    // Jangan timpa teks sejarah jika admin sudah mengisinya secara manual (non-kosong)
    const payload: Record<string, any> = {
      ...BPS_CINANGSI_2025_PROFILE_PAYLOAD,
      updatedAt: serverTimestamp(),
    };
    if (existing.sejarahAsalUsul && String(existing.sejarahAsalUsul).trim().length > 20) {
      payload.sejarahAsalUsul = existing.sejarahAsalUsul;
    }
    if (existing.sejarahContent && String(existing.sejarahContent).trim().length > 20) {
      payload.sejarahContent = existing.sejarahContent;
    }
    if (existing.amanatNilaiLuhur && String(existing.amanatNilaiLuhur).trim().length > 20) {
      payload.amanatNilaiLuhur = existing.amanatNilaiLuhur;
    }

    await setDoc(profileRef, payload, { merge: true });
    result.profilUpdated = true;
  }

  // 2. Statistik Desa (villageProfile/statistics & statisticsSocial/default)
  if (scope === 'all' || scope === 'statistik') {
    const statsRef = doc(firestore, 'villageProfile', 'statistics');
    await setDoc(
      statsRef,
      {
        ...DEFAULT_VILLAGE_STATISTICS,
        dataSource: 'BPS Kabupaten Cilacap — Kecamatan Gandrungmangu Dalam Angka 2025 (Vol. 36, Data 2024)',
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    result.statistikUpdated = true;

    const socialRef = doc(firestore, 'statisticsSocial', 'default');
    const socialSnap = await getDoc(socialRef);
    if (!socialSnap.exists()) {
      await setDoc(
        socialRef,
        {
          ...SEED_STATISTIK_SOSIAL,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      result.sosialUpdated = true;
    }
  }

  // 3. Pelayanan Desa (settings/pelayananDesa & pelayananDocs)
  if (scope === 'all' || scope === 'pelayanan') {
    const pelRef = doc(firestore, PELAYANAN_CONTENT_DOC.collection, PELAYANAN_CONTENT_DOC.id);
    const pelSnap = await getDoc(pelRef);
    if (!pelSnap.exists()) {
      await setDoc(
        pelRef,
        {
          ...DEFAULT_PELAYANAN_CONTENT,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      result.pelayananContentUpdated = true;
    }

    // Tambahkan dokumen referensi BPS 2025 di Pojok Baca jika belum ada
    const docsSnap = await getDocs(collection(firestore, 'pelayananDocs'));
    const alreadyExists = docsSnap.docs.some((d) => {
      const data = d.data();
      return (
        String(data.link || '').includes('kecamatan-gandrungmangu-dalam-angka-2025') ||
        String(data.title || '').toLowerCase().includes('gandrungmangu dalam angka 2025')
      );
    });

    if (!alreadyExists) {
      await addDoc(collection(firestore, 'pelayananDocs'), {
        title: 'Kecamatan Gandrungmangu Dalam Angka 2025 (Data Resmi BPS Desa Cinangsi)',
        category: 'pojok-baca',
        link: '/data/kecamatan-gandrungmangu-dalam-angka-2025.md',
        createdAt: serverTimestamp(),
      });
      result.pelayananDocAdded = true;
    }
  }

  // 4. Jalan Kabupaten (3 ruas) & Jalan Desa (22 ruas) dari SOLID Gandrungmangu
  if (scope === 'all' || scope === 'jalan') {
    const roadRes = await syncSolidRoadsToFirestore(firestore);
    result.jalanKabupatenSynced = roadRes.jalanKabupatenSynced;
    result.jalanDesaSynced = roadRes.jalanDesaSynced;
  }

  return result;
}
