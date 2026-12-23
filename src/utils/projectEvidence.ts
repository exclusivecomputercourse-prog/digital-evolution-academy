import {
  ProjectEvidenceSlot,
  StudentProjectEvidence,
  StudentTaskSubmission,
} from '../types/lms';
import { StorageLike } from './projectDraftStorage';

export type ProjectEvidenceSlotName = 'spreadsheet' | 'document';

export interface ProjectUrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  host?: string;
  detectedService?: 'spreadsheet' | 'document' | 'drive_generic';
  fileId?: string;
  isGenericDriveLink?: boolean;
  serviceWarning?: string;
  error?: string;
}

/**
 * Strictly validates an HTTPS URL for the Level 3 exam's Spreadsheet or Docs slot.
 * Rejects plain text (like "abcdefgh"), non-HTTPS schemes, URLs without a real file ID,
 * and cross-service mismatches (e.g. Docs link inside Spreadsheet slot), while keeping
 * legitimate generic Drive links flagged for mentor file-type verification.
 */
export function validateProjectEvidenceUrl(
  rawUrl: string,
  expectedSlot: ProjectEvidenceSlotName
): ProjectUrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error:
        'Format tautan tidak valid. Tempel tautan lengkap yang diawali https:// (bukan teks biasa).',
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: 'Tautan bukti wajib memakai protokol aman https://.',
    };
  }

  const host = parsed.hostname.toLowerCase();
  const path = parsed.pathname;

  if (host === 'docs.google.com') {
    const sheetMatch = path.match(/^\/spreadsheets\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{10,})/);
    if (sheetMatch) {
      if (expectedSlot === 'document') {
        return {
          valid: false,
          detectedService: 'spreadsheet',
          error:
            'Tautan ini mengarah ke Google Sheets. Tempel tautan Google Docs (/document/d/...) di kolom Tugas 2, atau pindahkan tautan ini ke Tugas 1.',
        };
      }
      return {
        valid: true,
        normalizedUrl: trimmed,
        host,
        detectedService: 'spreadsheet',
        fileId: sheetMatch[1],
        isGenericDriveLink: false,
      };
    }

    const docMatch = path.match(/^\/document\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{10,})/);
    if (docMatch) {
      if (expectedSlot === 'spreadsheet') {
        return {
          valid: false,
          detectedService: 'document',
          error:
            'Tautan ini mengarah ke Google Docs. Tempel tautan Google Sheets (/spreadsheets/d/...) di kolom Tugas 1, atau pindahkan tautan ini ke Tugas 2.',
        };
      }
      return {
        valid: true,
        normalizedUrl: trimmed,
        host,
        detectedService: 'document',
        fileId: docMatch[1],
        isGenericDriveLink: false,
      };
    }

    if (path.includes('/presentation/') || path.includes('/forms/')) {
      return {
        valid: false,
        error:
          expectedSlot === 'spreadsheet'
            ? 'Kolom ini memerlukan tautan berkas Google Sheets atau Google Drive.'
            : 'Kolom ini memerlukan tautan berkas Google Docs atau Google Drive.',
      };
    }

    return {
      valid: false,
      error:
        'ID berkas Google belum ditemukan. Buka berkas tugasnya terlebih dahulu lalu salin tautan lengkap (.../d/ID_BERKAS/...).',
    };
  }

  if (host === 'drive.google.com') {
    const fileMatch = path.match(/^\/file\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{10,})/);
    const folderMatch = path.match(/^\/drive\/(?:u\/\d+\/)?folders\/([a-zA-Z0-9_-]{10,})/);
    const openId = path === '/open' ? parsed.searchParams.get('id') : null;
    const validOpenId =
      openId && /^[a-zA-Z0-9_-]{10,}$/.test(openId) ? openId : null;
    const fileId = fileMatch?.[1] ?? folderMatch?.[1] ?? validOpenId;

    if (fileId) {
      return {
        valid: true,
        normalizedUrl: trimmed,
        host,
        detectedService: 'drive_generic',
        fileId,
        isGenericDriveLink: true,
        serviceWarning:
          'Tautan Google Drive umum — jenis file (Sheets/Docs) akan diperiksa mentor saat verifikasi.',
      };
    }

    return {
      valid: false,
      error:
        'Tautan Google Drive belum memuat ID file atau folder yang sah.',
    };
  }

  return {
    valid: false,
    error:
      expectedSlot === 'spreadsheet'
        ? 'Gunakan tautan Google Sheets (https://docs.google.com/spreadsheets/d/...) atau Google Drive yang sah.'
        : 'Gunakan tautan Google Docs (https://docs.google.com/document/d/...) atau Google Drive yang sah.',
  };
}

