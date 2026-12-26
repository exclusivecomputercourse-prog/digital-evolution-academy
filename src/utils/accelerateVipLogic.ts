import { PASSING_SCORE_THRESHOLD } from '../data/mockData';
import {
  AccelerateScoreCorrection,
  AccelerateSyncStatus,
  AccelerateVipModuleNumber,
  AccelerateVipModuleStatus,
  AccelerateVipModuleSubmission,
  AccelerateVipProgress,
  StudentRecord,
} from '../types/lms';
import { validateAccelerateEvidenceUrl } from './accelerateLogic';
import {
  clearVipDraft,
  saveVipDraft,
  saveVipDraftCapture,
} from './accelerateVipDraftStorage';

export const VIP_TOTAL_MODULES = 12;

export function validateVipEvidenceUrl(
  rawUrl: string,
  moduleNumber: AccelerateVipModuleNumber
): { valid: boolean; error?: string; normalizedUrl?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: `Tempel tautan Google Sheets / file Spreadsheet kerja untuk Modul ${moduleNumber} terlebih dahulu.`,
    };
  }
  // Delegate to hardened HTTPS + hostname + file-id validator (Tier 2 requires Google Sheets workbook / Drive Excel)
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: 'Format URL tidak valid. Gunakan tautan lengkap https://docs.google.com/spreadsheets/d/...',
    };
  }
  const host = parsed.hostname.toLowerCase();
  if (parsed.protocol !== 'https:') {
    return { valid: false, error: 'Tautan bukti wajib menggunakan HTTPS (https://).' };
  }
  if (
    host === 'docs.google.com' ||
    host === 'sheets.google.com'
  ) {
    // Use Tier 2 Google Sheets strict validator (rejects Docs/Slides/root/fake)
    return validateAccelerateEvidenceUrl(trimmed, 2, 'primary');
  }
  // Also allow valid Drive Excel/Spreadsheet share links if workbook is shared via Google Drive
  if (host === 'drive.google.com') {
    const path = parsed.pathname;
    if (
      /^\/file\/(?:u\/\d+\/)?d\/[a-zA-Z0-9_-]{10,}/.test(path) ||
      (path === '/open' && /^[a-zA-Z0-9_-]{10,}$/.test(parsed.searchParams.get('id') ?? ''))
    ) {
      return { valid: true, normalizedUrl: parsed.toString() };
    }
    return {
      valid: false,
      error: 'Tautan Google Drive wajib merujuk langsung ke file (/file/d/ID), bukan beranda Drive.',
    };
  }
  return {
    valid: false,
    error: `Modul ${moduleNumber} (Accelerate VIP Spreadsheet) wajib menggunakan tautan Google Sheets (docs.google.com/spreadsheets/d/...) atau file Google Drive.`,
  };
}

export function hasVipModuleValidProof(
  sub: Partial<AccelerateVipModuleSubmission> | null | undefined,
  moduleNumber: AccelerateVipModuleNumber
): boolean {
  if (!sub) return false;
  const candidateUrl = sub.verifiedSnapshot?.workUrl ?? sub.workUrl ?? '';
  return validateVipEvidenceUrl(candidateUrl, moduleNumber).valid;
}

