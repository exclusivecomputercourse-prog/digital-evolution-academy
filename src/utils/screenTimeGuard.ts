import { VipScreenTimePreset, VipScreenTimeSettings } from '../types/lms';

/**
 * International Digital Wellness / Pediatric Screen Time Safety Guard
 * Aligned with WHO, AAP (American Academy of Pediatrics), and AOA (20-20-20):
 * - Regular & Standard Accelerate: Eye/posture reminders at 45 & 90 min, daily limit 120 min (2h break).
 * - Accelerate VIP (Home/Online): Default 60 min active -> mandatory 15 min break cycle + 20-20-20 rule every 20 min + WHO/AAP 120 min daily limit.
 */

export const DAILY_MAX_SCREEN_MINUTES = 120;
export const FIRST_BREAK_REMINDER_MINUTES = 45;
export const SECOND_BREAK_REMINDER_MINUTES = 90;
export const MANDATORY_BREAK_LOCK_HOURS = 2;
export const VIP_DEFAULT_WORK_BLOCK_MINUTES = 60;
export const VIP_DEFAULT_MANDATORY_BREAK_MINUTES = 15;
export const VIP_DEFAULT_EYE_REMINDER_MINUTES = 20;

const MANDATORY_BREAK_LOCK_MS = MANDATORY_BREAK_LOCK_HOURS * 60 * 60 * 1000;
const STORAGE_PREFIX = 'ids_screentime_v1';

export type ScreenTimeLockKind = 'hourly-break' | 'daily-limit';

export interface ScreenTimeRecord {
  dateKey: string;
  activeSeconds: number;
  continuousSeconds?: number;
  lockedUntilMs: number | null;
  lockKind?: ScreenTimeLockKind | null;
  dismissedMilestones: number[];
}

export function getVipScreenTimePresetConfig(
  preset: VipScreenTimePreset
): Omit<VipScreenTimeSettings, 'updatedAt' | 'updatedBy'> {
  if (preset === 'intl-50-10') {
    return {
      enabled: true,
      preset: 'intl-50-10',
      workBlockMinutes: 50,
      mandatoryBreakMinutes: 10,
      dailyMaxMinutes: DAILY_MAX_SCREEN_MINUTES,
      eyeReminderIntervalMinutes: VIP_DEFAULT_EYE_REMINDER_MINUTES,
    };
  }
  if (preset === 'who-aap-120') {
    return {
      enabled: true,
      preset: 'who-aap-120',
      workBlockMinutes: 0,
      mandatoryBreakMinutes: 0,
      dailyMaxMinutes: DAILY_MAX_SCREEN_MINUTES,
      eyeReminderIntervalMinutes: 45,
    };
  }
  if (preset === 'off') {
    return {
      enabled: false,
      preset: 'off',
      workBlockMinutes: 0,
      mandatoryBreakMinutes: 0,
      dailyMaxMinutes: 180,
      eyeReminderIntervalMinutes: 0,
    };
  }
  return {
    enabled: true,
    preset: 'intl-60-15',
    workBlockMinutes: VIP_DEFAULT_WORK_BLOCK_MINUTES,
    mandatoryBreakMinutes: VIP_DEFAULT_MANDATORY_BREAK_MINUTES,
    dailyMaxMinutes: DAILY_MAX_SCREEN_MINUTES,
    eyeReminderIntervalMinutes: VIP_DEFAULT_EYE_REMINDER_MINUTES,
  };
}

