/**
 * International Digital Wellness / Pediatric Screen Time Safety Guard
 * Aligned with WHO & AAP (American Academy of Pediatrics) guidance:
 * - Eye & posture micro-break reminder at 45 min & 90 min (20-20-20 rule)
 * - Max 120 minutes (2 hours) daily screen limit before enforcing a mandatory 2-hour break lock
 */

export const DAILY_MAX_SCREEN_MINUTES = 120;
export const FIRST_BREAK_REMINDER_MINUTES = 45;
export const SECOND_BREAK_REMINDER_MINUTES = 90;
export const MANDATORY_BREAK_LOCK_HOURS = 2;

const MANDATORY_BREAK_LOCK_MS = MANDATORY_BREAK_LOCK_HOURS * 60 * 60 * 1000;
const STORAGE_PREFIX = 'ids_screentime_v1';

export interface ScreenTimeRecord {
  dateKey: string;
  activeSeconds: number;
  lockedUntilMs: number | null;
  dismissedMilestones: number[];
}

function getStorageKey(studentKey: string, dateKey: string): string {
  return `${STORAGE_PREFIX}:${studentKey}:${dateKey}`;
}

export function readScreenTimeRecord(
  studentKey: string,
  dateKey: string,
  nowMs = Date.now()
): ScreenTimeRecord {
  const empty: ScreenTimeRecord = {
    dateKey,
    activeSeconds: 0,
    lockedUntilMs: null,
    dismissedMilestones: [],
  };

  if (typeof window === 'undefined' || !studentKey) return empty;
  try {
    const raw = window.localStorage.getItem(getStorageKey(studentKey, dateKey));
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<ScreenTimeRecord>;
    let record: ScreenTimeRecord = {
      dateKey,
      activeSeconds:
        typeof parsed.activeSeconds === 'number' && parsed.activeSeconds >= 0
          ? parsed.activeSeconds
          : 0,
      lockedUntilMs:
        typeof parsed.lockedUntilMs === 'number' ? parsed.lockedUntilMs : null,
      dismissedMilestones: Array.isArray(parsed.dismissedMilestones)
        ? parsed.dismissedMilestones.filter((m) => typeof m === 'number')
        : [],
    };

    // If mandatory cooldown break has completed naturally, reset cycle cleanly
    if (record.lockedUntilMs !== null && nowMs >= record.lockedUntilMs) {
      record = {
        dateKey,
        activeSeconds: 0,
        lockedUntilMs: null,
        dismissedMilestones: [],
      };
      writeScreenTimeRecord(studentKey, record);
    }

    return record;
  } catch {
    return empty;
  }
}

export function writeScreenTimeRecord(
  studentKey: string,
  record: ScreenTimeRecord
): void {
  if (typeof window === 'undefined' || !studentKey) return;
  try {
    window.localStorage.setItem(
      getStorageKey(studentKey, record.dateKey),
      JSON.stringify(record)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function advanceScreenTimeTick(
  studentKey: string,
  dateKey: string,
  deltaSeconds: number,
  nowMs = Date.now()
): ScreenTimeRecord {
  const current = readScreenTimeRecord(studentKey, dateKey, nowMs);
  if (current.lockedUntilMs !== null && nowMs < current.lockedUntilMs) {
    return current;
  }

  const nextSeconds = current.activeSeconds + Math.max(0, deltaSeconds);
  const reachedMax = nextSeconds >= DAILY_MAX_SCREEN_MINUTES * 60;
  const next: ScreenTimeRecord = {
    ...current,
    activeSeconds: reachedMax ? DAILY_MAX_SCREEN_MINUTES * 60 : nextSeconds,
    lockedUntilMs: reachedMax ? nowMs + MANDATORY_BREAK_LOCK_MS : null,
  };
  writeScreenTimeRecord(studentKey, next);
  return next;
}

export function dismissScreenTimeMilestone(
  studentKey: string,
  dateKey: string,
  milestoneMinutes: number
): ScreenTimeRecord {
  const current = readScreenTimeRecord(studentKey, dateKey);
  if (current.dismissedMilestones.includes(milestoneMinutes)) {
    return current;
  }
  const next: ScreenTimeRecord = {
    ...current,
    dismissedMilestones: [...current.dismissedMilestones, milestoneMinutes],
  };
  writeScreenTimeRecord(studentKey, next);
  return next;
}

export function clearScreenTimeLockByMentor(
  studentKey: string,
  dateKey: string
): ScreenTimeRecord {
  const next: ScreenTimeRecord = {
    dateKey,
    activeSeconds: 0,
    lockedUntilMs: null,
    dismissedMilestones: [],
  };
  writeScreenTimeRecord(studentKey, next);
  return next;
}

export function getActiveBreakReminderMilestone(
  record: ScreenTimeRecord
): number | null {
  if (record.lockedUntilMs !== null) return null;
  const mins = Math.floor(record.activeSeconds / 60);
  if (
    mins >= SECOND_BREAK_REMINDER_MINUTES &&
    !record.dismissedMilestones.includes(SECOND_BREAK_REMINDER_MINUTES)
  ) {
    return SECOND_BREAK_REMINDER_MINUTES;
  }
  if (
    mins >= FIRST_BREAK_REMINDER_MINUTES &&
    !record.dismissedMilestones.includes(FIRST_BREAK_REMINDER_MINUTES)
  ) {
    return FIRST_BREAK_REMINDER_MINUTES;
  }
  return null;
}

export function formatRemainingLockDuration(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
