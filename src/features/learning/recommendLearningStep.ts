import { CURRICULUM_LEVELS } from '../../data/mockData';
import { CURRENT_QUIZ_BANK_VERSION, LEVEL_QUIZZES } from '../../data/quizData';
import { StudentRecord } from '../../types/lms';
import { getStudentPendingTasks, normalizeTaskStatus } from '../../utils/taskStatus';
import { buildCompetencyPassport } from '../competency/buildCompetencyPassport';
import {
  EFFECTIVE_TASK_BY_KEY,
  EffectiveTaskEntry,
  resolveQuestionCompetencyTarget,
} from '../competency/competencyMap';
import { getVirtualLabSpec } from '../virtualLab/virtualLabRegistry';

export type Suggestion = {
  taskKey: string;
  reason: string;
  action: 'guide' | 'practice' | 'review' | 'resume';
  code?: string;
};

export type RecommendationTargetKind =
  | 'open-active-modal'
  | 'open-readonly-help'
  | 'open-quiz-review'
  | 'resume-pending'
  | 'unavailable';

export interface RecommendationAccessPolicy {
  canInspect: boolean;
  isReadOnly: boolean;
  targetKind: RecommendationTargetKind;
}

export interface LearningRecommendation extends Suggestion {
  priority: 1 | 2 | 3 | 4;
  level: number;
  title: string;
  targetKind: RecommendationTargetKind;
  isReadOnly: boolean;
  actionLabel: string;
  dismissLabel: string;
  dismissalKey: string;
}

export interface LearningRecommendationContext {
  student: StudentRecord | null;
  studentScopeKey: string;
  displayedLevel: number;
  hasFullAccess?: boolean;
  virtualLabEnabled?: boolean;
  openedTaskKey?: string | null;
  requestedHelpOnTask?: boolean;
  sessionHintTaskKey?: string | null;
  repeatedExampleMistakeTaskKey?: string | null;
  dismissedKeys?: Set<string> | string[];
  suppressDuringActiveWork?: boolean;
}

/**
 * Pure access & destination policy resolver separated from UI controls.
 * Distinguishes active editable tasks, read-only passed/prior tasks, and locked future tasks.
 */
export function resolveRecommendationAccess(params: {
  student: StudentRecord | null;
  entry: EffectiveTaskEntry;
  displayedLevel: number;
  hasFullAccess: boolean;
}): RecommendationAccessPolicy {
  const { student, entry, hasFullAccess } = params;
  const sub = student?.taskSubmissions?.[entry.taskKey];
  const normStatus = normalizeTaskStatus(sub?.status);

  if (!hasFullAccess) {
    if (!student) {
      return { canInspect: false, isReadOnly: true, targetKind: 'unavailable' };
    }
    if (!student.graduated && entry.level > student.level) {
      return { canInspect: false, isReadOnly: true, targetKind: 'unavailable' };
    }

    const levelPassed =
      Boolean(student.graduated) || entry.level < student.level;
    const isTaskGreen = levelPassed || normStatus === 'lulus';

    if (isTaskGreen) {
      return {
        canInspect: true,
        isReadOnly: true,
        targetKind: 'open-readonly-help',
      };
    }

    // Sequential task lock on active level
    for (let i = 0; i < entry.stepIndex; i++) {
      const prevKey = `L${entry.level}-S${i}`;
      const prevStatus = normalizeTaskStatus(
        student.taskSubmissions?.[prevKey]?.status
      );
      if (prevStatus !== 'lulus') {
        return {
          canInspect: false,
          isReadOnly: true,
          targetKind: 'unavailable',
        };
      }
    }

    // Respect typing prerequisite for active non-pending cards
    const isTypeDone =
      normStatus === 'siap_dinilai' ||
      normStatus === 'sedang_dikerjakan' ||
      Boolean(student.typingCompletedKeys?.includes(entry.taskKey));

    if (!isTypeDone) {
      if (normStatus === 'pending_minggu_lalu') {
        return {
          canInspect: true,
          isReadOnly: false,
          targetKind: 'resume-pending',
        };
      }
      return { canInspect: false, isReadOnly: true, targetKind: 'unavailable' };
    }

    return {
      canInspect: true,
      isReadOnly: false,
      targetKind: 'open-active-modal',
    };
  }

  // Tester / Mentor full access: still keep passed tasks in safe read-only help post-quiz
  if (normStatus === 'lulus' || (student && entry.level < student.level)) {
    return {
      canInspect: true,
      isReadOnly: true,
      targetKind: 'open-readonly-help',
    };
  }

  return {
    canInspect: true,
    isReadOnly: false,
    targetKind: 'open-active-modal',
  };
}

