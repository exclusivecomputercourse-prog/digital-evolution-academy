import React, { useMemo } from 'react';
import { ArrowRight, BookOpenCheck, CheckCircle2, Clock } from 'lucide-react';
import { StudentRecord } from '../../types/lms';
import { buildCompetencyPassport } from './buildCompetencyPassport';

interface CompetencyPassportCardProps {
  student: StudentRecord | null;
  fallbackName?: string;
  onOpenPassport: () => void;
}

export const CompetencyPassportCard: React.FC<CompetencyPassportCardProps> = ({
  student,
  fallbackName,
  onOpenPassport,
}) => {
  const passport = useMemo(
    () => buildCompetencyPassport(student, fallbackName),
    [student, fallbackName]
  );

  const activeLevelData =
    passport.levels.find((l) => l.level === passport.activeLevel) ??
    passport.levels[0];

  return (
    <section
      aria-label="Paspor Kompetensi"
      className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
    >
      <div className="space-y-2 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C81E1E] dark:text-[#E5B94C]">
            <BookOpenCheck className="w-4 h-4 shrink-0" />
            <span>Paspor Kompetensi (Level 0–10)</span>
          </span>
          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#131314] text-[10.5px] font-mono text-slate-600 dark:text-neutral-300">
            Baca-Saja · Data Resmi
          </span>
        </div>

        <p className="text-sm font-bold text-[#1E293B] dark:text-white">
          Level {activeLevelData?.level ?? 0}:{' '}
          {activeLevelData?.coverageText ?? 'Belum ada data'}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-slate-500 dark:text-neutral-400">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>
              Total: {passport.totalVerifiedPractices} dari{' '}
              {passport.totalEffectivePractices} praktik terverifikasi
            </span>
          </span>
          {passport.totalSubmittedPractices > 0 && (
            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-[#E5B94C]">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>{passport.totalSubmittedPractices} menunggu mentor</span>
            </span>
          )}
          <span>
            Proyek: {passport.totalVerifiedProjects}/{passport.totalProjects}{' '}
            terverifikasi
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenPassport}
        className="h-9 px-4 rounded-xl border border-[#C81E1E]/40 dark:border-[#E5B94C]/45 bg-[#C81E1E]/10 dark:bg-[#E5B94C]/10 hover:bg-[#C81E1E]/20 dark:hover:bg-[#E5B94C]/20 text-[#B91C1C] dark:text-[#E5B94C] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 self-start sm:self-center"
      >
        <span>Buka Paspor Kompetensi</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </section>
  );
};
