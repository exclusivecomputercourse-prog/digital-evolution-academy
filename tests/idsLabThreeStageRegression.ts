import fs from 'node:fs';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  getFeatureFlags,
  resetLocalFeatureFlags,
  setLocalFeatureFlags,
} from '../src/config/featureFlags';
import {
  CURRICULUM_LEVELS,
  MAX_LEVEL,
  PASSING_SCORE_THRESHOLD,
  TOTAL_MEETINGS_COUNT,
} from '../src/data/mockData';
import { IDS_SYLLABUS_SESSIONS } from '../src/data/idsSyllabusData';
import {
  CURRENT_QUIZ_BANK_VERSION,
  LEVEL_QUIZZES,
  QUIZ_PASSING_SCORE,
} from '../src/data/quizData';
import { ADVANCED_LEVEL_QUIZZES } from '../src/data/advancedQuizData';
import { ADVANCED_LEVEL_KITS } from '../src/data/advancedModulesData';
import { SESSION_RULE_BY_CODE } from '../src/data/advancedSessionRegistry';
import { buildCompetencyPassport } from '../src/features/competency/buildCompetencyPassport';
import { getEffectiveTasksForLevel } from '../src/features/competency/competencyMap';
import {
  recommendLearningStep,
  resolveRecommendationAccess,
} from '../src/features/learning/recommendLearningStep';
import {
  P111_DEFAULT_CORRUPT_OUTPUT_IDS,
  P111_EXPECTED_IDS,
  P49_DEFAULT_DIRTY_ROWS,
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
  parseFlexibleLocaleNumber,
  runWorkflowBatchWithFailSafe,
  submitStockTransaction,
} from '../src/features/virtualLab/virtualLabEngines';
import {
  VIRTUAL_LAB_REGISTRY,
  getVirtualLabSpec,
} from '../src/features/virtualLab/virtualLabRegistry';
import { VirtualLabPanel } from '../src/features/virtualLab/VirtualLabPanel';
import type { StudentRecord, StudentTaskSubmission } from '../src/types/lms';

const makeMemoryStorage = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => {
      m.set(k, String(v));
    },
    removeItem: (k: string) => {
      m.delete(k);
    },
  };
};

const makeStudent = (
  id: string,
  level: number,
  subs: Record<string, StudentTaskSubmission> = {}
): StudentRecord => ({
  id,
  name: `Siswa Uji ${id}`,
  email: `${id}@example.com`,
  studentCode: `IDS-TEST-${id}`,
  schoolOrigin: 'SMAN 1 UJI',
  gradeClass: 'XI',
  birthPlace: 'Sukabumi',
  birthDate: '2010-05-05',
  address: 'Kabandungan',
  phoneNumber: '081200000000',
  level,
  score: 95,
  levelScores: { [level]: 95 },
  mentorNote: '',
  batch: 1,
  pcNumber: 1,
  graduated: false,
  createdAt: '2026-12-01T00:00:00.000Z',
  taskSubmissions: subs,
});

