import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookMarked,
  Calendar,
  CalendarClock,
  ClipboardCheck,
  Clock,
  Database,
  Download,
  Gamepad2,
  Home,
  Languages,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  Share,
  Smartphone,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  AppPage,
  AuthUser,
  LabMenu,
  PublicSectionKey,
  ThemeMode,
  UserRole,
} from '../types/lms';
import { ThemeToggle } from './ThemeToggle';

interface TopBarProps {
  activePage: AppPage;
  activeSection: PublicSectionKey | null;
  user: AuthUser | null;
  activeLabMenu?: LabMenu;
  pendingApplicantsCount?: number;
  theme: ThemeMode;
  onGoToPublic: () => void;
  onSelectPublicSection: (section: PublicSectionKey | null) => void;
  onSelectLabMenu?: (menu: LabMenu) => void;
  onSwitchRole?: (role: UserRole) => void;
  onLogout?: () => void;
  onToggleTheme: () => void;
}

const OWNER_LAB_ITEMS: {
  id: LabMenu;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'owner-dashboard', label: 'Command Center', icon: LayoutDashboard },
  { id: 'applicants', label: 'Registrations', icon: Database },
  { id: 'database-siswa', label: 'Student Database', icon: Database },
  { id: 'mentor', label: 'Mentor Panel', icon: Users },
  { id: 'student-assessment', label: 'Student Score', icon: ClipboardCheck },
  { id: 'schedule', label: 'Batch Schedule', icon: CalendarClock },
  { id: 'badges', label: 'Badges', icon: Sparkles },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'chat', label: 'Chat Room', icon: MessageSquare },
];

const STUDENT_LAB_ITEMS: {
  id: LabMenu;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'practice', label: 'Ruang Belajar', icon: LayoutGrid },
  { id: 'games', label: 'Game Lab', icon: Gamepad2 },
  { id: 'library', label: 'Digital Library', icon: BookMarked },
  { id: 'english', label: 'English', icon: Languages },
  { id: 'schedule', label: 'Jadwal Batch', icon: CalendarClock },
  { id: 'certificates', label: 'Badge & Sertifikat', icon: Award },
  { id: 'chat', label: 'Chat Room', icon: MessageSquare },
];

