export interface SessionRuleTemplate {
  focusTag: string;
  appUrl?: string;
  appLabel?: string;
  extraStep: string;
  snippetTitle: string;
  snippet: string;
  check: string;
  secondCheck?: string;
}

/**
 * Templat aturan praktik spesifik per kompetensi agar bebas duplikasi logika
 * sekaligus stabil terhadap perubahan judul silabus.
 */
const TEMPLATES = {
  // === LEVEL 4 (P49–P60) ===
  l4Cleaning: {
    focusTag: 'Data Cleaning · TRIM/CLEAN/PROPER',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appLabel: 'Buka Google Sheets Cleaning',
    extraStep:
      'Buat tab Data_Bersih di samping Data_Mentah, jalankan =PROPER(TRIM(CLEAN(cell))) pada seluruh 50 baris, bersihkan duplikat beserta alasannya, lalu Paste Values Only.',
    snippetTitle: 'Rumus Standardisasi & Deteksi Duplikat L4',
    snippet: '=PROPER(TRIM(CLEAN(A2)))   |   Duplikat: =COUNTIF($A$2:$A$51; A2)>1',
    check: 'Seluruh 50 baris bebas spasi liar, huruf acak, dan baris duplikat terdokumentasi.',
  },
  l4SplitText: {
    focusTag: 'Atomic Columns · SPLIT & LEFT/MID/RIGHT',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appLabel: 'Buka Google Sheets Split Columns',
    extraStep:
      'Pisahkan kolom gabungan kontak/kode produk menggunakan Data → Split text to columns atau =SPLIT(A2, "|") serta ekstrak awalan/akhiran memakai =LEFT(), =MID(), =RIGHT().',
    snippetTitle: 'Rumus Pecah Kolom Atomik',
    snippet: '=SPLIT(A2; "|")   |   Kode Awal: =LEFT(B2; 3)',
    check: 'Setiap atribut atomik (Nama, Kota, Kode, Nominal) menempati 1 kolom terpisah rapi.',
  },
  l4DateCalc: {
    focusTag: 'Time Analytics · YEAR/MONTH/DATEDIF',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appLabel: 'Buka Google Sheets Date Lab',
    extraStep:
      'Samakan format tanggal tidak konsisten menjadi tipe Date valid (YYYY-MM-DD), ekstrak Kuartal/Bulan memakai =TEXT(B2,"mmm-yyyy"), dan hitung durasi via =DATEDIF(..., TODAY(), "Y").',
    snippetTitle: 'Rumus Tanggal & Kuartal Bisnis',
    snippet: '=TEXT(B2; "mmm-yyyy")   |   ="Q" & ROUNDUP(MONTH(B2)/3; 0)   |   =DATEDIF(B2; TODAY(); "Y")',
    check: 'Tidak ada tanggal terbaca sebagai teks dan kolom periode/kuartal terisi otomatis.',
  },
  l4CondFormat: {
    focusTag: 'Visual Heatmap · Conditional Formatting',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appLabel: 'Buka Google Sheets Heatmap',
    extraStep:
      'Terapkan Format → Conditional formatting (Color scale, penanda duplikat =COUNTIF, dan aturan merah bila omzet = 0 atau di bawah target).',
    snippetTitle: 'Custom Formula Conditional Formatting',
    snippet: 'Di bawah target: =$D2<5000000   |   Duplikat: =COUNTIF($A$2:$A$51; A2)>1',
    check: 'Warna heatmap & penanda target langsung berubah dinamis saat angka di sel diedit.',
  },
  l4PivotBasic: {
    focusTag: 'Pivot Table Multi-Dimensi',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appLabel: 'Buka Google Sheets Pivot Table',
    extraStep:
      'Blok tabel bersih → Insert → Pivot table → taruh Kategori ke Rows, Periode ke Columns, Nominal Omzet ke Values (SUM), lalu cocokkan Grand Total dengan data sumber.',
    snippetTitle: 'Susunan Panel Pivot Table',
    snippet: 'Rows: Kategori Produk | Columns: Bulan | Values: Omzet (SUM) | Bandingkan Grand Total =SUM()',
    check: 'Total angka Pivot cocok 100% dengan tabel data bersih tanpa baris kosong.',
  },
  l4PivotCalc: {
    focusTag: 'Pivot Calculated Field & Kontribusi %',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appLabel: 'Buka Google Sheets Calculated Field',
    extraStep:
      'Tambahkan Calculated Field profitabilitas di Pivot Table (=Omzet-Modal) dan tampilkan kolom persentase kontribusi (% of Grand Total); pastikan margin ditandai tak terdefinisi jika omzet = 0.',
    snippetTitle: 'Formula Calculated Field & Guard Omzet Nol',
    snippet: 'Calculated Field Laba: =Omzet - Modal   |   Margin: =IF(Omzet=0; "Tak terdefinisi"; (Omzet-Modal)/Omzet)',
    check: 'Persentase kontribusi berjumlah 100% dan baris beromzet nol tidak memunculkan error pembagian.',
  },
  l4Charts: {
    focusTag: 'Pemilihan Grafik Bisnis Komunikatif',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appLabel: 'Buka Google Sheets Charts',
    extraStep:
      'Buat 3 jenis grafik berbeda (Line Chart untuk tren waktu, Column/Bar Chart untuk perbandingan kategori, Scorecard untuk angka kunci) dengan judul bermakna & label angka jelas.',
    snippetTitle: 'Aturan Pemilihan Grafik L4',
    snippet: 'Tren Bulanan -> Line Chart | Bandingkan Kategori -> Bar/Column Chart | 1 Angka KPI -> Scorecard',
    check: 'Ketiga grafik memiliki judul aksi, satuan Rupiah/unit jelas, dan bebas label bertumpuk.',
  },
  l4SlicerScorecard: {
    focusTag: 'Interactive Slicer & Scorecard KPI',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appLabel: 'Buka Google Sheets Slicer Dashboard',
    extraStep:
      'Pasang 4 kartu Scorecard KPI di baris atas dan tambahkan Data → Add a slicer (Kategori & Periode), lalu cocokan omzet dan laba pada minimal 3 kombinasi filter.',
    snippetTitle: 'Uji Rekonsiliasi 3 Kondisi Filter Slicer',
    snippet: 'Filter 1: Semua Data | Filter 2: Kategori Tunggal | Filter 3: Bulan/Tahun Tertentu (Cocokkan Omzet & Laba)',
    check: 'Mengklik Slicer langsung menyaring serentak seluruh Scorecard, Pivot, dan grafik dengan total akurat.',
  },
  l4DashboardEval: {
    focusTag: 'Executive One-Page Dashboard & Insight',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appLabel: 'Buka Dashboard Final Level 4',
    extraStep:
      'Rapikan layout 1 halaman layar (hilangkan gridline berlebih, palet seragam), lalu tuliskan Executive Insight berisi minimal 2 temuan angka terverifikasi & rekomendasi tindakan.',
    snippetTitle: 'Checklist Executive Dashboard L4',
    snippet: 'Tanpa Gridlines Berlebih + 4 Scorecard + 2 Grafik + Pivot Slicer + 1 Paragraf Insight Bisnis Terukur',
    check: 'Seluruh angka insight di laporan cocok dengan kondisi filter Dashboard yang diserahkan.',
  },

  // === LEVEL 5 (P61–P72) ===
  l5Concept: {
    focusTag: 'Arsitektur & Batasan AI Generatif',
    appUrl: 'https://gemini.google.com/',
    appLabel: 'Buka Google Gemini',
    extraStep:
      'Bandingkan jawaban mesin pencari web (daftar sumber primer) vs AI generatif (prediksi pola teks), lalu rangkum kapan AI berisiko mengalami halusinasi.',
    snippetTitle: 'Format Perbandingan Search Engine vs AI Generatif',
    snippet: 'Aspek: Sumber Fakta | Cara Kerja | Risiko Halusinasi | Kapan Dipakai',
    check: 'Menjelaskan mengapa AI dapat salah angka/kutipan walaupun bahasanya terlihat meyakinkan.',
  },
  l5CreatePrompt: {
    focusTag: 'Prompting Terstruktur · C-R-E-A-T-E / RCTF',
    appUrl: 'https://gemini.google.com/',
    appLabel: 'Uji Prompt di Gemini',
    extraStep:
      'Bandingkan output Prompt V1 (acak/umum) melawan Prompt V2 yang lengkap memuat Context/Role, Request/Task, Examples/Data, Adjustments, Type of Output (Format) berbasis ringkasan L4.',
    snippetTitle: 'Template Prompt C-R-E-A-T-E / RCTF',
    snippet:
      '[Role/Character] Analis Operasional\n[Context & Request] Data ringkasan L4 tanpa identitas: [TEMPEL DATA]\n[Examples/Adjustment] Rujuk HANYA angka terlampir, jangan mengarang\n[Format/Type] Tabel 3 kolom maksimal 150 kata',
    check: 'Menunjukkan perbedaan nyata kualitas output V1 vs V2 beserta tangkapan layar perbandingan.',
  },
  l5FormulaDebug: {
    focusTag: 'AI Formula Engineering & Debugging Locale',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appLabel: 'Uji Rumus di Google Sheets',
    extraStep:
      'Minta AI merancang 5 rumus kompleks (misal XLOOKUP/SUMIFS/QUERY) dengan menyebutkan posisi kolom persis & pemisah titik koma (;), lalu uji langsung ke Sheets pada 2 baris hitung manual.',
    snippetTitle: 'Prompt Spesifikasi Rumus Sheets Anti-Error',
    snippet:
      'Locale Google Sheets saya Indonesia (pemisah argumen ";"). Kolom A=Tanggal, B=Kategori, C=Omzet. Buatkan rumus SUMIFS & jelaskan cara kerjanya.',
    check: 'Seluruh 5 rumus bebas #ERROR!/#N/A dan hasil cocok saat dihitung manual.',
  },
  l5DocsSummary: {
    focusTag: 'Kurasi Dokumen SOP & Ekstraksi AI',
    appUrl: 'https://docs.google.com/document/',
    appLabel: 'Buka Google Docs Laporan',
    extraStep:
      'Gunakan AI untuk merangkum dokumen panjang / menyusun draf SOP operasional, lalu sunting langsung naskahnya dengan menghilangkan kalimat generik & menambahkan prosedur spesifik tim.',
    snippetTitle: 'Checklist Kurasi Naskah Berbantu AI',
    snippet: 'Hapus Placeholder [Isi Sendiri] + Tambah Data Nyata Tim + Cek Ulang 3 Klaim Ke Sumber Asli',
    check: 'Dokumen final terbaca natural, bebas frasa placeholder kosong, dan konsisten fakta.',
  },
  l5HallucinationAudit: {
    focusTag: 'Deteksi Halusinasi & Fact-Checking 3 Klaim',
    appUrl: 'https://docs.google.com/document/',
    appLabel: 'Buka Lembar Audit Fakta Docs',
    extraStep:
      'Sisipkan 1 klaim angka keliru atau uji jawaban AI terhadap 3 klaim spesifik, periksa masing-masing ke sel sumber asli / portal resmi, lalu dokumentasikan status Benar vs Koreksi.',
    snippetTitle: 'Tabel Audit Fakta Wajib L5',
    snippet: 'No\tKlaim Output AI\tSel / Sumber Asli Pembanding\tStatus (Sesuai / Keliru)\tKoreksi Final',
    check: 'Minimal 3 klaim (termasuk minimal 1 kesalahan yang sengaja/berhasil ditemukan) dikoreksi berbasis bukti sumber.',
  },
  l5PrivacyZeroPii: {
    focusTag: 'SOP Keamanan Data Pribadi (Zero-PII)',
    appUrl: 'https://docs.google.com/document/',
    appLabel: 'Buka SOP Zero-PII Docs',
    extraStep:
      'Susun SOP penyamaran data sensitif (NIK, nama lengkap klien, nomor HP, alamat, sandi) menjadi ID samaran sebelum berdiskusi dengan layanan AI.',
    snippetTitle: 'Aturan Anonimisasi Prompt Zero-PII',
    snippet: 'Nama Asli -> ID Samaran (CLN-01) | Alamat/HP -> [DIHAPUS] | Kata Sandi/NIK -> DILARANG MASUK PROMPT',
    check: 'SOP memuat daftar data pribadi yang dilarang diunggah ke AI beserta contoh penyamaran ID/kolom aman.',
    secondCheck: 'Menyertakan bukti prompt uji aman bebas identitas pribadi nyata (Zero-PII).',
  },
  l5PhishingForensics: {
    focusTag: 'Forensik Phishing, Scam & Deepfake',
    appUrl: 'https://docs.google.com/document/',
    appLabel: 'Buka Lembar Forensik Phishing',
    extraStep:
      'Periksa 5 contoh pesan chat/email mencurigakan atau klaim deepfake, tandai red-flag pengirim/tautan palsu, dan tulis prosedur verifikasi keluar jalur.',
    snippetTitle: 'Checklist Forensik 5 Pesan Mencurigakan',
    snippet: 'No | Jenis Pesan | Red Flag Pengirim/Link | Tindakan Verifikasi Resmi Terpisah',
    check: 'Analisis forensik 5 contoh pesan mencurigakan mencantumkan indikator red-flag dan langkah verifikasi keluar jalur.',
    secondCheck: 'Setiap kasus memberi solusi konfirmasi lewat saluran resmi terpisah tanpa mengklik link asing.',
  },
  l5CopyrightAttribution: {
    focusTag: 'Hak Cipta Digital, Lisensi Aset & Atribusi AI',
    appUrl: 'https://docs.google.com/document/',
    appLabel: 'Buka Lembar Deklarasi Etika AI',
    extraStep:
      'Buat deklarasi etika & atribusi karya yang memetakan setiap aset visual/data, sumber rujukan asli, status lisensi (CC0/berizin/buatan sendiri), serta bagian mana yang dibantu AI.',
    snippetTitle: 'Tabel Pemetaan Aset, Lisensi & Kontribusi AI (P70)',
    snippet: 'Nama Aset/Data\tSumber Asli\tStatus Lisensi\tBagian Dibantu AI\tKurasi Manusia',
    check: 'Deklarasi etika mencantumkan sumber rujukan data, status lisensi aset gambar/media, dan bagian mana yang dibantu AI.',
    secondCheck: 'Seluruh kutipan data & aset berlisensi mencantumkan atribusi pemilik asli secara eksplisit tanpa klaim palsu.',
  },
  l5FewShotCot: {
    focusTag: 'Prompting Lanjutan · Few-Shot & Chain of Thought',
    appUrl: 'https://gemini.google.com/',
    appLabel: 'Uji Few-Shot & CoT di Gemini',
    extraStep:
      'Berikan 2 contoh klasifikasi nyata (Few-Shot) + minta AI menjabarkan langkah penalarannya (Chain of Thought) sebelum menyimpulkan sentimen umpan balik pelanggan dalam tabel.',
    snippetTitle: 'Pola Few-Shot + Chain of Thought',
    snippet:
      'Contoh 1: "Pengiriman cepat tapi kemasan penyok" -> Netral (Alasan: positif di waktu, negatif di kemasan).\nSekarang nilai ulasan berikut langkah demi langkah dalam format tabel.',
    check: 'Output tabel konsisten mengikuti format 2 contoh yang diberikan.',
  },
  l5HandbookEval: {
    focusTag: 'Kompilasi Buku Saku & Evaluasi Literasi AI',
    appUrl: 'https://docs.google.com/document/',
    appLabel: 'Susun Buku Saku Digital Docs',
    extraStep:
      'Gabungkan kerangka prompt terbaik, prosedur audit fakta 3 langkah, dan SOP privasi Zero-PII menjadi Buku Saku 4 halaman yang siap dipakai ulang sebagai lampiran proyek.',
    snippetTitle: 'Daftar Isi Buku Saku Literasi AI (4 Halaman)',
    snippet: 'Hal 1: Checklist Prompt C-R-E-A-T-E | Hal 2: Prosedur Fact-Check | Hal 3: Zero-PII & Phishing | Hal 4: Sitasi & Template Siap Pakai',
    check: 'Buku saku rapi diekspor ke PDF dan prosedur auditnya langsung dapat diuji pada data L4.',
  },

  // === LEVEL 6 (P73–P84) ===
  l6CrapTypography: {
    focusTag: 'C-R-A-P, Tipografi & Hierarki Baca',
    appUrl: 'https://www.canva.com/',
    appLabel: 'Buka Canva Workspace',
    extraStep:
      'Audit desain bermasalah memakai 4 pilar C-R-A-P, pasang maksimal 2 keluarga font (1 Headline + 1 Body) dengan selisih ukuran tegas, lalu uji ke 2 teman pembaca tanpa arahan.',
    snippetTitle: 'Checklist Audit Tipografi & C-R-A-P',
    snippet: 'Contrast (Squint Test) | Repetition (Max 2 Font) | Alignment (Grid Guides) | Proximity (Jarak Antar Grup Jelas)',
    check: 'Menyertakan versi sebelum vs sesudah beserta 3 catatan alasan perubahan desain.',
  },
  l6ColorGrid: {
    focusTag: 'Palet Warna 60-30-10 & Layout F/Z-Pattern',
    appUrl: 'https://www.canva.com/',
    appLabel: 'Buka Canva Color & Grid',
    extraStep:
      'Tetapkan 4 kode warna Hex (60% Latar, 30% Kartu, 10% Aksen + Teks Kontras Tinggi), aktifkan Show Rulers & Guides, dan susun wireframe pola baca F-Pattern atau Z-Pattern.',
    snippetTitle: 'Spesifikasi Brand Kit Warna 60-30-10',
    snippet: '60% Latar: #F8FAFC | 30% Panel: #1E293B | 10% Aksen: #C81E1E | Pastikan teks & latar lolos kontras tinggi',
    check: 'Seluruh blok layout sejajar garis guide dan focal point langsung tertangkap mata dalam 3 detik.',
  },
  l6InfographicPoster: {
    focusTag: 'Infografis Data L5 & Poster Pengumuman Publik',
    appUrl: 'https://www.canva.com/',
    appLabel: 'Desain Infografis/Poster Canva',
    extraStep:
      'Ubah temuan data L5 menjadi poster/infografis 1 halaman lengkap dengan satuan angka jelas (Rp / % / unit), ikon seragam, Whitespace >= 25%, lalu minta 2 pembaca menyebut angka & pesan utamanya.',
    snippetTitle: 'Uji Keterbacaan 2 Pembaca Tanpa Arahan',
    snippet: 'Tanyakan ke 2 pembaca: (1) Apa pesan utama poster? (2) Sebutkan angka & satuannya! Revisi bila jawabannya meleset.',
    check: 'Kedua pembaca uji menyebutkan angka, satuan, dan pesan utama yang persis sama dengan rancangan.',
  },
  l6SlideStory: {
    focusTag: 'Arsitektur Pitch Deck & Framing Modern',
    appUrl: 'https://docs.google.com/presentation/',
    appLabel: 'Buka Google Slides',
    extraStep:
      'Susun storyboard 8–10 slide (1 pesan inti per slide, maksimal 4 poin singkat, font >= 18pt) memakai rasio 16:9 dengan ruang kosong seimbang & grafik aksen warna tunggal.',
    snippetTitle: 'Blueprint 8-Slide Storytelling Eksekutif',
    snippet: '1 Cover -> 2 Masalah -> 3 Audiens -> 4 Solusi -> 5 Grafik Data -> 6 Demo Karya -> 7 Before/After -> 8 CTA',
    check: 'Tidak ada paragraf bertumpuk di dalam slide dan seluruh alur konsisten memakai palet 60-30-10.',
  },
  l6SlideInteractiveEval: {
    focusTag: 'Navigasi Interaktif, Dek Final & Uji Presentasi 3 Menit',
    appUrl: 'https://docs.google.com/presentation/',
    appLabel: 'Finalisasi & Uji Deck Slides',
    extraStep:
      'Pasang transisi halus (Dissolve 0,3–0,5 dtk) atau tombol menu antar-slide, ekspor ke PDF siap tayang, lalu latih presentasi 3 menit dengan mengumpulkan umpan balik visual.',
    snippetTitle: 'Standar Export & Uji Presentasi 3 Menit',
    snippet: 'Transisi Dissolve 0.4s | Ekspor PNG/PDF 16:9 | Durasi Bicara <= 3 menit tanpa membaca slide kata per kata',
    check: 'Dek 10 slide dapat diakses publik/PDF tanpa teks terpotong dan lolos uji presentasi 3 menit.',
  },

  // === LEVEL 7 (P85–P96) ===
  l7ArchPrd: {
    focusTag: 'System Architecture & PRD Bahasa Alami',
    appUrl: 'https://docs.google.com/document/',
    appLabel: 'Susun PRD di Google Docs',
    extraStep:
      'Petakan alur State -> UI -> Event dan turunkan kebutuhan fitur ke PRD Bahasa Alami berisi Tujuan, Daftar Input + Aturan Validasi, Logika Hitungan, serta Kriteria Penerimaan per skenario.',
    snippetTitle: 'Struktur Wajib PRD Vibe Coding L7',
    snippet: '1. Tujuan App | 2. Input & Validasi (Normal/Nol/Negatif/Kosong) | 3. Logika Output | 4. Kriteria Penerimaan & Mobile 375px',
    check: 'Kriteria penerimaan memuat skenario input normal, nol, negatif, kosong, dan tombol Reset.',
  },
  l7VibeProfil: {
    focusTag: 'Vibe Coding Build · Profil Digital & Iterasi UI',
    appUrl: 'https://aistudio.google.com/',
    appLabel: 'Buka Vibe Coding Studio',
    extraStep:
      'Bangun web profil interaktif dari PRD via prompt terstruktur, uji di browser Desktop & HP (375px), lalu lakukan minimal 1 kali prompt iterasi terarah tanpa merusak bagian yang sudah benar.',
    snippetTitle: 'Prompt Iterasi Terarah (V1 -> V2)',
    snippet: 'Pertahankan layout yang sudah berfungsi. Tambahkan filter kategori di atas galeri karya dan rapikan padding 1 kolom untuk layar 375px.',
    check: 'Halaman tampil rapi tanpa horizontal overflow di desktop maupun mobile.',
  },
  l7Calculator: {
    focusTag: 'Vibe Coding Kalkulator & Validasi Edge-Case',
    appUrl: 'https://aistudio.google.com/',
    appLabel: 'Bangun Web Kalkulator Interaktif',
    extraStep:
      'Implementasikan kalkulator diskon/kurs reactive (hitung live saat nilai berubah) + tombol Reset, lalu uji semua kasus ekstrem (angka 0, negatif, kosong, desimal) agar tidak pernah muncul NaN.',
    snippetTitle: 'Kasus Uji Wajib Kalkulator Web L7',
    snippet: 'Uji: Input Normal | Harga/Qty = 0 | Nilai Negatif (-5) | Input Kosong ("") | Angka Desimal | Klik Tombol Reset',
    check: 'Setiap kasus ekstrem ditangani ramah tanpa NaN/error dan tombol Reset mengembalikan state awal bersih.',
  },
  l7CatalogFilter: {
    focusTag: 'Vibe Coding Katalog Data & Filter Multi-Kriteria',
    appUrl: 'https://aistudio.google.com/',
    appLabel: 'Bangun Web Katalog Produk',
    extraStep:
      'Susun struktur data 10 produk seragam ({ id, nama, kategori, harga, stok }), buat fitur pencarian & filter kategori langsung, serta pasang tampilan Empty State + Reset Filter saat hasil kosong.',
    snippetTitle: 'Skema Objek Item Katalog L7',
    snippet: '{ id: "PRD-01", nama: "Kopi Arabika", kategori: "Minuman", harga: 35000, stok: 12 }',
    check: 'Filter kategori + kata kunci pencarian bekerja bersamaan dan menampilkan Empty State jelas saat 0 hasil.',
  },
  l7BrowserDebug: {
    focusTag: 'Browser Troubleshooting, DevTools F12 & Re-Test',
    appUrl: 'https://codepen.io/pen/',
    appLabel: 'Uji & Debug Web di Browser',
    extraStep:
      'Catat langkah reproduksi masalah, nilai harapan vs hasil aktual (Console F12 & mode Device Toolbar Ctrl+Shift+M 375px), kirim laporan bug terstruktur ke AI, lalu sertakan bukti uji ulang.',
    snippetTitle: 'Format Laporan Bug & Bukti Uji Ulang (P94)',
    snippet: 'Langkah Reproduksi: [1..3] -> Harapan: [...] -> Hasil Aktual / Console Error: [...] -> Perbaikan & Status Uji Ulang: PASS',
    check: 'Menyertakan log langkah reproduksi, temuan bug/perbaikan, dan bukti tangkapan layar uji ulang bebas error Console.',
  },
  l7Showcase: {
    focusTag: 'Quality Gate & Mini Showcase Tahun Ke-2',
    appUrl: 'https://aistudio.google.com/',
    appLabel: 'Buka Showcase Web App L7',
    extraStep:
      'Pastikan Quality Gate akhir terpenuhi (semua fitur, validasi input, persistensi localStorage jika relevan, responsif HP/Desktop) dan siapkan tautan showcase + ringkasan arsitektur 2 menit.',
    snippetTitle: 'Checklist Showcase Kelulusan Tahun Ke-2',
    snippet: 'PRD Lengkap + Demo Desktop & HP 375px + Zero Error Console F12 + Bukti 1 Iterasi Bug Terverifikasi',
    check: 'Web app dapat dijalankan publik/mentor tanpa error dan ringkasan alur Input -> Output siap dijelaskan.',
  },

  // === LEVEL 8 (P97–P112) ===
  l8TriggerFlow: {
    focusTag: 'Trigger -> Action Cloud Pipeline',
    appUrl: 'https://script.google.com/',
    appLabel: 'Buka Google Apps Script',
    extraStep:
      'Petakan rantai Google Forms -> Sheets -> Action sesuai pertemuan (email konfirmasi instan, notifikasi chat, atau percabangan multi-kondisi logika), lalu aktifkan Installable Trigger yang tepat.',
    snippetTitle: 'Pola Trigger & Pengecekan Status Idempotensi',
    snippet: 'if (rowStatus === "TERKIRIM") continue; // Gunakan Request ID / Status agar eksekusi ulang aman',
    check: 'Trigger otomatis aktif ketika Form dikirim atau kondisi syarat terpenuhi tanpa kirim ganda.',
  },
  l8PdfTemplate: {
    focusTag: 'Dynamic Docs Template & Automated PDF Pipeline',
    appUrl: 'https://docs.google.com/document/',
    appLabel: 'Siapkan Template Docs Dinamis',
    extraStep:
      'Pasang placeholder unik {{NAMA_PESERTA}}, {{SKOR}}, {{TANGGAL}} pada Google Docs Template, salin template dengan makeCopy() agar master utuh, saveAndClose(), lalu ekspor PDF & lampirkan ke email.',
    snippetTitle: 'Urutan Aman Export PDF Apps Script',
    snippet: 'const copy = DriveApp.getFileById(tplId).makeCopy(name, folder); // replaceText -> saveAndClose() -> getAs(MimeType.PDF)',
    check: 'File PDF peserta terbit di folder Drive tujuan sementara dokumen template asli tetap bersih ber-placeholder.',
  },
  l8ScheduleSummary: {
    focusTag: 'Scheduled Automation & Rekap Mingguan Otomatis',
    appUrl: 'https://script.google.com/',
    appLabel: 'Atur Time-Driven Trigger Apps Script',
    extraStep:
      'Susun fungsi agregasi laporan mingguan terlebih dahulu dari baris transaksi valid, lalu jadwalkan melalui Triggers → Time-driven (Week timer / Day timer) agar berjalan rutin otomatis.',
    snippetTitle: 'Checklist Scheduled Trigger & Ringkasan KPI',
    snippet: 'Agregasi KPI Mingguan -> Format Tabel Ringkas Email -> Pasang Time-Driven Trigger + Catat Waktu Jalannya ke Log',
    check: 'Time-driven trigger aktif dan simulasi eksekusi menghasilkan rekap ringkas akurat.',
  },
  l8ErrorAuditBatch: {
    focusTag: 'Fail-Safe try/catch, Stage Log & Kuota Cloud',
    appUrl: 'https://script.google.com/',
    appLabel: 'Uji Fail-Safe & Batch Apps Script',
    extraStep:
      'Simulasikan data cacat (email tanpa @), template hilang, serta gagal di tengah setelah PDF terbuat; catat ID request & status per tahap ke Log_Otomasi agar pemulihan ulang tidak menggandakan PDF/email.',
    snippetTitle: 'Pola Stage Idempotensi & Batch getValues()',
    snippet:
      '1. Baca batch via getValues() | 2. Cek stage: PDF_READY vs EMAIL_SENT | 3. try { ... } catch (err) { logSheet.appendRow([new Date(), reqId, "ERROR", err.message]); }',
    check: 'Uji kegagalan di tengah & eksekusi ulang berjalan mulus tanpa menduplikasi dokumen PDF atau email.',
    secondCheck: 'Tab Log_Otomasi mencatat timestamp, Request ID, stage status, dan alasan error per baris.',
  },
  l8LoadTest: {
    focusTag: 'Uji Beban (Simulation Run) & Rekonsiliasi Keluaran',
    appUrl: 'https://script.google.com/',
    appLabel: 'Jalankan Uji Beban Apps Script',
    extraStep:
      'Jalankan simulasi batch penuh (min. 20–50 permintaan uji), catat jumlah total permintaan, durasi eksekusi (detik), sukses/gagal, serta buktikan jumlah keluaran PDF/email unik cocok 1:1 dengan baris valid.',
    snippetTitle: 'Tabel Laporan Uji Beban & Rekonsiliasi (P111)',
    snippet: 'Total Permintaan | Durasi (Detik) | Jumlah Sukses | Gagal | Duplikat (Harus 0) | Total PDF/Email Unik Keluar',
    check: 'Laporan uji beban mencantumkan jumlah total permintaan uji, durasi eksekusi, sukses, gagal, 0 duplikat, serta rekonsiliasi jumlah keluaran unik.',
    secondCheck: 'Jumlah PDF & email terkirim unik cocok 100% dengan baris valid pada sheet sumber tanpa melebihi batas kuota cloud.',
  },

  // === LEVEL 9 (P113–P128) ===
  l9SchemaBackend: {
    focusTag: 'Relational DB Schema (PK/FK) & Sheets Backend',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appLabel: 'Buka Backend Database Sheets',
    extraStep:
      'Pisahkan tab Master (Primary Key unik, tidak boleh null/kembar) dan tab Transaksi (Foreign Key), pastikan Baris 1 berisi nama kolom tunggal bersih tanpa merged cells atau baris kosong.',
    snippetTitle: 'Aturan Emas Skema Backend Sheets L9',
    snippet: 'Master_Produk (PK: id_produk) 1 ---> N Transaksi_Log (FK: id_produk) | Header Baris 1 Tanpa Merged Cells',
    check: 'Semua relasi PK/FK konsisten dan tidak ada duplikasi kode unik di Master.',
  },
  l9DataBinding: {
    focusTag: 'Arsitektur Data Binding & Pemetaan Field UI ke Kolom',
    appUrl: 'https://aistudio.google.com/',
    appLabel: 'Konfigurasi Data Binding App L9',
    extraStep:
      'Petakan setiap field antarmuka web ke nama kolom persis di Sheets beserta tipe datanya (String/Number/Date), nilai default bila sel kosong, serta uji contoh pembacaan baris nyata dari database.',
    snippetTitle: 'Tabel Kontrak Mapping UI <-> Kolom Database (P116)',
    snippet: 'Field UI (namaBarang, hargaSatuan, stok) <-> Kolom Sheet (B:String, D:Number>=0, E:Integer>=0) | Fallback Kosong: "-" / 0',
    check: 'Tabel pemetaan field-ke-kolom lengkap dan daftar data aplikasi tampil nyata membaca backend Sheets.',
  },
  l9CrudApps: {
    focusTag: 'Vibe Coding Full-Stack App (Kasir / Stok / Event)',
    appUrl: 'https://aistudio.google.com/',
    appLabel: 'Bangun Modul CRUD Aplikasi L9',
    extraStep:
      'Implementasikan modul kerja (Keranjang & Diskon/Kembalian/Struk Digital, Mutasi Masuk-Keluar & Alarm Stok Min, atau Check-in Event anti-ganda) yang memperbarui stok/status nyata di backend.',
    snippetTitle: 'Guardrail Wajib Aplikasi Kerja L9',
    snippet: 'Blokir bayar < total | Blokir qty <= 0 atau > sisa stok | Cegah double check-in (id_event + id_peserta)',
    check: 'Perubahan stok/transaksi tercatat persis sekali di database dan total hitungan cocok manual.',
  },
  l9SitSecurityGuide: {
    focusTag: 'System Integration Test (SIT) & Keamanan Input',
    appUrl: 'https://docs.google.com/document/',
    appLabel: 'Susun Laporan SIT L9',
    extraStep:
      'Jalankan skenario uji berat (2 transaksi berebut stok terakhir, pembatalan, FK tak dikenal, klik Simpan berulang cepat, input "=" formula injection), lalu sertakan bukti snapshot database sebelum-sesudah.',
    snippetTitle: 'Skenario Uji SIT & Sanitasi Input L9',
    snippet: 'SIT-01 Rebut Stok Terakhir | SIT-02 Pembatalan | SIT-03 FK Tidak Ada | SIT-04 Double Submit Lock | SIT-05 Tolak Input "="',
    check: 'Stok akhir tidak pernah negatif dan klik berulang hanya mencatat 1 transaksi sah.',
    secondCheck: 'Menyertakan bukti snapshot Master & Transaksi sebelum dan sesudah pengujian SIT.',
  },
  l9UserGuide: {
    focusTag: 'Panduan Pengoperasian Aplikasi (User Guide PDF)',
    appUrl: 'https://docs.google.com/document/',
    appLabel: 'Buat User Guide PDF 3 Halaman',
    extraStep:
      'Susun Panduan Pengguna berbentuk PDF minimal 3 halaman lengkap dengan screenshot berpanah tiap alur klik utama, lalu uji langsung 1 pengguna baru menyelesaikan transaksi menggunakan panduan ini tanpa arahan lisan.',
    snippetTitle: 'Kerangka User Guide PDF 3 Halaman (P127)',
    snippet: 'Hal 1: Login & Gambaran Umum | Hal 2: Screenshot Berpanah Alur Input/Simpan | Hal 3: FAQ Error & Catatan Uji Pengguna Baru Tanpa Bantuan',
    check: 'Panduan Pengguna berbentuk PDF minimal 3 halaman bergambar berpanah langkah klik tiap alur tugas utama.',
    secondCheck: 'Terdapat catatan hasil uji 1 pengguna baru yang berhasil menyelesaikan tugas memakai panduan tersebut tanpa bantuan lisan.',
  },

  // === LEVEL 10 (P129–P144) ===
  l10DiscoveryArch: {
    focusTag: 'User Research & Arsitektur 3 Pilar Capstone',
    appUrl: 'https://docs.google.com/document/',
    appLabel: 'Buka Dokumen Proposal & SRS L10',
    extraStep:
      'Dokumentasikan profil klien nyata, hasil wawancara User Research (alur as-is, titik macet, waktu kerja manual saat ini), dan diagram koneksi Tiga Pilar (DB/Dashboard + Otomasi + Web App).',
    snippetTitle: 'Checklist Discovery & Arsitektur 3 Pilar',
    snippet: 'Masalah Terukur Klien + As-Is Workflow (Menit/Error) + Pilar 1 (DB & KPI) + Pilar 2 (Otomasi) + Pilar 3 (Web App)',
    check: 'Lingkup masalah klien jelas, terukur dampaknya, dan ketiga pilar saling terhubung logis.',
  },
  l10DbDashboardKpi: {
    focusTag: 'Capstone Dashboard KPI & Rekonsiliasi Sumber',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appLabel: 'Buka Dashboard & DB Klien L10',
    extraStep:
      'Bangun Dashboard analitik terhubung DB klien dengan Slicer/filter aktif dan lakukan rekonsiliasi angka minimal 2 metrik KPI utama terhadap data transaksi sumber.',
    snippetTitle: 'Checklist Rekonsiliasi Dashboard L10 (P133)',
    snippet: 'Database Bersih + Dashboard Slicer Aktif + Rekonsiliasi 2 KPI (mis. Total Omzet & Margin/Order) Cocok 100% ke Tabel Sumber',
    check: 'Dua metrik KPI Dashboard terbukti sama persis dengan perhitungan ulang pada data transaksi mentah.',
  },
  l10AutomationWebSync: {
    focusTag: 'Integrasi End-to-End (Web App + DB + Otomasi)',
    appUrl: 'https://aistudio.google.com/',
    appLabel: 'Uji Integrasi Penuh Capstone',
    extraStep:
      'Uji aliran ujung ke ujung: entri nyata dari Frontend Web App klien masuk ke backend Database, otomatis memicu penerbitan PDF/email dengan log audit, dan memperbarui Dashboard KPI seketika.',
    snippetTitle: 'Alur Verifikasi End-to-End Capstone',
    snippet: 'Input UI Web App -> Simpan DB Backend -> Trigger Otomasi PDF/Email + Log -> Refresh Dashboard KPI',
    check: 'Satu transaksi uji dari antarmuka Web App mengalir lengkap hingga PDF/notifikasi terbit dan KPI terupdate.',
  },
  l10ClientUat: {
    focusTag: 'Client UAT · 3 Skenario, Waktu & Revisi Nyata',
    appUrl: 'https://docs.google.com/document/',
    appLabel: 'Buka Berita Acara UAT Klien',
    extraStep:
      'Jalankan User Acceptance Test (UAT) langsung bersama klien pada 3 skenario tugas kerja yang sama sebelum & sesudah sistem; ukur waktu proses (menit), jumlah kesalahan, serta catat & selesaikan revisi umpan balik.',
    snippetTitle: 'Tabel Pengukuran 3 Skenario UAT (P137–138)',
    snippet: 'Skenario (1..3) | Waktu Manual vs Capstone | Jumlah Error | Masukan Klien | Bukti Uji Ulang Setelah Perbaikan',
    check: 'Ketiga skenario UAT diuji langsung bersama pengguna nyata disertai bukti revisi dan uji ulang.',
  },
  l10DocsReport: {
    focusTag: 'Laporan Proyek Akhir & Dokumentasi Teknis',
    appUrl: 'https://docs.google.com/document/',
    appLabel: 'Susun Laporan Teknis Capstone',
    extraStep:
      'Kompilasi laporan akhir lengkap mencakup diagram arsitektur 3 pilar, kamus skema tabel database, daftar trigger otomasi, hasil UAT, dan panduan operasional operator klien.',
    snippetTitle: 'Struktur Dokumentasi Teknis Capstone (P139)',
    snippet: 'Bab 1 Masalah Klien -> Bab 2 Arsitektur 3 Pilar & ERD -> Bab 3 Alur Otomasi & UI -> Bab 4 Hasil UAT -> Lampiran User Guide',
    check: 'Laporan lengkap mudah dibaca juri maupun staf teknis penerus klien.',
  },
  l10VideoPortfolio: {
    focusTag: 'Video Demo Produk (2–3 Menit) & Portofolio Digital',
    appUrl: 'https://docs.google.com/document/',
    appLabel: 'Siapkan Video Demo & Portofolio',
    extraStep:
      'Rekam Video Demo 2–3 menit beresolusi tajam yang memperlihatkan alur langsung Web App → Database → Otomasi PDF/Dashboard tanpa macet, lalu pasang pada laman portofolio dengan izin link publik yang dapat ditinjau.',
    snippetTitle: 'Struktur Video Demo Produk 2–3 Menit (P140)',
    snippet: '0:00–0:30 Masalah Klien | 0:30–2:00 Rekaman Live App -> DB -> PDF/Dashboard | 2:00–2:45 Dampak UAT | Cek Izin Link Publik',
    check: 'Video berdurasi 2–3 menit terbaca jelas dan tautan portofolio dapat dibuka tanpa pesan "Need Access".',
  },
  l10DemoDayPitch: {
    focusTag: 'Slide & Gladi Bersih Presentasi Demo Day',
    appUrl: 'https://docs.google.com/presentation/',
    appLabel: 'Buka Deck Demo Day L10',
    extraStep:
      'Susun slide presentasi 5 menit berstandar C-R-A-P tanpa tembok teks, lakukan gladi bersih tanya jawab juri, dan pastikan video cadangan siap diputar jika jaringan bermasalah.',
    snippetTitle: 'Rundown Presentasi Demo Day 5 Menit',
    snippet: '0:45 Masalah & Riset -> 1:00 Arsitektur 3 Pilar -> 1:45 Live Demo -> 1:00 Bukti UAT -> 0:30 Portofolio & Q&A',
    check: 'Durasi presentasi pas ≤ 5 menit dan seluruh data demo di laptop presentasi sudah siap.',
  },
  l10Graduation: {
    focusTag: 'Graduation Demo Day & Portofolio Karier 3 Tahun',
    appUrl: 'https://docs.google.com/presentation/',
    appLabel: 'Finalisasi Graduation Demo Day',
    extraStep:
      'Jalankan Live Demo di hadapan dewan penguji dengan video cadangan siap sedia, arsipkan catatan juri / berita acara kelulusan, dan rapikan portofolio 3 tahun (Level 0–10, 144 pertemuan).',
    snippetTitle: 'Paket Final Graduation Demo Day (P143–144)',
    snippet: 'Live Demo Sistem + Video Demo Cadangan + Catatan Dewan Penguji + Arsip Portofolio Lengkap Level 0–10 (M1–M144)',
    check: 'Seluruh bukti demo, catatan juri, dan tautan portofolio 3 tahun terverifikasi siap terbit sertifikat lulus.',
  },
} satisfies Record<string, SessionRuleTemplate>;

