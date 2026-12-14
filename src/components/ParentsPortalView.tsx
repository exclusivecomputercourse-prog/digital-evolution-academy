import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Keyboard,
  Lock,
  MessageCircle,
  Phone,
  Search,
  Users,
} from 'lucide-react';
import {
  ACADEMY_CONTACT,
  BATCH_TIME_MAP,
  CURRICULUM_LEVELS,
  MAX_LEVEL,
  PASSING_SCORE_THRESHOLD,
} from '../data/mockData';
import { isTypingScoredLevel } from '../data/typingData';
import { StudentRecord } from '../types/lms';
import {
  computeStudentAttendance,
  getStudentPendingTasks,
  getStudentTaskSubmissionsList,
} from '../utils/taskStatus';

interface ParentsPortalViewProps {
  students: StudentRecord[];
  trackedStudentId: string | null;
  onSelectTrackedStudent: (studentId: string) => void;
  embedded?: boolean;
  initialViewMode?: 'list' | 'report';
  viewResetKey?: number;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export const ParentsPortalView: React.FC<ParentsPortalViewProps> = ({
  students,
  trackedStudentId,
  onSelectTrackedStudent,
  embedded = false,
  initialViewMode = 'list',
  viewResetKey = 0,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [searchError, setSearchError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'report'>(initialViewMode);
  const [listQuery, setListQuery] = useState('');

  useEffect(() => {
    setViewMode(initialViewMode);
    setSearchError(null);
  }, [initialViewMode, viewResetKey]);

  const filteredActiveStudents = useMemo(() => {
    const q = listQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      [s.name, s.schoolOrigin, s.studentCode, s.email, s.batch]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [students, listQuery]);

  const trackedStudent = useMemo<StudentRecord | null>(() => {
    if (students.length === 0) return null;
    if (trackedStudentId) {
      const exact = students.find((s) => s.id === trackedStudentId);
      if (exact) return exact;
    }
    return students[0];
  }, [students, trackedStudentId]);

  useEffect(() => {
    if (trackedStudent) {
      setSearchError(null);
    }
  }, [trackedStudent]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim().toLowerCase();
    if (!q) {
      setSearchError(
        'Masukkan Nama Siswa, Email Google, atau ID Siswa (contoh: DEA-001).'
      );
      return;
    }

    if (students.length === 0) {
      setSearchError('Belum ada siswa terdaftar di sistem.');
      return;
    }

    const found = students.find(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase() === q ||
        s.studentCode.toLowerCase() === q
    );

    if (!found) {
      setSearchError(
        'Data siswa tidak ditemukan. Periksa kembali Nama, Email Google, atau ID siswa.'
      );
      return;
    }

    setSearchError(null);
    onSelectTrackedStudent(found.id);
  };

  const handleQuickPick = (student: StudentRecord) => {
    setSearchInput(student.studentCode);
    setSearchError(null);
    onSelectTrackedStudent(student.id);
  };

  const masteredLevels = useMemo(() => {
    if (!trackedStudent) return [];
    return CURRICULUM_LEVELS.filter((lvl) =>
      trackedStudent.graduated
        ? lvl.level <= MAX_LEVEL
        : lvl.level < trackedStudent.level
    );
  }, [trackedStudent]);

  const currentStudentLevelMeta = useMemo(() => {
    if (!trackedStudent) return CURRICULUM_LEVELS[0];
    return (
      CURRICULUM_LEVELS.find((l) => l.level === trackedStudent.level) ??
      CURRICULUM_LEVELS[0]
    );
  }, [trackedStudent]);

  const isCurrentPassing = trackedStudent
    ? trackedStudent.score >= PASSING_SCORE_THRESHOLD
    : false;

  const trackedAttendance = useMemo(
    () => computeStudentAttendance(trackedStudent),
    [trackedStudent]
  );

  return (
    <div
      className={
        embedded
          ? 'space-y-6'
          : 'w-full max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10'
      }
    >
      {!embedded && (
        <section className="max-w-3xl">
          <p className="text-xs font-semibold text-[#B45309] dark:text-[#E5B94C] mb-2">
            Info Publik · Tanpa Login Khusus
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B] dark:text-white leading-tight text-balance">
            Cek Progres &amp; Perkembangan Anak
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-500 dark:text-neutral-400 leading-relaxed">
            Pantau level berjalan, skor evaluasi per level (ambang batas lulus ≥ {PASSING_SCORE_THRESHOLD}%), catatan mentor, dan kemampuan yang telah dikuasai anak.
          </p>
        </section>
      )}

      {/* Main Search + Student Report Card */}
      <section className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-7">
        {embedded && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
            <div>
              <p className="text-xs font-semibold text-[#B45309] dark:text-[#E5B94C]">
                Akses Info Publik · Tanpa Login Khusus
              </p>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[#1E293B] dark:text-white mt-0.5">
                Rapor Progress Level &amp; Evaluasi Siswa
              </h3>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-neutral-400">
              Standar Lulus Level ≥ {PASSING_SCORE_THRESHOLD}%
            </span>
          </div>
        )}
        {viewMode === 'list' ? (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white">
                  Siswa Aktif IDS Lab
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 tabular-nums">
                  Menampilkan{' '}
                  <strong className="font-semibold text-[#1E293B] dark:text-white">
                    {filteredActiveStudents.length}
                  </strong>{' '}
                  dari {students.length} siswa aktif · Klik kartu siswa untuk melihat rapor progress level &amp; evaluasi mentor.
                </p>
              </div>

              <div className="relative w-full sm:w-80 shrink-0">
                <Search className="w-4 h-4 text-slate-400 dark:text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={listQuery}
                  onChange={(e) => setListQuery(e.target.value)}
                  placeholder="Cari nama siswa, sekolah, atau ID Lab..."
                  aria-label="Cari siswa aktif"
                  className="w-full h-10 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>
            </div>

            {students.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08] p-10 text-center space-y-2.5">
                <div className="w-11 h-11 rounded-full bg-white dark:bg-[#1E1F20] text-slate-400 dark:text-neutral-500 flex items-center justify-center mx-auto border border-slate-200/80 dark:border-white/10">
                  <Users className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
                  Belum ada siswa aktif terdaftar
                </p>
                <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-md mx-auto">
                  Data siswa aktif akan tampil otomatis di sini setelah pendaftaran disetujui dan profil dilengkapi.
                </p>
              </div>
            ) : filteredActiveStudents.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08] p-8 text-center space-y-2.5">
                <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
                  Siswa aktif tidak ditemukan
                </p>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Coba kata kunci nama, asal sekolah, atau Nomor ID Lab yang lain.
                </p>
                <button
                  type="button"
                  onClick={() => setListQuery('')}
                  className="h-9 px-4 rounded-xl bg-slate-900 dark:bg-white/10 text-white text-xs font-semibold cursor-pointer"
                >
                  Tampilkan Semua Siswa Aktif
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredActiveStudents.map((stu) => {
                  const isSelected = stu.id === trackedStudent?.id;
                  return (
                    <button
                      key={stu.id}
                      type="button"
                      onClick={() => {
                        onSelectTrackedStudent(stu.id);
                        setViewMode('report');
                        setSearchError(null);
                      }}
                      className={`group rounded-2xl bg-slate-50/70 hover:bg-white dark:bg-[#131314] dark:hover:bg-[#18191B] border p-5 flex flex-col items-center text-center gap-3 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#C81E1E] dark:border-[#E5B94C] ring-2 ring-[#C81E1E]/15 dark:ring-[#E5B94C]/20'
                          : 'border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
                      }`}
                    >
                      {stu.photoDataUrl ? (
                        <img
                          src={stu.photoDataUrl}
                          alt={`Foto ${stu.name}`}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-full object-cover border-2 border-slate-200/80 dark:border-white/15 shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.15] border-2 border-[#C81E1E]/20 dark:border-[#E5B94C]/30 text-sm font-bold text-[#B91C1C] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                          {getInitials(stu.name)}
                        </div>
                      )}

                      <div className="space-y-1.5 min-w-0 w-full">
                        <h3 className="text-sm font-bold text-[#1E293B] dark:text-white leading-snug truncate">
                          {stu.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-neutral-400 truncate">
                          {stu.schoolOrigin || '-'}
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] font-mono text-[11px] font-semibold text-[#C81E1E] dark:text-[#E5B94C] tabular-nums">
                            {stu.studentCode || '-'}
                          </span>
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold tabular-nums">
                            Batch {stu.batch} · Lvl {stu.level}
                          </span>
                        </div>
                      </div>

                      <span className="text-[11px] font-semibold text-[#C81E1E] dark:text-[#E5B94C] opacity-80 group-hover:opacity-100 transition-opacity">
                        Lihat Progress →
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setViewMode('list');
                  setSearchError(null);
                }}
                className="inline-flex items-center gap-2 h-9 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#131314] dark:hover:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 text-xs font-semibold text-[#1E293B] dark:text-neutral-200 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Daftar Siswa Aktif ({students.length})</span>
              </button>
              <span className="text-xs text-slate-400 dark:text-neutral-500">
                Rapor Progress Level &amp; Evaluasi Mentor
              </span>
            </div>

        {/* Search Form & Quick Pickers */}
        <div className="space-y-3.5">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 dark:text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari Nama Siswa, Email Google, atau ID Siswa (contoh: DEA-001)"
                aria-label="Cari Nama, Email, atau ID Siswa"
                className="w-full h-12 pl-11 pr-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
              />
            </div>
            <button
              type="submit"
              className="h-12 px-6 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Cari Rapor
            </button>
          </form>

          {students.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-xs text-slate-400 dark:text-neutral-500 mr-1">
                Siswa terdaftar:
              </span>
              {students.slice(0, 6).map((stu) => {
                const isSelected = stu.id === trackedStudent?.id;
                return (
                  <button
                    key={stu.id}
                    type="button"
                    onClick={() => handleQuickPick(stu)}
                    className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors border cursor-pointer whitespace-nowrap tabular-nums ${
                      isSelected
                        ? 'bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.16] text-[#B91C1C] dark:text-[#E5B94C] border-[#C81E1E]/30 dark:border-[#E5B94C]/40 font-semibold'
                        : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
                    }`}
                  >
                    {stu.name.split(' ')[0]} · {stu.studentCode}
                  </button>
                );
              })}
            </div>
          )}

          {searchError && (
            <p
              role="alert"
              className="text-xs font-medium text-[#C81E1E] dark:text-[#FCA5A5]"
            >
              {searchError}
            </p>
          )}
        </div>

        <hr className="border-slate-100 dark:border-white/[0.07]" />

        {!trackedStudent ? (
          <div className="py-10 text-center space-y-4">
            <p className="text-base font-bold text-[#1E293B] dark:text-white">
              Belum ada data siswa terdaftar
            </p>
            <p className="text-sm text-slate-500 dark:text-neutral-400 max-w-md mx-auto">
              Rapor perkembangan akan tampil otomatis setelah siswa mendaftar dan mulai mengerjakan modul praktik bersama mentor.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Student Identity & Summary Metrics */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
              <div className="flex items-start gap-4">
                {trackedStudent.photoDataUrl ? (
                  <img
                    src={trackedStudent.photoDataUrl}
                    alt={`Passfoto ${trackedStudent.name}`}
                    referrerPolicy="no-referrer"
                    className="w-16 h-20 rounded-xl object-cover border border-slate-200 dark:border-white/10 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-20 rounded-xl bg-slate-100 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 text-base font-bold text-slate-600 dark:text-neutral-300 flex items-center justify-center shrink-0">
                    {getInitials(trackedStudent.name)}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-neutral-400 tabular-nums mb-1">
                    <span className="font-mono font-semibold text-[#1E293B] dark:text-neutral-200">
                      {trackedStudent.studentCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
                      Batch {trackedStudent.batch}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{BATCH_TIME_MAP[trackedStudent.batch]}</span>
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight text-[#1E293B] dark:text-white">
                    {trackedStudent.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400">
                    {trackedStudent.schoolOrigin} · Kelas {trackedStudent.gradeClass}
                  </p>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-neutral-300">
                    {trackedStudent.graduated
                      ? 'Lulus seluruh 10 Level Program 3 Tahun Digital Evolution Academy'
                      : `Level Berjalan: Level ${trackedStudent.level} — ${currentStudentLevelMeta.title}`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-baseline gap-6 shrink-0">
                <div>
                  <p className="text-xs text-slate-400 dark:text-neutral-500">
                    Level Berjalan
                  </p>
                  <p className="text-2xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                    {trackedStudent.graduated
                      ? '10 / 10'
                      : `${trackedStudent.level} / ${MAX_LEVEL}`}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 dark:text-neutral-500">
                    Skor Level Aktif
                  </p>
                  <p
                    className={`text-2xl font-bold font-mono tabular-nums ${
                      isCurrentPassing
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-[#B45309] dark:text-[#E5B94C]'
                    }`}
                  >
                    {trackedStudent.score}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 dark:text-neutral-500">
                    Persentase Absensi
                  </p>
                  <p className="text-2xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                    {trackedAttendance.percentage}%
                  </p>
                  <p className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-neutral-500">
                    {trackedAttendance.attendedSessions}× hadir login
                  </p>
                </div>
              </div>
            </div>

            {/* Mentor Evaluation Note */}
            <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] px-5 py-4 space-y-1">
              <p className="text-xs font-semibold text-slate-500 dark:text-neutral-400">
                Catatan Evaluasi Mentor
              </p>
              <p className="text-sm text-[#1E293B] dark:text-[#E3E3E3] leading-relaxed">
                {trackedStudent.mentorNote ||
                  'Siswa aktif mengikuti praktik mingguan dan terus meningkatkan ketelitian pengerjaan.'}
              </p>
            </div>

            {/* Evaluasi Kuis Pemahaman Akhir Level */}
            {trackedStudent.quizResults &&
              Object.values(trackedStudent.quizResults).length > 0 && (
                <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] px-5 py-4 space-y-2.5">
                  <p className="text-xs font-semibold text-slate-500 dark:text-neutral-400">
                    Hasil Kuis Evaluasi Pemahaman Materi
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {Object.values(trackedStudent.quizResults)
                      .sort((a, b) => a.level - b.level)
                      .map((qr) => (
                        <span
                          key={`public-quiz-L${qr.level}`}
                          className="px-3 py-1 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 text-xs font-mono tabular-nums text-[#1E293B] dark:text-neutral-200"
                        >
                          Level {qr.level}:{' '}
                          <strong className="text-[#C81E1E] dark:text-[#E5B94C]">
                            {qr.score}%
                          </strong>{' '}
                          ({qr.correctCount}/{qr.totalQuestions} benar · +{qr.bonusPointsAwarded} poin)
                        </span>
                      ))}
                  </div>
                </div>
              )}

            {/* Status Tugas Mingguan (Transparansi Tugas Pending / Siap Dinilai) */}
            {(() => {
              const pendingTasks = getStudentPendingTasks(trackedStudent);
              const submissions = getStudentTaskSubmissionsList(trackedStudent);
              const readyCount = submissions.filter(
                (s) => s.status === 'siap_dinilai'
              ).length;
              const workingCount = submissions.filter(
                (s) => s.status === 'sedang_dikerjakan'
              ).length;

              return (
                <div
                  className={`rounded-xl border px-5 py-4 space-y-2.5 ${
                    pendingTasks.length > 0
                      ? 'bg-amber-50/80 dark:bg-amber-950/25 border-amber-300/80 dark:border-amber-500/35'
                      : 'bg-slate-50 dark:bg-[#131314] border-slate-200/70 dark:border-white/[0.06]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1.5">
                      <ClipboardCheck className="w-3.5 h-3.5" />
                      <span>Status Tugas Praktik Mingguan</span>
                    </p>

                    {pendingTasks.length > 0 ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-100 dark:bg-amber-950/50 text-[#B45309] dark:text-[#FCD34D] border border-amber-300/80 dark:border-amber-500/40">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>
                          {pendingTasks.length} Tugas Pending Minggu Lalu — Sedang Diselesaikan
                        </span>
                      </span>
                    ) : readyCount > 0 && !trackedStudent.graduated ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/30">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{readyCount} Tugas Siap Dinilai Mentor</span>
                      </span>
                    ) : workingCount > 0 ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-sky-50 dark:bg-sky-950/35 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-500/30">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{workingCount} Tugas Sedang Dikerjakan</span>
                      </span>
                    ) : trackedStudent.graduated ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/30">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Semua Tugas Lulus Terverifikasi (10/10)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border border-slate-200/80 dark:border-white/10">
                        <span>Progres Tugas Sesuai Jadwal</span>
                      </span>
                    )}
                  </div>

                  {pendingTasks.length > 0 ? (
                    <ul className="space-y-1 text-xs text-[#78350F] dark:text-amber-200/90">
                      {pendingTasks.map((pt) => (
                        <li
                          key={`parent-pending-${pt.level}-${pt.stepIndex}`}
                          className="flex items-start gap-2"
                        >
                          <span className="font-mono font-semibold text-[#B45309] dark:text-[#E5B94C] shrink-0">
                            • Level {pt.level} — Tugas {pt.stepIndex + 1}:
                          </span>
                          <span>{pt.taskText}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      {trackedStudent.graduated
                        ? 'Ananda telah menuntaskan seluruh tugas dari Level 1 hingga Level 10 dengan standar nilai ≥ 90%.'
                        : readyCount > 0
                          ? 'Hasil pekerjaan tugas sudah dikirim oleh siswa dan sedang dalam proses verifikasi nilai oleh Mentor.'
                          : 'Tidak ada tunggakan tugas dari pertemuan minggu sebelumnya.'}
                    </p>
                  )}
                </div>
              );
            })()}

            {/* Rapor Pemanasan Mengetik 10 Jari */}
            <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] px-5 py-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1.5">
                  <Keyboard className="w-3.5 h-3.5" />
                  <span>Rekap Pemanasan Mengetik 10 Jari (10 Menit Pertama)</span>
                </p>
                {trackedStudent.lastTypingSession && (
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold border ${
                      trackedStudent.lastTypingSession.predicate === 'Sangat Baik'
                        ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30'
                        : trackedStudent.lastTypingSession.predicate === 'Baik'
                          ? 'bg-amber-50 dark:bg-amber-950/35 text-[#B45309] dark:text-[#E5B94C] border-amber-200/80 dark:border-[#E5B94C]/30'
                          : 'bg-red-50 dark:bg-red-950/35 text-[#B91C1C] dark:text-[#FCA5A5] border-red-200/80 dark:border-red-500/25'
                    }`}
                  >
                    Predikat: {trackedStudent.lastTypingSession.predicate}
                  </span>
                )}
              </div>

              {trackedStudent.lastTypingSession ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200/70 dark:border-white/[0.06] px-3.5 py-2.5">
                    <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                      Skor Tertinggi
                    </p>
                    <p className="mt-0.5 text-base font-bold font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
                      {trackedStudent.bestTypingWpm ?? trackedStudent.lastTypingSession.wpm} WPM ·{' '}
                      {trackedStudent.bestTypingScore ?? trackedStudent.lastTypingSession.score}%
                    </p>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200/70 dark:border-white/[0.06] px-3.5 py-2.5">
                    <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                      Kecepatan Terakhir
                    </p>
                    <p className="mt-0.5 text-base font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                      {trackedStudent.lastTypingSession.wpm} WPM
                    </p>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200/70 dark:border-white/[0.06] px-3.5 py-2.5">
                    <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                      Akurasi Terakhir
                    </p>
                    <p className="mt-0.5 text-base font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                      {trackedStudent.lastTypingSession.accuracy}%
                    </p>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200/70 dark:border-white/[0.06] px-3.5 py-2.5">
                    <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                      Skor Sesi Terakhir
                    </p>
                    <p className="mt-0.5 text-base font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                      {trackedStudent.lastTypingSession.score} / 100
                    </p>
                  </div>
                </div>
              ) : !isTypingScoredLevel(trackedStudent.level) ? (
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Siswa berada pada tahap Tutor Dasar 10 Jari (Level 1–3, tanpa penilaian skor). Penilaian skor kecepatan &amp; akurasi mengetik dimulai pada Level 4.
                </p>
              ) : (
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Belum ada rekaman sesi pemanasan mengetik 10 jari. Skor akan tersimpan otomatis setelah siswa menyelesaikan pemanasan 10 menit di Lab Praktik.
                </p>
              )}
            </div>

            {/* Score Bar Chart Across Levels 1–10 */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#1E293B] dark:text-white">
                  Persentase Skor Tiap Level (Level 0–10)
                </span>
                <span className="font-medium text-[#B45309] dark:text-[#E5B94C] tabular-nums">
                  Ambang Batas Lulus ≥ {PASSING_SCORE_THRESHOLD}%
                </span>
              </div>

              <div className="relative pt-6 pb-2">
                <div
                  className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-[#C81E1E]/50 dark:border-[#E5B94C]/55 z-10"
                  style={{ top: 'calc(24px + (160px * 0.10))' }}
                >
                  <span className="absolute -top-5 right-0 text-[11px] font-mono tabular-nums font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
                    90%
                  </span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-11 gap-2.5 sm:gap-3 items-end">
                  {CURRICULUM_LEVELS.map((lvl) => {
                    const isCompleted = trackedStudent.graduated
                      ? true
                      : lvl.level < trackedStudent.level;
                    const isCurrent =
                      !trackedStudent.graduated &&
                      lvl.level === trackedStudent.level;
                    const scoreValue = isCurrent
                      ? trackedStudent.score
                      : trackedStudent.levelScores[lvl.level];
                    const hasScore = typeof scoreValue === 'number';
                    const barHeight = hasScore
                      ? scoreValue === 0
                        ? 0
                        : Math.max(8, scoreValue)
                      : 0;

                    return (
                      <div
                        key={lvl.level}
                        title={`Level ${lvl.level}: ${lvl.title}`}
                        className="flex flex-col items-center gap-2"
                      >
                        <span
                          className={`text-[11px] font-mono tabular-nums font-semibold ${
                            isCurrent
                              ? 'text-[#C81E1E] dark:text-[#E5B94C]'
                              : hasScore
                                ? 'text-slate-600 dark:text-neutral-300'
                                : 'text-slate-300 dark:text-neutral-600'
                          }`}
                        >
                          {hasScore ? `${scoreValue}%` : '—'}
                        </span>

                        <div className="w-full h-40 rounded-xl bg-slate-100 dark:bg-[#131314] flex items-end overflow-hidden p-1">
                          {hasScore ? (
                            <div
                              className={`w-full rounded-lg transition-all duration-300 ${
                                isCompleted
                                  ? 'bg-[#C48A14] dark:bg-[#E5B94C]'
                                  : isCurrent
                                    ? scoreValue >= PASSING_SCORE_THRESHOLD
                                      ? 'bg-emerald-600 dark:bg-emerald-400'
                                      : 'bg-[#C81E1E] dark:bg-[#EF5350]'
                                    : 'bg-slate-300 dark:bg-neutral-700'
                              }`}
                              style={{ height: `${barHeight}%` }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Lock className="w-3 h-3 text-slate-300 dark:text-neutral-700" />
                            </div>
                          )}
                        </div>

                        <span
                          className={`text-xs font-mono tabular-nums ${
                            isCurrent
                              ? 'font-bold text-[#C81E1E] dark:text-[#E5B94C]'
                              : 'font-medium text-slate-500 dark:text-neutral-400'
                          }`}
                        >
                          L{lvl.level}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-slate-500 dark:text-neutral-400 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#C48A14] dark:bg-[#E5B94C]" />
                  Lulus terverifikasi (≥90%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 dark:bg-emerald-400" />
                  Level aktif (Siap verifikasi ≥90%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#C81E1E] dark:bg-[#EF5350]" />
                  Level aktif (&lt;90%)
                </span>
              </div>
            </div>

            {/* Unlocked Skills */}
            <div className="pt-2 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#1E293B] dark:text-white">
                  Kemampuan yang Sudah Dikuasai (Unlocked Skills)
                </h3>
                <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-neutral-500">
                  {masteredLevels.length} dari {MAX_LEVEL} Level Terbuka
                </span>
              </div>

              {masteredLevels.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-neutral-400">
                  Siswa sedang menempuh Level 1. Kemampuan nyata akan terbuka otomatis setelah lulus verifikasi mentor (≥90%).
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                  {masteredLevels.map((lvl) => (
                    <div
                      key={lvl.id}
                      className="flex items-start gap-3 py-1.5 border-b border-slate-100 dark:border-white/[0.05] last:border-b-0"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1E293B] dark:text-white leading-snug">
                          Level {lvl.level} — {lvl.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400 leading-relaxed">
                          {lvl.summarySkill}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
          </div>
        )}
      </section>

      {!embedded && (
        <section className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#1E293B] dark:text-white">
              Kontak Konsultasi Perkembangan Siswa
            </h2>
            <p className="text-sm text-slate-500 dark:text-neutral-400 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{ACADEMY_CONTACT.name}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[#1E293B] dark:text-neutral-200">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                {ACADEMY_CONTACT.phoneDisplay}
              </span>
            </p>
          </div>

          <a
            href={ACADEMY_CONTACT.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white/[0.1] dark:hover:bg-white/[0.16] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Konsultasi via WhatsApp</span>
          </a>
        </section>
      )}
    </div>
  );
};
