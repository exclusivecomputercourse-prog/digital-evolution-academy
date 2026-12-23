import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  FileText,
  FlaskConical,
  Lightbulb,
  Table2,
} from 'lucide-react';
import { normalizeFoundationSessionCode } from './sessionGuides';

// =========================================================================
// Deterministic Formula & Concept Simulators (Zero eval, strictly bounded)
// =========================================================================

export function simulateP36SumAverage(values: readonly number[]) {
  const sum = values.reduce((acc, v) => acc + v, 0);
  const avg = values.length > 0 ? Number((sum / values.length).toFixed(2)) : 0;
  return { sum, avg, count: values.length };
}

export function simulateP39IfCheck(
  score: number,
  delimiter: ';' | ',' = ';',
  threshold: number = 75
) {
  const passed = score >= threshold;
  return {
    score,
    threshold,
    statusLabel: passed ? 'Lulus' : 'Belum',
    formulaText: `=IF(E3>=${threshold}${delimiter}"Lulus"${delimiter}"Belum")`,
    delimiterWarning:
      delimiter === ','
        ? 'Catatan: Di setelan Google Sheets Indonesia, pemisah koma (,) bisa memicu #ERROR!; gunakan titik koma (;).'
        : 'Pemisah titik koma (;) sesuai dengan setelan lokal Indonesia ✓',
  };
}

export function simulateP40SumIfCountIf(
  rows: readonly { category: string; value: number }[],
  targetCategory: string
) {
  const matched = rows.filter((r) => r.category === targetCategory);
  return {
    targetCategory,
    sumIf: matched.reduce((acc, r) => acc + r.value, 0),
    countIf: matched.length,
  };
}

export function simulateP41NestedAndOr(score: number, attendancePct: number) {
  const passAnd = score >= 75 && attendancePct >= 80;
  const passOr = score >= 75 || attendancePct >= 80;
  const predicate =
    score >= 90 && attendancePct >= 80
      ? 'Predikat A (Sangat Baik)'
      : passAnd
        ? 'Predikat B (Lulus)'
        : 'Mengulang / Lengkapi Syarat';
  return { score, attendancePct, passAnd, passOr, predicate };
}

export function simulateP42SumIfsCountIfs(
  rows: readonly { branch: string; month: string; amount: number }[],
  branch: string,
  month: string
) {
  const matched = rows.filter((r) => r.branch === branch && r.month === month);
  return {
    branch,
    month,
    sumIfs: matched.reduce((acc, r) => acc + r.amount, 0),
    countIfs: matched.length,
  };
}

export function simulateP43Vlookup(
  master: readonly { code: string; name: string; price: number }[],
  searchCode: string,
  exactMatch: boolean = true
) {
  const found = exactMatch
    ? master.find((m) => m.code === searchCode)
    : master.find((m) => m.code.startsWith(searchCode.slice(0, 1)));
  return {
    searchCode,
    found: Boolean(found),
    item: found ?? null,
    hint: found
      ? `Kode ${searchCode} ditemukan di Kolom 1 → Kolom Hasil: ${found.name} (Rp${found.price.toLocaleString('id-ID')}).`
      : 'Cek kode yang dicari terlebih dahulu sebelum menyalahkan rumus (kode tidak ada di Kolom 1 tabel master).',
  };
}

export function simulateP44XlookupIferror(
  master: readonly { code: string; label: string }[],
  searchCode: string,
  useIfError: boolean,
  rangeMismatch: boolean = false
) {
  const lookupRange = rangeMismatch ? 'A2:A4' : 'A2:A4';
  const returnRange = rangeMismatch ? 'B2:B3' : 'B2:B4';
  const baseFormula = `=XLOOKUP("${searchCode}"; ${lookupRange}; ${returnRange})`;
  const fallbackText = rangeMismatch
    ? 'Ukuran rentang tidak cocok'
    : 'Kode tidak ditemukan';
  const formulaText = useIfError
    ? `=IFERROR(${baseFormula.slice(1)}; "${fallbackText}")`
    : baseFormula;

  if (rangeMismatch) {
    return {
      ok: false,
      rawError: '#VALUE!',
      errorReason:
        'Penyebab sebelum IFERROR: Panjang rentang kunci (A2:A4 = 3 baris) berbeda dengan rentang hasil (B2:B3 = 2 baris), sehingga XLOOKUP gagal dengan #VALUE!.',
      display: useIfError ? fallbackText : '#VALUE!',
      isError: !useIfError,
      formulaText,
      matchedRowCode: null as string | null,
    };
  }

  const found = master.find((m) => m.code === searchCode);
  if (found) {
    return {
      ok: true,
      rawError: null as string | null,
      errorReason: null as string | null,
      display: found.label,
      isError: false,
      formulaText,
      matchedRowCode: found.code,
    };
  }
  return {
    ok: false,
    rawError: '#N/A',
    errorReason: `Penyebab sebelum IFERROR: Kode "${searchCode}" tidak ada di rentang kunci (A2:A4), sehingga XLOOKUP memunculkan #N/A.`,
    display: useIfError ? fallbackText : '#N/A',
    isError: !useIfError,
    formulaText,
    matchedRowCode: null as string | null,
  };
}

