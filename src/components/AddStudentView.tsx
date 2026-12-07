import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
  UserPlus,
} from 'lucide-react';
import {
  BATCH_LIST,
  BATCH_TIME_MAP,
  CURRICULUM_LEVELS,
  MAX_LAB_PC,
} from '../data/mockData';
import {
  BatchNumber,
  NewStudentInput,
  StudentRecord,
  UserRole,
} from '../types/lms';
import { PassfotoPicker } from './PassfotoPicker';

interface AddStudentViewProps {
  userRole: UserRole;
  defaultBatch: BatchNumber;
  students: StudentRecord[];
  onAddStudent: (input: NewStudentInput) => StudentRecord;
  onSwitchToMentor: () => void;
  onGoToMentorList: () => void;
  onViewPublicReport: (studentId: string) => void;
}

export const AddStudentView: React.FC<AddStudentViewProps> = ({
  userRole,
  defaultBatch,
  students,
  onAddStudent,
  onSwitchToMentor,
  onGoToMentorList,
  onViewPublicReport,
}) => {
  const getNextAvailablePc = (batchNum: BatchNumber): number => {
    const used = new Set(
      students.filter((s) => s.batch === batchNum).map((s) => s.pcNumber)
    );
    for (let pc = 1; pc <= MAX_LAB_PC; pc++) {
      if (!used.has(pc)) return pc;
    }
    return 1;
  };

  const [name, setName] = useState('');
  const [birthPlace, setBirthPlace] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [schoolOrigin, setSchoolOrigin] = useState('');
  const [gradeClass, setGradeClass] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(
    undefined
  );

  const [batch, setBatch] = useState<BatchNumber>(defaultBatch);
  const [pcNumber, setPcNumber] = useState<number>(() =>
    getNextAvailablePc(defaultBatch)
  );
  const [initialLevel, setInitialLevel] = useState<number>(1);

  const [formError, setFormError] = useState<string | null>(null);
  const [savedStudent, setSavedStudent] = useState<StudentRecord | null>(null);

  const usedPcsInBatch = useMemo(
    () => new Set(students.filter((s) => s.batch === batch).map((s) => s.pcNumber)),
    [students, batch]
  );

  if (userRole !== 'mentor') {
    return (
      <div className="max-w-xl bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-8 space-y-5">
        <div className="w-11 h-11 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.14] text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#1E293B] dark:text-white">
            Input Data Siswa — Khusus Mentor
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-neutral-400 leading-relaxed">
            Menu pendaftaran siswa baru dan unggah passfoto hanya tersedia pada tampilan Mentor.
          </p>
        </div>
        <button
          type="button"
          onClick={onSwitchToMentor}
          className="h-11 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          Beralih ke Mode Mentor
        </button>
      </div>
    );
  }

  const handleBatchChange = (nextBatch: BatchNumber) => {
    setBatch(nextBatch);
    const used = new Set(
      students.filter((s) => s.batch === nextBatch).map((s) => s.pcNumber)
    );
    for (let pc = 1; pc <= MAX_LAB_PC; pc++) {
      if (!used.has(pc)) {
        setPcNumber(pc);
        return;
      }
    }
    setPcNumber(1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!name.trim()) {
      setFormError('Nama lengkap wajib diisi.');
      return;
    }
    if (!birthPlace.trim() || !birthDate) {
      setFormError('Tempat dan tanggal lahir wajib diisi.');
      return;
    }
    if (!schoolOrigin.trim() || !gradeClass.trim()) {
      setFormError('Asal sekolah dan kelas wajib diisi.');
      return;
    }
    if (!address.trim()) {
      setFormError('Alamat lengkap wajib diisi.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Masukkan alamat email yang valid.');
      return;
    }
    if (!phoneNumber.trim()) {
      setFormError('Nomor HP wajib diisi.');
      return;
    }

    const duplicateEmail = students.some(
      (s) => s.email.toLowerCase() === trimmedEmail
    );
    if (duplicateEmail) {
      setFormError('Alamat email ini sudah terdaftar pada siswa lain.');
      return;
    }

    const created = onAddStudent({
      name: name.trim(),
      birthPlace: birthPlace.trim(),
      birthDate,
      schoolOrigin: schoolOrigin.trim(),
      gradeClass: gradeClass.trim(),
      address: address.trim(),
      email: trimmedEmail,
      phoneNumber: phoneNumber.trim(),
      photoDataUrl,
      batch,
      pcNumber,
      initialLevel,
    });

    setSavedStudent(created);

    // Reset personal fields & advance PC suggestion
    setName('');
    setBirthPlace('');
    setBirthDate('');
    setSchoolOrigin('');
    setGradeClass('');
    setAddress('');
    setEmail('');
    setPhoneNumber('');
    setPhotoDataUrl(undefined);

    const nextUsed = new Set([
      ...students.filter((s) => s.batch === batch).map((s) => s.pcNumber),
      pcNumber,
    ]);
    for (let pc = 1; pc <= MAX_LAB_PC; pc++) {
      if (!nextUsed.has(pc)) {
        setPcNumber(pc);
        break;
      }
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white">
            Input Data Siswa
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-neutral-400 tabular-nums">
            Tambahkan siswa baru ke daftar kelas lab · Total terdaftar saat ini: {students.length} siswa
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToMentorList}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <span>Lihat Daftar Siswa ({students.length})</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* Success Banner */}
      {savedStudent && (
        <div
          role="status"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-500/25 text-xs font-medium text-emerald-800 dark:text-emerald-300"
        >
          <span className="inline-flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              <strong>{savedStudent.name}</strong> ({savedStudent.studentCode} · Batch{' '}
              {savedStudent.batch} · PC-{String(savedStudent.pcNumber).padStart(2, '0')}) berhasil disimpan.
            </span>
          </span>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onGoToMentorList}
              className="font-semibold text-emerald-900 dark:text-emerald-200 hover:underline cursor-pointer whitespace-nowrap"
            >
              Buka Panel Mentor
            </button>
            <button
              type="button"
              onClick={() => onViewPublicReport(savedStudent.id)}
              className="font-semibold text-emerald-900 dark:text-emerald-200 hover:underline cursor-pointer whitespace-nowrap"
            >
              Cek di Halaman Orang Tua →
            </button>
          </div>
        </div>
      )}

      {/* Main Registration Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-8"
      >
        {formError && (
          <div
            role="alert"
            className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-200/80 dark:border-red-500/25 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]"
          >
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Passfoto Upload (Perangkat atau Google Drive) */}
          <div className="lg:col-span-4">
            <PassfotoPicker
              photoDataUrl={photoDataUrl}
              onChange={setPhotoDataUrl}
            />
          </div>

          {/* Right Column: Personal Data Fields */}
          <div className="lg:col-span-8 space-y-5">
            {/* Nama Lengkap */}
            <div>
              <label
                htmlFor="student-name"
                className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
              >
                Nama Lengkap <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
              </label>
              <input
                id="student-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Rafa Pratama"
                className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
              />
            </div>

            {/* Tempat & Tanggal Lahir */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="student-birthplace"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Tempat Lahir <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <input
                  id="student-birthplace"
                  type="text"
                  required
                  value={birthPlace}
                  onChange={(e) => setBirthPlace(e.target.value)}
                  placeholder="Contoh: Jakarta"
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>

              <div>
                <label
                  htmlFor="student-birthdate"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Tanggal Lahir <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <input
                  id="student-birthdate"
                  type="date"
                  required
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm font-mono tabular-nums text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>
            </div>

            {/* Asal Sekolah & Kelas */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="student-school"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Asal Sekolah <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <input
                  id="student-school"
                  type="text"
                  required
                  value={schoolOrigin}
                  onChange={(e) => setSchoolOrigin(e.target.value)}
                  placeholder="Contoh: SD Negeri 01 Menteng"
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>

              <div>
                <label
                  htmlFor="student-class"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Kelas <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <input
                  id="student-class"
                  type="text"
                  required
                  value={gradeClass}
                  onChange={(e) => setGradeClass(e.target.value)}
                  placeholder="Contoh: 5 SD"
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>
            </div>

            {/* Alamat */}
            <div>
              <label
                htmlFor="student-address"
                className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
              >
                Alamat Lengkap <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
              </label>
              <textarea
                id="student-address"
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Jl. Merdeka No. 12, Kecamatan, Kota"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C] resize-none"
              />
            </div>

            {/* Email & Nomor HP */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="student-email"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Alamat Email (Google) <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <input
                  id="student-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama.siswa@gmail.com"
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>

              <div>
                <label
                  htmlFor="student-phone"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Nomor HP / WhatsApp <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <input
                  id="student-phone"
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="0812-3456-7890"
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm font-mono tabular-nums text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>
            </div>
          </div>
        </div>

        <hr className="border-slate-100 dark:border-white/[0.07]" />

        {/* Penempatan Kelas Lab */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="student-batch"
              className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
            >
              Penempatan Batch
            </label>
            <select
              id="student-batch"
              value={batch}
              onChange={(e) => handleBatchChange(Number(e.target.value) as BatchNumber)}
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
            >
              {BATCH_LIST.map((b) => (
                <option key={b} value={b}>
                  Batch {b} ({BATCH_TIME_MAP[b]})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="student-pc"
              className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
            >
              Nomor PC Lab (Maks. 20)
            </label>
            <select
              id="student-pc"
              value={pcNumber}
              onChange={(e) => setPcNumber(Number(e.target.value))}
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm font-mono tabular-nums text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
            >
              {Array.from({ length: MAX_LAB_PC }, (_, i) => i + 1).map((pc) => (
                <option key={pc} value={pc}>
                  PC-{String(pc).padStart(2, '0')}
                  {usedPcsInBatch.has(pc) ? ' (Terisi)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="student-level"
              className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
            >
              Level Awal
            </label>
            <select
              id="student-level"
              value={initialLevel}
              onChange={(e) => setInitialLevel(Number(e.target.value))}
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
            >
              {CURRICULUM_LEVELS.map((lvl) => (
                <option key={lvl.level} value={lvl.level}>
                  Level {lvl.level} — {lvl.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Submit Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <p className="text-xs text-slate-400 dark:text-neutral-500">
            ID Siswa dibuat otomatis dan langsung aktif di Panel Mentor serta Portal Orang Tua.
          </p>
          <button
            type="submit"
            className="h-12 px-6 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Simpan Data Siswa</span>
          </button>
        </div>
      </form>
    </div>
  );
};
