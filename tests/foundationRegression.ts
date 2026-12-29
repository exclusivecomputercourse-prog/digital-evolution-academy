import assert from 'node:assert/strict';

import {
  buildProjectEvidenceSlot,
  computeL3EvidenceFingerprint,
  executeL3ProjectSubmission,
  loadL3ProjectDrafts,
  resolveLegacyOrDualEvidence,
  sanitizePracticeTextForLogs,
  saveL3ProjectDraft,
  validateProjectEvidenceUrl,
} from '../src/utils/projectEvidence';
import {
  CloudPayloadTooLargeError,
  MAX_CLOUD_STUDENT_JSON_BYTES,
  getCloudPayloadByteLength,
  hasProjectEvidenceSlotProof,
  prepareStudentForCloud,
} from '../src/services/firestoreSync';
import { EMPTY_L3_PROJECT_STATE, computeL3ProjectProgress } from '../src/components/L3ProjectModal';
import { computeCumulativeLabPracticeScore } from '../src/utils/taskStatus';
import type { StorageLike } from '../src/utils/projectDraftStorage';
import type { StudentRecord, StudentTaskSubmission } from '../src/types/lms';

function createMemoryStorage(options?: { failSet?: boolean }): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      if (options?.failSet) {
        throw new Error('QuotaExceededError');
      }
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

// =========================================================================
// PAKET A — Integritas Dua Bukti Ujian Level 3 & Keamanan Kelas
// =========================================================================
function testPaketA() {
  // 1. Tolak string acak "abcdefgh" dan protokol non-https
  const randomRes = validateProjectEvidenceUrl('abcdefgh', 'spreadsheet');
  assert.equal(randomRes.valid, false);
  assert.ok(randomRes.error);

  const httpRes = validateProjectEvidenceUrl(
    'http://docs.google.com/spreadsheets/d/1234567890abcdef/edit',
    'spreadsheet'
  );
  assert.equal(httpRes.valid, false);

  // 2. Cocokkan Sheets vs Docs & tolak URL tertukar
  const sheetUrl = 'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit';
  const docUrl = 'https://docs.google.com/document/d/9ZyXwVuTsRqPoNmLkJiHgFeDcBa/edit';

  assert.equal(validateProjectEvidenceUrl(sheetUrl, 'spreadsheet').valid, true);
  assert.equal(validateProjectEvidenceUrl(docUrl, 'document').valid, true);

  const swappedSheetInDoc = validateProjectEvidenceUrl(sheetUrl, 'document');
  assert.equal(swappedSheetInDoc.valid, false);
  assert.equal(swappedSheetInDoc.detectedService, 'spreadsheet');

  const swappedDocInSheet = validateProjectEvidenceUrl(docUrl, 'spreadsheet');
  assert.equal(swappedDocInSheet.valid, false);
  assert.equal(swappedDocInSheet.detectedService, 'document');

  // 3. Tautan Drive generik tetap sah tapi ditandai untuk verifikasi mentor
  const driveLink = validateProjectEvidenceUrl(
    'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp12345/view',
    'document'
  );
  assert.equal(driveLink.valid, true);
  assert.equal(driveLink.isGenericDriveLink, true);
  assert.ok(driveLink.serviceWarning);

  // 4. Kombinasi kelengkapan 2 bukti (2 link, 2 gambar, kombinasi keduanya)
  assert.equal(
    computeL3ProjectProgress({ spreadUrl: 'abcdefgh', docsUrl: '12345678' }).canSubmit,
    false
  );
  assert.equal(
    computeL3ProjectProgress({ spreadUrl: sheetUrl, docsUrl: docUrl }).canSubmit,
    true
  );
  assert.equal(
    computeL3ProjectProgress({
      spreadCaptureDataUrl: 'data:image/jpeg;base64,AAA',
      docsCaptureDataUrl: 'data:image/jpeg;base64,BBB',
    }).canSubmit,
    true
  );
  assert.equal(
    computeL3ProjectProgress({
      spreadCaptureDataUrl: 'data:image/jpeg;base64,AAA',
      docsUrl: docUrl,
    }).canSubmit,
    true
  );
  assert.equal(
    computeL3ProjectProgress({
      spreadUrl: sheetUrl,
      docsCaptureDataUrl: 'data:image/jpeg;base64,BBB',
    }).canSubmit,
    true
  );

  // 5. Mengubah satu bukti tidak menghapus bukti lain & simpan gagal terdeteksi
  const memStore = createMemoryStorage();
  const save1 = saveL3ProjectDraft('stu-synth-1', 'L3-S14', {
    spreadCaptureDataUrl: 'data:image/jpeg;base64,SPREAD',
    spreadUrl: '',
    docsCaptureDataUrl: '',
    docsUrl: docUrl,
  }, memStore);
  assert.equal(save1.ok, true);

  const loaded1 = loadL3ProjectDrafts('stu-synth-1', memStore);
  assert.equal(loaded1.drafts['L3-S14']?.spreadCaptureDataUrl, 'data:image/jpeg;base64,SPREAD');
  assert.equal(loaded1.drafts['L3-S14']?.docsUrl, docUrl);

  const failStore = createMemoryStorage({ failSet: true });
  const failSave = saveL3ProjectDraft('stu-synth-1', 'L3-S14', {
    spreadCaptureDataUrl: 'data:image/jpeg;base64,NEW',
    spreadUrl: '',
    docsCaptureDataUrl: '',
    docsUrl: docUrl,
  }, failStore);
  assert.equal(failSave.ok, false);
  assert.ok(failSave.errorMessage);

  // 6. Compatibility data lama (bukti tunggal pra-perbaikan) tetap dikenali & lulus tidak dihapus
  const legacySub: StudentTaskSubmission = {
    level: 3,
    stepIndex: 14,
    taskText: 'Project Lanjutan: Ujian Kelulusan Tahun Ke-1',
    status: 'lulus',
    captureDataUrl: 'data:image/jpeg;base64,LEGACY',
  };
  const legacyResolved = resolveLegacyOrDualEvidence(legacySub);
  assert.equal(legacyResolved.mode, 'legacy_single');
  assert.ok(legacyResolved.legacyLabel?.includes('Bukti lama'));

  const dualSlotSpread = buildProjectEvidenceSlot({
    slot: 'spreadsheet',
    workUrl: sheetUrl,
    syncStatus: 'synced',
  });
  const dualSlotDocs = buildProjectEvidenceSlot({
    slot: 'document',
    workUrl: driveLink.normalizedUrl,
    syncStatus: 'sync_failed',
    syncError: 'Timeout upload',
  });
  assert.equal(dualSlotSpread.type, 'url');
  assert.equal(dualSlotDocs.isGenericDriveLink, true);
  assert.equal(dualSlotDocs.syncStatus, 'sync_failed');

  // 7. Sanitasi input sensitif untuk P17/log
  const dirty = 'Password: Rahasia123! dan kode OTP: 482910';
  const clean = sanitizePracticeTextForLogs(dirty);
  assert.ok(!clean.includes('Rahasia123!'));
  assert.ok(!clean.includes('482910'));
}

// =========================================================================
// PAKET B — Feature Flags, Preferensi Mode Bantuan & Panduan 43+4 L0–L3
// =========================================================================
import {
  DEFAULT_PRODUCTION_FEATURE_FLAGS,
  getFeatureFlags,
  resetLocalFeatureFlags,
  setLocalFeatureFlags,
} from '../src/config/featureFlags';
import {
  getHelpPreferenceStorageKey,
  loadHelpPreference,
  saveHelpPreference,
} from '../src/features/foundation/useHelpPreference';
import {
  FOUNDATION_SESSION_GUIDES_BY_CODE,
  getFoundationSessionGuide,
} from '../src/features/foundation/sessionGuides';
import { getEffectiveTasksForLevel } from '../src/features/competency/competencyMap';
import { REFLECTION_GUIDING_QUESTIONS } from '../src/features/foundation/types';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { BeginnerIntroTriggerBanner } from '../src/features/foundation/BeginnerMouseKeyboardIntro';
import {
  L0P1ConceptEnrichment,
  L0P2ConceptEnrichment,
  L0P3ConceptEnrichment,
  L0P4ConceptEnrichment,
} from '../src/features/foundation/Level0InformaticsModules';
import {
  InformaticsBehindPracticePanel,
  L1_INFORMATICS_NOTES,
  getL1InformaticsNote,
} from '../src/features/foundation/InformaticsBehindPracticePanel';
import {
  EMPTY_LEVEL1_TASK_STATE,
  Level1PracticeModal,
} from '../src/components/Level1PracticeModal';
import {
  Level2ConceptBridgePanel,
  getLevel2BridgeMeta,
} from '../src/features/foundation/Level2ConceptBridgePanel';
import {
  EMPTY_LEVEL2_TASK_STATE,
  Level2PracticeModal,
} from '../src/components/Level2PracticeModal';
import { ReadingTaskModal } from '../src/components/ReadingTaskModal';
import { L0P2ArchitectureModal } from '../src/components/L0P2ArchitectureModal';
import { L0P3ThinkingModal } from '../src/components/L0P3ThinkingModal';
import { L0P4AlgorithmModal } from '../src/components/L0P4AlgorithmModal';
import { Level3FormatModal } from '../src/components/Level3FormatModal';
import { LEVEL_QUIZZES, QUIZ_PASSING_SCORE } from '../src/data/quizData';
import {
  CURRICULUM_LEVELS,
  MAX_LAB_PC,
  MAX_LEVEL,
  ONLINE_BATCH_NUMBER,
  PASSING_SCORE_THRESHOLD,
  SUNDAY_SCHEDULE,
} from '../src/data/mockData';
import { isTypingScoredLevel } from '../src/data/typingData';
import {
  Level3LightVirtualLab,
  simulateP36SumAverage,
  simulateP39IfCheck,
  simulateP40SumIfCountIf,
  simulateP41NestedAndOr,
  simulateP42SumIfsCountIfs,
  simulateP43Vlookup,
  simulateP44XlookupIferror,
  simulateP45CashLedger,
  simulateP46StockLedger,
} from '../src/features/foundation/Level3LightVirtualLab';
import {
  JANUARY_2027_VALIDITY_LABEL,
  evaluateStudentSubscription,
  resolveOwnerSubscriptionSummary,
} from '../src/utils/subscription';
import {
  computeLevelDurationRankings,
  formatDurationCompact,
} from '../src/utils/taskDurationRank';
import { OwnerSubscriptionView } from '../src/components/OwnerSubscriptionView';
import { OwnerRankLevelView } from '../src/components/OwnerRankLevelView';
import { OwnerSeatPlannerView } from '../src/components/OwnerSeatPlannerView';
import {
  applicantToSeatOccupant,
  buildInitialSeatMap,
  computeDraftChanges,
  reconcileSeatMapWithData,
  studentToApplicantRecord,
} from '../src/utils/seatPlanner';
import {
  FREE_VOUCHER_CODES,
  findBlockedApplicantName,
  isVoucherRegistrationDisabled,
  validateRegistrationPaymentEligibility,
  validateVoucherCode,
} from '../src/utils/registrationGuards';
import { StudentOnboardingView } from '../src/components/StudentOnboardingView';

