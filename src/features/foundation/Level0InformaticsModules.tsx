import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Cpu,
  HardDrive,
  Lightbulb,
  Monitor,
  ShieldCheck,
  Terminal,
} from 'lucide-react';

/**
 * Enrichment card for L0-P1 inside ReadingTaskModal:
 * covers Hardware/Software/Brainware, Data vs Information (2-book cashier),
 * everyday/career examples, and Digital Ethics using friendly Indonesian.
 */
export const L0P1ConceptEnrichment: React.FC<{
  onOpenBeginnerIntro?: () => void;
}> = ({ onOpenBeginnerIntro }) => {
  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/75 dark:bg-[#131314] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Konsep Dasar Informatika P1 (Mudah Dipahami)</span>
          </span>
          <h3 className="text-sm font-bold text-[#1E293B] dark:text-white">
            Hardware, Software, Brainware &amp; Mengubah Data Menjadi Informasi
          </h3>
        </div>
        {onOpenBeginnerIntro && (
          <button
            type="button"
            onClick={onOpenBeginnerIntro}
            className="h-8 px-3 rounded-lg border border-sky-300 dark:border-sky-500/40 bg-white dark:bg-[#1E1F20] text-[11px] font-semibold text-sky-700 dark:text-sky-300 cursor-pointer"
          >
            Latihan Mouse &amp; Keyboard
          </button>
        )}
      </div>

      {/* Hardware, Software, Brainware */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 p-3 space-y-1">
          <p className="font-bold text-[#1E293B] dark:text-white">
            1. Hardware (Perangkat Keras)
          </p>
          <p className="text-[11px] text-slate-600 dark:text-neutral-300 leading-relaxed">
            Bagian fisik yang bisa disentuh: monitor, keyboard, mouse, CPU, kabel, dan printer.
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 p-3 space-y-1">
          <p className="font-bold text-[#1E293B] dark:text-white">
            2. Software (Perangkat Lunak)
          </p>
          <p className="text-[11px] text-slate-600 dark:text-neutral-300 leading-relaxed">
            Program yang berjalan di dalam layar: Windows, browser, Google Docs, dan Sheets.
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 p-3 space-y-1">
          <p className="font-bold text-[#1E293B] dark:text-white">
            3. Brainware (Pengguna Manusia)
          </p>
          <p className="text-[11px] text-slate-600 dark:text-neutral-300 leading-relaxed">
            Kamu sebagai manusia yang berpikir, memberi perintah benar, dan menjaga etika.
          </p>
        </div>
      </div>

      {/* Contoh 2 Buku Kasir & Manfaat Sehari-hari */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 p-3.5 space-y-1.5">
          <p className="font-bold text-[#C81E1E] dark:text-[#E5B94C]">
            Data vs Informasi · Contoh 2 Buku Kasir Toko
          </p>
          <p className="text-[11px] text-slate-600 dark:text-neutral-300 leading-relaxed">
            Buku 1 mencatat barang terjual satu per satu sepanjang hari (itu <strong>Data</strong> mentah). Malam hari kasir menjumlahkannya ke Buku 2: <em>&ldquo;Susu terjual 24 kotak, paling laris hari ini.&rdquo;</em> — nah, kesimpulan itu disebut <strong>Informasi</strong> untuk keputusan belanja stok besok.
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 p-3.5 space-y-1.5">
          <p className="font-bold text-emerald-700 dark:text-emerald-400">
            Manfaat Komputer dalam Kehidupan &amp; Profesi
          </p>
          <ul className="text-[11px] text-slate-600 dark:text-neutral-300 leading-relaxed space-y-1 list-disc pl-4">
            <li><strong>Sekolah &amp; Belajar:</strong> menulis laporan, menghitung nilai, dan menyimpan karya rapi di folder.</li>
            <li><strong>Pekerjaan Nyata:</strong> kasir toko menghitung belanja cepat, perawat klinik mengecek riwayat pasien, staf kantor membuat surat resmi.</li>
          </ul>
        </div>
      </div>

      <p className="text-[11px] text-slate-600 dark:text-neutral-300 flex items-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span>
          <strong>Tanggung Jawab Digital:</strong> Selalu hargai privasi akun teman, pakai data contoh untuk latihan, dan jaga perangkat lab bersama.
        </span>
      </p>
    </div>
  );
};

/**
 * Enrichment block for L0-P2 inside L0P2ArchitectureModal:
 * - "Menekan tombol A di poster -> di mana huruf A terlihat?" immediate feedback
 * - Concrete calculation 80, 90, 70, 100 -> Avg 85 across IPO + RAM vs SSD + Read before edit + Autosave
 */
export const L0P2ConceptEnrichment: React.FC = () => {
  const [posterAnswer, setPosterAnswer] = useState<'keyboard' | 'monitor' | 'ssd' | null>(null);

  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/75 dark:bg-[#131314] p-4 sm:p-5 space-y-4">
      <div className="space-y-1">
        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
          <Cpu className="w-3.5 h-3.5" />
          <span>Contoh Nyata P2 · Mengetik Poster, RAM (Meja Kerja), &amp; SSD (Lemari Arsip)</span>
        </span>
      </div>

      {/* Contoh 80, 90, 70, 100 -> 85 + Baca dari SSD + Autosave */}
      <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 p-3.5 space-y-2 text-xs">
        <p className="font-bold text-[#1E293B] dark:text-white">
          Jejak Hitungan Nilai: Input 80, 90, 70, 100 → Rata-Rata 85
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-[11px]">
          <div className="rounded-lg bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200/70 p-2">
            <strong>1. Input:</strong> Kamu mengetik 80, 90, 70, 100 via keyboard.
          </div>
          <div className="rounded-lg bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 p-2">
            <strong>2. Proses (RAM &amp; CPU):</strong> Komputer meletakkan angka di meja kerja <strong>RAM</strong> lalu CPU menghitung 340 ÷ 4 = 85.
          </div>
          <div className="rounded-lg bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 p-2">
            <strong>3. Output:</strong> Monitor menampilkan nilai rata-rata <strong>85</strong> ke matamu.
          </div>
          <div className="rounded-lg bg-purple-50/80 dark:bg-purple-950/30 border border-purple-200/70 p-2">
            <strong>4. Storage (SSD):</strong> File disimpan ke lemari arsip <strong>SSD / Drive</strong> (autosave/sync agar aman saat listrik mati).
          </div>
        </div>
        <p className="text-[11px] text-slate-600 dark:text-neutral-300 flex items-center gap-1.5 pt-1">
          <HardDrive className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
          <span>
            Saat kamu membuka poster lama untuk diedit lagi, komputer <strong>membaca dulu file dari Storage (SSD) ke RAM</strong> sebelum bisa kamu ubah!
          </span>
        </p>
      </div>

      {/* Latihan Cepat Menekan Tombol A */}
      <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 p-3.5 space-y-2">
        <p className="text-xs font-bold text-[#1E293B] dark:text-white flex items-center gap-1.5">
          <Monitor className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
          <span>Cek Pemahaman Cepat: Kamu mengetik huruf &ldquo;A&rdquo; di poster. Di bagian mana huruf &ldquo;A&rdquo; terlihat?</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'keyboard' as const, label: 'Keyboard (Papan ketik)' },
            { id: 'monitor' as const, label: 'Monitor (Layar Tampilan)' },
            { id: 'ssd' as const, label: 'SSD (Lemari Arsip)' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPosterAnswer(opt.id)}
              className={`h-8 px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                posterAnswer === opt.id
                  ? opt.id === 'monitor'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-red-50 dark:bg-red-950/35 text-[#B91C1C] dark:text-[#FCA5A5] border-red-400'
                  : 'bg-slate-50 dark:bg-[#131314] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {posterAnswer === 'keyboard' && (
          <p className="text-[11px] font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
            Keyboard bertugas mengirim ketikan huruf (Input). Cari bagian yang menampilkan gambar huruf ke matamu (Output)!
          </p>
        )}
        {posterAnswer === 'ssd' && (
          <p className="text-[11px] font-medium text-[#C81E1E] dark:text-[#FCA5A5]">
            SSD adalah tempat menyimpan berkas secara awet (Storage). Cari layar yang menampilkan hurufnya langsung saat diketik!
          </p>
        )}
        {posterAnswer === 'monitor' && (
          <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Tepat! Keyboard mengirim masukan (Input) → CPU memproses → Monitor menampilkannya sebagai Keluaran (Output).</span>
          </p>
        )}
      </div>
    </div>
  );
};

/**
 * Enrichment block for L0-P3 inside L0P3ThinkingModal:
 * uses unified Poster Acara Kelas -> Committee example & defines Dekomposisi, Pola, Abstraksi gently.
 */
export const L0P3ConceptEnrichment: React.FC = () => (
  <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/75 dark:bg-[#131314] p-4 space-y-2.5 text-xs">
    <p className="font-bold text-[#1E293B] dark:text-white flex items-center gap-1.5">
      <BookOpen className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
      <span>Contoh Satu Situasi: Merapikan Poster Acara Kelas</span>
    </p>
    <p className="text-[11px] text-slate-600 dark:text-neutral-300 leading-relaxed">
      Bayangkan kelasmu mengadakan lomba poster. <strong>Dekomposisi</strong> membagi tugasnya (siapkan aturan, wadah pendaftaran, penilaian, pengumuman). <strong>Pengenalan Pola</strong> menyeragamkan nama berkas peserta agar mudah diurutkan. <strong>Abstraksi</strong> memilih apa yang perlu dipasang di poster umum (judul, tanggal, tempat) sementara catatan internal panitia tidak dipajang di poster.
    </p>
  </div>
);

/**
 * Enrichment block for L0-P4 inside L0P4AlgorithmModal:
 * clarifies AND vs OR, >= symbol, WPM vs Accuracy, first failing step debugging,
 * and marks P4 simulation rules as distinct from official class graduation criteria.
 */
export const L0P4ConceptEnrichment: React.FC = () => (
  <div className="rounded-xl border border-amber-200/80 dark:border-[#E5B94C]/30 bg-amber-50/70 dark:bg-amber-950/20 p-4 space-y-2 text-xs">
    <p className="font-bold text-[#1E293B] dark:text-white flex items-center gap-1.5">
      <Terminal className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
      <span>Panduan Logika P4: AND, OR, ≥, &amp; Debugging</span>
    </p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-700 dark:text-neutral-200 leading-relaxed">
      <div className="rounded-lg bg-white/85 dark:bg-[#1E1F20] border border-amber-200/60 dark:border-white/10 p-2.5">
        <strong>DAN (AND) vs ATAU (OR):</strong> Syarat <code>A DAN B</code> mewajibkan kedua hal benar. Syarat <code>A ATAU B</code> sudah benar jika cukup salah satunya terpenuhi.
      </div>
      <div className="rounded-lg bg-white/85 dark:bg-[#1E1F20] border border-amber-200/60 dark:border-white/10 p-2.5">
        <strong>Simbol ≥ &amp; Debugging:</strong> <code>≥ 90</code> artinya 90 ke atas sudah lolos. Saat salah langkah (bug), periksa langkah paling awal yang meleset tanpa menghapus langkah yang sudah benar.
      </div>
    </div>
    <p className="text-[11px] text-amber-900 dark:text-amber-200">
      <strong>Catatan Penting:</strong> Angka &ldquo;90% &amp; 10 WPM&rdquo; pada kasus simulasi P4 adalah <strong>aturan contoh simulasi latihan ini</strong> (kecepatan ketik di Level 0–3 tidak masuk nilai rapor ketik; nilai resmi kelulusan level dihitung dari tugas dan kuis sesuai aturan kelas).
    </p>
  </div>
);
