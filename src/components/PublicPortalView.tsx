import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookMarked,
  BookOpen,
  Bookmark,
  Building2,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  Gamepad2,
  Info,
  Languages,
  Lightbulb,
  LogIn,
  LogOut,
  Mail,
  MessageCircle,
  MessageSquare,
  Radio,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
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
  NewStudentInput,
  StudentRecord,
  ThemeMode,
} from '../types/lms';
import { ThemeToggle } from './ThemeToggle';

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
  applicantsCount: number;
  existingApplicantEmails: string[];
  trackedStudentId: string | null;
  user: AuthUser | null;
  currentLabStudent: StudentRecord | null;
  chatMessages: ChatRoomMessage[];
  theme: ThemeMode;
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
  onRecordGameResult: (levelCompleted: number, isCorrect: boolean) => void;
  onUpdateStudentPhoto: (
    studentId: string,
    photoDataUrl: string | undefined
  ) => void;
  onSendChatMessage: (roomId: string, text: string) => void;
  onDeleteChatMessage: (messageId: string) => void;
  onClearChatRoom: (roomId: string) => void;
  onGoToLabRoot: () => void;
}

const WEEKLY_CHARACTER_TRAITS = [
  'Siswi yang cakap, cepat mengerti, murah senyum dan tepat waktu.',
  'Tekun berlatih, teliti mengerjakan tugas, dan aktif membantu teman di lab.',
  'Disiplin waktu, antusias belajar teknologi baru, dan konsisten dalam praktik.',
  'Kreatif, ramah dalam bekerja sama, dan selalu menyelesaikan misi tepat waktu.',
];

