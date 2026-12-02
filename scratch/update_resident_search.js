const fs = require('fs');

function updateAdminResidentList() {
  const file = 'src/app/admin/penduduk/_components/resident-list.tsx';
  let content = fs.readFileSync(file, 'utf8');

  const oldSearch = content.slice(
    content.indexOf('  const handleSearch = async (e?: React.FormEvent) => {'),
    content.indexOf('  const handleDelete = async (id: string) => {')
  );

  const newSearch = `  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!firestore) return;

    const term = searchTerm.trim();
    if (!term) return;

    setIsSearching(true);
    setHasSearched(true);

    try {
      const residentsCol = collection(firestore, 'residents');
      const cleanDigits = term.replace(/\\D/g, '');
      const resultsMap = new Map<string, Resident>();

      // 1. Jika input berupa angka (misal 16 digit Nomor KK atau NIK, atau digit KK/NIK)
      if (cleanDigits.length >= 8) {
        const qKk1 = query(residentsCol, where('noKk', '==', cleanDigits), limit(50));
        const qKk2 = query(residentsCol, where('no_kk', '==', cleanDigits), limit(50));
        const qKk3 = query(residentsCol, where('kkNumber', '==', cleanDigits), limit(50));

        const promises: Promise<any>[] = [
          getDocs(qKk1),
          getDocs(qKk2),
          getDocs(qKk3),
        ];

        if (cleanDigits.length === 16) {
          promises.push(getDoc(doc(firestore, 'residents', cleanDigits)));
          const qNik = query(residentsCol, where('nik', '==', cleanDigits), limit(5));
          promises.push(getDocs(qNik));
        }

        const responses = await Promise.all(promises);

        // Kk1, Kk2, Kk3 results (seluruh anggota keluarga dengan Nomor KK tersebut)
        for (let i = 0; i < 3; i++) {
          const snap = responses[i];
          if (snap && !snap.empty) {
            snap.forEach((d: any) => {
              resultsMap.set(d.id, { id: d.id, ...d.data() } as Resident);
            });
          }
        }

        // Direct Doc / NIK results
        if (cleanDigits.length === 16) {
          const directSnap = responses[3];
          if (directSnap && directSnap.exists()) {
            resultsMap.set(directSnap.id, { id: directSnap.id, ...directSnap.data() } as Resident);
          }
          const nikSnap = responses[4];
          if (nikSnap && !nikSnap.empty) {
            nikSnap.forEach((d: any) => {
              resultsMap.set(d.id, { id: d.id, ...d.data() } as Resident);
            });
          }
        }

        if (resultsMap.size > 0) {
          setResidents(Array.from(resultsMap.values()));
          setIsSearching(false);
          return;
        }
      }

      // 2. Jika tidak ada hasil dari angka atau jika pencarian berdasarkan Nama:
      const nameTerm = term.toUpperCase();
      const qName = query(
        residentsCol,
        where('fullName', '>=', nameTerm),
        where('fullName', '<=', nameTerm + '\\uf8ff'),
        limit(30)
      );

      const querySnapshot = await getDocs(qName);
      querySnapshot.forEach((doc) => {
        resultsMap.set(doc.id, { id: doc.id, ...doc.data() } as Resident);
      });

      const results = Array.from(resultsMap.values());
      setResidents(results);

      if (results.length === 0) {
        toast({
          title: "Tidak Ditemukan",
          description: \`Data "\${term}" tidak ada di database.\`,
        });
      }
    } catch (error: any) {
      console.error("Search error:", error);
      toast({
        variant: "destructive",
        title: "Gagal Mencari",
        description: "Terjadi kesalahan kuota atau jaringan."
      });
    } finally {
      setIsSearching(false);
    }
  };\n\n`;

  content = content.replace(oldSearch, newSearch);
  content = content.replace('placeholder="Ketik NIK 16 digit atau Nama Warga..."', 'placeholder="Ketik NIK, Nomor KK (16 digit), atau Nama Warga..."');
  content = content.replace('Ketik NIK 16 digit atau nama depan warga', 'Ketik NIK, Nomor KK 16 digit, atau nama warga');

  fs.writeFileSync(file, content, 'utf8');
  console.log('Successfully updated resident-list.tsx');
}

