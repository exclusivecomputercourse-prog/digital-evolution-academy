import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  ACCELERATE_TIERS,
  ACCELERATE_TIER_COUNT,
  accelerateTierToCertificateLevelMeta,
  computeAccelerateSummary,
  isTierUnlockedForStudent,
  normalizeAccelerateProgress,
  resolveStudentLearningTrack,
} from '../src/data/accelerateData';
import { PASSING_SCORE_THRESHOLD } from '../src/data/mockData';
import {
  CloudPayloadTooLargeError,
  MAX_CLOUD_STUDENT_JSON_BYTES,
  getCloudPayloadByteLength,
  prepareStudentForCloud,
} from '../src/services/firestoreSync';
import {
  applyAccelerateTierGradeToStudent,
  buildStudentAccelerateSubmissionPatch,
  computeSequentialAccelerateState,
  executeAccelerateSubmission,
  hasAccelerateTierValidProof,
  validateAccelerateEvidenceUrl,
  validateAccelerateTierGrading,
} from '../src/utils/accelerateLogic';
import {
  loadAccelerateTierDraft,
  saveAccelerateTierDraft,
} from '../src/utils/accelerateDraftStorage';
import { AccelerateDashboardView } from '../src/components/AccelerateDashboardView';
import { AccelerateWorkspaceView } from '../src/components/AccelerateWorkspaceView';
import { AccelerateVipDashboardView } from '../src/components/AccelerateVipDashboardView';
import { AccelerateVipWorkspaceView } from '../src/components/AccelerateVipWorkspaceView';
import { OwnerSeatPlannerView } from '../src/components/OwnerSeatPlannerView';
import { OwnerModulVipView } from '../src/components/OwnerModulVipView';
import {
  applyModulVipCompetenciesToLevelMeta,
  buildVipCertificateLevelMeta,
  getModulVipEligibleStudents,
  isModulVipEligibleStudent,
} from '../src/utils/modulVipCompetencies';
import { LoginView } from '../src/components/LoginView';
import { LabSidebar } from '../src/components/LabSidebar';
import { AccelerateTypingView } from '../src/components/AccelerateTypingView';
import {
  computeStudentAttendance,
  recordStudentLoginAttendance,
  recordStudentTaskAttendance,
} from '../src/utils/taskStatus';
import {
  MODUL_VIP_CURRICULUM_ITEMS,
  MODUL_VIP_DAFTAR_TUGAS_ITEMS,
  MODUL_VIP_HEADERS,
  MODUL_VIP_LATIHAN_GUIDES,
  MODUL_VIP_RUBRIK_ITEMS,
  MODUL_VIP_SIMULASI_ITEMS,
  MODUL_VIP_TEACHING_STAGES,
} from '../src/data/modulVipCurriculumData';
import { ScreenTimeStatusAndOverlay } from '../src/components/StudentSecurityGuards';
import { StudentPreviewBanner } from '../src/components/StudentPreviewBanner';
import {
  buildPreviewAuthUser,
  cloneStudentForPreview,
  shouldBypassCloudAssessmentWrite,
} from '../src/utils/previewStudent';
import {
  buildInitialSeatMap,
  checkVipMultiBatchAvailability,
  computeDraftChanges,
  resolveSeatTrackTheme,
  studentToSeatOccupant,
} from '../src/utils/seatPlanner';
import {
  DEFAULT_VIP_SCREEN_TIME_SETTINGS,
  advanceScreenTimeTick,
  dismissScreenTimeMilestone,
  getActiveBreakReminderMilestone,
  getVipScreenTimePresetConfig,
  readScreenTimeRecord,
} from '../src/utils/screenTimeGuard';
import { StudentDashboardView } from '../src/components/StudentDashboardView';
import { CertificatesView } from '../src/components/CertificatesView';
import {
  ACCELERATE_VIP_MODULES,
  VIP_FINAL_RUBRIC,
  VIP_SYLLABUS_24,
  isVipModuleUnlockedForStudent,
  normalizeVipProgress,
} from '../src/data/accelerateVipData';
import {
  applyVipModuleGradeToStudent,
  executeVipSubmission,
  validateVipEvidenceUrl,
  validateVipModuleGrading,
} from '../src/utils/accelerateVipLogic';
import { getLocalDateKey } from '../src/utils/taskStatus';
import type { StorageLike } from '../src/utils/projectDraftStorage';
import {
  ECC_EQUIPMENT_SIMULATIONS,
  ECC_PROTOTYPE_SIMULATIONS,
} from '../src/data/eccEquipmentSimulations';
import {
  ECC_SUPPLEMENTARY_GROUPS,
  ECC_SUPPLEMENTARY_LESSONS,
} from '../src/data/eccSupplementaryData';
import { resolveProgressiveTypingLevel } from '../src/data/typingData';
import { EccQuickGuideModal } from '../src/components/EccQuickGuideModal';
import type {
  AccelerateTierNumber,
  AccelerateVipModuleNumber,
  AuthUser,
  StudentRecord,
} from '../src/types/lms';

function createMemoryStorage(options?: { failSet?: boolean }): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => {
      if (options?.failSet) throw new Error('QuotaExceededError');
      store.set(k, v);
    },
    removeItem: (k) => {
      store.delete(k);
    },
  };
}

function makeSyntheticStudent(overrides?: Partial<StudentRecord>): StudentRecord {
  return {
    id: 'stu-syn-accel-1',
    studentCode: 'IDS-2026-9901',
    name: 'Siswa Sintetis SMA',
    birthPlace: 'Sukabumi',
    birthDate: '2008-06-15',
    parentName: 'Orang Tua Sintetis',
    parentPhoneNumber: '081200000001',
    schoolOrigin: 'SMAN 1 SINTETIS',
    gradeClass: 'XII',
    address: 'Jl. Uji Sintetis No. 1',
    email: 'sintetis.sma@example.edu',
    phoneNumber: '081200000002',
    batch: 6,
    pcNumber: 4,
    level: 2,
    score: 88,
    levelScores: { 0: 94, 1: 92, 2: 88 },
    mentorNote: 'Akun sintetis pengujian regresi Accelerate.',
    bestTypingWpm: 31,
    bestTypingScore: 92,
    typingCompletedKeys: ['L0-S0', 'ACCEL-T1-10M'],
    learningMode: 'vip',
    learningTrack: 'accelerate',
    createdAt: '2026-01-10T00:00:00.000Z',
    ...overrides,
  };
}

const VALID_URLS: Record<AccelerateTierNumber, string> = {
  1: 'https://docs.google.com/document/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit',
  2: 'https://docs.google.com/spreadsheets/d/1ZyXwVuTsRqPoNmLkJiHgFeDcBa/edit',
  3: 'https://docs.google.com/presentation/d/1PqRsTuVwXyZaBcDeFgHiJkLmNo/edit',
  4: 'https://docs.google.com/forms/d/e/1FAIpQLSeSyntheticFormId12345/viewform',
};

