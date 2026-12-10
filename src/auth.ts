import {
  EmailAuthProvider,
  getAuth,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  type Auth,
  type User,
} from 'firebase/auth';
import { getFirebaseApp } from './firebase';

let auth: Auth | null = null;
function getAuthInstance(): Auth {
  if (!auth) auth = getAuth(getFirebaseApp());
  return auth;
}

export function authErrorText(e: unknown): string {
  const code = (e as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau password salah.';
    case 'auth/invalid-email':
      return 'Format email tidak valid.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
    case 'auth/network-request-failed':
      return 'Tidak ada koneksi. Periksa internet lalu coba lagi.';
    case 'auth/weak-password':
      return 'Password terlalu lemah, minimal 6 karakter.';
    case 'auth/requires-recent-login':
      return 'Silakan keluar lalu masuk lagi, kemudian ulangi.';
    case 'auth/user-disabled':
      return 'Akun ini dinonaktifkan.';
    default:
      return code ? `Gagal (${code}).` : 'Terjadi kesalahan. Coba lagi.';
  }
}

/** Calls cb with the signed-in user (or null) now and on every change. Returns an unsubscribe function. */
export function watchUser(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(getAuthInstance(), cb);
}

export async function signIn(email: string, pw: string): Promise<void> {
  await signInWithEmailAndPassword(getAuthInstance(), email.trim(), pw);
}

export async function logOut(): Promise<void> {
  await signOut(getAuthInstance());
}

export async function sendResetLink(email: string): Promise<void> {
  await sendPasswordResetEmail(getAuthInstance(), email.trim());
}

/** Changes the signed-in admin's own password; asks for the current one first. */
export async function changeOwnPw(current: string, next: string): Promise<void> {
  const user = getAuthInstance().currentUser;
  if (!user || !user.email) throw new Error('Tidak ada akun yang masuk.');
  try {
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, current));
    await updatePassword(user, next);
  } catch (e) {
    throw new Error(authErrorText(e));
  }
}
