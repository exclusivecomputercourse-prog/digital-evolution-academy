import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Cpu,
  FolderKanban,
  GitBranch,
  Keyboard,
  MessageSquareText,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { ModalVisualScaleControls } from './ModalVisualScaleControls';
import { REFLECTION_GUIDING_QUESTIONS } from '../features/foundation/types';

export type L0ProjectTabKey = 'ipo' | 'algoritma' | 'refleksi';
export type L0ProjectThemeId = 'tema-poster' | 'tema-laporan';

export interface L0ProjectProgressState {
  themeId: L0ProjectThemeId;
  /** Maps IPO slot ('input' | 'process' | 'output' | 'storage') -> chosen option id */
  ipoAnswers: Record<string, string>;
  /** Theme ids whose 4-step daily algorithm diagram has been validly executed */
  executedThemeIds: string[];
  reflectionNote: string;
}

interface ProjectIpoOption {
  id: string;
  label: string;
  expectedStage: 'input' | 'process' | 'output' | 'storage';
}

interface ProjectAlgoBlock {
  id: string;
  label: string;
  detail: string;
}

interface ProjectThemeSpec {
  id: L0ProjectThemeId;
  title: string;
  subtitle: string;
  ipoOptions: ProjectIpoOption[];
  algoCorrectOrderIds: [string, string, string, string];
  algoBlocks: ProjectAlgoBlock[];
  reflectionPresetSuggestions: string[];
}

const PROJECT_THEMES: ProjectThemeSpec[] = [
  {
    id: 'tema-poster',
    title: 'Tema A · Sistem Pembuatan Poster Pengumuman Kelas',
    subtitle:
      'Merancang alur kerja digital saat membuat poster jadwal piket/acara kelas hingga siap dibagikan.',
    ipoOptions: [
      {
        id: 'pos-cpu',
        label: 'Aplikasi desain & CPU merender tata letak, warna, serta huruf poster',
        expectedStage: 'process',
      },
      {
        id: 'pos-in',
        label: 'Mengetik teks pengumuman & memasukkan foto lewat Keyboard/Mouse',
        expectedStage: 'input',
      },
      {
        id: 'pos-stor',
        label: 'Menyimpan file master desain & ekspor PNG ke folder Drive kelas',
        expectedStage: 'storage',
      },
      {
        id: 'pos-out',
        label: 'Menampilkan pratinjau poster di layar monitor & hasil cetak mading',
        expectedStage: 'output',
      },
    ],
    algoCorrectOrderIds: ['pa-goal', 'pa-assets', 'pa-design', 'pa-share'],
    algoBlocks: [
      {
        id: 'pa-design',
        label: 'Susun judul, isi acara, dan gambar sesuai tata letak grid yang rapi',
        detail: 'Tahap inti merangkai desain di kanvas digital.',
      },
      {
        id: 'pa-share',
        label: 'Ekspor menjadi file PNG, beri nama jelas, lalu simpan ke folder kelas',
        detail: 'Tahap akhir penyimpanan & siap dibagikan.',
      },
      {
        id: 'pa-goal',
        label: 'Tentukan inti pesan poster: judul acara, tanggal, jam, dan lokasi',
        detail: 'Abstraksi informasi penting sebelum membuka aplikasi.',
      },
      {
        id: 'pa-assets',
        label: 'Kumpulkan teks final dan ilustrasi pendukung dalam satu folder bahan',
        detail: 'Menyiapkan seluruh bahan Input sebelum mulai menyusun.',
      },
    ],
    reflectionPresetSuggestions: [
      'Saya memahami bahwa merancang proyek digital harus dimulai dari memecah kebutuhan inti, memetakan IPO, lalu menyusun langkah kerja bebas ambigu, sambil terus melatih akurasi Home Row menuju Level 1.',
      'Melalui Level 0, saya lebih paham cara berpikir terstruktur (Dekomposisi, Pola, Abstraksi, Algoritma) sebelum mempraktikkan aplikasi kerja di Level 1.',
    ],
  },
  {
    id: 'tema-laporan',
    title: 'Tema B · Sistem Laporan Kegiatan & Daftar Hadir Mingguan',
    subtitle:
      'Merancang alur pengolahan catatan kehadiran siswa dari input data hingga arsip laporan rapi.',
    ipoOptions: [
      {
        id: 'lap-out',
        label: 'Menampilkan tabel ringkasan persentase kehadiran di layar monitor',
        expectedStage: 'output',
      },
      {
        id: 'lap-stor',
        label: 'Menyimpan rekap laporan final ke arsip folder sekolah secara permanen',
        expectedStage: 'storage',
      },
      {
        id: 'lap-in',
        label: 'Menginput nama siswa dan status kehadiran lewat Keyboard & Mouse',
        expectedStage: 'input',
      },
      {
        id: 'lap-proc',
        label: 'CPU & aplikasi mengolah rumus hitung total hadir dan persentase',
        expectedStage: 'process',
      },
    ],
    algoCorrectOrderIds: ['la-collect', 'la-formula', 'la-verify', 'la-archive'],
    algoBlocks: [
      {
        id: 'la-verify',
        label: 'Periksa kembali apakah ada nama kosong atau salah ketik sebelum disimpan',
        detail: 'Validasi ketepatan data sebelum pengarsipan.',
      },
      {
        id: 'la-collect',
        label: 'Masukkan daftar nama siswa dan tanda hadir sesuai baris yang tepat',
        detail: 'Tahap Input data mentah secara konsisten.',
      },
      {
        id: 'la-archive',
        label: 'Simpan laporan dengan format nama "Rekap_Pekan_Nama" di folder resmi',
        detail: 'Tahap Storage agar mudah ditemukan kembali.',
      },
      {
        id: 'la-formula',
        label: 'Terapkan pola perhitungan otomatis untuk menghitung total kehadiran tiap baris',
        detail: 'Proses pengolahan data memakai pola berulang.',
      },
    ],
    reflectionPresetSuggestions: [
      'Saya menyadari pentingnya ketelitian mengetik 10 jari (Home Row) dan kejelasan urutan algoritma agar pengolahan data dan penamaan file bebas dari kesalahan.',
      'Setelah menuntaskan Level 0, saya siap masuk ke Level 1 untuk mempraktikkan manajemen file, Google Drive, dan dokumen kerja secara terstruktur.',
    ],
  },
];

