import React from 'react';
import { ArrowRight } from 'lucide-react';
import { MAX_LAB_PC, SUNDAY_SCHEDULE } from '../data/mockData';
import { BatchNumber, StudentRecord, UserRole } from '../types/lms';

interface ScheduleViewProps {
  activeBatch: BatchNumber;
  userRole: UserRole;
  students: StudentRecord[];
  onInspectBatchStudents: (batch: BatchNumber) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  activeBatch,
  userRole,
  students,
  onInspectBatchStudents,
}) => {
  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white">
            Jadwal Batch Lab
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-neutral-400 tabular-nums">
            Hari Minggu · 60 Menit / Sesi · Kapasitas Maks. {MAX_LAB_PC} PC
          </p>
        </div>

        <div className="text-xs font-medium text-slate-500 dark:text-neutral-400 tabular-nums">
          Batch Aktif:{' '}
          <strong className="font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
            Batch {activeBatch}
          </strong>
        </div>
      </section>

      {/* Clean Schedule Table */}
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
                const isUserBatch = slot.batches.includes(activeBatch);
                const occupiedPc = students.filter((s) =>
                  slot.batches.includes(s.batch)
                ).length;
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

                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="font-semibold tabular-nums text-[#1E293B] dark:text-white">
                          {slot.batchLabel}
                        </span>
                        {isUserBatch && (
                          <span className="text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
                            Aktif
                          </span>
                        )}
                      </div>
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
                              occupiedPc >= 19
                                ? 'bg-[#C81E1E] dark:bg-[#EF5350]'
                                : 'bg-[#C48A14] dark:bg-[#E5B94C]'
                            }`}
                            style={{ width: `${fillPercent}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-neutral-300">
                          {occupiedPc}/{slot.maxPc} PC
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

      <p className="text-xs text-slate-400 dark:text-neutral-500 tabular-nums">
        Jeda istirahat lab berlangsung pukul 12.00–13.00 dan 14.00–15.00 WIB.
      </p>
    </div>
  );
};