// ============================================================================
// SCENARIO A — PENILAIAN & KELULUSAN (PAKET A)
// ============================================================================
function testScenarioAAssessmentAndGraduation() {
  // 1. Fresh student only has access to Tier 1; Tiers 2..4 locked
  const fresh = makeSyntheticStudent({ accelerateProgress: undefined });
  const freshProg = normalizeAccelerateProgress(fresh);
  assert.equal(isTierUnlockedForStudent(1, freshProg), true);
  assert.equal(isTierUnlockedForStudent(2, freshProg), false);
  assert.equal(isTierUnlockedForStudent(3, freshProg), false);
  assert.equal(isTierUnlockedForStudent(4, freshProg), false);

  // 2. Inflated activeTier stored in DB must NOT unlock Tier 2..4 without passing prior tiers
  const inflated = makeSyntheticStudent({
    accelerateProgress: {
      activeTier: 4,
      graduated: true,
      tiers: {},
    },
  });
  const inflatedProg = normalizeAccelerateProgress(inflated);
  assert.equal(inflatedProg.activeTier, 1);
  assert.equal(inflatedProg.graduated, false);
  assert.equal(isTierUnlockedForStudent(2, inflatedProg), false);
  assert.equal(isTierUnlockedForStudent(4, inflatedProg), false);

  // 3. Cannot pass Tier 4 directly before passing Tiers 1..3
  const withTier4Only = makeSyntheticStudent({
    accelerateProgress: {
      activeTier: 1,
      tiers: {
        4: {
          tier: 4,
          status: 'submitted',
          workUrl: VALID_URLS[4],
          submittedAt: '2026-02-01T10:00:00.000Z',
        },
      },
    },
  });
  const skipT4Res = applyAccelerateTierGradeToStudent(withTier4Only, 4, {
    scoreInput: 98,
    pass: true,
    mentorReviewed: true,
  });
  assert.equal(skipT4Res.ok, false);

  // 4. Empty score rejected; 0, 25, 89 rejected for Pass & Issue Cert and preserved verbatim on Save
  const withT1Submitted = makeSyntheticStudent({
    accelerateProgress: {
      activeTier: 1,
      tiers: {
        1: {
          tier: 1,
          status: 'submitted',
          syncStatus: 'synced',
          workUrl: VALID_URLS[1],
          submittedAt: '2026-02-01T10:00:00.000Z',
        },
      },
    },
  });

  const emptyGrade = validateAccelerateTierGrading(
    withT1Submitted.accelerateProgress!,
    1,
    { scoreInput: '', pass: true, mentorReviewed: true }
  );
  assert.equal(emptyGrade.valid, false);

  const over100 = validateAccelerateTierGrading(
    withT1Submitted.accelerateProgress!,
    1,
    { scoreInput: 105, pass: false }
  );
  assert.equal(over100.valid, false);

  const belowZero = validateAccelerateTierGrading(
    withT1Submitted.accelerateProgress!,
    1,
    { scoreInput: -1, pass: false }
  );
  assert.equal(belowZero.valid, false);

  for (const exactLowScore of [0, 25, 89]) {
    const passAttempt = applyAccelerateTierGradeToStudent(withT1Submitted, 1, {
      scoreInput: exactLowScore,
      pass: true,
      mentorReviewed: true,
    });
    assert.equal(
      passAttempt.ok,
      false,
      `Score ${exactLowScore} must not pass Tier 1`
    );

    const saveAttempt = applyAccelerateTierGradeToStudent(withT1Submitted, 1, {
      scoreInput: exactLowScore,
      pass: false,
      mentorReviewed: true,
      feedback: `Skor ${exactLowScore}%`,
    });
    assert.equal(saveAttempt.ok, true);
    assert.equal(
      saveAttempt.updatedStudent.accelerateProgress?.tiers[1]?.score,
      exactLowScore,
      `Score ${exactLowScore} must remain exact without inflation to 90/95`
    );
    assert.notEqual(
      saveAttempt.updatedStudent.accelerateProgress?.tiers[1]?.status,
      'passed'
    );
  }

  // 5. Pass rejected if mentorReviewed !== true or if syncStatus === 'sync_failed'
  const unreviewedPass = applyAccelerateTierGradeToStudent(withT1Submitted, 1, {
    scoreInput: 91,
    pass: true,
    mentorReviewed: false,
  });
  assert.equal(unreviewedPass.ok, false);

  const failedSyncStudent = makeSyntheticStudent({
    accelerateProgress: {
      activeTier: 1,
      tiers: {
        1: {
          tier: 1,
          status: 'submitted',
          syncStatus: 'sync_failed',
          workUrl: VALID_URLS[1],
          submittedAt: '2026-02-01T10:00:00.000Z',
        },
      },
    },
  });
  const blockedSyncPass = applyAccelerateTierGradeToStudent(failedSyncStudent, 1, {
    scoreInput: 92,
    pass: true,
    mentorReviewed: true,
  });
  assert.equal(blockedSyncPass.ok, false);

  // 6. Score 90 passes Tier 1 with exact score 90 preserved (never coerced to 95)
  const passT1 = applyAccelerateTierGradeToStudent(
    withT1Submitted,
    1,
    {
      scoreInput: 90,
      pass: true,
      mentorReviewed: true,
      mentorCriteriaChecked: ['t1-drive', 't1-cv', 't1-letter', 't1-pdf'],
      feedback: 'Lulus tepat standar 90%',
    },
    '2026-02-02T12:00:00.000Z'
  );
  assert.equal(passT1.ok, true);
  assert.equal(passT1.updatedStudent.accelerateProgress?.tiers[1]?.score, 90);
  assert.equal(
    passT1.updatedStudent.accelerateProgress?.tiers[1]?.verifiedSnapshot?.score,
    90
  );
  assert.equal(
    passT1.updatedStudent.accelerateProgress?.tiers[1]?.verifiedAt,
    '2026-02-02T12:00:00.000Z'
  );
  assert.equal(passT1.updatedStudent.accelerateProgress?.activeTier, 2);

  // 7. No duplicate certificates & summary preserves exact score
  const summary1 = computeAccelerateSummary(passT1.updatedStudent);
  assert.deepEqual(summary1.earnedCertificates, [1]);
  assert.equal(summary1.passedCount, 1);

  // 8. Grade correction below 90 on already-passed tier requires reason & revokes pass cleanly
  const missingReasonCorr = applyAccelerateTierGradeToStudent(
    passT1.updatedStudent,
    1,
    { scoreInput: 85, pass: false, mentorReviewed: true }
  );
  assert.equal(missingReasonCorr.ok, false);

  const validRevokeCorr = applyAccelerateTierGradeToStudent(
    passT1.updatedStudent,
    1,
    {
      scoreInput: 85,
      pass: false,
      mentorReviewed: true,
      correctionReason: 'Format surat belum sesuai standar ATS setelah audit ulang',
    },
    '2026-02-03T09:00:00.000Z'
  );
  assert.equal(validRevokeCorr.ok, true);
  assert.equal(
    validRevokeCorr.updatedStudent.accelerateProgress?.tiers[1]?.status,
    'needs_revision'
  );
  assert.equal(
    validRevokeCorr.updatedStudent.accelerateProgress?.tiers[1]?.score,
    85
  );
  assert.equal(
    validRevokeCorr.updatedStudent.accelerateProgress?.tiers[1]?.correctionHistory?.length,
    1
  );
  assert.deepEqual(
    computeAccelerateSummary(validRevokeCorr.updatedStudent).earnedCertificates,
    []
  );

  // 9. Post-pass student edit does NOT overwrite verifiedSnapshot or inherit passed onto revision
  const passedT1 = passT1.updatedStudent;
  const revisionPatch = buildStudentAccelerateSubmissionPatch({
    existingSub: passedT1.accelerateProgress!.tiers[1],
    tier: 1,
    workUrl: 'https://docs.google.com/document/d/1NewRevisedDocId99999/edit',
    secondaryUrl: '',
    notes: 'Revisi setelah lulus',
    checklistDone: ['t1-cv'],
    submitForReview: false,
    submissionId: 'rev-1',
    nowIso: '2026-02-05T10:00:00.000Z',
  });
  assert.equal(revisionPatch.status, 'passed');
  assert.equal(revisionPatch.verifiedSnapshot?.workUrl, VALID_URLS[1]);
  assert.equal(revisionPatch.revisionStatus, 'in_progress');
  assert.equal(
    revisionPatch.revisionWorkUrl,
    'https://docs.google.com/document/d/1NewRevisedDocId99999/edit'
  );

  // 10. Pass all 4 sequential tiers -> Graduation + 4 unique certificates
  let stuAll = passedT1;
  for (const tierNum of [2, 3, 4] as AccelerateTierNumber[]) {
    const score = tierNum === 4 ? 100 : 91 + tierNum;
    const submittedStu: StudentRecord = {
      ...stuAll,
      accelerateProgress: {
        ...stuAll.accelerateProgress!,
        tiers: {
          ...stuAll.accelerateProgress!.tiers,
          [tierNum]: {
            tier: tierNum,
            status: 'submitted',
            syncStatus: 'synced',
            workUrl: VALID_URLS[tierNum],
            submittedAt: `2026-02-1${tierNum}T10:00:00.000Z`,
          },
        },
      },
    };
    const res = applyAccelerateTierGradeToStudent(
      submittedStu,
      tierNum,
      {
        scoreInput: score,
        pass: true,
        mentorReviewed: true,
      },
      `2026-02-1${tierNum}T15:00:00.000Z`
    );
    assert.equal(res.ok, true);
    stuAll = res.updatedStudent;
  }
  const finalSummary = computeAccelerateSummary(stuAll);
  assert.equal(finalSummary.isGraduated, true);
  assert.deepEqual(finalSummary.earnedCertificates, [1, 2, 3, 4]);
  assert.equal(stuAll.accelerateProgress?.tiers[4]?.score, 100);
}

