export interface PersistedProjectTextDraft {
  milestones: Record<string, string>;
  workUrl: string;
  editedAt?: string;
  savedAt?: string;
}

export interface ProjectDraftRuntimeState extends PersistedProjectTextDraft {
  captureDataUrl: string;
  saveStatus: 'idle' | 'saved' | 'error';
  saveError?: string;
}

export const EMPTY_ADVANCED_PROJECT_STATE: ProjectDraftRuntimeState = {
  milestones: {},
  workUrl: '',
  captureDataUrl: '',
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

export function loadAdvancedProjectDrafts(
  studentScopeKey: string,
  storage?: StorageLike | null
): Record<string, ProjectDraftRuntimeState> {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!store) return {};
  try {
    const raw = store.getItem(getTextDraftStorageKey(studentScopeKey));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, PersistedProjectTextDraft>;
    const hydrated: Record<string, ProjectDraftRuntimeState> = {};
    for (const [taskKey, textDraft] of Object.entries(parsed)) {
      let captureDataUrl = '';
      try {
        captureDataUrl =
          store.getItem(getCaptureDraftStorageKey(studentScopeKey, taskKey)) ??
          '';
      } catch {
        captureDataUrl = '';
      }
      hydrated[taskKey] = {
        milestones: textDraft.milestones ?? {},
        workUrl: textDraft.workUrl ?? '',
        editedAt: textDraft.editedAt,
        savedAt: textDraft.savedAt,
        captureDataUrl,
        saveStatus: textDraft.savedAt ? 'saved' : 'idle',
      };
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
  nextDraft: ProjectDraftRuntimeState;
  storage?: StorageLike | null;
}): {
  ok: boolean;
  savedAt?: string;
  errorMessage?: string;
} {
  const { studentScopeKey, taskKey, allDrafts, nextDraft, storage } = params;
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!store) {
    return {
      ok: false,
      errorMessage: 'Penyimpanan browser tidak tersedia.',
    };
  }

  const nowIso = new Date().toISOString();
  const captureKey = getCaptureDraftStorageKey(studentScopeKey, taskKey);
  const textPayload: Record<string, PersistedProjectTextDraft> = {};
  for (const [k, v] of Object.entries({ ...allDrafts, [taskKey]: nextDraft })) {
    textPayload[k] = {
      milestones: v.milestones,
      workUrl: v.workUrl,
      editedAt: v.editedAt,
      savedAt: k === taskKey ? nowIso : v.savedAt,
    };
  }

  try {
    // Save compact text draft first so heavy screenshots never block text milestones
    store.setItem(
      getTextDraftStorageKey(studentScopeKey),
      JSON.stringify(textPayload)
    );
  } catch (err) {
    const msg =
      err instanceof Error && /quota/i.test(`${err.name} ${err.message}`)
        ? 'Penyimpanan lokal penuh (kuota habis). Draf belum tersimpan — hapus gambar lama atau kirim tautan HTTPS.'
        : 'Gagal menyimpan teks draf ke penyimpanan lokal.';
    return { ok: false, errorMessage: msg };
  }

  try {
    if (nextDraft.captureDataUrl.trim()) {
      store.setItem(captureKey, nextDraft.captureDataUrl);
    } else {
      store.removeItem(captureKey);
    }
  } catch (err) {
    const msg =
      err instanceof Error && /quota/i.test(`${err.name} ${err.message}`)
        ? 'Teks tersimpan, tetapi gambar terlalu besar untuk kuota lokal. Upload ulang gambar sebelum mengirim.'
        : 'Teks tersimpan, namun gambar pratinjau gagal disimpan di penyimpanan lokal.';
    return { ok: false, errorMessage: msg };
  }

  return { ok: true, savedAt: nowIso };
}
