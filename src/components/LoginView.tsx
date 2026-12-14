import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  KeyRound,
  Mail,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  BATCH_LIST,
  BATCH_TIME_MAP,
  MENTOR_ACCESS_PIN,
  TEST_ACCOUNT,
} from '../data/mockData';
import {
  confirmRealEmailVerification,
  resendRealEmailVerification,
  sendRealPasswordResetEmail,
  signInMentorOrTesterAccount,
  signInOrSendRealEmailVerification,
  signInWithRealGoogleAccount,
} from '../services/firebaseAuth';
import {
  ApplicantRecord,
  AuthUser,
  LabBatchSelection,
  NewStudentInput,
  StudentRecord,
  UserRole,
} from '../types/lms';
import { KtsCardPreview } from './KtsCardPreview';
import { downloadKtsPng } from '../utils/ktsGenerator';
import { StudentOnboardingView } from './StudentOnboardingView';

interface LoginViewProps {
  students: StudentRecord[];
  existingApplicantEmails?: string[];
  allowNewRegistration: boolean;
  registrationLocked?: boolean;
  initialRole?: UserRole;
  onAuthenticated: (user: AuthUser) => void;
  onSubmitApplicant: (
    input: NewStudentInput
  ) => Promise<ApplicantRecord> | ApplicantRecord;
  onBackToPublic: () => void;
}

