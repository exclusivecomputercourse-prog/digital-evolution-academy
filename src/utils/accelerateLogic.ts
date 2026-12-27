import { PASSING_SCORE_THRESHOLD } from '../data/mockData';
import {
  AccelerateScoreCorrection,
  AccelerateStudentProgress,
  AccelerateTierNumber,
  AccelerateTierSubmission,
  AccelerateVerifiedSnapshot,
  StudentRecord,
} from '../types/lms';
import {
  saveAccelerateTierDraft,
} from './accelerateDraftStorage';
import type { StorageLike } from './projectDraftStorage';

export type AccelerateEvidenceSlotKind = 'primary' | 'secondary';

export interface AccelerateUrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  host?: string;
  detectedService?:
    | 'google_docs'
    | 'google_sheets'
    | 'google_slides'
    | 'google_forms'
    | 'google_drive'
    | 'apps_script'
    | 'portfolio_web';
  fileId?: string;
  isGenericDriveLink?: boolean;
  warning?: string;
  error?: string;
}

const BLOCKED_PLACEHOLDER_HOSTS = new Set([
  'example.com',
  'www.example.com',
  'example.org',
  'www.example.org',
  'example.net',
  'www.example.net',
  'example.invalid',
  'test.invalid',
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
]);

function isBlockedHostname(host: string): boolean {
  if (!host || !host.includes('.')) return true;
  if (BLOCKED_PLACEHOLDER_HOSTS.has(host)) return true;
  if (host.endsWith('.invalid') || host.endsWith('.local') || host.endsWith('.test')) {
    return true;
  }
  return false;
}

function matchGoogleDriveId(url: URL): string | null {
  const path = url.pathname;
  const fileMatch = path.match(/^\/file\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{10,})/);
  const folderMatch = path.match(
    /^\/drive\/(?:u\/\d+\/)?folders\/([a-zA-Z0-9_-]{10,})/
  );
  const openId = path === '/open' ? url.searchParams.get('id') : null;
  const validOpenId =
    openId && /^[a-zA-Z0-9_-]{10,}$/.test(openId) ? openId : null;
  return fileMatch?.[1] ?? folderMatch?.[1] ?? validOpenId;
}

/**
 * Strictly validates an evidence URL against the rules of the selected Accelerate Tier.
 * Rejects empty primary links, plain text, non-HTTPS URLs, fake/example/invalid domains,
 * homepage root URLs without a real file/project path, and wrong Google Workspace file types.
 */
