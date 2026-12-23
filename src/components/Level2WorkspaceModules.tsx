import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  FolderPlus,
  HardDrive,
  Lock,
  LogOut,
  Mail,
  Mic,
  MicOff,
  MonitorUp,
  Presentation,
  RotateCcw,
  Send,
  Share2,
  ShieldCheck,
  Table2,
  Video,
  VideoOff,
} from 'lucide-react';
import { P27_FORM_QUESTIONS } from '../data/level2ModulesData';
import { Level2ModuleKind } from '../types/lms';
import type { Level2TaskProgressState } from './Level2PracticeModal';

export interface WorkspaceMissionItem {
  ok: boolean;
  title: string;
  desc: string;
}

const WORKSPACE_9DOT_APPS = [
  { id: 'drive', label: 'Drive', color: 'text-amber-600 dark:text-amber-400', Icon: HardDrive },
  { id: 'gmail', label: 'Gmail', color: 'text-red-600 dark:text-red-400', Icon: Mail },
  { id: 'docs', label: 'Docs', color: 'text-blue-600 dark:text-blue-400', Icon: FileText },
  { id: 'sheets', label: 'Sheets', color: 'text-emerald-600 dark:text-emerald-400', Icon: Table2 },
  { id: 'slides', label: 'Slides', color: 'text-amber-500 dark:text-amber-300', Icon: Presentation },
  { id: 'forms', label: 'Forms', color: 'text-purple-600 dark:text-purple-400', Icon: ClipboardList },
  { id: 'calendar', label: 'Calendar', color: 'text-sky-600 dark:text-sky-400', Icon: Calendar },
  { id: 'meet', label: 'Meet', color: 'text-teal-600 dark:text-teal-400', Icon: Video },
] as const;

export const WORKSPACE_MODULE_KINDS = new Set<Level2ModuleKind>([
  'p22-docs-collab',
  'p23-docs-format',
  'p24-sheets-basics',
  'p25-sheets-formula',
  'p26-slides-master',
  'p27-forms-types',
  'p28-forms-logic',
  'p29-calendar',
  'p30-meet',
  'p31-event-flow',
  'p32-final-audit',
]);

/** Computes uniform 5-unit progress (4 sim missions + 1 mentor-guided real practice) for L2-P22..L2-P32. */
export function computeWorkspaceModuleProgress(
  kind: Level2ModuleKind,
  s: Level2TaskProgressState
): {
  missions: WorkspaceMissionItem[];
  guidedConfirmed: boolean;
} | null {
  switch (kind) {
    case 'p22-docs-collab':
      return {
        missions: [
          {
            ok: s.p22OpenedApp && s.p22SharedCollab,
            title: '1. Buka Docs & Share Kolaborasi',
            desc: 'Buka Google Docs dari 9 titik lalu klik Share untuk berbagi akses.',
          },
          {
            ok: s.p22SuggestingOn,
            title: '2. Aktifkan Mode Suggesting',
            desc: 'Ubah mode sunting dari Editing ke Suggesting agar teks asli tetap aman.',
          },
          {
            ok: s.p22CommentMention.includes('@') && s.p22CommentMention.trim().length >= 5,
            title: '3. Tulis Komentar @mention',
            desc: 'Sebut teman dengan tanda "@" (mis. @Budi cek bagian ini).',
          },
          {
            ok: s.p22VersionRestored,
            title: '4. Pulihkan Version History',
            desc: 'Buka Version History lalu pulihkan versi naskah yang sempat terhapus.',
          },
        ],
        guidedConfirmed: s.p22GuidedConfirmed,
      };

    case 'p23-docs-format':
      return {
        missions: [
          {
            ok: s.p23OpenedApp,
            title: '1. Buka Docs lewat Ikon 9 Titik',
            desc: 'Klik ikon 9 titik Google Workspace lalu pilih Google Docs.',
          },
          {
            ok: s.p23FileName.trim().length >= 4 && !/untitled/i.test(s.p23FileName),
            title: '2. Rename Dokumen & Auto-Save',
            desc: 'Ganti "Untitled document" menjadi nama rapi (tersimpan otomatis).',
          },
          {
            ok: s.p23FolderSaved && s.p23BodyText.trim().length >= 10,
            title: '3. Ketik Singkat & Simpan di Folder',
            desc: 'Pilih folder Drive tujuan dan ketik 1 kalimat catatan singkat.',
          },
          {
            ok: Boolean(s.p23SharedMode),
            title: '4. Share / Send by Email',
            desc: 'Uji membagikan tautan (Viewer) atau mengirim file lewat Email.',
          },
        ],
        guidedConfirmed: s.p23GuidedConfirmed,
      };

    case 'p24-sheets-basics':
      return {
        missions: [
          {
            ok: s.p24OpenedApp,
            title: '1. Buka Sheets lewat Ikon 9 Titik',
            desc: 'Klik ikon 9 titik Workspace lalu pilih Google Sheets.',
          },
          {
            ok: s.p24FileName.trim().length >= 4 && !/untitled/i.test(s.p24FileName),
            title: '2. Rename & Simpan ke Folder Drive',
            desc: 'Ganti "Untitled spreadsheet" dengan nama tabel daftar yang jelas.',
          },
          {
            ok:
              s.cellTypes['nama'] === 'Text' &&
              s.cellTypes['harga'] === 'Number' &&
              s.freezeRowEnabled,
            title: '3. Isi Sel Bersih & Freeze Baris 1',
            desc: 'Isi sel teks & angka murni (tanpa teks "Rp"), lalu kunci Baris 1.',
          },
          {
            ok: s.p24SharedDone,
            title: '4. Share (Viewer) / Email',
            desc: 'Bagikan tautan tabel (Viewer) atau kirim ringkasan via Email.',
          },
        ],
        guidedConfirmed: s.p24GuidedConfirmed,
      };

    case 'p25-sheets-formula':
      return {
        missions: [
          {
            ok: s.p25FileName.trim().length >= 4 && !/untitled/i.test(s.p25FileName),
            title: '1. Rename File Hitung & Cek Drive',
            desc: 'Beri nama rapi pada sheet daftar belanja ringan Anda.',
          },
          {
            ok: s.p25RowFormulaDone,
            title: '2. Hitung Perkalian (=B2*C2)',
            desc: 'Terapkan rumus perkalian Qty × Harga untuk melihat hasil otomatis.',
          },
          {
            ok: s.p25SumFormulaDone,
            title: '3. Hitung Total (=SUM)',
            desc: 'Terapkan rumus =SUM(D2:D3) untuk menjumlahkan total belanja.',
          },
          {
            ok: s.p25SharedDone,
            title: '4. Share / Send by Email (PDF)',
            desc: 'Bagikan sheet atau kirim hasil hitungan via Email.',
          },
        ],
        guidedConfirmed: s.p25GuidedConfirmed,
      };

    case 'p26-slides-master':
      return {
        missions: [
          {
            ok: s.p26OpenedApp,
            title: '1. Buka Slides dari Ikon 9 Titik',
            desc: 'Klik ikon 9 titik Google Workspace lalu pilih Google Slides.',
          },
          {
            ok: s.p26FileName.trim().length >= 4 && !/untitled/i.test(s.p26FileName),
            title: '2. Rename & Pilih Tema Bersih',
            desc: 'Ganti nama file presentasi dan pilih 1 tema warna yang rapi.',
          },
          {
            ok: s.p26SlideTitle.trim().length >= 4 && s.p26SlidePoint.trim().length >= 6,
            title: '3. Isi 2 Slide Poin Singkat',
            desc: 'Isi Judul Slide 1 dan 1 poin ringkas di Slide 2 (tidak berparagraf panjang).',
          },
          {
            ok: s.p26SharedDone,
            title: '4. Share / Send by Email',
            desc: 'Bagikan tautan presentasi (Viewer) atau kirim salinan via Email.',
          },
        ],
        guidedConfirmed: s.p26GuidedConfirmed,
      };

    case 'p27-forms-types':
      return {
        missions: [
          {
            ok: s.p27OpenedApp,
            title: '1. Buka Forms dari Ikon 9 Titik',
            desc: 'Klik ikon 9 titik Workspace lalu buka Google Forms.',
          },
          {
            ok: s.p27FileName.trim().length >= 4 && !/untitled/i.test(s.p27FileName),
            title: '2. Rename Form & Simpan Otomatis',
            desc: 'Ganti "Untitled form" dengan judul formulir singkat.',
          },
          {
            ok:
              P27_FORM_QUESTIONS.every((q) => s.formTypes[q.id] === q.expectedType) &&
              s.p27RequiredOn,
            title: '3. Pilih 3 Tipe Soal & Wajib Isi',
            desc: 'Pasangkan 3 tipe pertanyaan dasar lalu nyalakan toggle Required.',
          },
          {
            ok: s.p27SentDone,
            title: '4. Klik Send (Link / Email)',
            desc: 'Bagikan tautan formulir atau kirim form via Email ke teman.',
          },
        ],
        guidedConfirmed: s.p27GuidedConfirmed,
      };

    case 'p28-forms-logic':
      return {
        missions: [
          {
            ok: s.p28ResponsesViewed,
            title: '1. Buka Tab Responses',
            desc: 'Pindah ke tab Responses untuk melihat daftar jawaban yang masuk.',
          },
          {
            ok: s.p28ValidationOn,
            title: '2. Aktifkan Validasi Angka Ringan',
            desc: 'Nyalakan aturan "Hanya Angka" pada isian nomor/usia.',
          },
          {
            ok:
              s.p28LinkedSheetName.trim().length >= 4 &&
              !/untitled/i.test(s.p28LinkedSheetName),
            title: '3. Klik Link to Sheets & Rename',
            desc: 'Simpan rekap jawaban ke Google Sheets dan beri nama file rekap.',
          },
          {
            ok: s.p28SharedDone,
            title: '4. Share Rekap / Email',
            desc: 'Bagikan file rekap Sheets (Viewer) atau kirim tautannya via Email.',
          },
        ],
        guidedConfirmed: s.p28GuidedConfirmed,
      };

    case 'p29-calendar':
      return {
        missions: [
          {
            ok: s.p29OpenedApp,
            title: '1. Buka Calendar dari Ikon 9 Titik',
            desc: 'Klik ikon 9 titik Google Workspace lalu pilih Google Calendar.',
          },
          {
            ok: s.p29EventTitle.trim().length >= 4,
            title: '2. Catat 1 Jadwal Belajar',
            desc: 'Isi judul agenda kegiatan belajar pada hari & jam pilihanmu.',
          },
          {
            ok: s.p29ReminderSet,
            title: '3. Pasang Pengingat 10 Menit',
            desc: 'Aktifkan notifikasi pengingat agar tidak terlewat jadwalnya.',
          },
          {
            ok: s.p29SentDone && s.p29GuestEmail.includes('@'),
            title: '4. Add Guests & Kirim Undangan',
            desc: 'Tambahkan 1 email teman/Mentor lalu tekan Save & Send.',
          },
        ],
        guidedConfirmed: s.p29GuidedConfirmed,
      };

    case 'p30-meet':
      return {
        missions: [
          {
            ok: s.p30OpenedApp && s.p30CopiedLink,
            title: '1. Buka Meet & Salin Link Rapat',
            desc: 'Buka Google Meet dari 9 titik lalu klik Copy Joining Info.',
          },
          {
            ok: s.p30MicTested && s.p30CamTested,
            title: '2. Uji Kontrol Mic & Kamera',
            desc: 'Tes tombol Mute/Unmute Mic (Ctrl+D) dan Kamera (Ctrl+E).',
          },
          {
            ok: s.p30PresentMode === 'tab',
            title: '3. Pilih Present → A Tab',
            desc: 'Bagikan hanya 1 tab dokumen agar tab chat pribadi tetap aman.',
          },
          {
            ok: s.p30ChatSent.trim().length >= 5,
            title: '4. Kirim Pesan Sopan di Chat',
            desc: 'Kirim salam atau tautan materi singkat di kolom Chat Meet.',
          },
        ],
        guidedConfirmed: s.p30GuidedConfirmed,
      };

    case 'p31-event-flow':
      return {
        missions: [
          {
            ok: s.p31RenamedFiles.length >= 3,
            title: '1. Rename 3 Berkas Latihan',
            desc: 'Rapikan nama 3 berkas (Docs, Sheets, Slides) agar konsisten.',
          },
          {
            ok: s.p31MovedFolder,
            title: '2. Simpan ke 1 Folder Drive',
            desc: 'Satukan ketiga berkas ke dalam folder "Tugas_Workspace_L2".',
          },
          {
            ok: s.p31ShareViewer,
            title: '3. Atur Izin Share Aman (Viewer)',
            desc: 'Pastikan link folder disetel Viewer agar isi file tidak terubah.',
          },
          {
            ok: s.p31EmailPrepared,
            title: '4. Kirim Link Folder via Gmail',
            desc: 'Buka pratinjau kirim email dengan Subject & tautan folder siap kirim.',
          },
        ],
        guidedConfirmed: s.p31GuidedConfirmed,
      };

    case 'p32-final-audit':
      return {
        missions: [
          {
            ok: s.p32Launched9Dot,
            title: '1. Buka App via Ikon 9 Titik',
            desc: 'Pilih salah satu aplikasi Google Workspace dari App Launcher.',
          },
          {
            ok: s.p32RenameChecked,
            title: '2. Pastikan Rename & Folder Benar',
            desc: 'Verifikasi file tidak bernama "Untitled" dan masuk ke folder Drive.',
          },
          {
            ok: s.p32SafeShareChecked,
            title: '3. Cek Share Viewer & Tolak OTP',
            desc: 'Pilih akses baca aman dan tolak pesan pencurian kode OTP 2FA.',
          },
          {
            ok: s.p32SignedOut,
            title: '4. Kebiasaan Sign Out di PC Lab',
            desc: 'Klik Sign Out dari akun Google setelah selesai memakai komputer lab.',
          },
        ],
        guidedConfirmed: s.p32GuidedConfirmed,
      };

    default:
      return null;
  }
}

