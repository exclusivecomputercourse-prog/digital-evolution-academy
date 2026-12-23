export type VirtualLabEngineKind =
  | 'sheet'
  | 'claims'
  | 'design'
  | 'web'
  | 'workflow'
  | 'records'
  | 'uat';

export type VirtualLabMode = 'interactive' | 'demo' | 'reference';

export type VirtualLabActivityKind =
  | 'text-cleaning'        // L4-P49
  | 'split-columns'        // L4-P50
  | 'date-period'          // L4-P51
  | 'threshold-rules'      // L4-P52
  | 'pivot-grouping'       // L4-P53
  | 'margin-prediction'    // L4-P54
  | 'chart-choice'         // L4-P55
  | 'slicer-branch'        // L4-P56
  | 'kpi-unique-tx'        // L4-P57
  | 'layout-comparison'    // L4-P58
  | 'source-reconcile'     // L4-P59
  | 'empty-vs-zero'        // L4-P60
  | 'ai-prediction-demo'   // L5-P61
  | 'claims-audit'         // L5-P66
  | 'contrast-palette'     // L6-P75
  | 'reference-checklist'  // L6-P83, L9-P127, and reference cards
  | 'discount-calc'        // L7-P90, L7-P91
  | 'workflow-recovery'    // L8-P107
  | 'batch-50'             // L8-P110
  | 'load-30-ids'          // L8-P111
  | 'stock-sit'            // L9-P119, L9-P125, L9-P126
  | 'uat-efficiency'       // L10-P137
  | 'guided-session';      // Sessions with practiceGuide + outputTarget fallback

export interface HelpSpec {
  code: string;
  level: number;
  meetingNumber: number;
  mode: VirtualLabMode;
  engine: VirtualLabEngineKind;
  activityKind: VirtualLabActivityKind;
  hasCustomSimulation: boolean;
  scenarioId: string;
  question: string;
  fixtureId: string;
  hintSteps: string[];
  checkId?: string;
  transferPrompt: string;
}

/**
 * Accepts numbers formatted in Indonesian or English notation:
 * e.g. "250.000", "250000", "21,25", "21.25", "1.250.500,75".
 */
