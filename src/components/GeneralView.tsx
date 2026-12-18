import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  GraduationCap,
  Heart,
  IdCard,
  Lock,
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
  getRegistrationQuotaStats,
} from '../data/mockData';
import {
  AuthUser,
  CurriculumLevel,
  LabMenu,
  PublicSectionKey,
  StudentRecord,
  UserRole,
} from '../types/lms';
import { ParentsPortalView } from './ParentsPortalView';
import { KtsCardPreview } from './KtsCardPreview';
import { downloadKtsPng } from '../utils/ktsGenerator';
import {
  downloadCertificatePng,
  renderCertificateDataUrl,
} from '../utils/certificateGenerator';
import { downloadHeroSlideScreenshotPng } from '../utils/slideScreenshot';

interface GeneralViewProps {
  students: StudentRecord[];
  applicantsCount?: number;
  trackedStudentId: string | null;
  user: AuthUser | null;
  openSection: PublicSectionKey | null;
  homeClickNonce?: number;
  onSelectSection: (section: PublicSectionKey | null) => void;
  onSelectTrackedStudent: (studentId: string) => void;
  onSignIn: (
    role: UserRole,
    portalMode?: 'active-student' | 'applicant' | 'mentor',
    preselectedStudent?: StudentRecord | null,
    targetLabMenuAfterLogin?: LabMenu
  ) => void;
  onOpenLab: (targetMenu?: LabMenu) => void;
}

