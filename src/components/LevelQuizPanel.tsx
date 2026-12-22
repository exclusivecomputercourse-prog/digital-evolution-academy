import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  HelpCircle,
  Lock,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  CURRENT_QUIZ_BANK_VERSION,
  LEVEL_QUIZZES,
  QUIZ_MAX_BONUS_POINTS,
  QUIZ_PASSING_SCORE,
  computeQuizBonusPoints,
} from '../data/quizData';
import { LevelQuizResult } from '../types/lms';
import { resolveQuizHistory } from '../utils/quizHistory';

interface LevelQuizPanelProps {
  level: number;
  levelTitle: string;
  isLocked: boolean;
  lockMessage: string;
  savedResult?: LevelQuizResult;
  onCompleteQuiz: (result: LevelQuizResult) => void;
  onBackToTasks?: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function buildAttemptOptionPermutations(count: number): number[][] {
  return Array.from({ length: count }, () => {
    const arr = [0, 1, 2, 3];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  });
}

export const LevelQuizPanel: React.FC<LevelQuizPanelProps> = ({
  level,
  levelTitle,
  isLocked,
  lockMessage,
  savedResult,
  onCompleteQuiz,
  onBackToTasks,
}) => {
  const questions = useMemo(() => LEVEL_QUIZZES[level] ?? [], [level]);

  const [mode, setMode] = useState<'intro' | 'active' | 'result'>(() =>
    savedResult ? 'result' : 'intro'
  );
  const [currentPos, setCurrentPos] = useState<number>(0);
  const [activeIndices, setActiveIndices] = useState<number[]>(() =>
    questions.map((_, i) => i)
  );
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>(() =>
    Array(questions.length).fill(null)
  );
  const [optionOrders, setOptionOrders] = useState<number[][]>(() =>
    resolveQuizHistory(level, questions, savedResult).restoredOptionOrders
  );
  const [quizError, setQuizError] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<LevelQuizResult | undefined>(
    savedResult
  );
  const [showReview, setShowReview] = useState<boolean>(false);
  const [reviewAttemptMode, setReviewAttemptMode] = useState<'best' | 'latest'>('latest');

  // Sync cleanly when user switches viewed level
  useEffect(() => {
    const resolved = resolveQuizHistory(level, questions, savedResult);
    setMode(savedResult ? 'result' : 'intro');
    setCurrentPos(0);
    setActiveIndices(questions.map((_, i) => i));
    setSelectedAnswers(Array(questions.length).fill(null));
    setOptionOrders(resolved.restoredOptionOrders);
    setQuizError(null);
    setLatestResult(savedResult);
    setShowReview(false);
    setReviewAttemptMode('latest');
  }, [level, questions, savedResult]);

  if (questions.length === 0) return null;

  const currentIdx = activeIndices[currentPos] ?? activeIndices[0] ?? 0;
  const activeAnsweredCount = activeIndices.filter(
    (qIdx) => selectedAnswers[qIdx] !== null
  ).length;
  const activeQuestion = questions[currentIdx] ?? questions[0];
  const firstUnansweredPos = activeIndices.findIndex(
    (qIdx) => selectedAnswers[qIdx] === null
  );
  const maxUnlockedPos =
    firstUnansweredPos === -1 ? activeIndices.length - 1 : firstUnansweredPos;
  const isCurrentAnswered = selectedAnswers[currentIdx] !== null;
  const isRetryWrongMode = activeIndices.length < questions.length;

  const handleStartQuiz = () => {
    if (isLocked) return;
    setSelectedAnswers(Array(questions.length).fill(null));
    setOptionOrders(buildAttemptOptionPermutations(questions.length));
    setActiveIndices(questions.map((_, i) => i));
    setCurrentPos(0);
    setQuizError(null);
    setShowReview(false);
    setMode('active');
  };

  const handleRetryWrongOnly = () => {
    if (isLocked || !displayResult) return;
    const historyCheck = resolveQuizHistory(
      level,
      questions,
      displayResult,
      reviewAttemptMode
    );
    if (historyCheck.isLegacyOfficialOnly) {
      handleStartQuiz();
      return;
    }
    const wrongIdxs = historyCheck.wrongQuestionIndices;
    if (wrongIdxs.length === 0) return;

    const seededAnswers = questions.map((q, idx) =>
      historyCheck.resolvedAnswers[idx] === q.correctIndex
        ? q.correctIndex
        : null
    );
    setSelectedAnswers(seededAnswers);
    setOptionOrders(buildAttemptOptionPermutations(questions.length));
    setActiveIndices(wrongIdxs);
    setCurrentPos(0);
    setQuizError(null);
    setShowReview(false);
    setMode('active');
  };

  const handleSelectOption = (optionIndex: number) => {
    setQuizError(null);
    setSelectedAnswers((prev) => {
      const next = [...prev];
      next[currentIdx] = optionIndex;
      return next;
    });
  };

  const handleFinishQuiz = () => {
    const missingPos = activeIndices.findIndex(
      (qIdx) => selectedAnswers[qIdx] === null
    );
    if (missingPos !== -1) {
      setCurrentPos(missingPos);
      setQuizError(
        `Masih ada soal yang belum dijawab (Soal ${activeIndices[missingPos] + 1}). Lengkapi seluruh soal aktif terlebih dahulu.`
      );
      return;
    }

    const numericAnswers = selectedAnswers.map((a) => a ?? 0);
    let correctCount = 0;
    const selectedByQuestionId: Record<string, number> = {};
    const optionOrderByQuestionId: Record<string, number[]> = {};
    const questionIds: string[] = [];

    questions.forEach((q, idx) => {
      questionIds.push(q.id);
      selectedByQuestionId[q.id] = numericAnswers[idx];
      optionOrderByQuestionId[q.id] = optionOrders[idx] ?? [0, 1, 2, 3];
      if (numericAnswers[idx] === q.correctIndex) {
        correctCount += 1;
      }
    });

    const score = Math.round((correctCount / questions.length) * 100);
    const bonusPointsAwarded = computeQuizBonusPoints(score);
    const completedAt = new Date().toISOString();

    const result: LevelQuizResult = {
      level,
      correctCount,
      totalQuestions: questions.length,
      score,
      bonusPointsAwarded,
      answers: numericAnswers,
      completedAt,
      bankVersion: CURRENT_QUIZ_BANK_VERSION,
      questionIds,
      selectedByQuestionId,
      optionOrderByQuestionId,
      latestAttempt: {
        correctCount,
        totalQuestions: questions.length,
        score,
        completedAt,
        bankVersion: CURRENT_QUIZ_BANK_VERSION,
        questionIds,
        answers: numericAnswers,
        selectedByQuestionId,
        optionOrderByQuestionId,
      },
    };

    setLatestResult(result);
    setMode('result');
    setShowReview(false);
    setReviewAttemptMode('latest');
    onCompleteQuiz(result);
  };

  const displayResult = savedResult && latestResult
    ? savedResult.completedAt >= latestResult.completedAt ||
      (savedResult.latestAttempt?.completedAt ?? '') >= latestResult.completedAt
      ? savedResult
      : latestResult
    : savedResult ?? latestResult;
  const resolvedHistory = useMemo(
    () =>
      resolveQuizHistory(level, questions, displayResult, reviewAttemptMode),
    [level, questions, displayResult, reviewAttemptMode]
  );
  const wrongQuestionIndices = resolvedHistory.wrongQuestionIndices;
  const displayOfficialScore = resolvedHistory.officialScore;
  const evalBadge =
    displayResult && displayOfficialScore >= 85
      ? {
          label: 'Sangat Paham Materi',
          cls: 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30',
        }
      : displayResult && displayOfficialScore >= QUIZ_PASSING_SCORE
        ? {
            label: 'Paham · Lulus Evaluasi',
            cls: 'bg-amber-50 dark:bg-amber-950/35 text-[#B45309] dark:text-[#E5B94C] border-amber-200/80 dark:border-[#E5B94C]/30',
          }
        : {
            label: 'Perlu Review Tugas',
            cls: 'bg-red-50 dark:bg-red-950/35 text-[#B91C1C] dark:text-[#FCA5A5] border-red-200/80 dark:border-red-500/25',
          };

  return (
    <div
      id={`level-quiz-L${level}`}
      className={`rounded-2xl border p-5 sm:p-6 space-y-5 transition-colors ${
        isLocked
          ? 'bg-slate-100/75 dark:bg-[#131314]/50 border-slate-200/80 dark:border-white/[0.06] opacity-85'
          : 'bg-white dark:bg-[#1E1F20] border-slate-200/90 dark:border-white/[0.1] shadow-2xs'
      }`}
    >
      {/* Quiz Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg font-semibold bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.15] text-[#B91C1C] dark:text-[#E5B94C]">
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>Kuis Evaluasi Akhir Level {level}</span>
            </span>
            <span className="font-mono text-[11px] text-slate-500 dark:text-neutral-400">
              {questions.length} Soal Pilihan Ganda (A–D) · Maks. +{QUIZ_MAX_BONUS_POINTS} Poin Tambahan
            </span>
          </div>
          <h4 className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white">
            Uji Pemahaman Materi: {levelTitle}
          </h4>
          <p className="text-xs text-slate-500 dark:text-neutral-400">
            Soal diambil langsung dari tugas praktik yang sudah dikerjakan untuk memastikan pemahaman materi &amp; menambah poin evaluasi level.
          </p>
        </div>

        {isLocked ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-200/80 dark:bg-white/[0.07] text-slate-500 dark:text-neutral-400 shrink-0 self-start">
            <Lock className="w-3.5 h-3.5" />
            <span>Terkunci</span>
          </span>
        ) : mode === 'intro' ? (
          <button
            type="button"
            onClick={handleStartQuiz}
            className="h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            <Sparkles className="w-4 h-4" />
            <span>Mulai Kuis ({questions.length} Soal)</span>
          </button>
        ) : null}
      </div>

      {/* Body States */}
      {isLocked ? (
        <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.06]">
          <p className="text-xs text-slate-500 dark:text-neutral-400 flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <span>{lockMessage}</span>
          </p>
        </div>
      ) : mode === 'intro' ? (
        <div className="pt-3 border-t border-slate-100 dark:border-white/[0.07] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] px-4 py-3">
            <p className="text-slate-400 dark:text-neutral-500">Jumlah Soal</p>
            <p className="mt-0.5 font-mono font-bold text-sm text-[#1E293B] dark:text-white">
              {questions.length} Pilihan Ganda
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] px-4 py-3">
            <p className="text-slate-400 dark:text-neutral-500">Tambahan Poin</p>
            <p className="mt-0.5 font-mono font-bold text-sm text-[#C81E1E] dark:text-[#E5B94C]">
              Hingga +{QUIZ_MAX_BONUS_POINTS} Poin Level
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] px-4 py-3">
            <p className="text-slate-400 dark:text-neutral-500">Penilaian Langsung</p>
            <p className="mt-0.5 font-semibold text-sm text-emerald-700 dark:text-emerald-400">
              Skor &amp; Pembahasan Instan
            </p>
          </div>
        </div>
      ) : mode === 'active' ? (
        <div className="pt-4 border-t border-slate-100 dark:border-white/[0.07] space-y-5">
          {/* Question Stepper Pills (berurutan, hanya soal aktif/salah saat remedial) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-semibold tabular-nums text-[#1E293B] dark:text-white">
                {isRetryWrongMode
                  ? `Perbaikan Soal Salah · Langkah ${currentPos + 1} dari ${activeIndices.length} (Soal No. ${currentIdx + 1})`
                  : `Soal ${currentPos + 1} dari ${questions.length}`}
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-neutral-400">
                Terjawab: {activeAnsweredCount}/{activeIndices.length}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {activeIndices.map((qIdx, pos) => {
                const q = questions[qIdx];
                const isCurrent = pos === currentPos;
                const isAnswered = selectedAnswers[qIdx] !== null;
                const isPillLocked = pos > maxUnlockedPos;
                return (
                  <button
                    key={q.id}
                    type="button"
                    disabled={isPillLocked}
                    title={
                      isPillLocked
                        ? 'Jawab soal sebelumnya terlebih dahulu'
                        : `Buka Soal ${qIdx + 1}`
                    }
                    onClick={() => {
                      if (isPillLocked) return;
                      setCurrentPos(pos);
                      setQuizError(null);
                    }}
                    className={`w-8 h-8 rounded-lg text-xs font-mono font-semibold transition-colors border inline-flex items-center justify-center ${
                      isPillLocked
                        ? 'bg-slate-100 dark:bg-[#131314]/60 text-slate-300 dark:text-neutral-600 border-slate-200/50 dark:border-white/[0.04] cursor-not-allowed'
                        : isCurrent
                          ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C] cursor-pointer'
                          : isAnswered
                            ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30 cursor-pointer'
                            : 'bg-slate-50 dark:bg-[#131314] text-slate-500 dark:text-neutral-400 border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 cursor-pointer'
                    }`}
                  >
                    {qIdx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Question Card */}
          <div className="rounded-2xl bg-slate-50/90 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.07] p-5 space-y-4">
            <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-neutral-400">
              <HelpCircle className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
              <span>Referensi: {activeQuestion.relatedTask}</span>
            </div>

            <p className="text-sm sm:text-base font-semibold text-[#1E293B] dark:text-white leading-relaxed">
              {currentIdx + 1}. {activeQuestion.question}
            </p>

            {/* 4 Multiple Choice Options (A, B, C, D — urutan per percobaan tetap konsisten) */}
            <div className="space-y-2.5" role="radiogroup" aria-label={`Pilihan soal ${currentIdx + 1}`}>
              {(optionOrders[currentIdx] ?? [0, 1, 2, 3]).map((origOptIdx, displayPos) => {
                const optText = activeQuestion.options[origOptIdx];
                const isSelected = selectedAnswers[currentIdx] === origOptIdx;
                return (
                  <button
                    key={origOptIdx}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectOption(origOptIdx)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm flex items-start gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.16] border-[#C81E1E] dark:border-[#E5B94C] text-[#1E293B] dark:text-white font-semibold'
                        : 'bg-white dark:bg-[#1E1F20] border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-neutral-200 hover:border-slate-300 dark:hover:border-white/20'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 border ${
                        isSelected
                          ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                          : 'bg-slate-100 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                      }`}
                    >
                      {OPTION_LETTERS[displayPos]}
                    </span>
                    <span className="leading-snug pt-0.5">{optText}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {quizError && (
            <p role="alert" className="text-xs font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
              {quizError}
            </p>
          )}

          {/* Navigation Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentPos === 0}
              onClick={() => setCurrentPos((p) => Math.max(0, p - 1))}
              className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#131314] text-xs font-semibold text-[#1E293B] dark:text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {!isCurrentAnswered && (
                <span className="text-[11px] text-slate-500 dark:text-neutral-400">
                  Pilih jawaban A–D untuk lanjut
                </span>
              )}

              {currentPos < activeIndices.length - 1 ? (
                <button
                  type="button"
                  disabled={!isCurrentAnswered}
                  onClick={() => {
                    if (!isCurrentAnswered) {
                      setQuizError(
                        `Jawab Soal ${currentIdx + 1} terlebih dahulu sebelum lanjut.`
                      );
                      return;
                    }
                    setQuizError(null);
                    setCurrentPos((p) =>
                      Math.min(activeIndices.length - 1, p + 1)
                    );
                  }}
                  className="h-10 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white/[0.14] dark:hover:bg-white/[0.22] disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/[0.06] dark:disabled:text-neutral-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  <span>Berikutnya</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={
                    !isCurrentAnswered ||
                    activeAnsweredCount < activeIndices.length
                  }
                  onClick={handleFinishQuiz}
                  className="h-10 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/[0.06] dark:disabled:text-neutral-500 text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Selesai &amp; Lihat Skor</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Instant Score & Review Result View */
        displayResult && (
          <div className="pt-4 border-t border-slate-100 dark:border-white/[0.07] space-y-5">
            <div className="rounded-2xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#C81E1E]/[0.1] dark:bg-[#E5B94C]/20 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-neutral-400">
                      Hasil Kuis Evaluasi Level {level}
                    </p>
                    <p className="text-sm font-bold text-[#1E293B] dark:text-white">
                      {resolvedHistory.officialCorrectCount !== null
                        ? `Resmi: ${resolvedHistory.officialCorrectCount} dari ${resolvedHistory.officialTotalQuestions} jawaban benar (${displayOfficialScore}%)`
                        : `Skor Resmi: ${displayOfficialScore}% (detail hitungan versi lama tidak tersedia)`}
                    </p>
                  </div>
                </div>

                <span
                  className={`self-start sm:self-auto px-3 py-1 rounded-xl text-xs font-semibold border ${evalBadge.cls}`}
                >
                  {evalBadge.label}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5">
                  <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                    Skor Resmi Level
                  </p>
                  <p className="mt-0.5 text-2xl font-bold font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
                    {displayOfficialScore}%
                  </p>
                  {displayResult.latestAttempt && (
                    <p className="mt-1 text-[10px] font-mono text-slate-500 dark:text-neutral-400">
                      Latihan terbaru: {displayResult.latestAttempt.score}% (
                      {displayResult.latestAttempt.correctCount}/
                      {displayResult.totalQuestions})
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5">
                  <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                    Tambahan Poin Level
                  </p>
                  <p className="mt-0.5 text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    +{displayResult.bonusPointsAwarded}{' '}
                    <span className="text-xs font-medium text-slate-400">
                      / +{QUIZ_MAX_BONUS_POINTS} poin
                    </span>
                  </p>
                </div>

                <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5">
                  <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                    {resolvedHistory.hasCrossVersionPractice
                      ? 'Benar (Latihan Terpilih)'
                      : 'Jawaban Benar'}
                  </p>
                  <p className="mt-0.5 text-2xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                    {resolvedHistory.activeAttemptCorrectCount} /{' '}
                    {displayResult.totalQuestions}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  {onBackToTasks && (
                    <button
                      type="button"
                      onClick={onBackToTasks}
                      className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-[#1E293B] dark:text-neutral-200 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Kembali ke Tugas Level {level}</span>
                    </button>
                  )}

                  {!resolvedHistory.isLegacyOfficialOnly && (
                    <button
                      type="button"
                      onClick={() => setShowReview((r) => !r)}
                      className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-[#1E293B] dark:text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>
                        {showReview
                          ? 'Sembunyikan Pembahasan'
                          : `Lihat Pembahasan (${questions.length} Soal)`}
                      </span>
                    </button>
                  )}
                </div>

                {resolvedHistory.isLegacyOfficialOnly ? (
                  <button
                    type="button"
                    onClick={handleStartQuiz}
                    className="h-9 px-3.5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Kerjakan Latihan Versi Terbaru</span>
                  </button>
                ) : wrongQuestionIndices.length > 0 ? (
                  <button
                    type="button"
                    onClick={handleRetryWrongOnly}
                    className="h-9 px-3.5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>
                      Kerjakan Ulang Soal Salah ({wrongQuestionIndices.length}{' '}
                      Soal)
                    </span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Semua {questions.length} Soal Versi Ini Benar</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleStartQuiz}
                      className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-[11px] font-semibold text-slate-600 dark:text-neutral-300 cursor-pointer"
                    >
                      Latihan Ulang
                    </button>
                  </div>
                )}
              </div>

              {(resolvedHistory.isLegacyOfficialOnly ||
                resolvedHistory.hasCrossVersionPractice) && (
                <p className="text-[11px] rounded-lg bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-[#E5B94C]/30 px-3 py-2 text-amber-900 dark:text-[#FCD34D]">
                  Nilai resmi Anda ({displayOfficialScore}%) dari riwayat sebelumnya tetap dipertahankan.{' '}
                  {resolvedHistory.isLegacyOfficialOnly
                    ? 'Kerjakan kuis versi terbaru untuk berlatih & melihat pembahasan bank soal terkini.'
                    : 'Pembahasan & remedial di bawah mengacu khusus ke percobaan bank soal versi terbaru.'}
                </p>
              )}

              {!resolvedHistory.isLegacyOfficialOnly &&
                displayResult.bestByVersion?.[CURRENT_QUIZ_BANK_VERSION] &&
                displayResult.latestAttempt?.bankVersion ===
                  CURRENT_QUIZ_BANK_VERSION &&
                displayResult.bestByVersion[CURRENT_QUIZ_BANK_VERSION].score !==
                  displayResult.latestAttempt.score && (
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="text-slate-500 dark:text-neutral-400">
                      Mode Pembahasan &amp; Remedial:
                    </span>
                    {(['latest', 'best'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setReviewAttemptMode(m)}
                        className={`px-2.5 py-1 rounded-md font-semibold border cursor-pointer ${
                          reviewAttemptMode === m
                            ? 'bg-slate-800 dark:bg-white text-white dark:text-[#131314] border-transparent'
                            : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300'
                        }`}
                      >
                        {m === 'latest'
                          ? `Percobaan Terakhir (${displayResult.latestAttempt?.score}%)`
                          : `Terbaik v2 (${displayResult.bestByVersion?.[CURRENT_QUIZ_BANK_VERSION]?.score}%)`}
                      </button>
                    ))}
                  </div>
                )}
            </div>

            {showReview && !resolvedHistory.isLegacyOfficialOnly && (
              <div className="space-y-3">
                {questions.map((q, idx) => {
                  const chosenIdx = resolvedHistory.resolvedAnswers[idx];
                  const isCorrect = chosenIdx === q.correctIndex;
                  const orderForQ =
                    resolvedHistory.restoredOptionOrders[idx] ?? [0, 1, 2, 3];
                  const hasExactOrder =
                    resolvedHistory.hasExactSavedOrderForQuestion[idx];
                  const chosenDisplayPos = orderForQ.indexOf(chosenIdx ?? -1);
                  const correctDisplayPos = orderForQ.indexOf(q.correctIndex);
                  const chosenPrefix =
                    hasExactOrder && chosenDisplayPos >= 0
                      ? `${OPTION_LETTERS[chosenDisplayPos]}. `
                      : '';
                  const correctPrefix =
                    hasExactOrder && correctDisplayPos >= 0
                      ? `${OPTION_LETTERS[correctDisplayPos]}. `
                      : '';
                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl border p-4 space-y-2 text-xs ${
                        isCorrect
                          ? 'bg-emerald-50/50 dark:bg-emerald-950/15 border-emerald-200/80 dark:border-emerald-500/25'
                          : 'bg-red-50/50 dark:bg-red-950/15 border-red-200/80 dark:border-red-500/25'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-[#1E293B] dark:text-white leading-snug">
                          {idx + 1}. {q.question}
                        </p>
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[#C81E1E] dark:text-[#FCA5A5] shrink-0" />
                        )}
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
                        <span className="text-slate-600 dark:text-neutral-300">
                          Jawabanmu:{' '}
                          <strong
                            className={
                              isCorrect
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-[#C81E1E] dark:text-[#FCA5A5]'
                            }
                          >
                            {chosenIdx !== undefined && chosenIdx >= 0
                              ? `${chosenPrefix}${q.options[chosenIdx] ?? ''}`
                              : '-'}
                          </strong>
                        </span>
                        {!isCorrect && (
                          <span className="text-emerald-700 dark:text-emerald-400">
                            Kunci Benar:{' '}
                            <strong>
                              {correctPrefix}
                              {q.options[q.correctIndex]}
                            </strong>
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-relaxed">
                        {q.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
};
