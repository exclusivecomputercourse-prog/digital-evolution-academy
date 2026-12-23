import { CURRICULUM_LEVELS } from '../../data/mockData';
import { LEVEL_QUIZZES } from '../../data/quizData';
import { StudentRecord, StudentTaskSubmission } from '../../types/lms';
import { resolveQuizHistory, resolveVerifiedOfficialCounts } from '../../utils/quizHistory';
import { normalizeTaskStatus } from '../../utils/taskStatus';
import {
  ALL_EFFECTIVE_TASKS,
  EFFECTIVE_TASK_BY_KEY,
  Evidence,
  EvidenceKind,
  EvidenceState,
  getCompetencyGroupsForLevel,
  getEffectiveTasksForLevel,
} from './competencyMap';

export interface PassportTaskRow {
  evidence: Evidence;
  taskKey: string;
  level: number;
  stepIndex: number;
  code?: string;
  title: string;
  kind: EvidenceKind;
  competencyId: string;
  state: EvidenceState;
  statusLabel: string;
  submittedAt?: string;
  openWorkUrl: string | null;
  proofFileUrl: string | null;
  hasLegacySubmissionDetail: boolean;
  verifiedWorkUrl: string | null;
  workLinkLabel: string;
}

export interface PassportCompetencySummary {
  competencyId: string;
  level: number;
  label: string;
  codeRangeLabel: string;
  verifiedPractices: number;
  totalPractices: number;
  submittedPractices: number;
  inProgressPractices: number;
  pendingPractices: number;
  coveragePct: number | null;
  coverageText: string;
  tasks: PassportTaskRow[];
}

export interface PassportQuizSummary {
  noQuizInProgram: boolean;
  hasQuizRecord: boolean;
  officialScore: number | null;
  officialCorrectCount: number | null;
  officialTotalQuestions: number | null;
  latestScore: number | null;
  latestCorrectCount: number | null;
  latestTotalQuestions: number | null;
  statusText: string;
}

export interface PassportLevelSummary {
  level: number;
  title: string;
  verifiedPractices: number;
  totalPractices: number;
  submittedPractices: number;
  inProgressPractices: number;
  pendingPractices: number;
  coveragePct: number | null;
  coverageText: string;
  projectRow: PassportTaskRow | null;
  projectStatusText: string;
  competencies: PassportCompetencySummary[];
  quiz: PassportQuizSummary;
}

export interface CompetencyPassportData {
  studentId: string | null;
  studentName: string;
  studentCode: string;
  activeLevel: number;
  graduated: boolean;
  evidences: Evidence[];
  levels: PassportLevelSummary[];
  totalVerifiedPractices: number;
  totalEffectivePractices: number;
  totalSubmittedPractices: number;
  totalVerifiedProjects: number;
  totalProjects: number;
  reviewRecords: PassportTaskRow[];
}

function mapStatusToEvidenceState(
  rawStatus?: string | null
): { state: EvidenceState; label: string } {
  const norm = normalizeTaskStatus(rawStatus);
  if (norm === 'lulus') {
    return { state: 'verified', label: 'Terverifikasi Mentor' };
  }
  if (norm === 'siap_dinilai') {
    return { state: 'submitted', label: 'Menunggu Penilaian Mentor' };
  }
  if (norm === 'sedang_dikerjakan') {
    return { state: 'in_progress', label: 'Sedang Dikerjakan' };
  }
  if (norm === 'pending_minggu_lalu') {
    return { state: 'pending', label: 'Tertunda Minggu Lalu' };
  }
  return { state: 'no_record', label: 'Belum Ada Rekaman' };
}

function isSafeHttpUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

function pickSeparatedWorkLinks(sub?: StudentTaskSubmission): {
  openWorkUrl: string | null;
  proofFileUrl: string | null;
  hasLegacySubmissionDetail: boolean;
} {
  if (!sub) {
    return {
      openWorkUrl: null,
      proofFileUrl: null,
      hasLegacySubmissionDetail: false,
    };
  }
  const openWorkUrl = isSafeHttpUrl(sub.workUrl);
  const proofFileUrl = isSafeHttpUrl(sub.driveFileUrl);
  const hasLegacySubmissionDetail = Boolean(
    !openWorkUrl &&
      !proofFileUrl &&
      (sub.answerText?.trim() || sub.captureDataUrl?.trim())
  );
  return { openWorkUrl, proofFileUrl, hasLegacySubmissionDetail };
}

