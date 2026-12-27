import React, { useMemo } from 'react';
import { ArrowLeft, Eye, RotateCcw, ShieldCheck } from 'lucide-react';
import { resolveStudentLearningTrack } from '../data/accelerateData';
import { formatBatchLabel } from '../data/mockData';
import { StudentRecord } from '../types/lms';

interface StudentPreviewBannerProps {
  students: StudentRecord[];
  activeStudent: StudentRecord | null;
  onSelectPreviewStudent: (studentId: string) => void;
  onResetPreviewSnapshot: () => void;
  onExitPreviewMode: () => void;
}

const TRACK_SHORT_LABEL = {
  regular: 'REG',
  accelerate: 'ACCEL',
  'accelerate-vip': 'VIP',
} as const;

export const StudentPreviewBanner: React.FC<StudentPreviewBannerProps> = ({
  students,
  activeStudent,
  onSelectPreviewStudent,
  onResetPreviewSnapshot,
  onExitPreviewMode,
}) => {
  const sortedStudents = useMemo(() => {
    return [...students].sort((a, b) => a.name.localeCompare(b.name, 'id'));
  }, [students]);

  const activeTrack = resolveStudentLearningTrack(activeStudent);

  return (
    <div
      role="region"
      aria-label="Banner Mode Preview Siswa"
      className="mb-4 rounded-2xl border border-amber-400/50 dark:border-[#E5B94C]/40 bg-amber-50/90 dark:bg-[#1E1A10]/90 px-4 py-3 shadow-xs"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 dark:bg-[#E5B94C]/15 border border-amber-500/30 dark:border-[#E5B94C]/35 text-amber-700 dark:text-[#E5B94C] flex items-center justify-center shrink-0 mt-0.5">
            <Eye className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase bg-amber-600 text-white dark:bg-[#E5B94C] dark:text-[#131314]">
                MODE PREVIEW · TANPA PENILAIAN
              </span>
              {activeStudent && (
                <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {activeStudent.name} ({TRACK_SHORT_LABEL[activeTrack]} ·{' '}
                  {formatBatchLabel(activeStudent.batch)})
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-amber-900/90 dark:text-amber-200/85 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                Semua aksi di mode ini (absen, mengetik, kuis, draf, &amp; submit
                tugas) hanya simulasi lokal —{' '}
                <strong>TIDAK disimpan ke Firestore</strong> &amp;{' '}
                <strong>TIDAK masuk penilaian asli siswa</strong>.
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label className="sr-only" htmlFor="preview-student-selector">
            Pilih siswa untuk Mode Preview
          </label>
          <select
            id="preview-student-selector"
            value={activeStudent?.id ?? ''}
            onChange={(e) => {
              if (e.target.value) onSelectPreviewStudent(e.target.value);
            }}
            className="h-8 max-w-[260px] rounded-xl border border-amber-300 dark:border-white/15 bg-white dark:bg-[#131926] px-2.5 text-xs font-semibold text-slate-800 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer"
          >
            {sortedStudents.map((stu) => {
              const tr = resolveStudentLearningTrack(stu);
              return (
                <option key={stu.id} value={stu.id}>
                  [{TRACK_SHORT_LABEL[tr]}] {stu.name} ·{' '}
                  {formatBatchLabel(stu.batch)}
                </option>
              );
            })}
          </select>

          <button
            type="button"
            onClick={onResetPreviewSnapshot}
            title="Reset simulasi preview kembali ke kondisi awal"
            className="h-8 px-2.5 rounded-xl border border-amber-300/90 dark:border-white/15 bg-white dark:bg-white/[0.06] hover:bg-amber-100/70 dark:hover:bg-white/10 text-[11px] font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Simulasi</span>
          </button>

          <button
            type="button"
            onClick={onExitPreviewMode}
            className="h-8 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Keluar ke Owner</span>
          </button>
        </div>
      </div>
    </div>
  );
};
