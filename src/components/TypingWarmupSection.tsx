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
  Volume2,
  VolumeX,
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
import {
  playTypingKeyTone,
  speakCorrectLetter,
  stopTypingSpeech,
  TypingSoundMode,
} from '../utils/typingSound';
import { TransparentHandsOverlay } from './TransparentHandsOverlay';

const TYPING_SOUND_STORAGE_KEY = 'ids_lab_typing_sound_mode_v1';

function loadTypingSoundMode(): TypingSoundMode {
  try {
    const raw = window.localStorage.getItem(TYPING_SOUND_STORAGE_KEY);
    if (raw === 'voice' || raw === 'tone' || raw === 'mute') return raw;
  } catch {
    // Ignore storage errors
  }
  return 'voice';
}

interface TypingWarmupSectionProps {
  studentLevel: number;
  studentName?: string;
  isStudentLinked: boolean;
  durationSeconds?: number;
  sessionResetToken?: string;
  gateContextBadge?: string;
  gateReasonBanner?: string | null;
  requireFullDuration?: boolean;
  proceedButtonLabel?: string;
  onTypingStart?: () => void;
  onSaveSession: (result: TypingSessionResult) => void;
  onSessionComplete?: (result: TypingSessionResult) => void;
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
  durationSeconds,
  sessionResetToken,
  gateContextBadge,
  gateReasonBanner,
  requireFullDuration = false,
  proceedButtonLabel,
  onTypingStart,
  onSaveSession,
  onSessionComplete,
  onProceedToPractice,
}) => {
  const isScored = isTypingScoredLevel(studentLevel);
  const activeDurationSeconds = Math.max(
    60,
    durationSeconds ?? TYPING_SESSION_DURATION_SECONDS
  );
  const durationMinutes = Math.max(1, Math.round(activeDurationSeconds / 60));
  const formattedDurationLabel = formatTimer(activeDurationSeconds);

  const basicLessonsForLevel = useMemo(() => {
    const levelLessons = BASIC_TYPING_LESSONS.filter(
      (l) => l.level === studentLevel
    );
    return levelLessons.length > 0
      ? levelLessons
      : BASIC_TYPING_LESSONS.filter((l) => l.level === 0);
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
    activeDurationSeconds
  );
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [capsLockOn, setCapsLockOn] = useState<boolean>(false);
  const [composingValue, setComposingValue] = useState<string | null>(null);
  const [showHandsOverlay, setShowHandsOverlay] = useState<boolean>(true);
  const [soundMode, setSoundMode] = useState<TypingSoundMode>(
    loadTypingSoundMode
  );
  const [drillNotice, setDrillNotice] = useState<string | null>(null);
  const [keyFlash, setKeyFlash] = useState<{
    keyId: string;
    correct: boolean;
  } | null>(null);
  const [savedSummary, setSavedSummary] = useState<TypingSessionResult | null>(
    null
  );

  const inputRef = useRef<HTMLInputElement | null>(null);
  const typedTextRef = useRef<string>('');
  const isComposingRef = useRef<boolean>(false);
  const lastGlobalKeyRef = useRef<{ ch: string; at: number } | null>(null);
  const startTimeMsRef = useRef<number | null>(null);
  const finishedOnceRef = useRef<boolean>(false);
  const onTypingStartRef = useRef(onTypingStart);
  const onSaveSessionRef = useRef(onSaveSession);
  const onSessionCompleteRef = useRef(onSessionComplete);
  onTypingStartRef.current = onTypingStart;
  onSaveSessionRef.current = onSaveSession;
  onSessionCompleteRef.current = onSessionComplete;
  const latestMetricsRef = useRef({
    correctChars: 0,
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    elapsedSeconds: 0,
  });

  // Reset cleanly when level, duration mode, or task transition gate switches
  useEffect(() => {
    finishedOnceRef.current = false;
    startTimeMsRef.current = null;
    typedTextRef.current = '';
    isComposingRef.current = false;
    setComposingValue(null);
    setStatus('idle');
    setFinishReason(null);
    setSecondsRemaining(activeDurationSeconds);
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
  }, [studentLevel, defaultPassageIndex, activeDurationSeconds, sessionResetToken]);

  const activeBasicLesson =
    basicLessonsForLevel[basicLessonIdx] ?? basicLessonsForLevel[0];
  const activePassage = TYPING_PASSAGES[passageIndex] ?? TYPING_PASSAGES[0];
  const activePromptText = isScored
    ? activePassage.text
    : activeBasicLesson.text;
  const activePromptRef = useRef(activePromptText);
  activePromptRef.current = activePromptText;
  typedTextRef.current = typedText;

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
      : Math.max(1, activeDurationSeconds - secondsRemaining);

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

      onSessionCompleteRef.current?.(result);

      // Level 1–3: Tidak ada scoring (tidak menyimpan skor ke rapor / Panel Mentor)
      if (isScored) {
        onSaveSessionRef.current(result);
      }
    },
    [isScored, targetWpm]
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
      const nextRemaining = Math.max(0, activeDurationSeconds - elapsed);
      setSecondsRemaining(nextRemaining);

      if (nextRemaining <= 0) {
        window.clearInterval(timerId);
        finalizeSession('timeout', activeDurationSeconds);
      }
    }, 250);

    return () => window.clearInterval(timerId);
  }, [status, activeDurationSeconds, finalizeSession]);

  // Clear flash indicator shortly after key press
  useEffect(() => {
    if (!keyFlash) return;
    const t = window.setTimeout(() => setKeyFlash(null), 160);
    return () => window.clearTimeout(t);
  }, [keyFlash]);

  useEffect(() => {
    try {
      window.localStorage.setItem(TYPING_SOUND_STORAGE_KEY, soundMode);
    } catch {
      // Ignore storage errors
    }
    if (soundMode !== 'voice') {
      stopTypingSpeech();
    }
  }, [soundMode]);

  useEffect(() => {
    return () => {
      stopTypingSpeech();
    };
  }, []);

  const cycleSoundMode = () => {
    setSoundMode((prev) =>
      prev === 'voice' ? 'tone' : prev === 'tone' ? 'mute' : 'voice'
    );
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  const handleReset = () => {
    finishedOnceRef.current = false;
    startTimeMsRef.current = null;
    typedTextRef.current = '';
    isComposingRef.current = false;
    setComposingValue(null);
    setStatus('idle');
    setFinishReason(null);
    setSecondsRemaining(activeDurationSeconds);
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
    typedTextRef.current = '';
    isComposingRef.current = false;
    setComposingValue(null);
    setBasicLessonIdx(idx);
    setTypedText('');
    setDrillNotice(null);
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  const handleCyclePassage = () => {
    if (status !== 'idle') return;
    typedTextRef.current = '';
    isComposingRef.current = false;
    setComposingValue(null);
    setPassageIndex((prev) => (prev + 1) % TYPING_PASSAGES.length);
    setTypedText('');
    setDrillNotice(null);
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  const startTimerIfNeeded = useCallback(() => {
    if (status !== 'idle') return;
    finishedOnceRef.current = false;
    startTimeMsRef.current = Date.now();
    setStatus('running');
    setDrillNotice(null);
    onTypingStartRef.current?.();
  }, [status]);

  const normalizeInputChar = useCallback(
    (rawChar: string, expectedChar: string | undefined): string => {
      if (rawChar === '\u00A0' || rawChar === '\u2007' || rawChar === '\u202F') {
        return ' ';
      }
      if (rawChar === '\u2018' || rawChar === '\u2019' || rawChar === '\u201A' || rawChar === '\u201B') {
        return "'";
      }
      if (rawChar === '\u201C' || rawChar === '\u201D' || rawChar === '\u201E' || rawChar === '\u201F') {
        return '"';
      }
      if (rawChar === '\u2013' || rawChar === '\u2014') {
        return '-';
      }
      // On Level 0–1 (all lowercase basic finger drills), ignore accidental CapsLock or mobile auto-capitalize
      if (
        !isScored &&
        studentLevel <= 1 &&
        expectedChar &&
        expectedChar === expectedChar.toLowerCase() &&
        expectedChar !== expectedChar.toUpperCase()
      ) {
        return rawChar.toLowerCase();
      }
      return rawChar;
    },
    [isScored, studentLevel]
  );

  const moveCaretToEnd = useCallback(() => {
    if (isComposingRef.current) return;
    const el = inputRef.current;
    if (!el) return;
    const len = el.value.length;
    try {
      if (el.selectionStart !== len || el.selectionEnd !== len) {
        el.setSelectionRange(len, len);
      }
    } catch {
      // Ignore on unsupported input types
    }
  }, []);

  const focusTypingInput = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    moveCaretToEnd();
  }, [moveCaretToEnd]);

  const applyTypedChars = useCallback(
    (rawChars: string) => {
      if (status === 'finished' || !rawChars) return;
      const cleaned = rawChars.replace(/\u200B/g, '');
      if (!cleaned) return;

      startTimerIfNeeded();

      let currentBuf = typedTextRef.current;
      let prompt = activePromptRef.current;
      let keystrokesAdded = 0;
      let correctKeystrokesAdded = 0;
      let completedCharsAdded = 0;
      let drillsAdded = 0;
      let lastCharInfo: { ch: string; expectedChar: string; correct: boolean } | null = null;
      let completedAnyDrill = false;

      for (const rawCh of cleaned) {
        const expectedChar = prompt[currentBuf.length];
        if (expectedChar === undefined) break;

        const ch = normalizeInputChar(rawCh, expectedChar);
        const isCorrect = ch === expectedChar;
        keystrokesAdded += 1;
        if (isCorrect) correctKeystrokesAdded += 1;
        lastCharInfo = { ch, expectedChar, correct: isCorrect };

        currentBuf += ch;

        if (currentBuf.length >= prompt.length) {
          for (let i = 0; i < prompt.length; i++) {
            if (currentBuf[i] === prompt[i]) {
              completedCharsAdded += 1;
            }
          }
          drillsAdded += 1;
          completedAnyDrill = true;
          currentBuf = '';
          break;
        }
      }

      if (keystrokesAdded === 0) return;

      typedTextRef.current = currentBuf;
      setTypedText(currentBuf);
      setTotalKeystrokes((prev) => prev + keystrokesAdded);
      if (correctKeystrokesAdded > 0) {
        setCorrectKeystrokes((prev) => prev + correctKeystrokesAdded);
      }
      if (completedCharsAdded > 0) {
        setCompletedCorrectChars((prev) => prev + completedCharsAdded);
      }
      if (drillsAdded > 0) {
        setDrillsCompletedCount((prev) => prev + drillsAdded);
      }

      if (lastCharInfo) {
        const keyInfo =
          resolveKeyForChar(lastCharInfo.ch) ??
          resolveKeyForChar(lastCharInfo.expectedChar);
        if (keyInfo) {
          setKeyFlash({ keyId: keyInfo.keyId, correct: lastCharInfo.correct });
        }
        if (soundMode !== 'mute') {
          playTypingKeyTone(lastCharInfo.correct);
          if (soundMode === 'voice' && lastCharInfo.correct) {
            speakCorrectLetter(lastCharInfo.ch);
          }
        }
      }

      if (completedAnyDrill) {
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
      } else if (drillNotice) {
        setDrillNotice(null);
      }
    },
    [
      basicLessonsForLevel.length,
      drillNotice,
      isScored,
      normalizeInputChar,
      soundMode,
      startTimerIfNeeded,
      status,
    ]
  );

  const applyInputDiff = useCallback(
    (nextValRaw: string) => {
      const nextVal = nextValRaw.replace(/\u200B/g, '');
      const prevVal = typedTextRef.current;
      if (nextVal === prevVal) return;

      if (nextVal.startsWith(prevVal)) {
        const added = nextVal.slice(prevVal.length);
        // Guard against duplicate input event immediately after global keydown capture
        const recent = lastGlobalKeyRef.current;
        if (
          recent &&
          added === recent.ch &&
          performance.now() - recent.at < 60
        ) {
          lastGlobalKeyRef.current = null;
          return;
        }
        applyTypedChars(added);
        return;
      }

      if (prevVal.startsWith(nextVal)) {
        typedTextRef.current = nextVal;
        setTypedText(nextVal);
        return;
      }

      // Common prefix sync when IME / mobile keyboard edits mid-buffer
      let commonLen = 0;
      const minLen = Math.min(prevVal.length, nextVal.length);
      while (commonLen < minLen && prevVal[commonLen] === nextVal[commonLen]) {
        commonLen += 1;
      }
      const nextPrefix = nextVal.slice(0, commonLen);
      typedTextRef.current = nextPrefix;
      setTypedText(nextPrefix);
      const added = nextVal.slice(commonLen);
      if (added) {
        applyTypedChars(added);
      }
    },
    [applyTypedChars]
  );

  // Global keyboard capture fallback so typing starts immediately without extra click
  useEffect(() => {
    if (status === 'finished') return;

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (typeof e.getModifierState === 'function') {
        setCapsLockOn(e.getModifierState('CapsLock'));
      }
      if (e.isComposing || e.key === 'Process' || e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      if (document.activeElement === inputRef.current) return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        focusTypingInput();
        const prev = typedTextRef.current;
        if (prev.length > 0) {
          const next = prev.slice(0, -1);
          typedTextRef.current = next;
          setTypedText(next);
        }
        return;
      }

      if (e.key.length === 1) {
        e.preventDefault();
        lastGlobalKeyRef.current = { ch: e.key, at: performance.now() };
        focusTypingInput();
        applyTypedChars(e.key);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [applyTypedChars, focusTypingInput, status]);

  const handleTypingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (status === 'finished') return;
    if (isComposingRef.current) {
      setComposingValue(e.currentTarget.value);
      return;
    }
    applyInputDiff(e.currentTarget.value);
  };

  const handleTypingKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
    if (status === 'finished') return;
    if (
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowRight' ||
      e.key === 'ArrowUp' ||
      e.key === 'ArrowDown' ||
      e.key === 'Home'
    ) {
      e.preventDefault();
      moveCaretToEnd();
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
    ((activeDurationSeconds - secondsRemaining) / activeDurationSeconds) * 100;
  const isLastMinute = secondsRemaining <= 60 && status === 'running';
  const mustWaitFullTimer = requireFullDuration && secondsRemaining > 0;

  const allKeys = useMemo(() => KEYBOARD_ROWS.flat(), []);
  const drillCompletionPct = Math.round(
    (typedText.length / Math.max(1, activePromptText.length)) * 100
  );

  return (
    <section
      aria-labelledby="typing-warmup-heading"
      className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-6"
    >
      {/* Module Header + Dynamic (10:00 / 05:00) Countdown Timer + Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.15] text-[#B91C1C] dark:text-[#E5B94C]">
              <Keyboard className="w-3.5 h-3.5" />
              <span>
                {gateContextBadge ??
                  (isScored
                    ? `${durationMinutes} Menit · Penilaian Kalimat Biasa`
                    : `${durationMinutes} Menit · Tutor Dasar (Tanpa Skor)`)}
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
              ? `Timer ${formattedDurationLabel} berjalan otomatis saat huruf pertama diketik dan langsung tersimpan otomatis saat waktu selesai.`
              : `Pelajari posisi 10 jari secara bertahap dari tombol dasar tanpa tekanan skor. Timer latihan ${formattedDurationLabel} berjalan saat Anda mulai mengetik.`}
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
              <p className="text-[10px] uppercase tracking-wider font-semibold opacity-75 leading-none flex items-center gap-1.5">
                {status === 'running' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                )}
                <span>{status === 'running' ? 'Timer Berjalan' : 'Sisa Waktu'}</span>
              </p>
              <p className="text-lg font-bold font-mono tabular-nums leading-tight">
                {formatTimer(secondsRemaining)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={cycleSoundMode}
            className={`h-11 px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              soundMode === 'mute'
                ? 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] text-slate-400 dark:text-neutral-500'
                : 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-800 dark:text-emerald-300'
            }`}
            title="Klik untuk ganti mode suara: Suara Huruf → Bunyi Ketik → Senyap"
          >
            {soundMode === 'mute' ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
            <span>
              {soundMode === 'voice'
                ? 'Suara Huruf'
                : soundMode === 'tone'
                  ? 'Bunyi Ketik'
                  : 'Senyap'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="h-11 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#131314] text-slate-600 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-white/[0.05] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            title={`Reset ulang timer ${formattedDurationLabel} dan teks latihan`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          {status !== 'finished' && (
            <button
              type="button"
              disabled={totalKeystrokes === 0 || mustWaitFullTimer}
              onClick={() => finalizeSession('manual')}
              title={
                mustWaitFullTimer
                  ? `Selesaikan latihan mengetik selama ${durationMinutes} menit hingga timer selesai`
                  : undefined
              }
              className={`h-11 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                totalKeystrokes > 0 && !mustWaitFullTimer
                  ? 'bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] cursor-pointer'
                  : 'bg-slate-100 dark:bg-white/[0.05] text-slate-400 dark:text-neutral-500 cursor-not-allowed'
              }`}
            >
              {mustWaitFullTimer ? (
                <>
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    Ketik {durationMinutes} Menit ({formatTimer(secondsRemaining)})
                  </span>
                </>
              ) : isScored ? (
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

      {gateReasonBanner && status !== 'finished' && (
        <div
          role="status"
          className="rounded-xl border border-amber-300/80 dark:border-[#E5B94C]/40 bg-amber-50/80 dark:bg-[#E5B94C]/[0.08] px-4 py-3 flex items-center gap-2.5 text-xs font-medium text-[#92400E] dark:text-[#FCD34D]"
        >
          <Clock className="w-4 h-4 shrink-0" />
          <span>{gateReasonBanner}</span>
        </div>
      )}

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
                      ? `Waktu ${formattedDurationLabel} Selesai — Skor Otomatis Tersimpan`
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
                <span>
                  {proceedButtonLabel ?? 'Lanjut ke Materi & Lembar Praktik'}
                </span>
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
                    ? `Sesi Tutor Dasar ${formattedDurationLabel} Selesai`
                    : 'Latihan Tutor Dasar Selesai'}
                </span>
              </div>
              <h3 className="text-xl font-bold text-[#1E293B] dark:text-white">
                Bagus! Latihan 10 Jari Dasar Selesai
              </h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Pada Level 0–3 fokusnya membangun akurasi dan kebiasaan posisi 10 jari sebelum masuk penilaian skor resmi WPM di Level 4.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                <span>
                  {proceedButtonLabel ?? 'Lanjut ke Materi & Lembar Praktik'}
                </span>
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
              onClick={focusTypingInput}
              className={`relative rounded-2xl border p-5 sm:p-6 transition-colors cursor-text select-none ${
                isFocused || status === 'running'
                  ? 'bg-[#F8FAFC] dark:bg-[#131314] border-[#C81E1E]/60 dark:border-[#E5B94C]/60 ring-2 ring-[#C81E1E]/10 dark:ring-[#E5B94C]/15'
                  : 'bg-slate-50/90 dark:bg-[#131314] border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              <input
                ref={inputRef}
                type="text"
                inputMode="text"
                value={composingValue ?? typedText}
                onChange={handleTypingChange}
                onKeyDown={handleTypingKeyDown}
                onKeyUp={(e) => {
                  if (typeof e.getModifierState === 'function') {
                    setCapsLockOn(e.getModifierState('CapsLock'));
                  }
                }}
                onCompositionStart={(e) => {
                  isComposingRef.current = true;
                  setComposingValue(e.currentTarget.value);
                }}
                onCompositionUpdate={(e) => {
                  setComposingValue(e.currentTarget.value);
                }}
                onCompositionEnd={(e) => {
                  isComposingRef.current = false;
                  setComposingValue(null);
                  applyInputDiff(e.currentTarget.value);
                }}
                onSelect={moveCaretToEnd}
                onPaste={(e) => e.preventDefault()}
                onFocus={() => {
                  setIsFocused(true);
                  moveCaretToEnd();
                }}
                onBlur={() => setIsFocused(false)}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-label="Ketik teks latihan 10 jari di sini"
                className="absolute inset-0 z-20 w-full h-full opacity-0 cursor-text"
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
                <div className="flex flex-wrap items-center gap-2">
                  <span>
                    {status === 'idle'
                      ? `Langsung ketik huruf pertama yang tersorot untuk memulai timer ${formattedDurationLabel}.`
                      : isScored
                        ? 'Timer berjalan — terus ketik kalimat sesuai panduan jari.'
                        : 'Timer berjalan — ikuti posisi 10 jari transparan di keyboard.'}
                  </span>
                  {capsLockOn && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/50 text-[#92400E] dark:text-[#FCD34D] border border-amber-300/80 dark:border-amber-500/35 font-semibold">
                      Caps Lock Aktif
                    </span>
                  )}
                </div>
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
