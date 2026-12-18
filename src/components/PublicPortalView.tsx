import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  LogIn,
  Mail,
  MessageCircle,
  Newspaper,
  Plus,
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

type PublicSubView =
  | 'home'
  | 'login-siswa'
  | 'pendaftaran'
  | 'profil'
  | 'owner'
  | 'mentor'
  | 'daftar-siswa'
  | 'info'
  | 'news';

interface PublicPortalViewProps {
  students: StudentRecord[];
  applicantsCount: number;
  existingApplicantEmails: string[];
  trackedStudentId: string | null;
  user: AuthUser | null;
  theme: ThemeMode;
  allowNewRegistration: boolean;
  registrationLocked: boolean;
  onToggleTheme: () => void;
  onSelectTrackedStudent: (studentId: string) => void;
  onAuthenticated: (user: AuthUser) => void;
  onSaveStudentPin: (studentId: string, pin: string) => Promise<void> | void;
  onSubmitApplicant: (
    input: NewStudentInput
  ) => Promise<ApplicantRecord> | ApplicantRecord;
  onGoToLabRoot: () => void;
}

const WEEKLY_CHARACTER_TRAITS = [
  'Siswi yang cakap, cepat mengerti, murah senyum dan tepat waktu.',
  'Tekun berlatih, teliti mengerjakan tugas, dan aktif membantu teman di lab.',
  'Disiplin waktu, antusias belajar teknologi baru, dan konsisten dalam praktik.',
  'Kreatif, ramah dalam bekerja sama, dan selalu menyelesaikan misi tepat waktu.',
];

