import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  FolderLock,
  FolderPlus,
  HardDrive,
  Lock,
  Mail,
  Paperclip,
  Presentation,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Table2,
  Trash2,
  Upload,
  Users,
  Video,
  X,
} from 'lucide-react';
import {
  LEVEL2_MODULE_SPECS,
  P21_SHARE_CASES,
} from '../data/level2ModulesData';
import { Level2ModuleKind } from '../types/lms';
import {
  Level2WorkspaceLab,
  WORKSPACE_MODULE_KINDS,
  computeWorkspaceModuleProgress,
} from './Level2WorkspaceModules';
import { Level2ConceptBridgePanel } from '../features/foundation/Level2ConceptBridgePanel';
import { useFeatureFlags } from '../config/featureFlags';

export interface Level2TaskProgressState {
  scenarioAnswers: Record<string, number>;
  /** P17 Passphrase & 2FA tester */
  samplePassphrase: string;
  twoFactorEnabled: boolean;
  /** P18 Unified Guided Email & Attachment practice */
  p18RecipientEmail: string;
  p18Subject: string;
  p18Body: string;
  p18AttachmentName: string;
  p18AttachmentSizeLabel: string;
  p18GmailConfirmed: boolean;
  /** P20 Google Drive interactive exploration & guided real Drive practice state */
  p20VisitedShared: boolean;
  p20CreatedFolder: string;
  p20UploadedFileName: string;
  p20UploadedFileSize: string;
  p20ReportRestored: boolean;
  p20TrashEmptied: boolean;
  p20RealDriveLink: string;
  p20GuidedConfirmed: boolean;
  /** P21 Share role map: caseId -> role */
  shareRoles: Record<string, string>;
  /** P22 Google Docs light collaboration */
  p22OpenedApp: boolean;
  p22SharedCollab: boolean;
  p22SuggestingOn: boolean;
  p22CommentMention: string;
  p22VersionRestored: boolean;
  p22RealLink: string;
  p22GuidedConfirmed: boolean;
  /** P23 Google Workspace 9-dot & Google Docs basics */
  p23OpenedApp: boolean;
  p23FileName: string;
  p23FolderSaved: boolean;
  p23BodyText: string;
  p23SharedMode: string;
  p23RealLink: string;
  p23GuidedConfirmed: boolean;
  /** P24 Google Sheets basics */
  p24OpenedApp: boolean;
  p24FileName: string;
  cellTypes: Record<string, string>;
  freezeRowEnabled: boolean;
  p24SharedDone: boolean;
  p24RealLink: string;
  p24GuidedConfirmed: boolean;
  /** P25 Google Sheets light formula (=SUM) */
  p25FileName: string;
  p25RowFormulaDone: boolean;
  p25SumFormulaDone: boolean;
  p25SharedDone: boolean;
  p25RealLink: string;
  p25GuidedConfirmed: boolean;
  /** P26 Google Slides basics */
  p26OpenedApp: boolean;
  p26FileName: string;
  p26Theme: string;
  p26SlideTitle: string;
  p26SlidePoint: string;
  p26SharedDone: boolean;
  p26RealLink: string;
  p26GuidedConfirmed: boolean;
  /** P27 Google Forms basics */
  p27OpenedApp: boolean;
  p27FileName: string;
  formTypes: Record<string, string>;
  p27RequiredOn: boolean;
  p27SentDone: boolean;
  p27RealLink: string;
  p27GuidedConfirmed: boolean;
  /** P28 Google Forms Responses & Link to Sheets */
  p28ResponsesViewed: boolean;
  p28ValidationOn: boolean;
  p28LinkedSheetName: string;
  p28SharedDone: boolean;
  p28RealLink: string;
  p28GuidedConfirmed: boolean;
  /** P29 Google Calendar basics */
  p29OpenedApp: boolean;
  p29EventTitle: string;
  p29ReminderSet: boolean;
  p29GuestEmail: string;
  p29SentDone: boolean;
  p29RealLink: string;
  p29GuidedConfirmed: boolean;
  /** P30 Google Meet basics */
  p30OpenedApp: boolean;
  p30CopiedLink: boolean;
  p30MicTested: boolean;
  p30CamTested: boolean;
  p30PresentMode: string;
  p30ChatSent: string;
  p30SignedLink: string;
  p30GuidedConfirmed: boolean;
  /** P31 Integrated light folder & Gmail send */
  p31RenamedFiles: string[];
  p31MovedFolder: boolean;
  p31ShareViewer: boolean;
  p31EmailPrepared: boolean;
  p31RealLink: string;
  p31GuidedConfirmed: boolean;
  /** P32 Level 2 final basics check */
  p32Launched9Dot: boolean;
  p32RenameChecked: boolean;
  p32SafeShareChecked: boolean;
  p32SignedOut: boolean;
  p32RealLink: string;
  p32GuidedConfirmed: boolean;
}

export const EMPTY_LEVEL2_TASK_STATE: Level2TaskProgressState = {
  scenarioAnswers: {},
  samplePassphrase: '',
  twoFactorEnabled: false,
  p18RecipientEmail: '',
  p18Subject: '',
  p18Body: '',
  p18AttachmentName: '',
  p18AttachmentSizeLabel: '',
  p18GmailConfirmed: false,
  p20VisitedShared: false,
  p20CreatedFolder: '',
  p20UploadedFileName: '',
  p20UploadedFileSize: '',
  p20ReportRestored: false,
  p20TrashEmptied: false,
  p20RealDriveLink: '',
  p20GuidedConfirmed: false,
  shareRoles: {},
  p22OpenedApp: false,
  p22SharedCollab: false,
  p22SuggestingOn: false,
  p22CommentMention: '',
  p22VersionRestored: false,
  p22RealLink: '',
  p22GuidedConfirmed: false,
  p23OpenedApp: false,
  p23FileName: '',
  p23FolderSaved: false,
  p23BodyText: '',
  p23SharedMode: '',
  p23RealLink: '',
  p23GuidedConfirmed: false,
  p24OpenedApp: false,
  p24FileName: '',
  cellTypes: {},
  freezeRowEnabled: false,
  p24SharedDone: false,
  p24RealLink: '',
  p24GuidedConfirmed: false,
  p25FileName: '',
  p25RowFormulaDone: false,
  p25SumFormulaDone: false,
  p25SharedDone: false,
  p25RealLink: '',
  p25GuidedConfirmed: false,
  p26OpenedApp: false,
  p26FileName: '',
  p26Theme: 'clean',
  p26SlideTitle: '',
  p26SlidePoint: '',
  p26SharedDone: false,
  p26RealLink: '',
  p26GuidedConfirmed: false,
  p27OpenedApp: false,
  p27FileName: '',
  formTypes: {},
  p27RequiredOn: false,
  p27SentDone: false,
  p27RealLink: '',
  p27GuidedConfirmed: false,
  p28ResponsesViewed: false,
  p28ValidationOn: false,
  p28LinkedSheetName: '',
  p28SharedDone: false,
  p28RealLink: '',
  p28GuidedConfirmed: false,
  p29OpenedApp: false,
  p29EventTitle: '',
  p29ReminderSet: false,
  p29GuestEmail: '',
  p29SentDone: false,
  p29RealLink: '',
  p29GuidedConfirmed: false,
  p30OpenedApp: false,
  p30CopiedLink: false,
  p30MicTested: false,
  p30CamTested: false,
  p30PresentMode: '',
  p30ChatSent: '',
  p30SignedLink: '',
  p30GuidedConfirmed: false,
  p31RenamedFiles: [],
  p31MovedFolder: false,
  p31ShareViewer: false,
  p31EmailPrepared: false,
  p31RealLink: '',
  p31GuidedConfirmed: false,
  p32Launched9Dot: false,
  p32RenameChecked: false,
  p32SafeShareChecked: false,
  p32SignedOut: false,
  p32RealLink: '',
  p32GuidedConfirmed: false,
};