function isDismissed(
  dismissed: Set<string> | string[] | undefined,
  key: string
): boolean {
  if (!dismissed) return false;
  if (dismissed instanceof Set) return dismissed.has(key);
  return dismissed.includes(key);
}

function resolveCapabilityPresentation(params: {
  level: number;
  code?: string;
  virtualLabEnabled: boolean;
  isReadOnly: boolean;
}): {
  action: 'practice' | 'guide';
  actionLabel: string;
} {
  const { level, code, virtualLabEnabled, isReadOnly } = params;
  const vlabSpec =
    virtualLabEnabled && code ? getVirtualLabSpec({ level, code }) : null;

  if (vlabSpec && vlabSpec.hasCustomSimulation) {
    if (vlabSpec.mode === 'interactive') {
      return {
        action: 'practice',
        actionLabel:
          code === 'L4-P54' ? 'Coba contoh margin' : 'Coba contoh singkat',
      };
    }
    if (vlabSpec.mode === 'demo') {
      return {
        action: 'practice',
        actionLabel: 'Lihat demo alur',
      };
    }
    return {
      action: 'guide',
      actionLabel: 'Lihat contoh',
    };
  }

  return {
    action: 'guide',
    actionLabel: isReadOnly ? 'Lihat panduan baca-saja' : 'Lihat panduan',
  };
}

/**
 * Pure deterministic Stage 2 rule engine reading shared derived Competency Passport data.
 * Uses unified access & target resolution so rendered buttons always resolve to valid dialogs.
 */
