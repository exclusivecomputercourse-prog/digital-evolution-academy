import {
  AccelerateVipModuleNumber,
  AccelerateVipProgress,
  StudentRecord,
} from '../types/lms';
import { computeSequentialVipState } from '../utils/accelerateVipLogic';

export const VIP_WORKBOOK_DOWNLOAD_URL =
  '/downloads/IDS-Accelerate-Kurikulum-Latihan-Spreadsheet-Siswa.xlsx';
export const VIP_MODULE_COUNT = 12;

export interface AccelerateVipFormulaRef {
  label: string;
  syntax: string;
  cellExample?: string;
  resultExample?: string;
  explanation: string;
}

export interface AccelerateVipModuleMeta {
  moduleNumber: AccelerateVipModuleNumber;
  code: string;
  sheetName: string;
  phase: 'Pemula' | 'Menengah' | 'Menengah-Mahir' | 'Mahir' | 'Ujian Akhir';
  monthLabel: string;
  sessionLabel: string;
  title: string;
  shortTitle: string;
  targetWpm: number;
  typingTaskKey: string;
  instructions: string[];
  formulas: AccelerateVipFormulaRef[];
  previewTitle: string;
  previewHeaders: string[];
  previewRows: string[][];
  mentorChecklist: string[];
}

export interface VipSyllabusItem {
  month: string;
  meeting: string;
  levelLabel: string;
  sheetName: string;
  topic: string;
  objective: string;
  activity: string;
  output: string;
}

export interface VipRubricItem {
  no: number;
  criteria: string;
  indicator: string;
  weightPct: number;
}

export const VIP_FINAL_RUBRIC: VipRubricItem[] = [
  {
    no: 1,
    criteria: 'Kerapian Formatting',
    indicator: 'Konsistensi font, warna, border, alignment, dan number format.',
    weightPct: 20,
  },
  {
    no: 2,
    criteria: 'Ketepatan Rumus Logika & Lookup',
    indicator:
      'Penggunaan SUMIF, IF, VLOOKUP/INDEX-MATCH tanpa error (#REF!/#DIV/0!).',
    weightPct: 35,
  },
  {
    no: 3,
    criteria: 'Visualisasi & Dashboard',
    indicator: 'Kesesuaian jenis grafik, scorecard KPI, dan tata letak dashboard.',
    weightPct: 25,
  },
  {
    no: 4,
    criteria: 'Presentasi',
    indicator: 'Kejelasan penyampaian insight bisnis dan penguasaan materi.',
    weightPct: 20,
  },
];