// ============================================================================
// SCENARIO B — PENGUMPULAN BUKTI, VALIDASI URL & SINKRONISASI (PAKET B)
// ============================================================================
async function testScenarioBEvidenceAndSync() {
  // 1. Reject random text, non-HTTPS, fake domains, root homepages, and wrong doc types
  assert.equal(validateAccelerateEvidenceUrl('', 1, 'primary').valid, false);
  assert.equal(validateAccelerateEvidenceUrl('abcdefgh', 1, 'primary').valid, false);
  assert.equal(
    validateAccelerateEvidenceUrl('http://docs.google.com/document/d/1234567890ab/edit', 1, 'primary').valid,
    false
  );
  assert.equal(
    validateAccelerateEvidenceUrl('https://example.invalid/change', 1, 'primary').valid,
    false
  );
  assert.equal(
    validateAccelerateEvidenceUrl('https://example.invalid/change', 2, 'primary').valid,
    false
  );
  assert.equal(
    validateAccelerateEvidenceUrl('https://example.invalid/change', 3, 'primary').valid,
    false
  );
  assert.equal(
    validateAccelerateEvidenceUrl('https://example.invalid/change', 4, 'primary').valid,
    false
  );
  assert.equal(
    validateAccelerateEvidenceUrl('https://docs.google.com/', 1, 'primary').valid,
    false
  );
  assert.equal(
    validateAccelerateEvidenceUrl('https://docs.google.com/spreadsheets/', 2, 'primary').valid,
    false
  );

  // Cross-type mismatches
  assert.equal(validateAccelerateEvidenceUrl(VALID_URLS[2], 1, 'primary').valid, false);
  assert.equal(validateAccelerateEvidenceUrl(VALID_URLS[2], 1, 'secondary').valid, true);
  assert.equal(validateAccelerateEvidenceUrl(VALID_URLS[1], 2, 'primary').valid, false);
  assert.equal(validateAccelerateEvidenceUrl(VALID_URLS[4], 3, 'primary').valid, false);

  // Valid per-tier URLs accepted
  assert.equal(validateAccelerateEvidenceUrl(VALID_URLS[1], 1, 'primary').valid, true);
  assert.equal(validateAccelerateEvidenceUrl(VALID_URLS[2], 2, 'primary').valid, true);
  assert.equal(validateAccelerateEvidenceUrl(VALID_URLS[3], 3, 'primary').valid, true);
  assert.equal(validateAccelerateEvidenceUrl(VALID_URLS[4], 4, 'primary').valid, true);
  assert.equal(
    validateAccelerateEvidenceUrl('https://my-portfolio-app.vercel.app/project-1', 4, 'primary').valid,
    true
  );

  // Tier 2 screenshot-only without Sheets URL rejected
  assert.equal(
    hasAccelerateTierValidProof(
      {
        tier: 2,
        status: 'submitted',
        captureDataUrl: 'data:image/png;base64,iVBORw0KGgo=',
      },
      2
    ),
    false
  );

  // 2. Async latency matrix (100ms, 2200ms, 3000ms, 10000ms) + double-click guard + offline/failure + retry
  const store = createMemoryStorage();
  await Promise.all(
    [100, 2200, 3000, 10000].map(async (latencyMs) => {
      const stuId = `stu-lat-${latencyMs}`;
      const rev = 1;
      const res = await executeAccelerateSubmission({
        studentId: stuId,
        tier: 1,
        existingSub: undefined,
        workUrl: VALID_URLS[1],
        secondaryUrl: '',
        notes: `Latency test ${latencyMs}ms`,
        checklistDone: ['t1-drive'],
        submitForReview: true,
        editedRevision: rev,
        getLatestRevision: () => rev,
        persistToCloud: async () => {
          await new Promise((r) => setTimeout(r, latencyMs));
          return { syncedToCloud: true };
        },
        storage: store,
      });
      assert.equal(res.ok, true, `Latency ${latencyMs}ms should succeed`);
      assert.equal(res.syncStatus, 'synced');
    })
  );

  // Double-click lock simulation: firing two overlapping submissions while locked executes persist only once
  let persistCallCount = 0;
  let inFlightLock = false;
  const triggerDoubleClickSafe = async () => {
    if (inFlightLock) return null;
    inFlightLock = true;
    try {
      return await executeAccelerateSubmission({
        studentId: 'stu-double-click',
        tier: 1,
        existingSub: undefined,
        workUrl: VALID_URLS[1],
        secondaryUrl: '',
        notes: 'Double click test',
        checklistDone: ['t1-drive'],
        submitForReview: true,
        editedRevision: 1,
        getLatestRevision: () => 1,
        persistToCloud: async () => {
          persistCallCount += 1;
          await new Promise((r) => setTimeout(r, 40));
          return { syncedToCloud: true };
        },
        storage: store,
      });
    } finally {
      inFlightLock = false;
    }
  };
  const [dc1, dc2] = await Promise.all([
    triggerDoubleClickSafe(),
    triggerDoubleClickSafe(),
  ]);
  assert.ok(dc1?.ok);
  assert.equal(dc2, null);
  assert.equal(persistCallCount, 1);

  // Offline / sync_failed preserves draft and NEVER reports synced success
  let revOffline = 1;
  const offlineRes = await executeAccelerateSubmission({
    studentId: 'stu-offline-1',
    tier: 2,
    existingSub: undefined,
    workUrl: VALID_URLS[2],
    secondaryUrl: '',
    notes: 'Kerjaan Toko Karya',
    captureDataUrl: 'data:image/png;base64,AAAA',
    checklistDone: ['t2-clean'],
    submitForReview: true,
    editedRevision: revOffline,
    getLatestRevision: () => revOffline,
    persistToCloud: async () => ({
      syncedToCloud: false,
      errorMessage: 'Network offline',
    }),
    storage: store,
  });
  assert.equal(offlineRes.ok, false);
  assert.equal(offlineRes.syncStatus, 'sync_failed');
  const recoveredDraft = loadAccelerateTierDraft('stu-offline-1', 2, store);
  assert.ok(recoveredDraft);
  assert.equal(recoveredDraft.workUrl, VALID_URLS[2]);
  assert.equal(recoveredDraft.captureDataUrl, 'data:image/png;base64,AAAA');
  assert.equal(recoveredDraft.syncStatus, 'sync_failed');

  // Shared PC draft isolation: Student B cannot see Student A's draft
  assert.equal(loadAccelerateTierDraft('stu-other-user', 2, store), null);

  // Retry succeeds with same submissionId
  const retryRes = await executeAccelerateSubmission({
    studentId: 'stu-offline-1',
    tier: 2,
    existingSub: undefined,
    workUrl: recoveredDraft.workUrl,
    secondaryUrl: recoveredDraft.secondaryUrl,
    notes: recoveredDraft.notes,
    captureDataUrl: recoveredDraft.captureDataUrl,
    checklistDone: recoveredDraft.checklistDone,
    submitForReview: true,
    editedRevision: revOffline,
    getLatestRevision: () => revOffline,
    submissionId: recoveredDraft.submissionId,
    persistToCloud: async () => ({ syncedToCloud: true }),
    storage: store,
  });
  assert.equal(retryRes.ok, true);
  assert.equal(retryRes.syncStatus, 'synced');

  // Quota-exceeded local capture write failure
  const failingStore = createMemoryStorage({ failSet: true });
  const quotaRes = saveAccelerateTierDraft(
    'stu-quota',
    1,
    {
      workUrl: VALID_URLS[1],
      secondaryUrl: '',
      notes: 'Draft',
      checklistDone: [],
      captureDataUrl: 'data:image/png;base64,BBBB',
      editedRevision: 1,
      syncStatus: 'local_draft',
    },
    failingStore
  );
  assert.equal(quotaRes.ok, false);
  assert.equal(quotaRes.captureFailed, true);

  // Mid-flight edit during slow save detects stale edit
  let liveRev = 1;
  const staleRes = await executeAccelerateSubmission({
    studentId: 'stu-stale',
    tier: 1,
    existingSub: undefined,
    workUrl: VALID_URLS[1],
    secondaryUrl: '',
    notes: 'Versi 1',
    checklistDone: [],
    submitForReview: true,
    editedRevision: 1,
    getLatestRevision: () => liveRev,
    persistToCloud: async () => {
      liveRev = 2; // User edited mid-flight
      return { syncedToCloud: true };
    },
    storage: store,
  });
  assert.equal(staleRes.staleEditedDuringSync, true);
  assert.equal(staleRes.syncStatus, 'local_draft');

  // 3. Accumulated 4-Tier image payload overflow handling in prepareStudentForCloud
  const bigChunk = 'A'.repeat(230_000);
  const overflowNoUrls = makeSyntheticStudent({
    accelerateProgress: {
      activeTier: 1,
      tiers: {
        1: {
          tier: 1,
          status: 'submitted',
          workUrl: 'https://invalid-without-file',
          captureDataUrl: `data:image/png;base64,${bigChunk}`,
        },
        2: { tier: 2, status: 'in_progress', captureDataUrl: `data:image/png;base64,${bigChunk}` },
        3: { tier: 3, status: 'in_progress', captureDataUrl: `data:image/png;base64,${bigChunk}` },
        4: { tier: 4, status: 'in_progress', captureDataUrl: `data:image/png;base64,${bigChunk}` },
      },
    },
  });
  assert.ok(getCloudPayloadByteLength(overflowNoUrls) > MAX_CLOUD_STUDENT_JSON_BYTES);
  assert.throws(
    () => prepareStudentForCloud(overflowNoUrls),
    CloudPayloadTooLargeError
  );

  // When valid URLs exist on Tiers 1..4 alongside oversized images, prepareStudentForCloud safely prunes captures & keeps URLs intact!
  const overflowWithValidUrls = makeSyntheticStudent({
    accelerateProgress: {
      activeTier: 4,
      tiers: {
        1: {
          tier: 1,
          status: 'passed',
          score: 92,
          verifiedAt: '2026-02-01T10:00:00.000Z',
          workUrl: VALID_URLS[1],
          captureDataUrl: `data:image/png;base64,${bigChunk}`,
        },
        2: {
          tier: 2,
          status: 'passed',
          score: 94,
          verifiedAt: '2026-02-02T10:00:00.000Z',
          workUrl: VALID_URLS[2],
          captureDataUrl: `data:image/png;base64,${bigChunk}`,
        },
        3: {
          tier: 3,
          status: 'passed',
          score: 96,
          verifiedAt: '2026-02-03T10:00:00.000Z',
          workUrl: VALID_URLS[3],
          captureDataUrl: `data:image/png;base64,${bigChunk}`,
        },
        4: {
          tier: 4,
          status: 'submitted',
          workUrl: VALID_URLS[4],
          captureDataUrl: `data:image/png;base64,${bigChunk}`,
        },
      },
    },
  });
  const pruned = prepareStudentForCloud(overflowWithValidUrls);
  assert.ok(getCloudPayloadByteLength(pruned) <= MAX_CLOUD_STUDENT_JSON_BYTES);
  assert.equal(pruned.accelerateProgress?.tiers[1]?.workUrl, VALID_URLS[1]);
  assert.equal(pruned.accelerateProgress?.tiers[4]?.workUrl, VALID_URLS[4]);
}

