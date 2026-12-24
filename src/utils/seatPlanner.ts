import { ApplicantRecord, BatchNumber, StudentRecord } from '../types/lms';

export const LAB_FLOORPLAN_PCS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export type SeatOccupantKind = 'student' | 'applicant';

export interface SeatOccupant {
  kind: SeatOccupantKind;
  id: string;
  name: string;
  code?: string;
  photoDataUrl?: string;
  schoolOrigin?: string;
  levelLabel: string;
  learningMode?: ApplicantRecord['learningMode'];
  sourceBatch?: BatchNumber;
  sourcePc?: number;
}

export interface BatchSeatDraftCommit {
  studentMoves: Array<{
    studentId: string;
    batch: BatchNumber;
    pcNumber: number;
  }>;
  applicantPlacements: Array<{
    applicantId: string;
    batch: BatchNumber;
    pcNumber: number;
    initialLevel: number;
  }>;
  studentUnseats: string[];
}

export type SeatMapByBatch = Record<number, Record<number, SeatOccupant | undefined>>;

export function buildInitialSeatMap(students: StudentRecord[]): SeatMapByBatch {
  const map: SeatMapByBatch = {};
  for (let b = 1; b <= 9; b++) {
    map[b] = {};
  }
  for (const stu of students) {
    if (stu.batch >= 1 && stu.batch <= 9) {
      if (!map[stu.batch]) map[stu.batch] = {};
      // Resolve collision gracefully if two legacy records shared a PC
      let targetPc = stu.pcNumber;
      if (map[stu.batch][targetPc]) {
        const free = LAB_FLOORPLAN_PCS.find((pc) => !map[stu.batch][pc]);
        if (free) targetPc = free;
      }
      map[stu.batch][targetPc] = {
        kind: 'student',
        id: stu.id,
        name: stu.name,
        code: stu.studentCode,
        photoDataUrl: stu.photoDataUrl,
        schoolOrigin: stu.schoolOrigin,
        levelLabel: `Level ${stu.level}`,
        learningMode: stu.learningMode,
        sourceBatch: stu.batch,
        sourcePc: stu.pcNumber,
      };
    }
  }
  return map;
}

export function applicantToSeatOccupant(app: ApplicantRecord): SeatOccupant {
  return {
    kind: 'applicant',
    id: app.id,
    name: app.name,
    code: app.studentCode,
    photoDataUrl: app.photoDataUrl,
    schoolOrigin: app.schoolOrigin,
    levelLabel: 'New Applicant',
    learningMode: app.learningMode,
  };
}

export function studentToSeatOccupant(stu: StudentRecord): SeatOccupant {
  return {
    kind: 'student',
    id: stu.id,
    name: stu.name,
    code: stu.studentCode,
    photoDataUrl: stu.photoDataUrl,
    schoolOrigin: stu.schoolOrigin,
    levelLabel: `Level ${stu.level}`,
    learningMode: stu.learningMode,
    sourceBatch: stu.batch,
    sourcePc: stu.pcNumber,
  };
}

export function studentToApplicantRecord(student: StudentRecord): ApplicantRecord {
  return {
    id: `app-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    studentCode: student.studentCode,
    name: student.name,
    birthPlace: student.birthPlace,
    birthDate: student.birthDate,
    ...(student.parentName ? { parentName: student.parentName } : {}),
    ...(student.parentPhoneNumber
      ? { parentPhoneNumber: student.parentPhoneNumber }
      : {}),
    schoolOrigin: student.schoolOrigin,
    gradeClass: student.gradeClass,
    address: student.address,
    ...(student.structuredAddress
      ? { structuredAddress: student.structuredAddress }
      : {}),
    email: student.email,
    phoneNumber: student.phoneNumber,
    ...(student.photoDataUrl ? { photoDataUrl: student.photoDataUrl } : {}),
    ...(student.learningMode ? { learningMode: student.learningMode } : {}),
    ...(student.monthlyFee ? { monthlyFee: student.monthlyFee } : {}),
    ...(student.transferProofDataUrl
      ? { transferProofDataUrl: student.transferProofDataUrl }
      : {}),
    ...(student.transferUploadedAt
      ? { transferUploadedAt: student.transferUploadedAt }
      : {}),
    ...(student.subscriptionStartDate
      ? { subscriptionStartDate: student.subscriptionStartDate }
      : {}),
    ...(student.subscriptionExpiresAt
      ? { subscriptionExpiresAt: student.subscriptionExpiresAt }
      : {}),
    ...(student.agreedToTerms !== undefined
      ? { agreedToTerms: student.agreedToTerms }
      : {}),
    ...(student.agreedMonthlyFee !== undefined
      ? { agreedMonthlyFee: student.agreedMonthlyFee }
      : {}),
    submittedAt: student.createdAt || new Date().toISOString(),
    verificationStatus: 'verified',
    verifiedAt: new Date().toISOString(),
  };
}

export function computeDraftChanges(
  seatMap: SeatMapByBatch,
  students: StudentRecord[]
): BatchSeatDraftCommit {
  const studentMoves: BatchSeatDraftCommit['studentMoves'] = [];
  const applicantPlacements: BatchSeatDraftCommit['applicantPlacements'] = [];
  const studentUnseats: string[] = [];
  const originalById = new Map(students.map((s) => [s.id, s]));
  const seatedStudentIds = new Set<string>();

  for (let b = 1; b <= 9; b++) {
    const batchNum = b as BatchNumber;
    const seats = seatMap[b] ?? {};
    for (const [pcStr, occ] of Object.entries(seats)) {
      if (!occ) continue;
      const pcNumber = Number(pcStr);
      if (occ.kind === 'student') {
        seatedStudentIds.add(occ.id);
        const orig = originalById.get(occ.id);
        if (orig && (orig.batch !== batchNum || orig.pcNumber !== pcNumber)) {
          studentMoves.push({
            studentId: occ.id,
            batch: batchNum,
            pcNumber,
          });
        }
      } else {
        applicantPlacements.push({
          applicantId: occ.id,
          batch: batchNum,
          pcNumber,
          initialLevel: 0,
        });
      }
    }
  }

  for (const stu of students) {
    if (stu.batch >= 1 && stu.batch <= 9 && !seatedStudentIds.has(stu.id)) {
      studentUnseats.push(stu.id);
    }
  }

  return { studentMoves, applicantPlacements, studentUnseats };
}

export function computeAgeFromBirthDate(birthDate?: string): number | null {
  if (!birthDate) return null;
  const trimmed = birthDate.trim();
  let year: number;
  let month: number;
  let day: number;
  const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const dmyMatch = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
  } else if (dmyMatch) {
    day = Number(dmyMatch[1]);
    month = Number(dmyMatch[2]);
    year = Number(dmyMatch[3]);
  } else {
    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) return null;
    year = parsed.getFullYear();
    month = parsed.getMonth() + 1;
    day = parsed.getDate();
  }
  const now = new Date();
  let age = now.getFullYear() - year;
  const mDiff = now.getMonth() + 1 - month;
  if (mDiff < 0 || (mDiff === 0 && now.getDate() < day)) {
    age -= 1;
  }
  return age >= 0 && age <= 120 ? age : null;
}

export function listAssignedApplicantIds(seatMap: SeatMapByBatch): Set<string> {
  const ids = new Set<string>();
  for (let b = 1; b <= 9; b++) {
    const seats = seatMap[b] ?? {};
    for (const occ of Object.values(seats)) {
      if (occ?.kind === 'applicant') {
        ids.add(occ.id);
      }
    }
  }
  return ids;
}
