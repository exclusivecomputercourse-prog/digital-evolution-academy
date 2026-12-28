import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  GraduationCap,
  Heart,
  Info,
  Lightbulb,
  LogOut,
  Mail,
  MessageCircle,
  MessageSquare,
  Radio,
  Send,
  Smartphone,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  HdBookIcon,
  HdCertIcon,
  HdChatRoomIcon,
  HdEnglishIcon,
  HdFacilityIcon,
  HdForumIcon,
  HdGameIcon,
  HdInfoIcon,
  HdLibraryIcon,
  HdLoginIcon,
  HdMentorIcon,
  HdOwnerIcon,
  HdProfileIcon,
  HdRegisterIcon,
  HdScheduleIcon,
  HdStudentsIcon,
  HdTipsIcon,
  HdVisionIcon,
} from './PublicHdIcons';
import {
  ACADEMY_CONTACT,
  BRAND_INFO,
  FACILITY_PHOTO_SLIDES,
  LAB_FACILITIES,
  MAX_LAB_PC,
  MAX_LEVEL,
  MENTOR_PROFILES,
  PROGRAM_VISION_MISSION,
  SUNDAY_SCHEDULE,
  TOTAL_LEVEL_COUNT,
  TOTAL_MEETINGS_COUNT,
  getRegistrationQuotaStats,
} from '../data/mockData';
import {
  ApplicantRecord,
  AuthUser,
  ChatRoomMessage,
  DigitalBookItem,
  ModulVipChecklistState,
  NewStudentInput,
  StudentRecord,
  ThemeMode,
} from '../types/lms';
import { ThemeToggle } from './ThemeToggle';
import { resolveSpotlightForTimestamp } from '../utils/spotlightRotation';
import { inferBookMenuFromGradeClass } from '../data/libraryData';

const ParentsPortalView = lazy(() =>
  import('./ParentsPortalView').then((m) => ({ default: m.ParentsPortalView }))
);

const LoginView = lazy(() =>
  import('./LoginView').then((m) => ({ default: m.LoginView }))
);

const LogicGameView = lazy(() =>
  import('./LogicGameView').then((m) => ({ default: m.LogicGameView }))
);

const DigitalLibraryView = lazy(() =>
  import('./DigitalLibraryView').then((m) => ({
    default: m.DigitalLibraryView,
  }))
);

const EnglishView = lazy(() =>
  import('./EnglishView').then((m) => ({ default: m.EnglishView }))
);

const ScheduleView = lazy(() =>
  import('./ScheduleView').then((m) => ({ default: m.ScheduleView }))
);

const CertificatesView = lazy(() =>
  import('./CertificatesView').then((m) => ({ default: m.CertificatesView }))
);

const ChatRoomView = lazy(() =>
  import('./ChatRoomView').then((m) => ({ default: m.ChatRoomView }))
);

type PublicSubView =
  | 'home'
  | 'login-siswa'
  | 'student-menu'
  | 'student-game'
  | 'student-buku'
  | 'student-english'
  | 'student-library'
  | 'student-jadwal'
  | 'student-certificates'
  | 'student-chat'
  | 'pendaftaran'
  | 'profil'
  | 'owner'
  | 'mentor'
  | 'daftar-siswa'
  | 'info'
  | 'visi-misi'
  | 'tips'
  | 'forum-ortu'
  | 'fasilitas'
  | 'jadwal'
  | 'news';

interface PublicPortalViewProps {
  students: StudentRecord[];
  applicants?: ApplicantRecord[];
  applicantsCount: number;
  existingApplicantEmails: string[];
  trackedStudentId: string | null;
  user: AuthUser | null;
  currentLabStudent: StudentRecord | null;
  modulVipChecklist?: ModulVipChecklistState;
  chatMessages: ChatRoomMessage[];
  forumOrtuMessages: ChatRoomMessage[];
  theme: ThemeMode;
  initialSubView?: PublicSubView;
  allowNewRegistration: boolean;
  registrationLocked: boolean;
  onToggleTheme: () => void;
  onSelectTrackedStudent: (studentId: string) => void;
  onAuthenticated: (user: AuthUser) => void;
  onLogout: () => Promise<void> | void;
  onSaveStudentPin: (studentId: string, pin: string) => Promise<void> | void;
  onSubmitApplicant: (
    input: NewStudentInput
  ) => Promise<ApplicantRecord> | ApplicantRecord;
  onRecordGameResult: (
    levelCompleted: number,
    isCorrect: boolean,
    penaltyDropLevels?: number
  ) => void;
  onSyncEnglishProgress?: (masteredCount: number, scorePct: number) => void;
  onBookOpened?: (book: DigitalBookItem) => void;
  onRecordPublicActivity?: (activityLabel: string) => void;
  onUpdateStudentPhoto: (
    studentId: string,
    photoDataUrl: string | undefined
  ) => void;
  onSendChatMessage: (roomId: string, text: string) => void;
  onDeleteChatMessage: (messageId: string) => void;
  onClearChatRoom: (roomId: string) => void;
  onSubmitForumOrtuMessage: (input: {
    parentName: string;
    topic: string;
    message: string;
  }) => Promise<void> | void;
  onGoToLabRoot: () => void;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export const PublicPortalView: React.FC<PublicPortalViewProps> = ({
  students,
  applicants = [],
  applicantsCount,
  existingApplicantEmails,
  trackedStudentId,
  user,
  currentLabStudent,
  modulVipChecklist,
  chatMessages,
  forumOrtuMessages,
  theme,
  initialSubView,
  allowNewRegistration,
  registrationLocked,
  onToggleTheme,
  onSelectTrackedStudent,
  onAuthenticated,
  onLogout,
  onSaveStudentPin,
  onSubmitApplicant,
  onRecordGameResult,
  onSyncEnglishProgress,
  onBookOpened,
  onRecordPublicActivity,
  onUpdateStudentPhoto,
  onSendChatMessage,
  onDeleteChatMessage,
  onClearChatRoom,
  onSubmitForumOrtuMessage,
  onGoToLabRoot,
}) => {
  const [subView, setSubView] = useState<PublicSubView>(initialSubView ?? 'home');
  useEffect(() => {
    if (initialSubView) {
      setSubView(initialSubView);
    }
  }, [initialSubView]);
  const [newsSlideIdx, setNewsSlideIdx] = useState(0);
  const [isNewsPaused, setIsNewsPaused] = useState(false);
  const [newsTouchX, setNewsTouchX] = useState<number | null>(null);
  const [forumParentName, setForumParentName] = useState<string>('');
  const [forumTopic, setForumTopic] = useState<string>('Perkembangan Belajar Anak');
  const [forumMessage, setForumMessage] = useState<string>('');
  const [forumSentNotice, setForumSentNotice] = useState<string | null>(null);
  const [forumSubmitting, setForumSubmitting] = useState(false);
  const [installPromptEvent, setInstallPromptEvent] = useState<
    (Event & { prompt: () => Promise<void> }) | null
  >(() =>
    typeof window !== 'undefined'
      ? ((
          window as Window & {
            __idsDeferredInstallPrompt?: Event & { prompt: () => Promise<void> };
          }
        ).__idsDeferredInstallPrompt ?? null)
      : null
  );
  const [installHelpOpen, setInstallHelpOpen] = useState(false);

  const isStandalone =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true);

  useEffect(() => {
    const syncPrompt = () => {
      const deferred = (
        window as Window & {
          __idsDeferredInstallPrompt?: Event & { prompt: () => Promise<void> };
        }
      ).__idsDeferredInstallPrompt;
      if (deferred) setInstallPromptEvent(deferred);
    };
    window.addEventListener('ids-install-prompt-ready', syncPrompt);
    return () => {
      window.removeEventListener('ids-install-prompt-ready', syncPrompt);
    };
  }, []);

