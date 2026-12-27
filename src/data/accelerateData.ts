import { PASSING_SCORE_THRESHOLD } from './mockData';
import type { GoogleSheetsSampleWorkbook } from '../components/GoogleSheetsSampleViewer';
import {
  AccelerateStudentProgress,
  AccelerateTierNumber,
  CurriculumLevel,
  LearningTrack,
  StudentRecord,
} from '../types/lms';
import { computeSequentialAccelerateState } from '../utils/accelerateLogic';

export interface AccelerateCriterionItem {
  id: string;
  title: string;
  detail: string;
}

export interface AccelerateStepTask {
  stepNumber: number;
  title: string;
  whereToDo: string;
  instructions: string[];
  expectedOutput: string;
}

export interface AccelerateCopyableReference {
  title: string;
  subtitle: string;
  code: string;
  copyable?: boolean;
}

export interface AccelerateTierDefinition {
  tier: AccelerateTierNumber;
  code: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  workspaceTools: string[];
  primaryAppUrl: string;
  primaryAppLabel: string;
  workbookDownloadUrl?: string;
  workbookDownloadLabel?: string;
  targetWpm: number;
  certificateTitle: string;
  certificateSubtitle: string;
  examGoal: string;
  primaryUrlLabel: string;
  primaryUrlPlaceholder: string;
  secondaryUrlLabel: string;
  secondaryUrlPlaceholder: string;
  sampleWorkbook?: GoogleSheetsSampleWorkbook;
  stepByStepTasks: AccelerateStepTask[];
  copyableReferences: AccelerateCopyableReference[];
  mentorCheckpoints: string[];
  criteria: AccelerateCriterionItem[];
}

export const ACCELERATE_TIER_COUNT = 4;