export const VIP_SYLLABUS_24: VipSyllabusItem[] = [
  {
    month: 'Bulan 1',
    meeting: 'Pertemuan 1',
    levelLabel: 'Pemula',
    sheetName: '01_Formatting',
    topic: 'Pengenalan Antarmuka & Formatting Dasar',
    objective: 'Mengenal sel, baris, kolom, font, dan perataan teks.',
    activity: 'Mengatur font, ukuran, alignment, dan wrap text pada daftar koperasi.',
    output: 'Tabel daftar barang rapi terbaca',
  },
  {
    month: 'Bulan 1',
    meeting: 'Pertemuan 2',
    levelLabel: 'Pemula',
    sheetName: '01_Formatting',
    topic: 'Format Angka, Tanggal & Mata Uang',
    objective: 'Menerapkan Number Format sesuai tipe data.',
    activity: 'Mengubah format Tanggal (DD/MM/YYYY), Harga (Rp), dan Diskon (%).',
    output: 'Format data 100% sesuai tipe',
  },
  {
    month: 'Bulan 1',
    meeting: 'Pertemuan 3',
    levelLabel: 'Pemula',
    sheetName: '02_Border_Fill_Merge',
    topic: 'Merge Cells & Struktur Header Bertingkat',
    objective: 'Menggabungkan sel judul dan header tabel.',
    activity: 'Membuat header bertingkat pada Jadwal Pelajaran & Kas Kelas.',
    output: 'Header terpusat dan proporsional',
  },
  {
    month: 'Bulan 1',
    meeting: 'Pertemuan 4',
    levelLabel: 'Pemula',
    sheetName: '02_Border_Fill_Merge',
    topic: 'Border, Fill Color & Pewarnaan Tabel',
    objective: 'Membedakan header, isi, dan total dengan warna & garis.',
    activity: 'Memberikan All Borders, Thick Outside Border, dan Fill Color.',
    output: 'Dua tabel jadwal & kas siap pakai',
  },
  {
    month: 'Bulan 2',
    meeting: 'Pertemuan 5',
    levelLabel: 'Pemula',
    sheetName: '03_Pembuatan_Form',
    topic: 'Desain Kerangka Formulir & Kuitansi',
    objective: 'Merancang tata letak formulir cetak yang rapi.',
    activity: 'Menyusun layout Formulir Pendaftaran & Kuitansi Pembayaran.',
    output: 'Kerangka formulir & kuitansi rapi',
  },
  {
    month: 'Bulan 2',
    meeting: 'Pertemuan 6',
    levelLabel: 'Pemula',
    sheetName: '03_Pembuatan_Form',
    topic: 'Data Validation (Dropdown) & Format Kuitansi',
    objective: 'Membatasi input pengguna dengan daftar pilihan.',
    activity: 'Membuat dropdown Ekstrakurikuler & format mata uang kuitansi.',
    output: 'Formulir interaktif bebas salah ketik',
  },
  {
    month: 'Bulan 2',
    meeting: 'Pertemuan 7',
    levelLabel: 'Pemula',
    sheetName: '04_Logika_dan_Rumus_Dasar',
    topic: 'Operator Aritmatika & Fungsi Agregasi Dasar',
    objective: 'Menggunakan SUM, AVERAGE, MIN, MAX, COUNT.',
    activity: 'Menghitung Nilai Akhir siswa dari bobot Tugas, UTS, dan UAS.',
    output: 'Rekap nilai otomatis seluruh siswa',
  },
  {
    month: 'Bulan 2',
    meeting: 'Pertemuan 8',
    levelLabel: 'Pemula',
    sheetName: '04_Logika_dan_Rumus_Dasar',
    topic: 'Logika Dasar IF & Referensi Absolut ($)',
    objective: 'Mengambil keputusan biner dengan fungsi IF & sel kunci.',
    activity: 'Menentukan Status Kelulusan (Lulus/Remedial) berbasis sel KKM ($).',
    output: 'Evaluasi Semester 1 (Pemula)',
  },
  {
    month: 'Bulan 3',
    meeting: 'Pertemuan 9',
    levelLabel: 'Menengah',
    sheetName: '05_Logika_Bertingkat',
    topic: 'Nested IF (IF Bertingkat)',
    objective: 'Menyusun logika bercabang untuk banyak kategori.',
    activity: 'Menentukan Predikat nilai (A, B, C, D) dengan Nested IF.',
    output: 'Kolom Predikat terisi otomatis',
  },
  {
    month: 'Bulan 3',
    meeting: 'Pertemuan 10',
    levelLabel: 'Menengah',
    sheetName: '05_Logika_Bertingkat',
    topic: 'Logika Majemuk AND & OR',
    objective: 'Menggabungkan beberapa syarat logika sekaligus.',
    activity: 'Menentukan Status Beasiswa berdasarkan nilai, absensi, dan prestasi.',
    output: 'Seleksi beasiswa akurat',
  },
  {
    month: 'Bulan 3',
    meeting: 'Pertemuan 11',
    levelLabel: 'Menengah',
    sheetName: '05_Logika_Bertingkat',
    topic: 'Kombinasi IF, AND, OR & Rasio',
    objective: 'Mengintegrasikan logika bertingkat dalam satu kasus.',
    activity: 'Membuat kolom Keterangan Rasio & audit rumus logika.',
    output: 'Studi kasus kelulusan & beasiswa',
  },
  {
    month: 'Bulan 3',
    meeting: 'Pertemuan 12',
    levelLabel: 'Menengah',
    sheetName: '06_Agregasi_Bersyarat',
    topic: 'Agregasi Bersyarat Tunggal (SUMIF, COUNTIF)',
    objective: 'Menjumlahkan dan menghitung data dengan 1 kriteria.',
    activity: 'Menghitung total omzet & jumlah transaksi per Kasir dan Kategori.',
    output: 'Ringkasan penjualan per kategori',
  },
  {
    month: 'Bulan 4',
    meeting: 'Pertemuan 13',
    levelLabel: 'Menengah',
    sheetName: '06_Agregasi_Bersyarat',
    topic: 'Agregasi Multi-Kriteria (SUMIFS, COUNTIFS)',
    objective: 'Menganalisis data dengan 2 atau lebih syarat.',
    activity: 'Menghitung omzet item tertentu oleh kasir spesifik.',
    output: 'Tabel latihan agregasi multi-syarat',
  },
  {
    month: 'Bulan 4',
    meeting: 'Pertemuan 14',
    levelLabel: 'Menengah',
    sheetName: '06_Agregasi_Bersyarat',
    topic: 'Rata-rata Bersyarat (AVERAGEIF/S) & Review',
    objective: 'Menghitung rata-rata transaksi berdasarkan kriteria.',
    activity: 'Menyelesaikan 18 soal latihan agregasi bersyarat kasir.',
    output: 'Evaluasi Tengah Program (Menengah)',
  },
  {
    month: 'Bulan 4',
    meeting: 'Pertemuan 15',
    levelLabel: 'Menengah',
    sheetName: '07_Fungsi_Teks_Tanggal',
    topic: 'Ekstraksi & Pembersihan Teks (LEFT, MID, RIGHT, TRIM)',
    objective: 'Mengolah kode unik dan merapikan teks berantakan.',
    activity: 'Memecah Kode NIS dan merapikan Nama Mentah (TRIM+PROPER).',
    output: 'Data identitas siswa bersih & terstruktur',
  },
  {
    month: 'Bulan 4',
    meeting: 'Pertemuan 16',
    levelLabel: 'Menengah',
    sheetName: '07_Fungsi_Teks_Tanggal',
    topic: 'Fungsi Tanggal & Penggabungan Teks (DATEDIF, TODAY)',
    objective: 'Menghitung usia otomatis dan membuat email massal.',
    activity: 'Menghitung usia dengan DATEDIF dan membuat Email Sekolah.',
    output: 'Tabel pengolahan kode & usia lengkap',
  },
  {
    month: 'Bulan 5',
    meeting: 'Pertemuan 17',
    levelLabel: 'Menengah-Mahir',
    sheetName: '08_Lookup_Referensi',
    topic: 'Pencarian Vertikal dengan VLOOKUP',
    objective: 'Menarik data dari tabel referensi vertikal.',
    activity: 'Mengisi Nama Produk pada Tabel Transaksi Kasir via VLOOKUP.',
    output: 'Otomatisasi nama barang kasir',
  },
  {
    month: 'Bulan 5',
    meeting: 'Pertemuan 18',
    levelLabel: 'Menengah-Mahir',
    sheetName: '08_Lookup_Referensi',
    topic: 'Pencarian Fleksibel (INDEX-MATCH / XLOOKUP)',
    objective: 'Mengatasi keterbatasan VLOOKUP dengan INDEX-MATCH.',
    activity: 'Mengambil Harga Satuan dari Tabel Master Produk.',
    output: 'Harga satuan dinamis tanpa error',
  },
  {
    month: 'Bulan 5',
    meeting: 'Pertemuan 19',
    levelLabel: 'Menengah-Mahir',
    sheetName: '08_Lookup_Referensi',
    topic: 'Pencarian Horizontal (HLOOKUP) & Total Bayar',
    objective: 'Menarik persentase diskon dari tabel mendatar.',
    activity: 'Menghitung Persen Diskon (HLOOKUP) dan Total Bayar bersih.',
    output: 'Sistem kasir mini terintegrasi',
  },
  {
    month: 'Bulan 5',
    meeting: 'Pertemuan 20',
    levelLabel: 'Menengah-Mahir',
    sheetName: '09_Olahan_Data_Validasi',
    topic: 'Data Cleaning, Sorting & Filtering',
    objective: 'Membersihkan duplikat dan mengurutkan dataset.',
    activity: 'Menghapus 2 baris duplikat dan mengurutkan pendaftar lomba.',
    output: 'Dataset lomba bersih & terurut',
  },
  {
    month: 'Bulan 6',
    meeting: 'Pertemuan 21',
    levelLabel: 'Menengah-Mahir',
    sheetName: '09_Olahan_Data_Validasi',
    topic: 'Conditional Formatting & Data Validation Lanjutan',
    objective: 'Memberi penanda visual otomatis dan kontrol input.',
    activity: 'Highlight skor (<75 Merah, >=90 Hijau) & dropdown Verifikasi.',
    output: 'Sistem seleksi lomba interaktif',
  },
  {
    month: 'Bulan 6',
    meeting: 'Pertemuan 22',
    levelLabel: 'Mahir',
    sheetName: '10_Pivot_dan_Grafik',
    topic: 'Pivot Table & 3 Jenis Grafik Utama',
    objective: 'Meringkas transaksi dan memilih grafik yang tepat.',
    activity: 'Membuat Pivot Table serta Bar, Line, dan Pie Chart penjualan.',
    output: 'Laporan visual penjualan 6 bulan',
  },
  {
    month: 'Bulan 6',
    meeting: 'Pertemuan 23',
    levelLabel: 'Mahir',
    sheetName: '11_Proyek_Akhir_Dashboard',
    topic: 'Merancang Mini Dashboard & Kartu KPI',
    objective: 'Mengintegrasikan rumus dinamis ke dalam dashboard.',
    activity: 'Menghubungkan 4 KPI Scorecard dan tabel ringkasan ke Sheet 10.',
    output: 'Mini Dashboard Penjualan interaktif',
  },
  {
    month: 'Bulan 6',
    meeting: 'Pertemuan 24',
    levelLabel: 'Mahir',
    sheetName: '11_Proyek_Akhir_Dashboard',
    topic: 'Finalisasi, Audit Rumus & Presentasi Proyek Akhir',
    objective: 'Mempresentasikan insight bisnis dan mempertahankan karya.',
    activity: 'Presentasi dashboard dan penilaian sesuai Rubrik Proyek Akhir.',
    output: 'Kelulusan Program & Sertifikat',
  },
];

