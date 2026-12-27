import { TEST_ACCOUNT } from '../data/mockData';
import { AuthUser, StudentRecord } from '../types/lms';

/**
 * Create an isolated deep copy of a student record for read-only / non-assessed preview.
 * Mutations inside Preview Mode operate on this clone and never touch Cloud Firestore.
 */
export function cloneStudentForPreview(student: StudentRecord): StudentRecord {
  return JSON.parse(JSON.stringify(student)) as StudentRecord;
}

/**
 * Construct an AuthUser representing the Owner previewing a specific student dashboard.
 */
export function buildPreviewAuthUser(
  student: StudentRecord,
  baseUser?: AuthUser | null
): AuthUser {
  return {
    id: baseUser?.id ?? TEST_ACCOUNT.email,
    name: student.name,
    email: student.email,
    role: 'student',
    batch: student.batch,
    authProvider: baseUser?.authProvider ?? 'email-code',
    studentRecordId: student.id,
    canUseMentorTools: true,
    isPreviewMode: true,
  };
}

/**
 * Returns true when an active student session is an Owner Preview and must NOT write
 * attendance, typing scores, task submissions, quizzes, or grades to Cloud Firestore.
 */
export function shouldBypassCloudAssessmentWrite(
  user: AuthUser | null | undefined
): boolean {
  return Boolean(user?.isPreviewMode && user?.role === 'student');
}
