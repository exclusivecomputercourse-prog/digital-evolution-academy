import { TypingPredicate } from '../types/lms';

export const TYPING_SESSION_DURATION_SECONDS = 10 * 60; // 10:00 menit (awal login)
export const TYPING_TRANSITION_DURATION_SECONDS = 5 * 60; // 05:00 menit (antar tugas)

export const KB_WIDTH = 640;
export const KB_HEIGHT = 224;

export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export interface FingerMeta {
  id: FingerId;
  label: string;
  shortLabel: string;
  hand: 'left' | 'right' | 'both';
  /** Soft background/border classes for keyboard zone coloring */
  zoneClass: string;
  activeClass: string;
  dotColor: string;
  /** Translucent rgba fill/stroke for animated transparent hand overlay */
  handFillRgba: string;
  handStrokeRgba: string;
}

export const FINGER_META: Record<FingerId, FingerMeta> = {
  'left-pinky': {
    id: 'left-pinky',
    label: 'Kelingking Kiri',
    shortLabel: 'Kelingking Ki',
    hand: 'left',
    zoneClass:
      'bg-rose-50/90 dark:bg-rose-950/35 border-rose-200/80 dark:border-rose-500/25 text-rose-800 dark:text-rose-200',
    activeClass:
      'bg-[#C81E1E] dark:bg-[#EF5350] border-[#C81E1E] dark:border-[#EF5350] text-white shadow-sm',
    dotColor: 'bg-rose-500',
    handFillRgba: 'rgba(200, 30, 30, 0.30)',
    handStrokeRgba: 'rgba(200, 30, 30, 0.85)',
  },
  'left-ring': {
    id: 'left-ring',
    label: 'Jari Manis Kiri',
    shortLabel: 'Manis Ki',
    hand: 'left',
    zoneClass:
      'bg-amber-50/90 dark:bg-amber-950/35 border-amber-200/80 dark:border-amber-500/25 text-amber-800 dark:text-amber-200',
    activeClass:
      'bg-amber-500 dark:bg-[#E5B94C] border-amber-600 dark:border-[#E5B94C] text-white dark:text-[#131314] shadow-sm',
    dotColor: 'bg-amber-500',
    handFillRgba: 'rgba(217, 119, 6, 0.30)',
    handStrokeRgba: 'rgba(217, 119, 6, 0.88)',
  },
  'left-middle': {
    id: 'left-middle',
    label: 'Jari Tengah Kiri',
    shortLabel: 'Tengah Ki',
    hand: 'left',
    zoneClass:
      'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-200/80 dark:border-emerald-500/25 text-emerald-800 dark:text-emerald-200',
    activeClass:
      'bg-emerald-600 dark:bg-emerald-500 border-emerald-600 text-white shadow-sm',
    dotColor: 'bg-emerald-500',
    handFillRgba: 'rgba(5, 150, 105, 0.28)',
    handStrokeRgba: 'rgba(5, 150, 105, 0.88)',
  },
  'left-index': {
    id: 'left-index',
    label: 'Telunjuk Kiri',
    shortLabel: 'Telunjuk Ki',
    hand: 'left',
    zoneClass:
      'bg-sky-50/90 dark:bg-sky-950/35 border-sky-200/80 dark:border-sky-500/25 text-sky-800 dark:text-sky-200',
    activeClass:
      'bg-sky-600 dark:bg-sky-500 border-sky-600 text-white shadow-sm',
    dotColor: 'bg-sky-500',
    handFillRgba: 'rgba(2, 132, 199, 0.28)',
    handStrokeRgba: 'rgba(2, 132, 199, 0.88)',
  },
  thumb: {
    id: 'thumb',
    label: 'Jempol (Spasi)',
    shortLabel: 'Jempol',
    hand: 'both',
    zoneClass:
      'bg-slate-100 dark:bg-[#131314] border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-200',
    activeClass:
      'bg-[#1E293B] dark:bg-white border-[#1E293B] dark:border-white text-white dark:text-[#131314] shadow-sm',
    dotColor: 'bg-slate-500',
    handFillRgba: 'rgba(196, 138, 20, 0.30)',
    handStrokeRgba: 'rgba(196, 138, 20, 0.90)',
  },
  'right-index': {
    id: 'right-index',
    label: 'Telunjuk Kanan',
    shortLabel: 'Telunjuk Ka',
    hand: 'right',
    zoneClass:
      'bg-indigo-50/90 dark:bg-indigo-950/35 border-indigo-200/80 dark:border-indigo-500/25 text-indigo-800 dark:text-indigo-200',
    activeClass:
      'bg-indigo-600 dark:bg-indigo-500 border-indigo-600 text-white shadow-sm',
    dotColor: 'bg-indigo-500',
    handFillRgba: 'rgba(79, 70, 229, 0.28)',
    handStrokeRgba: 'rgba(79, 70, 229, 0.88)',
  },
  'right-middle': {
    id: 'right-middle',
    label: 'Jari Tengah Kanan',
    shortLabel: 'Tengah Ka',
    hand: 'right',
    zoneClass:
      'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-200/80 dark:border-emerald-500/25 text-emerald-800 dark:text-emerald-200',
    activeClass:
      'bg-emerald-600 dark:bg-emerald-500 border-emerald-600 text-white shadow-sm',
    dotColor: 'bg-emerald-500',
    handFillRgba: 'rgba(5, 150, 105, 0.28)',
    handStrokeRgba: 'rgba(5, 150, 105, 0.88)',
  },
  'right-ring': {
    id: 'right-ring',
    label: 'Jari Manis Kanan',
    shortLabel: 'Manis Ka',
    hand: 'right',
    zoneClass:
      'bg-amber-50/90 dark:bg-amber-950/35 border-amber-200/80 dark:border-amber-500/25 text-amber-800 dark:text-amber-200',
    activeClass:
      'bg-amber-500 dark:bg-[#E5B94C] border-amber-600 dark:border-[#E5B94C] text-white dark:text-[#131314] shadow-sm',
    dotColor: 'bg-amber-500',
    handFillRgba: 'rgba(217, 119, 6, 0.30)',
    handStrokeRgba: 'rgba(217, 119, 6, 0.88)',
  },
  'right-pinky': {
    id: 'right-pinky',
    label: 'Kelingking Kanan',
    shortLabel: 'Kelingking Ka',
    hand: 'right',
    zoneClass:
      'bg-rose-50/90 dark:bg-rose-950/35 border-rose-200/80 dark:border-rose-500/25 text-rose-800 dark:text-rose-200',
    activeClass:
      'bg-[#C81E1E] dark:bg-[#EF5350] border-[#C81E1E] dark:border-[#EF5350] text-white shadow-sm',
    dotColor: 'bg-rose-500',
    handFillRgba: 'rgba(200, 30, 30, 0.30)',
    handStrokeRgba: 'rgba(200, 30, 30, 0.85)',
  },
};