function buildQuizSummary(
  level: number,
  student?: StudentRecord | null
): PassportQuizSummary {
  if (level === 3) {
    return {
      noQuizInProgram: true,
      hasQuizRecord: false,
      officialScore: null,
      officialCorrectCount: null,
      officialTotalQuestions: null,
      latestScore: null,
      latestCorrectCount: null,
      latestTotalQuestions: null,
      statusText: 'Tanpa kuis (Ujian Praktik Tahun Ke-1)',
    };
  }

  const savedQuiz = student?.quizResults?.[level];
  if (!savedQuiz) {
    return {
      noQuizInProgram: false,
      hasQuizRecord: false,
      officialScore: null,
      officialCorrectCount: null,
      officialTotalQuestions: null,
      latestScore: null,
      latestCorrectCount: null,
      latestTotalQuestions: null,
      statusText: 'Belum ada rekaman kuis',
    };
  }

  const verified = resolveVerifiedOfficialCounts(savedQuiz);
  const questions = LEVEL_QUIZZES[level] ?? [];
  const history = resolveQuizHistory(level, questions, savedQuiz, 'latest');

  const latest = savedQuiz.latestAttempt;
  const latestScore = latest ? latest.score : null;
  const latestCorrectCount = latest ? latest.correctCount : null;
  const latestTotalQuestions = latest ? latest.totalQuestions : null;

  const scorePart = `Resmi ${verified.officialScore}%`;
  const countPart =
    verified.officialCorrectCount !== null &&
    verified.officialTotalQuestions > 0
      ? ` (${verified.officialCorrectCount}/${verified.officialTotalQuestions})`
      : '';
  const latestPart =
    latestScore !== null && latestScore !== verified.officialScore
      ? ` · Terakhir ${latestScore}%`
      : '';

  return {
    noQuizInProgram: false,
    hasQuizRecord: true,
    officialScore: verified.officialScore,
    officialCorrectCount: verified.officialCorrectCount,
    officialTotalQuestions:
      verified.officialTotalQuestions > 0
        ? verified.officialTotalQuestions
        : history.officialTotalQuestions,
    latestScore,
    latestCorrectCount,
    latestTotalQuestions,
    statusText: `${scorePart}${countPart}${latestPart}`,
  };
}

/**
 * Pure read-only derivation of a student's L0-L10 Digital Competency Passport.
 * Never mutates StudentRecord, never performs cloud writes, and never assumes
 * unrecorded prior-level tasks are passed.
 */
