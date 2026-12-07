import {
  BatchNumber,
  BatchScheduleSlot,
  CurriculumLevel,
  GraduateProfileItem,
  LabBatchSelection,
  StudentRecord,
} from '../types/lms';

export const PASSING_SCORE_THRESHOLD = 90;
export const MAX_LAB_PC = 20;
export const MAX_LEVEL = 10;

export const TEST_ACCOUNT = {
  name: 'Exclusive Computer Course',
  email: 'exclusivecomputercourse@gmail.com',
};

export const ACADEMY_CONTACT = {
  name: 'Muslih Solihin, S.E.',
  phoneDisplay: '0823 1863 9666',
  whatsappUrl: 'https://wa.me/6282318639666',
};

export const BATCH_LIST: BatchNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const BATCH_TIME_MAP: Record<LabBatchSelection, string> = {
  1: 'Minggu, 13.00–14.00',
  2: 'Minggu, 16.00–17.00',
  3: 'Minggu, 15.00–16.00',
  4: 'Minggu, 16.00–17.00',
  5: 'Minggu, 17.00–18.00',
  6: 'Minggu, 08.00–09.00',
  7: 'Minggu, 09.00–10.00',
  8: 'Minggu, 10.00–11.00',
  9: 'Minggu, 11.00–12.00',
  10: 'Sesi Tambahan / Fleksibel',
  test: 'Mode Uji Semua Level (1–10)',
};

