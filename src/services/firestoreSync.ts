import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  ApplicantRecord,
  CashJournalEntry,
  ChatRoomMessage,
  LabAttentionState,
  ModulVipChecklistState,
  ProjectEvidenceSlot,
  StudentRecord,
  StudentTaskSubmission,
  VipScreenTimeSettings,
} from '../types/lms';
import { getFirestoreDb } from './firebaseClient';
import {
  ProjectEvidenceSlotName,
  validateProjectEvidenceUrl,
} from '../utils/projectEvidence';
import {
  hasAccelerateTierValidProof,
  validateAccelerateEvidenceUrl,
} from '../utils/accelerateLogic';
import {
  hasVipModuleValidProof,
  validateVipEvidenceUrl,
} from '../utils/accelerateVipLogic';

export type RegistrationMode = 'auto' | 'open' | 'locked';

const APPLICANTS_COL = 'applicants';
const STUDENTS_COL = 'students';
const CHAT_COL = 'chatMessages';
const CASH_JOURNAL_COL = 'cashEntries';
const SETTINGS_COL = 'settings';
const REGISTRATION_DOC_ID = 'registration';
const ATTENTION_DOC_ID = 'attention';
const VIP_SCREENTIME_DOC_ID = 'vipScreenTime';
const MODUL_VIP_CHECKLIST_DOC_ID = 'modulVipChecklist';
export const MAX_CLOUD_STUDENT_JSON_BYTES = 850_000;
const MAX_PHOTO_DATA_URL_LENGTH = 380_000;
const utf8Encoder = new TextEncoder();

export function getCloudPayloadByteLength(value: unknown): number {
  return utf8Encoder.encode(JSON.stringify(value)).length;
}

export function isConfirmedUploadedDriveImageUrl(rawUrl?: string): boolean {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return false;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:') return false;
  const host = parsed.hostname.toLowerCase();
  // Uploaded image captures belong on drive.google.com; never treat Docs/Sheets editor URLs as Drive image uploads
  if (host !== 'drive.google.com') return false;
  const path = parsed.pathname;
  if (/^\/file\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{10,})/.test(path)) {
    return true;
  }
  if (path === '/open') {
    const id = parsed.searchParams.get('id');
    return Boolean(id && /^[a-zA-Z0-9_-]{10,}$/.test(id));
  }
  return false;
}

function isValidConfirmedDriveFileUrl(
  rawUrl?: string,
  expectedSlot?: ProjectEvidenceSlotName
): boolean {
  if (!isConfirmedUploadedDriveImageUrl(rawUrl)) return false;
  if (expectedSlot) {
    return validateProjectEvidenceUrl(rawUrl!, expectedSlot).valid;
  }
  return true;
}

function isConfirmedSlotDriveUpload(
  slot?: ProjectEvidenceSlot,
  expectedSlot?: ProjectEvidenceSlotName
): boolean {
  if (!slot) return false;
  const resolvedSlot = expectedSlot ?? slot.slot;
  return Boolean(
    slot.driveFileUrl &&
      isValidConfirmedDriveFileUrl(slot.driveFileUrl, resolvedSlot) &&
      slot.syncStatus === 'synced'
  );
}

function isSlotWorkUrlValid(
  slot: ProjectEvidenceSlot,
  expectedSlot?: ProjectEvidenceSlotName
): boolean {
  const trimmed = slot.workUrl?.trim();
  if (!trimmed) return false;
  const resolvedSlot = expectedSlot ?? slot.slot;
  if (resolvedSlot === 'spreadsheet' || resolvedSlot === 'document') {
    return validateProjectEvidenceUrl(trimmed, resolvedSlot).valid;
  }
  return (
    validateProjectEvidenceUrl(trimmed, 'spreadsheet').valid ||
    validateProjectEvidenceUrl(trimmed, 'document').valid
  );
}

function hasVerifiedSlotReplacement(
  slot: ProjectEvidenceSlot | undefined,
  expectedSlot: ProjectEvidenceSlotName
): boolean {
  if (!slot) return false;
  if (isConfirmedSlotDriveUpload(slot, expectedSlot)) {
    return true;
  }
  const trimmedUrl = slot.workUrl?.trim();
  if (!trimmedUrl) return false;
  const urlCheck = validateProjectEvidenceUrl(trimmedUrl, expectedSlot);
  // Reject pruning if URL is invalid, wrong service, or generic Drive (not yet file-type verified)
  return Boolean(urlCheck.valid && !urlCheck.isGenericDriveLink);
}

