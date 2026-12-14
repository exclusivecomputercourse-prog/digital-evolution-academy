import {
  GoogleAuthProvider,
  User,
  createUserWithEmailAndPassword,
  getAuth,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { TEST_ACCOUNT } from '../data/mockData';
import {
  AuthUser,
  LabBatchSelection,
  StudentRecord,
  UserRole,
} from '../types/lms';
import { getFirebaseApp } from './firebaseClient';

function formatAuthErrorIndonesian(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: string }).code)
      : '';

  if (code === 'auth/popup-closed-by-user') {
    return 'Jendela login Google ditutup sebelum selesai. Silakan coba lagi.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Popup Google diblokir browser. Izinkan pop-up untuk situs ini atau gunakan Verifikasi Email & Sandi.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Domain ini belum diotorisasi di Firebase Authentication.';
  }
  if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
    return 'Kata sandi salah. Jika lupa kata sandi, klik "Kirim Reset Sandi ke Email".';
  }
  if (code === 'auth/weak-password') {
    return 'Kata sandi minimal 6 karakter.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Terlalu banyak percobaan login/kirim email. Tunggu beberapa menit lalu coba lagi.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Koneksi internet terputus saat menghubungi server verifikasi Google/Firebase.';
  }
  return err instanceof Error
    ? err.message
    : 'Terjadi kendala saat memverifikasi akun email Anda.';
}

export async function signInWithRealGoogleAccount(params: {
  students: StudentRecord[];
  selectedBatch: LabBatchSelection;
}): Promise<{ user: AuthUser }> {
  const auth = getAuth(getFirebaseApp());
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  let firebaseUser: User;
  try {
    const credential = await signInWithPopup(auth, provider);
    firebaseUser = credential.user;
  } catch (err) {
    throw new Error(formatAuthErrorIndonesian(err));
  }

  const verifiedEmail = (firebaseUser.email ?? '').trim().toLowerCase();
  if (!verifiedEmail) {
    await signOut(auth).catch(() => undefined);
    throw new Error('Akun Google ini tidak memiliki alamat email terverifikasi.');
  }

  const matched = params.students.find(
    (s) => s.email.trim().toLowerCase() === verifiedEmail
  );

  if (!matched) {
    await signOut(auth).catch(() => undefined);
    throw new Error(
      `Email Google "${verifiedEmail}" belum terdaftar sebagai Siswa Aktif. Jika belum pernah mendaftar, silakan isi tab Pendaftar terlebih dahulu.`
    );
  }

  return {
    user: {
      id: matched.id,
      name: matched.name,
      email: matched.email,
      role: 'student',
      batch: matched.batch,
      authProvider: 'google',
      studentRecordId: matched.id,
      canUseMentorTools: false,
    },
  };
}

export async function signInOrSendRealEmailVerification(params: {
  email: string;
  password: string;
  students: StudentRecord[];
}): Promise<
  | { status: 'authenticated'; user: AuthUser }
  | { status: 'verification-sent'; sentTo: string; studentName: string }