export function validateAccelerateEvidenceUrl(
  rawUrl: string,
  tier: AccelerateTierNumber,
  slotKind: AccelerateEvidenceSlotKind = 'primary'
): AccelerateUrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    if (slotKind === 'secondary') {
      return { valid: true };
    }
    return {
      valid: false,
      error: `Tautan utama Tier ${tier} wajib diisi dengan URL berkas yang sah.`,
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error:
        'Format tautan tidak valid. Tempel URL lengkap yang diawali https:// (bukan teks biasa).',
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: 'Tautan bukti wajib menggunakan protokol aman https://.',
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (isBlockedHostname(host)) {
    return {
      valid: false,
      error:
        'Domain contoh/lokal (seperti example.invalid atau localhost) tidak dapat diterima sebagai bukti pekerjaan.',
    };
  }

  const path = parsed.pathname;

  // 1. Google Docs / Sheets / Slides / Forms parser
  if (host === 'docs.google.com') {
    const docsId = path.match(/^\/document\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{10,})/)?.[1];
    const sheetsId = path.match(
      /^\/spreadsheets\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{10,})/
    )?.[1];
    const slidesId = path.match(
      /^\/presentation\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{10,})/
    )?.[1];
    const formsId = path.match(/^\/forms\/(?:u\/\d+\/)?d\/(?:e\/)?([a-zA-Z0-9_-]{10,})/)?.[1];

    if (docsId) {
      if (tier === 2 && slotKind === 'primary') {
        return {
          valid: false,
          detectedService: 'google_docs',
          error:
            'Tier 2 mewajibkan tautan Google Sheets (/spreadsheets/d/...) agar Mentor dapat memeriksa 24 rumus ISFORMULA, Pivot & Dasbor Toko Karya.',
        };
      }
      if (tier === 4 && slotKind === 'primary') {
        return {
          valid: false,
          detectedService: 'google_docs',
          error:
            'Tautan utama Tier 4 memerlukan bukti otomasi/aplikasi (Google Forms, Google Sheets, Apps Script, atau URL aplikasi web portofolio). Gunakan kolom kedua untuk dokumen pendukung.',
        };
      }
      return {
        valid: true,
        normalizedUrl: trimmed,
        host,
        detectedService: 'google_docs',
        fileId: docsId,
      };
    }

    if (sheetsId) {
      if (tier === 1 && slotKind === 'primary') {
        return {
          valid: false,
          detectedService: 'google_sheets',
          error:
            'Tier 1 menguji Google Docs (CV ATS & Surat Resmi), bukan Google Sheets. Tempel tautan /document/d/...',
        };
      }
      return {
        valid: true,
        normalizedUrl: trimmed,
        host,
        detectedService: 'google_sheets',
        fileId: sheetsId,
      };
    }

    if (slidesId) {
      if (tier === 1 && slotKind === 'primary') {
        return {
          valid: false,
          detectedService: 'google_slides',
          error: 'Tier 1 memerlukan tautan Google Docs (/document/d/...) atau Google Drive.',
        };
      }
      if (tier === 2 && slotKind === 'primary') {
        return {
          valid: false,
          detectedService: 'google_slides',
          error: 'Tier 2 memerlukan tautan Google Sheets (/spreadsheets/d/...), bukan Slides.',
        };
      }
      return {
        valid: true,
        normalizedUrl: trimmed,
        host,
        detectedService: 'google_slides',
        fileId: slidesId,
      };
    }

    if (formsId) {
      if (tier !== 4) {
        return {
          valid: false,
          detectedService: 'google_forms',
          error: `Tautan Google Forms tidak sesuai dengan spesifikasi tugas Tier ${tier}.`,
        };
      }
      return {
        valid: true,
        normalizedUrl: trimmed,
        host,
        detectedService: 'google_forms',
        fileId: formsId,
      };
    }

    return {
      valid: false,
      error:
        'Halaman utama docs.google.com tanpa ID berkas ditolak. Buka berkas tugasnya terlebih dahulu lalu salin tautan lengkap (.../d/ID_BERKAS/...).',
    };
  }

  // 2. Google Drive parser
  if (host === 'drive.google.com') {
    const driveId = matchGoogleDriveId(parsed);
    if (!driveId) {
      return {
        valid: false,
        error:
          'Halaman utama drive.google.com belum memuat ID file atau folder yang sah.',
      };
    }
    return {
      valid: true,
      normalizedUrl: trimmed,
      host,
      detectedService: 'google_drive',
      fileId: driveId,
      isGenericDriveLink: true,
      warning:
        tier === 2
          ? 'Tautan Google Drive umum — Mentor akan memastikan berkas dapat dibuka sebagai Google Sheets untuk memeriksa 24 rumus ISFORMULA.'
          : 'Tautan Google Drive terverifikasi — Mentor akan membuka dan memeriksa isi berkas.',
    };
  }

  // 3. Google Apps Script (Tier 4 primary/secondary)
  if (host === 'script.google.com') {
    if (tier !== 4) {
      return {
        valid: false,
        detectedService: 'apps_script',
        error: `Tautan Google Apps Script hanya untuk Tier 4 (Otomasi & Capstone).`,
      };
    }
    const hasScriptPath =
      /^\/(?:home\/projects|d|macros\/s)\/[a-zA-Z0-9_-]{8,}/.test(path);
    if (!hasScriptPath) {
      return {
        valid: false,
        error: 'Sertakan tautan proyek/web app Google Apps Script lengkap, bukan halaman beranda.',
      };
    }
    return {
      valid: true,
      normalizedUrl: trimmed,
      host,
      detectedService: 'apps_script',
    };
  }

  // 4. Non-Google presentation/portfolio platforms (Tier 3 presentations & Tier 4 web capstone)
  const hasNonRootPath = path.replace(/\/+$/, '').length >= 2;
  const isKnownSubdomainAppHost =
    host.endsWith('.web.app') ||
    host.endsWith('.firebaseapp.com') ||
    host.endsWith('.vercel.app') ||
    host.endsWith('.netlify.app') ||
    host.endsWith('.pages.dev') ||
    host.endsWith('.github.io');
  const isPresentationPlatform =
    host === 'www.canva.com' ||
    host === 'canva.com' ||
    host === 'www.figma.com' ||
    host === 'figma.com' ||
    host === 'pitch.com' ||
    host === 'slides.com';
  const isRepoOrAiStudio =
    host === 'github.com' ||
    host === 'www.github.com' ||
    host === 'aistudio.google.com';

  if (tier === 1) {
    return {
      valid: false,
      error:
        'Tier 1 wajib menggunakan tautan Google Docs (https://docs.google.com/document/d/...) atau Google Drive yang sah.',
    };
  }

  if (tier === 2) {
    return {
      valid: false,
      error:
        'Tier 2 wajib menggunakan tautan Google Sheets (https://docs.google.com/spreadsheets/d/...) agar Mentor dapat memeriksa rumus Toko Karya.',
    };
  }

  if (tier === 3) {
    if (isPresentationPlatform && hasNonRootPath) {
      return {
        valid: true,
        normalizedUrl: trimmed,
        host,
        detectedService: 'portfolio_web',
      };
    }
    return {
      valid: false,
      error:
        'Tier 3 memerlukan tautan presentasi Google Slides (/presentation/d/...), Google Docs, Google Drive, atau dek Canva/Figma/Pitch yang sah.',
    };
  }

  // Tier 4 legitimate portfolio/deployment URLs
  if (
    (isKnownSubdomainAppHost && host.split('.').length >= 3) ||
    ((isRepoOrAiStudio || isPresentationPlatform) && hasNonRootPath) ||
    (!host.endsWith('.google.com') && hasNonRootPath && !isBlockedHostname(host))
  ) {
    return {
      valid: true,
      normalizedUrl: trimmed,
      host,
      detectedService: 'portfolio_web',
    };
  }

  return {
    valid: false,
    error:
      'Tautan portofolio/aplikasi Tier 4 harus berupa URL deployment atau halaman proyek spesifik (bukan sekadar domain kosong tanpa path).',
  };
}

