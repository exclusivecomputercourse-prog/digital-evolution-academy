import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  ExternalLink,
  ImagePlus,
  Keyboard,
  Loader2,
  Lock,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  ACCELERATE_TIERS,
  getAccelerateTierMeta,
  isTierUnlockedForStudent,
  normalizeAccelerateProgress,
} from '../data/accelerateData';
import { PASSING_SCORE_THRESHOLD } from '../data/mockData';
import {
  TYPING_SESSION_DURATION_SECONDS,
  resolveProgressiveTypingLevel,
} from '../data/typingData';
import {
  AccelerateSyncStatus,
  AccelerateTierNumber,
  AccelerateTierStatus,
  AccelerateTierSubmission,
  AuthUser,
  StudentRecord,
  TypingSessionResult,
} from '../types/lms';
import {
  loadAccelerateTierDraft,
  saveAccelerateTierDraft,
} from '../utils/accelerateDraftStorage';
import {
  executeAccelerateSubmission,
  validateAccelerateEvidenceUrl,
} from '../utils/accelerateLogic';
import { compressTaskCapture } from '../utils/imageUtils';
import { GoogleSheetsSampleViewer } from './GoogleSheetsSampleViewer';
import { TypingWarmupSection } from './TypingWarmupSection';

export type PersistAccelerateTierResult =
  | { syncedToCloud: boolean; errorMessage?: string }
  | void;

interface AccelerateWorkspaceViewProps {
  user: AuthUser;
  currentStudent: StudentRecord | null;
  initialTier?: AccelerateTierNumber;
  onSaveTierSubmission: (
    studentId: string,
    submission: AccelerateTierSubmission,
    submitForReview: boolean
  ) => Promise<PersistAccelerateTierResult> | PersistAccelerateTierResult;
  onTypingStart?: (studentId: string) => void;
  onSaveTypingScore?: (studentId: string, result: TypingSessionResult) => void;
  onCompleteTypingGate?: (studentId: string, taskKey: string) => void;
}

function getAcademicStatusLabel(
  status: AccelerateTierStatus | undefined,
  score?: number
): { label: string; className: string } {
  if (status === 'passed') {
    return {
      label:
        typeof score === 'number'
          ? `Lulus (${score}%)`
          : 'Lulus',
      className:
        'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300',
    };
  }
  if (status === 'submitted') {
    return {
      label: 'Berhasil Dikirim · Menunggu Verifikasi Mentor',
      className: 'bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300',
    };
  }
  if (status === 'needs_revision') {
    return {
      label:
        typeof score === 'number'
          ? `Perlu Revisi (${score}%)`
          : 'Perlu Revisi',
      className: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300',
    };
  }
  if (status === 'in_progress') {
    return {
      label: 'Sedang Dikerjakan',
      className:
        'bg-amber-100 dark:bg-amber-950/50 text-[#B45309] dark:text-[#E5B94C]',
    };
  }
  return {
    label: 'Belum Dikerjakan',
    className:
      'bg-slate-200/80 dark:bg-white/10 text-slate-600 dark:text-neutral-300',
  };
}

function getSyncStatusLabel(syncStatus: AccelerateSyncStatus | undefined): {
  label: string;
  className: string;
} {
  if (syncStatus === 'saving') {
    return {
      label: 'Sedang Menyimpan...',
      className: 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300',
    };
  }
  if (syncStatus === 'sync_failed') {
    return {
      label: 'Gagal Sinkronisasi (Tersimpan Lokal)',
      className: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300',
    };
  }
  if (syncStatus === 'synced') {
    return {
      label: 'Tersimpan di Server',
      className:
        'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300',
    };
  }
  if (syncStatus === 'local_draft') {
    return {
      label: 'Draf Tersimpan Lokal',
      className:
        'bg-amber-50 dark:bg-amber-950/40 text-[#B45309] dark:text-[#E5B94C]',
    };
  }
  return {
    label: 'Belum Disimpan',
    className: 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-neutral-400',
  };
}

