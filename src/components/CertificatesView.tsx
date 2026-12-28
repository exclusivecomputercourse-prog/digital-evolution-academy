import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  Calendar,
  Camera,
  CheckCircle2,
  Download,
  Eye,
  IdCard,
  Lock,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ACCELERATE_TIERS,
  ACCELERATE_TIER_COUNT,
  accelerateTierToCertificateLevelMeta,
  normalizeAccelerateProgress,
  resolveStudentLearningTrack,
} from '../data/accelerateData';
import { computeSequentialAccelerateState } from '../utils/accelerateLogic';
import { normalizeVipProgress } from '../data/accelerateVipData';
import {
  BATCH_LIST,
  CURRICULUM_LEVELS,
  MAX_LEVEL,
  PASSING_SCORE_THRESHOLD,
  TOTAL_LEVEL_COUNT,
  formatBatchLabel,
} from '../data/mockData';
import {
  AuthUser,
  CurriculumLevel,
  ModulVipChecklistState,
  StudentRecord,
} from '../types/lms';
import {
  downloadCertificatePng,
  renderCertificateDataUrl,
} from '../utils/certificateGenerator';
import {
  applyModulVipCompetenciesToLevelMeta,
  buildVipCertificateLevelMeta,
} from '../utils/modulVipCompetencies';
import { compressPassfoto } from '../utils/imageUtils';
import {
  downloadKtsPng,
  formatJoinedDateSlash,
  KtsStudentData,
  renderKtsDataUrl,
} from '../utils/ktsGenerator';
import { normalizeSchoolOrigin } from '../utils/schoolName';
import { KtsCardPreview } from './KtsCardPreview';

export type OwnerCertificatesSection = 'certificates' | 'badges';

interface CertificatesViewProps {
  user: AuthUser;
  currentStudent: StudentRecord | null;
  allStudents: StudentRecord[];
  modulVipChecklist?: ModulVipChecklistState;
  ownerSection?: OwnerCertificatesSection;
  onSelectOwnerSection?: (section: OwnerCertificatesSection) => void;
  onUpdateStudentPhoto?: (
    studentId: string,
    photoDataUrl: string | undefined
  ) => void;
  compactMobile?: boolean;
}

interface IssuedCertificateItem {
  key: string;
  student: StudentRecord;
  levelMeta: CurriculumLevel;
  score: number;
  issuedIso: string;
  dateKey: string; // YYYY-MM-DD local date
  assignedModulCount?: number;
}

function toLocalDateKey(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  const safe = Number.isNaN(d.getTime()) ? new Date() : d;
  const yyyy = safe.getFullYear();
  const mm = String(safe.getMonth() + 1).padStart(2, '0');
  const dd = String(safe.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function formatDateHeading(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dt);
}

function resolveIssuedIsoForLevel(
  student: StudentRecord,
  level: number
): string {
  const latestPassedLevel = student.graduated ? MAX_LEVEL : student.level - 1;
  if (level === latestPassedLevel && student.lastVerifiedAt) {
    return student.lastVerifiedAt;
  }
  const taskDates = Object.values(student.taskSubmissions ?? {})
    .filter((t) => t.level === level && t.submittedAt)
    .map((t) => t.submittedAt as string)
    .sort((a, b) => b.localeCompare(a));
  if (taskDates.length > 0) return taskDates[0];

  const quizDate = student.quizResults?.[level]?.completedAt;
  if (quizDate) return quizDate;

  return student.lastVerifiedAt || student.createdAt;
}

function buildStudentKtsData(student: StudentRecord): KtsStudentData {
  return {
    studentCode: student.studentCode,
    name: student.name,
    email: student.email,
    schoolOrigin: normalizeSchoolOrigin(student.schoolOrigin),
    gradeClass: student.gradeClass,
    batchLabel: `BATCH ${student.batch}`,
    pcLabel: `PC-${String(student.pcNumber).padStart(2, '0')}`,
    photoDataUrl: student.photoDataUrl,
    joinedAtIso: student.createdAt,
  };
}

function formatBirthDateAndAge(rawBirthDate?: string): {
  dateLabel: string;
  ageLabel: string;
} {
  const clean = (rawBirthDate ?? '').trim();
  if (!clean) return { dateLabel: '-', ageLabel: '-' };

  let y = 0;
  let m = 0;
  let d = 0;
  const isoMatch = clean.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  const dmyMatch = clean.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (isoMatch) {
    y = Number(isoMatch[1]);
    m = Number(isoMatch[2]);
    d = Number(isoMatch[3]);
  } else if (dmyMatch) {
    d = Number(dmyMatch[1]);
    m = Number(dmyMatch[2]);
    y = Number(dmyMatch[3]);
  }

  if (!y || !m || !d) {
    return { dateLabel: clean, ageLabel: '-' };
  }

  const birth = new Date(y, m - 1, d);
  if (Number.isNaN(birth.getTime())) {
    return { dateLabel: clean, ageLabel: '-' };
  }

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  const dateLabel = `${d} ${months[m - 1] ?? m} ${y}`;

  const now = new Date();
  let age = now.getFullYear() - y;
  const monthDiff = now.getMonth() - (m - 1);
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < d)) {
    age -= 1;
  }
  return {
    dateLabel,
    ageLabel: age >= 0 && age <= 99 ? `${age} Thn` : '-',
  };
}

const DEMO_FALLBACK_STUDENT: StudentRecord = {
  id: 'stu-test-preview',
  studentCode: 'IDS-TEST',
  name: 'Peserta Uji Level 0–10',
  birthPlace: 'Indonesia',
  birthDate: '2014-01-01',
  schoolOrigin: 'Informatics & Digital Skills Lab',
  gradeClass: 'Uji Sistem',
  address: '-',
  email: 'exclusivecomputercourse@gmail.com',
  phoneNumber: '-',
  batch: 1,
  pcNumber: 1,
  level: MAX_LEVEL,
  score: 95,
  graduated: true,
  levelScores: {
    0: 95,
    1: 95,
    2: 94,
    3: 96,
    4: 93,
    5: 95,
    6: 94,
    7: 96,
    8: 95,
    9: 97,
    10: 98,
  },
  mentorNote: 'Mode uji sertifikat & badge seluruh level (Level 0–10).',
  createdAt: '2026-01-01T00:00:00.000Z',
};

function getScoreForLevel(student: StudentRecord, level: number): number {
  if (typeof student.levelScores[level] === 'number') {
    return student.levelScores[level];
  }
  if (student.graduated) {
    return student.level === level ? student.score || 95 : 92;
  }
  if (level === student.level) {
    return student.score;
  }
  return 90;
}

