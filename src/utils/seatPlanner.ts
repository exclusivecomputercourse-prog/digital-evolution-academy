import { resolveStudentLearningTrack } from '../data/accelerateData';
import {
  ApplicantRecord,
  BatchNumber,
  LearningTrack,
  StudentRecord,
} from '../types/lms';

export const LAB_FLOORPLAN_PCS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export const FLOORPLAN_BATCHES: BatchNumber[] = [1, 2, 3, 4, 5, 6, 7, 8];

export const VIP_CONSECUTIVE_BATCH_CHAINS: Partial<
  Record<
    BatchNumber,
    { batches: [BatchNumber, BatchNumber, BatchNumber]; timeWindow: string }
  >
> = {
  3: { batches: [3, 4, 5], timeWindow: '08.00–11.00' },
  4: { batches: [4, 5, 6], timeWindow: '09.00–12.00' },
  1: { batches: [1, 7, 8], timeWindow: '13.00–16.00' },
  7: { batches: [7, 8, 2], timeWindow: '14.00–17.00' },
};

export function isVipSeatCandidate(item?: {
  learningMode?: ApplicantRecord['learningMode'];
  learningTrack?: LearningTrack;
} | null): boolean {
  if (!item) return false;
  if (item.learningTrack) {
    return item.learningTrack === 'accelerate-vip';
  }
  return item.learningMode === 'vip';
}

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
  learningTrack?: LearningTrack;
  isVip?: boolean;
  isVipLock?: boolean;
  lockFromBatch?: BatchNumber;
  vipBatches?: BatchNumber[];
  vipTimeWindow?: string;
  sourceBatch?: BatchNumber;
  sourcePc?: number;
  sourceVipBatches?: BatchNumber[];
}

export interface BatchSeatDraftCommit {
  studentMoves: Array<{
    studentId: string;
    batch: BatchNumber;
    pcNumber: number;
    vipReservedBatches?: BatchNumber[];
  }>;
  applicantPlacements: Array<{
    applicantId: string;
    batch: BatchNumber;
    pcNumber: number;
    vipReservedBatches?: BatchNumber[];
    initialLevel: number;
  }>;
  studentUnseats: string[];
}

export type SeatMapByBatch = Record<number, Record<number, SeatOccupant | undefined>>;

function sameBatchArray(a?: BatchNumber[], b?: BatchNumber[]): boolean {
  const aa = a ?? [];
  const bb = b ?? [];
  if (aa.length !== bb.length) return false;
  return aa.every((v, idx) => v === bb[idx]);
}

export function checkVipMultiBatchAvailability(
  seatMap: SeatMapByBatch,
  startBatch: BatchNumber,
  pc: number,
  ignoreOccupantId?: string
):
  | {
      ok: true;
      batches: [BatchNumber, BatchNumber, BatchNumber];
      timeWindow: string;
    }
  | { ok: false; reason: string } {
  const chain = VIP_CONSECUTIVE_BATCH_CHAINS[startBatch];
  if (!chain) {
    return {
      ok: false,
      reason: 'VIP only starts on Batch 1, Batch 3, Batch 4, or Batch 7',
    };
  }
  for (const b of chain.batches) {
    const existing = seatMap[b]?.[pc];
    if (existing && existing.id !== ignoreOccupantId) {
      return {
        ok: false,
        reason: `PC ${pc} in Batch ${b} is already occupied by ${existing.name}`,
      };
    }
  }
  return { ok: true, batches: chain.batches, timeWindow: chain.timeWindow };
}

export function buildInitialSeatMap(students: StudentRecord[]): SeatMapByBatch {
  const map: SeatMapByBatch = {};
  for (const b of FLOORPLAN_BATCHES) {
    map[b] = {};
  }
  for (const stu of students) {
    if (stu.batch >= 1 && stu.batch <= 8) {
      if (!map[stu.batch]) map[stu.batch] = {};
      // Resolve collision gracefully if two legacy records shared a PC
      let targetPc = stu.pcNumber;
      if (map[stu.batch][targetPc]) {
        const free = LAB_FLOORPLAN_PCS.find((pc) => !map[stu.batch][pc]);
        if (free) targetPc = free;
      }
      const primaryOcc = studentToSeatOccupant(stu);
      map[stu.batch][targetPc] = primaryOcc;

      if (
        stu.vipReservedBatches &&
        stu.vipReservedBatches.length > 1
      ) {
        for (const extraBatch of stu.vipReservedBatches.slice(1)) {
          if (
            extraBatch >= 1 &&
            extraBatch <= 8 &&
            extraBatch !== stu.batch &&
            !map[extraBatch][targetPc]
          ) {
            map[extraBatch][targetPc] = {
              ...primaryOcc,
              isVipLock: true,
              lockFromBatch: stu.batch,
            };
          }
        }
      }
    }
  }
  return map;
}

