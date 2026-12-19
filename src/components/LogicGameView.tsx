import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  ChevronRight,
  Gamepad2,
  HelpCircle,
  Lock,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  LOGIC_GAME_LEVELS,
  LOGIC_GAME_TIERS,
  LOGIC_GAME_TOTAL_LEVELS,
  LogicGameTier,
} from '../data/logicGameData';
import { AuthUser, StudentRecord } from '../types/lms';

interface LogicGameViewProps {
  user: AuthUser;
  currentStudent: StudentRecord | null;
  onRecordGameResult: (levelCompleted: number, isCorrect: boolean) => void;
  compactMobile?: boolean;
}

export const LogicGameView: React.FC<LogicGameViewProps> = ({
  user,
  currentStudent,
  onRecordGameResult,
  compactMobile = false,
}) => {
  const isMentorOrTest =
    user.role === 'mentor' ||
    user.batch === 'test' ||
    user.batch === 10 ||
    Boolean(user.canUseMentorTools);

  const highestCompleted = currentStudent?.gameProgress?.highestLevelCompleted ?? 0;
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

  const levelData = useMemo(
    () =>
      LOGIC_GAME_LEVELS.find((item) => item.level === selectedLevel) ??
      LOGIC_GAME_LEVELS[0],
    [selectedLevel]
  );

  // Sync active tier tab when level changes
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

  const handleSubmitAnswer = () => {
    if (pickedOption === null) return;
    const isCorrect = pickedOption === levelData.correctIndex;
    setAttemptOutcome(isCorrect ? 'correct' : 'wrong');
    if (user.role === 'student' && !isMentorOrTest) {
      onRecordGameResult(levelData.level, isCorrect);
    }
  };

  const handleSelectOption = (idx: number) => {
    if (attemptOutcome === 'correct') return;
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
            <span>IDS Brain Lab · 100 Level Berjenjang</span>
          </div>
          <h1
            className={`font-bold tracking-tight text-[#1E293B] dark:text-white ${
              compactMobile ? 'text-lg' : 'text-2xl sm:text-3xl'
            }`}
          >
            Tantangan Logika, Analisis Data &amp; Berpikir Kritis
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 max-w-2xl leading-relaxed">
            Selesaikan 100 level teka-teki progresif dari pola dasar hingga investigasi sistem kompleks. Gunakan analisis data, bukan menebak asal!
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 shrink-0">
          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 px-3.5 py-2.5 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-neutral-500 font-semibold">
              Progres
            </p>
            <p className="text-base sm:text-lg font-mono font-bold tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
              {highestCompleted}/{LOGIC_GAME_TOTAL_LEVELS}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 px-3.5 py-2.5 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-neutral-500 font-semibold">
              Aktif
            </p>
            <p className="text-base sm:text-lg font-mono font-bold tabular-nums text-[#1E293B] dark:text-white">
              Lv.{selectedLevel}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 px-3.5 py-2.5 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-neutral-500 font-semibold">
              Akurasi
            </p>
            <p className="text-base sm:text-lg font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {accuracyPct}%
            </p>
          </div>
        </div>
      </section>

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

            {levelData.level <= highestCompleted && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-500/30 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Sudah Tuntas</span>
              </span>
            )}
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

          {/* 4 Answer Choices */}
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
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
                    showCorrectHighlight
                      ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                      : showWrongHighlight
                        ? 'bg-red-50 dark:bg-red-950/35 border-red-400 text-[#991B1B] dark:text-red-200'
                        : isPicked
                          ? 'bg-[#C81E1E]/[0.06] dark:bg-[#E5B94C]/[0.12] border-[#C81E1E] dark:border-[#E5B94C] text-[#1E293B] dark:text-white'
                          : 'bg-slate-50/70 hover:bg-white dark:bg-[#131314] dark:hover:bg-[#18191B] border-slate-200/80 dark:border-white/10 text-[#1E293B] dark:text-neutral-200'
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
                <strong>Petunjuk Analisis:</strong> {levelData.hint}
              </div>
            )}

            {attemptOutcome === 'wrong' && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-200/80 dark:border-red-500/30 p-3.5 text-xs text-[#B91C1C] dark:text-[#FCA5A5]"
              >
                Jawaban belum tepat. Periksa kembali data/syarat pada soal atau buka <strong>Petunjuk Analisis</strong>, lalu coba pilih lagi!
              </div>
            )}

            {attemptOutcome === 'correct' && (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-500/35 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <Sparkles className="w-4 h-4" />
                  <span>Analisis Tepat! Level {levelData.level} Berhasil Dituntaskan</span>
                </div>
                <p className="text-xs text-emerald-900/90 dark:text-emerald-100/90 leading-relaxed">
                  <strong>Pembahasan:</strong> {levelData.explanation}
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
              <span>{showHint ? 'Tutup Petunjuk' : 'Buka Petunjuk Analisis'}</span>
            </button>

            {attemptOutcome === 'correct' ? (
              selectedLevel < LOGIC_GAME_TOTAL_LEVELS ? (
                <button
                  type="button"
                  onClick={() => setSelectedLevel((l) => Math.min(100, l + 1))}
                  className="h-11 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Lanjut ke Level {selectedLevel + 1}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Semua 100 Level Tuntas!</span>
                </span>
              )
            ) : (
              <button
                type="button"
                disabled={pickedOption === null}
                onClick={handleSubmitAnswer}
                className="h-11 px-6 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-45"
              >
                <span>Kunci &amp; Uji Jawaban</span>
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
              Peta Level (1 – 100)
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400">
              Tingkat kesulitan naik berjenjang per 20 level. Selesaikan berurutan untuk membuka level berikutnya.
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
    </div>
  );
};
