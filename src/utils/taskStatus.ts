import {
  MAX_LEVEL,
  PASSING_SCORE_THRESHOLD,
  TOTAL_LEVEL_COUNT,
  getLevelMeta,
} from '../data/mockData';
import { QUIZ_PASSING_SCORE } from '../data/quizData';
import {
  StudentRecord,
  StudentTaskSubmission,
  TaskSubmissionStatus,
} from '../types/lms';

/**
 * Normalizes legacy status keys ('idle', 'in_progress', 'submitted') into the
 * 5 canonical Indonesian weekly task statuses.
 */
export function normalizeTaskStatus(
  raw?: string | null
): TaskSubmissionStatus {
  if (!raw) return 'belum_mulai';
  if (raw === 'idle') return 'belum_mulai';
  if (raw === 'in_progress') return 'sedang_dikerjakan';
  if (raw === 'submitted') return 'siap_dinilai';
  if (
    raw === 'belum_mulai' ||
    raw === 'sedang_dikerjakan' ||
    raw === 'siap_dinilai' ||
    raw === 'pending_minggu_lalu' ||
    raw === 'lulus'
  ) {
    return raw;
  }
  return 'belum_mulai';
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getStudentPendingTasks(
  student: StudentRecord | null | undefined
): StudentTaskSubmission[] {
  if (!student || student.graduated || !student.taskSubmissions) return [];
  return Object.values(student.taskSubmissions)
    .map((sub) => ({
      ...sub,
      status: normalizeTaskStatus(sub.status),
    }))
    .filter((sub) => sub.status === 'pending_minggu_lalu')
    .sort((a, b) => a.level - b.level || a.stepIndex - b.stepIndex);
}

export function getStudentTaskSubmissionsList(
  student: StudentRecord | null | undefined
): StudentTaskSubmission[] {
  if (!student?.taskSubmissions) return [];
  return Object.values(student.taskSubmissions)
    .map((sub) => ({
      ...sub,
      status: normalizeTaskStatus(sub.status),
    }))
    .sort((a, b) => b.level - a.level || a.stepIndex - b.stepIndex);
}

/**
 * Marks unfinished or below-90%-score tasks on the student's active level as
 * `pending_minggu_lalu` when a session closes or the student returns in a new session day.
 */
export function markUnpassedTasksAsPending(
  student: StudentRecord,
  sessionDateKey: string = getLocalDateKey()
): StudentRecord {
  if (student.graduated) {
    return { ...student, lastSessionDate: sessionDateKey };
  }

  const levelMeta = getLevelMeta(student.level);
  const coreTaskTexts =
    levelMeta.practiceTasks?.map((t) => t.text) ?? levelMeta.practiceSteps;
  const taskTexts = levelMeta.continuationProject
    ? [
        ...coreTaskTexts,
        `Project Lanjutan: ${levelMeta.continuationProject.title}`,
      ]
    : coreTaskTexts;
  const nextSubmissions: Record<string, StudentTaskSubmission> = {
    ...(student.taskSubmissions ?? {}),
  };

  let pendingCount = 0;
  let firstPending: StudentTaskSubmission | null = null;

  taskTexts.forEach((taskText, idx) => {
    const key = `L${student.level}-S${idx}`;
    const existing = nextSubmissions[key];
    const currentStatus = normalizeTaskStatus(existing?.status);

    if (currentStatus === 'lulus') return;

    // A task becomes pending if it was not submitted OR mentor score is still < 90%
    const isSubmitted = currentStatus === 'siap_dinilai';
    const isScorePassing = student.score >= PASSING_SCORE_THRESHOLD;

    if (!isSubmitted || !isScorePassing) {
      const updatedTask: StudentTaskSubmission = {
        level: student.level,
        stepIndex: idx,
        taskText,
        status: 'pending_minggu_lalu',
        startedAt: existing?.startedAt,
        submittedAt: existing?.submittedAt,
        answerText: existing?.answerText,
        workUrl: existing?.workUrl,
        captureDataUrl: existing?.captureDataUrl,
        driveFileUrl: existing?.driveFileUrl,
        driveFolderUrl: existing?.driveFolderUrl,
        projectEvidence: existing?.projectEvidence,
      };
      nextSubmissions[key] = updatedTask;
      pendingCount += 1;
      if (!firstPending) firstPending = updatedTask;
    }
  });

  const now = new Date().toISOString();
  return {
    ...student,
    lastSessionDate: sessionDateKey,
    taskSubmissions: nextSubmissions,
    liveActivity:
      pendingCount > 0 && firstPending
        ? {
            kind: 'working',
            level: (firstPending as StudentTaskSubmission).level,
            stepIndex: (firstPending as StudentTaskSubmission).stepIndex,
            label: `${pendingCount} Tugas Pending Minggu Lalu`,
            updatedAt: now,
          }
        : student.liveActivity,
  };
}

/**
 * Checks whether a student is logging in on a newer session date than their
 * previous activity/registration date, and automatically promotes unpassed tasks
 * to `pending_minggu_lalu`.
 */
export function applySessionRolloverPendingCheck(
  student: StudentRecord,
  todayKey: string = getLocalDateKey()
): StudentRecord {
  if (student.graduated) {
    return student.lastSessionDate === todayKey
      ? student
      : { ...student, lastSessionDate: todayKey };
  }

  const prevDateKey =
    student.lastSessionDate ?? student.createdAt.slice(0, 10);

  if (prevDateKey && prevDateKey < todayKey) {
    return markUnpassedTasksAsPending(student, todayKey);
  }

  return student.lastSessionDate === todayKey
    ? student
    : { ...student, lastSessionDate: todayKey };
}

/**
 * Returns true when running on a mobile phone (narrow viewport < 640px,
 * phone user-agent, or the mobile Public Portal `/public`).
 * Logins or activity from HP/phones must NOT be counted toward lab attendance.
 */
export function isPhoneDeviceForAttendance(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  const path = window.location.pathname.toLowerCase();
  if (path === '/public' || path.startsWith('/public/')) {
    return true;
  }
  if (
    /Android.*Mobile|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    )
  ) {
    return true;
  }
  return window.innerWidth > 0 && window.innerWidth < 640;
}