/**
 * Checks whether an Accelerate Tier submission holds valid, inspectable evidence.
 * Crucially, Tier 2 ALWAYS requires a valid Google Sheets/Drive URL so Mentor can inspect formulas;
 * screenshot-only is never accepted as primary proof on Tier 2.
 */
export function hasAccelerateTierValidProof(
  sub: AccelerateTierSubmission | undefined,
  tier: AccelerateTierNumber
): boolean {
  if (!sub) return false;
  const effectiveWorkUrl = sub.verifiedSnapshot?.workUrl ?? sub.workUrl ?? '';
  const urlCheck = validateAccelerateEvidenceUrl(effectiveWorkUrl, tier, 'primary');
  if (sub.secondaryUrl?.trim()) {
    const secCheck = validateAccelerateEvidenceUrl(sub.secondaryUrl, tier, 'secondary');
    if (!secCheck.valid) return false;
  }
  return urlCheck.valid;
}

export interface SequentialAccelerateState {
  passedTiers: AccelerateTierNumber[];
  effectiveActiveTier: AccelerateTierNumber;
  isGraduated: boolean;
}

/**
 * Enforces strict sequential passing: Tier 1 -> Tier 2 -> Tier 3 -> Tier 4 -> Graduation.
 * Never unlocks later tiers based solely on a stored `activeTier` value.
 */