export function simulateP45CashLedger(
  opening: number,
  cashIn: number,
  cashOut: number
) {
  const safeIn = Math.max(0, cashIn);
  const safeOut = Math.max(0, cashOut);
  const runningBalance = opening + safeIn - safeOut;
  return {
    opening,
    cashIn: safeIn,
    cashOut: safeOut,
    runningBalance,
    formulaExpression: `${opening} + ${safeIn} - ${safeOut} = ${runningBalance}`,
  };
}

export function simulateP46StockLedger(
  initialStock: number,
  stockIn: number,
  stockOut: number,
  minThreshold: number = 5
) {
  const availableBeforeOut = initialStock + Math.max(0, stockIn);
  const safeRequestedOut = Math.max(0, stockOut);
  if (safeRequestedOut > availableBeforeOut) {
    return {
      availableBeforeOut,
      requestedOut: safeRequestedOut,
      remaining: availableBeforeOut,
      overdraftBlocked: true,
      alarmStatus: 'PERINGATAN OVERDRAFT — Transaksi Ditolak',
      warningMessage: `Jumlah keluar (${safeRequestedOut}) melebihi stok tersedia (${availableBeforeOut}). Stok tidak boleh minus!`,
    };
  }
  const remaining = availableBeforeOut - safeRequestedOut;
  return {
    availableBeforeOut,
    requestedOut: safeRequestedOut,
    remaining,
    overdraftBlocked: false,
    alarmStatus: remaining <= minThreshold ? 'Restock Segera (=IF Alarm)' : 'Stok Aman',
    warningMessage: null,
  };
}

const DEFAULT_P36_NUMS = [10, 20, 30] as const;
const DEFAULT_P40_ROWS = [
  { id: 1, label: 'Andi (Kelas A)', category: 'Kelas A', value: 10 },
  { id: 2, label: 'Budi (Kelas B)', category: 'Kelas B', value: 50 },
  { id: 3, label: 'Citra (Kelas A)', category: 'Kelas A', value: 20 },
] as const;
const DEFAULT_P42_ROWS = [
  { id: 1, branch: 'Cabang 1', month: 'Jan', amount: 100 },
  { id: 2, branch: 'Cabang 1', month: 'Feb', amount: 150 },
  { id: 3, branch: 'Cabang 2', month: 'Jan', amount: 200 },
  { id: 4, branch: 'Cabang 1', month: 'Jan', amount: 50 },
] as const;
const DEFAULT_P43_MASTER = [
  { code: 'K01', name: 'Buku Tulis', price: 5000 },
  { code: 'K02', name: 'Pulpen Hitam', price: 3000 },
  { code: 'K03', name: 'Penggaris 30cm', price: 4500 },
] as const;
const DEFAULT_P37_ITEMS = [
  { name: 'Andi', kelas: 'A', skor: 82 },
  { name: 'Budi', kelas: 'B', skor: 95 },
  { name: 'Citra', kelas: 'A', skor: 76 },
  { name: 'Dina', kelas: 'B', skor: 88 },
] as const;

interface Level3LightVirtualLabProps {
  sessionCode?: string;
}

