import { CURRICULUM_LEVELS } from '../../data/mockData';
import { CURRENT_QUIZ_BANK_VERSION } from '../../data/quizData';

export type EvidenceKind = 'practice' | 'project';

export type EvidenceState =
  | 'verified'
  | 'submitted'
  | 'in_progress'
  | 'pending'
  | 'no_record'
  | 'review';

export type Evidence = {
  taskKey: string;
  level: number;
  code?: string;
  competencyId: string;
  kind: EvidenceKind;
  state: EvidenceState;
};

export interface CompetencyGroupDefinition {
  id: string;
  level: number;
  label: string;
  codeRangeLabel: string;
}

export interface EffectiveTaskEntry {
  taskKey: string;
  level: number;
  stepIndex: number;
  code?: string;
  title: string;
  kind: EvidenceKind;
  competencyId: string;
}

export interface VerifiedQuestionCompetencyTarget {
  level: number;
  taskKey: string;
  code?: string;
  competencyId: string;
  kind: EvidenceKind;
}

export const COMPETENCY_GROUPS_BY_LEVEL: Record<
  number,
  CompetencyGroupDefinition[]
> = {
  0: [
    {
      id: 'L0-G1',
      level: 0,
      label: 'Dasar Digital dan Pola Pikir Informatika',
      codeRangeLabel: 'L0-P1 s.d. L0-P4',
    },
  ],
  1: [
    {
      id: 'L1-G1',
      level: 1,
      label: 'Pengelolaan Berkas dan Kesiapan Cetak',
      codeRangeLabel: 'L1-P5 s.d. L1-P14 (sesi efektif)',
    },
  ],
  2: [
    {
      id: 'L2-G1',
      level: 2,
      label: 'Ekosistem Google dan Keamanan Akun',
      codeRangeLabel: 'L2-P17 s.d. L2-P32',
    },
  ],
  3: [
    {
      id: 'L3-G1',
      level: 3,
      label: 'Administrasi Perkantoran dan Pengolah Angka',
      codeRangeLabel: 'L3-P33 s.d. L3-P46 + P48',
    },
  ],
  4: [
    {
      id: 'L4-G1',
      level: 4,
      label: 'Pengolahan Data',
      codeRangeLabel: 'L4-P49 s.d. L4-P52',
    },
    {
      id: 'L4-G2',
      level: 4,
      label: 'Analisis',
      codeRangeLabel: 'L4-P53 s.d. L4-P56',
    },
    {
      id: 'L4-G3',
      level: 4,
      label: 'Dashboard',
      codeRangeLabel: 'L4-P57 s.d. L4-P60',
    },
  ],
  5: [
    {
      id: 'L5-G1',
      level: 5,
      label: 'Penggunaan AI',
      codeRangeLabel: 'L5-P61 s.d. L5-P65',
    },
    {
      id: 'L5-G2',
      level: 5,
      label: 'Verifikasi',
      codeRangeLabel: 'L5-P66 s.d. L5-P70',
    },
    {
      id: 'L5-G3',
      level: 5,
      label: 'Penerapan',
      codeRangeLabel: 'L5-P71 s.d. L5-P72',
    },
  ],
  6: [
    {
      id: 'L6-G1',
      level: 6,
      label: 'Desain',
      codeRangeLabel: 'L6-P73 s.d. L6-P78',
    },
    {
      id: 'L6-G2',
      level: 6,
      label: 'Presentasi',
      codeRangeLabel: 'L6-P79 s.d. L6-P84',
    },
  ],
  7: [
    {
      id: 'L7-G1',
      level: 7,
      label: 'Spesifikasi dan Profil',
      codeRangeLabel: 'L7-P85 s.d. L7-P89',
    },
    {
      id: 'L7-G2',
      level: 7,
      label: 'Kalkulator dan Katalog',
      codeRangeLabel: 'L7-P90 s.d. L7-P93',
    },
    {
      id: 'L7-G3',
      level: 7,
      label: 'Pengujian',
      codeRangeLabel: 'L7-P94 s.d. L7-P96',
    },
  ],
  8: [
    {
      id: 'L8-G1',
      level: 8,
      label: 'Pemicu dan Dokumen',
      codeRangeLabel: 'L8-P97 s.d. L8-P103',
    },
    {
      id: 'L8-G2',
      level: 8,
      label: 'Jadwal serta Percabangan',
      codeRangeLabel: 'L8-P104 s.d. L8-P108',
    },
    {
      id: 'L8-G3',
      level: 8,
      label: 'Audit',
      codeRangeLabel: 'L8-P109 s.d. L8-P112',
    },
  ],
  9: [
    {
      id: 'L9-G1',
      level: 9,
      label: 'Skema',
      codeRangeLabel: 'L9-P113 s.d. L9-P116',
    },
    {
      id: 'L9-G2',
      level: 9,
      label: 'Kasir',
      codeRangeLabel: 'L9-P117 s.d. L9-P120',
    },
    {
      id: 'L9-G3',
      level: 9,
      label: 'Inventaris dan Presensi',
      codeRangeLabel: 'L9-P121 s.d. L9-P124',
    },
    {
      id: 'L9-G4',
      level: 9,
      label: 'SIT',
      codeRangeLabel: 'L9-P125 s.d. L9-P128',
    },
  ],
  10: [
    {
      id: 'L10-G1',
      level: 10,
      label: 'Kebutuhan',
      codeRangeLabel: 'L10-P129 s.d. L10-P131',
    },
    {
      id: 'L10-G2',
      level: 10,
      label: 'Integrasi',
      codeRangeLabel: 'L10-P132 s.d. L10-P136',
    },
    {
      id: 'L10-G3',
      level: 10,
      label: 'UAT',
      codeRangeLabel: 'L10-P137 s.d. L10-P139',
    },
    {
      id: 'L10-G4',
      level: 10,
      label: 'Demo',
      codeRangeLabel: 'L10-P140 s.d. L10-P144',
    },
  ],
};

