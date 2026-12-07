import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Keyboard,
  Link2,
  Lock,
  MessageSquareText,
  Monitor,
  Send,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  BATCH_TIME_MAP,
  CURRICULUM_LEVELS,
  MAX_LAB_PC,
  MAX_LEVEL,
  PASSING_SCORE_THRESHOLD,
  SUNDAY_SCHEDULE,
  getLevelMeta,
} from '../data/mockData';
import { isTypingScoredLevel } from '../data/typingData';
import {
  AuthUser,
  PracticeTaskGuide,
  PracticeTaskItem,
  StudentRecord,
  StudentTaskSubmission,
  TypingSessionResult,
} from '../types/lms';
import { getStudentPendingTasks, normalizeTaskStatus } from '../utils/taskStatus';
import { TypingWarmupSection } from './TypingWarmupSection';

interface DashboardViewProps {
  user: AuthUser;
  currentStudent: StudentRecord | null;
  allStudents: StudentRecord[];
  onTypingStart: (studentId: string) => void;
  onStartTask: (
    studentId: string,
    params: { level: number; stepIndex: number; taskText: string }
  ) => void;
  onSubmitTaskWork: (
    studentId: string,
    params: {
      level: number;
      stepIndex: number;
      taskText: string;
      answerText?: string;
      workUrl?: string;
    }
  ) => void;
  onSaveTypingScore: (studentId: string, result: TypingSessionResult) => void;
  onOpenMentorPanel: () => void;
  onOpenAddStudent: () => void;
  onOpenSchedule: () => void;
}

