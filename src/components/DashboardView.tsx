import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  Camera,
  CheckCircle2,
  Clipboard,
  Clock,
  Cpu,
  ExternalLink,
  FolderKanban,
  ImagePlus,
  Keyboard,
  Layers,
  Lock,
  MonitorPlay,
  PlayCircle,
  Send,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import type { EccQuickGuideInitialTab } from './EccQuickGuideModal';

const EccQuickGuideModal = lazy(() => import('./EccQuickGuideModal'));
import {
  BATCH_TIME_MAP,
  CURRICULUM_LEVELS,
  MAX_LEVEL,
  PASSING_SCORE_THRESHOLD,
  getLevelMeta,
} from '../data/mockData';
import { QUIZ_PASSING_SCORE } from '../data/quizData';
import {
  TYPING_SESSION_DURATION_SECONDS,
  TYPING_TRANSITION_DURATION_SECONDS,
  isTypingScoredLevel,
} from '../data/typingData';
import {
  loadExclusiveDriveConfig,
  uploadTaskCaptureToExclusiveDrive,
} from '../services/driveStorage';
import {
  AuthUser,
  LevelQuizResult,
  PracticeTaskGuide,
  PracticeTaskItem,
  StudentProjectEvidence,
  StudentRecord,
  StudentTaskSubmission,
  TaskSubmissionStatus,
  TypingSessionResult,
} from '../types/lms';
import { compressTaskCapture } from '../utils/imageUtils';
import {
  ProjectEvidenceSlotName,
  buildProjectEvidenceSlot,
  computeL3EvidenceFingerprint,
  executeL3ProjectSubmission,
  loadL3ProjectDrafts,
  sanitizePracticeTextForLogs,
  saveL3ProjectDraft,
} from '../utils/projectEvidence';
import {
  computeStudentAttendance,
  getStudentPendingTasks,
  normalizeTaskStatus,
} from '../utils/taskStatus';
import { L0P2ArchitectureModal } from './L0P2ArchitectureModal';
import {
  L0P3ProgressState,
  L0P3ThinkingModal,
  computeL0P3Progress,
} from './L0P3ThinkingModal';
import {
  L0P4AlgorithmModal,
  L0P4ProgressState,
  computeL0P4Progress,
} from './L0P4AlgorithmModal';
import { AdvancedLabModal } from './AdvancedLabModal';
import {
  AdvancedProjectModal,
  AdvancedProjectProgressState,
  EMPTY_ADVANCED_PROJECT_STATE,
} from './AdvancedProjectModal';
import {
  loadAdvancedProjectDrafts,
  persistAdvancedProjectDraft,
} from '../utils/projectDraftStorage';
import { mergeQuizAttempt } from '../utils/quizHistory';
import {
  L0ProjectModal,
  L0ProjectProgressState,
  computeL0ProjectProgress,
} from './L0ProjectModal';
import {
  L1ProjectModal,
  L1ProjectProgressState,
  computeL1ProjectProgress,
} from './L1ProjectModal';
import {
  EMPTY_LEVEL1_TASK_STATE,
  Level1PracticeModal,
  Level1TaskProgressState,
  computeLevel1TaskProgress,
} from './Level1PracticeModal';
import {
  L2ProjectModal,
  L2ProjectProgressState,
  computeL2ProjectProgress,
} from './L2ProjectModal';
import {
  EMPTY_LEVEL2_TASK_STATE,
  Level2PracticeModal,
  Level2TaskProgressState,
  computeLevel2TaskProgress,
} from './Level2PracticeModal';
import {
  EMPTY_L3_PROJECT_STATE,
  L3ProjectModal,
  L3ProjectProgressState,
  computeL3ProjectProgress,
} from './L3ProjectModal';
import { Level3FormatModal } from './Level3FormatModal';
import { LevelQuizPanel } from './LevelQuizPanel';
import { ReadingTaskModal } from './ReadingTaskModal';
import { TypingWarmupSection } from './TypingWarmupSection';
import { useFeatureFlags } from '../config/featureFlags';
import {
  LearningRecommendation,
  recommendLearningStep,
} from '../features/learning/recommendLearningStep';
import { LearningSuggestionBanner } from '../features/learning/LearningSuggestionBanner';
import { ReadOnlySessionHelpModal } from '../features/learning/ReadOnlySessionHelpModal';
import { FoundationHelp } from '../features/foundation/FoundationHelp';
import { Level3LightVirtualLab } from '../features/foundation/Level3LightVirtualLab';
import {
  BeginnerIntroTriggerBanner,
  BeginnerMouseKeyboardModal,
} from '../features/foundation/BeginnerMouseKeyboardIntro';
import type { VirtualLabCheckEvent } from '../features/virtualLab/VirtualLabPanel';

