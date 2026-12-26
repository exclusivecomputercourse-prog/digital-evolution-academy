import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  Pencil,
  RotateCcw,
  Search,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  BATCH_LIST,
  BATCH_TIME_MAP,
  formatBatchLabel,
} from '../data/mockData';
import { BatchNumber, StudentRecord } from '../types/lms';
import {
  buildWhatsAppChatUrl,
  interpolateWaTemplate,
  normalizePhoneNumber,
} from '../utils/phone';
import { resolveOwnerSubscriptionSummary } from '../utils/subscription';

interface OwnerWaCenterViewProps {
  students: StudentRecord[];
  onUpdateStudentPhones?: (
    studentId: string,
    patch: { parentPhoneNumber?: string; phoneNumber?: string }
  ) => void;
}

type RecipientTarget = 'parent' | 'student';
type WaStatusFilter = 'all' | 'ready' | 'unpaid' | 'missing';

interface WaTemplatePreset {
  id: string;
  label: string;
  body: string;
}

const WA_TEMPLATE_PRESETS: WaTemplatePreset[] = [
  {
    id: 'schedule',
    label: 'Schedule Reminder',
    body:
      'Assalamualaikum Bapak/Ibu {parentName}, mengingatkan jadwal praktik IDS Lab ananda {studentName} ({batch}) pada hari Minggu sesuai sesi aktif. Mohon hadir tepat waktu dan membawa catatan seperlunya. Terima kasih.',
  },
  {
    id: 'payment',
    label: 'Subscription Unpaid',
    body:
      'Assalamualaikum Bapak/Ibu {parentName}, menginformasikan langganan IDS Lab ananda {studentName} ({batch}, {level}) masih tercatat tagihan {pendingPayment}. Pembayaran dapat melalui Bank Mandiri 1320018208604 a.n. Muslih Solihin lalu konfirmasi/unggah bukti. Terima kasih.',
  },
  {
    id: 'progress',
    label: 'Progress Update',
    body:
      'Assalamualaikum Bapak/Ibu {parentName}, mengabarkan perkembangan ananda {studentName} ({studentCode}) di IDS Lab saat ini berada pada {level} ({batch}). Mohon dukungan agar ananda rutin berlatih mengetik dan tugas mandiri di rumah. Terima kasih.',
  },
  {
    id: 'custom',
    label: 'Custom Message',
    body:
      'Assalamualaikum Bapak/Ibu {parentName}, informasi dari IDS Lab untuk ananda {studentName} ({batch}): ',
  },
];

const TEMPLATE_VARIABLES = [
  '{parentName}',
  '{studentName}',
  '{studentCode}',
  '{batch}',
  '{level}',
  '{pendingPayment}',
  '{validity}',
];