export interface PersistedL3ProjectDraft {
  spreadCaptureDataUrl: string;
  spreadUrl: string;
  spreadDriveFileUrl?: string;
  spreadDriveFolderUrl?: string;
  spreadSyncStatus?: 'empty' | 'local_saved' | 'sync_failed' | 'synced';
  spreadSyncError?: string;
  docsCaptureDataUrl: string;
  docsUrl: string;
  docsDriveFileUrl?: string;
  docsDriveFolderUrl?: string;
  docsSyncStatus?: 'empty' | 'local_saved' | 'sync_failed' | 'synced';
  docsSyncError?: string;
  savedAt?: string;
  storageError?: string;
}

export function getL3DraftStorageKey(studentScopeKey: string): string {
  return `ids_lab_l3_project_drafts_v2:${studentScopeKey}`;
}

export function loadL3ProjectDrafts(
  studentScopeKey: string,
  storage?: StorageLike | null
): { drafts: Record<string, PersistedL3ProjectDraft>; loadError?: string } {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!store) return { drafts: {} };
  try {
    const raw = store.getItem(getL3DraftStorageKey(studentScopeKey));
    if (!raw) return { drafts: {} };
    const parsed = JSON.parse(raw) as Record<string, PersistedL3ProjectDraft>;
    if (!parsed || typeof parsed !== 'object') return { drafts: {} };
    return { drafts: parsed };
  } catch {
    return {
      drafts: {},
      loadError:
        'Draf bukti Ujian Tahun Ke-1 sebelumnya tidak terbaca. Periksa ulang kedua bukti sebelum mengirim.',
    };
  }
}

export function saveL3ProjectDraft(
  studentScopeKey: string,
  taskKey: string,
  draft: PersistedL3ProjectDraft,
  storage?: StorageLike | null
): { ok: boolean; errorMessage?: string } {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!store) {
    return {
      ok: false,
      errorMessage:
        'Penyimpanan browser tidak tersedia; bukti belum dapat dikonfirmasi tersimpan.',
    };
  }
  try {
    const key = getL3DraftStorageKey(studentScopeKey);
    const existingRaw = store.getItem(key);
    const map: Record<string, PersistedL3ProjectDraft> = existingRaw
      ? (JSON.parse(existingRaw) as Record<string, PersistedL3ProjectDraft>)
      : {};
    const prevSlot = map[taskKey];
    const nextDraft: PersistedL3ProjectDraft = {
      spreadCaptureDataUrl:
        draft.spreadCaptureDataUrl ?? prevSlot?.spreadCaptureDataUrl ?? '',
      spreadUrl: draft.spreadUrl ?? prevSlot?.spreadUrl ?? '',
      spreadDriveFileUrl:
        draft.spreadDriveFileUrl !== undefined
          ? draft.spreadDriveFileUrl
          : prevSlot?.spreadDriveFileUrl,
      spreadDriveFolderUrl:
        draft.spreadDriveFolderUrl !== undefined
          ? draft.spreadDriveFolderUrl
          : prevSlot?.spreadDriveFolderUrl,
      spreadSyncStatus: draft.spreadSyncStatus ?? prevSlot?.spreadSyncStatus,
      spreadSyncError: draft.spreadSyncError,
      docsCaptureDataUrl:
        draft.docsCaptureDataUrl ?? prevSlot?.docsCaptureDataUrl ?? '',
      docsUrl: draft.docsUrl ?? prevSlot?.docsUrl ?? '',
      docsDriveFileUrl:
        draft.docsDriveFileUrl !== undefined
          ? draft.docsDriveFileUrl
          : prevSlot?.docsDriveFileUrl,
      docsDriveFolderUrl:
        draft.docsDriveFolderUrl !== undefined
          ? draft.docsDriveFolderUrl
          : prevSlot?.docsDriveFolderUrl,
      docsSyncStatus: draft.docsSyncStatus ?? prevSlot?.docsSyncStatus,
      docsSyncError: draft.docsSyncError,
      savedAt: new Date().toISOString(),
    };
    map[taskKey] = nextDraft;
    const serialized = JSON.stringify(map);
    store.setItem(key, serialized);
    const verify = store.getItem(key);
    if (!verify) {
      return {
        ok: false,
        errorMessage:
          'Penyimpanan lokal gagal memverifikasi bukti Ujian Tahun Ke-1. Coba perkecil gambar atau tempel tautan berkas.',
      };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      errorMessage:
        'Memori browser penuh saat menyimpan bukti Ujian Tahun Ke-1. Tempel tautan Google Docs/Sheets atau hapus tangkapan layar lama.',
    };
  }
}

