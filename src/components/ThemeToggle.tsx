import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { ThemeMode } from '../types/lms';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
  onDarkSurface?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  theme,
  onToggle,
  onDarkSurface = false,
}) => {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      title={isDark ? 'Ganti ke Day Mode' : 'Ganti ke Night Mode'}
      aria-label={isDark ? 'Ganti ke Day Mode' : 'Ganti ke Night Mode'}
      className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors duration-150 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E1E] dark:focus-visible:outline-[#E5B94C] ${
        onDarkSurface
          ? 'text-white hover:bg-white/15'
          : 'text-slate-700 dark:text-[#E3E3E3] hover:bg-slate-900/5 dark:hover:bg-white/10'
      }`}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-[#E5B94C]" />
      ) : (
        <Moon
          className={`w-4 h-4 ${
            onDarkSurface ? 'text-[#F59E0B]' : 'text-[#C81E1E]'
          }`}
        />
      )}
    </button>
  );
};