export const OwnerWaCenterView: React.FC<OwnerWaCenterViewProps> = ({
  students,
  onUpdateStudentPhones,
}) => {
  const [targetType, setTargetType] = useState<RecipientTarget>('parent');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('schedule');
  const [messageBody, setMessageBody] = useState<string>(
    WA_TEMPLATE_PRESETS[0].body
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [batchFilter, setBatchFilter] = useState<BatchNumber | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<WaStatusFilter>('all');
  const [sentIds, setSentIds] = useState<Record<string, string>>({});
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [draftParentPhone, setDraftParentPhone] = useState('');
  const [draftStudentPhone, setDraftStudentPhone] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const rows = useMemo(() => {
    return students
      .map((student) => {
        const sub = resolveOwnerSubscriptionSummary(student);
        const batchName = formatBatchLabel(student.batch);
        const batchSchedule = BATCH_TIME_MAP[student.batch] ?? '';
        const batchLabel = batchSchedule
          ? `${batchName} (${batchSchedule})`
          : batchName;
        const personalizedMessage = interpolateWaTemplate(messageBody, {
          studentName: student.name,
          parentName: student.parentName,
          studentCode: student.studentCode,
          batch: batchLabel,
          level: student.level,
          validity: sub.validityLabel,
          pendingPayment: sub.pendingPaymentLabel,
        });
        const parentPhone = normalizePhoneNumber(student.parentPhoneNumber);
        const studentPhone = normalizePhoneNumber(student.phoneNumber);
        const parentWaUrl = buildWhatsAppChatUrl(parentPhone, personalizedMessage);
        const studentWaUrl = buildWhatsAppChatUrl(studentPhone, personalizedMessage);
        return {
          student,
          sub,
          batchName,
          personalizedMessage,
          parentPhone,
          studentPhone,
          parentWaUrl,
          studentWaUrl,
        };
      })
      .sort((a, b) => {
        if (a.student.batch !== b.student.batch) {
          return a.student.batch - b.student.batch;
        }
        return a.student.name.localeCompare(b.student.name);
      });
  }, [students, messageBody]);

  const counts = useMemo(() => {
    let parentReady = 0;
    let studentReady = 0;
    let missingParent = 0;
    let unpaidCount = 0;
    for (const r of rows) {
      if (r.parentWaUrl) parentReady += 1;
      else missingParent += 1;
      if (r.studentWaUrl) studentReady += 1;
      if (!r.sub.isPaid) unpaidCount += 1;
    }
    return {
      total: rows.length,
      parentReady,
      studentReady,
      missingParent,
      unpaidCount,
    };
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((row) => {
      if (batchFilter !== 'all' && row.student.batch !== batchFilter) {
        return false;
      }
      const primaryUrl =
        targetType === 'parent' ? row.parentWaUrl : row.studentWaUrl;
      if (statusFilter === 'ready' && !primaryUrl) return false;
      if (statusFilter === 'unpaid' && row.sub.isPaid) return false;
      if (statusFilter === 'missing' && primaryUrl) return false;
      if (!q) return true;
      return (
        row.student.name.toLowerCase().includes(q) ||
        (row.student.parentName ?? '').toLowerCase().includes(q) ||
        row.student.studentCode.toLowerCase().includes(q) ||
        row.parentPhone.toLowerCase().includes(q) ||
        row.studentPhone.toLowerCase().includes(q)
      );
    });
  }, [rows, batchFilter, statusFilter, targetType, searchQuery]);

  const previewRow = filteredRows[0] ?? rows[0];

  const handleSelectTemplate = (preset: WaTemplatePreset) => {
    setSelectedTemplateId(preset.id);
    setMessageBody(preset.body);
  };

  const handleInsertVariable = (token: string) => {
    setMessageBody((prev) =>
      prev.endsWith(' ') || prev.length === 0 ? `${prev}${token}` : `${prev} ${token}`
    );
  };

  const markSentInSession = (studentId: string, recipient: RecipientTarget) => {
    const key = `${studentId}:${recipient}`;
    const timeLabel = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setSentIds((prev) => ({ ...prev, [key]: timeLabel }));
  };

  const startEditingPhones = (student: StudentRecord) => {
    setEditingStudentId(student.id);
    setDraftParentPhone(student.parentPhoneNumber ?? '');
    setDraftStudentPhone(student.phoneNumber ?? '');
  };

  const saveEditingPhones = (studentId: string) => {
    if (!onUpdateStudentPhones) return;
    onUpdateStudentPhones(studentId, {
      parentPhoneNumber: normalizePhoneNumber(draftParentPhone),
      phoneNumber: normalizePhoneNumber(draftStudentPhone),
    });
    setEditingStudentId(null);
  };

  const handleCopyPhone = async (key: string, phone: string) => {
    if (!phone) return;
    try {
      await navigator.clipboard.writeText(phone);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = phone;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1500);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
            IDS Command Center · Free Click-to-Chat
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E293B] dark:text-white mt-0.5 flex items-center gap-2.5">
            <MessageCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <span>WA Center</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
            Opens your personal WhatsApp (Web, Desktop, or Phone) via official{' '}
            <code className="px-1 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-[11px]">
              wa.me
            </code>{' '}
            links with recipient &amp; message pre-filled — 100% free, no API cost, zero ban risk.
          </p>
        </div>

        {/* Summary Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-xs">
            <span className="text-slate-500 dark:text-neutral-400">Parent WA: </span>
            <strong className="font-mono text-emerald-600 dark:text-emerald-400">
              {counts.parentReady}/{counts.total}
            </strong>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-xs">
            <span className="text-slate-500 dark:text-neutral-400">Student WA: </span>
            <strong className="font-mono text-blue-600 dark:text-blue-400">
              {counts.studentReady}/{counts.total}
            </strong>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-xs">
            <span className="text-slate-500 dark:text-neutral-400">Missing Parent: </span>
            <strong className="font-mono text-amber-600 dark:text-amber-300">
              {counts.missingParent}
            </strong>
          </div>
        </div>
      </div>

      {/* Composer Card */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200 dark:border-white/10 p-4 space-y-3.5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Message Template &amp; Target</span>
            </div>

            {/* Target Switch */}
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#131314] p-1 border border-slate-200 dark:border-white/10">
              <button
                type="button"
                onClick={() => setTargetType('parent')}
                className={`h-7 px-3 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  targetType === 'parent'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-neutral-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Parent WA</span>
              </button>
              <button
                type="button"
                onClick={() => setTargetType('student')}
                className={`h-7 px-3 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  targetType === 'student'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-neutral-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Student WA</span>
              </button>
            </div>
          </div>

          {/* Preset Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {WA_TEMPLATE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectTemplate(preset)}
                className={`h-8 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedTemplateId === preset.id
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#090D16]'
                    : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-neutral-300 hover:bg-slate-200 dark:hover:bg-white/10'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Editable Body */}
          <textarea
            rows={4}
            value={messageBody}
            onChange={(e) => setMessageBody(e.target.value)}
            placeholder="Write WhatsApp message template..."
            className="w-full rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 px-3.5 py-2.5 text-xs text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 resize-y"
          />

          {/* Variable Chips */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-400 dark:text-neutral-500 font-semibold mr-1">
              Insert field:
            </span>
            {TEMPLATE_VARIABLES.map((token) => (
              <button
                key={token}
                type="button"
                onClick={() => handleInsertVariable(token)}
                className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-neutral-200 border border-slate-200 dark:border-white/10 font-mono text-[10px] cursor-pointer"
              >
                {token}
              </button>
            ))}
          </div>
        </div>

        {/* Live Preview */}
        <div className="xl:col-span-5 bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200 dark:border-white/10 p-4 flex flex-col justify-between gap-3 shadow-xs">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800 dark:text-white">
                Live Preview
              </span>
              {previewRow && (
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                  Sample: {previewRow.student.name}
                </span>
              )}
            </div>
            <div className="rounded-xl bg-emerald-50/70 dark:bg-[#0D1A15] border border-emerald-200/80 dark:border-emerald-500/25 p-3 text-xs leading-relaxed text-slate-700 dark:text-emerald-100 whitespace-pre-wrap min-h-[108px]">
              {previewRow
                ? previewRow.personalizedMessage
                : 'No student records found to preview.'}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-neutral-400">
            <span>
              Opened in session:{' '}
              <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                {Object.keys(sentIds).length}
              </strong>
            </span>
            {Object.keys(sentIds).length > 0 && (
              <button
                type="button"
                onClick={() => setSentIds({})}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Sent Badges</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white dark:bg-[#1E1F20] p-3.5 rounded-2xl border border-slate-200 dark:border-white/10">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student, parent name, or WA number..."
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <select
            aria-label="Filter by batch"
            value={batchFilter}
            onChange={(e) =>
              setBatchFilter(
                e.target.value === 'all'
                  ? 'all'
                  : (Number(e.target.value) as BatchNumber)
              )
            }
            className="h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="all">All Batches ({counts.total})</option>
            {BATCH_LIST.map((b) => (
              <option key={b} value={b}>
                {formatBatchLabel(b)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `All (${counts.total})` },
              {
                id: 'ready',
                label: `Ready (${targetType === 'parent' ? counts.parentReady : counts.studentReady})`,
              },
              { id: 'unpaid', label: `Unpaid Subs (${counts.unpaidCount})` },
              { id: 'missing', label: 'Missing Number' },
            ] as { id: WaStatusFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`h-8 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-neutral-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recipients Table */}
      <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                <th className="py-3 pl-4 pr-3">Student</th>
                <th className="py-3 px-3">Batch &amp; Level</th>
                <th className="py-3 px-3">Parent Name</th>
                <th className="py-3 px-3">Parent WA</th>
                <th className="py-3 px-3">Student WA</th>
                <th className="py-3 px-3">Subscription</th>
                <th className="py-3 pl-3 pr-4 text-right">Send WhatsApp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] text-xs">
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-slate-400 dark:text-neutral-500"
                  >
                    No recipients match the current filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const isEditing = editingStudentId === row.student.id;
                  const parentSentAt = sentIds[`${row.student.id}:parent`];
                  const studentSentAt = sentIds[`${row.student.id}:student`];
                  const primaryUrl =
                    targetType === 'parent' ? row.parentWaUrl : row.studentWaUrl;
                  const primaryLabel =
                    targetType === 'parent' ? 'Send Parent WA' : 'Send Student WA';
                  const primarySentAt =
                    targetType === 'parent' ? parentSentAt : studentSentAt;

                  return (
                    <tr
                      key={row.student.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-3.5 pl-4 pr-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {row.student.name}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 dark:text-neutral-500">
                          {row.student.studentCode}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.07] font-semibold text-[11px] text-slate-700 dark:text-slate-200">
                            {row.batchName}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 font-mono text-[11px] font-bold text-amber-700 dark:text-amber-300">
                            L{row.student.level}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-slate-700 dark:text-neutral-200 whitespace-nowrap">
                        {row.student.parentName?.trim() || '-'}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {isEditing ? (
                          <input
                            type="tel"
                            value={draftParentPhone}
                            onChange={(e) => setDraftParentPhone(e.target.value)}
                            placeholder="08..."
                            aria-label="Edit parent WA number"
                            className="w-36 h-8 px-2.5 rounded-lg bg-slate-50 dark:bg-[#131314] border border-emerald-400 font-mono text-[11px] text-slate-900 dark:text-white focus:outline-none"
                          />
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <span
                              className={`font-mono text-[11px] tabular-nums ${
                                row.parentPhone
                                  ? 'text-slate-700 dark:text-neutral-200'
                                  : 'text-rose-500 dark:text-rose-400 font-semibold'
                              }`}
                            >
                              {row.parentPhone || 'Missing'}
                            </span>
                            {row.parentPhone && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleCopyPhone(
                                    `${row.student.id}:parent`,
                                    row.parentPhone
                                  )
                                }
                                title="Copy parent phone number"
                                aria-label={`Copy parent phone number ${row.parentPhone}`}
                                className={`inline-flex items-center justify-center w-6 h-6 rounded-md border transition-colors cursor-pointer ${
                                  copiedKey === `${row.student.id}:parent`
                                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                                    : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-slate-400 hover:text-slate-800 dark:hover:text-white'
                                }`}
                              >
                                {copiedKey === `${row.student.id}:parent` ? (
                                  <Check className="w-3 h-3" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {isEditing ? (
                          <input
                            type="tel"
                            value={draftStudentPhone}
                            onChange={(e) => setDraftStudentPhone(e.target.value)}
                            placeholder="08..."
                            aria-label="Edit student WA number"
                            className="w-36 h-8 px-2.5 rounded-lg bg-slate-50 dark:bg-[#131314] border border-blue-400 font-mono text-[11px] text-slate-900 dark:text-white focus:outline-none"
                          />
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <span className="font-mono text-[11px] text-slate-500 dark:text-neutral-400 tabular-nums">
                              {row.studentPhone || '-'}
                            </span>
                            {row.studentPhone && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleCopyPhone(
                                    `${row.student.id}:student`,
                                    row.studentPhone
                                  )
                                }
                                title="Copy student phone number"
                                aria-label={`Copy student phone number ${row.studentPhone}`}
                                className={`inline-flex items-center justify-center w-6 h-6 rounded-md border transition-colors cursor-pointer ${
                                  copiedKey === `${row.student.id}:student`
                                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                                    : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-slate-400 hover:text-slate-800 dark:hover:text-white'
                                }`}
                              >
                                {copiedKey === `${row.student.id}:student` ? (
                                  <Check className="w-3 h-3" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            row.sub.isPaid
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                              : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          {row.sub.paymentStatusLabel} · {row.sub.subscriptionTypeLabel}
                        </span>
                      </td>

                      <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => saveEditingPhones(row.student.id)}
                                title="Save phone numbers"
                                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Save</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingStudentId(null)}
                                title="Cancel edit"
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-neutral-300 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              {onUpdateStudentPhones && (
                                <button
                                  type="button"
                                  onClick={() => startEditingPhones(row.student)}
                                  title="Edit parent or student phone number"
                                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-slate-500 dark:text-neutral-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {primarySentAt && (
                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>{primarySentAt}</span>
                                </span>
                              )}

                              {primaryUrl ? (
                                <a
                                  href={primaryUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() =>
                                    markSentInSession(row.student.id, targetType)
                                  }
                                  className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-[11px] font-bold text-white transition-opacity hover:opacity-90 ${
                                    targetType === 'parent'
                                      ? 'bg-emerald-600'
                                      : 'bg-blue-600'
                                  }`}
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>{primaryLabel}</span>
                                  <ExternalLink className="w-3 h-3 opacity-80" />
                                </a>
                              ) : (
                                <span className="inline-flex items-center h-8 px-3 rounded-lg bg-slate-100 dark:bg-white/[0.05] text-[11px] font-semibold text-slate-400 dark:text-neutral-500 cursor-not-allowed">
                                  No Number
                                </span>
                              )}
                            </>
                          )}
                        </div>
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