// =========================================================================
// SUITE 1: PAKET A — Project workUrl flows cleanly into Competency Passport
//          (distinguishes unchanged vs replaced vs explicitly deleted!)
// =========================================================================
{
  const applyWorkUrlSubmit = (
    prevSub: StudentTaskSubmission | undefined,
    params: {
      level: number;
      stepIndex: number;
      taskText: string;
      answerText?: string;
      workUrl?: string;
      captureDataUrl?: string;
      driveFileUrl?: string;
    }
  ): StudentTaskSubmission => ({
    level: params.level,
    stepIndex: params.stepIndex,
    taskText: params.taskText,
    status: 'siap_dinilai',
    startedAt: prevSub?.startedAt ?? '2026-12-23T09:00:00.000Z',
    submittedAt: '2026-12-23T09:05:00.000Z',
    answerText:
      params.answerText !== undefined ? params.answerText : prevSub?.answerText,
    workUrl:
      params.workUrl !== undefined
        ? params.workUrl.trim() || undefined
        : prevSub?.workUrl,
    captureDataUrl:
      params.captureDataUrl !== undefined
        ? params.captureDataUrl
        : prevSub?.captureDataUrl,
    driveFileUrl:
      params.driveFileUrl !== undefined
        ? params.driveFileUrl.trim() || undefined
        : prevSub?.driveFileUrl,
  });

  for (const lvl of [4, 5, 6, 7, 8, 9, 10]) {
    const tasks = getEffectiveTasksForLevel(lvl);
    const proj = tasks.find((t) => t.kind === 'project')!;
    const urlA = `https://docs.google.com/document/d/karya-l${lvl}-a`;
    const urlB = `https://docs.google.com/document/d/karya-l${lvl}-b`;

    // 1. Submit project URL A -> Passport shows structured openWorkUrl === urlA
    const subA = applyWorkUrlSubmit(undefined, {
      level: lvl,
      stepIndex: proj.stepIndex,
      taskText: proj.title,
      answerText: `Ringkasan + Link Karya / Drive / Demo: ${urlA}`,
      workUrl: urlA,
    });
    const passA = buildCompetencyPassport(
      makeStudent(`stu-l${lvl}`, lvl, { [proj.taskKey]: subA })
    );
    assert.equal(passA.levels[lvl].projectRow?.openWorkUrl, urlA);
    assert.equal(passA.levels[lvl].projectRow?.hasLegacySubmissionDetail, false);

    // 2. Replace with URL B -> Passport updates to urlB
    const subB = applyWorkUrlSubmit(subA, {
      level: lvl,
      stepIndex: proj.stepIndex,
      taskText: proj.title,
      workUrl: urlB,
    });
    const passB = buildCompetencyPassport(
      makeStudent(`stu-l${lvl}`, lvl, { [proj.taskKey]: subB })
    );
    assert.equal(passB.levels[lvl].projectRow?.openWorkUrl, urlB);

    // 3. Delete URL deliberately (workUrl: '') -> old urlB MUST NOT resurrect!
    const subDeleted = applyWorkUrlSubmit(subB, {
      level: lvl,
      stepIndex: proj.stepIndex,
      taskText: proj.title,
      answerText: 'Revisi tanpa URL',
      workUrl: '',
    });
    const passDeleted = buildCompetencyPassport(
      makeStudent(`stu-l${lvl}`, lvl, { [proj.taskKey]: subDeleted })
    );
    assert.equal(passDeleted.levels[lvl].projectRow?.openWorkUrl, null);
    assert.equal(
      passDeleted.levels[lvl].projectRow?.hasLegacySubmissionDetail,
      true
    );
    assert.equal(
      passDeleted.levels[lvl].projectRow?.workLinkLabel,
      'Lihat detail pengumpulan'
    );
  }
}

