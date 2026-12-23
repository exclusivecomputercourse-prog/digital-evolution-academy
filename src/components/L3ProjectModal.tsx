import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Camera,
  Check,
  CheckCircle2,
  Clipboard,
  Copy,
  ExternalLink,
  FileText,
  HelpCircle,
  ImagePlus,
  Loader2,
  RefreshCw,
  Send,
  ShieldAlert,
  Table2,
  Trash2,
  X,
} from 'lucide-react';
import { compressTaskCapture } from '../utils/imageUtils';
import {
  ProjectEvidenceSlotName,
  ProjectUrlValidationResult,
  validateProjectEvidenceUrl,
} from '../utils/projectEvidence';
import { KopAndEsignKit } from './Level3FormatModal';

export type L3SlotSyncStatus = 'empty' | 'local_saved' | 'sync_failed' | 'synced';

export interface L3ProjectProgressState {
  spreadCaptureDataUrl: string;
  spreadUrl: string;
  spreadDriveFileUrl?: string;
  spreadDriveFolderUrl?: string;
  spreadSyncStatus?: L3SlotSyncStatus;
  spreadSyncError?: string;
  docsCaptureDataUrl: string;
  docsUrl: string;
  docsDriveFileUrl?: string;
  docsDriveFolderUrl?: string;
  docsSyncStatus?: L3SlotSyncStatus;
  docsSyncError?: string;
  storageError?: string;
  cloudSyncPending?: boolean;
  cloudSyncError?: string;
}

export const EMPTY_L3_PROJECT_STATE: L3ProjectProgressState = {
  spreadCaptureDataUrl: '',
  spreadUrl: '',
  docsCaptureDataUrl: '',
  docsUrl: '',
};

export function computeL3ProjectProgress(state?: Partial<L3ProjectProgressState>) {
  const s: L3ProjectProgressState = {
    ...EMPTY_L3_PROJECT_STATE,
    ...(state ?? {}),
  };
  const spreadValidation: ProjectUrlValidationResult = s.spreadUrl.trim()
    ? validateProjectEvidenceUrl(s.spreadUrl, 'spreadsheet')
    : { valid: false };
  const docsValidation: ProjectUrlValidationResult = s.docsUrl.trim()
    ? validateProjectEvidenceUrl(s.docsUrl, 'document')
    : { valid: false };

  const spreadHasImage = s.spreadCaptureDataUrl.trim().length > 0;
  const docsHasImage = s.docsCaptureDataUrl.trim().length > 0;
  const spreadDone = spreadHasImage || spreadValidation.valid;
  const docsDone = docsHasImage || docsValidation.valid;
  const doneCount = (spreadDone ? 1 : 0) + (docsDone ? 1 : 0);

  return {
    spreadDone,
    docsDone,
    spreadHasImage,
    docsHasImage,
    spreadValidation,
    docsValidation,
    doneCount,
    totalCount: 2,
    pct: Math.round((doneCount / 2) * 100),
    canSubmit: spreadDone && docsDone,
  };
}

const SHEET1_REFERENCE_TSV = [
  'REKAP EVALUASI & IURAN SISWA TAHUN KE-1 — IDS LAB (FORMAT A4 LANDSCAPE)',
  'No\tNama Siswa\tKelas\tIuran Lab\tNilai Akhir\tStatus (=IF)',
  '1\tAndi Pratama\tL3-A\t150000\t88\t=IF(E3>=75,"Lulus","Belum")',
  '2\tSiti Rahma\tL3-A\t150000\t95\t=IF(E4>=75,"Lulus","Belum")',
  '3\tBudi Santoso\tL3-B\t100000\t68\t=IF(E5>=75,"Lulus","Belum")',
  '4\tCitra Dewi\tL3-A\t150000\t91\t=IF(E6>=75,"Lulus","Belum")',
  '5\tDimas Wijaya\tL3-B\t125000\t82\t=IF(E7>=75,"Lulus","Belum")',
  '\tTotal Iuran (=SUM)\t\t=SUM(D3:D7)\t\t',
  '\tRata-Rata Nilai (=AVERAGE)\t\t\t=AVERAGE(E3:E7)\t',
  '\tTotal Iuran Kelas L3-A (=SUMIF)\t\t=SUMIF(C3:C7,"L3-A",D3:D7)\t\t',
  '\tJumlah Siswa Lulus (=COUNTIF)\t\t\t\t=COUNTIF(F3:F7,"Lulus")',
].join('\n');

const SHEET2_RAW_TSV = [
  'REKAP EVALUASI & IURAN SISWA TAHUN KE-1 — IDS LAB',
  'No\tNama Siswa\tKelas\tIuran Lab\tNilai Akhir\tStatus',
  '1\tAndi Pratama\tL3-A\t150000\t88\t',
  '2\tSiti Rahma\tL3-A\t150000\t95\t',
  '3\tBudi Santoso\tL3-B\t100000\t68\t',
  '4\tCitra Dewi\tL3-A\t150000\t91\t',
  '5\tDimas Wijaya\tL3-B\t125000\t82\t',
  '\tTotal Iuran\t\t\t\t',
  '\tRata-Rata Nilai\t\t\t\t',
  '\tTotal Iuran Kelas L3-A\t\t\t\t',
  '\tJumlah Siswa Lulus\t\t\t\t',
].join('\n');