export function computeSequentialAccelerateState(
  progress: AccelerateStudentProgress
): SequentialAccelerateState {
  const passedTiers: AccelerateTierNumber[] = [];
  for (const tier of [1, 2, 3, 4] as AccelerateTierNumber[]) {
    const sub = progress.tiers[tier];
    if (!sub || sub.status !== 'passed') break;
    if (typeof sub.score !== 'number' || Number.isNaN(sub.score)) break;
    if (sub.score < PASSING_SCORE_THRESHOLD || sub.score > 100) break;
    if (!sub.verifiedAt) break;
    if (!hasAccelerateTierValidProof(sub, tier)) break;
    passedTiers.push(tier);
  }

  const nextNum = Math.min(4, passedTiers.length + 1) as AccelerateTierNumber;
  return {
    passedTiers,
    effectiveActiveTier: nextNum,
    isGraduated: passedTiers.length === 4,
  };
}

export interface AccelerateGradeValidationResult {
  valid: boolean;
  parsedScore?: number;
  error?: string;
}

export interface AccelerateGradeParams {
  scoreInput: string | number | undefined | null;
  pass: boolean;
  mentorReviewed?: boolean;
  mentorCriteriaChecked?: string[];
  feedback?: string;
  correctionReason?: string;
  correctedBy?: string;
}

export function validateAccelerateTierGrading(
  progress: AccelerateStudentProgress,
  tier: AccelerateTierNumber,
  params: AccelerateGradeParams
): AccelerateGradeValidationResult {
  const rawStr =
    params.scoreInput === undefined || params.scoreInput === null
      ? ''
      : String(params.scoreInput).trim();

  if (!rawStr) {
    return {
      valid: false,
      error: 'Nilai eksplisit (0–100) wajib diisi oleh Mentor.',
    };
  }

  const parsedScore = Number(rawStr);
  if (!Number.isFinite(parsedScore) || Number.isNaN(parsedScore)) {
    return {
      valid: false,
      error: 'Format nilai tidak valid. Masukkan angka 0 sampai 100.',
    };
  }

  if (parsedScore < 0 || parsedScore > 100) {
    return {
      valid: false,
      error: 'Nilai harus berada pada rentang 0–100.',
    };
  }

  const sub = progress.tiers[tier];
  const wasAlreadyPassed = sub?.status === 'passed';

  if (wasAlreadyPassed && !params.correctionReason?.trim()) {
    return {
      valid: false,
      error:
        'Mengubah nilai/status Tier yang sudah disahkan wajib menyertakan alasan koreksi tercatat.',
    };
  }

  if (params.pass) {
    const seq = computeSequentialAccelerateState(progress);
    for (let prior = 1; prior < tier; prior++) {
      if (!seq.passedTiers.includes(prior as AccelerateTierNumber)) {
        return {
          valid: false,
          error: `Tier ${prior} harus dinyatakan lulus terlebih dahulu sebelum meluluskan Tier ${tier}.`,
        };
      }
    }

    if (!sub) {
      return {
        valid: false,
        error: `Siswa belum mengumpulkan pekerjaan untuk Tier ${tier}.`,
      };
    }

    if (
      sub.status !== 'submitted' &&
      sub.status !== 'needs_revision' &&
      sub.status !== 'passed'
    ) {
      return {
        valid: false,
        error: `Tier ${tier} belum dikirim siswa (status saat ini: ${sub.status}).`,
      };
    }

    if (sub.syncStatus === 'saving' || sub.syncStatus === 'sync_failed') {
      return {
        valid: false,
        error: `Sinkronisasi bukti Tier ${tier} belum selesai atau gagal. Pastikan data tersimpan di server.`,
      };
    }

    if (!hasAccelerateTierValidProof(sub, tier)) {
      return {
        valid: false,
        error: `Bukti pekerjaan Tier ${tier} tidak lengkap atau tautan belum sah.`,
      };
    }

    if (!params.mentorReviewed) {
      return {
        valid: false,
        error: `Mentor wajib menandai hasil pemeriksaan bukti pekerjaan Tier ${tier} terlebih dahulu.`,
      };
    }

    if (parsedScore < PASSING_SCORE_THRESHOLD) {
      return {
        valid: false,
        error: `Nilai ${parsedScore}% di bawah standar minimal kelulusan (${PASSING_SCORE_THRESHOLD}%). Gunakan Save Score untuk menyimpan nilai tanpa meluluskan.`,
      };
    }
  }

  return {
    valid: true,
    parsedScore,
  };
}

