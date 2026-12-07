import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, FlaskConical, KeyRound, Mail, X } from 'lucide-react';
import { BATCH_LIST, BATCH_TIME_MAP, TEST_ACCOUNT } from '../data/mockData';
import {
  requestEmailOtpCode,
  signInWithGoogleAccount,
  verifyEmailOtpCode,
} from '../services/firebaseAuth';
import {
  AuthUser,
  LabBatchSelection,
  StudentRecord,
  UserRole,
} from '../types/lms';

interface LoginViewProps {
  students: StudentRecord[];
  onAuthenticated: (user: AuthUser) => void;
}

const GoogleIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.57.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"
    />
    <path
      fill="#EA4335"
      d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z"
    />
  </svg>
);

export const LoginView: React.FC<LoginViewProps> = ({
  students,
  onAuthenticated,
}) => {
  const [role, setRole] = useState<UserRole>('student');
  const [selectedBatch, setSelectedBatch] = useState<LabBatchSelection | null>(
    1
  );

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Google Account Email Picker Modal (for Student Sign-In before OTP)
  const [googlePromptOpen, setGooglePromptOpen] = useState(false);
  const [googleEmailInput, setGoogleEmailInput] = useState('');
  const [googlePromptError, setGooglePromptError] = useState<string | null>(null);

  // OTP Pop-up state triggered after Google Account selection
  const [pendingUser, setPendingUser] = useState<AuthUser | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  const batchStudents = useMemo(() => {
    if (!selectedBatch || selectedBatch === 'test') return [];
    return students.filter((s) => s.batch === selectedBatch);
  }, [students, selectedBatch]);

  const startSignInWithEmail = async (params: {
    email?: string;
    name?: string;
    studentRecordId?: string;
  }) => {
    if (!selectedBatch) return;

    setErrorMessage(null);
    setOtpError(null);
    setGooglePromptError(null);
    setIsLoading(true);
    try {
      const result = await signInWithGoogleAccount({
        batch: selectedBatch,
        role,
        preferredName: params.name,
        preferredEmail: params.email,
        studentRecordId: params.studentRecordId,
      });

      const otpRes = await requestEmailOtpCode(result.user.email);
      setGooglePromptOpen(false);
      setPendingUser(result.user);
      setDemoOtp(otpRes.demoCode);
      setOtpInput('');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Gagal masuk dengan akun Google.';
      if (googlePromptOpen) {
        setGooglePromptError(msg);
      } else {
        setErrorMessage(msg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignInClick = async () => {
    if (!selectedBatch) {
      setErrorMessage('Pilih Batch terlebih dahulu.');
      return;
    }

    setErrorMessage(null);

    if (role === 'student' && selectedBatch !== 'test') {
      setGooglePromptError(null);
      setGoogleEmailInput('');
      setGooglePromptOpen(true);
      return;
    }

    await startSignInWithEmail({});
  };

  const handleGoogleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = googleEmailInput.trim().toLowerCase();
    if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setGooglePromptError(
        'Masukkan alamat email Google yang valid (contoh: nama.siswa@gmail.com).'
      );
      return;
    }

    const matched = students.find(
      (s) => s.email.toLowerCase() === normalized
    );
    const derivedName = normalized
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .toUpperCase();

    await startSignInWithEmail({
      email: normalized,
      name: matched?.name ?? derivedName,
      studentRecordId: matched?.id,
    });
  };

  const handlePickExistingStudent = async (stu: StudentRecord) => {
    await startSignInWithEmail({
      email: stu.email,
      name: stu.name,
      studentRecordId: stu.id,
    });
  };

  const handleResendOtp = async () => {
    if (!pendingUser) return;
    setOtpError(null);
    try {
      const otpRes = await requestEmailOtpCode(pendingUser.email);
      setDemoOtp(otpRes.demoCode);
      setOtpInput('');
    } catch (err) {
      setOtpError(
        err instanceof Error ? err.message : 'Gagal mengirim ulang kode OTP.'
      );
    }
  };

  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingUser || !selectedBatch) return;

    setOtpError(null);
    setIsVerifyingOtp(true);
    try {
      await verifyEmailOtpCode({
        email: pendingUser.email,
        code: otpInput,
        batch: selectedBatch,
        role: pendingUser.role,
        studentRecordId: pendingUser.studentRecordId,
        matchedName: pendingUser.name,
      });
      const verifiedUser = pendingUser;
      setPendingUser(null);
      setDemoOtp(null);
      setOtpInput('');
      onAuthenticated(verifiedUser);
    } catch (err) {
      setOtpError(
        err instanceof Error ? err.message : 'Kode OTP tidak sesuai.'
      );
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleCloseOtpModal = () => {
    setPendingUser(null);
    setDemoOtp(null);
    setOtpInput('');
    setOtpError(null);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 flex items-center justify-center">
      <div className="w-full max-w-[500px] bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-7 sm:p-10">
        {/* Simple Heading */}
        <div className="mb-7">
          <h1 className="text-2xl font-bold tracking-tight text-[#1E293B] dark:text-white">
            Masuk Lab Praktik
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-neutral-400">
            Pilih batch, lalu masuk dengan akun Google.
          </p>
        </div>

        {/* Role Toggle */}
        <div className="mb-6">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06]">
            <button
              type="button"
              onClick={() => {
                setRole('student');
                setErrorMessage(null);
              }}
              className={`h-10 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                role === 'student'
                  ? 'bg-white dark:bg-[#28292B] text-[#1E293B] dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
              }`}
            >
              Mode Siswa
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('mentor');
                setErrorMessage(null);
              }}
              className={`h-10 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                role === 'mentor'
                  ? 'bg-white dark:bg-[#28292B] text-[#1E293B] dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
              }`}
            >
              Mode Mentor
            </button>
          </div>
        </div>

        {/* Batch Selector (1–10 + Test) */}
        <div className="mb-7 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
              Pilih Batch (1–10) <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-neutral-400">
              {selectedBatch ? BATCH_TIME_MAP[selectedBatch] : 'Wajib dipilih'}
            </span>
          </div>

          <div
            className="grid grid-cols-3 sm:grid-cols-5 gap-2"
            role="radiogroup"
            aria-label="Pilih Batch"
          >
            {BATCH_LIST.map((batchNum) => {
              const active = selectedBatch === batchNum;
              return (
                <button
                  key={batchNum}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setSelectedBatch(batchNum);
                    setErrorMessage(null);
                  }}
                  className={`h-10 rounded-xl text-xs font-semibold tabular-nums transition-colors border cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                      : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-300 border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  Batch {batchNum}
                </button>
              );
            })}
          </div>

          {/* Dedicated Test Option after Batch 10 for exclusivecomputercourse@gmail.com */}
          <button
            type="button"
            role="radio"
            aria-checked={selectedBatch === 'test'}
            onClick={() => {
              setSelectedBatch('test');
              setErrorMessage(null);
            }}
            className={`w-full h-11 px-4 rounded-xl text-xs font-semibold transition-colors border flex items-center justify-between gap-3 cursor-pointer ${
              selectedBatch === 'test'
                ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-300 border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
            }`}
          >
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <FlaskConical className="w-3.5 h-3.5 shrink-0" />
              <span>Test (Semua Level 1–10)</span>
            </span>
            <span
              className={`font-mono text-[11px] truncate ${
                selectedBatch === 'test'
                  ? 'text-white/90 dark:text-[#131314]/80'
                  : 'text-slate-400 dark:text-neutral-500'
              }`}
            >
              {TEST_ACCOUNT.email}
            </span>
          </button>
        </div>

        <hr className="border-slate-100 dark:border-white/[0.07] mb-7" />

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-200/80 dark:border-red-500/25 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]"
          >
            {errorMessage}
          </div>
        )}

        {/* Primary Google Sign-In Button */}
        <button
          type="button"
          disabled={isLoading}
          onClick={handleGoogleSignInClick}
          className="w-full h-12 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] font-semibold text-sm flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-60"
        >
          <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
            <GoogleIcon />
          </span>
          <span className="whitespace-nowrap">
            {isLoading ? 'Menghubungkan...' : 'Masuk dengan Akun Google'}
          </span>
        </button>
      </div>

      {/* Google Account Sign-In Pop-up (Student selects/enters Google Email before OTP) */}
      {googlePromptOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="google-modal-title"
        >
          <div className="w-full max-w-[440px] bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] p-6 sm:p-7 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 flex items-center justify-center shrink-0">
                  <GoogleIcon />
                </span>
                <div>
                  <h2
                    id="google-modal-title"
                    className="text-base font-bold text-[#1E293B] dark:text-white"
                  >
                    Masuk dengan Akun Google
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-neutral-400">
                    Batch {selectedBatch} · Email digunakan untuk verifikasi OTP &amp; biodata siswa
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setGooglePromptOpen(false)}
                aria-label="Tutup pop-up Google"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {batchStudents.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-neutral-400">
                  Akun Siswa Terdaftar di Batch {selectedBatch}
                </p>
                <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                  {batchStudents.map((stu) => (
                    <button
                      key={stu.id}
                      type="button"
                      disabled={isLoading}
                      onClick={() => handlePickExistingStudent(stu)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08] hover:border-[#C81E1E]/50 dark:hover:border-[#E5B94C]/50 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1E293B] dark:text-white truncate">
                          {stu.name}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 dark:text-neutral-400 truncate">
                          {stu.email}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {googlePromptError && (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-200/80 dark:border-red-500/25 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]"
              >
                {googlePromptError}
              </div>
            )}

            <form onSubmit={handleGoogleEmailSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="google-email-input"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  {batchStudents.length > 0
                    ? 'Atau masukkan Email Google siswa baru'
                    : 'Masukkan Email Akun Google (Gmail)'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="google-email-input"
                    type="email"
                    autoFocus
                    required
                    value={googleEmailInput}
                    onChange={(e) => setGoogleEmailInput(e.target.value)}
                    placeholder="nama.siswa@gmail.com"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <span>
                  {isLoading ? 'Mengirim OTP...' : 'Lanjutkan & Kirim Kode OTP'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Pop-up OTP Verification Modal (appears after Google Sign-In) */}
      {pendingUser && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="otp-modal-title"
        >
          <div className="w-full max-w-[420px] bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] p-6 sm:p-7 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="otp-modal-title"
                  className="text-lg font-bold text-[#1E293B] dark:text-white"
                >
                  Verifikasi Kode OTP
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400">
                  Masukkan 6 digit kode yang dikirim ke{' '}
                  <strong className="font-semibold text-[#1E293B] dark:text-neutral-200">
                    {pendingUser.email}
                  </strong>
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseOtpModal}
                aria-label="Tutup pop-up OTP"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {demoOtp && (
              <div className="flex items-center justify-between text-xs bg-slate-50 dark:bg-[#131314] px-3.5 py-2.5 rounded-xl border border-slate-200/70 dark:border-white/[0.06]">
                <span className="text-slate-500 dark:text-neutral-400">
                  Kode OTP simulasi:
                </span>
                <button
                  type="button"
                  onClick={() => setOtpInput(demoOtp)}
                  className="font-mono font-semibold tabular-nums text-[#B45309] dark:text-[#E5B94C] hover:underline cursor-pointer"
                  title="Klik untuk isi otomatis"
                >
                  {demoOtp} (Isi otomatis)
                </button>
              </div>
            )}

            {otpError && (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-200/80 dark:border-red-500/25 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]"
              >
                {otpError}
              </div>
            )}

            <form onSubmit={handleVerifyOtpSubmit} className="space-y-4">
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoFocus
                  required
                  value={otpInput}
                  onChange={(e) =>
                    setOtpInput(e.target.value.replace(/\D/g, ''))
                  }
                  placeholder="Masukkan 6 digit kode OTP"
                  className="w-full h-12 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm font-mono tracking-widest tabular-nums text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  className="text-xs font-medium text-slate-500 hover:text-[#1E293B] dark:text-neutral-400 dark:hover:text-white cursor-pointer"
                >
                  Kirim ulang kode
                </button>

                <button
                  type="submit"
                  disabled={isVerifyingOtp || otpInput.length < 6}
                  className="h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <Check className="w-4 h-4" />
                  <span>{isVerifyingOtp ? 'Memverifikasi...' : 'Verifikasi'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
