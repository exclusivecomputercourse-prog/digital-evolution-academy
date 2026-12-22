export type LegacyCaptureDecision = 'pending' | 'accepted' | 'discarded';

export interface PersistedProjectTextDraft {
  milestones: Record<string, string>;
  workUrl: string;
  editedAt?: string;
  savedAt?: string;
  /** Monotonic revision paired strictly with capture storage to block stale images */
  expectedCaptureRevision?: number;
  hasCaptureImage?: boolean;
  legacyCaptureDecision?: LegacyCaptureDecision;
  captureSaveFailed?: boolean;
  captureSaveError?: string;
  /** Legacy inline capture field (only present in pre-split stored objects) */
  captureDataUrl?: string;
}

interface StoredCapturePayload {
  revision: number;
  dataUrl: string;
}

export interface ProjectDraftRuntimeState extends PersistedProjectTextDraft {
  captureDataUrl: string;
  captureRevision: number;
  pendingLegacyCaptureUrl?: string;
  legacyCaptureDecision?: LegacyCaptureDecision;
  saveStatus: 'idle' | 'saved' | 'error';
  saveError?: string;
}

export const EMPTY_ADVANCED_PROJECT_STATE: ProjectDraftRuntimeState = {
  milestones: {},
  workUrl: '',
  captureDataUrl: '',
  captureRevision: 0,
  saveStatus: 'idle',
};

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export function getTextDraftStorageKey(studentScopeKey: string): string {
  return `ids_lab_adv_project_drafts_v1:${studentScopeKey}`;
}

export function getCaptureDraftStorageKey(
  studentScopeKey: string,
  taskKey: string
): string {
  return `ids_lab_adv_project_capture_v1:${studentScopeKey}:${taskKey}`;
}

function parseStoredCapture(raw: string | null): StoredCapturePayload | null {
  if (!raw) return null;
  if (raw.startsWith('{')) {
    try {
      const parsed = JSON.parse(raw) as Partial<StoredCapturePayload>;
      if (
        typeof parsed.dataUrl === 'string' &&
        typeof parsed.revision === 'number'
      ) {
        return { revision: parsed.revision, dataUrl: parsed.dataUrl };
      }
    } catch {
      return null;
    }
  }
  // Legacy unversioned raw string capture
  return { revision: 0, dataUrl: raw };
}

/**
 * Loads drafts for a student:
 * - Safely migrates legacy inline `captureDataUrl` (verify-after-write before cleanup).
 * - Detects transitional pre-metadata separate captures (or unconfirmed `'pending'` state)
 *   as `pendingLegacyCaptureUrl` requiring explicit student confirmation.
 * - Preserves pending captures even across text/URL edits or other-project saves!
 */
