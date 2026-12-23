import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  FolderKanban,
  Keyboard,
  MessageSquareText,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { REFLECTION_GUIDING_QUESTIONS } from '../features/foundation/types';

export type L2ProjectTabKey = 'keamanan' | 'integrasi' | 'refleksi';

export interface L2ProjectProgressState {
  securityAnswers: Record<string, number>;
  integrationAnswers: Record<string, number>;
  reflectionNote: string;
}

export const MIN_L2_REFLECTION_WORDS = 30;

const L2_REFLECTION_EXAMPLES = [
  'Selama belajar di Level 2, saya mempraktikkan pengamanan akun Google dengan passphrase kuat dan 2FA, menyaring Gmail otomatis, mengatur hak akses Drive agar aman, serta menghubungkan Google Docs, Forms, Sheets, dan Calendar untuk kegiatan virtual.',
  'Saya memahami cara bekerja tim real-time di Google Docs memakai Mode Suggesting dan Version History, mengunci rumus anggaran memakai referensi absolut ($) di Sheets, serta menjaga etika saat rapat Google Meet.',
];

interface ProjectQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const L2_SECURITY_CHECKS: ProjectQuestion[] = [
  {
    id: 'l2p-2fa',
    prompt:
      'Sebelum menyusun proyek kegiatan sekolah di Google Workspace, langkah pengamanan akun utama yang wajib dipastikan adalah...',
    options: [
      'Memakai frasa sandi kuat (≥ 12 karakter kombinasi simbol/angka) + mengaktifkan Verifikasi 2 Langkah (2FA)',
      'Memakai sandi "123456" supaya teman satu kelompok mudah ikut login',
      'Membuka akun di komputer umum tanpa pernah Sign Out',
    ],
    correctIndex: 0,
    explanation:
      'Frasa sandi kuat dan 2FA menjaga akun Drive, Gmail, dan data formulir peserta tetap terlindungi.',
  },
  {
    id: 'l2p-drive',
    prompt:
      'Saat membagikan folder berisi Formulir Pendaftaran, Sheet Rekap, dan Slide Presentasi kepada Mentor agar bisa memberi saran tanpa menghapus file inti, izin yang paling tepat adalah...',
    options: [
      'Anyone with the link → Editor bebas untuk semua orang di internet',
      'Undang langsung email Mentor sebagai Commenter / Editor terbatas sesuai kebutuhan sambil menjaga mode Restricted',
      'Kirimkan password Gmail ke Mentor',
    ],
    correctIndex: 1,
    explanation:
      'Berbagi spesifik via email menjaga keamanan dokumen dari pihak luar yang tidak diundang.',
  },
];

const L2_INTEGRATION_CHECKS: ProjectQuestion[] = [
  {
    id: 'l2p-flow',
    prompt:
      'Urutan integrasi alat Google Workspace untuk mengelola webinar sekolah yang paling efisien adalah...',
    options: [
      'Google Docs (proposal) → Google Forms (pendaftaran bervalidasi) → Google Sheets (rekap database & anggaran $) → Google Calendar & Meet (undangan + tautan rapat)',
      'Menghapus seluruh rekap data lalu mencatat manual di buku tulis',
      'Memakai Slide Master saja tanpa formulir atau kalender',
    ],
    correctIndex: 0,
    explanation:
      'Alur terintegrasi menghubungkan perencanaan, pengumpulan data peserta otomatis, perhitungan anggaran, dan penjadwalan rapat.',
  },
  {
    id: 'l2p-meet',
    prompt:
      'Pada hari pelaksanaan webinar di Google Meet, praktik terbaik saat menyajikan Google Slides agar notifikasi pribadi tidak terlihat peserta adalah...',
    options: [
      'Membagikan hanya 1 Tab / Window presentasi (bukan Entire Screen) dan membisukan mic (Ctrl+D) saat pemateri lain bicara',
      'Membagikan seluruh layar beserta jendela chat pribadi',
      'Menyalakan mikrofon seluruh 100 peserta bersamaan',
    ],
    correctIndex: 0,
    explanation:
      'Share specific Tab/Window menjaga privasi presenter, dan etika mute menjaga suara rapat tetap jernih.',
  },
];