function resolveCompetencyIdForCodeOrMeeting(
  level: number,
  meetingNumber: number | undefined,
  kind: EvidenceKind
): string {
  const groups = COMPETENCY_GROUPS_BY_LEVEL[level] ?? [];
  if (kind === 'project') {
    return groups[groups.length - 1]?.id ?? `L${level}-G1`;
  }
  const m = meetingNumber ?? 0;
  if (level === 4) {
    if (m <= 52) return 'L4-G1';
    if (m <= 56) return 'L4-G2';
    return 'L4-G3';
  }
  if (level === 5) {
    if (m <= 65) return 'L5-G1';
    if (m <= 70) return 'L5-G2';
    return 'L5-G3';
  }
  if (level === 6) {
    if (m <= 78) return 'L6-G1';
    return 'L6-G2';
  }
  if (level === 7) {
    if (m <= 89) return 'L7-G1';
    if (m <= 93) return 'L7-G2';
    return 'L7-G3';
  }
  if (level === 8) {
    if (m <= 103) return 'L8-G1';
    if (m <= 108) return 'L8-G2';
    return 'L8-G3';
  }
  if (level === 9) {
    if (m <= 116) return 'L9-G1';
    if (m <= 120) return 'L9-G2';
    if (m <= 124) return 'L9-G3';
    return 'L9-G4';
  }
  if (level === 10) {
    if (m <= 131) return 'L10-G1';
    if (m <= 136) return 'L10-G2';
    if (m <= 139) return 'L10-G3';
    return 'L10-G4';
  }
  return groups[0]?.id ?? `L${level}-G1`;
}

function buildEffectiveTasksCatalog(): EffectiveTaskEntry[] {
  const rows: EffectiveTaskEntry[] = [];
  for (const levelMeta of CURRICULUM_LEVELS) {
    const level = levelMeta.level;
    const rawTasks = levelMeta.practiceTasks;
    const coreCount = rawTasks
      ? rawTasks.length
      : levelMeta.practiceSteps.length;

    if (rawTasks) {
      rawTasks.forEach((task, idx) => {
        rows.push({
          taskKey: `L${level}-S${idx}`,
          level,
          stepIndex: idx,
          code: task.code,
          title: task.text,
          kind: 'practice',
          competencyId: resolveCompetencyIdForCodeOrMeeting(
            level,
            task.meetingNumber,
            'practice'
          ),
        });
      });
    } else {
      levelMeta.practiceSteps.forEach((stepTitle, idx) => {
        rows.push({
          taskKey: `L${level}-S${idx}`,
          level,
          stepIndex: idx,
          title: stepTitle,
          kind: 'practice',
          competencyId: resolveCompetencyIdForCodeOrMeeting(
            level,
            undefined,
            'practice'
          ),
        });
      });
    }

    if (levelMeta.continuationProject) {
      rows.push({
        taskKey: `L${level}-S${coreCount}`,
        level,
        stepIndex: coreCount,
        title: `Project Lanjutan: ${levelMeta.continuationProject.title}`,
        kind: 'project',
        competencyId: resolveCompetencyIdForCodeOrMeeting(
          level,
          undefined,
          'project'
        ),
      });
    }
  }
  return rows;
}

/**
 * Exact effective tasks aligned 1:1 with DashboardView task keys (`L{level}-S{stepIndex}`).
 * Never parsed from titles; includes each continuationProject only when defined.
 */
export const ALL_EFFECTIVE_TASKS: EffectiveTaskEntry[] =
  buildEffectiveTasksCatalog();

