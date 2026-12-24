import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Medal,
  Search,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import { CURRICULUM_LEVELS, formatBatchLabel, getLevelMeta } from '../data/mockData';
import { StudentRecord } from '../types/lms';
import {
  computeLevelDurationRankings,
  formatDurationCompact,
} from '../utils/taskDurationRank';

interface OwnerRankLevelViewProps {
  students: StudentRecord[];
}

export const OwnerRankLevelView: React.FC<OwnerRankLevelViewProps> = ({
  students,
}) => {
  // Default to the lowest level that already has timed submissions (or Level 0)
  const initialLevel = useMemo(() => {
    for (const lvl of CURRICULUM_LEVELS) {
      const { rankings } = computeLevelDurationRankings(students, lvl.level);
      if (rankings.some((r) => r.averageDurationMs !== null)) {
        return lvl.level;
      }
    }
    return 0;
  }, [students]);

  const [selectedLevel, setSelectedLevel] = useState<number>(initialLevel);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllStudents, setShowAllStudents] = useState(false);

  const levelMeta = useMemo(() => getLevelMeta(selectedLevel), [selectedLevel]);

  const levelCounts = useMemo(() => {
    return CURRICULUM_LEVELS.map((lvl) => {
      const { rankings } = computeLevelDurationRankings(students, lvl.level);
      const timedStudents = rankings.filter((r) => r.averageDurationMs !== null).length;
      const activeInLevel = rankings.filter((r) => r.hasAnyActivityInLevel).length;
      return {
        level: lvl.level,
        title: lvl.title,
        timedStudents,
        activeInLevel,
      };
    });
  }, [students]);

  const { rankings, maxTaskDurationMs, taskHeaders } = useMemo(
    () => computeLevelDurationRankings(students, selectedLevel),
    [students, selectedLevel]
  );

  const visibleRankings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rankings.filter((row) => {
      if (!showAllStudents && !row.hasAnyActivityInLevel && row.completedCount === 0) {
        return false;
      }
      if (!q) return true;
      return (
        row.student.name.toLowerCase().includes(q) ||
        row.student.studentCode?.toLowerCase().includes(q) ||
        formatBatchLabel(row.student.batch).toLowerCase().includes(q)
      );
    });
  }, [rankings, searchQuery, showAllStudents]);

  const fastestOverall = useMemo(
    () => rankings.find((r) => r.rank === 1) ?? null,
    [rankings]
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-600 dark:text-[#E5B94C]">
            IDS Command Center · Completion Speed Analytics
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E293B] dark:text-white mt-0.5 flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-[#C81E1E] dark:text-[#E5B94C]" />
            <span>Rank Level</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
            Per-task completion duration bars sorted with the fastest average time at the top.
          </p>
        </div>

        {fastestOverall && (
          <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-50 to-emerald-50 dark:from-amber-950/35 dark:to-emerald-950/25 border border-amber-300/70 dark:border-amber-500/30">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div className="text-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Fastest Average in Level {selectedLevel}
              </p>
              <p className="font-bold text-slate-900 dark:text-white">
                {fastestOverall.student.name}{' '}
                <span className="font-mono text-emerald-700 dark:text-emerald-300">
                  ({formatDurationCompact(fastestOverall.averageDurationMs)})
                </span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Submenu / Level Slice Tabs */}
      <div className="bg-white dark:bg-[#1E1F20] p-2.5 rounded-2xl border border-slate-200 dark:border-white/10">
        <div
          role="tablist"
          aria-label="Level Slice Menu"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {levelCounts.map((lvl) => {
            const active = selectedLevel === lvl.level;
            return (
              <button
                key={lvl.level}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedLevel(lvl.level)}
                className={`shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#090D16] shadow-xs'
                    : 'bg-slate-50 dark:bg-white/[0.04] text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-white/10'
                }`}
              >
                <span>Level {lvl.level}</span>
                {lvl.timedStudents > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      active
                        ? 'bg-white/25 dark:bg-black/20 text-white dark:text-[#090D16]'
                        : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {lvl.timedStudents}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="mt-2 pt-2 border-t border-slate-100 dark:border-white/[0.07] px-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-neutral-400">
          <span>
            <strong className="text-slate-800 dark:text-slate-200">
              Level {levelMeta.level}: {levelMeta.title}
            </strong>{' '}
            · {taskHeaders.length} Practice Tasks
          </span>
          <span>Sorted ascending by fastest average completion time</span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#1E1F20] p-3.5 rounded-2xl border border-slate-200 dark:border-white/10">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student name, ID, or batch..."
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowAllStudents((prev) => !prev)}
          className={`h-8 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            showAllStudents
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent'
              : 'bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300'
          }`}
        >
          {showAllStudents
            ? `Showing All Students (${rankings.length})`
            : `Active in Level ${selectedLevel} Only`}
        </button>
      </div>

      {/* Student Speed Ranking Cards with Per-Task Completion Duration Bars */}
      <div className="space-y-3">
        {visibleRankings.length === 0 ? (
          <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200 dark:border-white/10 p-10 text-center text-xs text-slate-500 dark:text-neutral-400">
            No students have recorded activity or timed tasks in Level {selectedLevel} yet.
          </div>
        ) : (
          visibleRankings.map((row) => {
            const rankBadgeClass =
              row.rank === 1
                ? 'bg-amber-400 text-[#090D16] ring-2 ring-amber-300/60'
                : row.rank === 2
                  ? 'bg-slate-300 text-slate-900'
                  : row.rank === 3
                    ? 'bg-amber-700 text-white'
                    : row.rank !== null
                      ? 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                      : 'bg-slate-100 dark:bg-white/[0.04] text-slate-400 dark:text-neutral-500';

            return (
              <div
                key={row.student.id}
                className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200 dark:border-white/10 p-4 sm:p-5 space-y-4 shadow-xs"
              >
                {/* Row Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono text-sm font-black shrink-0 ${rankBadgeClass}`}
                    >
                      {row.rank !== null ? (
                        row.rank <= 3 ? (
                          <span className="inline-flex items-center gap-0.5">
                            <Medal className="w-3.5 h-3.5" />
                            <span>{row.rank}</span>
                          </span>
                        ) : (
                          `#${row.rank}`
                        )
                      ) : (
                        '-'
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {row.student.name}
                        </h2>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.07] text-[10px] font-semibold text-slate-600 dark:text-neutral-300">
                          {formatBatchLabel(row.student.batch)}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/40 text-[10px] font-semibold text-blue-700 dark:text-blue-300">
                          Current: Level {row.student.level}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-neutral-400 mt-0.5">
                        Completed: <strong className="font-mono">{row.completedCount}</strong> /{' '}
                        <span className="font-mono">{row.tasks.length}</span> tasks · Timed:{' '}
                        <strong className="font-mono">{row.timedCompletedCount}</strong>
                      </p>
                    </div>
                  </div>

                  {/* Average Completion Time Pill */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-right">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
                        Average Time
                      </p>
                      <p className="text-sm font-mono font-black tabular-nums text-emerald-600 dark:text-emerald-400 flex items-center justify-end gap-1">
                        <Timer className="w-3.5 h-3.5" />
                        <span>{formatDurationCompact(row.averageDurationMs)}</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Per-Task Practice Completion Duration Bars */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                  {row.tasks.map((task) => {
                    const isDone =
                      task.status === 'lulus' || task.status === 'siap_dinilai';
                    const isInProgress =
                      task.status === 'sedang_dikerjakan' ||
                      task.status === 'pending_minggu_lalu';
                    const barWidthPct =
                      task.durationMs !== null
                        ? Math.max(
                            10,
                            Math.min(
                              100,
                              Math.round((task.durationMs / maxTaskDurationMs) * 100)
                            )
                          )
                        : isDone
                          ? 100
                          : isInProgress
                            ? 25
                            : 0;

                    const barColorClass =
                      task.durationMs !== null
                        ? task.durationMs <= 180_000
                          ? 'bg-emerald-500'
                          : task.durationMs <= 600_000
                            ? 'bg-sky-500'
                            : 'bg-amber-500'
                        : isDone
                          ? 'bg-emerald-400/60'
                          : isInProgress
                            ? 'bg-amber-400/70'
                            : 'bg-transparent';

                    const durationText =
                      task.durationMs !== null
                        ? formatDurationCompact(task.durationMs)
                        : isDone
                          ? 'Done (no timer)'
                          : task.status === 'pending_minggu_lalu'
                            ? 'Pending'
                            : isInProgress
                              ? 'In progress'
                              : 'Not started';

                    return (
                      <div
                        key={`${row.student.id}-L${selectedLevel}-S${task.stepIndex}`}
                        title={`${task.taskTitle} (${durationText})`}
                        className="rounded-xl px-3 py-2 bg-slate-50/90 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.07] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-semibold text-slate-700 dark:text-slate-200 truncate flex items-center gap-1.5">
                            {isDone ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                            ) : (
                              <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                            )}
                            <span className="font-mono font-bold text-amber-600 dark:text-[#E5B94C]">
                              {task.shortLabel}
                            </span>
                            <span className="truncate opacity-80">
                              {task.taskTitle.replace(/^L\d+-P\d+:\s*/i, '')}
                            </span>
                          </span>
                          <span
                            className={`font-mono font-bold tabular-nums shrink-0 ${
                              task.durationMs !== null
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : 'text-slate-400 dark:text-neutral-500'
                            }`}
                          >
                            {durationText}
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${barColorClass}`}
                            style={{ width: `${barWidthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
