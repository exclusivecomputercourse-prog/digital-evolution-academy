import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  HardDrive,
  Keyboard,
  Monitor,
  Play,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { ModalVisualScaleControls } from './ModalVisualScaleControls';
import { L0P2ConceptEnrichment } from '../features/foundation/Level0InformaticsModules';
import { useFeatureFlags } from '../config/featureFlags';

type ArchitectureStage = 'input' | 'process' | 'output' | 'storage';

interface ScenarioStepOption {
  id: string;
  stage: ArchitectureStage;
  label: string;
  detail: string;
}

interface SimulationScenario {
  id: string;
  title: string;
  description: string;
  correctOrder: [
    ArchitectureStage,
    ArchitectureStage,
    ArchitectureStage,
    ArchitectureStage,
  ];
  stepChoices: ScenarioStepOption[];
}

interface DeviceClassificationItem {
  id: string;
  name: string;
  hint: string;
  correctStage: ArchitectureStage;
}

const STAGE_META: Record<
  ArchitectureStage,
  {
    label: string;
    shortDesc: string;
    examples: string;
    badgeClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  input: {
    label: '1. INPUT',
    shortDesc: 'Mengirim perintah & data masuk ke komputer',
    examples: 'Keyboard, Mouse, Mikrofon, Webcam',
    badgeClass:
      'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-500/35 text-sky-700 dark:text-sky-300',
    icon: Keyboard,
  },
  process: {
    label: '2. PROSES',
    shortDesc: 'Menghitung & mengolah instruksi di memori kerja',
    examples: 'CPU (Processor) & RAM',
    badgeClass:
      'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-500/35 text-amber-700 dark:text-[#FCD34D]',
    icon: Cpu,
  },
  output: {
    label: '3. OUTPUT',
    shortDesc: 'Menampilkan hasil proses kepada pengguna',
    examples: 'Monitor, Printer, Speaker',
    badgeClass:
      'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-500/35 text-emerald-700 dark:text-emerald-300',
    icon: Monitor,
  },
  storage: {
    label: '4. STORAGE',
    shortDesc: 'Menyimpan hasil secara permanen agar bisa dibuka lagi',
    examples: 'SSD, Harddisk, Flashdisk, Cloud Drive',
    badgeClass:
      'bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-500/35 text-purple-700 dark:text-purple-300',
    icon: HardDrive,
  },
};

const SCENARIOS: SimulationScenario[] = [
  {
    id: 'sc-doc',
    title: 'Skenario 1: Mengetik Dokumen & Menyimpan File',
    description:
      'Susun 4 tahapan saat kamu mengetik tugas di aplikasi dokumen lalu menyimpannya ke folder komputer.',
    correctOrder: ['input', 'process', 'output', 'storage'],
    stepChoices: [
      {
        id: 'doc-out',
        stage: 'output',
        label: 'OUTPUT · Tampil di Monitor',
        detail: 'Huruf yang diketik muncul di layar monitor.',
      },
      {
        id: 'doc-stor',
        stage: 'storage',
        label: 'STORAGE · Simpan ke SSD / Folder',
        detail: 'Klik Save agar file tersimpan permanen di disk.',
      },
      {
        id: 'doc-in',
        stage: 'input',
        label: 'INPUT · Ketik di Keyboard',
        detail: 'Jari menekan tombol huruf pada keyboard.',
      },
      {
        id: 'doc-proc',
        stage: 'process',
        label: 'PROSES · Olah CPU & RAM',
        detail: 'CPU & RAM menerjemahkan sinyal tombol menjadi teks.',
      },
    ],
  },
  {
    id: 'sc-print',
    title: 'Skenario 2: Membuka Tugas dari SSD & Mencetaknya',
    description:
      'Susun alur saat kamu mengklik file tugas agar dimuat dari SSD, diolah CPU, lalu dicetak lewat printer.',
    correctOrder: ['input', 'storage', 'process', 'output'],
    stepChoices: [
      {
        id: 'prt-proc',
        stage: 'process',
        label: 'PROSES · CPU Format Halaman Cetak',
        detail: 'CPU & RAM menyiapkan tata letak halaman agar siap dicetak.',
      },
      {
        id: 'prt-in',
        stage: 'input',
        label: 'INPUT · Pilih File Tugas via Mouse',
        detail: 'Mouse mengklik file tugas di folder untuk dibuka & dicetak.',
      },
      {
        id: 'prt-out',
        stage: 'output',
        label: 'OUTPUT · Kertas Keluar dari Printer',
        detail: 'Printer mencetak dokumen fisik di atas kertas.',
      },
      {
        id: 'prt-stor',
        stage: 'storage',
        label: 'STORAGE · Muat File dari SSD',
        detail: 'SSD membaca dan mengirimkan isi berkas tersimpan ke sistem.',
      },
    ],
  },
  {
    id: 'sc-audio',
    title: 'Skenario 3: Merekam Suara Presentasi & Memutarnya',
    description:
      'Susun alur saat kamu merekam suara lewat mikrofon, menyimpannya menjadi file, lalu memutarnya di speaker.',
    correctOrder: ['input', 'process', 'storage', 'output'],
    stepChoices: [
      {
        id: 'aud-stor',
        stage: 'storage',
        label: 'STORAGE · Simpan Rekaman .mp3',
        detail: 'File suara tersimpan permanen di folder aset.',
      },
      {
        id: 'aud-in',
        stage: 'input',
        label: 'INPUT · Rekam via Mikrofon',
        detail: 'Mikrofon menangkap gelombang suara.',
      },
      {
        id: 'aud-out',
        stage: 'output',
        label: 'OUTPUT · Putar Lewat Speaker',
        detail: 'Speaker mengeluarkan suara hasil rekaman.',
      },
      {
        id: 'aud-proc',
        stage: 'process',
        label: 'PROSES · Encode Audio oleh CPU',
        detail: 'CPU mengonversi suara menjadi data digital.',
      },
    ],
  },
];

