import { StudentRecord } from '../types/lms';

// 2026-12-18 00:00:00 WIB (UTC+7)
export const SPOTLIGHT_ANCHOR_MS = Date.UTC(2026, 11, 17, 17, 0, 0);
export const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;

const COMMON_FIRST_PREFIXES = new Set([
  'MUHAMMAD',
  'MOCHAMAD',
  'MOCHAMMAD',
  'MOHAMAD',
  'MOHAMMAD',
  'MUH',
  'M',
  'M.',
  'AHMAD',
]);

export interface SpotlightCardTheme {
  id: string;
  label: string;
  gradientClass: string;
  shadowClass: string;
  waveStrokePrimary: string;
  waveStrokeSecondary: string;
  accentHex: string;
  tapeClass: string;
}

export const SPOTLIGHT_CARD_THEMES: SpotlightCardTheme[] = [
  {
    id: 'electric-blue',
    label: 'Electric Indigo',
    gradientClass: 'from-[#2B1FF2] via-[#1C38FF] to-[#027FFF]',
    shadowClass: 'shadow-[0_14px_34px_rgba(24,52,255,0.28)] dark:shadow-[0_18px_42px_rgba(0,0,0,0.58)]',
    waveStrokePrimary: '#93C5FD',
    waveStrokeSecondary: '#60A5FA',
    accentHex: '#FACC15',
    tapeClass: 'bg-[#A78BFA]/75',
  },
  {
    id: 'emerald-aurora',
    label: 'Emerald Aurora',
    gradientClass: 'from-[#047857] via-[#059669] to-[#0EA5E9]',
    shadowClass: 'shadow-[0_14px_34px_rgba(5,150,105,0.28)] dark:shadow-[0_18px_42px_rgba(0,0,0,0.58)]',
    waveStrokePrimary: '#A7F3D0',
    waveStrokeSecondary: '#67E8F9',
    accentHex: '#FDE047',
    tapeClass: 'bg-[#34D399]/75',
  },
  {
    id: 'crimson-samurai',
    label: 'Crimson Gold',
    gradientClass: 'from-[#991B1B] via-[#DC2626] to-[#EA580C]',
    shadowClass: 'shadow-[0_14px_34px_rgba(220,38,38,0.28)] dark:shadow-[0_18px_42px_rgba(0,0,0,0.58)]',
    waveStrokePrimary: '#FCA5A5',
    waveStrokeSecondary: '#FDBA74',
    accentHex: '#FDE047',
    tapeClass: 'bg-[#FBBF24]/75',
  },
  {
    id: 'royal-violet',
    label: 'Royal Violet',
    gradientClass: 'from-[#5B21B6] via-[#7C3AED] to-[#EC4899]',
    shadowClass: 'shadow-[0_14px_34px_rgba(124,58,237,0.28)] dark:shadow-[0_18px_42px_rgba(0,0,0,0.58)]',
    waveStrokePrimary: '#DDD6FE',
    waveStrokeSecondary: '#F9A8D4',
    accentHex: '#FACC15',
    tapeClass: 'bg-[#F472B6]/75',
  },
  {
    id: 'ocean-cyber',
    label: 'Ocean Cyber',
    gradientClass: 'from-[#0F4C81] via-[#0284C7] to-[#06B6D4]',
    shadowClass: 'shadow-[0_14px_34px_rgba(2,132,199,0.28)] dark:shadow-[0_18px_42px_rgba(0,0,0,0.58)]',
    waveStrokePrimary: '#BAE6FD',
    waveStrokeSecondary: '#A5F3FC',
    accentHex: '#FDE047',
    tapeClass: 'bg-[#38BDF8]/75',
  },
  {
    id: 'sunset-amber',
    label: 'Sunset Amber',
    gradientClass: 'from-[#B45309] via-[#EA580C] to-[#DB2777]',
    shadowClass: 'shadow-[0_14px_34px_rgba(234,88,12,0.28)] dark:shadow-[0_18px_42px_rgba(0,0,0,0.58)]',
    waveStrokePrimary: '#FDE68A',
    waveStrokeSecondary: '#FBCFE8',
    accentHex: '#FEF08A',
    tapeClass: 'bg-[#FB923C]/75',
  },
  {
    id: 'deep-teal',
    label: 'Deep Teal',
    gradientClass: 'from-[#115E59] via-[#0F766E] to-[#2563EB]',
    shadowClass: 'shadow-[0_14px_34px_rgba(15,118,110,0.28)] dark:shadow-[0_18px_42px_rgba(0,0,0,0.58)]',
    waveStrokePrimary: '#99F6E4',
    waveStrokeSecondary: '#93C5FD',
    accentHex: '#FACC15',
    tapeClass: 'bg-[#2DD4BF]/75',
  },
  {
    id: 'midnight-indigo',
    label: 'Midnight Indigo',
    gradientClass: 'from-[#1E1B4B] via-[#312E81] to-[#0284C7]',
    shadowClass: 'shadow-[0_14px_34px_rgba(49,46,129,0.32)] dark:shadow-[0_18px_42px_rgba(0,0,0,0.58)]',
    waveStrokePrimary: '#C7D2FE',
    waveStrokeSecondary: '#7DD3FC',
    accentHex: '#FACC15',
    tapeClass: 'bg-[#818CF8]/75',
  },
];

