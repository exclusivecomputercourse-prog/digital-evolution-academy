import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Heart,
  Layers,
  LogIn,
  MessageCircle,
  Pause,
  Phone,
  Play,
  Search,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  ACADEMY_CONTACT,
  BRAND_INFO,
  CURRICULUM_LEVELS,
  FACILITY_PHOTO_SLIDES,
  GRADUATE_OUTCOMES,
  LAB_FACILITIES,
  MAX_LAB_PC,
  MAX_LEVEL,
  MENTOR_PROFILES,
  PASSING_SCORE_THRESHOLD,
  PROGRAM_VISION_MISSION,
  TOTAL_LEVEL_COUNT,
  TOTAL_MEETINGS_COUNT,
} from '../data/mockData';
import {
  AuthUser,
  PublicSectionKey,
  StudentRecord,
  UserRole,
} from '../types/lms';
import { ParentsPortalView } from './ParentsPortalView';

interface GeneralViewProps {
  students: StudentRecord[];
  trackedStudentId: string | null;
  user: AuthUser | null;
  openSection: PublicSectionKey | null;
  onSelectSection: (section: PublicSectionKey | null) => void;
  onSelectTrackedStudent: (studentId: string) => void;
  onSignIn: (role: UserRole) => void;
  onOpenLab: () => void;
}