function updateManajemenResidentList() {
  const file = 'src/app/manajemen/penduduk/_components/resident-list.tsx';
  let content = fs.readFileSync(file, 'utf8');

  const oldSearch = content.slice(
    content.indexOf('  const handleSearch = async (e?: React.FormEvent) => {'),
    content.indexOf('  const handleDelete = async (id: string) => {')
  );

  const newSearch = `  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!firestore) return;

    const term = searchTerm.trim();
    if (!term) return;

    setIsSearching(true);
    setHasSearched(true);

    try {
      const residentsCol = collection(firestore, 'residents');
      const cleanDigits = term.replace(/\\D/g, '');
      const resultsMap = new Map<string, Resident>();

      if (cleanDigits.length >= 8) {
        const qKk1 = query(residentsCol, where('noKk', '==', cleanDigits), limit(50));
        const qKk2 = query(residentsCol, where('no_kk', '==', cleanDigits), limit(50));
        const qKk3 = query(residentsCol, where('kkNumber', '==', cleanDigits), limit(50));

        const promises: Promise<any>[] = [
          getDocs(qKk1),
          getDocs(qKk2),
          getDocs(qKk3),
        ];

        if (cleanDigits.length === 16) {
          promises.push(getDoc(doc(firestore, 'residents', cleanDigits)));
          const qNik = query(residentsCol, where('nik', '==', cleanDigits), limit(5));
          promises.push(getDocs(qNik));
        }

        const responses = await Promise.all(promises);

        for (let i = 0; i < 3; i++) {
          const snap = responses[i];
          if (snap && !snap.empty) {
            snap.forEach((d: any) => {
              resultsMap.set(d.id, { id: d.id, ...d.data() } as Resident);
            });
          }
        }

        if (cleanDigits.length === 16) {
          const directSnap = responses[3];
          if (directSnap && directSnap.exists()) {
            resultsMap.set(directSnap.id, { id: directSnap.id, ...directSnap.data() } as Resident);
          }
          const nikSnap = responses[4];
          if (nikSnap && !nikSnap.empty) {
            nikSnap.forEach((d: any) => {
              resultsMap.set(d.id, { id: d.id, ...d.data() } as Resident);
            });
          }
        }

        if (resultsMap.size > 0) {
          setResidents(Array.from(resultsMap.values()));
          setIsSearching(false);
          return;
        }
      }

      const nameTerm = term.toUpperCase();
      const qName = query(
        residentsCol,
        where('fullName', '>=', nameTerm),
        where('fullName', '<=', nameTerm + '\\uf8ff'),
        limit(30)
      );

      const querySnapshot = await getDocs(qName);
      querySnapshot.forEach((doc) => {
        resultsMap.set(doc.id, { id: doc.id, ...doc.data() } as Resident);
      });

      const results = Array.from(resultsMap.values());
      setResidents(results);

      if (results.length === 0) {
        toast({
          title: "Tidak Ditemukan",
          description: \`Data "\${term}" tidak ada di database.\`,
        });
      }
    } catch (error: any) {
      console.error("Search error:", error);
      toast({
        variant: "destructive",
        title: "Gagal Mencari",
        description: "Terjadi kesalahan kuota atau jaringan."
      });
    } finally {
      setIsSearching(false);
    }
  };\n\n`;

  content = content.replace(oldSearch, newSearch);
  content = content.replace('placeholder="Masukkan NIK 16 Digit atau Nama Depan..."', 'placeholder="Masukkan NIK, Nomor KK (16 Digit), atau Nama Depan..."');

  fs.writeFileSync(file, content, 'utf8');
  console.log('Successfully updated manajemen resident-list.tsx');
}

updateAdminResidentList();
updateManajemenResidentList();

