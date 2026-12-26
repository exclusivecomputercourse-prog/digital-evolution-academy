import { AccelerateVipModuleNumber } from '../types/lms';

const VIP_DRAFT_PREFIX = 'ids_lab_accelerate_vip_draft_v1';
const VIP_CAPTURE_PREFIX = 'ids_lab_accelerate_vip_capture_v1';

export interface StoredVipDraft {
  workUrl: string;
  notes: string;
  updatedAt: string;
}

export type VipDraftSaveResult =
  | { saved: true }
  | { saved: false; error: string };

function sanitizeScopePart(raw: string): string {
  return raw.trim().replace(/[^a-zA-Z0-9_-]/g, '_') || 'anon';
}

export function getVipDraftStorageKey(
  studentId: string,
  moduleNumber: AccelerateVipModuleNumber
): string {
  return `${VIP_DRAFT_PREFIX}:${sanitizeScopePart(studentId)}:M${moduleNumber}`;
}

export function getVipCaptureStorageKey(
  studentId: string,
  moduleNumber: AccelerateVipModuleNumber
): string {
  return `${VIP_CAPTURE_PREFIX}:${sanitizeScopePart(studentId)}:M${moduleNumber}`;
}

export function loadVipDraft(
  studentId: string,
  moduleNumber: AccelerateVipModuleNumber
): StoredVipDraft | null {
  if (typeof window === 'undefined' || !studentId.trim()) return null;
  try {
    const raw = window.localStorage.getItem(
      getVipDraftStorageKey(studentId, moduleNumber)
    );
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredVipDraft>;
    return {
      workUrl: typeof parsed.workUrl === 'string' ? parsed.workUrl : '',
      notes: typeof parsed.notes === 'string' ? parsed.notes : '',
      updatedAt:
        typeof parsed.updatedAt === 'string'
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveVipDraft(
  studentId: string,
  moduleNumber: AccelerateVipModuleNumber,
  draft: StoredVipDraft
): VipDraftSaveResult {
  if (typeof window === 'undefined' || !studentId.trim()) {
    return { saved: true };
  }
  try {
    window.localStorage.setItem(
      getVipDraftStorageKey(studentId, moduleNumber),
      JSON.stringify(draft)
    );
    return { saved: true };
  } catch (err) {
    const msg =
      err instanceof Error && err.name === 'QuotaExceededError'
        ? 'Penyimpanan lokal browser penuh (QuotaExceededError). Perkecil ukuran screenshot atau hapus draf lama.'
        : 'Gagal menyimpan draf modul Accelerate VIP di penyimpanan lokal browser.';
    return { saved: false, error: msg };
  }
}

export function clearVipDraft(
  studentId: string,
  moduleNumber: AccelerateVipModuleNumber
): void {
  if (typeof window === 'undefined' || !studentId.trim()) return;
  try {
    window.localStorage.removeItem(getVipDraftStorageKey(studentId, moduleNumber));
    window.localStorage.removeItem(
      getVipCaptureStorageKey(studentId, moduleNumber)
    );
  } catch {
    // Ignore storage removal errors
  }
}

export function loadVipDraftCapture(
  studentId: string,
  moduleNumber: AccelerateVipModuleNumber
): string | undefined {
  if (typeof window === 'undefined' || !studentId.trim()) return undefined;
  try {
    const val = window.localStorage.getItem(
      getVipCaptureStorageKey(studentId, moduleNumber)
    );
    return val && val.startsWith('data:image/') ? val : undefined;
  } catch {
    return undefined;
  }
}

export function saveVipDraftCapture(
  studentId: string,
  moduleNumber: AccelerateVipModuleNumber,
  captureDataUrl: string | undefined
): VipDraftSaveResult {
  if (typeof window === 'undefined' || !studentId.trim()) {
    return { saved: true };
  }
  const key = getVipCaptureStorageKey(studentId, moduleNumber);
  try {
    if (!captureDataUrl) {
      window.localStorage.removeItem(key);
      return { saved: true };
    }
    window.localStorage.setItem(key, captureDataUrl);
    return { saved: true };
  } catch (err) {
    const msg =
      err instanceof Error && err.name === 'QuotaExceededError'
        ? 'Penyimpanan lokal browser penuh untuk menyimpan gambar bukti. Gunakan tautan Google Sheets sebagai bukti utama.'
        : 'Gagal menyimpan pratinjau screenshot ke penyimpanan lokal browser.';
    return { saved: false, error: msg };
  }
}