export function loadAdvancedProjectDrafts(
  studentScopeKey: string,
  storage?: StorageLike | null
): Record<string, ProjectDraftRuntimeState> {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!store) return {};
  try {
    const textKey = getTextDraftStorageKey(studentScopeKey);
    const raw = store.getItem(textKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, PersistedProjectTextDraft>;
    const hydrated: Record<string, ProjectDraftRuntimeState> = {};
    let migratedAnyLegacy = false;

    for (const [taskKey, textDraft] of Object.entries(parsed)) {
      const captureKey = getCaptureDraftStorageKey(studentScopeKey, taskKey);
      let resolvedCapture = '';
      let pendingLegacyCaptureUrl: string | undefined;
      let legacyCaptureDecision: LegacyCaptureDecision | undefined =
        textDraft.legacyCaptureDecision;
      let revision = textDraft.expectedCaptureRevision ?? 0;
      let saveStatus: 'idle' | 'saved' | 'error' = textDraft.savedAt
        ? 'saved'
        : 'idle';
      let saveError: string | undefined;

      // Path 1: Legacy inline captureDataUrl stored inside text object
      if (textDraft.captureDataUrl && textDraft.captureDataUrl.trim()) {
        const legacyData = textDraft.captureDataUrl;
        const targetRev = Math.max(1, revision);
        const targetPayload: StoredCapturePayload = {
          revision: targetRev,
          dataUrl: legacyData,
        };
        try {
          store.setItem(captureKey, JSON.stringify(targetPayload));
          const verifyBack = parseStoredCapture(store.getItem(captureKey));
          if (
            verifyBack &&
            verifyBack.dataUrl === legacyData &&
            verifyBack.revision === targetRev
          ) {
            resolvedCapture = verifyBack.dataUrl;
            revision = targetRev;
            legacyCaptureDecision = 'accepted';
            parsed[taskKey] = {
              milestones: textDraft.milestones ?? {},
              workUrl: textDraft.workUrl ?? '',
              editedAt: textDraft.editedAt,
              savedAt: textDraft.savedAt,
              expectedCaptureRevision: targetRev,
              hasCaptureImage: true,
              legacyCaptureDecision: 'accepted',
              captureSaveFailed: false,
            };
            migratedAnyLegacy = true;
          } else {
            resolvedCapture = legacyData;
            saveStatus = 'error';
            saveError =
              'Migrasi gambar lama gagal diverifikasi — gambar lama tetap dipertahankan di memori.';
          }
        } catch {
          resolvedCapture = legacyData;
          saveStatus = 'error';
          saveError =
            'Kuota penuh saat memigrasi gambar lama; gambar lama tetap dipertahankan sampai ruang cukup.';
        }
      } else if (textDraft.captureSaveFailed) {
        resolvedCapture = '';
        saveStatus = 'error';
        saveError =
          textDraft.captureSaveError ??
          'Gambar pada draf terakhir gagal disimpan karena kuota penuh. Pilih ulang gambar sebelum mengirim.';
      } else if (
        textDraft.legacyCaptureDecision === 'pending' ||
        (textDraft.hasCaptureImage === undefined &&
          textDraft.legacyCaptureDecision !== 'discarded' &&
          Boolean(textDraft.savedAt))
      ) {
        // Pending transitional format OR saved text while waiting confirmation
        let capPayload: StoredCapturePayload | null = null;
        try {
          capPayload = parseStoredCapture(store.getItem(captureKey));
        } catch {
          capPayload = null;
        }
        if (capPayload && capPayload.dataUrl.trim()) {
          pendingLegacyCaptureUrl = capPayload.dataUrl;
          legacyCaptureDecision = 'pending';
          resolvedCapture = '';
          saveStatus = 'error';
          saveError =
            'Ditemukan gambar draf format peralihan — pilih "Gunakan Gambar Ini" atau "Buang Gambar Lama" sebelum mengirim.';
        } else {
          legacyCaptureDecision = 'discarded';
        }
      } else if (textDraft.hasCaptureImage === true) {
        let capPayload: StoredCapturePayload | null = null;
        try {
          capPayload = parseStoredCapture(store.getItem(captureKey));
        } catch {
          capPayload = null;
        }
        if (
          capPayload &&
          capPayload.dataUrl.trim() &&
          (textDraft.expectedCaptureRevision === undefined ||
            capPayload.revision === textDraft.expectedCaptureRevision)
        ) {
          resolvedCapture = capPayload.dataUrl;
          legacyCaptureDecision = textDraft.legacyCaptureDecision ?? 'accepted';
        } else {
          resolvedCapture = '';
          saveStatus = 'error';
          saveError =
            'Gambar draf tidak cocok dengan revisi teks terbaru atau hilang. Pilih ulang gambar sebelum mengirim.';
        }
      }
      // When hasCaptureImage === false / legacyCaptureDecision === 'discarded', leave capture empty without probing captureKey.

      hydrated[taskKey] = {
        milestones: textDraft.milestones ?? {},
        workUrl: textDraft.workUrl ?? '',
        editedAt: textDraft.editedAt,
        savedAt: saveStatus === 'saved' ? textDraft.savedAt : undefined,
        expectedCaptureRevision: revision,
        hasCaptureImage: Boolean(resolvedCapture),
        ...(legacyCaptureDecision ? { legacyCaptureDecision } : {}),
        captureSaveFailed:
          saveStatus === 'error' && Boolean(textDraft.captureSaveFailed),
        captureDataUrl: resolvedCapture,
        captureRevision: revision,
        ...(pendingLegacyCaptureUrl ? { pendingLegacyCaptureUrl } : {}),
        saveStatus,
        ...(saveError ? { saveError } : {}),
      };
    }

    if (migratedAnyLegacy) {
      try {
        store.setItem(textKey, JSON.stringify(parsed));
      } catch {
        // Ignore cleanup rewrite failure; captureKey was already verified
      }
    }

    return hydrated;
  } catch {
    return {};
  }
}

