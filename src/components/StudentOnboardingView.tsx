import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Globe,
  Image as ImageIcon,
  LogOut,
  Trash2,
  Upload,
} from 'lucide-react';
import { BATCH_TIME_MAP, MAX_LAB_PC } from '../data/mockData';
import {
  ApplicantRecord,
  AuthUser,
  BatchNumber,
  LearningMode,
  NewStudentInput,
  StudentRecord,
  StructuredAddress,
} from '../types/lms';
import { CascadedAddressFields } from './CascadedAddressFields';
import { PassfotoPicker } from './PassfotoPicker';
import { normalizePhoneNumber } from '../utils/phone';
import { compressTransferProof } from '../utils/imageUtils';
import { addDaysIso, SUBSCRIPTION_DAYS } from '../utils/subscription';
import {
  findBlockedApplicantName,
  isVoucherRegistrationDisabled,
  normalizeVoucherCode,
  validateRegistrationPaymentEligibility,
  validateVoucherCode,
} from '../utils/registrationGuards';

const ONBOARDING_BATCHES: BatchNumber[] = [1, 2, 3, 4, 5, 6, 7, 8];

const PAYMENT_ACCOUNT_INFO = {
  recipient: 'Muslih Solihin',
  bankName: 'Bank Mandiri',
  accountNumber: '1320018208604',
};

const LEARNING_MODE_FEES: Record<LearningMode, number> = {
  online: 50000,
  offline: 100000,
  voucher: 400000,
  vip: 250000,
};

const LEARNING_MODE_LABELS: Record<LearningMode, string> = {
  online: 'Online · Rp 50.000/bulan',
  offline: 'Offline · Rp 100.000/bulan',
  voucher: 'Voucher (Hadiah Siswa Berprestasi) · Rp 400.000/2 bulan',
  vip: 'VIP (Pendampingan Intensif Siswa Kelas XII) · Rp 250.000/bulan',
};

