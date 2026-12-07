import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  Award,
  CheckCircle2,
  Clock,
  Gauge,
  GraduationCap,
  Hand,
  Keyboard,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  BASIC_TYPING_LESSONS,
  FINGER_META,
  FingerId,
  KB_HEIGHT,
  KB_WIDTH,
  KEYBOARD_ROWS,
  TYPING_PASSAGES,
  TYPING_SESSION_DURATION_SECONDS,
  computeTypingMetrics,
  getTargetWpmForLevel,
  isTypingScoredLevel,
  resolveKeyForChar,
} from '../data/typingData';
import { TypingPredicate, TypingSessionResult } from '../types/lms';
import { TransparentHandsOverlay } from './TransparentHandsOverlay';

interface TypingWarmupSectionProps {
  studentLevel: number;
  studentName?: string;
  isStudentLinked: boolean;
  onTypingStart?: () => void;
  onSaveSession: (result: TypingSessionResult) => void;
  onProceedToPractice: () => void;
}

type SessionStatus = 'idle' | 'running' | 'finished';
type FinishReason = 'timeout' | 'manual' | null;

const LEFT_HAND_FINGERS: { id: FingerId; label: string; heightClass: string }[] = [
  { id: 'left-pinky', label: 'Kelingking', heightClass: 'h-7' },
  { id: 'left-ring', label: 'Manis', heightClass: 'h-9' },
  { id: 'left-middle', label: 'Tengah', heightClass: 'h-10' },
  { id: 'left-index', label: 'Telunjuk', heightClass: 'h-9' },
  { id: 'thumb', label: 'Jempol', heightClass: 'h-6' },
];

const RIGHT_HAND_FINGERS: { id: FingerId; label: string; heightClass: string }[] = [
  { id: 'thumb', label: 'Jempol', heightClass: 'h-6' },
  { id: 'right-index', label: 'Telunjuk', heightClass: 'h-9' },
  { id: 'right-middle', label: 'Tengah', heightClass: 'h-10' },
  { id: 'right-ring', label: 'Manis', heightClass: 'h-9' },
  { id: 'right-pinky', label: 'Kelingking', heightClass: 'h-7' },
];

function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getPredicateBadgeStyle(predicate: TypingPredicate): string {
  if (predicate === 'Sangat Baik') {
    return 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30';
  }
  if (predicate === 'Baik') {
    return 'bg-amber-50 dark:bg-amber-950/35 text-[#B45309] dark:text-[#E5B94C] border-amber-200/80 dark:border-[#E5B94C]/30';
  }
  return 'bg-red-50 dark:bg-red-950/35 text-[#B91C1C] dark:text-[#FCA5A5] border-red-200/80 dark:border-red-500/25';
}