const DOCS_LETTER_TEMPLATE = [
  'Bandung, 11 Desember 2026',
  '',
  'Nomor    : 047/IDS-LAB/XII/2026',
  'Lampiran : 1 (Satu) Berkas',
  'Perihal  : Undangan Ujian Kelulusan Tahun Ke-1 (Level 3)',
  '',
  'Kepada Yth.',
  'Bapak/Ibu Orang Tua / Wali Siswa Kelas Level 3',
  'Di Tempat',
  '',
  'Dengan hormat,',
  'Sehubungan dengan berakhirnya pembelajaran Tahun Ke-1 di IDS Lab, kami mengundang siswa/wali untuk mengikuti agenda evaluasi kelulusan dengan rincian jadwal sebagai berikut:',
  '',
  '[SISIPKAN TABEL BER-BORDER 3x4 DI SINI]',
  'Waktu\tKegiatan Evaluasi\tKeterangan',
  '13.00 - 13.30 WIB\tUji Praktik Spreadsheet (A4 Landscape)\tSheet 1 Contoh & Sheet 2 Siswa',
  '13.30 - 14.00 WIB\tUji Praktik Surat Resmi Google Docs\tKop, Tabel Ber-Border & E-Sign',
  '14.00 - 14.30 WIB\tVerifikasi Kelulusan Mentor\tPenentuan Naik Tahun Ke-2',
  '',
  'Demikian surat undangan resmi ini kami sampaikan. Atas perhatian dan kehadirannya kami ucapkan terima kasih.',
  '',
  'Hormat kami,',
  'Panitia Ujian Tahun Ke-1,',
  '',
  '',
  '( Nama Lengkap Siswa Anda )',
].join('\n');

interface CaptureUploadPanelProps {
  idPrefix: string;
  slot: ProjectEvidenceSlotName;
  label: string;
  captureValue: string;
  linkValue: string;
  linkPlaceholder: string;
  urlValidation: ProjectUrlValidationResult;
  syncStatus?: L3SlotSyncStatus;
  syncError?: string;
  retryingSlot?: boolean;
  onRetrySlotSync?: () => void;
  onCaptureChange: (dataUrl: string) => void;
  onLinkChange: (val: string) => void;
}