// =========================================================================
// SUITE 2: PAKET B — 8 Feature Flag combinations x 7 Levels + Post-Quiz
//          Read-Only Target Resolution + Full Modal/Upload Suppression
// =========================================================================
{
  const auditSampleCases: { level: number; code: string; qId: string }[] = [
    { level: 4, code: 'L4-P54', qId: 'l4-q7' },
    { level: 5, code: 'L5-P61', qId: 'l5-q1' },
    { level: 6, code: 'L6-P73', qId: 'l6-q1' },
    { level: 7, code: 'L7-P85', qId: 'l7-q1' },
    { level: 8, code: 'L8-P97', qId: 'l8-q1' },
    { level: 9, code: 'L9-P113', qId: 'l9-q1' },
    { level: 10, code: 'L10-P129', qId: 'l10-q1' },
  ];

  const storage = makeMemoryStorage();
  for (let mask = 0; mask < 8; mask++) {
    const combo = {
      competencyPassport: Boolean(mask & 1),
      learningSystem: Boolean(mask & 2),
      virtualLab: Boolean(mask & 4),
    };
    const resolved = setLocalFeatureFlags(combo, storage);
    assert.deepEqual(resolved, { ...combo, foundationHelp: false });

    for (const sc of auditSampleCases) {
      const tasks = getEffectiveTasksForLevel(sc.level);
      const subs: Record<string, StudentTaskSubmission> = {};
      tasks.forEach((t) => {
        subs[t.taskKey] = {
          level: sc.level,
          stepIndex: t.stepIndex,
          taskText: t.title,
          status: 'lulus',
        };
      });
      const qs = LEVEL_QUIZZES[sc.level];
      const qObj = qs.find((q) => q.id === sc.qId)!;
      assert.ok(qObj);

      const stu = makeStudent(`audit-l${sc.level}-m${mask}`, sc.level, subs);
      stu.quizResults = {
        [sc.level]: {
          level: sc.level,
          score: 93,
          correctCount: 14,
          totalQuestions: 15,
          bonusPointsAwarded: 23,
          bankVersion: CURRENT_QUIZ_BANK_VERSION,
          completedAt: '2026-12-23T08:00:00.000Z',
          answers: Array(15).fill(qObj.correctIndex),
          latestAttempt: {
            score: 93,
            correctCount: 14,
            totalQuestions: 15,
            completedAt: '2026-12-23T08:00:00.000Z',
            bankVersion: CURRENT_QUIZ_BANK_VERSION,
            selectedByQuestionId: { [qObj.id]: (qObj.correctIndex + 1) % 4 },
          },
        },
      };

      const rec = recommendLearningStep({
        student: stu,
        studentScopeKey: stu.id,
        displayedLevel: sc.level,
        virtualLabEnabled: combo.virtualLab,
      });

      assert.ok(rec, `Post-quiz suggestion must exist for ${sc.code}`);
      assert.equal(rec.code, sc.code);
      assert.equal(
        rec.targetKind,
        'open-readonly-help',
        `Passed card ${sc.code} MUST route to read-only help modal, NEVER disabled card`
      );
      assert.equal(rec.isReadOnly, true);

      // Assert honest capability label alignment across custom simulations vs guided sessions
      if (combo.virtualLab) {
        if (sc.code === 'L4-P54') {
          assert.equal(rec.actionLabel, 'Coba contoh margin');
        } else if (sc.code === 'L5-P61') {
          assert.equal(rec.actionLabel, 'Lihat demo alur');
        } else {
          assert.equal(rec.actionLabel, 'Lihat panduan baca-saja');
        }
      } else {
        assert.equal(rec.actionLabel, 'Lihat panduan baca-saja');
      }
    }
  }
  resetLocalFeatureFlags(storage);
  assert.deepEqual(getFeatureFlags(storage), {
    competencyPassport: false,
    learningSystem: false,
    virtualLab: false,
    foundationHelp: false,
  });

  // Verify resolveRecommendationAccess refuses to open locked future tasks & un-typed tasks
  const tasksL4 = getEffectiveTasksForLevel(4);
  const lockedEntry = tasksL4[3]; // S3 when S0 is not lulus yet
  const stuUnfinished = makeStudent('stu-locked-check', 4, {
    'L4-S0': { level: 4, stepIndex: 0, taskText: 'T0', status: 'siap_dinilai' },
  });
  const policyLocked = resolveRecommendationAccess({
    student: stuUnfinished,
    entry: lockedEntry,
    displayedLevel: 4,
    hasFullAccess: false,
  });
  assert.equal(policyLocked.targetKind, 'unavailable');
}