/**
 * Pure domain reducer applying Mentor grading or correction to a student's `accelerateProgress`.
 * Enforces Paket A rules identically for UI calls and direct programmatic invocations.
 */
export function applyAccelerateTierGradeToStudent(
  student: StudentRecord,
  tier: AccelerateTierNumber,
  params: AccelerateGradeParams,
  nowIso = new Date().toISOString()
):
  | { ok: true; updatedStudent: StudentRecord }
  | { ok: false; error: string } {
  const currentProgress: AccelerateStudentProgress = student.accelerateProgress ?? {
    activeTier: 1,
    graduated: false,
    tiers: {},
  };

  const validation = validateAccelerateTierGrading(
    currentProgress,
    tier,
    params
  );
  if (!validation.valid || validation.parsedScore === undefined) {
    return {
      ok: false,
      error: validation.error ?? 'Penilaian tidak memenuhi syarat.',
    };
  }

  const parsedScore = validation.parsedScore;
  const existing = currentProgress.tiers[tier] ?? {
    tier,
    status: 'not_started' as const,
  };
  const prevStatus = existing.status;
  const prevScore = existing.score;
  const isCorrectingPassed = prevStatus === 'passed';

  // Determine exact resulting status without forcing minimal scores
  let nextStatus = prevStatus;
  let nextVerifiedAt = existing.verifiedAt;
  let nextVerifiedSnapshot = existing.verifiedSnapshot;

  if (params.pass) {
    nextStatus = 'passed';
    nextVerifiedAt = nowIso;
    const activeWorkUrl =
      existing.revisionStatus === 'submitted' && existing.revisionWorkUrl
        ? existing.revisionWorkUrl
        : existing.workUrl;
    const activeSecondaryUrl =
      existing.revisionStatus === 'submitted' &&
      existing.revisionSecondaryUrl !== undefined
        ? existing.revisionSecondaryUrl
        : existing.secondaryUrl;
    const activeNotes =
      existing.revisionStatus === 'submitted' && existing.revisionNotes !== undefined
        ? existing.revisionNotes
        : existing.notes;
    const activeCapture =
      existing.revisionStatus === 'submitted' &&
      existing.revisionCaptureDataUrl !== undefined
        ? existing.revisionCaptureDataUrl
        : existing.captureDataUrl;
    const activeChecklist =
      existing.revisionStatus === 'submitted' && existing.revisionChecklistDone
        ? existing.revisionChecklistDone
        : existing.checklistDone ?? [];

    const frozenSnapshot: AccelerateVerifiedSnapshot = {
      versionId: `ver-T${tier}-${Date.now()}`,
      tier,
      score: parsedScore,
      verifiedAt: nowIso,
      verifiedBy: params.correctedBy ?? 'Owner / Mentor',
      workUrl: activeWorkUrl,
      secondaryUrl: activeSecondaryUrl,
      notes: activeNotes,
      captureDataUrl: activeCapture,
      checklistDone: activeChecklist,
      mentorCriteriaChecked: params.mentorCriteriaChecked ?? [],
      mentorFeedback: params.feedback,
    };
    nextVerifiedSnapshot = frozenSnapshot;
  } else if (isCorrectingPassed && parsedScore < PASSING_SCORE_THRESHOLD) {
    // Score corrected below threshold: revoke pass & require revision
    nextStatus = 'needs_revision';
    nextVerifiedAt = undefined;
    nextVerifiedSnapshot = undefined;
  } else if (prevStatus === 'not_started') {
    nextStatus = 'in_progress';
  } else if (prevStatus === 'submitted' && parsedScore < PASSING_SCORE_THRESHOLD) {
    nextStatus = 'needs_revision';
  }

  const nextCorrections: AccelerateScoreCorrection[] = [
    ...(existing.correctionHistory ?? []),
  ];
  if (isCorrectingPassed && params.correctionReason?.trim()) {
    nextCorrections.push({
      previousScore: prevScore,
      newScore: parsedScore,
      previousStatus: prevStatus,
      newStatus: nextStatus,
      reason: params.correctionReason.trim(),
      correctedAt: nowIso,
      correctedBy: params.correctedBy ?? 'Owner / Mentor',
    });
  }

  const nextSub: AccelerateTierSubmission = {
    ...existing,
    tier,
    status: nextStatus,
    score: parsedScore,
    mentorReviewed: params.mentorReviewed ?? existing.mentorReviewed,
    mentorCriteriaChecked:
      params.mentorCriteriaChecked ?? existing.mentorCriteriaChecked,
    mentorFeedback: params.feedback ?? existing.mentorFeedback,
    verifiedAt: nextVerifiedAt,
    verifiedSnapshot: nextVerifiedSnapshot,
    ...(params.pass
      ? {
          workUrl: nextVerifiedSnapshot?.workUrl ?? existing.workUrl,
          secondaryUrl:
            nextVerifiedSnapshot?.secondaryUrl ?? existing.secondaryUrl,
          notes: nextVerifiedSnapshot?.notes ?? existing.notes,
          captureDataUrl:
            nextVerifiedSnapshot?.captureDataUrl ?? existing.captureDataUrl,
          revisionStatus: 'none' as const,
          revisionWorkUrl: undefined,
          revisionSecondaryUrl: undefined,
          revisionNotes: undefined,
          revisionCaptureDataUrl: undefined,
          revisionChecklistDone: undefined,
        }
      : {}),
    ...(nextCorrections.length > 0
      ? { correctionHistory: nextCorrections }
      : {}),
  };

  const nextTiers: Record<number, AccelerateTierSubmission> = {
    ...currentProgress.tiers,
    [tier]: nextSub,
  };

  // Recompute sequential state cleanly; if Tier k is no longer passed, later tiers cannot pass
  const provisionalProgress: AccelerateStudentProgress = {
    activeTier: currentProgress.activeTier,
    graduated: false,
    updatedAt: nowIso,
    tiers: nextTiers,
  };
  const seq = computeSequentialAccelerateState(provisionalProgress);

  return {
    ok: true,
    updatedStudent: {
      ...student,
      lastVerifiedAt: params.pass ? nowIso : student.lastVerifiedAt,
      accelerateProgress: {
        activeTier: seq.effectiveActiveTier,
        graduated: seq.isGraduated,
        graduatedAt: seq.isGraduated
          ? (currentProgress.graduatedAt ?? nowIso)
          : undefined,
        updatedAt: nowIso,
        tiers: nextTiers,
      },
    },
  };
}