const ICON_BY_KIND: Record<
  Level2ModuleKind,
  React.ComponentType<{ className?: string }>
> = {
  'p17-security': ShieldCheck,
  'p18-gmail-filter': Mail,
  'p19-email-etiquette': Mail,
  'p20-drive-cloud': FolderLock,
  'p21-drive-share': Lock,
  'p22-docs-collab': FileText,
  'p23-docs-format': FileText,
  'p24-sheets-basics': Table2,
  'p25-sheets-formula': Table2,
  'p26-slides-master': Presentation,
  'p27-forms-types': ClipboardList,
  'p28-forms-logic': ClipboardList,
  'p29-calendar': Calendar,
  'p30-meet': Video,
  'p31-event-flow': Sparkles,
  'p32-final-audit': ShieldCheck,
};

function isStrongPassphrase(pwd: string): boolean {
  return (
    pwd.length >= 12 &&
    /[A-Z]/.test(pwd) &&
    /[a-z]/.test(pwd) &&
    /[0-9]/.test(pwd) &&
    /[^A-Za-z0-9\s]/.test(pwd)
  );
}

/** Evaluates interactive + scenario completion for any Level 2 module (P17..P32). */
export function computeLevel2TaskProgress(
  kind: Level2ModuleKind,
  state?: Partial<Level2TaskProgressState>
) {
  const s: Level2TaskProgressState = {
    ...EMPTY_LEVEL2_TASK_STATE,
    ...(state ?? {}),
  };
  const spec = LEVEL2_MODULE_SPECS[kind];
  const scenarioCorrectCount = spec.scenarios.filter(
    (sc) => s.scenarioAnswers[sc.id] === sc.correctIndex
  ).length;
  const scenariosDone = scenarioCorrectCount === spec.scenarios.length;

  let interactiveDone = true;
  let interactiveProgressLabel = '';

  if (kind === 'p17-security') {
    const pwdOk = isStrongPassphrase(s.samplePassphrase);
    interactiveDone = pwdOk && s.twoFactorEnabled;
    interactiveProgressLabel = interactiveDone
      ? 'Passphrase Kuat + 2FA Aktif'
      : `Uji Sandi & 2FA (${(pwdOk ? 1 : 0) + (s.twoFactorEnabled ? 1 : 0)}/2)`;
  } else if (kind === 'p18-gmail-filter') {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      s.p18RecipientEmail.trim()
    );
    const subjectOk = s.p18Subject.trim().length >= 5;
    const bodyOk = s.p18Body.trim().length >= 15;
    const attachmentOk = s.p18AttachmentName.trim().length > 0;
    const doneSteps =
      (emailOk ? 1 : 0) +
      (subjectOk ? 1 : 0) +
      (bodyOk ? 1 : 0) +
      (attachmentOk ? 1 : 0) +
      (s.p18GmailConfirmed ? 1 : 0);
    interactiveDone = doneSteps === 5;
    interactiveProgressLabel = `Panduan Email + Lampiran: ${doneSteps}/5 Langkah`;
    return {
      spec,
      scenarioCorrectCount: 0,
      scenarioTotal: 0,
      scenariosDone: true,
      interactiveDone,
      interactiveProgressLabel,
      totalUnits: 5,
      doneUnits: doneSteps,
      pct: Math.round((doneSteps / 5) * 100),
      canSubmit: interactiveDone,
    };
  } else if (kind === 'p20-drive-cloud') {
    const task1Ok =
      s.p20VisitedShared && s.p20CreatedFolder.trim().length >= 2;
    const task2Ok = s.p20UploadedFileName.trim().length > 0;
    const task3Ok = s.p20ReportRestored;
    const task4Ok = s.p20ReportRestored && s.p20TrashEmptied;
    const simTasks =
      (task1Ok ? 1 : 0) +
      (task2Ok ? 1 : 0) +
      (task3Ok ? 1 : 0) +
      (task4Ok ? 1 : 0);
    const guidedOk = s.p20GuidedConfirmed;
    const doneTasks = simTasks + (guidedOk ? 1 : 0);
    interactiveDone = simTasks === 4 && guidedOk;
    interactiveProgressLabel = `Simulasi ${simTasks}/4 · Terbimbing ${guidedOk ? '1/1' : '0/1'}`;
    return {
      spec,
      scenarioCorrectCount: 0,
      scenarioTotal: 0,
      scenariosDone: true,
      interactiveDone,
      interactiveProgressLabel,
      totalUnits: 5,
      doneUnits: doneTasks,
      pct: Math.round((doneTasks / 5) * 100),
      canSubmit: interactiveDone,
    };
  } else if (kind === 'p21-drive-share') {
    const okCount = P21_SHARE_CASES.filter(
      (c) => s.shareRoles[c.id] === c.expectedRole
    ).length;
    interactiveDone = okCount === P21_SHARE_CASES.length;
    interactiveProgressLabel = `Hak Akses: ${okCount}/${P21_SHARE_CASES.length}`;
  } else if (WORKSPACE_MODULE_KINDS.has(kind)) {
    const ws = computeWorkspaceModuleProgress(kind, s);
    if (ws) {
      const simTasks = ws.missions.filter((m) => m.ok).length;
      const guidedOk = ws.guidedConfirmed;
      const doneTasks = simTasks + (guidedOk ? 1 : 0);
      const total = ws.missions.length + 1;
      interactiveDone = simTasks === ws.missions.length && guidedOk;
      interactiveProgressLabel = `Simulasi ${simTasks}/${ws.missions.length} · Terbimbing ${guidedOk ? '1/1' : '0/1'}`;
      return {
        spec,
        scenarioCorrectCount: 0,
        scenarioTotal: 0,
        scenariosDone: true,
        interactiveDone,
        interactiveProgressLabel,
        totalUnits: total,
        doneUnits: doneTasks,
        pct: Math.round((doneTasks / total) * 100),
        canSubmit: interactiveDone,
      };
    }
  }

  const totalUnits =
    spec.scenarios.length + (interactiveProgressLabel ? 1 : 0);
  const doneUnits =
    scenarioCorrectCount +
    (interactiveProgressLabel && interactiveDone ? 1 : 0);
  const pct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;

  return {
    spec,
    scenarioCorrectCount,
    scenarioTotal: spec.scenarios.length,
    scenariosDone,
    interactiveDone,
    interactiveProgressLabel,
    totalUnits,
    doneUnits,
    pct,
    canSubmit: scenariosDone && interactiveDone,
  };
}

