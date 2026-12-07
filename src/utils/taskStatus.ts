import { PASSING_SCORE_THRESHOLD, getLevelMeta } from '../data/mockData';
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
  const taskTexts =
    levelMeta.practiceTasks?.map((t) => t.text) ?? levelMeta.practiceSteps;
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
