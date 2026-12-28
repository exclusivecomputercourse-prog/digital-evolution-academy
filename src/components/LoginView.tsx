import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  BATCH_LIST,
  BATCH_TIME_MAP,
  MAX_LEVEL,
  MENTOR_ACCESS_PIN,
  REGISTRATION_QUOTA_MAX,
  TEST_ACCOUNT,
  getRegistrationQuotaStats,
} from '../data/mockData';
import { signInMentorOrTesterAccount } from '../services/firebaseAuth';
import { HeroArrowOrbit3D } from './HeroArrowOrbit3D';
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
import { computeStudentAverageScore } from '../utils/taskStatus';

const StudentOnboardingView = lazy(() =>
  import('./StudentOnboardingView').then((m) => ({
    default: m.StudentOnboardingView,
  }))
);

interface LoginViewProps {
  students: StudentRecord[];
  existingApplicants?: ApplicantRecord[];
  existingApplicantEmails?: string[];
  allowNewRegistration: boolean;
  registrationLocked?: boolean;
  hideMentorMode?: boolean;
  hidePortalTabs?: boolean;
  simpleEmailPinMode?: boolean;
  embedded?: boolean;
  initialRole?: UserRole;
  initialPortalMode?: SignInPortalMode;
  preselectedStudent?: StudentRecord | null;
  onAuthenticated: (user: AuthUser) => void;
  onSaveStudentPin?: (studentId: string, pin: string) => Promise<void> | void;
  onSubmitApplicant: (
    input: NewStudentInput
  ) => Promise<ApplicantRecord> | ApplicantRecord;
  onBackToPublic: () => void;
}

