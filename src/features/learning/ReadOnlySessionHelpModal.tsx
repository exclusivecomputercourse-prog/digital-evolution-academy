import React, { Component, Suspense, lazy, useEffect, useMemo, useRef } from 'react';
import { ArrowLeft, BookOpen, ExternalLink, HelpCircle, ShieldCheck, X } from 'lucide-react';
import { getLevelMeta } from '../../data/mockData';
import { getAdvancedSessionLabSpec } from '../../data/advancedModulesData';
import { getVirtualLabSpec } from '../virtualLab/virtualLabRegistry';
import type { VirtualLabCheckEvent } from '../virtualLab/VirtualLabPanel';

const LazyVirtualLabPanel = lazy(() =>
  import('../virtualLab/VirtualLabPanel').then((m) => ({
    default: m.VirtualLabPanel,
  }))
);

class ReadOnlyVlabBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-950/20 p-3 text-xs text-amber-800 dark:text-amber-200">
          Contoh simulasi tidak dapat dimuat. Gunakan panduan ringkas di atas untuk meninjau konsep sesi ini.
        </div>
      );
    }
    return this.props.children;
  }
}

interface ReadOnlySessionHelpModalProps {
  level: number;
  taskKey: string;
  code?: string;
  studentScopeKey: string;
  virtualLabEnabled: boolean;
  returnToQuiz?: boolean;
  onReportCheckEvent?: (ev: VirtualLabCheckEvent) => void;
  onReportSuccess?: () => void;
  onBackToQuiz: () => void;
  onClose: () => void;
}

/**
 * Pure read-only help dialog used when a post-quiz or completed task needs
 * conceptual review without mutating status, reopening submission, or changing grades.
 */
export const ReadOnlySessionHelpModal: React.FC<
  ReadOnlySessionHelpModalProps
> = ({
  level,
  taskKey,
  code,
  studentScopeKey,
  virtualLabEnabled,
  returnToQuiz,
  onReportCheckEvent,
  onReportSuccess,
  onBackToQuiz,
  onClose,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    closeBtnRef.current?.focus();
  }, []);

  const levelMeta = getLevelMeta(level);
  const stepIdx = Number(taskKey.split('-S')[1] ?? 0);
  const taskItem = levelMeta.practiceTasks?.[stepIdx];

  const resolvedCode = code ?? taskItem?.code ?? `L${level}`;
  const resolvedTitle =
    taskItem?.text ??
    (levelMeta.continuationProject &&
    stepIdx === (levelMeta.practiceTasks?.length ?? levelMeta.practiceSteps.length)
      ? `Project Lanjutan: ${levelMeta.continuationProject.title}`
      : levelMeta.title);

  const sessionSpec = useMemo(() => {
    if (level < 4 || !taskItem) return null;
    return getAdvancedSessionLabSpec({
      level,
      meetingNumber: taskItem.meetingNumber ?? 49,
      code: resolvedCode,
      title: resolvedTitle,
      practiceGuide:
        taskItem.practiceGuide ??
        taskItem.quickGuide?.steps?.[0] ??
        resolvedTitle,
      outputTarget:
        taskItem.outputTarget ?? 'Karya tersimpan rapi di Google Workspace.',
    });
  }, [level, taskItem, resolvedCode, resolvedTitle]);

  const vlabSpec = useMemo(
    () =>
      virtualLabEnabled
        ? getVirtualLabSpec({
            code: resolvedCode,
            level,
            meetingNumber: taskItem?.meetingNumber,
          })
        : null,
    [virtualLabEnabled, resolvedCode, level, taskItem?.meetingNumber]
  );

  const guideSteps =
    sessionSpec?.guidedSteps ??
    taskItem?.quickGuide?.steps ??
    (taskItem?.practiceGuide ? [taskItem.practiceGuide] : [resolvedTitle]);
  const appUrl =
    sessionSpec?.appUrl ??
    taskItem?.quickGuide?.appUrl ??
    levelMeta.practiceUrl ??
    undefined;
  const appLabel =
    sessionSpec?.appLabel ??
    taskItem?.quickGuide?.appLabel ??
    'Buka Panduan Workspace';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Bantuan Baca-Saja ${resolvedCode}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200/85 dark:border-white/[0.1] p-5 sm:p-6 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.08] pb-3.5">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] text-[11px] font-mono font-bold">
                {resolvedCode}
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-500/25 text-[10.5px] font-semibold inline-flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Tinjauan Baca-Saja</span>
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug">
              {resolvedTitle}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400">
              Materi tugas sudah tuntas. Tinjauan ini bersifat baca-saja dan tidak mengubah status tugas atau nilai resmi.
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup bantuan baca-saja"
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Guided Steps */}
        <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08] p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C81E1E] dark:text-[#E5B94C] inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Panduan Ringkas {resolvedCode}</span>
            </span>
            {appUrl && (
              <a
                href={appUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-7 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-[11px] font-semibold text-[#1E293B] dark:text-white inline-flex items-center gap-1"
              >
                <span>{appLabel}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
          <ol className="space-y-1.5">
            {guideSteps.map((s, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs text-[#1E293B] dark:text-[#E3E3E3]"
              >
                <span className="w-5 h-5 rounded bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-[10.5px] font-mono font-bold text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{s}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Optional Read-Only Virtual Lab Review when enabled */}
        {vlabSpec && (
          <ReadOnlyVlabBoundary>
            <Suspense
              fallback={
                <div className="rounded-xl border border-slate-200 dark:border-white/10 p-4 text-xs text-slate-500 dark:text-neutral-400">
                  Memuat contoh konsep {resolvedCode}...
                </div>
              }
            >
              <LazyVirtualLabPanel
                key={`ro:${studentScopeKey}:${vlabSpec.code}`}
                spec={vlabSpec}
                studentScopeKey={studentScopeKey}
                onAttemptCheck={onReportCheckEvent}
                onSuccess={onReportSuccess}
              />
            </Suspense>
          </ReadOnlyVlabBoundary>
        )}

        {!vlabSpec && (
          <div className="rounded-xl border border-slate-200/75 dark:border-white/[0.06] bg-slate-50/70 dark:bg-[#131314] p-3.5 text-xs text-slate-600 dark:text-neutral-300 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#B45309] dark:text-[#E5B94C] shrink-0" />
            <span>
              Tinjau kembali panduan di atas, lalu kembali ke kuis untuk memeriksa jawabanmu.
            </span>
          </div>
        )}

        {/* Footer Return Controls */}
        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
          {returnToQuiz && (
            <button
              type="button"
              onClick={onBackToQuiz}
              className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke kuis</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-700 dark:text-neutral-200 cursor-pointer"
          >
            Tutup bantuan
          </button>
        </div>
      </div>
    </div>
  );
};
