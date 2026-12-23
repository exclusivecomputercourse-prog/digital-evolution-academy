import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  ClaimStudentAction,
  P111_DEFAULT_CORRUPT_OUTPUT_IDS,
  P49_DEFAULT_DIRTY_ROWS,
  P61_AI_PREDICTION_CANDIDATES,
  SheetMarginRow,
  SplitDelimiterOption,
  StockSimState,
  SyntheticClaimItem,
  UatTaskTimingRow,
  WorkflowSimState,
  cancelStockTransaction,
  checkMarginPrediction,
  computeContrastRatio,
  createStockSimState,
  createWorkflowSimState,
  evaluateBatchGroupingScenario,
  evaluateChartChoiceScenario,
  evaluateClaimsAudit,
  evaluateDatePeriodScenario,
  evaluateDiscountCalculator,
  evaluateEmptyVsZeroScenario,
  evaluatePivotGroupingScenario,
  evaluateSheetMarginScenario,
  evaluateSlicerBranchScenario,
  evaluateSourceSyncScenario,
  evaluateSplitColumnsScenario,
  evaluateTextCleaningScenario,
  evaluateThirtyIdsReconciliation,
  evaluateThresholdRulesScenario,
  evaluateUatEfficiency,
  evaluateUniqueTxKpiScenario,
  runWorkflowBatchWithFailSafe,
  submitStockTransaction,
} from './virtualLabEngines';
import { VirtualLabSessionConfig } from './virtualLabRegistry';

export interface VirtualLabCheckEvent {
  code: string;
  ruleId: string;
  correct: boolean;
  answerFingerprint: string;
  distinctMistakes: number;
}

export interface VirtualLabPanelProps {
  spec: VirtualLabSessionConfig;
  studentScopeKey: string;
  onAttemptCheck?: (event: VirtualLabCheckEvent) => void;
  onSuccess?: () => void;
}

const DEFAULT_P54_PREDICTION_ROWS: SheetMarginRow[] = [
  { label: 'Cabang 1', revenueInput: '100.000', costInput: '90.000' },
  { label: 'Cabang 2', revenueInput: '300.000', costInput: '210.000' },
];

const DEFAULT_CLAIMS_ITEMS: SyntheticClaimItem[] = [
  {
    id: 'c1',
    statement: 'Total omzet kuartal pada tabel contoh adalah Rp 520.000.',
    isFactuallyTrue: false,
    sourceRef: 'Baris Sumber #1–2 (250.000 + 150.000 = 400.000)',
    correctedFact: 'Rp 400.000',
  },
  {
    id: 'c2',
    statement: 'Margin gabungan seluruh produk sebesar 19% karena rata-rata 28% dan 10%.',
    isFactuallyTrue: false,
    sourceRef: 'Rumus Total Laba / Total Omzet (85.000 / 400.000)',
    correctedFact: '21,25%',
  },
  {
    id: 'c3',
    statement: 'Produk B memperoleh laba bersih Rp 15.000 dengan biaya Rp 135.000.',
    isFactuallyTrue: true,
    sourceRef: 'Baris Sumber #2 (Omzet 150.000 - Biaya 135.000)',
    correctedFact: 'Sudah benar',
  },
  {
    id: 'c4',
    statement: 'Penjualan Desember tercatat naik menjadi 120 unit di sistem utama.',
    isFactuallyTrue: false,
    sourceRef: 'Rekap Tabel Desember (hanya tercatat 80 unit)',
    correctedFact: '80 unit',
  },
];

const DEFAULT_UAT_ROWS: UatTaskTimingRow[] = [
  { id: 'u1', label: 'Tugas 1: Rekap Input Transaksi', beforeInput: '45', afterInput: '3' },
  { id: 'u2', label: 'Tugas 2: Cek Verifikasi Manual', beforeInput: '10', afterInput: '15' },
  { id: 'u3', label: 'Tugas 3: Ekspor PDF Bulanan', beforeInput: '5', afterInput: '5' },
];

function formatHumanActivityBadge(spec: VirtualLabSessionConfig): string {
  if (!spec.hasCustomSimulation) return 'Panduan Ringkas';
  if (spec.mode === 'interactive') return 'Contoh Interaktif';
  if (spec.mode === 'demo') return 'Demo Alur';
  return 'Contoh & Referensi';
}

