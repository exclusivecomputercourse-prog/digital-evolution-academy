import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Keyboard, Sparkles } from 'lucide-react';
import { normalizeAccelerateProgress } from '../data/accelerateData';
import {
  TYPING_SESSION_DURATION_SECONDS,
  getTargetWpmForLevel,
  resolveProgressiveTypingLevel,
} from '../data/typingData';
import { AuthUser, StudentRecord, TypingSessionResult } from '../types/lms';
import { TypingWarmupSection } from './TypingWarmupSection';

interface AccelerateTypingViewProps {
  user: AuthUser;
  currentStudent: StudentRecord | null;
  sessionOpenCount: number;
  onTypingStart?: (studentId: string) => void;
  onSaveTypingScore?: (studentId: string, result: TypingSessionResult) => void;
  onCompleteTypingGate?: (studentId: string, taskKey: string) => void;
  onProceedToModules: () => void;
}

export const AccelerateTypingView: React.FC<AccelerateTypingViewProps> = ({
  user,
  currentStudent,
  sessionOpenCount,
  onTypingStart,
  onSaveTypingScore,
  onCompleteTypingGate,
  onProceedToModules,
}) => {
  const progress = useMemo(
    () => normalizeAccelerateProgress(currentStudent),
    [currentStudent]
  );
  const activeTier = progress.activeTier;
  const studentTargetId = currentStudent?.id ?? user.id;
  const hasFullTestAccess =
    user.role === 'mentor' ||
    user.batch === 'test' ||
    Boolean(user.canUseMentorTools) ||
    Boolean(user.isPreviewMode);

  const progressiveTyping = useMemo(
    () => resolveProgressiveTypingLevel(currentStudent),
    [currentStudent]
  );
  const [selectedTypingLevel, setSelectedTypingLevel] = useState<number>(
    progressiveTyping.level
  );

  useEffect(() => {
    setSelectedTypingLevel(progressiveTyping.level);
  }, [progressiveTyping.level, studentTargetId]);

  const maxAllowedLevel = hasFullTestAccess ? 10 : progressiveTyping.level;
  const typingDrillLevel = Math.max(
    0,
    Math.min(maxAllowedLevel, selectedTypingLevel)
  );
  const activeTargetWpm = getTargetWpmForLevel(typingDrillLevel);
  const gateKey = `ACCEL-T${activeTier}-10M`;
  const sessionResetToken = `accel-typing:${studentTargetId}:open-${sessionOpenCount}:L${typingDrillLevel}`;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1A1E26] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.16em] text-[#B45309] dark:text-[#E5B94C]">
            <Keyboard className="w-3.5 h-3.5" />
            <span>
              Accelerate Typing Lab · 10 Menit (Tahap L{typingDrillLevel}/10)
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-[#1E293B] dark:text-white">
            Menu Khusus Mengetik 10 Menit (Tier {activeTier})
          </h1>
          <p className="text-xs text-slate-600 dark:text-neutral-300">
            Mulai dari dasar Home Row (L0) dan naik bertahap tiap sesi/login hari aktif hingga L10. Saat ini:{' '}
            <strong>{progressiveTyping.stageTitle}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/[0.04] p-0.5">
            <button
              type="button"
              disabled={typingDrillLevel <= 0}
              onClick={() =>
                setSelectedTypingLevel((lvl) => Math.max(0, lvl - 1))
              }
              title="Ulangi tahap mengetik sebelumnya"
              aria-label="Tahap mengetik sebelumnya"
              className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 text-[11px] font-mono font-bold text-slate-700 dark:text-slate-200">
              Ketik L{typingDrillLevel} / L{maxAllowedLevel}
            </span>
            <button
              type="button"
              disabled={typingDrillLevel >= maxAllowedLevel}
              onClick={() =>
                setSelectedTypingLevel((lvl) =>
                  Math.min(maxAllowedLevel, lvl + 1)
                )
              }
              title="Maju ke tahap mengetik yang sudah terbuka"
              aria-label="Tahap mengetik berikutnya"
              className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <span className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-[#E5B94C]/10 border border-amber-200/80 dark:border-[#E5B94C]/35 text-[11px] font-bold text-[#92400E] dark:text-[#E5B94C] inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              Target Ketik L{typingDrillLevel}: {activeTargetWpm} WPM · Rekor:{' '}
              {currentStudent?.bestTypingWpm ?? 0} WPM
            </span>
          </span>
          <button
            type="button"
            onClick={onProceedToModules}
            className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Buka Modul (Tier 1–4)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <TypingWarmupSection
        studentLevel={typingDrillLevel}
        studentName={currentStudent?.name ?? user.name}
        isStudentLinked={Boolean(currentStudent?.id)}
        durationSeconds={TYPING_SESSION_DURATION_SECONDS}
        sessionResetToken={sessionResetToken}
        requireFullDuration={!hasFullTestAccess}
        gateContextBadge={`SESI MENGETIK 10 MENIT · TAHAP L${typingDrillLevel}/10`}
        gateReasonBanner={`Tahap Ketik L${typingDrillLevel} (${progressiveTyping.stageTitle}) — Target ${activeTargetWpm} WPM. Selesai sesi ini untuk naik ke tahap berikutnya.`}
        proceedButtonLabel="Selesai 10 Menit -> Lanjut Bimbingan Modul"
        onTypingStart={() => {
          if (currentStudent?.id) onTypingStart?.(currentStudent.id);
        }}
        onSaveSession={(result) => {
          onSaveTypingScore?.(studentTargetId, result);
        }}
        onSessionComplete={(result) => {
          onSaveTypingScore?.(studentTargetId, result);
          onCompleteTypingGate?.(studentTargetId, gateKey);
        }}
        onProceedToPractice={onProceedToModules}
      />
    </div>
  );
};