export const SPOTLIGHT_CHARACTER_QUOTES: string[] = [
  'Pelajar yang cakap, cepat mengerti, murah senyum, dan selalu tepat waktu.',
  'Tekun berlatih, teliti mengerjakan tugas, dan aktif membantu teman di lab.',
  'Disiplin waktu, antusias belajar teknologi baru, dan konsisten dalam praktik.',
  'Kreatif, ramah dalam bekerja sama, dan selalu menyelesaikan misi tepat waktu.',
  'Rasa ingin tahu tinggi, berani mencoba hal baru, dan fokus saat praktik.',
  'Sopan, sabar dalam menyimak arahan mentor, serta rapi menyusun dokumen.',
  'Cepat beradaptasi dengan materi digital dan tenang menyelesaikan tantangan logika.',
  'Semangat belajar tinggi, tidak mudah menyerah, dan telaten memperbaiki kesalahan.',
  'Komunikatif di kelas, siap berkolaborasi, dan menjaga fokus selama sesi.',
  'Teliti membaca instruksi, cekatan mengetik 10 jari, dan selalu tepat sasaran.',
  'Berpikir kritis saat menganalisis data dan senang berbagi ilmu dengan rekan.',
  'Rajin berlatih mandiri, bertanggung jawab, dan penuh energi positif di kelas.',
  'Peka terhadap detail pekerjaan, rapi menata file, dan konsisten mengejar target.',
  'Mandiri dalam menyelesaikan latihan serta aktif bertanya untuk memahami konsep.',
  'Menunjukkan progres konsisten setiap pertemuan dengan sikap rendah hati.',
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const copy = [...items];
  const rand = mulberry32(seed);
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Picks an item deterministically from a per-cycle shuffled order so every period
 * changes randomly while remaining consistent across all devices and avoiding
 * immediate back-to-back repeats across cycle boundaries.
 */
export function pickNonRepeatingCycleIndex(
  length: number,
  periodIndex: number,
  seedSalt: number
): number {
  if (length <= 1) return 0;
  const safePeriod = Math.max(0, periodIndex);
  const baseIndices = Array.from({ length }, (_, idx) => idx);

  let prevLast: number | null = null;
  const targetCycle = Math.floor(safePeriod / length);
  const offset = safePeriod % length;

  let currentOrder: number[] = [];
  for (let c = 0; c <= targetCycle; c++) {
    const order = seededShuffle(baseIndices, seedSalt + c * 104729);
    if (prevLast !== null && order[0] === prevLast) {
      [order[0], order[1]] = [order[1], order[0]];
    }
    prevLast = order[order.length - 1];
    currentOrder = order;
  }

  return currentOrder[offset] ?? 0;
}

export function getSpotlightPeriodIndex(nowMs: number = Date.now()): number {
  const diff = Math.max(0, nowMs - SPOTLIGHT_ANCHOR_MS);
  return Math.floor(diff / TWO_DAYS_MS);
}

export function getSpotlightPeriodRangeLabel(periodIndex: number): string {
  const startMs = SPOTLIGHT_ANCHOR_MS + Math.max(0, periodIndex) * TWO_DAYS_MS;
  const endMs = startMs + TWO_DAYS_MS - 1;
  const fmt = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });
  return `${fmt.format(new Date(startMs))} – ${fmt.format(new Date(endMs))}`;
}

function toTitleCase(word: string): string {
  return word
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function formatSpotlightStudentName(rawName: string): string {
  const words = rawName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'Siswa IDS';
  const firstUpper = words[0].toUpperCase();
  if (firstUpper.startsWith('ALLYSHYA')) {
    return 'Alysa';
  }
  const picked =
    words.length >= 2 && COMMON_FIRST_PREFIXES.has(firstUpper)
      ? words[1]
      : words[0];
  return toTitleCase(picked);
}

export interface SpotlightResolution {
  periodIndex: number;
  rangeLabel: string;
  name: string;
  description: string;
  photoDataUrl?: string;
  theme: SpotlightCardTheme;
}

export function resolveSpotlightForTimestamp(
  uniqueStudents: StudentRecord[],
  nowMs: number = Date.now()
): SpotlightResolution {
  const periodIndex = getSpotlightPeriodIndex(nowMs);
  const rangeLabel = getSpotlightPeriodRangeLabel(periodIndex);
  const quoteIdx = pickNonRepeatingCycleIndex(
    SPOTLIGHT_CHARACTER_QUOTES.length,
    periodIndex,
    774411
  );
  const themeIdx = pickNonRepeatingCycleIndex(
    SPOTLIGHT_CARD_THEMES.length,
    periodIndex,
    991133
  );

  const orderedStudents = [...uniqueStudents].sort((a, b) =>
    a.studentCode.localeCompare(b.studentCode)
  );

  if (orderedStudents.length === 0) {
    return {
      periodIndex,
      rangeLabel,
      name: 'Alysa',
      description: SPOTLIGHT_CHARACTER_QUOTES[quoteIdx],
      photoDataUrl: undefined,
      theme: SPOTLIGHT_CARD_THEMES[themeIdx],
    };
  }

  const stuIdx = pickNonRepeatingCycleIndex(
    orderedStudents.length,
    periodIndex,
    20261218
  );
  const picked = orderedStudents[stuIdx] ?? orderedStudents[0];

  return {
    periodIndex,
    rangeLabel,
    name: formatSpotlightStudentName(picked.name),
    description: SPOTLIGHT_CHARACTER_QUOTES[quoteIdx],
    photoDataUrl: picked.photoDataUrl,
    theme: SPOTLIGHT_CARD_THEMES[themeIdx],
  };
}
