import React, { useEffect, useState } from 'react';
import {
  Armchair,
  ArrowLeftRight,
  Award,
  BookOpen,
  Calendar,
  ClipboardCheck,
  Clock,
  CreditCard,
  Database,
  Eye,
  FileSpreadsheet,
  Gamepad2,
  Keyboard,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  MessageSquare,
  MonitorPlay,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  Trophy,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AuthUser, LabMenu, LearningTrack, ThemeMode, UserRole } from '../types/lms';
import { ThemeToggle } from './ThemeToggle';

interface LabSidebarProps {
  user: AuthUser;
  activeLabMenu: LabMenu;
  learningTrack?: LearningTrack;
  pendingApplicantsCount?: number;
  pendingVerificationCount?: number;
  pendingLabVerificationCount?: number;
  activeMinutes?: number;
  theme: ThemeMode;
  onSelectLabMenu: (menu: LabMenu) => void;
  onGoToPublic?: () => void;
  onSwitchRole?: (nextRole: UserRole) => void;
  onLogout: () => void;
  onToggleTheme: () => void;
}

interface NavItem {
  id: LabMenu;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export const LabSidebar: React.FC<LabSidebarProps> = ({
  user,
  activeLabMenu,
  learningTrack = 'regular',
  pendingApplicantsCount = 0,
  pendingVerificationCount = 0,
  pendingLabVerificationCount = 0,
  activeMinutes = 0,
  theme,
  onSelectLabMenu,
  onSwitchRole,
  onLogout,
  onToggleTheme,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopHidden, setDesktopHidden] = useState<boolean>(() => {
    try {
      return (
        typeof window !== 'undefined' &&
        window.localStorage.getItem('ids_lab_sidebar_hidden_v1') === '1'
      );
    } catch {
      return false;
    }
  });
  const [now, setNow] = useState<Date>(() => new Date());

  const toggleDesktopHidden = () => {
    setDesktopHidden((prev) => {
      const next = !prev;
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(
            'ids_lab_sidebar_hidden_v1',
            next ? '1' : '0'
          );
        }
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };
  const isOwner = user.role === 'mentor';
  const isAccelerateStudent = !isOwner && learningTrack === 'accelerate';
  const isAccelerateVipStudent = !isOwner && learningTrack === 'accelerate-vip';

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const liveDateLabel = now.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const liveTimeLabel = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const isPreviewSession = !isOwner && Boolean(user.isPreviewMode);

  const navItems: NavItem[] = isOwner
    ? [
        {
          id: 'owner-dashboard',
          label: 'Command Center',
          icon: LayoutDashboard,
          badge:
            pendingVerificationCount > 0 ? pendingVerificationCount : undefined,
        },
        {
          id: 'applicants',
          label: 'Registrations',
          icon: UserPlus,
          badge: pendingApplicantsCount > 0 ? pendingApplicantsCount : undefined,
        },
        {
          id: 'seat-planner',
          label: 'Seat Planner',
          icon: Armchair,
          badge: pendingApplicantsCount > 0 ? pendingApplicantsCount : undefined,
        },
        {
          id: 'database-siswa',
          label: 'Student Database',
          icon: Database,
        },
        { id: 'mentor', label: 'Mentor Panel', icon: Users },
        {
          id: 'student-assessment',
          label: 'Student Score',
          icon: ClipboardCheck,
          badge:
            pendingLabVerificationCount > 0
              ? pendingLabVerificationCount
              : undefined,
        },
        { id: 'rank-level', label: 'Rank Level', icon: Trophy },
        { id: 'modul-vip', label: 'Modul VIP', icon: FileSpreadsheet },
        { id: 'subscription', label: 'Subscription', icon: CreditCard },
        { id: 'cash-journal', label: 'Cash In Journal', icon: Wallet },
        { id: 'wa-center', label: 'WA Center', icon: MessageCircle },
        { id: 'badges', label: 'Badges', icon: Award },
        { id: 'certificates', label: 'Certificates', icon: ScrollText },
        { id: 'schedule', label: 'Schedule', icon: Calendar },
        { id: 'chat', label: 'Chat Room', icon: MessageSquare },
      ]
    : isAccelerateVipStudent
      ? [
          { id: 'student-dashboard', label: 'Dashboard VIP', icon: LayoutDashboard },
          { id: 'practice', label: 'Spreadsheet Modules', icon: MonitorPlay },
          { id: 'english', label: 'English Interview Lab', icon: Languages },
          { id: 'library', label: 'SMA Textbooks', icon: BookOpen },
          { id: 'certificates', label: 'VIP Certificate', icon: Award },
          { id: 'schedule', label: 'Schedule', icon: Calendar },
          { id: 'chat', label: 'Chat Room', icon: MessageSquare },
        ]
      : isAccelerateStudent
        ? [
            { id: 'student-dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'typing', label: 'Mengetik 10 Menit', icon: Keyboard },
            { id: 'practice', label: 'Tiered Tests (1–4)', icon: MonitorPlay },
            { id: 'english', label: 'English Interview Lab', icon: Languages },
            { id: 'library', label: 'SMA Textbooks', icon: BookOpen },
            { id: 'certificates', label: '4 Certificates', icon: Award },
            { id: 'schedule', label: 'Schedule', icon: Calendar },
            { id: 'chat', label: 'Chat Room', icon: MessageSquare },
          ]
        : [
          { id: 'student-dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'practice', label: 'Lab Practice', icon: MonitorPlay },
          { id: 'games', label: 'IDS Brain', icon: Gamepad2 },
          { id: 'library', label: 'Textbooks', icon: BookOpen },
          { id: 'english', label: 'English Lab', icon: Languages },
          { id: 'schedule', label: 'Schedule', icon: Calendar },
          { id: 'certificates', label: 'Badges & Certificates', icon: Award },
          { id: 'chat', label: 'Chat Room', icon: MessageSquare },
        ];

  const handleSelect = (menu: LabMenu) => {
    onSelectLabMenu(menu);
    setMobileOpen(false);
  };

  const sidebarBody = (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="px-4 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#131926] border border-slate-200 dark:border-white/15 p-1 flex items-center justify-center shadow-xs shrink-0">
            <img
              src="/icon-ids-baru.png"
              alt="Logo IDS World"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-black tracking-[0.16em] uppercase text-slate-900 dark:text-white truncate">
              {isOwner
                ? 'IDS WORLD · OWNER'
                : isAccelerateVipStudent
                  ? 'IDS WORLD · ACCEL VIP'
                  : isAccelerateStudent
                    ? 'IDS WORLD · ACCELERATE'
                    : 'IDS WORLD · LAB'}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {user.name}
            </div>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-1 shrink-0">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <button
            type="button"
            onClick={toggleDesktopHidden}
            title="Sembunyikan menu"
            aria-label="Sembunyikan menu"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav
        aria-label={isOwner ? 'Menu Owner' : 'Student Lab Menu'}
        className="flex-1 overflow-y-auto px-3 py-3 space-y-1"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeLabMenu === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? isOwner
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 shadow-xs'
                    : 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active
                      ? isOwner
                        ? 'text-amber-600 dark:text-amber-300'
                        : 'text-white'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white shrink-0">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Live Status Widget & Footer Controls */}
      <div className="p-3 border-t border-slate-200 dark:border-white/10 space-y-2.5 bg-slate-50/70 dark:bg-black/20">
        <div className="rounded-xl px-3 py-2.5 bg-white dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-200 truncate">
              <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">{liveDateLabel}</span>
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          </div>
          <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            <Clock className="w-3 h-3 shrink-0" />
            <span>{liveTimeLabel}</span>
          </p>
        </div>

        {!isOwner && (
          <div className="rounded-xl px-3 py-2.5 bg-white dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold ${
                  isPreviewSession
                    ? 'text-amber-600 dark:text-[#E5B94C]'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {isPreviewSession ? (
                  <Eye className="w-3.5 h-3.5" />
                ) : (
                  <Clock className="w-3.5 h-3.5" />
                )}
                {isPreviewSession ? 'Preview · Tanpa Nilai' : 'Screen Time Safe'}
              </span>
              <span
                className={`w-2 h-2 rounded-full animate-pulse ${
                  isPreviewSession ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {isPreviewSession ? (
                'Simulasi tidak masuk database'
              ) : (
                <>
                  Active session:{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {activeMinutes} min
                  </strong>
                </>
              )}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-semibold bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>

        {onSwitchRole && (
          <button
            type="button"
            onClick={() => {
              onSwitchRole(isOwner ? 'student' : 'mentor');
              setMobileOpen(false);
            }}
            className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            {isOwner ? (
              <Eye className="w-3.5 h-3.5" />
            ) : (
              <ArrowLeftRight className="w-3.5 h-3.5" />
            )}
            {isOwner
              ? 'Mode Preview Siswa'
              : isPreviewSession
                ? 'Keluar Preview -> Owner'
                : 'Switch to Owner'}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop & Tablet 11" Sticky Sidebar (Collapsible) */}
      {desktopHidden ? (
        <aside className="hidden md:flex md:flex-col items-center w-12 shrink-0 h-screen sticky top-0 z-30 py-3 gap-2 border-r border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0D1119]/95 backdrop-blur-md">
          <button
            type="button"
            onClick={toggleDesktopHidden}
            title="Tampilkan menu"
            aria-label="Tampilkan menu"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer shadow-xs"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </aside>
      ) : (
        <aside className="hidden md:flex md:flex-col w-52 lg:w-56 xl:w-64 shrink-0 h-screen sticky top-0 z-30 border-r border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0D1119]/95 backdrop-blur-md">
          {sidebarBody}
        </aside>
      )}

      {/* Compact Fallback Header + Drawer (<768px) */}
      <header className="md:hidden sticky top-0 z-40 w-full border-b border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0D1119]/95 backdrop-blur-md">
        <div className="px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Open navigation menu"
              className="p-2 -ml-1 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="w-7 h-7 rounded-lg bg-white dark:bg-[#131926] border border-slate-200 dark:border-white/15 p-0.5 flex items-center justify-center shrink-0">
              <img
                src="/icon-ids-baru.png"
                alt="Logo IDS World"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-black tracking-wider uppercase text-slate-900 dark:text-white truncate">
                {navItems.find((n) => n.id === activeLabMenu)?.label ?? 'IDS Lab'}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                {user.name}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button
              type="button"
              onClick={onLogout}
              title="Keluar"
              aria-label="Keluar"
              className="p-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D1119] max-h-[80vh] overflow-y-auto shadow-2xl">
            {sidebarBody}
          </div>
        )}
      </header>
    </>
  );
};
