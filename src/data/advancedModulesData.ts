import {
  PER_CODE_MANDATORY_CHECK,
  SESSION_RULE_BY_CODE,
} from './advancedSessionRegistry';
import { IDS_SYLLABUS_SESSIONS } from './idsSyllabusData';

/**
 * Spesifikasi & Perangkat Lab Interaktif untuk Level 4–10 (M49–M144 + Project Lanjutan).
 * Menggantikan modal upload generik dengan ruang praktik terstruktur setara Level 0–3.
 */

export type AdvancedStudioKind =
  | 'data-analytics'
  | 'ai-rctf'
  | 'visual-crap'
  | 'vibe-prd'
  | 'workflow-automation'
  | 'db-app-builder'
  | 'capstone-3pillar';

export interface AdvancedResourceSnippet {
  label: string;
  description: string;
  content: string;
}

export interface AdvancedProjectMilestone {
  id: string;
  label: string;
  hint: string;
  placeholder: string;
}

export interface AdvancedLevelKit {
  level: number;
  studioKind: AdvancedStudioKind;
  studioTitle: string;
  studioSubtitle: string;
  primaryAppUrl: string;
  primaryAppLabel: string;
  secondaryAppUrl?: string;
  secondaryAppLabel?: string;
  minTypingWpm: number;
  verificationChecklist: string[];
  copyResources: AdvancedResourceSnippet[];
  projectMilestones: AdvancedProjectMilestone[];
}