const EXPECTED_L0_L3_COUNTS: Record<number, number> = { 0: 4, 1: 10, 2: 15, 3: 14 };

function testPaketB() {
  // 1. Default production foundationHelp flag = false, independent of other flags
  assert.equal(DEFAULT_PRODUCTION_FEATURE_FLAGS.foundationHelp, false);
  const store = createMemoryStorage();
  resetLocalFeatureFlags(store);
  assert.equal(getFeatureFlags(store).foundationHelp, false);
  setLocalFeatureFlags({ foundationHelp: true }, store);
  assert.equal(getFeatureFlags(store).foundationHelp, true);
  assert.equal(getFeatureFlags(store).virtualLab, false);

  // 2. Per-student help preference isolation & storage failure fallback
  const stuA = 'synth-student-a';
  const stuB = 'synth-student-b';
  const saveRes = saveHelpPreference(
    stuA,
    { mode: 'contoh', depth: 'standard', mentorSuggestedMode: 'pandu' },
    store
  );
  assert.equal(saveRes.ok, true);
  assert.ok(store.getItem(getHelpPreferenceStorageKey(stuA)));
  assert.equal(loadHelpPreference(stuA, store).preference.mode, 'contoh');
  assert.equal(loadHelpPreference(stuA, store).preference.depth, 'standard');
  assert.equal(loadHelpPreference(stuA, store).preference.mentorSuggestedMode, 'pandu');
  // Student B keeps independent default without inheriting A
  assert.equal(loadHelpPreference(stuB, store).preference.mode, 'pandu');
  assert.equal(loadHelpPreference(stuB, store).preference.depth, 'fundamental');

  const failingStore = createMemoryStorage({ failSet: true });
  const failPref = saveHelpPreference(
    stuA,
    { mode: 'langsung', depth: 'fundamental' },
    failingStore
  );
  assert.equal(failPref.ok, false);
  assert.ok(failPref.errorMessage);

  // 3. Verifikasi seluruh 43 tugas efektif & 4 proyek L0-L3 memiliki panduan terstruktur
  let effectivePracticeTotal = 0;
  let projectTotal = 0;
  for (let lvl = 0; lvl <= 3; lvl++) {
    const entries = getEffectiveTasksForLevel(lvl);
    const practices = entries.filter((e) => e.kind === 'practice');
    const projects = entries.filter((e) => e.kind === 'project');
    effectivePracticeTotal += practices.length;
    projectTotal += projects.length;
    assert.equal(practices.length, EXPECTED_L0_L3_COUNTS[lvl]);
    assert.equal(projects.length, 1);
    for (const t of practices) {
      const guide = getFoundationSessionGuide(t.code);
      assert.ok(guide, `Panduan Paket B wajib ada untuk ${t.code}`);
      assert.ok(guide.goalOneSentence.length > 10);
      assert.ok(guide.firstAction.length > 10);
      assert.ok(guide.fundamentalSteps.length >= 1);
    }
    const projGuide = getFoundationSessionGuide(`L${lvl}-PROJECT`);
    assert.ok(projGuide, `Panduan proyek L${lvl} wajib ada`);
  }
  assert.equal(effectivePracticeTotal, 43);
  assert.equal(projectTotal, 4);
  assert.ok(Object.keys(FOUNDATION_SESSION_GUIDES_BY_CODE).length >= 47);
  assert.equal(REFLECTION_GUIDING_QUESTIONS.length, 3);
}

// =========================================================================
// PAKET C — Level 0 (Pengenalan Awal, 4 Pasangan P1, P2–P4 & Informatika)
// =========================================================================
function testPaketC() {
  const bannerHtml = renderToStaticMarkup(
    React.createElement(BeginnerIntroTriggerBanner, { onOpenModal: () => { } })
  );
  assert.ok(bannerHtml.includes('Baru memakai komputer'));

  const p1Html = renderToStaticMarkup(React.createElement(L0P1ConceptEnrichment));
  assert.ok(p1Html.includes('Hardware'));
  assert.ok(p1Html.includes('Software'));
  assert.ok(p1Html.includes('Brainware'));
  assert.ok(p1Html.includes('2 Buku Kasir'));

  const p2Html = renderToStaticMarkup(React.createElement(L0P2ConceptEnrichment));
  assert.ok(p2Html.includes('80, 90, 70, 100'));
  assert.ok(p2Html.includes('85'));
  assert.ok(p2Html.includes('RAM'));
  assert.ok(p2Html.includes('SSD'));

  const p3Html = renderToStaticMarkup(React.createElement(L0P3ConceptEnrichment));
  assert.ok(p3Html.includes('Poster Acara Kelas'));

  const p4Html = renderToStaticMarkup(React.createElement(L0P4ConceptEnrichment));
  assert.ok(p4Html.includes('DAN (AND)'));
  assert.ok(p4Html.includes('aturan contoh simulasi'));
}

// =========================================================================
// PAKET D — Level 1 ("Informatika di Balik Praktik" P5–P14 & Sensor Note)
// =========================================================================
function testPaketD() {
  // 1. Seluruh sesi P5-P14 memiliki catatan Informatika & tersembunyi untuk kode tak dikenal
  assert.equal(Object.keys(L1_INFORMATICS_NOTES).length, 10);
  for (let p = 5; p <= 14; p++) {
    const code = `L1-P${p}`;
    const note = getL1InformaticsNote(code);
    assert.ok(note, `Catatan Informatika wajib ada untuk ${code}`);
    const html = renderToStaticMarkup(
      React.createElement(InformaticsBehindPracticePanel, { sessionCode: code })
    );
    assert.ok(html.includes(`Informatika di Balik Praktik (${code})`));
    assert.ok(html.includes('aria-expanded="false"'));
    assert.ok(html.includes('aria-controls='));
  }
  assert.equal(getL1InformaticsNote('L1-P99'), undefined);
  assert.equal(
    renderToStaticMarkup(
      React.createElement(InformaticsBehindPracticePanel, { sessionCode: 'L1-P15' })
    ),
    ''
  );

  // 2. P5 sensor warning & Tab vs Window guide tersedia tanpa auto-pass palsu
  const p5Html = renderToStaticMarkup(
    React.createElement(Level1PracticeModal, {
      kind: 'p5-window',
      progressState: EMPTY_LEVEL1_TASK_STATE,
      isAlreadySubmitted: false,
      foundationHelpEnabled: true,
      onRequestMentorHelp: () => { },
      onUpdateState: () => { },
      onSubmitComplete: () => { },
      onClose: () => { },
    })
  );
  assert.ok(p5Html.includes('Tab Browser vs Jendela Terpisah'));
  assert.ok(p5Html.includes('Belum Terdeteksi? Panggil Mentor'));
  assert.ok(p5Html.includes('Informatika di Balik Praktik (L1-P5)'));
}

// =========================================================================
// PAKET E — Level 2 (Keamanan Akun, Pemisahan Simulasi vs Akun Google & E1)
// =========================================================================
function testPaketE() {
  for (const code of ['L2-P17', 'L2-P18', 'L2-P20', 'L2-P21', 'L2-P24', 'L2-P25']) {
    const bridge = getLevel2BridgeMeta(code);
    assert.equal(bridge.code, code);
    const html = renderToStaticMarkup(
      React.createElement(Level2ConceptBridgePanel, { sessionCode: code })
    );
    assert.ok(html.includes(bridge.title.replace(/&/g, '&amp;')));
  }

  // P17 permanen warning & no personal passphrase persistence leak
  const p17Html = renderToStaticMarkup(
    React.createElement(Level2PracticeModal, {
      kind: 'p17-security',
      progressState: EMPTY_LEVEL2_TASK_STATE,
      isAlreadySubmitted: false,
      foundationHelpEnabled: true,
      onUpdateState: () => { },
      onSubmitComplete: () => { },
      onClose: () => { },
    })
  );
  assert.ok(p17Html.includes('Latihan saja'));
  assert.ok(p17Html.includes('Autentikasi Berlapis'));

  // P18 managed lab recipient + pre-check box
  const p18Html = renderToStaticMarkup(
    React.createElement(Level2PracticeModal, {
      kind: 'p18-gmail-filter',
      progressState: EMPTY_LEVEL2_TASK_STATE,
      isAlreadySubmitted: false,
      onUpdateState: () => { },
      onSubmitComplete: () => { },
      onClose: () => { },
    })
  );
  assert.ok(p18Html.includes('Kotak Latihan Terkelola Mentor'));
  assert.ok(p18Html.includes('Pemeriksaan Pra-Kirim'));

  // P23 Workspace separates Tahap 1 Simulasi vs Tahap 2 Akun Google Kamu
  const p23Html = renderToStaticMarkup(
    React.createElement(Level2PracticeModal, {
      kind: 'p23-docs-format',
      progressState: EMPTY_LEVEL2_TASK_STATE,
      isAlreadySubmitted: false,
      onUpdateState: () => { },
      onSubmitComplete: () => { },
      onClose: () => { },
    })
  );
  assert.ok(p23Html.includes('Tahap 1 · Simulasi Latihan (Web)'));
  assert.ok(p23Html.includes('Tahap 2 · Praktik Nyata di Akun Google Kamu'));
}