function formatClockTime(iso?: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  currentStudent,
  allStudents,
  onTypingStart,
  onStartTask,
  onSubmitTaskWork,
  onSaveTypingScore,
  onOpenMentorPanel,
  onOpenAddStudent,
  onOpenSchedule,
}) => {
  const isMentor = user.role === 'mentor';
  const studentActiveLevel = currentStudent?.level ?? 1;
  const activeScore = currentStudent?.score ?? 0;

  const [viewingLevel, setViewingLevel] = useState<number>(studentActiveLevel);
  const [localTypingBest, setLocalTypingBest] = useState<{
    wpm: number;
    score: number;
  } | null>(null);
  const [localSubmissions, setLocalSubmissions] = useState<
    Record<string, StudentTaskSubmission>
  >({});
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});
  const [urlDrafts, setUrlDrafts] = useState<Record<string, string>>({});
  const [submissionErrors, setSubmissionErrors] = useState<
    Record<string, string>
  >({});
  const [highlightedTaskKey, setHighlightedTaskKey] = useState<string | null>(
    null
  );
  const [activeQuickGuide, setActiveQuickGuide] =
    useState<PracticeTaskGuide | null>(null);

  const practiceSectionRef = useRef<HTMLElement | null>(null);

  const pendingTasks = useMemo(
    () => getStudentPendingTasks(currentStudent),
    [currentStudent]
  );

  const handleJumpToPendingTask = () => {
    const target = pendingTasks[0];
    if (!target) return;
    const key = `L${target.level}-S${target.stepIndex}`;
    setViewingLevel(target.level);
    setHighlightedTaskKey(key);
    window.setTimeout(() => {
      const el = document.getElementById(`task-card-${key}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        practiceSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    }, 80);
    window.setTimeout(() => setHighlightedTaskKey(null), 2400);
  };

  // Sync viewing level when student's active level changes (e.g. after mentor verification)
  useEffect(() => {
    setViewingLevel(studentActiveLevel);
  }, [studentActiveLevel]);

  const displayedLevel = getLevelMeta(viewingLevel);
  const activeLevelMeta = getLevelMeta(studentActiveLevel);
  const batchSlot = SUNDAY_SCHEDULE.find((slot) =>
    user.batch !== 'test' ? slot.batches.includes(user.batch) : false
  );

  const isPassing = activeScore >= PASSING_SCORE_THRESHOLD;
  const scoreGap = Math.max(0, PASSING_SCORE_THRESHOLD - activeScore);

  const occupiedInBatch = allStudents.filter((s) =>
    batchSlot
      ? batchSlot.batches.includes(s.batch)
      : user.batch !== 'test' && s.batch === user.batch
  ).length;

  const readyToVerifyAll = allStudents.filter(
    (s) => s.score >= PASSING_SCORE_THRESHOLD && !s.graduated
  ).length;

  const displayName = currentStudent?.name ?? user.name;
  const displayBatch =
    currentStudent?.batch !== undefined
      ? `Batch ${currentStudent.batch}`
      : user.batch === 'test'
        ? 'Mode Uji (Level 1–10)'
        : `Batch ${user.batch}`;
  const displayPc = currentStudent
    ? `PC-${String(currentStudent.pcNumber).padStart(2, '0')}`
    : isMentor
      ? 'Meja Mentor'
      : 'Belum ditetapkan';

  const bestTypingWpm =
    currentStudent?.bestTypingWpm ?? localTypingBest?.wpm ?? null;
  const bestTypingScore =
    currentStudent?.bestTypingScore ?? localTypingBest?.score ?? null;

  const typingModeLevel =
    isMentor || !currentStudent ? viewingLevel : studentActiveLevel;
  const isTypingScored = isTypingScoredLevel(typingModeLevel);

  const handleSaveTypingSession = (result: TypingSessionResult) => {
    if (currentStudent) {
      onSaveTypingScore(currentStudent.id, result);
    } else {
      setLocalTypingBest((prev) => ({
        wpm: Math.max(prev?.wpm ?? 0, result.wpm),
        score: Math.max(prev?.score ?? 0, result.score),
      }));
    }
  };

  const handleScrollToPractice = () => {
    practiceSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  // Read-only Mentor Verification Status Badge text & styling
  const verificationBadge = currentStudent?.graduated
    ? {
        label: 'Terverifikasi Lulus Semua Level (10/10) oleh Mentor',
        tone: 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300',
        icon: CheckCircle2,
      }
    : currentStudent && isPassing
      ? {
          label: `Siap Verifikasi Naik Level oleh Mentor — Skor ≥ ${PASSING_SCORE_THRESHOLD}% Terpenuhi`,
          tone: 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300',
          icon: ShieldCheck,
        }
      : {
          label: `Menunggu Verifikasi Mentor — Target Skor Minimal ${PASSING_SCORE_THRESHOLD}%`,
          tone: 'bg-amber-50/80 dark:bg-amber-950/25 border-amber-200/80 dark:border-[#E5B94C]/30 text-[#B45309] dark:text-[#E5B94C]',
          icon: Lock,
        };
  const VerificationIcon = verificationBadge.icon;

  return (
    <div className="space-y-8">
      {/* ===================================================================== */}
      {/* 1. BAGIAN PALING ATAS: BANNER PROGRESS LEVEL SISWA                    */}
      {/* ===================================================================== */}
      <section
        aria-label="Banner Progress Level Siswa"
        className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
              <span className="px-2.5 py-1 rounded-lg font-semibold bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.15] text-[#B91C1C] dark:text-[#E5B94C]">
                {displayBatch}
              </span>
              <span className="px-2.5 py-1 rounded-lg font-mono font-semibold bg-slate-100 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border border-slate-200/70 dark:border-white/[0.07]">
                {displayPc}
              </span>
              {currentStudent && (
                <span className="font-mono text-slate-500 dark:text-neutral-400">
                  {currentStudent.studentCode}
                </span>
              )}
              <span className="text-slate-400 dark:text-neutral-500">
                · {BATCH_TIME_MAP[user.batch]}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white text-balance">
              {displayName}
            </h1>

            <p className="text-sm text-slate-500 dark:text-neutral-400">
              {currentStudent?.graduated
                ? 'Selamat! Seluruh 10 Level Program Digital Evolution Academy telah lulus terverifikasi.'
                : `Level Saat Ini: Level ${studentActiveLevel} dari ${MAX_LEVEL} — ${activeLevelMeta.title}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Level Saat Ini Pill */}
            <div className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08]">
              <p className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">
                Level Aktif
              </p>
              <p className="text-lg font-bold font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
                {currentStudent?.graduated
                  ? 'Lulus 10/10'
                  : `Level ${studentActiveLevel} / ${MAX_LEVEL}`}
              </p>
            </div>

            {/* Rekap Singkat Skor Mengetik Tertinggi (WPM & Skor %) */}
            <div className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08]">
              <p className="text-[11px] font-medium text-slate-500 dark:text-neutral-400 flex items-center gap-1">
                <Keyboard className="w-3 h-3" />
                <span>
                  {isTypingScored
                    ? 'Skor Mengetik Tertinggi'
                    : 'Pemanasan Mengetik'}
                </span>
              </p>
              <p className="text-lg font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                {!isTypingScored ? (
                  <span className="text-sm font-semibold text-slate-600 dark:text-neutral-300">
                    Tutor Dasar (Tanpa Skor)
                  </span>
                ) : bestTypingWpm !== null && bestTypingScore !== null ? (
                  <>
                    {bestTypingWpm}{' '}
                    <span className="text-xs font-semibold text-slate-400">
                      WPM
                    </span>{' '}
                    <span className="text-slate-300 dark:text-neutral-600">
                      ·
                    </span>{' '}
                    <span className="text-[#C81E1E] dark:text-[#E5B94C]">
                      {bestTypingScore}%
                    </span>
                  </>
                ) : (
                  <span className="text-sm font-medium text-slate-400 dark:text-neutral-500">
                    Belum ada sesi
                  </span>
                )}
              </p>
            </div>

            {isMentor && (
              <button
                type="button"
                onClick={onOpenAddStudent}
                className="h-11 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" />
                <span>Input Data Siswa</span>
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar Kelulusan Level (Target Minimal 90%) */}
        <div className="pt-4 border-t border-slate-100 dark:border-white/[0.07] space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                {activeScore}%
              </span>
              <span className="text-xs text-slate-500 dark:text-neutral-400">
                Progress kelulusan Level {studentActiveLevel}
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums text-[#B45309] dark:text-[#E5B94C]">
              <Award className="w-3.5 h-3.5" />
              <span>Target Minimal {PASSING_SCORE_THRESHOLD}%</span>
            </span>
          </div>

          <div className="relative h-3 w-full rounded-full bg-slate-100 dark:bg-[#131314]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isPassing
                  ? 'bg-[#C48A14] dark:bg-[#E5B94C]'
                  : 'bg-[#C81E1E] dark:bg-[#EF5350]'
              }`}
              style={{ width: `${Math.min(100, activeScore)}%` }}
            />
            <div
              className="absolute -top-1 -bottom-1 w-0.5 bg-slate-900/60 dark:bg-white/75 rounded-full"
              style={{ left: `${PASSING_SCORE_THRESHOLD}%` }}
              title={`Ambang batas lulus ${PASSING_SCORE_THRESHOLD}%`}
            />
          </div>

          <p className="text-xs font-medium">
            {!currentStudent ? (
              <span className="text-slate-500 dark:text-neutral-400">
                Mulai sesi pemanasan mengetik 10 menit di bawah, lalu lanjutkan ke materi praktik.
              </span>
            ) : currentStudent.graduated ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Seluruh 10 Level telah terverifikasi lulus oleh Mentor.
              </span>
            ) : isPassing ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Skor memenuhi target minimal ≥{PASSING_SCORE_THRESHOLD}% — siap diverifikasi naik ke Level{' '}
                {Math.min(MAX_LEVEL, currentStudent.level + 1)} oleh Mentor.
              </span>
            ) : (
              <span className="text-slate-500 dark:text-neutral-400 tabular-nums">
                Butuh +{scoreGap}% lagi untuk mencapai target kelulusan level 90%.
              </span>
            )}
          </p>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* BANNER PERINGATAN PENDING MINGGU LALU (Hanya tampil jika ada pending)  */}
      {/* ===================================================================== */}
      {pendingTasks.length > 0 && (
        <section
          role="alert"
          aria-label="Peringatan Tugas Pending Minggu Lalu"
          className="rounded-2xl bg-amber-50/95 dark:bg-amber-950/30 border border-amber-300/90 dark:border-amber-500/40 p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-500/20 border border-amber-300/70 dark:border-amber-500/35 text-[#B45309] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1.5 min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-[#92400E] dark:text-[#FCD34D]">
                  Perhatian: Kamu Memiliki Tugas Pending dari Minggu Lalu
                </h2>
                <p className="text-xs sm:text-sm text-[#92400E]/90 dark:text-amber-200/85">
                  Selesaikan dan kirim tugas tertunda di bawah ini sebelum melanjutkan ke materi baru:
                </p>
                <ul className="space-y-1 pt-1">
                  {pendingTasks.map((pt) => (
                    <li
                      key={`pending-${pt.level}-${pt.stepIndex}`}
                      className="text-xs font-medium text-[#78350F] dark:text-amber-100 flex items-start gap-2"
                    >
                      <span className="font-mono font-bold text-[#B45309] dark:text-[#E5B94C] shrink-0">
                        • Level {pt.level} — Tugas {pt.stepIndex + 1}:
                      </span>
                      <span className="truncate">{pt.taskText}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={handleJumpToPendingTask}
              className="h-11 px-5 rounded-xl bg-[#D97706] hover:bg-[#B45309] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-center"
            >
              <span>Selesaikan Tugas Pending Sekarang</span>
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* 2. BAGIAN KEDUA: SESI PEMANASAN MENGETIK 10 JARI (10 MENIT PERTAMA)    */}
      {/* ===================================================================== */}
      <TypingWarmupSection
        studentLevel={typingModeLevel}
        studentName={displayName}
        isStudentLinked={Boolean(currentStudent)}
        onTypingStart={() => {
          if (currentStudent) {
            onTypingStart(currentStudent.id);
          }
        }}
        onSaveSession={handleSaveTypingSession}
        onProceedToPractice={handleScrollToPractice}
      />

      {/* ===================================================================== */}
      {/* 3. BAGIAN KETIGA: RUANG MATERI & LATIHAN PRAKTIK (TANPA CHECKLIST)    */}
      {/* ===================================================================== */}
      <section
        id="materi-praktik-section"
        ref={practiceSectionRef}
        aria-labelledby="materi-praktik-heading"
        className="scroll-mt-24 bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-7"
      >
        {/* Level 1–10 Quick Selector Strip */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-500 dark:text-neutral-400">
              Ruang Materi & Latihan Praktik (Level 1–10)
            </span>
            <span className="text-slate-400 dark:text-neutral-500 tabular-nums">
              Level 1–5: Link Salinan Drive (/copy) · Level 6–10: Segera Hadir
            </span>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Pilih Level Praktik"
          >
            {CURRICULUM_LEVELS.map((lvl) => {
              const selected = lvl.level === viewingLevel;
              const isStudentCurrent = lvl.level === studentActiveLevel;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setViewingLevel(lvl.level)}
                  className={`h-9 px-3.5 rounded-xl text-xs font-semibold font-mono tabular-nums border transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                      : isStudentCurrent
                        ? 'bg-white dark:bg-[#1E1F20] text-[#C81E1E] dark:text-[#E5B94C] border-[#C81E1E]/40 dark:border-[#E5B94C]/45'
                        : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  L{lvl.level}
                  {isStudentCurrent ? ' · Aktif' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active/Selected Level Header (Tanpa Tombol Buka Lembar Praktik) */}
        <div className="pt-2 border-t border-slate-100 dark:border-white/[0.07]">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-slate-500 dark:text-neutral-400">
              <span className="font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
                Level {displayedLevel.level} / {MAX_LEVEL}
              </span>
              <span aria-hidden="true">·</span>
              <span>{displayedLevel.semesterTag}</span>
              <span aria-hidden="true">·</span>
              <span>{displayedLevel.toolName}</span>
            </div>
            <h2
              id="materi-praktik-heading"
              className="text-xl sm:text-2xl font-bold tracking-tight text-[#1E293B] dark:text-white"
            >
              {displayedLevel.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 max-w-3xl">
              {displayedLevel.summarySkill}
            </p>
          </div>
        </div>

        {/* Panduan Langkah Praktik per Tugas + Tombol "Kerjakan" (Tanpa Centang Siswa) */}
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#1E293B] dark:text-white">
              Panduan Langkah Praktik (Level {displayedLevel.level})
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-neutral-500">
              {(displayedLevel.practiceTasks ?? displayedLevel.practiceSteps).length} tugas praktik
            </span>
          </div>

          <ol className="space-y-3.5">
            {(
              displayedLevel.practiceTasks ??
              displayedLevel.practiceSteps.map<PracticeTaskItem>((step) => ({
                text: step,
                mode: displayedLevel.practiceUrl ? 'drive' : 'local',
                submissionType: 'url',
                driveCopyUrl: displayedLevel.practiceUrl,
              }))
            ).map((task, idx) => {
              const hasDriveCopyUrl =
                task.mode === 'drive' && Boolean(task.driveCopyUrl);
              const taskKey = `L${displayedLevel.level}-S${idx}`;
              const submission =
                currentStudent?.taskSubmissions?.[taskKey] ??
                localSubmissions[taskKey];
              const normalizedStatus = normalizeTaskStatus(submission?.status);

              const answerValue =
                answerDrafts[taskKey] ?? submission?.answerText ?? '';
              const urlValue = urlDrafts[taskKey] ?? submission?.workUrl ?? '';
              const taskError = submissionErrors[taskKey];
              const isHighlighted = highlightedTaskKey === taskKey;

              const handleRecordStart = () => {
                if (currentStudent) {
                  onStartTask(currentStudent.id, {
                    level: displayedLevel.level,
                    stepIndex: idx,
                    taskText: task.text,
                  });
                } else {
                  const now = new Date().toISOString();
                  setLocalSubmissions((prev) => {
                    const cur = normalizeTaskStatus(prev[taskKey]?.status);
                    const nextStatus =
                      cur === 'siap_dinilai' ||
                      cur === 'lulus' ||
                      cur === 'pending_minggu_lalu'
                        ? cur
                        : 'sedang_dikerjakan';
                    return {
                      ...prev,
                      [taskKey]: {
                        level: displayedLevel.level,
                        stepIndex: idx,
                        taskText: task.text,
                        status: nextStatus,
                        startedAt: prev[taskKey]?.startedAt ?? now,
                        submittedAt: prev[taskKey]?.submittedAt,
                        answerText: prev[taskKey]?.answerText,
                        workUrl: prev[taskKey]?.workUrl,
                      },
                    };
                  });
                }
              };

              const handleSaveAnswerText = () => {
                const trimmed = answerValue.trim();
                if (!trimmed) {
                  setSubmissionErrors((prev) => ({
                    ...prev,
                    [taskKey]: 'Tulis jawaban atau refleksi terlebih dahulu.',
                  }));
                  return;
                }
                setSubmissionErrors((prev) => {
                  const next = { ...prev };
                  delete next[taskKey];
                  return next;
                });

                if (currentStudent) {
                  onSubmitTaskWork(currentStudent.id, {
                    level: displayedLevel.level,
                    stepIndex: idx,
                    taskText: task.text,
                    answerText: trimmed,
                  });
                } else {
                  const now = new Date().toISOString();
                  setLocalSubmissions((prev) => ({
                    ...prev,
                    [taskKey]: {
                      level: displayedLevel.level,
                      stepIndex: idx,
                      taskText: task.text,
                      status: 'siap_dinilai',
                      startedAt: prev[taskKey]?.startedAt ?? now,
                      submittedAt: now,
                      answerText: trimmed,
                      workUrl: prev[taskKey]?.workUrl,
                    },
                  }));
                }
              };

              const handleSendWorkUrl = () => {
                const trimmedUrl = urlValue.trim();
                if (!trimmedUrl || !/^https?:\/\/\S+/i.test(trimmedUrl)) {
                  setSubmissionErrors((prev) => ({
                    ...prev,
                    [taskKey]:
                      'Masukkan tautan hasil karya yang valid (diawali https:// atau http://).',
                  }));
                  return;
                }
                setSubmissionErrors((prev) => {
                  const next = { ...prev };
                  delete next[taskKey];
                  return next;
                });

                if (currentStudent) {
                  onSubmitTaskWork(currentStudent.id, {
                    level: displayedLevel.level,
                    stepIndex: idx,
                    taskText: task.text,
                    workUrl: trimmedUrl,
                  });
                } else {
                  const now = new Date().toISOString();
                  setLocalSubmissions((prev) => ({
                    ...prev,
                    [taskKey]: {
                      level: displayedLevel.level,
                      stepIndex: idx,
                      taskText: task.text,
                      status: 'siap_dinilai',
                      startedAt: prev[taskKey]?.startedAt ?? now,
                      submittedAt: now,
                      answerText: prev[taskKey]?.answerText,
                      workUrl: trimmedUrl,
                    },
                  }));
                }
              };

              return (
                <li
                  id={`task-card-${taskKey}`}
                  key={`${displayedLevel.id}-step-${idx}`}
                  className={`p-4 rounded-xl border space-y-3 transition-all duration-200 ${
                    isHighlighted
                      ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-400 dark:border-[#E5B94C] ring-2 ring-amber-400/40 dark:ring-[#E5B94C]/40'
                      : normalizedStatus === 'pending_minggu_lalu'
                        ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-300/80 dark:border-amber-500/35'
                        : 'bg-slate-50/80 dark:bg-[#131314]/80 border-slate-200/70 dark:border-white/[0.06]'
                  }`}
                >
                  {/* Top Row: Step Number, Task Instruction, Status Pill & "Kerjakan" Button */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="mt-0.5 w-6 h-6 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-xs font-mono font-bold tabular-nums text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="space-y-1.5 min-w-0">
                        <p className="text-sm leading-relaxed text-[#1E293B] dark:text-[#E3E3E3]">
                          {task.text}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium tabular-nums">
                          {normalizedStatus === 'lulus' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/30">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Lulus Terverifikasi (≥90%)</span>
                            </span>
                          ) : normalizedStatus === 'pending_minggu_lalu' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/50 text-[#B45309] dark:text-[#FCD34D] border border-amber-300/80 dark:border-amber-500/40 font-semibold">
                              <AlertTriangle className="w-3 h-3" />
                              <span>Pending Minggu Lalu — Segera Selesaikan</span>
                            </span>
                          ) : normalizedStatus === 'siap_dinilai' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/30">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>
                                Siap Dinilai · Selesai {formatClockTime(submission?.submittedAt)}
                              </span>
                            </span>
                          ) : normalizedStatus === 'sedang_dikerjakan' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/35 text-[#B45309] dark:text-[#E5B94C] border border-amber-200/80 dark:border-[#E5B94C]/30">
                              <Clock className="w-3 h-3" />
                              <span>
                                Sedang Dikerjakan · Mulai {formatClockTime(submission?.startedAt)}
                              </span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-[#1E1F20] text-slate-400 dark:text-neutral-500 border border-slate-200/80 dark:border-white/[0.07]">
                              <span>Belum Mulai</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {hasDriveCopyUrl && task.driveCopyUrl ? (
                      <a
                        href={task.driveCopyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleRecordStart}
                        className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 self-end sm:self-center"
                      >
                        <span>Kerjakan</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          handleRecordStart();
                          setActiveQuickGuide(
                            task.quickGuide ?? {
                              title: `Panduan Langkah ${idx + 1} — Level ${displayedLevel.level}`,
                              subtitle: displayedLevel.toolName,
                              steps: [task.text],
                            }
                          );
                        }}
                        className="h-9 px-4 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/15 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-[#1E293B] dark:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-end sm:self-center"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                        <span>Kerjakan</span>
                      </button>
                    )}
                  </div>

                  {/* Compact Internal Workspace Area (Answer Text &/or Work URL) */}
                  <div className="sm:pl-9 pt-2.5 border-t border-slate-200/60 dark:border-white/[0.06] space-y-2.5">
                    {(task.submissionType === 'text' ||
                      task.submissionType === 'both') && (
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2">
                        <div className="flex-1">
                          <label
                            htmlFor={`${taskKey}-answer`}
                            className="block text-[11px] font-semibold text-slate-500 dark:text-neutral-400 mb-1"
                          >
                            <span className="inline-flex items-center gap-1">
                              <MessageSquareText className="w-3 h-3" />
                              <span>Jawaban / Refleksi / Prompt Siswa</span>
                            </span>
                          </label>
                          <textarea
                            id={`${taskKey}-answer`}
                            rows={2}
                            value={answerValue}
                            onChange={(e) =>
                              setAnswerDrafts((prev) => ({
                                ...prev,
                                [taskKey]: e.target.value,
                              }))
                            }
                            placeholder={
                              task.submissionPlaceholder ??
                              'Tulis jawaban, refleksi, atau prompt Anda di sini...'
                            }
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C] resize-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleSaveAnswerText}
                          className="h-9 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white/[0.12] dark:hover:bg-white/[0.2] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Send className="w-3 h-3" />
                          <span>Simpan Jawaban</span>
                        </button>
                      </div>
                    )}

                    {(task.submissionType === 'url' ||
                      task.submissionType === 'both') && (
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2">
                        <div className="flex-1">
                          <label
                            htmlFor={`${taskKey}-url`}
                            className="block text-[11px] font-semibold text-slate-500 dark:text-neutral-400 mb-1"
                          >
                            <span className="inline-flex items-center gap-1">
                              <Link2 className="w-3 h-3" />
                              <span>URL Hasil Karya (Google Drive / Workspace / Canva / Sites)</span>
                            </span>
                          </label>
                          <input
                            id={`${taskKey}-url`}
                            type="url"
                            value={urlValue}
                            onChange={(e) =>
                              setUrlDrafts((prev) => ({
                                ...prev,
                                [taskKey]: e.target.value,
                              }))
                            }
                            placeholder={
                              task.submissionType === 'url' &&
                              task.submissionPlaceholder
                                ? task.submissionPlaceholder
                                : 'https://docs.google.com/... atau https://drive.google.com/...'
                            }
                            className="w-full h-9 px-3 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleSendWorkUrl}
                          className="h-9 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white/[0.12] dark:hover:bg-white/[0.2] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Send className="w-3 h-3" />
                          <span>Kirim Link ke Mentor</span>
                        </button>
                      </div>
                    )}

                    {taskError && (
                      <p
                        role="alert"
                        className="text-[11px] font-medium text-[#C81E1E] dark:text-[#FCA5A5]"
                      >
                        {taskError}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Badge Status Verifikasi Mentor (Read-Only bagi Siswa) */}
        <div className="pt-4 border-t border-slate-100 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div
              role="status"
              aria-readonly="true"
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold select-none ${verificationBadge.tone}`}
            >
              <VerificationIcon className="w-4 h-4 shrink-0" />
              <span>{verificationBadge.label}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Kelulusan level dan pembaruan skor sepenuhnya divalidasi oleh Mentor melalui Panel Mentor.
            </p>
          </div>

          {isMentor && (
            <button
              type="button"
              onClick={onOpenMentorPanel}
              className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] text-xs font-semibold text-[#1E293B] dark:text-neutral-200 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              Validasi di Panel Mentor →
            </button>
          )}
        </div>
      </section>

      {/* Secondary Context Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Jadwal Sesi Minggu
            </p>
            <p className="text-sm font-semibold font-mono tabular-nums text-[#1E293B] dark:text-white">
              {batchSlot ? batchSlot.time : '13.00–14.00'} WIB
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSchedule}
            aria-label="Lihat jadwal batch"
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#131314] text-slate-500 dark:text-neutral-400 hover:text-[#1E293B] dark:hover:text-white flex items-center justify-center cursor-pointer"
          >
            <Clock className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              {isMentor ? 'Terisi di Sesi Ini' : 'Nomor PC Lab'}
            </p>
            <p className="text-sm font-semibold font-mono tabular-nums text-[#1E293B] dark:text-white">
              {isMentor
                ? `${occupiedInBatch} / ${MAX_LAB_PC} PC`
                : currentStudent
                  ? `PC-${String(currentStudent.pcNumber).padStart(2, '0')} (Maks. ${MAX_LAB_PC})`
                  : 'Belum ditetapkan'}
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#131314] text-slate-500 dark:text-neutral-400 flex items-center justify-center">
            <Monitor className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              {isMentor ? 'Total Siswa & Siap Lulus' : 'Mentor Pendamping'}
            </p>
            <p className="text-sm font-semibold tabular-nums text-[#1E293B] dark:text-white">
              {isMentor
                ? `${allStudents.length} Siswa · ${readyToVerifyAll} Siap ≥90%`
                : batchSlot
                  ? batchSlot.mentorName
                  : 'Mentor Dimas'}
            </p>
          </div>
          <button
            type="button"
            onClick={isMentor ? onOpenMentorPanel : onOpenSchedule}
            aria-label={isMentor ? 'Buka Panel Mentor' : 'Lihat Mentor'}
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#131314] text-slate-500 dark:text-neutral-400 hover:text-[#C81E1E] dark:hover:text-[#E5B94C] flex items-center justify-center cursor-pointer"
          >
            <Users className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Modal Panduan Langkah Cepat (untuk tugas lokal tanpa file Drive / preview panduan) */}
      {activeQuickGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-guide-modal-title"
          onClick={() => setActiveQuickGuide(null)}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] p-6 sm:p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.15] text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </span>
                <div>
                  <h3
                    id="quick-guide-modal-title"
                    className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug"
                  >
                    {activeQuickGuide.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                    {activeQuickGuide.subtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveQuickGuide(null)}
                aria-label="Tutup panduan cepat"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-2.5">
              {activeQuickGuide.steps.map((guideStep, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06]"
                >
                  <span className="mt-0.5 w-5 h-5 rounded-md bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-[11px] font-mono font-bold tabular-nums text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-xs sm:text-sm leading-relaxed text-[#1E293B] dark:text-[#E3E3E3]">
                    {guideStep}
                  </span>
                </li>
              ))}
            </ol>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                Setelah selesai mempraktikkan, minta Mentor memeriksa hasil di PC Anda.
              </p>
              <div className="flex items-center gap-2 ml-auto">
                {activeQuickGuide.appUrl && (
                  <a
                    href={activeQuickGuide.appUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <span>{activeQuickGuide.appLabel ?? 'Buka Aplikasi'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveQuickGuide(null)}
                  className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-white/[0.04] cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
