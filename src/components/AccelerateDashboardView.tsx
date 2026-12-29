import React, { Suspense, lazy, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Hand,
  Keyboard,
  Languages,
  Lock,
  MonitorPlay,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { EccQuickGuideInitialTab } from './EccQuickGuideModal';

const EccQuickGuideModal = lazy(() => import('./EccQuickGuideModal'));
import { DAILY_ENGLISH_CONVERSATIONS } from '../data/englishConversationsData';
import { BOOK_MENU_STATIC_COUNTS } from '../data/libraryData';
import {
  ACCELERATE_TIERS,
  ACCELERATE_TIER_COUNT,
  GOOGLE_WORKSPACE_HUB_TOOLS,
  computeAccelerateSummary,
  getAccelerateTierMeta,
  isTierUnlockedForStudent,
  normalizeAccelerateProgress,
} from '../data/accelerateData';
import {
  BATCH_TIME_MAP,
  ONLINE_BATCH_NUMBER,
  PASSING_SCORE_THRESHOLD,
  formatBatchLabel,
} from '../data/mockData';
import { TypingProgressPanel } from './TypingProgressPanel';
import { AccelerateTierNumber, AuthUser, LabMenu, StudentRecord } from '../types/lms';

interface AccelerateDashboardViewProps {
  user: AuthUser;
  currentStudent: StudentRecord | null;
  onOpenMenu: (menu: LabMenu) => void;
  onOpenTierExam?: (tier: AccelerateTierNumber) => void;
  onRequestMentorHelp?: (
    studentId: string,
    params: { code: string; taskTitle: string; note?: string }
  ) => void;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export const AccelerateDashboardView: React.FC<AccelerateDashboardViewProps> = ({
  user,
  currentStudent,
  onOpenMenu,
  onOpenTierExam,
  onRequestMentorHelp,
}) => {
  const [helpSentNotice, setHelpSentNotice] = useState(false);
  const [quickGuideModal, setQuickGuideModal] = useState<{
    open: boolean;
    tab: EccQuickGuideInitialTab;
  }>({ open: false, tab: 'simulations' });

  const studentName = currentStudent?.name ?? user.name;
  const studentCode = currentStudent?.studentCode ?? 'IDS-ACCEL';
  const studentBatch =
    currentStudent?.batch ?? (user.batch === 'test' ? 10 : user.batch);
  const isOnlineStudent =
    currentStudent?.learningMode === 'online' ||
    studentBatch === ONLINE_BATCH_NUMBER;
  const pcLabel = isOnlineStudent
    ? 'Online'
    : currentStudent
      ? `PC-${String(currentStudent.pcNumber).padStart(2, '0')}`
      : 'PC Lab';

  const progress = useMemo(
    () => normalizeAccelerateProgress(currentStudent),
    [currentStudent]
  );
  const summary = useMemo(
    () => computeAccelerateSummary(currentStudent),
    [currentStudent]
  );
  const activeTierMeta = getAccelerateTierMeta(summary.activeTier);

  const englishMastered = currentStudent?.gameProgress?.englishMasteredCount ?? 0;
  const englishTotal = DAILY_ENGLISH_CONVERSATIONS.length || 1;
  const englishScorePct = Math.min(
    100,
    Math.max(
      currentStudent?.gameProgress?.englishScorePct ?? 0,
      Math.round((englishMastered / englishTotal) * 100)
    )
  );
  const totalSmaBooks = BOOK_MENU_STATIC_COUNTS.sma + BOOK_MENU_STATIC_COUNTS.umum;
  const bestWpm = Math.round(currentStudent?.bestTypingWpm ?? 0);

  const scheduleLabel = isOnlineStudent
    ? BATCH_TIME_MAP[ONLINE_BATCH_NUMBER]
    : studentBatch >= 1 && studentBatch <= 8
      ? `Sunday · ${(BATCH_TIME_MAP[studentBatch] ?? '09:00 WIB').replace(/^Minggu,\s*/i, '')}`
      : 'Fast-Track Lab Session';

  const handleQuickMentorHelp = () => {
    if (!currentStudent || !onRequestMentorHelp) return;
    onRequestMentorHelp(currentStudent.id, {
      code: activeTierMeta.code,
      taskTitle: `Accelerate Tier ${activeTierMeta.tier} (${activeTierMeta.shortTitle})`,
      note: 'SMA Fast-Track student requested Mentor review/help.',
    });
    setHelpSentNotice(true);
    window.setTimeout(() => setHelpSentNotice(false), 4000);
  };

  const handleOpenTier = (tier: AccelerateTierNumber) => {
    if (onOpenTierExam) {
      onOpenTierExam(tier);
    } else {
      onOpenMenu('practice');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header + Ask Mentor */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#B45309] dark:text-[#E5B94C]">
            <Zap className="w-3.5 h-3.5" />
            <span>Career &amp; University Fast-Track · 4 Tiers</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1E293B] dark:text-white mt-0.5">
            Student Dashboard · Accelerate Track
          </h1>
          <p className="text-xs text-slate-500 dark:text-neutral-400">
            Jalur cepat 4 Tier Google Workspace — ikuti panduan langkah di tiap Tier lalu kirim link hasil kerja untuk meraih 4 sertifikat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setQuickGuideModal({ open: true, tab: 'simulations' })}
            className="h-9 px-3.5 rounded-xl bg-emerald-500/15 dark:bg-emerald-500/15 border border-emerald-500/35 dark:border-emerald-500/40 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <MonitorPlay className="w-3.5 h-3.5" />
            <span>Simulasi & Panduan Cepat</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenMenu('typing')}
            className="h-9 px-3.5 rounded-xl bg-amber-500/15 dark:bg-[#E5B94C]/15 border border-amber-500/35 dark:border-[#E5B94C]/40 hover:bg-amber-500/25 dark:hover:bg-[#E5B94C]/25 text-[#92400E] dark:text-[#E5B94C] text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>Mengetik 10 Menit</span>
          </button>

          {currentStudent && onRequestMentorHelp && (
            <button
              type="button"
              onClick={handleQuickMentorHelp}
              className="h-9 px-3.5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer shrink-0"
            >
              <Hand className="w-3.5 h-3.5" />
              <span>{helpSentNotice ? 'Help Request Sent ✓' : 'Ask Mentor'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Hero Profile Card + 4 Competency Certificates */}
      <section className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center shadow-xs">
        <div className="lg:col-span-7 flex items-center gap-4 min-w-0">
          {currentStudent?.photoDataUrl ? (
            <img
              src={currentStudent.photoDataUrl}
              alt={studentName}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-[#E5B94C]/70 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-[#0D274A] dark:bg-[#E5B94C]/15 border border-[#E5B94C]/40 text-white dark:text-[#E5B94C] flex items-center justify-center text-lg font-extrabold shrink-0">
              {getInitials(studentName)}
            </div>
          )}

          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white truncate">
                {studentName}
              </h2>
              <span className="text-[11px] font-mono text-slate-400 dark:text-neutral-400">
                · {studentCode}
              </span>
            </div>

            <p className="text-xs font-mono text-slate-500 dark:text-neutral-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              <span>
                {formatBatchLabel(studentBatch)} · {pcLabel} · {currentStudent?.schoolOrigin || 'SMA / Fast-Track'}
              </span>
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 dark:bg-[#E5B94C]/15 border border-[#E5B94C]/40 text-xs font-bold text-[#92400E] dark:text-[#E5B94C]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {summary.isGraduated
                    ? 'All 4 Tiers Completed'
                    : `Active: Tier ${summary.activeTier} · ${activeTierMeta.shortTitle}`}
                </span>
              </span>

              <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-[11px] font-mono text-slate-700 dark:text-neutral-200">
                Typing: <strong>{bestWpm}</strong> / {activeTierMeta.targetWpm} WPM
              </span>
            </div>
          </div>
        </div>

        {/* Right Half: 4 Certificates ONLY */}
        <div className="lg:col-span-5 lg:border-l border-slate-200/80 dark:border-white/[0.08] lg:pl-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#C48A14] dark:text-[#E5B94C]" />
              <span>4 Competency Certificates</span>
            </span>
            <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
              {summary.passedCount} / {ACCELERATE_TIER_COUNT} Earned
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {ACCELERATE_TIERS.map((tierDef) => {
              const sub = progress.tiers[tierDef.tier];
              const isPassed = sub?.status === 'passed';
              const isSubmitted = sub?.status === 'submitted';
              return (
                <div
                  key={`hero-cert-${tierDef.tier}`}
                  className={`px-2.5 py-1.5 rounded-xl border text-[11px] ${
                    isPassed
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-500/40'
                      : isSubmitted
                        ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-300 dark:border-[#E5B94C]/40'
                        : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/10 opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 font-bold">
                    <span
                      className={
                        isPassed
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : isSubmitted
                            ? 'text-[#B45309] dark:text-[#E5B94C]'
                            : 'text-slate-600 dark:text-neutral-300'
                      }
                    >
                      Cert {tierDef.tier}
                    </span>
                    <span>{isPassed ? '✓' : isSubmitted ? 'Review' : 'Locked'}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-neutral-400 truncate">
                    {tierDef.shortTitle}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onOpenMenu('certificates')}
            className="w-full sm:w-auto h-8 px-3.5 rounded-xl border border-[#C48A14]/50 dark:border-[#E5B94C]/45 bg-amber-50/70 dark:bg-[#E5B94C]/10 hover:bg-amber-100/80 dark:hover:bg-[#E5B94C]/20 text-[#92400E] dark:text-[#E5B94C] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Open 4 Certificates</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Google Workspace Core Hub */}
      <section className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-4 sm:p-5 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#1E293B] dark:text-white">
              Google Workspace Core Hub
            </h2>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              All practical exams are executed directly inside your own Google Workspace account.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-700 dark:text-sky-300 text-[11px] font-bold">
            Central Platform
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {GOOGLE_WORKSPACE_HUB_TOOLS.map((tool) => (
            <a
              key={tool.id}
              href={tool.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2 transition-opacity hover:opacity-90 ${tool.bg} ${tool.border}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-bold ${tool.accent}`}>{tool.name}</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </div>
              <p className="text-[11px] text-slate-600 dark:text-neutral-300 leading-snug">
                {tool.role}
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* 4 Tiered Competency Tests */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#1E293B] dark:text-white">
            4 Modul &amp; Ujian Kompetensi Berjenjang (Standar Lulus ≥ {PASSING_SCORE_THRESHOLD}%)
          </h2>
          <span className="text-[11px] text-slate-500 dark:text-neutral-400">
            Klik tombol di kartu Tier aktif untuk melihat panduan langkah demi langkah &amp; contoh
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ACCELERATE_TIERS.map((tierDef) => {
            const sub = progress.tiers[tierDef.tier];
            const unlocked = isTierUnlockedForStudent(tierDef.tier, progress);
            const isPassed = sub?.status === 'passed';
            const isSubmitted = sub?.status === 'submitted';
            const isNeedsRevision = sub?.status === 'needs_revision';
            const isSyncFailed = sub?.syncStatus === 'sync_failed';
            const doneCount = sub?.checklistDone?.length ?? 0;
            const totalCriteria = tierDef.criteria.length || 1;
            const checklistPct = Math.round((doneCount / totalCriteria) * 100);
            const displayPct = isPassed
              ? sub?.verifiedSnapshot?.score ?? sub?.score ?? 0
              : typeof sub?.score === 'number' && sub.score > 0
                ? sub.score
                : checklistPct;

            return (
              <article
                key={tierDef.tier}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-3.5 transition-colors ${
                  isPassed
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-300/80 dark:border-emerald-500/35'
                    : unlocked
                      ? 'bg-white dark:bg-[#1A1E26] border-amber-300/80 dark:border-[#E5B94C]/40 shadow-xs'
                      : 'bg-slate-50/70 dark:bg-[#141820] border-slate-200/70 dark:border-white/[0.06] opacity-80'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                        isPassed
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : unlocked
                            ? 'text-[#B45309] dark:text-[#E5B94C]'
                            : 'text-slate-500 dark:text-neutral-400'
                      }`}
                    >
                      {isPassed ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : unlocked ? (
                        <ClipboardCheck className="w-4 h-4 shrink-0" />
                      ) : (
                        <Lock className="w-4 h-4 shrink-0" />
                      )}
                      <span>
                        Tier {tierDef.tier} · {tierDef.title}
                      </span>
                    </span>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 ${
                        isPassed
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : isSyncFailed
                            ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                            : isNeedsRevision
                              ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                              : isSubmitted
                                ? 'bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
                                : unlocked
                                  ? 'bg-amber-100 dark:bg-amber-950/50 text-[#B45309] dark:text-[#E5B94C]'
                                  : 'bg-slate-200/70 dark:bg-white/10 text-slate-500 dark:text-neutral-400'
                      }`}
                    >
                      {isPassed && typeof (sub?.verifiedSnapshot?.score ?? sub?.score) === 'number'
                        ? `Lulus ${sub?.verifiedSnapshot?.score ?? sub?.score}%`
                        : isSyncFailed
                          ? 'Gagal Sync'
                          : isNeedsRevision
                            ? `Perlu Revisi${typeof sub?.score === 'number' ? ` (${sub.score}%)` : ''}`
                            : isSubmitted
                              ? 'Menunggu Nilai Mentor'
                              : unlocked
                                ? `${doneCount}/${totalCriteria} Kriteria`
                                : 'Terkunci'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                    {tierDef.subtitle}
                  </p>

                  <div className="text-[11px] text-slate-500 dark:text-neutral-400 flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] font-semibold">
                      {tierDef.stepByStepTasks.length} Langkah Panduan
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06]">
                      {tierDef.workspaceTools.join(' + ')}
                    </span>
                  </div>

                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#131314] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isPassed ? 'bg-emerald-500' : 'bg-[#E5B94C]'
                      }`}
                      style={{ width: `${Math.min(100, displayPct)}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">
                    {isPassed
                      ? `Sertifikat ${tierDef.tier} Terbuka ✓`
                      : `Target: Sertifikat ${tierDef.tier} (${tierDef.targetWpm} WPM)`}
                  </span>

                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => handleOpenTier(tierDef.tier)}
                    className={`h-8 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                      !unlocked
                        ? 'bg-slate-200/70 dark:bg-white/5 text-slate-400 dark:text-neutral-500 cursor-not-allowed'
                        : isPassed
                          ? 'border border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 cursor-pointer'
                          : 'bg-[#E5B94C] hover:bg-[#D4A73A] text-[#131314] cursor-pointer'
                    }`}
                  >
                    <span>
                      {isPassed
                        ? 'Lihat Hasil'
                        : unlocked
                          ? `Buka Panduan & Tugas Tier ${tierDef.tier}`
                          : `Luluskan Tier ${tierDef.tier - 1} Dulu`}
                    </span>
                    {unlocked && <ArrowRight className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Progres Latihan Mengetik */}
      <TypingProgressPanel
        student={currentStudent}
        targetWpmOverride={activeTierMeta.targetWpm}
        actionLabel="Buka Mengetik 10 Menit"
        onAction={() => onOpenMenu('typing')}
      />

      {/* Secondary Career Support: English Interview Lab + SMA Textbooks + Schedule */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-sky-600 dark:text-sky-400 inline-flex items-center gap-1.5">
                <Languages className="w-4 h-4" />
                <span>English Interview Lab</span>
              </span>
              <span className="font-mono text-slate-500 dark:text-neutral-400">
                {englishScorePct}/100
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400">
              Practice workplace &amp; scholarship communication dialogs ({englishMastered}/{englishTotal}).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenMenu('english')}
            className="h-8 px-3 rounded-xl border border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Open English Lab</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>

        <article className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                <span>SMA Reference Books</span>
              </span>
              <span className="font-mono text-slate-500 dark:text-neutral-400">
                {totalSmaBooks} Books
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400">
              High school &amp; general academic reference books for university readiness.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenMenu('library')}
            className="h-8 px-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Open Textbooks</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>

        <article className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4" />
                <span>Schedule · {formatBatchLabel(studentBatch)}</span>
              </span>
            </div>
            <p className="text-[11px] font-mono text-slate-500 dark:text-neutral-400 truncate">
              {scheduleLabel} ({pcLabel})
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenMenu('schedule')}
            className="h-8 px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] text-xs font-semibold text-[#1E293B] dark:text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>View Schedule</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>
      </div>
      {/* Supplementary Quick Guide & Visual Hardware Simulator (ECC 2027) */}
      <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            <MonitorPlay className="w-3.5 h-3.5" />
            <span>Referensi Tambahan Lab · Opsional (Tidak Mempengaruhi Nilai Tier)</span>
          </div>
          <h3 className="text-base font-bold text-[#141414] dark:text-white">
            Simulasi Dasar PC & Panduan Pelengkap · 16 Animasi + 165 Topik
          </h3>
          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] max-w-2xl">
            Buka simulasi interaktif perangkat keras kantor (PC, Printer, Wi-Fi, HDMI, Flashdisk) serta kartu panduan cepat Windows, Manajemen File, PDF, Internet, Keamanan Digital, MS Word & PowerPoint.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setQuickGuideModal({ open: true, tab: 'simulations' })}
            className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <MonitorPlay className="w-3.5 h-3.5" />
            <span>Buka 16 Simulasi PC</span>
          </button>
          <button
            type="button"
            onClick={() => setQuickGuideModal({ open: true, tab: 'guides' })}
            className="h-9 px-3.5 rounded-xl bg-white dark:bg-[#1E1E1E] border border-[#E5E5E5] dark:border-[#333333] hover:border-emerald-500/50 text-[#141414] dark:text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Panduan Office & Windows</span>
          </button>
        </div>
      </section>

      {quickGuideModal.open && (
        <Suspense fallback={null}>
          <EccQuickGuideModal
            open={quickGuideModal.open}
            initialTab={quickGuideModal.tab}
            onClose={() => setQuickGuideModal((prev) => ({ ...prev, open: false }))}
          />
        </Suspense>
      )}
    </div>
  );
};
