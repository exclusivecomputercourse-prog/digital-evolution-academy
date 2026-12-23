import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Filter,
  GitBranch,
  Layers,
  Puzzle,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { ModalVisualScaleControls } from './ModalVisualScaleControls';
import { L0P3ConceptEnrichment } from '../features/foundation/Level0InformaticsModules';
import { useFeatureFlags } from '../config/featureFlags';

export type L0P3StepKey = 'dekomposisi' | 'pola' | 'abstraksi';

export interface L0P3ProgressState {
  /** Maps target slot key ('1' | '2' | '3' | '4') -> connected option id */
  decompMatches: Record<string, string>;
  patternAnswers: Record<string, number>;
  abstractionSelectedIds: string[];
}

interface DecompOption {
  id: string;
  label: string;
  reason: string;
  isCore: boolean;
}

interface DecompSlotTarget {
  key: '1' | '2' | '3' | '4';
  title: string;
  hint: string;
  expectedOptionId: string;
}

interface PatternChallenge {
  id: string;
  title: string;
  sequencePreview: string[];
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface AbstractionOption {
  id: string;
  label: string;
  reason: string;
  isEssential: boolean;
}

/** Acak tanpa penomoran agar siswa benar-benar menganalisis urutan logisnya. */
const DECOMP_OPTIONS: DecompOption[] = [
  {
    id: 'dec-form',
    label: 'Menyiapkan form pendaftaran & folder pengumpulan file',
    reason: 'Menyediakan wadah terstruktur untuk menampung seluruh karya peserta.',
    isCore: true,
  },
  {
    id: 'dec-mouse',
    label: 'Mengganti warna lampu RGB pada casing komputer lab',
    reason: 'Detail kosmetik yang tidak berkaitan dengan alur proyek pameran.',
    isCore: false,
  },
  {
    id: 'dec-pamer',
    label: 'Menata galeri tampilan karya & jadwal pengumuman pemenang',
    reason: 'Menutup proyek dengan publikasi karya siswa dan pengumuman hasil.',
    isCore: true,
  },
  {
    id: 'dec-tema',
    label: 'Menentukan tema & aturan lomba poster digital',
    reason: 'Langkah awal menetapkan konsep, kriteria, dan ketentuan lomba.',
    isCore: true,
  },
  {
    id: 'dec-game',
    label: 'Menghafal daftar karakter game favorit peserta',
    reason: 'Tidak relevan dengan langkah kerja penyelenggaraan pameran.',
    isCore: false,
  },
  {
    id: 'dec-juri',
    label: 'Menyusun rubrik penilaian & daftar dewan juri karya',
    reason: 'Tahap penyeleksian & penilaian objektif terhadap karya yang masuk.',
    isCore: true,
  },
];

const DECOMP_SLOTS: DecompSlotTarget[] = [
  {
    key: '1',
    title: 'Urutan 1 · Perencanaan Awal',
    hint: 'Menetapkan konsep & aturan proyek',
    expectedOptionId: 'dec-tema',
  },
  {
    key: '2',
    title: 'Urutan 2 · Wadah Administrasi',
    hint: 'Menyiapkan alur pendaftaran & berkas',
    expectedOptionId: 'dec-form',
  },
  {
    key: '3',
    title: 'Urutan 3 · Seleksi & Penilaian',
    hint: 'Menyiapkan kriteria evaluasi karya',
    expectedOptionId: 'dec-juri',
  },
  {
    key: '4',
    title: 'Urutan 4 · Publikasi Akhir',
    hint: 'Menampilkan hasil & mengumumkan juara',
    expectedOptionId: 'dec-pamer',
  },
];

const PATTERN_CHALLENGES: PatternChallenge[] = [
  {
    id: 'pat-files',
    title: 'Kasus A · Pola Kode Penamaan Pertemuan',
    sequencePreview: ['L0-P1', 'L0-P2', 'L0-P3', '?'],
    question:
      'Mengikuti pola berulang di atas, kode nama file untuk pertemuan berikutnya adalah...',
    options: ['P4-L0', 'L0-P4', 'L1-P4', '0L-P4'],
    correctIndex: 1,
    explanation:
      'Awalan selalu tetap "L0-P" diikuti angka pertemuan yang bertambah +1 (1 → 2 → 3 → 4).',
  },
  {
    id: 'pat-sheet',
    title: 'Kasus B · Pola Rumus Berulang di Spreadsheet',
    sequencePreview: [
      'Baris 2: =SUM(B2:D2)',
      'Baris 3: =SUM(B3:D3)',
      'Baris 4: =SUM(B4:D4)',
      'Baris 5: ?',
    ],
    question:
      'Agar tidak menghitung manual satu per satu, rumus otomatis mengikuti pola untuk Baris 5 adalah...',
    options: [
      '=SUM(B4:D4)',
      '=SUM(E2:E5)',
      '=SUM(B5:D5)',
      '=B2+D5',
    ],
    correctIndex: 2,
    explanation:
      'Fungsi =SUM(B_:D_) tetap sama; hanya nomor baris yang mengikuti posisi baris aktif menjadi 5.',
  },
];

const ABSTRACTION_OPTIONS: AbstractionOption[] = [
  {
    id: 'abs-jaket',
    label: 'Andi memakai jaket biru kesukaannya',
    reason: 'Detail pakaian tidak memengaruhi pengolahan tabel nilai di sistem.',
    isEssential: false,
  },
  {
    id: 'abs-data',
    label: 'Data utama yang dibutuhkan: Nama Siswa & Skor Ujian',
    reason: 'Informasi inti wajib ada sebagai kolom utama pada tabel laporan.',
    isEssential: true,
  },
  {
    id: 'abs-cuaca',
    label: 'Pagi itu cuaca di luar ruangan sangat cerah',
    reason: 'Detail latar cerita yang tidak diperlukan untuk menyusun laporan nilai.',
    isEssential: false,
  },
  {
    id: 'abs-format',
    label: 'Output berupa tabel laporan rekap nilai kelas',
    reason: 'Menentukan bentuk hasil akhir yang harus dihasilkan aplikasi.',
    isEssential: true,
  },
  {
    id: 'abs-botol',
    label: 'Ia membawa botol minum berwarna kuning',
    reason: 'Benda pribadi tidak relevan dengan pemrosesan data nilai.',
    isEssential: false,
  },
  {
    id: 'abs-deadline',
    label: 'Batas waktu pengumpulan laporan pukul 15.00 WIB',
    reason: 'Batasan waktu penting agar target pengerjaan jelas & terukur.',
    isEssential: true,
  },
];

/** Evaluates completion state for all three L0-P3 Computational Thinking exercises. */
export function computeL0P3Progress(state?: Partial<L0P3ProgressState>) {
  const decompMatches = state?.decompMatches ?? {};
  const patternAnswers = state?.patternAnswers ?? {};
  const abstractionSelectedIds = state?.abstractionSelectedIds ?? [];

  const decompCorrectCount = DECOMP_SLOTS.filter(
    (slot) => decompMatches[slot.key] === slot.expectedOptionId
  ).length;
  const decompConnectedCount = DECOMP_SLOTS.filter((slot) =>
    Boolean(decompMatches[slot.key])
  ).length;
  const decompWrongCount = DECOMP_SLOTS.filter(
    (slot) =>
      Boolean(decompMatches[slot.key]) &&
      decompMatches[slot.key] !== slot.expectedOptionId
  ).length;
  const decompDone =
    decompCorrectCount === DECOMP_SLOTS.length && decompWrongCount === 0;

  const patternCorrectCount = PATTERN_CHALLENGES.filter(
    (c) => patternAnswers[c.id] === c.correctIndex
  ).length;
  const patternDone = patternCorrectCount === PATTERN_CHALLENGES.length;

  const essentialAbsIds = ABSTRACTION_OPTIONS.filter((o) => o.isEssential).map(
    (o) => o.id
  );
  const absCoreCount = abstractionSelectedIds.filter((id) =>
    essentialAbsIds.includes(id)
  ).length;
  const absWrongCount = abstractionSelectedIds.filter(
    (id) => !essentialAbsIds.includes(id)
  ).length;
  const abstractionDone =
    absCoreCount === essentialAbsIds.length && absWrongCount === 0;

  const completedStepsCount =
    (decompDone ? 1 : 0) + (patternDone ? 1 : 0) + (abstractionDone ? 1 : 0);

  return {
    decompCorrectCount,
    decompConnectedCount,
    decompWrongCount,
    decompTotal: DECOMP_SLOTS.length,
    decompDone,
    patternCorrectCount,
    patternTotal: PATTERN_CHALLENGES.length,
    patternDone,
    absCoreCount,
    absWrongCount,
    absTotal: essentialAbsIds.length,
    abstractionDone,
    completedStepsCount,
    canSubmit: decompDone && patternDone && abstractionDone,
  };
}

interface LineSegment {
  slotKey: string;
  optionId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  isCorrect: boolean;
}

interface L0P3ThinkingModalProps {
  progressState: L0P3ProgressState;
  isAlreadySubmitted: boolean;
  foundationHelpEnabled?: boolean;
  onConnectDecomp: (slotKey: string, optionId: string | null) => void;
  onResetDecomp: () => void;
  onAnswerPattern: (challengeId: string, optionIdx: number) => void;
  onToggleAbstraction: (optionId: string) => void;
  onSubmitComplete: (summaryText: string) => void;
  onClose: () => void;
}

export const L0P3ThinkingModal: React.FC<L0P3ThinkingModalProps> = ({
  progressState,
  isAlreadySubmitted,
  foundationHelpEnabled,
  onConnectDecomp,
  onResetDecomp,
  onAnswerPattern,
  onToggleAbstraction,
  onSubmitComplete,
  onClose,
}) => {
  const { foundationHelp } = useFeatureFlags();
  const showFoundationHelp = foundationHelpEnabled ?? foundationHelp;
  const [activeStep, setActiveStep] = useState<L0P3StepKey>('dekomposisi');
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{
    optionId: string;
    startX: number;
    startY: number;
    curX: number;
    curY: number;
    moved: boolean;
    hoveredSlotKey: string | null;
  } | null>(null);
  const [lines, setLines] = useState<LineSegment[]>([]);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const sourceDotRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const targetCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const targetDotRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  const metrics = computeL0P3Progress(progressState);
  const progressPct = Math.round((metrics.completedStepsCount / 3) * 100);

  const recomputeLines = useCallback(() => {
    const board = boardRef.current;
    if (!board || activeStep !== 'dekomposisi') {
      setLines([]);
      return;
    }
    const boardRect = board.getBoundingClientRect();
    const nextLines: LineSegment[] = [];

    DECOMP_SLOTS.forEach((slot) => {
      const optionId = progressState.decompMatches[slot.key];
      if (!optionId) return;
      const srcDot = sourceDotRefs.current[optionId];
      const tgtDot = targetDotRefs.current[slot.key];
      if (!srcDot || !tgtDot) return;
      const sr = srcDot.getBoundingClientRect();
      const tr = tgtDot.getBoundingClientRect();
      nextLines.push({
        slotKey: slot.key,
        optionId,
        x1: sr.left + sr.width / 2 - boardRect.left,
        y1: sr.top + sr.height / 2 - boardRect.top,
        x2: tr.left + tr.width / 2 - boardRect.left,
        y2: tr.top + tr.height / 2 - boardRect.top,
        isCorrect: optionId === slot.expectedOptionId,
      });
    });

    setLines(nextLines);
  }, [activeStep, progressState.decompMatches]);

  useLayoutEffect(() => {
    recomputeLines();
  }, [recomputeLines]);

  useEffect(() => {
    if (activeStep !== 'dekomposisi') return;
    const board = boardRef.current;
    const observer =
      typeof ResizeObserver !== 'undefined' && board
        ? new ResizeObserver(() => recomputeLines())
        : null;
    if (observer && board) observer.observe(board);
    window.addEventListener('resize', recomputeLines);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', recomputeLines);
    };
  }, [activeStep, recomputeLines]);