/**
 * Registri deterministik berdasarkan kode sesi persis (L4-P49 s.d. L10-P144).
 * Menggantikan pencocokan substring judul yang rentan tabrakan kata ("sit", "uat", "alur").
 */
export const SESSION_RULE_BY_CODE: Record<string, SessionRuleTemplate> = {
  // Level 4 (12 sesi)
  'L4-P49': TEMPLATES.l4Cleaning,
  'L4-P50': TEMPLATES.l4SplitText,
  'L4-P51': TEMPLATES.l4DateCalc,
  'L4-P52': TEMPLATES.l4CondFormat,
  'L4-P53': TEMPLATES.l4PivotBasic,
  'L4-P54': TEMPLATES.l4PivotCalc,
  'L4-P55': TEMPLATES.l4Charts,
  'L4-P56': TEMPLATES.l4SlicerScorecard,
  'L4-P57': TEMPLATES.l4SlicerScorecard,
  'L4-P58': TEMPLATES.l4DashboardEval,
  'L4-P59': TEMPLATES.l4DashboardEval,
  'L4-P60': TEMPLATES.l4DashboardEval,

  // Level 5 (12 sesi)
  'L5-P61': TEMPLATES.l5Concept,
  'L5-P62': TEMPLATES.l5CreatePrompt,
  'L5-P63': TEMPLATES.l5FormulaDebug,
  'L5-P64': TEMPLATES.l5DocsSummary,
  'L5-P65': TEMPLATES.l5DocsSummary,
  'L5-P66': TEMPLATES.l5HallucinationAudit,
  'L5-P67': TEMPLATES.l5PrivacyZeroPii,
  'L5-P68': TEMPLATES.l5FewShotCot,
  'L5-P69': TEMPLATES.l5PhishingForensics,
  'L5-P70': TEMPLATES.l5CopyrightAttribution,
  'L5-P71': TEMPLATES.l5HandbookEval,
  'L5-P72': TEMPLATES.l5HandbookEval,

  // Level 6 (12 sesi)
  'L6-P73': TEMPLATES.l6CrapTypography,
  'L6-P74': TEMPLATES.l6CrapTypography,
  'L6-P75': TEMPLATES.l6ColorGrid,
  'L6-P76': TEMPLATES.l6ColorGrid,
  'L6-P77': TEMPLATES.l6InfographicPoster,
  'L6-P78': TEMPLATES.l6InfographicPoster,
  'L6-P79': TEMPLATES.l6SlideStory,
  'L6-P80': TEMPLATES.l6SlideStory,
  'L6-P81': TEMPLATES.l6SlideStory,
  'L6-P82': TEMPLATES.l6SlideInteractiveEval,
  'L6-P83': TEMPLATES.l6SlideInteractiveEval,
  'L6-P84': TEMPLATES.l6SlideInteractiveEval,

  // Level 7 (12 sesi)
  'L7-P85': TEMPLATES.l7ArchPrd,
  'L7-P86': TEMPLATES.l7VibeProfil,
  'L7-P87': TEMPLATES.l7ArchPrd,
  'L7-P88': TEMPLATES.l7VibeProfil,
  'L7-P89': TEMPLATES.l7VibeProfil,
  'L7-P90': TEMPLATES.l7Calculator,
  'L7-P91': TEMPLATES.l7Calculator,
  'L7-P92': TEMPLATES.l7CatalogFilter,
  'L7-P93': TEMPLATES.l7CatalogFilter,
  'L7-P94': TEMPLATES.l7BrowserDebug,
  'L7-P95': TEMPLATES.l7Showcase,
  'L7-P96': TEMPLATES.l7Showcase,

  // Level 8 (16 sesi)
  'L8-P97': TEMPLATES.l8TriggerFlow,
  'L8-P98': TEMPLATES.l8TriggerFlow,
  'L8-P99': TEMPLATES.l8TriggerFlow,
  'L8-P100': TEMPLATES.l8TriggerFlow,
  'L8-P101': TEMPLATES.l8PdfTemplate,
  'L8-P102': TEMPLATES.l8PdfTemplate,
  'L8-P103': TEMPLATES.l8PdfTemplate,
  'L8-P104': TEMPLATES.l8TriggerFlow,
  'L8-P105': TEMPLATES.l8ScheduleSummary,
  'L8-P106': TEMPLATES.l8ScheduleSummary,
  'L8-P107': TEMPLATES.l8ErrorAuditBatch,
  'L8-P108': TEMPLATES.l8TriggerFlow,
  'L8-P109': TEMPLATES.l8ErrorAuditBatch,
  'L8-P110': TEMPLATES.l8ErrorAuditBatch,
  'L8-P111': TEMPLATES.l8LoadTest,
  'L8-P112': TEMPLATES.l8ErrorAuditBatch,

  // Level 9 (16 sesi)
  'L9-P113': TEMPLATES.l9SchemaBackend,
  'L9-P114': TEMPLATES.l9SchemaBackend,
  'L9-P115': TEMPLATES.l9CrudApps,
  'L9-P116': TEMPLATES.l9DataBinding,
  'L9-P117': TEMPLATES.l9CrudApps,
  'L9-P118': TEMPLATES.l9CrudApps,
  'L9-P119': TEMPLATES.l9SchemaBackend,
  'L9-P120': TEMPLATES.l9CrudApps,
  'L9-P121': TEMPLATES.l9CrudApps,
  'L9-P122': TEMPLATES.l9CrudApps,
  'L9-P123': TEMPLATES.l9CrudApps,
  'L9-P124': TEMPLATES.l9CrudApps,
  'L9-P125': TEMPLATES.l9SitSecurityGuide,
  'L9-P126': TEMPLATES.l9SitSecurityGuide,
  'L9-P127': TEMPLATES.l9UserGuide,
  'L9-P128': TEMPLATES.l9SitSecurityGuide,

  // Level 10 (16 sesi)
  'L10-P129': TEMPLATES.l10DiscoveryArch,
  'L10-P130': TEMPLATES.l10DiscoveryArch,
  'L10-P131': TEMPLATES.l10DiscoveryArch,
  'L10-P132': TEMPLATES.l10DbDashboardKpi,
  'L10-P133': TEMPLATES.l10DbDashboardKpi,
  'L10-P134': TEMPLATES.l10AutomationWebSync,
  'L10-P135': TEMPLATES.l10AutomationWebSync,
  'L10-P136': TEMPLATES.l10AutomationWebSync,
  'L10-P137': TEMPLATES.l10ClientUat,
  'L10-P138': TEMPLATES.l10ClientUat,
  'L10-P139': TEMPLATES.l10DocsReport,
  'L10-P140': TEMPLATES.l10VideoPortfolio,
  'L10-P141': TEMPLATES.l10DemoDayPitch,
  'L10-P142': TEMPLATES.l10DemoDayPitch,
  'L10-P143': TEMPLATES.l10Graduation,
  'L10-P144': TEMPLATES.l10Graduation,
};

