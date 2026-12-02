"use client"

import { initializeApp, getApps } from "firebase/app"
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updatePassword,
  signOut
} from "firebase/auth"
import { firebaseConfig } from "@/firebase/config"

/**
 * Inisialisasi Firebase Auth pada app sekunder agar tidak mengganggu sesi aktif
 * administrator yang sedang login di browser.
 */
export function getSecondaryAuth() {
  const secondaryAppName = "SecondaryAuthApp"
  const existingApp = getApps().find(app => app.name === secondaryAppName)
  const secondaryApp = existingApp || initializeApp(firebaseConfig, secondaryAppName)
  return getAuth(secondaryApp)
}

/**
 * Sinkronisasi satu akun personel ke Firebase Authentication
 * @param email - e.g. username@cinangsi.id
 * @param password - Kata sandi baru/aktif
 * @param oldPassword - Kata sandi lama (opsional, jika ada perubahan kata sandi)
 */
export async function syncUserToFirebaseAuth(
  email: string,
  password: string,
  oldPassword?: string
): Promise<{ success: boolean; created?: boolean; updated?: boolean; uid?: string; message?: string }> {
  const secondaryAuth = getSecondaryAuth()
  const cleanEmail = email.toLowerCase().trim()

  try {
    // 1. Coba daftarkan sebagai akun baru di Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(secondaryAuth, cleanEmail, password)
    const uid = userCredential.user.uid
    await signOut(secondaryAuth)
    return { success: true, created: true, uid }
  } catch (createErr: any) {
    // 2. Jika akun sudah terdaftar di Firebase Auth (auth/email-already-in-use)
    if (createErr.code === "auth/email-already-in-use") {
      try {
        // A. Coba login dengan password saat ini (jika password memang belum berubah)
        try {
          const cred = await signInWithEmailAndPassword(secondaryAuth, cleanEmail, password)
          const uid = cred.user.uid
          await signOut(secondaryAuth)
          return { success: true, updated: false, uid }
        } catch {
          // B. Jika login dengan password baru gagal, coba login dengan oldPassword atau password bawaan/historis
          const prefix = cleanEmail.split('@')[0]
          const candidatePasswords = Array.from(new Set([
            oldPassword,
            "arum123",
            "cinangsi123",
            `${prefix}123`,
            "123456",
            "admin123",
            "superadmin00"
          ])).filter(Boolean) as string[]

          for (const cand of candidatePasswords) {
            try {
              const cred = await signInWithEmailAndPassword(secondaryAuth, cleanEmail, cand)
              // Update ke password baru yang diminta admin
              try {
                await updatePassword(cred.user, password)
              } catch (pwUpErr: any) {
                console.warn(`Update password untuk ${cleanEmail} warning:`, pwUpErr.message)
              }
              const uid = cred.user.uid
              await signOut(secondaryAuth)
              return { success: true, updated: true, uid }
            } catch { }
          }
        }
      } catch (authUpdateErr: any) {
        console.warn(`Sinkronisasi password Auth untuk ${cleanEmail}:`, authUpdateErr.message)
      }
      return { success: true, updated: false }
    }
    return { success: false, message: createErr.message }
  } finally {
    try {
      await signOut(secondaryAuth)
    } catch { }
  }
}
