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

export function computeDraftChanges(
  seatMap: SeatMapByBatch,
  students: StudentRecord[]
): BatchSeatDraftCommit {
  const studentMoves: BatchSeatDraftCommit['studentMoves'] = [];
  const applicantPlacements: BatchSeatDraftCommit['applicantPlacements'] = [];
  const originalById = new Map(students.map((s) => [s.id, s]));

  for (let b = 1; b <= 9; b++) {
    const batchNum = b as BatchNumber;
    const seats = seatMap[b] ?? {};
    for (const [pcStr, occ] of Object.entries(seats)) {
      if (!occ) continue;
      const pcNumber = Number(pcStr);
      if (occ.kind === 'student') {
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

  return { studentMoves, applicantPlacements };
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