function formatIndonesianDate(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function formatCompactDate(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatActiveTime(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export const TopBar: React.FC<TopBarProps> = ({
  activePage,
  activeSection: _activeSection,
  user,
  activeLabMenu = 'owner-dashboard',
  pendingApplicantsCount = 0,
  theme,
  onGoToPublic,
  onSelectPublicSection: _onSelectPublicSection,
  onSelectLabMenu,
  onSwitchRole,
  onLogout,
  onToggleTheme,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [installPromptEvent, setInstallPromptEvent] = useState<
    (Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }) | null
  >(() =>
    typeof window !== 'undefined'
      ? ((
          window as Window & {
            __idsDeferredInstallPrompt?: Event & {
              prompt: () => Promise<void>;
              userChoice: Promise<{ outcome: string }>;
            };
          }
        ).__idsDeferredInstallPrompt ?? null)
      : null
  );
  const [installGuideOpen, setInstallGuideOpen] = useState(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true)
  );

  const mobilePlatform = useMemo<'ios' | 'inapp' | 'android' | 'desktop'>(() => {
    if (typeof navigator === 'undefined') return 'desktop';
    const ua = navigator.userAgent || '';
    if (/WhatsApp|Instagram|FBAN|FBAV|Line/i.test(ua)) return 'inapp';
    if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
    if (/Android/i.test(ua)) return 'android';
    return 'desktop';
  }, []);

  useEffect(() => {
    const syncDeferredPrompt = () => {
      const deferred = (
        window as Window & {
          __idsDeferredInstallPrompt?: Event & {
            prompt: () => Promise<void>;
            userChoice: Promise<{ outcome: string }>;
          };
        }
      ).__idsDeferredInstallPrompt;
      if (deferred) setInstallPromptEvent(deferred);
    };
    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      const promptEv = event as Event & {
        prompt: () => Promise<void>;
        userChoice: Promise<{ outcome: string }>;
      };
      (
        window as Window & { __idsDeferredInstallPrompt?: typeof promptEv }
      ).__idsDeferredInstallPrompt = promptEv;
      setInstallPromptEvent(promptEv);
    };
    const onAppInstalled = () => {
      (
        window as Window & { __idsDeferredInstallPrompt?: unknown }
      ).__idsDeferredInstallPrompt = null;
      setInstallPromptEvent(null);
      setInstallGuideOpen(false);
      setIsStandalone(true);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('ids-install-prompt-ready', syncDeferredPrompt);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('ids-install-prompt-ready', syncDeferredPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (installPromptEvent) {
      await installPromptEvent.prompt();
      const choice = await installPromptEvent.userChoice.catch(() => null);
      if (choice?.outcome === 'accepted') {
        (
          window as Window & { __idsDeferredInstallPrompt?: unknown }
        ).__idsDeferredInstallPrompt = null;
        setInstallPromptEvent(null);
        return;
      }
    }
    setInstallGuideOpen(true);
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isPublic = activePage === 'public';
  const isLabAuthenticated = activePage === 'lab' && Boolean(user);
  const labItems =
    user?.role === 'mentor' ? OWNER_LAB_ITEMS : STUDENT_LAB_ITEMS;
  const isTransparentHeroBar = isPublic && !isScrolled;

  return (
    <header
      className={`${
        isPublic ? 'fixed top-0 inset-x-0' : 'sticky top-0'
      } z-40 h-20 transition-colors duration-200 ${
        isTransparentHeroBar
          ? 'bg-gradient-to-b from-black/55 via-black/25 to-transparent border-b border-transparent'
          : !isScrolled
            ? 'bg-[#F8FAFC] dark:bg-[#131314] border-b border-transparent'
            : 'bg-[#F8FAFC]/95 dark:bg-[#131314]/95 backdrop-blur-md border-b border-slate-200/70 dark:border-white/[0.06]'
      }`}
    >
      <div className="h-full w-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Zone 1: Left-Aligned Navigation (Public Menus OR Home + Horizontal Lab Menus) */}
        <div className="flex items-center gap-3 lg:gap-4 min-w-0 flex-1">
          {isLabAuthenticated && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Buka menu dashboard"
              className="xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-neutral-200 shrink-0 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          )}

          {isPublic ? (
            <button
              type="button"
              onClick={onGoToPublic}
              aria-label="Kembali ke Halaman Home IDS World"
              className="inline-flex items-center gap-2.5 group cursor-pointer focus:outline-none py-1"
            >
              <img
                src={
                  isTransparentHeroBar || theme === 'dark'
                    ? '/ids-symbol-dark.png'
                    : '/ids-symbol-light.png'
                }
                alt="Logo IDS"
                className="h-7 sm:h-8 w-auto object-contain transition-transform duration-150 group-hover:scale-105"
              />
              <span
                className={`text-[21px] sm:text-[32px] leading-none font-black tracking-[0.06em] uppercase transition-colors ${
                  isTransparentHeroBar
                    ? 'text-white group-hover:text-white'
                    : 'text-[#1E293B] dark:text-white group-hover:text-[#C81E1E] dark:group-hover:text-[#E5B94C]'
                }`}
              >
                WORLD
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-3 lg:gap-4 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onGoToPublic();
                }}
                className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] 2xl:text-sm font-semibold text-slate-700 hover:text-[#0F172A] dark:text-neutral-200 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </button>

              {isLabAuthenticated && onSelectLabMenu && (
                <>
                  <span
                    aria-hidden="true"
                    className="hidden xl:block h-4 w-px bg-slate-300/60 dark:bg-white/15 shrink-0"
                  />
                  <nav
                    aria-label="Menu Dashboard Lab"
                    className="hidden xl:flex items-center gap-3.5 2xl:gap-5 min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    {labItems.map((item) => {
                      const isActive = activeLabMenu === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectLabMenu(item.id)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`relative py-2 text-[13px] 2xl:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            isActive
                              ? 'font-bold text-[#C81E1E] dark:text-[#F59E0B]'
                              : 'font-medium text-slate-600 hover:text-[#0F172A] dark:text-neutral-300 dark:hover:text-white'
                          }`}
                        >
                          <span>{item.label}</span>
                          {item.id === 'applicants' &&
                            pendingApplicantsCount > 0 && (
                              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold tabular-nums bg-[#C81E1E] text-white dark:bg-[#E5B94C] dark:text-[#131314]">
                                {pendingApplicantsCount}
                              </span>
                            )}
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#C81E1E] dark:bg-[#F59E0B]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </nav>
                </>
              )}
            </div>
          )}
        </div>

        {/* Zone 2: Right-Aligned Controls (Role Switch, Logout when in Lab + Date/Clock + Icon Mode) */}
        <div className="flex items-center gap-2 sm:gap-2.5 2xl:gap-3.5 shrink-0">
          {isLabAuthenticated && user?.canUseMentorTools && onSwitchRole && (
            <div
              aria-label="Simulasi Peran"
              className="hidden sm:inline-flex items-center p-0.5 rounded-full bg-slate-200/75 dark:bg-white/[0.06]"
            >
              <button
                type="button"
                onClick={() => onSwitchRole('student')}
                className={`h-7 px-3 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                  user.role === 'student'
                    ? 'bg-white dark:bg-[#28292B] text-[#1E293B] dark:text-white shadow-2xs'
                    : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
                }`}
              >
                Siswa
              </button>
              <button
                type="button"
                onClick={() => onSwitchRole('mentor')}
                className={`h-7 px-3 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                  user.role === 'mentor'
                    ? 'bg-white dark:bg-[#28292B] text-[#1E293B] dark:text-white shadow-2xs'
                    : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
                }`}
              >
                Owner
              </button>
            </div>
          )}

          {isLabAuthenticated && onLogout && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onLogout();
              }}
              title="Keluar Lab"
              className="hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-xs font-medium text-slate-500 hover:text-[#C81E1E] dark:text-neutral-400 dark:hover:text-[#EF5350] transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          )}

          <div
            aria-label="Hari, tanggal, dan jam aktif"
            className={`h-9 px-2 inline-flex items-center gap-2 text-xs font-medium ${
              isTransparentHeroBar
                ? 'text-white/90'
                : 'text-[#1E293B] dark:text-neutral-200'
            }`}
          >
            <Calendar
              className={`hidden sm:inline w-3.5 h-3.5 shrink-0 ${
                isTransparentHeroBar
                  ? 'text-[#F59E0B]'
                  : 'text-[#C81E1E] dark:text-[#E5B94C]'
              }`}
            />
            <span className="hidden 2xl:inline whitespace-nowrap">
              {formatIndonesianDate(now)}
            </span>
            <span className="hidden sm:inline 2xl:hidden whitespace-nowrap">
              {formatCompactDate(now)}
            </span>
            <span
              aria-hidden="true"
              className={`hidden sm:block h-3.5 w-px shrink-0 ${
                isTransparentHeroBar
                  ? 'bg-white/25'
                  : 'bg-slate-300/60 dark:bg-white/20'
              }`}
            />
            <span
              className={`inline-flex items-center gap-1.5 font-mono font-semibold tabular-nums whitespace-nowrap ${
                isTransparentHeroBar
                  ? 'text-[#F59E0B]'
                  : 'text-[#C81E1E] dark:text-[#E5B94C]'
              }`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
              <span>{formatActiveTime(now)}</span>
            </span>
          </div>

          {!isStandalone && (
            <button
              type="button"
              onClick={handleInstallApp}
              title="Download / Install IDS World ke HP atau Desktop"
              className="inline-flex items-center gap-1.5 h-8 px-2.5 sm:px-3 rounded-full text-xs font-semibold bg-[#DC1E25] hover:bg-[#B91C1C] text-white shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download App</span>
              <span className="sm:hidden">Download</span>
            </button>
          )}

          <ThemeToggle
            theme={theme}
            onToggle={onToggleTheme}
            onDarkSurface={isTransparentHeroBar}
          />
        </div>
      </div>

      {/* Responsive Mobile/Tablet Dropdown Menu for Lab Navigation */}
      {isLabAuthenticated && mobileMenuOpen && onSelectLabMenu && (
        <div className="xl:hidden bg-[#F8FAFC] dark:bg-[#131314] border-b border-slate-200/80 dark:border-white/[0.08] px-5 py-4 space-y-3 shadow-lg">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {labItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeLabMenu === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectLabMenu(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`h-10 px-3 rounded-xl flex items-center gap-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#C81E1E]/[0.1] dark:bg-[#E5B94C]/[0.15] text-[#C81E1E] dark:text-[#F59E0B]'
                      : 'text-slate-600 dark:text-neutral-300 hover:bg-slate-200/60 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.id === 'applicants' && pendingApplicantsCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#C81E1E] text-white dark:bg-[#E5B94C] dark:text-[#131314]">
                      {pendingApplicantsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.07] flex items-center justify-between gap-3">
            {user?.canUseMentorTools && onSwitchRole && (
              <div className="inline-flex items-center p-0.5 rounded-full bg-slate-200/75 dark:bg-white/[0.06]">
                <button
                  type="button"
                  onClick={() => {
                    onSwitchRole('student');
                    setMobileMenuOpen(false);
                  }}
                  className={`h-7 px-3 rounded-full text-[11px] font-semibold cursor-pointer ${
                    user.role === 'student'
                      ? 'bg-white dark:bg-[#28292B] text-[#1E293B] dark:text-white'
                      : 'text-slate-500 dark:text-neutral-400'
                  }`}
                >
                  Siswa
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSwitchRole('mentor');
                    setMobileMenuOpen(false);
                  }}
                  className={`h-7 px-3 rounded-full text-[11px] font-semibold cursor-pointer ${
                    user.role === 'mentor'
                      ? 'bg-white dark:bg-[#28292B] text-[#1E293B] dark:text-white'
                      : 'text-slate-500 dark:text-neutral-400'
                  }`}
                >
                  Owner
                </button>
              </div>
            )}

            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C81E1E] dark:text-[#EF5350] cursor-pointer ml-auto"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar Lab</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Panduan Download / Install PWA untuk Mobile (Android / iOS / In-App Browser) */}
      {installGuideOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setInstallGuideOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/15 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                    Download / Pasang Aplikasi IDS World
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Pasang di layar utama HP tanpa perlu Play Store / App Store
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInstallGuideOpen(false)}
                aria-label="Tutup panduan install"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-[#1E293B] dark:hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {mobilePlatform === 'inapp' ? (
              <div className="rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200/80 dark:border-amber-500/35 p-4 space-y-2 text-xs text-[#78350F] dark:text-amber-200 leading-relaxed">
                <p className="font-bold">
                  Terdeteksi dibuka dari browser aplikasi (WhatsApp / IG)
                </p>
                <p>
                  1. Ketuk menu <strong>titik tiga (⋮)</strong> di pojok kanan atas layar.
                  <br />
                  2. Pilih <strong>Buka di Chrome</strong> (Android) atau{' '}
                  <strong>Buka di Safari</strong> (iPhone).
                  <br />
                  3. Setelah terbuka, ketuk tombol <strong>Download</strong> di bagian atas.
                </p>
              </div>
            ) : mobilePlatform === 'ios' ? (
              <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 p-4 space-y-2 text-xs text-slate-700 dark:text-neutral-200 leading-relaxed">
                <p className="font-bold inline-flex items-center gap-1.5">
                  <Share className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                  <span>Cara Pasang di iPhone / iPad (Safari)</span>
                </p>
                <p>
                  1. Ketuk ikon <strong>Bagikan / Share (kotak panah ke atas)</strong> di bar bawah Safari.
                  <br />
                  2. Geser ke bawah lalu pilih{' '}
                  <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>.
                  <br />
                  3. Ketuk <strong>Tambah</strong>.
                </p>
              </div>
            ) : (
              <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 p-4 space-y-2 text-xs text-slate-700 dark:text-neutral-200 leading-relaxed">
                <p className="font-bold">
                  Cara Pasang di HP Android (Google Chrome)
                </p>
                <p>
                  1. Ketuk ikon <strong>titik tiga (⋮)</strong> di pojok kanan atas browser Chrome.
                  <br />
                  2. Pilih <strong>Tambahkan ke layar utama</strong> atau{' '}
                  <strong>Install aplikasi</strong>.
                  <br />
                  3. Ketuk <strong>Install / Tambah</strong> — ikon IDS World langsung muncul di HP Anda.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setInstallGuideOpen(false)}
              className="w-full h-10 rounded-xl bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] text-xs font-semibold cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