export const ADVANCED_LEVEL_KITS: Record<number, AdvancedLevelKit> = {
  4: {
    level: 4,
    studioKind: 'data-analytics',
    studioTitle: 'Lab Studio L4 · Data Cleaning, Pivot & Dashboard KPI',
    studioSubtitle:
      'Salin dataset kotor mentah ke Google Sheets, bersihkan dengan rumus teks & tanggal, lalu rangkai Pivot Table, Calculated Field, XLOOKUP/QUERY & Slicer.',
    primaryAppUrl: 'https://docs.google.com/spreadsheets/',
    primaryAppLabel: 'Buka Google Sheets Analytics',
    minTypingWpm: 25,
    verificationChecklist: [
      'Sheet Data_Mentah dan Data_Bersih terpisah rapi tanpa mengubah data asli.',
      'Semua sel teks kotor sudah dirapikan dengan =PROPER(TRIM(...)) / SPLIT & format angka bersih.',
      'Grafik/Pivot/QUERY atau Scorecard KPI terhubung dinamis dan nilai sudah diverifikasi.',
    ],
    copyResources: [
      {
        label: 'Dataset Kotor Transaksi (Tempel ke A1 Google Sheets)',
        description:
          'Berisi 10 baris contoh data spasi liar, huruf acak, harga teks, dan tanggal untuk langsung dibersihkan & dibuat Pivot.',
        content: [
          'ID_Trx\tTanggal\tNama_Pelanggan\tKode_Produk\tKategori_Modal\tQty\tHarga_Satuan\tStatus',
          'TRX01\t2026-10-01\t  andi   pratama \tPRD-01\telektronik|180000\t2\t250000\tlunas',
          'TRX02\t2026-10-02\tSITI   RAHMA\tPRD-02\tAlat Tulis|12000\t5\t20000\tLUNAS',
          'TRX03\t2026-10-03\tbudi santoso  \tPRD-01\tELEKTRONIK|180000\t1\t250000\tPending',
          'TRX04\t2026-10-04\t  citra DEWI\tPRD-03\tBuku Paket|45000\t4\t65000\tLunas',
          'TRX05\t2026-10-05\tdimas   WIJAYA \tPRD-02\tALAT TULIS|12000\t10\t20000\tlunas',
          'TRX06\t2026-10-07\t  eka putri\tPRD-04\tAksesoris|30000\t3\t55000\tPending',
          'TRX07\t2026-10-09\tFARHAN ALIIF \tPRD-01\telektronik|180000\t2\t250000\tLunas',
          'TRX08\t2026-10-10\t  gina  nafsi\tPRD-03\tBuku Paket|45000\t3\t65000\tLunas',
        ].join('\n'),
      },
      {
        label: 'Paket Rumus Cleaning, XLOOKUP & QUERY (Siap Salin)',
        description:
          'Gunakan titik koma (;) jika Google Sheets memakai Locale Indonesia, atau koma (,) untuk Locale English.',
        content: [
          '1. Rapikan Nama   : =PROPER(TRIM(CLEAN(C2)))',
          '2. Pecah Kategori : =SPLIT(E2; "|")',
          '3. Ekstrak Bulan  : =TEXT(B2; "mmm-yyyy")',
          '4. Cari Nama/Harga: =XLOOKUP(D2; Master!A:A; Master!C:C; "Kode Tidak Ada")',
          '5. Rekap SQL QUERY: =QUERY(A1:H9; "SELECT C, SUM(F), SUM(G) WHERE H=\'Lunas\' GROUP BY C ORDER BY SUM(G) DESC"; 1)',
        ].join('\n'),
      },
    ],
    projectMilestones: [
      {
        id: 'clean_sheet',
        label: 'Sheet Data Bersih (TRIM/PROPER/SPLIT)',
        hint: 'Catat rumus cleaning utama yang dipakai di Sheet Data Bersih (minimal 50 baris).',
        placeholder:
          'Contoh: Memakai =PROPER(TRIM(C2)) untuk nama, =SPLIT(E2,"|") untuk kategori & modal, dan menghapus 3 baris duplikat...',
      },
      {
        id: 'pivot_slicer',
        label: 'Pivot Table, Calculated Field & Slicer KPI',
        hint: 'Jelaskan metrik KPI apa saja yang tampil di Dashboard & filter Slicer apa yang aktif.',
        placeholder:
          'Contoh: Pivot Omzet & Margin Laba per kategori + Scorecard Total Omzet + Grafik Tren Bulanan + Slicer Status & Kategori...',
      },
      {
        id: 'business_insight',
        label: 'Ringkasan Insight Bisnis 1 Halaman',
        hint: 'Tulis minimal 2 temuan nyata dari Dashboard beserta rekomendasi tindakannya.',
        placeholder:
          'Contoh: Kategori Elektronik menyumbang 62% omzet tetapi Alat Tulis memiliki margin terbesar; perlu bundel promo akhir bulan...',
      },
    ],
  },

  5: {
    level: 5,
    studioKind: 'ai-rctf',
    studioTitle: 'Lab Studio L5 · Prompt Builder RCTF & Audit Fact-Check',
    studioSubtitle:
      'Susun prompt terstruktur berbasis Role–Context–Task–Format di studio bawah, uji ke AI, lalu audit setiap klaim/angka terhadap sumber asli.',
    primaryAppUrl: 'https://gemini.google.com/',
    primaryAppLabel: 'Buka Google Gemini',
    secondaryAppUrl: 'https://docs.google.com/document/',
    secondaryAppLabel: 'Buka Google Docs Laporan',
    minTypingWpm: 25,
    verificationChecklist: [
      'Prompt memakai minimal 4 komponen RCTF lengkap (Role, Context, Task, Format).',
      'Zero data sensitif (NIK, sandi, nomor HP pribadi, rahasia finansial) dimasukkan ke prompt.',
      'Minimal 3 klaim fakta/angka dari AI sudah dicek silang ke sumber asli & dicatat koreksinya.',
    ],
    copyResources: [
      {
        label: 'Template Tabel Jurnal Fact-Checking (Google Docs / Sheets)',
        description:
          'Salin header tabel audit ke Docs atau Sheets untuk mencatat verifikasi klaim AI vs sumber primer.',
        content: [
          'No\tKlaim / Angka Output AI\tSumber Pembanding Resmi\tStatus Verifikasi\tKoreksi Final Siswa',
          '1\t[Tempel klaim pertama dari AI]\t[Buku Paket / BPS / Portal Resmi]\tSesuai / Perlu Koreksi\t[Ringkasan fakta terverifikasi]',
          '2\t[Tempel angka / tanggal ke-2]\t[Data Mentah Sheets]\tSesuai / Perlu Koreksi\t[Angka hasil hitung manual]',
        ].join('\n'),
      },
      {
        label: 'Template Prompt Aman Anti-Halusinasi',
        description:
          'Instruksi pembatas agar AI tidak mengarang angka di luar konteks data yang kita tempelkan.',
        content:
          'PENTING: Jawab HANYA berdasarkan data terlampir di bawah ini. Jika ada angka atau informasi yang tidak tersedia di data, tulis "[TIDAK TERSEDIA DI DATA]" jangan mengarang.',
      },
    ],
    projectMilestones: [
      {
        id: 'rctf_iterations',
        label: 'Log Iterasi Prompt RCTF (V1 → V2 Final)',
        hint: 'Tuliskan ringkasan bagaimana kamu memperbaiki prompt pertama menjadi prompt V2 yang lebih akurat.',
        placeholder:
          'Contoh: V1 terlalu umum sehingga jawabannya panjang; V2 menambahkan Role Analis + data angka asli + format Tabel 4 kolom...',
      },
      {
        id: 'fact_audit',
        label: 'Audit Verifikasi Fakta & Anti-Halusinasi',
        hint: 'Sebutkan temuan fakta AI yang berhasil diverifikasi atau dikoreksi dengan sumber resmi.',
        placeholder:
          'Contoh: Mengecek 5 klaim AI terhadap dataset asli Sheets & 2 situs resmi; ditemukan 1 perbedaan angka persen yang langsung diperbaiki...',
      },
      {
        id: 'privacy_ethics',
        label: 'Kepatuhan Privasi & Sitasi Karya',
        hint: 'Jelaskan langkah penyamaran data sensitif dan pencantuman sumber rujukan di laporan.',
        placeholder:
          'Contoh: Mengganti nama pelanggan & nomor HP dengan ID anonim sebelum konsultasi Gemini, lalu mencantumkan sumber resmi di catatan kaki...',
      },
    ],
  },

  6: {
    level: 6,
    studioKind: 'visual-crap',
    studioTitle: 'Lab Studio L6 · C-R-A-P & Brand Kit Visual Auditor',
    studioSubtitle:
      'Audit kontras warna (60-30-10), pasangan tipografi, grid alignment, dan struktur 8-slide presentasi 3 menit sebelum mengekspor PNG/PDF.',
    primaryAppUrl: 'https://www.canva.com/',
    primaryAppLabel: 'Buka Canva',
    secondaryAppUrl: 'https://docs.google.com/presentation/',
    secondaryAppLabel: 'Buka Google Slides',
    minTypingWpm: 28,
    verificationChecklist: [
      'Kontras judul vs latar lulus Squint Test (mudah terbaca dari jarak jauh).',
      'Maksimal 2 keluarga font konsisten & proporsi palet 60% Netral – 30% Kartu – 10% Aksen.',
      'Margin kiri/atas konsisten memakai Rulers/Guides dan memiliki ruang napas (Whitespace ≥ 25%).',
    ],
    copyResources: [
      {
        label: 'Kerangka Pitch Deck 8 Slide (Siap Presentasi 3 Menit)',
        description:
          'Salin struktur slide eksekutif (1 pesan inti per slide, ±20 detik per slide) ke Google Slides / Canva.',
        content: [
          'Slide 1 (Cover)     : Judul Tajam + Subjudul Manfaat + Identitas Merek (Palet 60-30-10)',
          'Slide 2 (Masalah)   : 1 Pernyataan Masalah Utama + 1 Angka Dampak Besar',
          'Slide 3 (Audiens)   : Siapa Terbantu & Kondisi Sebelum Solusi',
          'Slide 4 (Solusi)    : Nama Solusi + 3 Pilar Utama (Ikon Konsisten + 5 Kata per Poin)',
          'Slide 5 (Infografis): Visualisasi Data/Grafik Inti Bersih tanpa Teks Bertumpuk',
          'Slide 6 (Demo Karya): Mockup / Screenshot Hasil Poster atau Produk',
          'Slide 7 (Keunggulan): Perbandingan Before vs After dalam Tabel 3 Baris',
          'Slide 8 (Penutup)   : Kesimpulan 1 Kalimat + Call-to-Action & Kontak Aman',
        ].join('\n'),
      },
    ],
    projectMilestones: [
      {
        id: 'brand_kit',
        label: 'Identitas Brand Kit (Palet 60-30-10 & 2 Font)',
        hint: 'Catat kode warna Hex utama, warna aksen, dan pasangan font yang dipakai di poster & slide.',
        placeholder:
          'Contoh: 60% #F8FAFC (Slate), 30% #1E293B (Navy), 10% #C81E1E (Aksen Merah); Font Heading: Poppins Bold, Body: Inter Regular...',
      },
      {
        id: 'infographic_crap',
        label: 'Infografis Data Berstandar C-R-A-P',
        hint: 'Jelaskan bagaimana Contrast, Repetition, Alignment, dan Proximity diterapkan di infografismu.',
        placeholder:
          'Contoh: Grid 2 kolom sejajar, 4 kartu bernomor urut dengan jarak padding seragam 24px, angka KPI utama font 48pt kontras tinggi...',
      },
      {
        id: 'pitch_deck_3m',
        label: 'Pitch Deck 8 Slide & Uji Penyampaian 3 Menit',
        hint: 'Catat durasi gladi bersih presentasi 8 slide beserta tautan Canva/Slides publik.',
        placeholder:
          'Contoh: 8 slide rasio 16:9 selesai diekspor & diuji presentasi selama 2 menit 48 detik tanpa membaca paragraf panjang...',
      },
    ],
  },

  7: {
    level: 7,
    studioKind: 'vibe-prd',
    studioTitle: 'Lab Studio L7 · PRD Compiler & Bug-Report Vibe Coding',
    studioSubtitle:
      'Rancang spesifikasi PRD berbahasa alami (Tujuan → Input → Logika Hitung/Filter → Responsif Desktop & HP) untuk membangun web app interaktif tanpa kode manual.',
    primaryAppUrl: 'https://aistudio.google.com/',
    primaryAppLabel: 'Buka AI Studio / Vibe Builder',
    secondaryAppUrl: 'https://codepen.io/pen/',
    secondaryAppLabel: 'Uji Preview HTML/App',
    minTypingWpm: 28,
    verificationChecklist: [
      'Dokumen PRD memuat Input Pengguna, Validasi (anti-minus/kosong), Output Langsung, dan Tata Letak HP.',
      'Semua tombol interaktif, hitungan, atau filter sudah dicoba di browser tanpa error merah di Console (F12).',
      'Tampilan sudah dicek lewat Device Toolbar (Ctrl+Shift+M) agar rapi di HP (375px) & Desktop.',
    ],
    copyResources: [
      {
        label: 'Template Prompt Laporan Bug & Iterasi UI ke AI',
        description:
          'Gunakan format ini setiap kali menemukan bug atau ingin menyempurnakan tampilan web hasil Vibe Coding.',
        content: [
          'KONTEKS: Pertahankan struktur & tampilan lain yang sudah berfungsi baik.',
          'MASALAH / GEJALA: Saat saya menekan tombol [NAMA TOMBOL] dengan input [CONTOH INPUT], yang muncul justru [HASIL SALAH / PESAN CONSOLE].',
          'PERILAKU SEHARUSNYA: Seharusnya aplikasi memvalidasi [ATURAN] lalu menampilkan [HASIL BENAR] tanpa error Console.',
          'PERBAIKAN UI MOBILE: Pastikan di layar lebar 375px kartu tersusun 1 kolom tanpa scroll ke samping.',
        ].join('\n'),
      },
    ],
    projectMilestones: [
      {
        id: 'prd_spec',
        label: 'Dokumen Spesifikasi Fitur (PRD Bahasa Alami)',
        hint: 'Tuliskan ringkasan nama aplikasi, target pengguna, input utama, dan logika hitungan/filternya.',
        placeholder:
          'Contoh: Kalkulator HPP & Harga Jual UMKM — Input: Biaya Bahan, Kemasan, Margin (%); Output: Modal/Pcs, Harga Jual, Estimasi Laba...',
      },
      {
        id: 'responsive_build',
        label: 'Aplikasi Berjalan di Browser Desktop & HP (375px)',
        hint: 'Cantumkan link preview/hosting atau skenario apa saja yang berhasil dijalankan di web app.',
        placeholder:
          'Contoh: Semua form input berjalan real-time, state tersimpan di localStorage, dan layout rapi di mode Phone (Ctrl+Shift+M)...',
      },
      {
        id: 'bug_iteration',
        label: 'Catatan Pengujian & Perbaikan Bug Mandiri',
        hint: 'Ceritakan minimal 1 bug/edge-case (misal angka negatif atau kosong) yang kamu temukan dan perbaiki via prompt.',
        placeholder:
          'Contoh: Awalnya input qty -3 menghasilkan total negatif dan NaN saat kosong; diperbaiki lewat iterasi prompt validasi >= 1...',
      },
    ],
  },

  8: {
    level: 8,
    studioKind: 'workflow-automation',
    studioTitle: 'Lab Studio L8 · Trigger → Action & Apps Script Kit',
    studioSubtitle:
      'Petakan rantai otomasi Form → Sheets → Template Docs ({{Placeholder}}) → PDF → Gmail lengkap dengan pengecekan status idempotensi, try/catch, dan Log Audit.',
    primaryAppUrl: 'https://script.google.com/',
    primaryAppLabel: 'Buka Google Apps Script',
    secondaryAppUrl: 'https://docs.google.com/forms/',
    secondaryAppLabel: 'Buka Google Forms Trigger',
    minTypingWpm: 30,
    verificationChecklist: [
      'Template Docs asli TIDAK tertimpa langsung — selalu disalin (makeCopy) ke salinan sementara sebelum ekspor PDF.',
      'Kolom Status_Kirim (Idempotensi) dicek agar satu peserta tidak pernah mendapat email ganda.',
      'Blok try { ... } catch (err) mencatat keberhasilan/error ke tab Log_Otomasi tanpa mematikan antrean lain.',
    ],
    copyResources: [
      {
        label: 'Starter Apps Script: Sheet Row → Copy Docs Template → PDF → Gmail + Log',
        description:
          'Tempel ke Extensions → Apps Script lalu ganti ID_TEMPLATE_DOCS & ID_FOLDER_PDF milik Anda.',
        content: [
          'function prosesOtomasiSertifikat() {',
          '  const ss = SpreadsheetApp.getActiveSpreadsheet();',
          '  const dataSheet = ss.getSheetByName("Data_Peserta");',
          '  const logSheet = ss.getSheetByName("Log_Otomasi") || ss.insertSheet("Log_Otomasi");',
          '  const templateId = "GANTI_DENGAN_ID_GOOGLE_DOCS_TEMPLATE";',
          '  const folderPdf = DriveApp.getFolderById("GANTI_DENGAN_ID_FOLDER_DRIVE");',
          '  const rows = dataSheet.getDataRange().getValues();',
          '',
          '  for (let i = 1; i < rows.length; i++) {',
          '    const [timestamp, nama, email, skor, status] = rows[i];',
          '    if (status === "TERKIRIM" || Number(skor) < 90) continue;',
          '    try {',
          '      if (!String(email).includes("@")) throw new Error("Email tidak valid: " + email);',
          '      const copyFile = DriveApp.getFileById(templateId).makeCopy("Sertifikat_" + nama, folderPdf);',
          '      const doc = DocumentApp.openById(copyFile.getId());',
          '      const body = doc.getBody();',
          '      body.replaceText("{{NAMA_PESERTA}}", String(nama));',
          '      body.replaceText("{{SKOR}}", String(skor));',
          '      doc.saveAndClose();',
          '      const pdfBlob = copyFile.getAs(MimeType.PDF).setName("Sertifikat_" + nama + ".pdf");',
          '      MailApp.sendEmail({ to: email, subject: "Sertifikat Resmi - " + nama, body: "Terlampir sertifikat kelulusan Anda.", attachments: [pdfBlob] });',
          '      dataSheet.getRange(i + 1, 5).setValue("TERKIRIM");',
          '      logSheet.appendRow([new Date(), nama, email, "SUKSES", "PDF Terkirim"]);',
          '    } catch (err) {',
          '      dataSheet.getRange(i + 1, 5).setValue("GAGAL_CEK_LOG");',
          '      logSheet.appendRow([new Date(), nama, email, "ERROR", err.message]);',
          '    }',
          '  }',
          '}',
        ].join('\n'),
      },
      {
        label: 'Struktur Header Sheet Data_Peserta & Log_Otomasi',
        description:
          'Salin ke baris 1 tab Data_Peserta agar langsung selaras dengan starter script.',
        content: 'Timestamp\tNama\tEmail\tSkor\tStatus_Kirim',
      },
    ],
    projectMilestones: [
      {
        id: 'trigger_flow',
        label: 'Diagram Alur Logika Trigger → Action Lengkap',
        hint: 'Tuliskan pemicu (On form submit / Time-driven) dan urutan proses hingga email terkirim.',
        placeholder:
          'Contoh: Trigger onFormSubmit -> Cek Skor >= 90 -> makeCopy Template Docs -> replaceText {{Nama}} -> Export PDF -> Gmail -> Tulis Status TERKIRIM...',
      },
      {
        id: 'failsafe_idempotency',
        label: 'Pengujian Fail-Safe (try/catch), Anti-Dobel & Audit Log',
        hint: 'Jelaskan hasil uji baris email salah (tanpa @) & pemeriksaan status TERKIRIM.',
        placeholder:
          'Contoh: Baris ke-3 diisi email tanpa @ -> tercatat GAGAL_CEK_LOG di Log_Otomasi, baris 4 & 5 tetap terkirim sukses tanpa dobel...',
      },
      {
        id: 'simulation_run',
        label: 'Uji Simulasi Min. 5 Data Berhasil (PDF Drive + Email)',
        hint: 'Catat jumlah data simulasi yang sukses menghasilkan file PDF dan bukti email masuk.',
        placeholder:
          'Contoh: 5 dari 5 data simulasi berhasil membuat 5 PDF di Folder Drive dan terkirim otomatis dalam 14 detik...',
      },
    ],
  },

  9: {
    level: 9,
    studioKind: 'db-app-builder',
    studioTitle: 'Lab Studio L9 · Relational Schema & SIT App Matrix',
    studioSubtitle:
      'Rancang relasi tabel Master (Primary Key) dan Transaksi (Foreign Key), bangun aplikasi Kasir/Inventaris/Event CRUD nyata, lalu verifikasi lewat matriks System Integration Test (SIT).',
    primaryAppUrl: 'https://docs.google.com/spreadsheets/',
    primaryAppLabel: 'Buka Backend Database Sheets',
    secondaryAppUrl: 'https://aistudio.google.com/',
    secondaryAppLabel: 'Buka App Builder AI',
    minTypingWpm: 32,
    verificationChecklist: [
      'Baris 1 database bersih tanpa merged cells: id_produk unik (PK) terpisah dari tabel transaksi (FK).',
      'Transaksi keluar/kasir memblokir angka minus, stok melebihi sisa, dan double-submit saat loading.',
      'Semua kasus uji SIT (Normal, Stok Habis, Input Minus/Kosong, Print/Nota) dicoba & berstatus PASS.',
    ],
    copyResources: [
      {
        label: 'Skema Header Master_Produk & Transaksi_Kasir (Sheets DB)',
        description:
          'Siapkan dua tab terpisah di Google Sheets tanpa merged cells pada header.',
        content: [
          '=== TAB 1: Master_Produk (Primary Key: id_produk) ===',
          'id_produk\tnama_produk\tkategori\tharga_jual\tstok_saat_ini\tbatas_minimum',
          'PRD-001\tBuku Tulis Sinar 58\tATK\t6500\t24\t5',
          'PRD-002\tPulpen Gel Hitam 0.5\tATK\t4000\t4\t5',
          'PRD-003\tFlashdisk 32GB USB3\tElektronik\t75000\t12\t3',
          '',
          '=== TAB 2: Transaksi_Log (Foreign Key: id_produk) ===',
          'id_trx\ttanggal\tid_produk\tqty_keluar\tdiskon_rp\ttotal_bayar\tkasir',
          'TRX-20261219-01\t2026-12-19 10:15\tPRD-001\t2\t0\t13000\tSiti',
        ].join('\n'),
      },
      {
        label: 'Matriks System Integration Test (SIT) — Siap Tempel',
        description:
          'Gunakan 5 skenario wajib ini untuk menguji aplikasi Kasir / Inventaris sebelum rilis.',
        content: [
          'Kode_SIT\tSkenario Uji\tInput Uji\tHasil Diharapkan\tStatus',
          'SIT-01\tTransaksi Normal\tQty=2, Bayar>=Total\tNota tercetak & stok berkurang 2 di Master\tPASS / FAIL',
          'SIT-02\tMelebihi Sisa Stok\tStok=4, Qty=10\tDitolak dengan peringatan Stok Tidak Cukup\tPASS / FAIL',
          'SIT-03\tInput Negatif/Kosong\tQty=-1 atau ""\tForm menolak proses & tidak menulis ke DB\tPASS / FAIL',
          'SIT-04\tKlik Simpan 2x Cepat\tDouble-click tombol\tTombol terkunci loading; hanya 1 baris tersimpan\tPASS / FAIL',
          'SIT-05\tAlarm Stok Minimum\tStok sisa <= 5\tLencana merah "Stok Menipis" tampil otomatis\tPASS / FAIL',
        ].join('\n'),
      },
    ],
    projectMilestones: [
      {
        id: 'relational_db',
        label: 'Skema Tabel Relasional (Master PK + Transaksi FK)',
        hint: 'Tuliskan daftar kolom tabel Master & Transaksi yang saling terhubung di aplikasimu.',
        placeholder:
          'Contoh: Master_Produk (id_produk PK, nama, harga, stok, min_stok) berelasi 1-ke-banyak ke Transaksi_Kasir (id_trx, id_produk FK, qty, total)...',
      },
      {
        id: 'crud_app',
        label: 'Aplikasi Kerja Fungsional CRUD & Guard Validasi',
        hint: 'Jelaskan modul apa saja yang berjalan (Kasir/Mutasi Stok/Event Presensi) & validasinya.',
        placeholder:
          'Contoh: Aplikasi Kasir & Stok lengkap dengan pencarian barcode/kode, hitung diskon & kembalian otomatis, cetak struk digital, dan blokir stok minus...',
      },
      {
        id: 'sit_user_guide',
        label: 'Hasil Uji SIT Lengkap & Panduan Pengguna (User Guide)',
        hint: 'Laporkan hasil kelulusan skenario SIT-01 s.d. SIT-05 serta link User Guide.',
        placeholder:
          'Contoh: 5 dari 5 skenario SIT berstatus PASS setelah menambahkan loading lock pada tombol Bayar; User Guide 3 halaman tersedia di Docs...',
      },
    ],
  },

  10: {
    level: 10,
    studioKind: 'capstone-3pillar',
    studioTitle: 'Lab Studio L10 · Capstone 3 Pilar, UAT & Demo Day Kit',
    studioSubtitle:
      'Satukan Database + Otomasi Cloud + Vibe Coding App untuk klien nyata, ukur dampak Before vs After via UAT, lalu latih skrip Graduation Demo Day 5 menit.',
    primaryAppUrl: 'https://docs.google.com/document/',
    primaryAppLabel: 'Buka Dokumen Proposal & UAT',
    secondaryAppUrl: 'https://docs.google.com/presentation/',
    secondaryAppLabel: 'Buka Slide Demo Day',
    minTypingWpm: 35,
    verificationChecklist: [
      'Ketiga Pilar (Database & Dashboard, Workflow Automation, Web App Vibe Coding) aktif dan sinkron end-to-end.',
      'User Acceptance Test (UAT) sudah dijalankan bersama klien/pengguna nyata dengan bukti metrik Before vs After.',
      'Dokumentasi Teknis, User Guide, Video Demo 2–3 Menit & Slide Demo Day cadangan sudah siap tayang.',
    ],
    copyResources: [
      {
        label: 'Template Lembar UAT Klien & Pengukuran Dampak (Before vs After)',
        description:
          'Salin ke Google Docs / Sheets saat melakukan uji coba langsung bersama pemilik UMKM / guru / pengurus klien.',
        content: [
          '=== LEMBAR USER ACCEPTANCE TEST (UAT) CAPSTONE IDS LAB ===',
          'Nama Proyek & Klien : [Contoh: Sistem Kasir & Stok Otomatis Warung Maju Jaya]',
          'Penguji (Klien)      : [Nama & Peran Pengguna Nyata]',
          '',
          'No\tTugas Skenario UAT\tBerhasil Mandiri? (Ya/Perlu Bantu)\tWaktu Proses\tCatatan Klien',
          '1\tInput produk baru & cek Master DB\tYa\t...\t...',
          '2\tCatat 3 transaksi / pendaftar & terbit PDF/Struk\tYa\t...\t...',
          '3\tBaca Dashboard KPI & Filter Slicer\tYa\t...\t...',
          '',
          'METRIK DAMPAK: Sebelum Sistem = [misal 45 menit/hari rekap manual] -> Sesudah Sistem = [misal < 3 menit otomatis + 0 salah hitung].',
        ].join('\n'),
      },
      {
        label: 'Struktur Skrip Presentasi Graduation Demo Day (5 Menit)',
        description:
          'Rangkaian alur presentasi puncak untuk 144 pertemuan (Tiga Tahun IDS Lab).',
        content: [
          '[00:00–00:45] HOOK & MASALAH KLIEN: Siapa klien nyata Anda, proses lama apa yang lambat/rawan salah, dan hasil User Research.',
          '[00:45–01:45] ARSITEKTUR TIGA PILAR: Tunjukkan diagram koneksi (1) DB & Dashboard KPI -> (2) Otomasi Trigger PDF/Email -> (3) Web App UI.',
          '[01:45–03:30] LIVE DEMO END-TO-END: Masukkan 1 data nyata di Web App -> Buktikan masuk DB -> Dashboard berubah -> PDF/Notifikasi terbit!',
          '[03:30–04:30] HASIL UAT & DAMPAK: Tampilkan tabel UAT klien + penurunan waktu/error Before vs After + perbaikan yang dilakukan dari feedback.',
          '[04:30–05:00] PENUTUP & PORTOFOLIO 3 TAHUN: Rangkum perjalanan Level 0–10 dan buka sesi Tanya Jawab Juri.',
        ].join('\n'),
      },
    ],
    projectMilestones: [
      {
        id: 'proposal_pillars',
        label: 'Proposal Klien & Integrasi Penuh Tiga Pilar IDS Lab',
        hint: 'Jelaskan nama klien/studi kasus beserta cara kerja ketiga pilar (DB, Otomasi, Web App) yang terhubung.',
        placeholder:
          'Contoh: Klien Koperasi Sekolah — (1) Sheets DB + Dashboard KPI Omzet, (2) Apps Script nota PDF otomatis ke email pembina, (3) Web App Kasir/Stok...',
      },
      {
        id: 'client_uat',
        label: 'Hasil User Acceptance Test (UAT) & Iterasi Umpan Balik',
        hint: 'Tuliskan metrik efisiensi Before vs After hasil UAT klien serta 1 perbaikan yang dilakukan.',
        placeholder:
          'Contoh: Diuji langsung oleh bendahara koperasi: waktu rekap harian turun dari 40 menit menjadi 2 menit; tombol cetak nota diperbesar sesuai masukan...',
      },
      {
        id: 'demo_day_pack',
        label: 'Slide Demo Day, Video Demo & Portofolio Lengkap 3 Tahun',
        hint: 'Cantumkan ringkasan atau tautan Video Demo (2–3 menit), Slide Demo Day, & Dokumentasi Teknis.',
        placeholder:
          'Contoh: Video demo 2m45s di Drive + Deck 10 slide + Dokumentasi Teknis & User Guide lengkap + Portofolio karya Level 0–10 siap presentasi...',
      },
    ],
  },
};

