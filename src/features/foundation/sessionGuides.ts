import { FoundationSessionGuide } from './types';

export function normalizeFoundationSessionCode(rawCode?: string): string {
  const clean = (rawCode ?? '')
    .trim()
    .toUpperCase()
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, '');
  if (!clean) return '';
  if (clean.includes('PROJECTL0') || clean === 'L0-PROJECT') return 'L0-PROJECT';
  if (clean.includes('PROJECTL1') || clean === 'L1-PROJECT') return 'L1-PROJECT';
  if (clean.includes('PROJECTL2') || clean === 'L2-PROJECT') return 'L2-PROJECT';
  if (
    clean.includes('PROJECTL3') ||
    clean === 'L3-PROJECT' ||
    clean.includes('UJIANTAHUN1') ||
    clean.includes('UJIANTAHUNKE-1')
  ) {
    return 'L3-PROJECT';
  }
  const fullMatch = clean.match(/^L([0-3])-?P(\d{1,2})$/);
  if (fullMatch) {
    return `L${fullMatch[1]}-P${fullMatch[2]}`;
  }
  const pMatch = clean.match(/^P(\d{1,2})$/);
  if (pMatch) {
    const num = Number(pMatch[1]);
    if (num >= 1 && num <= 4) return `L0-P${num}`;
    if (num >= 5 && num <= 16) return `L1-P${num}`;
    if (num >= 17 && num <= 32) return `L2-P${num}`;
    if (num >= 33 && num <= 47) return `L3-P${num}`;
  }
  return clean;
}

