import React, { useEffect, useRef, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ChevronRight,
  Columns2,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  FolderTree,
  HardDrive,
  Home,
  Image as ImageIcon,
  Keyboard,
  Layers,
  Minus,
  Monitor,
  Printer,
  RefreshCw,
  RotateCcw,
  Scissors,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import {
  LEVEL1_FOLDER_BUCKETS,
  LEVEL1_MODULE_SPECS,
  P7_FOLDER_FILES,
  P9_EXTENSION_PAIRS,
  P9_EXTENSION_TARGETS,
} from '../data/level1ModulesData';
import { Level1ModuleKind } from '../types/lms';
import { ModalVisualScaleControls } from './ModalVisualScaleControls';
import { InformaticsBehindPracticePanel } from '../features/foundation/InformaticsBehindPracticePanel';
import { useFeatureFlags } from '../config/featureFlags';

const P5_HANDSON_TASKS = [
  {
    id: 'p5-task-1',
    title: 'Tugas 1 · Split Screen Dual-Window (50% : 50%)',
    instruction:
      'Buka Jendela Latihan ke-2 (atau File Explorer), tekan Win + Panah Kiri pada jendela portal ini, lalu tekan Win + Panah Kanan pada jendela kedua agar tampil berdampingan 50:50.',
  },
  {
    id: 'p5-task-2',
    title: 'Tugas 2 · Berpindah Jendela Tanpa Mouse (Alt + Tab)',
    instruction:
      'Tekan Alt + Tab untuk berpindah fokus ke jendela lain, lalu tekan Alt + Tab kembali ke jendela portal ini (dapat juga mencoba Win + Tab untuk Task View).',
  },
  {
    id: 'p5-task-3',
    title: 'Tugas 3 · Kontrol Minimize (–), Restore & Maximize (Win + ↑)',
    instruction:
      'Perkecil (Minimize) lalu buka kembali jendela dari Taskbar, atau perbesar penuh kembali jendela ini menggunakan tombol Maximize (□) / Win + Panah Atas.',
  },
] as const;

const P6_BLOCK_SAMPLE =
  'Praktik blok teks menggunakan Shift dan tanda panah di IDS Lab';
const P6_COPY_SOURCE = '2026_IDS_Lab_Produktivitas_OS';
const P6_UNDO_INITIAL =
  'Ketik atau hapus satu kata di sini lalu tekan Ctrl+Z dan Ctrl+Y';

export interface Level1TaskProgressState {
  scenarioAnswers: Record<string, number>;
  /** P5 real PC auto-detected window practice state */
  p5CompanionOpened: boolean;
  p5LiveSplitDetected: boolean;
  p5LiveSwitchCount: number;
  p5LiveControlDetected: boolean;
  /** P6 real keyboard & OS shortcut practice state */
  p6BlockDone: boolean;
  p6BlockChars: number;
  p6CopiedDone: boolean;
  p6PasteText: string;
  p6PasteDone: boolean;
  p6FolderDone: boolean;
  p6CreatedFolderName: string;
  p6UndoEditDone: boolean;
  p6UndoDone: boolean;
  p6RedoDone: boolean;
  p6ExplorerDone: boolean;
  p6DesktopDone: boolean;
  /** P7 Folder assignment: fileId -> folderId */
  folderAssignments: Record<string, string>;
  /** P8 ISO naming & metadata lab */
  p8IsoSorted: boolean;
  p8Case1Name: string;
  p8Case2Name: string;
  p8InspectedMeta: string[];
  p8ReadOnlyEnabled: boolean;
  /** P9 Extension match: pairId -> target label */
  extensionMatches: Record<string, string>;
  /** P10 ZIP checked file ids & packed flag */
  zipSelectedIds: string[];
  zipPacked: boolean;
  /** P11 Page Setup live controls */
  paperSize: 'Letter' | 'A4' | 'F4';
  orientation: 'Portrait' | 'Landscape';
  marginMode: 'Normal' | 'Narrow';
  /** P12 Guided Margin & Page Numbering practice */
  p12MarginSet: 'unset' | 'normal' | 'tugas';
  p12PageNumberPos: 'none' | 'bottom-center' | 'bottom-right';
  p12WordConfirmed: boolean;
  /** P13 Guided PDF Export & Storage practice */
  p13ExportFormat: 'none' | 'pdf' | 'pdf-a';
  p13SaveFolder: 'none' | 'arsip' | 'proyek';
  p13WordPdfConfirmed: boolean;
  /** P14 Print Dialog live controls */
  printRange: string;
  printScaleFit: boolean;
  printCollate: boolean;
}

export const EMPTY_LEVEL1_TASK_STATE: Level1TaskProgressState = {
  scenarioAnswers: {},
  p5CompanionOpened: false,
  p5LiveSplitDetected: false,
  p5LiveSwitchCount: 0,
  p5LiveControlDetected: false,
  p6BlockDone: false,
  p6BlockChars: 0,
  p6CopiedDone: false,
  p6PasteText: '',
  p6PasteDone: false,
  p6FolderDone: false,
  p6CreatedFolderName: '',
  p6UndoEditDone: false,
  p6UndoDone: false,
  p6RedoDone: false,
  p6ExplorerDone: false,
  p6DesktopDone: false,
  folderAssignments: {},
  p8IsoSorted: false,
  p8Case1Name: '',
  p8Case2Name: '',
  p8InspectedMeta: [],
  p8ReadOnlyEnabled: false,
  extensionMatches: {},
  zipSelectedIds: [],
  zipPacked: false,
  paperSize: 'Letter',
  orientation: 'Landscape',
  marginMode: 'Narrow',
  p12MarginSet: 'unset',
  p12PageNumberPos: 'none',
  p12WordConfirmed: false,
  p13ExportFormat: 'none',
  p13SaveFolder: 'none',
  p13WordPdfConfirmed: false,
  printRange: '',
  printScaleFit: false,
  printCollate: false,
};

const P8_NAMING_CASES = [
  {
    id: 'case1' as const,
    field: 'p8Case1Name' as const,
    messyName: 'revisi laporan BGT final(2) oke.docx',
    contextHint:
      'Tanggal: 10 Desember 2026 (20261210) · Pola simpel: YYYYMMDD_NamaFile_Keterangan.docx',
    expectedDate: '20261210',
    expectedExt: 'docx',
    insight:
      'Tanggal YYYYMMDD di depan plus nama singkat yang dipisah garis bawah (_) membuat file langsung rapi tanpa simbol aneh.',
  },
  {
    id: 'case2' as const,
    field: 'p8Case2Name' as const,
    messyName: 'foto acara!! (copy 1) fix banget.png',
    contextHint:
      'Tanggal: 15 Desember 2026 (20261215) · Pola simpel: YYYYMMDD_NamaFile_Keterangan.png',
    expectedDate: '20261215',
    expectedExt: 'png',
    insight:
      'Simbol !!, spasi, dan tanda kurung dihilangkan lalu diganti garis bawah (_) supaya aman di semua sistem dan cloud.',
  },
];

const P8_METADATA_ITEMS = [
  {
    id: 'type',
    label: 'Type of file',
    value: 'Microsoft Word Document (.docx)',
    explain:
      'Menunjukkan program pembuka dan format isi file (.docx untuk Word, .pdf untuk cetak tetap) tanpa menebak-nebak.',
  },
  {
    id: 'size',
    label: 'Size',
    value: '2.45 MB (2,569,011 bytes)',
    explain:
      'Membantu memperkirakan kuota penyimpanan dan apakah file cukup ringan untuk dikirim lewat email/WhatsApp.',
  },
  {
    id: 'date',
    label: 'Date modified',
    value: '10 Desember 2026, 14:20',
    explain:
      'Mencatat kapan terakhir berkas diubah sehingga kita dapat memastikan file mana yang paling mutakhir.',
  },
] as const;

function evaluateIsoFilename(
  raw: string,
  expectedDate: string,
  expectedExt: string
) {
  const clean = raw.trim();
  const hasDatePrefix = clean.startsWith(`${expectedDate}_`);
  const noBadChars =
    clean.length > 0 &&
    !/[\s!@#$%^&*()+={}[\]|\\:;"'<>,?/~`]/.test(clean);
  const extRegex = new RegExp(`\\.${expectedExt}$`, 'i');
  const hasExt = extRegex.test(clean);

  const withoutPrefix = hasDatePrefix
    ? clean.slice(expectedDate.length + 1)
    : clean;
  const coreBody = withoutPrefix.replace(
    new RegExp(`\\.${expectedExt}$`, 'i'),
    ''
  );
  const segments = coreBody.split('_').filter((seg) => seg.trim().length >= 2);
  const hasCleanBodyAndExt = hasExt && segments.length >= 2;

  return {
    hasDatePrefix,
    noBadChars,
    hasCleanBodyAndExt,
    valid: hasDatePrefix && noBadChars && hasCleanBodyAndExt,
  };
}

const P10_FILES = [
  { id: 'zip-rep', name: '20261210_Laporan_Proyek_v01.pdf', sizeMb: 12, safe: true },
  { id: 'zip-xls', name: '20261210_Rekap_Nilai.xlsx', sizeMb: 6, safe: true },
  { id: 'zip-img', name: '20261210_Dokumentasi_Lab.png', sizeMb: 30, safe: true },
  { id: 'zip-exe', name: 'Installer_Game_Unknown.exe', sizeMb: 85, safe: false },
];

const ICON_BY_KIND: Record<
  Level1ModuleKind,
  React.ComponentType<{ className?: string }>
> = {
  'p5-window': Columns2,
  'p6-shortcut': Keyboard,
  'p7-folder': FolderTree,
  'p8-naming': FileCheck2,
  'p9-extension': Layers,
  'p10-zip': Archive,
  'p11-pagesetup': SlidersHorizontal,
  'p12-headerfooter': FileCheck2,
  'p13-pdf': FileCheck2,
  'p14-printdialog': Printer,
  'p15-printerfix': Wrench,
  'p16-integrated': Sparkles,
};

/** Evaluates interactive + scenario completion for any Level 1 module (P5..P16). */
export function computeLevel1TaskProgress(
  kind: Level1ModuleKind,
  state?: Partial<Level1TaskProgressState>
) {
  const s: Level1TaskProgressState = {
    ...EMPTY_LEVEL1_TASK_STATE,
    ...(state ?? {}),
  };
  const spec = LEVEL1_MODULE_SPECS[kind];
  const scenarioCorrectCount = spec.scenarios.filter(
    (sc) => s.scenarioAnswers[sc.id] === sc.correctIndex
  ).length;
  const scenariosDone = scenarioCorrectCount === spec.scenarios.length;

  let interactiveDone = true;
  let interactiveProgressLabel = '';

  if (kind === 'p5-window') {
    const doneTasks =
      (s.p5LiveSplitDetected ? 1 : 0) +
      (s.p5LiveSwitchCount > 0 ? 1 : 0) +
      (s.p5LiveControlDetected ? 1 : 0);
    interactiveDone = doneTasks === P5_HANDSON_TASKS.length;
    interactiveProgressLabel = `Terdeteksi Otomatis: ${doneTasks}/${P5_HANDSON_TASKS.length} Praktek`;
    return {
      spec,
      scenarioCorrectCount: 0,
      scenarioTotal: 0,
      scenariosDone: true,
      interactiveDone,
      interactiveProgressLabel,
      totalUnits: P5_HANDSON_TASKS.length,
      doneUnits: doneTasks,
      pct: Math.round((doneTasks / P5_HANDSON_TASKS.length) * 100),
      canSubmit: interactiveDone,
    };
  } else if (kind === 'p6-shortcut') {
    const p6DoneTasks =
      (s.p6BlockDone ? 1 : 0) +
      (s.p6CopiedDone && s.p6PasteDone ? 1 : 0) +
      (s.p6FolderDone ? 1 : 0) +
      (s.p6UndoEditDone && s.p6UndoDone && s.p6RedoDone ? 1 : 0) +
      (s.p6ExplorerDone ? 1 : 0) +
      (s.p6DesktopDone ? 1 : 0);
    const totalP6 = 6;
    interactiveDone = p6DoneTasks === totalP6;
    interactiveProgressLabel = `Terdeteksi Otomatis: ${p6DoneTasks}/${totalP6} Praktek`;
    return {
      spec,
      scenarioCorrectCount: 0,
      scenarioTotal: 0,
      scenariosDone: true,
      interactiveDone,
      interactiveProgressLabel,
      totalUnits: totalP6,
      doneUnits: p6DoneTasks,
      pct: Math.round((p6DoneTasks / totalP6) * 100),
      canSubmit: interactiveDone,
    };
  } else if (kind === 'p7-folder') {
    const okCount = P7_FOLDER_FILES.filter(
      (f) => s.folderAssignments[f.id] === f.expectedFolder
    ).length;
    interactiveDone = okCount === P7_FOLDER_FILES.length;
    interactiveProgressLabel = `Sortir Folder: ${okCount}/${P7_FOLDER_FILES.length}`;
  } else if (kind === 'p8-naming') {
    const case1Ok = evaluateIsoFilename(
      s.p8Case1Name,
      P8_NAMING_CASES[0].expectedDate,
      P8_NAMING_CASES[0].expectedExt
    ).valid;
    const case2Ok = evaluateIsoFilename(
      s.p8Case2Name,
      P8_NAMING_CASES[1].expectedDate,
      P8_NAMING_CASES[1].expectedExt
    ).valid;
    const metaOk =
      P8_METADATA_ITEMS.every((m) => s.p8InspectedMeta.includes(m.id)) &&
      s.p8ReadOnlyEnabled;
    const doneUnits =
      (s.p8IsoSorted ? 1 : 0) +
      (case1Ok ? 1 : 0) +
      (case2Ok ? 1 : 0) +
      (metaOk ? 1 : 0);
    interactiveDone = doneUnits === 4;
    interactiveProgressLabel = `Lab Pemahaman ISO & Metadata: ${doneUnits}/4`;
    return {
      spec,
      scenarioCorrectCount: 0,
      scenarioTotal: 0,
      scenariosDone: true,
      interactiveDone,
      interactiveProgressLabel,
      totalUnits: 4,
      doneUnits,
      pct: Math.round((doneUnits / 4) * 100),
      canSubmit: interactiveDone,
    };
  } else if (kind === 'p9-extension') {
    const okCount = P9_EXTENSION_PAIRS.filter(
      (p) => s.extensionMatches[p.id] === p.expectedTarget
    ).length;
    interactiveDone = okCount === P9_EXTENSION_PAIRS.length;
    interactiveProgressLabel = `Ekstensi: ${okCount}/${P9_EXTENSION_PAIRS.length}`;
  } else if (kind === 'p10-zip') {
    interactiveDone = s.zipPacked;
    interactiveProgressLabel = s.zipPacked ? 'Arsip ZIP Dibuat' : 'Simulasi ZIP: 0/1';
  } else if (kind === 'p11-pagesetup') {
    interactiveDone =
      s.paperSize === 'A4' &&
      s.orientation === 'Portrait' &&
      s.marginMode === 'Normal';
    interactiveProgressLabel = interactiveDone
      ? 'Setup A4 Portrait Siap'
      : 'Setup A4 Portrait Belum Sesuai';
  } else if (kind === 'p12-headerfooter') {
    const doneSteps =
      (s.p12MarginSet !== 'unset' ? 1 : 0) +
      (s.p12PageNumberPos !== 'none' ? 1 : 0) +
      (s.p12WordConfirmed ? 1 : 0);
    interactiveDone = doneSteps === 3;
    interactiveProgressLabel = `Praktek Terbimbing: ${doneSteps}/3 Langkah`;
  } else if (kind === 'p13-pdf') {
    const doneSteps =
      (s.p13ExportFormat !== 'none' ? 1 : 0) +
      (s.p13SaveFolder !== 'none' ? 1 : 0) +
      (s.p13WordPdfConfirmed ? 1 : 0);
    interactiveDone = doneSteps === 3;
    interactiveProgressLabel = `Praktek PDF: ${doneSteps}/3 Langkah`;
  } else if (kind === 'p14-printdialog') {
    const cleanRange = s.printRange.replace(/\s+/g, '').replace(/[–—]/g, '-');
    interactiveDone =
      cleanRange === '2,4-6' && s.printScaleFit && s.printCollate;
    interactiveProgressLabel = interactiveDone
      ? 'Print Dialog Siap Cetak'
      : 'Konfigurasi Print Belum Lengkap';
  }

  const totalUnits =
    spec.scenarios.length + (interactiveProgressLabel ? 1 : 0);
  const doneUnits = scenarioCorrectCount + (interactiveProgressLabel && interactiveDone ? 1 : 0);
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

interface Level1PracticeModalProps {
  kind: Level1ModuleKind;
  progressState: Level1TaskProgressState;
  isAlreadySubmitted: boolean;
  foundationHelpEnabled?: boolean;
  onRequestMentorHelp?: (note: string) => void;
  onUpdateState: (
    updater: (prev: Level1TaskProgressState) => Level1TaskProgressState
  ) => void;
  onSubmitComplete: (summaryText: string) => void;
  onClose: () => void;
}

export const Level1PracticeModal: React.FC<Level1PracticeModalProps> = ({
  kind,
  progressState,
  isAlreadySubmitted,
  foundationHelpEnabled,
  onRequestMentorHelp,
  onUpdateState,
  onSubmitComplete,
  onClose,
}) => {
  const { foundationHelp } = useFeatureFlags();
  const showFoundationHelp = foundationHelpEnabled ?? foundationHelp;
  const [stepError, setStepError] = useState<string | null>(null);
  const [mentorVerifyRequested, setMentorVerifyRequested] = useState(false);
  const onUpdateStateRef = useRef(onUpdateState);
  onUpdateStateRef.current = onUpdateState;

  // P6 refs & interactive editor states
  const p6BlockRef = useRef<HTMLTextAreaElement | null>(null);
  const p6UsedShiftArrowRef = useRef(false);
  const p6PasteTriggeredRef = useRef(false);
  const p6FolderInputRef = useRef<HTMLInputElement | null>(null);
  const [p6CreatingFolder, setP6CreatingFolder] = useState(false);
  const [p6FolderDraft, setP6FolderDraft] = useState('New folder');
  const [p6ExplorerPopupOpen, setP6ExplorerPopupOpen] = useState(false);
  const [p6ContextMenuPos, setP6ContextMenuPos] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [p6UndoText, setP6UndoText] = useState(P6_UNDO_INITIAL);
  const p6UndoAutoClearedRef = useRef(false);
  const p6UndoStackRef = useRef<string[]>([]);
  const p6RedoStackRef = useRef<string[]>([]);
  const [p6OsSensorMode, setP6OsSensorMode] = useState<
    'explorer' | 'desktop' | null
  >(null);
  const p6OsSensorModeRef = useRef<'explorer' | 'desktop' | null>(null);
  p6OsSensorModeRef.current = p6OsSensorMode;
  const [p7InfoPopup, setP7InfoPopup] = useState<{
    fileName: string;
    folderLabel: string;
    reason: string;
  } | null>(null);
  const [p10EjectStage, setP10EjectStage] = useState<
    'plugged' | 'ejecting' | 'safe'
  >('plugged');
  const p10EjectTimerRef = useRef<number | null>(null);
  const p10Q2Correct =
    kind === 'p10-zip' && progressState.scenarioAnswers['p10-q2'] === 1;

  const triggerP10EjectAnimation = () => {
    if (p10EjectTimerRef.current !== null) {
      window.clearTimeout(p10EjectTimerRef.current);
    }
    setP10EjectStage('plugged');
    window.setTimeout(() => setP10EjectStage('ejecting'), 120);
    p10EjectTimerRef.current = window.setTimeout(() => {
      setP10EjectStage('safe');
    }, 950);
  };

  useEffect(() => {
    if (!p10Q2Correct) {
      setP10EjectStage('plugged');
      return;
    }
    triggerP10EjectAnimation();
    return () => {
      if (p10EjectTimerRef.current !== null) {
        window.clearTimeout(p10EjectTimerRef.current);
      }
    };
  }, [p10Q2Correct]);

  const metrics = computeLevel1TaskProgress(kind, progressState);
  const { spec } = metrics;
  const HeaderIcon = ICON_BY_KIND[kind];

  // Live OS telemetry for L1-P5 (detects real half-screen split via outerWidth/innerWidth, Alt+Tab switching, and Maximize/Minimize-restore)
  useEffect(() => {
    if (kind !== 'p5-window') return;

    const evaluateWindowSize = () => {
      const availW = window.screen?.availWidth || 1280;
      const w =
        window.outerWidth > 0 ? window.outerWidth : window.innerWidth;
      const isHalfSplit = w > 280 && w <= Math.round(availW * 0.62);
      const isMaximized = w >= Math.round(availW * 0.85);
      onUpdateStateRef.current((prev) => {
        const nextSplit = prev.p5LiveSplitDetected || isHalfSplit;
        const nextControl =
          prev.p5LiveControlDetected || (nextSplit && isMaximized);
        if (
          nextSplit === prev.p5LiveSplitDetected &&
          nextControl === prev.p5LiveControlDetected
        ) {
          return prev;
        }
        return {
          ...prev,
          p5LiveSplitDetected: nextSplit,
          p5LiveControlDetected: nextControl,
        };
      });
    };

    let leftWindow = false;
    let wasMinimizedOrHidden = false;
    const handleBlur = () => {
      leftWindow = true;
    };
    const handleFocus = () => {
      if (!leftWindow) return;
      leftWindow = false;
      onUpdateStateRef.current((prev) => ({
        ...prev,
        p5LiveSwitchCount: prev.p5LiveSwitchCount + 1,
      }));
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        wasMinimizedOrHidden = true;
      } else if (
        document.visibilityState === 'visible' &&
        wasMinimizedOrHidden
      ) {
        wasMinimizedOrHidden = false;
        onUpdateStateRef.current((prev) => ({
          ...prev,
          p5LiveControlDetected: true,
        }));
      }
    };

    evaluateWindowSize();
    window.addEventListener('resize', evaluateWindowSize);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('resize', evaluateWindowSize);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [kind]);

  // Live OS & shortcut telemetry for L1-P6
  useEffect(() => {
    if (kind !== 'p6-shortcut') return;

    let leftWindow = false;
    let wentHidden = false;

    const handleBlur = () => {
      leftWindow = true;
    };

    const handleFocus = () => {
      if (!leftWindow) return;
      leftWindow = false;
      const mode = p6OsSensorModeRef.current;
      if (wentHidden) {
        wentHidden = false;
        if (mode === 'explorer') {
          onUpdateStateRef.current((prev) => ({
            ...prev,
            p6ExplorerDone: true,
          }));
          setP6OsSensorMode(null);
        } else {
          onUpdateStateRef.current((prev) => ({
            ...prev,
            p6DesktopDone: true,
          }));
          if (mode === 'desktop') setP6OsSensorMode(null);
        }
        return;
      }

      if (mode === 'desktop') return;
      onUpdateStateRef.current((prev) => ({
        ...prev,
        p6ExplorerDone: true,
      }));
      if (mode === 'explorer') setP6OsSensorMode(null);
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        wentHidden = true;
      } else if (document.visibilityState === 'visible' && wentHidden) {
        wentHidden = false;
        leftWindow = false;
        const mode = p6OsSensorModeRef.current;
        if (mode === 'explorer') {
          onUpdateStateRef.current((prev) => ({
            ...prev,
            p6ExplorerDone: true,
          }));
          setP6OsSensorMode(null);
        } else {
          onUpdateStateRef.current((prev) => ({
            ...prev,
            p6DesktopDone: true,
          }));
          if (mode === 'desktop') setP6OsSensorMode(null);
        }
      }
    };

    const handleShortcutKey = (e: KeyboardEvent) => {
      if (!p6ExplorerPopupOpen) return;
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
      const key = e.key.toLowerCase();
      const isSafeNewFolder =
        (e.altKey && key === 'n') ||
        (e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && key === 'n') ||
        e.key === 'Insert';
      if (isSafeNewFolder) {
        e.preventDefault();
        setP6ContextMenuPos(null);
        setStepError(null);
        setP6CreatingFolder(true);
        setP6FolderDraft('New folder');
      }
    };

    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('keydown', handleShortcutKey);
    return () => {
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('keydown', handleShortcutKey);
    };
  }, [kind, p6ExplorerPopupOpen]);

  useEffect(() => {
    if (p6CreatingFolder && p6FolderInputRef.current) {
      p6FolderInputRef.current.focus();
      p6FolderInputRef.current.select();
    }
  }, [p6CreatingFolder]);

  const handleOpenCompanionWindow = () => {
    const popup = window.open(
      '',
      'L1P5CompanionPracticeWindow',
      'width=640,height=720,left=680,top=40'
    );
    if (popup) {
      popup.document.open();
      popup.document.write(`<!DOCTYPE html>
<html lang="id">
<head><meta charset="utf-8" /><title>Jendela Latihan 2 · L1-P5 OS Practice</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 0; padding: 28px; background: #0f172a; color: #f8fafc; line-height: 1.6; }
  .badge { display: inline-block; padding: 4px 10px; border-radius: 8px; background: #e5b94c; color: #131314; font-weight: 700; font-size: 12px; }
  .card { margin-top: 16px; background: #1e293b; border: 1px solid rgba(255,255,255,0.12); border-radius: 14px; padding: 18px; }
  kbd { background: #0f172a; border: 1px solid #475569; border-radius: 6px; padding: 2px 7px; font-family: monospace; color: #fcd34d; }
</style></head>
<body>
  <span class="badge">JENDELA LATIHAN 2 · L1–P5</span>
  <h2 style="margin:12px 0 6px;">Gunakan Jendela Ini untuk Praktek Nyata di PC</h2>
  <div class="card">
    <p><strong>1. Split Screen 50:50:</strong> Klik jendela ini lalu tekan <kbd>Win</kbd> + <kbd>→</kbd> (Kanan), dan pada jendela utama portal tekan <kbd>Win</kbd> + <kbd>←</kbd> (Kiri).</p>
    <p><strong>2. Alt + Tab:</strong> Tekan <kbd>Alt</kbd> + <kbd>Tab</kbd> untuk berpindah cepat kembali ke portal belajar atau <kbd>Win</kbd> + <kbd>Tab</kbd> melihat seluruh jendela.</p>
    <p><strong>3. Minimize &amp; Maximize:</strong> Perkecil (<kbd>–</kbd>) lalu kembalikan dari Taskbar, atau perbesar (<kbd>Win</kbd> + <kbd>↑</kbd>) jendela utama portal.</p>
  </div>
</body></html>`);
      popup.document.close();
      popup.focus();
    }
    onUpdateState((prev) => ({ ...prev, p5CompanionOpened: true }));
  };

  const renderInteractiveWorkspace = () => {
    if (kind === 'p5-window') {
      const telemetryByTask: Record<
        string,
        { active: boolean; text: string }
      > = {
        'p5-task-1': {
          active: progressState.p5LiveSplitDetected,
          text: progressState.p5LiveSplitDetected
            ? 'Terdeteksi otomatis: Jendela sudah tersnap ~50% layar ✓'
            : 'Menunggu jendela browser disnap ~50% layar (Win + ← / →)...',
        },
        'p5-task-2': {
          active: progressState.p5LiveSwitchCount > 0,
          text:
            progressState.p5LiveSwitchCount > 0
              ? `Terdeteksi otomatis: ${progressState.p5LiveSwitchCount}x perpindahan antar jendela ✓`
              : 'Menunggu perpindahan fokus keluar-masuk antar jendela (Alt + Tab)...',
        },
        'p5-task-3': {
          active: progressState.p5LiveControlDetected,
          text: progressState.p5LiveControlDetected
            ? 'Terdeteksi otomatis: Minimize/Restore atau Maximize selesai ✓'
            : 'Menunggu jendela diperbesar penuh kembali (Win + ↑) atau Minimize lalu Restore...',
        },
      };

      return (
        <div className="space-y-5">
          {/* Pengantar Transisi L0 -> L1: Beda Tab vs Jendela & Bilah Fokus */}
          <div className="rounded-2xl border border-sky-200/80 dark:border-sky-500/30 bg-sky-50/75 dark:bg-sky-950/25 p-4 space-y-2 text-xs">
            <p className="font-bold text-[#1E293B] dark:text-white">
              Bekal Awal Sebelum Mengatur Jendela: Tab Browser vs Jendela Terpisah
            </p>
            <p className="text-slate-600 dark:text-neutral-300 leading-relaxed">
              <strong>Tab</strong> berada di dalam satu kotak browser yang sama, sedangkan <strong>Jendela (Window)</strong> adalah kotak aplikasi terpisah yang punya bilah judul di paling atas serta tombol Minus (–), Kotak (□), dan Silang (×). Jendela yang paling terakhir kamu klik adalah jendela aktif penerima ketikan keyboard; gunakan <strong>Alt+Tab</strong> untuk kembali ke portal kapan saja. Gunakan hanya jendela latihan tanpa akun pribadi.
            </p>
          </div>

          {/* Launcher Jendela Latihan ke-2 */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#131314] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                Persiapan Praktek Dual-Window Nyata di Windows PC
              </p>
              <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                Klik tombol di kanan untuk membuka Jendela Latihan ke-2 (atau gunakan jendela aplikasi lain yang sudah terbuka), lalu praktikkan ke-3 tugas di bawah.
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenCompanionWindow}
              className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Buka Jendela Latihan ke-2</span>
            </button>
          </div>

          {/* 3 Tugas Praktek Langsung dengan Sensor Otomatis */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
              3 Tugas Praktek Langsung di Komputer ({metrics.doneUnits}/3 Terdeteksi Sistem)
            </h3>

            <div className="space-y-3">
              {P5_HANDSON_TASKS.map((t) => {
                const sensor = telemetryByTask[t.id];
                return (
                  <div
                    key={t.id}
                    className={`rounded-2xl border p-4 space-y-2 transition-colors ${
                      sensor.active
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/80 dark:border-emerald-500/40'
                        : 'bg-slate-50/70 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.08]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1">
                        <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                          {t.title}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                          {t.instruction}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 ${
                          sensor.active
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white dark:bg-[#1E1F20] text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-white/10'
                        }`}
                      >
                        {sensor.active ? 'Terdeteksi ✓' : 'Belum Terdeteksi'}
                      </span>
                    </div>

                    <p
                      className={`text-[11px] font-medium inline-flex items-center gap-1.5 pt-0.5 ${
                        sensor.active
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-slate-500 dark:text-neutral-400'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          sensor.active
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-400'
                        }`}
                      />
                      <span>{sensor.text}</span>
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-amber-200/80 dark:border-[#E5B94C]/30 bg-amber-50/70 dark:bg-amber-950/20 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5 text-slate-600 dark:text-neutral-300">
                <p className="font-bold text-[#1E293B] dark:text-white">
                  Sensor belum terdeteksi padahal kamu sudah berhasil?
                </p>
                <p className="text-[11px] leading-relaxed">
                  Sensor web memakai perubahan ukuran dan fokus jendela browser; perpindahan antar aplikasi lain kadang belum terbaca atau terhitung saat membuka jendela lain. Panggil mentor untuk mengecek tampilan dua jendela langsung (sistem tidak meluluskan otomatis tanpa pemeriksaan).
                </p>
              </div>
              {onRequestMentorHelp && (
                <button
                  type="button"
                  onClick={() => {
                    onRequestMentorHelp(
                      'P5 Sensor belum terdeteksi otomatis — siswa meminta pemeriksaan langsung pengaturan 2 jendela.'
                    );
                    setMentorVerifyRequested(true);
                  }}
                  className="h-8 px-3 rounded-lg border border-amber-400/70 bg-white dark:bg-[#1E1F20] text-[#B45309] dark:text-[#E5B94C] text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {mentorVerifyRequested
                    ? 'Permintaan Cek Mentor Terkirim ✓'
                    : 'Belum Terdeteksi? Panggil Mentor'}
                </button>
              )}
            </div>
          </section>
        </div>
      );
    }

    if (kind === 'p6-shortcut') {
      const syncBlockSelection = (el: HTMLTextAreaElement) => {
        const len = Math.abs((el.selectionEnd ?? 0) - (el.selectionStart ?? 0));
        const ok = progressState.p6BlockDone || (p6UsedShiftArrowRef.current && len >= 15);
        onUpdateState((prev) => {
          if (prev.p6BlockChars === len && prev.p6BlockDone === ok) {
            return prev;
          }
          return {
            ...prev,
            p6BlockChars: len,
            p6BlockDone: prev.p6BlockDone || ok,
          };
        });
      };

      const p6CopyPasteOk =
        progressState.p6CopiedDone && progressState.p6PasteDone;
      const p6UndoRedoOk =
        progressState.p6UndoEditDone &&
        progressState.p6UndoDone &&
        progressState.p6RedoDone;

      return (
        <div className="space-y-4">
          <div className="rounded-xl border border-sky-200/80 dark:border-sky-500/30 bg-sky-50/75 dark:bg-sky-950/25 p-3.5 space-y-1 text-xs">
            <p className="font-bold text-[#1E293B] dark:text-white">
              Pola Pintasan Keyboard: Tahan → Tekan → Lepas &amp; Sambungan ke File Explorer (P7)
            </p>
            <p className="text-[11px] text-slate-600 dark:text-neutral-300 leading-relaxed">
              Tekan &amp; tahan tombol modifier (<strong>Shift</strong>, <strong>Ctrl</strong>, atau <strong>Windows</strong>), tekan kunci utama sekali, lalu lepaskan. Bila salin-tempel belum muncul, pastikan dulu teks sudah terblok dan kotak tujuan sudah diklik berkedip. Jika sensor <strong>Win+E / Win+D</strong> di browser tidak terdeteksi karena kebijakan keamanan PC, minta mentor melihat layar langsung.
            </p>
          </div>
          {/* 1. Blok Teks dengan Shift + Tanda Panah */}
          <div
            className={`rounded-2xl border p-4 space-y-3 transition-colors ${
              progressState.p6BlockDone
                ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/80 dark:border-emerald-500/40'
                : 'bg-slate-50/70 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.08]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                  1. Blok Teks Menggunakan Shift + Tanda Panah (Tanpa Mouse)
                </p>
                <p className="text-xs text-slate-600 dark:text-neutral-300">
                  Klik tombol fokus (atau taruh kursor di dalam kotak teks), lalu tahan{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[11px]">
                    Shift + →
                  </kbd>{' '}
                  / ← / ↓ hingga minimal 15 karakter terblok.
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 ${
                  progressState.p6BlockDone
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#1E1F20] text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-white/10'
                }`}
              >
                {progressState.p6BlockDone
                  ? 'Terdeteksi ✓'
                  : `Terblok: ${progressState.p6BlockChars}/15+ karakter`}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <textarea
                ref={p6BlockRef}
                readOnly
                rows={2}
                value={P6_BLOCK_SAMPLE}
                onMouseDown={() => {
                  p6UsedShiftArrowRef.current = false;
                }}
                onKeyDown={(e) => {
                  if (e.shiftKey && e.key.startsWith('Arrow')) {
                    p6UsedShiftArrowRef.current = true;
                  }
                }}
                onKeyUp={(e) => syncBlockSelection(e.currentTarget)}
                onSelect={(e) => syncBlockSelection(e.currentTarget)}
                className="flex-1 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] px-3.5 py-2.5 font-mono text-xs text-[#1E293B] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/40 dark:focus:ring-[#E5B94C]/50 resize-none"
              />
              <button
                type="button"
                onClick={() => {
                  p6UsedShiftArrowRef.current = false;
                  const el = p6BlockRef.current;
                  if (el) {
                    el.focus();
                    el.setSelectionRange(0, 0);
                  }
                }}
                className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] hover:bg-slate-50 dark:hover:bg-white/[0.05] text-[11px] font-semibold text-slate-700 dark:text-neutral-200 cursor-pointer shrink-0 self-start"
              >
                Taruh Kursor di Awal
              </button>
            </div>
          </div>

          {/* 2. Copy (Ctrl + C) & Paste (Ctrl + V) */}
          <div
            className={`rounded-2xl border p-4 space-y-3 transition-colors ${
              p6CopyPasteOk
                ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/80 dark:border-emerald-500/40'
                : 'bg-slate-50/70 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.08]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                  2. Salin Teks (Ctrl + C) lalu Tempelkan (Ctrl + V) ke Kotak Tujuan
                </p>
                <p className="text-xs text-slate-600 dark:text-neutral-300">
                  Blok seluruh kode di Kotak Sumber (gunakan <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[11px]">Ctrl + A</kbd> atau <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[11px]">Shift + →</kbd>), tekan <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[11px]">Ctrl + C</kbd>, lalu pindah ke Kotak Tujuan dan tekan <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[11px]">Ctrl + V</kbd>.
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 ${
                  p6CopyPasteOk
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#1E1F20] text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-white/10'
                }`}
              >
                {p6CopyPasteOk ? 'Terdeteksi ✓' : 'Menunggu Ctrl+C & Ctrl+V'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400 flex items-center justify-between">
                  <span>Kotak Sumber (Salin dengan Ctrl + C)</span>
                  {progressState.p6CopiedDone && (
                    <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                      <Copy className="w-3 h-3" /> Tersalin ✓
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  readOnly
                  value={P6_COPY_SOURCE}
                  onCopy={() =>
                    onUpdateState((prev) => ({
                      ...prev,
                      p6CopiedDone: true,
                    }))
                  }
                  onKeyDown={(e) => {
                    if (
                      (e.ctrlKey || e.metaKey) &&
                      e.key.toLowerCase() === 'c'
                    ) {
                      const start = e.currentTarget.selectionStart ?? 0;
                      const end = e.currentTarget.selectionEnd ?? 0;
                      if (Math.abs(end - start) >= P6_COPY_SOURCE.length) {
                        onUpdateState((prev) => ({
                          ...prev,
                          p6CopiedDone: true,
                        }));
                      }
                    }
                  }}
                  className="w-full h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] px-3.5 font-mono text-xs font-bold text-[#1E293B] dark:text-[#E5B94C] focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/40 dark:focus:ring-[#E5B94C]/50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400 flex items-center justify-between">
                  <span>Kotak Tujuan (Tempel dengan Ctrl + V)</span>
                  {progressState.p6PasteDone && (
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Tertempel ✓
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={progressState.p6PasteText}
                  placeholder="Klik/Tab ke sini lalu tekan Ctrl + V..."
                  onKeyDown={(e) => {
                    if (
                      (e.ctrlKey || e.metaKey) &&
                      e.key.toLowerCase() === 'v'
                    ) {
                      p6PasteTriggeredRef.current = true;
                    }
                  }}
                  onPaste={(e) => {
                    p6PasteTriggeredRef.current = true;
                    const pasted = e.clipboardData?.getData('text') ?? '';
                    if (pasted.trim().includes(P6_COPY_SOURCE)) {
                      onUpdateState((prev) => ({
                        ...prev,
                        p6CopiedDone: true,
                        p6PasteDone: true,
                      }));
                    }
                  }}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    const pastedMatch =
                      p6PasteTriggeredRef.current &&
                      nextVal.trim().includes(P6_COPY_SOURCE);
                    p6PasteTriggeredRef.current = false;
                    onUpdateState((prev) => ({
                      ...prev,
                      p6PasteText: nextVal,
                      p6PasteDone: prev.p6PasteDone || pastedMatch,
                    }));
                  }}
                  className="w-full h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] px-3.5 font-mono text-xs text-[#1E293B] dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/40 dark:focus:ring-[#E5B94C]/50"
                />
              </div>
            </div>
          </div>

          {/* 3. Buat Folder Baru Instan di Pop-Up Window Explorer */}
          <div
            className={`rounded-2xl border p-4 space-y-3 transition-colors ${
              progressState.p6FolderDone
                ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/80 dark:border-emerald-500/40'
                : 'bg-slate-50/70 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.08]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                  3. Membuat Folder Baru Instan di Explorer
                </p>
                <p className="text-xs text-slate-600 dark:text-neutral-300">
                  Buka jendela File Explorer Tugas 3 di bawah. Di dalamnya, klik{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[11px]">
                    + New folder
                  </kbd>
                  , klik kanan area folder, atau tekan{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[11px]">
                    Shift + N
                  </kbd>{' '}
                  /{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[11px]">
                    Insert
                  </kbd>{' '}
                  (jangan tekan Ctrl+Shift+N di Chrome karena membuka Incognito), lalu ketik nama folder &amp; tekan{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[11px]">
                    Enter
                  </kbd>
                  .
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 whitespace-nowrap ${
                  progressState.p6FolderDone
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#1E1F20] text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-white/10'
                }`}
              >
                {progressState.p6FolderDone
                  ? 'Terdeteksi ✓'
                  : 'Menunggu Folder Baru'}
              </span>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <p className="font-mono text-[11px] text-slate-500 dark:text-neutral-400 inline-flex items-center gap-1.5">
                  <FolderOpen className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C] shrink-0" />
                  <span>D:\IDS_Lab\Kelas_1</span>
                </p>
                <p className="text-[11px] text-slate-600 dark:text-neutral-300">
                  {progressState.p6FolderDone &&
                  progressState.p6CreatedFolderName
                    ? `Folder "${progressState.p6CreatedFolderName}" berhasil dibuat di jendela Explorer ✓`
                    : 'Belum ada folder baru yang dibuat di direktori latihan.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStepError(null);
                  setP6ExplorerPopupOpen(true);
                }}
                className="h-9 px-3.5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>
                  {progressState.p6FolderDone
                    ? 'Buka Lagi Jendela Explorer'
                    : 'Buka Jendela Explorer Tugas 3'}
                </span>
              </button>
            </div>
          </div>

          {/* 4. Undo (Ctrl + Z) & Redo (Ctrl + Y) */}
          <div
            className={`rounded-2xl border p-4 space-y-3 transition-colors ${
              p6UndoRedoOk
                ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/80 dark:border-emerald-500/40'
                : 'bg-slate-50/70 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.08]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                  4. Membatalkan Ketikan (Ctrl + Z / Undo) &amp; Mengembalikan (Ctrl + Y / Redo)
                </p>
                <p className="text-xs text-slate-600 dark:text-neutral-300">
                  Klik kotak di bawah (kalimat akan otomatis terhapus tanpa perlu tekan Delete), lalu tekan{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[11px]">
                    Ctrl + Z
                  </kbd>{' '}
                  untuk memunculkan kembali, lalu{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[11px]">
                    Ctrl + Y
                  </kbd>{' '}
                  untuk mengulang penghapusan.
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 whitespace-nowrap ${
                  p6UndoRedoOk
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#1E1F20] text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-white/10'
                }`}
              >
                {p6UndoRedoOk ? 'Terdeteksi ✓' : 'Klik Kotak → Ctrl+Z → Ctrl+Y'}
              </span>
            </div>

            <input
              type="text"
              value={p6UndoText}
              placeholder="Kalimat terhapus otomatis! Sekarang tekan Ctrl + Z (Undo), lalu Ctrl + Y (Redo)..."
              onFocus={() => {
                if (
                  !p6UndoAutoClearedRef.current &&
                  p6UndoText === P6_UNDO_INITIAL
                ) {
                  p6UndoAutoClearedRef.current = true;
                  p6UndoStackRef.current.push(P6_UNDO_INITIAL);
                  p6RedoStackRef.current = [];
                  setP6UndoText('');
                  onUpdateState((prev) => ({
                    ...prev,
                    p6UndoEditDone: true,
                  }));
                }
              }}
              onChange={(e) => {
                p6UndoStackRef.current.push(p6UndoText);
                p6RedoStackRef.current = [];
                setP6UndoText(e.target.value);
                onUpdateState((prev) => ({
                  ...prev,
                  p6UndoEditDone: true,
                }));
              }}
              onKeyDown={(e) => {
                const mod = e.ctrlKey || e.metaKey;
                const k = e.key.toLowerCase();
                if (mod && !e.shiftKey && k === 'z') {
                  e.preventDefault();
                  const prevSnapshot = p6UndoStackRef.current.pop();
                  if (prevSnapshot !== undefined) {
                    p6RedoStackRef.current.push(p6UndoText);
                    setP6UndoText(prevSnapshot);
                    onUpdateState((prev) => ({
                      ...prev,
                      p6UndoEditDone: true,
                      p6UndoDone: true,
                    }));
                  }
                } else if (mod && (k === 'y' || (e.shiftKey && k === 'z'))) {
                  e.preventDefault();
                  const nextSnapshot = p6RedoStackRef.current.pop();
                  if (nextSnapshot !== undefined) {
                    p6UndoStackRef.current.push(p6UndoText);
                    setP6UndoText(nextSnapshot);
                    onUpdateState((prev) => ({
                      ...prev,
                      p6UndoEditDone: true,
                      p6UndoDone: true,
                      p6RedoDone: true,
                    }));
                  }
                }
              }}
              className="w-full h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] px-3.5 font-mono text-xs text-[#1E293B] dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/40 dark:focus:ring-[#E5B94C]/50"
            />

            <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
              <span
                className={`px-2.5 py-1 rounded-lg border inline-flex items-center gap-1 ${
                  progressState.p6UndoEditDone
                    ? 'bg-emerald-600/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-slate-500 dark:text-neutral-400'
                }`}
              >
                <RotateCcw className="w-3 h-3" />
                1. Klik Hapus Otomatis {progressState.p6UndoEditDone ? '✓' : ''}
              </span>
              <span
                className={`px-2.5 py-1 rounded-lg border inline-flex items-center gap-1 ${
                  progressState.p6UndoDone
                    ? 'bg-emerald-600/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-slate-500 dark:text-neutral-400'
                }`}
              >
                2. Ctrl + Z (Undo) {progressState.p6UndoDone ? '✓' : ''}
              </span>
              <span
                className={`px-2.5 py-1 rounded-lg border inline-flex items-center gap-1 ${
                  progressState.p6RedoDone
                    ? 'bg-emerald-600/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-slate-500 dark:text-neutral-400'
                }`}
              >
                3. Ctrl + Y (Redo) {progressState.p6RedoDone ? '✓' : ''}
              </span>
            </div>
          </div>

          {/* 5 & 6. Shortcut Sistem OS Nyata (Win + E File Explorer & Win + D Desktop) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* 5. Buka File Explorer (Win + E) */}
            <div
              className={`rounded-2xl border p-4 space-y-2.5 transition-colors ${
                progressState.p6ExplorerDone
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/80 dark:border-emerald-500/40'
                  : p6OsSensorMode === 'explorer'
                    ? 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-400/80 dark:border-[#E5B94C]/60'
                    : 'bg-slate-50/70 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.08]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                  5. Buka File Explorer (Win + E)
                </p>
                <span
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold border shrink-0 ${
                    progressState.p6ExplorerDone
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-[#1E1F20] text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-white/10'
                  }`}
                >
                  {progressState.p6ExplorerDone ? 'Terdeteksi ✓' : 'Menunggu'}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-neutral-300 leading-relaxed">
                Tekan <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[10px]">Win + E</kbd> di keyboard untuk membuka File Explorer Windows, lalu kembali ke portal ini (<kbd className="px-1 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[10px]">Alt + Tab</kbd> / klik portal).
              </p>
              {!progressState.p6ExplorerDone && (
                <button
                  type="button"
                  onClick={() =>
                    setP6OsSensorMode((m) =>
                      m === 'explorer' ? null : 'explorer'
                    )
                  }
                  className={`h-8 px-3 rounded-lg text-[11px] font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    p6OsSensorMode === 'explorer'
                      ? 'bg-amber-500 text-[#131314] border-amber-500'
                      : 'bg-white dark:bg-[#1E1F20] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                  }`}
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>
                    {p6OsSensorMode === 'explorer'
                      ? 'Sensor Win + E Aktif (Silakan tekan Win + E)'
                      : 'Fokuskan Sensor Win + E'}
                  </span>
                </button>
              )}
            </div>

            {/* 6. Desktop (Win + D) & Task Manager (Ctrl + Shift + Esc) */}
            <div
              className={`rounded-2xl border p-4 space-y-2.5 transition-colors ${
                progressState.p6DesktopDone
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/80 dark:border-emerald-500/40'
                  : p6OsSensorMode === 'desktop'
                    ? 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-400/80 dark:border-[#E5B94C]/60'
                    : 'bg-slate-50/70 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.08]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                  6. Tampilkan Desktop (Win + D) / Task Manager
                </p>
                <span
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold border shrink-0 ${
                    progressState.p6DesktopDone
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-[#1E1F20] text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-white/10'
                  }`}
                >
                  {progressState.p6DesktopDone ? 'Terdeteksi ✓' : 'Menunggu'}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-neutral-300 leading-relaxed">
                Tekan <kbd className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[10px]">Win + D</kbd> untuk mengecilkan semua jendela ke Desktop, lalu tekan <kbd className="px-1 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[10px]">Win + D</kbd> lagi untuk kembali (atau uji <kbd className="px-1 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[10px]">Ctrl + Shift + Esc</kbd>).
              </p>
              {!progressState.p6DesktopDone && (
                <button
                  type="button"
                  onClick={() =>
                    setP6OsSensorMode((m) =>
                      m === 'desktop' ? null : 'desktop'
                    )
                  }
                  className={`h-8 px-3 rounded-lg text-[11px] font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    p6OsSensorMode === 'desktop'
                      ? 'bg-amber-500 text-[#131314] border-amber-500'
                      : 'bg-white dark:bg-[#1E1F20] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>
                    {p6OsSensorMode === 'desktop'
                      ? 'Sensor Win + D Aktif (Silakan tekan Win + D)'
                      : 'Fokuskan Sensor Win + D'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (kind === 'p7-folder') {
      return (
        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
              Simulasi Sortir Pohon Direktori (`2026_IDS_Lab`)
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Pilih subfolder tujuan yang tepat untuk masing-masing berkas yang masih tercecer berikut ini.
            </p>
          </div>

          <div className="space-y-2.5">
            {P7_FOLDER_FILES.map((file) => {
              const picked = progressState.folderAssignments[file.id];
              const isOk = picked === file.expectedFolder;
              return (
                <div
                  key={file.id}
                  className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-colors ${
                    picked
                      ? isOk
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-300/80 dark:border-emerald-500/35'
                        : 'bg-red-50/60 dark:bg-red-950/25 border-red-300/80 dark:border-red-500/35'
                      : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10'
                  }`}
                >
                  <span className="font-mono text-xs font-bold text-[#1E293B] dark:text-white">
                    {file.fileName}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {LEVEL1_FOLDER_BUCKETS.map((b) => {
                      const active = picked === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => {
                            onUpdateState((prev) => ({
                              ...prev,
                              folderAssignments: {
                                ...prev.folderAssignments,
                                [file.id]: b.id,
                              },
                            }));
                            if (b.id === file.expectedFolder) {
                              setP7InfoPopup({
                                fileName: file.fileName,
                                folderLabel: b.label,
                                reason: file.reason,
                              });
                            }
                          }}
                          className={`h-8 px-2.5 rounded-lg font-mono text-[11px] font-semibold border cursor-pointer transition-colors ${
                            active
                              ? b.id === file.expectedFolder
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-[#C81E1E] text-white border-[#C81E1E]'
                              : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                          }`}
                        >
                          {b.label}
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

    if (kind === 'p8-naming') {
      const ddMmFiles = [
        '05-02-2026_Laporan.pdf (Februari 2026)',
        '10-01-2026_Laporan.pdf (Januari 2026)',
        '12-12-2025_Laporan.pdf (Desember 2025)',
      ];
      const isoFiles = [
        '20251212_Laporan.pdf (Desember 2025 — Paling Lama)',
        '20260110_Laporan.pdf (Januari 2026)',
        '20260205_Laporan.pdf (Februari 2026 — Terbaru)',
      ];
      const inspectedAll = P8_METADATA_ITEMS.every((m) =>
        progressState.p8InspectedMeta.includes(m.id)
      );
      const metaDone = inspectedAll && progressState.p8ReadOnlyEnabled;

      return (
        <div className="space-y-4">
          {/* Penjelasan Singkat: Apa itu ISO? */}
          <div className="rounded-2xl border border-[#C81E1E]/25 dark:border-[#E5B94C]/30 bg-[#C81E1E]/[0.05] dark:bg-[#E5B94C]/[0.08] p-4 space-y-1.5">
            <p className="text-xs sm:text-sm font-bold text-[#C81E1E] dark:text-[#E5B94C]">
              Apa itu ISO?
            </p>
            <p className="text-xs text-slate-700 dark:text-neutral-200 leading-relaxed">
              <strong>ISO</strong> (<em>International Organization for Standardization</em>) adalah organisasi standar internasional yang menyepakati aturan kerja seragam di seluruh dunia. Dalam penamaan file, standar tanggal <strong>ISO 8601 (YYYYMMDD)</strong> dipakai agar berkas dari siapa pun dan di komputer mana pun selalu seragam, rapi, mudah dicari, serta terurut otomatis dari yang terlama hingga terbaru.
            </p>
          </div>

          {/* Lab 1: Eksperimen Urutan Tanggal YYYYMMDD vs DDMMYYYY */}
          <div
            className={`rounded-2xl border p-4 space-y-3 transition-colors ${
              progressState.p8IsoSorted
                ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/80 dark:border-emerald-500/40'
                : 'bg-slate-50/70 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.08]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                  1. Eksperimen Pengurutan File: Mengapa Harus YYYYMMDD, Bukan DD-MM-YYYY?
                </p>
                <p className="text-xs text-slate-600 dark:text-neutral-300">
                  Perhatikan saat komputer mengurutkan nama file berawalan tanggal-bulan-tahun (A→Z): Februari 2026 muncul di atas Desember 2025 karena angka `05` lebih kecil dari `12`. Uji perubahannya!
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 whitespace-nowrap ${
                  progressState.p8IsoSorted
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#1E1F20] text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-white/10'
                }`}
              >
                {progressState.p8IsoSorted ? 'Dipahami ✓' : 'Uji Pengurutan'}
              </span>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400">
                  {progressState.p8IsoSorted
                    ? 'Hasil Urut A–Z dengan Format ISO (YYYYMMDD) — Kronologis Akurat:'
                    : 'Kondisi Awal Urut A–Z (Format DD-MM-YYYY — Berantakan!):'}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateState((prev) => ({
                      ...prev,
                      p8IsoSorted: true,
                    }))
                  }
                  className={`h-8 px-3 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                    progressState.p8IsoSorted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314]'
                  }`}
                >
                  {progressState.p8IsoSorted
                    ? 'Format ISO YYYYMMDD Aktif ✓'
                    : 'Ubah ke Format ISO (YYYYMMDD)'}
                </button>
              </div>

              <div className="space-y-1.5">
                {(progressState.p8IsoSorted ? isoFiles : ddMmFiles).map(
                  (line, i) => (
                    <div
                      key={line}
                      className={`px-3 py-1.5 rounded-lg border font-mono text-[11px] flex items-center gap-2 ${
                        progressState.p8IsoSorted
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-400/50 text-emerald-800 dark:text-emerald-200'
                          : 'bg-red-50/60 dark:bg-red-950/20 border-red-300/60 dark:border-red-500/30 text-[#C81E1E] dark:text-[#FCA5A5]'
                      }`}
                    >
                      <span className="opacity-70">{i + 1}.</span>
                      <span>{line}</span>
                    </div>
                  )
                )}
              </div>

              {progressState.p8IsoSorted && (
                <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                  Kesimpulan: Format <strong>YYYYMMDD</strong> selalu mengurutkan file dari tahun paling lama ke terbaru secara otomatis saat File Explorer diurutkan berdasarkan nama (Sort by Name).
                </p>
              )}
            </div>
          </div>

          {/* Lab 2 & 3: Praktek Langsung Membersihkan Nama File Berantakan ke Standar ISO */}
          {P8_NAMING_CASES.map((item, idx) => {
            const rawVal = progressState[item.field];
            const val = rawVal === item.messyName ? '' : rawVal;
            const check = evaluateIsoFilename(
              val,
              item.expectedDate,
              item.expectedExt
            );
            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 space-y-3 transition-colors ${
                  check.valid
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/80 dark:border-emerald-500/40'
                    : 'bg-slate-50/70 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.08]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                      {idx + 2}. Ubah Nama File ke Standar ISO Simpel (YYYYMMDD_NamaFile_Keterangan.{item.expectedExt})
                    </p>
                    <p className="text-xs text-slate-600 dark:text-neutral-300">
                      Nama awal: <code className="px-1.5 py-0.5 rounded bg-red-500/10 text-[#C81E1E] dark:text-[#FCA5A5] font-mono">{item.messyName}</code>
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                      Panduan: {item.contextHint}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 whitespace-nowrap ${
                      check.valid
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white dark:bg-[#1E1F20] text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-white/10'
                    }`}
                  >
                    {check.valid ? 'Standar ISO ✓' : 'Isi Nama File'}
                  </span>
                </div>

                <input
                  type="text"
                  value={val}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      [item.field]: e.target.value,
                    }))
                  }
                  placeholder={`Ketik nama file standar ISO: YYYYMMDD_NamaFile_Keterangan.${item.expectedExt}`}
                  className="w-full h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] px-3.5 font-mono text-xs text-[#1E293B] dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/40 dark:focus:ring-[#E5B94C]/50"
                />

                <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                  {[
                    {
                      ok: check.hasDatePrefix,
                      label: `Awali tanggal ${item.expectedDate}_`,
                    },
                    {
                      ok: check.noBadChars,
                      label: 'Tanpa spasi & simbol (!, ())',
                    },
                    {
                      ok: check.hasCleanBodyAndExt,
                      label: `Nama_Keterangan.${item.expectedExt}`,
                    },
                  ].map((rule) => (
                    <span
                      key={rule.label}
                      className={`px-2.5 py-1 rounded-lg border ${
                        rule.ok
                          ? 'bg-emerald-600/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                          : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-slate-500 dark:text-neutral-400'
                      }`}
                    >
                      {rule.ok ? '✓' : '○'} {rule.label}
                    </span>
                  ))}
                </div>

                {check.valid && (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                    Pemahaman inti: {item.insight}
                  </p>
                )}
              </div>
            );
          })}

          {/* Lab 4: Inspeksi Properties & Metadata File */}
          <div
            className={`rounded-2xl border p-4 space-y-3 transition-colors ${
              metaDone
                ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/80 dark:border-emerald-500/40'
                : 'bg-slate-50/70 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.08]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                  4. Inspeksi Jendela Properties: Mengenal Metadata &amp; Atribut File
                </p>
                <p className="text-xs text-slate-600 dark:text-neutral-300">
                  Klik ke-3 baris metadata di bawah untuk mempelajari fungsinya, lalu aktifkan atribut <strong>Read-only</strong> sebagai simulasi perlindungan dokumen final.
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 whitespace-nowrap ${
                  metaDone
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#1E1F20] text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-white/10'
                }`}
              >
                {metaDone
                  ? 'Dipahami ✓'
                  : `${progressState.p8InspectedMeta.length}/3 Metadata + Read-only`}
              </span>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3.5 space-y-2.5">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-white/[0.06] text-xs font-bold text-[#1E293B] dark:text-white">
                <FileCheck2 className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                <span>Properties: 20261210_Laporan_ProyekKelas_v02.docx</span>
              </div>

              <div className="space-y-2">
                {P8_METADATA_ITEMS.map((m) => {
                  const inspected = progressState.p8InspectedMeta.includes(
                    m.id
                  );
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        onUpdateState((prev) => ({
                          ...prev,
                          p8InspectedMeta: prev.p8InspectedMeta.includes(m.id)
                            ? prev.p8InspectedMeta
                            : [...prev.p8InspectedMeta, m.id],
                        }))
                      }
                      className={`w-full text-left rounded-xl border p-3 transition-colors cursor-pointer space-y-1 ${
                        inspected
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-400/60 dark:border-emerald-500/40'
                          : 'bg-slate-50/70 dark:bg-[#131314] hover:border-slate-300 border-slate-200/80 dark:border-white/10'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-500 dark:text-neutral-400">
                          {m.label}:
                        </span>
                        <span className="font-mono font-bold text-[#1E293B] dark:text-white">
                          {m.value} {inspected ? '✓' : ''}
                        </span>
                      </div>
                      {inspected ? (
                        <p className="text-[11px] text-emerald-700 dark:text-emerald-300 leading-relaxed">
                          {m.explain}
                        </p>
                      ) : (
                        <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                          Klik untuk memahami fungsi metadata ini...
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E293B] dark:text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={progressState.p8ReadOnlyEnabled}
                    onChange={(e) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        p8ReadOnlyEnabled: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                  />
                  <span>Attributes: Read-only (Lindungi dari edit tidak sengaja)</span>
                </label>
                {progressState.p8ReadOnlyEnabled && (
                  <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    Aktif ✓ — Dokumen terkunci sebagai referensi aman
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (kind === 'p9-extension') {
      return (
        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
              Latihan Asosiasi 5 Ekstensi File Populer
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Pasangkan setiap akhiran ekstensi file berikut dengan fungsi program yang benar.
            </p>
          </div>

          <div className="space-y-3">
            {P9_EXTENSION_PAIRS.map((pair) => {
              const picked = progressState.extensionMatches[pair.id];
              const isOk = picked === pair.expectedTarget;
              return (
                <div
                  key={pair.id}
                  className={`rounded-xl border p-3.5 space-y-2 transition-colors ${
                    picked
                      ? isOk
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-300/80 dark:border-emerald-500/35'
                        : 'bg-red-50/60 dark:bg-red-950/25 border-red-300/80 dark:border-red-500/35'
                      : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-[#C81E1E] dark:text-[#E5B94C]">
                      {pair.itemLabel}
                    </span>
                    {picked && isOk && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {P9_EXTENSION_TARGETS.map((tgt) => {
                      const active = picked === tgt;
                      return (
                        <button
                          key={tgt}
                          type="button"
                          onClick={() =>
                            onUpdateState((prev) => ({
                              ...prev,
                              extensionMatches: {
                                ...prev.extensionMatches,
                                [pair.id]: tgt,
                              },
                            }))
                          }
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                            active
                              ? tgt === pair.expectedTarget
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-[#C81E1E] text-white border-[#C81E1E]'
                              : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                          }`}
                        >
                          {tgt}
                        </button>
                      );
                    })}
                  </div>
                  {picked && (
                    <p
                      className={`text-[11px] font-medium leading-relaxed ${
                        isOk
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-[#C81E1E] dark:text-[#FCA5A5]'
                      }`}
                    >
                      {isOk
                        ? `${pair.itemLabel.replace('.', '').toUpperCase()} adalah ${pair.hint}`
                        : `Belum tepat — "${picked}" bukan jenis utama ${pair.itemLabel}. Coba pilih fungsi yang sesuai!`}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      );
    }

    if (kind === 'p10-zip') {
      const selectedSafe = progressState.zipSelectedIds.filter((id) =>
        P10_FILES.find((f) => f.id === id && f.safe)
      ).length;
      const selectedUnsafe = progressState.zipSelectedIds.some((id) =>
        P10_FILES.find((f) => f.id === id && !f.safe)
      );

      return (
        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
              Simulasi Kompresi Paket Arsip (.ZIP) Bersih
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Pilih 3 file kerja yang aman (abaikan file <code className="font-mono">.exe</code> mencurigakan!), lalu tekan <strong>Kompres ke .ZIP</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {P10_FILES.map((f) => {
              const checked = progressState.zipSelectedIds.includes(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setStepError(null);
                    onUpdateState((prev) => {
                      const exists = prev.zipSelectedIds.includes(f.id);
                      return {
                        ...prev,
                        zipPacked: false,
                        zipSelectedIds: exists
                          ? prev.zipSelectedIds.filter((x) => x !== f.id)
                          : [...prev.zipSelectedIds, f.id],
                      };
                    });
                  }}
                  className={`text-left rounded-xl border p-3 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    checked
                      ? f.safe
                        ? 'bg-emerald-50/75 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-500/45'
                        : 'bg-red-50/75 dark:bg-red-950/30 border-red-400 dark:border-red-500/45'
                      : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold text-[#1E293B] dark:text-white truncate">
                      {f.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                      {f.sizeMb} MB
                    </p>
                  </div>
                  <span className="text-xs font-bold">
                    {checked ? (f.safe ? '✓' : '!') : '+'}
                  </span>
                </button>
              );
            })}
          </div>

          {stepError && (
            <p className="text-xs font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
              {stepError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-neutral-400">
              {progressState.zipPacked
                ? '✓ Berhasil dikemas menjadi 20261210_PaketKerja.zip (48 MB → 14 MB)!'
                : 'Klik Kompres setelah 3 berkas kerja aman terpilih.'}
            </span>

            {progressState.zipPacked && (
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-400/70 dark:border-[#E5B94C]/55 shadow-sm">
                <svg
                  viewBox="0 0 40 36"
                  className="w-8 h-7 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d="M3 7C3 4.8 4.8 3 7 3H15.5L19 7H33C35.2 7 37 8.8 37 11V29C37 31.2 35.2 33 33 33H7C4.8 33 3 31.2 3 29V7Z"
                    fill="#F59E0B"
                  />
                  <path
                    d="M3 11H37V29C37 31.2 35.2 33 33 33H7C4.8 33 3 31.2 3 29V11Z"
                    fill="#FBBF24"
                  />
                  <rect x="17.5" y="11" width="5" height="22" fill="#92400E" opacity="0.35" />
                  <rect x="18" y="12" width="2" height="2.2" fill="#FEF3C7" />
                  <rect x="20" y="15" width="2" height="2.2" fill="#FEF3C7" />
                  <rect x="18" y="18" width="2" height="2.2" fill="#FEF3C7" />
                  <rect x="20" y="21" width="2" height="2.2" fill="#FEF3C7" />
                  <rect x="17" y="24.5" width="6" height="4.5" rx="1" fill="#78350F" />
                </svg>
                <div className="leading-tight">
                  <p className="font-mono text-[11px] font-bold text-[#1E293B] dark:text-[#E5B94C]">
                    20261210_PaketKerja.zip
                  </p>
                  <p className="text-[10px] text-amber-800 dark:text-amber-200/80">
                    3 file aman (.pdf, .xlsx, .png) · 14 MB
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                if (selectedUnsafe) {
                  setStepError(
                    'Jangan masukkan file .exe mencurigakan ke arsip kerja!'
                  );
                  return;
                }
                if (selectedSafe < 3) {
                  setStepError(
                    'Pilih seluruh 3 berkas kerja yang aman terlebih dahulu.'
                  );
                  return;
                }
                setStepError(null);
                onUpdateState((prev) => ({ ...prev, zipPacked: true }));
              }}
              className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Kompres ke .ZIP</span>
            </button>
          </div>

          {(progressState.zipPacked || selectedUnsafe) && (
            <div className="rounded-xl border border-amber-300/80 dark:border-amber-500/35 bg-amber-50/70 dark:bg-amber-950/20 p-3.5 space-y-1">
              <p className="text-xs font-bold text-amber-900 dark:text-[#E5B94C]">
                Mengapa file .exe tidak boleh dikompres bareng?
              </p>
              <p className="text-[11px] text-amber-900/90 dark:text-neutral-300 leading-relaxed">
                File <strong>.exe</strong> (<em>executable</em>) adalah program yang dapat langsung menjalankan perintah pada sistem Windows. Jika sumbernya tidak dikenal (seperti <code className="font-mono">Installer_Game_Unknown.exe</code>), file ini berisiko membawa <strong>virus atau malware</strong> yang menginfeksi PC penerima saat arsip dibuka, memperbesar ukuran ZIP secara sia-sia (85 MB), serta otomatis diblokir oleh layanan email (Gmail) dan antivirus.
              </p>
            </div>
          )}
        </section>
      );
    }

    if (kind === 'p11-pagesetup') {
      return (
        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                Simulator Page Setup · Target: Surat Resmi Standar Kantor
              </h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Setel ke ukuran kertas <strong>A4</strong>, orientasi <strong>Portrait</strong>, dan margin <strong>Normal</strong>.
              </p>
            </div>
            {metrics.interactiveDone && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>Standar A4 Tepat!</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-4 items-center">
            <div className="space-y-3">
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-slate-500 dark:text-neutral-400">
                  Ukuran Kertas (Paper Size):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(['Letter', 'A4', 'F4'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() =>
                        onUpdateState((prev) => ({ ...prev, paperSize: sz }))
                      }
                      className={`h-8 px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                        progressState.paperSize === sz
                          ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                          : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-slate-500 dark:text-neutral-400">
                  Orientasi Halaman:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(['Portrait', 'Landscape'] as const).map((or) => (
                    <button
                      key={or}
                      type="button"
                      onClick={() =>
                        onUpdateState((prev) => ({ ...prev, orientation: or }))
                      }
                      className={`h-8 px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                        progressState.orientation === or
                          ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                          : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                      }`}
                    >
                      {or}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-slate-500 dark:text-neutral-400">
                  Margin Tepi:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(['Normal', 'Narrow'] as const).map((mg) => (
                    <button
                      key={mg}
                      type="button"
                      onClick={() =>
                        onUpdateState((prev) => ({ ...prev, marginMode: mg }))
                      }
                      className={`h-8 px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                        progressState.marginMode === mg
                          ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                          : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                      }`}
                    >
                      {mg}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Paper Preview Silhouette */}
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-4 flex flex-col items-center justify-center min-h-[155px]">
              <div
                className={`border-2 border-dashed transition-all flex flex-col justify-center items-center text-center ${
                  metrics.interactiveDone
                    ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'border-slate-300 dark:border-neutral-600 bg-slate-50 dark:bg-[#131314]'
                } ${
                  progressState.orientation === 'Portrait'
                    ? 'w-24 h-32'
                    : 'w-36 h-24'
                } ${progressState.marginMode === 'Normal' ? 'p-3' : 'p-1.5'}`}
              >
                <div className="w-full h-full border border-slate-200 dark:border-white/10 flex flex-col items-center justify-center p-1">
                  <span className="font-mono text-[10px] font-bold text-[#1E293B] dark:text-white">
                    {progressState.paperSize}
                  </span>
                  <span className="text-[9px] text-slate-500">
                    {progressState.orientation}
                  </span>
                  <span className="text-[9px] text-slate-400">
                    {progressState.marginMode}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }

    if (kind === 'p14-printdialog') {
      const rangeOk =
        progressState.printRange.replace(/\s+/g, '').replace(/[–—]/g, '-') ===
        '2,4-6';
      return (
        <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#131314] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
                Simulator Print Dialog · Target Cetak Selektif Bebas Terpotong
              </h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Ketik rentang halaman <strong>2, 4-6</strong> di kotak pertama, lalu aktifkan <strong>Fit to Page</strong> dan <strong>Collate</strong>.
              </p>
            </div>
            {metrics.interactiveDone && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>Siap Cetak!</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="p14-range"
                className="block text-[11px] font-bold text-slate-600 dark:text-neutral-300"
              >
                Rentang Halaman (Ketik: 2, 4-6):
              </label>
              <div className="relative">
                <input
                  id="p14-range"
                  type="text"
                  value={progressState.printRange}
                  onFocus={() => {
                    if (progressState.printRange === 'All Pages') {
                      onUpdateState((prev) => ({
                        ...prev,
                        printRange: '',
                      }));
                    }
                  }}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      printRange: e.target.value,
                    }))
                  }
                  placeholder="Ketik: 2, 4-6"
                  className={`w-full h-9 rounded-lg border px-3 pr-8 font-mono text-xs transition-colors focus:outline-none focus:ring-2 ${
                    rangeOk
                      ? 'bg-emerald-600 text-white border-emerald-600 font-bold focus:ring-emerald-400/50'
                      : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/15 text-[#1E293B] dark:text-white focus:ring-[#C81E1E]/40 dark:focus:ring-[#E5B94C]/50'
                  }`}
                />
                {rangeOk && (
                  <CheckCircle2 className="w-4 h-4 text-white absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-slate-600 dark:text-neutral-300">
                Skala Margin:
              </p>
              <button
                type="button"
                onClick={() =>
                  onUpdateState((prev) => ({
                    ...prev,
                    printScaleFit: !prev.printScaleFit,
                  }))
                }
                className={`w-full h-9 rounded-lg border text-xs font-semibold cursor-pointer ${
                  progressState.printScaleFit
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/15'
                }`}
              >
                {progressState.printScaleFit
                  ? '✓ Fit to Page (Aktif)'
                  : 'Aktifkan Fit to Page'}
              </button>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-slate-600 dark:text-neutral-300">
                Susunan Rangkap:
              </p>
              <button
                type="button"
                onClick={() =>
                  onUpdateState((prev) => ({
                    ...prev,
                    printCollate: !prev.printCollate,
                  }))
                }
                className={`w-full h-9 rounded-lg border text-xs font-semibold cursor-pointer ${
                  progressState.printCollate
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/15'
                }`}
              >
                {progressState.printCollate
                  ? '✓ Collate: Per Set (1,2,3)'
                  : 'Aktifkan Collate'}
              </button>
            </div>
          </div>
        </section>
      );
    }

    return null;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="l1-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#1E1F20]/95 backdrop-blur-md px-6 py-5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
              <HeaderIcon className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="l1-modal-title"
                className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug"
              >
                {spec.code} · {spec.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400">
                {spec.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ModalVisualScaleControls />
            <button
              type="button"
              onClick={onClose}
              aria-label={`Tutup modul ${spec.code}`}
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-6">
          {/* Progress Bar */}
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
            <InformaticsBehindPracticePanel sessionCode={spec.code} />
          )}

          {renderInteractiveWorkspace()}

          {/* Scenario Verification List (jika modul memiliki uji kasus) */}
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

                      {sc.id === 'p11-q2' && (
                        <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#1E1F20] p-3.5 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400">
                              Pratinjau Dokumen Jadwal (12 Kolom):
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                                isCorrect
                                  ? 'bg-emerald-600/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-red-500/10 border-red-400/40 text-[#C81E1E] dark:text-[#FCA5A5]'
                              }`}
                            >
                              {isCorrect
                                ? '✓ Landscape · Margin Narrow — 12 Kolom Muat Utuh!'
                                : 'Portrait · Margin Normal — Kolom 7–12 Terpotong!'}
                            </span>
                          </div>

                          <div className="overflow-x-auto pb-1">
                            <div
                              className={`relative rounded-lg border-2 flex flex-col justify-between transition-all duration-500 ${
                                isCorrect
                                  ? 'w-full max-w-[460px] h-[170px] border-emerald-500/70 bg-emerald-50/40 dark:bg-emerald-950/20 px-2.5 py-2.5'
                                  : 'w-[175px] h-[230px] border-red-400/70 bg-slate-50 dark:bg-[#131314] px-3.5 py-3.5'
                              }`}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2 text-[9px] font-mono font-bold text-slate-400 dark:text-neutral-400">
                                  <span className="truncate">
                                    {isCorrect
                                      ? 'LANDSCAPE · MARGIN NARROW'
                                      : 'PORTRAIT · NORMAL'}
                                  </span>
                                  <span className="shrink-0">12 Kolom</span>
                                </div>

                                <div
                                  className={`grid grid-cols-12 gap-0.5 transition-all duration-500 ${
                                    isCorrect ? 'w-full' : 'w-[300px]'
                                  }`}
                                >
                                  {Array.from({ length: 12 }, (_, colIdx) => {
                                    const spilled = !isCorrect && colIdx >= 6;
                                    return (
                                      <div
                                        key={colIdx}
                                        className={`rounded-sm border text-center py-1.5 font-mono text-[8px] font-bold transition-colors ${
                                          spilled
                                            ? 'bg-red-500/20 border-red-400/70 border-dashed text-[#C81E1E] dark:text-[#FCA5A5]'
                                            : isCorrect
                                              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-800 dark:text-emerald-200'
                                              : 'bg-white dark:bg-[#1E1F20] border-slate-300 dark:border-white/15 text-slate-700 dark:text-neutral-200'
                                        }`}
                                      >
                                        K{colIdx + 1}
                                        <div className="mt-0.5 h-3 mx-0.5 rounded-[1px] bg-current opacity-20" />
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="space-y-1.5 pt-2 opacity-40">
                                <div className="h-1.5 w-full rounded bg-slate-300 dark:bg-white/20" />
                                <div className="h-1.5 w-4/5 rounded bg-slate-300 dark:bg-white/20" />
                                {!isCorrect && (
                                  <>
                                    <div className="h-1.5 w-full rounded bg-slate-300 dark:bg-white/20" />
                                    <div className="h-1.5 w-3/4 rounded bg-slate-300 dark:bg-white/20" />
                                    <div className="h-1.5 w-5/6 rounded bg-slate-300 dark:bg-white/20" />
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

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
                        <div className="space-y-2.5">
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

                          {sc.id === 'p10-q2' && isCorrect && (
                            <div className="rounded-xl border border-emerald-400/55 dark:border-emerald-500/35 bg-emerald-50/75 dark:bg-emerald-950/25 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                {/* Animated USB Port + Flashdisk */}
                                <div className="flex items-center shrink-0 pr-8">
                                  <div className="w-7 h-10 rounded-l-md bg-slate-700 dark:bg-[#2B2C2E] border border-slate-500/70 flex flex-col items-center justify-center gap-1 px-1">
                                    <span className="w-3.5 h-1 rounded-sm bg-slate-300" />
                                    <span className="text-[7px] font-mono text-slate-300 font-bold">
                                      USB
                                    </span>
                                  </div>

                                  <div
                                    className={`flex items-center transition-transform duration-700 ease-out ${
                                      p10EjectStage === 'safe'
                                        ? 'translate-x-6'
                                        : 'translate-x-0'
                                    }`}
                                  >
                                    <div className="w-2.5 h-5 bg-slate-300 dark:bg-neutral-300 border-y border-slate-400" />
                                    <div className="h-8 px-2.5 rounded-r-lg bg-[#1E293B] dark:bg-[#131314] border border-slate-500/60 flex items-center gap-1.5 shadow-sm">
                                      <span
                                        className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                                          p10EjectStage === 'safe'
                                            ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                                            : 'bg-amber-400 animate-pulse shadow-[0_0_8px_#fbbf24]'
                                        }`}
                                      />
                                      <span className="font-mono text-[10px] font-bold text-white whitespace-nowrap">
                                        IDS_USB (E:)
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-emerald-800 dark:text-emerald-200">
                                    {p10EjectStage === 'safe'
                                      ? '✓ Safe To Remove Hardware!'
                                      : 'Menutup cache data & Eject USB...'}
                                  </p>
                                  <p className="text-[11px] text-emerald-700/90 dark:text-emerald-300/90">
                                    {p10EjectStage === 'safe'
                                      ? 'Flashdisk aman dicabut tanpa merusak file atau memicu korup data.'
                                      : 'Sistem memastikan tidak ada proses tulis-baca yang tertinggal.'}
                                  </p>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={triggerP10EjectAnimation}
                                className="h-7 px-2.5 rounded-lg border border-emerald-500/40 bg-white/80 dark:bg-[#131314] hover:bg-white text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1 cursor-pointer shrink-0 self-start sm:self-auto"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Ulangi Eject</span>
                              </button>
                            </div>
                          )}

                          {sc.id === 'p11-q1' && isCorrect && (
                            <div className="rounded-xl border border-amber-400/50 dark:border-[#E5B94C]/40 bg-amber-50/75 dark:bg-amber-950/20 p-3.5 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-bold text-amber-900 dark:text-[#E5B94C]">
                                  Tugas Mandiri · Praktik Langsung di Microsoft Word
                                </p>
                                <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-[#E5B94C] text-[10px] font-semibold">
                                  Dipandu Mentor
                                </span>
                              </div>
                              <ol className="space-y-1 text-[11px] text-slate-700 dark:text-neutral-200 list-decimal list-inside leading-relaxed">
                                <li>
                                  <strong>Buka aplikasi Microsoft Word</strong> di komputer Anda (buat dokumen baru / dokumen latihan).
                                </li>
                                <li>
                                  Klik tab <strong>Layout</strong> (atau <strong>Page Layout</strong>) → pilih menu <strong>Size</strong> (Paper Size).
                                </li>
                                <li>
                                  <strong>Ubah ukuran kertas</strong> dari <code className="font-mono">Letter</code> menjadi <code className="font-mono">A4 (21 x 29.7 cm)</code>.
                                </li>
                                <li>
                                  Setelah selesai diatur, <strong>mentor akan memandu</strong> pengecekan langsung pada dokumen Word Anda.
                                </li>
                              </ol>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Tugas 3 Khusus L1–P12: Praktek Terbimbing Margin & Membuat Penomoran Halaman */}
          {kind === 'p12-headerfooter' && (
            <section
              className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition-colors ${
                metrics.interactiveDone
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/80 dark:border-emerald-500/40'
                  : 'bg-slate-50/70 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.08]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                    3. Praktek Terbimbing: Atur Margin &amp; Membuat Penomoran Halaman
                  </p>
                  <p className="text-xs text-slate-600 dark:text-neutral-300">
                    Simulasikan pengaturan Margin dan posisi Nomor Halaman pada 2 lembar di bawah, lalu praktikkan di Microsoft Word sesuai panduan langkah.
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 whitespace-nowrap ${
                    metrics.interactiveDone
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-[#1E1F20] text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-white/10'
                  }`}
                >
                  {metrics.interactiveDone ? 'Praktek Tuntas ✓' : '3 Langkah'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1.15fr_1fr] gap-4 items-start">
                {/* Kontrol Simulasi Langkah 1 & 2 */}
                <div className="space-y-3">
                  <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 space-y-2">
                    <p className="text-[11px] font-bold text-slate-600 dark:text-neutral-300">
                      Langkah 1 · Atur Margin Halaman (Layout → Margins):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { id: 'normal', label: 'Normal (2.54 cm)' },
                          { id: 'tugas', label: 'Standar Tugas (4-3-3-3 cm)' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() =>
                            onUpdateState((prev) => ({
                              ...prev,
                              p12MarginSet: m.id,
                            }))
                          }
                          className={`h-8 px-3 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                            progressState.p12MarginSet === m.id
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 space-y-2">
                    <p className="text-[11px] font-bold text-slate-600 dark:text-neutral-300">
                      Langkah 2 · Buat Penomoran Halaman (Insert → Page Number):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { id: 'bottom-center', label: 'Tengah Bawah (1, 2)' },
                          { id: 'bottom-right', label: 'Kanan Bawah (1, 2)' },
                        ] as const
                      ).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() =>
                            onUpdateState((prev) => ({
                              ...prev,
                              p12PageNumberPos: p.id,
                            }))
                          }
                          className={`h-8 px-3 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                            progressState.p12PageNumberPos === p.id
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-amber-400/50 dark:border-[#E5B94C]/40 bg-amber-50/75 dark:bg-amber-950/20 p-3 space-y-2">
                    <p className="text-[11px] font-bold text-amber-900 dark:text-[#E5B94C]">
                      Langkah 3 · Praktek di Microsoft Word (Dipandu Mentor):
                    </p>
                    <ol className="space-y-1 text-[11px] text-slate-700 dark:text-neutral-200 list-decimal list-inside leading-relaxed">
                      <li>Buka Microsoft Word → pilih tab <strong>Layout → Margins</strong> sesuai pengaturan di atas.</li>
                      <li>Pilih tab <strong>Insert → Page Number → Bottom of Page</strong> hingga muncul nomor <strong>1, 2</strong> otomatis.</li>
                      <li>Tunjukkan hasilnya — <strong>mentor akan memandu</strong> pengecekan langsung di Word Anda.</li>
                    </ol>
                    <label className="pt-1 flex items-center gap-2 text-[11px] font-semibold text-[#1E293B] dark:text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={progressState.p12WordConfirmed}
                        onChange={(e) =>
                          onUpdateState((prev) => ({
                            ...prev,
                            p12WordConfirmed: e.target.checked,
                          }))
                        }
                        className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                      />
                      <span>Saya sudah praktik mengatur Margin &amp; Penomoran Halaman di Word</span>
                    </label>
                  </div>
                </div>

                {/* Live Pratinjau 2 Halaman Dokumen (Margin + Nomor Halaman) */}
                <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-neutral-400">
                    <span>Pratinjau 2 Halaman Word</span>
                    <span className="font-mono">
                      {progressState.p12MarginSet === 'unset'
                        ? 'Margin belum diset'
                        : progressState.p12MarginSet === 'normal'
                          ? 'Margin: Normal'
                          : 'Margin: 4-3-3-3'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {[1, 2].map((pageNum) => (
                      <div
                        key={pageNum}
                        className={`h-44 rounded-lg border-2 bg-slate-50 dark:bg-[#131314] flex flex-col justify-between transition-all ${
                          progressState.p12MarginSet === 'unset'
                            ? 'p-1.5 border-slate-300 dark:border-white/15'
                            : progressState.p12MarginSet === 'tugas'
                              ? 'pt-3 pr-2.5 pb-2.5 pl-4 border-emerald-500/60'
                              : 'p-3 border-emerald-500/60'
                        }`}
                      >
                        <div
                          className={`flex-1 rounded border border-dashed flex flex-col justify-between p-2 transition-colors ${
                            progressState.p12MarginSet !== 'unset'
                              ? 'border-emerald-500/45 bg-white/80 dark:bg-[#1E1F20]/70'
                              : 'border-slate-300/60 dark:border-white/10'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <p className="text-[9px] font-mono font-bold text-slate-400">
                              HALAMAN {pageNum}
                            </p>
                            <div className="h-1.5 w-full rounded bg-slate-200 dark:bg-white/15" />
                            <div className="h-1.5 w-4/5 rounded bg-slate-200 dark:bg-white/15" />
                            <div className="h-1.5 w-full rounded bg-slate-200 dark:bg-white/15" />
                            <div className="h-1.5 w-3/5 rounded bg-slate-200 dark:bg-white/15" />
                          </div>

                          <div
                            className={`pt-1 border-t border-slate-200/70 dark:border-white/[0.08] font-mono text-[11px] font-bold flex ${
                              progressState.p12PageNumberPos === 'bottom-right'
                                ? 'justify-end'
                                : 'justify-center'
                            }`}
                          >
                            {progressState.p12PageNumberPos !== 'none' ? (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
                                {pageNum}
                              </span>
                            ) : (
                              <span className="text-[9px] font-normal text-slate-400">
                                (belum ada nomor)
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Tugas 3 Khusus L1–P13: Praktek Pembuatan & Penyimpanan PDF (Bimbingan Mentor) */}
          {kind === 'p13-pdf' && (
            <section
              className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition-colors ${
                metrics.interactiveDone
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-400/80 dark:border-emerald-500/40'
                  : 'bg-slate-50/70 dark:bg-[#131314] border-slate-200/80 dark:border-white/[0.08]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                    3. Praktek Pembuatan &amp; Penyimpanan PDF (Bimbingan Mentor)
                  </p>
                  <p className="text-xs text-slate-600 dark:text-neutral-300">
                    Simulasikan pilihan format ekspor dan folder penyimpanan PDF di bawah, lalu praktikkan langsung pembuatan file PDF di Microsoft Word bersama bimbingan mentor.
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 whitespace-nowrap ${
                    metrics.interactiveDone
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-[#1E1F20] text-slate-500 dark:text-neutral-400 border-slate-200 dark:border-white/10'
                  }`}
                >
                  {metrics.interactiveDone ? 'Praktek Tuntas ✓' : '3 Langkah'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 space-y-2">
                  <p className="text-[11px] font-bold text-slate-600 dark:text-neutral-300">
                    Langkah 1 · Pilih Format Ekspor (Save as type):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'pdf', label: 'PDF (*.pdf)' },
                        { id: 'pdf-a', label: 'PDF/A (Arsip Jangka Panjang)' },
                      ] as const
                    ).map((fmt) => (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() =>
                          onUpdateState((prev) => ({
                            ...prev,
                            p13ExportFormat: fmt.id,
                          }))
                        }
                        className={`h-8 px-3 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                          progressState.p13ExportFormat === fmt.id
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                        }`}
                      >
                        {fmt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 space-y-2">
                  <p className="text-[11px] font-bold text-slate-600 dark:text-neutral-300">
                    Langkah 2 · Pilih Folder Penyimpanan Akhir:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'arsip', label: 'D:\\IDS_Lab\\03_Arsip_Selesai' },
                        { id: 'proyek', label: 'D:\\IDS_Lab\\02_Proyek_Aktif' },
                      ] as const
                    ).map((dir) => (
                      <button
                        key={dir.id}
                        type="button"
                        onClick={() =>
                          onUpdateState((prev) => ({
                            ...prev,
                            p13SaveFolder: dir.id,
                          }))
                        }
                        className={`h-8 px-3 rounded-lg font-mono text-[11px] font-semibold border cursor-pointer transition-colors ${
                          progressState.p13SaveFolder === dir.id
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                        }`}
                      >
                        {dir.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {progressState.p13ExportFormat !== 'none' &&
                progressState.p13SaveFolder !== 'none' && (
                  <div className="rounded-xl border border-emerald-400/60 dark:border-emerald-500/40 bg-white dark:bg-[#1E1F20] p-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="px-2 py-1 rounded-md bg-red-600 text-white font-mono text-[10px] font-bold shrink-0">
                        {progressState.p13ExportFormat === 'pdf-a'
                          ? 'PDF/A'
                          : 'PDF'}
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-bold text-[#1E293B] dark:text-white truncate">
                          20261211_Laporan_Tugas_Final.pdf
                        </p>
                        <p className="font-mono text-[10px] text-slate-500 dark:text-neutral-400 truncate">
                          Tersimpan di:{' '}
                          {progressState.p13SaveFolder === 'arsip'
                            ? 'D:\\IDS_Lab\\03_Arsip_Selesai'
                            : 'D:\\IDS_Lab\\02_Proyek_Aktif'}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      Tata letak terkunci &amp; siap kirim ✓
                    </span>
                  </div>
                )}

              <div className="rounded-xl border border-amber-400/50 dark:border-[#E5B94C]/40 bg-amber-50/75 dark:bg-amber-950/20 p-3.5 space-y-2">
                <p className="text-[11px] font-bold text-amber-900 dark:text-[#E5B94C]">
                  Langkah 3 · Praktek Langsung di Microsoft Word (Bimbingan Mentor):
                </p>
                <ol className="space-y-1 text-[11px] text-slate-700 dark:text-neutral-200 list-decimal list-inside leading-relaxed">
                  <li>
                    Buka dokumen Word Anda → klik tab <strong>File → Save As</strong> (atau <strong>Export → Create PDF/XPS</strong>).
                  </li>
                  <li>
                    Pada bagian <em>Save as type</em>, pilih <strong>PDF (*.pdf)</strong>, tuliskan nama file yang rapi, dan pilih folder penyimpanan.
                  </li>
                  <li>
                    Klik <strong>Save</strong> lalu buka kembali file PDF hasilnya — <strong>mentor akan membimbing</strong> pemeriksaan tata letak dan lokasi penyimpanannya.
                  </li>
                </ol>
                <label className="pt-1 flex items-center gap-2 text-[11px] font-semibold text-[#1E293B] dark:text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={progressState.p13WordPdfConfirmed}
                    onChange={(e) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        p13WordPdfConfirmed: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                  />
                  <span>
                    Saya sudah mempraktikkan pembuatan &amp; penyimpanan file PDF di Word (bimbingan mentor)
                  </span>
                </label>
              </div>
            </section>
          )}

          {/* Footer Auto-Submit */}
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
                onClick={() =>
                  onSubmitComplete(
                    kind === 'p5-window'
                      ? `Praktek langsung L1–P5 terdeteksi sistem (${metrics.doneUnits}/3 tugas OS tuntas di PC)`
                      : kind === 'p6-shortcut'
                        ? `Praktek langsung L1–P6 shortcut keyboard & OS terdeteksi sistem (${metrics.doneUnits}/6 tantangan tuntas)`
                        : `${spec.code} tuntas di modul web (${metrics.doneUnits}/${metrics.totalUnits} tantangan tervalidasi)`
                  )
                }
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

      {/* Pop-Up Minimalis Penjelasan Kategori Folder L1–P7 */}
      {kind === 'p7-folder' && p7InfoPopup && (
        <div
          className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-[1.5px] flex items-center justify-center p-4"
          onClick={(e) => {
            e.stopPropagation();
            setP7InfoPopup(null);
          }}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#1E1F20] rounded-2xl border border-emerald-400/60 dark:border-emerald-500/40 shadow-2xl p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    Tepat · {p7InfoPopup.folderLabel}
                  </p>
                  <p className="font-mono text-xs font-bold text-[#1E293B] dark:text-white truncate">
                    {p7InfoPopup.fileName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setP7InfoPopup(null)}
                aria-label="Tutup penjelasan"
                className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08] p-3">
              {p7InfoPopup.reason}
            </p>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setP7InfoPopup(null)}
                className="h-8 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pop-Up Window Praktik Explorer Khusus Tugas 3 (L1–P6) — Tampilan Asli Windows 11 File Explorer */}
      {kind === 'p6-shortcut' && p6ExplorerPopupOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-5"
          onClick={(e) => {
            e.stopPropagation();
            setP6ExplorerPopupOpen(false);
          }}
        >
          <div
            className="w-[96vw] max-w-5xl bg-white dark:bg-[#191919] rounded-xl border border-slate-300/90 dark:border-white/15 shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 1. Windows 11 Tab Bar & Caption Buttons */}
            <div className="bg-[#E8EEF5] dark:bg-[#202020] pt-2 px-2 flex items-end justify-between gap-2 select-none">
              <div className="flex items-center gap-1 min-w-0">
                <div className="h-9 px-3.5 rounded-t-lg bg-[#F7F9FC] dark:bg-[#2C2C2C] border-t border-x border-slate-200/80 dark:border-white/[0.08] flex items-center gap-2.5 min-w-[190px] max-w-[260px]">
                  <Folder className="w-4 h-4 fill-amber-400 text-amber-500 shrink-0" />
                  <span className="text-xs font-medium text-slate-800 dark:text-neutral-100 truncate flex-1">
                    Kelas_1
                  </span>
                  <button
                    type="button"
                    onClick={() => setP6ExplorerPopupOpen(false)}
                    aria-label="Tutup tab"
                    className="w-4 h-4 rounded hover:bg-slate-200 dark:hover:bg-white/10 flex items-center justify-center text-slate-500 dark:text-neutral-400 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
                <span className="w-7 h-7 mb-1 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/[0.06] flex items-center justify-center text-slate-500 dark:text-neutral-400 text-sm">
                  +
                </span>
              </div>

              <div className="flex items-center pb-1">
                <span className="w-10 h-8 flex items-center justify-center text-slate-600 dark:text-neutral-300">
                  <Minus className="w-3.5 h-3.5" />
                </span>
                <span className="w-10 h-8 flex items-center justify-center text-slate-600 dark:text-neutral-300">
                  <Square className="w-3 h-3" />
                </span>
                <button
                  type="button"
                  onClick={() => setP6ExplorerPopupOpen(false)}
                  aria-label="Tutup Jendela File Explorer"
                  className="w-10 h-8 rounded-md hover:bg-[#C42B1C] hover:text-white text-slate-600 dark:text-neutral-300 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 2. Navigation Controls + Address Breadcrumb + Search Bar */}
            <div className="bg-[#F7F9FC] dark:bg-[#2C2C2C] px-3 py-2 border-b border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 text-slate-400 dark:text-neutral-500">
                <span className="w-7 h-7 rounded-md flex items-center justify-center">
                  <ArrowLeft className="w-3.5 h-3.5" />
                </span>
                <span className="w-7 h-7 rounded-md flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
                <span className="w-7 h-7 rounded-md flex items-center justify-center text-slate-600 dark:text-neutral-300">
                  <ArrowUp className="w-3.5 h-3.5" />
                </span>
                <span className="w-7 h-7 rounded-md flex items-center justify-center text-slate-600 dark:text-neutral-300">
                  <RefreshCw className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Breadcrumb Address Bar */}
              <div className="flex-1 min-w-[240px] h-8 px-3 rounded-md bg-white dark:bg-[#202020] border border-slate-200 dark:border-white/10 flex items-center gap-1.5 text-xs text-slate-700 dark:text-neutral-200 overflow-x-auto">
                <Monitor className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="whitespace-nowrap">This PC</span>
                <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="whitespace-nowrap">Local Disk (D:)</span>
                <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="whitespace-nowrap">IDS_Lab</span>
                <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                  Kelas_1
                </span>
              </div>

              {/* Search Box */}
              <div className="w-48 sm:w-56 h-8 px-3 rounded-md bg-white dark:bg-[#202020] border border-slate-200 dark:border-white/10 flex items-center justify-between gap-2 text-xs text-slate-400 dark:text-neutral-500">
                <span>Search Kelas_1</span>
                <Search className="w-3.5 h-3.5 shrink-0" />
              </div>
            </div>

            {/* 3. Windows 11 Command Bar (Ribbon Toolbar) */}
            <div className="bg-[#F3F4F6] dark:bg-[#242424] px-3 py-2 border-b border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setStepError(null);
                  setP6ContextMenuPos(null);
                  setP6CreatingFolder(true);
                  setP6FolderDraft('New folder');
                }}
                className="h-8 px-3 rounded-md bg-[#0067C0] hover:bg-[#005A9E] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
              >
                <FolderPlus className="w-4 h-4" />
                <span>+ New folder</span>
              </button>

              <span className="h-5 w-px bg-slate-300 dark:bg-white/10 mx-1 hidden sm:inline-block" />

              <div className="hidden sm:flex items-center gap-1 text-slate-400 dark:text-neutral-500">
                <span className="h-8 px-2 rounded-md inline-flex items-center gap-1.5">
                  <Scissors className="w-3.5 h-3.5" />
                </span>
                <span className="h-8 px-2 rounded-md inline-flex items-center gap-1.5">
                  <Copy className="w-3.5 h-3.5" />
                </span>
                <span className="h-8 px-2 rounded-md inline-flex items-center gap-1.5">
                  <Trash2 className="w-3.5 h-3.5" />
                </span>
              </div>

              <span className="ml-auto text-[11px] text-slate-500 dark:text-neutral-400">
                Klik kanan area kosong atau tekan{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-[#191919] border border-slate-200 dark:border-white/10 font-mono text-[10px]">
                  Shift + N
                </kbd>{' '}
                /{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-[#191919] border border-slate-200 dark:border-white/10 font-mono text-[10px]">
                  Insert
                </kbd>{' '}
                → ketik nama →{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-[#191919] border border-slate-200 dark:border-white/10 font-mono text-[10px]">
                  Enter
                </kbd>
              </span>
            </div>

            {/* 4. Main Explorer Split View (Sidebar + Details List) */}
            <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] min-h-[400px] sm:min-h-[450px] bg-white dark:bg-[#191919]">
              {/* Left Navigation Pane */}
              <aside className="hidden md:flex flex-col border-r border-slate-200/80 dark:border-white/[0.08] bg-[#F7F9FC] dark:bg-[#1F1F1F] p-2.5 space-y-1 text-xs select-none">
                <div className="px-2.5 py-1.5 rounded-md text-slate-700 dark:text-neutral-200 flex items-center gap-2.5">
                  <Home className="w-4 h-4 text-sky-500" />
                  <span>Home</span>
                </div>
                <div className="px-2.5 py-1.5 rounded-md text-slate-700 dark:text-neutral-200 flex items-center gap-2.5">
                  <ImageIcon className="w-4 h-4 text-emerald-500" />
                  <span>Gallery</span>
                </div>

                <div className="my-1.5 border-t border-slate-200/80 dark:border-white/[0.08]" />

                <div className="px-2.5 py-1.5 rounded-md text-slate-600 dark:text-neutral-300 flex items-center gap-2.5">
                  <Monitor className="w-4 h-4 text-sky-400" />
                  <span>Desktop</span>
                </div>
                <div className="px-2.5 py-1.5 rounded-md text-slate-600 dark:text-neutral-300 flex items-center gap-2.5">
                  <Download className="w-4 h-4 text-blue-500" />
                  <span>Downloads</span>
                </div>
                <div className="px-2.5 py-1.5 rounded-md text-slate-600 dark:text-neutral-300 flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-amber-400" />
                  <span>Documents</span>
                </div>
                <div className="px-2.5 py-1.5 rounded-md text-slate-600 dark:text-neutral-300 flex items-center gap-2.5">
                  <ImageIcon className="w-4 h-4 text-cyan-400" />
                  <span>Pictures</span>
                </div>

                <div className="my-1.5 border-t border-slate-200/80 dark:border-white/[0.08]" />

                <div className="px-2.5 py-1.5 rounded-md text-slate-700 dark:text-neutral-200 flex items-center gap-2.5 font-medium">
                  <Monitor className="w-4 h-4 text-sky-500" />
                  <span>This PC</span>
                </div>
                <div className="pl-5 space-y-0.5">
                  <div className="px-2.5 py-1.5 rounded-md text-slate-600 dark:text-neutral-400 flex items-center gap-2">
                    <HardDrive className="w-3.5 h-3.5 text-slate-400" />
                    <span>Windows (C:)</span>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-md text-slate-700 dark:text-neutral-200 flex items-center gap-2">
                    <HardDrive className="w-3.5 h-3.5 text-sky-500" />
                    <span>Local Disk (D:)</span>
                  </div>
                  <div className="pl-4 space-y-0.5">
                    <div className="px-2.5 py-1 rounded-md text-slate-600 dark:text-neutral-300 flex items-center gap-2">
                      <Folder className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      <span>IDS_Lab</span>
                    </div>
                    <div className="pl-3">
                      <div className="px-2.5 py-1.5 rounded-md bg-[#0067C0]/10 dark:bg-white/[0.09] border-l-2 border-[#0067C0] dark:border-[#E5B94C] text-slate-900 dark:text-white font-semibold flex items-center gap-2">
                        <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
                        <span>Kelas_1</span>
                      </div>
                    </div>
                  </div>
                </div>
              </aside>

              {/* Main File List Details View */}
              <div
                className="flex flex-col relative"
                onClick={() => setP6ContextMenuPos(null)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  const rect = e.currentTarget.getBoundingClientRect();
                  setP6ContextMenuPos({
                    x: Math.min(e.clientX - rect.left, Math.max(20, rect.width - 190)),
                    y: Math.min(e.clientY - rect.top, Math.max(20, rect.height - 130)),
                  });
                }}
              >
                {/* Details Column Header */}
                <div className="grid grid-cols-[1fr_130px_110px_70px] gap-2 px-4 py-2 border-b border-slate-200/80 dark:border-white/[0.08] text-[11px] font-medium text-slate-500 dark:text-neutral-400 select-none">
                  <span>Name</span>
                  <span className="hidden sm:block">Date modified</span>
                  <span className="hidden sm:block">Type</span>
                  <span className="hidden sm:block text-right">Size</span>
                </div>

                {/* Folder & File Rows */}
                <div className="p-2 space-y-0.5 flex-1">
                  {[
                    {
                      name: '01_Materi_Informatika',
                      date: '11/12/2026 09:00',
                      type: 'File folder',
                      size: '',
                      isFolder: true,
                    },
                    {
                      name: '02_Latihan_Dasar',
                      date: '11/12/2026 09:15',
                      type: 'File folder',
                      size: '',
                      isFolder: true,
                    },
                    {
                      name: 'Panduan_Shortcut_OS.pdf',
                      date: '11/12/2026 09:20',
                      type: 'PDF Document',
                      size: '420 KB',
                      isFolder: false,
                    },
                    {
                      name: 'Catatan_Pertemuan_6.txt',
                      date: '11/12/2026 09:25',
                      type: 'Text Document',
                      size: '12 KB',
                      isFolder: false,
                    },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="grid grid-cols-1 sm:grid-cols-[1fr_130px_110px_70px] items-center gap-2 px-2.5 py-2 rounded-md hover:bg-slate-100/80 dark:hover:bg-white/[0.05] text-xs text-slate-700 dark:text-neutral-200"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {item.isFolder ? (
                          <Folder className="w-4 h-4 fill-amber-400 text-amber-500 shrink-0" />
                        ) : (
                          <FileText className="w-4 h-4 text-sky-400 shrink-0" />
                        )}
                        <span className="truncate font-medium">{item.name}</span>
                      </div>
                      <span className="hidden sm:block text-[11px] text-slate-500 dark:text-neutral-400">
                        {item.date}
                      </span>
                      <span className="hidden sm:block text-[11px] text-slate-500 dark:text-neutral-400">
                        {item.type}
                      </span>
                      <span className="hidden sm:block text-[11px] text-slate-500 dark:text-neutral-400 text-right">
                        {item.size}
                      </span>
                    </div>
                  ))}

                  {/* Created Folder Row */}
                  {progressState.p6FolderDone &&
                    progressState.p6CreatedFolderName && (
                      <div className="grid grid-cols-1 sm:grid-cols-[1fr_130px_110px_70px] items-center gap-2 px-2.5 py-2 rounded-md bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-400/60 dark:border-emerald-500/40 text-xs text-emerald-800 dark:text-emerald-200">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Folder className="w-4 h-4 fill-amber-400 text-amber-500 shrink-0" />
                          <span className="truncate font-bold">
                            {progressState.p6CreatedFolderName} ✓
                          </span>
                        </div>
                        <span className="hidden sm:block text-[11px] text-emerald-700 dark:text-emerald-300">
                          Baru saja
                        </span>
                        <span className="hidden sm:block text-[11px] text-emerald-700 dark:text-emerald-300">
                          File folder
                        </span>
                        <span className="hidden sm:block text-[11px] text-right" />
                      </div>
                    )}

                  {/* Inline Creating New Folder Row */}
                  {p6CreatingFolder && (
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_130px_110px_70px] items-center gap-2 px-2.5 py-1.5 rounded-md bg-sky-50/90 dark:bg-sky-950/35 border border-[#0067C0] dark:border-[#E5B94C]">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Folder className="w-4 h-4 fill-amber-400 text-amber-500 shrink-0" />
                        <input
                          ref={p6FolderInputRef}
                          type="text"
                          value={p6FolderDraft}
                          onChange={(e) => setP6FolderDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const clean = p6FolderDraft.trim();
                              if (clean.length < 2) {
                                setStepError(
                                  'Ketikkan nama folder minimal 2 huruf lalu tekan Enter.'
                                );
                                return;
                              }
                              setStepError(null);
                              setP6CreatingFolder(false);
                              onUpdateState((prev) => ({
                                ...prev,
                                p6FolderDone: true,
                                p6CreatedFolderName: clean,
                              }));
                            } else if (e.key === 'Escape') {
                              setP6CreatingFolder(false);
                            }
                          }}
                          placeholder="Ketik nama folder lalu Enter..."
                          className="w-full max-w-xs h-7 px-2 rounded bg-white dark:bg-[#131314] border border-[#0067C0] dark:border-[#E5B94C] text-xs font-semibold text-slate-900 dark:text-white focus:outline-none"
                        />
                      </div>
                      <span className="hidden sm:block text-[11px] text-slate-500 dark:text-neutral-400">
                        Mengetik nama...
                      </span>
                      <span className="hidden sm:block text-[11px] text-slate-500 dark:text-neutral-400">
                        File folder
                      </span>
                      <span className="hidden sm:block" />
                    </div>
                  )}

                  {stepError && (
                    <p className="px-3 pt-2 text-xs font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
                      {stepError}
                    </p>
                  )}
                </div>

                {/* Windows 11 Right-Click Context Menu */}
                {p6ContextMenuPos && (
                  <div
                    style={{
                      left: `${p6ContextMenuPos.x}px`,
                      top: `${p6ContextMenuPos.y}px`,
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="absolute z-20 w-48 rounded-lg bg-white dark:bg-[#2B2B2B] border border-slate-200 dark:border-white/15 shadow-xl py-1.5 text-xs text-slate-700 dark:text-neutral-200"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setP6ContextMenuPos(null);
                        setStepError(null);
                        setP6CreatingFolder(true);
                        setP6FolderDraft('New folder');
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-[#0067C0]/10 dark:hover:bg-white/10 font-semibold flex items-center gap-2 cursor-pointer"
                    >
                      <FolderPlus className="w-4 h-4 text-[#0067C0] dark:text-[#E5B94C]" />
                      <span>New folder</span>
                    </button>
                    <div className="my-1 border-t border-slate-200/80 dark:border-white/10" />
                    <div className="px-3 py-1 text-slate-400 dark:text-neutral-500">
                      Sort by
                    </div>
                    <div className="px-3 py-1 text-slate-400 dark:text-neutral-500">
                      Refresh
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 5. Windows Explorer Status Bar */}
            <div className="px-4 py-2.5 border-t border-slate-200/80 dark:border-white/[0.08] bg-[#F3F4F6] dark:bg-[#202020] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs">
                <span className="text-slate-500 dark:text-neutral-400 font-medium">
                  {progressState.p6FolderDone ? '5 items' : '4 items'}
                </span>
                <span className="text-slate-300 dark:text-white/15">|</span>
                <span
                  className={`font-semibold ${
                    progressState.p6FolderDone
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-600 dark:text-neutral-300'
                  }`}
                >
                  {progressState.p6FolderDone
                    ? `Folder "${progressState.p6CreatedFolderName}" tersimpan & terdeteksi sistem ✓`
                    : 'Klik + New folder, klik kanan → New folder, atau tekan Shift+N / Insert, ketik nama & Enter.'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setP6ExplorerPopupOpen(false)}
                className={`h-8 px-4 rounded-lg text-xs font-semibold cursor-pointer ${
                  progressState.p6FolderDone
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-white dark:bg-[#2C2C2C] border border-slate-300 dark:border-white/15 text-slate-700 dark:text-neutral-200'
                }`}
              >
                {progressState.p6FolderDone ? 'Selesai & Kembali' : 'Tutup'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
