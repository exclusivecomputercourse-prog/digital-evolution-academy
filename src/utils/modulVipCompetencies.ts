import { resolveStudentLearningTrack } from '../data/accelerateData';
import {
  ACCELERATE_VIP_MODULES,
  VIP_SYLLABUS_24,
} from '../data/accelerateVipData';
import { PASSING_SCORE_THRESHOLD } from '../data/mockData';
import {
  MODUL_VIP_CURRICULUM_ITEMS,
  MODUL_VIP_SIMULASI_ITEMS,
} from '../data/modulVipCurriculumData';
import {
  CurriculumLevel,
  ModulVipChecklistState,
  StudentRecord,
} from '../types/lms';

export interface ModulVipAssignedItemMeta {
  key: string;
  no: string;
  kompetensi: string;
  materiTitle: string;
  competencyText: string;
}

export interface ModulVipCompetencyResolution {
  competencies: string[];
  assignedCount: number;
  assignedItems: ModulVipAssignedItemMeta[];
  source: 'modul-vip' | 'default';
}

const MAX_CERTIFICATE_COMPETENCIES = 8;

function cleanMateriLabel(raw: string): string {
  return raw
    .replace(/^\d{2}\s{2,}/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Only students enrolled in Accelerate (4-Tier) or Accelerate VIP tracks may be
 * assigned to Modul VIP materi rows and receive auto-populated certificate competencies.
 */
export function isModulVipEligibleStudent(
  student: Pick<StudentRecord, 'learningTrack' | 'learningMode'> | null | undefined
): boolean {
  const track = resolveStudentLearningTrack(student);
  return track === 'accelerate' || track === 'accelerate-vip';
}

export function getModulVipEligibleStudents(
  students: StudentRecord[]
): StudentRecord[] {
  return students
    .filter((s) => isModulVipEligibleStudent(s))
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, 'id-ID'));
}

export function getAssignedStudentIdsForModulItem(
  checklistState: Pick<ModulVipChecklistState, 'itemStudents'> | null | undefined,
  itemKey: string
): string[] {
  const list = checklistState?.itemStudents?.[itemKey];
  return Array.isArray(list) ? list : [];
}

/**
 * Collects all Modul VIP curriculum and simulation items assigned to `studentId`,
 * ordered cleanly according to the canonical Modul VIP workbook order.
 */
export function getModulVipAssignedItemsForStudent(
  studentId: string,
  checklistState: Pick<ModulVipChecklistState, 'itemStudents'> | null | undefined
): ModulVipAssignedItemMeta[] {
  const itemStudents = checklistState?.itemStudents;
  if (!studentId || !itemStudents) return [];

  const assigned: ModulVipAssignedItemMeta[] = [];
  const seenKeys = new Set<string>();

  for (const item of MODUL_VIP_CURRICULUM_ITEMS) {
    const ids = itemStudents[item.no];
    if (Array.isArray(ids) && ids.includes(studentId) && !seenKeys.has(item.no)) {
      seenKeys.add(item.no);
      const cleanTitle = cleanMateriLabel(item.materi);
      assigned.push({
        key: item.no,
        no: item.no,
        kompetensi: item.kompetensi,
        materiTitle: cleanTitle,
        competencyText: `${item.kompetensi}: ${cleanTitle}`,
      });
    }
  }

  for (const sim of MODUL_VIP_SIMULASI_ITEMS) {
    const ids = itemStudents[sim.key];
    if (Array.isArray(ids) && ids.includes(studentId) && !seenKeys.has(sim.key)) {
      seenKeys.add(sim.key);
      const cleanTask = cleanMateriLabel(sim.tugas);
      assigned.push({
        key: sim.key,
        no: sim.no,
        kompetensi: 'Simulasi Admin',
        materiTitle: cleanTask,
        competencyText: `Simulasi Admin (${sim.no}): ${cleanTask}`,
      });
    }
  }

  return assigned;
}

/**
 * Builds certificate competency entries for a student from their assigned Modul VIP items.
 * - 1..8 items: emits each item individually so every selected materi appears verbatim.
 * - >8 items: groups materi by competency domain so all assigned areas fit cleanly into
 *   up to 8 entries on the certificate panel without dropping topics silently.
 */
