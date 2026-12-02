'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  memoryLocalCache,
  persistentLocalCache,
  persistentMultipleTabManager,
  persistentSingleTabManager,
  Firestore,
} from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

let firestoreInstance: Firestore | null = null;

/**
 * Pastikan localStorage memiliki ruang kosong yang cukup sebelum Firestore
 * mengaktifkan persistentMultipleTabManager (WebStorageSharedClientState).
 * Jika localStorage penuh (QuotaExceededError), Firestore v11 melempar
 * INTERNAL ASSERTION FAILED (ID: b815).
 */
function ensureLocalStorageHeadroomForFirestore(): boolean {
  if (typeof window === 'undefined') return false;
  const TEST_KEY = '__fs_quota_probe__';
  const probePayload = 'x'.repeat(64 * 1024); // 64 KB headroom minimum

  const canWrite = () => {
    try {
      window.localStorage.setItem(TEST_KEY, probePayload);
      window.localStorage.removeItem(TEST_KEY);
      return true;
    } catch {
      try {
        window.localStorage.removeItem(TEST_KEY);
      } catch {
        // ignore
      }
      return false;
    }
  };

  try {
    // 1. Selalu bersihkan cache penduduk lama `res_lcache_*` yang tak terbatas di localStorage
    //    (data sudah dicache oleh IndexedDB Firestore + in-memory + sessionStorage).
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith('res_lcache_')) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => {
      try {
        window.localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });

    if (canWrite()) return true;

    // 2. Jika masih penuh, bersihkan cache KK besar di localStorage
    ['cinangsi_families_master_v1', 'cinangsi_families_timestamp_v1'].forEach((k) => {
      try {
        window.localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });

    if (canWrite()) return true;

    // 3. Upaya terakhir: bersihkan entry stale firestore_* yang menumpuk dari sesi lama
    const staleFsKeys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith('firestore_')) {
        staleFsKeys.push(k);
      }
    }
    staleFsKeys.forEach((k) => {
      try {
        window.localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });

    return canWrite();
  } catch {
    return false;
  }
}

// Filter log noise internal Firebase Firestore saat persaingan lease multi-tab di IndexedDB.
// Pesan 'Failed to obtain primary lease' terjadi saat tab sekunder tidak menjadi primary tab
// untuk action background maintenance ('Backfill Indexes'). Ini bukan error fatal.
if (typeof window !== 'undefined' && !(window as any).__firestoreLeaseFilterInstalled) {
  (window as any).__firestoreLeaseFilterInstalled = true;
  const originalConsoleError = console.error.bind(console);
  console.error = (...args: any[]) => {
    const isLeaseError = args.some(
      (arg) =>
        typeof arg === 'string' &&
        arg.includes('Failed to obtain primary lease'),
    );
    if (isLeaseError) {
      console.debug(...args);
      return;
    }
    originalConsoleError(...args);
  };
}

// IMPORTANT: This function has been simplified for robust client-side initialization.
export function initializeFirebase() {
  // Check if Firebase has already been initialized to prevent re-initialization.
  const firebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();

  // Initialize Analytics only on the client side
  if (typeof window !== 'undefined') {
    isSupported().then((supported) => {
      if (supported) {
        getAnalytics(firebaseApp);
      }
    });
  }

  return getSdks(firebaseApp);
}

export function getSdks(firebaseApp: FirebaseApp) {
  if (!firestoreInstance) {
    if (typeof window !== 'undefined') {
      const hasStorageHeadroom = ensureLocalStorageHeadroomForFirestore();
      try {
        // Aktifkan Persistent IndexedDB Cache agar dokumen yang sudah di-load
        // tidak menyedot kuota Read Firestore saat halaman di-refresh.
        // Gunakan multi-tab manager hanya jika localStorage memiliki ruang aman;
        // jika tidak, fallback ke single-tab manager agar tidak terjadi QuotaExceededError (ID: b815).
        firestoreInstance = initializeFirestore(firebaseApp, {
          localCache: persistentLocalCache({
            tabManager: hasStorageHeadroom
              ? persistentMultipleTabManager()
              : persistentSingleTabManager({ forceOwnership: false }),
          }),
        });
      } catch {
        try {
          firestoreInstance = initializeFirestore(firebaseApp, {
            localCache: memoryLocalCache(),
          });
        } catch {
          firestoreInstance = getFirestore(firebaseApp);
        }
      }
    } else {
      firestoreInstance = getFirestore(firebaseApp);
    }
  }

  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore: firestoreInstance,
  };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
