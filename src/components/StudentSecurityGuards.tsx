import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  Coffee,
  Copy,
  Eye,
  KeyRound,
  Lock,
  LogOut,
  Megaphone,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { MENTOR_ACCESS_PIN } from '../data/mockData';
import {
  LabAttentionState,
  StudentRecord,
  VipScreenTimeSettings,
} from '../types/lms';
import { compressTransferProof } from '../utils/imageUtils';
import {
  DAILY_MAX_SCREEN_MINUTES,
  formatRemainingLockDuration,
  MANDATORY_BREAK_LOCK_HOURS,
  ScreenTimeLockKind,
} from '../utils/screenTimeGuard';
import {
  formatSubscriptionDateId,
  StudentSubscriptionState,
  SUBSCRIPTION_BANK_INFO,
} from '../utils/subscription';

interface SubscriptionReminderBannerProps {
  subscription: StudentSubscriptionState;
}

export const SubscriptionReminderBanner: React.FC<
  SubscriptionReminderBannerProps
> = ({ subscription }) => {
  if (subscription.kind !== 'expiring-soon') return null;

  return (
    <div
      role="status"
      className="mb-5 rounded-2xl border border-amber-300/80 dark:border-amber-500/40 bg-amber-50/90 dark:bg-amber-950/35 px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-[#B45309] dark:text-[#FCD34D] shrink-0 mt-0.5" />
        <div className="space-y-0.5 text-xs">
          <p className="font-bold text-[#92400E] dark:text-[#FCD34D]">
            Pengingat Langganan H-{subscription.remainingDays}: Masa Aktif Berakhir{' '}
            {formatSubscriptionDateId(subscription.expiresAtIso)}
          </p>
          <p className="text-[#78350F] dark:text-amber-200/90 leading-relaxed">
            Agar akun tetap aktif setelah masa 30 hari berakhir, lakukan transfer perpanjangan{' '}
            <strong className="font-mono">
              Rp {subscription.monthlyFee.toLocaleString('id-ID')}
            </strong>{' '}
            ke {SUBSCRIPTION_BANK_INFO.bankName} {SUBSCRIPTION_BANK_INFO.accountNumber} a.n.{' '}
            {SUBSCRIPTION_BANK_INFO.recipient} dan konfirmasikan ke Mentor.
          </p>
        </div>
      </div>
      <span className="inline-flex items-center px-3 py-1 rounded-lg bg-amber-200/80 dark:bg-amber-900/60 text-[11px] font-mono font-bold text-[#92400E] dark:text-[#FDE68A] whitespace-nowrap self-start sm:self-center">
        Sisa {subscription.remainingDays} Hari
      </span>
    </div>
  );
};

interface SubscriptionExpiredLockScreenProps {
  student: StudentRecord;
  subscription: StudentSubscriptionState;
  onUploadRenewalProof: (studentId: string, proofDataUrl: string) => void;
  onLogout: () => void;
  onBackToPublic: () => void;
}

export const SubscriptionExpiredLockScreen: React.FC<
  SubscriptionExpiredLockScreenProps
