import { PASSING_SCORE_THRESHOLD } from './mockData';
import {
  AccelerateStudentProgress,
  AccelerateTierNumber,
  CurriculumLevel,
  LearningTrack,
  StudentRecord,
} from '../types/lms';
import { computeSequentialAccelerateState } from '../utils/accelerateLogic';

export interface AccelerateCriterionItem {
  id: string;
  title: string;
  detail: string;
}

export interface AccelerateTierDefinition {
  tier: AccelerateTierNumber;
  code: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  workspaceTools: string[];
  primaryAppUrl: string;
  primaryAppLabel: string;
  workbookDownloadUrl?: string;
  workbookDownloadLabel?: string;
  targetWpm: number;
  certificateTitle: string;
  certificateSubtitle: string;
  examGoal: string;
  criteria: AccelerateCriterionItem[];
}

export const ACCELERATE_TIER_COUNT = 4;

export const ACCELERATE_TIERS: AccelerateTierDefinition[] = [
  {
    tier: 1,
    code: 'TIER-1',
    title: 'Office & Google Docs Administration',
    shortTitle: 'Docs & Admin',
    subtitle:
      'Drive File Architecture, Official Letters, ATS Career CV/Resume & Print-Ready PDF.',
    workspaceTools: ['Google Drive', 'Google Docs'],
    primaryAppUrl: 'https://docs.google.com/document/',
    primaryAppLabel: 'Open Google Docs',
    targetWpm: 30,
    certificateTitle: 'Certified Workspace & Docs Admin',
    certificateSubtitle: 'Career & Campus Tier 1 · Google Docs & Drive',
    examGoal:
      'Submit a verified Google Docs link containing a 1-page ATS Career CV/Resume and an official letter with header banner, structured table, and E-Sign ready for PDF print.',
    criteria: [
      {
        id: 't1-drive',
        title: 'Google Drive Career Folder Structure',
        detail:
          'Organize ISO-named folders (CV, Letters, Certificates, Portfolio) with clean Viewer/Editor permission discipline.',
      },
      {
        id: 't1-cv',
        title: 'ATS-Ready Career / Scholarship CV',
        detail:
          'Build a crisp 1–2 page CV in Google Docs with clear headings, scannable metrics, and zero layout overflow.',
      },
      {
        id: 't1-letter',
        title: 'Official Letter with Header, Table & E-Sign',
        detail:
          'Draft a complete formal letter (Application / Internship / Admin) including letterhead, bordered table, and signature block.',
      },
      {
        id: 't1-pdf',
        title: 'A4 Print & PDF Export Verification',
        detail:
          'Verify margins, page breaks, and exported PDF readability without clipped tables or awkward splits.',
      },
    ],
  },
  {
    tier: 2,
    code: 'TIER-2',
    title: 'Google Sheets & Business Data Analytics',
    shortTitle: 'Sheets & Data',
    subtitle:
      'Toko Karya Case Study: Data Cleaning, VLOOKUP/XLOOKUP, SUMIFS, Inventory, Pivot & Dashboard.',
    workspaceTools: ['Google Sheets', 'Google Drive'],
    primaryAppUrl: 'https://docs.google.com/spreadsheets/',
    primaryAppLabel: 'Open Google Sheets',
    workbookDownloadUrl: '/downloads/IDS-Lab-Mahir-Spreadsheet-6-Bulan.xlsx',
    workbookDownloadLabel: 'Download Toko Karya Workbook (.xlsx)',
    targetWpm: 32,
    certificateTitle: 'Certified Business Spreadsheet Analyst',
    certificateSubtitle: 'Career & Campus Tier 2 · Google Sheets & Analytics',
    examGoal:
      'Unggah workbook Toko Karya ke Google Drive lalu buka di Google Sheets. Selesaikan latihan inti pada Kontak, Penjualan, Stok, Rekap, Pivot, Dasbor (cetak 1 halaman), dan 24 tantangan rumus di tab Uji (ISFORMULA = "Ya ✓"). Wajib kirim tautan Google Sheets agar Mentor dapat memeriksa rumus secara langsung (aplikasi web tidak membaca isi spreadsheet otomatis; screenshot hanya bukti pendukung).',
    criteria: [
      {
        id: 't2-clean',
        title: 'Data Cleaning & Text Functions (Kontak)',
        detail:
          'Apply CLEAN, TRIM, PROPER, LEFT/RIGHT/FIND, COUNTIF duplicates audit, and zero hardcoded cleaning edits.',
      },
      {
        id: 't2-lookup',
        title: 'Sales, COGS & Lookup Formulas (Penjualan)',
        detail:
          'Complete VLOOKUP, XLOOKUP/INDEX-MATCH, IFERROR, discount & cancellation logic across 180 transaction rows.',
      },
      {
        id: 't2-stok',
        title: 'Stock Reorder & Branch Summary (Stok & Rekap)',
        detail:
          'Compute SUMIFS, COUNTIFS, gross margin %, under-target flags, and automated restock budget with zero control discrepancy.',
      },
      {
        id: 't2-pivot',
        title: 'Pivot Table, Dynamic Dashboard & 24 Uji Checks',
        detail:
          'Build branch Pivot + 2 executive charts on Dasbor (landscape 1-page print) and pass all 24 automated formula checks in Uji.',
      },
    ],
  },
  {
    tier: 3,
    code: 'TIER-3',
    title: 'AI Collaboration & Presentation Pitch',
    shortTitle: 'AI & Slides',
    subtitle:
      'Structured RCTF Prompting, Anti-Hallucination Fact-Check Brief & 5-Minute Google Slides Pitch.',
    workspaceTools: ['Google Slides', 'Google Docs', 'Gemini / AI'],
    primaryAppUrl: 'https://docs.google.com/presentation/',
    primaryAppLabel: 'Open Google Slides',
    targetWpm: 34,
    certificateTitle: 'Certified AI & Presentation Specialist',
    certificateSubtitle: 'Career & Campus Tier 3 · Critical AI & Slides',
    examGoal:
      'Submit both your fact-checked Executive Brief in Google Docs and a clean 6–8 slide C-R-A-P Presentation Deck in Google Slides prepared for a 5-minute campus/work pitch.',
    criteria: [
      {
        id: 't3-prompt',
        title: 'RCTF Prompt Engineering Log',
        detail:
          'Document structured Role-Context-Task-Format prompts for business memo drafting or university/scholarship research.',
      },
      {
        id: 't3-factcheck',
        title: 'Anti-Hallucination Data Verification Table',
        detail:
          'Cross-check every AI numeric claim against your verified Toko Karya / source numbers in a Google Docs verification log.',
      },
      {
        id: 't3-slides',
        title: '6–8 Slide Executive Pitch Deck (C-R-A-P)',
        detail:
          'Design consistent typography, visual hierarchy, and data charts in Google Slides with clean, non-crowded slides.',
      },
      {
        id: 't3-memo',
        title: '1-Page Manager Decision Memo (Google Docs)',
        detail:
          'Deliver concise findings, 2 actionable recommendations, and 1 quantified risk grounded in real spreadsheet figures.',
      },
    ],
  },
  {
    tier: 4,
    code: 'TIER-4',
    title: 'Workflow Automation & Career Capstone',
    shortTitle: 'Capstone & Auto',
    subtitle:
      'Forms → Sheets → PDF/Gmail Automation, Vibe Coding Web Portfolio & Final Readiness Test.',
    workspaceTools: ['Google Forms', 'Google Sheets', 'Gmail / Apps Script'],
    primaryAppUrl: 'https://docs.google.com/forms/',
    primaryAppLabel: 'Open Google Forms',
    targetWpm: 35,
    certificateTitle: 'IDS Career & University Ready Graduate',
    certificateSubtitle: 'Career & Campus Tier 4 · Automation & Capstone',
    examGoal:
      'Demonstrate an end-to-end Google Workspace automation (Forms → Sheets → Docs/Email) plus a functional Vibe Coding career/campus web portfolio and achieve ≥ 35 WPM.',
    criteria: [
      {
        id: 't4-forms',
        title: 'Google Forms → Sheets Live Data Pipeline',
        detail:
          'Build a structured intake form connected cleanly to a normalized Google Sheets response ledger.',
      },
      {
        id: 't4-auto',
        title: 'Trigger → Action Workflow Automation',
        detail:
          'Implement automated PDF/document generation or personalized Gmail confirmation triggered from spreadsheet data.',
      },
      {
        id: 't4-web',
        title: 'Career / Campus Web Portfolio (Vibe Coding)',
        detail:
          'Build and test a responsive personal portfolio or business web mini-app showcasing Tier 1–3 deliverables.',
      },
      {
        id: 't4-demo',
        title: '35 WPM Typing & Live Demo Defense',
        detail:
          'Pass final Mentor Q&A walkthrough, explain formula fixes live, and meet the 35 WPM workplace typing benchmark.',
      },
    ],
  },
];