export function buildCompetencyPassport(
  student: StudentRecord | null | undefined,
  fallbackName: string = 'Siswa IDS Lab'
): CompetencyPassportData {
  const submissions = student?.taskSubmissions ?? {};
  const evidences: Evidence[] = [];
  const levelSummaries: PassportLevelSummary[] = [];

  let totalVerifiedPractices = 0;
  let totalEffectivePractices = 0;
  let totalSubmittedPractices = 0;
  let totalVerifiedProjects = 0;
  let totalProjects = 0;

  for (const levelMeta of CURRICULUM_LEVELS) {
    const level = levelMeta.level;
    const effectiveTasks = getEffectiveTasksForLevel(level);
    const groups = getCompetencyGroupsForLevel(level);

    const rowsByCompetency = new Map<string, PassportTaskRow[]>();
    groups.forEach((g) => rowsByCompetency.set(g.id, []));

    let levelVerifiedPractices = 0;
    let levelTotalPractices = 0;
    let levelSubmittedPractices = 0;
    let levelInProgressPractices = 0;
    let levelPendingPractices = 0;
    let projectRow: PassportTaskRow | null = null;

    for (const entry of effectiveTasks) {
      const sub = submissions[entry.taskKey];
      const { state, label } = mapStatusToEvidenceState(sub?.status);
      const { openWorkUrl, proofFileUrl, hasLegacySubmissionDetail } =
        pickSeparatedWorkLinks(sub);
      const verifiedWorkUrl = openWorkUrl ?? proofFileUrl;

      const evidence: Evidence = {
        taskKey: entry.taskKey,
        level,
        code: entry.code,
        competencyId: entry.competencyId,
        kind: entry.kind,
        state,
      };
      evidences.push(evidence);

      const row: PassportTaskRow = {
        evidence,
        taskKey: entry.taskKey,
        level,
        stepIndex: entry.stepIndex,
        code: entry.code,
        title: entry.title,
        kind: entry.kind,
        competencyId: entry.competencyId,
        state,
        statusLabel: label,
        submittedAt: sub?.submittedAt,
        openWorkUrl,
        proofFileUrl,
        hasLegacySubmissionDetail,
        verifiedWorkUrl,
        workLinkLabel: openWorkUrl
          ? openWorkUrl
          : proofFileUrl
            ? proofFileUrl
            : hasLegacySubmissionDetail
              ? 'Lihat detail pengumpulan'
              : 'Belum ada tautan terverifikasi',
      };

      const bucket = rowsByCompetency.get(entry.competencyId) ?? [];
      bucket.push(row);
      rowsByCompetency.set(entry.competencyId, bucket);

      if (entry.kind === 'practice') {
        levelTotalPractices += 1;
        totalEffectivePractices += 1;
        if (state === 'verified') {
          levelVerifiedPractices += 1;
          totalVerifiedPractices += 1;
        } else if (state === 'submitted') {
          levelSubmittedPractices += 1;
          totalSubmittedPractices += 1;
        } else if (state === 'in_progress') {
          levelInProgressPractices += 1;
        } else if (state === 'pending') {
          levelPendingPractices += 1;
        }
      } else {
        totalProjects += 1;
        projectRow = row;
        if (state === 'verified') {
          totalVerifiedProjects += 1;
        }
      }
    }

    const competencies: PassportCompetencySummary[] = groups.map((g) => {
      const rows = rowsByCompetency.get(g.id) ?? [];
      const practiceRows = rows.filter((r) => r.kind === 'practice');
      const totalP = practiceRows.length;
      const verifiedP = practiceRows.filter((r) => r.state === 'verified').length;
      const submittedP = practiceRows.filter(
        (r) => r.state === 'submitted'
      ).length;
      const inProgressP = practiceRows.filter(
        (r) => r.state === 'in_progress'
      ).length;
      const pendingP = practiceRows.filter((r) => r.state === 'pending').length;
      const pct = totalP > 0 ? Math.round((verifiedP / totalP) * 100) : null;

      return {
        competencyId: g.id,
        level,
        label: g.label,
        codeRangeLabel: g.codeRangeLabel,
        verifiedPractices: verifiedP,
        totalPractices: totalP,
        submittedPractices: submittedP,
        inProgressPractices: inProgressP,
        pendingPractices: pendingP,
        coveragePct: pct,
        coverageText:
          totalP > 0
            ? `${verifiedP} dari ${totalP} praktik terverifikasi`
            : 'Belum ada data',
        tasks: rows,
      };
    });

    const levelPct =
      levelTotalPractices > 0
        ? Math.round((levelVerifiedPractices / levelTotalPractices) * 100)
        : null;

    levelSummaries.push({
      level,
      title: levelMeta.title,
      verifiedPractices: levelVerifiedPractices,
      totalPractices: levelTotalPractices,
      submittedPractices: levelSubmittedPractices,
      inProgressPractices: levelInProgressPractices,
      pendingPractices: levelPendingPractices,
      coveragePct: levelPct,
      coverageText:
        levelTotalPractices > 0
          ? `${levelVerifiedPractices} dari ${levelTotalPractices} praktik terverifikasi`
          : 'Belum ada data',
      projectRow,
      projectStatusText: projectRow ? projectRow.statusLabel : 'Tidak ada proyek',
      competencies,
      quiz: buildQuizSummary(level, student),
    });
  }

  // Unmatched legacy submission keys -> "Riwayat perlu ditinjau"
  const reviewRecords: PassportTaskRow[] = [];
  for (const [subKey, sub] of Object.entries(submissions)) {
    if (EFFECTIVE_TASK_BY_KEY[subKey]) continue;
    if (!sub) continue;
    const { openWorkUrl, proofFileUrl, hasLegacySubmissionDetail } =
      pickSeparatedWorkLinks(sub);
    const verifiedWorkUrl = openWorkUrl ?? proofFileUrl;
    const evidence: Evidence = {
      taskKey: subKey,
      level: sub.level,
      competencyId: `L${sub.level}-REVIEW`,
      kind: 'practice',
      state: 'review',
    };
    evidences.push(evidence);
    reviewRecords.push({
      evidence,
      taskKey: subKey,
      level: sub.level,
      stepIndex: sub.stepIndex,
      title: sub.taskText || subKey,
      kind: 'practice',
      competencyId: `L${sub.level}-REVIEW`,
      state: 'review',
      statusLabel: 'Riwayat perlu ditinjau',
      submittedAt: sub.submittedAt,
      openWorkUrl,
      proofFileUrl,
      hasLegacySubmissionDetail,
      verifiedWorkUrl,
      workLinkLabel: openWorkUrl
        ? openWorkUrl
        : proofFileUrl
          ? proofFileUrl
          : hasLegacySubmissionDetail
            ? 'Lihat detail pengumpulan'
            : 'Belum ada tautan terverifikasi',
    });
  }
  reviewRecords.sort((a, b) => a.level - b.level || a.stepIndex - b.stepIndex);

  // Ensure ALL_EFFECTIVE_TASKS stays referenced & tree-shake deterministic
  void ALL_EFFECTIVE_TASKS;

  return {
    studentId: student?.id ?? null,
    studentName: student?.name ?? fallbackName,
    studentCode: student?.studentCode ?? 'IDS-LAB',
    activeLevel: student?.level ?? 0,
    graduated: Boolean(student?.graduated),
    evidences,
    levels: levelSummaries,
    totalVerifiedPractices,
    totalEffectivePractices,
    totalSubmittedPractices,
    totalVerifiedProjects,
    totalProjects,
    reviewRecords,
  };
}
