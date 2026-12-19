import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardList,
  HardDrive,
  Lock,
  MessageSquare,
  Send,
  Trash2,
  Unlock,
  Users,
} from 'lucide-react';
import {
  BATCH_TIME_MAP,
  MAX_LAB_PC,
  PASSING_SCORE_THRESHOLD,
} from '../data/mockData';
import {
  ApplicantRecord,
  BatchNumber,
  ChatRoomMessage,
  StudentRecord,
} from '../types/lms';

const OWNER_BATCHES: BatchNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

interface OwnerOverviewViewProps {
  students: StudentRecord[];
  applicants: ApplicantRecord[];
  forumMessages?: ChatRoomMessage[];
  allowNewRegistration: boolean;
  onToggleAllowRegistration: () => void;
  onOpenApplicants: () => void;
  onOpenMentorPanel: (batch?: BatchNumber | 'all') => void;
  onReplyForumMessage?: (text: string) => void;
  onDeleteForumMessage?: (messageId: string) => void;
}

export const OwnerOverviewView: React.FC<OwnerOverviewViewProps> = ({
  students,
  applicants,
  forumMessages = [],
  allowNewRegistration,
  onToggleAllowRegistration,
  onOpenApplicants,
  onOpenMentorPanel,
  onReplyForumMessage,
  onDeleteForumMessage,
}) => {
  const [forumReplyDraft, setForumReplyDraft] = useState('');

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
      students.filter(
        (s) => !s.graduated && s.score >= PASSING_SCORE_THRESHOLD
      ),
    [students]
  );
  const helpRequested = useMemo(
    () => students.filter((s) => Boolean(s.helpRequest)),
    [students]
  );

  return (
    <div className="space-y-8">
      {helpRequested.length > 0 && (
        <div className="rounded-2xl border border-[#C81E1E]/40 dark:border-[#E5B94C]/45 bg-red-50/75 dark:bg-[#C81E1E]/[0.1] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
            {helpRequested.length} siswa meminta bantuan Mentor:{' '}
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
            <span>Buka Panel Mentor</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
            Pusat Kontrol Owner / Mentor · IDS Lab
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
            Ringkasan pendaftar baru, siswa aktif, okupansi kursi lab per batch, serta kontrol pendaftaran.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-500/30 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Cloud Firestore Live</span>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] text-xs font-medium text-slate-600 dark:text-neutral-300">
            <HardDrive className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
            <span className="font-mono">exclusivecomputercourse@gmail.com</span>
          </div>
        </div>
      </header>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Total Siswa Aktif */}
        <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                Total Siswa Aktif
              </p>
              <p className="mt-1.5 text-3xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                {students.length}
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
            <span>Kelola Data Siswa</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Card 2: Pendaftar Baru */}
        <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                Pendaftar Baru
              </p>
              <p className="mt-1.5 text-3xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                {applicants.length}
              </p>
              <p className="mt-1 text-[11px] text-slate-400 dark:text-neutral-500">
                {pendingCount} tunggu verifikasi · {verifiedReadyCount} siap masuk batch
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
            <span>Verifikasi &amp; Masukkan ke Batch</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Card 3: Siap Verifikasi Naik Level */}
        <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                Siap Naik Level (≥ {PASSING_SCORE_THRESHOLD}%)
              </p>
              <p className="mt-1.5 text-3xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                {readyToGraduate.length}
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
            <span>Cek Kelulusan Siswa</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Card 4: Kontrol Pendaftaran Baru */}
        <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                Status Pendaftaran
              </p>
              <p className="mt-1.5 text-lg font-bold text-[#1E293B] dark:text-white">
                {allowNewRegistration ? 'Pendaftaran Dibuka' : 'Mode Whitelist'}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400 dark:text-neutral-500">
                {allowNewRegistration
                  ? 'Calon siswa baru dapat mengisi formulir.'
                  : 'Hanya siswa aktif terdaftar yang diizinkan.'}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 flex items-center justify-center shrink-0">
              {allowNewRegistration ? (
                <Unlock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Lock className="w-5 h-5 text-[#C81E1E] dark:text-[#E5B94C]" />
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleAllowRegistration}
            className="text-xs font-semibold text-slate-700 dark:text-neutral-200 hover:text-[#C81E1E] dark:hover:text-[#E5B94C] inline-flex items-center gap-1.5 cursor-pointer self-start"
          >
            <span>
              {allowNewRegistration
                ? 'Kunci Pendaftaran Baru'
                : 'Buka Pendaftaran Baru'}
            </span>
          </button>
        </div>
      </section>

      {/* Okupansi Kursi Lab Batch 1–9 */}
      <section className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#1E293B] dark:text-white">
              Okupansi Kursi Lab per Batch (Batch 1–9)
            </h2>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Klik salah satu kartu batch untuk melihat daftar siswa dan progres tugas di batch tersebut.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-neutral-500">
            Kapasitas {MAX_LAB_PC} PC / Batch
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {OWNER_BATCHES.map((batchNum) => {
            const count = students.filter((s) => s.batch === batchNum).length;
            const pct = Math.min(100, Math.round((count / MAX_LAB_PC) * 100));
            return (
              <button
                key={batchNum}
                type="button"
                onClick={() => onOpenMentorPanel(batchNum)}
                className="text-left rounded-xl bg-slate-50/80 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.07] hover:border-[#C81E1E]/40 dark:hover:border-[#E5B94C]/40 p-4 space-y-2.5 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#1E293B] dark:text-white">
                    Batch {batchNum}
                  </span>
                  <span className="text-xs font-mono font-semibold tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
                    {count} / {MAX_LAB_PC} PC
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  {BATCH_TIME_MAP[batchNum]}
                </p>
                <div className="h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#C81E1E] dark:bg-[#E5B94C]"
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
              Antrean Pendaftar Baru
            </h2>
            <button
              type="button"
              onClick={onOpenApplicants}
              className="text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer"
            >
              Lihat Semua →
            </button>
          </div>

          {applicants.length === 0 ? (
            <p className="text-xs text-slate-400 dark:text-neutral-500 py-4">
              Belum ada pendaftar baru dalam antrean.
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
                      {isVerified ? 'Siap Masuk Batch' : 'Perlu Verifikasi'}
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
              Siswa Siap Verifikasi Naik Level
            </h2>
            <button
              type="button"
              onClick={() => onOpenMentorPanel('all')}
              className="text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer"
            >
              Panel Mentor →
            </button>
          </div>

          {readyToGraduate.length === 0 ? (
            <p className="text-xs text-slate-400 dark:text-neutral-500 py-4">
              Belum ada siswa yang mencapai skor minimal {PASSING_SCORE_THRESHOLD}% untuk naik level.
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
                Kotak Masuk Forum Orang Tua (/public)
              </h2>
              <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
                Pertanyaan, masukan, dan diskusi dari orang tua di halaman publik masuk langsung ke sini &amp; balasan tampil di Forum Ortu.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 self-start sm:self-auto">
            {sortedForumMessages.length} Pesan
          </span>
        </div>

        {sortedForumMessages.length === 0 ? (
          <p className="text-xs text-slate-400 dark:text-neutral-500 py-4 text-center rounded-xl bg-slate-50/70 dark:bg-[#131314] border border-slate-200/60 dark:border-white/[0.06]">
            Belum ada kiriman diskusi dari Forum Orang Tua (`/public`).
          </p>
        ) : (
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {sortedForumMessages.map((msg) => {
              const isOwnerReply = msg.senderRole === 'mentor';
              let timeStr = '';
              try {
                timeStr = new Date(msg.createdAt).toLocaleString('id-ID', {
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
                        {isOwnerReply ? 'Balasan Owner' : 'Orang Tua'}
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
                      aria-label="Hapus pesan forum"
                      title="Hapus pesan ini"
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
              placeholder="Tulis balasan Owner (akan langsung tampil di Forum Ortu /public)..."
              className="flex-1 h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
            />
            <button
              type="submit"
              disabled={!forumReplyDraft.trim()}
              className="h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim Balasan</span>
            </button>
          </form>
        )}
      </section>
    </div>
  );
};