type SignInPortalMode = 'active-student' | 'applicant' | 'mentor';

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
  existingApplicantEmails = [],
  allowNewRegistration,
  registrationLocked = false,
  initialRole = 'student',
  onAuthenticated,
  onSubmitApplicant,
  onBackToPublic,
}) => {
  const [portalMode, setPortalMode] = useState<SignInPortalMode>(
    initialRole === 'mentor'
      ? 'mentor'
      : allowNewRegistration && students.length === 0
        ? 'applicant'
        : 'active-student'
  );
  const [selectedBatch, setSelectedBatch] = useState<LabBatchSelection | null>(
    1
  );
  const [mentorEmailInput, setMentorEmailInput] = useState('');
  const [mentorPinInput, setMentorPinInput] = useState('');
  const [batch10PinInput, setBatch10PinInput] = useState('');
  const [submittedApplicant, setSubmittedApplicant] =
    useState<ApplicantRecord | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setPortalMode(
      initialRole === 'mentor'
        ? 'mentor'
        : allowNewRegistration && students.length === 0
          ? 'applicant'
          : 'active-student'
    );
    setErrorMessage(null);
  }, [initialRole]);

  // Email + Password Real Verification Modal (for Active Student without Google Popup)
  const [emailAuthOpen, setEmailAuthOpen] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [emailAuthError, setEmailAuthError] = useState<string | null>(null);
  const [emailAuthNotice, setEmailAuthNotice] = useState<string | null>(null);
  const [isRejectedStudentAttempt, setIsRejectedStudentAttempt] =
    useState(false);
  const [verificationSentTo, setVerificationSentTo] = useState<string | null>(
    null
  );
  const [verificationStudentName, setVerificationStudentName] = useState('');

  const handleDirectBatch10ExclusiveSignIn = async () => {
    if (batch10PinInput.trim() !== MENTOR_ACCESS_PIN) {
      setErrorMessage(
        'Masukkan PIN Akses Uji Batch 10 yang benar sebelum masuk mode pengetesan.'
      );
      return;
    }
    setSelectedBatch(10);
    setErrorMessage(null);
    setEmailAuthError(null);
    setIsRejectedStudentAttempt(false);
    setIsLoading(true);
    try {
      const result = await signInMentorOrTesterAccount({
        batch: 10,
        role: 'student',
      });
      setEmailAuthOpen(false);
      onAuthenticated(result.user);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Gagal masuk mode pengetesan Batch 10.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleActiveStudentGoogleClick = async () => {
    if (!selectedBatch) {
      setErrorMessage('Pilih Batch terlebih dahulu.');
      return;
    }

    setErrorMessage(null);
    setIsRejectedStudentAttempt(false);

    if (selectedBatch === 10) {
      await handleDirectBatch10ExclusiveSignIn();
      return;
    }

    setIsLoading(true);
    try {
      const result = await signInWithRealGoogleAccount({
        students,
        selectedBatch,
      });
      onAuthenticated(result.user);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Gagal memverifikasi akun Google siswa.';
      setErrorMessage(msg);
      if (msg.includes('belum terdaftar')) {
        setIsRejectedStudentAttempt(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenEmailAuthModal = () => {
    setErrorMessage(null);
    setEmailAuthError(null);
    setEmailAuthNotice(null);
    setIsRejectedStudentAttempt(false);
    setVerificationSentTo(null);
    setEmailInput('');
    setPasswordInput('');
    setEmailAuthOpen(true);
  };

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailAuthError(null);
    setEmailAuthNotice(null);
    setIsRejectedStudentAttempt(false);
    setIsLoading(true);
    try {
      const res = await signInOrSendRealEmailVerification({
        email: emailInput,
        password: passwordInput,
        students,
      });
      if (res.status === 'authenticated') {
        setEmailAuthOpen(false);
        onAuthenticated(res.user);
        return;
      }
      setVerificationSentTo(res.sentTo);
      setVerificationStudentName(res.studentName);
      setEmailAuthNotice(
        `Email verifikasi asli telah dikirim ke ${res.sentTo}. Buka inbox/spam email Anda dan klik link verifikasi sebelum menekan tombol konfirmasi di bawah.`
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Gagal memproses verifikasi email.';
      setEmailAuthError(msg);
      if (msg.includes('belum terdaftar')) {
        setIsRejectedStudentAttempt(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckVerifiedAndEnter = async () => {
    setEmailAuthError(null);
    setIsLoading(true);
    try {
      const user = await confirmRealEmailVerification(students);
      setEmailAuthOpen(false);
      setVerificationSentTo(null);
      onAuthenticated(user);
    } catch (err) {
      setEmailAuthError(
        err instanceof Error ? err.message : 'Email belum terverifikasi.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerificationEmail = async () => {
    setEmailAuthError(null);
    setEmailAuthNotice(null);
    setIsLoading(true);
    try {
      const sentTo = await resendRealEmailVerification();
      setEmailAuthNotice(
        `Link verifikasi baru sudah dikirim ulang ke ${sentTo}. Periksa Inbox atau folder Spam.`
      );
    } catch (err) {
      setEmailAuthError(
        err instanceof Error ? err.message : 'Gagal mengirim ulang email verifikasi.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendPasswordReset = async () => {
    setEmailAuthError(null);
    setEmailAuthNotice(null);
    setIsLoading(true);
    try {
      const sentTo = await sendRealPasswordResetEmail(emailInput);
      setEmailAuthNotice(
        `Email reset kata sandi telah dikirim ke ${sentTo}. Silakan cek Inbox/Spam.`
      );
    } catch (err) {
      setEmailAuthError(
        err instanceof Error ? err.message : 'Gagal mengirim email reset sandi.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleMentorEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = mentorEmailInput.trim().toLowerCase();
    if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setErrorMessage('Masukkan alamat email Mentor / Owner yang valid.');
      return;
    }

    if (normalized !== TEST_ACCOUNT.email.toLowerCase()) {
      setErrorMessage(
        'Akses Mentor / Owner ditolak. Email tidak terdaftar sebagai akun Mentor/Owner.'
      );
      return;
    }

    if (mentorPinInput.trim() !== MENTOR_ACCESS_PIN) {
      setErrorMessage(
        'PIN Akses Mentor / Owner tidak sesuai. Periksa kembali 6 digit PIN.'
      );
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);
    try {
      const result = await signInMentorOrTesterAccount({
        batch: 1,
        role: 'mentor',
      });
      onAuthenticated(result.user);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Gagal masuk ke halaman Mentor / Owner.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 flex items-center justify-center">
      <div
        className={`w-full transition-all duration-200 bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-7 sm:p-10 ${
          portalMode === 'applicant' ? 'max-w-5xl' : 'max-w-[520px]'
        }`}
      >
        {/* Heading + Notice */}
        <div className="mb-7 space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-[#1E293B] dark:text-white">
            {portalMode === 'mentor'
              ? 'Sign In Mentor / Owner'
              : portalMode === 'applicant'
                ? 'Formulir Pendaftaran Siswa Baru'
                : 'Sign In Siswa Aktif'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-neutral-400">
            Pilih jalur masuk sesuai peran Anda. Orang tua dapat memantau progress siswa di{' '}
            <button
              type="button"
              onClick={onBackToPublic}
              className="font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer"
            >
              Home
            </button>
            .
          </p>
        </div>

        {/* 3 Sign-In Modes: Siswa Aktif | Pendaftar | Mentor / Owner */}
        <div className="mb-7 max-w-[500px]">
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06]">
            <button
              type="button"
              onClick={() => {
                setPortalMode('active-student');
                setErrorMessage(null);
              }}
              className={`h-12 px-2 rounded-lg text-xs font-semibold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                portalMode === 'active-student'
                  ? 'bg-white dark:bg-[#28292B] text-[#1E293B] dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
              <span className="whitespace-nowrap">Siswa Aktif</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPortalMode('applicant');
                setErrorMessage(null);
              }}
              className={`h-12 px-2 rounded-lg text-xs font-semibold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                portalMode === 'applicant'
                  ? 'bg-white dark:bg-[#28292B] text-[#1E293B] dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
              <span className="whitespace-nowrap">Pendaftar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPortalMode('mentor');
                setErrorMessage(null);
              }}
              className={`h-12 px-2 rounded-lg text-xs font-semibold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                portalMode === 'mentor'
                  ? 'bg-white dark:bg-[#28292B] text-[#1E293B] dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
              <span className="whitespace-nowrap">Mentor / Owner</span>
            </button>
          </div>

          <p className="mt-2.5 text-xs text-slate-500 dark:text-neutral-400">
            {portalMode === 'active-student' &&
              'Untuk siswa aktif yang sudah terdaftar: verifikasi asli langsung via Akun Google atau link verifikasi ke email siswa.'}
            {portalMode === 'applicant' &&
              (registrationLocked
                ? 'Pendaftaran baru sedang ditutup sementara oleh Mentor/Owner.'
                : 'Lengkapi formulir biodata siswa baru di bawah ini, lalu tekan Simpan untuk menunggu verifikasi Owner / Mentor.')}
            {portalMode === 'mentor' &&
              `Masukkan email akses (${TEST_ACCOUNT.email}) untuk masuk langsung ke halaman Mentor / Owner.`}
          </p>
        </div>

        {/* MODE 1: SISWA AKTIF (Batch 1–10 + Email & Verifikasi; Batch 10 langsung test) */}
        {portalMode === 'active-student' && (
          <>
            <div className="mb-6 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                  Pilih Batch (1–10){' '}
                  <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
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

              {selectedBatch === 10 && (
                <div className="w-full p-3.5 rounded-xl text-xs border border-[#C81E1E]/30 dark:border-[#E5B94C]/35 bg-[#C81E1E]/[0.06] dark:bg-[#E5B94C]/[0.08] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-medium text-[#B91C1C] dark:text-[#E5B94C]">
                    <span>Mode Uji Batch 10 (Dilindungi PIN Mentor)</span>
                    <span className="font-mono text-[11px] opacity-80">
                      Akun Penguji Lab
                    </span>
                  </div>
                  <div className="relative">
                    <KeyRound className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={10}
                      value={batch10PinInput}
                      onChange={(e) => {
                        setBatch10PinInput(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder="Masukkan PIN Akses Uji Batch 10"
                      className="w-full h-9 pl-9 pr-3 rounded-lg bg-white dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-mono tracking-wider text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                    />
                  </div>
                </div>
              )}
            </div>

            <hr className="border-slate-100 dark:border-white/[0.07] mb-6" />

            {errorMessage && (
              <div
                role="alert"
                className="mb-5 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-200/80 dark:border-red-500/25 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5] space-y-2"
              >
                <div>{errorMessage}</div>
                {isRejectedStudentAttempt && (
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage(null);
                      setIsRejectedStudentAttempt(false);
                      setPortalMode('applicant');
                    }}
                    className="inline-flex items-center gap-1 font-semibold underline hover:opacity-80 cursor-pointer"
                  >
                    <span>Daftar sebagai Pendaftar Baru</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            <div className="space-y-3">
              <button
                type="button"
                disabled={isLoading}
                onClick={handleActiveStudentGoogleClick}
                className="w-full h-12 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] font-semibold text-sm flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-60"
              >
                <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
                  <GoogleIcon />
                </span>
                <span className="whitespace-nowrap">
                  {isLoading
                    ? 'Memverifikasi Akun...'
                    : selectedBatch === 10
                      ? 'Masuk Mode Uji Batch 10 (Dengan PIN)'
                      : 'Verifikasi & Masuk dengan Akun Google'}
                </span>
              </button>

              {selectedBatch !== 10 && (
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleOpenEmailAuthModal}
                  className="w-full h-11 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#131314] hover:border-[#C81E1E]/50 dark:hover:border-[#E5B94C]/50 text-xs font-semibold text-slate-700 dark:text-neutral-200 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Mail className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                  <span>Atau Verifikasi via Email &amp; Kata Sandi</span>
                </button>
              )}
            </div>
          </>
        )}

        {/* MODE 2: PENDAFTAR (Tanpa Pilih Batch/PC, Langsung Form Biodata + Simpan Saja) */}
        {portalMode === 'applicant' && (
          <div>
            {registrationLocked ? (
              <div
                role="alert"
                className="px-5 py-4 rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-200/80 dark:border-red-500/25 text-xs sm:text-sm font-medium text-[#B91C1C] dark:text-[#FCA5A5]"
              >
                Pendaftaran siswa baru saat ini sedang ditutup sementara oleh Mentor / Owner IDS Lab. Silakan hubungi narahubung resmi untuk informasi pembukaan batch baru.
              </div>
            ) : submittedApplicant ? (
              <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/25 p-6 sm:p-8 space-y-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <h2 className="text-lg font-bold text-[#1E293B] dark:text-white">
                      Pendaftaran Selesai &amp; Kartu Tanda Siswa (KTS) Terbentuk
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-neutral-300 leading-relaxed">
                      Data atas nama <strong>{submittedApplicant.name}</strong> ({submittedApplicant.email}) telah masuk ke menu <strong>Pendaftar Baru</strong> untuk penetapan Batch &amp; Nomor PC Lab. KTS Anda juga otomatis tersimpan di menu <strong>Badge &amp; Sertifikat</strong>.
                    </p>
                  </div>
                </div>

                {/* Preview KTS Langsung Saat Pendaftaran + Upload Foto Selesai */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 p-5 rounded-2xl bg-white dark:bg-[#1E1F20] border border-emerald-200/70 dark:border-white/10">
                  <KtsCardPreview
                    compact
                    student={{
                      studentCode: submittedApplicant.studentCode ?? 'IDS-BARU',
                      name: submittedApplicant.name,
                      email: submittedApplicant.email,
                      schoolOrigin: submittedApplicant.schoolOrigin,
                      gradeClass: submittedApplicant.gradeClass,
                      batchLabel: 'PENDAFTAR BARU',
                      photoDataUrl: submittedApplicant.photoDataUrl,
                      joinedAtIso: submittedApplicant.submittedAt,
                    }}
                  />
                  <div className="flex-1 space-y-3 text-center sm:text-left">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Nomor Induk Siswa (KTS / KTM)
                      </p>
                      <p className="text-xl font-mono font-bold text-[#C81E1E] dark:text-[#E5B94C]">
                        {submittedApplicant.studentCode ?? 'IDS-BARU'}
                      </p>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                      Simpan atau unduh KTS ini sekarang. Nomor induk pada kartu disiapkan sebagai identitas resmi dan akses masuk PC Lab.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        downloadKtsPng({
                          studentCode:
                            submittedApplicant.studentCode ?? 'IDS-BARU',
                          name: submittedApplicant.name,
                          email: submittedApplicant.email,
                          schoolOrigin: submittedApplicant.schoolOrigin,
                          gradeClass: submittedApplicant.gradeClass,
                          batchLabel: 'PENDAFTAR BARU',
                          photoDataUrl: submittedApplicant.photoDataUrl,
                          joinedAtIso: submittedApplicant.submittedAt,
                        })
                      }
                      className="h-10 px-4 rounded-xl bg-[#0D274A] hover:bg-[#12335E] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download ID</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setSubmittedApplicant(null)}
                    className="h-10 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold cursor-pointer"
                  >
                    Daftarkan Siswa Lain
                  </button>
                  <button
                    type="button"
                    onClick={onBackToPublic}
                    className="h-10 px-5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-700 dark:text-neutral-200 cursor-pointer"
                  >
                    Kembali ke Home
                  </button>
                </div>
              </div>
            ) : (
              <StudentOnboardingView
                embedded
                hideBatchAndPc
                students={students}
                blockedEmails={existingApplicantEmails}
                onCompleteOnboarding={async (input) => {
                  const saved = await onSubmitApplicant(input);
                  setSubmittedApplicant(saved);
                }}
              />
            )}
          </div>
        )}

        {/* MODE 3: MENTOR / OWNER (Masukkan Email -> Langsung Masuk Halaman Mentor / Owner) */}
        {portalMode === 'mentor' && (
          <form onSubmit={handleMentorEmailSubmit} className="space-y-5">
            {errorMessage && (
              <div
                role="alert"
                className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-200/80 dark:border-red-500/25 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]"
              >
                {errorMessage}
              </div>
            )}

            <div>
              <label
                htmlFor="mentor-email-input"
                className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
              >
                Email Mentor / Owner{' '}
                <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="mentor-email-input"
                  type="email"
                  autoFocus
                  required
                  value={mentorEmailInput}
                  onChange={(e) => {
                    setMentorEmailInput(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Masukkan email resmi Mentor / Owner"
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="mentor-pin-input"
                className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
              >
                PIN Akses Mentor / Owner{' '}
                <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="mentor-pin-input"
                  type="password"
                  inputMode="numeric"
                  required
                  value={mentorPinInput}
                  onChange={(e) => {
                    setMentorPinInput(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Masukkan 6 digit PIN Mentor"
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm font-mono tracking-widest text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 placeholder:font-sans placeholder:tracking-normal focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              <span>
                {isLoading
                  ? 'Membuka Halaman Mentor...'
                  : 'Masuk ke Halaman Mentor / Owner'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>

      {/* Real Email Verification & Password Modal (Firebase Auth Email Verification) */}
      {emailAuthOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="email-auth-modal-title"
        >
          <div className="w-full max-w-[450px] bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] p-6 sm:p-7 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </span>
                <div>
                  <h2
                    id="email-auth-modal-title"
                    className="text-base font-bold text-[#1E293B] dark:text-white"
                  >
                    Verifikasi Asli Email Siswa
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-neutral-400">
                    Link verifikasi dikirim langsung ke kotak masuk email Anda
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEmailAuthOpen(false)}
                aria-label="Tutup pop-up verifikasi email"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {emailAuthError && (
              <div
                role="alert"
                className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-200/80 dark:border-red-500/25 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5] space-y-2.5"
              >
                <div className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{emailAuthError}</span>
                </div>
                {isRejectedStudentAttempt && (
                  <button
                    type="button"
                    onClick={() => {
                      setEmailAuthOpen(false);
                      setPortalMode('applicant');
                    }}
                    className="inline-flex items-center gap-1 font-semibold underline hover:opacity-80 cursor-pointer"
                  >
                    <span>Daftar sebagai Pendaftar Baru</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {emailAuthNotice && (
              <div className="px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-500/30 text-xs font-medium text-emerald-800 dark:text-emerald-300 leading-relaxed">
                {emailAuthNotice}
              </div>
            )}

            {verificationSentTo ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08] space-y-1.5 text-xs">
                  <p className="font-semibold text-[#1E293B] dark:text-white">
                    {verificationStudentName}
                  </p>
                  <p className="font-mono text-slate-600 dark:text-neutral-300">
                    {verificationSentTo}
                  </p>
                  <p className="text-slate-500 dark:text-neutral-400 pt-1 leading-relaxed">
                    1. Buka Gmail / kotak masuk email Anda (cek juga folder Spam).
                    <br />
                    2. Klik tautan verifikasi resmi dari Firebase.
                    <br />
                    3. Kembali ke halaman ini lalu klik tombol konfirmasi di bawah.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleCheckVerifiedAndEnter}
                  className="w-full h-11 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {isLoading
                      ? 'Mengecek Status Email...'
                      : 'Saya Sudah Klik Link di Email → Masuk Lab'}
                  </span>
                </button>

                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={handleResendVerificationEmail}
                    className="font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer"
                  >
                    Kirim Ulang Link Verifikasi
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerificationSentTo(null)}
                    className="text-slate-500 hover:text-slate-700 dark:text-neutral-400 dark:hover:text-neutral-200 cursor-pointer"
                  >
                    Ganti Email
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEmailAuthSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="student-email-input"
                    className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                  >
                    Email Siswa Aktif Terdaftar
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="student-email-input"
                      type="email"
                      autoFocus
                      required
                      value={emailInput}
                      onChange={(e) => {
                        setEmailInput(e.target.value);
                        if (emailAuthError) {
                          setEmailAuthError(null);
                          setIsRejectedStudentAttempt(false);
                        }
                      }}
                      placeholder="nama.siswa@gmail.com"
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="student-password-input"
                    className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                  >
                    Kata Sandi Akun Siswa (min. 6 karakter; dibuat otomatis saat login pertama)
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="student-password-input"
                      type="password"
                      required
                      minLength={6}
                      value={passwordInput}
                      onChange={(e) => {
                        setPasswordInput(e.target.value);
                        if (emailAuthError) setEmailAuthError(null);
                      }}
                      placeholder="Minimal 6 karakter"
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    disabled={isLoading || !emailInput.trim()}
                    onClick={handleSendPasswordReset}
                    className="text-xs font-medium text-slate-500 hover:text-[#C81E1E] dark:text-neutral-400 dark:hover:text-[#E5B94C] cursor-pointer disabled:opacity-40"
                  >
                    Kirim Reset Sandi ke Email
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <span>
                    {isLoading
                      ? 'Mengirim Verifikasi ke Email...'
                      : 'Masuk & Verifikasi ke Email Asli'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