  const findHoveredSlotKey = (clientX: number, clientY: number): string | null => {
    for (const slot of DECOMP_SLOTS) {
      const card = targetCardRefs.current[slot.key];
      if (!card) continue;
      const r = card.getBoundingClientRect();
      if (
        clientX >= r.left - 16 &&
        clientX <= r.right + 10 &&
        clientY >= r.top - 6 &&
        clientY <= r.bottom + 6
      ) {
        return slot.key;
      }
    }
    return null;
  };

  useEffect(() => {
    if (!dragState) return;

    const handlePointerMove = (e: PointerEvent) => {
      const board = boardRef.current;
      if (!board) return;
      const br = board.getBoundingClientRect();
      const curX = e.clientX - br.left;
      const curY = e.clientY - br.top;
      const dist = Math.hypot(curX - dragState.startX, curY - dragState.startY);
      const hoveredSlotKey = findHoveredSlotKey(e.clientX, e.clientY);

      setDragState((prev) =>
        prev
          ? {
              ...prev,
              curX,
              curY,
              moved: prev.moved || dist > 6,
              hoveredSlotKey,
            }
          : null
      );
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dropSlotKey = findHoveredSlotKey(e.clientX, e.clientY);
      if (dragState.moved && dropSlotKey) {
        onConnectDecomp(dropSlotKey, dragState.optionId);
        setSelectedSourceId(null);
      } else if (!dragState.moved) {
        // Click fallback: toggle active source selection
        setSelectedSourceId((prev) =>
          prev === dragState.optionId ? null : dragState.optionId
        );
      }
      setDragState(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [dragState, onConnectDecomp]);

  const handleStartSourceDrag = (
    e: React.PointerEvent<HTMLDivElement>,
    optionId: string
  ) => {
    const board = boardRef.current;
    const dot = sourceDotRefs.current[optionId];
    if (!board || !dot) return;
    e.preventDefault();
    const br = board.getBoundingClientRect();
    const dr = dot.getBoundingClientRect();
    const startX = dr.left + dr.width / 2 - br.left;
    const startY = dr.top + dr.height / 2 - br.top;
    setDragState({
      optionId,
      startX,
      startY,
      curX: e.clientX - br.left,
      curY: e.clientY - br.top,
      moved: false,
      hoveredSlotKey: null,
    });
  };

  const makeCurvePath = (x1: number, y1: number, x2: number, y2: number) => {
    const dx = Math.max(32, Math.abs(x2 - x1) * 0.55);
    return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
  };

  const connectedOptionIds = new Set(
    Object.values(progressState.decompMatches).filter(Boolean)
  );

  const steps: {
    key: L0P3StepKey;
    label: string;
    badge: string;
    done: boolean;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      key: 'dekomposisi',
      label: '1. Dekomposisi',
      badge: `${metrics.decompCorrectCount}/${metrics.decompTotal}`,
      done: metrics.decompDone,
      icon: GitBranch,
    },
    {
      key: 'pola',
      label: '2. Pengenalan Pola',
      badge: `${metrics.patternCorrectCount}/${metrics.patternTotal}`,
      done: metrics.patternDone,
      icon: Puzzle,
    },
    {
      key: 'abstraksi',
      label: '3. Abstraksi',
      badge: `${metrics.absCoreCount}/${metrics.absTotal}`,
      done: metrics.abstractionDone,
      icon: Filter,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="l0p3-modal-title"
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
              <Layers className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="l0p3-modal-title"
                className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug"
              >
                L0–P3 · Lab Computational Thinking: Dekomposisi, Pola &amp; Abstraksi
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                Selesaikan 3 latihan pemecahan masalah terstruktur di bawah ini tanpa capture atau upload dokumen.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ModalVisualScaleControls />
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup lab L0-P3"
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-6">
          {showFoundationHelp && <L0P3ConceptEnrichment />}
          {/* Progress + Isolated Step Tabs */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-slate-600 dark:text-neutral-300">
                Progres Latihan L0–P3: {metrics.completedStepsCount}/3 Bagian Tuntas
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
              {steps.map((st) => {
                const Icon = st.icon;
                const active = activeStep === st.key;
                return (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => setActiveStep(st.key)}
                    className={`px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                        : st.done
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300/80 dark:border-emerald-500/35 text-emerald-800 dark:text-emerald-300'
                          : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-bold">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{st.label}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold">
                      {st.done && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{st.badge}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 1: DEKOMPOSISI (Tarik / Hubungkan Garis ke 4 Urutan) */}
          {activeStep === 'dekomposisi' && (
            <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                    Studi Kasus 1: Hubungkan Garis Pemecahan Proyek ke 4 Urutan
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                    <strong>Misi Besar:</strong>{' '}
                    <strong>&ldquo;Pameran Karya Poster Digital Siswa&rdquo;</strong>. Tarik garis
                    (atau klik kartu kiri lalu klik kotak urutan kanan) untuk memasangkan{' '}
                    <strong>4 sub-tugas inti</strong> ke <strong>Urutan 1–4</strong>. Abaikan 2
                    pilihan pengganggu.
                  </p>
                </div>

                {metrics.decompConnectedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSourceId(null);
                      onResetDecomp();
                    }}
                    className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-[11px] font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Garis</span>
                  </button>
                )}
              </div>

              {/* Matching Board with SVG Connectors */}
              <div
                ref={boardRef}
                className="relative grid grid-cols-1 md:grid-cols-[1.15fr_1fr] gap-5 md:gap-14 items-stretch select-none"
              >
                {/* Live + Connected SVG Lines */}
                <svg
                  className="hidden md:block pointer-events-none absolute inset-0 w-full h-full overflow-visible z-10"
                  aria-hidden="true"
                >
                  {lines.map((ln) => (
                    <g key={`${ln.slotKey}-${ln.optionId}`}>
                      <path
                        d={makeCurvePath(ln.x1, ln.y1, ln.x2, ln.y2)}
                        fill="none"
                        stroke={ln.isCorrect ? '#10B981' : '#EF4444'}
                        strokeWidth={2.75}
                        strokeDasharray={ln.isCorrect ? undefined : '6 4'}
                        strokeLinecap="round"
                      />
                      <circle
                        cx={ln.x1}
                        cy={ln.y1}
                        r={4.5}
                        fill={ln.isCorrect ? '#10B981' : '#EF4444'}
                      />
                      <circle
                        cx={ln.x2}
                        cy={ln.y2}
                        r={4.5}
                        fill={ln.isCorrect ? '#10B981' : '#EF4444'}
                      />
                    </g>
                  ))}

                  {dragState && dragState.moved && (
                    <g>
                      <path
                        d={makeCurvePath(
                          dragState.startX,
                          dragState.startY,
                          dragState.curX,
                          dragState.curY
                        )}
                        fill="none"
                        stroke="#E5B94C"
                        strokeWidth={3}
                        strokeDasharray="6 4"
                        strokeLinecap="round"
                      />
                      <circle
                        cx={dragState.startX}
                        cy={dragState.startY}
                        r={5}
                        fill="#E5B94C"
                      />
                      <circle
                        cx={dragState.curX}
                        cy={dragState.curY}
                        r={5}
                        fill="#E5B94C"
                      />
                    </g>
                  )}
                </svg>

                {/* Left Column: 6 Unnumbered Options */}
                <div className="space-y-2.5 z-20">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                    Pilihan Sub-Tugas (Tarik / Klik)
                  </p>
                  <div className="space-y-2">
                    {DECOMP_OPTIONS.map((opt) => {
                      const isDraggingThis = dragState?.optionId === opt.id;
                      const isSelectedSource = selectedSourceId === opt.id;
                      const matchedSlotEntry = Object.entries(
                        progressState.decompMatches
                      ).find(([, val]) => val === opt.id);
                      const isConnected = Boolean(matchedSlotEntry);
                      const matchedSlot = matchedSlotEntry
                        ? DECOMP_SLOTS.find((s) => s.key === matchedSlotEntry[0])
                        : null;
                      const isMatchedRight =
                        matchedSlot?.expectedOptionId === opt.id;

                      return (
                        <div
                          key={opt.id}
                          role="button"
                          tabIndex={0}
                          onPointerDown={(e) => handleStartSourceDrag(e, opt.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedSourceId((prev) =>
                                prev === opt.id ? null : opt.id
                              );
                            }
                          }}
                          className={`relative rounded-xl border px-3.5 py-3 pr-5 cursor-grab active:cursor-grabbing transition-all touch-none ${
                            isDraggingThis || isSelectedSource
                              ? 'border-[#E5B94C] ring-2 ring-[#E5B94C]/40 bg-amber-50/70 dark:bg-amber-950/35'
                              : isConnected
                                ? isMatchedRight
                                  ? 'bg-emerald-50/75 dark:bg-emerald-950/30 border-emerald-400/80 dark:border-emerald-500/45'
                                  : 'bg-red-50/75 dark:bg-red-950/30 border-red-400/80 dark:border-red-500/45'
                                : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 hover:border-[#C81E1E] dark:hover:border-[#E5B94C]'
                          }`}
                        >
                          <p className="text-xs font-semibold text-[#1E293B] dark:text-white leading-snug">
                            {opt.label}
                          </p>
                          {matchedSlot && (
                            <p
                              className={`mt-1 text-[10px] font-semibold ${
                                isMatchedRight
                                  ? 'text-emerald-700 dark:text-emerald-300'
                                  : 'text-[#C81E1E] dark:text-[#FCA5A5]'
                              }`}
                            >
                              Terhubung ke Urutan {matchedSlot.key}{' '}
                              {isMatchedRight ? '· Tepat' : '· Kurang tepat'}
                            </p>
                          )}

                          {/* Right Connector Dot */}
                          <span
                            ref={(el) => {
                              sourceDotRefs.current[opt.id] = el;
                            }}
                            className={`hidden md:block w-3 h-3 rounded-full border-2 absolute -right-1.5 top-1/2 -translate-y-1/2 transition-colors ${
                              isDraggingThis || isSelectedSource
                                ? 'bg-[#E5B94C] border-white dark:border-[#131314]'
                                : isConnected
                                  ? isMatchedRight
                                    ? 'bg-emerald-500 border-white dark:border-[#131314]'
                                    : 'bg-red-500 border-white dark:border-[#131314]'
                                  : 'bg-slate-300 dark:bg-neutral-600 border-white dark:border-[#1E1F20]'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Column: 4 Sequence Targets */}
                <div className="space-y-2.5 z-20 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                      4 Urutan Kerja Proyek (Tujuan Garis)
                    </p>
                    <div className="space-y-3">
                      {DECOMP_SLOTS.map((slot) => {
                        const matchedOptionId =
                          progressState.decompMatches[slot.key];
                        const matchedOpt = DECOMP_OPTIONS.find(
                          (o) => o.id === matchedOptionId
                        );
                        const isCorrect =
                          matchedOptionId === slot.expectedOptionId;
                        const isHoveredDrop =
                          dragState?.moved && dragState.hoveredSlotKey === slot.key;

                        return (
                          <div
                            key={slot.key}
                            ref={(el) => {
                              targetCardRefs.current[slot.key] = el;
                            }}
                            onClick={() => {
                              if (selectedSourceId) {
                                onConnectDecomp(slot.key, selectedSourceId);
                                setSelectedSourceId(null);
                              } else if (matchedOptionId) {
                                onConnectDecomp(slot.key, null);
                              }
                            }}
                            className={`relative rounded-xl border p-3.5 pl-5 min-h-[90px] flex flex-col justify-between transition-all ${
                              selectedSourceId || matchedOptionId
                                ? 'cursor-pointer'
                                : 'cursor-default'
                            } ${
                              isHoveredDrop
                                ? 'border-[#E5B94C] ring-2 ring-[#E5B94C]/50 bg-amber-50/80 dark:bg-amber-950/40 scale-[1.01]'
                                : matchedOpt
                                  ? isCorrect
                                    ? 'bg-emerald-50/75 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-500/45'
                                    : 'bg-red-50/75 dark:bg-red-950/30 border-red-400 dark:border-red-500/45'
                                  : selectedSourceId
                                    ? 'bg-white dark:bg-[#1E1F20] border-dashed border-[#E5B94C]/80 hover:bg-amber-50/40 dark:hover:bg-amber-950/20'
                                    : 'bg-white dark:bg-[#1E1F20] border-dashed border-slate-300 dark:border-white/15'
                            }`}
                          >
                            {/* Left Connector Dot */}
                            <span
                              ref={(el) => {
                                targetDotRefs.current[slot.key] = el;
                              }}
                              className={`hidden md:block w-3 h-3 rounded-full border-2 absolute -left-1.5 top-1/2 -translate-y-1/2 transition-colors ${
                                isHoveredDrop
                                  ? 'bg-[#E5B94C] border-white dark:border-[#131314]'
                                  : matchedOpt
                                    ? isCorrect
                                      ? 'bg-emerald-500 border-white dark:border-[#131314]'
                                      : 'bg-red-500 border-white dark:border-[#131314]'
                                    : 'bg-slate-300 dark:bg-neutral-600 border-white dark:border-[#1E1F20]'
                              }`}
                            />

                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                                  {slot.title}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                                  {slot.hint}
                                </p>
                              </div>
                              {matchedOpt && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onConnectDecomp(slot.key, null);
                                  }}
                                  aria-label={`Lepas garis ${slot.title}`}
                                  className="text-[10px] font-semibold underline text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer shrink-0"
                                >
                                  Lepas
                                </button>
                              )}
                            </div>

                            {matchedOpt ? (
                              <div
                                className={`mt-2 pt-2 border-t text-[11px] leading-snug ${
                                  isCorrect
                                    ? 'border-emerald-200/70 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                    : 'border-red-200/70 dark:border-red-500/20 text-[#C81E1E] dark:text-[#FCA5A5]'
                                }`}
                              >
                                <p className="font-bold">{matchedOpt.label}</p>
                                <p className="mt-0.5 opacity-90">
                                  {isCorrect
                                    ? matchedOpt.reason
                                    : matchedOpt.isCore
                                      ? 'Sub-tugas ini valid, tetapi urutan tahapnya belum tepat di sini.'
                                      : matchedOpt.reason}
                                </p>
                              </div>
                            ) : (
                              <p className="mt-2 text-[11px] text-slate-400 dark:text-neutral-500">
                                {selectedSourceId
                                  ? 'Klik kotak ini untuk menghubungkan garis...'
                                  : 'Tarik garis dari pilihan di kiri ke sini...'}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                  {metrics.decompDone ? (
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        Hebat! Semua 4 sub-tugas berhasil dipasangkan ke urutan yang tepat.
                      </span>
                    </span>
                  ) : metrics.decompWrongCount > 0 ? (
                    <span className="text-[#C81E1E] dark:text-[#FCA5A5]">
                      Ada garis yang masih kurang tepat — tarik garis baru atau klik Lepas untuk memperbaiki.
                    </span>
                  ) : (
                    `Terpasang tepat: ${metrics.decompCorrectCount} dari ${metrics.decompTotal} urutan (${connectedOptionIds.size} garis terhubung).`
                  )}
                </span>

                <button
                  type="button"
                  onClick={() => setActiveStep('pola')}
                  className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>Lanjut: Pengenalan Pola</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          )}

          {/* STEP 2: PENGENALAN POLA */}
          {activeStep === 'pola' && (
            <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-5">
              <div>
                <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                  Studi Kasus 2: Menemukan Pola Berulang (Pattern Recognition)
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Amati pola pada dua contoh kerja di komputer berikut, lalu pilih kelanjutan yang benar.
                </p>
              </div>

              <div className="space-y-4">
                {PATTERN_CHALLENGES.map((ch) => {
                  const pickedIdx = progressState.patternAnswers[ch.id];
                  const hasPicked = typeof pickedIdx === 'number';
                  const isCorrect = pickedIdx === ch.correctIndex;

                  return (
                    <div
                      key={ch.id}
                      className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1E1F20] p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                          {ch.title}
                        </p>
                        {hasPicked && isCorrect && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Pola Tepat</span>
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {ch.sequencePreview.map((item, idx) => (
                          <span
                            key={idx}
                            className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold border ${
                              item.includes('?')
                                ? 'border-amber-400/70 bg-amber-50 dark:bg-amber-950/35 text-amber-800 dark:text-[#FCD34D]'
                                : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200'
                            }`}
                          >
                            {item}
                          </span>
                        ))}
                      </div>

                      <p className="text-xs text-slate-600 dark:text-neutral-300">
                        {ch.question}
                      </p>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {ch.options.map((opt, idx) => {
                          const selected = pickedIdx === idx;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => onAnswerPattern(ch.id, idx)}
                              className={`h-9 px-3 rounded-lg font-mono text-xs font-bold border transition-colors cursor-pointer ${
                                selected
                                  ? idx === ch.correctIndex
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : 'bg-[#C81E1E] text-white border-[#C81E1E]'
                                  : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/10 hover:border-slate-300'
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
                            ? ch.explanation
                            : 'Belum cocok dengan aturan pengulangan pada contoh di atas. Coba amati bagian yang tetap vs yang berubah.'}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveStep('dekomposisi')}
                  className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-700 dark:text-neutral-200 cursor-pointer"
                >
                  ← Dekomposisi
                </button>

                <button
                  type="button"
                  onClick={() => setActiveStep('abstraksi')}
                  className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>Lanjut: Abstraksi</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          )}

          {/* STEP 3: ABSTRAKSI */}
          {activeStep === 'abstraksi' && (
            <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                    Studi Kasus 3: Menyaring Inti Informasi (Abstraksi)
                  </h3>
                  <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-neutral-400">
                    Pilih tepat 3 informasi inti
                  </span>
                </div>
                <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3.5 text-xs text-slate-700 dark:text-neutral-200 leading-relaxed">
                  &ldquo;Pagi ini cuaca sangat cerah dan Andi memakai jaket biru
                  kesukaannya ke lab sambil membawa botol minum kuning. Ia diminta
                  Mentor menyiapkan <strong>rekap nilai ujian kelas (Nama Siswa &amp; Skor)</strong>{' '}
                  menjadi <strong>tabel laporan</strong> paling lambat pukul{' '}
                  <strong>15.00 WIB</strong>.&rdquo;
                </div>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Klik <strong>3 data inti</strong> yang benar-benar diperlukan sistem/AI untuk
                  membuat laporan nilai (abaikan 3 detail pengganggu).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ABSTRACTION_OPTIONS.map((opt) => {
                  const selected = progressState.abstractionSelectedIds.includes(
                    opt.id
                  );
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onToggleAbstraction(opt.id)}
                      className={`text-left rounded-xl border p-3.5 space-y-1.5 cursor-pointer transition-colors ${
                        selected
                          ? opt.isEssential
                            ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-500/45'
                            : 'bg-red-50/80 dark:bg-red-950/30 border-red-400 dark:border-red-500/45'
                          : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-[#1E293B] dark:text-white leading-snug">
                          {opt.label}
                        </p>
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                            selected
                              ? opt.isEssential
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-[#C81E1E] border-[#C81E1E] text-white'
                              : 'border-slate-300 dark:border-white/25'
                          }`}
                        >
                          {selected && <CheckCircle2 className="w-3 h-3" />}
                        </span>
                      </div>
                      {selected && (
                        <p
                          className={`text-[11px] leading-snug ${
                            opt.isEssential
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-[#C81E1E] dark:text-[#FCA5A5]'
                          }`}
                        >
                          {opt.reason}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveStep('pola')}
                  className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-700 dark:text-neutral-200 cursor-pointer"
                >
                  ← Pengenalan Pola
                </button>

                <span className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                  {metrics.abstractionDone ? (
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold inline-flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      <span>Abstraksi tepat! 3 informasi inti tersaring.</span>
                    </span>
                  ) : metrics.absWrongCount > 0 ? (
                    <span className="text-[#C81E1E] dark:text-[#FCA5A5]">
                      Detail pengganggu masih terpilih — klik untuk menghapus.
                    </span>
                  ) : (
                    `Terpilih: ${metrics.absCoreCount} dari ${metrics.absTotal} informasi inti.`
                  )}
                </span>
              </div>
            </section>
          )}

          {/* Footer Auto-Submit */}
          <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              {metrics.canSubmit
                ? 'Seluruh latihan Dekomposisi, Pola, & Abstraksi tuntas! Klik Tugas Selesai & Kirim.'
                : 'Tuntaskan ke-3 bagian (Dekomposisi, Pengenalan Pola, & Abstraksi) untuk mengirim tugas.'}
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
                    `Lab Computational Thinking L0–P3 tuntas (Dekomposisi ${metrics.decompCorrectCount}/${metrics.decompTotal} · Pola ${metrics.patternCorrectCount}/${metrics.patternTotal} · Abstraksi ${metrics.absCoreCount}/${metrics.absTotal})`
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