export const CertificatesView: React.FC<CertificatesViewProps> = ({
  user,
  currentStudent,
  allStudents,
  modulVipChecklist,
  ownerSection,
  onSelectOwnerSection,
  onUpdateStudentPhoto,
  compactMobile = false,
}) => {
  const ktsPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const isExclusiveTester =
    user.batch === 'test' ||
    user.batch === 10 ||
    user.email.toLowerCase() === 'exclusivecomputercourse@gmail.com';
  const isOwnerMode = user.role === 'mentor';
  const [localOwnerSection, setLocalOwnerSection] =
    useState<OwnerCertificatesSection>(ownerSection ?? 'certificates');
  const activeOwnerSection = ownerSection ?? localOwnerSection;

  const switchOwnerSection = (sec: OwnerCertificatesSection) => {
    setLocalOwnerSection(sec);
    onSelectOwnerSection?.(sec);
  };

  // Filter khusus Owner (tanpa dropdown pilih satu siswa)
  const [ownerQuery, setOwnerQuery] = useState('');
  const [ownerBatchFilter, setOwnerBatchFilter] = useState<number | 'all'>('all');
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>('all');
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [batchDownloadingDate, setBatchDownloadingDate] = useState<string | null>(
    null
  );
  const [batchDownloadProgress, setBatchDownloadProgress] = useState<string>('');

  // Modal Preview (dipakai baik oleh Owner maupun Siswa)
  const [previewCert, setPreviewCert] = useState<{
    student: StudentRecord;
    levelMeta: CurriculumLevel;
    score: number;
    issuedIso?: string;
  } | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState<boolean>(false);

  // State KTS / KTM Siswa
  const [downloadingKtsId, setDownloadingKtsId] = useState<string | null>(null);
  const [batchDownloadingKts, setBatchDownloadingKts] = useState(false);
  const [batchKtsProgress, setBatchKtsProgress] = useState('');
  const [ktsPreviewStudent, setKtsPreviewStudent] =
    useState<StudentRecord | null>(null);
  const [ktsPreviewUrl, setKtsPreviewUrl] = useState<string | null>(null);
  const [isGeneratingKtsPreview, setIsGeneratingKtsPreview] = useState(false);
  const [ktsPhotoError, setKtsPhotoError] = useState<string | null>(null);

  const targetStudent = useMemo<StudentRecord | null>(() => {
    if (currentStudent) return currentStudent;
    if (isExclusiveTester) return allStudents[0] ?? DEMO_FALLBACK_STUDENT;
    return null;
  }, [allStudents, currentStudent, isExclusiveTester]);

  // === DATA OWNER: Kumpulan Sertifikat Semua Siswa Per Tanggal ===
  const allIssuedCertificates = useMemo<IssuedCertificateItem[]>(() => {
    const items: IssuedCertificateItem[] = [];
    for (const student of allStudents) {
      const stuTrack = resolveStudentLearningTrack(student);
      if (stuTrack === 'accelerate-vip') {
        const vip = normalizeVipProgress(student);
        if (
          vip.graduated &&
          typeof vip.certificateScore === 'number' &&
          vip.certificateScore >= PASSING_SCORE_THRESHOLD &&
          vip.certificateIssuedAt
        ) {
          const { levelMeta: vipMeta, assignedModulCount } =
            buildVipCertificateLevelMeta(student, modulVipChecklist);
          items.push({
            key: `${student.id}-VIP`,
            student,
            levelMeta: vipMeta,
            score: vip.certificateScore,
            issuedIso: vip.certificateIssuedAt,
            dateKey: toLocalDateKey(vip.certificateIssuedAt),
            assignedModulCount,
          });
        }
        continue;
      }

      if (stuTrack === 'accelerate') {
        const acc = normalizeAccelerateProgress(student);
        const seq = computeSequentialAccelerateState(acc);
        for (const tierNum of seq.passedTiers) {
          const tierDef = ACCELERATE_TIERS.find((t) => t.tier === tierNum);
          const sub = acc.tiers[tierNum];
          if (!tierDef || !sub || sub.status !== 'passed') continue;
          const exactScore = sub.verifiedSnapshot?.score ?? sub.score;
          const exactVerifiedAt = sub.verifiedSnapshot?.verifiedAt ?? sub.verifiedAt;
          if (
            typeof exactScore !== 'number' ||
            exactScore < PASSING_SCORE_THRESHOLD ||
            exactScore > 100 ||
            !exactVerifiedAt
          ) {
            continue;
          }
          const baseTierMeta = accelerateTierToCertificateLevelMeta(tierDef);
          const { levelMeta, assignedModulCount } =
            applyModulVipCompetenciesToLevelMeta(
              student,
              baseTierMeta,
              modulVipChecklist
            );
          items.push({
            key: `${student.id}-T${tierDef.tier}`,
            student,
            levelMeta,
            score: exactScore,
            issuedIso: exactVerifiedAt,
            dateKey: toLocalDateKey(exactVerifiedAt),
            assignedModulCount,
          });
        }
        continue;
      }

      for (const lvl of CURRICULUM_LEVELS) {
        const isUnlocked =
          Boolean(student.graduated) || lvl.level < student.level;
        if (!isUnlocked) continue;
        const score = Math.max(
          PASSING_SCORE_THRESHOLD,
          getScoreForLevel(student, lvl.level)
        );
        const issuedIso = resolveIssuedIsoForLevel(student, lvl.level);
        const dateKey = toLocalDateKey(issuedIso);
        items.push({
          key: `${student.id}-L${lvl.level}`,
          student,
          levelMeta: lvl,
          score,
          issuedIso,
          dateKey,
        });
      }
    }
    return items.sort(
      (a, b) =>
        b.dateKey.localeCompare(a.dateKey) ||
        b.issuedIso.localeCompare(a.issuedIso) ||
        a.student.name.localeCompare(b.student.name) ||
        a.levelMeta.level - b.levelMeta.level
    );
  }, [allStudents, modulVipChecklist]);

  const ownerFilteredStudents = useMemo(() => {
    const q = ownerQuery.trim().toLowerCase();
    return allStudents.filter((stu) => {
      if (ownerBatchFilter !== 'all' && stu.batch !== ownerBatchFilter) {
        return false;
      }
      if (!q) return true;
      return (
        stu.name.toLowerCase().includes(q) ||
        stu.studentCode.toLowerCase().includes(q) ||
        stu.schoolOrigin.toLowerCase().includes(q)
      );
    });
  }, [allStudents, ownerBatchFilter, ownerQuery]);

  const availableCertDates = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of allIssuedCertificates) {
      counts.set(c.dateKey, (counts.get(c.dateKey) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([dateKey, count]) => ({ dateKey, count }));
  }, [allIssuedCertificates]);

  const groupedCertsByDate = useMemo(() => {
    const q = ownerQuery.trim().toLowerCase();
    const filtered = allIssuedCertificates.filter((item) => {
      if (
        ownerBatchFilter !== 'all' &&
        item.student.batch !== ownerBatchFilter
      ) {
        return false;
      }
      if (selectedDateFilter !== 'all' && item.dateKey !== selectedDateFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.student.name.toLowerCase().includes(q) ||
        item.student.studentCode.toLowerCase().includes(q) ||
        item.levelMeta.title.toLowerCase().includes(q) ||
        `level ${item.levelMeta.level}`.includes(q)
      );
    });

    const groups = new Map<string, IssuedCertificateItem[]>();
    for (const item of filtered) {
      const arr = groups.get(item.dateKey) ?? [];
      arr.push(item);
      groups.set(item.dateKey, arr);
    }
    return Array.from(groups.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([dateKey, items]) => ({ dateKey, items }));
  }, [
    allIssuedCertificates,
    ownerBatchFilter,
    ownerQuery,
    selectedDateFilter,
  ]);

  const badgeCountsByLevel = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const lvl of CURRICULUM_LEVELS) counts[lvl.level] = 0;
    for (const stu of allStudents) {
      for (const lvl of CURRICULUM_LEVELS) {
        if (Boolean(stu.graduated) || lvl.level < stu.level) {
          counts[lvl.level] = (counts[lvl.level] ?? 0) + 1;
        }
      }
    }
    return counts;
  }, [allStudents]);

  const totalEarnedBadgesAllStudents = useMemo(
    () => Object.values(badgeCountsByLevel).reduce((acc, n) => acc + n, 0),
    [badgeCountsByLevel]
  );

  // === DATA SISWA TUNGGAL ===
  const targetTrack = resolveStudentLearningTrack(targetStudent);
  const isAccelerateTarget = targetTrack === 'accelerate';
  const isVipTarget = targetTrack === 'accelerate-vip';

  const certificateEntries = useMemo(() => {
    if (isVipTarget) {
      const vip = normalizeVipProgress(targetStudent);
      const { levelMeta: vipMeta, assignedModulCount } =
        buildVipCertificateLevelMeta(targetStudent, modulVipChecklist);
      const unlocked = Boolean(
        vip.graduated &&
          typeof vip.certificateScore === 'number' &&
          vip.certificateScore >= PASSING_SCORE_THRESHOLD &&
          vip.certificateIssuedAt
      );
      const score = typeof vip.certificateScore === 'number' ? vip.certificateScore : 0;
      return [
        {
          levelMeta: vipMeta,
          isUnlocked: unlocked,
          isInProgress: !unlocked,
          score,
          assignedModulCount,
          statusLabel: unlocked
            ? `Lulus 12/12 Modul · Nilai Akhir ${score}%`
            : `Progress ${vip.completedCount}/12 Modul (${vip.progressPct}%) · Luluskan Tugas Akhir`,
        },
      ];
    }

    if (isAccelerateTarget) {
      const acc = normalizeAccelerateProgress(targetStudent);
      const seq = computeSequentialAccelerateState(acc);
      return ACCELERATE_TIERS.map((tierDef) => {
        const baseMeta = accelerateTierToCertificateLevelMeta(tierDef);
        const { levelMeta, assignedModulCount } = targetStudent
          ? applyModulVipCompetenciesToLevelMeta(
              targetStudent,
              baseMeta,
              modulVipChecklist
            )
          : { levelMeta: baseMeta, assignedModulCount: 0 };
        const sub = acc.tiers[tierDef.tier];
        const exactScore = sub?.verifiedSnapshot?.score ?? sub?.score;
        const isUnlocked = seq.passedTiers.includes(tierDef.tier);
        const isInProgress =
          !isUnlocked &&
          (sub?.status === 'submitted' ||
            sub?.status === 'needs_revision' ||
            sub?.status === 'in_progress' ||
            tierDef.tier === seq.effectiveActiveTier);
        const score = typeof exactScore === 'number' ? exactScore : 0;
        const statusLabel = isUnlocked
          ? `Lulus · Nilai ${score}%`
          : sub?.status === 'needs_revision'
            ? `Perlu Revisi · Nilai ${score}%`
            : sub?.status === 'submitted'
              ? 'Menunggu Verifikasi Mentor'
              : isInProgress
                ? `Uji Tier ${tierDef.tier} Aktif`
                : 'Terkunci · Selesaikan Tier Sebelumnya';

        return {
          levelMeta,
          isUnlocked,
          isInProgress,
          score,
          assignedModulCount,
          statusLabel,
        };
      });
    }

    return CURRICULUM_LEVELS.map((lvl) => {
      if (!targetStudent) {
        return {
          levelMeta: lvl,
          isUnlocked: false,
          isInProgress: false,
          score: 0,
          assignedModulCount: 0,
          statusLabel: 'Belum ada data siswa',
        };
      }

      const graduatedThisLevel =
        Boolean(targetStudent.graduated) || lvl.level < targetStudent.level;
      const isInProgress = !graduatedThisLevel && lvl.level === targetStudent.level;
      const isUnlocked = graduatedThisLevel;
      const score = graduatedThisLevel
        ? Math.max(PASSING_SCORE_THRESHOLD, getScoreForLevel(targetStudent, lvl.level))
        : getScoreForLevel(targetStudent, lvl.level);

      const statusLabel = graduatedThisLevel
        ? `Lulus · Nilai ${score}%`
        : isInProgress
          ? `Sedang Berprogres (Skor ${targetStudent.score}%)`
          : 'Terkunci · Belum Terbuka';

      return {
        levelMeta: lvl,
        isUnlocked,
        isInProgress,
        score,
        assignedModulCount: 0,
        statusLabel,
      };
    });
  }, [isAccelerateTarget, isVipTarget, modulVipChecklist, targetStudent]);

  const unlockedCount = useMemo(
    () => certificateEntries.filter((entry) => entry.isUnlocked).length,
    [certificateEntries]
  );

  const handleOpenPreviewFor = async (
    student: StudentRecord,
    levelMeta: CurriculumLevel,
    score: number,
    issuedIso?: string
  ) => {
    setPreviewCert({ student, levelMeta, score, issuedIso });
    setPreviewDataUrl(null);
    setIsGeneratingPreview(true);
    try {
      const url = await renderCertificateDataUrl({
        student,
        levelMeta,
        score,
        issuedDateIso: issuedIso ?? student.lastVerifiedAt,
      });
      setPreviewDataUrl(url);
    } finally {
      setIsGeneratingPreview(false);
    }
  };

  const handleDownloadFor = async (
    student: StudentRecord,
    levelMeta: CurriculumLevel,
    score: number,
    issuedIso?: string,
    keyOverride?: string
  ) => {
    const key = keyOverride ?? `${student.id}-L${levelMeta.level}`;
    setDownloadingKey(key);
    try {
      await downloadCertificatePng({
        student,
        levelMeta,
        score,
        issuedDateIso: issuedIso ?? student.lastVerifiedAt,
      });
    } finally {
      setDownloadingKey(null);
    }
  };

  const handleBatchDownloadDate = async (
    dateKey: string,
    items: IssuedCertificateItem[]
  ) => {
    if (items.length === 0 || batchDownloadingDate) return;
    setBatchDownloadingDate(dateKey);
    try {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        setBatchDownloadProgress(`${i + 1}/${items.length}`);
        await downloadCertificatePng({
          student: item.student,
          levelMeta: item.levelMeta,
          score: item.score,
          issuedDateIso: item.issuedIso,
        });
        if (i < items.length - 1) {
          await new Promise((r) => window.setTimeout(r, 250));
        }
      }
    } finally {
      setBatchDownloadingDate(null);
      setBatchDownloadProgress('');
    }
  };

  const ktsData: KtsStudentData | null = useMemo(() => {
    if (!targetStudent) return null;
    return buildStudentKtsData(targetStudent);
  }, [targetStudent]);

  const canUploadStudentPhoto = Boolean(
    targetStudent &&
      onUpdateStudentPhoto &&
      allStudents.some((s) => s.id === targetStudent.id)
  );

  const handleKtsPhotoFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !targetStudent || !onUpdateStudentPhoto) return;
    setKtsPhotoError(null);
    try {
      const compressed = await compressPassfoto(file);
      onUpdateStudentPhoto(targetStudent.id, compressed);
    } catch (err) {
      setKtsPhotoError(
        err instanceof Error ? err.message : 'Gagal memproses foto siswa.'
      );
    }
  };

  const handleOpenKtsPreviewFor = async (student: StudentRecord) => {
    setKtsPreviewStudent(student);
    setKtsPreviewUrl(null);
    setIsGeneratingKtsPreview(true);
    try {
      const url = await renderKtsDataUrl(buildStudentKtsData(student));
      setKtsPreviewUrl(url);
    } finally {
      setIsGeneratingKtsPreview(false);
    }
  };

  const handleDownloadKtsFor = async (student: StudentRecord) => {
    setDownloadingKtsId(student.id);
    try {
      await downloadKtsPng(buildStudentKtsData(student));
    } finally {
      setDownloadingKtsId(null);
    }
  };

  const handleBatchDownloadKts = async (studentsList: StudentRecord[]) => {
    if (studentsList.length === 0 || batchDownloadingKts) return;
    setBatchDownloadingKts(true);
    try {
      for (let i = 0; i < studentsList.length; i++) {
        setBatchKtsProgress(`${i + 1}/${studentsList.length}`);
        await downloadKtsPng(buildStudentKtsData(studentsList[i]));
        if (i < studentsList.length - 1) {
          await new Promise((r) => window.setTimeout(r, 250));
        }
      }
    } finally {
      setBatchDownloadingKts(false);
      setBatchKtsProgress('');
    }
  };

  if (isOwnerMode) {
    return (
      <div className="space-y-6">
        {/* Header & Switcher Menu Khusus Badge vs Menu Khusus Sertifikat */}
        <section className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white">
                {activeOwnerSection === 'badges'
                  ? 'Student Level Badges Summary'
                  : 'Issued Certificates by Date'}
              </h1>
              {activeOwnerSection === 'badges' && (
                <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 max-w-2xl">
                  Summary list of students along with their ID cards and earned level badges.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08]">
                <p className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">
                  {activeOwnerSection === 'badges'
                    ? 'Total Badges Unlocked'
                    : 'Total Issued Certificates'}
                </p>
                <p className="text-xl font-bold font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
                  {activeOwnerSection === 'badges'
                    ? totalEarnedBadgesAllStudents
                    : allIssuedCertificates.length}{' '}
                  <span className="text-xs font-semibold text-slate-400 dark:text-neutral-500">
                    ({allStudents.length} Students)
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Sub-Navigation: Certificates vs Badges + Quick Filters */}
          <div className="pt-4 border-t border-slate-100 dark:border-white/[0.07] flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => switchOwnerSection('certificates')}
                className={`h-10 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                  activeOwnerSection === 'certificates'
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
                    : 'bg-slate-100 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.06]'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>Certificates Menu ({allIssuedCertificates.length})</span>
              </button>

              <button
                type="button"
                onClick={() => switchOwnerSection('badges')}
                className={`h-10 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                  activeOwnerSection === 'badges'
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
                    : 'bg-slate-100 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.06]'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Badges Menu ({totalEarnedBadgesAllStudents})</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={ownerQuery}
                  onChange={(e) => setOwnerQuery(e.target.value)}
                  placeholder="Search name / code / level..."
                  className="w-full h-9 pl-8 pr-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>

              <select
                aria-label="Filter Batch"
                value={ownerBatchFilter === 'all' ? 'all' : String(ownerBatchFilter)}
                onChange={(e) =>
                  setOwnerBatchFilter(
                    e.target.value === 'all' ? 'all' : Number(e.target.value)
                  )
                }
                className="h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-semibold text-[#1E293B] dark:text-white"
              >
                <option value="all">All Batches</option>
                {BATCH_LIST.map((b) => (
                  <option key={b} value={b}>
                    {formatBatchLabel(b)}
                  </option>
                ))}
              </select>

              {activeOwnerSection === 'certificates' &&
                availableCertDates.length > 0 && (
                  <select
                    aria-label="Filter Certificate Date"
                    value={selectedDateFilter}
                    onChange={(e) => setSelectedDateFilter(e.target.value)}
                    className="h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-semibold text-[#1E293B] dark:text-white"
                  >
                    <option value="all">
                      All Dates ({allIssuedCertificates.length})
                    </option>
                    {availableCertDates.map((d) => (
                      <option key={d.dateKey} value={d.dateKey}>
                        {formatDateHeading(d.dateKey)} ({d.count})
                      </option>
                    ))}
                  </select>
                )}
            </div>
          </div>
        </section>

        {/* TAB 1 OWNER: CERTIFICATES MENU (GROUPED BY DATE) */}
        {activeOwnerSection === 'certificates' && (
          <div className="space-y-5">
            {groupedCertsByDate.length === 0 ? (
              <section className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-10 text-center space-y-3">
                <Award className="w-10 h-10 text-amber-500/70 mx-auto" />
                <h2 className="text-base font-bold text-[#1E293B] dark:text-white">
                  {allIssuedCertificates.length === 0
                    ? 'No Certificates Issued Yet'
                    : 'No Certificates Match This Filter'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 max-w-lg mx-auto leading-relaxed">
                  {allIssuedCertificates.length === 0
                    ? `Currently ${allStudents.length} students are still progressing in their active levels. Once you click "Verify Pass (≥90%)" in the Mentor Panel, student certificates are automatically collected here by graduation date ready for download.`
                    : 'Try selecting All Dates / All Batches or changing your search keyword.'}
                </p>
              </section>
            ) : (
              groupedCertsByDate.map((group) => {
                const isGroupDownloading =
                  batchDownloadingDate === group.dateKey;
                return (
                  <section
                    key={group.dateKey}
                    className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] overflow-hidden"
                  >
                    {/* Date Header + Download All This Date */}
                    <div className="px-5 py-4 bg-slate-50/80 dark:bg-[#131314]/70 border-b border-slate-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <div>
                          <h2 className="text-sm sm:text-base font-bold text-[#1E293B] dark:text-white">
                            {formatDateHeading(group.dateKey)}
                          </h2>
                          <p className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
                            {group.dateKey} · {group.items.length} Certificates Ready
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={Boolean(batchDownloadingDate)}
                        onClick={() =>
                          handleBatchDownloadDate(group.dateKey, group.items)
                        }
                        className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60 self-start sm:self-auto"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>
                          {isGroupDownloading
                            ? `Downloading ${batchDownloadProgress}...`
                            : `Download All This Date (${group.items.length} PNG)`}
                        </span>
                      </button>
                    </div>

                    {/* Grid Sertifikat di Tanggal Tersebut */}
                    <div className="p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {group.items.map((item) => {
                        const isBusy = downloadingKey === item.key;
                        return (
                          <article
                            key={item.key}
                            className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-[#F8FAFC]/70 dark:bg-[#16171A] p-4 flex flex-col justify-between gap-3"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                {item.student.photoDataUrl ? (
                                  <img
                                    src={item.student.photoDataUrl}
                                    alt={item.student.name}
                                    className="w-11 h-11 rounded-xl object-cover border border-slate-200 dark:border-white/10 shrink-0"
                                  />
                                ) : (
                                  <div className="w-11 h-11 rounded-xl bg-[#0D274A] dark:bg-[#E5B94C]/20 text-white dark:text-[#E5B94C] flex items-center justify-center font-bold text-xs shrink-0">
                                    {item.student.name.slice(0, 2).toUpperCase()}
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <h3 className="text-sm font-bold text-[#1E293B] dark:text-white truncate">
                                    {item.student.name}
                                  </h3>
                                  <p className="text-[11px] font-mono text-slate-500 dark:text-neutral-400 truncate">
                                    {item.student.studentCode} · {formatBatchLabel(item.student.batch)}
                                  </p>
                                </div>
                              </div>
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 shrink-0">
                                {item.score}%
                              </span>
                            </div>

                            <div className="px-3 py-2 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200/70 dark:border-white/[0.06] space-y-1">
                              <p className="text-[11px] font-mono text-[#B45309] dark:text-[#E5B94C] font-semibold">
                                {item.levelMeta.id.startsWith('accelerate-vip-')
                                  ? `VIP · ${item.levelMeta.badgeTitle}`
                                  : `Level ${item.levelMeta.level} · ${item.levelMeta.badgeTitle}`}
                              </p>
                              <p className="text-xs font-semibold text-[#1E293B] dark:text-white truncate">
                                {item.levelMeta.title}
                              </p>
                              {(item.assignedModulCount ?? 0) > 0 && (
                                <p className="text-[10px] font-semibold text-violet-700 dark:text-violet-300">
                                  Auto-Kompetensi Modul VIP ({item.assignedModulCount} materi)
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenPreviewFor(
                                    item.student,
                                    item.levelMeta,
                                    item.score,
                                    item.issuedIso
                                  )
                                }
                                className="flex-1 h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-[#1E293B] dark:text-neutral-200 inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.06]"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Preview</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleDownloadFor(
                                    item.student,
                                    item.levelMeta,
                                    item.score,
                                    item.issuedIso,
                                    item.key
                                  )
                                }
                                className="flex-1 h-8 px-3 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>{isBusy ? 'Menyiapkan...' : 'Download PNG'}</span>
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                );
              })
            )}
          </div>
        )}

        {/* TAB 2 OWNER: MENU KHUSUS BADGE (DENGAN HEADER + ASAL SEKOLAH, TGL LAHIR, UMUR, KARTU ID, BADGE + DOWNLOAD ID SEMUA) */}
        {activeOwnerSection === 'badges' && (
          <section className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] overflow-hidden">
            <div className="px-5 py-4 bg-slate-50/80 dark:bg-[#131314]/70 border-b border-slate-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#1E293B] dark:text-white">
                  Students, ID Cards &amp; Badges ({ownerFilteredStudents.length} Students)
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  Shows Student Name, School, Birth Date, Age, ID Card, and Level Badges.
                </p>
              </div>

              {ownerFilteredStudents.length > 0 && (
                <button
                  type="button"
                  disabled={batchDownloadingKts}
                  onClick={() => handleBatchDownloadKts(ownerFilteredStudents)}
                  className="h-9 px-4 rounded-xl bg-[#0D274A] hover:bg-[#12335E] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60 self-start sm:self-auto shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>
                    {batchDownloadingKts
                      ? `Downloading IDs ${batchKtsProgress}...`
                      : `Download All IDs (${ownerFilteredStudents.length} PNG)`}
                  </span>
                </button>
              )}
            </div>

            {ownerFilteredStudents.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-neutral-400 py-8 text-center">
                No students match this filter.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.02] text-xs font-semibold text-slate-500 dark:text-neutral-400">
                      <th className="py-3.5 pl-5 pr-4 whitespace-nowrap">Student Name</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">School</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Birth Date</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Age</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">ID Card</th>
                      <th className="py-3.5 pl-4 pr-5 whitespace-nowrap">Badges</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] text-xs sm:text-sm">
                    {ownerFilteredStudents.map((stu) => {
                      const { dateLabel, ageLabel } = formatBirthDateAndAge(
                        stu.birthDate
                      );
                      const isKtsBusy = downloadingKtsId === stu.id;
                      return (
                        <tr
                          key={stu.id}
                          className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02] transition-colors"
                        >
                          <td className="py-3.5 pl-5 pr-4 font-bold text-[#1E293B] dark:text-white whitespace-nowrap">
                            {stu.name}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 dark:text-neutral-300 whitespace-nowrap">
                            {normalizeSchoolOrigin(stu.schoolOrigin) || '-'}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-slate-600 dark:text-neutral-300 whitespace-nowrap">
                            {dateLabel}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#B45309] dark:text-[#E5B94C] whitespace-nowrap">
                            {ageLabel}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleOpenKtsPreviewFor(stu)}
                                className="h-7 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#131314] hover:bg-slate-50 dark:hover:bg-white/[0.06] text-[11px] font-semibold text-[#1E293B] dark:text-neutral-200 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Eye className="w-3 h-3" />
                                <span>Preview</span>
                              </button>
                              <button
                                type="button"
                                disabled={isKtsBusy}
                                onClick={() => handleDownloadKtsFor(stu)}
                                className="h-7 px-2.5 rounded-lg bg-[#0D274A] hover:bg-[#12335E] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                              >
                                <Download className="w-3 h-3" />
                                <span>{isKtsBusy ? '...' : 'Download ID'}</span>
                              </button>
                            </div>
                          </td>
                          <td className="py-3.5 pl-4 pr-5">
                            <div className="flex flex-wrap items-center gap-1.5 min-w-[260px]">
                              {CURRICULUM_LEVELS.map((lvl) => {
                                const unlocked =
                                  Boolean(stu.graduated) || lvl.level < stu.level;
                                return (
                                  <span
                                    key={`${stu.id}-b-${lvl.level}`}
                                    title={`${lvl.badgeTitle ?? `Level ${lvl.level}`} (${
                                      unlocked ? 'Earned' : 'Not Earned Yet'
                                    })`}
                                    className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border ${
                                      unlocked
                                        ? 'bg-[#C48A14] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                                        : 'bg-slate-100 dark:bg-white/[0.04] text-slate-400 dark:text-neutral-500 border-slate-200/80 dark:border-white/5'
                                    }`}
                                  >
                                    L{lvl.level}
                                  </span>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Certificate Image Preview Modal (Owner) */}
        {previewCert && (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="certificate-preview-title"
            onClick={() => setPreviewCert(null)}
          >
            <div
              className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/10 p-5 sm:p-7 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#B45309] dark:text-[#E5B94C]">
                    Certificate Preview · {previewCert.student.name}
                  </p>
                  <h2
                    id="certificate-preview-title"
                    className="text-lg font-bold text-[#1E293B] dark:text-white"
                  >
                    Level {previewCert.levelMeta.level} — {previewCert.levelMeta.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewCert(null)}
                  aria-label="Close certificate preview"
                  className="w-9 h-9 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#131314] aspect-[1920/1358] flex items-center justify-center">
                {isGeneratingPreview || !previewDataUrl ? (
                  <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                    Preparing high-resolution certificate image...
                  </p>
                ) : (
                  <img
                    src={previewDataUrl}
                    alt={`Certificate Level ${previewCert.levelMeta.level} for ${previewCert.student.name}`}
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  High-resolution PNG format (1920 × 1358 px), ready to print or save.
                </p>
                <button
                  type="button"
                  disabled={
                    downloadingKey ===
                    `${previewCert.student.id}-L${previewCert.levelMeta.level}`
                  }
                  onClick={() =>
                    handleDownloadFor(
                      previewCert.student,
                      previewCert.levelMeta,
                      previewCert.score,
                      previewCert.issuedIso
                    )
                  }
                  className="h-10 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Image (PNG)</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* KTS HD Image Preview Modal (Owner) */}
        {ktsPreviewStudent && (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`ID Card Preview ${ktsPreviewStudent.name}`}
            onClick={() => setKtsPreviewStudent(null)}
          >
            <div
              className="w-full max-w-md max-h-[92vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/10 p-5 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#B45309] dark:text-[#E5B94C]">
                    IDS Lab Student ID Card
                  </p>
                  <h3 className="text-base font-bold text-[#1E293B] dark:text-white">
                    {ktsPreviewStudent.name} · {ktsPreviewStudent.studentCode}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setKtsPreviewStudent(null)}
                  aria-label="Close ID card preview"
                  className="w-9 h-9 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#131314] aspect-[9/14.8] flex items-center justify-center">
                {isGeneratingKtsPreview || !ktsPreviewUrl ? (
                  <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                    Preparing high-resolution ID card image...
                  </p>
                ) : (
                  <img
                    src={ktsPreviewUrl}
                    alt={`ID Card ${ktsPreviewStudent.name}`}
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  PNG 900 × 1480 px · Print-ready card
                </p>
                <button
                  type="button"
                  disabled={downloadingKtsId === ktsPreviewStudent.id}
                  onClick={() => handleDownloadKtsFor(ktsPreviewStudent)}
                  className="h-10 px-4 rounded-xl bg-[#0D274A] hover:bg-[#12335E] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download ID</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={compactMobile ? 'space-y-4' : 'space-y-8'}>
      {/* Header Card */}
      <section
        className={`bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] space-y-5 ${
          compactMobile ? 'p-4' : 'p-6 sm:p-8 space-y-6'
        }`}
      >
        <div
          className={`flex justify-between gap-4 ${
            compactMobile ? 'flex-col' : 'flex-col lg:flex-row lg:items-center gap-6'
          }`}
        >
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.15] text-[#B91C1C] dark:text-[#E5B94C]">
              <Award className="w-3.5 h-3.5" />
              <span>Koleksi Badge &amp; Sertifikat Otomatis (Level 0–10)</span>
            </div>
            <h1
              className={`font-bold tracking-tight text-[#1E293B] dark:text-white ${
                compactMobile ? 'text-lg' : 'text-2xl sm:text-3xl'
              }`}
            >
              Badge {isAccelerateTarget ? '4 Tier' : 'Level'} &amp; Sertifikat Siswa
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 max-w-2xl">
              {isAccelerateTarget
                ? `Track Akselerasi SMA & Karier memiliki tepat 4 Sertifikat Uji Berjenjang (Tier 1–4) berpusat pada Google Workspace (lulus ≥ ${PASSING_SCORE_THRESHOLD}%).`
                : `Setiap level (Level 0–10) yang lulus verifikasi mentor (≥ ${PASSING_SCORE_THRESHOLD}%) otomatis membuka lencana badge level dan menerbitkan sertifikat resmi siap unduh.`}
            </p>
          </div>

          <div className="px-4 py-3 rounded-2xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08] shrink-0">
            <p className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">
              Badge &amp; Sertifikat Terbuka
            </p>
            <p className="mt-0.5 text-2xl font-bold font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
              {unlockedCount}{' '}
              <span className="text-sm font-semibold text-slate-400 dark:text-neutral-500">
                / {isAccelerateTarget ? `${ACCELERATE_TIER_COUNT} Tier` : `${TOTAL_LEVEL_COUNT} Level`}
              </span>
            </p>
          </div>
        </div>

        {/* Info Siswa */}
        {targetStudent && (
          <div className="pt-5 border-t border-slate-100 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-slate-500 dark:text-neutral-400">
              Atas Nama:{' '}
              <strong className="font-semibold text-[#1E293B] dark:text-white">
                {targetStudent.name}
              </strong>{' '}
              · {targetStudent.studentCode} · Batch {targetStudent.batch}
            </div>
          </div>
        )}
      </section>

      {/* No Student Record Empty State (only if mentor with 0 students) */}
      {!targetStudent ? (
        <section className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-10 text-center space-y-2.5">
          <p className="text-base font-bold text-[#1E293B] dark:text-white">
            Belum ada data siswa terdaftar
          </p>
          <p className="text-sm text-slate-500 dark:text-neutral-400 max-w-md mx-auto">
            Tambahkan data siswa terlebih dahulu melalui menu Input Data Siswa agar koleksi badge dan sertifikat Level 0–10 muncul di sini.
          </p>
        </section>
      ) : (
        <div className="space-y-6">
          {/* Kartu Tanda Siswa (KTS / KTM Digital) */}
          {ktsData && targetStudent && (
            <section
              className={`bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] space-y-4 ${
                compactMobile ? 'p-4' : 'p-6 sm:p-7 space-y-5'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D274A] dark:text-[#E5B94C]">
                    <IdCard className="w-4 h-4" />
                    <span>Kartu Tanda Siswa (KTS / KTM) Digital</span>
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white">
                    Kartu Identitas &amp; Nomor Induk Siswa
                  </h2>
                </div>
              </div>

              <div
                className={`flex items-center gap-5 ${
                  compactMobile
                    ? 'flex-col'
                    : 'flex-col lg:flex-row lg:items-start gap-7'
                }`}
              >
                <div
                  className={
                    compactMobile
                      ? 'w-full overflow-x-auto flex justify-center'
                      : 'shrink-0'
                  }
                >
                  <KtsCardPreview student={ktsData} />
                </div>

                <div className="flex-1 w-full space-y-4">
                  <div
                    className={`grid gap-3 ${
                      compactMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                    }`}
                  >
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.07]">
                      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Nomor Induk (Akses PC Lab)
                      </p>
                      <p className="mt-1 text-lg font-mono font-bold text-[#C81E1E] dark:text-[#E5B94C]">
                        {targetStudent.studentCode}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.07]">
                      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Penempatan &amp; Tanggal Masuk
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#1E293B] dark:text-white">
                        Batch {targetStudent.batch} · PC-
                        {String(targetStudent.pcNumber).padStart(2, '0')}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
                        Bergabung: {formatJoinedDateSlash(targetStudent.createdAt)}
                      </p>
                    </div>
                  </div>

                  {ktsPhotoError && (
                    <p className="text-xs font-medium text-red-600 dark:text-red-400">
                      {ktsPhotoError}
                    </p>
                  )}

                  <input
                    ref={ktsPhotoInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleKtsPhotoFileChange}
                    className="hidden"
                  />

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    {targetStudent.photoDataUrl ? (
                      <>
                        <button
                          type="button"
                          disabled={downloadingKtsId === targetStudent.id}
                          onClick={() => handleDownloadKtsFor(targetStudent)}
                          className="h-10 px-4 rounded-xl bg-[#0D274A] hover:bg-[#12335E] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>
                            {downloadingKtsId === targetStudent.id
                              ? 'Membuat ID...'
                              : 'Download ID'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenKtsPreviewFor(targetStudent)}
                          className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#131314] hover:bg-slate-50 dark:hover:bg-white/[0.05] text-[#1E293B] dark:text-[#E3E3E3] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Preview HD</span>
                        </button>
                      </>
                    ) : (
                      <div className="text-xs font-medium text-amber-700 dark:text-amber-300">
                        Unggah passfoto 3×4 terlebih dahulu untuk mengaktifkan tombol unduh KTS.
                      </div>
                    )}

                    {canUploadStudentPhoto && (
                      <button
                        type="button"
                        onClick={() => ktsPhotoInputRef.current?.click()}
                        className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#131314] hover:bg-slate-50 dark:hover:bg-white/[0.05] text-slate-600 dark:text-neutral-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>
                          {targetStudent.photoDataUrl
                            ? 'Ganti Passfoto'
                            : 'Upload Passfoto untuk KTS'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Koleksi Badge Unik Level 0–10 */}
          <section
            className={`bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] space-y-4 ${
              compactMobile ? 'p-4' : 'p-6'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C48A14] dark:text-[#E5B94C]" />
                <h2 className="text-sm sm:text-base font-bold text-[#1E293B] dark:text-white">
                  {isVipTarget
                    ? 'Koleksi Badge Kompetensi (Accelerate VIP)'
                    : isAccelerateTarget
                      ? 'Koleksi Badge Kompetensi (4 Tier)'
                      : 'Koleksi Badge Level (Level 0 – Level 10)'}
                </h2>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-neutral-400">
                {unlockedCount} / {isVipTarget ? 1 : isAccelerateTarget ? ACCELERATE_TIER_COUNT : TOTAL_LEVEL_COUNT} Badge Terbuka
              </span>
            </div>

            <div
              className={`grid gap-2.5 ${
                compactMobile
                  ? 'grid-cols-2'
                  : isVipTarget
                    ? 'grid-cols-1 sm:grid-cols-2 gap-3'
                    : isAccelerateTarget
                      ? 'grid-cols-2 sm:grid-cols-4 gap-3'
                      : 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3'
              }`}
            >
              {certificateEntries.map(({ levelMeta, isUnlocked, isInProgress, score }) => (
                <div
                  key={`badge-${levelMeta.id}`}
                  className={`rounded-xl border p-3.5 text-center space-y-2 transition-all ${
                    isUnlocked
                      ? 'bg-[#FEF3C7]/45 dark:bg-[#E5B94C]/10 border-[#D4A73A]/60'
                      : isInProgress
                        ? 'bg-amber-50/50 dark:bg-amber-950/20 border-dashed border-amber-300/80 dark:border-[#E5B94C]/35'
                        : 'bg-slate-200/65 dark:bg-[#161922] border-dashed border-slate-300/80 dark:border-slate-700/70 opacity-75'
                  }`}
                >
                  <div
                    className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center font-mono text-xs font-extrabold ${
                      isUnlocked
                        ? 'bg-[#C48A14] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
                        : isInProgress
                          ? 'bg-amber-100 dark:bg-amber-950/50 border border-amber-300 dark:border-[#E5B94C]/40 text-[#B45309] dark:text-[#E5B94C]'
                          : 'bg-slate-300/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {isUnlocked
                      ? isVipTarget
                        ? 'VIP'
                        : `${isAccelerateTarget ? 'T' : 'L'}${levelMeta.level}`
                      : <Lock className="w-3.5 h-3.5" />}
                  </div>
                  <div>
                    <p
                      className={`text-xs font-bold leading-tight ${
                        isUnlocked
                          ? 'text-[#1E293B] dark:text-white'
                          : isInProgress
                            ? 'text-[#78350F] dark:text-[#E5B94C]'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {levelMeta.badgeTitle ?? `Level ${levelMeta.level}`}
                    </p>
                    <p
                      className={`text-[10px] font-mono mt-0.5 ${
                        isUnlocked
                          ? 'text-[#92400E] dark:text-[#E5B94C]'
                          : isInProgress
                            ? 'text-amber-700/90 dark:text-amber-300/80'
                            : 'text-slate-500 dark:text-slate-500'
                      }`}
                    >
                      {isUnlocked
                        ? `Terbuka · ${score}%`
                        : isInProgress
                          ? `Progres ${isAccelerateTarget ? 'T' : 'L'}${levelMeta.level} · Belum Lulus`
                          : `${isAccelerateTarget ? 'Tier' : 'Level'} ${levelMeta.level} · Terkunci`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {unlockedCount === 0 && (
            <section className="rounded-2xl border border-dashed border-amber-300/90 dark:border-[#E5B94C]/35 bg-amber-50/60 dark:bg-amber-950/20 px-5 py-4 flex items-start gap-3">
              <Lock className="w-4 h-4 text-[#B45309] dark:text-[#E5B94C] shrink-0 mt-0.5" />
              <div className="space-y-0.5 text-xs">
                <p className="font-bold text-[#92400E] dark:text-[#E5B94C]">
                  Belum Ada Badge &amp; Sertifikat Aktif
                </p>
                <p className="text-slate-600 dark:text-neutral-300 leading-relaxed">
                  {isAccelerateTarget ? (
                    <>
                      <strong>{targetStudent.name}</strong> tergabung di jalur <strong>Akselerasi SMA (4 Tier)</strong>.
                      Badge dan sertifikat ke-1 s.d. ke-4 aktif otomatis setelah lulus masing-masing uji berjenjang Google Workspace (≥ {PASSING_SCORE_THRESHOLD}%).
                    </>
                  ) : (
                    <>
                      <strong>{targetStudent.name}</strong> saat ini masih berprogres di{' '}
                      <strong>Level {targetStudent.level}</strong> (skor berjalan {targetStudent.score}%).
                      Badge dan sertifikat resmi Level {targetStudent.level} akan aktif otomatis setelah seluruh tugas, proyek, dan evaluasi Level {targetStudent.level} lulus verifikasi mentor (≥ {PASSING_SCORE_THRESHOLD}%).
                    </>
                  )}
                </p>
              </div>
            </section>
          )}

          {/* 11-Level Certificate Grid */}
          <section
            aria-label="Daftar Sertifikat Level 0 sampai 10"
            className={`grid gap-3.5 ${
              compactMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 gap-4'
            }`}
          >
          {certificateEntries.map(
            ({
              levelMeta,
              isUnlocked,
              isInProgress,
              score,
              assignedModulCount,
              statusLabel,
            }) => (
              <article
                key={levelMeta.id}
                className={`rounded-2xl border p-6 flex flex-col justify-between gap-5 transition-colors ${
                  isUnlocked
                    ? 'bg-white dark:bg-[#1E1F20] border-[#C69C43]/50 dark:border-[#E5B94C]/40 shadow-2xs'
                    : isInProgress
                      ? 'bg-amber-50/35 dark:bg-[#1B1915] border-dashed border-amber-300/80 dark:border-[#E5B94C]/35'
                      : 'bg-slate-200/60 dark:bg-[#161922] border-dashed border-slate-300/80 dark:border-slate-700/80'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center font-mono font-bold text-sm shrink-0 ${
                          isUnlocked
                            ? 'bg-[#FEF3C7] dark:bg-[#E5B94C]/20 text-[#92400E] dark:text-[#E5B94C] border border-[#D4A73A]/40'
                            : isInProgress
                              ? 'bg-amber-100/80 dark:bg-amber-950/50 text-[#B45309] dark:text-[#E5B94C] border border-amber-300/60 dark:border-[#E5B94C]/35'
                              : 'bg-slate-300/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {isVipTarget ? 'VIP' : isAccelerateTarget ? `T${levelMeta.level}` : `L${levelMeta.level}`}
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`text-[11px] font-mono tabular-nums ${
                            isUnlocked || isInProgress
                              ? 'text-slate-500 dark:text-neutral-400'
                              : 'text-slate-500 dark:text-slate-500'
                          }`}
                        >
                          {isVipTarget ? 'Program VIP' : `${isAccelerateTarget ? 'Tier' : 'Level'} ${levelMeta.level}`} · {levelMeta.semesterTag}
                        </p>
                        <h2
                          className={`text-base font-bold leading-snug ${
                            isUnlocked || isInProgress
                              ? 'text-[#1E293B] dark:text-white'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {levelMeta.title}
                        </h2>
                      </div>
                    </div>

                    {isUnlocked ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/30 whitespace-nowrap shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Sertifikat Aktif</span>
                      </span>
                    ) : isInProgress ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-100/90 dark:bg-amber-950/45 text-[#B45309] dark:text-[#E5B94C] border border-amber-300/80 dark:border-[#E5B94C]/35 whitespace-nowrap shrink-0">
                        <Lock className="w-3 h-3" />
                        <span>Progres {isAccelerateTarget ? 'Tier' : 'Level'} {levelMeta.level}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-300/80 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 whitespace-nowrap shrink-0">
                        <Lock className="w-3 h-3" />
                        <span>Terkunci</span>
                      </span>
                    )}
                  </div>

                  <p
                    className={`text-xs leading-relaxed ${
                      isUnlocked || isInProgress
                        ? 'text-slate-600 dark:text-neutral-300'
                        : 'text-slate-500 dark:text-slate-500'
                    }`}
                  >
                    {levelMeta.summarySkill}
                  </p>
                  {(assignedModulCount ?? 0) > 0 && (
                    <div className="rounded-lg border border-violet-200/80 dark:border-violet-500/30 bg-violet-50/70 dark:bg-violet-950/30 px-2.5 py-1.5 text-[11px] text-violet-800 dark:text-violet-200">
                      <span className="font-bold">
                        Auto-Kompetensi Sertifikat ({assignedModulCount} Materi Modul VIP):
                      </span>{' '}
                      {levelMeta.unlockedSkills.slice(0, 3).join(' · ')}
                      {levelMeta.unlockedSkills.length > 3
                        ? ` (+${levelMeta.unlockedSkills.length - 3} lainnya)`
                        : ''}
                    </div>
                  )}

                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums pt-1 ${
                      isUnlocked || isInProgress
                        ? 'text-slate-500 dark:text-neutral-400'
                        : 'text-slate-500 dark:text-slate-500'
                    }`}
                  >
                    <span>Materi: {levelMeta.toolName}</span>
                    <span
                      className={
                        isUnlocked
                          ? 'font-semibold text-[#C81E1E] dark:text-[#E5B94C]'
                          : isInProgress
                            ? 'font-semibold text-[#B45309] dark:text-[#E5B94C]'
                            : ''
                      }
                    >
                      {statusLabel}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2.5">
                  {isUnlocked ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenPreviewFor(targetStudent, levelMeta, score)
                        }
                        className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#131314] hover:bg-slate-50 dark:hover:bg-white/[0.05] text-[#1E293B] dark:text-[#E3E3E3] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>

                      <button
                        type="button"
                        disabled={
                          downloadingKey === `${targetStudent.id}-L${levelMeta.level}`
                        }
                        onClick={() =>
                          handleDownloadFor(targetStudent, levelMeta, score)
                        }
                        className="h-10 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>
                          {downloadingKey ===
                          `${targetStudent.id}-L${levelMeta.level}`
                            ? 'Membuat Gambar...'
                            : 'Download Gambar (PNG)'}
                        </span>
                      </button>
                    </>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-neutral-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#C48A14] dark:text-[#E5B94C] shrink-0" />
                      <span>
                        Otomatis terbuka setelah menuntaskan {isAccelerateTarget ? 'Tier' : 'Level'} {levelMeta.level} (skor ≥ {PASSING_SCORE_THRESHOLD}% &amp; terverifikasi mentor).
                      </span>
                    </p>
                  )}
                </div>
              </article>
            )
          )}
          </section>
        </div>
      )}

      {/* Certificate Image Preview Modal (Student) */}
      {previewCert && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-preview-title"
          onClick={() => setPreviewCert(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/10 p-5 sm:p-7 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#B45309] dark:text-[#E5B94C]">
                  Preview Sertifikat Digital Evolution Academy
                </p>
                <h2
                  id="certificate-preview-title"
                  className="text-lg font-bold text-[#1E293B] dark:text-white"
                >
                  Level {previewCert.levelMeta.level} — {previewCert.levelMeta.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                aria-label="Tutup pratinjau sertifikat"
                className="w-9 h-9 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#131314] aspect-[1920/1358] flex items-center justify-center">
              {isGeneratingPreview || !previewDataUrl ? (
                <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                  Menyiapkan gambar sertifikat resolusi tinggi...
                </p>
              ) : (
                <img
                  src={previewDataUrl}
                  alt={`Sertifikat Level ${previewCert.levelMeta.level} untuk ${previewCert.student.name}`}
                  className="w-full h-full object-contain"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Format PNG resolusi tinggi (1920 × 1358 px), siap dicetak atau disimpan.
              </p>
              <button
                type="button"
                disabled={
                  downloadingKey ===
                  `${previewCert.student.id}-L${previewCert.levelMeta.level}`
                }
                onClick={() =>
                  handleDownloadFor(
                    previewCert.student,
                    previewCert.levelMeta,
                    previewCert.score,
                    previewCert.issuedIso
                  )
                }
                className="h-10 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Gambar (PNG)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KTS HD Image Preview Modal (Student) */}
      {ktsPreviewStudent && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview KTS ${ktsPreviewStudent.name}`}
          onClick={() => setKtsPreviewStudent(null)}
        >
          <div
            className="w-full max-w-md max-h-[92vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/10 p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#B45309] dark:text-[#E5B94C]">
                  Kartu Tanda Siswa IDS Lab
                </p>
                <h3 className="text-base font-bold text-[#1E293B] dark:text-white">
                  {ktsPreviewStudent.name} · {ktsPreviewStudent.studentCode}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setKtsPreviewStudent(null)}
                aria-label="Tutup pratinjau KTS"
                className="w-9 h-9 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#131314] aspect-[9/14.8] flex items-center justify-center">
              {isGeneratingKtsPreview || !ktsPreviewUrl ? (
                <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                  Menyiapkan gambar KTS resolusi tinggi...
                </p>
              ) : (
                <img
                  src={ktsPreviewUrl}
                  alt={`KTS ${ktsPreviewStudent.name}`}
                  className="w-full h-full object-contain"
                />
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                PNG 900 × 1480 px · Siap cetak kartu
              </p>
              <button
                type="button"
                disabled={downloadingKtsId === ktsPreviewStudent.id}
                onClick={() => handleDownloadKtsFor(ktsPreviewStudent)}
                className="h-10 px-4 rounded-xl bg-[#0D274A] hover:bg-[#12335E] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download ID</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