/**
 * Prepares a student-side Draft or Submission entry WITHOUT overwriting verified evidence
 * or inheriting `'passed'` status onto revised work.
 */
export function buildStudentAccelerateSubmissionPatch(params: {
  existingSub: AccelerateTierSubmission | undefined;
  tier: AccelerateTierNumber;
  workUrl: string;
  secondaryUrl: string;
  notes: string;
  captureDataUrl?: string;
  checklistDone: string[];
  submitForReview: boolean;
  submissionId: string;
  nowIso?: string;
}): AccelerateTierSubmission {
  const nowIso = params.nowIso ?? new Date().toISOString();
  const existing = params.existingSub;
  const trimmedWork = params.workUrl.trim() || undefined;
  const trimmedSecondary = params.secondaryUrl.trim() || undefined;
  const trimmedNotes = params.notes.trim() || undefined;

  // CRITICAL ISOLATION RULE: If tier was ALREADY passed, preserve `status: 'passed'` + `verifiedSnapshot`
  // untouched, and place any edited/new work inside isolated revision fields!
  if (existing?.status === 'passed') {
    const verifiedSnap = existing.verifiedSnapshot ?? {
      versionId: `ver-T${params.tier}-frozen`,
      tier: params.tier,
      score: existing.score ?? PASSING_SCORE_THRESHOLD,
      verifiedAt: existing.verifiedAt ?? nowIso,
      workUrl: existing.workUrl,
      secondaryUrl: existing.secondaryUrl,
      notes: existing.notes,
      captureDataUrl: existing.captureDataUrl,
      checklistDone: existing.checklistDone ?? [],
      mentorCriteriaChecked: existing.mentorCriteriaChecked ?? [],
      mentorFeedback: existing.mentorFeedback,
    };

    return {
      ...existing,
      tier: params.tier,
      status: 'passed',
      workUrl: verifiedSnap.workUrl,
      secondaryUrl: verifiedSnap.secondaryUrl,
      notes: verifiedSnap.notes,
      captureDataUrl: verifiedSnap.captureDataUrl,
      score: verifiedSnap.score,
      verifiedAt: verifiedSnap.verifiedAt,
      verifiedSnapshot: verifiedSnap,
      revisionStatus: params.submitForReview ? 'submitted' : 'in_progress',
      revisionWorkUrl: trimmedWork,
      revisionSecondaryUrl: trimmedSecondary,
      revisionNotes: trimmedNotes,
      revisionCaptureDataUrl: params.captureDataUrl,
      revisionChecklistDone: params.checklistDone,
      revisionUpdatedAt: nowIso,
      syncStatus: 'saving',
      syncError: undefined,
      submissionId: params.submissionId,
    };
  }

  const nextStatus = params.submitForReview
    ? 'submitted'
    : existing?.status === 'submitted' || existing?.status === 'needs_revision'
      ? existing.status
      : 'in_progress';

  return {
    ...(existing ?? { tier: params.tier }),
    tier: params.tier,
    status: nextStatus,
    syncStatus: 'saving',
    syncError: undefined,
    storageConfirmed: false,
    submissionId: params.submissionId,
    workUrl: trimmedWork,
    secondaryUrl: trimmedSecondary,
    notes: trimmedNotes,
    captureDataUrl: params.captureDataUrl,
    checklistDone: params.checklistDone,
    submittedAt: params.submitForReview ? nowIso : existing?.submittedAt,
  };
}