export class CloudPayloadTooLargeError extends Error {
  readonly byteLength: number;
  readonly maxBytes: number;
  constructor(byteLength: number, maxBytes: number, message: string) {
    super(message);
    this.name = 'CloudPayloadTooLargeError';
    this.byteLength = byteLength;
    this.maxBytes = maxBytes;
  }
}

export function hasProjectEvidenceSlotProof(
  slot?: ProjectEvidenceSlot,
  expectedSlot?: ProjectEvidenceSlotName
): boolean {
  if (!slot) return false;
  const resolvedSlot = expectedSlot ?? slot.slot;
  const hasCapture = Boolean(slot.captureDataUrl?.trim());
  const hasWorkUrl = isSlotWorkUrlValid(slot, resolvedSlot);
  const hasConfirmedDrive = isConfirmedSlotDriveUpload(slot, resolvedSlot);
  return hasCapture || hasWorkUrl || hasConfirmedDrive;
}

function stripDuplicateCompatibilityFields(
  sub: StudentTaskSubmission
): { next: StudentTaskSubmission; changed: boolean } {
  if (!sub.projectEvidence) {
    return { next: sub, changed: false };
  }
  const spread = sub.projectEvidence.spreadsheet;
  const docSlot = sub.projectEvidence.document;
  let nextSub = { ...sub };
  let changed = false;

  if (
    nextSub.captureDataUrl &&
    (nextSub.captureDataUrl === spread?.captureDataUrl ||
      nextSub.captureDataUrl === docSlot?.captureDataUrl)
  ) {
    const { captureDataUrl: _dupCap, ...rest } = nextSub;
    nextSub = rest;
    changed = true;
  }
  if (
    nextSub.workUrl &&
    (nextSub.workUrl === spread?.workUrl || nextSub.workUrl === docSlot?.workUrl)
  ) {
    const { workUrl: _dupUrl, ...rest } = nextSub;
    nextSub = rest;
    changed = true;
  }
  if (
    nextSub.driveFileUrl &&
    (nextSub.driveFileUrl === spread?.driveFileUrl ||
      nextSub.driveFileUrl === docSlot?.driveFileUrl)
  ) {
    const { driveFileUrl: _dupDrive, ...rest } = nextSub;
    nextSub = rest;
    changed = true;
  }
  return { next: nextSub, changed };
}

export function validateDualEvidenceIntegrity(student: StudentRecord): void {
  for (const [key, sub] of Object.entries(student.taskSubmissions ?? {})) {
    const ev = sub.projectEvidence;
    if (!ev) continue;
    const requiresBoth =
      sub.status === 'siap_dinilai' || sub.status === 'lulus' || ev.storageConfirmed === true;
    if (requiresBoth) {
      const spreadOk = hasProjectEvidenceSlotProof(ev.spreadsheet, 'spreadsheet');
      const docsOk = hasProjectEvidenceSlotProof(ev.document, 'document');
      if (!spreadOk || !docsOk) {
        const missingName = !spreadOk && !docsOk
          ? 'Spreadsheet dan Google Docs'
          : !spreadOk
            ? 'Spreadsheet'
            : 'Google Docs';
        throw new CloudPayloadTooLargeError(
          getCloudPayloadByteLength(student),
          MAX_CLOUD_STUDENT_JSON_BYTES,
          `Bukti ${missingName} pada ${key} tidak memiliki tautan atau gambar tersimpan yang sah dan utuh.`
        );
      }
    }
  }

  // Paket B — Accelerate evidence integrity across Tiers 1–4
  const accTiers = student.accelerateProgress?.tiers;
  if (accTiers) {
    for (const tierNum of [1, 2, 3, 4] as const) {
      const sub = accTiers[tierNum];
      if (!sub) continue;
      if (sub.status === 'submitted' || sub.status === 'passed') {
        if (!hasAccelerateTierValidProof(sub, tierNum)) {
          throw new CloudPayloadTooLargeError(
            getCloudPayloadByteLength(student),
            MAX_CLOUD_STUDENT_JSON_BYTES,
            `Bukti pekerjaan Accelerate Tier ${tierNum} belum memiliki tautan berkas yang sah.`
          );
        }
      }
    }
  }

  // Accelerate VIP evidence integrity across Modules 1–12
  const vipMods = student.accelerateVipProgress?.modules;
  if (vipMods) {
    for (let m = 1; m <= 12; m++) {
      const modNum = m as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
      const sub = vipMods[modNum];
      if (!sub) continue;
      if (sub.status === 'submitted' || sub.status === 'passed') {
        if (!hasVipModuleValidProof(sub, modNum)) {
          throw new CloudPayloadTooLargeError(
            getCloudPayloadByteLength(student),
            MAX_CLOUD_STUDENT_JSON_BYTES,
            `Bukti pekerjaan Accelerate VIP Modul ${modNum} belum memiliki tautan Spreadsheet yang sah.`
          );
        }
      }
    }
  }
}