export const ACCELERATE_TIERS: AccelerateTierDefinition[] = [
  {
    tier: 1,
    code: 'TIER-1',
    title: 'Fondasi Google Workspace: UI Sheets Dasar, Docs & Drive',
    shortTitle: 'Sheets UI & Docs',
    subtitle:
      'Pertemuan 1: Latihan UI Google Sheets (Border, Bold, Italic, Date, Time, Currency Rp), lalu susun Folder Drive, CV ATS & Surat Resmi PDF.',
    workspaceTools: ['Google Docs', 'Google Sheets', 'Google Drive'],
    primaryAppUrl: 'https://docs.google.com/document/',
    primaryAppLabel: 'Buka Google Docs',
    targetWpm: 30,
    certificateTitle: 'Certified Workspace & Docs Admin',
    certificateSubtitle: 'Career & Campus Tier 1 · Sheets UI, Docs & Drive',
    examGoal:
      'Pertemuan 1: latih UI Google Sheets dasar (Bold, Italic, Border, Format Date, Time, Currency Rp), lalu susun Folder Drive rapi, CV ATS & Surat Resmi Google Docs siap ekspor PDF.',
    primaryUrlLabel: 'Tautan Google Docs (CV / Surat) atau Folder Drive Utama *',
    primaryUrlPlaceholder: 'https://docs.google.com/document/d/... atau https://drive.google.com/drive/folders/...',
    secondaryUrlLabel: 'Tautan Google Sheets Latihan UI Dasar / Dokumen Kedua (Docs)',
    secondaryUrlPlaceholder: 'https://docs.google.com/spreadsheets/d/... atau https://docs.google.com/document/d/...',
    sampleWorkbook: {
      fileName: 'Latihan-UI-Sheets_[NamaKamu]',
      subtitle: 'Pertemuan 1 · Klik tiap sel untuk melihat Toolbar & bar fx (Bold, Italic, Border, Date, Time, Currency Rp)',
      tabs: [
        {
          id: 't1-ui-tab',
          name: '01_Latihan_UI_Dasar',
          colCount: 6,
          rowCount: 6,
          colWidths: { 0: 46, 1: 96, 2: 84, 3: 210, 4: 112, 5: 90 },
          initialSelected: { row: 5, col: 4 },
          visualSummaryNote:
            'Tips: Klik sel A1 (Bold + Fill), B2 (Format Date), C2 (Format Time), D2 (Italic + Wrap), E2 (Currency Rp), dan E5 (=SUM) lalu tiru langsung di Google Sheets kamu.',
          cells: [
            { row: 1, col: 0, displayValue: 'No', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'], note: 'Header baris 1: aktifkan Bold (Ctrl+B), Fill Color, All Borders, dan rata tengah.' },
            { row: 1, col: 1, displayValue: 'Tanggal', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },
            { row: 1, col: 2, displayValue: 'Jam', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },
            { row: 1, col: 3, displayValue: 'Keterangan', bold: true, headerFill: true, align: 'left', formatTags: ['Bold', 'Fill', 'All Borders'] },
            { row: 1, col: 4, displayValue: 'Nominal', bold: true, headerFill: true, align: 'right', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Right'] },
            { row: 1, col: 5, displayValue: 'Status', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },

            { row: 2, col: 0, displayValue: '1', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 2, col: 1, displayValue: '27/12/2026', align: 'center', formatTags: ['Date', 'All Borders', 'Align Center'], note: 'Menu Format -> Number -> Date agar tanggal dikenali sistem spreadsheet.' },
            { row: 2, col: 2, displayValue: '08:00:00', align: 'center', formatTags: ['Time', 'All Borders', 'Align Center'], note: 'Menu Format -> Number -> Time untuk format jam.' },
            { row: 2, col: 3, displayValue: 'Iuran Kas Kelas (awal bulan)', italic: true, formatTags: ['Italic', 'Wrap', 'All Borders'], note: 'Tekan Ctrl+I (Italic) & aktifkan Wrap Text bila teks panjang.' },
            { row: 2, col: 4, displayValue: 'Rp100.000', align: 'right', formatTags: ['Currency Rp', 'All Borders', 'Align Right'], note: 'Ketik angka 100000 tanpa titik, lalu Format -> Number -> Currency (Rp).' },
            { row: 2, col: 5, displayValue: 'Lunas', align: 'center', formatTags: ['All Borders', 'Align Center'] },

            { row: 3, col: 0, displayValue: '2', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 3, col: 1, displayValue: '27/12/2026', align: 'center', formatTags: ['Date', 'All Borders', 'Align Center'] },
            { row: 3, col: 2, displayValue: '13:00:00', align: 'center', formatTags: ['Time', 'All Borders', 'Align Center'] },
            { row: 3, col: 3, displayValue: 'Pembelian ATK Praktik Lab', italic: true, formatTags: ['Italic', 'All Borders'] },
            { row: 3, col: 4, displayValue: 'Rp45.500', align: 'right', formatTags: ['Currency Rp', 'All Borders', 'Align Right'] },
            { row: 3, col: 5, displayValue: 'Terpakai', align: 'center', formatTags: ['All Borders', 'Align Center'] },

            { row: 4, col: 0, displayValue: '3', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 4, col: 1, displayValue: '28/12/2026', align: 'center', formatTags: ['Date', 'All Borders', 'Align Center'] },
            { row: 4, col: 2, displayValue: '16:30:00', align: 'center', formatTags: ['Time', 'All Borders', 'Align Center'] },
            { row: 4, col: 3, displayValue: 'Dana Kegiatan Lomba', italic: true, formatTags: ['Italic', 'All Borders'] },
            { row: 4, col: 4, displayValue: 'Rp250.000', align: 'right', formatTags: ['Currency Rp', 'All Borders', 'Align Right'] },
            { row: 4, col: 5, displayValue: 'Terjadwal', align: 'center', formatTags: ['All Borders', 'Align Center'] },

            { row: 5, col: 3, displayValue: 'TOTAL NOMINAL', bold: true, headerFill: true, align: 'right', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Right'] },
            { row: 5, col: 4, displayValue: 'Rp395.500', formula: '=SUM(E2:E4)', bold: true, align: 'right', highlightFormula: true, formatTags: ['Bold', 'Currency Rp', 'All Borders', 'Align Right'], note: 'Ketik =SUM(E2:E4) di sel E5 agar total Rupiah terhitung otomatis.' },
            { row: 5, col: 5, displayValue: '3 Baris', formula: '=COUNTA(A2:A4)&" Baris"', align: 'center', highlightFormula: true, formatTags: ['All Borders', 'Align Center'], note: 'Bonus rumus penghitung jumlah baris.' },
          ],
        },
      ],
    },
    stepByStepTasks: [
      {
        stepNumber: 1,
        title: 'Pertemuan 1 · Latihan UI Google Sheets yang Sering Dipakai',
        whereToDo: 'Google Sheets (sheets.new)',
        instructions: [
          'Buka Google Sheets baru -> beri judul: "Latihan-UI-Sheets-[Nama Kamu]".',
          'Buat tabel Daftar Kas & Kehadiran berisi 6 kolom: No | Tanggal | Jam | Keterangan | Nominal | Catatan.',
          'Praktikkan formatting teks: tebalkan judul & header tabel pakai Bold (Ctrl+B), miringkan catatan kaki/keterangan pakai Italic (Ctrl+I), dan beri warna latar header (Fill color).',
          'Praktikkan garis tabel: blok seluruh sel tabel -> klik ikon Borders -> pilih All Borders, lalu beri Outer Border lebih tebal di pinggir luar.',
          'Praktikkan format data (Menu Format -> Number): kolom Tanggal ubah ke Date (contoh 27/12/2026), kolom Jam ubah ke Time (contoh 13:00:00), dan kolom Nominal ubah ke Currency / Mata Uang Rupiah (contoh Rp150.000).',
          'Rapikan perataan (Alignment): No, Tanggal & Jam rata tengah; Nominal rata kanan; aktifkan Wrap Text jika keterangan panjang. Simpan ke folder Drive lalu tempel link Sheet-nya di Kolom 2 (atau masukkan ke Folder Drive utama).',
        ],
        expectedOutput:
          '1 tabel Google Sheets rapi dengan Bold, Italic, Border lengkap, Alignment tepat, serta format asli Date, Time, dan Currency (Rp).',
      },
      {
        stepNumber: 2,
        title: 'Buat Struktur Folder Kerja di Google Drive',
        whereToDo: 'Google Drive (drive.google.com)',
        instructions: [
          'Buat folder baru bernama: Portofolio Accelerate - [Nama Lengkap].',
          'Di dalamnya buat 3 subfolder: 01-Sheets-Dasar (pindahkan hasil Pertemuan 1 ke sini), 02-CV-Docs, dan 03-Surat-PDF.',
          'Klik Share/Bagikan pada folder -> ubah General Access menjadi "Anyone with the link -> Viewer".',
        ],
        expectedOutput: '1 folder utama berisi 3 subfolder rapi dengan izin akses Viewer aktif.',
      },
      {
        stepNumber: 3,
        title: 'Buat CV Karir / Beasiswa (1–2 Halaman A4)',
        whereToDo: 'Google Docs (simpan di folder 02-CV-Docs)',
        instructions: [
          'Pilih menu File -> Page setup -> ukuran kertas A4.',
          'Isi 5 bagian berurutan: (1) Nama, No HP, Email, Alamat; (2) Ringkasan Profil; (3) Riwayat Pendidikan; (4) Pengalaman Organisasi/Lomba/Proyek; (5) Keahlian.',
          'Gunakan font bersih (Arial/Calibri/Roboto), judul 14–16pt Bold, isi 10–11pt tanpa kotak warna bertumpuk.',
        ],
        expectedOutput: 'Dokumen CV 1–2 halaman penuh rapi tanpa teks terpotong.',
      },
      {
        stepNumber: 4,
        title: 'Buat Surat Resmi Lengkap (Kop + Tabel + E-Sign) & PDF',
        whereToDo: 'Google Docs (simpan di folder 03-Surat-PDF)',
        instructions: [
          'Pilih tema surat: Surat Permohonan Magang / Beasiswa / Izin Kegiatan Sekolah.',
          'Buat Kop Surat di paling atas (Nama Instansi/Sekolah, Alamat, Garis Bawah Tebal), lalu Nomor Surat, Perihal, dan Tujuan.',
          'Masukkan minimal 1 Tabel rincian data ber-border (misal jadwal kegiatan atau daftar lampiran) dan blok Tanda Tangan + E-Sign di kanan bawah, lalu cek Print Preview A4 & ekspor PDF.',
        ],
        expectedOutput: '1 halaman surat resmi utuh siap cetak PDF (simpan PDF ke folder 03-Surat-PDF).',
      },
    ],
    copyableReferences: [
      {
        title: 'Sample Struktur Folder Google Drive (Pohon Folder)',
        subtitle: 'Buat susunan persis seperti ini di drive.google.com lalu atur Share -> Viewer',
        copyable: false,
        code: `📁 Portofolio Accelerate - [Nama Lengkap]  (Share: Anyone with link -> Viewer)
 ├── 📁 01-Sheets-Dasar
 │    └── 📊 Latihan-UI-Sheets-[Nama]
 ├── 📁 02-CV-Docs
 │    └── 📄 CV-ATS-[Nama]
 └── 📁 03-Surat-PDF
      ├── 📄 Surat-Resmi-[Nama]
      └── 📕 Surat-Resmi-[Nama].pdf`,
      },
      {
        title: 'Struktur Contoh CV ATS (Baca & Tiru ke Google Docs)',
        subtitle: 'Format standar lamaran kerja & beasiswa yang mudah dibaca sistem & HRD',
        copyable: false,
        code: `[NAMA LENGKAP HURUF KAPITAL]
Kota, Provinsi | No. WhatsApp | Email Aktif | Link Portofolio

RINGKASAN PROFIL
Siswa/Lulusan SMA jurusan [IPA/IPS] dengan kemampuan olah dokumen Google Workspace, analisis data dasar Google Sheets, dan komunikasi administrasi perkantoran.

PENDIDIKAN
SMAN / SMK [Nama Sekolah] (2024–2027)
• Nilai rata-rata / Prestasi akademik atau ekstrakurikuler unggulan.

PENGALAMAN ORGANISASI & PROYEK
• [Jabatan] — [Nama Organisasi / Kepanitiaan] (Tahun)
  - Mencatat/mengelola data peserta atau menyusun proposal kegiatan tepat waktu.

KEAHLIAN
• Administrasi Dokumen: Google Docs, Surat Resmi, Setup Cetak PDF A4
• Pengolahan Data: Google Sheets (Formatting UI, SUMIF, VLOOKUP/XLOOKUP), Google Drive`,
      },
      {
        title: 'Kerangka Surat Resmi + Tabel Rincian',
        subtitle: 'Gunakan Kop di baris atas lalu sisipkan tabel 3–4 kolom via Insert -> Table',
        copyable: false,
        code: `KOP INSTANSI / ORGANISASI SISWA
Jl. Alamat Lengkap No. 12 · Telp/WA · Email Resmi
============================================================
Nomor    : 001/PAN-IDS/XII/2026                Sukabumi, 27 Desember 2026
Lampiran : 1 Berkas
Perihal  : Permohonan Praktik Kerja / Beasiswa

Kepada Yth.
Bapak/Ibu Pimpinan [Nama Instansi]
di Tempat

Dengan hormat,
Melalui surat ini kami mengajukan permohonan dengan rincian data berikut:
[Sisipkan Tabel Google Docs: No | Nama Lengkap | Asal Sekolah | Keterangan]

Demikian surat permohonan ini kami sampaikan. Atas perhatiannya kami ucapkan terima kasih.

Hormat saya,
(Tanda Tangan / E-Sign)
[Nama Lengkap]`,
      },
    ],
    mentorCheckpoints: [
      'Cek latihan Pertemuan 1 (Google Sheets UI di Kolom 2 / Folder Drive): pastikan menggunakan Bold, Italic, All Borders, Alignment rapi, serta format sel asli Date, Time, dan Currency (Rp).',
      'Pastikan link Google Docs / Drive / Sheets bisa dibuka langsung (izin Viewer aktif).',
      'Cek dokumen CV (identitas, pendidikan, pengalaman/skill, format A4 bersih) & Surat Resmi (Kop atas, tabel ber-border, dan E-Sign).',
    ],
    criteria: [
      {
        id: 't1-sheets-ui',
        title: '1. Pertemuan 1: UI Google Sheets (Bold, Italic, Border, Date, Time, Currency Rp)',
        detail:
          'Buat tabel transaksi/kas di Google Sheets memakai Bold, Italic, All Borders, Fill Color, Alignment, serta Format -> Number -> Date, Time & Currency (Rp).',
      },
      {
        id: 't1-drive',
        title: '2. Folder Google Drive Terstruktur (01-Sheets, 02-CV, 03-Surat-PDF)',
        detail:
          'Buat folder kerja di Google Drive dengan nama jelas dan aktifkan izin "Siapa saja yang memiliki link dapat melihat (Viewer)".',
      },
      {
        id: 't1-cv',
        title: '3. CV Karir / Beasiswa Siap Pakai (1–2 Halaman A4)',
        detail:
          'Susun CV rapi di Google Docs berisi identitas, profil singkat, pendidikan, pengalaman organisasi/lomba, dan skill.',
      },
      {
        id: 't1-letter',
        title: '4. Surat Resmi Lengkap (Kop, Tabel Data & E-Sign)',
        detail:
          'Buat 1 surat resmi lengkap dengan Kop atas, tabel rincian ber-border, dan blok tanda tangan di bagian bawah.',
      },
      {
        id: 't1-pdf',
        title: '5. Cek Kerapian Cetak A4 & Ekspor ke PDF',
        detail:
          'Periksa halaman melalui Print Preview (Ctrl+P) agar tabel/paragraf tidak terpotong, lalu simpan hasil PDF-nya di folder Drive.',
      },
    ],
  },
  {
    tier: 2,
    code: 'TIER-2',
    title: 'Google Sheets & Analisis Data Bisnis (Toko Karya)',
    shortTitle: 'Sheets & Data',
    subtitle:
      'Studi kasus Toko Karya: rapikan data kontak, rumus harga/stok cabang, Pivot Table, Dasbor grafik, dan cek tab Uji (24 rumus).',
    workspaceTools: ['Google Sheets', 'Google Drive'],
    primaryAppUrl: 'https://docs.google.com/spreadsheets/',
    primaryAppLabel: 'Buka Google Sheets',
    workbookDownloadUrl: '/downloads/IDS-Lab-Mahir-Spreadsheet-6-Bulan.xlsx',
    workbookDownloadLabel: 'Download Workbook Toko Karya (.xlsx)',
    targetWpm: 32,
    certificateTitle: 'Certified Business Spreadsheet Analyst',
    certificateSubtitle: 'Career & Campus Tier 2 · Google Sheets & Analytics',
    examGoal:
      'Unduh workbook Toko Karya, upload ke Google Drive lalu buka dengan Google Sheets. Kerjakan rumus di tab Kontak, Penjualan, Stok, Rekap, buat Pivot & Dasbor, hingga tab Uji menunjukkan 24/24 "Ya ✓". Kumpulkan link Google Sheets-nya.',
    primaryUrlLabel: 'Tautan Google Sheets Workbook Toko Karya *',
    primaryUrlPlaceholder: 'https://docs.google.com/spreadsheets/d/.../edit',
    secondaryUrlLabel: 'Tautan Pendukung / Folder Drive (Opsional)',
    secondaryUrlPlaceholder: 'https://drive.google.com/...',
    sampleWorkbook: {
      fileName: 'Contoh_Toko_Karya_Tier2',
      subtitle: 'Tampilan 100% Google Sheets Read-Only · Klik tab sheet di bawah & klik sel hijau (fx) untuk melihat rumus lalu ketik sendiri',
      tabs: [
        {
          id: 't2-kontak',
          name: 'Kontak',
          colCount: 4,
          rowCount: 4,
          colWidths: { 0: 155, 1: 145, 2: 115, 3: 115 },
          initialSelected: { row: 2, col: 1 },
          visualSummaryNote:
            'Tab Kontak: Klik sel B2 dan D2 lalu tiru ketik rumus di bar fx ke workbook Toko Karya kamu (jangan edit data mentah secara manual).',
          cells: [
            { row: 1, col: 0, displayValue: 'Nama Kotor (A)', bold: true, headerFill: true, formatTags: ['Bold', 'Fill', 'All Borders'] },
            { row: 1, col: 1, displayValue: 'Nama Bersih (B)', bold: true, headerFill: true, formatTags: ['Bold', 'Fill', 'All Borders'] },
            { row: 1, col: 2, displayValue: 'No HP (C)', bold: true, headerFill: true, formatTags: ['Bold', 'Fill', 'All Borders'] },
            { row: 1, col: 3, displayValue: 'Cek Duplikat (D)', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },

            { row: 2, col: 0, displayValue: '  budi   santoso ', formatTags: ['All Borders'] },
            { row: 2, col: 1, displayValue: 'Budi Santoso', formula: '=PROPER(TRIM(CLEAN(A2)))', highlightFormula: true, formatTags: ['All Borders'], note: 'CLEAN+TRIM buang spasi ganda, PROPER ubah huruf awal jadi kapital.' },
            { row: 2, col: 2, displayValue: '08123456789', formatTags: ['All Borders'] },
            { row: 2, col: 3, displayValue: 'Unik', formula: '=IF(COUNTIF($C$2:$C$100,C2)>1,"Duplikat","Unik")', align: 'center', highlightFormula: true, formatTags: ['All Borders', 'Align Center'], note: 'Kunci range pakai tanda $ ($C$2:$C$100) agar tidak bergeser saat ditarik.' },

            { row: 3, col: 0, displayValue: 'SITI  RAHMA ', formatTags: ['All Borders'] },
            { row: 3, col: 1, displayValue: 'Siti Rahma', formula: '=PROPER(TRIM(CLEAN(A3)))', highlightFormula: true, formatTags: ['All Borders'] },
            { row: 3, col: 2, displayValue: '08561112223', formatTags: ['All Borders'] },
            { row: 3, col: 3, displayValue: 'Unik', formula: '=IF(COUNTIF($C$2:$C$100,C3)>1,"Duplikat","Unik")', align: 'center', highlightFormula: true, formatTags: ['All Borders', 'Align Center'] },

            { row: 4, col: 0, displayValue: '  budi santoso', formatTags: ['All Borders'] },
            { row: 4, col: 1, displayValue: 'Budi Santoso', formula: '=PROPER(TRIM(CLEAN(A4)))', highlightFormula: true, formatTags: ['All Borders'] },
            { row: 4, col: 2, displayValue: '08123456789', formatTags: ['All Borders'] },
            { row: 4, col: 3, displayValue: 'Duplikat', formula: '=IF(COUNTIF($C$2:$C$100,C4)>1,"Duplikat","Unik")', align: 'center', highlightFormula: true, formatTags: ['All Borders', 'Align Center'] },
          ],
        },
        {
          id: 't2-penjualan',
          name: 'Penjualan',
          colCount: 6,
          rowCount: 4,
          colWidths: { 0: 85, 1: 110, 2: 85, 3: 115, 4: 60, 5: 120 },
          initialSelected: { row: 2, col: 3 },
          visualSummaryNote:
            'Tab Penjualan: Klik sel D2 (VLOOKUP), D3 (XLOOKUP), dan F2 (Subtotal) untuk melihat cara kerja fx dan menirunya.',
          cells: [
            { row: 1, col: 0, displayValue: 'ID Transaksi', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },
            { row: 1, col: 1, displayValue: 'Cabang', bold: true, headerFill: true, formatTags: ['Bold', 'Fill', 'All Borders'] },
            { row: 1, col: 2, displayValue: 'Kode Brg', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },
            { row: 1, col: 3, displayValue: 'Harga Satuan', bold: true, headerFill: true, align: 'right', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Right'] },
            { row: 1, col: 4, displayValue: 'Qty', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },
            { row: 1, col: 5, displayValue: 'Subtotal', bold: true, headerFill: true, align: 'right', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Right'] },

            { row: 2, col: 0, displayValue: 'TRX-001', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 2, col: 1, displayValue: 'Bandung', formatTags: ['All Borders'] },
            { row: 2, col: 2, displayValue: 'BRG-01', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 2, col: 3, displayValue: 'Rp45.000', formula: '=IFERROR(VLOOKUP(C2,Produk!$A$2:$D$50,3,FALSE),0)', align: 'right', highlightFormula: true, formatTags: ['Currency Rp', 'All Borders', 'Align Right'], note: 'Ambil harga dari kolom ke-3 sheet Produk; jika kode tidak ada tampilkan 0.' },
            { row: 2, col: 4, displayValue: '4', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 2, col: 5, displayValue: 'Rp180.000', formula: '=D2*E2', bold: true, align: 'right', highlightFormula: true, formatTags: ['Bold', 'Currency Rp', 'All Borders', 'Align Right'], note: 'Kalikan Harga Satuan (D2) dengan Qty (E2).' },

            { row: 3, col: 0, displayValue: 'TRX-002', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 3, col: 1, displayValue: 'Sukabumi', formatTags: ['All Borders'] },
            { row: 3, col: 2, displayValue: 'BRG-02', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 3, col: 3, displayValue: 'Rp60.000', formula: '=IFERROR(XLOOKUP(C3,Produk!$A$2:$A$50,Produk!$C$2:$C$50,0),0)', align: 'right', highlightFormula: true, formatTags: ['Currency Rp', 'All Borders', 'Align Right'], note: 'Alternatif modern pakai XLOOKUP (cari C3 di kolom A, kembalikan kolom C).' },
            { row: 3, col: 4, displayValue: '2', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 3, col: 5, displayValue: 'Rp120.000', formula: '=D3*E3', bold: true, align: 'right', highlightFormula: true, formatTags: ['Bold', 'Currency Rp', 'All Borders', 'Align Right'] },

            { row: 4, col: 4, displayValue: 'Total', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },
            { row: 4, col: 5, displayValue: 'Rp300.000', formula: '=SUM(F2:F3)', bold: true, align: 'right', highlightFormula: true, formatTags: ['Bold', 'Currency Rp', 'All Borders', 'Align Right'] },
          ],
        },
        {
          id: 't2-stok-rekap',
          name: 'Stok & Rekap',
          colCount: 6,
          rowCount: 4,
          colWidths: { 0: 95, 1: 120, 2: 85, 3: 70, 4: 75, 5: 120 },
          initialSelected: { row: 2, col: 1 },
          visualSummaryNote:
            'Tab Stok & Rekap: Klik sel B2 (SUMIFS), C2 (COUNTIFS), dan F2 (IF restock) untuk melihat rumus rekap cabang.',
          cells: [
            { row: 1, col: 0, displayValue: 'Cabang', bold: true, headerFill: true, formatTags: ['Bold', 'Fill', 'All Borders'] },
            { row: 1, col: 1, displayValue: 'Omzet (SUMIFS)', bold: true, headerFill: true, align: 'right', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Right'] },
            { row: 1, col: 2, displayValue: 'Jml Transaksi', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },
            { row: 1, col: 3, displayValue: 'Sisa Stok', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },
            { row: 1, col: 4, displayValue: 'Min Stok', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },
            { row: 1, col: 5, displayValue: 'Status Restock', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },

            { row: 2, col: 0, displayValue: 'Bandung', bold: true, formatTags: ['Bold', 'All Borders'] },
            { row: 2, col: 1, displayValue: 'Rp42.500.000', formula: '=SUMIFS(Penjualan!$F$2:$F$200,Penjualan!$B$2:$B$200,A2)', align: 'right', highlightFormula: true, formatTags: ['Currency Rp', 'All Borders', 'Align Right'], note: 'Menjumlahkan omzet Penjualan khusus cabang sesuai sel A2.' },
            { row: 2, col: 2, displayValue: '64', formula: '=COUNTIFS(Penjualan!$B$2:$B$200,A2,Penjualan!$G$2:$G$200,"Selesai")', align: 'center', highlightFormula: true, formatTags: ['All Borders', 'Align Center'], note: 'Menghitung transaksi selesai untuk cabang A2.' },
            { row: 2, col: 3, displayValue: '8', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 2, col: 4, displayValue: '10', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 2, col: 5, displayValue: 'Perlu Restock', formula: '=IF(D2<=E2,"Perlu Restock","Aman")', align: 'center', highlightFormula: true, formatTags: ['All Borders', 'Align Center'], note: 'Otomatis memberi label "Perlu Restock" jika Sisa Stok <= Min Stok.' },

            { row: 3, col: 0, displayValue: 'Sukabumi', bold: true, formatTags: ['Bold', 'All Borders'] },
            { row: 3, col: 1, displayValue: 'Rp31.200.000', formula: '=SUMIFS(Penjualan!$F$2:$F$200,Penjualan!$B$2:$B$200,A3)', align: 'right', highlightFormula: true, formatTags: ['Currency Rp', 'All Borders', 'Align Right'] },
            { row: 3, col: 2, displayValue: '52', formula: '=COUNTIFS(Penjualan!$B$2:$B$200,A3,Penjualan!$G$2:$G$200,"Selesai")', align: 'center', highlightFormula: true, formatTags: ['All Borders', 'Align Center'] },
            { row: 3, col: 3, displayValue: '24', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 3, col: 4, displayValue: '10', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 3, col: 5, displayValue: 'Aman', formula: '=IF(D3<=E3,"Perlu Restock","Aman")', align: 'center', highlightFormula: true, formatTags: ['All Borders', 'Align Center'] },
          ],
        },
        {
          id: 't2-pivot-dasbor',
          name: 'Pivot & Dasbor',
          colCount: 4,
          rowCount: 5,
          colWidths: { 0: 120, 1: 125, 2: 95, 3: 140 },
          initialSelected: { row: 2, col: 2 },
          visualSummaryNote:
            'Di tab Dasbor: letakkan tabel Pivot Cabang di kiri, lalu sisipkan 2 Grafik (Column Chart Omzet Cabang + Pie Chart Share %) dan atur Print Setup A4 Landscape 1 halaman.',
          cells: [
            { row: 1, col: 0, displayValue: 'Cabang (Pivot)', bold: true, headerFill: true, formatTags: ['Bold', 'Fill', 'All Borders'] },
            { row: 1, col: 1, displayValue: 'SUM of Omzet', bold: true, headerFill: true, align: 'right', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Right'] },
            { row: 1, col: 2, displayValue: 'Kontribusi %', bold: true, headerFill: true, align: 'right', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Right'] },
            { row: 1, col: 3, displayValue: 'Grafik Dasbor', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },

            { row: 2, col: 0, displayValue: 'Bandung', formatTags: ['All Borders'] },
            { row: 2, col: 1, displayValue: 'Rp42.500.000', align: 'right', formatTags: ['Currency Rp', 'All Borders', 'Align Right'] },
            { row: 2, col: 2, displayValue: '42,5%', formula: '=B2/$B$5', align: 'right', highlightFormula: true, formatTags: ['All Borders', 'Align Right'], note: 'Hitung persentase share cabang terhadap Grand Total ($B$5).' },
            { row: 2, col: 3, displayValue: '[Grafik 1: Batang Omzet]', italic: true, align: 'center', formatTags: ['Italic', 'All Borders', 'Align Center'] },

            { row: 3, col: 0, displayValue: 'Sukabumi', formatTags: ['All Borders'] },
            { row: 3, col: 1, displayValue: 'Rp31.200.000', align: 'right', formatTags: ['Currency Rp', 'All Borders', 'Align Right'] },
            { row: 3, col: 2, displayValue: '31,2%', formula: '=B3/$B$5', align: 'right', highlightFormula: true, formatTags: ['All Borders', 'Align Right'] },
            { row: 3, col: 3, displayValue: '[Grafik 2: Pie Share %]', italic: true, align: 'center', formatTags: ['Italic', 'All Borders', 'Align Center'] },

            { row: 4, col: 0, displayValue: 'Bogor', formatTags: ['All Borders'] },
            { row: 4, col: 1, displayValue: 'Rp26.300.000', align: 'right', formatTags: ['Currency Rp', 'All Borders', 'Align Right'] },
            { row: 4, col: 2, displayValue: '26,3%', formula: '=B4/$B$5', align: 'right', highlightFormula: true, formatTags: ['All Borders', 'Align Right'] },
            { row: 4, col: 3, displayValue: 'Print: A4 Landscape', align: 'center', formatTags: ['All Borders', 'Align Center'] },

            { row: 5, col: 0, displayValue: 'Grand Total', bold: true, headerFill: true, formatTags: ['Bold', 'Fill', 'All Borders'] },
            { row: 5, col: 1, displayValue: 'Rp100.000.000', formula: '=SUM(B2:B4)', bold: true, align: 'right', highlightFormula: true, formatTags: ['Bold', 'Currency Rp', 'All Borders', 'Align Right'] },
            { row: 5, col: 2, displayValue: '100%', formula: '=SUM(C2:C4)', bold: true, align: 'right', highlightFormula: true, formatTags: ['Bold', 'All Borders', 'Align Right'] },
            { row: 5, col: 3, displayValue: 'Fit to 1 Page ✓', bold: true, align: 'center', formatTags: ['Bold', 'All Borders', 'Align Center'] },
          ],
        },
        {
          id: 't2-uji',
          name: 'Uji (24 Cek)',
          colCount: 4,
          rowCount: 4,
          colWidths: { 0: 55, 1: 185, 2: 145, 3: 95 },
          initialSelected: { row: 2, col: 3 },
          visualSummaryNote:
            'Tab Uji memeriksa otomatis dengan ISFORMULA(...) apakah sel rumusmu benar-benar memakai tanda "=" (bukan hasil ketik angka). Pastikan ke-24 baris bertanda "Ya ✓".',
          cells: [
            { row: 1, col: 0, displayValue: 'Cek #', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },
            { row: 1, col: 1, displayValue: 'Target Pemeriksaan', bold: true, headerFill: true, formatTags: ['Bold', 'Fill', 'All Borders'] },
            { row: 1, col: 2, displayValue: 'Rumus Wajib', bold: true, headerFill: true, formatTags: ['Bold', 'Fill', 'All Borders'] },
            { row: 1, col: 3, displayValue: 'Status Uji', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },

            { row: 2, col: 0, displayValue: '01', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 2, col: 1, displayValue: 'Nama Bersih (Kontak!B2)', formatTags: ['All Borders'] },
            { row: 2, col: 2, displayValue: 'PROPER / TRIM / CLEAN', formatTags: ['All Borders'] },
            { row: 2, col: 3, displayValue: 'Ya ✓', formula: '=IF(ISFORMULA(Kontak!B2),"Ya ✓","Belum")', bold: true, align: 'center', highlightFormula: true, formatTags: ['Bold', 'All Borders', 'Align Center'], note: 'Otomatis bernilai "Ya ✓" bila sel target berisi rumus (=).' },

            { row: 3, col: 0, displayValue: '08', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 3, col: 1, displayValue: 'Harga Produk (Penjualan!D2)', formatTags: ['All Borders'] },
            { row: 3, col: 2, displayValue: 'VLOOKUP / XLOOKUP', formatTags: ['All Borders'] },
            { row: 3, col: 3, displayValue: 'Ya ✓', formula: '=IF(ISFORMULA(Penjualan!D2),"Ya ✓","Belum")', bold: true, align: 'center', highlightFormula: true, formatTags: ['Bold', 'All Borders', 'Align Center'] },

            { row: 4, col: 0, displayValue: '16', align: 'center', formatTags: ['All Borders', 'Align Center'] },
            { row: 4, col: 1, displayValue: 'Omzet Cabang (Rekap!B2)', formatTags: ['All Borders'] },
            { row: 4, col: 2, displayValue: 'SUMIFS', formatTags: ['All Borders'] },
            { row: 4, col: 3, displayValue: 'Ya ✓', formula: '=IF(ISFORMULA(\'Stok & Rekap\'!B2),"Ya ✓","Belum")', bold: true, align: 'center', highlightFormula: true, formatTags: ['Bold', 'All Borders', 'Align Center'] },
          ],
        },
      ],
    },
    stepByStepTasks: [
      {
        stepNumber: 1,
        title: 'Unduh & Konversi Workbook ke Google Sheets',
        whereToDo: 'Google Drive -> Buka dengan Google Sheets',
        instructions: [
          'Klik tombol hijau "Download Workbook Toko Karya (.xlsx)" di atas.',
          'Buka drive.google.com -> klik "+ Baru / New" -> File upload -> pilih file .xlsx tadi.',
          'Buka file di Drive lalu klik menu File -> Save as Google Sheets (Simpan sebagai Google Spreadsheet) dan atur Share menjadi Viewer.',
        ],
        expectedOutput: 'Link Google Sheets aktif (/spreadsheets/d/...) milik siswa sendiri.',
      },
      {
        stepNumber: 2,
        title: 'Tab "Kontak" — Rapikan Data Teks & Cek Duplikat',
        whereToDo: 'Sheet "Kontak"',
        instructions: [
          'Jangan mengetik ulang data satu per satu! Gunakan rumus di kolom bantu untuk merapikan spasi berlebih dan huruf kapital.',
          'Gunakan =TRIM(CLEAN(...)) untuk menghapus spasi ganda, =PROPER(...) untuk huruf awal kapital, dan =COUNTIF(...) untuk mendeteksi nomor/data ganda.',
        ],
        expectedOutput: 'Seluruh baris Kontak rapi otomatis dengan rumus tanpa ketik manual.',
      },
      {
        stepNumber: 3,
        title: 'Tab "Penjualan", "Stok" & "Rekap" — Lookup & Rekap Cabang',
        whereToDo: 'Sheet "Penjualan", "Stok", dan "Rekap"',
        instructions: [
          'Di tab Penjualan: ambil harga/nama produk otomatis pakai =VLOOKUP(...) atau =XLOOKUP(...), bungkus dengan =IFERROR(..., 0) agar tidak muncul #N/A.',
          'Di tab Stok & Rekap: hitung total omzet/qty per cabang & status stok ulang memakai =SUMIFS(...), =COUNTIFS(...), dan =IF(...).',
        ],
        expectedOutput: 'Semua kolom total, margin laba, dan peringatan restock terhitung otomatis.',
      },
      {
        stepNumber: 4,
        title: 'Tab "Pivot", "Dasbor" & Cek 24 Indikator di Tab "Uji"',
        whereToDo: 'Sheet "Pivot", "Dasbor", dan "Uji"',
        instructions: [
          'Buat Pivot Table penjualan per cabang (Insert -> Pivot table), lalu buat 2 grafik di tab Dasbor (atur Print Setup A4 Landscape 1 halaman).',
          'Buka tab terakhir bernama "Uji" — pastikan ke-24 baris pengecekan ISFORMULA sudah menampilkan "Ya ✓".',
        ],
        expectedOutput: 'Dasbor rapi 1 halaman dan 24/24 cek rumus di tab Uji terpenuhi.',
      },
    ],
    copyableReferences: [],
    mentorCheckpoints: [
      'Buka link Google Sheets siswa, langsung cek tab "Uji" apakah 24 indikator ISFORMULA bernilai "Ya ✓".',
      'Klik beberapa sel di tab Kontak, Penjualan, Stok, Rekap untuk memastikan berisi rumus (=TRIM, =VLOOKUP/=XLOOKUP, =SUMIFS), bukan angka ketikan.',
      'Cek tab Pivot & Dasbor (grafik muncul dan rapi saat Print Preview A4 Landscape).',
    ],
    criteria: [
      {
        id: 't2-clean',
        title: '1. Tab Kontak: Rumus TRIM, CLEAN, PROPER & Cek Duplikat',
        detail:
          'Rapikan data pelanggan dengan rumus teks (=TRIM, =CLEAN, =PROPER) dan cek duplikat =COUNTIF (tanpa ketik manual).',
      },
      {
        id: 't2-lookup',
        title: '2. Tab Penjualan: VLOOKUP/XLOOKUP, IFERROR & Logika Diskon',
        detail:
          'Lengkapi 180 baris transaksi dengan rumus lookup harga/produk, penangkal error IFERROR, dan status batal/diskon.',
      },
      {
        id: 't2-stok',
        title: '3. Tab Stok & Rekap: SUMIFS, COUNTIFS & Status Restock',
        detail:
          'Hitung total penjualan per cabang, persentase margin kotor, dan penanda otomatis stok menipis tanpa selisih total.',
      },
      {
        id: 't2-pivot',
        title: '4. Pivot Table, 2 Grafik Dasbor & 24/24 Cek Tab Uji',
        detail:
          'Buat Pivot cabang + 2 grafik ringkas di tab Dasbor (siap cetak Landscape 1 halaman) hingga tab Uji berstatus "Ya ✓".',
      },
    ],
  },
  {
    tier: 3,
    code: 'TIER-3',
    title: 'Kolaborasi AI & Presentasi Pitch (Docs + Slides)',
    shortTitle: 'AI & Slides',
    subtitle:
      'Gunakan AI dengan metode RCTF, buat tabel cek fakta anti-halusinasi + Memo 1 halaman di Docs, lalu rancang 6–8 slide di Google Slides.',
    workspaceTools: ['Google Slides', 'Google Docs', 'Gemini / AI'],
    primaryAppUrl: 'https://docs.google.com/presentation/',
    primaryAppLabel: 'Buka Google Slides',
    targetWpm: 34,
    certificateTitle: 'Certified AI & Presentation Specialist',
    certificateSubtitle: 'Career & Campus Tier 3 · Critical AI & Slides',
    examGoal:
      'Buat Presentasi 6–8 slide di Google Slides (Kolom 1) dan Dokumen Google Docs berisi Log Prompt RCTF + Tabel Cek Fakta + Memo Keputusan 1 halaman (Kolom 2) berdasarkan data Toko Karya atau topik pilihanmu.',
    primaryUrlLabel: 'Tautan Presentasi Google Slides / Canva (6–8 Slide) *',
    primaryUrlPlaceholder: 'https://docs.google.com/presentation/d/.../edit',
    secondaryUrlLabel: 'Tautan Google Docs (Log Prompt RCTF + Cek Fakta + Memo)',
    secondaryUrlPlaceholder: 'https://docs.google.com/document/d/.../edit',
    stepByStepTasks: [
      {
        stepNumber: 1,
        title: 'Susun Prompt AI Metode R-C-T-F',
        whereToDo: 'Gemini / ChatGPT -> salin hasilnya ke Google Docs',
        instructions: [
          'Tulis prompt ke AI dengan rumus RCTF: Role (peran AI), Context (data ringkasan penjualan/stok dari Tier 2), Task (minta ringkasan & saran), Format (buatkan poin & memo).',
          'Salin teks prompt asli kamu ke bagian atas dokumen Google Docs sebagai bukti "Log Prompt".',
        ],
        expectedOutput: '1 dokumentasi prompt RCTF lengkap beserta jawaban mentah AI di Google Docs.',
      },
      {
        stepNumber: 2,
        title: 'Buat Tabel Cek Fakta (Anti-Halusinasi) & Memo 1 Halaman',
        whereToDo: 'Google Docs (dokumen yang sama)',
        instructions: [
          'Buat tabel 4 kolom: Klaim/Angka dari AI | Angka Asli di Spreadsheet | Status (Cocok/Salah) | Koreksi.',
          'Tulis Memo Keputusan 1 halaman di bawahnya berisi: 1) Temuan Utama, 2) 2 Rekomendasi Aksi Nyata, 3) 1 Risiko yang Perlu Diwaspadai.',
        ],
        expectedOutput: 'Tabel cek fakta terisi dan Memo 1 halaman berbasis angka asli.',
      },
      {
        stepNumber: 3,
        title: 'Rancang Dek Presentasi 6–8 Slide Prinsip C-R-A-P',
        whereToDo: 'Google Slides (docs.google.com/presentation)',
        instructions: [
          'Susun 6–8 slide ringkas: Slide 1 Judul, Slide 2 Masalah/Tujuan, Slide 3–4 Data & Grafik dari Tier 2, Slide 5–6 Rekomendasi Aksi, Slide 7 Risiko, Slide 8 Penutup.',
          'Terapkan C-R-A-P: Contrast (teks gelap di latar terang atau sebaliknya), Repetition (warna & font konsisten tiap slide), Alignment (rata kiri/tengah rapi), Proximity (tiap ide dikelompokkan, jangan penuh teks).',
        ],
        expectedOutput: '6–8 slide presentasi siap dipresentasikan dalam 5 menit.',
      },
    ],
    copyableReferences: [
      {
        title: 'Template Prompt RCTF (Baca & Sesuaikan ke Gemini)',
        subtitle: 'Ganti bagian dalam tanda kurung siku dengan angka dari Sheet Toko Karya milikmu',
        copyable: true,
        code: `[Role] Bertindaklah sebagai Analis Bisnis ritel berpengalaman.
[Context] Berikut data ringkasan penjualan Toko Karya kami: Cabang A omzet Rp [isi angka], Cabang B omzet Rp [isi angka], dan produk stok menipis: [isi nama barang].
[Task] Analisis cabang paling produktif, jelaskan penyebab potensi kehilangan penjualan, dan beri 2 saran strategi stok bulan depan.
[Format] Tampilkan dalam bentuk 3 poin temuan utama dan 1 draf Memo Keputusan singkat maksimum 200 kata.`,
      },
      {
        title: 'Sample Tabel Cek Fakta (Buat di Google Docs)',
        subtitle: 'Sisipkan tabel 4 kolom untuk mengaudit apakah angka AI sesuai dengan Spreadsheet',
        copyable: false,
        code: `No | Pernyataan / Angka dari AI       | Angka Asli Sheet | Status & Koreksi
1  | Total omzet Cabang A Rp 45 jt    | Rp 42.500.000    | Perlu Koreksi (AI membulatkan salah)
2  | Barang paling laku adalah Buku X | Buku X (120 pcs) | Cocok ✓`,
      },
      {
        title: 'Sample Memo Keputusan Manajer 1 Halaman (Google Docs)',
        subtitle: 'Tulis tepat di bawah Tabel Cek Fakta pada dokumen Google Docs yang sama',
        copyable: false,
        code: `MEMO KEPUTUSAN MANAJERIAL — EVALUASI TOKO KARYA
Kepada  : Pimpinan Operasional Toko Karya
Dari    : [Nama Siswa] (Accelerate Tier 3)
Tanggal : 27 Desember 2026
Perihal : Ringkasan Kinerja Cabang & Rencana Restock Bulan Depan

1. TEMUAN UTAMA (Berdasarkan Data Google Sheets Terverifikasi)
   • Cabang Bandung menyumbang omzet tertinggi Rp42.500.000 (42,5% dari total).
   • Terdapat 3 produk unggulan dengan stok di bawah batas minimum.
2. DUA REKOMENDASI AKSI NYATA
   • Prioritaskan anggaran restock minggu pertama ke item fast-moving di Cabang Bandung.
   • Terapkan promo bundling untuk item stok lambat di Cabang Bogor.
3. RISIKO YANG DIWASPADAI
   • Keterlambatan kirim pemasok >3 hari berisiko menurunkan omzet akhir pekan.`,
      },
      {
        title: 'Sample Kerangka Isi 8 Slide Google Slides (Prinsip C-R-A-P)',
        subtitle: 'Gunakan 1 ide utama per slide, ukuran huruf judul ≥ 28pt & isi ≥ 16pt',
        copyable: false,
        code: `Slide 1 (Judul)       : Evaluasi Penjualan & Strategi Stok Toko Karya (Nama & Kelas)
Slide 2 (Masalah)     : Mengapa stok sering habis di cabang ramai & menumpuk di cabang lain?
Slide 3 (Data Utama)  : Grafik Perbandingan Omzet per Cabang (Screenshot dari Dasbor Tier 2)
Slide 4 (Audit AI)    : Ringkasan Cek Fakta AI vs Angka Asli Spreadsheet
Slide 5 (Saran 1)     : Alokasi Ulang Budget Restock Berbasis Margin Tertinggi
Slide 6 (Saran 2)     : Strategi Promo Barang Slow-Moving
Slide 7 (Risiko)      : Mitigasi Keterlambatan Pemasok
Slide 8 (Penutup)     : Ringkasan Dampak & Tanya Jawab (5 Menit Pitch)`,
      },
    ],
    mentorCheckpoints: [
      'Buka link Google Slides (Kolom 1): cek jumlah 6–8 slide, teks tidak penuh menumpuk, grafik terbaca.',
      'Buka link Google Docs (Kolom 2): cek ada Log Prompt RCTF, tabel perbandingan klaim AI vs angka asli, dan Memo 1 halaman.',
      'Minta siswa mempresentasikan inti slide secara singkat (3–5 menit) saat sesi lab.',
    ],
    criteria: [
      {
        id: 't3-prompt',
        title: '1. Log Prompt RCTF (Role, Context, Task, Format)',
        detail:
          'Dokumentasikan prompt terstruktur (Role, Context, Task, Format) yang dipakai di AI ke dalam Google Docs.',
      },
      {
        id: 't3-factcheck',
        title: '2. Tabel Cek Fakta Anti-Halusinasi',
        detail:
          'Bandingkan minimal 3 klaim/angka dari AI dengan data Spreadsheet asli di dalam tabel verifikasi Google Docs.',
      },
      {
        id: 't3-slides',
        title: '3. Dek Presentasi 6–8 Slide Rapi (Prinsip C-R-A-P)',
        detail:
          'Buat 6–8 slide di Google Slides dengan warna kontras, font konsisten, tata letak sejajar, dan grafik data yang jelas.',
      },
      {
        id: 't3-memo',
        title: '4. Memo Keputusan Manajer (1 Halaman Google Docs)',
        detail:
          'Tulis memo ringkas berisi temuan utama, 2 rekomendasi aksi nyata, dan 1 risiko berbasis data terverifikasi.',
      },
    ],
  },
  {
    tier: 4,
    code: 'TIER-4',
    title: 'Otomasi Kerja & Web Portofolio (Capstone Akhir)',
    shortTitle: 'Capstone & Auto',
    subtitle:
      'Hubungkan Google Forms ke Sheets + buat otomasi PDF/Email, bangun Web Portofolio via Vibe Coding, dan capai ≥ 35 WPM.',
    workspaceTools: ['Google Forms', 'Google Sheets', 'Gmail / Apps Script'],
    primaryAppUrl: 'https://docs.google.com/forms/',
    primaryAppLabel: 'Buka Google Forms',
    targetWpm: 35,
    certificateTitle: 'IDS Career & University Ready Graduate',
    certificateSubtitle: 'Career & Campus Tier 4 · Automation & Capstone',
    examGoal:
      'Buat sistem otomasi Google Forms -> Google Sheets -> Email/Dokumen otomatis (Kolom 1), buat 1 Web Portofolio karir/bisnis hasil Vibe Coding (Kolom 2), capai kecepatan ketik ≥ 35 WPM, dan lakukan demo singkat ke Mentor.',
    primaryUrlLabel: 'Tautan Google Forms / Sheets / Apps Script Otomasi *',
    primaryUrlPlaceholder: 'https://docs.google.com/forms/d/... atau https://docs.google.com/spreadsheets/d/...',
    secondaryUrlLabel: 'Tautan Web Portofolio Vibe Coding (atau AI Studio / GitHub)',
    secondaryUrlPlaceholder: 'https://nama-web-kamu.vercel.app/... atau https://aistudio.google.com/...',
    sampleWorkbook: {
      fileName: 'Form_Responses_Otomasi_Tier4',
      subtitle: 'Sample tampilan Google Sheets yang otomatis terisi dari Google Forms + trigger email Apps Script',
      tabs: [
        {
          id: 't4-form-resp',
          name: 'Form Responses 1',
          colCount: 5,
          rowCount: 4,
          colWidths: { 0: 130, 1: 125, 2: 160, 3: 115, 4: 130 },
          initialSelected: { row: 4, col: 3 },
          visualSummaryNote:
            'Setiap kali form dikirim, baris baru otomatis masuk ke kolom A–E dan memicu Apps Script membaca Kolom B (Nama), C (Email), dan D (Paket).',
          cells: [
            { row: 1, col: 0, displayValue: 'Timestamp', bold: true, headerFill: true, formatTags: ['Bold', 'Fill', 'All Borders'] },
            { row: 1, col: 1, displayValue: 'Nama (Kolom B)', bold: true, headerFill: true, formatTags: ['Bold', 'Fill', 'All Borders'] },
            { row: 1, col: 2, displayValue: 'Email (Kolom C)', bold: true, headerFill: true, formatTags: ['Bold', 'Fill', 'All Borders'] },
            { row: 1, col: 3, displayValue: 'Paket (Kolom D)', bold: true, headerFill: true, formatTags: ['Bold', 'Fill', 'All Borders'] },
            { row: 1, col: 4, displayValue: 'Status Email', bold: true, headerFill: true, align: 'center', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Center'] },

            { row: 2, col: 0, displayValue: '27/12/2026 10:05', formatTags: ['Date', 'All Borders'] },
            { row: 2, col: 1, displayValue: 'Nadia Putri', formatTags: ['All Borders'] },
            { row: 2, col: 2, displayValue: 'nadia@example.com', formatTags: ['All Borders'] },
            { row: 2, col: 3, displayValue: 'Reguler', formatTags: ['All Borders'] },
            { row: 2, col: 4, displayValue: 'Terkirim Otomatis ✓', align: 'center', formatTags: ['All Borders', 'Align Center'] },

            { row: 3, col: 0, displayValue: '27/12/2026 10:12', formatTags: ['Date', 'All Borders'] },
            { row: 3, col: 1, displayValue: 'Rizky Pratama', formatTags: ['All Borders'] },
            { row: 3, col: 2, displayValue: 'rizky@example.com', formatTags: ['All Borders'] },
            { row: 3, col: 3, displayValue: 'VIP', formatTags: ['All Borders'] },
            { row: 3, col: 4, displayValue: 'Terkirim Otomatis ✓', align: 'center', formatTags: ['All Borders', 'Align Center'] },

            { row: 4, col: 2, displayValue: 'Total Pendaftar VIP:', bold: true, headerFill: true, align: 'right', formatTags: ['Bold', 'Fill', 'All Borders', 'Align Right'] },
            { row: 4, col: 3, displayValue: '1', formula: '=COUNTIF(D2:D3,"VIP")', bold: true, align: 'center', highlightFormula: true, formatTags: ['Bold', 'All Borders', 'Align Center'], note: 'Hitung otomatis jumlah pendaftar yang memilih paket VIP.' },
            { row: 4, col: 4, displayValue: 'Total: 2', formula: '="Total: "&COUNTA(B2:B3)', align: 'center', highlightFormula: true, formatTags: ['All Borders', 'Align Center'] },
          ],
        },
      ],
    },
    stepByStepTasks: [
      {
        stepNumber: 1,
        title: 'Buat Google Form & Sambungkan ke Google Sheets',
        whereToDo: 'Google Forms -> Responses -> Link to Sheets',
        instructions: [
          'Buat Google Form (contoh: Form Pendaftaran Workshop / Order Produk / Buku Tamu) berisi 5 isian: Nama, Email, No WA, Pilihan Paket, Catatan.',
          'Buka tab Responses -> klik ikon hijau "Link to Sheets" -> Create a new spreadsheet.',
          'Uji isi form 1–2 kali dan pastikan data langsung masuk otomatis ke baris baru di Google Sheets.',
        ],
        expectedOutput: '1 Google Form aktif terhubung langsung ke Google Sheets.',
      },
      {
        stepNumber: 2,
        title: 'Pasang Otomasi Trigger -> Action (Apps Script)',
        whereToDo: 'Google Sheets -> Extensions -> Apps Script',
        instructions: [
          'Di Google Sheets hasil form, klik menu Extensions -> Apps Script.',
          'Tempel contoh skrip pengirim email konfirmasi otomatis (ada di kotak referensi di bawah), lalu klik Triggers (ikon jam) -> Add Trigger -> Event Type: On form submit. Jika muncul popup "Google hasn\'t verified this app", klik Advanced -> Go to project -> Allow agar skrip bisa berjalan.',
          'Uji kirim form menggunakan email milikmu sendiri untuk memastikan balasan email otomatis masuk ke inbox!',
        ],
        expectedOutput: 'Saat form dikirim, sistem otomatis mengirim email/konfirmasi tanpa ketik ulang.',
      },
      {
        stepNumber: 3,
        title: 'Bangun Web Portofolio (Vibe Coding bersama AI)',
        whereToDo: 'Google AI Studio / Gemini Canvas -> Publish / Deploy',
        instructions: [
          'Minta AI (dengan prompt terstruktur) membuatkan halaman Web Portofolio 1 halaman berisi: Profil Diri, Link CV (Tier 1), Ringkasan Dashboard Data (Tier 2), dan Slide Presentasi (Tier 3).',
          'Uji tampilan di ukuran laptop & HP agar rapi, lalu tempel link web atau link proyeknya di Kolom 2.',
        ],
        expectedOutput: 'Web portofolio berfungsi yang merangkum hasil karya Tier 1–3.',
      },
      {
        stepNumber: 4,
        title: 'Target Ketik ≥ 35 WPM & Demo Singkat di Depan Mentor',
        whereToDo: 'Panel Mengetik + Sesi Lab',
        instructions: [
          'Latih ketik 10 jari di panel atas sampai menembus minimal 35 WPM.',
          'Siapkan demo singkat di depan Mentor (tunjukkan form masuk ke sheet, email otomatis terkirim, dan buka web portofolio).',
        ],
        expectedOutput: 'Kecepatan ketik ≥ 35 WPM & lulus uji tanya-jawab demo bersama Mentor.',
      },
    ],
    copyableReferences: [
      {
        title: 'Sample 5 Pertanyaan Google Form (Buat di forms.new)',
        subtitle: 'Susun 5 isian berikut lalu klik Responses -> Link to Sheets',
        copyable: false,
        code: `Judul Form: Formulir Pendaftaran Workshop Digital & Order Layanan
1. Nama Lengkap          (Short answer · Wajib diisi)
2. Alamat Email Aktif    (Short answer · Aktifkan validasi Email)
3. Nomor WhatsApp        (Short answer · Wajib diisi)
4. Pilihan Paket         (Multiple choice: Reguler / VIP / Konsultasi)
5. Catatan Kebutuhan     (Paragraph · Opsional)`,
      },
      {
        title: 'Contoh Skrip Otomasi Kirim Email Saat Form Masuk (Apps Script)',
        subtitle: 'Salin ke Extensions -> Apps Script di Google Sheets hasil Form, lalu pasang Trigger "On form submit"',
        copyable: true,
        code: `function kirimKonfirmasiOtomatis(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var lastRow = sheet.getLastRow();
  var nama = sheet.getRange(lastRow, 2).getValue();   // Kolom B: Nama
  var email = sheet.getRange(lastRow, 3).getValue();  // Kolom C: Email
  var paket = sheet.getRange(lastRow, 4).getValue();  // Kolom D: Pilihan

  if (!email) return;
  MailApp.sendEmail({
    to: email,
    subject: "Konfirmasi Pendaftaran Diterima - " + nama,
    body: "Halo " + nama + ",\\n\\nData pendaftaran Anda untuk paket (" + paket + ") sudah kami terima otomatis.\\nTerima kasih!"
  });
}`,
      },
      {
        title: 'Sample Prompt Web Portofolio Vibe Coding (Siap Salin ke AI Studio / Gemini)',
        subtitle: 'Gunakan prompt ini agar AI membuat web portofolio modern yang rapi di laptop & HP',
        copyable: true,
        code: `Buatkan 1 halaman Website Portofolio Pribadi modern (HTML/CSS/React responsif untuk HP & Desktop) untuk siswa SMA lulusan IDS Lab:
- Header: Nama saya [Nama], subtitle "Digital Office, Data Analytics & Workspace Automation".
- Bagian 1 (Tentang Saya): Ringkasan keahlian Google Docs, Google Sheets, AI Fact-Checking, dan Apps Script.
- Bagian 2 (3 Proyek Unggulan): Kartu untuk Proyek Tier 1 (CV & Surat Resmi), Proyek Tier 2 (Dashboard Analisis Toko Karya), dan Proyek Tier 3 (Slide Pitch Bisnis).
- Bagian 3 (Kontak & Form): Tombol link menuju Google Form pendaftaran saya & kontak email.`,
      },
      {
        title: 'Checklist Urutan Demo Lisan 3 Menit ke Mentor',
        subtitle: 'Latih urutan ini sebelum dipanggil presentasi akhir Tier 4',
        copyable: false,
        code: `Menit 0:00–0:45 -> Tunjukkan pengisian Google Form -> data langsung muncul di baris baru Google Sheets.
Menit 0:45–1:45 -> Tunjukkan bukti email konfirmasi otomatis masuk inbox + jelaskan fungsi baris di Apps Script.
Menit 1:45–2:45 -> Buka Web Portofolio di desktop/HP dan tunjukkan tautan karya Tier 1–3.
Menit 2:45–3:00 -> Tunjukkan skor mengetik ≥ 35 WPM & jawab pertanyaan Mentor.`,
      },
    ],
    mentorCheckpoints: [
      'Cek Kolom 1: Form terhubung ke Sheets dan ada bukti respons / skrip Apps Script Trigger aktif.',
      'Cek Kolom 2 atau Screenshot: Web portofolio Vibe Coding bisa dibuka dan menampilkan karya siswa.',
      'Cek kecepatan mengetik siswa (target ≥ 35 WPM) dan minta siswa menjelaskan alur kerja otomasi secara lisan.',
    ],
    criteria: [
      {
        id: 't4-forms',
        title: '1. Alur Data Live: Google Forms -> Google Sheets',
        detail:
          'Buat Google Form rapi dan sambungkan langsung ke Google Sheets sehingga setiap kiriman tercatat otomatis.',
      },
      {
        id: 't4-auto',
        title: '2. Otomasi Trigger -> Action (Apps Script / Email)',
        detail:
          'Pasang otomasi agar saat form diisi langsung mengirim email balasan atau membuat dokumen PDF otomatis.',
      },
      {
        id: 't4-web',
        title: '3. Web Portofolio Karir/Kampus (Vibe Coding)',
        detail:
          'Bangun halaman web portofolio responsif berisi profil dan karya terbaik dari Tier 1–3 bersama AI.',
      },
      {
        id: 't4-demo',
        title: '4. Target Ketik 35 WPM & Demo Lisan ke Mentor',
        detail:
          'Tunjukkan alur otomasi berjalan nyata, jelaskan cara kerja rumus/skripnya, dan penuhi target ketik 35 WPM.',
      },
    ],
  },
];

export const GOOGLE_WORKSPACE_HUB_TOOLS = [
  {
    id: 'docs',
    name: 'Google Docs',
    role: 'ATS CV, Formal Letters & Manager Memo',
    url: 'https://docs.google.com/document/',
    accent: 'text-sky-600 dark:text-sky-400',
    border: 'border-sky-200/80 dark:border-sky-500/25',
    bg: 'bg-sky-50/70 dark:bg-sky-950/25',
  },
  {
    id: 'sheets',
    name: 'Google Sheets',
    role: 'Toko Karya Workbook, Formulas & Dashboard',
    url: 'https://docs.google.com/spreadsheets/',
    accent: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-200/80 dark:border-emerald-500/25',
    bg: 'bg-emerald-50/70 dark:bg-emerald-950/25',
  },
  {
    id: 'slides',
    name: 'Google Slides',
    role: '5-Min Executive & Campus Pitch Deck',
    url: 'https://docs.google.com/presentation/',
    accent: 'text-amber-600 dark:text-[#E5B94C]',
    border: 'border-amber-200/80 dark:border-[#E5B94C]/30',
    bg: 'bg-amber-50/70 dark:bg-[#E5B94C]/10',
  },
  {
    id: 'drive-forms',
    name: 'Drive & Forms',
    role: 'Portfolio Archive & Automated Pipelines',
    url: 'https://drive.google.com/',
    accent: 'text-indigo-600 dark:text-indigo-300',
    border: 'border-indigo-200/80 dark:border-indigo-500/25',
    bg: 'bg-indigo-50/70 dark:bg-indigo-950/25',
  },
] as const;

export function getAccelerateTierMeta(
  tier: AccelerateTierNumber | number
): AccelerateTierDefinition {
  return (
    ACCELERATE_TIERS.find((item) => item.tier === tier) ?? ACCELERATE_TIERS[0]
  );
}

export function resolveStudentLearningTrack(
  student: Pick<StudentRecord, 'learningTrack' | 'learningMode'> | null | undefined
): LearningTrack {
  if (student?.learningTrack === 'accelerate-vip') return 'accelerate-vip';
  if (student?.learningTrack === 'accelerate') return 'accelerate';
  if (student?.learningTrack === 'regular') return 'regular';
  if (student?.learningMode === 'vip') return 'accelerate-vip';
  return 'regular';
}

export function normalizeAccelerateProgress(
  student: Pick<StudentRecord, 'accelerateProgress'> | null | undefined
): AccelerateStudentProgress {
  const raw = student?.accelerateProgress;
  const tiers = raw?.tiers ?? {};
  const provisional: AccelerateStudentProgress = {
    activeTier: 1,
    graduated: false,
    graduatedAt: raw?.graduatedAt,
    updatedAt: raw?.updatedAt,
    tiers,
  };
  const seq = computeSequentialAccelerateState(provisional);
  return {
    activeTier: seq.effectiveActiveTier,
    graduated: seq.isGraduated,
    graduatedAt: seq.isGraduated ? raw?.graduatedAt : undefined,
    updatedAt: raw?.updatedAt,
    tiers,
  };
}

export interface AccelerateSummaryStats {
  activeTier: AccelerateTierNumber;
  passedCount: number;
  submittedCount: number;
  needsRevisionCount: number;
  earnedCertificates: AccelerateTierNumber[];
  averageScorePct: number;
  isGraduated: boolean;
}

export function computeAccelerateSummary(
  student: Pick<StudentRecord, 'accelerateProgress'> | null | undefined
): AccelerateSummaryStats {
  const progress = normalizeAccelerateProgress(student);
  const seq = computeSequentialAccelerateState(progress);
  let submittedCount = 0;
  let needsRevisionCount = 0;
  let scoreSum = 0;
  let scoreCount = 0;

  for (const def of ACCELERATE_TIERS) {
    const sub = progress.tiers[def.tier];
    if (!sub) continue;
    if (sub.status === 'submitted' || sub.revisionStatus === 'submitted') {
      submittedCount += 1;
    }
    if (sub.status === 'needs_revision') {
      needsRevisionCount += 1;
    }
    if (typeof sub.score === 'number' && !Number.isNaN(sub.score)) {
      scoreSum += sub.score;
      scoreCount += 1;
    }
  }

  return {
    activeTier: seq.effectiveActiveTier,
    passedCount: seq.passedTiers.length,
    submittedCount,
    needsRevisionCount,
    earnedCertificates: seq.passedTiers,
    averageScorePct: scoreCount > 0 ? Math.round(scoreSum / scoreCount) : 0,
    isGraduated: seq.isGraduated,
  };
}

/**
 * Converts an Accelerate Tier definition into a CurriculumLevel shape so
 * existing certificate canvas generator (`renderCertificateCanvas`) can render
 * crisp, official certificates for Tiers 1..4 without duplicating canvas logic.
 */
export function accelerateTierToCertificateLevelMeta(
  def: AccelerateTierDefinition
): CurriculumLevel {
  return {
    level: def.tier,
    id: `accelerate-tier-${def.tier}`,
    year: 1,
    semester: 1,
    semesterTag: `Accelerate Fast-Track · ${def.code}`,
    sessionCount: 4,
    title: def.title,
    summarySkill: def.subtitle,
    targetCheckpoint: `${def.examGoal} (Passing ≥ ${PASSING_SCORE_THRESHOLD}%)`,
    badgeTitle: def.certificateTitle,
    badgeSubtitle: def.certificateSubtitle,
    unlockedSkills: def.criteria.map((c) => c.title),
    toolName: def.workspaceTools.join(' · '),
    practiceSteps: def.criteria.map((c, idx) => `${def.code}-U${idx + 1}: ${c.title}`),
    practiceUrl: def.primaryAppUrl,
  };
}

export function isTierUnlockedForStudent(
  tier: AccelerateTierNumber,
  progress: AccelerateStudentProgress
): boolean {
  if (tier === 1) return true;
  const seq = computeSequentialAccelerateState(progress);
  return seq.passedTiers.includes((tier - 1) as AccelerateTierNumber);
}
