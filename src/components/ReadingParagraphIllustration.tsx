import React from 'react';
import { ReadingVisualKind } from '../types/lms';

interface ReadingParagraphIllustrationProps {
  kind?: ReadingVisualKind;
}

export const ReadingParagraphIllustration: React.FC<
  ReadingParagraphIllustrationProps
> = ({ kind }) => {
  if (!kind) return null;

  return (
    <div className="w-full sm:w-56 shrink-0 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#1E1F20]/90 p-2.5 overflow-hidden">
      <svg
        viewBox="0 0 260 132"
        className="w-full h-auto"
        aria-hidden="true"
      >
        {kind === 'ecosystem' && (
          <g>
            <text x="12" y="18" fontSize="9.5" fontWeight="700" className="fill-[#0F2942] dark:fill-[#E5B94C]">
              RITME 60 MENIT IDS LAB
            </text>
            <rect x="12" y="30" width="72" height="58" rx="9" className="fill-sky-50 dark:fill-sky-950/40 stroke-sky-300 dark:stroke-sky-500/40" strokeWidth="1.3" />
            <text x="48" y="52" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-[#0F172A] dark:fill-white">00–10’</text>
            <text x="48" y="68" textAnchor="middle" fontSize="8.5" className="fill-slate-600 dark:fill-neutral-300">Ketik 10 Jari</text>

            <path d="M 88 59 L 96 59" className="stroke-amber-500" strokeWidth="2" strokeLinecap="round" />
            <rect x="98" y="30" width="76" height="58" rx="9" className="fill-amber-50 dark:fill-amber-950/35 stroke-amber-300 dark:stroke-amber-500/40" strokeWidth="1.3" />
            <text x="136" y="52" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-[#0F172A] dark:fill-white">10–55’</text>
            <text x="136" y="68" textAnchor="middle" fontSize="8.5" className="fill-slate-600 dark:fill-neutral-300">Misi Praktik</text>

            <path d="M 178 59 L 186 59" className="stroke-emerald-500" strokeWidth="2" strokeLinecap="round" />
            <rect x="188" y="30" width="60" height="58" rx="9" className="fill-emerald-50 dark:fill-emerald-950/35 stroke-emerald-300 dark:stroke-emerald-500/40" strokeWidth="1.3" />
            <text x="218" y="52" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-[#0F172A] dark:fill-white">55–60’</text>
            <text x="218" y="68" textAnchor="middle" fontSize="8.5" className="fill-slate-600 dark:fill-neutral-300">Kirim</text>

            <rect x="12" y="98" width="236" height="24" rx="7" className="fill-slate-100 dark:fill-[#131314]" />
            <text x="130" y="114" textAnchor="middle" fontSize="9" fontWeight="700" className="fill-[#B91C1C] dark:fill-[#E5B94C]">
              STANDAR KELULUSAN MINIMAL 90%
            </text>
          </g>
        )}

        {kind === 'informatics-vs-skill' && (
          <g>
            <text x="12" y="18" fontSize="9.5" fontWeight="700" className="fill-[#0F2942] dark:fill-[#E5B94C]">
              ALAT vs LOGIKA SISTEM
            </text>
            <rect x="12" y="30" width="110" height="88" rx="10" className="fill-sky-50 dark:fill-sky-950/35 stroke-sky-300 dark:stroke-sky-500/40" strokeWidth="1.3" />
            <text x="67" y="50" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-[#0F172A] dark:fill-white">Skill Terapan</text>
            <rect x="26" y="60" width="82" height="16" rx="4" className="fill-white dark:fill-[#1E1F20]" />
            <text x="67" y="71" textAnchor="middle" fontSize="8" className="fill-slate-600 dark:fill-neutral-300">Office · Sheets</text>
            <rect x="26" y="82" width="82" height="16" rx="4" className="fill-white dark:fill-[#1E1F20]" />
            <text x="67" y="93" textAnchor="middle" fontSize="8" className="fill-slate-600 dark:fill-neutral-300">Cloud · AI Tools</text>

            <text x="130" y="77" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-amber-500">+</text>

            <rect x="138" y="30" width="110" height="88" rx="10" className="fill-amber-50 dark:fill-amber-950/35 stroke-amber-300 dark:stroke-amber-500/40" strokeWidth="1.3" />
            <text x="193" y="50" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-[#0F172A] dark:fill-white">Informatika</text>
            <rect x="152" y="60" width="82" height="16" rx="4" className="fill-white dark:fill-[#1E1F20]" />
            <text x="193" y="71" textAnchor="middle" fontSize="8" className="fill-slate-600 dark:fill-neutral-300">Cara Kerja Sistem</text>
            <rect x="152" y="82" width="82" height="16" rx="4" className="fill-white dark:fill-[#1E1F20]" />
            <text x="193" y="93" textAnchor="middle" fontSize="8" className="fill-slate-600 dark:fill-neutral-300">Logika Adaptif</text>
          </g>
        )}

        {kind === 'ipo-architecture' && (
          <g>
            <text x="12" y="18" fontSize="9.5" fontWeight="700" className="fill-[#0F2942] dark:fill-[#E5B94C]">
              SIKLUS INPUT → PROSES → OUTPUT
            </text>
            <rect x="12" y="34" width="68" height="78" rx="10" className="fill-sky-50 dark:fill-sky-950/40 stroke-sky-300 dark:stroke-sky-500/40" strokeWidth="1.3" />
            <text x="46" y="62" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-[#0F172A] dark:fill-white">INPUT</text>
            <text x="46" y="78" textAnchor="middle" fontSize="8" className="fill-slate-500 dark:fill-neutral-400">Keyboard</text>
            <text x="46" y="90" textAnchor="middle" fontSize="8" className="fill-slate-500 dark:fill-neutral-400">Mouse · Mic</text>

            <path d="M 84 73 L 94 73" className="stroke-amber-500" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="96" y="34" width="68" height="78" rx="10" className="fill-amber-50 dark:fill-amber-950/35 stroke-amber-300 dark:stroke-amber-500/40" strokeWidth="1.3" />
            <text x="130" y="62" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-[#0F172A] dark:fill-white">PROSES</text>
            <text x="130" y="78" textAnchor="middle" fontSize="8" className="fill-slate-500 dark:fill-neutral-400">CPU &amp; RAM</text>
            <text x="130" y="90" textAnchor="middle" fontSize="8" className="fill-slate-500 dark:fill-neutral-400">Olah Data</text>

            <path d="M 168 73 L 178 73" className="stroke-emerald-500" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="180" y="34" width="68" height="78" rx="10" className="fill-emerald-50 dark:fill-emerald-950/35 stroke-emerald-300 dark:stroke-emerald-500/40" strokeWidth="1.3" />
            <text x="214" y="62" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-[#0F172A] dark:fill-white">OUTPUT</text>
            <text x="214" y="78" textAnchor="middle" fontSize="8" className="fill-slate-500 dark:fill-neutral-400">Layar · Cetak</text>
            <text x="214" y="90" textAnchor="middle" fontSize="8" className="fill-slate-500 dark:fill-neutral-400">SSD · Cloud</text>
          </g>
        )}

        {kind === 'four-pillars-overview' && (
          <g>
            <text x="12" y="18" fontSize="9.5" fontWeight="700" className="fill-[#B91C1C] dark:fill-[#E5B94C]">
              4 PILAR COMPUTATIONAL THINKING
            </text>
            <rect x="12" y="28" width="112" height="44" rx="8" className="fill-sky-50 dark:fill-sky-950/35 stroke-sky-300 dark:stroke-sky-500/40" strokeWidth="1.2" />
            <text x="68" y="48" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-[#0F172A] dark:fill-white">1. Dekomposisi</text>
            <text x="68" y="61" textAnchor="middle" fontSize="8" className="fill-slate-500 dark:fill-neutral-400">Pecah masalah</text>

            <rect x="136" y="28" width="112" height="44" rx="8" className="fill-amber-50 dark:fill-amber-950/35 stroke-amber-300 dark:stroke-amber-500/40" strokeWidth="1.2" />
            <text x="192" y="48" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-[#0F172A] dark:fill-white">2. Kenali Pola</text>
            <text x="192" y="61" textAnchor="middle" fontSize="8" className="fill-slate-500 dark:fill-neutral-400">Cari kesamaan</text>

            <rect x="12" y="80" width="112" height="44" rx="8" className="fill-purple-50 dark:fill-purple-950/35 stroke-purple-300 dark:stroke-purple-500/40" strokeWidth="1.2" />
            <text x="68" y="100" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-[#0F172A] dark:fill-white">3. Abstraksi</text>
            <text x="68" y="113" textAnchor="middle" fontSize="8" className="fill-slate-500 dark:fill-neutral-400">Fokus inti penting</text>

            <rect x="136" y="80" width="112" height="44" rx="8" className="fill-emerald-50 dark:fill-emerald-950/35 stroke-emerald-300 dark:stroke-emerald-500/40" strokeWidth="1.2" />
            <text x="192" y="100" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-[#0F172A] dark:fill-white">4. Algoritma</text>
            <text x="192" y="113" textAnchor="middle" fontSize="8" className="fill-slate-500 dark:fill-neutral-400">Langkah berurutan</text>
          </g>
        )}

        {kind === 'decomposition' && (
          <g>
            <text x="12" y="18" fontSize="9.5" fontWeight="700" className="fill-[#0F2942] dark:fill-[#E5B94C]">
              PILAR 1: DEKOMPOSISI
            </text>
            <rect x="65" y="28" width="130" height="28" rx="8" className="fill-red-50 dark:fill-red-950/40 stroke-[#C81E1E] dark:stroke-[#E5B94C]" strokeWidth="1.4" />
            <text x="130" y="46" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-[#0F172A] dark:fill-white">1 Proyek Besar</text>

            <line x1="130" y1="56" x2="130" y2="70" className="stroke-slate-400" strokeWidth="1.5" />
            <line x1="48" y1="70" x2="212" y2="70" className="stroke-slate-400" strokeWidth="1.5" />
            <line x1="48" y1="70" x2="48" y2="82" className="stroke-slate-400" strokeWidth="1.5" />
            <line x1="130" y1="70" x2="130" y2="82" className="stroke-slate-400" strokeWidth="1.5" />
            <line x1="212" y1="70" x2="212" y2="82" className="stroke-slate-400" strokeWidth="1.5" />

            <rect x="14" y="82" width="68" height="38" rx="8" className="fill-sky-50 dark:fill-sky-950/35 stroke-sky-300 dark:stroke-sky-500/40" strokeWidth="1.2" />
            <text x="48" y="100" textAnchor="middle" fontSize="8.5" fontWeight="700" className="fill-[#0F172A] dark:fill-white">Bagian A</text>
            <text x="48" y="112" textAnchor="middle" fontSize="7.5" className="fill-slate-500 dark:fill-neutral-400">Bahan &amp; Ide</text>

            <rect x="96" y="82" width="68" height="38" rx="8" className="fill-sky-50 dark:fill-sky-950/35 stroke-sky-300 dark:stroke-sky-500/40" strokeWidth="1.2" />
            <text x="130" y="100" textAnchor="middle" fontSize="8.5" fontWeight="700" className="fill-[#0F172A] dark:fill-white">Bagian B</text>
            <text x="130" y="112" textAnchor="middle" fontSize="7.5" className="fill-slate-500 dark:fill-neutral-400">Olah Data</text>

            <rect x="178" y="82" width="68" height="38" rx="8" className="fill-sky-50 dark:fill-sky-950/35 stroke-sky-300 dark:stroke-sky-500/40" strokeWidth="1.2" />
            <text x="212" y="100" textAnchor="middle" fontSize="8.5" fontWeight="700" className="fill-[#0F172A] dark:fill-white">Bagian C</text>
            <text x="212" y="112" textAnchor="middle" fontSize="7.5" className="fill-slate-500 dark:fill-neutral-400">Uji &amp; Rapikan</text>
          </g>
        )}

        {kind === 'pattern' && (
          <g>
            <text x="12" y="18" fontSize="9.5" fontWeight="700" className="fill-[#0F2942] dark:fill-[#E5B94C]">
              PILAR 2: PENGENALAN POLA
            </text>
            {[0, 1, 2].map((row) => {
              const y = 30 + row * 24;
              return (
                <g key={row}>
                  <rect x="12" y={y} width="54" height="18" rx="5" className="fill-sky-100 dark:fill-sky-950/50" />
                  <text x="39" y={y + 12} textAnchor="middle" fontSize="8" fontWeight="600" className="fill-[#0F172A] dark:fill-white">Baris {row + 1}</text>
                  <rect x="74" y={y} width="84" height="18" rx="5" className="fill-amber-100 dark:fill-amber-950/50" />
                  <text x="116" y={y + 12} textAnchor="middle" fontSize="8" fontFamily="monospace" className="fill-[#9A4206] dark:fill-[#FCD34D]">=SUM(B{row + 2}:D{row + 2})</text>
                  <rect x="166" y={y} width="82" height="18" rx="5" className="fill-emerald-100 dark:fill-emerald-950/50" />
                  <text x="207" y={y + 12} textAnchor="middle" fontSize="8" fontWeight="700" className="fill-emerald-700 dark:fill-emerald-300">Otomatis Sama</text>
                </g>
              );
            })}
            <text x="130" y="120" textAnchor="middle" fontSize="8.5" fontWeight="600" className="fill-slate-500 dark:fill-neutral-400">
              1 Pola Rumus → 50+ Data Selesai Seketika
            </text>
          </g>
        )}

        {kind === 'abstraction' && (
          <g>
            <text x="12" y="18" fontSize="9.5" fontWeight="700" className="fill-[#0F2942] dark:fill-[#E5B94C]">
              PILAR 3: ABSTRAKSI (SARING INTI)
            </text>
            <rect x="12" y="30" width="90" height="86" rx="10" className="fill-slate-100 dark:fill-[#131314] stroke-slate-300 dark:stroke-white/10" strokeWidth="1.2" />
            <text x="57" y="48" textAnchor="middle" fontSize="8" className="fill-slate-400">Detail Acak</text>
            <circle cx="34" cy="68" r="6" className="fill-slate-300 dark:fill-white/15" />
            <circle cx="57" cy="66" r="7" className="fill-amber-400" />
            <circle cx="80" cy="72" r="5" className="fill-slate-300 dark:fill-white/15" />
            <circle cx="42" cy="92" r="6" className="fill-emerald-500" />
            <circle cx="72" cy="96" r="6" className="fill-slate-300 dark:fill-white/15" />

            <polygon points="112,56 146,68 146,80 112,92" className="fill-amber-500/25 stroke-amber-500" strokeWidth="1.4" />

            <rect x="156" y="30" width="92" height="86" rx="10" className="fill-emerald-50 dark:fill-emerald-950/35 stroke-emerald-300 dark:stroke-emerald-500/40" strokeWidth="1.3" />
            <text x="202" y="52" textAnchor="middle" fontSize="9" fontWeight="700" className="fill-[#0F172A] dark:fill-white">Inti Penting</text>
            <rect x="168" y="64" width="68" height="16" rx="4" className="fill-white dark:fill-[#1E1F20]" />
            <text x="202" y="75" textAnchor="middle" fontSize="8" fontWeight="600" className="fill-emerald-700 dark:fill-emerald-300">Tujuan Jelas</text>
            <rect x="168" y="86" width="68" height="16" rx="4" className="fill-white dark:fill-[#1E1F20]" />
            <text x="202" y="97" textAnchor="middle" fontSize="8" fontWeight="600" className="fill-amber-700 dark:fill-[#E5B94C]">Data Utama</text>
          </g>
        )}

        {kind === 'algorithm' && (
          <g>
            <text x="12" y="18" fontSize="9.5" fontWeight="700" className="fill-[#0F2942] dark:fill-[#E5B94C]">
              PILAR 4: BERPIKIR ALGORITMA
            </text>
            <rect x="12" y="38" width="48" height="32" rx="16" className="fill-sky-100 dark:fill-sky-950/50 stroke-sky-400" strokeWidth="1.3" />
            <text x="36" y="57" textAnchor="middle" fontSize="8.5" fontWeight="700" className="fill-[#0F172A] dark:fill-white">Mulai</text>

            <path d="M 62 54 L 72 54" className="stroke-slate-400" strokeWidth="2" />
            <rect x="74" y="36" width="54" height="36" rx="7" className="fill-amber-50 dark:fill-amber-950/40 stroke-amber-400" strokeWidth="1.3" />
            <text x="101" y="52" textAnchor="middle" fontSize="8" fontWeight="700" className="fill-[#0F172A] dark:fill-white">Langkah 1</text>
            <text x="101" y="63" textAnchor="middle" fontSize="7.5" className="fill-slate-500 dark:fill-neutral-400">Input Data</text>

            <path d="M 130 54 L 140 54" className="stroke-slate-400" strokeWidth="2" />
            <rect x="142" y="36" width="54" height="36" rx="7" className="fill-purple-50 dark:fill-purple-950/40 stroke-purple-400" strokeWidth="1.3" />
            <text x="169" y="52" textAnchor="middle" fontSize="8" fontWeight="700" className="fill-[#0F172A] dark:fill-white">Cek Syarat</text>
            <text x="169" y="63" textAnchor="middle" fontSize="7.5" className="fill-slate-500 dark:fill-neutral-400">Valid?</text>

            <path d="M 198 54 L 208 54" className="stroke-emerald-500" strokeWidth="2" />
            <rect x="210" y="38" width="42" height="32" rx="16" className="fill-emerald-100 dark:fill-emerald-950/50 stroke-emerald-500" strokeWidth="1.3" />
            <text x="231" y="57" textAnchor="middle" fontSize="8.5" fontWeight="700" className="fill-emerald-700 dark:fill-emerald-300">Sukses</text>

            <rect x="12" y="92" width="240" height="26" rx="7" className="fill-slate-100 dark:fill-[#131314]" />
            <text x="132" y="109" textAnchor="middle" fontSize="8.5" fontWeight="600" className="fill-slate-600 dark:fill-neutral-300">
              Urutan Langkah Jelas = Output Konsisten &amp; Bebas Error
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
