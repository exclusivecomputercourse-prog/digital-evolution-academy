import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Gamepad2,
  Hand,
  Languages,
  MonitorPlay,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { EccQuickGuideInitialTab } from './EccQuickGuideModal';

const EccQuickGuideModal = lazy(() => import('./EccQuickGuideModal'));
import { useFeatureFlags } from '../config/featureFlags';
import { CompetencyPassportCard } from '../features/competency/CompetencyPassportCard';
import { CompetencyPassportModal } from '../features/competency/CompetencyPassportModal';
import { BOOK_MENU_STATIC_COUNTS } from '../data/libraryData';
import { DAILY_ENGLISH_CONVERSATIONS } from '../data/englishConversationsData';
import {
  BATCH_TIME_MAP,
  CURRICULUM_LEVELS,
  ONLINE_BATCH_NUMBER,
  PASSING_SCORE_THRESHOLD,
  TOTAL_LEVEL_COUNT,
  formatBatchLabel,
  getLevelMeta,
} from '../data/mockData';
import { AuthUser, LabMenu, StudentRecord } from '../types/lms';
import {
  getStudentLevelTaskSummary,
  getStudentPendingTasks,
} from '../utils/taskStatus';
import { TypingProgressPanel } from './TypingProgressPanel';

interface StudentDashboardViewProps {
  user: AuthUser;
  currentStudent: StudentRecord | null;
  onOpenMenu: (menu: LabMenu) => void;
  onRequestMentorHelp?: (
    studentId: string,
    params: { code: string; taskTitle: string; note?: string }
  ) => void;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function readEnglishMasteredCount(): number {
  try {
    const raw = window.localStorage.getItem('ids_lab_english_mastered_v1');
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export const StudentDashboardView: React.FC<StudentDashboardViewProps> = ({
  user,
  currentStudent,
  onOpenMenu,
  onRequestMentorHelp,
}) => {
  const flags = useFeatureFlags();
  const [helpSentNotice, setHelpSentNotice] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [quickGuideModal, setQuickGuideModal] = useState<{
    open: boolean;
    tab: EccQuickGuideInitialTab;
  }>({ open: false, tab: 'simulations' });
  const activeAccountScope = currentStudent?.id ?? user.id ?? 'guest';

  useEffect(() => {
    setPassportOpen(false);
  }, [activeAccountScope]);

  const studentName = currentStudent?.name ?? user.name;
  const studentCode = currentStudent?.studentCode ?? 'IDS-LAB';
  const studentBatch =
    currentStudent?.batch ?? (user.batch === 'test' ? 10 : user.batch);
  const isOnlineStudent =
    currentStudent?.learningMode === 'online' ||
    studentBatch === ONLINE_BATCH_NUMBER;
  const pcLabel = isOnlineStudent
    ? 'Online'
    : currentStudent
      ? `PC-${String(currentStudent.pcNumber).padStart(2, '0')}`
      : 'PC Lab';
  const activeLevel = currentStudent?.level ?? 0;
  const activeScore = currentStudent?.score ?? 0;
  const levelMeta = getLevelMeta(activeLevel);

  const levelSummary = useMemo(
    () => (currentStudent ? getStudentLevelTaskSummary(currentStudent) : null),
    [currentStudent]
  );

  const pendingTasks = useMemo(
    () => (currentStudent ? getStudentPendingTasks(currentStudent) : []),
    [currentStudent]
  );

  const unlockedBadgeCount = useMemo(() => {
    if (!currentStudent) return 0;
    return CURRICULUM_LEVELS.filter(
      (l) => Boolean(currentStudent.graduated) || l.level < currentStudent.level
    ).length;
  }, [currentStudent]);

  // Game IDS Brain stats
  const gameProgress = currentStudent?.gameProgress;
  const gameLevel = gameProgress?.highestLevelCompleted ?? 0;
  const gameAccuracy =
    gameProgress && gameProgress.totalAttempts > 0
      ? Math.round((gameProgress.totalSolved / gameProgress.totalAttempts) * 100)
      : 0;

  // English & Book stats (synced between Cloud Firestore & local cache)
  const localEnglishMastered = useMemo(() => readEnglishMasteredCount(), []);
  const englishMastered = Math.max(
    localEnglishMastered,
    gameProgress?.englishMasteredCount ?? 0
  );
  const englishTotal = DAILY_ENGLISH_CONVERSATIONS.length || 1;
  const englishScorePct = Math.min(
    100,
    Math.max(
      gameProgress?.englishScorePct ?? 0,
      Math.round((englishMastered / englishTotal) * 100)
    )
  );
  const booksOpenedCount = gameProgress?.booksOpenedCount ?? 0;

  // Quiz stats (Level Quizzes)
  const quizStats = useMemo(() => {
    const entries = Object.values(currentStudent?.quizResults ?? {});
    if (entries.length === 0) {
      return { count: 0, avgScore: 0 };
    }
    const avg = Math.round(
      entries.reduce((acc, q) => acc + q.score, 0) / entries.length
    );
    return { count: entries.length, avgScore: avg };
  }, [currentStudent?.quizResults]);

  const totalCatalogBooks =
    BOOK_MENU_STATIC_COUNTS.sd +
    BOOK_MENU_STATIC_COUNTS.smp +
    BOOK_MENU_STATIC_COUNTS.sma +
    BOOK_MENU_STATIC_COUNTS.umum;

  const scheduleLabel = isOnlineStudent
    ? BATCH_TIME_MAP[ONLINE_BATCH_NUMBER]
    : studentBatch >= 1 && studentBatch <= 8
      ? `Sunday · ${(BATCH_TIME_MAP[studentBatch] ?? '09:00 WIB').replace(/^Minggu,\s*/i, '')}`
      : 'Lab System Test Session';

  const handleQuickMentorHelp = () => {
    if (!currentStudent || !onRequestMentorHelp) return;
    onRequestMentorHelp(currentStudent.id, {
      code: `L${activeLevel}`,
      taskTitle: `Help requested at Level ${activeLevel} (${levelMeta.title})`,
      note: 'Student requested Mentor assistance from Student Dashboard.',
    });
    setHelpSentNotice(true);
    window.setTimeout(() => setHelpSentNotice(false), 4000);
  };

  return (
    <div className="space-y-5">
      {/* Header + Ask Mentor */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1E293B] dark:text-white">
            Student Dashboard
          </h1>
          <p className="text-xs text-slate-500 dark:text-neutral-400">
            Overview of your lab practice, logic games, textbooks, English lab, quizzes, and badges.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setQuickGuideModal({ open: true, tab: 'simulations' })}
            className="h-9 px-3.5 rounded-xl bg-emerald-500/15 dark:bg-emerald-500/15 border border-emerald-500/35 dark:border-emerald-500/40 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <MonitorPlay className="w-3.5 h-3.5" />
            <span>Simulasi &amp; Panduan Cepat</span>
          </button>

          {currentStudent && onRequestMentorHelp && (
            <button
              type="button"
              onClick={handleQuickMentorHelp}
              className="h-9 px-3.5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer shrink-0"
            >
              <Hand className="w-3.5 h-3.5" />
              <span>{helpSentNotice ? 'Help Request Sent ✓' : 'Ask Mentor'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Cohesive Hero Profile Card: Foto + Level & Badge Level (Kiri) + Badge & Sertifikat (Kanan) */}
      <section className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center shadow-xs">
        {/* Kiri: Foto Profil, Identitas, dan Level + Badge Level */}
        <div className="lg:col-span-7 flex items-center gap-4 min-w-0">
          {currentStudent?.photoDataUrl ? (
            <img
              src={currentStudent.photoDataUrl}
              alt={studentName}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-[#E5B94C]/60 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-[#0D274A] dark:bg-[#E5B94C]/15 border border-[#E5B94C]/40 text-white dark:text-[#E5B94C] flex items-center justify-center text-lg font-extrabold shrink-0">
              {getInitials(studentName)}
            </div>
          )}

          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white truncate">
                {studentName}
              </h2>
              <span className="text-[11px] font-mono text-slate-400 dark:text-neutral-400">
                · {studentCode}
              </span>
            </div>

            <p className="text-xs font-mono text-slate-500 dark:text-neutral-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              <span>
                {formatBatchLabel(studentBatch)} · {pcLabel}
              </span>
            </p>

            {/* Level & Badge Level */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-amber-500/10 dark:bg-[#E5B94C]/15 border border-[#E5B94C]/40">
              <Sparkles className="w-3.5 h-3.5 text-[#B45309] dark:text-[#E5B94C] shrink-0" />
              <span className="text-xs font-bold text-[#92400E] dark:text-[#E5B94C]">
                {currentStudent?.graduated
                  ? 'Graduated Level 0–10'
                  : `Level ${activeLevel}`}
              </span>
              <span className="text-[11px] text-slate-600 dark:text-neutral-300 truncate">
                · {levelMeta.badgeTitle ?? levelMeta.title}
              </span>
            </div>
          </div>
        </div>

        {/* Kanan (Di sisi foto profil): Badge & Sertifikat */}
        <div className="lg:col-span-5 lg:border-l border-slate-200/80 dark:border-white/[0.08] lg:pl-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#C48A14] dark:text-[#E5B94C]" />
              <span>Badges &amp; Certificates</span>
            </span>
            <span className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
              {unlockedBadgeCount} / {TOTAL_LEVEL_COUNT} Unlocked
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {CURRICULUM_LEVELS.map((lvl) => {
              const unlocked =
                Boolean(currentStudent?.graduated) || lvl.level < activeLevel;
              return (
                <span
                  key={`hero-badge-${lvl.level}`}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${
                    unlocked
                      ? 'bg-[#C48A14] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                      : 'bg-slate-100 dark:bg-white/[0.04] text-slate-400 dark:text-neutral-500 border-slate-200/80 dark:border-white/5'
                  }`}
                >
                  L{lvl.level}
                </span>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onOpenMenu('certificates')}
            className="w-full sm:w-auto h-8 px-3.5 rounded-xl border border-[#C48A14]/50 dark:border-[#E5B94C]/45 bg-amber-50/70 dark:bg-[#E5B94C]/10 hover:bg-amber-100/80 dark:hover:bg-[#E5B94C]/20 text-[#92400E] dark:text-[#E5B94C] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>View Badges &amp; Certificates</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {flags.competencyPassport && (
        <CompetencyPassportCard
          student={currentStudent}
          fallbackName={studentName}
          onOpenPassport={() => setPassportOpen(true)}
        />
      )}

      {/* Main Cards Grid: Pending Practice placed BEFORE Lab Practice Progress */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 1. PENDING PRACTICE */}
        <article
          className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
            pendingTasks.length > 0
              ? 'bg-amber-50/70 dark:bg-[#241E12] border-amber-400/70 dark:border-[#E5B94C]/60 shadow-xs'
              : 'bg-white dark:bg-[#1A1E26] border-slate-200/80 dark:border-white/[0.08]'
          }`}
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                  pendingTasks.length > 0
                    ? 'text-[#B45309] dark:text-[#E5B94C]'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {pendingTasks.length > 0 ? (
                  <AlertTriangle className="w-4 h-4" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>Pending Practice</span>
              </span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
                {pendingTasks.length > 0
                  ? `${pendingTasks.length} Pending Tasks`
                  : 'All On Track'}
              </span>
            </div>

            {pendingTasks.length > 0 ? (
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#1E293B] dark:text-white line-clamp-2">
                  Task {pendingTasks[0].stepIndex + 1} (Level {pendingTasks[0].level}):{' '}
                  {pendingTasks[0].taskText}
                </p>
                <p className="text-[11px] text-amber-800/80 dark:text-amber-200/80">
                  Complete last week&apos;s pending task first to unlock smooth progress.
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                No pending tasks from last week. You are ready to continue Level {activeLevel} practice.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenMenu('practice')}
            className="w-full h-9 px-4 rounded-xl bg-[#E5B94C] hover:bg-[#D4A73A] text-[#131314] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Continue Practice</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>

        {/* 2. LAB PRACTICE PROGRESS */}
        <article className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400">
                <Terminal className="w-4 h-4" />
                <span>Lab Practice Progress</span>
              </span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
                Target ≥ {PASSING_SCORE_THRESHOLD}%
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <p className="text-2xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                Level {activeLevel} · {activeScore}%
              </p>
              <span className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
                {levelSummary
                  ? `${levelSummary.submittedOrVerifiedCount}/${levelSummary.totalTasks} Tasks`
                  : 'Ready to Learn'}
              </span>
            </div>

            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#131314] overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-500"
                style={{ width: `${Math.min(100, activeScore)}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenMenu('practice')}
            className="h-9 px-4 rounded-xl border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Open Lab Workspace</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>

        {/* 3. IDS BRAIN GAME */}
        <article className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-3.5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] dark:text-[#E5B94C]">
                <Gamepad2 className="w-4 h-4" />
                <span>IDS Brain Game</span>
              </span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
                Accuracy {gameAccuracy}%
              </span>
            </div>

            <p className="text-lg font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
              Level {gameLevel} / 100
            </p>
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#131314] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#E5B94C]"
                style={{ width: `${Math.min(100, gameLevel)}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenMenu('games')}
            className="h-9 px-4 rounded-xl border border-[#E5B94C]/40 bg-[#E5B94C]/10 hover:bg-[#E5B94C]/20 text-[#92400E] dark:text-[#E5B94C] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Play Logic Game</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>

        {/* 4. TEXTBOOKS */}
        <article className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-3.5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <BookOpen className="w-4 h-4" />
                <span>School Textbooks</span>
              </span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
                {totalCatalogBooks} Books
              </span>
            </div>

            <p className="text-lg font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
              {booksOpenedCount > 0
                ? `${booksOpenedCount} Books Opened`
                : 'SD / SMP / SMA Collection'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400">
              Read official SD/MI, SMP/MTs, SMA/MA &amp; religious textbooks.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenMenu('library')}
            className="h-9 px-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Open Textbooks</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>

        {/* 5. ENGLISH LAB SCORE */}
        <article className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-3.5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400">
                <Languages className="w-4 h-4" />
                <span>English Lab</span>
              </span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
                {englishMastered} / {englishTotal} Dialogs
              </span>
            </div>

            <p className="text-lg font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
              Score: {englishScorePct} / 100
            </p>
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#131314] overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-500"
                style={{ width: `${englishScorePct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenMenu('english')}
            className="h-9 px-4 rounded-xl border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Practice English</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>

        {/* 6. EVALUATION QUIZ SCORE */}
        <article className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-3.5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C81E1E] dark:text-[#E5B94C]">
                <ClipboardCheck className="w-4 h-4" />
                <span>Level Quiz Score</span>
              </span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
                {activeLevel === 3
                  ? 'Tanpa Kuis · Ujian 2 Tugas'
                  : `${quizStats.count} Quizzes Done`}
              </span>
            </div>

            <p className="text-lg font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
              {activeLevel === 3
                ? 'Ujian Tahun Ke-1 (2 Tugas)'
                : quizStats.count > 0
                  ? `Average: ${quizStats.avgScore} / 100`
                  : 'No Quizzes Completed Yet'}
            </p>
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#131314] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#C81E1E] dark:bg-[#E5B94C]"
                style={{ width: `${Math.min(100, quizStats.avgScore)}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenMenu('practice')}
            className="h-9 px-4 rounded-xl border border-[#C81E1E]/40 dark:border-[#E5B94C]/40 bg-[#C81E1E]/10 dark:bg-[#E5B94C]/10 hover:bg-[#C81E1E]/20 dark:hover:bg-[#E5B94C]/20 text-[#B91C1C] dark:text-[#E5B94C] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>{activeLevel === 3 ? 'Open Year 1 Exam Tasks' : 'Take Quiz'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>
      </div>

      {/* Progres Latihan Mengetik */}
      <TypingProgressPanel
        student={currentStudent}
        actionLabel="Buka Latihan Mengetik"
        onAction={() => onOpenMenu('practice')}
      />

      {/* Bottom Strip: Learning Schedule */}
      <section className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CalendarClock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#1E293B] dark:text-white">
              Class Schedule · Batch {studentBatch} ({pcLabel})
            </p>
            <p className="text-[11px] font-mono text-slate-500 dark:text-neutral-400 truncate">
              {scheduleLabel}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenMenu('schedule')}
          className="h-9 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs font-semibold text-[#1E293B] dark:text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <span>View Schedule</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* Supplementary Quick Guide & Visual Hardware Simulator (Opsional Level 0–10) */}
      <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            <MonitorPlay className="w-3.5 h-3.5" />
            <span>Referensi Visual Lab · Opsional (Tidak Mengubah Tugas &amp; Nilai Level)</span>
          </div>
          <h3 className="text-base font-bold text-[#141414] dark:text-white">
            Simulasi Dasar PC &amp; Panduan Pelengkap · 16 Animasi + 165 Topik
          </h3>
          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] max-w-2xl">
            Buka simulasi interaktif perangkat keras (PC, Port USB/HDMI, Printer, Wi-Fi, Flashdisk) serta kartu panduan cepat Windows, Manajemen File, PDF, Internet, Keamanan Digital, MS Word &amp; PowerPoint.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setQuickGuideModal({ open: true, tab: 'simulations' })}
            className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <MonitorPlay className="w-3.5 h-3.5" />
            <span>Buka 16 Simulasi PC</span>
          </button>
          <button
            type="button"
            onClick={() => setQuickGuideModal({ open: true, tab: 'guides' })}
            className="h-9 px-3.5 rounded-xl bg-white dark:bg-[#1E1E1E] border border-[#E5E5E5] dark:border-[#333333] hover:border-emerald-500/50 text-[#141414] dark:text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Panduan Office &amp; Windows</span>
          </button>
        </div>
      </section>

      {flags.competencyPassport && passportOpen && (
        <CompetencyPassportModal
          key={activeAccountScope}
          student={currentStudent}
          fallbackName={studentName}
          viewerRole="student"
          onClose={() => setPassportOpen(false)}
          onSelectLevelPractice={() => onOpenMenu('practice')}
        />
      )}

      {quickGuideModal.open && (
        <Suspense fallback={null}>
          <EccQuickGuideModal
            open={quickGuideModal.open}
            initialTab={quickGuideModal.tab}
            onClose={() => setQuickGuideModal((prev) => ({ ...prev, open: false }))}
          />
        </Suspense>
      )}
    </div>
  );
};
