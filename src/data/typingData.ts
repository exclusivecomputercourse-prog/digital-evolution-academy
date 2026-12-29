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
  level: number;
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

  // LEVEL 4: Data Analytics, Cleaning, Pivot & QUERY
  {
    id: 'l4-1',
    level: 4,
    lessonNumber: 1,
    title: 'Pembersihan Data (=TRIM, =PROPER, =SPLIT)',
    focusKeys: '=PROPER(TRIM()) SPLIT',
    text: '=PROPER(TRIM(A2)) =SPLIT(B2,",") bersihkan spasi ganda & pisahkan kolom data.',
  },
  {
    id: 'l4-2',
    level: 4,
    lessonNumber: 2,
    title: 'Pencarian & Query SQL (=XLOOKUP, =QUERY)',
    focusKeys: 'XLOOKUP QUERY SELECT',
    text: '=XLOOKUP(B2,Master!A:A,Master!C:C,"NA") =QUERY(Data!A:F,"SELECT B, SUM(F) GROUP BY B",1)',
  },

  // LEVEL 5: AI Collaboration & RCTF Prompting
  {
    id: 'l5-1',
    level: 5,
    lessonNumber: 1,
    title: 'Struktur Prompt RCTF (Role, Context, Task, Format)',
    focusKeys: 'Role Context Task Format',
    text: 'Role: Analis Data. Context: Rekap Q3. Task: Cari tren utama. Format: Tabel 3 kolom.',
  },
  {
    id: 'l5-2',
    level: 5,
    lessonNumber: 2,
    title: 'Audit Fakta & Anti-Halusinasi AI',
    focusKeys: 'Fact-Check & Validasi',
    text: 'Selalu cek silang angka statistik AI dengan dataset asli agar laporan bebas halusinasi.',
  },

  // LEVEL 6: Visual Communication & C-R-A-P
  {
    id: 'l6-1',
    level: 6,
    lessonNumber: 1,
    title: 'Prinsip C-R-A-P & Palet 60-30-10',
    focusKeys: 'Contrast Alignment Grid',
    text: 'Terapkan Contrast, Repetition, Alignment, Proximity serta aturan warna 60-30-10 yang rapi.',
  },
  {
    id: 'l6-2',
    level: 6,
    lessonNumber: 2,
    title: 'Hierarki Tipografi & Pitch Deck 8 Slide',
    focusKeys: 'Headline Grid Margin',
    text: 'Batasi 1 pesan inti per slide, sisakan ruang kosong, dan gunakan ukuran headline tegas.',
  },

  // LEVEL 7: Vibe Coding & PRD Bahasa Alami
  {
    id: 'l7-1',
    level: 7,
    lessonNumber: 1,
    title: 'Spesifikasi PRD Vibe Coding (Input -> Output)',
    focusKeys: 'PRD UI State Filter',
    text: 'Tulis spesifikasi jelas: tujuan web, daftar input validasi, logika hitung & tampilan HP.',
  },
  {
    id: 'l7-2',
    level: 7,
    lessonNumber: 2,
    title: 'Troubleshooting UI & Pengujian Browser',
    focusKeys: 'Console Inspect Bug',
    text: 'Uji tombol hitung, form kosong, dan tata letak responsif sebelum melaporkan hasil bug ke AI.',
  },

  // LEVEL 8: Workflow Automation & Apps Script
  {
    id: 'l8-1',
    level: 8,
    lessonNumber: 1,
    title: 'Trigger -> Process -> Action Otomatis',
    focusKeys: 'onFormSubmit {{Nama}} PDF',
    text: 'Trigger onFormSubmit membaca baris baru, mengisi template {{Nama}}, lalu mengirim PDF Gmail.',
  },
  {
    id: 'l8-2',
    level: 8,
    lessonNumber: 2,
    title: 'Fail-Safe Error Handling & Log Audit',
    focusKeys: 'try catch Logger.log',
    text: 'Catat status TERKIRIM di log sheet dan pasang jalur fail-safe agar otomasi tidak kirim ganda.',
  },

  // LEVEL 9: Database Relasional & Vibe Coding App
  {
    id: 'l9-1',
    level: 9,
    lessonNumber: 1,
    title: 'Skema Primary Key & Foreign Key',
    focusKeys: 'PK FK CRUD Validasi',
    text: 'Hubungkan tabel Master Produk (PK) ke Transaksi (FK) lengkap dengan validasi stok minimum.',
  },
  {
    id: 'l9-2',
    level: 9,
    lessonNumber: 2,
    title: 'System Integration Test (SIT) & Kasir',
    focusKeys: 'SIT Test Case Edge',
    text: 'Uji skenario normal hingga stok minus saat transaksi kasir agar integritas database terjaga.',
  },

  // LEVEL 10: Capstone 3 Pilar & Graduation Demo Day
  {
    id: 'l10-1',
    level: 10,
    lessonNumber: 1,
    title: 'Arsitektur 3 Pilar & User Acceptance Test',
    focusKeys: 'Database Automation App',
    text: 'Integrasikan Database, Otomasi Cloud, dan Aplikasi Vibe Coding lalu uji UAT langsung ke klien.',
  },
  {
    id: 'l10-2',
    level: 10,
    lessonNumber: 2,
    title: 'Skrip Presentasi Live Demo Day 5 Menit',
    focusKeys: 'Pitch Problem Demo UAT',
    text: 'Buka dengan masalah klien, demo alur sistem secara langsung, dan tutup dengan hasil UAT nyata.',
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
  // LEVEL 4 (Target >= 25 WPM): Data Analytics & Dashboard
  {
    id: 'p-4a',
    category: 'L4 · Data Cleaning & Standardisasi',
    minLevel: 4,
    text: 'Sebelum membuat laporan keuangan atau Pivot Table, bersihkan spasi liar dan huruf acak memakai rumus =PROPER(TRIM(A2)) serta pecah kolom memakai SPLIT.',
  },
  {
    id: 'p-4b',
    category: 'L4 · Pivot Table & Slicer KPI',
    minLevel: 4,
    text: 'Dashboard analitik yang baik menggabungkan Pivot Table, Calculated Field margin laba, grafik tren bulanan, serta Slicer filter interaktif dalam satu layar.',
  },
  {
    id: 'p-4c',
    category: 'L4 · Lookup & QUERY Bisnis',
    minLevel: 4,
    text: 'Gunakan fungsi XLOOKUP dan QUERY SELECT GROUP BY untuk menarik harga dari sheet Master serta menyusun peringkat omzet kategori terlaris otomatis.',
  },

  // LEVEL 5 (Target >= 25 WPM): AI Collaboration & Verification
  {
    id: 'p-5a',
    category: 'L5 · Formula Prompting RCTF',
    minLevel: 5,
    text: 'Saat berkolaborasi dengan AI, susun instruksi lengkap berbasis Role, Context, Task, dan Format agar hasil analisis terstruktur sesuai kebutuhan proyek kerja.',
  },
  {
    id: 'p-5b',
    category: 'L5 · Fact-Checking & Anti-Halusinasi',
    minLevel: 5,
    text: 'AI generatif bisa menghasilkan fakta yang terdengar meyakinkan namun keliru; selalu lakukan fact-checking ke data sumber asli dan dokumentasikan koreksinya.',
  },
  {
    id: 'p-5c',
    category: 'L5 · Etika Privasi & Keamanan AI',
    minLevel: 5,
    text: 'Jangan pernah memasukkan kata sandi, nomor identitas pribadi, atau rahasia data keuangan klien mentah ke dalam prompt AI publik sebelum disamarkan.',
  },

  // LEVEL 6 (Target >= 28 WPM): Visual Communication & Design
  {
    id: 'p-6a',
    category: 'L6 · Prinsip Desain C-R-A-P',
    minLevel: 6,
    text: 'Empat pilar tata letak visual profesional yaitu Contrast untuk fokus utama, Repetition agar seragam, Alignment pada grid, dan Proximity antar elemen terkait.',
  },
  {
    id: 'p-6b',
    category: 'L6 · Tipografi & Palet 60-30-10',
    minLevel: 6,
    text: 'Kombinasikan maksimal dua keluarga huruf yang kontras jelas antara judul dan isi, serta jaga proporsi warna 60 persen latar, 30 persen kartu, dan 10 persen aksen.',
  },
  {
    id: 'p-6c',
    category: 'L6 · Slide Eksekutif & Infografis',
    minLevel: 6,
    text: 'Dek presentasi eksekutif menyampaikan satu pesan inti per slide dengan grafik ringkas, margin lega tanpa teks bertumpuk, dan alur cerita tiga menit yang kuat.',
  },

  // LEVEL 7 (Target >= 28 WPM): Vibe Coding & System Logic
  {
    id: 'p-7a',
    category: 'L7 · Arsitektur PRD Bahasa Alami',
    minLevel: 7,
    text: 'Vibe Coding dimulai dari dokumen spesifikasi PRD yang merinci tujuan aplikasi, daftar kolom input pengguna, aturan validasi, dan hasil tampilan yang diinginkan.',
  },
  {
    id: 'p-7b',
    category: 'L7 · Kalkulator & Katalog Web Interaktif',
    minLevel: 7,
    text: 'Aplikasi kalkulator bisnis dan katalog produk web memproses input pengguna secara langsung di browser lalu memperbarui daftar serta status tampilan secara instan.',
  },
  {
    id: 'p-7c',
    category: 'L7 · Pengujian Responsif & Debug Prompt',
    minLevel: 7,
    text: 'Setelah prototipe web selesai dibangun, uji tombol di layar desktop dan ponsel lalu tulis laporan bug spesifik berisi gejala dan hasil yang diharapkan kepada AI.',
  },

  // LEVEL 8 (Target >= 30 WPM): Workflow Automation
  {
    id: 'p-8a',
    category: 'L8 · Logika Trigger dan Action',
    minLevel: 8,
    text: 'Sistem otomasi cloud bekerja dengan pola Trigger seperti onFormSubmit yang langsung menjalankan Action menyalin template Docs, ekspor PDF, dan kirim email Gmail.',
  },
  {
    id: 'p-8b',
    category: 'L8 · Template Dinamis & Berjadwal',
    minLevel: 8,
    text: 'Placeholder seperti nama peserta dan tanggal terbit pada template surat otomatis diganti secara dinamis, sedangkan laporan mingguan berjalan via pemicu jadwal.',
  },
  {
    id: 'p-8c',
    category: 'L8 · Error Handling & Log Audit',
    minLevel: 8,
    text: 'Alur otomasi siap pakai wajib memiliki blok penanganan error, pemeriksaan status agar tidak mengirim email ganda, serta lembar log audit kinerja harian.',
  },

  // LEVEL 9 (Target >= 32 WPM): Database & App Builder
  {
    id: 'p-9a',
    category: 'L9 · Skema Database Relasional',
    minLevel: 9,
    text: 'Pisahkan tabel Master Produk yang memiliki kode unik Primary Key dari tabel Transaksi berelasi Foreign Key agar data stok, harga, dan mutasi tetap konsisten.',
  },
  {
    id: 'p-9b',
    category: 'L9 · Aplikasi Kasir & Inventaris Stok',
    minLevel: 9,
    text: 'Aplikasi kasir dan mutasi stok modern menghitung diskon otomatis, mencetak struk digital rapi, memblokir transaksi stok minus, serta menyalakan alarm stok minim.',
  },
  {
    id: 'p-9c',
    category: 'L9 · System Integration Test (SIT)',
    minLevel: 9,
    text: 'Sebelum aplikasi dipakai tim, jalankan skenario System Integration Test untuk memeriksa alur penyimpanan CRUD, validasi input berbahaya, dan kelengkapan panduan pengguna.',
  },

  // LEVEL 10 (Target >= 35 WPM): Capstone & Demo Day
  {
    id: 'p-10a',
    category: 'L10 · Solusi Tiga Pilar IDS Lab',
    minLevel: 10,
    text: 'Proyek Capstone menggabungkan tiga pilar utama: database bersih beserta dashboard analitik, otomasi dokumen dan notifikasi cloud, serta antarmuka aplikasi kerja nyata.',
  },
  {
    id: 'p-10b',
    category: 'L10 · User Acceptance Test (UAT) Klien',
    minLevel: 10,
    text: 'Uji coba UAT bersama pengguna nyata bertujuan membuktikan solusi mampu memangkas waktu kerja manual sekaligus mengumpulkan umpan balik sebelum Demo Day.',
  },
  {
    id: 'p-10c',
    category: 'L10 · Graduation Demo Day Portfolio',
    minLevel: 10,
    text: 'Pada Graduation Demo Day, presentasikan akar masalah klien, jalankan simulasi sistem terintegrasi secara langsung, dan tunjukkan portofolio karya selama tiga tahun.',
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

export interface ProgressiveTypingStage {
  level: number;
  stageNumber: number;
  totalStages: number;
  stageTitle: string;
  targetWpm: number;
  completedSessionsCount: number;
}

const PROGRESSIVE_TYPING_STAGE_TITLES: Record<number, string> = {
  0: 'Dasar Home Row (F J D K S L A ;)',
  1: 'Baris Atas, Bawah & Angka Dasar',
  2: 'Simbol Password & Email Bisnis',
  3: 'Rumus & Istilah Administrasi',
  4: 'Data Cleaning & Pivot Analytics',
  5: 'AI Prompting & Verifikasi Fakta',
  6: 'Desain Visual & Presentasi Kerja',
  7: 'Logika Sistem & Aplikasi Web',
  8: 'Otomasi Alur Kerja Cloud',
  9: 'Database Relasional & Integrasi',
  10: 'Capstone & Presentasi Demo Day',
};

/**
 * Resolves progressive 0 -> 10 typing stage for Accelerate & Accelerate VIP students.
 * Starts at Level 0 (Home Row basics) and rises +1 level per completed typing session
 * or new lab attendance day (capping at Level 10) without jumping on same-day refreshes.
 */
export function resolveProgressiveTypingLevel(
  student:
    | {
        typingHistoryCount?: number;
        typingCompletedKeys?: string[];
        attendanceDates?: string[];
      }
    | null
    | undefined
): ProgressiveTypingStage {
  const historyCount = Math.max(0, Math.floor(student?.typingHistoryCount ?? 0));
  const vipDaysCount = new Set(
    (student?.typingCompletedKeys ?? []).filter((k) => k.startsWith('VIP-DAY-'))
  ).size;
  const activeAttendanceDays = new Set(student?.attendanceDates ?? []).size;
  const attendanceStepAdvance = Math.max(0, activeAttendanceDays - 1);

  const completedSessionsCount = Math.max(
    historyCount,
    vipDaysCount,
    attendanceStepAdvance
  );
  const level = Math.max(0, Math.min(10, completedSessionsCount));

  return {
    level,
    stageNumber: level + 1,
    totalStages: 11,
    stageTitle:
      PROGRESSIVE_TYPING_STAGE_TITLES[level] ?? `Level Mengetik ${level}`,
    targetWpm: getTargetWpmForLevel(level),
    completedSessionsCount,
  };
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
