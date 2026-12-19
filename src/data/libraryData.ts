import { DigitalBookItem, DigitalBookMenu, DigitalLibraryItem } from '../types/lms';

export const DIGITAL_LIBRARY_ITEMS: DigitalLibraryItem[] = [
  {
    id: 'lib-l0-1',
    level: 0,
    category: 'Materi Lab',
    title: '01 · Informatika vs Skill Digital & Siklus Input-Proses-Output',
    description:
      'Memahami perbedaan cara kerja logika komputer, berpikir komputasional (Dekomposisi, Pola, Abstraksi, Algoritma), serta postur ergonomis Home Row.',
    toolName: 'Fondasi Informatika & Mengetik',
    contentOrPrompt:
      '4 Pilar Berpikir Komputasional:\n1. Dekomposisi: Memecah masalah besar menjadi langkah-langkah kecil.\n2. Pengenalan Pola: Menemukan kesamaan agar pekerjaan berulang lebih cepat.\n3. Abstraksi: Mengambil inti informasi penting dan mengabaikan gangguan.\n4. Algoritma: Urutan langkah presisi dari awal hingga hasil akhir.',
  },
  {
    id: 'lib-l1-1',
    level: 1,
    category: 'Materi Lab',
    title: '02 · Manajemen File, Shortcut Produktivitas & Kesiapan Cetak PDF',
    description:
      'Navigasi Windows (Win+E, Alt+Tab, Win+Shift+S, Ctrl+Shift+N), hierarki folder kerja standar ISO, kompresi arsip ZIP, dan tata letak A4/F4 siap cetak.',
    toolName: 'OS Windows & Arsip File',
    contentOrPrompt:
      'Format Penamaan File Standar Kantor:\nYYYYMMDD_Kategori_DeskripsiSingkat_Versi.ext\nContoh: 20261210_Laporan_Absensi_Batch1_v1.pdf\n\nShortcut Wajib:\n- Win + E: Buka File Explorer\n- Alt + Tab: Pindah Jendela\n- Ctrl + Shift + N: Folder Baru\n- Win + Shift + S: Screenshot Area Layar',
  },
  {
    id: 'lib-l2-1',
    level: 2,
    category: 'Materi Lab',
    title: '03 · Keamanan Akun Google, 2FA, Etika Gmail & Hak Akses Drive',
    description:
      'Mengaktifkan 2-Step Verification (2FA), etika penulisan email resmi (To/Cc/Bcc), serta pengelolaan hak akses berbagi file Viewer, Commenter, dan Editor.',
    toolName: 'Keamanan Digital & Cloud',
    contentOrPrompt:
      'Aturan Berbagi Google Drive Aman:\n- Jangan langsung membuka "Anyone with the link = Editor" untuk file penting.\n- Gunakan "Restricted" dan masukkan email spesifik mentor/rekan.\n- Cek ulang Security Checkup di myaccount.google.com setiap bulan.',
    externalUrl: 'https://myaccount.google.com/security-checkup',
  },
  {
    id: 'lib-l3-1',
    level: 3,
    category: 'Materi Lab',
    title: '04 · Administrasi Perkantoran: Surat Resmi Ber-Kop, E-Sign & Logika Sheet',
    description:
      'Standar kop surat instansi lengkap dengan tanda tangan/E-Sign dan tabel border di Google Docs, serta rumus pengolahan data dasar di Google Sheets.',
    toolName: 'Docs & Spreadsheet Admin',
    contentOrPrompt:
      'Checklist Dokumen & Rumus Administrasi:\n- Surat Resmi: Kop instansi rapi, nomor/perihal, isi tabel border jelas, penutup & E-Sign.\n- Rumus Logika Inti: =SUM(C2:C20), =AVERAGE(C2:C20), =COUNTIF(D2:D20, "Lulus"), =IF(E2>=90, "Lulus", "Perbaikan").',
    externalUrl: 'https://docs.google.com/spreadsheets/',
  },
  {
    id: 'lib-l4-1',
    level: 4,
    category: 'Materi Lab',
    title: '05 · Data Cleaning & Penyusunan Dashboard Analitik KPI',
    description:
      'Membersihkan data mentah berantakan dengan TRIM, PROPER, CLEAN, memisahkan kolom teks, lalu merangkum menjadi Pivot Table, Slicer, dan Scorecard KPI.',
    toolName: 'Data Analytics & Dashboard',
    contentOrPrompt:
      'Alur Data Cleaning & Lookup:\n=PROPER(TRIM(A2))\n=XLOOKUP(B2, Master!A:A, Master!C:C, "Tidak Ditemukan")\n=QUERY(Data!A1:F100, "SELECT B, SUM(F) WHERE F > 0 GROUP BY B ORDER BY SUM(F) DESC", 1)',
    externalUrl: 'https://docs.google.com/spreadsheets/',
  },
  {
    id: 'lib-l5-1',
    level: 5,
    category: 'Materi Lab',
    title: '06 · Kolaborasi AI Kritis: Formula RCTF & Verifikasi Fakta',
    description:
      'Merancang perintah AI berbasis Role, Context, Task, Format beserta prosedur verifikasi silang agar hasil kerja bebas halusinasi dan tetap akurat.',
    toolName: 'Kolaborasi AI Kritis',
    contentOrPrompt:
      'Kerangka Prompt RCTF:\n[Role] Tentukan peran ahli yang dibutuhkan.\n[Context] Jelaskan data/situasi nyata yang sedang dikerjakan.\n[Task] Sebutkan langkah atau output spesifik yang diinginkan.\n[Format] Minta format akhir (tabel, checklist, rumus, atau naskah).',
  },
  {
    id: 'lib-l6-1',
    level: 6,
    category: 'Materi Lab',
    title: '07 · Desain Komunikasi Visual C-R-A-P & Hierarki Slide Presentasi',
    description:
      'Menerapkan prinsip Contrast, Repetition, Alignment, dan Proximity pada poster infografis, laporan visual, dan deck presentasi profesional.',
    toolName: 'Desain Visual & Presentasi',
    contentOrPrompt:
      'Prinsip C-R-A-P:\n- Contrast: Judul tegas membedakan fokus utama dan isi.\n- Repetition: Warna merek, ikon, dan jarak konsisten di semua slide.\n- Alignment: Semua kotak dan teks sejajar pada garis grid.\n- Proximity: Elemen yang berkaitan saling berdekatan dan diberi ruang napas.',
    externalUrl: 'https://www.canva.com',
  },
  {
    id: 'lib-l7-1',
    level: 7,
    category: 'Materi Lab',
    title: '08 · Vibe Coding Dasar: Merancang Web Interaktif Berbasis Spesifikasi',
    description:
      'Menyusun spesifikasi fitur terstruktur (tampilan, input, logika hitungan, validasi) untuk membangun aplikasi web utilitas dan mengujinya di browser.',
    toolName: 'Vibe Coding Web Builder',
    contentOrPrompt:
      'Aturan Spesifikasi Vibe Coding:\n1. Jelaskan tujuan utama aplikasi dalam 1 kalimat.\n2. Rinci input apa saja yang diisi pengguna dan validasinya.\n3. Jelaskan hasil hitungan/tampilan tabel yang muncul otomatis.\n4. Uji setiap tombol dan tampilan di layar HP maupun desktop.',
  },
  {
    id: 'lib-l8-1',
    level: 8,
    category: 'Materi Lab',
    title: '09 · Otomasi Alur Kerja Digital (Forms → Sheets → Docs PDF → Email)',
    description:
      'Merancang alur kerja otomatis berbasis Trigger → Action dengan Google Apps Script agar pembuatan dokumen PDF dan pengiriman email berjalan tanpa proses manual.',
    toolName: 'Workflow Automation',
    contentOrPrompt:
      'Pola Trigger → Action Otomasi:\n- Trigger: Saat ada kiriman formulir masuk (onFormSubmit).\n- Process: Cek kriteria kelulusan atau status.\n- Action 1: Duplikat template Google Docs & ekspor ke PDF.\n- Action 2: Kirim PDF otomatis via Gmail & catat log terkirim.',
  },
  {
    id: 'lib-l9-1',
    level: 9,
    category: 'Materi Lab',
    title: '10 · Membangun Aplikasi Fungsional & Integrasi Database (Kasir / Stok)',
    description:
      'Merancang aplikasi operasional dengan tabel Master dan Transaksi yang saling terhubung, validasi anti-minus stok, serta System Integration Test.',
    toolName: 'App Builder & Database',
    contentOrPrompt:
      'Komponen Aplikasi Operasional:\n- Tab Master: Data induk (kode unik, harga, stok awal, batas minimum).\n- Tab Transaksi: Input cepat, hitung subtotal/diskon, pembaruan stok otomatis.\n- Validasi: Blokir input negatif atau transaksi melebihi sisa stok.',
  },
  {
    id: 'lib-l10-1',
    level: 10,
    category: 'Materi Lab',
    title: '11 · Capstone Project Tiga Pilar, Uji Pengguna (UAT) & Demo Day',
    description:
      'Menggabungkan database rapi, alur otomasi, dan antarmuka aplikasi menjadi satu solusi nyata siap pakai lengkap dengan lembar UAT dan skrip presentasi 5 menit.',
    toolName: 'Capstone & Demo Day',
    contentOrPrompt:
      'Struktur Presentasi Demo Day (5 Menit):\n1. Latar Belakang Masalah Nyata (30 detik).\n2. Arsitektur Solusi 3 Pilar: Database + Otomasi + UI Aplikasi (60 detik).\n3. Live Demo Input s.d. Laporan Terupdate (2 menit).\n4. Hasil UAT & Dampak Efisiensi Waktu Kerja (60 detik).',
  },
];

