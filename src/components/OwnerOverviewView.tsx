import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  Hand,
  Lock,
  Megaphone,
  MessageSquare,
  Monitor,
  Send,
  ShieldCheck,
  Trash2,
  Unlock,
  Users,
} from 'lucide-react';
import {
  BATCH_TIME_MAP,
  MAX_LAB_PC,
  ONLINE_BATCH_NUMBER,
  PASSING_SCORE_THRESHOLD,
  REGISTRATION_QUOTA_MAX,
  formatBatchLabel,
} from '../data/mockData';
import {
  ApplicantRecord,
  BatchNumber,
  ChatRoomMessage,
  LabAttentionState,
  StudentRecord,
  VipScreenTimePreset,
  VipScreenTimeSettings,
} from '../types/lms';
import {
  DEFAULT_VIP_SCREEN_TIME_SETTINGS,
  getVipScreenTimePresetConfig,
} from '../utils/screenTimeGuard';
import {
  getStudentLevelTaskSummary,
  getStudentTaskSubmissionsList,
} from '../utils/taskStatus';

const OWNER_BATCHES: BatchNumber[] = [1, 2, 3, 4, 5, 6, 7, 8];
const OCCUPANCY_BATCHES: BatchNumber[] = [
  ...OWNER_BATCHES,
  ONLINE_BATCH_NUMBER,
];

interface OwnerOverviewViewProps {
  students: StudentRecord[];
  applicants: ApplicantRecord[];
  forumMessages?: ChatRoomMessage[];
  allowNewRegistration: boolean;
  labAttention: LabAttentionState;
  vipScreenTimeSettings?: VipScreenTimeSettings;
  onUpdateVipScreenTimeSettings?: (next: VipScreenTimeSettings) => void;
  onToggleLabAttention: (customMessage?: string) => void;
  onUpdateLabAttentionMessage?: (message: string) => void;
  onToggleAllowRegistration: () => void;
  onOpenApplicants: () => void;
  onOpenMentorPanel: (batch?: BatchNumber | 'all') => void;
  onReplyForumMessage?: (text: string) => void;
  onDeleteForumMessage?: (messageId: string) => void;
  onVerifyStudentTask?: (
    studentId: string,
    level: number,
    stepIndex: number
  ) => void;
  onVerifyGraduation?: (studentId: string) => void;
  onResolveMentorHelp?: (studentId: string) => void;
  onSetScore?: (studentId: string, nextScore: number) => void;
  onBatchSetScore?: (studentIds: string[], nextScore: number) => void;
}