export interface KeyboardKeyDef {
  id: string;
  label: string;
  shiftLabel?: string;
  chars: string[];
  finger: FingerId;
  isHomeKey?: boolean;
  /** Exact coordinates in 640x224 keyboard space */
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
}

interface RawKeyDef {
  id: string;
  label: string;
  shiftLabel?: string;
  chars: string[];
  finger: FingerId;
  w: number;
  isHomeKey?: boolean;
}

function buildRow(
  items: RawKeyDef[],
  startX: number,
  y: number,
  gap = 6,
  h = 40
): KeyboardKeyDef[] {
  let curX = startX;
  return items.map((item) => {
    const key: KeyboardKeyDef = {
      id: item.id,
      label: item.label,
      shiftLabel: item.shiftLabel,
      chars: item.chars,
      finger: item.finger,
      isHomeKey: item.isHomeKey,
      x: curX,
      y,
      w: item.w,
      h,
      cx: curX + item.w / 2,
      cy: y + h / 2,
    };
    curX += item.w + gap;
    return key;
  });
}

export const KEYBOARD_ROWS: KeyboardKeyDef[][] = [
  buildRow(
    [
      { id: '1', label: '1', shiftLabel: '!', chars: ['1', '!'], finger: 'left-pinky', w: 46 },
      { id: '2', label: '2', shiftLabel: '@', chars: ['2', '@'], finger: 'left-ring', w: 46 },
      { id: '3', label: '3', shiftLabel: '#', chars: ['3', '#'], finger: 'left-middle', w: 46 },
      { id: '4', label: '4', shiftLabel: '$', chars: ['4', '$'], finger: 'left-index', w: 46 },
      { id: '5', label: '5', shiftLabel: '%', chars: ['5', '%'], finger: 'left-index', w: 46 },
      { id: '6', label: '6', shiftLabel: '^', chars: ['6', '^'], finger: 'right-index', w: 46 },
      { id: '7', label: '7', shiftLabel: '&', chars: ['7', '&'], finger: 'right-index', w: 46 },
      { id: '8', label: '8', shiftLabel: '*', chars: ['8', '*'], finger: 'right-middle', w: 46 },
      { id: '9', label: '9', shiftLabel: '(', chars: ['9', '('], finger: 'right-ring', w: 46 },
      { id: '0', label: '0', shiftLabel: ')', chars: ['0', ')'], finger: 'right-pinky', w: 46 },
      { id: '-', label: '-', shiftLabel: '_', chars: ['-', '_'], finger: 'right-pinky', w: 46 },
      { id: '=', label: '=', shiftLabel: '+', chars: ['=', '+'], finger: 'right-pinky', w: 46 },
    ],
    11,
    0
  ),
  buildRow(
    [
      { id: 'q', label: 'Q', chars: ['q', 'Q'], finger: 'left-pinky', w: 48 },
      { id: 'w', label: 'W', chars: ['w', 'W'], finger: 'left-ring', w: 48 },
      { id: 'e', label: 'E', chars: ['e', 'E'], finger: 'left-middle', w: 48 },
      { id: 'r', label: 'R', chars: ['r', 'R'], finger: 'left-index', w: 48 },
      { id: 't', label: 'T', chars: ['t', 'T'], finger: 'left-index', w: 48 },
      { id: 'y', label: 'Y', chars: ['y', 'Y'], finger: 'right-index', w: 48 },
      { id: 'u', label: 'U', chars: ['u', 'U'], finger: 'right-index', w: 48 },
      { id: 'i', label: 'I', chars: ['i', 'I'], finger: 'right-middle', w: 48 },
      { id: 'o', label: 'O', chars: ['o', 'O'], finger: 'right-ring', w: 48 },
      { id: 'p', label: 'P', chars: ['p', 'P'], finger: 'right-pinky', w: 48 },
    ],
    42,
    46
  ),
  buildRow(
    [
      { id: 'a', label: 'A', chars: ['a', 'A'], finger: 'left-pinky', w: 48, isHomeKey: true },
      { id: 's', label: 'S', chars: ['s', 'S'], finger: 'left-ring', w: 48, isHomeKey: true },
      { id: 'd', label: 'D', chars: ['d', 'D'], finger: 'left-middle', w: 48, isHomeKey: true },
      { id: 'f', label: 'F', chars: ['f', 'F'], finger: 'left-index', w: 48, isHomeKey: true },
      { id: 'g', label: 'G', chars: ['g', 'G'], finger: 'left-index', w: 48 },
      { id: 'h', label: 'H', chars: ['h', 'H'], finger: 'right-index', w: 48 },
      { id: 'j', label: 'J', chars: ['j', 'J'], finger: 'right-index', w: 48, isHomeKey: true },
      { id: 'k', label: 'K', chars: ['k', 'K'], finger: 'right-middle', w: 48, isHomeKey: true },
      { id: 'l', label: 'L', chars: ['l', 'L'], finger: 'right-ring', w: 48, isHomeKey: true },
      { id: ';', label: ';', shiftLabel: ':', chars: [';', ':'], finger: 'right-pinky', w: 48, isHomeKey: true },
    ],
    58,
    92
  ),
  buildRow(
    [
      { id: 'shift-left', label: 'Shift', chars: [], finger: 'left-pinky', w: 66 },
      { id: 'z', label: 'Z', chars: ['z', 'Z'], finger: 'left-pinky', w: 42 },
      { id: 'x', label: 'X', chars: ['x', 'X'], finger: 'left-ring', w: 42 },
      { id: 'c', label: 'C', chars: ['c', 'C'], finger: 'left-middle', w: 42 },
      { id: 'v', label: 'V', chars: ['v', 'V'], finger: 'left-index', w: 42 },
      { id: 'b', label: 'B', chars: ['b', 'B'], finger: 'left-index', w: 42 },
      { id: 'n', label: 'N', chars: ['n', 'N'], finger: 'right-index', w: 42 },
      { id: 'm', label: 'M', chars: ['m', 'M'], finger: 'right-index', w: 42 },
      { id: ',', label: ',', chars: [','], finger: 'right-middle', w: 42 },
      { id: '.', label: '.', chars: ['.'], finger: 'right-ring', w: 42 },
      { id: '/', label: '/', chars: ['/'], finger: 'right-pinky', w: 42 },
      { id: 'shift-right', label: 'Shift', chars: [], finger: 'right-pinky', w: 66 },
    ],
    11,
    138
  ),
  buildRow(
    [
      { id: 'space', label: 'Spasi (Jempol)', chars: [' '], finger: 'thumb', w: 290 },
    ],
    175,
    184
  ),
];