export const ACCELERATE_VIP_MODULES: AccelerateVipModuleMeta[] = [
  {
    moduleNumber: 1,
    code: 'VIP-01',
    sheetName: '01_Formatting',
    phase: 'Pemula',
    monthLabel: 'Bulan 1',
    sessionLabel: 'Pertemuan 1–2',
    title: 'MATERI 1: FORMATTING DASAR & NUMBER FORMAT',
    shortTitle: 'Formatting Dasar',
    targetWpm: 30,
    typingTaskKey: 'VIP-M1-10M',
    instructions: [
      'Atur jenis font, ukuran, perataan teks (Alignment), Wrap Text pada kolom Catatan Panjang, dan sesuaikan lebar kolom.',
      'Ubah format Tanggal Masuk menjadi DD/MM/YYYY, Harga Satuan menjadi Currency (Rp), dan Diskon menjadi Percentage (%).',
    ],
    formulas: [
      {
        label: 'Format Tanggal (Number Format)',
        syntax: 'DD/MM/YYYY',
        cellExample: 'Sel Tanggal (angka seri 46027)',
        resultExample: '05/01/2026',
        explanation:
          'Buka Format -> Number -> Custom date/number di Google Sheets/Excel, jangan mengetik tanggal sebagai teks manual.',
      },
      {
        label: 'Format Mata Uang Rupiah',
        syntax: '"Rp"#,##0',
        cellExample: 'Sel Harga (nilai 4500)',
        resultExample: 'Rp4,500',
        explanation:
          'Biarkan nilai sel berupa angka murni (4500) lalu terapkan format Accounting/Currency agar bisa dihitung dengan rumus.',
      },
      {
        label: 'Format Persentase (%)',
        syntax: '0%',
        cellExample: 'Sel Diskon (nilai 0.05)',
        resultExample: '5%',
        explanation:
          'Angka desimal 0.05 otomatis tampil menjadi 5% saat diberi format Percent.',
      },
    ],
    previewTitle: 'Daftar Harga Alat Tulis Koperasi Sekolah',
    previewHeaders: ['No', 'Nama Barang', 'Kategori', 'Tanggal Masuk', 'Harga Satuan', 'Diskon'],
    previewRows: [
      ['1', 'Buku Tulis Sinar Dunia 38 Lembar', 'Buku', '05/01/2026', 'Rp4,500', '5%'],
      ['2', 'Pulpen Pilot G2 Hitam 0.5mm', 'Alat Tulis', '06/01/2026', 'Rp18,500', '10%'],
      ['3', 'Pensil 2B Faber-Castell', 'Alat Tulis', '08/01/2026', 'Rp5,000', '5%'],
      ['7', 'Kertas HVS A4 80gr (1 Rim)', 'Kertas', '15/01/2026', 'Rp52,000', '20%'],
    ],
    mentorChecklist: [
      'Wrap Text aktif pada kolom Catatan Panjang & lebar kolom proporsional',
      'Kolom Tanggal berformat DD/MM/YYYY, Harga berformat Rp, Diskon berformat %',
    ],
  },
  {
    moduleNumber: 2,
    code: 'VIP-02',
    sheetName: '02_Border_Fill_Merge',
    phase: 'Pemula',
    monthLabel: 'Bulan 1',
    sessionLabel: 'Pertemuan 3–4',
    title: 'MATERI 2: BORDER, FILL COLOR & MERGE CELLS',
    shortTitle: 'Border, Fill & Merge',
    targetWpm: 30,
    typingTaskKey: 'VIP-M2-10M',
    instructions: [
      'Gabungkan sel judul dan header bertingkat (Merge & Center) pada tabel Jadwal Pelajaran & Rekap Kas Kelas.',
      'Tambahkan garis tepi (All Borders & Thick Outside Border) serta warna latar (Fill Color) untuk membedakan header dan baris total.',
      'Lengkapi total mingguan per siswa dan total kas per minggu menggunakan rumus SUM.',
    ],
    formulas: [
      {
        label: 'Total Kas per Siswa (Horizontal)',
        syntax: '=SUM(C19:F19)',
        cellExample: 'G19',
        resultExample: '20000',
        explanation:
          'Menjumlahkan iuran Minggu 1 sampai Minggu 4 milik Andi Wijaya.',
      },
      {
        label: 'Total Kas per Minggu (Vertikal)',
        syntax: '=SUM(C19:C23)',
        cellExample: 'C24',
        resultExample: '25000',
        explanation:
          'Menjumlahkan seluruh kas siswa pada kolom Minggu 1.',
      },
      {
        label: 'Grand Total Kas Kelas',
        syntax: '=SUM(G19:G23)',
        cellExample: 'G24',
        resultExample: '90000',
        explanation:
          'Menjumlahkan total seluruh siswa pada baris paling bawah kanan.',
      },
    ],
    previewTitle: 'Rekap Kas Kelas Mingguan (Acuan Hasil)',
    previewHeaders: ['Nama Siswa', 'Minggu 1', 'Minggu 2', 'Minggu 3', 'Minggu 4', 'Total'],
    previewRows: [
      ['Andi Wijaya', '5.000', '5.000', '5.000', '5.000', '20.000'],
      ['Budi Pratama', '5.000', '5.000', '0', '5.000', '15.000'],
      ['Citra Kirana', '5.000', '5.000', '5.000', '5.000', '20.000'],
      ['Total Kas', '25.000', '20.000', '20.000', '25.000', '90.000'],
    ],
    mentorChecklist: [
      'Judul & header tergabung rapi dengan Merge & Center',
      'All Borders, Thick Outside Border, Fill Color, dan rumus SUM aktif',
    ],
  },
  {
    moduleNumber: 3,
    code: 'VIP-03',
    sheetName: '03_Pembuatan_Form',
    phase: 'Pemula',
    monthLabel: 'Bulan 2',
    sessionLabel: 'Pertemuan 5–6',
    title: 'MATERI 3: PEMBUATAN FORMULIR & DATA VALIDATION',
    shortTitle: 'Formulir & Dropdown',
    targetWpm: 30,
    typingTaskKey: 'VIP-M3-10M',
    instructions: [
      'Lengkapi kerangka Formulir Pendaftaran Ekstrakurikuler dan Kuitansi Pembayaran Seragam dengan border, fill color, dan merge cells yang rapi.',
      'Gunakan Data Validation (Dropdown) pada kolom Pilihan Ekstrakurikuler dan atur format mata uang pada Kuitansi.',
    ],
    formulas: [
      {
        label: 'Data Validation — Dropdown List',
        syntax: 'Data -> Data validation -> Dropdown (List of items)',
        cellExample: 'Sel Pilihan Ekstrakurikuler',
        resultExample: 'Pramuka, PMR, Paskibra, Basket, KIR',
        explanation:
          'Membuat pilihan dropdown agar pengisi formulir tidak salah mengetik nama ekstrakurikuler.',
      },
      {
        label: 'Format Mata Uang Kuitansi',
        syntax: '"Rp"#,##0',
        cellExample: 'Sel Jumlah (Rp): 350000',
        resultExample: 'Rp350,000',
        explanation:
          'Mengubah angka nominal pembayaran seragam menjadi tampilan Rupiah resmi.',
      },
    ],
    previewTitle: 'Acuan Layout Formulir & Kuitansi',
    previewHeaders: ['Field Formulir', 'Isian Contoh', 'Field Kuitansi', 'Isian Contoh'],
    previewRows: [
      ['Nama Lengkap', 'Aulia Putri Rahmadani', 'No. Kuitansi', 'KWT-2026-001'],
      ['NIS / Kelas', '202601045 / VIII-A', 'Sudah Terima Dari', 'Aulia Putri Rahmadani (VIII-A)'],
      ['Pilihan Ekstrakurikuler', 'Pramuka (Dropdown)', 'Untuk Pembayaran', 'Paket Seragam Sekolah'],
      ['No. HP Orang Tua', '0812-3456-7890', 'Jumlah (Rp)', 'Rp350,000'],
    ],
    mentorChecklist: [
      'Struktur formulir & kuitansi rapi siap cetak (merge & border tepat)',
      'Dropdown Data Validation Pilihan Ekstrakurikuler aktif dan nominal berformat Rp',
    ],
  },
  {
    moduleNumber: 4,
    code: 'VIP-04',
    sheetName: '04_Logika_dan_Rumus_Dasar',
    phase: 'Pemula',
    monthLabel: 'Bulan 2',
    sessionLabel: 'Pertemuan 7–9',
    title: 'MATERI 4: RUMUS DASAR, REFERENSI ABSOLUT & LOGIKA IF TUNGGAL',
    shortTitle: 'Rumus Dasar & IF',
    targetWpm: 32,
    typingTaskKey: 'VIP-M4-10M',
    instructions: [
      'Hitung Nilai Akhir menggunakan AVERAGE dan Status Kelulusan menggunakan IF terhadap sel KKM (J10 / U10) dengan referensi absolut ($J$10 / $U$10).',
      'Lengkapi baris ringkasan (Total, Rata-rata, Nilai Tertinggi, Terendah, Jumlah Siswa) pada kolom nilai.',
    ],
    formulas: [
      {
        label: 'Rata-rata Nilai per Siswa',
        syntax: '=AVERAGE(D11:F11)',
        cellExample: 'G11',
        resultExample: '81.7',
        explanation: 'Menghitung rata-rata Tugas, UTS, dan UAS untuk baris pertama.',
      },
      {
        label: 'Status Kelulusan dengan Referensi Absolut ($)',
        syntax: '=IF(G11>=$J$10,"Lulus","Remedial")',
        cellExample: 'H11',
        resultExample: 'Lulus',
        explanation:
          'Tanda $ pada $J$10 mengunci sel KKM (75) supaya tidak bergeser saat rumus ditarik ke bawah.',
      },
      {
        label: 'Ringkasan Statistik Kolom (SUM, AVERAGE, MAX, MIN, COUNT)',
        syntax: '=SUM(D11:D20) | =AVERAGE(D11:D20) | =MAX(D11:D20) | =MIN(D11:D20) | =COUNT(D11:D20)',
        cellExample: 'D21:D25',
        resultExample: '769 | 76.9 | 92 | 60 | 10',
        explanation:
          'Kelima fungsi dasar ini dipakai untuk melengkapi baris rekap statistik di bagian bawah tabel.',
      },
    ],
    previewTitle: 'Rekap Nilai Ujian Siswa (KKM = 75)',
    previewHeaders: ['No', 'Nama Siswa', 'Tugas', 'UTS', 'UAS', 'Nilai Akhir', 'Status'],
    previewRows: [
      ['1', 'Ahmad Fauzi', '82', '78', '85', '81.7', 'Lulus'],
      ['2', 'Budi Santoso', '70', '68', '72', '70.0', 'Remedial'],
      ['3', 'Citra Lestari', '88', '90', '92', '90.0', 'Lulus'],
      ['6', 'Fitriani Putri', '92', '88', '95', '91.7', 'Lulus'],
    ],
    mentorChecklist: [
      'Kolom Nilai Akhir memakai AVERAGE dan Status memakai IF dengan $ absolut pada KKM',
      'Kelima baris ringkasan (SUM, AVERAGE, MAX, MIN, COUNT) terisi rumus aktif',
    ],
  },
  {
    moduleNumber: 5,
    code: 'VIP-05',
    sheetName: '05_Logika_Bertingkat',
    phase: 'Menengah',
    monthLabel: 'Bulan 3',
    sessionLabel: 'Pertemuan 10–12',
    title: 'MATERI 5: LOGIKA BERTINGKAT (NESTED IF, AND, OR & IFERROR)',
    shortTitle: 'Nested IF, AND/OR',
    targetWpm: 32,
    typingTaskKey: 'VIP-M5-10M',
    instructions: [
      'Tentukan Predikat menggunakan Nested IF/IFS (A >= 90, B >= 80, C >= 70, D < 70).',
      'Tentukan Status Beasiswa menggunakan kombinasi IF + AND + OR sesuai tabel kriteria (Nilai >= 85 DAN Kehadiran >= 90%, ATAU Juara Lomba = "Ya").',
      'Gunakan IFERROR pada kolom Keterangan untuk menghitung rasio Nilai terhadap Kehadiran tanpa error #DIV/0! jika ada nilai nol.',
    ],
    formulas: [
      {
        label: 'Nested IF (Predikat A / B / C / D)',
        syntax: '=IF(D11>=90,"A",IF(D11>=80,"B",IF(D11>=70,"C","D")))',
        cellExample: 'G11',
        resultExample: 'A',
        explanation:
          'Mengevaluasi rentang nilai dari yang paling tinggi (90) berurutan turun ke kategori D.',
      },
      {
        label: 'Kombinasi IF + OR + AND (Seleksi Beasiswa)',
        syntax: '=IF(OR(AND(D11>=85,E11>=0.9),F11="Ya"),"Lolos","Tidak Lolos")',
        cellExample: 'H11',
        resultExample: 'Lolos',
        explanation:
          'Siswa lolos jika memenuhi Jalur Akademik (Nilai >= 85 DAN Kehadiran >= 90%) ATAU Jalur Lomba ("Ya").',
      },
      {
        label: 'Penanganan Pembagian Nol dengan IFERROR',
        syntax: '=IFERROR(D11/(E11*100),"Data Tidak Valid")',
        cellExample: 'I11 / I18',
        resultExample: '0.97 | Data Tidak Valid',
        explanation:
          'Mengganti pesan error #DIV/0! pada baris kehadiran 0% dengan teks ramah "Data Tidak Valid".',
      },
    ],
    previewTitle: 'Evaluasi Predikat & Seleksi Beasiswa',
    previewHeaders: ['Nama Siswa', 'Nilai', 'Kehadiran', 'Juara Lomba', 'Predikat', 'Beasiswa', 'Rasio'],
    previewRows: [
      ['Kartika Sari', '92', '95%', 'Ya', 'A', 'Lolos', '0.97'],
      ['Maya Puspita', '88', '85%', 'Tidak', 'B', 'Tidak Lolos', '1.04'],
      ['Nanda Pratama', '78', '90%', 'Ya', 'C', 'Lolos', '0.87'],
      ['Rizky Aditya', '82', '0%', 'Tidak', 'B', 'Tidak Lolos', 'Data Tidak Valid'],
    ],
    mentorChecklist: [
      'Predikat A/B/C/D memakai Nested IF atau IFS dengan batas nilai tepat',
      'Status Beasiswa memakai kombinasi IF+AND+OR dan Rasio dibungkus IFERROR',
    ],
  },
  {
    moduleNumber: 6,
    code: 'VIP-06',
    sheetName: '06_Agregasi_Bersyarat',
    phase: 'Menengah',
    monthLabel: 'Bulan 3–4',
    sessionLabel: 'Pertemuan 13–14',
    title: 'MATERI 6: AGREGASI BERSYARAT (SUMIF, COUNTIF, SUMIFS, AVERAGEIF & RANK)',
    shortTitle: 'SUMIF, SUMIFS & RANK',
    targetWpm: 32,
    typingTaskKey: 'VIP-M6-10M',
    instructions: [
      'Lengkapi kolom Total Harga (=Qty * Harga Satuan) pada tabel transaksi kantin.',
      'Kerjakan Tabel Rekap Latihan di sebelah kanan menggunakan rumus SUMIF, COUNTIF, SUMIFS, AVERAGEIF, dan RANK.',
    ],
    formulas: [
      {
        label: 'Perkalian Total Harga per Transaksi',
        syntax: '=F11*G11',
        cellExample: 'H11',
        resultExample: '36000',
        explanation: 'Mengalikan kolom Qty (F11) dengan Harga Satuan (G11).',
      },
      {
        label: 'SUMIF (1 Kriteria Kategori)',
        syntax: '=SUMIF($D$11:$D$22,"Makanan",$H$11:$H$22)',
        cellExample: 'L11',
        resultExample: '172000',
        explanation: 'Menjumlahkan omzet khusus kategori "Makanan" dari tabel transaksi.',
      },
      {
        label: 'COUNTIF (Jumlah Transaksi Kasir)',
        syntax: '=COUNTIF($C$11:$C$22,"Ani")',
        cellExample: 'L14',
        resultExample: '5',
        explanation: 'Menghitung berapa kali kasir Ani melayani transaksi.',
      },
      {
        label: 'SUMIFS (Multi-Kriteria)',
        syntax: '=SUMIFS($H$11:$H$22,$D$11:$D$22,"Makanan",$C$11:$C$22,"Ani")',
        cellExample: 'L17',
        resultExample: '100000',
        explanation:
          'Menjumlahkan omzet jika Kategori = "Makanan" DAN Kasir = "Ani". Range jumlah diletakkan di argumen pertama.',
      },
      {
        label: 'AVERAGEIF & RANK',
        syntax: '=AVERAGEIF($D$11:$D$22,"Makanan",$H$11:$H$22) | =RANK(H11,$H$11:$H$22)',
        cellExample: 'L20 & L23',
        resultExample: '34400 | 2',
        explanation:
          'AVERAGEIF menghitung rata-rata penjualan kategori tertentu; RANK menentukan peringkat nilai transaksi.',
      },
    ],
    previewTitle: 'Acuan Tabel Rekap Agregasi Kantin',
    previewHeaders: ['Latihan / Kriteria Rekap', 'Fungsi', 'Hasil Acuan'],
    previewRows: [
      ['Total Penjualan Makanan', 'SUMIF', 'Rp172.000'],
      ['Jumlah Transaksi Kasir Ani', 'COUNTIF', '5'],
      ['Penjualan Makanan oleh Ani', 'SUMIFS', 'Rp100.000'],
      ['Rata-rata Penjualan Makanan', 'AVERAGEIF', 'Rp34.400'],
      ['Peringkat Transaksi Baris Pertama', 'RANK', '2'],
    ],
    mentorChecklist: [
      'Kolom Total Harga memakai rumus perkalian Qty * Harga Satuan',
      'Tabel Rekap lengkap dengan SUMIF, COUNTIF, SUMIFS, AVERAGEIF, dan RANK',
    ],
  },
  {
    moduleNumber: 7,
    code: 'VIP-07',
    sheetName: '07_Fungsi_Teks_Tanggal',
    phase: 'Menengah',
    monthLabel: 'Bulan 4',
    sessionLabel: 'Pertemuan 15–16',
    title: 'MATERI 7: FUNGSI TEKS & TANGGAL',
    shortTitle: 'Teks & Tanggal',
    targetWpm: 32,
    typingTaskKey: 'VIP-M7-10M',
    instructions: [
      'Ekstrak Tahun Masuk (LEFT), Jurusan (MID), dan No Urut (RIGHT) dari Kode NIS (contoh: 2026-IPA-001).',
      'Rapikan Nama Mentah yang berantakan spasi dan hurufnya menggunakan TRIM & PROPER.',
      'Hitung Usia (Tahun) menggunakan DATEDIF & TODAY, serta buat Email Sekolah memakai LOWER, SUBSTITUTE, TRIM, dan "&".',
    ],
    formulas: [
      {
        label: 'Ekstrak Kode NIS (LEFT, MID, RIGHT)',
        syntax: '=LEFT(B11,4) | =MID(B11,6,3) | =RIGHT(B11,3)',
        cellExample: 'E11 | F11 | G11',
        resultExample: '2026 | IPA | 001',
        explanation:
          'LEFT mengambil 4 karakter awal, MID mengambil 3 karakter mulai posisi ke-6, RIGHT mengambil 3 karakter akhir.',
      },
      {
        label: 'Rapikan Spasi & Kapitalisasi (PROPER + TRIM)',
        syntax: '=PROPER(TRIM(C11))',
        cellExample: 'H11',
        resultExample: 'Budi Santoso',
        explanation: 'TRIM menghapus spasi berlebih; PROPER mengubah ke format Title Case.',
      },
      {
        label: 'Hitung Usia Otomatis (DATEDIF + TODAY)',
        syntax: '=DATEDIF(D11,TODAY(),"Y")',
        cellExample: 'I11',
        resultExample: '18',
        explanation: 'Menghitung selisih tahun penuh ("Y") antara Tanggal Lahir dan tanggal hari ini.',
      },
      {
        label: 'Generate Email Sekolah Otomatis',
        syntax: '=LOWER(SUBSTITUTE(TRIM(C11)," ","."))&"@sekolah.sch.id"',
        cellExample: 'J11',
        resultExample: 'budi.santoso@sekolah.sch.id',
        explanation:
          'Membersihkan spasi awal/akhir, mengganti spasi tengah dengan titik, mengecilkan huruf, lalu menyambung domain email.',
      },
    ],
    previewTitle: 'Tabel Pengolahan Kode Siswa & Usia',
    previewHeaders: ['Kode NIS', 'Tahun', 'Jurusan', 'Urut', 'Nama Rapi', 'Email Sekolah'],
    previewRows: [
      ['2026-IPA-001', '2026', 'IPA', '001', 'Budi Santoso', 'budi.santoso@sekolah.sch.id'],
      ['2026-IPS-002', '2026', 'IPS', '002', 'Siti Aminah', 'siti.aminah@sekolah.sch.id'],
      ['2025-BHS-008', '2025', 'BHS', '008', 'Dewi Lestari', 'dewi.lestari@sekolah.sch.id'],
    ],
    mentorChecklist: [
      'LEFT, MID, RIGHT memecah kode NIS dengan akurat',
      'PROPER(TRIM(...)), DATEDIF+TODAY, dan rumus pembuatan Email Sekolah aktif tanpa error',
    ],
  },
  {
    moduleNumber: 8,
    code: 'VIP-08',
    sheetName: '08_Lookup_Referensi',
    phase: 'Menengah-Mahir',
    monthLabel: 'Bulan 5',
    sessionLabel: 'Pertemuan 17–19',
    title: 'MATERI 8: FUNGSI LOOKUP & REFERENSI',
    shortTitle: 'VLOOKUP & INDEX-MATCH',
    targetWpm: 34,
    typingTaskKey: 'VIP-M8-10M',
    instructions: [
      'Lengkapi Tabel Transaksi Kasir menggunakan VLOOKUP (Nama Produk), INDEX-MATCH (Harga Satuan), dan HLOOKUP (Persen Diskon).',
      'Hitung Total Bayar setelah diskon. Wajib gunakan referensi absolut ($) pada tabel master & tabel diskon horizontal.',
    ],
    formulas: [
      {
        label: 'VLOOKUP — Nama Produk',
        syntax: '=VLOOKUP(C20,$B$12:$E$16,2,FALSE)',
        cellExample: 'E20',
        resultExample: 'Buku Tulis Campus 50 Lbr',
        explanation:
          'Mencari Kode Produk (C20) secara vertikal pada kolom 1 tabel Master lalu mengambil nilai kolom ke-2 (FALSE = cocok persis).',
      },
      {
        label: 'INDEX + MATCH — Harga Satuan Dinamis',
        syntax: '=INDEX($E$12:$E$16,MATCH(C20,$B$12:$B$16,0))',
        cellExample: 'F20',
        resultExample: 'Rp6,500',
        explanation:
          'MATCH mencari nomor baris Kode Produk, kemudian INDEX mengambil harga pada baris yang sesuai dari kolom Harga.',
      },
      {
        label: 'HLOOKUP — Diskon Bertingkat Horizontal (TRUE)',
        syntax: '=HLOOKUP(D20,$H$11:$J$12,2,TRUE)',
        cellExample: 'G20',
        resultExample: '10%',
        explanation:
          'Mencari Qty (D20) pada tabel horizontal Minimal Qty (1, 5, 10) memakai TRUE (approximate match) agar Qty 12 otomatis mendapat diskon >=10.',
      },
      {
        label: 'Total Bayar Setelah Diskon',
        syntax: '=D20*F20*(1-G20)',
        cellExample: 'H20',
        resultExample: 'Rp70,200',
        explanation: 'Mengalikan Qty x Harga Satuan x (100% - Persen Diskon).',
      },
    ],
    previewTitle: 'Tabel Transaksi Kasir (Acuan Hasil)',
    previewHeaders: ['No', 'Kode', 'Qty', 'Nama Produk', 'Harga Satuan', 'Diskon', 'Total Bayar'],
    previewRows: [
      ['1', 'BRG-01', '12', 'Buku Tulis Campus 50 Lbr', 'Rp6,500', '10%', 'Rp70,200'],
      ['2', 'BRG-03', '5', 'Kertas HVS A4 80gr (Rim)', 'Rp55,000', '5%', 'Rp261,250'],
      ['3', 'BRG-02', '3', 'Pulpen Zebra Sarasa 0.5', 'Rp22,000', '0%', 'Rp66,000'],
      ['5', 'BRG-05', '6', 'Tas Ransel Sekolah', 'Rp145,000', '5%', 'Rp826,500'],
    ],
    mentorChecklist: [
      'VLOOKUP, INDEX-MATCH, HLOOKUP (TRUE), dan rumus Total Bayar terpasang dengan $ absolut',
      'Tidak ada error #N/A, #REF!, atau kesalahan diskon kuantitas',
    ],
  },
  {
    moduleNumber: 9,
    code: 'VIP-09',
    sheetName: '09_Olahan_Data_Validasi',
    phase: 'Menengah-Mahir',
    monthLabel: 'Bulan 5–6',
    sessionLabel: 'Pertemuan 20–21',
    title: 'MATERI 9: OLAHAN DATA, VALIDASI & CONDITIONAL FORMATTING',
    shortTitle: 'Data Cleaning & Validasi',
    targetWpm: 34,
    typingTaskKey: 'VIP-M9-10M',
    instructions: [
      'Lakukan Data Cleaning pada tabel Pendaftar Lomba (Kotor/Mentah) dengan menghapus 2 baris duplikat (Remove Duplicates).',
      'Urutkan (Sort) data berdasarkan Skor Seleksi tertinggi (Z -> A) atau Tanggal Daftar, lalu aktifkan Filter.',
      'Terapkan Conditional Formatting (Skor < 75 Merah, >= 90 Hijau) dan Dropdown Data Validation pada Kelas & Status Verifikasi (Terverifikasi, Menunggu, Ditolak).',
    ],
    formulas: [
      {
        label: 'Remove Duplicates & Sort',
        syntax: 'Data -> Data cleanup -> Remove duplicates | Data -> Sort range',
        cellExample: 'Dataset Kotor (12 baris -> 10 baris bersih)',
        resultExample: 'LMB-005 & LMB-002 duplikat terhapus',
        explanation:
          'Menghapus entri ganda LMB-005 dan LMB-002, lalu mengurutkan Skor Seleksi dari terbesar ke terkecil.',
      },
      {
        label: 'Conditional Formatting Skor',
        syntax: 'Format -> Conditional formatting: Less than 75 (Merah), >= 90 (Hijau)',
        cellExample: 'Kolom Skor Seleksi',
        resultExample: '95 (Hijau), 74 / 68 / 64 (Merah)',
        explanation: 'Menyorot skor tinggi dan skor di bawah standar secara otomatis.',
      },
      {
        label: 'Dropdown Status Verifikasi',
        syntax: 'Data validation -> List: Terverifikasi, Menunggu, Ditolak',
        cellExample: 'Kolom Status Verifikasi',
        resultExample: 'Dropdown aktif di setiap baris',
        explanation: 'Menjaga konsistensi label verifikasi tanpa typo.',
      },
    ],
    previewTitle: 'Data Pendaftar Lomba (Bersih & Terurut)',
    previewHeaders: ['ID Pendaftar', 'Tanggal Daftar', 'Nama Siswa', 'Kelas', 'Skor', 'Status'],
    previewRows: [
      ['LMB-001', '05/03/2026', 'Dewi Lestari', 'X IPA 1', '95', 'Terverifikasi'],
      ['LMB-005', '12/03/2026', 'Budi Santoso', 'XI IPA 1', '92', 'Terverifikasi'],
      ['LMB-007', '14/03/2026', 'Nadia Kusuma', 'XI IPA 2', '91', 'Terverifikasi'],
      ['LMB-003', '09/03/2026', 'Fajar Nugroho', 'X IPA 2', '64', 'Ditolak'],
    ],
    mentorChecklist: [
      '2 baris duplikat bersih terhapus & dataset terurut sesuai skor',
      'Conditional Formatting (<75 Merah, >=90 Hijau) dan Dropdown Status aktif',
    ],
  },
  {
    moduleNumber: 10,
    code: 'VIP-10',
    sheetName: '10_Pivot_dan_Grafik',
    phase: 'Mahir',
    monthLabel: 'Bulan 6',
    sessionLabel: 'Pertemuan 22',
    title: 'MATERI 10: PIVOT TABLE & VISUALISASI GRAFIK',
    shortTitle: 'Pivot & 3 Grafik',
    targetWpm: 35,
    typingTaskKey: 'VIP-M10-10M',
    instructions: [
      'Hitung Total Omzet (=Qty * Harga Satuan) pada 18 transaksi dataset Toko Buku Siswa (Jan–Jun).',
      'Lengkapi 3 Tabel Rekap (per Cabang, per Bulan, per Kategori) menggunakan rumus SUMIF.',
      'Buat minimal 1 Pivot Table serta 3 jenis grafik utama: Bar Chart Cabang, Line Chart Tren Bulanan, dan Pie Chart Kategori.',
    ],
    formulas: [
      {
        label: 'Total Omzet Transaksi',
        syntax: '=F11*G11',
        cellExample: 'H11',
        resultExample: 'Rp1,020,000',
        explanation: 'Mengalikan Qty (F11) dengan Harga Satuan (G11) pada dataset.',
      },
      {
        label: 'Rekap Omzet per Cabang (SUMIF)',
        syntax: '=SUMIF($D$11:$D$28,J11,$H$11:$H$28)',
        cellExample: 'K11',
        resultExample: 'Jakarta: Rp7,940,000',
        explanation: 'Mengagregasi omzet total masing-masing cabang Jakarta, Bandung, dan Surabaya.',
      },
      {
        label: 'Rekap Omzet per Bulan & Kategori (SUMIF)',
        syntax: '=SUMIF($C$11:$C$28,J16,$H$11:$H$28) | =SUMIF($E$11:$E$28,J24,$H$11:$H$28)',
        cellExample: 'K16 | K24',
        resultExample: 'Januari: Rp2,245,000 | Buku Pelajaran: Rp10,480,000',
        explanation: 'Membentuk ringkasan bulanan dan kategori sebagai sumber grafik Line & Pie Chart.',
      },
    ],
    previewTitle: 'Ringkasan Omzet Toko Buku (Acuan)',
    previewHeaders: ['Dimensi', 'Label', 'Total Omzet Acuan'],
    previewRows: [
      ['Cabang', 'Jakarta / Bandung / Surabaya', 'Rp7.940.000 / Rp6.825.000 / Rp5.152.000'],
      ['Kategori', 'Buku Pelajaran / Novel / Alat Tulis', 'Rp10.480.000 / Rp5.783.000 / Rp3.654.000'],
      ['Bulan Awal–Akhir', 'Januari -> Juni', 'Rp2.245.000 -> Rp4.290.000 (Total Rp19.917.000)'],
    ],
    mentorChecklist: [
      'Ketiga tabel rekap SUMIF & Pivot Table cocok total Rp19.917.000',
      'Terdapat 3 grafik (Bar Cabang, Line Bulanan, Pie Kategori) dengan judul & label jelas',
    ],
  },
  {
    moduleNumber: 11,
    code: 'VIP-11',
    sheetName: '11_Proyek_Akhir_Dashboard',
    phase: 'Mahir',
    monthLabel: 'Bulan 6',
    sessionLabel: 'Pertemuan 23–24',
    title: 'MATERI 11: MINI DASHBOARD PENJUALAN TOKO BUKU SISWA',
    shortTitle: 'Mini Dashboard KPI',
    targetWpm: 35,
    typingTaskKey: 'VIP-M11-10M',
    instructions: [
      'Buat 4 Kartu KPI dinamis (Total Omzet, Total Transaksi, Rata-rata Transaksi, Omzet Cabang Terlaris) yang terhubung lintas-sheet ke dataset Sheet 10_Pivot_dan_Grafik.',
      'Lengkapi Tabel Ringkasan per Cabang & Kategori beserta Kontribusi (%) dengan SUMIF dan IFERROR lintas-sheet, lalu buat grafik ringkasan di bawahnya.',
    ],
    formulas: [
      {
        label: '4 KPI Scorecard Lintas-Sheet',
        syntax:
          "=SUM('10_Pivot_dan_Grafik'!H11:H28) | =COUNT('10_Pivot_dan_Grafik'!F11:F28) | =AVERAGE('10_Pivot_dan_Grafik'!H11:H28) | =MAX(C18:C20)",
        cellExample: 'C47:C50',
        resultExample: 'Rp19,917,000 | 18 | Rp1,106,500 | Rp7,940,000 (Jakarta)',
        explanation:
          'Gunakan nama sheet dalam tanda petik tunggal + tanda seru (\'10_Pivot_dan_Grafik\'!) untuk menarik data antar-sheet.',
      },
      {
        label: 'SUMIF Lintas-Sheet & Kontribusi (%)',
        syntax:
          "=SUMIF('10_Pivot_dan_Grafik'!$D$11:$D$28,B18,'10_Pivot_dan_Grafik'!$H$11:$H$28) & =IFERROR(C18/$C$21,0)",
        cellExample: 'C18 & D18',
        resultExample: 'Rp7,940,000 & 39.9%',
        explanation:
          'Menghitung omzet per cabang dan persentase kontribusinya secara otomatis tanpa error pembagian nol.',
      },
      {
        label: 'Nama Cabang Terlaris Otomatis (INDEX + MATCH + MAX)',
        syntax: '=INDEX(B18:B20,MATCH(MAX(C18:C20),C18:C20,0))',
        cellExample: 'D50',
        resultExample: 'Jakarta',
        explanation: 'Menemukan cabang dengan omzet tertinggi secara dinamis.',
      },
    ],
    previewTitle: 'Target 4 Kartu KPI & Kontribusi Cabang',
    previewHeaders: ['KPI / Cabang', 'Nilai Acuan', 'Kontribusi (%)'],
    previewRows: [
      ['Total Omzet', 'Rp19,917,000', '100.0% (18 Transaksi)'],
      ['Rata-rata Transaksi', 'Rp1,106,500', '—'],
      ['Jakarta (Terlaris)', 'Rp7,940,000', '39.9%'],
      ['Bandung / Surabaya', 'Rp6,825,000 / Rp5,152,000', '34.3% / 25.9%'],
    ],
    mentorChecklist: [
      'Keempat KPI dinamis terhubung langsung ke Sheet 10 tanpa angka ketik manual',
      'Tabel kontribusi (%) memakai IFERROR dan grafik ringkasan tertata profesional',
    ],
  },
  {
    moduleNumber: 12,
    code: 'VIP-12',
    sheetName: '13_Tugas_Akhir_Komprehensif',
    phase: 'Ujian Akhir',
    monthLabel: 'Bulan 6 (Penutup)',
    sessionLabel: 'Pertemuan 24 · Ujian Praktik Penutup',
    title: 'TUGAS AKHIR KOMPREHENSIF (10 MISI UJIAN PRAKTIK)',
    shortTitle: 'Tugas Akhir (10 Misi)',
    targetWpm: 35,
    typingTaskKey: 'VIP-M12-10M',
    instructions: [
      'Misi 1 (Data Cleaning & Persiapan): Salin Bahan 3 (14 baris) ke area kerja Anda, hapus 2 transaksi duplikat (2026-JKT-002 & 2026-JKT-005), lalu urutkan berdasarkan Tanggal Transaksi.',
      'Misi 2 (Formatting, Border, Fill & Merge): Rapikan Tabel Master Produk, Tabel Diskon, dan Tabel Transaksi dengan Merge & Center, All Borders & Thick Outside Border, Wrap Text, serta Number Format (Rp, %, DD/MM/YYYY).',
      'Misi 3 (Fungsi Teks & Tanggal): Ekstrak Tahun (LEFT), Kode Cabang (MID), No Urut (RIGHT) dari Kode Transaksi; rapikan Nama Pembeli (TRIM + PROPER); hitung Usia Pembeli (DATEDIF + TODAY).',
      'Misi 4 (Lookup & Referensi Absolut): Tarik Nama Produk & Kategori (VLOOKUP), Harga Satuan (INDEX-MATCH/XLOOKUP), dan Persen Diskon (HLOOKUP berdasarkan Qty) dengan referensi absolut ($).',
      'Misi 5 (Rumus Dasar & Logika Bertingkat): Hitung Subtotal, Nilai Diskon, dan Total Bayar dengan IFERROR; buat Kategori Belanja dengan Nested IF/IFS (>=200.000 "Prioritas", >=100.000 "Reguler", <100.000 "Hemat"); buat Bonus Voucher dengan IF+AND/OR ("Dapat Voucher" jika Member="Ya" DAN Total Bayar>=150.000, ATAU Qty>=10).',
      'Misi 6 (Data Validation & Conditional Formatting): Tambahkan kolom Status Pembayaran ber-Dropdown (Lunas, Pending, Batal) dan Conditional Formatting Total Bayar (Hijau >=200.000, Merah <100.000).',
      'Misi 7 (Agregasi Bersyarat & Ranking): Buat tabel rekap SUMIF per Kategori, COUNTIF per Kasir, SUMIFS Cabang & Kategori, AVERAGEIF, RANK, serta baris SUM, AVERAGE, MAX, MIN, COUNT.',
      'Misi 8 (Pembuatan Form): Rancang 1 kerangka Struk Bukti Transaksi siap cetak yang menarik data transaksi secara dinamis.',
      'Misi 9 (Pivot Table & Grafik): Buat minimal 1 Pivot Table rekap omzet Cabang/Kategori dan minimal 2 Grafik (Bar/Column & Pie Chart).',
      'Misi 10 (Mini Dashboard): Susun Mini Dashboard ringkas berisi minimal 4 Kartu KPI dinamis (Total Omzet, Total Transaksi, Rata-rata Belanja, Produk/Cabang Terlaris).',
    ],
    formulas: [
      {
        label: 'Misi 3 — Ekstrak Kode & Teks',
        syntax:
          '=LEFT(A30,4) | =MID(A30,6,3) | =RIGHT(A30,3) | =PROPER(TRIM(B30)) | =DATEDIF(C30,TODAY(),"Y")',
        explanation: 'Merapikan kode transaksi, nama pembeli berantakan, dan usia pembeli.',
      },
      {
        label: 'Misi 4 — Lookup Multi-Tabel ($)',
        syntax:
          '=VLOOKUP(Kode,$Master,2,FALSE) | =INDEX($Harga,MATCH(Kode,$KodeMaster,0)) | =HLOOKUP(Qty,$Diskon,2,TRUE)',
        explanation: 'Mengisi Nama Produk, Harga Satuan, dan Diskon otomatis berdasarkan Bahan 1 & 2.',
      },
      {
        label: 'Misi 5 — Nested IF + IF(OR(AND(...))) + IFERROR',
        syntax:
          '=IF(Total>=200000,"Prioritas",IF(Total>=100000,"Reguler","Hemat")) | =IF(OR(AND(Member="Ya",Total>=150000),Qty>=10),"Dapat Voucher","-")',
        explanation: 'Menerapkan pengelompokan segmen belanja dan kelayakan Bonus Voucher otomatis.',
      },
      {
        label: 'Misi 7 & 10 — Rekap & Dashboard KPI',
        syntax: 'SUMIF, COUNTIF, SUMIFS, AVERAGEIF, RANK + SUM/COUNT/AVERAGE/MAX',
        explanation: 'Menyatukan seluruh ringkasan performa transaksi ke dalam 4 Kartu KPI.',
      },
    ],
    previewTitle: 'Bahan Ujian: Tabel Master Produk & Diskon Horizontal',
    previewHeaders: ['Kode', 'Nama Produk', 'Kategori', 'Harga Satuan', 'Qty Min Diskon'],
    previewRows: [
      ['BK-01', 'Buku Pemrograman Dasar', 'Buku', 'Rp85,000', 'Min 1: 0% | Min 5: 5% | Min 10: 10%'],
      ['BK-02', 'Modul Desain Grafis', 'Buku', 'Rp65,000', '(Bahan 3: 14 baris transaksi mentah termasuk 2 duplikat)'],
      ['AT-01', 'Paket Alat Tulis Lengkap', 'Alat Tulis', 'Rp35,000', 'Kasir: Rina, Dimas, Sari'],
      ['AT-02', 'Kalkulator Ilmiah', 'Alat Tulis', 'Rp125,000', 'Lengkapi seluruh 10 Misi pada sheet 13'],
      ['AK-01', 'Flashdisk 64GB USB 3.0', 'Aksesoris', 'Rp95,000', 'Penilaian berdasar Rubrik 4 Kriteria (Min >= 90)'],
    ],
    mentorChecklist: [
      'Seluruh Misi 1–6 (Cleaning, Formatting, Teks/Tanggal, Lookup, Logika, Validasi) selesai benar',
      'Seluruh Misi 7–10 (Agregasi, Struk Form, Pivot/Grafik, Mini Dashboard 4 KPI) lengkap tanpa #REF!/#DIV/0!',
      'Memenuhi Rubrik Penilaian Akhir & berhak menerbitkan Sertifikat Kelulusan Accelerate VIP',
    ],
  },
];

export function getVipModuleMeta(
  moduleNumber: AccelerateVipModuleNumber
): AccelerateVipModuleMeta {
  return (
    ACCELERATE_VIP_MODULES.find((m) => m.moduleNumber === moduleNumber) ??
    ACCELERATE_VIP_MODULES[0]
  );
}

export function normalizeVipProgress(
  student: Pick<StudentRecord, 'accelerateVipProgress'> | null | undefined
): AccelerateVipProgress {
  return computeSequentialVipState(student?.accelerateVipProgress);
}

export function isVipModuleUnlockedForStudent(
  moduleNumber: AccelerateVipModuleNumber,
  progress: AccelerateVipProgress
): boolean {
  if (moduleNumber === 1) return true;
  const sequential = computeSequentialVipState(progress);
  for (let m = 1; m < moduleNumber; m++) {
    if (sequential.modules[m]?.status !== 'passed') {
      return false;
    }
  }
  return true;
}
