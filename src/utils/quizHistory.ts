import { CURRENT_QUIZ_BANK_VERSION } from '../data/quizData';
import {
  LevelQuizAttemptSnapshot,
  LevelQuizResult,
  QuizQuestion,
} from '../types/lms';

const DEFAULT_ORDER = [0, 1, 2, 3];
const LEGACY_VERSION_KEY = 'legacy-v1';

export interface ResolvedQuizHistory {
  isLegacyOfficialOnly: boolean;
  hasCrossVersionPractice: boolean;
  officialScore: number;
  officialCorrectCount: number | null;
  officialTotalQuestions: number;
  wrongQuestionIndices: number[];
  restoredOptionOrders: number[][];
  hasExactSavedOrderForQuestion: boolean[];
  resolvedAnswers: (number | undefined)[];
  activeAttemptScore: number;
  activeAttemptCorrectCount: number;
}

function toAttemptSnapshot(r: {
  correctCount: number;
  totalQuestions: number;
  score: number;
  completedAt: string;
  bankVersion?: string;
  questionIds?: string[];
  answers?: number[];
  selectedByQuestionId?: Record<string, number>;
  optionOrderByQuestionId?: Record<string, number[]>;
}): LevelQuizAttemptSnapshot {
  const snap: LevelQuizAttemptSnapshot = {
    correctCount: r.correctCount,
    totalQuestions: r.totalQuestions,
    score: r.score,
    completedAt: r.completedAt,
    bankVersion: r.bankVersion,
  };
  if (r.questionIds) snap.questionIds = r.questionIds;
  if (r.answers) snap.answers = r.answers;
  if (r.selectedByQuestionId) snap.selectedByQuestionId = r.selectedByQuestionId;
  if (r.optionOrderByQuestionId)
    snap.optionOrderByQuestionId = r.optionOrderByQuestionId;
  return snap;
}

function isConsistentAttempt(
  score: number | undefined,
  correctCount: number | undefined,
  totalQuestions: number | undefined
): boolean {
  if (
    typeof score !== 'number' ||
    typeof correctCount !== 'number' ||
    typeof totalQuestions !== 'number' ||
    totalQuestions <= 0 ||
    correctCount < 0 ||
    correctCount > totalQuestions
  ) {
    return false;
  }
  return Math.round((correctCount / totalQuestions) * 100) === score;
}

/**
 * Finds the best mathematically consistent historical snapshot for `officialScore`.
 * Returns `verifiedCorrectCount: null` when records are inconsistent and no verifiable
 * candidate matches `officialScore` (never guesses `correctCount` from `score`).
 */
export function resolveVerifiedOfficialCounts(savedResult: LevelQuizResult): {
  officialScore: number;
  officialCorrectCount: number | null;
  officialTotalQuestions: number;
  officialCompletedAt: string;
} {
  const officialScore = savedResult.officialScore ?? savedResult.score;
  const candidates: Array<{
    score: number;
    correctCount: number;
    totalQuestions: number;
    completedAt: string;
    priority: number;
  }> = [];

  if (
    typeof savedResult.officialCorrectCount === 'number' &&
    isConsistentAttempt(
      officialScore,
      savedResult.officialCorrectCount,
      savedResult.officialTotalQuestions ?? savedResult.totalQuestions
    )
  ) {
    candidates.push({
      score: officialScore,
      correctCount: savedResult.officialCorrectCount,
      totalQuestions:
        savedResult.officialTotalQuestions ?? savedResult.totalQuestions,
      completedAt: savedResult.officialCompletedAt ?? savedResult.completedAt,
      priority: 5,
    });
  }

  if (savedResult.bestByVersion) {
    for (const [verKey, snap] of Object.entries(savedResult.bestByVersion)) {
      if (isConsistentAttempt(snap.score, snap.correctCount, snap.totalQuestions)) {
        candidates.push({
          score: snap.score,
          correctCount: snap.correctCount,
          totalQuestions: snap.totalQuestions,
          completedAt: snap.completedAt,
          priority: verKey === CURRENT_QUIZ_BANK_VERSION ? 4 : 3,
        });
      }
    }
  }

  if (
    savedResult.legacyOfficialRecord &&
    isConsistentAttempt(
      savedResult.legacyOfficialRecord.score,
      savedResult.legacyOfficialRecord.correctCount,
      savedResult.legacyOfficialRecord.totalQuestions
    )
  ) {
    candidates.push({
      score: savedResult.legacyOfficialRecord.score,
      correctCount: savedResult.legacyOfficialRecord.correctCount,
      totalQuestions: savedResult.legacyOfficialRecord.totalQuestions,
      completedAt: savedResult.legacyOfficialRecord.completedAt,
      priority: 2,
    });
  }

  if (
    savedResult.latestAttempt &&
    isConsistentAttempt(
      savedResult.latestAttempt.score,
      savedResult.latestAttempt.correctCount,
      savedResult.latestAttempt.totalQuestions
    )
  ) {
    candidates.push({
      score: savedResult.latestAttempt.score,
      correctCount: savedResult.latestAttempt.correctCount,
      totalQuestions: savedResult.latestAttempt.totalQuestions,
      completedAt: savedResult.latestAttempt.completedAt,
      priority: 2,
    });
  }

  if (
    isConsistentAttempt(
      savedResult.score,
      savedResult.correctCount,
      savedResult.totalQuestions
    )
  ) {
    candidates.push({
      score: savedResult.score,
      correctCount: savedResult.correctCount,
      totalQuestions: savedResult.totalQuestions,
      completedAt: savedResult.completedAt,
      priority: 1,
    });
  }

  const matching = candidates
    .filter((c) => c.score === officialScore)
    .sort((a, b) => b.priority - a.priority);

  if (matching.length > 0) {
    const win = matching[0];
    return {
      officialScore,
      officialCorrectCount: win.correctCount,
      officialTotalQuestions: win.totalQuestions,
      officialCompletedAt: win.completedAt,
    };
  }

  // Inconsistent stored record without verifiable match -> preserve score, return null count
  return {
    officialScore,
    officialCorrectCount: null,
    officialTotalQuestions:
      savedResult.officialTotalQuestions ?? savedResult.totalQuestions,
    officialCompletedAt:
      savedResult.officialCompletedAt ?? savedResult.completedAt,
  };
}