export const VirtualLabPanel: React.FC<VirtualLabPanelProps> = ({
  spec,
  onAttemptCheck,
  onSuccess,
}) => {
  const wrongFingerprintsRef = useRef<Set<string>>(new Set());
  const [revealedHintCount, setRevealedHintCount] = useState(0);
  const [checkFeedback, setCheckFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const recordExplicitCheck = (
    correct: boolean,
    fingerprint: string,
    message: string
  ) => {
    const ruleId = spec.checkId ?? spec.scenarioId;
    if (correct) {
      wrongFingerprintsRef.current.clear();
      setCheckFeedback({ correct: true, message });
      onAttemptCheck?.({
        code: spec.code,
        ruleId,
        correct: true,
        answerFingerprint: fingerprint,
        distinctMistakes: 0,
      });
      onSuccess?.();
      return;
    }

    wrongFingerprintsRef.current.add(fingerprint);
    const distinctMistakes = wrongFingerprintsRef.current.size;
    if (distinctMistakes >= 2 && revealedHintCount < spec.hintSteps.length) {
      setRevealedHintCount((c) => Math.min(spec.hintSteps.length, Math.max(c, 2)));
    } else if (distinctMistakes >= 1 && revealedHintCount < 1) {
      setRevealedHintCount(1);
    }
    setCheckFeedback({ correct: false, message });
    onAttemptCheck?.({
      code: spec.code,
      ruleId,
      correct: false,
      answerFingerprint: fingerprint,
      distinctMistakes,
    });
  };

  // --- L4-P49: Text Cleaning ---
  const [p49ApplyClean, setP49ApplyClean] = useState(false);
  const [p49ApplyTrim, setP49ApplyTrim] = useState(false);
  const [p49ApplyProper, setP49ApplyProper] = useState(false);

  // --- L4-P50: Split Columns ---
  const [p50Delimiter, setP50Delimiter] = useState<SplitDelimiterOption>('-');

  // --- L4-P51: Dates & Year-Month Distinction ---
  const [p51GroupMode, setP51GroupMode] = useState<'month-only' | 'year-month'>('month-only');

  // --- L4-P52: Threshold Rules ---
  const [p52Operator, setP52Operator] = useState<'<' | '<='>('<');

  // --- L4-P53: Pivot SUM vs COUNT ---
  const [p53Aggregate, setP53Aggregate] = useState<'COUNT' | 'SUM'>('COUNT');

  // --- L4-P54: Margin Prediction ---
  const [p54PredictionInput, setP54PredictionInput] = useState('');
  const [p54PredictionUnlocked, setP54PredictionUnlocked] = useState(false);
  const [sheetRows, setSheetRows] = useState<SheetMarginRow[]>(() =>
    DEFAULT_P54_PREDICTION_ROWS.map((r) => ({ ...r }))
  );

  // --- L4-P55: Chart Choice ---
  const [p55ChartType, setP55ChartType] = useState<'line' | 'bar' | 'pie'>('pie');

  // --- L4-P56: Slicer Branch ---
  const [p56Branch, setP56Branch] = useState<string | null>(null);

  // --- L4-P57: KPI Unique Orders ---
  const [p57Formula, setP57Formula] = useState<'COUNTA' | 'COUNTUNIQUE'>('COUNTA');

  // --- L4-P58: Layout Compare ---
  const [p58Layout, setP58Layout] = useState<'cluttered' | 'structured'>('cluttered');

  // --- L4-P59: Source Sync ---
  const [p59Trx2Amount, setP59Trx2Amount] = useState('160000');
  const [p59UnifiedRange, setP59UnifiedRange] = useState(false);

  // --- L4-P60: Empty vs Zero ---
  const [p60Filter, setP60Filter] = useState<'all' | 'zero-trx' | 'empty-filter'>('all');

  // --- L5-P61: Generative AI Prediction Demo ---
  const [p61SelectedTokenIdx, setP61SelectedTokenIdx] = useState(0);
  const [p61ShowSourceComparison, setP61ShowSourceComparison] = useState(false);

  // --- L5-P66: Claims Audit ---
  const [claimActions, setClaimActions] = useState<Record<string, ClaimStudentAction>>({});

  // --- L6-P75: Contrast ---
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#FFFFFF');

  // --- L7-P90/P91: Discount Sandbox ---
  const [calcPrice, setCalcPrice] = useState('120000');
  const [calcDiscount, setCalcDiscount] = useState('25');

  // --- L8-P107: Workflow Fail-Safe Recovery ---
  const [wfState, setWfState] = useState<WorkflowSimState>(() =>
    createWorkflowSimState(['REQ-01', 'REQ-02'])
  );

  // --- L8-P110: Batch 50 ---
  const [p110CompareMode, setP110CompareMode] = useState<'row-by-row' | 'batched-50'>('row-by-row');

  // --- L8-P111: 30-ID Load Reconciliation ---
  const [p111Ids, setP111Ids] = useState<string[]>(() => [
    ...P111_DEFAULT_CORRUPT_OUTPUT_IDS,
  ]);
  const [p111SufficientAnswer, setP111SufficientAnswer] = useState<'yes' | 'no' | null>(null);

  // --- L9-P119/P125/P126: SIT Stock / Idempotent Submit ---
  const [stockState, setStockState] = useState<StockSimState>(() =>
    createStockSimState(1)
  );
  const [stockTxId, setStockTxId] = useState('TX-101');
  const [stockQty, setStockQty] = useState('1');
  const [lastStockNote, setLastStockNote] = useState<string | null>(null);

  // --- L10-P137: UAT Efficiency ---
  const [uatRows, setUatRows] = useState<UatTaskTimingRow[]>(() =>
    DEFAULT_UAT_ROWS.map((r) => ({ ...r }))
  );

  // --- Reference Checklists ---
  const [refChecks, setRefChecks] = useState<Record<number, boolean>>({});

  const handleResetExample = () => {
    wrongFingerprintsRef.current.clear();
    setRevealedHintCount(0);
    setCheckFeedback(null);
    setP49ApplyClean(false);
    setP49ApplyTrim(false);
    setP49ApplyProper(false);
    setP50Delimiter('-');
    setP51GroupMode('month-only');
    setP52Operator('<');
    setP53Aggregate('COUNT');
    setP54PredictionInput('');
    setP54PredictionUnlocked(false);
    setSheetRows(DEFAULT_P54_PREDICTION_ROWS.map((r) => ({ ...r })));
    setP55ChartType('pie');
    setP56Branch(null);
    setP57Formula('COUNTA');
    setP58Layout('cluttered');
    setP59Trx2Amount('160000');
    setP59UnifiedRange(false);
    setP60Filter('all');
    setP61SelectedTokenIdx(0);
    setP61ShowSourceComparison(false);
    setClaimActions({});
    setFgColor('#000000');
    setBgColor('#FFFFFF');
    setCalcPrice('120000');
    setCalcDiscount('25');
    setWfState(createWorkflowSimState(['REQ-01', 'REQ-02']));
    setP110CompareMode('row-by-row');
    setP111Ids([...P111_DEFAULT_CORRUPT_OUTPUT_IDS]);
    setP111SufficientAnswer(null);
    setStockState(createStockSimState(1));
    setStockTxId('TX-101');
    setStockQty('1');
    setLastStockNote(null);
    setUatRows(DEFAULT_UAT_ROWS.map((r) => ({ ...r })));
    setRefChecks({});
  };

  // Memoized scenario states
  const p49Eval = useMemo(
    () =>
      evaluateTextCleaningScenario(P49_DEFAULT_DIRTY_ROWS, {
        applyClean: p49ApplyClean,
        applyTrim: p49ApplyTrim,
        applyProper: p49ApplyProper,
      }),
    [p49ApplyClean, p49ApplyTrim, p49ApplyProper]
  );
  const p50Eval = useMemo(() => evaluateSplitColumnsScenario(p50Delimiter), [p50Delimiter]);
  const p51Eval = useMemo(() => evaluateDatePeriodScenario(p51GroupMode), [p51GroupMode]);
  const p52Eval = useMemo(() => evaluateThresholdRulesScenario(100, p52Operator), [p52Operator]);
  const p53Eval = useMemo(() => evaluatePivotGroupingScenario(p53Aggregate), [p53Aggregate]);
  const sheetResult = useMemo(() => evaluateSheetMarginScenario(sheetRows), [sheetRows]);
  const p55Eval = useMemo(() => evaluateChartChoiceScenario(p55ChartType), [p55ChartType]);
  const p56Eval = useMemo(() => evaluateSlicerBranchScenario(p56Branch), [p56Branch]);
  const p57Eval = useMemo(() => evaluateUniqueTxKpiScenario(p57Formula), [p57Formula]);
  const p59Eval = useMemo(
    () => evaluateSourceSyncScenario(p59Trx2Amount, p59UnifiedRange),
    [p59Trx2Amount, p59UnifiedRange]
  );
  const p60Eval = useMemo(() => evaluateEmptyVsZeroScenario(p60Filter), [p60Filter]);
  const claimsEval = useMemo(
    () => evaluateClaimsAudit(DEFAULT_CLAIMS_ITEMS, claimActions),
    [claimActions]
  );
  const contrastEval = useMemo(() => computeContrastRatio(fgColor, bgColor), [fgColor, bgColor]);
  const discountEval = useMemo(
    () => evaluateDiscountCalculator(calcPrice, calcDiscount),
    [calcPrice, calcDiscount]
  );
  const p110Eval = useMemo(
    () => evaluateBatchGroupingScenario(50, p110CompareMode),
    [p110CompareMode]
  );
  const p111Eval = useMemo(() => evaluateThirtyIdsReconciliation(p111Ids), [p111Ids]);
  const uatEval = useMemo(() => evaluateUatEfficiency(uatRows), [uatRows]);

  const referenceChecklist = useMemo(() => {
    if (spec.scenarioId === 'l6-p83-slide-deck-10') {
      return [
        'Urutan 10 slide laporan lengkap (berbeda dari proyek lanjutan yang berjumlah 8 slide).',
        'Font, tabel, dan grafik pada PDF hasil ekspor tidak terpotong atau bertumpuk.',
        'Setiap angka pada dek laporan sesuai dengan lembar sumber asli.',
      ];
    }
    if (spec.scenarioId === 'l9-p127-user-guide') {
      return [
        'Panduan memuat 3 halaman langkah terurut beserta tangkapan layar & tanda panah penunjuk.',
        'Instruksi menjelaskan apa yang harus dilakukan ketika pengguna salah memasukkan data.',
        'Pengguna uji mencoba langkah pertama hingga selesai tanpa dibantu secara lisan.',
      ];
    }
    return [spec.guidancePrompt, spec.verificationHint];
  }, [spec]);

  return (
    <section
      aria-label={`Bantuan Opsional ${spec.code}`}
      className="rounded-xl border border-sky-300/75 dark:border-sky-500/35 bg-sky-50/45 dark:bg-[#131820] p-4 space-y-4"
    >
      {/* Header + Non-grading Disclaimer */}
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-sky-200/70 dark:border-white/[0.08] pb-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-800 dark:text-sky-300">
              <FlaskConical className="w-4 h-4 shrink-0" />
              <span>Bantuan Konsep · {spec.code}</span>
            </span>
            <span className="px-2 py-0.5 rounded bg-white dark:bg-[#1E1F20] border border-sky-200 dark:border-white/10 text-[10px] font-semibold text-slate-600 dark:text-neutral-300">
              {formatHumanActivityBadge(spec)}
            </span>
          </div>
          <p className="text-xs font-bold text-[#1E293B] dark:text-white">
            {spec.question}
          </p>
          <p className="text-[11px] text-slate-600 dark:text-neutral-300">
            Latihan ini tidak memengaruhi nilai — setelah jelas, lanjutkan pengerjaan di Google Workspace milikmu.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetExample}
          className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] hover:bg-slate-50 dark:hover:bg-white/[0.06] text-[11px] font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Ulangi contoh</span>
        </button>
      </div>

      {/* ================================================================= */}
      {/* EXPLICIT DISPATCH BY activityKind (ZERO GENERIC FALLBACK SURPRISES) */}
      {/* ================================================================= */}

      {spec.activityKind === 'guided-session' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3.5 space-y-2 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-[#1E293B] dark:text-white">
            <BookOpen className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C] shrink-0" />
            <span>Panduan Praktik Sesi {spec.code}</span>
          </div>
          <p className="text-slate-700 dark:text-neutral-200 leading-relaxed">
            {spec.guidancePrompt}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-neutral-400">
            <strong>Pemeriksaan mandiri:</strong> {spec.verificationHint}
          </p>
        </div>
      )}

      {spec.activityKind === 'reference-checklist' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3.5 space-y-3 text-xs">
          <p className="font-semibold text-[#1E293B] dark:text-white">
            {spec.guidancePrompt}
          </p>
          <div className="space-y-2">
            {referenceChecklist.map((item, idx) => (
              <label
                key={idx}
                className="flex items-start gap-2 text-slate-700 dark:text-neutral-200 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(refChecks[idx])}
                  onChange={(e) =>
                    setRefChecks((prev) => ({ ...prev, [idx]: e.target.checked }))
                  }
                  className="mt-0.5 rounded"
                />
                <span>{item}</span>
              </label>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-neutral-400">
            {spec.verificationHint}
          </p>
        </div>
      )}

      {spec.activityKind === 'text-cleaning' && (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-3 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3">
            <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={p49ApplyClean}
                onChange={(e) => setP49ApplyClean(e.target.checked)}
              />
              <span>Terapkan CLEAN()</span>
            </label>
            <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={p49ApplyTrim}
                onChange={(e) => setP49ApplyTrim(e.target.checked)}
              />
              <span>Terapkan TRIM()</span>
            </label>
            <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={p49ApplyProper}
                onChange={(e) => setP49ApplyProper(e.target.checked)}
              />
              <span>Terapkan PROPER()</span>
            </label>
          </div>

          <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 divide-y divide-slate-100 dark:divide-white/[0.06]">
            {p49Eval.rows.map((r, i) => (
              <div
                key={i}
                className="p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px]">
                    <span className="font-bold">{r.txId}</span>
                    {r.isDuplicateId && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300">
                        ID Ganda — Tinjau Manual
                      </span>
                    )}
                    {r.needsManualReview && !r.isDuplicateId && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-neutral-300">
                        Cek singkatan merek
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-[11px] text-slate-500 dark:text-neutral-400">
                    Sebelum: {r.beforeMarked}
                  </p>
                </div>
                <p className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                  Sesudah: &ldquo;{r.afterText}&rdquo;
                </p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              const allClean =
                p49Eval.remainingDoubleSpaces === 0 &&
                p49Eval.remainingHiddenChars === 0;
              recordExplicitCheck(
                allClean,
                `${p49ApplyClean}-${p49ApplyTrim}-${p49ApplyProper}`,
                allClean
                  ? 'Semua spasi ganda & karakter tersembunyi sudah bersih; TRX-01 ganda tetap ditandai untuk keputusanmu di Sheets.'
                  : `Masih tersisa ${p49Eval.remainingDoubleSpaces} spasi ganda dan ${p49Eval.remainingHiddenChars} karakter tersembunyi.`
              );
            }}
            className="h-8 px-3.5 rounded-lg bg-[#C81E1E] text-white text-[11px] font-semibold cursor-pointer"
          >
            Periksa Hasil Pembersihan
          </button>
        </div>
      )}

      {spec.activityKind === 'split-columns' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3.5 space-y-3 text-xs">
          <p className="font-semibold">
            Pilih karakter pemisah (Text to Columns / SPLIT) untuk data contoh{' '}
            <code className="font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#131314]">
              SKU-01#Jakarta
            </code>
            :
          </p>
          <div className="flex flex-wrap gap-2">
            {(['#', '-', ',', '|'] as SplitDelimiterOption[]).map((delim) => (
              <button
                key={delim}
                type="button"
                onClick={() => {
                  setP50Delimiter(delim);
                  const ev = evaluateSplitColumnsScenario(delim);
                  recordExplicitCheck(ev.isOptimal, `delim:${delim}`, ev.explanation);
                }}
                className={`h-8 px-3.5 rounded-lg border font-mono text-xs font-bold cursor-pointer ${
                  p50Delimiter === delim
                    ? 'bg-[#C81E1E] text-white border-transparent'
                    : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10'
                }`}
              >
                Pemisah &ldquo;{delim}&rdquo;
              </button>
            ))}
          </div>
          <div className="space-y-1.5 font-mono text-[11px]">
            {p50Eval.rows.map((r) => (
              <div
                key={r.raw}
                className="flex flex-wrap items-center justify-between gap-2 rounded bg-slate-50 dark:bg-[#131314] px-2.5 py-1.5"
              >
                <span>Asal: {r.raw}</span>
                <span>
                  Kolom: [{r.columns.map((c) => `"${c}"`).join(' | ')}]
                </span>
              </div>
            ))}
          </div>
          <p className="text-[11px] font-medium text-slate-700 dark:text-neutral-200">
            {p50Eval.explanation}
          </p>
        </div>
      )}

      {spec.activityKind === 'date-period' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3.5 space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setP51GroupMode('month-only');
                const ev = evaluateDatePeriodScenario('month-only');
                recordExplicitCheck(false, 'p51:month-only', ev.explanation);
              }}
              className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                p51GroupMode === 'month-only'
                  ? 'bg-[#C81E1E] text-white border-transparent'
                  : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10'
              }`}
            >
              Kelompokkan Bulan Saja (=MONTH)
            </button>
            <button
              type="button"
              onClick={() => {
                setP51GroupMode('year-month');
                const ev = evaluateDatePeriodScenario('year-month');
                recordExplicitCheck(true, 'p51:year-month', ev.explanation);
              }}
              className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                p51GroupMode === 'year-month'
                  ? 'bg-emerald-600 text-white border-transparent'
                  : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10'
              }`}
            >
              Pisahkan Tahun &amp; Bulan (=TEXT &ldquo;yyyy-mm&rdquo;)
            </button>
          </div>
          <div className="space-y-1.5 font-mono text-[11px]">
            {p51Eval.groups.map((g) => (
              <div
                key={g.key}
                className="flex flex-wrap items-center justify-between gap-2 rounded bg-slate-50 dark:bg-[#131314] px-2.5 py-1.5"
              >
                <span className="font-bold">{g.key}</span>
                <span>
                  {g.entries.join(', ')} · Total Rp {g.totalAmount.toLocaleString('id-ID')}
                </span>
              </div>
            ))}
          </div>
          <p className="text-[11px] font-mono text-slate-600 dark:text-neutral-300">
            Batas kuartal: 2026-03-31 → Q1 · 2026-04-01 → Q2
          </p>
        </div>
      )}

      {spec.activityKind === 'threshold-rules' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3.5 space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            {(['<', '<='] as const).map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => setP52Operator(op)}
                className={`h-8 px-3 rounded-lg border font-mono font-semibold cursor-pointer ${
                  p52Operator === op
                    ? 'bg-[#C81E1E] text-white border-transparent'
                    : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10'
                }`}
              >
                Aturan Nilai {op} 100
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px]">
            {p52Eval.cells.map((c) => (
              <div
                key={c.label}
                className={`rounded border px-3 py-2 ${
                  c.highlighted
                    ? 'border-red-300 bg-red-50/70 dark:bg-red-950/25 text-[#C81E1E] dark:text-[#FCA5A5]'
                    : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314]'
                }`}
              >
                <p className="font-bold">{c.label}</p>
                <p>{c.statusLabel}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {spec.activityKind === 'pivot-grouping' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3.5 space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            {(['COUNT', 'SUM'] as const).map((fn) => (
              <button
                key={fn}
                type="button"
                onClick={() => {
                  setP53Aggregate(fn);
                  const ev = evaluatePivotGroupingScenario(fn);
                  recordExplicitCheck(ev.matchesSourceRupiah, `p53:${fn}`, ev.explanation);
                }}
                className={`h-8 px-3 rounded-lg border font-mono font-semibold cursor-pointer ${
                  p53Aggregate === fn
                    ? fn === 'SUM'
                      ? 'bg-emerald-600 text-white border-transparent'
                      : 'bg-[#C81E1E] text-white border-transparent'
                    : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10'
                }`}
              >
                Values: {fn}
              </button>
            ))}
          </div>
          <div className="space-y-1.5 font-mono text-[11px]">
            {p53Eval.rows.map((r) => (
              <div
                key={r.branch}
                className="flex flex-wrap items-center justify-between gap-2 rounded bg-slate-50 dark:bg-[#131314] px-2.5 py-1.5"
              >
                <span>
                  {r.branch} ({r.txIds.join(' + ')})
                </span>
                <span className="font-bold">
                  {r.value.toLocaleString('id-ID')} {r.unit}
                </span>
              </div>
            ))}
            <p className="font-bold pt-1">
              Grand Total Pivot: {p53Eval.pivotGrandTotal.toLocaleString('id-ID')} (Sumber: Rp{' '}
              {p53Eval.sourceTotalRp.toLocaleString('id-ID')})
            </p>
          </div>
        </div>
      )}

      {spec.activityKind === 'margin-prediction' && (
        <div className="space-y-3 text-xs">
          {!p54PredictionUnlocked && (
            <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-amber-300 dark:border-[#E5B94C]/40 p-3 space-y-2.5">
              <p className="font-bold text-[#1E293B] dark:text-white">
                Langkah 1 — Prediksi Dulu: Cabang 1 (Omzet 100.000, Laba 10.000 = 10%) &amp; Cabang 2 (Omzet 300.000, Laba 90.000 = 30%). Berapa margin gabungan keduanya (%)?
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {['20', '25'].map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => setP54PredictionInput(choice)}
                    className={`h-8 px-3 rounded-lg border font-mono text-xs font-semibold cursor-pointer ${
                      p54PredictionInput === choice
                        ? 'bg-[#C81E1E] text-white border-transparent'
                        : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10'
                    }`}
                  >
                    {choice}%
                  </button>
                ))}
                <input
                  type="text"
                  value={p54PredictionInput}
                  onChange={(e) => setP54PredictionInput(e.target.value)}
                  placeholder="Atau ketik %..."
                  aria-label="Prediksi margin gabungan"
                  className="w-28 h-8 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] px-2.5 font-mono"
                />
                <button
                  type="button"
                  onClick={() => {
                    const check = checkMarginPrediction(sheetRows, p54PredictionInput);
                    recordExplicitCheck(
                      check.correct,
                      `pred:${p54PredictionInput.trim() || 'empty'}`,
                      check.feedback
                    );
                    if (check.correct) {
                      setP54PredictionUnlocked(true);
                    }
                  }}
                  className="h-8 px-3.5 rounded-lg bg-[#C81E1E] text-white font-semibold cursor-pointer"
                >
                  Periksa prediksi
                </button>
                <button
                  type="button"
                  onClick={() => setP54PredictionUnlocked(true)}
                  className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 text-slate-600 dark:text-neutral-300 font-semibold cursor-pointer"
                >
                  Buka perhitungan contoh
                </button>
              </div>
            </div>
          )}

          {p54PredictionUnlocked && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {sheetRows.map((row, idx) => (
                  <div
                    key={row.label}
                    className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3 space-y-2"
                  >
                    <p className="text-[11px] font-bold text-[#1E293B] dark:text-white">
                      {row.label}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="text-[10px] text-slate-500 dark:text-neutral-400">
                        Omzet (Rp)
                        <input
                          type="text"
                          value={row.revenueInput}
                          onChange={(e) => {
                            const v = e.target.value;
                            setSheetRows((prev) =>
                              prev.map((it, i) =>
                                i === idx ? { ...it, revenueInput: v } : it
                              )
                            );
                          }}
                          className="mt-1 w-full rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] px-2 py-1 text-xs font-mono"
                        />
                      </label>
                      <label className="text-[10px] text-slate-500 dark:text-neutral-400">
                        Biaya / Modal (Rp)
                        <input
                          type="text"
                          value={row.costInput}
                          onChange={(e) => {
                            const v = e.target.value;
                            setSheetRows((prev) =>
                              prev.map((it, i) =>
                                i === idx ? { ...it, costInput: v } : it
                              )
                            );
                          }}
                          className="mt-1 w-full rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] px-2 py-1 text-xs font-mono"
                        />
                      </label>
                    </div>
                    <p className="text-[11px] font-mono text-slate-600 dark:text-neutral-300">
                      {sheetResult.rowResults[idx]?.zeroRevenueWarning
                        ? 'Margin baris: Tak terdefinisi (omzet nol)'
                        : sheetResult.rowResults[idx]?.marginPct !== null
                          ? `Margin baris: ${sheetResult.rowResults[idx]?.marginPct}%`
                          : 'Menunggu angka valid'}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3 space-y-1">
                {sheetResult.errorMessage ? (
                  <p className="font-semibold text-[#C81E1E] dark:text-[#FCA5A5]">
                    {sheetResult.errorMessage}
                  </p>
                ) : (
                  <>
                    <p className="font-bold text-emerald-700 dark:text-emerald-300">
                      Margin Gabungan Resmi (Total Laba / Total Omzet):{' '}
                      {sheetResult.combinedMarginPct?.toLocaleString('id-ID')}%
                    </p>
                    {sheetResult.naiveAverageMarginPct !== null && (
                      <p className="text-[11px] text-amber-800 dark:text-amber-300">
                        Pembanding keliru: Rata-rata dua margin baris ={' '}
                        {sheetResult.naiveAverageMarginPct.toLocaleString('id-ID')}% (mengabaikan perbedaan besar omzet tiap cabang).
                      </p>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {spec.activityKind === 'chart-choice' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3.5 space-y-3 text-xs">
          <p className="font-semibold">
            Pertanyaan bisnis: &ldquo;Bagaimana tren penjualan bulanan dari Januari s.d. April?&rdquo; Pilih jenis grafik:
          </p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'line', label: 'Grafik Garis (Line)' },
                { id: 'bar', label: 'Grafik Batang (Bar)' },
                { id: 'pie', label: 'Grafik Lingkaran (Pie)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setP55ChartType(opt.id);
                  const ev = evaluateChartChoiceScenario(opt.id);
                  recordExplicitCheck(ev.correct, `p55:${opt.id}`, ev.feedback);
                }}
                className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                  p55ChartType === opt.id
                    ? opt.id === 'line'
                      ? 'bg-emerald-600 text-white border-transparent'
                      : 'bg-[#C81E1E] text-white border-transparent'
                    : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] font-mono text-slate-600 dark:text-neutral-300">
            Sumbu X: Jan (Rp 12 jt) → Feb (Rp 15 jt) → Mar (Rp 14 jt) → Apr (Rp 19 jt) · Pilihan aktif: {p55Eval.chartType}
          </p>
        </div>
      )}

      {spec.activityKind === 'slicer-branch' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3.5 space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Semua Cabang (Reset)', val: null },
              { label: 'Bandung', val: 'Bandung' },
              { label: 'Surabaya', val: 'Surabaya' },
              { label: 'Medan', val: 'Medan' },
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => setP56Branch(b.val)}
                className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                  p56Branch === b.val
                    ? 'bg-[#C81E1E] text-white border-transparent'
                    : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
          <div className="space-y-1.5 font-mono text-[11px]">
            {p56Eval.filteredRows.map((r) => (
              <div
                key={r.branch}
                className="flex flex-wrap items-center justify-between gap-2 rounded bg-slate-50 dark:bg-[#131314] px-2.5 py-1.5"
              >
                <span className="font-bold">{r.branch}</span>
                <span>
                  Jan: Rp {r.jan.toLocaleString('id-ID')} · Feb: Rp{' '}
                  {r.feb.toLocaleString('id-ID')} · Total: Rp{' '}
                  {r.total.toLocaleString('id-ID')}
                </span>
              </div>
            ))}
            <p className="font-bold pt-1">
              Total Slicer Terhubung (Tabel + Grafik): Rp{' '}
              {p56Eval.totalSales.toLocaleString('id-ID')}
            </p>
          </div>
        </div>
      )}

      {spec.activityKind === 'kpi-unique-tx' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3.5 space-y-3 text-xs">
          <p className="font-mono text-[11px] text-slate-600 dark:text-neutral-300">
            Data pesanan: ORD-01 (Laptop), ORD-01 (Mouse), ORD-02 (Keyboard), ORD-03 (Monitor) = Total Omzet Rp 420.000
          </p>
          <div className="flex flex-wrap gap-2">
            {(['COUNTA', 'COUNTUNIQUE'] as const).map((fn) => (
              <button
                key={fn}
                type="button"
                onClick={() => {
                  setP57Formula(fn);
                  const ev = evaluateUniqueTxKpiScenario(fn);
                  recordExplicitCheck(ev.correct, `p57:${fn}`, ev.explanation);
                }}
                className={`h-8 px-3 rounded-lg border font-mono font-semibold cursor-pointer ${
                  p57Formula === fn
                    ? fn === 'COUNTUNIQUE'
                      ? 'bg-emerald-600 text-white border-transparent'
                      : 'bg-[#C81E1E] text-white border-transparent'
                    : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10'
                }`}
              >
                Pakai {fn}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
            <div className="rounded bg-slate-50 dark:bg-[#131314] p-2.5">
              <span className="block text-[10px] text-slate-500">Kartu Transaksi Unik</span>
              <strong className="text-sm">{p57Eval.displayedCount} transaksi</strong>
            </div>
            <div className="rounded bg-slate-50 dark:bg-[#131314] p-2.5">
              <span className="block text-[10px] text-slate-500">Kartu Total Omzet</span>
              <strong className="text-sm">
                Rp {p57Eval.totalRevenueRp.toLocaleString('id-ID')}
              </strong>
            </div>
          </div>
        </div>
      )}

      {spec.activityKind === 'layout-comparison' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3.5 space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setP58Layout('cluttered')}
              className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                p58Layout === 'cluttered'
                  ? 'bg-[#C81E1E] text-white border-transparent'
                  : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10'
              }`}
            >
              Tata Letak A (Campur dengan Input)
            </button>
            <button
              type="button"
              onClick={() => setP58Layout('structured')}
              className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                p58Layout === 'structured'
                  ? 'bg-emerald-600 text-white border-transparent'
                  : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10'
              }`}
            >
              Tata Letak B (KPI &amp; Periode Terstruktur)
            </button>
          </div>
          {p58Layout === 'cluttered' ? (
            <div className="rounded border border-dashed border-amber-400 p-3 text-[11px] space-y-1">
              <p className="font-bold text-amber-800 dark:text-amber-300">
                Data Input Baris 1..50 (memenuhi bagian atas layar) → Pembaca harus gulir untuk mencari KPI &amp; periode laporan.
              </p>
            </div>
          ) : (
            <div className="rounded border border-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/20 p-3 text-[11px] space-y-1">
              <p className="font-bold text-emerald-800 dark:text-emerald-300">
                Atas: Periode Aktif (Jan–Feb 2026) + 4 Scorecard KPI → Tengah: Grafik &amp; Filter → Tab Terpisah: Input Data Mentah.
              </p>
            </div>
          )}
        </div>
      )}

      {spec.activityKind === 'source-reconcile' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3.5 space-y-3 text-xs">
          <div className="flex flex-wrap items-end gap-3">
            <label className="text-[10px] text-slate-500 dark:text-neutral-400">
              Ubah Nominal TRX-02 di Tabel Sumber (TRX-01 tetap 150.000)
              <input
                type="text"
                value={p59Trx2Amount}
                onChange={(e) => setP59Trx2Amount(e.target.value)}
                className="mt-1 w-36 block rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] px-2.5 py-1 font-mono"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer pb-1">
              <input
                type="checkbox"
                checked={p59UnifiedRange}
                onChange={(e) => setP59UnifiedRange(e.target.checked)}
              />
              <span>Pakai Satu Rentang Sumber untuk Kartu &amp; Grafik</span>
            </label>
          </div>
          <div className="rounded bg-slate-50 dark:bg-[#131314] p-2.5 font-mono text-[11px] space-y-1">
            <p>
              Total Kartu KPI: Rp {p59Eval.cardTotal?.toLocaleString('id-ID') ?? '-'} · Total Grafik: Rp{' '}
              {p59Eval.chartTotal?.toLocaleString('id-ID') ?? '-'}
            </p>
            <p className={p59Eval.inSync ? 'text-emerald-700 font-bold' : 'text-[#C81E1E] font-bold'}>
              {p59Eval.message}
            </p>
          </div>
        </div>
      )}

      {spec.activityKind === 'empty-vs-zero' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3.5 space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'Semua Cabang' },
                { id: 'zero-trx', label: 'Filter dengan Transaksi Rp 0' },
                { id: 'empty-filter', label: 'Filter Tanpa Hasil (Kosong)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setP60Filter(opt.id)}
                className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                  p60Filter === opt.id
                    ? 'bg-[#C81E1E] text-white border-transparent'
                    : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="rounded bg-slate-50 dark:bg-[#131314] px-3 py-2 font-mono text-[11px] space-y-1">
            <p>Jumlah baris cocok: {p60Eval.matchingRows}</p>
            <p className="font-bold">{p60Eval.statusText}</p>
          </div>
        </div>
      )}

      {spec.activityKind === 'ai-prediction-demo' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3.5 space-y-3 text-xs">
          <p className="font-semibold text-[#1E293B] dark:text-white">
            Simulasi Prediksi Kata AI Generatif pada potongan kalimat: &ldquo;Ibu kota Provinsi Jawa Barat berada di kota ...&rdquo;
          </p>
          <div className="flex flex-wrap gap-2">
            {P61_AI_PREDICTION_CANDIDATES.map((cand, idx) => (
              <button
                key={cand.token}
                type="button"
                onClick={() => setP61SelectedTokenIdx(idx)}
                className={`h-8 px-3 rounded-lg border font-mono text-[11px] font-semibold cursor-pointer ${
                  p61SelectedTokenIdx === idx
                    ? 'bg-[#C81E1E] text-white border-transparent'
                    : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10'
                }`}
              >
                {cand.token.split(' ')[0]} ({cand.weightPct}%)
              </button>
            ))}
          </div>
          <div className="rounded bg-slate-50 dark:bg-[#131314] p-2.5 text-[11px] space-y-1">
            <p>
              <strong>Pilihan Kata Berbobot:</strong>{' '}
              {P61_AI_PREDICTION_CANDIDATES[p61SelectedTokenIdx]?.token}
            </p>
            <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={p61ShowSourceComparison}
                onChange={(e) => setP61ShowSourceComparison(e.target.checked)}
              />
              <span>Buka Kutipan Sumber Verifikasi</span>
            </label>
            {p61ShowSourceComparison && (
              <p className="pt-1 font-mono text-emerald-700 dark:text-emerald-300">
                Sumber Primer: {P61_AI_PREDICTION_CANDIDATES[p61SelectedTokenIdx]?.sourceQuote}
              </p>
            )}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-neutral-400">
            AI memprediksi kata paling mungkin muncul dari pola bahasa (bukan mengecek kebenaran sumber). Karena itu kalimat yang lancar tetap wajib dicek ke dokumen rujukan.
          </p>
        </div>
      )}

      {spec.activityKind === 'claims-audit' && (
        <div className="space-y-2.5 text-xs">
          {DEFAULT_CLAIMS_ITEMS.map((item) => {
            const act = claimActions[item.id] ?? { markedWrong: false };
            return (
              <div
                key={item.id}
                className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3 space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-semibold text-[#1E293B] dark:text-white">
                      {item.statement}
                    </p>
                    <p className="text-[10.5px] font-mono text-slate-500 dark:text-neutral-400">
                      Tabel Sumber: {item.sourceRef}
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={act.markedWrong}
                      onChange={(e) =>
                        setClaimActions((prev) => ({
                          ...prev,
                          [item.id]: { ...act, markedWrong: e.target.checked },
                        }))
                      }
                    />
                    <span>Tandai Keliru</span>
                  </label>
                </div>

                {act.markedWrong && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <input
                      type="text"
                      value={act.selectedSourceRef ?? ''}
                      onChange={(e) =>
                        setClaimActions((prev) => ({
                          ...prev,
                          [item.id]: { ...act, selectedSourceRef: e.target.value },
                        }))
                      }
                      placeholder="Rujuk baris/sumber..."
                      className="rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] px-2 py-1 text-[11px]"
                    />
                    <input
                      type="text"
                      value={act.correctedValue ?? ''}
                      onChange={(e) =>
                        setClaimActions((prev) => ({
                          ...prev,
                          [item.id]: { ...act, correctedValue: e.target.value },
                        }))
                      }
                      placeholder="Tulis koreksi faktual..."
                      className="rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] px-2 py-1 text-[11px]"
                    />
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 px-3 py-2 text-[11px] font-mono">
            <div className="flex flex-wrap gap-3">
              <span className="text-emerald-700 dark:text-emerald-300">
                Temuan benar: {claimsEval.truePositives}/{claimsEval.totalErrorsExpected}
              </span>
              <span>
                Klaim benar dipertahankan: {claimsEval.maintainedCorrect}/1
              </span>
              {claimsEval.falsePositives > 0 && (
                <span className="text-[#C81E1E] dark:text-[#FCA5A5]">
                  Salah tandai klaim benar: {claimsEval.falsePositives}
                </span>
              )}
              {claimsEval.ungroundedCorrections > 0 && (
                <span className="text-amber-700 dark:text-amber-300">
                  Tanpa sumber: {claimsEval.ungroundedCorrections}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() =>
                recordExplicitCheck(
                  claimsEval.passedAllChecks,
                  `tp${claimsEval.truePositives}-fp${claimsEval.falsePositives}-ug${claimsEval.ungroundedCorrections}`,
                  claimsEval.passedAllChecks
                    ? 'Audit fakta tepat: 3 klaim keliru diperbaiki dengan rujukan dan 1 klaim benar dipertahankan.'
                    : 'Masih ada klaim keliru terlewat, tanpa rujukan sumber, atau klaim benar ikut ditandai salah.'
                )
              }
              className="h-7 px-3 rounded bg-[#C81E1E] text-white font-semibold cursor-pointer font-sans"
            >
              Periksa
            </button>
          </div>
        </div>
      )}

      {spec.activityKind === 'contrast-palette' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3 space-y-2.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
            <label className="text-[10px] text-slate-500 dark:text-neutral-400">
              Warna Teks (Hex)
              <input
                type="text"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="mt-1 w-full rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] px-2 py-1 font-mono"
              />
            </label>
            <label className="text-[10px] text-slate-500 dark:text-neutral-400">
              Warna Latar (Hex)
              <input
                type="text"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="mt-1 w-full rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] px-2 py-1 font-mono"
              />
            </label>
            <div className="rounded border border-slate-200 dark:border-white/10 px-3 py-1.5 font-mono font-bold">
              {contrastEval.ratio !== null
                ? `Rasio ${contrastEval.ratio}:1 · ${contrastEval.aaNormal ? 'Lulus Teks Normal (AA)' : 'Kontras Kurang'}`
                : 'Kode hex 6 digit'}
            </div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-neutral-400">
            Aturan 60–30–10 adalah panduan komposisi visual (dua warna boleh berbagi peran), sedangkan rasio kontras menjamin keterbacaan teks.
          </p>
        </div>
      )}

      {spec.activityKind === 'discount-calc' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3 space-y-2.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
            <label className="text-[10px] text-slate-500 dark:text-neutral-400">
              Harga Awal (Rp)
              <input
                type="text"
                value={calcPrice}
                onChange={(e) => setCalcPrice(e.target.value)}
                className="mt-1 w-full rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] px-2 py-1 font-mono"
              />
            </label>
            <label className="text-[10px] text-slate-500 dark:text-neutral-400">
              Diskon (0–100%)
              <input
                type="text"
                value={calcDiscount}
                onChange={(e) => setCalcDiscount(e.target.value)}
                className="mt-1 w-full rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] px-2 py-1 font-mono"
              />
            </label>
            <div className="rounded border border-slate-200 dark:border-white/10 px-3 py-1.5 font-mono font-bold">
              {discountEval.valid
                ? `Potongan Rp ${discountEval.discountAmount?.toLocaleString('id-ID')} → Bayar Rp ${discountEval.finalPrice?.toLocaleString('id-ID')}`
                : discountEval.errorMessage}
            </div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-neutral-400">
            Sandbox berjalan terkontrol tanpa eksekusi kode atau HTML bebas.
          </p>
        </div>
      )}

      {spec.activityKind === 'batch-50' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3 space-y-2.5 text-xs">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setP110CompareMode('row-by-row')}
              className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                p110CompareMode === 'row-by-row'
                  ? 'bg-[#C81E1E] text-white border-transparent'
                  : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10'
              }`}
            >
              Proses Satu per Satu (50 panggilan)
            </button>
            <button
              type="button"
              onClick={() => setP110CompareMode('batched-50')}
              className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                p110CompareMode === 'batched-50'
                  ? 'bg-emerald-600 text-white border-transparent'
                  : 'bg-slate-50 dark:bg-[#131314] border-slate-200 dark:border-white/10'
              }`}
            >
              Kelompokkan 50 Baris Sekaligus (1 panggilan)
            </button>
          </div>
          <div className="font-mono text-[11px] flex flex-wrap gap-4">
            <span>Baris diproses: {p110Eval.rowCount}</span>
            <span className="font-bold">
              Panggilan simulasi: {p110Eval.simulatedCalls}x
            </span>
            <span>
              Urutan ID: {p110Eval.processedIds[0]} s.d.{' '}
              {p110Eval.processedIds[p110Eval.processedIds.length - 1]} (Utuh)
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-neutral-400">
            {p110Eval.quotaNote}
          </p>
        </div>
      )}

      {spec.activityKind === 'load-30-ids' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
            <span>Jumlah berkas simulasi: {p111Eval.totalFiles}/30</span>
            <span>ID unik valid: {p111Eval.uniqueCount}/30</span>
            <span>
              Duplikat: {p111Eval.duplicateIds.join(', ') || 'Tidak ada'} · Hilang:{' '}
              {p111Eval.missingIds.join(', ') || 'Tidak ada'}
            </span>
          </div>

          <div className="space-y-1.5">
            <p className="font-semibold">
              Apakah jumlah 30 berkas saja sudah cukup membuktikan seluruh masukan berhasil?
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setP111SufficientAnswer('yes');
                  recordExplicitCheck(
                    false,
                    'p111-ans-yes',
                    'Belum cukup — lihat masih ada ID ganda (DOC-14) dan ID hilang (DOC-27) di antara 30 berkas!'
                  );
                }}
                className={`h-7 px-3 rounded border font-semibold cursor-pointer ${
                  p111SufficientAnswer === 'yes'
                    ? 'bg-amber-100 border-amber-400 text-amber-900'
                    : 'border-slate-200 dark:border-white/10'
                }`}
              >
                Sudah Cukup (ada 30 file)
              </button>
              <button
                type="button"
                onClick={() => {
                  setP111SufficientAnswer('no');
                  recordExplicitCheck(
                    p111Eval.isCompleteAndUnique,
                    `p111-no-${p111Eval.uniqueCount}`,
                    p111Eval.isCompleteAndUnique
                      ? 'Benar! Setelah diperbaiki, tepat 30 berkas memiliki 30 ID unik lengkap tanpa duplikat maupun ID hilang.'
                      : 'Benar bahwa jumlah 30 berkas saja belum cukup! Sekarang perbaiki ID ganda agar DOC-27 pulih dan periksa ulang.'
                  );
                }}
                className={`h-7 px-3 rounded border font-semibold cursor-pointer ${
                  p111SufficientAnswer === 'no'
                    ? 'bg-emerald-600 text-white border-transparent'
                    : 'border-slate-200 dark:border-white/10'
                }`}
              >
                Belum Cukup (Harus Cek ID Unik)
              </button>

              {!p111Eval.isCompleteAndUnique && (
                <button
                  type="button"
                  onClick={() => {
                    setP111Ids((prev) => {
                      const idx = prev.lastIndexOf('DOC-14');
                      if (idx === -1) return prev;
                      const next = [...prev];
                      next[idx] = 'DOC-27';
                      return next;
                    });
                  }}
                  className="h-7 px-3 rounded bg-sky-600 text-white font-semibold cursor-pointer"
                >
                  Perbaiki Duplikat DOC-14 → DOC-27
                </button>
              )}
            </div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-neutral-400">
            Catatan: Simulasi ini memeriksa 30 ID sintetis (berbeda dari proyek lanjutan Level 8 minimal 5 data nyata). Tidak ada email yang dikirim dari simulasi.
          </p>
        </div>
      )}

      {spec.activityKind === 'workflow-recovery' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setWfState((prev) =>
                  runWorkflowBatchWithFailSafe(prev, {
                    simulateEmailFailureOnId: 'REQ-02',
                  })
                )
              }
              className="h-8 px-3 rounded-lg bg-[#C81E1E] text-white text-[11px] font-semibold cursor-pointer"
            >
              1. Jalankan + Simulasi Gangguan Email
            </button>
            <button
              type="button"
              onClick={() =>
                setWfState((prev) =>
                  runWorkflowBatchWithFailSafe(prev, { isRecoveryPass: true })
                )
              }
              className="h-8 px-3 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
            >
              2. Jalankan Pemulihan Idempoten
            </button>
          </div>
          <div className="flex flex-wrap gap-3 font-mono text-[11px]">
            <span>PDF terbuat: {wfState.totalPdfsGenerated}</span>
            <span>Email terkirim: {wfState.totalEmailsSent}</span>
            <span>
              Status: {wfState.entries.map((e) => `${e.id}=${e.status}`).join(', ')}
            </span>
          </div>
        </div>
      )}

      {spec.activityKind === 'stock-sit' && (
        <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-[10px] text-slate-500 dark:text-neutral-400">
              ID Transaksi
              <input
                type="text"
                value={stockTxId}
                onChange={(e) => setStockTxId(e.target.value)}
                className="mt-1 w-28 rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] px-2 py-1 font-mono"
              />
            </label>
            <label className="text-[10px] text-slate-500 dark:text-neutral-400">
              Qty
              <input
                type="number"
                value={stockQty}
                onChange={(e) => setStockQty(e.target.value)}
                className="mt-1 w-16 rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] px-2 py-1 font-mono"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                const res = submitStockTransaction(
                  stockState,
                  stockTxId,
                  Number(stockQty)
                );
                setStockState(res.nextState);
                setLastStockNote(res.outcome.note);
              }}
              className="h-8 px-3 rounded-lg bg-[#C81E1E] text-white text-[11px] font-semibold cursor-pointer"
            >
              Kirim Transaksi
            </button>
            <button
              type="button"
              onClick={() => {
                const res = cancelStockTransaction(stockState, stockTxId);
                setStockState(res.nextState);
                setLastStockNote(res.note);
              }}
              className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 text-[11px] font-semibold cursor-pointer"
            >
              Batalkan ID Ini
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
            <span className="font-bold">Stok tersisa: {stockState.stock}</span>
            <span>Total log: {stockState.transactions.length}</span>
            {lastStockNote && (
              <span className="text-sky-700 dark:text-sky-300">
                {lastStockNote}
              </span>
            )}
          </div>
        </div>
      )}

      {spec.activityKind === 'uat-efficiency' && (
        <div className="space-y-2.5 text-xs">
          <div className="space-y-2">
            {uatRows.map((row, idx) => {
              const out = uatEval.rows[idx];
              return (
                <div
                  key={row.id}
                  className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-2.5 grid grid-cols-1 sm:grid-cols-4 gap-2 items-center"
                >
                  <span className="font-semibold text-[11px] sm:col-span-2">
                    {row.label}
                  </span>
                  <div className="flex items-center gap-1.5 font-mono">
                    <input
                      type="text"
                      aria-label={`${row.label} sebelum`}
                      value={row.beforeInput}
                      onChange={(e) => {
                        const v = e.target.value;
                        setUatRows((prev) =>
                          prev.map((it, i) =>
                            i === idx ? { ...it, beforeInput: v } : it
                          )
                        );
                      }}
                      className="w-16 rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] px-2 py-1 text-center"
                    />
                    <span>→</span>
                    <input
                      type="text"
                      aria-label={`${row.label} sesudah`}
                      value={row.afterInput}
                      onChange={(e) => {
                        const v = e.target.value;
                        setUatRows((prev) =>
                          prev.map((it, i) =>
                            i === idx ? { ...it, afterInput: v } : it
                          )
                        );
                      }}
                      className="w-16 rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] px-2 py-1 text-center"
                    />
                  </div>
                  <span className="font-mono text-[11px] font-bold">
                    {out?.status === 'faster' && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{out.changePct}% (lebih cepat)</span>
                      </span>
                    )}
                    {out?.status === 'slower' && (
                      <span className="inline-flex items-center gap-1 text-[#C81E1E] dark:text-[#FCA5A5]">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>+{out.changePct}% (melambat)</span>
                      </span>
                    )}
                    {out?.status === 'unchanged' && <span>0% (sama)</span>}
                    {out?.status === 'invalid' && <span>Input tidak valid</span>}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 p-3 space-y-1">
            {uatEval.errorMessage ? (
              <p className="font-semibold text-[#C81E1E] dark:text-[#FCA5A5]">
                {uatEval.errorMessage}
              </p>
            ) : (
              <p className="font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Total: {uatEval.totalBefore} → {uatEval.totalAfter} menit (
                  {uatEval.netChangePct !== null && uatEval.netChangePct < 0
                    ? `turun ${Math.abs(uatEval.netChangePct).toLocaleString('id-ID')}%`
                    : `${uatEval.netChangePct}%`}
                  )
                </span>
              </p>
            )}
            <p className="text-[10.5px] text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1">
              <XCircle className="w-3 h-3 shrink-0" />
              <span>{uatEval.sampleDisclaimer}</span>
            </p>
          </div>
        </div>
      )}

      {/* Explicit Check Feedback + Progressive Manual Hints + Back to Workspace prompt */}
      {checkFeedback && (
        <div
          role="status"
          className={`rounded-lg border px-3 py-2 text-xs font-medium ${
            checkFeedback.correct
              ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-800 dark:text-emerald-300'
              : 'border-amber-300 dark:border-amber-500/35 bg-amber-50/80 dark:bg-amber-950/25 text-amber-900 dark:text-amber-200'
          }`}
        >
          {checkFeedback.message}
        </div>
      )}

      {spec.hintSteps.length > 0 && (
        <div className="rounded-lg bg-white/80 dark:bg-[#1E1F20]/80 border border-slate-200/80 dark:border-white/[0.06] px-3 py-2.5 space-y-1.5 text-[11px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-[#B45309] dark:text-[#E5B94C]" />
              <span>
                Petunjuk Konsep ({Math.min(revealedHintCount, spec.hintSteps.length)}/
                {spec.hintSteps.length})
              </span>
            </span>
            {revealedHintCount < spec.hintSteps.length && (
              <button
                type="button"
                onClick={() =>
                  setRevealedHintCount((c) => Math.min(spec.hintSteps.length, c + 1))
                }
                className="font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer"
              >
                Buka petunjuk berikutnya
              </button>
            )}
          </div>
          {revealedHintCount > 0 && (
            <ul className="space-y-1 text-slate-700 dark:text-neutral-200 list-disc list-inside">
              {spec.hintSteps.slice(0, revealedHintCount).map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <p className="text-[11px] font-medium text-slate-600 dark:text-neutral-300">
        <strong>Kembali ke karya:</strong> {spec.transferPrompt}
      </p>
    </section>
  );
};