export function recommendLearningStep(
  ctx: LearningRecommendationContext
): LearningRecommendation | null {
  if (ctx.suppressDuringActiveWork) {
    return null;
  }

  const hasFullAccess = Boolean(ctx.hasFullAccess);
  const vlabOn = Boolean(ctx.virtualLabEnabled);
  const student = ctx.student;
  const passport = buildCompetencyPassport(student);
  const candidates: LearningRecommendation[] = [];

  const pushCandidate = (rec: LearningRecommendation) => {
    if (rec.targetKind === 'unavailable') return;
    if (!isDismissed(ctx.dismissedKeys, rec.dismissalKey)) {
      candidates.push(rec);
    }
  };

  // Priority 1: Explicit help request on an accessible open task
  if (ctx.requestedHelpOnTask && ctx.openedTaskKey) {
    const entry = EFFECTIVE_TASK_BY_KEY[ctx.openedTaskKey];
    if (entry) {
      const policy = resolveRecommendationAccess({
        student,
        entry,
        displayedLevel: ctx.displayedLevel,
        hasFullAccess,
      });
      if (policy.canInspect && policy.targetKind !== 'unavailable') {
        const pres = resolveCapabilityPresentation({
          level: entry.level,
          code: entry.code,
          virtualLabEnabled: vlabOn,
          isReadOnly: policy.isReadOnly,
        });
        pushCandidate({
          priority: 1,
          taskKey: entry.taskKey,
          level: entry.level,
          code: entry.code,
          title: entry.title,
          targetKind: policy.targetKind,
          isReadOnly: policy.isReadOnly,
          action: pres.action,
          reason:
            pres.action === 'practice'
              ? `Di ${entry.code ?? entry.taskKey}, contoh singkat tersedia untuk memperjelas konsep sebelum kembali ke Google Workspace.`
              : `Di ${entry.code ?? entry.taskKey}, panduan langkah tersedia agar pengerjaan di Workspace lebih terarah.`,
          actionLabel: pres.actionLabel,
          dismissLabel: 'Lanjutkan tugas',
          dismissalKey: `${ctx.studentScopeKey}:P1:${entry.taskKey}:${pres.action}`,
        });
      }
    }
  }

  // Priority 2: Official pending task that can legitimately be resumed
  const pendingList = getStudentPendingTasks(student);
  for (const pt of pendingList) {
    const ptKey = `L${pt.level}-S${pt.stepIndex}`;
    const entry = EFFECTIVE_TASK_BY_KEY[ptKey];
    if (!entry) continue;
    const withinRoleLevel =
      hasFullAccess || (student ? pt.level <= student.level : false);
    if (!withinRoleLevel) continue;

    pushCandidate({
      priority: 2,
      taskKey: entry.taskKey,
      level: entry.level,
      code: entry.code,
      title: entry.title,
      targetKind: 'resume-pending',
      isReadOnly: false,
      action: 'resume',
      reason: `Tugas ${entry.code ?? `Level ${entry.level} Tugas ${entry.stepIndex + 1}`} menunggu dilanjutkan dari sesi sebelumnya.`,
      actionLabel: 'Lanjutkan tugas tertunda',
      dismissLabel: 'Lanjutkan tugas',
      dismissalKey: `${ctx.studentScopeKey}:P2:${entry.taskKey}`,
    });
  }

  // Priority 3: Latest attempt on ACTIVE bank version with verified wrong-question target
  if (student?.quizResults) {
    const accessibleMaxLevel = hasFullAccess
      ? 10
      : student.graduated
        ? 10
        : student.level;

    for (const lvlMeta of CURRICULUM_LEVELS) {
      const lvl = lvlMeta.level;
      if (lvl === 3 || lvl > accessibleMaxLevel) continue;
      const savedQuiz = student.quizResults[lvl];
      const latest = savedQuiz?.latestAttempt;
      if (!latest || latest.bankVersion !== CURRENT_QUIZ_BANK_VERSION) {
        continue;
      }

      const questions = LEVEL_QUIZZES[lvl] ?? [];
      if (questions.length === 0) continue;

      let foundMappedTarget = false;
      questions.forEach((q, idx) => {
        const byId = latest.selectedByQuestionId?.[q.id];
        const chosen =
          typeof byId === 'number' ? byId : latest.answers?.[idx];
        if (typeof chosen !== 'number' || chosen === q.correctIndex) {
          return;
        }
        const target = resolveQuestionCompetencyTarget(
          q.id,
          latest.bankVersion
        );
        if (!target) {
          return;
        }
        const entry = EFFECTIVE_TASK_BY_KEY[target.taskKey];
        if (!entry) return;

        const policy = resolveRecommendationAccess({
          student,
          entry,
          displayedLevel: ctx.displayedLevel,
          hasFullAccess,
        });
        if (!policy.canInspect || policy.targetKind === 'unavailable') {
          return;
        }

        foundMappedTarget = true;
        const pres = resolveCapabilityPresentation({
          level: entry.level,
          code: entry.code,
          virtualLabEnabled: vlabOn,
          isReadOnly: policy.isReadOnly,
        });
        const targetLabel = entry.code ?? `Level ${entry.level}`;
        pushCandidate({
          priority: 3,
          taskKey: entry.taskKey,
          level: entry.level,
          code: entry.code,
          title: entry.title,
          targetKind: policy.targetKind,
          isReadOnly: policy.isReadOnly,
          action: pres.action,
          reason: policy.isReadOnly
            ? `Di kuis terakhir, materi ${targetLabel} (${entry.title}) masih perlu diperiksa. Buka bantuan baca-saja untuk meninjau konsep tanpa mengubah status tugas.`
            : `Di latihan terakhir, materi ${targetLabel} (${entry.title}) masih perlu diperiksa ulang.`,
          actionLabel: pres.actionLabel,
          dismissLabel: 'Lanjutkan tugas',
          dismissalKey: `${ctx.studentScopeKey}:P3:${entry.taskKey}:${latest.completedAt}`,
        });
      });

      // Fallback general review when attempt has wrong answers without unambiguously mapped topic
      if (!foundMappedTarget && latest.correctCount < latest.totalQuestions) {
        const fallbackTask =
          passport.levels[lvl]?.competencies[0]?.tasks[0] ?? null;
        const fallbackKey = fallbackTask?.taskKey ?? `L${lvl}-S0`;
        pushCandidate({
          priority: 3,
          taskKey: fallbackKey,
          level: lvl,
          title: `Kuis Evaluasi Level ${lvl}`,
          targetKind: 'open-quiz-review',
          isReadOnly: true,
          action: 'review',
          reason: `Pada percobaan kuis terakhir Level ${lvl}, masih ada butir evaluasi yang perlu ditinjau ulang.`,
          actionLabel: `Tinjau kuis Level ${lvl}`,
          dismissLabel: 'Lanjutkan tugas',
          dismissalKey: `${ctx.studentScopeKey}:P3:GENERAL-L${lvl}:${latest.completedAt}`,
        });
      }
    }
  }

  // Priority 4: Ephemeral session hint / repeated optional-example mistake
  const p4Key = ctx.repeatedExampleMistakeTaskKey ?? ctx.sessionHintTaskKey;
  if (p4Key) {
    const entry = EFFECTIVE_TASK_BY_KEY[p4Key];
    if (entry) {
      const policy = resolveRecommendationAccess({
        student,
        entry,
        displayedLevel: ctx.displayedLevel,
        hasFullAccess,
      });
      if (policy.canInspect && policy.targetKind !== 'unavailable') {
        const pres = resolveCapabilityPresentation({
          level: entry.level,
          code: entry.code,
          virtualLabEnabled: vlabOn,
          isReadOnly: policy.isReadOnly,
        });
        pushCandidate({
          priority: 4,
          taskKey: entry.taskKey,
          level: entry.level,
          code: entry.code,
          title: entry.title,
          targetKind: policy.targetKind,
          isReadOnly: policy.isReadOnly,
          action: pres.action,
          reason: ctx.repeatedExampleMistakeTaskKey
            ? `Pada contoh opsional ${entry.code ?? entry.taskKey}, petunjuk bertahap tersedia sebelum lanjut ke Workspace.`
            : `Petunjuk bertahap tersedia untuk membantu langkah ${entry.code ?? entry.taskKey}.`,
          actionLabel: pres.actionLabel,
          dismissLabel: 'Lanjutkan tugas',
          dismissalKey: `${ctx.studentScopeKey}:P4:${entry.taskKey}`,
        });
      }
    }
  }

  if (candidates.length === 0) {
    return null;
  }

  candidates.sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    const aOpen = ctx.openedTaskKey && a.taskKey === ctx.openedTaskKey ? 0 : 1;
    const bOpen = ctx.openedTaskKey && b.taskKey === ctx.openedTaskKey ? 0 : 1;
    if (aOpen !== bOpen) return aOpen - bOpen;
    if (a.level !== b.level) return a.level - b.level;
    const aStep = EFFECTIVE_TASK_BY_KEY[a.taskKey]?.stepIndex ?? 999;
    const bStep = EFFECTIVE_TASK_BY_KEY[b.taskKey]?.stepIndex ?? 999;
    return aStep - bStep;
  });

  return candidates[0];
}