export const OwnerOverviewView: React.FC<OwnerOverviewViewProps> = ({
  students,
  applicants,
  forumMessages = [],
  allowNewRegistration,
  labAttention,
  vipScreenTimeSettings = DEFAULT_VIP_SCREEN_TIME_SETTINGS,
  onUpdateVipScreenTimeSettings,
  onToggleLabAttention,
  onUpdateLabAttentionMessage,
  onToggleAllowRegistration,
  onOpenApplicants,
  onOpenMentorPanel,
  onReplyForumMessage,
  onDeleteForumMessage,
  onVerifyStudentTask,
  onVerifyGraduation,
  onResolveMentorHelp,
  onSetScore,
  onBatchSetScore,
}) => {
  const [forumReplyDraft, setForumReplyDraft] = useState('');
  const [liveMonitorBatch, setLiveMonitorBatch] = useState<BatchNumber>(1);
  const [batchScoreNotice, setBatchScoreNotice] = useState<string | null>(null);
  const [attentionDraft, setAttentionDraft] = useState(labAttention.message);
  const [vipScreenPanelOpen, setVipScreenPanelOpen] = useState(false);

  const handleSelectVipScreenPreset = (preset: VipScreenTimePreset) => {
    if (!onUpdateVipScreenTimeSettings) return;
    const base = getVipScreenTimePresetConfig(preset);
    onUpdateVipScreenTimeSettings({
      ...base,
      updatedAt: new Date().toISOString(),
      updatedBy: 'Owner',
    });
  };

  useEffect(() => {
    setAttentionDraft(labAttention.message);
  }, [labAttention.message]);

  const sortedForumMessages = useMemo(
    () =>
      [...forumMessages].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [forumMessages]
  );

  const handleSendForumReply = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = forumReplyDraft.trim();
    if (!cleaned || !onReplyForumMessage) return;
    onReplyForumMessage(cleaned);
    setForumReplyDraft('');
  };
  const pendingCount = useMemo(
    () =>
      applicants.filter((a) => (a.verificationStatus ?? 'pending') === 'pending')
        .length,
    [applicants]
  );
  const verifiedReadyCount = useMemo(
    () =>
      applicants.filter((a) => a.verificationStatus === 'verified').length,
    [applicants]
  );
  const readyToGraduate = useMemo(
    () =>
      students.filter((s) => getStudentLevelTaskSummary(s).canGraduateLevel),
    [students]
  );
  const helpRequested = useMemo(
    () => students.filter((s) => Boolean(s.helpRequest)),
    [students]
  );

  const onlineStudentsCount = useMemo(
    () => students.filter((s) => s.learningMode === 'online').length,
    [students]
  );
  const offlineStudentsCount = students.length - onlineStudentsCount;

  const upgradableScoreIds = useMemo(
    () => students.filter((s) => !s.graduated && s.score < 100).map((s) => s.id),
    [students]
  );

  const readyTaskQueue = useMemo(() => {
    const queue: {
      student: StudentRecord;
      level: number;
      stepIndex: number;
      taskText: string;
      captureDataUrl?: string;
    }[] = [];
    for (const stu of students) {
      const ready = getStudentTaskSubmissionsList(stu).filter(
        (t) => t.status === 'siap_dinilai'
      );
      ready.forEach((t) => {
        queue.push({
          student: stu,
          level: t.level,
          stepIndex: t.stepIndex,
          taskText: t.taskText,
          captureDataUrl: t.captureDataUrl,
        });
      });
    }
    return queue;
  }, [students]);

  const totalVerificationNeeded =
    readyTaskQueue.length +
    helpRequested.length +
    readyToGraduate.length +
    pendingCount;

  const batchPcSlots = useMemo(() => {
    const inBatch = students.filter((s) => s.batch === liveMonitorBatch);
    return Array.from({ length: MAX_LAB_PC }, (_, i) => {
      const pcNumber = i + 1;
      const occupant = inBatch.find((s) => s.pcNumber === pcNumber) ?? null;
      return { pcNumber, occupant };
    });
  }, [liveMonitorBatch, students]);

  return (
    <div className="space-y-6">
      {batchScoreNotice && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-2">
          <span>{batchScoreNotice}</span>
          <button
            type="button"
            onClick={() => setBatchScoreNotice(null)}
            className="text-[11px] underline cursor-pointer"
          >
            Close
          </button>
        </div>
      )}
      {helpRequested.length > 0 && (
        <div className="rounded-2xl border border-[#C81E1E]/40 dark:border-[#E5B94C]/45 bg-red-50/75 dark:bg-[#C81E1E]/[0.1] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
            {helpRequested.length} student{helpRequested.length > 1 ? 's' : ''} requesting Mentor help:{' '}
            <span className="text-[#1E293B] dark:text-white font-normal">
              {helpRequested
                .map(
                  (s) =>
                    `${s.name} (PC-${String(s.pcNumber).padStart(2, '0')} · ${s.helpRequest?.code})`
                )
                .join(', ')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onOpenMentorPanel('all')}
            className="h-8 px-3 rounded-lg bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <span>Open Mentor Panel</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
            IDS Command Center
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white">
            Owner Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          {upgradableScoreIds.length > 0 && (onBatchSetScore || onSetScore) && (
            <button
              type="button"
              onClick={() => {
                if (onBatchSetScore) {
                  onBatchSetScore(upgradableScoreIds, 100);
                } else {
                  upgradableScoreIds.forEach((id) => onSetScore?.(id, 100));
                }
                setBatchScoreNotice(
                  `Default score of 100% applied to ${upgradableScoreIds.length} active students.`
                );
              }}
              className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Set Default Score 100 ({upgradableScoreIds.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleLabAttention(attentionDraft)}
            aria-pressed={labAttention.active}
            title={
              labAttention.active
                ? 'Click to deactivate Attention mode and let students resume their work'
                : 'Click to send a live Attention pause screen to all students'
            }
            className={`h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              labAttention.active
                ? 'bg-[#C81E1E] hover:bg-[#B01818] text-white ring-2 ring-[#E5B94C]/70 shadow-lg shadow-[#C81E1E]/25'
                : 'bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/15 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-[#1E293B] dark:text-white'
            }`}
          >
            {labAttention.active && (
              <span className="w-2 h-2 rounded-full bg-[#FCD34D] animate-pulse" />
            )}
            <Megaphone className="w-3.5 h-3.5" />
            <span>{labAttention.active ? 'Attention ON · Resume' : 'Attention'}</span>
          </button>

          {onUpdateVipScreenTimeSettings && (
            <button
              type="button"
              onClick={() => setVipScreenPanelOpen((prev) => !prev)}
              aria-expanded={vipScreenPanelOpen}
              title="Pengaturan Screen Time Rumah untuk Dashboard Accelerate VIP"
              className={`h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                vipScreenPanelOpen
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/15 hover:border-emerald-500 text-[#1E293B] dark:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                VIP Screen Time:{' '}
                {vipScreenTimeSettings.enabled
                  ? vipScreenTimeSettings.workBlockMinutes > 0
                    ? `${vipScreenTimeSettings.workBlockMinutes}m / ${vipScreenTimeSettings.mandatoryBreakMinutes}m`
                    : `${vipScreenTimeSettings.dailyMaxMinutes}m/hari`
                  : 'Off'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleAllowRegistration}
            className={`h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              allowNewRegistration
                ? 'bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/15 text-[#1E293B] dark:text-white'
                : 'bg-[#E5B94C] hover:bg-[#D4A73A] text-[#131314]'
            }`}
          >
            {allowNewRegistration ? (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>Lock Registration</span>
              </>
            ) : (
              <>
                <Unlock className="w-3.5 h-3.5" />
                <span>Open Registration</span>
              </>
            )}
          </button>
        </div>
      </header>

      {labAttention.active && (
        <div className="rounded-2xl border border-[#C81E1E]/45 dark:border-[#E5B94C]/55 bg-red-50/80 dark:bg-[#C81E1E]/[0.12] px-4 sm:px-5 py-3.5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#C81E1E] dark:text-[#E5B94C]">
              <Megaphone className="w-4 h-4 shrink-0 animate-pulse" />
              <span>
                Attention Mode Active — Students are paused to listen to your explanation.
              </span>
            </div>
            <button
              type="button"
              onClick={() => onToggleLabAttention()}
              className="h-8 px-3 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold cursor-pointer self-start sm:self-auto shrink-0"
            >
              Resume Student Work
            </button>
          </div>
          {onUpdateLabAttentionMessage && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateLabAttentionMessage(attentionDraft);
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                maxLength={500}
                value={attentionDraft}
                onChange={(e) => setAttentionDraft(e.target.value)}
                placeholder="Optional custom attention message for students..."
                className="flex-1 h-9 px-3 rounded-xl bg-white dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
              />
              <button
                type="submit"
                className="h-9 px-3.5 rounded-xl bg-slate-900 dark:bg-white/15 hover:bg-slate-800 dark:hover:bg-white/25 text-white text-xs font-semibold cursor-pointer shrink-0"
              >
                Update Message
              </button>
            </form>
          )}
        </div>
      )}

      {vipScreenPanelOpen && onUpdateVipScreenTimeSettings && (
        <div className="rounded-2xl border border-emerald-300/70 dark:border-emerald-500/35 bg-emerald-50/75 dark:bg-emerald-950/25 px-4 sm:px-5 py-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>
                  Home Screen Time Guard · Dashboard Accelerate VIP (WHO, AAP &amp; AOA 20-20-20)
                </span>
              </p>
              <p className="text-[11px] text-slate-600 dark:text-neutral-300 mt-0.5">
                Berlaku otomatis untuk siswa Accelerate VIP saat belajar online dari rumah. Perubahan tersinkron real-time ke seluruh perangkat.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setVipScreenPanelOpen(false)}
              className="h-7 px-3 rounded-lg bg-white dark:bg-[#1A1E26] border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-slate-600 dark:text-neutral-300 cursor-pointer"
            >
              Tutup
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
            {(
              [
                {
                  preset: 'intl-60-15' as VipScreenTimePreset,
                  title: '60m Aktif → Jeda 15m (Disarankan)',
                  desc: 'Standar WHO/AAP + 20-20-20: tiap 60 menit wajib jeda 15 menit, pengingat mata tiap 20/40m, maks 120m/hari.',
                },
                {
                  preset: 'intl-50-10' as VipScreenTimePreset,
                  title: '50m Aktif → Jeda 10m (Ergonomis Ketat)',
                  desc: 'Siklus 50/10 ergonomis untuk fokus aman + pengingat 20-20-20 + maks 120m/hari.',
                },
                {
                  preset: 'who-aap-120' as VipScreenTimePreset,
                  title: 'WHO/AAP 120m Harian Saja',
                  desc: 'Pengingat break lunak menit 45 & 90, kunci 2 jam saat total pemakaian mencapai 120 menit/hari.',
                },
                {
                  preset: 'off' as VipScreenTimePreset,
                  title: 'Nonaktif (Pengawasan Mandiri)',
                  desc: 'Timer jeda otomatis dimatikan sementara untuk akun Accelerate VIP.',
                },
              ] as const
            ).map((opt) => {
              const active = vipScreenTimeSettings.preset === opt.preset;
              return (
                <button
                  key={opt.preset}
                  type="button"
                  onClick={() => handleSelectVipScreenPreset(opt.preset)}
                  className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-emerald-600 dark:border-emerald-400 bg-white dark:bg-[#1A1E26] ring-2 ring-emerald-500/25 shadow-xs'
                      : 'border-slate-200/90 dark:border-white/10 bg-white/70 dark:bg-[#131314] hover:border-emerald-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1E293B] dark:text-white">
                      {opt.title}
                    </span>
                    {active && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                        Aktif
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1 leading-relaxed">
                    {opt.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3 Executive KPI Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Active Students & Quota */}
        <div className="bg-white dark:bg-[#1A1E26] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                Active Students &amp; Quota
              </p>
              <p className="mt-1 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                {students.length}{' '}
                <span className="text-sm font-semibold text-slate-400 dark:text-neutral-500">
                  / {REGISTRATION_QUOTA_MAX} Quota
                </span>
              </p>
              <p className="mt-1 text-[11px] font-mono text-sky-600 dark:text-sky-400">
                {offlineStudentsCount} Offline · {onlineStudentsCount} Online
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#131314] text-slate-600 dark:text-[#E5B94C] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenMentorPanel('all')}
            className="text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] inline-flex items-center gap-1.5 hover:underline cursor-pointer self-start"
          >
            <span>Manage Student Data</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Card 2: New Applicants */}
        <div className="bg-white dark:bg-[#1A1E26] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                New Applicants
              </p>
              <p className="mt-1 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                {applicants.length}
              </p>
              <p className="mt-1 text-[11px] text-amber-600 dark:text-[#E5B94C]">
                {pendingCount} pending verification · {verifiedReadyCount} ready for batch
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-[#E5B94C]/15 text-[#B45309] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
              <ClipboardList className="w-5 h-5" />
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenApplicants}
            className="text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] inline-flex items-center gap-1.5 hover:underline cursor-pointer self-start"
          >
            <span>Verify &amp; Assign Batch</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Card 3: Ready for Level-Up */}
        <div className="bg-white dark:bg-[#1A1E26] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                Ready for Level-Up (≥ {PASSING_SCORE_THRESHOLD}%)
              </p>
              <p className="mt-1 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                {readyToGraduate.length}
              </p>
              <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                {readyToGraduate.length > 0
                  ? `${readyToGraduate.length} students ready to pass level`
                  : 'Monitor scores in Mentor Panel'}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenMentorPanel('all')}
            className="text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] inline-flex items-center gap-1.5 hover:underline cursor-pointer self-start"
          >
            <span>Check Student Graduation</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* MIDDLE ROW (60% Monitor Kursi Lab Live PC 01–10 / 40% Antrean Verifikasi & Panggilan Bantuan) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Kiri (7 cols): Monitor Kursi Lab Live */}
        <div className="xl:col-span-7 bg-white dark:bg-[#1A1E26] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                <Monitor className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#1E293B] dark:text-white">
                  Live Lab Seat Monitor (Batch {liveMonitorBatch} · PC 01–10)
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  Track real-time PC activity &amp; set score 100 directly from the seat map.
                </p>
              </div>
            </div>

            <select
              aria-label="Select PC Monitor Batch"
              value={liveMonitorBatch}
              onChange={(e) =>
                setLiveMonitorBatch(Number(e.target.value) as BatchNumber)
              }
              className="h-8 px-2.5 rounded-lg bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-semibold text-[#1E293B] dark:text-white"
            >
              {OWNER_BATCHES.map((b) => (
                <option key={b} value={b}>
                  Batch {b}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {batchPcSlots.map(({ pcNumber, occupant }) => {
              const pcLabel = `PC-${String(pcNumber).padStart(2, '0')}`;
              const isHelp = Boolean(occupant?.helpRequest);
              const isReady = occupant?.liveActivity?.kind === 'ready';
              return (
                <div
                  key={pcLabel}
                  className={`rounded-xl border p-3 flex flex-col justify-between gap-2 min-h-[108px] transition-colors ${
                    !occupant
                      ? 'bg-slate-50/50 dark:bg-[#131314]/50 border-dashed border-slate-200 dark:border-white/[0.06]'
                      : isHelp
                        ? 'bg-red-50/70 dark:bg-red-950/30 border-[#C81E1E] ring-1 ring-[#C81E1E]/40'
                        : isReady
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/70 dark:border-emerald-500/40'
                          : 'bg-slate-50/80 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.08]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-mono font-bold text-[#1E293B] dark:text-white">
                      {pcLabel}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        !occupant
                          ? 'bg-slate-300 dark:bg-neutral-600'
                          : isHelp
                            ? 'bg-[#C81E1E] animate-pulse'
                            : isReady
                              ? 'bg-emerald-500'
                              : 'bg-sky-500'
                      }`}
                    />
                  </div>

                  {occupant ? (
                    <>
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs font-bold text-[#1E293B] dark:text-white truncate">
                          {occupant.name.split(' ')[0]} · L{occupant.level}
                        </p>
                        <p
                          className={`text-[10px] leading-tight line-clamp-2 ${
                            isHelp
                              ? 'font-bold text-[#C81E1E] dark:text-red-300'
                              : isReady
                                ? 'font-semibold text-emerald-700 dark:text-emerald-300'
                                : 'text-slate-500 dark:text-neutral-400'
                          }`}
                        >
                          {isHelp
                            ? '✋ Ask Mentor!'
                            : occupant.liveActivity?.label ?? 'Active in Lab'}
                        </p>
                      </div>

                      {!occupant.graduated && occupant.score < 100 && onSetScore && (
                        <button
                          type="button"
                          onClick={() => onSetScore(occupant.id, 100)}
                          className="h-6 px-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-mono font-bold cursor-pointer self-start"
                        >
                          Score 100
                        </button>
                      )}
                    </>
                  ) : (
                    <p className="text-[10px] text-slate-400 dark:text-neutral-500">
                      Empty Seat
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Kanan (5 cols): Antrean Verifikasi & Panggilan Bantuan */}
        <div
          id="owner-verification-queue"
          className="xl:col-span-5 bg-white dark:bg-[#1A1E26] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-[#1E293B] dark:text-white">
                Verification &amp; Help Queue
              </h2>
              {totalVerificationNeeded > 0 && (
                <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-full bg-rose-500 text-white text-xs font-bold font-mono">
                  {totalVerificationNeeded}
                </span>
              )}
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              {totalVerificationNeeded} {totalVerificationNeeded === 1 ? 'Item' : 'Items'}
            </span>
          </div>

          {totalVerificationNeeded === 0 ? (
            <div className="py-10 text-center space-y-1.5 rounded-xl bg-slate-50/70 dark:bg-[#131314] border border-dashed border-slate-200 dark:border-white/[0.06]">
              <CheckCircle2 className="w-7 h-7 text-emerald-500/70 mx-auto" />
              <p className="text-xs font-semibold text-slate-600 dark:text-neutral-300">
                All tasks, applicant checks &amp; help requests are cleared.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
              {pendingCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenApplicants}
                  className="w-full text-left rounded-xl border border-amber-500/35 bg-amber-50/70 dark:bg-amber-500/10 p-3 flex items-center justify-between gap-2 hover:border-amber-500 transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
                      {pendingCount} New Applicant{pendingCount > 1 ? 's' : ''} Pending Verification
                    </p>
                    <p className="text-[10px] text-amber-700/80 dark:text-amber-200/75">
                      Click to open Registrations &amp; batch placement
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" />
                </button>
              )}

              {readyToGraduate.map((stu) => (
                <div
                  key={`grad-${stu.id}`}
                  className="rounded-xl border border-emerald-500/35 bg-emerald-50/60 dark:bg-emerald-500/10 p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300 truncate">
                      {stu.name} · Ready for Level-Up (L{stu.level} · {stu.score}%)
                    </p>
                    <p className="text-[10px] text-emerald-700/80 dark:text-emerald-200/75">
                      Batch {stu.batch} · PC-{String(stu.pcNumber).padStart(2, '0')}
                    </p>
                  </div>
                  {onVerifyGraduation && (
                    <button
                      type="button"
                      onClick={() => onVerifyGraduation(stu.id)}
                      className="h-7 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                    >
                      Level Up ✓
                    </button>
                  )}
                </div>
              ))}
              {helpRequested.map((stu) => (
                <div
                  key={`help-${stu.id}`}
                  className="rounded-xl border border-[#C81E1E]/40 bg-red-50/70 dark:bg-red-950/25 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#C81E1E] dark:text-red-300 flex items-center gap-1.5">
                      <Hand className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {stu.name} · PC-{String(stu.pcNumber).padStart(2, '0')}
                      </span>
                    </p>
                    <span className="text-[10px] font-mono text-slate-500">
                      Batch {stu.batch}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-neutral-300 line-clamp-2">
                    {stu.helpRequest?.taskTitle}
                  </p>
                  {onResolveMentorHelp && (
                    <button
                      type="button"
                      onClick={() => onResolveMentorHelp(stu.id)}
                      className="w-full h-7 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] text-white text-[11px] font-semibold cursor-pointer"
                    >
                      Mark as Helped ✓
                    </button>
                  )}
                </div>
              ))}

              {readyTaskQueue.slice(0, 6).map((q) => (
                <div
                  key={`ready-${q.student.id}-L${q.level}-S${q.stepIndex}`}
                  className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#131314] p-3 flex items-center gap-3"
                >
                  {q.captureDataUrl ? (
                    <img
                      src={q.captureDataUrl}
                      alt={q.student.name}
                      className="w-12 h-9 rounded-lg object-cover border border-slate-200 dark:border-white/10 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-9 rounded-lg bg-slate-200 dark:bg-white/10 flex items-center justify-center text-slate-500 shrink-0">
                      <Camera className="w-4 h-4" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#1E293B] dark:text-white truncate">
                      {q.student.name} · L{q.level} Task {q.stepIndex + 1}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-neutral-400 truncate">
                      {q.taskText}
                    </p>
                  </div>
                  {onVerifyStudentTask && (
                    <button
                      type="button"
                      onClick={() =>
                        onVerifyStudentTask(q.student.id, q.level, q.stepIndex)
                      }
                      className="h-7 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                    >
                      Verify ✓
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Okupansi Kursi Lab Batch 1–8 */}
      <section className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#1E293B] dark:text-white">
            Lab Seat Occupancy per Batch
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-neutral-500">
            Capacity {MAX_LAB_PC} PC / Batch
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {OCCUPANCY_BATCHES.map((batchNum) => {
            const isOnlineBatch = batchNum === ONLINE_BATCH_NUMBER;
            const count = students.filter((s) =>
              isOnlineBatch
                ? s.batch === ONLINE_BATCH_NUMBER || s.learningMode === 'online'
                : s.batch === batchNum && s.learningMode !== 'online'
            ).length;
            const pct = isOnlineBatch
              ? Math.min(100, Math.round((count / REGISTRATION_QUOTA_MAX) * 100))
              : Math.min(100, Math.round((count / MAX_LAB_PC) * 100));
            return (
              <button
                key={batchNum}
                type="button"
                onClick={() => onOpenMentorPanel(batchNum)}
                className="text-left rounded-xl bg-slate-50/80 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.07] hover:border-[#C81E1E]/40 dark:hover:border-[#E5B94C]/40 p-4 space-y-2.5 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#1E293B] dark:text-white">
                    {formatBatchLabel(batchNum)}
                  </span>
                  <span
                    className={`text-xs font-mono font-semibold tabular-nums ${
                      isOnlineBatch
                        ? 'text-sky-600 dark:text-sky-400'
                        : 'text-[#C81E1E] dark:text-[#E5B94C]'
                    }`}
                  >
                    {isOnlineBatch ? `${count} Online` : `${count} / ${MAX_LAB_PC} PC`}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  {BATCH_TIME_MAP[batchNum]}
                </p>
                <div className="h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      isOnlineBatch
                        ? 'bg-sky-500 dark:bg-sky-400'
                        : 'bg-[#C81E1E] dark:bg-[#E5B94C]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Queue Lists: Pendaftar Terbaru + Siswa Siap Naik Level */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#1E293B] dark:text-white">
              New Applicants Queue
            </h2>
            <button
              type="button"
              onClick={onOpenApplicants}
              className="text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer"
            >
              View All →
            </button>
          </div>

          {applicants.length === 0 ? (
            <p className="text-xs text-slate-400 dark:text-neutral-500 py-4">
              No new applicants in the queue yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {applicants.slice(0, 4).map((app) => {
                const isVerified = app.verificationStatus === 'verified';
                return (
                  <div
                    key={app.id}
                    className="rounded-xl bg-slate-50/80 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1E293B] dark:text-white truncate">
                        {app.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-neutral-400 truncate">
                        {app.schoolOrigin} · {app.email}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                        isVerified
                          ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      {isVerified ? 'Ready for Batch' : 'Needs Verification'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#1E293B] dark:text-white">
              Ready for Level-Up Verification
            </h2>
            <button
              type="button"
              onClick={() => onOpenMentorPanel('all')}
              className="text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer"
            >
              Mentor Panel →
            </button>
          </div>

          {readyToGraduate.length === 0 ? (
            <p className="text-xs text-slate-400 dark:text-neutral-500 py-4">
              No students have reached the minimum {PASSING_SCORE_THRESHOLD}% score to level up yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {readyToGraduate.slice(0, 4).map((stu) => (
                <div
                  key={stu.id}
                  className="rounded-xl bg-slate-50/80 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1E293B] dark:text-white truncate">
                      {stu.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                      Batch {stu.batch} · PC-{String(stu.pcNumber).padStart(2, '0')} · Level {stu.level}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{stu.score}%</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Forum Diskusi Orang Tua -> Owner (Dari /public Forum Ortu) */}
      <section className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <MessageSquare className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#1E293B] dark:text-white">
                Parent Forum Inbox
              </h2>
            </div>
          </div>

          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 self-start sm:self-auto">
            {sortedForumMessages.length} {sortedForumMessages.length === 1 ? 'Message' : 'Messages'}
          </span>
        </div>

        {sortedForumMessages.length > 0 && (
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {sortedForumMessages.map((msg) => {
              const isOwnerReply = msg.senderRole === 'mentor';
              let timeStr = '';
              try {
                timeStr = new Date(msg.createdAt).toLocaleString('en-US', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                });
              } catch {
                timeStr = '';
              }
              return (
                <div
                  key={msg.id}
                  className={`rounded-xl border px-4 py-3 flex items-start justify-between gap-3 ${
                    isOwnerReply
                      ? 'bg-[#C81E1E]/[0.04] dark:bg-[#E5B94C]/[0.08] border-[#C81E1E]/20 dark:border-[#E5B94C]/25'
                      : 'bg-slate-50/80 dark:bg-[#131314] border-slate-200/70 dark:border-white/[0.06]'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span
                        className={`font-bold ${
                          isOwnerReply
                            ? 'text-[#C81E1E] dark:text-[#E5B94C]'
                            : 'text-[#1E293B] dark:text-white'
                        }`}
                      >
                        {msg.senderName}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          isOwnerReply
                            ? 'bg-[#C81E1E]/10 text-[#B91C1C] dark:bg-[#E5B94C]/15 dark:text-[#E5B94C]'
                            : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {isOwnerReply ? 'Owner Reply' : 'Parent'}
                      </span>
                      {timeStr && (
                        <span className="font-mono text-slate-400 dark:text-neutral-500">
                          {timeStr}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-neutral-200 whitespace-pre-wrap leading-relaxed">
                      {msg.text}
                    </p>
                  </div>

                  {onDeleteForumMessage && (
                    <button
                      type="button"
                      onClick={() => onDeleteForumMessage(msg.id)}
                      aria-label="Delete forum message"
                      title="Delete this message"
                      className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/10 text-slate-400 hover:text-[#C81E1E] dark:hover:text-[#EF5350] flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {onReplyForumMessage && (
          <form onSubmit={handleSendForumReply} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={forumReplyDraft}
              onChange={(e) => setForumReplyDraft(e.target.value)}
              placeholder="Write a reply..."
              className="flex-1 h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
            />
            <button
              type="submit"
              disabled={!forumReplyDraft.trim()}
              className="h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Reply</span>
            </button>
          </form>
        )}
      </section>
    </div>
  );
};