interface StudentOnboardingViewProps {
  user?: AuthUser | null;
  batch?: BatchNumber;
  students: StudentRecord[];
  existingApplicants?: ApplicantRecord[];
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
  existingApplicants = [],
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
    regency: 'Kabupaten Sukabumi',
    district: '',
    village: '',
    detail: '',
  });
  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(
    undefined
  );
  const [learningMode, setLearningMode] = useState<LearningMode | null>(null);
  const [transferProofDataUrl, setTransferProofDataUrl] = useState<
    string | undefined
  >(undefined);
  const [transferProofError, setTransferProofError] = useState<string | null>(
    null
  );
  const [voucherCodeInput, setVoucherCodeInput] = useState('');
  const [useVoucherInsteadOfTransfer, setUseVoucherInsteadOfTransfer] =
    useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [agreedMonthlyFee, setAgreedMonthlyFee] = useState(false);
  const transferInputRef = useRef<HTMLInputElement | null>(null);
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
  const voucherDisabled = isVoucherRegistrationDisabled();
  const effectiveUsingVoucher =
    !voucherDisabled &&
    (learningMode === 'voucher' || useVoucherInsteadOfTransfer);
  const voucherLiveCheck = useMemo(() => {
    if (!effectiveUsingVoucher && !voucherCodeInput.trim()) return null;
    return validateVoucherCode(voucherCodeInput, {
      students,
      applicants: existingApplicants,
    });
  }, [effectiveUsingVoucher, voucherCodeInput, students, existingApplicants]);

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

  const handleCopyAccountNumber = async () => {
    try {
      await navigator.clipboard?.writeText(PAYMENT_ACCOUNT_INFO.accountNumber);
      setCopiedAccount(true);
      window.setTimeout(() => setCopiedAccount(false), 2000);
    } catch {
      setCopiedAccount(false);
    }
  };

  const handleTransferProofChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setTransferProofError('Pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setTransferProofError('Ukuran gambar bukti transfer maksimal 5 MB.');
      return;
    }

    setTransferProofError(null);
    try {
      const compressed = await compressTransferProof(file);
      setTransferProofDataUrl(compressed);
    } catch (err) {
      setTransferProofError(
        err instanceof Error
          ? err.message
          : 'Gagal memproses gambar bukti transfer.'
      );
    }
  };

  const handleClearTransferProof = () => {
    setTransferProofDataUrl(undefined);
    setTransferProofError(null);
    if (transferInputRef.current) {
      transferInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError(null);

    if (hideBatchAndPc && !learningMode) {
      setFormError(
        'Silakan pilih program pendaftaran (Online, Offline, Voucher, atau VIP) terlebih dahulu.'
      );
      return;
    }

    if (!name.trim()) {
      setFormError('Nama lengkap wajib diisi.');
      return;
    }
    const blockedNameCheck = findBlockedApplicantName(name, students);
    if (hideBatchAndPc && blockedNameCheck.blocked) {
      setFormError(
        blockedNameCheck.reason ??
          'Nama siswa ini diblokir untuk pendaftaran baru.'
      );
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
    if (hideBatchAndPc && (!agreedToTerms || !agreedMonthlyFee)) {
      setFormError(
        'Centang pernyataan persetujuan ketentuan yang berlaku dan kesediaan membayar biaya langganan bulanan sebelum menekan Daftar.'
      );
      return;
    }

    const activeVoucherCandidate =
      !voucherDisabled &&
      (learningMode === 'voucher' || useVoucherInsteadOfTransfer)
        ? normalizeVoucherCode(voucherCodeInput)
        : '';

    if (hideBatchAndPc) {
      const paymentEligibility = validateRegistrationPaymentEligibility(
        {
          learningMode: learningMode ?? undefined,
          transferProofDataUrl,
          voucherCode: activeVoucherCandidate,
        },
        {
          students,
          applicants: existingApplicants,
        }
      );
      if (!paymentEligibility.valid) {
        setFormError(paymentEligibility.reason);
        return;
      }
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
        ...(hideBatchAndPc && learningMode
          ? (() => {
              const paymentEligibility = validateRegistrationPaymentEligibility(
                {
                  learningMode,
                  transferProofDataUrl,
                  voucherCode: activeVoucherCandidate,
                },
                {
                  students,
                  applicants: existingApplicants,
                }
              );
              const isVoucher =
                paymentEligibility.valid &&
                paymentEligibility.method === 'voucher';
              const transferUploadedAt =
                !isVoucher && transferProofDataUrl
                  ? new Date().toISOString()
                  : undefined;
              const subscriptionStartDate = isVoucher
                ? new Date().toISOString()
                : transferUploadedAt && learningMode === 'online'
                  ? transferUploadedAt
                  : undefined;
              const subscriptionExpiresAt = subscriptionStartDate
                ? addDaysIso(
                    subscriptionStartDate,
                    isVoucher ? 60 : SUBSCRIPTION_DAYS
                  )
                : undefined;
              return {
                learningMode,
                ...(isVoucher ? { subscriptionType: 'voucher' as const } : {}),
                ...(isVoucher && paymentEligibility.normalizedVoucherCode
                  ? { voucherCode: paymentEligibility.normalizedVoucherCode }
                  : {}),
                monthlyFee: LEARNING_MODE_FEES[learningMode],
                ...(isVoucher ? {} : { transferProofDataUrl, transferUploadedAt }),
                subscriptionStartDate,
                subscriptionExpiresAt,
                agreedToTerms,
                agreedMonthlyFee,
              };
            })()
          : {}),
        batch: selectedBatch,
        pcNumber,
        initialLevel: 0,
      });
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Pendaftaran tidak dapat diproses. Periksa kembali data Anda.'
      );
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

        {/* Pilihan Program Online / Offline + Biaya & Upload Bukti Transfer (Sebelum Isian Nama) */}
        {hideBatchAndPc && (
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#131314] p-5 sm:p-6 space-y-5">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-600 dark:text-neutral-300">
                Pilih Program Pendaftaran{' '}
                <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
              </p>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Tentukan program belajar yang diinginkan (Online, Offline, Voucher, atau VIP) sebelum mengisi biodata.
              </p>
            </div>

            <div
              className={`grid gap-3 ${
                embedded ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
              }`}
              role="radiogroup"
              aria-label="Pilih Program Pendaftaran"
            >
              <button
                type="button"
                role="radio"
                aria-checked={learningMode === 'online'}
                onClick={() => {
                  setLearningMode('online');
                  setUseVoucherInsteadOfTransfer(false);
                  if (formError) setFormError(null);
                }}
                className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer flex items-start justify-between gap-3 ${
                  learningMode === 'online'
                    ? 'bg-white dark:bg-[#1E1F20] border-[#C81E1E] dark:border-[#E5B94C] ring-2 ring-[#C81E1E]/15 dark:ring-[#E5B94C]/20'
                    : 'bg-white/80 dark:bg-[#1E1F20]/60 border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      learningMode === 'online'
                        ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
                        : 'bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-neutral-300'
                    }`}
                  >
                    <Globe className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-sm font-bold text-[#1E293B] dark:text-white">
                      Biaya Bulanan Online
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-relaxed">
                      Belajar mandiri dengan sistem IDS di perangkat sendiri
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs sm:text-sm font-bold text-[#C81E1E] dark:text-[#E5B94C] whitespace-nowrap shrink-0 text-right">
                  Rp 50.000
                  <span className="block text-[10px] font-normal text-slate-400 dark:text-neutral-500">
                    / bulan
                  </span>
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={learningMode === 'offline'}
                onClick={() => {
                  setLearningMode('offline');
                  setUseVoucherInsteadOfTransfer(false);
                  if (formError) setFormError(null);
                }}
                className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer flex items-start justify-between gap-3 ${
                  learningMode === 'offline'
                    ? 'bg-white dark:bg-[#1E1F20] border-[#C81E1E] dark:border-[#E5B94C] ring-2 ring-[#C81E1E]/15 dark:ring-[#E5B94C]/20'
                    : 'bg-white/80 dark:bg-[#1E1F20]/60 border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      learningMode === 'offline'
                        ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
                        : 'bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-neutral-300'
                    }`}
                  >
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-sm font-bold text-[#1E293B] dark:text-white">
                        Biaya Bulanan Offline
                      </p>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-500/30">
                        50% off discount
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-relaxed">
                      Tatap muka &amp; bimbingan mentor di IDS Lab
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs sm:text-sm font-bold text-[#C81E1E] dark:text-[#E5B94C] whitespace-nowrap shrink-0 text-right">
                  <span className="block text-[11px] font-semibold line-through text-slate-400 dark:text-neutral-500">
                    Rp 200.000
                  </span>
                  Rp 100.000
                  <span className="block text-[10px] font-normal text-slate-400 dark:text-neutral-500">
                    / bulan
                  </span>
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={learningMode === 'voucher'}
                disabled={voucherDisabled}
                onClick={() => {
                  if (voucherDisabled) return;
                  setLearningMode('voucher');
                  setUseVoucherInsteadOfTransfer(true);
                  handleClearTransferProof();
                  if (formError) setFormError(null);
                }}
                className={`w-full text-left rounded-2xl border p-4 transition-all flex items-start justify-between gap-3 ${
                  voucherDisabled
                    ? 'bg-slate-100/80 dark:bg-[#131314]/60 border-slate-200/70 dark:border-white/5 opacity-60 cursor-not-allowed'
                    : learningMode === 'voucher'
                      ? 'bg-white dark:bg-[#1E1F20] border-[#C81E1E] dark:border-[#E5B94C] ring-2 ring-[#C81E1E]/15 dark:ring-[#E5B94C]/20 cursor-pointer'
                      : 'bg-white/80 dark:bg-[#1E1F20]/60 border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25 cursor-pointer'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      !voucherDisabled && learningMode === 'voucher'
                        ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
                        : 'bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-neutral-300'
                    }`}
                  >
                    <Award className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-sm font-bold text-[#1E293B] dark:text-white">
                        Voucher Gratis (Kode Khusus)
                      </p>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide border ${
                          voucherDisabled
                            ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-300/60 dark:border-rose-500/30'
                            : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300/60 dark:border-amber-500/30'
                        }`}
                      >
                        {voucherDisabled
                          ? 'Nonaktif per 31 Des 2026'
                          : 'Berlaku s.d. 30 Des 2026'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-relaxed">
                      {voucherDisabled
                        ? 'Pendaftaran via Voucher telah dinonaktifkan per 31 Desember 2026. Pilih Online, Offline, atau VIP dengan bukti transfer.'
                        : 'Khusus pemilik kode voucher gratis resmi · Tanpa upload bukti transfer (nonaktif per 31 Des 2026)'}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs sm:text-sm font-bold text-[#C81E1E] dark:text-[#E5B94C] whitespace-nowrap shrink-0 text-right">
                  {voucherDisabled ? 'Tutup' : 'Rp 0'}
                  <span className="block text-[10px] font-normal text-slate-400 dark:text-neutral-500">
                    {voucherDisabled ? '31 Des 2026' : 'Kode Gratis'}
                  </span>
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={learningMode === 'vip'}
                onClick={() => {
                  setLearningMode('vip');
                  setUseVoucherInsteadOfTransfer(false);
                  if (formError) setFormError(null);
                }}
                className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer flex items-start justify-between gap-3 ${
                  learningMode === 'vip'
                    ? 'bg-white dark:bg-[#1E1F20] border-[#C81E1E] dark:border-[#E5B94C] ring-2 ring-[#C81E1E]/15 dark:ring-[#E5B94C]/20'
                    : 'bg-white/80 dark:bg-[#1E1F20]/60 border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      learningMode === 'vip'
                        ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
                        : 'bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-neutral-300'
                    }`}
                  >
                    <Crown className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-sm font-bold text-[#1E293B] dark:text-white">
                      VIP (Pendampingan Intensif Siswa Kelas XII)
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-relaxed">
                      Pendampingan intensif terfokus untuk siswa kelas XII
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs sm:text-sm font-bold text-[#C81E1E] dark:text-[#E5B94C] whitespace-nowrap shrink-0 text-right">
                  Rp 250.000
                  <span className="block text-[10px] font-normal text-slate-400 dark:text-neutral-500">
                    / bulan
                  </span>
                </span>
              </button>
            </div>

            {learningMode && (
              <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 p-4 sm:p-5 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#C81E1E] dark:text-[#E5B94C]">
                    {learningMode === 'online'
                      ? 'Program Belajar Online'
                      : learningMode === 'offline'
                        ? 'Program Belajar Offline (50% Off Discount)'
                        : learningMode === 'voucher'
                          ? 'Voucher Gratis (Kode Khusus)'
                          : 'Program VIP · Pendampingan Intensif Kelas XII'}
                  </p>
                  <span className="font-mono text-xs font-bold tabular-nums text-[#1E293B] dark:text-white">
                    {learningMode === 'online'
                      ? 'Rp 50.000 / bulan'
                      : learningMode === 'offline'
                        ? 'Rp 100.000 / bulan (Normal Rp 200.000)'
                        : learningMode === 'voucher'
                          ? 'Rp 0 (Kode Voucher Gratis)'
                          : 'Rp 250.000 / bulan'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-300 leading-relaxed">
                  {learningMode === 'online'
                    ? 'Siswa belajar secara mandiri menggunakan sistem pembelajaran IDS World melalui perangkat (laptop/PC) masing-masing dari rumah, dengan modul terstruktur, latihan mengetik 10 jari, dan pemantauan progres oleh Mentor.'
                    : learningMode === 'offline'
                      ? 'Siswa hadir langsung ke ruang IDS Lab dan berlatih secara tatap muka dengan bimbingan langsung Mentor serta menggunakan fasilitas workstation PC Lab (diskon 50% dari Rp 200.000 menjadi Rp 100.000/bulan).'
                      : learningMode === 'voucher'
                        ? 'Program khusus pemilik Kode Voucher Gratis resmi IDS Lab (berlaku s.d. 30 Desember 2026, otomatis dinonaktifkan per 31 Desember 2026). Masukkan kode voucher pada kolom pembayaran untuk mendaftar tanpa bukti transfer.'
                        : 'Program VIP pendampingan intensif khusus siswa kelas XII dengan bimbingan langsung Mentor untuk kesiapan keterampilan kerja, data, dan proyek portofolio.'}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="space-y-5">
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
              onChange={(e) => {
                setName(e.target.value.toUpperCase());
                if (formError) setFormError(null);
              }}
              placeholder="CONTOH: RAFA PRATAMA"
              className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm uppercase text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
            />
            {hideBatchAndPc &&
              name.trim().length > 0 &&
              findBlockedApplicantName(name, students).blocked && (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5]"
                >
                  {findBlockedApplicantName(name, students).reason}
                </p>
              )}
          </div>

          {/* Tempat & Tanggal Lahir */}
          <div
            className={`grid gap-4 ${
              embedded ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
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
                placeholder="CONTOH: SUKABUMI"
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
          <div
            className={`grid gap-4 ${
              embedded ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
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
          <div
            className={`grid gap-4 ${
              embedded ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'
            }`}
          >
            <div className={embedded ? '' : 'sm:col-span-2'}>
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
                placeholder="CONTOH: SD NEGERI 01"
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
              singleColumn={embedded}
              value={structuredAddress}
              onChange={(nextAddr, formatted) => {
                setStructuredAddress(nextAddr);
                setAddress(formatted);
              }}
            />
          </div>

          {/* Alamat Email & Nomor HP */}
          <div
            className={`grid gap-4 ${
              embedded ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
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

          {/* Upload Passfoto Siswa (Diletakkan setelah Alamat Email & Nomor HP) */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#131314] p-4 sm:p-5">
            <PassfotoPicker
              photoDataUrl={photoDataUrl}
              onChange={setPhotoDataUrl}
            />
          </div>
        </div>

        {/* Pilihan Batch 1–8 & Nomor PC Lab (disembunyikan untuk Pendaftar Baru) */}
        {!hideBatchAndPc && (
          <>
            <hr className="border-slate-100 dark:border-white/[0.07]" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="onboard-batch"
                  className="block text-xs font-semibold text-slate-600 dark:text-neutral-300 mb-1.5"
                >
                  Pilihan Batch (1–8) <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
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

        {/* Persetujuan Pendaftaran (Khusus Halaman Pendaftaran) */}
        {hideBatchAndPc && (
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#131314] p-4 sm:p-5 space-y-3">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => {
                  setAgreedToTerms(e.target.checked);
                  if (formError) setFormError(null);
                }}
                className="mt-0.5 w-4 h-4 rounded border-slate-300 dark:border-white/25 accent-[#C81E1E] dark:accent-[#E5B94C] shrink-0 cursor-pointer"
              />
              <span className="text-xs sm:text-sm text-[#1E293B] dark:text-neutral-200 leading-relaxed">
                Saya menyetujui ketentuan yang berlaku di Informatics &amp; Digital Skills Lab (IDS World).{' '}
                <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreedMonthlyFee}
                onChange={(e) => {
                  setAgreedMonthlyFee(e.target.checked);
                  if (formError) setFormError(null);
                }}
                className="mt-0.5 w-4 h-4 rounded border-slate-300 dark:border-white/25 accent-[#C81E1E] dark:accent-[#E5B94C] shrink-0 cursor-pointer"
              />
              <span className="text-xs sm:text-sm text-[#1E293B] dark:text-neutral-200 leading-relaxed">
                {learningMode === 'voucher' ? (
                  <>
                    Saya mengonfirmasi keikutsertaan program Voucher Gratis dengan kode voucher resmi IDS Lab{' '}
                  </>
                ) : (
                  <>
                    Saya bersedia membayar biaya langganan bulanan{' '}
                    {learningMode
                      ? `(${LEARNING_MODE_LABELS[learningMode]})`
                      : '(Online Rp 50.000 / Offline Rp 100.000 / VIP Rp 250.000)'}{' '}
                  </>
                )}
                <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
              </span>
            </label>

            {/* Rekening Transfer / Input Kode Voucher Gratis */}
            {agreedMonthlyFee && effectiveUsingVoucher && (
              <div className="mt-2 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="registration-voucher-code-input"
                    className="text-xs font-semibold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5"
                  >
                    <Award className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                    <span>
                      Kode Voucher Gratis{' '}
                      <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                    </span>
                  </label>
                  {learningMode !== 'voucher' && (
                    <button
                      type="button"
                      onClick={() => {
                        setUseVoucherInsteadOfTransfer(false);
                        setVoucherCodeInput('');
                        if (formError) setFormError(null);
                      }}
                      className="text-[11px] font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer"
                    >
                      Batal pakai voucher · Upload Bukti Transfer
                    </button>
                  )}
                </div>

                <input
                  id="registration-voucher-code-input"
                  type="text"
                  maxLength={20}
                  value={voucherCodeInput}
                  onChange={(e) => {
                    setVoucherCodeInput(e.target.value.toUpperCase());
                    if (formError) setFormError(null);
                  }}
                  placeholder="Masukkan kode voucher gratis..."
                  className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-sm font-mono uppercase tracking-wider text-[#1E293B] dark:text-white placeholder:normal-case placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-400 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />

                {voucherLiveCheck && voucherCodeInput.trim().length > 0 && (
                  <p
                    className={`text-xs font-semibold ${
                      voucherLiveCheck.valid
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-[#B91C1C] dark:text-[#FCA5A5]'
                    }`}
                  >
                    {voucherLiveCheck.valid
                      ? `Kode voucher ${voucherLiveCheck.code} valid ✓ — Pendaftaran gratis disetujui tanpa bukti transfer.`
                      : voucherLiveCheck.reason}
                  </p>
                )}

                <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-relaxed">
                  Gunakan kode voucher gratis resmi yang diberikan oleh pihak IDS Lab. Pendaftaran melalui Voucher hanya berlaku s.d.{' '}
                  <strong>30 Desember 2026</strong> dan otomatis dinonaktifkan per{' '}
                  <strong>31 Desember 2026</strong>.
                </p>
              </div>
            )}

            {agreedMonthlyFee && !effectiveUsingVoucher && (
              <div className="mt-2 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 p-4 sm:p-5 space-y-4">
                <div
                  className={`flex justify-between gap-3 pb-3 border-b border-slate-100 dark:border-white/[0.07] ${
                    embedded ? 'flex-col' : 'flex-col sm:flex-row sm:items-center'
                  }`}
                >
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
                      {learningMode === 'vip'
                        ? 'Biaya Langganan Bulanan (VIP Kelas XII)'
                        : learningMode
                          ? `Biaya Langganan Bulanan (${learningMode === 'online' ? 'Online' : 'Offline'})`
                          : 'Biaya Langganan Bulanan'}
                    </p>
                    <p className="text-xl font-bold font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C] mt-0.5">
                      {learningMode === 'online' ? (
                        <>
                          Rp 50.000{' '}
                          <span className="text-xs font-normal text-slate-500 dark:text-neutral-400">
                            / bulan
                          </span>
                        </>
                      ) : learningMode === 'offline' ? (
                        <>
                          <span className="text-xs font-semibold line-through text-slate-400 dark:text-neutral-500 mr-2">
                            Rp 200.000
                          </span>
                          Rp 100.000{' '}
                          <span className="text-xs font-normal text-slate-500 dark:text-neutral-400">
                            / bulan
                          </span>
                        </>
                      ) : learningMode === 'vip' ? (
                        <>
                          Rp 250.000{' '}
                          <span className="text-xs font-normal text-slate-500 dark:text-neutral-400">
                            / bulan
                          </span>
                        </>
                      ) : (
                        <span className="text-xs font-sans font-medium text-amber-600 dark:text-amber-400">
                          Pilih program pendaftaran di bagian atas terlebih dahulu
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-4">
                    <div className="text-xs space-y-0.5">
                      <p className="text-slate-500 dark:text-neutral-400">
                        Transfer ke{' '}
                        <strong className="text-[#1E293B] dark:text-white">
                          {PAYMENT_ACCOUNT_INFO.recipient}
                        </strong>
                      </p>
                      <p className="font-mono font-bold text-[#1E293B] dark:text-white tabular-nums">
                        {PAYMENT_ACCOUNT_INFO.bankName} · {PAYMENT_ACCOUNT_INFO.accountNumber}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyAccountNumber}
                      className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-[11px] font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-1.5 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] cursor-pointer shrink-0"
                    >
                      {copiedAccount ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                      <span>
                        Upload Bukti Transfer (JPG / PNG, maks. 5 MB){' '}
                        <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>
                      </span>
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      {!voucherDisabled && (
                        <button
                          type="button"
                          onClick={() => {
                            setUseVoucherInsteadOfTransfer(true);
                            handleClearTransferProof();
                            if (formError) setFormError(null);
                          }}
                          className="text-[11px] font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer"
                        >
                          Punya Kode Voucher Gratis?
                        </button>
                      )}
                      {transferProofDataUrl && (
                        <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          Bukti transfer terunggah ✓
                        </span>
                      )}
                    </div>
                  </div>

                  <input
                    ref={transferInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleTransferProofChange}
                    className="hidden"
                  />

                  {!transferProofDataUrl ? (
                    <button
                      type="button"
                      onClick={() => transferInputRef.current?.click()}
                      className="w-full sm:w-auto h-10 px-4 rounded-xl border border-dashed border-slate-300 dark:border-white/20 bg-slate-50 dark:bg-[#131314] hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-xs font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                      <span>Pilih Gambar Bukti Transfer</span>
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10">
                      <img
                        src={transferProofDataUrl}
                        alt="Pratinjau bukti transfer"
                        className="w-16 h-16 rounded-lg object-cover border border-slate-200 dark:border-white/15 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-[#1E293B] dark:text-white">
                          Bukti Transfer Siap Dikirim
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                          Akan tersimpan bersama data pendaftaran Anda.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => transferInputRef.current?.click()}
                          className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-700 dark:text-neutral-200 cursor-pointer"
                        >
                          Ganti
                        </button>
                        <button
                          type="button"
                          onClick={handleClearTransferProof}
                          aria-label="Hapus bukti transfer"
                          className="h-8 px-2.5 rounded-lg border border-red-200 dark:border-red-500/30 text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {transferProofError && (
                    <p className="text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
                      {transferProofError}
                    </p>
                  )}

                  <p className="text-[11px] sm:text-xs text-slate-600 dark:text-neutral-300 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-500/30 rounded-xl px-3.5 py-2.5 leading-relaxed">
                    Jika upload bukti transfer gagal, silahkan kirim bukti transfer ke WhatsApp{' '}
                    <a
                      href="https://wa.me/6282318639666"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono font-bold text-[#C81E1E] dark:text-[#E5B94C] underline hover:opacity-80"
                    >
                      082318639666
                    </a>
                    .
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Submit Row */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center gap-4 pt-2 ${
            hideBatchAndPc ? 'justify-end' : 'justify-between'
          }`}
        >
          {!hideBatchAndPc && (
            <p className="text-xs text-slate-400 dark:text-neutral-500">
              Profil otomatis mendapatkan No Siswa IDS Lab, dimulai dari Level 0 (Pertemuan 1), dan sinkron ke Panel Mentor.
            </p>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="h-12 px-7 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <span>
              {isSubmitting
                ? hideBatchAndPc
                  ? 'Mendaftar...'
                  : 'Menyimpan...'
                : hideBatchAndPc
                  ? 'Daftar'
                  : 'Simpan & Mulai Belajar'}
            </span>
            {!hideBatchAndPc && !isSubmitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </form>
    </div>
  );
};