/**
 * Merges a newly completed quiz attempt into an existing saved record.
 * Guarantees that official `score`, `officialCorrectCount`, `officialTotalQuestions`,
 * and `officialCompletedAt` ALWAYS originate from the SAME winning attempt.
 */
export function mergeQuizAttempt(
  prevQuiz: LevelQuizResult | undefined,
  newAttempt: LevelQuizResult
): LevelQuizResult {
  const attemptVersionKey = newAttempt.bankVersion ?? LEGACY_VERSION_KEY;
  const newSnap = toAttemptSnapshot(newAttempt);

  if (!prevQuiz) {
    return {
      ...newAttempt,
      officialScore: newAttempt.score,
      officialCorrectCount: newAttempt.correctCount,
      officialTotalQuestions: newAttempt.totalQuestions,
      officialCompletedAt: newAttempt.completedAt,
      isCrossVersionRetake: false,
      bestByVersion: {
        [attemptVersionKey]: newSnap,
      },
      latestAttempt: newSnap,
    };
  }

  const prevVerified = resolveVerifiedOfficialCounts(prevQuiz);
  const prevOfficialScore = prevVerified.officialScore;
  const prevBonus = prevQuiz.bonusPointsAwarded ?? 0;

  const newWinsOfficial = newAttempt.score >= prevOfficialScore;
  const officialScore = newWinsOfficial ? newAttempt.score : prevOfficialScore;
  const officialCorrectCount = newWinsOfficial
    ? newAttempt.correctCount
    : prevVerified.officialCorrectCount;
  const officialTotalQuestions = newWinsOfficial
    ? newAttempt.totalQuestions
    : prevVerified.officialTotalQuestions;
  const officialCompletedAt = newWinsOfficial
    ? newAttempt.completedAt
    : prevVerified.officialCompletedAt;

  const bonusPointsAwarded = Math.max(prevBonus, newAttempt.bonusPointsAwarded);

  const prevVersionKey = prevQuiz.bankVersion ?? LEGACY_VERSION_KEY;
  const isCrossVersionFromLegacy =
    newAttempt.level >= 4 &&
    (Boolean(prevQuiz.legacyOfficialRecord) ||
      (!prevQuiz.bankVersion && Boolean(newAttempt.bankVersion)));

  const nextBestByVersion: Record<string, LevelQuizAttemptSnapshot> = {
    ...(prevQuiz.bestByVersion ?? {}),
  };
  if (
    !nextBestByVersion[prevVersionKey] &&
    isConsistentAttempt(
      prevQuiz.score,
      prevQuiz.correctCount,
      prevQuiz.totalQuestions
    )
  ) {
    nextBestByVersion[prevVersionKey] = toAttemptSnapshot(prevQuiz);
  }
  const existingForTargetVer = nextBestByVersion[attemptVersionKey];
  if (!existingForTargetVer || newAttempt.score >= existingForTargetVer.score) {
    nextBestByVersion[attemptVersionKey] = newSnap;
  }

  const legacyOfficialRecord =
    prevQuiz.legacyOfficialRecord ??
    (!prevQuiz.bankVersion &&
    newAttempt.level >= 4 &&
    newAttempt.bankVersion &&
    isConsistentAttempt(
      prevOfficialScore,
      prevQuiz.correctCount,
      prevQuiz.totalQuestions
    )
      ? {
          correctCount: prevQuiz.correctCount,
          totalQuestions: prevQuiz.totalQuestions,
          score: prevOfficialScore,
          bonusPointsAwarded: prevBonus,
          completedAt: prevQuiz.completedAt,
        }
      : undefined);

  const bestCurrentVersion = nextBestByVersion[attemptVersionKey] ?? newSnap;

  return {
    level: newAttempt.level,
    correctCount: officialCorrectCount ?? newAttempt.correctCount,
    totalQuestions: officialTotalQuestions,
    score: officialScore,
    officialScore,
    ...(officialCorrectCount !== null ? { officialCorrectCount } : {}),
    officialTotalQuestions,
    officialCompletedAt,
    bonusPointsAwarded,
    bankVersion: newAttempt.bankVersion,
    completedAt: officialCompletedAt,
    answers: bestCurrentVersion.answers ?? newAttempt.answers,
    questionIds: bestCurrentVersion.questionIds ?? newAttempt.questionIds,
    selectedByQuestionId:
      bestCurrentVersion.selectedByQuestionId ??
      newAttempt.selectedByQuestionId,
    optionOrderByQuestionId:
      bestCurrentVersion.optionOrderByQuestionId ??
      newAttempt.optionOrderByQuestionId,
    isCrossVersionRetake: isCrossVersionFromLegacy,
    ...(legacyOfficialRecord ? { legacyOfficialRecord } : {}),
    bestByVersion: nextBestByVersion,
    latestAttempt: newSnap,
  };
}