export const KEY_COORD_MAP: Record<string, KeyboardKeyDef> = Object.fromEntries(
  KEYBOARD_ROWS.flat().map((k) => [k.id, k])
);

export interface KeyMatchInfo {
  keyId: string;
  finger: FingerId;
  requiresShift: boolean;
  shiftKeyId?: 'shift-left' | 'shift-right';
  displayKey: string;
}

const UPPER_OR_SHIFTED_CHARS = new Set([
  '!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '_', '+', ':',
]);

export function resolveKeyForChar(char: string): KeyMatchInfo | null {
  if (!char) return null;
  for (const row of KEYBOARD_ROWS) {
    for (const keyDef of row) {
      if (keyDef.chars.includes(char)) {
        const isUpperAlpha = char >= 'A' && char <= 'Z';
        const requiresShift = isUpperAlpha || UPPER_OR_SHIFTED_CHARS.has(char);
        const hand = FINGER_META[keyDef.finger].hand;
        const shiftKeyId = requiresShift
          ? hand === 'left'
            ? 'shift-right'
            : 'shift-left'
          : undefined;
        return {
          keyId: keyDef.id,
          finger: keyDef.finger,
          requiresShift,
          shiftKeyId,
          displayKey: char === ' ' ? 'Spasi' : char,
        };
      }
    }
  }
  return null;
}