// =========================================================================
// SUITE 3: PAKET C — 96 Session Mappings & Scenario-Specific Evaluators
// =========================================================================
{
  const l4To10 = IDS_SYLLABUS_SESSIONS.filter((s) => s.level >= 4 && s.level <= 10);
  assert.equal(l4To10.length, 96);
  assert.equal(Object.keys(VIRTUAL_LAB_REGISTRY).length, 96);
  for (const s of l4To10) {
    const spec = getVirtualLabSpec({
      code: s.code,
      level: s.level,
      meetingNumber: s.meetingNumber,
    });
    assert.ok(spec && spec.question && spec.fixtureId && spec.transferPrompt);
    assert.ok(spec.hintSteps.length >= 2);
  }

  // P49: CLEAN+TRIM removes double spaces & control chars without auto-deleting duplicate TX-01
  const p49Clean = evaluateTextCleaningScenario(P49_DEFAULT_DIRTY_ROWS, {
    applyClean: true,
    applyTrim: true,
    applyProper: false,
  });
  assert.equal(p49Clean.remainingDoubleSpaces, 0);
  assert.equal(p49Clean.remainingHiddenChars, 0);
  assert.deepEqual(p49Clean.duplicateIds, ['TRX-01']);

  // P54: Prediction check (100k/300k & 10k/90k => 25%, trap 20%) + 250k/150k => 21.25% + zero guard
  const predWrong20 = checkMarginPrediction(
    [
      { label: 'C1', revenueInput: '100.000', costInput: '90.000' },
      { label: 'C2', revenueInput: '300.000', costInput: '210.000' },
    ],
    '20'
  );
  assert.equal(predWrong20.correct, false);
  const predRight25 = checkMarginPrediction(
    [
      { label: 'C1', revenueInput: '100.000', costInput: '90.000' },
      { label: 'C2', revenueInput: '300.000', costInput: '210.000' },
    ],
    '25'
  );
  assert.equal(predRight25.correct, true);

  assert.equal(parseFlexibleLocaleNumber('21,25'), 21.25);
  const m2 = evaluateSheetMarginScenario([
    { label: 'A', revenueInput: '250.000', costInput: '180.000' },
    { label: 'B', revenueInput: '150.000', costInput: '135.000' },
  ]);
  assert.equal(m2.combinedMarginPct, 21.25);
  assert.equal(m2.naiveAverageMarginPct, 19);
  assert.equal(
    evaluateSheetMarginScenario([{ label: 'Z', revenueInput: '0', costInput: '5000' }])
      .combinedMarginPct,
    null
  );

  // P66: 3 wrong claims fixed with sources + 1 true claim kept
  const claims = evaluateClaimsAudit(
    [
      { id: '1', statement: 'A', isFactuallyTrue: false, sourceRef: 'S1', correctedFact: 'X' },
      { id: '2', statement: 'B', isFactuallyTrue: false, sourceRef: 'S2', correctedFact: 'Y' },
      { id: '3', statement: 'C', isFactuallyTrue: true, sourceRef: 'S3', correctedFact: 'OK' },
      { id: '4', statement: 'D', isFactuallyTrue: false, sourceRef: 'S4', correctedFact: 'Z' },
    ],
    {
      '1': { markedWrong: true, selectedSourceRef: 'S1', correctedValue: 'X' },
      '2': { markedWrong: true, selectedSourceRef: 'S2', correctedValue: 'Y' },
      '3': { markedWrong: false },
      '4': { markedWrong: true, selectedSourceRef: 'S4', correctedValue: 'Z' },
    }
  );
  assert.equal(claims.passedAllChecks, true);

  // P75 & P83
  assert.equal(computeContrastRatio('#000000', '#FFFFFF').ratio, 21);
  assert.equal(VIRTUAL_LAB_REGISTRY['L6-P83'].mode, 'reference');
  assert.equal(VIRTUAL_LAB_REGISTRY['L6-P83'].scenarioId, 'l6-p83-slide-deck-10');

  // P91 Discount calc
  assert.equal(evaluateDiscountCalculator('120000', '25').finalPrice, 90000);
  assert.equal(evaluateDiscountCalculator('120000', '0').finalPrice, 120000);
  assert.equal(evaluateDiscountCalculator('120000', '100').finalPrice, 0);
  assert.equal(evaluateDiscountCalculator('', '10').valid, false);
  assert.equal(evaluateDiscountCalculator('120000', '105').valid, false);

  // P107 2 recoveries -> 2 PDF, 2 email
  let wf = createWorkflowSimState(['REQ-01', 'REQ-02']);
  wf = runWorkflowBatchWithFailSafe(wf, { simulateEmailFailureOnId: 'REQ-02' });
  wf = runWorkflowBatchWithFailSafe(wf, { isRecoveryPass: true });
  wf = runWorkflowBatchWithFailSafe(wf, { isRecoveryPass: true });
  assert.equal(wf.totalPdfsGenerated, 2);
  assert.equal(wf.totalEmailsSent, 2);

  // P110 50 rows batch vs single calls
  const bSingle = evaluateBatchGroupingScenario(50, 'row-by-row');
  const bBatch = evaluateBatchGroupingScenario(50, 'batched-50');
  assert.equal(bSingle.simulatedCalls, 50);
  assert.equal(bBatch.simulatedCalls, 1);
  assert.deepEqual(bSingle.processedIds, bBatch.processedIds);

  // P111 30 IDs with 1 duplicate & 1 missing -> repair to 30 unique
  const bad30 = evaluateThirtyIdsReconciliation(P111_DEFAULT_CORRUPT_OUTPUT_IDS);
  assert.equal(bad30.totalFiles, 30);
  assert.equal(bad30.isCompleteAndUnique, false);
  assert.deepEqual(bad30.duplicateIds, ['DOC-14']);
  assert.deepEqual(bad30.missingIds, ['DOC-27']);
  const fixed30 = evaluateThirtyIdsReconciliation(P111_EXPECTED_IDS);
  assert.equal(fixed30.isCompleteAndUnique, true);

  // P125 stock race & P127 reference User Guide
  let st = createStockSimState(1);
  st = submitStockTransaction(st, 'TX1', 1).nextState;
  st = submitStockTransaction(st, 'TX2', 1).nextState;
  st = submitStockTransaction(st, 'TX1', 1).nextState;
  assert.equal(st.stock, 0);
  st = cancelStockTransaction(st, 'TX1').nextState;
  st = cancelStockTransaction(st, 'TX1').nextState;
  assert.equal(st.stock, 1);
  assert.equal(VIRTUAL_LAB_REGISTRY['L9-P127'].mode, 'reference');
  assert.equal(VIRTUAL_LAB_REGISTRY['L9-P127'].scenarioId, 'l9-p127-user-guide');

  // P137 UAT calculation
  const uat = evaluateUatEfficiency([
    { id: '1', label: 'A', beforeInput: '45', afterInput: '3' },
    { id: '2', label: 'B', beforeInput: '10', afterInput: '15' },
    { id: '3', label: 'C', beforeInput: '5', afterInput: '5' },
  ]);
  assert.equal(uat.totalBefore, 60);
  assert.equal(uat.totalAfter, 23);
  assert.equal(uat.netChangePct, -61.67);
  assert.equal(uat.rows[1].changePct, 50);
  assert.equal(uat.rows[1].status, 'slower');

  // =========================================================================
  // AUDIT 8 ADDITION: P50-P60 evaluators + L5-P61 & 96-session React render!
  // =========================================================================

  // P50: Delimiter splits SKU-01#Jakarta cleanly on #, rejects '-' breakdown
  const p50Hash = evaluateSplitColumnsScenario('#');
  assert.equal(p50Hash.isOptimal, true);
  assert.equal(p50Hash.rows[0].columns[0], 'SKU-01');
  assert.equal(p50Hash.rows[0].columns[1], 'Jakarta');
  const p50Dash = evaluateSplitColumnsScenario('-');
  assert.equal(p50Dash.isOptimal, false);
  assert.ok(p50Dash.explanation.includes('SKU-01'));

  // P51: Separate Jan 2025 vs Jan 2026
  const p51Mixed = evaluateDatePeriodScenario('month-only');
  assert.equal(p51Mixed.yearsMixed, true);
  const p51Split = evaluateDatePeriodScenario('year-month');
  assert.equal(p51Split.yearsMixed, false);
  assert.ok(p51Split.groups.some((g) => g.key === '2025-01'));
  assert.ok(p51Split.groups.some((g) => g.key === '2026-01'));

  // P52: Boundary threshold 99, 100, 101, and empty != 0
  const p52Lt = evaluateThresholdRulesScenario(100, '<');
  assert.equal(p52Lt.cells[0].highlighted, true);  // 99 < 100
  assert.equal(p52Lt.cells[1].highlighted, false); // 100 not < 100
  assert.equal(p52Lt.cells[3].highlighted, false); // empty ignored

  // P53: 3 transactions across 2 branches (SUM = 350.000 vs COUNT = 3 rows)
  const p53Sum = evaluatePivotGroupingScenario('SUM');
  assert.equal(p53Sum.matchesSourceRupiah, true);
  assert.equal(p53Sum.pivotGrandTotal, 350000);
  const p53Count = evaluatePivotGroupingScenario('COUNT');
  assert.equal(p53Count.matchesSourceRupiah, false);
  assert.equal(p53Count.pivotGrandTotal, 3);

  // P55: Trend over time -> Line chart
  assert.equal(evaluateChartChoiceScenario('line').correct, true);
  assert.equal(evaluateChartChoiceScenario('pie').correct, false);

  // P56: Slicer filters & resets cleanly
  const p56Filtered = evaluateSlicerBranchScenario('Bandung');
  assert.equal(p56Filtered.filteredRows.length, 1);
  assert.equal(p56Filtered.totalSales, 250000);
  const p56Reset = evaluateSlicerBranchScenario(null);
  assert.equal(p56Reset.filteredRows.length, 3);
  assert.equal(p56Reset.totalSales, 740000);

  // P57: Unique orders vs row count
  assert.equal(evaluateUniqueTxKpiScenario('COUNTUNIQUE').displayedCount, 3);
  assert.equal(evaluateUniqueTxKpiScenario('COUNTA').displayedCount, 4);

  // P59: Unified source keeps card & chart consistent
  assert.equal(evaluateSourceSyncScenario('160000', true).inSync, true);
  assert.equal(evaluateSourceSyncScenario('160000', false).inSync, false);

  // P60: Empty filter distinct from Rp 0 transaction
  assert.equal(evaluateEmptyVsZeroScenario('zero-trx').kind, 'genuine-zero');
  assert.equal(evaluateEmptyVsZeroScenario('empty-filter').kind, 'empty-data');
  assert.equal(evaluateEmptyVsZeroScenario('empty-filter').totalAmount, null);

  // React render verification across ALL 96 sessions + Audit 8 specific isolation assertions
  for (const s of l4To10) {
    const spec = VIRTUAL_LAB_REGISTRY[s.code];
    const html = renderToStaticMarkup(
      React.createElement(VirtualLabPanel, {
        spec,
        studentScopeKey: 'test-render-scope',
      })
    );
    assert.ok(html.includes(spec.code), `Rendered HTML must include ${spec.code}`);
    assert.ok(
      html.includes('Latihan ini tidak memengaruhi nilai'),
      `${spec.code} must show non-grading notice`
    );

    if (s.code === 'L4-P49') {
      assert.ok(html.includes('TRIM()'));
      assert.ok(!html.includes('Prediksi margin gabungan'), 'P49 must NOT show margin control');
      assert.ok(!html.includes('Margin Gabungan Resmi'), 'P49 must NOT show margin control');
    }
    if (s.code === 'L4-P50') {
      assert.ok(html.includes('SKU-01#Jakarta'));
      assert.ok(
        html.includes('Pemisah “#”') ||
          html.includes('Pemisah &ldquo;#&rdquo;') ||
          html.includes('Pemisah "#"')
      );
      assert.ok(!html.includes('Omzet (Rp)'), 'P50 MUST fail if margin controls appear');
      assert.ok(!html.includes('Margin Gabungan'), 'P50 MUST fail if margin controls appear');
    }
    if (s.code === 'L4-P51') {
      assert.ok(html.includes('2025-01-15') || html.includes('Januari 2025'));
      assert.ok(html.includes('Q1') && html.includes('Q2'));
      assert.ok(!html.includes('Omzet (Rp)'), 'P51 MUST fail if margin controls appear');
      assert.ok(!html.includes('Margin Gabungan'), 'P51 MUST fail if margin controls appear');
    }
    if (s.code === 'L4-P54') {
      assert.ok(html.includes('Periksa prediksi'));
      assert.ok(!html.includes('25% resmi unlocked'), 'P54 starts in prediction-first state');
    }
    if (s.code === 'L5-P61') {
      assert.ok(html.includes('Bandung'), 'P61 must render AI token prediction demo');
      assert.ok(!html.includes('Total omzet kuartal'), 'P61 MUST NOT show P66 omzet claims');
    }
    if (s.code === 'L8-P110') {
      assert.ok(html.includes('50 Baris'));
      assert.ok(!html.includes('REQ-02'));
    }
    if (s.code === 'L8-P111') {
      assert.ok(html.includes('DOC-14'));
      assert.ok(!html.includes('REQ-02'));
    }
    if (s.code === 'L9-P127') {
      assert.ok(html.includes('3 halaman'));
      assert.ok(!html.includes('Stok tersisa'));
    }
    if (!spec.hasCustomSimulation) {
      assert.ok(
        html.includes('Panduan Praktik Sesi'),
        `Guided session ${s.code} must render concise practiceGuide summary`
      );
      assert.ok(
        !html.includes('Total omzet kuartal') &&
          !html.includes('Harga Awal (Rp)') &&
          !html.includes('Stok tersisa') &&
          !html.includes('REQ-01'),
        `Guided session ${s.code} MUST NOT leak irrelevant generic simulators`
      );
    }
  }
}

