import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  FolderKanban,
  HelpCircle,
  X,
} from 'lucide-react';
import { StudentRecord } from '../../types/lms';
import {
  PassportTaskRow,
  buildCompetencyPassport,
} from './buildCompetencyPassport';
import { EvidenceState } from './competencyMap';

interface CompetencyPassportModalProps {
  student: StudentRecord | null;
  fallbackName?: string;
  viewerRole: 'student' | 'mentor';
  onClose: () => void;
  onSelectLevelPractice?: (level: number, taskKey?: string) => void;
}

function formatSubmittedTimestamp(iso?: string): string {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getStateBadge(state: EvidenceState): { label: string; cls: string } {
  switch (state) {
    case 'verified':
      return {
        label: 'Lulus Terverifikasi',
        cls: 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
      };
    case 'submitted':
      return {
        label: 'Menunggu Mentor',
        cls: 'bg-amber-50 dark:bg-amber-950/35 text-amber-800 dark:text-[#FCD34D] border-amber-200 dark:border-amber-500/30',
      };
    case 'in_progress':
      return {
        label: 'Sedang Dikerjakan',
        cls: 'bg-sky-50 dark:bg-sky-950/35 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-500/30',
      };
    case 'pending':
      return {
        label: 'Pending Minggu Lalu',
        cls: 'bg-orange-50 dark:bg-orange-950/35 text-orange-800 dark:text-orange-300 border-orange-200 dark:border-orange-500/30',
      };
    case 'review':
      return {
        label: 'Riwayat perlu ditinjau',
        cls: 'bg-purple-50 dark:bg-purple-950/35 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-500/30',
      };
    default:
      return {
        label: 'Belum Ada Rekaman',
        cls: 'bg-slate-100 dark:bg-white/[0.04] text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-white/10',
      };
  }
}

export const CompetencyPassportModal: React.FC<
  CompetencyPassportModalProps
> = ({
  student,
  fallbackName,
  viewerRole,
  onClose,
  onSelectLevelPractice,
}) => {
  const passport = useMemo(
    () => buildCompetencyPassport(student, fallbackName),
    [student, fallbackName]
  );

  const [selectedLevel, setSelectedLevel] = useState<number>(
    passport.activeLevel
  );
  const [expandedCompIds, setExpandedCompIds] = useState<
    Record<string, boolean>
  >({});

  const activeLevelObj =
    passport.levels.find((l) => l.level === selectedLevel) ??
    passport.levels[0];

  const toggleCompetency = (compId: string) => {
    setExpandedCompIds((prev) => ({ ...prev, [compId]: !prev[compId] }));
  };

  const renderTaskItem = (row: PassportTaskRow) => {
    const badge = getStateBadge(row.state);
    return (
      <div
        key={row.taskKey}
        className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3 space-y-2"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10.5px] font-mono font-bold text-[#C81E1E] dark:text-[#E5B94C]">
                {row.code ?? row.taskKey}
              </span>
              <span className="text-[10px] font-mono text-slate-400 dark:text-neutral-500 uppercase">
                · {row.kind === 'project' ? 'Proyek' : 'Praktik'}
              </span>
            </div>
            <p className="text-xs font-semibold text-[#1E293B] dark:text-white leading-snug">
              {row.title}
            </p>
          </div>

          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border shrink-0 ${badge.cls}`}
          >
            {badge.label}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-white/[0.05] text-[11px]">
          <div className="flex flex-wrap items-center gap-3 text-slate-500 dark:text-neutral-400 min-w-0">
            {row.submittedAt && (
              <span className="inline-flex items-center gap-1 font-mono">
                <Clock className="w-3 h-3 shrink-0" />
                <span>
                  Dikumpulkan: {formatSubmittedTimestamp(row.submittedAt)}
                </span>
              </span>
            )}
            {row.openWorkUrl && (
              <a
                href={row.openWorkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline truncate max-w-xs"
              >
                <span>Buka karya</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            )}
            {row.proofFileUrl && (
              <a
                href={row.proofFileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-300 hover:underline truncate max-w-xs"
              >
                <span>Lihat bukti</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            )}
            {!row.openWorkUrl && !row.proofFileUrl && (
              <span className="text-slate-400 dark:text-neutral-500">
                {row.hasLegacySubmissionDetail
                  ? 'Lihat detail pengumpulan pada kartu/riwayat tugas (tanpa tautan karya terpisah)'
                  : 'Belum ada tautan terverifikasi'}
              </span>
            )}
          </div>

          {viewerRole === 'student' && onSelectLevelPractice && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectLevelPractice(row.level, row.taskKey);
              }}
              className="text-[11px] font-semibold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer shrink-0"
            >
              Lihat di Ruang Praktik →
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Paspor Kompetensi ${passport.studentName}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200/85 dark:border-white/[0.1] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C81E1E] dark:text-[#E5B94C]">
                <BookOpenCheck className="w-4 h-4 shrink-0" />
                <span>Paspor Kompetensi Digital (L0–L10)</span>
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#131314] text-[10px] font-mono text-slate-500 dark:text-neutral-400">
                {viewerRole === 'mentor' ? 'Tampilan Mentor (Baca-Saja)' : 'Portofolio Baca-Saja'}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white truncate">
              {passport.studentName} ·{' '}
              <span className="font-mono text-slate-500 dark:text-neutral-400">
                {passport.studentCode}
              </span>
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400">
              Cakupan terverifikasi keseluruhan:{' '}
              <strong className="text-[#1E293B] dark:text-white">
                {passport.totalVerifiedPractices} dari{' '}
                {passport.totalEffectivePractices} praktik terverifikasi
              </strong>
              {' · '}Proyek terverifikasi: {passport.totalVerifiedProjects}/
              {passport.totalProjects}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Paspor Kompetensi"
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Level Selector Strip L0-L10 */}
        <div className="px-5 sm:px-6 py-3 border-b border-slate-200/70 dark:border-white/[0.06] bg-slate-50/70 dark:bg-[#131314]/60 flex flex-wrap gap-1.5">
          {passport.levels.map((lvl) => {
            const isSelected = lvl.level === activeLevelObj?.level;
            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => setSelectedLevel(lvl.level)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                    : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-slate-300'
                }`}
              >
                L{lvl.level} ({lvl.verifiedPractices}/{lvl.totalPractices})
              </button>
            );
          })}
        </div>

        {/* Level Detail Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-4">
          {activeLevelObj && (
            <>
              {/* Summary Strip: Answer the 3 Core Questions Separately */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/75 dark:border-white/[0.06] p-3.5 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                    Yang Sudah Diperiksa Mentor
                  </p>
                  <p className="text-sm font-bold text-[#1E293B] dark:text-white">
                    {activeLevelObj.coverageText}
                  </p>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${activeLevelObj.coveragePct ?? 0}%` }}
                    />
                  </div>
                  <p className="text-[10.5px] font-mono text-slate-500 dark:text-neutral-400">
                    Menunggu penilaian: {activeLevelObj.submittedPractices} · Tertunda:{' '}
                    {activeLevelObj.pendingPractices}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/75 dark:border-white/[0.06] p-3.5 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1">
                    <FolderKanban className="w-3.5 h-3.5" />
                    <span>Karya Proyek &amp; Tautan</span>
                  </p>
                  <p className="text-sm font-bold text-[#1E293B] dark:text-white">
                    {activeLevelObj.projectStatusText}
                  </p>
                  {activeLevelObj.projectRow?.openWorkUrl ? (
                    <a
                      href={activeLevelObj.projectRow.openWorkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline"
                    >
                      <span>Buka karya proyek</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  ) : activeLevelObj.projectRow ? (
                    <p className="text-[11px] text-slate-500 dark:text-neutral-400 line-clamp-2">
                      {activeLevelObj.projectRow.title}
                    </p>
                  ) : null}
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/75 dark:border-white/[0.06] p-3.5 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Status Kuis Resmi</span>
                  </p>
                  <p className="text-sm font-bold text-[#1E293B] dark:text-white">
                    {activeLevelObj.quiz.statusText}
                  </p>
                  <p className="text-[10.5px] text-slate-500 dark:text-neutral-400">
                    {activeLevelObj.quiz.hasQuizRecord &&
                    activeLevelObj.quiz.officialCorrectCount === null
                      ? 'Detail jumlah benar versi lama tidak ditampilkan.'
                      : 'Tidak digabungkan dengan jumlah praktik.'}
                  </p>
                </div>
              </div>

              {/* Official Level Title */}
              <div className="pt-1">
                <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                  Level {activeLevelObj.level} — {activeLevelObj.title}
                </h3>
              </div>

              {/* Competency Groups Accordion */}
              <div className="space-y-2.5">
                {activeLevelObj.competencies.map((comp) => {
                  const isExpanded = Boolean(expandedCompIds[comp.competencyId]);
                  return (
                    <div
                      key={comp.competencyId}
                      className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] overflow-hidden"
                    >
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => toggleCompetency(comp.competencyId)}
                        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-100/70 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white truncate">
                              {comp.label}
                            </p>
                            <p className="text-[10.5px] font-mono text-slate-500 dark:text-neutral-400">
                              {comp.codeRangeLabel} · {comp.coverageText}
                              {comp.submittedPractices > 0
                                ? ` · ${comp.submittedPractices} menunggu`
                                : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {comp.coveragePct !== null && (
                            <span className="px-2 py-0.5 rounded-md bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-[11px] font-mono font-bold text-[#1E293B] dark:text-white">
                              {comp.verifiedPractices}/{comp.totalPractices}
                            </span>
                          )}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-4 pb-4 pt-1 space-y-2 border-t border-slate-200/70 dark:border-white/[0.06]">
                          {comp.tasks.map(renderTaskItem)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Unmatched Legacy Records ("Riwayat perlu ditinjau") */}
          {passport.reviewRecords.length > 0 && (
            <div className="rounded-xl border border-purple-200 dark:border-purple-500/30 bg-purple-50/50 dark:bg-purple-950/20 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-purple-800 dark:text-purple-300">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  Riwayat Perlu Ditinjau ({passport.reviewRecords.length})
                </span>
              </div>
              <p className="text-[11px] text-purple-800/80 dark:text-purple-200/80">
                Bukti di bawah berasal dari kunci lama yang tidak cocok dengan daftar tugas efektif saat ini.
              </p>
              <div className="space-y-2">
                {passport.reviewRecords.map(renderTaskItem)}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3 border-t border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314]/70 flex items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>
              Paspor Kompetensi hanya merangkum bukti resmi dan tidak mengubah nilai, absensi, atau syarat kelulusan.
            </span>
          </p>
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-4 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-[#131314] text-xs font-semibold cursor-pointer shrink-0"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