export function parseFlexibleLocaleNumber(raw: string | number): number | null {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : null;
  }
  const s = raw.trim().replace(/\s+/g, '');
  if (!s) return null;

  const hasComma = s.includes(',');
  const hasDot = s.includes('.');

  let normalized = s;
  if (hasComma && hasDot) {
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
      normalized = s.replace(/\./g, '').replace(',', '.');
    } else {
      normalized = s.replace(/,/g, '');
    }
  } else if (hasComma) {
    const parts = s.split(',');
    if (parts.length === 2 && parts[1].length !== 3) {
      normalized = `${parts[0]}.${parts[1]}`;
    } else {
      normalized = s.replace(/,/g, '');
    }
  } else if (hasDot) {
    const parts = s.split('.');
    const looksThousands =
      parts.length > 2 ||
      (parts.length === 2 &&
        parts[1].length === 3 &&
        parts[0].length <= 3 &&
        Number(parts[0]) !== 0);
    normalized = looksThousands ? s.replace(/\./g, '') : s;
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

// ============================================================================
// 1A. ENGINE: SHEET — TEXT CLEANING (L4-P49)
// ============================================================================
export interface DirtyTextRow {
  txId: string;
  rawName: string;
  keepUppercaseNote?: boolean;
}

export interface CleanedTextRowOutcome {
  txId: string;
  beforeMarked: string;
  afterText: string;
  hadDoubleSpace: boolean;
  hadHiddenChar: boolean;
  isDuplicateId: boolean;
  needsManualReview: boolean;
}

export const P49_DEFAULT_DIRTY_ROWS: DirtyTextRow[] = [
  { txId: 'TRX-01', rawName: '  andi   pratama ' },
  { txId: 'TRX-02', rawName: 'siti\t  rahma\n' },
  { txId: 'TRX-03', rawName: 'PT  IDS   NUSANTARA', keepUppercaseNote: true },
  { txId: 'TRX-01', rawName: '  ANDI   PRATAMA  ' },
];

export function evaluateTextCleaningScenario(
  rows: DirtyTextRow[],
  options: { applyClean: boolean; applyTrim: boolean; applyProper: boolean }
): {
  rows: CleanedTextRowOutcome[];
  duplicateIds: string[];
  remainingDoubleSpaces: number;
  remainingHiddenChars: number;
} {
  const counts = new Map<string, number>();
  rows.forEach((r) => counts.set(r.txId, (counts.get(r.txId) ?? 0) + 1));

  const duplicateIds = Array.from(counts.entries())
    .filter(([, count]) => count > 1)
    .map(([id]) => id);

  let remainingDoubleSpaces = 0;
  let remainingHiddenChars = 0;

  const outcomes: CleanedTextRowOutcome[] = rows.map((row) => {
    const beforeMarked = row.rawName
      .replace(/\t/g, '[TAB]')
      .replace(/\n/g, '[NL]')
      .replace(/ /g, '␣');

    let text = row.rawName;
    if (options.applyClean) {
      text = text.replace(/[\x00-\x1F\x7F]/g, '');
    }
    if (options.applyTrim) {
      text = text.trim().replace(/ {2,}/g, ' ');
    }
    if (options.applyProper) {
      text = text
        .toLowerCase()
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
    }

    const hadHiddenChar = /[\x00-\x1F\x7F]/.test(text);
    const hadDoubleSpace = / {2,}/.test(text) || /^\s|\s$/.test(text);
    if (hadHiddenChar) remainingHiddenChars += 1;
    if (hadDoubleSpace) remainingDoubleSpaces += 1;

    const isDuplicateId = (counts.get(row.txId) ?? 0) > 1;
    return {
      txId: row.txId,
      beforeMarked,
      afterText: text,
      hadDoubleSpace,
      hadHiddenChar,
      isDuplicateId,
      needsManualReview: Boolean(isDuplicateId || row.keepUppercaseNote),
    };
  });

  return {
    rows: outcomes,
    duplicateIds,
    remainingDoubleSpaces,
    remainingHiddenChars,
  };
}

// ============================================================================
// 1B. ENGINE: SHEET — MARGIN / PIVOT (L4-P54 & Sheet Family)
// ============================================================================
export interface SheetMarginRow {
  label: string;
  revenueInput: string;
  costInput: string;
}

export interface SheetMarginResult {
  totalRevenue: number | null;
  totalCost: number | null;
  totalProfit: number | null;
  combinedMarginPct: number | null;
  naiveAverageMarginPct: number | null;
  rowResults: {
    label: string;
    revenue: number | null;
    cost: number | null;
    profit: number | null;
    marginPct: number | null;
    zeroRevenueWarning: boolean;
  }[];
  errorMessage?: string;
}

export function evaluateSheetMarginScenario(
  rows: SheetMarginRow[]
): SheetMarginResult {
  let totalRev = 0;
  let totalCost = 0;
  let validAll = true;
  const rowResults = rows.map((r) => {
    const rev = parseFlexibleLocaleNumber(r.revenueInput);
    const cost = parseFlexibleLocaleNumber(r.costInput);
    if (rev === null || cost === null || rev < 0 || cost < 0) {
      validAll = false;
      return {
        label: r.label,
        revenue: rev,
        cost,
        profit: null,
        marginPct: null,
        zeroRevenueWarning: false,
      };
    }
    totalRev += rev;
    totalCost += cost;
    const profit = rev - cost;
    if (rev === 0) {
      return {
        label: r.label,
        revenue: 0,
        cost,
        profit,
        marginPct: null,
        zeroRevenueWarning: true,
      };
    }
    return {
      label: r.label,
      revenue: rev,
      cost,
      profit,
      marginPct: Number(((profit / rev) * 100).toFixed(2)),
      zeroRevenueWarning: false,
    };
  });

  if (!validAll) {
    return {
      totalRevenue: null,
      totalCost: null,
      totalProfit: null,
      combinedMarginPct: null,
      naiveAverageMarginPct: null,
      rowResults,
      errorMessage: 'Pastikan seluruh omzet dan biaya berupa angka non-negatif yang valid.',
    };
  }

  if (totalRev === 0) {
    return {
      totalRevenue: 0,
      totalCost,
      totalProfit: -totalCost,
      combinedMarginPct: null,
      naiveAverageMarginPct: null,
      rowResults,
      errorMessage: 'Omzet nol tidak menghasilkan persentase margin (tak terdefinisi).',
    };
  }

  const totalProfit = totalRev - totalCost;
  const combinedMarginPct = Number(((totalProfit / totalRev) * 100).toFixed(2));
  const definedRowMargins = rowResults
    .map((r) => r.marginPct)
    .filter((v): v is number => v !== null);
  const naiveAverageMarginPct =
    definedRowMargins.length > 0
      ? Number(
          (
            definedRowMargins.reduce((a, b) => a + b, 0) /
            definedRowMargins.length
          ).toFixed(2)
        )
      : null;

  return {
    totalRevenue: totalRev,
    totalCost,
    totalProfit,
    combinedMarginPct,
    naiveAverageMarginPct,
    rowResults,
  };
}

export function checkMarginPrediction(
  rows: SheetMarginRow[],
  predictedInput: string
): {
  correct: boolean;
  predictedPct: number | null;
  expectedPct: number | null;
  feedback: string;
} {
  const evalRes = evaluateSheetMarginScenario(rows);
  if (evalRes.combinedMarginPct === null) {
    return {
      correct: false,
      predictedPct: null,
      expectedPct: null,
      feedback: evalRes.errorMessage ?? 'Omzet nol menghasilkan margin tak terdefinisi.',
    };
  }
  const pred = parseFlexibleLocaleNumber(predictedInput);
  if (pred === null) {
    return {
      correct: false,
      predictedPct: null,
      expectedPct: evalRes.combinedMarginPct,
      feedback: 'Masukkan prediksi angka persentase terlebih dahulu (contoh: 25 atau 21,25).',
    };
  }

  const isExact = Math.abs(pred - evalRes.combinedMarginPct) <= 0.15;
  if (isExact) {
    return {
      correct: true,
      predictedPct: pred,
      expectedPct: evalRes.combinedMarginPct,
      feedback: `Tepat! Margin gabungan memakai Jumlah Laba / Jumlah Omzet = ${evalRes.combinedMarginPct.toLocaleString('id-ID')}%.`,
    };
  }

  const isNaive =
    evalRes.naiveAverageMarginPct !== null &&
    Math.abs(pred - evalRes.naiveAverageMarginPct) <= 0.15;
  if (isNaive) {
    return {
      correct: false,
      predictedPct: pred,
      expectedPct: evalRes.combinedMarginPct,
      feedback:
        'Angka tersebut rata-rata dua persentase baris! Cabang mana yang omzetnya lebih besar? Jumlahkan dulu total laba lalu bagi total omzet.',
    };
  }

  return {
    correct: false,
    predictedPct: pred,
    expectedPct: evalRes.combinedMarginPct,
    feedback:
      'Belum tepat. Coba jumlahkan total laba semua cabang lalu bagi total omzet sebelum mengalikan 100%.',
  };
}

// ============================================================================
// 2. ENGINE: CLAIMS (Level 5 P61-P72)
// ============================================================================
export interface SyntheticClaimItem {
  id: string;
  statement: string;
  isFactuallyTrue: boolean;
  sourceRef: string;
  correctedFact: string;
}

export interface ClaimStudentAction {
  markedWrong: boolean;
  selectedSourceRef?: string;
  correctedValue?: string;
}

export interface ClaimAuditEvaluation {
  truePositives: number;
  falsePositives: number;
  missedErrors: number;
  ungroundedCorrections: number;
  maintainedCorrect: number;
  totalErrorsExpected: number;
  passedAllChecks: boolean;
}

export function evaluateClaimsAudit(
  items: SyntheticClaimItem[],
  actions: Record<string, ClaimStudentAction>
): ClaimAuditEvaluation {
  let truePositives = 0;
  let falsePositives = 0;
  let missedErrors = 0;
  let ungroundedCorrections = 0;
  let maintainedCorrect = 0;
  let totalErrorsExpected = 0;

  for (const item of items) {
    const act = actions[item.id] ?? { markedWrong: false };
    if (!item.isFactuallyTrue) {
      totalErrorsExpected += 1;
      if (act.markedWrong) {
        const hasSource = Boolean(
          act.selectedSourceRef && act.selectedSourceRef.trim().length > 0
        );
        const hasFix = Boolean(
          act.correctedValue && act.correctedValue.trim().length > 0
        );
        if (hasSource && hasFix) {
          truePositives += 1;
        } else {
          ungroundedCorrections += 1;
        }
      } else {
        missedErrors += 1;
      }
    } else {
      if (act.markedWrong) {
        falsePositives += 1;
      } else {
        maintainedCorrect += 1;
      }
    }
  }

  return {
    truePositives,
    falsePositives,
    missedErrors,
    ungroundedCorrections,
    maintainedCorrect,
    totalErrorsExpected,
    passedAllChecks:
      totalErrorsExpected > 0 &&
      truePositives === totalErrorsExpected &&
      falsePositives === 0 &&
      ungroundedCorrections === 0,
  };
}

// ============================================================================
// 3. ENGINE: DESIGN (Level 6 P73-P84)
// ============================================================================
function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

function channelLuminance(c8: number): number {
  const c = c8 / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function computeContrastRatio(
  fgHex: string,
  bgHex: string
): { ratio: number | null; aaNormal: boolean; aaLarge: boolean } {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) {
    return { ratio: null, aaNormal: false, aaLarge: false };
  }
  const l1 =
    0.2126 * channelLuminance(fg[0]) +
    0.7152 * channelLuminance(fg[1]) +
    0.0722 * channelLuminance(fg[2]);
  const l2 =
    0.2126 * channelLuminance(bg[0]) +
    0.7152 * channelLuminance(bg[1]) +
    0.0722 * channelLuminance(bg[2]);
  const brighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const rawRatio = (brighter + 0.05) / (darker + 0.05);
  const ratio = Number(rawRatio.toFixed(2));
  return {
    ratio,
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3,
  };
}

// ============================================================================
// 4. ENGINE: WEB (Level 7 P85-P96)
// ============================================================================
export interface DiscountCalculationResult {
  valid: boolean;
  price: number | null;
  discountPct: number | null;
  discountAmount: number | null;
  finalPrice: number | null;
  errorMessage?: string;
}

export function evaluateDiscountCalculator(
  priceInput: string,
  discountInput: string
): DiscountCalculationResult {
  if (!priceInput.trim() || !discountInput.trim()) {
    return {
      valid: false,
      price: null,
      discountPct: null,
      discountAmount: null,
      finalPrice: null,
      errorMessage: 'Isi harga dan persentase diskon terlebih dahulu.',
    };
  }
  const price = parseFlexibleLocaleNumber(priceInput);
  const discountPct = parseFlexibleLocaleNumber(discountInput);

  if (price === null || discountPct === null) {
    return {
      valid: false,
      price: null,
      discountPct: null,
      discountAmount: null,
      finalPrice: null,
      errorMessage: 'Input harus berupa angka valid.',
    };
  }
  if (price < 0) {
    return {
      valid: false,
      price,
      discountPct,
      discountAmount: null,
      finalPrice: null,
      errorMessage: 'Harga tidak boleh bernilai negatif.',
    };
  }
  if (discountPct < 0 || discountPct > 100) {
    return {
      valid: false,
      price,
      discountPct,
      discountAmount: null,
      finalPrice: null,
      errorMessage: 'Diskon harus berada dalam rentang 0% s.d. 100%.',
    };
  }
  const discountAmount = Math.round((price * discountPct) / 100);
  const finalPrice = price - discountAmount;
  return {
    valid: true,
    price,
    discountPct,
    discountAmount,
    finalPrice,
  };
}

// ============================================================================
// 5A. ENGINE: WORKFLOW — FAIL-SAFE RECOVERY (L8-P107 & Queue)
// ============================================================================
export interface WorkflowEntryState {
  id: string;
  validEmail: boolean;
  pdfCreated: boolean;
  emailSent: boolean;
  status: 'pending' | 'pdf_only' | 'failed_email' | 'completed';
  errorNote?: string;
}

export interface WorkflowSimState {
  entries: WorkflowEntryState[];
  totalPdfsGenerated: number;
  totalEmailsSent: number;
  logs: string[];
}

export function createWorkflowSimState(entryIds: string[]): WorkflowSimState {
  return {
    entries: entryIds.map((id) => ({
      id,
      validEmail: true,
      pdfCreated: false,
      emailSent: false,
      status: 'pending',
    })),
    totalPdfsGenerated: 0,
    totalEmailsSent: 0,
    logs: [],
  };
}

export function runWorkflowBatchWithFailSafe(
  state: WorkflowSimState,
  options: { simulateEmailFailureOnId?: string; isRecoveryPass?: boolean } = {}
): WorkflowSimState {
  let pdfCount = state.totalPdfsGenerated;
  let emailCount = state.totalEmailsSent;
  const logs = [...state.logs];

  const nextEntries = state.entries.map((item) => {
    if (item.status === 'completed') {
      return item;
    }

    let pdfCreated = item.pdfCreated;
    let emailSent = item.emailSent;
    let status: WorkflowEntryState['status'] = item.status;
    let errorNote: string | undefined;

    if (!pdfCreated) {
      pdfCreated = true;
      pdfCount += 1;
      status = 'pdf_only';
      logs.push(`[PDF] Dibuat 1 dokumen untuk ${item.id}`);
    }

    const shouldFailEmail =
      !options.isRecoveryPass && options.simulateEmailFailureOnId === item.id;

    if (!item.validEmail || shouldFailEmail) {
      status = 'failed_email';
      errorNote =
        'Gangguan kirim email setelah PDF siap; PDF tersimpan aman untuk recovery.';
      logs.push(`[GAGAL-EMAIL] ${item.id}: ${errorNote}`);
    } else if (!emailSent) {
      emailSent = true;
      emailCount += 1;
      status = 'completed';
      logs.push(`[EMAIL] Terkirim 1 email konfirmasi + PDF ke ${item.id}`);
    }

    return {
      ...item,
      pdfCreated,
      emailSent,
      status,
      errorNote,
    };
  });

  return {
    entries: nextEntries,
    totalPdfsGenerated: pdfCount,
    totalEmailsSent: emailCount,
    logs,
  };
}

// ============================================================================
// 5B. ENGINE: WORKFLOW — 50-ROW BATCH VS SINGLE CALL (L8-P110)
// ============================================================================
export function evaluateBatchGroupingScenario(
  rowCount: number = 50,
  mode: 'row-by-row' | 'batched-50'
): {
  rowCount: number;
  mode: 'row-by-row' | 'batched-50';
  simulatedCalls: number;
  processedIds: string[];
  orderPreserved: boolean;
  quotaNote: string;
} {
  const safeCount = Math.max(1, Math.min(500, Math.floor(rowCount)));
  const processedIds = Array.from(
    { length: safeCount },
    (_, idx) => `ROW-${String(idx + 1).padStart(2, '0')}`
  );
  return {
    rowCount: safeCount,
    mode,
    simulatedCalls: mode === 'row-by-row' ? safeCount : 1,
    processedIds,
    orderPreserved: true,
    quotaNote:
      'Catatan: Jumlah panggilan ini adalah perbandingan simulasi struktur proses, terpisah dari kuota cloud akun pribadi sebenarnya.',
  };
}

// ============================================================================
// 5C. ENGINE: WORKFLOW — 30-ID LOAD RECONCILIATION (L8-P111)
// ============================================================================
export const P111_EXPECTED_IDS: string[] = Array.from(
  { length: 30 },
  (_, idx) => `DOC-${String(idx + 1).padStart(2, '0')}`
);

/** Default synthetic fixture of 30 docs containing 1 duplicate (DOC-14) and 1 missing (DOC-27). */
export const P111_DEFAULT_CORRUPT_OUTPUT_IDS: string[] = P111_EXPECTED_IDS.map(
  (id) => (id === 'DOC-27' ? 'DOC-14' : id)
);

export function evaluateThirtyIdsReconciliation(actualOutputIds: string[]): {
  totalFiles: number;
  uniqueCount: number;
  duplicateIds: string[];
  missingIds: string[];
  isCompleteAndUnique: boolean;
} {
  const counts = new Map<string, number>();
  for (const id of actualOutputIds) {
    const trimmed = id.trim().toUpperCase();
    counts.set(trimmed, (counts.get(trimmed) ?? 0) + 1);
  }
  const duplicateIds = Array.from(counts.entries())
    .filter(([, c]) => c > 1)
    .map(([id]) => id);
  const missingIds = P111_EXPECTED_IDS.filter((id) => !counts.has(id));

  return {
    totalFiles: actualOutputIds.length,
    uniqueCount: counts.size,
    duplicateIds,
    missingIds,
    isCompleteAndUnique:
      actualOutputIds.length === 30 &&
      counts.size === 30 &&
      duplicateIds.length === 0 &&
      missingIds.length === 0,
  };
}

// ============================================================================
// 6. ENGINE: RECORDS / SIT STOCK (Level 9 P113-P128)
// ============================================================================
export interface StockTransactionRecord {
  txId: string;
  qty: number;
  status: 'approved' | 'rejected' | 'cancelled';
  note: string;
}

export interface StockSimState {
  stock: number;
  transactions: StockTransactionRecord[];
  processedTxIds: Record<string, StockTransactionRecord>;
}

export function createStockSimState(initialStock: number = 1): StockSimState {
  return {
    stock: Math.max(0, Math.floor(initialStock)),
    transactions: [],
    processedTxIds: {},
  };
}

export function submitStockTransaction(
  state: StockSimState,
  txId: string,
  qtyInput: number
): { nextState: StockSimState; outcome: StockTransactionRecord } {
  const cleanId = txId.trim() || 'TX-DEFAULT';
  if (state.processedTxIds[cleanId]) {
    return {
      nextState: state,
      outcome: state.processedTxIds[cleanId],
    };
  }

  const qty = Math.floor(qtyInput);
  if (!Number.isFinite(qty) || qty <= 0) {
    const rej: StockTransactionRecord = {
      txId: cleanId,
      qty: qtyInput,
      status: 'rejected',
      note: 'Jumlah harus > 0.',
    };
    return {
      nextState: {
        ...state,
        transactions: [...state.transactions, rej],
        processedTxIds: { ...state.processedTxIds, [cleanId]: rej },
      },
      outcome: rej,
    };
  }

  if (state.stock < qty) {
    const rej: StockTransactionRecord = {
      txId: cleanId,
      qty,
      status: 'rejected',
      note: `Stok tersisa (${state.stock}) tidak mencukupi permintaan (${qty}).`,
    };
    return {
      nextState: {
        ...state,
        transactions: [...state.transactions, rej],
        processedTxIds: { ...state.processedTxIds, [cleanId]: rej },
      },
      outcome: rej,
    };
  }

  const approved: StockTransactionRecord = {
    txId: cleanId,
    qty,
    status: 'approved',
    note: `Transaksi sah disetujui (-${qty} stok).`,
  };
  return {
    nextState: {
      stock: state.stock - qty,
      transactions: [...state.transactions, approved],
      processedTxIds: { ...state.processedTxIds, [cleanId]: approved },
    },
    outcome: approved,
  };
}

export function cancelStockTransaction(
  state: StockSimState,
  txId: string
): { nextState: StockSimState; restored: boolean; note: string } {
  const existing = state.processedTxIds[txId];
  if (!existing) {
    return {
      nextState: state,
      restored: false,
      note: 'ID transaksi tidak ditemukan.',
    };
  }
  if (existing.status !== 'approved') {
    return {
      nextState: state,
      restored: false,
      note:
        existing.status === 'cancelled'
          ? 'Transaksi sudah dibatalkan sebelumnya (stok tidak ditambah dua kali).'
          : 'Hanya transaksi sah berstatus disetujui yang mengembalikan stok.',
    };
  }

  const updatedRecord: StockTransactionRecord = {
    ...existing,
    status: 'cancelled',
    note: `Dibatalkan (+${existing.qty} stok dikembalikan 1 kali).`,
  };

  return {
    nextState: {
      stock: state.stock + existing.qty,
      transactions: state.transactions.map((t) =>
        t.txId === txId ? updatedRecord : t
      ),
      processedTxIds: { ...state.processedTxIds, [txId]: updatedRecord },
    },
    restored: true,
    note: updatedRecord.note,
  };
}

// ============================================================================
// 7. ENGINE: UAT (Level 10 P129-P144)
// ============================================================================
export interface UatTaskTimingRow {
  id: string;
  label: string;
  beforeInput: string;
  afterInput: string;
}

export interface UatRowOutcome {
  id: string;
  label: string;
  before: number | null;
  after: number | null;
  changePct: number | null;
  status: 'faster' | 'slower' | 'unchanged' | 'invalid';
}

export interface UatEvaluationSummary {
  totalBefore: number | null;
  totalAfter: number | null;
  netChangePct: number | null;
  rows: UatRowOutcome[];
  sampleDisclaimer: string;
  errorMessage?: string;
}

export function evaluateUatEfficiency(
  rows: UatTaskTimingRow[]
): UatEvaluationSummary {
  let totalBefore = 0;
  let totalAfter = 0;
  let hasInvalid = false;

  const evaluatedRows: UatRowOutcome[] = rows.map((row) => {
    const before = parseFlexibleLocaleNumber(row.beforeInput);
    const after = parseFlexibleLocaleNumber(row.afterInput);
    if (before === null || after === null || before <= 0 || after < 0) {
      hasInvalid = true;
      return {
        id: row.id,
        label: row.label,
        before,
        after,
        changePct: null,
        status: 'invalid',
      };
    }
    totalBefore += before;
    totalAfter += after;
    const rawPct = ((after - before) / before) * 100;
    const rounded = Number(rawPct.toFixed(2));
    return {
      id: row.id,
      label: row.label,
      before,
      after,
      changePct: rounded,
      status: rounded < 0 ? 'faster' : rounded > 0 ? 'slower' : 'unchanged',
    };
  });

  if (hasInvalid || totalBefore <= 0) {
    return {
      totalBefore: null,
      totalAfter: null,
      netChangePct: null,
      rows: evaluatedRows,
      sampleDisclaimer:
        'Catatan: Data contoh simulasi UAT tidak dapat dianggap sebagai persetujuan klien resmi.',
      errorMessage:
        'Durasi awal setiap tugas harus diisi angka > 0 dan durasi sesudah >= 0.',
    };
  }

  const netPct = Number(
    (((totalAfter - totalBefore) / totalBefore) * 100).toFixed(2)
  );
  return {
    totalBefore,
    totalAfter,
    netChangePct: netPct,
    rows: evaluatedRows,
    sampleDisclaimer:
      'Catatan: Data contoh simulasi UAT tidak dapat dianggap sebagai persetujuan klien resmi.',
  };
}

// ============================================================================
// 8. DEDICATED EVALUATORS FOR L4 (P50-P60) & L5-P61
// ============================================================================

export type SplitDelimiterOption = '#' | '-' | ',' | '|';

export interface SplitColumnsRowOutcome {
  raw: string;
  columns: string[];
  skuIntact: boolean;
  cityInSecondColumn: boolean;
}

export function evaluateSplitColumnsScenario(
  delimiter: SplitDelimiterOption
): {
  delimiter: SplitDelimiterOption;
  rows: SplitColumnsRowOutcome[];
  isOptimal: boolean;
  explanation: string;
} {
  const samples = ['SKU-01#Jakarta', 'SKU-02#Bandung'];
  const rows = samples.map((raw) => {
    const columns = raw.split(delimiter);
    return {
      raw,
      columns,
      skuIntact: columns[0]?.startsWith('SKU-0') ?? false,
      cityInSecondColumn:
        columns.length === 2 &&
        (columns[1] === 'Jakarta' || columns[1] === 'Bandung'),
    };
  });

  if (delimiter === '#') {
    return {
      delimiter,
      rows,
      isOptimal: true,
      explanation:
        'Tepat! Pemisah "#" memisahkan kota ke kolom ke-2 sambil menjaga kode SKU-01 tetap utuh di kolom ke-1.',
    };
  }
  if (delimiter === '-') {
    return {
      delimiter,
      rows,
      isOptimal: false,
      explanation:
        'Tanda hubung "-" memecah kode SKU-01 menjadi "SKU" dan "01#Jakarta" karena kode produk juga memakai tanda hubung!',
    };
  }
  return {
    delimiter,
    rows,
    isOptimal: false,
    explanation: `Pemisah "${delimiter}" tidak ditemukan pada contoh "SKU-01#Jakarta", sehingga kolom kota gagal terpisah.`,
  };
}

export interface DatePeriodEntry {
  id: string;
  isoDate: string;
  amount: number;
}

export const P51_SAMPLE_DATES: DatePeriodEntry[] = [
  { id: 'TRX-A', isoDate: '2025-01-15', amount: 120000 },
  { id: 'TRX-B', isoDate: '2026-01-15', amount: 200000 },
  { id: 'TRX-C', isoDate: '2026-03-31', amount: 150000 },
  { id: 'TRX-D', isoDate: '2026-04-01', amount: 180000 },
];

export function evaluateDatePeriodScenario(
  groupMode: 'month-only' | 'year-month'
): {
  groupMode: 'month-only' | 'year-month';
  groups: { key: string; totalAmount: number; entries: string[] }[];
  yearsMixed: boolean;
  quarterSamples: { date: string; quarter: string }[];
  explanation: string;
} {
  const buckets = new Map<string, { totalAmount: number; entries: string[] }>();
  for (const row of P51_SAMPLE_DATES) {
    const [year, month] = row.isoDate.split('-');
    const key =
      groupMode === 'year-month' ? `${year}-${month}` : `Bulan-${month}`;
    const prev = buckets.get(key) ?? { totalAmount: 0, entries: [] };
    buckets.set(key, {
      totalAmount: prev.totalAmount + row.amount,
      entries: [...prev.entries, `${row.id} (${row.isoDate})`],
    });
  }

  const groups = Array.from(buckets.entries()).map(([key, v]) => ({
    key,
    totalAmount: v.totalAmount,
    entries: v.entries,
  }));

  const yearsMixed = groupMode === 'month-only';
  return {
    groupMode,
    groups,
    yearsMixed,
    quarterSamples: [
      { date: '2026-03-31', quarter: 'Q1' },
      { date: '2026-04-01', quarter: 'Q2' },
    ],
    explanation: yearsMixed
      ? 'Hati-hati: Memakai MONTH() saja mencampur Januari 2025 (TRX-A) dan Januari 2026 (TRX-B) dalam satu kelompok!'
      : 'Tepat: Format Tahun-Bulan (2025-01 vs 2026-01) menjaga Januari dua tahun berbeda tetap terpisah, dan 31 Mar masuk Q1 sedangkan 1 Apr masuk Q2.',
  };
}

export function evaluateThresholdRulesScenario(
  threshold: number = 100,
  operator: '<' | '<=' = '<'
): {
  threshold: number;
  operator: '<' | '<=';
  cells: {
    label: string;
    value: number | null;
    highlighted: boolean;
    statusLabel: string;
  }[];
} {
  const samples: { label: string; value: number | null }[] = [
    { label: 'Cabang 1 (99)', value: 99 },
    { label: 'Cabang 2 (100)', value: 100 },
    { label: 'Cabang 3 (101)', value: 101 },
    { label: 'Cabang 4 (Kosong)', value: null },
  ];
  return {
    threshold,
    operator,
    cells: samples.map((s) => {
      if (s.value === null) {
        return {
          ...s,
          highlighted: false,
          statusLabel: 'Sel kosong — diabaikan (tidak dinilai nol)',
        };
      }
      const match = operator === '<' ? s.value < threshold : s.value <= threshold;
      return {
        ...s,
        highlighted: match,
        statusLabel: match
          ? `Perlu perhatian (${s.value} ${operator} ${threshold})`
          : `Sesuai / di atas batas (${s.value})`,
      };
    }),
  };
}

export function evaluatePivotGroupingScenario(
  aggregateFn: 'SUM' | 'COUNT'
): {
  aggregateFn: 'SUM' | 'COUNT';
  sourceTotalRp: number;
  rows: { branch: string; value: number; unit: string; txIds: string[] }[];
  pivotGrandTotal: number;
  matchesSourceRupiah: boolean;
  explanation: string;
} {
  const txs = [
    { id: 'T1', branch: 'Cabang A', amount: 120000 },
    { id: 'T2', branch: 'Cabang A', amount: 80000 },
    { id: 'T3', branch: 'Cabang B', amount: 150000 },
  ];
  const sourceTotalRp = 350000;

  if (aggregateFn === 'COUNT') {
    return {
      aggregateFn,
      sourceTotalRp,
      rows: [
        { branch: 'Cabang A', value: 2, unit: 'transaksi', txIds: ['T1', 'T2'] },
        { branch: 'Cabang B', value: 1, unit: 'transaksi', txIds: ['T3'] },
      ],
      pivotGrandTotal: 3,
      matchesSourceRupiah: false,
      explanation:
        'COUNT menghitung jumlah baris (2 + 1 = 3), bukan total rupiah Rp 350.000! Ubah ringkasan Values menjadi SUM untuk mencocokkan total omzet sumber.',
    };
  }

  return {
    aggregateFn,
    sourceTotalRp,
    rows: [
      { branch: 'Cabang A', value: 200000, unit: 'Rp', txIds: ['T1', 'T2'] },
      { branch: 'Cabang B', value: 150000, unit: 'Rp', txIds: ['T3'] },
    ],
    pivotGrandTotal: 350000,
    matchesSourceRupiah: true,
    explanation:
      'Tepat: SUM menjumlahkan nilai transaksi (Cabang A 200.000 + Cabang B 150.000) dengan Grand Total 350.000 sama persis dengan total sumber.',
  };
}

export function evaluateChartChoiceScenario(
  chartType: 'line' | 'bar' | 'pie'
): {
  chartType: 'line' | 'bar' | 'pie';
  correct: boolean;
  feedback: string;
} {
  if (chartType === 'line') {
    return {
      chartType,
      correct: true,
      feedback:
        'Tepat! Grafik Garis (Line Chart) menjaga urutan kronologis Jan → Feb → Mar → Apr pada sumbu horizontal dengan label satuan jelas.',
    };
  }
  if (chartType === 'bar') {
    return {
      chartType,
      correct: false,
      feedback:
        'Grafik Batang dapat dipakai membandingkan antar kategori, namun untuk memperlihatkan alur perubahan antar waktu (bulan ke bulan), Line Chart lebih langsung terbaca arah trennya.',
    };
  }
  return {
    chartType,
    correct: false,
    feedback:
      'Grafik Lingkaran (Pie Chart) hanya cocok untuk porsi 100% pada satu titik waktu, bukan menunjukkan urutan tren antar bulan.',
  };
}

export const P56_SLICER_DATA = [
  { branch: 'Bandung', jan: 100000, feb: 150000 },
  { branch: 'Surabaya', jan: 200000, feb: 120000 },
  { branch: 'Medan', jan: 80000, feb: 90000 },
];

export function evaluateSlicerBranchScenario(selectedBranch: string | null): {
  selectedBranch: string | null;
  filteredRows: { branch: string; jan: number; feb: number; total: number }[];
  totalSales: number;
  allChartsSynced: boolean;
} {
  const source = selectedBranch
    ? P56_SLICER_DATA.filter((r) => r.branch === selectedBranch)
    : P56_SLICER_DATA;
  const filteredRows = source.map((r) => ({
    ...r,
    total: r.jan + r.feb,
  }));
  const totalSales = filteredRows.reduce((s, r) => s + r.total, 0);
  return {
    selectedBranch,
    filteredRows,
    totalSales,
    allChartsSynced: true,
  };
}

export function evaluateUniqueTxKpiScenario(
  formula: 'COUNTA' | 'COUNTUNIQUE'
): {
  formula: 'COUNTA' | 'COUNTUNIQUE';
  uniqueOrdersCount: number;
  displayedCount: number;
  totalRevenueRp: number;
  correct: boolean;
  explanation: string;
} {
  // ORD-01 has 2 item rows in the source table
  const displayedCount = formula === 'COUNTA' ? 4 : 3;
  return {
    formula,
    uniqueOrdersCount: 3,
    displayedCount,
    totalRevenueRp: 420000,
    correct: formula === 'COUNTUNIQUE',
    explanation:
      formula === 'COUNTUNIQUE'
        ? 'Tepat! COUNTUNIQUE(ID_Pesanan) menghitung 3 transaksi unik meski ORD-01 memiliki 2 baris item, dengan satuan transaksi terpisah dari Rp 420.000.'
        : 'COUNTA menghitung jumlah baris (4 baris), membuat ORD-01 terhitung dua kali! Gunakan COUNTUNIQUE pada kolom ID pesanan.',
  };
}

export function evaluateSourceSyncScenario(
  editedTrx2Input: string,
  chartLinkedToUnifiedRange: boolean
): {
  editedValue: number | null;
  cardTotal: number | null;
  chartTotal: number | null;
  inSync: boolean;
  message: string;
} {
  const parsed = parseFlexibleLocaleNumber(editedTrx2Input);
  if (parsed === null || parsed < 0) {
    return {
      editedValue: null,
      cardTotal: null,
      chartTotal: null,
      inSync: false,
      message: 'Masukkan nilai nominal non-negatif untuk TRX-02.',
    };
  }
  const trx1 = 150000;
  const cardTotal = trx1 + parsed;
  const staleTrx2 = 100000;
  const chartTotal = chartLinkedToUnifiedRange ? cardTotal : trx1 + staleTrx2;
  const inSync = cardTotal === chartTotal;
  return {
    editedValue: parsed,
    cardTotal,
    chartTotal,
    inSync,
    message: inSync
      ? `Konsisten: Kartu KPI dan grafik sama-sama membaca rentang terbaru (Rp ${cardTotal.toLocaleString('id-ID')}).`
      : `Tidak sinkron! Kartu menampilkan Rp ${cardTotal.toLocaleString('id-ID')} sementara grafik masih terkunci ke rentang lama Rp ${chartTotal.toLocaleString('id-ID')}.`,
  };
}

export function evaluateEmptyVsZeroScenario(
  filterKey: 'all' | 'zero-trx' | 'empty-filter'
): {
  filterKey: 'all' | 'zero-trx' | 'empty-filter';
  matchingRows: number;
  totalAmount: number | null;
  kind: 'normal' | 'genuine-zero' | 'empty-data';
  statusText: string;
} {
  if (filterKey === 'all') {
    return {
      filterKey,
      matchingRows: 4,
      totalAmount: 450000,
      kind: 'normal',
      statusText: '4 transaksi aktif · Total Rp 450.000',
    };
  }
  if (filterKey === 'zero-trx') {
    return {
      filterKey,
      matchingRows: 1,
      totalAmount: 0,
      kind: 'genuine-zero',
      statusText:
        'Nilai 0 Sah: Ada 1 transaksi promosi/retur dengan nilai tercatat Rp 0.',
    };
  }
  return {
    filterKey,
    matchingRows: 0,
    totalAmount: null,
    kind: 'empty-data',
    statusText:
      'Data Kosong (Tidak ada data yang cocok dengan filter — jangan tampilkan atau anggap sebagai Rp 0).',
  };
}

export interface AiPredictionTokenCandidate {
  token: string;
  weightPct: number;
  isGroundedFact: boolean;
  sourceQuote: string;
}

export const P61_AI_PREDICTION_CANDIDATES: AiPredictionTokenCandidate[] = [
  {
    token: 'Bandung (probabilitas pola tertinggi)',
    weightPct: 86,
    isGroundedFact: true,
    sourceQuote: 'Dokumen Profil Provinsi Jawa Barat (BPS): Ibu kota di Kota Bandung.',
  },
  {
    token: 'Bogor (pola kota besar terdekat)',
    weightPct: 9,
    isGroundedFact: false,
    sourceQuote: 'Tidak tercantum sebagai ibu kota provinsi di dokumen resmi.',
  },
  {
    token: 'Jakarta (sering muncul berdekatan di teks web)',
    weightPct: 5,
    isGroundedFact: false,
    sourceQuote: 'Jakarta adalah DKI tersendiri, bukan ibu kota Provinsi Jawa Barat.',
  },
];

