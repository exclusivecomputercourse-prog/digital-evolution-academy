import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Cpu,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { ReadingMaterialSpec } from '../types/lms';
import { ModalVisualScaleControls } from './ModalVisualScaleControls';
import { ReadingParagraphIllustration } from './ReadingParagraphIllustration';
import { L0P1ConceptEnrichment } from '../features/foundation/Level0InformaticsModules';
import { useFeatureFlags } from '../config/featureFlags';

interface ReadingTaskModalProps {
  material: ReadingMaterialSpec;
  checkedIds: string[];
  quickCheckSelected: number | null;
  typingTarget: string;
  isAlreadySubmitted: boolean;
  studentScopeKey?: string;
  foundationHelpEnabled?: boolean;
  onOpenBeginnerIntro?: () => void;
  onToggleParagraph: (paragraphId: string) => void;
  onSelectQuickCheck: (optionIndex: number) => void;
  onChangeTypingTarget: (value: string) => void;
  onSubmitComplete: (summaryText: string) => void;
  onClose: () => void;
}

const TYPING_TARGET_PRESETS = ['20 WPM', '30 WPM', '40 WPM', '50 WPM'];

function loadSavedPairIndex(scope: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(`ids_lab_p1_pair_v1:${scope}`);
    const n = Number(raw);
    return Number.isInteger(n) && n >= 0 && n <= 3 ? n : 0;
  } catch {
    return 0;
  }
}