const SECTION_LABELS: Record<PublicSectionKey, string> = {
  'visi-misi': 'Visi & Misi Resmi IDS Lab',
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
  applicantsCount = 0,
  trackedStudentId,
  user,
  openSection,
  homeClickNonce = 0,
  onSelectSection,
  onSelectTrackedStudent,
  onSignIn,
  onOpenLab,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<number>(0);
  const [studentQuery, setStudentQuery] = useState('');
  const [selectedPortfolioStudentId, setSelectedPortfolioStudentId] = useState<
    string | null
  >(null);
  const [certPreviewLevel, setCertPreviewLevel] =
    useState<CurriculumLevel | null>(null);
  const [certPreviewUrl, setCertPreviewUrl] = useState<string | null>(null);
  const [isGeneratingCertPreview, setIsGeneratingCertPreview] = useState(false);
  const [downloadingCertLevel, setDownloadingCertLevel] = useState<
    number | null
  >(null);
  const [downloadingKts, setDownloadingKts] = useState(false);
  const [parentStartMode, setParentStartMode] = useState<'list' | 'report'>('list');
  const [parentNavSeq, setParentNavSeq] = useState<number>(0);
  const [facilitySlideIdx, setFacilitySlideIdx] = useState<number>(0);
  const [facilityAutoPlay, setFacilityAutoPlay] = useState<boolean>(true);
  const [heroSlideIdx, setHeroSlideIdx] = useState<number>(0);
  const [isHeroHovered, setIsHeroHovered] = useState<boolean>(false);
  const [isHeroPaused, setIsHeroPaused] = useState<boolean>(false);
  const [isCapturingScreenshot, setIsCapturingScreenshot] = useState<boolean>(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    if (homeClickNonce > 0) {
      setHeroSlideIdx(0);
    }
  }, [homeClickNonce]);

  useEffect(() => {
    if (openSection !== 'detail-progress-level') {
      setParentStartMode('list');
    }
    if (openSection !== 'daftar-siswa') {
      setSelectedPortfolioStudentId(null);
      setCertPreviewLevel(null);
      setCertPreviewUrl(null);
    }
  }, [openSection]);

  useEffect(() => {
    if (openSection !== 'fasilitas' || !facilityAutoPlay) return;
    const timer = window.setInterval(() => {
      setFacilitySlideIdx(
        (prev) => (prev + 1) % FACILITY_PHOTO_SLIDES.length
      );
    }, 5000);
    return () => window.clearInterval(timer);
  }, [openSection, facilityAutoPlay]);

  useEffect(() => {
    if (openSection !== null || isHeroHovered || isHeroPaused) return;
    const timer = window.setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % 9);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [openSection, isHeroHovered, isHeroPaused]);

  useEffect(() => {
    if (openSection !== null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        setHeroSlideIdx((prev) => (prev - 1 + 9) % 9);
      } else if (e.key === 'ArrowRight') {
        setHeroSlideIdx((prev) => (prev + 1) % 9);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openSection]);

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

  const quotaStats = useMemo(
    () => getRegistrationQuotaStats(applicantsCount, students.length),
    [applicantsCount, students.length]
  );

  const heroSlides = useMemo(
    () => [
      {
        id: 'main-page',
        menuLabel: 'Main Page',
        kicker: 'VISI & MISI · INFORMATICS & DIGITAL SKILLS LAB',
        displayWord: 'MAIN PAGE',
        kpiValue: 'IDS WORLD',
        kpiMeta: `${TOTAL_LEVEL_COUNT} Level · ${TOTAL_MEETINGS_COUNT} Pertemuan`,
        description:
          'Pusat pembekalan informatika, Office, olah data, kolaborasi AI, hingga Vibe Coding dalam satu ekosistem lab terpadu.',
        ctaLabel: 'BUKA VISI & MISI',
        imageUrl: '/hero-slides/slide-main.webp?v=opsia2',
        visualKind: 'cutout' as const,
        bgGradient:
          'radial-gradient(circle at 55% 44%, #4D173A 0%, #240B23 52%, #0C0610 100%)',
        glowColor: 'rgba(245, 158, 11, 0.24)',
        onPrimaryAction: () => onSelectSection('visi-misi'),
      },
      {
        id: 'curriculum',
        menuLabel: 'Curriculum',
        kicker: 'PETA KURIKULUM 3 TAHUN',
        displayWord: 'CURRICULUM',
        kpiValue: `LEVEL 0–${MAX_LEVEL}`,
        kpiMeta: 'Terstruktur · L0-P1 s.d. L10-P144',
        description:
          'Alur belajar bertahap dari fondasi komputer, Google Workspace, analisis data bisnis, hingga aplikasi Vibe Coding.',
        ctaLabel: 'BUKA KURIKULUM',
        imageUrl: '/hero-slides/slide-curriculum.webp?v=opsia2',
        visualKind: 'cutout' as const,
        bgGradient:
          'radial-gradient(circle at 52% 45%, #34216B 0%, #171038 54%, #080614 100%)',
        glowColor: 'rgba(139, 92, 246, 0.28)',
        onPrimaryAction: () => onSelectSection('kurikulum'),
      },
      {
        id: 'students',
        menuLabel: 'Students',
        kicker: 'DIREKTORI PESERTA AKTIF',
        displayWord: 'STUDENTS',
        kpiValue: `${uniqueStudents.length} SISWA`,
        kpiMeta: 'Terdaftar Resmi · ID & Batch Lab',
        description:
          'Daftar peserta aktif Informatics & Digital Skills Lab. Klik nama siswa untuk melihat Kartu ID dan sertifikat yang telah diraih.',
        ctaLabel: 'LIHAT DATA SISWA',
        imageUrl: '/hero-slides/slide-students.webp?v=opsia2',
        visualKind: 'cutout' as const,
        bgGradient:
          'radial-gradient(circle at 54% 44%, #153966 0%, #0A1D38 54%, #050B16 100%)',
        glowColor: 'rgba(56, 189, 248, 0.24)',
        onPrimaryAction: () => onSelectSection('daftar-siswa'),
      },
      {
        id: 'facilities',
        menuLabel: 'Facilities',
        kicker: 'RUANG PRAKTIK & KEAMANAN CCTV',
        displayWord: 'FACILITIES',
        kpiValue: `${MAX_LAB_PC} UNIT PC`,
        kpiMeta: 'Ergonomis · Audio-Visual · CCTV Aktif',
        description:
          'Lingkungan belajar nyaman dengan deretan workstation seragam, area parkir luas, dan pantauan CCTV aktif.',
        ctaLabel: 'LIHAT FASILITAS',
        imageUrl: '/hero-slides/slide-facilities.webp?v=opsia2',
        visualKind: 'cutout-wide' as const,
        bgGradient:
          'radial-gradient(circle at 54% 45%, #462E17 0%, #21150B 55%, #0A0704 100%)',
        glowColor: 'rgba(229, 185, 76, 0.26)',
        onPrimaryAction: () => onSelectSection('fasilitas'),
      },
      {
        id: 'parent',
        menuLabel: 'Parent',
        kicker: 'PORTAL ORANG TUA · LIVE PROGRESS',
        displayWord: 'PARENT',
        kpiValue: 'REAL-TIME',
        kpiMeta: 'Pantau Skor, Absensi & Level Anak',
        description:
          'Orang tua dapat memantau perkembangan belajar, skor mingguan, serta catatan evaluasi mentor secara langsung.',
        ctaLabel: 'LIHAT PROGRESS ANAK',
        imageUrl: '/hero-slides/slide-parent.webp?v=opsia2',
        visualKind: 'cutout' as const,
        bgGradient:
          'radial-gradient(circle at 54% 45%, #114335 0%, #09241D 55%, #040E0B 100%)',
        glowColor: 'rgba(52, 211, 153, 0.24)',
        onPrimaryAction: () => {
          setParentStartMode('list');
          setParentNavSeq((n) => n + 1);
          onSelectSection('detail-progress-level');
        },
      },
      {
        id: 'register',
        menuLabel: 'Register',
        kicker: 'PENDAFTARAN PESERTA BARU',
        displayWord: 'REGISTER',
        kpiValue: quotaStats.isFull
          ? 'ANTRIAN'
          : `SISA ${quotaStats.remaining} / ${quotaStats.max}`,
        kpiMeta: quotaStats.isFull
          ? `Kuota ${quotaStats.max}/${quotaStats.max} Penuh · Masuk Daftar Antrian`
          : `Kuota Siswa · ${quotaStats.used} Terdaftar (${quotaStats.remaining} Tersisa)`,
        description:
          'Daftar menjadi siswa baru IDS Lab, unggah pasfoto resmi, dan dapatkan Kartu Tanda Siswa serta Nomor ID Lab.',
        ctaLabel: 'DAFTAR SEKARANG',
        imageUrl: '/hero-slides/slide-register.webp?v=opsia2',
        visualKind: 'cutout' as const,
        bgGradient:
          'radial-gradient(circle at 54% 45%, #591420 0%, #2C0911 55%, #0F0407 100%)',
        glowColor: 'rgba(220, 38, 38, 0.28)',
        onPrimaryAction: () => onSignIn('student', 'applicant'),
      },
      {
        id: 'lab',
        menuLabel: 'Lab',
        kicker: 'PINTU MASUK DASHBOARD SISWA',
        displayWord: 'LAB ACCESS',
        kpiValue: 'DASHBOARD',
        kpiMeta: 'Ketik 10 Jari · Tugas · Digital Library',
        description:
          'Pintu masuk siswa terdaftar untuk latihan mengetik 10 jari, mengerjakan tugas level, chat room, dan unduh sertifikat.',
        ctaLabel: 'MASUK LAB SISWA',
        imageUrl: '/hero-slides/slide-lab.webp?v=opsia2',
        visualKind: 'cutout' as const,
        bgGradient:
          'radial-gradient(circle at 54% 45%, #1A3247 0%, #0E1C29 55%, #060B11 100%)',
        glowColor: 'rgba(229, 185, 76, 0.22)',
        onPrimaryAction: () =>
          user && user.role === 'student'
            ? onOpenLab('practice')
            : onSignIn('student', 'active-student'),
      },
      {
        id: 'games',
        menuLabel: 'Game Lab',
        kicker: 'ASAH LOGIKA · 100 LEVEL BERJENJANG',
        displayWord: 'GAME LAB',
        kpiValue: '100 LEVEL',
        kpiMeta: 'Analisis Data · Algoritma · Berpikir Kritis',
        description:
          'Permainan logika 100 level bertingkat untuk siswa aktif guna mengasah analisis data, deduksi, dan keingintahuan teknologi.',
        ctaLabel: 'MAINKAN GAME LAB',
        imageUrl: '/hero-slides/slide-game.webp?v=game1',
        visualKind: 'cutout' as const,
        bgGradient:
          'radial-gradient(circle at 54% 45%, #3B122C 0%, #1C0818 55%, #090308 100%)',
        glowColor: 'rgba(239, 68, 68, 0.28)',
        onPrimaryAction: () =>
          user
            ? onOpenLab('games')
            : onSignIn('student', 'active-student', null, 'games'),
      },
      {
        id: 'owner-mentor',
        menuLabel: 'Owner & Mentor',
        kicker: 'PROFIL MENTOR & PINTU MASUK OWNER',
        displayWord: 'MENTOR',
        kpiValue: 'MUSLIH SOLIHIN, SE',
        kpiMeta: 'Founder & Lead Mentor IDS Lab',
        description:
          'Lihat profil lengkap Founder & Lead Mentor IDS Lab atau masuk ke panel Owner & Mentor untuk manajemen lab.',
        ctaLabel: 'PROFIL & LOGIN MENTOR',
        imageUrl: '/hero-slides/slide-mentor.webp?v=opsia2',
        visualKind: 'cutout-portrait' as const,
        bgGradient:
          'radial-gradient(circle at 54% 45%, #422B12 0%, #211509 55%, #0B0704 100%)',
        glowColor: 'rgba(245, 158, 11, 0.28)',
        onPrimaryAction: () => onSelectSection('mentor'),
      },
    ],
    [uniqueStudents, quotaStats, user, onOpenLab, onSignIn, onSelectSection]
  );

  const activeHeroSlide = heroSlides[heroSlideIdx] ?? heroSlides[0];

  const handleHeroPrev = () => {
    setHeroSlideIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const handleHeroNext = () => {
    setHeroSlideIdx((prev) => (prev + 1) % heroSlides.length);
  };

  return (
    <div id="top" className="relative w-full min-h-screen bg-[#F8FAFC] dark:bg-[#131314]">
      {/* ULTRA-CLEAN FULL-SCREEN EDITORIAL HERO SLIDER (FLOAT LAYOUT) */}
      <section
        aria-label="Slide Menu Utama IDS World"
        onMouseEnter={() => setIsHeroHovered(true)}
        onMouseLeave={() => setIsHeroHovered(false)}
        onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
        onTouchEnd={(e) => {
          if (touchStartX === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX;
          const delta = endX - touchStartX;
          if (delta > 50) handleHeroPrev();
          else if (delta < -50) handleHeroNext();
          setTouchStartX(null);
        }}
        style={{ backgroundImage: activeHeroSlide.bgGradient }}
        className="relative z-10 w-full min-h-[100svh] pt-20 pb-8 flex flex-col justify-center overflow-hidden text-white transition-all duration-700"
      >
        {/* Subtle Corner Dot Matrix Texture & Ambient Glow (Pure CSS, Zero Load) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 w-72 h-72 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)',
            backgroundSize: '12px 12px',
            maskImage: 'radial-gradient(circle at top right, black, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          style={{ background: activeHeroSlide.glowColor }}
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] sm:w-[560px] h-[280px] sm:h-[380px] rounded-full blur-[95px] transition-all duration-700"
        />

        {/* Center Stage: Giant Uppercase Typography Behind + Floating 3D Cutout Front */}
        <div className="relative z-20 flex-1 flex items-center justify-center px-4 sm:px-14">
          {/* Left Circular Arrow */}
          <button
            type="button"
            onClick={handleHeroPrev}
            aria-label="Slide sebelumnya"
            className="flex absolute left-3 sm:left-6 lg:left-10 top-1/2 -translate-y-1/2 z-30 w-11 h-11 sm:w-16 sm:h-16 lg:w-20 lg:h-20 rounded-full border border-white/15 hover:border-white/50 hover:bg-white/10 items-center justify-center text-white/80 hover:text-white transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 stroke-[1.5]" />
          </button>

          {/* Centerpiece Layer */}
          <div className="relative w-full max-w-5xl flex flex-col items-center justify-center py-4 px-10 sm:px-14">
            <p className="mb-3 sm:mb-4 text-[10px] sm:text-[11px] font-mono tracking-[0.22em] sm:tracking-[0.28em] uppercase text-white/55 text-center">
              {activeHeroSlide.kicker}
            </p>

            {/* Giant Backdrop Word */}
            <h1
              aria-label={activeHeroSlide.displayWord}
              className="relative z-10 text-center font-black uppercase text-white/95 tracking-[0.08em] sm:tracking-[0.14em] leading-none text-[10vw] sm:text-[9vw] lg:text-[7.5rem] xl:text-[9rem] whitespace-nowrap drop-shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
            >
              {activeHeroSlide.displayWord}
            </h1>

            {/* Floating Sculptural Object / Cutout */}
            <button
              type="button"
              onClick={activeHeroSlide.onPrimaryAction}
              aria-label={`Buka ${activeHeroSlide.menuLabel}`}
              className={`group relative z-20 flex flex-col items-center cursor-pointer focus:outline-none ${
                activeHeroSlide.visualKind === 'cutout-wide'
                  ? 'mt-3 sm:-mt-4 lg:-mt-8'
                  : 'mt-1 sm:-mt-10 lg:-mt-16'
              }`}
            >
              {activeHeroSlide.visualKind === 'cutout' && (
                <img
                  key={activeHeroSlide.id}
                  src={activeHeroSlide.imageUrl}
                  alt={activeHeroSlide.menuLabel}
                  className={`${
                    isHeroPaused ? 'hero-float-paused' : 'animate-hero-float'
                  } w-52 sm:w-72 md:w-84 lg:w-[360px] xl:w-[400px] max-h-[340px] sm:max-h-[370px] object-contain drop-shadow-[0_34px_44px_rgba(0,0,0,0.78)] transition-transform duration-300 group-hover:scale-105`}
                />
              )}

              {activeHeroSlide.visualKind === 'cutout-wide' && (
                <img
                  key={activeHeroSlide.id}
                  src={activeHeroSlide.imageUrl}
                  alt={activeHeroSlide.menuLabel}
                  className={`${
                    isHeroPaused ? 'hero-float-paused' : 'animate-hero-float'
                  } w-[236px] sm:w-[400px] md:w-[480px] lg:w-[540px] max-h-[260px] sm:max-h-[360px] object-contain drop-shadow-[0_34px_44px_rgba(0,0,0,0.85)] transition-transform duration-300 group-hover:scale-105`}
                />
              )}

              {activeHeroSlide.visualKind === 'cutout-portrait' && (
                <img
                  key={activeHeroSlide.id}
                  src={activeHeroSlide.imageUrl}
                  alt={activeHeroSlide.menuLabel}
                  className={`${
                    isHeroPaused ? 'hero-float-paused' : 'animate-hero-float'
                  } w-48 sm:w-64 md:w-72 lg:w-[310px] max-h-[340px] sm:max-h-[410px] object-contain drop-shadow-[0_34px_44px_rgba(0,0,0,0.85)] transition-transform duration-300 group-hover:scale-105`}
                />
              )}

              {/* Soft Ground Reflection Shadow */}
              <div
                aria-hidden="true"
                className="mt-3 w-44 sm:w-64 h-4 rounded-full bg-black/55 blur-md opacity-80"
              />
            </button>

            {activeHeroSlide.id === 'register' && (
              <button
                type="button"
                onClick={activeHeroSlide.onPrimaryAction}
                className="relative z-30 mt-2.5 sm:mt-4 w-full max-w-[340px] sm:max-w-md rounded-2xl border border-amber-300/45 bg-black/60 hover:bg-black/75 backdrop-blur-md px-3.5 sm:px-5 py-3 text-left shadow-[0_14px_34px_rgba(0,0,0,0.45)] transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-300/60"
              >
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
                    Kuota Siswa
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold tabular-nums whitespace-nowrap ${
                      quotaStats.isFull
                        ? 'bg-amber-400 text-[#131314]'
                        : 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/45'
                    }`}
                  >
                    {quotaStats.isFull
                      ? 'PENUH · ANTRIAN'
                      : `SISA ${quotaStats.remaining} / ${quotaStats.max}`}
                  </span>
                </div>

                <div className="mt-2 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      quotaStats.isFull ? 'bg-amber-400' : 'bg-emerald-400'
                    }`}
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((quotaStats.used / quotaStats.max) * 100)
                      )}%`,
                    }}
                  />
                </div>

                <p className="mt-2 text-xs leading-relaxed text-white/95">
                  {quotaStats.isFull
                    ? `Kuota Terbatas! ${quotaStats.max} kuota ${quotaStats.max} dari terisi · Masuk daftar antrian.`
                    : `Kuota Terbatas! ${quotaStats.used} kuota ${quotaStats.max} dari terisi`}
                </p>
              </button>
            )}
          </div>

          {/* Right Circular Arrow */}
          <button
            type="button"
            onClick={handleHeroNext}
            aria-label="Slide berikutnya"
            className="flex absolute right-3 sm:right-6 lg:right-10 top-1/2 -translate-y-1/2 z-30 w-11 h-11 sm:w-16 sm:h-16 lg:w-20 lg:h-20 rounded-full border border-white/15 hover:border-white/50 hover:bg-white/10 items-center justify-center text-white/80 hover:text-white transition-all cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 stroke-[1.5]" />
          </button>
        </div>

        {/* Bottom Screenshot & Slide Freeze Controls */}
        <div className="no-print relative z-30 flex items-center justify-center gap-2.5 pt-2 px-4">
          <span className="font-mono text-[11px] tracking-widest text-white/55 tabular-nums">
            {String(heroSlideIdx + 1).padStart(2, '0')} / {String(heroSlides.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={() => setIsHeroPaused((prev) => !prev)}
            title={isHeroPaused ? 'Putar ulang animasi & slide' : 'Bekukan slide agar mudah di-screenshot'}
            className="h-8 px-3 rounded-full border border-white/20 bg-black/25 hover:bg-white/15 text-[11px] font-semibold text-white/90 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {isHeroPaused ? (
              <>
                <Play className="w-3 h-3" />
                <span>Putar</span>
              </>
            ) : (
              <>
                <Pause className="w-3 h-3" />
                <span>Jeda</span>
              </>
            )}
          </button>
          <button
            type="button"
            disabled={isCapturingScreenshot}
            onClick={async () => {
              setIsCapturingScreenshot(true);
              try {
                await downloadHeroSlideScreenshotPng({
                  id: activeHeroSlide.id,
                  menuLabel: activeHeroSlide.menuLabel,
                  kicker: activeHeroSlide.kicker,
                  displayWord: activeHeroSlide.displayWord,
                  kpiValue: activeHeroSlide.kpiValue,
                  kpiMeta: activeHeroSlide.kpiMeta,
                  description: activeHeroSlide.description,
                  imageUrl: activeHeroSlide.imageUrl,
                  bgGradient: activeHeroSlide.bgGradient,
                  glowColor: activeHeroSlide.glowColor,
                });
              } finally {
                setIsCapturingScreenshot(false);
              }
            }}
            title="Simpan screenshot slide ini sebagai gambar PNG"
            className="h-8 px-3 rounded-full border border-white/20 bg-white/15 hover:bg-white/25 text-[11px] font-semibold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>{isCapturingScreenshot ? 'Menyimpan...' : 'Screenshot'}</span>
          </button>
        </div>
      </section>

      {/* MENU CONTENT AREA — HIDDEN BY DEFAULT, OPENS ONLY WHEN TOP-LEFT MENU OR SLIDE CTA IS CLICKED */}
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

            <div className="no-print flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="h-10 px-4 rounded-full border border-slate-300 dark:border-white/15 bg-white dark:bg-[#1E1F20] hover:bg-slate-50 dark:hover:bg-[#28292B] text-xs font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                <span>Screenshot / Simpan PDF</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectSection(null)}
                className="h-10 px-4 rounded-full border border-slate-300 dark:border-white/15 bg-white dark:bg-[#1E1F20] hover:bg-slate-50 dark:hover:bg-[#28292B] text-xs font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Kembali ke Beranda</span>
              </button>
            </div>
          </div>

          {/* MENU 0: VISI & MISI (DARI SLIDE MAIN PAGE) */}
          {openSection === 'visi-misi' && (
            <div className="space-y-8">
              <div className="rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-5">
                <div className="space-y-1.5 pb-5 border-b border-slate-100 dark:border-white/[0.07]">
                  <p className="text-[11px] font-mono font-bold text-[#B45309] dark:text-[#FCD34D] uppercase tracking-wider">
                    Visi IDS Lab
                  </p>
                  <p className="text-base sm:text-xl font-medium text-[#0F172A] dark:text-white leading-relaxed">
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

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-6">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-[#1E293B] dark:text-white">
                    {BRAND_INFO.fullName} ({BRAND_INFO.shortName})
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400">
                    {BRAND_INFO.tagline} · {BRAND_INFO.indonesianName} · {TOTAL_LEVEL_COUNT} Level ({TOTAL_MEETINGS_COUNT} Pertemuan)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectSection('kurikulum')}
                  className="h-10 px-5 rounded-full bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Lihat Peta Kurikulum</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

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
          {openSection === 'daftar-siswa' && (() => {
            const selectedPortfolioStudent = selectedPortfolioStudentId
              ? uniqueStudents.find((s) => s.id === selectedPortfolioStudentId) ?? null
              : null;

            if (selectedPortfolioStudent) {
              const earnedCertificates = CURRICULUM_LEVELS.filter(
                (lvl) =>
                  Boolean(selectedPortfolioStudent.graduated) ||
                  lvl.level < selectedPortfolioStudent.level
              ).map((lvl) => {
                const rawScore =
                  typeof selectedPortfolioStudent.levelScores[lvl.level] === 'number'
                    ? selectedPortfolioStudent.levelScores[lvl.level]
                    : selectedPortfolioStudent.graduated
                      ? selectedPortfolioStudent.level === lvl.level
                        ? selectedPortfolioStudent.score || 95
                        : 92
                      : 90;
                return {
                  levelMeta: lvl,
                  score: Math.max(PASSING_SCORE_THRESHOLD, rawScore),
                };
              });

              const ktsData = {
                studentCode: selectedPortfolioStudent.studentCode,
                name: selectedPortfolioStudent.name,
                email: selectedPortfolioStudent.email,
                schoolOrigin: selectedPortfolioStudent.schoolOrigin,
                gradeClass: selectedPortfolioStudent.gradeClass,
                batchLabel: `BATCH ${selectedPortfolioStudent.batch}`,
                pcLabel: `PC-${String(selectedPortfolioStudent.pcNumber).padStart(2, '0')}`,
                photoDataUrl: selectedPortfolioStudent.photoDataUrl,
                joinedAtIso: selectedPortfolioStudent.createdAt,
              };

              return (
                <section className="space-y-6">
                  {/* Header Aksi: Kembali + Masuk Lab Latihan */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedPortfolioStudentId(null)}
                      className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-xs font-semibold text-[#1E293B] dark:text-neutral-200 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Kembali ke Daftar Siswa</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectTrackedStudent(selectedPortfolioStudent.id);
                        if (
                          user &&
                          user.role === 'student' &&
                          user.studentRecordId === selectedPortfolioStudent.id
                        ) {
                          onOpenLab();
                        } else {
                          onSignIn(
                            'student',
                            'active-student',
                            selectedPortfolioStudent
                          );
                        }
                      }}
                      className="h-10 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>Masuk Lab Latihan (Login)</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Profil Singkat Siswa */}
                  <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      {selectedPortfolioStudent.photoDataUrl ? (
                        <img
                          src={selectedPortfolioStudent.photoDataUrl}
                          alt={`Foto ${selectedPortfolioStudent.name}`}
                          className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-white/15 shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 border border-[#C81E1E]/25 dark:border-[#E5B94C]/30 flex items-center justify-center font-bold text-base text-[#B91C1C] dark:text-[#E5B94C] shrink-0">
                          {getInitials(selectedPortfolioStudent.name)}
                        </div>
                      )}
                      <div className="min-w-0 space-y-1">
                        <h2 className="text-lg sm:text-xl font-bold text-[#1E293B] dark:text-white truncate">
                          {selectedPortfolioStudent.name}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-neutral-400 truncate">
                          {selectedPortfolioStudent.schoolOrigin || '-'} · Kelas{' '}
                          {selectedPortfolioStudent.gradeClass || '-'}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          <span className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 font-mono text-[11px] font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
                            {selectedPortfolioStudent.studentCode}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold tabular-nums">
                            Batch {selectedPortfolioStudent.batch} ·{' '}
                            {selectedPortfolioStudent.graduated
                              ? 'Lulus Level 0–10'
                              : `Progres Level ${selectedPortfolioStudent.level}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-[#E5B94C]/30 text-[#92400E] dark:text-[#E5B94C] shrink-0 self-start sm:self-center">
                      <Award className="w-4 h-4" />
                      <span>{earnedCertificates.length} Sertifikat Diraih</span>
                    </div>
                  </div>

                  {/* Dua Kolom: ID (KTS) & Sertifikat yang Diraih */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Kolom Kiri: ID Siswa (KTS) */}
                    <div className="lg:col-span-5 bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 space-y-4 flex flex-col items-center">
                      <div className="w-full flex items-center justify-between">
                        <h3 className="text-sm font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-2">
                          <IdCard className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                          <span>Kartu ID Siswa</span>
                        </h3>
                        <span className="font-mono text-[11px] font-semibold text-slate-400 dark:text-neutral-500">
                          {selectedPortfolioStudent.studentCode}
                        </span>
                      </div>

                      <KtsCardPreview compact student={ktsData} />

                      <button
                        type="button"
                        disabled={downloadingKts}
                        onClick={async () => {
                          setDownloadingKts(true);
                          try {
                            await downloadKtsPng(ktsData);
                          } finally {
                            setDownloadingKts(false);
                          }
                        }}
                        className="w-full h-10 px-4 rounded-xl bg-[#0D274A] hover:bg-[#12335E] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>
                          {downloadingKts ? 'Menyiapkan ID...' : 'Download ID (PNG)'}
                        </span>
                      </button>
                    </div>

                    {/* Kolom Kanan: Sertifikat yang Diraih */}
                    <div className="lg:col-span-7 bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-2">
                          <Award className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                          <span>Sertifikat yang Diraih</span>
                        </h3>
                        <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-neutral-500">
                          {earnedCertificates.length} / {TOTAL_LEVEL_COUNT} Level
                        </span>
                      </div>

                      {earnedCertificates.length === 0 ? (
                        <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-dashed border-slate-200 dark:border-white/10 p-6 text-center space-y-2.5">
                          <div className="w-10 h-10 rounded-full bg-amber-100/80 dark:bg-amber-950/40 text-[#B45309] dark:text-[#E5B94C] flex items-center justify-center mx-auto">
                            <Lock className="w-4 h-4" />
                          </div>
                          <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
                            Belum Ada Sertifikat yang Diraih
                          </p>
                          <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-md mx-auto leading-relaxed">
                            Saat ini siswa sedang berprogres pada{' '}
                            <strong className="text-[#1E293B] dark:text-neutral-200">
                              Level {selectedPortfolioStudent.level} (
                              {CURRICULUM_LEVELS[selectedPortfolioStudent.level]?.title ??
                                'Fondasi'}
                              )
                            </strong>
                            . Sertifikat resmi akan otomatis tampil di sini setelah menuntaskan Level {selectedPortfolioStudent.level} dan terverifikasi mentor.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {earnedCertificates.map(({ levelMeta, score }) => (
                            <article
                              key={levelMeta.id}
                              className="rounded-xl border border-[#C69C43]/45 dark:border-[#E5B94C]/35 bg-amber-50/35 dark:bg-[#131314] p-4 space-y-3"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="space-y-0.5 min-w-0">
                                  <p className="text-[11px] font-mono text-slate-500 dark:text-neutral-400">
                                    Level {levelMeta.level} · {levelMeta.semesterTag}
                                  </p>
                                  <h4 className="text-sm font-bold text-[#1E293B] dark:text-white">
                                    {levelMeta.title}
                                  </h4>
                                </div>
                                <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/30 whitespace-nowrap shrink-0">
                                  Lulus · {score}%
                                </span>
                              </div>

                              <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                                {levelMeta.summarySkill}
                              </p>

                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    setCertPreviewLevel(levelMeta);
                                    setCertPreviewUrl(null);
                                    setIsGeneratingCertPreview(true);
                                    try {
                                      const url = await renderCertificateDataUrl({
                                        student: selectedPortfolioStudent,
                                        levelMeta,
                                        score,
                                        issuedDateIso:
                                          selectedPortfolioStudent.lastVerifiedAt,
                                      });
                                      setCertPreviewUrl(url);
                                    } finally {
                                      setIsGeneratingCertPreview(false);
                                    }
                                  }}
                                  className="h-9 px-3.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-[#1E293B] dark:text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Pratinjau</span>
                                </button>

                                <button
                                  type="button"
                                  disabled={downloadingCertLevel === levelMeta.level}
                                  onClick={async () => {
                                    setDownloadingCertLevel(levelMeta.level);
                                    try {
                                      await downloadCertificatePng({
                                        student: selectedPortfolioStudent,
                                        levelMeta,
                                        score,
                                        issuedDateIso:
                                          selectedPortfolioStudent.lastVerifiedAt,
                                      });
                                    } finally {
                                      setDownloadingCertLevel(null);
                                    }
                                  }}
                                  className="h-9 px-3.5 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>
                                    {downloadingCertLevel === levelMeta.level
                                      ? 'Menyiapkan...'
                                      : 'Download Sertifikat (PNG)'}
                                  </span>
                                </button>
                              </div>
                            </article>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Modal Pratinjau Sertifikat */}
                  {certPreviewLevel && (
                    <div
                      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
                      role="dialog"
                      aria-modal="true"
                      onClick={() => setCertPreviewLevel(null)}
                    >
                      <div
                        className="w-full max-w-3xl bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/15 p-5 space-y-4"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                              Sertifikat {selectedPortfolioStudent.name}
                            </p>
                            <h3 className="text-base font-bold text-[#1E293B] dark:text-white">
                              Level {certPreviewLevel.level} — {certPreviewLevel.title}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => setCertPreviewLevel(null)}
                            aria-label="Tutup pratinjau sertifikat"
                            className="w-8 h-8 rounded-lg text-slate-400 hover:text-[#1E293B] dark:hover:text-white flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="aspect-[16/11] w-full rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 flex items-center justify-center overflow-hidden">
                          {isGeneratingCertPreview || !certPreviewUrl ? (
                            <p className="text-xs text-slate-500 dark:text-neutral-400">
                              Menyiapkan pratinjau sertifikat...
                            </p>
                          ) : (
                            <img
                              src={certPreviewUrl}
                              alt={`Sertifikat Level ${certPreviewLevel.level}`}
                              className="w-full h-full object-contain"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              );
            }

            return (
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <p className="text-sm text-slate-500 dark:text-neutral-400 tabular-nums">
                  Total terdaftar:{' '}
                  <strong className="font-semibold text-[#1E293B] dark:text-white">
                    {uniqueStudents.length} siswa
                  </strong>{' '}
                  · Klik nama siswa untuk melihat Kartu ID &amp; sertifikat yang diraih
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
                          setSelectedPortfolioStudentId(stu.id);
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
            );
          })()}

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
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-slate-500 dark:text-neutral-400">
                      Profil Founder &amp; Lead Mentor pembimbing langsung di ruang lab selama sesi praktik mingguan.
                    </p>
                    <span className="inline-block text-xs font-mono tabular-nums text-slate-400 dark:text-neutral-500">
                      Pendampingan Langsung di Kelas
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      user && user.role === 'mentor'
                        ? onOpenLab()
                        : onSignIn('mentor', 'mentor')
                    }
                    className="h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
                  >
                    <span>Masuk Panel Owner &amp; Mentor</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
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
                initialViewMode={parentStartMode}
                viewResetKey={parentNavSeq}
              />
            </section>
          )}
        </div>
      )}
    </div>
  );
};