export function computeSequentialVipState(
  rawProgress: Partial<AccelerateVipProgress> | null | undefined
): AccelerateVipProgress {
  const rawModules = rawProgress?.modules ?? {};
  const normalizedModules: Record<number, AccelerateVipModuleSubmission> = {};
  let priorPassed = true;
  let completedCount = 0;
  let firstUnpassed: AccelerateVipModuleNumber = 12;
  let foundFirstUnpassed = false;

  for (let m = 1; m <= VIP_TOTAL_MODULES; m++) {
    const modNum = m as AccelerateVipModuleNumber;
    const rawSub = rawModules[modNum] ?? rawModules[String(modNum) as unknown as number];
    if (!rawSub) {
      if (!foundFirstUnpassed) {
        firstUnpassed = modNum;
        foundFirstUnpassed = true;
      }
      priorPassed = false;
      continue;
    }

    const hasValidScore =
      typeof rawSub.score === 'number' &&
      Number.isFinite(rawSub.score) &&
      rawSub.score >= PASSING_SCORE_THRESHOLD &&
      rawSub.score <= 100;
    const hasValidProof = hasVipModuleValidProof(rawSub, modNum);
    const isActuallyPassed =
      priorPassed &&
      rawSub.status === 'passed' &&
      hasValidScore &&
      hasValidProof &&
      rawSub.storageConfirmed !== false;

    let effectiveStatus: AccelerateVipModuleStatus = rawSub.status;
    if (rawSub.status === 'passed' && !isActuallyPassed) {
      effectiveStatus = hasValidProof ? 'submitted' : 'in_progress';
    }

    const effectiveSnapshot = isActuallyPassed
      ? rawSub.verifiedSnapshot ?? {
          workUrl: (rawSub.workUrl ?? '').trim(),
          ...(rawSub.notes ? { notes: rawSub.notes } : {}),
          ...(rawSub.captureDataUrl ? { captureDataUrl: rawSub.captureDataUrl } : {}),
          submittedAt: rawSub.submittedAt ?? rawSub.verifiedAt ?? new Date().toISOString(),
          verifiedAt: rawSub.verifiedAt ?? new Date().toISOString(),
          score: rawSub.score!,
          mentorReviewed: true as const,
        }
      : rawSub.verifiedSnapshot;

    normalizedModules[modNum] = {
      ...rawSub,
      moduleNumber: modNum,
      status: effectiveStatus,
      ...(effectiveSnapshot ? { verifiedSnapshot: effectiveSnapshot } : {}),
    };

    if (isActuallyPassed) {
      completedCount += 1;
    } else {
      if (!foundFirstUnpassed) {
        firstUnpassed = modNum;
        foundFirstUnpassed = true;
      }
      priorPassed = false;
    }
  }

  const finalPassedSub = normalizedModules[12];
  const isGraduated = completedCount === VIP_TOTAL_MODULES && finalPassedSub?.status === 'passed';
  const progressPct = Math.round((completedCount / VIP_TOTAL_MODULES) * 100);
  const certificateScore = isGraduated
    ? finalPassedSub.verifiedSnapshot?.score ?? finalPassedSub.score
    : undefined;
  const certificateIssuedAt = isGraduated
    ? finalPassedSub.verifiedSnapshot?.verifiedAt ?? finalPassedSub.verifiedAt
    : undefined;

  return {
    activeModule: firstUnpassed,
    completedCount,
    totalModules: 12,
    progressPct,
    graduated: isGraduated,
    ...(isGraduated
      ? {
          graduatedAt:
            rawProgress?.graduatedAt ?? certificateIssuedAt ?? new Date().toISOString(),
          certificateScore,
          certificateIssuedAt,
        }
      : {}),
    updatedAt: rawProgress?.updatedAt,
    modules: normalizedModules,
  };
}

export interface VipGradeValidationResult {
  valid: boolean;
  numericScore?: number;
  error?: string;
}

export function validateVipModuleGrading(params: {
  progress: AccelerateVipProgress;
  moduleNumber: AccelerateVipModuleNumber;
  score: string | number;
  pass: boolean;
  mentorReviewed: boolean;
  correctionReason?: string;
}): VipGradeValidationResult {
  const { progress, moduleNumber, score, pass, mentorReviewed, correctionReason } = params;
  const rawStr = typeof score === 'number' ? String(score) : score.trim();
  if (!rawStr) {
    return { valid: false, error: 'Nilai wajib diisi (0–100). Nilai kosong tidak dapat disimpan.' };
  }
  const numericScore = Number(rawStr);
  if (!Number.isFinite(numericScore) || numericScore < 0 || numericScore > 100) {
    return { valid: false, error: 'Nilai harus berupa angka valid pada rentang 0–100.' };
  }
  const roundedScore = Math.round(numericScore);
  const seq = computeSequentialVipState(progress);
  const sub = seq.modules[moduleNumber];

  if (pass) {
    for (let m = 1; m < moduleNumber; m++) {
      if (seq.modules[m]?.status !== 'passed') {
        return {
          valid: false,
          error: `Modul ${m} belum lulus. Kelulusan Accelerate VIP wajib berurutan (Modul 1 → 12).`,
        };
      }
    }
    if (!sub || !hasVipModuleValidProof(sub, moduleNumber)) {
      return {
        valid: false,
        error: `Siswa belum mengumpulkan tautan Spreadsheet yang sah untuk Modul ${moduleNumber}.`,
      };
    }
    if (sub.storageConfirmed === false || sub.syncStatus === 'sync_failed') {
      return {
        valid: false,
        error: 'Bukti modul ini belum terkonfirmasi tersimpan di server.',
      };
    }
    if (!mentorReviewed) {
      return {
        valid: false,
        error: 'Centang konfirmasi bahwa Mentor telah memeriksa lembar kerja & rumus siswa.',
      };
    }
    if (roundedScore < PASSING_SCORE_THRESHOLD) {
      return {
        valid: false,
        error: `Nilai ${roundedScore}% di bawah KKM kelulusan (${PASSING_SCORE_THRESHOLD}%). Gunakan Save Score tanpa Pass.`,
      };
    }
  }

  if (sub?.verifiedSnapshot && !pass && typeof sub.verifiedSnapshot.score === 'number') {
    if (!(correctionReason ?? '').trim()) {
      return {
        valid: false,
        error: 'Sertakan alasan koreksi nilai saat mengubah status modul yang sudah disahkan.',
      };
    }
  }

  return { valid: true, numericScore: roundedScore };
}

