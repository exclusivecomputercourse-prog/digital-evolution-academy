import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  CheckCircle2,
  ChevronRight,
  Clock,
  Gamepad2,
  Heart,
  HelpCircle,
  Languages,
  Lock,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  LOGIC_GAME_LEVELS,
  LOGIC_GAME_TIERS,
  LOGIC_GAME_TOTAL_LEVELS,
  LogicGameCategory,
  LogicGameTier,
} from '../data/logicGameData';
import { AuthUser, StudentRecord } from '../types/lms';
import { getLocalDateKey } from '../utils/taskStatus';

interface LogicGameViewProps {
  user: AuthUser;
  currentStudent: StudentRecord | null;
  onRecordGameResult: (
    levelCompleted: number,
    isCorrect: boolean,
    penaltyDropLevels?: number
  ) => void;
  onOpenEnglish?: () => void;
  compactMobile?: boolean;
}

const DAILY_GAME_LIMIT = 5;
const LIVES_PER_LEVEL = 2;
const WRONG_STUDY_SECONDS = 90; // 1.5 minutes (1-2 min reflection study pop-up)

function getMethodGuideByCategory(category: LogicGameCategory): string[] {
  switch (category) {
    case 'Observasi & Pola':
      return [
        'Compare adjacent values or units first and note the exact difference or multiplier.',
        'Check unit conversions carefully (e.g., MB to Megabits = x8, or KB vs MB).',
        'Verify your pattern against every step before choosing A, B, C, or D.',
      ];
    case 'Analisis Data & Rumus':
      return [
        'Check each row independently: Price x Quantity = Subtotal.',
        'Inspect spreadsheet cell ranges and symbols so formulas target the right data.',
        'Double-check arithmetic totals before comparing options.',
      ];
    case 'Kritis Digital & Audit':
      return [
        'Inspect the exact domain name carefully (watch for typos, suspicious extensions like .apk/.exe, or fake subdomains).',
        'For IF / AND / OR rules, evaluate every condition separately first: AND needs BOTH true, OR needs AT LEAST ONE true.',
        'Reject urgency traps or unverified links.',
      ];
    case 'Algoritma & Prompt AI':
      return [
        'Trace the loop step-by-step on paper from iteration 1 to the end.',
        'Never skip branch conditions (even/odd or if/else) inside a loop.',
        'Good AI prompts specify Role + Context + Input + Output Format + Constraints.',
      ];
    case 'Deduksi Kompleks':
      return [
        'List all constraints and eliminate impossible candidates one by one.',
        'Combine capacity, schedule, and order rules simultaneously.',
        'Re-test your final candidate against every rule in the prompt.',
      ];
  }
}