interface Level2PracticeModalProps {
  kind: Level2ModuleKind;
  batchMates?: Array<{ name: string; email: string }>;
  progressState: Level2TaskProgressState;
  isAlreadySubmitted: boolean;
  foundationHelpEnabled?: boolean;
  onUpdateState: (
    updater: (prev: Level2TaskProgressState) => Level2TaskProgressState
  ) => void;
  onSubmitComplete: (summaryText: string) => void;
  onClose: () => void;
}

export const Level2PracticeModal: React.FC<Level2PracticeModalProps> = ({
  kind,
  batchMates,
  progressState,
  isAlreadySubmitted,
  foundationHelpEnabled,
  onUpdateState,
  onSubmitComplete,
  onClose,
}) => {
  const { foundationHelp } = useFeatureFlags();
  const showFoundationHelp = foundationHelpEnabled ?? foundationHelp;
  const [p17OtpSent, setP17OtpSent] = useState(false);
  const [p17DummyOtp, setP17DummyOtp] = useState('482915');
  const [p17OtpInput, setP17OtpInput] = useState('');
  const [p17OtpError, setP17OtpError] = useState<string | null>(null);
  const [p20DriveTab, setP20DriveTab] = useState<
    'mydrive' | 'shared' | 'trash'
  >('mydrive');
  const [p20AddingFolder, setP20AddingFolder] = useState(false);
  const [p20FolderDraft, setP20FolderDraft] = useState('2026_Arsip_Saya');
  const [p20Notice, setP20Notice] = useState<string | null>(null);

  const handleRequestDummyOtp = () => {
    const randomOtp = String(Math.floor(100000 + Math.random() * 900000));
    setP17DummyOtp(randomOtp);
    setP17OtpSent(true);
    setP17OtpInput('');
    setP17OtpError(null);
  };

  const handleVerifyDummyOtp = (codeToCheck: string) => {
    const clean = codeToCheck.replace(/\D/g, '').slice(0, 6);
    if (clean === p17DummyOtp) {
      setP17OtpError(null);
      onUpdateState((prev) => ({
        ...prev,
        twoFactorEnabled: true,
      }));
    } else {
      setP17OtpError(
        `Kode OTP belum cocok. Masukkan 6 digit kode dummy: ${p17DummyOtp}`
      );
    }
  };

  const metrics = computeLevel2TaskProgress(kind, progressState);
  const { spec } = metrics;
  const HeaderIcon = ICON_BY_KIND[kind];

  const renderInteractiveSandbox = () => {
    if (kind === 'p17-security') {
      const pwd = progressState.samplePassphrase;
      const checks = [
        { label: 'Minimal 12 karakter', ok: pwd.length >= 12 },
        { label: 'Huruf besar & kecil', ok: /[A-Z]/.test(pwd) && /[a-z]/.test(pwd) },
        { label: 'Mengandung angka', ok: /[0-9]/.test(pwd) },
        { label: 'Mengandung simbol (!@#$*)', ok: /[^A-Za-z0-9\s]/.test(pwd) },
      ];
      return (
        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
          <div
            role="note"
            className="rounded-xl border border-red-300/80 dark:border-red-500/40 bg-red-50/80 dark:bg-red-950/30 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-[#991B1B] dark:text-[#FCA5A5] font-semibold"
          >
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Latihan saja — jangan masukkan kata sandi asli, PIN, atau kode OTP dari ponselmu! Frasa sandi latihan tidak disimpan ke catatan nilai.
            </span>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
              Simulator Keamanan Akun: Buat Frasa Sandi Kuat &amp; Aktifkan 2FA
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Susun contoh kata sandi latihan memakai karakter fiktif hingga seluruh syarat hijau, lalu aktifkan simulasi 2FA memakai kode OTP latihan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-4 items-start">
            <div className="space-y-2.5">
              <input
                type="text"
                value={pwd}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    samplePassphrase: e.target.value,
                  }))
                }
                placeholder="Contoh latihan: Kucing#Biru2026!Lab"
                className="w-full h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] px-3.5 font-mono text-xs text-[#1E293B] dark:text-white"
              />
              <div className="grid grid-cols-2 gap-1.5">
                {checks.map((ck) => (
                  <span
                    key={ck.label}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border flex items-center gap-1.5 ${
                      ck.ok
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                        : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-slate-500 dark:text-neutral-400'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    <span>{ck.label}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-4 space-y-2.5">
              <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                Verifikasi 2 Langkah (2FA · Simulasi OTP)
              </p>
              <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                Wajib aktif agar pencuri sandi tidak bisa masuk ke akun tanpa kode OTP verifikasi dari HP Anda.
              </p>

              {progressState.twoFactorEnabled ? (
                <div className="rounded-lg bg-emerald-600 text-white px-3 py-2 text-xs font-semibold flex items-center justify-between gap-2">
                  <span>✓ 2FA Selesai &amp; Aktif (OTP Terverifikasi)</span>
                </div>
              ) : !p17OtpSent ? (
                <button
                  type="button"
                  onClick={handleRequestDummyOtp}
                  className="w-full h-9 rounded-lg text-xs font-semibold cursor-pointer transition-colors bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314]"
                >
                  Aktifkan Simulasi 2FA (Kirim Dummy OTP)
                </button>
              ) : (
                <div className="space-y-2.5 pt-1">
                  <div className="rounded-lg border border-amber-400/50 dark:border-[#E5B94C]/40 bg-amber-50/75 dark:bg-amber-950/25 p-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-[#E5B94C]">
                        SMS / Authenticator Dummy
                      </span>
                      <button
                        type="button"
                        onClick={handleRequestDummyOtp}
                        className="text-[10px] font-semibold text-amber-700 dark:text-[#E5B94C] hover:underline cursor-pointer"
                      >
                        Kirim Ulang
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-700 dark:text-neutral-200">
                      Kode OTP 2FA Anda:{' '}
                      <strong className="font-mono text-sm tracking-widest text-[#C81E1E] dark:text-[#E5B94C]">
                        {p17DummyOtp}
                      </strong>
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={p17OtpInput}
                      onChange={(e) => {
                        const clean = e.target.value
                          .replace(/\D/g, '')
                          .slice(0, 6);
                        setP17OtpInput(clean);
                        setP17OtpError(null);
                        if (clean === p17DummyOtp) {
                          onUpdateState((prev) => ({
                            ...prev,
                            twoFactorEnabled: true,
                          }));
                        }
                      }}
                      placeholder="Masukkan 6 digit OTP..."
                      className="flex-1 min-w-0 h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] px-3 font-mono text-xs tracking-widest text-[#1E293B] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/40 dark:focus:ring-[#E5B94C]/50"
                    />
                    <button
                      type="button"
                      onClick={() => handleVerifyDummyOtp(p17OtpInput)}
                      className="h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer shrink-0"
                    >
                      Verifikasi
                    </button>
                  </div>

                  {p17OtpError && (
                    <p className="text-[11px] font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
                      {p17OtpError}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    if (kind === 'p18-gmail-filter') {
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        progressState.p18RecipientEmail.trim()
      );
      const subjectValid = progressState.p18Subject.trim().length >= 5;
      const bodyValid = progressState.p18Body.trim().length >= 15;
      const attachmentValid =
        progressState.p18AttachmentName.trim().length > 0;
      const peerContacts = [
        {
          name: 'Kotak Latihan Terkelola Mentor (Disarankan Percobaan Awal)',
          email: 'mentor.latihan@idslab.sch.id',
          isManagedLabTarget: true,
        },
        ...(batchMates && batchMates.length > 0
          ? batchMates.map((m) => ({ ...m, isManagedLabTarget: false }))
          : [
              {
                name: 'Penerima Latihan Kelas 1 (Fiktif)',
                email: 'latihan.kelas1@idslab.sch.id',
                isManagedLabTarget: true,
              },
            ]),
      ];
      const precheckReady =
        emailValid && subjectValid && bodyValid && attachmentValid;
      const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        progressState.p18RecipientEmail.trim()
      )}&su=${encodeURIComponent(
        progressState.p18Subject.trim()
      )}&body=${encodeURIComponent(progressState.p18Body.trim())}`;

      return (
        <div className="space-y-4">
          {/* 1. Panduan Terbimbing Langkah Pengiriman Email + Lampiran */}
          <section className="rounded-2xl border border-amber-400/50 dark:border-[#E5B94C]/40 bg-amber-50/70 dark:bg-amber-950/20 p-4 sm:p-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs sm:text-sm font-bold text-amber-900 dark:text-[#E5B94C]">
                Panduan Tugas Terbimbing: Mengirim Email + Lampiran ke Teman 1 Batch
              </p>
              <span className="px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-[#E5B94C] text-[10px] font-semibold">
                Dibimbing Mentor
              </span>
            </div>
            <ol className="space-y-1 text-xs text-slate-700 dark:text-neutral-200 list-decimal list-inside leading-relaxed">
              <li>
                Pilih atau isi alamat email <strong>teman 1 batch</strong> pada kolom <strong>Kepada (To)</strong>.
              </li>
              <li>
                Tulis <strong>Subjek</strong> email yang jelas dan <strong>Isi Pesan</strong> formal (salam pembuka, keterangan file terlampir, &amp; nama pengirim).
              </li>
              <li>
                Sertakan <strong>Lampiran File</strong> (Attachment) — klik pilih file dari komputer atau gunakan berkas latihan PDF di bawah.
              </li>
              <li>
                Klik <strong>Buka Gmail Compose</strong> untuk mengirim pesan asli beserta lampiran ke teman 1 batch Anda sambil <strong>dipandu Mentor</strong>, lalu centang konfirmasi selesai.
              </li>
            </ol>
          </section>

          {/* 2. Draf Komposisi & Lampiran Email ke Teman 1 Batch */}
          <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-4 sm:p-5 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-neutral-300">
                <Users className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                <span>Pilih Penerima Email (Teman 1 Batch):</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {peerContacts.map((peer) => {
                  const selected =
                    progressState.p18RecipientEmail.trim().toLowerCase() ===
                    peer.email.toLowerCase();
                  return (
                    <button
                      key={peer.email}
                      type="button"
                      onClick={() =>
                        onUpdateState((prev) => ({
                          ...prev,
                          p18RecipientEmail: peer.email,
                        }))
                      }
                      className={`px-3 py-1.5 rounded-xl border text-left text-[11px] transition-colors cursor-pointer ${
                        selected
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white dark:bg-[#1E1F20] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15 hover:border-[#C81E1E] dark:hover:border-[#E5B94C]'
                      }`}
                    >
                      <span className="font-semibold block">{peer.name}</span>
                      <span className="font-mono text-[10px] opacity-85">
                        {peer.email}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-neutral-300">
                  <span>1. Kepada (To):</span>
                  {emailValid && (
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Valid ✓
                    </span>
                  )}
                </label>
                <input
                  type="email"
                  value={progressState.p18RecipientEmail}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      p18RecipientEmail: e.target.value,
                    }))
                  }
                  placeholder="Ketik atau pilih email teman 1 batch..."
                  className="w-full h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] px-3.5 font-mono text-xs text-[#1E293B] dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-neutral-300">
                  <span>2. Subjek (Subject):</span>
                  {subjectValid && (
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Jelas ✓
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={progressState.p18Subject}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      p18Subject: e.target.value,
                    }))
                  }
                  placeholder="Contoh: [Tugas IDS L2] Kirim Berkas PDF – Nama"
                  className="w-full h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] px-3.5 text-xs text-[#1E293B] dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-neutral-300">
                <span>3. Isi Pesan Email (Salam, Pengantar Lampiran &amp; Penutup):</span>
                {bodyValid && (
                  <span className="text-emerald-600 dark:text-emerald-400">
                    Siap ✓
                  </span>
                )}
              </label>
              <textarea
                rows={3}
                value={progressState.p18Body}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    p18Body: e.target.value,
                  }))
                }
                placeholder="Contoh: Halo teman satu batch, bersama email ini saya lampirkan berkas tugas PDF untuk latihan pengiriman file. Terima kasih."
                className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] p-3 text-xs text-[#1E293B] dark:text-white resize-none"
              />
            </div>

            {/* 4. Lampiran File (Attachment) */}
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                  <span>4. Lampiran Berkas (Attachment):</span>
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-[11px] font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer">
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>Pilih File dari PC</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const sizeKb = Math.max(
                          1,
                          Math.round(file.size / 1024)
                        );
                        const label =
                          sizeKb >= 1024
                            ? `${(sizeKb / 1024).toFixed(1)} MB`
                            : `${sizeKb} KB`;
                        onUpdateState((prev) => ({
                          ...prev,
                          p18AttachmentName: file.name,
                          p18AttachmentSizeLabel: label,
                        }));
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateState((prev) => ({
                        ...prev,
                        p18AttachmentName: '20261211_Tugas_Level2_SiapKirim.pdf',
                        p18AttachmentSizeLabel: '380 KB',
                      }))
                    }
                    className="h-8 px-3 rounded-lg bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] text-[11px] font-semibold cursor-pointer"
                  >
                    + Pakai Berkas Latihan PDF
                  </button>
                </div>
              </div>

              {attachmentValid ? (
                <div className="rounded-lg bg-emerald-50/75 dark:bg-emerald-950/30 border border-emerald-400/60 dark:border-emerald-500/40 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-emerald-800 dark:text-emerald-200 truncate inline-flex items-center gap-2">
                    <FileText className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      {progressState.p18AttachmentName}
                    </span>
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                    {progressState.p18AttachmentSizeLabel} · Terlampir ✓
                  </span>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                  Belum ada file terlampir — pilih file dari komputer atau pakai berkas latihan PDF.
                </p>
              )}
            </div>

            {/* 5. Pemeriksaan Penerima, Subjek, Lampiran & Mode Draf / Gmail */}
            <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/90 dark:bg-[#18191B] p-3.5 space-y-2">
              <p className="text-[11px] font-bold text-[#1E293B] dark:text-white">
                Pemeriksaan Pra-Kirim (Cek Sebelum Membuka Gmail)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-2.5 py-1.5">
                  <span className="text-slate-500 block">Penerima:</span>
                  <span className="font-mono font-semibold text-[#1E293B] dark:text-white break-all">
                    {emailValid ? progressState.p18RecipientEmail.trim() : 'Belum dipilih/valid'}
                  </span>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-2.5 py-1.5">
                  <span className="text-slate-500 block">Subjek:</span>
                  <span className="font-semibold text-[#1E293B] dark:text-white break-words">
                    {subjectValid ? progressState.p18Subject.trim() : 'Belum lengkap'}
                  </span>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] px-2.5 py-1.5">
                  <span className="text-slate-500 block">Lampiran:</span>
                  <span className="font-mono font-semibold text-[#1E293B] dark:text-white break-all">
                    {attachmentValid ? progressState.p18AttachmentName : 'Belum dipilih'}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                Jika akun Google sekolahmu dibatasi untuk kirim email keluar, gunakan konfirmasi mode draf terbimbing di bawah agar mentor memeriksa susunan suratmu langsung.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <label className="flex items-start gap-2.5 text-xs font-semibold text-[#1E293B] dark:text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={progressState.p18GmailConfirmed}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      p18GmailConfirmed: e.target.checked,
                    }))
                  }
                  className="mt-0.5 w-4 h-4 accent-emerald-600 rounded cursor-pointer shrink-0"
                />
                <span>
                  5. Saya sudah memeriksa penerima/subjek/lampiran dan mengirim di Gmail (atau menyiapkan draf untuk dicek mentor)
                </span>
              </label>

              {precheckReady ? (
                <a
                  href={gmailComposeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-3.5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Buka Gmail Compose</span>
                </a>
              ) : (
                <span className="h-9 px-3.5 rounded-xl bg-slate-100 dark:bg-white/[0.08] text-slate-400 dark:text-neutral-500 text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Lengkapi Cek Pra-Kirim Dulu</span>
                </span>
              )}
            </div>
          </section>
        </div>
      );
    }

    if (kind === 'p20-drive-cloud') {
      const task1Ok =
        progressState.p20VisitedShared &&
        progressState.p20CreatedFolder.trim().length >= 2;
      const task2Ok = progressState.p20UploadedFileName.trim().length > 0;
      const task3Ok = progressState.p20ReportRestored;
      const task4Ok =
        progressState.p20ReportRestored && progressState.p20TrashEmptied;
      const usedGb = progressState.p20TrashEmptied ? 7.6 : 14.6;
      const usedPct = Math.round((usedGb / 15) * 100);

      const handleP20FileUpload = (file: File) => {
        const sizeKb = Math.max(1, Math.round(file.size / 1024));
        const label =
          sizeKb >= 1024
            ? `${(sizeKb / 1024).toFixed(1)} MB`
            : `${sizeKb} KB`;
        setP20Notice(null);
        setP20DriveTab('mydrive');
        onUpdateState((prev) => ({
          ...prev,
          p20UploadedFileName: file.name,
          p20UploadedFileSize: label,
        }));
      };

      const p20Checklist = [
        {
          ok: task1Ok,
          title: '1. Bedakan My Drive vs Shared with me',
          desc: 'Buka tab "Shared with me", lalu buka "My Drive" dan buat 1 folder baru.',
        },
        {
          ok: task2Ok,
          title: '2. Praktik Upload File ke My Drive',
          desc: 'Unggah 1 file dari PC (atau file latihan) ke ruang My Drive agar tersimpan di Cloud.',
        },
        {
          ok: task3Ok,
          title: '3. Pulihkan (Restore) File dari Trash',
          desc: 'Buka tab "Trash (Sampah)", lalu Restore "Laporan_Penting_L2.docx".',
        },
        {
          ok: task4Ok,
          title: '4. Kosongkan Sampah Besar (Pulihkan Kuota 15 GB)',
          desc: 'Setelah laporan dipulihkan, kosongkan file sampah video agar kuota Gmail kembali lega.',
        },
      ];

      const simDoneCount =
        (task1Ok ? 1 : 0) +
        (task2Ok ? 1 : 0) +
        (task3Ok ? 1 : 0) +
        (task4Ok ? 1 : 0);

      return (
        <div className="space-y-4">
          {/* Header Tugas 1: Simulasi Google Drive */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#131314] px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-white/[0.08] text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:text-neutral-200">
                Tugas 1 · Simulasi
              </span>
              <span className="text-xs font-bold text-[#1E293B] dark:text-white">
                Simulasi Eksplorasi Google Drive & Manajemen Kuota
              </span>
            </div>
            <span
              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                simDoneCount === 4
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-400/60 text-emerald-700 dark:text-emerald-300'
                  : 'bg-white dark:bg-[#1C1D20] border-slate-200 dark:border-white/[0.1] text-slate-500 dark:text-neutral-400'
              }`}
            >
              {simDoneCount === 4
                ? 'Simulasi Tuntas (4/4) ✓'
                : `${simDoneCount}/4 Misi Selesai`}
            </span>
          </div>

          {/* 4 Misi Eksplorasi Google Drive */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {p20Checklist.map((item) => (
              <div
                key={item.title}
                className={`rounded-xl border p-3 space-y-1 transition-colors ${
                  item.ok
                    ? 'bg-emerald-50/75 dark:bg-emerald-950/25 border-emerald-400/75 dark:border-emerald-500/40'
                    : 'bg-slate-50/70 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.08]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11px] font-bold text-[#1E293B] dark:text-white leading-snug">
                    {item.title}
                  </p>
                  {item.ok && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  )}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-snug">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Interactive Google Drive Explorer Simulator */}
          <section className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#1E1F20] overflow-hidden shadow-sm">
            {/* Drive Top Bar */}
            <div className="px-4 py-3 bg-slate-50 dark:bg-[#18191A] border-b border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FolderLock className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                <span className="text-xs font-bold text-[#1E293B] dark:text-white">
                  Google Drive Simulator (Akun Belajar Siswa)
                </span>
              </div>

              <span
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                  progressState.p20TrashEmptied
                    ? 'bg-emerald-600/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-red-500/10 border-red-400/40 text-[#C81E1E] dark:text-[#FCA5A5]'
                }`}
              >
                {progressState.p20TrashEmptied
                  ? `Kuota Aman: ${usedGb} GB / 15 GB · Gmail Normal ✓`
                  : `Peringatan: ${usedGb} GB / 15 GB (${usedPct}%) · Gmail Penuh!`}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[210px_1fr] min-h-[300px]">
              {/* Left Drive Sidebar */}
              <aside className="border-b md:border-b-0 md:border-r border-slate-200/80 dark:border-white/[0.08] bg-slate-50/50 dark:bg-[#131314]/70 p-3 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setP20Notice(null);
                      setP20DriveTab('mydrive');
                      setP20AddingFolder(true);
                    }}
                    className="w-full h-9 px-3 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/15 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-xs font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    <FolderPlus className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                    <span>+ New Folder</span>
                  </button>

                  <label className="w-full h-9 px-3 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/15 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-xs font-bold text-[#1E293B] dark:text-white inline-flex items-center gap-2 shadow-sm cursor-pointer mb-2">
                    <Upload className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>+ File Upload</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleP20FileUpload(f);
                      }}
                    />
                  </label>

                  {(
                    [
                      {
                        id: 'mydrive',
                        label: 'My Drive (Drive Saya)',
                        icon: HardDrive,
                      },
                      {
                        id: 'shared',
                        label: 'Shared with me',
                        icon: Users,
                      },
                      {
                        id: 'trash',
                        label: 'Trash (Sampah)',
                        icon: Trash2,
                      },
                    ] as const
                  ).map((nav) => {
                    const NavIcon = nav.icon;
                    const active = p20DriveTab === nav.id;
                    return (
                      <button
                        key={nav.id}
                        type="button"
                        onClick={() => {
                          setP20Notice(null);
                          setP20DriveTab(nav.id);
                          if (nav.id === 'shared') {
                            onUpdateState((prev) => ({
                              ...prev,
                              p20VisitedShared: true,
                            }));
                          }
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C]'
                            : 'text-slate-600 dark:text-neutral-300 hover:bg-slate-200/50 dark:hover:bg-white/[0.05]'
                        }`}
                      >
                        <NavIcon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{nav.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Shared 15 GB Quota Meter */}
                <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-slate-500 dark:text-neutral-400">
                      Storage (Drive + Gmail + Photos)
                    </span>
                    <span className="font-mono text-[#1E293B] dark:text-white">
                      {usedPct}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        progressState.p20TrashEmptied
                          ? 'bg-emerald-500'
                          : 'bg-[#C81E1E]'
                      }`}
                      style={{ width: `${usedPct}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-neutral-400">
                    {usedGb} GB dari 15 GB terpakai
                  </p>
                </div>
              </aside>

              {/* Main Drive File Content Area */}
              <div className="p-4 space-y-3">
                {p20DriveTab === 'mydrive' && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                          My Drive — Berkas &amp; Folder Pribadi Anda
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                          File dan folder yang Anda buat atau unggah sendiri tersimpan di sini.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {!progressState.p20CreatedFolder && (
                          <button
                            type="button"
                            onClick={() => setP20AddingFolder(true)}
                            className="h-8 px-3 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-[11px] font-semibold cursor-pointer"
                          >
                            + Buat Folder Pribadi
                          </button>
                        )}
                        <label className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-[11px] font-semibold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5 cursor-pointer">
                          <Upload className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Upload dari PC</span>
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleP20FileUpload(f);
                            }}
                          />
                        </label>
                        {!progressState.p20UploadedFileName && (
                          <button
                            type="button"
                            onClick={() => {
                              setP20Notice(null);
                              onUpdateState((prev) => ({
                                ...prev,
                                p20UploadedFileName:
                                  '20261211_Tugas_Drive_Saya.pdf',
                                p20UploadedFileSize: '420 KB',
                              }));
                            }}
                            className="h-8 px-3 rounded-lg bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 text-[11px] font-semibold cursor-pointer"
                          >
                            Simulasi Upload PDF
                          </button>
                        )}
                      </div>
                    </div>

                    {p20AddingFolder && !progressState.p20CreatedFolder && (
                      <div className="rounded-xl border border-amber-400/70 bg-amber-50/70 dark:bg-amber-950/25 p-3 flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={p20FolderDraft}
                          onChange={(e) => setP20FolderDraft(e.target.value)}
                          placeholder="Nama folder baru..."
                          className="flex-1 min-w-[160px] h-8 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] px-3 font-mono text-xs text-[#1E293B] dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const clean = p20FolderDraft.trim();
                            if (clean.length < 2) {
                              setP20Notice(
                                'Masukkan nama folder minimal 2 huruf.'
                              );
                              return;
                            }
                            setP20Notice(null);
                            setP20AddingFolder(false);
                            onUpdateState((prev) => ({
                              ...prev,
                              p20CreatedFolder: clean,
                            }));
                          }}
                          className="h-8 px-3 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Simpan Folder
                        </button>
                      </div>
                    )}

                    <div className="space-y-2">
                      {progressState.p20CreatedFolder && (
                        <div className="rounded-xl border border-emerald-400/60 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/25 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-bold text-emerald-800 dark:text-emerald-200 inline-flex items-center gap-2">
                            <FolderLock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <span>{progressState.p20CreatedFolder}</span>
                          </span>
                          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                            Folder Pribadi Dibuat ✓
                          </span>
                        </div>
                      )}

                      {progressState.p20UploadedFileName && (
                        <div className="rounded-xl border border-emerald-400/60 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/25 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-bold text-emerald-800 dark:text-emerald-200 inline-flex items-center gap-2 min-w-0">
                            <Upload className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span className="truncate">
                              {progressState.p20UploadedFileName}
                            </span>
                          </span>
                          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                            {progressState.p20UploadedFileSize} · Terunggah ke Cloud ✓
                          </span>
                        </div>
                      )}

                      <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/60 dark:bg-[#131314] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-slate-700 dark:text-neutral-200">
                        <span className="font-mono font-semibold inline-flex items-center gap-2">
                          <FileText className="w-4 h-4 text-sky-500" />
                          <span>Catatan_Belajar_Level2.docx</span>
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Pemilik: Saya
                        </span>
                      </div>

                      {progressState.p20ReportRestored && (
                        <div className="rounded-xl border border-emerald-400/60 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/25 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-bold text-emerald-800 dark:text-emerald-200 inline-flex items-center gap-2">
                            <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <span>Laporan_Penting_L2.docx</span>
                          </span>
                          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                            Dipulihkan dari Trash ✓
                          </span>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {p20DriveTab === 'shared' && (
                  <>
                    <div>
                      <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                        Shared with me — Berkas Dibagikan oleh Orang Lain ✓
                      </p>
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                        Berbeda dengan My Drive, menu ini khusus menampung file yang dibagikan Mentor atau teman ke akunmu.
                      </p>
                    </div>
                    <div className="space-y-2">
                      {[
                        {
                          name: 'Silabus_Resmi_IDS_Level2.pdf',
                          owner: 'Mentor IDS Lab',
                        },
                        {
                          name: 'Template_Proposal_Acara.docx',
                          owner: 'Ketua Kelompok Batch',
                        },
                      ].map((f) => (
                        <div
                          key={f.name}
                          className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/60 dark:bg-[#131314] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="font-mono font-semibold text-[#1E293B] dark:text-white inline-flex items-center gap-2">
                            <FileText className="w-4 h-4 text-amber-500" />
                            <span>{f.name}</span>
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-neutral-400">
                            Dari: {f.owner}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {p20DriveTab === 'trash' && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                          Trash (Sampah · Masa Simpan 30 Hari)
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                          Pulihkan file penting terlebih dulu, lalu kosongkan file video/cadangan besar agar kuota 15 GB lega.
                        </p>
                      </div>

                      {!progressState.p20TrashEmptied && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!progressState.p20ReportRestored) {
                              setP20Notice(
                                'Pulihkan (Restore) dulu "Laporan_Penting_L2.docx" sebelum mengosongkan Trash!'
                              );
                              return;
                            }
                            setP20Notice(null);
                            onUpdateState((prev) => ({
                              ...prev,
                              p20TrashEmptied: true,
                            }));
                          }}
                          className="h-8 px-3 rounded-lg bg-[#C81E1E] hover:bg-[#B01818] text-white text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Kosongkan Sampah (Empty Trash)</span>
                        </button>
                      )}
                    </div>

                    <div className="space-y-2">
                      {!progressState.p20ReportRestored && (
                        <div className="rounded-xl border border-amber-400/60 dark:border-[#E5B94C]/40 bg-amber-50/70 dark:bg-amber-950/25 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div>
                            <p className="font-mono font-bold text-[#1E293B] dark:text-white">
                              Laporan_Penting_L2.docx
                            </p>
                            <p className="text-[11px] text-amber-800 dark:text-amber-200/80">
                              2.4 MB · Terhapus tidak sengaja (tersisa 29 hari)
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setP20Notice(null);
                              onUpdateState((prev) => ({
                                ...prev,
                                p20ReportRestored: true,
                              }));
                            }}
                            className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Restore (Pulihkan)</span>
                          </button>
                        </div>
                      )}

                      {!progressState.p20TrashEmptied ? (
                        [
                          {
                            name: 'Video_Layar_Mentah_4GB.mp4',
                            size: '4.2 GB · Memenuhi kuota Drive & Gmail',
                          },
                          {
                            name: 'Backup_Lama_Tidak_Terpakai.zip',
                            size: '2.8 GB · Memenuhi kuota Drive & Gmail',
                          },
                        ].map((junk) => (
                          <div
                            key={junk.name}
                            className="rounded-xl border border-red-300/60 dark:border-red-500/30 bg-red-50/50 dark:bg-red-950/20 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <p className="font-mono font-semibold text-[#1E293B] dark:text-white">
                                {junk.name}
                              </p>
                              <p className="text-[11px] text-[#C81E1E] dark:text-[#FCA5A5]">
                                {junk.size}
                              </p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-xl border border-emerald-400/60 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/25 p-3.5 text-xs text-emerald-800 dark:text-emerald-200 font-medium">
                          ✓ Trash kosong! 7.0 GB ruang telah dibebaskan sehingga kuota bersama Drive, Gmail, dan Google Photos kembali normal (7.6 GB / 15 GB).
                        </div>
                      )}
                    </div>
                  </>
                )}

                {p20Notice && (
                  <p className="text-xs font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
                    {p20Notice}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Tugas 2: Praktik Terbimbing di Google Drive Asli (Akun Siswa) */}
          <section
            className={`rounded-2xl border p-4 space-y-3 transition-colors ${
              progressState.p20GuidedConfirmed
                ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-400/75 dark:border-emerald-500/40'
                : 'bg-slate-50/80 dark:bg-[#131314] border-amber-300/80 dark:border-[#E5B94C]/35'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-[#E5B94C]/15 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-[#E5B94C]">
                    Tugas 2 · Praktik Terbimbing
                  </span>
                  <span className="text-xs font-bold text-[#1E293B] dark:text-white">
                    Praktik Langsung di Akun Google Drive Siswa
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-neutral-400 leading-relaxed">
                  Setelah memahami alur pada simulasi di atas, buka tab{' '}
                  <strong>Google Drive asli milikmu sendiri</strong> dan
                  praktikkan langsung bersama pendampingan Mentor di kelas.
                </p>
              </div>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${
                  progressState.p20GuidedConfirmed
                    ? 'bg-emerald-100/80 dark:bg-emerald-950/40 border-emerald-400/60 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-50 dark:bg-[#E5B94C]/10 border-amber-300/70 dark:border-[#E5B94C]/35 text-amber-800 dark:text-[#E5B94C]'
                }`}
              >
                {progressState.p20GuidedConfirmed
                  ? 'Selesai (Dibimbing Mentor) ✓'
                  : 'Dibimbing Mentor'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1C1D20] p-3.5">
              <ol className="text-xs text-slate-600 dark:text-neutral-300 space-y-1.5 list-decimal list-inside leading-relaxed">
                <li>
                  Klik tombol <strong>Buka Google Drive Saya</strong> di samping
                  untuk membuka{' '}
                  <span className="font-mono text-[11px]">drive.google.com</span>{' '}
                  dengan akun Gmail belajarmu.
                </li>
                <li>
                  Di menu <strong>My Drive</strong>, buat 1 folder baru (contoh:{' '}
                  <span className="font-mono text-[11px]">
                    Tugas_IDS_NamaKamu
                  </span>
                  ), lalu masuk ke folder tersebut dan{' '}
                  <strong>Upload 1 file latihan</strong> dari komputer.
                </li>
                <li>
                  Tunjukkan kepada Mentor lokasi menu{' '}
                  <strong>Shared with me</strong>, <strong>Trash</strong>, serta
                  sisa <strong>Storage (15 GB)</strong> di akun Google Drive-mu.
                </li>
              </ol>

              <a
                href="https://drive.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 px-3.5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Buka Google Drive Saya</span>
              </a>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="p20-real-drive-link"
                className="block text-[11px] font-medium text-slate-600 dark:text-neutral-300"
              >
                Link Folder Google Drive / Catatan Praktik (Opsional untuk cek
                Mentor):
              </label>
              <input
                id="p20-real-drive-link"
                type="text"
                value={progressState.p20RealDriveLink}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdateState((prev) => ({
                    ...prev,
                    p20RealDriveLink: val,
                  }));
                }}
                placeholder="Tempel tautan folder Drive-mu jika sudah dibuat (opsional)..."
                className="w-full h-9 px-3 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#1C1D20] text-xs text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
              />
            </div>

            <label className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#1C1D20] p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={progressState.p20GuidedConfirmed}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onUpdateState((prev) => ({
                    ...prev,
                    p20GuidedConfirmed: checked,
                  }));
                }}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
              />
              <span className="text-xs text-[#1E293B] dark:text-neutral-200 leading-relaxed">
                Saya sudah mempraktikkan pembuatan folder, upload file, serta
                pengecekan Shared with me, Trash, dan kuota 15 GB langsung di{' '}
                <strong>Google Drive saya</strong> dengan bimbingan Mentor.
              </span>
            </label>
          </section>
        </div>
      );
    }

    if (kind === 'p21-drive-share') {
      return (
        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
              Matriks Izin Berbagi Google Drive (`Viewer` · `Commenter` · `Editor`)
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Tetapkan tingkat hak akses yang paling aman sesuai peran kolaborator di bawah ini.
            </p>
          </div>

          <div className="space-y-2.5">
            {P21_SHARE_CASES.map((item) => {
              const picked = progressState.shareRoles[item.id];
              const isOk = picked === item.expectedRole;
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                    picked
                      ? isOk
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-300/80 dark:border-emerald-500/35'
                        : 'bg-red-50/60 dark:bg-red-950/25 border-red-300/80 dark:border-red-500/35'
                      : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10'
                  }`}
                >
                  <div>
                    <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                      {item.roleTitle}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                      {item.need}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 shrink-0">
                    {(['Viewer', 'Commenter', 'Editor'] as const).map((r) => {
                      const active = picked === r;
                      return (
                        <button
                          key={r}
                          type="button"
                          onClick={() =>
                            onUpdateState((prev) => ({
                              ...prev,
                              shareRoles: { ...prev.shareRoles, [item.id]: r },
                            }))
                          }
                          className={`h-8 px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                            active
                              ? r === item.expectedRole
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-[#C81E1E] text-white border-[#C81E1E]'
                              : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                          }`}
                        >
                          {r}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      );
    }

    if (WORKSPACE_MODULE_KINDS.has(kind)) {
      return (
        <Level2WorkspaceLab
          kind={kind}
          progressState={progressState}
          onUpdateState={onUpdateState}
        />
      );
    }

    return null;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="l2-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#1E1F20]/95 backdrop-blur-md px-6 py-5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
              <HeaderIcon className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="l2-modal-title"
                className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug"
              >
                {spec.code} · {spec.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                {spec.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Tutup modul ${spec.code}`}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-7 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-slate-600 dark:text-neutral-300">
                Progres {spec.code}: {metrics.doneUnits}/{metrics.totalUnits}{' '}
                Tantangan Tuntas
                {metrics.interactiveProgressLabel
                  ? ` (${metrics.interactiveProgressLabel})`
                  : ''}
              </span>
              <span className="font-mono tabular-nums text-[#C81E1E] dark:text-[#E5B94C]">
                {metrics.pct}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 dark:bg-[#E5B94C] transition-all duration-200"
                style={{ width: `${metrics.pct}%` }}
              />
            </div>
          </div>

          {showFoundationHelp && (
            <Level2ConceptBridgePanel sessionCode={spec.code} />
          )}

          {renderInteractiveSandbox()}

          {spec.scenarios.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
                Uji Praktik &amp; Studi Kasus ({metrics.scenarioCorrectCount}/
                {metrics.scenarioTotal} Tepat)
              </h3>

              <div className="space-y-3">
                {spec.scenarios.map((sc, sIdx) => {
                  const picked = progressState.scenarioAnswers[sc.id];
                  const hasPicked = typeof picked === 'number';
                  const isCorrect = picked === sc.correctIndex;
                  return (
                    <div
                      key={sc.id}
                      className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-white leading-snug">
                          {sIdx + 1}. {sc.prompt}
                        </p>
                        {hasPicked && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {sc.options.map((opt, oIdx) => {
                          const selected = picked === oIdx;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                onUpdateState((prev) => ({
                                  ...prev,
                                  scenarioAnswers: {
                                    ...prev.scenarioAnswers,
                                    [sc.id]: oIdx,
                                  },
                                }))
                              }
                              className={`text-left rounded-xl border px-3.5 py-2.5 text-xs leading-snug transition-colors cursor-pointer ${
                                selected
                                  ? oIdx === sc.correctIndex
                                    ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-500/45 text-emerald-900 dark:text-emerald-200 font-semibold'
                                    : 'bg-red-50/80 dark:bg-red-950/30 border-red-400 dark:border-red-500/45 text-[#C81E1E] dark:text-[#FCA5A5]'
                                  : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-200 hover:border-slate-300'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {hasPicked && (
                        <p
                          className={`text-[11px] leading-snug ${
                            isCorrect
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-[#C81E1E] dark:text-[#FCA5A5]'
                          }`}
                        >
                          {isCorrect
                            ? sc.explanation
                            : 'Belum tepat — coba tinjau lagi konsep praktiknya di atas.'}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              {metrics.canSubmit
                ? `Seluruh praktik ${spec.code} tuntas! Klik Tugas Selesai & Kirim.`
                : spec.completionInstruction}
            </p>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-white/[0.04] cursor-pointer"
              >
                Tutup
              </button>

              <button
                type="button"
                disabled={!metrics.canSubmit}
                onClick={() => {
                  const summary = `${spec.code} tuntas di modul web (${metrics.doneUnits}/${metrics.totalUnits} tantangan tervalidasi)`;
                  if (kind === 'p17-security') {
                    onUpdateState((prev) => ({
                      ...prev,
                      samplePassphrase: '',
                    }));
                  }
                  onSubmitComplete(summary);
                }}
                className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/[0.08] dark:disabled:text-neutral-500 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {isAlreadySubmitted
                    ? 'Perbarui & Kirim Ulang'
                    : 'Tugas Selesai & Kirim'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
