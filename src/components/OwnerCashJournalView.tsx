import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react';
import { formatBatchLabel } from '../data/mockData';
import {
  CashEntrySource,
  CashJournalEntry,
  StudentRecord,
} from '../types/lms';

interface OwnerCashJournalViewProps {
  entries: CashJournalEntry[];
  students: StudentRecord[];
  onAddCashEntry: (input: {
    studentId?: string;
    studentName: string;
    amount: number;
    paymentMethod: CashJournalEntry['paymentMethod'];
    note?: string;
  }) => void;
  onDeleteCashEntry: (entryId: string) => void;
  onSyncPaidStudentsToJournal: () => number;
}

type SourceFilter = 'all' | CashEntrySource;

function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}

function formatDateTimeId(iso: string): string {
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

function getSourceBadge(source: CashEntrySource): {
  label: string;
  className: string;
} {
  if (source === 'manual-subscription') {
    return {
      label: 'Unpaid → Paid',
      className:
        'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300',
    };
  }
  if (source === 'transfer-proof') {
    return {
      label: 'Transfer Proof',
      className: 'bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300',
    };
  }
  if (source === 'voucher') {
    return {
      label: 'Voucher',
      className:
        'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300',
    };
  }
  return {
    label: 'Manual Journal',
    className:
      'bg-amber-100 dark:bg-amber-950/60 text-[#B45309] dark:text-[#E5B94C]',
  };
}

export const OwnerCashJournalView: React.FC<OwnerCashJournalViewProps> = ({
  entries,
  students,
  onAddCashEntry,
  onDeleteCashEntry,
  onSyncPaidStudentsToJournal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [customPayerName, setCustomPayerName] = useState('');
  const [amountInput, setAmountInput] = useState('100000');
  const [paymentMethod, setPaymentMethod] =
    useState<CashJournalEntry['paymentMethod']>('Cash / Manual');
  const [noteInput, setNoteInput] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const sortedEntries = useMemo(
    () => [...entries].sort((a, b) => b.recordedAt.localeCompare(a.recordedAt)),
    [entries]
  );

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedEntries.filter((entry) => {
      if (sourceFilter !== 'all' && entry.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        entry.studentName.toLowerCase().includes(q) ||
        (entry.studentCode ?? '').toLowerCase().includes(q) ||
        (entry.note ?? '').toLowerCase().includes(q) ||
        entry.paymentMethod.toLowerCase().includes(q)
      );
    });
  }, [sortedEntries, sourceFilter, searchQuery]);

  const totals = useMemo(() => {
    let totalCash = 0;
    let manualSubCash = 0;
    let transferAndOtherCash = 0;
    for (const e of entries) {
      totalCash += e.amount;
      if (e.source === 'manual-subscription') manualSubCash += e.amount;
      else transferAndOtherCash += e.amount;
    }
    return {
      totalCash,
      manualSubCash,
      transferAndOtherCash,
      count: entries.length,
    };
  }, [entries]);

  const handleSelectStudent = (studentId: string) => {
    setSelectedStudentId(studentId);
    const stu = students.find((s) => s.id === studentId);
    if (stu) {
      setCustomPayerName(stu.name);
      const fee =
        stu.monthlyFee ??
        (stu.learningMode === 'online'
          ? 50000
          : stu.learningMode === 'vip'
            ? 250000
            : stu.learningMode === 'voucher'
              ? 400000
              : 100000);
      setAmountInput(String(fee));
    }
  };

  const handleCreateEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amountInput);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setNotice('Nominal uang masuk harus lebih dari 0.');
      return;
    }
    const cleanName = customPayerName.trim().toUpperCase();
    if (!cleanName) {
      setNotice('Nama siswa / pembayar wajib diisi.');
      return;
    }
    onAddCashEntry({
      studentId: selectedStudentId || undefined,
      studentName: cleanName,
      amount: Math.round(numericAmount),
      paymentMethod,
      note: noteInput.trim() || undefined,
    });
    setNotice(
      `Uang masuk ${formatRupiah(numericAmount)} dari ${cleanName} dicatat ke Jurnal.`
    );
    setSelectedStudentId('');
    setCustomPayerName('');
    setNoteInput('');
    setFormOpen(false);
  };

  const handleExportCsv = () => {
    const escapeCell = (v: string | number | undefined | null) =>
      `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'No',
      'Date & Time',
      'Student / Payer',
      'ID',
      'Batch',
      'Method',
      'Source',
      'Amount (Rp)',
      'Validity',
      'Note',
    ];
    const rows = filteredEntries.map((entry, idx) => [
      idx + 1,
      formatDateTimeId(entry.recordedAt),
      entry.studentName,
      entry.studentCode ?? '-',
      entry.batch ? formatBatchLabel(entry.batch) : '-',
      entry.paymentMethod,
      getSourceBadge(entry.source).label,
      entry.amount,
      entry.validityLabel ?? '-',
      entry.note ?? '-',
    ]);
    const csv = `\uFEFF${headers.map(escapeCell).join(',')}\n${rows
      .map((r) => r.map(escapeCell).join(','))
      .join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jurnal-uang-masuk-ids-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-600 dark:text-[#E5B94C]">
            IDS Command Center · Keuangan Lab
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E293B] dark:text-white mt-0.5 flex items-center gap-2.5">
            <Wallet className="w-6 h-6 text-[#C81E1E] dark:text-[#E5B94C]" />
            <span>Cash In Journal (Jurnal Uang Masuk)</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
            Mencatat otomatis setiap klik manual <strong>Unpaid → Paid</strong> pada menu Subscription, bukti transfer masuk, voucher, dan setoran manual Owner.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const added = onSyncPaidStudentsToJournal();
              setNotice(
                added > 0
                  ? `${added} data pembayaran lama (Transfer/Voucher) disinkronkan ke Jurnal.`
                  : 'Seluruh siswa berbayar yang sudah punya bukti sudah tercatat di Jurnal.'
              );
            }}
            className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-700 dark:text-neutral-200 hover:border-sky-400 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-sky-500" />
            <span>Sync Paid Transfer/Voucher</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredEntries.length === 0}
            className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-700 dark:text-neutral-200 hover:border-amber-400 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV ({filteredEntries.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setFormOpen((v) => !v)}
            className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#090D16] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Catat Uang Masuk</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-4">
          <p className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400">
            Total Uang Masuk
          </p>
          <p className="mt-1 text-xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatRupiah(totals.totalCash)}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-4">
          <p className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400">
            Dari Klik Unpaid → Paid
          </p>
          <p className="mt-1 text-xl font-extrabold font-mono text-[#B45309] dark:text-[#E5B94C] tabular-nums">
            {formatRupiah(totals.manualSubCash)}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-4">
          <p className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400">
            Transfer, Voucher &amp; Manual
          </p>
          <p className="mt-1 text-xl font-extrabold font-mono text-sky-600 dark:text-sky-400 tabular-nums">
            {formatRupiah(totals.transferAndOtherCash)}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-4">
          <p className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400">
            Jumlah Transaksi
          </p>
          <p className="mt-1 text-xl font-extrabold font-mono text-slate-900 dark:text-white tabular-nums">
            {totals.count}
          </p>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-300/70 dark:border-emerald-500/35 bg-emerald-50/85 dark:bg-emerald-950/35 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-2"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[11px] underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Optional Manual Cash Entry Form */}
      {formOpen && (
        <form
          onSubmit={handleCreateEntry}
          className="rounded-2xl bg-white dark:bg-[#1E1F20] border border-amber-300/70 dark:border-[#E5B94C]/35 p-4 sm:p-5 space-y-4"
        >
          <h2 className="text-sm font-bold text-[#1E293B] dark:text-white">
            Tambah Catatan Uang Masuk Manual
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-neutral-300 mb-1">
                Pilih Siswa (Opsional)
              </label>
              <select
                value={selectedStudentId}
                onChange={(e) => handleSelectStudent(e.target.value)}
                className="w-full h-9 px-2.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/15 text-xs text-slate-800 dark:text-white"
              >
                <option value="" className="bg-white text-slate-900 dark:bg-[#1E1F20] dark:text-slate-100">
                  -- Input Pembayar Bebas --
                </option>
                {students.map((s) => (
                  <option
                    key={s.id}
                    value={s.id}
                    className="bg-white text-slate-900 dark:bg-[#1E1F20] dark:text-slate-100"
                  >
                    {s.name} ({s.studentCode})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-neutral-300 mb-1">
                Nama Siswa / Pembayar *
              </label>
              <input
                type="text"
                required
                value={customPayerName}
                onChange={(e) => setCustomPayerName(e.target.value)}
                placeholder="NAMA PEMBAYAR"
                className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/15 text-xs text-slate-800 dark:text-white uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-neutral-300 mb-1">
                Nominal (Rp) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/15 text-xs font-mono text-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-neutral-300 mb-1">
                Metode Pembayaran
              </label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value as CashJournalEntry['paymentMethod']
                  )
                }
                className="w-full h-9 px-2.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/15 text-xs text-slate-800 dark:text-white"
              >
                <option value="Cash / Manual" className="bg-white text-slate-900 dark:bg-[#1E1F20] dark:text-slate-100">
                  Cash / Manual
                </option>
                <option value="Bank Transfer" className="bg-white text-slate-900 dark:bg-[#1E1F20] dark:text-slate-100">
                  Bank Transfer
                </option>
                <option value="Voucher" className="bg-white text-slate-900 dark:bg-[#1E1F20] dark:text-slate-100">
                  Voucher
                </option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="flex-1">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-neutral-300 mb-1">
                Keterangan / Catatan
              </label>
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Contoh: SPP Bulan Januari 2027 (Tunai di Lab)"
                className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/15 text-xs text-slate-800 dark:text-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-600 dark:text-neutral-300 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                Simpan ke Jurnal
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#1E1F20] p-3.5 rounded-2xl border border-slate-200 dark:border-white/10">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama siswa, kode ID, atau keterangan..."
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'manual-subscription', label: 'Unpaid → Paid' },
              { id: 'transfer-proof', label: 'Transfer Proof' },
              { id: 'voucher', label: 'Voucher' },
              { id: 'manual-journal', label: 'Manual Entry' },
            ] as { id: SourceFilter; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSourceFilter(f.id)}
              className={`h-8 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                sourceFilter === f.id
                  ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#090D16]'
                  : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-neutral-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Entries Table */}
      <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                <th className="py-3 pl-4 pr-3">No</th>
                <th className="py-3 px-3">Date &amp; Time</th>
                <th className="py-3 px-3">Student / Payer</th>
                <th className="py-3 px-3">Batch</th>
                <th className="py-3 px-3">Method</th>
                <th className="py-3 px-3">Source</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Note</th>
                <th className="py-3 pl-3 pr-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-10 text-center text-slate-400 dark:text-neutral-500"
                  >
                    Belum ada catatan uang masuk. Klik status <strong>Unpaid → Paid</strong> pada menu Subscription atau tekan <strong>Catat Uang Masuk</strong>.
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry, idx) => {
                  const srcBadge = getSourceBadge(entry.source);
                  return (
                    <tr
                      key={entry.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-3.5 pl-4 pr-3 font-mono text-slate-400">
                        {idx + 1}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-slate-600 dark:text-neutral-300 whitespace-nowrap">
                        {formatDateTimeId(entry.recordedAt)}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {entry.studentName}
                        </div>
                        {entry.studentCode && (
                          <div className="text-[10px] font-mono text-slate-400">
                            {entry.studentCode}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap text-slate-600 dark:text-neutral-300">
                        {entry.batch ? formatBatchLabel(entry.batch) : '-'}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap text-slate-700 dark:text-neutral-200">
                        {entry.paymentMethod}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${srcBadge.className}`}
                        >
                          {srcBadge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-mono font-extrabold text-emerald-600 dark:text-emerald-400 whitespace-nowrap tabular-nums">
                        {formatRupiah(entry.amount)}
                      </td>
                      <td className="py-3.5 px-3 text-slate-500 dark:text-neutral-400 max-w-xs truncate">
                        {entry.note ?? entry.validityLabel ?? '-'}
                      </td>
                      <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onDeleteCashEntry(entry.id)}
                          title="Delete journal entry"
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
