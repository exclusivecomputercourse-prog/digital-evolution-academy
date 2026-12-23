import React, { useId, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Cpu } from 'lucide-react';
import { normalizeFoundationSessionCode } from './sessionGuides';
import { FoundationL1InformaticsNote } from './types';

export const L1_INFORMATICS_NOTES: Record<string, FoundationL1InformaticsNote> = {
  'L1-P5': {
    code: 'L1-P5',
    title: 'Sistem Operasi Mengatur Jendela & Fokus Masukan (Input Focus)',
    body: 'Saat kamu membuka banyak jendela sekaligus, sistem operasi menentukan satu jendela aktif yang berhak menerima ketikan keyboard. Klik jendela atau tekan Alt+Tab untuk memindahkan fokus; tombol Minimize (–) menyembunyikan jendela ke Taskbar bawah tanpa menutup programnya.',
  },
  'L1-P6': {
    code: 'L1-P6',
    title: 'Kombinasi Tombol & Clipboard Sementara di RAM',
    body: 'Pintasan seperti Ctrl+C dan Ctrl+V bekerja berurutan: tahan tombol modifier (Ctrl/Shift/Win), tekan huruf kunci satu kali, lalu lepaskan. Teks atau file yang disalin disimpan sementara di Clipboard (memori RAM) sampai kamu menggantinya atau mematikan komputer.',
  },
  'L1-P7': {
    code: 'L1-P7',
    title: 'Struktur Pohon Direktori (Folder Hierarchy Tree)',
    body: 'Sistem file komputer menyusun folder seperti cabang pohon dari folder induk menuju subfolder kategori. Mengelompokkan file Administrasi, Media, dan Arsip Final ke subfolder jelas mempermudah komputer maupun dirimu menemukan berkas tanpa tertukar.',
  },
  'L1-P8': {
    code: 'L1-P8',
    title: 'Urutan Leksikografis (YYYYMMDD) & Metadata Berkas',
    body: 'Komputer mengurutkan teks huruf demi huruf dari kiri ke kanan. Menulis tanggal di depan dengan format Tahun-Bulan-Tanggal (misal 20261210_Laporan_v01) membuat urutan abjad otomatis sama dengan urutan waktu, melengkapi metadata ukuran dan waktu ubah.',
  },
  'L1-P9': {
    code: 'L1-P9',
    title: 'Ekstensi File sebagai Penanda Format & Asosiasi Aplikasi',
    body: 'Tiga atau empat huruf setelah titik (.docx, .png, .xlsx, .pdf) memberi tahu sistem operasi aplikasi apa yang cocok membuka file itu. Sekadar mengganti nama ekstensi lewat Rename tidak mengubah isi datanya — gunakan Export/Save As agar format aslinya berubah aman.',
  },
  'L1-P10': {
    code: 'L1-P10',
    title: 'Kompresi Arsip ZIP & Verifikasi Isi Paket',
    body: 'Algoritma kompresi mencari pola bit yang berulang agar kumpulan folder dan file menjadi satu berkas `.zip` yang lebih ringkas tanpa menghapus huruf apa pun. Sebelum mengirim, biasakan membuka isi arsip `.zip` untuk memastikan semua berkas sudah masuk utuh.',
  },
  'L1-P11': {
    code: 'L1-P11',
    title: 'Pemetaan Tata Letak Kertas (Page Setup: A4 vs Letter)',
    body: 'Perangkat lunak menghitung posisi teks dan tabel dalam ukuran milimeter kertas fisik. Jika setelan dokumen memakai Letter (lebih lebar) padahal printer berisi kertas A4, sisi kanan tabel berisiko terpotong — samakan ukuran, orientasi, dan margin sejak awal.',
  },
  'L1-P12': {
    code: 'L1-P12',
    title: 'Field Dinamis untuk Header, Footer & Nomor Halaman',
    body: 'Berbeda dengan poster 1 lembar, laporan multi-halaman memakai variabel dinamis pada Footer/Header agar angka Halaman 1, 2, 3 diperbarui otomatis saat kamu menambah atau menghapus paragraf.',
  },
  'L1-P13': {
    code: 'L1-P13',
    title: 'Memisahkan File Kerja (.docx) dan Publikasi Terkunci (.pdf)',
    body: 'Ekspor ke PDF mengunci posisi huruf, gambar, dan batas tabel agar tampil persis sama saat dibuka di komputer atau printer lain yang memiliki daftar font berbeda.',
  },
  'L1-P14': {
    code: 'L1-P14',
    title: 'Antrean Print Dialog & Filter Rentang Halaman',
    body: 'Print Dialog menerjemahkan dokumen menjadi instruksi antrean cetak (Print Spooler) untuk printer fisik. Memeriksa printer tujuan, Pages (misal halaman tertentu saja), dan Scale Fit to Page mencegah salah cetak yang membuang kertas.',
  },
};

export function getL1InformaticsNote(
  rawCode?: string
): FoundationL1InformaticsNote | undefined {
  const norm = normalizeFoundationSessionCode(rawCode);
  return norm ? L1_INFORMATICS_NOTES[norm] : undefined;
}

interface InformaticsBehindPracticePanelProps {
  sessionCode?: string;
}

/**
 * Collapsible "Informatika di Balik Praktik" panel for Level 1 sessions P5-P14.
 * Starts closed, handles Escape to close & restore trigger focus, and hides cleanly
 * on unsupported session codes.
 */
export const InformaticsBehindPracticePanel: React.FC<
  InformaticsBehindPracticePanelProps
> = ({ sessionCode }) => {
  const note = getL1InformaticsNote(sessionCode);
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  if (!note) return null;

  return (
    <div
      className="rounded-xl border border-slate-200/80 dark:border-white/[0.1] bg-slate-50/80 dark:bg-[#131314] px-3.5 py-2.5 space-y-2"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && isOpen) {
          e.stopPropagation();
          setIsOpen(false);
          triggerRef.current?.focus();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((cur) => !cur)}
        className="w-full flex items-center justify-between gap-2 text-left text-xs font-bold text-[#1E293B] dark:text-white cursor-pointer"
      >
        <span className="inline-flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C] shrink-0" />
          <span>Informatika di Balik Praktik ({note.code})</span>
        </span>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
        )}
      </button>

      {isOpen && (
        <div
          id={panelId}
          className="rounded-lg border border-slate-200/70 dark:border-white/[0.07] bg-white dark:bg-[#1E1F20] p-3 space-y-1 text-xs"
        >
          <p className="font-bold text-[#B45309] dark:text-[#E5B94C]">
            {note.title}
          </p>
          <p className="text-slate-600 dark:text-neutral-300 leading-relaxed">
            {note.body}
          </p>
        </div>
      )}
    </div>
  );
};