export function buildModulVipCompetencyEntries(
  studentId: string,
  checklistState: Pick<ModulVipChecklistState, 'itemStudents'> | null | undefined,
  fallbackSkills: string[]
): ModulVipCompetencyResolution {
  const assignedItems = getModulVipAssignedItemsForStudent(
    studentId,
    checklistState
  );
  if (assignedItems.length === 0) {
    return {
      competencies: fallbackSkills,
      assignedCount: 0,
      assignedItems: [],
      source: 'default',
    };
  }

  if (assignedItems.length <= MAX_CERTIFICATE_COMPETENCIES) {
    return {
      competencies: assignedItems.map((i) => i.competencyText),
      assignedCount: assignedItems.length,
      assignedItems,
      source: 'modul-vip',
    };
  }

  const grouped = new Map<string, string[]>();
  for (const item of assignedItems) {
    const existing = grouped.get(item.kompetensi) ?? [];
    if (!existing.includes(item.materiTitle)) {
      existing.push(item.materiTitle);
    }
    grouped.set(item.kompetensi, existing);
  }

  const groupEntries = Array.from(grouped.entries()).map(([domain, topics]) => {
    const shownTopics = topics.slice(0, 4);
    const remaining = topics.length - shownTopics.length;
    const topicSummary =
      remaining > 0
        ? `${shownTopics.join(', ')} (+${remaining} lainnya)`
        : shownTopics.join(', ');
    return `${domain}: ${topicSummary}`;
  });

  if (groupEntries.length <= MAX_CERTIFICATE_COMPETENCIES) {
    return {
      competencies: groupEntries,
      assignedCount: assignedItems.length,
      assignedItems,
      source: 'modul-vip',
    };
  }

  const capped = groupEntries.slice(0, MAX_CERTIFICATE_COMPETENCIES - 1);
  const extraDomainsCount = groupEntries.length - capped.length;
  capped.push(
    `+${extraDomainsCount} Kelompok Kompetensi Tambahan (${assignedItems.length} Materi Modul VIP)`
  );

  return {
    competencies: capped,
    assignedCount: assignedItems.length,
    assignedItems,
    source: 'modul-vip',
  };
}

const DEFAULT_VIP_UNLOCKED_SKILLS = [
  'Formatting Data, Number Format & Layout Formulir Profesional',
  'Logika Bertingkat (IF, AND, OR) & Agregasi Bersyarat (SUMIFS/COUNTIFS)',
  'Fungsi Teks, Tanggal & Lookup Relasional (VLOOKUP / INDEX-MATCH)',
  'PivotTable, Dashboard KPI Visual & Simulasi Laporan Admin Akhir',
];

/**
 * Builds VIP Certificate CurriculumLevel metadata using dedicated VIP branding
 * and auto-populates `unlockedSkills` from Modul VIP assignments when present.
 */
export function buildVipCertificateLevelMeta(
  student?: Pick<StudentRecord, 'id' | 'learningTrack' | 'learningMode'> | null,
  checklistState?: Pick<ModulVipChecklistState, 'itemStudents'> | null
): { levelMeta: CurriculumLevel; assignedModulCount: number } {
  const resolution = student
    ? buildModulVipCompetencyEntries(
        student.id,
        checklistState,
        DEFAULT_VIP_UNLOCKED_SKILLS
      )
    : {
        competencies: DEFAULT_VIP_UNLOCKED_SKILLS,
        assignedCount: 0,
        assignedItems: [],
        source: 'default' as const,
      };

  const levelMeta: CurriculumLevel = {
    level: 10,
    id: 'accelerate-vip-mastery',
    year: 1,
    semester: 1,
    semesterTag:
      resolution.assignedCount > 0
        ? `Accelerate VIP · ${resolution.assignedCount} Kompetensi Terverifikasi`
        : `Accelerate VIP · ${ACCELERATE_VIP_MODULES.length} Modul (${VIP_SYLLABUS_24.length} Sesi)`,
    sessionCount: VIP_SYLLABUS_24.length,
    title: 'Accelerate VIP · Spreadsheet & Admin Mastery',
    summarySkill:
      resolution.assignedCount > 0
        ? `Kompetensi sertifikat diisi otomatis dari ${resolution.assignedCount} materi Modul VIP yang diselesaikan.`
        : 'Penguasaan operasional spreadsheet admin kantor, formula logika-lookup, PivotTable, dashboard KPI, dan simulasi laporan kerja.',
    targetCheckpoint: `Tuntas 12 Modul VIP & Ujian Akhir (Lulus ≥ ${PASSING_SCORE_THRESHOLD}%)`,
    badgeTitle: 'VIP Office & Spreadsheet Specialist',
    badgeSubtitle: 'IDS Lab Accelerate VIP Certified',
    unlockedSkills: resolution.competencies,
    toolName: 'Microsoft Excel · Google Sheets · Admin Operasional',
    practiceSteps: ACCELERATE_VIP_MODULES.slice(0, 6).map(
      (m) => `${m.code}: ${m.title}`
    ),
    practiceUrl: 'https://docs.google.com/spreadsheets/',
  };

  return {
    levelMeta,
    assignedModulCount: resolution.assignedCount,
  };
}

/**
 * Applies Modul VIP assigned competencies onto an Accelerate Tier or VIP certificate
 * metadata object without ever altering Regular Level 0-10 certificates.
 */
export function applyModulVipCompetenciesToLevelMeta(
  student: Pick<StudentRecord, 'id' | 'learningTrack' | 'learningMode'>,
  baseMeta: CurriculumLevel,
  checklistState?: Pick<ModulVipChecklistState, 'itemStudents'> | null
): { levelMeta: CurriculumLevel; assignedModulCount: number } {
  const track = resolveStudentLearningTrack(student);
  if (track === 'regular') {
    return { levelMeta: baseMeta, assignedModulCount: 0 };
  }

  const resolution = buildModulVipCompetencyEntries(
    student.id,
    checklistState,
    baseMeta.unlockedSkills
  );

  if (resolution.assignedCount === 0) {
    return { levelMeta: baseMeta, assignedModulCount: 0 };
  }

  return {
    assignedModulCount: resolution.assignedCount,
    levelMeta: {
      ...baseMeta,
      unlockedSkills: resolution.competencies,
    },
  };
}
