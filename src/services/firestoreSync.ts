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
  StudentRecord,
} from '../types/lms';
import { getFirestoreDb } from './firebaseClient';

export type RegistrationMode = 'auto' | 'open' | 'locked';

const APPLICANTS_COL = 'applicants';
const STUDENTS_COL = 'students';
const CHAT_COL = 'chatMessages';
const SETTINGS_COL = 'settings';
const REGISTRATION_DOC_ID = 'registration';
const ATTENTION_DOC_ID = 'attention';
const MAX_CLOUD_STUDENT_JSON_BYTES = 850_000;
const MAX_PHOTO_DATA_URL_LENGTH = 380_000;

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

  if (JSON.stringify(base).length <= MAX_CLOUD_STUDENT_JSON_BYTES) {
    return base;
  }

  // Prune inline captureDataUrl blobs from oldest submissions (keeping Drive links & answers)
  const entries = Object.entries(base.taskSubmissions ?? {}).sort((a, b) => {
    const ta = a[1].submittedAt ?? '';
    const tb = b[1].submittedAt ?? '';
    return ta.localeCompare(tb);
  });

  const prunedSubmissions = { ...(base.taskSubmissions ?? {}) };
  for (const [key, sub] of entries) {
    if (sub.captureDataUrl) {
      const { captureDataUrl: _drop, ...rest } = sub;
      prunedSubmissions[key] = rest;
      const candidate = stripUndefinedDeep({
        ...base,
        taskSubmissions: prunedSubmissions,
      });
      if (JSON.stringify(candidate).length <= MAX_CLOUD_STUDENT_JSON_BYTES) {
        return candidate;
      }
    }
  }

  return stripUndefinedDeep({
    ...base,
    taskSubmissions: prunedSubmissions,
  });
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
