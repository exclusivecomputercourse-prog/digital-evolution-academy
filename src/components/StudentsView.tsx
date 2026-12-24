import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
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
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import {
  BATCH_LIST,
  MAX_LEVEL,
  ONLINE_BATCH_NUMBER,
  PASSING_SCORE_THRESHOLD,
  formatBatchLabel,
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
import {
  resolveLegacyOrDualEvidence,
  validateProjectEvidenceUrl,
} from '../utils/projectEvidence';
import { useFeatureFlags } from '../config/featureFlags';
import { CompetencyPassportModal } from '../features/competency/CompetencyPassportModal';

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
  onBatchSetScore?: (studentIds: string[], nextScore: number) => void;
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
      setDraft('100');
      if (value !== 100) {
        onCommit(100);
      }
      return;
    }
    const parsed = Number(draft);
    const clamped = Number.isFinite(parsed)
      ? Math.max(0, Math.min(100, Math.round(parsed)))
      : 100;
    setDraft(String(clamped));
    if (clamped !== value) {
      onCommit(clamped);
    }
  };

  const numericDisplay =
    draft === '' ? value : Math.min(100, Math.max(0, Number(draft)));
  const isPassing = numericDisplay >= PASSING_SCORE_THRESHOLD;

  return (
    <div className="inline-flex items-center gap-1.5">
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
        aria-label={`Score ${studentName}`}
        title="Enter score 0–100 (leave empty = default 100)"
        className={`w-14 h-8 px-2 rounded-lg border text-center font-mono text-sm font-semibold tabular-nums bg-white dark:bg-[#1E1F20] focus:outline-none focus:ring-2 focus:ring-[#D99B26]/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
          isPassing
            ? 'border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-400'
            : 'border-slate-200 dark:border-white/15 text-[#B45309] dark:text-[#E5B94C]'
        }`}
      />
      <span className="text-xs font-mono font-semibold text-slate-400 dark:text-neutral-500">
        %
      </span>
      {!disabled && numericDisplay < 100 && (
        <button
          type="button"
          onClick={() => {
            setIsEditing(false);
            setDraft('100');
            onCommit(100);
          }}
          title="Set langsung skor 100%"
          className="h-7 px-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-mono font-bold transition-colors cursor-pointer"
        >
          100
        </button>
      )}
    </div>
  );
};