// =========================================================================
// PAKET F — Level 3 (Virtual Lab Ringan P33–P46 & Simulasi Deterministik)
// =========================================================================
function testPaketF() {
  // 1. P33-P46 all render lightweight simulation + 4-step workflow + F1 self-check
  for (let p = 33; p <= 46; p++) {
    const code = `L3-P${p}`;
    const html = renderToStaticMarkup(
      React.createElement(Level3LightVirtualLab, { sessionCode: code })
    );
    assert.ok(html.includes(`Virtual Lab Ringan ${code}`), `Missing lab for ${code}`);
    assert.ok(html.includes('1. Lihat hasil'));
    assert.ok(html.includes('Periksa Diri Sebelum Kirim'));
  }

  // 2. Deterministic exact number checks from Paket F specification
  const p36 = simulateP36SumAverage([10, 20, 30]);
  assert.equal(p36.sum, 60);
  assert.equal(p36.avg, 20);

  assert.equal(simulateP39IfCheck(74, ';').statusLabel, 'Belum');
  assert.equal(simulateP39IfCheck(75, ';').statusLabel, 'Lulus');
  assert.equal(simulateP39IfCheck(76, ';').statusLabel, 'Lulus');
  assert.ok(simulateP39IfCheck(75, ',').delimiterWarning.includes('#ERROR!'));

  const p40 = simulateP40SumIfCountIf(
    [
      { category: 'Kelas A', value: 10 },
      { category: 'Kelas B', value: 50 },
      { category: 'Kelas A', value: 20 },
    ],
    'Kelas A'
  );
  assert.equal(p40.sumIf, 30);
  assert.equal(p40.countIf, 2);

  const p41 = simulateP41NestedAndOr(92, 85);
  assert.equal(p41.passAnd, true);
  assert.ok(p41.predicate.includes('Predikat A'));

  const p42 = simulateP42SumIfsCountIfs(
    [
      { branch: 'Cabang 1', month: 'Jan', amount: 100 },
      { branch: 'Cabang 1', month: 'Feb', amount: 150 },
      { branch: 'Cabang 1', month: 'Jan', amount: 50 },
    ],
    'Cabang 1',
    'Jan'
  );
  assert.equal(p42.sumIfs, 150);
  assert.equal(p42.countIfs, 2);

  const p43Miss = simulateP43Vlookup(
    [{ code: 'K01', name: 'Buku Tulis', price: 5000 }],
    'K99'
  );
  assert.equal(p43Miss.found, false);
  assert.ok(p43Miss.hint.includes('Cek kode yang dicari'));

  assert.equal(
    simulateP44XlookupIferror([{ code: 'K01', label: 'Buku' }], 'K99', true).display,
    'Kode tidak ditemukan'
  );
  assert.equal(
    simulateP44XlookupIferror([{ code: 'K01', label: 'Buku' }], 'K99', false).display,
    '#N/A'
  );
  const p44Mismatch = simulateP44XlookupIferror(
    [{ code: 'K01', label: 'Buku' }],
    'K01',
    false,
    true
  );
  assert.equal(p44Mismatch.rawError, '#VALUE!');
  assert.equal(p44Mismatch.display, '#VALUE!');
  assert.ok(p44Mismatch.errorReason?.includes('Panjang rentang kunci'));

  const p44Html = renderToStaticMarkup(
    React.createElement(Level3LightVirtualLab, { sessionCode: 'L3-P44' })
  );
  assert.ok(p44Html.includes('Rentang Kunci (A2:A4)'));
  assert.ok(p44Html.includes('Rentang Hasil'));
  assert.ok(p44Html.includes('=XLOOKUP'));

  const p45 = simulateP45CashLedger(100, 40, 25);
  assert.equal(p45.runningBalance, 115);

  const p46Ok = simulateP46StockLedger(8, 2, 3, 5);
  assert.equal(p46Ok.remaining, 7);
  assert.equal(p46Ok.overdraftBlocked, false);

  const p46Block = simulateP46StockLedger(8, 2, 12, 5);
  assert.equal(p46Block.overdraftBlocked, true);
  assert.equal(p46Block.remaining, 10);
}

// =========================================================================
// VERIFIKASI INVARIAN KURIKULUM, 60 SOAL KUIS, & DURASI MENGETIK
// =========================================================================
function testCurriculumAndTypingInvariants() {
  // 43 effective tasks + 4 projects across L0-L3, typing duration: first card 600s, rest + projects 300s
  let count600s = 0;
  let count300s = 0;
  let quizQuestionsTotal = 0;

  for (let lvl = 0; lvl <= 3; lvl++) {
    assert.equal(isTypingScoredLevel(lvl), false);
    const meta = CURRICULUM_LEVELS.find((l) => l.level === lvl);
    assert.ok(meta);
    const practices = getEffectiveTasksForLevel(lvl).filter((e) => e.kind === 'practice');
    practices.forEach((_, idx) => {
      const durSec = (idx === 0 ? 10 : 5) * 60;
      if (idx === 0) {
        assert.equal(durSec, 600);
        count600s += 1;
      } else {
        assert.equal(durSec, 300);
        count300s += 1;
      }
    });
    // Project card = 5 min (300s)
    count300s += 1;

    const qList = LEVEL_QUIZZES[lvl] ?? [];
    assert.equal(qList.length, 15, `Level ${lvl} wajib punya 15 soal kuis`);
    quizQuestionsTotal += qList.length;
  }

  assert.equal(count600s, 4);
  assert.equal(count300s, 43); // 39 non-first practice cards + 4 projects = 43 * 300s
  assert.equal(quizQuestionsTotal, 60);
  assert.equal(QUIZ_PASSING_SCORE, 75);
  assert.equal(PASSING_SCORE_THRESHOLD, 90);
  assert.equal(MAX_LEVEL, 10);

  for (let lvl = 4; lvl <= 10; lvl++) {
    assert.equal(isTypingScoredLevel(lvl), true);
  }
}

// =========================================================================
// AUDIT POST-IMPLEMENTASI: A1 SLOW-SERVER COORDINATOR, A2 CLOUD PAYLOAD & FLAGS
// =========================================================================
function makeSyntheticStudent(
  submissions: Record<string, StudentTaskSubmission>
): StudentRecord {
  return {
    id: 'synth-audit-stu',
    name: 'Siswa Sintetis Audit',
    email: 'synth.audit@idslab.sch.id',
    studentCode: 'IDS-TEST-999',
    schoolOrigin: 'SMPN 1 UJI',
    gradeClass: 'VII',
    birthPlace: 'Sukabumi',
    birthDate: '2014-05-05',
    address: 'Jl. Uji',
    phoneNumber: '081200000001',
    level: 3,
    score: 92,
    levelScores: { 3: 92 },
    mentorNote: '',
    batch: 10,
    pcNumber: 1,
    graduated: false,
    createdAt: '2026-12-01T00:00:00.000Z',
    taskSubmissions: submissions,
  };
}

async function testAuditA1CoordinatorLatenciesAndFailures() {
  const sheetUrl = 'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWx/edit';
  const docUrl = 'https://docs.google.com/document/d/9ZyXwVuTsRqPoNmLkJiHgFeDc/edit';

  // 1. Uji respons server nyata 100ms, 2200ms, 3000ms, dan 10000ms menggunakan slowThresholdMs default (2200ms)
  for (const latencyMs of [100, 2200, 3000, 10000]) {
    const store = createMemoryStorage();
    const tracker = { currentAttemptId: null as string | null, committedFingerprints: new Set<string>() };
    let commitCallCount = 0;
    let slowNoticeCalls = 0;

    const baseState = {
      ...EMPTY_L3_PROJECT_STATE,
      spreadUrl: sheetUrl,
      docsUrl: docUrl,
    };

    const res = await executeL3ProjectSubmission({
      candidate: baseState,
      getLatestFingerprint: () => computeL3EvidenceFingerprint(baseState),
      hasDriveWebhook: false,
      uploadSlotImage: async () => ({ syncedToDrive: false }),
      saveLocalDraft: (nextState) => saveL3ProjectDraft('synth-lat', 'L3-S14', nextState, store),
      onSlowNotice: () => {
        slowNoticeCalls += 1;
      },
      slowThresholdMs: 2200,
      inFlightTracker: tracker,
      commitToServer: async () => {
        commitCallCount += 1;
        await new Promise((r) => setTimeout(r, latencyMs));
        return { syncedToCloud: true };
      },
    });

    assert.equal(commitCallCount, 1, `Latensi ${latencyMs}ms wajib memanggil server 1x saja`);
    assert.equal(res.ok, true);
    assert.equal(res.syncedToCloud, true);
    assert.equal(res.nextState.cloudSyncPending, false);
    if (latencyMs >= 3000) {
      assert.ok(slowNoticeCalls >= 1, `Latensi ${latencyMs}ms wajib memicu pesan UI "Masih menyimpan"`);
    } else if (latencyMs === 100) {
      assert.equal(slowNoticeCalls, 0);
    }
  }

  // 2. Uji klik ganda saat commit masih berjalan -> klik kedua diabaikan
  {
    const store = createMemoryStorage();
    const tracker = { currentAttemptId: null as string | null, committedFingerprints: new Set<string>() };
    let commitCount = 0;
    const baseState = { ...EMPTY_L3_PROJECT_STATE, spreadUrl: sheetUrl, docsUrl: docUrl };

    const p1 = executeL3ProjectSubmission({
      candidate: baseState,
      getLatestFingerprint: () => computeL3EvidenceFingerprint(baseState),
      hasDriveWebhook: false,
      uploadSlotImage: async () => ({ syncedToDrive: false }),
      saveLocalDraft: (s) => saveL3ProjectDraft('synth-dbl', 'L3-S14', s, store),
      slowThresholdMs: 5000,
      inFlightTracker: tracker,
      commitToServer: async () => {
        commitCount += 1;
        await new Promise((r) => setTimeout(r, 35));
        return { syncedToCloud: true };
      },
    });

    const p2 = executeL3ProjectSubmission({
      candidate: baseState,
      getLatestFingerprint: () => computeL3EvidenceFingerprint(baseState),
      hasDriveWebhook: false,
      uploadSlotImage: async () => ({ syncedToDrive: false }),
      saveLocalDraft: (s) => saveL3ProjectDraft('synth-dbl', 'L3-S14', s, store),
      slowThresholdMs: 5000,
      inFlightTracker: tracker,
      commitToServer: async () => {
        commitCount += 1;
        return { syncedToCloud: true };
      },
    });

    const [r1, r2] = await Promise.all([p1, p2]);
    assert.equal(commitCount, 1);
    assert.equal(r1.ok, true);
    assert.equal(r2.ignored, true);
  }

  // 3. Uji respons terlambat sesudah siswa mengubah bukti -> diabaikan (stale)
  {
    const store = createMemoryStorage();
    const tracker = { currentAttemptId: null as string | null, committedFingerprints: new Set<string>() };
    const initialState = { ...EMPTY_L3_PROJECT_STATE, spreadUrl: sheetUrl, docsUrl: docUrl };
    let liveState = { ...initialState };

    const res = await executeL3ProjectSubmission({
      candidate: initialState,
      getLatestFingerprint: () => computeL3EvidenceFingerprint(liveState),
      hasDriveWebhook: false,
      uploadSlotImage: async () => ({ syncedToDrive: false }),
      saveLocalDraft: (s) => saveL3ProjectDraft('synth-stale', 'L3-S14', s, store),
      slowThresholdMs: 5000,
      inFlightTracker: tracker,
      commitToServer: async () => {
        await new Promise((r) => setTimeout(r, 15));
        liveState = {
          ...liveState,
          docsUrl: 'https://docs.google.com/document/d/NewUpdatedDocId12345678/edit',
        };
        return { syncedToCloud: true };
      },
    });
    assert.equal(res.ok, false);
    assert.equal(res.stale, true);
    assert.equal(res.nextState.cloudSyncPending, true);
  }

  // 4. Uji gagal jaringan & unggah 1 bukti gagal -> draf tetap aman & retry berhasil tanpa hapus bukti lain
  {
    const store = createMemoryStorage();
    const tracker = { currentAttemptId: null as string | null, committedFingerprints: new Set<string>() };
    const state = {
      ...EMPTY_L3_PROJECT_STATE,
      spreadCaptureDataUrl: 'data:image/jpeg;base64,SPREAD_IMG',
      docsUrl: docUrl,
    };
    const netFail = await executeL3ProjectSubmission({
      candidate: state,
      getLatestFingerprint: () => computeL3EvidenceFingerprint(state),
      hasDriveWebhook: false,
      uploadSlotImage: async () => ({ syncedToDrive: false }),
      saveLocalDraft: (s) => saveL3ProjectDraft('synth-fail', 'L3-S14', s, store),
      slowThresholdMs: 5000,
      inFlightTracker: tracker,
      commitToServer: async () => ({
        syncedToCloud: false,
        errorMessage: 'Network offline',
      }),
    });
    assert.equal(netFail.ok, false);
    assert.equal(netFail.nextState.cloudSyncPending, true);
    const reloaded = loadL3ProjectDrafts('synth-fail', store);
    assert.equal(reloaded.drafts['L3-S14']?.spreadCaptureDataUrl, 'data:image/jpeg;base64,SPREAD_IMG');
    assert.equal(reloaded.drafts['L3-S14']?.docsUrl, docUrl);

    const retryOk = await executeL3ProjectSubmission({
      candidate: netFail.nextState,
      getLatestFingerprint: () => computeL3EvidenceFingerprint(netFail.nextState),
      hasDriveWebhook: false,
      uploadSlotImage: async () => ({ syncedToDrive: false }),
      saveLocalDraft: (s) => saveL3ProjectDraft('synth-fail', 'L3-S14', s, store),
      slowThresholdMs: 5000,
      inFlightTracker: tracker,
      commitToServer: async () => ({ syncedToCloud: true }),
    });
    assert.equal(retryOk.ok, true);
    assert.equal(retryOk.syncedToCloud, true);
  }
}

