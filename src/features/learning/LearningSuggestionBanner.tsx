import React from 'react';
import { ArrowRight, Compass, HelpCircle, X } from 'lucide-react';
import { LearningRecommendation } from './recommendLearningStep';

interface LearningSuggestionBannerProps {
  recommendation: LearningRecommendation;
  onPrimaryAction: (rec: LearningRecommendation) => void;
  onDismiss: (rec: LearningRecommendation) => void;
}

/**
 * Displays at most one non-intrusive, dismissible learning suggestion in the
 * "Alasan -> Tindakan -> Lanjutkan tugas" format.
 */
export const LearningSuggestionBanner: React.FC<
  LearningSuggestionBannerProps
> = ({ recommendation, onPrimaryAction, onDismiss }) => {
  return (
    <aside
      aria-label="Saran Belajar Opsional"
      className="rounded-2xl bg-slate-50/90 dark:bg-[#1E1F20] border border-slate-200/85 dark:border-white/[0.08] px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-8 h-8 rounded-xl bg-amber-500/10 dark:bg-[#E5B94C]/15 border border-amber-400/40 dark:border-[#E5B94C]/35 text-[#B45309] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
          {recommendation.action === 'practice' ? (
            <Compass className="w-4 h-4" />
          ) : (
            <HelpCircle className="w-4 h-4" />
          )}
        </div>
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#B45309] dark:text-[#E5B94C]">
              Saran Opsional · {recommendation.code ?? `Level ${recommendation.level}`}
            </span>
            <span className="text-[10px] font-mono text-slate-400 dark:text-neutral-500">
              Tidak memengaruhi nilai
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#1E293B] dark:text-[#E3E3E3] leading-relaxed">
            {recommendation.reason}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
        <button
          type="button"
          onClick={() => onPrimaryAction(recommendation)}
          className="h-8 px-3.5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <span>{recommendation.actionLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onDismiss(recommendation)}
          className="h-8 px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#131314] hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          <span>{recommendation.dismissLabel}</span>
        </button>
      </div>
    </aside>
  );
};