// ============================================================================
// SCENARIO D — ISOLASI TRACK REGULAR <-> ACCELERATE + SSR VIEW CHECKS
// ============================================================================
function testScenarioDTrackIsolationAndRendering() {
  // 1. Regular -> Accelerate -> Regular preserves all progress on both sides
  const regularStudent = makeSyntheticStudent({
    learningTrack: 'regular',
    level: 4,
    score: 92,
    levelScores: { 0: 95, 1: 93, 2: 91, 3: 94, 4: 92 },
    graduated: false,
    taskSubmissions: {
      'L4-S0': {
        level: 4,
        stepIndex: 0,
        taskText: 'Data Cleaning L4',
        status: 'lulus',
      },
    },
    quizResults: {
      0: { level: 0, score: 100, correctCount: 15, totalQuestions: 15, bonusPointsAwarded: 25, answers: [], completedAt: '2026-01-11T00:00:00Z' },
    },
    bestTypingWpm: 36,
    typingCompletedKeys: ['L4-S0'],
    accelerateProgress: {
      activeTier: 2,
      graduated: true, // Pretend Accelerate graduated later
      tiers: {
        1: {
          tier: 1,
          status: 'passed',
          score: 91,
          verifiedAt: '2026-02-01T00:00:00Z',
          workUrl: VALID_URLS[1],
        },
        2: {
          tier: 2,
          status: 'passed',
          score: 93,
          verifiedAt: '2026-02-05T00:00:00Z',
          workUrl: VALID_URLS[2],
        },
      },
    },
  });

  // Switch to Accelerate
  const asAccel: StudentRecord = { ...regularStudent, learningTrack: 'accelerate' };
  assert.equal(resolveStudentLearningTrack(asAccel), 'accelerate');
  assert.equal(asAccel.level, 4);
  assert.equal(asAccel.levelScores[3], 94);
  assert.equal(asAccel.bestTypingWpm, 36);
  // Sequential Accelerate normalization forces graduated=false because Tier 3..4 not passed
  const normAccel = normalizeAccelerateProgress(asAccel);
  assert.equal(normAccel.graduated, false);
  assert.equal(normAccel.activeTier, 3);

  // Switch back to Regular
  const backToRegular: StudentRecord = { ...asAccel, learningTrack: 'regular' };
  assert.equal(resolveStudentLearningTrack(backToRegular), 'regular');
  assert.equal(backToRegular.graduated, false);
  assert.equal(backToRegular.taskSubmissions?.['L4-S0']?.status, 'lulus');
  assert.equal(backToRegular.accelerateProgress?.tiers[1]?.score, 91);

  // 2. Render Accelerate Dashboard, Workspace, Regular Dashboard & Certificates (both tracks) cleanly via SSR
  const accelAuthUser: AuthUser = {
    id: asAccel.id,
    name: asAccel.name,
    email: asAccel.email,
    role: 'student',
    batch: asAccel.batch,
    authProvider: 'email-code',
    studentRecordId: asAccel.id,
  };

  const accelDashHtml = renderToStaticMarkup(
    React.createElement(AccelerateDashboardView, {
      user: accelAuthUser,
      currentStudent: asAccel,
      onOpenMenu: () => {},
    })
  );
  assert.ok(accelDashHtml.includes('Accelerate Track'));
  assert.ok(accelDashHtml.includes('Google Workspace Core Hub'));
  assert.ok(accelDashHtml.includes('4 Competency Certificates'));

  const accelWorkHtml = renderToStaticMarkup(
    React.createElement(AccelerateWorkspaceView, {
      user: accelAuthUser,
      currentStudent: asAccel,
      initialTier: 2,
      onSaveTierSubmission: async () => ({ syncedToCloud: true }),
    })
  );
  assert.ok(accelWorkHtml.includes('Toko Karya'));
  assert.ok(accelWorkHtml.includes('Ujian Kompetensi Berjenjang'));
  assert.ok(accelWorkHtml.includes('Panduan Langkah Praktik'));
  assert.ok(accelWorkHtml.includes('Simulasi Sample Google Sheets Identik'));
  assert.ok(accelWorkHtml.includes('Kontak'));
  assert.ok(accelWorkHtml.includes('Penjualan'));
  assert.ok(accelWorkHtml.includes('Stok &amp; Rekap'));
  assert.ok(accelWorkHtml.includes('Pivot &amp; Dasbor'));
  // Tier 2 formulas must NOT expose a Copy/Salin button; students read `fx` & type manually
  assert.equal(accelWorkHtml.includes('>Salin<'), false);

  for (const tierDef of ACCELERATE_TIERS) {
    assert.ok(
      tierDef.stepByStepTasks.length >= 3,
      `Tier ${tierDef.tier} must include at least 3 step-by-step tasks`
    );
    assert.ok(
      tierDef.copyableReferences.length >= 1 || Boolean(tierDef.sampleWorkbook),
      `Tier ${tierDef.tier} must include copyable examples or an interactive Sheets sample`
    );
    assert.ok(
      tierDef.mentorCheckpoints.length >= 3,
      `Tier ${tierDef.tier} must include mentor verification checkpoints`
    );
    assert.ok(tierDef.primaryUrlLabel.trim().length > 0);
    assert.ok(tierDef.secondaryUrlLabel.trim().length > 0);
  }

  // Saving a draft after already submitting for review must NOT downgrade 'submitted' back to 'in_progress'
  const draftAfterSubmit = buildStudentAccelerateSubmissionPatch({
    existingSub: {
      tier: 1,
      status: 'submitted',
      submittedAt: '2026-12-27T09:27:01.585Z',
      workUrl: VALID_URLS[1],
    },
    tier: 1,
    workUrl: VALID_URLS[1],
    secondaryUrl: '',
    notes: 'Updated notes after submit',
    checklistDone: ['t1-drive', 't1-cv', 't1-letter', 't1-pdf'],
    submitForReview: false,
    submissionId: 'keep-sub-1',
    nowIso: '2026-12-27T09:27:10.000Z',
  });
  assert.equal(draftAfterSubmit.status, 'submitted');
  assert.equal(draftAfterSubmit.submittedAt, '2026-12-27T09:27:01.585Z');

  const regDashHtml = renderToStaticMarkup(
    React.createElement(StudentDashboardView, {
      user: accelAuthUser,
      currentStudent: backToRegular,
      onOpenMenu: () => {},
    })
  );
  assert.ok(regDashHtml.includes('Lab Practice Progress'));

  const accelCertHtml = renderToStaticMarkup(
    React.createElement(CertificatesView, {
      user: accelAuthUser,
      currentStudent: asAccel,
      allStudents: [asAccel],
    })
  );
  assert.ok(accelCertHtml.includes('/ 4 Tier'));
  assert.ok(accelCertHtml.includes('Certified Business Spreadsheet Analyst'));

  const regCertHtml = renderToStaticMarkup(
    React.createElement(CertificatesView, {
      user: accelAuthUser,
      currentStudent: backToRegular,
      allStudents: [backToRegular],
    })
  );
  assert.ok(regCertHtml.includes('/ 11 Level'));
  assert.equal(ACCELERATE_TIERS.length, ACCELERATE_TIER_COUNT);
  assert.equal(
    accelerateTierToCertificateLevelMeta(ACCELERATE_TIERS[0]).level,
    1
  );
  assert.equal(PASSING_SCORE_THRESHOLD, 90);
}

async function testScenarioEVipTrackAndWorkbookModules() {
  assert.equal(ACCELERATE_VIP_MODULES.length, 12);
  assert.equal(VIP_SYLLABUS_24.length, 24);
  assert.equal(
    VIP_FINAL_RUBRIC.reduce((sum, item) => sum + item.weightPct, 0),
    100
  );

  // URL validator checks for Accelerate VIP
  assert.equal(validateVipEvidenceUrl('', 1).valid, false);
  assert.equal(validateVipEvidenceUrl('https://docs.google.com/document/d/1AbCdEfGhIjKlMnOpQr/edit', 1).valid, false);
  assert.equal(validateVipEvidenceUrl('https://docs.google.com/spreadsheets/d/1VipSheetAbCdEfGh123/edit', 1).valid, true);

  let vipStudent = makeSyntheticStudent({
    learningTrack: 'accelerate-vip',
    learningMode: 'vip',
    accelerateVipProgress: {
      activeModule: 1,
      completedCount: 0,
      totalModules: 12,
      progressPct: 0,
      modules: {},
    },
  });
  assert.equal(resolveStudentLearningTrack(vipStudent), 'accelerate-vip');

  const initProgress = normalizeVipProgress(vipStudent);
  assert.equal(isVipModuleUnlockedForStudent(1, initProgress), true);
  assert.equal(isVipModuleUnlockedForStudent(2, initProgress), false);

  // Tampering activeModule or Module 2 passed without Module 1 fails sequential check
  const tamperedVip = normalizeVipProgress({
    accelerateVipProgress: {
      activeModule: 4,
      completedCount: 1,
      totalModules: 12,
      progressPct: 8,
      modules: {
        2: {
          moduleNumber: 2,
          status: 'passed',
          score: 95,
          workUrl: 'https://docs.google.com/spreadsheets/d/1VipSheetAbCdEfGh123/edit',
          storageConfirmed: true,
        },
      },
    },
  });
  assert.equal(tamperedVip.activeModule, 1);
  assert.equal(tamperedVip.completedCount, 0);
  assert.equal(tamperedVip.progressPct, 0);

  // Submit Module 1 & grade with strict 0/25/89 non-inflation -> pass at 93%
  const subM1 = await executeVipSubmission({
    studentId: vipStudent.id,
    moduleNumber: 1,
    existingSub: undefined,
    workUrl: 'https://docs.google.com/spreadsheets/d/1VipModule01SheetId1234/edit',
    notes: 'Formatting done',
    submitForReview: true,
    editedRevision: 1,
    getLatestRevision: () => 1,
    persistToCloud: async () => ({ syncedToCloud: true }),
  });
  assert.equal(subM1.ok, true);
  assert.ok(subM1.submission);

  vipStudent = {
    ...vipStudent,
    accelerateVipProgress: {
      ...normalizeVipProgress(vipStudent),
      modules: { 1: subM1.submission },
    },
  };

  for (const failingScore of [0, 25, 89]) {
    const check = validateVipModuleGrading({
      progress: normalizeVipProgress(vipStudent),
      moduleNumber: 1,
      score: failingScore,
      pass: true,
      mentorReviewed: true,
    });
    assert.equal(check.valid, false);
    const saved = applyVipModuleGradeToStudent(vipStudent, 1, {
      score: failingScore,
      pass: false,
      mentorReviewed: true,
    });
    assert.equal(saved.validation.valid, true);
    assert.equal(saved.updatedStudent?.accelerateVipProgress?.modules[1]?.score, failingScore);
    assert.equal(saved.updatedStudent?.accelerateVipProgress?.modules[1]?.status, 'needs_revision');
  }

  // Pass Modules 1..12 sequentially -> final progress 100% + certificateScore preserved
  for (let m = 1; m <= 12; m++) {
    const modNum = m as AccelerateVipModuleNumber;
    const modUrl = `https://docs.google.com/spreadsheets/d/1VipModule${String(m).padStart(2, '0')}SheetId1234/edit`;
    const currVip = normalizeVipProgress(vipStudent);
    vipStudent = {
      ...vipStudent,
      accelerateVipProgress: {
        ...currVip,
        modules: {
          ...currVip.modules,
          [modNum]: {
            moduleNumber: modNum,
            status: 'submitted',
            syncStatus: 'synced',
            storageConfirmed: true,
            workUrl: modUrl,
            submittedAt: '2026-12-26T10:00:00.000Z',
          },
        },
      },
    };
    const score = modNum === 12 ? 96 : 92;
    const graded = applyVipModuleGradeToStudent(vipStudent, modNum, {
      score,
      pass: true,
      mentorReviewed: true,
    });
    assert.equal(graded.validation.valid, true);
    vipStudent = graded.updatedStudent!;
  }

  const finalVip = normalizeVipProgress(vipStudent);
  assert.equal(finalVip.completedCount, 12);
  assert.equal(finalVip.progressPct, 100);
  assert.equal(finalVip.graduated, true);
  assert.equal(finalVip.certificateScore, 96);

  // SSR render checks for Dashboard & Workspace (with formulas shown when daily typing done)
  const vipUser: AuthUser = {
    id: vipStudent.id,
    name: vipStudent.name,
    email: vipStudent.email,
    role: 'student',
    batch: vipStudent.batch,
    authProvider: 'email-code',
    studentRecordId: vipStudent.id,
    canUseMentorTools: false,
  };
  const vipWithTypingToday: StudentRecord = {
    ...vipStudent,
    typingCompletedKeys: [`VIP-DAY-${getLocalDateKey()}`],
  };

  const vipDashHtml = renderToStaticMarkup(
    React.createElement(AccelerateVipDashboardView, {
      user: vipUser,
      currentStudent: vipWithTypingToday,
      onOpenMenu: () => {},
    })
  );
  assert.ok(vipDashHtml.includes('Student Dashboard · Accelerate VIP'));
  assert.ok(vipDashHtml.includes('100%'));
  assert.ok(vipDashHtml.includes('1 / 1 Terbit'));

  const vipWorkHtml = renderToStaticMarkup(
    React.createElement(AccelerateVipWorkspaceView, {
      user: vipUser,
      currentStudent: vipWithTypingToday,
      initialModule: 4,
      onSaveModuleSubmission: async () => ({ syncedToCloud: true }),
    })
  );
  assert.ok(vipWorkHtml.includes('=AVERAGE(D11:F11)'));
  assert.ok(vipWorkHtml.includes('=IF(G11&gt;=$J$10,&quot;Lulus&quot;,&quot;Remedial&quot;)'));
}