const DEVICE_QUIZ: DeviceClassificationItem[] = [
  {
    id: 'dev-kbd',
    name: 'Keyboard & Mouse',
    hint: 'Memasukkan ketikan & klik pengguna',
    correctStage: 'input',
  },
  {
    id: 'dev-cpu',
    name: 'CPU (Processor)',
    hint: 'Otak penghitung instruksi utama',
    correctStage: 'process',
  },
  {
    id: 'dev-ram',
    name: 'RAM (Memori Kerja)',
    hint: 'Menyimpan data aktif saat diproses',
    correctStage: 'process',
  },
  {
    id: 'dev-mon',
    name: 'Monitor & Printer',
    hint: 'Menampilkan visual & hasil cetak',
    correctStage: 'output',
  },
  {
    id: 'dev-ssd',
    name: 'SSD & Cloud Drive',
    hint: 'Menyimpan berkas secara permanen',
    correctStage: 'storage',
  },
  {
    id: 'dev-mic',
    name: 'Mikrofon & Webcam',
    hint: 'Menangkap suara dan gambar masuk',
    correctStage: 'input',
  },
];

interface L0P2ArchitectureModalProps {
  completedScenarioIds: string[];
  deviceAnswers: Record<string, ArchitectureStage>;
  isAlreadySubmitted: boolean;
  foundationHelpEnabled?: boolean;
  onScenarioSimulated: (scenarioId: string) => void;
  onAnswerDevice: (deviceId: string, stage: ArchitectureStage) => void;
  onSubmitComplete: (summaryText: string) => void;
  onClose: () => void;
}

