import { StudentRecord, SubscriptionType } from '../types/lms';
import { formatValidUntilId } from './ktsGenerator';

export const SUBSCRIPTION_DAYS = 30;
export const SUBSCRIPTION_REMINDER_DAYS = 5;
export const JANUARY_2027_START_ISO = '2027-01-01T00:00:00.000Z';
export const JANUARY_2027_EXPIRES_ISO = '2027-01-31T23:59:59.999Z';
export const JANUARY_2027_VALIDITY_LABEL = '01-31 January 2027';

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

export interface OwnerSubscriptionRowSummary {
  studentId: string;
  studentName: string;
  batch: StudentRecord['batch'];
  level: number;
  parentName: string;
  parentPhone: string;
  subscriptionType: SubscriptionType;
  subscriptionTypeLabel: 'Regular' | 'Free' | 'Voucher';
  hasTransferProof: boolean;
  transferProofDataUrl?: string;
  isDeactivated: boolean;
  isGraduated: boolean;
  isPaid: boolean;
  isActivePeriod: boolean;
  validityLabel: string;
  pendingPaymentAmount: number;
  pendingPaymentLabel: string;
  paymentStatusLabel: 'Paid' | 'Unpaid';
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function resolveStudentSubscriptionType(
  student: Pick<StudentRecord, 'batch' | 'learningMode' | 'subscriptionType'> | null | undefined
): SubscriptionType {
  if (
    student?.subscriptionType === 'regular' ||
    student?.subscriptionType === 'free' ||
    student?.subscriptionType === 'voucher'
  ) {
    return student.subscriptionType;
  }
  if (student?.learningMode === 'voucher') {
    return 'voucher';
  }
  if (student?.batch === 1 || student?.batch === 2) {
    return 'free';
  }
  return 'regular';
}

export function formatSubscriptionTypeLabel(
  type: SubscriptionType
): 'Regular' | 'Free' | 'Voucher' {
  if (type === 'free') return 'Free';
  if (type === 'voucher') return 'Voucher';
  return 'Regular';
}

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

export function formatSubscriptionDateEn(iso?: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

/**
 * Evaluates subscription lifecycle including manual owner deactivation,
 * Free Subs (Batch 1-2 default), Voucher, and automatic 01-31 January 2027 activation
 * when transfer proof is present.
 */
export function evaluateStudentSubscription(
  student: Pick<
    StudentRecord,
    | 'batch'
    | 'learningMode'
    | 'subscriptionType'
    | 'monthlyFee'
    | 'transferProofDataUrl'
    | 'transferUploadedAt'
    | 'subscriptionStartDate'
    | 'subscriptionExpiresAt'
    | 'subscriptionDeactivated'
    | 'graduated'
    | 'subscriptionGraduated'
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

  const subType = resolveStudentSubscriptionType(student);
  const isGraduated = Boolean(student.graduated || student.subscriptionGraduated);
  const defaultModeFee =
    student.learningMode === 'online'
      ? 50000
      : student.learningMode === 'vip'
        ? 250000
        : student.learningMode === 'voucher'
          ? 400000
          : 100000;
  const monthlyFee =
    subType === 'free' || isGraduated
      ? 0
      : student.monthlyFee ?? defaultModeFee;

  if (student.subscriptionDeactivated) {
    return {
      kind: 'expired',
      isEnforced: true,
      startDateIso: student.subscriptionStartDate,
      expiresAtIso: student.subscriptionExpiresAt,
      remainingDays: 0,
      remainingMs: 0,
      monthlyFee,
    };
  }

  if (subType === 'free' || isGraduated) {
    return {
      kind: 'exempt',
      isEnforced: false,
      remainingDays: SUBSCRIPTION_DAYS,
      remainingMs: SUBSCRIPTION_DAYS * DAY_MS,
      monthlyFee: 0,
    };
  }

  const hasTransferProof = Boolean(student.transferProofDataUrl?.trim());
  const isEnforced =
    student.learningMode === 'online' ||
    hasTransferProof ||
    subType === 'voucher' ||
    Boolean(student.subscriptionStartDate) ||
    Boolean(student.subscriptionExpiresAt);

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
    hasTransferProof || subType === 'voucher'
      ? student.subscriptionStartDate || JANUARY_2027_START_ISO
      : student.subscriptionStartDate ||
        student.transferUploadedAt ||
        student.createdAt;
  const expiresAtIso =
    hasTransferProof || subType === 'voucher'
      ? student.subscriptionExpiresAt || JANUARY_2027_EXPIRES_ISO
      : student.subscriptionExpiresAt || addDaysIso(startDateIso, SUBSCRIPTION_DAYS);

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

/**
 * Produces normalized Owner Subscription table row summary for each student.
 * - Batch 1-2 default to Free Subs with validity matching the ID Card Valid Until date.
 * - Incoming transfer proof or active Voucher activates 01-31 January 2027 (unless deactivated).
 */
export function resolveOwnerSubscriptionSummary(
  student: StudentRecord,
  nowMs = Date.now()
): OwnerSubscriptionRowSummary {
  const subscriptionType = resolveStudentSubscriptionType(student);
  const subscriptionTypeLabel = formatSubscriptionTypeLabel(subscriptionType);
  const hasTransferProof = Boolean(student.transferProofDataUrl?.trim());
  const isDeactivated = Boolean(student.subscriptionDeactivated);
  const isGraduated = Boolean(student.graduated || student.subscriptionGraduated);
  const defaultModeFee =
    student.learningMode === 'online'
      ? 50000
      : student.learningMode === 'vip'
        ? 250000
        : student.learningMode === 'voucher'
          ? 400000
          : 100000;
  const monthlyFee =
    subscriptionType === 'free' || isGraduated
      ? 0
      : student.monthlyFee ?? defaultModeFee;
  const state = evaluateStudentSubscription(student, nowMs);

  const hasExplicitValidPeriod =
    Boolean(student.subscriptionStartDate && student.subscriptionExpiresAt) &&
    state.kind !== 'expired';

  const isFreeActive = !isDeactivated && subscriptionType === 'free';
  const isVoucherActive = !isDeactivated && subscriptionType === 'voucher';
  const isRegularActive =
    !isDeactivated &&
    subscriptionType === 'regular' &&
    (hasTransferProof || hasExplicitValidPeriod);

  const isActivePeriod = isGraduated
    ? !isDeactivated
    : isFreeActive || isVoucherActive || isRegularActive;
  const isPaid = isActivePeriod;

  const idCardValidUntil = formatValidUntilId(student.createdAt);

  let validityLabel = 'Not Active';
  if (isDeactivated) {
    validityLabel = 'Deactivated';
  } else if (isGraduated) {
    validityLabel = 'Graduated';
  } else if (subscriptionType === 'free') {
    validityLabel = `Valid Until ${idCardValidUntil}`;
  } else if (subscriptionType === 'voucher') {
    if (student.subscriptionStartDate && student.subscriptionExpiresAt) {
      const startKey = student.subscriptionStartDate.slice(0, 10);
      const expKey = student.subscriptionExpiresAt.slice(0, 10);
      validityLabel =
        startKey === '2027-01-01' && expKey === '2027-01-31'
          ? JANUARY_2027_VALIDITY_LABEL
          : `${formatSubscriptionDateEn(student.subscriptionStartDate)} - ${formatSubscriptionDateEn(student.subscriptionExpiresAt)}`;
    } else {
      validityLabel = JANUARY_2027_VALIDITY_LABEL;
    }
  } else if (hasTransferProof) {
    validityLabel = JANUARY_2027_VALIDITY_LABEL;
  } else if (hasExplicitValidPeriod) {
    const startKey = student.subscriptionStartDate?.slice(0, 10);
    const expKey = student.subscriptionExpiresAt?.slice(0, 10);
    validityLabel =
      startKey === '2027-01-01' && expKey === '2027-01-31'
        ? JANUARY_2027_VALIDITY_LABEL
        : `${formatSubscriptionDateEn(student.subscriptionStartDate)} - ${formatSubscriptionDateEn(student.subscriptionExpiresAt)}`;
  }

  const pendingPaymentAmount = isPaid ? 0 : monthlyFee;
  const pendingPaymentLabel = isGraduated
    ? isDeactivated
      ? 'Deactivated'
      : 'None (Graduated)'
    : subscriptionType === 'free'
      ? isDeactivated
        ? 'Deactivated'
        : 'None (Free Subs)'
      : isPaid
        ? 'None'
        : `Rp ${monthlyFee.toLocaleString('en-US')}`;

  return {
    studentId: student.id,
    studentName: student.name,
    batch: student.batch,
    level: student.level,
    parentName: student.parentName?.trim() || '-',
    parentPhone: student.parentPhoneNumber?.trim() || '-',
    subscriptionType,
    subscriptionTypeLabel,
    hasTransferProof,
    transferProofDataUrl: student.transferProofDataUrl,
    isDeactivated,
    isGraduated,
    isPaid,
    isActivePeriod,
    validityLabel,
    pendingPaymentAmount,
    pendingPaymentLabel,
    paymentStatusLabel: isPaid ? 'Paid' : 'Unpaid',
  };
}