function readDailySolvedCount(studentKey: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const key = `ids_brain_daily_v1:${studentKey}:${getLocalDateKey()}`;
    const raw = window.localStorage.getItem(key);
    const parsed = Number(raw ?? '0');
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveDailySolvedCount(studentKey: string, count: number): void {
  if (typeof window === 'undefined') return;
  try {
    const key = `ids_brain_daily_v1:${studentKey}:${getLocalDateKey()}`;
    window.localStorage.setItem(key, String(count));
  } catch {
    // Ignore storage errors cleanly
  }
}

function formatTimerClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const LogicGameView: React.FC<LogicGameViewProps> = ({
  user,
  currentStudent,
  onRecordGameResult,
  onOpenEnglish,
  compactMobile = false,
}) => {
  const isMentorOrTest =
    user.role === 'mentor' ||
    user.batch === 'test' ||
    user.batch === 10 ||
    Boolean(user.canUseMentorTools);

  const studentStorageKey = currentStudent?.id || user.email || user.id;

  const highestCompleted =
    currentStudent?.gameProgress?.highestLevelCompleted ?? 0;
  const maxPlayableLevel = isMentorOrTest
    ? LOGIC_GAME_TOTAL_LEVELS
    : Math.min(LOGIC_GAME_TOTAL_LEVELS, highestCompleted + 1);

  const [selectedLevel, setSelectedLevel] = useState<number>(() =>
    Math.min(LOGIC_GAME_TOTAL_LEVELS, Math.max(1, highestCompleted + 1))
  );
  const [selectedTierTab, setSelectedTierTab] = useState<LogicGameTier>(() => {
    const initialLvl = Math.min(
      LOGIC_GAME_TOTAL_LEVELS,
      Math.max(1, highestCompleted + 1)
    );
    return (Math.floor((initialLvl - 1) / 20) + 1) as LogicGameTier;
  });

  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [attemptOutcome, setAttemptOutcome] = useState<
    'idle' | 'correct' | 'wrong'
  >('idle');
  const [showHint, setShowHint] = useState(false);

  // Lives per level (2 chances before dropping 1 level)
  const [livesByLevel, setLivesByLevel] = useState<Record<number, number>>({});
  const livesLeft = livesByLevel[selectedLevel] ?? LIVES_PER_LEVEL;

  // Daily progress counter (5 new levels/day)
  const [dailySolved, setDailySolved] = useState<number>(() =>
    readDailySolvedCount(studentStorageKey)
  );

  useEffect(() => {
    setDailySolved(readDailySolvedCount(studentStorageKey));
  }, [studentStorageKey]);

  // 1-2 minute reflection study modal state (WITHOUT giving away the answer)
  const [studyModal, setStudyModal] = useState<{
    level: number;
    title: string;
    category: LogicGameCategory;
    hint: string;
    livesRemaining: number;
    droppedToLevel: number | null;
    unlockAtMs: number;
  } | null>(null);
  const [cooldownRemainingSec, setCooldownRemainingSec] = useState(0);

  useEffect(() => {
    if (!studyModal) {
      setCooldownRemainingSec(0);
      return;
    }
    const tick = () => {
      const rem = Math.max(
        0,
        Math.ceil((studyModal.unlockAtMs - Date.now()) / 1000)
      );
      setCooldownRemainingSec(rem);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [studyModal]);

  const levelData = useMemo(
    () =>
      LOGIC_GAME_LEVELS.find((item) => item.level === selectedLevel) ??
      LOGIC_GAME_LEVELS[0],
    [selectedLevel]
  );

  useEffect(() => {
    setSelectedTierTab(levelData.tier);
    setPickedOption(null);
    setAttemptOutcome('idle');
    setShowHint(false);
  }, [selectedLevel, levelData.tier]);

  const tierLevels = useMemo(
    () => LOGIC_GAME_LEVELS.filter((l) => l.tier === selectedTierTab),
    [selectedTierTab]
  );

  const totalSolved = currentStudent?.gameProgress?.totalSolved ?? 0;
  const totalAttempts = currentStudent?.gameProgress?.totalAttempts ?? 0;
  const accuracyPct =
    totalAttempts > 0 ? Math.round((totalSolved / totalAttempts) * 100) : 100;

  const isDailyLocked =
    !isMentorOrTest &&
    dailySolved >= DAILY_GAME_LIMIT &&
    levelData.level > highestCompleted;

  const handleSubmitAnswer = () => {
    if (pickedOption === null || isDailyLocked || studyModal) return;
    const isCorrect = pickedOption === levelData.correctIndex;

    if (isCorrect) {
      setAttemptOutcome('correct');
      setLivesByLevel((prev) => ({
        ...prev,
        [levelData.level]: LIVES_PER_LEVEL,
      }));
      if (user.role === 'student' && !isMentorOrTest) {
        const isNewLevelClear = levelData.level > highestCompleted;
        onRecordGameResult(levelData.level, true, 0);
        if (isNewLevelClear) {
          const nextDaily = dailySolved + 1;
          setDailySolved(nextDaily);
          saveDailySolvedCount(studentStorageKey, nextDaily);
        }
      }
      return;
    }

    // Wrong answer: open 90s study pop-up WITHOUT revealing the answer
    const nextLives = Math.max(0, livesLeft - 1);
    const isOutOfLives = nextLives === 0;
    const penaltyDrop = isOutOfLives ? 1 : 0;
    const droppedToLevel = isOutOfLives
      ? Math.max(1, levelData.level - 1)
      : null;

    setAttemptOutcome('wrong');
    setPickedOption(null);

    if (user.role === 'student' && !isMentorOrTest) {
      onRecordGameResult(levelData.level, false, penaltyDrop);
    }

    if (isOutOfLives) {
      setLivesByLevel((prev) => ({
        ...prev,
        [levelData.level]: LIVES_PER_LEVEL,
        ...(droppedToLevel ? { [droppedToLevel]: LIVES_PER_LEVEL } : {}),
      }));
      if (droppedToLevel && droppedToLevel !== levelData.level) {
        setSelectedLevel(droppedToLevel);
      }
    } else {
      setLivesByLevel((prev) => ({
        ...prev,
        [levelData.level]: nextLives,
      }));
    }

    setStudyModal({
      level: levelData.level,
      title: levelData.title,
      category: levelData.category,
      hint: levelData.hint,
      livesRemaining: nextLives,
      droppedToLevel,
      unlockAtMs: Date.now() + WRONG_STUDY_SECONDS * 1000,
    });
  };

  const handleSelectOption = (idx: number) => {
    if (attemptOutcome === 'correct' || isDailyLocked || studyModal) return;
    setPickedOption(idx);
    if (attemptOutcome === 'wrong') {
      setAttemptOutcome('idle');
    }
  };

  return (
    <div className={compactMobile ? 'space-y-4' : 'max-w-6xl mx-auto space-y-6'}>
      {/* Header Banner */}
      <section
        className={`rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] flex justify-between gap-4 ${
          compactMobile
            ? 'p-4 flex-col'
            : 'p-6 sm:p-7 flex-col lg:flex-row lg:items-center gap-5'
        }`}
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C81E1E]/[0.08] dark:bg-[#E5B94C]/[0.15] text-[11px] font-bold uppercase tracking-wider text-[#B91C1C] dark:text-[#E5B94C]">
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>IDS Brain Lab · 100 Progressive Levels</span>
          </div>
          <h1
            className={`font-bold tracking-tight text-[#1E293B] dark:text-white ${
              compactMobile ? 'text-lg' : 'text-2xl sm:text-3xl'
            }`}
          >
            Logic Challenges, Data Analysis &amp; Critical Thinking
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 max-w-2xl leading-relaxed">
            Solve progressive puzzles carefully. Each level gives 2 lives, wrong guesses open a 90-second review pause, and daily new levels are capped at {DAILY_GAME_LIMIT}/day.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 px-3 py-2.5 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-neutral-500 font-semibold">
              Progress
            </p>
            <p className="text-base font-mono font-bold tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
              {highestCompleted}/{LOGIC_GAME_TOTAL_LEVELS}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 px-3 py-2.5 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-neutral-500 font-semibold">
              Today
            </p>
            <p className="text-base font-mono font-bold tabular-nums text-sky-600 dark:text-sky-400">
              {isMentorOrTest
                ? '∞'
                : `${Math.min(DAILY_GAME_LIMIT, dailySolved)}/${DAILY_GAME_LIMIT}`}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 px-3 py-2.5 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-neutral-500 font-semibold">
              Lives
            </p>
            <p className="text-base font-mono font-bold tabular-nums text-rose-600 dark:text-rose-400 inline-flex items-center gap-1 justify-center">
              <Heart className="w-3.5 h-3.5 fill-current" />
              <span>
                {livesLeft}/{LIVES_PER_LEVEL}
              </span>
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 px-3 py-2.5 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-neutral-500 font-semibold">
              Accuracy
            </p>
            <p className="text-base font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {accuracyPct}%
            </p>
          </div>
        </div>
      </section>

      {/* Daily Limit Banner -> Direct Students to English Lab */}
      {isDailyLocked && (
        <section className="rounded-2xl border border-sky-500/40 bg-sky-50/80 dark:bg-sky-950/30 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
              <Languages className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-sm sm:text-base font-bold text-[#1E293B] dark:text-white">
                Daily Limit Reached ({DAILY_GAME_LIMIT}/{DAILY_GAME_LIMIT} New Levels Today)
              </h2>
              <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed max-w-2xl">
                Awesome focus today! To keep your learning balanced and encourage deep thinking, new IDS Brain levels are limited to {DAILY_GAME_LIMIT} per day. Continue sharpening your communication skills in English Lab!
              </p>
            </div>
          </div>

          {onOpenEnglish && (
            <button
              type="button"
              onClick={onOpenEnglish}
              className="h-10 px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-colors"
            >
              <span>Practice English Lab</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </section>
      )}

      <div
        className={`grid gap-4 items-start ${
          compactMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12 gap-6'
        }`}
      >
        {/* Left Column: Active Level Workspace */}
        <section
          className={`${
            compactMobile ? 'p-4 space-y-4' : 'lg:col-span-8 p-6 sm:p-7 space-y-6'
          } bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08]`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-white/[0.07]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#0D274A] dark:bg-[#E5B94C] text-white dark:text-[#131314] text-xs font-mono font-bold tabular-nums">
                LEVEL {levelData.level}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 text-[11px] font-semibold text-slate-700 dark:text-neutral-300">
                {levelData.tierName}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/25 text-[11px] font-mono font-semibold text-rose-600 dark:text-rose-400">
                <Heart className="w-3 h-3 fill-current" />
                <span>{livesLeft} Lives Left</span>
              </span>
              {levelData.level <= highestCompleted && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-500/30 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Completed</span>
                </span>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg sm:text-xl font-bold text-[#1E293B] dark:text-white flex items-center gap-2">
              <Brain className="w-5 h-5 text-[#C81E1E] dark:text-[#E5B94C] shrink-0" />
              <span>{levelData.title}</span>
            </h2>

            <p className="text-sm text-slate-600 dark:text-neutral-300 leading-relaxed whitespace-pre-line">
              {levelData.scenario}
            </p>

            {levelData.dataTable && (
              <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-white/10">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-[#131314] border-b border-slate-200/80 dark:border-white/10 text-slate-500 dark:text-neutral-400 font-semibold">
                      {levelData.dataTable.headers.map((h) => (
                        <th key={h} className="py-2.5 px-3 whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                    {levelData.dataTable.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="bg-white dark:bg-[#1E1F20]">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="py-2.5 px-3 font-mono text-[#1E293B] dark:text-neutral-200 whitespace-nowrap"
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {levelData.codeSnippet && (
              <pre className="p-4 rounded-xl bg-slate-900 dark:bg-[#0E1015] text-amber-200 border border-slate-800 dark:border-white/10 text-xs sm:text-[13px] font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap">
                {levelData.codeSnippet}
              </pre>
            )}

            <div className="pt-1">
              <p className="text-sm sm:text-base font-semibold text-[#1E293B] dark:text-white flex items-start gap-2">
                <Target className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C] shrink-0 mt-1" />
                <span>{levelData.question}</span>
              </p>
            </div>
          </div>

          {/* 4 Multiple Choice Options (A, B, C, D) */}
          <div className="space-y-2.5">
            {levelData.options.map((optionText, idx) => {
              const letter = ['A', 'B', 'C', 'D'][idx];
              const isPicked = pickedOption === idx;
              const showCorrectHighlight =
                attemptOutcome === 'correct' && idx === levelData.correctIndex;
              const showWrongHighlight = attemptOutcome === 'wrong' && isPicked;

              return (
                <button
                  key={`${levelData.level}-opt-${idx}`}
                  type="button"
                  disabled={isDailyLocked || Boolean(studyModal)}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3 ${
                    isDailyLocked || studyModal
                      ? 'opacity-50 cursor-not-allowed bg-slate-100 dark:bg-[#131314] border-slate-200/70 dark:border-white/10'
                      : showCorrectHighlight
                        ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-500 text-emerald-900 dark:text-emerald-100 cursor-pointer'
                        : showWrongHighlight
                          ? 'bg-red-50 dark:bg-red-950/35 border-red-400 text-[#991B1B] dark:text-red-200 cursor-pointer'
                          : isPicked
                            ? 'bg-[#C81E1E]/[0.06] dark:bg-[#E5B94C]/[0.12] border-[#C81E1E] dark:border-[#E5B94C] text-[#1E293B] dark:text-white cursor-pointer'
                            : 'bg-slate-50/70 hover:bg-white dark:bg-[#131314] dark:hover:bg-[#18191B] border-slate-200/80 dark:border-white/10 text-[#1E293B] dark:text-neutral-200 cursor-pointer'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                      showCorrectHighlight
                        ? 'bg-emerald-600 text-white'
                        : showWrongHighlight
                          ? 'bg-red-600 text-white'
                          : isPicked
                            ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
                            : 'bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/15 text-slate-600 dark:text-neutral-300'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="text-xs sm:text-sm leading-relaxed pt-0.5">
                    {optionText}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Hint & Feedback */}
          <div className="space-y-3">
            {showHint && (
              <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-500/35 p-3.5 text-xs text-[#78350F] dark:text-amber-200 leading-relaxed">
                <strong>Analysis Hint:</strong> {levelData.hint}
              </div>
            )}

            {attemptOutcome === 'correct' && (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-500/35 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <Sparkles className="w-4 h-4" />
                  <span>Correct Analysis! Level {levelData.level} Completed</span>
                </div>
                <p className="text-xs text-emerald-900/90 dark:text-emerald-100/90 leading-relaxed">
                  <strong>Explanation:</strong> {levelData.explanation}
                </p>
              </div>
            )}
          </div>

          {/* Action Row */}
          <div className="pt-2 border-t border-slate-100 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#131314] text-xs font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
              <span>{showHint ? 'Hide Hint' : 'Show Analysis Hint'}</span>
            </button>

            {isDailyLocked ? (
              onOpenEnglish && (
                <button
                  type="button"
                  onClick={onOpenEnglish}
                  className="h-11 px-6 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Go to English Lab</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )
            ) : attemptOutcome === 'correct' ? (
              selectedLevel < LOGIC_GAME_TOTAL_LEVELS ? (
                <button
                  type="button"
                  onClick={() => setSelectedLevel((l) => Math.min(100, l + 1))}
                  className="h-11 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Continue to Level {selectedLevel + 1}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>All 100 Levels Completed!</span>
                </span>
              )
            ) : (
              <button
                type="button"
                disabled={pickedOption === null || Boolean(studyModal)}
                onClick={handleSubmitAnswer}
                className="h-11 px-6 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-45"
              >
                <span>Lock &amp; Check Answer</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>

        {/* Right Column: Tier Tabs + 100-Level Map */}
        <aside
          className={`${
            compactMobile ? 'p-4' : 'lg:col-span-4 p-5'
          } bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] space-y-4`}
        >
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
              Level Map (1 – 100)
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400">
              Difficulty increases every 20 levels. Complete sequentially to unlock the next challenge.
            </p>
          </div>

          {/* 5 Tier Tabs */}
          <div className="grid grid-cols-5 gap-1.5">
            {LOGIC_GAME_TIERS.map((t) => {
              const active = selectedTierTab === t.tier;
              return (
                <button
                  key={t.tier}
                  type="button"
                  onClick={() => setSelectedTierTab(t.tier)}
                  className={`h-9 rounded-lg text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                      : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/10'
                  }`}
                >
                  T{t.tier}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] p-3 text-[11px] space-y-1">
            <p className="font-bold text-[#1E293B] dark:text-white">
              {LOGIC_GAME_TIERS[selectedTierTab - 1].name}
            </p>
            <p className="text-slate-500 dark:text-neutral-400 leading-relaxed">
              {LOGIC_GAME_TIERS[selectedTierTab - 1].description}
            </p>
          </div>

          {/* 20 Level Buttons inside Selected Tier */}
          <div className="grid grid-cols-4 gap-2">
            {tierLevels.map((lvlItem) => {
              const unlocked = lvlItem.level <= maxPlayableLevel;
              const completed = lvlItem.level <= highestCompleted;
              const isCurrent = lvlItem.level === selectedLevel;

              return (
                <button
                  key={lvlItem.level}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => setSelectedLevel(lvlItem.level)}
                  className={`h-10 rounded-xl font-mono text-xs font-bold border flex items-center justify-center gap-1 transition-all ${
                    isCurrent
                      ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C] ring-2 ring-[#C81E1E]/25 dark:ring-[#E5B94C]/25 cursor-pointer'
                      : completed
                        ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/35 hover:opacity-90 cursor-pointer'
                        : unlocked
                          ? 'bg-amber-50 dark:bg-amber-950/35 text-[#B45309] dark:text-[#FCD34D] border-amber-300/80 dark:border-[#E5B94C]/40 cursor-pointer'
                          : 'bg-slate-100 dark:bg-[#131314] text-slate-400 dark:text-slate-600 border-slate-200/60 dark:border-white/[0.05] cursor-not-allowed'
                  }`}
                >
                  {!unlocked && <Lock className="w-3 h-3 opacity-70" />}
                  <span>{lvlItem.level}</span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* 1.5-Minute Mandatory Study Pop-up On Wrong Answer (Without Revealing Answer) */}
      {studyModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Study Review Before Retry"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/15 shadow-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider text-rose-600 dark:text-rose-400 font-bold">
                    {studyModal.droppedToLevel !== null
                      ? '2x Wrong Penalty · Level Adjusted'
                      : 'Incorrect Answer · Study Pause'}
                  </p>
                  <h3 className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white">
                    Level {studyModal.level}: {studyModal.title}
                  </h3>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-xs font-mono font-bold text-amber-700 dark:text-amber-300 shrink-0">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTimerClock(cooldownRemainingSec)}</span>
              </span>
            </div>

            {studyModal.droppedToLevel !== null ? (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-500/35 p-3.5 text-xs text-rose-800 dark:text-rose-200 leading-relaxed">
                <strong>Life Penalty Triggered:</strong> You missed Level{' '}
                {studyModal.level} twice. Your active challenge stepped back to{' '}
                <strong>Level {studyModal.droppedToLevel}</strong> so you can review the fundamentals.
              </div>
            ) : (
              <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/35 p-3.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                <strong>1 Life Remaining on Level {studyModal.level}:</strong> Take 90 seconds to re-read carefully. Another wrong answer on this level will drop you back 1 stage!
              </div>
            )}

            {/* Guided Analysis Method (WITHOUT showing final answer) */}
            <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 p-4 space-y-2.5">
              <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                How to Analyze This Question (Answer Hidden):
              </p>
              <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                <strong>Key Clue:</strong> {studyModal.hint}
              </p>
              <ul className="space-y-1.5 text-[11px] text-slate-500 dark:text-neutral-400 list-disc pl-4">
                {getMethodGuideByCategory(studyModal.category).map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-2">
              {onOpenEnglish && (
                <button
                  type="button"
                  onClick={() => {
                    setStudyModal(null);
                    onOpenEnglish();
                  }}
                  className="h-10 px-4 rounded-xl border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Languages className="w-4 h-4" />
                  <span>Practice English While Waiting</span>
                </button>
              )}

              <button
                type="button"
                disabled={cooldownRemainingSec > 0}
                onClick={() => setStudyModal(null)}
                className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-white/10 text-white disabled:text-slate-500 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed sm:ml-auto"
              >
                <span>
                  {cooldownRemainingSec > 0
                    ? `Reviewing... (${formatTimerClock(cooldownRemainingSec)})`
                    : 'Ready to Try Again'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