const GUIDE_LIST: FoundationSessionGuide[] = [
  // =========================================================================
  // LEVEL 0 — P1–P4 & Proyek Akhir L0 (Informatika & Cara Kerja Komputer)
  // =========================================================================
  {
    code: 'L0-P1',
    level: 0,
    goalOneSentence:
      'Mengenal bagian komputer (hardware, software, dan brainware), data vs informasi, serta cara belajar dengan sopan dan teliti.',
    firstAction:
      'Buka 4 pasangan bacaan berurutan, centang "Saya paham bagian ini" tiap bagian, lalu jawab Cek Kilat dan target WPM.',
    exampleTitle: 'Contoh Nyata: Buku Catatan Kasir di Toko Kecil',
    exampleBody:
      'Bayangkan kasir mencatat barang laku (data mentah: roti 3, susu 2). Ketika dijumlahkan menjadi "Roti paling laris hari ini", catatan tadi berubah menjadi informasi berguna untuk belanja stok besok.',
    fundamentalSteps: [
      'Hardware itu benda fisik yang bisa kamu sentuh (monitor, keyboard, mouse, CPU).',
      'Software itu program yang dijalankan di layar (browser, Docs, aplikasi mengetik).',
      'Brainware itu kamu sendiri sebagai pengguna yang memberi perintah dan menentukan hasil.',
      'Data adalah angka atau fakta mentah; informasi adalah hasil pengolahan data yang punya arti.',
    ],
    standardNotes: [
      'Pahami pemisahan 4 peran: Input -> Process -> Output -> Storage serta posisi manusia (brainware) sebagai pengendali dan penjaga etika digital.',
      'Bandingkan manfaat komputer di rumah, sekolah, kasir toko, klinik, dan kantor administrasi.',
    ],
    glossary: [
      { term: 'Hardware', meaning: 'Perangkat keras fisik komputer seperti keyboard, mouse, monitor, dan CPU.' },
      { term: 'Software', meaning: 'Perangkat lunak atau program yang berjalan di dalam komputer.' },
      { term: 'Brainware', meaning: 'Manusia yang mengoperasikan, mengatur, dan bertanggung jawab atas komputer.' },
      { term: 'Data & Informasi', meaning: 'Data adalah fakta mentah (misal angka 80, 90); informasi adalah kesimpulan bermakna (misal rata-rata 85).' },
    ],
    informaticsNote:
      'Informatika bukan sekadar memencet tombol, melainkan memahami alur data menjadi informasi yang bermanfaat.',
    characterNote:
      'Gunakan komputer dengan tangan bersih, hormati karya teman, dan biasakan membaca instruksi sebelum mengklik.',
    environment: 'simulation',
    environmentLabel: 'Simulasi Bacaan Interaktif di Web Lab',
  },
  {
    code: 'L0-P2',
    level: 0,
    goalOneSentence:
      'Memetakan urutan Input → Process → Output → Storage dan membedakan memori kerja (RAM) dengan simpanan awet (SSD).',
    firstAction:
      'Bayangkan kamu mengetik huruf "A" untuk poster kelas: klik perangkat masukan, pemroses, layar tampilan, dan folder simpanan.',
    exampleTitle: 'Contoh Kerja: Nilai Ujian 80, 90, 70, 100 → Rata-Rata 85',
    exampleBody:
      'Kamu mengetik angka 80, 90, 70, 100 (Input). CPU menghitung di meja kerja RAM: jumlah 340 dibagi 4 menjadi 85 (Process). Monitor menampilkan angka 85 (Output). File nilai disimpan di SSD / folder Drive agar besok bisa dibuka ulang (Storage).',
    fundamentalSteps: [
      'Input: alat memasukkan huruf atau klik (contoh: keyboard saat menekan tombol A, mouse, kamera).',
      'Process: otak komputer (CPU) mengolah data di meja kerja sementara bernama RAM.',
      'Output: alat yang memperlihatkan hasil ke kamu (monitor menampilkan huruf A, printer mencetak kertas).',
      'Storage: lemari arsip permanen (SSD / Google Drive) agar pekerjaan tidak hilang saat komputer dimatikan.',
    ],
    standardNotes: [
      'Saat mengedit file lama, komputer membaca dulu file dari Storage (SSD) ke RAM sebelum CPU memproses perubahan (autosave/sync menyimpan balik ke Storage).',
      'Keyboard mengirim sinyal masukan, bukan keluaran; monitor dan speaker menampilkan hasil keluaran.',
    ],
    glossary: [
      { term: 'RAM (Meja Kerja)', meaning: 'Memori cepat yang menampung pekerjaan aktif saat komputer menyala; isinya hilang jika tidak disimpan.' },
      { term: 'Storage / SSD (Lemari Arsip)', meaning: 'Penyimpanan permanen yang tetap aman walaupun komputer dimatikan.' },
    ],
    informaticsNote:
      'Setiap aplikasi digital selalu berputar pada siklus IPO + Storage; memahami bedanya membantu kamu mencegah file hilang.',
    characterNote:
      'Biasakan mengecek ikon tersimpan (Saved) sebelum menutup tab agar kerja tim tidak sia-sia.',
    environment: 'simulation',
    environmentLabel: 'Simulator IPO Interaktif',
  },
  {
    code: 'L0-P3',
    level: 0,
    goalOneSentence:
      'Memecah masalah besar (dekomposisi), mengenali pola berulang, dan menyaring hal inti (abstraksi) dalam kasus nyata.',
    firstAction:
      'Gunakan contoh poster acara sekolah: tentukan bagian apa yang harus muncul di poster dan mana yang cukup disimpan oleh panitia.',
    exampleTitle: 'Contoh Abstraksi Poster vs Catatan Panitia',
    exampleBody:
      'Pada poster pengumuman lomba sekolah, pengunjung butuh: Nama Lomba, Tanggal, Jam, Lokasi. Nomor pribadi panitia atau rincian beli konsumsi cukup di catatan panitia (abstraksi menjaga poster ringkas dan aman).',
    fundamentalSteps: [
      'Dekomposisi: pecah tugas besar ("buat acara/poster") menjadi potongan kecil yang mudah dikerjakan satu per satu.',
      'Pengenalan Pola: cari hal yang mirip dan berulang (contoh: nama file selalu YYYYMMDD_Judul agar gampang dicari).',
      'Abstraksi: tampilkan hanya info yang dibutuhkan pembaca, sisihkan detail internal yang membuat bingung.',
    ],
    standardNotes: [
      'Computational Thinking diterapkan sebelum membuka aplikasi agar struktur dokumen/folder tidak berantakan di tengah jalan.',
    ],
    glossary: [
      { term: 'Dekomposisi', meaning: 'Membagi pekerjaan besar menjadi bagian kecil yang lebih gampang dikerjakan.' },
      { term: 'Abstraksi', meaning: 'Mengambil informasi penting yang diperlukan dan menyembunyikan detail yang tidak perlu.' },
    ],
    informaticsNote:
      'Dekomposisi, pola, dan abstraksi adalah fondasi sebelum menulis rumus, membuat folder, maupun menyusun program.',
    characterNote:
      'Jangan cantumkan data pribadi sensitif di poster publik — pilih informasi secara bijak.',
    environment: 'simulation',
    environmentLabel: 'Lab Computational Thinking',
  },
  {
    code: 'L0-P4',
    level: 0,
    goalOneSentence:
      'Menyusun langkah instruksi yang urut dan bebas salah tafsir (algoritma), serta mengecek syarat logika dan perbaikan kesalahan (debugging).',
    firstAction:
      'Urutkan blok langkah mulai dari menyiapkan folder → mengetik → mengecek hasil → menyimpan, lalu uji aturan logikanya.',
    exampleTitle: 'Contoh Debugging & Syarat Logika',
    exampleBody:
      'Misal aturan simulasi kelayakan: "Jika akurasi ≥ 90% DAN kecepatan ≥ 10 WPM, status Lanjut". Bila akurasi masih 85%, sistem berkata "Perbaiki ketelitian dulu" karena syarat DAN (AND) menuntut keduanya terpenuhi. (Catatan: ini contoh aturan simulasi P4, berbeda dari standar penilaian kelas asli).',
    fundamentalSteps: [
      'Komputer menjalankan instruksi persis sesuai urutan nomor 1, 2, 3 — langkah mengetik tidak boleh sebelum membuka dokumen.',
      'Logika DAN (AND) berarti semua syarat harus benar; logika ATAU (OR) berarti cukup salah satu benar.',
      'Simbol ≥ artinya "sama dengan atau lebih besar dari" (misal 90 ≥ 90 adalah benar).',
      'Debugging artinya mencari langkah pertama yang keliru saat hasil belum sesuai, lalu memperbaikinya tanpa panik.',
    ],
    standardNotes: [
      'Bedakan WPM (kecepatan ketik per menit) dan Akurasi (% ketepatan huruf); identifikasi langkah gagal pertama ketika menyusun algoritma sekuensial.',
    ],
    glossary: [
      { term: 'Algoritma', meaning: 'Urutan langkah kerja yang jelas dari awal hingga akhir untuk mencapai satu tujuan.' },
      { term: 'Debugging', meaning: 'Mencari letak kesalahan langkah atau logika lalu memperbaikinya.' },
    ],
    informaticsNote:
      'Semua rumus `IF`, `AND`, `OR` di Level 3 nanti berasal dari latihan logika dasar di sesi ini.',
    characterNote:
      'Saat menemukan kesalahan (bug), cek ulang dengan sabar dari langkah paling awal — salah adalah bagian alami dari belajar.',
    environment: 'simulation',
    environmentLabel: 'Lab Algoritma & Logika',
  },
  {
    code: 'L0-PROJECT',
    level: 0,
    goalOneSentence:
      'Menyatukan peta IPO, urutan algoritma kerja nyata, dan refleksi belajar mandiri minimal 30 kata.',
    firstAction:
      'Pilih Tema A (Poster Pengumuman Kelas) atau Tema B (Daftar Hadir), selesaikan tab Peta IPO dan Diagram Algoritma, lalu tulis refleksimu sendiri.',
    exampleTitle: 'Jembatan Menuju Level 1',
    exampleBody:
      'Jika gambar Poster Kelas.png hilang dari layar karena tab browser tertutup, file aslinya tidak ikut hilang jika sudah tersimpan di folder Kegiatan (Storage). Di Level 1 nanti, kamu akan belajar mengelola jendela dan file aslinya di Windows!',
    fundamentalSteps: [
      'Selesaikan 4 slot Peta IPO pada Tab 1.',
      'Susun 4 langkah Algoritma pada Tab 2 dan tekan Jalankan Simulasi.',
      'Tulis pengalamanmu minimal 30 kata di Tab 3 dengan menjawab 3 pertanyaan pemandu (jangan menyalin contoh).',
    ],
    standardNotes: [
      'Refleksi mengukur pemahaman pribadi tentang alur IPO, dekomposisi, abstraksi, dan ketertiban penyimpanan sebelum naik ke Level 1.',
    ],
    informaticsNote:
      'Proyek akhir Level 0 membuktikan kamu paham hubungan data, memori sementara, dan arsip folder.',
    characterNote:
      'Menulis refleksi jujur dengan bahasamu sendiri melatih tanggung jawab dan kesadaran belajar.',
    environment: 'simulation',
    environmentLabel: 'Simulasi Proyek Level 0',
  },

  // =========================================================================
  // LEVEL 1 — P5–P14 & Proyek Akhir L1
  // =========================================================================
  {
    code: 'L1-P5',
    level: 1,
    goalOneSentence:
      'Mengatur dua jendela Windows berdampingan (50:50), berpindah jendela dengan Alt+Tab, dan mengembalikan jendela yang diminimize.',
    firstAction:
      'Klik tombol "Buka Jendela Latihan ke-2", lihat bilah judul di bagian atas jendela, lalu coba klik atau tekan Win + Panah Kiri / Kanan.',
    exampleTitle: 'Beda Tab Browser vs Jendela Terpisah',
    exampleBody:
      'Tab berada di dalam 1 jendela browser yang sama (seperti beberapa kertas dalam satu map). Jendela adalah kotak aplikasi utuh (punya tombol Minus/Maximize/Silang di kanan atas) yang bisa digeser berdampingan kiri-kanan layar.',
    fundamentalSteps: [
      'Buka jendela kedua dari tombol biru/kuning di dalam modal.',
      'Klik salah satu jendela — jendela yang baru diklik itulah yang menerima ketikan keyboard (jendela aktif).',
      'Coba tekan tombol Tahan Windows + Panah Kiri untuk merapatkan jendela ke kiri, lalu Windows + Panah Kanan di jendela sebelah.',
      'Klik tanda minus (-) untuk menyembunyikan jendela ke Taskbar bawah, lalu klik ikonnya lagi untuk memulihkan. Jika sinyal belum menyala otomatis, gunakan menu pemeriksaan mentor dengan catatan.',
    ],
    standardNotes: [
      'Sensor web memanfaatkan resize/blur/visibility browser sehingga aktivitas aplikasi lain kadang terhitung atau terlewat; verifikasi akhir tetap pada kemampuan siswa berpindah jendela tanpa bantuan.',
    ],
    bridgeFromPrevious:
      'Di Level 0 kamu mengenal CPU mengelola aplikasi aktif di RAM. Di Windows, setiap jendela yang terbuka bisa diatur fokusnya lewat Taskbar atau Alt+Tab.',
    informaticsNote:
      'Sistem operasi mengatur fokus jendela mana yang berhak menerima input keyboard dan jatah layar saat multitasking.',
    characterNote:
      'Buka hanya jendela belajar latihan tanpa akun pribadi saat praktik bersama di komputer lab.',
    environment: 'hybrid',
    environmentLabel: 'Praktik Windows Nyata + Sensor Portal',
  },
  {
    code: 'L1-P6',
    level: 1,
    goalOneSentence:
      'Menguasai 6 pintasan keyboard inti (Shift+Panah, Ctrl+C/V, Ctrl+Z/Y, Ctrl+Shift+N, Win+E, Win+D) untuk bekerja cepat tanpa selalu memakai mouse.',
    firstAction:
      'Klik kotak latihan Seleksi Teks, tahan tombol Shift lalu tekan Panah Kanan sekali dan lepaskan untuk melihat huruf terblok biru.',
    exampleTitle: 'Pola Tahan → Tekan → Lepas',
    exampleBody:
      'Untuk memblok kata: tahan tombol Shift dengan jari kelingking, tekan Panah Kanan 3 kali, lalu lepaskan Shift. Jika ingin menyalin teks terblok: tahan Ctrl, tekan C sekali, lepaskan. Klik kotak tujuan, tahan Ctrl lalu tekan V.',
    fundamentalSteps: [
      'Selalu pastikan kotak teks sudah diklik (kursor berkedip) sebelum mengetik shortcut.',
      'Jika salah mengetik atau terhapus tidak sengaja, tekan Ctrl+Z (Undo) untuk mundur satu langkah.',
      'Ctrl+Shift+N membuat folder baru dengan cepat di Windows Explorer; Win+E membuka File Explorer.',
    ],
    standardNotes: [
      'Clipboard menyimpan salinan sementara di memori kerja (RAM) sistem operasi sampai ditimpa Ctrl+C baru atau komputer dimatikan.',
    ],
    bridgeFromPrevious:
      'Dari aturan urutan langkah di P4, shortcut keyboard bekerja sebagai kombinasi berurutan: modifier ditahan, huruf kunci ditekan, lalu keduanya dilepas.',
    informaticsNote:
      'Shortcut memetakan kombinasi dua tombol langsung ke perintah sistem tanpa harus mencari menu dengan mouse.',
    characterNote:
      'Jangan sembarangan menekan Alt+F4 atau Ctrl+W sebelum memastikan pekerjaan tersimpan.',
    environment: 'simulation',
    environmentLabel: 'Simulasi Keyboard Interaktif',
  },
  {
    code: 'L1-P7',
    level: 1,
    goalOneSentence:
      'Mengelompokkan berbagai jenis berkas ke folder yang tepat dan rapi (Administrasi, Media, Arsip Final).',
    firstAction:
      'Lihat satu contoh berkas (misal "Poster_Kelas_Lomba.png") lalu pilih folder tujuan yang paling sesuai.',
    exampleTitle: 'Contoh Pengelompokan 1 Folder Kegiatan',
    exampleBody:
      'Di dalam folder induk `2026_Kegiatan_Kelas`, pisahkan `01_Administrasi` (daftar hadir), `02_Bahan_Media` (foto & poster), dan `03_Arsip_Final` (PDF siap kumpul).',
    fundamentalSteps: [
      'Kelompokkan dokumen teks/surat ke folder Administrasi, gambar/video ke Media, dan berkas final yang sudah dikunci ke Arsip Final.',
      'Simpan semua berkas proyek pada satu folder induk agar mudah dicari dan dicadangkan (backup).',
    ],
    standardNotes: [
      'Hierarki direktori bertingkat mengurangi duplikasi file dan mempercepat pencarian berkas oleh sistem file OS.',
    ],
    informaticsNote:
      'Struktur folder membentuk pohon hierarki (tree) yang memudahkan komputer maupun manusia menelusuri data.',
    characterNote:
      'Jangan menyimpan file penting sembarangan di Desktop atau Downloads lab bersama.',
    environment: 'simulation',
    environmentLabel: 'Simulasi Pengelompokan Folder',
  },
  {
    code: 'L1-P8',
    level: 1,
    goalOneSentence:
      'Menamai file dengan format tanggal standar ISO (YYYYMMDD) agar komputer mengurutkan dokumen paling baru/lama secara otomatis.',
    firstAction:
      'Bandingkan nama acak seperti "revisi_beneran_final(2).pdf" dengan "20261210_Administrasi_Laporan_v01.pdf".',
    exampleTitle: 'Contoh Poster Lama vs Poster Baru',
    exampleBody:
      'Poster lama: `20261201_Media_PosterAcara_v01.png` · Poster revisi terbaru: `20261210_Media_PosterAcara_v02.png`. Ketika diurutkan abjad, v02 langsung ada sesudah v01 sesuai tanggal!',
    fundamentalSteps: [
      'Mulai nama file dengan Tahun-Bulan-Tanggal (`20261210`), bukan Tanggal-Bulan (`10-12`).',
      'Hindari spasi berlebih atau kata "FINAL_beneran"; gunakan garis bawah `_` dan nomor versi `v01`, `v02`.',
    ],
    standardNotes: [
      'Metadata berkas (Date Modified, Size, Type) membantu memverifikasi versi asli selain dari nama berkas.',
    ],
    informaticsNote:
      'Komputer mengurutkan teks karakter demi karakter dari kiri; awalan YYYYMMDD membuat urutan abjad sama persis dengan urutan waktu.',
    characterNote:
      'Penamaan file rapi mencegah orang lain salah mencetak draf lama saat bekerja bersama tim.',
    environment: 'simulation',
    environmentLabel: 'Lab Penamaan File & Metadata',
  },
  {
    code: 'L1-P9',
    level: 1,
    goalOneSentence:
      'Mengenali jenis file dari ekstensinya (.pdf, .png, .xlsx, .zip) dan memahami bahaya asal mengganti ekstensi secara manual.',
    firstAction:
      'Cocokkan setiap ekstensi (misal `.docx`, `.png`, `.xlsx`, `.zip`) dengan program pembukanya.',
    exampleTitle: 'Mengapa Rename Ekstensi Tidak Mengubah Format?',
    exampleBody:
      'Mengganti nama `Laporan.docx` menjadi `Laporan.pdf` lewat Rename hanya menempelkan stiker berbeda pada kotak yang isinya tetap dokumen Word. Isinya sering gagal dibuka dan perlu Export / Save As PDF yang benar.',
    fundamentalSteps: [
      'Tiga huruf di belakang titik (misal `.png` atau `.pdf`) memberi tahu OS aplikasi apa yang harus dibuka.',
      'Jangan ubah ekstensi secara manual saat rename — gunakan fitur Export atau Save As jika ingin mengubah format file.',
    ],
    standardNotes: [
      'Asosiasi ekstensi memetakan header/tipe MIME file ke executable aplikasi yang kompatibel.',
    ],
    informaticsNote:
      'Ekstensi bertindak seperti label alamat aplikasi pada sistem file; mengubah label tanpa mengubah isi merusak keterbacaan berkas.',
    characterNote:
      'Berhati-hati terhadap file lampiran asing berekstensi ganda atau `.exe` yang menyamar.',
    environment: 'simulation',
    environmentLabel: 'Lab Ekstensi File',
  },
  {
    code: 'L1-P10',
    level: 1,
    goalOneSentence:
      'Menggabungkan banyak file dalam satu berkas arsip `.zip` dan memeriksa kembali isinya sebelum dikirim.',
    firstAction:
      'Pilih semua berkas proyek (termasuk gambar dan dokumen), bungkus ke dalam file `.zip`, lalu buka isi arsipnya untuk memastikan tidak ada yang tertinggal.',
    exampleTitle: 'Contoh Paket ZIP Tugas Sekolah',
    exampleBody:
      'Alih-alih mengirim 8 file satu per satu, gabungkan menjadi `20261210_PaketArsip_Kelas.zip` lalu klik dua kali arsipnya untuk mengecek daftar file di dalamnya.',
    fundamentalSteps: [
      'ZIP menyatukan folder beserta seluruh file di dalamnya menjadi satu file ringan tanpa menghapus struktur foldernya.',
      'Selalu buka dan cek isi `.zip` sebelum diserahkan agar tidak ada folder kosong atau berkas tertinggal.',
    ],
    standardNotes: [
      'Kompresi lossless pada `.zip` meringkas ruang penyimpanan tanpa menghilangkan satu huruf pun isi dokumen.',
    ],
    informaticsNote:
      'Kompresi file mengemas pola bit berulang sehingga transfer dokumen lewat jaringan lebih cepat dan utuh.',
    characterNote:
      'Periksa ulang isi paket file sebelum mengunggahnya agar mentor atau teman tidak menerima arsip kosong.',
    environment: 'simulation',
    environmentLabel: 'Simulasi Kompresi ZIP',
  },
  {
    code: 'L1-P11',
    level: 1,
    goalOneSentence:
      'Mengatur ukuran kertas (A4 vs Letter), orientasi (Portrait/Landscape), dan margin agar cetakan tidak terpotong di tepi.',
    firstAction:
      'Bandingkan tampilan dokumen terpotong dengan yang sudah disamakan ke ukuran A4 dan margin aman.',
    exampleTitle: 'A4 Indonesia vs Letter AS',
    exampleBody:
      'Printer sekolah di Indonesia memakai kertas A4 (lebih ramping dan tinggi). Jika pengaturan dokumen masih Letter (lebih lebar), tepi kanan tabel bisa terpotong saat dicetak.',
    fundamentalSteps: [
      'Samakan Paper Size dokumen dengan kertas fisik di printer (A4 di Indonesia).',
      'Gunakan Portrait untuk surat tegak dan Landscape untuk tabel/sertifikat lebar.',
    ],
    standardNotes: [
      'Margin menjaga batas aman tulisan agar kepala/tepi tabel tidak kena area batas jepitan kertas printer.',
    ],
    informaticsNote:
      'Komputer menghitung koordinat garis piksel ke milimeter kertas fisik saat merender tata letak halaman.',
    characterNote:
      'Cek tampilan pratinjau dulu sebelum mencetak agar tidak memboroskan kertas dan tinta.',
    environment: 'simulation',
    environmentLabel: 'Simulasi Page Setup',
  },
  {
    code: 'L1-P12',
    level: 1,
    goalOneSentence:
      'Memasang nomor halaman (Page Number), header, dan footer secara otomatis supaya halaman laporan multi-lembar tidak tertukar.',
    firstAction:
      'Lihat pratinjau laporan 2 halaman: aktifkan nomor halaman otomatis di Footer agar muncul Halaman 1 dan Halaman 2 berurutan.',
    exampleTitle: 'Dari Poster 1 Halaman ke Laporan 2 Halaman',
    exampleBody:
      'Poster cukup 1 lembar tanpa nomor halaman. Laporan kegiatan 2+ lembar butuh nomor halaman otomatis di bawah kanan agar jika kertas jatuh, urutannya langsung ketahuan.',
    fundamentalSteps: [
      'Gunakan fitur sisipkan Page Number otomatis — jangan mengetik angka "1" secara manual di baris biasa.',
      'Header cocok untuk judul singkat dokumen di atas, sedangkan Footer cocok untuk nomor halaman di bawah.',
    ],
    standardNotes: [
      'Field page-number otomatis menghitung ulang angka setiap kali paragraf ditambah atau dikurangi.',
    ],
    informaticsNote:
      'Komputer menyimpan nomor halaman sebagai variabel dinamis, bukan teks mati.',
    characterNote:
      'Rapikan identitas dokumen resmi di Header/Footer supaya pembaca mudah melacak sumber laporan.',
    environment: 'simulation',
    environmentLabel: 'Lab Header, Footer & Page Number',
  },
  {
    code: 'L1-P13',
    level: 1,
    goalOneSentence:
      'Mengekspor dokumen menjadi PDF dan memeriksanya sebelum dikirim atau dicetak di komputer lain.',
    firstAction:
      'Buka pratinjau ekspor PDF, cek tidak ada tabel terbelah atau font bergeser, lalu konfirmasi.',
    exampleTitle: 'Mengapa Kirim Surat Matang dalam Format PDF?',
    exampleBody:
      'Jika mengirim file .docx mentah ke PC yang jenis hurufnya berbeda, baris terakhir surat bisa melompat ke halaman baru. File PDF mengunci posisi huruf dan gambar persis seperti pratinjau.',
    fundamentalSteps: [
      'Gunakan fitur Export / Download as PDF setelah naskah selesai diedit.',
      'Selalu buka file `.pdf` hasil ekspor selama 5 detik untuk memastikan semua halaman rapi.',
    ],
    standardNotes: [
      'PDF membungkus tata letak halaman beserta font yang disematkan untuk portabilitas lintas OS dan printer.',
    ],
    informaticsNote:
      'Format PDF memisahkan tahap penyuntingan (editable `.docx`) dari tahap publikasi siap cetak yang terkunci.',
    characterNote:
      'Kirim dokumen yang sudah diuji baca agar penerima tidak kesulitan membuka.',
    environment: 'simulation',
    environmentLabel: 'Simulasi Ekspor PDF',
  },
  {
    code: 'L1-P14',
    level: 1,
    goalOneSentence:
      'Membaca Print Dialog dengan teliti (pilih printer, rentang halaman, A4, Scale Fit to Page) sebelum menekan tombol Print.',
    firstAction:
      'Periksa 4 bagian Print Dialog di simulasi: Printer tujuan, Pages (All atau 1–2), Orientation, dan Scale Fit.',
    exampleTitle: 'Menghindari Salah Cetak 20 Lembar',
    exampleBody:
      'Jika dokumen punya 15 halaman dan kamu hanya butuh halaman 2, ubah Pages dari "All" menjadi "Custom: 2" sebelum klik Print.',
    fundamentalSteps: [
      'Cek Print Preview di sebelah kanan dialog cetak: pastikan semua tulisan terbaca utuh di kertas.',
      'Pilih Scale: Fit to page / Printable area bila sedikit kolom keluar garis kanan.',
    ],
    standardNotes: [
      'Pengaturan printer fisik dan driver spooler memeriksa orientasi halaman serta rentang halaman sebelum mengirim bitmap cetak.',
    ],
    informaticsNote:
      'Print Dialog menyaring instruksi cetak mana yang dikirim ke antrean printer (Print Spooler).',
    characterNote:
      'Hemat kertas dan tinta dengan selalu memeriksa jumlah halaman yang akan dicetak.',
    environment: 'simulation',
    environmentLabel: 'Simulator Print Dialog',
  },
  {
    code: 'L1-PROJECT',
    level: 1,
    goalOneSentence:
      'Memastikan paket arsip folder + ZIP serta ekspor PDF A4 siap cetak sudah lengkap, ditambah refleksi belajar minimal 30 kata.',
    firstAction:
      'Selesaikan pertanyaan Arsitektur Arsip (Tab 1) dan Paket PDF/Cetak (Tab 2), lalu jawab 3 pertanyaan refleksi di Tab 3.',
    exampleTitle: 'Cek Akhir Sebelum Dikirim',
    exampleBody:
      'Tanyakan ke dirimu: "Apakah berkas yang tepat sudah masuk ke arsip `.zip` dan apakah pratinjau PDF-nya siap dicetak tanpa terpotong?"',
    fundamentalSteps: [
      'Selesaikan Tab 1 (Arsitektur Folder, ISO, & ZIP) dan Tab 2 (Ekspor PDF & Print Setup).',
      'Tulis pengalamanmu minimal 30 kata di Tab 3 dengan menjawab 3 pertanyaan pemandu.',
    ],
    standardNotes: [
      'Integrasi manajemen file OS dan kesiapan publikasi dokumen cetak lintas perangkat.',
    ],
    informaticsNote:
      'Arsip yang terstruktur baik menjaga jejak versi sebelum beralih ke penyimpanan awan di Level 2.',
    characterNote:
      'Selalu pastikan berkas bersih, bernama jelas, dan bebas file sampah sebelum diserahkan.',
    environment: 'simulation',
    environmentLabel: 'Simulasi Proyek Level 1',
  },

  // =========================================================================
  // LEVEL 2 — P17–P32 (except P19 merged into P18) & Proyek Akhir L2
  // =========================================================================
  {
    code: 'L2-P17',
    level: 2,
    goalOneSentence:
      'Menyusun frasa sandi latihan yang kuat (tanpa sandi asli), memahami 2FA dengan kode latihan, dan menolak tautan phishing.',
    firstAction:
      'Baca kotak peringatan merah ("Latihan saja"), coba ketik contoh kata sandi fiktif 12+ karakter, lalu uji tombol kirim OTP simulasi.',
    exampleTitle: 'Contoh Frasa Sandi Kuat Fiktif vs Sandi Lemah',
    exampleBody:
      'Lemah: `123456` atau tanggal lahir. Kuat (contoh latihan): `Kopi#Pagi2026!Kelas` — panjang, memakai huruf besar-kecil, angka, simbol, namun tetap mudah diingat sebagai kalimat.',
    fundamentalSteps: [
      'JANGAN pernah mengetik kata sandi asli, PIN ATM, atau kode OTP SMS asli dari ponselmu di kotak latihan!',
      'Aktifkan Verifikasi 2 Langkah (2FA) sebagai gembok kedua jika sandi sampai bocor.',
      'Waspadai pesan terburu-buru ("Akun akan dihapus 2 jam lagi, klik link ini!") — itu ciri phishing.',
    ],
    standardNotes: [
      'Autentikasi berlapis menggabungkan apa yang kamu tahu (passphrase) dan apa yang kamu miliki (perangkat/authenticator 2FA).',
    ],
    bridgeFromPrevious:
      'Di Level 1 kamu mengelola berkas lokal di komputer. Kini di Level 2, akun Google menjadi kunci utama untuk mengakses berkas di komputer awan (cloud).',
    informaticsNote:
      'Keamanan akun mencegah pihak luar membaca atau mengubah data sekolah dan tugasmu di cloud.',
    characterNote:
      'Jangan pernah membagikan kata sandi maupun kode OTP kepada siapa pun, bahkan yang mengaku panitia.',
    environment: 'simulation',
    environmentLabel: 'Simulasi Keamanan & 2FA (Data Fiktif)',
  },
  {
    code: 'L2-P18',
    level: 2,
    goalOneSentence:
      'Mengirim email sopan beserta lampiran berkas ke penerima yang tepat setelah memeriksa Subjek, Isi, dan Lampiran (termasuk materi etika P19).',
    firstAction:
      'Pilih Kotak Latihan Terkelola Mentor atau penerima batch, tulis Subjek jelas, pilih file lampiran latihan, lalu cek kotak "Pemeriksaan Pra-Kirim".',
    exampleTitle: 'Contoh Email Formal Rapi',
    exampleBody:
      'To: mentor.latihan@idslab.sch.id | Subject: [Tugas L2-P18] Kirim Laporan PDF - Nama | Isi: "Halo Bapak/Ibu Mentor, bersama email ini saya lampirkan file PDF laporan tugas Level 2. Terima kasih." | Attachment: 20261211_Tugas_Level2.pdf.',
    fundamentalSteps: [
      'Pilih alamat penerima latihan yang tepat dan periksa ejaannya.',
      'Tulis Subjek singkat yang langsung menjelaskan isi email.',
      'Pastikan file lampiran sudah muncul hijau sebelum menekan Buka Gmail Compose (atau pakai mode Draf Terbimbing jika akun dibatasi).',
    ],
    standardNotes: [
      'Etika komunikasi elektronik (materi P18–P19): tag konteks di Subject, salam pembuka, pengantar lampiran, signature penutup, serta verifikasi attachment sebelum Send.',
    ],
    informaticsNote:
      'Email membawa metadata alamat tujuan, judul, badan pesan, dan berkas biner lampiran melalui protokol pesan internet.',
    characterNote:
      'Cek penerima sebelum mengirim agar tidak salah kirim ke orang asing atau membocorkan dokumen teman.',
    environment: 'hybrid',
    environmentLabel: 'Simulasi Draf & Praktik Gmail Terkelola',
  },
  {
    code: 'L2-P20',
    level: 2,
    goalOneSentence:
      'Memahami Google Drive sebagai penyimpanan awan (cloud) di server Google serta menata folder rapi di akunmu sendiri.',
    firstAction:
      'Selesaikan simulasi membuat folder & mengecek Trash di Drive Simulator, lalu buka Google Drive milikmu untuk praktik membuat 1 folder tugas.',
    exampleTitle: 'Perbedaan File di Laptop vs Google Drive (Cloud)',
    exampleBody:
      'File di Desktop komputer sekolah hanya ada di komputer itu. File di Google Drive tersimpan aman di server cloud sehingga bisa kamu buka dari PC mana saja asal login akunmu (jangan lupa Sign Out sesudahnya!).',
    fundamentalSteps: [
      'Selesaikan langkah simulasi di atas terlebih dahulu sebagai latihan bebas salah.',
      'Setelah paham, buka Google Drive di akunmu dan buat folder `IDS_Lab_Latihan`.',
      'Saat menyalin link tugas ke LMS, pastikan hanya link folder latihan yang dibagikan (jangan screenshot kotak masuk pribadimu).',
    ],
    standardNotes: [
      'Menghubungkan konsep folder lokal Level 1 ke penyimpanan awan (cloud storage) bersinkronisasi.',
    ],
    bridgeFromPrevious:
      'Struktur folder dari Level 1 (P7–P8) kini kamu terapkan di Google Drive agar file aman dibuka lintas perangkat.',
    informaticsNote:
      'Cloud computing menyimpan dan menyinkronkan berkas di server daring sehingga kolaborasi jarak jauh dapat berlangsung.',
    characterNote:
      'Biasakan Sign Out setelah selesai memakai komputer lab bersama agar akun cloud-mu tidak terbawa siswa sesi berikutnya.',
    environment: 'hybrid',
    environmentLabel: 'Simulasi Latihan → Akun Google Kamu',
    targetAppLabel: 'Buka Google Drive',
    targetAppUrl: 'https://drive.google.com/',
  },
  {
    code: 'L2-P21',
    level: 2,
    goalOneSentence:
      'Mengatur hak akses berbagi Google Drive secara aman antara Viewer, Commenter, Editor, dan Restricted.',
    firstAction:
      'Cocokkan setiap kasus berbagi di simulasi (misal berbagi modul ujian atau teman peninjau) dengan peran akses paling aman.',
    exampleTitle: 'Prinsip Least Privilege (Izin Secukupnya)',
    exampleBody:
      'Jika teman hanya perlu membaca panduan tanpa boleh menghapus isinya, beri izin Viewer. Jika hanya Mentor yang boleh memberi koreksi komentar, pilih Commenter dan biarkan General Access tetap Restricted.',
    fundamentalSteps: [
      'Viewer hanya boleh membaca/melihat tanpa bisa mengubah teks.',
      'Commenter boleh memberi catatan saran di samping teks tanpa merusak tulisan asli.',
      'Editor punya izin penuh mengubah isi — berikan hanya kepada teman kerja kelompok inti yang kamu percaya.',
      'Biarkan General Access pada posisi Restricted jika dokumen bersifat khusus kelas/mentor.',
    ],
    standardNotes: [
      'Menerapkan prinsip Least Privilege untuk menghindari perubahan tanpa sengaja atau kebocoran tautan publik.',
    ],
    bridgeFromPrevious:
      'Setelah tahu cara membuat folder cloud di P20 dan mengundang penerima di P18, kini kamu mengendalikan siapa saja yang boleh membaca atau mengedit folder tersebut.',
    informaticsNote:
      'Hak akses (Access Control) menentukan izin baca, komentar, atau tulis pada setiap berkas di sistem awan.',
    characterNote:
      'Lindungi karya dirimu dan teman dengan tidak membuka link Editor bebas ke publik.',
    environment: 'simulation',
    environmentLabel: 'Simulasi Hak Akses Drive',
  },
  ...([
    ['L2-P22', 'Menulis saran dan membalas komentar teman di Google Docs memakai Mode Suggesting tanpa menimpa teks asli.', 'https://docs.google.com/', 'Buka Google Docs'],
    ['L2-P23', 'Membuka Google Docs lewat ikon 9 titik Google Apps, mengganti nama file, dan menyimpannya ke folder Drive.', 'https://docs.google.com/', 'Buka Google Docs'],
    ['L2-P24', 'Memulai Google Sheets, mengenali baris-kolom sel, membekukan baris judul (Freeze), dan menyimpan ke folder.', 'https://sheets.google.com/', 'Buka Google Sheets'],
    ['L2-P25', 'Membuat rumus otomatis sederhana `=B2*C2` dan `=SUM(...)` di Google Sheets lalu membagikan Viewer ke Mentor.', 'https://sheets.google.com/', 'Buka Google Sheets'],
    ['L2-P26', 'Menyusun 2–3 slide presentasi ringkas di Google Slides dengan tema bersih dan teks singkat per poin.', 'https://slides.google.com/', 'Buka Google Slides'],
    ['L2-P27', 'Membuat formulir online di Google Forms dengan tipe pertanyaan yang tepat dan mengaktifkan Required (Wajib Isi).', 'https://forms.google.com/', 'Buka Google Forms'],
    ['L2-P28', 'Melihat grafik ringkasan jawaban di Google Forms serta menautkan hasilnya langsung ke file Google Sheets.', 'https://forms.google.com/', 'Buka Google Forms'],
    ['L2-P29', 'Membuat jadwal kegiatan, pengingat (reminder), dan mengundang peserta latihan lewat Google Calendar.', 'https://calendar.google.com/', 'Buka Google Calendar'],
    ['L2-P30', 'Masuk ruang rapat Google Meet, mengatur mikrofon/kamera (etika mute), serta membagikan 1 Tab Presentasi saja.', 'https://meet.google.com/', 'Buka Google Meet'],
    ['L2-P31', 'Menggabungkan praktik: merapikan folder Drive latihan dan mengirim tautan berakses aman ke alamat latihan Mentor.', 'https://drive.google.com/', 'Buka Google Drive'],
    ['L2-P32', 'Memeriksa 4 kebiasaan aman Google Workspace harian: ikon 9 titik, nama file & folder, izin Viewer/anti-OTP, dan Sign Out PC.', 'https://drive.google.com/', 'Buka Google Workspace'],
  ] as const).map(([code, goal, appUrl, appLabel]): FoundationSessionGuide => ({
    code,
    level: 2,
    goalOneSentence: goal,
    firstAction:
      'Selesaikan Tugas 1 (Simulasi Latihan di layar ini) sampai indikator hijau, lalu coba praktik nyata di tab akun Google kamu (Tugas 2).',
    exampleTitle:
      code === 'L2-P24' || code === 'L2-P25'
        ? 'Contoh Jembatan Baris-Kolom & Rumus =SUM'
        : code === 'L2-P22'
          ? 'Contoh Komentar Aman & Mode Suggesting'
          : 'Contoh Praktik Aman & Bersih',
    exampleBody:
      code === 'L2-P25'
        ? 'Misal harga barang 5.000 di sel B2 dan jumlah 3 di sel C2 → tulis =B2*C2 sehingga menjadi 15.000. Di paling bawah kolom total, =SUM(D2:D4) menjumlahkan seluruh item otomatis!'
        : code === 'L2-P24'
          ? 'Sel adalah pertemuan kolom huruf (B) dan baris angka (3) → dibaca sel B3. Membekukan baris 1 (Freeze Row 1) menjaga judul tabel tetap terlihat saat kamu menggulir ke bawah.'
          : 'Pisahkan jelas tahap 1 (Simulasi latihan bebas salah di modul web) dari tahap 2 (Praktik nyata pada folder latihan di akun Google milikmu sendiri).',
    fundamentalSteps: [
      'Tahap 1 adalah Simulasi latihan — coba semua kliknya untuk memahami alur kerja.',
      'Tahap 2 adalah Praktik nyata di akun Google kamu — buat file di folder latihan, beri nama rapi, lalu salin tautannya atau tempel screenshot yang sudah dipotong bagian pribadinya.',
    ],
    standardNotes: [
      'Pastikan file memiliki nama yang jelas (bukan "Untitled document"), berada pada folder proyek yang rapi, dan memiliki izin berbagi yang sesuai kebutuhan.',
    ],
    bridgeFromPrevious:
      code === 'L2-P24' || code === 'L2-P25'
        ? 'Mengingat kembali rumus perhitungan Data → Proses di Level 0 P2, Google Sheets mengolah angka sel secara otomatis setiap kali isi sel diubah.'
        : undefined,
    informaticsNote:
      'Setiap aplikasi Google Workspace saling terhubung di satu penyimpanan Google Drive (cloud) melalui akun tunggal.',
    characterNote:
      'Potong bagian inbox atau tab pribadi jika mengunggah gambar capture, dan selalu Sign Out bila memakai komputer bersama.',
    environment: 'hybrid',
    environmentLabel: 'Simulasi Latihan → Akun Google Kamu',
    targetAppLabel: appLabel,
    targetAppUrl: appUrl,
  })),
  {
    code: 'L2-PROJECT',
    level: 2,
    goalOneSentence:
      'Menggabungkan keamanan akun (2FA & hak akses Drive), alur terpadu Workspace, dan refleksi pengalaman belajar minimal 30 kata.',
    firstAction:
      'Selesaikan pengecekan Keamanan (Tab 1) dan Alur Workspace (Tab 2), lalu tuliskan refleksimu menjawab 3 pertanyaan pemandu.',
    exampleTitle: 'Alur Event Sekolah Terpadu',
    exampleBody:
      'Proposal (Docs) → Form Daftar (Forms) → Rekap & Anggaran (Sheets) → Undangan & Video (Calendar & Meet), semua dalam 1 folder Drive berizin aman.',
    fundamentalSteps: [
      'Kerjakan Tab 1 (Keamanan 2FA & Restricted Access) dan Tab 2 (Integrasi Workspace).',
      'Jawab 3 pertanyaan pemandu di Tab 3 dengan bahasamu sendiri minimal 30 kata.',
    ],
    standardNotes: [
      'Evaluasi akhir Level 2 menghubungkan kebersihan pengelolaan cloud, izin berbagi paling aman, dan alur lintas aplikasi.',
    ],
    informaticsNote:
      'Data peserta mengalir dari Formulir ke Spreadsheet otomatis tanpa perlu ketik ulang satu per satu.',
    characterNote:
      'Jaga privasi daftar hadir/kontak peserta saat mempresentasikan layar di rapat virtual.',
    environment: 'simulation',
    environmentLabel: 'Simulasi Proyek Level 2',
  },

  // =========================================================================
  // LEVEL 3 — P33–P46 & Proyek/Ujian Akhir Tahun Ke-1
  // =========================================================================
  {
    code: 'L3-P33',
    level: 3,
    goalOneSentence:
      'Membuat surat resmi lengkap di Google Docs berisi Kop gambar, Nomor/Perihal, pembuka rapi, dan tanda tangan E-Sign.',
    firstAction:
      'Ikuti 4 langkah urutan: 1. Lihat hasil → 2. Buka Google Docs → 3. Periksa di filemu → 4. Kirim capture/tautan.',
    exampleTitle: 'Struktur Surat Resmi Standar',
    exampleBody:
      'Bagian atas: Gambar Kop Instansi (rata tengah + garis ganda). Bagian tengah: Nomor, Lampiran, Perihal, Yth. Penerima (pakai data fiktif sekolah contoh). Bawah kanan: Jabatan panitia, gambar E-Sign, dan nama terang.',
    fundamentalSteps: [
      'Klik "Buka Contoh Format L3-P33" terlebih dahulu untuk melihat contoh visual surat jadi serta mengunduh Kop & membuat tanda tangan digital (E-Sign).',
      'Kerjakan surat di Google Docs milikmu dengan identitas fiktif latihan (jangan data rahasia pribadi).',
      'Bandingkan suratmu dengan contoh visual di modal, potong bagian tab pribadimu jika memotret layar, lalu tempel capture pada kartu.',
    ],
    standardNotes: [
      'Pastikan konsistensi ukuran font (Arial/Times 11–12 pt), jarak spasi 1.15, serta posisi blok tanda tangan sejajar di sebelah kanan.',
    ],
    informaticsNote:
      'Pemisahan bagian dokumen ke blok Kop, Metadata Surat, Isi, dan Otorisasi memudahkan surat dicetak rapi di kertas A4.',
    characterNote:
      'Gunakan identitas panitia fiktif untuk latihan — jangan mengatasnamakan instansi resmi di dunia nyata tanpa izin.',
    environment: 'hybrid',
    environmentLabel: 'Lihat Contoh → Kerja di Google Docs Kamu → Periksa → Kirim',
    targetAppLabel: 'Buka Google Docs',
    targetAppUrl: 'https://docs.google.com/',
  },
  ...([
    ['L3-P34', 'Menyusun laporan formal ber-Heading 1/2 sehingga Daftar Isi (Table of Contents) terisi otomatis beserta pemisah bab (Page/Section Break).', 'Lihat contoh struktur Heading 1 & 2 dulu, coba kerjakan di Google Docs kamu, cek kesesuaian halaman, lalu kirim capture.', 'Jika judul bab diubah jadi teks Normal (bukan Heading 1), Daftar Isi Otomatis tidak akan bisa membacanya! Selalu tandai judul dengan Heading 1/2.', 'https://docs.google.com/', 'Buka Google Docs'],
    ['L3-P35', 'Membuat formulir cetak atau lembar pendaftaran ber-tabel rapi dengan kotak centang jelas di Google Docs siap cetak A4.', 'Lihat pratinjau ukuran tabel & spasi formulir, buat di Google Docs kamu, cek batas garis A4, lalu kirim capture.', 'Gunakan tabel ber-border rapi untuk meratakan kolom Nama, Tanggal Lahir, dan Paraf tanpa memakai puluhan ketukan Spasi.', 'https://docs.google.com/', 'Buka Google Docs'],
    ['L3-P36', 'Menyusun tabel angka rapi (Rupiah, Borders, Merge judul) serta memakai rumus =SUM dan =AVERAGE.', 'Coba Mini-Simulasi angka 10, 20, 30 dulu (=SUM menjadi 60, =AVERAGE menjadi 20), lalu terapkan di Google Sheets milikmu.', 'Misal data iuran/nilai 10, 20, 30: =SUM(A2:A4) menghasilkan 60, dan =AVERAGE(A2:A4) menghasilkan 20.', 'https://sheets.google.com/', 'Buka Google Sheets'],
    ['L3-P37', 'Mengurutkan data (Sort), menyaring baris tertentu (Filter), serta mencari jumlah isi (=COUNT/=COUNTA) dan nilai tertinggi/terendah (=MAX/=MIN).', 'Coba klik pengurutan & filter di Mini-Simulasi untuk melihat bagaimana baris bergerak serentak, lalu terapkan di Sheets kamu.', 'Hati-hati saat Sort: pilih seluruh tabel termasuk header atau pakai Filter agar nama siswa dan nilainya tidak tertukar baris!', 'https://sheets.google.com/', 'Buka Google Sheets'],
    ['L3-P38', 'Memasang Data Validation (Dropdown pilihan tetap) agar tidak terjadi salah ketik huruf besar/kecil pada data tabel.', 'Uji dropdown di Mini-Simulasi (misal memilih "Lunas" / "Belum") dan lihat apa yang terjadi bila diketik teks asal-asalan.', 'Jika kolom status diketik bermacam-macam ("lunas", "LUNAS ", "sudah"), rumus penghitungan bisa meleset. Dropdown menjaga tulisan seragam 100%.', 'https://sheets.google.com/', 'Buka Google Sheets'],
    ['L3-P39', 'Membuat rumus keputusan otomatis =IF dengan batas angka (misal KKM 75) dan mengenali perbedaan pemisah koma (,) vs titik koma (;).', 'Uji angka batas 74, 75, 76 di Mini-Simulasi lalu amati apakah syarat `>= 75` menghasilkan "Lulus" atau "Belum".', 'Batas 75: angka 74 → Belum; angka 75 → Lulus; angka 76 → Lulus. Jika muncul #ERROR! di Google Sheets setelan Indonesia, ganti pemisah `,` menjadi `;`.', 'https://sheets.google.com/', 'Buka Google Sheets'],
    ['L3-P40', 'Menjumlahkan dan menghitung banyaknya data bersyarat dengan =SUMIF dan =COUNTIF.', 'Uji contoh data di Mini-Simulasi (item berkategori sama senilai 10 dan 20: SUMIF = 30, COUNTIF = 2), lalu praktik di Sheets kamu.', 'Pada tabel yang memiliki 2 baris "Kelas A" bernilai 10 dan 20: =SUMIF(...) menjumlahkan nilainya (30), sedangkan =COUNTIF(...) menghitung jumlah barisnya (2).', 'https://sheets.google.com/', 'Buka Google Sheets'],
    ['L3-P41', 'Menggabungkan syarat lebih dari satu dengan Nested IF (bertingkat) serta fungsi =AND dan =OR.', 'Uji perubahan dua syarat di Mini-Simulasi untuk melihat kapan Predikat A, B, atau Mengulang muncul.', 'Fungsi AND(...) bernilai Benar hanya jika semua syarat di dalamnya benar; fungsi OR(...) bernilai Benar bila minimal satu syarat benar.', 'https://sheets.google.com/', 'Buka Google Sheets'],
    ['L3-P42', 'Menghitung total (=SUMIFS) dan jumlah kejadian (=COUNTIFS) memakai 2 syarat sekaligus (misal Kelas AND Bulan).', 'Coba ubah filter dua syarat pada Mini-Simulasi dan cocokkan hasilnya di Google Sheets kamu.', 'Perbedaan penting: pada =SUMIFS, kolom yang mau dijumlahkan ditulis PALING DEPAN sebelum pasangan kriteria 1 & 2.', 'https://sheets.google.com/', 'Buka Google Sheets'],
    ['L3-P43', 'Mengambil nama/harga dari tabel referensi master secara otomatis memakai =VLOOKUP presisi (akhir kata FALSE atau 0).', 'Lacak garis warna di Mini-Simulasi dari Kode Dicari → Kolom Pertama Tabel Master → Kolom Hasil.', 'Selalu pastikan kode yang dicari berada di kolom paling kiri tabel master, gunakan tanda `$` agar rentang tidak bergeser, dan tulis `FALSE` / `0` di bagian akhir.', 'https://sheets.google.com/', 'Buka Google Sheets'],
    ['L3-P44', 'Mencari data lintas kolom dengan =XLOOKUP yang lebih fleksibel serta membungkus error memakai =IFERROR.', 'Uji kode yang ada vs kode tidak ditemukan di Mini-Simulasi untuk melihat peran IFERROR mengubah #N/A jadi pesan ramah.', '=IFERROR(XLOOKUP(...), "Kode tidak ditemukan") mencegah tampilan pesan error kasar `#N/A` muncul di laporan cetak.', 'https://sheets.google.com/', 'Buka Google Sheets'],
    ['L3-P45', 'Menghitung Buku Kas Masuk/Keluar dan Saldo Berjalan menggunakan konsep saldo sebelumnya + masuk - keluar.', 'Uji Mini-Simulasi buku kas: Saldo awal 100 + Masuk 40 - Keluar 25 → cek berapa saldo berjalan terbarunya (115).', 'Rumus saldo baris baru = Saldo baris di atasnya + Kas Masuk baris ini - Kas Keluar baris ini (contoh 100 + 40 - 25 = 115).', 'https://sheets.google.com/', 'Buka Google Sheets'],
    ['L3-P46', 'Mengelola Kartu Stok Barang (Stok Awal + Masuk - Keluar), memberi alarm batas minimum (=IF), serta menolak/memperingatkan jika keluar melebihi sisa stok.', 'Coba Mini-Simulasi stok: Awal 8 + Masuk 2 - Keluar 3 → Sisa 7. Coba isi keluar 12 agar melihat peringatan stok tidak cukup!', 'Jika stok tersedia 10 lalu dicatat keluar 12, sistem harus memberi peringatan minus/kurang agar gudang tidak mengalami selisih stok fiktif.', 'https://sheets.google.com/', 'Buka Google Sheets'],
  ] as const).map(([code, goal, firstAction, exampleBody, appUrl, appLabel]): FoundationSessionGuide => ({
    code,
    level: 3,
    goalOneSentence: goal,
    firstAction,
    exampleTitle: `Contoh Kerja ${code}`,
    exampleBody,
    fundamentalSteps: [
      'Lihat hasil contoh atau jalankan Mini-Simulasi ringan pada halaman bantuan ini untuk memastikan angkanya masuk akal.',
      'Buka Google Docs / Google Sheets akunmu sendiri, terapkan langkah/rumus dengan data latihan fiktif.',
      'Periksa kembali apakah ada pesan error (#ERROR! / #N/A) atau batas cetak A4 terpotong sebelum mengirim bukti.',
    ],
    standardNotes: [
      'Urutan disarankan bagi siswa: Lihat hasil / simulasi → Kerjakan di Docs/Sheets milik sendiri → Cek hasil dengan pengujian angka batas → Kirim bukti.',
    ],
    glossary:
      code === 'L3-P39'
        ? [
            { term: 'Pemisah Argumen (, atau ;)', meaning: 'Tanda pemisah antar bagian rumus di Google Sheets; setelan Indonesia memakai titik koma (;).' },
          ]
        : code === 'L3-P43'
          ? [
              { term: 'Referensi Absolut ($)', meaning: 'Tanda dolar mengunci baris/kolom rentang tabel agar tidak bergeser saat rumus ditarik ke bawah.' },
            ]
          : undefined,
    informaticsNote:
      'Setiap formula spreadsheet memisahkan bagian Data Input, Aturan Proses, dan Hasil Output secara transparan dan mudah diaudit.',
    characterNote:
      'Selalu uji rumus memakai angka batas atau salah ketik sebelum percaya pada hasil laporan keuangan/stok.',
    environment: 'hybrid',
    environmentLabel: 'Lihat Simulasi → Kerja di Google Docs/Sheets → Periksa → Kirim',
    targetAppLabel: appLabel,
    targetAppUrl: appUrl,
  })),
  {
    code: 'L3-PROJECT',
    level: 3,
    goalOneSentence:
      'Mengirimkan 2 bukti nyata terpisah untuk Ujian Akhir Tahun Ke-1: 1 Google Spreadsheet 2-Sheet A4 Landscape dan 1 Surat Google Docs lengkap.',
    firstAction:
      'Selesaikan Tugas 1 (Spreadsheet + bukti capture/link Sheets) DAN Tugas 2 (Surat Docs + Kop + Tabel + E-Sign + bukti capture/link Docs).',
    exampleTitle: 'Pemeriksaan Sebelum Mengirim Kedua Bukti Ujian',
    exampleBody:
      'Pastikan Bukti 1 benar-benar menampilkan Sheet 2 ber-rumus & Print Preview A4 Landscape (atau link docs.google.com/spreadsheets/d/...), dan Bukti 2 menampilkan Surat lengkap + Kop + E-Sign (atau link docs.google.com/document/d/...). Mengubah salah satu bukti tidak akan menghapus bukti yang lain.',
    fundamentalSteps: [
      'Siapkan dan periksa karya Tugas 1 di Google Sheets kamu sendiri, lalu masukkan bukti pada Kotak Tugas 1.',
      'Siapkan dan periksa karya Tugas 2 di Google Docs kamu sendiri, lalu masukkan bukti pada Kotak Tugas 2.',
      'Periksa status simpan/sinkron tiap bukti sebelum menutup modal; bila memakai screenshot, potong tab atau alamat email pribadimu.',
    ],
    standardNotes: [
      'Penilaian resmi Tahun Ke-1 memvalidasi kedua bukti terpisah tanpa kuis tertulis tambahan; tautan harus berprotokol HTTPS sah.',
    ],
    informaticsNote:
      'Validasi masukan terpisah memastikan integritas portofolio ujian sebelum dinilai mentor.',
    characterNote:
      'Pastikan karya dibuat olehmu sendiri dan dicek ulang kelengkapannya sebelum meminta penilaian kelulusan Tahun Ke-1.',
    environment: 'real_workspace',
    environmentLabel: 'Praktik Nyata Google Sheets + Google Docs (Dua Bukti Terpisah)',
  },
];

export const FOUNDATION_SESSION_GUIDES_BY_CODE: Record<
  string,
  FoundationSessionGuide
> = Object.fromEntries(GUIDE_LIST.map((g) => [g.code, g]));

export function getFoundationSessionGuide(
  rawCode?: string
): FoundationSessionGuide | undefined {
  const norm = normalizeFoundationSessionCode(rawCode);
  return norm ? FOUNDATION_SESSION_GUIDES_BY_CODE[norm] : undefined;
}