export const BOOK_MENU_STATIC_COUNTS: Record<DigitalBookMenu, number> = {
  sd: 67,
  smp: 43,
  sma: 73,
  umum: 10,
};

export function inferBookMenuFromGradeClass(
  gradeClass?: string
): DigitalBookMenu {
  const raw = (gradeClass ?? '').trim().toLowerCase();
  if (!raw) return 'sd';
  if (/\bsma\b|\bsmk\b|\bma\b|\bmak\b|kelas\s*(10|11|12)\b|\b(10|11|12)[a-z]?\b|\b(x|xi|xii)\b/.test(raw)) {
    return 'sma';
  }
  if (/\bsmp\b|\bmts\b|kelas\s*(7|8|9)\b|\b[789][a-z]?\b|\b(vii|viii|ix)\b/.test(raw)) {
    return 'smp';
  }
  if (/\bsd\b|\bmi\b|kelas\s*[1-6]\b|\b[1-6][a-z]?\b/.test(raw)) {
    return 'sd';
  }
  return 'sd';
}

// Katalog buku paket lengkap (SD/MI, SMP/MTs, SMA/MA, Umum) dimuat lazy dari
// /public/books-catalog/{sd,smp,sma,umum}.json agar bundle utama ringan & 0 read Firestore.
export const INITIAL_DIGITAL_BOOKS: DigitalBookItem[] = [];