export interface BasicTypingLesson {
  id: string;
  level: 0 | 1 | 2 | 3;
  lessonNumber: number;
  title: string;
  focusKeys: string;
  text: string;
}

export const BASIC_TYPING_LESSONS: BasicTypingLesson[] = [
  // LEVEL 0: Home Row Dasar (A S D F - J K L ;)
  {
    id: 'l0-1',
    level: 0,
    lessonNumber: 1,
    title: 'Jari Telunjuk Home Row (F & J)',
    focusKeys: 'F J',
    text: 'fff jjj fff jjj fjf jfj ffjj jjff fjfj jfjf fff jjj fjf jfj',
  },
  {
    id: 'l0-2',
    level: 0,
    lessonNumber: 2,
    title: 'Jari Tengah Home Row (D & K)',
    focusKeys: 'D K F J',
    text: 'ddd kkk ddd kkk dkd kdk fdf jkj dfjk kjfd dfkj jkdf ddd kkk',
  },
  {
    id: 'l0-3',
    level: 0,
    lessonNumber: 3,
    title: 'Manis & Kelingking (S L A ;)',
    focusKeys: 'A S D F J K L ;',
    text: 'sss lll aaa ;;; sls a;a asdf jkl; fdsa ;lkj asdf jkl; slaj',
  },
  {
    id: 'l0-4',
    level: 0,
    lessonNumber: 4,
    title: 'Uji Kata Home Row (Target 10 WPM)',
    focusKeys: 'A S D F J K L ;',
    text: 'ada asa jasa kala lada sala jala dasa fajar sasa lala; jaga jari',
  },

  // LEVEL 1: Baris Atas, Baris Bawah & Angka Dasar (15–20 WPM)
  {
    id: 'l1-1',
    level: 1,
    lessonNumber: 1,
    title: 'Baris Atas Tengah (Q W E R T Y U I O P)',
    focusKeys: 'Q W E R T Y U I O P',
    text: 'eee iii rrr uuu ttt yyy www ooo qqq ppp tulis rapi dari pagi',
  },
  {
    id: 'l1-2',
    level: 1,
    lessonNumber: 2,
    title: 'Baris Bawah (Z X C V B N M)',
    focusKeys: 'Z X C V B N M',
    text: 'zzz xxx ccc vvv bbb nnn mmm zona file baru; simpan berkas kerja',
  },
  {
    id: 'l1-3',
    level: 1,
    lessonNumber: 3,
    title: 'Baris Angka & Format Nama File (0–9)',
    focusKeys: '0 1 2 3 4 5 6 7 8 9 - _',
    text: '20261210 laporan arsip 01 02 03 halaman 14 ukuran kertas a4',
  },
  {
    id: 'l1-4',
    level: 1,
    lessonNumber: 4,
    title: 'Paragraf Pendek Navigasi & Cetak (Target 15–20 WPM)',
    focusKeys: 'Semua Baris Huruf & Angka',
    text: 'buka explorer, susun folder rapi, ekspor ke pdf lalu cek hasil cetak.',
  },

  // LEVEL 2: Simbol Password, Email Bisnis & Ekosistem Google
  {
    id: 'l2-1',
    level: 2,
    lessonNumber: 1,
    title: 'Simbol Password & Shift (@ # $ % & *)',
    focusKeys: '@ # $ % & * !',
    text: 'a2a s@s d#d f$f f%f j&j k*k aman@2026! sandi#kuat$ids lab*02',
  },
  {
    id: 'l2-2',
    level: 2,
    lessonNumber: 2,
    title: 'Korespondensi Gmail (To, Cc, Bcc, Subject)',
    focusKeys: 'To: Cc: Bcc: @ .',
    text: 'To: mentor@idslab.id; Cc: admin@idslab.id; Subject: Laporan Tugas Level 2.',
  },
  {
    id: 'l2-3',
    level: 2,
    lessonNumber: 3,
    title: 'Istilah Google Workspace (Drive, Docs, Forms)',
    focusKeys: 'Google Workspace',
    text: 'drive, docs, sheets, slides, forms, calendar, meet; akses viewer atau editor.',
  },
  {
    id: 'l2-4',
    level: 2,
    lessonNumber: 4,
    title: 'Keamanan 2FA & Kolaborasi (Target 20 WPM)',
    focusKeys: '2FA & Cloud',
    text: 'aktifkan verifikasi dua langkah agar akun belajar mandiri tetap aman.',
  },

  // LEVEL 3: Administrasi Office & Rumus Spreadsheet
  {
    id: 'l3-1',
    level: 3,
    lessonNumber: 1,
    title: 'Kop Surat Dinas & Nomor Surat Resmi',
    focusKeys: 'Nomor Surat / . -',
    text: 'Nomor: 014/IDS-LAB/XII/2026; Perihal: Undangan Presentasi Siswa.',
  },
  {
    id: 'l3-2',
    level: 3,
    lessonNumber: 2,
    title: 'Sintaks Rumus Admin Spreadsheet (=SUM, =IF)',
    focusKeys: '= ( ) : ; " > <',
    text: '=SUM(B2:B20) =AVERAGE(C2:C20) =IF(D2>=90,"Lulus","Perbaikan")',
  },
  {
    id: 'l3-3',
    level: 3,
    lessonNumber: 3,
    title: 'Fungsi Logika Bersyarat (=COUNTIF, =SUMIF)',
    focusKeys: 'COUNTIF SUMIF $',
    text: '=COUNTIF($D$2:$D$50,"Hadir") =SUMIF(B2:B50,"Lunas",C2:C50)',
  },
  {
    id: 'l3-4',
    level: 3,
    lessonNumber: 4,
    title: 'Paket Administrasi Kantor (Target 20–25 WPM)',
    focusKeys: 'Kombinasi Kantor',
    text: 'periksa tabel database, pasang kop surat e-sign, dan daftar isi laporan resmi.',
  },
];

