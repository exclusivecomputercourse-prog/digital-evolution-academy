import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { ThemeMode } from '../types/lms';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ theme, onToggle }) => {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Ganti ke Day Mode' : 'Ganti ke Night Mode'}
      className="inline-flex items-center gap-2 h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-slate-700 dark:text-[#E3E3E3] hover:bg-slate-50 dark:hover:bg-[#28292B] transition-colors duration-150 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E1E] dark:focus-visible:outline-[#E5B94C]"
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 text-[#E5B94C]" />
          <span>Day Mode</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-[#C81E1E]" />
          <span>Night Mode</span>
        </>
      )}
    </button>
  );
};