export const StudentsView: React.FC<StudentsViewProps> = ({
  userRole,
  students,
  initialBatchFilter,
  onVerifyGraduation,
  onVerifyStudentTask,
  onVerifyAllReadyTasks,
  onSetScore,
  onBatchSetScore,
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
  const [passportStudentId, setPassportStudentId] = useState<string | null>(
    null
  );
  const flags = useFeatureFlags();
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

  if (userRole !== 'mentor') {
    return (
      <div className="max-w-xl bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-8 space-y-5">
        <div className="w-11 h-11 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.14] text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#1E293B] dark:text-white">
            Mentor Panel (Student Data &amp; Evaluation)
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-neutral-400 leading-relaxed">
            This panel is reserved for the Mentor role to manage the student roster, verify level graduation (≥90%), and update public report cards.
          </p>
        </div>
        <button
          type="button"
          onClick={onSwitchToMentor}
          className="h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          Switch to Mentor Mode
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
        ? `${student.name} (${student.studentCode}) graduated Level 10 — all skills are now unlocked in the Parent Portal.`
        : `${student.name} (${student.studentCode}) verified and promoted to Level ${student.level + 1}. Public report card updated.`,
    });
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white">
            Mentor Panel — Student Data &amp; Evaluation
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 dark:text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, school, email..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
            />
          </div>

          <button
            type="button"
            onClick={onOpenApplicants}
            className="h-10 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ClipboardList className="w-4 h-4" />
            <span>Database</span>
          </button>
        </div>
      </section>

      {/* Exclusive Google Drive Core Storage Config */}
      <section
        aria-label="Exclusive Core Drive Settings"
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
                Core Capture Drive ({EXCLUSIVE_DRIVE_ACCOUNT})
              </p>
              <p className="text-xs text-slate-600 dark:text-neutral-300 mt-0.5">
                {isDriveConnected
                  ? 'Connected — every student "Submit" action automatically saves capture screenshots to their folder in Exclusive Google Drive.'
                  : 'Not connected — captures are currently stored in the LMS. Add a Google Apps Script Web App URL to auto-save to each student folder in Exclusive Drive.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDrivePanelOpen((o) => !o)}
            className="h-9 px-3.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-xs font-semibold text-[#1E293B] dark:text-[#E3E3E3] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{drivePanelOpen ? 'Close Settings' : 'Configure Core Drive'}</span>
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
                  Google Apps Script Web App URL (Account {EXCLUSIVE_DRIVE_ACCOUNT})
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
                  Core Drive Folder ID (Optional — leave empty to auto-create &ldquo;DEA Drive Inti Siswa&rdquo;)
                </label>
                <input
                  id="drive-root-folder-id"
                  type="text"
                  value={driveFolderInput}
                  onChange={(e) => {
                    setDriveFolderInput(e.target.value);
                    setDriveSavedNotice(null);
                  }}
                  placeholder="Example: 1AbCdEfGhIjKlMnOpQrStUvWxYz"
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
                        ? 'Core Drive configuration saved.'
                        : 'Core Drive URL cleared (local LMS storage mode).'
                    );
                  }}
                  className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold cursor-pointer"
                >
                  Save Core Drive Connection
                </button>

                <button
                  type="button"
                  onClick={() => setDriveScriptOpen((prev) => !prev)}
                  className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] text-xs font-semibold text-[#1E293B] dark:text-neutral-200 cursor-pointer"
                >
                  {driveScriptOpen
                    ? 'Hide Apps Script Code'
                    : 'View & Copy Apps Script Code'}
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
                    Google Apps Script Code (Deploy as Web App on {EXCLUSIVE_DRIVE_ACCOUNT})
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
                    <span>{copiedScript ? 'Copied!' : 'Copy Code'}</span>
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

      {/* Filter Per Batch (1–10) + Quick Filter "Pending Tasks" */}
      <section
        className="flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="Filter Student Batch"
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
          All Batches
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
          <span>Pending Tasks ({pendingStudentCount})</span>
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
              {formatBatchLabel(batchNum)}
            </button>
          );
        })}

        {(() => {
          const upgradableStudents = filteredStudents.filter(
            (s) => !s.graduated && s.score < 100
          );
          if (upgradableStudents.length === 0) return null;
          return (
            <button
              type="button"
              onClick={() => {
                const targetIds = upgradableStudents.map((s) => s.id);
                if (onBatchSetScore) {
                  onBatchSetScore(targetIds, 100);
                } else {
                  targetIds.forEach((id) => onSetScore(id, 100));
                }
                setLastVerified({
                  studentId: targetIds[0],
                  message: `Default 100% score applied to ${targetIds.length} active students in this filter.`,
                });
              }}
              className="ml-auto h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Set Default Score 100 ({upgradableStudents.length} Students)</span>
            </button>
          );
        })()}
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
              <span>Check in Parent Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setLastVerified(null)}
              className="text-emerald-700/80 dark:text-emerald-400/80 hover:underline cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Live Ask Mentor Calls from Students */}
      {helpRequestStudents.length > 0 && (
        <section className="rounded-2xl border border-[#C81E1E]/40 dark:border-[#E5B94C]/45 bg-red-50/75 dark:bg-[#C81E1E]/[0.1] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#C81E1E] dark:text-[#E5B94C]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Ask Mentor Requests ({helpRequestStudents.length} Students Requesting Help)
              </span>
            </div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">
              Sent directly from the &ldquo;Ask Mentor&rdquo; button in the student practice lab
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
                      ? ` — Question: "${stu.helpRequest.note}"`
                      : ' — Needs direct guidance at their PC.'}
                  </p>
                </div>

                {onResolveMentorHelp && (
                  <button
                    type="button"
                    onClick={() => onResolveMentorHelp(stu.id)}
                    className="h-8 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer self-start sm:self-center"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark as Helped</span>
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
              No registered students yet
            </p>
            <p className="text-sm text-slate-500 dark:text-neutral-400 max-w-md mx-auto">
              Verify new applicants via the Registrations menu to assign students to a Lab Batch &amp; PC.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenApplicants}
                className="h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ClipboardList className="w-4 h-4" />
                <span>Open Database</span>
              </button>
            </div>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
              No students match this filter
            </p>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Try disabling the Pending Tasks filter, selecting All Batches, or changing your search keyword.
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
              Show All Students
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-xs font-semibold text-slate-500 dark:text-neutral-400">
                  <th className="py-4 pl-6 pr-4 whitespace-nowrap">Student &amp; School</th>
                  <th className="py-4 px-4 whitespace-nowrap">Email &amp; Phone</th>
                  <th className="py-4 px-4 whitespace-nowrap">PC</th>
                  <th className="py-4 px-4 whitespace-nowrap">Level</th>
                  <th className="py-4 px-4 whitespace-nowrap">Typing</th>
                  <th className="py-4 px-4 whitespace-nowrap">Log &amp; Submitted Work</th>
                  <th className="py-4 px-4 whitespace-nowrap">Score</th>
                  <th className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                    Actions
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
                  let badgeText = 'Not Started';

                  if (student.helpRequest) {
                    badgeStyle =
                      'bg-red-100 dark:bg-red-950/50 text-[#C81E1E] dark:text-[#FCA5A5] border-[#C81E1E]/40';
                    badgeText = `Ask Mentor · ${student.helpRequest.code}`;
                  } else if (pendingTasks.length > 0) {
                    badgeStyle =
                      'bg-amber-100 dark:bg-amber-950/50 text-[#B45309] dark:text-[#FCD34D] border-amber-300/90 dark:border-amber-500/40';
                    badgeText = `Pending Last Week (${pendingTasks.length})`;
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
                                {' · '}{formatBatchLabel(student.batch)}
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
                          {student.batch === ONLINE_BATCH_NUMBER || student.learningMode === 'online'
                            ? 'Online'
                            : `PC-${String(student.pcNumber).padStart(2, '0')}`}
                        </td>

                        <td className="py-3.5 px-4 font-mono font-semibold tabular-nums text-[#1E293B] dark:text-white whitespace-nowrap">
                          <div>
                            {isGraduated ? 'Graduated (10/10)' : `Level ${student.level}`}
                          </div>
                          <div className="text-[11px] font-normal text-slate-500 dark:text-neutral-400">
                            Attendance {computeStudentAttendance(student).percentage}% ({computeStudentAttendance(student).attendedSessions}× login)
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
                                {student.lastTypingSession.predicate} ({student.lastTypingSession.accuracy}% accuracy)
                              </div>
                            </div>
                          ) : !isTypingScoredLevel(student.level) ? (
                            <div className="space-y-0.5">
                              <div className="text-xs font-medium text-slate-600 dark:text-neutral-300">
                                Basic Tutor (L1–3)
                              </div>
                              <div className="text-[11px] text-slate-400 dark:text-neutral-500">
                                Unscored
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 dark:text-neutral-500">
                              No practice yet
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
                                  View Work / Open Submissions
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
                                  title={`Verify Task ${nextReadyTask.stepIndex + 1} so student can proceed to the next task in the same session`}
                                  className="h-6 px-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>
                                    Verify Task {nextReadyTask.stepIndex + 1} ✓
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
                                Graduated Report →
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={!canVerify}
                                onClick={() => handleVerifyClick(student)}
                                title={
                                  canVerify
                                    ? `Verify Level ${student.level} graduation`
                                    : `Level-up requirement: Level ${student.level} Tasks (${levelSummary.submittedOrVerifiedCount}/${levelSummary.totalTasks}), ${
                                        levelSummary.quizPassed ? 'Quiz Passed' : 'Quiz not passed'
                                      }, Score ≥ ${PASSING_SCORE_THRESHOLD}%`
                                }
                                className={`h-9 px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                                  canVerify
                                    ? 'bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] cursor-pointer'
                                    : 'bg-slate-100 dark:bg-white/[0.05] text-slate-400 dark:text-neutral-500 cursor-not-allowed'
                                }`}
                              >
                                {canVerify
                                  ? 'Verify Pass (≥90%)'
                                  : !levelSummary.allTasksReadyOrVerified
                                    ? `Tasks ${levelSummary.submittedOrVerifiedCount}/${levelSummary.totalTasks}`
                                    : !levelSummary.quizPassed
                                      ? 'Quiz Pending'
                                      : 'Below 90%'}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Delete ${student.name} permanently? (To move this student back to New Applicants without deleting, use Seat Planner instead.)`
                                  )
                                ) {
                                  onDeleteStudent(student.id);
                                }
                              }}
                              aria-label={`Delete ${student.name}`}
                              title="Delete student"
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
                                  Birth Place &amp; Date
                                </p>
                                <p className="mt-0.5 font-medium text-[#1E293B] dark:text-neutral-200">
                                  {student.birthPlace},{' '}
                                  {formatBirthDate(student.birthDate)}
                                </p>
                              </div>
                              <div>
                                <p className="text-slate-400 dark:text-neutral-500">
                                  School &amp; Grade
                                </p>
                                <p className="mt-0.5 font-medium text-[#1E293B] dark:text-neutral-200">
                                  {student.schoolOrigin} · Grade {student.gradeClass}
                                </p>
                              </div>
                              <div>
                                <p className="text-slate-400 dark:text-neutral-500">
                                  Phone / WhatsApp
                                </p>
                                <p className="mt-0.5 font-mono tabular-nums font-medium text-[#1E293B] dark:text-neutral-200">
                                  {student.phoneNumber}
                                </p>
                              </div>
                              <div>
                                <p className="text-slate-400 dark:text-neutral-500">
                                  Full Address
                                </p>
                                <p className="mt-0.5 font-medium text-[#1E293B] dark:text-neutral-200">
                                  {student.address}
                                </p>
                              </div>
                            </div>

                            {student.lastTypingSession && (
                              <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.06] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                                <span className="font-semibold text-slate-600 dark:text-neutral-300">
                                  Touch Typing Warm-up:
                                </span>
                                <span className="font-mono tabular-nums text-[#1E293B] dark:text-neutral-200">
                                  Best: {student.bestTypingWpm ?? student.lastTypingSession.wpm} WPM ({student.bestTypingScore ?? student.lastTypingSession.score}%)
                                </span>
                                <span className="font-mono tabular-nums text-slate-500 dark:text-neutral-400">
                                  Last Session: {student.lastTypingSession.wpm} WPM · Accuracy {student.lastTypingSession.accuracy}% · Score {student.lastTypingSession.score}/100 ({student.lastTypingSession.predicate})
                                </span>
                                <span className="text-slate-400 dark:text-neutral-500 tabular-nums">
                                  Total Sessions: {student.typingHistoryCount ?? 1}×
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
                      ? 'Graduated 10/10'
                      : `Level ${reviewingStudent.level}`}
                  </span>
                </div>
                <h2
                  id="mentor-review-modal-title"
                  className="text-lg sm:text-xl font-bold text-[#1E293B] dark:text-white truncate"
                >
                  Work Log &amp; Submissions — {reviewingStudent.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Latest Status:{' '}
                  <strong className="text-[#1E293B] dark:text-neutral-200">
                    {reviewingStudent.liveActivity?.label ?? 'Not Started'}
                  </strong>
                  {reviewingStudent.liveActivity?.updatedAt &&
                    ` (${formatActivityClock(reviewingStudent.liveActivity.updatedAt)} WIB)`}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {flags.competencyPassport && userRole === 'mentor' && (
                  <button
                    type="button"
                    onClick={() => setPassportStudentId(reviewingStudent.id)}
                    className="h-9 px-3 rounded-xl border border-[#C81E1E]/40 dark:border-[#E5B94C]/45 bg-[#C81E1E]/10 dark:bg-[#E5B94C]/10 hover:bg-[#C81E1E]/20 dark:hover:bg-[#E5B94C]/20 text-[#B91C1C] dark:text-[#E5B94C] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <BookOpenCheck className="w-3.5 h-3.5" />
                    <span>Paspor Kompetensi</span>
                  </button>
                )}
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
                      <span>Verify All Tasks</span>
                    </button>
                  )}

                <button
                  type="button"
                  onClick={() => setReviewingStudentId(null)}
                  aria-label="Close student log"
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
                    <span>Touch Typing Warm-up:</span>
                  </span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-neutral-300">
                    Best {reviewingStudent.bestTypingWpm ?? reviewingStudent.lastTypingSession.wpm} WPM ({reviewingStudent.bestTypingScore ?? reviewingStudent.lastTypingSession.score}%) · Last session {reviewingStudent.lastTypingSession.accuracy}% accuracy ({reviewingStudent.lastTypingSession.predicate})
                  </span>
                </div>
              )}

              {/* End-of-Level Quiz Results Summary inside Review Modal */}
              {reviewingStudent.quizResults &&
                Object.values(reviewingStudent.quizResults).length > 0 && (
                  <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] p-4 space-y-2 text-xs">
                    <p className="font-semibold text-[#1E293B] dark:text-white">
                      Level Comprehension Quiz Evaluation (Multiple Choice):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {Object.values(reviewingStudent.quizResults)
                        .sort((a, b) => a.level - b.level)
                        .map((qr) => (
                          <span
                            key={`mentor-quiz-L${qr.level}`}
                            className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 font-mono tabular-nums text-[#1E293B] dark:text-neutral-200"
                          >
                            Level {qr.level}: <strong className="text-[#C81E1E] dark:text-[#E5B94C]">{qr.score}%</strong> ({qr.correctCount}/{qr.totalQuestions} · +{qr.bonusPointsAwarded} pts)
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
                    No lab practice task activity yet
                  </p>
                  <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-md mx-auto">
                    When a student clicks &ldquo;Start&rdquo;, saves an answer, or submits a project link in the Practice Room, logs and outputs appear here live.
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
                    const evidenceResolution = resolveLegacyOrDualEvidence(sub);
                    const isLocalUnsynced =
                      sub.projectEvidence?.storageConfirmed === false ||
                      sub.projectEvidence?.spreadsheet?.syncStatus === 'sync_failed' ||
                      sub.projectEvidence?.document?.syncStatus === 'sync_failed';

                    const subStatusBadge =
                      sub.status === 'lulus'
                        ? {
                            label: 'Passed (≥90%)',
                            cls: 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30',
                          }
                        : isLocalUnsynced
                          ? {
                              label: 'Belum Tersinkron (Cek Bukti)',
                              cls: 'bg-amber-100 dark:bg-amber-950/50 text-[#B45309] dark:text-[#FCD34D] border-amber-300/80 dark:border-amber-500/40',
                            }
                          : sub.status === 'pending_minggu_lalu'
                            ? {
                                label: 'Pending Last Week',
                                cls: 'bg-amber-100 dark:bg-amber-950/50 text-[#B45309] dark:text-[#FCD34D] border-amber-300/80 dark:border-amber-500/40',
                              }
                            : sub.status === 'siap_dinilai'
                              ? {
                                  label: 'Ready for Review',
                                  cls: 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30',
                                }
                              : sub.status === 'sedang_dikerjakan'
                                ? {
                                    label: 'In Progress',
                                    cls: 'bg-amber-50 dark:bg-amber-950/35 text-[#B45309] dark:text-[#E5B94C] border-amber-200/80 dark:border-[#E5B94C]/30',
                                  }
                                : {
                                    label: 'Not Started',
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
                                  ? `Level ${sub.level} · Project / Exam`
                                  : `Level ${sub.level} · Task ${sub.stepIndex + 1}`}
                              </span>
                              {evidenceResolution.mode === 'legacy_single' && (
                                <span className="px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-white/10 text-[10px] font-sans font-semibold text-slate-700 dark:text-neutral-200">
                                  {evidenceResolution.legacyLabel}
                                </span>
                              )}
                              {sub.startedAt && (
                                <span className="text-slate-400 dark:text-neutral-500">
                                  Started {formatActivityClock(sub.startedAt)}
                                </span>
                              )}
                              {sub.submittedAt && (
                                <span className="text-emerald-700 dark:text-emerald-400">
                                  · Submitted {formatActivityClock(sub.submittedAt)}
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
                                title="Verify this task so the student can immediately proceed to the next task/session"
                                className="h-7 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Verify Task ✓</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Dual Evidence Inspector (Level 3 Spreadsheet + Google Docs) */}
                        {evidenceResolution.mode === 'dual' && evidenceResolution.evidence && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {(
                              [
                                {
                                  slotKey: 'spreadsheet' as const,
                                  title: 'Bukti 1 · Google Spreadsheet',
                                  slotData: evidenceResolution.evidence.spreadsheet,
                                },
                                {
                                  slotKey: 'document' as const,
                                  title: 'Bukti 2 · Google Docs',
                                  slotData: evidenceResolution.evidence.document,
                                },
                              ] as const
                            ).map(({ slotKey, title, slotData }) => {
                              const slotPreviewKey = `${subKey}-${slotKey}`;
                              const slotUrlCheck = slotData?.workUrl
                                ? validateProjectEvidenceUrl(slotData.workUrl, slotKey)
                                : undefined;
                              const slotEmbedUrl = slotData?.workUrl
                                ? toGoogleEmbedPreviewUrl(slotData.workUrl)
                                : null;
                              const isSlotPreviewOpen = previewKey === slotPreviewKey;
                              return (
                                <div
                                  key={slotKey}
                                  className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5 space-y-2.5"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                                      {title}
                                    </p>
                                    <span
                                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                                        slotData?.syncStatus === 'sync_failed'
                                          ? 'bg-red-50 dark:bg-red-950/35 text-[#B91C1C] dark:text-[#FCA5A5] border-red-300/70'
                                          : slotData?.type
                                            ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-300/70'
                                            : 'bg-slate-100 dark:bg-white/10 text-slate-500 border-slate-200'
                                      }`}
                                    >
                                      {slotData?.syncStatus === 'synced'
                                        ? 'Tersinkron ✓'
                                        : slotData?.syncStatus === 'sync_failed'
                                          ? 'Gagal Sinkron'
                                          : slotData?.type
                                            ? 'Tersimpan ✓'
                                            : 'Kosong'}
                                    </span>
                                  </div>

                                  {slotData?.isGenericDriveLink && (
                                    <p className="text-[11px] font-medium text-amber-800 dark:text-amber-300 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-300/70 rounded-lg px-2.5 py-1.5">
                                      {slotData.serviceWarning ??
                                        'Tautan Drive umum — cek jenis file sebelum memberi nilai.'}
                                    </p>
                                  )}

                                  {slotData?.captureDataUrl && (
                                    <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#131314]">
                                      <img
                                        src={slotData.captureDataUrl}
                                        alt={`${title} oleh ${reviewingStudent.name}`}
                                        className="w-full max-h-56 object-contain mx-auto"
                                      />
                                    </div>
                                  )}

                                  {slotData?.driveFileUrl && (
                                    <a
                                      href={slotData.driveFileUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="h-7 px-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-[11px] font-semibold inline-flex items-center gap-1"
                                    >
                                      <span>Open Capture in Drive</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}

                                  {slotData?.workUrl && (
                                    <div className="space-y-2">
                                      <p className="text-[11px] font-mono text-slate-600 dark:text-neutral-300 break-all">
                                        {slotData.workUrl}
                                      </p>
                                      <div className="flex flex-wrap items-center gap-2">
                                        {slotEmbedUrl && slotUrlCheck?.valid && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setPreviewKey(
                                                isSlotPreviewOpen ? null : slotPreviewKey
                                              )
                                            }
                                            className="h-7 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 text-[11px] font-semibold text-[#1E293B] dark:text-neutral-200 inline-flex items-center gap-1 cursor-pointer"
                                          >
                                            <Eye className="w-3 h-3" />
                                            <span>
                                              {isSlotPreviewOpen ? 'Close Preview' : 'Preview'}
                                            </span>
                                          </button>
                                        )}
                                        <a
                                          href={slotData.workUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="h-7 px-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-[11px] font-semibold inline-flex items-center gap-1"
                                        >
                                          <span>Open Work</span>
                                          <ExternalLink className="w-3 h-3" />
                                        </a>
                                      </div>
                                      {isSlotPreviewOpen && slotEmbedUrl && (
                                        <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-white/10">
                                          <iframe
                                            src={slotEmbedUrl}
                                            title={`${title} preview`}
                                            className="w-full h-56"
                                          />
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {!slotData?.captureDataUrl &&
                                    !slotData?.workUrl &&
                                    !slotData?.driveFileUrl && (
                                      <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                                        Belum ada berkas/tautan tersimpan pada slot ini.
                                      </p>
                                    )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Capture Screenshot Bukti Tugas (Paste / Drive Exclusive) */}
                        {evidenceResolution.mode !== 'dual' && sub.captureDataUrl && (
                          <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <p className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1.5">
                                <Camera className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                                <span>Student Task Capture Proof</span>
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
                                    <span>Student Folder</span>
                                  </a>
                                )}
                                {sub.driveFileUrl && (
                                  <a
                                    href={sub.driveFileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="h-7 px-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-[11px] font-semibold inline-flex items-center gap-1"
                                  >
                                    <span>Open in Exclusive Drive</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            </div>

                            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#131314]">
                              <img
                                src={sub.captureDataUrl}
                                alt={`Task proof capture ${sub.stepIndex + 1} by ${reviewingStudent.name}`}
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
                              <span>Student Answer / Reflection / Prompt</span>
                            </p>
                            <p className="text-sm text-[#1E293B] dark:text-[#E3E3E3] whitespace-pre-wrap leading-relaxed">
                              {sub.answerText}
                            </p>
                          </div>
                        )}

                        {/* Submitted Work URL + Direct Open & Drive Preview */}
                        {evidenceResolution.mode !== 'dual' && sub.workUrl && (
                          <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                              <div className="min-w-0 space-y-0.5">
                                <p className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1.5">
                                  <Link2 className="w-3.5 h-3.5" />
                                  <span>Student Work Link</span>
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
                                        ? 'Close Preview'
                                        : 'Drive Preview'}
                                    </span>
                                  </button>
                                )}

                                <a
                                  href={sub.workUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="h-8 px-3 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                                >
                                  <span>Open Work</span>
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </div>

                            {isPreviewOpen && embedUrl && (
                              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#131314]">
                                <iframe
                                  src={embedUrl}
                                  title={`Work preview ${reviewingStudent.name} Task ${sub.stepIndex + 1}`}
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
                  Mentor Score:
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
                    title="Close session: unsubmitted tasks or score < 90% will automatically be marked Pending Last Week"
                    className="h-9 px-3.5 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-950/35 text-[#B45309] dark:text-[#FCD34D] text-xs font-semibold hover:bg-amber-100 dark:hover:bg-amber-950/55 transition-colors cursor-pointer"
                  >
                    Close Session (Mark Pending)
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
                          ? `Graduate Level ${reviewingStudent.level}`
                          : `Complete Tasks (${modalSummary.submittedOrVerifiedCount}/${modalSummary.totalTasks}), Quiz, and Score ≥ ${PASSING_SCORE_THRESHOLD}% before leveling up`
                      }
                      className={`h-9 px-4 rounded-xl text-xs font-semibold transition-colors ${
                        modalSummary.canGraduateLevel
                          ? 'bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] cursor-pointer'
                          : 'bg-slate-200 dark:bg-white/[0.06] text-slate-400 dark:text-neutral-500 cursor-not-allowed'
                      }`}
                    >
                      {modalSummary.canGraduateLevel
                        ? `Verify Pass (≥${PASSING_SCORE_THRESHOLD}%)`
                        : !modalSummary.allTasksReadyOrVerified
                          ? `Tasks ${modalSummary.submittedOrVerifiedCount}/${modalSummary.totalTasks}`
                          : !modalSummary.quizPassed
                            ? 'Level Quiz Pending'
                            : `Verify Pass (≥${PASSING_SCORE_THRESHOLD}%)`}
                    </button>
                  );
                })()}

                <button
                  type="button"
                  onClick={() => setReviewingStudentId(null)}
                  className="h-9 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-700 dark:text-neutral-200 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {flags.competencyPassport &&
        userRole === 'mentor' &&
        passportStudentId && (() => {
          const passportTarget =
            students.find((s) => s.id === passportStudentId) ?? null;
          if (!passportTarget) return null;
          return (
            <CompetencyPassportModal
              key={passportTarget.id}
              student={passportTarget}
              viewerRole="mentor"
              onClose={() => setPassportStudentId(null)}
            />
          );
        })()}
    </div>
  );
};
