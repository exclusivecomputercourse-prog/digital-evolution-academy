import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  FolderKanban,
  FolderTree,
  Keyboard,
  MessageSquareText,
  Printer,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { ModalVisualScaleControls } from './ModalVisualScaleControls';
import { REFLECTION_GUIDING_QUESTIONS } from '../features/foundation/types';

export type L1ProjectTabKey = 'arsip' | 'cetak' | 'refleksi';

export interface L1ProjectProgressState {
  archAnswers: Record<string, number>;
  printAnswers: Record<string, number>;
  reflectionNote: string;
}

export const MIN_L1_REFLECTION_WORDS = 30;

const L1_REFLECTION_EXAMPLES = [
  'Selama menyelesaikan Level 1, saya memahami pentingnya merapikan struktur folder, menamai berkas dengan format YYYYMMDD agar urut otomatis, mengompres lampiran menjadi ZIP, serta mengekspor ke PDF A4 sebelum dicetak agar tata letak tidak terpotong.',
  'Keterampilan navigasi shortcut Windows, pemeriksaan ekstensi file, dan pengaturan Print Dialog membantu saya bekerja lebih cepat dan teliti saat menyiapkan laporan tugas maupun dokumen resmi tanpa salah cetak.',
];

interface ProjectQuestionItem {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const L1_ARCHIVE_CHECKS: ProjectQuestionItem[] = [
  {
    id: 'l1p-dir',
    prompt:
      'Struktur folder utama yang paling rapi untuk mengemas seluruh dokumen kegiatan kelas tahun 2026 adalah...',
    options: [
      '2026_Kegiatan_Kelas > 01_Surat_Administrasi / 02_Bahan_Media / 03_Arsip_Final',
      'Menyimpan seluruh 25 file langsung bercampur di Desktop PC',
      'Folder_Baru(1) > Folder_Baru(2) > Untitled',
    ],
    correctIndex: 0,
    explanation:
      'Hierarki bertingkat memisahkan administrasi, bahan kerja, dan arsip final agar siap diaudit.',
  },
  {
    id: 'l1p-iso',
    prompt:
      'Manakah penamaan standar ISO yang benar untuk berkas laporan final tanggal 10 Desember 2026?',
    options: [
      'Laporan_FINAL_ok_revisi2(beneran).pdf',
      '20261210_Administrasi_LaporanKegiatan_v01.pdf',
      '10-12 laporan baru!.pdf',
    ],
    correctIndex: 1,
    explanation:
      'Format YYYYMMDD_Kategori_NamaFile_v01 menjamin urutan kronologis rapi dan jelas versinya.',
  },
  {
    id: 'l1p-zip',
    prompt:
      'Untuk mengirim paket berisi 10 file materi dan dokumen pendukung dalam satu bundel ringkas ke mentor, format yang dipilih adalah...',
    options: [
      'Menggabungkannya ke dalam arsip .zip (20261210_PaketArsip_Level1.zip)',
      'Menyalin file berulang kali di Desktop',
      'Mengubah nama ekstensi menjadi .exe secara manual',
    ],
    correctIndex: 0,
    explanation:
      'Arsip .zip membungkus folder dan file secara utuh dalam satu berkas yang lebih hemat ukuran.',
  },
];

const L1_PRINT_CHECKS: ProjectQuestionItem[] = [
  {
    id: 'l1p-export',
    prompt:
      'Agar surat undangan dan daftar nilai tetap terkunci rapi saat dibuka atau dicetak dari komputer mana pun, format file finalnya harus diekspor ke...',
    options: [
      'Format .docx mentah tanpa kunci font',
      'Format .pdf (atau PDF/A untuk arsip jangka panjang)',
      'Format .txt polos',
    ],
    correctIndex: 1,
    explanation:
      'PDF menjaga posisi margin, tabel, dan huruf tetap identik di berbagai perangkat dan printer.',
  },
  {
    id: 'l1p-setup',
    prompt:
      'Kertas fisik yang terpasang di printer adalah A4 tegak. Pengaturan Page Setup & Print Dialog terbaik agar tabel tidak terpotong di tepi kanan adalah...',
    options: [
      'Paper Size: A4 · Orientation: Portrait · Aktifkan Scale "Fit to Page" pada Print Preview',
      'Biarkan Letter lalu langsung cetak tanpa melihat Print Preview',
      'Matikan printer lalu hidupkan kembali',
    ],
    correctIndex: 0,
    explanation:
      'Menyamakan ukuran A4 dan memeriksa Fit to Page di Print Preview menjamin cetakan rapi tanpa tepi terpotong.',
  },
];

function normalizeTextForCompare(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

/** Evaluates completion state of all 3 stages inside Project Lanjutan Level 1. */
export function computeL1ProjectProgress(state?: Partial<L1ProjectProgressState>) {
  const archAnswers = state?.archAnswers ?? {};
  const printAnswers = state?.printAnswers ?? {};
  const reflectionNote = state?.reflectionNote ?? '';

  const archOkCount = L1_ARCHIVE_CHECKS.filter(
    (q) => archAnswers[q.id] === q.correctIndex
  ).length;
  const archDone = archOkCount === L1_ARCHIVE_CHECKS.length;

  const printOkCount = L1_PRINT_CHECKS.filter(
    (q) => printAnswers[q.id] === q.correctIndex
  ).length;
  const printDone = printOkCount === L1_PRINT_CHECKS.length;

  const trimmed = reflectionNote.trim();
  const wordCount = countWords(trimmed);
  const normalized = normalizeTextForCompare(trimmed);
  const isExampleCopy =
    normalized.length > 0 &&
    L1_REFLECTION_EXAMPLES.some(
      (ex) => normalizeTextForCompare(ex) === normalized
    );
  const reflectionDone =
    wordCount >= MIN_L1_REFLECTION_WORDS && !isExampleCopy;

  const completedStagesCount =
    (archDone ? 1 : 0) + (printDone ? 1 : 0) + (reflectionDone ? 1 : 0);

  return {
    archOkCount,
    archTotal: L1_ARCHIVE_CHECKS.length,
    archDone,
    printOkCount,
    printTotal: L1_PRINT_CHECKS.length,
    printDone,
    wordCount,
    isExampleCopy,
    reflectionDone,
    completedStagesCount,
    canSubmit: archDone && printDone && reflectionDone,
  };
}

interface L1ProjectModalProps {
  progressState: L1ProjectProgressState;
  bestTypingWpm: number | null;
  bestTypingScore: number | null;
  isAlreadySubmitted: boolean;
  onUpdateState: (
    updater: (prev: L1ProjectProgressState) => L1ProjectProgressState
  ) => void;
  onSubmitComplete: (summaryText: string) => void;
  onClose: () => void;
}

export const L1ProjectModal: React.FC<L1ProjectModalProps> = ({
  progressState,
  bestTypingWpm,
  bestTypingScore,
  isAlreadySubmitted,
  onUpdateState,
  onSubmitComplete,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<L1ProjectTabKey>('arsip');
  const metrics = computeL1ProjectProgress(progressState);
  const progressPct = Math.round((metrics.completedStagesCount / 3) * 100);

  const tabs: {
    key: L1ProjectTabKey;
    label: string;
    badge: string;
    done: boolean;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      key: 'arsip',
      label: '1. Arsitektur Arsip & ZIP',
      badge: `${metrics.archOkCount}/${metrics.archTotal}`,
      done: metrics.archDone,
      icon: FolderTree,
    },
    {
      key: 'cetak',
      label: '2. Paket PDF & Siap Cetak',
      badge: `${metrics.printOkCount}/${metrics.printTotal}`,
      done: metrics.printDone,
      icon: Printer,
    },
    {
      key: 'refleksi',
      label: '3. Refleksi Level 1',
      badge: metrics.reflectionDone
        ? 'Siap'
        : `${Math.min(metrics.wordCount, MIN_L1_REFLECTION_WORDS)}/${MIN_L1_REFLECTION_WORDS} kata`,
      done: metrics.reflectionDone,
      icon: MessageSquareText,
    },
  ];

  const renderCheckList = (
    items: ProjectQuestionItem[],
    answers: Record<string, number>,
    onPick: (id: string, idx: number) => void
  ) => (
    <div className="space-y-3">
      {items.map((item, qIdx) => {
        const picked = answers[item.id];
        const hasPicked = typeof picked === 'number';
        const isCorrect = picked === item.correctIndex;
        return (
          <div
            key={item.id}
            className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1E1F20] p-4 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-bold text-[#1E293B] dark:text-white leading-snug">
                {qIdx + 1}. {item.prompt}
              </p>
              {hasPicked && isCorrect && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
            </div>
            <div className="space-y-1.5">
              {item.options.map((opt, idx) => {
                const selected = picked === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onPick(item.id, idx)}
                    className={`w-full text-left rounded-lg border px-3 py-2 text-xs leading-snug transition-colors cursor-pointer ${
                      selected
                        ? idx === item.correctIndex
                          ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-500/45 text-emerald-900 dark:text-emerald-200 font-semibold'
                          : 'bg-red-50/80 dark:bg-red-950/30 border-red-400 dark:border-red-500/45 text-[#C81E1E] dark:text-[#FCA5A5]'
                        : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-200 hover:border-slate-300'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {hasPicked && (
              <p
                className={`text-[11px] leading-snug ${
                  isCorrect
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-[#C81E1E] dark:text-[#FCA5A5]'
                }`}
              >
                {isCorrect
                  ? item.explanation
                  : 'Pilihan ini belum standar Level 1 — periksa kembali kaidah penataan arsip/cetak.'}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="l1-project-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#1E1F20]/95 backdrop-blur-md px-6 py-5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
              <FolderKanban className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="l1-project-modal-title"
                className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug"
              >
                Project Akhir Level 1 · Paket Arsip Terstandar &amp; Siap Cetak
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                Terapkan seluruh keahlian L1–P5 s.d. L1–P16 ke dalam rancangan arsip ISO, PDF siap cetak, dan refleksi mandiri.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ModalVisualScaleControls />
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup ruang proyek Level 1"
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-slate-600 dark:text-neutral-300">
                Progres Proyek Lanjutan Level 1: {metrics.completedStagesCount}/3
                Tahap Tuntas
              </span>
              <span className="font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
                {progressPct}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 dark:bg-[#E5B94C] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              {tabs.map((tb) => {
                const Icon = tb.icon;
                const active = activeTab === tb.key;
                return (
                  <button
                    key={tb.key}
                    type="button"
                    onClick={() => setActiveTab(tb.key)}
                    className={`px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                        : tb.done
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300/80 dark:border-emerald-500/35 text-emerald-800 dark:text-emerald-300'
                          : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-bold">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{tb.label}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold">
                      {tb.done && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{tb.badge}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeTab === 'arsip' && (
            <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                  Tahap 1: Rancang Struktur Folder, Penamaan ISO &amp; Paket ZIP
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Tetapkan standar pengelolaan berkas agar paket arsip Level 1 bersih dan profesional.
                </p>
              </div>
              {renderCheckList(
                L1_ARCHIVE_CHECKS,
                progressState.archAnswers,
                (id, idx) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    archAnswers: { ...prev.archAnswers, [id]: idx },
                  }))
              )}
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('cetak')}
                  className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Lanjut: Paket PDF &amp; Cetak</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          )}

          {activeTab === 'cetak' && (
            <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                  Tahap 2: Konfigurasi Ekspor PDF &amp; Cetak A4 Tanpa Terpotong
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Pastikan standar ekspor portabel dan kesiapan Print Setup sudah tepat.
                </p>
              </div>
              {renderCheckList(
                L1_PRINT_CHECKS,
                progressState.printAnswers,
                (id, idx) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    printAnswers: { ...prev.printAnswers, [id]: idx },
                  }))
              )}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('arsip')}
                  className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-600 dark:text-neutral-300 cursor-pointer"
                >
                  ← Arsitektur Arsip
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('refleksi')}
                  className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Lanjut: Refleksi Level 1</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          )}

          {activeTab === 'refleksi' && (
            <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
              <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-lg bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                    <Keyboard className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                      Progres Mengetik 10 Jari (Top, Home, Bottom, &amp; Number Row)
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-neutral-400 mt-0.5">
                      {bestTypingWpm !== null
                        ? `Tercatat di sistem: ${bestTypingWpm} WPM${bestTypingScore !== null ? ` · Skor ${bestTypingScore}%` : ''}.`
                        : 'Target Level 1: 15–20 WPM dengan akurasi ≥ 92% (tercatat otomatis di web).'}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <Award className="w-3.5 h-3.5" />
                  <span>Target: 15–20 WPM · 92% Akurasi</span>
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="l1-project-reflection"
                    className="block text-xs font-bold text-[#1E293B] dark:text-white"
                  >
                    Ceritakan pengalamanmu &amp; Kesimpulan Belajar di Level 1:
                  </label>
                  <span
                    className={`text-[11px] font-mono font-semibold ${
                      metrics.isExampleCopy
                        ? 'text-[#C81E1E] dark:text-[#FCA5A5]'
                        : metrics.reflectionDone
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-[#B45309] dark:text-[#E5B94C]'
                    }`}
                  >
                    {metrics.wordCount} / {MIN_L1_REFLECTION_WORDS} kata minimal
                  </span>
                </div>

                <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#1E1F20]/80 p-3 space-y-1 text-[11px] text-slate-600 dark:text-neutral-300">
                  <p className="font-bold text-[#1E293B] dark:text-white">
                    Pertanyaan pemandu (opsional, untuk membantumu bercerita):
                  </p>
                  {REFLECTION_GUIDING_QUESTIONS.map((q) => (
                    <p key={q}>{q}</p>
                  ))}
                </div>

                <textarea
                  id="l1-project-reflection"
                  rows={3}
                  value={progressState.reflectionNote}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      reflectionNote: e.target.value,
                    }))
                  }
                  placeholder={`Tuliskan minimal ${MIN_L1_REFLECTION_WORDS} kata dengan kalimat Anda sendiri tentang manajemen OS, penamaan ISO, ekspor PDF, dan cetak dokumen di Level 1...`}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] px-3.5 py-2.5 text-xs text-[#1E293B] dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/30 dark:focus:ring-[#E5B94C]/40"
                />

                {metrics.isExampleCopy ? (
                  <p className="text-[11px] font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
                    Teks tidak boleh sama persis dengan contoh acuan. Silakan tulis dengan kalimat Anda sendiri.
                  </p>
                ) : metrics.wordCount > 0 &&
                  metrics.wordCount < MIN_L1_REFLECTION_WORDS ? (
                  <p className="text-[11px] font-medium text-[#B45309] dark:text-[#E5B94C]">
                    Kurang {MIN_L1_REFLECTION_WORDS - metrics.wordCount} kata lagi agar refleksi bisa dikirim.
                  </p>
                ) : null}

                <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white/70 dark:bg-[#1E1F20]/70 p-3 space-y-1.5 select-none">
                  <p className="text-[11px] font-bold text-slate-600 dark:text-neutral-300">
                    Contoh Uraian Refleksi (sekadar panduan, tidak dapat langsung dipakai/disalin):
                  </p>
                  <ul className="space-y-1 text-[11px] text-slate-500 dark:text-neutral-400 leading-relaxed list-disc pl-4">
                    {L1_REFLECTION_EXAMPLES.map((ex, idx) => (
                      <li key={idx}>{ex}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('cetak')}
                  className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-600 dark:text-neutral-300 cursor-pointer"
                >
                  ← Paket PDF &amp; Cetak
                </button>
                {metrics.reflectionDone && (
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>Refleksi siap dikirim!</span>
                  </span>
                )}
              </div>
            </section>
          )}

          <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              {metrics.canSubmit
                ? 'Seluruh tahapan Proyek Akhir Level 1 tuntas! Klik Tugas Selesai & Kirim.'
                : `Tuntaskan Tahap Arsip, Cetak PDF, dan Refleksi minimal ${MIN_L1_REFLECTION_WORDS} kata.`}
            </p>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-white/[0.04] cursor-pointer"
              >
                Tutup
              </button>

              <button
                type="button"
                disabled={!metrics.canSubmit}
                onClick={() =>
                  onSubmitComplete(
                    `Proyek Akhir Level 1 tuntas · Arsitektur ISO & ZIP + PDF A4 Siap Cetak · Refleksi (${metrics.wordCount} kata): "${progressState.reflectionNote.trim()}"`
                  )
                }
                className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/[0.08] dark:disabled:text-neutral-500 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {isAlreadySubmitted
                    ? 'Perbarui & Kirim Ulang'
                    : 'Tugas Selesai & Kirim'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