export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        out[key] = stripUndefinedDeep(val);
      }
    }
    return out as T;
  }
  return value;
}

function clampPhotoUrl(url?: string): string | undefined {
  if (!url) return undefined;
  return url.length <= MAX_PHOTO_DATA_URL_LENGTH ? url : undefined;
}

export function prepareApplicantForCloud(
  applicant: ApplicantRecord
): ApplicantRecord {
  return stripUndefinedDeep({
    ...applicant,
    photoDataUrl: clampPhotoUrl(applicant.photoDataUrl),
    transferProofDataUrl: clampPhotoUrl(applicant.transferProofDataUrl),
  });
}

export function prepareStudentForCloud(student: StudentRecord): StudentRecord {
  const base = stripUndefinedDeep({
    ...student,
    photoDataUrl: clampPhotoUrl(student.photoDataUrl),
    transferProofDataUrl: clampPhotoUrl(student.transferProofDataUrl),
  });

  if (getCloudPayloadByteLength(base) <= MAX_CLOUD_STUDENT_JSON_BYTES) {
    validateDualEvidenceIntegrity(base);
    return base;
  }

  // Step 1: Strip ONLY truly duplicate top-level compatibility copies first so primary slots stay intact
  const workingSubmissions: Record<string, StudentTaskSubmission> = {
    ...(base.taskSubmissions ?? {}),
  };
  let dedupChanged = false;
  for (const [key, sub] of Object.entries(workingSubmissions)) {
    const res = stripDuplicateCompatibilityFields(sub);
    if (res.changed) {
      workingSubmissions[key] = res.next;
      dedupChanged = true;
    }
  }
  if (dedupChanged) {
    const dedupedCandidate = stripUndefinedDeep({
      ...base,
      taskSubmissions: workingSubmissions,
    });
    if (getCloudPayloadByteLength(dedupedCandidate) <= MAX_CLOUD_STUDENT_JSON_BYTES) {
      validateDualEvidenceIntegrity(dedupedCandidate);
      return dedupedCandidate;
    }
  }

  // Step 2: Sort oldest submissions first, and ONLY prune inline captureDataUrl when a validated,
  // slot-appropriate replacement (specific Sheets/Docs URL or confirmed Drive upload) exists.
  const entries = Object.entries(workingSubmissions).sort((a, b) => {
    const ta = a[1].submittedAt ?? '';
    const tb = b[1].submittedAt ?? '';
    return ta.localeCompare(tb);
  });

  for (const [key, sub] of entries) {
    let changed = false;
    let nextSub = { ...sub };

    // Top-level captureDataUrl on non-dual/legacy submissions: prune ONLY if a confirmed Drive
    // upload image reference exists for the SAME capture. Arbitrary workUrl must never delete captureDataUrl.
    if (
      !nextSub.projectEvidence &&
      nextSub.captureDataUrl &&
      isConfirmedUploadedDriveImageUrl(nextSub.driveFileUrl)
    ) {
      const { captureDataUrl: _drop, ...rest } = nextSub;
      nextSub = rest;
      changed = true;
    }

    if (nextSub.projectEvidence) {
      const nextEv = { ...nextSub.projectEvidence };
      if (
        nextEv.spreadsheet?.captureDataUrl &&
        hasVerifiedSlotReplacement(nextEv.spreadsheet, 'spreadsheet')
      ) {
        const { captureDataUrl: _dropS, ...restS } = nextEv.spreadsheet;
        nextEv.spreadsheet = restS;
        changed = true;
      }
      if (
        nextEv.document?.captureDataUrl &&
        hasVerifiedSlotReplacement(nextEv.document, 'document')
      ) {
        const { captureDataUrl: _dropD, ...restD } = nextEv.document;
        nextEv.document = restD;
        changed = true;
      }
      nextSub = { ...nextSub, projectEvidence: nextEv };
    }

    if (changed) {
      workingSubmissions[key] = nextSub;
      const candidate = stripUndefinedDeep({
        ...base,
        taskSubmissions: workingSubmissions,
      });
      if (getCloudPayloadByteLength(candidate) <= MAX_CLOUD_STUDENT_JSON_BYTES) {
        validateDualEvidenceIntegrity(candidate);
        return candidate;
      }
    }
  }

  // Step 3: Prune Accelerate Tier captureDataUrl ONLY when a valid, verified primary URL
  // replacement exists on that Tier (never prune if URL is invalid or missing).
  const workingAccTiers = base.accelerateProgress?.tiers
    ? { ...base.accelerateProgress.tiers }
    : undefined;
  if (workingAccTiers && base.accelerateProgress) {
    for (const tierNum of [1, 2, 3, 4] as const) {
      const tSub = workingAccTiers[tierNum];
      if (!tSub) continue;
      let accChanged = false;
      let nextT = { ...tSub };
      const primaryUrl = nextT.verifiedSnapshot?.workUrl ?? nextT.workUrl ?? '';
      if (
        nextT.captureDataUrl &&
        validateAccelerateEvidenceUrl(primaryUrl, tierNum, 'primary').valid
      ) {
        const { captureDataUrl: _dropAccCap, ...restT } = nextT;
        nextT = restT;
        accChanged = true;
      }
      if (
        nextT.revisionCaptureDataUrl &&
        nextT.revisionWorkUrl &&
        validateAccelerateEvidenceUrl(nextT.revisionWorkUrl, tierNum, 'primary').valid
      ) {
        const { revisionCaptureDataUrl: _dropRevCap, ...restRev } = nextT;
        nextT = restRev;
        accChanged = true;
      }
      if (accChanged) {
        workingAccTiers[tierNum] = nextT;
        const candidateAcc = stripUndefinedDeep({
          ...base,
          taskSubmissions: workingSubmissions,
          accelerateProgress: {
            ...base.accelerateProgress,
            tiers: workingAccTiers,
          },
        });
        if (getCloudPayloadByteLength(candidateAcc) <= MAX_CLOUD_STUDENT_JSON_BYTES) {
          validateDualEvidenceIntegrity(candidateAcc);
          return candidateAcc;
        }
      }
    }
  }

  // Step 4: Prune Accelerate VIP module captureDataUrl ONLY when a valid Google Sheets / Drive URL exists
  const workingVipMods = base.accelerateVipProgress?.modules
    ? { ...base.accelerateVipProgress.modules }
    : undefined;
  if (workingVipMods && base.accelerateVipProgress) {
    for (let m = 1; m <= 12; m++) {
      const modNum = m as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
      const mSub = workingVipMods[modNum];
      if (!mSub) continue;
      let vipChanged = false;
      let nextM = { ...mSub };
      const primaryUrl = nextM.verifiedSnapshot?.workUrl ?? nextM.workUrl ?? '';
      if (
        nextM.captureDataUrl &&
        validateVipEvidenceUrl(primaryUrl, modNum).valid
      ) {
        const { captureDataUrl: _dropVipCap, ...restM } = nextM;
        nextM = restM;
        vipChanged = true;
      }
      if (
        nextM.revisionCaptureDataUrl &&
        nextM.revisionWorkUrl &&
        validateVipEvidenceUrl(nextM.revisionWorkUrl, modNum).valid
      ) {
        const { revisionCaptureDataUrl: _dropVipRevCap, ...restMRev } = nextM;
        nextM = restMRev;
        vipChanged = true;
      }
      if (vipChanged) {
        workingVipMods[modNum] = nextM;
        const candidateVip = stripUndefinedDeep({
          ...base,
          taskSubmissions: workingSubmissions,
          ...(workingAccTiers && base.accelerateProgress
            ? {
                accelerateProgress: {
                  ...base.accelerateProgress,
                  tiers: workingAccTiers,
                },
              }
            : {}),
          accelerateVipProgress: {
            ...base.accelerateVipProgress,
            modules: workingVipMods,
          },
        });
        if (getCloudPayloadByteLength(candidateVip) <= MAX_CLOUD_STUDENT_JSON_BYTES) {
          validateDualEvidenceIntegrity(candidateVip);
          return candidateVip;
        }
      }
    }
  }

  const finalCandidate = stripUndefinedDeep({
    ...base,
    taskSubmissions: workingSubmissions,
    ...(workingAccTiers && base.accelerateProgress
      ? {
          accelerateProgress: {
            ...base.accelerateProgress,
            tiers: workingAccTiers,
          },
        }
      : {}),
    ...(workingVipMods && base.accelerateVipProgress
      ? {
          accelerateVipProgress: {
            ...base.accelerateVipProgress,
            modules: workingVipMods,
          },
        }
      : {}),
  });
  validateDualEvidenceIntegrity(finalCandidate);

  const finalSize = getCloudPayloadByteLength(finalCandidate);
  if (finalSize > MAX_CLOUD_STUDENT_JSON_BYTES) {
    throw new CloudPayloadTooLargeError(
      finalSize,
      MAX_CLOUD_STUDENT_JSON_BYTES,
      `Ukuran data siswa (${finalSize} byte) melebihi batas penyimpanan server (${MAX_CLOUD_STUDENT_JSON_BYTES} byte) tanpa tautan Google Sheets/Docs atau unggahan Drive terkonfirmasi yang sah. Perkecil gambar atau tempel tautan berkas Google yang sesuai.`
    );
  }

  return finalCandidate;
}

