import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  ImagePlus,
  Keyboard,
  Loader2,
  Lock,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Table2,
  Trash2,
} from 'lucide-react';
import {
  ACCELERATE_VIP_MODULES,
  VIP_FINAL_RUBRIC,
  VIP_WORKBOOK_DOWNLOAD_URL,
  getVipModuleMeta,
  isVipModuleUnlockedForStudent,
  normalizeVipProgress,
} from '../data/accelerateVipData';
import { PASSING_SCORE_THRESHOLD } from '../data/mockData';
import {
  TYPING_SESSION_DURATION_SECONDS,
  getTargetWpmForLevel,
  resolveProgressiveTypingLevel,
} from '../data/typingData';
import {
  AccelerateSyncStatus,
  AccelerateVipModuleNumber,
  AccelerateVipModuleStatus,
  AccelerateVipModuleSubmission,
  AuthUser,
  StudentRecord,
  TypingSessionResult,
} from '../types/lms';
import { compressTaskCapture } from '../utils/imageUtils';
import { getLocalDateKey } from '../utils/taskStatus';
import {
  loadVipDraft,
  loadVipDraftCapture,
  saveVipDraft,
} from '../utils/accelerateVipDraftStorage';
import {
  executeVipSubmission,
  validateVipEvidenceUrl,
} from '../utils/accelerateVipLogic';
import { TypingWarmupSection } from './TypingWarmupSection';

export type PersistVipModuleResult =
  | { syncedToCloud: boolean; errorMessage?: string }
  | void;

interface AccelerateVipWorkspaceViewProps {
  user: AuthUser;
  currentStudent: StudentRecord | null;
  initialModule?: AccelerateVipModuleNumber;
  onSaveModuleSubmission: (
    studentId: string,
    submission: AccelerateVipModuleSubmission,
    submitForReview: boolean
  ) => Promise<PersistVipModuleResult> | PersistVipModuleResult;
  onTypingStart?: (studentId: string) => void;
  onSaveTypingScore?: (studentId: string, result: TypingSessionResult) => void;
  onCompleteTypingGate?: (studentId: string, taskKey: string) => void;
}