const SECTION_LABELS: Record<PublicSectionKey, string> = {
  kurikulum: `Peta Kurikulum 3 Tahun (Level 0–${MAX_LEVEL})`,
  'daftar-siswa': 'Direktori Siswa Aktif IDS Lab',
  fasilitas: 'Fasilitas Lab & Ruang Belajar',
  mentor: 'Tim Mentor & Pembimbing',
  'detail-progress-level': 'Data & Progress Level Siswa',
};

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export const GeneralView: React.FC<GeneralViewProps> = ({
  students,
  trackedStudentId,
  user,
  openSection,
  onSelectSection,
  onSelectTrackedStudent,
  onSignIn,
  onOpenLab,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<number>(0);
  const [studentQuery, setStudentQuery] = useState('');
  const [facilitySlideIdx, setFacilitySlideIdx] = useState<number>(0);
  const [facilityAutoPlay, setFacilityAutoPlay] = useState<boolean>(true);

  useEffect(() => {
    if (openSection !== 'fasilitas' || !facilityAutoPlay) return;
    const timer = window.setInterval(() => {
      setFacilitySlideIdx(
        (prev) => (prev + 1) % FACILITY_PHOTO_SLIDES.length
      );
    }, 5000);
    return () => window.clearInterval(timer);
  }, [openSection, facilityAutoPlay]);

  const activeFacilitySlide =
    FACILITY_PHOTO_SLIDES[facilitySlideIdx] ?? FACILITY_PHOTO_SLIDES[0];

  const activeLevelInfo = useMemo(
    () =>
      CURRICULUM_LEVELS.find((item) => item.level === selectedLevel) ??
      CURRICULUM_LEVELS[0],
    [selectedLevel]
  );

  // Deduplicate by verified email (or id) so returning logins never create duplicate public cards
  const uniqueStudents = useMemo(() => {
    const seen = new Map<string, StudentRecord>();
    for (const s of students) {
      const key = s.email.trim().toLowerCase() || s.id;
      if (!seen.has(key)) {
        seen.set(key, s);
      }
    }
    return Array.from(seen.values());
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    if (!q) return uniqueStudents;
    return uniqueStudents.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.schoolOrigin ?? '').toLowerCase().includes(q) ||
        (s.studentCode ?? '').toLowerCase().includes(q)
    );
  }, [uniqueStudents, studentQuery]);

  const activeTrackedId = useMemo(() => {
    if (uniqueStudents.length === 0) return null;
    if (
      trackedStudentId &&
      uniqueStudents.some((s) => s.id === trackedStudentId)
    ) {
      return trackedStudentId;
    }
    return uniqueStudents[0].id;
  }, [uniqueStudents, trackedStudentId]);

  return (
    <div id="top" className="relative w-full min-h-screen">
      {/* FIXED FULL-PAGE SAMURAI WALLPAPER ACROSS ALL MAIN LANDING SECTIONS */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      >
        <img
          src={BRAND_INFO.wallpaperPath}
          alt=""
          className="w-full h-full object-cover object-right opacity-85 dark:opacity-65 select-none"
        />
        <div
          className={`absolute inset-0 transition-colors duration-300 ${
            openSection !== null
              ? 'bg-[#F8FAFC]/82 dark:bg-[#0B0F1A]/80 backdrop-blur-[2px]'
              : 'bg-gradient-to-r from-[#F8FAFC]/94 via-[#F8FAFC]/78 to-[#F8FAFC]/20 dark:from-[#0B0F1A]/94 dark:via-[#0D1326]/78 dark:to-[#1E1438]/25'
          }`}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_42%,rgba(124,58,237,0.14),rgba(245,158,11,0.10)_45%,transparent_72%)] dark:bg-[radial-gradient(ellipse_at_78%_42%,rgba(139,92,246,0.26),rgba(245,158,11,0.14)_46%,transparent_72%)]" />
      </div>

      {/* FULL-BLEED LANDING HERO (Default Beranda View, Starts Strictly at Top Edge y=0) */}
      <section className="relative z-10 w-full pt-20 min-h-screen flex items-center overflow-hidden">

        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20 flex flex-col lg:flex-row lg:items-end justify-between gap-12">
          {/* Left Hero Column */}
          <div className="max-w-2xl xl:max-w-3xl space-y-8">
            <div className="space-y-4">
              <div className="mb-2">
                <img
                  src="/ids-symbol-light.png"
                  alt="Simbol IDS"
                  className="h-16 sm:h-20 w-auto object-contain dark:hidden select-none"
                />
                <img
                  src="/ids-symbol-dark.png"
                  alt="Simbol IDS"
                  className="h-16 sm:h-20 w-auto object-contain hidden dark:block select-none"
                />
              </div>
              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight text-[#0F172A] dark:text-white leading-[1.08] text-balance">
                INFORMATICS &amp; DIGITAL SKILLS LAB
              </h1>

              <div className="flex flex-wrap items-center gap-4">
                <p className="text-base sm:text-lg font-medium tracking-wide text-[#9A4206] dark:text-neutral-200">
                  {BRAND_INFO.tagline} · {BRAND_INFO.indonesianName}
                </p>
                <span
                  aria-hidden="true"
                  className="h-[2px] w-20 sm:w-36 bg-gradient-to-r from-[#C81E1E] dark:from-[#F59E0B] via-amber-400/70 to-transparent shrink-0"
                />
              </div>
            </div>

            {/* 3 Minimalist Circular Feature Badges */}
            <div className="flex flex-wrap items-start gap-7 sm:gap-10 pt-1">
              <div className="flex flex-col items-center text-center gap-2.5">
                <div className="w-14 h-14 rounded-full border-2 border-slate-700/35 dark:border-white/55 bg-white/40 dark:bg-white/[0.04] backdrop-blur-xs flex items-center justify-center text-[#0F172A] dark:text-white">
                  <Calendar className="w-6 h-6 stroke-[1.75]" />
                </div>
                <span className="text-[11px] font-mono font-semibold tracking-wider uppercase text-slate-700 dark:text-neutral-200 whitespace-nowrap">
                  3 Tahun Kurikulum
                </span>
              </div>

              <div className="flex flex-col items-center text-center gap-2.5">
                <div className="w-14 h-14 rounded-full border-2 border-slate-700/35 dark:border-white/55 bg-white/40 dark:bg-white/[0.04] backdrop-blur-xs flex items-center justify-center text-[#0F172A] dark:text-white">
                  <Layers className="w-6 h-6 stroke-[1.75]" />
                </div>
                <span className="text-[11px] font-mono font-semibold tracking-wider uppercase text-slate-700 dark:text-neutral-200 whitespace-nowrap">
                  {TOTAL_LEVEL_COUNT} Level
                </span>
              </div>

              <div className="flex flex-col items-center text-center gap-2.5">
                <div className="w-14 h-14 rounded-full border-2 border-slate-700/35 dark:border-white/55 bg-white/40 dark:bg-white/[0.04] backdrop-blur-xs flex items-center justify-center text-[#0F172A] dark:text-white">
                  <Users className="w-6 h-6 stroke-[1.75]" />
                </div>
                <span className="text-[11px] font-mono font-semibold tracking-wider uppercase text-slate-700 dark:text-neutral-200 whitespace-nowrap">
                  Pendampingan Intensif
                </span>
              </div>
            </div>

            <p className="text-base sm:text-lg text-slate-700 dark:text-neutral-300 leading-relaxed max-w-2xl">
              Pusat pembekalan siswa dengan kompetensi teknologi yang utuh dan aplikatif agar mahir mengoperasikan sistem, produktivitas Office, analisis data, kolaborasi AI, hingga menciptakan karya melalui Vibe Coding.
            </p>

            {/* Unified Sign In CTA Button */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              {!user ? (
                <button
                  type="button"
                  onClick={() => onSignIn('student')}
                  className="h-12 px-8 rounded-full bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#F59E0B] dark:hover:bg-[#D97706] text-white dark:text-[#0B0F1A] text-xs sm:text-sm font-bold tracking-wider uppercase inline-flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap shadow-lg shadow-[#C81E1E]/20 dark:shadow-[#F59E0B]/20"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenLab}
                  className="h-12 px-8 rounded-full bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#F59E0B] dark:hover:bg-[#D97706] text-white dark:text-[#0B0F1A] text-xs sm:text-sm font-bold tracking-wider uppercase inline-flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap shadow-lg shadow-[#C81E1E]/20 dark:shadow-[#F59E0B]/20"
                >
                  <span>Buka {user.role === 'mentor' ? 'Lab Mentor' : 'Lab Siswa'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* MENU CONTENT AREA — HIDDEN BY DEFAULT, OPENS ONLY WHEN TOP-LEFT MENU IS CLICKED */}
      {openSection !== null && (
        <div
          id="active-menu-panel"
          className="relative z-10 scroll-mt-20 w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10"
        >
          {/* Active Panel Header + Back to Beranda */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                {BRAND_INFO.shortName} · Menu Aktif
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white">
                {SECTION_LABELS[openSection]}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onSelectSection(null)}
              className="h-10 px-4 rounded-full border border-slate-300 dark:border-white/15 bg-white dark:bg-[#1E1F20] hover:bg-slate-50 dark:hover:bg-[#28292B] text-xs font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Kembali ke Beranda</span>
            </button>
          </div>

          {/* MENU 1: KURIKULUM (+ Visi & Misi + 5 Pilar Kompetensi) */}
          {openSection === 'kurikulum' && (
            <div className="space-y-12">
              {/* Visi & 3 Misi Resmi IDS Lab */}
              <div className="rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-5">
                <div className="space-y-1.5 pb-5 border-b border-slate-100 dark:border-white/[0.07]">
                  <p className="text-[11px] font-mono font-bold text-[#B45309] dark:text-[#FCD34D] uppercase tracking-wider">
                    Visi IDS Lab
                  </p>
                  <p className="text-base sm:text-lg font-medium text-[#0F172A] dark:text-white leading-relaxed">
                    “{PROGRAM_VISION_MISSION.vision}”
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {PROGRAM_VISION_MISSION.missions.map((mission, idx) => (
                    <div
                      key={mission.title}
                      className="rounded-xl bg-slate-50/80 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.07] p-5 space-y-2"
                    >
                      <p className="text-[11px] font-mono font-bold text-[#C81E1E] dark:text-[#FCD34D]">
                        MISI 0{idx + 1}
                      </p>
                      <h3 className="text-sm sm:text-base font-bold text-[#0F172A] dark:text-white leading-snug">
                        {mission.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-400 leading-relaxed">
                        {mission.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Peta Kurikulum Level 0-10 */}
              <section className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <p className="text-sm text-slate-500 dark:text-neutral-400">
                    Klik salah satu kartu level untuk melihat kompetensi, target checkpoint, serta rincian pertemuan.
                  </p>
                  <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-neutral-500 whitespace-nowrap">
                    {TOTAL_MEETINGS_COUNT} Pertemuan · {TOTAL_LEVEL_COUNT} Level (L0–L{MAX_LEVEL})
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {CURRICULUM_LEVELS.map((lvl) => {
                    const isSelected = lvl.level === selectedLevel;
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setSelectedLevel(lvl.level)}
                        className={`text-left p-5 rounded-2xl border transition-all duration-150 cursor-pointer flex flex-col justify-between min-h-[126px] ${
                          isSelected
                            ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                            : 'bg-white dark:bg-[#1E1F20] text-[#1E293B] dark:text-[#E3E3E3] border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                          <span
                            className={`font-semibold ${
                              isSelected
                                ? 'text-white/90 dark:text-[#131314]/80'
                                : 'text-[#C81E1E] dark:text-[#E5B94C]'
                            }`}
                          >
                            Level {lvl.level}
                          </span>
                          <span
                            className={
                              isSelected
                                ? 'text-white/80 dark:text-[#131314]/75'
                                : 'text-slate-400 dark:text-neutral-500'
                            }
                          >
                            {lvl.semesterTag}
                          </span>
                        </div>

                        <h3 className="mt-3 text-sm font-bold leading-snug">
                          {lvl.title}
                        </h3>
                      </button>
                    );
                  })}
                </div>

                <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-6 space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-slate-500 dark:text-neutral-400">
                        <span className="font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
                          Level {activeLevelInfo.level}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{activeLevelInfo.semesterTag}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeLevelInfo.toolName}</span>
                        <span aria-hidden="true">·</span>
                        <span>Standar Lulus ≥ {PASSING_SCORE_THRESHOLD}%</span>
                      </div>

                      <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1E293B] dark:text-white">
                        {activeLevelInfo.title}
                      </h3>

                      <p className="text-sm text-slate-600 dark:text-neutral-300 leading-relaxed">
                        {activeLevelInfo.summarySkill}
                      </p>
                    </div>

                    <div className="lg:col-span-6 space-y-3 lg:pl-6 lg:border-l border-slate-100 dark:border-white/[0.07]">
                      <p className="text-xs font-semibold text-slate-500 dark:text-neutral-400">
                        Kemampuan Nyata Setelah Lulus Level {activeLevelInfo.level}
                      </p>
                      <ul className="space-y-2.5">
                        {activeLevelInfo.unlockedSkills.map((skill, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-sm text-[#1E293B] dark:text-[#E3E3E3]"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#C48A14] dark:text-[#E5B94C] shrink-0 mt-0.5" />
                            <span>{skill}</span>
                          </li>
                        ))}
                      </ul>

                      {activeLevelInfo.continuationProject && (
                        <div className="pt-3 mt-3 border-t border-slate-100 dark:border-white/[0.07] space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
                              Project Lanjutan Level {activeLevelInfo.level}
                            </span>
                            <span className="font-mono text-[11px] text-slate-400 dark:text-neutral-500">
                              {activeLevelInfo.continuationProject.estimatedMeetings}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-[#1E293B] dark:text-white">
                            {activeLevelInfo.continuationProject.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-neutral-400 leading-relaxed">
                            {activeLevelInfo.continuationProject.brief}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Pilar Kompetensi Lulusan 3 Tahun */}
              <section className="space-y-6">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1E293B] dark:text-white">
                    Pilar Kompetensi &amp; Profil Lulusan 3 Tahun
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-500 dark:text-neutral-400">
                    Lima kompetensi inti yang dikuasai peserta setelah menuntaskan Level 0 sampai Level 10 ({TOTAL_MEETINGS_COUNT} pertemuan).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {GRADUATE_OUTCOMES.map((item) => (
                    <article
                      key={item.id}
                      className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 space-y-3"
                    >
                      <span className="text-xs font-mono font-semibold tabular-nums text-[#B45309] dark:text-[#E5B94C]">
                        {item.number}
                      </span>
                      <h4 className="text-base font-bold tracking-tight text-[#1E293B] dark:text-white leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-neutral-400 leading-relaxed">
                        {item.description}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* MENU 2: SISWA */}
          {openSection === 'daftar-siswa' && (
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <p className="text-sm text-slate-500 dark:text-neutral-400 tabular-nums">
                  Total terdaftar:{' '}
                  <strong className="font-semibold text-[#1E293B] dark:text-white">
                    {uniqueStudents.length} siswa
                  </strong>{' '}
                  · Klik kartu siswa untuk menampilkan rapor progress level
                </p>

                <div className="relative w-full sm:w-72 shrink-0">
                  <Search className="w-4 h-4 text-slate-400 dark:text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={studentQuery}
                    onChange={(e) => setStudentQuery(e.target.value)}
                    placeholder="Cari nama, asal sekolah, atau ID lab..."
                    aria-label="Cari nama siswa, asal sekolah, atau ID lab"
                    className="w-full h-10 pl-10 pr-4 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                  />
                </div>
              </div>

              {uniqueStudents.length === 0 ? (
                <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-10 text-center space-y-3">
                  <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-[#131314] text-slate-400 dark:text-neutral-500 flex items-center justify-center mx-auto">
                    <Users className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
                    Belum ada siswa aktif terdaftar
                  </p>
                  <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-md mx-auto">
                    Data siswa dan laporan progress level akan tampil otomatis di sini setelah siswa melakukan Sign In Siswa dan melengkapi profil, atau ditambahkan oleh Mentor.
                  </p>
                </div>
              ) : filteredStudents.length === 0 ? (
                <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-8 text-center space-y-2.5">
                  <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
                    Siswa tidak ditemukan
                  </p>
                  <p className="text-xs text-slate-500 dark:text-neutral-400">
                    Coba kata kunci nama atau asal sekolah yang lain.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStudentQuery('')}
                    className="h-9 px-4 rounded-xl bg-slate-900 dark:bg-white/10 text-white text-xs font-semibold cursor-pointer"
                  >
                    Reset Pencarian
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {filteredStudents.map((stu) => {
                    const isSelected = stu.id === activeTrackedId;
                    return (
                      <button
                        key={stu.id}
                        type="button"
                        onClick={() => {
                          onSelectTrackedStudent(stu.id);
                          onSelectSection('detail-progress-level');
                        }}
                        className={`bg-white dark:bg-[#1E1F20] rounded-2xl border p-5 flex flex-col items-center text-center gap-3.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#C81E1E] dark:border-[#E5B94C] ring-2 ring-[#C81E1E]/15 dark:ring-[#E5B94C]/20'
                            : 'border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
                        }`}
                      >
                        {stu.photoDataUrl ? (
                          <img
                            src={stu.photoDataUrl}
                            alt={`Avatar ${stu.name}`}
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
                          <p className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08] font-mono text-[11px] font-semibold text-[#C81E1E] dark:text-[#E5B94C] tabular-nums">
                            {stu.studentCode || '-'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* MENU 3: FASILITAS */}
          {openSection === 'fasilitas' && (
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <p className="text-sm text-slate-500 dark:text-neutral-400">
                  Lingkungan praktik terarah yang disiapkan agar setiap anak fokus belajar dan berkarya.
                </p>
                <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-neutral-500 whitespace-nowrap">
                  Kapasitas {MAX_LAB_PC} Unit PC / Batch
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {LAB_FACILITIES.map((item, idx) => (
                  <article
                    key={item.id}
                    className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#C81E1E]/[0.08] dark:bg-[#E5B94C]/[0.15] text-xs font-mono font-bold text-[#B91C1C] dark:text-[#E5B94C]">
                        0{idx + 1}
                      </span>
                      <Camera className="w-4 h-4 text-slate-400 dark:text-neutral-500" />
                    </div>
                    <h3 className="text-sm font-bold text-[#1E293B] dark:text-white leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-neutral-400 leading-relaxed">
                      {item.description}
                    </p>
                  </article>
                ))}
              </div>

              {/* GALERI SLIDE FOTO FASILITAS + KETERANGAN */}
              <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] overflow-hidden shadow-xs">
                <div className="px-5 py-3.5 border-b border-slate-100 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Camera className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1E293B] dark:text-white">
                      Galeri Slide Foto Fasilitas
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-neutral-400">
                      {facilitySlideIdx + 1} / {FACILITY_PHOTO_SLIDES.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setFacilityAutoPlay((prev) => !prev)}
                      className="h-7 px-2.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131314] text-[11px] font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1 hover:border-slate-300 dark:hover:border-white/25 cursor-pointer"
                    >
                      {facilityAutoPlay ? (
                        <>
                          <Pause className="w-3 h-3" />
                          <span>Jeda Slide</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3" />
                          <span>Putar Slide</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Viewport Foto */}
                <div className="relative bg-slate-950 aspect-[16/8] sm:aspect-[21/10] w-full overflow-hidden">
                  <img
                    key={activeFacilitySlide.id}
                    src={activeFacilitySlide.imageUrl}
                    alt={activeFacilitySlide.title}
                    className="w-full h-full object-cover transition-opacity duration-500"
                  />

                  <button
                    type="button"
                    aria-label="Foto fasilitas sebelumnya"
                    onClick={() =>
                      setFacilitySlideIdx(
                        (prev) =>
                          (prev - 1 + FACILITY_PHOTO_SLIDES.length) %
                          FACILITY_PHOTO_SLIDES.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/15 flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    aria-label="Foto fasilitas berikutnya"
                    onClick={() =>
                      setFacilitySlideIdx(
                        (prev) => (prev + 1) % FACILITY_PHOTO_SLIDES.length
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/15 flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                {/* Keterangan di bawah foto + Indikator Slide */}
                <div className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <span className="inline-flex px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#C81E1E]/[0.08] dark:bg-[#E5B94C]/[0.15] text-[#B91C1C] dark:text-[#E5B94C]">
                        {activeFacilitySlide.tag}
                      </span>
                      <h3 className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug">
                        {activeFacilitySlide.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-300 leading-relaxed max-w-3xl">
                        {activeFacilitySlide.caption}
                      </p>
                    </div>

                    <div
                      className="flex items-center gap-1.5 shrink-0 pt-1"
                      role="tablist"
                      aria-label="Pilih slide foto fasilitas"
                    >
                      {FACILITY_PHOTO_SLIDES.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          role="tab"
                          aria-selected={idx === facilitySlideIdx}
                          aria-label={`Tampilkan foto ${idx + 1}: ${s.title}`}
                          onClick={() => setFacilitySlideIdx(idx)}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === facilitySlideIdx
                              ? 'w-7 bg-[#C81E1E] dark:bg-[#E5B94C]'
                              : 'w-2 bg-slate-300 dark:bg-white/20 hover:bg-slate-400 dark:hover:bg-white/40'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Strip Thumbnail */}
                  <div className="grid grid-cols-5 gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                    {FACILITY_PHOTO_SLIDES.map((s, idx) => {
                      const active = idx === facilitySlideIdx;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setFacilitySlideIdx(idx)}
                          className={`group relative aspect-[16/9] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                            active
                              ? 'border-[#C81E1E] dark:border-[#E5B94C] ring-2 ring-[#C81E1E]/25 dark:ring-[#E5B94C]/30'
                              : 'border-transparent opacity-65 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={s.imageUrl}
                            alt={s.title}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* MENU 4: MENTOR & KONTAK */}
          {openSection === 'mentor' && (
            <div className="space-y-10">
              <section className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <p className="text-sm text-slate-500 dark:text-neutral-400">
                    Profil Founder &amp; Lead Mentor pembimbing langsung di ruang lab selama sesi praktik mingguan.
                  </p>
                  <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-neutral-500 whitespace-nowrap">
                    Pendampingan Langsung di Kelas
                  </span>
                </div>

                <div className="space-y-6">
                  {MENTOR_PROFILES.map((mentor) => (
                    <article
                      key={mentor.id}
                      className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-7"
                    >
                      {/* Header Foto & Identitas Utama */}
                      <div className="flex flex-col md:flex-row md:items-center gap-6 pb-6 border-b border-slate-100 dark:border-white/[0.07]">
                        <div className="w-36 sm:w-44 aspect-[3/4] rounded-2xl overflow-hidden border-2 border-[#C48A14]/45 dark:border-[#E5B94C]/50 bg-slate-100 dark:bg-[#131314] shadow-sm shrink-0 mx-auto md:mx-0">
                          {mentor.photoUrl ? (
                            <img
                              src={mentor.photoUrl}
                              alt={`Foto ${mentor.name}`}
                              className="w-full h-full object-cover object-top"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-bold text-2xl text-[#C81E1E] dark:text-[#E5B94C]">
                              {getInitials(mentor.name)}
                            </div>
                          )}
                        </div>

                        <div className="flex-1 space-y-3 text-center md:text-left">
                          <div className="space-y-1.5">
                            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold border bg-[#C81E1E]/[0.08] dark:bg-[#E5B94C]/[0.14] text-[#B91C1C] dark:text-[#E5B94C] border-[#C81E1E]/20 dark:border-[#E5B94C]/30">
                              {mentor.role}
                            </span>
                            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white">
                              {mentor.name}
                            </h3>
                          </div>

                          <p className="text-sm text-slate-600 dark:text-neutral-300 leading-relaxed max-w-2xl">
                            {mentor.summary}
                          </p>

                          {mentor.parents && (
                            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50/75 dark:bg-amber-950/25 border border-amber-200/80 dark:border-[#E5B94C]/25 text-xs">
                              <Heart className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C] shrink-0" />
                              <span className="text-slate-500 dark:text-neutral-400">
                                Orang Tua Terkasih:
                              </span>
                              <strong className="text-[#1E293B] dark:text-white">
                                {mentor.parents}
                              </strong>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Grid Riwayat Pendidikan & Riwayat Pekerjaan */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="p-5 rounded-2xl bg-slate-50/80 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] space-y-3">
                          <div className="flex items-center gap-2">
                            <GraduationCap className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1E293B] dark:text-white">
                              Riwayat Pendidikan
                            </h4>
                          </div>
                          <ol className="space-y-2">
                            {mentor.educationHistory.map((edu, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-neutral-300 leading-relaxed"
                              >
                                <span className="mt-0.5 w-5 h-5 rounded-md bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-[10px] font-mono font-bold text-[#B91C1C] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                                  {idx + 1}
                                </span>
                                <span>{edu}</span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        <div className="p-5 rounded-2xl bg-slate-50/80 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] space-y-3">
                          <div className="flex items-center gap-2">
                            <Briefcase className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1E293B] dark:text-white">
                              Riwayat Pekerjaan
                            </h4>
                          </div>
                          <ol className="space-y-2">
                            {mentor.workHistory.map((work, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-neutral-300 leading-relaxed"
                              >
                                <span className="mt-0.5 w-5 h-5 rounded-md bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-[10px] font-mono font-bold text-[#0D274A] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                                  {idx + 1}
                                </span>
                                <span>{work}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      </div>

                      {/* Spesifikasi Keahlian */}
                      <div className="space-y-3 pt-1">
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#1E293B] dark:text-white">
                            Spesifikasi
                          </h4>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {mentor.specializations.map((spec) => (
                            <span
                              key={spec}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 text-xs font-semibold text-[#1E293B] dark:text-neutral-200"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C] shrink-0" />
                              <span>{spec}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <section className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-7 sm:p-9">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2.5">
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1E293B] dark:text-white">
                      Informasi Pendaftaran &amp; Tanya Jawab
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-neutral-400">
                      Hubungi narahubung resmi {BRAND_INFO.fullName} ({BRAND_INFO.shortName}) untuk jadwal batch dan pendaftaran siswa baru.
                    </p>

                    <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                      <span className="inline-flex items-center gap-2 font-semibold text-[#1E293B] dark:text-white">
                        <User className="w-4 h-4 text-[#C48A14] dark:text-[#E5B94C]" />
                        <span>{ACADEMY_CONTACT.name}</span>
                      </span>
                      <span className="inline-flex items-center gap-2 font-mono font-medium tabular-nums text-slate-600 dark:text-neutral-300">
                        <Phone className="w-4 h-4 text-slate-400 dark:text-neutral-500" />
                        <span>{ACADEMY_CONTACT.phoneDisplay}</span>
                      </span>
                    </div>
                  </div>

                  <a
                    href={ACADEMY_CONTACT.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-12 px-6 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Tanya via WhatsApp</span>
                  </a>
                </div>
              </section>
            </div>
          )}

          {/* MENU 5: PROGRESS */}
          {openSection === 'detail-progress-level' && (
            <section>
              <ParentsPortalView
                embedded
                students={uniqueStudents}
                trackedStudentId={trackedStudentId}
                onSelectTrackedStudent={onSelectTrackedStudent}
              />
            </section>
          )}
        </div>
      )}
    </div>
  );
};