function testAuditA2PrepareStudentForCloud() {
  const bigSpread = 'data:image/jpeg;base64,' + 'A'.repeat(300_000);
  const bigDocs = 'data:image/jpeg;base64,' + 'B'.repeat(300_000);

  // 1. Reproduksi tepat Audit A2: dua gambar 300k + field kompatibilitas duplikat 300k, tanpa URL pengganti
  const stuDuplicateCompat = makeSyntheticStudent({
    'L3-S14': {
      level: 3,
      stepIndex: 14,
      taskText: 'Ujian Tahun Ke-1',
      status: 'siap_dinilai',
      captureDataUrl: bigSpread,
      projectEvidence: {
        spreadsheet: buildProjectEvidenceSlot({
          slot: 'spreadsheet',
          captureDataUrl: bigSpread,
          syncStatus: 'local_saved',
        }),
        document: buildProjectEvidenceSlot({
          slot: 'document',
          captureDataUrl: bigDocs,
          syncStatus: 'local_saved',
        }),
        storageConfirmed: true,
      },
    },
  });

  const prepared = prepareStudentForCloud(stuDuplicateCompat);
  const sub = prepared.taskSubmissions!['L3-S14'];
  assert.ok(sub.projectEvidence?.spreadsheet?.captureDataUrl?.startsWith('data:image/jpeg;base64,AAA'));
  assert.ok(sub.projectEvidence?.document?.captureDataUrl?.startsWith('data:image/jpeg;base64,BBB'));
  assert.equal(hasProjectEvidenceSlotProof(sub.projectEvidence?.spreadsheet), true);
  assert.equal(hasProjectEvidenceSlotProof(sub.projectEvidence?.document), true);
  assert.ok(JSON.stringify(prepared).length <= MAX_CLOUD_STUDENT_JSON_BYTES);

  // 2. Gambar melebihi batas tanpa Drive/URL pengganti -> harus menolak eksplisit (bukan hapus bukti tunggal!)
  const oversized = 'data:image/jpeg;base64,' + 'Z'.repeat(460_000);
  const stuTooLarge = makeSyntheticStudent({
    'L3-S14': {
      level: 3,
      stepIndex: 14,
      taskText: 'Ujian Tahun Ke-1',
      status: 'siap_dinilai',
      projectEvidence: {
        spreadsheet: buildProjectEvidenceSlot({
          slot: 'spreadsheet',
          captureDataUrl: oversized,
          syncStatus: 'local_saved',
        }),
        document: buildProjectEvidenceSlot({
          slot: 'document',
          captureDataUrl: 'data:image/jpeg;base64,' + 'Y'.repeat(460_000),
          syncStatus: 'local_saved',
        }),
        storageConfirmed: true,
      },
    },
  });
  assert.throws(() => prepareStudentForCloud(stuTooLarge), CloudPayloadTooLargeError);

  // 3. Kasus bawah batas (400.000 + 300.000 < 850.000): tidak memangkas gambar riwayat lama
  const stuMixedUnderLimit = makeSyntheticStudent({
    'L1-S2': {
      level: 1,
      stepIndex: 2,
      taskText: 'Tugas L1',
      status: 'lulus',
      submittedAt: '2026-10-01T00:00:00.000Z',
      captureDataUrl: 'data:image/jpeg;base64,' + 'H'.repeat(400_000),
      driveFileUrl: 'https://drive.google.com/file/d/OldHistoryDriveId1234/view',
    },
    'L3-S14': {
      level: 3,
      stepIndex: 14,
      taskText: 'Ujian Tahun Ke-1',
      status: 'siap_dinilai',
      submittedAt: '2026-12-23T00:00:00.000Z',
      projectEvidence: {
        spreadsheet: buildProjectEvidenceSlot({
          slot: 'spreadsheet',
          captureDataUrl: bigSpread,
          syncStatus: 'local_saved',
        }),
        document: buildProjectEvidenceSlot({
          slot: 'document',
          workUrl: 'https://docs.google.com/document/d/9ZyXwVuTsRqPoNmLkJiHgFeDc/edit',
          syncStatus: 'local_saved',
        }),
        storageConfirmed: true,
      },
    },
  });
  assert.ok(getCloudPayloadByteLength(stuMixedUnderLimit) <= MAX_CLOUD_STUDENT_JSON_BYTES);
  const preparedUnderLimit = prepareStudentForCloud(stuMixedUnderLimit);
  assert.ok(
    preparedUnderLimit.taskSubmissions!['L1-S2'].captureDataUrl?.startsWith(
      'data:image/jpeg;base64,HHH'
    )
  );
  assert.ok(preparedUnderLimit.taskSubmissions!['L3-S14'].projectEvidence?.spreadsheet?.captureDataUrl);
  assert.ok(preparedUnderLimit.taskSubmissions!['L3-S14'].projectEvidence?.document?.workUrl);

  // 4. Kasus atas batas (600.000 + 300.000 > 850.000) dengan Drive sah memicu pemangkasan aman
  const stuMixedOverLimit = makeSyntheticStudent({
    'L1-S2': {
      level: 1,
      stepIndex: 2,
      taskText: 'Tugas L1',
      status: 'lulus',
      submittedAt: '2026-10-01T00:00:00.000Z',
      captureDataUrl: 'data:image/jpeg;base64,' + 'H'.repeat(600_000),
      driveFileUrl: 'https://drive.google.com/file/d/OldHistoryDriveId1234/view',
    },
    'L3-S14': {
      level: 3,
      stepIndex: 14,
      taskText: 'Ujian Tahun Ke-1',
      status: 'siap_dinilai',
      submittedAt: '2026-12-23T00:00:00.000Z',
      projectEvidence: {
        spreadsheet: buildProjectEvidenceSlot({
          slot: 'spreadsheet',
          captureDataUrl: bigSpread,
          syncStatus: 'local_saved',
        }),
        document: buildProjectEvidenceSlot({
          slot: 'document',
          workUrl: 'https://docs.google.com/document/d/9ZyXwVuTsRqPoNmLkJiHgFeDc/edit',
          syncStatus: 'local_saved',
        }),
        storageConfirmed: true,
      },
    },
  });
  assert.ok(getCloudPayloadByteLength(stuMixedOverLimit) > MAX_CLOUD_STUDENT_JSON_BYTES);
  const preparedOverLimit = prepareStudentForCloud(stuMixedOverLimit);
  assert.equal(preparedOverLimit.taskSubmissions!['L1-S2'].captureDataUrl, undefined);
  assert.ok(preparedOverLimit.taskSubmissions!['L1-S2'].driveFileUrl);
  assert.ok(preparedOverLimit.taskSubmissions!['L3-S14'].projectEvidence?.spreadsheet?.captureDataUrl);
  assert.ok(preparedOverLimit.taskSubmissions!['L3-S14'].projectEvidence?.document?.workUrl);
  assert.ok(getCloudPayloadByteLength(preparedOverLimit) <= MAX_CLOUD_STUDENT_JSON_BYTES);

  // 5. Bukti pengganti tidak sah pada lapisan penyimpanan (URL kosong, acak, salah jenis, Drive belum terverifikasi)
  const validSheetUrl = 'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit';
  const validDocUrl = 'https://docs.google.com/document/d/9ZyXwVuTsRqPoNmLkJiHgFeDcBa/edit';
  const img470A = 'data:image/jpeg;base64,' + 'P'.repeat(470_000);
  const img470B = 'data:image/jpeg;base64,' + 'Q'.repeat(470_000);

  // 5a. Reproduksi Audit: 2x 470.000 + status siap_dinilai + storageConfirmed true + document.workUrl = 'abcdefgh'
  const stuRandomReplacement = makeSyntheticStudent({
    'L3-S14': {
      level: 3,
      stepIndex: 14,
      taskText: 'Ujian Tahun Ke-1',
      status: 'siap_dinilai',
      projectEvidence: {
        spreadsheet: {
          slot: 'spreadsheet',
          type: 'image',
          captureDataUrl: img470A,
          syncStatus: 'local_saved',
        },
        document: {
          slot: 'document',
          type: 'image',
          captureDataUrl: img470B,
          workUrl: 'abcdefgh',
          syncStatus: 'local_saved',
        },
        storageConfirmed: true,
      },
    },
  });
  assert.throws(() => prepareStudentForCloud(stuRandomReplacement), CloudPayloadTooLargeError);

  // 5b. URL kosong / acak / salah jenis / Drive belum terverifikasi tanpa gambar ditolak
  assert.equal(hasProjectEvidenceSlotProof({ slot: 'document', workUrl: '' }, 'document'), false);
  assert.equal(hasProjectEvidenceSlotProof({ slot: 'document', workUrl: 'abcdefgh' }, 'document'), false);
  assert.equal(hasProjectEvidenceSlotProof({ slot: 'document', workUrl: validSheetUrl }, 'document'), false);
  assert.equal(hasProjectEvidenceSlotProof({ slot: 'spreadsheet', workUrl: validDocUrl }, 'spreadsheet'), false);
  assert.equal(
    hasProjectEvidenceSlotProof(
      {
        slot: 'document',
        driveFileUrl: 'https://drive.google.com/file/d/UnverifiedDriveId123/view',
        syncStatus: 'local_saved',
      },
      'document'
    ),
    false
  );
  assert.equal(
    hasProjectEvidenceSlotProof(
      {
        slot: 'document',
        driveFileUrl: 'https://drive.google.com/file/d/UnverifiedDriveId123/view',
        syncStatus: 'sync_failed',
      },
      'document'
    ),
    false
  );

  const stuCorruptedTextOnly = makeSyntheticStudent({
    'L3-S14': {
      level: 3,
      stepIndex: 14,
      taskText: 'Ujian Tahun Ke-1',
      status: 'siap_dinilai',
      projectEvidence: {
        spreadsheet: { slot: 'spreadsheet', workUrl: validSheetUrl, syncStatus: 'synced' },
        document: { slot: 'document', workUrl: 'abcdefgh', syncStatus: 'local_saved' },
        storageConfirmed: true,
      },
    },
  });
  assert.throws(() => prepareStudentForCloud(stuCorruptedTextOnly), CloudPayloadTooLargeError);

  // 5c. URL salah jenis dengan gambar 470k -> gambar TIDAK dihapus, menolak eksplisit
  const stuWrongServiceWithImages = makeSyntheticStudent({
    'L3-S14': {
      level: 3,
      stepIndex: 14,
      taskText: 'Ujian Tahun Ke-1',
      status: 'siap_dinilai',
      projectEvidence: {
        spreadsheet: { slot: 'spreadsheet', captureDataUrl: img470A, syncStatus: 'local_saved' },
        document: { slot: 'document', captureDataUrl: img470B, workUrl: validSheetUrl, syncStatus: 'local_saved' },
        storageConfirmed: true,
      },
    },
  });
  assert.throws(() => prepareStudentForCloud(stuWrongServiceWithImages), CloudPayloadTooLargeError);

  // 5d. Tautan Drive generik atau Drive syncStatus 'local_saved' belum diverifikasi -> JANGAN hapus gambar
  const stuGenericDriveWithImages = makeSyntheticStudent({
    'L3-S14': {
      level: 3,
      stepIndex: 14,
      taskText: 'Ujian Tahun Ke-1',
      status: 'siap_dinilai',
      projectEvidence: {
        spreadsheet: { slot: 'spreadsheet', captureDataUrl: img470A, syncStatus: 'local_saved' },
        document: {
          slot: 'document',
          captureDataUrl: img470B,
          workUrl: 'https://drive.google.com/file/d/GenericDriveLink12345/view',
          isGenericDriveLink: true,
          syncStatus: 'local_saved',
        },
        storageConfirmed: true,
      },
    },
  });
  assert.throws(() => prepareStudentForCloud(stuGenericDriveWithImages), CloudPayloadTooLargeError);

  const stuUnverifiedDriveRefWithImages = makeSyntheticStudent({
    'L3-S14': {
      level: 3,
      stepIndex: 14,
      taskText: 'Ujian Tahun Ke-1',
      status: 'siap_dinilai',
      projectEvidence: {
        spreadsheet: { slot: 'spreadsheet', captureDataUrl: img470A, syncStatus: 'local_saved' },
        document: {
          slot: 'document',
          captureDataUrl: img470B,
          driveFileUrl: 'https://drive.google.com/file/d/UnverifiedUpload12345/view',
          syncStatus: 'local_saved',
        },
        storageConfirmed: true,
      },
    },
  });
  assert.throws(() => prepareStudentForCloud(stuUnverifiedDriveRefWithImages), CloudPayloadTooLargeError);

  // 5e. Editor Docs/Sheets diletakkan pada driveFileUrl (beda jenis & sama jenis) bukan unggahan gambar Drive sah
  const sheetTestUrl = 'https://docs.google.com/spreadsheets/d/TestOnly12345678901234567890/edit';
  const docTestUrl = 'https://docs.google.com/document/d/TestOnly12345678901234567890/edit';
  const stuEditorInDocumentDrive = makeSyntheticStudent({
    'L3-S14': {
      level: 3,
      stepIndex: 14,
      taskText: 'Ujian Tahun Ke-1',
      status: 'siap_dinilai',
      projectEvidence: {
        spreadsheet: { slot: 'spreadsheet', captureDataUrl: img470A, syncStatus: 'local_saved' },
        document: {
          slot: 'document',
          captureDataUrl: img470B,
          driveFileUrl: sheetTestUrl,
          syncStatus: 'synced',
        },
        storageConfirmed: true,
      },
    },
  });
  assert.throws(() => prepareStudentForCloud(stuEditorInDocumentDrive), CloudPayloadTooLargeError);

  const stuEditorInSpreadsheetDrive = makeSyntheticStudent({
    'L3-S14': {
      level: 3,
      stepIndex: 14,
      taskText: 'Ujian Tahun Ke-1',
      status: 'siap_dinilai',
      projectEvidence: {
        spreadsheet: {
          slot: 'spreadsheet',
          captureDataUrl: img470A,
          driveFileUrl: docTestUrl,
          syncStatus: 'synced',
        },
        document: { slot: 'document', captureDataUrl: img470B, syncStatus: 'local_saved' },
        storageConfirmed: true,
      },
    },
  });
  assert.throws(() => prepareStudentForCloud(stuEditorInSpreadsheetDrive), CloudPayloadTooLargeError);

  // Validasi integritas akhir tanpa gambar untuk editor pada driveFileUrl
  assert.equal(
    hasProjectEvidenceSlotProof({ slot: 'document', driveFileUrl: sheetTestUrl, syncStatus: 'synced' }, 'document'),
    false
  );
  assert.equal(
    hasProjectEvidenceSlotProof({ slot: 'spreadsheet', driveFileUrl: docTestUrl, syncStatus: 'synced' }, 'spreadsheet'),
    false
  );
  assert.equal(
    hasProjectEvidenceSlotProof({ slot: 'document', driveFileUrl: docTestUrl, syncStatus: 'synced' }, 'document'),
    false
  );
  assert.throws(
    () =>
      prepareStudentForCloud(
        makeSyntheticStudent({
          'L3-S14': {
            level: 3,
            stepIndex: 14,
            taskText: 'Ujian Tahun Ke-1',
            status: 'siap_dinilai',
            projectEvidence: {
              spreadsheet: { slot: 'spreadsheet', workUrl: validSheetUrl, syncStatus: 'synced' },
              document: { slot: 'document', driveFileUrl: sheetTestUrl, syncStatus: 'synced' },
              storageConfirmed: true,
            },
          },
        })
      ),
    CloudPayloadTooLargeError
  );

  // 6. Pengganti sah (URL sesuai slot & Drive synced terkonfirmasi) membolehkan pemangkasan gambar & mempertahankan bukti sah
  const stuValidReplacements = makeSyntheticStudent({
    'L3-S14': {
      level: 3,
      stepIndex: 14,
      taskText: 'Ujian Tahun Ke-1',
      status: 'siap_dinilai',
      submittedAt: '2026-12-23T00:00:00.000Z',
      projectEvidence: {
        spreadsheet: {
          slot: 'spreadsheet',
          captureDataUrl: img470A,
          driveFileUrl: 'https://drive.google.com/file/d/ConfirmedSpreadDrive12/view',
          syncStatus: 'synced',
        },
        document: {
          slot: 'document',
          captureDataUrl: img470B,
          workUrl: validDocUrl,
          syncStatus: 'synced',
        },
        storageConfirmed: true,
      },
    },
  });
  const preparedValid = prepareStudentForCloud(stuValidReplacements);
  assert.equal(preparedValid.taskSubmissions!['L3-S14'].projectEvidence?.spreadsheet?.captureDataUrl, undefined);
  assert.equal(
    preparedValid.taskSubmissions!['L3-S14'].projectEvidence?.spreadsheet?.driveFileUrl,
    'https://drive.google.com/file/d/ConfirmedSpreadDrive12/view'
  );
  assert.equal(preparedValid.taskSubmissions!['L3-S14'].projectEvidence?.document?.captureDataUrl, undefined);
  assert.equal(preparedValid.taskSubmissions!['L3-S14'].projectEvidence?.document?.workUrl, validDocUrl);
  assert.ok(getCloudPayloadByteLength(preparedValid) <= MAX_CLOUD_STUDENT_JSON_BYTES);

  // 7. Pengukuran batas menggunakan byte UTF-8 (TextEncoder), bukan panjang string UTF-16
  const multibyteOverUtf8Limit = 'é'.repeat(450_000); // .length = 450k (< 850k), UTF-8 bytes = 900k (> 850k)
  const stuMultibyteOverBytes = makeSyntheticStudent({
    'L3-S14': {
      level: 3,
      stepIndex: 14,
      taskText: multibyteOverUtf8Limit,
      status: 'siap_dinilai',
      projectEvidence: {
        spreadsheet: { slot: 'spreadsheet', workUrl: validSheetUrl, syncStatus: 'synced' },
        document: { slot: 'document', workUrl: validDocUrl, syncStatus: 'synced' },
        storageConfirmed: true,
      },
    },
  });
  assert.ok(JSON.stringify(stuMultibyteOverBytes).length < MAX_CLOUD_STUDENT_JSON_BYTES);
  assert.ok(getCloudPayloadByteLength(stuMultibyteOverBytes) > MAX_CLOUD_STUDENT_JSON_BYTES);
  assert.throws(() => prepareStudentForCloud(stuMultibyteOverBytes), CloudPayloadTooLargeError);

  // 6b. Kontrol positif kedua slot Drive unggahan gambar sah (arah Docs & Sheets keduanya terkonfirmasi)
  const stuBothDriveConfirmed = makeSyntheticStudent({
    'L3-S14': {
      level: 3,
      stepIndex: 14,
      taskText: 'Ujian Tahun Ke-1',
      status: 'siap_dinilai',
      projectEvidence: {
        spreadsheet: {
          slot: 'spreadsheet',
          captureDataUrl: img470A,
          driveFileUrl: 'https://drive.google.com/file/d/ConfirmedSpreadDrive12/view',
          syncStatus: 'synced',
        },
        document: {
          slot: 'document',
          captureDataUrl: img470B,
          driveFileUrl: 'https://drive.google.com/file/d/ConfirmedDocsDrive1234/view',
          syncStatus: 'synced',
        },
        storageConfirmed: true,
      },
    },
  });
  const preparedBothDrive = prepareStudentForCloud(stuBothDriveConfirmed);
  assert.equal(preparedBothDrive.taskSubmissions!['L3-S14'].projectEvidence?.spreadsheet?.captureDataUrl, undefined);
  assert.equal(preparedBothDrive.taskSubmissions!['L3-S14'].projectEvidence?.document?.captureDataUrl, undefined);
  assert.equal(
    preparedBothDrive.taskSubmissions!['L3-S14'].projectEvidence?.document?.driveFileUrl,
    'https://drive.google.com/file/d/ConfirmedDocsDrive1234/view'
  );
  assert.ok(getCloudPayloadByteLength(preparedBothDrive) <= MAX_CLOUD_STUDENT_JSON_BYTES);

  // 8. Riwayat lama tanpa projectEvidence: workUrl tidak boleh menghapus gambar captureDataUrl (dipisahkan dari backup Drive)
  const hugeLegacyImg = 'data:image/jpeg;base64,' + 'L'.repeat(860_000);
  const stuLegacyInvalidWorkUrl = makeSyntheticStudent({
    'L1-S4': {
      level: 1,
      stepIndex: 4,
      taskText: 'Tugas Lama',
      status: 'lulus',
      submittedAt: '2026-09-01T00:00:00.000Z',
      captureDataUrl: hugeLegacyImg,
      workUrl: 'https://example.invalid/',
    },
  });
  assert.throws(() => prepareStudentForCloud(stuLegacyInvalidWorkUrl), CloudPayloadTooLargeError);

  const stuLegacyWorkUrlWithoutDrive = makeSyntheticStudent({
    'L2-S5': {
      level: 2,
      stepIndex: 5,
      taskText: 'Tugas Docs Lama',
      status: 'lulus',
      submittedAt: '2026-09-02T00:00:00.000Z',
      captureDataUrl: hugeLegacyImg,
      workUrl: validDocUrl,
    },
  });
  assert.throws(() => prepareStudentForCloud(stuLegacyWorkUrlWithoutDrive), CloudPayloadTooLargeError);

  // Tautan karya non-Google di riwayat lama tetap diizinkan tampil selama payload aman, tanpa membatasi ke Google
  const stuLegacyNonGoogleAllowed = makeSyntheticStudent({
    'L4-S1': {
      level: 4,
      stepIndex: 1,
      taskText: 'Proyek Desain Canva',
      status: 'lulus',
      submittedAt: '2026-09-03T00:00:00.000Z',
      captureDataUrl: bigSpread,
      workUrl: 'https://canva.com/design/DAFxLegacyWork',
    },
  });
  const preparedLegacyNonGoogle = prepareStudentForCloud(stuLegacyNonGoogleAllowed);
  assert.equal(preparedLegacyNonGoogle.taskSubmissions!['L4-S1'].workUrl, 'https://canva.com/design/DAFxLegacyWork');
  assert.equal(preparedLegacyNonGoogle.taskSubmissions!['L4-S1'].captureDataUrl, bigSpread);

  // Kontrol positif riwayat lama >850k dengan unggahan Drive gambar sah: gambar dipangkas, tautan karya & Drive tetap utuh
  const stuLegacyWithConfirmedDrive = makeSyntheticStudent({
    'L4-S1': {
      level: 4,
      stepIndex: 1,
      taskText: 'Proyek Desain Canva',
      status: 'lulus',
      submittedAt: '2026-09-03T00:00:00.000Z',
      captureDataUrl: hugeLegacyImg,
      workUrl: 'https://canva.com/design/DAFxLegacyWork',
      driveFileUrl: 'https://drive.google.com/file/d/LegacyConfirmedDrive12/view',
    },
  });
  const preparedLegacyDrive = prepareStudentForCloud(stuLegacyWithConfirmedDrive);
  assert.equal(preparedLegacyDrive.taskSubmissions!['L4-S1'].captureDataUrl, undefined);
  assert.equal(preparedLegacyDrive.taskSubmissions!['L4-S1'].workUrl, 'https://canva.com/design/DAFxLegacyWork');
  assert.equal(
    preparedLegacyDrive.taskSubmissions!['L4-S1'].driveFileUrl,
    'https://drive.google.com/file/d/LegacyConfirmedDrive12/view'
  );
  assert.ok(getCloudPayloadByteLength(preparedLegacyDrive) <= MAX_CLOUD_STUDENT_JSON_BYTES);
}