export const AccelerateWorkspaceView: React.FC<AccelerateWorkspaceViewProps> = ({
  user,
  currentStudent,
  initialTier,
  onSaveTierSubmission,
  onTypingStart,
  onSaveTypingScore,
  onCompleteTypingGate,
}) => {
  const progress = useMemo(
    () => normalizeAccelerateProgress(currentStudent),
    [currentStudent]
  );

  const [selectedTier, setSelectedTier] = useState<AccelerateTierNumber>(
    initialTier ?? progress.activeTier
  );

  useEffect(() => {
    if (initialTier) {
      setSelectedTier(initialTier);
    } else {
      setSelectedTier(progress.activeTier);
    }
  }, [initialTier, progress.activeTier, currentStudent?.id]);

  const baseScopeKey = currentStudent?.id ?? user.id ?? 'anon';
  const studentScopeKey = user.isPreviewMode ? `preview:${baseScopeKey}` : baseScopeKey;
  const tierMeta = getAccelerateTierMeta(selectedTier);
  const existingSub = progress.tiers[selectedTier];
  const unlocked = isTierUnlockedForStudent(selectedTier, progress);

  const [checklistDone, setChecklistDone] = useState<string[]>([]);
  const [workUrl, setWorkUrl] = useState('');
  const [secondaryUrl, setSecondaryUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [captureDataUrl, setCaptureDataUrl] = useState<string | undefined>(
    undefined
  );
  const [syncStatus, setSyncStatus] = useState<AccelerateSyncStatus>('idle');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmitAction, setLastSubmitAction] = useState<boolean>(true);
  const [manualTypingOpen, setManualTypingOpen] = useState(false);
  const [copiedRefIdx, setCopiedRefIdx] = useState<number | null>(null);

  const editedRevisionRef = useRef(1);
  const isSubmittingRef = useRef(false);

  const hasFullTestAccess =
    user.role === 'mentor' ||
    user.batch === 'test' ||
    Boolean(user.canUseMentorTools);
  const typingGateKey = `ACCEL-T${selectedTier}-10M`;
  const typingWarmupDone = Boolean(
    currentStudent?.typingCompletedKeys?.includes(typingGateKey)
  );
  const needsTypingGate =
    unlocked &&
    existingSub?.status !== 'passed' &&
    !typingWarmupDone &&
    !hasFullTestAccess;
  const progressiveTyping = useMemo(
    () => resolveProgressiveTypingLevel(currentStudent),
    [currentStudent]
  );
  const typingDrillLevel = progressiveTyping.level;

  // Hydrate strictly from per-student & per-tier draft storage (or verified/cloud state)
  useEffect(() => {
    const sub = progress.tiers[selectedTier];
    const localDraft = loadAccelerateTierDraft(studentScopeKey, selectedTier);

    if (localDraft) {
      setChecklistDone(localDraft.checklistDone);
      setWorkUrl(localDraft.workUrl);
      setSecondaryUrl(localDraft.secondaryUrl);
      setNotes(localDraft.notes);
      setCaptureDataUrl(localDraft.captureDataUrl);
      setSyncStatus(localDraft.syncStatus);
      setErrorMessage(localDraft.captureSaveFailed ? (localDraft.captureSaveError ?? null) : (localDraft.syncError ?? null));
      editedRevisionRef.current = Math.max(1, localDraft.editedRevision);
    } else if (sub?.status === 'passed') {
      // On an already-passed Tier, show any existing post-pass revision draft or start clean
      // without letting student edits overwrite verifiedSnapshot!
      setChecklistDone(sub.revisionChecklistDone ?? sub.checklistDone ?? []);
      setWorkUrl(sub.revisionWorkUrl ?? '');
      setSecondaryUrl(sub.revisionSecondaryUrl ?? '');
      setNotes(sub.revisionNotes ?? '');
      setCaptureDataUrl(sub.revisionCaptureDataUrl);
      setSyncStatus(sub.syncStatus ?? 'synced');
      setErrorMessage(null);
      editedRevisionRef.current = 1;
    } else {
      setChecklistDone(sub?.checklistDone ?? []);
      setWorkUrl(sub?.workUrl ?? '');
      setSecondaryUrl(sub?.secondaryUrl ?? '');
      setNotes(sub?.notes ?? '');
      setCaptureDataUrl(sub?.captureDataUrl);
      setSyncStatus(sub?.syncStatus ?? (sub ? 'synced' : 'idle'));
      setErrorMessage(sub?.syncError ?? null);
      editedRevisionRef.current = 1;
    }
    setStatusMessage(null);
  }, [
    studentScopeKey,
    selectedTier,
    existingSub?.verifiedAt,
  ]);

  const markDirty = (nextSync: AccelerateSyncStatus = 'local_draft') => {
    editedRevisionRef.current += 1;
    setSyncStatus(nextSync);
    setStatusMessage(null);
  };

  const toggleCriterion = (criterionId: string) => {
    if (!unlocked) return;
    const nextChecklist = checklistDone.includes(criterionId)
      ? checklistDone.filter((id) => id !== criterionId)
      : [...checklistDone, criterionId];
    setChecklistDone(nextChecklist);
    markDirty();
    saveAccelerateTierDraft(studentScopeKey, selectedTier, {
      workUrl,
      secondaryUrl,
      notes,
      checklistDone: nextChecklist,
      captureDataUrl,
      editedRevision: editedRevisionRef.current,
      syncStatus: 'local_draft',
    });
  };

  const handleFieldChange = (
    patch: Partial<{
      workUrl: string;
      secondaryUrl: string;
      notes: string;
      captureDataUrl: string | undefined;
    }>
  ) => {
    const nextWork = patch.workUrl !== undefined ? patch.workUrl : workUrl;
    const nextSec =
      patch.secondaryUrl !== undefined ? patch.secondaryUrl : secondaryUrl;
    const nextNotes = patch.notes !== undefined ? patch.notes : notes;
    const nextCap =
      'captureDataUrl' in patch ? patch.captureDataUrl : captureDataUrl;

    if (patch.workUrl !== undefined) setWorkUrl(patch.workUrl);
    if (patch.secondaryUrl !== undefined) setSecondaryUrl(patch.secondaryUrl);
    if (patch.notes !== undefined) setNotes(patch.notes);
    if ('captureDataUrl' in patch) setCaptureDataUrl(patch.captureDataUrl);

    markDirty();
    saveAccelerateTierDraft(studentScopeKey, selectedTier, {
      workUrl: nextWork,
      secondaryUrl: nextSec,
      notes: nextNotes,
      checklistDone,
      captureDataUrl: nextCap,
      editedRevision: editedRevisionRef.current,
      syncStatus: 'local_draft',
    });
  };

  const handleUploadCapture = async (file: File) => {
    setErrorMessage(null);
    try {
      const compressed = await compressTaskCapture(file);
      handleFieldChange({ captureDataUrl: compressed });
    } catch {
      setErrorMessage(
        'Gagal memproses screenshot. Gunakan file PNG/JPG yang valid.'
      );
    }
  };

  const handleSaveOrSubmit = async (submitForReview: boolean) => {
    if (!currentStudent) return;
    if (isSubmittingRef.current) return; // Guard against double-click

    setLastSubmitAction(submitForReview);
    setErrorMessage(null);
    setStatusMessage(null);

    if (submitForReview) {
      const primaryCheck = validateAccelerateEvidenceUrl(
        workUrl,
        selectedTier,
        'primary'
      );
      if (!primaryCheck.valid) {
        setErrorMessage(primaryCheck.error ?? 'Tautan bukti utama tidak valid.');
        return;
      }
      if (secondaryUrl.trim()) {
        const secCheck = validateAccelerateEvidenceUrl(
          secondaryUrl,
          selectedTier,
          'secondary'
        );
        if (!secCheck.valid) {
          setErrorMessage(
            secCheck.error ?? 'Tautan pendukung tidak valid.'
          );
          return;
        }
      }
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setSyncStatus('saving');

    const snapshotRev = editedRevisionRef.current;

    try {
      const res = await executeAccelerateSubmission({
        studentId: studentScopeKey,
        tier: selectedTier,
        existingSub,
        workUrl,
        secondaryUrl,
        notes,
        captureDataUrl,
        checklistDone,
        submitForReview,
        editedRevision: snapshotRev,
        getLatestRevision: () => editedRevisionRef.current,
        persistToCloud: async (candidateSub, submitFlag) => {
          const raw = await onSaveTierSubmission(
            currentStudent.id,
            candidateSub,
            submitFlag
          );
          if (
            raw &&
            typeof raw === 'object' &&
            'syncedToCloud' in raw &&
            raw.syncedToCloud === false
          ) {
            return {
              syncedToCloud: false,
              errorMessage: raw.errorMessage,
            };
          }
          return { syncedToCloud: true };
        },
      });

      setSyncStatus(res.syncStatus);
      if (!res.ok) {
        setStatusMessage(null);
        setErrorMessage(
          res.error ??
            'Sinkronisasi server gagal. Draf tetap aman tersimpan secara lokal.'
        );
        return;
      }

      if (res.staleEditedDuringSync) {
        setStatusMessage(null);
        setErrorMessage(
          res.error ??
            'Ada perubahan baru saat proses kirim berlangsung. Klik kirim ulang untuk menyimpan versi terbaru.'
        );
        return;
      }

      setErrorMessage(null);
      setStatusMessage(
        existingSub?.status === 'passed'
          ? submitForReview
            ? `Revisi baru Tier ${selectedTier} berhasil dikirim untuk tinjauan Mentor. Bukti kelulusan sebelumnya tetap terkunci aman.`
            : `Draf revisi Tier ${selectedTier} tersimpan lokal & terpisah dari bukti kelulusan yang disahkan.`
          : submitForReview
            ? `Tier ${selectedTier} berhasil dikirim & tersinkron ke server — Mentor sekarang dapat melihat link & memberi nilai.`
            : existingSub?.status === 'submitted'
              ? `Pembaruan Tier ${selectedTier} tersimpan & tetap berstatus menunggu verifikasi Mentor.`
              : `Draf Tier ${selectedTier} tersimpan ke server. Jika pekerjaan sudah lengkap, klik tombol merah "Kirim Ujian Tier ${selectedTier}" untuk dinilai Mentor.`
      );
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const isPassed = existingSub?.status === 'passed';
  const academicBadge = getAcademicStatusLabel(
    existingSub?.status,
    existingSub?.score
  );
  const technicalBadge = getSyncStatusLabel(syncStatus);
  const urlPreviewCheck = workUrl.trim()
    ? validateAccelerateEvidenceUrl(workUrl, selectedTier, 'primary')
    : null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B45309] dark:text-[#E5B94C]">
            Accelerate Fast-Track · Google Workspace Exam Studio
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E293B] dark:text-white mt-0.5">
            Ujian Kompetensi Berjenjang (Tier 1–4)
          </h1>
          <p className="text-xs text-slate-500 dark:text-neutral-400">
            Siswa: <strong>{currentStudent?.name ?? user.name}</strong> · Selesaikan tiap uji praktik Google Workspace (Standar Lulus ≥ {PASSING_SCORE_THRESHOLD}%).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedTier === 1 && (
            <a
              href="https://sheets.new"
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Buka Google Sheets (Latihan UI)</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <a
            href={tierMeta.primaryAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <span>{tierMeta.primaryAppLabel}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* 4 Tier Selector Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {ACCELERATE_TIERS.map((t) => {
          const sub = progress.tiers[t.tier];
          const tUnlocked = isTierUnlockedForStudent(t.tier, progress);
          const active = selectedTier === t.tier;
          const tPassed = sub?.status === 'passed';
          return (
            <button
              key={t.tier}
              type="button"
              onClick={() => setSelectedTier(t.tier)}
              className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                active
                  ? 'border-[#C81E1E] dark:border-[#E5B94C] bg-amber-50/70 dark:bg-[#E5B94C]/10 shadow-xs'
                  : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#1A1E26] hover:bg-slate-50 dark:hover:bg-white/[0.03]'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                <span
                  className={
                    active
                      ? 'text-[#B45309] dark:text-[#E5B94C]'
                      : 'text-slate-700 dark:text-neutral-200'
                  }
                >
                  Tier {t.tier}
                </span>
                {tPassed ? (
                  <span className="text-emerald-600 dark:text-emerald-400">
                    ✓ {sub?.score}%
                  </span>
                ) : !tUnlocked ? (
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                ) : sub?.status === 'needs_revision' ? (
                  <span className="text-rose-600 dark:text-rose-400">Revisi</span>
                ) : sub?.status === 'submitted' ? (
                  <span className="text-sky-600 dark:text-sky-400">Review</span>
                ) : (
                  <span className="text-amber-600 dark:text-[#E5B94C]">Aktif</span>
                )}
              </div>
              <div className="text-xs font-semibold text-[#1E293B] dark:text-white mt-0.5 truncate">
                {t.shortTitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Tier Workspace */}
      <div className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-5 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/10">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-amber-500/15 text-[#B45309] dark:text-[#E5B94C] text-[11px] font-mono font-bold">
                {tierMeta.code}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${academicBadge.className}`}
              >
                {isPassed ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : (
                  <ClipboardCheck className="w-3 h-3" />
                )}
                <span>{academicBadge.label}</span>
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${technicalBadge.className}`}
              >
                <span>{technicalBadge.label}</span>
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#1E293B] dark:text-white">
              {tierMeta.title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
              <strong>Tujuan Ujian:</strong> {tierMeta.examGoal}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!unlocked}
              onClick={() => setManualTypingOpen((prev) => !prev)}
              className={`h-9 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                !unlocked
                  ? 'bg-slate-100 dark:bg-[#131314] border-slate-200 dark:border-white/10 text-slate-400 cursor-not-allowed'
                  : typingWarmupDone
                    ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300/80 dark:border-emerald-500/35 text-emerald-700 dark:text-emerald-300 cursor-pointer'
                    : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300/80 dark:border-[#E5B94C]/40 text-[#B45309] dark:text-[#E5B94C] cursor-pointer'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>
                {typingWarmupDone
                  ? `Mengetik 10m ✓ (${tierMeta.targetWpm} WPM)`
                  : `Mengetik Awal 10m (${tierMeta.targetWpm} WPM)`}
              </span>
            </button>
            {tierMeta.workbookDownloadUrl && (
              <a
                href={tierMeta.workbookDownloadUrl}
                download
                className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{tierMeta.workbookDownloadLabel}</span>
              </a>
            )}
          </div>
        </div>

        {!unlocked ? (
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] p-5 text-center space-y-1.5">
            <Lock className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-slate-700 dark:text-neutral-200">
              Tier {selectedTier} masih terkunci
            </p>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Selesaikan dan lulus uji berjenjang Tier {selectedTier - 1} (nilai ≥{' '}
              {PASSING_SCORE_THRESHOLD}% dari Mentor) untuk membuka Tier{' '}
              {selectedTier}.
            </p>
          </div>
        ) : needsTypingGate || manualTypingOpen ? (
          <div className="space-y-4">
            {manualTypingOpen && !needsTypingGate && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-300/70 dark:border-[#E5B94C]/35 bg-amber-50/70 dark:bg-[#E5B94C]/10 px-4 py-2.5 text-xs">
                <span className="font-semibold text-[#92400E] dark:text-[#E5B94C]">
                  Latihan Mengetik 10 Menit (Target {tierMeta.targetWpm} WPM)
                </span>
                <button
                  type="button"
                  onClick={() => setManualTypingOpen(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-[11px] font-semibold cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>Kembali ke Uji Tier {selectedTier}</span>
                </button>
              </div>
            )}
            <TypingWarmupSection
              studentLevel={typingDrillLevel}
              studentName={currentStudent?.name ?? user.name}
              isStudentLinked={Boolean(currentStudent)}
              durationSeconds={TYPING_SESSION_DURATION_SECONDS}
              sessionResetToken={`${typingGateKey}:L${typingDrillLevel}`}
              gateContextBadge={`CARD TYPE 10 M · Tahap Ketik L${typingDrillLevel}/10 (${progressiveTyping.targetWpm} WPM)`}
              gateReasonBanner={`Tahap Ketik Dasar L${typingDrillLevel} (${progressiveTyping.stageTitle}) — Target ${progressiveTyping.targetWpm} WPM. Selesaikan 10 menit untuk naik tahap dan membuka ujian praktik Tier ${selectedTier}.`}
              requireFullDuration={!hasFullTestAccess}
              proceedButtonLabel={`Lanjut ke Uji Tier ${selectedTier} →`}
              onTypingStart={() => {
                if (currentStudent && onTypingStart) {
                  onTypingStart(currentStudent.id);
                }
              }}
              onSaveSession={(result) => {
                if (currentStudent && onSaveTypingScore) {
                  onSaveTypingScore(currentStudent.id, result);
                }
              }}
              onSessionComplete={() => {
                if (currentStudent && onCompleteTypingGate) {
                  onCompleteTypingGate(currentStudent.id, typingGateKey);
                }
              }}
              onProceedToPractice={() => setManualTypingOpen(false)}
            />
          </div>
        ) : (
          <>
            {/* Frozen Verified Snapshot Banner (If Already Passed) */}
            {isPassed && existingSub?.verifiedSnapshot && (
              <div className="rounded-xl border border-emerald-300/80 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/25 p-4 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      Bukti Kelulusan Terkunci (Frozen Snapshot · Nilai{' '}
                      {existingSub.verifiedSnapshot.score}%)
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
                    Disahkan:{' '}
                    {new Date(
                      existingSub.verifiedSnapshot.verifiedAt
                    ).toLocaleDateString('id-ID')}
                  </span>
                </div>
                {existingSub.verifiedSnapshot.workUrl && (
                  <p className="text-[11px] text-emerald-900 dark:text-emerald-200 break-all">
                    <strong>Tautan Lulus:</strong>{' '}
                    {existingSub.verifiedSnapshot.workUrl}
                  </p>
                )}
                <p className="text-[11px] text-emerald-800/80 dark:text-emerald-200/80">
                  Formulir di bawah bersifat <strong>versi revisi terpisah</strong>. Mengubah tautan atau menyimpan draf tidak akan menimpa bukti kelulusan maupun sertifikat yang sudah terbit.
                </p>
              </div>
            )}

            {/* Mentor Feedback Banner */}
            {existingSub?.mentorFeedback && (
              <div className="rounded-xl border border-amber-300/70 dark:border-[#E5B94C]/40 bg-amber-50/70 dark:bg-[#E5B94C]/10 px-4 py-3 text-xs text-[#92400E] dark:text-[#FCD34D]">
                <strong>Catatan Mentor:</strong> {existingSub.mentorFeedback}
              </div>
            )}

            {/* Step-by-Step Practical Guide (Clear Sequence for Students & Mentors) */}
            <div className="rounded-xl border border-sky-200/80 dark:border-sky-500/25 bg-sky-50/50 dark:bg-sky-950/15 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-sky-900 dark:text-sky-200">
                  <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                  <span>
                    Panduan Langkah Praktik — Tier {selectedTier} (Kerjakan Berurutan)
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                  {tierMeta.stepByStepTasks.length} Langkah Terarah
                </span>
              </div>

              <div className="space-y-2.5">
                {tierMeta.stepByStepTasks.map((step) => (
                  <div
                    key={`t${selectedTier}-step-${step.stepNumber}`}
                    className="rounded-xl border border-sky-200/70 dark:border-white/10 bg-white dark:bg-[#131314] p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-sky-600 text-white text-[11px] font-mono font-bold flex items-center justify-center shrink-0">
                          {step.stepNumber}
                        </span>
                        <h3 className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                          {step.title}
                        </h3>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] text-[10px] font-semibold text-slate-600 dark:text-neutral-300">
                        Kerjakan di: {step.whereToDo}
                      </span>
                    </div>

                    <ol className="space-y-1 pl-4 list-decimal text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                      {step.instructions.map((ins, iIdx) => (
                        <li key={iIdx}>{ins}</li>
                      ))}
                    </ol>

                    <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-500/25 rounded-lg px-2.5 py-1.5">
                      Hasil yang Diharapkan: {step.expectedOutput}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 100%-Authentic Interactive Google Sheets Sample (Click cells -> View fx -> Imitate manually) */}
            {tierMeta.sampleWorkbook && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#1E293B] dark:text-white flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#0F9D58]" />
                    <span>
                      Simulasi Sample Google Sheets Identik — Tier {selectedTier}
                    </span>
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-neutral-400">
                    {tierMeta.sampleWorkbook.subtitle}
                  </span>
                </div>
                <GoogleSheetsSampleViewer workbook={tierMeta.sampleWorkbook} />
              </div>
            )}

            {/* Examples / Templates / Prompts (Read & Imitate; Copy only for scripts/prompts) */}
            {tierMeta.copyableReferences.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-[#1E293B] dark:text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#E5B94C]" />
                  <span>Contoh Template &amp; Panduan Kerja (Tier {selectedTier})</span>
                </div>
                <div className="grid grid-cols-1 gap-2.5">
                  {tierMeta.copyableReferences.map((refItem, refIdx) => {
                    const allowCopy = refItem.copyable === true;
                    return (
                      <div
                        key={`t${selectedTier}-ref-${refIdx}`}
                        className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-[#131314] p-3.5 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold text-[#1E293B] dark:text-white">
                              {refItem.title}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-neutral-400">
                              {refItem.subtitle}
                            </div>
                          </div>
                          {allowCopy ? (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await navigator.clipboard.writeText(refItem.code);
                                  setCopiedRefIdx(refIdx);
                                  window.setTimeout(() => setCopiedRefIdx(null), 2000);
                                } catch {
                                  // Ignore clipboard errors
                                }
                              }}
                              className="h-7 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1A1E26] text-[11px] font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-1 cursor-pointer hover:border-[#C81E1E] dark:hover:border-[#E5B94C]"
                            >
                              {copiedRefIdx === refIdx ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-600" />
                                  <span className="text-emerald-600">Tersalin</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Salin</span>
                                </>
                              )}
                            </button>
                          ) : (
                            <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-[#E5B94C]/30 text-[10px] font-semibold text-[#92400E] dark:text-[#FCD34D]">
                              Baca &amp; Tiru Sendiri
                            </span>
                          )}
                        </div>
                        <pre
                          onCopy={allowCopy ? undefined : (e) => e.preventDefault()}
                          className={`p-2.5 rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/10 text-[11px] font-mono text-slate-700 dark:text-neutral-200 overflow-x-auto whitespace-pre-wrap leading-relaxed ${
                            allowCopy ? '' : 'select-none'
                          }`}
                        >
                          {refItem.code}
                        </pre>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4 Criteria Self-Checklist */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#E5B94C]" />
                  <span>
                    Daftar Periksa Mandiri Siswa — Tier {selectedTier} (
                    {checklistDone.length}/{tierMeta.criteria.length})
                  </span>
                </span>
                <span className="text-[11px] text-slate-500 dark:text-neutral-400">
                  Pemeriksaan akhir tetap oleh Mentor
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {tierMeta.criteria.map((item) => {
                  const checked = checklistDone.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleCriterion(item.id)}
                      className={`rounded-xl border p-3.5 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                        checked
                          ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/25'
                          : 'border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#131314] hover:border-amber-400'
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 text-[10px] font-bold ${
                          checked
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-400 dark:border-neutral-600'
                        }`}
                      >
                        {checked ? '✓' : ''}
                      </span>
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-[#1E293B] dark:text-white">
                          {item.title}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Evidence Submission Form */}
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#131314] p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-neutral-300">
                  {isPassed
                    ? `Kirim Versi Revisi Terpisah (Tier ${selectedTier})`
                    : `Kumpulkan Bukti Ujian Google Workspace (Tier ${selectedTier})`}
                </h3>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300">
                  Pastikan Link Share = Viewer (Siapa saja yg punya link dapat melihat)
                </span>
              </div>

              {selectedTier === 2 && (
                <p className="text-[11px] text-amber-800 dark:text-amber-200 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-[#E5B94C]/30 rounded-lg px-3 py-2">
                  <strong>Wajib Google Sheets:</strong> Tempel tautan Google Sheets workbook <em>Toko Karya</em> agar Mentor dapat memeriksa 24 rumus <code>ISFORMULA</code> di tab <code>Uji</code>, <code>Stok</code>, <code>Rekap</code>, <code>Pivot</code> &amp; <code>Dasbor</code>. Screenshot hanya sebagai bukti pendukung.
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-600 dark:text-neutral-300 block">
                    {tierMeta.primaryUrlLabel}
                  </label>
                  <input
                    type="url"
                    value={workUrl}
                    onChange={(e) =>
                      handleFieldChange({ workUrl: e.target.value })
                    }
                    placeholder={tierMeta.primaryUrlPlaceholder}
                    className="w-full h-9 px-3 rounded-xl bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                  {urlPreviewCheck?.warning && (
                    <p className="text-[10px] text-amber-600 dark:text-[#E5B94C]">
                      {urlPreviewCheck.warning}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-600 dark:text-neutral-300 block">
                    {tierMeta.secondaryUrlLabel}
                  </label>
                  <input
                    type="url"
                    value={secondaryUrl}
                    onChange={(e) =>
                      handleFieldChange({ secondaryUrl: e.target.value })
                    }
                    placeholder={tierMeta.secondaryUrlPlaceholder}
                    className="w-full h-9 px-3 rounded-xl bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-neutral-300 block">
                  Ringkasan Pekerjaan / Catatan Pemeriksaan
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => handleFieldChange({ notes: e.target.value })}
                  placeholder="Jelaskan rumus yang dikerjakan, hasil dokumen, atau link proyek Anda..."
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-amber-500 resize-y"
                />
              </div>

              {/* Screenshot Capture (Supporting Proof) */}
              <div className="flex flex-wrap items-center gap-3">
                <label className="h-9 px-3.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#1A1E26] hover:bg-slate-100 dark:hover:bg-white/5 text-xs font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-2 cursor-pointer">
                  <ImagePlus className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>
                    {captureDataUrl
                      ? 'Ganti Screenshot Pendukung'
                      : 'Lampirkan Screenshot Pendukung'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadCapture(f);
                    }}
                  />
                </label>

                {captureDataUrl && (
                  <div className="flex items-center gap-2">
                    <img
                      src={captureDataUrl}
                      alt={`Bukti Tier ${selectedTier}`}
                      className="h-10 w-16 object-cover rounded-lg border border-slate-200 dark:border-white/15"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleFieldChange({ captureDataUrl: undefined })
                      }
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                      title="Hapus screenshot"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-300/80 dark:border-rose-500/40 bg-rose-50/80 dark:bg-rose-950/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </span>
                  {syncStatus === 'sync_failed' && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void handleSaveOrSubmit(lastSubmitAction)}
                      className="h-7 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Coba Sinkron Ulang</span>
                    </button>
                  )}
                </div>
              )}

              {statusMessage && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-300/80 dark:border-emerald-500/40 bg-emerald-50/80 dark:bg-emerald-950/35 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                >
                  {statusMessage}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void handleSaveOrSubmit(false)}
                  className="h-9 px-4 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#1A1E26] text-xs font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-100 dark:hover:bg-white/5 disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isPassed ? 'Simpan Draf Revisi' : 'Simpan Draf'}</span>
                </button>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void handleSaveOrSubmit(true)}
                  className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isSubmitting
                      ? 'Menyimpan ke Server...'
                      : isPassed
                        ? `Kirim Revisi Tier ${selectedTier}`
                        : `Kirim Ujian Tier ${selectedTier}`}
                  </span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