export const GOOGLE_WORKSPACE_HUB_TOOLS = [
  {
    id: 'docs',
    name: 'Google Docs',
    role: 'ATS CV, Formal Letters & Manager Memo',
    url: 'https://docs.google.com/document/',
    accent: 'text-sky-600 dark:text-sky-400',
    border: 'border-sky-200/80 dark:border-sky-500/25',
    bg: 'bg-sky-50/70 dark:bg-sky-950/25',
  },
  {
    id: 'sheets',
    name: 'Google Sheets',
    role: 'Toko Karya Workbook, Formulas & Dashboard',
    url: 'https://docs.google.com/spreadsheets/',
    accent: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-200/80 dark:border-emerald-500/25',
    bg: 'bg-emerald-50/70 dark:bg-emerald-950/25',
  },
  {
    id: 'slides',
    name: 'Google Slides',
    role: '5-Min Executive & Campus Pitch Deck',
    url: 'https://docs.google.com/presentation/',
    accent: 'text-amber-600 dark:text-[#E5B94C]',
    border: 'border-amber-200/80 dark:border-[#E5B94C]/30',
    bg: 'bg-amber-50/70 dark:bg-[#E5B94C]/10',
  },
  {
    id: 'drive-forms',
    name: 'Drive & Forms',
    role: 'Portfolio Archive & Automated Pipelines',
    url: 'https://drive.google.com/',
    accent: 'text-indigo-600 dark:text-indigo-300',
    border: 'border-indigo-200/80 dark:border-indigo-500/25',
    bg: 'bg-indigo-50/70 dark:bg-indigo-950/25',
  },
] as const;