/**
 * Cek wajib khusus per kode sesi untuk memastikan kriteria pemeriksaan cocok 1:1
 * dengan bukti karya pada silabus ketika beberapa sesi berbagi templat studio.
 */
export const PER_CODE_MANDATORY_CHECK: Partial<Record<string, string>> = {
  'L4-P57':
    'Minimal 4 kartu Scorecard KPI tampil seragam di header Dashboard dan angkanya sinkron saat difilter.',
  'L4-P58':
    'Kerangka visual Dashboard bebas gridlines berlebih dengan palet warna konsisten sebelum diisi grafik final.',
  'L5-P65':
    'Tabel ekstraksi laporan panjang memisahkan fakta terverifikasi dari poin yang perlu dicek sumber aslinya.',
  'L5-P67':
    'SOP memuat daftar data pribadi yang dilarang diunggah ke AI beserta contoh penyamaran ID/kolom aman.',
  'L5-P69':
    'Analisis forensik 5 contoh pesan mencurigakan mencantumkan indikator red-flag dan langkah verifikasi keluar jalur.',
  'L5-P70':
    'Deklarasi etika mencantumkan sumber rujukan data, status lisensi aset gambar/media, dan bagian mana yang dibantu AI.',
  'L5-P71':
    'Buku saku digital 4 halaman selesai diekspor ke PDF serta berisi prosedur prompt & cek fakta yang siap diulang.',
  'L6-P74':
    'Style sheet tipografi menetapkan pasangan maksimal 2 font (Headline vs Body) dengan hierarki ukuran kontras.',
  'L6-P78':
    'Poster pengumuman publik memuat judul, tanggal/lokasi jelas, ruang napas >= 25%, dan lolos uji baca 2 orang.',
  'L6-P80':
    'Tiga slide pembuka profil menampilkan framing visual modern dengan spasi negatif seimbang tanpa tembok teks.',
  'L6-P81':
    'Slide analisis performa memakai 1 warna aksen tunggal menonjol untuk angka kunci grafik tanpa distraksi border.',
  'L8-P104':
    'Notifikasi peringatan cepat hanya terkirim saat kondisi darurat terpenuhi tanpa membanjiri grup untuk status normal.',
  'L8-P109':
    'Dashboard Log_Otomasi menampilkan jumlah baris sukses vs gagal beserta indikator hijau/merah aktif.',
  'L8-P110':
    'Skrip memakai pembacaan/penulisan array batch (getValues/setValues) dan terukur memproses 50 baris dalam 1 siklus.',
  'L8-P111':
    'Laporan uji beban mencantumkan jumlah total permintaan uji, sukses, gagal, 0 duplikat, serta rekonsiliasi jumlah PDF/email keluar.',
  'L9-P120':
    'Struk digital menampilkan ID transaksi unik, rincian item/diskon/kembalian sesuai database, dan siap cetak PDF/termal.',
  'L9-P123':
    'Kartu peringatan otomatis menyala merah saat stok <= batas minimum dan stok akhir tidak pernah bernilai negatif.',
  'L9-P124':
    'Modul presensi event mencatat timestamp hadir ke database dan memblokir check-in ganda untuk ID peserta yang sama.',
  'L9-P126':
    'Input terproteksi in-flight lock (anti-klik ganda) serta sanitasi menolak karakter berbahaya seperti "=" di awal teks.',
  'L9-P127':
    'Panduan Pengguna berbentuk PDF minimal 3 halaman bergambar berpanah langkah klik dan lolos uji pengguna baru tanpa arahan.',
  'L10-P132':
    'Database pusat klien bersih dari duplikat, format tanggal & teks seragam, serta setiap baris induk memiliki Primary Key unik.',
  'L10-P134':
    'Alur otomasi klien berjalan terhubung ke database nyata dan tercatat otomatis di lembar log tanpa input berulang.',
  'L10-P138':
    'Versi rilis v1.0 menyertakan log perubahan dari temuan UAT klien beserta bukti uji ulang pada skenario yang sebelumnya bermasalah.',
  'L10-P142':
    'Catatan gladi bersih mendokumentasikan durasi presentasi <= 5 menit, tanya jawab uji, dan kesiapan video demo cadangan.',
  'L10-P144':
    'Arsip portofolio 3 tahun lengkap memuat karya Level 0–10 dan tautan seluruh proyek aktif dapat ditinjau penguji.',
};