/**
 * Resolves saved quiz state for display, review & wrong-only remedial.
 * Recovers verifiable counts cleanly from `bestByVersion` or returns `null` if inconsistent.
 */
export function resolveQuizHistory(
  level: number,
  questions: QuizQuestion[],
  savedResult?: LevelQuizResult,
  viewMode: 'best' | 'latest' = 'best'
): ResolvedQuizHistory {
  if (!savedResult) {
    return {
      isLegacyOfficialOnly: false,
      hasCrossVersionPractice: false,
      officialScore: 0,
      officialCorrectCount: 0,
      officialTotalQuestions: questions.length,
      wrongQuestionIndices: [],
      restoredOptionOrders: questions.map(() => [...DEFAULT_ORDER]),
      hasExactSavedOrderForQuestion: questions.map(() => false),
      resolvedAnswers: questions.map(() => undefined),
      activeAttemptScore: 0,
      activeAttemptCorrectCount: 0,
    };
  }

  const verifiedOfficial = resolveVerifiedOfficialCounts(savedResult);
  const isLegacyOfficialOnly =
    level >= 4 && savedResult.bankVersion !== CURRENT_QUIZ_BANK_VERSION;

  if (isLegacyOfficialOnly) {
    return {
      isLegacyOfficialOnly: true,
      hasCrossVersionPractice: false,
      officialScore: verifiedOfficial.officialScore,
      officialCorrectCount: verifiedOfficial.officialCorrectCount,
      officialTotalQuestions: verifiedOfficial.officialTotalQuestions,
      wrongQuestionIndices: [],
      restoredOptionOrders: questions.map(() => [...DEFAULT_ORDER]),
      hasExactSavedOrderForQuestion: questions.map(() => false),
      resolvedAnswers: questions.map(() => undefined),
      activeAttemptScore: verifiedOfficial.officialScore,
      activeAttemptCorrectCount: verifiedOfficial.officialCorrectCount ?? 0,
    };
  }

  const latest = savedResult.latestAttempt;
  const bestCurrent = savedResult.bestByVersion?.[CURRENT_QUIZ_BANK_VERSION];
  const chosenSource: LevelQuizAttemptSnapshot =
    viewMode === 'latest' &&
    latest &&
    (level < 4 || latest.bankVersion === CURRENT_QUIZ_BANK_VERSION)
      ? latest
      : bestCurrent ?? toAttemptSnapshot(savedResult);

  const restoredOptionOrders: number[][] = [];
  const hasExactSavedOrderForQuestion: boolean[] = [];
  const resolvedAnswers: (number | undefined)[] = [];
  const wrongQuestionIndices: number[] = [];

  questions.forEach((q, idx) => {
    const savedOrder = chosenSource.optionOrderByQuestionId?.[q.id];
    const hasValidOrder =
      Array.isArray(savedOrder) &&
      savedOrder.length === 4 &&
      [0, 1, 2, 3].every((n) => savedOrder.includes(n));

    restoredOptionOrders.push(hasValidOrder ? [...savedOrder] : [...DEFAULT_ORDER]);
    hasExactSavedOrderForQuestion.push(hasValidOrder);

    const byId = chosenSource.selectedByQuestionId?.[q.id];
    const chosen =
      typeof byId === 'number' ? byId : chosenSource.answers?.[idx];
    resolvedAnswers.push(chosen);

    if (chosen !== q.correctIndex) {
      wrongQuestionIndices.push(idx);
    }
  });

  return {
    isLegacyOfficialOnly: false,
    hasCrossVersionPractice: Boolean(
      savedResult.isCrossVersionRetake || savedResult.legacyOfficialRecord
    ),
    officialScore: verifiedOfficial.officialScore,
    officialCorrectCount: verifiedOfficial.officialCorrectCount,
    officialTotalQuestions: verifiedOfficial.officialTotalQuestions,
    wrongQuestionIndices,
    restoredOptionOrders,
    hasExactSavedOrderForQuestion,
    resolvedAnswers,
    activeAttemptScore: chosenSource.score,
    activeAttemptCorrectCount: chosenSource.correctCount,
  };
}
