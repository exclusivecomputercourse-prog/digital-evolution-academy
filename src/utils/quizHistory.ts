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
  officialCorrectCount: number;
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

  const prevOfficialScore = prevQuiz.officialScore ?? prevQuiz.score;
  const prevOfficialCorrect = prevQuiz.officialCorrectCount ?? prevQuiz.correctCount;
  const prevOfficialTotal = prevQuiz.officialTotalQuestions ?? prevQuiz.totalQuestions;
  const prevOfficialCompletedAt = prevQuiz.officialCompletedAt ?? prevQuiz.completedAt;
  const prevBonus = prevQuiz.bonusPointsAwarded ?? 0;

  // Pick ONE coherent official winner across previous official vs new attempt
  const newWinsOfficial = newAttempt.score >= prevOfficialScore;
  const officialScore = newWinsOfficial ? newAttempt.score : prevOfficialScore;
  const officialCorrectCount = newWinsOfficial
    ? newAttempt.correctCount
    : prevOfficialCorrect;
  const officialTotalQuestions = newWinsOfficial
    ? newAttempt.totalQuestions
    : prevOfficialTotal;
  const officialCompletedAt = newWinsOfficial
    ? newAttempt.completedAt
    : prevOfficialCompletedAt;

  const bonusPointsAwarded = Math.max(prevBonus, newAttempt.bonusPointsAwarded);

  const prevVersionKey = prevQuiz.bankVersion ?? LEGACY_VERSION_KEY;
  const isCrossVersionFromLegacy =
    newAttempt.level >= 4 &&
    (Boolean(prevQuiz.legacyOfficialRecord) ||
      (!prevQuiz.bankVersion && Boolean(newAttempt.bankVersion)));

  const nextBestByVersion: Record<string, LevelQuizAttemptSnapshot> = {
    ...(prevQuiz.bestByVersion ?? {}),
  };
  if (!nextBestByVersion[prevVersionKey] && prevQuiz.score >= 0) {
    nextBestByVersion[prevVersionKey] = toAttemptSnapshot(prevQuiz);
  }
  const existingForTargetVer = nextBestByVersion[attemptVersionKey];
  if (!existingForTargetVer || newAttempt.score >= existingForTargetVer.score) {
    nextBestByVersion[attemptVersionKey] = newSnap;
  }

  const legacyOfficialRecord =
    prevQuiz.legacyOfficialRecord ??
    (!prevQuiz.bankVersion && newAttempt.level >= 4 && newAttempt.bankVersion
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
    correctCount: officialCorrectCount,
    totalQuestions: officialTotalQuestions,
    score: officialScore,
    officialScore,
    officialCorrectCount,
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
 * Never compares legacy pre-v2 answer indices against v2 questions.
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

  const officialScore = savedResult.officialScore ?? savedResult.score;
  const officialCorrectCount =
    savedResult.officialCorrectCount ?? savedResult.correctCount;
  const officialTotalQuestions =
    savedResult.officialTotalQuestions ?? savedResult.totalQuestions;

  const isLegacyOfficialOnly =
    level >= 4 && savedResult.bankVersion !== CURRENT_QUIZ_BANK_VERSION;

  if (isLegacyOfficialOnly) {
    return {
      isLegacyOfficialOnly: true,
      hasCrossVersionPractice: false,
      officialScore,
      officialCorrectCount,
      officialTotalQuestions,
      wrongQuestionIndices: [],
      restoredOptionOrders: questions.map(() => [...DEFAULT_ORDER]),
      hasExactSavedOrderForQuestion: questions.map(() => false),
      resolvedAnswers: questions.map(() => undefined),
      activeAttemptScore: officialScore,
      activeAttemptCorrectCount: officialCorrectCount,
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
    officialScore,
    officialCorrectCount,
    officialTotalQuestions,
    wrongQuestionIndices,
    restoredOptionOrders,
    hasExactSavedOrderForQuestion,
    resolvedAnswers,
    activeAttemptScore: chosenSource.score,
    activeAttemptCorrectCount: chosenSource.correctCount,
  };
}
