import { StudentRecord } from '../types/lms';

export const SUBSCRIPTION_DAYS = 30;
export const SUBSCRIPTION_REMINDER_DAYS = 5;

export const SUBSCRIPTION_BANK_INFO = {
  recipient: 'Muslih Solihin',
  bankName: 'Bank Mandiri',
  accountNumber: '1320018208604',
};

export type SubscriptionStatusKind =
  | 'exempt'
  | 'active'
  | 'expiring-soon'
  | 'expired';

export interface StudentSubscriptionState {
  kind: SubscriptionStatusKind;
  isEnforced: boolean;
  startDateIso?: string;
  expiresAtIso?: string;
  remainingDays: number;
  remainingMs: number;
  monthlyFee: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function addDaysIso(startIso: string, days = SUBSCRIPTION_DAYS): string {
  const parsed = Date.parse(startIso);
  const baseMs = Number.isNaN(parsed) ? Date.now() : parsed;
  return new Date(baseMs + days * DAY_MS).toISOString();
}

export function formatSubscriptionDateId(iso?: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

/**
 * Evaluates 30-day monthly subscription lifecycle.
 * Start date defaults to transfer upload date (or explicit subscriptionStartDate / registration date).
 */
export function evaluateStudentSubscription(
  student: Pick<
    StudentRecord,
    | 'learningMode'
    | 'monthlyFee'
    | 'transferUploadedAt'
    | 'subscriptionStartDate'
    | 'subscriptionExpiresAt'
    | 'createdAt'
  > | null | undefined,
  nowMs = Date.now()
): StudentSubscriptionState {
  if (!student) {
    return {
      kind: 'exempt',
      isEnforced: false,
      remainingDays: SUBSCRIPTION_DAYS,
      remainingMs: SUBSCRIPTION_DAYS * DAY_MS,
      monthlyFee: 0,
    };
  }

  const isEnforced =
    student.learningMode === 'online' ||
    Boolean(student.subscriptionStartDate) ||
    Boolean(student.subscriptionExpiresAt);

  const monthlyFee =
    student.monthlyFee ?? (student.learningMode === 'online' ? 50000 : 100000);

  if (!isEnforced) {
    return {
      kind: 'exempt',
      isEnforced: false,
      remainingDays: SUBSCRIPTION_DAYS,
      remainingMs: SUBSCRIPTION_DAYS * DAY_MS,
      monthlyFee,
    };
  }

  const startDateIso =
    student.subscriptionStartDate ||
    student.transferUploadedAt ||
    student.createdAt;
  const expiresAtIso =
    student.subscriptionExpiresAt || addDaysIso(startDateIso, SUBSCRIPTION_DAYS);

  const expiresMs = Date.parse(expiresAtIso);
  const remainingMs = Number.isNaN(expiresMs) ? 0 : expiresMs - nowMs;

  if (remainingMs <= 0) {
    return {
      kind: 'expired',
      isEnforced: true,
      startDateIso,
      expiresAtIso,
      remainingDays: 0,
      remainingMs: 0,
      monthlyFee,
    };
  }

  const remainingDays = Math.ceil(remainingMs / DAY_MS);
  if (remainingDays <= SUBSCRIPTION_REMINDER_DAYS) {
    return {
      kind: 'expiring-soon',
      isEnforced: true,
      startDateIso,
      expiresAtIso,
      remainingDays,
      remainingMs,
      monthlyFee,
    };
  }

  return {
    kind: 'active',
    isEnforced: true,
    startDateIso,
    expiresAtIso,
    remainingDays,
    remainingMs,
    monthlyFee,
  };
}