export function persistAdvancedProjectDraft(params: {
  studentScopeKey: string;
  taskKey: string;
  allDrafts: Record<string, ProjectDraftRuntimeState>;
  prevDraft?: ProjectDraftRuntimeState;
  nextDraft: ProjectDraftRuntimeState;
  storage?: StorageLike | null;
}): {
  ok: boolean;
  savedAt?: string;
  partialTextSaved?: boolean;
  captureRevision: number;
  errorMessage?: string;
} {
  const { studentScopeKey, taskKey, allDrafts, prevDraft, nextDraft, storage } =
    params;
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  const currentRev = Math.max(
    prevDraft?.captureRevision ?? 0,
    prevDraft?.expectedCaptureRevision ?? 0,
    nextDraft.captureRevision ?? 0,
    nextDraft.expectedCaptureRevision ?? 0
  );
  const prevImg = prevDraft?.captureDataUrl ?? '';
  const nextImg = nextDraft.captureDataUrl ?? '';
  const isPendingConfirmation =
    nextDraft.legacyCaptureDecision === 'pending' &&
    Boolean(nextDraft.pendingLegacyCaptureUrl?.trim()) &&
    nextImg.trim().length === 0;

  const imageChanged =
    !isPendingConfirmation &&
    (nextImg !== prevImg ||
      Boolean(prevDraft?.captureSaveFailed) ||
      (nextImg.trim().length > 0 && currentRev === 0));
  const nextRev = imageChanged ? currentRev + 1 : currentRev;

  if (!store) {
    return {
      ok: false,
      captureRevision: nextRev,
      errorMessage: 'Penyimpanan browser tidak tersedia.',
    };
  }

  const nowIso = new Date().toISOString();
  const textKey = getTextDraftStorageKey(studentScopeKey);
  const captureKey = getCaptureDraftStorageKey(studentScopeKey, taskKey);

  // Preserve latest on-disk metadata for OTHER projects so saving Project B never downgrades Project A
  let existingDiskMap: Record<string, PersistedProjectTextDraft> = {};
  try {
    const existingRaw = store.getItem(textKey);
    if (existingRaw) {
      existingDiskMap = JSON.parse(
        existingRaw
      ) as Record<string, PersistedProjectTextDraft>;
    }
  } catch {
    existingDiskMap = {};
  }

  const buildPersistedMap = (
    captureFailed: boolean,
    captureErrorMsg?: string
  ): Record<string, PersistedProjectTextDraft> => {
    const textPayload: Record<string, PersistedProjectTextDraft> = {
      ...existingDiskMap,
    };

    for (const [k, v] of Object.entries(allDrafts)) {
      if (k === taskKey || textPayload[k]) continue;
      const rev = Math.max(
        v.captureRevision ?? 0,
        v.expectedCaptureRevision ?? 0
      );
      textPayload[k] = {
        milestones: v.milestones,
        workUrl: v.workUrl,
        editedAt: v.editedAt,
        savedAt: v.savedAt,
        expectedCaptureRevision: rev,
        ...(v.legacyCaptureDecision
          ? { legacyCaptureDecision: v.legacyCaptureDecision }
          : {}),
        ...(v.legacyCaptureDecision !== 'pending'
          ? {
              hasCaptureImage:
                v.hasCaptureImage ?? v.captureDataUrl.trim().length > 0,
            }
          : {}),
        captureSaveFailed: v.captureSaveFailed,
        ...(v.captureSaveError ? { captureSaveError: v.captureSaveError } : {}),
      };
    }

    if (isPendingConfirmation) {
      // Save text/URL edits cleanly while preserving pending candidate state intact!
      textPayload[taskKey] = {
        milestones: nextDraft.milestones,
        workUrl: nextDraft.workUrl,
        editedAt: nextDraft.editedAt,
        savedAt: nowIso,
        expectedCaptureRevision: nextRev,
        legacyCaptureDecision: 'pending',
        captureSaveFailed: false,
      };
    } else {
      textPayload[taskKey] = {
        milestones: nextDraft.milestones,
        workUrl: nextDraft.workUrl,
        editedAt: nextDraft.editedAt,
        savedAt: captureFailed ? undefined : nowIso,
        expectedCaptureRevision: nextRev,
        hasCaptureImage: !captureFailed && nextImg.trim().length > 0,
        legacyCaptureDecision:
          nextDraft.legacyCaptureDecision ??
          (nextImg.trim().length > 0 ? 'accepted' : 'discarded'),
        captureSaveFailed: captureFailed,
        ...(captureErrorMsg ? { captureSaveError: captureErrorMsg } : {}),
      };
    }

    return textPayload;
  };

  // 1. Save text draft first
  try {
    store.setItem(textKey, JSON.stringify(buildPersistedMap(false)));
  } catch (err) {
    const msg =
      err instanceof Error && /quota/i.test(`${err.name} ${err.message}`)
        ? 'Penyimpanan lokal penuh (kuota habis). Draf belum tersimpan — hapus gambar lama atau kirim tautan HTTPS.'
        : 'Gagal menyimpan teks draf ke penyimpanan lokal.';
    return { ok: false, captureRevision: nextRev, errorMessage: msg };
  }

  // When candidate is still awaiting decision ('pending'), NEVER delete or overwrite captureKey!
  if (isPendingConfirmation) {
    return { ok: true, savedAt: nowIso, captureRevision: nextRev };
  }

  // 2. Write or remove paired revision capture payload cleanly
  if (nextImg.trim()) {
    try {
      const payload: StoredCapturePayload = {
        revision: nextRev,
        dataUrl: nextImg,
      };
      store.setItem(captureKey, JSON.stringify(payload));
    } catch (err) {
      try {
        store.removeItem(captureKey);
      } catch {
        // Best-effort cleanup
      }
      const capErr =
        err instanceof Error && /quota/i.test(`${err.name} ${err.message}`)
          ? 'Teks draf aman, tetapi gambar baru gagal disimpan karena kuota penuh — pilih ulang gambar sebelum mengirim.'
          : 'Teks draf aman, namun gambar baru gagal ditulis ke penyimpanan lokal.';
      try {
        store.setItem(textKey, JSON.stringify(buildPersistedMap(true, capErr)));
      } catch {
        // Ignore follow-up write failure
      }
      return {
        ok: false,
        partialTextSaved: true,
        captureRevision: nextRev,
        errorMessage: capErr,
      };
    }
  } else {
    try {
      store.removeItem(captureKey);
    } catch {
      const remErr =
        'Gagal membersihkan gambar lama di penyimpanan lokal — gambar belum terhapus bersih.';
      try {
        store.setItem(textKey, JSON.stringify(buildPersistedMap(true, remErr)));
      } catch {
        // Ignore
      }
      return {
        ok: false,
        partialTextSaved: true,
        captureRevision: nextRev,
        errorMessage: remErr,
      };
    }
  }

  return { ok: true, savedAt: nowIso, captureRevision: nextRev };
}