export const ReadingTaskModal: React.FC<ReadingTaskModalProps> = ({
  material,
  checkedIds,
  quickCheckSelected,
  typingTarget,
  isAlreadySubmitted,
  studentScopeKey = 'guest',
  foundationHelpEnabled,
  onOpenBeginnerIntro,
  onToggleParagraph,
  onSelectQuickCheck,
  onChangeTypingTarget,
  onSubmitComplete,
  onClose,
}) => {
  const { foundationHelp } = useFeatureFlags();
  const showFoundationHelp = foundationHelpEnabled ?? foundationHelp;
  const [activePairIdx, setActivePairIdx] = useState<number>(() =>
    loadSavedPairIndex(studentScopeKey)
  );
  const [showAllParagraphs, setShowAllParagraphs] = useState(false);

  const totalParagraphs = material.paragraphs.length;
  const totalPairs = Math.max(1, Math.ceil(totalParagraphs / 2));
  const clampedPairIdx = Math.min(activePairIdx, totalPairs - 1);
  const visibleParagraphs = showAllParagraphs
    ? material.paragraphs
    : material.paragraphs.slice(clampedPairIdx * 2, clampedPairIdx * 2 + 2);

  const selectPair = (nextIdx: number) => {
    const clean = Math.max(0, Math.min(totalPairs - 1, nextIdx));
    setActivePairIdx(clean);
    setShowAllParagraphs(false);
    try {
      window.localStorage.setItem(`ids_lab_p1_pair_v1:${studentScopeKey}`, String(clean));
    } catch {
      // Ignore storage quota errors cleanly
    }
  };
  const checkedCount = material.paragraphs.filter((p) =>
    checkedIds.includes(p.id)
  ).length;
  const allParagraphsChecked = checkedCount === totalParagraphs;

  const quickCheck = material.quickCheckQuestion;
  const isQuickCheckCorrect = quickCheck
    ? quickCheckSelected === quickCheck.correctIndex
    : true;

  const canSubmit = allParagraphsChecked && isQuickCheckCorrect;
  const progressPct = Math.round((checkedCount / Math.max(1, totalParagraphs)) * 100);

  const handleConfirmSubmit = () => {
    if (!canSubmit) return;
    const summaryParts = [
      `Bacaan selesai (${checkedCount}/${totalParagraphs} paragraf dipahami)`,
    ];
    if (quickCheck) {
      summaryParts.push('Cek kilat pemahaman: Benar');
    }
    if (typingTarget.trim()) {
      summaryParts.push(`Target ketik personal: ${typingTarget.trim()}`);
    }
    onSubmitComplete(summaryParts.join(' · '));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reading-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Modal Header */}
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-[#1E1F20]/95 backdrop-blur-md px-6 py-5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="reading-modal-title"
                className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug"
              >
                {material.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                {material.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ModalVisualScaleControls />
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup bahan bacaan"
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-6">
          {/* Visual Ilustrasi Informatika & Ekosistem Komputer */}
          <figure className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-gradient-to-br from-slate-50 via-sky-50/40 to-amber-50/40 dark:from-[#131314] dark:via-[#151E2E] dark:to-[#1E1A14] p-4 sm:p-5 space-y-3">
            <svg
              viewBox="0 0 720 210"
              className="w-full h-auto"
              role="img"
              aria-label="Ilustrasi siklus Input Proses Output komputer dan 4 pilar mindset informatika"
            >
              {/* Left Block: Siklus Komputer Input -> Proses -> Output */}
              <rect
                x="12"
                y="12"
                width="410"
                height="186"
                rx="14"
                className="fill-white/90 dark:fill-[#1E1F20]/90 stroke-slate-200 dark:stroke-white/10"
                strokeWidth="1.5"
              />
              <text
                x="28"
                y="36"
                className="fill-[#0F2942] dark:fill-[#E5B94C]"
                fontSize="11"
                fontWeight="700"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                ARSITEKTUR KERJA KOMPUTER
              </text>

              {/* Node 1: Input */}
              <rect
                x="28"
                y="56"
                width="104"
                height="118"
                rx="12"
                className="fill-sky-50 dark:fill-sky-950/40 stroke-sky-300 dark:stroke-sky-500/40"
                strokeWidth="1.5"
              />
              <rect
                x="58"
                y="74"
                width="44"
                height="28"
                rx="6"
                className="fill-sky-500/20 stroke-sky-600 dark:stroke-sky-400"
                strokeWidth="1.5"
              />
              <line x1="65" y1="84" x2="95" y2="84" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
              <line x1="68" y1="92" x2="92" y2="92" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
              <text
                x="80"
                y="124"
                textAnchor="middle"
                className="fill-[#0F172A] dark:fill-white"
                fontSize="12"
                fontWeight="700"
              >
                1. INPUT
              </text>
              <text
                x="80"
                y="142"
                textAnchor="middle"
                className="fill-slate-500 dark:fill-neutral-400"
                fontSize="9.5"
              >
                Keyboard · Mouse
              </text>
              <text
                x="80"
                y="156"
                textAnchor="middle"
                className="fill-slate-500 dark:fill-neutral-400"
                fontSize="9.5"
              >
                Mikrofon · Kamera
              </text>

              {/* Arrow 1 -> 2 */}
              <path
                d="M 138 115 L 158 115"
                className="stroke-amber-500"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M 153 110 L 160 115 L 153 120"
                className="stroke-amber-500 fill-none"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Node 2: Proses */}
              <rect
                x="164"
                y="56"
                width="104"
                height="118"
                rx="12"
                className="fill-amber-50 dark:fill-amber-950/35 stroke-amber-300 dark:stroke-amber-500/40"
                strokeWidth="1.5"
              />
              <rect
                x="198"
                y="70"
                width="36"
                height="36"
                rx="8"
                className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400"
                strokeWidth="1.5"
              />
              <circle cx="216" cy="88" r="7" className="fill-amber-500" />
              <text
                x="216"
                y="124"
                textAnchor="middle"
                className="fill-[#0F172A] dark:fill-white"
                fontSize="12"
                fontWeight="700"
              >
                2. PROSES
              </text>
              <text
                x="216"
                y="142"
                textAnchor="middle"
                className="fill-slate-500 dark:fill-neutral-400"
                fontSize="9.5"
              >
                CPU · RAM
              </text>
              <text
                x="216"
                y="156"
                textAnchor="middle"
                className="fill-slate-500 dark:fill-neutral-400"
                fontSize="9.5"
              >
                Olah Instruksi
              </text>

              {/* Arrow 2 -> 3 */}
              <path
                d="M 274 115 L 294 115"
                className="stroke-emerald-500"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M 289 110 L 296 115 L 289 120"
                className="stroke-emerald-500 fill-none"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Node 3: Output */}
              <rect
                x="300"
                y="56"
                width="106"
                height="118"
                rx="12"
                className="fill-emerald-50 dark:fill-emerald-950/35 stroke-emerald-300 dark:stroke-emerald-500/40"
                strokeWidth="1.5"
              />
              <rect
                x="333"
                y="71"
                width="40"
                height="28"
                rx="5"
                className="fill-emerald-500/20 stroke-emerald-600 dark:stroke-emerald-400"
                strokeWidth="1.5"
              />
              <line x1="345" y1="104" x2="361" y2="104" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" />
              <text
                x="353"
                y="124"
                textAnchor="middle"
                className="fill-[#0F172A] dark:fill-white"
                fontSize="12"
                fontWeight="700"
              >
                3. OUTPUT
              </text>
              <text
                x="353"
                y="142"
                textAnchor="middle"
                className="fill-slate-500 dark:fill-neutral-400"
                fontSize="9.5"
              >
                Layar · Printer
              </text>
              <text
                x="353"
                y="156"
                textAnchor="middle"
                className="fill-slate-500 dark:fill-neutral-400"
                fontSize="9.5"
              >
                SSD · Cloud Drive
              </text>

              {/* Right Block: 4 Pilar Mindset Informatika */}
              <rect
                x="436"
                y="12"
                width="272"
                height="186"
                rx="14"
                className="fill-white/90 dark:fill-[#1E1F20]/90 stroke-slate-200 dark:stroke-white/10"
                strokeWidth="1.5"
              />
              <text
                x="452"
                y="36"
                className="fill-[#B91C1C] dark:fill-[#E5B94C]"
                fontSize="11"
                fontWeight="700"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                4 PILAR MINDSET INFORMATIKA
              </text>

              <rect x="452" y="52" width="114" height="60" rx="10" className="fill-slate-50 dark:fill-[#131314] stroke-slate-200 dark:stroke-white/10" strokeWidth="1.2" />
              <text x="509" y="77" textAnchor="middle" className="fill-[#0F172A] dark:fill-white" fontSize="11" fontWeight="700">Dekomposisi</text>
              <text x="509" y="95" textAnchor="middle" className="fill-slate-500 dark:fill-neutral-400" fontSize="9">Pecah masalah</text>

              <rect x="578" y="52" width="114" height="60" rx="10" className="fill-slate-50 dark:fill-[#131314] stroke-slate-200 dark:stroke-white/10" strokeWidth="1.2" />
              <text x="635" y="77" textAnchor="middle" className="fill-[#0F172A] dark:fill-white" fontSize="11" fontWeight="700">Kenali Pola</text>
              <text x="635" y="95" textAnchor="middle" className="fill-slate-500 dark:fill-neutral-400" fontSize="9">Cari kesamaan</text>

              <rect x="452" y="124" width="114" height="60" rx="10" className="fill-slate-50 dark:fill-[#131314] stroke-slate-200 dark:stroke-white/10" strokeWidth="1.2" />
              <text x="509" y="149" textAnchor="middle" className="fill-[#0F172A] dark:fill-white" fontSize="11" fontWeight="700">Abstraksi</text>
              <text x="509" y="167" textAnchor="middle" className="fill-slate-500 dark:fill-neutral-400" fontSize="9">Fokus inti penting</text>

              <rect x="578" y="124" width="114" height="60" rx="10" className="fill-slate-50 dark:fill-[#131314] stroke-slate-200 dark:stroke-white/10" strokeWidth="1.2" />
              <text x="635" y="149" textAnchor="middle" className="fill-[#0F172A] dark:fill-white" fontSize="11" fontWeight="700">Algoritma</text>
              <text x="635" y="167" textAnchor="middle" className="fill-slate-500 dark:fill-neutral-400" fontSize="9">Langkah terurut</text>
            </svg>
            <figcaption className="text-[11px] font-medium text-slate-500 dark:text-neutral-400 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C] shrink-0" />
              <span>{material.visualCaption}</span>
            </figcaption>
          </figure>

          {/* Progress Bacaan Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-600 dark:text-neutral-300">
                Progres Centang Paragraf ({checkedCount} / {totalParagraphs})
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
          </div>

          {/* Interactive Reading Paragraphs with Checkboxes & Per-Paragraph Visuals (4 Pairs + Expand All) */}
          {showFoundationHelp && (
            <L0P1ConceptEnrichment onOpenBeginnerIntro={onOpenBeginnerIntro} />
          )}

          {totalParagraphs > 2 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                {Array.from({ length: totalPairs }).map((_, pIdx) => {
                  const pairItems = material.paragraphs.slice(pIdx * 2, pIdx * 2 + 2);
                  const pairDone = pairItems.every((p) => checkedIds.includes(p.id));
                  const isCurrent = !showAllParagraphs && clampedPairIdx === pIdx;
                  return (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => selectPair(pIdx)}
                      className={`h-8 px-3 rounded-lg font-semibold border cursor-pointer transition-colors ${
                        isCurrent
                          ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                          : pairDone
                            ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-300/70'
                            : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                      }`}
                    >
                      Bagian {pIdx + 1} dari {totalPairs} {pairDone ? '✓' : ''}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setShowAllParagraphs((s) => !s)}
                className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-[11px] font-semibold text-slate-700 dark:text-neutral-200 cursor-pointer"
              >
                {showAllParagraphs
                  ? `Tampilkan Per Bagian (2 dari ${totalParagraphs})`
                  : `Tampilkan Semua (${totalParagraphs}) Sekaligus`}
              </button>
            </div>
          )}

          <div className="space-y-3">
            {visibleParagraphs.map((para) => {
              const isChecked = checkedIds.includes(para.id);
              return (
                <button
                  key={para.id}
                  type="button"
                  onClick={() => onToggleParagraph(para.id)}
                  aria-pressed={isChecked}
                  className={`w-full text-left rounded-xl border p-4 sm:p-5 transition-all cursor-pointer space-y-3 ${
                    isChecked
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-300/80 dark:border-emerald-500/35'
                      : 'bg-slate-50/80 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.07] hover:border-[#C81E1E]/40 dark:hover:border-[#E5B94C]/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-bold text-[#1E293B] dark:text-white leading-snug">
                      {para.heading}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 transition-colors ${
                        isChecked
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white dark:bg-[#1E1F20] text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-white/15'
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                          isChecked
                            ? 'bg-white/20 border-white/60'
                            : 'border-slate-300 dark:border-white/25'
                        }`}
                      >
                        {isChecked && <Check className="w-2.5 h-2.5" />}
                      </span>
                      <span>{isChecked ? 'Sudah Dibaca' : 'Tandai Dibaca'}</span>
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <ReadingParagraphIllustration kind={para.visualKind} />
                    <div className="space-y-2.5 min-w-0 flex-1">
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-300 leading-relaxed">
                        {para.body}
                      </p>

                      {para.keyTakeaway && (
                        <p className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/80 dark:bg-[#1E1F20] border border-slate-200/70 dark:border-white/[0.07] text-[11px] font-mono text-[#B45309] dark:text-[#E5B94C]">
                          <Sparkles className="w-3 h-3 shrink-0" />
                          <span>{para.keyTakeaway}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {!showAllParagraphs && totalPairs > 1 && (
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={clampedPairIdx === 0}
                onClick={() => selectPair(clampedPairIdx - 1)}
                className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-700 dark:text-neutral-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                ← Bagian Sebelumnya
              </button>
              <span className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
                Bagian {clampedPairIdx + 1} dari {totalPairs}
              </span>
              <button
                type="button"
                disabled={clampedPairIdx >= totalPairs - 1}
                onClick={() => selectPair(clampedPairIdx + 1)}
                className="h-9 px-3.5 rounded-xl bg-slate-900 dark:bg-white/[0.14] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                Bagian Berikutnya →
              </button>
            </div>
          )}

          {/* Bonus Comprehension Check (1-click Quick Check) */}
          {quickCheck && (
            <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#131314] p-4 sm:p-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
                Cek Kilat Pemahaman (1 Pertanyaan)
              </p>
              <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
                {quickCheck.question}
              </p>
              <div className="grid grid-cols-1 gap-2">
                {quickCheck.options.map((opt, idx) => {
                  const selected = quickCheckSelected === idx;
                  const isCorrectOpt = idx === quickCheck.correctIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onSelectQuickCheck(idx)}
                      className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        selected
                          ? isCorrectOpt
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-500/50 text-emerald-800 dark:text-emerald-300'
                            : 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-500/50 text-[#B91C1C] dark:text-[#FCA5A5]'
                          : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-200 hover:border-slate-300 dark:hover:border-white/25'
                      }`}
                    >
                      <span>{opt}</span>
                      {selected && isCorrectOpt && (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>
              {quickCheckSelected !== null && !isQuickCheckCorrect && (
                <p className="text-[11px] font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
                  Belum tepat — cek kembali Paragraf 3 tentang siklus Input → Proses → Output.
                </p>
              )}
            </div>
          )}

          {/* Optional Personal Typing Goal Reflection */}
          {material.reflectionPrompt && (
            <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#131314] p-4 space-y-2.5">
              <label
                htmlFor="reading-typing-target"
                className="block text-xs font-semibold text-slate-600 dark:text-neutral-300"
              >
                {material.reflectionPrompt}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {TYPING_TARGET_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChangeTypingTarget(preset)}
                    className={`h-8 px-3 rounded-lg text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                      typingTarget.trim() === preset
                        ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                        : 'bg-slate-50 dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
                <input
                  id="reading-typing-target"
                  type="text"
                  value={typingTarget}
                  onChange={(e) => onChangeTypingTarget(e.target.value)}
                  placeholder="Atau ketik target (mis: 35 WPM)..."
                  className="h-8 flex-1 min-w-[160px] px-3 rounded-lg bg-slate-50 dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              {canSubmit
                ? 'Semua paragraf sudah dibaca & cek pemahaman benar. Klik Tugas Selesai & Kirim!'
                : `Centang seluruh ${totalParagraphs} paragraf dan pilih jawaban Cek Kilat yang benar untuk menyelesaikan tugas.`}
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
                onClick={handleConfirmSubmit}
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