> = ({
  student,
  subscription,
  onUploadRenewalProof,
  onLogout,
  onBackToPublic,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedNow, setUploadedNow] = useState(false);

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard?.writeText(SUBSCRIPTION_BANK_INFO.accountNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleProofFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Pilih file gambar bukti transfer (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Ukuran gambar maksimal 5 MB.');
      return;
    }
    setUploadError(null);
    try {
      const compressed = await compressTransferProof(file);
      onUploadRenewalProof(student.id, compressed);
      setUploadedNow(true);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Gagal memproses bukti transfer.'
      );
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl bg-white dark:bg-[#1E1F20] rounded-2xl border border-red-200/80 dark:border-red-500/30 p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950/50 text-[#B91C1C] dark:text-[#FCA5A5] flex items-center justify-center shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 dark:bg-red-950/60 text-[#B91C1C] dark:text-[#FCA5A5]">
              AKUN NON-AKTIF OTOMATIS
            </span>
            <h1 className="text-xl font-bold text-[#1E293B] dark:text-white">
              Masa Langganan Bulanan Telah Berakhir
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-300 leading-relaxed">
              Masa langganan 30 hari untuk akun <strong>{student.name}</strong> ({student.studentCode}) berakhir pada{' '}
              <strong>{formatSubscriptionDateId(subscription.expiresAtIso)}</strong>. Silakan lakukan perpanjangan agar akun aktif kembali.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 dark:text-neutral-400">
              Mulai Aktif: {formatSubscriptionDateId(subscription.startDateIso)}
            </span>
            <span className="font-mono font-bold text-[#C81E1E] dark:text-[#E5B94C]">
              Rp {subscription.monthlyFee.toLocaleString('id-ID')} / 30 hari
            </span>
          </div>

          <div className="pt-2 border-t border-slate-200/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs space-y-0.5">
              <p className="text-slate-500 dark:text-neutral-400">
                Transfer Perpanjangan ke{' '}
                <strong className="text-[#1E293B] dark:text-white">
                  {SUBSCRIPTION_BANK_INFO.recipient}
                </strong>
              </p>
              <p className="font-mono font-bold text-[#1E293B] dark:text-white">
                {SUBSCRIPTION_BANK_INFO.bankName} · {SUBSCRIPTION_BANK_INFO.accountNumber}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyAccount}
              className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? (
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
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleProofFileChange}
            className="hidden"
          />

          {uploadedNow ? (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-500/30 p-3.5 text-xs text-emerald-800 dark:text-emerald-200">
              <strong>Bukti transfer perpanjangan berhasil dikirim ✓</strong>{' '}
              Mentor akan memeriksa bukti transfer dan mengaktifkan langganan 30 hari berikutnya.
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-11 px-4 rounded-xl border border-dashed border-slate-300 dark:border-white/20 bg-slate-50 dark:bg-[#131314] hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-xs font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
              <span>Upload Bukti Transfer Perpanjangan</span>
            </button>
          )}

          {uploadError && (
            <p className="text-xs text-[#B91C1C] dark:text-[#FCA5A5]">{uploadError}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/10">
          <button
            type="button"
            onClick={onBackToPublic}
            className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-600 dark:text-neutral-300 cursor-pointer"
          >
            Kembali ke Home
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="h-10 px-4 rounded-xl bg-slate-900 dark:bg-white/10 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface ScreenTimeStatusAndOverlayProps {
  activeMinutes: number;
  continuousMinutes?: number;
  activeReminderMilestone: number | null;
  lockedUntilMs: number | null;
  lockKind?: ScreenTimeLockKind | null;
  vipPolicy?: VipScreenTimeSettings | null;
  nowMs: number;
  onDismissReminder: (milestoneMinutes: number) => void;
  onMentorUnlock: () => void;
  onLogout: () => void;
}

export const ScreenTimeStatusAndOverlay: React.FC<
  ScreenTimeStatusAndOverlayProps
> = ({
  activeMinutes,
  continuousMinutes = activeMinutes,
  activeReminderMilestone,
  lockedUntilMs,
  lockKind = 'daily-limit',
  vipPolicy = null,
  nowMs,
  onDismissReminder,
  onMentorUnlock,
  onLogout,
}) => {
  const [mentorUnlockOpen, setMentorUnlockOpen] = useState(false);
  const [mentorPin, setMentorPin] = useState('');
  const [mentorPinError, setMentorPinError] = useState<string | null>(null);

  const isVipPolicyActive = Boolean(vipPolicy && vipPolicy.enabled);
  const isVipDisabledByOwner = Boolean(vipPolicy && !vipPolicy.enabled);
  const dailyCapMinutes = isVipPolicyActive
    ? vipPolicy!.dailyMaxMinutes
    : DAILY_MAX_SCREEN_MINUTES;
  const workBlockMinutes = isVipPolicyActive ? vipPolicy!.workBlockMinutes : 0;
  const mandatoryBreakMinutes = isVipPolicyActive
    ? vipPolicy!.mandatoryBreakMinutes
    : 0;
  const hasHourlyCycle = workBlockMinutes > 0 && mandatoryBreakMinutes > 0;

  const isLocked =
    !isVipDisabledByOwner && lockedUntilMs !== null && nowMs < lockedUntilMs;
  const isHourlyBreakLock = isLocked && lockKind === 'hourly-break';
  const remainingLockMs = isLocked ? lockedUntilMs - nowMs : 0;

  const handleMentorUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mentorPin.trim() !== MENTOR_ACCESS_PIN) {
      setMentorPinError('PIN Mentor salah. Minta Mentor memasukkan 6 digit PIN.');
      return;
    }
    setMentorPin('');
    setMentorPinError(null);
    setMentorUnlockOpen(false);
    onMentorUnlock();
  };

  return (
    <>
      {/* Compact Screen Time Meter */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-neutral-400">
        {isVipDisabledByOwner ? (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
            <span>
              Screen Time Rumah (Accel VIP):{' '}
              <strong className="font-mono tabular-nums text-[#1E293B] dark:text-white">
                {activeMinutes} menit
              </strong>{' '}
              <span className="text-slate-400">(Timer jeda otomatis nonaktif)</span>
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {hasHourlyCycle && (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200">
                <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>
                  Sesi Online VIP:{' '}
                  <strong className="font-mono tabular-nums">
                    {continuousMinutes} / {workBlockMinutes} menit
                  </strong>{' '}
                  · Jeda wajib{' '}
                  <strong className="font-mono">{mandatoryBreakMinutes} mnt</strong>
                </span>
              </div>
            )}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10">
              <Eye className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>
                Keamanan Screen Time (Standar WHO/AAP):{' '}
                <strong className="font-mono tabular-nums text-[#1E293B] dark:text-white">
                  {activeMinutes} / {dailyCapMinutes} menit/hari
                </strong>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Break Reminder Banner (20-20-20 AOA for VIP or 45/90 min for Standard) */}
      {activeReminderMilestone !== null && !isLocked && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-sky-300/80 dark:border-sky-500/40 bg-sky-50 dark:bg-sky-950/40 px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <Coffee className="w-5 h-5 text-sky-600 dark:text-sky-300 shrink-0 mt-0.5" />
            <div className="space-y-0.5 text-xs">
              <p className="font-bold text-sky-900 dark:text-sky-100">
                Waktunya Break Mata Sejenak ({activeReminderMilestone} Menit · Aturan 20-20-20 AOA/WHO)
              </p>
              <p className="text-sky-800/90 dark:text-sky-200/90 leading-relaxed">
                Alihkan pandangan ke objek sejauh 6 meter selama 20 detik, minum air putih, dan regangkan bahu.{' '}
                {hasHourlyCycle
                  ? `Tersisa ${Math.max(1, workBlockMinutes - continuousMinutes)} menit sebelum jeda wajib ${mandatoryBreakMinutes} menit agar mata dan postur tetap sehat.`
                  : activeReminderMilestone >= 90
                    ? `Tersisa ${Math.max(1, dailyCapMinutes - activeMinutes)} menit sebelum sistem terkunci istirahat wajib ${MANDATORY_BREAK_LOCK_HOURS} jam.`
                    : 'Menjaga kesehatan mata membuat belajar dari rumah tetap fokus.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onDismissReminder(activeReminderMilestone)}
            className="h-9 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold whitespace-nowrap cursor-pointer self-start sm:self-center"
          >
            Saya Sudah Break → Lanjut
          </button>
        </div>
      )}

      {/* Mandatory Screen Time Lock Overlay */}
      {isLocked && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="screen-time-lock-title"
        >
          <div className="w-full max-w-lg bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/15 p-6 sm:p-8 space-y-6 shadow-2xl text-center">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-950/50 text-[#B45309] dark:text-[#E5B94C] flex items-center justify-center mx-auto">
              <Clock className="w-7 h-7" />
            </div>

            {isHourlyBreakLock ? (
              <div className="space-y-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                  JEDA WAJIB {mandatoryBreakMinutes} MENIT · STANDAR INTERNASIONAL (WHO &amp; AAP)
                </span>
                <h2
                  id="screen-time-lock-title"
                  className="text-xl sm:text-2xl font-bold text-[#1E293B] dark:text-white"
                >
                  Waktunya Istirahat Sejenak ({mandatoryBreakMinutes} Menit)
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-300 leading-relaxed">
                  Hebat! Anda sudah belajar aktif selama <strong>{workBlockMinutes} menit</strong>. Sesuai standar kesehatan layar internasional untuk belajar di rumah, layar dijeda otomatis selama <strong>{mandatoryBreakMinutes} menit</strong>. Berdiri, minum air putih, dan istirahatkan mata jauh dari layar sebelum lanjut sesi berikutnya.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950/60 text-[#92400E] dark:text-[#FCD34D]">
                  PROTEKSI SCREEN TIME INTERNASIONAL (WHO &amp; AAP)
                </span>
                <h2
                  id="screen-time-lock-title"
                  className="text-xl sm:text-2xl font-bold text-[#1E293B] dark:text-white"
                >
                  Waktunya Istirahat Layar ({MANDATORY_BREAK_LOCK_HOURS} Jam)
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-300 leading-relaxed">
                  Anda telah mencapai batas aman pemakaian layar harian ({dailyCapMinutes} menit). Untuk melindungi kesehatan mata, postur tubuh, dan kualitas istirahat sesuai standar internasional WHO &amp; AAP, sistem dikunci otomatis selama <strong>{MANDATORY_BREAK_LOCK_HOURS} jam</strong>.
                </p>
              </div>
            )}

            <div className="rounded-2xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 py-4 px-5 space-y-1">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 dark:text-neutral-500">
                {isHourlyBreakLock
                  ? 'Sesi Berikutnya Terbuka Otomatis Dalam'
                  : 'Sistem Dapat Digunakan Kembali Dalam'}
              </p>
              <p className="text-3xl sm:text-4xl font-mono font-bold tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
                {formatRemainingLockDuration(remainingLockMs)}
              </p>
            </div>

            {!mentorUnlockOpen ? (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onLogout}
                  className="h-10 px-5 rounded-xl bg-slate-900 dark:bg-white/10 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar &amp; Istirahat</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMentorUnlockOpen(true)}
                  className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Buka Kunci Mentor / Orang Tua</span>
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleMentorUnlockSubmit}
                className="p-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 space-y-3 text-left"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-neutral-300">
                  <span>Masukkan PIN Mentor (6 Digit)</span>
                  <button
                    type="button"
                    onClick={() => {
                      setMentorUnlockOpen(false);
                      setMentorPinError(null);
                    }}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
                {mentorPinError && (
                  <p className="text-xs text-[#B91C1C] dark:text-[#FCA5A5] inline-flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    <span>{mentorPinError}</span>
                  </p>
                )}
                <div className="flex gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={mentorPin}
                    onChange={(e) => {
                      setMentorPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                      if (mentorPinError) setMentorPinError(null);
                    }}
                    placeholder="PIN Mentor"
                    className="flex-1 h-9 px-3 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-xs font-mono tracking-widest text-[#1E293B] dark:text-white"
                  />
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-lg bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] text-xs font-semibold cursor-pointer"
                  >
                    Buka
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};

interface StudentAttentionOverlayProps {
  attention: LabAttentionState;
}

function playAttentionChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [587.33, 880]; // D5 -> A5 gentle classroom chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.45);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 1200);
  } catch {
    // Ignore Web Audio restrictions when user hasn't interacted yet
  }
}

export const StudentAttentionOverlay: React.FC<StudentAttentionOverlayProps> = ({
  attention,
}) => {
  const prevActiveRef = useRef(false);

  useEffect(() => {
    if (attention.active && !prevActiveRef.current) {
      playAttentionChime();
    }
    prevActiveRef.current = attention.active;
  }, [attention.active]);

  if (!attention.active) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/88 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="mentor-attention-title"
      aria-describedby="mentor-attention-message"
    >
      <div className="w-full max-w-xl bg-white dark:bg-[#1E1F20] rounded-3xl border-2 border-[#C81E1E]/70 dark:border-[#E5B94C]/80 p-7 sm:p-9 shadow-2xl text-center space-y-6">
        <div className="relative w-16 h-16 rounded-2xl bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center mx-auto">
          <span className="absolute inset-0 rounded-2xl border border-[#C81E1E]/40 dark:border-[#E5B94C]/50 animate-ping opacity-35" />
          <Megaphone className="w-8 h-8 relative" />
        </div>

        <div className="space-y-2.5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] border border-[#C81E1E]/25 dark:border-[#E5B94C]/35">
            <span className="w-2 h-2 rounded-full bg-[#C81E1E] dark:bg-[#E5B94C] animate-pulse" />
            <span>Mentor Attention · Live Pause</span>
          </span>

          <h2
            id="mentor-attention-title"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white"
          >
            Please Pause &amp; Pay Attention
          </h2>
        </div>

        <div className="rounded-2xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 px-5 py-4">
          <p
            id="mentor-attention-message"
            className="text-sm sm:text-base font-medium text-[#1E293B] dark:text-neutral-100 leading-relaxed"
          >
            {attention.message}
          </p>
        </div>

        <div className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-500/30 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span>
            Your work is safely paused and will resume automatically once the Mentor ends Attention mode.
          </span>
        </div>
      </div>
    </div>
  );
};
