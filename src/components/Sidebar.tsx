import React from 'react';
import {
  CalendarClock,
  LayoutGrid,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AuthUser, LabMenu, UserRole } from '../types/lms';

interface SidebarProps {
  user: AuthUser;
  activeMenu: LabMenu;
  collapsed: boolean;
  mobileOpen: boolean;
  onSelectMenu: (menu: LabMenu) => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onSwitchRole: (role: UserRole) => void;
  onLogout: () => void;
}

const MENU_ITEMS: {
  id: LabMenu;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'practice', label: 'Ruang Praktik Anak', icon: LayoutGrid },
  { id: 'schedule', label: 'Jadwal Batch', icon: CalendarClock },
  { id: 'mentor', label: 'Panel Mentor', icon: Users },
  { id: 'add-student', label: 'Input Data Siswa', icon: UserPlus },
];

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  activeMenu,
  collapsed,
  mobileOpen,
  onSelectMenu,
  onToggleCollapse,
  onCloseMobile,
  onSwitchRole,
  onLogout,
}) => {
  const renderNavContent = (isCompact: boolean) => (
    <div className="flex flex-col h-full">
      {/* Sidebar Header / Collapse Row */}
      <div
        className={`h-14 flex items-center border-b border-slate-200/70 dark:border-white/[0.07] ${
          isCompact ? 'justify-center px-3' : 'justify-between px-4'
        }`}
      >
        {!isCompact && (
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#1E293B] dark:text-white truncate">
              {user.name}
            </p>
            <p className="text-[11px] text-slate-400 dark:text-neutral-500 tabular-nums truncate">
              {user.role === 'mentor' ? 'Mentor' : 'Siswa'} · Batch {user.batch}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isCompact ? 'Buka sidebar' : 'Lipat sidebar'}
          title={isCompact ? 'Buka sidebar' : 'Lipat sidebar'}
          className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
        >
          {isCompact ? (
            <PanelLeftOpen className="w-4 h-4" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup menu"
          className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 4 Primary Lab Menus */}
      <nav
        aria-label="Menu Lab Tugas"
        className={`flex-1 py-4 space-y-1.5 ${isCompact ? 'px-3' : 'px-3.5'}`}
      >
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeMenu === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectMenu(item.id);
                onCloseMobile();
              }}
              title={isCompact ? item.label : undefined}
              className={`w-full h-11 rounded-xl flex items-center transition-colors duration-150 cursor-pointer ${
                isCompact ? 'justify-center px-0' : 'px-3.5 gap-3'
              } ${
                isActive
                  ? 'bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.14] text-[#B91C1C] dark:text-[#E5B94C] font-semibold'
                  : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-100/80 dark:hover:bg-white/[0.05] hover:text-[#1E293B] dark:hover:text-[#E3E3E3] font-medium'
              }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              {!isCompact && (
                <span className="text-sm whitespace-nowrap truncate">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Controls: Quick Siswa/Mentor Switch & Logout */}
      <div
        className={`border-t border-slate-200/70 dark:border-white/[0.07] py-4 space-y-3 ${
          isCompact ? 'px-3' : 'px-3.5'
        }`}
      >
        {!isCompact ? (
          <div>
            <p className="text-[11px] font-medium text-slate-400 dark:text-neutral-500 mb-1.5 px-1">
              Simulasi Peran
            </p>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#131314]">
              <button
                type="button"
                onClick={() => onSwitchRole('student')}
                className={`h-8 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  user.role === 'student'
                    ? 'bg-white dark:bg-[#28292B] text-[#1E293B] dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
                }`}
              >
                Siswa
              </button>
              <button
                type="button"
                onClick={() => onSwitchRole('mentor')}
                className={`h-8 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  user.role === 'mentor'
                    ? 'bg-white dark:bg-[#28292B] text-[#1E293B] dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
                }`}
              >
                Mentor
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() =>
              onSwitchRole(user.role === 'student' ? 'mentor' : 'student')
            }
            title={
              user.role === 'student'
                ? 'Mode Siswa — klik ganti ke Mentor'
                : 'Mode Mentor — klik ganti ke Siswa'
            }
            className="w-full h-10 rounded-xl bg-slate-100 dark:bg-[#131314] text-xs font-semibold text-slate-700 dark:text-neutral-300 hover:text-[#C81E1E] dark:hover:text-[#E5B94C] transition-colors cursor-pointer"
          >
            {user.role === 'student' ? 'S' : 'M'}
          </button>
        )}

        <button
          type="button"
          onClick={onLogout}
          title={isCompact ? 'Keluar Lab' : undefined}
          className={`w-full h-10 rounded-xl flex items-center text-slate-500 dark:text-neutral-400 hover:text-[#C81E1E] dark:hover:text-[#EF5350] hover:bg-red-50/70 dark:hover:bg-red-950/25 transition-colors cursor-pointer ${
            isCompact ? 'justify-center px-0' : 'px-3.5 gap-3'
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!isCompact && <span className="text-sm font-medium">Keluar Lab</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-white dark:bg-[#1E1F20] border-r border-slate-200/80 dark:border-white/[0.07] transition-[width] duration-200 ease-out sticky top-20 h-[calc(100vh-5rem)] ${
          collapsed ? 'w-[76px]' : 'w-[252px]'
        }`}
      >
        {renderNavContent(collapsed)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[82vw] bg-white dark:bg-[#1E1F20] h-full border-r border-slate-200/80 dark:border-white/[0.07]">
            {renderNavContent(false)}
          </aside>
        </div>
      )}
    </>
  );
};
