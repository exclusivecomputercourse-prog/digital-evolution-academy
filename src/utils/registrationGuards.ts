import { ApplicantRecord, LearningMode, StudentRecord } from '../types/lms';

const BLOCKED_APPLICANT_MESSAGE =
  'Pendaftaran baru atas nama ini diblokir karena siswa sudah terdaftar aktif (tidak dapat mendaftar ulang atau memakai voucher sebagai pendaftar baru). Silakan masuk lewat tab Siswa Aktif.';

export const FREE_VOUCHER_CODES = [
  'NAN001',
  'NAN002',
  'NAN003',
  'NAN004',
  'NAN005',
] as const;

/**
 * Voucher registration automatically deactivates starting 31 December 2026 00:00 WIB (UTC+7).
 */
export const VOUCHER_DISABLED_AT_ISO = '2026-12-31T00:00:00+07:00';
export const VOUCHER_DISABLED_AT_MS = Date.parse(VOUCHER_DISABLED_AT_ISO);

export function normalizeVoucherCode(raw?: string | null): string {
  return (raw ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
}

export function isVoucherRegistrationDisabled(
  nowMs: number = Date.now()
): boolean {
  return nowMs >= VOUCHER_DISABLED_AT_MS;
}

export function getUsedVoucherCodes(
  students: Pick<StudentRecord, 'voucherCode'>[] = [],
  applicants: Pick<ApplicantRecord, 'voucherCode'>[] = []
): Set<string> {
  const used = new Set<string>();
  for (const stu of students) {
    const clean = normalizeVoucherCode(stu.voucherCode);
    if (clean) used.add(clean);
  }
  for (const app of applicants) {
    const clean = normalizeVoucherCode(app.voucherCode);
    if (clean) used.add(clean);
  }
  return used;
}

export function validateVoucherCode(
  rawCode: string | undefined | null,
  context: {
    students?: Pick<StudentRecord, 'voucherCode'>[];
    applicants?: Pick<ApplicantRecord, 'voucherCode'>[];
    nowMs?: number;
  } = {}
): { valid: true; code: string } | { valid: false; reason: string } {
  const nowMs = context.nowMs ?? Date.now();
  if (isVoucherRegistrationDisabled(nowMs)) {
    return {
      valid: false,
      reason:
        'Pendaftaran via Voucher telah dinonaktifkan per 31 Desember 2026. Silakan mendaftar dengan mengunggah bukti transfer.',
    };
  }

  const code = normalizeVoucherCode(rawCode);
  if (!code) {
    return {
      valid: false,
      reason:
        'Masukkan kode voucher gratis yang valid untuk mendaftar tanpa bukti transfer.',
    };
  }

  if (!(FREE_VOUCHER_CODES as readonly string[]).includes(code)) {
    return {
      valid: false,
      reason:
        'Kode voucher gratis tidak valid atau tidak terdaftar. Periksa kembali kode voucher Anda atau unggah bukti transfer.',
    };
  }

  const used = getUsedVoucherCodes(context.students, context.applicants);
  if (used.has(code)) {
    return {
      valid: false,
      reason: `Kode voucher "${code}" sudah digunakan pada pendaftaran lain.`,
    };
  }

  return { valid: true, code };
}

export function validateRegistrationPaymentEligibility(
  input: {
    learningMode?: LearningMode;
    transferProofDataUrl?: string;
    voucherCode?: string;
  },
  context: {
    students?: Pick<StudentRecord, 'voucherCode'>[];
    applicants?: Pick<ApplicantRecord, 'voucherCode'>[];
    nowMs?: number;
  } = {}
):
  | {
      valid: true;
      method: 'transfer' | 'voucher';
      normalizedVoucherCode?: string;
    }
  | { valid: false; reason: string } {
  const nowMs = context.nowMs ?? Date.now();
  const voucherDisabled = isVoucherRegistrationDisabled(nowMs);
  const cleanVoucher = normalizeVoucherCode(input.voucherCode);
  const hasTransferProof = Boolean(input.transferProofDataUrl?.trim());
  const isVoucherAttempt =
    input.learningMode === 'voucher' || cleanVoucher.length > 0;

  if (isVoucherAttempt) {
    if (voucherDisabled) {
      return {
        valid: false,
        reason:
          'Pendaftaran via Voucher telah dinonaktifkan per 31 Desember 2026. Silakan pilih program Online/Offline/VIP dan unggah bukti transfer.',
      };
    }
    const voucherCheck = validateVoucherCode(cleanVoucher, context);
    if (!voucherCheck.valid) {
      return voucherCheck;
    }
    return {
      valid: true,
      method: 'voucher',
      normalizedVoucherCode: voucherCheck.code,
    };
  }

  if (!hasTransferProof) {
    return {
      valid: false,
      reason: voucherDisabled
        ? 'Bukti transfer wajib diunggah sebelum menyelesaikan pendaftaran.'
        : 'Bukti transfer wajib diunggah sebelum menyelesaikan pendaftaran (kecuali menggunakan kode voucher gratis yang masih berlaku s.d. 30 Desember 2026).',
    };
  }

  return {
    valid: true,
    method: 'transfer',
  };
}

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
