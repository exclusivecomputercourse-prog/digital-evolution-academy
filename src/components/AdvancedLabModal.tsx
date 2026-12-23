import React, { Component, Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Database,
  ExternalLink,
  FlaskConical,
  HelpCircle,
  Layers,
  Lock,
  Palette,
  Rocket,
  Sparkles,
  Wand2,
  Workflow,
  X,
} from 'lucide-react';
import {
  getAdvancedLevelKit,
  getAdvancedSessionLabSpec,
} from '../data/advancedModulesData';
import { PracticeTaskItem } from '../types/lms';
import { useFeatureFlags } from '../config/featureFlags';
import { getVirtualLabSpec } from '../features/virtualLab/virtualLabRegistry';
import type { VirtualLabCheckEvent } from '../features/virtualLab/VirtualLabPanel';

const LazyVirtualLabPanel = lazy(() =>
  import('../features/virtualLab/VirtualLabPanel').then((m) => ({
    default: m.VirtualLabPanel,
  }))
);

class VirtualLabErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-950/20 p-3 text-xs text-amber-800 dark:text-amber-200">
          Simulasi opsional gagal dimuat. Kamu tetap dapat mengikuti panduan langkah dan mengirim bukti karya seperti biasa.
        </div>
      );
    }
    return this.props.children;
  }
}

interface AdvancedLabModalProps {
  level: number;
  taskKey: string;
  stepIndex: number;
  studentScopeKey?: string;
  task: PracticeTaskItem;
  canOpenMentorDashboard: boolean;
  hasActiveHelpRequest: boolean;
  initialVirtualLabOpen?: boolean;
  onReportCheckEvent?: (event: VirtualLabCheckEvent) => void;
  onReportSuccess?: () => void;
  onRequestMentorHelp: (note?: string) => void;
  onOpenMentorDashboard: () => void;
  onClose: () => void;
  captureSection: React.ReactNode;
}

