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
  StructuredAddress,
} from '../types/lms';
import { CascadedAddressFields } from './CascadedAddressFields';
import { PassfotoPicker } from './PassfotoPicker';
import { normalizePhoneNumber } from '../utils/phone';

const ONBOARDING_BATCHES: BatchNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

interface StudentOnboardingViewProps {
  user?: AuthUser | null;
  batch?: BatchNumber;
  students: StudentRecord[];
  blockedEmails?: string[];
  embedded?: boolean;
  hideBatchAndPc?: boolean;
  onCompleteOnboarding: (input: NewStudentInput) => Promise<void> | void;
  onLogout?: () => void;
}

export const StudentOnboardingView: React.FC<StudentOnboardingViewProps> = ({
  user = null,
  batch = 1,
  students,
  blockedEmails = [],
  embedded = false,
  hideBatchAndPc = false,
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
  const [parentName, setParentName] = useState('');
  const [parentPhoneNumber, setParentPhoneNumber] = useState('');
  const [schoolOrigin, setSchoolOrigin] = useState('');
  const [gradeClass, setGradeClass] = useState('');
  const [structuredAddress, setStructuredAddress] = useState<StructuredAddress>({
    province: 'Jawa Barat',
    regency: 'Kabupaten Bogor',
    district: '',
    village: '',
    detail: '',
  });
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

  const [emailInput, setEmailInput] = useState(
    () => user?.email.trim().toLowerCase() ?? ''
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEmailLocked = Boolean(user?.email);
  const verifiedEmail = (user?.email ?? emailInput).trim().toLowerCase();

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError(null);

    if (!name.trim()) {
      setFormError('Nama lengkap wajib diisi.');
      return;
    }
    if (!birthPlace.trim() || !birthDate) {
      setFormError('Tempat dan tanggal lahir wajib diisi.');
      return;
    }
    if (!parentName.trim()) {
      setFormError('Nama orang tua / wali wajib diisi.');
      return;
    }
    if (!parentPhoneNumber.trim()) {
      setFormError('Nomor HP / WhatsApp orang tua / wali wajib diisi.');
      return;
    }
    if (!schoolOrigin.trim() || !gradeClass.trim()) {
      setFormError('Asal sekolah dan kelas wajib diisi.');
      return;
    }
    if (
      !structuredAddress.province.trim() ||
      !structuredAddress.regency.trim() ||
      !structuredAddress.district.trim() ||
      !structuredAddress.village.trim() ||
      !structuredAddress.detail.trim()
    ) {
      setFormError(
        'Lengkapi seluruh alamat berjenjang (Provinsi, Kab/Kota, Kecamatan, Kelurahan/Desa, dan detail jalan).'
      );
      return;
    }
    if (!verifiedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(verifiedEmail)) {
      setFormError(
        'Masukkan alamat email Google yang valid (contoh: nama.siswa@gmail.com).'
      );
      return;
    }
    if (
      !isEmailLocked &&
      students.some((s) => s.email.toLowerCase() === verifiedEmail)
    ) {
      setFormError(
        `Email "${verifiedEmail}" sudah terdaftar sebagai Siswa Aktif. Silakan masuk lewat tab Siswa Aktif.`
      );
      return;
    }
    if (
      !isEmailLocked &&
      blockedEmails.some((em) => em.toLowerCase() === verifiedEmail)
    ) {
      setFormError(
        `Email "${verifiedEmail}" sudah terdaftar dalam antrean verifikasi Pendaftar Baru. Silakan tunggu konfirmasi dari Mentor / Owner.`
      );
      return;
    }
    if (!phoneNumber.trim()) {
      setFormError('Nomor HP / WhatsApp wajib diisi.');
      return;
    }
    if (!photoDataUrl) {
      setFormError(
        'Passfoto wajib diunggah untuk pembentukan Kartu Tanda Siswa (KTS / KTM).'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await onCompleteOnboarding({
        name: name.trim().toUpperCase(),
        birthPlace: birthPlace.trim().toUpperCase(),
        birthDate,
        parentName: parentName.trim().toUpperCase(),
        parentPhoneNumber: normalizePhoneNumber(parentPhoneNumber),
        schoolOrigin: schoolOrigin.trim().toUpperCase(),
        gradeClass: gradeClass.trim().toUpperCase(),
        address: address.trim().toUpperCase(),
        structuredAddress: {
          province: structuredAddress.province.trim().toUpperCase(),
          regency: structuredAddress.regency.trim().toUpperCase(),
          district: structuredAddress.district.trim().toUpperCase(),
          village: structuredAddress.village.trim().toUpperCase(),
          detail: structuredAddress.detail.trim().toUpperCase(),
        },
        email: verifiedEmail,
        phoneNumber: normalizePhoneNumber(phoneNumber),
        photoDataUrl,
        batch: selectedBatch,
        pcNumber,
        initialLevel: 0,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={
        embedded
          ? 'space-y-6'
          : 'w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-12 space-y-6'
      }
    >
      {/* Header */}
      {!embedded && (
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            {user && (
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-500/25 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Akun Google &amp; OTP Terverifikasi · {verifiedEmail}</span>
              </div>
            )}
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white">
              Lengkapi Data Diri Siswa
            </h1>
            <p className="text-sm text-slate-500 dark:text-neutral-400">
              Isi biodata lengkap sebelum masuk ke ruang Lab Praktik. Penulisan otomatis menggunakan HURUF KAPITAL.
            </p>
          </div>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-600 dark:text-neutral-300 hover:text-[#C81E1E] dark:hover:text-[#EF5350] inline-flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Ganti Akun</span>
            </button>
          )}
        </section>
      )}

      {/* Main Biodata Form (Matches Existing Student Form, Default Uppercase) */}
      <form
        onSubmit={handleSubmit}
        className={
          embedded
            ? 'space-y-8'
            : 'bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-8'
        }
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

            {/* Nama & Nomor HP Orang Tua / Wali */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="onboard-parent"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Nama Orang Tua / Wali <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <input
                  id="onboard-parent"
                  type="text"
                  required
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value.toUpperCase())}
                  placeholder="CONTOH: BUDI SANTOSO"
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm uppercase text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>

              <div>
                <label
                  htmlFor="onboard-parent-phone"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Nomor HP / WhatsApp Orang Tua <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                </label>
                <input
                  id="onboard-parent-phone"
                  type="tel"
                  required
                  value={parentPhoneNumber}
                  onChange={(e) => setParentPhoneNumber(e.target.value)}
                  onBlur={() => setParentPhoneNumber((prev) => normalizePhoneNumber(prev))}
                  placeholder="08xxxxxxxxxx"
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm font-mono tabular-nums text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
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
                <select
                  id="onboard-class"
                  required
                  value={gradeClass}
                  onChange={(e) => setGradeClass(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                >
                  <option value="">PILIH KELAS</option>
                  {['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'].map(
                    (roman) => (
                      <option key={roman} value={roman}>
                        {roman}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            {/* Alamat Wilayah Berjenjang (Provinsi -> Kab/Kota -> Kecamatan -> Kelurahan/Desa) */}
            <div className="space-y-2 pt-1">
              <p className="text-xs font-semibold text-slate-600 dark:text-neutral-300">
                Alamat Wilayah Berjenjang <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
              </p>
              <CascadedAddressFields
                idPrefix="onboard"
                uppercase
                value={structuredAddress}
                onChange={(nextAddr, formatted) => {
                  setStructuredAddress(nextAddr);
                  setAddress(formatted);
                }}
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
                {isEmailLocked ? (
                  <>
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
                  </>
                ) : (
                  <input
                    id="onboard-email"
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="nama.siswa@gmail.com"
                    className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                  />
                )}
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
                  onBlur={() => setPhoneNumber((prev) => normalizePhoneNumber(prev))}
                  placeholder="081234567890"
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm font-mono tabular-nums text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Pilihan Batch 1–9 & Nomor PC Lab (disembunyikan untuk Pendaftar Baru) */}
        {!hideBatchAndPc && (
          <>
            <hr className="border-slate-100 dark:border-white/[0.07]" />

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
          </>
        )}

        {/* Submit Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <p className="text-xs text-slate-400 dark:text-neutral-500">
            {hideBatchAndPc
              ? 'Data pendaftaran diteruskan ke menu Pendaftar Baru di Dashboard Owner / Mentor untuk verifikasi manual & penetapan jadwal.'
              : 'Profil otomatis mendapatkan No Siswa IDS Lab, dimulai dari Level 0 (Pertemuan 1), dan sinkron ke Panel Mentor.'}
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="h-12 px-7 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <span>
              {isSubmitting
                ? 'Menyimpan...'
                : hideBatchAndPc
                  ? 'Simpan'
                  : 'Simpan & Mulai Belajar'}
            </span>
            {!hideBatchAndPc && !isSubmitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </form>
    </div>
  );
};