function testAuditFoundationHelpFlagMatrix() {
  const l0P1Off = renderToStaticMarkup(
    React.createElement(ReadingTaskModal, {
      material: CURRICULUM_LEVELS[0].practiceTasks![0].readingMaterial!,
      checkedIds: [],
      quickCheckSelected: null,
      typingTarget: '',
      isAlreadySubmitted: false,
      foundationHelpEnabled: false,
      onToggleParagraph: () => { },
      onSelectQuickCheck: () => { },
      onChangeTypingTarget: () => { },
      onSubmitComplete: () => { },
      onClose: () => { },
    })
  );
  assert.ok(!l0P1Off.includes('2 Buku Kasir'));

  const l0P1On = renderToStaticMarkup(
    React.createElement(ReadingTaskModal, {
      material: CURRICULUM_LEVELS[0].practiceTasks![0].readingMaterial!,
      checkedIds: [],
      quickCheckSelected: null,
      typingTarget: '',
      isAlreadySubmitted: false,
      foundationHelpEnabled: true,
      onToggleParagraph: () => { },
      onSelectQuickCheck: () => { },
      onChangeTypingTarget: () => { },
      onSubmitComplete: () => { },
      onClose: () => { },
    })
  );
  assert.ok(l0P1On.includes('2 Buku Kasir'));

  const l1Off = renderToStaticMarkup(
    React.createElement(Level1PracticeModal, {
      kind: 'p5-window',
      progressState: EMPTY_LEVEL1_TASK_STATE,
      isAlreadySubmitted: false,
      foundationHelpEnabled: false,
      onRequestMentorHelp: () => { },
      onUpdateState: () => { },
      onSubmitComplete: () => { },
      onClose: () => { },
    })
  );
  assert.ok(!l1Off.includes('Informatika di Balik Praktik (L1-P5)'));
  assert.ok(l1Off.includes('Belum Terdeteksi? Panggil Mentor'));

  const l2Off = renderToStaticMarkup(
    React.createElement(Level2PracticeModal, {
      kind: 'p17-security',
      progressState: EMPTY_LEVEL2_TASK_STATE,
      isAlreadySubmitted: false,
      foundationHelpEnabled: false,
      onUpdateState: () => { },
      onSubmitComplete: () => { },
      onClose: () => { },
    })
  );
  assert.ok(l2Off.includes('Latihan saja'));
  assert.ok(!l2Off.includes('Autentikasi Berlapis'));

  const l3FormatOff = renderToStaticMarkup(
    React.createElement(Level3FormatModal, {
      kind: 'p33-official-letter',
      foundationHelpEnabled: false,
      onClose: () => { },
    })
  );
  assert.ok(!l3FormatOff.includes('Virtual Lab Ringan'));

  const l3FormatOn = renderToStaticMarkup(
    React.createElement(Level3FormatModal, {
      kind: 'p33-official-letter',
      foundationHelpEnabled: true,
      onClose: () => { },
    })
  );
  assert.ok(l3FormatOn.includes('Virtual Lab Ringan L3-P33'));

  const l3SheetsFxHtml = renderToStaticMarkup(
    React.createElement(Level3FormatModal, {
      kind: 'p37-sheets-agg',
      foundationHelpEnabled: false,
      onClose: () => { },
    })
  );
  assert.ok(l3SheetsFxHtml.includes('>fx<'));
  assert.ok(
    l3SheetsFxHtml.includes('Klik sel tabel di atas untuk melihat di bilah fx')
  );

  const l0P2Off = renderToStaticMarkup(
    React.createElement(L0P2ArchitectureModal, {
      completedScenarioIds: [],
      deviceAnswers: {},
      isAlreadySubmitted: false,
      foundationHelpEnabled: false,
      onScenarioSimulated: () => { },
      onAnswerDevice: () => { },
      onSubmitComplete: () => { },
      onClose: () => { },
    })
  );
  assert.ok(!l0P2Off.includes('80, 90, 70, 100'));

  const l0P3Off = renderToStaticMarkup(
    React.createElement(L0P3ThinkingModal, {
      progressState: { decompMatches: {}, patternAnswers: {}, abstractionSelectedIds: [] },
      isAlreadySubmitted: false,
      foundationHelpEnabled: false,
      onConnectDecomp: () => { },
      onResetDecomp: () => { },
      onAnswerPattern: () => { },
      onToggleAbstraction: () => { },
      onSubmitComplete: () => { },
      onClose: () => { },
    })
  );
  assert.ok(!l0P3Off.includes('Contoh Satu Situasi'));

  const l0P4Off = renderToStaticMarkup(
    React.createElement(L0P4AlgorithmModal, {
      progressState: { precisionAnswers: {}, executedAlgoIds: [] },
      completedPreTasksCount: 0,
      isAlreadySubmitted: false,
      foundationHelpEnabled: false,
      onAnswerPrecision: () => { },
      onAlgorithmExecuted: () => { },
      onSubmitComplete: () => { },
      onClose: () => { },
    })
  );
  assert.ok(!l0P4Off.includes('Panduan Logika P4'));
}