const IPO_STAGES: {
  key: 'input' | 'process' | 'output' | 'storage';
  title: string;
}[] = [
  { key: 'input', title: '1. INPUT' },
  { key: 'process', title: '2. PROSES' },
  { key: 'output', title: '3. OUTPUT' },
  { key: 'storage', title: '4. STORAGE' },
];

/** Minimum word count required for Level 0 reflection notes. */
export const MIN_L0_REFLECTION_WORDS = 30;

function normalizeReflectionComparison(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

/** Evaluates completion of all 3 stages inside Project Lanjutan Level 0. */
export function computeL0ProjectProgress(state?: Partial<L0ProjectProgressState>) {
  const themeId: L0ProjectThemeId = state?.themeId ?? 'tema-poster';
  const theme =
    PROJECT_THEMES.find((t) => t.id === themeId) ?? PROJECT_THEMES[0];
  const ipoAnswers = state?.ipoAnswers ?? {};
  const executedThemeIds = state?.executedThemeIds ?? [];
  const reflectionNote = state?.reflectionNote ?? '';

  const ipoCorrectCount = theme.ipoOptions.filter(
    (opt) => ipoAnswers[opt.expectedStage] === opt.id
  ).length;
  const ipoDone = ipoCorrectCount === 4;

  const algoDone = executedThemeIds.includes(theme.id);
  const trimmedReflection = reflectionNote.trim();
  const reflectionWordCount = countWords(trimmedReflection);
  const normalizedInput = normalizeReflectionComparison(trimmedReflection);
  const reflectionIsExampleCopy =
    normalizedInput.length > 0 &&
    PROJECT_THEMES.some((t) =>
      t.reflectionPresetSuggestions.some(
        (preset) => normalizeReflectionComparison(preset) === normalizedInput
      )
    );
  const reflectionDone =
    reflectionWordCount >= MIN_L0_REFLECTION_WORDS && !reflectionIsExampleCopy;

  const completedStagesCount =
    (ipoDone ? 1 : 0) + (algoDone ? 1 : 0) + (reflectionDone ? 1 : 0);

  return {
    theme,
    ipoCorrectCount,
    ipoDone,
    algoDone,
    reflectionWordCount,
    reflectionIsExampleCopy,
    reflectionDone,
    completedStagesCount,
    canSubmit: ipoDone && algoDone && reflectionDone,
  };
}

interface L0ProjectModalProps {
  progressState: L0ProjectProgressState;
  bestTypingWpm: number | null;
  bestTypingScore: number | null;
  isAlreadySubmitted: boolean;
  onChangeTheme: (themeId: L0ProjectThemeId) => void;
  onAssignIpo: (stageKey: string, optionId: string) => void;
  onAlgoExecuted: (themeId: L0ProjectThemeId) => void;
  onChangeReflection: (text: string) => void;
  onSubmitComplete: (summaryText: string) => void;
  onClose: () => void;
}

export const L0ProjectModal: React.FC<L0ProjectModalProps> = ({
  progressState,
  bestTypingWpm,
  bestTypingScore,
  isAlreadySubmitted,
  onChangeTheme,
  onAssignIpo,
  onAlgoExecuted,
  onChangeReflection,
  onSubmitComplete,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<L0ProjectTabKey>('ipo');
  const [slotsByTheme, setSlotsByTheme] = useState<Record<string, string[]>>(
    {}
  );
  const [runningThemeId, setRunningThemeId] = useState<L0ProjectThemeId | null>(
    null
  );
  const [runningIdx, setRunningIdx] = useState(-1);

  const metrics = computeL0ProjectProgress(progressState);
  const { theme } = metrics;
  const progressPct = Math.round((metrics.completedStagesCount / 3) * 100);

  const currentSlots = slotsByTheme[theme.id] ?? [];
  const isOrderMatched =
    currentSlots.length === 4 &&
    theme.algoCorrectOrderIds.every((id, idx) => currentSlots[idx] === id);

  useEffect(() => {
    if (!runningThemeId) return;
    setRunningIdx(0);
    const timers: number[] = [];
    for (let s = 1; s <= 4; s++) {
      timers.push(
        window.setTimeout(() => {
          if (s < 4) {
            setRunningIdx(s);
          } else {
            onAlgoExecuted(runningThemeId);
            setRunningThemeId(null);
            setRunningIdx(-1);
          }
        }, s * 480)
      );
    }
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [runningThemeId, onAlgoExecuted]);

  const tabs: {
    key: L0ProjectTabKey;
    label: string;
    badge: string;
    done: boolean;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      key: 'ipo',
      label: '1. Peta IPO Proyek',
      badge: `${metrics.ipoCorrectCount}/4`,
      done: metrics.ipoDone,
      icon: Cpu,
    },
    {
      key: 'algoritma',
      label: '2. Diagram Algoritma',
      badge: metrics.algoDone ? 'Tuntas' : `${currentSlots.length}/4`,
      done: metrics.algoDone,
      icon: GitBranch,
    },
    {
      key: 'refleksi',
      label: '3. Refleksi & 10 Jari',
      badge: metrics.reflectionDone
        ? 'Siap'
        : `${Math.min(metrics.reflectionWordCount, MIN_L0_REFLECTION_WORDS)}/${MIN_L0_REFLECTION_WORDS} kata`,
      done: metrics.reflectionDone,
      icon: MessageSquareText,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="l0-project-modal-title"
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
              <FolderKanban className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="l0-project-modal-title"
                className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug"
              >
                Project Akhir Level 0 · Rancang Sistem Aktivitas Harian
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                Terapkan seluruh konsep P1–P4 dalam satu proyek mini interaktif langsung di web (tanpa upload screenshot).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ModalVisualScaleControls />
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup ruang proyek Level 0"
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-6">
          {/* Theme Switcher + Progress Strip */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-slate-600 dark:text-neutral-300">
                Progres Proyek Lanjutan Level 0: {metrics.completedStagesCount}/3 Tahap Tuntas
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
              {PROJECT_THEMES.map((t) => {
                const selected = t.id === theme.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={Boolean(runningThemeId)}
                    onClick={() => onChangeTheme(t.id)}
                    className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#C81E1E] dark:border-[#E5B94C] bg-[#C81E1E]/[0.06] dark:bg-[#E5B94C]/12'
                        : 'border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#131314] hover:border-slate-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                      {t.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-neutral-400">
                      {t.subtitle}
                    </p>
                  </button>
                );
              })}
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

          {/* TAB 1: PETA IPO PROYEK */}
          {activeTab === 'ipo' && (
            <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                  Tahap 1: Petakan Komponen Input → Proses → Output → Storage
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Pilih peran masing-masing aktivitas proyek di bawah ini ke tahap sistem yang sesuai ({theme.title}).
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {theme.ipoOptions.map((opt) => {
                  const chosenStage = Object.entries(progressState.ipoAnswers).find(
                    ([, val]) => val === opt.id
                  )?.[0];
                  const isCorrect = chosenStage === opt.expectedStage;

                  return (
                    <div
                      key={opt.id}
                      className={`rounded-xl border p-3.5 space-y-2.5 transition-colors ${
                        chosenStage
                          ? isCorrect
                            ? 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-300/80 dark:border-emerald-500/35'
                            : 'bg-red-50/60 dark:bg-red-950/25 border-red-300/80 dark:border-red-500/35'
                          : 'bg-white dark:bg-[#1E1F20] border-slate-200/80 dark:border-white/[0.08]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-[#1E293B] dark:text-white leading-snug">
                          {opt.label}
                        </p>
                        {chosenStage && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        )}
                      </div>

                      <div className="grid grid-cols-4 gap-1.5">
                        {IPO_STAGES.map((st) => {
                          const selected = chosenStage === st.key;
                          return (
                            <button
                              key={st.key}
                              type="button"
                              onClick={() => onAssignIpo(st.key, opt.id)}
                              className={`h-8 rounded-lg text-[10px] font-bold uppercase border transition-colors cursor-pointer ${
                                selected
                                  ? st.key === opt.expectedStage
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : 'bg-[#C81E1E] text-white border-[#C81E1E]'
                                  : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10 hover:border-slate-300'
                              }`}
                            >
                              {st.key === 'process' ? 'Proses' : st.key}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('algoritma')}
                  className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>Lanjut: Diagram Algoritma</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          )}

          {/* TAB 2: DIAGRAM ALGORITMA BEBAS AMBIGU */}
          {activeTab === 'algoritma' && (
            <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-5">
              <div>
                <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                  Tahap 2: Susun Diagram Algoritma Proyek (4 Langkah Bebas Ambigu)
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Klik blok aktivitas kerja dari awal hingga selesai ke Slot 1–4, lalu uji alur diagram.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                {[0, 1, 2, 3].map((slotIdx) => {
                  const chosenId = currentSlots[slotIdx];
                  const chosenBlock = theme.algoBlocks.find(
                    (b) => b.id === chosenId
                  );
                  const isCorrect =
                    chosenId === theme.algoCorrectOrderIds[slotIdx];
                  const isPulse =
                    runningThemeId === theme.id && runningIdx === slotIdx;

                  return (
                    <button
                      key={slotIdx}
                      type="button"
                      onClick={() => {
                        if (!runningThemeId && chosenId) {
                          setSlotsByTheme((prev) => ({
                            ...prev,
                            [theme.id]: (prev[theme.id] ?? []).filter(
                              (_, i) => i !== slotIdx
                            ),
                          }));
                        }
                      }}
                      className={`relative text-left rounded-xl border p-3.5 min-h-[104px] flex flex-col justify-between transition-all ${
                        isPulse
                          ? 'ring-2 ring-[#E5B94C] border-[#E5B94C] bg-amber-50/70 dark:bg-amber-950/40 scale-[1.02]'
                          : chosenBlock
                            ? isCorrect
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-500/40 cursor-pointer'
                              : 'bg-red-50/70 dark:bg-red-950/30 border-red-300 dark:border-red-500/40 cursor-pointer'
                            : 'bg-white dark:bg-[#1E1F20] border-dashed border-slate-300 dark:border-white/15 cursor-default'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono font-bold uppercase text-slate-400 dark:text-neutral-500">
                        <span>Langkah {slotIdx + 1}</span>
                        {chosenBlock && <span className="underline">Ubah</span>}
                      </div>

                      {chosenBlock ? (
                        <div className="space-y-1 pt-1">
                          <p className="text-xs font-bold text-[#1E293B] dark:text-white leading-snug">
                            {chosenBlock.label}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-snug">
                            {chosenBlock.detail}
                          </p>
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-400 dark:text-neutral-500 pt-2">
                          Pilih blok langkah di bawah...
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {theme.algoBlocks.map((b) => {
                  const picked = currentSlots.includes(b.id);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      disabled={picked || Boolean(runningThemeId)}
                      onClick={() =>
                        setSlotsByTheme((prev) => ({
                          ...prev,
                          [theme.id]: [...(prev[theme.id] ?? []), b.id],
                        }))
                      }
                      className={`text-left rounded-xl border px-3.5 py-2.5 transition-colors ${
                        picked
                          ? 'opacity-40 bg-slate-100 dark:bg-[#1E1F20] border-slate-200 dark:border-white/5 cursor-not-allowed'
                          : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] cursor-pointer'
                      }`}
                    >
                      <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                        {b.label}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                        {b.detail}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="text-xs font-medium">
                  {runningThemeId === theme.id ? (
                    <span className="text-[#B45309] dark:text-[#E5B94C] font-semibold">
                      Menguji diagram: Langkah {runningIdx + 1} / 4...
                    </span>
                  ) : metrics.algoDone ? (
                    <span className="text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Diagram algoritma proyek tervalidasi bebas error!</span>
                    </span>
                  ) : currentSlots.length === 4 && !isOrderMatched ? (
                    <span className="text-[#C81E1E] dark:text-[#FCA5A5]">
                      Urutan langkah belum tepat — klik kotak langkah untuk mengubah atau Reset.
                    </span>
                  ) : (
                    <span className="text-slate-500 dark:text-neutral-400">
                      Lengkapi ke-4 slot lalu klik Uji Alur Diagram.
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setActiveTab('ipo')}
                    className="h-9 px-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-600 dark:text-neutral-300 cursor-pointer"
                  >
                    ← Peta IPO
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(runningThemeId)}
                    onClick={() =>
                      setSlotsByTheme((prev) => ({
                        ...prev,
                        [theme.id]: [],
                      }))
                    }
                    className="h-9 px-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>

                  {metrics.algoDone ? (
                    <button
                      type="button"
                      onClick={() => setActiveTab('refleksi')}
                      className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <span>Lanjut: Refleksi</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!isOrderMatched || Boolean(runningThemeId)}
                      onClick={() => setRunningThemeId(theme.id)}
                      className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/[0.08] dark:disabled:text-neutral-500 text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Uji Alur Diagram</span>
                    </button>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* TAB 3: REFLEKSI & REKAP KESIAPAN 10 JARI */}
          {activeTab === 'refleksi' && (
            <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
              <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-lg bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                    <Keyboard className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                      Catatan Otomatis Pemanasan Mengetik 10 Jari (Home Row)
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-neutral-400 mt-0.5">
                      {bestTypingWpm !== null
                        ? `Tercatat di sistem: Kecepatan ${bestTypingWpm} WPM${bestTypingScore !== null ? ` · Skor ${bestTypingScore}` : ''} (tidak perlu screenshot).`
                        : 'Mode Tutor Dasar Level 0 tercatat otomatis oleh sistem tanpa perlu screenshot layar.'}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <Award className="w-3.5 h-3.5" />
                  <span>Target Level 0: ≥ 10 WPM &amp; 90% Akurasi</span>
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="l0-project-reflection"
                    className="block text-xs font-bold text-[#1E293B] dark:text-white"
                  >
                    Ceritakan pengalamanmu &amp; Kesimpulan Belajar di Level 0:
                  </label>
                  <span
                    className={`text-[11px] font-mono font-semibold ${
                      metrics.reflectionIsExampleCopy
                        ? 'text-[#C81E1E] dark:text-[#FCA5A5]'
                        : metrics.reflectionDone
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-[#B45309] dark:text-[#E5B94C]'
                    }`}
                  >
                    {metrics.reflectionWordCount} / {MIN_L0_REFLECTION_WORDS} kata minimal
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
                  id="l0-project-reflection"
                  rows={3}
                  value={progressState.reflectionNote}
                  onChange={(e) => onChangeReflection(e.target.value)}
                  placeholder={`Tuliskan minimal ${MIN_L0_REFLECTION_WORDS} kata dengan kalimat Anda sendiri tentang apa yang dipelajari di P1–P4 serta kesiapan masuk Level 1...`}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] px-3.5 py-2.5 text-xs text-[#1E293B] dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/30 dark:focus:ring-[#E5B94C]/40"
                />

                {metrics.reflectionIsExampleCopy ? (
                  <p className="text-[11px] font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
                    Teks tidak boleh sama persis dengan contoh acuan. Silakan tulis dengan kalimat Anda sendiri.
                  </p>
                ) : metrics.reflectionWordCount > 0 &&
                  metrics.reflectionWordCount < MIN_L0_REFLECTION_WORDS ? (
                  <p className="text-[11px] font-medium text-[#B45309] dark:text-[#E5B94C]">
                    Kurang {MIN_L0_REFLECTION_WORDS - metrics.reflectionWordCount} kata lagi agar refleksi bisa dikirim.
                  </p>
                ) : null}

                <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white/70 dark:bg-[#1E1F20]/70 p-3 space-y-1.5 select-none">
                  <p className="text-[11px] font-bold text-slate-600 dark:text-neutral-300">
                    Contoh Uraian Refleksi (sekadar panduan, tidak dapat langsung dipakai/disalin):
                  </p>
                  <ul className="space-y-1 text-[11px] text-slate-500 dark:text-neutral-400 leading-relaxed list-disc pl-4">
                    {theme.reflectionPresetSuggestions.map((preset, pIdx) => (
                      <li key={pIdx}>{preset}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('algoritma')}
                  className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-600 dark:text-neutral-300 cursor-pointer"
                >
                  ← Diagram Algoritma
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

          {/* Footer Auto-Submit */}
          <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              {metrics.canSubmit
                ? 'Seluruh tahapan Proyek Akhir Level 0 tuntas! Klik Tugas Selesai & Kirim.'
                : `Tuntaskan Peta IPO (4/4), Diagram Algoritma (Uji Alur), dan Refleksi minimal ${MIN_L0_REFLECTION_WORDS} kata.`}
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
                    `Proyek Akhir Level 0 (${theme.title}) tuntas · IPO 4/4 & Diagram Algoritma tervalidasi · Refleksi: "${progressState.reflectionNote.trim()}"`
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