  useEffect(() => {
    if (subView !== 'home' || isNewsPaused) return;
    const timer = window.setInterval(() => {
      setNewsSlideIdx((prev) => (prev + 1) % 2);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [subView, isNewsPaused]);

  const uniqueStudents = useMemo(() => {
    const seen = new Map<string, StudentRecord>();
    for (const s of students) {
      const key = s.email.trim().toLowerCase() || s.id;
      if (!seen.has(key)) seen.set(key, s);
    }
    return Array.from(seen.values());
  }, [students]);

  const weeklySpotlight = useMemo(
    () => resolveSpotlightForTimestamp(uniqueStudents, Date.now()),
    [uniqueStudents]
  );

  const quotaStats = useMemo(
    () => getRegistrationQuotaStats(applicantsCount, students.length),
    [applicantsCount, students.length]
  );

  const ownerProfile = MENTOR_PROFILES[0];

  const newsItems = useMemo(
    () => [
      {
        id: 'news-quota',
        tag: quotaStats.isFull ? 'ANTRIAN' : 'KUOTA LIVE',
        title: quotaStats.isFull
          ? `Kuota Terbatas! ${quotaStats.max} dari ${quotaStats.max} Kuota Terisi (Antrian)`
          : `Kuota Terbatas! ${quotaStats.used} dari ${quotaStats.max} Kuota Terisi`,
        body: quotaStats.isFull
          ? 'Kuota gelombang saat ini sudah penuh. Pendaftar baru otomatis masuk daftar antrian.'
          : `Tersisa ${quotaStats.remaining} kursi siswa baru`,
      },
      {
        id: 'news-schedule',
        tag: 'JADWAL LAB',
        title: `Sesi Praktik Lab · ${ACADEMY_CONTACT.scheduleSummary}`,
        body: `${SUNDAY_SCHEDULE.length} sesi aktif Batch 1–8 di IDS Lab dengan ${MAX_LAB_PC} unit komputer dan pengawasan CCTV.`,
      },
      {
        id: 'news-program',
        tag: 'PROGRAM IDS',
        title: `Kurikulum Level 0–${MAX_LEVEL} (${TOTAL_MEETINGS_COUNT} Pertemuan)`,
        body: 'Latihan ketik 10 jari, proyek nyata, digital library, English, serta Game Lab 100 level berjenjang.',
      },
    ],
    [quotaStats]
  );

  const openSubView = (target: PublicSubView) => {
    setSubView(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInstallPwa = async () => {
    if (installPromptEvent) {
      try {
        await installPromptEvent.prompt();
        return;
      } catch {
        // Fallback to manual iOS/Android install guide
      }
    }
    setInstallHelpOpen(true);
  };

  // 12 iOS-style App Icons (8 active menus including Visi & Misi + 4 ready slots = 3x4 grid)
  const appMenuIcons: {
    id: string;
    label: string;
    badge?: string;
    icon: React.ComponentType<{ className?: string }>;
    gradient: string;
    reserved?: boolean;
    onClick?: () => void;
  }[] = [
    {
      id: 'login-siswa',
      label: 'Log In Siswa Aktif',
      badge: user?.role === 'student' ? 'AKTIF' : undefined,
      icon: HdLoginIcon,
      gradient: 'from-[#34C759] to-[#15803D]',
      onClick: () =>
        user && user.role === 'student'
          ? openSubView('student-menu')
          : openSubView('login-siswa'),
    },
    {
      id: 'pendaftaran',
      label: 'Pendaftaran',
      badge: quotaStats.isFull
        ? 'ANTRIAN'
        : `SISA ${quotaStats.remaining}`,
      icon: HdRegisterIcon,
      gradient: 'from-[#38BDF8] to-[#1D4ED8]',
      onClick: () => openSubView('pendaftaran'),
    },
    {
      id: 'profil',
      label: 'Profil',
      icon: HdProfileIcon,
      gradient: 'from-[#A855F7] to-[#6D28D9]',
      onClick: () => openSubView('profil'),
    },
    {
      id: 'owner',
      label: 'Owner',
      icon: HdOwnerIcon,
      gradient: 'from-[#F59E0B] to-[#B45309]',
      onClick: () => openSubView('owner'),
    },
    {
      id: 'mentor',
      label: 'Mentor',
      icon: HdMentorIcon,
      gradient: 'from-[#2DD4BF] to-[#0F766E]',
      onClick: () => openSubView('mentor'),
    },
    {
      id: 'daftar-siswa',
      label: 'Daftar Siswa',
      badge: uniqueStudents.length > 0 ? String(uniqueStudents.length) : undefined,
      icon: HdStudentsIcon,
      gradient: 'from-[#38BDF8] to-[#0369A1]',
      onClick: () => openSubView('daftar-siswa'),
    },
    {
      id: 'info',
      label: 'Info',
      icon: HdInfoIcon,
      gradient: 'from-[#FB7185] to-[#BE123C]',
      onClick: () => openSubView('info'),
    },
    {
      id: 'visi-misi',
      label: 'Visi & Misi',
      icon: HdVisionIcon,
      gradient: 'from-[#EF4444] to-[#D97706]',
      onClick: () => openSubView('visi-misi'),
    },
    {
      id: 'tips',
      label: 'Tips',
      icon: HdTipsIcon,
      gradient: 'from-[#FACC15] to-[#EA580C]',
      onClick: () => openSubView('tips'),
    },
    {
      id: 'forum-ortu',
      label: 'Forum Ortu',
      icon: HdForumIcon,
      gradient: 'from-[#34D399] to-[#047857]',
      onClick: () => openSubView('forum-ortu'),
    },
    {
      id: 'fasilitas',
      label: 'Fasilitas',
      icon: HdFacilityIcon,
      gradient: 'from-[#60A5FA] to-[#1D4ED8]',
      onClick: () => openSubView('fasilitas'),
    },
    {
      id: 'jadwal',
      label: 'Jadwal',
      icon: HdScheduleIcon,
      gradient: 'from-[#818CF8] to-[#4338CA]',
      onClick: () => openSubView('jadwal'),
    },
  ];

  const subViewTitles: Record<Exclude<PublicSubView, 'home'>, string> = {
    'login-siswa': 'Log In Siswa Aktif',
    'student-menu': 'Portal Siswa Aktif',
    'student-game': 'Game Logika IDS',
    'student-buku': 'Buku Paket Digital',
    'student-english': 'English Lab',
    'student-library': 'Digital Library',
    'student-jadwal': 'Jadwal Batch Lab',
    'student-certificates': 'Badge & Sertifikat',
    'student-chat': 'Chat Room Lab',
    pendaftaran: 'Pendaftaran Siswa Baru',
    profil: 'Profil & Progress Siswa',
    owner: 'Profil Owner IDS Lab',
    mentor: 'Tim Mentor IDS Lab',
    'daftar-siswa': 'Daftar Siswa Aktif',
    info: 'Informasi IDS Lab',
    'visi-misi': 'Visi & Misi IDS',
    tips: 'Tips Belajar & Lab',
    'forum-ortu': 'Forum Ortu & Owner',
    fasilitas: 'Fasilitas IDS Lab',
    jadwal: 'Jadwal Sesi Lab',
    news: 'Berita & Info Update',
  };

  const isStudentToolSubView =
    subView === 'student-game' ||
    subView === 'student-buku' ||
    subView === 'student-english' ||
    subView === 'student-library' ||
    subView === 'student-jadwal' ||
    subView === 'student-certificates' ||
    subView === 'student-chat';

  useEffect(() => {
    if (!user && (subView === 'student-menu' || isStudentToolSubView)) {
      setSubView('login-siswa');
    }
  }, [user, subView, isStudentToolSubView]);

  const studentMenuIcons: {
    id: PublicSubView;
    label: string;
    badge?: string;
    icon: React.ComponentType<{ className?: string }>;
    gradient: string;
  }[] = [
    {
      id: 'student-game',
      label: 'Game',
      badge: currentLabStudent?.gameProgress?.highestLevelCompleted
        ? `L${currentLabStudent.gameProgress.highestLevelCompleted}`
        : undefined,
      icon: HdGameIcon,
      gradient: 'from-[#8B5CF6] to-[#5B21B6]',
    },
    {
      id: 'student-buku',
      label: 'Buku',
      icon: HdBookIcon,
      gradient: 'from-[#F59E0B] to-[#B45309]',
    },
    {
      id: 'student-english',
      label: 'English',
      icon: HdEnglishIcon,
      gradient: 'from-[#10B981] to-[#047857]',
    },
    {
      id: 'student-library',
      label: 'Digital Library',
      icon: HdLibraryIcon,
      gradient: 'from-[#3B82F6] to-[#1E40AF]',
    },
    {
      id: 'student-jadwal',
      label: 'Jadwal',
      icon: HdScheduleIcon,
      gradient: 'from-[#6366F1] to-[#3730A3]',
    },
    {
      id: 'student-certificates',
      label: 'Badge & Sertifikat',
      badge: currentLabStudent ? `L${currentLabStudent.level}` : undefined,
      icon: HdCertIcon,
      gradient: 'from-[#F59E0B] to-[#92400E]',
    },
    {
      id: 'student-chat',
      label: 'Chat Room',
      badge: chatMessages.length > 0 ? String(chatMessages.length) : undefined,
      icon: HdChatRoomIcon,
      gradient: 'from-[#06B6D4] to-[#0369A1]',
    },
  ];

  const handlePublicStudentAuthenticated = (authenticatedUser: AuthUser) => {
    onAuthenticated(authenticatedUser);
    openSubView('student-menu');
  };

  const activeNewsSlide = newsItems[newsSlideIdx % 2] ?? newsItems[0];

  const quotaRatioPct = Math.min(
    100,
    Math.max(4, Math.round((quotaStats.used / quotaStats.max) * 100))
  );

  return (
    <div
      className={`min-h-[100dvh] bg-[#EEF2F6] dark:bg-[#060B11] text-[#1C1C1E] dark:text-[#F5F5F7] ${
        subView === 'home' ? 'pb-3' : 'pb-8'
      }`}
      style={
        theme === 'dark'
          ? {
              backgroundImage:
                'radial-gradient(circle at 50% 16%, rgba(28, 88, 96, 0.36) 0%, rgba(12, 26, 38, 0.28) 38%, rgba(6, 10, 16, 1) 74%)',
            }
          : undefined
      }
    >
      {/* SUB-VIEW STICKY BAR (ONLY SHOWN WHEN INSIDE A MENU) */}
      {subView !== 'home' && (
        <header className="sticky top-0 z-40 border-b border-black/[0.08] dark:border-white/[0.10] bg-white/80 dark:bg-[#0D141E]/85 backdrop-blur-xl">
          <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                openSubView(isStudentToolSubView ? 'student-menu' : 'home')
              }
              className="inline-flex items-center gap-0.5 text-sm font-semibold text-[#007AFF] dark:text-[#38BDF8] hover:opacity-80 cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-5 h-5 -ml-1.5" />
              <span>{isStudentToolSubView ? 'Menu Siswa' : 'Beranda'}</span>
            </button>

            <span className="text-sm font-bold tracking-tight truncate">
              {subViewTitles[subView]}
            </span>

            <div className="flex items-center justify-end w-14 shrink-0">
              <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            </div>
          </div>
        </header>
      )}

      {/* MAIN iOS MOBILE CANVAS */}
      <main
        className={`max-w-[430px] mx-auto px-3.5 ${
          subView === 'home'
            ? 'pt-2.5 pb-4 flex flex-col gap-2.5'
            : 'pt-4 space-y-3.5'
        }`}
      >
        {subView === 'home' && (
          <>
            {/* 1. NAMA DAN LOGO IDS BARU TRANSPARAN (SESUAI TEMA LIGHT/DARK) */}
            <header className="flex items-center justify-between gap-2 pt-0.5 shrink-0">
              <div className="flex-1 min-w-0 flex items-center justify-start">
                <img
                  src={
                    theme === 'dark'
                      ? '/logo-ids-baru-dark.png'
                      : '/logo-ids-baru-light.png'
                  }
                  alt={`${BRAND_INFO.fullName} — ${BRAND_INFO.tagline}`}
                  className="h-11 sm:h-12 w-auto max-w-full object-contain block"
                />
              </div>

              <div className="flex items-center gap-0.5 shrink-0">
                {!isStandalone && (
                  <button
                    type="button"
                    onClick={handleInstallPwa}
                    aria-label="Install Aplikasi"
                    title="Tambahkan ke Layar Utama"
                    className="w-7 h-7 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-300/80 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                )}
                <ThemeToggle theme={theme} onToggle={onToggleTheme} />
              </div>
            </header>

            {/* 2. AREA PROFIL SISWA (AUTO-RANDOM 3 HARI SEKALI + TEMA & KATA BERBEDA) */}
            <section
              aria-label="Profil Siswa"
              className={`relative overflow-hidden rounded-[24px] bg-gradient-to-br ${weeklySpotlight.theme.gradientClass} border border-white/20 ${weeklySpotlight.theme.shadowClass} px-4 py-4 sm:px-5 sm:py-5 shrink-0 transition-all duration-300`}
            >
              {/* Dekorasi Garis Lengkung */}
              <svg
                viewBox="0 0 400 180"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
              >
                <path
                  d="M190 190C155 110 175 30 285 -15"
                  stroke={weeklySpotlight.theme.waveStrokePrimary}
                  strokeWidth="1.5"
                />
                <path
                  d="M270 190C240 120 295 45 415 20"
                  stroke={weeklySpotlight.theme.waveStrokeSecondary}
                  strokeWidth="1.2"
                />
                <path
                  d="M140 15C205 60 250 130 390 165"
                  stroke={weeklySpotlight.theme.waveStrokePrimary}
                  strokeWidth="1"
                  strokeOpacity="0.6"
                />
              </svg>

              {/* Sparkle Dekoratif */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                style={{ color: weeklySpotlight.theme.accentHex }}
                className="pointer-events-none absolute left-[48%] top-8 w-5 h-5"
              >
                <path
                  d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                style={{ color: weeklySpotlight.theme.accentHex }}
                className="pointer-events-none absolute left-[46%] bottom-3.5 w-4 h-4"
              >
                <path
                  d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                style={{ color: weeklySpotlight.theme.accentHex }}
                className="pointer-events-none absolute right-2.5 bottom-7 w-4 h-4"
              >
                <path
                  d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>

              <div className="relative z-10 flex items-center justify-between gap-3">
                {/* Kiri: Label + Nama + Garis Bawah + Uraian */}
                <div className="min-w-0 flex-1 space-y-1.5 text-left">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-white/95">
                    <Sparkles
                      style={{
                        color: weeklySpotlight.theme.accentHex,
                        fill: weeklySpotlight.theme.accentHex,
                      }}
                      className="w-3.5 h-3.5 shrink-0"
                    />
                    <span>Profil Siswa</span>
                  </div>

                  <div>
                    <h1 className="text-[26px] sm:text-[30px] font-black tracking-tight text-white leading-none drop-shadow-xs truncate">
                      {weeklySpotlight.name}
                    </h1>
                    <svg
                      viewBox="0 0 140 14"
                      fill="none"
                      aria-hidden="true"
                      style={{ color: weeklySpotlight.theme.accentHex }}
                      className="w-28 h-3 mt-1"
                    >
                      <path
                        d="M3 10C34 5.5 72 4 46 9.5C38 11.2 95 4.5 136 5"
                        stroke="currentColor"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  <p className="text-[11px] sm:text-xs font-medium leading-snug text-white/92 max-w-[195px]">
                    {weeklySpotlight.description}
                  </p>
                </div>

                {/* Kanan: Bingkai Polaroid Miring + Selotip */}
                <div className="relative shrink-0 pr-1 pt-2 pb-1">
                  {/* Selotip Masking Tape di atas bingkai Polaroid */}
                  <div
                    aria-hidden="true"
                    className={`absolute -top-0.5 left-1/2 -translate-x-1/2 z-20 w-10 h-3.5 -rotate-6 rounded-[2px] ${weeklySpotlight.theme.tapeClass} backdrop-blur-xs shadow-xs border-x border-dashed border-white/40`}
                  />
                  <div className="w-[114px] sm:w-[126px] bg-white rounded-[12px] p-1.5 pb-3.5 shadow-[0_14px_26px_rgba(0,0,0,0.34)] rotate-[3.5deg]">
                    <div className="aspect-square w-full overflow-hidden rounded-[8px] bg-slate-200">
                      {weeklySpotlight.photoDataUrl ? (
                        <img
                          src={weeklySpotlight.photoDataUrl}
                          alt={weeklySpotlight.name}
                          className="block w-full h-full object-cover object-[50%_28%]"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#2563EB] to-[#4F46E5] flex items-center justify-center text-2xl font-extrabold text-white">
                          {getInitials(weeklySpotlight.name)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 3. KOTAK NEWS: 2 SLIDE BERITA (PERTAHANKAN TOMBOL KIRI & KANAN, TANPA LABEL TENGAH) */}
            <section
              aria-label="News Slider"
              onMouseEnter={() => setIsNewsPaused(true)}
              onMouseLeave={() => setIsNewsPaused(false)}
              onTouchStart={(e) => setNewsTouchX(e.touches[0]?.clientX ?? null)}
              onTouchEnd={(e) => {
                if (newsTouchX === null) return;
                const endX = e.changedTouches[0]?.clientX ?? newsTouchX;
                const delta = endX - newsTouchX;
                if (Math.abs(delta) > 36) {
                  setNewsSlideIdx((prev) => (prev + 1) % 2);
                }
                setNewsTouchX(null);
              }}
              className="rounded-[20px] bg-white/90 dark:bg-[#101923]/80 backdrop-blur-xl border border-black/[0.07] dark:border-white/[0.12] px-3.5 py-2.5 shadow-sm space-y-1.5 shrink-0"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-[#0EA5E9] dark:text-[#38BDF8]" />
                  <span className="text-[11px] font-extrabold tracking-tight text-[#1C1C1E] dark:text-white">
                    News:
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Berita sebelumnya"
                    onClick={() => setNewsSlideIdx((prev) => (prev + 1) % 2)}
                    className="w-6 h-6 rounded-full bg-slate-100 dark:bg-white/[0.08] hover:bg-slate-200 dark:hover:bg-white/[0.16] flex items-center justify-center text-slate-600 dark:text-slate-200 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Berita berikutnya"
                    onClick={() => setNewsSlideIdx((prev) => (prev + 1) % 2)}
                    className="w-6 h-6 rounded-full bg-slate-100 dark:bg-white/[0.08] hover:bg-slate-200 dark:hover:bg-white/[0.16] flex items-center justify-center text-slate-600 dark:text-slate-200 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openSubView('news')}
                className="w-full text-left space-y-1 cursor-pointer focus:outline-none"
              >
                <p className="text-[11.5px] font-bold text-[#1C1C1E] dark:text-white leading-snug line-clamp-1">
                  {activeNewsSlide.title}
                </p>

                {newsSlideIdx % 2 === 0 && (
                  <div className="h-1 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#34C759] transition-all duration-500"
                      style={{ width: `${quotaRatioPct}%` }}
                    />
                  </div>
                )}

                <p className="text-[10px] text-[#6E6E73] dark:text-slate-400 leading-snug line-clamp-2">
                  {activeNewsSlide.body}
                </p>
              </button>

              <div className="flex items-center justify-center gap-1.5 pt-0.5">
                {[0, 1].map((dot) => (
                  <button
                    key={dot}
                    type="button"
                    aria-label={`Berita ${dot + 1}`}
                    onClick={() => setNewsSlideIdx(dot)}
                    className={`h-1 rounded-full transition-all cursor-pointer ${
                      newsSlideIdx % 2 === dot
                        ? 'w-5 bg-[#38BDF8]'
                        : 'w-1.5 bg-slate-300 dark:bg-white/20'
                    }`}
                  />
                ))}
              </div>
            </section>

            {/* 4. GRID 12 ICON MENU DENGAN JARAK KIRI-TENGAH-KANAN SIMETRIS */}
            <section
              aria-label="Menu Utama"
              className="rounded-[24px] bg-white/90 dark:bg-[#101A24]/75 backdrop-blur-xl border border-black/[0.07] dark:border-white/[0.14] shadow-[0_14px_34px_rgba(0,0,0,0.08)] dark:shadow-[0_18px_42px_rgba(0,0,0,0.45)] py-3 space-y-2.5 shrink-0"
            >
              {[0, 3, 6, 9].map((rowStart) => (
                <div
                  key={rowStart}
                  className="flex items-start justify-evenly"
                >
                  {appMenuIcons.slice(rowStart, rowStart + 3).map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={item.reserved}
                        onClick={item.onClick}
                        className={`group w-[52px] sm:w-[56px] flex flex-col items-center gap-1 focus:outline-none ${
                          item.reserved
                            ? 'opacity-65 cursor-default'
                            : 'cursor-pointer active:scale-92 transition-transform'
                        }`}
                      >
                        <div className="relative">
                          <div
                            className={`relative overflow-hidden w-[52px] h-[52px] sm:w-[56px] sm:h-[56px] rounded-[15px] bg-gradient-to-br ${
                              item.gradient
                            } flex items-center justify-center ${
                              item.reserved
                                ? 'text-slate-500 dark:text-slate-400 border border-black/10 dark:border-white/15 bg-white/50 dark:bg-white/[0.04]'
                                : 'ring-1 ring-inset ring-white/30 shadow-[0_8px_18px_rgba(0,0,0,0.24)] dark:shadow-[0_10px_22px_rgba(0,0,0,0.52)]'
                            }`}
                          >
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/25 to-transparent"
                            />
                            <Icon className="relative z-10 w-8 h-8 sm:w-9 sm:h-9 drop-shadow-[0_2px_3px_rgba(0,0,0,0.22)]" />
                          </div>
                          {item.badge && (
                            <span
                              className={`absolute -top-1 -right-2 px-1.5 py-0.5 rounded-full text-white text-[8.5px] font-bold font-mono leading-none shadow-sm border border-white dark:border-[#0B1118] ${
                                item.id === 'pendaftaran'
                                  ? 'bg-[#1D4ED8] dark:bg-[#1E40AF]'
                                  : 'bg-[#0EA5E9] dark:bg-[#0284C7]'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <span
                          className={`w-[90px] text-[10.5px] font-semibold leading-tight text-center ${
                            item.reserved
                              ? 'text-slate-500 dark:text-slate-400'
                              : 'text-[#1C1C1E] dark:text-slate-100'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </section>
          </>
        )}

        {/* SUB-VIEW: LOG IN SISWA AKTIF */}
        {subView === 'login-siswa' && (
          <div className="space-y-3">
            <Suspense
              fallback={
                <div className="rounded-[24px] bg-white dark:bg-[#101A24] p-6 text-center text-xs text-slate-400">
                  Memuat halaman Log In Siswa...
                </div>
              }
            >
              <LoginView
                embedded
                hideMentorMode
                hidePortalTabs
                simpleEmailPinMode
                students={students}
                existingApplicantEmails={existingApplicantEmails}
                allowNewRegistration={allowNewRegistration}
                registrationLocked={registrationLocked}
                initialRole="student"
                initialPortalMode="active-student"
                onAuthenticated={handlePublicStudentAuthenticated}
                onSaveStudentPin={onSaveStudentPin}
                onSubmitApplicant={onSubmitApplicant}
                onBackToPublic={() => openSubView('home')}
              />
            </Suspense>

            {typeof window !== 'undefined' &&
              (window.location.hostname === 'localhost' ||
                window.location.hostname === '127.0.0.1') && (
                <div className="rounded-[20px] bg-amber-500/10 border border-amber-400/30 p-3.5 text-center space-y-2">
                  <p className="text-[11px] text-amber-200 leading-relaxed">
                    <strong>Mode Uji Lokal (Localhost):</strong> Lihat langsung tampilan menu siswa setelah Sign In tanpa mengubah PIN siswa di database.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      handlePublicStudentAuthenticated({
                        id: 'local-student-preview',
                        name: 'Siswa Uji Lokal',
                        email: 'preview-local@ids-lab.local',
                        role: 'student',
                        batch: 'test',
                        authProvider: 'email-code',
                        canUseMentorTools: false,
                      })
                    }
                    className="w-full h-10 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#131314] text-xs font-extrabold cursor-pointer transition-colors"
                  >
                    Coba Tampilan Menu Siswa (Preview Lokal)
                  </button>
                </div>
              )}
          </div>
        )}

        {/* SUB-VIEW: PORTAL MENU SISWA AKTIF (SETELAH SIGN IN) */}
        {subView === 'student-menu' && user && (
          <section className="space-y-3.5">
            {/* Kartu Identitas Siswa Aktif */}
            <div className="rounded-[24px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-4 shadow-sm space-y-3">
              <div className="flex items-center gap-3.5">
                {currentLabStudent?.photoDataUrl ? (
                  <img
                    src={currentLabStudent.photoDataUrl}
                    alt={currentLabStudent.name}
                    className="w-14 h-14 rounded-2xl object-cover border border-black/10 dark:border-white/15 shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#34C759] to-[#1E9E42] text-white font-bold text-lg flex items-center justify-center shrink-0">
                    {getInitials(currentLabStudent?.name ?? user.name)}
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                      Siswa Aktif
                    </span>
                    {currentLabStudent?.studentCode && (
                      <span className="text-[10px] font-mono text-[#6E6E73] dark:text-slate-400">
                        {currentLabStudent.studentCode}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-extrabold truncate text-[#1C1C1E] dark:text-white">
                    {currentLabStudent?.name ?? user.name}
                  </p>
                  <p className="text-[11px] font-mono text-[#6E6E73] dark:text-slate-400 truncate">
                    Batch{' '}
                    {currentLabStudent?.batch ??
                      (user.batch === 'test' ? 'Uji Lokal' : user.batch)}{' '}
                    · Level {currentLabStudent?.level ?? 0}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={onGoToLabRoot}
                  className="flex-1 h-9 px-3 rounded-xl bg-[#007AFF]/10 hover:bg-[#007AFF]/15 dark:bg-[#38BDF8]/15 text-[#007AFF] dark:text-[#38BDF8] text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Buka Ruang Ketik &amp; Tugas Lab</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onLogout();
                    openSubView('home');
                  }}
                  className="h-9 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/15 text-red-600 dark:text-red-400 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
            </div>

            {/* Grid Ikon Menu Utama Siswa */}
            <div className="rounded-[26px] bg-white/70 dark:bg-white/[0.04] backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.09] px-3 py-4 shadow-xs">
              <div className="grid grid-cols-3 gap-x-2 gap-y-4">
                {studentMenuIcons.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onRecordPublicActivity?.(`Public · ${item.label}`);
                        openSubView(item.id);
                      }}
                      className="group flex flex-col items-center text-center focus:outline-none cursor-pointer"
                    >
                      <div className="relative">
                        <div
                          className={`relative overflow-hidden w-[58px] h-[58px] rounded-[17px] bg-gradient-to-br ${item.gradient} ring-1 ring-inset ring-white/30 shadow-[0_8px_20px_-6px_rgba(0,0,0,0.42)] flex items-center justify-center transition-transform duration-150 group-active:scale-90 group-hover:scale-105`}
                        >
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/25 to-transparent"
                          />
                          <Icon className="relative z-10 w-9 h-9 drop-shadow-[0_2px_3px_rgba(0,0,0,0.22)]" />
                        </div>
                        {item.badge && (
                          <span className="absolute -top-1.5 -right-2 px-1.5 py-0.5 rounded-full bg-[#1C1C1E] dark:bg-[#007AFF] text-white text-[9px] font-extrabold font-mono shadow-sm border border-white/80 dark:border-white/25">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <span className="mt-1.5 text-[11px] font-semibold tracking-tight text-[#1C1C1E] dark:text-slate-100 leading-tight line-clamp-2 max-w-[92px]">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* SUB-VIEW MENU SISWA: 1. GAME */}
        {subView === 'student-game' && user && (
          <Suspense
            fallback={
              <div className="rounded-[24px] bg-white dark:bg-[#101A24] p-6 text-center text-xs text-slate-400">
                Memuat Game Logika IDS...
              </div>
            }
          >
            <LogicGameView
              compactMobile
              user={user}
              currentStudent={currentLabStudent}
              onRecordGameResult={onRecordGameResult}
              onOpenEnglish={() => setSubView('student-english')}
            />
          </Suspense>
        )}

        {/* SUB-VIEW MENU SISWA: 2. BUKU */}
        {subView === 'student-buku' && user && (
          <Suspense
            fallback={
              <div className="rounded-[24px] bg-white dark:bg-[#101A24] p-6 text-center text-xs text-slate-400">
                Memuat Koleksi Buku Paket...
              </div>
            }
          >
            <DigitalLibraryView
              compactMobile
              activeLevel={currentLabStudent?.level ?? 0}
              allowAllLevels={
                user.role === 'mentor' ||
                user.batch === 'test' ||
                user.batch === 10 ||
                Boolean(user.canUseMentorTools) ||
                Boolean(currentLabStudent?.graduated)
              }
              canManageBooks={false}
              initialTab={inferBookMenuFromGradeClass(
                currentLabStudent?.gradeClass
              )}
              lockBookTabsOnly
              onBookOpened={onBookOpened}
            />
          </Suspense>
        )}

        {/* SUB-VIEW MENU SISWA: 3. ENGLISH */}
        {subView === 'student-english' && user && (
          <Suspense
            fallback={
              <div className="rounded-[24px] bg-white dark:bg-[#101A24] p-6 text-center text-xs text-slate-400">
                Memuat English Lab...
              </div>
            }
          >
            <EnglishView
              compactMobile
              onMasteryChange={onSyncEnglishProgress}
            />
          </Suspense>
        )}

        {/* SUB-VIEW MENU SISWA: 4. DIGITAL LIBRARY */}
        {subView === 'student-library' && user && (
          <Suspense
            fallback={
              <div className="rounded-[24px] bg-white dark:bg-[#101A24] p-6 text-center text-xs text-slate-400">
                Memuat Digital Library...
              </div>
            }
          >
            <DigitalLibraryView
              compactMobile
              activeLevel={currentLabStudent?.level ?? 0}
              allowAllLevels={
                user.role === 'mentor' ||
                user.batch === 'test' ||
                user.batch === 10 ||
                Boolean(user.canUseMentorTools) ||
                Boolean(currentLabStudent?.graduated)
              }
              canManageBooks={false}
              initialTab="materi"
              onBookOpened={onBookOpened}
            />
          </Suspense>
        )}

        {/* SUB-VIEW MENU SISWA: 5. JADWAL */}
        {subView === 'student-jadwal' && user && (
          <Suspense
            fallback={
              <div className="rounded-[24px] bg-white dark:bg-[#101A24] p-6 text-center text-xs text-slate-400">
                Memuat Jadwal Batch Lab...
              </div>
            }
          >
            <ScheduleView
              compactMobile
              activeBatch={user.batch === 'test' ? 1 : user.batch}
              userRole={user.role}
              students={students}
              onInspectBatchStudents={() => openSubView('student-jadwal')}
            />
          </Suspense>
        )}

        {/* SUB-VIEW MENU SISWA: 6. BADGE & SERTIFIKAT */}
        {subView === 'student-certificates' && user && (
          <Suspense
            fallback={
              <div className="rounded-[24px] bg-white dark:bg-[#101A24] p-6 text-center text-xs text-slate-400">
                Memuat Badge &amp; Sertifikat...
              </div>
            }
          >
            <CertificatesView
              compactMobile
              user={user}
              currentStudent={currentLabStudent}
              allStudents={students}
              modulVipChecklist={modulVipChecklist}
              onUpdateStudentPhoto={onUpdateStudentPhoto}
            />
          </Suspense>
        )}

        {/* SUB-VIEW MENU SISWA: 7. CHAT ROOM (TERKONEKSI DENGAN LAB) */}
        {subView === 'student-chat' && user && (
          <Suspense
            fallback={
              <div className="rounded-[24px] bg-white dark:bg-[#101A24] p-6 text-center text-xs text-slate-400">
                Memuat Chat Room Lab...
              </div>
            }
          >
            <ChatRoomView
              compactMobile
              user={user}
              currentStudent={currentLabStudent}
              students={students}
              messages={chatMessages}
              onSendMessage={onSendChatMessage}
              onDeleteMessage={onDeleteChatMessage}
              onClearRoom={onClearChatRoom}
            />
          </Suspense>
        )}

        {/* SUB-VIEW: PENDAFTARAN SISWA BARU */}
        {subView === 'pendaftaran' && (
          <Suspense
            fallback={
              <div className="rounded-[24px] bg-white dark:bg-[#101A24] p-6 text-center text-xs text-slate-400">
                Memuat formulir pendaftaran...
              </div>
            }
          >
            <LoginView
              embedded
              hideMentorMode
              hidePortalTabs
              students={students}
              existingApplicants={applicants}
              existingApplicantEmails={existingApplicantEmails}
              allowNewRegistration={allowNewRegistration}
              registrationLocked={registrationLocked}
              initialRole="student"
              initialPortalMode="applicant"
              onAuthenticated={onAuthenticated}
              onSaveStudentPin={onSaveStudentPin}
              onSubmitApplicant={onSubmitApplicant}
              onBackToPublic={() => openSubView('home')}
            />
          </Suspense>
        )}

        {/* SUB-VIEW: PROFIL & PROGRESS ORANG TUA */}
        {subView === 'profil' && (
          <Suspense
            fallback={
              <div className="rounded-[24px] bg-white dark:bg-[#101A24] p-6 text-center text-xs text-slate-400">
                Memuat progress belajar siswa...
              </div>
            }
          >
            <ParentsPortalView
              embedded
              students={uniqueStudents}
              trackedStudentId={trackedStudentId}
              onSelectTrackedStudent={onSelectTrackedStudent}
              initialViewMode="report"
            />
          </Suspense>
        )}

        {/* SUB-VIEW: DAFTAR SISWA AKTIF */}
        {subView === 'daftar-siswa' && (
          <Suspense
            fallback={
              <div className="rounded-[24px] bg-white dark:bg-[#101A24] p-6 text-center text-xs text-slate-400">
                Memuat daftar siswa...
              </div>
            }
          >
            <ParentsPortalView
              embedded
              students={uniqueStudents}
              trackedStudentId={trackedStudentId}
              onSelectTrackedStudent={onSelectTrackedStudent}
              initialViewMode="list"
            />
          </Suspense>
        )}

        {/* SUB-VIEW: VISI & MISI IDS (DIDALAM MENU, TIDAK DILUAR) */}
        {subView === 'visi-misi' && (
          <section className="space-y-3">
            <div className="rounded-[24px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-5 space-y-2 shadow-sm">
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#C81E1E] dark:text-[#E5B94C]">
                  Visi IDS Lab
                </h2>
              </div>
              <p className="text-xs sm:text-[13px] text-[#1C1C1E] dark:text-slate-200 leading-relaxed">
                {PROGRAM_VISION_MISSION.vision}
              </p>
            </div>

            <div className="rounded-[24px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-5 space-y-3 shadow-sm">
              <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#007AFF] dark:text-[#38BDF8]">
                Misi IDS Lab
              </h2>
              <ul className="space-y-3 text-xs text-[#3A3A3C] dark:text-slate-300 leading-relaxed">
                {PROGRAM_VISION_MISSION.missions.map((mission, idx) => (
                  <li key={mission.title} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#007AFF]/12 dark:bg-[#38BDF8]/15 text-[#007AFF] dark:text-[#38BDF8] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>
                      <strong className="text-[#1C1C1E] dark:text-white block mb-0.5">
                        {mission.title}
                      </strong>
                      {mission.description}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* SUB-VIEW: TIPS BELAJAR & LAB (DIKOSONGKAN SEMENTARA) */}
        {subView === 'tips' && (
          <section className="rounded-[26px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-6 text-center space-y-3 shadow-sm">
            <div className="w-14 h-14 mx-auto rounded-[18px] bg-[#FFD60A]/15 text-[#F59E0B] flex items-center justify-center">
              <Lightbulb className="w-7 h-7" />
            </div>
            <h2 className="text-base font-extrabold text-[#1C1C1E] dark:text-white">
              Tips Belajar &amp; Info Lab
            </h2>
            <p className="text-xs text-[#6E6E73] dark:text-slate-400 leading-relaxed">
              Menu ini dikosongkan sementara dan akan diisi dari web utama setelah seluruh proses review selesai.
            </p>
          </section>
        )}

        {/* SUB-VIEW: FORUM ORTU & OWNER */}
        {subView === 'forum-ortu' && (
          <section className="space-y-3.5">
            <div className="rounded-[24px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-5 space-y-2 shadow-sm">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#10B981]" />
                <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#10B981]">
                  Forum Orang Tua ↔ Owner
                </h2>
              </div>
              <p className="text-xs text-[#3A3A3C] dark:text-slate-300 leading-relaxed">
                Ruang diskusi terbuka bagi orang tua bersama Owner ({ACADEMY_CONTACT.name}). Pesan yang dikirim akan masuk langsung ke Dashboard Owner di web utama.
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const cleaned = forumMessage.trim();
                if (!cleaned || forumSubmitting) return;
                setForumSubmitting(true);
                try {
                  await onSubmitForumOrtuMessage({
                    parentName: forumParentName.trim(),
                    topic: forumTopic,
                    message: cleaned,
                  });
                  setForumMessage('');
                  setForumSentNotice(
                    'Diskusi terkirim dan masuk ke Dashboard Owner di web utama ✓'
                  );
                } finally {
                  setForumSubmitting(false);
                }
              }}
              className="rounded-[24px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-4 sm:p-5 space-y-3.5 shadow-sm"
            >
              {forumSentNotice && (
                <div className="rounded-xl bg-emerald-500/12 border border-emerald-500/30 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {forumSentNotice}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="forum-ortu-name"
                  className="block text-[11px] font-bold text-[#1C1C1E] dark:text-white"
                >
                  Nama Orang Tua / Wali (Opsional)
                </label>
                <input
                  id="forum-ortu-name"
                  type="text"
                  value={forumParentName}
                  onChange={(e) => setForumParentName(e.target.value)}
                  placeholder="Contoh: Ibu Alysa / Bapak Budi"
                  className="w-full h-10 rounded-xl bg-[#F2F2F7] dark:bg-[#0B1118] border border-black/10 dark:border-white/12 px-3.5 text-xs text-[#1C1C1E] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#10B981]"
                />
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-[#1C1C1E] dark:text-white">
                  Pilih Topik Diskusi
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Perkembangan Belajar Anak',
                    'Parenting & Gadget Sehat',
                    'Saran & Masukan IDS Lab',
                    'Karier & Masa Depan IT',
                    'Diskusi Umum Lainnya',
                  ].map((topic) => {
                    const active = forumTopic === topic;
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setForumTopic(topic)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#10B981] text-white'
                            : 'bg-[#F2F2F7] dark:bg-white/[0.07] text-[#3A3A3C] dark:text-slate-300 hover:bg-black/10 dark:hover:bg-white/15'
                        }`}
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="forum-ortu-msg"
                  className="block text-[11px] font-bold text-[#1C1C1E] dark:text-white"
                >
                  Tulis Pertanyaan / Bahan Diskusi{' '}
                  <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <textarea
                  id="forum-ortu-msg"
                  rows={4}
                  required
                  value={forumMessage}
                  onChange={(e) => {
                    setForumMessage(e.target.value);
                    if (forumSentNotice) setForumSentNotice(null);
                  }}
                  placeholder="Contoh: Halo Pak Muslih, saya ingin berdiskusi tentang pendampingan anak menggunakan komputer di rumah..."
                  className="w-full rounded-2xl bg-[#F2F2F7] dark:bg-[#0B1118] border border-black/10 dark:border-white/12 px-3.5 py-2.5 text-xs text-[#1C1C1E] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#10B981]"
                />
              </div>

              <button
                type="submit"
                disabled={forumSubmitting || !forumMessage.trim()}
                className="w-full h-11 rounded-2xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{forumSubmitting ? 'Mengirim...' : 'Kirim Diskusi'}</span>
              </button>
            </form>

            {forumOrtuMessages.length > 0 && (
              <div className="rounded-[24px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-4 space-y-2.5 shadow-sm">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#10B981]">
                  Riwayat Diskusi &amp; Balasan Owner ({forumOrtuMessages.length})
                </p>
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {[...forumOrtuMessages]
                    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
                    .map((msg) => {
                      const isOwner = msg.senderRole === 'mentor';
                      return (
                        <div
                          key={msg.id}
                          className={`rounded-2xl p-3 text-xs space-y-1 ${
                            isOwner
                              ? 'bg-[#C81E1E]/[0.07] dark:bg-[#E5B94C]/12 border border-[#C81E1E]/20 dark:border-[#E5B94C]/25'
                              : 'bg-[#F2F2F7] dark:bg-white/[0.05]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-bold text-[11px] ${
                                isOwner
                                  ? 'text-[#C81E1E] dark:text-[#E5B94C]'
                                  : 'text-[#1C1C1E] dark:text-white'
                              }`}
                            >
                              {msg.senderName}
                            </span>
                            <span className="text-[10px] font-mono text-[#6E6E73] dark:text-slate-400">
                              {new Date(msg.createdAt).toLocaleDateString('id-ID', {
                                day: '2-digit',
                                month: 'short',
                              })}
                            </span>
                          </div>
                          <p className="text-[#3A3A3C] dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                            {msg.text}
                          </p>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </section>
        )}

        {/* SUB-VIEW: OWNER (INFO PUBLIK PROFIL LENGKAP OWNER, TANPA TOMBOL DASHBOARD) */}
        {subView === 'owner' && ownerProfile && (
          <section className="space-y-3.5">
            <article className="rounded-[26px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-5 space-y-5 shadow-sm">
              {/* Foto 3:4 & Identitas Utama */}
              <div className="flex flex-col items-center text-center gap-3.5 pb-4 border-b border-black/[0.06] dark:border-white/[0.08]">
                <div className="w-36 aspect-[3/4] rounded-[20px] overflow-hidden ring-2 ring-[#C48A14]/55 dark:ring-[#E5B94C]/55 bg-[#14171A] shadow-sm">
                  {ownerProfile.photoUrl ? (
                    <img
                      src={ownerProfile.photoUrl}
                      alt={`Foto ${ownerProfile.name}`}
                      className="block w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-2xl text-[#C81E1E] dark:text-[#E5B94C]">
                      {getInitials(ownerProfile.name)}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <span className="inline-block px-3 py-1 rounded-full text-[11px] font-semibold border bg-[#C81E1E]/[0.08] dark:bg-[#E5B94C]/[0.14] text-[#B91C1C] dark:text-[#E5B94C] border-[#C81E1E]/20 dark:border-[#E5B94C]/30">
                    {ownerProfile.role}
                  </span>
                  <h2 className="text-lg font-extrabold tracking-tight text-[#1C1C1E] dark:text-white">
                    {ownerProfile.name}
                  </h2>
                </div>

                <p className="text-xs text-[#3A3A3C] dark:text-slate-300 leading-relaxed">
                  {ownerProfile.summary}
                </p>

                {ownerProfile.parents && (
                  <div className="inline-flex flex-wrap items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-[#E5B94C]/25 text-[11px]">
                    <Heart className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C] shrink-0" />
                    <span className="text-[#6E6E73] dark:text-slate-400">
                      Orang Tua Terkasih:
                    </span>
                    <strong className="text-[#1C1C1E] dark:text-white">
                      {ownerProfile.parents}
                    </strong>
                  </div>
                )}
              </div>

              {/* Riwayat Pendidikan */}
              <div className="p-4 rounded-2xl bg-[#F2F2F7] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] space-y-2.5">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1C1C1E] dark:text-white">
                    Riwayat Pendidikan
                  </h3>
                </div>
                <ol className="space-y-2">
                  {ownerProfile.educationHistory.map((edu, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs text-[#3A3A3C] dark:text-slate-300 leading-relaxed"
                    >
                      <span className="mt-0.5 w-5 h-5 rounded-md bg-white dark:bg-[#0B1118] border border-black/10 dark:border-white/10 text-[10px] font-mono font-bold text-[#B91C1C] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span>{edu}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Riwayat Pekerjaan */}
              <div className="p-4 rounded-2xl bg-[#F2F2F7] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] space-y-2.5">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1C1C1E] dark:text-white">
                    Riwayat Pekerjaan
                  </h3>
                </div>
                <ol className="space-y-2">
                  {ownerProfile.workHistory.map((work, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs text-[#3A3A3C] dark:text-slate-300 leading-relaxed"
                    >
                      <span className="mt-0.5 w-5 h-5 rounded-md bg-white dark:bg-[#0B1118] border border-black/10 dark:border-white/10 text-[10px] font-mono font-bold text-[#0D274A] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span>{work}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Spesifikasi Keahlian */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1C1C1E] dark:text-white">
                    Spesifikasi
                  </h3>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ownerProfile.specializations.map((spec) => (
                    <span
                      key={spec}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F2F2F7] dark:bg-white/[0.05] border border-black/[0.06] dark:border-white/10 text-[11px] font-semibold text-[#1C1C1E] dark:text-slate-200"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C] shrink-0" />
                      <span>{spec}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Kontak Resmi Owner */}
              <div className="rounded-2xl bg-[#F2F2F7] dark:bg-white/[0.05] p-3.5 space-y-1.5 text-xs">
                <p className="font-bold text-[#1C1C1E] dark:text-white">
                  Kontak Resmi Owner
                </p>
                <p className="text-[#3A3A3C] dark:text-slate-300 inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#007AFF] dark:text-[#38BDF8]" />
                  <span>{ACADEMY_CONTACT.email}</span>
                </p>
                <p className="text-[#3A3A3C] dark:text-slate-300 flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-[#34C759]" />
                  <span>WhatsApp: {ACADEMY_CONTACT.phoneDisplay}</span>
                </p>
              </div>
            </article>
          </section>
        )}

        {/* SUB-VIEW: MENTOR (SLOT MENUNGGU PENGISIAN) */}
        {subView === 'mentor' && (
          <section className="rounded-[26px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-6 text-center space-y-3 shadow-sm">
            <div className="w-14 h-14 mx-auto rounded-[18px] bg-[#30B0C7]/15 text-[#30B0C7] flex items-center justify-center">
              <Clock className="w-7 h-7" />
            </div>
            <h2 className="text-base font-extrabold text-[#1C1C1E] dark:text-white">
              Profil Mentor Pendamping
            </h2>
            <p className="text-xs text-[#6E6E73] dark:text-slate-400 leading-relaxed">
              Halaman ini disiapkan dan akan diisi secara resmi setelah mentor tambahan bergabung di IDS Lab.
            </p>
          </section>
        )}

        {/* SUB-VIEW: FASILITAS IDS LAB */}
        {subView === 'fasilitas' && (
          <section className="space-y-3">
            {FACILITY_PHOTO_SLIDES.map((slide) => (
              <article
                key={slide.id}
                className="overflow-hidden rounded-[24px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] shadow-sm"
              >
                <img
                  src={slide.imageUrl}
                  alt={slide.title}
                  loading="lazy"
                  className="w-full h-44 object-cover"
                />
                <div className="p-4 space-y-1">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#007AFF]/10 dark:bg-[#38BDF8]/15 text-[#007AFF] dark:text-[#38BDF8] text-[10px] font-bold">
                    {slide.tag}
                  </span>
                  <h2 className="text-sm font-bold text-[#1C1C1E] dark:text-white leading-snug">
                    {slide.title}
                  </h2>
                  <p className="text-xs text-[#3A3A3C] dark:text-slate-300 leading-relaxed">
                    {slide.caption}
                  </p>
                </div>
              </article>
            ))}

            <div className="rounded-[24px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-4 space-y-2.5 shadow-sm">
              <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#007AFF] dark:text-[#38BDF8]">
                Ringkasan Fasilitas Lab
              </h2>
              {LAB_FACILITIES.map((fac) => (
                <div
                  key={fac.id}
                  className="rounded-2xl bg-[#F2F2F7] dark:bg-white/[0.05] p-3 space-y-1"
                >
                  <p className="text-xs font-bold text-[#1C1C1E] dark:text-white">
                    {fac.title}
                  </p>
                  <p className="text-[11px] text-[#3A3A3C] dark:text-slate-300 leading-relaxed">
                    {fac.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SUB-VIEW: JADWAL SESI LAB */}
        {subView === 'jadwal' && (
          <section className="space-y-3">
            <div className="rounded-[24px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-4 space-y-1 shadow-sm">
              <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#6366F1] dark:text-[#818CF8]">
                Waktu Belajar Resmi
              </p>
              <h2 className="text-sm font-extrabold text-[#1C1C1E] dark:text-white">
                {ACADEMY_CONTACT.scheduleSummary}
              </h2>
              <p className="text-xs text-[#6E6E73] dark:text-slate-400">
                Maksimal {MAX_LAB_PC} peserta per sesi lab tatap muka.
              </p>
            </div>

            <div className="rounded-[24px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-4 divide-y divide-black/[0.06] dark:divide-white/[0.08] shadow-sm">
              {SUNDAY_SCHEDULE.map((slot) => {
                const batchStudents = uniqueStudents.filter((s) =>
                  slot.batches.includes(s.batch)
                );
                return (
                  <div
                    key={slot.id}
                    className="py-3 first:pt-1 last:pb-1 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-extrabold text-[#1C1C1E] dark:text-white">
                        {slot.batchLabel}
                      </p>
                      <span className="px-2.5 py-1 rounded-full bg-[#6366F1]/12 dark:bg-[#818CF8]/15 text-[#4F46E5] dark:text-[#A5B4FC] font-mono text-[11px] font-bold whitespace-nowrap shrink-0">
                        {slot.time}
                      </span>
                    </div>

                    {batchStudents.length > 0 ? (
                      <ol className="flex flex-wrap gap-1.5">
                        {batchStudents.map((stu, idx) => (
                          <li
                            key={stu.id}
                            className="px-2.5 py-1 rounded-lg bg-[#F2F2F7] dark:bg-white/[0.06] text-[11px] font-medium text-[#1C1C1E] dark:text-slate-200"
                          >
                            {idx + 1}. {stu.name}
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="text-[11px] text-[#6E6E73] dark:text-slate-400">
                        Belum ada siswa di batch ini
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* SUB-VIEW: NEWS */}
        {subView === 'news' && (
          <section className="space-y-3">
            {newsItems.map((n) => (
              <article
                key={n.id}
                className="rounded-[22px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-4 space-y-1.5 shadow-sm"
              >
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#007AFF]/10 dark:bg-[#38BDF8]/15 text-[#007AFF] dark:text-[#38BDF8] text-[10px] font-bold font-mono">
                  {n.tag}
                </span>
                <h2 className="text-sm font-bold text-[#1C1C1E] dark:text-white">
                  {n.title}
                </h2>
                <p className="text-xs text-[#3A3A3C] dark:text-slate-300 leading-relaxed">
                  {n.body}
                </p>
              </article>
            ))}

            <div className="rounded-[22px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-4 space-y-2.5 shadow-sm">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#007AFF] dark:text-[#38BDF8]" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#1C1C1E] dark:text-white">
                  Jadwal Sesi Lab
                </h2>
              </div>
              <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                {SUNDAY_SCHEDULE.map((slot) => (
                  <div
                    key={slot.id}
                    className="py-2 flex items-start justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#1C1C1E] dark:text-white">
                        {slot.batchLabel}
                      </p>
                      <p className="text-[11px] text-[#6E6E73] dark:text-slate-400">
                        {slot.activeTopic}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#007AFF] dark:text-[#38BDF8] whitespace-nowrap">
                      {slot.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SUB-VIEW: INFO IDS */}
        {subView === 'info' && (
          <section className="space-y-3">
            <div className="rounded-[24px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-4 space-y-2 shadow-sm">
              <h2 className="text-sm font-extrabold text-[#1C1C1E] dark:text-white">
                Tentang {BRAND_INFO.fullName}
              </h2>
              <p className="text-xs text-[#3A3A3C] dark:text-slate-300 leading-relaxed">
                {PROGRAM_VISION_MISSION.vision}
              </p>
              <p className="text-[11px] font-semibold text-[#007AFF] dark:text-[#38BDF8]">
                {TOTAL_LEVEL_COUNT} Level (Level 0–{MAX_LEVEL}) · {TOTAL_MEETINGS_COUNT} Pertemuan · {MAX_LAB_PC} PC + CCTV
              </p>
            </div>

            <div className="rounded-[24px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-4 space-y-3 shadow-sm">
              <h2 className="text-sm font-extrabold text-[#1C1C1E] dark:text-white">
                Biaya Bulanan &amp; Kuota ({quotaStats.used}/{quotaStats.max})
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-[#F2F2F7] dark:bg-white/[0.05] p-3 space-y-1">
                  <p className="text-[11px] font-bold">Biaya Bulanan Online</p>
                  <p className="text-base font-extrabold font-mono text-[#007AFF] dark:text-[#38BDF8]">
                    Rp 50.000
                  </p>
                  <p className="text-[10px] text-[#6E6E73] dark:text-slate-400">
                    Belajar mandiri dengan sistem IDS di perangkat sendiri
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F2F2F7] dark:bg-white/[0.05] p-3 space-y-1">
                  <p className="text-[11px] font-bold">Biaya Bulanan Offline</p>
                  <p className="text-base font-extrabold font-mono text-[#34C759]">
                    Rp 100.000
                  </p>
                  <p className="text-[10px] text-[#6E6E73] dark:text-slate-400">
                    Tatap muka &amp; bimbingan mentor di IDS Lab
                  </p>
                </div>
              </div>
              <a
                href={`${ACADEMY_CONTACT.whatsappUrl}?text=${encodeURIComponent(
                  'Halo Pak Muslih, saya ingin bertanya informasi IDS Lab.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 rounded-2xl bg-[#34C759] hover:bg-[#28B34B] text-white text-xs font-bold flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat WhatsApp ({ACADEMY_CONTACT.phoneDisplay})</span>
              </a>
            </div>
          </section>
        )}
      </main>

      {/* INSTALL PWA GUIDE */}
      {installHelpOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-[26px] bg-white dark:bg-[#101A24] border border-black/10 dark:border-white/15 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold">
                Install IDS Public di HP
              </h2>
              <button
                type="button"
                onClick={() => setInstallHelpOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#3A3A3C] dark:text-slate-300 leading-relaxed">
              Di Chrome Android: ketuk menu <strong>⋮</strong> →{' '}
              <strong>Install app / Tambahkan ke Layar Utama</strong>. Di iPhone
              Safari: ketuk tombol <strong>Bagikan</strong> →{' '}
              <strong>Tambah ke Layar Utama</strong>.
            </p>
            <button
              type="button"
              onClick={() => setInstallHelpOpen(false)}
              className="w-full h-10 rounded-2xl bg-[#007AFF] text-white text-xs font-bold cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