export function buildProjectEvidenceSlot(params: {
  slot: ProjectEvidenceSlotName;
  captureDataUrl?: string;
  workUrl?: string;
  driveFileUrl?: string;
  driveFolderUrl?: string;
  syncStatus?: ProjectEvidenceSlot['syncStatus'];
  syncError?: string;
  updatedAt?: string;
}): ProjectEvidenceSlot {
  const cleanUrl = (params.workUrl ?? '').trim();
  const cleanCapture = (params.captureDataUrl ?? '').trim();
  const validation = cleanUrl
    ? validateProjectEvidenceUrl(cleanUrl, params.slot)
    : undefined;
  const hasUrl = Boolean(validation?.valid && validation.normalizedUrl);
  const hasCapture = cleanCapture.length > 0;
  const type = hasCapture ? 'image' : hasUrl ? 'url' : undefined;

  return {
    slot: params.slot,
    ...(type ? { type } : {}),
    ...(hasUrl ? { workUrl: validation!.normalizedUrl } : {}),
    ...(hasCapture ? { captureDataUrl: cleanCapture } : {}),
    ...(params.driveFileUrl ? { driveFileUrl: params.driveFileUrl } : {}),
    ...(params.driveFolderUrl ? { driveFolderUrl: params.driveFolderUrl } : {}),
    ...(validation?.host ? { urlHost: validation.host } : {}),
    ...(validation?.detectedService
      ? { detectedService: validation.detectedService }
      : {}),
    ...(validation?.isGenericDriveLink !== undefined
      ? { isGenericDriveLink: validation.isGenericDriveLink }
      : {}),
    ...(validation?.serviceWarning
      ? { serviceWarning: validation.serviceWarning }
      : {}),
    syncStatus:
      params.syncStatus ?? (type ? 'local_saved' : 'empty'),
    ...(params.syncError ? { syncError: params.syncError } : {}),
    updatedAt: params.updatedAt ?? new Date().toISOString(),
  };
}

/**
 * Checks whether a submission object is a legacy single-proof L3 project record
 * created prior to the dual-evidence fix. Never invalidates prior 'lulus' passes.
 */
export function resolveLegacyOrDualEvidence(sub: StudentTaskSubmission): {
  mode: 'dual' | 'legacy_single' | 'none';
  evidence?: StudentProjectEvidence;
  legacyLabel?: string;
} {
  if (sub.projectEvidence?.spreadsheet || sub.projectEvidence?.document) {
    return {
      mode: 'dual',
      evidence: sub.projectEvidence,
    };
  }
  const hasLegacyProof = Boolean(
    sub.captureDataUrl?.trim() ||
      sub.workUrl?.trim() ||
      sub.driveFileUrl?.trim()
  );
  if (sub.level === 3 && sub.stepIndex >= 14 && hasLegacyProof) {
    return {
      mode: 'legacy_single',
      legacyLabel: 'Bukti lama (sebelum pembaruan 2 bukti terpisah)',
    };
  }
  return { mode: 'none' };
}