/**
 * Records a unique local date ('YYYY-MM-DD') into `attendanceDates` strictly when
 * a student actually works on a lab task (and NEVER from HP/mobile phone devices).
 */
export function recordStudentTaskAttendance(
  student: StudentRecord,
  todayKey: string = getLocalDateKey(),
  options?: { isPhoneDevice?: boolean }
): StudentRecord {
  const onPhone = options?.isPhoneDevice ?? isPhoneDeviceForAttendance();
  if (onPhone) {
    return student;
  }
  const existing = new Set<string>(
    (student.attendanceDates ?? []).filter(
      (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
    )
  );
  existing.add(todayKey);

  return {
    ...student,
    lastSessionDate: todayKey,
    attendanceDates: Array.from(existing).sort(),
  };
}

/**
 * Legacy login hook kept as a no-op for attendance: plain login without task work
 * must NOT add dates to `attendanceDates`.
 */
export function recordStudentLoginAttendance(
  student: StudentRecord,
  _todayKey: string = getLocalDateKey()
): StudentRecord {
  return student;
}

/**
 * Computes student attendance percentage strictly from recorded task-work dates
 * relative to weekly scheduled sessions (1 session/week since registration).
 * New or inactive students with zero recorded sessions return 0 (never inflated to 100%).
 */
export function computeStudentAttendance(
  student: StudentRecord | null | undefined,
  now: Date = new Date()
): {
  attendedSessions: number;
  expectedSessions: number;
  percentage: number;
} {
  if (!student) {
    return { attendedSessions: 0, expectedSessions: 0, percentage: 0 };
  }

  const dates = new Set<string>(
    (student.attendanceDates ?? []).filter(
      (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
    )
  );

  const attendedSessions = dates.size;
  const startKey = student.createdAt?.slice(0, 10) ?? getLocalDateKey(now);
  const startDate = new Date(`${startKey}T00:00:00`);
  const todayMidnight = new Date(`${getLocalDateKey(now)}T00:00:00`);

  const diffDays = Number.isNaN(startDate.getTime())
    ? 0
    : Math.max(
        0,
        Math.floor((todayMidnight.getTime() - startDate.getTime()) / 86400000)
      );

  const expectedSessions = Math.floor(diffDays / 7) + 1;
  if (attendedSessions === 0) {
    return {
      attendedSessions: 0,
      expectedSessions,
      percentage: 0,
    };
  }

  const percentage = Math.min(
    100,
    Math.round((attendedSessions / Math.max(1, expectedSessions)) * 100)
  );

  return {
    attendedSessions,
    expectedSessions,
    percentage,
  };
}

/**
 * Computes objective cumulative Lab Practice score (0–100%) divided equally
 * across all 11 curriculum levels (Level 0–10, ~9.09% per level).
 * A student who passed Level 0 (100%) and just entered Level 1 holds 9% instead of 0%.
 */
export function computeCumulativeLabPracticeScore(
  student: StudentRecord | null | undefined
): number {
  if (!student) return 0;
  const totalLevels = Math.max(1, TOTAL_LEVEL_COUNT);
  let totalScore = 0;

  for (let lvl = 0; lvl <= MAX_LEVEL; lvl++) {
    if (student.graduated) {
      const recorded = student.levelScores?.[lvl];
      totalScore +=
        typeof recorded === 'number'
          ? Math.min(100, Math.max(PASSING_SCORE_THRESHOLD, recorded))
          : 100;
    } else if (lvl < student.level) {
      const recorded = student.levelScores?.[lvl];
      totalScore +=
        typeof recorded === 'number'
          ? Math.min(100, Math.max(PASSING_SCORE_THRESHOLD, recorded))
          : 100;
    } else if (lvl === student.level) {
      totalScore += Math.min(100, Math.max(0, student.score ?? 0));
    }
  }

  return Math.min(100, Math.max(0, Math.round(totalScore / totalLevels)));
}

/**
 * Computes the objective 0–100 composite average across the 5 IDS pillars:
 * Lab Level, Lab Practice (Cumulative L0–L10), IDS Brain Game, Self-Study Quiz, and Attendance.
 */
export function computeStudentAverageScore(
  student: StudentRecord | null | undefined,
  attendancePercentage?: number
): number {
  if (!student) return 0;
  const quizEntries = Object.values(student.quizResults ?? {});
  const quizAvg =
    quizEntries.length > 0
      ? Math.round(
          quizEntries.reduce((sum, q) => sum + q.score, 0) / quizEntries.length
        )
      : 0;
  const gameLevel = student.gameProgress?.highestLevelCompleted ?? 0;
  const resolvedAttendancePct =
    attendancePercentage ?? computeStudentAttendance(student).percentage;

  const levelPctScore = Math.min(
    100,
    Math.max(0, Math.round((student.level / MAX_LEVEL) * 100))
  );
  const practicePctScore = computeCumulativeLabPracticeScore(student);
  const gamePctScore = Math.min(100, Math.max(0, Math.round(gameLevel)));
  const quizPctScore =
    quizEntries.length > 0 ? Math.min(100, Math.max(0, quizAvg)) : 0;
  const attendancePctScore = Math.min(
    100,
    Math.max(0, Math.round(resolvedAttendancePct))
  );

  return Math.round(
    (levelPctScore +
      practicePctScore +
      gamePctScore +
      quizPctScore +
      attendancePctScore) /
      5
  );
}

export interface StudentLevelTaskSummary {
  totalTasks: number;
  submittedOrVerifiedCount: number;
  verifiedCount: number;
  readyCount: number;
  allTasksReadyOrVerified: boolean;
  allTasksVerified: boolean;
  quizPassed: boolean;
  canGraduateLevel: boolean;
}

export function getStudentLevelTaskSummary(
  student: StudentRecord
): StudentLevelTaskSummary {
  const meta = getLevelMeta(student.level);
  const coreCount = meta.practiceTasks?.length ?? meta.practiceSteps.length;
  const totalTasks = meta.continuationProject ? coreCount + 1 : coreCount;

  let submittedOrVerifiedCount = 0;
  let verifiedCount = 0;
  let readyCount = 0;

  for (let idx = 0; idx < totalTasks; idx++) {
    const key = `L${student.level}-S${idx}`;
    const st = normalizeTaskStatus(student.taskSubmissions?.[key]?.status);
    if (st === 'lulus') {
      verifiedCount += 1;
      submittedOrVerifiedCount += 1;
    } else if (st === 'siap_dinilai') {
      readyCount += 1;
      submittedOrVerifiedCount += 1;
    }
  }

  const allTasksReadyOrVerified =
    totalTasks > 0 && submittedOrVerifiedCount >= totalTasks;
  const allTasksVerified = totalTasks > 0 && verifiedCount >= totalTasks;
  const quizPassed =
    student.level === 3
      ? true
      : Boolean(
          student.quizResults?.[student.level] &&
            student.quizResults[student.level].score >= QUIZ_PASSING_SCORE
        );

  const canGraduateLevel =
    !student.graduated &&
    student.score >= PASSING_SCORE_THRESHOLD &&
    allTasksReadyOrVerified &&
    quizPassed;

  return {
    totalTasks,
    submittedOrVerifiedCount,
    verifiedCount,
    readyCount,
    allTasksReadyOrVerified,
    allTasksVerified,
    quizPassed,
    canGraduateLevel,
  };
}