export const CURRICULUM_LEVELS: CurriculumLevel[] = [
  {
    level: 1,
    id: 'level-1',
    year: 1,
    semester: 1,
    semesterTag: 'Thn 1 Sem 1',
    title: 'Digital Foundation & Cloud Storage',
    summarySkill:
      'Mengoperasikan Windows, manajemen File Explorer, folder Google Drive, izin berbagi, dan keamanan akun.',
    unlockedSkills: [
      'Navigasi Windows & manajemen File Explorer',
      'Struktur folder & unggah file Google Drive',
      'Pengaturan izin berbagi (Viewer/Editor) & keamanan akun',
    ],
    toolName: 'Windows & Google Drive',
    practiceSteps: [
      'Buat folder kerja DEA_NamaSiswa di File Explorer beserta subfolder Tugas dan Aset.',
      'Masuk ke Google Drive menggunakan akun Google siswa dan buat folder utama kelas.',
      'Unggah 2 file latihan dari PC lab ke folder Google Drive tersebut.',
      'Bagikan tautan folder ke email mentor dengan izin Editor dan periksa keamanan akun.',
    ],
    practiceUrl:
      'https://docs.google.com/document/d/1mCVny3RRmF3m3WXhHXQO69d01RuWXdgAfcgHZ2jotic/copy',
    practiceTasks: [
      {
        text: 'Buat folder kerja DEA_NamaSiswa di File Explorer beserta subfolder Tugas dan Aset.',
        mode: 'local',
        submissionType: 'text',
        submissionPlaceholder:
          'Tulis refleksi/lokasi folder yang dibuat (misal: Documents/DEA_RAFA dengan subfolder Tugas & Aset)...',
        quickGuide: {
          title: 'Panduan Cepat: Buat Folder di Windows File Explorer',
          subtitle: 'Praktik langsung di komputer lab (tanpa file Google Drive)',
          steps: [
            'Tekan tombol Windows + E pada keyboard atau klik ikon folder kuning File Explorer di taskbar.',
            'Masuk ke direktori Documents (atau folder kerja PC lab yang diarahkan Mentor).',
            'Klik kanan pada area kosong → pilih New → Folder, lalu beri nama DEA_NamaSiswa (contoh: DEA_RAFA).',
            'Buka folder DEA_NamaSiswa tersebut, lalu buat 2 subfolder baru bernama Tugas dan Aset.',
          ],
        },
      },
      {
        text: 'Masuk ke Google Drive menggunakan akun Google siswa dan buat folder utama kelas.',
        mode: 'drive',
        submissionType: 'url',
        submissionPlaceholder: 'https://drive.google.com/drive/folders/...',
        driveCopyUrl:
          'https://docs.google.com/document/d/1mCVny3RRmF3m3WXhHXQO69d01RuWXdgAfcgHZ2jotic/copy',
      },
      {
        text: 'Unggah 2 file latihan dari PC lab ke folder Google Drive tersebut.',
        mode: 'drive',
        submissionType: 'url',
        submissionPlaceholder: 'https://drive.google.com/drive/folders/...',
        driveCopyUrl:
          'https://docs.google.com/document/d/1mCVny3RRmF3m3WXhHXQO69d01RuWXdgAfcgHZ2jotic/copy',
      },
      {
        text: 'Bagikan tautan folder ke email mentor dengan izin Editor dan periksa keamanan akun.',
        mode: 'drive',
        submissionType: 'both',
        submissionPlaceholder:
          'Tulis refleksi pemeriksaan keamanan akun & sandi Anda...',
        driveCopyUrl:
          'https://docs.google.com/document/d/1mCVny3RRmF3m3WXhHXQO69d01RuWXdgAfcgHZ2jotic/copy',
      },
    ],
  },
  {
    level: 2,
    id: 'level-2',
    year: 1,
    semester: 1,
    semesterTag: 'Thn 1 Sem 1',
    title: 'Google Sheets Fundamental',
    summarySkill:
      'Locale Indonesia, tabel rapi, aritmatika, sel absolut ($), dan fungsi SUM, AVERAGE, COUNT, MAX, MIN.',
    unlockedSkills: [
      'Pengaturan Locale Indonesia & format mata uang Rupiah',
      'Aritmatika tabel & referensi sel absolut ($)',
      'Fungsi dasar SUM, AVERAGE, COUNT, MAX, dan MIN',
    ],
    toolName: 'Google Sheets',
    practiceSteps: [
      'Atur Spreadsheet Settings ke Locale Indonesia agar format angka dan koma sesuai.',
      'Susun tabel belanja 8 barang dengan kolom Harga, Jumlah, dan Total.',
      'Gunakan referensi sel absolut ($) untuk menghitung potongan harga tetap.',
      'Hitung ringkasan menggunakan SUM, AVERAGE, COUNT, MAX, dan MIN di bagian bawah.',
    ],
    practiceUrl:
      'https://docs.google.com/spreadsheets/d/1gStaHVqGXnQDbBpxrpNOJnjJ9ZFM9_mX_oyjOhec_cQ/copy',
    practiceTasks: [
      {
        text: 'Atur Spreadsheet Settings ke Locale Indonesia agar format angka dan koma sesuai.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1gStaHVqGXnQDbBpxrpNOJnjJ9ZFM9_mX_oyjOhec_cQ/copy',
      },
      {
        text: 'Susun tabel belanja 8 barang dengan kolom Harga, Jumlah, dan Total.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1gStaHVqGXnQDbBpxrpNOJnjJ9ZFM9_mX_oyjOhec_cQ/copy',
      },
      {
        text: 'Gunakan referensi sel absolut ($) untuk menghitung potongan harga tetap.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1gStaHVqGXnQDbBpxrpNOJnjJ9ZFM9_mX_oyjOhec_cQ/copy',
      },
      {
        text: 'Hitung ringkasan menggunakan SUM, AVERAGE, COUNT, MAX, dan MIN di bagian bawah.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1gStaHVqGXnQDbBpxrpNOJnjJ9ZFM9_mX_oyjOhec_cQ/copy',
      },
    ],
  },
  {
    level: 3,
    id: 'level-3',
    year: 1,
    semester: 1,
    semesterTag: 'Thn 1 Sem 1',
    title: 'Data Management & Charts',
    summarySkill:
      'Conditional Formatting, Sort & Filter, Dropdown Validation, serta grafik batang, garis, dan lingkaran.',
    unlockedSkills: [
      'Conditional Formatting untuk sorotan nilai otomatis',
      'Sort, Filter, dan Data Validation Dropdown',
      'Pembuatan grafik batang, garis, dan lingkaran',
    ],
    toolName: 'Google Sheets',
    practiceSteps: [
      'Pasang Dropdown Validation untuk kolom Kategori pada tabel catatan kegiatan.',
      'Terapkan Conditional Formatting warna hijau otomatis untuk nilai ≥ 90.',
      'Aktifkan Filter untuk mengurutkan data dari nilai tertinggi ke terendah.',
      'Buat 1 grafik batang dan 1 grafik lingkaran dengan judul yang rapi.',
    ],
    practiceUrl:
      'https://docs.google.com/spreadsheets/d/1qHgjE9XDyX6B-DaxPq2APGWDu4iTat2jFANZoXtEw6A/copy',
    practiceTasks: [
      {
        text: 'Pasang Dropdown Validation untuk kolom Kategori pada tabel catatan kegiatan.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1qHgjE9XDyX6B-DaxPq2APGWDu4iTat2jFANZoXtEw6A/copy',
      },
      {
        text: 'Terapkan Conditional Formatting warna hijau otomatis untuk nilai ≥ 90.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1qHgjE9XDyX6B-DaxPq2APGWDu4iTat2jFANZoXtEw6A/copy',
      },
      {
        text: 'Aktifkan Filter untuk mengurutkan data dari nilai tertinggi ke terendah.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1qHgjE9XDyX6B-DaxPq2APGWDu4iTat2jFANZoXtEw6A/copy',
      },
      {
        text: 'Buat 1 grafik batang dan 1 grafik lingkaran dengan judul yang rapi.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1qHgjE9XDyX6B-DaxPq2APGWDu4iTat2jFANZoXtEw6A/copy',
      },
    ],
  },
  {
    level: 4,
    id: 'level-4',
    year: 1,
    semester: 2,
    semesterTag: 'Thn 1 Sem 2',
    title: 'Sheets Logic & Text Processing',
    summarySkill:
      'Logika IF, IFERROR, AND, OR, Nested IF, IFS, serta rumus teks LEFT, RIGHT, MID, TEXTJOIN, TRIM.',
    unlockedSkills: [
      'Logika keputusan IF, IFERROR, AND, OR, Nested IF, dan IFS',
      'Pembersihan & ekstraksi teks dengan LEFT, RIGHT, MID',
      'Penggabungan teks otomatis dengan TEXTJOIN dan TRIM',
    ],
    toolName: 'Google Sheets',
    practiceSteps: [
      'Tulis rumus =IFS() untuk menentukan predikat A, B, atau C berdasarkan skor.',
      'Bungkus rumus pembagian dengan =IFERROR() agar tabel bebas pesan error.',
      'Ekstrak kode batch dari ID siswa menggunakan LEFT, MID, dan RIGHT.',
      'Rapikan spasi berlebih memakai TRIM lalu gabungkan nama lengkap dengan TEXTJOIN.',
    ],
    practiceUrl:
      'https://docs.google.com/spreadsheets/d/1qIa8LW4tu0yJvjDqjviPgdh0QByiw_S1QDb4A1P1irI/copy',
    practiceTasks: [
      {
        text: 'Tulis rumus =IFS() untuk menentukan predikat A, B, atau C berdasarkan skor.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1qIa8LW4tu0yJvjDqjviPgdh0QByiw_S1QDb4A1P1irI/copy',
      },
      {
        text: 'Bungkus rumus pembagian dengan =IFERROR() agar tabel bebas pesan error.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1qIa8LW4tu0yJvjDqjviPgdh0QByiw_S1QDb4A1P1irI/copy',
      },
      {
        text: 'Ekstrak kode batch dari ID siswa menggunakan LEFT, MID, dan RIGHT.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1qIa8LW4tu0yJvjDqjviPgdh0QByiw_S1QDb4A1P1irI/copy',
      },
      {
        text: 'Rapikan spasi berlebih memakai TRIM lalu gabungkan nama lengkap dengan TEXTJOIN.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1qIa8LW4tu0yJvjDqjviPgdh0QByiw_S1QDb4A1P1irI/copy',
      },
    ],
  },
  {
    level: 5,
    id: 'level-5',
    year: 1,
    semester: 2,
    semesterTag: 'Thn 1 Sem 2',
    title: 'Data Analysis, Lookup & Dashboard',
    summarySkill:
      'COUNTIFS, SUMIFS, VLOOKUP, XLOOKUP, INDEX-MATCH, Pivot Table, Dashboard interaktif, dan ekspor .xlsx.',
    unlockedSkills: [
      'Analisis multi-kriteria COUNTIFS & SUMIFS',
      'Pencarian data otomatis VLOOKUP, XLOOKUP, & INDEX-MATCH',
      'Pivot Table, Dashboard interaktif, dan ekspor file .xlsx',
    ],
    toolName: 'Google Sheets',
    practiceSteps: [
      'Gunakan XLOOKUP / VLOOKUP untuk menarik nama dan harga barang dari sheet Katalog.',
      'Hitung total penjualan per kategori dan bulan menggunakan SUMIFS dan COUNTIFS.',
      'Buat Pivot Table ringkasan penjualan lalu susun 2 grafik dalam 1 halaman Dashboard.',
      'Unduh hasil akhir sebagai file Microsoft Excel (.xlsx) dan simpan ke Drive.',
    ],
    practiceUrl:
      'https://docs.google.com/spreadsheets/d/1hbR2L0TfYLvLcw7c5q-7mpGb7LuCaXZ6yooRo2k6t7Y/copy',
    practiceTasks: [
      {
        text: 'Gunakan XLOOKUP / VLOOKUP untuk menarik nama dan harga barang dari sheet Katalog.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1hbR2L0TfYLvLcw7c5q-7mpGb7LuCaXZ6yooRo2k6t7Y/copy',
      },
      {
        text: 'Hitung total penjualan per kategori dan bulan menggunakan SUMIFS dan COUNTIFS.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1hbR2L0TfYLvLcw7c5q-7mpGb7LuCaXZ6yooRo2k6t7Y/copy',
      },
      {
        text: 'Buat Pivot Table ringkasan penjualan lalu susun 2 grafik dalam 1 halaman Dashboard.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1hbR2L0TfYLvLcw7c5q-7mpGb7LuCaXZ6yooRo2k6t7Y/copy',
      },
      {
        text: 'Unduh hasil akhir sebagai file Microsoft Excel (.xlsx) dan simpan ke Drive.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl:
          'https://docs.google.com/spreadsheets/d/1hbR2L0TfYLvLcw7c5q-7mpGb7LuCaXZ6yooRo2k6t7Y/copy',
      },
    ],
  },
  {
    level: 6,
    id: 'level-6',
    year: 2,
    semester: 3,
    semesterTag: 'Thn 2 Sem 3',
    title: 'Professional Docs & Smart Forms',
    summarySkill:
      'Laporan formal Google Docs dengan daftar isi & linked charts, serta survei percabangan Google Forms otomatis ke Sheets.',
    unlockedSkills: [
      'Laporan formal Google Docs dengan Heading & Daftar Isi otomatis',
      'Menyisipkan Linked Charts yang sinkron dengan Google Sheets',
      'Survei percabangan Google Forms terhubung otomatis ke Sheets',
    ],
    toolName: 'Google Docs & Forms',
    practiceSteps: [
      'Buat laporan formal di Google Docs menggunakan Heading 1–2 dan Daftar Isi otomatis.',
      'Sisipkan 1 grafik dari Google Sheets dengan opsi Link to spreadsheet.',
      'Buat survei Google Forms minimal 2 bagian dengan alur percabangan jawaban.',
      'Hubungkan tab Responses ke Google Sheets dan uji pengisian 1 data.',
    ],
    practiceUrl: null,
    practiceTasks: [
      {
        text: 'Buat laporan formal di Google Docs menggunakan Heading 1–2 dan Daftar Isi otomatis.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Laporan Formal & Daftar Isi Otomatis',
          subtitle: 'Google Docs · Tautan salinan (/copy) Drive segera hadir',
          steps: [
            'Buka Google Docs dan buat dokumen baru bernama Laporan_Level6_NamaSiswa.',
            'Terapkan Heading 1 untuk judul Bab utama dan Heading 2 untuk Sub-bab agar muncul di Outline.',
            'Pada halaman kedua, klik Insert → Table of contents → pilih tipe Page Numbers.',
            'Tambahkan Header, Footer penomoran halaman, serta aktifkan Different first page untuk sampul.',
          ],
          appUrl: 'https://docs.google.com',
          appLabel: 'Buka Google Docs',
        },
      },
      {
        text: 'Sisipkan 1 grafik dari Google Sheets dengan opsi Link to spreadsheet.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Integrasi Grafik Tertaut (Linked Chart)',
          subtitle: 'Google Docs + Google Sheets · Tautan salinan (/copy) segera hadir',
          steps: [
            'Buka grafik batang/garis dari data Anda di Google Sheets lalu salin (Ctrl + C).',
            'Tempelkan ke Google Docs (Ctrl + V) dan pilih opsi Link to spreadsheet.',
            'Ubah satu angka di Google Sheets, lalu klik tombol Update pada grafik di Google Docs untuk menguji sinkronisasi.',
          ],
          appUrl: 'https://docs.google.com',
          appLabel: 'Buka Google Docs',
        },
      },
      {
        text: 'Buat survei Google Forms minimal 2 bagian dengan alur percabangan jawaban.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Survei Percabangan Google Forms',
          subtitle: 'Google Forms · Tautan salinan (/copy) segera hadir',
          steps: [
            'Buat Google Form baru dan tambahkan minimal 2–3 Sections (Bagian).',
            'Pada pertanyaan pilihan ganda di Bagian 1, klik ikon titik tiga → pilih Go to section based on answer.',
            'Arahkan tiap pilihan jawaban menuju bagian kuesioner yang sesuai.',
          ],
          appUrl: 'https://docs.google.com/forms',
          appLabel: 'Buka Google Forms',
        },
      },
      {
        text: 'Hubungkan tab Responses ke Google Sheets dan uji pengisian 1 data.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Sinkronisasi Respons ke Google Sheets',
          subtitle: 'Google Forms · Tautan salinan (/copy) segera hadir',
          steps: [
            'Buka tab Responses pada editor Google Forms lalu klik Link to Sheets.',
            'Buat spreadsheet baru bernama Database_Respons_Level6_NamaSiswa.',
            'Buka Preview form, isi 1–2 simulasi data, dan pastikan baris respons langsung masuk ke Sheets.',
          ],
          appUrl: 'https://docs.google.com/forms',
          appLabel: 'Buka Google Forms',
        },
      },
    ],
  },
  {
    level: 7,
    id: 'level-7',
    year: 2,
    semester: 4,
    semesterTag: 'Thn 2 Sem 4',
    title: 'Visual Presentation & Canva Design',
    summarySkill:
      'Slide presentasi bersih di Google Slides (Theme Builder) dan desain infografis/poster di Canva.',
    unlockedSkills: [
      'Kustomisasi layout konsisten di Google Slides Theme Builder',
      'Hierarki visual presentasi yang ringkas dan mudah dibaca',
      'Desain poster edukasi dan infografis data di Canva',
    ],
    toolName: 'Google Slides & Canva',
    practiceSteps: [
      'Atur tipografi dan warna utama di Google Slides melalui menu Theme Builder.',
      'Buat 5 slide presentasi ringkas dengan maksimal 4 poin per halaman.',
      'Desain 1 poster atau infografis satu halaman di Canva dengan ruang kosong seimbang.',
      'Ekspor desain Canva ke format PNG lalu unggah ke folder Google Drive.',
    ],
    practiceUrl: null,
    practiceTasks: [
      {
        text: 'Atur tipografi dan warna utama di Google Slides melalui menu Theme Builder.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Master Slide di Theme Builder',
          subtitle: 'Google Slides · Tautan salinan (/copy) segera hadir',
          steps: [
            'Buka Google Slides dengan rasio layar lebar 16:9.',
            'Masuk ke menu Slide → Edit theme untuk membuka Theme Builder.',
            'Atur Theme Colors (maksimal 3 warna utama: 60-30-10) serta font judul dan isi yang seragam.',
          ],
          appUrl: 'https://slides.google.com',
          appLabel: 'Buka Google Slides',
        },
      },
      {
        text: 'Buat 5 slide presentasi ringkas dengan maksimal 4 poin per halaman.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Slide Minimalis & Readability',
          subtitle: 'Google Slides · Tautan salinan (/copy) segera hadir',
          steps: [
            'Susun 5 halaman slide: Sampul, Masalah/Latar, Solusi/Data, Galeri Poster, dan Penutup.',
            'Batasi isi maksimal 4 poin singkat per slide agar mudah dibaca audiens.',
            'Tambahkan transisi lembut (Fade / Dissolve) berdurasi 0.3–0.5 detik.',
          ],
          appUrl: 'https://slides.google.com',
          appLabel: 'Buka Google Slides',
        },
      },
      {
        text: 'Desain 1 poster atau infografis satu halaman di Canva dengan ruang kosong seimbang.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Poster Edukasi di Canva',
          subtitle: 'Canva · Tautan salinan (/copy) segera hadir',
          steps: [
            'Buat desain baru berukuran 1080 × 1920 px atau A4 bertema Etika Berinternet & Keamanan Privasi.',
            'Aktifkan Show Rulers and Guides dan beri margin minimal 50 px di setiap sisi.',
            'Terapkan hierarki tipografi: Headline 60–72 pt, Subheadline 28–36 pt, Body 14–18 pt.',
          ],
          appUrl: 'https://www.canva.com',
          appLabel: 'Buka Canva',
        },
      },
      {
        text: 'Ekspor desain Canva ke format PNG lalu unggah ke folder Google Drive.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Ekspor PNG & Simpan ke Drive',
          subtitle: 'Canva & Google Drive · Tautan salinan (/copy) segera hadir',
          steps: [
            'Di Canva, klik Share → Download → pilih format file PNG resolusi tinggi.',
            'Unggah file PNG tersebut ke folder Google Drive siswa dan sisipkan juga ke dalam Google Slides.',
          ],
          appUrl: 'https://drive.google.com',
          appLabel: 'Buka Google Drive',
        },
      },
    ],
  },
  {
    level: 8,
    id: 'level-8',
    year: 3,
    semester: 5,
    semesterTag: 'Thn 3 Sem 5',
    title: 'AI Literacy & Prompt Engineering',
    summarySkill:
      'Menyusun prompt efektif di Gemini untuk riset, meringkas, fact-checking, dan etika AI.',
    unlockedSkills: [
      'Struktur prompt efektif (Peran, Konteks, Tugas, Format)',
      'Riset belajar, meringkas materi, dan fact-checking jawaban AI',
      'Etika penggunaan AI dan perlindungan privasi data pribadi',
    ],
    toolName: 'Google Gemini',
    practiceSteps: [
      'Tulis prompt berpola Peran + Tujuan + Format untuk merangkum topik sains sekolah.',
      'Lakukan 2 kali iterasi perbaikan prompt agar jawaban lebih ringkas dan jelas.',
      'Verifikasi 2 fakta dari hasil AI dengan sumber belajar tepercaya (fact-checking).',
      'Catat aturan privasi AI dan dokumentasikan prompt terbaik di Google Docs.',
    ],
    practiceUrl: null,
    practiceTasks: [
      {
        text: 'Tulis prompt berpola Peran + Tujuan + Format untuk merangkum topik sains sekolah.',
        mode: 'drive',
        submissionType: 'text',
        submissionPlaceholder:
          'Tempel atau tulis prompt AI yang Anda buat di Gemini...',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Struktur Prompt Efektif',
          subtitle: 'Google Gemini · Tautan salinan (/copy) segera hadir',
          steps: [
            'Buka Google Gemini lalu susun prompt dengan 4 unsur: Peran + Konteks + Tugas + Format Output.',
            'Contoh: "Bertindaklah sebagai guru IPA SMP. Jelaskan proses fotosintesis dalam 4 poin sederhana dan 1 tabel ringkas."',
          ],
          appUrl: 'https://gemini.google.com',
          appLabel: 'Buka Google Gemini',
        },
      },
      {
        text: 'Lakukan 2 kali iterasi perbaikan prompt agar jawaban lebih ringkas dan jelas.',
        mode: 'drive',
        submissionType: 'text',
        submissionPlaceholder:
          'Tulis hasil iterasi perbaikan prompt ke-1 dan ke-2...',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Iterasi & Perbaikan Prompt',
          subtitle: 'Google Gemini · Tautan salinan (/copy) segera hadir',
          steps: [
            'Evaluasi jawaban pertama Gemini: apakah terlalu panjang atau sulit dipahami?',
            'Kirim prompt lanjutan sebanyak 2 kali untuk memperhalus gaya bahasa, panjang kata, dan contoh nyata.',
          ],
          appUrl: 'https://gemini.google.com',
          appLabel: 'Buka Google Gemini',
        },
      },
      {
        text: 'Verifikasi 2 fakta dari hasil AI dengan sumber belajar tepercaya (fact-checking).',
        mode: 'drive',
        submissionType: 'text',
        submissionPlaceholder:
          'Tuliskan 2 fakta yang diverifikasi beserta sumber tepercayanya...',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Fact-Checking Jawaban AI',
          subtitle: 'Literasi AI · Tautan salinan (/copy) segera hadir',
          steps: [
            'Pilih 2 fakta atau angka penting dari jawaban AI.',
            'Bandingkan dengan buku pelajaran atau situs edukasi resmi untuk memastikan kebenarannya.',
          ],
          appUrl: 'https://gemini.google.com',
          appLabel: 'Buka Google Gemini',
        },
      },
      {
        text: 'Catat aturan privasi AI dan dokumentasikan prompt terbaik di Google Docs.',
        mode: 'drive',
        submissionType: 'both',
        submissionPlaceholder:
          'Tulis catatan aturan privasi AI (hal yang tidak boleh dibagikan ke AI)...',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Etika Privasi & Dokumentasi Prompt',
          subtitle: 'Google Docs · Tautan salinan (/copy) segera hadir',
          steps: [
            'Pastikan tidak pernah memasukkan data pribadi sensitif (NIK, alamat rumah lengkap, kata sandi) ke dalam prompt AI.',
            'Dokumentasikan prompt terbaik dan hasil verifikasi fakta di Google Docs.',
          ],
          appUrl: 'https://docs.google.com',
          appLabel: 'Buka Google Docs',
        },
      },
    ],
  },
  {
    level: 9,
    id: 'level-9',
    year: 3,
    semester: 5,
    semesterTag: 'Thn 3 Sem 5',
    title: 'AI Workspace Productivity',
    summarySkill:
      'Menggunakan AI untuk menyusun rumus Sheets kompleks, kerangka naskah Docs, dan ide konten edukasi.',
    unlockedSkills: [
      'Merancang dan memecahkan rumus Google Sheets kompleks bersama AI',
      'Menyusun kerangka naskah dokumen & presentasi secara terstruktur',
      'Eksplorasi ide konten edukasi yang orisinal dan bertanggung jawab',
    ],
    toolName: 'Gemini + Google Workspace',
    practiceSteps: [
      'Minta Gemini menjelaskan dan membantu menyusun rumus kombinasi INDEX-MATCH atau SUMIFS.',
      'Uji langsung rumus tersebut di lembar Google Sheets dan pastikan hasilnya akurat.',
      'Susun kerangka naskah halaman profil proyek akhir di Google Docs bersama Gemini.',
      'Sunting naskah dengan gaya bahasamu sendiri agar tetap orisinal.',
    ],
    practiceUrl: null,
    practiceTasks: [
      {
        text: 'Minta Gemini menjelaskan dan membantu menyusun rumus kombinasi INDEX-MATCH atau SUMIFS.',
        mode: 'drive',
        submissionType: 'text',
        submissionPlaceholder:
          'Tempel prompt dan rumus INDEX-MATCH / SUMIFS yang dihasilkan...',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Menyusun Rumus Sheets dengan AI',
          subtitle: 'Google Gemini · Tautan salinan (/copy) segera hadir',
          steps: [
            'Jelaskan struktur kolom Google Sheets Anda (misal kolom A: Nama Barang, kolom B: Kategori, kolom C: Nominal) kepada Gemini.',
            'Minta Gemini membuatkan rumus SUMIFS atau INDEX-MATCH beserta penjelasan cara kerjanya.',
          ],
          appUrl: 'https://gemini.google.com',
          appLabel: 'Buka Google Gemini',
        },
      },
      {
        text: 'Uji langsung rumus tersebut di lembar Google Sheets dan pastikan hasilnya akurat.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Uji Akurasi Rumus di Sheets',
          subtitle: 'Google Sheets · Tautan salinan (/copy) segera hadir',
          steps: [
            'Salin rumus dari Gemini ke Google Sheets dan sesuaikan pemisah argumen (`;` atau `,`) dengan Locale spreadsheet.',
            'Hitung manual 1–2 baris sampel untuk memverifikasi hasil rumus sudah 100% akurat.',
          ],
          appUrl: 'https://sheets.google.com',
          appLabel: 'Buka Google Sheets',
        },
      },
      {
        text: 'Susun kerangka naskah halaman profil proyek akhir di Google Docs bersama Gemini.',
        mode: 'drive',
        submissionType: 'text',
        submissionPlaceholder:
          'Tulis kerangka naskah profil proyek akhir Anda di sini...',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Kerangka Naskah di Google Docs',
          subtitle: 'Google Docs · Tautan salinan (/copy) segera hadir',
          steps: [
            'Minta bantuan Gemini menyusun outline paragraf profil diri, tujuan belajar, dan ringkasan karya terbaik.',
            'Tempel kerangka tersebut ke Google Docs sebagai draf awal.',
          ],
          appUrl: 'https://docs.google.com',
          appLabel: 'Buka Google Docs',
        },
      },
      {
        text: 'Sunting naskah dengan gaya bahasamu sendiri agar tetap orisinal.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Penyuntingan Orisinalitas Naskah',
          subtitle: 'Google Docs · Tautan salinan (/copy) segera hadir',
          steps: [
            'Baca ulang seluruh kalimat draf AI dan ubah dengan pilihan kata serta pengalaman pribadimu sendiri.',
            'Simpan dokumen final di folder Google Drive kelas untuk persiapan web portofolio Level 10.',
          ],
          appUrl: 'https://docs.google.com',
          appLabel: 'Buka Google Docs',
        },
      },
    ],
  },
  {
    level: 10,
    id: 'level-10',
    year: 3,
    semester: 6,
    semesterTag: 'Thn 3 Sem 6',
    title: 'Web Portfolio & Capstone Project',
    summarySkill:
      'Membangun web portofolio pribadi tanpa koding di Google Sites (embed Sheets/Docs/Slides/Forms) dan presentasi proyek akhir.',
    unlockedSkills: [
      'Membangun website portofolio pribadi tanpa koding di Google Sites',
      'Embed karya nyata Google Sheets, Docs, Slides, dan Forms ke web',
      'Presentasi Capstone Project 3 Tahun dengan percaya diri',
    ],
    toolName: 'Google Sites',
    practiceSteps: [
      'Buat Google Sites dengan 4 halaman: Beranda, Profil, Galeri Karya, dan Kontak.',
      'Sematkan (Embed) Dashboard Sheets, Laporan Docs, Slide, dan Google Forms ke situs.',
      'Periksa tampilan Preview Desktop serta izin akses publik seluruh file Drive.',
      'Publikasikan situs dan presentasikan Capstone Project untuk verifikasi skor ≥ 90%.',
    ],
    practiceUrl: null,
    practiceTasks: [
      {
        text: 'Buat Google Sites dengan 4 halaman: Beranda, Profil, Galeri Karya, dan Kontak.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Struktur 4 Halaman Google Sites',
          subtitle: 'Google Sites · Tautan salinan (/copy) segera hadir',
          steps: [
            'Buka Google Sites dan buat situs baru berjudul Portofolio Digital — NamaSiswa.',
            'Pada panel Pages, buat 4 halaman: Beranda, Profil, Galeri Karya, dan Kontak.',
            'Masukkan foto profil dan narasi orisinal dari Level 9 pada halaman Profil.',
          ],
          appUrl: 'https://sites.google.com',
          appLabel: 'Buka Google Sites',
        },
      },
      {
        text: 'Sematkan (Embed) Dashboard Sheets, Laporan Docs, Slide, dan Google Forms ke situs.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Embed Karya Google Workspace',
          subtitle: 'Google Sites · Tautan salinan (/copy) segera hadir',
          steps: [
            'Buka halaman Galeri Karya, gunakan panel Insert → Drive / Docs / Sheets / Slides.',
            'Sematkan Dashboard Level 5, Laporan Level 6, Slide Level 7, dan Google Forms pada halaman Kontak.',
          ],
          appUrl: 'https://sites.google.com',
          appLabel: 'Buka Google Sites',
        },
      },
      {
        text: 'Periksa tampilan Preview Desktop serta izin akses publik seluruh file Drive.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Uji Preview & Izin Akses Drive',
          subtitle: 'Google Sites · Tautan salinan (/copy) segera hadir',
          steps: [
            'Klik ikon Preview di Google Sites untuk mengecek tampilan Desktop, Tablet, dan Mobile.',
            'Pastikan seluruh file Drive yang disematkan sudah disetel ke "Anyone with the link can view" agar tidak terkunci.',
          ],
          appUrl: 'https://sites.google.com',
          appLabel: 'Buka Google Sites',
        },
      },
      {
        text: 'Publikasikan situs dan presentasikan Capstone Project untuk verifikasi skor ≥ 90%.',
        mode: 'drive',
        submissionType: 'url',
        driveCopyUrl: null,
        quickGuide: {
          title: 'Panduan Cepat: Publish & Presentasi Capstone',
          subtitle: 'Google Sites · Tautan salinan (/copy) segera hadir',
          steps: [
            'Klik tombol Publish di pojok kanan atas Google Sites dan atur alamat web yang rapi.',
            'Presentasikan situs portofolio kepada Mentor untuk penilaian kelulusan akhir ≥ 90%.',
          ],
          appUrl: 'https://sites.google.com',
          appLabel: 'Buka Google Sites',
        },
      },
    ],
  },
];

