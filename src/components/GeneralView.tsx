import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  MessageCircle,
  Phone,
  Search,
  User,
  Users,
} from 'lucide-react';
import {
  ACADEMY_CONTACT,
  CURRICULUM_LEVELS,
  GRADUATE_OUTCOMES,
  MAX_LEVEL,
  PASSING_SCORE_THRESHOLD,
} from '../data/mockData';
import { StudentRecord } from '../types/lms';

interface GeneralViewProps {
  students: StudentRecord[];
  onGoToParents: () => void;
  onGoToLab: () => void;
}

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
  onGoToParents,
  onGoToLab,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [studentQuery, setStudentQuery] = useState('');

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
        s.schoolOrigin.toLowerCase().includes(q)
    );
  }, [uniqueStudents, studentQuery]);

  return (
    <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-16 sm:space-y-20">
      {/* SECTION 1: Profil Singkat DEA */}
      <section className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-7 sm:p-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold text-[#B45309] dark:text-[#E5B94C]">
              Reaching Capabilities for a Brighter Future
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B] dark:text-white leading-tight text-balance">
              DIGITAL EVOLUTION ACADEMY
            </h1>
            <p className="text-base text-slate-600 dark:text-neutral-300 leading-relaxed max-w-2xl">
              Mewujudkan generasi muda yang cakap teknologi, kritis dalam mengolah informasi, dan percaya diri berkarya di era digital. Dengan standar penguasaan materi{' '}
              <strong className="font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
                minimal {PASSING_SCORE_THRESHOLD}%
              </strong>{' '}
              dan portofolio karya nyata, kami mendampingi setiap anak menggali potensi terbaiknya demi masa depan yang lebih gemilang.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onGoToParents}
              className="h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Cek Progres Anak</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onGoToLab}
              className="h-11 px-5 rounded-xl border border-slate-200 dark:border-white/15 hover:bg-slate-50 dark:hover:bg-white/[0.04] text-[#1E293B] dark:text-[#E3E3E3] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              Masuk Lab Praktik
            </button>
          </div>
        </div>

        {/* Clean 4-Point Summary Strip */}
        <dl className="pt-7 border-t border-slate-100 dark:border-white/[0.07] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <dt className="text-xs text-slate-500 dark:text-neutral-400">
              Durasi Sesi
            </dt>
            <dd className="mt-1 text-lg font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
              60 Menit / Minggu
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-neutral-400">
              Standar Kelulusan
            </dt>
            <dd className="mt-1 text-lg font-bold font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
              Minimal {PASSING_SCORE_THRESHOLD}%
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-neutral-400">
              Program Terstruktur
            </dt>
            <dd className="mt-1 text-lg font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
              3 Tahun · {MAX_LEVEL} Level
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-neutral-400">
              Fasilitas Kelas
            </dt>
            <dd className="mt-1 text-lg font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
              PC Spec Tinggi
            </dd>
          </div>
        </dl>
      </section>

      {/* SECTION 2: Peta Kurikulum 3 Tahun (Level 1–10 Interaktif) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1E293B] dark:text-white">
              Peta Kurikulum 3 Tahun (Level 1–10)
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-neutral-400">
              Klik salah satu kartu level untuk melihat jadwal semester dan kemampuan nyata yang dikuasai anak.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-neutral-500 whitespace-nowrap">
            6 Semester · 10 Level Kompetensi
          </span>
        </div>

        {/* 10 Interactive Level Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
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

        {/* Selected Level Detail Panel */}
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
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Profil Lulusan 3 Tahun (5 Kartu Ringkas) */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1E293B] dark:text-white">
            Profil Lulusan 3 Tahun
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-neutral-400">
            Lima kompetensi inti yang dikuasai siswa setelah menuntaskan Level 1 sampai Level 10.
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
              <h3 className="text-base font-bold tracking-tight text-[#1E293B] dark:text-white leading-snug">
                {item.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400 leading-relaxed">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 4: Siswa Aktif DIGITAL EVOLUTION ACADEMY (Privasi Aman untuk Anak) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1E293B] dark:text-white">
              Siswa Aktif DIGITAL EVOLUTION ACADEMY
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-neutral-400 tabular-nums">
              Total terdaftar: <strong className="font-semibold text-[#1E293B] dark:text-white">{uniqueStudents.length} siswa</strong> · Terhubung otomatis dari pendaftaran Lab Praktik
            </p>
          </div>

          <div className="relative w-full sm:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 dark:text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={studentQuery}
              onChange={(e) => setStudentQuery(e.target.value)}
              placeholder="Cari nama atau asal sekolah..."
              aria-label="Cari nama siswa atau asal sekolah"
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
              Siswa yang sudah login dan melengkapi data diri di halaman Lab Praktik akan tampil otomatis di sini.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={onGoToLab}
                className="h-10 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>Masuk Lab Praktik</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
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
            {filteredStudents.map((stu) => (
              <article
                key={stu.id}
                className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col items-center text-center gap-3.5 hover:border-slate-300 dark:hover:border-white/20 transition-colors"
              >
                {/* Pasfoto / Avatar Bulat */}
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

                {/* Nama Lengkap & Asal Sekolah */}
                <div className="space-y-1 min-w-0 w-full">
                  <h3 className="text-sm font-bold text-[#1E293B] dark:text-white leading-snug truncate">
                    {stu.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-neutral-400 flex items-center justify-center gap-1 truncate">
                    <GraduationCap className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-neutral-500" />
                    <span className="truncate">{stu.schoolOrigin}</span>
                  </p>
                </div>

                {/* Badge Kecil Level Aktif */}
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold tabular-nums border ${
                    stu.graduated
                      ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30'
                      : 'bg-[#C81E1E]/[0.08] dark:bg-[#E5B94C]/[0.14] text-[#B91C1C] dark:text-[#E5B94C] border-[#C81E1E]/20 dark:border-[#E5B94C]/30'
                  }`}
                >
                  {stu.graduated ? 'Lulus (10/10)' : `Level ${stu.level}`}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 5: Kartu Informasi & Tanya Jawab (Contact Person) */}
      <section className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-7 sm:p-9">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1E293B] dark:text-white">
              Informasi Pendaftaran & Tanya Jawab
            </h2>
            <p className="text-sm text-slate-500 dark:text-neutral-400">
              Hubungi narahubung resmi Digital Evolution Academy untuk jadwal batch dan pendaftaran siswa baru.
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

      <footer className="pt-6 border-t border-slate-200/80 dark:border-white/[0.07] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400 dark:text-neutral-500">
        <span>DIGITAL EVOLUTION ACADEMY · Reaching Capabilities for a Brighter Future</span>
        <span className="tabular-nums">Narahubung: {ACADEMY_CONTACT.name} · {ACADEMY_CONTACT.phoneDisplay}</span>
      </footer>
    </div>
  );
};
