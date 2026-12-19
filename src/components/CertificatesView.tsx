import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Camera,
  CheckCircle2,
  Download,
  Eye,
  IdCard,
  Lock,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import {
  CURRICULUM_LEVELS,
  MAX_LEVEL,
  PASSING_SCORE_THRESHOLD,
  TOTAL_LEVEL_COUNT,
} from '../data/mockData';
import { AuthUser, CurriculumLevel, StudentRecord } from '../types/lms';
import {
  downloadCertificatePng,
  renderCertificateDataUrl,
} from '../utils/certificateGenerator';
import { compressPassfoto } from '../utils/imageUtils';
import {
  downloadKtsPng,
  formatJoinedDateSlash,
  KtsStudentData,
  renderKtsDataUrl,
} from '../utils/ktsGenerator';
import { KtsCardPreview } from './KtsCardPreview';

interface CertificatesViewProps {
  user: AuthUser;
  currentStudent: StudentRecord | null;
  allStudents: StudentRecord[];
  onUpdateStudentPhoto?: (
    studentId: string,
    photoDataUrl: string | undefined
  ) => void;
  compactMobile?: boolean;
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
  onUpdateStudentPhoto,
  compactMobile = false,
}) => {
  const ktsPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const isExclusiveTester =
    user.batch === 'test' ||
    user.batch === 10 ||
    user.email.toLowerCase() === 'exclusivecomputercourse@gmail.com';
  const isMentorOrTest = user.role === 'mentor' || isExclusiveTester;
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    currentStudent?.id ?? allStudents[0]?.id ?? ''
  );
  const [downloadingLevel, setDownloadingLevel] = useState<number | null>(null);
  const [previewLevel, setPreviewLevel] = useState<CurriculumLevel | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState<boolean>(false);

  // State KTS / KTM Siswa
  const [downloadingKts, setDownloadingKts] = useState(false);
  const [ktsPreviewOpen, setKtsPreviewOpen] = useState(false);
  const [ktsPreviewUrl, setKtsPreviewUrl] = useState<string | null>(null);
  const [isGeneratingKtsPreview, setIsGeneratingKtsPreview] = useState(false);
  const [ktsPhotoError, setKtsPhotoError] = useState<string | null>(null);

  useEffect(() => {
    if (
      isMentorOrTest &&
      allStudents.length > 0 &&
      !allStudents.some((s) => s.id === selectedStudentId)
    ) {
      setSelectedStudentId(currentStudent?.id ?? allStudents[0].id);
    }
  }, [allStudents, currentStudent?.id, isMentorOrTest, selectedStudentId]);

  const targetStudent = useMemo<StudentRecord | null>(() => {
    if (isMentorOrTest) {
      const picked = allStudents.find((s) => s.id === selectedStudentId);
      if (picked) return picked;
      if (currentStudent) return currentStudent;
      if (allStudents[0]) return allStudents[0];
      return isExclusiveTester ? DEMO_FALLBACK_STUDENT : null;
    }
    return currentStudent;
  }, [allStudents, currentStudent, isExclusiveTester, isMentorOrTest, selectedStudentId]);

  const certificateEntries = useMemo(() => {
    return CURRICULUM_LEVELS.map((lvl) => {
      if (!targetStudent) {
        return {
          levelMeta: lvl,
          isUnlocked: false,
          isInProgress: false,
          score: 0,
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
        statusLabel,
      };
    });
  }, [targetStudent]);

  const unlockedCount = useMemo(
    () => certificateEntries.filter((entry) => entry.isUnlocked).length,
    [certificateEntries]
  );

  const handleOpenPreview = async (
    levelMeta: CurriculumLevel,
    score: number
  ) => {
    if (!targetStudent) return;
    setPreviewLevel(levelMeta);
    setPreviewDataUrl(null);
    setIsGeneratingPreview(true);
    try {
      const url = await renderCertificateDataUrl({
        student: targetStudent,
        levelMeta,
        score,
        issuedDateIso: targetStudent.lastVerifiedAt,
      });
      setPreviewDataUrl(url);
    } finally {
      setIsGeneratingPreview(false);
    }
  };

  const handleDownload = async (levelMeta: CurriculumLevel, score: number) => {
    if (!targetStudent) return;
    setDownloadingLevel(levelMeta.level);
    try {
      await downloadCertificatePng({
        student: targetStudent,
        levelMeta,
        score,
        issuedDateIso: targetStudent.lastVerifiedAt,
      });
    } finally {
      setDownloadingLevel(null);
    }
  };

  const ktsData: KtsStudentData | null = useMemo(() => {
    if (!targetStudent) return null;
    return {
      studentCode: targetStudent.studentCode,
      name: targetStudent.name,
      email: targetStudent.email,
      schoolOrigin: targetStudent.schoolOrigin,
      gradeClass: targetStudent.gradeClass,
      batchLabel: `BATCH ${targetStudent.batch}`,
      pcLabel: `PC-${String(targetStudent.pcNumber).padStart(2, '0')}`,
      photoDataUrl: targetStudent.photoDataUrl,
      joinedAtIso: targetStudent.createdAt,
    };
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

  const handleOpenKtsPreview = async () => {
    if (!ktsData) return;
    setKtsPreviewOpen(true);
    setKtsPreviewUrl(null);
    setIsGeneratingKtsPreview(true);
    try {
      const url = await renderKtsDataUrl(ktsData);
      setKtsPreviewUrl(url);
    } finally {
      setIsGeneratingKtsPreview(false);
    }
  };

  const handleDownloadKts = async () => {
    if (!ktsData) return;
    setDownloadingKts(true);
    try {
      await downloadKtsPng(ktsData);
    } finally {
      setDownloadingKts(false);
    }
  };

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
              Badge Level &amp; Sertifikat Siswa
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 max-w-2xl">
              Setiap level (Level 0–10) yang lulus verifikasi mentor (≥ {PASSING_SCORE_THRESHOLD}%) otomatis membuka lencana badge level dan menerbitkan sertifikat resmi siap unduh.
            </p>
          </div>

          <div className="px-4 py-3 rounded-2xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08] shrink-0">
            <p className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">
              Badge &amp; Sertifikat Terbuka
            </p>
            <p className="mt-0.5 text-2xl font-bold font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
              {unlockedCount}{' '}
              <span className="text-sm font-semibold text-slate-400 dark:text-neutral-500">
                / {TOTAL_LEVEL_COUNT} Level
              </span>
            </p>
          </div>
        </div>

        {/* Mentor / Test Controls */}
        {(isMentorOrTest || targetStudent) && (
          <div className="pt-5 border-t border-slate-100 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {isMentorOrTest && allStudents.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <label
                  htmlFor="cert-student-select"
                  className="text-xs font-semibold text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1.5"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Tampilkan Sertifikat Siswa:</span>
                </label>
                <select
                  id="cert-student-select"
                  value={targetStudent?.id ?? ''}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-semibold text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                >
                  {allStudents.map((stu) => (
                    <option key={stu.id} value={stu.id}>
                      {stu.name} ({stu.studentCode} · Level {stu.level})
                    </option>
                  ))}
                </select>
              </div>
            ) : targetStudent ? (
              <div className="text-xs text-slate-500 dark:text-neutral-400">
                Atas Nama:{' '}
                <strong className="font-semibold text-[#1E293B] dark:text-white">
                  {targetStudent.name}
                </strong>{' '}
                · {targetStudent.studentCode} · Batch {targetStudent.batch}
              </div>
            ) : null}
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
                          disabled={downloadingKts}
                          onClick={handleDownloadKts}
                          className="h-10 px-4 rounded-xl bg-[#0D274A] hover:bg-[#12335E] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>
                            {downloadingKts
                              ? 'Membuat ID...'
                              : 'Download ID'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={handleOpenKtsPreview}
                          className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#131314] hover:bg-slate-50 dark:hover:bg-white/[0.05] text-[#1E293B] dark:text-[#E3E3E3] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Pratinjau HD</span>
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
                  Koleksi Badge Level (Level 0 – Level 10)
                </h2>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-neutral-400">
                {unlockedCount} / {TOTAL_LEVEL_COUNT} Badge Terbuka
              </span>
            </div>

            <div
              className={`grid gap-2.5 ${
                compactMobile
                  ? 'grid-cols-2'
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
                    {isUnlocked ? `L${levelMeta.level}` : <Lock className="w-3.5 h-3.5" />}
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
                          ? `Progres L${levelMeta.level} · Belum Lulus`
                          : `Level ${levelMeta.level} · Terkunci`}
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
                  <strong>{targetStudent.name}</strong> saat ini masih berprogres di{' '}
                  <strong>Level {targetStudent.level}</strong> (skor berjalan {targetStudent.score}%).
                  Badge dan sertifikat resmi Level {targetStudent.level} akan aktif otomatis setelah seluruh tugas, proyek, dan evaluasi Level {targetStudent.level} lulus verifikasi mentor (≥ {PASSING_SCORE_THRESHOLD}%).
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
            ({ levelMeta, isUnlocked, isInProgress, score, statusLabel }) => (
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
                        L{levelMeta.level}
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`text-[11px] font-mono tabular-nums ${
                            isUnlocked || isInProgress
                              ? 'text-slate-500 dark:text-neutral-400'
                              : 'text-slate-500 dark:text-slate-500'
                          }`}
                        >
                          Level {levelMeta.level} · {levelMeta.semesterTag}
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
                        <span>Progres Level {levelMeta.level}</span>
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
                        onClick={() => handleOpenPreview(levelMeta, score)}
                        className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#131314] hover:bg-slate-50 dark:hover:bg-white/[0.05] text-[#1E293B] dark:text-[#E3E3E3] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Pratinjau</span>
                      </button>

                      <button
                        type="button"
                        disabled={downloadingLevel === levelMeta.level}
                        onClick={() => handleDownload(levelMeta, score)}
                        className="h-10 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>
                          {downloadingLevel === levelMeta.level
                            ? 'Membuat Gambar...'
                            : 'Download Gambar (PNG)'}
                        </span>
                      </button>
                    </>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-neutral-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#C48A14] dark:text-[#E5B94C] shrink-0" />
                      <span>
                        Otomatis terbuka setelah menuntaskan Level {levelMeta.level} (skor ≥ {PASSING_SCORE_THRESHOLD}% &amp; terverifikasi mentor).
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

      {/* Certificate Image Preview Modal */}
      {previewLevel && targetStudent && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-preview-title"
          onClick={() => setPreviewLevel(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/10 p-5 sm:p-7 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#B45309] dark:text-[#E5B94C]">
                  Pratinjau Sertifikat Digital Evolution Academy
                </p>
                <h2
                  id="certificate-preview-title"
                  className="text-lg font-bold text-[#1E293B] dark:text-white"
                >
                  Level {previewLevel.level} — {previewLevel.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewLevel(null)}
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
                  alt={`Sertifikat Level ${previewLevel.level} untuk ${targetStudent.name}`}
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
                disabled={downloadingLevel === previewLevel.level}
                onClick={() => {
                  const found = certificateEntries.find(
                    (c) => c.levelMeta.level === previewLevel.level
                  );
                  handleDownload(previewLevel, found?.score ?? 95);
                }}
                className="h-10 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Gambar (PNG)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KTS HD Image Preview Modal */}
      {ktsPreviewOpen && targetStudent && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau KTS ${targetStudent.name}`}
          onClick={() => setKtsPreviewOpen(false)}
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
                  {targetStudent.name} · {targetStudent.studentCode}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setKtsPreviewOpen(false)}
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
                  alt={`KTS ${targetStudent.name}`}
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
                disabled={downloadingKts}
                onClick={handleDownloadKts}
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