function testScenarioFVipHomeScreenTimeGuard() {
  const prevWindow = (globalThis as unknown as { window?: unknown }).window;
  (globalThis as unknown as { window: unknown }).window = {
    localStorage: createMemoryStorage(),
  };

  try {
    const vipKey = 'stu-vip-screentime-test';
    const dateKey = '2026-12-26';
    const baseMs = Date.parse('2026-12-26T08:00:00.000Z');
    const policy = DEFAULT_VIP_SCREEN_TIME_SETTINGS;

    assert.equal(policy.enabled, true);
    assert.equal(policy.preset, 'intl-60-15');
    assert.equal(policy.workBlockMinutes, 60);
    assert.equal(policy.mandatoryBreakMinutes, 15);
    assert.equal(policy.dailyMaxMinutes, 120);
    assert.equal(policy.eyeReminderIntervalMinutes, 20);

    // 20-20-20 eye reminder fires at 20 minutes
    let rec = advanceScreenTimeTick(vipKey, dateKey, 20 * 60, baseMs, policy);
    assert.equal(rec.lockedUntilMs, null);
    assert.equal(getActiveBreakReminderMilestone(rec, policy), 20);
    rec = dismissScreenTimeMilestone(vipKey, dateKey, 20);
    assert.equal(getActiveBreakReminderMilestone(rec, policy), null);

    // 20-20-20 eye reminder fires again at 40 minutes
    rec = advanceScreenTimeTick(
      vipKey,
      dateKey,
      20 * 60,
      baseMs + 20 * 60 * 1000,
      policy
    );
    assert.equal(getActiveBreakReminderMilestone(rec, policy), 40);

    // At 60 minutes continuous online, mandatory 15-minute hourly-break lock activates
    const lockStartMs = baseMs + 60 * 60 * 1000;
    rec = advanceScreenTimeTick(vipKey, dateKey, 20 * 60, lockStartMs, policy);
    assert.equal(rec.lockKind, 'hourly-break');
    assert.equal(rec.lockedUntilMs, lockStartMs + 15 * 60 * 1000);
    assert.equal(rec.activeSeconds, 60 * 60);
    assert.equal(rec.continuousSeconds, 60 * 60);

    // Locked overlay SSR renders hourly 15-minute break messaging
    const lockedOverlayHtml = renderToStaticMarkup(
      React.createElement(ScreenTimeStatusAndOverlay, {
        activeMinutes: 60,
        continuousMinutes: 60,
        activeReminderMilestone: null,
        lockedUntilMs: rec.lockedUntilMs,
        lockKind: rec.lockKind,
        vipPolicy: policy,
        nowMs: lockStartMs + 1000,
        onDismissReminder: () => {},
        onMentorUnlock: () => {},
        onLogout: () => {},
      })
    );
    assert.ok(lockedOverlayHtml.includes('15 Menit'));
    assert.ok(lockedOverlayHtml.includes('60 menit'));

    // After 15 minutes pass, continuous block resets to 0 while cumulative activeSeconds stays 3600s
    const afterBreakMs = lockStartMs + 15 * 60 * 1000;
    rec = readScreenTimeRecord(vipKey, dateKey, afterBreakMs);
    assert.equal(rec.lockedUntilMs, null);
    assert.equal(rec.lockKind, null);
    assert.equal(rec.continuousSeconds, 0);
    assert.equal(rec.activeSeconds, 60 * 60);

    // Second 60-minute block reaches dailyMaxMinutes (120m) -> daily-limit lock (2 hours)
    const dailyCapMs = afterBreakMs + 60 * 60 * 1000;
    rec = advanceScreenTimeTick(vipKey, dateKey, 60 * 60, dailyCapMs, policy);
    assert.equal(rec.lockKind, 'daily-limit');
    assert.equal(rec.lockedUntilMs, dailyCapMs + 2 * 60 * 60 * 1000);

    // Ergonomic 50/10 preset locks after 50 minutes for 10 minutes
    const key50 = 'stu-vip-50-10';
    const policy50 = {
      ...getVipScreenTimePresetConfig('intl-50-10'),
      updatedAt: '',
    };
    const rec50 = advanceScreenTimeTick(key50, dateKey, 50 * 60, baseMs, policy50);
    assert.equal(rec50.lockKind, 'hourly-break');
    assert.equal(rec50.lockedUntilMs, baseMs + 10 * 60 * 1000);

    // Off preset never locks
    const keyOff = 'stu-vip-off';
    const policyOff = { ...getVipScreenTimePresetConfig('off'), updatedAt: '' };
    const recOff = advanceScreenTimeTick(keyOff, dateKey, 150 * 60, baseMs, policyOff);
    assert.equal(recOff.lockedUntilMs, null);
    assert.equal(getActiveBreakReminderMilestone(recOff, policyOff), null);

    // Regular students (without vipPolicy) retain untouched 45/90/120 rule
    const regKey = 'stu-reg-legacy';
    const regRec45 = advanceScreenTimeTick(regKey, dateKey, 45 * 60, baseMs);
    assert.equal(regRec45.lockedUntilMs, null);
    assert.equal(getActiveBreakReminderMilestone(regRec45), 45);
    const regRec120 = advanceScreenTimeTick(regKey, dateKey, 75 * 60, baseMs + 45 * 60 * 1000);
    assert.equal(regRec120.lockKind, 'daily-limit');
    assert.equal(regRec120.lockedUntilMs, baseMs + 45 * 60 * 1000 + 2 * 60 * 60 * 1000);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as unknown as { window?: unknown }).window;
    } else {
      (globalThis as unknown as { window: unknown }).window = prevWindow;
    }
  }
}

function testScenarioGSeatPlannerVipOptionA() {
  const vipStu = makeSyntheticStudent({
    id: 'stu-vip-seat-1',
    name: 'Siswa VIP Seat',
    learningMode: 'vip',
    learningTrack: 'accelerate-vip',
    batch: 3,
    pcNumber: 9,
    vipReservedBatches: [3, 4, 5],
  });
  const accelStu = makeSyntheticStudent({
    id: 'stu-accel-seat-1',
    name: 'Siswa Accel Seat',
    learningMode: 'offline',
    learningTrack: 'accelerate',
    batch: 3,
    pcNumber: 5,
  });
  const regBlockingStu = makeSyntheticStudent({
    id: 'stu-reg-block-b4',
    name: 'Reguler B4 PC4',
    learningMode: 'offline',
    learningTrack: 'regular',
    batch: 4,
    pcNumber: 4,
  });

  const seatMap = buildInitialSeatMap([vipStu, accelStu, regBlockingStu]);
  assert.equal(seatMap[3]?.[9]?.id, 'stu-vip-seat-1');
  assert.equal(seatMap[3]?.[9]?.isVipLock, undefined);
  assert.equal(seatMap[4]?.[9]?.id, 'stu-vip-seat-1');
  assert.equal(seatMap[4]?.[9]?.isVipLock, true);
  assert.equal(seatMap[4]?.[9]?.lockFromBatch, 3);
  assert.equal(seatMap[5]?.[9]?.id, 'stu-vip-seat-1');
  assert.equal(seatMap[5]?.[9]?.isVipLock, true);

  // PC 4 in Batch 3 is blocked because Batch 4 PC 4 is occupied
  const blockedCheck = checkVipMultiBatchAvailability(seatMap, 3, 4);
  assert.equal(blockedCheck.ok, false);
  // PC 2 in Batch 3 is free across 3, 4, 5
  const freeCheck = checkVipMultiBatchAvailability(seatMap, 3, 2);
  assert.equal(freeCheck.ok, true);
  if (freeCheck.ok) {
    assert.deepEqual(freeCheck.batches, [3, 4, 5]);
  }
  // Unchanged initial map produces 0 draft changes (secondary lock tiles ignored in moves)
  const changes = computeDraftChanges(seatMap, [
    vipStu,
    accelStu,
    regBlockingStu,
  ]);
  assert.equal(changes.studentMoves.length, 0);

  // SSR verify 1-page unified rendering, exact room layout, track background colors, no VIP filter pill, & no false "Penuh" on empty seats
  const html = renderToStaticMarkup(
    React.createElement(OwnerSeatPlannerView, {
      students: [vipStu, accelStu, regBlockingStu],
      applicants: [],
      onCommitSeatPlan: () => {},
    })
  );
  for (let b = 1; b <= 8; b++) {
    assert.ok(html.includes(`Batch ${b}`));
  }
  assert.equal(html.includes('Batch 9:'), false);
  assert.ok(html.includes('Main Lab Area (PC 4 – PC 9)'));
  assert.ok(html.includes('Front Row Desk (PC 1 – PC 3)'));
  assert.ok(html.includes('Lanjutan B3'));
  assert.ok(html.includes('bg-[#FEF9C3]/85'));
  assert.ok(html.includes('bg-emerald-100/90'));
  assert.ok(html.includes('bg-violet-100/95'));
  assert.equal(html.includes('VIP Start Batches'), false);
  assert.equal(html.includes('Penuh'), false);
  assert.equal(/3\s*jam/i.test(html), false);

  // Newly seated VIP applicant (learningMode='vip', learningTrack=undefined) must stay purple (VIP), never turn yellow
  const newlySeatedVip = makeSyntheticStudent({
    id: 'stu-vip-seat-no-track',
    name: 'Azka VIP Assigned',
    learningMode: 'vip',
    learningTrack: undefined,
    batch: 4,
    pcNumber: 5,
    vipReservedBatches: [4, 3],
  });
  assert.equal(resolveStudentLearningTrack(newlySeatedVip), 'accelerate-vip');
  assert.equal(resolveSeatTrackTheme(studentToSeatOccupant(newlySeatedVip)), 'vip');
  const vipAssignedHtml = renderToStaticMarkup(
    React.createElement(OwnerSeatPlannerView, {
      students: [newlySeatedVip],
      applicants: [],
      onCommitSeatPlan: () => {},
    })
  );
  assert.ok(vipAssignedHtml.includes('bg-violet-100/95'));
  assert.ok(vipAssignedHtml.includes('bg-violet-100/80'));
  assert.equal(vipAssignedHtml.includes('bg-[#FEF9C3]/85'), false);
}

