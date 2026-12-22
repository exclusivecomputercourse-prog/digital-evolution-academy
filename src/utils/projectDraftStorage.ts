export interface PersistedProjectTextDraft {
  milestones: Record<string, string>;
  workUrl: string;
  editedAt?: string;
  savedAt?: string;
  /** Monotonic revision paired strictly with capture storage to block stale images */
  expectedCaptureRevision?: number;
  hasCaptureImage?: boolean;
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
 * Loads drafts for a student and migrates any legacy inline `captureDataUrl`
 * safely (verify-after-write before dropping legacy inline data).
 * Rejects stale capture images if their revision does not match the saved text revision.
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
      let revision = textDraft.expectedCaptureRevision ?? 0;
      let saveStatus: 'idle' | 'saved' | 'error' = textDraft.savedAt
        ? 'saved'
        : 'idle';
      let saveError: string | undefined;

      // Legacy migration path: inline captureDataUrl stored inside text object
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
          if (verifyBack && verifyBack.dataUrl === legacyData && verifyBack.revision === targetRev) {
            resolvedCapture = verifyBack.dataUrl;
            revision = targetRev;
            parsed[taskKey] = {
              milestones: textDraft.milestones ?? {},
              workUrl: textDraft.workUrl ?? '',
              editedAt: textDraft.editedAt,
              savedAt: textDraft.savedAt,
              expectedCaptureRevision: targetRev,
              hasCaptureImage: true,
              captureSaveFailed: false,
            };
            migratedAnyLegacy = true;
          } else {
            // Verification mismatch: preserve legacy inline data safely
            resolvedCapture = legacyData;
            saveStatus = 'error';
            saveError =
              'Migrasi gambar lama gagal diverifikasi — gambar lama tetap dipertahankan di memori.';
          }
        } catch {
          // Storage full during migration: keep legacy inline intact without deleting it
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
      } else if (textDraft.hasCaptureImage) {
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
        } else {
          resolvedCapture = '';
          saveStatus = 'error';
          saveError =
            'Gambar draf tidak cocok dengan revisi teks terbaru atau hilang. Pilih ulang gambar sebelum mengirim.';
        }
      }

      hydrated[taskKey] = {
        milestones: textDraft.milestones ?? {},
        workUrl: textDraft.workUrl ?? '',
        editedAt: textDraft.editedAt,
        savedAt: saveStatus === 'saved' ? textDraft.savedAt : undefined,
        expectedCaptureRevision: revision,
        hasCaptureImage: Boolean(resolvedCapture),
        captureSaveFailed: saveStatus === 'error' && Boolean(textDraft.captureSaveFailed),
        captureDataUrl: resolvedCapture,
        captureRevision: revision,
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
  const currentRev = prevDraft?.captureRevision ?? nextDraft.captureRevision ?? 0;
  const prevImg = prevDraft?.captureDataUrl ?? '';
  const nextImg = nextDraft.captureDataUrl ?? '';
  const imageChanged = nextImg !== prevImg || Boolean(prevDraft?.captureSaveFailed);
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

  const buildPersistedMap = (
    captureFailed: boolean,
    captureErrorMsg?: string
  ): Record<string, PersistedProjectTextDraft> => {
    const textPayload: Record<string, PersistedProjectTextDraft> = {};
    for (const [k, v] of Object.entries({ ...allDrafts, [taskKey]: nextDraft })) {
      if (k === taskKey) {
        textPayload[k] = {
          milestones: v.milestones,
          workUrl: v.workUrl,
          editedAt: v.editedAt,
          savedAt: captureFailed ? undefined : nowIso,
          expectedCaptureRevision: nextRev,
          hasCaptureImage: !captureFailed && nextImg.trim().length > 0,
          captureSaveFailed: captureFailed,
          ...(captureErrorMsg ? { captureSaveError: captureErrorMsg } : {}),
        };
      } else {
        textPayload[k] = {
          milestones: v.milestones,
          workUrl: v.workUrl,
          editedAt: v.editedAt,
          savedAt: v.savedAt,
          expectedCaptureRevision: v.expectedCaptureRevision ?? v.captureRevision ?? 0,
          hasCaptureImage: v.hasCaptureImage ?? v.captureDataUrl.trim().length > 0,
          captureSaveFailed: v.captureSaveFailed,
          ...(v.captureSaveError ? { captureSaveError: v.captureSaveError } : {}),
        };
      }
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

  // 2. Write or remove paired revision capture payload atomically with stale-image cleanup
  if (nextImg.trim()) {
    try {
      const payload: StoredCapturePayload = {
        revision: nextRev,
        dataUrl: nextImg,
      };
      store.setItem(captureKey, JSON.stringify(payload));
    } catch (err) {
      // Remove stale capture so older revision image can NEVER be paired with newer text on reload!
      try {
        store.removeItem(captureKey);
      } catch {
        // Best-effort cleanup; text metadata marks captureSaveFailed: true below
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
    } catch (err) {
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
