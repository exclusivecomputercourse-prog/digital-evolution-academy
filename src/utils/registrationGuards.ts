import { StudentRecord } from '../types/lms';

const BLOCKED_APPLICANT_MESSAGE =
  'Pendaftaran baru atas nama ini diblokir karena siswa sudah terdaftar aktif (tidak dapat mendaftar ulang atau memakai voucher sebagai pendaftar baru). Silakan masuk lewat tab Siswa Aktif.';

export class BlockedApplicantRegistrationError extends Error {
  constructor(message = BLOCKED_APPLICANT_MESSAGE) {
    super(message);
    this.name = 'BlockedApplicantRegistrationError';
  }
}

export function normalizeApplicantName(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Checks whether a new applicant name matches blocked re-registrations
 * (Ginnanafsi / Ginannafsi and Fitri, plus already-active students matching full name).
 */
export function findBlockedApplicantName(
  rawName: string,
  existingStudents: Pick<StudentRecord, 'name'>[] = []
): { blocked: boolean; reason?: string } {
  const normalized = normalizeApplicantName(rawName);
  if (!normalized) {
    return { blocked: false };
  }

  const tokens = normalized.split(' ').filter(Boolean);
  const squashed = normalized.replace(/(.)\1+/g, '$1');

  const isGinnanafsi =
    squashed.includes('ginanafsi') ||
    tokens.some((t) => t.replace(/(.)\1+/g, '$1') === 'ginanafsi');

  const isFitri = tokens.includes('fitri');

  if (isGinnanafsi || isFitri) {
    return {
      blocked: true,
      reason: BLOCKED_APPLICANT_MESSAGE,
    };
  }

  if (
    existingStudents.some(
      (stu) => normalizeApplicantName(stu.name) === normalized
    )
  ) {
    return {
      blocked: true,
      reason: BLOCKED_APPLICANT_MESSAGE,
    };
  }

  return { blocked: false };
}
