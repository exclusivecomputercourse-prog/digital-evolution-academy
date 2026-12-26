import { AccelerateSyncStatus, AccelerateTierNumber } from '../types/lms';
import type { StorageLike } from './projectDraftStorage';

export interface PersistedAccelerateTierDraft {
  studentId: string;
  tier: AccelerateTierNumber;
  workUrl: string;
  secondaryUrl: string;
  notes: string;
  checklistDone: string[];
  editedRevision: number;
  editedAt?: string;
  savedAt?: string;
  syncStatus: AccelerateSyncStatus;
  syncError?: string;
  submissionId?: string;
  hasCaptureImage?: boolean;
  captureSaveFailed?: boolean;
  captureSaveError?: string;
}

export interface AccelerateDraftRuntimeState extends PersistedAccelerateTierDraft {
  captureDataUrl?: string;
}

export function getAccelerateDraftKey(
  studentScopeKey: string,
  tier: AccelerateTierNumber
): string {
  return `ids_lab_accelerate_draft_v1:${studentScopeKey}:T${tier}`;
}

export function getAccelerateCaptureKey(
  studentScopeKey: string,
  tier: AccelerateTierNumber
): string {
  return `ids_lab_accelerate_capture_v1:${studentScopeKey}:T${tier}`;
}

function resolveStore(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  return typeof window !== 'undefined' ? window.localStorage : null;
}

export function loadAccelerateTierDraft(
  studentScopeKey: string,
  tier: AccelerateTierNumber,
  storage?: StorageLike | null
): AccelerateDraftRuntimeState | null {
  const store = resolveStore(storage);
  if (!store || !studentScopeKey) return null;
  try {
    const raw = store.getItem(getAccelerateDraftKey(studentScopeKey, tier));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedAccelerateTierDraft>;
    // Enforce strict ownership match so shared PC drafts cannot leak across accounts
    if (parsed.studentId !== studentScopeKey || parsed.tier !== tier) {
      return null;
    }
    const captureRaw = store.getItem(
      getAccelerateCaptureKey(studentScopeKey, tier)
    );
    let captureDataUrl: string | undefined;
    let captureLoadFailed = Boolean(parsed.captureSaveFailed);
    let captureLoadError = parsed.captureSaveError;

    if (parsed.hasCaptureImage && !captureLoadFailed) {
      if (captureRaw && captureRaw.trim()) {
        captureDataUrl = captureRaw;
      } else {
        captureLoadFailed = true;
        captureLoadError =
          'Gambar draf lokal tidak ditemukan atau terpotong. Unggah ulang screenshot sebelum mengirim.';
      }
    }

    return {
      studentId: studentScopeKey,
      tier,
      workUrl: typeof parsed.workUrl === 'string' ? parsed.workUrl : '',
      secondaryUrl:
        typeof parsed.secondaryUrl === 'string' ? parsed.secondaryUrl : '',
      notes: typeof parsed.notes === 'string' ? parsed.notes : '',
      checklistDone: Array.isArray(parsed.checklistDone)
        ? parsed.checklistDone.filter((x): x is string => typeof x === 'string')
        : [],
      editedRevision:
        typeof parsed.editedRevision === 'number' ? parsed.editedRevision : 1,
      editedAt: parsed.editedAt,
      savedAt: parsed.savedAt,
      syncStatus: parsed.syncStatus ?? 'local_draft',
      syncError: parsed.syncError,
      submissionId: parsed.submissionId,
      hasCaptureImage: Boolean(captureDataUrl),
      captureSaveFailed: captureLoadFailed,
      captureSaveError: captureLoadError,
      captureDataUrl,
    };
  } catch {
    return null;
  }
}

export function saveAccelerateTierDraft(
  studentScopeKey: string,
  tier: AccelerateTierNumber,
  draft: {
    workUrl: string;
    secondaryUrl: string;
    notes: string;
    checklistDone: string[];
    captureDataUrl?: string;
    editedRevision: number;
    syncStatus: AccelerateSyncStatus;
    syncError?: string;
    submissionId?: string;
  },
  storage?: StorageLike | null
): { ok: boolean; captureFailed: boolean; error?: string } {
  const store = resolveStore(storage);
  if (!store || !studentScopeKey) {
    return {
      ok: false,
      captureFailed: false,
      error: 'Penyimpanan lokal tidak tersedia pada lingkungan ini.',
    };
  }

  const nowIso = new Date().toISOString();
  const captureKey = getAccelerateCaptureKey(studentScopeKey, tier);
  const draftKey = getAccelerateDraftKey(studentScopeKey, tier);
  const hasImage = Boolean(draft.captureDataUrl?.trim());
  let captureFailed = false;
  let captureError: string | undefined;

  if (hasImage && draft.captureDataUrl) {
    try {
      store.setItem(captureKey, draft.captureDataUrl);
      const verify = store.getItem(captureKey);
      if (verify !== draft.captureDataUrl) {
        captureFailed = true;
        captureError =
          'Gagal memverifikasi penyimpanan gambar di browser (kuota penuh).';
      }
    } catch {
      captureFailed = true;
      captureError =
        'Penyimpanan gambar lokal penuh (QuotaExceeded). Perkecil gambar sebelum menyimpan.';
    }
  } else {
    try {
      store.removeItem(captureKey);
    } catch {
      // Ignore cleanup failures
    }
  }

  const payload: PersistedAccelerateTierDraft = {
    studentId: studentScopeKey,
    tier,
    workUrl: draft.workUrl,
    secondaryUrl: draft.secondaryUrl,
    notes: draft.notes,
    checklistDone: draft.checklistDone,
    editedRevision: draft.editedRevision,
    editedAt: nowIso,
    savedAt: captureFailed ? undefined : nowIso,
    syncStatus: captureFailed ? 'sync_failed' : draft.syncStatus,
    syncError: captureError ?? draft.syncError,
    submissionId: draft.submissionId,
    hasCaptureImage: hasImage && !captureFailed,
    captureSaveFailed: captureFailed,
    captureSaveError: captureError,
  };

  try {
    store.setItem(draftKey, JSON.stringify(payload));
    return {
      ok: !captureFailed,
      captureFailed,
      error: captureError,
    };
  } catch {
    return {
      ok: false,
      captureFailed: true,
      error:
        'Penyimpanan browser (localStorage) penuh. Hapus draf lama atau perkecil lampiran.',
    };
  }
}

export function clearAccelerateTierDraft(
  studentScopeKey: string,
  tier: AccelerateTierNumber,
  storage?: StorageLike | null
): void {
  const store = resolveStore(storage);
  if (!store || !studentScopeKey) return;
  try {
    store.removeItem(getAccelerateDraftKey(studentScopeKey, tier));
    store.removeItem(getAccelerateCaptureKey(studentScopeKey, tier));
  } catch {
    // Ignore cleanup errors
  }
}