type SignInPortalMode = 'active-student' | 'applicant' | 'mentor';

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export const LoginView: React.FC<LoginViewProps> = ({
  students,
  existingApplicants = [],
  existingApplicantEmails = [],
  allowNewRegistration,
  registrationLocked = false,
  hideMentorMode = false,
  hidePortalTabs = false,
  simpleEmailPinMode = false,
  embedded = false,
  initialRole = 'student',
  initialPortalMode,
  preselectedStudent = null,
  onAuthenticated,
  onSaveStudentPin,
  onSubmitApplicant,
  onBackToPublic,
}) => {
  const [portalMode, setPortalMode] = useState<SignInPortalMode>(
    initialPortalMode && !(hideMentorMode && initialPortalMode === 'mentor')
      ? initialPortalMode
      : !hideMentorMode && initialRole === 'mentor'
        ? 'mentor'
        : 'active-student'
  );

  useEffect(() => {
    if (!initialPortalMode) return;
    if (hideMentorMode && initialPortalMode === 'mentor') return;
    setPortalMode(initialPortalMode);
    setErrorMessage(null);
  }, [initialPortalMode, hideMentorMode]);
  const [selectedBatch, setSelectedBatch] = useState<LabBatchSelection | null>(
    preselectedStudent?.batch ?? 1
  );
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    preselectedStudent?.id ?? null
  );
  const [studentPickerQuery, setStudentPickerQuery] = useState('');
  const [mentorEmailInput, setMentorEmailInput] = useState('');
  const [mentorPinInput, setMentorPinInput] = useState('');
  const [batch10PinInput, setBatch10PinInput] = useState('');
  const [submittedApplicant, setSubmittedApplicant] =
    useState<ApplicantRecord | null>(null);
  const [registrationResultPopup, setRegistrationResultPopup] = useState<{
    name: string;
    isWaitlist: boolean;
  } | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Student Email Login + 6-Digit PIN Creation / Verification Dialog
  const [emailInput, setEmailInput] = useState(preselectedStudent?.email ?? '');
  const [isRejectedStudentAttempt, setIsRejectedStudentAttempt] =
    useState(false);
  const [pinDialogStudent, setPinDialogStudent] = useState<StudentRecord | null>(
    null
  );
  const [pinInput, setPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [showPinDigits, setShowPinDigits] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  const selectedStudent = useMemo(
    () =>
      selectedStudentId
        ? students.find((s) => s.id === selectedStudentId) ?? null
        : null,
    [students, selectedStudentId]
  );

  const simpleMatchedStudent = useMemo(() => {
    const normalized = emailInput.trim().toLowerCase();
    if (!normalized) return null;
    return (
      students.find((s) => s.email.trim().toLowerCase() === normalized) ?? null
    );
  }, [students, emailInput]);

  const isSimpleCreatePinNeeded = Boolean(
    simpleMatchedStudent && !simpleMatchedStudent.accessPin
  );

  const filteredPickerStudents = useMemo(() => {
    const q = studentPickerQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      [s.name, s.studentCode, s.schoolOrigin, s.email]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [students, studentPickerQuery]);

  useEffect(() => {
    setPortalMode(
      initialPortalMode && !(hideMentorMode && initialPortalMode === 'mentor')
        ? initialPortalMode
        : !hideMentorMode && initialRole === 'mentor'
          ? 'mentor'
          : 'active-student'
    );
    if (preselectedStudent) {
      setSelectedStudentId(preselectedStudent.id);
      setSelectedBatch(preselectedStudent.batch);
      setEmailInput(preselectedStudent.email ?? '');
    } else {
      setSelectedStudentId(null);
      setEmailInput('');
    }
    setErrorMessage(null);
    setIsRejectedStudentAttempt(false);
    setPinDialogStudent(null);
  }, [initialRole, initialPortalMode, preselectedStudent]);

  const handleSelectStudentCard = (stu: StudentRecord) => {
    setSelectedStudentId(stu.id);
    setSelectedBatch(stu.batch);
    setEmailInput(stu.email ?? '');
    setPinInput('');
    setConfirmPinInput('');
    setErrorMessage(null);
    setIsRejectedStudentAttempt(false);
  };

  const handleDirectBatch10ExclusiveSignIn = async () => {
    if (batch10PinInput.trim() !== MENTOR_ACCESS_PIN) {
      setErrorMessage(
        'Masukkan PIN Akses Uji Batch 10 yang benar sebelum masuk mode pengetesan.'
      );
      return;
    }
    setSelectedBatch(10);
    setErrorMessage(null);
    setIsRejectedStudentAttempt(false);
    setIsLoading(true);
    try {
      const result = await signInMentorOrTesterAccount({
        batch: 10,
        role: 'student',
      });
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

  const handleStudentEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsRejectedStudentAttempt(false);

    if (selectedBatch === 10) {
      void handleDirectBatch10ExclusiveSignIn();
      return;
    }

    const normalizedEmail = emailInput.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrorMessage('Masukkan alamat email siswa yang valid.');
      return;
    }

    const matched = students.find(
      (s) => s.email.trim().toLowerCase() === normalizedEmail
    );

    if (!matched) {
      setIsRejectedStudentAttempt(true);
      setErrorMessage(
        `Email "${normalizedEmail}" belum terdaftar sebagai Siswa Aktif. Jika belum mendaftar, silakan isi tab Pendaftar.`
      );
      return;
    }

    // Sinkronkan pilihan siswa & Batch sesuai database
    setSelectedStudentId(matched.id);
    setSelectedBatch(matched.batch);
    setPinInput('');
    setConfirmPinInput('');
    setShowPinDigits(false);
    setPinError(null);
    setPinDialogStudent(matched);
  };

  const handlePinDialogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinDialogStudent) return;
    setPinError(null);

    const isFirstTimeSetup = !pinDialogStudent.accessPin;
    const cleanPin = pinInput.replace(/\D/g, '');
    const cleanConfirm = confirmPinInput.replace(/\D/g, '');

    if (!/^\d{6}$/.test(cleanPin)) {
      setPinError('PIN wajib tepat 6 angka (contoh: 123456).');
      return;
    }

    if (isFirstTimeSetup) {
      if (cleanPin !== cleanConfirm) {
        setPinError('Verifikasi PIN tidak cocok. Ketik ulang 6 angka yang sama.');
        return;
      }
      setIsLoading(true);
      try {
        await onSaveStudentPin?.(pinDialogStudent.id, cleanPin);
        const loggedInStudent = pinDialogStudent;
        setPinDialogStudent(null);
        onAuthenticated({
          id: loggedInStudent.id,
          name: loggedInStudent.name,
          email: loggedInStudent.email,
          role: 'student',
          batch: loggedInStudent.batch,
          authProvider: 'email-code',
          studentRecordId: loggedInStudent.id,
          canUseMentorTools: false,
        });
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (cleanPin !== pinDialogStudent.accessPin) {
      setPinError(
        'PIN 6 angka salah. Periksa kembali PIN Anda atau hubungi Mentor jika lupa PIN.'
      );
      return;
    }

    const loggedInStudent = pinDialogStudent;
    setPinDialogStudent(null);
    onAuthenticated({
      id: loggedInStudent.id,
      name: loggedInStudent.name,
      email: loggedInStudent.email,
      role: 'student',
      batch: loggedInStudent.batch,
      authProvider: 'email-code',
      studentRecordId: loggedInStudent.id,
      canUseMentorTools: false,
    });
  };

  const handleSimpleStudentSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsRejectedStudentAttempt(false);

    const normalizedEmail = emailInput.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrorMessage('Masukkan alamat email siswa yang terdaftar.');
      return;
    }

    const matched = students.find(
      (s) => s.email.trim().toLowerCase() === normalizedEmail
    );

    if (!matched) {
      setIsRejectedStudentAttempt(true);
      setErrorMessage(
        `Email "${normalizedEmail}" belum terdaftar sebagai Siswa Aktif. Hubungi Mentor atau daftar di menu Pendaftaran.`
      );
      return;
    }

    const cleanPin = pinInput.replace(/\D/g, '');
    const cleanConfirm = confirmPinInput.replace(/\D/g, '');

    if (!/^\d{6}$/.test(cleanPin)) {
      setErrorMessage('PIN wajib tepat 6 angka (contoh: 123456).');
      return;
    }

    if (!matched.accessPin) {
      if (cleanPin !== cleanConfirm) {
        setErrorMessage(
          'Konfirmasi PIN tidak cocok. Masukkan kembali 6 angka PIN yang sama.'
        );
        return;
      }
      setIsLoading(true);
      try {
        await onSaveStudentPin?.(matched.id, cleanPin);
        onAuthenticated({
          id: matched.id,
          name: matched.name,
          email: matched.email,
          role: 'student',
          batch: matched.batch,
          authProvider: 'email-code',
          studentRecordId: matched.id,
          canUseMentorTools: false,
        });
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (cleanPin !== matched.accessPin) {
      setErrorMessage(
        'PIN 6 angka salah. Periksa kembali PIN Anda atau hubungi Mentor jika lupa PIN.'
      );
      return;
    }

    onAuthenticated({
      id: matched.id,
      name: matched.name,
      email: matched.email,
      role: 'student',
      batch: matched.batch,
      authProvider: 'email-code',
      studentRecordId: matched.id,
      canUseMentorTools: false,
    });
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

  const {
    used: accuracyOrQuotaUsed,
    remaining: remainingRegistrationSlots,
    isFull: isRegistrationQuotaFull,
  } = useMemo(
    () =>
      getRegistrationQuotaStats(
        existingApplicantEmails.length,
        students.length
      ),
    [existingApplicantEmails.length, students.length]
  );

  const top3AverageStudents = useMemo(() => {
    return students
      .map((student) => ({
        student,
        averageScore: computeStudentAverageScore(student),
      }))
      .sort((a, b) => {
        if (b.averageScore !== a.averageScore) {
          return b.averageScore - a.averageScore;
        }
        const rankA = a.student.graduated ? MAX_LEVEL + 1 : a.student.level;
        const rankB = b.student.graduated ? MAX_LEVEL + 1 : b.student.level;
        if (rankB !== rankA) return rankB - rankA;
        const gameA = a.student.gameProgress?.highestLevelCompleted ?? 0;
        const gameB = b.student.gameProgress?.highestLevelCompleted ?? 0;
        if (gameB !== gameA) return gameB - gameA;
        if (b.student.score !== a.student.score) {
          return b.student.score - a.student.score;
        }
        return a.student.name.localeCompare(b.student.name);
      })
      .slice(0, 3);
  }, [students]);

  const sortedStudentsForSelect = useMemo(
    () => [...students].sort((a, b) => a.name.localeCompare(b.name)),
    [students]
  );

  const useCleanShowcaseLogin =
    !embedded && !simpleEmailPinMode && portalMode !== 'applicant';

  return (
    <>
      {useCleanShowcaseLogin ? (
        <div className="relative min-h-screen md:h-[100dvh] w-full overflow-hidden flex flex-col justify-between p-4 sm:p-6 lg:p-7">
          {/* Full-Bleed Gemini Background Image (anchored to bottom so logo tagline never clips) */}
          <img
            src="/login-bg-gemini.jpg"
            alt="IDS Lab Toward a Brighter Future"
            className="absolute inset-0 w-full h-full object-cover object-bottom select-none"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-l from-slate-950/65 via-slate-950/15 to-transparent"
          />

          {/* Animasi Panah 3D Perspektif Mengelilingi Logo IDS & Kenshin */}
          <HeroArrowOrbit3D />

          {/* Baris Atas: Kiri (Link Kembali) + Kanan Atas (Top 3 Average Score Siswa) */}
          <div className="relative z-20 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <button
              type="button"
              onClick={onBackToPublic}
              className="self-start h-9 px-3.5 rounded-xl bg-slate-950/55 hover:bg-slate-950/75 backdrop-blur-md border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Portal IDS World</span>
            </button>

            {/* Kanan Atas: Top 3 Average Score Tertinggi */}
            <aside
              aria-label="Top 3 Average Score"
              className="w-full sm:w-[320px] rounded-2xl bg-slate-950/65 backdrop-blur-xl border border-white/20 p-4 shadow-2xl space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-white">
                  <Trophy className="w-4 h-4 text-[#FBBF24]" />
                  <span>Top 3 Average Score</span>
                </div>
                <span className="text-[10px] font-mono text-amber-200/80">
                  IDS Rank
                </span>
              </div>

              {top3AverageStudents.length === 0 ? (
                <p className="text-[11px] text-slate-300">
                  No registered student data yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {top3AverageStudents.map(({ student: stu, averageScore }, idx) => {
                    const rankBadgeCls =
                      idx === 0
                        ? 'bg-gradient-to-br from-[#FDE68A] to-[#D97706] text-[#131314]'
                        : idx === 1
                          ? 'bg-gradient-to-br from-slate-100 to-slate-400 text-[#131314]'
                          : 'bg-gradient-to-br from-amber-300 to-amber-700 text-white';
                    return (
                      <div
                        key={stu.id}
                        className="rounded-xl bg-white/[0.08] border border-white/10 px-3 py-2 flex items-center gap-2.5"
                      >
                        <span
                          className={`w-6 h-6 rounded-full text-[11px] font-extrabold font-mono flex items-center justify-center shrink-0 shadow-xs ${rankBadgeCls}`}
                        >
                          {idx + 1}
                        </span>
                        {stu.photoDataUrl ? (
                          <img
                            src={stu.photoDataUrl}
                            alt={stu.name}
                            className="w-8 h-8 rounded-full object-cover border border-white/25 shrink-0"
                          />
                        ) : (
                          <span className="w-8 h-8 rounded-full bg-white/15 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {getInitials(stu.name)}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <p className="text-xs font-bold text-white truncate">
                              {stu.name}
                            </p>
                            <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-[#FCD34D] border border-amber-400/35 text-[10px] font-mono font-bold shrink-0">
                              Avg {averageScore}
                            </span>
                          </div>
                          <p className="text-[10px] font-mono text-slate-300 truncate">
                            {stu.graduated ? 'Graduated L0–10' : `Level ${stu.level}`} · Batch {stu.batch}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </aside>
          </div>

          {/* Baris Bawah: Area Logo Kiri Bawah Kosong + Kanan Bawah Card Sign In Clean (Student & Owner) */}
          <div className="relative z-20 flex flex-col sm:flex-row sm:items-end justify-end pt-6">
            <section
              aria-label="Sign In Lab IDS"
              className="w-full sm:w-[360px] rounded-2xl bg-slate-950/75 backdrop-blur-xl border border-white/20 p-5 shadow-2xl space-y-4"
            >
              {/* Toggle Clean: Student vs Owner */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/[0.08] border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setPortalMode('active-student');
                    setErrorMessage(null);
                  }}
                  className={`h-9 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    portalMode === 'active-student'
                      ? 'bg-gradient-to-r from-[#C81E1E] to-[#E5B94C] text-white shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPortalMode('mentor');
                    setErrorMessage(null);
                  }}
                  className={`h-9 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    portalMode === 'mentor'
                      ? 'bg-gradient-to-r from-[#C81E1E] to-[#E5B94C] text-white shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Owner
                </button>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="px-3 py-2.5 rounded-xl bg-red-500/20 border border-red-400/40 text-[11px] font-medium text-red-100"
                >
                  {errorMessage}
                </div>
              )}

              {portalMode === 'active-student' ? (
                <form onSubmit={handleStudentEmailLogin} className="space-y-3">
                  <div>
                    <label
                      htmlFor="clean-student-picker"
                      className="block text-[11px] font-semibold text-slate-200 mb-1"
                    >
                      Pilih Nama Siswa
                    </label>
                    <select
                      id="clean-student-picker"
                      value={selectedStudentId ?? ''}
                      onChange={(e) => {
                        const found = students.find(
                          (s) => s.id === e.target.value
                        );
                        if (found) {
                          handleSelectStudentCard(found);
                        } else {
                          setSelectedStudentId(null);
                          setEmailInput('');
                        }
                      }}
                      className="w-full h-10 px-3 rounded-xl bg-white/10 border border-white/20 text-xs font-medium text-white focus:outline-none focus:border-[#E5B94C]"
                    >
                      <option value="" className="bg-slate-900 text-slate-300">
                        -- Pilih Nama atau Ketik Email --
                      </option>
                      {sortedStudentsForSelect.map((stu) => (
                        <option
                          key={stu.id}
                          value={stu.id}
                          className="bg-slate-900 text-white"
                        >
                          {stu.name} (Batch {stu.batch})
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedBatch !== 10 ? (
                    <div>
                      <label
                        htmlFor="clean-student-email"
                        className="block text-[11px] font-semibold text-slate-200 mb-1"
                      >
                        Email Siswa Terdaftar
                      </label>
                      <div className="relative">
                        <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="clean-student-email"
                          type="email"
                          required
                          value={emailInput}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEmailInput(val);
                            const trimmed = val.trim().toLowerCase();
                            const autoMatched = students.find(
                              (s) => s.email.trim().toLowerCase() === trimmed
                            );
                            if (autoMatched) {
                              setSelectedStudentId(autoMatched.id);
                              setSelectedBatch(autoMatched.batch);
                            }
                            if (errorMessage) {
                              setErrorMessage(null);
                              setIsRejectedStudentAttempt(false);
                            }
                          }}
                          placeholder="nama.siswa@gmail.com"
                          className="w-full h-10 pl-9 pr-3 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-[#E5B94C]"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="clean-batch10-pin"
                        className="block text-[11px] font-semibold text-amber-300 mb-1"
                      >
                        PIN Uji Lab Batch 10
                      </label>
                      <input
                        id="clean-batch10-pin"
                        type="password"
                        inputMode="numeric"
                        maxLength={10}
                        value={batch10PinInput}
                        onChange={(e) => {
                          setBatch10PinInput(e.target.value);
                          if (errorMessage) setErrorMessage(null);
                        }}
                        placeholder="Masukkan PIN Batch 10"
                        className="w-full h-10 px-3 rounded-xl bg-white/10 border border-amber-400/40 text-xs font-mono text-white placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-11 rounded-xl bg-[#E5B94C] hover:bg-[#D4A73A] text-[#131314] font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <span>
                      {isLoading ? 'Memproses...' : 'Sign In'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="flex items-center justify-between text-[10px] text-slate-300 pt-0.5">
                    <span>
                      {selectedStudent
                        ? `Batch ${selectedStudent.batch} · ${selectedStudent.studentCode}`
                        : 'PIN 6 angka muncul setelah Sign In'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBatch((prev) => (prev === 10 ? 1 : 10));
                        setErrorMessage(null);
                      }}
                      className="text-amber-300/90 hover:underline cursor-pointer"
                    >
                      {selectedBatch === 10 ? 'Kembali ke Siswa' : 'Uji Batch 10'}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleMentorEmailSubmit} className="space-y-3">
                  <div>
                    <label
                      htmlFor="clean-mentor-email"
                      className="block text-[11px] font-semibold text-slate-200 mb-1"
                    >
                      Email Owner / Mentor
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="clean-mentor-email"
                        type="email"
                        required
                        value={mentorEmailInput}
                        onChange={(e) => {
                          setMentorEmailInput(e.target.value);
                          if (errorMessage) setErrorMessage(null);
                        }}
                        placeholder="Email Owner"
                        className="w-full h-10 pl-9 pr-3 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-[#E5B94C]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="clean-mentor-pin"
                      className="block text-[11px] font-semibold text-slate-200 mb-1"
                    >
                      PIN Akses Owner
                    </label>
                    <div className="relative">
                      <KeyRound className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="clean-mentor-pin"
                        type="password"
                        inputMode="numeric"
                        required
                        value={mentorPinInput}
                        onChange={(e) => {
                          setMentorPinInput(e.target.value);
                          if (errorMessage) setErrorMessage(null);
                        }}
                        placeholder="6 digit PIN Owner"
                        className="w-full h-10 pl-9 pr-3 rounded-xl bg-white/10 border border-white/20 text-xs font-mono tracking-widest text-white placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-400 focus:outline-none focus:border-[#E5B94C]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-11 rounded-xl bg-[#E5B94C] hover:bg-[#D4A73A] text-[#131314] font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <span>
                      {isLoading ? 'Membuka Dashboard Owner...' : 'Sign In Owner'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </section>
          </div>
        </div>
      ) : (
        <div
          className={
            embedded
              ? 'w-full'
              : 'w-full max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 flex items-center justify-center'
          }
        >
      <div
        className={`w-full transition-all duration-200 bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] ${
          embedded ? 'p-4 sm:p-6' : 'p-7 sm:p-10'
        } ${
          embedded
            ? 'max-w-none'
            : portalMode === 'applicant'
              ? 'max-w-5xl'
              : 'max-w-[520px]'
        }`}
      >
        {/* Heading + Notice */}
        <div className={embedded ? 'mb-5 space-y-1.5' : 'mb-7 space-y-2'}>
          <h1
            className={`${
              embedded ? 'text-lg sm:text-xl' : 'text-2xl'
            } font-bold tracking-tight text-[#1E293B] dark:text-white`}
          >
            {portalMode === 'mentor'
              ? 'Sign In Mentor / Owner'
              : portalMode === 'applicant'
                ? 'Formulir Pendaftaran Siswa Baru'
                : 'Sign In Siswa Aktif'}
          </h1>
        </div>

        {/* Sign-In Modes */}
        {!hidePortalTabs && (
          <div className={embedded ? 'mb-5' : 'mb-7 max-w-[500px]'}>
            <div
              className={`grid ${
                hideMentorMode ? 'grid-cols-2' : 'grid-cols-3'
              } gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06]`}
            >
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
              {!hideMentorMode && (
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
              )}
            </div>

            <p className="mt-2.5 text-xs text-slate-500 dark:text-neutral-400">
              {portalMode === 'active-student' &&
                'Pilih foto atau nama siswa, pastikan Batch sesuai database, lalu Login dengan Email dan PIN 6 angka.'}
              {portalMode === 'applicant' &&
                (registrationLocked
                  ? 'Pendaftaran baru sedang ditutup sementara oleh Mentor/Owner.'
                  : 'Lengkapi formulir pendaftaran siswa baru di bawah ini, lalu tekan Daftar.')}
              {portalMode === 'mentor' &&
                `Masukkan email akses (${TEST_ACCOUNT.email}) untuk masuk langsung ke halaman Mentor / Owner.`}
            </p>
          </div>
        )}

        {hidePortalTabs && (
          <p className="mb-5 text-xs text-slate-500 dark:text-neutral-400">
            {portalMode === 'active-student' && simpleEmailPinMode
              ? 'Pilih foto atau nama siswa agar Email terisi otomatis (atau ketik Email terdaftar), lalu buat atau masukkan PIN 6 angka dan tekan Sign In.'
              : portalMode === 'applicant'
                ? registrationLocked
                  ? 'Pendaftaran baru sedang ditutup sementara oleh Mentor/Owner.'
                  : 'Lengkapi formulir pendaftaran siswa baru di bawah ini, lalu tekan Daftar.'
                : ''}
          </p>
        )}

        {/* Pilihan Foto / Nama Siswa Aktif (Dipakai bersama oleh Mode Simpel /public & Mode Lengkap /) */}
        {portalMode === 'active-student' &&
          (selectedStudent ? (
            <div className="mb-5 p-4 rounded-2xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                {selectedStudent.photoDataUrl ? (
                  <img
                    src={selectedStudent.photoDataUrl}
                    alt={`Foto ${selectedStudent.name}`}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-white/15 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 border border-[#C81E1E]/25 dark:border-[#E5B94C]/30 flex items-center justify-center font-bold text-sm text-[#B91C1C] dark:text-[#E5B94C] shrink-0">
                    {getInitials(selectedStudent.name)}
                  </div>
                )}
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-bold text-[#1E293B] dark:text-white truncate">
                    {selectedStudent.name}
                  </p>
                  <p className="text-[11px] font-mono text-slate-500 dark:text-neutral-400 truncate">
                    {simpleEmailPinMode
                      ? selectedStudent.studentCode
                      : `${selectedStudent.studentCode} · Batch ${selectedStudent.batch}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedStudentId(null);
                  setEmailInput('');
                  setPinInput('');
                  setConfirmPinInput('');
                  setErrorMessage(null);
                }}
                className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-[11px] font-semibold text-slate-600 dark:text-neutral-300 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] cursor-pointer shrink-0"
              >
                Ganti Siswa
              </button>
            </div>
          ) : (
            students.length > 0 && (
              <div className="mb-5 p-4 rounded-2xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                    <span>Pilih Foto / Nama Siswa ({students.length})</span>
                  </span>
                  <input
                    type="search"
                    value={studentPickerQuery}
                    onChange={(e) => setStudentPickerQuery(e.target.value)}
                    placeholder="Cari nama..."
                    className="w-32 sm:w-36 h-7 px-2.5 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-[11px] text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
                  {filteredPickerStudents.map((stu) => (
                    <button
                      key={stu.id}
                      type="button"
                      onClick={() => handleSelectStudentCard(stu)}
                      className="p-2 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] flex items-center gap-2 text-left transition-colors cursor-pointer min-w-0"
                    >
                      {stu.photoDataUrl ? (
                        <img
                          src={stu.photoDataUrl}
                          alt={stu.name}
                          className="w-8 h-8 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-white/10"
                        />
                      ) : (
                        <span className="w-8 h-8 rounded-lg bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[10px] font-bold text-[#B91C1C] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                          {getInitials(stu.name)}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block text-[11px] font-semibold text-[#1E293B] dark:text-white truncate">
                          {stu.name}
                        </span>
                        <span className="block text-[10px] font-mono text-slate-400 dark:text-neutral-500">
                          {simpleEmailPinMode
                            ? stu.studentCode
                            : `Batch ${stu.batch}`}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )
          ))}

        {/* MODE 1: SISWA AKTIF */}
        {portalMode === 'active-student' && simpleEmailPinMode && (
          <form onSubmit={handleSimpleStudentSignIn} className="space-y-4">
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
                htmlFor="simple-student-email-input"
                className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
              >
                Email Terdaftar{' '}
                <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="simple-student-email-input"
                  type="email"
                  required
                  autoComplete="email"
                  value={emailInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setEmailInput(val);
                    const trimmed = val.trim().toLowerCase();
                    const autoMatched = students.find(
                      (s) => s.email.trim().toLowerCase() === trimmed
                    );
                    setSelectedStudentId(autoMatched ? autoMatched.id : null);
                    if (errorMessage) {
                      setErrorMessage(null);
                      setIsRejectedStudentAttempt(false);
                    }
                  }}
                  placeholder="nama.siswa@gmail.com"
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>
              {simpleMatchedStudent && (
                <div className="mt-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-300 truncate">
                    {simpleMatchedStudent.name} · {simpleMatchedStudent.studentCode}
                  </span>
                  <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 shrink-0">
                    {isSimpleCreatePinNeeded ? 'Buat PIN Baru' : 'PIN Aktif'}
                  </span>
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="simple-student-pin-input"
                  className="text-xs font-semibold text-slate-600 dark:text-neutral-300"
                >
                  {isSimpleCreatePinNeeded
                    ? 'Create PIN (Buat PIN 6 Angka)'
                    : 'Masukkan PIN (6 Angka)'}{' '}
                  <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowPinDigits((v) => !v)}
                  className="text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-neutral-400 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  {showPinDigits ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Sembunyikan</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Lihat</span>
                    </>
                  )}
                </button>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="simple-student-pin-input"
                  type={showPinDigits ? 'text' : 'password'}
                  inputMode="numeric"
                  required
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="6 angka PIN"
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-base font-mono tracking-[0.3em] text-[#1E293B] dark:text-[#E3E3E3] placeholder:tracking-normal placeholder:text-xs placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>
            </div>

            {isSimpleCreatePinNeeded && (
              <div>
                <label
                  htmlFor="simple-student-pin-confirm"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Konfirmasi Create PIN (Ketik Ulang 6 Angka){' '}
                  <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="simple-student-pin-confirm"
                    type={showPinDigits ? 'text' : 'password'}
                    inputMode="numeric"
                    required
                    maxLength={6}
                    value={confirmPinInput}
                    onChange={(e) => {
                      setConfirmPinInput(
                        e.target.value.replace(/\D/g, '').slice(0, 6)
                      );
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="Ulangi 6 angka PIN"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-base font-mono tracking-[0.3em] text-[#1E293B] dark:text-[#E3E3E3] placeholder:tracking-normal placeholder:text-xs placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              <span>
                {isLoading
                  ? 'Memproses...'
                  : isSimpleCreatePinNeeded
                    ? 'Create PIN & Sign In'
                    : 'Sign In'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* MODE 1B: SISWA AKTIF LENGKAP (Batch -> Email -> PIN Modal) */}
        {portalMode === 'active-student' && !simpleEmailPinMode && (
          <>
            <div className="mb-6 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                  Batch Sesuai Data Base (1–10)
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

            <form onSubmit={handleStudentEmailLogin} className="space-y-4">
              {selectedBatch !== 10 && (
                <div>
                  <label
                    htmlFor="student-login-email-input"
                    className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                  >
                    Email Siswa Terdaftar{' '}
                    <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="student-login-email-input"
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEmailInput(val);
                        const trimmed = val.trim().toLowerCase();
                        const autoMatched = students.find(
                          (s) => s.email.trim().toLowerCase() === trimmed
                        );
                        if (autoMatched) {
                          setSelectedStudentId(autoMatched.id);
                          setSelectedBatch(autoMatched.batch);
                        }
                        if (errorMessage) {
                          setErrorMessage(null);
                          setIsRejectedStudentAttempt(false);
                        }
                      }}
                      placeholder="nama.siswa@gmail.com"
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Mail className="w-4 h-4" />
                <span className="whitespace-nowrap">
                  {isLoading
                    ? 'Memproses Login...'
                    : selectedBatch === 10
                      ? 'Masuk Mode Uji Batch 10 (Dengan PIN)'
                      : 'Login dengan Email'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </>
        )}

        {/* MODE 2: PENDAFTAR (Tanpa Pilih Batch/PC, Langsung Form Biodata + Kuota 36) */}
        {portalMode === 'applicant' && (
          <div className="space-y-5">
            {!registrationLocked && !submittedApplicant && (
              <div
                className={`rounded-2xl border px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
                  isRegistrationQuotaFull
                    ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-300/80 dark:border-amber-500/40 text-[#92400E] dark:text-[#FCD34D]'
                    : 'bg-slate-50 dark:bg-[#131314] border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-neutral-300'
                }`}
              >
                <div className="space-y-0.5">
                  <p className="font-bold text-[#1E293B] dark:text-white">
                    {isRegistrationQuotaFull
                      ? `Kuota Pendaftaran Penuh (${REGISTRATION_QUOTA_MAX} / ${REGISTRATION_QUOTA_MAX}) — Masuk Daftar Antrian`
                      : `Kuota Pendaftaran: ${accuracyOrQuotaUsed} / ${REGISTRATION_QUOTA_MAX} Sudah Masuk`}
                  </p>
                  <p className="text-[11px] opacity-90">
                    {isRegistrationQuotaFull
                      ? `Pendaftaran gelombang ini telah penuh. Pendaftar baru ke-${REGISTRATION_QUOTA_MAX + 1} dan seterusnya akan masuk ke daftar antrian.`
                      : `Tersisa ${remainingRegistrationSlots} kuota pendaftaran lagi sebelum masuk ke daftar antrian.`}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full font-mono font-bold tabular-nums text-[11px] whitespace-nowrap self-start sm:self-center ${
                    isRegistrationQuotaFull
                      ? 'bg-amber-200/80 dark:bg-amber-900/60 text-[#92400E] dark:text-[#FDE68A]'
                      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {isRegistrationQuotaFull
                    ? 'Penuh · Antrian'
                    : `Sisa ${remainingRegistrationSlots} Kuota`}
                </span>
              </div>
            )}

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
              <Suspense
                fallback={
                  <div className="py-10 text-center text-xs text-slate-500 dark:text-neutral-400">
                    Memuat formulir pendaftaran...
                  </div>
                }
              >
                <StudentOnboardingView
                  embedded
                  hideBatchAndPc
                  students={students}
                  existingApplicants={existingApplicants}
                  blockedEmails={existingApplicantEmails}
                  onCompleteOnboarding={async (input) => {
                    const saved = await onSubmitApplicant(input);
                    setSubmittedApplicant(saved);
                    setRegistrationResultPopup({
                      name: saved.name,
                      isWaitlist: Boolean(saved.isWaitlist),
                    });
                  }}
                />
              </Suspense>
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
      </div>
      )}

      {/* Dialog Pembuatan & Verifikasi PIN 6 Angka Siswa */}
      {pinDialogStudent && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-pin-modal-title"
        >
          <div className="w-full max-w-[440px] bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </span>
                <div>
                  <h2
                    id="student-pin-modal-title"
                    className="text-base font-bold text-[#1E293B] dark:text-white"
                  >
                    {!pinDialogStudent.accessPin
                      ? 'Buat PIN 6 Angka Siswa'
                      : 'Verifikasi PIN 6 Angka'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-neutral-400">
                    {!pinDialogStudent.accessPin
                      ? 'Buat dan verifikasi 6 angka PIN untuk masuk ke Dashboard Siswa'
                      : 'Masukkan PIN 6 angka Anda untuk masuk ke Dashboard Siswa'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPinDialogStudent(null)}
                aria-label="Tutup dialog PIN siswa"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Ringkasan Identitas Siswa */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 flex items-center gap-3">
              {pinDialogStudent.photoDataUrl ? (
                <img
                  src={pinDialogStudent.photoDataUrl}
                  alt={pinDialogStudent.name}
                  className="w-11 h-11 rounded-xl object-cover border border-slate-200 dark:border-white/15 shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-xl bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-xs font-bold text-[#B91C1C] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                  {getInitials(pinDialogStudent.name)}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1E293B] dark:text-white truncate">
                  {pinDialogStudent.name}
                </p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-neutral-400 truncate">
                  {pinDialogStudent.studentCode} · Batch {pinDialogStudent.batch}
                </p>
              </div>
            </div>

            {pinError && (
              <div
                role="alert"
                className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-200/80 dark:border-red-500/25 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5] flex items-start gap-2"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{pinError}</span>
              </div>
            )}

            <form onSubmit={handlePinDialogSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="student-pin-input"
                    className="block text-xs font-semibold text-slate-600 dark:text-neutral-300"
                  >
                    {!pinDialogStudent.accessPin
                      ? 'Buat PIN (6 Angka)'
                      : 'Masukkan PIN (6 Angka)'}
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPinDigits((v) => !v)}
                    className="text-[11px] font-medium text-slate-500 hover:text-[#1E293B] dark:text-neutral-400 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    {showPinDigits ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Sembunyikan</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Lihat Angka</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="student-pin-input"
                    type={showPinDigits ? 'text' : 'password'}
                    inputMode="numeric"
                    autoFocus
                    required
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                      if (pinError) setPinError(null);
                    }}
                    placeholder="••••••"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-base font-mono tracking-[0.35em] text-[#1E293B] dark:text-[#E3E3E3] placeholder:tracking-normal placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                  />
                </div>
              </div>

              {!pinDialogStudent.accessPin && (
                <div>
                  <label
                    htmlFor="student-pin-confirm-input"
                    className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                  >
                    Verifikasi Ulang PIN (Ketik 6 Angka yang Sama)
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="student-pin-confirm-input"
                      type={showPinDigits ? 'text' : 'password'}
                      inputMode="numeric"
                      required
                      maxLength={6}
                      value={confirmPinInput}
                      onChange={(e) => {
                        setConfirmPinInput(
                          e.target.value.replace(/\D/g, '').slice(0, 6)
                        );
                        if (pinError) setPinError(null);
                      }}
                      placeholder="••••••"
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-base font-mono tracking-[0.35em] text-[#1E293B] dark:text-[#E3E3E3] placeholder:tracking-normal placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <span>
                  {isLoading
                    ? 'Memverifikasi PIN...'
                    : !pinDialogStudent.accessPin
                      ? 'Simpan PIN & Masuk Dashboard Siswa'
                      : 'Verifikasi PIN & Masuk Dashboard Siswa'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Pop-up Konfirmasi Hasil Pendaftaran / Kuota Antrian */}
      {registrationResultPopup && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="registration-result-popup-title"
        >
          <div className="w-full max-w-md bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/15 p-6 sm:p-7 space-y-5 shadow-2xl text-center">
            <div
              className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center ${
                registrationResultPopup.isWaitlist
                  ? 'bg-amber-100 dark:bg-amber-950/50 text-[#B45309] dark:text-[#FCD34D]'
                  : 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {registrationResultPopup.isWaitlist ? (
                <ShieldAlert className="w-7 h-7" />
              ) : (
                <CheckCircle2 className="w-7 h-7" />
              )}
            </div>

            <div className="space-y-2">
              <h2
                id="registration-result-popup-title"
                className="text-lg sm:text-xl font-bold text-[#1E293B] dark:text-white"
              >
                {registrationResultPopup.isWaitlist
                  ? 'Pendaftaran Penuh · Daftar Antrian'
                  : 'Pendaftaran Berhasil'}
              </h2>
              <p className="text-xs font-mono font-semibold text-slate-400 dark:text-neutral-500">
                {registrationResultPopup.name}
              </p>
              <p className="text-sm text-slate-600 dark:text-neutral-200 leading-relaxed pt-1">
                {registrationResultPopup.isWaitlist
                  ? 'Pendaftaran sudah penuh dan siswa masuk ke daftar antrian. Terima kasih.'
                  : 'Selamat pendaftaran berhasil, mohon ditunggu informasi jadwal. Terima kasih.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setRegistrationResultPopup(null)}
              className="w-full h-11 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold cursor-pointer"
            >
              {registrationResultPopup.isWaitlist
                ? 'Mengerti'
                : 'OK, Lihat Kartu ID (KTS)'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
