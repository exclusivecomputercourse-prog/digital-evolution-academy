import { CURRENT_QUIZ_BANK_VERSION } from '../data/quizData';
import { LevelQuizResult, QuizQuestion } from '../types/lms';

const DEFAULT_ORDER = [0, 1, 2, 3];

export interface ResolvedQuizHistory {
  isLegacyCrossVersion: boolean;
  wrongQuestionIndices: number[];
  restoredOptionOrders: number[][];
  hasExactSavedOrderForQuestion: boolean[];
  resolvedAnswers: (number | undefined)[];
}

/**
 * Evaluates a saved LevelQuizResult safely against the active question bank.
 * Prevents cross-version index mismatch on Level 4-10 when an older v1 attempt
 * lacks CURRENT_QUIZ_BANK_VERSION, while preserving official scores & compatibility.
 */
export function resolveQuizHistory(
  level: number,
  questions: QuizQuestion[],
  savedResult?: LevelQuizResult
): ResolvedQuizHistory {
  if (!savedResult) {
    return {
      isLegacyCrossVersion: false,
      wrongQuestionIndices: [],
      restoredOptionOrders: questions.map(() => [...DEFAULT_ORDER]),
      hasExactSavedOrderForQuestion: questions.map(() => false),
      resolvedAnswers: questions.map(() => undefined),
    };
  }

  const isLegacyCrossVersion =
    level >= 4 && savedResult.bankVersion !== CURRENT_QUIZ_BANK_VERSION;

  if (isLegacyCrossVersion) {
    return {
      isLegacyCrossVersion: true,
      wrongQuestionIndices: [],
      restoredOptionOrders: questions.map(() => [...DEFAULT_ORDER]),
      hasExactSavedOrderForQuestion: questions.map(() => false),
      resolvedAnswers: questions.map(() => undefined),
    };
  }

  const restoredOptionOrders: number[][] = [];
  const hasExactSavedOrderForQuestion: boolean[] = [];
  const resolvedAnswers: (number | undefined)[] = [];
  const wrongQuestionIndices: number[] = [];

  questions.forEach((q, idx) => {
    const savedOrder = savedResult.optionOrderByQuestionId?.[q.id];
    const hasValidOrder =
      Array.isArray(savedOrder) &&
      savedOrder.length === 4 &&
      [0, 1, 2, 3].every((n) => savedOrder.includes(n));

    restoredOptionOrders.push(hasValidOrder ? [...savedOrder] : [...DEFAULT_ORDER]);
    hasExactSavedOrderForQuestion.push(hasValidOrder);

    const byId = savedResult.selectedByQuestionId?.[q.id];
    const chosen =
      typeof byId === 'number' ? byId : savedResult.answers?.[idx];
    resolvedAnswers.push(chosen);

    if (chosen !== q.correctIndex) {
      wrongQuestionIndices.push(idx);
    }
  });

  return {
    isLegacyCrossVersion: false,
    wrongQuestionIndices,
    restoredOptionOrders,
    hasExactSavedOrderForQuestion,
    resolvedAnswers,
  };
}