export const L0P2ArchitectureModal: React.FC<L0P2ArchitectureModalProps> = ({
  completedScenarioIds,
  deviceAnswers,
  isAlreadySubmitted,
  foundationHelpEnabled,
  onScenarioSimulated,
  onAnswerDevice,
  onSubmitComplete,
  onClose,
}) => {
  const { foundationHelp } = useFeatureFlags();
  const showFoundationHelp = foundationHelpEnabled ?? foundationHelp;
  const [activeScenarioIdx, setActiveScenarioIdx] = useState(0);
  const [slotStagesByScenario, setSlotStagesByScenario] = useState<
    Record<string, ArchitectureStage[]>
  >({});
  const [animatingScenarioId, setAnimatingScenarioId] = useState<string | null>(
    null
  );
  const [animStep, setAnimStep] = useState<number>(-1);

  const activeScenario = SCENARIOS[activeScenarioIdx];
  const currentSlots = slotStagesByScenario[activeScenario.id] ?? [];

  const isCurrentOrderMatched =
    currentSlots.length === 4 &&
    activeScenario.correctOrder.every((st, idx) => currentSlots[idx] === st);

  const isCurrentSimulated = completedScenarioIds.includes(activeScenario.id);

  useEffect(() => {
    if (!animatingScenarioId) return;
    setAnimStep(0);
    const timers: number[] = [];
    for (let step = 1; step <= 4; step++) {
      timers.push(
        window.setTimeout(() => {
          if (step < 4) {
            setAnimStep(step);
          } else {
            onScenarioSimulated(animatingScenarioId);
            setAnimatingScenarioId(null);
            setAnimStep(-1);
          }
        }, step * 550)
      );
    }
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [animatingScenarioId, onScenarioSimulated]);

  const handlePickStepChoice = (stage: ArchitectureStage) => {
    if (animatingScenarioId || currentSlots.includes(stage)) return;
    setSlotStagesByScenario((prev) => ({
      ...prev,
      [activeScenario.id]: [...(prev[activeScenario.id] ?? []), stage],
    }));
  };

  const handleRemoveSlot = (slotIdx: number) => {
    if (animatingScenarioId) return;
    setSlotStagesByScenario((prev) => ({
      ...prev,
      [activeScenario.id]: (prev[activeScenario.id] ?? []).filter(
        (_, i) => i !== slotIdx
      ),
    }));
  };

  const handleResetScenario = () => {
    if (animatingScenarioId) return;
    setSlotStagesByScenario((prev) => ({
      ...prev,
      [activeScenario.id]: [],
    }));
  };

  const handleRunSimulation = () => {
    if (!isCurrentOrderMatched || animatingScenarioId) return;
    setAnimatingScenarioId(activeScenario.id);
  };

  const correctDevicesCount = DEVICE_QUIZ.filter(
    (d) => deviceAnswers[d.id] === d.correctStage
  ).length;
  const allScenariosDone = SCENARIOS.every((s) =>
    completedScenarioIds.includes(s.id)
  );
  const allDevicesCorrect = correctDevicesCount === DEVICE_QUIZ.length;
  const canSubmit = allScenariosDone && allDevicesCorrect;

  const totalProgressPct = Math.round(
    ((completedScenarioIds.length + correctDevicesCount) /
      (SCENARIOS.length + DEVICE_QUIZ.length)) *
      100
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="l0p2-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-[#1E1F20]/95 backdrop-blur-md px-6 py-5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="l0p2-modal-title"
                className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug"
              >
                L0–P2 · Simulator Arsitektur Komputer &amp; Alur Sistem
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                Susun alur Input → Proses → Output → Storage pada 3 skenario, jalankan simulasi, dan klasifikasikan 6 perangkat keras.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ModalVisualScaleControls />
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup simulator L0-P2"
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-7">
          {showFoundationHelp && <L0P2ConceptEnrichment />}
          {/* Progress Strip */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-slate-600 dark:text-neutral-300">
                Progres Simulasi: {completedScenarioIds.length}/3 Skenario · Klasifikasi: {correctDevicesCount}/6 Perangkat
              </span>
              <span className="font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
                {totalProgressPct}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 dark:bg-[#E5B94C] transition-all duration-200"
                style={{ width: `${totalProgressPct}%` }}
              />
            </div>
          </div>

          {/* 1. Panel Pengenalan Visual 4 Tahap (penuh di Skenario 1, ringkas di Skenario 2 & 3) */}
          {activeScenarioIdx === 0 ? (
            <section className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
                1. Mengenal 4 Tahap Pemrosesan Sistem Komputer
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {(['input', 'process', 'output', 'storage'] as ArchitectureStage[]).map(
                  (stage) => {
                    const meta = STAGE_META[stage];
                    const Icon = meta.icon;
                    return (
                      <div
                        key={stage}
                        className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#131314] p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${meta.badgeClass}`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <span className="text-xs font-bold text-[#1E293B] dark:text-white">
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-neutral-300 leading-snug">
                          {meta.shortDesc}
                        </p>
                        <p className="text-[10px] font-mono text-slate-400 dark:text-neutral-500">
                          {meta.examples}
                        </p>
                      </div>
                    );
                  }
                )}
              </div>
            </section>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#131314] px-3.5 py-2.5 text-[11px]">
              <div className="flex flex-wrap items-center gap-1.5 font-mono font-semibold text-slate-600 dark:text-neutral-300">
                <span className="text-sky-600 dark:text-sky-300">1. INPUT</span>
                <span className="text-slate-400">→</span>
                <span className="text-amber-600 dark:text-[#FCD34D]">2. PROSES</span>
                <span className="text-slate-400">→</span>
                <span className="text-emerald-600 dark:text-emerald-300">3. OUTPUT</span>
                <span className="text-slate-400">→</span>
                <span className="text-purple-600 dark:text-purple-300">4. STORAGE</span>
              </div>

              <button
                type="button"
                onClick={() => setActiveScenarioIdx(0)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-semibold cursor-pointer transition-colors ${
                  allDevicesCorrect
                    ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300/70 dark:border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-50 dark:bg-amber-950/35 border-amber-300/70 dark:border-amber-500/35 text-amber-800 dark:text-[#FCD34D]'
                }`}
              >
                {allDevicesCorrect && <CheckCircle2 className="w-3 h-3" />}
                <span>
                  Klasifikasi Perangkat: {correctDevicesCount}/{DEVICE_QUIZ.length}
                </span>
              </button>
            </div>
          )}

          {/* 2. Tantangan Klasifikasi Perangkat — hanya tampil di Skenario 1 agar tidak terbawa ke Skenario 2 & 3 */}
          {activeScenarioIdx === 0 && (
            <section className="space-y-3">
              <div>
                <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                  2. Klasifikasi Perangkat Nyata ({correctDevicesCount}/{DEVICE_QUIZ.length} Benar)
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Pilih kategori yang tepat (Input, Proses, Output, atau Storage) untuk setiap perangkat di bawah ini.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {DEVICE_QUIZ.map((dev) => {
                  const picked = deviceAnswers[dev.id];
                  const isCorrect = picked === dev.correctStage;
                  return (
                    <div
                      key={dev.id}
                      className={`rounded-xl border p-3.5 space-y-2.5 transition-colors ${
                        picked
                          ? isCorrect
                            ? 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-300/80 dark:border-emerald-500/35'
                            : 'bg-red-50/60 dark:bg-red-950/25 border-red-300/80 dark:border-red-500/35'
                          : 'bg-slate-50/80 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.07]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                            {dev.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                            {dev.hint}
                          </p>
                        </div>
                        {picked && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        )}
                      </div>

                      <div className="grid grid-cols-4 gap-1.5">
                        {(['input', 'process', 'output', 'storage'] as ArchitectureStage[]).map(
                          (st) => {
                            const selected = picked === st;
                            return (
                              <button
                                key={st}
                                type="button"
                                onClick={() => onAnswerDevice(dev.id, st)}
                                className={`h-8 rounded-lg text-[10px] font-bold uppercase border transition-colors cursor-pointer ${
                                  selected
                                    ? st === dev.correctStage
                                      ? 'bg-emerald-600 text-white border-emerald-600'
                                      : 'bg-[#C81E1E] text-white border-[#C81E1E]'
                                    : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10 hover:border-slate-300'
                                }`}
                              >
                                {st === 'process' ? 'Proses' : st}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 3. Simulasi Susun Alur Interaktif + Animasi Aliran Data (dekat footer agar tidak perlu scroll ke atas) */}
          <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                  {activeScenarioIdx === 0
                    ? '3. Simulasi Alur Kerja OS (3 Skenario)'
                    : `Simulasi Alur Kerja OS · Skenario ${activeScenarioIdx + 1} dari ${SCENARIOS.length}`}
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Klik pilihan komponen secara berurutan ke Slot 1–4, lalu tekan Jalankan Simulasi.
                </p>
              </div>
              <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-neutral-400 shrink-0">
                Aktif: Skenario {activeScenarioIdx + 1}/3 ({completedScenarioIds.length}/3 selesai)
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
                {activeScenario.title}
              </p>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                {activeScenario.description}
              </p>
            </div>

            {/* 4 Sequence Slots with Animated Data Pulse */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {[0, 1, 2, 3].map((slotIdx) => {
                const chosenStage = currentSlots[slotIdx];
                const chosenOption = activeScenario.stepChoices.find(
                  (c) => c.stage === chosenStage
                );
                const isSlotCorrect =
                  chosenStage === activeScenario.correctOrder[slotIdx];
                const isPulseActive =
                  animatingScenarioId === activeScenario.id &&
                  animStep === slotIdx;

                return (
                  <button
                    key={slotIdx}
                    type="button"
                    onClick={() =>
                      chosenStage !== undefined && handleRemoveSlot(slotIdx)
                    }
                    className={`relative text-left rounded-xl border p-3.5 min-h-[104px] flex flex-col justify-between transition-all ${
                      isPulseActive
                        ? 'ring-2 ring-[#E5B94C] border-[#E5B94C] bg-amber-50/70 dark:bg-amber-950/40 scale-[1.02]'
                        : chosenOption
                          ? isSlotCorrect
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-500/40 cursor-pointer'
                            : 'bg-red-50/70 dark:bg-red-950/30 border-red-300 dark:border-red-500/40 cursor-pointer'
                          : 'bg-white dark:bg-[#1E1F20] border-dashed border-slate-300 dark:border-white/15 cursor-default'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono font-bold uppercase text-slate-400 dark:text-neutral-500">
                      <span>Langkah {slotIdx + 1}</span>
                      {chosenOption && (
                        <span className="text-[10px] underline">Ubah</span>
                      )}
                    </div>

                    {chosenOption ? (
                      <div className="space-y-1 pt-1">
                        <p className="text-xs font-bold text-[#1E293B] dark:text-white leading-snug">
                          {chosenOption.label}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-snug">
                          {chosenOption.detail}
                        </p>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400 dark:text-neutral-500 pt-2">
                        Pilih blok di bawah...
                      </p>
                    )}

                    {slotIdx < 3 && (
                      <ArrowRight
                        aria-hidden="true"
                        className={`hidden sm:block w-3.5 h-3.5 absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 ${
                          isPulseActive
                            ? 'text-[#E5B94C]'
                            : 'text-slate-300 dark:text-neutral-600'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Available Shuffled Component Choices */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeScenario.stepChoices.map((choice) => {
                const alreadyPicked = currentSlots.includes(choice.stage);
                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={alreadyPicked || Boolean(animatingScenarioId)}
                    onClick={() => handlePickStepChoice(choice.stage)}
                    className={`text-left rounded-xl border px-3.5 py-2.5 transition-colors ${
                      alreadyPicked
                        ? 'opacity-40 bg-slate-100 dark:bg-[#1E1F20] border-slate-200 dark:border-white/5 cursor-not-allowed'
                        : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] cursor-pointer'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                      {choice.label}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                      {choice.detail}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Simulation Action Bar + Bottom Scenario Switcher */}
            <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.06] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-medium">
                  {animatingScenarioId === activeScenario.id ? (
                    <span className="text-[#B45309] dark:text-[#E5B94C] font-semibold">
                      Mengalirkan sinyal data: Langkah {animStep + 1} / 4...
                    </span>
                  ) : isCurrentSimulated ? (
                    <span className="text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Simulasi skenario ini berhasil dijalankan!</span>
                    </span>
                  ) : currentSlots.length === 4 && !isCurrentOrderMatched ? (
                    <span className="text-[#C81E1E] dark:text-[#FCA5A5]">
                      Urutan belum tepat — klik kotak langkah untuk mengubah atau Reset.
                    </span>
                  ) : (
                    <span className="text-slate-500 dark:text-neutral-400">
                      Lengkapi ke-4 langkah lalu klik Jalankan Simulasi.
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={handleResetScenario}
                    disabled={Boolean(animatingScenarioId)}
                    className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>

                  <button
                    type="button"
                    disabled={
                      !isCurrentOrderMatched || Boolean(animatingScenarioId)
                    }
                    onClick={handleRunSimulation}
                    className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/[0.08] dark:disabled:text-neutral-500 text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>
                      {animatingScenarioId === activeScenario.id
                        ? 'Menjalankan...'
                        : 'Jalankan Simulasi'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">
                  Pilih Skenario:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SCENARIOS.map((sc, idx) => {
                    const active = idx === activeScenarioIdx;
                    const done = completedScenarioIds.includes(sc.id);
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => setActiveScenarioIdx(idx)}
                        className={`h-8 px-3 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                            : done
                              ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-300/70 dark:border-emerald-500/35'
                              : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                        }`}
                      >
                        {done && <CheckCircle2 className="w-3 h-3" />}
                        <span>Skenario {idx + 1}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 4. Penyelesaian Otomatis Tanpa Capture */}
          <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              {canSubmit
                ? 'Seluruh simulasi & klasifikasi tuntas! Klik Tugas Selesai & Kirim.'
                : 'Selesaikan 3 skenario simulasi dan klasifikasikan seluruh 6 perangkat dengan benar.'}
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
                disabled={!canSubmit}
                onClick={() =>
                  onSubmitComplete(
                    `Simulator Arsitektur L0–P2 tuntas (${completedScenarioIds.length}/3 skenario dijalankan · ${correctDevicesCount}/${DEVICE_QUIZ.length} klasifikasi perangkat benar)`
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
