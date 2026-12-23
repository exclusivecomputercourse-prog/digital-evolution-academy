import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  HelpCircle,
  ImagePlus,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { getAdvancedLevelKit } from '../data/advancedModulesData';
import { compressTaskCapture } from '../utils/imageUtils';
import {
  EMPTY_ADVANCED_PROJECT_STATE,
  ProjectDraftRuntimeState,
} from '../utils/projectDraftStorage';

export type AdvancedProjectProgressState = ProjectDraftRuntimeState;
export { EMPTY_ADVANCED_PROJECT_STATE };

function isMeaningfulMilestoneText(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 20) return false;
  const words = trimmed
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9]/g, ''))
    .filter((w) => w.length >= 2);
  const uniqueWords = new Set(words);
  return uniqueWords.size >= 3;
}

function validateProjectUrl(raw: string): {
  valid: boolean;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true };
  try {
    const parsed = new URL(trimmed);
    const isDevLocal =
      typeof import.meta !== 'undefined' &&
      Boolean(import.meta.env?.DEV) &&
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
    if (parsed.protocol !== 'https:' && !isDevLocal) {
      return {
        valid: false,
        error:
          'Wajib gunakan tautan publik aman https:// agar dapat dibuka Mentor dari perangkat lain.',
      };
    }
    if (!isDevLocal && !parsed.hostname.includes('.')) {
      return {
        valid: false,
        error: 'Domain tautan belum lengkap (contoh: https://docs.google.com/...).',
      };
    }
    return { valid: true };
  } catch {
    return {
      valid: false,
      error:
        'Format tautan belum valid. Tempel URL lengkap (diawali https://) yang dapat dibuka Mentor.',
    };
  }
}

interface AdvancedProjectModalProps {
  level: number;
  projectTitle: string;
  projectBrief: string;
  deliverables: string[];
  progressState: AdvancedProjectProgressState;
  isAlreadySubmitted: boolean;
  canOpenMentorDashboard: boolean;
  hasActiveHelpRequest: boolean;
  onRequestMentorHelp: (note?: string) => void;
  onOpenMentorDashboard: () => void;
  onUpdateState: (
    updater: (prev: AdvancedProjectProgressState) => AdvancedProjectProgressState
  ) => void;
  onRetrySaveDraft?: () => void;
  onSubmitComplete: (
    summaryText: string,
    captureDataUrl?: string,
    workUrl?: string
  ) => void;
  onClose: () => void;
}