const CaptureUploadPanel: React.FC<CaptureUploadPanelProps> = ({
  idPrefix,
  slot,
  label,
  captureValue,
  linkValue,
  linkPlaceholder,
  urlValidation,
  syncStatus,
  syncError,
  retryingSlot = false,
  onRetrySlotSync,
  onCaptureChange,
  onLinkChange,
}) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleBlob = async (blob: File | Blob) => {
    setErrorMsg(null);
    try {
      const compressed = await compressTaskCapture(blob);
      onCaptureChange(compressed);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal memproses gambar capture.'
      );
    }
  };

  const handlePaste = async (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = Array.from(e.clipboardData?.items ?? []);
    const imgItem = items.find((it) => it.type.startsWith('image/'));
    if (!imgItem) {
      setErrorMsg(
        'Clipboard belum berisi gambar. Screenshot hasil kerja dulu (Win+Shift+S), lalu klik kotak ini & tekan Ctrl+V.'
      );
      return;
    }
    e.preventDefault();
    const f = imgItem.getAsFile();
    if (f) await handleBlob(f);
  };

  const hasLinkText = linkValue.trim().length > 0;
  const linkBorderClass = hasLinkText
    ? urlValidation.valid
      ? urlValidation.isGenericDriveLink
        ? 'border-amber-400 dark:border-amber-500/60'
        : 'border-emerald-400 dark:border-emerald-500/60'
      : 'border-red-400 dark:border-red-500/60'
    : 'border-slate-200 dark:border-white/10';

  return (
    <div className="space-y-2.5 pt-2 border-t border-slate-200/70 dark:border-white/[0.07]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-[#1E293B] dark:text-white">{label}</p>
        {syncStatus && syncStatus !== 'empty' && (
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
              syncStatus === 'synced'
                ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-300/70'
                : syncStatus === 'sync_failed'
                  ? 'bg-red-50 dark:bg-red-950/35 text-[#B91C1C] dark:text-[#FCA5A5] border-red-300/70'
                  : 'bg-amber-50 dark:bg-amber-950/35 text-amber-800 dark:text-amber-200 border-amber-300/70'
            }`}
          >
            {syncStatus === 'synced'
              ? 'Bukti tersimpan & tersinkron ✓'
              : syncStatus === 'sync_failed'
                ? 'Gagal mengunggah bukti ini'
                : 'Tersimpan lokal (siap dikirim)'}
          </span>
        )}
      </div>

      <p className="text-[11px] text-slate-500 dark:text-neutral-400">
        Jaga privasi: potong gambar agar kotak masuk pribadi, alamat email pribadi, dan tab browser lain tidak terlihat. Jangan gunakan opsi berbagi publik terbuka di luar mentor.
      </p>

      <div
        tabIndex={0}
        onPaste={handlePaste}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer?.files?.[0];
          if (f && f.type.startsWith('image/')) void handleBlob(f);
        }}
        className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 bg-white dark:bg-[#1C1D20] p-3 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
      >
        {captureValue ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={captureValue}
                alt={`Capture ${idPrefix}`}
                className="w-24 h-16 rounded-lg object-cover border border-slate-200 dark:border-white/10 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 shrink-0" />
                  <span>Bukti Capture {slot === 'spreadsheet' ? 'Spreadsheet' : 'Docs'} Siap ✓</span>
                </p>
                <p className="text-[11px] text-slate-400">
                  Klik kotak ini &amp; tekan Ctrl+V untuk mengganti gambar tanpa mengubah bukti lain.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-center">
              <label className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 text-[11px] font-medium text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1 cursor-pointer">
                <ImagePlus className="w-3 h-3" />
                <span>Ganti</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleBlob(f);
                    e.currentTarget.value = '';
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => onCaptureChange('')}
                aria-label={`Hapus gambar ${slot}`}
                className="h-8 px-2 rounded-lg border border-slate-200 dark:border-white/15 text-[11px] text-slate-500 hover:text-red-600 dark:text-neutral-400 dark:hover:text-red-400 inline-flex items-center cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-neutral-400">
              <Clipboard className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C] shrink-0" />
              <span>
                Klik kotak ini lalu tekan{' '}
                <strong className="font-mono text-[#1E293B] dark:text-white">
                  Ctrl+V
                </strong>{' '}
                untuk tempel capture hasil
              </span>
            </div>
            <label className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] text-[11px] font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto">
              <ImagePlus className="w-3.5 h-3.5" />
              <span>Pilih Gambar</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleBlob(f);
                  e.currentTarget.value = '';
                }}
              />
            </label>
          </div>
        )}
      </div>

      {errorMsg && (
        <p className="text-[11px] font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
          {errorMsg}
        </p>
      )}

      <div className="space-y-1">
        <input
          type="url"
          value={linkValue}
          onChange={(e) => onLinkChange(e.target.value)}
          placeholder={linkPlaceholder}
          aria-label={label}
          className={`w-full h-9 px-3 rounded-xl border bg-white dark:bg-[#1C1D20] text-xs text-[#1E293B] dark:text-white focus:outline-none ${linkBorderClass}`}
        />
        {hasLinkText && urlValidation.valid && !urlValidation.isGenericDriveLink && (
          <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
            Tautan {slot === 'spreadsheet' ? 'Google Sheets' : 'Google Docs'} tervalidasi ({urlValidation.host}) ✓
          </p>
        )}
        {hasLinkText && urlValidation.valid && urlValidation.isGenericDriveLink && (
          <p className="text-[11px] font-medium text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{urlValidation.serviceWarning}</span>
          </p>
        )}
        {hasLinkText && !urlValidation.valid && urlValidation.error && (
          <p className="text-[11px] font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
            {urlValidation.error}
          </p>
        )}
      </div>

      {syncStatus === 'sync_failed' && (
        <div className="rounded-lg border border-red-300/80 dark:border-red-500/40 bg-red-50/80 dark:bg-red-950/30 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">
            {syncError ?? 'Unggahan bukti ini gagal. Draf dan bukti lainnya tetap tersimpan aman.'}
          </span>
          {onRetrySlotSync && (
            <button
              type="button"
              disabled={retryingSlot}
              onClick={onRetrySlotSync}
              className="h-7 px-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
            >
              {retryingSlot ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <RefreshCw className="w-3 h-3" />
              )}
              <span>Kirim Ulang Bukti Ini</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

interface L3ProjectModalProps {
  progressState: L3ProjectProgressState;
  isAlreadySubmitted: boolean;
  canOpenMentorDashboard?: boolean;
  hasActiveHelpRequest?: boolean;
  onRequestMentorHelp?: (note: string) => void;
  onOpenMentorDashboard?: () => void;
  onUpdateState: (
    updater: (prev: L3ProjectProgressState) => L3ProjectProgressState
  ) => void;
  onSubmitProject?: (
    state: L3ProjectProgressState,
    onSlowNotice?: (msg: string) => void
  ) => Promise<{
    ok: boolean;
    stale?: boolean;
    ignored?: boolean;
    syncedToCloud?: boolean;
    errorMessage?: string;
  }>;
  onRetrySlot?: (
    slot: ProjectEvidenceSlotName
  ) => Promise<{ ok: boolean; errorMessage?: string }>;
  onSubmitComplete: (summaryText: string, captureDataUrl?: string) => void;
  onClose: () => void;
}

export const L3ProjectModal: React.FC<L3ProjectModalProps> = ({
  progressState,
  isAlreadySubmitted,
  canOpenMentorDashboard = false,
  hasActiveHelpRequest = false,
  onRequestMentorHelp,
  onOpenMentorDashboard,
  onUpdateState,
  onSubmitProject,
  onRetrySlot,
  onSubmitComplete,
  onClose,
}) => {
  const metrics = computeL3ProjectProgress(progressState);
  const [copiedId, setCopiedId] = useState<'s1' | 's2' | 'doc' | null>(null);
  const [helpNote, setHelpNote] = useState('');
  const [helpSentLocal, setHelpSentLocal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [retryingSlot, setRetryingSlot] = useState<ProjectEvidenceSlotName | null>(null);
  const [submitFeedback, setSubmitFeedback] = useState<{
    kind: 'error' | 'warn' | 'success';
    text: string;
  } | null>(null);

  const handleCopy = async (id: 's1' | 's2' | 'doc', content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="l3-project-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#1E1F20]/95 backdrop-blur-md px-6 py-5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-[#E5B94C]/15 font-mono text-[11px] font-bold text-[#B45309] dark:text-[#E5B94C]">
                  UJIAN KELULUSAN TAHUN KE-1 (TANPA KUIS)
                </span>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400">
                  Hanya 2 Tugas: Spreadsheet &amp; Google Docs
                </span>
              </div>
              <h2
                id="l3-project-title"
                className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug"
              >
                Ujian Akhir Tahun Ke-1: Spreadsheet 2-Sheet A4 Landscape &amp; Surat Lengkap Docs
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                Tuntaskan kedua tugas praktik di bawah ini untuk dinyatakan lulus Tahun Ke-1 dan naik ke Tahun Ke-2 (Level 4).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Ujian Kelulusan Tahun Ke-1"
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-7 space-y-6">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-slate-600 dark:text-neutral-300">
                Progres Kelulusan Tahun Ke-1: {metrics.doneCount}/2 Tugas Tuntas (Spreadsheet{' '}
                {metrics.spreadDone ? '✓' : '· Belum'} · Google Docs{' '}
                {metrics.docsDone ? '✓' : '· Belum'})
              </span>
              <span className="font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
                {metrics.pct}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 dark:bg-[#E5B94C] transition-all duration-200"
                style={{ width: `${metrics.pct}%` }}
              />
            </div>
          </div>

          {/* =============================================================== */}
          {/* TUGAS 1: GOOGLE SHEETS (SHEET 1 CONTOH + SHEET 2 DATA MENTAH)   */}
          {/* =============================================================== */}
          <section className="rounded-2xl border border-slate-200/90 dark:border-white/[0.1] bg-slate-50/75 dark:bg-[#131314] p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/50 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1">
                    <Table2 className="w-3 h-3" />
                    <span>Tugas 1 dari 2 · Google Sheets</span>
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-[#1E293B] dark:text-white">
                    Ujian Spreadsheet (2 Sheet: Format A4 Landscape &amp; Fungsi Logika Level 2–3)
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                  <strong>Sheet 1</strong> berisi contoh lengkap siap cetak format <strong>A4 Landscape</strong>.{' '}
                  <strong>Sheet 2</strong> berisi tulisan &amp; angka mentah saja — tugasmu menyamakan seluruh <strong>format</strong> dan <strong>rumus</strong> di Sheet 2 agar hasil akhir angka &amp; cetaknya persis seperti Sheet 1!
                </p>
              </div>
              <a
                href="https://docs.google.com/spreadsheets/"
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 px-3.5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Buka Google Sheets</span>
              </a>
            </div>

            {/* Sheet 1 Preview (Contoh Lengkap A4 Landscape) */}
            <div className="rounded-xl border border-emerald-300/75 dark:border-emerald-500/35 bg-white dark:bg-[#1C1D20] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    Sheet 1 · Contoh Lengkap (Format A4 Landscape Siap Cetak + Rumus Aktif)
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Page Setup: Kertas A4 · Landscape · Fit to width · Merge A1:F1 · Header warna + Borders · Freeze 2 baris · Format Rp.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopy('s1', SHEET1_REFERENCE_TSV)}
                  className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
                    copiedId === 's1'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-[#131314] text-[#1E293B] dark:text-white border-slate-200 dark:border-white/15'
                  }`}
                >
                  {copiedId === 's1' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {copiedId === 's1'
                      ? 'Contoh Sheet 1 Disalin ✓'
                      : 'Salin Contoh (Sheet 1)'}
                  </span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-300 dark:border-white/15">
                <table className="w-full text-[11px] text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-800 text-white text-center">
                      <th colSpan={6} className="py-2 px-3 font-bold tracking-wide">
                        REKAP EVALUASI &amp; IURAN SISWA TAHUN KE-1 — IDS LAB (A4 LANDSCAPE)
                      </th>
                    </tr>
                    <tr className="bg-amber-100/90 dark:bg-[#E5B94C]/20 text-[#1E293B] dark:text-white font-bold border-b border-slate-300 dark:border-white/15">
                      <th className="py-1.5 px-2.5 border-r border-slate-200 dark:border-white/10">No</th>
                      <th className="py-1.5 px-2.5 border-r border-slate-200 dark:border-white/10">Nama Siswa</th>
                      <th className="py-1.5 px-2.5 border-r border-slate-200 dark:border-white/10">Kelas</th>
                      <th className="py-1.5 px-2.5 border-r border-slate-200 dark:border-white/10">Iuran Lab (Rp)</th>
                      <th className="py-1.5 px-2.5 border-r border-slate-200 dark:border-white/10">Nilai Akhir</th>
                      <th className="py-1.5 px-2.5">Status (=IF)</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono divide-y divide-slate-200 dark:divide-white/10 text-slate-700 dark:text-neutral-200">
                    {[
                      ['1', 'Andi Pratama', 'L3-A', 'Rp150.000', '88', 'Lulus'],
                      ['2', 'Siti Rahma', 'L3-A', 'Rp150.000', '95', 'Lulus'],
                      ['3', 'Budi Santoso', 'L3-B', 'Rp100.000', '68', 'Belum'],
                      ['4', 'Citra Dewi', 'L3-A', 'Rp150.000', '91', 'Lulus'],
                      ['5', 'Dimas Wijaya', 'L3-B', 'Rp125.000', '82', 'Lulus'],
                    ].map((r, i) => (
                      <tr key={i} className="divide-x divide-slate-200 dark:divide-white/10">
                        {r.map((c, j) => (
                          <td
                            key={j}
                            className={`py-1.5 px-2.5 whitespace-nowrap ${
                              j === 5
                                ? c === 'Lulus'
                                  ? 'font-bold text-emerald-700 dark:text-emerald-300'
                                  : 'font-bold text-[#C81E1E] dark:text-[#FCA5A5]'
                                : ''
                            }`}
                          >
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                    <tr className="bg-slate-50 dark:bg-white/[0.03] font-bold divide-x divide-slate-200 dark:divide-white/10">
                      <td className="py-1.5 px-2.5" />
                      <td className="py-1.5 px-2.5 font-sans">Total Iuran (=SUM(D3:D7))</td>
                      <td className="py-1.5 px-2.5" />
                      <td className="py-1.5 px-2.5 text-emerald-700 dark:text-emerald-300">Rp675.000</td>
                      <td className="py-1.5 px-2.5" />
                      <td className="py-1.5 px-2.5" />
                    </tr>
                    <tr className="bg-slate-50 dark:bg-white/[0.03] font-bold divide-x divide-slate-200 dark:divide-white/10">
                      <td className="py-1.5 px-2.5" />
                      <td className="py-1.5 px-2.5 font-sans">Rata-Rata Nilai (=AVERAGE(E3:E7))</td>
                      <td className="py-1.5 px-2.5" />
                      <td className="py-1.5 px-2.5" />
                      <td className="py-1.5 px-2.5 text-emerald-700 dark:text-emerald-300">84,8</td>
                      <td className="py-1.5 px-2.5" />
                    </tr>
                    <tr className="bg-slate-50 dark:bg-white/[0.03] font-bold divide-x divide-slate-200 dark:divide-white/10">
                      <td className="py-1.5 px-2.5" />
                      <td className="py-1.5 px-2.5 font-sans">Total Iuran L3-A (=SUMIF(C3:C7,&quot;L3-A&quot;,D3:D7))</td>
                      <td className="py-1.5 px-2.5" />
                      <td className="py-1.5 px-2.5 text-emerald-700 dark:text-emerald-300">Rp450.000</td>
                      <td className="py-1.5 px-2.5" />
                      <td className="py-1.5 px-2.5" />
                    </tr>
                    <tr className="bg-slate-50 dark:bg-white/[0.03] font-bold divide-x divide-slate-200 dark:divide-white/10">
                      <td className="py-1.5 px-2.5" />
                      <td className="py-1.5 px-2.5 font-sans">Jumlah Siswa Lulus (=COUNTIF(F3:F7,&quot;Lulus&quot;))</td>
                      <td className="py-1.5 px-2.5" />
                      <td className="py-1.5 px-2.5" />
                      <td className="py-1.5 px-2.5" />
                      <td className="py-1.5 px-2.5 text-emerald-700 dark:text-emerald-300">4</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Sheet 2 Preview (Data Mentah Tulisan & Angka Saja untuk Tugas Anak) */}
            <div className="rounded-xl border border-amber-300/80 dark:border-[#E5B94C]/35 bg-white dark:bg-[#1C1D20] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-[#B45309] dark:text-[#E5B94C]">
                    Sheet 2 · Data Mentah Tugas Siswa (Hanya Teks &amp; Angka Polos — Belum Diformat &amp; Tanpa Rumus)
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Salin data polos ini ke <strong>Sheet 2</strong>, lalu samakan seluruh format, rumus logika, &amp; setelan cetak A4 Landscape hingga hasilnya sama persis dengan Sheet 1!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopy('s2', SHEET2_RAW_TSV)}
                  className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
                    copiedId === 's2'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-amber-50 dark:bg-[#E5B94C]/15 text-[#B45309] dark:text-[#E5B94C] border-amber-300 dark:border-[#E5B94C]/40'
                  }`}
                >
                  {copiedId === 's2' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {copiedId === 's2'
                      ? 'Data Mentah Sheet 2 Disalin ✓'
                      : 'Salin Data Mentah (Sheet 2)'}
                  </span>
                </button>
              </div>

              <ol className="text-xs text-slate-600 dark:text-neutral-300 space-y-1.5 list-decimal list-inside leading-relaxed bg-slate-50/80 dark:bg-[#131314] rounded-lg p-3 border border-slate-200/70 dark:border-white/[0.06]">
                <li>
                  Di Google Sheets, beri nama tab bawah pertama <strong>Sheet 1 (Contoh)</strong> dan buat tab kedua <strong>Sheet 2 (Tugas Siswa)</strong>.
                </li>
                <li>
                  Tempel data contoh ke Sheet 1 (atau jadikan acuan langsung dari tabel di atas), lalu klik <strong>1× di sel A1 Sheet 2</strong> dan tempel <strong>Data Mentah</strong> (hanya tulisan &amp; angka).
                </li>
                <li>
                  Di <strong>Sheet 2</strong>: lakukan format persis seperti Sheet 1 (Merge A1:F1, warna header, Borders, format Rupiah Currency, Freeze 2 baris), ketik rumus <code>=IF(E3&gt;=75,&quot;Lulus&quot;,&quot;Belum&quot;)</code>, <code>=SUM</code>, <code>=AVERAGE</code>, <code>=SUMIF</code>, <code>=COUNTIF</code>, lalu buka <strong>File → Print (Ctrl+P)</strong> dan atur <strong>Paper size: A4 · Orientation: Landscape · Scale: Fit to width</strong>.
                </li>
                <li>
                  Pastikan hasil angka akhir (<code>Rp675.000</code>, <code>84,8</code>, <code>Rp450.000</code>, dan <code>4</code>) serta tampilan cetak A4 Landscape sama persis dengan Sheet 1, lalu screenshot hasilnya di bawah!
                </li>
              </ol>
            </div>

            <CaptureUploadPanel
              idPrefix="l3-exam-sheet"
              slot="spreadsheet"
              label="Kumpulkan Bukti Tugas 1 (Capture Hasil Sheet 2 / Tautan Google Sheets):"
              captureValue={progressState.spreadCaptureDataUrl}
              linkValue={progressState.spreadUrl}
              linkPlaceholder="Atau tempel tautan https://docs.google.com/spreadsheets/d/... atau Google Drive..."
              urlValidation={metrics.spreadValidation}
              syncStatus={progressState.spreadSyncStatus}
              syncError={progressState.spreadSyncError}
              retryingSlot={retryingSlot === 'spreadsheet'}
              onRetrySlotSync={
                onRetrySlot
                  ? async () => {
                      setRetryingSlot('spreadsheet');
                      const res = await onRetrySlot('spreadsheet');
                      setRetryingSlot(null);
                      setSubmitFeedback(
                        res.ok
                          ? { kind: 'success', text: 'Bukti Spreadsheet berhasil dikirim ulang ✓' }
                          : { kind: 'error', text: res.errorMessage ?? 'Kirim ulang Spreadsheet gagal.' }
                      );
                    }
                  : undefined
              }
              onCaptureChange={(dataUrl) =>
                onUpdateState((p) => ({
                  ...p,
                  spreadCaptureDataUrl: dataUrl,
                  spreadDriveFileUrl: dataUrl ? p.spreadDriveFileUrl : undefined,
                  spreadSyncStatus: dataUrl || p.spreadUrl.trim() ? 'local_saved' : 'empty',
                  spreadSyncError: undefined,
                }))
              }
              onLinkChange={(val) =>
                onUpdateState((p) => ({
                  ...p,
                  spreadUrl: val,
                  spreadSyncStatus: val.trim() || p.spreadCaptureDataUrl ? 'local_saved' : 'empty',
                  spreadSyncError: undefined,
                }))
              }
            />
          </section>

          {/* =============================================================== */}
          {/* TUGAS 2: GOOGLE DOCS (SURAT RESMI LENGKAP + TABEL BER-BORDER)   */}
          {/* =============================================================== */}
          <section className="rounded-2xl border border-slate-200/90 dark:border-white/[0.1] bg-slate-50/75 dark:bg-[#131314] p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-sky-100 dark:bg-sky-950/50 text-[10px] font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300 inline-flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    <span>Tugas 2 dari 2 · Google Docs</span>
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-[#1E293B] dark:text-white">
                    Ujian Surat Resmi Utuh + Variasi Tabel Jadwal Ber-Border &amp; E-Sign
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                  Buat 1 halaman <strong>Surat Resmi Lengkap</strong> (Download &amp; pasang Kop Surat gambar, Nomor/Perihal, isi pembuka) yang di tengahnya memuat variasi <strong>Tabel Ber-Border rapi</strong> (bergaris tegas &amp; header berwarna) serta ditutup blok tanda tangan <strong>E-Sign Anda</strong>.
                </p>
              </div>
              <a
                href="https://docs.google.com/document/"
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 px-3.5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Buka Google Docs</span>
              </a>
            </div>

            {/* Download Kop Surat + Papan E-Sign */}
            <KopAndEsignKit />

            {/* Contoh Bentuk Surat + Variasi Tabel Ber-Border */}
            <div className="rounded-xl border border-slate-300/80 dark:border-white/15 bg-white text-slate-900 p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                <span className="text-xs font-bold text-slate-700">
                  Contoh Surat Lengkap + Variasi Tabel Ber-Border (Siap Cetak A4)
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy('doc', DOCS_LETTER_TEMPLATE)}
                  className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
                    copiedId === 'doc'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-800 border-slate-300'
                  }`}
                >
                  {copiedId === 'doc' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {copiedId === 'doc'
                      ? 'Naskah Surat Disalin ✓'
                      : 'Salin Naskah Surat + Tabel'}
                  </span>
                </button>
              </div>

              <div className="text-center border-b-2 border-slate-800 pb-2 text-[11px] font-bold text-slate-800">
                [PASANG GAMBAR KOP SURAT .PNG YANG DIUNDUH DI SINI]
              </div>

              <div className="text-xs font-mono text-slate-800 space-y-1 leading-relaxed">
                <p>Nomor : 047/IDS-LAB/XII/2026 &nbsp;|&nbsp; Perihal : Undangan Ujian Kelulusan Tahun Ke-1</p>
                <p>Kepada Yth. Bapak/Ibu Orang Tua/Wali Siswa — Di Tempat</p>
                <p className="font-sans pt-1">
                  Dengan hormat, kami mengundang siswa/wali mengikuti agenda evaluasi Tahun Ke-1 dengan jadwal berikut:
                </p>
              </div>

              {/* Variasi Tabel Ber-Border di dalam Surat */}
              <table className="w-full text-xs border-collapse border border-slate-800">
                <thead>
                  <tr className="bg-slate-200 text-slate-900 font-bold">
                    <th className="border border-slate-800 py-1.5 px-2.5 text-left">Waktu</th>
                    <th className="border border-slate-800 py-1.5 px-2.5 text-left">Kegiatan Evaluasi</th>
                    <th className="border border-slate-800 py-1.5 px-2.5 text-left">Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-slate-800 py-1.5 px-2.5">13.00 – 13.30</td>
                    <td className="border border-slate-800 py-1.5 px-2.5">Uji Spreadsheet 2-Sheet A4 Landscape</td>
                    <td className="border border-slate-800 py-1.5 px-2.5">Format &amp; Rumus Logika</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 py-1.5 px-2.5">13.30 – 14.00</td>
                    <td className="border border-slate-800 py-1.5 px-2.5">Uji Google Docs Surat + Tabel Ber-Border</td>
                    <td className="border border-slate-800 py-1.5 px-2.5">Kop Gambar &amp; E-Sign</td>
                  </tr>
                </tbody>
              </table>

              <div className="pt-2 flex justify-end text-xs text-slate-800">
                <div className="text-center space-y-2">
                  <p>Panitia Ujian Tahun Ke-1,</p>
                  <p className="italic text-slate-500">[Tempel Gambar E-Sign Anda di Sini]</p>
                  <p className="font-bold">( Nama Lengkap Siswa Anda )</p>
                </div>
              </div>
            </div>

            <CaptureUploadPanel
              idPrefix="l3-exam-docs"
              slot="document"
              label="Kumpulkan Bukti Tugas 2 (Capture Surat + Tabel + E-Sign / Tautan Google Docs):"
              captureValue={progressState.docsCaptureDataUrl}
              linkValue={progressState.docsUrl}
              linkPlaceholder="Atau tempel tautan https://docs.google.com/document/d/... atau Google Drive..."
              urlValidation={metrics.docsValidation}
              syncStatus={progressState.docsSyncStatus}
              syncError={progressState.docsSyncError}
              retryingSlot={retryingSlot === 'document'}
              onRetrySlotSync={
                onRetrySlot
                  ? async () => {
                      setRetryingSlot('document');
                      const res = await onRetrySlot('document');
                      setRetryingSlot(null);
                      setSubmitFeedback(
                        res.ok
                          ? { kind: 'success', text: 'Bukti Google Docs berhasil dikirim ulang ✓' }
                          : { kind: 'error', text: res.errorMessage ?? 'Kirim ulang Google Docs gagal.' }
                      );
                    }
                  : undefined
              }
              onCaptureChange={(dataUrl) =>
                onUpdateState((p) => ({
                  ...p,
                  docsCaptureDataUrl: dataUrl,
                  docsDriveFileUrl: dataUrl ? p.docsDriveFileUrl : undefined,
                  docsSyncStatus: dataUrl || p.docsUrl.trim() ? 'local_saved' : 'empty',
                  docsSyncError: undefined,
                }))
              }
              onLinkChange={(val) =>
                onUpdateState((p) => ({
                  ...p,
                  docsUrl: val,
                  docsSyncStatus: val.trim() || p.docsCaptureDataUrl ? 'local_saved' : 'empty',
                  docsSyncError: undefined,
                }))
              }
            />
          </section>

          {/* Tanya Mentor */}
          <section className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#131314] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#1E293B] dark:text-white flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                <span>Masih Bingung di Ujian Tahun Ke-1? Klik Tanya Mentor</span>
              </p>
              {(hasActiveHelpRequest || helpSentLocal) && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-300/70 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Terkirim ke Dashboard Mentor ✓</span>
                </span>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={helpNote}
                onChange={(e) => setHelpNote(e.target.value)}
                placeholder="Tulis kendala Anda (opsional, mis. Page Setup A4 Landscape / Tabel Border)..."
                className="flex-1 h-9 px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1C1D20] text-xs text-[#1E293B] dark:text-white"
              />
              <button
                type="button"
                onClick={() => {
                  onRequestMentorHelp?.(helpNote);
                  setHelpSentLocal(true);
                }}
                className="h-9 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white/[0.14] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Tanya Mentor (Kirim ke Dashboard Mentor)</span>
              </button>
              {canOpenMentorDashboard && onOpenMentorDashboard && (
                <button
                  type="button"
                  onClick={onOpenMentorDashboard}
                  className="h-9 px-3.5 rounded-xl border border-[#C81E1E]/40 dark:border-[#E5B94C]/40 bg-white dark:bg-[#1C1D20] text-[#C81E1E] dark:text-[#E5B94C] text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
                >
                  <span>Buka Dashboard Mentor</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </section>

          {(progressState.storageError || progressState.cloudSyncError || submitFeedback) && (
            <div
              role="alert"
              className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-start gap-2.5 ${
                submitFeedback?.kind === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300/80 text-emerald-800 dark:text-emerald-200'
                  : submitFeedback?.kind === 'warn' || progressState.cloudSyncPending
                    ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-300/80 text-amber-900 dark:text-amber-200'
                    : 'bg-red-50 dark:bg-red-950/35 border-red-300/80 text-[#B91C1C] dark:text-[#FCA5A5]'
              }`}
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {submitFeedback?.text ??
                  progressState.storageError ??
                  progressState.cloudSyncError}
              </span>
            </div>
          )}

          {/* Modal Footer */}
          <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              {metrics.canSubmit
                ? progressState.cloudSyncPending
                  ? 'Bukti tersimpan di browser — belum tersinkron penuh ke server. Klik perbarui untuk sinkronisasi ulang.'
                  : 'Kedua Tugas Kelulusan Tahun Ke-1 (Spreadsheet & Docs) lengkap dan siap dikirim ke Mentor.'
                : 'Lengkapi bukti Capture yang sah atau tautan https://docs.google.com/... pada Tugas 1 (Spreadsheet) dan Tugas 2 (Google Docs).'}
            </p>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-neutral-200 cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                disabled={!metrics.canSubmit || submitting}
                onClick={async () => {
                  if (!metrics.canSubmit || submitting) return;
                  if (onSubmitProject) {
                    setSubmitting(true);
                    setSubmitFeedback(null);
                    try {
                      const res = await onSubmitProject(progressState, (slowMsg) => {
                        setSubmitFeedback({ kind: 'warn', text: slowMsg });
                      });
                      if (res.ignored) {
                        return;
                      }
                      setSubmitting(false);
                      if (!res.ok) {
                        setSubmitFeedback({
                          kind: res.stale ? 'warn' : 'error',
                          text:
                            res.errorMessage ??
                            'Penyimpanan atau unggahan salah satu bukti gagal. Bukti lain tetap aman — perbaiki bukti yang gagal lalu kirim ulang.',
                        });
                        return;
                      }
                      if (res.syncedToCloud === false) {
                        setSubmitFeedback({
                          kind: 'warn',
                          text:
                            res.errorMessage ??
                            'Kedua bukti tersimpan di browser, tetapi belum tersinkron ke server.',
                        });
                        return;
                      }
                      onClose();
                    } catch (err) {
                      setSubmitting(false);
                      setSubmitFeedback({
                        kind: 'error',
                        text:
                          err instanceof Error
                            ? err.message
                            : 'Gagal mengirim bukti ujian.',
                      });
                    }
                  } else {
                    onSubmitComplete(
                      `Ujian Kelulusan Tahun Ke-1 tuntas (2/2: Spreadsheet 2-Sheet A4 Landscape & Google Docs Surat + Tabel Ber-Border)`,
                      progressState.spreadCaptureDataUrl ||
                        progressState.docsCaptureDataUrl ||
                        undefined
                    );
                  }
                }}
                className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/[0.08] dark:disabled:text-neutral-500 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Mengirim Kedua Bukti...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {isAlreadySubmitted
                        ? 'Perbarui & Kirim Ulang Ujian'
                        : 'Tugas Selesai & Kirim Ujian Tahun Ke-1'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