const FIRESTORE_WRITE_TIMEOUT_MS = 12_500;

async function setDocWithTimeout(
  ref: ReturnType<typeof doc>,
  payload: unknown,
  timeoutMs: number = FIRESTORE_WRITE_TIMEOUT_MS
): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('Koneksi internet terputus (offline).');
  }
  let timerId: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      setDoc(ref, payload),
      new Promise<never>((_, reject) => {
        timerId = setTimeout(() => {
          reject(new Error(`Firestore write timeout (${timeoutMs} ms)`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timerId !== undefined) clearTimeout(timerId);
  }
}

async function setDocWithRetry(
  ref: ReturnType<typeof doc>,
  payload: unknown
): Promise<void> {
  try {
    await setDocWithTimeout(ref, payload);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    // Avoid waiting another 12.5s when already offline or timed out
    if (msg.includes('offline') || msg.includes('timeout')) {
      throw err;
    }
    console.warn('Firestore write failed, retrying once...', err);
    await new Promise((resolve) => setTimeout(resolve, 650));
    await setDocWithTimeout(ref, payload);
  }
}

export async function upsertApplicantInCloud(
  applicant: ApplicantRecord
): Promise<void> {
  const db = getFirestoreDb();
  const payload = prepareApplicantForCloud(applicant);
  await setDocWithRetry(doc(db, APPLICANTS_COL, payload.id), payload);
}

export async function deleteApplicantInCloud(
  applicantId: string
): Promise<void> {
  const db = getFirestoreDb();
  await deleteDoc(doc(db, APPLICANTS_COL, applicantId));
}

export async function upsertStudentInCloud(
  student: StudentRecord
): Promise<void> {
  const db = getFirestoreDb();
  const payload = prepareStudentForCloud(student);
  await setDocWithRetry(doc(db, STUDENTS_COL, payload.id), payload);
}

export async function deleteStudentInCloud(studentId: string): Promise<void> {
  const db = getFirestoreDb();
  await deleteDoc(doc(db, STUDENTS_COL, studentId));
}

export async function createChatMessageInCloud(
  msg: ChatRoomMessage
): Promise<void> {
  const db = getFirestoreDb();
  const payload = stripUndefinedDeep({
    ...msg,
    senderPhotoUrl: clampPhotoUrl(msg.senderPhotoUrl),
  });
  await setDoc(doc(db, CHAT_COL, payload.id), payload);
}

export async function deleteChatMessageInCloud(
  messageId: string
): Promise<void> {
  const db = getFirestoreDb();
  await deleteDoc(doc(db, CHAT_COL, messageId));
}

export async function clearChatMessagesInCloud(
  messageIds: string[]
): Promise<void> {
  if (messageIds.length === 0) return;
  const db = getFirestoreDb();
  const chunkSize = 400;
  for (let i = 0; i < messageIds.length; i += chunkSize) {
    const batch = writeBatch(db);
    for (const id of messageIds.slice(i, i + chunkSize)) {
      batch.delete(doc(db, CHAT_COL, id));
    }
    await batch.commit();
  }
}

export async function upsertCashEntryInCloud(
  entry: CashJournalEntry
): Promise<void> {
  const db = getFirestoreDb();
  const payload = stripUndefinedDeep(entry);
  await setDocWithRetry(doc(db, CASH_JOURNAL_COL, payload.id), payload);
}

export async function deleteCashEntryInCloud(entryId: string): Promise<void> {
  const db = getFirestoreDb();
  await deleteDoc(doc(db, CASH_JOURNAL_COL, entryId));
}

export function subscribeCashEntriesFromCloud(
  onData: (entries: CashJournalEntry[]) => void,
  onError?: (err: Error) => void
): () => void {
  const db = getFirestoreDb();
  const q = query(collection(db, CASH_JOURNAL_COL), orderBy('recordedAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as CashJournalEntry);
      onData(items);
    },
    (err) => {
      console.error('Firestore cashEntries subscribe error:', err);
      onError?.(err);
    }
  );
}

export function extractStudentCodeNumber(code?: string): number {
  if (!code) return 0;
  const idsMatch = code.match(/IDS-\d{4}-(\d+)/i);
  if (idsMatch) return Number(idsMatch[1]);
  const deaMatch = code.match(/DEA-(\d+)/i);
  if (deaMatch) return Number(deaMatch[1]);
  return 0;
}

export function formatStudentCode(
  seqNum: number,
  year: number = new Date().getFullYear()
): string {
  return `IDS-${year}-${String(seqNum).padStart(4, '0')}`;
}

export async function getLatestMaxStudentCodeFromCloud(): Promise<number> {
  const db = getFirestoreDb();
  const [studentsSnap, applicantsSnap] = await Promise.all([
    getDocs(collection(db, STUDENTS_COL)),
    getDocs(collection(db, APPLICANTS_COL)),
  ]);
  let maxNum = 0;
  studentsSnap.docs.forEach((d) => {
    const num = extractStudentCodeNumber((d.data() as StudentRecord).studentCode);
    if (num > maxNum) maxNum = num;
  });
  applicantsSnap.docs.forEach((d) => {
    const num = extractStudentCodeNumber(
      (d.data() as ApplicantRecord).studentCode
    );
    if (num > maxNum) maxNum = num;
  });
  return maxNum;
}

export async function saveRegistrationModeInCloud(
  mode: RegistrationMode
): Promise<void> {
  const db = getFirestoreDb();
  await setDoc(doc(db, SETTINGS_COL, REGISTRATION_DOC_ID), {
    mode,
    updatedAt: new Date().toISOString(),
  });
}

export const DEFAULT_LAB_ATTENTION_MESSAGE =
  'Please pause your work for a moment and pay attention to the Mentor explanation.';

export async function saveLabAttentionInCloud(
  state: Pick<LabAttentionState, 'active' | 'message' | 'activatedBy'>
): Promise<void> {
  const db = getFirestoreDb();
  const safeMessage =
    state.message.trim().slice(0, 500) || DEFAULT_LAB_ATTENTION_MESSAGE;
  const payload = stripUndefinedDeep({
    active: Boolean(state.active),
    message: safeMessage,
    updatedAt: new Date().toISOString(),
    activatedBy: state.activatedBy?.trim().slice(0, 120) || null,
  });
  await setDoc(doc(db, SETTINGS_COL, ATTENTION_DOC_ID), payload);
}

export async function saveVipScreenTimeSettingsInCloud(
  settings: VipScreenTimeSettings
): Promise<void> {
  const db = getFirestoreDb();
  const payload = stripUndefinedDeep({
    enabled: Boolean(settings.enabled),
    preset: settings.preset,
    workBlockMinutes: Math.max(0, Math.min(180, Math.round(settings.workBlockMinutes))),
    mandatoryBreakMinutes: Math.max(
      0,
      Math.min(60, Math.round(settings.mandatoryBreakMinutes))
    ),
    dailyMaxMinutes: Math.max(30, Math.min(360, Math.round(settings.dailyMaxMinutes))),
    eyeReminderIntervalMinutes: Math.max(
      0,
      Math.min(60, Math.round(settings.eyeReminderIntervalMinutes))
    ),
    updatedAt: settings.updatedAt || new Date().toISOString(),
    updatedBy: settings.updatedBy?.trim().slice(0, 120) || null,
  });
  await setDoc(doc(db, SETTINGS_COL, VIP_SCREENTIME_DOC_ID), payload);
}

export async function saveModulVipChecklistInCloud(
  state: ModulVipChecklistState
): Promise<void> {
  const db = getFirestoreDb();
  const checkedItems: Record<string, boolean> = {};
  Object.entries(state.checkedItems || {}).forEach(([k, v]) => {
    const cleanKey = String(k).trim().slice(0, 24);
    if (cleanKey && v === true && Object.keys(checkedItems).length < 150) {
      checkedItems[cleanKey] = true;
    }
  });
  const notes: Record<string, string> = {};
  Object.entries(state.notes || {}).forEach(([k, v]) => {
    const cleanKey = String(k).trim().slice(0, 24);
    const cleanNote = typeof v === 'string' ? v.slice(0, 2000) : '';
    if (cleanKey && cleanNote.trim().length > 0 && Object.keys(notes).length < 150) {
      notes[cleanKey] = cleanNote;
    }
  });
  const itemStudents: Record<string, string[]> = {};
  Object.entries(state.itemStudents || {}).forEach(([k, v]) => {
    const cleanKey = String(k).trim().slice(0, 24);
    if (!cleanKey || !Array.isArray(v) || Object.keys(itemStudents).length >= 150) {
      return;
    }
    const cleanIds = Array.from(
      new Set(
        v
          .filter((id): id is string => typeof id === 'string')
          .map((id) => id.trim().slice(0, 128))
          .filter(Boolean)
      )
    ).slice(0, 50);
    if (cleanIds.length > 0) {
      itemStudents[cleanKey] = cleanIds;
    }
  });
  const payload = {
    checkedItems,
    notes,
    itemStudents,
    updatedAt: (state.updatedAt || new Date().toISOString()).slice(0, 64),
    updatedBy: state.updatedBy?.trim().slice(0, 120) || null,
  };
  await setDoc(doc(db, SETTINGS_COL, MODUL_VIP_CHECKLIST_DOC_ID), payload);
}

export function subscribeApplicantsFromCloud(
  onData: (items: ApplicantRecord[], isInitialSnapshot: boolean) => void,
  onError?: (err: Error) => void
): () => void {
  const db = getFirestoreDb();
  let initial = true;
  const q = query(
    collection(db, APPLICANTS_COL),
    orderBy('submittedAt', 'desc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as ApplicantRecord);
      const wasInitial = initial;
      initial = false;
      onData(items, wasInitial);
    },
    (err) => {
      onError?.(err);
    }
  );
}

export function subscribeStudentsFromCloud(
  onData: (items: StudentRecord[], isInitialSnapshot: boolean) => void,
  onError?: (err: Error) => void
): () => void {
  const db = getFirestoreDb();
  let initial = true;
  const q = query(
    collection(db, STUDENTS_COL),
    orderBy('createdAt', 'asc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as StudentRecord);
      const wasInitial = initial;
      initial = false;
      onData(items, wasInitial);
    },
    (err) => {
      onError?.(err);
    }
  );
}

export function subscribeChatMessagesFromCloud(
  onData: (items: ChatRoomMessage[]) => void,
  onError?: (err: Error) => void
): () => void {
  const db = getFirestoreDb();
  const q = query(collection(db, CHAT_COL), orderBy('createdAt', 'asc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as ChatRoomMessage);
      onData(items);
    },
    (err) => {
      onError?.(err);
    }
  );
}

export function subscribeRegistrationModeFromCloud(
  onData: (mode: RegistrationMode) => void,
  onError?: (err: Error) => void
): () => void {
  const db = getFirestoreDb();
  return onSnapshot(
    doc(db, SETTINGS_COL, REGISTRATION_DOC_ID),
    (snap) => {
      const mode = snap.data()?.mode;
      if (mode === 'auto' || mode === 'open' || mode === 'locked') {
        onData(mode);
      }
    },
    (err) => {
      onError?.(err);
    }
  );
}

export function subscribeLabAttentionFromCloud(
  onData: (state: LabAttentionState) => void,
  onError?: (err: Error) => void
): () => void {
  const db = getFirestoreDb();
  return onSnapshot(
    doc(db, SETTINGS_COL, ATTENTION_DOC_ID),
    (snap) => {
      const data = snap.data();
      if (!data || typeof data.active !== 'boolean') {
        return;
      }
      onData({
        active: data.active,
        message:
          typeof data.message === 'string' && data.message.trim()
            ? data.message
            : DEFAULT_LAB_ATTENTION_MESSAGE,
        updatedAt:
          typeof data.updatedAt === 'string'
            ? data.updatedAt
            : new Date().toISOString(),
        activatedBy:
          typeof data.activatedBy === 'string' ? data.activatedBy : undefined,
      });
    },
    (err) => {
      onError?.(err);
    }
  );
}

export function subscribeVipScreenTimeSettingsFromCloud(
  onData: (settings: VipScreenTimeSettings) => void,
  onError?: (err: Error) => void
): () => void {
  const db = getFirestoreDb();
  return onSnapshot(
    doc(db, SETTINGS_COL, VIP_SCREENTIME_DOC_ID),
    (snap) => {
      const data = snap.data();
      if (!data || typeof data.enabled !== 'boolean') {
        return;
      }
      const preset =
        data.preset === 'intl-60-15' ||
        data.preset === 'intl-50-10' ||
        data.preset === 'who-aap-120' ||
        data.preset === 'off'
          ? data.preset
          : 'intl-60-15';
      onData({
        enabled: data.enabled,
        preset,
        workBlockMinutes:
          typeof data.workBlockMinutes === 'number' ? data.workBlockMinutes : 60,
        mandatoryBreakMinutes:
          typeof data.mandatoryBreakMinutes === 'number'
            ? data.mandatoryBreakMinutes
            : 15,
        dailyMaxMinutes:
          typeof data.dailyMaxMinutes === 'number' ? data.dailyMaxMinutes : 120,
        eyeReminderIntervalMinutes:
          typeof data.eyeReminderIntervalMinutes === 'number'
            ? data.eyeReminderIntervalMinutes
            : 20,
        updatedAt:
          typeof data.updatedAt === 'string'
            ? data.updatedAt
            : new Date().toISOString(),
        updatedBy:
          typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
      });
    },
    (err) => {
      onError?.(err);
    }
  );
}

export function subscribeModulVipChecklistFromCloud(
  onData: (state: ModulVipChecklistState) => void,
  onError?: (err: Error) => void
): () => void {
  const db = getFirestoreDb();
  return onSnapshot(
    doc(db, SETTINGS_COL, MODUL_VIP_CHECKLIST_DOC_ID),
    (snap) => {
      const data = snap.data();
      if (!data) return;
      const checkedItems: Record<string, boolean> = {};
      if (data.checkedItems && typeof data.checkedItems === 'object') {
        Object.entries(data.checkedItems as Record<string, unknown>).forEach(
          ([k, v]) => {
            if (v === true) checkedItems[k] = true;
          }
        );
      }
      const notes: Record<string, string> = {};
      if (data.notes && typeof data.notes === 'object') {
        Object.entries(data.notes as Record<string, unknown>).forEach(
          ([k, v]) => {
            if (typeof v === 'string') notes[k] = v;
          }
        );
      }
      const itemStudents: Record<string, string[]> = {};
      if (data.itemStudents && typeof data.itemStudents === 'object') {
        Object.entries(data.itemStudents as Record<string, unknown>).forEach(
          ([k, v]) => {
            if (!Array.isArray(v)) return;
            const cleanIds = Array.from(
              new Set(
                v
                  .filter((id): id is string => typeof id === 'string')
                  .map((id) => id.trim())
                  .filter(Boolean)
              )
            );
            if (cleanIds.length > 0) {
              itemStudents[k] = cleanIds;
            }
          }
        );
      }
      onData({
        checkedItems,
        notes,
        itemStudents,
        updatedAt:
          typeof data.updatedAt === 'string'
            ? data.updatedAt
            : new Date().toISOString(),
        updatedBy:
          typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
      });
    },
    (err) => {
      onError?.(err);
    }
  );
}
