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
  {
    id: 'lib-l4-2',
    level: 4,
    category: 'Template Latihan',
    title: 'Panduan Audit Kualitas Data & Arsitektur 4-Tab Dashboard',
    description:
      'Standar pemisahan Data_Mentah, Data_Bersih, Pivot_Engine, dan Dashboard KPI lengkap dengan rumus deteksi duplikat COUNTIF & Calculated Field.',
    toolName: 'Google Sheets Analytics',
    contentOrPrompt:
      'Arsitektur 4 Tab Wajib Level 4:\n1. Data_Mentah (jangan diubah manual)\n2. Data_Bersih (hasil TRIM/PROPER/SPLIT)\n3. Master_Katalog (untuk XLOOKUP)\n4. Dashboard (Pivot Table + Calculated Field + Scorecard + Slicer)\nDeteksi Duplikat: =COUNTIF($A$2:$A$100; A2) > 1',
    externalUrl: 'https://docs.google.com/spreadsheets/',
  },
  {
    id: 'lib-l5-2',
    level: 5,
    category: 'Bank Prompt AI & Vibe Coding',
    title: 'Protokol Fact-Checking 3 Langkah & Zero-PII Privacy Shield',
    description:
      'Checklist pencegahan kebocoran data pribadi ke layanan AI publik serta template jurnal verifikasi silang terhadap sumber primer.',
    toolName: 'AI Safety & Auditing',
    contentOrPrompt:
      'Aturan Zero-PII:\n- Samarkan NIK, nama lengkap klien, alamat rumah, & sandi sebelum prompt.\n- Tambahkan batas konteks: "Jawab HANYA berdasarkan data terlampir".\n- Catat tiap angka kritis di tabel Audit Fakta [Klaim | Sumber Primer | Status].',
    externalUrl: 'https://gemini.google.com/',
  },
  {
    id: 'lib-l6-2',
    level: 6,
    category: 'Template Latihan',
    title: 'Blueprint Pitch Deck 8 Slide & Standar Squint Test Desain',
    description:
      'Panduan cepat mengaudit proporsi palet 60-30-10, pasangan 2 font, margin guides, serta struktur alur presentasi 3 menit.',
    toolName: 'Canva & Google Slides',
    contentOrPrompt:
      'Squint Test & Pitch Deck L6:\n1. Sipitkan mata melihat slide: apakah judul tetap terbaca jelas?\n2. Maks 2 keluarga font & 4 poin per slide.\n3. Urutan: Cover -> Masalah -> Audiens -> Solusi -> Infografis -> Demo -> Before/After -> CTA.',
    externalUrl: 'https://www.canva.com/',
  },
  {
    id: 'lib-l7-2',
    level: 7,
    category: 'Bank Prompt AI & Vibe Coding',
    title: 'Spec PRD Bahasa Alami & Format Bug Report Console DevTools',
    description:
      'Struktur prompt spesifikasi aplikasi (Input, Validasi, Hitung/Filter, LocalStorage, Mobile 375px) plus templat pelaporan error F12.',
    toolName: 'Vibe Coding Builder',
    contentOrPrompt:
      'Template Laporan Bug ke AI:\n- Kondisi saat ini: [bagian mana yang sudah benar]\n- Gejala bug: Saat klik [X] dengan input [Y], muncul [pesan Console F12]\n- Target perbaikan: Validasi [aturan] & responsif di layar 375px.',
    externalUrl: 'https://aistudio.google.com/',
  },
  {
    id: 'lib-l8-2',
    level: 8,
    category: 'Template Latihan',
    title: 'Pola Aman Google Apps Script: makeCopy, try/catch & Idempotensi',
    description:
      'Best practice mencegah template utama tertimpa, mencegah email terkirim ganda dengan kolom TERKIRIM, dan membaca array batch getValues().',
    toolName: 'Google Apps Script',
    contentOrPrompt:
      'Checklist Wajib Apps Script:\n1. makeCopy() template Docs sebelum replaceText({{Nama}}) -> PDF.\n2. Lewati baris berstatus "TERKIRIM" (Idempotensi).\n3. Bungkus tiap baris dalam try/catch & catat ke Log_Otomasi.\n4. Pakai getValues() batch agar hemat kuota eksekusi.',
    externalUrl: 'https://script.google.com/',
  },
  {
    id: 'lib-l9-2',
    level: 9,
    category: 'Template Latihan',
    title: 'Matriks System Integration Test (SIT) & Skema Relasi PK/FK',
    description:
      '5 skenario pengujian wajib aplikasi Kasir & Stok (Normal, Melebihi Stok, Input Minus, Klik Ganda, Alarm Stok Min) serta aturan header DB.',
    toolName: 'Sheets DB & App Builder',
    contentOrPrompt:
      '5 Kasus Uji SIT Wajib:\n- SIT-01 Transaksi Normal (stok master berkurang)\n- SIT-02 Qty > Sisa Stok (ditolak)\n- SIT-03 Input negatif/kosong (diblokir)\n- SIT-04 Double-click Simpan (in-flight lock)\n- SIT-05 Stok <= Minimum (alarm menyala).',
    externalUrl: 'https://docs.google.com/spreadsheets/',
  },
  {
    id: 'lib-l10-2',
    level: 10,
    category: 'Template Latihan',
    title: 'Template UAT Klien (Before vs After) & Mitigasi Live Demo',
    description:
      'Lembar pengukuran efisiensi waktu kerja klien saat User Acceptance Test serta daftar persiapan anti-gagal untuk pameran karya akhir.',
    toolName: 'Capstone Graduation Kit',
    contentOrPrompt:
      'Paket Siap Demo Day:\n1. Lembar UAT dengan metrik Before vs After (menit kerja & jumlah salah hitung).\n2. Video Demo cadangan 2-3 menit.\n3. Dokumentasi Teknis arsitektur 3 Pilar + User Guide untuk klien.',
    externalUrl: 'https://docs.google.com/presentation/',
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