export const DEFAULT_VIP_SCREEN_TIME_SETTINGS: VipScreenTimeSettings = {
  ...getVipScreenTimePresetConfig('intl-60-15'),
  updatedAt: '',
};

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
    continuousSeconds: 0,
    lockedUntilMs: null,
    lockKind: null,
    dismissedMilestones: [],
  };

  if (typeof window === 'undefined' || !studentKey) return empty;
  try {
    const raw = window.localStorage.getItem(getStorageKey(studentKey, dateKey));
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<ScreenTimeRecord>;
    const activeSec =
      typeof parsed.activeSeconds === 'number' && parsed.activeSeconds >= 0
        ? parsed.activeSeconds
        : 0;
    const continuousSec =
      typeof parsed.continuousSeconds === 'number' && parsed.continuousSeconds >= 0
        ? parsed.continuousSeconds
        : activeSec;
    const lockKind: ScreenTimeLockKind | null =
      parsed.lockKind === 'hourly-break' || parsed.lockKind === 'daily-limit'
        ? parsed.lockKind
        : null;

    let record: ScreenTimeRecord = {
      dateKey,
      activeSeconds: activeSec,
      continuousSeconds: continuousSec,
      lockedUntilMs:
        typeof parsed.lockedUntilMs === 'number' ? parsed.lockedUntilMs : null,
      lockKind,
      dismissedMilestones: Array.isArray(parsed.dismissedMilestones)
        ? parsed.dismissedMilestones.filter((m) => typeof m === 'number')
        : [],
    };

    // If mandatory cooldown break has completed naturally, reset cycle cleanly
    if (record.lockedUntilMs !== null && nowMs >= record.lockedUntilMs) {
      if (record.lockKind === 'hourly-break') {
        // Hourly 15-min rest completed: reset the continuous work block, preserve cumulative daily activeSeconds
        record = {
          dateKey,
          activeSeconds: record.activeSeconds,
          continuousSeconds: 0,
          lockedUntilMs: null,
          lockKind: null,
          dismissedMilestones: [],
        };
      } else {
        record = {
          dateKey,
          activeSeconds: 0,
          continuousSeconds: 0,
          lockedUntilMs: null,
          lockKind: null,
          dismissedMilestones: [],
        };
      }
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
  nowMs = Date.now(),
  vipPolicy?: VipScreenTimeSettings | null
): ScreenTimeRecord {
  const current = readScreenTimeRecord(studentKey, dateKey, nowMs);
  if (current.lockedUntilMs !== null && nowMs < current.lockedUntilMs) {
    return current;
  }

  const safeDelta = Math.max(0, deltaSeconds);
  const nextActiveSeconds = current.activeSeconds + safeDelta;
  const currentContinuous = current.continuousSeconds ?? current.activeSeconds;
  const nextContinuousSeconds = currentContinuous + safeDelta;

  if (vipPolicy) {
    if (!vipPolicy.enabled) {
      const next: ScreenTimeRecord = {
        ...current,
        activeSeconds: nextActiveSeconds,
        continuousSeconds: nextContinuousSeconds,
        lockedUntilMs: null,
        lockKind: null,
      };
      writeScreenTimeRecord(studentKey, next);
      return next;
    }

    const dailyCapSec = Math.max(30, vipPolicy.dailyMaxMinutes) * 60;
    const workBlockSec =
      vipPolicy.workBlockMinutes > 0 && vipPolicy.mandatoryBreakMinutes > 0
        ? vipPolicy.workBlockMinutes * 60
        : 0;

    if (nextActiveSeconds >= dailyCapSec) {
      const next: ScreenTimeRecord = {
        ...current,
        activeSeconds: dailyCapSec,
        continuousSeconds: nextContinuousSeconds,
        lockedUntilMs: nowMs + MANDATORY_BREAK_LOCK_MS,
        lockKind: 'daily-limit',
      };
      writeScreenTimeRecord(studentKey, next);
      return next;
    }

    if (workBlockSec > 0 && nextContinuousSeconds >= workBlockSec) {
      const next: ScreenTimeRecord = {
        ...current,
        activeSeconds: nextActiveSeconds,
        continuousSeconds: workBlockSec,
        lockedUntilMs: nowMs + vipPolicy.mandatoryBreakMinutes * 60 * 1000,
        lockKind: 'hourly-break',
      };
      writeScreenTimeRecord(studentKey, next);
      return next;
    }

    const next: ScreenTimeRecord = {
      ...current,
      activeSeconds: nextActiveSeconds,
      continuousSeconds: nextContinuousSeconds,
      lockedUntilMs: null,
      lockKind: null,
    };
    writeScreenTimeRecord(studentKey, next);
    return next;
  }

  const reachedMax = nextActiveSeconds >= DAILY_MAX_SCREEN_MINUTES * 60;
  const next: ScreenTimeRecord = {
    ...current,
    activeSeconds: reachedMax ? DAILY_MAX_SCREEN_MINUTES * 60 : nextActiveSeconds,
    continuousSeconds: nextContinuousSeconds,
    lockedUntilMs: reachedMax ? nowMs + MANDATORY_BREAK_LOCK_MS : null,
    lockKind: reachedMax ? 'daily-limit' : null,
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
  const current = readScreenTimeRecord(studentKey, dateKey);
  const preserveDailySeconds =
    current.lockKind === 'hourly-break' ? current.activeSeconds : 0;
  const next: ScreenTimeRecord = {
    dateKey,
    activeSeconds: preserveDailySeconds,
    continuousSeconds: 0,
    lockedUntilMs: null,
    lockKind: null,
    dismissedMilestones: [],
  };
  writeScreenTimeRecord(studentKey, next);
  return next;
}

export function getActiveBreakReminderMilestone(
  record: ScreenTimeRecord,
  vipPolicy?: VipScreenTimeSettings | null
): number | null {
  if (record.lockedUntilMs !== null) return null;

  if (vipPolicy) {
    if (!vipPolicy.enabled) return null;
    if (
      vipPolicy.workBlockMinutes > 0 &&
      vipPolicy.eyeReminderIntervalMinutes > 0
    ) {
      const continuousMins = Math.floor(
        (record.continuousSeconds ?? record.activeSeconds) / 60
      );
      const milestones: number[] = [];
      for (
        let m = vipPolicy.eyeReminderIntervalMinutes;
        m < vipPolicy.workBlockMinutes;
        m += vipPolicy.eyeReminderIntervalMinutes
      ) {
        milestones.push(m);
      }
      for (let i = milestones.length - 1; i >= 0; i--) {
        const milestone = milestones[i];
        if (
          continuousMins >= milestone &&
          !record.dismissedMilestones.includes(milestone)
        ) {
          return milestone;
        }
      }
      return null;
    }
  }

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
