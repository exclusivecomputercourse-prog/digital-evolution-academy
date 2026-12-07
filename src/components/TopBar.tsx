import React from 'react';
import { Menu } from 'lucide-react';
import { AppPage, AuthUser, ThemeMode } from '../types/lms';
import { BrandMark } from './BrandMark';
import { ThemeToggle } from './ThemeToggle';

interface TopBarProps {
  activePage: AppPage;
  user: AuthUser | null;
  theme: ThemeMode;
  onSelectPage: (page: AppPage) => void;
  onToggleTheme: () => void;
  onOpenMobileSidebar?: () => void;
}

const TOP_TABS: { id: AppPage; label: string }[] = [
  { id: 'general', label: 'Umum' },
  { id: 'parents', label: 'Orang Tua' },
  { id: 'lab', label: 'Lab Praktik' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activePage,
  user,
  theme,
  onSelectPage,
  onToggleTheme,
  onOpenMobileSidebar,
}) => {
  return (
    <header className="sticky top-0 z-40 h-20 bg-[#F8FAFC]/90 dark:bg-[#131314]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-white/[0.07]">
      <div className="h-full max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 min-w-0">
          {activePage === 'lab' && user && onOpenMobileSidebar && (
            <button
              type="button"
              onClick={onOpenMobileSidebar}
              aria-label="Buka menu lab"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-slate-700 dark:text-neutral-200 shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onSelectPage('general')}
            className="flex items-center gap-3 text-left min-w-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E1E] dark:focus-visible:outline-[#E5B94C] rounded-lg"
          >
            <BrandMark size={34} className="shrink-0" />
            <span className="hidden md:inline text-sm sm:text-[15px] font-bold tracking-tight text-[#1E293B] dark:text-white whitespace-nowrap truncate">
              DIGITAL EVOLUTION ACADEMY
            </span>
          </button>
        </div>

        {/* Zone 2: 3 Main Tabs (Umum, Orang Tua, Lab Praktik) */}
        <nav
          aria-label="Navigasi Utama"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] shrink-0"
        >
          {TOP_TABS.map((tab) => {
            const isActive = activePage === tab.id;
            const isLabActive = isActive && tab.id === 'lab';
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectPage(tab.id)}
                className={`h-9 px-3 sm:px-4 rounded-lg text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  isLabActive
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
                    : isActive
                      ? 'bg-white dark:bg-[#2C2D30] text-[#1E293B] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-neutral-400 hover:text-[#1E293B] dark:hover:text-neutral-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Instant Day / Night Switch */}
        <div className="shrink-0">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </div>
    </header>
  );
};