function getModuleStatusBadge(
  status: AccelerateVipModuleStatus | undefined,
  score?: number
): { label: string; className: string } {
  if (status === 'passed') {
    return {
      label: typeof score === 'number' ? `Lulus (${score}%)` : 'Lulus',
      className:
        'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300',
    };
  }
  if (status === 'submitted') {
    return {
      label: 'Terkirim · Menunggu Acc Mentor',
      className: 'bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300',
    };
  }
  if (status === 'needs_revision') {
    return {
      label:
        typeof score === 'number' ? `Perlu Revisi (${score}%)` : 'Perlu Revisi',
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

function getSyncStatusBadge(syncStatus: AccelerateSyncStatus | undefined): {
  label: string;
  className: string;
} {
  if (syncStatus === 'saving') {
    return {
      label: 'Menyimpan ke Server...',
      className: 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300',
    };
  }
  if (syncStatus === 'sync_failed') {
    return {
      label: 'Gagal Sync (Draf Lokal Aman)',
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
    label: 'Siap Dikerjakan',
    className:
      'bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-neutral-400',
  };
}

export const AccelerateVipWorkspaceView: React.FC<
  AccelerateVipWorkspaceViewProps
> = ({
  user,
  currentStudent,
  initialModule,
  onSaveModuleSubmission,
  onTypingStart,
  onSaveTypingScore,
  onCompleteTypingGate,
}) => {
  const progress = useMemo(
    () => normalizeVipProgress(currentStudent),
    [currentStudent]
  );

  const [selectedModule, setSelectedModule] =
    useState<AccelerateVipModuleNumber>(
      initialModule ?? progress.activeModule ?? 1
    );

  useEffect(() => {
    if (initialModule) setSelectedModule(initialModule);
  }, [initialModule]);

  const moduleMeta = getVipModuleMeta(selectedModule);
  const existingSub = progress.modules[selectedModule];
  const unlocked = isVipModuleUnlockedForStudent(selectedModule, progress);

  const baseScopeKey = currentStudent?.id || user.id;
  const studentScopeKey = user.isPreviewMode ? `preview:${baseScopeKey}` : baseScopeKey;
  const todayTypingKey = `VIP-DAY-${getLocalDateKey()}`;
  const isTesterAccount =
    user.batch === 'test' ||
    user.batch === 10 ||
    user.role === 'mentor' ||
    Boolean(user.canUseMentorTools) ||
    Boolean(user.isPreviewMode);
  const dailyTypingCompleted = Boolean(
    isTesterAccount ||
      currentStudent?.typingCompletedKeys?.includes(todayTypingKey)
  );
  const [manualTypingOpen, setManualTypingOpen] = useState(
    !dailyTypingCompleted
  );

  useEffect(() => {
    if (!dailyTypingCompleted) {
      setManualTypingOpen(true);
    }
  }, [dailyTypingCompleted]);

  const [workUrl, setWorkUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [captureDataUrl, setCaptureDataUrl] = useState<string | undefined>(
    undefined
  );
  const [syncStatus, setSyncStatus] = useState<AccelerateSyncStatus>('idle');
  const [copiedFormulaIdx, setCopiedFormulaIdx] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastActionSubmit, setLastActionSubmit] = useState(false);
  const isSubmittingRef = useRef(false);
  const editedRevisionRef = useRef(0);

  useEffect(() => {
    const localDraft = loadVipDraft(studentScopeKey, selectedModule);
    const localCap = loadVipDraftCapture(studentScopeKey, selectedModule);

    if (localDraft) {
      setWorkUrl(localDraft.workUrl);
      setNotes(localDraft.notes);
      setCaptureDataUrl(localCap ?? existingSub?.captureDataUrl);
      setSyncStatus(
        existingSub?.syncStatus === 'sync_failed' ? 'sync_failed' : 'local_draft'
      );
    } else if (existingSub?.status === 'passed') {
      setWorkUrl(existingSub.revisionWorkUrl ?? '');
      setNotes(existingSub.revisionNotes ?? '');
      setCaptureDataUrl(existingSub.revisionCaptureDataUrl);
      setSyncStatus(existingSub.syncStatus ?? 'synced');
    } else {
      setWorkUrl(existingSub?.workUrl ?? '');
      setNotes(existingSub?.notes ?? '');
      setCaptureDataUrl(existingSub?.captureDataUrl);
      setSyncStatus(
        existingSub?.syncStatus ??
          (existingSub?.status ? 'synced' : 'idle')
      );
    }
    setErrorMessage(null);
    setStatusMessage(null);
  }, [selectedModule, studentScopeKey, existingSub?.status, existingSub?.syncStatus]);

  const handleFieldChange = (
    patch: Partial<{
      workUrl: string;
      notes: string;
      captureDataUrl: string | undefined;
    }>
  ) => {
    editedRevisionRef.current += 1;
    const nextUrl = patch.workUrl !== undefined ? patch.workUrl : workUrl;
    const nextNotes = patch.notes !== undefined ? patch.notes : notes;
    const nextCap =
      patch.captureDataUrl !== undefined ? patch.captureDataUrl : captureDataUrl;

    if (patch.workUrl !== undefined) setWorkUrl(nextUrl);
    if (patch.notes !== undefined) setNotes(nextNotes);
    if (patch.captureDataUrl !== undefined) setCaptureDataUrl(nextCap);

    setErrorMessage(null);
    setStatusMessage(null);
    const saved = saveVipDraft(studentScopeKey, selectedModule, {
      workUrl: nextUrl,
      notes: nextNotes,
      updatedAt: new Date().toISOString(),
    });
    if (!saved.saved) {
      setErrorMessage(saved.error);
    } else {
      setSyncStatus('local_draft');
    }
  };

  const handleUploadCapture = async (file: File) => {
    try {
      const dataUrl = await compressTaskCapture(file);
      handleFieldChange({ captureDataUrl: dataUrl });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal memproses screenshot.'
      );
    }
  };

  const handleCopyFormula = async (syntax: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(syntax);
      setCopiedFormulaIdx(idx);
      window.setTimeout(() => setCopiedFormulaIdx(null), 2000);
    } catch {
      // Fallback safely ignored
    }
  };

  const handleSaveOrSubmit = async (submitForReview: boolean) => {
    if (!currentStudent) return;
    if (isSubmittingRef.current) return;
    if (!unlocked) {
      setErrorMessage(
        `Modul ${selectedModule} masih terkunci. Luluskan Modul ${selectedModule - 1} terlebih dahulu.`
      );
      return;
    }

    setLastActionSubmit(submitForReview);
    setErrorMessage(null);
    setStatusMessage(null);

    if (submitForReview) {
      const check = validateVipEvidenceUrl(workUrl, selectedModule);
      if (!check.valid) {
        setErrorMessage(check.error ?? 'Tautan Google Sheets belum sah.');
        return;
      }
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setSyncStatus('saving');
    const snapshotRev = editedRevisionRef.current;

    try {
      const res = await executeVipSubmission({
        studentId: studentScopeKey,
        moduleNumber: selectedModule,
        existingSub,
        workUrl,
        notes,
        captureDataUrl,
        submitForReview,
        editedRevision: snapshotRev,
        getLatestRevision: () => editedRevisionRef.current,
        persistToCloud: async (candidate, submitFlag) => {
          const raw = await onSaveModuleSubmission(
            currentStudent.id,
            candidate,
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
        setErrorMessage(
          res.error ?? 'Gagal menyinkronkan ke server. Draf tetap aman lokal.'
        );
        return;
      }
      if (res.staleEditedDuringSync) {
        setErrorMessage(res.error ?? 'Ada suntingan baru, kirim ulang versi terbaru.');
        return;
      }

      setStatusMessage(
        existingSub?.status === 'passed'
          ? submitForReview
            ? `Revisi Modul ${selectedModule} dikirim terpisah tanpa mengubah hasil lulus.`
            : `Draf revisi Modul ${selectedModule} tersimpan.`
          : submitForReview
            ? `Modul ${selectedModule} berhasil dikirim ke Mentor — progress akan naik setelah di-acc Mentor.`
            : `Draf Modul ${selectedModule} tersimpan & tersinkron ke server.`
      );
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const isPassed = existingSub?.status === 'passed';
  const badge = getModuleStatusBadge(existingSub?.status, existingSub?.score);
  const syncBadge = getSyncStatusBadge(syncStatus);
  const urlPreviewCheck = workUrl.trim()
    ? validateVipEvidenceUrl(workUrl, selectedModule)
    : null;

  return (
    <div className="space-y-5">
      {/* Header + Action Tools */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B45309] dark:text-[#E5B94C]">
            Accelerate VIP · Kurikulum Spreadsheet 24 Pertemuan
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E293B] dark:text-white mt-0.5">
            Modul &amp; Panduan Rumus ({progress.completedCount}/12 · {progress.progressPct}%)
          </h1>
          <p className="text-xs text-slate-500 dark:text-neutral-400">
            Mengetik 10 menit → lihat instruksi &amp; rumus di web → kerjakan langsung di Google Sheets / Excel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={VIP_WORKBOOK_DOWNLOAD_URL}
            download="IDS-Accelerate-Kurikulum-Latihan-Spreadsheet-Siswa.xlsx"
            className="h-9 px-3.5 rounded-xl bg-[#0D274A] hover:bg-[#133666] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh Workbook (.xlsx)</span>
          </a>
          <a
            href="https://sheets.new"
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <span>Buka Google Sheets</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Step 1: Daily 10-Minute Typing Warmup Gate */}
      <div className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] overflow-hidden shadow-xs">
        <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-white/10 bg-slate-50/70 dark:bg-[#131314]">
          {(() => {
            const progressiveVipTyping = resolveProgressiveTypingLevel(currentStudent);
            return (
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#1E293B] dark:text-white">
                <Keyboard className="w-4 h-4 text-[#B45309] dark:text-[#E5B94C]" />
                <span>
                  Sesi Mengetik 10 Menit (Tahap L{progressiveVipTyping.level}/10 · Target{' '}
                  {progressiveVipTyping.targetWpm} WPM)
                </span>
                {dailyTypingCompleted && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                    Selesai Hari Ini ✓
                  </span>
                )}
              </div>
            );
          })()}
          <button
            type="button"
            onClick={() => setManualTypingOpen((prev) => !prev)}
            className="h-7 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1A1E26] text-[11px] font-semibold text-slate-700 dark:text-neutral-200 cursor-pointer"
          >
            {manualTypingOpen ? 'Tutup Panel Ketik' : 'Buka Latihan Ketik 10 Menit'}
          </button>
        </div>

        {manualTypingOpen && (() => {
          const progressiveVipTyping = resolveProgressiveTypingLevel(currentStudent);
          return (
          <div className="p-4">
            <TypingWarmupSection
              studentLevel={progressiveVipTyping.level}
              studentName={currentStudent?.name ?? user.name}
              isStudentLinked={Boolean(currentStudent)}
              durationSeconds={TYPING_SESSION_DURATION_SECONDS}
              sessionResetToken={`vip-${selectedModule}-${getLocalDateKey()}-L${progressiveVipTyping.level}`}
              gateContextBadge={`Pemanasan Harian VIP · Tahap L${progressiveVipTyping.level}/10 (${getTargetWpmForLevel(progressiveVipTyping.level)} WPM)`}
              gateReasonBanner={
                dailyTypingCompleted
                  ? `Tahap L${progressiveVipTyping.level} (${progressiveVipTyping.stageTitle}) — Target ${progressiveVipTyping.targetWpm} WPM.`
                  : `Tahap Ketik Dasar L${progressiveVipTyping.level} (${progressiveVipTyping.stageTitle}) — Target ${progressiveVipTyping.targetWpm} WPM. Selesaikan 10 menit untuk naik tahap & membuka pengumpulan modul.`
              }
              requireFullDuration={!isTesterAccount}
              proceedButtonLabel="Selesai Mengetik — Lanjut ke Modul Latihan"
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
                  onCompleteTypingGate(currentStudent.id, todayTypingKey);
                }
              }}
              onProceedToPractice={() => {
                if (currentStudent && onCompleteTypingGate) {
                  onCompleteTypingGate(currentStudent.id, todayTypingKey);
                }
                setManualTypingOpen(false);
              }}
            />
          </div>
          );
        })()}
      </div>

      {/* 12-Module Progress Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {ACCELERATE_VIP_MODULES.map((m) => {
          const sub = progress.modules[m.moduleNumber];
          const mUnlocked = isVipModuleUnlockedForStudent(m.moduleNumber, progress);
          const active = selectedModule === m.moduleNumber;
          const mPassed = sub?.status === 'passed';
          return (
            <button
              key={m.code}
              type="button"
              onClick={() => setSelectedModule(m.moduleNumber)}
              className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                active
                  ? 'border-[#C81E1E] dark:border-[#E5B94C] bg-amber-50/70 dark:bg-[#E5B94C]/10 shadow-xs'
                  : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#1A1E26] hover:bg-slate-50 dark:hover:bg-white/[0.03]'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                <span className={active ? 'text-[#B45309] dark:text-[#E5B94C]' : 'text-slate-600 dark:text-neutral-300'}>
                  {m.code}
                </span>
                {mPassed ? (
                  <span className="text-emerald-600 dark:text-emerald-400">✓ {sub?.score}%</span>
                ) : !mUnlocked ? (
                  <Lock className="w-3 h-3 text-slate-400" />
                ) : sub?.status === 'submitted' ? (
                  <span className="text-sky-600 dark:text-sky-400">Review</span>
                ) : sub?.status === 'needs_revision' ? (
                  <span className="text-rose-600 dark:text-rose-400">Revisi</span>
                ) : (
                  <span className="text-amber-600 dark:text-[#E5B94C]">Aktif</span>
                )}
              </div>
              <div className="text-[11px] font-semibold text-[#1E293B] dark:text-white mt-0.5 truncate">
                {m.shortTitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Module Content: Instructions + Formulas + Reference Preview + Submission */}
      <div className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-5 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/10">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-amber-500/15 text-[#B45309] dark:text-[#E5B94C] text-[11px] font-mono font-bold">
                {moduleMeta.code} · {moduleMeta.sheetName}
              </span>
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${badge.className}`}>
                {isPassed ? <CheckCircle2 className="w-3 h-3" /> : <ClipboardCheck className="w-3 h-3" />}
                <span>{badge.label}</span>
              </span>
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${syncBadge.className}`}>
                <span>{syncBadge.label}</span>
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#1E293B] dark:text-white">
              {moduleMeta.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              {moduleMeta.monthLabel} · {moduleMeta.sessionLabel} · Tingkat: {moduleMeta.phase}
            </p>
          </div>
        </div>

        {/* Locked Notice if sequential previous module not yet passed */}
        {!unlocked ? (
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] p-6 text-center space-y-2">
            <Lock className="w-7 h-7 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-[#1E293B] dark:text-white">
              Modul {selectedModule} ({moduleMeta.shortTitle}) Masih Terkunci
            </p>
            <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-md mx-auto">
              Selesaikan Modul {selectedModule - 1} dan tunggu Mentor meng-acc nilai minimal {PASSING_SCORE_THRESHOLD}% di Student Score agar modul ini terbuka.
            </p>
          </div>
        ) : !dailyTypingCompleted ? (
          <div className="rounded-2xl border border-amber-300/70 dark:border-[#E5B94C]/35 bg-amber-50/70 dark:bg-amber-950/25 p-5 text-center space-y-2">
            <Keyboard className="w-7 h-7 text-[#B45309] dark:text-[#E5B94C] mx-auto" />
            <p className="text-sm font-bold text-[#1E293B] dark:text-white">
              Selesaikan Mengetik 10 Menit Terlebih Dahulu
            </p>
            <p className="text-xs text-slate-600 dark:text-neutral-300 max-w-lg mx-auto">
              Gunakan panel latihan mengetik 10 menit di atas. Setelah selesai, materi lengkap, daftar rumus, tabel acuan, dan form setor spreadsheet akan terbuka otomatis.
            </p>
          </div>
        ) : (
          <>
            {/* Instructions */}
            <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 p-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-neutral-300">
                Instruksi Tugas (Kerjakan pada Sheet: {moduleMeta.sheetName})
              </p>
              <ol className="list-decimal pl-4 space-y-1.5 text-xs text-slate-700 dark:text-neutral-200">
                {moduleMeta.instructions.map((ins, i) => (
                  <li key={i}>{ins}</li>
                ))}
              </ol>
            </div>

            {/* Formulas Used in This Module (Students view formulas on Web & practice in Spreadsheet) */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#B45309] dark:text-[#E5B94C]" />
                <h3 className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                  Rumus &amp; Format yang Dipakai (Panduan Praktik di Spreadsheet)
                </h3>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {moduleMeta.formulas.map((f, idx) => (
                  <div
                    key={f.label}
                    className="rounded-xl border border-amber-200/80 dark:border-[#E5B94C]/25 bg-amber-50/40 dark:bg-[#131314] p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-[#1E293B] dark:text-white">
                        {f.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopyFormula(f.syntax, idx)}
                        className="h-6 px-2 rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1A1E26] text-[10px] font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        {copiedFormulaIdx === idx ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Salin Rumus</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="px-2.5 py-2 rounded-lg bg-slate-900 text-amber-300 font-mono text-[11px] overflow-x-auto whitespace-pre-wrap break-all">
                      {f.syntax}
                    </pre>
                    {(f.cellExample || f.resultExample) && (
                      <div className="text-[11px] font-mono text-slate-600 dark:text-neutral-300 flex flex-wrap gap-x-3 gap-y-1">
                        {f.cellExample && <span>Sel: {f.cellExample}</span>}
                        {f.resultExample && (
                          <span className="text-emerald-700 dark:text-emerald-400">
                            Hasil Acuan: {f.resultExample}
                          </span>
                        )}
                      </div>
                    )}
                    <p className="text-[11px] text-slate-600 dark:text-neutral-400 leading-relaxed">
                      {f.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Preview Table from Workbook */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1E293B] dark:text-white">
                <Table2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>Contoh Jadi / Tabel Acuan: {moduleMeta.previewTitle}</span>
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
                <table className="w-full text-left text-[11px] border-collapse">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 font-semibold border-b border-slate-200 dark:border-white/10">
                      {moduleMeta.previewHeaders.map((h) => (
                        <th key={h} className="py-2 px-3 whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                    {moduleMeta.previewRows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="py-2 px-3 text-slate-700 dark:text-neutral-300 whitespace-nowrap"
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Final Module Rubric Reference */}
            {selectedModule === 12 && (
              <div className="rounded-xl border border-sky-300/70 dark:border-sky-500/30 bg-sky-50/70 dark:bg-sky-950/25 p-4 space-y-2">
                <p className="text-xs font-bold text-sky-900 dark:text-sky-200">
                  Rubrik Penilaian Tugas Akhir (Kelulusan Terbit 1 Sertifikat Accelerate VIP · Min {PASSING_SCORE_THRESHOLD}%)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]">
                  {VIP_FINAL_RUBRIC.map((r) => (
                    <div key={r.no} className="rounded-lg bg-white/80 dark:bg-[#131314] p-2.5 border border-sky-200/60 dark:border-white/10">
                      <span className="font-bold text-[#1E293B] dark:text-white">{r.criteria} ({r.weightPct}%)</span>
                      <p className="text-slate-500 dark:text-neutral-400 mt-0.5">{r.indicator}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Locked Passed Snapshot Banner */}
            {isPassed && existingSub?.verifiedSnapshot && (
              <div className="rounded-xl border border-emerald-300/80 dark:border-emerald-500/40 bg-emerald-50/80 dark:bg-emerald-950/30 p-3.5 space-y-1.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-200">
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      Bukti Kelulusan Terkunci Aman · Nilai {existingSub.verifiedSnapshot.score}%
                    </span>
                  </span>
                  <a
                    href={existingSub.verifiedSnapshot.workUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 dark:text-sky-300 hover:underline"
                  >
                    <span>Lihat Spreadsheet Lulus</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                  Suntingan baru di bawah ini disimpan sebagai revisi terpisah dan tidak menghapus bukti kelulusan di atas.
                </p>
              </div>
            )}

            {existingSub?.mentorFeedback && (
              <div className="rounded-xl border border-amber-300/80 dark:border-[#E5B94C]/40 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200">
                <strong>Catatan Mentor:</strong> {existingSub.mentorFeedback}
              </div>
            )}

            {/* Evidence Submission Card */}
            <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 p-4 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1E293B] dark:text-white">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>
                  {isPassed
                    ? `Kirim Versi Revisi Opsional (${moduleMeta.code})`
                    : `Setor Tautan Google Sheets / File Kerja (${moduleMeta.code})`}
                </span>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-neutral-300 block">
                  Tautan Google Sheets / Drive Workbook Siswa <span className="text-[#C81E1E]">*</span>
                </label>
                <input
                  type="url"
                  value={workUrl}
                  onChange={(e) => handleFieldChange({ workUrl: e.target.value })}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-amber-500"
                />
                {urlPreviewCheck && !urlPreviewCheck.valid && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">
                    {urlPreviewCheck.error}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-neutral-300 block">
                  Catatan Pengerjaan / Pertanyaan untuk Mentor
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => handleFieldChange({ notes: e.target.value })}
                  placeholder={`Tuliskan rumus apa saja yang sudah Anda terapkan pada sheet ${moduleMeta.sheetName}...`}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-amber-500 resize-y"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="h-9 px-3.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#1A1E26] hover:bg-slate-100 dark:hover:bg-white/5 text-xs font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-2 cursor-pointer">
                  <ImagePlus className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>
                    {captureDataUrl
                      ? 'Ganti Screenshot Pendukung'
                      : 'Lampirkan Screenshot (Opsional)'}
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
                      alt={`Screenshot ${moduleMeta.code}`}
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
                      onClick={() => void handleSaveOrSubmit(lastActionSubmit)}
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
                        ? `Kirim Revisi ${moduleMeta.code}`
                        : `Kirim ${moduleMeta.code} ke Mentor`}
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
