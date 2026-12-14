import { Level3ModuleKind } from '../types/lms';

export interface Level3FormulaHint {
  cell: string;
  formula: string;
  note: string;
}

export interface Level3ModuleSpec {
  kind: Level3ModuleKind;
  code: string;
  appKind: 'docs' | 'sheets' | 'both';
  appUrl: string;
  appButtonLabel: string;
  title: string;
  summary: string;
  formatSpecs: string[];
  previewKind: 'doc' | 'table';
  hasKopAndEsignKit?: boolean;
  docPreview?: {
    headerCenter?: string[];
    title?: string;
    lines: string[];
    footerRight?: string[];
  };
  tablePreview?: {
    columns: string[];
    rows: string[][];
    formulaHints: Level3FormulaHint[];
  };
  copyLabel: string;
  copyContent: string;
  steps: string[];
}

export const LEVEL3_MODULE_SPECS: Record<Level3ModuleKind, Level3ModuleSpec> = {
  'p33-official-letter': {
    kind: 'p33-official-letter',
    code: 'L3–P33',
    appKind: 'docs',
    appUrl: 'https://docs.google.com/document/',
    appButtonLabel: 'Buka Google Docs',
    title: 'Surat Resmi Utuh: Pasang Kop Surat, Isi Lengkap & Tanda Tangan E-Sign',
    summary:
      'Unduh gambar Kop Surat resmi dan buat tanda tangan digital (E-Sign), lalu susun 1 halaman surat resmi utuh di Google Docs.',
    hasKopAndEsignKit: true,
    formatSpecs: [
      'Kertas A4 (Margin Atas 2 cm, Kiri/Bawah/Kanan 2.5 cm), font Arial/Times New Roman 11–12 pt, spasi 1.15.',
      'Download gambar Kop Surat (.PNG) di bawah lalu pasang di bagian paling atas/Header Google Docs (Insert → Image → Upload from computer).',
      'Ketik isi surat lengkap (Nomor, Lampiran, Perihal, Tujuan, Salam Pembuka, 2 Paragraf Isi, Salam Penutup).',
      'Buat tanda tangan E-Sign di papan tanda tangan di bawah (atau Insert → Drawing → Scribble di Docs) lalu pasang di atas nama terang Anda.',
    ],
    previewKind: 'doc',
    docPreview: {
      headerCenter: [
        'INFORMATICS & DIGITAL SKILLS (IDS) LAB',
        'Jl. Pendidikan Digital No. 12, Bandung · Telp. (022) 555-0123 · Email: admin@idslab.sch.id',
      ],
      lines: [
        'Bandung, 11 Desember 2026',
        '',
        'Nomor    : 014/IDS-LAB/XII/2026',
        'Lampiran : 1 (Satu) Berkas',
        'Perihal  : Pemberitahuan & Undangan Evaluasi Praktik Komputer Level 3',
        '',
        'Kepada Yth.',
        'Bapak/Ibu Orang Tua / Wali Siswa Kelas Komputer IDS Lab',
        'Di Tempat',
        '',
        'Dengan hormat,',
        'Sehubungan dengan selesainya rangkaian pembelajaran administrasi perkantoran Level 3, kami mengundang Bapak/Ibu untuk hadir pada:',
        '  Hari / Tanggal : Minggu, 20 Desember 2026',
        '  Waktu          : Pukul 13.00 – 14.30 WIB',
        '  Tempat         : Ruang Lab Utama IDS Lab',
        '',
        'Demikian surat pemberitahuan ini kami sampaikan. Atas perhatian dan kehadiran Bapak/Ibu, kami ucapkan terima kasih.',
      ],
      footerRight: [
        'Hormat kami,',
        'Perwakilan Siswa / Panitia,',
        '[Tempel Gambar E-Sign Anda di Sini]',
        '( Nama Lengkap Siswa Anda )',
      ],
    },
    copyLabel: 'Salin Naskah Surat Resmi Utuh',
    copyContent: [
      'Bandung, 11 Desember 2026',
      '',
      'Nomor    : 014/IDS-LAB/XII/2026',
      'Lampiran : 1 (Satu) Berkas',
      'Perihal  : Pemberitahuan & Undangan Evaluasi Praktik Komputer Level 3',
      '',
      'Kepada Yth.',
      'Bapak/Ibu Orang Tua / Wali Siswa Kelas Komputer IDS Lab',
      'Di Tempat',
      '',
      'Dengan hormat,',
      'Sehubungan dengan selesainya rangkaian pembelajaran administrasi perkantoran Level 3, kami mengundang Bapak/Ibu untuk hadir pada:',
      'Hari / Tanggal : Minggu, 20 Desember 2026',
      'Waktu          : Pukul 13.00 - 14.30 WIB',
      'Tempat         : Ruang Lab Utama IDS Lab',
      '',
      'Demikian surat pemberitahuan ini kami sampaikan. Atas perhatian dan kehadiran Bapak/Ibu, kami ucapkan terima kasih.',
      '',
      'Hormat kami,',
      'Panitia Evaluasi Kelas Level 3,',
      '',
      '',
      '( Nama Lengkap Anda )',
    ].join('\n'),
    steps: [
      'Langkah 1 (Download Kop): Klik tombol "Download Kop Surat (.PNG)" pada Kit di atas untuk menyimpan gambar Kop Surat resmi ke komputer.',
      'Langkah 2 (Buat E-Sign): Gambar tanda tangan Anda di papan E-Sign di atas lalu klik "Download E-Sign (.PNG)" (atau gunakan Insert → Drawing → + New → Scribble langsung di Google Docs).',
      'Langkah 3 (Pasang Kop di Docs): Klik "Buka Google Docs" → buat Blank document (Rename: L3_P33_SuratUtuh_Nama) → klik ganda area atas (Header) atau baris 1 → Insert → Image → Upload from computer dan pilih Kop_Surat_IDS_Lab.png.',
      'Langkah 4 (Isi Surat & Pasang E-Sign): Klik "Salin Naskah Surat Resmi Utuh" lalu tempel di bawah Kop. Di bagian tanda tangan paling bawah, sisipkan gambar E-Sign Anda tepat di atas "( Nama Lengkap Anda )" lalu atur ukuran yang pas.',
      'Langkah 5 (Capture Hasil Utuh): Atur Zoom ke 75% (atau File → Print preview) agar 1 halaman surat utuh dari Kop sampai Tanda Tangan terlihat penuh, screenshot (Win+Shift+S), lalu tempel (Ctrl+V) di kotak Capture!',
    ],
  },

  'p35-formal-report': {
    kind: 'p35-formal-report',
    code: 'L3–P34',
    appKind: 'docs',
    appUrl: 'https://docs.google.com/document/',
    appButtonLabel: 'Buka Google Docs',
    title: 'Format Laporan Formal: Daftar Isi Otomatis & Pemisah Halaman',
    summary:
      'Membuat Daftar Isi yang nomor halamannya muncul otomatis memakai fitur Heading 1 (judul BAB) dan Heading 2 (sub-bab) di Google Docs.',
    formatSpecs: [
      'Jangan cuma menebalkan (Bold) judul BAB — ubah gaya teks lewat menu "Normal text" di toolbar atas menjadi Heading 1 (untuk BAB) dan Heading 2 (untuk sub-bab).',
      'Pisahkan antar BAB ke halaman baru menggunakan Insert → Break → Page break (jangan menekan tombol Enter berkali-kali!).',
      'Buat Daftar Isi di halaman 1 menggunakan Insert → Table of contents agar judul dan nomor halaman tersusun otomatis.',
    ],
    previewKind: 'doc',
    docPreview: {
      headerCenter: ['CONTOH HASIL DAFTAR ISI OTOMATIS DI HALAMAN 1'],
      lines: [
        'KATA PENGANTAR ........................................ i',
        'BAB I PENDAHULUAN .................................... 1',
        '   1.1 Latar Belakang ................................. 1',
        '   1.2 Tujuan Kegiatan ................................ 2',
        'BAB II PEMBAHASAN ..................................... 3',
        '   2.1 Hasil Praktik Administrasi ..................... 3',
        'BAB III PENUTUP ....................................... 4',
      ],
    },
    copyLabel: 'Salin Naskah Bab Laporan (Bersih)',
    copyContent: [
      'DAFTAR ISI',
      '',
      'KATA PENGANTAR',
      'Laporan ini disusun sebagai dokumentasi praktik administrasi perkantoran Level 3.',
      '',
      'BAB I PENDAHULUAN',
      '1.1 Latar Belakang',
      'Penggunaan pengolah kata terstruktur membantu pembuatan laporan rapi dan seragam.',
      '1.2 Tujuan Kegiatan',
      'Menyusun dokumen laporan dengan Daftar Isi otomatis dan pemisah halaman.',
      '',
      'BAB II PEMBAHASAN',
      '2.1 Hasil Praktik Administrasi',
      'Seluruh arsip surat dan data tabel telah dikelola menggunakan standar kantor.',
      '',
      'BAB III PENUTUP',
      'Demikian laporan singkat praktik Level 3 ini dibuat.',
    ].join('\n'),
    steps: [
      'Klik "Salin Naskah Bab Laporan (Bersih)" lalu klik "Buka Google Docs" → buat Blank document baru → ganti judul file di kiri atas menjadi L3_P34_Laporan_Nama.',
      'Tempel teks di halaman kosong (Ctrl+V). Blok judul "KATA PENGANTAR", "BAB I PENDAHULUAN", "BAB II PEMBAHASAN", dan "BAB III PENUTUP" satu per satu → klik menu "Normal text" di toolbar atas → pilih Heading 1 → Apply "Heading 1".',
      'Blok "1.1 Latar Belakang", "1.2 Tujuan Kegiatan", dan "2.1 Hasil Praktik Administrasi" → klik menu "Normal text" → pilih Heading 2 → Apply "Heading 2".',
      'Pisahkan halaman antar bab: taruh kursor tepat di depan "BAB I", "BAB II", dan "BAB III" lalu klik menu Insert → Break → Page break (supaya tiap bab mulai di halaman baru).',
      'Terakhir, letakkan kursor di baris kosong tepat di bawah tulisan "DAFTAR ISI" (halaman 1) → klik Insert → Table of contents → pilih format pertama/kedua (bertitik). Daftar isi akan muncul otomatis!',
      'Pastikan panel Outline di sebelah kiri layar juga terlihat → screenshot (Win+Shift+S) bagian Daftar Isi & Outline lalu tempel (Ctrl+V) ke kotak Capture.',
    ],
  },

  'p36-print-form': {
    kind: 'p36-print-form',
    code: 'L3–P35',
    appKind: 'docs',
    appUrl: 'https://docs.google.com/document/',
    appButtonLabel: 'Buka Google Docs',
    title: 'Standar Format Formulir Cetak & Lembar Tanda Tangan',
    summary:
      'Membuat formulir pendaftaran siap cetak yang titik dua (:) dan kolom tanda tangannya lurus sejajar rapi memakai Tabel Google Docs.',
    formatSpecs: [
      'Gunakan Insert → Table (2 kolom) agar bagian label kiri (Nama, Sekolah) dan titik dua + garis isian kanan lurus sejajar.',
      'Untuk blok tanda tangan di bagian bawah, buat Tabel 2 kolom lalu hilangkan garis tepinya (blok tabel → klik ikon pensil Border width → pilih 0 pt).',
      'Tambahkan kotak centang [ ] atau simbol □ di depan pilihan batch agar mudah dicentang dengan pulpen saat dicetak.',
    ],
    previewKind: 'doc',
    docPreview: {
      headerCenter: ['FORMULIR PENDAFTARAN PESERTA PELATIHAN IDS LAB'],
      lines: [
        '1. Nama Lengkap   : ..................................................',
        '2. Asal Sekolah   : ..................................................',
        '3. Nomor HP / WA  : ..................................................',
        '4. Pilihan Batch  : [ ] Batch 1 (09:00)   [ ] Batch 2 (13:00)',
        '',
        'Petugas Verifikasi,                       Bandung, 11 Desember 2026',
        '                                          Calon Peserta,',
        '( ........................ )              ( ........................ )',
      ],
    },
    copyLabel: 'Salin Teks Formulir Siap Rapi',
    copyContent: [
      'FORMULIR PENDAFTARAN PESERTA PELATIHAN IDS LAB',
      '------------------------------------------------------',
      'Nama Lengkap   : ......................................',
      'Asal Sekolah   : ......................................',
      'Nomor HP / WA  : ......................................',
      'Pilihan Batch  : [ ] Batch 1 (09:00)   [ ] Batch 2 (13:00)',
      '                 [ ] Batch 3 (15:00)',
      '',
      'Petugas Verifikasi,                    Calon Peserta,',
      '',
      '( .................... )               ( .................... )',
    ].join('\n'),
    steps: [
      'Klik "Buka Google Docs" → buat Blank document baru → Rename: L3_P35_Formulir_Nama.',
      'Buat judul "FORMULIR PENDAFTARAN PESERTA PELATIHAN IDS LAB" di paling atas, buat Bold dan Rata Tengah.',
      'Klik menu Insert → Table → pilih 2 × 4 kotak. Isi kolom kiri dengan label (Nama Lengkap, Asal Sekolah, Nomor HP, Pilihan Batch) dan kolom kanan dengan titik dua + garis titik-titik (atau kotak [ ]).',
      'Di bagian bawah, buat Tabel 2 × 1 untuk blok tanda tangan ("Petugas Verifikasi" di kiri, "Calon Peserta" di kanan) → blok kedua sel tersebut → klik menu Border width di toolbar atas dan pilih 0 pt agar garis tabelnya hilang tetapi posisinya tetap sejajar rapi.',
      'Screenshot (Win+Shift+S) keseluruhan halaman formulir Anda lalu tempel (Ctrl+V) ke kotak Capture.',
    ],
  },

  'p37-sheets-agg': {
    kind: 'p37-sheets-agg',
    code: 'L3–P36',
    appKind: 'sheets',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appButtonLabel: 'Buka Google Sheets',
    title: 'Dasar Tabel Admin Spreadsheet & Rumus Awal (SUM, AVERAGE)',
    summary:
      'Memulai Google Sheets tingkat administrasi: menata tabel kerja rapi (Judul, Warna Header, Garis Borders, Format Rupiah, Freeze Row 1) lalu menghitung Total (=SUM) dan Rata-rata (=AVERAGE).',
    formatSpecs: [
      'Tata judul tabel di baris 1 agar berada di tengah kolom dengan blok sel A1:D1 → klik ikon "Merge cells" (Gabung sel) → rata tengah & Bold.',
      'Beri warna lembut pada baris judul kolom (Fill color), pasang garis tabel lengkap (Borders → All borders), dan ubah kolom uang ke Format → Number → Currency.',
      'Kunci baris judul tabel agar tidak hilang saat digulir (View → Freeze → 2 rows), lalu ketik rumus awal =SUM(...) dan =AVERAGE(...).',
    ],
    previewKind: 'table',
    tablePreview: {
      columns: ['No (A)', 'Nama Siswa (B)', 'Iuran Kas (C)', 'Nilai Tugas (D)'],
      rows: [
        ['1', 'Andi Pratama', 'Rp50.000', '88'],
        ['2', 'Siti Rahma', 'Rp50.000', '95'],
        ['3', 'Budi Santoso', 'Rp40.000', '76'],
        ['4', 'Citra Dewi', 'Rp50.000', '92'],
        ['5', 'Dimas Wijaya', 'Rp60.000', '84'],
      ],
      formulaHints: [
        { cell: 'C8', formula: '=SUM(C3:C7)', note: 'Menjumlahkan total seluruh iuran kas (hasil: Rp250.000)' },
        { cell: 'D9', formula: '=AVERAGE(D3:D7)', note: 'Menghitung rata-rata nilai tugas kelas (hasil: 87)' },
      ],
    },
    copyLabel: 'Salin Data Tabel Dasar Admin',
    copyContent: [
      'REKAP KAS & NILAI SISWA LEVEL 3',
      'No\tNama Siswa\tIuran Kas\tNilai Tugas',
      '1\tAndi Pratama\t50000\t88',
      '2\tSiti Rahma\t50000\t95',
      '3\tBudi Santoso\t40000\t76',
      '4\tCitra Dewi\t50000\t92',
      '5\tDimas Wijaya\t60000\t84',
      '\tTotal Iuran Kas (=SUM)\t\t',
      '\tRata-Rata Nilai (=AVERAGE)\t\t',
    ].join('\n'),
    steps: [
      'Klik "Salin Data Tabel Dasar Admin" → klik "Buka Google Sheets" → buat Blank spreadsheet baru (Rename: L3_P36_TabelDasar_Nama).',
      'Klik 1 kali saja di sel A1, lalu tekan Ctrl+V. Blok A1:D1 lalu klik ikon Merge cells (gabung sel) + Bold + Rata Tengah untuk merapikan judul tabel.',
      'Blok seluruh tabel A2:D9 → klik ikon Borders di toolbar atas → pilih All borders. Blok judul kolom A2:D2 → beri warna latar (Fill color) & aktifkan View → Freeze → 2 rows.',
      'Blok angka Iuran Kas (C3:C8) → klik Format → Number → Currency agar tampil format mata uang rapi. Lalu ketik di C8: =SUM(C3:C7) (Enter) dan di D9: =AVERAGE(D3:D7) (Enter).',
      'Screenshot (Win+Shift+S) seluruh tabel yang sudah rapi & terhitung, lalu tempel (Ctrl+V) ke kotak Capture.',
    ],
  },

  'p38-if-basic': {
    kind: 'p38-if-basic',
    code: 'L3–P39',
    appKind: 'sheets',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appButtonLabel: 'Buka Google Sheets',
    title: 'Logika Keputusan: Fungsi IF Tunggal & Operator Perbandingan',
    summary:
      'Membuat kolom Status Pembayaran otomatis ("Lunas" atau "Belum Lunas") memakai rumus =IF(...) tanpa mengetik status satu per satu.',
    formatSpecs: [
      'Pola rumus IF: =IF(syarat_yang_dicek, "Teks Jika Benar", "Teks Jika Salah").',
      'Teks seperti "Lunas" dan "Belum Lunas" WAJIB diapit tanda kutip ganda (").',
      'Jangan ketik manual di baris bawah — tarik titik biru di pojok kanan bawah sel D2 ke bawah sampai D6.',
    ],
    previewKind: 'table',
    tablePreview: {
      columns: ['ID (A)', 'Nama Siswa (B)', 'Tagihan Masuk (C)', 'Status Pembayaran (D)'],
      rows: [
        ['S01', 'Andi Pratama', '500000', 'Lunas'],
        ['S02', 'Siti Rahma', '500000', 'Lunas'],
        ['S03', 'Budi Santoso', '350000', 'Belum Lunas'],
        ['S04', 'Citra Dewi', '500000', 'Lunas'],
        ['S05', 'Dimas Wijaya', '200000', 'Belum Lunas'],
      ],
      formulaHints: [
        {
          cell: 'D2',
          formula: '=IF(C2>=500000,"Lunas","Belum Lunas")',
          note: 'Jika C2 >= 500000 maka tampil "Lunas", jika kurang tampil "Belum Lunas"',
        },
      ],
    },
    copyLabel: 'Salin Data Tabel IF Tunggal',
    copyContent: [
      'ID\tNama Siswa\tTagihan Masuk\tStatus Pembayaran',
      'S01\tAndi Pratama\t500000\t',
      'S02\tSiti Rahma\t500000\t',
      'S03\tBudi Santoso\t350000\t',
      'S04\tCitra Dewi\t500000\t',
      'S05\tDimas Wijaya\t200000\t',
    ].join('\n'),
    steps: [
      'Klik "Salin Data Tabel IF Tunggal" → buka Google Sheets → klik 1 kali di sel A1 → tekan Ctrl+V.',
      'Klik sel D2 dan ketik rumus: =IF(C2>=500000,"Lunas","Belum Lunas") lalu tekan Enter. Pastikan muncul kata "Lunas".',
      'Klik lagi sel D2, arahkan mouse ke titik bulat biru kecil di pojok kanan bawah sel D2 hingga kursor menjadi tanda +, lalu seret ke bawah sampai D6 (semua baris otomatis terisi!).',
      'Klik sel D2 agar rumusnya terlihat di baris Formula atas → screenshot (Win+Shift+S) seluruh tabel lalu tempel ke kotak Capture.',
    ],
  },

  'p39-if-nested': {
    kind: 'p39-if-nested',
    code: 'L3–P41',
    appKind: 'sheets',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appButtonLabel: 'Buka Google Sheets',
    title: 'Logika Kompleks: Nested IF Bertingkat & Fungsi AND / OR',
    summary:
      'Menentukan huruf nilai (A/B/C/D) secara bertingkat serta memeriksa kelulusan 2 syarat sekaligus (Nilai dan Kehadiran) memakai =AND(...).',
    formatSpecs: [
      'Pada IF bertingkat (Nested IF), urutkan syarat dari nilai paling besar dulu (>=90 lalu >=80 lalu >=70).',
      'Jumlah tanda kurung tutup ))) di ujung rumus harus sama banyaknya dengan jumlah kata IF yang dipakai.',
      'Fungsi AND(syarat1, syarat2) hanya menghasilkan TRUE jika KEDUA syarat terpenuhi bersamaan.',
    ],
    previewKind: 'table',
    tablePreview: {
      columns: ['Nama (A)', 'Nilai (B)', 'Kehadiran % (C)', 'Predikat (D)', 'Syarat Sertifikat (E)'],
      rows: [
        ['Andi', '92', '95', 'A', 'Lolos'],
        ['Siti', '84', '90', 'B', 'Lolos'],
        ['Budi', '78', '65', 'C', 'Belum Lolos'],
        ['Citra', '65', '85', 'D', 'Belum Lolos'],
      ],
      formulaHints: [
        {
          cell: 'D2',
          formula: '=IF(B2>=90,"A",IF(B2>=80,"B",IF(B2>=70,"C","D")))',
          note: 'Otomatis menentukan predikat huruf A, B, C, atau D',
        },
        {
          cell: 'E2',
          formula: '=IF(AND(B2>=75,C2>=80),"Lolos","Belum Lolos")',
          note: 'Hanya Lolos jika Nilai >= 75 DAN Kehadiran >= 80',
        },
      ],
    },
    copyLabel: 'Salin Data Tabel Nested IF & AND',
    copyContent: [
      'Nama\tNilai Akhir\tKehadiran\tPredikat\tSyarat Sertifikat',
      'Andi\t92\t95\t\t',
      'Siti\t84\t90\t\t',
      'Budi\t78\t65\t\t',
      'Citra\t65\t85\t\t',
    ].join('\n'),
    steps: [
      'Salin data tabel di atas → buka Google Sheets → klik 1 kali di sel A1 → tekan Ctrl+V.',
      'Di sel D2 ketik: =IF(B2>=90,"A",IF(B2>=80,"B",IF(B2>=70,"C","D"))) lalu Enter, kemudian seret titik biru ke bawah sampai D5.',
      'Di sel E2 ketik: =IF(AND(B2>=75,C2>=80),"Lolos","Belum Lolos") lalu Enter, kemudian seret sampai E5. Perhatikan Budi tidak lolos karena kehadirannya 65 (< 80).',
      'Screenshot (Win+Shift+S) seluruh tabel beserta hasilnya, lalu tempel ke kotak Capture.',
    ],
  },

  'p40-sumif-countif': {
    kind: 'p40-sumif-countif',
    code: 'L3–P40',
    appKind: 'sheets',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appButtonLabel: 'Buka Google Sheets',
    title: 'Agregasi Bersyarat: Fungsi SUMIF & COUNTIF',
    summary:
      'Menghitung total biaya khusus kategori tertentu (=SUMIF) dan berapa kali kategori tersebut muncul (=COUNTIF).',
    formatSpecs: [
      'Rumus SUMIF punya 3 bagian: =SUMIF(kolom_yang_dicek, "kata_kunci", kolom_angka_dijumlah).',
      'Rumus COUNTIF punya 2 bagian saja: =COUNTIF(kolom_yang_dicek, "kata_kunci").',
      'Penulisan "Akademik" atau "Operasional" harus sama ejaannya dengan isi kolom Divisi.',
    ],
    previewKind: 'table',
    tablePreview: {
      columns: ['Tanggal (A)', 'Divisi (B)', 'Keterangan (C)', 'Biaya (D)'],
      rows: [
        ['01/12/2026', 'Akademik', 'Cetak Modul', '250000'],
        ['02/12/2026', 'Operasional', 'Internet Lab', '400000'],
        ['03/12/2026', 'Akademik', 'Spidol & Kertas', '150000'],
        ['04/12/2026', 'Operasional', 'Listrik Lab', '600000'],
        ['05/12/2026', 'Akademik', 'Sertifikat Siswa', '300000'],
      ],
      formulaHints: [
        {
          cell: 'F2',
          formula: '=SUMIF(B2:B6,"Akademik",D2:D6)',
          note: 'Total biaya khusus Divisi Akademik (hasil: 700000)',
        },
        {
          cell: 'F3',
          formula: '=COUNTIF(B2:B6,"Akademik")',
          note: 'Berapa kali Divisi Akademik muncul (hasil: 3)',
        },
      ],
    },
    copyLabel: 'Salin Data Transaksi Divisi',
    copyContent: [
      'Tanggal\tDivisi\tKeterangan\tBiaya',
      '01/12/2026\tAkademik\tCetak Modul\t250000',
      '02/12/2026\tOperasional\tInternet Lab\t400000',
      '03/12/2026\tAkademik\tSpidol & Kertas\t150000',
      '04/12/2026\tOperasional\tListrik Lab\t600000',
      '05/12/2026\tAkademik\tSertifikat Siswa\t300000',
    ].join('\n'),
    steps: [
      'Salin data tabel di atas → buka Google Sheets → klik 1 kali sel A1 → tekan Ctrl+V.',
      'Buat label kecil di kolom F: sel F1 tulis "Total Akademik" atau langsung tulis rumus di sel F2: =SUMIF(B2:B6,"Akademik",D2:D6) lalu tekan Enter.',
      'Di sel F3 tulis: =COUNTIF(B2:B6,"Akademik") lalu tekan Enter. Coba juga buat di F4 untuk "Operasional" agar makin paham.',
      'Screenshot tabel transaksi dan hasil kolom F Anda lalu tempel ke kotak Capture.',
    ],
  },

  'p41-sumifs-countifs': {
    kind: 'p41-sumifs-countifs',
    code: 'L3–P42',
    appKind: 'sheets',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appButtonLabel: 'Buka Google Sheets',
    title: 'Agregasi Multi-Kriteria: Fungsi SUMIFS & COUNTIFS',
    summary:
      'Menghitung total uang & jumlah transaksi yang harus memenuhi 2 syarat sekaligus (contoh: Cabang = "Bandung" DAN Status = "Lunas").',
    formatSpecs: [
      'Hati-hati urutannya! Pada =SUMIFS(...), kolom angka yang dijumlahkan diletakkan PALING DEPAN.',
      'Setelah kolom angka, masukkan pasangan syarat ke-1 lalu pasangan syarat ke-2 secara berurutan.',
      'Pada =COUNTIFS(...), tidak perlu kolom angka — cukup pasangan kolom syarat dan kata kuncinya.',
    ],
    previewKind: 'table',
    tablePreview: {
      columns: ['Bulan (A)', 'Cabang (B)', 'Status (C)', 'Nominal Masuk (D)'],
      rows: [
        ['Desember', 'Bandung', 'Lunas', '1500000'],
        ['Desember', 'Cimahi', 'Lunas', '1000000'],
        ['Desember', 'Bandung', 'Pending', '500000'],
        ['Desember', 'Bandung', 'Lunas', '2000000'],
        ['Januari', 'Bandung', 'Lunas', '1200000'],
      ],
      formulaHints: [
        {
          cell: 'F2',
          formula: '=SUMIFS(D2:D6,B2:B6,"Bandung",C2:C6,"Lunas")',
          note: 'Total uang Lunas dari Cabang Bandung saja (4.700.000)',
        },
        {
          cell: 'F3',
          formula: '=COUNTIFS(B2:B6,"Bandung",C2:C6,"Lunas")',
          note: 'Banyaknya transaksi Bandung yang sudah Lunas (3 data)',
        },
      ],
    },
    copyLabel: 'Salin Data Kas Multi-Cabang',
    copyContent: [
      'Bulan\tCabang\tStatus\tNominal Kas Masuk',
      'Desember\tBandung\tLunas\t1500000',
      'Desember\tCimahi\tLunas\t1000000',
      'Desember\tBandung\tPending\t500000',
      'Desember\tBandung\tLunas\t2000000',
      'Januari\tBandung\tLunas\t1200000',
    ].join('\n'),
    steps: [
      'Salin data tabel di atas → buka Google Sheets → klik 1 kali sel A1 → tekan Ctrl+V.',
      'Di sel F2 ketik: =SUMIFS(D2:D6,B2:B6,"Bandung",C2:C6,"Lunas") lalu Enter (hasilnya 4700000, karena data Cimahi dan Pending tidak ikut terhitung).',
      'Di sel F3 ketik: =COUNTIFS(B2:B6,"Bandung",C2:C6,"Lunas") lalu Enter (hasilnya 3).',
      'Screenshot tabel beserta hasil di kolom F lalu tempel ke kotak Capture.',
    ],
  },

  'p42-vlookup': {
    kind: 'p42-vlookup',
    code: 'L3–P43',
    appKind: 'sheets',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appButtonLabel: 'Buka Google Sheets',
    title: 'Pencarian Data Referensi: Fungsi VLOOKUP Presisi (Exact Match)',
    summary:
      'Mengisi Nama Barang dan Harga secara otomatis hanya dengan mengetik Kode Barang di kotak pencarian memakai rumus =VLOOKUP.',
    formatSpecs: [
      'Pola rumus: =VLOOKUP(sel_kode_dicari, blok_tabel_master, nomor_kolom_hasil, FALSE).',
      'Kolom Kode (kunci pencarian) harus ada di paling kiri tabel master (kolom A).',
      'Selalu akhiri dengan FALSE agar komputer mencari kode yang persis sama 100%.',
    ],
    previewKind: 'table',
    tablePreview: {
      columns: ['Kode (A)', 'Nama Barang (B)', 'Harga (C)', 'Cari (E2)', 'Nama Hasil (F2)', 'Harga Hasil (G2)'],
      rows: [
        ['BRG-01', 'Mouse Wireless', '85000', 'BRG-02', 'Keyboard USB', '120000'],
        ['BRG-02', 'Keyboard USB', '120000', '', '', ''],
        ['BRG-03', 'Flashdisk 32GB', '65000', '', '', ''],
        ['BRG-04', 'Headset Lab', '150000', '', '', ''],
      ],
      formulaHints: [
        {
          cell: 'F2',
          formula: '=VLOOKUP(E2,$A$2:$C$5,2,FALSE)',
          note: 'Angka 2 = ambil isi dari kolom ke-2 tabel master (Nama Barang)',
        },
        {
          cell: 'G2',
          formula: '=VLOOKUP(E2,$A$2:$C$5,3,FALSE)',
          note: 'Angka 3 = ambil isi dari kolom ke-3 tabel master (Harga)',
        },
      ],
    },
    copyLabel: 'Salin Tabel Master Barang VLOOKUP',
    copyContent: [
      'Kode\tNama Barang\tHarga Satuan\t\tKode Dicari\tNama Hasil\tHarga Hasil',
      'BRG-01\tMouse Wireless\t85000\t\tBRG-02\t\t',
      'BRG-02\tKeyboard USB\t120000\t\t\t\t',
      'BRG-03\tFlashdisk 32GB\t65000\t\t\t\t',
      'BRG-04\tHeadset Lab\t150000\t\t\t\t',
    ].join('\n'),
    steps: [
      'Salin tabel master & area pencarian di atas → buka Google Sheets → klik 1 kali sel A1 → tekan Ctrl+V.',
      'Klik sel F2, ketik =VLOOKUP(E2,$A$2:$C$5,2,FALSE) lalu Enter. Kemudian di sel G2 ketik =VLOOKUP(E2,$A$2:$C$5,3,FALSE).',
      'Uji coba hasil: ubah teks di sel E2 dari BRG-02 menjadi BRG-03 atau BRG-04 — perhatikan sel F2 dan G2 otomatis ikut berubah!',
      'Screenshot tabel saat menampilkan hasil pencarian otomatis tersebut lalu tempel ke kotak Capture.',
    ],
  },

  'p43-xlookup-iferror': {
    kind: 'p43-xlookup-iferror',
    code: 'L3–P44',
    appKind: 'sheets',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appButtonLabel: 'Buka Google Sheets',
    title: 'Pencarian Modern: Fungsi XLOOKUP Fleksibel & IFERROR',
    summary:
      'Mencari data pegawai saat kolom ID berada di tengah tabel (ke kiri/kanan) dan mengganti tulisan error "#N/A" menjadi pesan yang ramah.',
    formatSpecs: [
      'XLOOKUP lebih fleksibel daripada VLOOKUP karena kolom pencarian tidak wajib di kolom paling kiri (di tabel contoh ini ID ada di kolom B!).',
      'Pola rumus: =XLOOKUP(sel_dicari, kolom_kunci, kolom_hasil, "Pesan Jika Tidak Ketemu").',
      'Bila tetap memakai VLOOKUP, bungkus rumusnya dengan =IFERROR(rumus_vlookup, "Data Tidak Ada") untuk mencegah #N/A.',
    ],
    previewKind: 'table',
    tablePreview: {
      columns: ['Divisi (A)', 'ID Pegawai (B)', 'Nama Lengkap (C)', 'ID Dicari (E)', 'Hasil (F)'],
      rows: [
        ['Keuangan', 'PGW-01', 'Rina Kartika', 'PGW-02', 'Bagas Putra'],
        ['Kurikulum', 'PGW-02', 'Bagas Putra', 'PGW-99', 'Data Tidak Ada'],
        ['IT Support', 'PGW-03', 'Fajar Nugroho', '', ''],
      ],
      formulaHints: [
        {
          cell: 'F2',
          formula: '=XLOOKUP(E2,B2:B4,C2:C4,"Data Tidak Ada")',
          note: 'Mencari E2 di kolom B dan mengambil hasilnya dari kolom C',
        },
        {
          cell: 'F3',
          formula: '=XLOOKUP(E3,B2:B4,C2:C4,"Data Tidak Ada")',
          note: 'Karena PGW-99 tidak ada, tampil "Data Tidak Ada" (bebas error #N/A)',
        },
      ],
    },
    copyLabel: 'Salin Data Pegawai XLOOKUP & IFERROR',
    copyContent: [
      'Divisi\tID Pegawai\tNama Lengkap\t\tID Dicari\tHasil Pencarian',
      'Keuangan\tPGW-01\tRina Kartika\t\tPGW-02\t',
      'Kurikulum\tPGW-02\tBagas Putra\t\tPGW-99\t',
      'IT Support\tPGW-03\tFajar Nugroho\t\t\t',
    ].join('\n'),
    steps: [
      'Salin tabel pegawai di atas → buka Google Sheets → klik 1 kali sel A1 → tekan Ctrl+V.',
      'Klik sel F2 dan ketik: =XLOOKUP(E2,B2:B4,C2:C4,"Data Tidak Ada") lalu Enter. Nama "Bagas Putra" akan muncul.',
      'Klik sel F3 dan ketik: =XLOOKUP(E3,B2:B4,C2:C4,"Data Tidak Ada") lalu Enter. Karena PGW-99 tidak ada di daftar, yang muncul adalah tulisan rapi "Data Tidak Ada" bukan error #N/A.',
      'Screenshot tabel dan hasil bersihnya di kolom F lalu tempel ke kotak Capture.',
    ],
  },

  'p44-data-validation': {
    kind: 'p44-data-validation',
    code: 'L3–P38',
    appKind: 'sheets',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appButtonLabel: 'Buka Google Sheets',
    title: 'Validasi Data (Data Validation) & Pencegahan Salah Ketik',
    summary:
      'Membuat pilihan Dropdown langsung di dalam sel Google Sheets (Cash, Transfer, QRIS) supaya petugas tidak pernah salah ketik (typo).',
    formatSpecs: [
      'Blok sel tujuan terlebih dulu (C2:C6) sebelum membuka menu Data → Data validation.',
      'Pilih Criteria: Dropdown, lalu isi pilihan opsi persis (Cash, Transfer, QRIS) dan klik Done.',
      'Uji klik panah kecil di samping sel C5/C6 untuk memilih opsi dari daftar.',
    ],
    previewKind: 'table',
    tablePreview: {
      columns: ['No (A)', 'Nama Pembayar (B)', 'Metode Bayar (C · Dropdown)', 'Nominal (D)'],
      rows: [
        ['1', 'Andi', 'Cash ▼', '150000'],
        ['2', 'Siti', 'Transfer ▼', '200000'],
        ['3', 'Budi', 'QRIS ▼', '75000'],
        ['4', 'Citra', '[Klik pilih ▼]', ''],
      ],
      formulaHints: [
        {
          cell: 'C2:C6',
          formula: 'Menu: Data → Data validation → Add rule → Dropdown',
          note: 'Isi Option 1: Cash, Option 2: Transfer, klik Add another item: QRIS',
        },
      ],
    },
    copyLabel: 'Salin Kerangka Tabel Validasi Data',
    copyContent: [
      'No\tNama Pembayar\tMetode Bayar\tNominal',
      '1\tAndi\tCash\t150000',
      '2\tSiti\tTransfer\t200000',
      '3\tBudi\tQRIS\t75000',
      '4\tCitra\t\t',
      '5\tDimas\t\t',
    ].join('\n'),
    steps: [
      'Salin kerangka tabel di atas → buka Google Sheets → klik 1 kali sel A1 → tekan Ctrl+V.',
      'Blok kolom Metode Bayar dari sel C2 sampai C6.',
      'Klik menu Data di atas → pilih Data validation → di panel kanan klik "+ Add rule" → isi Dropdown dengan 3 pilihan: Cash, Transfer, dan QRIS → klik Done.',
      'Klik panah dropdown pada sel C5 hingga daftar pilihan terlihat muncul, screenshot (Win+Shift+S), lalu tempel ke kotak Capture.',
    ],
  },

  'p45-sort-filter': {
    kind: 'p45-sort-filter',
    code: 'L3–P37',
    appKind: 'sheets',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appButtonLabel: 'Buka Google Sheets',
    title: 'Sorting, Filtering Data & Statistik (COUNT, COUNTA, MAX, MIN)',
    summary:
      'Mengurutkan tabel dari nilai tertinggi ke terendah (Sort Z→A), menyaring baris kelas memakai Filter, sekaligus membaca banyak data (=COUNT / =COUNTA) dan nilai tertinggi/terendah (=MAX / =MIN).',
    formatSpecs: [
      'Jangan hanya memblok kolom Nilai saat mengurutkan! Selalu pasang Filter pada baris judul seluruh tabel (A1:D7).',
      'Gunakan tombol corong di header Nilai → pilih "Sort Z to A" untuk mengurutkan dari nilai terbesar ke terkecil.',
      'Bedakan =COUNT(D2:D7) (menghitung sel angka Nilai) vs =COUNTA(A2:A7) (menghitung sel teks Nama), plus =MAX dan =MIN.',
    ],
    previewKind: 'table',
    tablePreview: {
      columns: ['Nama (A)', 'Kelas (B)', 'Kota (C)', 'Nilai (D)'],
      rows: [
        ['Siti', 'L3-A', 'Bandung', '95'],
        ['Andi', 'L3-A', 'Bandung', '88'],
        ['Budi', 'L3-A', 'Cimahi', '76'],
      ],
      formulaHints: [
        {
          cell: 'A1:D1',
          formula: 'Menu: Data → Create a filter (Sort Z to A & Filter L3-A)',
          note: 'Memunculkan ikon corong filter di tiap judul kolom',
        },
        {
          cell: 'D9..D12',
          formula: '=COUNT(D2:D7) · =COUNTA(A2:A7) · =MAX(D2:D7) · =MIN(D2:D7)',
          note: 'Membaca jumlah angka (6), jumlah nama (6), nilai tertinggi (95), terendah (76)',
        },
      ],
    },
    copyLabel: 'Salin Database Sorting & Statistik',
    copyContent: [
      'Nama\tKelas\tKota\tNilai',
      'Andi\tL3-A\tBandung\t88',
      'Siti\tL3-A\tBandung\t95',
      'Budi\tL3-A\tCimahi\t76',
      'Citra\tL3-B\tBandung\t92',
      'Dimas\tL3-B\tCimahi\t84',
      'Rina\tL3-B\tBandung\t90',
      '\t\tJumlah Data Angka (=COUNT)\t',
      '\t\tJumlah Nama Siswa (=COUNTA)\t',
      '\t\tNilai Tertinggi (=MAX)\t',
      '\t\tNilai Terendah (=MIN)\t',
    ].join('\n'),
    steps: [
      'Salin database di atas → buka Google Sheets → klik 1 kali sel A1 → tekan Ctrl+V.',
      'Di sel D9 ketik =COUNT(D2:D7), di D10 ketik =COUNTA(A2:A7), di D11 ketik =MAX(D2:D7), dan di D12 ketik =MIN(D2:D7).',
      'Blok area tabel data A1:D7 → klik menu Data → Create a filter. Klik ikon corong di kolom D (Nilai) → pilih "Sort Z to A", lalu klik corong kolom B (Kelas) → tampilkan hanya L3-A.',
      'Screenshot tabel yang sudah terurut & tersaring rapi beserta hasil statistik D9:D12, lalu tempel ke kotak Capture.',
    ],
  },

  'p46-cashbook': {
    kind: 'p46-cashbook',
    code: 'L3–P45',
    appKind: 'sheets',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appButtonLabel: 'Buka Google Sheets',
    title: 'Simulasi Sistem Buku Kas Masuk/Keluar & Saldo Berjalan',
    summary:
      'Membuat catatan buku kas sederhana (Petty Cash) yang menghitung otomatis sisa saldo setelah setiap pemasukan dan pengeluaran.',
    formatSpecs: [
      'Rumus saldo baris pertama (sel E2): =C2-D2 (Masuk dikurangi Keluar).',
      'Rumus saldo baris berikutnya (sel E3): =E2+C3-D3 (Saldo baris atas + Masuk baris ini - Keluar baris ini).',
      'Ubah tampilan angka kolom C, D, dan E menjadi format Rupiah lewat Format → Number → Currency.',
    ],
    previewKind: 'table',
    tablePreview: {
      columns: ['Tanggal (A)', 'Uraian Transaksi (B)', 'Masuk (C)', 'Keluar (D)', 'Saldo (E)'],
      rows: [
        ['01/12/2026', 'Saldo Awal Kas', '1000000', '0', 'Rp1.000.000'],
        ['02/12/2026', 'Iuran Kas Anggota', '300000', '0', 'Rp1.300.000'],
        ['03/12/2026', 'Beli Kertas A4 & Tinta', '0', '220000', 'Rp1.080.000'],
        ['04/12/2026', 'Fotokopi Modul', '0', '80000', 'Rp1.000.000'],
      ],
      formulaHints: [
        {
          cell: 'E2',
          formula: '=C2-D2',
          note: 'Saldo awal kas',
        },
        {
          cell: 'E3',
          formula: '=E2+C3-D3',
          note: 'Saldo berjalan — tarik ke bawah sampai sel E6!',
        },
      ],
    },
    copyLabel: 'Salin Data Buku Kas Petty Cash',
    copyContent: [
      'Tanggal\tUraian Transaksi\tMasuk\tKeluar\tSaldo',
      '01/12/2026\tSaldo Awal Kas\t1000000\t0\t',
      '02/12/2026\tIuran Kas Anggota\t300000\t0\t',
      '03/12/2026\tBeli Kertas A4 & Tinta\t0\t220000\t',
      '04/12/2026\tFotokopi Modul\t0\t80000\t',
      '05/12/2026\tTambahan Dana Acara\t500000\t0\t',
    ].join('\n'),
    steps: [
      'Salin data buku kas di atas → buka Google Sheets → klik 1 kali sel A1 → tekan Ctrl+V.',
      'Klik sel E2, ketik =C2-D2 lalu Enter (muncul 1000000). Lalu klik sel E3, ketik =E2+C3-D3 dan tekan Enter.',
      'Seret titik biru di pojok kanan bawah sel E3 sampai sel E6 sehingga seluruh saldo akhir terhitung otomatis (baris terakhir harus bernilai 1.500.000).',
      'Blok C2:E6 → klik menu Format → Number → Currency untuk menampilkan simbol mata uang, lalu screenshot & tempel di kotak Capture.',
    ],
  },

  'p47-inventory-archive': {
    kind: 'p47-inventory-archive',
    code: 'L3–P46',
    appKind: 'sheets',
    appUrl: 'https://docs.google.com/spreadsheets/',
    appButtonLabel: 'Buka Google Sheets',
    title: 'Simulasi Sistem Stok Inventaris Barang & Arsip Surat',
    summary:
      'Menghitung otomatis sisa stok gudang (Awal + Masuk - Keluar) dan menampilkan peringatan "Stok Menipis" jika barang tersisa kurang dari 5.',
    formatSpecs: [
      'Kolom Sisa (F2) menghitung jumlah barang saat ini: =C2+D2-E2.',
      'Kolom Status (G2) mengecek apakah stok hampir habis: =IF(F2<5,"Stok Menipis","Aman").',
      'Tarik kedua rumus dari baris 2 hingga baris 5.',
    ],
    previewKind: 'table',
    tablePreview: {
      columns: ['Kode (A)', 'Nama Barang (B)', 'Awal (C)', 'Masuk (D)', 'Keluar (E)', 'Sisa (F)', 'Status (G)'],
      rows: [
        ['INV-01', 'Kertas A4 Rim', '10', '5', '12', '3', 'Stok Menipis'],
        ['INV-02', 'Spidol Papan', '15', '0', '4', '11', 'Aman'],
        ['INV-03', 'Tinta Printer', '4', '2', '3', '3', 'Stok Menipis'],
        ['INV-04', 'Map Dokumen', '20', '10', '8', '22', 'Aman'],
      ],
      formulaHints: [
        {
          cell: 'F2',
          formula: '=C2+D2-E2',
          note: 'Stok Awal + Masuk - Keluar',
        },
        {
          cell: 'G2',
          formula: '=IF(F2<5,"Stok Menipis","Aman")',
          note: 'Otomatis muncul peringatan bila sisa stok di bawah 5 unit',
        },
      ],
    },
    copyLabel: 'Salin Data Stok Inventaris',
    copyContent: [
      'Kode SKU\tNama Barang\tAwal\tMasuk\tKeluar\tSisa\tStatus',
      'INV-01\tKertas A4 Rim\t10\t5\t12\t\t',
      'INV-02\tSpidol Papan\t15\t0\t4\t\t',
      'INV-03\tTinta Printer\t4\t2\t3\t\t',
      'INV-04\tMap Dokumen\t20\t10\t8\t\t',
    ].join('\n'),
    steps: [
      'Salin tabel inventaris di atas → buka Google Sheets → klik 1 kali sel A1 → tekan Ctrl+V.',
      'Klik sel F2, ketik =C2+D2-E2 lalu Enter, kemudian seret titik birunya sampai F5.',
      'Klik sel G2, ketik =IF(F2<5,"Stok Menipis","Aman") lalu Enter, kemudian seret sampai G5.',
      'Screenshot tabel yang sudah memperlihatkan sisa stok dan status "Stok Menipis" / "Aman", lalu tempel ke kotak Capture.',
    ],
  },

  'p48-admin-exam': {
    kind: 'p48-admin-exam',
    code: 'L3–P47',
    appKind: 'both',
    appUrl: 'https://drive.google.com',
    appButtonLabel: 'Buka Google Drive Portofolio',
    title: 'Ujian Praktik Admin Tahun Ke-1: Paket Berkas Siap Cetak',
    summary:
      'Mengumpulkan hasil karya terbaik Level 3 (1 Surat Resmi ber-Kop & E-Sign di Docs + 1 File Rumus Keuangan/Lookup di Sheets) ke dalam 1 folder rapi di Google Drive.',
    formatSpecs: [
      'Buat 1 folder khusus di Google Drive (+ New → New folder) bernama L3_UjianAdmin_NamaSiswa.',
      'Masukkan minimal 2 file terbaikmu dari latihan sebelumnya: 1 file Google Docs (Surat Resmi Utuh / Laporan) dan 1 file Google Sheets (Buku Kas / VLOOKUP / SUMIF).',
      'Pastikan semua file tidak bernama "Untitled" dan folder sudah dibagikan ke Mentor (Share → Viewer).',
    ],
    previewKind: 'table',
    tablePreview: {
      columns: ['Isi Wajib Folder Drive', 'Jenis File', 'Syarat Kelengkapan'],
      rows: [
        ['1. Surat Resmi Utuh / Laporan', 'Google Docs', 'Sudah memakai Kop Surat gambar + E-Sign / Daftar Isi otomatis'],
        ['2. Rekap Kas / Rumus Admin', 'Google Sheets', 'Memakai rumus =SUM, =IF, dan =VLOOKUP / =SUMIF'],
        ['3. Nama Folder Rapi', 'Google Drive', 'Tersimpan dalam 1 folder: L3_UjianAdmin_NamaSiswa'],
      ],
      formulaHints: [
        {
          cell: 'Drive',
          formula: 'Folder: L3_UjianAdmin_NamaSiswa',
          note: 'Kumpulkan semua file portofolio Level 3 di folder ini',
        },
      ],
    },
    copyLabel: 'Salin Checklist Struktur Folder Ujian L3',
    copyContent: [
      'CHECKLIST UJIAN PRAKTIK LEVEL 3 — FOLDER: L3_UjianAdmin_NamaSiswa',
      '1. [Docs]   L3_Surat_Utuh_Kop_dan_ESign (Kop Gambar + Isi Lengkap + Tanda Tangan E-Sign)',
      '2. [Sheets] L3_Rekap_Kas_dan_Lookup (Rumus =SUM, =IF, =SUMIF / =VLOOKUP)',
      '3. [Drive]  Semua file disimpan rapi dalam 1 folder dan di-Share (Viewer) ke Mentor',
    ].join('\n'),
    steps: [
      'Klik "Buka Google Drive Portofolio", klik "+ New → New folder", dan beri nama: L3_UjianAdmin_NamaAnda.',
      'Masukkan (drag / Move) file Google Docs Surat Resmi Utuh dan file Google Sheets Rekap Rumus yang sudah Anda buat selama Level 3 ke dalam folder tersebut.',
      'Buka folder tersebut sehingga kedua file terlihat jelas di layar, ambil screenshot (Win+Shift+S), lalu tempel ke kotak Capture.',
    ],
  },
};
