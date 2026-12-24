import { getLevelMeta } from '../data/mockData';
import { StudentRecord, TaskSubmissionStatus } from '../types/lms';
import { normalizeTaskStatus } from './taskStatus';

export interface LevelTaskDurationItem {
  stepIndex: number;
  shortLabel: string;
  taskTitle: string;
  isProject: boolean;
  status: TaskSubmissionStatus;
  durationMs: number | null;
  startedAt?: string;
  submittedAt?: string;
}

export interface StudentLevelDurationRanking {
  student: StudentRecord;
  level: number;
  rank: number | null;
  tasks: LevelTaskDurationItem[];
  completedCount: number;
  timedCompletedCount: number;
  averageDurationMs: number | null;
  fastestTaskMs: number | null;
  hasAnyActivityInLevel: boolean;
}

export function formatDurationCompact(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms) || ms < 0) {
    return '-';
  }
  const totalSeconds = Math.max(1, Math.round(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

/**
 * Computes per-task practice completion durations for a given level and sorts
 * students with the fastest average completion time at the top.
 */
export function computeLevelDurationRankings(
  students: StudentRecord[],
  level: number
): {
  rankings: StudentLevelDurationRanking[];
  maxTaskDurationMs: number;
  taskHeaders: { stepIndex: number; shortLabel: string; title: string; isProject: boolean }[];
} {
  const levelMeta = getLevelMeta(level);
  const coreTasks = levelMeta.practiceTasks?.map((t) => t.text) ?? levelMeta.practiceSteps;
  const allTitles = levelMeta.continuationProject
    ? [...coreTasks, `Project: ${levelMeta.continuationProject.title}`]
    : coreTasks;

  const taskHeaders = allTitles.map((title, idx) => {
    const isProject = Boolean(levelMeta.continuationProject) && idx === allTitles.length - 1;
    const shortMatch = title.match(/\bL\d+-P(\d+)\b/i);
    const shortLabel = isProject
      ? 'Project'
      : shortMatch
        ? `P${shortMatch[1]}`
        : `T${idx + 1}`;
    return { stepIndex: idx, shortLabel, title, isProject };
  });

  let maxTaskDurationMs = 60_000; // Minimum 1 minute baseline for visual bar scaling

  const rawRows = students.map((student) => {
    const submissions = student.taskSubmissions ?? {};
    let completedCount = 0;
    let timedTotalMs = 0;
    let timedCompletedCount = 0;
    let fastestTaskMs: number | null = null;
    let hasAnyActivityInLevel = student.level === level;

    const tasks: LevelTaskDurationItem[] = taskHeaders.map((header) => {
      const sub = submissions[`L${level}-S${header.stepIndex}`];
      const status = normalizeTaskStatus(sub?.status);
      const isDone = status === 'lulus' || status === 'siap_dinilai';

      if (sub && status !== 'belum_mulai') {
        hasAnyActivityInLevel = true;
      }
      if (isDone) {
        completedCount += 1;
      }

      let durationMs: number | null = null;
      if (isDone && sub?.startedAt && sub?.submittedAt) {
        const startMs = Date.parse(sub.startedAt);
        const endMs = Date.parse(sub.submittedAt);
        if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs >= startMs) {
          durationMs = Math.max(1000, endMs - startMs);
          timedTotalMs += durationMs;
          timedCompletedCount += 1;
          if (fastestTaskMs === null || durationMs < fastestTaskMs) {
            fastestTaskMs = durationMs;
          }
          if (durationMs > maxTaskDurationMs) {
            maxTaskDurationMs = durationMs;
          }
        }
      }

      return {
        stepIndex: header.stepIndex,
        shortLabel: header.shortLabel,
        taskTitle: header.title,
        isProject: header.isProject,
        status,
        durationMs,
        startedAt: sub?.startedAt,
        submittedAt: sub?.submittedAt,
      };
    });

    const averageDurationMs =
      timedCompletedCount > 0 ? Math.round(timedTotalMs / timedCompletedCount) : null;

    return {
      student,
      level,
      rank: null as number | null,
      tasks,
      completedCount,
      timedCompletedCount,
      averageDurationMs,
      fastestTaskMs,
      hasAnyActivityInLevel,
    };
  });

  // Fastest average completion time at the top; students without timed tasks follow below
  rawRows.sort((a, b) => {
    const aHasAvg = a.averageDurationMs !== null;
    const bHasAvg = b.averageDurationMs !== null;
    if (aHasAvg && bHasAvg) {
      if (a.averageDurationMs! !== b.averageDurationMs!) {
        return a.averageDurationMs! - b.averageDurationMs!;
      }
      if (b.timedCompletedCount !== a.timedCompletedCount) {
        return b.timedCompletedCount - a.timedCompletedCount;
      }
      return a.student.name.localeCompare(b.student.name);
    }
    if (aHasAvg !== bHasAvg) return aHasAvg ? -1 : 1;

    if (b.completedCount !== a.completedCount) {
      return b.completedCount - a.completedCount;
    }
    if (a.hasAnyActivityInLevel !== b.hasAnyActivityInLevel) {
      return a.hasAnyActivityInLevel ? -1 : 1;
    }
    return a.student.name.localeCompare(b.student.name);
  });

  let nextRank = 1;
  const rankings = rawRows.map((row) => ({
    ...row,
    rank: row.averageDurationMs !== null ? nextRank++ : null,
  }));

  return {
    rankings,
    maxTaskDurationMs,
    taskHeaders,
  };
}