export const AdvancedLabModal: React.FC<AdvancedLabModalProps> = ({
  level,
  taskKey,
  studentScopeKey = 'guest',
  task,
  canOpenMentorDashboard,
  hasActiveHelpRequest,
  initialVirtualLabOpen = false,
  onReportCheckEvent,
  onReportSuccess,
  onRequestMentorHelp,
  onOpenMentorDashboard,
  onClose,
  captureSection,
}) => {
  const kit = getAdvancedLevelKit(level);
  const sessionSpec = useMemo(
    () =>
      getAdvancedSessionLabSpec({
        level,
        meetingNumber: task.meetingNumber ?? 49,
        code: task.code ?? `L${level}`,
        title: task.text,
        practiceGuide:
          task.practiceGuide ??
          task.quickGuide?.steps?.[0] ??
          task.text,
        outputTarget:
          task.outputTarget ??
          'Bukti hasil praktik lengkap & terverifikasi.',
      }),
    [level, task]
  );

  const checkStorageKey = `ids_lab_checks_v2:${studentScopeKey}:${taskKey}`;
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>(() => {
    try {
      const raw = window.localStorage.getItem(checkStorageKey);
      return raw ? (JSON.parse(raw) as Record<number, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [activeResourceIdx, setActiveResourceIdx] = useState<number>(0);
  const flags = useFeatureFlags();
  const [virtualLabOpen, setVirtualLabOpen] = useState<boolean>(
    Boolean(initialVirtualLabOpen)
  );
  const virtualLabTriggerRef = useRef<HTMLButtonElement | null>(null);
  const virtualLabSpec = useMemo(
    () =>
      getVirtualLabSpec({
        code: sessionSpec?.code,
        level,
        meetingNumber: task.meetingNumber,
      }),
    [sessionSpec?.code, level, task.meetingNumber]
  );

  useEffect(() => {
    setVirtualLabOpen(Boolean(initialVirtualLabOpen));
  }, [studentScopeKey, taskKey, initialVirtualLabOpen]);

  const toggleVirtualLab = () => {
    setVirtualLabOpen((prev) => {
      const next = !prev;
      if (!next) {
        window.requestAnimationFrame(() => {
          virtualLabTriggerRef.current?.focus();
        });
      }
      return next;
    });
  };

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(checkStorageKey);
      setCheckedItems(raw ? (JSON.parse(raw) as Record<number, boolean>) : {});
    } catch {
      setCheckedItems({});
    }
  }, [checkStorageKey]);

  // Interactive Studio states per domain (lightweight & immediate feedback)
  // L4: Data cleaning + Margin simulator
  const [dirtySampleInput, setDirtySampleInput] = useState(
    '  andi   pratama \n SITI   RAHMA '
  );
  const [simRevenue, setSimRevenue] = useState('250000');
  const [simCost, setSimCost] = useState('180000');

  // L5: RCTF Prompt Composer
  const [rctfRole, setRctfRole] = useState('Analis Data & Edukator Profesional');
  const [rctfContext, setRctfContext] = useState(
    'Saya memiliki tabel rekap nilai & transaksi 30 baris di Google Sheets.'
  );
  const [rctfTask, setRctfTask] = useState(
    'Identifikasi 3 pola anomali dan susun rekomendasi perbaikan langkah demi langkah.'
  );
  const [rctfFormat, setRctfFormat] = useState(
    'Tabel 3 kolom (Temuan, Dampak, Solusi) maksimal 150 kata.'
  );

  // L6: C-R-A-P Auditor
  const [crapChecks, setCrapChecks] = useState<Record<string, boolean>>({});

  // L7: Vibe Coding PRD Compiler
  const [prdAppName, setPrdAppName] = useState('Kalkulator Harga Jual & HPP UMKM');
  const [prdInputs, setPrdInputs] = useState(
    'Nama Produk (teks), Biaya Bahan (Rp >= 0), Kemasan (Rp >= 0), Target Margin (% 1-90)'
  );
  const [prdLogic, setPrdLogic] = useState(
    'Hitung Total Modal, Harga Jual Otomatis, Estimasi Laba/Unit; tolak angka minus & simpan riwayat ke localStorage.'
  );

  // L8: Trigger-Action & Stateful Stage Queue Simulator
  const [autoTrigger, setAutoTrigger] = useState<
    'On form submit' | 'Time-driven (Mingguan)' | 'Manual Batch Run'
  >('On form submit');
  const [autoFailSafe, setAutoFailSafe] = useState(true);
  const [l8Queue, setL8Queue] = useState<
    { id: string; stage: 'IDLE' | 'PDF_READY' | 'EMAIL_SENT'; pdfs: number; emails: number }[]
  >([
    { id: 'REQ-01', stage: 'IDLE', pdfs: 0, emails: 0 },
    { id: 'REQ-02', stage: 'IDLE', pdfs: 0, emails: 0 },
  ]);

  // L9: SIT Matrix Toggles & Stateful Stock Reconciliation
  const [sitPassMap, setSitPassMap] = useState<Record<string, boolean>>({});
  const [l9AttemptQty, setL9AttemptQty] = useState('1');
  const [l9StockBalance, setL9StockBalance] = useState(1);
  const [l9TxLog, setL9TxLog] = useState<string[]>([]);
  const [l9LastFeedback, setL9LastFeedback] = useState<string | null>(null);

  // L10: Before/After Efficiency Calculator
  const [beforeMinutes, setBeforeMinutes] = useState('45');
  const [afterMinutes, setAfterMinutes] = useState('3');

  const copyText = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1800);
    } catch {
      // Ignore clipboard failures on locked contexts
    }
  };

  const toggleCheck = (idx: number) => {
    setCheckedItems((prev) => {
      const next = { ...prev, [idx]: !prev[idx] };
      try {
        window.localStorage.setItem(checkStorageKey, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const compiledRctfPrompt = useMemo(
    () =>
      [
        `[Role] Bertindaklah sebagai ${rctfRole}.`,
        `[Context] ${rctfContext}`,
        `[Task] ${rctfTask}`,
        `[Format] ${rctfFormat}`,
        `[Aturan Fakta] Rujuk HANYA data yang saya berikan; tandai "[PERLU CEK]" jika ada info yang belum pasti.`,
      ].join('\n'),
    [rctfRole, rctfContext, rctfTask, rctfFormat]
  );

  const compiledPrdPrompt = useMemo(
    () =>
      [
        `Buatkan aplikasi web interaktif satu halaman berjudul "${prdAppName}".`,
        `1. Input & Validasi: ${prdInputs}. Tolak input negatif/kosong dengan pesan error ramah.`,
        `2. Logika & Output: ${prdLogic}`,
        `3. Tata Letak Responsif: Grid 1 kolom di HP (375px), 2 kolom di Desktop, tombol Reset jelas, dan Zero Error Console.`,
      ].join('\n'),
    [prdAppName, prdInputs, prdLogic]
  );

  const l4CleanedPreview = useMemo(() => {
    return dirtySampleInput
      .split('\n')
      .map((line) =>
        line
          .trim()
          .replace(/\s+/g, ' ')
          .toLowerCase()
          .replace(/\b\w/g, (ch) => ch.toUpperCase())
      )
      .filter(Boolean)
      .join(' | ');
  }, [dirtySampleInput]);

  const l4MarginMetrics = useMemo(() => {
    const rev = Math.max(0, Number(simRevenue) || 0);
    const cost = Math.max(0, Number(simCost) || 0);
    const profit = rev - cost;
    if (rev === 0) {
      return {
        profit,
        marginLabel: 'Margin: Tak terdefinisi (Omzet Rp 0)',
        isUndefined: true,
      };
    }
    const marginPct = ((profit / rev) * 100).toFixed(1);
    return {
      profit,
      marginLabel: `Margin: ${marginPct}%`,
      isUndefined: false,
    };
  }, [simRevenue, simCost]);

  const l10EfficiencyMetrics = useMemo(() => {
    const beforeTrim = beforeMinutes.trim();
    const afterTrim = afterMinutes.trim();
    const before = Number(beforeTrim);
    const after = Number(afterTrim);
    if (!beforeTrim || Number.isNaN(before) || before <= 0) {
      return {
        tone: 'warn' as const,
        text: 'Isi waktu cara manual (> 0 menit) untuk menghitung dampak.',
      };
    }
    if (!afterTrim || Number.isNaN(after) || after < 0) {
      return {
        tone: 'warn' as const,
        text: 'Isi waktu sistem baru (>= 0 menit).',
      };
    }
    const diff = after - before;
    const pct = Math.round((Math.abs(diff) / before) * 100);
    if (diff > 0) {
      return {
        tone: 'slower' as const,
        text: `Perubahan waktu: +${pct}% (${Number(diff.toFixed(1))} mnt lebih lama — perlu perbaikan)`,
      };
    }
    if (diff === 0) {
      return {
        tone: 'neutral' as const,
        text: 'Perubahan waktu: 0% (durasi sama)',
      };
    }
    return {
      tone: 'faster' as const,
      text: `Perubahan waktu: -${pct}% (hemat ${Number(Math.abs(diff).toFixed(1))} mnt)`,
    };
  }, [beforeMinutes, afterMinutes]);

  if (!kit || !sessionSpec) {
    return (
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        onClick={onClose}
      >
        <div
          className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-bold text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Materi Studio Belum Tersedia</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white flex items-center justify-center cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
            Panduan interaktif untuk Level {level} ({task.code ?? 'sesi ini'}) belum terdaftar. Hubungi Mentor untuk detail tugas.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full h-9 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-[#131314] text-xs font-semibold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    );
  }

  const renderStudioIcon = () => {
    if (level === 4) return <Database className="w-4 h-4" />;
    if (level === 5) return <Sparkles className="w-4 h-4" />;
    if (level === 6) return <Palette className="w-4 h-4" />;
    if (level === 7) return <Wand2 className="w-4 h-4" />;
    if (level === 8) return <Workflow className="w-4 h-4" />;
    if (level === 9) return <Layers className="w-4 h-4" />;
    return <Rocket className="w-4 h-4" />;
  };

  const checkedCount = sessionSpec.selfChecks.filter(
    (_, idx) => checkedItems[idx]
  ).length;
  const allChecksDone =
    sessionSpec.selfChecks.length === 0 ||
    checkedCount >= sessionSpec.selfChecks.length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`${sessionSpec.code} Interactive Lab`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200/85 dark:border-white/[0.1] p-5 sm:p-7 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.08] pb-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] text-[11px] font-mono font-bold">
                {sessionSpec.code}
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-[#131314] text-[11px] font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-1.5">
                {renderStudioIcon()}
                <span>{sessionSpec.focusTag}</span>
              </span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 text-[10px] font-mono font-semibold border border-emerald-200/70 dark:border-emerald-500/25">
                Level {level} · Target {kit.minTypingWpm} WPM
              </span>
            </div>
            <h3 className="text-base sm:text-xl font-bold text-[#1E293B] dark:text-white leading-snug">
              {sessionSpec.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                canOpenMentorDashboard
                  ? onOpenMentorDashboard()
                  : onRequestMentorHelp(
                      `Butuh bimbingan pada ${sessionSpec.code}: ${sessionSpec.title}`
                    )
              }
              className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                hasActiveHelpRequest
                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-500/40'
                  : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/10 hover:border-[#C81E1E] dark:hover:border-[#E5B94C]'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>
                {canOpenMentorDashboard
                  ? 'Panel Mentor'
                  : hasActiveHelpRequest
                    ? 'Panggilan Terkirim'
                    : 'Panggil Mentor'}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup ruang praktik"
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Guided Steps for this exact session */}
        <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C81E1E] dark:text-[#E5B94C] inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              Panduan Langkah Praktik Sesi Ini
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={sessionSpec.appUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-8 px-3 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{sessionSpec.appLabel}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              {kit.secondaryAppUrl && kit.secondaryAppUrl !== sessionSpec.appUrl && (
                <a
                  href={kit.secondaryAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-xs font-semibold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>{kit.secondaryAppLabel ?? 'Workspace Pendukung'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <ol className="space-y-2">
            {sessionSpec.guidedSteps.map((stepText, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-[#1E293B] dark:text-[#E3E3E3]"
              >
                <span className="mt-0.5 w-5 h-5 rounded-md bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-[11px] font-mono font-bold text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{stepText}</span>
              </li>
            ))}
          </ol>

          {/* Session snippet copy bar */}
          <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-neutral-300">
                {sessionSpec.copySnippetTitle}
              </span>
              <button
                type="button"
                onClick={() => copyText('session-snippet', sessionSpec.copySnippet)}
                className="h-7 px-2.5 rounded-md bg-slate-100 dark:bg-[#131314] hover:bg-slate-200/80 dark:hover:bg-white/10 text-[11px] font-semibold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedId === 'session-snippet' ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </div>
            <pre className="text-[11px] font-mono text-slate-700 dark:text-neutral-200 whitespace-pre-wrap break-words bg-slate-50 dark:bg-[#131314] rounded-md p-2.5 border border-slate-200/60 dark:border-white/[0.05]">
              {sessionSpec.copySnippet}
            </pre>
          </div>
        </div>

        {/* Interactive Level Workbench */}
        <div className="rounded-xl border border-slate-200/85 dark:border-white/[0.08] bg-white dark:bg-[#18191B] p-4 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-2">
                {renderStudioIcon()}
                <span>{kit.studioTitle}</span>
              </h4>
              <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
                {kit.studioSubtitle}
              </p>
            </div>
          </div>

          {/* Legacy Domain-specific interactive mini workbench (suppressed when Virtual Lab replaces it to avoid duplicate calculators) */}
          {!flags.virtualLab && level === 4 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 dark:bg-[#131314] p-3 border border-slate-200/70 dark:border-white/[0.06] space-y-2">
                <span className="text-[11px] font-bold text-[#1E293B] dark:text-white block">
                  Simulasi Preview =PROPER(TRIM(...))
                </span>
                <textarea
                  rows={2}
                  value={dirtySampleInput}
                  onChange={(e) => setDirtySampleInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-2.5 py-1.5 text-xs font-mono text-[#1E293B] dark:text-white"
                  placeholder="Ketik teks kotor berisi spasi ganda..."
                />
                <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-md px-2.5 py-1.5">
                  Hasil Bersih: {l4CleanedPreview || '-'}
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-[#131314] p-3 border border-slate-200/70 dark:border-white/[0.06] space-y-2">
                <span className="text-[11px] font-bold text-[#1E293B] dark:text-white block">
                  Cek Calculated Field Margin Laba (%)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-[10px] text-slate-500 dark:text-neutral-400">
                    Omzet (Rp)
                    <input
                      type="number"
                      value={simRevenue}
                      onChange={(e) => setSimRevenue(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-2 py-1 text-xs font-mono text-[#1E293B] dark:text-white"
                    />
                  </label>
                  <label className="text-[10px] text-slate-500 dark:text-neutral-400">
                    Modal (Rp)
                    <input
                      type="number"
                      value={simCost}
                      onChange={(e) => setSimCost(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-2 py-1 text-xs font-mono text-[#1E293B] dark:text-white"
                    />
                  </label>
                </div>
                <div
                  className={`text-[11px] font-mono rounded-md px-2.5 py-1.5 ${
                    l4MarginMetrics.isUndefined
                      ? 'text-amber-700 dark:text-amber-300 bg-amber-50/80 dark:bg-amber-950/30'
                      : 'text-sky-700 dark:text-sky-300 bg-sky-50/70 dark:bg-sky-950/30'
                  }`}
                >
                  Laba: Rp {l4MarginMetrics.profit.toLocaleString('id-ID')} ·{' '}
                  {l4MarginMetrics.marginLabel}
                </div>
              </div>
            </div>
          )}

          {!flags.virtualLab && level === 5 && (
            <div className="rounded-xl bg-slate-50 dark:bg-[#131314] p-3.5 border border-slate-200/70 dark:border-white/[0.06] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1E293B] dark:text-white">
                  Live RCTF Prompt Composer (Anti-Halusinasi)
                </span>
                <button
                  type="button"
                  onClick={() => copyText('rctf-compiled', compiledRctfPrompt)}
                  className="h-7 px-2.5 rounded-md bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedId === 'rctf-compiled' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === 'rctf-compiled' ? 'Tersalin' : 'Salin Prompt RCTF'}</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  value={rctfRole}
                  onChange={(e) => setRctfRole(e.target.value)}
                  placeholder="R - Role"
                  className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-2.5 py-1.5 text-xs text-[#1E293B] dark:text-white"
                />
                <input
                  value={rctfFormat}
                  onChange={(e) => setRctfFormat(e.target.value)}
                  placeholder="F - Format Output"
                  className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-2.5 py-1.5 text-xs text-[#1E293B] dark:text-white"
                />
                <input
                  value={rctfContext}
                  onChange={(e) => setRctfContext(e.target.value)}
                  placeholder="C - Context (tanpa data sensitif)"
                  className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-2.5 py-1.5 text-xs text-[#1E293B] dark:text-white"
                />
                <input
                  value={rctfTask}
                  onChange={(e) => setRctfTask(e.target.value)}
                  placeholder="T - Task Spesifik"
                  className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-2.5 py-1.5 text-xs text-[#1E293B] dark:text-white"
                />
              </div>
            </div>
          )}

          {!flags.virtualLab && level === 6 && (
            <div className="rounded-xl bg-slate-50 dark:bg-[#131314] p-3.5 border border-slate-200/70 dark:border-white/[0.06] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1E293B] dark:text-white">
                  Auditor Visual C-R-A-P & Palet 60-30-10
                </span>
                <span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-300">
                  {Object.values(crapChecks).filter(Boolean).length} / 4 Pilar Siap
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { id: 'c', label: 'Contrast: Judul & latar kontras tinggi (lolos Squint Test)' },
                  { id: 'r', label: 'Repetition: Maks 2 font & warna Hex 60-30-10 konsisten' },
                  { id: 'a', label: 'Alignment: Semua kartu sejajar Rulers / Guides grid' },
                  { id: 'p', label: 'Proximity: Elemen terkait berdekatan + Whitespace >= 25%' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setCrapChecks((prev) => ({
                        ...prev,
                        [item.id]: !prev[item.id],
                      }))
                    }
                    className={`text-left px-3 py-2 rounded-lg border text-[11px] font-medium flex items-center gap-2 transition-colors cursor-pointer ${
                      crapChecks[item.id]
                        ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-200'
                        : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {!flags.virtualLab && level === 7 && (
            <div className="rounded-xl bg-slate-50 dark:bg-[#131314] p-3.5 border border-slate-200/70 dark:border-white/[0.06] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1E293B] dark:text-white">
                  PRD Bahasa Alami → Prompt Compiler (Vibe Coding)
                </span>
                <button
                  type="button"
                  onClick={() => copyText('prd-compiled', compiledPrdPrompt)}
                  className="h-7 px-2.5 rounded-md bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedId === 'prd-compiled' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === 'prd-compiled' ? 'Tersalin' : 'Salin Prompt PRD'}</span>
                </button>
              </div>
              <div className="space-y-2">
                <input
                  value={prdAppName}
                  onChange={(e) => setPrdAppName(e.target.value)}
                  placeholder="Nama Aplikasi Web"
                  className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-2.5 py-1.5 text-xs text-[#1E293B] dark:text-white"
                />
                <input
                  value={prdInputs}
                  onChange={(e) => setPrdInputs(e.target.value)}
                  placeholder="Daftar Input & Aturan Validasi"
                  className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-2.5 py-1.5 text-xs text-[#1E293B] dark:text-white"
                />
                <input
                  value={prdLogic}
                  onChange={(e) => setPrdLogic(e.target.value)}
                  placeholder="Logika Perhitungan / Filter & Output"
                  className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-2.5 py-1.5 text-xs text-[#1E293B] dark:text-white"
                />
              </div>
            </div>
          )}

          {!flags.virtualLab && level === 8 && (
            <div className="rounded-xl bg-slate-50 dark:bg-[#131314] p-3.5 border border-slate-200/70 dark:border-white/[0.06] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1E293B] dark:text-white">
                  Simulasi Pipa Otomasi (Trigger → Process → Action)
                </span>
                <label className="text-[11px] font-medium text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoFailSafe}
                    onChange={(e) => setAutoFailSafe(e.target.checked)}
                    className="rounded"
                  />
                  <span>Aktifkan try/catch + Idempotensi TERKIRIM</span>
                </label>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    'On form submit',
                    'Time-driven (Mingguan)',
                    'Manual Batch Run',
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setAutoTrigger(mode)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                      autoTrigger === mode
                        ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                        : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              <div className="text-[11px] font-mono text-slate-700 dark:text-neutral-200 bg-white dark:bg-[#1E1F20] rounded-lg px-3 py-2 border border-slate-200/70 dark:border-white/[0.06]">
                [1] {autoTrigger} → [2] Baca Baris Sheet →{' '}
                {autoFailSafe ? '[3] Cek Request ID / Stage != EMAIL_SENT & try/catch → ' : '[3] Proses tanpa cek stage → '}
                [4] makeCopy Docs {'{{Nama}}'} → [5] PDF + Gmail + Log_Otomasi
              </div>
              {(() => {
                const hasFailedMidway = l8Queue.some((r) => r.stage === 'PDF_READY');
                const totalPdfs = l8Queue.reduce((s, r) => s + r.pdfs, 0);
                const totalEmails = l8Queue.reduce((s, r) => s + r.emails, 0);
                const runSimulateCrash = () => {
                  setL8Queue([
                    { id: 'REQ-01', stage: 'EMAIL_SENT', pdfs: 1, emails: 1 },
                    { id: 'REQ-02', stage: 'PDF_READY', pdfs: 1, emails: 0 },
                  ]);
                };
                const runRecoveryPass = () => {
                  if (!hasFailedMidway) return;
                  setL8Queue((prev) =>
                    prev.map((row) => {
                      if (!autoFailSafe) {
                        return {
                          ...row,
                          stage: 'EMAIL_SENT',
                          pdfs: row.pdfs + 1,
                          emails: row.emails + 1,
                        };
                      }
                      if (row.stage === 'EMAIL_SENT') return row;
                      if (row.stage === 'PDF_READY') {
                        return { ...row, stage: 'EMAIL_SENT', emails: row.emails + 1 };
                      }
                      return {
                        ...row,
                        stage: 'EMAIL_SENT',
                        pdfs: row.pdfs + 1,
                        emails: row.emails + 1,
                      };
                    })
                  );
                };
                const resetL8 = () => {
                  setL8Queue([
                    { id: 'REQ-01', stage: 'IDLE', pdfs: 0, emails: 0 },
                    { id: 'REQ-02', stage: 'IDLE', pdfs: 0, emails: 0 },
                  ]);
                };
                return (
                  <div className="space-y-2 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={runSimulateCrash}
                        className="px-2.5 py-1 rounded-md border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-950/30 text-[11px] font-semibold text-amber-800 dark:text-amber-300 cursor-pointer"
                      >
                        1. Simulasi Gagal Setelah PDF
                      </button>
                      <button
                        type="button"
                        disabled={!hasFailedMidway && totalEmails === 0}
                        onClick={runRecoveryPass}
                        className="px-2.5 py-1 rounded-md border border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 disabled:opacity-45 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 cursor-pointer disabled:cursor-not-allowed"
                      >
                        2. Jalankan Run Ulang Pemulihan
                      </button>
                      <button
                        type="button"
                        onClick={resetL8}
                        className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-[11px] font-semibold text-slate-600 dark:text-neutral-300 cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>
                    <div className="text-[10.5px] font-mono text-slate-600 dark:text-neutral-300 bg-white dark:bg-[#1E1F20] rounded-lg px-3 py-2 border border-slate-200/70 dark:border-white/[0.06] flex flex-wrap justify-between gap-2">
                      <span>
                        REQ-01: {l8Queue[0].stage} · REQ-02: {l8Queue[1].stage}
                      </span>
                      <span
                        className={
                          totalPdfs > 2 || totalEmails > 2
                            ? 'text-[#C81E1E] dark:text-[#FCA5A5] font-bold'
                            : 'text-emerald-700 dark:text-emerald-300 font-bold'
                        }
                      >
                        Total PDF: {totalPdfs} · Total Email: {totalEmails}
                        {totalPdfs > 2 || totalEmails > 2 ? ' (DUPLIKAT!)' : ''}
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {!flags.virtualLab && level === 9 && (
            <div className="rounded-xl bg-slate-50 dark:bg-[#131314] p-3.5 border border-slate-200/70 dark:border-white/[0.06] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1E293B] dark:text-white">
                  Checklist Uji Integrasi Sistem (SIT Matrix &amp; Rekonsiliasi Stok)
                </span>
                <span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-300">
                  {Object.values(sitPassMap).filter(Boolean).length} / 5 PASS
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {[
                  { id: 's1', text: 'SIT-01 · Create & Update stok di Master DB persis' },
                  { id: 's2', text: 'SIT-02 · Dua transaksi berebut stok terakhir -> hanya 1 sah' },
                  { id: 's3', text: 'SIT-03 · Input negatif / FK tidak dikenal / "=" diblokir' },
                  { id: 's4', text: 'SIT-04 · Double-click Simpan dikunci loading' },
                  { id: 's5', text: 'SIT-05 · Stok <= batas minimum memicu alarm' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() =>
                      setSitPassMap((prev) => ({ ...prev, [s.id]: !prev[s.id] }))
                    }
                    className={`text-left px-2.5 py-1.5 rounded-lg border text-[11px] font-medium flex items-center gap-2 cursor-pointer ${
                      sitPassMap[s.id]
                        ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-200'
                        : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{s.text}</span>
                  </button>
                ))}
              </div>
              <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200/70 dark:border-white/[0.06] p-3 space-y-2 text-[11px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-700 dark:text-neutral-200">
                    Simulasi Saldo Stok &amp; ID Transaksi (Saldo Saat Ini: <strong className="font-mono">{l9StockBalance} unit</strong>)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      value={l9AttemptQty}
                      onChange={(e) => setL9AttemptQty(e.target.value)}
                      className="w-14 rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] px-2 py-0.5 text-xs font-mono text-[#1E293B] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const q = Number(l9AttemptQty);
                        if (!Number.isInteger(q) || q <= 0) {
                          setL9LastFeedback('DITOLAK: Qty harus bilangan bulat > 0.');
                          return;
                        }
                        if (q > l9StockBalance) {
                          setL9LastFeedback(
                            `DITOLAK: Qty ${q} melebihi sisa stok (${l9StockBalance}); 0 transaksi minus dicatat.`
                          );
                          return;
                        }
                        const txId = `TRX-0${l9TxLog.length + 1}`;
                        setL9StockBalance((prev) => prev - q);
                        setL9TxLog((prev) => [...prev, `${txId}(-${q})`]);
                        setL9LastFeedback(
                          `SAH: ${txId} mencatat -${q} unit; sisa stok = ${l9StockBalance - q}.`
                        );
                      }}
                      className="px-2.5 py-1 rounded-md bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] font-semibold cursor-pointer"
                    >
                      Proses Beli
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setL9StockBalance(1);
                        setL9TxLog([]);
                        setL9LastFeedback(null);
                      }}
                      className="px-2 py-1 rounded-md border border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 font-semibold cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>
                <div className="font-mono text-[10.5px] text-slate-600 dark:text-neutral-300 flex flex-wrap justify-between gap-2">
                  <span>{l9LastFeedback ?? 'Klik "Proses Beli" 2x untuk menguji rebutan stok terakhir.'}</span>
                  <span>Log Sah ({l9TxLog.length}): {l9TxLog.join(', ') || '-'}</span>
                </div>
              </div>
            </div>
          )}

          {!flags.virtualLab && level === 10 && (
            <div className="rounded-xl bg-slate-50 dark:bg-[#131314] p-3.5 border border-slate-200/70 dark:border-white/[0.06] space-y-2">
              <span className="text-xs font-bold text-[#1E293B] dark:text-white block">
                Kalkulator Dampak UAT (Before vs After untuk Demo Day)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
                <label className="text-[10px] text-slate-500 dark:text-neutral-400">
                  Waktu Cara Manual Lama (Menit)
                  <input
                    type="number"
                    value={beforeMinutes}
                    onChange={(e) => setBeforeMinutes(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-2.5 py-1.5 text-xs font-mono text-[#1E293B] dark:text-white"
                  />
                </label>
                <label className="text-[10px] text-slate-500 dark:text-neutral-400">
                  Waktu Dengan Capstone (Menit)
                  <input
                    type="number"
                    value={afterMinutes}
                    onChange={(e) => setAfterMinutes(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-2.5 py-1.5 text-xs font-mono text-[#1E293B] dark:text-white"
                  />
                </label>
                <div
                  className={`rounded-lg border px-3 py-2 text-xs font-mono font-bold ${
                    l10EfficiencyMetrics.tone === 'faster'
                      ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : l10EfficiencyMetrics.tone === 'slower'
                        ? 'bg-red-50 dark:bg-red-950/35 border-red-200 dark:border-red-500/30 text-[#C81E1E] dark:text-[#FCA5A5]'
                        : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {l10EfficiencyMetrics.text}
                </div>
              </div>
            </div>
          )}

          {/* Copyable Level Starter Datasets / Blueprints */}
          {kit.copyResources.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {kit.copyResources.map((res, rIdx) => (
                  <button
                    key={rIdx}
                    type="button"
                    onClick={() => setActiveResourceIdx(rIdx)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                      activeResourceIdx === rIdx
                        ? 'bg-slate-800 dark:bg-white text-white dark:text-[#131314] border-transparent'
                        : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300'
                    }`}
                  >
                    {res.label.split('(')[0].trim()}
                  </button>
                ))}
              </div>
              {(() => {
                const activeRes =
                  kit.copyResources[activeResourceIdx] ?? kit.copyResources[0];
                if (!activeRes) return null;
                return (
                  <div className="rounded-lg bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold text-[#1E293B] dark:text-white">
                          {activeRes.label}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-neutral-400">
                          {activeRes.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(`kit-res-${activeResourceIdx}`, activeRes.content)
                        }
                        className="h-7 px-2.5 rounded-md bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-[#1E293B] dark:text-white inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        {copiedId === `kit-res-${activeResourceIdx}` ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Salin Data</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="max-h-40 overflow-y-auto text-[10.5px] font-mono text-slate-700 dark:text-neutral-200 whitespace-pre-wrap bg-white dark:bg-[#1E1F20] rounded-md p-2.5 border border-slate-200/60 dark:border-white/[0.05]">
                      {activeRes.content}
                    </pre>
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* Optional Stage 3: Virtual Computer Lab Trigger & Expandable Sandbox */}
        {flags.virtualLab && virtualLabSpec && (() => {
          const triggerLabel = !virtualLabSpec.hasCustomSimulation
            ? 'Lihat panduan'
            : virtualLabSpec.mode === 'interactive'
              ? 'Butuh bantuan? Coba contoh'
              : virtualLabSpec.mode === 'demo'
                ? 'Butuh bantuan? Lihat demo'
                : 'Butuh bantuan? Lihat contoh';
          return (
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#131314] px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
                <div className="min-w-0 space-y-0.5">
                  <span className="text-xs font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                    <span>{triggerLabel} ({virtualLabSpec.code})</span>
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Latihan ini tidak memengaruhi nilai — opsional sebelum bekerja di Google Workspace.
                  </p>
                </div>
                <button
                  ref={virtualLabTriggerRef}
                  type="button"
                  aria-expanded={virtualLabOpen}
                  onClick={toggleVirtualLab}
                  className="h-8 px-3.5 rounded-lg border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-semibold cursor-pointer shrink-0 transition-colors"
                >
                  {virtualLabOpen ? 'Tutup Bantuan' : triggerLabel}
                </button>
              </div>

              {virtualLabOpen && (
                <VirtualLabErrorBoundary>
                  <Suspense
                    fallback={
                      <div className="rounded-xl border border-slate-200 dark:border-white/10 p-4 text-xs text-slate-500 dark:text-neutral-400">
                        Memuat contoh Virtual Lab...
                      </div>
                    }
                  >
                    <LazyVirtualLabPanel
                      key={`${studentScopeKey}:${virtualLabSpec.code}`}
                      spec={virtualLabSpec}
                      studentScopeKey={studentScopeKey}
                      onAttemptCheck={onReportCheckEvent}
                      onSuccess={onReportSuccess}
                    />
                  </Suspense>
                </VirtualLabErrorBoundary>
              )}
            </div>
          );
        })()}

        {/* Self-Verification Gate (Wajib & Tersimpan per Siswa/Sesi) */}
        <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-[#E5B94C]/30 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#B45309] dark:text-[#E5B94C] inline-flex items-center gap-1.5">
              <ClipboardCheck className="w-4 h-4" />
              Cek Mandiri Wajib Sebelum Kirim ({checkedCount}/
              {sessionSpec.selfChecks.length})
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                allChecksDone
                  ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
              }`}
            >
              {allChecksDone ? 'Siap Kirim' : 'Wajib Dicentang'}
            </span>
          </div>
          <div className="space-y-1.5">
            {sessionSpec.selfChecks.map((checkLabel, cIdx) => (
              <label
                key={cIdx}
                className="flex items-start gap-2.5 text-xs text-[#1E293B] dark:text-neutral-200 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(checkedItems[cIdx])}
                  onChange={() => toggleCheck(cIdx)}
                  className="mt-0.5 rounded"
                />
                <span>{checkLabel}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Proof Capture / Submission Box (dibuka setelah Cek Mandiri Wajib lengkap) */}
        {!allChecksDone ? (
          <div className="rounded-xl border border-dashed border-amber-300/80 dark:border-[#E5B94C]/35 bg-amber-50/40 dark:bg-[#131314] p-4 flex items-center gap-3 text-xs text-[#92400E] dark:text-[#FCD34D]">
            <Lock className="w-4 h-4 shrink-0" />
            <span>
              Centang seluruh poin <strong>Cek Mandiri Wajib</strong> di atas terlebih dahulu untuk membuka kotak unggah bukti karya ke Mentor.
            </span>
          </div>
        ) : (
          captureSection
        )}
      </div>
    </div>
  );
};