/**
 * Deterministic fingerprint for an L3 dual-proof draft so in-flight submissions can
 * detect whether the student edited either slot while waiting on the server.
 */
export function computeL3EvidenceFingerprint(draft: {
  spreadCaptureDataUrl?: string;
  spreadUrl?: string;
  docsCaptureDataUrl?: string;
  docsUrl?: string;
}): string {
  const sUrl = (draft.spreadUrl ?? '').trim();
  const dUrl = (draft.docsUrl ?? '').trim();
  const sCap = (draft.spreadCaptureDataUrl ?? '').trim();
  const dCap = (draft.docsCaptureDataUrl ?? '').trim();
  return [
    `su:${sUrl}`,
    `sc:${sCap.length}:${sCap.slice(-24)}`,
    `du:${dUrl}`,
    `dc:${dCap.length}:${dCap.slice(-24)}`,
  ].join('|');
}

export interface L3CommitResult {
  syncedToCloud: boolean;
  errorMessage?: string;
}

export interface ExecuteL3SubmissionParams<TState extends {
  spreadCaptureDataUrl: string;
  spreadUrl: string;
  spreadDriveFileUrl?: string;
  spreadDriveFolderUrl?: string;
  spreadSyncStatus?: 'empty' | 'local_saved' | 'sync_failed' | 'synced';
  spreadSyncError?: string;
  docsCaptureDataUrl: string;
  docsUrl: string;
  docsDriveFileUrl?: string;
  docsDriveFolderUrl?: string;
  docsSyncStatus?: 'empty' | 'local_saved' | 'sync_failed' | 'synced';
  docsSyncError?: string;
  storageError?: string;
  cloudSyncPending?: boolean;
  cloudSyncError?: string;
}> {
  candidate: TState;
  getLatestFingerprint: () => string;
  hasDriveWebhook: boolean;
  uploadSlotImage: (slot: ProjectEvidenceSlotName, dataUrl: string) => Promise<{
    syncedToDrive: boolean;
    fileUrl?: string;
    folderUrl?: string;
    errorMessage?: string;
  }>;
  saveLocalDraft: (nextState: TState) => { ok: boolean; errorMessage?: string };
  commitToServer: (params: {
    attemptId: string;
    draftFingerprint: string;
    nextState: TState;
    spreadsheetSlot: ProjectEvidenceSlot;
    documentSlot: ProjectEvidenceSlot;
  }) => Promise<L3CommitResult>;
  onSlowNotice?: (message: string) => void;
  slowThresholdMs?: number;
  inFlightTracker: {
    currentAttemptId: string | null;
    committedFingerprints: Set<string>;
  };
}

export async function executeL3ProjectSubmission<
  TState extends {
    spreadCaptureDataUrl: string;
    spreadUrl: string;
    spreadDriveFileUrl?: string;
    spreadDriveFolderUrl?: string;
    spreadSyncStatus?: 'empty' | 'local_saved' | 'sync_failed' | 'synced';
    spreadSyncError?: string;
    docsCaptureDataUrl: string;
    docsUrl: string;
    docsDriveFileUrl?: string;
    docsDriveFolderUrl?: string;
    docsSyncStatus?: 'empty' | 'local_saved' | 'sync_failed' | 'synced';
    docsSyncError?: string;
    storageError?: string;
    cloudSyncPending?: boolean;
    cloudSyncError?: string;
  },