export interface ExecuteAccelerateSubmissionInput {
  studentId: string;
  tier: AccelerateTierNumber;
  existingSub: AccelerateTierSubmission | undefined;
  workUrl: string;
  secondaryUrl: string;
  notes: string;
  captureDataUrl?: string;
  checklistDone: string[];
  submitForReview: boolean;
  editedRevision: number;
  getLatestRevision: () => number;
  submissionId?: string;
  persistToCloud: (
    nextSubmission: AccelerateTierSubmission,
    submitForReview: boolean
  ) => Promise<{ syncedToCloud: boolean; errorMessage?: string }>;
  storage?: StorageLike | null;
}

export interface ExecuteAccelerateSubmissionResult {
  ok: boolean;
  staleEditedDuringSync?: boolean;
  syncStatus: 'local_draft' | 'sync_failed' | 'synced';
  error?: string;
  savedSubmission?: AccelerateTierSubmission;
}

/**
 * Coordinates validated submission + per-student draft preservation + async server confirmation.
 * Guarantees no premature success banners when cloud sync fails and detects mid-flight edits.
 */
export async function executeAccelerateSubmission(
  input: ExecuteAccelerateSubmissionInput
): Promise<ExecuteAccelerateSubmissionResult> {
  const {
    studentId,
    tier,
    existingSub,
    workUrl,
    secondaryUrl,
    notes,
    captureDataUrl,
    checklistDone,
    submitForReview,
    editedRevision,
    getLatestRevision,
    persistToCloud,
    storage,
  } = input;

  const submissionId =
    input.submissionId ?? `acc-${studentId}-T${tier}-rev${editedRevision}`;

  if (submitForReview) {
    const primaryCheck = validateAccelerateEvidenceUrl(workUrl, tier, 'primary');
    if (!primaryCheck.valid) {
      return {
        ok: false,
        syncStatus: 'local_draft',
        error: primaryCheck.error ?? 'Tautan bukti utama tidak valid.',
      };
    }
    if (secondaryUrl.trim()) {
      const secCheck = validateAccelerateEvidenceUrl(
        secondaryUrl,
        tier,
        'secondary'
      );
      if (!secCheck.valid) {
        return {
          ok: false,
          syncStatus: 'local_draft',
          error: secCheck.error ?? 'Tautan pendukung tidak valid.',
        };
      }
    }
  } else {
    // Even for drafts, validate non-empty malformed URL only when saving? Allow saving WIP URLs locally,
    // while keeping local persistence guaranteed.
  }

  // Persist local draft first so network interruption never loses student work
  const localSave = saveAccelerateTierDraft(
    studentId,
    tier,
    {
      workUrl,
      secondaryUrl,
      notes,
      checklistDone,
      captureDataUrl,
      editedRevision,
      syncStatus: 'saving',
      submissionId,
    },
    storage
  );

  if (localSave.captureFailed) {
    return {
      ok: false,
      syncStatus: 'sync_failed',
      error: localSave.error ?? 'Gagal menyimpan gambar bukti ke penyimpanan lokal.',
    };
  }

  const candidateSub = buildStudentAccelerateSubmissionPatch({
    existingSub,
    tier,
    workUrl,
    secondaryUrl,
    notes,
    captureDataUrl,
    checklistDone,
    submitForReview,
    submissionId,
  });

  let cloudRes: { syncedToCloud: boolean; errorMessage?: string };
  try {
    cloudRes = await persistToCloud(candidateSub, submitForReview);
  } catch (err) {
    cloudRes = {
      syncedToCloud: false,
      errorMessage:
        err instanceof Error
          ? err.message
          : 'Koneksi server gagal saat menyimpan pekerjaan.',
    };
  }

  const staleEdited = getLatestRevision() !== editedRevision;

  if (!cloudRes.syncedToCloud) {
    const errMsg =
      cloudRes.errorMessage ??
      'Gagal menyinkronkan ke server. Draf aman tersimpan lokal — klik Coba Kirim Ulang.';
    saveAccelerateTierDraft(
      studentId,
      tier,
      {
        workUrl,
        secondaryUrl,
        notes,
        checklistDone,
        captureDataUrl,
        editedRevision: staleEdited ? getLatestRevision() : editedRevision,
        syncStatus: 'sync_failed',
        syncError: errMsg,
        submissionId,
      },
      storage
    );
    return {
      ok: false,
      staleEditedDuringSync: staleEdited,
      syncStatus: 'sync_failed',
      error: errMsg,
    };
  }

  if (staleEdited) {
    // Student changed inputs while older request was in flight: keep newer local edits unsynced!
    return {
      ok: true,
      staleEditedDuringSync: true,
      syncStatus: 'local_draft',
      error:
        'Versi sebelumnya tersimpan ke server, namun ada perubahan baru di formulir yang belum dikirim.',
    };
  }

  saveAccelerateTierDraft(
    studentId,
    tier,
    {
      workUrl,
      secondaryUrl,
      notes,
      checklistDone,
      captureDataUrl,
      editedRevision,
      syncStatus: 'synced',
      submissionId,
    },
    storage
  );

  return {
    ok: true,
    syncStatus: 'synced',
    savedSubmission: {
      ...candidateSub,
      syncStatus: 'synced',
      storageConfirmed: true,
    },
  };
}