export const Level3LightVirtualLab: React.FC<Level3LightVirtualLabProps> = ({
  sessionCode,
}) => {
  const norm = normalizeFoundationSessionCode(sessionCode);

  // Local deterministic state per L3 topic
  const [p33ShowKop, setP33ShowKop] = useState(true);
  const [p33ShowSign, setP33ShowSign] = useState(true);
  const [p34Heading2Applied, setP34Heading2Applied] = useState(true);
  const [p35BorderMode, setP35BorderMode] = useState<'table' | 'spaces'>('table');
  const [p36Nums, setP36Nums] = useState<number[]>([...DEFAULT_P36_NUMS]);
  const [p37FilterClass, setP37FilterClass] = useState<'ALL' | 'A' | 'B'>('ALL');
  const [p37SortDesc, setP37SortDesc] = useState(true);
  const [p38Mode, setP38Mode] = useState<'dropdown' | 'typo'>('dropdown');
  const [p39Score, setP39Score] = useState<number>(74);
  const [p39Delim, setP39Delim] = useState<';' | ','>(';');
  const [p40Cat, setP40Cat] = useState<'Kelas A' | 'Kelas B'>('Kelas A');
  const [p41Score, setP41Score] = useState<number>(80);
  const [p41Attend, setP41Attend] = useState<number>(85);
  const [p42Branch, setP42Branch] = useState<'Cabang 1' | 'Cabang 2'>('Cabang 1');
  const [p42Month, setP42Month] = useState<'Jan' | 'Feb'>('Jan');
  const [p43Code, setP43Code] = useState<string>('K01');
  const [p44Code, setP44Code] = useState<string>('K02');
  const [p44UseIfError, setP44UseIfError] = useState<boolean>(false);
  const [p44RangeMismatch, setP44RangeMismatch] = useState<boolean>(false);
  const [p45In, setP45In] = useState<number>(40);
  const [p45Out, setP45Out] = useState<number>(25);
  const [p46Out, setP46Out] = useState<number>(3);

  if (!norm || (!norm.startsWith('L3-P') && norm !== 'L3-PROJECT')) {
    return null;
  }

  const isDocsSession =
    norm === 'L3-P33' || norm === 'L3-P34' || norm === 'L3-P35';

  const renderSimBody = () => {
    if (norm === 'L3-P33') {
      return (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setP33ShowKop((v) => !v)}
              className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                p33ShowKop
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/15'
              }`}
            >
              {p33ShowKop ? 'Kop Surat: Terpasang ✓' : 'Pasang Kop Surat'}
            </button>
            <button
              type="button"
              onClick={() => setP33ShowSign((v) => !v)}
              className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                p33ShowSign
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/15'
              }`}
            >
              {p33ShowSign ? 'Tanda Tangan E-Sign: Terpasang ✓' : 'Pasang E-Sign'}
            </button>
          </div>
          <div className="rounded-xl border border-slate-300 dark:border-white/15 bg-white text-slate-900 p-4 space-y-2">
            {p33ShowKop ? (
              <div className="text-center border-b-2 border-slate-800 pb-1.5 text-[11px] font-bold">
                KOP INSTANSI LATIHAN FIKTIF · PANITIA KEGIATAN SISWA
              </div>
            ) : (
              <div className="text-[11px] text-red-600 font-semibold">
                [Kop Surat belum terpasang — surat terlihat belum resmi]
              </div>
            )}
            <p className="text-[11px] font-mono">
              Nomor: 012/LAT-L3/XII/2026 · Perihal: Undangan Kegiatan Contoh
            </p>
            <p className="text-[11px]">
              Yth. Orang Tua/Wali Siswa Contoh — Dengan hormat, bersama ini kami sampaikan jadwal latihan dokumen resmi...
            </p>
            <div className="flex justify-end pt-1 text-[11px]">
              <div className="text-center">
                <p>Hormat kami,</p>
                <p className={p33ShowSign ? 'font-bold text-emerald-700' : 'text-red-600'}>
                  {p33ShowSign ? '[Gambar E-Sign Terpasang ✓]' : '[Belum Ada E-Sign]'}
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (norm === 'L3-P34') {
      return (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setP34Heading2Applied((v) => !v)}
              className="h-8 px-3 rounded-lg bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] font-semibold cursor-pointer"
            >
              Ubah Bab 2: {p34Heading2Applied ? 'Heading 1 (Terbaca TOC) ✓' : 'Normal Text (Hilang dari TOC)'}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 space-y-1">
              <p className="font-bold text-[#1E293B] dark:text-white">
                Pratinjau Daftar Isi Otomatis (TOC)
              </p>
              <p className="font-mono text-emerald-700 dark:text-emerald-400">
                1. BAB I PENDAHULUAN .......... hal. 1
              </p>
              {p34Heading2Applied ? (
                <p className="font-mono text-emerald-700 dark:text-emerald-400">
                  2. BAB II PELAKSANAAN ........... hal. 2
                </p>
              ) : (
                <p className="text-[#C81E1E] dark:text-[#FCA5A5]">
                  (BAB II hilang karena belum diberi gaya Heading 1!)
                </p>
              )}
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 text-slate-600 dark:text-neutral-300">
              <strong>Aturan Inti:</strong> Jangan mengetik angka titik-titik Daftar Isi secara manual. Tandai setiap judul bab memakai <strong>Heading 1 / Heading 2</strong> agar halaman selalu sinkron setelah Section/Page Break!
            </div>
          </div>
        </div>
      );
    }

    if (norm === 'L3-P35') {
      return (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setP35BorderMode('table')}
              className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                p35BorderMode === 'table'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/15'
              }`}
            >
              Pakai Tabel Ber-Border (Disarankan)
            </button>
            <button
              type="button"
              onClick={() => setP35BorderMode('spaces')}
              className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                p35BorderMode === 'spaces'
                  ? 'bg-[#C81E1E] text-white border-[#C81E1E]'
                  : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/15'
              }`}
            >
              Bandingkan: Pakai Spasi Manual
            </button>
          </div>
          {p35BorderMode === 'table' ? (
            <div className="rounded-xl border border-emerald-300/80 bg-white text-slate-900 p-3 text-[11px]">
              <table className="w-full border-collapse border border-slate-700">
                <tbody>
                  <tr>
                    <td className="border border-slate-700 px-2 py-1 font-bold w-1/3">Nama Lengkap</td>
                    <td className="border border-slate-700 px-2 py-1">Siswa Contoh L3</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-700 px-2 py-1 font-bold">Paraf Peserta</td>
                    <td className="border border-slate-700 px-2 py-1 h-7" />
                  </tr>
                </tbody>
              </table>
              <p className="mt-1.5 text-emerald-700 font-semibold">
                Kolom lurus sempurna saat dicetak di kertas A4 ✓
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-red-300 bg-white text-slate-900 p-3 text-[11px] font-mono">
              <p>Nama   : Siswa Contoh</p>
              <p>Paraf     : _____________  (garis meleset beda ukuran huruf)</p>
              <p className="mt-1.5 text-[#C81E1E] font-sans font-semibold">
                Spasi manual mudah berantakan jika dibuka di printer/komputer lain!
              </p>
            </div>
          )}
        </div>
      );
    }

    if (norm === 'L3-P36') {
      const calc = simulateP36SumAverage(p36Nums);
      return (
        <div className="space-y-3 text-xs">
          <p className="text-[11px] text-slate-600 dark:text-neutral-300">
            Coba ubah nilai contoh pada 3 baris di bawah (default: <strong>10, 20, 30 → Total 60, Rata-rata 20</strong>) untuk melihat cara kerja <code>=SUM</code> dan <code>=AVERAGE</code>:
          </p>
          <div className="flex flex-wrap gap-2 items-center">
            {p36Nums.map((val, idx) => (
              <label key={idx} className="inline-flex items-center gap-1.5 text-[11px] font-mono">
                <span>Sel A{idx + 2}:</span>
                <input
                  type="number"
                  min={0}
                  max={1000}
                  value={val}
                  onChange={(e) => {
                    const n = Math.max(0, Math.min(1000, Number(e.target.value) || 0));
                    setP36Nums((prev) => prev.map((x, i) => (i === idx ? n : x)));
                  }}
                  className="w-16 h-8 px-2 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-[#1E293B] dark:text-white"
                />
              </label>
            ))}
            <button
              type="button"
              onClick={() => setP36Nums([...DEFAULT_P36_NUMS])}
              className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-[11px] cursor-pointer"
            >
              Reset 10, 20, 30
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono text-xs">
            <div className="rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-300/70 p-3">
              <code>=SUM(A2:A4)</code> → <strong>{calc.sum}</strong>
            </div>
            <div className="rounded-xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-300/70 p-3">
              <code>=AVERAGE(A2:A4)</code> → <strong>{calc.avg}</strong>
            </div>
          </div>
        </div>
      );
    }

    if (norm === 'L3-P37') {
      const visibleRows = [...DEFAULT_P37_ITEMS]
        .filter((r) => p37FilterClass === 'ALL' || r.kelas === p37FilterClass)
        .sort((a, b) => (p37SortDesc ? b.skor - a.skor : a.skor - b.skor));
      const scores = visibleRows.map((r) => r.skor);
      return (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'A', 'B'] as const).map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setP37FilterClass(cls)}
                className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                  p37FilterClass === cls
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                    : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/15'
                }`}
              >
                {cls === 'ALL' ? 'Semua Kelas' : `Filter Kelas ${cls}`}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setP37SortDesc((v) => !v)}
              className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] font-semibold cursor-pointer"
            >
              Urut Skor: {p37SortDesc ? 'Tertinggi → Terendah' : 'Terendah → Tertinggi'}
            </button>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-white/10 overflow-x-auto bg-white dark:bg-[#1E1F20] p-2.5 space-y-2">
            <div className="grid grid-cols-3 gap-2 font-mono text-[11px] font-bold border-b border-slate-200 dark:border-white/10 pb-1">
              <span>Nama</span><span>Kelas</span><span>Skor</span>
            </div>
            {visibleRows.map((r) => (
              <div key={r.name} className="grid grid-cols-3 gap-2 font-mono text-[11px]">
                <span>{r.name}</span><span>{r.kelas}</span><span>{r.skor}</span>
              </div>
            ))}
            <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 pt-1 border-t border-slate-200 dark:border-white/10">
              COUNT: {scores.length} · MAX: {Math.max(...scores)} · MIN: {Math.min(...scores)}
            </p>
          </div>
        </div>
      );
    }

    if (norm === 'L3-P38') {
      return (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setP38Mode('dropdown')}
              className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                p38Mode === 'dropdown'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/15'
              }`}
            >
              Data Validation: Dropdown Seragam ✓
            </button>
            <button
              type="button"
              onClick={() => setP38Mode('typo')}
              className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                p38Mode === 'typo'
                  ? 'bg-[#C81E1E] text-white border-[#C81E1E]'
                  : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/15'
              }`}
            >
              Simulasi Tanpa Validasi (Salah Ketik)
            </button>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 text-[11px]">
            {p38Mode === 'dropdown' ? (
              <p className="text-emerald-700 dark:text-emerald-300">
                Isi kolom hanya bisa memilih <code>&quot;Lunas&quot;</code> atau <code>&quot;Belum&quot;</code> → <code>=COUNTIF(Status, &quot;Lunas&quot;)</code> menghitung akurat 100%!
              </p>
            ) : (
              <p className="text-[#C81E1E] dark:text-[#FCA5A5]">
                Siswa mengetik bebas: <code>&quot;lunas &quot;</code>, <code>&quot;LUNAAS&quot;</code>, <code>&quot;Sudah&quot;</code> → <code>=COUNTIF</code> tidak menghitung baris salah ketik!
              </p>
            )}
          </div>
        </div>
      );
    }

    if (norm === 'L3-P39') {
      const res = simulateP39IfCheck(p39Score, p39Delim, 75);
      return (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">Uji Nilai Batas (KKM 75):</span>
            {[74, 75, 76].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setP39Score(n)}
                className={`h-8 px-3 rounded-lg border font-mono font-bold cursor-pointer ${
                  p39Score === n
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                    : 'bg-white dark:bg-[#1E1F20] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                }`}
              >
                Nilai {n}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setP39Delim((d) => (d === ';' ? ',' : ';'))}
              className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] font-mono font-semibold cursor-pointer"
            >
              Pemisah: {p39Delim === ';' ? 'Titik Koma (;)' : 'Koma (,)'}
            </button>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 space-y-1.5 font-mono text-[11px]">
            <p>Rumus: <strong>{res.formulaText}</strong></p>
            <p className={res.statusLabel === 'Lulus' ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-[#C81E1E] dark:text-[#FCA5A5] font-bold'}>
              Hasil untuk Nilai {res.score}: &quot;{res.statusLabel}&quot;
            </p>
            <p className="font-sans text-slate-600 dark:text-neutral-300">{res.delimiterWarning}</p>
          </div>
        </div>
      );
    }

    if (norm === 'L3-P40') {
      const res = simulateP40SumIfCountIf(DEFAULT_P40_ROWS, p40Cat);
      return (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {(['Kelas A', 'Kelas B'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setP40Cat(cat)}
                className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                  p40Cat === cat
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                    : 'bg-white dark:bg-[#1E1F20] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
                }`}
              >
                Hitung Kategori: {cat}
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 space-y-1.5 text-[11px] font-mono">
            <p className="font-sans text-slate-600 dark:text-neutral-300">
              Data Contoh: Andi (Kelas A = 10), Budi (Kelas B = 50), Citra (Kelas A = 20)
            </p>
            <p className="text-emerald-700 dark:text-emerald-400">
              <code>=SUMIF(Kategori; &quot;{p40Cat}&quot;; Nilai)</code> → <strong>{res.sumIf}</strong>
            </p>
            <p className="text-sky-700 dark:text-sky-400">
              <code>=COUNTIF(Kategori; &quot;{p40Cat}&quot;)</code> → <strong>{res.countIf} baris</strong>
            </p>
          </div>
        </div>
      );
    }

    if (norm === 'L3-P41') {
      const res = simulateP41NestedAndOr(p41Score, p41Attend);
      return (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            {[68, 80, 92].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setP41Score(s)}
                className={`h-8 px-3 rounded-lg border font-mono cursor-pointer ${
                  p41Score === s
                    ? 'bg-[#C81E1E] text-white border-transparent'
                    : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/15'
                }`}
              >
                Nilai {s}
              </button>
            ))}
            {[60, 85].map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setP41Attend(a)}
                className={`h-8 px-3 rounded-lg border font-mono cursor-pointer ${
                  p41Attend === a
                    ? 'bg-sky-700 text-white border-transparent'
                    : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/15'
                }`}
              >
                Hadir {a}%
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 text-[11px] font-mono space-y-1">
            <p>=AND(Nilai≥75; Hadir≥80%) → <strong>{res.passAnd ? 'TRUE' : 'FALSE'}</strong></p>
            <p>=OR(Nilai≥75; Hadir≥80%) → <strong>{res.passOr ? 'TRUE' : 'FALSE'}</strong></p>
            <p className="text-emerald-700 dark:text-emerald-400">Nested IF → <strong>{res.predicate}</strong></p>
          </div>
        </div>
      );
    }

    if (norm === 'L3-P42') {
      const res = simulateP42SumIfsCountIfs(DEFAULT_P42_ROWS, p42Branch, p42Month);
      return (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            {(['Cabang 1', 'Cabang 2'] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setP42Branch(b)}
                className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                  p42Branch === b ? 'bg-[#C81E1E] text-white border-transparent' : 'bg-white dark:bg-[#1E1F20] border-slate-200'
                }`}
              >
                {b}
              </button>
            ))}
            {(['Jan', 'Feb'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setP42Month(m)}
                className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                  p42Month === m ? 'bg-sky-700 text-white border-transparent' : 'bg-white dark:bg-[#1E1F20] border-slate-200'
                }`}
              >
                Bulan {m}
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 text-[11px] font-mono space-y-1">
            <p>=SUMIFS(<strong>Nominal</strong>; Cabang; &quot;{p42Branch}&quot;; Bulan; &quot;{p42Month}&quot;) → <strong>{res.sumIfs}</strong></p>
            <p>=COUNTIFS(Cabang; &quot;{p42Branch}&quot;; Bulan; &quot;{p42Month}&quot;) → <strong>{res.countIfs} transaksi</strong></p>
          </div>
        </div>
      );
    }

    if (norm === 'L3-P43') {
      const res = simulateP43Vlookup(DEFAULT_P43_MASTER, p43Code, true);
      return (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            {['K01', 'K02', 'K03', 'K99'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setP43Code(k)}
                className={`h-8 px-3 rounded-lg border font-mono font-bold cursor-pointer ${
                  p43Code === k
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                    : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/15'
                }`}
              >
                Cari: {k}
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 space-y-1.5 text-[11px]">
            <div className="flex flex-wrap items-center gap-1.5 font-mono">
              <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-900 font-bold">Syarat: {p43Code}</span>
              <ArrowRight className="w-3 h-3" />
              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">Kolom 1 ($A$2:$C$4)</span>
              <ArrowRight className="w-3 h-3" />
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold">
                Kolom Hasil: {res.item ? res.item.name : 'Tidak ada'}
              </span>
            </div>
            <p className={res.found ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-[#C81E1E] dark:text-[#FCA5A5] font-semibold'}>
              {res.hint}
            </p>
          </div>
        </div>
      );
    }

    if (norm === 'L3-P44') {
      const master = DEFAULT_P43_MASTER.map((m) => ({
        code: m.code,
        label: m.name,
        price: m.price,
      }));
      const res = simulateP44XlookupIferror(
        master,
        p44Code,
        p44UseIfError,
        p44RangeMismatch
      );
      return (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            {(['K01', 'K02', 'K03', 'K99'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setP44Code(k)}
                className={`h-8 px-3 rounded-lg border font-mono font-bold cursor-pointer ${
                  p44Code === k
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                    : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/15'
                }`}
              >
                {k === 'K99' ? 'Cari K99 (Hilang)' : `Cari ${k}`}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setP44RangeMismatch((v) => !v)}
              className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                p44RangeMismatch
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-sky-700 text-white border-sky-700'
              }`}
            >
              {p44RangeMismatch
                ? 'Rentang: Beda Panjang (A2:A4 vs B2:B3)'
                : 'Rentang: Sama Panjang (A2:A4 & B2:B4)'}
            </button>
            <button
              type="button"
              onClick={() => setP44UseIfError((v) => !v)}
              className={`h-8 px-3 rounded-lg border font-semibold cursor-pointer ${
                p44UseIfError
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/15'
              }`}
            >
              {p44UseIfError ? 'Bungkus =IFERROR Aktif ✓' : 'Tanpa =IFERROR'}
            </button>
          </div>

          {/* Tabel Kolom Berwarna: Rentang Kunci vs Rentang Hasil */}
          <div className="rounded-xl border border-slate-200 dark:border-white/10 overflow-x-auto bg-white dark:bg-[#1E1F20] p-2.5">
            <table className="w-full text-[11px] font-mono border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10">
                  <th className="py-1 px-2 text-left bg-sky-100/80 dark:bg-sky-950/50 text-sky-900 dark:text-sky-200">
                    A · Rentang Kunci (A2:A4)
                  </th>
                  <th className="py-1 px-2 text-left bg-emerald-100/80 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200">
                    B · Rentang Hasil ({p44RangeMismatch ? 'B2:B3 !' : 'B2:B4'})
                  </th>
                  <th className="py-1 px-2 text-left bg-amber-100/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200">
                    C · Harga (C2:C4)
                  </th>
                </tr>
              </thead>
              <tbody>
                {master.map((row, idx) => {
                  const isMatched = res.matchedRowCode === row.code;
                  const outOfMismatchReturn = p44RangeMismatch && idx === 2;
                  return (
                    <tr
                      key={row.code}
                      className={`border-t border-slate-100 dark:border-white/5 ${
                        isMatched ? 'bg-emerald-50/70 dark:bg-emerald-950/30 font-bold' : ''
                      }`}
                    >
                      <td className="py-1 px-2 bg-sky-50/60 dark:bg-sky-950/25">{row.code}</td>
                      <td
                        className={`py-1 px-2 ${
                          outOfMismatchReturn
                            ? 'bg-red-100/70 dark:bg-red-950/40 text-[#B91C1C] dark:text-[#FCA5A5] line-through'
                            : 'bg-emerald-50/60 dark:bg-emerald-950/25'
                        }`}
                      >
                        {row.label}
                      </td>
                      <td className="py-1 px-2 bg-amber-50/40 dark:bg-amber-950/15">
                        Rp{row.price.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 space-y-1.5 text-[11px]">
            <p className="font-mono">
              Rumus: <strong>{res.formulaText}</strong>
            </p>
            {res.rawError && (
              <p className="text-[#B91C1C] dark:text-[#FCA5A5] font-medium">
                {res.errorReason}
              </p>
            )}
            <p className="font-mono">
              Output Sel Ditampilkan:{' '}
              <strong
                className={
                  res.isError
                    ? 'text-[#C81E1E]'
                    : 'text-emerald-700 dark:text-emerald-400'
                }
              >
                {res.display}
              </strong>
            </p>
          </div>
        </div>
      );
    }

    if (norm === 'L3-P45') {
      const res = simulateP45CashLedger(100, p45In, p45Out);
      return (
        <div className="space-y-3 text-xs">
          <p className="text-[11px] text-slate-600 dark:text-neutral-300">
            Uji perubahan 1 transaksi pada contoh Buku Kas: Saldo Awal <strong>100</strong> + Masuk <strong>{p45In}</strong> - Keluar <strong>{p45Out}</strong>.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => { setP45In(40); setP45Out(25); }}
              className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] font-mono cursor-pointer"
            >
              Contoh Awal (100+40-25=115)
            </button>
            <button
              type="button"
              onClick={() => setP45In((v) => v + 10)}
              className="h-8 px-3 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 font-mono cursor-pointer"
            >
              +10 Kas Masuk
            </button>
            <button
              type="button"
              onClick={() => setP45Out((v) => v + 15)}
              className="h-8 px-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 font-mono cursor-pointer"
            >
              +15 Kas Keluar
            </button>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] p-3 font-mono text-xs text-emerald-700 dark:text-emerald-400">
            Saldo Berjalan: <strong>{res.formulaExpression}</strong>
          </div>
        </div>
      );
    }

    if (norm === 'L3-P46') {
      const res = simulateP46StockLedger(8, 2, p46Out, 5);
      return (
        <div className="space-y-3 text-xs">
          <p className="text-[11px] text-slate-600 dark:text-neutral-300">
            Contoh Stok Awal <strong>8</strong> + Masuk <strong>2</strong> (= tersedia 10). Coba uji keluar <strong>3</strong> (sisa 7) atau keluar <strong>12</strong> untuk melihat penolakan stok tidak cukup!
          </p>
          <div className="flex flex-wrap gap-2">
            {[3, 6, 12].map((qty) => (
              <button
                key={qty}
                type="button"
                onClick={() => setP46Out(qty)}
                className={`h-8 px-3 rounded-lg border font-mono font-bold cursor-pointer ${
                  p46Out === qty
                    ? qty > 10
                      ? 'bg-[#C81E1E] text-white border-transparent'
                      : 'bg-emerald-600 text-white border-transparent'
                    : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/15'
                }`}
              >
                Uji Keluar: {qty}
              </button>
            ))}
          </div>
          <div
            className={`rounded-xl border p-3 text-[11px] space-y-1 ${
              res.overdraftBlocked
                ? 'bg-red-50 dark:bg-red-950/35 border-red-300 text-[#B91C1C] dark:text-[#FCA5A5]'
                : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-emerald-700 dark:text-emerald-400'
            }`}
          >
            <p className="font-mono font-bold">
              Stok Tersisa: {res.remaining} · Status: {res.alarmStatus}
            </p>
            {res.warningMessage && (
              <p className="flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{res.warningMessage}</span>
              </p>
            )}
          </div>
        </div>
      );
    }

    return (
      <p className="text-xs text-slate-600 dark:text-neutral-300">
        Gunakan kedua tugas nyata di atas pada akun Google Sheets dan Google Docs milikmu sendiri, lalu periksa hasil akhirnya sebelum menekan Kirim.
      </p>
    );
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.1] bg-slate-50/85 dark:bg-[#131314] p-4 space-y-3">
      {/* Alur 4 Langkah Level 3 */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70 dark:border-white/[0.07]">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E293B] dark:text-white">
          <FlaskConical className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
          <span>Virtual Lab Ringan {norm}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1 text-[10px] font-semibold">
          <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-[#E5B94C]/15 text-amber-900 dark:text-[#E5B94C] inline-flex items-center gap-1">
            <Eye className="w-3 h-3" /> 1. Lihat hasil
          </span>
          <ArrowRight className="w-3 h-3 text-slate-400" />
          <span className="px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 inline-flex items-center gap-1">
            {isDocsSession ? <FileText className="w-3 h-3" /> : <Table2 className="w-3 h-3" />}
            2. Kerja di {isDocsSession ? 'Docs' : 'Sheets'}
          </span>
          <ArrowRight className="w-3 h-3 text-slate-400" />
          <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> 3. Periksa → 4. Kirim
          </span>
        </div>
      </div>

      {renderSimBody()}

      {/* F1 Self-Check Prompt (Tanpa Input Wajib Tambahan) */}
      <div className="rounded-xl border border-amber-200/80 dark:border-[#E5B94C]/30 bg-amber-50/70 dark:bg-amber-950/20 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
        <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5" />
        <span>
          <strong>Periksa Diri Sebelum Kirim (Opsional):</strong> Apakah hasilnya masuk akal di file Google {isDocsSession ? 'Docs' : 'Sheets'}-mu sendiri, bebas dari <code>#ERROR!</code> / <code>#N/A</code>, dan memakai data latihan fiktif?
        </span>
      </div>
    </div>
  );
};
