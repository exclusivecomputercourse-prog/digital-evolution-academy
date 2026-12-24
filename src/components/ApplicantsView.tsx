import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  ClipboardList,
  Database,
  Download,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  BATCH_LIST,
  BATCH_TIME_MAP,
  CURRICULUM_LEVELS,
  MAX_LAB_PC,
  ONLINE_BATCH_NUMBER,
  formatBatchLabel,
} from '../data/mockData';
import { ApplicantRecord, BatchNumber, StudentRecord } from '../types/lms';
import {
  evaluateStudentSubscription,
  formatSubscriptionDateId,
} from '../utils/subscription';

const ASSIGNABLE_BATCHES: BatchNumber[] = [
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  ONLINE_BATCH_NUMBER,
];

interface ApplicantsViewProps {
  applicants: ApplicantRecord[];
  students: StudentRecord[];
  initialSubMenu?: 'pendaftar' | 'database-siswa';
  onVerifyApplicant: (applicantId: string) => void;
  onAssignApplicantToBatch: (
    applicantId: string,
    assignment: { batch: BatchNumber; pcNumber: number; initialLevel: number }
  ) => void;
  onDeleteApplicant: (applicantId: string) => void;
  onViewPublicReport?: (studentId: string) => void;
  onRenewSubscription?: (studentId: string) => void;
  onDeleteStudent?: (studentId: string) => void;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function computeAgeFromBirthDate(birthDate?: string): number | null {
  if (!birthDate) return null;
  const trimmed = birthDate.trim();
  let year: number;
  let month: number;
  let day: number;
  const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const dmyMatch = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
  } else if (dmyMatch) {
    day = Number(dmyMatch[1]);
    month = Number(dmyMatch[2]);
    year = Number(dmyMatch[3]);
  } else {
    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) return null;
    year = parsed.getFullYear();
    month = parsed.getMonth() + 1;
    day = parsed.getDate();
  }
  const now = new Date();
  let age = now.getFullYear() - year;
  const mDiff = now.getMonth() + 1 - month;
  if (mDiff < 0 || (mDiff === 0 && now.getDate() < day)) {
    age -= 1;
  }
  return age >= 0 && age <= 120 ? age : null;
}