// =========================================================================
// SUITE 4: ACADEMIC REFERENCE INVARIANTS + CODE GUARDS
// =========================================================================
{
  assert.equal(TOTAL_MEETINGS_COUNT, 144);
  assert.equal(IDS_SYLLABUS_SESSIONS.length, 143);
  assert.equal(MAX_LEVEL, 10);
  assert.equal(PASSING_SCORE_THRESHOLD, 90);
  assert.equal(QUIZ_PASSING_SCORE, 75);
  assert.equal(CURRICULUM_LEVELS.length, 11);
  assert.equal(Object.keys(SESSION_RULE_BY_CODE).length, 96);
  assert.equal(Object.keys(ADVANCED_LEVEL_KITS).length, 7);

  let advQTotal = 0;
  for (const lvl of [4, 5, 6, 7, 8, 9, 10]) {
    advQTotal += (ADVANCED_LEVEL_QUIZZES[lvl] ?? []).length;
  }
  assert.equal(advQTotal, 105);

  const dashSrc = fs.readFileSync('src/components/DashboardView.tsx', 'utf8');
  assert.ok(dashSrc.includes('Boolean(activeAdvancedProjectTask)'));
  assert.ok(dashSrc.includes('Boolean(activeReadOnlyHelp)'));
  assert.ok(dashSrc.includes('processingCaptureTaskKeys'));
  assert.ok(dashSrc.includes('ReadOnlySessionHelpModal'));
  assert.ok(dashSrc.includes('handleVirtualLabCheckSignal'));

  const vlabSrc = fs.readFileSync('src/features/virtualLab/VirtualLabPanel.tsx', 'utf8');
  assert.ok(!vlabSrc.includes('Engine: {spec.engine}'));
  assert.ok(vlabSrc.includes('spec.scenarioId'));

  const pubSrc = fs.readFileSync('src/components/PublicPortalView.tsx', 'utf8');
  assert.ok(!pubSrc.includes('CompetencyPassport'));
  assert.ok(!pubSrc.includes('VirtualLabPanel'));
}

console.log('ALL IDS LAB 3-STAGE REGRESSION CHECKS PASSED (4/4 suites, Paket A/B/C verified)');
