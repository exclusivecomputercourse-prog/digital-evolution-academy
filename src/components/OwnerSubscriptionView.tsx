import React, { useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  CreditCard,
  Eye,
  GraduationCap,
  RotateCcw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { ApplicantRecord, StudentRecord, SubscriptionType } from '../types/lms';
import {
  JANUARY_2027_VALIDITY_LABEL,
  resolveOwnerSubscriptionSummary,
} from '../utils/subscription';

interface OwnerSubscriptionViewProps {
  students: StudentRecord[];
  applicants?: ApplicantRecord[];
  onDeactivateSubscription: (studentId: string) => void;
  onActivateSubscription: (studentId: string) => void;
  onMarkManualPaid?: (studentId: string, amount: number) => void;
  onGraduateSubscription: (studentId: string) => void;
  onChangeSubscriptionType: (studentId: string, nextType: SubscriptionType) => void;
  onOpenRegistrations?: () => void;
  onOpenCashJournal?: () => void;
}

type SubscriptionFilter = 'all' | 'paid' | 'unpaid' | 'deactivated' | 'graduated';
type TypeFilter = 'all' | SubscriptionType;

export const OwnerSubscriptionView: React.FC<OwnerSubscriptionViewProps> = ({
  students,
  applicants = [],
  onDeactivateSubscription,
  onActivateSubscription,
  onMarkManualPaid,
  onGraduateSubscription,
  onChangeSubscriptionType,
  onOpenRegistrations,
  onOpenCashJournal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<SubscriptionFilter>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [paidNotice, setPaidNotice] = useState<string | null>(null);
  const [previewProof, setPreviewProof] = useState<{
    studentName: string;
    url: string;
    validityLabel: string;
  } | null>(null);

  const rows = useMemo(() => {
    return students
      .map((student) => resolveOwnerSubscriptionSummary(student))
      .sort((a, b) => {
        // Paid/Active incoming proofs first, then Unpaid, then Deactivated
        if (a.isPaid !== b.isPaid) return a.isPaid ? -1 : 1;
        if (a.isDeactivated !== b.isDeactivated) return a.isDeactivated ? 1 : -1;
        return a.studentName.localeCompare(b.studentName);
      });
  }, [students]);

  const counts = useMemo(() => {
    let paid = 0;
    let unpaid = 0;
    let deactivated = 0;
    let graduated = 0;
    for (const r of rows) {
      if (r.isPaid) paid += 1;
      else unpaid += 1;
      if (r.isDeactivated) deactivated += 1;
      if (r.isGraduated) graduated += 1;
    }
    return { total: rows.length, paid, unpaid, deactivated, graduated };
  }, [rows]);

  const applicantsWithProof = useMemo(
    () => applicants.filter((a) => Boolean(a.transferProofDataUrl?.trim())),
    [applicants]
  );

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((row) => {
      if (filterMode === 'paid' && !row.isPaid) return false;
      if (filterMode === 'unpaid' && (row.isPaid || row.isDeactivated)) return false;
      if (filterMode === 'deactivated' && !row.isDeactivated) return false;
      if (filterMode === 'graduated' && !row.isGraduated) return false;
      if (typeFilter !== 'all' && row.subscriptionType !== typeFilter) return false;
      if (!q) return true;
      return (
        row.studentName.toLowerCase().includes(q) ||
        row.parentName.toLowerCase().includes(q) ||
        row.parentPhone.toLowerCase().includes(q) ||
        row.subscriptionTypeLabel.toLowerCase().includes(q) ||
        `level ${row.level}`.includes(q)
      );
    });
  }, [rows, filterMode, typeFilter, searchQuery]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-600 dark:text-[#E5B94C]">
            IDS Command Center · Billing &amp; Access Control
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E293B] dark:text-white mt-0.5 flex items-center gap-2.5">
            <CreditCard className="w-6 h-6 text-[#C81E1E] dark:text-[#E5B94C]" />
            <span>Subscription</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
            Batch 1–2 default to <strong>Free Subs</strong> (ID Card validity); Regular, Free &amp; Voucher subscriptions activate{' '}
            <strong className="text-emerald-700 dark:text-emerald-300">
              {JANUARY_2027_VALIDITY_LABEL}
            </strong>{' '}
            upon incoming transfer proof.
          </p>
        </div>

        {/* Summary Counters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-xs">
            <span className="text-slate-500 dark:text-neutral-400">Paid: </span>
            <strong className="font-mono text-emerald-600 dark:text-emerald-400">
              {counts.paid}
            </strong>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-xs">
            <span className="text-slate-500 dark:text-neutral-400">Unpaid: </span>
            <strong className="font-mono text-amber-600 dark:text-amber-300">
              {counts.unpaid}
            </strong>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-xs">
            <span className="text-slate-500 dark:text-neutral-400">Deactivated: </span>
            <strong className="font-mono text-rose-600 dark:text-rose-400">
              {counts.deactivated}
            </strong>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-xs">
            <span className="text-slate-500 dark:text-neutral-400">Graduated: </span>
            <strong className="font-mono text-blue-600 dark:text-blue-400">
              {counts.graduated}
            </strong>
          </div>
        </div>
      </div>

      {/* Incoming Applicant Proof Notice (if any new registration proof is still in Registrations) */}
      {paidNotice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-300/80 dark:border-emerald-500/35 bg-emerald-50/85 dark:bg-emerald-950/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{paidNotice}</span>
          </div>
          <div className="flex items-center gap-2">
            {onOpenCashJournal && (
              <button
                type="button"
                onClick={onOpenCashJournal}
                className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
              >
                Open Cash In Journal
              </button>
            )}
            <button
              type="button"
              onClick={() => setPaidNotice(null)}
              className="text-[11px] text-emerald-700 dark:text-emerald-300 underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {applicantsWithProof.length > 0 && (
        <div className="rounded-xl border border-emerald-300/70 dark:border-emerald-500/30 bg-emerald-50/80 dark:bg-emerald-950/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              <strong>{applicantsWithProof.length}</strong> new applicant(s) uploaded transfer
              proof in Registrations and will receive{' '}
              <strong>{JANUARY_2027_VALIDITY_LABEL}</strong> validity once assigned to a batch.
            </span>
          </div>
          {onOpenRegistrations && (
            <button
              type="button"
              onClick={onOpenRegistrations}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
            >
              Open Registrations
            </button>
          )}
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#1E1F20] p-3.5 rounded-2xl border border-slate-200 dark:border-white/10">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student, parent name, or parent phone..."
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `All (${counts.total})` },
              { id: 'paid', label: `Paid (${counts.paid})` },
              { id: 'unpaid', label: `Unpaid (${counts.unpaid - counts.deactivated})` },
              { id: 'deactivated', label: `Deactivated (${counts.deactivated})` },
              { id: 'graduated', label: `Graduated (${counts.graduated})` },
            ] as { id: SubscriptionFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`h-8 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                filterMode === tab.id
                  ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#090D16]'
                  : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-neutral-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <span className="hidden sm:inline-block w-px h-5 bg-slate-200 dark:bg-white/10 mx-1" />
          {(
            [
              { id: 'all', label: 'All Types' },
              { id: 'regular', label: 'Regular' },
              { id: 'free', label: 'Free' },
              { id: 'voucher', label: 'Voucher' },
            ] as { id: TypeFilter; label: string }[]
          ).map((tp) => (
            <button
              key={tp.id}
              type="button"
              onClick={() => setTypeFilter(tp.id)}
              className={`h-8 px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                typeFilter === tp.id
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-neutral-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {tp.label}
            </button>
          ))}
        </div>
      </div>

      {/* Subscription Table (Requested fields only) */}
      <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                <th className="py-3 pl-4 pr-3">Student Name</th>
                <th className="py-3 px-3">Level</th>
                <th className="py-3 px-3">Parent Name</th>
                <th className="py-3 px-3">Parent Phone</th>
                <th className="py-3 px-3">Sub Type</th>
                <th className="py-3 px-3">Subscription Validity</th>
                <th className="py-3 px-3">Pending Payment</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 pr-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] text-xs">
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-10 text-center text-slate-400 dark:text-neutral-500"
                  >
                    No subscription records match your current filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr
                    key={row.studentId}
                    className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-3.5 pl-4 pr-3 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {row.studentName}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.07] font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        Level {row.level}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-slate-700 dark:text-neutral-200 whitespace-nowrap">
                      {row.parentName}
                    </td>

                    <td className="py-3.5 px-3 font-mono text-[11px] text-slate-600 dark:text-neutral-300 whitespace-nowrap tabular-nums">
                      {row.parentPhone}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <select
                        aria-label={`Subscription type for ${row.studentName}`}
                        value={row.subscriptionType}
                        onChange={(e) =>
                          onChangeSubscriptionType(
                            row.studentId,
                            e.target.value as SubscriptionType
                          )
                        }
                        className={`h-7 px-2 rounded-lg border text-[11px] font-bold cursor-pointer focus:outline-none ${
                          row.subscriptionType === 'free'
                            ? 'bg-emerald-50 dark:bg-[#112A22] border-emerald-300/80 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                            : row.subscriptionType === 'voucher'
                              ? 'bg-purple-50 dark:bg-[#241A36] border-purple-300/80 dark:border-purple-500/40 text-purple-700 dark:text-purple-300'
                              : 'bg-slate-100 dark:bg-[#252830] border-slate-300/80 dark:border-white/15 text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        <option value="regular" className="bg-white text-slate-900 dark:bg-[#1E1F20] dark:text-slate-100 font-semibold">
                          Regular
                        </option>
                        <option value="free" className="bg-white text-slate-900 dark:bg-[#1E1F20] dark:text-slate-100 font-semibold">
                          Free
                        </option>
                        <option value="voucher" className="bg-white text-slate-900 dark:bg-[#1E1F20] dark:text-slate-100 font-semibold">
                          Voucher
                        </option>
                      </select>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {row.isDeactivated ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-950/50 text-[11px] font-bold text-rose-700 dark:text-rose-300">
                          <Ban className="w-3 h-3" />
                          <span>Deactivated</span>
                        </span>
                      ) : row.isGraduated ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-500/30 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                          <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                          <span>Graduated</span>
                        </span>
                      ) : row.isActivePeriod ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-500/30 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{row.validityLabel}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-[11px] font-semibold text-slate-500 dark:text-neutral-400">
                          {row.validityLabel}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-mono text-[11px] font-semibold tabular-nums ${
                            row.pendingPaymentAmount > 0
                              ? 'text-amber-700 dark:text-amber-300'
                              : 'text-slate-500 dark:text-neutral-400'
                          }`}
                        >
                          {row.pendingPaymentLabel}
                        </span>
                        {row.hasTransferProof && row.transferProofDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewProof({
                                studentName: row.studentName,
                                url: row.transferProofDataUrl!,
                                validityLabel: row.validityLabel,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-500/30 text-[10px] font-semibold text-blue-700 dark:text-blue-300 hover:opacity-90 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Proof</span>
                          </button>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {row.isPaid ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                          Paid
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const amount =
                              row.pendingPaymentAmount > 0
                                ? row.pendingPaymentAmount
                                : 100000;
                            if (onMarkManualPaid) {
                              onMarkManualPaid(row.studentId, amount);
                            } else {
                              onActivateSubscription(row.studentId);
                            }
                            setPaidNotice(
                              `${row.studentName} marked Paid (Rp ${amount.toLocaleString('id-ID')}) & recorded in Cash In Journal.`
                            );
                          }}
                          title="Click manually to mark Paid & record in Cash In Journal"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 dark:hover:text-white transition-colors cursor-pointer"
                        >
                          <span>Unpaid</span>
                          <span className="text-[10px] opacity-80">→ Paid</span>
                        </button>
                      )}
                    </td>

                    <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
                      {row.isDeactivated ? (
                        <div className="inline-flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-[11px] font-bold text-slate-500 dark:text-neutral-400">
                            Deactivated
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const amount =
                                row.pendingPaymentAmount > 0
                                  ? row.pendingPaymentAmount
                                  : 100000;
                              if (onMarkManualPaid) {
                                onMarkManualPaid(row.studentId, amount);
                              } else {
                                onActivateSubscription(row.studentId);
                              }
                              setPaidNotice(
                                `${row.studentName} reactivated & marked Paid in Cash In Journal.`
                              );
                            }}
                            title="Reactivate 01-31 January 2027 subscription"
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-emerald-300/80 dark:border-emerald-500/35 bg-emerald-50 dark:bg-emerald-950/35 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:opacity-90 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Activate</span>
                          </button>
                          {!row.isGraduated && (
                            <button
                              type="button"
                              onClick={() => onGraduateSubscription(row.studentId)}
                              title="Mark student as Graduated"
                              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-blue-300/80 dark:border-blue-500/35 bg-blue-50 dark:bg-blue-950/35 text-[11px] font-bold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950/60 transition-colors cursor-pointer"
                            >
                              <GraduationCap className="w-3.5 h-3.5" />
                              <span>Graduated</span>
                            </button>
                          )}
                        </div>
                      ) : row.isGraduated ? (
                        <div className="inline-flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-500/30 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                            <GraduationCap className="w-3.5 h-3.5" />
                            <span>Graduated</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => onDeactivateSubscription(row.studentId)}
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-rose-300/80 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/35 text-[11px] font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                          >
                            <Ban className="w-3 h-3" />
                            <span>Deactivate</span>
                          </button>
                        </div>
                      ) : row.isActivePeriod ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onDeactivateSubscription(row.studentId)}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-rose-300/80 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/35 text-[11px] font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>Deactivate</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onGraduateSubscription(row.studentId)}
                            title="Mark student as Graduated"
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-blue-300/80 dark:border-blue-500/40 bg-blue-50 dark:bg-blue-950/35 text-[11px] font-bold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950/60 transition-colors cursor-pointer"
                          >
                            <GraduationCap className="w-3.5 h-3.5" />
                            <span>Graduated</span>
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              const amount =
                                row.pendingPaymentAmount > 0
                                  ? row.pendingPaymentAmount
                                  : 100000;
                              if (onMarkManualPaid) {
                                onMarkManualPaid(row.studentId, amount);
                              } else {
                                onActivateSubscription(row.studentId);
                              }
                              setPaidNotice(
                                `${row.studentName} marked Paid (Rp ${amount.toLocaleString('id-ID')}) & recorded in Cash In Journal.`
                              );
                            }}
                            title="Mark Paid & Activate 01-31 January 2027"
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-emerald-300/80 dark:border-emerald-500/35 bg-emerald-50 dark:bg-emerald-950/35 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:opacity-90 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Mark Paid</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeactivateSubscription(row.studentId)}
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-rose-300/80 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/35 text-[11px] font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                          >
                            <Ban className="w-3 h-3" />
                            <span>Deactivate</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onGraduateSubscription(row.studentId)}
                            title="Mark student as Graduated"
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-blue-300/80 dark:border-blue-500/40 bg-blue-50 dark:bg-blue-950/35 text-[11px] font-bold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950/60 transition-colors cursor-pointer"
                          >
                            <GraduationCap className="w-3.5 h-3.5" />
                            <span>Graduated</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transfer Proof Modal */}
      {previewProof && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewProof(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Transfer Proof · {previewProof.studentName}
                </h2>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                  Validity: {previewProof.validityLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                aria-label="Close transfer proof preview"
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 inline-flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-[#131314] flex flex-col items-center gap-3">
              <img
                src={previewProof.url}
                alt={`Transfer proof ${previewProof.studentName}`}
                className="max-h-[65vh] w-auto rounded-xl object-contain border border-slate-200 dark:border-white/10"
              />
              <div className="w-full flex items-center justify-center gap-1.5 text-[11px] text-slate-500 dark:text-neutral-400">
                <ShieldAlert className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Incoming proof automatically unlocks {JANUARY_2027_VALIDITY_LABEL}.</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