function testScenarioHStudentPreviewMode() {
  const original = makeSyntheticStudent({
    id: 'stu-keysha-preview-test',
    name: 'KEYSHA RAHMADIANTI M',
    email: 'keysharahmadiantim@gmail.com',
    learningTrack: 'accelerate',
    score: 100,
    attendanceDates: ['2026-12-13'],
    accelerateProgress: {
      activeTier: 1,
      tiers: {
        1: {
          tier: 1,
          status: 'submitted',
          workUrl: VALID_URLS[1],
        },
      },
    },
  });

  const cloned = cloneStudentForPreview(original);
  // Mutating the preview clone must never mutate the original student record
  cloned.score = 0;
  cloned.attendanceDates!.push('2026-12-27');
  cloned.accelerateProgress!.tiers[1]!.status = 'passed';
  cloned.accelerateProgress!.tiers[1]!.score = 95;

  assert.equal(original.score, 100);
  assert.deepEqual(original.attendanceDates, ['2026-12-13']);
  assert.equal(original.accelerateProgress?.tiers[1]?.status, 'submitted');
  assert.equal(original.accelerateProgress?.tiers[1]?.score, undefined);

  const ownerUser: AuthUser = {
    id: 'owner-1',
    name: 'Owner',
    email: 'exclusivecomputercourse@gmail.com',
    role: 'mentor',
    batch: 1,
    authProvider: 'email-code',
    canUseMentorTools: true,
  };
  assert.equal(shouldBypassCloudAssessmentWrite(ownerUser), false);

  const previewUser = buildPreviewAuthUser(original, ownerUser);
  assert.equal(previewUser.role, 'student');
  assert.equal(previewUser.isPreviewMode, true);
  assert.equal(previewUser.canUseMentorTools, true);
  assert.equal(previewUser.studentRecordId, original.id);
  assert.equal(shouldBypassCloudAssessmentWrite(previewUser), true);

  const realStudentUser: AuthUser = {
    id: original.id,
    name: original.name,
    email: original.email,
    role: 'student',
    batch: original.batch,
    authProvider: 'email-code',
    studentRecordId: original.id,
    canUseMentorTools: false,
  };
  assert.equal(shouldBypassCloudAssessmentWrite(realStudentUser), false);

  const bannerHtml = renderToStaticMarkup(
    React.createElement(StudentPreviewBanner, {
      students: [original],
      activeStudent: cloned,
      onSelectPreviewStudent: () => {},
      onResetPreviewSnapshot: () => {},
      onExitPreviewMode: () => {},
    })
  );
  assert.ok(bannerHtml.includes('MODE PREVIEW · TANPA PENILAIAN'));
  assert.ok(bannerHtml.includes('KEYSHA RAHMADIANTI M'));
  assert.ok(bannerHtml.includes('TIDAK disimpan ke Firestore'));
  assert.ok(bannerHtml.includes('Keluar ke Owner'));
}