export const TypingWarmupSection: React.FC<TypingWarmupSectionProps> = ({
  studentLevel,
  studentName,
  isStudentLinked,
  onTypingStart,
  onSaveSession,
  onProceedToPractice,
}) => {
  const isScored = isTypingScoredLevel(studentLevel);

  const basicLessonsForLevel = useMemo(() => {
    const levelLessons = BASIC_TYPING_LESSONS.filter(
      (l) => l.level === studentLevel
    );
    return levelLessons.length > 0
      ? levelLessons
      : BASIC_TYPING_LESSONS.filter((l) => l.level === 1);
  }, [studentLevel]);

  const defaultPassageIndex = useMemo(() => {
    const idx = TYPING_PASSAGES.findIndex((p) => p.minLevel >= studentLevel);
    return idx >= 0 ? idx : 0;
  }, [studentLevel]);

  const [basicLessonIdx, setBasicLessonIdx] = useState<number>(0);
  const [passageIndex, setPassageIndex] = useState<number>(defaultPassageIndex);
  const [typedText, setTypedText] = useState<string>('');
  const [completedCorrectChars, setCompletedCorrectChars] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [drillsCompletedCount, setDrillsCompletedCount] = useState<number>(0);

  const [status, setStatus] = useState<SessionStatus>('idle');
  const [finishReason, setFinishReason] = useState<FinishReason>(null);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(
    TYPING_SESSION_DURATION_SECONDS
  );
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [showHandsOverlay, setShowHandsOverlay] = useState<boolean>(true);
  const [drillNotice, setDrillNotice] = useState<string | null>(null);
  const [keyFlash, setKeyFlash] = useState<{
    keyId: string;
    correct: boolean;
  } | null>(null);
  const [savedSummary, setSavedSummary] = useState<TypingSessionResult | null>(
    null
  );

  const inputRef = useRef<HTMLInputElement | null>(null);
  const startTimeMsRef = useRef<number | null>(null);
  const finishedOnceRef = useRef<boolean>(false);
  const latestMetricsRef = useRef({
    correctChars: 0,
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    elapsedSeconds: 0,
  });

  // Reset cleanly when studentLevel switches (e.g. Level 1–3 Tutor <-> Level 4+ Scored)
  useEffect(() => {
    finishedOnceRef.current = false;
    startTimeMsRef.current = null;
    setStatus('idle');
    setFinishReason(null);
    setSecondsRemaining(TYPING_SESSION_DURATION_SECONDS);
    setBasicLessonIdx(0);
    setPassageIndex(defaultPassageIndex);
    setTypedText('');
    setCompletedCorrectChars(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setDrillsCompletedCount(0);
    setDrillNotice(null);
    setKeyFlash(null);
    setSavedSummary(null);
  }, [studentLevel, defaultPassageIndex]);

  const activeBasicLesson =
    basicLessonsForLevel[basicLessonIdx] ?? basicLessonsForLevel[0];
  const activePassage = TYPING_PASSAGES[passageIndex] ?? TYPING_PASSAGES[0];
  const activePromptText = isScored
    ? activePassage.text
    : activeBasicLesson.text;

  const targetWpm = getTargetWpmForLevel(studentLevel);

  const currentCorrectChars = useMemo(() => {
    let count = 0;
    for (let i = 0; i < typedText.length; i++) {
      if (typedText[i] === activePromptText[i]) {
        count++;
      }
    }
    return count;
  }, [typedText, activePromptText]);

  const totalCorrectChars = completedCorrectChars + currentCorrectChars;
  const elapsedSeconds =
    status === 'idle'
      ? 0
      : Math.max(1, TYPING_SESSION_DURATION_SECONDS - secondsRemaining);

  const liveMetrics = useMemo(
    () =>
      computeTypingMetrics({
        correctChars: totalCorrectChars,
        totalKeystrokes,
        correctKeystrokes,
        elapsedSeconds,
        targetWpm,
      }),
    [totalCorrectChars, totalKeystrokes, correctKeystrokes, elapsedSeconds, targetWpm]
  );

  latestMetricsRef.current = {
    correctChars: totalCorrectChars,
    totalKeystrokes,
    correctKeystrokes,
    elapsedSeconds,
  };

  const finalizeSession = useCallback(
    (reason: Exclude<FinishReason, null>, forcedElapsedSeconds?: number) => {
      if (finishedOnceRef.current) return;
      finishedOnceRef.current = true;

      const snap = latestMetricsRef.current;
      const finalDuration = Math.max(
        1,
        forcedElapsedSeconds ?? snap.elapsedSeconds
      );

      const finalMetrics = computeTypingMetrics({
        correctChars: snap.correctChars,
        totalKeystrokes: snap.totalKeystrokes,
        correctKeystrokes: snap.correctKeystrokes,
        elapsedSeconds: finalDuration,
        targetWpm,
      });

      const result: TypingSessionResult = {
        wpm: finalMetrics.wpm,
        accuracy: finalMetrics.accuracy,
        score: finalMetrics.score,
        predicate: finalMetrics.predicate,
        targetWpm,
        durationSeconds: finalDuration,
        correctChars: snap.correctChars,
        totalKeystrokes: snap.totalKeystrokes,
        completedAt: new Date().toISOString(),
      };

      setFinishReason(reason);
      setStatus('finished');
      setSavedSummary(result);

      // Level 1–3: Tidak ada scoring (tidak menyimpan skor ke rapor / Panel Mentor)
      if (isScored) {
        onSaveSession(result);
      }
    },
    [isScored, onSaveSession, targetWpm]
  );

  // Countdown interval driven by wall-clock delta while running
  useEffect(() => {
    if (status !== 'running') return;

    if (startTimeMsRef.current === null) {
      startTimeMsRef.current = Date.now();
    }

    const timerId = window.setInterval(() => {
      if (startTimeMsRef.current === null) return;
      const elapsed = Math.floor((Date.now() - startTimeMsRef.current) / 1000);
      const nextRemaining = Math.max(0, TYPING_SESSION_DURATION_SECONDS - elapsed);
      setSecondsRemaining(nextRemaining);

      if (nextRemaining <= 0) {
        window.clearInterval(timerId);
        finalizeSession('timeout', TYPING_SESSION_DURATION_SECONDS);
      }
    }, 250);

    return () => window.clearInterval(timerId);
  }, [status, finalizeSession]);

  // Clear flash indicator shortly after key press
  useEffect(() => {
    if (!keyFlash) return;
    const t = window.setTimeout(() => setKeyFlash(null), 160);
    return () => window.clearTimeout(t);
  }, [keyFlash]);

  const handleReset = () => {
    finishedOnceRef.current = false;
    startTimeMsRef.current = null;
    setStatus('idle');
    setFinishReason(null);
    setSecondsRemaining(TYPING_SESSION_DURATION_SECONDS);
    setTypedText('');
    setCompletedCorrectChars(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setDrillsCompletedCount(0);
    setDrillNotice(null);
    setKeyFlash(null);
    setSavedSummary(null);
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  const handleSelectBasicLesson = (idx: number) => {
    if (status === 'finished') return;
    setBasicLessonIdx(idx);
    setTypedText('');
    setDrillNotice(null);
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  const handleCyclePassage = () => {
    if (status !== 'idle') return;
    setPassageIndex((prev) => (prev + 1) % TYPING_PASSAGES.length);
    setTypedText('');
    setDrillNotice(null);
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  const handleTypingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (status === 'finished') return;
    const raw = e.target.value;
    if (!raw) return;

    const ch = raw.slice(-1);

    if (status === 'idle') {
      finishedOnceRef.current = false;
      startTimeMsRef.current = Date.now();
      setStatus('running');
      setDrillNotice(null);
      onTypingStart?.();
    }

    const expectedChar = activePromptText[typedText.length];
    if (expectedChar === undefined) return;

    const isCorrect = ch === expectedChar;
    const keyInfo = resolveKeyForChar(ch) ?? resolveKeyForChar(expectedChar);
    if (keyInfo) {
      setKeyFlash({ keyId: keyInfo.keyId, correct: isCorrect });
    }

    const nextTyped = typedText + ch;
    setTotalKeystrokes((prev) => prev + 1);
    if (isCorrect) {
      setCorrectKeystrokes((prev) => prev + 1);
    }

    if (nextTyped.length >= activePromptText.length) {
      let drillCorrect = 0;
      for (let i = 0; i < activePromptText.length; i++) {
        if (nextTyped[i] === activePromptText[i]) {
          drillCorrect++;
        }
      }
      setCompletedCorrectChars((prev) => prev + drillCorrect);
      setDrillsCompletedCount((prev) => prev + 1);
      setTypedText('');

      if (isScored) {
        setPassageIndex((prev) => (prev + 1) % TYPING_PASSAGES.length);
        setDrillNotice(
          'Kalimat selesai! Lanjut otomatis ke kalimat berikutnya.'
        );
      } else {
        setBasicLessonIdx(
          (prev) => (prev + 1) % basicLessonsForLevel.length
        );
        setDrillNotice(
          'Latihan selesai! Lanjut otomatis ke latihan dasar berikutnya.'
        );
      }
    } else {
      setTypedText(nextTyped);
      if (drillNotice) setDrillNotice(null);
    }
  };

  const handleTypingKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (status === 'finished') return;
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (typedText.length > 0) {
        setTypedText((prev) => prev.slice(0, -1));
      }
    }
  };

  const expectedChar = activePromptText[typedText.length] ?? '';
  const activeKeyInfo = useMemo(
    () => resolveKeyForChar(expectedChar),
    [expectedChar]
  );
  const activeFinger = activeKeyInfo?.finger ?? null;
  const activeFingerMeta = activeFinger ? FINGER_META[activeFinger] : null;
  const shiftFingerId: FingerId | null = activeKeyInfo?.shiftKeyId
    ? activeKeyInfo.shiftKeyId === 'shift-left'
      ? 'left-pinky'
      : 'right-pinky'
    : null;

  const timerProgressPct =
    ((TYPING_SESSION_DURATION_SECONDS - secondsRemaining) /
      TYPING_SESSION_DURATION_SECONDS) *
    100;
  const isLastMinute = secondsRemaining <= 60 && status === 'running';

  const allKeys = useMemo(() => KEYBOARD_ROWS.flat(), []);
  const drillCompletionPct = Math.round(
    (typedText.length / Math.max(1, activePromptText.length)) * 100
  );

  return (
    <section
      aria-labelledby="typing-warmup-heading"
      className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-6"
    >
      {/* Module Header + 10:00 Countdown Timer + Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.15] text-[#B91C1C] dark:text-[#E5B94C]">
              <Keyboard className="w-3.5 h-3.5" />
              <span>
                {isScored
                  ? '10 Menit Pertama · Penilaian Kalimat Biasa'
                  : '10 Menit Pertama · Tutor Dasar (Tanpa Skor)'}
              </span>
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-neutral-400">
              {isScored
                ? `Target Level ${studentLevel}: ${targetWpm} WPM`
                : `Level ${studentLevel} (Dasar 10 Jari — Skor mulai Level 4)`}
            </span>
          </div>
          <h2
            id="typing-warmup-heading"
            className="text-xl sm:text-2xl font-bold tracking-tight text-[#1E293B] dark:text-white"
          >
            {isScored
              ? 'Sesi Pemanasan Mengetik 10 Jari'
              : 'Tutor Mengetik 10 Jari dari Dasar'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-neutral-400">
            {isScored
              ? 'Timer 10:00 berjalan otomatis saat huruf pertama diketik dan langsung tersimpan otomatis saat waktu selesai.'
              : 'Pelajari posisi 10 jari secara bertahap dari tombol dasar tanpa tekanan skor. Timer latihan 10:00 berjalan saat Anda mulai mengetik.'}
          </p>
        </div>

        {/* Countdown Timer & Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            className={`px-4 py-2 rounded-xl border flex items-center gap-2.5 ${
              isLastMinute
                ? 'bg-red-50 dark:bg-red-950/35 border-[#C81E1E]/40 text-[#B91C1C] dark:text-[#FCA5A5]'
                : status === 'running'
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                  : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10 text-[#1E293B] dark:text-white'
            }`}
          >
            <Clock className="w-4 h-4 shrink-0" />
            <div>
              <p className="text-[10px] uppercase tracking-wider font-semibold opacity-75 leading-none">
                Sisa Waktu
              </p>
              <p className="text-lg font-bold font-mono tabular-nums leading-tight">
                {formatTimer(secondsRemaining)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="h-11 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#131314] text-slate-600 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-white/[0.05] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Reset ulang timer 10:00 dan teks latihan"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          {status !== 'finished' && (
            <button
              type="button"
              disabled={totalKeystrokes === 0}
              onClick={() => finalizeSession('manual')}
              className={`h-11 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                totalKeystrokes > 0
                  ? 'bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] cursor-pointer'
                  : 'bg-slate-100 dark:bg-white/[0.05] text-slate-400 dark:text-neutral-500 cursor-not-allowed'
              }`}
            >
              {isScored ? (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Selesai & Simpan Skor</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Selesai Latihan</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Subtle 10-minute Countdown Progress Bar */}
      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-[#131314] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isLastMinute
              ? 'bg-[#C81E1E] dark:bg-[#EF5350]'
              : 'bg-[#C48A14] dark:bg-[#E5B94C]'
          }`}
          style={{ width: `${Math.min(100, Math.max(0, timerProgressPct))}%` }}
        />
      </div>

      {/* Stats Strip: Scored Mode (Level 4–10) vs Non-Scored Tutor Mode (Level 1–3) */}
      {isScored ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] px-4 py-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400">
              <span>Kecepatan</span>
              <Gauge className="w-3.5 h-3.5" />
            </div>
            <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
              {liveMetrics.wpm}{' '}
              <span className="text-xs font-semibold text-slate-400">WPM</span>
            </p>
            <p className="text-[11px] text-slate-400 dark:text-neutral-500 tabular-nums">
              Target Level {studentLevel}: {targetWpm} WPM
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] px-4 py-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400">
              <span>Akurasi</span>
              <Target className="w-3.5 h-3.5" />
            </div>
            <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
              {liveMetrics.accuracy}%
            </p>
            <p className="text-[11px] text-slate-400 dark:text-neutral-500 tabular-nums">
              {correctKeystrokes}/{totalKeystrokes} tombol tepat
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] px-4 py-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400">
              <span>Skor Mengetik</span>
              <Award className="w-3.5 h-3.5" />
            </div>
            <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
              {liveMetrics.score}
              <span className="text-xs font-medium text-slate-400 dark:text-neutral-500">
                {' '}
                / 100
              </span>
            </p>
            <p className="text-[11px] text-slate-400 dark:text-neutral-500">
              Akurasi 60% + WPM 40%
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] px-4 py-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400">
              <span>Predikat</span>
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div className="mt-1.5">
              {totalKeystrokes === 0 ? (
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-200/70 dark:bg-white/[0.07] text-slate-600 dark:text-neutral-300">
                  Siap Mulai
                </span>
              ) : (
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold border ${getPredicateBadgeStyle(
                    liveMetrics.predicate
                  )}`}
                >
                  {liveMetrics.predicate}
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] text-slate-400 dark:text-neutral-500 tabular-nums">
              ≥90 Sangat Baik · 80–89 Baik
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] px-4 py-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400">
              <span>Progres Latihan Dasar</span>
              <GraduationCap className="w-3.5 h-3.5" />
            </div>
            <p className="mt-1 text-lg font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
              Latihan {activeBasicLesson.lessonNumber} / {basicLessonsForLevel.length}
              <span className="ml-2 text-xs font-medium text-slate-400">
                ({drillCompletionPct}%)
              </span>
            </p>
            <p className="text-[11px] text-slate-400 dark:text-neutral-500">
              Fokus Tombol: {activeBasicLesson.focusKeys}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] px-4 py-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400">
              <span>Ketepatan Jari (Akurasi)</span>
              <Target className="w-3.5 h-3.5" />
            </div>
            <p className="mt-1 text-lg font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
              {liveMetrics.accuracy}%
            </p>
            <p className="text-[11px] text-slate-400 dark:text-neutral-500 tabular-nums">
              {correctKeystrokes}/{totalKeystrokes} ketukan tepat
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] px-4 py-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400">
              <span>Mode Penilaian</span>
              <Keyboard className="w-3.5 h-3.5" />
            </div>
            <p className="mt-1 text-sm font-bold text-[#C81E1E] dark:text-[#E5B94C]">
              Tutor 10 Jari (Tanpa Skor)
            </p>
            <p className="text-[11px] text-slate-400 dark:text-neutral-500 tabular-nums">
              Ritme saat ini: {liveMetrics.wpm} WPM · Skor mulai Level 4
            </p>
          </div>
        </div>
      )}

      {/* Finished Session Summary Card OR Active Interactive Typing Arena */}
      {status === 'finished' && savedSummary ? (
        isScored ? (
          <div
            role="status"
            className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/30 p-6 sm:p-7 space-y-5"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {finishReason === 'timeout'
                      ? 'Waktu 10:00 Selesai — Skor Otomatis Tersimpan'
                      : 'Sesi Mengetik Selesai — Skor Otomatis Tersimpan'}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-[#1E293B] dark:text-white">
                  Ringkasan Skor Mengetik{studentName ? ` — ${studentName}` : ''}
                </h3>
                <p className="text-xs text-slate-600 dark:text-neutral-300">
                  {isStudentLinked
                    ? 'Skor langsung tersimpan ke data siswa dan tampil di Panel Mentor serta rapor Halaman Orang Tua.'
                    : 'Skor sesi langsung tercatat pada sesi lab aktif. Hubungkan akun ke data siswa agar tampil di Panel Mentor & Orang Tua.'}
                </p>
              </div>

              <span
                className={`self-start md:self-auto px-3.5 py-1.5 rounded-xl text-sm font-bold border ${getPredicateBadgeStyle(
                  savedSummary.predicate
                )}`}
              >
                Predikat: {savedSummary.predicate}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5">
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  Skor Akhir
                </p>
                <p className="mt-0.5 text-2xl font-bold font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
                  {savedSummary.score}
                  <span className="text-xs font-normal text-slate-400"> / 100</span>
                </p>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5">
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  Kecepatan
                </p>
                <p className="mt-0.5 text-2xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                  {savedSummary.wpm}{' '}
                  <span className="text-xs font-normal text-slate-400">WPM</span>
                </p>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5">
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  Akurasi
                </p>
                <p className="mt-0.5 text-2xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                  {savedSummary.accuracy}%
                </p>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5">
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  Durasi Latihan
                </p>
                <p className="mt-0.5 text-2xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                  {formatTimer(savedSummary.durationSeconds)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleReset}
                className="h-11 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-white/[0.05] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Latihan Mengetik Lagi</span>
              </button>

              <button
                type="button"
                onClick={onProceedToPractice}
                className="h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>Lanjut ke Materi & Lembar Praktik</span>
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div
            role="status"
            className="rounded-2xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 p-6 sm:p-7 space-y-5"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {finishReason === 'timeout'
                    ? 'Sesi Tutor Dasar 10:00 Selesai'
                    : 'Latihan Tutor Dasar Selesai'}
                </span>
              </div>
              <h3 className="text-xl font-bold text-[#1E293B] dark:text-white">
                Bagus! Latihan 10 Jari Dasar Selesai
              </h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Pada Level 1–3 tidak ada penilaian skor mengetik. Terus biasakan posisi 10 jari pada tombol dasar sebelum masuk penilaian skor di Level 4.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5">
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  Ketepatan Jari
                </p>
                <p className="mt-0.5 text-xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                  {savedSummary.accuracy}%
                </p>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5">
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  Modul Selesai
                </p>
                <p className="mt-0.5 text-xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                  {drillsCompletedCount} latihan
                </p>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3.5">
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  Durasi Latihan
                </p>
                <p className="mt-0.5 text-xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                  {formatTimer(savedSummary.durationSeconds)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleReset}
                className="h-11 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-white/[0.05] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ulangi Latihan Dasar</span>
              </button>

              <button
                type="button"
                onClick={onProceedToPractice}
                className="h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>Lanjut ke Materi & Lembar Praktik</span>
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        )
      ) : (
        <div className="space-y-5">
          {/* Ratatype-style Basic Lesson Tabs (Level 1–3 only) */}
          {!isScored && (
            <div className="flex flex-wrap items-center gap-2">
              {basicLessonsForLevel.map((lesson, idx) => {
                const selected = idx === basicLessonIdx;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => handleSelectBasicLesson(idx)}
                    className={`h-9 px-3.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                        : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
                    }`}
                  >
                    {lesson.lessonNumber}. {lesson.title}
                  </button>
                );
              })}
            </div>
          )}

          {/* Interactive Typing Prompt Box */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-600 dark:text-neutral-300">
                  {isScored
                    ? `Topik Kalimat: ${activePassage.category}`
                    : `Latihan ${activeBasicLesson.lessonNumber}: ${activeBasicLesson.title}`}
                </span>
                {drillsCompletedCount > 0 && (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 font-mono text-[11px] font-semibold">
                    {drillsCompletedCount} {isScored ? 'teks' : 'latihan'} selesai
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                {drillNotice && (
                  <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                    {drillNotice}
                  </span>
                )}
                {isScored && status === 'idle' && (
                  <button
                    type="button"
                    onClick={handleCyclePassage}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Ganti Kalimat</span>
                  </button>
                )}
              </div>
            </div>

            {/* Click-to-focus Text Arena */}
            <div
              onClick={() => inputRef.current?.focus()}
              className={`relative rounded-2xl border p-5 sm:p-6 transition-colors cursor-text select-none ${
                isFocused
                  ? 'bg-[#F8FAFC] dark:bg-[#131314] border-[#C81E1E]/60 dark:border-[#E5B94C]/60 ring-2 ring-[#C81E1E]/10 dark:ring-[#E5B94C]/15'
                  : 'bg-slate-50/90 dark:bg-[#131314] border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              <input
                ref={inputRef}
                type="text"
                value=""
                onChange={handleTypingChange}
                onKeyDown={handleTypingKeyDown}
                onPaste={(e) => e.preventDefault()}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label="Ketik teks latihan 10 jari di sini"
                className="absolute inset-0 w-full h-full opacity-0 cursor-text"
              />

              <p
                className={`font-mono leading-relaxed break-words ${
                  isScored
                    ? 'text-base sm:text-lg tracking-wide'
                    : 'text-lg sm:text-2xl tracking-wider'
                }`}
                aria-live="off"
              >
                {activePromptText.split('').map((char, idx) => {
                  const isTyped = idx < typedText.length;
                  const isActive = idx === typedText.length;
                  const typedChar = typedText[idx];
                  const isCorrect = isTyped && typedChar === char;
                  const isWrong = isTyped && typedChar !== char;

                  let charClass = 'text-slate-400 dark:text-neutral-500';
                  if (isCorrect) {
                    charClass =
                      'text-emerald-600 dark:text-emerald-400 font-medium';
                  } else if (isWrong) {
                    charClass =
                      'text-[#C81E1E] dark:text-[#FCA5A5] bg-red-100 dark:bg-red-950/70 rounded-[3px] underline decoration-[#C81E1E] dark:decoration-[#EF5350]';
                  } else if (isActive) {
                    charClass =
                      'bg-[#C81E1E]/15 dark:bg-[#E5B94C]/25 text-[#1E293B] dark:text-white rounded-[3px] border-b-2 border-[#C81E1E] dark:border-[#E5B94C] font-semibold';
                  }

                  return (
                    <span key={idx} className={charClass}>
                      {isWrong && char === ' ' ? '·' : char}
                    </span>
                  );
                })}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 dark:text-neutral-500">
                <span>
                  {isFocused
                    ? status === 'idle'
                      ? 'Ketik huruf pertama yang tersorot untuk memulai timer 10:00.'
                      : isScored
                        ? 'Terus ketik kalimat sesuai posisi jari transparan — skor otomatis tersimpan saat selesai.'
                        : 'Ikuti posisi 10 jari transparan di keyboard — fokus pada ketepatan jari.'
                    : 'Klik kotak teks ini untuk mengaktifkan pengetikan.'}
                </span>
                <span className="font-mono tabular-nums">
                  {typedText.length}/{activePromptText.length} karakter
                </span>
              </div>
            </div>
          </div>

          {/* Ratatype-Style Visual Keyboard + Animated Transparent 10-Finger Overlay */}
          <div className="rounded-2xl bg-slate-50/90 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08] p-4 sm:p-5 space-y-4">
            {/* Active Key, Finger Instruction Strip & Overlay Toggle */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-xs font-semibold text-slate-600 dark:text-neutral-300">
                  Panduan Posisi Jari:
                </span>
                {activeKeyInfo && activeFingerMeta ? (
                  <div className="inline-flex items-center gap-2 text-xs flex-wrap">
                    {activeKeyInfo.requiresShift && (
                      <span className="px-2 py-0.5 rounded-md font-mono font-semibold bg-rose-100 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-500/30">
                        Shift (
                        {activeKeyInfo.shiftKeyId === 'shift-left'
                          ? 'Kelingking Ki'
                          : 'Kelingking Ka'}
                        )
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-md font-mono font-bold bg-white dark:bg-[#1E1F20] border border-slate-300 dark:border-white/20 text-[#1E293B] dark:text-white">
                      {activeKeyInfo.displayKey}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E293B] dark:text-neutral-200">
                      <span
                        className={`w-2 h-2 rounded-full ${activeFingerMeta.dotColor}`}
                      />
                      {activeFingerMeta.label}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">
                    Posisikan jari di tombol dasar (ASDF · JKL;)
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                {/* Toggle Transparent 10-Finger Animation */}
                <button
                  type="button"
                  onClick={() => setShowHandsOverlay((prev) => !prev)}
                  className={`h-8 px-3 rounded-lg text-[11px] font-semibold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    showHandsOverlay
                      ? 'bg-[#C81E1E]/[0.08] dark:bg-[#E5B94C]/[0.14] border-[#C81E1E]/30 dark:border-[#E5B94C]/35 text-[#B91C1C] dark:text-[#E5B94C]'
                      : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-slate-500 dark:text-neutral-400'
                  }`}
                >
                  <Hand className="w-3.5 h-3.5" />
                  <span>
                    Animasi 10 Jari: {showHandsOverlay ? 'Aktif' : 'Nonaktif'}
                  </span>
                </button>

                {/* Mini 10-Finger Visual Indicator */}
                <div
                  className="flex items-end gap-2"
                  aria-label="Indikator 10 Jari"
                >
                  <div className="flex items-end gap-1 px-2 py-1 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08]">
                    {LEFT_HAND_FINGERS.map((f) => {
                      const isActive =
                        activeFinger === f.id || shiftFingerId === f.id;
                      return (
                        <div
                          key={`L-${f.id}`}
                          title={`Tangan Kiri: ${f.label}`}
                          className={`w-2 rounded-t-full transition-all ${f.heightClass} ${
                            isActive
                              ? 'bg-[#C81E1E] dark:bg-[#E5B94C] scale-110'
                              : 'bg-slate-200 dark:bg-white/15'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <div className="flex items-end gap-1 px-2 py-1 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08]">
                    {RIGHT_HAND_FINGERS.map((f) => {
                      const isActive =
                        activeFinger === f.id || shiftFingerId === f.id;
                      return (
                        <div
                          key={`R-${f.id}`}
                          title={`Tangan Kanan: ${f.label}`}
                          className={`w-2 rounded-t-full transition-all ${f.heightClass} ${
                            isActive
                              ? 'bg-[#C81E1E] dark:bg-[#E5B94C] scale-110'
                              : 'bg-slate-200 dark:bg-white/15'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Visual QWERTY Keyboard + Translucent 10-Finger Animation Overlay */}
            <div className="overflow-x-auto pt-1 pb-9">
              <div
                className="relative min-w-[560px] w-full max-w-[680px] mx-auto select-none"
                style={{ aspectRatio: `${KB_WIDTH} / ${KB_HEIGHT}` }}
              >
                {/* Positioned Keys */}
                {allKeys.map((keyDef) => {
                  const isTarget =
                    activeKeyInfo?.keyId === keyDef.id ||
                    activeKeyInfo?.shiftKeyId === keyDef.id;
                  const isFlashed = keyFlash?.keyId === keyDef.id;
                  const fingerMeta = FINGER_META[keyDef.finger];

                  let keyStyle = fingerMeta.zoneClass;
                  if (isFlashed) {
                    keyStyle = keyFlash.correct
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-[#C81E1E] border-[#C81E1E] text-white';
                  } else if (isTarget) {
                    keyStyle = `${fingerMeta.activeClass} ring-2 ring-offset-1 ring-[#C81E1E]/40 dark:ring-[#E5B94C]/50 dark:ring-offset-[#131314]`;
                  }

                  return (
                    <div
                      key={keyDef.id}
                      style={{
                        left: `${(keyDef.x / KB_WIDTH) * 100}%`,
                        top: `${(keyDef.y / KB_HEIGHT) * 100}%`,
                        width: `${(keyDef.w / KB_WIDTH) * 100}%`,
                        height: `${(keyDef.h / KB_HEIGHT) * 100}%`,
                      }}
                      className={`absolute rounded-lg border flex flex-col items-center justify-center font-mono text-[11px] sm:text-xs font-semibold transition-colors duration-100 ${keyStyle}`}
                    >
                      {keyDef.shiftLabel && (
                        <span className="text-[8px] sm:text-[9px] leading-none opacity-65">
                          {keyDef.shiftLabel}
                        </span>
                      )}
                      <span className="leading-none">{keyDef.label}</span>
                      {(keyDef.id === 'f' || keyDef.id === 'j') && (
                        <span className="absolute bottom-1 w-2.5 h-0.5 rounded-full bg-current opacity-55" />
                      )}
                    </div>
                  );
                })}

                {/* Transparent 10-Finger Animated SVG Hands */}
                {showHandsOverlay && (
                  <TransparentHandsOverlay
                    activeKeyInfo={activeKeyInfo}
                    isPressing={Boolean(keyFlash)}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
