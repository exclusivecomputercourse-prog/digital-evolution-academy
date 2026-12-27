import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Gauge,
  Keyboard,
  Target,
} from 'lucide-react';
import { StudentRecord, TypingHistoryEntry } from '../types/lms';
import { getTargetWpmForLevel } from '../data/typingData';

interface TypingProgressPanelProps {
  student: StudentRecord | null;
  targetWpmOverride?: number;
  actionLabel?: string;
  onAction?: () => void;
}

function formatShortDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16);
  }
}

export const TypingProgressPanel: React.FC<TypingProgressPanelProps> = ({
  student,
  targetWpmOverride,
  actionLabel = 'Mulai Latihan Mengetik',
  onAction,
}) => {
  const [expanded, setExpanded] = useState(false);

  const targetWpm =
    targetWpmOverride ?? getTargetWpmForLevel(student?.level ?? 0);

  const entries: TypingHistoryEntry[] = useMemo(() => {
    const raw = student?.typingHistory;
    if (Array.isArray(raw) && raw.length > 0) {
      return raw;
    }
    if (student?.lastTypingSession) {
      const s = student.lastTypingSession;
      return [
        {
          wpm: s.wpm,
          score: s.score,
          accuracy: s.accuracy,
          predicate: s.predicate,
          completedAt: s.completedAt,
          label: `Sesi Target ${s.targetWpm} WPM`,
        },
      ];
    }
    return [];
  }, [student?.typingHistory, student?.lastTypingSession]);

  const completedKeys = student?.typingCompletedKeys ?? [];
  const totalSessions = Math.max(
    student?.typingHistoryCount ?? 0,
    entries.length,
    completedKeys.length
  );
  const bestWpm = Math.max(
    student?.bestTypingWpm ?? 0,
    ...entries.map((e) => e.wpm),
    0
  );
  const bestScore = Math.max(
    student?.bestTypingScore ?? 0,
    ...entries.map((e) => e.score),
    0
  );
  const bestPctOfTarget =
    targetWpm > 0 ? Math.min(100, Math.round((bestWpm / targetWpm) * 100)) : 0;

  const visibleEntries = expanded ? entries : entries.slice(0, 5);

  return (
    <section
      aria-label="Progres Latihan Mengetik"
      className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-4 sm:p-5 space-y-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 dark:bg-[#E5B94C]/15 border border-amber-500/30 dark:border-[#E5B94C]/35 text-[#B45309] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
            <Keyboard className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1E293B] dark:text-white">
              Progres Latihan Mengetik
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400">
              Riwayat kecepatan (WPM), akurasi, dan target tiap sesi latihan
            </p>
          </div>
        </div>

        {onAction && (
          <button
            type="button"
            onClick={onAction}
            className="h-8 px-3 rounded-xl border border-amber-400/50 bg-amber-50 dark:bg-[#E5B94C]/10 hover:bg-amber-100/80 dark:hover:bg-[#E5B94C]/20 text-[11px] font-bold text-[#92400E] dark:text-[#E5B94C] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Ringkasan Cepat 3 Kartu Ringan */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-slate-200/70 dark:border-white/[0.06] bg-slate-50/70 dark:bg-[#131314] px-3 py-2.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1">
            <Gauge className="w-3 h-3 text-amber-600 dark:text-[#E5B94C]" />
            <span>Rekor WPM</span>
          </div>
          <div className="mt-1 text-base sm:text-lg font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
            {bestWpm}{' '}
            <span className="text-[11px] font-normal text-slate-400">WPM</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                bestWpm >= targetWpm ? 'bg-emerald-500' : 'bg-[#E5B94C]'
              }`}
              style={{ width: `${bestPctOfTarget}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/70 dark:border-white/[0.06] bg-slate-50/70 dark:bg-[#131314] px-3 py-2.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1">
            <Target className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            <span>Target</span>
          </div>
          <div className="mt-1 text-base sm:text-lg font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
            {targetWpm}{' '}
            <span className="text-[11px] font-normal text-slate-400">WPM</span>
          </div>
          <p className="mt-1 text-[10px] text-slate-500 dark:text-neutral-400 truncate">
            Skor Terbaik: <strong>{bestScore}%</strong>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/70 dark:border-white/[0.06] bg-slate-50/70 dark:bg-[#131314] px-3 py-2.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-sky-600 dark:text-sky-400" />
            <span>Total Latihan</span>
          </div>
          <div className="mt-1 text-base sm:text-lg font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
            {totalSessions}×
          </div>
          <p className="mt-1 text-[10px] text-slate-500 dark:text-neutral-400 truncate">
            {completedKeys.length} Gerbang Lulus
          </p>
        </div>
      </div>

      {/* Daftar Riwayat Setiap Latihan Mengetik */}
      {entries.length > 0 ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-neutral-400">
            <span>Progres Tiap Sesi Latihan ({entries.length} tercatat)</span>
            {entries.length > 5 && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="inline-flex items-center gap-1 text-amber-700 dark:text-[#E5B94C] hover:underline cursor-pointer"
              >
                <span>
                  {expanded
                    ? 'Tampilkan ringkas'
                    : `Lihat semua (${entries.length})`}
                </span>
                {expanded ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100 dark:divide-white/[0.06] rounded-xl border border-slate-200/70 dark:border-white/[0.06] overflow-hidden">
            {visibleEntries.map((entry, idx) => {
              const sessionNumber = entries.length - idx;
              const pct =
                targetWpm > 0
                  ? Math.min(100, Math.round((entry.wpm / targetWpm) * 100))
                  : Math.min(100, entry.score);
              const metTarget = entry.wpm >= targetWpm;
              return (
                <div
                  key={`${entry.completedAt}-${idx}`}
                  className="px-3 py-2.5 bg-white dark:bg-[#131314]/60 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0 flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-[10px] font-mono font-bold text-slate-600 dark:text-neutral-300 flex items-center justify-center shrink-0">
                      #{sessionNumber}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold text-[#1E293B] dark:text-white truncate">
                        {entry.label || `Latihan #${sessionNumber}`}{' '}
                        <span className="text-[10px] font-normal text-slate-400">
                          · {formatShortDateTime(entry.completedAt)}
                        </span>
                      </div>
                      <div className="mt-1 w-32 sm:w-44 h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            metTarget ? 'bg-emerald-500' : 'bg-[#E5B94C]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
                    <span
                      className={`font-bold ${
                        metTarget
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-[#B45309] dark:text-[#E5B94C]'
                      }`}
                    >
                      {entry.wpm} WPM
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-600 dark:text-neutral-300">
                      {entry.accuracy}% akr
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        entry.predicate === 'Sangat Baik'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : entry.predicate === 'Baik'
                            ? 'bg-amber-500/15 text-[#B45309] dark:text-[#E5B94C]'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {entry.score}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-200 dark:border-white/10 px-3.5 py-3 text-[11px] text-slate-500 dark:text-neutral-400">
          Belum ada riwayat sesi mengetik tersimpan. Selesaikan latihan mengetik 10 menit untuk melihat progres tiap sesi di sini.
        </div>
      )}

      {completedKeys.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
            Sesi Selesai:
          </span>
          {completedKeys.slice(-8).map((key) => (
            <span
              key={key}
              className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-500/30 text-[10px] font-mono font-semibold text-emerald-700 dark:text-emerald-300"
            >
              ✓ {key}
            </span>
          ))}
        </div>
      )}
    </section>
  );
};
