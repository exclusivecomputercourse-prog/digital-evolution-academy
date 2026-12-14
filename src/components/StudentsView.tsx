import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  HardDrive,
  Keyboard,
  Link2,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import {
  BATCH_LIST,
  MAX_LEVEL,
  PASSING_SCORE_THRESHOLD,
} from '../data/mockData';
import { isTypingScoredLevel } from '../data/typingData';
import {
  EXCLUSIVE_DRIVE_ACCOUNT,
  EXCLUSIVE_DRIVE_APPS_SCRIPT,
  loadExclusiveDriveConfig,
  saveExclusiveDriveConfig,
} from '../services/driveStorage';
import {
  BatchNumber,
  StudentRecord,
  StudentTaskSubmission,
  UserRole,
} from '../types/lms';
import {
  computeStudentAttendance,
  getStudentLevelTaskSummary,
  getStudentPendingTasks,
  getStudentTaskSubmissionsList,
} from '../utils/taskStatus';

interface StudentsViewProps {
  userRole: UserRole;
  students: StudentRecord[];
  initialBatchFilter: BatchNumber | 'all';
  allowNewRegistration: boolean;
  onToggleAllowRegistration: () => void;
  onVerifyGraduation: (studentId: string) => void;
  onVerifyStudentTask?: (
    studentId: string,
    level: number,
    stepIndex: number
  ) => void;
  onVerifyAllReadyTasks?: (studentId: string) => void;
  onSetScore: (studentId: string, nextScore: number) => void;
  onMarkSessionPending: (studentId: string) => void;
  onResolveMentorHelp?: (studentId: string) => void;
  onDeleteStudent: (studentId: string) => void;
  onSwitchToMentor: () => void;
  onOpenApplicants: () => void;
  onViewPublicReport: (studentId: string) => void;
}

function formatBirthDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  const monthIdx = Number(parts[1]) - 1;
  return `${Number(parts[2])} ${months[monthIdx] ?? parts[1]} ${parts[0]}`;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function formatActivityClock(iso?: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function toGoogleEmbedPreviewUrl(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl);
    if (
      u.hostname.includes('docs.google.com') ||
      u.hostname.includes('drive.google.com')
    ) {
      if (u.pathname.includes('/folders/')) {
        const folderMatch = u.pathname.match(/\/folders\/([a-zA-Z0-9_-]+)/);
        if (folderMatch?.[1]) {
          return `https://drive.google.com/embeddedfolderview?id=${folderMatch[1]}#list`;
        }
      }
      return rawUrl.replace(/\/(edit|view|copy)(\?.*)?$/i, '/preview');
    }
    return null;
  } catch {
    return null;
  }
}

interface MentorScoreInputProps {
  value: number;
  studentName: string;
  disabled?: boolean;
  onCommit: (nextScore: number) => void;
}

/** Direct numeric score entry (0–100) for mentors instead of +/- steppers. */
const MentorScoreInput: React.FC<MentorScoreInputProps> = ({
  value,
  studentName,
  disabled,
  onCommit,
}) => {
  const [draft, setDraft] = useState<string>(String(value));
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setDraft(String(value));
    }
  }, [value, isEditing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/[^0-9]/g, '');
    if (digits === '') {
      setDraft('');
      return;
    }
    const clamped = Math.min(100, Number(digits));
    setDraft(String(clamped));
    onCommit(clamped);
  };

  const handleBlur = () => {
    setIsEditing(false);
    if (draft.trim() === '') {
      setDraft(String(value));
      return;
    }
    const parsed = Number(draft);
    const clamped = Number.isFinite(parsed)
      ? Math.max(0, Math.min(100, Math.round(parsed)))
      : value;
    setDraft(String(clamped));
    if (clamped !== value) {
      onCommit(clamped);
    }
  };

  const numericDisplay =
    draft === '' ? value : Math.min(100, Math.max(0, Number(draft)));
  const isPassing = numericDisplay >= PASSING_SCORE_THRESHOLD;

  return (
    <div className="inline-flex items-center gap-1">
      <input
        type="text"
        inputMode="numeric"
        maxLength={3}
        disabled={disabled}
        value={draft}
        onFocus={(e) => {
          setIsEditing(true);
          e.currentTarget.select();
        }}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.currentTarget.blur();
          } else if (e.key === 'Escape') {
            setDraft(String(value));
            setIsEditing(false);
            e.currentTarget.blur();
          }
        }}
        aria-label={`Skor ${studentName}`}
        title="Ketik angka skor 0–100"
        className={`w-14 h-8 px-2 rounded-lg border text-center font-mono text-sm font-semibold tabular-nums bg-white dark:bg-[#1E1F20] focus:outline-none focus:ring-2 focus:ring-[#D99B26]/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
          isPassing
            ? 'border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-400'
            : 'border-slate-200 dark:border-white/15 text-[#B45309] dark:text-[#E5B94C]'
        }`}
      />
      <span className="text-xs font-mono font-semibold text-slate-400 dark:text-neutral-500">
        %
      </span>
    </div>
  );
};