export function getAccelerateTierMeta(
  tier: AccelerateTierNumber | number
): AccelerateTierDefinition {
  return (
    ACCELERATE_TIERS.find((item) => item.tier === tier) ?? ACCELERATE_TIERS[0]
  );
}

export function resolveStudentLearningTrack(
  student: Pick<StudentRecord, 'learningTrack' | 'learningMode'> | null | undefined
): LearningTrack {
  if (student?.learningTrack === 'accelerate-vip') return 'accelerate-vip';
  if (student?.learningTrack === 'accelerate') return 'accelerate';
  if (student?.learningTrack === 'regular') return 'regular';
  if (student?.learningMode === 'vip') return 'accelerate-vip';
  return 'regular';
}

export function normalizeAccelerateProgress(
  student: Pick<StudentRecord, 'accelerateProgress'> | null | undefined
): AccelerateStudentProgress {
  const raw = student?.accelerateProgress;
  const tiers = raw?.tiers ?? {};
  const provisional: AccelerateStudentProgress = {
    activeTier: 1,
    graduated: false,
    graduatedAt: raw?.graduatedAt,
    updatedAt: raw?.updatedAt,
    tiers,
  };
  const seq = computeSequentialAccelerateState(provisional);
  return {
    activeTier: seq.effectiveActiveTier,
    graduated: seq.isGraduated,
    graduatedAt: seq.isGraduated ? raw?.graduatedAt : undefined,
    updatedAt: raw?.updatedAt,
    tiers,
  };
}

export interface AccelerateSummaryStats {
  activeTier: AccelerateTierNumber;
  passedCount: number;
  submittedCount: number;
  needsRevisionCount: number;
  earnedCertificates: AccelerateTierNumber[];
  averageScorePct: number;
  isGraduated: boolean;
}

export function computeAccelerateSummary(
  student: Pick<StudentRecord, 'accelerateProgress'> | null | undefined
): AccelerateSummaryStats {
  const progress = normalizeAccelerateProgress(student);
  const seq = computeSequentialAccelerateState(progress);
  let submittedCount = 0;
  let needsRevisionCount = 0;
  let scoreSum = 0;
  let scoreCount = 0;

  for (const def of ACCELERATE_TIERS) {
    const sub = progress.tiers[def.tier];
    if (!sub) continue;
    if (sub.status === 'submitted' || sub.revisionStatus === 'submitted') {
      submittedCount += 1;
    }
    if (sub.status === 'needs_revision') {
      needsRevisionCount += 1;
    }
    if (typeof sub.score === 'number' && !Number.isNaN(sub.score)) {
      scoreSum += sub.score;
      scoreCount += 1;
    }
  }

  return {
    activeTier: seq.effectiveActiveTier,
    passedCount: seq.passedTiers.length,
    submittedCount,
    needsRevisionCount,
    earnedCertificates: seq.passedTiers,
    averageScorePct: scoreCount > 0 ? Math.round(scoreSum / scoreCount) : 0,
    isGraduated: seq.isGraduated,
  };
}

/**
 * Converts an Accelerate Tier definition into a CurriculumLevel shape so
 * existing certificate canvas generator (`renderCertificateCanvas`) can render
 * crisp, official certificates for Tiers 1..4 without duplicating canvas logic.
 */
export function accelerateTierToCertificateLevelMeta(
  def: AccelerateTierDefinition
): CurriculumLevel {
  return {
    level: def.tier,
    id: `accelerate-tier-${def.tier}`,
    year: 1,
    semester: 1,
    semesterTag: `Accelerate Fast-Track · ${def.code}`,
    sessionCount: 4,
    title: def.title,
    summarySkill: def.subtitle,
    targetCheckpoint: `${def.examGoal} (Passing ≥ ${PASSING_SCORE_THRESHOLD}%)`,
    badgeTitle: def.certificateTitle,
    badgeSubtitle: def.certificateSubtitle,
    unlockedSkills: def.criteria.map((c) => c.title),
    toolName: def.workspaceTools.join(' · '),
    practiceSteps: def.criteria.map((c, idx) => `${def.code}-U${idx + 1}: ${c.title}`),
    practiceUrl: def.primaryAppUrl,
  };
}

export function isTierUnlockedForStudent(
  tier: AccelerateTierNumber,
  progress: AccelerateStudentProgress
): boolean {
  if (tier === 1) return true;
  const seq = computeSequentialAccelerateState(progress);
  return seq.passedTiers.includes((tier - 1) as AccelerateTierNumber);
}
