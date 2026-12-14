import { Level1ModuleKind } from '../types/lms';

export interface Level1ChoiceScenario {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Level1FolderFile {
  id: string;
  fileName: string;
  expectedFolder: 'admin' | 'proyek' | 'arsip';
  reason: string;
}

export interface Level1MatchPair {
  id: string;
  itemLabel: string;
  hint: string;
  expectedTarget: string;
}

export interface Level1ModuleMeta {
  kind: Level1ModuleKind;
  code: string;
  title: string;
  subtitle: string;
  completionInstruction: string;
  scenarios: Level1ChoiceScenario[];
}

export const LEVEL1_FOLDER_BUCKETS = [
  { id: 'admin' as const, label: '01_Administrasi' },
  { id: 'proyek' as const, label: '02_Proyek_Aktif' },
  { id: 'arsip' as const, label: '03_Arsip_Selesai' },
];

export const P7_FOLDER_FILES: Level1FolderFile[] = [
  {
    id: 'f-absen',
    fileName: 'Daftar_Hadir_Pekan1.xlsx',
    expectedFolder: 'admin',
    reason:
      'Daftar hadir berisi catatan presensi dan pencatatan operasional harian kelas, sehingga termasuk dokumen tata kelola rutin di folder 01_Administrasi.',
  },
  {
    id: 'f-poster',
    fileName: 'Draft_Poster_Acara.png',
    expectedFolder: 'proyek',
    reason:
      'Masih berstatus "Draft" (rancangan kerja yang sedang dikerjakan dan direvisi sebelum acara berlangsung), sehingga masuk folder 02_Proyek_Aktif.',
  },
  {
    id: 'f-lama',
    fileName: 'Laporan_Nilai_2025_Final.pdf',
    expectedFolder: 'arsip',
    reason:
      'Ditandai tahun lampau (2025) dan "Final" (sudah tuntas, dikunci sebagai PDF, dan tidak diedit lagi), sehingga disimpan di folder 03_Arsip_Selesai.',
  },
  {
    id: 'f-surat',
    fileName: 'Surat_Izin_OrangTua.docx',
    expectedFolder: 'admin',
    reason:
      'Surat izin merupakan dokumen persuratan resmi dan kelengkapan berkas siswa, sehingga dikelompokkan ke dalam folder 01_Administrasi.',
  },
  {
    id: 'f-video',
    fileName: 'Naskah_Presentasi_Kelompok.docx',
    expectedFolder: 'proyek',
    reason:
      'Naskah presentasi adalah bahan kerja kolaborasi tim yang masih aktif disiapkan untuk sesi praktik berjalan, sehingga berada di folder 02_Proyek_Aktif.',
  },
];

export const P9_EXTENSION_TARGETS = [
  'Dokumen Teks (Word/Docs)',
  'Tabel Angka (Excel/Sheets)',
  'Dokumen Tetap Siap Cetak',
  'Paket Arsip Terkompresi',
  'Gambar Transparan',
];

export const P9_EXTENSION_PAIRS: Level1MatchPair[] = [
  {
    id: 'ext-docx',
    itemLabel: '.docx',
    hint: 'dokumen pengolah kata (Microsoft Word / Google Docs) yang dapat diedit untuk menyusun surat, makalah, dan laporan teks.',
    expectedTarget: 'Dokumen Teks (Word/Docs)',
  },
  {
    id: 'ext-xlsx',
    itemLabel: '.xlsx',
    hint: 'spreadsheet (Microsoft Excel / Google Sheets) yang berisi baris, kolom, tabel angka, serta rumus perhitungan otomatis.',
    expectedTarget: 'Tabel Angka (Excel/Sheets)',
  },
  {
    id: 'ext-pdf',
    itemLabel: '.pdf',
    hint: 'format dokumen portabel (Portable Document Format) yang mengunci tata letak tulisan dan gambar agar tetap rapi saat dibuka atau dicetak di perangkat mana pun.',
    expectedTarget: 'Dokumen Tetap Siap Cetak',
  },
  {
    id: 'ext-zip',
    itemLabel: '.zip',
    hint: 'berkas arsip terkompresi untuk menggabungkan banyak file dan folder menjadi satu file lebih ringkas agar mudah dikirim.',
    expectedTarget: 'Paket Arsip Terkompresi',
  },
  {
    id: 'ext-png',
    itemLabel: '.png',
    hint: 'format gambar tajam tanpa pecah yang mendukung latar transparan, sangat cocok untuk logo, ikon, dan elemen poster.',
    expectedTarget: 'Gambar Transparan',
  },
];

export const LEVEL1_MODULE_SPECS: Record<Level1ModuleKind, Level1ModuleMeta> = {
  'p5-window': {
    kind: 'p5-window',
    code: 'L1–P5',
    title: 'Praktek Langsung: Navigasi OS & Split-Screen Jendela Kerja',
    subtitle:
      'Praktikkan langsung 3 tugas manajemen jendela pada Windows PC Anda — sistem akan mendeteksi otomatis setiap langkahnya.',
    completionInstruction:
      'Praktikkan ke-3 tugas langsung di PC Anda hingga seluruh sensor aktif (3/3).',
    scenarios: [],
  },
  'p6-shortcut': {
    kind: 'p6-shortcut',
    code: 'L1–P6',
    title: 'Lab Praktek Langsung Shortcut Produktivitas OS',
    subtitle:
      'Praktikkan langsung ke-6 tugas shortcut keyboard & navigasi OS di jendela ini — sistem mendeteksi otomatis setiap aksi Anda.',
    completionInstruction:
      'Praktikkan ke-6 tugas shortcut secara langsung hingga seluruh sensor aktif (6/6).',
    scenarios: [],
  },
  'p7-folder': {
    kind: 'p7-folder',
    code: 'L1–P7',
    title: 'Lab Struktur Direktori & Hirarki Folder Kerja',
    subtitle:
      'Kelompokkan file-file yang masih tercecer ke dalam struktur pohon direktori bertingkat yang rapi.',
    completionInstruction:
      'Tempatkan ke-5 file ke subfolder yang tepat dan jawab studi kasus hierarki.',
    scenarios: [
      {
        id: 'p7-q1',
        prompt:
          'Mengapa menyimpan semua file campur aduk di Desktop atau folder Downloads menyulitkan pekerjaan tim?',
        options: [
          'File mudah tertukar, sulit dicari cepat, dan berisiko terhapus saat pembersihan ruang disk',
          'Karena Desktop otomatis mencetak seluruh file',
          'Karena folder Downloads tidak mendukung file PDF',
          'Agar ukuran layar monitor ikut menyusut',
        ],
        correctIndex: 0,
        explanation:
          'Hierarki folder (Tahun > Kategori > Proyek > Arsip) menjaga berkas rapi, terpisah sesuai status, dan mudah diaudit.',
      },
    ],
  },
  'p8-naming': {
    kind: 'p8-naming',
    code: 'L1–P8',
    title: 'Lab Standar Penamaan File Profesional (ISO) & Metadata',
    subtitle:
      'Praktikkan langsung pengurutan tanggal ISO, perbaiki nama file berantakan secara nyata, dan inspeksi metadata file.',
    completionInstruction:
      'Tuntaskan ke-4 lab pemahaman di bawah (Eksperimen Urutan, 2 Perbaikan Nama File ISO, dan Inspeksi Metadata).',
    scenarios: [],
  },
  'p9-extension': {
    kind: 'p9-extension',
    code: 'L1–P9',
    title: 'Lab Ekstensi File, Asosiasi Program & Pencarian Cepat',
    subtitle:
      'Kenali fungsi ekstensi file populer dan kuasai filter pencarian cepat di Windows Explorer.',
    completionInstruction:
      'Pasangkan 5 ekstensi file dengan tepat dan jawab 2 skenario pencarian.',
    scenarios: [
      {
        id: 'p9-q1',
        prompt:
          'Kamu ingin mencari SEMUA file PDF di sebuah folder berisi ribuan berkas beragam jenis menggunakan kotak Search Explorer. Kata kunci wildcard yang paling tepat adalah...',
        options: ['*.pdf', 'semua dokumen', 'cari:gambar', 'pdf_saja_tolong'],
        correctIndex: 0,
        explanation:
          'Tanda bintang (*) bertindak sebagai wildcard untuk segala nama file yang diakhiri ekstensi .pdf.',
      },
      {
        id: 'p9-q2',
        prompt:
          'Apa yang terjadi jika file presentasi `.pptx` dibuka di komputer dengan opsi "Open with" disetel ke Notepad (pengolah teks polos)?',
        options: [
          'Tampil kode simbol acak yang tidak terbaca karena asosiasi programnya keliru',
          'Otomatis berubah menjadi video HD',
          'Terhapus dari SSD',
          'Berubah menjadi folder ZIP',
        ],
        correctIndex: 0,
        explanation:
          'Setiap ekstensi perlu diasosiasikan ke program pembacanya (Default App) agar isi file tampil sempurna.',
      },
    ],
  },
  'p10-zip': {
    kind: 'p10-zip',
    code: 'L1–P10',
    title: 'Lab Kompresi Arsip ZIP & Penyimpanan Eksternal',
    subtitle:
      'Simulasikan pengepakan banyak file kerja menjadi 1 arsip `.zip` ringkas dan prosedur aman melepas flashdisk.',
    completionInstruction:
      'Jalankan simulasi kompresi arsip ZIP dan jawab 2 skenario penyimpanan eksternal.',
    scenarios: [
      {
        id: 'p10-q1',
        prompt:
          'Kamu ingin mengirim 12 foto kegiatan + 3 dokumen laporan sekaligus ke mentor tanpa repot melampirkan file satu per satu. Solusi terbaiknya adalah...',
        options: [
          'Satukan ke satu folder lalu Compress to .zip file sebelum dikirim',
          'Mengubah semua nama file menjadi huruf kapital',
          'Memotret layar monitor pakai HP',
          'Mengirim 15 pesan terpisah satu per satu',
        ],
        correctIndex: 0,
        explanation:
          'Manfaat kompresi ZIP membungkus banyak file & subfolder dalam satu berkas ringkas serta memangkas ukuran kirim (mengurangi ukuran file).',
      },
      {
        id: 'p10-q2',
        prompt:
          'Sebelum mencabut flashdisk dari port USB komputer lab setelah selesai menyalin data, prosedur wajib yang harus dilakukan adalah...',
        options: [
          'Langsung tarik kabel USB sekuat tenaga',
          'Tutup file yang terbuka di flashdisk, klik Safely Remove Hardware / Eject, lalu cabut setelah muncul izin aman',
          'Matikan stopkontak listrik gedung',
          'Format ulang flashdisk setiap selesai dipakai',
        ],
        correctIndex: 1,
        explanation:
          'Safely Remove / Eject memastikan proses penulisan data ke chip flashdisk benar-benar selesai agar file tidak corrupt/rusak.',
      },
    ],
  },
  'p11-pagesetup': {
    kind: 'p11-pagesetup',
    code: 'L1–P11',
    title: 'Lab Tata Letak Halaman & Standar Ukuran Kertas',
    subtitle:
      'Atur ukuran kertas, orientasi, dan margin secara interaktif lalu lihat pratinjau halaman secara langsung.',
    completionInstruction:
      'Uji pengaturan kertas A4 Portrait (surat resmi) dan selesaikan 2 kasus Page Setup.',
    scenarios: [
      {
        id: 'p11-q1',
        prompt:
          'Kamu mengetik surat resmi sekolah berukuran A4, tetapi saat dibuka lagi ukuran kertasnya masih "Letter" sehingga halaman bawahnya sering terpotong atau meloncat saat dicetak di kertas A4 kantor. Apa solusinya?',
        options: [
          'Ubah Page Setup > Paper Size dari Letter ke A4 (21 x 29.7 cm)',
          'Kecilkan ukuran huruf menjadi 2 pt',
          'Ganti warna latar dokumen menjadi hitam',
          'Hapus semua tanda tangan surat',
        ],
        correctIndex: 0,
        explanation:
          'Ukuran kertas dokumen harus sama dengan kertas fisik yang terpasang di baki printer (di Indonesia umumnya A4 atau F4/Folio).',
      },
      {
        id: 'p11-q2',
        prompt:
          'Tabel jadwal pelajaran kelas memiliki 12 kolom ke samping sehingga tidak muat pada halaman tegak. Pengaturan Page Setup terbaik adalah...',
        options: [
          'Ganti Orientasi menjadi Landscape (mendatar) dan atur Margin ke Narrow',
          'Biarkan Portrait agar tabel terpotong ke halaman berikut',
          'Hapus separuh kolom jadwal',
          'Kompres menjadi .zip dulu baru dicetak',
        ],
        correctIndex: 0,
        explanation:
          'Orientasi Landscape memutar kertas mendatar dan margin Narrow memberi ruang horizontal ekstra agar tabel muat utuh.',
      },
    ],
  },
  'p12-headerfooter': {
    kind: 'p12-headerfooter',
    code: 'L1–P12',
    title: 'Lab Header, Footer, Margin & Penomoran Halaman',
    subtitle:
      'Pahami fungsi Header & Footer, penomoran halaman otomatis, serta praktik terbimbing mengatur Margin & nomor halaman.',
    completionInstruction:
      'Selesaikan soal 1–2 dan lakukan Praktek Terbimbing Margin & Penomoran Halaman (Tugas 3).',
    scenarios: [
      {
        id: 'p12-q1',
        prompt:
          'Dalam laporan tugas makalah, bagian atas halaman selalu menampilkan judul bab dan bagian bawah selalu menampilkan nomor halaman otomatis di tiap lembar. Area tersebut bernama...',
        options: [
          'Header (atas) & Footer (bawah)',
          'Minimize & Maximize',
          'Clipboard & Taskbar',
          'Zip & Unzip',
        ],
        correctIndex: 0,
        explanation:
          'Header dan Footer mengulang elemen identitas dokumen dan nomor halaman secara otomatis dan rapi di setiap lembar.',
      },
      {
        id: 'p12-q2',
        prompt:
          'Kamu mengetik tugas 10 halaman dan ingin angka nomor halaman (1, 2, 3...) muncul otomatis di bagian bawah tiap lembar tanpa mengetiknya satu per satu. Pengaturan yang digunakan adalah...',
        options: [
          'Mengetik angka halaman secara manual di akhir setiap paragraf',
          'Insert > Page Number > Bottom of Page',
          'Membuat 10 file dokumen terpisah',
          'Mengganti warna kertas menjadi hitam',
        ],
        correctIndex: 1,
        explanation:
          'Insert > Page Number > Bottom of Page otomatis menempatkan nomor urut 1, 2, 3... di bagian footer setiap halaman.',
      },
    ],
  },
  'p13-pdf': {
    kind: 'p13-pdf',
    code: 'L1–P13',
    title: 'Lab Ekspor Dokumen PDF & Standar Portabilitas',
    subtitle:
      'Pahami mengapa berkas final diekspor ke PDF/PDF-A serta praktikkan langsung pembuatan dan penyimpanan file PDF.',
    completionInstruction:
      'Selesaikan soal 1–2 dan lakukan Tugas 3 (Praktek Pembuatan & Penyimpanan PDF bimbingan mentor).',
    scenarios: [
      {
        id: 'p13-q1',
        prompt:
          'Saat mengirim file Word (.docx) ke komputer lain, tata letak tabel dan jenis huruf sering bergeser berantakan. Format ekspor apa yang menjaga tampilan selalu identik di HP maupun PC siapa pun?',
        options: [
          'Format .pdf (Portable Document Format)',
          'Format .txt (Notepad)',
          'Format .mp3',
          'Shortcut Desktop (.lnk)',
        ],
        correctIndex: 0,
        explanation:
          'PDF mengunci tata letak, font, dan gambar sehingga dokumen tampil identik di berbagai sistem operasi dan ukuran layar.',
      },
      {
        id: 'p13-q2',
        prompt:
          'Apa keunggulan format standar arsip PDF/A untuk penyimpanan dokumen resmi jangka panjang sekolah/kantor?',
        options: [
          'Menanamkan seluruh font dan profil warna ke dalam berkas agar tetap dapat dibuka akurat bertahun-tahun kemudian',
          'Hanya bisa dibuka selama 24 jam',
          'Otomatis menghapus gambar di halaman ganjil',
          'Memerlukan koneksi internet berbayar tiap kali dibuka',
        ],
        correctIndex: 0,
        explanation:
          'PDF/A dirancang khusus untuk pengarsipan mandiri jangka panjang karena menyertakan semua font/sumber daya di dalam filenya.',
      },
    ],
  },
  'p14-printdialog': {
    kind: 'p14-printdialog',
    code: 'L1–P14',
    title: 'Lab Konfigurasi Print Dialog & Simulasi Cetak Fisik',
    subtitle:
      'Atur dialog cetak (Page Range, Collate, Scale to Fit, dan Pages per Sheet) dengan tepat agar hemat kertas dan bebas terpotong.',
    completionInstruction:
      'Konfigurasikan target Print Setup interaktif lalu jawab 2 studi kasus Print Dialog.',
    scenarios: [
      {
        id: 'p14-q1',
        prompt:
          'Dari dokumen berisi 10 halaman, kamu hanya ingin mencetak halaman 1, halaman 4 sampai 7, serta halaman 10 tanpa mencetak halaman lainnya. Penulisan kolom `Pages` yang tepat adalah...',
        options: ['1, 4-7, 10', '1 sampai 10', 'All Pages', '4+7+10'],
        correctIndex: 0,
        explanation:
          'Tanda koma (,) memisahkan halaman satuan dan tanda hubung (-) menandai rentang halaman berurutan.',
      },
      {
        id: 'p14-q2',
        prompt:
          'Kamu mencetak 3 rangkap laporan berisi 4 halaman (`Copies: 3`). Agar keluar berurutan per bundel (`1,2,3,4` · `1,2,3,4` · `1,2,3,4`) dan langsung siap distaples, pengaturan apa yang diaktifkan?',
        options: [
          'Collate (Collated)',
          'Uncollated (1,1,1 - 2,2,2)',
          'Grayscale Only',
          'Cancel Print',
        ],
        correctIndex: 0,
        explanation:
          'Fitur Collate mengurutkan cetakan per satu set lengkap dokumen sehingga tidak perlu menyortir kertas secara manual.',
      },
    ],
  },
  'p15-printerfix': {
    kind: 'p15-printerfix',
    code: 'L1–P15',
    title: 'Lab Troubleshooting Masalah Pencetakan & Printer',
    subtitle:
      'Diagnosis dan selesaikan 3 gangguan printer nyata di lab tanpa panik dan tanpa merusak perangkat.',
    completionInstruction:
      'Selesaikan seluruh 3 skenario diagnosis & penanganan kendala printer.',
    scenarios: [
      {
        id: 'p15-q1',
        prompt:
          'Saat kamu menekan Print berkali-kali, printer tetap diam dan antrean dokumen menumpuk macet di jendela antrean cetak. Tindakan penanganan yang tepat adalah...',
        options: [
          'Buka antrean cetak (Print Queue) lalu pilih Cancel All Documents / restart layanan Print Spooler',
          'Menekan Print 20 kali lagi agar lebih cepat',
          'Memukul bodi atas printer',
          'Menghapus seluruh file tugas di SSD',
        ],
        correctIndex: 0,
        explanation:
          'Membersihkan antrean cetak macet di Print Queue / Print Spooler membuat perintah cetak baru berjalan normal kembali.',
      },
      {
        id: 'p15-q2',
        prompt:
          'Lampu indikator printer berkedip oranye/merah dan kertas tersangkut di tengah proses mencetak (*Paper Jam*). Langkah paling aman untuk mengatasinya adalah...',
        options: [
          'Tarik paksa kertas miring secepat mungkin saat printer masih menyala',
          'Matikan printer lebih dulu, buka penutup sesuai panduan, lalu tarik kertas perlahan searah jalur keluar kertas agar roller tidak sobek/patah',
          'Tuangkan air ke baki kertas',
          'Cabut semua tombol keyboard komputer',
        ],
        correctIndex: 1,
        explanation:
          'Mematikan printer dan menarik searah jalur gulungan mencegah sobekan kecil tersisa di dalam sensor atau merusak gear roller.',
      },
      {
        id: 'p15-q3',
        prompt:
          'Saat hendak mencetak, muncul status `Printer Offline` padahal tombol daya printer sudah menyala. Pengecekan pertama yang paling logis dilakukan adalah...',
        options: [
          'Memastikan kabel USB terpasang rapat / Wi-Fi di jaringan yang sama, lalu cek bahwa opsi "Use Printer Offline" tidak tercentang',
          'Membeli tinta warna kuning baru',
          'Mengganti ukuran kertas menjadi F4',
          'Mengompres dokumen ke file .zip',
        ],
        correctIndex: 0,
        explanation:
          'Status Offline umumnya disebabkan putusnya komunikasi USB/Wi-Fi atau pengaturan sistem Windows yang masih menahan printer dalam mode Offline.',
      },
    ],
  },
  'p16-integrated': {
    kind: 'p16-integrated',
    code: 'L1–P16',
    title: 'Uji Praktik Terpadu Level 1: OS, Berkas & Kesiapan Cetak',
    subtitle:
      'Gabungkan seluruh keterampilan Level 1: penataan berkas ISO, kompresi ZIP, ekspor PDF, hingga siap cetak bebas terpotong.',
    completionInstruction:
      'Selesaikan seluruh 4 tantangan terpadu Level 1 untuk membuka Kuis Level 1.',
    scenarios: [
      {
        id: 'p16-q1',
        prompt:
          'Langkah berurutan yang paling rapi saat menerima 5 file tugas berantakan sebelum disetorkan ke arsip kelas adalah...',
        options: [
          'Buat struktur folder standar → Namai dengan format YYYYMMDD_Kategori_Nama → Ekspor laporan final ke PDF → Kompres paket lampiran ke .ZIP',
          'Kompres dulu sebelum diberi nama → Cetak baru diedit nanti → Hapus folder kerja',
          'Biarkan semua bernama Untitled(1) agar cepat selesai',
          'Ganti semua ekstensi file menjadi .png',
        ],
        correctIndex: 0,
        explanation:
          'Alur kerja berurutan memastikan struktur, nama file, keutuhan tata letak PDF, dan paket kirim ZIP tertata profesional.',
      },
      {
        id: 'p16-q2',
        prompt:
          'Sebelum menekan tombol Print untuk mencetak laporan final ke kertas fisik A4, apa yang wajib dicek pada Print Preview?',
        options: [
          'Pastikan ukuran kertas A4 sesuai, tidak ada kolom/teks terpotong di tepi kanan, dan nomor halaman urut rapi',
          'Pastikan lampu RGB keyboard menyala terang',
          'Pastikan file sedang dikompres menjadi .zip',
          'Pastikan semua jendela dimatikan lewat Task Manager',
        ],
        correctIndex: 0,
        explanation:
          'Memeriksa Print Preview mencegah pemborosan kertas dan tinta akibat margin terpotong atau tabel terpindah acak.',
      },
      {
        id: 'p16-q3',
        prompt:
          'Teman sekelompokmu mengirim dokumen tugas via WhatsApp dalam format `.docx`, dan saat kamu buka di PC lab tabelnya hancur berantakan. Apa yang kamu sarankan kepadanya?',
        options: [
          'Ekspor ulang ke format .pdf agar tata letak terkunci rapi saat dibuka di perangkat mana saja',
          'Kirim ulang memakai folder kosong tanpa isi',
          'Gunakan tombol Alt+Tab 10 kali',
          'Ubah ukuran kertas menjadi Landscape walaupun teks surat resmi',
        ],
        correctIndex: 0,
        explanation:
          'PDF menjaga tampilan dokumen portabel tetap persis sama lintas komputer, HP, dan versi aplikasi pengolah kata.',
      },
      {
        id: 'p16-q4',
        prompt:
          'Target kecepatan & akurasi mengetik 10 jari pada evaluasi akhir Level 1 (penguasaan Top, Home, Bottom, & Number Row) adalah...',
        options: [
          '15–20 WPM dengan akurasi minimal 92%',
          '5 WPM dengan 1 jari saja',
          '100 WPM tanpa perlu memperhatikan kesalahan ketik',
          'Tidak perlu memakai tombol Shift maupun angka',
        ],
        correctIndex: 0,
        explanation:
          'Level 1 melatih perpaduan seluruh baris tombol hingga mencapai 15–20 WPM dengan akurasi ≥ 92%.',
      },
    ],
  },
};