export function applyVipModuleGradeToStudent(
  student: StudentRecord,
  moduleNumber: AccelerateVipModuleNumber,
  params: {
    score: string | number;
    pass: boolean;
    mentorReviewed?: boolean;
    mentorFeedback?: string;
    correctionReason?: string;
  },
  nowIso: string = new Date().toISOString()
): { updatedStudent?: StudentRecord; validation: VipGradeValidationResult } {
  const current = computeSequentialVipState(student.accelerateVipProgress);
  const validation = validateVipModuleGrading({
    progress: current,
    moduleNumber,
    score: params.score,
    pass: params.pass,
    mentorReviewed: Boolean(params.mentorReviewed),
    correctionReason: params.correctionReason,
  });

  if (!validation.valid || validation.numericScore === undefined) {
    return { validation };
  }

  const finalScore = validation.numericScore;
  const existing = current.modules[moduleNumber];
  if (!existing) {
    return {
      validation: { valid: false, error: `Data Modul ${moduleNumber} belum ada.` },
    };
  }

  const history: AccelerateScoreCorrection[] = [...(existing.correctionHistory ?? [])];
  if (typeof existing.score === 'number' && (existing.score !== finalScore || !params.pass)) {
    history.push({
      previousScore: existing.score,
      newScore: finalScore,
      previousStatus: existing.status,
      newStatus: params.pass ? 'passed' : 'needs_revision',
      reason: params.correctionReason?.trim() || 'Pembaruan nilai Mentor',
      correctedAt: nowIso,
    });
  }

  let nextSub: AccelerateVipModuleSubmission;
  if (params.pass) {
    const lockedWorkUrl =
      existing.revisionStatus === 'submitted' &&
      existing.revisionWorkUrl &&
      validateVipEvidenceUrl(existing.revisionWorkUrl, moduleNumber).valid
        ? existing.revisionWorkUrl
        : existing.verifiedSnapshot?.workUrl ?? existing.workUrl ?? '';

    nextSub = {
      ...existing,
      moduleNumber,
      status: 'passed',
      syncStatus: existing.syncStatus ?? 'synced',
      storageConfirmed: true,
      score: finalScore,
      verifiedAt: nowIso,
      mentorReviewed: true,
      mentorFeedback: params.mentorFeedback?.trim() || existing.mentorFeedback,
      verifiedSnapshot: {
        workUrl: lockedWorkUrl,
        ...(existing.notes ? { notes: existing.notes } : {}),
        ...(existing.captureDataUrl ? { captureDataUrl: existing.captureDataUrl } : {}),
        submittedAt: existing.submittedAt ?? nowIso,
        verifiedAt: nowIso,
        score: finalScore,
        mentorReviewed: true,
      },
      ...(history.length > 0 ? { correctionHistory: history } : {}),
    };
  } else {
    nextSub = {
      ...existing,
      moduleNumber,
      status: 'needs_revision',
      score: finalScore,
      mentorReviewed: Boolean(params.mentorReviewed),
      mentorFeedback: params.mentorFeedback?.trim() || existing.mentorFeedback,
      ...(existing.verifiedSnapshot && params.correctionReason
        ? { verifiedSnapshot: undefined, verifiedAt: undefined }
        : {}),
      ...(history.length > 0 ? { correctionHistory: history } : {}),
    };
  }

  const nextModules: Record<number, AccelerateVipModuleSubmission> = {
    ...current.modules,
    [moduleNumber]: nextSub,
  };
  const nextProgress = computeSequentialVipState({
    ...current,
    updatedAt: nowIso,
    modules: nextModules,
  });

  const updatedStudent: StudentRecord = {
    ...student,
    lastVerifiedAt: params.pass ? nowIso : student.lastVerifiedAt,
    liveActivity: {
      kind: params.pass ? 'idle' : 'working',
      level: moduleNumber,
      stepIndex: 0,
      label: params.pass
        ? `VIP Modul ${moduleNumber} Disahkan Mentor (${finalScore}%)`
        : `VIP Modul ${moduleNumber} Dinilai Mentor (${finalScore}%)`,
      updatedAt: nowIso,
    },
    accelerateVipProgress: nextProgress,
  };

  return { updatedStudent, validation };
}