>(
  params: ExecuteL3SubmissionParams<TState>
): Promise<{
  ok: boolean;
  ignored?: boolean;
  stale?: boolean;
  syncedToCloud?: boolean;
  nextState: TState;
  errorMessage?: string;
}> {
  const {
    candidate,
    getLatestFingerprint,
    hasDriveWebhook,
    uploadSlotImage,
    saveLocalDraft,
    commitToServer,
    onSlowNotice,
    slowThresholdMs = 2200,
    inFlightTracker,
  } = params;

  const spreadOk =
    candidate.spreadCaptureDataUrl.trim().length > 0 ||
    validateProjectEvidenceUrl(candidate.spreadUrl, 'spreadsheet').valid;
  const docsOk =
    candidate.docsCaptureDataUrl.trim().length > 0 ||
    validateProjectEvidenceUrl(candidate.docsUrl, 'document').valid;
  if (!spreadOk || !docsOk) {
    return {
      ok: false,
      nextState: candidate,
      errorMessage:
        'Pastikan kedua bukti (Spreadsheet & Google Docs) sudah lengkap dan valid.',
    };
  }

  // Block duplicate concurrent submit clicks while one attempt is in flight
  if (inFlightTracker.currentAttemptId !== null) {
    return {
      ok: false,
      ignored: true,
      nextState: candidate,
      errorMessage: 'Pengiriman sedang berjalan. Mohon tunggu hingga selesai.',
    };
  }

  const draftFingerprint = computeL3EvidenceFingerprint(candidate);
  const attemptId = `l3_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  inFlightTracker.currentAttemptId = attemptId;

  let nextState: TState = { ...candidate };

  try {
    if (hasDriveWebhook) {
      if (nextState.spreadCaptureDataUrl && !nextState.spreadDriveFileUrl) {
        const resSpread = await uploadSlotImage(
          'spreadsheet',
          nextState.spreadCaptureDataUrl
        );
        if (resSpread.errorMessage) {
          nextState.spreadSyncStatus = 'sync_failed';
          nextState.spreadSyncError = resSpread.errorMessage;
        } else if (resSpread.syncedToDrive) {
          nextState.spreadDriveFileUrl = resSpread.fileUrl;
          nextState.spreadDriveFolderUrl = resSpread.folderUrl;
          nextState.spreadSyncStatus = 'synced';
          nextState.spreadSyncError = undefined;
        }
      }

      if (nextState.docsCaptureDataUrl && !nextState.docsDriveFileUrl) {
        const resDocs = await uploadSlotImage('document', nextState.docsCaptureDataUrl);
        if (resDocs.errorMessage) {
          nextState.docsSyncStatus = 'sync_failed';
          nextState.docsSyncError = resDocs.errorMessage;
        } else if (resDocs.syncedToDrive) {
          nextState.docsDriveFileUrl = resDocs.fileUrl;
          nextState.docsDriveFolderUrl = resDocs.folderUrl;
          nextState.docsSyncStatus = 'synced';
          nextState.docsSyncError = undefined;
        }
      }
    }

    if (nextState.spreadSyncStatus !== 'sync_failed') {
      nextState.spreadSyncStatus = nextState.spreadDriveFileUrl
        ? 'synced'
        : 'local_saved';
    }
    if (nextState.docsSyncStatus !== 'sync_failed') {
      nextState.docsSyncStatus = nextState.docsDriveFileUrl ? 'synced' : 'local_saved';
    }

    const slotFailed =
      nextState.spreadSyncStatus === 'sync_failed' ||
      nextState.docsSyncStatus === 'sync_failed';

    const draftPersist = saveLocalDraft(nextState);
    if (!draftPersist.ok) {
      nextState = { ...nextState, storageError: draftPersist.errorMessage };
      return {
        ok: false,
        nextState,
        errorMessage: draftPersist.errorMessage,
      };
    }

    const spreadsheetSlot = buildProjectEvidenceSlot({
      slot: 'spreadsheet',
      captureDataUrl: nextState.spreadCaptureDataUrl,
      workUrl: nextState.spreadUrl,
      driveFileUrl: nextState.spreadDriveFileUrl,
      driveFolderUrl: nextState.spreadDriveFolderUrl,
      syncStatus: nextState.spreadSyncStatus,
      syncError: nextState.spreadSyncError,
    });
    const documentSlot = buildProjectEvidenceSlot({
      slot: 'document',
      captureDataUrl: nextState.docsCaptureDataUrl,
      workUrl: nextState.docsUrl,
      driveFileUrl: nextState.docsDriveFileUrl,
      driveFolderUrl: nextState.docsDriveFolderUrl,
      syncStatus: nextState.docsSyncStatus,
      syncError: nextState.docsSyncError,
    });

    if (slotFailed) {
      nextState = {
        ...nextState,
        cloudSyncPending: true,
        storageError: undefined,
      };
      saveLocalDraft(nextState);
      return {
        ok: false,
        nextState,
        errorMessage:
          'Salah satu bukti gagal diunggah. Klik Kirim Ulang hanya pada bukti yang gagal.',
      };
    }

    // UI-only slow network timer: never aborts, never sends a second academic update!
    let slowTimer: ReturnType<typeof setTimeout> | null = null;
    if (onSlowNotice && slowThresholdMs > 0) {
      slowTimer = setTimeout(() => {
        if (inFlightTracker.currentAttemptId === attemptId) {
          onSlowNotice(
            'Masih menyimpan kedua bukti ke server... Mohon tunggu sebentar, jangan tutup modal.'
          );
        }
      }, slowThresholdMs);
    }

    let commitRes: L3CommitResult;
    try {
      commitRes = await commitToServer({
        attemptId,
        draftFingerprint,
        nextState,
        spreadsheetSlot,
        documentSlot,
      });
    } finally {
      if (slowTimer !== null) clearTimeout(slowTimer);
    }

    // Ignore stale response if student edited inputs while request was in flight
    const latestFp = getLatestFingerprint();
    if (latestFp !== draftFingerprint) {
      const staleMsg =
        'Bukti telah diubah saat proses simpan berlangsung. Klik Kirim Ulang untuk mengirim versi terbaru.';
      nextState = {
        ...nextState,
        cloudSyncPending: !inFlightTracker.committedFingerprints.has(latestFp),
        cloudSyncError: staleMsg,
      };
      return {
        ok: false,
        stale: true,
        syncedToCloud: false,
        nextState,
        errorMessage: staleMsg,
      };
    }

    if (!commitRes.syncedToCloud) {
      // Never downgrade an already-committed fingerprint
      const alreadyCommitted = inFlightTracker.committedFingerprints.has(
        draftFingerprint
      );
      if (alreadyCommitted) {
        return {
          ok: true,
          syncedToCloud: true,
          nextState: {
            ...nextState,
            cloudSyncPending: false,
            cloudSyncError: undefined,
            storageError: undefined,
          },
        };
      }
      const errMsg =
        commitRes.errorMessage ??
        'Gagal menyimpan ke server. Draf kedua bukti tetap tersimpan aman di browser — klik Kirim Ulang.';
      nextState = {
        ...nextState,
        storageError: undefined,
        cloudSyncPending: true,
        cloudSyncError: errMsg,
      };
      saveLocalDraft(nextState);
      return {
        ok: false,
        syncedToCloud: false,
        nextState,
        errorMessage: errMsg,
      };
    }

    inFlightTracker.committedFingerprints.add(draftFingerprint);
    nextState = {
      ...nextState,
      spreadSyncStatus: nextState.spreadDriveFileUrl ? 'synced' : nextState.spreadSyncStatus,
      docsSyncStatus: nextState.docsDriveFileUrl ? 'synced' : nextState.docsSyncStatus,
      storageError: undefined,
      cloudSyncPending: false,
      cloudSyncError: undefined,
    };
    saveLocalDraft(nextState);
    return {
      ok: true,
      syncedToCloud: true,
      nextState,
    };
  } finally {
    if (inFlightTracker.currentAttemptId === attemptId) {
      inFlightTracker.currentAttemptId = null;
    }
  }
}

/**
 * Sanitizes free-form student practice summaries so no accidental passwords, PINs,
 * or 6-digit OTP strings are persisted in logs or answerText.
 */
export function sanitizePracticeTextForLogs(raw: string): string {
  return raw
    .replace(/(password|sandi|passphrase|pin|otp)\s*[:=]\s*\S+/gi, '$1: [disamarkan]')
    .replace(/\b\d{6}\b/g, '[kode-otp-disamarkan]');
}