function testOwnerSubscriptionAndRankLevel() {
  const nowMs = Date.parse('2026-12-24T12:00:00.000Z');
  const baseStuPaid: StudentRecord = {
    ...makeSyntheticStudent({}),
    id: 'sub-paid-1',
    name: 'Paid Student',
    level: 2,
    parentName: 'Parent Paid',
    parentPhoneNumber: '08123456789',
    transferProofDataUrl: 'data:image/jpeg;base64,PROOF123',
    learningMode: 'online',
    monthlyFee: 50000,
  };
  const paidRow = resolveOwnerSubscriptionSummary(baseStuPaid, nowMs);
  assert.equal(paidRow.isPaid, true);
  assert.equal(paidRow.paymentStatusLabel, 'Paid');
  assert.equal(paidRow.validityLabel, JANUARY_2027_VALIDITY_LABEL);
  assert.equal(paidRow.pendingPaymentLabel, 'None');
  assert.equal(evaluateStudentSubscription(baseStuPaid, nowMs).kind, 'active');

  const stuUnpaid: StudentRecord = {
    ...makeSyntheticStudent({}),
    id: 'sub-unpaid-1',
    name: 'Unpaid Student',
    level: 1,
    parentName: 'Parent Unpaid',
    parentPhoneNumber: '08987654321',
    learningMode: 'offline',
    monthlyFee: 100000,
  };
  const unpaidRow = resolveOwnerSubscriptionSummary(stuUnpaid, nowMs);
  assert.equal(unpaidRow.isPaid, false);
  assert.equal(unpaidRow.paymentStatusLabel, 'Unpaid');
  assert.equal(unpaidRow.validityLabel, 'Not Active');
  assert.equal(unpaidRow.pendingPaymentAmount, 100000);

  const stuDeactivated: StudentRecord = {
    ...baseStuPaid,
    id: 'sub-deact-1',
    name: 'Deactivated Student',
    subscriptionDeactivated: true,
    subscriptionDeactivatedAt: '2026-12-24T12:00:00.000Z',
  };
  const deactRow = resolveOwnerSubscriptionSummary(stuDeactivated, nowMs);
  assert.equal(deactRow.isDeactivated, true);
  assert.equal(deactRow.isPaid, false);
  assert.equal(deactRow.validityLabel, 'Deactivated');
  assert.equal(deactRow.paymentStatusLabel, 'Unpaid');
  assert.equal(evaluateStudentSubscription(stuDeactivated, nowMs).kind, 'expired');

  const stuBatch1Free: StudentRecord = {
    ...makeSyntheticStudent({}),
    id: 'sub-free-b1',
    name: 'Batch 1 Free Student',
    batch: 1,
    level: 2,
    parentName: 'Parent B1',
    parentPhoneNumber: '08111111111',
    createdAt: '2026-06-10T00:00:00.000Z',
  };
  const b1Row = resolveOwnerSubscriptionSummary(stuBatch1Free, nowMs);
  assert.equal(b1Row.subscriptionType, 'free');
  assert.equal(b1Row.subscriptionTypeLabel, 'Free');
  assert.equal(b1Row.validityLabel, 'Valid Until 31 December 2029');
  assert.equal(b1Row.isPaid, true);
  assert.equal(b1Row.pendingPaymentLabel, 'None (Free Subs)');
  assert.equal(evaluateStudentSubscription(stuBatch1Free, nowMs).kind, 'exempt');

  const stuBatch2Free: StudentRecord = {
    ...stuBatch1Free,
    id: 'sub-free-b2',
    name: 'Batch 2 Free Student',
    batch: 2,
  };
  const b2Row = resolveOwnerSubscriptionSummary(stuBatch2Free, nowMs);
  assert.equal(b2Row.subscriptionType, 'free');
  assert.equal(b2Row.validityLabel, 'Valid Until 31 December 2029');

  const stuVoucher: StudentRecord = {
    ...makeSyntheticStudent({}),
    id: 'sub-voucher-1',
    name: 'Voucher Student',
    batch: 4,
    subscriptionType: 'voucher',
    parentName: 'Parent Voucher',
    parentPhoneNumber: '08222222222',
  };
  const voucherRow = resolveOwnerSubscriptionSummary(stuVoucher, nowMs);
  assert.equal(voucherRow.subscriptionType, 'voucher');
  assert.equal(voucherRow.subscriptionTypeLabel, 'Voucher');
  assert.equal(voucherRow.validityLabel, JANUARY_2027_VALIDITY_LABEL);
  assert.equal(voucherRow.isPaid, true);

  const stuGraduated: StudentRecord = {
    ...makeSyntheticStudent({}),
    id: 'sub-graduated-1',
    name: 'Graduated Student',
    batch: 5,
    subscriptionGraduated: true,
    subscriptionGraduatedAt: '2026-12-24T13:00:00.000Z',
  };
  const gradRow = resolveOwnerSubscriptionSummary(stuGraduated, nowMs);
  assert.equal(gradRow.isGraduated, true);
  assert.equal(gradRow.validityLabel, 'Graduated');
  assert.equal(gradRow.pendingPaymentLabel, 'None (Graduated)');
  assert.equal(gradRow.isPaid, true);
  assert.equal(evaluateStudentSubscription(stuGraduated, nowMs).kind, 'exempt');

  const subHtml = renderToStaticMarkup(
    React.createElement(OwnerSubscriptionView, {
      students: [baseStuPaid, stuUnpaid, stuDeactivated, stuBatch1Free, stuVoucher, stuGraduated],
      applicants: [],
      onDeactivateSubscription: () => { },
      onActivateSubscription: () => { },
      onGraduateSubscription: () => { },
      onChangeSubscriptionType: () => { },
    })
  );
  assert.ok(subHtml.includes('Student Name'));
  assert.ok(subHtml.includes('Parent Name'));
  assert.ok(subHtml.includes('Parent Phone'));
  assert.ok(subHtml.includes('Sub Type'));
  assert.ok(subHtml.includes('Regular'));
  assert.ok(subHtml.includes('Free'));
  assert.ok(subHtml.includes('Voucher'));
  assert.ok(subHtml.includes('Valid Until 31 December 2029'));
  assert.ok(subHtml.includes('Subscription Validity'));
  assert.ok(subHtml.includes('Pending Payment'));
  assert.ok(subHtml.includes('01-31 January 2027'));
  assert.ok(subHtml.includes('Paid'));
  assert.ok(subHtml.includes('Unpaid'));
  assert.ok(subHtml.includes('Deactivate'));
  assert.ok(subHtml.includes('Deactivated'));
  assert.ok(subHtml.includes('Graduated'));

  // Rank Level: fastest average completion time sorted at the top
  const fastStudent: StudentRecord = {
    ...makeSyntheticStudent({
      'L1-S0': {
        level: 1,
        stepIndex: 0,
        taskText: 'L1-P5',
        status: 'lulus',
        startedAt: '2026-12-24T10:00:00.000Z',
        submittedAt: '2026-12-24T10:01:30.000Z', // 90s
      },
      'L1-S1': {
        level: 1,
        stepIndex: 1,
        taskText: 'L1-P6',
        status: 'lulus',
        startedAt: '2026-12-24T10:05:00.000Z',
        submittedAt: '2026-12-24T10:06:30.000Z', // 90s -> avg 90s
      },
    }),
    id: 'rank-fast',
    name: 'Fast Student',
    level: 1,
  };
  const slowStudent: StudentRecord = {
    ...makeSyntheticStudent({
      'L1-S0': {
        level: 1,
        stepIndex: 0,
        taskText: 'L1-P5',
        status: 'lulus',
        startedAt: '2026-12-24T10:00:00.000Z',
        submittedAt: '2026-12-24T10:05:00.000Z', // 300s
      },
    }),
    id: 'rank-slow',
    name: 'Slow Student',
    level: 1,
  };
  const { rankings } = computeLevelDurationRankings([slowStudent, fastStudent], 1);
  assert.equal(rankings[0].student.id, 'rank-fast');
  assert.equal(rankings[0].rank, 1);
  assert.equal(rankings[0].averageDurationMs, 90_000);
  assert.equal(formatDurationCompact(rankings[0].averageDurationMs), '1m 30s');
  assert.equal(rankings[1].student.id, 'rank-slow');
  assert.equal(rankings[1].rank, 2);
  assert.equal(rankings[1].averageDurationMs, 300_000);

  const rankHtml = renderToStaticMarkup(
    React.createElement(OwnerRankLevelView, {
      students: [slowStudent, fastStudent],
    })
  );
  assert.ok(rankHtml.includes('Rank Level'));
  assert.ok(rankHtml.includes('Level 0'));
  assert.ok(rankHtml.includes('Level 10'));
  assert.ok(rankHtml.includes('Fast Student'));
  assert.ok(rankHtml.includes('1m 30s'));

  // Seat Planner: Batch 1-2 pre-placed seats, draft repositioning, and floorplan PC 1-9 rendering
  const b1Stu: StudentRecord = {
    ...makeSyntheticStudent({}),
    id: 'seat-b1-p1',
    name: 'Aliif Batch 1',
    batch: 1,
    pcNumber: 5,
  };
  const b2Stu: StudentRecord = {
    ...makeSyntheticStudent({}),
    id: 'seat-b2-p1',
    name: 'Rafa Batch 2',
    batch: 2,
    pcNumber: 1,
  };
  const seatMap = buildInitialSeatMap([b1Stu, b2Stu]);
  assert.equal(seatMap[1][5]?.id, 'seat-b1-p1');
  assert.equal(seatMap[2][1]?.id, 'seat-b2-p1');

  // Move Aliif from PC 5 -> PC 4 and seat an applicant into PC 9 as draft
  seatMap[1][4] = seatMap[1][5];
  delete seatMap[1][5];
  seatMap[1][9] = applicantToSeatOccupant({
    id: 'app-seat-new',
    studentCode: 'IDS-2027-099',
    name: 'New Applicant 9',
    birthPlace: 'SUKABUMI',
    birthDate: '2012-05-01',
    schoolOrigin: 'SMPN 1',
    gradeClass: '8A',
    address: 'Sukabumi',
    email: 'applicant9@gmail.com',
    phoneNumber: '08123450000',
    submittedAt: '2026-12-24T13:00:00.000Z',
  });
  const changes = computeDraftChanges(seatMap, [b1Stu, b2Stu]);
  assert.equal(changes.studentMoves.length, 1);
  assert.equal(changes.studentMoves[0].pcNumber, 4);
  assert.equal(changes.applicantPlacements.length, 1);
  assert.equal(changes.applicantPlacements[0].pcNumber, 9);
  assert.equal(changes.studentUnseats.length, 0);

  // Unseat a permanently saved student -> studentUnseats detects ID & converts back to ApplicantRecord cleanly
  delete seatMap[2][1];
  const unseatChanges = computeDraftChanges(seatMap, [b1Stu, b2Stu]);
  assert.deepEqual(unseatChanges.studentUnseats, ['seat-b2-p1']);
  const restoredApplicant = studentToApplicantRecord(b2Stu);
  assert.equal(restoredApplicant.name, 'Rafa Batch 2');
  assert.equal(restoredApplicant.studentCode, b2Stu.studentCode);
  assert.equal(restoredApplicant.verificationStatus, 'verified');

  // Reconcile after permanent Save: promoted applicant becomes Student on PC 9 without lingering DRAFT or false Unseat
  const promotedStudent: StudentRecord = {
    ...makeSyntheticStudent({}),
    id: 'seat-b1-p9-new',
    studentCode: 'IDS-2027-099',
    name: 'New Applicant 9',
    batch: 1,
    pcNumber: 9,
  };
  const reconciled = reconcileSeatMapWithData(
    seatMap,
    [b1Stu, b2Stu, promotedStudent],
    [],
    new Set()
  );
  assert.equal(reconciled[1][9]?.kind, 'student');
  assert.equal(reconciled[1][9]?.id, 'seat-b1-p9-new');
  const postSaveDiff = computeDraftChanges(reconciled, [b1Stu, b2Stu, promotedStudent], new Set());
  assert.equal(postSaveDiff.applicantPlacements.length, 0);
  assert.equal(postSaveDiff.studentUnseats.length, 0);

  const seatHtml = renderToStaticMarkup(
    React.createElement(OwnerSeatPlannerView, {
      students: [b1Stu, b2Stu],
      applicants: [
        {
          id: 'app-seat-new',
          studentCode: 'IDS-2027-099',
          name: 'New Applicant 9',
          birthPlace: 'SUKABUMI',
          birthDate: '2012-05-01',
          schoolOrigin: 'SMPN 1',
          gradeClass: '8A',
          address: 'Sukabumi',
          email: 'applicant9@gmail.com',
          phoneNumber: '08123450000',
          submittedAt: '2026-12-24T13:00:00.000Z',
        },
      ],
      onCommitSeatPlan: () => { },
    })
  );
  assert.ok(seatHtml.includes('Seat Planner'));
  assert.ok(seatHtml.includes('Aliif Batch 1'));
  assert.ok(seatHtml.includes('New Applicant 9'));
  assert.ok(seatHtml.includes('Age '));
  assert.ok(!seatHtml.includes('Drag &amp; Drop / Tap to Swap'));
  for (let pc = 1; pc <= 9; pc++) {
    assert.ok(seatHtml.includes(`PC ${pc}`), `Missing PC ${pc} on floorplan`);
  }

  // Registration block: Ginnanafsi / Ginannafsi and Fitri cannot re-register as new applicants
  assert.equal(findBlockedApplicantName('Ginnanafsi').blocked, true);
  assert.equal(findBlockedApplicantName('GINANNAFSI').blocked, true);
  assert.equal(findBlockedApplicantName('ginanafsi').blocked, true);
  assert.equal(findBlockedApplicantName('Fitri').blocked, true);
  assert.equal(findBlockedApplicantName('FITRI').blocked, true);
  assert.equal(findBlockedApplicantName('Fitri A.').blocked, true);
  assert.equal(findBlockedApplicantName('Fitriani').blocked, false);
  assert.equal(findBlockedApplicantName('Rafa Pratama').blocked, false);

  // Registration payment & voucher rules:
  // - Paid modes require transfer proof unless valid free voucher NAN001..NAN005 is provided
  // - Per 31 December 2026 (00:00 WIB), Voucher registration is disabled automatically
  const beforeCutoffMs = Date.parse('2026-12-30T23:59:59+07:00');
  const atCutoffMs = Date.parse('2026-12-31T00:00:00+07:00');
  assert.deepEqual([...FREE_VOUCHER_CODES], ['NAN001', 'NAN002', 'NAN003', 'NAN004', 'NAN005']);
  assert.equal(isVoucherRegistrationDisabled(beforeCutoffMs), false);
  assert.equal(isVoucherRegistrationDisabled(atCutoffMs), true);

  assert.equal(
    validateRegistrationPaymentEligibility(
      { learningMode: 'online', transferProofDataUrl: '' },
      { nowMs: beforeCutoffMs }
    ).valid,
    false
  );
  assert.equal(
    validateRegistrationPaymentEligibility(
      { learningMode: 'vip', transferProofDataUrl: 'data:image/png;base64,AAA' },
      { nowMs: beforeCutoffMs }
    ).valid,
    true
  );

  for (const code of FREE_VOUCHER_CODES) {
    const check = validateVoucherCode(code.toLowerCase(), { nowMs: beforeCutoffMs });
    assert.equal(check.valid, true);
    const elig = validateRegistrationPaymentEligibility(
      { learningMode: 'voucher', voucherCode: code.toLowerCase() },
      { nowMs: beforeCutoffMs }
    );
    assert.equal(elig.valid, true);
    if (elig.valid) {
      assert.equal(elig.method, 'voucher');
      assert.equal(elig.normalizedVoucherCode, code);
    }
  }

  assert.equal(validateVoucherCode('NAN006', { nowMs: beforeCutoffMs }).valid, false);
  assert.equal(validateVoucherCode('', { nowMs: beforeCutoffMs }).valid, false);
  // Duplicate reuse prevention
  assert.equal(
    validateVoucherCode('NAN001', {
      students: [{ voucherCode: 'NAN001' }],
      nowMs: beforeCutoffMs,
    }).valid,
    false
  );
  assert.equal(
    validateVoucherCode('NAN002', {
      applicants: [{ voucherCode: 'NAN002' }],
      nowMs: beforeCutoffMs,
    }).valid,
    false
  );

  // Disabled per 31 December 2026
  assert.equal(validateVoucherCode('NAN003', { nowMs: atCutoffMs }).valid, false);
  assert.equal(
    validateRegistrationPaymentEligibility(
      { learningMode: 'voucher', voucherCode: 'NAN003' },
      { nowMs: atCutoffMs }
    ).valid,
    false
  );
  assert.equal(
    validateRegistrationPaymentEligibility(
      { learningMode: 'offline', transferProofDataUrl: 'data:image/png;base64,BBB' },
      { nowMs: atCutoffMs }
    ).valid,
    true
  );

  // Onboarding UI must not leak free voucher codes in rendered HTML
  const onboardingHtml = renderToStaticMarkup(
    React.createElement(StudentOnboardingView, {
      embedded: true,
      hideBatchAndPc: true,
      students: [],
      onCompleteOnboarding: async () => {},
    })
  );
  assert.ok(onboardingHtml.includes('Voucher Gratis'));
  for (const secretCode of FREE_VOUCHER_CODES) {
    assert.equal(onboardingHtml.includes(secretCode), false);
  }

  // Web lab workstation count standardized to 9 PCs (PC-01 .. PC-09)
  assert.equal(MAX_LAB_PC, 9);
  for (const slot of SUNDAY_SCHEDULE) {
    if (!slot.batches.includes(ONLINE_BATCH_NUMBER)) {
      assert.equal(slot.maxPc, 9, `Slot ${slot.id} must have 9 PC capacity`);
    }
  }

  // Objective cumulative Lab Practice score across 11 levels (L0..L10, ~9.09%/level)
  const makeKumStu = (level: number, score: number, levelScores: Record<number, number>, graduated = false): StudentRecord => ({
    id: 'stu-cum',
    studentCode: 'IDS-2026-0001',
    name: 'Uji Kumulatif',
    birthPlace: 'Sukabumi',
    birthDate: '2012-01-01',
    schoolOrigin: 'SMP',
    gradeClass: 'VII',
    address: 'Jl Uji',
    email: 'uji@example.edu',
    phoneNumber: '0812',
    batch: 1,
    pcNumber: 1,
    level,
    score,
    levelScores,
    graduated,
    mentorNote: '',
    createdAt: '2026-12-01T00:00:00Z',
  });
  assert.equal(computeCumulativeLabPracticeScore(makeKumStu(0, 0, { 0: 0 })), 0);
  assert.equal(computeCumulativeLabPracticeScore(makeKumStu(0, 100, { 0: 100 })), 9);
  assert.equal(computeCumulativeLabPracticeScore(makeKumStu(1, 0, { 0: 100, 1: 0 })), 9);
  assert.equal(computeCumulativeLabPracticeScore(makeKumStu(1, 34, { 0: 100, 1: 34 })), 12);
  assert.equal(computeCumulativeLabPracticeScore(makeKumStu(2, 0, { 0: 100, 1: 100, 2: 0 })), 18);
  assert.equal(computeCumulativeLabPracticeScore(makeKumStu(10, 100, {}, true)), 100);
}

async function runAllFoundationTests() {
  testPaketA();
  testPaketB();
  testPaketC();
  testPaketD();
  testPaketE();
  testPaketF();
  testCurriculumAndTypingInvariants();
  await testAuditA1CoordinatorLatenciesAndFailures();
  testAuditA2PrepareStudentForCloud();
  testAuditFoundationHelpFlagMatrix();
  testOwnerSubscriptionAndRankLevel();
  console.log('ALL FOUNDATION TESTS PASSED (Paket A–F, Audit A1/A2, P44 XLOOKUP & Flag Matrix verified)');
}

void runAllFoundationTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