> {
  const normalizedEmail = params.email.trim().toLowerCase();
  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error('Masukkan alamat email siswa yang valid.');
  }
  if (params.password.length < 6) {
    throw new Error('Kata sandi minimal 6 karakter.');
  }

  const matched = params.students.find(
    (s) => s.email.trim().toLowerCase() === normalizedEmail
  );
  if (!matched) {
    throw new Error(
      `Email "${normalizedEmail}" belum terdaftar dalam Whitelist Siswa Aktif. Silakan daftar di tab Pendaftar terlebih dahulu.`
    );
  }

  const auth = getAuth(getFirebaseApp());
  let firebaseUser: User;

  try {
    const cred = await signInWithEmailAndPassword(
      auth,
      normalizedEmail,
      params.password
    );
    firebaseUser = cred.user;
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: string }).code)
        : '';

    if (code === 'auth/user-not-found' || code === 'auth/invalid-credential') {
      try {
        const created = await createUserWithEmailAndPassword(
          auth,
          normalizedEmail,
          params.password
        );
        firebaseUser = created.user;
        await sendEmailVerification(firebaseUser);
        return {
          status: 'verification-sent',
          sentTo: normalizedEmail,
          studentName: matched.name,
        };
      } catch (createErr) {
        const createCode =
          typeof createErr === 'object' && createErr !== null && 'code' in createErr
            ? String((createErr as { code?: string }).code)
            : '';
        if (createCode === 'auth/email-already-in-use') {
          throw new Error(
            'Kata sandi untuk akun email ini tidak sesuai. Klik "Kirim Reset Sandi ke Email" jika lupa.'
          );
        }
        throw new Error(formatAuthErrorIndonesian(createErr));
      }
    }
    throw new Error(formatAuthErrorIndonesian(err));
  }

  await reload(firebaseUser).catch(() => undefined);
  if (!firebaseUser.emailVerified) {
    await sendEmailVerification(firebaseUser).catch(() => undefined);
    return {
      status: 'verification-sent',
      sentTo: normalizedEmail,
      studentName: matched.name,
    };
  }

  return {
    status: 'authenticated',
    user: {
      id: matched.id,
      name: matched.name,
      email: matched.email,
      role: 'student',
      batch: matched.batch,
      authProvider: 'email-code',
      studentRecordId: matched.id,
      canUseMentorTools: false,
    },
  };
}

export async function confirmRealEmailVerification(
  students: StudentRecord[]
): Promise<AuthUser> {
  const auth = getAuth(getFirebaseApp());
  const current = auth.currentUser;
  if (!current || !current.email) {
    throw new Error(
      'Sesi verifikasi tidak ditemukan. Silakan masuk ulang dengan email & sandi Anda.'
    );
  }

  await reload(current);
  if (!current.emailVerified) {
    throw new Error(
      `Email "${current.email}" belum terverifikasi. Buka inbox/spam email Anda dan klik tautan verifikasi dari Firebase terlebih dahulu.`
    );
  }

  const normalized = current.email.trim().toLowerCase();
  const matched = students.find(
    (s) => s.email.trim().toLowerCase() === normalized
  );
  if (!matched) {
    throw new Error('Data siswa aktif untuk email ini belum ditemukan.');
  }

  return {
    id: matched.id,
    name: matched.name,
    email: matched.email,
    role: 'student',
    batch: matched.batch,
    authProvider: 'email-code',
    studentRecordId: matched.id,
    canUseMentorTools: false,
  };
}

export async function resendRealEmailVerification(): Promise<string> {
  const auth = getAuth(getFirebaseApp());
  const current = auth.currentUser;
  if (!current || !current.email) {
    throw new Error('Silakan isi email dan sandi terlebih dahulu.');
  }
  try {
    await sendEmailVerification(current);
    return current.email;
  } catch (err) {
    throw new Error(formatAuthErrorIndonesian(err));
  }
}

export async function sendRealPasswordResetEmail(email: string): Promise<string> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new Error('Masukkan alamat email terlebih dahulu untuk reset sandi.');
  }
  const auth = getAuth(getFirebaseApp());
  try {
    await sendPasswordResetEmail(auth, normalized);
    return normalized;
  } catch (err) {
    throw new Error(formatAuthErrorIndonesian(err));
  }
}

export async function signInMentorOrTesterAccount(params: {
  batch: LabBatchSelection;
  role: UserRole;
}): Promise<{ user: AuthUser }> {
  const isTester = params.batch === 'test' || params.batch === 10;
  return {
    user: {
      id: isTester ? 'test-exclusive-account' : 'mentor-01',
      name: TEST_ACCOUNT.name,
      email: TEST_ACCOUNT.email,
      role: params.role,
      batch: params.batch === 'test' ? 10 : params.batch,
      authProvider: 'google',
      canUseMentorTools: true,
    },
  };
}

export async function signOutAuth(): Promise<void> {
  try {
    const auth = getAuth(getFirebaseApp());
    await signOut(auth);
  } catch {
    // Ignore Firebase sign-out errors if auth was not active
  }
}