// Anchor epoch so index 0 maps to the current week (2026-12-14 Monday) and advances every 7 days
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
  theme,
  allowNewRegistration,
  registrationLocked,
  onToggleTheme,
  onSelectTrackedStudent,
  onAuthenticated,
  onSaveStudentPin,
  onSubmitApplicant,
  onGoToLabRoot,
}) => {
  const [subView, setSubView] = useState<PublicSubView>('home');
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

  const uniqueStudents = useMemo(() => {
    const seen = new Map<string, StudentRecord>();
    for (const s of students) {
      const key = s.email.trim().toLowerCase() || s.id;
      if (!seen.has(key)) seen.set(key, s);
    }
    return Array.from(seen.values());
  }, [students]);

  // Weekly automatic student spotlight (changes once every 7 days)
  const weeklySpotlight = useMemo(() => {
    const weekIdx = getCurrentRotationWeekIndex();
    if (uniqueStudents.length === 0) {
      return {
        name: 'Alysa',
        description: WEEKLY_CHARACTER_TRAITS[0],
        photoDataUrl: undefined as string | undefined,
      };
    }

    // Prioritize Allyshya ("Alysa") as week 0, then rotate weekly through active students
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
          ? `Kuota Terbatas! ${quotaStats.max} kuota ${quotaStats.max} dari terisi (Antrian)`
          : `Kuota Terbatas! ${quotaStats.used} kuota ${quotaStats.max} dari terisi`,
        body: quotaStats.isFull
          ? 'Kuota gelombang saat ini sudah penuh. Pendaftar baru otomatis masuk daftar antrian.'
          : `Tersisa ${quotaStats.remaining} kursi siswa baru (Online Rp 50.000/bln · Offline Rp 100.000/bln).`,
      },
      {
        id: 'news-schedule',
        tag: 'JADWAL LAB',
        title: `Sesi Praktik Lab (${ACADEMY_CONTACT.scheduleSummary})`,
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

  // 9 iOS-style App Icons (7 active menus + 2 reserved ready slots = 9 total)
  const appMenuIcons: {
    id: string;
    label: string;
    sublabel?: string;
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
      gradient: 'from-[#34C759] to-[#248A3D]',
      onClick: () =>
        user && user.role === 'student'
          ? onGoToLabRoot()
          : openSubView('login-siswa'),
    },
    {
      id: 'pendaftaran',
      label: 'Pendaftaran',
      badge: quotaStats.isFull
        ? 'ANTRIAN'
        : `SISA ${quotaStats.remaining}`,
      icon: UserPlus,
      gradient: 'from-[#007AFF] to-[#0051B3]',
      onClick: () => openSubView('pendaftaran'),
    },
    {
      id: 'profil',
      label: 'Profil',
      icon: UserCheck,
      gradient: 'from-[#5856D6] to-[#3634A3]',
      onClick: () => openSubView('profil'),
    },
    {
      id: 'owner',
      label: 'Owner',
      icon: ShieldCheck,
      gradient: 'from-[#FF9F0A] to-[#CC7A00]',
      onClick: () => openSubView('owner'),
    },
    {
      id: 'mentor',
      label: 'Mentor',
      sublabel: 'Segera',
      icon: Users,
      gradient: 'from-[#30B0C7] to-[#1D7F91]',
      onClick: () => openSubView('mentor'),
    },
    {
      id: 'daftar-siswa',
      label: 'Daftar Siswa',
      badge: uniqueStudents.length > 0 ? String(uniqueStudents.length) : undefined,
      icon: Users,
      gradient: 'from-[#32ADE6] to-[#0071A4]',
      onClick: () => openSubView('daftar-siswa'),
    },
    {
      id: 'info',
      label: 'Info',
      icon: Info,
      gradient: 'from-[#FF375F] to-[#C81E1E]',
      onClick: () => openSubView('info'),
    },
    {
      id: 'slot-8',
      label: 'Segera Hadir',
      icon: Plus,
      gradient: 'from-slate-500/40 to-slate-600/40',
      reserved: true,
    },
    {
      id: 'slot-9',
      label: 'Segera Hadir',
      icon: Sparkles,
      gradient: 'from-slate-500/40 to-slate-600/40',
      reserved: true,
    },
  ];

  const subViewTitles: Record<Exclude<PublicSubView, 'home'>, string> = {
    'login-siswa': 'Log In Siswa Aktif',
    pendaftaran: 'Pendaftaran Siswa Baru',
    profil: 'Profil & Progress Siswa',
    owner: 'Profil Owner IDS Lab',
    mentor: 'Tim Mentor IDS Lab',
    'daftar-siswa': 'Daftar Siswa Aktif',
    info: 'Informasi IDS Lab',
    news: 'Berita & Info Update',
  };

  return (
    <div className="min-h-screen bg-[#F2F2F7] dark:bg-[#000000] text-[#1C1C1E] dark:text-[#F5F5F7] pb-10">
      {/* iOS GLASS TOP BAR */}
      <header className="sticky top-0 z-40 border-b border-black/[0.08] dark:border-white/[0.10] bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-xl">
        <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between gap-2">
          {subView !== 'home' ? (
            <button
              type="button"
              onClick={() => openSubView('home')}
              className="inline-flex items-center gap-0.5 text-sm font-semibold text-[#007AFF] dark:text-[#0A84FF] hover:opacity-80 cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-5 h-5 -ml-1.5" />
              <span>Beranda</span>
            </button>
          ) : (
            <div className="w-16 shrink-0" />
          )}

          <div className="flex items-center justify-center gap-2 min-w-0">
            <img
              src={
                theme === 'dark'
                  ? '/ids-symbol-dark.png'
                  : '/ids-symbol-light.png'
              }
              alt="Logo IDS"
              className="h-6 w-auto object-contain shrink-0"
            />
            <span className="text-sm font-bold tracking-tight truncate">
              {subView === 'home' ? BRAND_INFO.shortName : subViewTitles[subView]}
            </span>
          </div>

          <div className="flex items-center justify-end gap-1 w-16 shrink-0">
            {!isStandalone && (
              <button
                type="button"
                onClick={handleInstallPwa}
                aria-label="Install Aplikasi"
                title="Tambahkan ke Layar Utama"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#007AFF] dark:text-[#0A84FF] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            )}
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
        </div>
      </header>

      {/* MAIN iOS MOBILE CANVAS */}
      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {subView === 'home' && (
          <>
            {/* 1. NAMA DAN LOGO IDS (IDENTITAS RINGKAS DI ATAS) */}
            <div className="flex flex-col items-center text-center pt-1 pb-0.5 space-y-1">
              <div className="flex items-center gap-2">
                <img
                  src={
                    theme === 'dark'
                      ? '/ids-symbol-dark.png'
                      : '/ids-symbol-light.png'
                  }
                  alt="Logo IDS Lab"
                  className="h-7 w-auto object-contain"
                />
                <span className="text-base font-extrabold tracking-tight text-[#1C1C1E] dark:text-white">
                  {BRAND_INFO.fullName}
                </span>
              </div>
              <p className="text-[11px] text-[#6E6E73] dark:text-[#98989D]">
                {BRAND_INFO.tagline}
              </p>
            </div>

            {/* 2. AREA PROFIL SISWA BESAR (NAMA + URAIAN SAJA, ROTASI 1 MINGGU SEKALI) */}
            <section
              aria-label="Profil Siswa Minggu Ini"
              className="rounded-[28px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.10] shadow-[0_12px_34px_rgba(0,0,0,0.08)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.55)] p-5 sm:p-6 flex flex-col items-center text-center space-y-3.5"
            >
              <span className="px-3 py-1 rounded-full bg-[#007AFF]/10 dark:bg-[#0A84FF]/15 text-[#007AFF] dark:text-[#0A84FF] text-[10px] font-bold uppercase tracking-widest">
                Profil Siswa Minggu Ini
              </span>

              {weeklySpotlight.photoDataUrl ? (
                <img
                  src={weeklySpotlight.photoDataUrl}
                  alt={weeklySpotlight.name}
                  className="w-28 h-28 sm:w-32 sm:h-32 rounded-[26px] object-cover ring-4 ring-black/[0.05] dark:ring-white/10 shadow-md"
                />
              ) : (
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-[26px] bg-gradient-to-br from-[#007AFF] to-[#5856D6] flex items-center justify-center text-3xl font-extrabold text-white shadow-md">
                  {getInitials(weeklySpotlight.name)}
                </div>
              )}

              <div className="space-y-1.5 max-w-xs">
                <h1 className="text-2xl font-extrabold tracking-tight text-[#1C1C1E] dark:text-white">
                  {weeklySpotlight.name}
                </h1>
                <p className="text-sm leading-relaxed text-[#3A3A3C] dark:text-[#D1D1D6]">
                  {weeklySpotlight.description}
                </p>
              </div>
            </section>

            {/* 3. KOTAK NEWS: */}
            <section aria-label="News">
              <button
                type="button"
                onClick={() => openSubView('news')}
                className="w-full rounded-[22px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.10] px-4 py-3.5 text-left shadow-xs hover:bg-black/[0.02] dark:hover:bg-white/[0.04] transition-colors cursor-pointer space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Newspaper className="w-3.5 h-3.5 text-[#FF3B30] dark:text-[#FF453A]" />
                    <span className="text-xs font-extrabold tracking-tight text-[#1C1C1E] dark:text-white">
                      News:
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-[#007AFF] dark:text-[#0A84FF]">
                    <span>{newsItems[0].tag}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>
                <p className="text-xs font-bold text-[#1C1C1E] dark:text-white leading-snug">
                  {newsItems[0].title}
                </p>
                <p className="text-[11px] text-[#6E6E73] dark:text-[#98989D] leading-snug">
                  {newsItems[0].body}
                </p>
              </button>
            </section>

            {/* 4. GRID 9 ICON MENU (3x3 ALA iOS HOME SCREEN) */}
            <section aria-label="Menu Utama" className="pt-1 pb-1">
              <div className="grid grid-cols-3 gap-x-3 gap-y-4">
                {appMenuIcons.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={item.reserved}
                      onClick={item.onClick}
                      className={`group flex flex-col items-center gap-1.5 focus:outline-none ${
                        item.reserved
                          ? 'opacity-45 cursor-default'
                          : 'cursor-pointer active:scale-92 transition-transform'
                      }`}
                    >
                      <div className="relative">
                        <div
                          className={`w-[64px] h-[64px] sm:w-[68px] sm:h-[68px] rounded-[18px] bg-gradient-to-br ${item.gradient} flex items-center justify-center text-white shadow-[0_8px_18px_rgba(0,0,0,0.16)] dark:shadow-[0_8px_18px_rgba(0,0,0,0.5)] border border-white/25`}
                        >
                          <Icon className="w-7 h-7 stroke-[2]" />
                        </div>
                        {item.badge && (
                          <span className="absolute -top-1.5 -right-2 px-1.5 py-0.5 rounded-full bg-[#FF3B30] text-white text-[9px] font-bold font-mono leading-none shadow-sm border border-white dark:border-[#1C1C1E]">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-semibold leading-tight text-center text-[#1C1C1E] dark:text-[#F5F5F7] max-w-[92px]">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 5. MISI IDS DI PALING BAWAH */}
            <section
              aria-label="Misi IDS"
              className="rounded-[24px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.10] p-4 space-y-2.5 shadow-xs"
            >
              <p className="text-xs font-extrabold uppercase tracking-widest text-center text-[#007AFF] dark:text-[#0A84FF]">
                Misi IDS
              </p>
              <ul className="space-y-2 text-[11px] sm:text-xs text-[#3A3A3C] dark:text-[#D1D1D6] leading-relaxed">
                {PROGRAM_VISION_MISSION.missions.map((mission, idx) => (
                  <li key={mission.title} className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#007AFF]/10 dark:bg-[#0A84FF]/15 text-[#007AFF] dark:text-[#0A84FF] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>
                      <strong className="text-[#1C1C1E] dark:text-white">
                        {mission.title}:
                      </strong>{' '}
                      {mission.description}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}

        {/* SUB-VIEW: LOG IN SISWA AKTIF */}
        {subView === 'login-siswa' && (
          <Suspense
            fallback={
              <div className="rounded-[24px] bg-white dark:bg-[#1C1C1E] p-6 text-center text-xs text-[#6E6E73]">
                Memuat halaman Log In Siswa...
              </div>
            }
          >
            <LoginView
              embedded
              hideMentorMode
              students={students}
              existingApplicantEmails={existingApplicantEmails}
              allowNewRegistration={allowNewRegistration}
              registrationLocked={registrationLocked}
              initialRole="student"
              initialPortalMode="active-student"
              onAuthenticated={onAuthenticated}
              onSaveStudentPin={onSaveStudentPin}
              onSubmitApplicant={onSubmitApplicant}
              onBackToPublic={() => openSubView('home')}
            />
          </Suspense>
        )}

        {/* SUB-VIEW: PENDAFTARAN SISWA BARU */}
        {subView === 'pendaftaran' && (
          <Suspense
            fallback={
              <div className="rounded-[24px] bg-white dark:bg-[#1C1C1E] p-6 text-center text-xs text-[#6E6E73]">
                Memuat formulir pendaftaran...
              </div>
            }
          >
            <LoginView
              embedded
              hideMentorMode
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
              <div className="rounded-[24px] bg-white dark:bg-[#1C1C1E] p-6 text-center text-xs text-[#6E6E73]">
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
              <div className="rounded-[24px] bg-white dark:bg-[#1C1C1E] p-6 text-center text-xs text-[#6E6E73]">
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

        {/* SUB-VIEW: OWNER */}
        {subView === 'owner' && ownerProfile && (
          <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.10] p-5 space-y-4 shadow-xs">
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
                <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                  {ownerProfile.role}
                </p>
              </div>
            </div>

            <p className="text-xs text-[#3A3A3C] dark:text-[#D1D1D6] leading-relaxed">
              {ownerProfile.summary}
            </p>

            <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-3.5 space-y-1.5 text-xs">
              <p className="font-bold text-[#1C1C1E] dark:text-white">
                Kontak Resmi Owner
              </p>
              <p className="text-[#3A3A3C] dark:text-[#D1D1D6] inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#007AFF]" />
                <span>{ACADEMY_CONTACT.email}</span>
              </p>
              <p className="text-[#3A3A3C] dark:text-[#D1D1D6] flex items-center gap-1.5">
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
          <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.10] p-6 text-center space-y-3 shadow-xs">
            <div className="w-14 h-14 mx-auto rounded-[18px] bg-[#30B0C7]/15 text-[#30B0C7] flex items-center justify-center">
              <Clock className="w-7 h-7" />
            </div>
            <h2 className="text-base font-extrabold text-[#1C1C1E] dark:text-white">
              Profil Mentor Pendamping
            </h2>
            <p className="text-xs text-[#6E6E73] dark:text-[#98989D] leading-relaxed">
              Halaman ini disiapkan dan akan diisi secara resmi setelah mentor tambahan bergabung di IDS Lab.
            </p>
          </section>
        )}

        {/* SUB-VIEW: NEWS */}
        {subView === 'news' && (
          <section className="space-y-3">
            {newsItems.map((n) => (
              <article
                key={n.id}
                className="rounded-[22px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.10] p-4 space-y-1.5 shadow-xs"
              >
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#007AFF]/10 dark:bg-[#0A84FF]/15 text-[#007AFF] dark:text-[#0A84FF] text-[10px] font-bold font-mono">
                  {n.tag}
                </span>
                <h2 className="text-sm font-bold text-[#1C1C1E] dark:text-white">
                  {n.title}
                </h2>
                <p className="text-xs text-[#3A3A3C] dark:text-[#D1D1D6] leading-relaxed">
                  {n.body}
                </p>
              </article>
            ))}

            <div className="rounded-[22px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.10] p-4 space-y-2.5 shadow-xs">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#007AFF]" />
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
                      <p className="text-[11px] text-[#6E6E73] dark:text-[#98989D]">
                        {slot.activeTopic}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#007AFF] dark:text-[#0A84FF] whitespace-nowrap">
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
            <div className="rounded-[24px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.10] p-4 space-y-2 shadow-xs">
              <h2 className="text-sm font-extrabold text-[#1C1C1E] dark:text-white">
                Tentang {BRAND_INFO.fullName}
              </h2>
              <p className="text-xs text-[#3A3A3C] dark:text-[#D1D1D6] leading-relaxed">
                {PROGRAM_VISION_MISSION.vision}
              </p>
              <p className="text-[11px] font-semibold text-[#007AFF] dark:text-[#0A84FF]">
                {TOTAL_LEVEL_COUNT} Level (Level 0–{MAX_LEVEL}) · {TOTAL_MEETINGS_COUNT} Pertemuan · {MAX_LAB_PC} PC + CCTV
              </p>
            </div>

            <div className="rounded-[24px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.10] p-4 space-y-3 shadow-xs">
              <h2 className="text-sm font-extrabold text-[#1C1C1E] dark:text-white">
                Biaya Bulanan &amp; Kuota ({quotaStats.used}/{quotaStats.max})
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-3 space-y-1">
                  <p className="text-[11px] font-bold">Biaya Bulanan Online</p>
                  <p className="text-base font-extrabold font-mono text-[#007AFF] dark:text-[#0A84FF]">
                    Rp 50.000
                  </p>
                  <p className="text-[10px] text-[#6E6E73] dark:text-[#98989D]">
                    Belajar mandiri dengan sistem IDS di perangkat sendiri
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-3 space-y-1">
                  <p className="text-[11px] font-bold">Biaya Bulanan Offline</p>
                  <p className="text-base font-extrabold font-mono text-[#34C759]">
                    Rp 100.000
                  </p>
                  <p className="text-[10px] text-[#6E6E73] dark:text-[#98989D]">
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
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-[26px] bg-white dark:bg-[#1C1C1E] border border-black/10 dark:border-white/15 p-5 space-y-3">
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
            <p className="text-xs text-[#3A3A3C] dark:text-[#D1D1D6] leading-relaxed">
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