const SimSectionHeader: React.FC<{
  title: string;
  simDoneCount: number;
}> = ({ title, simDoneCount }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#131314] px-3.5 py-2.5">
    <div className="flex items-center gap-2">
      <span className="px-2 py-0.5 rounded-md bg-sky-100 dark:bg-sky-950/60 text-[10px] font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
        Tahap 1 · Simulasi Latihan (Web)
      </span>
      <span className="text-xs font-bold text-[#1E293B] dark:text-white">
        {title}
      </span>
    </div>
    <span
      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
        simDoneCount === 4
          ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-400/60 text-emerald-700 dark:text-emerald-300'
          : 'bg-white dark:bg-[#1C1D20] border-slate-200 dark:border-white/[0.1] text-slate-500 dark:text-neutral-400'
      }`}
    >
      {simDoneCount === 4 ? 'Simulasi Tuntas (4/4) ✓' : `${simDoneCount}/4 Misi Selesai`}
    </span>
  </div>
);

const MissionChecklistGrid: React.FC<{ items: WorkspaceMissionItem[] }> = ({
  items,
}) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
    {items.map((item) => (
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
);

interface WorkspaceBarProps {
  targetAppId: (typeof WORKSPACE_9DOT_APPS)[number]['id'];
  targetAppLabel: string;
  appOpened: boolean;
  onOpenApp: () => void;
  fileName?: string;
  onFileNameChange?: (name: string) => void;
  filePlaceholder?: string;
  defaultFileHint?: string;
  onShareClick?: () => void;
  shareDone?: boolean;
  onEmailClick?: () => void;
  emailDone?: boolean;
}

const Workspace9DotLauncher: React.FC<WorkspaceBarProps> = ({
  targetAppId,
  targetAppLabel,
  appOpened,
  onOpenApp,
  fileName,
  onFileNameChange,
  filePlaceholder = 'Ketik nama file baru...',
  defaultFileHint = 'Untitled',
  onShareClick,
  shareDone,
  onEmailClick,
  emailDone,
}) => {
  const [launcherOpen, setLauncherOpen] = useState(!appOpened);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const hasCustomName =
    fileName !== undefined &&
    fileName.trim().length >= 4 &&
    !/untitled/i.test(fileName);

  return (
    <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.1] bg-white dark:bg-[#1C1D20] p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="relative">
            <button
              type="button"
              onClick={() => setLauncherOpen((v) => !v)}
              title="Buka Menu Google Workspace (9 Titik)"
              className={`w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
                launcherOpen || !appOpened
                  ? 'border-[#C81E1E] dark:border-[#E5B94C] bg-amber-50/70 dark:bg-[#E5B94C]/10'
                  : 'border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] hover:bg-slate-100'
              }`}
            >
              <span className="grid grid-cols-3 gap-[2.5px]">
                {Array.from({ length: 9 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="w-1 h-1 rounded-full bg-slate-600 dark:bg-neutral-300"
                  />
                ))}
              </span>
            </button>

            {launcherOpen && (
              <div className="mt-1.5 w-64 sm:w-72 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] shadow-xl p-3 z-20 sm:absolute left-0 top-10">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Google Workspace · Pilih {targetAppLabel}
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {WORKSPACE_9DOT_APPS.map((app) => {
                    const AppIcon = app.Icon;
                    const isTarget = app.id === targetAppId;
                    return (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => {
                          if (isTarget) {
                            setStatusMsg(null);
                            onOpenApp();
                            setLauncherOpen(false);
                          } else {
                            setStatusMsg(
                              `Klik ikon "${targetAppLabel}" untuk membuka materi pertemuan ini.`
                            );
                          }
                        }}
                        className={`rounded-lg p-1.5 flex flex-col items-center gap-1 border text-[10px] font-semibold cursor-pointer transition-colors ${
                          isTarget
                            ? 'border-emerald-400/70 bg-emerald-50/70 dark:bg-emerald-950/30 text-[#1E293B] dark:text-white'
                            : 'border-transparent hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-600 dark:text-neutral-300'
                        }`}
                      >
                        <AppIcon className={`w-4 h-4 ${app.color}`} />
                        <span>{app.label}</span>
                      </button>
                    );
                  })}
                </div>
                {statusMsg && (
                  <p className="mt-2 text-[10px] font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
                    {statusMsg}
                  </p>
                )}
              </div>
            )}
          </div>

          {onFileNameChange ? (
            <div className="flex-1 min-w-[160px] flex flex-wrap items-center gap-2">
              <input
                type="text"
                disabled={!appOpened}
                value={fileName ?? ''}
                onChange={(e) => onFileNameChange(e.target.value)}
                placeholder={appOpened ? filePlaceholder : `Buka ${targetAppLabel} lewat 9 titik dulu...`}
                className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] text-xs font-semibold text-[#1E293B] dark:text-white min-w-[180px] flex-1 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C] disabled:opacity-50"
              />
              {appOpened && (
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                    hasCustomName
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-neutral-400'
                  }`}
                >
                  {hasCustomName
                    ? '✓ Renamed · Saved to Drive'
                    : `Masih "${defaultFileHint}"`}
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs font-bold text-[#1E293B] dark:text-white">
              {appOpened
                ? `${targetAppLabel} Aktif ✓`
                : `Klik ikon 9 titik di kiri untuk membuka ${targetAppLabel}`}
            </span>
          )}
        </div>

        {(onShareClick || onEmailClick) && (
          <div className="flex items-center gap-1.5">
            {onEmailClick && (
              <button
                type="button"
                disabled={!appOpened}
                onClick={onEmailClick}
                className={`h-8 px-2.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 ${
                  emailDone
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{emailDone ? 'Email Siap ✓' : 'Send by Email'}</span>
              </button>
            )}
            {onShareClick && (
              <button
                type="button"
                disabled={!appOpened}
                onClick={onShareClick}
                className={`h-8 px-3 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 ${
                  shareDone
                    ? 'bg-emerald-600 text-white'
                    : 'bg-sky-600 hover:bg-sky-700 text-white'
                }`}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{shareDone ? 'Shared (Viewer) ✓' : 'Share'}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface GuidedCardProps {
  title: string;
  description: string;
  steps: string[];
  externalUrl: string;
  externalLabel: string;
  linkId: string;
  linkLabel: string;
  linkValue: string;
  linkPlaceholder: string;
  onLinkChange: (val: string) => void;
  confirmed: boolean;
  confirmText: string;
  onConfirmChange: (checked: boolean) => void;
}

const GuidedPracticeCard: React.FC<GuidedCardProps> = ({
  title,
  description,
  steps,
  externalUrl,
  externalLabel,
  linkId,
  linkLabel,
  linkValue,
  linkPlaceholder,
  onLinkChange,
  confirmed,
  confirmText,
  onConfirmChange,
}) => (
  <section
    className={`rounded-2xl border p-4 space-y-3 transition-colors ${
      confirmed
        ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-400/75 dark:border-emerald-500/40'
        : 'bg-slate-50/80 dark:bg-[#131314] border-amber-300/80 dark:border-[#E5B94C]/35'
    }`}
  >
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/50 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            Tahap 2 · Praktik Nyata di Akun Google Kamu
          </span>
          <span className="text-xs font-bold text-[#1E293B] dark:text-white">
            {title}
          </span>
        </div>
        <p className="text-[11px] text-slate-600 dark:text-neutral-400 leading-relaxed">
          {description} (Gunakan folder latihan di Google Workspace milikmu sendiri; bagikan hanya ke penerima yang ditentukan, potong tab pribadi saat screenshot, dan selalu Sign Out setelah selesai di PC lab.)
        </p>
      </div>
      <span
        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${
          confirmed
            ? 'bg-emerald-100/80 dark:bg-emerald-950/40 border-emerald-400/60 text-emerald-700 dark:text-emerald-300'
            : 'bg-amber-50 dark:bg-[#E5B94C]/10 border-amber-300/70 dark:border-[#E5B94C]/35 text-amber-800 dark:text-[#E5B94C]'
        }`}
      >
        {confirmed ? 'Selesai (Dibimbing Mentor) ✓' : 'Dibimbing Mentor'}
      </span>
    </div>

    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1C1D20] p-3.5">
      <ol className="text-xs text-slate-600 dark:text-neutral-300 space-y-1.5 list-decimal list-inside leading-relaxed">
        {steps.map((st, idx) => (
          <li key={idx}>{st}</li>
        ))}
      </ol>
      <a
        href={externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="h-9 px-3.5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap"
      >
        <ExternalLink className="w-3.5 h-3.5" />
        <span>{externalLabel}</span>
      </a>
    </div>

    <div className="space-y-1">
      <label
        htmlFor={linkId}
        className="block text-[11px] font-medium text-slate-600 dark:text-neutral-300"
      >
        {linkLabel}
      </label>
      <input
        id={linkId}
        type="text"
        value={linkValue}
        onChange={(e) => onLinkChange(e.target.value)}
        placeholder={linkPlaceholder}
        className="w-full h-9 px-3 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#1C1D20] text-xs text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
      />
    </div>

    <label className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#1C1D20] p-3 cursor-pointer">
      <input
        type="checkbox"
        checked={confirmed}
        onChange={(e) => onConfirmChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
      />
      <span className="text-xs text-[#1E293B] dark:text-neutral-200 leading-relaxed">
        {confirmText}
      </span>
    </label>
  </section>
);

interface Level2WorkspaceLabProps {
  kind: Level2ModuleKind;
  progressState: Level2TaskProgressState;
  onUpdateState: (
    updater: (prev: Level2TaskProgressState) => Level2TaskProgressState
  ) => void;
}

export const Level2WorkspaceLab: React.FC<Level2WorkspaceLabProps> = ({
  kind,
  progressState,
  onUpdateState,
}) => {
  const computed = computeWorkspaceModuleProgress(kind, progressState);
  if (!computed) return null;
  const simDoneCount = computed.missions.filter((m) => m.ok).length;

  if (kind === 'p22-docs-collab') {
    return (
      <div className="space-y-4">
        <SimSectionHeader
          title="Kolaborasi Ringan Google Docs: Suggesting, @mention & Version History"
          simDoneCount={simDoneCount}
        />
        <MissionChecklistGrid items={computed.missions} />

        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-4 space-y-3">
          <Workspace9DotLauncher
            targetAppId="docs"
            targetAppLabel="Google Docs"
            appOpened={progressState.p22OpenedApp}
            onOpenApp={() =>
              onUpdateState((p) => ({ ...p, p22OpenedApp: true }))
            }
            onShareClick={() =>
              onUpdateState((p) => ({ ...p, p22SharedCollab: true }))
            }
            shareDone={progressState.p22SharedCollab}
          />

          <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1C1D20] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#1E293B] dark:text-white">
                Mode Dokumen &amp; Riwayat Versi:
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!progressState.p22OpenedApp}
                  onClick={() =>
                    onUpdateState((p) => ({ ...p, p22SuggestingOn: true }))
                  }
                  className={`h-8 px-3 rounded-lg text-[11px] font-semibold border cursor-pointer disabled:opacity-45 ${
                    progressState.p22SuggestingOn
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                  }`}
                >
                  {progressState.p22SuggestingOn
                    ? '✓ Mode: Suggesting (Saran Aktif)'
                    : 'Ubah Mode → Suggesting'}
                </button>

                <button
                  type="button"
                  disabled={!progressState.p22OpenedApp}
                  onClick={() =>
                    onUpdateState((p) => ({ ...p, p22VersionRestored: true }))
                  }
                  className={`h-8 px-3 rounded-lg text-[11px] font-semibold border inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 ${
                    progressState.p22VersionRestored
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>
                    {progressState.p22VersionRestored
                      ? 'Version History Dipulihkan ✓'
                      : 'File → Version History (Restore)'}
                  </span>
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200/70 dark:border-white/10 bg-slate-50/70 dark:bg-[#131314] p-3 text-xs leading-relaxed text-slate-700 dark:text-neutral-300">
              <p>
                &ldquo;Kegiatan belajar komputer kelas berjalan tiap hari{' '}
                {progressState.p22SuggestingOn ? (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-400/50">
                    + Minggu pukul 13.00 WIB (Usulan Suggesting)
                  </span>
                ) : (
                  <span className="text-slate-400 italic">[belum ada saran]</span>
                )}
                &rdquo;
              </p>
              {progressState.p22VersionRestored && (
                <p className="mt-2 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  ✓ Paragraf naskah yang sempat terhapus 10 menit lalu berhasil dipulihkan dari Version History!
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="p22-comment-mention"
                className="block text-[11px] font-medium text-slate-600 dark:text-neutral-300"
              >
                Kotak Komentar (gunakan simbol @ untuk menyebut teman, mis. @Budi tolong cek paragraf 1):
              </label>
              <input
                id="p22-comment-mention"
                type="text"
                disabled={!progressState.p22OpenedApp}
                value={progressState.p22CommentMention}
                onChange={(e) => {
                  const v = e.target.value;
                  onUpdateState((p) => ({ ...p, p22CommentMention: v }));
                }}
                placeholder="Ketik @nama lalu catatan komentar..."
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] text-xs text-[#1E293B] dark:text-white disabled:opacity-45"
              />
            </div>
          </div>
        </section>

        <GuidedPracticeCard
          title="Praktik Kolaborasi Google Docs bersama Teman / Mentor"
          description="Praktikkan berbagi dokumen, mode saran (Suggesting), komentar @mention, dan cek riwayat versi langsung di Google Docs akunmu."
          steps={[
            'Buka Google Docs dari ikon 9 titik (atau tombol di samping), buat dokumen catatan singkat lalu klik Share ke teman 1 batch sebagai Commenter atau Editor.',
            'Klik ikon pensil di kanan atas toolbar lalu ganti dari Editing ke Suggesting, dan coba beri 1 usulan kata.',
            'Tambahkan 1 komentar memakai tanda @ (contoh @nama teman), lalu buka File → Version history → See version history bersama Mentor.',
          ]}
          externalUrl="https://docs.google.com"
          externalLabel="Buka Google Docs"
          linkId="p22-real-link"
          linkLabel="Tautan Google Docs Kolaborasi (Opsional untuk cek Mentor):"
          linkValue={progressState.p22RealLink}
          linkPlaceholder="Tempel tautan Google Docs latihanmu (opsional)..."
          onLinkChange={(val) =>
            onUpdateState((p) => ({ ...p, p22RealLink: val }))
          }
          confirmed={progressState.p22GuidedConfirmed}
          confirmText="Saya sudah mempraktikkan Share akses Docs, Mode Suggesting, komentar @mention, dan melihat Version History bersama Mentor."
          onConfirmChange={(checked) =>
            onUpdateState((p) => ({ ...p, p22GuidedConfirmed: checked }))
          }
        />
      </div>
    );
  }

  if (kind === 'p23-docs-format') {
    return (
      <div className="space-y-4">
        <SimSectionHeader
          title="Masuk Google Workspace (9 Titik) & Dasar Google Docs"
          simDoneCount={simDoneCount}
        />
        <MissionChecklistGrid items={computed.missions} />

        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-4 space-y-3">
          <Workspace9DotLauncher
            targetAppId="docs"
            targetAppLabel="Google Docs"
            appOpened={progressState.p23OpenedApp}
            onOpenApp={() =>
              onUpdateState((p) => ({ ...p, p23OpenedApp: true }))
            }
            fileName={progressState.p23FileName}
            onFileNameChange={(name) =>
              onUpdateState((p) => ({ ...p, p23FileName: name }))
            }
            filePlaceholder="Contoh: 20261211_Catatan_Kelas_Nama"
            defaultFileHint="Untitled document"
            onShareClick={() =>
              onUpdateState((p) => ({ ...p, p23SharedMode: 'viewer' }))
            }
            shareDone={progressState.p23SharedMode === 'viewer'}
            onEmailClick={() =>
              onUpdateState((p) => ({ ...p, p23SharedMode: 'email' }))
            }
            emailDone={progressState.p23SharedMode === 'email'}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1C1D20] px-3.5 py-2.5 text-xs">
            <span className="text-slate-600 dark:text-neutral-300">
              Lokasi Penyimpanan Drive:
            </span>
            <button
              type="button"
              disabled={!progressState.p23OpenedApp}
              onClick={() =>
                onUpdateState((p) => ({ ...p, p23FolderSaved: true }))
              }
              className={`h-8 px-3 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 border cursor-pointer disabled:opacity-45 ${
                progressState.p23FolderSaved
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
              }`}
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>
                {progressState.p23FolderSaved
                  ? 'Tersimpan di My Drive > Tugas_L2 ✓'
                  : 'Simpan ke Folder My Drive > Tugas_L2'}
              </span>
            </button>
          </div>

          <textarea
            rows={3}
            disabled={!progressState.p23OpenedApp}
            value={progressState.p23BodyText}
            onChange={(e) => {
              const v = e.target.value;
              onUpdateState((p) => ({ ...p, p23BodyText: v }));
            }}
            placeholder={
              progressState.p23OpenedApp
                ? 'Ketik 1–2 kalimat catatan singkat Anda di kertas Google Docs ini...'
                : 'Buka Google Docs dari ikon 9 titik di atas terlebih dahulu...'
            }
            className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1C1D20] text-xs text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C] disabled:opacity-50"
          />
        </section>

        <GuidedPracticeCard
          title="Praktik Langsung di Akun Google Docs Siswa"
          description="Buka Google Docs asli lewat ikon 9 titik akun Gmail belajarmu, lalu praktikkan langkah dasar ini bersama Mentor."
          steps={[
            'Klik tombol Buka Google Docs di samping (atau klik ikon 9 titik di browser lalu pilih Docs) dan buat Blank document.',
            'Klik teks "Untitled document" di pojok kiri atas lalu Rename menjadi namamu (contoh: 20261211_Catatan_Nama).',
            'Ketik 2–3 baris perkenalan singkat, lihat tulisan "Saved to Drive", lalu tes klik Share atau File → Email → Email this file.',
          ]}
          externalUrl="https://docs.google.com"
          externalLabel="Buka Google Docs"
          linkId="p23-real-link"
          linkLabel="Tautan Google Docs / Catatan Praktik (Opsional untuk cek Mentor):"
          linkValue={progressState.p23RealLink}
          linkPlaceholder="Tempel tautan Google Docs buatanmu (opsional)..."
          onLinkChange={(val) =>
            onUpdateState((p) => ({ ...p, p23RealLink: val }))
          }
          confirmed={progressState.p23GuidedConfirmed}
          confirmText="Saya sudah mempraktikkan membuka Google Docs lewat Workspace, mengganti nama file (Rename), mengetik singkat, dan mengecek Share/Email bersama Mentor."
          onConfirmChange={(checked) =>
            onUpdateState((p) => ({ ...p, p23GuidedConfirmed: checked }))
          }
        />
      </div>
    );
  }

  if (kind === 'p24-sheets-basics') {
    const sampleRows = [
      { id: 'nama', cell: 'A2', sample: 'Buku Tulis', expected: 'Text' },
      { id: 'harga', cell: 'B2', sample: '15000', expected: 'Number' },
    ] as const;

    return (
      <div className="space-y-4">
        <SimSectionHeader
          title="Dasar Google Sheets: Buka, Rename, Isi Sel & Freeze Baris 1"
          simDoneCount={simDoneCount}
        />
        <MissionChecklistGrid items={computed.missions} />

        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-4 space-y-3">
          <Workspace9DotLauncher
            targetAppId="sheets"
            targetAppLabel="Google Sheets"
            appOpened={progressState.p24OpenedApp}
            onOpenApp={() =>
              onUpdateState((p) => ({ ...p, p24OpenedApp: true }))
            }
            fileName={progressState.p24FileName}
            onFileNameChange={(name) =>
              onUpdateState((p) => ({ ...p, p24FileName: name }))
            }
            filePlaceholder="Contoh: Daftar_Inventaris_Nama"
            defaultFileHint="Untitled spreadsheet"
            onShareClick={() =>
              onUpdateState((p) => ({ ...p, p24SharedDone: true }))
            }
            shareDone={progressState.p24SharedDone}
          />

          <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1C1D20] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                Mini Grid Sel: Pilih tipe data yang benar &amp; kunci Baris 1
              </p>
              <button
                type="button"
                disabled={!progressState.p24OpenedApp}
                onClick={() =>
                  onUpdateState((p) => ({
                    ...p,
                    freezeRowEnabled: !p.freezeRowEnabled,
                  }))
                }
                className={`h-8 px-3 rounded-lg text-[11px] font-semibold border cursor-pointer disabled:opacity-45 ${
                  progressState.freezeRowEnabled
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                }`}
              >
                {progressState.freezeRowEnabled
                  ? '✓ View → Freeze 1 Row Aktif'
                  : 'Aktifkan View → Freeze 1 Row'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {sampleRows.map((row) => {
                const picked = progressState.cellTypes[row.id];
                const ok = picked === row.expected;
                return (
                  <div
                    key={row.id}
                    className={`rounded-xl border p-3 space-y-2 ${
                      picked
                        ? ok
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/60'
                          : 'bg-red-50/70 dark:bg-red-950/25 border-red-400/60'
                        : 'bg-slate-50/70 dark:bg-[#131314] border-slate-200 dark:border-white/10'
                    }`}
                  >
                    <p className="font-mono text-xs font-bold text-[#1E293B] dark:text-white">
                      Sel {row.cell}: &ldquo;{row.sample}&rdquo;
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['Text', 'Number', 'Date'] as const).map((tp) => (
                        <button
                          key={tp}
                          type="button"
                          disabled={!progressState.p24OpenedApp}
                          onClick={() =>
                            onUpdateState((p) => ({
                              ...p,
                              cellTypes: { ...p.cellTypes, [row.id]: tp },
                            }))
                          }
                          className={`h-7 rounded-md text-[11px] font-semibold border cursor-pointer disabled:opacity-45 ${
                            picked === tp
                              ? tp === row.expected
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-[#C81E1E] text-white border-[#C81E1E]'
                              : 'bg-white dark:bg-[#1C1D20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                          }`}
                        >
                          {tp}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <GuidedPracticeCard
          title="Praktik Langsung di Google Sheets Siswa"
          description="Buat daftar tabel sederhana berisi 4–5 baris di Google Sheets akunmu dengan bimbingan Mentor."
          steps={[
            'Buka Google Sheets lewat ikon 9 titik (atau tombol di samping), lalu Rename file "Untitled spreadsheet".',
            'Buat judul kolom di Baris 1 (Nama Barang | Harga | Tanggal), lalu aktifkan View → Freeze → 1 row.',
            'Isi 3–4 baris angka murni (tanpa mengetik huruf "Rp"), cek tersimpan di Drive, lalu Share link sebagai Viewer.',
          ]}
          externalUrl="https://sheets.google.com"
          externalLabel="Buka Google Sheets"
          linkId="p24-real-link"
          linkLabel="Tautan Google Sheets (Opsional untuk cek Mentor):"
          linkValue={progressState.p24RealLink}
          linkPlaceholder="Tempel tautan Google Sheets-mu (opsional)..."
          onLinkChange={(val) =>
            onUpdateState((p) => ({ ...p, p24RealLink: val }))
          }
          confirmed={progressState.p24GuidedConfirmed}
          confirmText="Saya sudah membuka Google Sheets, mengganti nama file, mengisi sel bersih + Freeze 1 row, dan membagikan tautannya bersama Mentor."
          onConfirmChange={(checked) =>
            onUpdateState((p) => ({ ...p, p24GuidedConfirmed: checked }))
          }
        />
      </div>
    );
  }

  if (kind === 'p25-sheets-formula') {
    return (
      <div className="space-y-4">
        <SimSectionHeader
          title="Google Sheets Ringan: Rumus Perkalian & =SUM"
          simDoneCount={simDoneCount}
        />
        <MissionChecklistGrid items={computed.missions} />

        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-4 space-y-3">
          <Workspace9DotLauncher
            targetAppId="sheets"
            targetAppLabel="Google Sheets"
            appOpened
            onOpenApp={() => undefined}
            fileName={progressState.p25FileName}
            onFileNameChange={(name) =>
              onUpdateState((p) => ({ ...p, p25FileName: name }))
            }
            filePlaceholder="Contoh: Belanja_Alat_Tulis_L2"
            defaultFileHint="Untitled spreadsheet"
            onShareClick={() =>
              onUpdateState((p) => ({ ...p, p25SharedDone: true }))
            }
            shareDone={progressState.p25SharedDone}
            onEmailClick={() =>
              onUpdateState((p) => ({ ...p, p25SharedDone: true }))
            }
            emailDone={progressState.p25SharedDone}
          />

          <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1C1D20] p-3.5 overflow-x-auto space-y-3">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-slate-400 font-mono text-[11px]">
                  <th className="py-1.5 pr-3">A (Item)</th>
                  <th className="py-1.5 pr-3">B (Qty)</th>
                  <th className="py-1.5 pr-3">C (Harga)</th>
                  <th className="py-1.5">D (Subtotal)</th>
                </tr>
              </thead>
              <tbody className="font-mono text-[#1E293B] dark:text-white">
                <tr className="border-b border-slate-100 dark:border-white/[0.05]">
                  <td className="py-2 pr-3 font-sans font-semibold">Pensil</td>
                  <td className="py-2 pr-3">2</td>
                  <td className="py-2 pr-3">3.000</td>
                  <td className="py-2 font-bold text-emerald-600 dark:text-emerald-400">
                    {progressState.p25RowFormulaDone ? 'Rp6.000' : '(Klik rumus di bawah)'}
                  </td>
                </tr>
                <tr className="border-b border-slate-100 dark:border-white/[0.05]">
                  <td className="py-2 pr-3 font-sans font-semibold">Buku Tulis</td>
                  <td className="py-2 pr-3">3</td>
                  <td className="py-2 pr-3">5.000</td>
                  <td className="py-2 font-bold text-emerald-600 dark:text-emerald-400">
                    {progressState.p25RowFormulaDone ? 'Rp15.000' : '(Menunggu =B*C)'}
                  </td>
                </tr>
                <tr>
                  <td colSpan={3} className="py-2 pr-3 font-sans font-bold text-right">
                    Total Belanja:
                  </td>
                  <td className="py-2 font-bold text-[#C81E1E] dark:text-[#E5B94C]">
                    {progressState.p25SumFormulaDone ? 'Rp21.000' : '(Menunggu =SUM)'}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateState((p) => ({ ...p, p25RowFormulaDone: true }))
                }
                className={`h-8 px-3 rounded-lg font-mono text-xs font-semibold border cursor-pointer ${
                  progressState.p25RowFormulaDone
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-[#131314] text-[#1E293B] dark:text-white border-slate-200 dark:border-white/15'
                }`}
              >
                {progressState.p25RowFormulaDone
                  ? '✓ Terpasang =B2*C2'
                  : 'Terapkan =B2*C2 di Kolom D'}
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateState((p) => ({ ...p, p25SumFormulaDone: true }))
                }
                className={`h-8 px-3 rounded-lg font-mono text-xs font-semibold border cursor-pointer ${
                  progressState.p25SumFormulaDone
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-[#131314] text-[#1E293B] dark:text-white border-slate-200 dark:border-white/15'
                }`}
              >
                {progressState.p25SumFormulaDone
                  ? '✓ Terpasang =SUM(D2:D3)'
                  : 'Terapkan =SUM(D2:D3)'}
              </button>
            </div>
          </div>
        </section>

        <GuidedPracticeCard
          title="Praktik Rumus =SUM Sederhana di Google Sheets"
          description="Lanjutkan sheet latihanmu atau buat tabel 3 barang belanja ringan lalu hitung otomatis dengan rumus."
          steps={[
            'Buka Google Sheets, isi 3 nama barang beserta jumlah dan harganya.',
            'Pada kolom Total, awali dengan tanda = untuk mengalikan baris (=B2*C2) lalu jumlahkan semua memakai =SUM(...).',
            'Pastikan file sudah di-Rename, tersimpan di Drive, lalu Share atau File → Email → Email this file ke Mentor.',
          ]}
          externalUrl="https://sheets.google.com"
          externalLabel="Buka Google Sheets"
          linkId="p25-real-link"
          linkLabel="Tautan Google Sheets Belanja (Opsional untuk cek Mentor):"
          linkValue={progressState.p25RealLink}
          linkPlaceholder="Tempel tautan Google Sheets-mu (opsional)..."
          onLinkChange={(val) =>
            onUpdateState((p) => ({ ...p, p25RealLink: val }))
          }
          confirmed={progressState.p25GuidedConfirmed}
          confirmText="Saya sudah mempraktikkan rumus perkalian & =SUM sederhana di Google Sheets serta membagikannya ke Mentor."
          onConfirmChange={(checked) =>
            onUpdateState((p) => ({ ...p, p25GuidedConfirmed: checked }))
          }
        />
      </div>
    );
  }

  if (kind === 'p26-slides-master') {
    const themes = [
      { id: 'clean', label: 'Putih Bersih', bg: 'bg-white text-slate-900 border-slate-300' },
      { id: 'navy', label: 'Biru Profesional', bg: 'bg-slate-900 text-white border-sky-400' },
      { id: 'warm', label: 'Krem Hangat', bg: 'bg-amber-50 text-slate-900 border-amber-400' },
    ];
    const pickedTheme =
      themes.find((t) => t.id === progressState.p26Theme) ?? themes[0];

    return (
      <div className="space-y-4">
        <SimSectionHeader
          title="Dasar Google Slides: Buka, Rename, Tema & 2 Slide Ringkas"
          simDoneCount={simDoneCount}
        />
        <MissionChecklistGrid items={computed.missions} />

        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-4 space-y-3">
          <Workspace9DotLauncher
            targetAppId="slides"
            targetAppLabel="Google Slides"
            appOpened={progressState.p26OpenedApp}
            onOpenApp={() =>
              onUpdateState((p) => ({ ...p, p26OpenedApp: true }))
            }
            fileName={progressState.p26FileName}
            onFileNameChange={(name) =>
              onUpdateState((p) => ({ ...p, p26FileName: name }))
            }
            filePlaceholder="Contoh: Profil_Diri_Nama_L2"
            defaultFileHint="Untitled presentation"
            onShareClick={() =>
              onUpdateState((p) => ({ ...p, p26SharedDone: true }))
            }
            shareDone={progressState.p26SharedDone}
          />

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400">
              Pilih Tema Slide:
            </span>
            {themes.map((th) => (
              <button
                key={th.id}
                type="button"
                disabled={!progressState.p26OpenedApp}
                onClick={() =>
                  onUpdateState((p) => ({ ...p, p26Theme: th.id }))
                }
                className={`h-7 px-3 rounded-lg text-[11px] font-semibold border cursor-pointer disabled:opacity-45 ${
                  progressState.p26Theme === th.id
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#1C1D20] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                }`}
              >
                {th.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className={`rounded-xl border p-3.5 space-y-2 ${pickedTheme.bg}`}>
              <span className="text-[10px] font-bold uppercase opacity-60">
                Slide 1 · Judul Presentasi
              </span>
              <input
                type="text"
                disabled={!progressState.p26OpenedApp}
                value={progressState.p26SlideTitle}
                onChange={(e) => {
                  const v = e.target.value;
                  onUpdateState((p) => ({ ...p, p26SlideTitle: v }));
                }}
                placeholder="Tulis judul (mis. Halo, Saya Budi)..."
                className="w-full h-9 px-2.5 rounded-lg border border-current/20 bg-transparent text-xs font-bold focus:outline-none"
              />
            </div>

            <div className={`rounded-xl border p-3.5 space-y-2 ${pickedTheme.bg}`}>
              <span className="text-[10px] font-bold uppercase opacity-60">
                Slide 2 · Poin Ringkas (Anti-Paragraf Penuh)
              </span>
              <input
                type="text"
                disabled={!progressState.p26OpenedApp}
                value={progressState.p26SlidePoint}
                onChange={(e) => {
                  const v = e.target.value;
                  onUpdateState((p) => ({ ...p, p26SlidePoint: v }));
                }}
                placeholder="Isi 1–2 poin singkat (mis. Hobi: Membaca & Koding)..."
                className="w-full h-9 px-2.5 rounded-lg border border-current/20 bg-transparent text-xs focus:outline-none"
              />
            </div>
          </div>
        </section>

        <GuidedPracticeCard
          title="Praktik Membuat 2–3 Slide Ringkas di Google Slides"
          description="Praktikkan membuat presentasi perkenalan sederhana di Google Slides akunmu bersama Mentor."
          steps={[
            'Buka Google Slides dari ikon 9 titik, klik Blank presentation, lalu Rename judul file-nya.',
            'Pilih 1 tema di panel kanan, buat cukup 2–3 slide singkat (Slide 1: Nama & Kelas, Slide 2: Hobi/Cita-cita).',
            'Pastikan tersimpan otomatis di Drive, lalu Share link (Viewer) atau kirim ke Email teman/Mentor.',
          ]}
          externalUrl="https://slides.google.com"
          externalLabel="Buka Google Slides"
          linkId="p26-real-link"
          linkLabel="Tautan Google Slides (Opsional untuk cek Mentor):"
          linkValue={progressState.p26RealLink}
          linkPlaceholder="Tempel tautan Google Slides-mu (opsional)..."
          onLinkChange={(val) =>
            onUpdateState((p) => ({ ...p, p26RealLink: val }))
          }
          confirmed={progressState.p26GuidedConfirmed}
          confirmText="Saya sudah membuat 2–3 slide singkat di Google Slides, mengganti nama file, dan mencoba fitur Share bersama Mentor."
          onConfirmChange={(checked) =>
            onUpdateState((p) => ({ ...p, p26GuidedConfirmed: checked }))
          }
        />
      </div>
    );
  }

  if (kind === 'p27-forms-types') {
    const formOpts = ['Short answer', 'Multiple choice', 'Checkboxes'] as const;

    return (
      <div className="space-y-4">
        <SimSectionHeader
          title="Dasar Google Forms: Buka, Rename, Tipe Soal & Send"
          simDoneCount={simDoneCount}
        />
        <MissionChecklistGrid items={computed.missions} />

        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-4 space-y-3">
          <Workspace9DotLauncher
            targetAppId="forms"
            targetAppLabel="Google Forms"
            appOpened={progressState.p27OpenedApp}
            onOpenApp={() =>
              onUpdateState((p) => ({ ...p, p27OpenedApp: true }))
            }
            fileName={progressState.p27FileName}
            onFileNameChange={(name) =>
              onUpdateState((p) => ({ ...p, p27FileName: name }))
            }
            filePlaceholder="Contoh: Survei_Kelas_Nama_L2"
            defaultFileHint="Untitled form"
            onShareClick={() =>
              onUpdateState((p) => ({ ...p, p27SentDone: true }))
            }
            shareDone={progressState.p27SentDone}
            onEmailClick={() =>
              onUpdateState((p) => ({ ...p, p27SentDone: true }))
            }
            emailDone={progressState.p27SentDone}
          />

          <div className="space-y-2">
            {P27_FORM_QUESTIONS.map((q) => {
              const picked = progressState.formTypes[q.id];
              const isOk = picked === q.expectedType;
              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                    picked
                      ? isOk
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/60'
                        : 'bg-red-50/70 dark:bg-red-950/25 border-red-400/60'
                      : 'bg-white dark:bg-[#1C1D20] border-slate-200 dark:border-white/10'
                  }`}
                >
                  <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                    {q.question}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {formOpts.map((tp) => (
                      <button
                        key={tp}
                        type="button"
                        disabled={!progressState.p27OpenedApp}
                        onClick={() =>
                          onUpdateState((p) => ({
                            ...p,
                            formTypes: { ...p.formTypes, [q.id]: tp },
                          }))
                        }
                        className={`h-7 px-2.5 rounded-md text-[11px] font-semibold border cursor-pointer disabled:opacity-45 ${
                          picked === tp
                            ? tp === q.expectedType
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-[#C81E1E] text-white border-[#C81E1E]'
                            : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                        }`}
                      >
                        {tp}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1C1D20] px-3.5 py-2.5">
            <span className="text-xs font-semibold text-[#1E293B] dark:text-white">
              Wajib Diisi Sebelum Kirim (Required):
            </span>
            <button
              type="button"
              disabled={!progressState.p27OpenedApp}
              onClick={() =>
                onUpdateState((p) => ({
                  ...p,
                  p27RequiredOn: !p.p27RequiredOn,
                }))
              }
              className={`h-8 px-3 rounded-lg text-[11px] font-semibold border cursor-pointer disabled:opacity-45 ${
                progressState.p27RequiredOn
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
              }`}
            >
              {progressState.p27RequiredOn ? 'Required: ON ✓' : 'Nyalakan Required'}
            </button>
          </div>
        </section>

        <GuidedPracticeCard
          title="Praktik Membuat Form Ringan di Google Forms Asli"
          description="Buat 1 formulir mini berisi 3 pertanyaan ringan, rename, dan kirim tautannya ke teman/Mentor."
          steps={[
            'Buka Google Forms lewat ikon 9 titik (atau Google Drive → + New → Google Forms), lalu Rename form.',
            'Tambahkan 3 pertanyaan ringan (Nama Lengkap, Pilihan Kelas, Hobi) dan aktifkan sakelar Required.',
            'Klik tombol Send di pojok kanan atas untuk menyalin link (atau kirim via Email) lalu uji buka lewat Preview.',
          ]}
          externalUrl="https://forms.google.com"
          externalLabel="Buka Google Forms"
          linkId="p27-real-link"
          linkLabel="Tautan Google Forms Buatanmu (Opsional untuk cek Mentor):"
          linkValue={progressState.p27RealLink}
          linkPlaceholder="Tempel tautan Send link Google Form-mu (opsional)..."
          onLinkChange={(val) =>
            onUpdateState((p) => ({ ...p, p27RealLink: val }))
          }
          confirmed={progressState.p27GuidedConfirmed}
          confirmText="Saya sudah membuat 1 Google Form ringan, mengganti namanya, mengaktifkan Required, dan mencoba tombol Send bersama Mentor."
          onConfirmChange={(checked) =>
            onUpdateState((p) => ({ ...p, p27GuidedConfirmed: checked }))
          }
        />
      </div>
    );
  }

  if (kind === 'p28-forms-logic') {
    return (
      <div className="space-y-4">
        <SimSectionHeader
          title="Google Forms: Tab Responses, Validasi Ringan & Link to Sheets"
          simDoneCount={simDoneCount}
        />
        <MissionChecklistGrid items={computed.missions} />

        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1C1D20] p-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateState((p) => ({ ...p, p28ResponsesViewed: true }))
                }
                className={`h-8 px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                  progressState.p28ResponsesViewed
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                }`}
              >
                {progressState.p28ResponsesViewed
                  ? 'Tab Responses (5 Jawaban) ✓'
                  : 'Buka Tab Responses'}
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateState((p) => ({ ...p, p28ValidationOn: true }))
                }
                className={`h-8 px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                  progressState.p28ValidationOn
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                }`}
              >
                {progressState.p28ValidationOn
                  ? 'Validasi: Hanya Angka ✓'
                  : 'Aktifkan Validasi Angka'}
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                onUpdateState((p) => ({ ...p, p28SharedDone: true }))
              }
              className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                progressState.p28SharedDone
                  ? 'bg-emerald-600 text-white'
                  : 'bg-sky-600 hover:bg-sky-700 text-white'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>
                {progressState.p28SharedDone
                  ? 'Rekap Sheets Dibagikan ✓'
                  : 'Share / Email Rekap'}
              </span>
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1C1D20] p-3.5 flex flex-col sm:flex-row sm:items-center gap-2.5">
            <span className="text-xs font-semibold text-[#1E293B] dark:text-white shrink-0">
              Link to Sheets → Rename File Rekap:
            </span>
            <input
              type="text"
              value={progressState.p28LinkedSheetName}
              onChange={(e) => {
                const v = e.target.value;
                onUpdateState((p) => ({ ...p, p28LinkedSheetName: v }));
              }}
              placeholder="Contoh: Rekap_Survei_Kelas_L2"
              className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] text-xs font-semibold text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
            />
          </div>
        </section>

        <GuidedPracticeCard
          title="Praktik Menghubungkan Form ke Google Sheets"
          description="Cek hasil isian form dari pertemuan sebelumnya dan simpan otomatis ke Google Sheets."
          steps={[
            'Buka Google Forms yang sudah dibuat, klik tab Responses di bagian atas.',
            'Klik tombol hijau "Link to Sheets" dan beri nama file spreadsheet rekapnya (Rename).',
            'Buka Google Drive untuk memastikan file Sheets rekap sudah otomatis tersimpan, lalu Share ke Mentor.',
          ]}
          externalUrl="https://forms.google.com"
          externalLabel="Buka Google Forms"
          linkId="p28-real-link"
          linkLabel="Tautan Sheets Rekap Jawaban (Opsional untuk cek Mentor):"
          linkValue={progressState.p28RealLink}
          linkPlaceholder="Tempel tautan Sheets hasil rekap Form (opsional)..."
          onLinkChange={(val) =>
            onUpdateState((p) => ({ ...p, p28RealLink: val }))
          }
          confirmed={progressState.p28GuidedConfirmed}
          confirmText="Saya sudah mengecek tab Responses, mengklik Link to Sheets, dan mengecek file rekapnya tersimpan di Google Drive bersama Mentor."
          onConfirmChange={(checked) =>
            onUpdateState((p) => ({ ...p, p28GuidedConfirmed: checked }))
          }
        />
      </div>
    );
  }

  if (kind === 'p29-calendar') {
    return (
      <div className="space-y-4">
        <SimSectionHeader
          title="Dasar Google Calendar: Catat Jadwal, Pengingat & Undang Teman"
          simDoneCount={simDoneCount}
        />
        <MissionChecklistGrid items={computed.missions} />

        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-4 space-y-3">
          <Workspace9DotLauncher
            targetAppId="calendar"
            targetAppLabel="Google Calendar"
            appOpened={progressState.p29OpenedApp}
            onOpenApp={() =>
              onUpdateState((p) => ({ ...p, p29OpenedApp: true }))
            }
          />

          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1C1D20] p-3.5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                disabled={!progressState.p29OpenedApp}
                value={progressState.p29EventTitle}
                onChange={(e) => {
                  const v = e.target.value;
                  onUpdateState((p) => ({ ...p, p29EventTitle: v }));
                }}
                placeholder="Judul jadwal (mis. Latihan Mengetik L2)..."
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] text-xs text-[#1E293B] dark:text-white disabled:opacity-45"
              />
              <input
                type="email"
                disabled={!progressState.p29OpenedApp}
                value={progressState.p29GuestEmail}
                onChange={(e) => {
                  const v = e.target.value;
                  onUpdateState((p) => ({ ...p, p29GuestEmail: v }));
                }}
                placeholder="Add guests (email teman/mentor)..."
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] text-xs text-[#1E293B] dark:text-white disabled:opacity-45"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={!progressState.p29OpenedApp}
                onClick={() =>
                  onUpdateState((p) => ({
                    ...p,
                    p29ReminderSet: !p.p29ReminderSet,
                  }))
                }
                className={`h-8 px-3 rounded-lg text-xs font-semibold border cursor-pointer disabled:opacity-45 ${
                  progressState.p29ReminderSet
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                }`}
              >
                {progressState.p29ReminderSet
                  ? '✓ Pengingat 10 Menit Aktif'
                  : 'Pasang Pengingat 10 Menit'}
              </button>

              <button
                type="button"
                disabled={!progressState.p29OpenedApp}
                onClick={() =>
                  onUpdateState((p) => ({ ...p, p29SentDone: true }))
                }
                className={`h-8 px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 ${
                  progressState.p29SentDone
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:text-[#131314] text-white'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {progressState.p29SentDone
                    ? 'Jadwal Disimpan & Undangan Terkirim ✓'
                    : 'Save & Send Undangan'}
                </span>
              </button>
            </div>
          </div>
        </section>

        <GuidedPracticeCard
          title="Praktik Membuat 1 Jadwal di Google Calendar Asli"
          description="Buat 1 pengingat jadwal belajar minggu ini di akun Google Calendar masing-masing bersama Mentor."
          steps={[
            'Buka Google Calendar dari ikon 9 titik (atau tombol di samping).',
            'Klik "+ Create" → Event, ketik judul jadwal belajar, tentukan hari/jam, dan pastikan ada pengingat 10–30 menit sebelumnya.',
            'Masukkan 1 alamat email teman 1 batch atau Mentor di kolom "Add guests", lalu klik Save → Send.',
          ]}
          externalUrl="https://calendar.google.com"
          externalLabel="Buka Google Calendar"
          linkId="p29-real-link"
          linkLabel="Judul Jadwal / Email Tamu yang Diundang (Opsional):"
          linkValue={progressState.p29RealLink}
          linkPlaceholder="Contoh: Latihan Kelas Minggu 13:00 — mengundang @gmail.com"
          onLinkChange={(val) =>
            onUpdateState((p) => ({ ...p, p29RealLink: val }))
          }
          confirmed={progressState.p29GuidedConfirmed}
          confirmText="Saya sudah membuat 1 jadwal di Google Calendar, menyetel pengingat, dan mencoba mengundang email teman/Mentor."
          onConfirmChange={(checked) =>
            onUpdateState((p) => ({ ...p, p29GuidedConfirmed: checked }))
          }
        />
      </div>
    );
  }

  if (kind === 'p30-meet') {
    return (
      <div className="space-y-4">
        <SimSectionHeader
          title="Dasar Google Meet: Masuk Ruang, Kontrol Dasar & Bagikan Tab"
          simDoneCount={simDoneCount}
        />
        <MissionChecklistGrid items={computed.missions} />

        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-4 space-y-3">
          <Workspace9DotLauncher
            targetAppId="meet"
            targetAppLabel="Google Meet"
            appOpened={progressState.p30OpenedApp}
            onOpenApp={() =>
              onUpdateState((p) => ({ ...p, p30OpenedApp: true }))
            }
          />

          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-[#1B1C1E] text-white p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-neutral-300">
                Simulator Ruang Kontrol Google Meet
              </span>
              <button
                type="button"
                disabled={!progressState.p30OpenedApp}
                onClick={() =>
                  onUpdateState((p) => ({ ...p, p30CopiedLink: true }))
                }
                className={`h-7 px-2.5 rounded-md text-[11px] font-semibold cursor-pointer disabled:opacity-45 ${
                  progressState.p30CopiedLink
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                {progressState.p30CopiedLink
                  ? '✓ Link Rapat Disalin'
                  : 'Copy Joining Info'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!progressState.p30OpenedApp}
                onClick={() =>
                  onUpdateState((p) => ({ ...p, p30MicTested: true }))
                }
                className={`h-9 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 ${
                  progressState.p30MicTested
                    ? 'bg-emerald-600 text-white'
                    : 'bg-red-600 text-white'
                }`}
              >
                {progressState.p30MicTested ? (
                  <Mic className="w-3.5 h-3.5" />
                ) : (
                  <MicOff className="w-3.5 h-3.5" />
                )}
                <span>Mic (Ctrl+D)</span>
              </button>

              <button
                type="button"
                disabled={!progressState.p30OpenedApp}
                onClick={() =>
                  onUpdateState((p) => ({ ...p, p30CamTested: true }))
                }
                className={`h-9 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 ${
                  progressState.p30CamTested
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white/10 text-white'
                }`}
              >
                {progressState.p30CamTested ? (
                  <Video className="w-3.5 h-3.5" />
                ) : (
                  <VideoOff className="w-3.5 h-3.5" />
                )}
                <span>Kamera (Ctrl+E)</span>
              </button>

              <button
                type="button"
                disabled={!progressState.p30OpenedApp}
                onClick={() =>
                  onUpdateState((p) => ({ ...p, p30PresentMode: 'tab' }))
                }
                className={`h-9 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 ${
                  progressState.p30PresentMode === 'tab'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-sky-600 text-white'
                }`}
              >
                <MonitorUp className="w-3.5 h-3.5" />
                <span>
                  {progressState.p30PresentMode === 'tab'
                    ? 'Present → A Tab Aman ✓'
                    : 'Present → A Tab'}
                </span>
              </button>
            </div>

            <input
              type="text"
              disabled={!progressState.p30OpenedApp}
              value={progressState.p30ChatSent}
              onChange={(e) => {
                const v = e.target.value;
                onUpdateState((p) => ({ ...p, p30ChatSent: v }));
              }}
              placeholder="Ketik pesan sopan di panel Chat Meet (mis. Halo Mentor, izin share tab)..."
              className="w-full h-9 px-3 rounded-lg bg-white/10 border border-white/15 text-xs text-white placeholder:text-neutral-400 disabled:opacity-45"
            />
          </div>
        </section>

        <GuidedPracticeCard
          title="Praktik Dasar Google Meet bersama Mentor / Teman"
          description="Latih kebiasaan masuk ruang rapat online yang tertib dan aman."
          steps={[
            'Buka Google Meet lewat ikon 9 titik (atau tombol di samping) dan klik New meeting / masuk link kelas dari Mentor.',
            'Latih menyalakan dan mematikan Mic (Ctrl+D) serta Kamera (Ctrl+E) secara sopan.',
            'Coba fitur Present now → pilih "A tab" untuk membagikan 1 tab Google Docs/Slides (bukan Entire Screen).',
          ]}
          externalUrl="https://meet.google.com"
          externalLabel="Buka Google Meet"
          linkId="p30-real-link"
          linkLabel="Catatan Uji Coba / Link Meet (Opsional):"
          linkValue={progressState.p30SignedLink ?? ''}
          linkPlaceholder="Catat link uji coba Meet atau nama partner latihan (opsional)..."
          onLinkChange={(val) =>
            onUpdateState((p) => ({ ...p, p30SignedLink: val }))
          }
          confirmed={progressState.p30GuidedConfirmed}
          confirmText="Saya sudah mempraktikkan kontrol Mic/Kamera dan membagikan 1 tab aman di Google Meet bersama Mentor."
          onConfirmChange={(checked) =>
            onUpdateState((p) => ({ ...p, p30GuidedConfirmed: checked }))
          }
        />
      </div>
    );
  }

  if (kind === 'p31-event-flow') {
    const sampleFiles = [
      { id: 'f-docs', label: 'Untitled_Docs.gdoc → 20261211_Catatan_L2.gdoc' },
      { id: 'f-sheets', label: 'Untitled_Sheet.gsheet → 20261211_Daftar_L2.gsheet' },
      { id: 'f-slides', label: 'Untitled_Slide.gslides → 20261211_Profil_L2.gslides' },
    ];

    return (
      <div className="space-y-4">
        <SimSectionHeader
          title="Latihan Gabungan Ringan: Rapikan Folder Drive & Kirim via Email"
          simDoneCount={simDoneCount}
        />
        <MissionChecklistGrid items={computed.missions} />

        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-4 space-y-3">
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#1E293B] dark:text-white">
              Langkah 1: Klik setiap berkas untuk merapikan namanya (Rename):
            </p>
            <div className="space-y-1.5">
              {sampleFiles.map((f) => {
                const done = progressState.p31RenamedFiles.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() =>
                      onUpdateState((p) => ({
                        ...p,
                        p31RenamedFiles: p.p31RenamedFiles.includes(f.id)
                          ? p.p31RenamedFiles
                          : [...p.p31RenamedFiles, f.id],
                      }))
                    }
                    className={`w-full text-left rounded-xl border px-3.5 py-2.5 text-xs font-mono flex items-center justify-between cursor-pointer ${
                      done
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/70 text-emerald-800 dark:text-emerald-200'
                        : 'bg-white dark:bg-[#1C1D20] border-slate-200 dark:border-white/10 text-[#1E293B] dark:text-white'
                    }`}
                  >
                    <span>{f.label}</span>
                    <span className="font-sans font-semibold text-[11px]">
                      {done ? 'Renamed ✓' : 'Klik Rename'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateState((p) => ({ ...p, p31MovedFolder: true }))
              }
              className={`h-9 px-3.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer ${
                progressState.p31MovedFolder
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-[#1C1D20] text-[#1E293B] dark:text-white border-slate-200 dark:border-white/15'
              }`}
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>
                {progressState.p31MovedFolder
                  ? 'Dipindahkan ke Tugas_Workspace_L2 ✓'
                  : 'Pindahkan ke 1 Folder Drive'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateState((p) => ({ ...p, p31ShareViewer: true }))
              }
              className={`h-9 px-3.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer ${
                progressState.p31ShareViewer
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-[#1C1D20] text-[#1E293B] dark:text-white border-slate-200 dark:border-white/15'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>
                {progressState.p31ShareViewer
                  ? 'Izin Share: Viewer ✓'
                  : 'Atur Share Folder (Viewer)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateState((p) => ({ ...p, p31EmailPrepared: true }))
              }
              className={`h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                progressState.p31EmailPrepared
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:text-[#131314] text-white'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>
                {progressState.p31EmailPrepared
                  ? 'Link Folder Siap Dikirim via Gmail ✓'
                  : 'Kirim Link Folder via Gmail'}
              </span>
            </button>
          </div>
        </section>

        <GuidedPracticeCard
          title="Praktik Gabungan: Rapikan 1 Folder & Kirim Link via Gmail"
          description="Kumpulkan berkas latihan Docs/Sheets/Slides Anda di 1 folder Google Drive lalu kirim tautannya ke Mentor."
          steps={[
            'Buka Google Drive, buat 1 folder baru (contoh: Portofolio_L2_Nama), lalu pindahkan minimal 2–3 file latihanmu ke dalamnya.',
            'Pastikan semua file sudah di-Rename rapi (bukan "Untitled"), lalu klik kanan folder → Share → atur ke Viewer.',
            'Salin link folder tersebut lalu kirim ke Mentor melalui Gmail (lengkapi Subject & salam singkat).',
          ]}
          externalUrl="https://drive.google.com"
          externalLabel="Buka Google Drive"
          linkId="p31-real-link"
          linkLabel="Tautan Folder Portofolio L2 (Opsional untuk cek Mentor):"
          linkValue={progressState.p31RealLink}
          linkPlaceholder="Tempel tautan folder Drive portofolio L2 Anda (opsional)..."
          onLinkChange={(val) =>
            onUpdateState((p) => ({ ...p, p31RealLink: val }))
          }
          confirmed={progressState.p31GuidedConfirmed}
          confirmText="Saya sudah merapikan file ke 1 folder Google Drive, mengatur izin Share aman, dan mengirim tautannya via Gmail ke Mentor."
          onConfirmChange={(checked) =>
            onUpdateState((p) => ({ ...p, p31GuidedConfirmed: checked }))
          }
        />
      </div>
    );
  }

  // kind === 'p32-final-audit'
  return (
    <div className="space-y-4">
      <SimSectionHeader
        title="Uji Kebiasaan Dasar Google Workspace & Keamanan Akun"
        simDoneCount={simDoneCount}
      />
      <MissionChecklistGrid items={computed.missions} />

      <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-4 space-y-3">
        <Workspace9DotLauncher
          targetAppId="drive"
          targetAppLabel="Google Drive / Docs"
          appOpened={progressState.p32Launched9Dot}
          onOpenApp={() =>
            onUpdateState((p) => ({ ...p, p32Launched9Dot: true }))
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() =>
              onUpdateState((p) => ({ ...p, p32RenameChecked: true }))
            }
            className={`rounded-xl border p-3 text-left text-xs space-y-1 cursor-pointer ${
              progressState.p32RenameChecked
                ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/70'
                : 'bg-white dark:bg-[#1C1D20] border-slate-200 dark:border-white/10'
            }`}
          >
            <p className="font-bold text-[#1E293B] dark:text-white flex items-center justify-between">
              <span>Kebiasaan Rename &amp; Folder</span>
              {progressState.p32RenameChecked && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              )}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400">
              Selalu ganti &ldquo;Untitled&rdquo; dan simpan ke folder yang tepat.
            </p>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateState((p) => ({ ...p, p32SafeShareChecked: true }))
            }
            className={`rounded-xl border p-3 text-left text-xs space-y-1 cursor-pointer ${
              progressState.p32SafeShareChecked
                ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/70'
                : 'bg-white dark:bg-[#1C1D20] border-slate-200 dark:border-white/10'
            }`}
          >
            <p className="font-bold text-[#1E293B] dark:text-white flex items-center justify-between">
              <span>Share Aman &amp; Jaga OTP</span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            </p>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400">
              Bagikan sebagai Viewer untuk pembaca &amp; rahasiakan kode OTP 2FA.
            </p>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateState((p) => ({ ...p, p32SignedOut: true }))
            }
            className={`rounded-xl border p-3 text-left text-xs space-y-1 cursor-pointer ${
              progressState.p32SignedOut
                ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/70'
                : 'bg-white dark:bg-[#1C1D20] border-slate-200 dark:border-white/10'
            }`}
          >
            <p className="font-bold text-[#1E293B] dark:text-white flex items-center justify-between">
              <span>Sign Out PC Lab</span>
              <LogOut className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
            </p>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400">
              Klik untuk keluar dari akun Google sebelum meninggalkan komputer kelas.
            </p>
          </button>
        </div>
      </section>

      <GuidedPracticeCard
        title="Checklist Uji Praktik Akhir Level 2 bersama Mentor"
        description="Tunjukkan langsung kebiasaan dasar Google Workspace Anda kepada Mentor sebelum menutup Level 2."
        steps={[
          'Demonstrasikan cara membuka aplikasi Google Workspace dari ikon 9 titik, Rename 1 file, menyimpan ke folder Drive, dan Share / Send by Email.',
          'Pastikan folder portofolio dasar Level 2 di Google Drive Anda sudah rapi dan aman aksesnya.',
          'Verifikasi target mengetik 10 jari Level 2 (minimal 20 WPM & akurasi > 85%) dan pastikan Sign Out bila memakai komputer umum.',
        ]}
        externalUrl="https://drive.google.com"
        externalLabel="Cek Drive Portofolio"
        linkId="p32-real-link"
        linkLabel="Tautan Folder Portofolio Akhir / Catatan Mentor (Opsional):"
        linkValue={progressState.p32RealLink}
        linkPlaceholder="Tempel link folder Drive akhir Anda jika diminta Mentor (opsional)..."
        onLinkChange={(val) =>
          onUpdateState((p) => ({ ...p, p32RealLink: val }))
        }
        confirmed={progressState.p32GuidedConfirmed}
        confirmText="Saya sudah mendemonstrasikan alur dasar Google Workspace (9 titik, Rename, Folder, Share/Email, Sign Out) dan lolos verifikasi Mentor."
        onConfirmChange={(checked) =>
          onUpdateState((p) => ({ ...p, p32GuidedConfirmed: checked }))
        }
      />
    </div>
  );
};