export const StudentsView: React.FC<StudentsViewProps> = ({
  userRole,
  students,
  initialBatchFilter,
  allowNewRegistration,
  onToggleAllowRegistration,
  onVerifyGraduation,
  onVerifyStudentTask,
  onVerifyAllReadyTasks,
  onSetScore,
  onMarkSessionPending,
  onResolveMentorHelp,
  onDeleteStudent,
  onSwitchToMentor,
  onOpenApplicants,
  onViewPublicReport,
}) => {
  const [selectedBatch, setSelectedBatch] = useState<BatchNumber | 'all'>(
    initialBatchFilter
  );
  const [pendingOnly, setPendingOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(
    null
  );
  const [reviewingStudentId, setReviewingStudentId] = useState<string | null>(
    null
  );
  const [previewKey, setPreviewKey] = useState<string | null>(null);
  const [lastVerified, setLastVerified] = useState<{
    studentId: string;
    message: string;
  } | null>(null);
  const [drivePanelOpen, setDrivePanelOpen] = useState(false);
  const [driveScriptOpen, setDriveScriptOpen] = useState(false);
  const [driveWebhookInput, setDriveWebhookInput] = useState(
    () => loadExclusiveDriveConfig().webhookUrl
  );
  const [driveFolderInput, setDriveFolderInput] = useState(
    () => loadExclusiveDriveConfig().rootFolderId
  );
  const [driveSavedNotice, setDriveSavedNotice] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);

  const isDriveConnected = Boolean(driveWebhookInput.trim());

  const reviewingStudent = useMemo(
    () =>
      reviewingStudentId
        ? students.find((s) => s.id === reviewingStudentId) ?? null
        : null,
    [students, reviewingStudentId]
  );

  const reviewingSubmissions = useMemo<StudentTaskSubmission[]>(
    () => getStudentTaskSubmissionsList(reviewingStudent),
    [reviewingStudent]
  );

  React.useEffect(() => {
    setSelectedBatch(initialBatchFilter);
  }, [initialBatchFilter]);

  const pendingStudentCount = useMemo(
    () =>
      students.filter((s) => getStudentPendingTasks(s).length > 0).length,
    [students]
  );

  const helpRequestStudents = useMemo(
    () => students.filter((s) => Boolean(s.helpRequest)),
    [students]
  );

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students
      .filter((s) =>
        selectedBatch === 'all' ? true : s.batch === selectedBatch
      )
      .filter((s) =>
        pendingOnly ? getStudentPendingTasks(s).length > 0 : true
      )
      .filter((s) => {
        if (!q) return true;
        const pcLabel = `pc-${String(s.pcNumber).padStart(2, '0')}`;
        return (
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.studentCode.toLowerCase().includes(q) ||
          s.schoolOrigin.toLowerCase().includes(q) ||
          s.phoneNumber.toLowerCase().includes(q) ||
          pcLabel.includes(q)
        );
      })
      .sort((a, b) => a.batch - b.batch || a.pcNumber - b.pcNumber);
  }, [students, selectedBatch, pendingOnly, searchQuery]);

  const readyCount = useMemo(
    () =>
      filteredStudents.filter(
        (s) => getStudentLevelTaskSummary(s).canGraduateLevel
      ).length,
    [filteredStudents]
  );

  if (userRole !== 'mentor') {
    return (
      <div className="max-w-xl bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-8 space-y-5">
        <div className="w-11 h-11 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.14] text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#1E293B] dark:text-white">
            Panel Mentor (Data & Evaluasi Siswa)
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-neutral-400 leading-relaxed">
            Panel ini khusus peran Mentor untuk mengelola daftar siswa, memverifikasi kelulusan (≥90%), dan memperbarui rapor di Halaman Publik.
          </p>
        </div>
        <button
          type="button"
          onClick={onSwitchToMentor}
          className="h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          Beralih ke Mode Mentor
        </button>
      </div>
    );
  }

  const handleVerifyClick = (student: StudentRecord) => {
    onVerifyGraduation(student.id);
    const isFinalLevel = student.level >= MAX_LEVEL;
    setLastVerified({
      studentId: student.id,
      message: isFinalLevel
        ? `${student.name} (${student.studentCode}) lulus Level 10 — seluruh kemampuan terbuka di Portal Orang Tua.`
        : `${student.name} (${student.studentCode}) diverifikasi lulus dan naik ke Level ${student.level + 1}. Rapor publik diperbarui.`,
    });
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white">
            Panel Mentor — Data & Evaluasi Siswa
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-neutral-400 tabular-nums">
            {filteredStudents.length} siswa ditampilkan · {readyCount} siap verifikasi lulus (≥{PASSING_SCORE_THRESHOLD}%) · {pendingStudentCount} memiliki tugas pending
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 dark:text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, sekolah, email..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
            />
          </div>

          <button
            type="button"
            onClick={onOpenApplicants}
            className="h-10 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ClipboardList className="w-4 h-4" />
            <span>Data Base</span>
          </button>
        </div>
      </section>

      {/* Kontrol Keamanan Whitelist Email Login Lab Praktik */}
      <section
        aria-label="Kontrol Whitelist Login Lab Praktik"
        className={`rounded-2xl border p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          !allowNewRegistration
            ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
            : 'bg-amber-50/80 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50'
        }`}
      >
        <div className="flex items-start sm:items-center gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              !allowNewRegistration
                ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
            }`}
          >
            {!allowNewRegistration ? (
              <ShieldCheck className="w-4 h-4" />
            ) : (
              <Unlock className="w-4 h-4" />
            )}
          </div>
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
              {!allowNewRegistration
                ? `Whitelist Aktif (${students.length} Email Siswa Terdaftar)`
                : 'Mode Pendaftaran Siswa Baru Terbuka'}
            </p>
            <p className="text-xs text-slate-600 dark:text-neutral-300 mt-0.5">
              {!allowNewRegistration
                ? 'Login email di luar daftar siswa (termasuk uji coba akun orang tua) otomatis ditolak sebelum masuk Lab Praktik.'
                : 'Email baru saat ini diizinkan mendaftar mandiri dan langsung masuk ke Whitelist setelah mengisi data siswa.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleAllowRegistration}
          className={`h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            !allowNewRegistration
              ? 'bg-white dark:bg-[#1E1F20] text-[#1E293B] dark:text-[#E3E3E3] border border-slate-200 dark:border-white/10 hover:border-amber-400'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
          }`}
        >
          {!allowNewRegistration ? (
            <>
              <Unlock className="w-3.5 h-3.5" />
              <span>Buka Pendaftaran Siswa Baru</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" />
              <span>Kunci Mode Whitelist</span>
            </>
          )}
        </button>
      </section>

      {/* Pengaturan Drive Inti Penyimpanan Capture (Akun Exclusive) */}
      <section
        aria-label="Pengaturan Drive Inti Exclusive"
        className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1E1F20] p-4 sm:px-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isDriveConnected
                  ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-[#131314] text-slate-500 dark:text-neutral-400'
              }`}
            >
              <HardDrive className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                Drive Inti Capture Tugas ({EXCLUSIVE_DRIVE_ACCOUNT})
              </p>
              <p className="text-xs text-slate-600 dark:text-neutral-300 mt-0.5">
                {isDriveConnected
                  ? 'Terhubung — setiap tombol "Kirim" siswa otomatis menyimpan gambar capture ke folder anak di Google Drive Exclusive.'
                  : 'Belum dihubungkan — saat ini capture tersimpan di LMS. Pasang URL Web App Google Apps Script untuk simpan otomatis ke folder masing-masing anak di Drive Exclusive.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDrivePanelOpen((o) => !o)}
            className="h-9 px-3.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-xs font-semibold text-[#1E293B] dark:text-[#E3E3E3] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{drivePanelOpen ? 'Tutup Pengaturan' : 'Atur Drive Inti'}</span>
            {drivePanelOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {drivePanelOpen && (
          <div className="pt-4 border-t border-slate-100 dark:border-white/[0.07] space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="drive-webapp-url"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1"
                >
                  URL Web App Google Apps Script (Akun {EXCLUSIVE_DRIVE_ACCOUNT})
                </label>
                <input
                  id="drive-webapp-url"
                  type="url"
                  value={driveWebhookInput}
                  onChange={(e) => {
                    setDriveWebhookInput(e.target.value);
                    setDriveSavedNotice(null);
                  }}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-mono text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>

              <div>
                <label
                  htmlFor="drive-root-folder-id"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1"
                >
                  ID Folder Drive Inti (Opsional — kosongkan untuk auto buat &ldquo;DEA Drive Inti Siswa&rdquo;)
                </label>
                <input
                  id="drive-root-folder-id"
                  type="text"
                  value={driveFolderInput}
                  onChange={(e) => {
                    setDriveFolderInput(e.target.value);
                    setDriveSavedNotice(null);
                  }}
                  placeholder="Contoh: 1AbCdEfGhIjKlMnOpQrStUvWxYz"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-mono text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    saveExclusiveDriveConfig({
                      webhookUrl: driveWebhookInput,
                      rootFolderId: driveFolderInput,
                    });
                    setDriveSavedNotice(
                      driveWebhookInput.trim()
                        ? 'Konfigurasi Drive Inti berhasil disimpan.'
                        : 'URL Drive Inti dikosongkan (mode simpan LMS lokal).'
                    );
                  }}
                  className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold cursor-pointer"
                >
                  Simpan Koneksi Drive Inti
                </button>

                <button
                  type="button"
                  onClick={() => setDriveScriptOpen((prev) => !prev)}
                  className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] text-xs font-semibold text-[#1E293B] dark:text-neutral-200 cursor-pointer"
                >
                  {driveScriptOpen
                    ? 'Sembunyikan Kode Apps Script'
                    : 'Lihat & Salin Kode Apps Script'}
                </button>
              </div>

              {driveSavedNotice && (
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {driveSavedNotice}
                </span>
              )}
            </div>

            {driveScriptOpen && (
              <div className="rounded-xl bg-slate-900 text-slate-100 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-amber-300">
                    Kode Google Apps Script (Deploy sebagai Web App di akun {EXCLUSIVE_DRIVE_ACCOUNT})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(EXCLUSIVE_DRIVE_APPS_SCRIPT);
                      setCopiedScript(true);
                      window.setTimeout(() => setCopiedScript(false), 2000);
                    }}
                    className="h-7 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{copiedScript ? 'Tersalin!' : 'Salin Kode'}</span>
                  </button>
                </div>
                <pre className="text-[11px] font-mono overflow-x-auto max-h-60 leading-relaxed text-slate-200">
                  {EXCLUSIVE_DRIVE_APPS_SCRIPT}
                </pre>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Filter Per Batch (1–10) + Filter Cepat "Tugas Pending" */}
      <section
        className="flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="Filter Batch Siswa"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedBatch === 'all' && !pendingOnly}
          onClick={() => {
            setSelectedBatch('all');
            setPendingOnly(false);
          }}
          className={`h-9 px-3.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
            selectedBatch === 'all' && !pendingOnly
              ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
              : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
          }`}
        >
          Semua Batch
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={pendingOnly}
          onClick={() => setPendingOnly((prev) => !prev)}
          className={`h-9 px-3.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            pendingOnly
              ? 'bg-[#D97706] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#D97706] dark:border-[#E5B94C]'
              : 'bg-amber-50/90 dark:bg-amber-950/25 text-[#B45309] dark:text-[#FCD34D] border-amber-300/80 dark:border-amber-500/35 hover:border-amber-400'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Tugas Pending ({pendingStudentCount})</span>
        </button>

        {BATCH_LIST.map((batchNum) => {
          const active = selectedBatch === batchNum;
          return (
            <button
              key={batchNum}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedBatch(batchNum)}
              className={`h-9 px-3.5 rounded-xl text-xs font-semibold tabular-nums border transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                  : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              Batch {batchNum}
            </button>
          );
        })}
      </section>

      {/* Verification Confirmation Toast */}
      {lastVerified && (
        <div
          role="status"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-500/25 text-xs font-medium text-emerald-800 dark:text-emerald-300"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{lastVerified.message}</span>
          </span>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onViewPublicReport(lastVerified.studentId)}
              className="inline-flex items-center gap-1 font-semibold text-emerald-900 dark:text-emerald-200 hover:underline cursor-pointer whitespace-nowrap"
            >
              <span>Cek di Halaman Orang Tua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setLastVerified(null)}
              className="text-emerald-700/80 dark:text-emerald-400/80 hover:underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Panggilan Tanya Mentor Langsung dari Siswa */}
      {helpRequestStudents.length > 0 && (
        <section className="rounded-2xl border border-[#C81E1E]/40 dark:border-[#E5B94C]/45 bg-red-50/75 dark:bg-[#C81E1E]/[0.1] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#C81E1E] dark:text-[#E5B94C]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Panggilan Tanya Mentor ({helpRequestStudents.length} Siswa Meminta Bantuan)
              </span>
            </div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">
              Dikirim langsung dari tombol &ldquo;Tanya Mentor&rdquo; pada modul belajar siswa
            </span>
          </div>

          <div className="space-y-2">
            {helpRequestStudents.map((stu) => (
              <div
                key={stu.id}
                className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1E1F20] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                    {stu.name}{' '}
                    <span className="font-mono text-xs text-[#C81E1E] dark:text-[#E5B94C]">
                      (PC-{String(stu.pcNumber).padStart(2, '0')} · Batch {stu.batch})
                    </span>{' '}
                    · {stu.helpRequest?.code}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-neutral-300">
                    {stu.helpRequest?.taskTitle}
                    {stu.helpRequest?.note
                      ? ` — Pertanyaan: "${stu.helpRequest.note}"`
                      : ' — Membutuhkan penjelasan langsung di meja PC.'}
                  </p>
                </div>

                {onResolveMentorHelp && (
                  <button
                    type="button"
                    onClick={() => onResolveMentorHelp(stu.id)}
                    className="h-8 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer self-start sm:self-center"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Tandai Sudah Dibantu</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Students Table or Clean Empty State */}
      <section className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] overflow-hidden">
        {students.length === 0 ? (
          <div className="p-12 sm:p-16 text-center space-y-4">
            <p className="text-base font-bold text-[#1E293B] dark:text-white">
              Belum ada data siswa terdaftar
            </p>
            <p className="text-sm text-slate-500 dark:text-neutral-400 max-w-md mx-auto">
              Verifikasi pendaftar baru melalui menu Data Base untuk memasukkan siswa ke Batch &amp; PC Lab.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenApplicants}
                className="h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ClipboardList className="w-4 h-4" />
                <span>Buka Data Base</span>
              </button>
            </div>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
              Tidak ada siswa pada filter ini
            </p>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Coba matikan filter Tugas Pending, pilih Semua Batch, atau ubah kata kunci pencarian.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedBatch('all');
                setPendingOnly(false);
                setSearchQuery('');
              }}
              className="h-9 px-4 rounded-xl bg-slate-900 dark:bg-white/10 text-white text-xs font-semibold cursor-pointer"
            >
              Tampilkan Semua Siswa
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-xs font-semibold text-slate-500 dark:text-neutral-400">
                  <th className="py-4 pl-6 pr-4 whitespace-nowrap">Siswa &amp; Sekolah</th>
                  <th className="py-4 px-4 whitespace-nowrap">Email &amp; HP</th>
                  <th className="py-4 px-4 whitespace-nowrap">PC</th>
                  <th className="py-4 px-4 whitespace-nowrap">Level</th>
                  <th className="py-4 px-4 whitespace-nowrap">Mengetik</th>
                  <th className="py-4 px-4 whitespace-nowrap">Log &amp; Hasil Pekerjaan</th>
                  <th className="py-4 px-4 whitespace-nowrap">Skor</th>
                  <th className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] text-sm">
                {filteredStudents.map((student) => {
                  const isGraduated = Boolean(student.graduated);
                  const levelSummary = getStudentLevelTaskSummary(student);
                  const canVerify = levelSummary.canGraduateLevel;
                  const isExpanded = expandedStudentId === student.id;
                  const pendingTasks = getStudentPendingTasks(student);
                  const allSubmissions = getStudentTaskSubmissionsList(student);
                  const readyTasks = allSubmissions.filter(
                    (t) => t.status === 'siap_dinilai' && t.level === student.level
                  );
                  const readyCountTasks = allSubmissions.filter(
                    (t) => t.status === 'siap_dinilai'
                  ).length;
                  const nextReadyTask =
                    [...readyTasks].sort((a, b) => a.stepIndex - b.stepIndex)[0] ??
                    null;

                  const activity = student.liveActivity;
                  const activityTime = formatActivityClock(activity?.updatedAt);

                  let badgeStyle =
                    'bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-neutral-400 border-slate-200/80 dark:border-white/10';
                  let badgeText = 'Belum Mulai';

                  if (student.helpRequest) {
                    badgeStyle =
                      'bg-red-100 dark:bg-red-950/50 text-[#C81E1E] dark:text-[#FCA5A5] border-[#C81E1E]/40';
                    badgeText = `Tanya Mentor · ${student.helpRequest.code}`;
                  } else if (pendingTasks.length > 0) {
                    badgeStyle =
                      'bg-amber-100 dark:bg-amber-950/50 text-[#B45309] dark:text-[#FCD34D] border-amber-300/90 dark:border-amber-500/40';
                    badgeText = `Pending Minggu Lalu (${pendingTasks.length})`;
                  } else if (activity?.kind === 'help') {
                    badgeStyle =
                      'bg-red-100 dark:bg-red-950/50 text-[#C81E1E] dark:text-[#FCA5A5] border-[#C81E1E]/40';
                    badgeText = activity.label;
                  } else if (activity?.kind === 'ready') {
                    badgeStyle =
                      'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30';
                    badgeText = activity.label;
                  } else if (activity?.kind === 'working') {
                    badgeStyle =
                      'bg-amber-50 dark:bg-amber-950/35 text-[#B45309] dark:text-[#E5B94C] border-amber-200/80 dark:border-[#E5B94C]/30';
                    badgeText = activity.label;
                  } else if (activity?.kind === 'typing') {
                    badgeStyle =
                      'bg-sky-50 dark:bg-sky-950/35 text-sky-700 dark:text-sky-300 border-sky-200/80 dark:border-sky-500/30';
                    badgeText = activity.label;
                  }

                  return (
                    <React.Fragment key={student.id}>
                      <tr className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                        <td className="py-3.5 pl-6 pr-4">
                          <div className="flex items-center gap-3.5">
                            {student.photoDataUrl ? (
                              <img
                                src={student.photoDataUrl}
                                alt={`Passfoto ${student.name}`}
                                referrerPolicy="no-referrer"
                                className="w-10 h-12 rounded-lg object-cover border border-slate-200 dark:border-white/10 shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-12 rounded-lg bg-slate-100 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 text-xs font-bold text-slate-600 dark:text-neutral-300 flex items-center justify-center shrink-0">
                                {getInitials(student.name)}
                              </div>
                            )}

                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedStudentId(
                                    isExpanded ? null : student.id
                                  )
                                }
                                className="inline-flex items-center gap-1.5 font-semibold text-[#1E293B] dark:text-white hover:text-[#C81E1E] dark:hover:text-[#E5B94C] transition-colors cursor-pointer text-left"
                              >
                                <span>{student.name}</span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                                )}
                              </button>
                              <div className="text-xs text-slate-500 dark:text-neutral-400 tabular-nums">
                                <span className="font-mono font-medium">
                                  {student.studentCode}
                                </span>
                                {' · '}Batch {student.batch}
                                {' · '}
                                {student.schoolOrigin} ({student.gradeClass})
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="text-sm text-slate-700 dark:text-neutral-200">
                            {student.email}
                          </div>
                          <div className="text-xs font-mono tabular-nums text-slate-400 dark:text-neutral-500">
                            {student.phoneNumber}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 font-mono text-xs font-medium tabular-nums text-slate-700 dark:text-neutral-200 whitespace-nowrap">
                          PC-{String(student.pcNumber).padStart(2, '0')}
                        </td>

                        <td className="py-3.5 px-4 font-mono font-semibold tabular-nums text-[#1E293B] dark:text-white whitespace-nowrap">
                          <div>
                            {isGraduated ? 'Lulus (10/10)' : `Level ${student.level}`}
                          </div>
                          <div className="text-[11px] font-normal text-slate-500 dark:text-neutral-400">
                            Absensi {computeStudentAttendance(student).percentage}% ({computeStudentAttendance(student).attendedSessions}× login)
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {student.lastTypingSession ? (
                            <div className="space-y-0.5">
                              <div className="font-mono text-xs font-semibold tabular-nums text-[#1E293B] dark:text-white">
                                {student.bestTypingWpm ?? student.lastTypingSession.wpm} WPM ·{' '}
                                <span className="text-[#C81E1E] dark:text-[#E5B94C]">
                                  {student.bestTypingScore ?? student.lastTypingSession.score}%
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-neutral-400">
                                {student.lastTypingSession.predicate} ({student.lastTypingSession.accuracy}% akurasi)
                              </div>
                            </div>
                          ) : !isTypingScoredLevel(student.level) ? (
                            <div className="space-y-0.5">
                              <div className="text-xs font-medium text-slate-600 dark:text-neutral-300">
                                Tutor Dasar (L1–3)
                              </div>
                              <div className="text-[11px] text-slate-400 dark:text-neutral-500">
                                Tanpa scoring
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 dark:text-neutral-500">
                              Belum latihan
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${badgeStyle}`}
                              >
                                {pendingTasks.length > 0 && (
                                  <AlertTriangle className="w-3 h-3 shrink-0" />
                                )}
                                <span>{badgeText}</span>
                                {activityTime && pendingTasks.length === 0 && (
                                  <span className="font-mono opacity-80">
                                    · {activityTime}
                                  </span>
                                )}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setPreviewKey(null);
                                  setReviewingStudentId(student.id);
                                }}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>
                                  Lihat Jawaban / Buka Karya
                                  {readyCountTasks > 0
                                    ? ` (${readyCountTasks})`
                                    : allSubmissions.length > 0
                                      ? ` (${allSubmissions.length})`
                                      : ''}
                                </span>
                              </button>

                              {onVerifyStudentTask && nextReadyTask && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onVerifyStudentTask(
                                      student.id,
                                      nextReadyTask.level,
                                      nextReadyTask.stepIndex
                                    )
                                  }
                                  title={`Verifikasi Tugas ${nextReadyTask.stepIndex + 1} agar siswa bisa lanjut ke tugas berikutnya di sesi yang sama`}
                                  className="h-6 px-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>
                                    Verifikasi Tugas {nextReadyTask.stepIndex + 1} ✓
                                  </span>
                                </button>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <MentorScoreInput
                            value={student.score}
                            studentName={student.name}
                            disabled={isGraduated}
                            onCommit={(nextScore) =>
                              onSetScore(student.id, nextScore)
                            }
                          />
                        </td>

                        <td className="py-3.5 pl-4 pr-6 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            {isGraduated ? (
                              <button
                                type="button"
                                onClick={() => onViewPublicReport(student.id)}
                                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                              >
                                Rapor Lulus →
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={!canVerify}
                                onClick={() => handleVerifyClick(student)}
                                title={
                                  canVerify
                                    ? `Verifikasi kelulusan Level ${student.level}`
                                    : `Syarat naik level: Tugas Level ${student.level} (${levelSummary.submittedOrVerifiedCount}/${levelSummary.totalTasks}), ${
                                        levelSummary.quizPassed ? 'Kuis Lulus' : 'Kuis belum lulus'
                                      }, Skor ≥ ${PASSING_SCORE_THRESHOLD}%`
                                }
                                className={`h-9 px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                                  canVerify
                                    ? 'bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] cursor-pointer'
                                    : 'bg-slate-100 dark:bg-white/[0.05] text-slate-400 dark:text-neutral-500 cursor-not-allowed'
                                }`}
                              >
                                {canVerify
                                  ? 'Verifikasi Lulus (≥90%)'
                                  : !levelSummary.allTasksReadyOrVerified
                                    ? `Tugas ${levelSummary.submittedOrVerifiedCount}/${levelSummary.totalTasks}`
                                    : !levelSummary.quizPassed
                                      ? 'Kuis Belum Lulus'
                                      : 'Belum ≥90%'}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => onDeleteStudent(student.id)}
                              aria-label={`Hapus ${student.name}`}
                              title="Hapus siswa"
                              className="w-9 h-9 rounded-xl border border-slate-200/80 dark:border-white/[0.08] text-slate-400 hover:text-[#C81E1E] dark:hover:text-[#EF5350] hover:bg-red-50/70 dark:hover:bg-red-950/25 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Biodata Detail Row */}
                      {isExpanded && (
                        <tr className="bg-slate-50/70 dark:bg-[#131314]/60">
                          <td colSpan={8} className="px-6 py-4 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                              <div>
                                <p className="text-slate-400 dark:text-neutral-500">
                                  Tempat, Tanggal Lahir
                                </p>
                                <p className="mt-0.5 font-medium text-[#1E293B] dark:text-neutral-200">
                                  {student.birthPlace},{' '}
                                  {formatBirthDate(student.birthDate)}
                                </p>
                              </div>
                              <div>
                                <p className="text-slate-400 dark:text-neutral-500">
                                  Asal Sekolah &amp; Kelas
                                </p>
                                <p className="mt-0.5 font-medium text-[#1E293B] dark:text-neutral-200">
                                  {student.schoolOrigin} · Kelas {student.gradeClass}
                                </p>
                              </div>
                              <div>
                                <p className="text-slate-400 dark:text-neutral-500">
                                  Nomor HP / WhatsApp
                                </p>
                                <p className="mt-0.5 font-mono tabular-nums font-medium text-[#1E293B] dark:text-neutral-200">
                                  {student.phoneNumber}
                                </p>
                              </div>
                              <div>
                                <p className="text-slate-400 dark:text-neutral-500">
                                  Alamat Lengkap
                                </p>
                                <p className="mt-0.5 font-medium text-[#1E293B] dark:text-neutral-200">
                                  {student.address}
                                </p>
                              </div>
                            </div>

                            {student.lastTypingSession && (
                              <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.06] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                                <span className="font-semibold text-slate-600 dark:text-neutral-300">
                                  Pemanasan Mengetik 10 Jari:
                                </span>
                                <span className="font-mono tabular-nums text-[#1E293B] dark:text-neutral-200">
                                  Tertinggi: {student.bestTypingWpm ?? student.lastTypingSession.wpm} WPM ({student.bestTypingScore ?? student.lastTypingSession.score}%)
                                </span>
                                <span className="font-mono tabular-nums text-slate-500 dark:text-neutral-400">
                                  Sesi Terakhir: {student.lastTypingSession.wpm} WPM · Akurasi {student.lastTypingSession.accuracy}% · Skor {student.lastTypingSession.score}/100 ({student.lastTypingSession.predicate})
                                </span>
                                <span className="text-slate-400 dark:text-neutral-500 tabular-nums">
                                  Total Sesi: {student.typingHistoryCount ?? 1}×
                                </span>
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal Log Aktivitas & Review Hasil Pekerjaan Siswa */}
      {reviewingStudent && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mentor-review-modal-title"
          onClick={() => setReviewingStudentId(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[88vh] bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-start justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-slate-500 dark:text-neutral-400">
                  <span className="font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
                    {reviewingStudent.studentCode}
                  </span>
                  <span>·</span>
                  <span>Batch {reviewingStudent.batch}</span>
                  <span>·</span>
                  <span>PC-{String(reviewingStudent.pcNumber).padStart(2, '0')}</span>
                  <span>·</span>
                  <span>
                    {reviewingStudent.graduated
                      ? 'Lulus 10/10'
                      : `Level ${reviewingStudent.level}`}
                  </span>
                </div>
                <h2
                  id="mentor-review-modal-title"
                  className="text-lg sm:text-xl font-bold text-[#1E293B] dark:text-white truncate"
                >
                  Log &amp; Hasil Pekerjaan — {reviewingStudent.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Status Terkini:{' '}
                  <strong className="text-[#1E293B] dark:text-neutral-200">
                    {reviewingStudent.liveActivity?.label ?? 'Belum Mulai'}
                  </strong>
                  {reviewingStudent.liveActivity?.updatedAt &&
                    ` (${formatActivityClock(reviewingStudent.liveActivity.updatedAt)} WIB)`}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {onVerifyAllReadyTasks &&
                  reviewingSubmissions.some(
                    (s) => s.status === 'siap_dinilai' || s.status === 'pending_minggu_lalu'
                  ) && (
                    <button
                      type="button"
                      onClick={() => onVerifyAllReadyTasks(reviewingStudent.id)}
                      className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Verifikasi Semua Tugas</span>
                    </button>
                  )}

                <button
                  type="button"
                  onClick={() => setReviewingStudentId(null)}
                  aria-label="Tutup log siswa"
                  className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Typing Summary Banner inside Review Modal */}
              {reviewingStudent.lastTypingSession && (
                <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="inline-flex items-center gap-2 font-semibold text-[#1E293B] dark:text-white">
                    <Keyboard className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                    <span>Pemanasan Mengetik 10 Jari:</span>
                  </span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-neutral-300">
                    Tertinggi {reviewingStudent.bestTypingWpm ?? reviewingStudent.lastTypingSession.wpm} WPM ({reviewingStudent.bestTypingScore ?? reviewingStudent.lastTypingSession.score}%) · Sesi terakhir {reviewingStudent.lastTypingSession.accuracy}% akurasi ({reviewingStudent.lastTypingSession.predicate})
                  </span>
                </div>
              )}

              {/* End-of-Level Quiz Results Summary inside Review Modal */}
              {reviewingStudent.quizResults &&
                Object.values(reviewingStudent.quizResults).length > 0 && (
                  <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] p-4 space-y-2 text-xs">
                    <p className="font-semibold text-[#1E293B] dark:text-white">
                      Evaluasi Kuis Pemahaman Materi (Pilihan Ganda):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {Object.values(reviewingStudent.quizResults)
                        .sort((a, b) => a.level - b.level)
                        .map((qr) => (
                          <span
                            key={`mentor-quiz-L${qr.level}`}
                            className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 font-mono tabular-nums text-[#1E293B] dark:text-neutral-200"
                          >
                            Level {qr.level}: <strong className="text-[#C81E1E] dark:text-[#E5B94C]">{qr.score}%</strong> ({qr.correctCount}/{qr.totalQuestions} · +{qr.bonusPointsAwarded} poin)
                          </span>
                        ))}
                    </div>
                  </div>
                )}

              {/* Submitted / In-Progress / Pending Tasks List */}
              {reviewingSubmissions.length === 0 ? (
                <div className="py-10 text-center space-y-2 rounded-2xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06]">
                  <Clock className="w-6 h-6 text-slate-400 mx-auto" />
                  <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
                    Belum ada aktivitas tugas praktik
                  </p>
                  <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-md mx-auto">
                    Saat siswa menekan tombol &ldquo;Kerjakan&rdquo;, menyimpan jawaban, atau mengirim tautan karya di Ruang Praktik, log dan hasilnya muncul di sini secara langsung.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviewingSubmissions.map((sub) => {
                    const subKey = `L${sub.level}-S${sub.stepIndex}`;
                    const embedUrl = sub.workUrl
                      ? toGoogleEmbedPreviewUrl(sub.workUrl)
                      : null;
                    const isPreviewOpen = previewKey === subKey;

                    const subStatusBadge =
                      sub.status === 'lulus'
                        ? {
                            label: 'Lulus (≥90%)',
                            cls: 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30',
                          }
                        : sub.status === 'pending_minggu_lalu'
                          ? {
                              label: 'Pending Minggu Lalu',
                              cls: 'bg-amber-100 dark:bg-amber-950/50 text-[#B45309] dark:text-[#FCD34D] border-amber-300/80 dark:border-amber-500/40',
                            }
                          : sub.status === 'siap_dinilai'
                            ? {
                                label: 'Siap Dinilai',
                                cls: 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30',
                              }
                            : sub.status === 'sedang_dikerjakan'
                              ? {
                                  label: 'Sedang Dikerjakan',
                                  cls: 'bg-amber-50 dark:bg-amber-950/35 text-[#B45309] dark:text-[#E5B94C] border-amber-200/80 dark:border-[#E5B94C]/30',
                                }
                              : {
                                  label: 'Belum Mulai',
                                  cls: 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-neutral-400 border-slate-200/80 dark:border-white/10',
                                };

                    return (
                      <div
                        key={subKey}
                        className="rounded-xl bg-slate-50/90 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.07] p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
                              <span className="font-bold text-[#C81E1E] dark:text-[#E5B94C]">
                                {sub.stepIndex >= 4
                                  ? `Level ${sub.level} · Project Lanjutan`
                                  : `Level ${sub.level} · Tugas ${sub.stepIndex + 1}`}
                              </span>
                              {sub.startedAt && (
                                <span className="text-slate-400 dark:text-neutral-500">
                                  Mulai {formatActivityClock(sub.startedAt)}
                                </span>
                              )}
                              {sub.submittedAt && (
                                <span className="text-emerald-700 dark:text-emerald-400">
                                  · Dikirim {formatActivityClock(sub.submittedAt)}
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-medium text-[#1E293B] dark:text-white">
                              {sub.taskText}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <span
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 ${subStatusBadge.cls}`}
                            >
                              {subStatusBadge.label}
                            </span>

                            {onVerifyStudentTask && sub.status !== 'lulus' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onVerifyStudentTask(
                                    reviewingStudent.id,
                                    sub.level,
                                    sub.stepIndex
                                  )
                                }
                                title="Verifikasi tugas ini agar siswa langsung dapat melanjutkan ke tugas/pertemuan berikutnya di sesi yang sama"
                                className="h-7 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Verifikasi Tugas ✓</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Capture Screenshot Bukti Tugas (Paste / Drive Exclusive) */}
                        {sub.captureDataUrl && (
                          <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <p className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1.5">
                                <Camera className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                                <span>Bukti Capture Tugas Siswa</span>
                              </p>

                              <div className="flex flex-wrap items-center gap-2">
                                {sub.driveFolderUrl && (
                                  <a
                                    href={sub.driveFolderUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="h-7 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 text-[11px] font-semibold text-[#1E293B] dark:text-neutral-200 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] inline-flex items-center gap-1"
                                  >
                                    <FolderOpen className="w-3 h-3" />
                                    <span>Folder Anak</span>
                                  </a>
                                )}
                                {sub.driveFileUrl && (
                                  <a
                                    href={sub.driveFileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="h-7 px-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-[11px] font-semibold inline-flex items-center gap-1"
                                  >
                                    <span>Buka di Drive Exclusive</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            </div>

                            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#131314]">
                              <img
                                src={sub.captureDataUrl}
                                alt={`Capture bukti tugas ${sub.stepIndex + 1} oleh ${reviewingStudent.name}`}
                                className="w-full max-h-80 object-contain mx-auto"
                              />
                            </div>
                          </div>
                        )}

                        {/* Legacy Text Answer (if present from older sessions) */}
                        {sub.answerText && (
                          <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5 space-y-1">
                            <p className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5" />
                              <span>Jawaban / Refleksi / Prompt Siswa</span>
                            </p>
                            <p className="text-sm text-[#1E293B] dark:text-[#E3E3E3] whitespace-pre-wrap leading-relaxed">
                              {sub.answerText}
                            </p>
                          </div>
                        )}

                        {/* Submitted Work URL + Direct Open & Drive Preview */}
                        {sub.workUrl && (
                          <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                              <div className="min-w-0 space-y-0.5">
                                <p className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1.5">
                                  <Link2 className="w-3.5 h-3.5" />
                                  <span>Tautan Hasil Karya Siswa</span>
                                </p>
                                <p className="text-xs font-mono text-slate-700 dark:text-neutral-200 truncate">
                                  {sub.workUrl}
                                </p>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                {embedUrl && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewKey(isPreviewOpen ? null : subKey)
                                    }
                                    className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-semibold text-[#1E293B] dark:text-neutral-200 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>
                                      {isPreviewOpen
                                        ? 'Tutup Pratinjau'
                                        : 'Pratinjau Drive'}
                                    </span>
                                  </button>
                                )}

                                <a
                                  href={sub.workUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="h-8 px-3 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                                >
                                  <span>Buka Karya</span>
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </div>

                            {isPreviewOpen && embedUrl && (
                              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#131314]">
                                <iframe
                                  src={embedUrl}
                                  title={`Pratinjau karya ${reviewingStudent.name} Tugas ${sub.stepIndex + 1}`}
                                  className="w-full h-72"
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Footer: Quick Mentor Scoring, Close Session Pending & Graduation Control */}
            <div className="px-6 py-4 border-t border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314]/70 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs">
                <span className="text-slate-500 dark:text-neutral-400">
                  Penilaian Mentor:
                </span>
                <MentorScoreInput
                  value={reviewingStudent.score}
                  studentName={reviewingStudent.name}
                  disabled={Boolean(reviewingStudent.graduated)}
                  onCommit={(nextScore) =>
                    onSetScore(reviewingStudent.id, nextScore)
                  }
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!reviewingStudent.graduated && (
                  <button
                    type="button"
                    onClick={() => onMarkSessionPending(reviewingStudent.id)}
                    title="Tutup sesi pertemuan: tugas belum kirim atau skor < 90% otomatis ditandai Pending Minggu Lalu"
                    className="h-9 px-3.5 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-950/35 text-[#B45309] dark:text-[#FCD34D] text-xs font-semibold hover:bg-amber-100 dark:hover:bg-amber-950/55 transition-colors cursor-pointer"
                  >
                    Tutup Sesi (Tandai Pending)
                  </button>
                )}

                {!reviewingStudent.graduated && (() => {
                  const modalSummary = getStudentLevelTaskSummary(reviewingStudent);
                  return (
                    <button
                      type="button"
                      disabled={!modalSummary.canGraduateLevel}
                      onClick={() => {
                        handleVerifyClick(reviewingStudent);
                        setReviewingStudentId(null);
                      }}
                      title={
                        modalSummary.canGraduateLevel
                          ? `Luluskan Level ${reviewingStudent.level}`
                          : `Lengkapi Tugas (${modalSummary.submittedOrVerifiedCount}/${modalSummary.totalTasks}), Kuis, dan Skor ≥ ${PASSING_SCORE_THRESHOLD}% sebelum naik level`
                      }
                      className={`h-9 px-4 rounded-xl text-xs font-semibold transition-colors ${
                        modalSummary.canGraduateLevel
                          ? 'bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] cursor-pointer'
                          : 'bg-slate-200 dark:bg-white/[0.06] text-slate-400 dark:text-neutral-500 cursor-not-allowed'
                      }`}
                    >
                      {modalSummary.canGraduateLevel
                        ? `Verifikasi Lulus (≥${PASSING_SCORE_THRESHOLD}%)`
                        : !modalSummary.allTasksReadyOrVerified
                          ? `Tugas Baru ${modalSummary.submittedOrVerifiedCount}/${modalSummary.totalTasks}`
                          : !modalSummary.quizPassed
                            ? 'Kuis Level Belum Lulus'
                            : `Verifikasi Lulus (≥${PASSING_SCORE_THRESHOLD}%)`}
                    </button>
                  );
                })()}

                <button
                  type="button"
                  onClick={() => setReviewingStudentId(null)}
                  className="h-9 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-700 dark:text-neutral-200 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
