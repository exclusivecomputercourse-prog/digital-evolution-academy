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
  ChatRoomMessage,
  LabAttentionState,
  ProjectEvidenceSlot,
  StudentRecord,
  StudentTaskSubmission,
} from '../types/lms';
import { getFirestoreDb } from './firebaseClient';
import {
  ProjectEvidenceSlotName,
  validateProjectEvidenceUrl,
} from '../utils/projectEvidence';

export type RegistrationMode = 'auto' | 'open' | 'locked';

const APPLICANTS_COL = 'applicants';
const STUDENTS_COL = 'students';
const CHAT_COL = 'chatMessages';
const SETTINGS_COL = 'settings';
const REGISTRATION_DOC_ID = 'registration';
const ATTENTION_DOC_ID = 'attention';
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

  const finalCandidate = stripUndefinedDeep({
    ...base,
    taskSubmissions: workingSubmissions,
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

async function setDocWithRetry(
  ref: ReturnType<typeof doc>,
  payload: unknown
): Promise<void> {
  try {
    await setDoc(ref, payload);
  } catch (err) {
    console.warn('Firestore write failed, retrying once...', err);
    await new Promise((resolve) => setTimeout(resolve, 650));
    await setDoc(ref, payload);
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