export function getAdvancedLevelKit(level: number): AdvancedLevelKit | null {
  return ADVANCED_LEVEL_KITS[level] ?? null;
}

export interface AdvancedSessionLabSpec {
  code: string;
  level: number;
  meetingNumber: number;
  title: string;
  focusTag: string;
  appUrl: string;
  appLabel: string;
  guidedSteps: string[];
  copySnippetTitle: string;
  copySnippet: string;
  selfChecks: string[];
}

const SYLLABUS_META_BY_CODE = Object.fromEntries(
  IDS_SYLLABUS_SESSIONS.map((s) => [s.code, s])
);

export function getAdvancedSessionLabSpec(params: {
  level: number;
  meetingNumber: number;
  code: string;
  title: string;
  practiceGuide: string;
  outputTarget: string;
}): AdvancedSessionLabSpec | null {
  const { level, meetingNumber, code, title, practiceGuide, outputTarget } = params;
  const kit = getAdvancedLevelKit(level);
  const rule = SESSION_RULE_BY_CODE[code];
  const syllabusEntry = SYLLABUS_META_BY_CODE[code];
  if (
    !kit ||
    !rule ||
    !syllabusEntry ||
    syllabusEntry.level !== level ||
    syllabusEntry.meetingNumber !== meetingNumber
  ) {
    return null;
  }

  const primaryCheck = PER_CODE_MANDATORY_CHECK[code] ?? rule.check;
  const secondaryCheck =
    rule.secondCheck ??
    kit.verificationChecklist[0] ??
    'Hasil praktik tersimpan rapi dan dapat diakses Mentor.';

  return {
    code,
    level,
    meetingNumber,
    title,
    focusTag: rule.focusTag,
    appUrl: rule.appUrl ?? kit.primaryAppUrl,
    appLabel: rule.appLabel ?? kit.primaryAppLabel,
    guidedSteps: [
      `Misi Inti (${code}): ${practiceGuide}.`,
      rule.extraStep,
      `Target Karya: Pastikan "${outputTarget}" sudah diuji tanpa error sebelum mengambil screenshot/tautan bukti.`,
    ],
    copySnippetTitle: rule.snippetTitle,
    copySnippet: rule.snippet,
    selfChecks: [primaryCheck, secondaryCheck],
  };
}
