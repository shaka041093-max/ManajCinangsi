const { initializeApp } = require('firebase/app');
const { getFirestore, doc, getDoc } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyAZ-zXMbwRSTK8ICMRZBAjTbjIBzWejsWs",
  authDomain: "manajcinangsi.firebaseapp.com",
  projectId: "manajcinangsi",
  storageBucket: "manajcinangsi.firebasestorage.app",
  messagingSenderId: "292478562888",
  appId: "1:292478562888:web:b2f938094f65aee3ff1e7d",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

getDoc(doc(db, 'counters', 'visitors'))
  .then(s => {
    console.log('Doc exists?', s.exists(), 'data:', s.data());
    process.exit(0);
  })
  .catch(e => {
    console.error('Error fetching doc:', e.message);
    process.exit(1);
  });
