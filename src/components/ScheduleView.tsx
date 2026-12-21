import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  MAX_LAB_PC,
  ONLINE_BATCH_NUMBER,
  SUNDAY_SCHEDULE,
  formatBatchLabel,
} from '../data/mockData';
import { BatchNumber, StudentRecord, UserRole } from '../types/lms';

interface ScheduleViewProps {
  activeBatch: BatchNumber;
  userRole: UserRole;
  students: StudentRecord[];
  onInspectBatchStudents: (batch: BatchNumber) => void;
  compactMobile?: boolean;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  activeBatch,
  userRole,
  students,
  onInspectBatchStudents,
  compactMobile = false,
}) => {
  return (
    <div className={compactMobile ? 'space-y-4' : 'space-y-7'}>
      {/* Header */}
      <section
        className={`flex justify-between gap-3 ${
          compactMobile
            ? 'flex-col rounded-[22px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-4 shadow-sm'
            : 'flex-col sm:flex-row sm:items-end gap-4'
        }`}
      >
        <div>
          <h1
            className={`${
              compactMobile ? 'text-lg' : 'text-2xl sm:text-3xl'
            } font-bold tracking-tight text-[#1E293B] dark:text-white`}
          >
            Jadwal Batch Lab
          </h1>
        </div>

        <div className="text-xs font-medium text-slate-500 dark:text-neutral-400 tabular-nums">
          Batch Aktif:{' '}
          <strong className="font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
            {formatBatchLabel(activeBatch)}
          </strong>
        </div>
      </section>

      {compactMobile ? (
        <section className="space-y-3">
          {SUNDAY_SCHEDULE.map((slot) => {
            const isOnlineSlot = slot.batches.includes(ONLINE_BATCH_NUMBER);
            const isUserBatch = slot.batches.includes(activeBatch);
            const batchStudents = students.filter((s) =>
              isOnlineSlot
                ? s.batch === ONLINE_BATCH_NUMBER || s.learningMode === 'online'
                : slot.batches.includes(s.batch) && s.learningMode !== 'online'
            );
            const occupiedPc = batchStudents.length;
            const fillPercent = Math.min(
              100,
              Math.round((occupiedPc / slot.maxPc) * 100)
            );

            return (
              <article
                key={slot.id}
                className={`rounded-[22px] border p-4 space-y-2.5 shadow-sm ${
                  isUserBatch
                    ? 'bg-amber-50/90 dark:bg-[#1A202C] border-[#C81E1E]/40 dark:border-[#E5B94C]/50'
                    : 'bg-white/95 dark:bg-[#101A24]/90 border-black/[0.06] dark:border-white/[0.12]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#1C1C1E] dark:text-white">
                      {slot.batchLabel}
                    </span>
                    {isUserBatch && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#C81E1E]/10 dark:bg-[#E5B94C]/20 text-[#C81E1E] dark:text-[#E5B94C]">
                        Aktif
                      </span>
                    )}
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#6366F1]/12 dark:bg-[#818CF8]/15 text-[#4F46E5] dark:text-[#A5B4FC] font-mono text-[11px] font-bold whitespace-nowrap">
                    {slot.time}
                  </span>
                </div>

                {batchStudents.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {batchStudents.map((stu, idx) => (
                      <span
                        key={stu.id}
                        className="px-2 py-0.5 rounded-lg bg-[#F2F2F7] dark:bg-white/[0.07] text-[11px] font-medium text-[#1C1C1E] dark:text-slate-200"
                      >
                        {idx + 1}. {stu.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">
                    Belum ada siswa di batch ini
                  </p>
                )}

                <div className="flex items-center justify-between gap-3 pt-1 border-t border-black/[0.05] dark:border-white/[0.08] text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{slot.mentorName}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          occupiedPc >= Math.max(1, slot.maxPc - 1)
                            ? 'bg-[#C81E1E] dark:bg-[#EF5350]'
                            : 'bg-[#C48A14] dark:bg-[#E5B94C]'
                        }`}
                        style={{ width: `${fillPercent}%` }}
                      />
                    </div>
                    <span className="font-mono font-semibold text-[#1C1C1E] dark:text-slate-200">
                      {isOnlineSlot ? `${occupiedPc} Online` : `${occupiedPc}/${slot.maxPc} PC`}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-xs font-semibold text-slate-500 dark:text-neutral-400">
                <th className="py-4 pl-6 pr-4 whitespace-nowrap">Jam Sesi</th>
                <th className="py-4 px-4 whitespace-nowrap">Batch</th>
                <th className="py-4 px-4 whitespace-nowrap">Materi Berjalan</th>
                <th className="py-4 px-4 whitespace-nowrap">Mentor</th>
                <th className="py-4 px-4 whitespace-nowrap">Terisi / Kapasitas</th>
                {userRole === 'mentor' && (
                  <th className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                    Aksi
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] text-sm">
              {SUNDAY_SCHEDULE.map((slot) => {
                const isOnlineSlot = slot.batches.includes(ONLINE_BATCH_NUMBER);
                const isUserBatch = slot.batches.includes(activeBatch);
                const slotStudents = students.filter((s) =>
                  isOnlineSlot
                    ? s.batch === ONLINE_BATCH_NUMBER || s.learningMode === 'online'
                    : slot.batches.includes(s.batch) && s.learningMode !== 'online'
                );
                const occupiedPc = slotStudents.length;
                const fillPercent = Math.min(
                  100,
                  Math.round((occupiedPc / slot.maxPc) * 100)
                );

                return (
                  <tr
                    key={slot.id}
                    className={`transition-colors duration-150 ${
                      isUserBatch
                        ? 'bg-[#C81E1E]/[0.045] dark:bg-[#E5B94C]/[0.08]'
                        : 'hover:bg-slate-50/80 dark:hover:bg-white/[0.025]'
                    }`}
                  >
                    <td className="py-4 pl-6 pr-4 font-mono font-medium tabular-nums text-[#1E293B] dark:text-white whitespace-nowrap">
                      {slot.time}
                    </td>

                    <td className="py-4 px-4 align-top">
                      <div className="flex items-center gap-2.5 whitespace-nowrap">
                        <span className="font-semibold tabular-nums text-[#1E293B] dark:text-white">
                          {slot.batchLabel}
                        </span>
                        {isUserBatch && (
                          <span className="text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
                            Aktif
                          </span>
                        )}
                      </div>
                      {(() => {
                        const batchStudentNames = slotStudents.map((s) => s.name);
                        if (batchStudentNames.length === 0) {
                          return (
                            <p className="mt-1 text-[11px] text-slate-400 dark:text-neutral-500">
                              Belum ada siswa
                            </p>
                          );
                        }
                        return (
                          <div className="mt-1.5 flex flex-wrap gap-1 max-w-[260px]">
                            {batchStudentNames.map((stuName, idx) => (
                              <span
                                key={`${slot.id}-stu-${idx}`}
                                className="inline-block px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] text-[11px] font-medium text-slate-700 dark:text-neutral-200"
                              >
                                {stuName}
                              </span>
                            ))}
                          </div>
                        );
                      })()}
                    </td>

                    <td className="py-4 px-4 text-slate-600 dark:text-neutral-300 min-w-[220px]">
                      {slot.activeTopic}
                    </td>

                    <td className="py-4 px-4 text-slate-600 dark:text-neutral-300 whitespace-nowrap">
                      {slot.mentorName}
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-20 h-1.5 rounded-full bg-slate-100 dark:bg-[#131314] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              occupiedPc >= Math.max(1, slot.maxPc - 1)
                                ? 'bg-[#C81E1E] dark:bg-[#EF5350]'
                                : 'bg-[#C48A14] dark:bg-[#E5B94C]'
                            }`}
                            style={{ width: `${fillPercent}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-neutral-300">
                          {isOnlineSlot ? `${occupiedPc} Online` : `${occupiedPc}/${slot.maxPc} PC`}
                        </span>
                      </div>
                    </td>

                    {userRole === 'mentor' && (
                      <td className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onInspectBatchStudents(slot.batches[0])}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer"
                        >
                          <span>Panel Mentor</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      )}

      <p className="text-xs text-slate-400 dark:text-neutral-500 tabular-nums px-1">
        Jeda istirahat lab berlangsung pukul 12.00–13.00 dan 14.00–15.00 WIB.
      </p>
    </div>
  );
};