export const GRADUATE_OUTCOMES: GraduateProfileItem[] = [
  {
    id: 'grad-1',
    number: '01',
    title: 'Mandiri Sistem & Cloud',
    description:
      'Terampil mengelola sistem Windows, struktur file rapi, Google Drive, serta keamanan akun digital.',
  },
  {
    id: 'grad-2',
    number: '02',
    title: 'Mahir Analisis Data',
    description:
      'Menguasai logika rumus, Lookup, Pivot Table, hingga membangun dashboard interaktif di Google Sheets.',
  },
  {
    id: 'grad-3',
    number: '03',
    title: 'Komunikator Digital & Visual',
    description:
      'Mampu menyusun laporan formal, survei cerdas, presentasi bersih, dan infografis kreatif di Canva.',
  },
  {
    id: 'grad-4',
    number: '04',
    title: 'Siap Era AI (AI-Ready)',
    description:
      'Cakap menyusun prompt efektif, melakukan fact-checking, dan memanfaatkan AI secara etis dan produktif.',
  },
  {
    id: 'grad-5',
    number: '05',
    title: 'Portofolio Karya Web Nyata',
    description:
      'Memiliki website portofolio pribadi di Google Sites berisi karya terintegrasi yang siap dipresentasikan.',
  },
];

export const SUNDAY_SCHEDULE: BatchScheduleSlot[] = [
  {
    id: 'slot-08',
    time: '08.00–09.00',
    batches: [6],
    batchLabel: 'Batch 6',
    activeTopic: 'Level 2 · Google Sheets Fundamental',
    mentorName: 'Mentor Dimas',
    maxPc: 20,
  },
  {
    id: 'slot-09',
    time: '09.00–10.00',
    batches: [7],
    batchLabel: 'Batch 7',
    activeTopic: 'Level 3 · Data Management & Charts',
    mentorName: 'Mentor Dimas',
    maxPc: 20,
  },
  {
    id: 'slot-10',
    time: '10.00–11.00',
    batches: [8],
    batchLabel: 'Batch 8',
    activeTopic: 'Level 9 · AI Workspace Productivity',
    mentorName: 'Mentor Nadya',
    maxPc: 20,
  },
  {
    id: 'slot-11',
    time: '11.00–12.00',
    batches: [9],
    batchLabel: 'Batch 9',
    activeTopic: 'Level 1 · Digital Foundation & Cloud',
    mentorName: 'Mentor Nadya',
    maxPc: 20,
  },
  {
    id: 'slot-13',
    time: '13.00–14.00',
    batches: [1],
    batchLabel: 'Batch 1',
    activeTopic: 'Level 4 · Sheets Logic & Text Processing',
    mentorName: 'Mentor Dimas',
    maxPc: 20,
  },
  {
    id: 'slot-15',
    time: '15.00–16.00',
    batches: [3],
    batchLabel: 'Batch 3',
    activeTopic: 'Level 5 · Data Analysis & Dashboard',
    mentorName: 'Mentor Bagas',
    maxPc: 20,
  },
  {
    id: 'slot-16',
    time: '16.00–17.00',
    batches: [2, 4],
    batchLabel: 'Batch 2 & 4',
    activeTopic: 'Level 7 · Visual Presentation & Canva',
    mentorName: 'Mentor Bagas',
    maxPc: 20,
  },
  {
    id: 'slot-17',
    time: '17.00–18.00',
    batches: [5],
    batchLabel: 'Batch 5',
    activeTopic: 'Level 6 · Professional Docs & Smart Forms',
    mentorName: 'Mentor Dimas',
    maxPc: 20,
  },
];

// Data siswa dimulai kosong — diisi oleh Mentor melalui menu Input Data Siswa
export const INITIAL_STUDENTS: StudentRecord[] = [];

export function getLevelMeta(level: number): CurriculumLevel {
  return (
    CURRICULUM_LEVELS.find((item) => item.level === level) ??
    CURRICULUM_LEVELS[0]
  );
}