export function applicantToSeatOccupant(app: ApplicantRecord): SeatOccupant {
  const isVip = isVipSeatCandidate(app);
  return {
    kind: 'applicant',
    id: app.id,
    name: app.name,
    code: app.studentCode,
    photoDataUrl: app.photoDataUrl,
    schoolOrigin: app.schoolOrigin,
    levelLabel: isVip ? 'VIP' : 'New Applicant',
    learningMode: app.learningMode,
    isVip,
  };
}

export type SeatTrackTheme = 'regular' | 'accelerate' | 'vip';

export function resolveSeatTrackTheme(item?: {
  learningMode?: ApplicantRecord['learningMode'];
  learningTrack?: LearningTrack;
  isVip?: boolean;
} | null): SeatTrackTheme {
  if (!item) return 'regular';
  if (item.learningTrack === 'accelerate-vip') return 'vip';
  if (item.learningTrack === 'accelerate') return 'accelerate';
  if (item.learningTrack === 'regular') return 'regular';
  if (item.isVip || item.learningMode === 'vip') return 'vip';
  return 'regular';
}

export function studentToSeatOccupant(stu: StudentRecord): SeatOccupant {
  const resolvedTrack = resolveStudentLearningTrack(stu);
  const isVip = resolvedTrack === 'accelerate-vip' || isVipSeatCandidate(stu);
  const chain = VIP_CONSECUTIVE_BATCH_CHAINS[stu.batch];
  return {
    kind: 'student',
    id: stu.id,
    name: stu.name,
    code: stu.studentCode,
    photoDataUrl: stu.photoDataUrl,
    schoolOrigin: stu.schoolOrigin,
    levelLabel: `Level ${stu.level}`,
    learningMode: stu.learningMode,
    learningTrack: resolvedTrack,
    isVip,
    vipBatches: stu.vipReservedBatches,
    vipTimeWindow:
      stu.vipReservedBatches && stu.vipReservedBatches.length > 1 && chain
        ? chain.timeWindow
        : undefined,
    sourceBatch: stu.batch,
    sourcePc: stu.pcNumber,
    sourceVipBatches: stu.vipReservedBatches,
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
    ...(student.subscriptionType
      ? { subscriptionType: student.subscriptionType }
      : {}),
    ...(student.voucherCode ? { voucherCode: student.voucherCode } : {}),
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
    ...(student.subscriptionDeactivated !== undefined
      ? { subscriptionDeactivated: student.subscriptionDeactivated }
      : {}),
    ...(student.subscriptionDeactivatedAt
      ? { subscriptionDeactivatedAt: student.subscriptionDeactivatedAt }
      : {}),
    ...(student.subscriptionGraduated !== undefined
      ? { subscriptionGraduated: student.subscriptionGraduated }
      : {}),
    ...(student.subscriptionGraduatedAt
      ? { subscriptionGraduatedAt: student.subscriptionGraduatedAt }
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

export function reconcileSeatMapWithData(
  prevMap: SeatMapByBatch,
  students: StudentRecord[],
  applicants: ApplicantRecord[],
  explicitUnseatedIds: ReadonlySet<string> = new Set()
): SeatMapByBatch {
  const next: SeatMapByBatch = {};
  for (const b of FLOORPLAN_BATCHES) {
    next[b] = {};
  }

  const applicantById = new Map(applicants.map((a) => [a.id, a]));
  const studentById = new Map(students.map((s) => [s.id, s]));
  const alreadySeatedStudents = new Set<string>();

  // 1. Preserve valid draft entries & moved students still active in props
  for (const b of FLOORPLAN_BATCHES) {
    const seats = prevMap[b] ?? {};
    for (const [pcStr, occ] of Object.entries(seats)) {
      if (!occ) continue;
      const pc = Number(pcStr);
      if (occ.kind === 'student') {
        const liveStudent = studentById.get(occ.id);
        if (liveStudent && !explicitUnseatedIds.has(occ.id)) {
          const fresh = studentToSeatOccupant(liveStudent);
          next[b][pc] = {
            ...fresh,
            isVipLock: occ.isVipLock,
            lockFromBatch: occ.lockFromBatch,
            vipBatches: occ.vipBatches ?? fresh.vipBatches,
            vipTimeWindow: occ.vipTimeWindow ?? fresh.vipTimeWindow,
          };
          if (!occ.isVipLock) {
            alreadySeatedStudents.add(occ.id);
          }
        }
      } else {
        const liveApp = applicantById.get(occ.id);
        if (liveApp) {
          const freshApp = applicantToSeatOccupant(liveApp);
          next[b][pc] = {
            ...freshApp,
            isVipLock: occ.isVipLock,
            lockFromBatch: occ.lockFromBatch,
            vipBatches: occ.vipBatches,
            vipTimeWindow: occ.vipTimeWindow,
          };
        }
      }
    }
  }

  // 2. Place any newly added/enrolled students whose ID is not yet in seatMap (and not explicitly unseated)
  for (const stu of students) {
    if (
      stu.batch >= 1 &&
      stu.batch <= 8 &&
      !alreadySeatedStudents.has(stu.id) &&
      !explicitUnseatedIds.has(stu.id)
    ) {
      let targetPc = stu.pcNumber;
      if (next[stu.batch][targetPc]) {
        const free = LAB_FLOORPLAN_PCS.find((pc) => !next[stu.batch][pc]);
        if (free) targetPc = free;
      }
      if (!next[stu.batch][targetPc]) {
        const primary = studentToSeatOccupant(stu);
        next[stu.batch][targetPc] = primary;
        alreadySeatedStudents.add(stu.id);
        if (stu.vipReservedBatches && stu.vipReservedBatches.length > 1) {
          for (const extraBatch of stu.vipReservedBatches.slice(1)) {
            if (
              extraBatch >= 1 &&
              extraBatch <= 8 &&
              extraBatch !== stu.batch &&
              !next[extraBatch][targetPc]
            ) {
              next[extraBatch][targetPc] = {
                ...primary,
                isVipLock: true,
                lockFromBatch: stu.batch,
              };
            }
          }
        }
      }
    }
  }

  return next;
}

export function computeDraftChanges(
  seatMap: SeatMapByBatch,
  students: StudentRecord[],
  explicitUnseatedIds?: ReadonlySet<string>
): BatchSeatDraftCommit {
  const studentMoves: BatchSeatDraftCommit['studentMoves'] = [];
  const applicantPlacements: BatchSeatDraftCommit['applicantPlacements'] = [];
  const studentUnseats: string[] = [];
  const originalById = new Map(students.map((s) => [s.id, s]));
  const seatedStudentIds = new Set<string>();
  const seenApplicantIds = new Set<string>();

  for (const batchNum of FLOORPLAN_BATCHES) {
    const seats = seatMap[batchNum] ?? {};
    for (const [pcStr, occ] of Object.entries(seats)) {
      if (!occ || occ.isVipLock) continue;
      const pcNumber = Number(pcStr);
      if (occ.kind === 'student') {
        seatedStudentIds.add(occ.id);
        const orig = originalById.get(occ.id);
        if (
          orig &&
          (orig.batch !== batchNum ||
            orig.pcNumber !== pcNumber ||
            !sameBatchArray(orig.vipReservedBatches, occ.vipBatches))
        ) {
          studentMoves.push({
            studentId: occ.id,
            batch: batchNum,
            pcNumber,
            ...(occ.vipBatches && occ.vipBatches.length > 1
              ? { vipReservedBatches: occ.vipBatches }
              : {}),
          });
        }
      } else if (!seenApplicantIds.has(occ.id)) {
        seenApplicantIds.add(occ.id);
        applicantPlacements.push({
          applicantId: occ.id,
          batch: batchNum,
          pcNumber,
          ...(occ.vipBatches && occ.vipBatches.length > 1
            ? { vipReservedBatches: occ.vipBatches }
            : {}),
          initialLevel: 0,
        });
      }
    }
  }

  if (explicitUnseatedIds) {
    for (const unseatedId of explicitUnseatedIds) {
      const stu = originalById.get(unseatedId);
      if (stu && stu.batch >= 1 && stu.batch <= 8 && !seatedStudentIds.has(unseatedId)) {
        studentUnseats.push(unseatedId);
      }
    }
  } else {
    for (const stu of students) {
      if (stu.batch >= 1 && stu.batch <= 8 && !seatedStudentIds.has(stu.id)) {
        studentUnseats.push(stu.id);
      }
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
  for (const b of FLOORPLAN_BATCHES) {
    const seats = seatMap[b] ?? {};
    for (const occ of Object.values(seats)) {
      if (occ?.kind === 'applicant') {
        ids.add(occ.id);
      }
    }
  }
  return ids;
}
