import React, { Suspense, lazy, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Crown,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Hand,
  Keyboard,
  Languages,
  Lock,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { EccQuickGuideInitialTab } from './EccQuickGuideModal';

const EccQuickGuideModal = lazy(() => import('./EccQuickGuideModal'));
import {
  ACCELERATE_VIP_MODULES,
  VIP_FINAL_RUBRIC,
  VIP_MODULE_COUNT,
  VIP_SYLLABUS_24,
  VIP_WORKBOOK_DOWNLOAD_URL,
  getVipModuleMeta,
  isVipModuleUnlockedForStudent,
  normalizeVipProgress,
} from '../data/accelerateVipData';
import { DAILY_ENGLISH_CONVERSATIONS } from '../data/englishConversationsData';
import { BOOK_MENU_STATIC_COUNTS } from '../data/libraryData';
import {
  BATCH_TIME_MAP,
  ONLINE_BATCH_NUMBER,
  formatBatchLabel,
} from '../data/mockData';
import { TypingProgressPanel } from './TypingProgressPanel';
import {
  AccelerateVipModuleNumber,
  AuthUser,
  LabMenu,
  StudentRecord,
  VipScreenTimeSettings,
} from '../types/lms';
import { DEFAULT_VIP_SCREEN_TIME_SETTINGS } from '../utils/screenTimeGuard';
import { getLocalDateKey } from '../utils/taskStatus';

interface AccelerateVipDashboardViewProps {
  user: AuthUser;
  currentStudent: StudentRecord | null;
  vipScreenTimeSettings?: VipScreenTimeSettings;
  screenTimeActiveMinutes?: number;
  screenTimeContinuousMinutes?: number;
  onOpenMenu: (menu: LabMenu) => void;
  onOpenModule?: (moduleNumber: AccelerateVipModuleNumber) => void;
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

export const AccelerateVipDashboardView: React.FC<
  AccelerateVipDashboardViewProps
> = ({
  user,
  currentStudent,
  vipScreenTimeSettings = DEFAULT_VIP_SCREEN_TIME_SETTINGS,
  screenTimeActiveMinutes = 0,
  screenTimeContinuousMinutes = 0,
  onOpenMenu,
  onOpenModule,
  onRequestMentorHelp,
}) => {
  const [helpSentNotice, setHelpSentNotice] = useState(false);
  const [syllabusOpen, setSyllabusOpen] = useState(false);
  const [quickGuideModal, setQuickGuideModal] = useState<{
    open: boolean;
    tab: EccQuickGuideInitialTab;
  }>({ open: false, tab: 'simulations' });

  const studentName = currentStudent?.name ?? user.name;
  const studentCode = currentStudent?.studentCode ?? 'IDS-VIP';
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
    () => normalizeVipProgress(currentStudent),
    [currentStudent]
  );
  const activeMeta = getVipModuleMeta(progress.activeModule);

  const todayTypingKey = `VIP-DAY-${getLocalDateKey()}`;
  const typingDoneToday = Boolean(
    currentStudent?.typingCompletedKeys?.includes(todayTypingKey)
  );
  const bestWpm = Math.round(currentStudent?.bestTypingWpm ?? 0);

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

  const scheduleLabel = isOnlineStudent
    ? BATCH_TIME_MAP[ONLINE_BATCH_NUMBER]
    : BATCH_TIME_MAP[studentBatch as keyof typeof BATCH_TIME_MAP] ??
      'Sesuai Jadwal Batch';

  const handleQuickMentorHelp = () => {
    if (!currentStudent || !onRequestMentorHelp) return;
    onRequestMentorHelp(currentStudent.id, {
      code: activeMeta.code,
      taskTitle: activeMeta.title,
      note: 'Permintaan pendampingan Mentor (Accelerate VIP)',
    });
    setHelpSentNotice(true);
    window.setTimeout(() => setHelpSentNotice(false), 3500);
  };

  const openWorkspaceModule = (modNum: AccelerateVipModuleNumber) => {
    if (onOpenModule) {
      onOpenModule(modNum);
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
            <Crown className="w-3.5 h-3.5" />
            <span>Accelerate VIP · Spreadsheet Mastery (12 Modul)</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1E293B] dark:text-white mt-0.5">
            Student Dashboard · Accelerate VIP
          </h1>
          <p className="text-xs text-slate-500 dark:text-neutral-400">
            Tanpa sistem level — mulai sesi dengan mengetik 10 menit, lihat rumus acuan di web, lalu praktik langsung di Spreadsheet Anda sampai tuntas 100%.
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

      {/* Hero Profile + Progress Bar + 1 Sertifikat VIP */}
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

          <div className="min-w-0 flex-1 space-y-2">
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
                {formatBatchLabel(studentBatch)} · {pcLabel} ·{' '}
                {currentStudent?.schoolOrigin || 'Accelerate VIP'}
              </span>
            </p>

            {/* Progress Bar 0% - 100% */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="text-slate-600 dark:text-neutral-300">
                  Progress Modul: {progress.completedCount} / {VIP_MODULE_COUNT} Selesai
                </span>
                <span className="font-mono font-bold text-[#B45309] dark:text-[#E5B94C]">
                  {progress.progressPct}%
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C81E1E] via-[#D97706] to-[#E5B94C] transition-all duration-300"
                  style={{ width: `${progress.progressPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 dark:bg-[#E5B94C]/15 border border-[#E5B94C]/40 text-[11px] font-bold text-[#92400E] dark:text-[#E5B94C]">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>
                  {progress.graduated
                    ? 'Seluruh 12 Modul Tuntas!'
                    : `Modul Aktif: ${activeMeta.code} · ${activeMeta.shortTitle}`}
                </span>
              </span>

              <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-[11px] font-mono text-slate-700 dark:text-neutral-200">
                Best Typing: <strong>{bestWpm} WPM</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Right Half: 1 Sertifikat Kelulusan + Quick Actions */}
        <div className="lg:col-span-5 lg:border-l border-slate-200/80 dark:border-white/[0.08] lg:pl-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#C48A14] dark:text-[#E5B94C]" />
              <span>Sertifikat Kelulusan Accelerate VIP</span>
            </span>
            <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
              {progress.graduated ? '1 / 1 Terbit' : '0 / 1 Terbit'}
            </span>
          </div>

          <div
            className={`rounded-xl border p-3 ${
              progress.graduated
                ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300/80 dark:border-emerald-500/35'
                : 'bg-slate-50 dark:bg-[#131314] border-slate-200/80 dark:border-white/10'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                  {progress.graduated
                    ? 'Lulus & Bersertifikat Resmi'
                    : 'Terkunci hingga Modul 12 Lulus'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-neutral-400 mt-0.5">
                  {progress.graduated && typeof progress.certificateScore === 'number'
                    ? `Nilai Akhir Tugas Komprehensif: ${progress.certificateScore}%`
                    : 'Selesaikan Modul 1–11 lalu lulus Tugas Akhir (10 Misi) ≥ 90%'}
                </p>
              </div>
              {progress.graduated ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              ) : (
                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={VIP_WORKBOOK_DOWNLOAD_URL}
              download="IDS-Accelerate-Kurikulum-Latihan-Spreadsheet-Siswa.xlsx"
              className="flex-1 h-9 px-3 rounded-xl bg-[#0D274A] hover:bg-[#133666] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Workbook (.xlsx)</span>
            </a>
            <button
              type="button"
              onClick={() => onOpenMenu('certificates')}
              className="h-9 px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#131314] text-xs font-semibold text-slate-700 dark:text-neutral-200 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] cursor-pointer"
            >
              Cek Sertifikat
            </button>
          </div>
        </div>
      </section>

      {/* Banner Latihan Harian: Mengetik 10 Menit + Buka Modul */}
      <section className="rounded-2xl border border-amber-300/60 dark:border-[#E5B94C]/30 bg-gradient-to-r from-amber-50 via-white to-sky-50 dark:from-[#231C12] dark:via-[#1A1E26] dark:to-[#121D2B] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              typingDoneToday
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-500/15 text-[#B45309] dark:text-[#E5B94C]'
            }`}
          >
            <Keyboard className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#1E293B] dark:text-white">
              {typingDoneToday
                ? 'Pemanasan Mengetik 10 Menit Hari Ini Selesai ✓'
                : 'Langkah 1 Sesi Hari Ini: Mengetik 10 Menit'}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-neutral-300 mt-0.5 leading-relaxed">
              {typingDoneToday
                ? `Lanjutkan membaca rumus & praktik ${activeMeta.code} (${activeMeta.shortTitle}) di Google Sheets / Excel Anda.`
                : 'Setiap login harian diawali latihan mengetik 10 menit terlebih dahulu sebelum masuk ke panduan rumus & latihan spreadsheet.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openWorkspaceModule(progress.activeModule)}
          className="h-10 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <span>
            {typingDoneToday
              ? `Lanjut ${activeMeta.code}`
              : 'Mulai Mengetik 10 Menit & Latihan'}
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* Proteksi Screen Time Rumah (Standar Internasional WHO/AAP + Jeda Wajib) */}
      <section className="rounded-2xl border border-emerald-200/80 dark:border-emerald-500/25 bg-emerald-50/55 dark:bg-emerald-950/20 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#1E293B] dark:text-white">
              Proteksi Screen Time Rumah (Standar Internasional WHO &amp; AAP)
            </p>
            <p className="text-[11px] text-slate-600 dark:text-neutral-300 mt-0.5 leading-relaxed">
              {!vipScreenTimeSettings.enabled
                ? 'Timer jeda otomatis sedang dinonaktifkan sementara oleh Owner/Mentor. Tetap jaga jarak mata & istirahat berkala.'
                : vipScreenTimeSettings.workBlockMinutes > 0 &&
                    vipScreenTimeSettings.mandatoryBreakMinutes > 0
                  ? `Setiap ${vipScreenTimeSettings.workBlockMinutes} menit aktif online diwajibkan jeda ${vipScreenTimeSettings.mandatoryBreakMinutes} menit + pengingat mata 20-20-20 tiap ${vipScreenTimeSettings.eyeReminderIntervalMinutes} menit (batas aman ${vipScreenTimeSettings.dailyMaxMinutes} menit/hari).`
                  : `Aturan WHO/AAP aktif: pengingat mata tiap ${vipScreenTimeSettings.eyeReminderIntervalMinutes} menit & batas aman ${vipScreenTimeSettings.dailyMaxMinutes} menit/hari.`}
            </p>
          </div>
        </div>
        {vipScreenTimeSettings.enabled && (
          <div className="flex flex-wrap items-center gap-2 shrink-0 text-[11px] font-mono">
            {vipScreenTimeSettings.workBlockMinutes > 0 && (
              <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#1A1E26] border border-emerald-200/80 dark:border-emerald-500/30 font-bold text-emerald-700 dark:text-emerald-300">
                Sesi: {screenTimeContinuousMinutes}/{vipScreenTimeSettings.workBlockMinutes}m
              </span>
            )}
            <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/10 font-semibold text-slate-700 dark:text-neutral-200">
              Harian: {screenTimeActiveMinutes}/{vipScreenTimeSettings.dailyMaxMinutes}m
            </span>
          </div>
        )}
      </section>

      {/* 12 Modul Kurikulum Grid (Berurutan, Terkunci sampai Modul Sebelumnya Lulus Mentor) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#1E293B] dark:text-white flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>12 Modul Praktik Spreadsheet (Urutan Berjenjang)</span>
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400">
              Lihat instruksi &amp; rumus yang dipakai di web, lalu praktikkan langsung di Google Sheets / Excel. Modul berikutnya terbuka otomatis setelah modul sebelumnya disahkan Mentor.
            </p>
          </div>

          <a
            href="https://sheets.new"
            target="_blank"
            rel="noopener noreferrer"
            className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1.5"
          >
            <span>Buka Google Sheets</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {ACCELERATE_VIP_MODULES.map((mod) => {
            const sub = progress.modules[mod.moduleNumber];
            const unlocked = isVipModuleUnlockedForStudent(
              mod.moduleNumber,
              progress
            );
            const passed = sub?.status === 'passed';
            const submitted = sub?.status === 'submitted';
            const needsRevision = sub?.status === 'needs_revision';
            const syncFailed = sub?.syncStatus === 'sync_failed';

            return (
              <article
                key={mod.code}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                  passed
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300/70 dark:border-emerald-500/30'
                    : unlocked
                      ? 'bg-white dark:bg-[#1A1E26] border-amber-300/80 dark:border-[#E5B94C]/40 shadow-xs'
                      : 'bg-slate-50/70 dark:bg-[#131314] border-slate-200/70 dark:border-white/[0.06] opacity-75'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-900/5 dark:bg-white/10 text-[10px] font-mono font-bold text-slate-700 dark:text-neutral-200">
                        {mod.code}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-neutral-400">
                        {mod.phase} · {mod.sessionLabel}
                      </span>
                    </div>

                    {passed ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                        Lulus ({sub?.score}%)
                      </span>
                    ) : !unlocked ? (
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                    ) : syncFailed ? (
                      <span className="px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-[10px] font-bold">
                        Sync Failed
                      </span>
                    ) : needsRevision ? (
                      <span className="px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-[10px] font-bold">
                        Revisi{typeof sub?.score === 'number' ? ` (${sub.score}%)` : ''}
                      </span>
                    ) : submitted ? (
                      <span className="px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 text-[10px] font-bold">
                        Review Mentor
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-[#B45309] dark:text-[#E5B94C] text-[10px] font-bold">
                        Aktif
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white leading-snug">
                      {mod.shortTitle}
                    </h3>
                    <p className="text-[11px] font-mono text-slate-400 dark:text-neutral-500 mt-0.5">
                      Sheet: {mod.sheetName}
                    </p>
                  </div>

                  <p className="text-[11px] text-slate-600 dark:text-neutral-300 line-clamp-2">
                    {mod.instructions[0]}
                  </p>

                  {mod.formulas.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {mod.formulas.slice(0, 2).map((f) => (
                        <span
                          key={f.label}
                          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-[10px] font-mono text-slate-600 dark:text-neutral-300 truncate max-w-full"
                        >
                          {f.syntax.split('|')[0].trim()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!unlocked}
                  onClick={() => openWorkspaceModule(mod.moduleNumber)}
                  className={`h-8 px-3 rounded-xl text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    !unlocked
                      ? 'bg-slate-200/70 dark:bg-white/[0.06] text-slate-400 cursor-not-allowed'
                      : passed
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                        : 'bg-[#C81E1E] hover:bg-[#B01818] text-white cursor-pointer'
                  }`}
                >
                  <span>
                    {!unlocked
                      ? `Terkunci (Luluskan Modul ${mod.moduleNumber - 1})`
                      : passed
                        ? 'Lihat Modul & Rumus ✓'
                        : submitted
                          ? 'Menunggu Verifikasi · Cek'
                          : 'Buka Rumus & Latihan'}
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Supporting Menu Links (English, Textbooks, Schedule) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <button
          type="button"
          onClick={() => onOpenMenu('english')}
          className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-4 text-left hover:border-sky-400 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-sky-600 dark:text-sky-400 mb-1.5">
            <Languages className="w-4 h-4" />
            <span className="text-[11px] font-mono font-bold">{englishScorePct}%</span>
          </div>
          <p className="text-xs font-bold text-[#1E293B] dark:text-white">
            English Interview Lab
          </p>
          <p className="text-[11px] text-slate-500 dark:text-neutral-400 mt-0.5">
            Latihan percakapan &amp; kesiapan wawancara
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenMenu('library')}
          className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-4 text-left hover:border-amber-400 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#B45309] dark:text-[#E5B94C] mb-1.5">
            <BookOpen className="w-4 h-4" />
            <span className="text-[11px] font-mono font-bold">{totalSmaBooks}</span>
          </div>
          <p className="text-xs font-bold text-[#1E293B] dark:text-white">
            SMA &amp; Referensi Digital
          </p>
          <p className="text-[11px] text-slate-500 dark:text-neutral-400 mt-0.5">
            Buku penunjang belajar SMA &amp; umum
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenMenu('schedule')}
          className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] p-4 text-left hover:border-emerald-400 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 mb-1.5">
            <CalendarClock className="w-4 h-4" />
            <span className="text-[11px] font-mono font-bold">
              {formatBatchLabel(studentBatch)}
            </span>
          </div>
          <p className="text-xs font-bold text-[#1E293B] dark:text-white">
            Jadwal Kelas Anda
          </p>
          <p className="text-[11px] text-slate-500 dark:text-neutral-400 mt-0.5 truncate">
            {scheduleLabel}
          </p>
        </button>
      </section>

      {/* Progres Latihan Mengetik */}
      <TypingProgressPanel
        student={currentStudent}
        targetWpmOverride={30}
        actionLabel="Mulai Mengetik 10m & Modul"
        onAction={() => openWorkspaceModule(progress.activeModule)}
      />

      {/* Collapsible Syllabus 24 Meetings + Rubric */}
      <section className="rounded-2xl bg-white dark:bg-[#1A1E26] border border-slate-200/80 dark:border-white/[0.08] overflow-hidden">
        <button
          type="button"
          onClick={() => setSyllabusOpen((prev) => !prev)}
          className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.02] cursor-pointer"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#1E293B] dark:text-white">
            <ClipboardCheck className="w-4 h-4 text-[#B45309] dark:text-[#E5B94C]" />
            <span>
              Peta Silabus 24 Pertemuan (6 Bulan) &amp; Rubrik Penilaian Proyek Akhir
            </span>
          </div>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400">
            {syllabusOpen ? 'Tutup ▲' : 'Lihat Detail ▼'}
          </span>
        </button>

        {syllabusOpen && (
          <div className="px-5 pb-5 space-y-5 border-t border-slate-100 dark:border-white/10 pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {VIP_FINAL_RUBRIC.map((r) => (
                <div
                  key={r.no}
                  className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#131314] p-3"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-[#1E293B] dark:text-white">{r.criteria}</span>
                    <span className="text-[#B45309] dark:text-[#E5B94C] font-mono">
                      {r.weightPct}%
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">
                    {r.indicator}
                  </p>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
              <table className="w-full text-left text-[11px] border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 font-semibold border-b border-slate-200 dark:border-white/10">
                    <th className="py-2 px-3">Bulan / Pertemuan</th>
                    <th className="py-2 px-3">Tingkat</th>
                    <th className="py-2 px-3">Sheet</th>
                    <th className="py-2 px-3">Topik Utama</th>
                    <th className="py-2 px-3">Output Evaluasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                  {VIP_SYLLABUS_24.map((item) => (
                    <tr key={item.meeting}>
                      <td className="py-2 px-3 font-semibold text-slate-800 dark:text-neutral-200 whitespace-nowrap">
                        {item.month} · {item.meeting}
                      </td>
                      <td className="py-2 px-3 whitespace-nowrap text-slate-600 dark:text-neutral-300">
                        {item.levelLabel}
                      </td>
                      <td className="py-2 px-3 font-mono text-[10px] text-[#B45309] dark:text-[#E5B94C] whitespace-nowrap">
                        {item.sheetName}
                      </td>
                      <td className="py-2 px-3 text-slate-700 dark:text-neutral-200">
                        {item.topic}
                      </td>
                      <td className="py-2 px-3 text-slate-500 dark:text-neutral-400">
                        {item.output}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Supplementary Quick Guide & Visual Hardware Simulator (ECC 2027) */}
      <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            <MonitorPlay className="w-3.5 h-3.5" />
            <span>Referensi Tambahan VIP · Opsional (Tidak Mempengaruhi Modul Wajib)</span>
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
