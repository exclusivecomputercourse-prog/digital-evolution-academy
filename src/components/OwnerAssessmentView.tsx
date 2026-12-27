import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  BookOpenCheck,
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  Eye,
  Gamepad2,
  Globe,
  Hand,
  Keyboard,
  Languages,
  MonitorPlay,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  ACCELERATE_TIERS,
  ACCELERATE_TIER_COUNT,
  computeAccelerateSummary,
  normalizeAccelerateProgress,
  resolveStudentLearningTrack,
} from '../data/accelerateData';
import {
  ACCELERATE_VIP_MODULES,
  VIP_MODULE_COUNT,
  normalizeVipProgress,
} from '../data/accelerateVipData';
import {
  validateAccelerateTierGrading,
} from '../utils/accelerateLogic';
import {
  validateVipModuleGrading,
} from '../utils/accelerateVipLogic';
import { inferBookMenuFromGradeClass } from '../data/libraryData';
import {
  BATCH_LIST,
  MAX_LEVEL,
  ONLINE_BATCH_NUMBER,
  PASSING_SCORE_THRESHOLD,
  TOTAL_LEVEL_COUNT,
  formatBatchLabel,
  getLevelMeta,
} from '../data/mockData';
import {
  AccelerateTierNumber,
  AccelerateVipModuleNumber,
  BatchNumber,
  LearningTrack,
  StudentRecord,
} from '../types/lms';
import {
  computeCumulativeLabPracticeScore,
  computeStudentAttendance,
  computeStudentAverageScore,
  getStudentLevelTaskSummary,
  getStudentTaskSubmissionsList,
} from '../utils/taskStatus';
import { useFeatureFlags } from '../config/featureFlags';
import { CompetencyPassportModal } from '../features/competency/CompetencyPassportModal';

interface OwnerAssessmentViewProps {
  students: StudentRecord[];
  onVerifyStudentTask: (
    studentId: string,
    level: number,
    stepIndex: number
  ) => void;
  onVerifyAllReadyTasks: (studentId: string) => void;
  onVerifyGraduation: (studentId: string) => void;
  onSetScore: (studentId: string, nextScore: number) => void;
  onBatchSetScore: (studentIds: string[], nextScore: number) => void;
  onResolveMentorHelp: (studentId: string) => void;
  onViewPublicReport: (studentId: string) => void;
  onPreviewStudent?: (studentId: string) => void;
  onChangeStudentLearningTrack?: (studentId: string, nextTrack: LearningTrack) => void;
  onGradeAccelerateTier?: (
    studentId: string,
    tier: AccelerateTierNumber,
    params: {
      score: string | number;
      pass: boolean;
      mentorReviewed?: boolean;
      mentorCriteriaChecked?: string[];
      feedback?: string;
      correctionReason?: string;
    }
  ) => { ok: boolean; error?: string } | void;
  onGradeVipModule?: (
    studentId: string,
    moduleNumber: AccelerateVipModuleNumber,
    params: {
      score: string | number;
      pass: boolean;
      mentorReviewed?: boolean;
      feedback?: string;
      correctionReason?: string;
    }
  ) => { ok: boolean; error?: string } | void;
}

type AssessmentFilterMode = 'all' | 'needs-verify' | 'has-mandiri';
type ScoreSectionTab = 'score-list' | 'progress-game';

function formatGameDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const OwnerAssessmentView: React.FC<OwnerAssessmentViewProps> = ({
  students,
  onVerifyStudentTask,
  onVerifyAllReadyTasks,
  onVerifyGraduation,
  onSetScore,
  onBatchSetScore,
  onResolveMentorHelp,
  onViewPublicReport,
  onPreviewStudent,
  onChangeStudentLearningTrack,
  onGradeAccelerateTier,
  onGradeVipModule,
}) => {
  const [sectionTab, setSectionTab] = useState<ScoreSectionTab>('score-list');
  const [gameModeTab, setGameModeTab] = useState<'offline' | 'online'>('offline');
  const [searchQuery, setSearchQuery] = useState('');
  const [batchFilter, setBatchFilter] = useState<BatchNumber | 'all'>('all');
  const [filterMode, setFilterMode] = useState<AssessmentFilterMode>('all');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null
  );
  const [passportStudentId, setPassportStudentId] = useState<string | null>(
    null
  );
  const flags = useFeatureFlags();
  const [scoreDrafts, setScoreDrafts] = useState<Record<string, string>>({});
  const [tierScoreDrafts, setTierScoreDrafts] = useState<Record<string, string>>({});
  const [tierFeedbackDrafts, setTierFeedbackDrafts] = useState<Record<string, string>>({});
  const [tierReviewedDrafts, setTierReviewedDrafts] = useState<Record<string, boolean>>({});
  const [tierMentorCriteriaDrafts, setTierMentorCriteriaDrafts] = useState<Record<string, string[]>>({});
  const [tierCorrectionReasonDrafts, setTierCorrectionReasonDrafts] = useState<Record<string, string>>({});
  const [tierGradeError, setTierGradeError] = useState<Record<string, string | null>>({});
  const [vipScoreDrafts, setVipScoreDrafts] = useState<Record<string, string>>({});
  const [vipFeedbackDrafts, setVipFeedbackDrafts] = useState<Record<string, string>>({});
  const [vipReviewedDrafts, setVipReviewedDrafts] = useState<Record<string, boolean>>({});
  const [vipCorrectionDrafts, setVipCorrectionDrafts] = useState<Record<string, string>>({});
  const [vipGradeError, setVipGradeError] = useState<Record<string, string | null>>({});
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const enrichedStudents = useMemo(() => {
    return students.map((student) => {
      const learningTrack = resolveStudentLearningTrack(student);
      const isAccelerate = learningTrack === 'accelerate';
      const isAccelerateVip = learningTrack === 'accelerate-vip';
      const accProgress = normalizeAccelerateProgress(student);
      const accSummary = computeAccelerateSummary(student);
      const vipProgress = normalizeVipProgress(student);
      const vipSubmittedCount = Object.values(vipProgress.modules).filter(
        (m) => m.status === 'submitted'
      ).length;
      const levelMeta = getLevelMeta(student.level);
      const taskSummary = getStudentLevelTaskSummary(student);
      const readySubmissions = getStudentTaskSubmissionsList(student).filter(
        (t) => t.status === 'siap_dinilai'
      );
      const quizEntries = Object.values(student.quizResults ?? {});
      const quizCount = quizEntries.length;
      const quizAvg =
        quizCount > 0
          ? Math.round(
              quizEntries.reduce((sum, q) => sum + q.score, 0) / quizCount
            )
          : 0;
      const gameLevel = student.gameProgress?.highestLevelCompleted ?? 0;
      const gameSolved = student.gameProgress?.totalSolved ?? 0;
      const gameAttempts = student.gameProgress?.totalAttempts ?? 0;
      const englishMasteredCount =
        student.gameProgress?.englishMasteredCount ?? 0;
      const englishScorePct = student.gameProgress?.englishScorePct ?? 0;
      const booksOpenedCount = student.gameProgress?.booksOpenedCount ?? 0;
      const attendance = computeStudentAttendance(student);
      const cumulativeLabScore = computeCumulativeLabPracticeScore(student);
      const averageScore = computeStudentAverageScore(
        student,
        attendance.percentage
      );
      const canGraduate = taskSummary.canGraduateLevel;
      const needsVerifyCount = isAccelerate
        ? accSummary.submittedCount + (student.helpRequest ? 1 : 0)
        : isAccelerateVip
          ? vipSubmittedCount + (student.helpRequest ? 1 : 0)
          : readySubmissions.length +
            (student.helpRequest ? 1 : 0) +
            (canGraduate ? 1 : 0);
      const hasMandiriActivity =
        gameAttempts > 0 ||
        quizCount > 0 ||
        englishMasteredCount > 0 ||
        booksOpenedCount > 0;
      const bookStageLabel = inferBookMenuFromGradeClass(
        `${student.schoolOrigin} ${student.gradeClass}`
      ).toUpperCase();

      return {
        student,
        learningTrack,
        isAccelerate,
        isAccelerateVip,
        accProgress,
        accSummary,
        vipProgress,
        vipSubmittedCount,
        levelMeta,
        taskSummary,
        readySubmissions,
        quizEntries,
        quizCount,
        quizAvg,
        gameLevel,
        gameSolved,
        gameAttempts,
        englishMasteredCount,
        englishScorePct,
        booksOpenedCount,
        attendance,
        cumulativeLabScore,
        averageScore,
        canGraduate,
        needsVerifyCount,
        hasMandiriActivity,
        bookStageLabel,
      };
    });
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedStudents.filter((item) => {
      if (batchFilter !== 'all' && item.student.batch !== batchFilter) {
        return false;
      }
      if (filterMode === 'needs-verify' && item.needsVerifyCount === 0) {
        return false;
      }
      if (filterMode === 'has-mandiri' && !item.hasMandiriActivity) {
        return false;
      }
      if (q) {
        const hay = `${item.student.name} ${item.student.studentCode} ${item.student.schoolOrigin} ${item.student.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enrichedStudents, batchFilter, filterMode, searchQuery]);

  const selectedItem = useMemo(
    () =>
      selectedStudentId
        ? enrichedStudents.find(
            (item) => item.student.id === selectedStudentId
          ) ?? null
        : null,
    [enrichedStudents, selectedStudentId]
  );

  const totals = useMemo(() => {
    const totalVerify = enrichedStudents.reduce(
      (sum, item) => sum + item.needsVerifyCount,
      0
    );
    const totalMandiriActive = enrichedStudents.filter(
      (item) => item.hasMandiriActivity
    ).length;
    const totalReadyGrad = enrichedStudents.filter(
      (item) => item.canGraduate
    ).length;
    return {
      totalStudents: enrichedStudents.length,
      totalVerify,
      totalMandiriActive,
      totalReadyGrad,
    };
  }, [enrichedStudents]);

  const upgradableFilteredIds = useMemo(
    () =>
      filteredStudents
        .filter((item) => !item.student.graduated && item.student.score < 100)
        .map((item) => item.student.id),
    [filteredStudents]
  );

  const offlineStudents = useMemo(
    () => students.filter((s) => s.learningMode !== 'online'),
    [students]
  );
  const onlineStudents = useMemo(
    () => students.filter((s) => s.learningMode === 'online'),
    [students]
  );
  const gamePlayedCount = useMemo(
    () =>
      students.filter(
        (s) =>
          (s.gameProgress?.highestLevelCompleted ?? 0) > 0 ||
          (s.gameProgress?.totalAttempts ?? 0) > 0
      ).length,
    [students]
  );
  const filteredGameStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students
      .filter((s) => {
        if (gameModeTab === 'online' && s.learningMode !== 'online') return false;
        if (gameModeTab === 'offline' && s.learningMode === 'online') return false;
        if (batchFilter !== 'all' && s.batch !== batchFilter) return false;
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.studentCode.toLowerCase().includes(q) ||
          (s.schoolOrigin ?? '').toLowerCase().includes(q)
        );
      })
      .sort(
        (a, b) =>
          (b.gameProgress?.highestLevelCompleted ?? 0) -
            (a.gameProgress?.highestLevelCompleted ?? 0) ||
          (b.gameProgress?.totalSolved ?? 0) - (a.gameProgress?.totalSolved ?? 0) ||
          a.name.localeCompare(b.name)
      );
  }, [students, gameModeTab, batchFilter, searchQuery]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
            IDS Owner Assessment · Lab Practice &amp; Self-Study
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white flex flex-wrap items-center gap-2.5">
            <span>Student Score</span>
            {totals.totalVerify > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500 text-white shadow-sm">
                <span>{totals.totalVerify} Needs Verification</span>
              </span>
            )}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-neutral-400">
            Summary of Lab Practice &amp; Public Self-Study scores per student. Click any row for details &amp; verification.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {sectionTab === 'score-list' && upgradableFilteredIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onBatchSetScore(upgradableFilteredIds, 100);
                setActionNotice(
                  `Score 100 applied to ${upgradableFilteredIds.length} students in the current filter.`
                );
              }}
              className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Set Score 100 ({upgradableFilteredIds.length})</span>
            </button>
          )}
        </div>
      </header>

      {/* Section Switcher: Score List | Progress Game */}
      <div
        role="tablist"
        aria-label="Student Score Sections"
        className="flex flex-wrap items-center gap-2 border-b border-slate-200/80 dark:border-white/[0.08] pb-3.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={sectionTab === 'score-list'}
          onClick={() => setSectionTab('score-list')}
          className={`h-9 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border transition-colors cursor-pointer ${
            sectionTab === 'score-list'
              ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
              : 'bg-white dark:bg-[#1A1E26] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10 hover:border-slate-300'
          }`}
        >
          <ClipboardCheck className="w-3.5 h-3.5" />
          <span>Score List</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
              sectionTab === 'score-list'
                ? 'bg-white/20 dark:bg-black/15'
                : 'bg-slate-100 dark:bg-white/10'
            }`}
          >
            {totals.totalStudents}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={sectionTab === 'progress-game'}
          onClick={() => setSectionTab('progress-game')}
          className={`h-9 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border transition-colors cursor-pointer ${
            sectionTab === 'progress-game'
              ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
              : 'bg-white dark:bg-[#1A1E26] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10 hover:border-slate-300'
          }`}
        >
          <Gamepad2 className="w-3.5 h-3.5" />
          <span>Progress Game</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
              sectionTab === 'progress-game'
                ? 'bg-white/20 dark:bg-black/15'
                : 'bg-slate-100 dark:bg-white/10'
            }`}
          >
            {gamePlayedCount}
          </span>
        </button>
      </div>

      {actionNotice && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-2">
          <span>{actionNotice}</span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="text-[11px] underline cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      {sectionTab === 'score-list' && (
        <>
          {/* Filter & Legend Bar */}
      <section className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, IDS code, school..."
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={batchFilter}
              onChange={(e) =>
                setBatchFilter(
                  e.target.value === 'all'
                    ? 'all'
                    : (Number(e.target.value) as BatchNumber)
                )
              }
              aria-label="Batch Filter"
              className="h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-semibold text-[#1E293B] dark:text-white"
            >
              <option value="all">All Batches</option>
              {BATCH_LIST.map((b) => (
                <option key={b} value={b}>
                  {formatBatchLabel(b)}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#131314] p-1 border border-slate-200/70 dark:border-white/10">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  filterMode === 'all'
                    ? 'bg-white dark:bg-[#232936] text-[#1E293B] dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-neutral-400'
                }`}
              >
                All ({totals.totalStudents})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('needs-verify')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  filterMode === 'needs-verify'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-500 dark:text-neutral-400'
                }`}
              >
                Needs Verification ({totals.totalVerify})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('has-mandiri')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  filterMode === 'has-mandiri'
                    ? 'bg-violet-600 text-white shadow-xs'
                    : 'text-slate-500 dark:text-neutral-400'
                }`}
              >
                Has Self-Study ({totals.totalMandiriActive})
              </button>
            </div>
          </div>
        </div>

        {/* Color Legend */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-2 border-t border-slate-100 dark:border-white/[0.06] text-[11px] text-slate-500 dark:text-neutral-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
            <span>Lab Level 0–{MAX_LEVEL} (Sky)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span>Lab Practice (Blue / Green if &ge;{PASSING_SCORE_THRESHOLD}%)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
            <span>IDS Brain Self-Study (Purple)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>Self-Study Quiz (Amber)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
            <span>Attendance (Teal)</span>
          </span>
        </div>
      </section>

      {/* Clean Compact List with Color-Coded Score Bars */}
      <section className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] overflow-hidden">
        {filteredStudents.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 dark:text-neutral-400">
            No students match the current filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {filteredStudents.map((item) => {
              const { student } = item;
              const labPassing = student.score >= PASSING_SCORE_THRESHOLD;
              const levelPct = Math.min(
                100,
                Math.max(0, Math.round((student.level / MAX_LEVEL) * 100))
              );
              const gamePct = Math.min(100, Math.round((item.gameLevel / 100) * 100));

              return (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => setSelectedStudentId(student.id)}
                  className="w-full text-left px-4 sm:px-5 py-3.5 hover:bg-slate-50/90 dark:hover:bg-white/[0.03] transition-colors flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-5 cursor-pointer"
                >
                  {/* Left: Identity */}
                  <div className="flex items-center gap-3 lg:w-52 xl:w-60 shrink-0 min-w-0">
                    {student.photoDataUrl ? (
                      <img
                        src={student.photoDataUrl}
                        alt={student.name}
                        className="w-9 h-9 rounded-xl object-cover border border-slate-200 dark:border-white/15 shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-xl bg-blue-600/15 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center justify-center shrink-0">
                        {student.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white truncate">
                          {student.name}
                        </p>
                        {item.isAccelerate && (
                          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/15 text-[#B45309] dark:text-[#E5B94C] border border-amber-500/35 shrink-0">
                            ACCEL
                          </span>
                        )}
                        <span
                          title="Average of 5 scores (Level, Practice, Game, Quiz, Attendance)"
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold shrink-0 ${
                            item.averageScore >= 80
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                              : item.averageScore >= 50
                                ? 'bg-amber-500/15 text-amber-700 dark:text-[#E5B94C] border border-amber-500/30'
                                : 'bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-neutral-200 border border-slate-300/60 dark:border-white/10'
                          }`}
                        >
                          Avg {item.averageScore}
                        </span>
                        {item.needsVerifyCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white shrink-0">
                            {item.needsVerifyCount}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-slate-500 dark:text-neutral-400 truncate">
                        {student.batch === ONLINE_BATCH_NUMBER || student.learningMode === 'online'
                          ? 'Online'
                          : `B${student.batch}·PC${String(student.pcNumber).padStart(2, '0')}`}{' '}
                        ·{' '}
                        {item.isAccelerateVip
                          ? `VIP Progress ${item.vipProgress.completedCount}/${VIP_MODULE_COUNT} (${item.vipProgress.progressPct}%)`
                          : item.isAccelerate
                            ? `Tier ${item.accSummary.activeTier}/${ACCELERATE_TIER_COUNT} · ${item.accSummary.passedCount}/4 Certs`
                            : `L${student.level} · ${item.taskSummary.verifiedCount}/${item.taskSummary.totalTasks} tasks`}
                      </p>
                    </div>
                  </div>

                  {/* Center: Color-Coded Score Bars */}
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 xl:gap-3 items-center min-w-0">
                    {/* Bar 1: Level Lab 0-10 OR Accelerate 4 Tiers OR Accelerate VIP Progress */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 dark:text-neutral-400 font-medium">
                          {item.isAccelerateVip
                            ? 'VIP Progress'
                            : item.isAccelerate
                              ? 'Accelerate Tiers'
                              : 'Lab Level'}
                        </span>
                        <span className="font-mono font-bold text-sky-600 dark:text-sky-400">
                          {item.isAccelerateVip
                            ? `${item.vipProgress.progressPct}% (${item.vipProgress.completedCount}/12)`
                            : item.isAccelerate
                              ? `${item.accSummary.passedCount}/${ACCELERATE_TIER_COUNT} Certs`
                              : `L${student.level}/${MAX_LEVEL}`}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-sky-500 transition-all"
                          style={{
                            width: `${
                              item.isAccelerateVip
                                ? item.vipProgress.progressPct
                                : item.isAccelerate
                                  ? Math.round((item.accSummary.passedCount / ACCELERATE_TIER_COUNT) * 100)
                                  : levelPct
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Bar 2: Lab Practice (Cumulative L0-L10 ~9.1%/level) OR Accelerate Tier Score OR VIP Mastery */}
                    {(() => {
                      const bar2Label = item.isAccelerateVip
                        ? 'VIP Mastery'
                        : item.isAccelerate
                          ? 'Tier Score'
                          : 'Lab Practice';
                      const bar2Value = item.isAccelerateVip
                        ? (item.vipProgress.certificateScore ?? item.vipProgress.progressPct)
                        : item.isAccelerate
                          ? item.accSummary.averageScorePct
                          : item.cumulativeLabScore;
                      const bar2Text =
                        item.isAccelerate && item.accSummary.averageScorePct === 0
                          ? '-'
                          : `${bar2Value}%`;
                      const bar2Title =
                        !item.isAccelerate && !item.isAccelerateVip
                          ? `Nilai kumulatif ${TOTAL_LEVEL_COUNT} level (L0–L10, ~9,1%/level): ${item.cumulativeLabScore}% · Skor Level aktif L${student.level}: ${student.score}%`
                          : undefined;

                      return (
                        <div className="space-y-1" title={bar2Title}>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-500 dark:text-neutral-400 font-medium truncate">
                              {bar2Label}
                            </span>
                            <span
                              className={`font-mono font-bold ${
                                bar2Value >= PASSING_SCORE_THRESHOLD
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-blue-600 dark:text-blue-400'
                              }`}
                            >
                              {bar2Text}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                bar2Value >= PASSING_SCORE_THRESHOLD
                                  ? 'bg-emerald-500'
                                  : 'bg-blue-500'
                              }`}
                              style={{
                                width: `${Math.min(100, Math.max(0, bar2Value))}%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })()}

                    {/* Bar 2: IDS Brain Self-Study */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 dark:text-neutral-400 font-medium">
                          IDS Brain
                        </span>
                        <span className="font-mono font-bold text-violet-600 dark:text-violet-400">
                          L{item.gameLevel}/100
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-violet-500 transition-all"
                          style={{ width: `${gamePct}%` }}
                        />
                      </div>
                    </div>

                    {/* Bar 3: Self-Study Quiz */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 dark:text-neutral-400 font-medium">
                          Self Quiz
                        </span>
                        <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                          {item.quizCount > 0 ? `${item.quizAvg}%` : '-'}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-amber-500 transition-all"
                          style={{
                            width: `${item.quizCount > 0 ? item.quizAvg : 0}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Bar 5: Attendance */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 dark:text-neutral-400 font-medium">
                          Attendance
                        </span>
                        <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                          {item.attendance.percentage}% ({item.attendance.attendedSessions}x)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-teal-500 transition-all"
                          style={{
                            width: `${Math.min(100, Math.max(0, item.attendance.percentage))}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right: Detail cue */}
                  <div className="hidden lg:flex items-center gap-1 text-[11px] font-semibold text-slate-400 dark:text-neutral-500 shrink-0">
                    <span>Detail</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
        </>
      )}

      {sectionTab === 'progress-game' && (
        <div className="space-y-5">
          {/* Search + Offline/Online Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter Student Mode in Progress Game"
              className="grid grid-cols-2 w-full sm:max-w-md gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={gameModeTab === 'offline'}
                onClick={() => setGameModeTab('offline')}
                className={`h-9 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  gameModeTab === 'offline'
                    ? 'bg-white dark:bg-[#1A1E26] text-[#1E293B] dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-neutral-400'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                <span>Offline Students ({offlineStudents.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={gameModeTab === 'online'}
                onClick={() => setGameModeTab('online')}
                className={`h-9 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  gameModeTab === 'online'
                    ? 'bg-white dark:bg-[#1A1E26] text-[#1E293B] dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-neutral-400'
                }`}
              >
                <Globe className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>Online Students ({onlineStudents.length})</span>
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student..."
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white"
              />
            </div>
          </div>

          {/* Progress Game Table */}
          <div className="bg-white dark:bg-[#1A1E26] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314]/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                    <th className="py-3.5 pl-4 pr-2 whitespace-nowrap">No</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Student Name</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">ID</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Batch</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Game Level (0–100)</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Accuracy / Solved</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Checkpoint Lv.50</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Checkpoint Lv.100</th>
                    <th className="py-3.5 pl-3 pr-4 whitespace-nowrap">Last Played</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                  {filteredGameStudents.length === 0 ? (
                    <tr>
                      <td
                        colSpan={9}
                        className="py-10 text-center text-xs text-slate-500 dark:text-neutral-400"
                      >
                        No students found in this category yet.
                      </td>
                    </tr>
                  ) : (
                    filteredGameStudents.map((stu, idx) => {
                      const gp = stu.gameProgress;
                      const lvl = gp?.highestLevelCompleted ?? 0;
                      const solved = gp?.totalSolved ?? 0;
                      const attempts = gp?.totalAttempts ?? 0;
                      const acc = attempts > 0 ? Math.round((solved / attempts) * 100) : 0;

                      return (
                        <tr
                          key={`gp-${stu.id}`}
                          className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors align-middle"
                        >
                          <td className="py-3 pl-4 pr-2 font-mono text-slate-400 tabular-nums">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-3 font-semibold text-[#1E293B] dark:text-white whitespace-nowrap">
                            {stu.name}
                          </td>
                          <td className="py-3 px-3 font-mono text-[11px] font-semibold text-[#C81E1E] dark:text-[#E5B94C] whitespace-nowrap">
                            {stu.studentCode}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap text-slate-600 dark:text-neutral-300">
                            {formatBatchLabel(stu.batch)}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap min-w-[160px]">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-[#131314] overflow-hidden">
                                <div
                                  className="h-full bg-violet-500 rounded-full"
                                  style={{ width: `${lvl}%` }}
                                />
                              </div>
                              <span className="font-mono text-[11px] font-bold text-[#1E293B] dark:text-white tabular-nums">
                                {lvl}/100
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-3 font-mono text-[11px] text-slate-600 dark:text-neutral-300 whitespace-nowrap tabular-nums">
                            {attempts > 0 ? `${acc}% (${solved}/${attempts})` : '-'}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap text-[11px]">
                            {gp?.level50CompletedAt ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
                                {formatGameDateTime(gp.level50CompletedAt)}
                              </span>
                            ) : (
                              <span className="text-slate-400 dark:text-neutral-500">
                                -
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap text-[11px]">
                            {gp?.level100CompletedAt ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold bg-amber-50 dark:bg-amber-950/40 text-[#B45309] dark:text-[#FCD34D]">
                                {formatGameDateTime(gp.level100CompletedAt)}
                              </span>
                            ) : (
                              <span className="text-slate-400 dark:text-neutral-500">
                                -
                              </span>
                            )}
                          </td>
                          <td className="py-3 pl-3 pr-4 font-mono text-[11px] text-slate-500 dark:text-neutral-400 whitespace-nowrap">
                            {gp?.lastPlayedAt ? formatGameDateTime(gp.lastPlayedAt) : '-'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detail Pop-Up Saat Baris Siswa Diklik */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Score Detail ${selectedItem.student.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
          onClick={() => setSelectedStudentId(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/15 shadow-2xl p-5 sm:p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-white/10">
              <div className="flex items-center gap-3 min-w-0">
                {selectedItem.student.photoDataUrl ? (
                  <img
                    src={selectedItem.student.photoDataUrl}
                    alt={selectedItem.student.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-white/15 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-blue-600/15 text-blue-600 dark:text-blue-400 font-bold text-sm flex items-center justify-center shrink-0">
                    {selectedItem.student.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white truncate">
                      {selectedItem.student.name}
                    </h2>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-500/15 text-[#B45309] dark:text-[#E5B94C] border border-amber-500/30">
                      Avg Score: {selectedItem.averageScore}/100
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-neutral-400">
                    {selectedItem.student.studentCode} · Batch{' '}
                    {selectedItem.student.batch} · PC-
                    {String(selectedItem.student.pcNumber).padStart(2, '0')} ·
                    Level {selectedItem.student.level} (
                    {selectedItem.levelMeta.title})
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStudentId(null)}
                aria-label="Close student detail"
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Help & Report Quick Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-neutral-400">
                <Users className="w-3.5 h-3.5" />
                <span>
                  {selectedItem.student.schoolOrigin || 'IDS Student'} ·{' '}
                  {selectedItem.student.gradeClass || '-'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {onChangeStudentLearningTrack && (
                  <select
                    aria-label={`Track mode for ${selectedItem.student.name}`}
                    value={selectedItem.learningTrack}
                    onChange={(e) =>
                      onChangeStudentLearningTrack(
                        selectedItem.student.id,
                        e.target.value as LearningTrack
                      )
                    }
                    className={`h-8 px-2.5 rounded-lg border text-xs font-bold cursor-pointer focus:outline-none ${
                      selectedItem.isAccelerateVip
                        ? 'bg-purple-50 dark:bg-[#241A36] border-purple-300/80 dark:border-purple-400/45 text-purple-800 dark:text-purple-300'
                        : selectedItem.isAccelerate
                          ? 'bg-amber-50 dark:bg-[#2A2112] border-amber-300/80 dark:border-[#E5B94C]/45 text-[#B45309] dark:text-[#E5B94C]'
                          : 'bg-slate-100 dark:bg-[#252830] border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    <option value="regular" className="bg-white text-slate-900 dark:bg-[#1E1F20] dark:text-slate-100 font-semibold">
                      Track: Regular (L0–10)
                    </option>
                    <option value="accelerate" className="bg-white text-slate-900 dark:bg-[#1E1F20] dark:text-slate-100 font-semibold">
                      Track: Accelerate (4 Tiers)
                    </option>
                    <option value="accelerate-vip" className="bg-white text-slate-900 dark:bg-[#1E1F20] dark:text-slate-100 font-semibold">
                      Track: Accelerate VIP (12 Modul)
                    </option>
                  </select>
                )}
                {selectedItem.student.helpRequest && (
                  <button
                    type="button"
                    onClick={() => onResolveMentorHelp(selectedItem.student.id)}
                    className="h-8 px-3 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Hand className="w-3.5 h-3.5" />
                    <span>Help Resolved ✓</span>
                  </button>
                )}
                {flags.competencyPassport && (
                  <button
                    type="button"
                    onClick={() => setPassportStudentId(selectedItem.student.id)}
                    className="h-8 px-3 rounded-lg border border-[#C81E1E]/40 dark:border-[#E5B94C]/45 bg-[#C81E1E]/10 dark:bg-[#E5B94C]/10 hover:bg-[#C81E1E]/20 dark:hover:bg-[#E5B94C]/20 text-xs font-semibold text-[#B91C1C] dark:text-[#E5B94C] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <BookOpenCheck className="w-3.5 h-3.5" />
                    <span>Paspor Kompetensi</span>
                  </button>
                )}
                {onPreviewStudent && (
                  <button
                    type="button"
                    onClick={() => onPreviewStudent(selectedItem.student.id)}
                    className="h-8 px-3 rounded-lg border border-amber-300/80 dark:border-[#E5B94C]/45 bg-amber-50 dark:bg-[#E5B94C]/10 hover:bg-amber-100 dark:hover:bg-[#E5B94C]/20 text-xs font-semibold text-amber-800 dark:text-[#E5B94C] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview Siswa</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onViewPublicReport(selectedItem.student.id)}
                  className="h-8 px-3 rounded-lg bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Public Report</span>
                </button>
              </div>
            </div>

            {/* Modal Body: Accelerate 4-Tier Exam Grading OR Regular Two-Pillar Detail */}
            {selectedItem.isAccelerate ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
                    Accelerate SMA · 4 Tier Competency Exams ({selectedItem.accSummary.passedCount}/4 Passed)
                  </h3>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
                    Google Workspace + 4 Certificates Track
                  </span>
                </div>

                <div className="space-y-3">
                  {ACCELERATE_TIERS.map((tierDef) => {
                    const sub = selectedItem.accProgress.tiers[tierDef.tier];
                    const draftKey = `${selectedItem.student.id}-T${tierDef.tier}`;
                    const scoreVal =
                      tierScoreDrafts[draftKey] ??
                      (typeof sub?.score === 'number' ? String(sub.score) : '');
                    const feedbackVal =
                      tierFeedbackDrafts[draftKey] ?? sub?.mentorFeedback ?? '';
                    const reviewedVal =
                      tierReviewedDrafts[draftKey] ?? Boolean(sub?.mentorReviewed);
                    const mentorCriteriaVal =
                      tierMentorCriteriaDrafts[draftKey] ??
                      sub?.mentorCriteriaChecked ??
                      [];
                    const correctionReasonVal =
                      tierCorrectionReasonDrafts[draftKey] ?? '';
                    const isPassed = sub?.status === 'passed';
                    const isSubmitted = sub?.status === 'submitted';
                    const isNeedsRevision = sub?.status === 'needs_revision';
                    const displayEvidence = sub?.verifiedSnapshot ?? sub;

                    const passEligibility = validateAccelerateTierGrading(
                      selectedItem.accProgress,
                      tierDef.tier,
                      {
                        scoreInput: scoreVal,
                        pass: true,
                        mentorReviewed: reviewedVal,
                        mentorCriteriaChecked: mentorCriteriaVal,
                        feedback: feedbackVal.trim() || undefined,
                        correctionReason: correctionReasonVal.trim() || undefined,
                      }
                    );

                    return (
                      <div
                        key={draftKey}
                        className={`rounded-xl border p-4 space-y-3 ${
                          isPassed
                            ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300/80 dark:border-emerald-500/35'
                            : isSubmitted
                              ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300/80 dark:border-[#E5B94C]/40'
                              : isNeedsRevision
                                ? 'bg-rose-50/40 dark:bg-rose-950/15 border-rose-300/80 dark:border-rose-500/35'
                                : 'bg-slate-50/80 dark:bg-[#131314] border-slate-200/70 dark:border-white/[0.06]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold text-[#1E293B] dark:text-white">
                              Tier {tierDef.tier} · {tierDef.title}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-neutral-400">
                              Student Self-Check: {sub?.checklistDone?.length ?? 0}/{tierDef.criteria.length} · Mentor Check: {mentorCriteriaVal.length}/{tierDef.criteria.length} · Cert: {tierDef.certificateTitle}
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              isPassed
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : isSubmitted
                                  ? 'bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
                                  : isNeedsRevision
                                    ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                                    : 'bg-slate-200/80 dark:bg-white/10 text-slate-600 dark:text-neutral-300'
                            }`}
                          >
                            {isPassed && typeof sub?.score === 'number'
                              ? `Passed (${sub.score}%) · Cert ${tierDef.tier} Active`
                              : isSubmitted
                                ? 'Submitted · Needs Review'
                                : isNeedsRevision
                                  ? `Needs Revision${typeof sub?.score === 'number' ? ` (${sub.score}%)` : ''}`
                                  : sub?.status === 'in_progress'
                                    ? 'In Progress'
                                    : 'Not Started'}
                          </span>
                        </div>

                        <div className="rounded-lg bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200/80 dark:border-sky-500/30 px-3 py-2 space-y-1 text-[11px] text-sky-900 dark:text-sky-200">
                          <div className="font-bold">
                            Panduan Cek Cepat Mentor — Tier {tierDef.tier}:
                          </div>
                          <ul className="list-disc pl-4 space-y-0.5">
                            {tierDef.mentorCheckpoints.map((cp, idx) => (
                              <li key={`${draftKey}-cp-${idx}`}>{cp}</li>
                            ))}
                          </ul>
                          {tierDef.tier === 2 && (
                            <p className="pt-0.5 text-amber-800 dark:text-[#FCD34D]">
                              <strong>Wajib Cek Tab Uji:</strong> Pastikan 24 rumus <code>ISFORMULA</code> di tab <code>Uji</code>, <code>Stok</code>, <code>Rekap</code>, <code>Pivot</code> &amp; <code>Dasbor</code> bernilai benar.
                            </p>
                          )}
                        </div>

                        {(displayEvidence?.workUrl ||
                          displayEvidence?.secondaryUrl ||
                          displayEvidence?.notes ||
                          displayEvidence?.captureDataUrl) && (
                          <div className="rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200/70 dark:border-white/10 p-3 space-y-1.5 text-[11px]">
                            {sub?.verifiedSnapshot && (
                              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                                Verified Frozen Evidence Snapshot (Locked)
                              </div>
                            )}
                            {displayEvidence.workUrl && (
                              <div>
                                <span className="text-slate-400">
                                  {tierDef.primaryUrlLabel.replace(/\s*\*$/, '')}:{' '}
                                </span>
                                <a
                                  href={displayEvidence.workUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sky-600 dark:text-sky-400 underline break-all"
                                >
                                  {displayEvidence.workUrl}
                                </a>
                              </div>
                            )}
                            {displayEvidence.secondaryUrl && (
                              <div>
                                <span className="text-slate-400">
                                  {tierDef.secondaryUrlLabel}:{' '}
                                </span>
                                <a
                                  href={displayEvidence.secondaryUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sky-600 dark:text-sky-400 underline break-all"
                                >
                                  {displayEvidence.secondaryUrl}
                                </a>
                              </div>
                            )}
                            {displayEvidence.notes && (
                              <p className="text-slate-600 dark:text-neutral-300">
                                <strong>Note:</strong> {displayEvidence.notes}
                              </p>
                            )}
                            {displayEvidence.captureDataUrl && (
                              <img
                                src={displayEvidence.captureDataUrl}
                                alt={`Tier ${tierDef.tier} proof`}
                                className="max-h-32 rounded-lg border border-slate-200 dark:border-white/10 object-contain"
                              />
                            )}
                          </div>
                        )}

                        {sub?.revisionStatus && sub.revisionStatus !== 'none' && (
                          <div className="rounded-lg bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200 dark:border-sky-500/30 p-3 space-y-1 text-[11px]">
                            <div className="font-bold text-sky-700 dark:text-sky-300">
                              Post-Pass Student Revision ({sub.revisionStatus}) — Isolated from Certified Snapshot
                            </div>
                            {sub.revisionWorkUrl && (
                              <div>
                                <span className="text-slate-400">Revision URL: </span>
                                <a
                                  href={sub.revisionWorkUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sky-600 dark:text-sky-400 underline break-all"
                                >
                                  {sub.revisionWorkUrl}
                                </a>
                              </div>
                            )}
                            {sub.revisionNotes && (
                              <p className="text-slate-600 dark:text-neutral-300">{sub.revisionNotes}</p>
                            )}
                          </div>
                        )}

                        {onGradeAccelerateTier && (
                          <div className="space-y-2.5 pt-1">
                            {/* Separate Mentor Criteria Checkboxes */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {tierDef.criteria.map((c) => {
                                const mChecked = mentorCriteriaVal.includes(c.id);
                                return (
                                  <label
                                    key={`${draftKey}-m-${c.id}`}
                                    className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-neutral-300 cursor-pointer"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={mChecked}
                                      onChange={(e) => {
                                        const next = e.target.checked
                                          ? [...mentorCriteriaVal, c.id]
                                          : mentorCriteriaVal.filter((id) => id !== c.id);
                                        setTierMentorCriteriaDrafts((prev) => ({
                                          ...prev,
                                          [draftKey]: next,
                                        }));
                                      }}
                                      className="rounded border-slate-300"
                                    />
                                    <span className="truncate">Mentor Check: {c.title}</span>
                                  </label>
                                );
                              })}
                            </div>

                            <label className="flex items-center gap-2 text-[11px] font-semibold text-[#1E293B] dark:text-neutral-200 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={reviewedVal}
                                onChange={(e) =>
                                  setTierReviewedDrafts((prev) => ({
                                    ...prev,
                                    [draftKey]: e.target.checked,
                                  }))
                                }
                                className="rounded border-slate-300"
                              />
                              <span>
                                Saya telah memeriksa bukti pekerjaan &amp; kriteria Tier {tierDef.tier} secara langsung
                              </span>
                            </label>

                            {isPassed && (
                              <input
                                type="text"
                                value={correctionReasonVal}
                                onChange={(e) =>
                                  setTierCorrectionReasonDrafts((prev) => ({
                                    ...prev,
                                    [draftKey]: e.target.value,
                                  }))
                                }
                                placeholder="Wajib isi alasan koreksi jika mengubah nilai Tier yang sudah lulus..."
                                className="w-full h-8 px-2.5 rounded-lg bg-white dark:bg-[#1A1E26] border border-amber-300 dark:border-[#E5B94C]/40 text-xs text-[#1E293B] dark:text-white"
                              />
                            )}

                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                placeholder="0-100"
                                value={scoreVal}
                                onChange={(e) => {
                                  setTierScoreDrafts((prev) => ({
                                    ...prev,
                                    [draftKey]: e.target.value,
                                  }));
                                  setTierGradeError((prev) => ({
                                    ...prev,
                                    [draftKey]: null,
                                  }));
                                }}
                                aria-label={`Tier ${tierDef.tier} score`}
                                className="w-20 h-8 px-2 rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/10 text-xs font-mono text-center text-[#1E293B] dark:text-white"
                              />
                              <input
                                type="text"
                                value={feedbackVal}
                                onChange={(e) =>
                                  setTierFeedbackDrafts((prev) => ({
                                    ...prev,
                                    [draftKey]: e.target.value,
                                  }))
                                }
                                placeholder="Mentor feedback..."
                                className="flex-1 min-w-[160px] h-8 px-2.5 rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const saveValidation = validateAccelerateTierGrading(
                                    selectedItem.accProgress,
                                    tierDef.tier,
                                    {
                                      scoreInput: scoreVal,
                                      pass: false,
                                      mentorReviewed: reviewedVal,
                                      mentorCriteriaChecked: mentorCriteriaVal,
                                      feedback: feedbackVal.trim() || undefined,
                                      correctionReason: correctionReasonVal.trim() || undefined,
                                    }
                                  );
                                  if (!saveValidation.valid || saveValidation.parsedScore === undefined) {
                                    setTierGradeError((prev) => ({
                                      ...prev,
                                      [draftKey]: saveValidation.error ?? 'Nilai tidak valid.',
                                    }));
                                    return;
                                  }
                                  const res = onGradeAccelerateTier(
                                    selectedItem.student.id,
                                    tierDef.tier,
                                    {
                                      score: saveValidation.parsedScore,
                                      pass: false,
                                      mentorReviewed: reviewedVal,
                                      mentorCriteriaChecked: mentorCriteriaVal,
                                      feedback: feedbackVal.trim() || undefined,
                                      correctionReason: correctionReasonVal.trim() || undefined,
                                    }
                                  );
                                  if (res && !res.ok) {
                                    setTierGradeError((prev) => ({
                                      ...prev,
                                      [draftKey]: res.error ?? 'Gagal menyimpan nilai.',
                                    }));
                                    return;
                                  }
                                  setTierGradeError((prev) => ({ ...prev, [draftKey]: null }));
                                  setActionNotice(
                                    `Tier ${tierDef.tier} score (${saveValidation.parsedScore}%) saved for ${selectedItem.student.name}.`
                                  );
                                }}
                                className="h-8 px-2.5 rounded-lg bg-slate-800 dark:bg-white/15 hover:bg-slate-900 dark:hover:bg-white/25 text-white text-[11px] font-semibold cursor-pointer"
                              >
                                Save Score
                              </button>
                              <button
                                type="button"
                                disabled={!passEligibility.valid}
                                title={passEligibility.error ?? `Approve & issue Certificate ${tierDef.tier}`}
                                onClick={() => {
                                  if (!passEligibility.valid || passEligibility.parsedScore === undefined) {
                                    setTierGradeError((prev) => ({
                                      ...prev,
                                      [draftKey]: passEligibility.error ?? 'Syarat kelulusan Tier belum terpenuhi.',
                                    }));
                                    return;
                                  }
                                  const res = onGradeAccelerateTier(
                                    selectedItem.student.id,
                                    tierDef.tier,
                                    {
                                      score: passEligibility.parsedScore,
                                      pass: true,
                                      mentorReviewed: reviewedVal,
                                      mentorCriteriaChecked: mentorCriteriaVal,
                                      feedback: feedbackVal.trim() || undefined,
                                      correctionReason: correctionReasonVal.trim() || undefined,
                                    }
                                  );
                                  if (res && !res.ok) {
                                    setTierGradeError((prev) => ({
                                      ...prev,
                                      [draftKey]: res.error ?? 'Gagal meluluskan Tier.',
                                    }));
                                    return;
                                  }
                                  setTierGradeError((prev) => ({ ...prev, [draftKey]: null }));
                                  setActionNotice(
                                    `Tier ${tierDef.tier} passed (${passEligibility.parsedScore}%) & Certificate ${tierDef.tier} issued for ${selectedItem.student.name}.`
                                  );
                                }}
                                className={`h-8 px-3 rounded-lg text-[11px] font-bold transition-colors ${
                                  passEligibility.valid
                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                                    : 'bg-slate-200 dark:bg-white/10 text-slate-400 dark:text-neutral-500 cursor-not-allowed'
                                }`}
                              >
                                Pass &amp; Issue Cert {tierDef.tier} ✓
                              </button>
                            </div>

                            {(tierGradeError[draftKey] || !passEligibility.valid) && (
                              <p className="text-[11px] text-rose-600 dark:text-rose-400">
                                {tierGradeError[draftKey] ?? passEligibility.error}
                              </p>
                            )}

                            {sub?.correctionHistory && sub.correctionHistory.length > 0 && (
                              <div className="rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200/70 dark:border-white/10 p-2.5 space-y-1 text-[10px] text-slate-500 dark:text-neutral-400">
                                <div className="font-bold uppercase tracking-wider">Riwayat Koreksi Nilai:</div>
                                {sub.correctionHistory.map((corr, cIdx) => (
                                  <div key={`${draftKey}-corr-${cIdx}`}>
                                    {corr.previousScore ?? '-'}% ({corr.previousStatus}) → {corr.newScore}% ({corr.newStatus}) · Alasan: {corr.reason}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : selectedItem.isAccelerateVip ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
                    Accelerate VIP · 12 Modul Spreadsheet Progress ({selectedItem.vipProgress.completedCount}/12 · {selectedItem.vipProgress.progressPct}%)
                  </h3>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
                    {selectedItem.vipProgress.graduated
                      ? `Graduated ✓ (${selectedItem.vipProgress.certificateScore ?? '-'}%)`
                      : `Active: Modul ${selectedItem.vipProgress.activeModule}`}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {ACCELERATE_VIP_MODULES.map((modDef) => {
                    const sub = selectedItem.vipProgress.modules[modDef.moduleNumber];
                    const draftKey = `${selectedItem.student.id}-VIP-M${modDef.moduleNumber}`;
                    const scoreVal =
                      vipScoreDrafts[draftKey] ??
                      (typeof sub?.score === 'number' ? String(sub.score) : '');
                    const feedbackVal =
                      vipFeedbackDrafts[draftKey] ?? sub?.mentorFeedback ?? '';
                    const reviewedVal =
                      vipReviewedDrafts[draftKey] ?? Boolean(sub?.mentorReviewed);
                    const correctionVal = vipCorrectionDrafts[draftKey] ?? '';
                    const isPassed = sub?.status === 'passed';
                    const isSubmitted = sub?.status === 'submitted';
                    const isNeedsRevision = sub?.status === 'needs_revision';
                    const displayEvidence = sub?.verifiedSnapshot ?? sub;

                    const passEligibility = validateVipModuleGrading({
                      progress: selectedItem.vipProgress,
                      moduleNumber: modDef.moduleNumber,
                      score: scoreVal,
                      pass: true,
                      mentorReviewed: reviewedVal,
                      correctionReason: correctionVal.trim() || undefined,
                    });

                    return (
                      <div
                        key={draftKey}
                        className={`rounded-xl border p-3.5 space-y-2.5 ${
                          isPassed
                            ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300/80 dark:border-emerald-500/35'
                            : isSubmitted
                              ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300/80 dark:border-[#E5B94C]/40'
                              : isNeedsRevision
                                ? 'bg-rose-50/40 dark:bg-rose-950/15 border-rose-300/80 dark:border-rose-500/35'
                                : 'bg-slate-50/80 dark:bg-[#131314] border-slate-200/70 dark:border-white/[0.06]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold text-[#1E293B] dark:text-white">
                              {modDef.code} · {modDef.shortTitle} ({modDef.sheetName})
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-neutral-400">
                              {modDef.phase} · {modDef.sessionLabel}
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              isPassed
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : isSubmitted
                                  ? 'bg-amber-100 dark:bg-amber-950/60 text-[#B45309] dark:text-[#E5B94C]'
                                  : isNeedsRevision
                                    ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                                    : 'bg-slate-200/70 dark:bg-white/10 text-slate-500 dark:text-neutral-400'
                            }`}
                          >
                            {isPassed
                              ? `Passed (${sub?.verifiedSnapshot?.score ?? sub?.score}%)`
                              : isSubmitted
                                ? 'Pending Mentor Review'
                                : isNeedsRevision
                                  ? `Needs Revision (${typeof sub?.score === 'number' ? `${sub.score}%` : '-'})`
                                  : 'Not Submitted'}
                          </span>
                        </div>

                        {displayEvidence?.workUrl ? (
                          <div className="rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200/70 dark:border-white/10 p-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <div className="min-w-0 space-y-0.5">
                              <a
                                href={displayEvidence.workUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-bold text-sky-600 dark:text-sky-400 hover:underline break-all"
                              >
                                <ExternalLink className="w-3 h-3 shrink-0" />
                                <span>{displayEvidence.workUrl}</span>
                              </a>
                              {displayEvidence.notes && (
                                <p className="text-slate-600 dark:text-neutral-300">
                                  Catatan: {displayEvidence.notes}
                                </p>
                              )}
                            </div>
                            {displayEvidence.captureDataUrl && (
                              <a
                                href={displayEvidence.captureDataUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 underline shrink-0"
                              >
                                Lihat Screenshot
                              </a>
                            )}
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-400 italic">
                            Siswa belum menyetor tautan Google Sheets modul ini.
                          </p>
                        )}

                        {onGradeVipModule && (
                          <div className="space-y-2 pt-1">
                            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-neutral-200 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={reviewedVal}
                                onChange={(e) => {
                                  setVipReviewedDrafts((prev) => ({
                                    ...prev,
                                    [draftKey]: e.target.checked,
                                  }));
                                  setVipGradeError((prev) => ({ ...prev, [draftKey]: null }));
                                }}
                                className="rounded border-slate-300"
                              />
                              <span>
                                Saya telah memeriksa sheet {modDef.sheetName} &amp; rumus siswa langsung
                              </span>
                            </label>

                            {isPassed && (
                              <input
                                type="text"
                                value={correctionVal}
                                onChange={(e) =>
                                  setVipCorrectionDrafts((prev) => ({
                                    ...prev,
                                    [draftKey]: e.target.value,
                                  }))
                                }
                                placeholder="Wajib isi alasan koreksi jika mengubah nilai Modul yang sudah lulus..."
                                className="w-full h-8 px-2.5 rounded-lg bg-white dark:bg-[#1A1E26] border border-amber-300 dark:border-[#E5B94C]/40 text-xs text-[#1E293B] dark:text-white"
                              />
                            )}

                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                placeholder="0-100"
                                value={scoreVal}
                                onChange={(e) => {
                                  setVipScoreDrafts((prev) => ({
                                    ...prev,
                                    [draftKey]: e.target.value,
                                  }));
                                  setVipGradeError((prev) => ({ ...prev, [draftKey]: null }));
                                }}
                                aria-label={`VIP Module ${modDef.moduleNumber} score`}
                                className="w-20 h-8 px-2 rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/10 text-xs font-mono text-center text-[#1E293B] dark:text-white"
                              />
                              <input
                                type="text"
                                value={feedbackVal}
                                onChange={(e) =>
                                  setVipFeedbackDrafts((prev) => ({
                                    ...prev,
                                    [draftKey]: e.target.value,
                                  }))
                                }
                                placeholder="Feedback Mentor..."
                                className="flex-1 min-w-[160px] h-8 px-2.5 rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const saveCheck = validateVipModuleGrading({
                                    progress: selectedItem.vipProgress,
                                    moduleNumber: modDef.moduleNumber,
                                    score: scoreVal,
                                    pass: false,
                                    mentorReviewed: reviewedVal,
                                    correctionReason: correctionVal.trim() || undefined,
                                  });
                                  if (!saveCheck.valid || saveCheck.numericScore === undefined) {
                                    setVipGradeError((prev) => ({
                                      ...prev,
                                      [draftKey]: saveCheck.error ?? 'Nilai tidak valid.',
                                    }));
                                    return;
                                  }
                                  const res = onGradeVipModule(
                                    selectedItem.student.id,
                                    modDef.moduleNumber,
                                    {
                                      score: saveCheck.numericScore,
                                      pass: false,
                                      mentorReviewed: reviewedVal,
                                      feedback: feedbackVal.trim() || undefined,
                                      correctionReason: correctionVal.trim() || undefined,
                                    }
                                  );
                                  if (res && !res.ok) {
                                    setVipGradeError((prev) => ({
                                      ...prev,
                                      [draftKey]: res.error ?? 'Gagal menyimpan nilai.',
                                    }));
                                    return;
                                  }
                                  setVipGradeError((prev) => ({ ...prev, [draftKey]: null }));
                                  setActionNotice(
                                    `${modDef.code} score (${saveCheck.numericScore}%) saved as Needs Revision for ${selectedItem.student.name}.`
                                  );
                                }}
                                className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1A1E26] text-[11px] font-semibold text-slate-700 dark:text-neutral-200 cursor-pointer"
                              >
                                Save Score
                              </button>
                              <button
                                type="button"
                                disabled={!passEligibility.valid}
                                onClick={() => {
                                  if (!passEligibility.valid || passEligibility.numericScore === undefined) {
                                    setVipGradeError((prev) => ({
                                      ...prev,
                                      [draftKey]: passEligibility.error ?? 'Syarat kelulusan belum terpenuhi.',
                                    }));
                                    return;
                                  }
                                  const res = onGradeVipModule(
                                    selectedItem.student.id,
                                    modDef.moduleNumber,
                                    {
                                      score: passEligibility.numericScore,
                                      pass: true,
                                      mentorReviewed: reviewedVal,
                                      feedback: feedbackVal.trim() || undefined,
                                      correctionReason: correctionVal.trim() || undefined,
                                    }
                                  );
                                  if (res && !res.ok) {
                                    setVipGradeError((prev) => ({
                                      ...prev,
                                      [draftKey]: res.error ?? 'Gagal meluluskan modul.',
                                    }));
                                    return;
                                  }
                                  setVipGradeError((prev) => ({ ...prev, [draftKey]: null }));
                                  setActionNotice(
                                    modDef.moduleNumber === 12
                                      ? `Tugas Akhir passed (${passEligibility.numericScore}%) & Accelerate VIP Certificate issued for ${selectedItem.student.name}.`
                                      : `${modDef.code} passed (${passEligibility.numericScore}%) — next module unlocked for ${selectedItem.student.name}.`
                                  );
                                }}
                                className={`h-8 px-3 rounded-lg text-[11px] font-bold transition-colors ${
                                  passEligibility.valid
                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                                    : 'bg-slate-200 dark:bg-white/10 text-slate-400 dark:text-neutral-500 cursor-not-allowed'
                                }`}
                              >
                                {modDef.moduleNumber === 12
                                  ? 'Pass Tugas Akhir & Issue Cert ✓'
                                  : `Pass ${modDef.code} ✓`}
                              </button>
                            </div>

                            {(vipGradeError[draftKey] || !passEligibility.valid) && sub && (
                              <p className="text-[11px] text-rose-600 dark:text-rose-400">
                                {vipGradeError[draftKey] ?? passEligibility.error}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Pillar 1: Lab Practice */}
              <div className="rounded-xl bg-slate-50/80 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400">
                    <MonitorPlay className="w-3.5 h-3.5" />
                    <span>1. Lab Practice (L{selectedItem.student.level})</span>
                  </span>
                  <span className="text-xs font-mono font-bold text-[#1E293B] dark:text-white">
                    {selectedItem.cumulativeLabScore}% Total (L{selectedItem.student.level}: {selectedItem.student.score}%)
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200/70 dark:border-white/[0.06] px-2 py-2">
                    <p className="text-[10px] text-slate-400">Passed Tasks</p>
                    <p className="text-xs font-mono font-bold text-[#1E293B] dark:text-white mt-0.5">
                      {selectedItem.taskSummary.verifiedCount}/
                      {selectedItem.taskSummary.totalTasks}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200/70 dark:border-white/[0.06] px-2 py-2">
                    <p className="text-[10px] text-slate-400 inline-flex items-center gap-0.5 justify-center">
                      <Keyboard className="w-3 h-3" /> Typing
                    </p>
                    <p className="text-xs font-mono font-bold text-[#1E293B] dark:text-white mt-0.5">
                      {selectedItem.student.bestTypingWpm ?? 0} WPM
                    </p>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200/70 dark:border-white/[0.06] px-2 py-2">
                    <p className="text-[10px] text-slate-400">Attended</p>
                    <p className="text-xs font-mono font-bold text-[#1E293B] dark:text-white mt-0.5">
                      {selectedItem.attendance.attendedSessions}x
                    </p>
                  </div>
                </div>

                {selectedItem.readySubmissions.length > 0 && (
                  <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                        {selectedItem.readySubmissions.length} Tasks Ready for Review
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onVerifyAllReadyTasks(selectedItem.student.id)
                        }
                        className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 underline cursor-pointer"
                      >
                        Verify All ✓
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {selectedItem.readySubmissions.map((sub) => (
                        <div
                          key={`${selectedItem.student.id}-L${sub.level}-S${sub.stepIndex}`}
                          className="flex items-center justify-between gap-2 text-[11px]"
                        >
                          <span className="text-slate-700 dark:text-slate-200 truncate">
                            L{sub.level} Task {sub.stepIndex + 1}:{' '}
                            {sub.taskText}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onVerifyStudentTask(
                                selectedItem.student.id,
                                sub.level,
                                sub.stepIndex
                              )
                            }
                            className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-semibold shrink-0 cursor-pointer"
                          >
                            Pass ✓
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={
                      scoreDrafts[selectedItem.student.id] ??
                      String(selectedItem.student.score ?? 0)
                    }
                    onChange={(e) =>
                      setScoreDrafts((prev) => ({
                        ...prev,
                        [selectedItem.student.id]: e.target.value,
                      }))
                    }
                    aria-label={`Score ${selectedItem.student.name}`}
                    className="w-16 h-8 px-2 rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/10 text-xs font-mono text-center text-[#1E293B] dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const raw =
                        scoreDrafts[selectedItem.student.id] ??
                        String(selectedItem.student.score ?? 0);
                      const parsed = Math.max(
                        0,
                        Math.min(100, Number(raw) || 0)
                      );
                      onSetScore(selectedItem.student.id, parsed);
                      setActionNotice(
                        `${selectedItem.student.name}'s score updated to ${parsed}%.`
                      );
                    }}
                    className="h-8 px-2.5 rounded-lg bg-slate-800 dark:bg-white/15 hover:bg-slate-900 dark:hover:bg-white/25 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    Save Score
                  </button>
                  {!selectedItem.student.graduated &&
                    selectedItem.student.score < 100 && (
                      <button
                        type="button"
                        onClick={() => onSetScore(selectedItem.student.id, 100)}
                        className="h-8 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Score 100
                      </button>
                    )}
                </div>

                {selectedItem.canGraduate &&
                selectedItem.student.level < MAX_LEVEL ? (
                  <button
                    type="button"
                    onClick={() => {
                      onVerifyGraduation(selectedItem.student.id);
                      setSelectedStudentId(null);
                    }}
                    className="w-full h-9 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      Verify Level-Up L{selectedItem.student.level + 1} ✓
                    </span>
                  </button>
                ) : (
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Level-up requirement: all tasks (
                    {selectedItem.taskSummary.submittedOrVerifiedCount}/
                    {selectedItem.taskSummary.totalTasks}) &amp; level quiz must be completed first.
                  </p>
                )}
              </div>

              {/* Pillar 2: Public Self-Study */}
              <div className="rounded-xl bg-slate-50/80 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-600 dark:text-violet-400">
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>2. Self-Study (Public)</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 dark:text-neutral-400">
                    Stage {selectedItem.bookStageLabel}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200/70 dark:border-white/[0.06] p-3">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-neutral-400">
                      <span>IDS Brain Game</span>
                      <Gamepad2 className="w-3.5 h-3.5 text-violet-500" />
                    </div>
                    <p className="mt-1 text-sm font-mono font-bold text-[#1E293B] dark:text-white">
                      Level {selectedItem.gameLevel} / 100
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-neutral-400">
                      {selectedItem.gameAttempts > 0
                        ? `${selectedItem.gameSolved} correct / ${selectedItem.gameAttempts} attempts`
                        : 'Not played yet'}
                    </p>
                  </div>

                  <div className="rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200/70 dark:border-white/[0.06] p-3">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-neutral-400">
                      <span>Evaluation Quiz</span>
                      <ClipboardCheck className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    <p className="mt-1 text-sm font-mono font-bold text-[#1E293B] dark:text-white">
                      {selectedItem.quizCount > 0
                        ? `${selectedItem.quizAvg}%`
                        : '-'}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-neutral-400">
                      {selectedItem.quizCount > 0
                        ? `${selectedItem.quizCount} level quizzes completed`
                        : 'No quiz results saved yet'}
                    </p>
                  </div>
                </div>

                {selectedItem.quizEntries.length > 0 && (
                  <div className="rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200/70 dark:border-white/[0.06] p-2.5 space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Quiz Score History per Level
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedItem.quizEntries.map((q) => (
                        <span
                          key={q.level}
                          className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25 text-[10px] font-mono font-semibold text-amber-700 dark:text-amber-300"
                        >
                          L{q.level}: {q.score}% ({q.correctCount}/
                          {q.totalQuestions})
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200/70 dark:border-white/[0.06] px-3 py-2 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-neutral-300">
                      <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Books ({selectedItem.bookStageLabel})</span>
                    </span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {selectedItem.booksOpenedCount} opened
                    </span>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200/70 dark:border-white/[0.06] px-3 py-2 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-neutral-300">
                      <Languages className="w-3.5 h-3.5 text-sky-500" />
                      <span>English</span>
                    </span>
                    <span className="font-mono font-bold text-sky-600 dark:text-sky-400">
                      {selectedItem.englishScorePct}% ({selectedItem.englishMasteredCount})
                    </span>
                  </div>
                </div>
              </div>
            </div>
            )}
          </div>
        </div>
      )}

      {flags.competencyPassport &&
        passportStudentId && (() => {
          const passportTarget =
            students.find((s) => s.id === passportStudentId) ?? null;
          if (!passportTarget) return null;
          return (
            <CompetencyPassportModal
              key={passportTarget.id}
              student={passportTarget}
              viewerRole="mentor"
              onClose={() => setPassportStudentId(null)}
            />
          );
        })()}
    </div>
  );
};
