import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  GitMerge,
  ListChecks,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import { ModalVisualScaleControls } from './ModalVisualScaleControls';
import { L0P4ConceptEnrichment } from '../features/foundation/Level0InformaticsModules';
import { useFeatureFlags } from '../config/featureFlags';

export type L0P4StepKey = 'presisi' | 'algoritma';

export interface L0P4ProgressState {
  /** Maps precision case id -> chosen option index */
  precisionAnswers: Record<string, number>;
  /** Scenario ids that have been ordered accurately and executed */
  executedAlgoIds: string[];
}

interface PrecisionCase {
  id: string;
  context: string;
  options: [string, string];
  correctIndex: 0 | 1;
  explanation: string;
}

interface AlgoStepChoice {
  id: string;
  label: string;
  detail: string;
}

interface AlgoScenario {
  id: string;
  shortTitle: string;
  title: string;
  description: string;
  correctOrderIds: [string, string, string, string];
  choices: AlgoStepChoice[];
  successOutput: string;
}

const PRECISION_CASES: PrecisionCase[] = [
  {
    id: 'pre-save',
    context: 'Perintah menyimpan berkas laporan ke folder komputer:',
    options: [
      'Tolong simpan file ini di mana saja asal gampang dicari nanti.',
      'Simpan file dengan nama "Laporan_L0_Andi.pdf" di folder "Documents/Tugas_IDS".',
    ],
    correctIndex: 1,
    explanation:
      'Menyebutkan nama file dan lokasi folder spesifik mencegah sistem menyimpan ke tempat yang salah atau menimpa berkas lain.',
  },
  {
    id: 'pre-filter',
    context: 'Perintah menyaring daftar nilai siswa yang memenuhi syarat lulus:',
    options: [
      'Tampilkan siswa yang nilainya ≥ 90 dari kolom Skor, lalu urutkan dari nilai tertinggi ke terendah.',
      'Cari nilai anak yang bagus-bagus saja dan rapikan tampilannya.',
    ],
    correctIndex: 0,
    explanation:
      'Kata "bagus-bagus" bersifat ambigu bagi komputer; angka batas ≥ 90 dan arah pengurutan memberi aturan logika yang pasti.',
  },
  {
    id: 'pre-ai',
    context: 'Perintah (Prompt) ke asisten AI agar hasilnya langsung siap pakai:',
    options: [
      'Buatkan ringkasan topik algoritma.',
      'Buat 3 poin ringkasan algoritma untuk siswa SMP memakai bahasa sederhana, masing-masing maksimal 15 kata.',
    ],
    correctIndex: 1,
    explanation:
      'Menetapkan jumlah poin, target pembaca, gaya bahasa, dan batas kata membuat AI mengeksekusi hasil secara konsisten tanpa tebak-tebakan.',
  },
];

