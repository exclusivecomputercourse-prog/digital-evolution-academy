import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { LabSidebar } from './components/LabSidebar';
import {
  ScreenTimeStatusAndOverlay,
  StudentAttentionOverlay,
  SubscriptionExpiredLockScreen,
  SubscriptionReminderBanner,
} from './components/StudentSecurityGuards';
import { TopBar } from './components/TopBar';
import { StudentPreviewBanner } from './components/StudentPreviewBanner';
import {
  AppRouteMode,
  resolveRouteMode,
  syncDocumentForRoute,
} from './utils/appRoute';
import {
  buildPreviewAuthUser,
  cloneStudentForPreview,
  shouldBypassCloudAssessmentWrite,
} from './utils/previewStudent';
import { mergeQuizAttempt } from './utils/quizHistory';
import { sanitizePracticeTextForLogs } from './utils/projectEvidence';
import {
  BlockedApplicantRegistrationError,
  FREE_VOUCHER_CODES,
  findBlockedApplicantName,
  normalizeVoucherCode,
  validateRegistrationPaymentEligibility,
} from './utils/registrationGuards';

const AccelerateDashboardView = lazy(() =>
  import('./components/AccelerateDashboardView').then((m) => ({
    default: m.AccelerateDashboardView,
  }))
);
const AccelerateTypingView = lazy(() =>
  import('./components/AccelerateTypingView').then((m) => ({
    default: m.AccelerateTypingView,
  }))
);
const AccelerateWorkspaceView = lazy(() =>
  import('./components/AccelerateWorkspaceView').then((m) => ({
    default: m.AccelerateWorkspaceView,
  }))
);
const AccelerateVipDashboardView = lazy(() =>
  import('./components/AccelerateVipDashboardView').then((m) => ({
    default: m.AccelerateVipDashboardView,
  }))
);
const AccelerateVipWorkspaceView = lazy(() =>
  import('./components/AccelerateVipWorkspaceView').then((m) => ({
    default: m.AccelerateVipWorkspaceView,
  }))
);
const ApplicantsView = lazy(() =>
  import('./components/ApplicantsView').then((m) => ({
    default: m.ApplicantsView,
  }))
);
const CertificatesView = lazy(() =>
  import('./components/CertificatesView').then((m) => ({
    default: m.CertificatesView,
  }))
);
const ChatRoomView = lazy(() =>
  import('./components/ChatRoomView').then((m) => ({ default: m.ChatRoomView }))
);
const DashboardView = lazy(() =>
  import('./components/DashboardView').then((m) => ({
    default: m.DashboardView,
  }))
);
const DigitalLibraryView = lazy(() =>
  import('./components/DigitalLibraryView').then((m) => ({
    default: m.DigitalLibraryView,
  }))
);
const EnglishView = lazy(() =>
  import('./components/EnglishView').then((m) => ({ default: m.EnglishView }))
);
const LogicGameView = lazy(() =>
  import('./components/LogicGameView').then((m) => ({
    default: m.LogicGameView,
  }))
);
const LoginView = lazy(() =>
  import('./components/LoginView').then((m) => ({ default: m.LoginView }))
);
const OwnerAssessmentView = lazy(() =>
  import('./components/OwnerAssessmentView').then((m) => ({
    default: m.OwnerAssessmentView,
  }))
);
const OwnerOverviewView = lazy(() =>
  import('./components/OwnerOverviewView').then((m) => ({
    default: m.OwnerOverviewView,
  }))
);
const OwnerRankLevelView = lazy(() =>
  import('./components/OwnerRankLevelView').then((m) => ({
    default: m.OwnerRankLevelView,
  }))
);
const OwnerModulVipView = lazy(() =>
  import('./components/OwnerModulVipView').then((m) => ({
    default: m.OwnerModulVipView,
  }))
);
const OwnerSeatPlannerView = lazy(() =>
  import('./components/OwnerSeatPlannerView').then((m) => ({
    default: m.OwnerSeatPlannerView,
  }))
);
const OwnerSubscriptionView = lazy(() =>
  import('./components/OwnerSubscriptionView').then((m) => ({
    default: m.OwnerSubscriptionView,
  }))
);
const OwnerCashJournalView = lazy(() =>
  import('./components/OwnerCashJournalView').then((m) => ({
    default: m.OwnerCashJournalView,
  }))
);
const OwnerWaCenterView = lazy(() =>
  import('./components/OwnerWaCenterView').then((m) => ({
    default: m.OwnerWaCenterView,
  }))
);
const PublicPortalView = lazy(() =>
  import('./components/PublicPortalView').then((m) => ({
    default: m.PublicPortalView,
  }))
);
const ScheduleView = lazy(() =>
  import('./components/ScheduleView').then((m) => ({ default: m.ScheduleView }))
);
const StudentDashboardView = lazy(() =>
  import('./components/StudentDashboardView').then((m) => ({
    default: m.StudentDashboardView,
  }))
);
const StudentOnboardingView = lazy(() =>
  import('./components/StudentOnboardingView').then((m) => ({
    default: m.StudentOnboardingView,
  }))
);
const StudentsView = lazy(() =>
  import('./components/StudentsView').then((m) => ({ default: m.StudentsView }))
);
import {
  INITIAL_STUDENTS,
  MAX_LEVEL,
  MIN_LEVEL,
  PASSING_SCORE_THRESHOLD,
  TEST_ACCOUNT,
  getLevelMeta,
  getRegistrationQuotaStats,
} from './data/mockData';
import { normalizePhoneNumber } from './utils/phone';
import { normalizeSchoolOrigin } from './utils/schoolName';
import { signOutAuth } from './services/firebaseAuth';
import {
  clearChatMessagesInCloud,
  createChatMessageInCloud,
  DEFAULT_LAB_ATTENTION_MESSAGE,
  deleteApplicantInCloud,
  deleteCashEntryInCloud,
  deleteChatMessageInCloud,
  deleteStudentInCloud,
  extractStudentCodeNumber,
  formatStudentCode,
  getLatestMaxStudentCodeFromCloud,
  RegistrationMode,
  saveLabAttentionInCloud,
  saveModulVipChecklistInCloud,
  saveRegistrationModeInCloud,
  saveVipScreenTimeSettingsInCloud,
  subscribeApplicantsFromCloud,
  subscribeCashEntriesFromCloud,
  subscribeChatMessagesFromCloud,
  subscribeLabAttentionFromCloud,
  subscribeModulVipChecklistFromCloud,
  subscribeRegistrationModeFromCloud,
  subscribeStudentsFromCloud,
  subscribeVipScreenTimeSettingsFromCloud,
  upsertApplicantInCloud,
  upsertCashEntryInCloud,
  upsertStudentInCloud,
} from './services/firestoreSync';
import {
  ACCELERATE_TIER_COUNT,
  normalizeAccelerateProgress,
  resolveStudentLearningTrack,
} from './data/accelerateData';
import {
  applyAccelerateTierGradeToStudent,
} from './utils/accelerateLogic';
import {
  normalizeVipProgress,
} from './data/accelerateVipData';
import {
  applyVipModuleGradeToStudent,
} from './utils/accelerateVipLogic';
import { isModulVipEligibleStudent } from './utils/modulVipCompetencies';
import {
  AccelerateTierNumber,
  AccelerateTierSubmission,
  AccelerateVipModuleNumber,
  AccelerateVipModuleSubmission,
  ApplicantRecord,
  AppPage,
  AuthUser,
  BatchNumber,
  CashJournalEntry,
  ChatRoomMessage,
  DigitalBookItem,
  LabAttentionState,
  LabMenu,
  LearningTrack,
  LevelQuizResult,
  ModulVipChecklistState,
  NewStudentInput,
  PublicSectionKey,
  StudentProjectEvidence,
  StudentRecord,
  StudentTaskSubmission,
  TaskSubmissionStatus,
  ThemeMode,
  TypingSessionResult,
  UserRole,
  VipScreenTimeSettings,
} from './types/lms';
import {
  applySessionRolloverPendingCheck,
  getLocalDateKey,
  getStudentLevelTaskSummary,
  isPhoneDeviceForAttendance,
  markUnpassedTasksAsPending,
  normalizeTaskStatus,
  recordStudentTaskAttendance,
} from './utils/taskStatus';
import {
  addDaysIso,
  evaluateStudentSubscription,
  JANUARY_2027_EXPIRES_ISO,
  JANUARY_2027_START_ISO,
  JANUARY_2027_VALIDITY_LABEL,
  resolveOwnerSubscriptionSummary,
  SUBSCRIPTION_DAYS,
} from './utils/subscription';
import {
  BatchSeatDraftCommit,
  studentToApplicantRecord,
} from './utils/seatPlanner';
import {
  advanceScreenTimeTick,
  clearScreenTimeLockByMentor,
  DEFAULT_VIP_SCREEN_TIME_SETTINGS,
  dismissScreenTimeMilestone,
  getActiveBreakReminderMilestone,
  readScreenTimeRecord,
  ScreenTimeRecord,
} from './utils/screenTimeGuard';

const STUDENTS_STORAGE_KEY = 'dea_students_v3';
const APPLICANTS_STORAGE_KEY = 'dea_applicants_v1';
const WHITELIST_LOCK_STORAGE_KEY = 'dea_whitelist_only_v1';
const CHAT_MESSAGES_STORAGE_KEY = 'dea_chat_messages_v1';
const CASH_ENTRIES_STORAGE_KEY = 'dea_cash_entries_v1';
const VIP_SCREENTIME_STORAGE_KEY = 'dea_vip_screentime_v1';
const MODUL_VIP_CHECKLIST_STORAGE_KEY = 'dea_modul_vip_checklist_v1';
const SESSION_USER_KEY = 'dea_active_session_v1';
const CLOUD_MIGRATED_APPLICANTS_KEY = 'dea_cloud_migrated_applicants_v1';
const CLOUD_MIGRATED_STUDENTS_KEY = 'dea_cloud_migrated_students_v1';
const LEGACY_DUMMY_IDS = new Set([
  'stu-dea-101',
  'stu-dea-204',
  'stu-dea-307',
  'stu-dea-602',
  'stu-dea-805',
]);

/** Computes automated base progress score (0–75%, or 0–100% on quiz-free Level 3) from completed tasks & Project Lanjutan. */
function computeAutoLevelTaskScore(
  level: number,
  submissions?: Record<string, StudentTaskSubmission>
): number {
  const meta = getLevelMeta(level);
  const coreCount = meta.practiceTasks?.length ?? meta.practiceSteps.length;
  const totalSteps = meta.continuationProject ? coreCount + 1 : coreCount;
  if (totalSteps <= 0) return 0;

  let doneCount = 0;
  for (let i = 0; i < totalSteps; i++) {
    const st = normalizeTaskStatus(submissions?.[`L${level}-S${i}`]?.status);
    if (st === 'siap_dinilai' || st === 'lulus') {
      doneCount += 1;
    }
  }
  const maxTaskWeight = level === 3 ? 100 : 75;
  return Math.round((doneCount / totalSteps) * maxTaskWeight);
}

function normalizeStudentSchools(list: StudentRecord[]): StudentRecord[] {
  return list.map((s) => ({
    ...s,
    schoolOrigin: normalizeSchoolOrigin(s.schoolOrigin),
  }));
}

function deduplicateApplicants(list: ApplicantRecord[]): ApplicantRecord[] {
  const seenEmails = new Map<string, number>();
  const seenNames = new Map<string, number>();
  const result: ApplicantRecord[] = [];
  for (const item of list) {
    const normEmail = item.email?.trim().toLowerCase() ?? '';
    const normName = item.name?.trim().toUpperCase().replace(/\s+/g, ' ') ?? '';
    const existingIdxByEmail = normEmail ? seenEmails.get(normEmail) : undefined;
    const existingIdxByName = normName ? seenNames.get(normName) : undefined;
    const dupIdx = existingIdxByEmail ?? existingIdxByName;
    if (dupIdx !== undefined) {
      // Keep verified entry if the newer copy is verified and existing is still pending
      if (
        item.verificationStatus === 'verified' &&
        result[dupIdx].verificationStatus !== 'verified'
      ) {
        result[dupIdx] = item;
      }
      continue;
    }
    const idx = result.length;
    result.push(item);
    if (normEmail) seenEmails.set(normEmail, idx);
    if (normName) seenNames.set(normName, idx);
  }
  return result;
}

function normalizeApplicantSchools(
  list: ApplicantRecord[]
): ApplicantRecord[] {
  return deduplicateApplicants(
    list.map((a) => ({
      ...a,
      schoolOrigin: normalizeSchoolOrigin(a.schoolOrigin),
    }))
  );
}

function loadStoredStudents(): StudentRecord[] {
  try {
    const raw = window.localStorage.getItem(STUDENTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? normalizeStudentSchools(
            parsed.filter((s: StudentRecord) => !LEGACY_DUMMY_IDS.has(s.id))
          )
        : INITIAL_STUDENTS;
    }

    // Preserve any real students added under v2 while wiping the 5 dummy records
    const legacyRaw = window.localStorage.getItem('dea_students_v2');
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw);
      window.localStorage.removeItem('dea_students_v2');
      if (Array.isArray(legacyParsed)) {
        return normalizeStudentSchools(
          legacyParsed.filter(
            (s: StudentRecord) => !LEGACY_DUMMY_IDS.has(s.id)
          )
        );
      }
    }

    return INITIAL_STUDENTS;
  } catch {
    return INITIAL_STUDENTS;
  }
}

function loadStoredApplicants(): ApplicantRecord[] {
  try {
    const raw = window.localStorage.getItem(APPLICANTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? normalizeApplicantSchools(parsed) : [];
    }
    return [];
  } catch {
    return [];
  }
}

function loadStoredChatMessages(): ChatRoomMessage[] {
  try {
    const raw = window.localStorage.getItem(CHAT_MESSAGES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
    return [];
  } catch {
    return [];
  }
}

function loadStoredCashEntries(): CashJournalEntry[] {
  try {
    const raw = window.localStorage.getItem(CASH_ENTRIES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
    return [];
  } catch {
    return [];
  }
}

interface StoredSessionPayload {
  user: AuthUser;
  activePage: AppPage;
  activeLabMenu: LabMenu;
}

function loadStoredSession(): StoredSessionPayload | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSessionPayload>;
    if (!parsed?.user?.id || !parsed?.user?.role) return null;
    return {
      user: parsed.user,
      activePage: 'lab',
      activeLabMenu:
        parsed.activeLabMenu ??
        (parsed.user.role === 'mentor' ? 'owner-dashboard' : 'student-dashboard'),
    };
  } catch {
    return null;
  }
}

function RouteLoadFallback() {
  return (
    <div className="min-h-[45vh] flex items-center justify-center px-4 text-xs font-medium text-slate-500 dark:text-neutral-400">
      Memuat halaman...
    </div>
  );
}