export function buildStudentVipSubmissionPatch(params: {
  moduleNumber: AccelerateVipModuleNumber;
  existingSub?: AccelerateVipModuleSubmission;
  workUrl: string;
  notes: string;
  captureDataUrl?: string;
  submitForReview: boolean;
  nowIso?: string;
}): { ok: true; submission: AccelerateVipModuleSubmission } | { ok: false; error: string } {
  const { moduleNumber, existingSub, workUrl, notes, captureDataUrl, submitForReview } = params;
  const nowIso = params.nowIso ?? new Date().toISOString();
  const trimmedUrl = workUrl.trim();
  const trimmedNotes = notes.trim();

  if (submitForReview) {
    const check = validateVipEvidenceUrl(trimmedUrl, moduleNumber);
    if (!check.valid) {
      return { ok: false, error: check.error ?? 'Tautan bukti tidak valid.' };
    }
  }

  // Never overwrite or downgrade an already passed snapshot
  if (existingSub?.status === 'passed') {
    return {
      ok: true,
      submission: {
        ...existingSub,
        revisionWorkUrl: trimmedUrl,
        ...(trimmedNotes ? { revisionNotes: trimmedNotes } : { revisionNotes: undefined }),
        ...(captureDataUrl ? { revisionCaptureDataUrl: captureDataUrl } : { revisionCaptureDataUrl: undefined }),
        revisionStatus: submitForReview ? 'submitted' : 'draft',
        revisionSubmittedAt: submitForReview ? nowIso : existingSub.revisionSubmittedAt,
        syncStatus: 'saving',
        syncError: undefined,
      },
    };
  }

  return {
    ok: true,
    submission: {
      ...existingSub,
      moduleNumber,
      status: submitForReview ? 'submitted' : 'in_progress',
      syncStatus: 'saving',
      syncError: undefined,
      storageConfirmed: false,
      workUrl: trimmedUrl || undefined,
      notes: trimmedNotes || undefined,
      captureDataUrl,
      submittedAt: submitForReview ? nowIso : existingSub?.submittedAt,
    },
  };
}

export interface ExecuteVipSubmissionResult {
  ok: boolean;
  syncStatus: AccelerateSyncStatus;
  submission?: AccelerateVipModuleSubmission;
  staleEditedDuringSync?: boolean;
  error?: string;
}

export async function executeVipSubmission(params: {
  studentId: string;
  moduleNumber: AccelerateVipModuleNumber;
  existingSub?: AccelerateVipModuleSubmission;
  workUrl: string;
  notes: string;
  captureDataUrl?: string;
  submitForReview: boolean;
  editedRevision: number;
  getLatestRevision: () => number;
  persistToCloud: (
    candidate: AccelerateVipModuleSubmission,
    submitForReview: boolean
  ) => Promise<{ syncedToCloud: boolean; errorMessage?: string }>;
}): Promise<ExecuteVipSubmissionResult> {
  const draftSave = saveVipDraft(params.studentId, params.moduleNumber, {
    workUrl: params.workUrl,
    notes: params.notes,
    updatedAt: new Date().toISOString(),
  });
  const capSave = saveVipDraftCapture(
    params.studentId,
    params.moduleNumber,
    params.captureDataUrl
  );
  if (!draftSave.saved || !capSave.saved) {
    return {
      ok: false,
      syncStatus: 'sync_failed',
      error: (!draftSave.saved ? draftSave.error : undefined) ?? (!capSave.saved ? capSave.error : undefined),
    };
  }

  const built = buildStudentVipSubmissionPatch(params);
  if (!built.ok) {
    return { ok: false, syncStatus: 'local_draft', error: built.error };
  }

  try {
    const cloudRes = await params.persistToCloud(built.submission, params.submitForReview);
    if (!cloudRes.syncedToCloud) {
      return {
        ok: false,
        syncStatus: 'sync_failed',
        submission: {
          ...built.submission,
          syncStatus: 'sync_failed',
          syncError: cloudRes.errorMessage,
          storageConfirmed: false,
        },
        error:
          cloudRes.errorMessage ??
          'Gagal menyinkronkan bukti modul ke Cloud Firestore. Draf tetap tersimpan lokal.',
      };
    }

    if (params.getLatestRevision() !== params.editedRevision) {
      return {
        ok: true,
        syncStatus: 'local_draft',
        staleEditedDuringSync: true,
        submission: built.submission,
        error:
          'Anda mengubah tautan/catatan saat proses sinkronisasi berjalan. Klik simpan/kirim ulang untuk versi terbaru.',
      };
    }

    clearVipDraft(params.studentId, params.moduleNumber);
    return {
      ok: true,
      syncStatus: 'synced',
      submission: {
        ...built.submission,
        syncStatus: 'synced',
        syncError: undefined,
        storageConfirmed: true,
      },
    };
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message
        : 'Gagal menyinkronkan bukti modul ke server.';
    return {
      ok: false,
      syncStatus: 'sync_failed',
      submission: {
        ...built.submission,
        syncStatus: 'sync_failed',
        syncError: msg,
        storageConfirmed: false,
      },
      error: msg,
    };
  }
}