const ALGO_SCENARIOS: AlgoScenario[] = [
  {
    id: 'algo-kelulusan',
    shortTitle: 'Kasus A · Logika Jika–Maka',
    title: 'Algoritma Evaluasi Kelulusan Level 0 (Jika–Maka)',
    description:
      'Susun 4 langkah berurutan bagaimana sistem mengecek apakah siswa lolos simulasi P4 (aturan simulasi P4: skor 90% & 10 WPM — terpisah dari syarat kelulusan kelas asli), lalu jalankan.',
    correctOrderIds: ['alg-read', 'alg-check', 'alg-branch', 'alg-award'],
    choices: [
      {
        id: 'alg-award',
        label: 'Catat Status Lulus & Terbitkan Badge Level 0',
        detail: 'Output akhir setelah syarat kondisi terpenuhi.',
      },
      {
        id: 'alg-check',
        label: 'Bandingkan apakah Skor ≥ 90% DAN Kecepatan ≥ 10 WPM',
        detail: 'Evaluasi syarat angka secara objektif oleh sistem.',
      },
      {
        id: 'alg-read',
        label: 'Baca data skor tugas & hasil tes ketik siswa',
        detail: 'Ambil data awal siswa sebelum melakukan pengecekan.',
      },
      {
        id: 'alg-branch',
        label: 'JIKA memenuhi → izinkan lanjut; JIKA belum → arahkan ulangi',
        detail: 'Cabang keputusan logika Jika–Maka bebas ambigu.',
      },
    ],
    successOutput:
      'Eksekusi sukses: Data dibaca → Syarat (≥90% & ≥10 WPM) dicek → Keputusan Jika–Maka diambil → Status Level 0 diperbarui!',
  },
  {
    id: 'algo-arsip',
    shortTitle: 'Kasus B · Prosedur Kirim Tugas',
    title: 'Algoritma Validasi Sebelum Mengirim Laporan',
    description:
      'Susun urutan langkah sistematis agar laporan tugas tidak salah nama, lengkap, dan terverifikasi masuk ke sistem.',
    correctOrderIds: ['ars-check', 'ars-rename', 'ars-upload', 'ars-confirm'],
    choices: [
      {
        id: 'ars-upload',
        label: 'Unggah berkas final ke formulir pengumpulan tugas',
        detail: 'Kirim file yang sudah diperiksa & dinamai rapi.',
      },
      {
        id: 'ars-check',
        label: 'Periksa kelengkapan seluruh halaman isi laporan',
        detail: 'Pastikan data sudah lengkap sebelum berkas dinamai & dikirim.',
      },
      {
        id: 'ars-confirm',
        label: 'Verifikasi status berubah menjadi "Siap Dinilai"',
        detail: 'Pastikan sistem benar-benar mencatat kiriman telah masuk.',
      },
      {
        id: 'ars-rename',
        label: 'Beri nama file sesuai format "Nama_Level_Judul"',
        detail: 'Standarisasi penamaan file agar tidak tertukar di arsip.',
      },
    ],
    successOutput:
      'Eksekusi sukses: Isi diperiksa → File dinamai sesuai format → Diunggah → Status pengiriman terkonfirmasi!',
  },
];

/** Evaluates completion state for L0-P4 interactive modal and DashboardView task card. */
export function computeL0P4Progress(state?: Partial<L0P4ProgressState>) {
  const precisionAnswers = state?.precisionAnswers ?? {};
  const executedAlgoIds = state?.executedAlgoIds ?? [];

  const precisionCorrectCount = PRECISION_CASES.filter(
    (c) => precisionAnswers[c.id] === c.correctIndex
  ).length;
  const precisionDone = precisionCorrectCount === PRECISION_CASES.length;

  const algoExecutedCount = ALGO_SCENARIOS.filter((s) =>
    executedAlgoIds.includes(s.id)
  ).length;
  const algoDone = algoExecutedCount === ALGO_SCENARIOS.length;

  const completedStepsCount = (precisionDone ? 1 : 0) + (algoDone ? 1 : 0);

  return {
    precisionCorrectCount,
    precisionTotal: PRECISION_CASES.length,
    precisionDone,
    algoExecutedCount,
    algoTotal: ALGO_SCENARIOS.length,
    algoDone,
    completedStepsCount,
    canSubmit: precisionDone && algoDone,
  };
}

interface L0P4AlgorithmModalProps {
  progressState: L0P4ProgressState;
  completedPreTasksCount: number;
  isAlreadySubmitted: boolean;
  foundationHelpEnabled?: boolean;
  onAnswerPrecision: (caseId: string, optionIndex: number) => void;
  onAlgorithmExecuted: (scenarioId: string) => void;
  onSubmitComplete: (summaryText: string) => void;
  onClose: () => void;
}

