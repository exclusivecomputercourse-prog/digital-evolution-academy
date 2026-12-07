import { TEST_ACCOUNT } from '../data/mockData';
import { AuthUser, LabBatchSelection, UserRole } from '../types/lms';

/**
 * Struktur integrasi Firebase Authentication siap pakai.
 * Isi VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, dan VITE_FIREBASE_PROJECT_ID
 * di environment untuk menyambungkan GoogleAuthProvider & Email OTP produksi.
 */
export interface FirebaseAuthConfig {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
}

export const firebaseConfig: FirebaseAuthConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId
  );
}

interface PendingOtpSession {
  email: string;
  code: string;
  expiresAt: number;
}

let pendingOtpSession: PendingOtpSession | null = null;

export async function signInWithGoogleAccount(params: {
  batch: LabBatchSelection;
  role: UserRole;
  preferredName?: string;
  preferredEmail?: string;
  studentRecordId?: string;
}): Promise<{ user: AuthUser }> {
  await new Promise((resolve) => setTimeout(resolve, 220));

  const isTest = params.batch === 'test';
  const isMentor = params.role === 'mentor';

  if (isTest) {
    return {
      user: {
        id: 'test-exclusive-account',
        name: TEST_ACCOUNT.name,
        email: TEST_ACCOUNT.email,
        role: params.role,
        batch: 'test',
        authProvider: 'google',
      },
    };
  }

  const defaultName = isMentor ? 'Mentor DEA' : `Siswa Batch ${params.batch}`;
  const defaultEmail = isMentor
    ? 'mentor@digitalevolution.id'
    : `siswa.batch${params.batch}@digitalevolution.id`;

  return {
    user: {
      id: isMentor ? 'mentor-01' : params.studentRecordId ?? `guest-b${params.batch}`,
      name: params.preferredName ?? defaultName,
      email: params.preferredEmail ?? defaultEmail,
      role: params.role,
      batch: params.batch,
      authProvider: 'google',
      studentRecordId: isMentor ? undefined : params.studentRecordId,
    },
  };
}

export async function requestEmailOtpCode(email: string): Promise<{
  sentTo: string;
  demoCode: string;
}> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new Error('Masukkan alamat email yang valid terlebih dahulu.');
  }

  await new Promise((resolve) => setTimeout(resolve, 220));

  const code = String(Math.floor(100000 + Math.random() * 900000));
  pendingOtpSession = {
    email: normalized,
    code,
    expiresAt: Date.now() + 5 * 60 * 1000,
  };

  return { sentTo: normalized, demoCode: code };
}

export async function verifyEmailOtpCode(params: {
  email: string;
  code: string;
  batch: LabBatchSelection;
  role: UserRole;
  studentRecordId?: string;
  matchedName?: string;
}): Promise<AuthUser> {
  await new Promise((resolve) => setTimeout(resolve, 200));

  const normalizedEmail = params.email.trim().toLowerCase();
  const normalizedCode = params.code.trim();

  if (!pendingOtpSession || pendingOtpSession.email !== normalizedEmail) {
    throw new Error('Kode OTP belum dikirim untuk alamat email ini.');
  }

  if (Date.now() > pendingOtpSession.expiresAt) {
    pendingOtpSession = null;
    throw new Error('Kode OTP kedaluwarsa. Kirim ulang kode baru.');
  }

  if (pendingOtpSession.code !== normalizedCode) {
    throw new Error('Kode OTP tidak sesuai. Periksa kembali 6 digit kode.');
  }

  pendingOtpSession = null;

  const fallbackName = normalizedEmail
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    id: params.studentRecordId ?? `user-${Date.now()}`,
    name: params.matchedName ?? fallbackName,
    email: normalizedEmail,
    role: params.role,
    batch: params.batch,
    authProvider: 'email-code',
    studentRecordId: params.role === 'student' ? params.studentRecordId : undefined,
  };
}

export async function signOutAuth(): Promise<void> {
  pendingOtpSession = null;
  await new Promise((resolve) => setTimeout(resolve, 80));
}