function testScenarioIOwnerModulVipMenu() {
  assert.deepEqual([...MODUL_VIP_HEADERS], [
    'No.',
    'Kompetensi',
    'Materi',
    'Detail yang diajarkan',
  ]);
  const mainItems = MODUL_VIP_CURRICULUM_ITEMS.filter(
    (i) => i.section === 'kurikulum'
  );
  const opsItems = MODUL_VIP_CURRICULUM_ITEMS.filter(
    (i) => i.section === 'operasional'
  );
  assert.equal(mainItems.length, 48);
  assert.equal(opsItems.length, 25);
  assert.equal(MODUL_VIP_CURRICULUM_ITEMS.length, 73);
  assert.equal(MODUL_VIP_CURRICULUM_ITEMS[0].no, '01');
  assert.equal(MODUL_VIP_CURRICULUM_ITEMS[1].no, '02');
  assert.equal(MODUL_VIP_CURRICULUM_ITEMS[2].no, '03');
  assert.equal(MODUL_VIP_CURRICULUM_ITEMS[47].no, '12');
  assert.equal(MODUL_VIP_CURRICULUM_ITEMS[48].no, 'P01');
  assert.equal(MODUL_VIP_CURRICULUM_ITEMS[72].no, 'P25');

  // Verify complete workbook extraction: 37 Daftar Tugas, 37 Latihan Guides (3 steps + checks each), 17 Simulasi Admin, 10 Rubrik
  assert.equal(MODUL_VIP_DAFTAR_TUGAS_ITEMS.length, 37);
  assert.equal(MODUL_VIP_DAFTAR_TUGAS_ITEMS[0].kurikulumKey, '07.01');
  for (let n = 1; n <= 37; n++) {
    const guide = MODUL_VIP_LATIHAN_GUIDES[n];
    assert.ok(guide, `Missing guide for Latihan ${n}`);
    assert.equal(guide.steps.length, 3);
    assert.ok(guide.cekHasil.length > 0);
    assert.ok(guide.petunjuk.length > 0);
  }
  assert.equal(MODUL_VIP_SIMULASI_ITEMS.length, 17);
  assert.equal(MODUL_VIP_RUBRIK_ITEMS.length, 10);
  assert.deepEqual(
    MODUL_VIP_RUBRIK_ITEMS.filter((r) => r.wajib).map((r) => r.num),
    ['01', '03', '06']
  );

  const regStudent = makeSyntheticStudent({
    id: 'stu-reg-modul-vip-test',
    name: 'Siswa Regular Test',
    learningTrack: 'regular',
    learningMode: 'offline',
  });
  const accStudent = makeSyntheticStudent({
    id: 'stu-acc-modul-vip-test',
    name: 'Siswa Accelerate Test',
    learningTrack: 'accelerate',
    learningMode: 'offline',
  });
  const vipStudent = makeSyntheticStudent({
    id: 'stu-vip-modul-vip-test',
    name: 'Siswa VIP Test',
    learningTrack: 'accelerate-vip',
    learningMode: 'vip',
  });

  assert.equal(isModulVipEligibleStudent(regStudent), false);
  assert.equal(isModulVipEligibleStudent(accStudent), true);
  assert.equal(isModulVipEligibleStudent(vipStudent), true);
  const eligibleList = getModulVipEligibleStudents([
    regStudent,
    accStudent,
    vipStudent,
  ]);
  assert.deepEqual(
    eligibleList.map((s) => s.id),
    ['stu-acc-modul-vip-test', 'stu-vip-modul-vip-test']
  );

  const checklistWithStudents = {
    checkedItems: {
      '01': true,
      P01: true,
      'SIM-01': true,
      'RUB-01': true,
    },
    notes: { '01': 'Sudah dipraktikkan batch VIP' },
    itemStudents: {
      '01': [vipStudent.id, regStudent.id],
      '07.12': [vipStudent.id, accStudent.id],
      'SIM-01': [vipStudent.id],
    },
    updatedAt: '2026-12-27T00:00:00.000Z',
  };

  const html = renderToStaticMarkup(
    React.createElement(OwnerModulVipView, {
      checklistState: checklistWithStudents,
      students: [regStudent, accStudent, vipStudent],
      onToggleItem: () => {},
      onUpdateNote: () => {},
      onToggleItemStudent: () => {},
      onSetItemStudents: () => {},
    })
  );
  assert.ok(html.includes('MODUL VIP'));
  assert.ok(html.includes('No.'));
  assert.ok(html.includes('Kompetensi'));
  assert.ok(html.includes('Materi'));
  assert.ok(html.includes('Detail yang diajarkan'));
  assert.ok(html.includes('Siswa (Accel / VIP)'));
  assert.ok(html.includes('Add Siswa'));
  assert.ok(html.includes('Accel/VIP: 2/2 Siswa'));
  assert.ok(html.includes('Siswa VIP Test'));
  assert.ok(html.includes('Siswa Accelerate Test'));
  assert.equal(html.includes('Siswa Regular Test'), false);
  assert.ok(html.includes('Checklist'));
  assert.ok(html.includes('Note'));
  assert.ok(html.includes('Checklist: 2 / 73'));
  assert.ok(html.includes('Simulasi: 1 / 17'));
  assert.ok(html.includes('Rubrik Ujian 37 (1/10)'));
  assert.ok(html.includes('Note: 1'));
  assert.ok(html.includes('Sudah dipraktikkan batch VIP'));
  assert.ok(html.includes('PRAKTIK OPERASIONAL'));
  assert.ok(html.includes('IDS LAB / Kurikulum Admin'));
  assert.equal(
    html.includes('IDS-Lab-Excel-Admin-37-Kurikulum-Operasional.xlsx'),
    false
  );
  assert.ok(html.includes('Panduan Mengajar 5 Tahap (3/90)'));

  // Verify Panduan Mengajar (5 Tahap) covers all 73 curriculum items + 17 simulation steps without gaps/duplicates
  assert.equal(MODUL_VIP_TEACHING_STAGES.length, 5);
  const stageKeys = MODUL_VIP_TEACHING_STAGES.flatMap((s) =>
    s.items.map((i) => i.key)
  );
  assert.equal(stageKeys.length, 90);
  assert.equal(new Set(stageKeys).size, 90);
  for (const cItem of MODUL_VIP_CURRICULUM_ITEMS) {
    assert.ok(
      stageKeys.includes(cItem.no),
      `Missing curriculum item in MODUL_VIP_TEACHING_STAGES: ${cItem.no}`
    );
  }
  for (const sItem of MODUL_VIP_SIMULASI_ITEMS) {
    assert.ok(
      stageKeys.includes(sItem.key),
      `Missing simulation item in MODUL_VIP_TEACHING_STAGES: ${sItem.key}`
    );
  }
  assert.ok(
    MODUL_VIP_LATIHAN_GUIDES[13].steps[2].text.includes('seperti latihan 12')
  );

  const panduanHtml = renderToStaticMarkup(
    React.createElement(OwnerModulVipView, {
      checklistState: checklistWithStudents,
      students: [regStudent, accStudent, vipStudent],
      initialTab: 'panduan',
      onToggleItem: () => {},
      onUpdateNote: () => {},
      onToggleItemStudent: () => {},
      onSetItemStudents: () => {},
    })
  );
  const normalizedPanduanHtml = panduanHtml.replace(/<!-- -->/g, '');
  assert.ok(normalizedPanduanHtml.includes('ALUR MENGAJAR TERURUT'));
  assert.ok(normalizedPanduanHtml.includes('Tahap 1 · Kebiasaan Lab'));
  assert.ok(normalizedPanduanHtml.includes('Tahap 5 · Simulasi Kerja Admin Utuh'));
  assert.ok(normalizedPanduanHtml.includes('Progres Panduan: 3 / 90 Selesai'));
  assert.ok(normalizedPanduanHtml.includes('Disisipkan setelah 17–20'));

  // Verify auto-competency resolution for VIP and Accelerate certificates, while Regular stays untouched
  const vipCertMeta = buildVipCertificateLevelMeta(
    vipStudent,
    checklistWithStudents
  );
  assert.equal(vipCertMeta.assignedModulCount, 3);
  assert.equal(vipCertMeta.levelMeta.unlockedSkills.length, 3);
  assert.ok(
    vipCertMeta.levelMeta.unlockedSkills.some((s) =>
      s.includes('Rupiah dan pemisah ribuan')
    )
  );
  assert.ok(
    vipCertMeta.levelMeta.unlockedSkills.some((s) =>
      s.includes('Buka WhatsApp Web')
    )
  );

  const accCertMeta = applyModulVipCompetenciesToLevelMeta(
    accStudent,
    accelerateTierToCertificateLevelMeta(ACCELERATE_TIERS[0]),
    checklistWithStudents
  );
  assert.equal(accCertMeta.assignedModulCount, 1);
  assert.equal(accCertMeta.levelMeta.unlockedSkills.length, 1);
  assert.ok(
    accCertMeta.levelMeta.unlockedSkills[0].includes('Rupiah dan pemisah ribuan')
  );

  const regBaseMeta = accelerateTierToCertificateLevelMeta(ACCELERATE_TIERS[0]);
  const regCertMeta = applyModulVipCompetenciesToLevelMeta(
    regStudent,
    regBaseMeta,
    checklistWithStudents
  );
  assert.equal(regCertMeta.assignedModulCount, 0);
  assert.deepEqual(regCertMeta.levelMeta.unlockedSkills, regBaseMeta.unlockedSkills);

  // Verify CertificatesView shows auto-populated competency summary for VIP student
  const vipCertViewHtml = renderToStaticMarkup(
    React.createElement(CertificatesView, {
      user: {
        id: vipStudent.id,
        name: vipStudent.name,
        email: vipStudent.email,
        role: 'student',
        batch: vipStudent.batch,
        authProvider: 'email-code',
        studentRecordId: vipStudent.id,
      },
      currentStudent: vipStudent,
      allStudents: [vipStudent, accStudent, regStudent],
      modulVipChecklist: checklistWithStudents,
    })
  );
  assert.ok(vipCertViewHtml.includes('Auto-Kompetensi Sertifikat (3 Materi Modul VIP)'));
  assert.ok(vipCertViewHtml.includes('Rupiah dan pemisah ribuan'));

  // Cold-start opening of LoginView with empty cached students must NEVER auto-open registration form ("Formulir Pendaftaran Siswa Baru")
  const coldStartLoginHtml = renderToStaticMarkup(
    React.createElement(LoginView, {
      students: [],
      existingApplicantEmails: [],
      allowNewRegistration: true,
      registrationLocked: false,
      onAuthenticated: () => {},
      onSubmitApplicant: async () => {
        throw new Error('unused');
      },
      onBackToPublic: () => {},
    })
  );
  assert.equal(coldStartLoginHtml.includes('Formulir Pendaftaran Siswa Baru'), false);
  assert.ok(coldStartLoginHtml.includes('Sign In'));

  // Verify collapsible hidden-menu toggle renders in Owner sidebar
  const sidebarHtml = renderToStaticMarkup(
    React.createElement(LabSidebar, {
      user: {
        id: 'owner-1',
        name: 'Owner',
        email: 'exclusivecomputercourse@gmail.com',
        role: 'mentor',
        batch: 1,
        authProvider: 'email-code',
        canUseMentorTools: true,
      },
      activeLabMenu: 'modul-vip',
      theme: 'dark',
      onSelectLabMenu: () => {},
      onLogout: () => {},
      onToggleTheme: () => {},
    })
  );
  assert.ok(sidebarHtml.includes('Sembunyikan menu'));
  assert.ok(sidebarHtml.includes('Modul VIP'));

  // Verify Attendance rules:
  // 1) New student with empty attendanceDates reports 0% (0x) instead of fake 100% (1x)
  const freshStudent = makeSyntheticStudent({
    createdAt: '2026-12-26T10:00:00.000Z',
    attendanceDates: [],
    lastSessionDate: '',
  });
  const freshAtt = computeStudentAttendance(
    freshStudent,
    new Date('2026-12-27T10:00:00.000Z')
  );
  assert.equal(freshAtt.attendedSessions, 0);
  assert.equal(freshAtt.percentage, 0);

  // 2) Plain login without task work NEVER records attendance
  const afterLoginOnly = recordStudentLoginAttendance(freshStudent, '2026-12-27');
  assert.deepEqual(afterLoginOnly.attendanceDates, []);

  // 3) Task work from HP/mobile phone NEVER records attendance
  const afterPhoneTask = recordStudentTaskAttendance(freshStudent, '2026-12-27', {
    isPhoneDevice: true,
  });
  assert.deepEqual(afterPhoneTask.attendanceDates, []);

  // 4) Task work from Lab PC/desktop DOES record attendance (100% 1x)
  const afterLabTask = recordStudentTaskAttendance(freshStudent, '2026-12-27', {
    isPhoneDevice: false,
  });
  assert.deepEqual(afterLabTask.attendanceDates, ['2026-12-27']);
  const labAtt = computeStudentAttendance(
    afterLabTask,
    new Date('2026-12-27T10:00:00.000Z')
  );
  assert.equal(labAtt.attendedSessions, 1);
  assert.equal(labAtt.percentage, 100);

  // Verify Accelerate sidebar exposes "Mengetik 10 Menit" menu & AccelerateTypingView renders fresh 10-minute session
  const accelStudentRecord = makeSyntheticStudent({
    id: 'stu-accel-typing-menu',
    name: 'Siswa Accelerate',
    learningTrack: 'accelerate',
  });
  const accelStudentAuth: AuthUser = {
    id: accelStudentRecord.id,
    name: accelStudentRecord.name,
    email: accelStudentRecord.email,
    role: 'student',
    batch: 2,
    authProvider: 'email-code',
    studentRecordId: accelStudentRecord.id,
    canUseMentorTools: false,
  };
  const accelSidebarHtml = renderToStaticMarkup(
    React.createElement(LabSidebar, {
      user: accelStudentAuth,
      activeLabMenu: 'typing',
      learningTrack: 'accelerate',
      theme: 'dark',
      onSelectLabMenu: () => {},
      onLogout: () => {},
      onToggleTheme: () => {},
    })
  );
  assert.ok(accelSidebarHtml.includes('Mengetik 10 Menit'));
  assert.ok(accelSidebarHtml.includes('Tiered Tests (1–4)'));

  const accelTypingHtml = renderToStaticMarkup(
    React.createElement(AccelerateTypingView, {
      user: accelStudentAuth,
      currentStudent: accelStudentRecord,
      sessionOpenCount: 1,
      onProceedToModules: () => {},
    })
  );
  assert.ok(accelTypingHtml.includes('Menu Khusus Mengetik 10 Menit'));
  assert.ok(accelTypingHtml.includes('10:00'));
  assert.ok(accelTypingHtml.includes('SESI MENGETIK 10 MENIT'));
  assert.ok(accelTypingHtml.includes('Buka Modul (Tier 1–4)'));

  // Verify TypingProgressPanel renders across all 3 student dashboards (Regular, Accelerate, Accelerate VIP)
  const studentWithTypingHistory = makeSyntheticStudent({
    id: 'stu-typing-dash-check',
    name: 'Siswa Typing Progres',
    bestTypingWpm: 36,
    bestTypingScore: 95,
    typingHistoryCount: 2,
    typingCompletedKeys: ['L0-S1', 'L0-S2'],
    typingHistory: [
      {
        wpm: 36,
        score: 95,
        accuracy: 98,
        predicate: 'Sangat Baik',
        completedAt: '2026-12-27T14:00:00.000Z',
        label: 'Accelerate Tier 1',
      },
      {
        wpm: 29,
        score: 84,
        accuracy: 94,
        predicate: 'Baik',
        completedAt: '2026-12-20T14:00:00.000Z',
        label: 'Level 0',
      },
    ],
  });
  for (const track of ['regular', 'accelerate', 'accelerate-vip'] as const) {
    const stuTrack = { ...studentWithTypingHistory, learningTrack: track };
    const authUser: AuthUser = {
      id: stuTrack.id,
      name: stuTrack.name,
      email: stuTrack.email,
      role: 'student',
      batch: 1,
      authProvider: 'email-code',
      studentRecordId: stuTrack.id,
      canUseMentorTools: false,
    };
    const dashMarkup = renderToStaticMarkup(
      track === 'regular'
        ? React.createElement(StudentDashboardView, {
            user: authUser,
            currentStudent: stuTrack,
            onOpenMenu: () => {},
          })
        : track === 'accelerate'
          ? React.createElement(AccelerateDashboardView, {
              user: authUser,
              currentStudent: stuTrack,
              onOpenMenu: () => {},
            })
          : React.createElement(AccelerateVipDashboardView, {
              user: authUser,
              currentStudent: stuTrack,
              onOpenMenu: () => {},
            })
    );
    assert.ok(dashMarkup.includes('Progres Latihan Mengetik'));
    assert.ok(dashMarkup.includes('36 WPM'));
    assert.ok(dashMarkup.includes('29 WPM'));
    assert.ok(dashMarkup.includes('Simulasi &amp; Panduan Cepat'));
    assert.ok(dashMarkup.includes('Simulasi Dasar PC &amp; Panduan Pelengkap'));
    if (track === 'regular') {
      assert.ok(dashMarkup.includes('>L10<'));
      const stuL3 = { ...stuTrack, level: 3 };
      const dashL3Markup = renderToStaticMarkup(
        React.createElement(StudentDashboardView, {
          user: authUser,
          currentStudent: stuL3,
          onOpenMenu: () => {},
        })
      );
      assert.ok(dashL3Markup.includes('Ujian Tahun Ke-1 (2 Tugas)'));
      assert.ok(!dashL3Markup.includes('Take Quiz'));
    }
  }
}