export const L0P4AlgorithmModal: React.FC<L0P4AlgorithmModalProps> = ({
  progressState,
  completedPreTasksCount,
  isAlreadySubmitted,
  foundationHelpEnabled,
  onAnswerPrecision,
  onAlgorithmExecuted,
  onSubmitComplete,
  onClose,
}) => {
  const { foundationHelp } = useFeatureFlags();
  const showFoundationHelp = foundationHelpEnabled ?? foundationHelp;
  const [activeStep, setActiveStep] = useState<L0P4StepKey>('presisi');
  const [activeAlgoIdx, setActiveAlgoIdx] = useState(0);
  const [slotsByScenario, setSlotsByScenario] = useState<
    Record<string, string[]>
  >({});
  const [runningAlgoId, setRunningAlgoId] = useState<string | null>(null);
  const [runningStep, setRunningStep] = useState(-1);

  const metrics = computeL0P4Progress(progressState);
  const progressPct = Math.round((metrics.completedStepsCount / 2) * 100);

  const activeScenario = ALGO_SCENARIOS[activeAlgoIdx];
  const currentSlots = slotsByScenario[activeScenario.id] ?? [];
  const isCurrentOrderMatched =
    currentSlots.length === 4 &&
    activeScenario.correctOrderIds.every((id, idx) => currentSlots[idx] === id);
  const isCurrentExecuted = progressState.executedAlgoIds.includes(
    activeScenario.id
  );

  useEffect(() => {
    if (!runningAlgoId) return;
    setRunningStep(0);
    const timers: number[] = [];
    for (let step = 1; step <= 4; step++) {
      timers.push(
        window.setTimeout(() => {
          if (step < 4) {
            setRunningStep(step);
          } else {
            onAlgorithmExecuted(runningAlgoId);
            setRunningAlgoId(null);
            setRunningStep(-1);
          }
        }, step * 520)
      );
    }
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [runningAlgoId, onAlgorithmExecuted]);

  const handlePickChoice = (choiceId: string) => {
    if (runningAlgoId || currentSlots.includes(choiceId)) return;
    setSlotsByScenario((prev) => ({
      ...prev,
      [activeScenario.id]: [...(prev[activeScenario.id] ?? []), choiceId],
    }));
  };

  const handleRemoveSlot = (slotIdx: number) => {
    if (runningAlgoId) return;
    setSlotsByScenario((prev) => ({
      ...prev,
      [activeScenario.id]: (prev[activeScenario.id] ?? []).filter(
        (_, i) => i !== slotIdx
      ),
    }));
  };

  const handleResetAlgo = () => {
    if (runningAlgoId) return;
    setSlotsByScenario((prev) => ({
      ...prev,
      [activeScenario.id]: [],
    }));
  };

  const handleRunAlgorithm = () => {
    if (!isCurrentOrderMatched || runningAlgoId) return;
    setRunningAlgoId(activeScenario.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="l0p4-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#1E1F20]/95 backdrop-blur-md px-6 py-5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
              <Terminal className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="l0p4-modal-title"
                className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug"
              >
                L0–P4 · Lab Algoritma Logika &amp; Evaluasi Level 0
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                Uji ketajaman instruksi bebas ambigu, susun algoritma langkah logis, dan cek kesiapan Kuis Level 0.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ModalVisualScaleControls />
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup lab L0-P4"
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-6">
          {showFoundationHelp && <L0P4ConceptEnrichment />}
          {/* Progress Strip & Step Switcher Tabs */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-slate-600 dark:text-neutral-300">
                Progres L0–P4: {metrics.completedStepsCount}/2 Latihan Inti Tuntas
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setActiveStep('presisi')}
                className={`px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  activeStep === 'presisi'
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                    : metrics.precisionDone
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300/80 dark:border-emerald-500/35 text-emerald-800 dark:text-emerald-300'
                      : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-200 hover:border-slate-300'
                }`}
              >
                <span className="inline-flex items-center gap-2 text-xs font-bold">
                  <ListChecks className="w-3.5 h-3.5 shrink-0" />
                  <span>1. Uji Presisi Instruksi</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold">
                  {metrics.precisionDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>
                    {metrics.precisionCorrectCount}/{metrics.precisionTotal}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveStep('algoritma')}
                className={`px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  activeStep === 'algoritma'
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                    : metrics.algoDone
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300/80 dark:border-emerald-500/35 text-emerald-800 dark:text-emerald-300'
                      : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-200 hover:border-slate-300'
                }`}
              >
                <span className="inline-flex items-center gap-2 text-xs font-bold">
                  <GitMerge className="w-3.5 h-3.5 shrink-0" />
                  <span>2. Simulator Eksekusi Algoritma</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold">
                  {metrics.algoDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>
                    {metrics.algoExecutedCount}/{metrics.algoTotal}
                  </span>
                </span>
              </button>
            </div>
          </div>

          {/* STEP 1: UJI PRESISI INSTRUKSI (AMBIGU VS PRESISI) */}
          {activeStep === 'presisi' && (
            <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                  Latihan 1: Pilih Instruksi Presisi (Bebas Ambiguitas)
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Komputer &amp; AI mengeksekusi perintah apa adanya. Pilih instruksi yang spesifik dan bebas tafsir ganda pada tiap kasus.
                </p>
              </div>

              <div className="space-y-3.5">
                {PRECISION_CASES.map((item) => {
                  const picked = progressState.precisionAnswers[item.id];
                  const hasPicked = typeof picked === 'number';
                  const isCorrect = picked === item.correctIndex;

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1E1F20] p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                          {item.context}
                        </p>
                        {hasPicked && isCorrect && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Presisi Tepat</span>
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {item.options.map((opt, idx) => {
                          const selected = picked === idx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => onAnswerPrecision(item.id, idx)}
                              className={`text-left rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed transition-colors cursor-pointer ${
                                selected
                                  ? idx === item.correctIndex
                                    ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-500/45 text-emerald-900 dark:text-emerald-200 font-semibold'
                                    : 'bg-red-50/80 dark:bg-red-950/30 border-red-400 dark:border-red-500/45 text-[#C81E1E] dark:text-[#FCA5A5]'
                                  : 'bg-slate-50/80 dark:bg-[#131314] border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-200 hover:border-slate-300'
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
                            : 'Instruksi ini masih terlalu umum/ambigu sehingga komputer bisa salah menebak maksudmu. Pilih perintah yang lebih spesifik.'}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveStep('algoritma')}
                  className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>Lanjut: Simulator Algoritma</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          )}

          {/* STEP 2: SIMULATOR EKSEKUSI ALGORITMA */}
          {activeStep === 'algoritma' && (
            <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                    {activeScenario.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-neutral-400">
                    {activeScenario.description}
                  </p>
                </div>
                <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-neutral-400 shrink-0">
                  {metrics.algoExecutedCount}/{metrics.algoTotal} Kasus Selesai
                </span>
              </div>

              {/* 4 Ordered Slots */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                {[0, 1, 2, 3].map((slotIdx) => {
                  const chosenId = currentSlots[slotIdx];
                  const chosenObj = activeScenario.choices.find(
                    (c) => c.id === chosenId
                  );
                  const isSlotCorrect =
                    chosenId === activeScenario.correctOrderIds[slotIdx];
                  const isPulse =
                    runningAlgoId === activeScenario.id &&
                    runningStep === slotIdx;

                  return (
                    <button
                      key={slotIdx}
                      type="button"
                      onClick={() => chosenId && handleRemoveSlot(slotIdx)}
                      className={`relative text-left rounded-xl border p-3.5 min-h-[104px] flex flex-col justify-between transition-all ${
                        isPulse
                          ? 'ring-2 ring-[#E5B94C] border-[#E5B94C] bg-amber-50/70 dark:bg-amber-950/40 scale-[1.02]'
                          : chosenObj
                            ? isSlotCorrect
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-500/40 cursor-pointer'
                              : 'bg-red-50/70 dark:bg-red-950/30 border-red-300 dark:border-red-500/40 cursor-pointer'
                            : 'bg-white dark:bg-[#1E1F20] border-dashed border-slate-300 dark:border-white/15 cursor-default'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono font-bold uppercase text-slate-400 dark:text-neutral-500">
                        <span>Langkah {slotIdx + 1}</span>
                        {chosenObj && <span className="underline">Ubah</span>}
                      </div>

                      {chosenObj ? (
                        <div className="space-y-1 pt-1">
                          <p className="text-xs font-bold text-[#1E293B] dark:text-white leading-snug">
                            {chosenObj.label}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-snug">
                            {chosenObj.detail}
                          </p>
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-400 dark:text-neutral-500 pt-2">
                          Klik blok instruksi di bawah...
                        </p>
                      )}

                      {slotIdx < 3 && (
                        <ArrowRight
                          aria-hidden="true"
                          className={`hidden sm:block w-3.5 h-3.5 absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 ${
                            isPulse
                              ? 'text-[#E5B94C]'
                              : 'text-slate-300 dark:text-neutral-600'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Unnumbered Instruction Choices */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeScenario.choices.map((ch) => {
                  const picked = currentSlots.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      disabled={picked || Boolean(runningAlgoId)}
                      onClick={() => handlePickChoice(ch.id)}
                      className={`text-left rounded-xl border px-3.5 py-2.5 transition-colors ${
                        picked
                          ? 'opacity-40 bg-slate-100 dark:bg-[#1E1F20] border-slate-200 dark:border-white/5 cursor-not-allowed'
                          : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] cursor-pointer'
                      }`}
                    >
                      <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                        {ch.label}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                        {ch.detail}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Action Strip + Scenario Switcher at Bottom (no scrolling up) */}
              <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.06] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs font-medium">
                    {runningAlgoId === activeScenario.id ? (
                      <span className="text-[#B45309] dark:text-[#E5B94C] font-semibold">
                        Menjalankan instruksi: Langkah {runningStep + 1} / 4...
                      </span>
                    ) : isCurrentExecuted ? (
                      <span className="text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5 font-semibold">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{activeScenario.successOutput}</span>
                      </span>
                    ) : currentSlots.length === 4 && !isCurrentOrderMatched ? (
                      <span className="text-[#C81E1E] dark:text-[#FCA5A5]">
                        Urutan logika belum tepat — klik langkah di atas untuk mengubah atau Reset.
                      </span>
                    ) : (
                      <span className="text-slate-500 dark:text-neutral-400">
                        Lengkapi ke-4 blok instruksi lalu klik Jalankan Algoritma.
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 ml-auto">
                    <button
                      type="button"
                      onClick={handleResetAlgo}
                      disabled={Boolean(runningAlgoId)}
                      className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>

                    <button
                      type="button"
                      disabled={!isCurrentOrderMatched || Boolean(runningAlgoId)}
                      onClick={handleRunAlgorithm}
                      className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/[0.08] dark:disabled:text-neutral-500 text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>
                        {runningAlgoId === activeScenario.id
                          ? 'Menjalankan...'
                          : 'Jalankan Algoritma'}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveStep('presisi')}
                    className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-[11px] font-semibold text-slate-600 dark:text-neutral-300 cursor-pointer"
                  >
                    ← Kembali ke Uji Presisi
                  </button>

                  <div className="flex flex-wrap gap-1.5">
                    {ALGO_SCENARIOS.map((sc, idx) => {
                      const active = idx === activeAlgoIdx;
                      const done = progressState.executedAlgoIds.includes(sc.id);
                      return (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => setActiveAlgoIdx(idx)}
                          className={`h-8 px-3 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                              : done
                                ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-300/70 dark:border-emerald-500/35'
                                : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                          }`}
                        >
                          {done && <CheckCircle2 className="w-3 h-3" />}
                          <span>{sc.shortTitle}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Rekap Kesiapan Evaluasi Level 0 Banner */}
          <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#131314] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <Award className="w-4 h-4 text-[#B45309] dark:text-[#E5B94C] shrink-0 mt-0.5" />
              <div className="text-[11px] leading-snug text-slate-600 dark:text-neutral-300">
                <p className="font-bold text-[#1E293B] dark:text-white">
                  Kesiapan Evaluasi &amp; Kuis Level 0
                </p>
                <p className="mt-0.5 text-slate-500 dark:text-neutral-400">
                  Praktik L0–P1 s.d. L0–P3 tuntas: <strong>{completedPreTasksCount}/3</strong> ·
                  Target Ketik Home Row: <strong>≥ 10 WPM &amp; Akurasi ≥ 90%</strong> · Setelah
                  kirim L0–P4, lanjutkan ke <strong>Kuis Evaluasi Level 0</strong>.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Syarat Lulus ≥ 90%</span>
            </span>
          </div>

          {/* Footer Auto-Submit */}
          <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              {metrics.canSubmit
                ? 'Uji Presisi & Simulator Algoritma L0–P4 tuntas! Klik Tugas Selesai & Kirim.'
                : 'Selesaikan Uji Presisi Instruksi (3/3) dan jalankan 2 Kasus Algoritma untuk mengirim.'}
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
                    `Lab Algoritma & Evaluasi L0–P4 tuntas (Presisi ${metrics.precisionCorrectCount}/${metrics.precisionTotal} · Algoritma ${metrics.algoExecutedCount}/${metrics.algoTotal} kasus dijalankan)`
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