function normalizeForCompare(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

/** Evaluates completion state for Project Lanjutan Level 2. */
export function computeL2ProjectProgress(state?: Partial<L2ProjectProgressState>) {
  const securityAnswers = state?.securityAnswers ?? {};
  const integrationAnswers = state?.integrationAnswers ?? {};
  const reflectionNote = state?.reflectionNote ?? '';

  const secOkCount = L2_SECURITY_CHECKS.filter(
    (q) => securityAnswers[q.id] === q.correctIndex
  ).length;
  const secDone = secOkCount === L2_SECURITY_CHECKS.length;

  const intOkCount = L2_INTEGRATION_CHECKS.filter(
    (q) => integrationAnswers[q.id] === q.correctIndex
  ).length;
  const intDone = intOkCount === L2_INTEGRATION_CHECKS.length;

  const trimmed = reflectionNote.trim();
  const wordCount = countWords(trimmed);
  const normalized = normalizeForCompare(trimmed);
  const isExampleCopy =
    normalized.length > 0 &&
    L2_REFLECTION_EXAMPLES.some(
      (ex) => normalizeForCompare(ex) === normalized
    );
  const reflectionDone =
    wordCount >= MIN_L2_REFLECTION_WORDS && !isExampleCopy;

  const completedStagesCount =
    (secDone ? 1 : 0) + (intDone ? 1 : 0) + (reflectionDone ? 1 : 0);

  return {
    secOkCount,
    secTotal: L2_SECURITY_CHECKS.length,
    secDone,
    intOkCount,
    intTotal: L2_INTEGRATION_CHECKS.length,
    intDone,
    wordCount,
    isExampleCopy,
    reflectionDone,
    completedStagesCount,
    canSubmit: secDone && intDone && reflectionDone,
  };
}

interface L2ProjectModalProps {
  progressState: L2ProjectProgressState;
  bestTypingWpm: number | null;
  bestTypingScore: number | null;
  isAlreadySubmitted: boolean;
  onUpdateState: (
    updater: (prev: L2ProjectProgressState) => L2ProjectProgressState
  ) => void;
  onSubmitComplete: (summaryText: string) => void;
  onClose: () => void;
}

export const L2ProjectModal: React.FC<L2ProjectModalProps> = ({
  progressState,
  bestTypingWpm,
  bestTypingScore,
  isAlreadySubmitted,
  onUpdateState,
  onSubmitComplete,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<L2ProjectTabKey>('keamanan');
  const metrics = computeL2ProjectProgress(progressState);
  const progressPct = Math.round((metrics.completedStagesCount / 3) * 100);

  const tabs: {
    key: L2ProjectTabKey;
    label: string;
    badge: string;
    done: boolean;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      key: 'keamanan',
      label: '1. Keamanan & Drive',
      badge: `${metrics.secOkCount}/${metrics.secTotal}`,
      done: metrics.secDone,
      icon: ShieldCheck,
    },
    {
      key: 'integrasi',
      label: '2. Alur Event Workspace',
      badge: `${metrics.intOkCount}/${metrics.intTotal}`,
      done: metrics.intDone,
      icon: Calendar,
    },
    {
      key: 'refleksi',
      label: '3. Refleksi Level 2',
      badge: metrics.reflectionDone
        ? 'Siap'
        : `${Math.min(metrics.wordCount, MIN_L2_REFLECTION_WORDS)}/${MIN_L2_REFLECTION_WORDS} kata`,
      done: metrics.reflectionDone,
      icon: MessageSquareText,
    },
  ];

  const renderCheckList = (
    items: ProjectQuestion[],
    answers: Record<string, number>,
    onPick: (id: string, idx: number) => void
  ) => (
    <div className="space-y-3">
      {items.map((item, qIdx) => {
        const picked = answers[item.id];
        const hasPicked = typeof picked === 'number';
        const isCorrect = picked === item.correctIndex;
        return (
          <div
            key={item.id}
            className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1E1F20] p-4 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-bold text-[#1E293B] dark:text-white leading-snug">
                {qIdx + 1}. {item.prompt}
              </p>
              {hasPicked && isCorrect && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
            </div>
            <div className="space-y-1.5">
              {item.options.map((opt, idx) => {
                const selected = picked === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onPick(item.id, idx)}
                    className={`w-full text-left rounded-lg border px-3 py-2 text-xs leading-snug transition-colors cursor-pointer ${
                      selected
                        ? idx === item.correctIndex
                          ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-500/45 text-emerald-900 dark:text-emerald-200 font-semibold'
                          : 'bg-red-50/80 dark:bg-red-950/30 border-red-400 dark:border-red-500/45 text-[#C81E1E] dark:text-[#FCA5A5]'
                        : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-200 hover:border-slate-300'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {hasPicked && (
              <p
                className={`text-[11px] leading-snug ${
                  isCorrect
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-[#C81E1E] dark:text-[#FCA5A5]'
                }`}
              >
                {isCorrect
                  ? item.explanation
                  : 'Pilihan belum sesuai standar keamanan/integrasi Level 2.'}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="l2-project-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#1E1F20]/95 backdrop-blur-md px-6 py-5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
              <FolderKanban className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="l2-project-modal-title"
                className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug"
              >
                Project Akhir Level 2 · Simulasi Kegiatan Terpadu Google Workspace
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                Rancang arsitektur keamanan akun &amp; integrasi ekosistem Google (Docs → Forms → Sheets → Calendar/Meet) tanpa upload capture.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup ruang proyek Level 2"
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-7 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-slate-600 dark:text-neutral-300">
                Progres Proyek Lanjutan Level 2: {metrics.completedStagesCount}/3
                Tahap Tuntas
              </span>
              <span className="font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
                {progressPct}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 dark:bg-[#E5B94C] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              {tabs.map((tb) => {
                const Icon = tb.icon;
                const active = activeTab === tb.key;
                return (
                  <button
                    key={tb.key}
                    type="button"
                    onClick={() => setActiveTab(tb.key)}
                    className={`px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                        : tb.done
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300/80 dark:border-emerald-500/35 text-emerald-800 dark:text-emerald-300'
                          : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-bold">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{tb.label}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold">
                      {tb.done && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{tb.badge}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeTab === 'keamanan' && (
            <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                  Tahap 1: Audit Keamanan Akun (2FA) &amp; Hak Akses Drive
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Pastikan akun &amp; folder kolaborasi terlindungi sebelum menyelenggarakan kegiatan digital.
                </p>
              </div>
              {renderCheckList(
                L2_SECURITY_CHECKS,
                progressState.securityAnswers,
                (id, idx) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    securityAnswers: { ...prev.securityAnswers, [id]: idx },
                  }))
              )}
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('integrasi')}
                  className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Lanjut: Alur Event Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          )}

          {activeTab === 'integrasi' && (
            <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                  Tahap 2: Integrasi Ekosistem Google (Docs → Forms → Sheets → Meet)
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Validasi alur kolaborasi dari pengumpulan data peserta hingga rapat daring profesional.
                </p>
              </div>
              {renderCheckList(
                L2_INTEGRATION_CHECKS,
                progressState.integrationAnswers,
                (id, idx) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    integrationAnswers: {
                      ...prev.integrationAnswers,
                      [id]: idx,
                    },
                  }))
              )}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('keamanan')}
                  className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-600 dark:text-neutral-300 cursor-pointer"
                >
                  ← Keamanan &amp; Drive
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('refleksi')}
                  className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Lanjut: Refleksi Level 2</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          )}

          {activeTab === 'refleksi' && (
            <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
              <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-lg bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                    <Keyboard className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                      Progres Mengetik 10 Jari Simbol &amp; Operator Level 2
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-neutral-400 mt-0.5">
                      {bestTypingWpm !== null
                        ? `Tercatat di sistem: ${bestTypingWpm} WPM${bestTypingScore !== null ? ` · Skor ${bestTypingScore}%` : ''}.`
                        : 'Target Level 2: 20 WPM dengan akurasi > 85% (tercatat otomatis di web).'}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <Award className="w-3.5 h-3.5" />
                  <span>Target: 20 WPM · &gt;85% Akurasi</span>
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="l2-project-reflection"
                    className="block text-xs font-bold text-[#1E293B] dark:text-white"
                  >
                    Ceritakan pengalamanmu &amp; Kesimpulan Belajar di Level 2:
                  </label>
                  <span
                    className={`text-[11px] font-mono font-semibold ${
                      metrics.isExampleCopy
                        ? 'text-[#C81E1E] dark:text-[#FCA5A5]'
                        : metrics.reflectionDone
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-[#B45309] dark:text-[#E5B94C]'
                    }`}
                  >
                    {metrics.wordCount} / {MIN_L2_REFLECTION_WORDS} kata minimal
                  </span>
                </div>

                <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#1E1F20]/80 p-3 space-y-1 text-[11px] text-slate-600 dark:text-neutral-300">
                  <p className="font-bold text-[#1E293B] dark:text-white">
                    Pertanyaan pemandu (opsional, untuk membantumu bercerita):
                  </p>
                  {REFLECTION_GUIDING_QUESTIONS.map((q) => (
                    <p key={q}>{q}</p>
                  ))}
                </div>

                <textarea
                  id="l2-project-reflection"
                  rows={3}
                  value={progressState.reflectionNote}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      reflectionNote: e.target.value,
                    }))
                  }
                  placeholder={`Tuliskan minimal ${MIN_L2_REFLECTION_WORDS} kata dengan kalimat Anda sendiri tentang keamanan akun 2FA, Gmail, Drive, Docs, Sheets, Forms, Calendar, & Meet...`}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] px-3.5 py-2.5 text-xs text-[#1E293B] dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/30 dark:focus:ring-[#E5B94C]/40"
                />

                {metrics.isExampleCopy ? (
                  <p className="text-[11px] font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
                    Teks tidak boleh sama persis dengan contoh acuan. Silakan tulis dengan kalimat Anda sendiri.
                  </p>
                ) : metrics.wordCount > 0 &&
                  metrics.wordCount < MIN_L2_REFLECTION_WORDS ? (
                  <p className="text-[11px] font-medium text-[#B45309] dark:text-[#E5B94C]">
                    Kurang {MIN_L2_REFLECTION_WORDS - metrics.wordCount} kata lagi agar refleksi bisa dikirim.
                  </p>
                ) : null}

                <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white/70 dark:bg-[#1E1F20]/70 p-3 space-y-1.5 select-none">
                  <p className="text-[11px] font-bold text-slate-600 dark:text-neutral-300">
                    Contoh Uraian Refleksi (sekadar panduan, tidak dapat langsung dipakai/disalin):
                  </p>
                  <ul className="space-y-1 text-[11px] text-slate-500 dark:text-neutral-400 leading-relaxed list-disc pl-4">
                    {L2_REFLECTION_EXAMPLES.map((ex, idx) => (
                      <li key={idx}>{ex}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('integrasi')}
                  className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-600 dark:text-neutral-300 cursor-pointer"
                >
                  ← Alur Event Workspace
                </button>
                {metrics.reflectionDone && (
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>Refleksi siap dikirim!</span>
                  </span>
                )}
              </div>
            </section>
          )}

          <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              {metrics.canSubmit
                ? 'Seluruh tahapan Proyek Akhir Level 2 tuntas! Klik Tugas Selesai & Kirim.'
                : `Tuntaskan Keamanan, Alur Event Workspace, dan Refleksi minimal ${MIN_L2_REFLECTION_WORDS} kata.`}
            </p>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-white/[0.04] cursor-pointer"
              >
                Tutup
              </button>

              <button
                type="button"
                disabled={!metrics.canSubmit}
                onClick={() =>
                  onSubmitComplete(
                    `Proyek Akhir Level 2 tuntas · Keamanan 2FA + Event Google Workspace terintegrasi · Refleksi (${metrics.wordCount} kata): "${progressState.reflectionNote.trim()}"`
                  )
                }
                className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/[0.08] dark:disabled:text-neutral-500 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {isAlreadySubmitted
                    ? 'Perbarui & Kirim Ulang'
                    : 'Tugas Selesai & Kirim'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