// Anchor epoch so index 0 maps to current week (2026-12-14) and rotates every 7 days
const WEEKLY_ROTATION_ANCHOR_MS = Date.UTC(2026, 11, 14, 0, 0, 0);
const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function getCurrentRotationWeekIndex(): number {
  const diff = Math.max(0, Date.now() - WEEKLY_ROTATION_ANCHOR_MS);
  return Math.floor(diff / ONE_WEEK_MS);
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function formatDisplayStudentName(rawName: string): string {
  const upper = rawName.trim().toUpperCase();
  if (upper.startsWith('ALLYSHYA')) {
    return 'Alysa';
  }
  return rawName
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export const PublicPortalView: React.FC<PublicPortalViewProps> = ({
  students,
  applicantsCount,
  existingApplicantEmails,
  trackedStudentId,
  user,
  currentLabStudent,
  chatMessages,
  theme,
  allowNewRegistration,
  registrationLocked,
  onToggleTheme,
  onSelectTrackedStudent,
  onAuthenticated,
  onLogout,
  onSaveStudentPin,
  onSubmitApplicant,
  onRecordGameResult,
  onUpdateStudentPhoto,
  onSendChatMessage,
  onDeleteChatMessage,
  onClearChatRoom,
  onGoToLabRoot,
}) => {
  const [subView, setSubView] = useState<PublicSubView>('home');
  const [newsSlideIdx, setNewsSlideIdx] = useState(0);
  const [isNewsPaused, setIsNewsPaused] = useState(false);
  const [newsTouchX, setNewsTouchX] = useState<number | null>(null);
  const [forumTopic, setForumTopic] = useState<string>('Perkembangan Belajar Anak');
  const [forumMessage, setForumMessage] = useState<string>('');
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

  const weeklySpotlight = useMemo(() => {
    const weekIdx = getCurrentRotationWeekIndex();
    if (uniqueStudents.length === 0) {
      return {
        name: 'Alysa',
        description: WEEKLY_CHARACTER_TRAITS[0],
        photoDataUrl: undefined as string | undefined,
      };
    }

    const ordered = [...uniqueStudents].sort((a, b) => {
      const aIsAlysa = a.name.toUpperCase().includes('ALLYSHYA') ? 0 : 1;
      const bIsAlysa = b.name.toUpperCase().includes('ALLYSHYA') ? 0 : 1;
      if (aIsAlysa !== bIsAlysa) return aIsAlysa - bIsAlysa;
      return a.studentCode.localeCompare(b.studentCode);
    });

    const picked = ordered[weekIdx % ordered.length];
    return {
      name: formatDisplayStudentName(picked.name),
      description:
        WEEKLY_CHARACTER_TRAITS[weekIdx % WEEKLY_CHARACTER_TRAITS.length],
      photoDataUrl: picked.photoDataUrl,
    };
  }, [uniqueStudents]);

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
          : `Tersisa ${quotaStats.remaining} kursi siswa baru (Online Rp 50.000/bln · Offline Rp 100.000/bln)`,
      },
      {
        id: 'news-schedule',
        tag: 'JADWAL LAB',
        title: `Sesi Praktik Lab · ${ACADEMY_CONTACT.scheduleSummary}`,
        body: `${SUNDAY_SCHEDULE.length} sesi aktif Batch 1–9 di IDS Lab dengan ${MAX_LAB_PC} unit komputer dan pengawasan CCTV.`,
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
      icon: LogIn,
      gradient: 'from-[#34C759] to-[#1E9E42]',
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
      icon: UserPlus,
      gradient: 'from-[#2B82FF] to-[#155AD0]',
      onClick: () => openSubView('pendaftaran'),
    },
    {
      id: 'profil',
      label: 'Profil',
      icon: UserCheck,
      gradient: 'from-[#9A5BFF] to-[#6B32D6]',
      onClick: () => openSubView('profil'),
    },
    {
      id: 'owner',
      label: 'Owner',
      icon: ShieldCheck,
      gradient: 'from-[#F5A623] to-[#C87D0A]',
      onClick: () => openSubView('owner'),
    },
    {
      id: 'mentor',
      label: 'Mentor',
      icon: Users,
      gradient: 'from-[#29B6C8] to-[#178191]',
      onClick: () => openSubView('mentor'),
    },
    {
      id: 'daftar-siswa',
      label: 'Daftar Siswa',
      badge: uniqueStudents.length > 0 ? String(uniqueStudents.length) : undefined,
      icon: Users,
      gradient: 'from-[#28B7E8] to-[#0D84B8]',
      onClick: () => openSubView('daftar-siswa'),
    },
    {
      id: 'info',
      label: 'Info',
      icon: Info,
      gradient: 'from-[#FF375F] to-[#D11D42]',
      onClick: () => openSubView('info'),
    },
    {
      id: 'visi-misi',
      label: 'Visi & Misi',
      icon: Compass,
      gradient: 'from-[#C81E1E] to-[#E5A93B]',
      onClick: () => openSubView('visi-misi'),
    },
    {
      id: 'tips',
      label: 'Tips',
      icon: Lightbulb,
      gradient: 'from-[#FFD60A] to-[#F59E0B]',
      onClick: () => openSubView('tips'),
    },
    {
      id: 'forum-ortu',
      label: 'Forum Ortu',
      icon: MessageSquare,
      gradient: 'from-[#10B981] to-[#047857]',
      onClick: () => openSubView('forum-ortu'),
    },
    {
      id: 'fasilitas',
      label: 'Fasilitas',
      icon: Building2,
      gradient: 'from-[#3B82F6] to-[#1D4ED8]',
      onClick: () => openSubView('fasilitas'),
    },
    {
      id: 'jadwal',
      label: 'Jadwal',
      icon: CalendarClock,
      gradient: 'from-[#6366F1] to-[#4338CA]',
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
      icon: Gamepad2,
      gradient: 'from-[#8B5CF6] to-[#6D28D9]',
    },
    {
      id: 'student-buku',
      label: 'Buku',
      icon: BookOpen,
      gradient: 'from-[#F59E0B] to-[#D97706]',
    },
    {
      id: 'student-english',
      label: 'English',
      icon: Languages,
      gradient: 'from-[#10B981] to-[#059669]',
    },
    {
      id: 'student-library',
      label: 'Digital Library',
      icon: BookMarked,
      gradient: 'from-[#3B82F6] to-[#1D4ED8]',
    },
    {
      id: 'student-jadwal',
      label: 'Jadwal',
      icon: CalendarClock,
      gradient: 'from-[#6366F1] to-[#4338CA]',
    },
    {
      id: 'student-certificates',
      label: 'Badge & Sertifikat',
      badge: currentLabStudent ? `L${currentLabStudent.level}` : undefined,
      icon: Award,
      gradient: 'from-[#E5B94C] to-[#B45309]',
    },
    {
      id: 'student-chat',
      label: 'Chat Room',
      badge: chatMessages.length > 0 ? String(chatMessages.length) : undefined,
      icon: MessageSquare,
      gradient: 'from-[#06B6D4] to-[#0284C7]',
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
          <div
            className={`${
              isStudentToolSubView ? 'max-w-5xl' : 'max-w-md'
            } mx-auto px-4 h-14 flex items-center justify-between gap-2`}
          >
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
        className={`${
          isStudentToolSubView ? 'max-w-5xl' : 'max-w-[430px]'
        } mx-auto px-3.5 ${
          subView === 'home'
            ? 'pt-2.5 pb-4 flex flex-col gap-2.5'
            : 'pt-4 space-y-3.5'
        }`}
      >
        {subView === 'home' && (
          <>
            {/* 1. NAMA DAN LOGO IDS + SMALL FLOATING CONTROLS */}
            <header className="relative flex flex-col items-center text-center pt-0.5 shrink-0">
              <div className="absolute right-0 top-0 flex items-center gap-0.5">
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

              <div className="flex items-center gap-2 pr-14 sm:pr-0">
                <img
                  src={
                    theme === 'dark'
                      ? '/ids-symbol-dark.png'
                      : '/ids-symbol-light.png'
                  }
                  alt="Logo IDS Lab"
                  className="h-5 w-auto object-contain shrink-0"
                />
                <span className="text-sm font-extrabold tracking-tight text-[#1C1C1E] dark:text-white">
                  {BRAND_INFO.fullName}
                </span>
              </div>
              <p className="text-[10px] text-[#6E6E73] dark:text-slate-400">
                {BRAND_INFO.tagline}
              </p>
            </header>

            {/* 2. AREA PROFIL SISWA FULL-BLEED PHOTO CARD (NAMA & URAIAN DI DALAM FOTO) */}
            <section
              aria-label="Profil Siswa Minggu Ini"
              className="relative overflow-hidden rounded-[24px] border border-black/[0.08] dark:border-white/[0.16] shadow-[0_14px_34px_rgba(0,0,0,0.14)] dark:shadow-[0_18px_42px_rgba(0,0,0,0.58)] h-[260px] sm:h-[280px] flex flex-col justify-end shrink-0 bg-[#0D1622]"
            >
              {weeklySpotlight.photoDataUrl ? (
                <img
                  src={weeklySpotlight.photoDataUrl}
                  alt={weeklySpotlight.name}
                  className="absolute inset-0 w-full h-full object-cover object-[50%_46%]"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#007AFF] to-[#5856D6] flex items-center justify-center text-5xl font-extrabold text-white/90">
                  {getInitials(weeklySpotlight.name)}
                </div>
              )}

              {/* Gradient scrim halus di area bawah saja agar wajah di atas tetap cerah & jelas */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-black/92 via-black/58 to-transparent"
              />

              {/* Badge kecil di pojok kiri atas foto */}
              <span className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-white/95 text-[8.5px] font-bold uppercase tracking-wider">
                <Sparkles className="w-2.5 h-2.5 text-[#38BDF8]" />
                <span>Profil Siswa Minggu Ini</span>
              </span>

              {/* Nama & Uraian di dalam foto bagian paling bawah */}
              <div className="relative z-10 px-4 pb-3 pt-6 text-left space-y-0.5">
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-tight drop-shadow-sm">
                  {weeklySpotlight.name}
                </h1>
                <p className="text-[11px] sm:text-xs leading-snug text-white/92 drop-shadow-sm max-w-[330px]">
                  {weeklySpotlight.description}
                </p>
              </div>
            </section>

            {/* 3. KOTAK NEWS: 2 SLIDE BERITA (GESER / AUTO-SLIDE) */}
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

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Berita sebelumnya"
                    onClick={() => setNewsSlideIdx((prev) => (prev + 1) % 2)}
                    className="w-5 h-5 rounded-full bg-slate-100 dark:bg-white/[0.08] hover:bg-slate-200 dark:hover:bg-white/[0.16] flex items-center justify-center text-slate-600 dark:text-slate-200 cursor-pointer"
                  >
                    <ChevronLeft className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openSubView('news')}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.08] border border-slate-200/70 dark:border-white/[0.10] text-[9px] font-mono font-bold tracking-wider text-slate-600 dark:text-slate-200 cursor-pointer"
                  >
                    <span>{activeNewsSlide.tag}</span>
                    <ChevronRight className="w-2.5 h-2.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Berita berikutnya"
                    onClick={() => setNewsSlideIdx((prev) => (prev + 1) % 2)}
                    className="w-5 h-5 rounded-full bg-slate-100 dark:bg-white/[0.08] hover:bg-slate-200 dark:hover:bg-white/[0.16] flex items-center justify-center text-slate-600 dark:text-slate-200 cursor-pointer"
                  >
                    <ChevronRight className="w-3 h-3" />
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

            {/* 4. GRID 12 ICON MENU DENGAN BORDER SEPERTI ATAS */}
            <section
              aria-label="Menu Utama"
              className="rounded-[24px] bg-white/90 dark:bg-[#101A24]/75 backdrop-blur-xl border border-black/[0.07] dark:border-white/[0.14] shadow-[0_14px_34px_rgba(0,0,0,0.08)] dark:shadow-[0_18px_42px_rgba(0,0,0,0.45)] px-3 py-2.5 shrink-0"
            >
              <div className="grid grid-cols-3 gap-x-2 gap-y-2">
                {appMenuIcons.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={item.reserved}
                      onClick={item.onClick}
                      className={`group flex flex-col items-center gap-1 focus:outline-none ${
                        item.reserved
                          ? 'opacity-65 cursor-default'
                          : 'cursor-pointer active:scale-92 transition-transform'
                      }`}
                    >
                      <div className="relative">
                        <div
                          className={`w-[48px] h-[48px] sm:w-[54px] sm:h-[54px] rounded-[14px] bg-gradient-to-br ${
                            item.gradient
                          } flex items-center justify-center ${
                            item.reserved
                              ? 'text-slate-500 dark:text-slate-400 border border-black/10 dark:border-white/15 bg-white/50 dark:bg-white/[0.04]'
                              : 'text-white border border-white/25 shadow-[0_6px_14px_rgba(0,0,0,0.22)] dark:shadow-[0_8px_18px_rgba(0,0,0,0.5)]'
                          }`}
                        >
                          <Icon className="w-5 h-5 sm:w-6 sm:h-6 stroke-[1.9]" />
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
                        className={`text-[10.5px] font-semibold leading-tight text-center max-w-[92px] ${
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
            </section>
          </>
        )}

        {/* SUB-VIEW: LOG IN SISWA AKTIF */}
        {subView === 'login-siswa' && (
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
                    Batch {currentLabStudent?.batch ?? user.batch} · Level{' '}
                    {currentLabStudent?.level ?? 0}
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
                      onClick={() => openSubView(item.id)}
                      className="group flex flex-col items-center text-center focus:outline-none cursor-pointer"
                    >
                      <div className="relative">
                        <div
                          className={`w-[58px] h-[58px] rounded-[17px] bg-gradient-to-br ${item.gradient} shadow-[0_8px_20px_-6px_rgba(0,0,0,0.42)] flex items-center justify-center transition-transform duration-150 group-active:scale-90 group-hover:scale-105`}
                        >
                          <Icon className="w-7 h-7 text-white" />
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
            <div className="rounded-[24px] bg-white/95 dark:bg-[#131314] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-6 shadow-sm">
              <LogicGameView
                user={user}
                currentStudent={currentLabStudent}
                onRecordGameResult={onRecordGameResult}
              />
            </div>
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
            <div className="rounded-[24px] bg-white/95 dark:bg-[#131314] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-6 shadow-sm">
              <DigitalLibraryView
                activeLevel={currentLabStudent?.level ?? 0}
                allowAllLevels={
                  user.role === 'mentor' ||
                  user.batch === 'test' ||
                  user.batch === 10 ||
                  Boolean(user.canUseMentorTools) ||
                  Boolean(currentLabStudent?.graduated)
                }
                canManageBooks={false}
                initialTab="smp"
                lockBookTabsOnly
              />
            </div>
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
            <div className="rounded-[24px] bg-white/95 dark:bg-[#131314] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-6 shadow-sm">
              <EnglishView />
            </div>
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
            <div className="rounded-[24px] bg-white/95 dark:bg-[#131314] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-6 shadow-sm">
              <DigitalLibraryView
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
              />
            </div>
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
            <div className="rounded-[24px] bg-white/95 dark:bg-[#131314] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-6 shadow-sm">
              <ScheduleView
                activeBatch={user.batch === 'test' ? 1 : user.batch}
                userRole={user.role}
                students={students}
                onInspectBatchStudents={() => openSubView('student-jadwal')}
              />
            </div>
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
            <div className="rounded-[24px] bg-white/95 dark:bg-[#131314] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-6 shadow-sm">
              <CertificatesView
                user={user}
                currentStudent={currentLabStudent}
                allStudents={students}
                onUpdateStudentPhoto={onUpdateStudentPhoto}
              />
            </div>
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
            <div className="rounded-[24px] bg-white/95 dark:bg-[#131314] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-6 shadow-sm">
              <ChatRoomView
                user={user}
                currentStudent={currentLabStudent}
                students={students}
                messages={chatMessages}
                onSendMessage={onSendChatMessage}
                onDeleteMessage={onDeleteChatMessage}
                onClearRoom={onClearChatRoom}
              />
            </div>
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

        {/* SUB-VIEW: TIPS BELAJAR & LAB */}
        {subView === 'tips' && (
          <section className="space-y-3">
            {[
              {
                title: '1. Kuasai Ketik 10 Jari Tanpa Melihat Keyboard',
                body: 'Biasakan jari telunjuk kiri di huruf F dan telunjuk kanan di huruf J sebelum mengetik. Konsistensi 5–10 menit tiap sesi jauh lebih efektif daripada mengetik cepat tapi salah posisi jari.',
              },
              {
                title: '2. Target Nilai Lulus Minimal 90 per Level',
                body: 'Pastikan setiap tugas praktik dikerjakan berurutan dan diselesaikan tuntas sebelum meminta verifikasi mentor agar seluruh sertifikat level terbuka tepat waktu.',
              },
              {
                title: '3. Jaga Kerahasiaan Email & PIN 6 Digit',
                body: 'Gunakan email pribadi yang aktif dan hafalkan PIN 6 angka Anda. Jangan bagikan PIN ke teman agar progres latihan dan skor tetap aman.',
              },
              {
                title: '4. Manfaatkan Game Lab & Digital Library',
                body: 'Latih logika analisis lewat Game Lab 100 level dan pelajari bank rumus serta istilah informatika di Digital Library untuk persiapan dunia kerja.',
              },
            ].map((tip) => (
              <article
                key={tip.title}
                className="rounded-[22px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-4 space-y-1.5 shadow-sm"
              >
                <h2 className="text-xs sm:text-sm font-extrabold text-[#1C1C1E] dark:text-white">
                  {tip.title}
                </h2>
                <p className="text-xs text-[#3A3A3C] dark:text-slate-300 leading-relaxed">
                  {tip.body}
                </p>
              </article>
            ))}
          </section>
        )}

        {/* SUB-VIEW: FORUM ORTU & OWNER */}
        {subView === 'forum-ortu' && (
          <section className="space-y-3">
            <div className="rounded-[24px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-5 space-y-2 shadow-sm">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#10B981]" />
                <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#10B981]">
                  Forum Orang Tua ↔ Owner
                </h2>
              </div>
              <p className="text-xs text-[#3A3A3C] dark:text-slate-300 leading-relaxed">
                Ruang diskusi terbuka bagi orang tua bersama Owner ({ACADEMY_CONTACT.name}) mengenai perkembangan anak, literasi digital keluarga, penggunaan gadget/AI sehat, saran untuk IDS Lab, maupun hal umum lainnya.
              </p>
            </div>

            <div className="rounded-[24px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-4 sm:p-5 space-y-3.5 shadow-sm">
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
                  Tulis Pertanyaan / Bahan Diskusi
                </label>
                <textarea
                  id="forum-ortu-msg"
                  rows={4}
                  value={forumMessage}
                  onChange={(e) => setForumMessage(e.target.value)}
                  placeholder="Contoh: Halo Pak Muslih, saya ingin berdiskusi tentang pendampingan anak menggunakan komputer di rumah..."
                  className="w-full rounded-2xl bg-[#F2F2F7] dark:bg-[#0B1118] border border-black/10 dark:border-white/12 px-3.5 py-2.5 text-xs text-[#1C1C1E] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#10B981]"
                />
              </div>

              <a
                href={`${ACADEMY_CONTACT.whatsappUrl}?text=${encodeURIComponent(
                  `[Forum Ortu · ${forumTopic}]\nHalo Pak Muslih, ${
                    forumMessage.trim() ||
                    'saya ingin berdiskusi terkait topik tersebut.'
                  }`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 rounded-2xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm"
              >
                <Send className="w-4 h-4" />
                <span>Kirim Diskusi ke Owner (WhatsApp)</span>
              </a>
            </div>
          </section>
        )}

        {/* SUB-VIEW: OWNER */}
        {subView === 'owner' && ownerProfile && (
          <section className="rounded-[26px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-5 space-y-4 shadow-sm">
            <div className="flex items-center gap-3.5">
              <img
                src={ownerProfile.photoUrl}
                alt={ownerProfile.name}
                className="w-16 h-16 rounded-[18px] object-cover border border-black/10 dark:border-white/15 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#FF9F0A]">
                  Founder &amp; Owner
                </p>
                <h2 className="text-base font-extrabold text-[#1C1C1E] dark:text-white">
                  {ownerProfile.name}
                </h2>
                <p className="text-xs text-[#6E6E73] dark:text-slate-400">
                  {ownerProfile.role}
                </p>
              </div>
            </div>

            <p className="text-xs text-[#3A3A3C] dark:text-slate-300 leading-relaxed">
              {ownerProfile.summary}
            </p>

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

            <button
              type="button"
              onClick={onGoToLabRoot}
              className="w-full h-11 rounded-2xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-bold cursor-pointer"
            >
              Masuk Dashboard Owner / Lab (/)
            </button>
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
              {SUNDAY_SCHEDULE.map((slot) => (
                <div
                  key={slot.id}
                  className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <p className="font-extrabold text-[#1C1C1E] dark:text-white">
                      {slot.batchLabel}
                    </p>
                    <p className="text-[11px] text-[#3A3A3C] dark:text-slate-300">
                      {slot.activeTopic}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#6366F1]/12 dark:bg-[#818CF8]/15 text-[#4F46E5] dark:text-[#A5B4FC] font-mono text-[11px] font-bold whitespace-nowrap">
                    {slot.time}
                  </span>
                </div>
              ))}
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