function testScenarioJEccQuickGuideAndSimulations() {
  assert.equal(ECC_EQUIPMENT_SIMULATIONS.length, 13);
  assert.equal(ECC_PROTOTYPE_SIMULATIONS.length, 3);
  assert.equal(ECC_SUPPLEMENTARY_GROUPS.length, 8);
  assert.equal(ECC_SUPPLEMENTARY_LESSONS.length, 165);

  const equipmentIds = new Set(ECC_EQUIPMENT_SIMULATIONS.map((item) => item.id));
  assert.equal(equipmentIds.size, 13);
  assert.ok(equipmentIds.has('ECC-01.02.001'));
  assert.ok(equipmentIds.has('ECC-01.02.013'));

  const protoIds = new Set(ECC_PROTOTYPE_SIMULATIONS.map((item) => item.id));
  assert.deepEqual(
    [...protoIds].sort(),
    ['ECC-01.01.003', 'ECC-01.04.006', 'ECC-02.01.004']
  );

  const groupCodes = ECC_SUPPLEMENTARY_GROUPS.map((g) => g.id);
  assert.deepEqual(groupCodes, ['01.03', '01.04', '01.05', '01.06', '01.07', '01.08', '02.03', '02.05']);

  const suppLessonIds = new Set(ECC_SUPPLEMENTARY_LESSONS.map((l) => l.id));
  assert.equal(suppLessonIds.size, 165);
  assert.ok(
    ECC_SUPPLEMENTARY_LESSONS.every(
      (l) => l.steps.length > 0 && l.objective.trim().length > 0
    )
  );

  const simModalHtml = renderToStaticMarkup(
    React.createElement(EccQuickGuideModal, {
      open: true,
      initialTab: 'simulations',
      onClose: () => {},
    })
  );
  assert.ok(simModalHtml.includes('Simulasi Alat Kantor (16 Animasi)'));
  assert.ok(simModalHtml.includes('ECC-01.02.001'));
  assert.ok(simModalHtml.includes('ECC-01.01.003'));

  const guideModalHtml = renderToStaticMarkup(
    React.createElement(EccQuickGuideModal, {
      open: true,
      initialTab: 'guides',
      onClose: () => {},
    })
  );
  assert.ok(guideModalHtml.includes('Panduan Cepat Windows, File, PDF &amp; MS Office'));
  assert.ok(guideModalHtml.includes('Urutan Langkah Praktik Cepat'));
  assert.ok(guideModalHtml.includes('02.03'));
  assert.ok(guideModalHtml.includes('02.05'));
}

function testScenarioKProgressiveTypingTierAndVip() {
  const fresh = makeSyntheticStudent({
    id: 'stu-prog-typing-0',
    learningTrack: 'accelerate',
    typingHistoryCount: 0,
    typingCompletedKeys: [],
    attendanceDates: [],
  });
  const stage0 = resolveProgressiveTypingLevel(fresh);
  assert.equal(stage0.level, 0);
  assert.equal(stage0.targetWpm, 10);

  // Same-day login/refresh (1 unique date) stays at L0
  const sameDay = resolveProgressiveTypingLevel({
    ...fresh,
    attendanceDates: ['2026-12-29'],
  });
  assert.equal(sameDay.level, 0);

  // Completed 3 typing sessions -> L3 (22 WPM)
  const stage3 = resolveProgressiveTypingLevel({
    ...fresh,
    typingHistoryCount: 3,
  });
  assert.equal(stage3.level, 3);
  assert.equal(stage3.targetWpm, 22);

  // Multi-day attendance advances cleanly, capped at L10 (35 WPM)
  const stage10 = resolveProgressiveTypingLevel({
    ...fresh,
    typingHistoryCount: 15,
  });
  assert.equal(stage10.level, 10);
  assert.equal(stage10.targetWpm, 35);

  // Verify AccelerateTypingView renders L0 for fresh student and L3 after 3 sessions
  const accelAuthFresh: AuthUser = {
    id: fresh.id,
    name: fresh.name,
    email: fresh.email,
    role: 'student',
    batch: 2,
    authProvider: 'email-code',
    studentRecordId: fresh.id,
    canUseMentorTools: false,
  };
  const accelFreshHtml = renderToStaticMarkup(
    React.createElement(AccelerateTypingView, {
      user: accelAuthFresh,
      currentStudent: fresh,
      sessionOpenCount: 1,
      onProceedToModules: () => {},
    })
  ).replace(/<!-- -->/g, '');
  assert.ok(accelFreshHtml.includes('Tahap L0/10'));
  assert.ok(accelFreshHtml.includes('Target Ketik L0: 10 WPM'));

  const accelStage3Html = renderToStaticMarkup(
    React.createElement(AccelerateTypingView, {
      user: accelAuthFresh,
      currentStudent: { ...fresh, typingHistoryCount: 3 },
      sessionOpenCount: 1,
      onProceedToModules: () => {},
    })
  ).replace(/<!-- -->/g, '');
  assert.ok(accelStage3Html.includes('Tahap L3/10'));
  assert.ok(accelStage3Html.includes('Target Ketik L3: 22 WPM'));

  // Verify AccelerateVipWorkspaceView also starts at L0 and climbs to L2 after 2 sessions
  const vipFresh = makeSyntheticStudent({
    id: 'stu-prog-vip-0',
    learningTrack: 'accelerate-vip',
    typingHistoryCount: 0,
    typingCompletedKeys: [],
    attendanceDates: [],
  });
  const vipAuth: AuthUser = {
    id: vipFresh.id,
    name: vipFresh.name,
    email: vipFresh.email,
    role: 'student',
    batch: 1,
    authProvider: 'email-code',
    studentRecordId: vipFresh.id,
    canUseMentorTools: false,
  };
  const vipFreshHtml = renderToStaticMarkup(
    React.createElement(AccelerateVipWorkspaceView, {
      user: vipAuth,
      currentStudent: vipFresh,
      onTypingStart: () => {},
      onSaveTypingScore: () => {},
      onCompleteTypingGate: () => {},
      onSaveModuleSubmission: () => {},
    })
  ).replace(/<!-- -->/g, '');
  assert.ok(vipFreshHtml.includes('Tahap L0/10 · Target 10 WPM'));

  const vipStage2Html = renderToStaticMarkup(
    React.createElement(AccelerateVipWorkspaceView, {
      user: vipAuth,
      currentStudent: { ...vipFresh, typingHistoryCount: 2 },
      onTypingStart: () => {},
      onSaveTypingScore: () => {},
      onCompleteTypingGate: () => {},
      onSaveModuleSubmission: () => {},
    })
  ).replace(/<!-- -->/g, '');
  assert.ok(vipStage2Html.includes('Tahap L2/10 · Target 20 WPM'));
}

async function main() {
  testScenarioAAssessmentAndGraduation();
  await testScenarioBEvidenceAndSync();
  testScenarioDTrackIsolationAndRendering();
  await testScenarioEVipTrackAndWorkbookModules();
  testScenarioFVipHomeScreenTimeGuard();
  testScenarioGSeatPlannerVipOptionA();
  testScenarioHStudentPreviewMode();
  testScenarioIOwnerModulVipMenu();
  testScenarioJEccQuickGuideAndSimulations();
  testScenarioKProgressiveTypingTierAndVip();
  console.log(
    'ALL ACCELERATE & VIP REGRESSION TESTS PASSED (Paket A Assessment, Paket B Sync/Evidence, Paket D Track Isolation, Paket E VIP 12 Modules & Formulas, Paket F VIP Home Screen Time Guard, Paket G VIP 1-Page Seat Planner, Paket H Student Preview Mode, Paket I Owner Modul VIP Menu, Paket J ECC Quick Guide & 16 Animations, Paket K Progressive Typing L0->L10 verified)'
  );
}

main().catch((err) => {
  console.error('ACCELERATE REGRESSION FAILED:', err);
  process.exit(1);
});
