import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  LogOut,
} from 'lucide-react';
import { BATCH_TIME_MAP, MAX_LAB_PC } from '../data/mockData';
import {
  AuthUser,
  BatchNumber,
  NewStudentInput,
  StudentRecord,
} from '../types/lms';
import { PassfotoPicker } from './PassfotoPicker';

const ONBOARDING_BATCHES: BatchNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

interface StudentOnboardingViewProps {
  user: AuthUser;
  batch: BatchNumber;
  students: StudentRecord[];
  onCompleteOnboarding: (input: NewStudentInput) => void;
  onLogout: () => void;
}

export const StudentOnboardingView: React.FC<StudentOnboardingViewProps> = ({
  user,
  batch,
  students,
  onCompleteOnboarding,
  onLogout,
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
  const [phoneNumber, setPhoneNumber] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(
    undefined
  );
  const [selectedBatch, setSelectedBatch] = useState<BatchNumber>(() =>
    batch >= 1 && batch <= 9 ? batch : 1
  );
  const [pcNumber, setPcNumber] = useState<number>(() =>
    getNextAvailablePc(batch >= 1 && batch <= 9 ? batch : 1)
  );

  const [formError, setFormError] = useState<string | null>(null);

  const verifiedEmail = user.email.trim().toLowerCase();

  const usedPcsInBatch = useMemo(
    () =>
      new Set(
        students.filter((s) => s.batch === selectedBatch).map((s) => s.pcNumber)
      ),
    [students, selectedBatch]
  );

  const handleBatchChange = (nextBatch: BatchNumber) => {
    setSelectedBatch(nextBatch);
    setPcNumber(getNextAvailablePc(nextBatch));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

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
    if (!phoneNumber.trim()) {
      setFormError('Nomor HP / WhatsApp wajib diisi.');
      return;
    }

    onCompleteOnboarding({
      name: name.trim().toUpperCase(),
      birthPlace: birthPlace.trim().toUpperCase(),
      birthDate,
      schoolOrigin: schoolOrigin.trim().toUpperCase(),
      gradeClass: gradeClass.trim().toUpperCase(),
      address: address.trim().toUpperCase(),
      email: verifiedEmail,
      phoneNumber: phoneNumber.trim(),
      photoDataUrl,
      batch: selectedBatch,
      pcNumber,
      initialLevel: 1,
    });
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-12 space-y-6">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-500/25 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Akun Google &amp; OTP Terverifikasi · {verifiedEmail}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white">
            Lengkapi Data Diri Siswa
          </h1>
          <p className="text-sm text-slate-500 dark:text-neutral-400">
            Isi biodata lengkap sebelum masuk ke ruang Lab Praktik. Penulisan otomatis menggunakan HURUF KAPITAL.
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-600 dark:text-neutral-300 hover:text-[#C81E1E] dark:hover:text-[#EF5350] inline-flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Ganti Akun</span>
        </button>
      </section>

      {/* Main Biodata Form (Matches Image 2 Layout, Default Uppercase + Auto-filled Email) */}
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

          {/* Right Column: Personal Data Fields (Default KAPITAL + Email Otomatis) */}
          <div className="lg:col-span-8 space-y-5">
            {/* Nama Lengkap */}
            <div>
              <label
                htmlFor="onboard-name"
                className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
              >
                Nama Lengkap <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
              </label>
              <input
                id="onboard-name"
                type="text"
                required
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value.toUpperCase())}
                placeholder="CONTOH: RAFA PRATAMA"
                className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm uppercase text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
              />
            </div>

            {/* Tempat & Tanggal Lahir */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="onboard-birthplace"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Tempat Lahir <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <input
                  id="onboard-birthplace"
                  type="text"
                  required
                  value={birthPlace}
                  onChange={(e) => setBirthPlace(e.target.value.toUpperCase())}
                  placeholder="CONTOH: JAKARTA"
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm uppercase text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>

              <div>
                <label
                  htmlFor="onboard-birthdate"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Tanggal Lahir <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <input
                  id="onboard-birthdate"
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
                  htmlFor="onboard-school"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Asal Sekolah <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <input
                  id="onboard-school"
                  type="text"
                  required
                  value={schoolOrigin}
                  onChange={(e) => setSchoolOrigin(e.target.value.toUpperCase())}
                  placeholder="CONTOH: SD NEGERI 01 MENTENG"
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm uppercase text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>

              <div>
                <label
                  htmlFor="onboard-class"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Kelas <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <input
                  id="onboard-class"
                  type="text"
                  required
                  value={gradeClass}
                  onChange={(e) => setGradeClass(e.target.value.toUpperCase())}
                  placeholder="CONTOH: 5 SD"
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm uppercase text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>
            </div>

            {/* Alamat Lengkap */}
            <div>
              <label
                htmlFor="onboard-address"
                className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
              >
                Alamat Lengkap <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
              </label>
              <textarea
                id="onboard-address"
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value.toUpperCase())}
                placeholder="JL. MERDEKA NO. 12, KECAMATAN, KOTA"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm uppercase text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C] resize-none"
              />
            </div>

            {/* Email (Auto-filled from Sign-In) & Nomor HP */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="onboard-email"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Alamat Email (Google) <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <input
                  id="onboard-email"
                  type="email"
                  readOnly
                  value={verifiedEmail}
                  className="w-full h-11 px-4 rounded-xl bg-slate-100 dark:bg-[#131314]/80 border border-slate-200 dark:border-white/10 text-sm text-slate-700 dark:text-neutral-200 cursor-not-allowed focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-400">
                  Terisi otomatis dari akun Google saat masuk.
                </p>
              </div>

              <div>
                <label
                  htmlFor="onboard-phone"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Nomor HP / WhatsApp <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <input
                  id="onboard-phone"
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

        {/* Pilihan Batch 1–9 & Nomor PC Lab (PC-01 s.d. PC-20) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="onboard-batch"
              className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
            >
              Pilihan Batch (1–9) <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
            </label>
            <select
              id="onboard-batch"
              value={selectedBatch}
              onChange={(e) =>
                handleBatchChange(Number(e.target.value) as BatchNumber)
              }
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
            >
              {ONBOARDING_BATCHES.map((b) => (
                <option key={b} value={b}>
                  Batch {b} ({BATCH_TIME_MAP[b]})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="onboard-pc"
              className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
            >
              Nomor PC Lab (PC-01 s.d. PC-{MAX_LAB_PC}) <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
            </label>
            <select
              id="onboard-pc"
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
        </div>

        {/* Submit Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <p className="text-xs text-slate-400 dark:text-neutral-500">
            Profil dimulai dari Level 1 dan otomatis tampil di Panel Mentor serta Halaman Orang Tua.
          </p>
          <button
            type="submit"
            className="h-12 px-6 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Simpan &amp; Mulai Belajar</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