export function isTypingScoredLevel(level: number): boolean {
  return level >= 4;
}

export interface TypingPassage {
  id: string;
  category: string;
  minLevel: number;
  text: string;
}

export const TYPING_PASSAGES: TypingPassage[] = [
  {
    id: 'p-4a',
    category: 'Kalimat Sehari-hari & Sekolah',
    minLevel: 4,
    text: 'Setiap pagi kami menyiapkan buku catatan dan membuka komputer di ruang belajar dengan tertib sebelum pelajaran dimulai.',
  },
  {
    id: 'p-4b',
    category: 'Kebiasaan Belajar Digital',
    minLevel: 4,
    text: 'Mengetik dengan sepuluh jari membantu kita menyelesaikan tugas sekolah lebih cepat, rapi, dan tidak mudah lelah.',
  },
  {
    id: 'p-5',
    category: 'Pengolahan Data & Tabel',
    minLevel: 5,
    text: 'Kita dapat mencatat daftar belanja bulanan di dalam tabel agar pengeluaran harian lebih mudah dihitung dan diperiksa.',
  },
  {
    id: 'p-6',
    category: 'Penulisan Laporan & Survei',
    minLevel: 6,
    text: 'Sebelum mengirim laporan kegiatan kepada guru atau orang tua, periksa kembali ejaan kalimat dan kerapian setiap paragraf.',
  },
  {
    id: 'p-7',
    category: 'Presentasi & Desain Visual',
    minLevel: 7,
    text: 'Slide presentasi yang baik memakai kalimat singkat, ukuran huruf yang jelas, serta perpaduan warna yang nyaman dilihat.',
  },
  {
    id: 'p-8',
    category: 'Literasi Digital & Etika',
    minLevel: 8,
    text: 'Saat mencari informasi di internet, biasakan membaca dari sumber tepercaya dan selalu menjaga kerahasiaan data pribadi.',
  },
  {
    id: 'p-9',
    category: 'Produktivitas Kerja Tim',
    minLevel: 9,
    text: 'Kolaborasi dokumen bersama teman kelompok berjalan lancar apabila pembagian tugas dan jadwal pengumpulan disepakati bersama.',
  },
  {
    id: 'p-10',
    category: 'Portofolio & Karya Akhir',
    minLevel: 10,
    text: 'Kumpulan karya selama tiga tahun belajar dapat disusun menjadi halaman portofolio yang rapi untuk dipresentasikan dengan percaya diri.',
  },
];