interface DashboardViewProps {
  user: AuthUser;
  currentStudent: StudentRecord | null;
  allStudents: StudentRecord[];
  onTypingStart: (studentId: string) => void;
  onStartTask: (
    studentId: string,
    params: { level: number; stepIndex: number; taskText: string }
  ) => void;
  onSubmitTaskWork: (
    studentId: string,
    params: {
      level: number;
      stepIndex: number;
      taskText: string;
      answerText?: string;
      workUrl?: string;
      captureDataUrl?: string;
      driveFileUrl?: string;
      driveFolderUrl?: string;
      projectEvidence?: StudentProjectEvidence;
      statusOverride?: TaskSubmissionStatus;
      awaitCloudCommit?: boolean;
    }
  ) => Promise<{ syncedToCloud: boolean; errorMessage?: string }> | void;
  onSaveTypingScore: (studentId: string, result: TypingSessionResult) => void;
  onCompleteTypingGate?: (studentId: string, taskKey: string) => void;
  onSaveQuizResult: (studentId: string, result: LevelQuizResult) => void;
  onAdvanceNextLevel?: (studentId: string) => void;
  onRequestMentorHelp?: (
    studentId: string,
    params: { code: string; taskTitle: string; note?: string }
  ) => void;
  onOpenMentorPanel: () => void;
  onOpenSchedule: () => void;
  onOpenLibrary?: () => void;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function formatClockTime(iso?: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function getFailedCaptureStorageKey(scope: string): string {
  return `ids_lab_failed_captures_v1:${scope}`;
}

function loadFailedCaptureErrors(scope: string): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(getFailedCaptureStorageKey(scope));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

function saveFailedCaptureErrors(
  scope: string,
  map: Record<string, string>
): void {
  if (typeof window === 'undefined') return;
  try {
    if (Object.keys(map).length === 0) {
      window.localStorage.removeItem(getFailedCaptureStorageKey(scope));
    } else {
      window.localStorage.setItem(
        getFailedCaptureStorageKey(scope),
        JSON.stringify(map)
      );
    }
  } catch {
    // Ignore storage failures; in-memory lock still protects the active session
  }
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  currentStudent,
  allStudents,
  onTypingStart,
  onStartTask,
  onSubmitTaskWork,
  onSaveTypingScore,
  onCompleteTypingGate,
  onSaveQuizResult,
  onAdvanceNextLevel,
  onRequestMentorHelp,
  onOpenMentorPanel,
  onOpenSchedule,
  onOpenLibrary,
}) => {
  const isMentor = user.role === 'mentor';
  const isExclusiveTester =
    user.batch === 'test' ||
    user.batch === 10 ||
    user.email.toLowerCase() === 'exclusivecomputercourse@gmail.com';
  const hasFullTestAccess = isMentor || isExclusiveTester;
  const studentActiveLevel = currentStudent?.level ?? 0;

  const [viewingLevel, setViewingLevel] = useState<number>(studentActiveLevel);
  const [localTypingBest, setLocalTypingBest] = useState<{
    wpm: number;
    score: number;
  } | null>(null);
  const [localSubmissions, setLocalSubmissions] = useState<
    Record<string, StudentTaskSubmission>
  >({});
  const [localQuizResults, setLocalQuizResults] = useState<
    Record<number, LevelQuizResult>
  >({});
  const [localGraduatedLevels, setLocalGraduatedLevels] = useState<number[]>(
    []
  );
  const baseAdvScope = currentStudent?.id ?? user.id ?? 'guest';
  const advStudentScope = user.isPreviewMode ? `preview:${baseAdvScope}` : baseAdvScope;
  const [captureDrafts, setCaptureDrafts] = useState<Record<string, string>>(
    {}
  );
  const [captureFailedErrors, setCaptureFailedErrors] = useState<
    Record<string, string>
  >(() => loadFailedCaptureErrors(advStudentScope));
  const [uploadingTaskKeys, setUploadingTaskKeys] = useState<
    Record<string, boolean>
  >({});
  const [processingCaptureTaskKeys, setProcessingCaptureTaskKeys] = useState<
    Record<string, boolean>
  >({});
  const captureSelectionSeqRef = useRef<Record<string, number>>({});

  const flags = useFeatureFlags();
  const [dismissedLearningKeys, setDismissedLearningKeys] = useState<string[]>(
    []
  );
  const [sessionHintTaskKey, setSessionHintTaskKey] = useState<string | null>(
    null
  );
  const [repeatedExampleMistakeTaskKey, setRepeatedExampleMistakeTaskKey] =
    useState<string | null>(null);
  const [isQuizInProgress, setIsQuizInProgress] = useState(false);
  const [showBeginnerIntroModal, setShowBeginnerIntroModal] = useState(false);
  const [activeReadOnlyHelp, setActiveReadOnlyHelp] = useState<{
    level: number;
    taskKey: string;
    code?: string;
    returnToQuiz?: boolean;
  } | null>(null);
  const [initialOpenVlabForTaskKey, setInitialOpenVlabForTaskKey] = useState<
    string | null
  >(null);
  const readOnlyReturnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setCaptureFailedErrors(loadFailedCaptureErrors(advStudentScope));
    setDismissedLearningKeys([]);
    setSessionHintTaskKey(null);
    setRepeatedExampleMistakeTaskKey(null);
    setActiveReadOnlyHelp(null);
    setInitialOpenVlabForTaskKey(null);
  }, [advStudentScope]);

  const handleVirtualLabCheckSignal = (
    taskKey: string,
    ev: VirtualLabCheckEvent
  ) => {
    if (ev.correct) {
      setSessionHintTaskKey((cur) => (cur === taskKey ? null : cur));
      setRepeatedExampleMistakeTaskKey((cur) => (cur === taskKey ? null : cur));
      return;
    }
    if (ev.distinctMistakes >= 2) {
      setRepeatedExampleMistakeTaskKey(taskKey);
    } else if (ev.distinctMistakes >= 1) {
      setSessionHintTaskKey(taskKey);
    }
  };

  const handleVirtualLabSuccessSignal = (taskKey: string) => {
    setSessionHintTaskKey((cur) => (cur === taskKey ? null : cur));
    setRepeatedExampleMistakeTaskKey((cur) => (cur === taskKey ? null : cur));
  };

  const openTaskByLevelAndStep = (
    targetLevel: number,
    stepIndex: number,
    autoOpenVirtualLab: boolean = false
  ) => {
    const meta = getLevelMeta(targetLevel);
    const coreTasks: PracticeTaskItem[] =
      meta.practiceTasks ??
      meta.practiceSteps.map<PracticeTaskItem>((step) => ({
        text: step,
        mode: meta.practiceUrl ? 'drive' : 'local',
        submissionType: 'url',
        driveCopyUrl: meta.practiceUrl,
      }));
    const taskKey = `L${targetLevel}-S${stepIndex}`;
    setViewingLevel(targetLevel);

    if (stepIndex === coreTasks.length && meta.continuationProject) {
      const taskTitle = `Project Lanjutan: ${meta.continuationProject.title}`;
      const payload = { taskKey, stepIndex, taskText: taskTitle };
      if (targetLevel === 0) setActiveL0ProjectTask(payload);
      else if (targetLevel === 1) setActiveL1ProjectTask(payload);
      else if (targetLevel === 2) setActiveL2ProjectTask(payload);
      else if (targetLevel === 3) setActiveL3ProjectTask(payload);
      else if (targetLevel >= 4) {
        setActiveAdvancedProjectTask({
          ...payload,
          level: targetLevel,
          projectTitle: meta.continuationProject.title,
          projectBrief: meta.continuationProject.brief,
          deliverables: meta.continuationProject.deliverables,
        });
      }
      return;
    }

    const task = coreTasks[stepIndex];
    if (!task) return;
    if (task.interactiveModule === 'ipo-simulator') {
      setActiveIpoTask({ taskKey, stepIndex, task });
    } else if (task.interactiveModule === 'thinking-lab') {
      setActiveThinkingTask({ taskKey, stepIndex, task });
    } else if (task.interactiveModule === 'algorithm-lab') {
      setActiveAlgoTask({ taskKey, stepIndex, task });
    } else if (task.level1Module) {
      setActiveLevel1Task({ taskKey, stepIndex, task });
    } else if (task.level2Module) {
      setActiveLevel2Task({ taskKey, stepIndex, task });
    } else if (task.readingMaterial) {
      setActiveReadingTask({ taskKey, stepIndex, task });
    } else if (targetLevel >= 4) {
      setInitialOpenVlabForTaskKey(autoOpenVirtualLab ? taskKey : null);
      setActiveAdvancedLabTask({
        taskKey,
        stepIndex,
        level: targetLevel,
        task,
      });
    } else {
      setActiveCaptureModal({
        taskKey,
        stepIndex,
        taskText: task.text,
        code: task.code ?? `L${targetLevel}-P${stepIndex + 1}`,
        driveCopyUrl: task.driveCopyUrl,
        quickGuide: task.quickGuide,
        taskRef: task,
      });
    }
  };

  const setFailedCaptureForTask = (
    taskKey: string,
    errorMessage: string | null
  ) => {
    setCaptureFailedErrors((prev) => {
      const next = { ...prev };
      if (errorMessage) {
        next[taskKey] = errorMessage;
      } else {
        delete next[taskKey];
      }
      saveFailedCaptureErrors(advStudentScope, next);
      return next;
    });
  };
  const [submissionNotices, setSubmissionNotices] = useState<
    Record<string, string>
  >({});
  const [submissionErrors, setSubmissionErrors] = useState<
    Record<string, string>
  >({});
  const [highlightedTaskKey, setHighlightedTaskKey] = useState<string | null>(
    null
  );
  const [activeQuickGuide, setActiveQuickGuide] =
    useState<PracticeTaskGuide | null>(null);
  const [activeReadingTask, setActiveReadingTask] = useState<{
    taskKey: string;
    stepIndex: number;
    task: PracticeTaskItem;
  } | null>(null);
  const [readingCheckedIds, setReadingCheckedIds] = useState<
    Record<string, string[]>
  >({});
  const [readingQuickChecks, setReadingQuickChecks] = useState<
    Record<string, number | null>
  >({});
  const [readingTypingTargets, setReadingTypingTargets] = useState<
    Record<string, string>
  >({});
  const [activeIpoTask, setActiveIpoTask] = useState<{
    taskKey: string;
    stepIndex: number;
    task: PracticeTaskItem;
  } | null>(null);
  const [ipoSimCompletedIds, setIpoSimCompletedIds] = useState<
    Record<string, string[]>
  >({});
  const [ipoDeviceAnswers, setIpoDeviceAnswers] = useState<
    Record<string, Record<string, 'input' | 'process' | 'output' | 'storage'>>
  >({});
  const [activeThinkingTask, setActiveThinkingTask] = useState<{
    taskKey: string;
    stepIndex: number;
    task: PracticeTaskItem;
  } | null>(null);
  const [thinkingProgressByTask, setThinkingProgressByTask] = useState<
    Record<string, L0P3ProgressState>
  >({});
  const [activeAlgoTask, setActiveAlgoTask] = useState<{
    taskKey: string;
    stepIndex: number;
    task: PracticeTaskItem;
  } | null>(null);
  const [algoProgressByTask, setAlgoProgressByTask] = useState<
    Record<string, L0P4ProgressState>
  >({});
  const [activeL0ProjectTask, setActiveL0ProjectTask] = useState<{
    taskKey: string;
    stepIndex: number;
    taskText: string;
  } | null>(null);
  const [l0ProjectProgressByTask, setL0ProjectProgressByTask] = useState<
    Record<string, L0ProjectProgressState>
  >({});
  const [activeLevel1Task, setActiveLevel1Task] = useState<{
    taskKey: string;
    stepIndex: number;
    task: PracticeTaskItem;
  } | null>(null);
  const [level1ProgressByTask, setLevel1ProgressByTask] = useState<
    Record<string, Level1TaskProgressState>
  >({});
  const [activeL1ProjectTask, setActiveL1ProjectTask] = useState<{
    taskKey: string;
    stepIndex: number;
    taskText: string;
  } | null>(null);
  const [l1ProjectProgressByTask, setL1ProjectProgressByTask] = useState<
    Record<string, L1ProjectProgressState>
  >({});
  const [activeLevel2Task, setActiveLevel2Task] = useState<{
    taskKey: string;
    stepIndex: number;
    task: PracticeTaskItem;
  } | null>(null);
  const [level2ProgressByTask, setLevel2ProgressByTask] = useState<
    Record<string, Level2TaskProgressState>
  >({});
  const [activeL2ProjectTask, setActiveL2ProjectTask] = useState<{
    taskKey: string;
    stepIndex: number;
    taskText: string;
  } | null>(null);
  const [l2ProjectProgressByTask, setL2ProjectProgressByTask] = useState<
    Record<string, L2ProjectProgressState>
  >({});
  const [activeLevel3Task, setActiveLevel3Task] = useState<{
    taskKey: string;
    stepIndex: number;
    task: PracticeTaskItem;
  } | null>(null);
  const [activeL3ProjectTask, setActiveL3ProjectTask] = useState<{
    taskKey: string;
    stepIndex: number;
    taskText: string;
  } | null>(null);
  const [l3ProjectProgressByTask, setL3ProjectProgressByTask] = useState<
    Record<string, L3ProjectProgressState>
  >(() => {
    const loaded = loadL3ProjectDrafts(advStudentScope);
    const out: Record<string, L3ProjectProgressState> = {};
    for (const [k, d] of Object.entries(loaded.drafts)) {
      out[k] = {
        ...EMPTY_L3_PROJECT_STATE,
        ...d,
        ...(loaded.loadError ? { storageError: loaded.loadError } : {}),
      };
    }
    return out;
  });
  const l3InFlightRef = useRef<{
    currentAttemptId: string | null;
    committedFingerprints: Set<string>;
  }>({ currentAttemptId: null, committedFingerprints: new Set<string>() });
  const l3LatestDraftByTaskRef = useRef<Record<string, L3ProjectProgressState>>({});
  l3LatestDraftByTaskRef.current = l3ProjectProgressByTask;
  const [activeAdvancedLabTask, setActiveAdvancedLabTask] = useState<{
    taskKey: string;
    stepIndex: number;
    level: number;
    task: PracticeTaskItem;
  } | null>(null);
  const [activeAdvancedProjectTask, setActiveAdvancedProjectTask] = useState<{
    taskKey: string;
    stepIndex: number;
    level: number;
    taskText: string;
    projectTitle: string;
    projectBrief: string;
    deliverables: string[];
  } | null>(null);
  const [advancedProjectProgressByTask, setAdvancedProjectProgressByTask] =
    useState<Record<string, AdvancedProjectProgressState>>(() =>
      loadAdvancedProjectDrafts(advStudentScope)
    );

  useEffect(() => {
    setAdvancedProjectProgressByTask(
      loadAdvancedProjectDrafts(advStudentScope)
    );
    const loadedL3 = loadL3ProjectDrafts(advStudentScope);
    const nextL3: Record<string, L3ProjectProgressState> = {};
    for (const [k, d] of Object.entries(loadedL3.drafts)) {
      nextL3[k] = {
        ...EMPTY_L3_PROJECT_STATE,
        ...d,
        ...(loadedL3.loadError ? { storageError: loadedL3.loadError } : {}),
      };
    }
    setL3ProjectProgressByTask(nextL3);
  }, [advStudentScope]);

  const submitReadingCompletion = (params: {
    taskKey: string;
    stepIndex: number;
    taskText: string;
    summaryText: string;
    captureDataUrl?: string;
    workUrl?: string;
  }) => {
    const safeSummary = sanitizePracticeTextForLogs(params.summaryText);
    if (currentStudent) {
      void onSubmitTaskWork(currentStudent.id, {
        level: displayedLevel.level,
        stepIndex: params.stepIndex,
        taskText: params.taskText,
        answerText: safeSummary,
        ...(params.workUrl !== undefined ? { workUrl: params.workUrl } : {}),
        captureDataUrl: params.captureDataUrl,
      });
    } else {
      const now = new Date().toISOString();
      setLocalSubmissions((prev) => {
        const existing = prev[params.taskKey];
        const nextWorkUrl =
          params.workUrl !== undefined
            ? params.workUrl.trim() || undefined
            : existing?.workUrl;
        return {
          ...prev,
          [params.taskKey]: {
            level: displayedLevel.level,
            stepIndex: params.stepIndex,
            taskText: params.taskText,
            status: 'siap_dinilai',
            startedAt: existing?.startedAt ?? now,
            submittedAt: now,
            answerText: safeSummary,
            ...(nextWorkUrl ? { workUrl: nextWorkUrl } : {}),
            captureDataUrl: params.captureDataUrl,
          },
        };
      });
    }
    setSubmissionNotices((prev) => ({
      ...prev,
      [params.taskKey]: 'Tugas berhasil diselesaikan & terkirim ke Mentor.',
    }));
    setActiveReadingTask(null);
    setActiveIpoTask(null);
    setActiveThinkingTask(null);
    setActiveAlgoTask(null);
    setActiveL0ProjectTask(null);
    setActiveLevel1Task(null);
    setActiveL1ProjectTask(null);
    setActiveLevel2Task(null);
    setActiveL2ProjectTask(null);
    setActiveLevel3Task(null);
    setActiveL3ProjectTask(null);
    setActiveAdvancedLabTask(null);
    setActiveAdvancedProjectTask(null);
    setActiveCaptureModal(null);
  };

  const practiceSectionRef = useRef<HTMLElement | null>(null);
  const [localTypingDoneKeys, setLocalTypingDoneKeys] = useState<string[]>([]);
  const [activeTypingModal, setActiveTypingModal] = useState<{
    taskKey: string;
    stepIndex: number;
    stepNumber: number;
    taskTitle: string;
    durationSeconds: number;
    durationMinutes: number;
    level: number;
    openTaskAfter: () => void;
  } | null>(null);
  const [activeCaptureModal, setActiveCaptureModal] = useState<{
    taskKey: string;
    stepIndex: number;
    taskText: string;
    code?: string;
    driveCopyUrl?: string | null;
    quickGuide?: PracticeTaskGuide;
    taskRef?: PracticeTaskItem;
    isProject?: boolean;
    deliverables?: string[];
  } | null>(null);
  const [quickGuideModal, setQuickGuideModal] = useState<{
    open: boolean;
    tab: EccQuickGuideInitialTab;
  }>({ open: false, tab: 'simulations' });

  const handleCompleteTypingKey = (taskKey: string) => {
    if (currentStudent && onCompleteTypingGate) {
      onCompleteTypingGate(currentStudent.id, taskKey);
    } else {
      setLocalTypingDoneKeys((prev) =>
        prev.includes(taskKey) ? prev : [...prev, taskKey]
      );
    }
  };

  const pendingTasks = useMemo(
    () => getStudentPendingTasks(currentStudent),
    [currentStudent]
  );

  const handleJumpToPendingTask = () => {
    const target = pendingTasks[0];
    if (!target) return;
    const key = `L${target.level}-S${target.stepIndex}`;
    setViewingLevel(target.level);
    setHighlightedTaskKey(key);
    window.setTimeout(() => {
      const el = document.getElementById(`task-card-${key}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        practiceSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    }, 80);
    window.setTimeout(() => setHighlightedTaskKey(null), 2400);
  };

  // Sync viewing level when student's active level changes and clamp higher levels for regular students
  useEffect(() => {
    setViewingLevel(studentActiveLevel);
  }, [studentActiveLevel]);

  const effectiveViewingLevel =
    !hasFullTestAccess &&
    !currentStudent?.graduated &&
    viewingLevel > studentActiveLevel
      ? studentActiveLevel
      : viewingLevel;

  const displayedLevel = getLevelMeta(effectiveViewingLevel);
  const activeLevelMeta = getLevelMeta(studentActiveLevel);

  const activeScore = useMemo(() => {
    if (currentStudent) return currentStudent.score;
    const coreCount =
      displayedLevel.practiceTasks?.length ??
      displayedLevel.practiceSteps.length;
    const totalSteps = displayedLevel.continuationProject
      ? coreCount + 1
      : coreCount;
    let doneCount = 0;
    for (let i = 0; i < totalSteps; i++) {
      const st = normalizeTaskStatus(
        localSubmissions[`L${displayedLevel.level}-S${i}`]?.status
      );
      if (st === 'siap_dinilai' || st === 'lulus') doneCount += 1;
    }
    const maxTaskWeight = displayedLevel.level === 3 ? 100 : 75;
    const baseScore =
      totalSteps > 0 ? Math.round((doneCount / totalSteps) * maxTaskWeight) : 0;
    const quizBonus =
      displayedLevel.level === 3
        ? 0
        : (localQuizResults[displayedLevel.level]?.bonusPointsAwarded ?? 0);
    return Math.min(100, baseScore + quizBonus);
  }, [currentStudent, displayedLevel, localQuizResults, localSubmissions]);

  const isPassing = activeScore >= PASSING_SCORE_THRESHOLD;
  const scoreGap = Math.max(0, PASSING_SCORE_THRESHOLD - activeScore);
  const attendanceStats = useMemo(
    () => computeStudentAttendance(currentStudent),
    [currentStudent]
  );

  const displayName = currentStudent?.name ?? user.name;
  const displayBatch =
    currentStudent?.batch !== undefined
      ? `Batch ${currentStudent.batch}`
      : user.batch === 'test'
        ? 'Mode Uji (Level 1–10)'
        : `Batch ${user.batch}`;
  const displayPc = currentStudent
    ? `PC-${String(currentStudent.pcNumber).padStart(2, '0')}`
    : isMentor
      ? 'Meja Mentor'
      : 'Belum ditetapkan';

  const bestTypingWpm =
    currentStudent?.bestTypingWpm ?? localTypingBest?.wpm ?? null;
  const bestTypingScore =
    currentStudent?.bestTypingScore ?? localTypingBest?.score ?? null;

  const typingModeLevel =
    hasFullTestAccess || !currentStudent ? viewingLevel : studentActiveLevel;
  const isTypingScored = isTypingScoredLevel(typingModeLevel);

  const handleSaveTypingSession = (result: TypingSessionResult) => {
    if (currentStudent) {
      onSaveTypingScore(currentStudent.id, result);
    } else {
      setLocalTypingBest((prev) => ({
        wpm: Math.max(prev?.wpm ?? 0, result.wpm),
        score: Math.max(prev?.score ?? 0, result.score),
      }));
    }
  };

  const handleScrollToPractice = () => {
    practiceSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const renderCaptureBox = (params: {
    taskKey: string;
    taskText: string;
    stepIndex: number;
    submission?: StudentTaskSubmission;
    isLocked: boolean;
    lockMessage: string;
    isCompletedInactive?: boolean;
  }) => {
    const {
      taskKey,
      taskText,
      stepIndex,
      submission,
      isLocked,
      lockMessage,
      isCompletedInactive = false,
    } = params;
    const failedReplacementError = captureFailedErrors[taskKey];
    const isFailedReplacement = Boolean(failedReplacementError);
    const captureValue = isFailedReplacement
      ? ''
      : captureDrafts[taskKey] ?? submission?.captureDataUrl ?? '';
    const isUploading = Boolean(uploadingTaskKeys[taskKey]);
    const isProcessingCapture = Boolean(processingCaptureTaskKeys[taskKey]);
    const taskNotice = submissionNotices[taskKey];
    const taskError = isFailedReplacement ? undefined : submissionErrors[taskKey];

    const attachBlob = async (fileOrBlob: File | Blob) => {
      if (isLocked) return;
      const seq = (captureSelectionSeqRef.current[taskKey] ?? 0) + 1;
      captureSelectionSeqRef.current[taskKey] = seq;
      setProcessingCaptureTaskKeys((prev) => ({ ...prev, [taskKey]: true }));
      setSubmissionErrors((prev) => {
        const next = { ...prev };
        delete next[taskKey];
        return next;
      });
      try {
        const compressed = await compressTaskCapture(fileOrBlob);
        if (captureSelectionSeqRef.current[taskKey] !== seq) return;
        setCaptureDrafts((prev) => ({ ...prev, [taskKey]: compressed }));
        setFailedCaptureForTask(taskKey, null);
        setProcessingCaptureTaskKeys((prev) => ({
          ...prev,
          [taskKey]: false,
        }));
      } catch (err) {
        if (captureSelectionSeqRef.current[taskKey] !== seq) return;
        const errMsg =
          err instanceof Error
            ? err.message
            : 'Gagal memproses gambar capture. Pilih ulang gambar.';
        setCaptureDrafts((prev) => {
          const next = { ...prev };
          delete next[taskKey];
          return next;
        });
        setFailedCaptureForTask(taskKey, errMsg);
        setProcessingCaptureTaskKeys((prev) => ({
          ...prev,
          [taskKey]: false,
        }));
        setSubmissionErrors((prev) => ({
          ...prev,
          [taskKey]: errMsg,
        }));
      }
    };

    const handlePaste = async (e: React.ClipboardEvent<HTMLDivElement>) => {
      const items = Array.from(e.clipboardData?.items ?? []);
      const imageItem = items.find((it) => it.type.startsWith('image/'));
      if (!imageItem) {
        setSubmissionErrors((prev) => ({
          ...prev,
          [taskKey]:
            'Clipboard tidak berisi gambar. Ambil screenshot dulu (Win+Shift+S / PrintScreen), lalu klik kotak ini & tekan Ctrl+V.',
        }));
        return;
      }
      e.preventDefault();
      const blob = imageItem.getAsFile();
      if (blob) {
        await attachBlob(blob);
      }
    };

    const handleSend = async () => {
      if (
        isLocked ||
        processingCaptureTaskKeys[taskKey] ||
        isUploading ||
        isFailedReplacement
      ) {
        return;
      }
      if (!captureValue) {
        setSubmissionErrors((prev) => ({
          ...prev,
          [taskKey]:
            'Tempel (Ctrl+V) atau pilih gambar capture bukti terlebih dahulu.',
        }));
        return;
      }

      setSubmissionErrors((prev) => {
        const next = { ...prev };
        delete next[taskKey];
        return next;
      });
      setUploadingTaskKeys((prev) => ({ ...prev, [taskKey]: true }));

      const uploadRes = await uploadTaskCaptureToExclusiveDrive({
        studentCode: currentStudent?.studentCode ?? 'DEA-TEST',
        studentName: displayName,
        batch:
          currentStudent?.batch ??
          (typeof user.batch === 'number' ? user.batch : 1),
        level: displayedLevel.level,
        stepIndex,
        taskText,
        imageDataUrl: captureValue,
      });

      setUploadingTaskKeys((prev) => ({ ...prev, [taskKey]: false }));

      if (uploadRes.errorMessage) {
        setSubmissionNotices((prev) => ({
          ...prev,
          [taskKey]: uploadRes.errorMessage!,
        }));
      } else if (uploadRes.syncedToDrive) {
        setSubmissionNotices((prev) => ({
          ...prev,
          [taskKey]:
            'Capture tersimpan otomatis di folder Drive Exclusive anak & dikirim ke Mentor.',
        }));
      } else {
        setSubmissionNotices((prev) => ({
          ...prev,
          [taskKey]: 'Bukti capture terkirim ke Mentor.',
        }));
      }

      const captureWasReplaced = captureValue !== submission?.captureDataUrl;
      const nextDriveFileUrl = uploadRes.fileUrl
        ? uploadRes.fileUrl
        : captureWasReplaced
          ? ''
          : undefined;
      const nextDriveFolderUrl = uploadRes.folderUrl
        ? uploadRes.folderUrl
        : captureWasReplaced
          ? ''
          : undefined;

      if (currentStudent) {
        onSubmitTaskWork(currentStudent.id, {
          level: displayedLevel.level,
          stepIndex,
          taskText,
          captureDataUrl: captureValue,
          ...(nextDriveFileUrl !== undefined
            ? { driveFileUrl: nextDriveFileUrl }
            : {}),
          ...(nextDriveFolderUrl !== undefined
            ? { driveFolderUrl: nextDriveFolderUrl }
            : {}),
        });
      } else {
        const now = new Date().toISOString();
        setLocalSubmissions((prev) => {
          const prevSub = prev[taskKey];
          const resolvedDriveFile =
            nextDriveFileUrl !== undefined
              ? nextDriveFileUrl.trim() || undefined
              : prevSub?.driveFileUrl;
          const resolvedDriveFolder =
            nextDriveFolderUrl !== undefined
              ? nextDriveFolderUrl.trim() || undefined
              : prevSub?.driveFolderUrl;
          return {
            ...prev,
            [taskKey]: {
              level: displayedLevel.level,
              stepIndex,
              taskText,
              status: 'siap_dinilai',
              startedAt: prevSub?.startedAt ?? now,
              submittedAt: now,
              captureDataUrl: captureValue,
              ...(resolvedDriveFile ? { driveFileUrl: resolvedDriveFile } : {}),
              ...(resolvedDriveFolder
                ? { driveFolderUrl: resolvedDriveFolder }
                : {}),
            },
          };
        });
      }
    };

    if (isCompletedInactive) {
      return (
        <div className="pt-2.5 border-t border-slate-200/60 dark:border-white/[0.06]">
          <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-500/25 bg-emerald-50/60 dark:bg-emerald-950/20 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-emerald-800 dark:text-emerald-300 font-medium inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Tugas selesai &amp; terverifikasi Mentor — pengumpulan dinonaktifkan.
              </span>
            </span>
            {submission?.driveFileUrl && (
              <a
                href={submission.driveFileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:underline"
              >
                <span>Lihat Arsip Drive</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      );
    }

    if (isLocked) {
      return (
        <div className="pt-2.5 border-t border-slate-200/60 dark:border-white/[0.06]">
          <p className="text-xs text-slate-500 dark:text-neutral-400 flex items-center gap-2 py-1">
            <Lock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <span>{lockMessage}</span>
          </p>
        </div>
      );
    }

    return (
      <div className="pt-2.5 border-t border-slate-200/60 dark:border-white/[0.06] space-y-2.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5">
          <div
            tabIndex={0}
            onPaste={handlePaste}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer?.files?.[0];
              if (file) {
                attachBlob(file);
              }
            }}
            className="flex-1 rounded-xl border border-dashed border-slate-300 dark:border-white/15 bg-white dark:bg-[#1E1F20] p-3 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C] transition-colors"
          >
            {isFailedReplacement ? (
              <div className="space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-xs font-semibold text-[#C81E1E] dark:text-[#FCA5A5] flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>Penggantian Gambar Gagal — Pengiriman Dikunci</span>
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-neutral-300">
                      {failedReplacementError}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {submission?.captureDataUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setFailedCaptureForTask(taskKey, null);
                          setSubmissionErrors((prev) => {
                            const next = { ...prev };
                            delete next[taskKey];
                            return next;
                          });
                        }}
                        className="h-8 px-2.5 rounded-lg border border-amber-300 dark:border-[#E5B94C]/40 bg-amber-50 dark:bg-amber-950/30 text-[11px] font-semibold text-amber-800 dark:text-[#FCD34D] hover:bg-amber-100 cursor-pointer"
                      >
                        Gunakan Bukti Sebelumnya
                      </button>
                    )}
                    <label className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] hover:border-slate-300 text-[11px] font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1 cursor-pointer">
                      <ImagePlus className="w-3 h-3" />
                      <span>Pilih Gambar Baru</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) attachBlob(file);
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>
                {submission?.captureDataUrl && (
                  <p className="text-[10.5px] text-slate-400 dark:text-neutral-500">
                    Bukti lama tersimpan hanya sebagai riwayat dan tidak akan terkirim ulang tanpa konfirmasi Anda.
                  </p>
                )}
              </div>
            ) : captureValue ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={captureValue}
                    alt={`Capture bukti ${taskKey}`}
                    className="w-24 h-16 rounded-lg object-cover border border-slate-200 dark:border-white/10 shrink-0 bg-slate-100 dark:bg-[#131314]"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-semibold text-[#1E293B] dark:text-white flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>
                        {isProcessingCapture
                          ? 'Memproses gambar baru...'
                          : 'Bukti Capture Siap'}
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                      Klik di sini &amp; tekan Ctrl+V untuk mengganti gambar.
                    </p>
                    {submission?.driveFileUrl && (
                      <a
                        href={submission.driveFileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline"
                      >
                        <span>Tersimpan di Drive Exclusive</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>

                <label className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 text-[11px] font-medium text-slate-600 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-white/[0.05] inline-flex items-center gap-1 cursor-pointer shrink-0 self-start sm:self-center">
                  <ImagePlus className="w-3 h-3" />
                  <span>Ganti</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) attachBlob(file);
                      e.currentTarget.value = '';
                    }}
                  />
                </label>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-neutral-400">
                  <Clipboard className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C] shrink-0" />
                  <span>
                    {isProcessingCapture ? (
                      <strong className="text-[#B45309] dark:text-[#E5B94C]">
                        Sedang memproses &amp; mengompres gambar...
                      </strong>
                    ) : (
                      <>
                        Klik kotak ini lalu tekan <strong className="font-mono text-[#1E293B] dark:text-white">Ctrl+V</strong> untuk tempel capture bukti
                      </>
                    )}
                  </span>
                </div>

                <label className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] hover:border-slate-300 text-[11px] font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Pilih Gambar</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) attachBlob(file);
                      e.currentTarget.value = '';
                    }}
                  />
                </label>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={isUploading || isProcessingCapture || isFailedReplacement}
            onClick={handleSend}
            className="h-10 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white/[0.14] dark:hover:bg-white/[0.22] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Send className="w-3.5 h-3.5" />
            <span>
              {isProcessingCapture
                ? 'Memproses...'
                : isUploading
                  ? 'Mengirim...'
                  : 'Kirim'}
            </span>
          </button>
        </div>

        {taskNotice && !taskError && (
          <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
            {taskNotice}
          </p>
        )}

        {taskError && (
          <p
            role="alert"
            className="text-[11px] font-medium text-[#C81E1E] dark:text-[#FCA5A5]"
          >
            {taskError}
          </p>
        )}
      </div>
    );
  };

  // Read-only Mentor Verification Status Badge text & styling
  const verificationBadge = currentStudent?.graduated
    ? {
        label: 'Terverifikasi Lulus Semua Level (10/10) oleh Mentor',
        tone: 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300',
        icon: CheckCircle2,
      }
    : currentStudent && isPassing
      ? {
          label: `Siap Verifikasi Naik Level oleh Mentor — Skor ≥ ${PASSING_SCORE_THRESHOLD}% Terpenuhi`,
          tone: 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300',
          icon: ShieldCheck,
        }
      : {
          label: `Menunggu Verifikasi Mentor — Target Skor Minimal ${PASSING_SCORE_THRESHOLD}%`,
          tone: 'bg-amber-50/80 dark:bg-amber-950/25 border-amber-200/80 dark:border-[#E5B94C]/30 text-[#B45309] dark:text-[#E5B94C]',
          icon: Lock,
        };
  const VerificationIcon = verificationBadge.icon;

  return (
    <div className="space-y-8">
      {/* ===================================================================== */}
      {/* 1. BAGIAN PALING ATAS: BANNER PROGRESS LEVEL SISWA                    */}
      {/* ===================================================================== */}
      <section
        aria-label="Banner Progress Level Siswa"
        className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
              <span className="px-2.5 py-1 rounded-lg font-semibold bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.15] text-[#B91C1C] dark:text-[#E5B94C]">
                {displayBatch}
              </span>
              <span className="px-2.5 py-1 rounded-lg font-mono font-semibold bg-slate-100 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border border-slate-200/70 dark:border-white/[0.07]">
                {displayPc}
              </span>
              {currentStudent && (
                <span className="font-mono text-slate-500 dark:text-neutral-400">
                  {currentStudent.studentCode}
                </span>
              )}
              <span className="text-slate-400 dark:text-neutral-500">
                · {BATCH_TIME_MAP[user.batch]}
              </span>
            </div>

            <p className="pt-1 text-xs sm:text-sm font-semibold tracking-wide text-[#B45309] dark:text-[#E5B94C]">
              Welcome,
            </p>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white text-balance">
              {displayName}
            </h1>

            <p className="text-sm text-slate-500 dark:text-neutral-400">
              {currentStudent?.graduated
                ? 'Selamat! Seluruh 11 Level Program IDS Lab (Level 0–10) telah lulus terverifikasi.'
                : `Level Saat Ini: Level ${studentActiveLevel} dari ${MAX_LEVEL} — ${activeLevelMeta.title}`}
            </p>
          </div>

          {/* Foto Profil Siswa di Sebelah Kanan */}
          <div className="shrink-0 self-start sm:self-center">
            {currentStudent?.photoDataUrl ? (
              <img
                src={currentStudent.photoDataUrl}
                alt={`Foto ${displayName}`}
                referrerPolicy="no-referrer"
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-slate-200/80 dark:border-white/15 shadow-xs"
              />
            ) : (
              <div
                aria-label={`Avatar ${displayName}`}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.15] border-2 border-[#C81E1E]/25 dark:border-[#E5B94C]/35 flex items-center justify-center text-xl font-bold text-[#B91C1C] dark:text-[#E5B94C]"
              >
                {getInitials(displayName)}
              </div>
            )}
          </div>
        </div>

        {/* 3 Kartu Ringkasan (Tersimpan di Bawah Foto & Profil) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Level Saat Ini Pill */}
          <div className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">
              Level Aktif
            </p>
            <p className="mt-0.5 text-lg font-bold font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
              {currentStudent?.graduated
                ? 'Lulus 10/10'
                : `Level ${studentActiveLevel} / ${MAX_LEVEL}`}
            </p>
          </div>

          {/* Persentase Absensi dari Data Login Siswa */}
          <div className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-neutral-400 flex items-center gap-1">
              <CalendarCheck className="w-3 h-3" />
              <span>Absensi Login</span>
            </p>
            <p className="mt-0.5 text-lg font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
              {currentStudent ? (
                <>
                  <span className="text-emerald-700 dark:text-emerald-400">
                    {attendanceStats.percentage}%
                  </span>{' '}
                  <span className="text-xs font-medium text-slate-400 dark:text-neutral-500">
                    ({attendanceStats.attendedSessions}×)
                  </span>
                </>
              ) : (
                <span className="text-sm font-semibold text-slate-500 dark:text-neutral-400">
                  Mode Uji
                </span>
              )}
            </p>
          </div>

          {/* Rekap Singkat Skor Mengetik Tertinggi (WPM & Skor %) */}
          <div className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-neutral-400 flex items-center gap-1">
              <Keyboard className="w-3 h-3" />
              <span>
                {isTypingScored
                  ? 'Skor Mengetik Tertinggi'
                  : 'Pemanasan Mengetik'}
              </span>
            </p>
            <p className="mt-0.5 text-lg font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
              {!isTypingScored ? (
                <span className="text-sm font-semibold text-slate-600 dark:text-neutral-300">
                  Tutor Dasar (Tanpa Skor)
                </span>
              ) : bestTypingWpm !== null && bestTypingScore !== null ? (
                <>
                  {bestTypingWpm}{' '}
                  <span className="text-xs font-semibold text-slate-400">
                    WPM
                  </span>{' '}
                  <span className="text-slate-300 dark:text-neutral-600">
                    ·
                  </span>{' '}
                  <span className="text-[#C81E1E] dark:text-[#E5B94C]">
                    {bestTypingScore}%
                  </span>
                </>
              ) : (
                <span className="text-sm font-medium text-slate-400 dark:text-neutral-500">
                  Belum ada sesi
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Progress Bar Kelulusan Level (Target Minimal 90%) */}
        <div className="pt-4 border-t border-slate-100 dark:border-white/[0.07] space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                {activeScore}%
              </span>
              <span className="text-xs text-slate-500 dark:text-neutral-400">
                Progress kelulusan Level {studentActiveLevel}
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums text-[#B45309] dark:text-[#E5B94C]">
              <Award className="w-3.5 h-3.5" />
              <span>Target Minimal {PASSING_SCORE_THRESHOLD}%</span>
            </span>
          </div>

          <div className="relative h-3 w-full rounded-full bg-slate-100 dark:bg-[#131314]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isPassing
                  ? 'bg-[#C48A14] dark:bg-[#E5B94C]'
                  : 'bg-[#C81E1E] dark:bg-[#EF5350]'
              }`}
              style={{ width: `${Math.min(100, activeScore)}%` }}
            />
            <div
              className="absolute -top-1 -bottom-1 w-0.5 bg-slate-900/60 dark:bg-white/75 rounded-full"
              style={{ left: `${PASSING_SCORE_THRESHOLD}%` }}
              title={`Ambang batas lulus ${PASSING_SCORE_THRESHOLD}%`}
            />
          </div>

          <p className="text-xs font-medium">
            {!currentStudent ? (
              <span className="text-slate-500 dark:text-neutral-400">
                Mulai sesi pemanasan mengetik 10 menit di bawah, lalu lanjutkan ke materi praktik.
              </span>
            ) : currentStudent.graduated ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Seluruh 11 Level (Level 0–10 · 144 Pertemuan) telah terverifikasi lulus oleh Mentor.
              </span>
            ) : isPassing ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Skor memenuhi target minimal ≥{PASSING_SCORE_THRESHOLD}% — siap diverifikasi naik ke Level{' '}
                {Math.min(MAX_LEVEL, currentStudent.level + 1)} oleh Mentor.
              </span>
            ) : (
              <span className="text-slate-500 dark:text-neutral-400 tabular-nums">
                Butuh +{scoreGap}% lagi untuk mencapai target kelulusan level 90%.
              </span>
            )}
          </p>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* BANNER PERINGATAN PENDING MINGGU LALU (Hanya tampil jika ada pending)  */}
      {/* ===================================================================== */}
      {pendingTasks.length > 0 && (
        <section
          role="alert"
          aria-label="Peringatan Tugas Pending Minggu Lalu"
          className="rounded-2xl bg-amber-50/95 dark:bg-amber-950/30 border border-amber-300/90 dark:border-amber-500/40 p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-500/20 border border-amber-300/70 dark:border-amber-500/35 text-[#B45309] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1.5 min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-[#92400E] dark:text-[#FCD34D]">
                  Perhatian: Kamu Memiliki Tugas Pending dari Minggu Lalu
                </h2>
                <p className="text-xs sm:text-sm text-[#92400E]/90 dark:text-amber-200/85">
                  Selesaikan dan kirim tugas tertunda di bawah ini sebelum melanjutkan ke materi baru:
                </p>
                <ul className="space-y-1 pt-1">
                  {pendingTasks.map((pt) => (
                    <li
                      key={`pending-${pt.level}-${pt.stepIndex}`}
                      className="text-xs font-medium text-[#78350F] dark:text-amber-100 flex items-start gap-2"
                    >
                      <span className="font-mono font-bold text-[#B45309] dark:text-[#E5B94C] shrink-0">
                        • Level {pt.level} — Tugas {pt.stepIndex + 1}:
                      </span>
                      <span className="truncate">{pt.taskText}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={handleJumpToPendingTask}
              className="h-11 px-5 rounded-xl bg-[#D97706] hover:bg-[#B45309] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-center"
            >
              <span>Selesaikan Tugas Pending Sekarang</span>
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* LEVEL SELECTOR STRIP (Di Atas Latihan Mengetik)                       */}
      {/* ===================================================================== */}
      <section
        aria-label="Pilih Level Materi dan Latihan"
        className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 sm:p-6 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-500 dark:text-neutral-400">
            Ruang Materi &amp; Latihan Praktik (Level 0–10 · 144 Pertemuan)
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {onOpenLibrary && (
              <button
                type="button"
                onClick={onOpenLibrary}
                className="text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer"
              >
                Buka Digital Library &amp; Bank Prompt →
              </button>
            )}
            <span className="text-slate-400 dark:text-neutral-500 tabular-nums">
              Ritme Sesi 60 Menit · Kode L0-P1 s.d. L10-P144
            </span>
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Pilih Level Praktik"
        >
          {CURRICULUM_LEVELS.map((lvl) => {
            const selected = lvl.level === effectiveViewingLevel;
            const isStudentCurrent = lvl.level === studentActiveLevel;
            const isFutureLocked =
              !hasFullTestAccess &&
              !currentStudent?.graduated &&
              lvl.level > studentActiveLevel;
            return (
              <button
                key={lvl.id}
                type="button"
                role="tab"
                aria-selected={selected}
                disabled={isFutureLocked}
                title={
                  isFutureLocked
                    ? `Level ${lvl.level} terkunci — selesaikan Level ${studentActiveLevel} terlebih dahulu`
                    : `Buka Level ${lvl.level}`
                }
                onClick={() => {
                  if (!isFutureLocked) setViewingLevel(lvl.level);
                }}
                className={`h-9 px-3.5 rounded-xl text-xs font-semibold font-mono tabular-nums border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                  isFutureLocked
                    ? 'bg-slate-100 dark:bg-[#131314]/60 text-slate-400 dark:text-neutral-600 border-slate-200/70 dark:border-white/[0.05] cursor-not-allowed opacity-70'
                    : selected
                      ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C] cursor-pointer'
                      : isStudentCurrent
                        ? 'bg-white dark:bg-[#1E1F20] text-[#C81E1E] dark:text-[#E5B94C] border-[#C81E1E]/40 dark:border-[#E5B94C]/45 cursor-pointer'
                        : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20 cursor-pointer'
                }`}
              >
                {isFutureLocked && <Lock className="w-3 h-3" />}
                <span>
                  L{lvl.level}
                  {isStudentCurrent ? ' · Aktif' : ''}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. RUANG KARTU ALUR KETIK & TUGAS PRAKTIK (GRID 2 KOLOM RINGAN)      */}
      {/* ===================================================================== */}
      <section
        id="materi-praktik-section"
        ref={practiceSectionRef}
        aria-labelledby="materi-praktik-heading"
        className="scroll-mt-24 bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-7"
      >
        {/* Active/Selected Level Header (Tanpa Tombol Buka Lembar Praktik) */}
        <div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-slate-500 dark:text-neutral-400">
              <span className="font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
                Level {displayedLevel.level} / {MAX_LEVEL}
              </span>
              <span aria-hidden="true">·</span>
              <span>{displayedLevel.semesterTag}</span>
              <span aria-hidden="true">·</span>
              <span>{displayedLevel.toolName}</span>
            </div>
            <h2
              id="materi-praktik-heading"
              className="text-xl sm:text-2xl font-bold tracking-tight text-[#1E293B] dark:text-white"
            >
              {displayedLevel.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 max-w-3xl">
              {displayedLevel.summarySkill}
            </p>
          </div>
        </div>

        {/* Alur Kartu 2 Kolom per Tahap: Kiri (TYPE 10M / 5M) -> Kanan (TASK / PROJECT) */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h3 className="text-sm font-semibold text-[#1E293B] dark:text-white">
                Alur Kartu Latihan Level {displayedLevel.level}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                Klik kartu <strong className="text-[#B45309] dark:text-[#E5B94C]">kuning</strong> untuk mulai mengetik atau mengerjakan tugas. Kartu berubah <strong className="text-emerald-700 dark:text-emerald-400">hijau</strong> otomatis setelah selesai.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/30">
                <CheckCircle2 className="w-3 h-3" />
                Hijau · Selesai
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/35 text-[#B45309] dark:text-[#E5B94C] border border-amber-300/80 dark:border-[#E5B94C]/35">
                <Clock className="w-3 h-3" />
                Kuning · Aktif / Belum Selesai
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#131314] text-slate-500 dark:text-neutral-400 border border-slate-200/80 dark:border-white/10">
                <Lock className="w-3 h-3" />
                Abu-abu · Terkunci
              </span>
            </div>
          </div>

          {displayedLevel.level >= 1 && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.09] px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1.5">
                  <MonitorPlay className="w-3.5 h-3.5" />
                  <span>
                    {displayedLevel.level === 1
                      ? 'Pendukung Level 1 Pertengahan (ZIP, Ukuran Kertas, PDF & Printer)'
                      : `Referensi Visual Level ${displayedLevel.level} (Opsional · Tidak Mengubah Nilai)`}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-neutral-300">
                  Buka simulasi interaktif perangkat PC/printer/flashdisk (16 animasi) &amp; panduan cepat Windows, Manajemen File, PDF, serta MS Office (165 topik).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuickGuideModal({ open: true, tab: 'simulations' })}
                  className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MonitorPlay className="w-3.5 h-3.5" />
                  <span>16 Simulasi PC</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQuickGuideModal({ open: true, tab: 'guides' })}
                  className="h-8 px-3 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/15 hover:border-emerald-500/50 text-[#1E293B] dark:text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>165 Panduan Cepat</span>
                </button>
              </div>
            </div>
          )}

          {flags.learningSystem && (() => {
            const isUploadingAny = Object.values(uploadingTaskKeys).some(Boolean);
            const isProcessingAny = Object.values(processingCaptureTaskKeys).some(Boolean);
            const activeRec = recommendLearningStep({
              student: currentStudent,
              studentScopeKey: advStudentScope,
              displayedLevel: displayedLevel.level,
              hasFullAccess: hasFullTestAccess,
              virtualLabEnabled: flags.virtualLab,
              openedTaskKey:
                activeAdvancedLabTask?.taskKey ??
                activeCaptureModal?.taskKey ??
                null,
              requestedHelpOnTask: Boolean(
                activeAdvancedLabTask &&
                  currentStudent?.helpRequest?.code ===
                    activeAdvancedLabTask.task.code
              ),
              sessionHintTaskKey,
              repeatedExampleMistakeTaskKey,
              dismissedKeys: dismissedLearningKeys,
              suppressDuringActiveWork:
                Boolean(activeTypingModal) ||
                isUploadingAny ||
                isProcessingAny ||
                isQuizInProgress ||
                Boolean(activeL0ProjectTask) ||
                Boolean(activeL1ProjectTask) ||
                Boolean(activeL2ProjectTask) ||
                Boolean(activeL3ProjectTask) ||
                Boolean(activeAdvancedProjectTask) ||
                Boolean(activeAdvancedLabTask) ||
                Boolean(activeCaptureModal) ||
                Boolean(activeReadOnlyHelp),
            });
            if (!activeRec) return null;

            const handleSuggestionAction = (rec: LearningRecommendation) => {
              if (rec.targetKind === 'open-readonly-help') {
                readOnlyReturnFocusRef.current =
                  document.activeElement instanceof HTMLElement
                    ? document.activeElement
                    : null;
                setActiveReadOnlyHelp({
                  level: rec.level,
                  taskKey: rec.taskKey,
                  code: rec.code,
                  returnToQuiz: rec.priority === 3,
                });
                return;
              }
              if (rec.targetKind === 'open-active-modal') {
                const parsedStep = Number(rec.taskKey.split('-S')[1] ?? 0);
                openTaskByLevelAndStep(
                  rec.level,
                  parsedStep,
                  rec.action === 'practice' && flags.virtualLab
                );
                return;
              }
              if (rec.targetKind === 'open-quiz-review') {
                setViewingLevel(rec.level);
                window.setTimeout(() => {
                  const quizEl = document.getElementById(`level-quiz-L${rec.level}`);
                  quizEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 80);
                return;
              }
              if (rec.targetKind === 'resume-pending') {
                setViewingLevel(rec.level);
                setHighlightedTaskKey(rec.taskKey);
                window.setTimeout(() => {
                  const el = document.getElementById(`task-card-${rec.taskKey}`);
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  } else {
                    practiceSectionRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    });
                  }
                }, 80);
                window.setTimeout(() => setHighlightedTaskKey(null), 2400);
              }
            };

            return (
              <LearningSuggestionBanner
                recommendation={activeRec}
                onPrimaryAction={handleSuggestionAction}
                onDismiss={(rec) =>
                  setDismissedLearningKeys((prev) =>
                    prev.includes(rec.dismissalKey)
                      ? prev
                      : [...prev, rec.dismissalKey]
                  )
                }
              />
            );
          })()}

          <div className="space-y-3">
            {flags.foundationHelp && displayedLevel.level === 0 && (
              <BeginnerIntroTriggerBanner
                onOpenModal={() => setShowBeginnerIntroModal(true)}
              />
            )}
            {(() => {
              const coreTasks: PracticeTaskItem[] =
                displayedLevel.practiceTasks ??
                displayedLevel.practiceSteps.map<PracticeTaskItem>((step) => ({
                  text: step,
                  mode: displayedLevel.practiceUrl ? 'drive' : 'local',
                  submissionType: 'url',
                  driveCopyUrl: displayedLevel.practiceUrl,
                }));

              interface LevelCardRow {
                stepIndex: number;
                taskKey: string;
                isProject: boolean;
                shortTitle: string;
                badgeCode: string;
                description: string;
                typingMinutes: number;
                task?: PracticeTaskItem;
                deliverables?: string[];
              }

              const levelRows: LevelCardRow[] = coreTasks.map((task, idx) => ({
                stepIndex: idx,
                taskKey: `L${displayedLevel.level}-S${idx}`,
                isProject: false,
                shortTitle: `CARD TASK ${idx + 1} · LEVEL ${displayedLevel.level}`,
                badgeCode: task.code ?? `L${displayedLevel.level}-P${idx + 1}`,
                description: task.text,
                typingMinutes: idx === 0 ? 10 : 5,
                task,
              }));

              if (displayedLevel.continuationProject) {
                const projIdx = coreTasks.length;
                levelRows.push({
                  stepIndex: projIdx,
                  taskKey: `L${displayedLevel.level}-S${projIdx}`,
                  isProject: true,
                  shortTitle: `CARD PROJECT · LEVEL ${displayedLevel.level}`,
                  badgeCode:
                    displayedLevel.level === 3
                      ? 'Ujian Tahun 1'
                      : `Project L${displayedLevel.level}`,
                  description: `${displayedLevel.continuationProject.title} — ${displayedLevel.continuationProject.brief}`,
                  typingMinutes: 5,
                  deliverables: displayedLevel.continuationProject.deliverables,
                });
              }

              const levelAlreadyPassed =
                Boolean(currentStudent?.graduated) ||
                displayedLevel.level < studentActiveLevel;

              const openTaskForRow = (row: LevelCardRow) => {
                const taskTitle = row.isProject
                  ? `Project Lanjutan: ${displayedLevel.continuationProject?.title ?? ''}`
                  : (row.task?.text ?? row.shortTitle);

                if (currentStudent) {
                  onStartTask(currentStudent.id, {
                    level: displayedLevel.level,
                    stepIndex: row.stepIndex,
                    taskText: taskTitle,
                  });
                } else {
                  const now = new Date().toISOString();
                  setLocalSubmissions((prev) => {
                    const cur = normalizeTaskStatus(prev[row.taskKey]?.status);
                    const nextStatus =
                      cur === 'siap_dinilai' ||
                      cur === 'lulus' ||
                      cur === 'pending_minggu_lalu'
                        ? cur
                        : 'sedang_dikerjakan';
                    return {
                      ...prev,
                      [row.taskKey]: {
                        level: displayedLevel.level,
                        stepIndex: row.stepIndex,
                        taskText: taskTitle,
                        status: nextStatus,
                        startedAt: prev[row.taskKey]?.startedAt ?? now,
                        submittedAt: prev[row.taskKey]?.submittedAt,
                        captureDataUrl: prev[row.taskKey]?.captureDataUrl,
                        driveFileUrl: prev[row.taskKey]?.driveFileUrl,
                        driveFolderUrl: prev[row.taskKey]?.driveFolderUrl,
                      },
                    };
                  });
                }

                if (row.isProject) {
                  const payload = {
                    taskKey: row.taskKey,
                    stepIndex: row.stepIndex,
                    taskText: taskTitle,
                  };
                  if (displayedLevel.level === 0) {
                    setActiveL0ProjectTask(payload);
                  } else if (displayedLevel.level === 1) {
                    setActiveL1ProjectTask(payload);
                  } else if (displayedLevel.level === 2) {
                    setActiveL2ProjectTask(payload);
                  } else if (displayedLevel.level === 3) {
                    setActiveL3ProjectTask(payload);
                  } else if (displayedLevel.level >= 4) {
                    setActiveAdvancedProjectTask({
                      ...payload,
                      level: displayedLevel.level,
                      projectTitle:
                        displayedLevel.continuationProject?.title ?? taskTitle,
                      projectBrief:
                        displayedLevel.continuationProject?.brief ?? '',
                      deliverables: row.deliverables ?? [],
                    });
                  } else {
                    setActiveCaptureModal({
                      taskKey: row.taskKey,
                      stepIndex: row.stepIndex,
                      taskText: taskTitle,
                      code: row.badgeCode,
                      isProject: true,
                      deliverables: row.deliverables,
                    });
                  }
                  return;
                }

                const task = row.task!;
                if (task.interactiveModule === 'ipo-simulator') {
                  setActiveIpoTask({
                    taskKey: row.taskKey,
                    stepIndex: row.stepIndex,
                    task,
                  });
                } else if (task.interactiveModule === 'thinking-lab') {
                  setActiveThinkingTask({
                    taskKey: row.taskKey,
                    stepIndex: row.stepIndex,
                    task,
                  });
                } else if (task.interactiveModule === 'algorithm-lab') {
                  setActiveAlgoTask({
                    taskKey: row.taskKey,
                    stepIndex: row.stepIndex,
                    task,
                  });
                } else if (task.level1Module) {
                  setActiveLevel1Task({
                    taskKey: row.taskKey,
                    stepIndex: row.stepIndex,
                    task,
                  });
                } else if (task.level2Module) {
                  setActiveLevel2Task({
                    taskKey: row.taskKey,
                    stepIndex: row.stepIndex,
                    task,
                  });
                } else if (task.readingMaterial) {
                  setActiveReadingTask({
                    taskKey: row.taskKey,
                    stepIndex: row.stepIndex,
                    task,
                  });
                } else if (displayedLevel.level >= 4) {
                  setActiveAdvancedLabTask({
                    taskKey: row.taskKey,
                    stepIndex: row.stepIndex,
                    level: displayedLevel.level,
                    task,
                  });
                } else {
                  setActiveCaptureModal({
                    taskKey: row.taskKey,
                    stepIndex: row.stepIndex,
                    taskText: task.text,
                    code: task.code ?? row.badgeCode,
                    driveCopyUrl: task.driveCopyUrl,
                    quickGuide: task.quickGuide,
                    taskRef: task,
                  });
                }
              };

              return levelRows.map((row, idx) => {
                const submission =
                  currentStudent?.taskSubmissions?.[row.taskKey] ??
                  localSubmissions[row.taskKey];
                const normalizedStatus = normalizeTaskStatus(submission?.status);

                let firstBlockedNumber: number | null = null;
                if (!levelAlreadyPassed && idx > 0) {
                  for (let prevIdx = 0; prevIdx < idx; prevIdx++) {
                    const prevKey = `L${displayedLevel.level}-S${prevIdx}`;
                    const prevSub =
                      currentStudent?.taskSubmissions?.[prevKey] ??
                      localSubmissions[prevKey];
                    if (normalizeTaskStatus(prevSub?.status) !== 'lulus') {
                      firstBlockedNumber = prevIdx + 1;
                      break;
                    }
                  }
                }

                const isRowUnlocked = firstBlockedNumber === null;
                const isTaskGreen = levelAlreadyPassed || normalizedStatus === 'lulus';
                const isTaskInactive = !hasFullTestAccess && isTaskGreen;

                const isTypeDone =
                  isTaskGreen ||
                  normalizedStatus === 'siap_dinilai' ||
                  normalizedStatus === 'sedang_dikerjakan' ||
                  Boolean(
                    currentStudent?.typingCompletedKeys?.includes(row.taskKey)
                  ) ||
                  localTypingDoneKeys.includes(row.taskKey);
                const isTypeInactive = !hasFullTestAccess && isTypeDone;
                const isTypeUnlocked = isRowUnlocked;

                const isTaskLockedByFlow =
                  !levelAlreadyPassed && (!isRowUnlocked || !isTypeDone);
                const isHighlighted = highlightedTaskKey === row.taskKey;

                const typeCardStyle = isTypeDone
                  ? 'bg-emerald-50/85 dark:bg-emerald-950/25 border-emerald-400/80 dark:border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
                  : !isTypeUnlocked
                    ? 'bg-slate-200/75 dark:bg-[#161922] border-dashed border-slate-300 dark:border-slate-700/80 text-slate-500 dark:text-slate-500 cursor-not-allowed'
                    : 'bg-amber-50/90 dark:bg-amber-950/35 border-amber-400 dark:border-[#E5B94C] hover:border-amber-500 dark:hover:border-[#FCD34D] ring-1 ring-amber-400/25 cursor-pointer shadow-xs';

                const taskCardStyle = isTaskGreen
                  ? 'bg-emerald-50/85 dark:bg-emerald-950/25 border-emerald-400/80 dark:border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
                  : isTaskLockedByFlow
                    ? 'bg-slate-200/75 dark:bg-[#161922] border-dashed border-slate-300 dark:border-slate-700/80 text-slate-500 dark:text-slate-500 cursor-not-allowed'
                    : isHighlighted
                      ? 'bg-amber-100 dark:bg-amber-950/50 border-amber-500 dark:border-[#FCD34D] ring-2 ring-amber-400/45 cursor-pointer shadow-xs'
                      : 'bg-amber-50/90 dark:bg-amber-950/35 border-amber-400 dark:border-[#E5B94C] hover:border-amber-500 dark:hover:border-[#FCD34D] ring-1 ring-amber-400/25 cursor-pointer shadow-xs';

                return (
                  <div
                    key={row.taskKey}
                    id={`task-card-${row.taskKey}`}
                    className="space-y-2"
                  >
                    {flags.foundationHelp &&
                      displayedLevel.level <= 3 &&
                      isRowUnlocked &&
                      !isTaskGreen && (
                        <FoundationHelp
                          sessionCode={
                            row.isProject
                              ? `L${displayedLevel.level}-PROJECT`
                              : row.badgeCode
                          }
                          studentScopeKey={advStudentScope}
                          defaultOpen={false}
                          compact
                        />
                      )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* KIRI: CARD TYPE 10 M / 5 M */}
                    <button
                      type="button"
                      disabled={isTypeInactive || !isTypeUnlocked}
                      onClick={() => {
                        if (isTypeInactive || !isTypeUnlocked) return;
                        setActiveTypingModal({
                          taskKey: row.taskKey,
                          stepIndex: row.stepIndex,
                          stepNumber: row.stepIndex + 1,
                          taskTitle: row.isProject
                            ? `Project Level ${displayedLevel.level}`
                            : `Task ${row.stepIndex + 1} · Level ${displayedLevel.level}`,
                          durationSeconds: row.typingMinutes * 60,
                          durationMinutes: row.typingMinutes,
                          level: displayedLevel.level,
                          openTaskAfter: () => openTaskForRow(row),
                        });
                      }}
                      className={`text-left rounded-2xl border p-4 sm:p-5 flex items-center justify-between gap-3 transition-all ${typeCardStyle} ${
                        isTypeInactive ? 'cursor-not-allowed opacity-85' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                            isTypeDone
                              ? 'bg-emerald-100 dark:bg-emerald-950/50 border-emerald-300/80 dark:border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                              : !isTypeUnlocked
                                ? 'bg-slate-300/70 dark:bg-slate-800/90 border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                                : 'bg-white dark:bg-[#1E1F20] border-amber-300 dark:border-[#E5B94C]/50 text-[#B45309] dark:text-[#E5B94C]'
                          }`}
                        >
                          {isTypeDone ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : !isTypeUnlocked ? (
                            <Lock className="w-4 h-4" />
                          ) : (
                            <Keyboard className="w-5 h-5" />
                          )}
                        </span>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`text-xs font-mono font-bold tracking-wide uppercase ${
                                !isTypeDone && !isTypeUnlocked
                                  ? 'text-slate-500 dark:text-slate-400'
                                  : ''
                              }`}
                            >
                              CARD TYPE {row.typingMinutes} M · 1. Latihan mengetik ({row.typingMinutes} mnt)
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold ${
                                !isTypeDone && !isTypeUnlocked
                                  ? 'bg-slate-300/60 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                  : 'bg-white/75 dark:bg-black/25'
                              }`}
                            >
                              Level {displayedLevel.level}
                            </span>
                          </div>
                          <p
                            className={`text-xs ${
                              !isTypeDone && !isTypeUnlocked
                                ? 'text-slate-500 dark:text-slate-500'
                                : 'opacity-90'
                            }`}
                          >
                            {isTypeDone
                              ? `1. Latihan mengetik (${row.typingMinutes} menit) selesai · Nonaktif`
                              : !isTypeUnlocked
                                ? `Selesaikan Task ${firstBlockedNumber} dulu untuk membuka`
                                : !isTypingScoredLevel(displayedLevel.level)
                                  ? `1. Latihan mengetik ${row.typingMinutes} menit sebelum buka tugas (kecepatan belum dinilai)`
                                  : `1. Latihan mengetik ${row.typingMinutes} menit sebelum membuka ${row.isProject ? 'Proyek akhir' : `Task ${idx + 1}`}`}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                          isTypeDone
                            ? 'bg-emerald-600 text-white'
                            : !isTypeUnlocked
                              ? 'bg-slate-300/80 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                              : 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
                        }`}
                      >
                        {isTypeDone ? (
                          'Selesai ✓'
                        ) : !isTypeUnlocked ? (
                          <>
                            <Lock className="w-3 h-3" />
                            <span>Terkunci</span>
                          </>
                        ) : (
                          'Mulai Ketik →'
                        )}
                      </span>
                    </button>

                    {/* KANAN: CARD TASK / PROJECT */}
                    <button
                      type="button"
                      disabled={isTaskInactive || isTaskLockedByFlow}
                      onClick={() => {
                        if (isTaskInactive || isTaskLockedByFlow) return;
                        openTaskForRow(row);
                      }}
                      className={`text-left rounded-2xl border p-4 sm:p-5 flex items-center justify-between gap-3 transition-all ${taskCardStyle} ${
                        isTaskInactive ? 'cursor-not-allowed opacity-85' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                            isTaskGreen
                              ? 'bg-emerald-100 dark:bg-emerald-950/50 border-emerald-300/80 dark:border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                              : isTaskLockedByFlow
                                ? 'bg-slate-300/70 dark:bg-slate-800/90 border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                                : 'bg-white dark:bg-[#1E1F20] border-amber-300 dark:border-[#E5B94C]/50 text-[#C81E1E] dark:text-[#E5B94C]'
                          }`}
                        >
                          {isTaskGreen ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : isTaskLockedByFlow ? (
                            <Lock className="w-4 h-4" />
                          ) : row.isProject ? (
                            <FolderKanban className="w-5 h-5" />
                          ) : (
                            <BookOpen className="w-5 h-5" />
                          )}
                        </span>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`text-xs font-mono font-bold tracking-wide uppercase ${
                                isTaskLockedByFlow
                                  ? 'text-slate-500 dark:text-slate-400'
                                  : ''
                              }`}
                            >
                              {row.shortTitle} · {row.isProject ? '2. Proyek akhir' : '2. Tugas praktik'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold ${
                                isTaskLockedByFlow
                                  ? 'bg-slate-300/60 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                  : 'bg-white/75 dark:bg-black/25'
                              }`}
                            >
                              {row.badgeCode}
                            </span>
                          </div>
                          <p
                            className={`text-xs font-medium line-clamp-2 ${
                              isTaskLockedByFlow
                                ? 'text-slate-500 dark:text-slate-500'
                                : 'text-[#1E293B] dark:text-[#E3E3E3]'
                            }`}
                          >
                            {row.description}
                          </p>
                          <p
                            className={`text-[11px] ${
                              isTaskLockedByFlow
                                ? 'text-slate-500/90 dark:text-slate-500'
                                : 'opacity-85'
                            }`}
                          >
                            {isTaskGreen
                              ? 'Lulus Terverifikasi (≥90%) · Nonaktif'
                              : !isRowUnlocked
                                ? `Menunggu Task ${firstBlockedNumber} selesai & terverifikasi Mentor`
                                : isTaskLockedByFlow
                                  ? `Selesaikan Type ${row.typingMinutes} M di kiri untuk membuka tugas ini`
                                  : submission?.projectEvidence?.storageConfirmed ===
                                      false
                                    ? 'Tersimpan lokal · Belum tersinkron ke server Mentor'
                                    : normalizedStatus === 'siap_dinilai'
                                      ? `Sudah dikirim (${formatClockTime(submission?.submittedAt)}) · Menunggu Verifikasi Mentor`
                                    : normalizedStatus === 'pending_minggu_lalu'
                                      ? 'Pending Minggu Lalu · Klik untuk segera lanjutkan'
                                      : normalizedStatus === 'sedang_dikerjakan'
                                        ? 'Sedang dikerjakan · Klik untuk lanjutkan'
                                        : 'Terbuka · Klik untuk mengerjakan'}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                          isTaskGreen
                            ? 'bg-emerald-600 text-white'
                            : isTaskLockedByFlow
                              ? 'bg-slate-300/80 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                              : 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
                        }`}
                      >
                        {isTaskGreen ? (
                          'Lulus ✓'
                        ) : isTaskLockedByFlow ? (
                          <>
                            <Lock className="w-3 h-3" />
                            <span>Terkunci</span>
                          </>
                        ) : normalizedStatus === 'siap_dinilai' ? (
                          'Lihat / Ubah'
                        ) : (
                          '2. Buka tugas →'
                        )}
                      </span>
                    </button>
                  </div>
                  </div>
                );
              });
            })()}
          </div>

          {Object.keys(submissionNotices).length > 0 && (
            <div className="space-y-1 pt-1">
              {Object.entries(submissionNotices).map(([k, msg]) => (
                <p
                  key={k}
                  className="text-xs font-medium text-emerald-700 dark:text-emerald-400"
                >
                  {k}: {msg}
                </p>
              ))}
            </div>
          )}

          {/* Video Tutorial YouTube Mencetak Dokumen (Level 1 — Pengganti Tugas 11 & 12) */}
          {displayedLevel.level === 1 && (
            <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C]">
                    <PlayCircle className="w-3.5 h-3.5" />
                    <span>Video Tutorial YouTube · Mencetak Dokumen</span>
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-[#1E293B] dark:text-white">
                    Panduan Cara Print / Mencetak Dokumen Word &amp; PDF Agar Rapi dan Tidak Terpotong
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-neutral-300">
                    Tonton video panduan berikut untuk memahami langkah cetak dokumen dari komputer ke printer fisik.
                  </p>
                </div>

                <a
                  href="https://www.youtube.com/watch?v=Wc3GpV0AMfk"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-[11px] font-semibold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5 shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                  <span>Buka di YouTube</span>
                </a>
              </div>

              <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-200/80 dark:border-white/10 bg-black">
                <iframe
                  loading="lazy"
                  className="w-full h-full"
                  src="https://www.youtube.com/embed/Wc3GpV0AMfk"
                  title="Tutorial Cara Print atau Cetak Dokumen"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-neutral-400">
                <span>
                  Alternatif video:{' '}
                  <a
                    href="https://www.youtube.com/watch?v=kXZOWCLxfbI"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline"
                  >
                    Cara Print Dokumen Microsoft Word untuk Pemula
                  </a>
                </span>
              </div>
            </div>
          )}

          {/* Kuis Evaluasi Akhir Level (15 Soal Pilihan Ganda A-D) */}
          {(() => {
            const coreTasks =
              displayedLevel.practiceTasks ??
              displayedLevel.practiceSteps.map<PracticeTaskItem>((s) => ({
                text: s,
                mode: displayedLevel.practiceUrl ? 'drive' : 'local',
                submissionType: 'url',
              }));
            const totalRequiredSteps = displayedLevel.continuationProject
              ? coreTasks.length + 1
              : coreTasks.length;

            const levelAlreadyPassed =
              Boolean(currentStudent?.graduated) ||
              displayedLevel.level < studentActiveLevel;

            let allStepsDone = true;
            let approvedCount = 0;
            let submittedWaitingCount = 0;
            for (let sIdx = 0; sIdx < totalRequiredSteps; sIdx++) {
              const k = `L${displayedLevel.level}-S${sIdx}`;
              const st = normalizeTaskStatus(
                (currentStudent?.taskSubmissions?.[k] ?? localSubmissions[k])
                  ?.status
              );
              if (st === 'lulus') {
                approvedCount += 1;
              } else if (st === 'siap_dinilai') {
                submittedWaitingCount += 1;
              } else {
                allStepsDone = false;
              }
            }

            const hasQuiz = displayedLevel.level !== 3;
            const isQuizLocked =
              !hasFullTestAccess && !levelAlreadyPassed && !allStepsDone;

            const savedQuiz =
              currentStudent?.quizResults?.[displayedLevel.level] ??
              localQuizResults[displayedLevel.level];

            const isQuizPassed = hasQuiz
              ? Boolean(savedQuiz && savedQuiz.score >= QUIZ_PASSING_SCORE)
              : true;
            const isLevelCompletedAndPassed = allStepsDone && isQuizPassed;
            const isLastLevel = displayedLevel.level >= MAX_LEVEL;
            const nextLevel = Math.min(MAX_LEVEL, displayedLevel.level + 1);
            const isLocallyAdvanced = localGraduatedLevels.includes(
              displayedLevel.level
            );

            const handleProceedNextLevel = () => {
              if (
                currentStudent &&
                !currentStudent.graduated &&
                displayedLevel.level === currentStudent.level &&
                onAdvanceNextLevel
              ) {
                onAdvanceNextLevel(currentStudent.id);
                setViewingLevel(nextLevel);
              } else {
                setLocalGraduatedLevels((prev) =>
                  prev.includes(displayedLevel.level)
                    ? prev
                    : [...prev, displayedLevel.level]
                );
                if (!isLastLevel) {
                  setViewingLevel(nextLevel);
                }
              }
              window.setTimeout(() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }, 80);
            };

            return (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1E1F20] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#1E293B] dark:text-white">
                    Status Tugas Level {displayedLevel.level} ({totalRequiredSteps} item)
                  </span>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-500/25">
                      Disetujui Mentor: {levelAlreadyPassed ? totalRequiredSteps : approvedCount}/{totalRequiredSteps}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/35 text-[#B45309] dark:text-[#E5B94C] border border-amber-200/70 dark:border-[#E5B94C]/30">
                      Terkirim (Menunggu Nilai): {levelAlreadyPassed ? 0 : submittedWaitingCount}
                    </span>
                  </div>
                </div>

                {hasQuiz && (
                  <LevelQuizPanel
                    level={displayedLevel.level}
                    levelTitle={displayedLevel.title}
                    studentScopeKey={advStudentScope}
                    isLocked={isQuizLocked}
                    lockMessage={`Selesaikan seluruh ${coreTasks.length} Tugas Inti${
                      displayedLevel.continuationProject
                        ? ' dan Project Lanjutan'
                        : ''
                    } Level ${displayedLevel.level} terlebih dahulu untuk membuka Kuis Evaluasi Akhir.`}
                    savedResult={savedQuiz}
                    onBackToTasks={handleScrollToPractice}
                    onQuizActiveChange={setIsQuizInProgress}
                    onCompleteQuiz={(result) => {
                      if (currentStudent) {
                        onSaveQuizResult(currentStudent.id, result);
                      } else {
                        setLocalQuizResults((prev) => ({
                          ...prev,
                          [result.level]: mergeQuizAttempt(
                            prev[result.level],
                            result
                          ),
                        }));
                      }
                      const prevOfficial =
                        currentStudent?.quizResults?.[result.level]?.score ??
                        localQuizResults[result.level]?.score ??
                        0;
                      const highestScore = Math.max(prevOfficial, result.score);
                      if (allStepsDone && highestScore >= QUIZ_PASSING_SCORE) {
                        window.setTimeout(() => {
                          document
                            .getElementById(
                              `level-passed-banner-L${displayedLevel.level}`
                            )
                            ?.scrollIntoView({
                              behavior: 'smooth',
                              block: 'center',
                            });
                        }, 140);
                      }
                    }}
                  />
                )}

                {/* Sistem Deteksi Kelulusan Tahapan Otomatis + Tombol Lanjut Level */}
                {isLevelCompletedAndPassed && (
                  <div
                    id={`level-passed-banner-L${displayedLevel.level}`}
                    className="rounded-2xl border-2 border-emerald-400/80 dark:border-emerald-500/50 bg-emerald-50/85 dark:bg-emerald-950/35 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <Award className="w-5 h-5" />
                      </span>
                      <div className="space-y-1">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                          Sistem Kelulusan Otomatis · Level{' '}
                          {displayedLevel.level} Tuntas
                        </p>
                        <h4 className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white">
                          Selamat! Anda Telah Lulus Level {displayedLevel.level}{' '}
                          — {displayedLevel.title}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                          {hasQuiz ? (
                            <>
                              Seluruh {coreTasks.length} tugas inti
                              {displayedLevel.continuationProject
                                ? ', Project Lanjutan,'
                                : ''}{' '}
                              dan Kuis Evaluasi Akhir (Skor{' '}
                              <strong className="font-mono">
                                {savedQuiz?.score ?? 100}%
                              </strong>
                              ) telah terpenuhi. Anda siap melanjutkan ke tahap
                              berikutnya.
                            </>
                          ) : (
                            <>
                              Seluruh {coreTasks.length} tugas inti serta{' '}
                              <strong>2 Tugas Ujian Kelulusan Tahun Ke-1</strong>{' '}
                              (Spreadsheet &amp; Google Docs) telah tuntas. Anda siap melanjutkan ke Tahun Ke-2 (Level 4).
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={handleScrollToPractice}
                        className="h-11 px-4 rounded-xl border border-emerald-300 dark:border-emerald-500/40 bg-white dark:bg-[#1E1F20] text-emerald-800 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        ← Kembali ke Tugas Level {displayedLevel.level}
                      </button>

                      {levelAlreadyPassed ||
                      (currentStudent?.graduated && isLastLevel) ||
                      (isLastLevel && isLocallyAdvanced) ? (
                        isLastLevel ? (
                          <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Lulus Program Level 0–10</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setViewingLevel(nextLevel);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="h-11 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <span>Lanjut ke Level {nextLevel}</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        )
                      ) : !hasFullTestAccess ? (
                        <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-100 dark:bg-amber-950/50 text-[#B45309] dark:text-[#E5B94C] border border-amber-300/80 dark:border-[#E5B94C]/40 text-xs font-semibold">
                          <Clock className="w-4 h-4" />
                          <span>
                            {isLastLevel
                              ? 'Menunggu Verifikasi Kelulusan Program Level 10 dari Mentor'
                              : `Menunggu Verifikasi Naik Level ${nextLevel} dari Mentor`}
                          </span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={handleProceedNextLevel}
                          className="h-11 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                        >
                          <span>
                            {isLastLevel
                              ? 'Selesaikan Kelulusan Level 10'
                              : `Lanjut ke Level ${nextLevel}`}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {allStepsDone && savedQuiz && !isQuizPassed && (
                  <div className="rounded-xl border border-amber-300/80 dark:border-amber-500/35 bg-amber-50/75 dark:bg-amber-950/30 px-4 py-3 text-xs text-amber-900 dark:text-[#FCD34D]">
                    Skor Kuis Evaluasi Level {displayedLevel.level} saat ini{' '}
                    <strong className="font-mono">{savedQuiz.score}%</strong>{' '}
                    (syarat kelulusan minimal{' '}
                    <strong className="font-mono">
                      {QUIZ_PASSING_SCORE}%
                    </strong>
                    ). Klik{' '}
                    <strong>Kerjakan Ulang Soal Salah</strong> di atas untuk
                    membuka kelulusan dan tombol{' '}
                    <strong>Lanjut ke Level {nextLevel}</strong>.
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* Badge Status Verifikasi Mentor (Read-Only bagi Siswa) */}
        <div className="pt-4 border-t border-slate-100 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div
              role="status"
              aria-readonly="true"
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold select-none ${verificationBadge.tone}`}
            >
              <VerificationIcon className="w-4 h-4 shrink-0" />
              <span>{verificationBadge.label}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Kelulusan level dan pembaruan skor sepenuhnya divalidasi oleh Mentor melalui Panel Mentor.
            </p>
          </div>

          {isMentor && (
            <button
              type="button"
              onClick={onOpenMentorPanel}
              className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] text-xs font-semibold text-[#1E293B] dark:text-neutral-200 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              Validasi di Panel Mentor →
            </button>
          )}
        </div>
      </section>

      {/* Modal Panduan Langkah Cepat (untuk tugas lokal tanpa file Drive / preview panduan) */}
      {activeQuickGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-guide-modal-title"
          onClick={() => setActiveQuickGuide(null)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] p-6 sm:p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.15] text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </span>
                <div>
                  <h3
                    id="quick-guide-modal-title"
                    className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug"
                  >
                    {activeQuickGuide.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                    {activeQuickGuide.subtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveQuickGuide(null)}
                aria-label="Tutup panduan cepat"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-2.5">
              {activeQuickGuide.steps.map((guideStep, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06]"
                >
                  <span className="mt-0.5 w-5 h-5 rounded-md bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-[11px] font-mono font-bold tabular-nums text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-xs sm:text-sm leading-relaxed text-[#1E293B] dark:text-[#E3E3E3]">
                    {guideStep}
                  </span>
                </li>
              ))}
            </ol>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                Setelah selesai praktik, tutup panduan ini lalu tempel screenshot (Ctrl+V) atau unggah bukti di kartu tugas dan klik Kirim.
              </p>
              <div className="flex items-center gap-2 ml-auto">
                {activeQuickGuide.appUrl && (
                  <a
                    href={activeQuickGuide.appUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <span>{activeQuickGuide.appLabel ?? 'Buka Aplikasi'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveQuickGuide(null)}
                  className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-white/[0.04] cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Bahan Bacaan Interaktif (L0–P1, tanpa capture layar) */}
      {activeReadingTask && activeReadingTask.task.readingMaterial && (
        <ReadingTaskModal
          material={activeReadingTask.task.readingMaterial}
          checkedIds={readingCheckedIds[activeReadingTask.taskKey] ?? []}
          quickCheckSelected={
            readingQuickChecks[activeReadingTask.taskKey] ?? null
          }
          typingTarget={
            readingTypingTargets[activeReadingTask.taskKey] ?? ''
          }
          studentScopeKey={advStudentScope}
          onOpenBeginnerIntro={() => setShowBeginnerIntroModal(true)}
          isAlreadySubmitted={(() => {
            const sub =
              currentStudent?.taskSubmissions?.[activeReadingTask.taskKey] ??
              localSubmissions[activeReadingTask.taskKey];
            const st = normalizeTaskStatus(sub?.status);
            return st === 'siap_dinilai' || st === 'lulus';
          })()}
          onToggleParagraph={(paragraphId) => {
            setReadingCheckedIds((prev) => {
              const cur = prev[activeReadingTask.taskKey] ?? [];
              const next = cur.includes(paragraphId)
                ? cur.filter((id) => id !== paragraphId)
                : [...cur, paragraphId];
              return { ...prev, [activeReadingTask.taskKey]: next };
            });
          }}
          onSelectQuickCheck={(optionIndex) => {
            setReadingQuickChecks((prev) => ({
              ...prev,
              [activeReadingTask.taskKey]: optionIndex,
            }));
          }}
          onChangeTypingTarget={(val) => {
            setReadingTypingTargets((prev) => ({
              ...prev,
              [activeReadingTask.taskKey]: val,
            }));
          }}
          onSubmitComplete={(summaryText) => {
            submitReadingCompletion({
              taskKey: activeReadingTask.taskKey,
              stepIndex: activeReadingTask.stepIndex,
              taskText: activeReadingTask.task.text,
              summaryText,
            });
          }}
          onClose={() => setActiveReadingTask(null)}
        />
      )}

      {/* Modal Simulator Arsitektur L0–P2 (Input -> Proses -> Output -> Storage) */}
      {activeIpoTask && (
        <L0P2ArchitectureModal
          completedScenarioIds={
            ipoSimCompletedIds[activeIpoTask.taskKey] ?? []
          }
          deviceAnswers={ipoDeviceAnswers[activeIpoTask.taskKey] ?? {}}
          isAlreadySubmitted={(() => {
            const sub =
              currentStudent?.taskSubmissions?.[activeIpoTask.taskKey] ??
              localSubmissions[activeIpoTask.taskKey];
            const st = normalizeTaskStatus(sub?.status);
            return st === 'siap_dinilai' || st === 'lulus';
          })()}
          onScenarioSimulated={(scenarioId) => {
            setIpoSimCompletedIds((prev) => {
              const cur = prev[activeIpoTask.taskKey] ?? [];
              if (cur.includes(scenarioId)) return prev;
              return {
                ...prev,
                [activeIpoTask.taskKey]: [...cur, scenarioId],
              };
            });
          }}
          onAnswerDevice={(deviceId, stage) => {
            setIpoDeviceAnswers((prev) => ({
              ...prev,
              [activeIpoTask.taskKey]: {
                ...(prev[activeIpoTask.taskKey] ?? {}),
                [deviceId]: stage,
              },
            }));
          }}
          onSubmitComplete={(summaryText) => {
            submitReadingCompletion({
              taskKey: activeIpoTask.taskKey,
              stepIndex: activeIpoTask.stepIndex,
              taskText: activeIpoTask.task.text,
              summaryText,
            });
          }}
          onClose={() => setActiveIpoTask(null)}
        />
      )}

      {/* Modal Lab Computational Thinking L0–P3 (Dekomposisi, Pola & Abstraksi) */}
      {activeThinkingTask && (
        <L0P3ThinkingModal
          progressState={
            thinkingProgressByTask[activeThinkingTask.taskKey] ?? {
              decompMatches: {},
              patternAnswers: {},
              abstractionSelectedIds: [],
            }
          }
          isAlreadySubmitted={(() => {
            const sub =
              currentStudent?.taskSubmissions?.[activeThinkingTask.taskKey] ??
              localSubmissions[activeThinkingTask.taskKey];
            const st = normalizeTaskStatus(sub?.status);
            return st === 'siap_dinilai' || st === 'lulus';
          })()}
          onConnectDecomp={(slotKey, optionId) => {
            setThinkingProgressByTask((prev) => {
              const cur = prev[activeThinkingTask.taskKey] ?? {
                decompMatches: {},
                patternAnswers: {},
                abstractionSelectedIds: [],
              };
              const nextMatches: Record<string, string> = {};
              Object.entries(cur.decompMatches).forEach(([k, val]) => {
                // Keep 1-to-1 connection: clear any previous link for this optionId or target slot
                if (k !== slotKey && val !== optionId) {
                  nextMatches[k] = val;
                }
              });
              if (optionId) {
                nextMatches[slotKey] = optionId;
              }
              return {
                ...prev,
                [activeThinkingTask.taskKey]: {
                  ...cur,
                  decompMatches: nextMatches,
                },
              };
            });
          }}
          onResetDecomp={() => {
            setThinkingProgressByTask((prev) => {
              const cur = prev[activeThinkingTask.taskKey] ?? {
                decompMatches: {},
                patternAnswers: {},
                abstractionSelectedIds: [],
              };
              return {
                ...prev,
                [activeThinkingTask.taskKey]: {
                  ...cur,
                  decompMatches: {},
                },
              };
            });
          }}
          onAnswerPattern={(challengeId, optionIdx) => {
            setThinkingProgressByTask((prev) => {
              const cur = prev[activeThinkingTask.taskKey] ?? {
                decompMatches: {},
                patternAnswers: {},
                abstractionSelectedIds: [],
              };
              return {
                ...prev,
                [activeThinkingTask.taskKey]: {
                  ...cur,
                  patternAnswers: {
                    ...cur.patternAnswers,
                    [challengeId]: optionIdx,
                  },
                },
              };
            });
          }}
          onToggleAbstraction={(optionId) => {
            setThinkingProgressByTask((prev) => {
              const cur = prev[activeThinkingTask.taskKey] ?? {
                decompMatches: {},
                patternAnswers: {},
                abstractionSelectedIds: [],
              };
              const exists = cur.abstractionSelectedIds.includes(optionId);
              return {
                ...prev,
                [activeThinkingTask.taskKey]: {
                  ...cur,
                  abstractionSelectedIds: exists
                    ? cur.abstractionSelectedIds.filter((id) => id !== optionId)
                    : [...cur.abstractionSelectedIds, optionId],
                },
              };
            });
          }}
          onSubmitComplete={(summaryText) => {
            submitReadingCompletion({
              taskKey: activeThinkingTask.taskKey,
              stepIndex: activeThinkingTask.stepIndex,
              taskText: activeThinkingTask.task.text,
              summaryText,
            });
          }}
          onClose={() => setActiveThinkingTask(null)}
        />
      )}

      {/* Modal Lab Algoritma Logika & Evaluasi Level 0 (L0–P4) */}
      {activeAlgoTask && (
        <L0P4AlgorithmModal
          progressState={
            algoProgressByTask[activeAlgoTask.taskKey] ?? {
              precisionAnswers: {},
              executedAlgoIds: [],
            }
          }
          completedPreTasksCount={[0, 1, 2].filter((stepIdx) => {
            const k = `L0-S${stepIdx}`;
            const sub =
              currentStudent?.taskSubmissions?.[k] ?? localSubmissions[k];
            const st = normalizeTaskStatus(sub?.status);
            return st === 'siap_dinilai' || st === 'lulus';
          }).length}
          isAlreadySubmitted={(() => {
            const sub =
              currentStudent?.taskSubmissions?.[activeAlgoTask.taskKey] ??
              localSubmissions[activeAlgoTask.taskKey];
            const st = normalizeTaskStatus(sub?.status);
            return st === 'siap_dinilai' || st === 'lulus';
          })()}
          onAnswerPrecision={(caseId, optionIndex) => {
            setAlgoProgressByTask((prev) => {
              const cur = prev[activeAlgoTask.taskKey] ?? {
                precisionAnswers: {},
                executedAlgoIds: [],
              };
              return {
                ...prev,
                [activeAlgoTask.taskKey]: {
                  ...cur,
                  precisionAnswers: {
                    ...cur.precisionAnswers,
                    [caseId]: optionIndex,
                  },
                },
              };
            });
          }}
          onAlgorithmExecuted={(scenarioId) => {
            setAlgoProgressByTask((prev) => {
              const cur = prev[activeAlgoTask.taskKey] ?? {
                precisionAnswers: {},
                executedAlgoIds: [],
              };
              if (cur.executedAlgoIds.includes(scenarioId)) return prev;
              return {
                ...prev,
                [activeAlgoTask.taskKey]: {
                  ...cur,
                  executedAlgoIds: [...cur.executedAlgoIds, scenarioId],
                },
              };
            });
          }}
          onSubmitComplete={(summaryText) => {
            submitReadingCompletion({
              taskKey: activeAlgoTask.taskKey,
              stepIndex: activeAlgoTask.stepIndex,
              taskText: activeAlgoTask.task.text,
              summaryText,
            });
          }}
          onClose={() => setActiveAlgoTask(null)}
        />
      )}

      {/* Modal Ruang Proyek Akhir Level 0 */}
      {activeL0ProjectTask && (
        <L0ProjectModal
          progressState={
            l0ProjectProgressByTask[activeL0ProjectTask.taskKey] ?? {
              themeId: 'tema-poster',
              ipoAnswers: {},
              executedThemeIds: [],
              reflectionNote: '',
            }
          }
          bestTypingWpm={bestTypingWpm}
          bestTypingScore={bestTypingScore}
          isAlreadySubmitted={(() => {
            const sub =
              currentStudent?.taskSubmissions?.[activeL0ProjectTask.taskKey] ??
              localSubmissions[activeL0ProjectTask.taskKey];
            const st = normalizeTaskStatus(sub?.status);
            return st === 'siap_dinilai' || st === 'lulus';
          })()}
          onChangeTheme={(themeId) => {
            setL0ProjectProgressByTask((prev) => {
              const cur = prev[activeL0ProjectTask.taskKey] ?? {
                themeId: 'tema-poster',
                ipoAnswers: {},
                executedThemeIds: [],
                reflectionNote: '',
              };
              return {
                ...prev,
                [activeL0ProjectTask.taskKey]: {
                  ...cur,
                  themeId,
                  ipoAnswers: {},
                },
              };
            });
          }}
          onAssignIpo={(stageKey, optionId) => {
            setL0ProjectProgressByTask((prev) => {
              const cur = prev[activeL0ProjectTask.taskKey] ?? {
                themeId: 'tema-poster',
                ipoAnswers: {},
                executedThemeIds: [],
                reflectionNote: '',
              };
              const nextIpo: Record<string, string> = {};
              Object.entries(cur.ipoAnswers).forEach(([k, val]) => {
                if (k !== stageKey && val !== optionId) {
                  nextIpo[k] = val;
                }
              });
              nextIpo[stageKey] = optionId;
              return {
                ...prev,
                [activeL0ProjectTask.taskKey]: {
                  ...cur,
                  ipoAnswers: nextIpo,
                },
              };
            });
          }}
          onAlgoExecuted={(themeId) => {
            setL0ProjectProgressByTask((prev) => {
              const cur = prev[activeL0ProjectTask.taskKey] ?? {
                themeId: 'tema-poster',
                ipoAnswers: {},
                executedThemeIds: [],
                reflectionNote: '',
              };
              if (cur.executedThemeIds.includes(themeId)) return prev;
              return {
                ...prev,
                [activeL0ProjectTask.taskKey]: {
                  ...cur,
                  executedThemeIds: [...cur.executedThemeIds, themeId],
                },
              };
            });
          }}
          onChangeReflection={(text) => {
            setL0ProjectProgressByTask((prev) => {
              const cur = prev[activeL0ProjectTask.taskKey] ?? {
                themeId: 'tema-poster',
                ipoAnswers: {},
                executedThemeIds: [],
                reflectionNote: '',
              };
              return {
                ...prev,
                [activeL0ProjectTask.taskKey]: {
                  ...cur,
                  reflectionNote: text,
                },
              };
            });
          }}
          onSubmitComplete={(summaryText) => {
            submitReadingCompletion({
              taskKey: activeL0ProjectTask.taskKey,
              stepIndex: activeL0ProjectTask.stepIndex,
              taskText: activeL0ProjectTask.taskText,
              summaryText,
            });
          }}
          onClose={() => setActiveL0ProjectTask(null)}
        />
      )}

      {/* Modal Modul Interaktif Level 1 (L1–P5 s.d. L1–P16) */}
      {activeLevel1Task && activeLevel1Task.task.level1Module && (
        <Level1PracticeModal
          kind={activeLevel1Task.task.level1Module}
          progressState={
            level1ProgressByTask[activeLevel1Task.taskKey] ??
            EMPTY_LEVEL1_TASK_STATE
          }
          isAlreadySubmitted={(() => {
            const sub =
              currentStudent?.taskSubmissions?.[activeLevel1Task.taskKey] ??
              localSubmissions[activeLevel1Task.taskKey];
            const st = normalizeTaskStatus(sub?.status);
            return st === 'siap_dinilai' || st === 'lulus';
          })()}
          onRequestMentorHelp={(note) => {
            if (!currentStudent || !onRequestMentorHelp) return;
            onRequestMentorHelp(currentStudent.id, {
              code: activeLevel1Task.task.code ?? 'L1',
              taskTitle: activeLevel1Task.task.text,
              note,
            });
          }}
          onUpdateState={(updater) => {
            setLevel1ProgressByTask((prev) => {
              const cur =
                prev[activeLevel1Task.taskKey] ?? EMPTY_LEVEL1_TASK_STATE;
              return {
                ...prev,
                [activeLevel1Task.taskKey]: updater(cur),
              };
            });
          }}
          onSubmitComplete={(summaryText) => {
            submitReadingCompletion({
              taskKey: activeLevel1Task.taskKey,
              stepIndex: activeLevel1Task.stepIndex,
              taskText: activeLevel1Task.task.text,
              summaryText,
            });
          }}
          onClose={() => setActiveLevel1Task(null)}
        />
      )}

      {/* Modal Ruang Proyek Akhir Level 1 */}
      {activeL1ProjectTask && (
        <L1ProjectModal
          progressState={
            l1ProjectProgressByTask[activeL1ProjectTask.taskKey] ?? {
              archAnswers: {},
              printAnswers: {},
              reflectionNote: '',
            }
          }
          bestTypingWpm={bestTypingWpm}
          bestTypingScore={bestTypingScore}
          isAlreadySubmitted={(() => {
            const sub =
              currentStudent?.taskSubmissions?.[activeL1ProjectTask.taskKey] ??
              localSubmissions[activeL1ProjectTask.taskKey];
            const st = normalizeTaskStatus(sub?.status);
            return st === 'siap_dinilai' || st === 'lulus';
          })()}
          onUpdateState={(updater) => {
            setL1ProjectProgressByTask((prev) => {
              const cur = prev[activeL1ProjectTask.taskKey] ?? {
                archAnswers: {},
                printAnswers: {},
                reflectionNote: '',
              };
              return {
                ...prev,
                [activeL1ProjectTask.taskKey]: updater(cur),
              };
            });
          }}
          onSubmitComplete={(summaryText) => {
            submitReadingCompletion({
              taskKey: activeL1ProjectTask.taskKey,
              stepIndex: activeL1ProjectTask.stepIndex,
              taskText: activeL1ProjectTask.taskText,
              summaryText,
            });
          }}
          onClose={() => setActiveL1ProjectTask(null)}
        />
      )}

      {/* Modal Modul Interaktif Level 2 (L2–P17 s.d. L2–P32) */}
      {activeLevel2Task && activeLevel2Task.task.level2Module && (
        <Level2PracticeModal
          kind={activeLevel2Task.task.level2Module}
          batchMates={allStudents
            .filter(
              (s) =>
                s.id !== currentStudent?.id &&
                (!currentStudent?.batch || s.batch === currentStudent.batch) &&
                Boolean(s.email)
            )
            .slice(0, 6)
            .map((s) => ({ name: s.name, email: s.email }))}
          progressState={
            level2ProgressByTask[activeLevel2Task.taskKey] ??
            EMPTY_LEVEL2_TASK_STATE
          }
          isAlreadySubmitted={(() => {
            const sub =
              currentStudent?.taskSubmissions?.[activeLevel2Task.taskKey] ??
              localSubmissions[activeLevel2Task.taskKey];
            const st = normalizeTaskStatus(sub?.status);
            return st === 'siap_dinilai' || st === 'lulus';
          })()}
          onUpdateState={(updater) => {
            setLevel2ProgressByTask((prev) => {
              const cur =
                prev[activeLevel2Task.taskKey] ?? EMPTY_LEVEL2_TASK_STATE;
              return {
                ...prev,
                [activeLevel2Task.taskKey]: updater(cur),
              };
            });
          }}
          onSubmitComplete={(summaryText) => {
            submitReadingCompletion({
              taskKey: activeLevel2Task.taskKey,
              stepIndex: activeLevel2Task.stepIndex,
              taskText: activeLevel2Task.task.text,
              summaryText,
            });
          }}
          onClose={() => setActiveLevel2Task(null)}
        />
      )}

      {/* Modal Contoh Format & Data Latihan Level 3 (L3–P33 s.d. L3–P47) */}
      {activeLevel3Task && activeLevel3Task.task.level3Module && (
        <Level3FormatModal
          kind={activeLevel3Task.task.level3Module}
          canOpenMentorDashboard={isMentor}
          hasActiveHelpRequest={
            currentStudent?.helpRequest?.code === activeLevel3Task.task.code
          }
          onRequestMentorHelp={(note) => {
            if (!currentStudent || !onRequestMentorHelp) return;
            onRequestMentorHelp(currentStudent.id, {
              code: activeLevel3Task.task.code ?? 'L3',
              taskTitle: activeLevel3Task.task.text,
              note,
            });
          }}
          onOpenMentorDashboard={() => {
            setActiveLevel3Task(null);
            onOpenMentorPanel();
          }}
          onClose={() => setActiveLevel3Task(null)}
        />
      )}

      {/* Modal Ruang Proyek Akhir Level 2 */}
      {activeL2ProjectTask && (
        <L2ProjectModal
          progressState={
            l2ProjectProgressByTask[activeL2ProjectTask.taskKey] ?? {
              securityAnswers: {},
              integrationAnswers: {},
              reflectionNote: '',
            }
          }
          bestTypingWpm={bestTypingWpm}
          bestTypingScore={bestTypingScore}
          isAlreadySubmitted={(() => {
            const sub =
              currentStudent?.taskSubmissions?.[activeL2ProjectTask.taskKey] ??
              localSubmissions[activeL2ProjectTask.taskKey];
            const st = normalizeTaskStatus(sub?.status);
            return st === 'siap_dinilai' || st === 'lulus';
          })()}
          onUpdateState={(updater) => {
            setL2ProjectProgressByTask((prev) => {
              const cur = prev[activeL2ProjectTask.taskKey] ?? {
                securityAnswers: {},
                integrationAnswers: {},
                reflectionNote: '',
              };
              return {
                ...prev,
                [activeL2ProjectTask.taskKey]: updater(cur),
              };
            });
          }}
          onSubmitComplete={(summaryText) => {
            submitReadingCompletion({
              taskKey: activeL2ProjectTask.taskKey,
              stepIndex: activeL2ProjectTask.stepIndex,
              taskText: activeL2ProjectTask.taskText,
              summaryText,
            });
          }}
          onClose={() => setActiveL2ProjectTask(null)}
        />
      )}

      {/* Modal Ujian Kelulusan Tahun Ke-1 (Akhir Level 3: Hanya Spreadsheet & Docs, Tanpa Kuis) */}
      {activeL3ProjectTask && (
        <L3ProjectModal
          progressState={
            l3ProjectProgressByTask[activeL3ProjectTask.taskKey] ??
            EMPTY_L3_PROJECT_STATE
          }
          isAlreadySubmitted={(() => {
            const sub =
              currentStudent?.taskSubmissions?.[activeL3ProjectTask.taskKey] ??
              localSubmissions[activeL3ProjectTask.taskKey];
            const st = normalizeTaskStatus(sub?.status);
            return st === 'siap_dinilai' || st === 'lulus';
          })()}
          canOpenMentorDashboard={isMentor}
          hasActiveHelpRequest={
            currentStudent?.helpRequest?.code === 'Ujian Tahun Ke-1'
          }
          onRequestMentorHelp={(note) => {
            if (!currentStudent || !onRequestMentorHelp) return;
            onRequestMentorHelp(currentStudent.id, {
              code: 'Ujian Tahun Ke-1',
              taskTitle: activeL3ProjectTask.taskText,
              note,
            });
          }}
          onOpenMentorDashboard={() => {
            setActiveL3ProjectTask(null);
            onOpenMentorPanel();
          }}
          onUpdateState={(updater) => {
            setL3ProjectProgressByTask((prev) => {
              const cur =
                prev[activeL3ProjectTask.taskKey] ?? EMPTY_L3_PROJECT_STATE;
              const nextRaw = updater(cur);
              l3LatestDraftByTaskRef.current = {
                ...l3LatestDraftByTaskRef.current,
                [activeL3ProjectTask.taskKey]: nextRaw,
              };
              const draftSave = saveL3ProjectDraft(
                advStudentScope,
                activeL3ProjectTask.taskKey,
                nextRaw
              );
              const nextWithStorage: L3ProjectProgressState = draftSave.ok
                ? { ...nextRaw, storageError: undefined }
                : { ...nextRaw, storageError: draftSave.errorMessage };
              return {
                ...prev,
                [activeL3ProjectTask.taskKey]: nextWithStorage,
              };
            });
          }}
          onRetrySlot={async (slot: ProjectEvidenceSlotName) => {
            const taskKey = activeL3ProjectTask.taskKey;
            const cur = l3ProjectProgressByTask[taskKey] ?? EMPTY_L3_PROJECT_STATE;
            const isSpread = slot === 'spreadsheet';
            const captureDataUrl = isSpread
              ? cur.spreadCaptureDataUrl
              : cur.docsCaptureDataUrl;
            if (!captureDataUrl) {
              return {
                ok: true,
              };
            }
            const uploadRes = await uploadTaskCaptureToExclusiveDrive({
              studentCode: currentStudent?.studentCode ?? 'DEA-TEST',
              studentName: displayName,
              batch:
                currentStudent?.batch ??
                (typeof user.batch === 'number' ? user.batch : 1),
              level: displayedLevel.level,
              stepIndex: activeL3ProjectTask.stepIndex + (isSpread ? 0 : 0.1),
              taskText: `${activeL3ProjectTask.taskText} (${slot})`,
              imageDataUrl: captureDataUrl,
            });
            setL3ProjectProgressByTask((prev) => {
              const latest = prev[taskKey] ?? cur;
              const updated: L3ProjectProgressState = isSpread
                ? {
                    ...latest,
                    spreadDriveFileUrl:
                      uploadRes.fileUrl ?? latest.spreadDriveFileUrl,
                    spreadDriveFolderUrl:
                      uploadRes.folderUrl ?? latest.spreadDriveFolderUrl,
                    spreadSyncStatus: uploadRes.errorMessage
                      ? 'sync_failed'
                      : uploadRes.syncedToDrive
                        ? 'synced'
                        : 'local_saved',
                    spreadSyncError: uploadRes.errorMessage,
                  }
                : {
                    ...latest,
                    docsDriveFileUrl: uploadRes.fileUrl ?? latest.docsDriveFileUrl,
                    docsDriveFolderUrl:
                      uploadRes.folderUrl ?? latest.docsDriveFolderUrl,
                    docsSyncStatus: uploadRes.errorMessage
                      ? 'sync_failed'
                      : uploadRes.syncedToDrive
                        ? 'synced'
                        : 'local_saved',
                    docsSyncError: uploadRes.errorMessage,
                  };
              l3LatestDraftByTaskRef.current = {
                ...l3LatestDraftByTaskRef.current,
                [taskKey]: updated,
              };
              saveL3ProjectDraft(advStudentScope, taskKey, updated);
              return { ...prev, [taskKey]: updated };
            });
            return {
              ok: !uploadRes.errorMessage,
              errorMessage: uploadRes.errorMessage,
            };
          }}
          onSubmitProject={async (candidate, onSlowNotice) => {
            const taskKey = activeL3ProjectTask.taskKey;
            const summaryText = `Ujian Kelulusan Tahun Ke-1 tuntas (2/2: Spreadsheet 2-Sheet A4 Landscape & Google Docs Surat + Tabel Ber-Border)`;
            const hasDriveWebhook = Boolean(loadExclusiveDriveConfig().webhookUrl);

            const execResult = await executeL3ProjectSubmission({
              candidate,
              getLatestFingerprint: () =>
                computeL3EvidenceFingerprint(
                  l3LatestDraftByTaskRef.current[taskKey] ?? candidate
                ),
              hasDriveWebhook,
              uploadSlotImage: (slot, dataUrl) =>
                uploadTaskCaptureToExclusiveDrive({
                  studentCode: currentStudent?.studentCode ?? 'DEA-TEST',
                  studentName: displayName,
                  batch:
                    currentStudent?.batch ??
                    (typeof user.batch === 'number' ? user.batch : 1),
                  level: displayedLevel.level,
                  stepIndex: activeL3ProjectTask.stepIndex,
                  taskText: `${activeL3ProjectTask.taskText} — Bukti ${slot === 'spreadsheet' ? 'Spreadsheet' : 'Google Docs'}`,
                  imageDataUrl: dataUrl,
                }),
              saveLocalDraft: (nextState) =>
                saveL3ProjectDraft(advStudentScope, taskKey, nextState),
              onSlowNotice: (msg) => {
                onSlowNotice?.(msg);
                setSubmissionNotices((prev) => ({ ...prev, [taskKey]: msg }));
              },
              slowThresholdMs: 2200,
              inFlightTracker: l3InFlightRef.current,
              commitToServer: async ({ spreadsheetSlot, documentSlot }) => {
                const primaryUrl =
                  spreadsheetSlot.workUrl || documentSlot.workUrl || undefined;
                const primaryCapture =
                  spreadsheetSlot.captureDataUrl ||
                  documentSlot.captureDataUrl ||
                  undefined;

                if (!currentStudent) {
                  const now = new Date().toISOString();
                  setLocalSubmissions((prev) => ({
                    ...prev,
                    [taskKey]: {
                      level: displayedLevel.level,
                      stepIndex: activeL3ProjectTask.stepIndex,
                      taskText: activeL3ProjectTask.taskText,
                      status: 'sedang_dikerjakan',
                      startedAt: prev[taskKey]?.startedAt ?? now,
                      submittedAt: now,
                      answerText: summaryText,
                      ...(primaryUrl ? { workUrl: primaryUrl } : {}),
                      ...(primaryCapture ? { captureDataUrl: primaryCapture } : {}),
                      projectEvidence: {
                        spreadsheet: spreadsheetSlot,
                        document: documentSlot,
                        storageConfirmed: false,
                        storageError:
                          'Mode uji lokal tanpa server — tersimpan di browser.',
                      },
                    },
                  }));
                  return {
                    syncedToCloud: false,
                    errorMessage:
                      'Mode uji lokal — kedua bukti tersimpan di browser (belum tersinkron ke server Mentor).',
                  };
                }

                // Exact single atomic commit request — waits for server confirmation (no second fallback write)
                const submitPromise = onSubmitTaskWork(currentStudent.id, {
                  level: displayedLevel.level,
                  stepIndex: activeL3ProjectTask.stepIndex,
                  taskText: activeL3ProjectTask.taskText,
                  answerText: summaryText,
                  workUrl: primaryUrl,
                  captureDataUrl: primaryCapture,
                  driveFileUrl:
                    spreadsheetSlot.driveFileUrl || documentSlot.driveFileUrl,
                  driveFolderUrl:
                    spreadsheetSlot.driveFolderUrl || documentSlot.driveFolderUrl,
                  awaitCloudCommit: true,
                  projectEvidence: {
                    spreadsheet: spreadsheetSlot,
                    document: documentSlot,
                    storageConfirmed: true,
                  },
                });
                if (submitPromise && typeof submitPromise.then === 'function') {
                  return await submitPromise;
                }
                return { syncedToCloud: true };
              },
            });

            if (execResult.ignored) {
              return { ok: false, ignored: true };
            }

            setL3ProjectProgressByTask((prev) => ({
              ...prev,
              [taskKey]: execResult.nextState,
            }));
            setSubmissionNotices((prev) => ({
              ...prev,
              [taskKey]: execResult.syncedToCloud
                ? 'Kedua bukti Ujian Tahun Ke-1 tersimpan & tersinkron ke Mentor ✓'
                : execResult.errorMessage ??
                  'Tersimpan lokal di browser — belum tersinkron ke server.',
            }));

            return {
              ok: execResult.ok,
              stale: execResult.stale,
              syncedToCloud: execResult.syncedToCloud,
              errorMessage: execResult.errorMessage,
            };
          }}
          onSubmitComplete={(summaryText, captureDataUrl) => {
            submitReadingCompletion({
              taskKey: activeL3ProjectTask.taskKey,
              stepIndex: activeL3ProjectTask.stepIndex,
              taskText: activeL3ProjectTask.taskText,
              summaryText,
              captureDataUrl,
            });
          }}
          onClose={() => setActiveL3ProjectTask(null)}
        />
      )}

      {/* Modal Studio Praktik Interaktif Level 4–10 (M49 s.d. M144) */}
      {activeAdvancedLabTask && (
        <AdvancedLabModal
          level={activeAdvancedLabTask.level}
          taskKey={activeAdvancedLabTask.taskKey}
          stepIndex={activeAdvancedLabTask.stepIndex}
          studentScopeKey={currentStudent?.id ?? user.id ?? 'guest'}
          task={activeAdvancedLabTask.task}
          canOpenMentorDashboard={isMentor}
          hasActiveHelpRequest={
            currentStudent?.helpRequest?.code === activeAdvancedLabTask.task.code
          }
          initialVirtualLabOpen={
            initialOpenVlabForTaskKey === activeAdvancedLabTask.taskKey
          }
          onReportCheckEvent={(ev) =>
            handleVirtualLabCheckSignal(activeAdvancedLabTask.taskKey, ev)
          }
          onReportSuccess={() =>
            handleVirtualLabSuccessSignal(activeAdvancedLabTask.taskKey)
          }
          onRequestMentorHelp={(note) => {
            if (!currentStudent || !onRequestMentorHelp) return;
            onRequestMentorHelp(currentStudent.id, {
              code:
                activeAdvancedLabTask.task.code ??
                `L${activeAdvancedLabTask.level}`,
              taskTitle: activeAdvancedLabTask.task.text,
              note,
            });
          }}
          onOpenMentorDashboard={() => {
            setInitialOpenVlabForTaskKey(null);
            setActiveAdvancedLabTask(null);
            onOpenMentorPanel();
          }}
          onClose={() => {
            setInitialOpenVlabForTaskKey(null);
            setActiveAdvancedLabTask(null);
          }}
          captureSection={(() => {
            const sub =
              currentStudent?.taskSubmissions?.[activeAdvancedLabTask.taskKey] ??
              localSubmissions[activeAdvancedLabTask.taskKey];
            const st = normalizeTaskStatus(sub?.status);
            const isInactive =
              !hasFullTestAccess &&
              (st === 'lulus' ||
                Boolean(currentStudent?.graduated) ||
                displayedLevel.level < studentActiveLevel);
            return renderCaptureBox({
              taskKey: activeAdvancedLabTask.taskKey,
              taskText: activeAdvancedLabTask.task.text,
              stepIndex: activeAdvancedLabTask.stepIndex,
              submission: sub,
              isLocked: false,
              isCompletedInactive: isInactive,
              lockMessage: '',
            });
          })()}
        />
      )}

      {/* Modal Ruang Project Lanjutan Level 4–10 */}
      {activeAdvancedProjectTask && (
        <AdvancedProjectModal
          level={activeAdvancedProjectTask.level}
          projectTitle={activeAdvancedProjectTask.projectTitle}
          projectBrief={activeAdvancedProjectTask.projectBrief}
          deliverables={activeAdvancedProjectTask.deliverables}
          progressState={
            advancedProjectProgressByTask[activeAdvancedProjectTask.taskKey] ??
            EMPTY_ADVANCED_PROJECT_STATE
          }
          isAlreadySubmitted={(() => {
            const sub =
              currentStudent?.taskSubmissions?.[
                activeAdvancedProjectTask.taskKey
              ] ?? localSubmissions[activeAdvancedProjectTask.taskKey];
            const st = normalizeTaskStatus(sub?.status);
            return st === 'siap_dinilai' || st === 'lulus';
          })()}
          canOpenMentorDashboard={isMentor}
          hasActiveHelpRequest={
            currentStudent?.helpRequest?.code ===
            `Project L${activeAdvancedProjectTask.level}`
          }
          onRequestMentorHelp={(note) => {
            if (!currentStudent || !onRequestMentorHelp) return;
            onRequestMentorHelp(currentStudent.id, {
              code: `Project L${activeAdvancedProjectTask.level}`,
              taskTitle: activeAdvancedProjectTask.taskText,
              note,
            });
          }}
          onOpenMentorDashboard={() => {
            setActiveAdvancedProjectTask(null);
            onOpenMentorPanel();
          }}
          onUpdateState={(updater) => {
            setAdvancedProjectProgressByTask((prev) => {
              const cur =
                prev[activeAdvancedProjectTask.taskKey] ??
                EMPTY_ADVANCED_PROJECT_STATE;
              const editedAt = new Date().toISOString();
              const nextCandidate: AdvancedProjectProgressState = {
                ...updater(cur),
                editedAt,
              };
              const res = persistAdvancedProjectDraft({
                studentScopeKey: advStudentScope,
                taskKey: activeAdvancedProjectTask.taskKey,
                allDrafts: prev,
                prevDraft: cur,
                nextDraft: nextCandidate,
              });
              return {
                ...prev,
                [activeAdvancedProjectTask.taskKey]: res.ok
                  ? {
                      ...nextCandidate,
                      captureRevision: res.captureRevision,
                      hasCaptureImage:
                        nextCandidate.captureDataUrl.trim().length > 0,
                      captureSaveFailed: false,
                      savedAt: res.savedAt,
                      saveStatus: 'saved',
                      saveError: undefined,
                    }
                  : {
                      ...nextCandidate,
                      captureRevision: res.captureRevision,
                      captureSaveFailed: res.partialTextSaved,
                      saveStatus: 'error',
                      saveError: res.errorMessage,
                    },
              };
            });
          }}
          onRetrySaveDraft={() => {
            setAdvancedProjectProgressByTask((prev) => {
              const cur =
                prev[activeAdvancedProjectTask.taskKey] ??
                EMPTY_ADVANCED_PROJECT_STATE;
              const res = persistAdvancedProjectDraft({
                studentScopeKey: advStudentScope,
                taskKey: activeAdvancedProjectTask.taskKey,
                allDrafts: prev,
                prevDraft: cur,
                nextDraft: cur,
              });
              return {
                ...prev,
                [activeAdvancedProjectTask.taskKey]: res.ok
                  ? {
                      ...cur,
                      captureRevision: res.captureRevision,
                      hasCaptureImage: cur.captureDataUrl.trim().length > 0,
                      captureSaveFailed: false,
                      savedAt: res.savedAt,
                      saveStatus: 'saved',
                      saveError: undefined,
                    }
                  : {
                      ...cur,
                      captureRevision: res.captureRevision,
                      captureSaveFailed: res.partialTextSaved,
                      saveStatus: 'error',
                      saveError: res.errorMessage,
                    },
              };
            });
          }}
          onSubmitComplete={(summaryText, captureDataUrl, workUrl) => {
            submitReadingCompletion({
              taskKey: activeAdvancedProjectTask.taskKey,
              stepIndex: activeAdvancedProjectTask.stepIndex,
              taskText: activeAdvancedProjectTask.taskText,
              summaryText,
              captureDataUrl,
              workUrl,
            });
          }}
          onClose={() => setActiveAdvancedProjectTask(null)}
        />
      )}

      {/* Lazy Modal Arena Mengetik 10 Jari (Hanya dimount saat CARD TYPE diklik agar web tetap ringan) */}
      {activeTypingModal && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={`Latihan Mengetik ${activeTypingModal.durationMinutes} Menit`}
          onClick={() => setActiveTypingModal(null)}
        >
          <div
            className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.1] p-3 sm:p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-lg font-mono font-bold bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[#B91C1C] dark:text-[#E5B94C]">
                  CARD TYPE {activeTypingModal.durationMinutes} M · 1. Latihan mengetik
                </span>
                <span className="font-semibold text-[#1E293B] dark:text-white">
                  Syarat Masuk {activeTypingModal.taskTitle}
                  {!isTypingScoredLevel(activeTypingModal.level)
                    ? ' (Kecepatan belum dinilai di L0–L3)'
                    : ''}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTypingModal(null)}
                aria-label="Tutup jendela mengetik"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <TypingWarmupSection
              studentLevel={activeTypingModal.level}
              studentName={displayName}
              isStudentLinked={Boolean(currentStudent)}
              durationSeconds={activeTypingModal.durationSeconds}
              sessionResetToken={activeTypingModal.taskKey}
              gateContextBadge={`CARD TYPE ${activeTypingModal.durationMinutes} M · Level ${activeTypingModal.level}`}
              gateReasonBanner={`Selesaikan latihan mengetik selama ${activeTypingModal.durationMinutes} menit untuk membuka ${activeTypingModal.taskTitle}.`}
              requireFullDuration={!hasFullTestAccess}
              proceedButtonLabel={`Masuk ke ${activeTypingModal.taskTitle} →`}
              onTypingStart={() => {
                if (currentStudent) {
                  onTypingStart(currentStudent.id);
                }
              }}
              onSaveSession={handleSaveTypingSession}
              onSessionComplete={() => {
                handleCompleteTypingKey(activeTypingModal.taskKey);
              }}
              onProceedToPractice={() => {
                const openNext = activeTypingModal.openTaskAfter;
                setActiveTypingModal(null);
                openNext();
              }}
            />
          </div>
        </div>
      )}

      {/* Modal Detail & Upload Capture Tugas / Project (Level 1–10) */}
      {activeCaptureModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeCaptureModal.code ?? 'Detail Tugas Praktik'}
          onClick={() => setActiveCaptureModal(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] p-6 sm:p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  {activeCaptureModal.code && (
                    <span className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-[#131314] text-[11px] font-mono font-bold text-[#C81E1E] dark:text-[#E5B94C]">
                      {activeCaptureModal.code}
                    </span>
                  )}
                  <span className="text-xs font-mono text-slate-400">
                    Level {displayedLevel.level}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug">
                  {activeCaptureModal.taskText}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveCaptureModal(null)}
                aria-label="Tutup tugas"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeCaptureModal.deliverables &&
              activeCaptureModal.deliverables.length > 0 && (
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-neutral-300 bg-slate-50 dark:bg-[#131314] rounded-xl p-4 border border-slate-200/70 dark:border-white/[0.06]">
                  {activeCaptureModal.deliverables.map((item, dIdx) => (
                    <li key={dIdx} className="flex items-start gap-2">
                      <span className="font-mono font-bold text-[#C81E1E] dark:text-[#E5B94C] shrink-0">
                        •
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

            {flags.foundationHelp && displayedLevel.level <= 3 && (
              <FoundationHelp
                sessionCode={activeCaptureModal.code ?? `L${displayedLevel.level}-P${activeCaptureModal.stepIndex + 1}`}
                studentScopeKey={advStudentScope}
                defaultOpen={false}
              />
            )}

            {flags.foundationHelp && displayedLevel.level === 3 && (
              <Level3LightVirtualLab
                sessionCode={activeCaptureModal.code ?? `L3-P${activeCaptureModal.stepIndex + 33}`}
              />
            )}

            {activeCaptureModal.quickGuide?.steps &&
              activeCaptureModal.quickGuide.steps.length > 0 && (
                <ol className="space-y-2">
                  {activeCaptureModal.quickGuide.steps.map((gStep, gIdx) => (
                    <li
                      key={gIdx}
                      className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06]"
                    >
                      <span className="mt-0.5 w-5 h-5 rounded-md bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-[11px] font-mono font-bold text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                        {gIdx + 1}
                      </span>
                      <span className="text-xs sm:text-sm leading-relaxed text-[#1E293B] dark:text-[#E3E3E3]">
                        {gStep}
                      </span>
                    </li>
                  ))}
                </ol>
              )}

            <div className="flex flex-wrap items-center gap-2">
              {activeCaptureModal.taskRef?.level3Module && (
                <button
                  type="button"
                  onClick={() => {
                    const t = activeCaptureModal.taskRef!;
                    setActiveLevel3Task({
                      taskKey: activeCaptureModal.taskKey,
                      stepIndex: activeCaptureModal.stepIndex,
                      task: t,
                    });
                  }}
                  className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Buka Contoh Format {activeCaptureModal.code ?? ''}</span>
                </button>
              )}

              {(activeCaptureModal.driveCopyUrl ||
                activeCaptureModal.quickGuide?.appUrl) && (
                <a
                  href={
                    (activeCaptureModal.driveCopyUrl ||
                      activeCaptureModal.quickGuide?.appUrl) ??
                    '#'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-xs font-semibold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>
                    {activeCaptureModal.quickGuide?.appLabel ?? 'Buka Workspace Latihan'}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            {(() => {
              const sub =
                currentStudent?.taskSubmissions?.[activeCaptureModal.taskKey] ??
                localSubmissions[activeCaptureModal.taskKey];
              const st = normalizeTaskStatus(sub?.status);
              const isInactive =
                !hasFullTestAccess &&
                (st === 'lulus' ||
                  Boolean(currentStudent?.graduated) ||
                  displayedLevel.level < studentActiveLevel);
              return renderCaptureBox({
                taskKey: activeCaptureModal.taskKey,
                taskText: activeCaptureModal.taskText,
                stepIndex: activeCaptureModal.stepIndex,
                submission: sub,
                isLocked: false,
                isCompletedInactive: isInactive,
                lockMessage: '',
              });
            })()}
          </div>
        </div>
      )}

      {showBeginnerIntroModal && (
        <BeginnerMouseKeyboardModal
          onClose={() => setShowBeginnerIntroModal(false)}
        />
      )}

      {/* Read-Only Post-Quiz / Passed-Task Help Modal (Paket B) */}
      {activeReadOnlyHelp && (
        <ReadOnlySessionHelpModal
          key={`${advStudentScope}:${activeReadOnlyHelp.taskKey}`}
          level={activeReadOnlyHelp.level}
          taskKey={activeReadOnlyHelp.taskKey}
          code={activeReadOnlyHelp.code}
          studentScopeKey={advStudentScope}
          virtualLabEnabled={flags.virtualLab}
          returnToQuiz={activeReadOnlyHelp.returnToQuiz}
          onReportCheckEvent={(ev) =>
            handleVirtualLabCheckSignal(activeReadOnlyHelp.taskKey, ev)
          }
          onReportSuccess={() =>
            handleVirtualLabSuccessSignal(activeReadOnlyHelp.taskKey)
          }
          onBackToQuiz={() => {
            const targetLevel = activeReadOnlyHelp.level;
            setActiveReadOnlyHelp(null);
            setViewingLevel(targetLevel);
            window.setTimeout(() => {
              const quizEl = document.getElementById(`level-quiz-L${targetLevel}`);
              quizEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 80);
          }}
          onClose={() => {
            setActiveReadOnlyHelp(null);
            window.requestAnimationFrame(() => {
              readOnlyReturnFocusRef.current?.focus();
            });
          }}
        />
      )}

      {quickGuideModal.open && (
        <Suspense fallback={null}>
          <EccQuickGuideModal
            open={quickGuideModal.open}
            initialTab={quickGuideModal.tab}
            onClose={() => setQuickGuideModal((prev) => ({ ...prev, open: false }))}
          />
        </Suspense>
      )}
    </div>
  );
};