export const EFFECTIVE_TASK_BY_KEY: Record<string, EffectiveTaskEntry> =
  Object.fromEntries(ALL_EFFECTIVE_TASKS.map((t) => [t.taskKey, t]));

export const EFFECTIVE_TASK_BY_CODE: Record<string, EffectiveTaskEntry> =
  Object.fromEntries(
    ALL_EFFECTIVE_TASKS.filter((t) => Boolean(t.code)).map((t) => [t.code!, t])
  );

export function getEffectiveTasksForLevel(level: number): EffectiveTaskEntry[] {
  return ALL_EFFECTIVE_TASKS.filter((t) => t.level === level);
}

export function getCompetencyGroupsForLevel(
  level: number
): CompetencyGroupDefinition[] {
  return COMPETENCY_GROUPS_BY_LEVEL[level] ?? [];
}

/**
 * Verified Question ID -> Competency/Session mapping for ACTIVE bank version (`2026-12-v2`).
 * Explicitly excludes ambiguous/cross-topic legacy questions (those map to `null` so Stage 2
 * directs students to general review rather than guessing an inaccurate topic).
 */
const VERIFIED_CODE_BY_QUESTION_ID_V2: Record<string, string | null> = {
  // Level 0
  'l0-q1': 'L0-P1',
  'l0-q2': 'L0-P1',
  'l0-q3': 'L0-P1',
  'l0-q4': 'L0-P1',
  'l0-q5': 'L0-P2',
  'l0-q6': 'L0-P2',
  'l0-q7': 'L0-P2',
  'l0-q8': 'L0-P2',
  'l0-q9': 'L0-P3',
  'l0-q10': 'L0-P3',
  'l0-q11': 'L0-P3',
  'l0-q12': 'L0-P4',
  'l0-q13': 'L0-P4',
  'l0-q14': 'L0-P4',
  'l0-q15': 'PROJECT:0',

  // Level 1 (merged P15/P16 omitted from effective tasks -> general review)
  'l1-q1': 'L1-P5',
  'l1-q2': 'L1-P5',
  'l1-q3': 'L1-P6',
  'l1-q4': 'L1-P6',
  'l1-q5': 'L1-P7',
  'l1-q6': 'L1-P8',
  'l1-q7': 'L1-P9',
  'l1-q8': 'L1-P10',
  'l1-q9': 'L1-P10',
  'l1-q10': 'L1-P11',
  'l1-q11': 'L1-P12',
  'l1-q12': 'L1-P13',
  'l1-q13': 'L1-P14',
  'l1-q14': null,
  'l1-q15': 'PROJECT:1',

  // Level 2 (P19 merged into P18 -> P18/general)
  'l2-q1': 'L2-P17',
  'l2-q2': 'L2-P17',
  'l2-q3': 'L2-P18',
  'l2-q4': 'L2-P18',
  'l2-q5': 'L2-P20',
  'l2-q6': 'L2-P21',
  'l2-q7': 'L2-P22',
  'l2-q8': 'L2-P23',
  'l2-q9': 'L2-P24',
  'l2-q10': 'L2-P25',
  'l2-q11': 'L2-P26',
  'l2-q12': null,
  'l2-q13': 'L2-P29',
  'l2-q14': 'L2-P30',
  'l2-q15': 'PROJECT:2',

  // Level 4 (only unambiguously matched questions map directly)
  'l4-q1': 'L4-P49',
  'l4-q2': 'L4-P49',
  'l4-q3': 'L4-P50',
  'l4-q4': 'L4-P51',
  'l4-q5': 'L4-P52',
  'l4-q6': 'L4-P53',
  'l4-q7': 'L4-P54',
  'l4-q8': 'L4-P55',
  'l4-q9': 'L4-P56',
  'l4-q10': 'L4-P57',
  'l4-q11': null, // mentions XLOOKUP in quiz vs Scorecard KPI in P57
  'l4-q12': null, // mentions QUERY in quiz vs Layouting in P58
  'l4-q13': 'L4-P59',
  'l4-q14': 'L4-P60',
  'l4-q15': 'PROJECT:4',

  // Level 5 (unambiguous matches; cross-numbered P64/P65/P67..P69 flagged null for safe general review)
  'l5-q1': 'L5-P61',
  'l5-q2': 'L5-P62',
  'l5-q3': 'L5-P62',
  'l5-q4': null, // P63 in syllabus = spreadsheet formulas vs q4 Docs
  'l5-q5': null, // P64 in syllabus = Docs vs q5 Sheets
  'l5-q6': null,
  'l5-q7': null,
  'l5-q8': 'L5-P66', // Fact-Checking -> L5-P66 Deteksi Halusinasi AI & Verifikasi Fakta Kritis
  'l5-q9': 'L5-P67', // Keamanan Digital & Privasi AI -> L5-P67
  'l5-q10': 'L5-P69', // Phishing & Deepfake -> L5-P69
  'l5-q11': null,
  'l5-q12': 'L5-P70',
  'l5-q13': 'L5-P71',
  'l5-q14': 'L5-P72',
  'l5-q15': 'PROJECT:5',

  // Level 6
  'l6-q1': 'L6-P73',
  'l6-q2': 'L6-P73',
  'l6-q3': 'L6-P74',
  'l6-q4': 'L6-P75',
  'l6-q5': 'L6-P77', // Infografis -> P77
  'l6-q6': 'L6-P79', // Storytelling Deck -> P79
  'l6-q7': 'L6-P80', // Layout & Whitespace -> P80
  'l6-q8': null,
  'l6-q9': null,
  'l6-q10': 'L6-P82', // Transisi Efektif -> P82
  'l6-q11': null,
  'l6-q12': 'L6-P83',
  'l6-q13': null,
  'l6-q14': 'L6-P84',
  'l6-q15': 'PROJECT:6',

  // Level 7
  'l7-q1': 'L7-P85',
  'l7-q2': 'L7-P86',
  'l7-q3': 'L7-P87',
  'l7-q4': 'L7-P88',
  'l7-q5': 'L7-P89',
  'l7-q6': 'L7-P90',
  'l7-q7': 'L7-P91',
  'l7-q8': 'L7-P92',
  'l7-q9': 'L7-P93',
  'l7-q10': 'L7-P94',
  'l7-q11': 'L7-P94',
  'l7-q12': null,
  'l7-q13': 'L7-P95',
  'l7-q14': 'L7-P96',
  'l7-q15': 'PROJECT:7',

  // Level 8
  'l8-q1': 'L8-P97',
  'l8-q2': 'L8-P98',
  'l8-q3': 'L8-P99',
  'l8-q4': 'L8-P100',
  'l8-q5': 'L8-P101',
  'l8-q6': 'L8-P102',
  'l8-q7': 'L8-P103',
  'l8-q8': 'L8-P104',
  'l8-q9': 'L8-P105',
  'l8-q10': 'L8-P106',
  'l8-q11': 'L8-P107',
  'l8-q12': 'L8-P108',
  'l8-q13': 'L8-P109',
  'l8-q14': null, // combines P110 & P111
  'l8-q15': 'PROJECT:8',

  // Level 9
  'l9-q1': 'L9-P113',
  'l9-q2': 'L9-P113',
  'l9-q3': 'L9-P114',
  'l9-q4': 'L9-P115',
  'l9-q5': 'L9-P116',
  'l9-q6': null, // combines P117-P118
  'l9-q7': null, // combines P119-P120
  'l9-q8': null, // combines P121-P122
  'l9-q9': 'L9-P123',
  'l9-q10': 'L9-P124',
  'l9-q11': 'L9-P125',
  'l9-q12': 'L9-P125',
  'l9-q13': 'L9-P126',
  'l9-q14': 'L9-P127',
  'l9-q15': 'PROJECT:9',

  // Level 10
  'l10-q1': 'L10-P129',
  'l10-q2': 'L10-P130',
  'l10-q3': 'L10-P131',
  'l10-q4': 'L10-P132',
  'l10-q5': 'L10-P133',
  'l10-q6': 'L10-P134',
  'l10-q7': null, // combines P135-P136
  'l10-q8': 'L10-P137',
  'l10-q9': 'L10-P137',
  'l10-q10': 'L10-P138',
  'l10-q11': 'L10-P139',
  'l10-q12': 'L10-P140',
  'l10-q13': null, // combines P141-P142
  'l10-q14': null, // combines P143-P144
  'l10-q15': 'PROJECT:10',
};

export function resolveQuestionCompetencyTarget(
  questionId: string,
  bankVersion: string | undefined
): VerifiedQuestionCompetencyTarget | null {
  if (bankVersion !== CURRENT_QUIZ_BANK_VERSION) {
    return null;
  }
  const ref = VERIFIED_CODE_BY_QUESTION_ID_V2[questionId];
  if (!ref) return null;

  if (ref.startsWith('PROJECT:')) {
    const lvl = Number(ref.slice('PROJECT:'.length));
    const proj = ALL_EFFECTIVE_TASKS.find(
      (t) => t.level === lvl && t.kind === 'project'
    );
    if (!proj) return null;
    return {
      level: proj.level,
      taskKey: proj.taskKey,
      code: proj.code,
      competencyId: proj.competencyId,
      kind: 'project',
    };
  }

  const task = EFFECTIVE_TASK_BY_CODE[ref];
  if (!task) return null;
  return {
    level: task.level,
    taskKey: task.taskKey,
    code: task.code,
    competencyId: task.competencyId,
    kind: task.kind,
  };
}