export function getTargetWpmForLevel(level: number): number {
  const map: Record<number, number> = {
    0: 10,
    1: 15,
    2: 20,
    3: 22,
    4: 25,
    5: 25,
    6: 28,
    7: 28,
    8: 30,
    9: 32,
    10: 35,
  };
  return map[level] ?? 25;
}

export function getTypingPredicate(score: number): TypingPredicate {
  if (score >= 90) return 'Sangat Baik';
  if (score >= 80) return 'Baik';
  return 'Perlu Latihan';
}

export function computeTypingMetrics(params: {
  correctChars: number;
  totalKeystrokes: number;
  correctKeystrokes: number;
  elapsedSeconds: number;
  targetWpm: number;
}): {
  wpm: number;
  accuracy: number;
  score: number;
  predicate: TypingPredicate;
} {
  const { correctChars, totalKeystrokes, correctKeystrokes, elapsedSeconds, targetWpm } =
    params;

  if (totalKeystrokes === 0) {
    return {
      wpm: 0,
      accuracy: 100,
      score: 0,
      predicate: 'Perlu Latihan',
    };
  }

  // Stabilize early WPM spikes in the first 3 seconds
  const effectiveMinutes = Math.max(elapsedSeconds, 3) / 60;
  const wpm = Math.max(0, Math.round(correctChars / 5 / effectiveMinutes));
  const accuracy = Math.max(
    0,
    Math.min(100, Math.round((correctKeystrokes / totalKeystrokes) * 100))
  );

  // Skor Mengetik (0–100): Akurasi 60% + Target WPM sesuai level 40%
  const wpmComponent = Math.min(100, (wpm / Math.max(1, targetWpm)) * 100);
  const score = Math.max(
    0,
    Math.min(100, Math.round(accuracy * 0.6 + wpmComponent * 0.4))
  );

  return {
    wpm,
    accuracy,
    score,
    predicate: getTypingPredicate(score),
  };
}