export const AdvancedProjectModal: React.FC<AdvancedProjectModalProps> = ({
  level,
  projectTitle,
  projectBrief,
  deliverables,
  progressState,
  isAlreadySubmitted,
  canOpenMentorDashboard,
  hasActiveHelpRequest,
  onRequestMentorHelp,
  onOpenMentorDashboard,
  onUpdateState,
  onRetrySaveDraft,
  onSubmitComplete,
  onClose,
}) => {
  const kit = getAdvancedLevelKit(level);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const selectionSeqRef = useRef(0);

  const milestones = kit?.projectMilestones ?? [];
  const urlValidation = useMemo(
    () => validateProjectUrl(progressState.workUrl),
    [progressState.workUrl]
  );

  const progressStats = useMemo(() => {
    const completedMilestones = milestones.filter((m) =>
      isMeaningfulMilestoneText(progressState.milestones[m.id] ?? '')
    ).length;
    const hasValidUrl =
      progressState.workUrl.trim().length > 0 && urlValidation.valid;
    const hasImage = progressState.captureDataUrl.trim().length > 0;
    const hasProof = hasImage || hasValidUrl;
    const totalSteps = Math.max(1, milestones.length + 1);
    const doneSteps = completedMilestones + (hasProof ? 1 : 0);
    return {
      completedMilestones,
      hasProof,
      totalSteps,
      doneSteps,
      pct: Math.round((doneSteps / totalSteps) * 100),
      canSubmit:
        milestones.length > 0 &&
        completedMilestones === milestones.length &&
        hasProof &&
        urlValidation.valid &&
        !progressState.captureSaveFailed &&
        !uploadError,
    };
  }, [
    milestones,
    progressState,
    urlValidation.valid,
    uploadError,
  ]);

  if (!kit) {
    return (
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        onClick={onClose}
      >
        <div
          className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-bold text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Materi Project Belum Tersedia</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white flex items-center justify-center cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
            Panduan Project Lanjutan untuk Level {level} belum terdaftar. Hubungi Mentor untuk arahan proyek.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full h-9 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-[#131314] text-xs font-semibold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    );
  }

  const handleAttachFile = async (blob: File | Blob) => {
    const seq = ++selectionSeqRef.current;
    setIsProcessingImage(true);
    setUploadError(null);
    try {
      const compressed = await compressTaskCapture(blob);
      if (selectionSeqRef.current !== seq) return;
      onUpdateState((prev) => ({
        ...prev,
        captureDataUrl: compressed,
        pendingLegacyCaptureUrl: undefined,
        legacyCaptureDecision: 'accepted',
        hasCaptureImage: true,
        captureSaveFailed: false,
        saveError: undefined,
      }));
    } catch (err) {
      if (selectionSeqRef.current !== seq) return;
      const errMsg =
        err instanceof Error
          ? err.message
          : 'Gagal memproses gambar tangkapan layar.';
      onUpdateState((prev) => ({
        ...prev,
        captureDataUrl: '',
        pendingLegacyCaptureUrl: undefined,
        legacyCaptureDecision: 'discarded',
        hasCaptureImage: false,
        captureSaveFailed: true,
        saveStatus: 'error',
        saveError: errMsg,
      }));
      setUploadError(errMsg);
    } finally {
      if (selectionSeqRef.current === seq) {
        setIsProcessingImage(false);
      }
    }
  };

  const handlePaste = async (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = Array.from(e.clipboardData?.items ?? []);
    const imgItem = items.find((i) => i.type.startsWith('image/'));
    if (!imgItem) {
      setUploadError(
        'Clipboard tidak berisi gambar. Ambil screenshot dulu (Win+Shift+S), klik kotak ini lalu tekan Ctrl+V.'
      );
      return;
    }
    e.preventDefault();
    const blob = imgItem.getAsFile();
    if (blob) {
      await handleAttachFile(blob);
    }
  };

  const copyResource = async (idx: number, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(`proj-res-${idx}`);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubmit = () => {
    if (!progressStats.canSubmit || isProcessingImage) return;
    const summaryLines = [
      `PROJECT LANJUTAN LEVEL ${level}: ${projectTitle}`,
      ...milestones.map(
        (m, i) =>
          `${i + 1}. ${m.label}: ${(progressState.milestones[m.id] ?? '').trim()}`
      ),
      progressState.workUrl.trim()
        ? `Link Karya / Drive / Demo: ${progressState.workUrl.trim()}`
        : '',
    ].filter(Boolean);

    onSubmitComplete(
      summaryLines.join('\n'),
      progressState.captureDataUrl.trim() || undefined,
      progressState.workUrl.trim()
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Project Lanjutan Level ${level}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200/85 dark:border-white/[0.1] p-5 sm:p-7 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.08] pb-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-gradient-to-r from-[#C81E1E] to-amber-600 dark:from-[#E5B94C] dark:to-amber-400 text-white dark:text-[#131314] text-[11px] font-mono font-bold inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                <span>PROJECT LANJUTAN · LEVEL {level}</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-[#131314] text-[11px] font-mono font-semibold text-slate-700 dark:text-neutral-200">
                {progressStats.pct}% Siap ({progressStats.doneSteps}/
                {progressStats.totalSteps})
              </span>
              {progressState.saveStatus === 'saved' && progressState.savedAt && (
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/35 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-500/25">
                  Tersimpan{' '}
                  {new Date(progressState.savedAt).toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
              )}
              {progressState.saveStatus === 'error' && (
                <span className="px-2 py-0.5 rounded-md bg-red-50 dark:bg-red-950/40 text-[10px] font-semibold text-[#C81E1E] dark:text-[#FCA5A5] border border-red-200/80 dark:border-red-500/30 inline-flex items-center gap-1.5">
                  <span>Gagal simpan draf lokal</span>
                  {onRetrySaveDraft && (
                    <button
                      type="button"
                      onClick={onRetrySaveDraft}
                      className="underline font-bold cursor-pointer"
                    >
                      Coba Lagi
                    </button>
                  )}
                </span>
              )}
            </div>
            {progressState.saveStatus === 'error' && progressState.saveError && (
              <p className="text-[11px] font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
                {progressState.saveError}
              </p>
            )}
            <h3 className="text-base sm:text-xl font-bold text-[#1E293B] dark:text-white leading-snug">
              {projectTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400 leading-relaxed">
              {projectBrief}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                canOpenMentorDashboard
                  ? onOpenMentorDashboard()
                  : onRequestMentorHelp(
                      `Butuh arahan pada Project Akhir Level ${level}: ${projectTitle}`
                    )
              }
              className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                hasActiveHelpRequest
                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-500/40'
                  : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/10 hover:border-[#C81E1E] dark:hover:border-[#E5B94C]'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>
                {canOpenMentorDashboard
                  ? 'Panel Mentor'
                  : hasActiveHelpRequest
                    ? 'Panggilan Terkirim'
                    : 'Panggil Mentor'}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup jendela project"
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-2 rounded-full bg-slate-100 dark:bg-[#131314] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#C81E1E] to-emerald-500 dark:from-[#E5B94C] dark:to-emerald-400 transition-all duration-300"
              style={{ width: `${progressStats.pct}%` }}
            />
          </div>
          {deliverables.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {deliverables.map((d, dIdx) => (
                <span
                  key={dIdx}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] text-slate-600 dark:text-neutral-300"
                >
                  • {d}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* External App Launchers & Copyable Blueprints */}
        <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
              Perangkat Kerja & Template Project Level {level}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={kit.primaryAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-8 px-3 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{kit.primaryAppLabel}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              {kit.secondaryAppUrl && (
                <a
                  href={kit.secondaryAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>{kit.secondaryAppLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {kit.copyResources.map((res, rIdx) => (
              <div
                key={rIdx}
                className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200/75 dark:border-white/[0.08] p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-[#1E293B] dark:text-white truncate">
                    {res.label}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-neutral-400 line-clamp-1">
                    {res.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyResource(rIdx, res.content)}
                  className="h-7 px-2.5 rounded-md bg-slate-100 dark:bg-[#131314] hover:bg-slate-200 dark:hover:bg-white/10 text-[11px] font-semibold text-[#1E293B] dark:text-white inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  {copiedId === `proj-res-${rIdx}` ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span>Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 3 Milestone Inputs */}
        <div className="space-y-3">
          {milestones.map((m, idx) => {
            const val = progressState.milestones[m.id] ?? '';
            const isDone = isMeaningfulMilestoneText(val);
            return (
              <div
                key={m.id}
                className={`rounded-xl border p-4 space-y-2 transition-colors ${
                  isDone
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/15 border-emerald-300/80 dark:border-emerald-500/35'
                    : 'bg-slate-50 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.08]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-[11px] font-mono text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span>{m.label}</span>
                  </label>
                  <span
                    className={`text-[10px] font-semibold inline-flex items-center gap-1 ${
                      isDone
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-slate-400 dark:text-neutral-500'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isDone ? 'Lengkap' : 'Min. 20 karakter & 3 kata nyata'}</span>
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  {m.hint}
                </p>
                <textarea
                  rows={2}
                  value={val}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    onUpdateState((prev) => ({
                      ...prev,
                      milestones: {
                        ...prev.milestones,
                        [m.id]: nextVal,
                      },
                    }));
                  }}
                  placeholder={m.placeholder}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-3 py-2 text-xs text-[#1E293B] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/30 dark:focus:ring-[#E5B94C]/30"
                />
              </div>
            );
          })}
        </div>

        {/* Final Proof: URL + Screenshot Paste/Drop Box */}
        <div
          tabIndex={0}
          onPaste={handlePaste}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer?.files?.[0];
            if (file) {
              void handleAttachFile(file);
            }
          }}
          className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 bg-slate-50/70 dark:bg-[#131314] p-4 space-y-3 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
              Bukti Karya Project Akhir (Screenshot Ctrl+V atau Tautan Link)
              {isProcessingImage && (
                <span className="ml-1 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/50 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                  Memproses gambar...
                </span>
              )}
            </span>
            <label className="h-8 px-3 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-[11px] font-semibold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5 cursor-pointer">
              <ImagePlus className="w-3.5 h-3.5" />
              <span>Unggah Gambar</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleAttachFile(file);
                  e.currentTarget.value = '';
                }}
              />
            </label>
          </div>

          <input
            type="url"
            value={progressState.workUrl}
            onChange={(e) => {
              const v = e.target.value;
              onUpdateState((prev) => ({ ...prev, workUrl: v }));
            }}
            placeholder="Tempel tautan https:// (Google Drive / Sheets / Canva / Apps Script / Demo App)..."
            className={`w-full rounded-lg border bg-white dark:bg-[#1E1F20] px-3 py-2 text-xs text-[#1E293B] dark:text-white ${
              !urlValidation.valid
                ? 'border-red-400 dark:border-red-500/60'
                : 'border-slate-200 dark:border-white/10'
            }`}
          />
          {!urlValidation.valid && urlValidation.error && (
            <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
              {urlValidation.error}
            </p>
          )}
          <p className="text-[10.5px] text-slate-500 dark:text-neutral-400">
            Pastikan izin link disetel terbuka untuk peninjauan Mentor (jika masih Private/Restricted, Mentor akan menandai perlu akses).
          </p>

          {progressState.pendingLegacyCaptureUrl && !progressState.captureDataUrl && (
            <div className="rounded-lg border border-amber-300/80 dark:border-[#E5B94C]/40 bg-amber-50/80 dark:bg-amber-950/30 p-3 space-y-2">
              <p className="text-[11px] font-semibold text-amber-900 dark:text-[#FCD34D]">
                Ditemukan gambar draf format lama. Konfirmasi apakah gambar ini masih sesuai dengan teks Anda:
              </p>
              <div className="max-h-36 overflow-hidden rounded border border-amber-200/70 dark:border-white/10 bg-white dark:bg-black/40">
                <img
                  src={progressState.pendingLegacyCaptureUrl}
                  alt="Kandidat gambar draf lama"
                  className="w-full max-h-36 object-contain"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateState((prev) => ({
                      ...prev,
                      captureDataUrl: prev.pendingLegacyCaptureUrl ?? '',
                      pendingLegacyCaptureUrl: undefined,
                      legacyCaptureDecision: 'accepted',
                      hasCaptureImage: Boolean(
                        prev.pendingLegacyCaptureUrl?.trim()
                      ),
                      captureSaveFailed: false,
                      saveError: undefined,
                    }))
                  }
                  className="h-7 px-3 rounded-md bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
                >
                  Gunakan Gambar Ini
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateState((prev) => ({
                      ...prev,
                      captureDataUrl: '',
                      pendingLegacyCaptureUrl: undefined,
                      legacyCaptureDecision: 'discarded',
                      hasCaptureImage: false,
                      captureSaveFailed: false,
                      saveError: undefined,
                    }))
                  }
                  className="h-7 px-3 rounded-md border border-slate-300 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-[11px] font-semibold text-slate-700 dark:text-neutral-200 cursor-pointer"
                >
                  Buang Gambar Lama
                </button>
              </div>
            </div>
          )}

          {progressState.captureDataUrl && (
            <div className="relative rounded-lg overflow-hidden border border-slate-200 dark:border-white/10 max-h-52">
              <img
                src={progressState.captureDataUrl}
                alt="Preview bukti project"
                className="w-full h-full object-contain bg-white dark:bg-black/40"
              />
              <button
                type="button"
                onClick={() =>
                  onUpdateState((prev) => ({
                    ...prev,
                    captureDataUrl: '',
                    pendingLegacyCaptureUrl: undefined,
                    legacyCaptureDecision: 'discarded',
                    hasCaptureImage: false,
                    captureSaveFailed: false,
                    saveError: undefined,
                  }))
                }
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-red-600 cursor-pointer"
                aria-label="Hapus gambar"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {(uploadError || progressState.captureSaveFailed) && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50/70 dark:bg-red-950/20 px-3 py-2">
              <p className="text-[11px] text-red-700 dark:text-red-300 font-medium">
                {uploadError ??
                  progressState.saveError ??
                  'Lampiran gambar gagal diproses atau disimpan. Pilih ulang gambar.'}
              </p>
              {progressState.workUrl.trim().length > 0 && urlValidation.valid && (
                <button
                  type="button"
                  onClick={() => {
                    setUploadError(null);
                    onUpdateState((prev) => ({
                      ...prev,
                      captureSaveFailed: false,
                      captureSaveError: undefined,
                      saveError: undefined,
                    }));
                  }}
                  className="text-[11px] font-semibold text-red-700 dark:text-red-300 underline cursor-pointer shrink-0"
                >
                  Pakai Tautan Saja
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer Submit */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-[11px] text-slate-500 dark:text-neutral-400">
            Lengkapi ke-3 tahap ringkasan di atas + minimal 1 bukti (Screenshot atau Tautan Link).
          </p>
          <button
            type="button"
            disabled={!progressStats.canSubmit || isProcessingImage}
            onClick={handleSubmit}
            className={`h-10 px-5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all ${
              progressStats.canSubmit && !isProcessingImage
                ? 'bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] cursor-pointer shadow-sm'
                : 'bg-slate-200 dark:bg-white/10 text-slate-400 dark:text-neutral-500 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
            <span>
              {isProcessingImage
                ? 'Memproses Gambar...'
                : isAlreadySubmitted
                  ? `Kirim Pembaruan Project Level ${level}`
                  : `Kirim Project Level ${level} ke Mentor`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