export default function App() {
  const initialSession = useMemo(loadStoredSession, []);
  const [routeMode, setRouteMode] = useState<AppRouteMode>(() =>
    resolveRouteMode()
  );
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [activePage, setActivePage] = useState<AppPage>('lab');
  const [publicPortalInitialSubView, setPublicPortalInitialSubView] = useState<
    'home' | 'profil'
  >('home');
  const [loginRoleIntent, setLoginRoleIntent] = useState<UserRole>('student');
  const [loginPortalIntent, setLoginPortalIntent] = useState<
    'active-student' | 'applicant' | 'mentor' | undefined
  >(undefined);
  const [preselectedLoginStudent, setPreselectedLoginStudent] =
    useState<StudentRecord | null>(null);
  const [pendingLabMenuAfterLogin, setPendingLabMenuAfterLogin] =
    useState<LabMenu | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [cloudSyncWarning, setCloudSyncWarning] = useState<string | null>(null);

  // Shared live state connecting Umum, Orang Tua, Pendaftar, and Lab Praktik
  const [students, setStudents] = useState<StudentRecord[]>(loadStoredStudents);
  const [applicants, setApplicants] =
    useState<ApplicantRecord[]>(loadStoredApplicants);
  const [chatMessages, setChatMessages] = useState<ChatRoomMessage[]>(
    loadStoredChatMessages
  );
  const [cashEntries, setCashEntries] = useState<CashJournalEntry[]>(
    loadStoredCashEntries
  );
  const [trackedStudentId, setTrackedStudentId] = useState<string | null>(
    () => loadStoredStudents()[0]?.id ?? null
  );
  const [registrationMode, setRegistrationMode] = useState<RegistrationMode>(() => {
    try {
      const saved = window.localStorage.getItem(WHITELIST_LOCK_STORAGE_KEY);
      if (saved === 'open' || saved === 'locked') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'auto';
  });
  const [labAttention, setLabAttention] = useState<LabAttentionState>({
    active: false,
    message: DEFAULT_LAB_ATTENTION_MESSAGE,
    updatedAt: '',
  });
  const [vipScreenTimeSettings, setVipScreenTimeSettings] =
    useState<VipScreenTimeSettings>(() => {
      try {
        const raw = window.localStorage.getItem(VIP_SCREENTIME_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<VipScreenTimeSettings>;
          if (typeof parsed.enabled === 'boolean' && parsed.preset) {
            return {
              ...DEFAULT_VIP_SCREEN_TIME_SETTINGS,
              ...parsed,
            } as VipScreenTimeSettings;
          }
        }
      } catch {
        // Ignore storage errors
      }
      return DEFAULT_VIP_SCREEN_TIME_SETTINGS;
    });
  const [modulVipChecklist, setModulVipChecklist] =
    useState<ModulVipChecklistState>(() => {
      try {
        const raw = window.localStorage.getItem(MODUL_VIP_CHECKLIST_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<ModulVipChecklistState>;
          return {
            checkedItems:
              parsed.checkedItems && typeof parsed.checkedItems === 'object'
                ? parsed.checkedItems
                : {},
            notes:
              parsed.notes && typeof parsed.notes === 'object'
                ? parsed.notes
                : {},
            itemStudents:
              parsed.itemStudents && typeof parsed.itemStudents === 'object'
                ? parsed.itemStudents
                : {},
            updatedAt:
              typeof parsed.updatedAt === 'string'
                ? parsed.updatedAt
                : new Date().toISOString(),
            updatedBy:
              typeof parsed.updatedBy === 'string' ? parsed.updatedBy : undefined,
          };
        }
      } catch {
        // Ignore storage errors
      }
      return { checkedItems: {}, notes: {}, updatedAt: '' };
    });
  const modulVipSaveTimerRef = useRef<number | null>(null);

  const studentsRef = useRef<StudentRecord[]>(students);
  studentsRef.current = students;
  const applicantsRef = useRef<ApplicantRecord[]>(applicants);
  applicantsRef.current = applicants;
  const chatMessagesRef = useRef<ChatRoomMessage[]>(chatMessages);
  chatMessagesRef.current = chatMessages;
  const cashEntriesRef = useRef<CashJournalEntry[]>(cashEntries);
  cashEntriesRef.current = cashEntries;

  // Lab Praktik Auth & Navigation State
  const [user, setUser] = useState<AuthUser | null>(
    initialSession?.user ?? null
  );
  const [previewStudent, setPreviewStudent] = useState<StudentRecord | null>(
    null
  );
  const userRef = useRef<AuthUser | null>(user);
  userRef.current = user;
  const previewStudentRef = useRef<StudentRecord | null>(previewStudent);
  previewStudentRef.current = previewStudent;
  const [activeLabMenu, setActiveLabMenu] = useState<LabMenu>(
    initialSession?.activeLabMenu ?? 'student-dashboard'
  );
  const [mentorBatchFilter, setMentorBatchFilter] = useState<
    BatchNumber | 'all'
  >('all');
  const [accelerateSelectedTier, setAccelerateSelectedTier] = useState<
    AccelerateTierNumber | undefined
  >(undefined);
  const [accelerateVipSelectedModule, setAccelerateVipSelectedModule] =
    useState<AccelerateVipModuleNumber | undefined>(undefined);
  const [accelerateTypingOpenCount, setAccelerateTypingOpenCount] = useState(0);

  useEffect(() => {
    if (activeLabMenu === 'typing') {
      setAccelerateTypingOpenCount((prev) => prev + 1);
    }
  }, [activeLabMenu]);

  const navigateAppRoute = (nextMode: AppRouteMode) => {
    const targetPath = nextMode === 'public-portal' ? '/public' : '/';
    if (typeof window !== 'undefined') {
      const currentNormalized =
        window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
      if (currentNormalized !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
    }
    setRouteMode(nextMode);
    syncDocumentForRoute(nextMode);
  };

  useEffect(() => {
    syncDocumentForRoute(routeMode);
  }, [routeMode]);

  useEffect(() => {
    const onPopState = () => {
      const next = resolveRouteMode(window.location.pathname);
      setRouteMode(next);
      syncDocumentForRoute(next);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STUDENTS_STORAGE_KEY,
        JSON.stringify(students)
      );
      setStorageWarning(null);
    } catch {
      setStorageWarning(
        'Penyimpanan browser (localStorage) penuh. Aktifkan Webhook Google Drive di Panel Mentor atau hapus tangkapan layar lama agar progres terbaru tetap tersimpan.'
      );
    }
  }, [students]);

  useEffect(() => {
    try {
      if (user) {
        const payload: StoredSessionPayload = {
          user,
          activePage,
          activeLabMenu,
        };
        window.sessionStorage.setItem(
          SESSION_USER_KEY,
          JSON.stringify(payload)
        );
      } else {
        window.sessionStorage.removeItem(SESSION_USER_KEY);
      }
    } catch {
      // Ignore sessionStorage errors
    }
  }, [user, activePage, activeLabMenu]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        APPLICANTS_STORAGE_KEY,
        JSON.stringify(applicants)
      );
    } catch {
      // Ignore storage quota issues safely
    }
  }, [applicants]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WHITELIST_LOCK_STORAGE_KEY, registrationMode);
    } catch {
      // Ignore storage quota issues safely
    }
  }, [registrationMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CHAT_MESSAGES_STORAGE_KEY,
        JSON.stringify(chatMessages)
      );
    } catch {
      // Ignore storage quota issues safely
    }
  }, [chatMessages]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CASH_ENTRIES_STORAGE_KEY,
        JSON.stringify(cashEntries)
      );
    } catch {
      // Ignore storage quota issues safely
    }
  }, [cashEntries]);

  useEffect(() => {
    const onStorageSync = (e: StorageEvent) => {
      if (e.key === CHAT_MESSAGES_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setChatMessages(parsed);
        } catch {
          // Ignore malformed storage payload
        }
      }
    };
    window.addEventListener('storage', onStorageSync);
    return () => window.removeEventListener('storage', onStorageSync);
  }, []);

  // Real-time Cloud Firestore synchronization across devices (dea-aliif)
  useEffect(() => {
    const unsubApplicants = subscribeApplicantsFromCloud(
      (cloudApplicants, isInitial) => {
        setCloudSyncWarning(null);
        if (isInitial) {
          let alreadyMigrated = false;
          try {
            alreadyMigrated =
              window.localStorage.getItem(CLOUD_MIGRATED_APPLICANTS_KEY) === '1';
          } catch {
            alreadyMigrated = false;
          }

          if (!alreadyMigrated) {
            const cloudIds = new Set(cloudApplicants.map((a) => a.id));
            const localOnly = applicantsRef.current.filter(
              (a) => !cloudIds.has(a.id)
            );
            try {
              window.localStorage.setItem(CLOUD_MIGRATED_APPLICANTS_KEY, '1');
            } catch {
              // Ignore storage flag error
            }
            if (localOnly.length > 0) {
              localOnly.forEach((a) => {
                void upsertApplicantInCloud(a).catch(() => undefined);
              });
              setApplicants(
                normalizeApplicantSchools([...localOnly, ...cloudApplicants])
              );
              return;
            }
          }
        }
        setApplicants(normalizeApplicantSchools(cloudApplicants));
      },
      () => {
        setCloudSyncWarning(
          'Koneksi sinkronisasi Cloud Firestore sementara terganggu. Perubahan tetap disimpan secara lokal.'
        );
      }
    );

    const unsubStudents = subscribeStudentsFromCloud(
      (cloudStudents, isInitial) => {
        setCloudSyncWarning(null);
        if (isInitial) {
          let alreadyMigrated = false;
          try {
            alreadyMigrated =
              window.localStorage.getItem(CLOUD_MIGRATED_STUDENTS_KEY) === '1';
          } catch {
            alreadyMigrated = false;
          }

          if (!alreadyMigrated) {
            const cloudIds = new Set(cloudStudents.map((s) => s.id));
            const localOnly = studentsRef.current.filter(
              (s) => !cloudIds.has(s.id)
            );
            try {
              window.localStorage.setItem(CLOUD_MIGRATED_STUDENTS_KEY, '1');
            } catch {
              // Ignore storage flag error
            }
            if (localOnly.length > 0) {
              localOnly.forEach((s) => {
                void upsertStudentInCloud(s).catch(() => undefined);
              });
              const merged = normalizeStudentSchools([
                ...cloudStudents,
                ...localOnly,
              ]);
              setStudents(merged);
              setTrackedStudentId((prev) => prev ?? merged[0]?.id ?? null);
              return;
            }
          }
        }
        const normalizedCloudStudents = normalizeStudentSchools(cloudStudents);
        setStudents(normalizedCloudStudents);
        setTrackedStudentId((prev) =>
          prev && normalizedCloudStudents.some((s) => s.id === prev)
            ? prev
            : (normalizedCloudStudents[0]?.id ?? null)
        );
      },
      () => {
        setCloudSyncWarning(
          'Koneksi sinkronisasi Cloud Firestore sementara terganggu. Perubahan tetap disimpan secara lokal.'
        );
      }
    );

    const unsubChat = subscribeChatMessagesFromCloud((cloudMsgs) => {
      setChatMessages(cloudMsgs);
    });

    const unsubRegMode = subscribeRegistrationModeFromCloud((cloudMode) => {
      setRegistrationMode(cloudMode);
    });

    const unsubAttention = subscribeLabAttentionFromCloud((cloudAttention) => {
      setLabAttention(cloudAttention);
    });

    const unsubVipScreenTime = subscribeVipScreenTimeSettingsFromCloud(
      (cloudSettings) => {
        setVipScreenTimeSettings(cloudSettings);
        try {
          window.localStorage.setItem(
            VIP_SCREENTIME_STORAGE_KEY,
            JSON.stringify(cloudSettings)
          );
        } catch {
          // Ignore storage quota issues
        }
      }
    );

    const unsubCashEntries = subscribeCashEntriesFromCloud((cloudCashEntries) => {
      setCashEntries(cloudCashEntries);
    });

    const unsubModulVipChecklist = subscribeModulVipChecklistFromCloud(
      (cloudChecklist) => {
        setModulVipChecklist(cloudChecklist);
        try {
          window.localStorage.setItem(
            MODUL_VIP_CHECKLIST_STORAGE_KEY,
            JSON.stringify(cloudChecklist)
          );
        } catch {
          // Ignore storage quota issues
        }
      }
    );

    return () => {
      unsubApplicants();
      unsubStudents();
      unsubChat();
      unsubRegMode();
      unsubAttention();
      unsubVipScreenTime();
      unsubCashEntries();
      unsubModulVipChecklist();
    };
  }, []);

  const updateStudentAndSyncAsync = (
    studentId: string,
    updater: (student: StudentRecord) => StudentRecord,
    options?: { commitAfterCloud?: boolean }
  ): Promise<{ syncedToCloud: boolean; errorMessage?: string }> => {
    // Mode Preview: isolasi penuh di memori sesi — jangan pernah ubah data siswa atau tulis ke Firestore
    if (shouldBypassCloudAssessmentWrite(userRef.current)) {
      const basePreview =
        previewStudentRef.current?.id === studentId
          ? previewStudentRef.current
          : studentsRef.current.find((s) => s.id === studentId);
      if (!basePreview) {
        return Promise.resolve({
          syncedToCloud: false,
          errorMessage: 'Data siswa preview tidak ditemukan.',
        });
      }
      const nextPreview = updater(basePreview);
      previewStudentRef.current = nextPreview;
      setPreviewStudent(nextPreview);
      return Promise.resolve({ syncedToCloud: true });
    }

    const current = studentsRef.current.find((s) => s.id === studentId);
    if (!current) {
      return Promise.resolve({
        syncedToCloud: false,
        errorMessage: 'Data siswa tidak ditemukan di sesi aktif.',
      });
    }
    const updated = updater(current);
    const applyLocalState = () => {
      studentsRef.current = studentsRef.current.map((s) =>
        s.id === studentId ? updated : s
      );
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? updated : s))
      );
    };

    if (!options?.commitAfterCloud) {
      applyLocalState();
    }

    return upsertStudentInCloud(updated)
      .then(() => {
        if (options?.commitAfterCloud) {
          applyLocalState();
        }
        setCloudSyncWarning(null);
        return { syncedToCloud: true };
      })
      .catch((err) => {
        console.error('Firestore student sync error:', err);
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? ` (${String((err as { code?: string }).code)})`
            : '';
        const errText =
          err instanceof Error && err.name === 'CloudPayloadTooLargeError'
            ? err.message
            : `Gagal menyinkronkan data siswa ke Cloud Firestore${code}. Perubahan tersimpan lokal.`;
        setCloudSyncWarning(errText);
        return { syncedToCloud: false, errorMessage: errText };
      });
  };

  const updateStudentAndSync = (
    studentId: string,
    updater: (student: StudentRecord) => StudentRecord
  ) => {
    void updateStudentAndSyncAsync(studentId, updater);
  };

  const allowNewRegistration = useMemo(() => {
    if (registrationMode === 'open') return true;
    if (registrationMode === 'locked') return false;
    return students.length === 0;
  }, [registrationMode, students.length]);

  const handleToggleAllowRegistration = () => {
    const nextMode: RegistrationMode = allowNewRegistration ? 'locked' : 'open';
    setRegistrationMode(nextMode);
    void saveRegistrationModeInCloud(nextMode).catch(() => {
      setCloudSyncWarning(
        'Gagal menyimpan status pendaftaran ke Cloud Firestore.'
      );
    });
  };

  const handleToggleLabAttention = (customMessage?: string) => {
    const nextActive = !labAttention.active;
    const nextMessage =
      customMessage?.trim() ||
      labAttention.message?.trim() ||
      DEFAULT_LAB_ATTENTION_MESSAGE;
    const nextState: LabAttentionState = {
      active: nextActive,
      message: nextMessage,
      updatedAt: new Date().toISOString(),
      activatedBy: user?.name ?? 'Owner / Mentor',
    };
    setLabAttention(nextState);
    void saveLabAttentionInCloud(nextState).catch(() => {
      setCloudSyncWarning(
        'Failed to sync Attention Mode to Cloud Firestore.'
      );
    });
  };

  const handleUpdateLabAttentionMessage = (nextRawMessage: string) => {
    const nextMessage = nextRawMessage.trim() || DEFAULT_LAB_ATTENTION_MESSAGE;
    const nextState: LabAttentionState = {
      ...labAttention,
      message: nextMessage,
      updatedAt: new Date().toISOString(),
      activatedBy: user?.name ?? 'Owner / Mentor',
    };
    setLabAttention(nextState);
    void saveLabAttentionInCloud(nextState).catch(() => {
      setCloudSyncWarning(
        'Failed to update Attention message in Cloud Firestore.'
      );
    });
  };

  const handleUpdateVipScreenTimeSettings = (
    nextSettings: VipScreenTimeSettings
  ) => {
    setVipScreenTimeSettings(nextSettings);
    try {
      window.localStorage.setItem(
        VIP_SCREENTIME_STORAGE_KEY,
        JSON.stringify(nextSettings)
      );
    } catch {
      // Ignore storage errors
    }
    void saveVipScreenTimeSettingsInCloud(nextSettings).catch(() => {
      setCloudSyncWarning(
        'Pengaturan Screen Time VIP disimpan lokal; gagal menyinkronkan ke Cloud Firestore.'
      );
    });
  };

  const persistModulVipChecklist = (
    nextState: ModulVipChecklistState,
    debounceCloud = false
  ) => {
    try {
      window.localStorage.setItem(
        MODUL_VIP_CHECKLIST_STORAGE_KEY,
        JSON.stringify(nextState)
      );
    } catch {
      // Ignore storage quota issues
    }
    if (modulVipSaveTimerRef.current !== null) {
      window.clearTimeout(modulVipSaveTimerRef.current);
      modulVipSaveTimerRef.current = null;
    }
    if (debounceCloud) {
      modulVipSaveTimerRef.current = window.setTimeout(() => {
        modulVipSaveTimerRef.current = null;
        void saveModulVipChecklistInCloud(nextState).catch(() => undefined);
      }, 450);
    } else {
      void saveModulVipChecklistInCloud(nextState).catch(() => undefined);
    }
  };

  const handleToggleModulVipChecklistItem = (itemNo: string) => {
    setModulVipChecklist((prev) => {
      const nextChecked = { ...prev.checkedItems };
      if (nextChecked[itemNo]) {
        delete nextChecked[itemNo];
      } else {
        nextChecked[itemNo] = true;
      }
      const nextState: ModulVipChecklistState = {
        ...prev,
        checkedItems: nextChecked,
        updatedAt: new Date().toISOString(),
        updatedBy: userRef.current?.name ?? 'Owner',
      };
      persistModulVipChecklist(nextState, false);
      return nextState;
    });
  };

  const handleUpdateModulVipNote = (itemNo: string, note: string) => {
    setModulVipChecklist((prev) => {
      const nextNotes = { ...prev.notes };
      if (note.length === 0) {
        delete nextNotes[itemNo];
      } else {
        nextNotes[itemNo] = note;
      }
      const nextState: ModulVipChecklistState = {
        ...prev,
        notes: nextNotes,
        updatedAt: new Date().toISOString(),
        updatedBy: userRef.current?.name ?? 'Owner',
      };
      persistModulVipChecklist(nextState, true);
      return nextState;
    });
  };

  const handleToggleModulVipItemStudent = (
    itemNo: string,
    studentId: string
  ) => {
    const cleanId = studentId.trim();
    if (!cleanId) return;
    const eligibleSet = new Set(
      studentsRef.current
        .filter((s) => isModulVipEligibleStudent(s))
        .map((s) => s.id)
    );
    if (!eligibleSet.has(cleanId)) return;

    setModulVipChecklist((prev) => {
      const nextItemStudents: Record<string, string[]> = {
        ...(prev.itemStudents ?? {}),
      };
      const existing = (nextItemStudents[itemNo] ?? []).filter((id) =>
        eligibleSet.has(id)
      );
      const updated = existing.includes(cleanId)
        ? existing.filter((id) => id !== cleanId)
        : [...existing, cleanId];

      if (updated.length === 0) {
        delete nextItemStudents[itemNo];
      } else {
        nextItemStudents[itemNo] = updated;
      }

      const nextState: ModulVipChecklistState = {
        ...prev,
        itemStudents: nextItemStudents,
        updatedAt: new Date().toISOString(),
        updatedBy: userRef.current?.name ?? 'Owner',
      };
      persistModulVipChecklist(nextState, false);
      return nextState;
    });
  };

  const handleSetModulVipItemStudents = (
    itemNo: string,
    studentIds: string[]
  ) => {
    const eligibleSet = new Set(
      studentsRef.current
        .filter((s) => isModulVipEligibleStudent(s))
        .map((s) => s.id)
    );
    const cleaned = Array.from(
      new Set(studentIds.map((id) => id.trim()).filter((id) => eligibleSet.has(id)))
    );

    setModulVipChecklist((prev) => {
      const nextItemStudents: Record<string, string[]> = {
        ...(prev.itemStudents ?? {}),
      };
      if (cleaned.length === 0) {
        delete nextItemStudents[itemNo];
      } else {
        nextItemStudents[itemNo] = cleaned;
      }

      const nextState: ModulVipChecklistState = {
        ...prev,
        itemStudents: nextItemStudents,
        updatedAt: new Date().toISOString(),
        updatedBy: userRef.current?.name ?? 'Owner',
      };
      persistModulVipChecklist(nextState, false);
      return nextState;
    });
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const isExclusiveTester = (target: AuthUser | null) =>
    Boolean(
      target &&
        (target.batch === 'test' ||
          target.batch === 10 ||
          target.email.toLowerCase() === TEST_ACCOUNT.email.toLowerCase())
    );

  const currentLabStudent = useMemo<StudentRecord | null>(() => {
    if (!user) return null;
    if (user.isPreviewMode && user.role === 'student') {
      if (previewStudent && (!user.studentRecordId || previewStudent.id === user.studentRecordId)) {
        return previewStudent;
      }
    }
    if (students.length === 0) return null;
    if (user.studentRecordId) {
      const exact = students.find((s) => s.id === user.studentRecordId);
      if (exact) return exact;
    }
    const byEmail = students.find(
      (s) => s.email.toLowerCase() === user.email.toLowerCase()
    );
    if (byEmail) return byEmail;
    if (user.role === 'mentor' || isExclusiveTester(user)) {
      return (
        [...students].reverse().find((s) => s.batch === user.batch) ??
        students[students.length - 1]
      );
    }
    return null;
  }, [user, students, previewStudent]);

  useEffect(() => {
    if (!user?.isPreviewMode || user.role !== 'student') {
      if (previewStudent !== null) setPreviewStudent(null);
      return;
    }
    if (
      previewStudent &&
      (!user.studentRecordId || previewStudent.id === user.studentRecordId)
    ) {
      return;
    }
    const target =
      (user.studentRecordId
        ? students.find((s) => s.id === user.studentRecordId)
        : undefined) ??
      students.find(
        (s) => s.email.toLowerCase() === user.email.toLowerCase()
      ) ??
      students[0];
    if (target) {
      setPreviewStudent(cloneStudentForPreview(target));
    }
  }, [user, students, previewStudent]);

  const needsStudentOnboarding = useMemo(() => {
    if (
      !user ||
      user.role !== 'student' ||
      user.isPreviewMode ||
      isExclusiveTester(user)
    ) {
      return false;
    }
    if (user.studentRecordId && students.some((s) => s.id === user.studentRecordId)) {
      return false;
    }
    return !students.some(
      (s) => s.email.toLowerCase() === user.email.toLowerCase()
    );
  }, [user, students]);

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const screenTimeStudentKey =
    user &&
    user.role === 'student' &&
    !user.isPreviewMode &&
    !isExclusiveTester(user)
      ? currentLabStudent?.id ?? user.id
      : '';
  const [screenTimeRecord, setScreenTimeRecord] = useState<ScreenTimeRecord>(() =>
    readScreenTimeRecord(screenTimeStudentKey, getLocalDateKey())
  );

  const currentSubscriptionState = useMemo(
    () => evaluateStudentSubscription(currentLabStudent, nowMs),
    [currentLabStudent, nowMs]
  );

  const isSubscriptionLockedStudent = Boolean(
    activePage === 'lab' &&
      user &&
      user.role === 'student' &&
      !user.isPreviewMode &&
      !isExclusiveTester(user) &&
      !needsStudentOnboarding &&
      currentLabStudent &&
      currentSubscriptionState.kind === 'expired'
  );

  const activeVipScreenPolicy =
    user &&
    user.role === 'student' &&
    resolveStudentLearningTrack(currentLabStudent) === 'accelerate-vip'
      ? vipScreenTimeSettings
      : null;

  useEffect(() => {
    if (!screenTimeStudentKey) return;
    const todayKey = getLocalDateKey();
    setScreenTimeRecord(readScreenTimeRecord(screenTimeStudentKey, todayKey));
  }, [screenTimeStudentKey]);

  useEffect(() => {
    if (
      activePage !== 'lab' ||
      !user ||
      user.role !== 'student' ||
      isExclusiveTester(user) ||
      needsStudentOnboarding ||
      isSubscriptionLockedStudent ||
      !screenTimeStudentKey
    ) {
      return;
    }

    const tickInterval = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      setNowMs(now);
      setScreenTimeRecord(
        advanceScreenTimeTick(
          screenTimeStudentKey,
          getLocalDateKey(),
          15,
          now,
          activeVipScreenPolicy
        )
      );
    }, 15000);

    return () => window.clearInterval(tickInterval);
  }, [
    activePage,
    user,
    needsStudentOnboarding,
    isSubscriptionLockedStudent,
    screenTimeStudentKey,
    activeVipScreenPolicy,
  ]);

  useEffect(() => {
    if (!screenTimeRecord.lockedUntilMs) return;
    const lockTimer = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      if (
        screenTimeStudentKey &&
        screenTimeRecord.lockedUntilMs !== null &&
        now >= screenTimeRecord.lockedUntilMs
      ) {
        setScreenTimeRecord(
          readScreenTimeRecord(screenTimeStudentKey, getLocalDateKey(), now)
        );
      }
    }, 1000);
    return () => window.clearInterval(lockTimer);
  }, [screenTimeRecord.lockedUntilMs, screenTimeStudentKey]);

  const handleAuthenticated = (authenticatedUser: AuthUser) => {
    const matched =
      authenticatedUser.role === 'student'
        ? students.find(
            (s) =>
              s.email.toLowerCase() === authenticatedUser.email.toLowerCase()
          )
        : undefined;

    if (matched && !isPhoneDeviceForAttendance()) {
      const todayKey = getLocalDateKey();
      updateStudentAndSync(matched.id, (s) =>
        applySessionRolloverPendingCheck(s, todayKey)
      );
    }

    setUser(
      matched
        ? {
            ...authenticatedUser,
            name: matched.name,
            batch: matched.batch,
            studentRecordId: matched.id,
          }
        : authenticatedUser
    );
    setActivePage('lab');
    setLoginRoleIntent('student');
    setLoginPortalIntent(undefined);
    setPreselectedLoginStudent(null);
    const resolvedTarget = pendingLabMenuAfterLogin;
    setPendingLabMenuAfterLogin(null);
    setActiveLabMenu(
      resolvedTarget ??
        (authenticatedUser.role === 'mentor'
          ? 'owner-dashboard'
          : 'student-dashboard')
    );
    setMentorBatchFilter('all');
  };

  const handleLogout = async () => {
    await signOutAuth();
    try {
      window.sessionStorage.removeItem(SESSION_USER_KEY);
      Object.keys(window.sessionStorage).forEach((k) => {
        if (k.startsWith('ids_typing_gate_v1:')) {
          window.sessionStorage.removeItem(k);
        }
      });
    } catch {
      // Ignore storage errors
    }
    previewStudentRef.current = null;
    setPreviewStudent(null);
    setLoginRoleIntent('student');
    setLoginPortalIntent(undefined);
    setPreselectedLoginStudent(null);
    setUser(null);
  };

  const handleEnterStudentPreview = (targetStudentId?: string) => {
    if (!user || !user.canUseMentorTools) return;
    const pool = studentsRef.current;
    const target =
      (targetStudentId
        ? pool.find((s) => s.id === targetStudentId)
        : undefined) ??
      pool.find((s) => resolveStudentLearningTrack(s) === 'accelerate') ??
      [...pool].reverse().find((s) => s.batch === user.batch) ??
      pool[0];
    if (!target) return;

    const cloned = cloneStudentForPreview(target);
    previewStudentRef.current = cloned;
    setPreviewStudent(cloned);
    setUser(buildPreviewAuthUser(cloned, user));
    const track = resolveStudentLearningTrack(cloned);
    if (track === 'accelerate') {
      setAccelerateSelectedTier(undefined);
    } else if (track === 'accelerate-vip') {
      setAccelerateVipSelectedModule(undefined);
    }
    setActiveLabMenu('student-dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetPreviewSnapshot = () => {
    if (!user?.isPreviewMode) return;
    const targetId = previewStudentRef.current?.id ?? user.studentRecordId;
    const freshSource = studentsRef.current.find((s) => s.id === targetId);
    if (!freshSource) return;
    const cloned = cloneStudentForPreview(freshSource);
    previewStudentRef.current = cloned;
    setPreviewStudent(cloned);
  };

  const handleExitPreviewMode = () => {
    if (!user || !user.canUseMentorTools) return;
    previewStudentRef.current = null;
    setPreviewStudent(null);
    setUser({
      ...user,
      role: 'mentor',
      isPreviewMode: false,
      canUseMentorTools: true,
      name: TEST_ACCOUNT.name,
      email: TEST_ACCOUNT.email,
      studentRecordId: undefined,
    });
    setActiveLabMenu('owner-dashboard');
  };

  const handleSwitchRole = (nextRole: UserRole) => {
    if (!user || !user.canUseMentorTools) return;
    if (nextRole === 'student') {
      handleEnterStudentPreview(user.studentRecordId);
      return;
    }
    if (user.role !== 'mentor' || user.isPreviewMode) {
      handleExitPreviewMode();
    }
  };

  const getMaxLocalStudentCodeNum = () => {
    const allCodes = [
      ...studentsRef.current.map((s) => s.studentCode),
      ...applicantsRef.current.map((a) => a.studentCode ?? ''),
    ];
    return allCodes.reduce((max, code) => {
      const num = extractStudentCodeNumber(code);
      return num > max ? num : max;
    }, 0);
  };

  const getNextStudentCode = () =>
    formatStudentCode(getMaxLocalStudentCodeNum() + 1);

  const resolveNextStudentCodeFromCloud = async (): Promise<string> => {
    const localMax = getMaxLocalStudentCodeNum();
    try {
      const cloudMax = await getLatestMaxStudentCodeFromCloud();
      return formatStudentCode(Math.max(localMax, cloudMax) + 1);
    } catch {
      return formatStudentCode(localMax + 1);
    }
  };

  const handleAddStudent = (input: NewStudentInput): StudentRecord => {
    const nextCode = input.studentCode?.trim() || getNextStudentCode();
    const levelScores: Record<number, number> = {};
    for (let lvl = MIN_LEVEL; lvl < input.initialLevel; lvl++) {
      levelScores[lvl] = 90;
    }
    levelScores[input.initialLevel] = 0;

    const startMeta = getLevelMeta(input.initialLevel);
    const createdAtIso = new Date().toISOString();
    const hasTransferProof = Boolean(input.transferProofDataUrl?.trim());
    const resolvedSubType =
      input.subscriptionType ??
      (input.learningMode === 'voucher' ? 'voucher' : undefined);
    const shouldStartSub =
      input.learningMode === 'online' ||
      input.learningMode === 'voucher' ||
      hasTransferProof ||
      Boolean(input.subscriptionStartDate) ||
      Boolean(input.subscriptionExpiresAt);
    const resolvedSubStart = shouldStartSub
      ? input.subscriptionStartDate ||
        (hasTransferProof || resolvedSubType === 'voucher'
          ? JANUARY_2027_START_ISO
          : input.transferUploadedAt || createdAtIso)
      : undefined;
    const resolvedSubExpires = resolvedSubStart
      ? input.subscriptionExpiresAt ||
        (resolvedSubType === 'voucher'
          ? addDaysIso(resolvedSubStart, 60)
          : hasTransferProof
            ? JANUARY_2027_EXPIRES_ISO
            : addDaysIso(resolvedSubStart, SUBSCRIPTION_DAYS))
      : undefined;

    const newRecord: StudentRecord = {
      id: `stu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentCode: nextCode,
      name: input.name,
      birthPlace: input.birthPlace,
      birthDate: input.birthDate,
      parentName: input.parentName,
      ...(normalizePhoneNumber(input.parentPhoneNumber)
        ? { parentPhoneNumber: normalizePhoneNumber(input.parentPhoneNumber) }
        : {}),
      schoolOrigin: normalizeSchoolOrigin(input.schoolOrigin),
      gradeClass: input.gradeClass,
      address: input.address,
      structuredAddress: input.structuredAddress,
      email: input.email,
      phoneNumber: normalizePhoneNumber(input.phoneNumber),
      photoDataUrl: input.photoDataUrl,
      ...(input.learningMode ? { learningMode: input.learningMode } : {}),
      ...(input.learningMode === 'vip'
        ? {
            learningTrack: 'accelerate-vip' as const,
            accelerateVipProgress: {
              activeModule: 1 as const,
              completedCount: 0,
              totalModules: 12 as const,
              progressPct: 0,
              graduated: false,
              updatedAt: createdAtIso,
              modules: {},
            },
          }
        : {}),
      ...(resolvedSubType ? { subscriptionType: resolvedSubType } : {}),
      ...(input.voucherCode
        ? { voucherCode: normalizeVoucherCode(input.voucherCode) }
        : {}),
      ...(input.monthlyFee ? { monthlyFee: input.monthlyFee } : {}),
      ...(input.transferProofDataUrl
        ? { transferProofDataUrl: input.transferProofDataUrl }
        : {}),
      ...(input.transferUploadedAt
        ? { transferUploadedAt: input.transferUploadedAt }
        : {}),
      ...(resolvedSubStart ? { subscriptionStartDate: resolvedSubStart } : {}),
      ...(resolvedSubExpires
        ? { subscriptionExpiresAt: resolvedSubExpires }
        : {}),
      ...(input.agreedToTerms !== undefined
        ? { agreedToTerms: input.agreedToTerms }
        : {}),
      ...(input.agreedMonthlyFee !== undefined
        ? { agreedMonthlyFee: input.agreedMonthlyFee }
        : {}),
      batch: input.batch,
      pcNumber: input.pcNumber,
      ...(input.vipReservedBatches && input.vipReservedBatches.length > 1
        ? { vipReservedBatches: input.vipReservedBatches }
        : {}),
      level: input.initialLevel,
      score: 0,
      levelScores,
      mentorNote: `Siswa baru terdaftar pada Level ${input.initialLevel} (${startMeta.title}). Siap memulai sesi praktik mingguan.`,
      lastSessionDate: '',
      attendanceDates: [],
      createdAt: createdAtIso,
    };

    setStudents((prev) => [...prev, newRecord]);
    setTrackedStudentId(newRecord.id);
    void upsertStudentInCloud(newRecord).catch(() => {
      setCloudSyncWarning(
        'Gagal menyinkronkan siswa baru ke Cloud Firestore.'
      );
    });
    if (hasTransferProof || resolvedSubType === 'voucher') {
      const cleanVoucher = normalizeVoucherCode(newRecord.voucherCode);
      const isFreeVoucherCode =
        Boolean(cleanVoucher) &&
        (FREE_VOUCHER_CODES as readonly string[]).includes(cleanVoucher);
      const autoFee =
        !hasTransferProof && isFreeVoucherCode
          ? 0
          : newRecord.monthlyFee ??
            (newRecord.learningMode === 'online'
              ? 50000
              : newRecord.learningMode === 'vip'
                ? 250000
                : newRecord.learningMode === 'voucher' || resolvedSubType === 'voucher'
                  ? 400000
                  : 100000);
      recordCashEntry({
        student: newRecord,
        amount: autoFee,
        paymentMethod: resolvedSubType === 'voucher' ? 'Voucher' : 'Bank Transfer',
        source: resolvedSubType === 'voucher' ? 'voucher' : 'transfer-proof',
        validityLabel: JANUARY_2027_VALIDITY_LABEL,
        note:
          !hasTransferProof && isFreeVoucherCode
            ? `Pendaftaran kode voucher gratis (${cleanVoucher}).`
            : resolvedSubType === 'voucher'
              ? 'Pendaftaran / aktivasi paket Voucher.'
              : 'Bukti transfer diterima saat pendaftaran / assign siswa.',
      });
    }
    return newRecord;
  };

  const handleCompleteStudentOnboarding = async (input: NewStudentInput) => {
    const resolvedCode =
      input.studentCode?.trim() || (await resolveNextStudentCodeFromCloud());
    const created = handleAddStudent({ ...input, studentCode: resolvedCode });
    setUser((prev) =>
      prev
        ? {
            ...prev,
            name: created.name,
            email: created.email,
            batch: created.batch,
            studentRecordId: created.id,
          }
        : null
    );
    setActiveLabMenu('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitApplicant = async (
    input: NewStudentInput
  ): Promise<ApplicantRecord> => {
    const blockedCheck = findBlockedApplicantName(
      input.name,
      studentsRef.current
    );
    if (blockedCheck.blocked) {
      throw new BlockedApplicantRegistrationError(blockedCheck.reason);
    }

    const normInputEmail = input.email.trim().toLowerCase();
    const normInputName = input.name.trim().toUpperCase().replace(/\s+/g, ' ');
    const duplicateApplicant = applicantsRef.current.find(
      (a) =>
        (normInputEmail && a.email.trim().toLowerCase() === normInputEmail) ||
        (normInputName &&
          a.name.trim().toUpperCase().replace(/\s+/g, ' ') === normInputName)
    );
    if (duplicateApplicant) {
      throw new Error(
        `Pendaftar atas nama "${duplicateApplicant.name}" sudah terdaftar pada antrean Pendaftar Baru (${duplicateApplicant.studentCode ?? 'menunggu verifikasi'}). Tidak perlu mendaftar ulang.`
      );
    }

    const paymentCheck = validateRegistrationPaymentEligibility(
      {
        learningMode: input.learningMode,
        transferProofDataUrl: input.transferProofDataUrl,
        voucherCode: input.voucherCode,
      },
      {
        students: studentsRef.current,
        applicants: applicantsRef.current,
      }
    );
    if (!paymentCheck.valid) {
      throw new Error(paymentCheck.reason);
    }

    const resolvedCode =
      input.studentCode?.trim() || (await resolveNextStudentCodeFromCloud());
    const { isFull: isWaitlist } = getRegistrationQuotaStats(
      applicantsRef.current.length,
      studentsRef.current.length
    );

    const newApplicant: ApplicantRecord = {
      id: `app-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentCode: resolvedCode,
      name: input.name,
      birthPlace: input.birthPlace,
      birthDate: input.birthDate,
      parentName: input.parentName,
      ...(normalizePhoneNumber(input.parentPhoneNumber)
        ? { parentPhoneNumber: normalizePhoneNumber(input.parentPhoneNumber) }
        : {}),
      schoolOrigin: normalizeSchoolOrigin(input.schoolOrigin),
      gradeClass: input.gradeClass,
      address: input.address,
      structuredAddress: input.structuredAddress,
      email: input.email,
      phoneNumber: normalizePhoneNumber(input.phoneNumber),
      photoDataUrl: input.photoDataUrl,
      ...(input.learningMode ? { learningMode: input.learningMode } : {}),
      ...(input.subscriptionType
        ? { subscriptionType: input.subscriptionType }
        : paymentCheck.method === 'voucher' || input.learningMode === 'voucher'
          ? { subscriptionType: 'voucher' as const }
          : {}),
      ...(paymentCheck.method === 'voucher' &&
      paymentCheck.normalizedVoucherCode
        ? { voucherCode: paymentCheck.normalizedVoucherCode }
        : {}),
      ...(input.monthlyFee ? { monthlyFee: input.monthlyFee } : {}),
      ...(input.transferProofDataUrl
        ? { transferProofDataUrl: input.transferProofDataUrl }
        : {}),
      ...(input.transferUploadedAt
        ? { transferUploadedAt: input.transferUploadedAt }
        : {}),
      ...(input.subscriptionStartDate
        ? { subscriptionStartDate: input.subscriptionStartDate }
        : {}),
      ...(input.subscriptionExpiresAt
        ? { subscriptionExpiresAt: input.subscriptionExpiresAt }
        : {}),
      ...(input.agreedToTerms !== undefined
        ? { agreedToTerms: input.agreedToTerms }
        : {}),
      ...(input.agreedMonthlyFee !== undefined
        ? { agreedMonthlyFee: input.agreedMonthlyFee }
        : {}),
      ...(isWaitlist ? { isWaitlist: true } : {}),
      submittedAt: new Date().toISOString(),
      verificationStatus: 'pending',
    };
    const prevApplicants = applicantsRef.current;
    const nextApplicants = deduplicateApplicants([newApplicant, ...prevApplicants]);
    applicantsRef.current = nextApplicants;
    setApplicants(nextApplicants);
    try {
      await upsertApplicantInCloud(newApplicant);
    } catch (err) {
      applicantsRef.current = prevApplicants;
      setApplicants(prevApplicants);
      setCloudSyncWarning(
        'Gagal mengirim data pendaftaran ke Cloud Firestore. Coba periksa koneksi internet.'
      );
      throw err instanceof Error
        ? err
        : new Error(
            'Gagal menyimpan data pendaftaran ke server Cloud Firestore. Silakan coba lagi.'
          );
    }
    return newApplicant;
  };

  const handleVerifyApplicant = (applicantId: string) => {
    const now = new Date().toISOString();
    const target = applicantsRef.current.find((app) => app.id === applicantId);
    if (!target) return;
    const updated: ApplicantRecord = {
      ...target,
      verificationStatus: 'verified',
      verifiedAt: target.verifiedAt ?? now,
    };
    setApplicants((prev) =>
      prev.map((app) => (app.id === applicantId ? updated : app))
    );
    void upsertApplicantInCloud(updated).catch(() => {
      setCloudSyncWarning(
        'Gagal memperbarui status verifikasi pendaftar di Cloud Firestore.'
      );
    });
  };

  const handleAssignApplicantToBatch = (
    applicantId: string,
    assignment: {
      batch: BatchNumber;
      pcNumber: number;
      vipReservedBatches?: BatchNumber[];
      initialLevel: number;
    }
  ) => {
    const target = applicantsRef.current.find((a) => a.id === applicantId);
    if (!target) return;

    handleAddStudent({
      studentCode: target.studentCode,
      name: target.name,
      birthPlace: target.birthPlace,
      birthDate: target.birthDate,
      parentName: target.parentName,
      parentPhoneNumber: target.parentPhoneNumber,
      schoolOrigin: target.schoolOrigin,
      gradeClass: target.gradeClass,
      address: target.address,
      structuredAddress: target.structuredAddress,
      email: target.email,
      phoneNumber: target.phoneNumber,
      photoDataUrl: target.photoDataUrl,
      learningMode: target.learningMode,
      ...(target.subscriptionType
        ? { subscriptionType: target.subscriptionType }
        : {}),
      ...(target.voucherCode ? { voucherCode: target.voucherCode } : {}),
      monthlyFee: target.monthlyFee,
      transferProofDataUrl: target.transferProofDataUrl,
      transferUploadedAt: target.transferUploadedAt,
      subscriptionStartDate: target.subscriptionStartDate,
      subscriptionExpiresAt: target.subscriptionExpiresAt,
      agreedToTerms: target.agreedToTerms,
      agreedMonthlyFee: target.agreedMonthlyFee,
      batch: assignment.batch,
      pcNumber: assignment.pcNumber,
      vipReservedBatches: assignment.vipReservedBatches,
      initialLevel: assignment.initialLevel,
    });
    // Also remove any matching duplicate entries for the same applicant ID, code, or email
    const normEmail = target.email.trim().toLowerCase();
    const removedIds = applicantsRef.current
      .filter(
        (a) =>
          a.id === applicantId ||
          (normEmail && a.email.trim().toLowerCase() === normEmail)
      )
      .map((a) => a.id);
    if (removedIds.length === 0) removedIds.push(applicantId);
    const removedSet = new Set(removedIds);
    applicantsRef.current = applicantsRef.current.filter(
      (a) => !removedSet.has(a.id)
    );
    setApplicants((prev) => prev.filter((a) => !removedSet.has(a.id)));
    removedIds.forEach((id) => {
      void deleteApplicantInCloud(id).catch(() => undefined);
    });
  };

  const handleDeleteApplicant = (applicantId: string) => {
    applicantsRef.current = applicantsRef.current.filter(
      (a) => a.id !== applicantId
    );
    setApplicants((prev) => prev.filter((a) => a.id !== applicantId));
    void deleteApplicantInCloud(applicantId).catch(() => undefined);
  };

  const handleCommitSeatPlan = (commit: BatchSeatDraftCommit) => {
    for (const move of commit.studentMoves) {
      updateStudentAndSync(move.studentId, (s) => ({
        ...s,
        batch: move.batch,
        pcNumber: move.pcNumber,
        vipReservedBatches: move.vipReservedBatches,
      }));
    }
    for (const place of commit.applicantPlacements) {
      handleAssignApplicantToBatch(place.applicantId, {
        batch: place.batch,
        pcNumber: place.pcNumber,
        vipReservedBatches: place.vipReservedBatches,
        initialLevel: place.initialLevel,
      });
    }
    // Any seated student removed/unseated via Seat Planner is returned to New Applicants (not permanently lost!)
    for (const unseatedId of commit.studentUnseats) {
      const targetStudent = studentsRef.current.find((s) => s.id === unseatedId);
      if (!targetStudent) continue;
      const restoredApplicant = studentToApplicantRecord(targetStudent);
      applicantsRef.current = [restoredApplicant, ...applicantsRef.current];
      setApplicants((prev) => [restoredApplicant, ...prev]);
      void upsertApplicantInCloud(restoredApplicant).catch(() => {
        setCloudSyncWarning(
          'Gagal mengembalikan siswa ke daftar Pendaftar Baru di Cloud Firestore.'
        );
      });
      handleDeleteStudent(targetStudent.id);
    }
  };

  const handleUpdateStudentPhoto = (
    studentId: string,
    photoDataUrl: string | undefined
  ) => {
    updateStudentAndSync(studentId, (s) => ({ ...s, photoDataUrl }));
  };

  const recordCashEntry = (input: {
    id?: string;
    student?: StudentRecord;
    studentName?: string;
    amount: number;
    paymentMethod: CashJournalEntry['paymentMethod'];
    source: CashJournalEntry['source'];
    validityLabel?: string;
    note?: string;
    recordedBy?: string;
    recordedAt?: string;
  }): CashJournalEntry => {
    const cleanName = (input.student?.name ?? input.studentName ?? 'Student')
      .trim()
      .slice(0, 120) || 'Student';
    const cleanAmount = Math.max(
      0,
      Math.min(100000000, Math.round(Number(input.amount) || 0))
    );
    const cleanNote = input.note?.trim().slice(0, 500);
    const cleanValidity = input.validityLabel?.trim().slice(0, 120);
    const cleanRecorder = (input.recordedBy || user?.name || 'Owner')
      .trim()
      .slice(0, 120);
    const entryId =
      input.id?.trim().slice(0, 128) ||
      `cash-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const entry: CashJournalEntry = {
      id: entryId,
      ...(input.student?.id ? { studentId: input.student.id } : {}),
      ...(input.student?.studentCode?.trim()
        ? { studentCode: input.student.studentCode.trim().slice(0, 40) }
        : {}),
      studentName: cleanName,
      ...(input.student?.batch ? { batch: input.student.batch } : {}),
      ...(input.student?.subscriptionType
        ? { subscriptionType: input.student.subscriptionType }
        : {}),
      ...(input.student?.learningMode
        ? { learningMode: input.student.learningMode }
        : {}),
      amount: cleanAmount,
      paymentMethod: input.paymentMethod,
      source: input.source,
      ...(cleanValidity ? { validityLabel: cleanValidity } : {}),
      ...(cleanNote ? { note: cleanNote } : {}),
      ...(cleanRecorder ? { recordedBy: cleanRecorder } : {}),
      recordedAt: input.recordedAt || new Date().toISOString(),
    };
    cashEntriesRef.current = [
      entry,
      ...cashEntriesRef.current.filter((e) => e.id !== entry.id),
    ];
    setCashEntries((prev) => [
      entry,
      ...prev.filter((e) => e.id !== entry.id),
    ]);
    void upsertCashEntryInCloud(entry).catch(() => {
      setCloudSyncWarning(
        'Catatan Jurnal Uang Masuk disimpan lokal; menunggu sinkronisasi Cloud Firestore.'
      );
    });
    return entry;
  };

  const handleUploadRenewalProof = (studentId: string, proofDataUrl: string) => {
    if (shouldBypassCloudAssessmentWrite(userRef.current)) return;
    const nowIso = new Date().toISOString();
    const targetStudent = studentsRef.current.find((s) => s.id === studentId);
    updateStudentAndSync(studentId, (s) => ({
      ...s,
      transferProofDataUrl: proofDataUrl,
      transferUploadedAt: nowIso,
      subscriptionStartDate: JANUARY_2027_START_ISO,
      subscriptionExpiresAt: JANUARY_2027_EXPIRES_ISO,
      subscriptionDeactivated: false,
      subscriptionDeactivatedAt: undefined,
    }));
    if (targetStudent) {
      const fee =
        targetStudent.monthlyFee ??
        (targetStudent.learningMode === 'online'
          ? 50000
          : targetStudent.learningMode === 'vip'
            ? 250000
            : targetStudent.learningMode === 'voucher'
              ? 400000
              : 100000);
      recordCashEntry({
        student: targetStudent,
        amount: fee,
        paymentMethod: 'Bank Transfer',
        source: 'transfer-proof',
        validityLabel: JANUARY_2027_VALIDITY_LABEL,
        note: 'Upload bukti transfer perpanjangan subscription.',
      });
    }
  };

  const handleRenewStudentSubscription = (studentId: string) => {
    const nowIso = new Date().toISOString();
    const expiresIso = addDaysIso(nowIso, SUBSCRIPTION_DAYS);
    updateStudentAndSync(studentId, (s) => ({
      ...s,
      subscriptionStartDate: nowIso,
      subscriptionExpiresAt: expiresIso,
      subscriptionDeactivated: false,
      subscriptionDeactivatedAt: undefined,
    }));
  };

  const handleActivateJan2027Subscription = (studentId: string) => {
    updateStudentAndSync(studentId, (s) => ({
      ...s,
      subscriptionStartDate: JANUARY_2027_START_ISO,
      subscriptionExpiresAt: JANUARY_2027_EXPIRES_ISO,
      subscriptionDeactivated: false,
      subscriptionDeactivatedAt: undefined,
    }));
  };

  const handleMarkSubscriptionPaidManual = (
    studentId: string,
    amount: number
  ) => {
    const targetStudent = studentsRef.current.find((s) => s.id === studentId);
    handleActivateJan2027Subscription(studentId);
    if (targetStudent) {
      recordCashEntry({
        student: targetStudent,
        amount,
        paymentMethod: 'Cash / Manual',
        source: 'manual-subscription',
        validityLabel: JANUARY_2027_VALIDITY_LABEL,
        note: 'Pembayaran dicatat manual dari menu Subscription (Unpaid → Paid).',
      });
    }
  };

  const handleAddManualCashEntry = (input: {
    studentId?: string;
    studentName: string;
    amount: number;
    paymentMethod: CashJournalEntry['paymentMethod'];
    note?: string;
  }) => {
    const targetStudent = input.studentId
      ? studentsRef.current.find((s) => s.id === input.studentId)
      : undefined;
    recordCashEntry({
      student: targetStudent,
      studentName: input.studentName,
      amount: input.amount,
      paymentMethod: input.paymentMethod,
      source: 'manual-journal',
      validityLabel: targetStudent
        ? resolveOwnerSubscriptionSummary(targetStudent).validityLabel
        : undefined,
      note: input.note || 'Pemasukan manual dari Jurnal Uang Masuk.',
    });
  };

  const handleDeleteCashEntry = (entryId: string) => {
    cashEntriesRef.current = cashEntriesRef.current.filter(
      (e) => e.id !== entryId
    );
    setCashEntries((prev) => prev.filter((e) => e.id !== entryId));
    void deleteCashEntryInCloud(entryId).catch(() => {
      setCloudSyncWarning(
        'Gagal menghapus catatan Jurnal Uang Masuk di Cloud Firestore.'
      );
    });
  };

  const handleSyncPaidStudentsToJournal = (): number => {
    const existingStudentIds = new Set(
      cashEntriesRef.current
        .map((e) => e.studentId)
        .filter((id): id is string => Boolean(id))
    );
    let addedCount = 0;
    for (const student of studentsRef.current) {
      if (existingStudentIds.has(student.id)) continue;
      const summary = resolveOwnerSubscriptionSummary(student);
      if (!summary.isPaid || summary.subscriptionType === 'free') continue;
      if (!summary.hasTransferProof && summary.subscriptionType !== 'voucher') {
        continue;
      }
      const fee =
        student.monthlyFee ??
        (student.learningMode === 'online'
          ? 50000
          : student.learningMode === 'vip'
            ? 250000
            : student.learningMode === 'voucher' ||
                summary.subscriptionType === 'voucher'
              ? 400000
              : 100000);
      recordCashEntry({
        id: `cash-sync-${student.id}`,
        student,
        amount: fee,
        paymentMethod:
          summary.subscriptionType === 'voucher' ? 'Voucher' : 'Bank Transfer',
        source:
          summary.subscriptionType === 'voucher'
            ? 'voucher'
            : 'transfer-proof',
        validityLabel: summary.validityLabel,
        note:
          summary.subscriptionType === 'voucher'
            ? 'Sinkronisasi siswa paket Voucher aktif.'
            : 'Sinkronisasi siswa Paid dengan bukti transfer.',
        recordedBy: 'System Sync',
        recordedAt:
          student.transferUploadedAt ||
          student.subscriptionStartDate ||
          student.createdAt,
      });
      existingStudentIds.add(student.id);
      addedCount += 1;
    }
    return addedCount;
  };

  const handleDeactivateStudentSubscription = (studentId: string) => {
    const nowIso = new Date().toISOString();
    updateStudentAndSync(studentId, (s) => ({
      ...s,
      subscriptionDeactivated: true,
      subscriptionDeactivatedAt: nowIso,
    }));
  };

  const handleGraduateStudentSubscription = (studentId: string) => {
    const nowIso = new Date().toISOString();
    updateStudentAndSync(studentId, (s) => ({
      ...s,
      subscriptionGraduated: true,
      subscriptionGraduatedAt: nowIso,
      subscriptionDeactivated: false,
      subscriptionDeactivatedAt: undefined,
    }));
  };

  const handleChangeStudentSubscriptionType = (
    studentId: string,
    nextType: 'regular' | 'free' | 'voucher'
  ) => {
    updateStudentAndSync(studentId, (s) => ({
      ...s,
      subscriptionType: nextType,
      ...(nextType === 'voucher' && (!s.subscriptionStartDate || !s.subscriptionExpiresAt)
        ? {
            subscriptionStartDate: JANUARY_2027_START_ISO,
            subscriptionExpiresAt: JANUARY_2027_EXPIRES_ISO,
          }
        : {}),
      subscriptionDeactivated: false,
      subscriptionDeactivatedAt: undefined,
    }));
  };

  const handleUpdateStudentPhones = (
    studentId: string,
    patch: { parentPhoneNumber?: string; phoneNumber?: string }
  ) => {
    updateStudentAndSync(studentId, (s) => ({
      ...s,
      ...(patch.parentPhoneNumber !== undefined
        ? { parentPhoneNumber: normalizePhoneNumber(patch.parentPhoneNumber) }
        : {}),
      ...(patch.phoneNumber !== undefined
        ? { phoneNumber: normalizePhoneNumber(patch.phoneNumber) }
        : {}),
    }));
  };

  const handleChangeStudentLearningTrack = (
    studentId: string,
    nextTrack: LearningTrack
  ) => {
    updateStudentAndSync(studentId, (s) => ({
      ...s,
      learningTrack: nextTrack,
      ...(nextTrack !== 'accelerate-vip'
        ? { vipReservedBatches: undefined }
        : {}),
      ...(nextTrack === 'accelerate' && !s.accelerateProgress
        ? {
            accelerateProgress: {
              activeTier: 1,
              graduated: false,
              updatedAt: new Date().toISOString(),
              tiers: {},
            },
          }
        : {}),
      ...(nextTrack === 'accelerate-vip' && !s.accelerateVipProgress
        ? {
            accelerateVipProgress: {
              activeModule: 1,
              completedCount: 0,
              totalModules: 12,
              progressPct: 0,
              graduated: false,
              updatedAt: new Date().toISOString(),
              modules: {},
            },
          }
        : {}),
    }));
  };

  const handleSaveAccelerateTierSubmission = async (
    studentId: string,
    submission: AccelerateTierSubmission,
    submitForReview: boolean
  ): Promise<{ syncedToCloud: boolean; errorMessage?: string }> => {
    const nowIso = new Date().toISOString();
    const persistedSubmission: AccelerateTierSubmission = {
      ...submission,
      syncStatus: 'synced',
      storageConfirmed: true,
      syncError: undefined,
    };
    const res = await updateStudentAndSyncAsync(
      studentId,
      (s) => {
        const current = normalizeAccelerateProgress(s);
        const nextTiers: Record<number, AccelerateTierSubmission> = {
          ...current.tiers,
          [persistedSubmission.tier]: persistedSubmission,
        };
        return recordStudentTaskAttendance({
          ...s,
          liveActivity: submitForReview
            ? {
                kind: 'ready',
                level: persistedSubmission.tier,
                stepIndex: 0,
                label: `Tier ${persistedSubmission.tier} Dikirim untuk Verifikasi Mentor`,
                updatedAt: nowIso,
              }
            : {
                kind: 'working',
                level: persistedSubmission.tier,
                stepIndex: 0,
                label: `Draf Tier ${persistedSubmission.tier} Disimpan`,
                updatedAt: nowIso,
              },
          accelerateProgress: {
            ...current,
            updatedAt: nowIso,
            tiers: nextTiers,
          },
        });
      },
      { commitAfterCloud: true }
    );
    return res;
  };

  const handleGradeAccelerateTier = (
    studentId: string,
    tier: AccelerateTierNumber,
    params: {
      score: string | number;
      pass: boolean;
      mentorReviewed?: boolean;
      mentorCriteriaChecked?: string[];
      feedback?: string;
      correctionReason?: string;
    }
  ): { ok: boolean; error?: string } => {
    const target = studentsRef.current.find((s) => s.id === studentId);
    if (!target) {
      return { ok: false, error: 'Data siswa tidak ditemukan.' };
    }
    const graded = applyAccelerateTierGradeToStudent(target, tier, {
      scoreInput: params.score,
      pass: params.pass,
      mentorReviewed: params.mentorReviewed,
      mentorCriteriaChecked: params.mentorCriteriaChecked,
      feedback: params.feedback,
      correctionReason: params.correctionReason,
      correctedBy: user?.name ?? 'Owner / Mentor',
    });
    if (!graded.ok) {
      return { ok: false, error: graded.error };
    }
    updateStudentAndSync(studentId, () => graded.updatedStudent);
    return { ok: true };
  };

  const handleSaveVipModuleSubmission = async (
    studentId: string,
    submission: AccelerateVipModuleSubmission,
    submitForReview: boolean
  ): Promise<{ syncedToCloud: boolean; errorMessage?: string }> => {
    const nowIso = new Date().toISOString();
    const persistedSubmission: AccelerateVipModuleSubmission = {
      ...submission,
      syncStatus: 'synced',
      storageConfirmed: true,
      syncError: undefined,
    };
    const res = await updateStudentAndSyncAsync(
      studentId,
      (s) => {
        const current = normalizeVipProgress(s);
        const nextModules: Record<number, AccelerateVipModuleSubmission> = {
          ...current.modules,
          [persistedSubmission.moduleNumber]: persistedSubmission,
        };
        return recordStudentTaskAttendance({
          ...s,
          liveActivity: submitForReview
            ? {
                kind: 'ready',
                level: persistedSubmission.moduleNumber,
                stepIndex: 0,
                label: `VIP Modul ${persistedSubmission.moduleNumber} Dikirim ke Mentor`,
                updatedAt: nowIso,
              }
            : {
                kind: 'working',
                level: persistedSubmission.moduleNumber,
                stepIndex: 0,
                label: `Draf VIP Modul ${persistedSubmission.moduleNumber} Disimpan`,
                updatedAt: nowIso,
              },
          accelerateVipProgress: {
            ...current,
            updatedAt: nowIso,
            modules: nextModules,
          },
        });
      },
      { commitAfterCloud: true }
    );
    return res;
  };

  const handleGradeVipModule = (
    studentId: string,
    moduleNumber: AccelerateVipModuleNumber,
    params: {
      score: string | number;
      pass: boolean;
      mentorReviewed?: boolean;
      feedback?: string;
      correctionReason?: string;
    }
  ): { ok: boolean; error?: string } => {
    const target = studentsRef.current.find((s) => s.id === studentId);
    if (!target) {
      return { ok: false, error: 'Data siswa tidak ditemukan.' };
    }
    const { updatedStudent, validation } = applyVipModuleGradeToStudent(
      target,
      moduleNumber,
      params
    );
    if (!validation.valid || !updatedStudent) {
      return { ok: false, error: validation.error };
    }
    updateStudentAndSync(studentId, () => updatedStudent);
    return { ok: true };
  };

  const handleDeleteStudent = (studentId: string) => {
    setStudents((prev) => {
      const next = prev.filter((s) => s.id !== studentId);
      if (trackedStudentId === studentId) {
        setTrackedStudentId(next[0]?.id ?? null);
      }
      return next;
    });
    void deleteStudentInCloud(studentId).catch(() => undefined);
  };

  const handleVerifyGraduation = (studentId: string) => {
    const current = studentsRef.current.find((s) => s.id === studentId);
    if (!current || current.graduated) return;
    const summary = getStudentLevelTaskSummary(current);
    if (!summary.canGraduateLevel) {
      return;
    }

    updateStudentAndSync(studentId, (student) => {
      if (student.graduated) return student;

      const passedLevel = student.level;
      const passedScore = student.score;
      const updatedScores: Record<number, number> = {
        ...student.levelScores,
        [passedLevel]: passedScore,
      };

      // Mark all tasks in passedLevel (including Project Lanjutan if present) as 'lulus'
      const levelMeta = getLevelMeta(passedLevel);
      const coreTexts =
        levelMeta.practiceTasks?.map((t) => t.text) ?? levelMeta.practiceSteps;
      const levelTexts = levelMeta.continuationProject
        ? [
            ...coreTexts,
            `Project Lanjutan: ${levelMeta.continuationProject.title}`,
          ]
        : coreTexts;
      const nextSubmissions: Record<string, StudentTaskSubmission> = {
        ...(student.taskSubmissions ?? {}),
      };
      levelTexts.forEach((taskText, idx) => {
        const key = `L${passedLevel}-S${idx}`;
        const existing = nextSubmissions[key];
        nextSubmissions[key] = {
          level: passedLevel,
          stepIndex: idx,
          taskText,
          status: 'lulus',
          startedAt: existing?.startedAt,
          submittedAt: existing?.submittedAt ?? new Date().toISOString(),
          answerText: existing?.answerText,
          workUrl: existing?.workUrl,
          captureDataUrl: existing?.captureDataUrl,
          driveFileUrl: existing?.driveFileUrl,
          driveFolderUrl: existing?.driveFolderUrl,
          projectEvidence: existing?.projectEvidence,
        };
      });

      if (passedLevel >= MAX_LEVEL) {
        return {
          ...student,
          graduated: true,
          levelScores: updatedScores,
          taskSubmissions: nextSubmissions,
          mentorNote: `Lulus seluruh 11 Level (Level 0–10, 144 Pertemuan) Program 3 Tahun IDS Lab dengan skor akhir ${passedScore}%. Proyek Capstone dan Demo Day telah terverifikasi.`,
          lastVerifiedAt: new Date().toISOString(),
        };
      }

      const nextLevel = passedLevel + 1;
      const nextLevelMeta = getLevelMeta(nextLevel);
      const initialNextScore = 0;
      return {
        ...student,
        level: nextLevel,
        score: initialNextScore,
        levelScores: {
          ...updatedScores,
          [nextLevel]: initialNextScore,
        },
        taskSubmissions: nextSubmissions,
        liveActivity: {
          kind: 'idle',
          label: 'Belum Mulai',
          updatedAt: new Date().toISOString(),
        },
        mentorNote: `Lulus Level ${passedLevel} dengan skor ${passedScore}%. Kini melanjutkan praktik Level ${nextLevel} (${nextLevelMeta.title}).`,
        lastVerifiedAt: new Date().toISOString(),
      };
    });

    setTrackedStudentId(studentId);
  };

  const handleSetScore = (studentId: string, nextScoreRaw: number) => {
    const safeScore = Number.isFinite(nextScoreRaw)
      ? Math.max(0, Math.min(100, Math.round(nextScoreRaw)))
      : 0;
    updateStudentAndSync(studentId, (student) => {
      if (student.graduated) return student;
      return {
        ...student,
        score: safeScore,
        levelScores: {
          ...student.levelScores,
          [student.level]: safeScore,
        },
      };
    });
  };

  const handleBatchSetScore = (studentIds: string[], nextScoreRaw: number) => {
    const safeScore = Number.isFinite(nextScoreRaw)
      ? Math.max(0, Math.min(100, Math.round(nextScoreRaw)))
      : 100;
    studentIds.forEach((studentId) => {
      updateStudentAndSync(studentId, (student) => {
        if (student.graduated) return student;
        return {
          ...student,
          score: safeScore,
          levelScores: {
            ...student.levelScores,
            [student.level]: safeScore,
          },
        };
      });
    });
  };

  const handleSaveTypingScore = (
    studentId: string,
    result: TypingSessionResult
  ) => {
    updateStudentAndSync(studentId, (student) => {
      const track = resolveStudentLearningTrack(student);
      const sessionLabel =
        track === 'accelerate'
          ? `Accelerate Tier ${normalizeAccelerateProgress(student).activeTier}`
          : track === 'accelerate-vip'
            ? `VIP Modul ${normalizeVipProgress(student).activeModule}`
            : `Level ${student.level}`;
      const nextHistory = [
        {
          wpm: result.wpm,
          score: result.score,
          accuracy: result.accuracy,
          predicate: result.predicate,
          completedAt: result.completedAt,
          label: sessionLabel,
        },
        ...(student.typingHistory ?? []),
      ].slice(0, 20);
      return recordStudentTaskAttendance({
        ...student,
        bestTypingWpm: Math.max(student.bestTypingWpm ?? 0, result.wpm),
        bestTypingScore: Math.max(student.bestTypingScore ?? 0, result.score),
        lastTypingSession: result,
        typingHistoryCount: (student.typingHistoryCount ?? 0) + 1,
        typingHistory: nextHistory,
      });
    });
    setTrackedStudentId(studentId);
  };

  const handleCompleteTypingTaskKey = (studentId: string, taskKey: string) => {
    const now = new Date().toISOString();
    updateStudentAndSync(studentId, (student) => {
      const existing = student.typingCompletedKeys ?? [];
      const nextKeys = existing.includes(taskKey)
        ? existing
        : [...existing, taskKey];
      return recordStudentTaskAttendance({
        ...student,
        typingCompletedKeys: nextKeys,
        liveActivity: {
          kind: 'idle',
          label: `Latihan Ketik Selesai (${taskKey}) ✓`,
          updatedAt: now,
        },
      });
    });
  };

  const handleSaveQuizResult = (studentId: string, result: LevelQuizResult) => {
    updateStudentAndSync(studentId, (student) => {
      if (!student.graduated && result.level > student.level) {
        return student;
      }
      const prevQuiz = student.quizResults?.[result.level];
      const prevBonus = prevQuiz?.bonusPointsAwarded ?? 0;
      const mergedQuizRecord = mergeQuizAttempt(prevQuiz, result);
      const effectiveBonus = mergedQuizRecord.bonusPointsAwarded;
      const deltaBonus = Math.max(0, effectiveBonus - prevBonus);

      const shouldApplyScore =
        !student.graduated && result.level === student.level;
      const autoTaskScore = computeAutoLevelTaskScore(
        result.level,
        student.taskSubmissions
      );
      const nextScore = shouldApplyScore
        ? Math.min(
            100,
            Math.max(
              student.score + deltaBonus,
              autoTaskScore + effectiveBonus
            )
          )
        : student.score;

      return recordStudentTaskAttendance({
        ...student,
        score: nextScore,
        levelScores: shouldApplyScore
          ? { ...student.levelScores, [student.level]: nextScore }
          : student.levelScores,
        quizResults: {
          ...student.quizResults,
          [result.level]: mergedQuizRecord,
        },
        liveActivity: {
          kind: 'ready',
          level: result.level,
          stepIndex: 5,
          label: `Kuis Level ${result.level} Selesai (${result.score}%)`,
          updatedAt: result.completedAt,
        },
      });
    });
    setTrackedStudentId(studentId);
  };

  const handleTypingStart = (studentId: string) => {
    const now = new Date().toISOString();
    updateStudentAndSync(studentId, (student) => ({
      ...student,
      liveActivity: {
        kind: 'typing',
        label: 'Mengetik 10 Menit',
        updatedAt: now,
      },
    }));
  };

  const handleStartTask = (
    studentId: string,
    params: { level: number; stepIndex: number; taskText: string }
  ) => {
    const now = new Date().toISOString();
    const key = `L${params.level}-S${params.stepIndex}`;
    updateStudentAndSync(studentId, (student) => {
      if (!student.graduated && params.level > student.level) {
        return student;
      }
      const existing = student.taskSubmissions?.[key];
      const curStatus = normalizeTaskStatus(existing?.status);
      const nextStatus =
        curStatus === 'siap_dinilai' ||
        curStatus === 'lulus' ||
        curStatus === 'pending_minggu_lalu'
          ? curStatus
          : 'sedang_dikerjakan';
      return recordStudentTaskAttendance({
        ...student,
        liveActivity: {
          kind: 'working',
          level: params.level,
          stepIndex: params.stepIndex,
          label: `Sedang Mengerjakan Tugas ${params.stepIndex + 1}`,
          updatedAt: now,
        },
        taskSubmissions: {
          ...student.taskSubmissions,
          [key]: {
            ...existing,
            level: params.level,
            stepIndex: params.stepIndex,
            taskText: params.taskText,
            status: nextStatus,
            startedAt: existing?.startedAt ?? now,
            submittedAt: existing?.submittedAt,
            answerText: existing?.answerText,
            workUrl: existing?.workUrl,
          },
        },
      });
    });
  };

  const handleSubmitTaskWork = (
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
  ): Promise<{ syncedToCloud: boolean; errorMessage?: string }> => {
    const now = new Date().toISOString();
    const key = `L${params.level}-S${params.stepIndex}`;
    return updateStudentAndSyncAsync(
      studentId,
      (student) => {
        if (!student.graduated && params.level > student.level) {
          return student;
        }
        const existing = student.taskSubmissions?.[key];
        const mergedEvidence: StudentProjectEvidence | undefined =
          params.projectEvidence
            ? {
                ...(existing?.projectEvidence ?? {}),
                ...params.projectEvidence,
                spreadsheet:
                  params.projectEvidence.spreadsheet ??
                  existing?.projectEvidence?.spreadsheet,
                document:
                  params.projectEvidence.document ??
                  existing?.projectEvidence?.document,
              }
            : existing?.projectEvidence;

        const resolvedStatus: TaskSubmissionStatus =
          params.statusOverride ?? 'siap_dinilai';
        const sanitizedAnswer =
          params.answerText !== undefined
            ? sanitizePracticeTextForLogs(params.answerText)
            : existing?.answerText;

        const updatedSubmissions: Record<string, StudentTaskSubmission> = {
          ...student.taskSubmissions,
          [key]: {
            level: params.level,
            stepIndex: params.stepIndex,
            taskText: params.taskText,
            status: resolvedStatus,
            startedAt: existing?.startedAt ?? now,
            submittedAt:
              resolvedStatus === 'siap_dinilai' ? now : existing?.submittedAt,
            answerText: sanitizedAnswer,
            workUrl:
              params.workUrl !== undefined
                ? params.workUrl.trim() || undefined
                : existing?.workUrl,
            captureDataUrl:
              params.captureDataUrl !== undefined
                ? params.captureDataUrl
                : existing?.captureDataUrl,
            driveFileUrl:
              params.driveFileUrl !== undefined
                ? params.driveFileUrl.trim() || undefined
                : existing?.driveFileUrl,
            driveFolderUrl:
              params.driveFolderUrl !== undefined
                ? params.driveFolderUrl.trim() || undefined
                : existing?.driveFolderUrl,
            ...(mergedEvidence ? { projectEvidence: mergedEvidence } : {}),
          },
        };
        const shouldApplyScore =
          !student.graduated &&
          params.level === student.level &&
          resolvedStatus === 'siap_dinilai';
        const autoTaskScore = computeAutoLevelTaskScore(
          params.level,
          updatedSubmissions
        );
        const quizBonus =
          student.quizResults?.[params.level]?.bonusPointsAwarded ?? 0;
        const nextScore = shouldApplyScore
          ? Math.min(100, Math.max(student.score, autoTaskScore + quizBonus))
          : student.score;
        return recordStudentTaskAttendance({
          ...student,
          score: nextScore,
          levelScores: shouldApplyScore
            ? { ...student.levelScores, [params.level]: nextScore }
            : student.levelScores,
          liveActivity: {
            kind: resolvedStatus === 'siap_dinilai' ? 'ready' : 'working',
            level: params.level,
            stepIndex: params.stepIndex,
            label:
              resolvedStatus === 'siap_dinilai'
                ? `Siap Dinilai (Tugas ${params.stepIndex + 1})`
                : `Menunggu Sinkronisasi Bukti (Tugas ${params.stepIndex + 1})`,
            updatedAt: now,
          },
          taskSubmissions: updatedSubmissions,
        });
      },
      { commitAfterCloud: Boolean(params.awaitCloudCommit) }
    );
  };

  const handleMarkSessionPending = (studentId: string) => {
    const todayKey = getLocalDateKey();
    updateStudentAndSync(studentId, (student) =>
      markUnpassedTasksAsPending(student, todayKey)
    );
  };

  const handleRequestMentorHelp = (
    studentId: string,
    params: { code: string; taskTitle: string; note?: string }
  ) => {
    const now = new Date().toISOString();
    updateStudentAndSync(studentId, (student) => ({
      ...student,
      liveActivity: {
        kind: 'help',
        level: student.level,
        label: `Tanya Mentor · ${params.code}`,
        updatedAt: now,
      },
      helpRequest: {
        code: params.code,
        taskTitle: params.taskTitle,
        note: params.note?.trim() || undefined,
        requestedAt: now,
      },
    }));
  };

  const handleResolveMentorHelp = (studentId: string) => {
    updateStudentAndSync(studentId, (student) => ({
      ...student,
      helpRequest: undefined,
      liveActivity:
        student.liveActivity?.kind === 'help'
          ? {
              kind: 'idle',
              label: 'Sudah Dibantu Mentor ✓',
              updatedAt: new Date().toISOString(),
            }
          : student.liveActivity,
    }));
  };

  const handleVerifyStudentTask = (
    studentId: string,
    level: number,
    stepIndex: number
  ) => {
    const now = new Date().toISOString();
    const key = `L${level}-S${stepIndex}`;
    updateStudentAndSync(studentId, (student) => {
      const existing = student.taskSubmissions?.[key];
      const levelMeta = getLevelMeta(level);
      const fallbackText =
        levelMeta.practiceTasks?.[stepIndex]?.text ??
        levelMeta.practiceSteps[stepIndex] ??
        `Tugas ${stepIndex + 1}`;
      const updatedSubmissions: Record<string, StudentTaskSubmission> = {
        ...student.taskSubmissions,
        [key]: {
          ...existing,
          level,
          stepIndex,
          taskText: existing?.taskText ?? fallbackText,
          status: 'lulus',
          startedAt: existing?.startedAt ?? now,
          submittedAt: existing?.submittedAt ?? now,
        },
      };
      const shouldApplyScore = !student.graduated && level === student.level;
      const autoTaskScore = computeAutoLevelTaskScore(
        level,
        updatedSubmissions
      );
      const quizBonus = student.quizResults?.[level]?.bonusPointsAwarded ?? 0;
      const nextScore = shouldApplyScore
        ? Math.min(100, Math.max(student.score, autoTaskScore + quizBonus))
        : student.score;
      return {
        ...student,
        score: nextScore,
        levelScores: shouldApplyScore
          ? { ...student.levelScores, [level]: nextScore }
          : student.levelScores,
        lastVerifiedAt: now,
        liveActivity: {
          kind: 'idle',
          label: `Tugas ${stepIndex + 1} Terverifikasi ✓ · Lanjut Tugas Berikutnya`,
          updatedAt: now,
        },
        taskSubmissions: updatedSubmissions,
      };
    });
  };

  const handleVerifyAllReadyTasks = (studentId: string) => {
    const now = new Date().toISOString();
    updateStudentAndSync(studentId, (student) => {
      const updatedSubmissions: Record<string, StudentTaskSubmission> = {
        ...(student.taskSubmissions ?? {}),
      };
      let verifiedCount = 0;
      Object.entries(updatedSubmissions).forEach(([k, sub]) => {
        const st = normalizeTaskStatus(sub.status);
        if (st === 'siap_dinilai' || st === 'pending_minggu_lalu') {
          updatedSubmissions[k] = {
            ...sub,
            status: 'lulus',
            submittedAt: sub.submittedAt ?? now,
          };
          verifiedCount += 1;
        }
      });
      if (verifiedCount === 0) return student;
      const autoTaskScore = computeAutoLevelTaskScore(
        student.level,
        updatedSubmissions
      );
      const quizBonus =
        student.quizResults?.[student.level]?.bonusPointsAwarded ?? 0;
      const nextScore = student.graduated
        ? student.score
        : Math.min(100, Math.max(student.score, autoTaskScore + quizBonus));
      return {
        ...student,
        score: nextScore,
        levelScores: student.graduated
          ? student.levelScores
          : { ...student.levelScores, [student.level]: nextScore },
        lastVerifiedAt: now,
        liveActivity: {
          kind: 'idle',
          label: `${verifiedCount} Tugas Terverifikasi Mentor ✓`,
          updatedAt: now,
        },
        taskSubmissions: updatedSubmissions,
      };
    });
  };

  const handleSelectPublicSection = (_section?: PublicSectionKey | null) => {
    setPublicPortalInitialSubView(_section === 'detail-progress-level' ? 'profil' : 'home');
    navigateAppRoute('public-portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecordStudentGameResult = (
    levelCompleted: number,
    isCorrect: boolean,
    penaltyDropLevels = 0
  ) => {
    if (!currentLabStudent) return;
    const nowIso = new Date().toISOString();
    updateStudentAndSync(currentLabStudent.id, (student) => {
      const prev = student.gameProgress ?? {
        highestLevelCompleted: 0,
        totalSolved: 0,
        totalAttempts: 0,
      };
      const nextHighest = isCorrect
        ? Math.max(prev.highestLevelCompleted, levelCompleted)
        : penaltyDropLevels > 0
          ? Math.max(0, prev.highestLevelCompleted - penaltyDropLevels)
          : prev.highestLevelCompleted;

      return {
        ...student,
        gameProgress: {
          ...prev,
          highestLevelCompleted: nextHighest,
          totalSolved: prev.totalSolved + (isCorrect ? 1 : 0),
          totalAttempts: prev.totalAttempts + 1,
          ...(isCorrect && levelCompleted >= 50 && !prev.level50CompletedAt
            ? { level50CompletedAt: nowIso }
            : {}),
          ...(isCorrect && levelCompleted >= 100 && !prev.level100CompletedAt
            ? { level100CompletedAt: nowIso }
            : {}),
          lastPlayedAt: nowIso,
        },
      };
    });
  };

  const handleSyncStudentEnglishProgress = (
    masteredCount: number,
    scorePct: number
  ) => {
    if (!currentLabStudent) return;
    const nowIso = new Date().toISOString();
    updateStudentAndSync(currentLabStudent.id, (student) => {
      const prev = student.gameProgress ?? {
        highestLevelCompleted: 0,
        totalSolved: 0,
        totalAttempts: 0,
      };
      return {
        ...student,
        liveActivity:
          student.helpRequest || student.liveActivity?.kind === 'help'
            ? student.liveActivity
            : {
                kind: 'working',
                level: student.level,
                stepIndex: 0,
                label: `English Lab · ${masteredCount} Dialog (${scorePct}%)`,
                updatedAt: nowIso,
              },
        gameProgress: {
          ...prev,
          englishMasteredCount: masteredCount,
          englishScorePct: scorePct,
          lastPlayedAt: nowIso,
        },
      };
    });
  };

  const handleRecordStudentBookRead = (book: DigitalBookItem) => {
    if (!currentLabStudent) return;
    const nowIso = new Date().toISOString();
    const isPreview = shouldBypassCloudAssessmentWrite(userRef.current);
    let totalReadCount = currentLabStudent.gameProgress?.booksOpenedCount ?? 0;
    try {
      const storageKey = isPreview
        ? `ids_books_read_preview_v1:${currentLabStudent.id}`
        : `ids_books_read_v1:${currentLabStudent.id}`;
      const raw = window.localStorage.getItem(storageKey);
      const existing = raw ? (JSON.parse(raw) as unknown) : [];
      const readSet = new Set<string>(
        Array.isArray(existing)
          ? existing.filter((x): x is string => typeof x === 'string')
          : []
      );
      readSet.add(book.id);
      const nextList = Array.from(readSet);
      window.localStorage.setItem(storageKey, JSON.stringify(nextList));
      totalReadCount = Math.max(totalReadCount, nextList.length);
    } catch {
      totalReadCount = Math.max(totalReadCount, 1);
    }

    updateStudentAndSync(currentLabStudent.id, (student) => {
      const prev = student.gameProgress ?? {
        highestLevelCompleted: 0,
        totalSolved: 0,
        totalAttempts: 0,
      };
      const shortTitle =
        book.title.length > 34 ? `${book.title.slice(0, 31)}...` : book.title;
      return {
        ...student,
        liveActivity:
          student.helpRequest || student.liveActivity?.kind === 'help'
            ? student.liveActivity
            : {
                kind: 'working',
                level: student.level,
                stepIndex: 0,
                label: `Baca Buku: ${shortTitle}`,
                updatedAt: nowIso,
              },
        gameProgress: {
          ...prev,
          booksOpenedCount: Math.max(prev.booksOpenedCount ?? 0, totalReadCount),
          lastPlayedAt: nowIso,
        },
      };
    });
  };

  const handleRecordPublicStudentActivity = (activityLabel: string) => {
    if (!currentLabStudent) return;
    const nowIso = new Date().toISOString();
    updateStudentAndSync(currentLabStudent.id, (student) => {
      if (student.helpRequest || student.liveActivity?.kind === 'help') {
        return student;
      }
      return {
        ...student,
        liveActivity: {
          kind: 'working',
          level: student.level,
          stepIndex: 0,
          label: activityLabel,
          updatedAt: nowIso,
        },
      };
    });
  };

  const handleOpenSignIn = (
    role: UserRole,
    portalMode?: 'active-student' | 'applicant' | 'mentor',
    preselectedStudent?: StudentRecord | null,
    targetLabMenuAfterLogin?: LabMenu
  ) => {
    setLoginRoleIntent(role);
    setLoginPortalIntent(portalMode);
    setPreselectedLoginStudent(preselectedStudent ?? null);
    setPendingLabMenuAfterLogin(targetLabMenuAfterLogin ?? null);
    setActivePage('lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveStudentAccessPin = (studentId: string, pin: string) => {
    if (shouldBypassCloudAssessmentWrite(userRef.current)) return;
    updateStudentAndSync(studentId, (student) => ({
      ...student,
      accessPin: pin,
    }));
  };

  const handleViewParentsReport = (studentId: string) => {
    setTrackedStudentId(studentId);
    setPublicPortalInitialSubView('profil');
    navigateAppRoute('public-portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSendChatMessage = (roomId: string, text: string) => {
    if (!user) return;
    const isTester = isExclusiveTester(user);
    if (user.role !== 'mentor' && !currentLabStudent && !isTester) return;
    const msg: ChatRoomMessage = {
      id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      roomId,
      senderId: isTester && !user.studentRecordId ? user.id : (currentLabStudent?.id ?? user.id),
      senderName:
        isTester && !user.studentRecordId
          ? user.name || 'Siswa Uji Batch 10'
          : (currentLabStudent?.name ?? user.name),
      senderRole: user.role,
      senderBatch: isTester && !user.studentRecordId ? 10 : (currentLabStudent?.batch ?? user.batch),
      senderPc: currentLabStudent?.pcNumber,
      senderLevel: currentLabStudent?.level ?? (isTester ? 0 : undefined),
      senderPhotoUrl: currentLabStudent?.photoDataUrl,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };
    setChatMessages((prev) => [...prev, msg]);
    if (!shouldBypassCloudAssessmentWrite(userRef.current)) {
      void createChatMessageInCloud(msg).catch(() => undefined);
    }
  };

  const handleDeleteChatMessage = (messageId: string) => {
    setChatMessages((prev) => prev.filter((m) => m.id !== messageId));
    void deleteChatMessageInCloud(messageId).catch(() => undefined);
  };

  const studentChatMessages = useMemo(
    () => chatMessages.filter((m) => m.roomId !== 'forum-ortu'),
    [chatMessages]
  );

  const forumOrtuMessages = useMemo(
    () => chatMessages.filter((m) => m.roomId === 'forum-ortu'),
    [chatMessages]
  );

  const handleSubmitForumOrtuMessage = (input: {
    parentName: string;
    topic: string;
    message: string;
  }) => {
    const cleanMsg = input.message.trim();
    if (!cleanMsg) return;
    const msg: ChatRoomMessage = {
      id: `forum-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      roomId: 'forum-ortu',
      senderId: 'parent-public',
      senderName: (input.parentName.trim() || 'Orang Tua Siswa').slice(0, 120),
      senderRole: 'student',
      text: `[${input.topic}] ${cleanMsg}`.slice(0, 2000),
      createdAt: new Date().toISOString(),
    };
    setChatMessages((prev) => [...prev, msg]);
    if (!shouldBypassCloudAssessmentWrite(userRef.current)) {
      void createChatMessageInCloud(msg).catch(() => undefined);
    }
  };

  const handleReplyForumOrtuMessage = (replyText: string) => {
    const cleanReply = replyText.trim();
    if (!cleanReply) return;
    const msg: ChatRoomMessage = {
      id: `forum-owner-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      roomId: 'forum-ortu',
      senderId: user?.id ?? 'owner-muslih',
      senderName: 'Muslih Solihin, SE (Owner)',
      senderRole: 'mentor',
      text: cleanReply.slice(0, 2000),
      createdAt: new Date().toISOString(),
    };
    setChatMessages((prev) => [...prev, msg]);
    if (!shouldBypassCloudAssessmentWrite(userRef.current)) {
      void createChatMessageInCloud(msg).catch(() => undefined);
    }
  };

  const handleClearChatRoom = (_roomId: string) => {
    const ids = chatMessagesRef.current
      .filter((m) => m.roomId !== 'forum-ortu')
      .map((m) => m.id);
    setChatMessages((prev) => prev.filter((m) => m.roomId === 'forum-ortu'));
    void clearChatMessagesInCloud(ids).catch(() => undefined);
  };

  const pendingLabVerificationCount = useMemo(() => {
    let count = 0;
    students.forEach((stu) => {
      const summary = getStudentLevelTaskSummary(stu);
      count += summary.readyCount;
      if (stu.helpRequest) count += 1;
      if (summary.canGraduateLevel) count += 1;
      if (stu.accelerateProgress?.tiers) {
        count += Object.values(stu.accelerateProgress.tiers).filter(
          (t) => t.status === 'submitted'
        ).length;
      }
      if (stu.accelerateVipProgress?.modules) {
        count += Object.values(stu.accelerateVipProgress.modules).filter(
          (m) => m.status === 'submitted'
        ).length;
      }
    });
    return count;
  }, [students]);

  const ownerVerificationCount = useMemo(() => {
    const pendingApplicants = applicants.filter(
      (a) => (a.verificationStatus ?? 'pending') === 'pending'
    ).length;
    return pendingLabVerificationCount + pendingApplicants;
  }, [applicants, pendingLabVerificationCount]);

  if (routeMode === 'public-portal') {
    return (
      <Suspense fallback={<RouteLoadFallback />}>
        <PublicPortalView
          students={students}
          applicants={applicants}
          applicantsCount={applicants.length}
          existingApplicantEmails={applicants.map((a) => a.email)}
          trackedStudentId={trackedStudentId}
          user={user}
          currentLabStudent={currentLabStudent}
          modulVipChecklist={modulVipChecklist}
          chatMessages={studentChatMessages}
          forumOrtuMessages={forumOrtuMessages}
          theme={theme}
          initialSubView={publicPortalInitialSubView}
          allowNewRegistration={allowNewRegistration}
          registrationLocked={registrationMode === 'locked'}
          onToggleTheme={toggleTheme}
          onSelectTrackedStudent={setTrackedStudentId}
          onAuthenticated={handleAuthenticated}
          onLogout={handleLogout}
          onSaveStudentPin={handleSaveStudentAccessPin}
          onSubmitApplicant={handleSubmitApplicant}
          onRecordGameResult={handleRecordStudentGameResult}
          onSyncEnglishProgress={handleSyncStudentEnglishProgress}
          onBookOpened={handleRecordStudentBookRead}
          onRecordPublicActivity={handleRecordPublicStudentActivity}
          onUpdateStudentPhoto={handleUpdateStudentPhoto}
          onSendChatMessage={handleSendChatMessage}
          onDeleteChatMessage={handleDeleteChatMessage}
          onClearChatRoom={handleClearChatRoom}
          onSubmitForumOrtuMessage={handleSubmitForumOrtuMessage}
          onGoToLabRoot={() => {
            setPublicPortalInitialSubView('home');
            navigateAppRoute('lab-root');
            setActivePage('lab');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </Suspense>
    );
  }

  const showTopBar =
    Boolean(user) && (needsStudentOnboarding || isSubscriptionLockedStudent);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#131314] text-[#1E293B] dark:text-[#E3E3E3]">
      {/* Unified Persistent Top Bar: Hanya untuk Guard Onboarding/Subscription */}
      {showTopBar && (
        <TopBar
          activePage={activePage}
          activeSection={null}
          user={user}
          activeLabMenu={activeLabMenu}
          pendingApplicantsCount={applicants.length}
          theme={theme}
          onGoToPublic={() => {
            setPublicPortalInitialSubView('home');
            navigateAppRoute('public-portal');
          }}
          onSelectPublicSection={handleSelectPublicSection}
          onSelectLabMenu={setActiveLabMenu}
          onSwitchRole={handleSwitchRole}
          onLogout={handleLogout}
          onToggleTheme={toggleTheme}
        />
      )}

      {(storageWarning || cloudSyncWarning) && (
        <div
          role="alert"
          className="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-300/70 dark:border-amber-500/30 px-5 py-2.5 text-center text-xs font-medium text-amber-900 dark:text-amber-200"
        >
          {storageWarning || cloudSyncWarning}
        </div>
      )}

      {/* BAGIAN 2: Halaman Sign In & Lab Praktik (Siswa Terdaftar & Mentor) */}
      {!user && (
        <main className="relative flex-1 bg-[#070B14]">
          <Suspense fallback={<RouteLoadFallback />}>
            <LoginView
              students={students}
              existingApplicants={applicants}
              existingApplicantEmails={applicants.map((a) => a.email)}
              allowNewRegistration={allowNewRegistration}
              registrationLocked={registrationMode === 'locked'}
              initialRole={loginRoleIntent}
              initialPortalMode={loginPortalIntent}
              preselectedStudent={preselectedLoginStudent}
              onAuthenticated={handleAuthenticated}
              onSaveStudentPin={handleSaveStudentAccessPin}
              onSubmitApplicant={handleSubmitApplicant}
              onBackToPublic={() => navigateAppRoute('public-portal')}
            />
          </Suspense>
        </main>
      )}

      {activePage === 'lab' && user && needsStudentOnboarding && user.batch !== 'test' && (
        <main className="flex-1">
          <Suspense fallback={<RouteLoadFallback />}>
            <StudentOnboardingView
              user={user}
              batch={user.batch}
              students={students}
              onCompleteOnboarding={handleCompleteStudentOnboarding}
              onLogout={handleLogout}
            />
          </Suspense>
        </main>
      )}

      {activePage === 'lab' &&
        user &&
        !needsStudentOnboarding &&
        isSubscriptionLockedStudent &&
        currentLabStudent && (
          <main className="flex-1">
            <SubscriptionExpiredLockScreen
              student={currentLabStudent}
              subscription={currentSubscriptionState}
              onUploadRenewalProof={handleUploadRenewalProof}
              onLogout={handleLogout}
              onBackToPublic={() => navigateAppRoute('public-portal')}
            />
          </main>
        )}

      {activePage === 'lab' &&
        user &&
        !needsStudentOnboarding &&
        !isSubscriptionLockedStudent && (() => {
          const studentTrack = resolveStudentLearningTrack(currentLabStudent);
          const isAccelerateStudent =
            user.role === 'student' && studentTrack === 'accelerate';
          const isAccelerateVipStudent =
            user.role === 'student' && studentTrack === 'accelerate-vip';

          return (
          <div className="flex-1 flex flex-col md:flex-row min-h-0">
            <LabSidebar
              user={user}
              activeLabMenu={activeLabMenu}
              learningTrack={studentTrack}
              pendingApplicantsCount={applicants.length}
              pendingVerificationCount={ownerVerificationCount}
              pendingLabVerificationCount={pendingLabVerificationCount}
              activeMinutes={Math.floor(screenTimeRecord.activeSeconds / 60)}
              theme={theme}
              onSelectLabMenu={setActiveLabMenu}
              onGoToPublic={() => navigateAppRoute('public-portal')}
              onSwitchRole={handleSwitchRole}
              onLogout={handleLogout}
              onToggleTheme={toggleTheme}
            />
            <main className="flex-1 min-w-0 w-full px-4 sm:px-5 lg:px-6 xl:px-8 py-5 sm:py-6">
              {user.role === 'student' && user.isPreviewMode && (
                <StudentPreviewBanner
                  students={students}
                  activeStudent={currentLabStudent}
                  onSelectPreviewStudent={(sid) => handleEnterStudentPreview(sid)}
                  onResetPreviewSnapshot={handleResetPreviewSnapshot}
                  onExitPreviewMode={handleExitPreviewMode}
                />
              )}
              {user.role === 'student' && !user.isPreviewMode && (
                <StudentAttentionOverlay attention={labAttention} />
              )}
              {user.role === 'mentor' &&
                labAttention.active &&
                activeLabMenu !== 'owner-dashboard' && (
                  <div className="mb-4 rounded-xl border border-[#C81E1E]/40 dark:border-[#E5B94C]/50 bg-red-50/80 dark:bg-[#C81E1E]/[0.12] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
                      Attention Mode is ON — Student screens are currently paused.
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleLabAttention()}
                      className="h-7 px-3 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-[11px] font-semibold cursor-pointer"
                    >
                      Turn Off &amp; Resume Students
                    </button>
                  </div>
                )}
              {user.role === 'student' && !user.isPreviewMode && !isExclusiveTester(user) && (
                <>
                  <SubscriptionReminderBanner
                    subscription={currentSubscriptionState}
                  />
                  <ScreenTimeStatusAndOverlay
                    activeMinutes={Math.floor(screenTimeRecord.activeSeconds / 60)}
                    continuousMinutes={Math.floor(
                      (screenTimeRecord.continuousSeconds ??
                        screenTimeRecord.activeSeconds) / 60
                    )}
                    activeReminderMilestone={getActiveBreakReminderMilestone(
                      screenTimeRecord,
                      isAccelerateVipStudent ? vipScreenTimeSettings : null
                    )}
                    lockedUntilMs={screenTimeRecord.lockedUntilMs}
                    lockKind={screenTimeRecord.lockKind}
                    vipPolicy={isAccelerateVipStudent ? vipScreenTimeSettings : null}
                    nowMs={nowMs}
                    onDismissReminder={(milestone) => {
                      if (!screenTimeStudentKey) return;
                      setScreenTimeRecord(
                        dismissScreenTimeMilestone(
                          screenTimeStudentKey,
                          getLocalDateKey(),
                          milestone
                        )
                      );
                    }}
                    onMentorUnlock={() => {
                      if (!screenTimeStudentKey) return;
                      setScreenTimeRecord(
                        clearScreenTimeLockByMentor(
                          screenTimeStudentKey,
                          getLocalDateKey()
                        )
                      );
                    }}
                    onLogout={handleLogout}
                  />
                </>
              )}
              <Suspense fallback={<RouteLoadFallback />}>
                {activeLabMenu === 'owner-dashboard' && (
                  <OwnerOverviewView
                    students={students}
                    applicants={applicants}
                    forumMessages={forumOrtuMessages}
                    allowNewRegistration={allowNewRegistration}
                    labAttention={labAttention}
                    vipScreenTimeSettings={vipScreenTimeSettings}
                    onUpdateVipScreenTimeSettings={handleUpdateVipScreenTimeSettings}
                    onToggleLabAttention={handleToggleLabAttention}
                    onUpdateLabAttentionMessage={handleUpdateLabAttentionMessage}
                    onToggleAllowRegistration={handleToggleAllowRegistration}
                    onOpenApplicants={() => setActiveLabMenu('applicants')}
                    onOpenMentorPanel={(batchFilter) => {
                      setMentorBatchFilter(batchFilter ?? 'all');
                      setActiveLabMenu('mentor');
                    }}
                    onVerifyStudentTask={handleVerifyStudentTask}
                    onVerifyGraduation={handleVerifyGraduation}
                    onResolveMentorHelp={handleResolveMentorHelp}
                    onSetScore={handleSetScore}
                    onBatchSetScore={handleBatchSetScore}
                    onReplyForumMessage={handleReplyForumOrtuMessage}
                    onDeleteForumMessage={handleDeleteChatMessage}
                  />
                )}

                {activeLabMenu === 'student-assessment' && (
                  <OwnerAssessmentView
                    students={students}
                    onVerifyStudentTask={handleVerifyStudentTask}
                    onVerifyAllReadyTasks={handleVerifyAllReadyTasks}
                    onVerifyGraduation={handleVerifyGraduation}
                    onSetScore={handleSetScore}
                    onBatchSetScore={handleBatchSetScore}
                    onResolveMentorHelp={handleResolveMentorHelp}
                    onViewPublicReport={handleViewParentsReport}
                    onPreviewStudent={handleEnterStudentPreview}
                    onChangeStudentLearningTrack={handleChangeStudentLearningTrack}
                    onGradeAccelerateTier={handleGradeAccelerateTier}
                    onGradeVipModule={handleGradeVipModule}
                  />
                )}

                {activeLabMenu === 'subscription' && (
                  <OwnerSubscriptionView
                    students={students}
                    applicants={applicants}
                    onDeactivateSubscription={handleDeactivateStudentSubscription}
                    onActivateSubscription={handleActivateJan2027Subscription}
                    onMarkManualPaid={handleMarkSubscriptionPaidManual}
                    onGraduateSubscription={handleGraduateStudentSubscription}
                    onChangeSubscriptionType={handleChangeStudentSubscriptionType}
                    onOpenRegistrations={() => setActiveLabMenu('applicants')}
                    onOpenCashJournal={() => setActiveLabMenu('cash-journal')}
                  />
                )}

                {activeLabMenu === 'cash-journal' && (
                  <OwnerCashJournalView
                    entries={cashEntries}
                    students={students}
                    onAddCashEntry={handleAddManualCashEntry}
                    onDeleteCashEntry={handleDeleteCashEntry}
                    onSyncPaidStudentsToJournal={handleSyncPaidStudentsToJournal}
                  />
                )}

                {activeLabMenu === 'wa-center' && (
                  <OwnerWaCenterView
                    students={students}
                    onUpdateStudentPhones={handleUpdateStudentPhones}
                  />
                )}

                {activeLabMenu === 'rank-level' && (
                  <OwnerRankLevelView students={students} />
                )}

                {activeLabMenu === 'modul-vip' && (
                  <OwnerModulVipView
                    checklistState={modulVipChecklist}
                    students={students}
                    onToggleItem={handleToggleModulVipChecklistItem}
                    onUpdateNote={handleUpdateModulVipNote}
                    onToggleItemStudent={handleToggleModulVipItemStudent}
                    onSetItemStudents={handleSetModulVipItemStudents}
                  />
                )}

                {activeLabMenu === 'seat-planner' && (
                  <OwnerSeatPlannerView
                    students={students}
                    applicants={applicants}
                    onCommitSeatPlan={handleCommitSeatPlan}
                  />
                )}

                {user.role === 'student' &&
                (activeLabMenu === 'student-dashboard' ||
                  activeLabMenu === 'practice') ? (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 xl:gap-6 items-start">
                    <div className="lg:col-span-8 2xl:col-span-9 min-w-0">
                      {activeLabMenu === 'student-dashboard' ? (
                        isAccelerateVipStudent ? (
                          <AccelerateVipDashboardView
                            user={user}
                            currentStudent={currentLabStudent}
                            vipScreenTimeSettings={vipScreenTimeSettings}
                            screenTimeActiveMinutes={Math.floor(
                              screenTimeRecord.activeSeconds / 60
                            )}
                            screenTimeContinuousMinutes={Math.floor(
                              (screenTimeRecord.continuousSeconds ??
                                screenTimeRecord.activeSeconds) / 60
                            )}
                            onOpenMenu={setActiveLabMenu}
                            onOpenModule={(modNum) => {
                              setAccelerateVipSelectedModule(modNum);
                              setActiveLabMenu('practice');
                            }}
                            onRequestMentorHelp={handleRequestMentorHelp}
                          />
                        ) : isAccelerateStudent ? (
                          <AccelerateDashboardView
                            user={user}
                            currentStudent={currentLabStudent}
                            onOpenMenu={setActiveLabMenu}
                            onOpenTierExam={(tier) => {
                              setAccelerateSelectedTier(tier);
                              setActiveLabMenu('practice');
                            }}
                            onRequestMentorHelp={handleRequestMentorHelp}
                          />
                        ) : (
                          <StudentDashboardView
                            user={user}
                            currentStudent={currentLabStudent}
                            onOpenMenu={setActiveLabMenu}
                            onRequestMentorHelp={handleRequestMentorHelp}
                          />
                        )
                      ) : isAccelerateVipStudent ? (
                        <AccelerateVipWorkspaceView
                          user={user}
                          currentStudent={currentLabStudent}
                          initialModule={accelerateVipSelectedModule}
                          onSaveModuleSubmission={handleSaveVipModuleSubmission}
                          onTypingStart={handleTypingStart}
                          onSaveTypingScore={handleSaveTypingScore}
                          onCompleteTypingGate={handleCompleteTypingTaskKey}
                        />
                      ) : isAccelerateStudent ? (
                        <AccelerateWorkspaceView
                          user={user}
                          currentStudent={currentLabStudent}
                          initialTier={accelerateSelectedTier}
                          onSaveTierSubmission={handleSaveAccelerateTierSubmission}
                          onTypingStart={handleTypingStart}
                          onSaveTypingScore={handleSaveTypingScore}
                          onCompleteTypingGate={handleCompleteTypingTaskKey}
                        />
                      ) : (
                        <DashboardView
                          user={user}
                          currentStudent={currentLabStudent}
                          allStudents={students}
                          onTypingStart={handleTypingStart}
                          onStartTask={handleStartTask}
                          onSubmitTaskWork={handleSubmitTaskWork}
                          onSaveTypingScore={handleSaveTypingScore}
                          onCompleteTypingGate={handleCompleteTypingTaskKey}
                          onSaveQuizResult={handleSaveQuizResult}
                          onRequestMentorHelp={handleRequestMentorHelp}
                          onOpenMentorPanel={() => setActiveLabMenu('mentor')}
                          onOpenSchedule={() => setActiveLabMenu('schedule')}
                          onOpenLibrary={() => setActiveLabMenu('library')}
                        />
                      )}
                    </div>
                    <aside className="hidden lg:block lg:col-span-4 2xl:col-span-3 h-[calc(100vh-3rem)] sticky top-5">
                      <ChatRoomView
                        compactDocked
                        user={user}
                        currentStudent={currentLabStudent}
                        students={students}
                        messages={studentChatMessages}
                        onSendMessage={handleSendChatMessage}
                        onDeleteMessage={handleDeleteChatMessage}
                        onClearRoom={handleClearChatRoom}
                      />
                    </aside>
                  </div>
                ) : (
                  <>
                    {activeLabMenu === 'student-dashboard' && (
                      isAccelerateVipStudent ? (
                        <AccelerateVipDashboardView
                          user={user}
                          currentStudent={currentLabStudent}
                          vipScreenTimeSettings={vipScreenTimeSettings}
                          screenTimeActiveMinutes={Math.floor(
                            screenTimeRecord.activeSeconds / 60
                          )}
                          screenTimeContinuousMinutes={Math.floor(
                            (screenTimeRecord.continuousSeconds ??
                              screenTimeRecord.activeSeconds) / 60
                          )}
                          onOpenMenu={setActiveLabMenu}
                          onOpenModule={(modNum) => {
                            setAccelerateVipSelectedModule(modNum);
                            setActiveLabMenu('practice');
                          }}
                          onRequestMentorHelp={handleRequestMentorHelp}
                        />
                      ) : isAccelerateStudent ? (
                        <AccelerateDashboardView
                          user={user}
                          currentStudent={currentLabStudent}
                          onOpenMenu={setActiveLabMenu}
                          onOpenTierExam={(tier) => {
                            setAccelerateSelectedTier(tier);
                            setActiveLabMenu('practice');
                          }}
                          onRequestMentorHelp={handleRequestMentorHelp}
                        />
                      ) : (
                        <StudentDashboardView
                          user={user}
                          currentStudent={currentLabStudent}
                          onOpenMenu={setActiveLabMenu}
                          onRequestMentorHelp={handleRequestMentorHelp}
                        />
                      )
                    )}
                    {activeLabMenu === 'practice' && (
                      isAccelerateVipStudent ? (
                        <AccelerateVipWorkspaceView
                          user={user}
                          currentStudent={currentLabStudent}
                          initialModule={accelerateVipSelectedModule}
                          onSaveModuleSubmission={handleSaveVipModuleSubmission}
                          onTypingStart={handleTypingStart}
                          onSaveTypingScore={handleSaveTypingScore}
                          onCompleteTypingGate={handleCompleteTypingTaskKey}
                        />
                      ) : isAccelerateStudent ? (
                        <AccelerateWorkspaceView
                          user={user}
                          currentStudent={currentLabStudent}
                          initialTier={accelerateSelectedTier}
                          onSaveTierSubmission={handleSaveAccelerateTierSubmission}
                          onTypingStart={handleTypingStart}
                          onSaveTypingScore={handleSaveTypingScore}
                          onCompleteTypingGate={handleCompleteTypingTaskKey}
                        />
                      ) : (
                        <DashboardView
                          user={user}
                          currentStudent={currentLabStudent}
                          allStudents={students}
                          onTypingStart={handleTypingStart}
                          onStartTask={handleStartTask}
                          onSubmitTaskWork={handleSubmitTaskWork}
                          onSaveTypingScore={handleSaveTypingScore}
                          onCompleteTypingGate={handleCompleteTypingTaskKey}
                          onSaveQuizResult={handleSaveQuizResult}
                          onRequestMentorHelp={handleRequestMentorHelp}
                          onOpenMentorPanel={() => setActiveLabMenu('mentor')}
                          onOpenSchedule={() => setActiveLabMenu('schedule')}
                          onOpenLibrary={() => setActiveLabMenu('library')}
                        />
                      )
                    )}
                  </>
                )}

              {activeLabMenu === 'typing' && isAccelerateStudent && (
                <AccelerateTypingView
                  user={user}
                  currentStudent={currentLabStudent}
                  sessionOpenCount={accelerateTypingOpenCount}
                  onTypingStart={handleTypingStart}
                  onSaveTypingScore={handleSaveTypingScore}
                  onCompleteTypingGate={handleCompleteTypingTaskKey}
                  onProceedToModules={() => setActiveLabMenu('practice')}
                />
              )}

              {activeLabMenu === 'games' && (
                <LogicGameView
                  user={user}
                  currentStudent={currentLabStudent}
                  onRecordGameResult={handleRecordStudentGameResult}
                  onOpenEnglish={() => setActiveLabMenu('english')}
                />
              )}

              {activeLabMenu === 'library' && (
                <DigitalLibraryView
                  activeLevel={currentLabStudent?.level ?? 0}
                  allowAllLevels={
                    user.role === 'mentor' ||
                    user.batch === 'test' ||
                    user.batch === 10 ||
                    Boolean(user.canUseMentorTools) ||
                    Boolean(currentLabStudent?.graduated)
                  }
                  canManageBooks={
                    user.role === 'mentor' || Boolean(user.canUseMentorTools)
                  }
                  onBookOpened={handleRecordStudentBookRead}
                />
              )}

              {activeLabMenu === 'english' && (
                <EnglishView
                  onMasteryChange={handleSyncStudentEnglishProgress}
                />
              )}

              {activeLabMenu === 'schedule' && (
                <ScheduleView
                  activeBatch={user.batch === 'test' ? 1 : user.batch}
                  userRole={user.role}
                  students={students}
                  onInspectBatchStudents={(batch) => {
                    setMentorBatchFilter(batch);
                    setActiveLabMenu('mentor');
                  }}
                />
              )}

              {(activeLabMenu === 'certificates' ||
                activeLabMenu === 'badges') && (
                <CertificatesView
                  user={user}
                  currentStudent={currentLabStudent}
                  allStudents={students}
                  modulVipChecklist={modulVipChecklist}
                  ownerSection={activeLabMenu === 'badges' ? 'badges' : 'certificates'}
                  onSelectOwnerSection={(sec) =>
                    setActiveLabMenu(sec === 'badges' ? 'badges' : 'certificates')
                  }
                  onUpdateStudentPhoto={handleUpdateStudentPhoto}
                />
              )}

              {activeLabMenu === 'chat' && (
                <ChatRoomView
                  user={user}
                  currentStudent={currentLabStudent}
                  students={students}
                  messages={studentChatMessages}
                  onSendMessage={handleSendChatMessage}
                  onDeleteMessage={handleDeleteChatMessage}
                  onClearRoom={handleClearChatRoom}
                />
              )}

              {activeLabMenu === 'mentor' && (
                <StudentsView
                  userRole={user.role}
                  students={students}
                  initialBatchFilter={mentorBatchFilter}
                  allowNewRegistration={allowNewRegistration}
                  onToggleAllowRegistration={handleToggleAllowRegistration}
                  onVerifyGraduation={handleVerifyGraduation}
                  onVerifyStudentTask={handleVerifyStudentTask}
                  onVerifyAllReadyTasks={handleVerifyAllReadyTasks}
                  onSetScore={handleSetScore}
                  onBatchSetScore={handleBatchSetScore}
                  onMarkSessionPending={handleMarkSessionPending}
                  onResolveMentorHelp={handleResolveMentorHelp}
                  onDeleteStudent={handleDeleteStudent}
                  onSwitchToMentor={() => handleSwitchRole('mentor')}
                  onOpenApplicants={() => setActiveLabMenu('applicants')}
                  onViewPublicReport={handleViewParentsReport}
                />
              )}

              {(activeLabMenu === 'applicants' ||
                activeLabMenu === 'database-siswa') && (
                <ApplicantsView
                  applicants={applicants}
                  students={students}
                  initialSubMenu={
                    activeLabMenu === 'database-siswa'
                      ? 'database-siswa'
                      : 'pendaftar'
                  }
                  onVerifyApplicant={handleVerifyApplicant}
                  onAssignApplicantToBatch={handleAssignApplicantToBatch}
                  onDeleteApplicant={handleDeleteApplicant}
                  onViewPublicReport={handleViewParentsReport}
                  onPreviewStudent={handleEnterStudentPreview}
                  onRenewSubscription={handleRenewStudentSubscription}
                  onChangeStudentLearningTrack={handleChangeStudentLearningTrack}
                  onDeleteStudent={handleDeleteStudent}
                />
              )}
            </Suspense>
            </main>
          </div>
          );
        })()}
    </div>
  );
}