export const ApplicantsView: React.FC<ApplicantsViewProps> = ({
  applicants,
  students,
  initialSubMenu,
  onVerifyApplicant,
  onAssignApplicantToBatch,
  onDeleteApplicant,
  onViewPublicReport,
  onRenewSubscription,
  onDeleteStudent,
}) => {
  const [activeSubMenu, setActiveSubMenu] = useState<
    'pendaftar' | 'database-siswa'
  >(
    initialSubMenu ?? (applicants.length > 0 ? 'pendaftar' : 'database-siswa')
  );

  useEffect(() => {
    if (initialSubMenu) {
      setActiveSubMenu(initialSubMenu);
    }
  }, [initialSubMenu]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'verified'>(
    'all'
  );
  const [studentQuery, setStudentQuery] = useState('');
  const [studentModeTab, setStudentModeTab] = useState<'offline' | 'online'>(
    'offline'
  );
  const [batchFilter, setBatchFilter] = useState<BatchNumber | 'all'>('all');
  const [draftAssignments, setDraftAssignments] = useState<
    Record<string, { batch: BatchNumber; pcNumber: number; initialLevel: number }>
  >({});
  const [previewProof, setPreviewProof] = useState<{
    name: string;
    studentCode?: string;
    learningMode?: 'online' | 'offline' | 'voucher' | 'vip';
    url: string;
  } | null>(null);

  const getNextAvailablePc = (batchNum: BatchNumber): number => {
    const used = new Set(
      students.filter((s) => s.batch === batchNum).map((s) => s.pcNumber)
    );
    for (let pc = 1; pc <= MAX_LAB_PC; pc++) {
      if (!used.has(pc)) return pc;
    }
    return 1;
  };

  const getAssignment = (applicantId: string) => {
    const app = applicants.find((a) => a.id === applicantId);
    const defaultBatch: BatchNumber =
      app?.learningMode === 'online' ? ONLINE_BATCH_NUMBER : 1;
    return (
      draftAssignments[applicantId] ?? {
        batch: defaultBatch,
        pcNumber: getNextAvailablePc(defaultBatch),
        initialLevel: 0,
      }
    );
  };

  const updateAssignment = (
    applicantId: string,
    patch: Partial<{
      batch: BatchNumber;
      pcNumber: number;
      initialLevel: number;
    }>
  ) => {
    setDraftAssignments((prev) => {
      const current = prev[applicantId] ?? {
        batch: 1 as BatchNumber,
        pcNumber: getNextAvailablePc(1),
        initialLevel: 0,
      };
      const nextBatch = patch.batch ?? current.batch;
      const nextPc =
        patch.batch !== undefined && patch.pcNumber === undefined
          ? getNextAvailablePc(nextBatch)
          : (patch.pcNumber ?? current.pcNumber);
      return {
        ...prev,
        [applicantId]: {
          batch: nextBatch,
          pcNumber: nextPc,
          initialLevel: patch.initialLevel ?? current.initialLevel,
        },
      };
    });
  };

  const pendingCount = useMemo(
    () =>
      applicants.filter((a) => (a.verificationStatus ?? 'pending') === 'pending')
        .length,
    [applicants]
  );

  const verifiedCount = useMemo(
    () =>
      applicants.filter((a) => a.verificationStatus === 'verified').length,
    [applicants]
  );

  const filteredApplicants = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applicants.filter((a) => {
      const st = a.verificationStatus ?? 'pending';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.schoolOrigin.toLowerCase().includes(q)
      );
    });
  }, [applicants, query, statusFilter]);

  const offlineStudents = useMemo(
    () => students.filter((s) => s.learningMode !== 'online'),
    [students]
  );

  const onlineStudents = useMemo(
    () => students.filter((s) => s.learningMode === 'online'),
    [students]
  );

  const studentsInActiveMode =
    studentModeTab === 'online' ? onlineStudents : offlineStudents;

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    return studentsInActiveMode
      .filter((s) => {
        if (batchFilter !== 'all' && s.batch !== batchFilter) return false;
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.studentCode.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          (s.schoolOrigin ?? '').toLowerCase().includes(q) ||
          (s.phoneNumber ?? '').toLowerCase().includes(q) ||
          (s.parentName ?? '').toLowerCase().includes(q)
        );
      })
      .sort(
        (a, b) =>
          a.batch - b.batch ||
          a.pcNumber - b.pcNumber ||
          a.name.localeCompare(b.name)
      );
  }, [studentsInActiveMode, studentQuery, batchFilter]);

  const handleExportCsv = () => {
    const escapeCell = (v: string | number | undefined | null) =>
      `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'No',
      'Student Name',
      'ID',
      'Batch',
      'Lab PC',
      'Schedule',
      'Level',
      'Score (%)',
      'Birth Place',
      'Birth Date',
      'Age',
      'Student Phone',
      'Email',
      'School',
      'Grade',
      'Parent Name',
      'Parent Phone',
      'Full Address',
      'Registered At',
    ];
    const rows = filteredStudents.map((s, idx) => {
      const age = computeAgeFromBirthDate(s.birthDate);
      return [
        idx + 1,
        s.name,
        s.studentCode,
        formatBatchLabel(s.batch),
        s.batch === ONLINE_BATCH_NUMBER || s.learningMode === 'online'
          ? 'Online'
          : `PC-${String(s.pcNumber).padStart(2, '0')}`,
        BATCH_TIME_MAP[s.batch],
        s.graduated ? 'Graduated (0-10)' : `Level ${s.level}`,
        s.score,
        s.birthPlace,
        s.birthDate,
        age !== null ? `${age} yrs` : '',
        s.phoneNumber,
        s.email,
        s.schoolOrigin,
        s.gradeClass,
        s.parentName ?? '',
        s.parentPhoneNumber ?? '',
        s.address,
        formatDateTime(s.createdAt),
      ]
        .map(escapeCell)
        .join(',');
    });
    const csvContent = `\uFEFF${headers.map(escapeCell).join(',')}\n${rows.join('\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `database-siswa-ids-lab-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
            Owner Data Center
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white">
            {activeSubMenu === 'pendaftar'
              ? 'Registrations'
              : 'Student Database'}
          </h1>
        </div>

        <div className="relative w-full sm:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 dark:text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={activeSubMenu === 'pendaftar' ? query : studentQuery}
            onChange={(e) =>
              activeSubMenu === 'pendaftar'
                ? setQuery(e.target.value)
                : setStudentQuery(e.target.value)
            }
            placeholder={
              activeSubMenu === 'pendaftar'
                ? 'Search applicants, email, school...'
                : 'Search name, Lab ID, school, phone...'
            }
            aria-label={
              activeSubMenu === 'pendaftar'
                ? 'Search new applicants'
                : 'Search student database'
            }
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
          />
        </div>
      </header>

      {activeSubMenu === 'pendaftar' && (
      <div className="space-y-5">

      {/* Filter Status Pills */}
      {applicants.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`h-9 px-4 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
            }`}
          >
            All ({applicants.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('pending')}
            className={`h-9 px-4 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              statusFilter === 'pending'
                ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
            }`}
          >
            Pending Verification ({pendingCount})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('verified')}
            className={`h-9 px-4 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              statusFilter === 'verified'
                ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
            }`}
          >
            Ready for Batch ({verifiedCount})
          </button>
        </div>
      )}

      {applicants.length === 0 ? (
        <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-[#131314] text-slate-400 dark:text-neutral-500 flex items-center justify-center mx-auto">
            <ClipboardList className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
            No new applicants pending verification
          </p>
          <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-md mx-auto">
            Prospective students who submit the registration form in the public portal will appear here for verification and batch assignment.
          </p>
        </div>
      ) : filteredApplicants.length === 0 ? (
        <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-8 text-center space-y-2.5">
          <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
            No applicants found
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setStatusFilter('all');
            }}
            className="h-9 px-4 rounded-xl bg-slate-900 dark:bg-white/10 text-white text-xs font-semibold cursor-pointer"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApplicants.map((app) => {
            const isVerified = app.verificationStatus === 'verified';
            const assign = getAssignment(app.id);
            const usedPcs = new Set(
              students
                .filter((s) => s.batch === assign.batch)
                .map((s) => s.pcNumber)
            );

            return (
              <article
                key={app.id}
                className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 space-y-5"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                  {/* Profile Info */}
                  <div className="flex items-start gap-4 min-w-0">
                    {app.photoDataUrl ? (
                      <img
                        src={app.photoDataUrl}
                        alt={`Pasfoto ${app.name}`}
                        className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-white/10 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-[#C81E1E]/[0.08] dark:bg-[#E5B94C]/[0.14] border border-[#C81E1E]/20 dark:border-[#E5B94C]/30 flex items-center justify-center font-bold text-base text-[#B91C1C] dark:text-[#E5B94C] shrink-0">
                        {getInitials(app.name)}
                      </div>
                    )}

                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-[#1E293B] dark:text-white">
                          {app.name}
                        </h2>
                        {app.studentCode && (
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-slate-100 dark:bg-[#131314] text-[#0D274A] dark:text-[#E5B94C] border border-slate-200/80 dark:border-white/10">
                            {app.studentCode}
                          </span>
                        )}
                        {app.learningMode && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-500/30">
                            {app.learningMode === 'online'
                              ? 'Online · Rp 50.000/mo'
                              : app.learningMode === 'voucher'
                                ? 'Voucher · Rp 400.000/2 mo'
                                : app.learningMode === 'vip'
                                  ? 'VIP · Rp 250.000/mo'
                                  : 'Offline · Rp 100.000/mo'}
                          </span>
                        )}
                        {app.isWaitlist && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 dark:bg-orange-950/50 text-orange-800 dark:text-orange-300 border border-orange-300/70 dark:border-orange-500/35">
                            Waitlist (Quota Full)
                          </span>
                        )}
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            isVerified
                              ? 'bg-emerald-100/90 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-300/60 dark:border-emerald-500/30'
                              : 'bg-amber-100/90 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-300/60 dark:border-amber-500/30'
                          }`}
                        >
                          {isVerified
                            ? 'Verified · Ready for Batch'
                            : 'Pending Verification'}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-neutral-300">
                        {app.schoolOrigin} · Grade {app.gradeClass} · Born {app.birthPlace}, {app.birthDate}
                      </p>

                      <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-neutral-400">
                        <span className="inline-flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5" />
                          <span>Parent/Guardian: {app.parentName || '-'}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5" />
                          <span>{app.email}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                          <Phone className="w-3.5 h-3.5" />
                          <span>Student Phone: {app.phoneNumber}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                          <Phone className="w-3.5 h-3.5" />
                          <span>Parent Phone: {app.parentPhoneNumber || '-'}</span>
                        </span>
                      </div>

                      {app.address && (
                        <p className="text-xs text-slate-500 dark:text-neutral-400 inline-flex items-start gap-1.5 pt-0.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{app.address}</span>
                        </p>
                      )}

                      {app.transferProofDataUrl && (
                        <div className="pt-2 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewProof({
                                name: app.name,
                                studentCode: app.studentCode,
                                learningMode: app.learningMode,
                                url: app.transferProofDataUrl!,
                              })
                            }
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-500/30 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:opacity-90 cursor-pointer"
                          >
                            <img
                              src={app.transferProofDataUrl}
                              alt={`Transfer proof ${app.name}`}
                              className="w-6 h-6 rounded object-cover border border-emerald-300/60"
                            />
                            <span>View Transfer Proof</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-neutral-500 whitespace-nowrap shrink-0">
                    Applied: {formatDateTime(app.submittedAt)}
                  </span>
                </div>

                {/* Step 1: Verification Bar | Step 2 (After Verified): Assign to Batch */}
                {!isVerified ? (
                  <div className="pt-4 border-t border-slate-100 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Review biodata completeness &amp; applicant email before verifying.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onDeleteApplicant(app.id)}
                        className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 hover:border-red-300 dark:hover:border-red-500/40 text-xs font-medium text-slate-600 dark:text-neutral-300 hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onVerifyApplicant(app.id)}
                        className="h-10 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Verify Applicant</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-4 border-t border-emerald-200/60 dark:border-emerald-500/20 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        Applicant verified. Assign Batch &amp; PC then add student to Batch:
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
                      <div className="lg:col-span-4">
                        <label
                          htmlFor={`batch-${app.id}`}
                          className="block text-[11px] font-semibold text-slate-500 dark:text-neutral-400 mb-1"
                        >
                          Select Batch (1–9)
                        </label>
                        <select
                          id={`batch-${app.id}`}
                          value={assign.batch}
                          onChange={(e) =>
                            updateAssignment(app.id, {
                              batch: Number(e.target.value) as BatchNumber,
                            })
                          }
                          className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-medium text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                        >
                          {ASSIGNABLE_BATCHES.map((b) => (
                            <option key={b} value={b}>
                              {formatBatchLabel(b)} ({BATCH_TIME_MAP[b]})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="lg:col-span-3">
                        <label
                          htmlFor={`pc-${app.id}`}
                          className="block text-[11px] font-semibold text-slate-500 dark:text-neutral-400 mb-1"
                        >
                          Select Lab PC
                        </label>
                        <select
                          id={`pc-${app.id}`}
                          value={assign.pcNumber}
                          onChange={(e) =>
                            updateAssignment(app.id, {
                              pcNumber: Number(e.target.value),
                            })
                          }
                          className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-mono tabular-nums text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                        >
                          {Array.from(
                            { length: MAX_LAB_PC },
                            (_, i) => i + 1
                          ).map((pc) => (
                            <option key={pc} value={pc}>
                              PC-{String(pc).padStart(2, '0')}
                              {usedPcs.has(pc) ? ' (Occupied)' : ''}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="lg:col-span-2">
                        <label
                          htmlFor={`level-${app.id}`}
                          className="block text-[11px] font-semibold text-slate-500 dark:text-neutral-400 mb-1"
                        >
                          Initial Level
                        </label>
                        <select
                          id={`level-${app.id}`}
                          value={assign.initialLevel}
                          onChange={(e) =>
                            updateAssignment(app.id, {
                              initialLevel: Number(e.target.value),
                            })
                          }
                          className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-mono tabular-nums text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                        >
                          {CURRICULUM_LEVELS.map((lvl) => (
                            <option key={lvl.id} value={lvl.level}>
                              Level {lvl.level}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => onDeleteApplicant(app.id)}
                          aria-label={`Delete applicant ${app.name}`}
                          className="h-10 px-3 rounded-xl border border-slate-200 dark:border-white/10 hover:border-red-300 dark:hover:border-red-500/40 text-xs font-medium text-slate-600 dark:text-neutral-300 hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onAssignApplicantToBatch(app.id, assign)}
                          className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>Assign Student to Batch</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
      </div>
      )}

      {activeSubMenu === 'database-siswa' && (
        <div className="space-y-5">
          {/* 2 Slice Menu: Offline Students & Online Students */}
          <div
            role="tablist"
            aria-label="Offline and Online Student Tabs"
            className="grid grid-cols-2 max-w-md gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={studentModeTab === 'offline'}
              onClick={() => {
                setStudentModeTab('offline');
                setBatchFilter('all');
              }}
              className={`h-10 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                studentModeTab === 'offline'
                  ? 'bg-white dark:bg-[#1E1F20] text-[#1E293B] dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
              <span>Offline Students</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-neutral-200 tabular-nums">
                {offlineStudents.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={studentModeTab === 'online'}
              onClick={() => {
                setStudentModeTab('online');
                setBatchFilter('all');
              }}
              className={`h-10 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                studentModeTab === 'online'
                  ? 'bg-white dark:bg-[#1E1F20] text-[#1E293B] dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Online Students</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-neutral-200 tabular-nums">
                {onlineStudents.length}
              </span>
            </button>
          </div>

          {/* Batch Filter Pills + Export CSV */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setBatchFilter('all')}
                className={`h-9 px-4 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  batchFilter === 'all'
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                    : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                }`}
              >
                All Batches ({studentsInActiveMode.length})
              </button>
              {BATCH_LIST.map((b) => {
                const count = studentsInActiveMode.filter((s) => s.batch === b).length;
                if (count === 0 && batchFilter !== b) return null;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBatchFilter(b)}
                    className={`h-9 px-3.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      batchFilter === b
                        ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                        : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                    }`}
                  >
                    {formatBatchLabel(b)} ({count})
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredStudents.length === 0}
              className="h-9 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-xs font-semibold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV ({filteredStudents.length})</span>
            </button>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-[#131314] text-slate-400 dark:text-neutral-500 flex items-center justify-center mx-auto">
                <Users className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
                No student records found
              </p>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Try changing your search query or selecting another batch.
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314]/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                      <th className="py-3.5 pl-4 pr-2 whitespace-nowrap">No</th>
                      <th className="py-3.5 px-2.5 whitespace-nowrap">Photo</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Student Name</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">ID</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Batch</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">PC</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Schedule</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Level</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Score</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Birth Place</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Birth Date</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Age</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Student Phone</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Email</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">School</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Grade</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Parent Name</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Parent Phone</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Address</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Mode &amp; Subs</th>
                      <th className="py-3.5 px-3 whitespace-nowrap">Registered At</th>
                      <th className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                    {filteredStudents.map((stu, idx) => {
                      const age = computeAgeFromBirthDate(stu.birthDate);
                      const sub = evaluateStudentSubscription(stu);
                      return (
                      <tr
                        key={stu.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors align-middle"
                      >
                        <td className="py-3 pl-4 pr-2 font-mono text-slate-400 dark:text-neutral-500 tabular-nums whitespace-nowrap">
                          {idx + 1}
                        </td>

                        <td className="py-3 px-2.5 whitespace-nowrap">
                          {stu.photoDataUrl ? (
                            <img
                              src={stu.photoDataUrl}
                              alt={`Foto ${stu.name}`}
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-white/10"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.15] border border-[#C81E1E]/20 dark:border-[#E5B94C]/30 flex items-center justify-center font-bold text-[11px] text-[#B91C1C] dark:text-[#E5B94C]">
                              {getInitials(stu.name)}
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-3 font-bold text-[#1E293B] dark:text-white whitespace-nowrap">
                          {stu.name}
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] font-semibold text-[#C81E1E] dark:text-[#E5B94C] whitespace-nowrap tabular-nums">
                          {stu.studentCode}
                        </td>

                        <td className="py-3 px-3 font-semibold text-[#1E293B] dark:text-neutral-200 whitespace-nowrap">
                          {formatBatchLabel(stu.batch)}
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] text-slate-600 dark:text-neutral-300 whitespace-nowrap tabular-nums">
                          {stu.batch === ONLINE_BATCH_NUMBER || stu.learningMode === 'online'
                            ? 'Online'
                            : `PC-${String(stu.pcNumber).padStart(2, '0')}`}
                        </td>

                        <td className="py-3 px-3 text-[11px] text-slate-500 dark:text-neutral-400 whitespace-nowrap">
                          {BATCH_TIME_MAP[stu.batch]}
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap font-mono tabular-nums">
                          <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 font-semibold text-[#1E293B] dark:text-white">
                            {stu.graduated ? 'Graduated 10/10' : `Level ${stu.level}`}
                          </span>
                        </td>

                        <td className="py-3 px-3 font-mono font-semibold text-[#B45309] dark:text-[#E5B94C] whitespace-nowrap tabular-nums">
                          {stu.score}%
                        </td>

                        <td className="py-3 px-3 text-[#1E293B] dark:text-neutral-200 whitespace-nowrap">
                          {stu.birthPlace || '-'}
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] text-slate-600 dark:text-neutral-300 whitespace-nowrap tabular-nums">
                          {stu.birthDate || '-'}
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] font-semibold text-[#1E293B] dark:text-neutral-200 whitespace-nowrap tabular-nums">
                          {age !== null ? `${age} yrs` : '-'}
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] text-slate-600 dark:text-neutral-300 whitespace-nowrap tabular-nums">
                          {stu.phoneNumber || '-'}
                        </td>

                        <td className="py-3 px-3 text-[11px] text-slate-500 dark:text-neutral-400 whitespace-nowrap">
                          {stu.email}
                        </td>

                        <td className="py-3 px-3 font-medium text-[#1E293B] dark:text-neutral-200 whitespace-nowrap">
                          {stu.schoolOrigin || '-'}
                        </td>

                        <td className="py-3 px-3 text-slate-600 dark:text-neutral-300 whitespace-nowrap">
                          {stu.gradeClass || '-'}
                        </td>

                        <td className="py-3 px-3 font-medium text-[#1E293B] dark:text-neutral-200 whitespace-nowrap">
                          {stu.parentName || '-'}
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] text-slate-400 dark:text-neutral-500 whitespace-nowrap tabular-nums">
                          {stu.parentPhoneNumber || ''}
                        </td>

                        <td className="py-3 px-3 min-w-[240px] max-w-[320px] text-[11px] leading-relaxed text-slate-600 dark:text-neutral-300">
                          {stu.address || '-'}
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          {!sub.isEnforced ? (
                            <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#131314] text-[10px] font-semibold text-slate-600 dark:text-neutral-300">
                              {stu.learningMode === 'offline'
                    ? 'Offline'
                    : stu.learningMode === 'voucher'
                      ? 'Voucher'
                      : stu.learningMode === 'vip'
                        ? 'VIP'
                        : 'Regular'}
                            </span>
                          ) : sub.kind === 'expired' ? (
                            <span className="inline-block px-2 py-0.5 rounded-md bg-red-100 dark:bg-red-950/50 text-[10px] font-bold text-[#B91C1C] dark:text-[#FCA5A5]">
                              Inactive · Expired {formatSubscriptionDateId(sub.expiresAtIso)}
                            </span>
                          ) : sub.kind === 'expiring-soon' ? (
                            <span className="inline-block px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/50 text-[10px] font-bold text-[#B45309] dark:text-[#FCD34D]">
                              Online · D-{sub.remainingDays} Reminder
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                              Online · Active ({sub.remainingDays}d)
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] text-slate-500 dark:text-neutral-400 whitespace-nowrap tabular-nums">
                          {formatDateTime(stu.createdAt)}
                        </td>

                        <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {onRenewSubscription && sub.isEnforced && (
                              <button
                                type="button"
                                onClick={() => onRenewSubscription(stu.id)}
                                title="Activate / Extend Subscription by 30 Days"
                                className="h-8 px-2.5 rounded-lg border border-emerald-300/80 dark:border-emerald-500/35 bg-emerald-50 dark:bg-emerald-950/35 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:opacity-90 cursor-pointer"
                              >
                                +30 Days
                              </button>
                            )}
                            {onViewPublicReport && (
                              <button
                                type="button"
                                onClick={() => onViewPublicReport(stu.id)}
                                title="Open student progress page"
                                className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/10 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-[11px] font-semibold text-[#1E293B] dark:text-neutral-200 inline-flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Progress</span>
                              </button>
                            )}
                            {onDeleteStudent && (
                              <button
                                type="button"
                                onClick={() => onDeleteStudent(stu.id)}
                                title={`Delete ${stu.name}`}
                                aria-label={`Delete ${stu.name}`}
                                className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/10 text-slate-400 hover:text-[#C81E1E] dark:hover:text-[#FCA5A5] hover:bg-red-50/70 dark:hover:bg-red-950/25 inline-flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Transfer Proof Preview Modal */}
      {previewProof && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewProof(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/15 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#1E293B] dark:text-white">
                  Transfer Proof — {previewProof.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  {previewProof.studentCode ? `${previewProof.studentCode} · ` : ''}
                  {previewProof.learningMode === 'online'
                    ? 'Online Program (Rp 50.000/month)'
                    : previewProof.learningMode === 'offline'
                      ? 'Offline Program (Rp 100.000/month)'
                      : previewProof.learningMode === 'vip'
                        ? 'VIP Program (Rp 250.000/month)'
                        : previewProof.learningMode === 'voucher'
                          ? 'Voucher Program (Rp 400.000/2 months)'
                          : 'Payment Proof'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                aria-label="Close preview"
                className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-500 hover:text-[#1E293B] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-[#131314] flex items-center justify-center max-h-[75vh] overflow-auto">
              <img
                src={previewProof.url}
                alt={`Transfer proof ${previewProof.name}`}
                className="max-w-full max-h-[68vh] rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
