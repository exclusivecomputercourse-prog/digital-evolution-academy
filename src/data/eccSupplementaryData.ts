// Auto-extracted from canonical ECC 2027 Master Curriculum (284 submateri).
// Provides supplementary quick-guide topics (01.03–01.08, 02.03 MS Word, 02.05 MS PowerPoint)
// for Accelerate & Accelerate VIP students without modifying core Tier 1–4 or 12 VIP Modules.

export interface EccSupplementaryGroup {
  id: string;
  title: string;
  sceneTitle: string;
}

export interface EccSupplementaryLesson {
  id: string;
  module: 'ECC-01' | 'ECC-02';
  group: string;
  title: string;
  objective: string;
  steps: string[];
  practice: string;
  source: string;
}

export const ECC_SUPPLEMENTARY_GROUPS: EccSupplementaryGroup[] = [
  {
    "id": "01.03",
    "title": "Windows",
    "sceneTitle": "Menu dan jendela"
  },
  {
    "id": "01.04",
    "title": "Arsip digital",
    "sceneTitle": "File dan folder"
  },
  {
    "id": "01.05",
    "title": "Konversi format",
    "sceneTitle": "Sumber dan keluaran"
  },
  {
    "id": "01.06",
    "title": "Dokumen PDF",
    "sceneTitle": "Halaman dan anotasi"
  },
  {
    "id": "01.07",
    "title": "Internet",
    "sceneTitle": "Navigasi dan informasi"
  },
  {
    "id": "01.08",
    "title": "Keamanan digital",
    "sceneTitle": "Akun dan perlindungan data"
  },
  {
    "id": "02.03",
    "title": "Dokumen lokal",
    "sceneTitle": "Teks dan tata letak"
  },
  {
    "id": "02.05",
    "title": "Presentasi",
    "sceneTitle": "Slide dan objek visual"
  }
];

export const ECC_SUPPLEMENTARY_LESSONS: EccSupplementaryLesson[] = [
  {
    "id": "ECC-01.03.001",
    "module": "ECC-01",
    "group": "01.03",
    "title": "Pengoperasian Desktop",
    "objective": "Ikon desktop, shortcut aplikasi, posisi ikon, Refresh, klik kanan dan menampilkan desktop.",
    "steps": [
      "Klik ganda shortcut",
      "klik kanan Sort/View/Refresh",
      "pindah ikon",
      "gunakan Win+D tampil/sembunyi desktop."
    ],
    "practice": "Buka aplikasi dari shortcut dan rapikan ikon sesuai instruksi.",
    "source": "tab ECC-01, baris 26."
  },
  {
    "id": "ECC-01.03.002",
    "module": "ECC-01",
    "group": "01.03",
    "title": "Penggunaan Start Menu",
    "objective": "Membuka dan mencari aplikasi, Pin to Start dan Unpin from Start.",
    "steps": [
      "Klik Start",
      "ketik Notepad pada search",
      "buka",
      "klik kanan aplikasi dan pilih Pin to Start",
      "unpin kembali."
    ],
    "practice": "Cari aplikasi latihan dan sematkan/lepas tanpa menghapus aplikasi.",
    "source": "tab ECC-01, baris 27."
  },
  {
    "id": "ECC-01.03.003",
    "module": "ECC-01",
    "group": "01.03",
    "title": "Pengaturan dan penggunaan Taskbar",
    "objective": "Pin dan Unpin aplikasi, berpindah aplikasi aktif, preview jendela dan pengaturan Taskbar.",
    "steps": [
      "Klik kanan ikon aplikasi dan pin/unpin",
      "arahkan mouse agar preview muncul",
      "klik preview untuk berpindah",
      "tunjuk pengaturan taskbar."
    ],
    "practice": "Sematkan aplikasi latihan dan pindah antara dua jendela.",
    "source": "tab ECC-01, baris 28."
  },
  {
    "id": "ECC-01.03.004",
    "module": "ECC-01",
    "group": "01.03",
    "title": "Windows Search",
    "objective": "Mencari aplikasi, file, folder dan fitur Windows.",
    "steps": [
      "Tekan Win, ketik Calculator",
      "klik hasil aplikasi",
      "cari file ECC dan pengaturan Display",
      "bedakan jenis hasil."
    ],
    "practice": "Temukan aplikasi, folder dan pengaturan yang ditentukan guru.",
    "source": "tab ECC-01, baris 29."
  },
  {
    "id": "ECC-01.03.005",
    "module": "ECC-01",
    "group": "01.03",
    "title": "Manajemen jendela aplikasi",
    "objective": "Minimize, Maximize, Restore, Close, Resize dan memindahkan jendela.",
    "steps": [
      "Klik minimize, maximize, restore, resize dari tepi, drag title bar lalu close",
      "tunjukkan dialog simpan bila ada."
    ],
    "practice": "Atur ukuran dua jendela tanpa kehilangan dokumen latihan.",
    "source": "tab ECC-01, baris 30."
  },
  {
    "id": "ECC-01.03.006",
    "module": "ECC-01",
    "group": "01.03",
    "title": "Multitasking antar aplikasi",
    "objective": "Membuka beberapa aplikasi, Alt + Tab dan Win + Tab.",
    "steps": [
      "Tekan Alt+Tab dan lepaskan pada aplikasi tujuan",
      "tekan Win+Tab untuk Task View",
      "pilih aplikasi."
    ],
    "practice": "Beralih Word/editor dan browser tiga kali tanpa menutup jendela.",
    "source": "tab ECC-01, baris 31."
  },
  {
    "id": "ECC-01.03.007",
    "module": "ECC-01",
    "group": "01.03",
    "title": "Split Screen dan Snap Layout",
    "objective": "Membagi layar 2–4 jendela, Win + tombol arah dan dokumen berdampingan.",
    "steps": [
      "Drag sisi layar atau Win+Left/Right",
      "pilih jendela kedua",
      "tampilkan alternatif Snap Layout bila tersedia",
      "perlihatkan 2–4 area."
    ],
    "practice": "Buat dua jendela berdampingan untuk membaca dan mengetik data.",
    "source": "tab ECC-01, baris 32."
  },
  {
    "id": "ECC-01.03.008",
    "module": "ECC-01",
    "group": "01.03",
    "title": "Virtual Desktop",
    "objective": "Membuat, berpindah, memindahkan aplikasi dan menutup Virtual Desktop.",
    "steps": [
      "Win+Tab, New desktop",
      "pindah desktop",
      "klik kanan jendela Move to",
      "tutup desktop tambahan tanpa menghapus file."
    ],
    "practice": "Buat desktop 'Latihan', pindahkan jendela contoh dan kembali.",
    "source": "tab ECC-01, baris 33."
  },
  {
    "id": "ECC-01.03.009",
    "module": "ECC-01",
    "group": "01.03",
    "title": "Clipboard History",
    "objective": "Mengaktifkan Win + V, menggunakan kembali clipboard, Pin dan Clear History.",
    "steps": [
      "Win+V",
      "aktifkan bila belum",
      "copy dua teks",
      "pilih item lama",
      "pin item contoh",
      "clear item latihan setelah selesai."
    ],
    "practice": "Tempel dua data dari riwayat, lalu bersihkan riwayat latihan.",
    "source": "tab ECC-01, baris 34."
  },
  {
    "id": "ECC-01.03.010",
    "module": "ECC-01",
    "group": "01.03",
    "title": "Screenshot dan Snipping Tool",
    "objective": "Menangkap layar, jendela atau area, anotasi dan menyimpan screenshot.",
    "steps": [
      "Win+Shift+S",
      "pilih rectangle dan drag",
      "tunjuk window/fullscreen",
      "buka editor, beri anotasi dan Save As."
    ],
    "practice": "Ambil screenshot bagian dokumen latihan, simpan PNG tanpa data pribadi.",
    "source": "tab ECC-01, baris 35."
  },
  {
    "id": "ECC-01.03.011",
    "module": "ECC-01",
    "group": "01.03",
    "title": "Screen Recording",
    "objective": "Merekam layar, memilih area dan menyimpan rekaman.",
    "steps": [
      "Pilih rekam di Snipping Tool bila tersedia",
      "drag area, Start, lakukan tugas contoh, Stop dan simpan",
      "gunakan alternatif lokal yang disetujui jika tidak tersedia."
    ],
    "practice": "Rekam 10 detik aktivitas kalkulator/desktop latihan tanpa akun pribadi.",
    "source": "tab ECC-01, baris 36."
  },
  {
    "id": "ECC-01.03.012",
    "module": "ECC-01",
    "group": "01.03",
    "title": "Shortcut Keyboard Windows",
    "objective": "Kombinasi tombol untuk mempercepat navigasi Windows.",
    "steps": [
      "Tekan Win+E, Win+D, Win+L (simulasi), Alt+Tab, Ctrl+C/V/Z pada editor",
      "tampilkan fungsi tiap kombinasi."
    ],
    "practice": "Lakukan lima shortcut yang dipilih guru dan sebutkan hasilnya.",
    "source": "tab ECC-01, baris 37."
  },
  {
    "id": "ECC-01.03.013",
    "module": "ECC-01",
    "group": "01.03",
    "title": "Lock, Sign Out, Sleep, Restart dan Shutdown",
    "objective": "Perbedaan fungsi dan kapan digunakan.",
    "steps": [
      "Sorot Lock, Sign out, Sleep, Restart, Shut down",
      "tampilkan akibat pada sesi dan dokumen",
      "ingatkan simpan dulu."
    ],
    "practice": "Pilih aksi tepat pada 5 kasus, jangan mematikan PC bersama tanpa izin.",
    "source": "tab ECC-01, baris 38."
  },
  {
    "id": "ECC-01.04.001",
    "module": "ECC-01",
    "group": "01.04",
    "title": "File Explorer",
    "objective": "Navigation Pane, Address Bar, Home, This PC dan lokasi penyimpanan.",
    "steps": [
      "Win+E",
      "sorot navigation pane, Home, This PC, address bar dan path",
      "klik folder latihan."
    ],
    "practice": "Buka folder ECC melalui navigation pane dan address bar.",
    "source": "tab ECC-01, baris 39."
  },
  {
    "id": "ECC-01.04.002",
    "module": "ECC-01",
    "group": "01.04",
    "title": "Media penyimpanan",
    "objective": "Drive C, drive D, flashdisk, hard disk eksternal, Google Drive, penyimpanan lokal dan cloud serta kapasitas.",
    "steps": [
      "Sorot C/D bila ada, USB dan disk eksternal",
      "buka Properties kapasitas",
      "bandingkan Drive cloud dan lokal serta file offline."
    ],
    "practice": "Catat kapasitas bebas media latihan dan bedakan lokasi lokal/cloud.",
    "source": "tab ECC-01, baris 40."
  },
  {
    "id": "ECC-01.04.003",
    "module": "ECC-01",
    "group": "01.04",
    "title": "Membuat file dan folder",
    "objective": "Membuat file, folder dan subfolder sesuai kebutuhan.",
    "steps": [
      "Klik kanan New Folder, ketik ECC-Latihan",
      "masuk lalu buat subfolder",
      "buat file teks dengan aplikasi editor dan Save."
    ],
    "practice": "Buat struktur ECC-Latihan/Surat dan simpan satu .txt.",
    "source": "tab ECC-01, baris 41."
  },
  {
    "id": "ECC-01.04.004",
    "module": "ECC-01",
    "group": "01.04",
    "title": "Seleksi file dan folder",
    "objective": "Memilih satu atau beberapa file dengan Ctrl, Shift dan Select All.",
    "steps": [
      "Klik satu",
      "Ctrl+klik file tidak berurutan",
      "Shift+klik rentang",
      "Ctrl+A",
      "klik ruang kosong untuk batal."
    ],
    "practice": "Pilih file 1,3,5 lalu file 2–4 dan semua; cek sorotan.",
    "source": "tab ECC-01, baris 42."
  },
  {
    "id": "ECC-01.04.005",
    "module": "ECC-01",
    "group": "01.04",
    "title": "Copy, Cut dan Paste",
    "objective": "Menyalin dan memindahkan file antarfolder dan media penyimpanan.",
    "steps": [
      "Pilih A, Ctrl+C, buka Tujuan, Ctrl+V",
      "pilih B, Ctrl+X dan paste",
      "bandingkan keberadaan file awal."
    ],
    "practice": "Salin A dan pindahkan B pada folder latihan, verifikasi masing-masing.",
    "source": "tab ECC-01, baris 43."
  },
  {
    "id": "ECC-01.04.006",
    "module": "ECC-01",
    "group": "01.04",
    "title": "Rename file dan folder",
    "objective": "Mengganti nama file individual atau beberapa sekaligus.",
    "steps": [
      "Pilih file, F2, ketik nama baru tanpa mengubah ekstensi",
      "pilih tiga salinan dan rename massal",
      "lihat nomor urut."
    ],
    "practice": "Ubah dua nama file dan tiga salinan menjadi seri yang jelas.",
    "source": "tab ECC-01, baris 44."
  },
  {
    "id": "ECC-01.04.007",
    "module": "ECC-01",
    "group": "01.04",
    "title": "Delete dan Restore",
    "objective": "Recycle Bin, pemulihan file dan penghapusan permanen.",
    "steps": [
      "Pilih file latihan, Delete",
      "buka Recycle Bin, Restore",
      "jelaskan Shift+Delete dapat permanen tanpa mengeksekusi."
    ],
    "practice": "Hapus contoh ke Recycle Bin dan pulihkan, pastikan file kembali.",
    "source": "tab ECC-01, baris 45."
  },
  {
    "id": "ECC-01.04.008",
    "module": "ECC-01",
    "group": "01.04",
    "title": "File Properties",
    "objective": "Ukuran, jenis, lokasi, tanggal pembuatan dan modifikasi.",
    "steps": [
      "Klik kanan Properties",
      "baca Type, Location, Size, Created, Modified",
      "tutup."
    ],
    "practice": "Catat nama, tipe, ukuran dan lokasi satu file contoh.",
    "source": "tab ECC-01, baris 46."
  },
  {
    "id": "ECC-01.04.009",
    "module": "ECC-01",
    "group": "01.04",
    "title": "File Extension",
    "objective": "Menampilkan ekstensi dan membedakan nama dan ekstensi.",
    "steps": [
      "View > Show > File name extensions (sesuaikan versi)",
      "bandingkan laporan.docx dan laporan.pdf",
      "sorot bagian nama dan ekstensi."
    ],
    "practice": "Aktifkan tampilan ekstensi dan identifikasi 5 tipe file tanpa menggantinya.",
    "source": "tab ECC-01, baris 47."
  },
  {
    "id": "ECC-01.04.010",
    "module": "ECC-01",
    "group": "01.04",
    "title": "File View & Preview",
    "objective": "List, Details, Icons, Preview Pane dan Details Pane.",
    "steps": [
      "Ubah View dari icons ke List dan Details",
      "aktifkan Preview pane lalu Details pane",
      "pilih file contoh."
    ],
    "practice": "Temukan ukuran file di Details dan lihat pratinjau dokumen.",
    "source": "tab ECC-01, baris 48."
  },
  {
    "id": "ECC-01.04.011",
    "module": "ECC-01",
    "group": "01.04",
    "title": "Sorting dan Grouping",
    "objective": "Mengurutkan dan mengelompokkan berdasarkan nama, ukuran, jenis dan tanggal.",
    "steps": [
      "Klik heading Name, Date modified, Size dan Type",
      "ubah ascending/descending",
      "Group by Type."
    ],
    "practice": "Urutkan terbesar dulu kemudian kelompokkan file berdasarkan jenis.",
    "source": "tab ECC-01, baris 49."
  },
  {
    "id": "ECC-01.04.012",
    "module": "ECC-01",
    "group": "01.04",
    "title": "File Searching",
    "objective": "Mencari berdasarkan nama, ekstensi, ukuran dan tanggal modifikasi.",
    "steps": [
      "Klik search box",
      "ketik bagian nama, lalu *.pdf",
      "gunakan filter ukuran/tanggal bila tersedia",
      "buka hasil lokasi."
    ],
    "practice": "Temukan satu PDF latihan dan file dengan nama 'laporan' tercepat.",
    "source": "tab ECC-01, baris 50."
  },
  {
    "id": "ECC-01.04.013",
    "module": "ECC-01",
    "group": "01.04",
    "title": "Quick Access",
    "objective": "Menyematkan folder yang sering digunakan.",
    "steps": [
      "Klik kanan folder ECC dan Pin to Quick access",
      "klik pin di panel",
      "unpin untuk menghapus pintasan saja."
    ],
    "practice": "Sematkan folder proyek dan buka dari panel setelah berpindah lokasi.",
    "source": "tab ECC-01, baris 51."
  },
  {
    "id": "ECC-01.04.014",
    "module": "ECC-01",
    "group": "01.04",
    "title": "File Naming Convention",
    "objective": "Penamaan berdasarkan tanggal, kategori, isi dan versi.",
    "steps": [
      "Bandingkan 'baru final2' dengan '2027-01-05_SuratUndangan_v01.docx'",
      "F2 ubah nama",
      "urutkan nama."
    ],
    "practice": "Namai tiga dokumen mengikuti tanggal_kategori_isi_versi tanpa karakter terlarang.",
    "source": "tab ECC-01, baris 52."
  },
  {
    "id": "ECC-01.04.015",
    "module": "ECC-01",
    "group": "01.04",
    "title": "Folder Structure",
    "objective": "Hierarki berdasarkan departemen, tahun, bulan dan kategori.",
    "steps": [
      "Buat Admin/2027/01-Januari/Surat, Keuangan dan Inventaris",
      "pindahkan contoh sesuai kategori."
    ],
    "practice": "Buat hierarki 2 kategori dan simpan 3 file di cabang tepat.",
    "source": "tab ECC-01, baris 53."
  },
  {
    "id": "ECC-01.04.016",
    "module": "ECC-01",
    "group": "01.04",
    "title": "Digital Filing System",
    "objective": "Mengelompokkan dokumen aktif, selesai dan arsip.",
    "steps": [
      "Baca status kartu dokumen",
      "drag salinan sesuai status",
      "sorot arsip hanya untuk dokumen selesai sesuai kebijakan."
    ],
    "practice": "Klasifikasikan 6 dokumen fiktif dan jelaskan kapan memindahkan ke arsip.",
    "source": "tab ECC-01, baris 54."
  },
  {
    "id": "ECC-01.04.017",
    "module": "ECC-01",
    "group": "01.04",
    "title": "File Versioning",
    "objective": "Mengelola versi awal, revisi, final dan riwayat perubahan.",
    "steps": [
      "Copy file sebelum revisi",
      "rename v02, ubah isi contoh",
      "simpan final dengan tanggal",
      "tunjuk catatan perubahan."
    ],
    "practice": "Buat versi v01, v02, final dan catat satu perubahan tanpa menimpa awal.",
    "source": "tab ECC-01, baris 55."
  },
  {
    "id": "ECC-01.04.018",
    "module": "ECC-01",
    "group": "01.04",
    "title": "File Compression & Extraction",
    "objective": "Membuat dan mengekstrak ZIP, mengenal RAR dan menggabungkan file dalam paket.",
    "steps": [
      "Pilih file, Compress to ZIP/Send to compressed folder sesuai versi",
      "buka ZIP",
      "Extract All ke folder baru",
      "perkenalkan RAR sebagai format lain."
    ],
    "practice": "Buat ZIP tugas dan ekstrak ke folder terpisah, cocokkan jumlah file.",
    "source": "tab ECC-01, baris 56."
  },
  {
    "id": "ECC-01.05.001",
    "module": "ECC-01",
    "group": "01.05",
    "title": "Word File Format",
    "objective": "Mengenal DOC, DOCX dan RTF beserta fungsi dan perbedaannya.",
    "steps": [
      "Sorot format lama DOC, DOCX modern, RTF pertukaran teks berformat",
      "bandingkan ukuran dan fitur."
    ],
    "practice": "Pilih format terbaik untuk dokumen edit modern dan kompatibilitas sederhana.",
    "source": "tab ECC-01, baris 57."
  },
  {
    "id": "ECC-01.05.002",
    "module": "ECC-01",
    "group": "01.05",
    "title": "Spreadsheet File Format",
    "objective": "Mengenal XLS, XLSX dan CSV serta perbedaan penggunaannya.",
    "steps": [
      "Tunjukkan XLS lama, XLSX dengan worksheet dan formula, CSV sebagai tabel teks satu lembar tanpa format",
      "buka contoh CSV."
    ],
    "practice": "Pilih XLSX untuk rekap berformula dan CSV untuk pertukaran data; jelaskan kehilangan format.",
    "source": "tab ECC-01, baris 58."
  },
  {
    "id": "ECC-01.05.003",
    "module": "ECC-01",
    "group": "01.05",
    "title": "Presentation File Format",
    "objective": "Mengenal PPT, PPTX dan PPSX.",
    "steps": [
      "Bandingkan format lama PPT, PPTX edit, PPSX membuka mode pertunjukan pada aplikasi pendukung."
    ],
    "practice": "Identifikasi format edit dan format tayang dari tiga nama.",
    "source": "tab ECC-01, baris 59."
  },
  {
    "id": "ECC-01.05.004",
    "module": "ECC-01",
    "group": "01.05",
    "title": "PDF File Format",
    "objective": "Karakteristik PDF dan penggunaannya sebagai dokumen resmi.",
    "steps": [
      "Sorot tata letak PDF tetap",
      "zoom dan buka di pembaca",
      "bedakan edit sumber vs distribusi PDF."
    ],
    "practice": "Pilih PDF untuk mengirim surat final dan simpan file sumber untuk revisi.",
    "source": "tab ECC-01, baris 60."
  },
  {
    "id": "ECC-01.05.005",
    "module": "ECC-01",
    "group": "01.05",
    "title": "Image File Format",
    "objective": "JPG, JPEG, PNG dan WEBP, kualitas gambar dan transparansi.",
    "steps": [
      "Bandingkan JPG/JPEG foto, PNG transparansi dan WebP terkompresi",
      "lihat ukuran file."
    ],
    "practice": "Pilih PNG/WebP transparan untuk logo dan JPG/WebP untuk foto sesuai kebutuhan.",
    "source": "tab ECC-01, baris 61."
  },
  {
    "id": "ECC-01.05.006",
    "module": "ECC-01",
    "group": "01.05",
    "title": "Text File Format",
    "objective": "TXT sebagai format penyimpanan teks sederhana.",
    "steps": [
      "Ketik teks sederhana dalam Notepad dan simpan TXT",
      "bandingkan tanpa bold/tabel dibanding dokumen."
    ],
    "practice": "Buat catatan TXT 3 baris dan buka kembali.",
    "source": "tab ECC-01, baris 62."
  },
  {
    "id": "ECC-01.05.007",
    "module": "ECC-01",
    "group": "01.05",
    "title": "Audio & Video File Format",
    "objective": "MP3, WAV, MP4 dan MOV.",
    "steps": [
      "Sorot audio MP3/WAV, video MP4/MOV",
      "bandingkan kompresi, ukuran dan dukungan pemutar."
    ],
    "practice": "Klasifikasikan empat file dan pilih format distribusi yang dapat dibuka di lab.",
    "source": "tab ECC-01, baris 63."
  },
  {
    "id": "ECC-01.05.008",
    "module": "ECC-01",
    "group": "01.05",
    "title": "File Compatibility",
    "objective": "Kompatibilitas format dengan aplikasi dan versi software.",
    "steps": [
      "Pilih aplikasi yang mendukung format",
      "buka file lama dalam aplikasi baru",
      "tampilkan pesan compatibility",
      "jangan sekadar rename ekstensi."
    ],
    "practice": "Tentukan aplikasi yang sesuai untuk 4 file dan cek apakah terbuka benar.",
    "source": "tab ECC-01, baris 64."
  },
  {
    "id": "ECC-01.05.009",
    "module": "ECC-01",
    "group": "01.05",
    "title": "Save As & Export",
    "objective": "Menyimpan dokumen dalam format lain melalui Save As dan Export.",
    "steps": [
      "Buka Save As",
      "pilih nama, lokasi dan tipe",
      "simpan salinan",
      "tunjuk Export jika tersedia",
      "periksa file sumber tetap ada."
    ],
    "practice": "Simpan dokumen latihan ke dua format tanpa menimpa sumber.",
    "source": "tab ECC-01, baris 65."
  },
  {
    "id": "ECC-01.05.010",
    "module": "ECC-01",
    "group": "01.05",
    "title": "Office to PDF Conversion",
    "objective": "Mengonversi Word, Excel dan PowerPoint menjadi PDF.",
    "steps": [
      "Buka export/save as PDF pada masing-masing aplikasi",
      "pilih area/halaman",
      "buka PDF hasil dan periksa potongan."
    ],
    "practice": "Ekspor satu file dari tiap jenis aplikasi ke PDF, periksa halaman.",
    "source": "tab ECC-01, baris 66."
  },
  {
    "id": "ECC-01.05.011",
    "module": "ECC-01",
    "group": "01.05",
    "title": "File Size Compression",
    "objective": "Memperkecil PDF dan gambar untuk upload atau lampiran email.",
    "steps": [
      "Pilih salinan",
      "kompres gambar resolusi/quality atau PDF dengan aplikasi lokal",
      "bandingkan ukuran dan keterbacaan sebelum/sesudah."
    ],
    "practice": "Kurangi ukuran salinan sampai lebih kecil dan masih terbaca; catat ukuran.",
    "source": "tab ECC-01, baris 67."
  },
  {
    "id": "ECC-01.05.012",
    "module": "ECC-01",
    "group": "01.05",
    "title": "Online File Converter",
    "objective": "Layanan konversi online dan risiko mengunggah dokumen rahasia.",
    "steps": [
      "Pilih jenis konversi, upload file fiktif, Convert, Download",
      "tandai bahwa file internal/rahasia tidak boleh diunggah ke layanan tanpa izin."
    ],
    "practice": "Konversi file nonrahasia latihan atau gunakan offline; buka dan cek hasil.",
    "source": "tab ECC-01, baris 68."
  },
  {
    "id": "ECC-01.06.001",
    "module": "ECC-01",
    "group": "01.06",
    "title": "PDF Reader & Navigation",
    "objective": "Membuka PDF, berpindah halaman, menggunakan Zoom, mencari teks dan melihat thumbnail halaman.",
    "steps": [
      "Buka PDF",
      "klik thumbnail halaman 3",
      "gunakan zoom, Ctrl+F kata 'Inventaris', next result",
      "kembali halaman 1."
    ],
    "practice": "Temukan kata dan nomor halaman tertentu, lalu zoom sesuai kenyamanan.",
    "source": "tab ECC-01, baris 69."
  },
  {
    "id": "ECC-01.06.002",
    "module": "ECC-01",
    "group": "01.06",
    "title": "Mobile Document Scanning",
    "objective": "Menggunakan HP untuk scan dokumen fisik, mengatur pencahayaan, memperbaiki perspektif, memotong tepi dokumen dan menyimpan hasil dalam format PDF.",
    "steps": [
      "Ratakan kertas, pencahayaan cukup",
      "buka fitur scan",
      "bidik, crop perspektif, add page, simpan PDF",
      "periksa tepi."
    ],
    "practice": "Scan dua lembar fiktif melalui HP, hasil PDF rata dan terbaca.",
    "source": "tab ECC-01, baris 70."
  },
  {
    "id": "ECC-01.06.003",
    "module": "ECC-01",
    "group": "01.06",
    "title": "Merge PDF",
    "objective": "Menggabungkan beberapa file PDF menjadi satu dokumen.",
    "steps": [
      "Tambahkan A.pdf lalu B.pdf",
      "drag urutan",
      "klik Merge",
      "simpan gabungan, buka cek halaman."
    ],
    "practice": "Gabungkan dua PDF latihan berurutan A–B dan cocokkan total halaman.",
    "source": "tab ECC-01, baris 71."
  },
  {
    "id": "ECC-01.06.004",
    "module": "ECC-01",
    "group": "01.06",
    "title": "Split PDF",
    "objective": "Memisahkan satu dokumen PDF menjadi beberapa file.",
    "steps": [
      "Pilih file",
      "tetapkan rentang 1–3 dan 4–6",
      "Split",
      "simpan dua keluaran."
    ],
    "practice": "Pecah PDF enam halaman menjadi dua file, masing-masing tiga halaman.",
    "source": "tab ECC-01, baris 72."
  },
  {
    "id": "ECC-01.06.005",
    "module": "ECC-01",
    "group": "01.06",
    "title": "Extract PDF Pages",
    "objective": "Mengambil halaman tertentu dari dokumen PDF.",
    "steps": [
      "Pilih halaman 2 dan 5",
      "gunakan Extract/Print selected ke PDF bila sesuai",
      "simpan salinan."
    ],
    "practice": "Ambil halaman 2 dan 5 ke PDF baru, sumber tetap utuh.",
    "source": "tab ECC-01, baris 73."
  },
  {
    "id": "ECC-01.06.006",
    "module": "ECC-01",
    "group": "01.06",
    "title": "Organize PDF Pages",
    "objective": "Mengubah urutan, menambahkan dan menghapus halaman PDF.",
    "steps": [
      "Drag halaman 3 ke awal",
      "tambahkan lembar contoh",
      "hapus halaman duplikat",
      "simpan salinan."
    ],
    "practice": "Atur ulang tiga halaman menjadi urutan yang diminta guru.",
    "source": "tab ECC-01, baris 74."
  },
  {
    "id": "ECC-01.06.007",
    "module": "ECC-01",
    "group": "01.06",
    "title": "Rotate & Crop PDF",
    "objective": "Memperbaiki orientasi halaman dan memotong area dokumen yang tidak diperlukan.",
    "steps": [
      "Pilih halaman miring, Rotate 90°",
      "gunakan crop hanya margin kosong",
      "preview lalu simpan salinan."
    ],
    "practice": "Betulkan satu halaman terbalik dan potong margin tanpa menghilangkan isi.",
    "source": "tab ECC-01, baris 75."
  },
  {
    "id": "ECC-01.06.008",
    "module": "ECC-01",
    "group": "01.06",
    "title": "Image to PDF",
    "objective": "Menggabungkan satu atau beberapa gambar menjadi dokumen PDF.",
    "steps": [
      "Tambahkan dua gambar",
      "atur urutan dan orientasi",
      "pilih Create PDF",
      "buka hasil."
    ],
    "practice": "Ubah dua foto latihan menjadi PDF 2 halaman, cek ketajaman.",
    "source": "tab ECC-01, baris 76."
  },
  {
    "id": "ECC-01.06.009",
    "module": "ECC-01",
    "group": "01.06",
    "title": "PDF Annotation",
    "objective": "Memberikan highlight, komentar, catatan dan penanda pada dokumen PDF.",
    "steps": [
      "Pilih Highlight pada kata penting, tambah komentar dan penanda jika didukung",
      "simpan salinan",
      "buka panel anotasi."
    ],
    "practice": "Beri highlight satu kalimat dan dua komentar tanpa merusak teks.",
    "source": "tab ECC-01, baris 77."
  },
  {
    "id": "ECC-01.06.010",
    "module": "ECC-01",
    "group": "01.06",
    "title": "PDF Watermark",
    "objective": "Menambahkan watermark seperti DRAFT, COPY dan CONFIDENTIAL.",
    "steps": [
      "Pilih watermark teks DRAFT, atur opacity/posisi, preview seluruh halaman",
      "simpan sebagai salinan."
    ],
    "practice": "Tambahkan DRAFT pada dua halaman dan pastikan isi tetap terbaca.",
    "source": "tab ECC-01, baris 78."
  },
  {
    "id": "ECC-01.06.011",
    "module": "ECC-01",
    "group": "01.06",
    "title": "PDF Signature",
    "objective": "Menambahkan tanda tangan elektronik sederhana serta memahami perbedaannya dengan tanda tangan digital tersertifikasi.",
    "steps": [
      "Pilih Fill & Sign/alat tanda tangan",
      "gunakan nama contoh yang bukan tanda tangan orang nyata",
      "tempatkan",
      "bandingkan indikator sertifikat digital."
    ],
    "practice": "Isi kolom tanda tangan fiktif; jelaskan beda gambar tanda tangan dan tanda tangan tersertifikasi.",
    "source": "tab ECC-01, baris 79."
  },
  {
    "id": "ECC-01.06.012",
    "module": "ECC-01",
    "group": "01.06",
    "title": "PDF Protection",
    "objective": "Memberikan password dan mengatur pembatasan akses dokumen PDF.",
    "steps": [
      "Pilih password buka file pada aplikasi pendukung",
      "masukkan sandi dummy tanpa ditampilkan",
      "simpan salinan",
      "uji buka dan jelaskan batas pembatasan edit."
    ],
    "practice": "Proteksi PDF latihan dengan sandi yang diingat, uji buka; jangan kunci dokumen asli.",
    "source": "tab ECC-01, baris 80."
  },
  {
    "id": "ECC-01.06.013",
    "module": "ECC-01",
    "group": "01.06",
    "title": "PDF Form Filling",
    "objective": "Mengisi formulir PDF secara digital tanpa mencetak dokumen.",
    "steps": [
      "Klik kolom, isi nama/tanggal dummy, Tab berpindah",
      "centang pilihan",
      "simpan dan buka ulang."
    ],
    "practice": "Isi formulir fiktif lengkap tanpa mencetak; periksa semua kolom.",
    "source": "tab ECC-01, baris 81."
  },
  {
    "id": "ECC-01.06.014",
    "module": "ECC-01",
    "group": "01.06",
    "title": "Online PDF Tools",
    "objective": "Menggunakan iLovePDF, Smallpdf dan alternatif offline dengan memperhatikan kerahasiaan dokumen perusahaan.",
    "steps": [
      "Tunjuk merge/split/compress pada layanan contoh",
      "pilih file fiktif atau lokal",
      "periksa izin/kebijakan",
      "unduh hasil dan cek."
    ],
    "practice": "Pilih alat tepat untuk 3 kasus termasuk satu rahasia yang harus offline.",
    "source": "tab ECC-01, baris 82."
  },
  {
    "id": "ECC-01.07.001",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Web Browser Operation",
    "objective": "Mengoperasikan Chrome, Edge dan fitur dasar browser.",
    "steps": [
      "Sorot address bar, back/forward, reload, home, menu",
      "buka alamat demo dan navigasi kembali."
    ],
    "practice": "Kunjungi halaman latihan dan kembali dua halaman.",
    "source": "tab ECC-01, baris 83."
  },
  {
    "id": "ECC-01.07.002",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Browser Tab Management",
    "objective": "Membuka, menutup, memindahkan, mengelompokkan dan menyematkan tab.",
    "steps": [
      "Ctrl+T, Ctrl+W, Ctrl+Shift+T",
      "drag tab",
      "klik kanan group dan pin",
      "pindah Ctrl+Tab."
    ],
    "practice": "Buka tiga tab latihan, grup dan sematkan satu lalu pulihkan tab tertutup.",
    "source": "tab ECC-01, baris 84."
  },
  {
    "id": "ECC-01.07.003",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Bookmark Management",
    "objective": "Menyimpan dan mengelompokkan alamat website pekerjaan.",
    "steps": [
      "Klik bintang/Ctrl+D",
      "buat folder ECC",
      "simpan dua URL",
      "buka bookmark manager dan pindahkan."
    ],
    "practice": "Simpan dua situs resmi ke folder ECC dan buka kembali.",
    "source": "tab ECC-01, baris 85."
  },
  {
    "id": "ECC-01.07.004",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Browser History",
    "objective": "Melihat, mencari dan menghapus riwayat penelusuran.",
    "steps": [
      "Ctrl+H",
      "cari satu judul",
      "sorot hapus item/clear data dan pilihan periode",
      "jangan hapus riwayat nyata."
    ],
    "practice": "Temukan halaman contoh pada profil uji dan hapus hanya entri latihan jika diizinkan.",
    "source": "tab ECC-01, baris 86."
  },
  {
    "id": "ECC-01.07.005",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Browser Profile",
    "objective": "Membuat profil browser dan memisahkan akun pribadi dan pekerjaan.",
    "steps": [
      "Klik ikon profil",
      "tampilkan Add profile dan nama 'ECC-Latihan'",
      "bedakan profil pribadi dan kerja",
      "jangan sinkronkan akun nyata."
    ],
    "practice": "Rancang profil latihan terpisah dan identifikasi ikon aktif.",
    "source": "tab ECC-01, baris 87."
  },
  {
    "id": "ECC-01.07.006",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Effective Search Techniques",
    "objective": "Menggunakan kata kunci spesifik untuk pencarian relevan.",
    "steps": [
      "Ketik 'surat' lalu 'template surat undangan rapat resmi'",
      "bandingkan relevansi dan pilih sumber resmi."
    ],
    "practice": "Cari referensi administrasi dengan tiga kata kunci spesifik.",
    "source": "tab ECC-01, baris 88."
  },
  {
    "id": "ECC-01.07.007",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Advanced Google Search",
    "objective": "Menggunakan tanda kutip, site:, filetype: dan tanda minus.",
    "steps": [
      "Ketik '\"surat undangan\" site:go.id filetype:pdf -contoh'",
      "sorot fungsi tiap operator",
      "bandingkan hasil simulasi."
    ],
    "practice": "Buat dua query dengan tanda kutip dan site/filetype, catat hasil relevan.",
    "source": "tab ECC-01, baris 89."
  },
  {
    "id": "ECC-01.07.008",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Information Verification",
    "objective": "Memeriksa sumber, kredibilitas, tanggal publikasi dan keakuratan informasi.",
    "steps": [
      "Sorot domain, penulis, tanggal dan rujukan",
      "bandingkan dengan sumber independen",
      "tandai klaim belum pasti."
    ],
    "practice": "Nilai dua halaman dengan checklist sumber/tanggal/bukti.",
    "source": "tab ECC-01, baris 90."
  },
  {
    "id": "ECC-01.07.009",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Download & Upload Management",
    "objective": "Mengunduh dan mengunggah dokumen, memilih lokasi penyimpanan dan memahami batas ukuran file.",
    "steps": [
      "Klik download file contoh",
      "Ctrl+J lihat lokasi",
      "pindah ke folder ECC",
      "klik Choose file pada form uji, pilih file sesuai batas."
    ],
    "practice": "Unduh lalu upload satu file dummy di sandbox latihan, cek nama dan ukuran.",
    "source": "tab ECC-01, baris 91."
  },
  {
    "id": "ECC-01.07.010",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Online Forms",
    "objective": "Mengisi formulir online dan mengunggah dokumen persyaratan.",
    "steps": [
      "Isi kolom wajib, email dummy, tanggal, pilih opsi",
      "attach file latihan",
      "lihat pratinjau",
      "submit hanya form uji."
    ],
    "practice": "Lengkapi form uji dan verifikasi semua kolom sebelum kirim.",
    "source": "tab ECC-01, baris 92."
  },
  {
    "id": "ECC-01.07.011",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Website Navigation",
    "objective": "Menavigasi website perusahaan, portal pemerintah dan layanan administrasi online.",
    "steps": [
      "Klik menu utama, breadcrumb, search, halaman layanan dan kembali",
      "cek domain dan HTTPS sebelum memasukkan informasi."
    ],
    "practice": "Temukan halaman prosedur pada portal contoh tanpa login atau kirim data.",
    "source": "tab ECC-01, baris 93."
  },
  {
    "id": "ECC-01.07.012",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Online Reference & Resources",
    "objective": "Mencari template, referensi pekerjaan, panduan dan sumber resmi.",
    "steps": [
      "Cari template dari sumber resmi",
      "cek lisensi dan tanggal",
      "simpan tautan bookmark dan catat sumber."
    ],
    "practice": "Temukan satu template yang boleh dipakai dan catat judul/URL/lisensi.",
    "source": "tab ECC-01, baris 94."
  },
  {
    "id": "ECC-01.07.013",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Google Maps",
    "objective": "Mencari alamat, menentukan rute, memperkirakan jarak dan membagikan lokasi.",
    "steps": [
      "Ketik tujuan publik fiktif, pilih pin, Directions, masukkan titik awal umum, bandingkan jarak/rute, salin link simulasi."
    ],
    "practice": "Cari dua lokasi publik yang ditetapkan guru dan baca jarak tanpa membagikan alamat pribadi.",
    "source": "tab ECC-01, baris 95."
  },
  {
    "id": "ECC-01.07.014",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Browser Translation",
    "objective": "Menerjemahkan halaman website dan memahami informasi berbahasa asing.",
    "steps": [
      "Klik ikon translate/menu",
      "pilih Indonesia",
      "tampilkan teks asal dan terjemahan",
      "tandai istilah yang harus dicek."
    ],
    "practice": "Terjemahkan paragraf panduan dan cocokkan istilah penting dengan sumber.",
    "source": "tab ECC-01, baris 96."
  },
  {
    "id": "ECC-01.07.015",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Browser Extensions",
    "objective": "Memasang, menggunakan, mengelola dan menghapus ekstensi produktivitas.",
    "steps": [
      "Buka store resmi, cek pengembang, ulasan dan permission",
      "tampilkan Add pada simulasi",
      "Extensions > manage, disable/remove."
    ],
    "practice": "Evaluasi izin satu ekstensi produktivitas; instal nyata hanya dengan izin guru.",
    "source": "tab ECC-01, baris 97."
  },
  {
    "id": "ECC-01.07.016",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Digital Copyright & Ethics",
    "objective": "Memahami hak cipta, pencantuman sumber dan etika penggunaan konten internet.",
    "steps": [
      "Tunjukkan karya berhak cipta, CC beratribusi, domain publik",
      "isi kredit judul/pembuat/sumber/lisensi",
      "tolak salin tanpa izin."
    ],
    "practice": "Susun kredit lengkap satu gambar berlisensi sesuai dan pilih penggunaan yang diperbolehkan.",
    "source": "tab ECC-01, baris 98."
  },
  {
    "id": "ECC-01.07.017",
    "module": "ECC-01",
    "group": "01.07",
    "title": "Introduction to Google Workspace",
    "objective": "Mengenal fungsi Gmail, Drive, Docs, Sheets, Slides, Forms, Calendar dan Meet dalam administrasi perkantoran.",
    "steps": [
      "Sorot Gmail komunikasi, Drive arsip, Docs surat, Sheets rekap, Slides presentasi, Forms pengumpulan, Calendar jadwal, Meet rapat",
      "hubungkan alur."
    ],
    "practice": "Pilih aplikasi yang tepat untuk delapan tugas administrasi contoh.",
    "source": "tab ECC-01, baris 99."
  },
  {
    "id": "ECC-01.08.001",
    "module": "ECC-01",
    "group": "01.08",
    "title": "Password Management",
    "objective": "Membuat password yang kuat, unik dan aman untuk setiap akun.",
    "steps": [
      "Bandingkan pola pendek berulang dengan passphrase panjang unik",
      "tampilkan pengelola sandi tanpa menunjukkan sandi asli",
      "jangan gunakan contoh sebagai sandi nyata."
    ],
    "practice": "Buat contoh passphrase dummy dan sebutkan alasan tidak memakai ulang.",
    "source": "tab ECC-01, baris 100."
  },
  {
    "id": "ECC-01.08.002",
    "module": "ECC-01",
    "group": "01.08",
    "title": "Two-Factor Authentication (2FA)",
    "objective": "Mengenal dan menggunakan OTP, aplikasi autentikasi serta verifikasi dua langkah.",
    "steps": [
      "Masukkan akun contoh",
      "layar kedua minta kode dummy",
      "bandingkan authenticator/OTP",
      "tekankan tidak membagikan kode."
    ],
    "practice": "Simulasikan verifikasi dua langkah dengan kode palsu; identifikasi pesan meminta OTP sebagai risiko.",
    "source": "tab ECC-01, baris 101."
  },
  {
    "id": "ECC-01.08.003",
    "module": "ECC-01",
    "group": "01.08",
    "title": "Account Recovery",
    "objective": "Mengatur email dan nomor telepon pemulihan serta memahami prosedur pemulihan akun.",
    "steps": [
      "Sorot Recovery email/phone, prosedur resmi Forgot password dan keluar dari perangkat bersama",
      "jangan tampilkan kontak nyata."
    ],
    "practice": "Urutkan langkah pemulihan akun fiktif dan pilih kanal resmi.",
    "source": "tab ECC-01, baris 102."
  },
  {
    "id": "ECC-01.08.004",
    "module": "ECC-01",
    "group": "01.08",
    "title": "Phishing & Social Engineering",
    "objective": "Mengenali email, pesan, website dan tautan palsu yang bertujuan mencuri informasi.",
    "steps": [
      "Sorot pengirim, domain tidak cocok, desakan, lampiran",
      "hover link fiktif tanpa klik",
      "pilih Report phishing/konfirmasi kanal lain."
    ],
    "practice": "Tandai 4 indikator phishing dan tulis tindakan aman tanpa membuka tautan.",
    "source": "tab ECC-01, baris 103."
  },
  {
    "id": "ECC-01.08.005",
    "module": "ECC-01",
    "group": "01.08",
    "title": "USB & External Device Security",
    "objective": "Memeriksa keamanan flashdisk dan media penyimpanan eksternal sebelum digunakan.",
    "steps": [
      "Tolak AutoPlay file asing",
      "cek sumber USB",
      "pilih scan dengan perlindungan yang diizinkan",
      "jangan buka executable mencurigakan."
    ],
    "practice": "Pilih urutan aman saat menemukan USB tidak dikenal; laporkan ke guru.",
    "source": "tab ECC-01, baris 104."
  },
  {
    "id": "ECC-01.08.006",
    "module": "ECC-01",
    "group": "01.08",
    "title": "Data Backup & Recovery",
    "objective": "Membuat cadangan dokumen penting pada media penyimpanan lokal maupun cloud serta memahami cara pemulihannya.",
    "steps": [
      "Copy folder contoh ke media cadangan dan Drive uji",
      "periksa ukuran/tanggal",
      "hapus salinan latihan terpisah dan restore dari backup."
    ],
    "practice": "Cadangkan tiga file dan pulihkan satu salinan, verifikasi isi.",
    "source": "tab ECC-01, baris 105."
  },
  {
    "id": "ECC-01.08.007",
    "module": "ECC-01",
    "group": "01.08",
    "title": "Personal & Corporate Data Protection",
    "objective": "Mengenali informasi pribadi, dokumen rahasia perusahaan dan batasan dalam membagikan data.",
    "steps": [
      "Klasifikasikan nomor telepon dummy, laporan internal dan materi publik",
      "pilih akses minimum",
      "tampilkan redaksi data dan cek penerima."
    ],
    "practice": "Klasifikasikan enam kartu informasi; pilih yang boleh dibagikan dan kepada siapa.",
    "source": "tab ECC-01, baris 106."
  },
  {
    "id": "ECC-02.03.001",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Word Interface",
    "objective": "Ribbon, Quick Access Toolbar, Ruler, Navigation Pane, Status Bar dan area kerja. Undo & Redo, Info dan Options.",
    "steps": [
      "Sorot Ribbon, QAT, Ruler, Navigation Pane, Status Bar",
      "ketik kata, Undo/Redo",
      "tunjuk File > Info dan Options."
    ],
    "practice": "Tunjuk enam bagian layar dan gunakan Undo/Redo pada dokumen latihan.",
    "source": "tab ECC-02, baris 65."
  },
  {
    "id": "ECC-02.03.002",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Document Creation & Management",
    "objective": "Membuat dokumen, template, membuka, menyimpan dan Save As. Export PDF.",
    "steps": [
      "File > New blank/template, Open contoh, Save As dengan nama versi",
      "File > Export PDF, cek hasil."
    ],
    "practice": "Buat surat satu halaman, simpan DOCX dan PDF, sumber tetap editable.",
    "source": "tab ECC-02, baris 66."
  },
  {
    "id": "ECC-02.03.003",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Text Entry & Editing",
    "objective": "Mengetik, menyisipkan, menghapus dan memperbaiki teks.",
    "steps": [
      "Ketik kalimat, klik tengah kata untuk insert, Backspace/Delete, Enter membuat paragraf, Undo memperbaiki."
    ],
    "practice": "Ketik tiga kalimat dan perbaiki tiga kesalahan tanpa menghapus paragraf lain.",
    "source": "tab ECC-02, baris 67."
  },
  {
    "id": "ECC-02.03.004",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Text Selection & Navigation",
    "objective": "Blok huruf, kata, kalimat, paragraf dan seluruh dokumen dengan mouse dan keyboard. Select.",
    "steps": [
      "Drag huruf/kalimat",
      "double click kata",
      "gunakan Shift+arrow, Ctrl+Shift+arrow, Ctrl+A, Home/End",
      "sorot Select menu."
    ],
    "practice": "Blok satu kata, satu kalimat, satu paragraf dan semua isi dengan mouse/keyboard.",
    "source": "tab ECC-02, baris 68."
  },
  {
    "id": "ECC-02.03.005",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Copy, Cut & Paste",
    "objective": "Menyalin, memindahkan teks dan Paste Options.",
    "steps": [
      "Pilih kalimat, Ctrl+C/V",
      "Ctrl+X/V untuk pindah",
      "pilih Paste Options Keep Source / Merge / Text Only",
      "lihat perbedaan."
    ],
    "practice": "Pindahkan satu paragraf dan tempel satu teks tanpa formatting.",
    "source": "tab ECC-02, baris 69."
  },
  {
    "id": "ECC-02.03.006",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Font Formatting",
    "objective": "Jenis huruf, ukuran, Bold, Italic, Underline, warna dan Highlight.",
    "steps": [
      "Pilih judul",
      "ubah font/size, Ctrl+B/I/U, font color dan text highlight",
      "pilih ulang untuk menghapus format tertentu."
    ],
    "practice": "Format judul tebal 14 pt dan beri highlight kata penting pada isi.",
    "source": "tab ECC-02, baris 70."
  },
  {
    "id": "ECC-02.03.007",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Change Case",
    "objective": "UPPERCASE, lowercase, Sentence case dan Capitalize Each Word.",
    "steps": [
      "Blok teks, Home > Change Case",
      "pilih UPPERCASE, lowercase, Sentence case dan Capitalize Each Word pada babak berbeda."
    ],
    "practice": "Ubah judul ke kapital dan kalimat ke sentence case.",
    "source": "tab ECC-02, baris 71."
  },
  {
    "id": "ECC-02.03.008",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Paragraph Alignment",
    "objective": "Left, Center, Right dan Justify. Show/Hide Paragraph Marks.",
    "steps": [
      "Pilih tiap paragraf, ikon Align Left, Center, Right dan Justify",
      "klik ¶ Show/Hide, tunjuk tanda paragraf."
    ],
    "practice": "Format judul center, tanggal right, isi justify dan tanda tangan left.",
    "source": "tab ECC-02, baris 72."
  },
  {
    "id": "ECC-02.03.009",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Line & Paragraph Spacing",
    "objective": "Jarak antarbaris dan sebelum atau sesudah paragraf.",
    "steps": [
      "Home > Line and Paragraph Spacing, pilih 1.5",
      "dialog Paragraph, atur Before/After",
      "bandingkan jarak dengan Enter ekstra."
    ],
    "practice": "Buat spasi isi 1.5 dan jarak setelah paragraf 6 pt, tanpa baris kosong tambahan.",
    "source": "tab ECC-02, baris 73."
  },
  {
    "id": "ECC-02.03.010",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Indentation & Tab Stop",
    "objective": "First Line, Hanging, Left, Right Indent dan tabulasi.",
    "steps": [
      "Geser First Line/Hanging marker, Left/Right indent",
      "klik ruler menambah tab stop, tekan Tab",
      "preview."
    ],
    "practice": "Buat paragraf First Line 1 cm dan daftar dengan hanging indent serta tab rata.",
    "source": "tab ECC-02, baris 74."
  },
  {
    "id": "ECC-02.03.011",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Bullets & Numbering",
    "objective": "Bullet, penomoran dan Multilevel List.",
    "steps": [
      "Blok 3 baris, klik Bullets",
      "ulang Numbering",
      "pilih Multilevel List, Tab/Shift+Tab untuk level."
    ],
    "practice": "Buat agenda rapat bernomor dengan dua subpoin.",
    "source": "tab ECC-02, baris 75."
  },
  {
    "id": "ECC-02.03.012",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Find, Replace & Go To",
    "objective": "Mencari, mengganti teks dan menuju halaman.",
    "steps": [
      "Ctrl+F cari kata, Ctrl+H ganti satu kata, Go To (Ctrl+G/F5) pilih page 3",
      "cek hasil."
    ],
    "practice": "Temukan 'Inventaris', ganti satu entri dan lompat ke halaman 3.",
    "source": "tab ECC-02, baris 76."
  },
  {
    "id": "ECC-02.03.013",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Page Setup",
    "objective": "Ukuran kertas, margin dan orientasi. Hyphenation.",
    "steps": [
      "Layout > Size A4, Margins, Orientation, Hyphenation sebagai opsi pembagian kata",
      "buka preview."
    ],
    "practice": "Atur A4 portrait dan margin standar sesuai contoh surat.",
    "source": "tab ECC-02, baris 77."
  },
  {
    "id": "ECC-02.03.014",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Page Break & Section Break",
    "objective": "Memisahkan halaman dan bagian untuk tata letak berbeda.",
    "steps": [
      "Sisipkan Page Break (Ctrl+Enter) dan Section Break Next Page pada contoh lain",
      "ubah orientasi section kedua saja."
    ],
    "practice": "Buat dua halaman; halaman kedua landscape tanpa mengubah pertama.",
    "source": "tab ECC-02, baris 78."
  },
  {
    "id": "ECC-02.03.015",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Header & Footer",
    "objective": "Informasi berulang di atas dan bawah halaman.",
    "steps": [
      "Insert > Header, ketik 'ECC Latihan'",
      "Insert > Footer, ketik 'Internal'",
      "Close Header/Footer",
      "scroll halaman kedua."
    ],
    "practice": "Buat header/footer berulang pada 2 halaman.",
    "source": "tab ECC-02, baris 79."
  },
  {
    "id": "ECC-02.03.016",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Page Numbering",
    "objective": "Posisi, format dan urutan nomor halaman.",
    "steps": [
      "Insert > Page Number pilih Bottom",
      "Format Page Numbers gaya 1,2,3 dan start at",
      "periksa semua halaman."
    ],
    "practice": "Nomori halaman bawah dan cek urutan 1–3.",
    "source": "tab ECC-02, baris 80."
  },
  {
    "id": "ECC-02.03.017",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Table Creation & Management",
    "objective": "Tabel, baris, kolom, Merge Cells, Split Cells dan ukuran. Sort Text & Table.",
    "steps": [
      "Insert > Table 3×4",
      "ketik header",
      "Layout insert/delete row/column",
      "Merge/Split Cells, atur ukuran",
      "Sort data contoh."
    ],
    "practice": "Buat tabel 3 kolom 5 baris, tambah baris dan urutkan data nama.",
    "source": "tab ECC-02, baris 81."
  },
  {
    "id": "ECC-02.03.018",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Table Formatting",
    "objective": "Border, shading, alignment, Table Styles dan posisi teks. Text Direction.",
    "steps": [
      "Pilih header, Table Design > Shading/Border/Styles",
      "Layout > Alignment/Text Direction",
      "atur posisi teks."
    ],
    "practice": "Buat header berwarna kontras, border konsisten dan data rata sesuai jenis.",
    "source": "tab ECC-02, baris 82."
  },
  {
    "id": "ECC-02.03.019",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Picture Insertion & Formatting",
    "objective": "Gambar, ukuran, Crop, posisi dan Text Wrapping. Screenshot, Object Position dan Selection Pane.",
    "steps": [
      "Insert Pictures file contoh, resize, Crop, Wrap Text square, Position",
      "Insert Screenshot area latihan",
      "buka Selection Pane bila tersedia."
    ],
    "practice": "Masukkan satu gambar contoh dengan crop dan wrapping, teks tidak tertutup.",
    "source": "tab ECC-02, baris 83."
  },
  {
    "id": "ECC-02.03.020",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Shapes, Text Box & WordArt",
    "objective": "Bentuk, kotak teks dan teks dekoratif.",
    "steps": [
      "Insert > Shapes rectangle, Text Box, WordArt sederhana",
      "ketik teks",
      "pindahkan dan resize masing-masing."
    ],
    "practice": "Buat kotak informasi penting dan judul dekoratif yang tetap terbaca.",
    "source": "tab ECC-02, baris 84."
  },
  {
    "id": "ECC-02.03.021",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Symbols & Special Characters",
    "objective": "Simbol dan karakter khusus.",
    "steps": [
      "Insert > Symbol > More Symbols",
      "pilih ©, ± dan karakter lain",
      "tunjuk posisi insertion point."
    ],
    "practice": "Sisipkan simbol ± dan © pada kalimat contoh yang tepat.",
    "source": "tab ECC-02, baris 85."
  },
  {
    "id": "ECC-02.03.022",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Styles & Headings",
    "objective": "Styles untuk judul, subjudul dan isi konsisten.",
    "steps": [
      "Pilih judul > Heading 1, subjudul > Heading 2",
      "Normal untuk isi",
      "ubah style dan lihat konsistensi."
    ],
    "practice": "Buat dokumen dengan 2 Heading 1 dan 2 Heading 2, navigasi terbaca.",
    "source": "tab ECC-02, baris 86."
  },
  {
    "id": "ECC-02.03.023",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Format Painter & Clear Formatting",
    "objective": "Menyalin dan menghapus format.",
    "steps": [
      "Pilih heading sumber, Format Painter, klik heading tujuan",
      "pilih teks dan Clear All Formatting."
    ],
    "practice": "Samakan dua judul dan hapus formatting satu paragraf tanpa menghapus isi.",
    "source": "tab ECC-02, baris 87."
  },
  {
    "id": "ECC-02.03.024",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Borders & Shading",
    "objective": "Garis pembatas, latar paragraf dan Page Border.",
    "steps": [
      "Home > Borders and Shading untuk paragraf",
      "Design > Page Borders",
      "preview tampilan."
    ],
    "practice": "Beri border pada kotak pemberitahuan dan page border sederhana.",
    "source": "tab ECC-02, baris 88."
  },
  {
    "id": "ECC-02.03.025",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Watermark & Page Color",
    "objective": "Watermark dan warna latar halaman.",
    "steps": [
      "Design > Watermark pilih DRAFT",
      "Page Color pilih warna lembut",
      "cek print preview (warna latar mungkin tidak dicetak)",
      "remove watermark."
    ],
    "practice": "Buat watermark DRAFT di dua halaman dan pastikan teks tetap terbaca.",
    "source": "tab ECC-02, baris 89."
  },
  {
    "id": "ECC-02.03.026",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Columns",
    "objective": "Membagi teks menjadi beberapa kolom.",
    "steps": [
      "Blok bagian isi, Layout > Columns > Two",
      "tampilkan column break dan bagian heading satu kolom jika perlu."
    ],
    "practice": "Buat artikel dua kolom dengan judul tetap satu kolom.",
    "source": "tab ECC-02, baris 90."
  },
  {
    "id": "ECC-02.03.027",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Spelling & Grammar",
    "objective": "Pemeriksaan ejaan, bahasa dan AutoCorrect.",
    "steps": [
      "Review > Editor/Spelling & Grammar",
      "ubah bahasa pemeriksaan yang sesuai",
      "pilih koreksi, abaikan nama benar",
      "tunjuk AutoCorrect Options."
    ],
    "practice": "Perbaiki tiga salah ketik sambil memeriksa saran, jangan menerima semua otomatis.",
    "source": "tab ECC-02, baris 91."
  },
  {
    "id": "ECC-02.03.028",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Table of Contents",
    "objective": "Daftar isi otomatis berdasarkan Heading.",
    "steps": [
      "Letakkan kursor awal, References > Table of Contents > Automatic",
      "tambah heading",
      "Update Table."
    ],
    "practice": "Buat TOC otomatis lalu tambah satu bagian dan update nomor halaman.",
    "source": "tab ECC-02, baris 92."
  },
  {
    "id": "ECC-02.03.029",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Mail Merge",
    "objective": "Surat massal, label dan amplop dari data Excel.",
    "steps": [
      "Mailings > Start Mail Merge Letters, Select Recipients dari Excel uji",
      "Insert Merge Field, Preview Results",
      "Finish & Merge ke dokumen baru",
      "tunjuk pilihan Labels/Envelopes."
    ],
    "practice": "Buat 3 surat personalisasi dari nama dummy, cocokkan tiap hasil tanpa mengirim.",
    "source": "tab ECC-02, baris 93."
  },
  {
    "id": "ECC-02.03.030",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Print Preview & Print Settings",
    "objective": "Memeriksa tampilan, memilih halaman dan pencetakan.",
    "steps": [
      "File > Print",
      "cek preview, printer, page range, copies, duplex jika ada",
      "perbaiki margin bila perlu",
      "tidak tekan Print nyata."
    ],
    "practice": "Siapkan halaman 1, satu salinan, dan cek preview sesuai tugas.",
    "source": "tab ECC-02, baris 94."
  },
  {
    "id": "ECC-02.03.031",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Basic Office Documentation",
    "objective": "Surat resmi, memo, undangan, berita acara dan laporan.",
    "steps": [
      "Sorot struktur masing-masing pada babak terpisah: tujuan, tanggal, pihak, isi, penutup",
      "format heading dan tabel bila perlu."
    ],
    "practice": "Buat memo internal satu halaman berisi jadwal dan penanggung jawab fiktif.",
    "source": "tab ECC-02, baris 95."
  },
  {
    "id": "ECC-02.03.032",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Hyperlink & Bookmark",
    "objective": "Membuat tautan website, file dan navigasi ke bagian tertentu dalam dokumen.",
    "steps": [
      "Pilih teks, Ctrl+K, masukkan URL resmi uji",
      "Insert > Bookmark beri nama tanpa spasi",
      "buat link ke bookmark dan uji."
    ],
    "practice": "Buat tautan eksternal serta link menuju bagian 'Agenda' dalam dokumen.",
    "source": "tab ECC-02, baris 96."
  },
  {
    "id": "ECC-02.03.033",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Cover Page & Blank Page",
    "objective": "Membuat halaman sampul dan menyisipkan halaman kosong.",
    "steps": [
      "Insert > Cover Page pilih template",
      "isi judul dummy",
      "Insert > Blank Page pada lokasi benar",
      "periksa urutan halaman."
    ],
    "practice": "Buat sampul dan satu halaman kosong untuk laporan, tidak merusak isi.",
    "source": "tab ECC-02, baris 97."
  },
  {
    "id": "ECC-02.03.034",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Document Themes",
    "objective": "Mengatur kombinasi font, warna dan desain dokumen secara konsisten.",
    "steps": [
      "Design > Themes, Colors, Fonts",
      "pilih tema yang konsisten",
      "bandingkan hasil dan pertahankan keterbacaan."
    ],
    "practice": "Terapkan tema pada laporan dua halaman dengan font/warna konsisten.",
    "source": "tab ECC-02, baris 98."
  },
  {
    "id": "ECC-02.03.035",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Quick Parts & Date Time",
    "objective": "Menyisipkan teks yang sering digunakan, tanggal dan waktu.",
    "steps": [
      "Pilih teks contoh, Insert > Quick Parts > Save Selection",
      "sisipkan kembali",
      "Insert > Date & Time dan pilih format/update sesuai kebutuhan."
    ],
    "practice": "Buat blok kalimat standar dan sisipkan tanggal sesuai dokumen.",
    "source": "tab ECC-02, baris 99."
  },
  {
    "id": "ECC-02.03.036",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Footnote & Endnote",
    "objective": "Menambahkan catatan kaki dan catatan akhir.",
    "steps": [
      "Letakkan kursor setelah istilah, References > Insert Footnote",
      "ketik penjelasan",
      "sisipkan Endnote di akhir pada contoh lain."
    ],
    "practice": "Tambahkan satu footnote dan satu endnote, cek penomoran.",
    "source": "tab ECC-02, baris 100."
  },
  {
    "id": "ECC-02.03.037",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Caption & Cross Reference",
    "objective": "Memberikan keterangan dan referensi pada gambar serta tabel.",
    "steps": [
      "Klik gambar, References > Insert Caption",
      "pilih label",
      "buat Cross-reference pada paragraf, update field setelah pindah."
    ],
    "practice": "Buat caption Gambar 1 dan referensi yang menuju gambar tersebut.",
    "source": "tab ECC-02, baris 101."
  },
  {
    "id": "ECC-02.03.038",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Citation & Bibliography",
    "objective": "Menambahkan sumber referensi dan daftar pustaka otomatis.",
    "steps": [
      "References > Style, Insert Citation > Add New Source isi data dummy",
      "Bibliography",
      "tampilkan hasil dan periksa metadata."
    ],
    "practice": "Tambahkan dua sumber latihan dan daftar pustaka otomatis, tanpa mengarang sumber untuk laporan nyata.",
    "source": "tab ECC-02, baris 102."
  },
  {
    "id": "ECC-02.03.039",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Comments & Track Changes",
    "objective": "Memberikan komentar, melacak revisi serta menerima atau menolak perubahan.",
    "steps": [
      "Review > New Comment",
      "Track Changes on",
      "edit kalimat",
      "pilih Accept/Reject satu per satu",
      "resolve komentar."
    ],
    "practice": "Tulis satu komentar, buat dua revisi dan terima satu/tolak satu.",
    "source": "tab ECC-02, baris 103."
  },
  {
    "id": "ECC-02.03.040",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Document Protection",
    "objective": "Membatasi pengeditan dan melindungi dokumen menggunakan password.",
    "steps": [
      "Review > Restrict Editing",
      "pilih read-only/form sesuai opsi",
      "aktifkan pada salinan tanpa sandi atau dummy",
      "tunjuk File > Info > Protect Document",
      "uji."
    ],
    "practice": "Jadikan salinan read-only dan kembalikan pengeditan; jangan kunci file utama.",
    "source": "tab ECC-02, baris 104."
  },
  {
    "id": "ECC-02.03.041",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Word Count & Translate",
    "objective": "Menghitung jumlah kata dan menerjemahkan teks atau dokumen.",
    "steps": [
      "Klik Word Count/status bar, pilih satu paragraf untuk hitung pilihan",
      "Review > Translate selection pada teks dummy, bandingkan makna."
    ],
    "practice": "Catat jumlah kata dan terjemahkan satu kalimat nonrahasia lalu tinjau.",
    "source": "tab ECC-02, baris 105."
  },
  {
    "id": "ECC-02.03.042",
    "module": "ECC-02",
    "group": "02.03",
    "title": "Document View Management",
    "objective": "Menggunakan Read Mode, Print Layout, Web Layout, Zoom dan pengaturan beberapa jendela dokumen.",
    "steps": [
      "View > Read Mode, Print Layout, Web Layout",
      "atur Zoom",
      "buka New Window atau View Side by Side, bandingkan."
    ],
    "practice": "Pilih tampilan sesuai membaca/mencetak dan tampilkan dua jendela dokumen.",
    "source": "tab ECC-02, baris 106."
  },
  {
    "id": "ECC-02.05.001",
    "module": "ECC-02",
    "group": "02.05",
    "title": "PowerPoint Interface",
    "objective": "Ribbon, Slide Pane, Thumbnail Pane, Notes Pane dan Status Bar. Undo & Redo.",
    "steps": [
      "Sorot Ribbon, slide pane, thumbnail, Notes Pane dan status bar",
      "ketik judul, Undo/Redo",
      "klik slide lain."
    ],
    "practice": "Tunjuk lima bagian layar dan batalkan perubahan judul.",
    "source": "tab ECC-02, baris 139."
  },
  {
    "id": "ECC-02.05.002",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Presentation Creation & Management",
    "objective": "Membuat, membuka, menyimpan dan menggunakan template.",
    "steps": [
      "Buat blank atau template, isi judul, File > Save As, pilih PPTX dan lokasi",
      "Open ulang."
    ],
    "practice": "Buat presentasi tiga slide dan simpan dengan nama tugas.",
    "source": "tab ECC-02, baris 140."
  },
  {
    "id": "ECC-02.05.003",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Slide Management",
    "objective": "Menambah, menghapus, menduplikasi, memindahkan dan menyembunyikan slide.",
    "steps": [
      "Klik New Slide, Ctrl+D duplikat slide, drag urutan, Delete slide kosong, klik kanan Hide Slide dan unhide."
    ],
    "practice": "Atur urutan slide 1–3 dan sembunyikan satu tanpa menghapus.",
    "source": "tab ECC-02, baris 141."
  },
  {
    "id": "ECC-02.05.004",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Slide Layout",
    "objective": "Memilih layout sesuai kebutuhan informasi. Reset Slide.",
    "steps": [
      "Home > Layout pilih Title and Content, Two Content, Blank",
      "pindahkan placeholder lalu Reset",
      "bandingkan."
    ],
    "practice": "Pilih layout sesuai judul, tabel dan penutup; reset satu slide.",
    "source": "tab ECC-02, baris 142."
  },
  {
    "id": "ECC-02.05.005",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Slide Size & Orientation",
    "objective": "Standard, Widescreen dan orientasi.",
    "steps": [
      "Design > Slide Size, pilih Standard/Widescreen atau Custom",
      "pilih orientasi",
      "preview isi setelah resize."
    ],
    "practice": "Atur widescreen 16:9 pada salinan dan cek isi tidak terpotong.",
    "source": "tab ECC-02, baris 143."
  },
  {
    "id": "ECC-02.05.006",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Theme & Variants",
    "objective": "Tema, kombinasi warna dan jenis huruf konsisten.",
    "steps": [
      "Design > Themes pilih tema, Variants pilih warna/font",
      "lihat perubahan seluruh slide",
      "pastikan kontras."
    ],
    "practice": "Pilih tema sederhana dan satu variant yang konsisten pada tiga slide.",
    "source": "tab ECC-02, baris 144."
  },
  {
    "id": "ECC-02.05.007",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Slide Background",
    "objective": "Latar warna, gradasi dan gambar.",
    "steps": [
      "Design > Format Background, pilih Solid fill, Gradient dan Picture fill pada babak terpisah",
      "Apply to All hanya jika diperlukan."
    ],
    "practice": "Buat satu latar warna lembut yang tidak mengurangi keterbacaan teks.",
    "source": "tab ECC-02, baris 145."
  },
  {
    "id": "ECC-02.05.008",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Text & Paragraph Formatting",
    "objective": "Font, ukuran, warna, alignment, spacing dan bullet.",
    "steps": [
      "Pilih teks, ubah font/size/color, alignment, line spacing, bullets",
      "bandingkan sebelum/sesudah."
    ],
    "practice": "Buat judul terbaca serta tiga poin ringkas dengan alignment rapi.",
    "source": "tab ECC-02, baris 146."
  },
  {
    "id": "ECC-02.05.009",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Text Box & WordArt",
    "objective": "Kotak teks dan teks dekoratif. Equation & Symbol.",
    "steps": [
      "Insert > Text Box, ketik ringkasan, WordArt sederhana",
      "Insert > Equation/Symbol pada demo terpisah",
      "atur posisi."
    ],
    "practice": "Buat kotak teks, simbol ± dan rumus sederhana yang terbaca.",
    "source": "tab ECC-02, baris 147."
  },
  {
    "id": "ECC-02.05.010",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Picture Insertion & Formatting",
    "objective": "Gambar, ukuran, Crop dan posisi. Remove Background.",
    "steps": [
      "Insert > Pictures, drag corner resize, Picture Format > Crop, Position",
      "Remove Background pada salinan, tandai area keep/remove bila perlu."
    ],
    "practice": "Tambahkan gambar latihan, crop dan hapus latar jika alat tersedia, cek hasil.",
    "source": "tab ECC-02, baris 148."
  },
  {
    "id": "ECC-02.05.011",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Shapes & Icons",
    "objective": "Bentuk dan ikon sebagai elemen visual. Merge Shapes.",
    "steps": [
      "Insert > Shapes, atur fill",
      "Insert > Icons jika tersedia atau bentuk sederhana",
      "pilih dua shape, Merge Shapes > Union pada salinan."
    ],
    "practice": "Buat ikon/tanda sederhana dari dua bentuk dan atur fill kontras.",
    "source": "tab ECC-02, baris 149."
  },
  {
    "id": "ECC-02.05.012",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Object Selection & Arrangement",
    "objective": "Menyeleksi, memindahkan, mengatur ukuran dan urutan objek dengan mouse dan keyboard. Rotate & Flip.",
    "steps": [
      "Klik objek, Shift/Ctrl+klik untuk multi-select sesuai versi, drag, resize, arrow nudge, Bring Forward/Send Backward, Rotate/Flip."
    ],
    "practice": "Susun 3 bentuk tidak tumpang tindih dan ubah urutan satu objek.",
    "source": "tab ECC-02, baris 150."
  },
  {
    "id": "ECC-02.05.013",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Align, Distribute & Group",
    "objective": "Meratakan posisi, jarak dan mengelompokkan objek.",
    "steps": [
      "Pilih tiga shape, Align Middle/Top, Distribute Horizontally, Group Ctrl+G, Ungroup Ctrl+Shift+G."
    ],
    "practice": "Ratakkan tiga kartu dengan jarak seimbang, lalu grup.",
    "source": "tab ECC-02, baris 151."
  },
  {
    "id": "ECC-02.05.014",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Guides, Gridlines & Ruler",
    "objective": "Garis bantu untuk tata letak rapi.",
    "steps": [
      "View > Ruler, Gridlines, Guides",
      "drag guide dan sejajarkan objek",
      "hide guide untuk presentasi."
    ],
    "practice": "Susun dua objek sejajar menggunakan guides dan periksa jaraknya.",
    "source": "tab ECC-02, baris 152."
  },
  {
    "id": "ECC-02.05.015",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Table Management",
    "objective": "Membuat dan memformat tabel.",
    "steps": [
      "Insert > Table 3×4, isi header, Table Design style/shading, Layout insert row/column",
      "ubah lebar."
    ],
    "practice": "Buat tabel laporan 3 kolom 4 data terbaca.",
    "source": "tab ECC-02, baris 153."
  },
  {
    "id": "ECC-02.05.016",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Chart Management",
    "objective": "Grafik Column, Bar, Line dan Pie.",
    "steps": [
      "Insert > Chart, pilih Column",
      "isi data contoh di editor",
      "tunjuk Bar/Line/Pie untuk jenis perbandingan berbeda",
      "beri judul."
    ],
    "practice": "Buat satu grafik yang sesuai untuk tren atau kategori, label dan angka benar.",
    "source": "tab ECC-02, baris 154."
  },
  {
    "id": "ECC-02.05.017",
    "module": "ECC-02",
    "group": "02.05",
    "title": "SmartArt",
    "objective": "Diagram proses, struktur organisasi dan hubungan informasi.",
    "steps": [
      "Insert > SmartArt, pilih Process lalu isi tiga langkah",
      "tunjuk Hierarchy dan Relationship pada babak lain",
      "ubah style."
    ],
    "practice": "Buat diagram proses tiga langkah atau struktur 3 posisi fiktif.",
    "source": "tab ECC-02, baris 155."
  },
  {
    "id": "ECC-02.05.018",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Audio & Video Insertion",
    "objective": "Menyisipkan dan mengatur pemutaran audio dan video.",
    "steps": [
      "Insert > Audio/Video dari file lokal buatan sendiri/bebas izin",
      "Playback pilih start on click/automatically",
      "preview dan atur volume."
    ],
    "practice": "Masukkan satu klip video/suara latihan yang diizinkan dan uji playback tanpa musik berhak cipta.",
    "source": "tab ECC-02, baris 156."
  },
  {
    "id": "ECC-02.05.019",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Hyperlink & Action Buttons",
    "objective": "Tautan ke slide, dokumen dan website.",
    "steps": [
      "Pilih bentuk, Insert > Link ke slide 2",
      "Action button kembali ke slide awal",
      "tambah URL publik uji",
      "jalankan slide show untuk tes."
    ],
    "practice": "Buat dua tombol navigasi dan uji dari mode presentasi.",
    "source": "tab ECC-02, baris 157."
  },
  {
    "id": "ECC-02.05.020",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Slide Transition",
    "objective": "Efek perpindahan slide dan durasi.",
    "steps": [
      "Pilih slide 2, Transitions > Fade, atur duration",
      "preview, Apply to All bila perlu",
      "tunjuk None."
    ],
    "practice": "Terapkan Fade 0,5–1 detik pada slide tertentu dan preview.",
    "source": "tab ECC-02, baris 158."
  },
  {
    "id": "ECC-02.05.021",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Object Animation",
    "objective": "Animasi teks, gambar dan objek.",
    "steps": [
      "Pilih objek, Animations > Appear/Fade",
      "atur start On Click/With Previous serta duration",
      "preview."
    ],
    "practice": "Buat animasi masuk untuk dua objek dengan urutan yang jelas.",
    "source": "tab ECC-02, baris 159."
  },
  {
    "id": "ECC-02.05.022",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Animation Pane",
    "objective": "Urutan, waktu dan pemicu animasi.",
    "steps": [
      "Buka Animation Pane, drag urutan, atur Start/Delay/Duration dan contoh Trigger klik objek bila tersedia",
      "preview."
    ],
    "practice": "Atur 3 efek menjadi urutan 1–2–3 yang bisa diulang.",
    "source": "tab ECC-02, baris 160."
  },
  {
    "id": "ECC-02.05.023",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Slide Master",
    "objective": "Desain, logo, font dan elemen konsisten seluruh slide.",
    "steps": [
      "View > Slide Master, pilih master paling atas",
      "sisipkan logo placeholder dan font/theme, atur layout",
      "Close Master View",
      "cek semua slide terkait."
    ],
    "practice": "Tambahkan logo latihan di master dan pastikan tiga slide memakai layout tersebut.",
    "source": "tab ECC-02, baris 161."
  },
  {
    "id": "ECC-02.05.024",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Header, Footer & Slide Number",
    "objective": "Tanggal, footer dan nomor slide.",
    "steps": [
      "Insert > Header & Footer, pilih Date and time, Slide number, Footer",
      "Apply to All",
      "periksa opsi title slide",
      "jelaskan header tersedia pada Notes/Handouts."
    ],
    "practice": "Tampilkan nomor dan footer pada semua slide kecuali judul.",
    "source": "tab ECC-02, baris 162."
  },
  {
    "id": "ECC-02.05.025",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Speaker Notes",
    "objective": "Catatan pendukung presenter.",
    "steps": [
      "Klik Notes pane, ketik ringkasan 2 kalimat",
      "jalankan Presenter View simulasi dan tunjuk catatan tidak tampil pada layar penonton."
    ],
    "practice": "Buat catatan presenter berisi penjelasan tambahan pada 2 slide.",
    "source": "tab ECC-02, baris 163."
  },
  {
    "id": "ECC-02.05.026",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Slide Show & Presenter View",
    "objective": "Menjalankan presentasi, navigasi dan tampilan presenter. Custom Slide Show dan Loop Presentation.",
    "steps": [
      "F5/Shift+F5, panah navigasi, Esc",
      "Presenter View simulasi dengan catatan",
      "Slide Show > Custom Slide Show, Set Up Show loop jika diperlukan."
    ],
    "practice": "Jalankan dari slide 2, kembali awal, keluar; susun show uji dua slide.",
    "source": "tab ECC-02, baris 164."
  },
  {
    "id": "ECC-02.05.027",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Presentation Design Principles",
    "objective": "Hierarki, kontras, keterbacaan, keseimbangan dan konsistensi.",
    "steps": [
      "Sorot judul besar, kontras, jumlah poin, perataan dan ruang kosong",
      "kurangi teks padat",
      "bandingkan sebelum/sesudah."
    ],
    "practice": "Perbaiki satu slide padat menjadi satu pesan utama dengan teks dan angka terbaca.",
    "source": "tab ECC-02, baris 165."
  },
  {
    "id": "ECC-02.05.028",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Print & Handout Settings",
    "objective": "Mencetak slide, handout dan catatan.",
    "steps": [
      "File > Print, pilih Full Page Slides / Handouts 3 slides / Notes Pages",
      "pilih range, copies dan orientasi",
      "batalkan bila belum diizinkan."
    ],
    "practice": "Siapkan handout 3 slide per halaman dan cek preview.",
    "source": "tab ECC-02, baris 166."
  },
  {
    "id": "ECC-02.05.029",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Export Presentation",
    "objective": "Menyimpan PDF, PPSX dan video. Export Video.",
    "steps": [
      "File > Export/Create PDF",
      "Save As PPSX",
      "Export > Create a Video jika tersedia, atur kualitas/durasi",
      "buka hasil."
    ],
    "practice": "Simpan salinan PDF dan PPSX; jelaskan beda keduanya, uji ekspor video bila tersedia.",
    "source": "tab ECC-02, baris 167."
  },
  {
    "id": "ECC-02.05.030",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Basic Office Presentation",
    "objective": "Profil perusahaan, laporan kegiatan, rekap data dan materi rapat.",
    "steps": [
      "Buat judul, ringkasan KPI fiktif, grafik dan tindak lanjut",
      "terapkan theme, footer dan notes",
      "jalankan presentasi."
    ],
    "practice": "Buat laporan empat slide untuk rapat, total data cocok dan pesan ringkas.",
    "source": "tab ECC-02, baris 168."
  },
  {
    "id": "ECC-02.05.031",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Format Painter & Animation Painter",
    "objective": "Menyalin format objek dan efek animasi.",
    "steps": [
      "Klik Format Painter pada bentuk sumber lalu tujuan",
      "pilih objek dengan animasi, Animation Painter, klik objek lain dan preview."
    ],
    "practice": "Samakan format dua bentuk dan salin satu efek ke objek kedua.",
    "source": "tab ECC-02, baris 169."
  },
  {
    "id": "ECC-02.05.032",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Find & Replace",
    "objective": "Mencari dan mengganti teks serta jenis font dalam presentasi.",
    "steps": [
      "Home > Find/Replace, ganti 2026 jadi 2027 pada salinan",
      "Replace Fonts dari menu Replace bila tersedia",
      "periksa perubahan."
    ],
    "practice": "Ganti tahun dan samakan satu font pada deck latihan tanpa merusak layout.",
    "source": "tab ECC-02, baris 170."
  },
  {
    "id": "ECC-02.05.033",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Slide Section Management",
    "objective": "Mengelompokkan slide berdasarkan bagian atau topik presentasi.",
    "steps": [
      "Home > Section > Add Section, rename Pembukaan/Isi/Penutup",
      "collapse/expand",
      "pindahkan section bila perlu."
    ],
    "practice": "Kelompokkan 6 slide menjadi tiga section yang mudah dinavigasi.",
    "source": "tab ECC-02, baris 171."
  },
  {
    "id": "ECC-02.05.034",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Screenshot & Screen Recording",
    "objective": "Menyisipkan tangkapan layar dan rekaman aktivitas layar.",
    "steps": [
      "Insert > Screenshot pilih jendela/Screen Clipping",
      "Insert > Screen Recording, Select Area, Record, Stop",
      "simpan hanya aktivitas latihan."
    ],
    "practice": "Ambil screenshot kalkulator dan rekam 5 detik demonstrasi nonrahasia jika fitur ada.",
    "source": "tab ECC-02, baris 172."
  },
  {
    "id": "ECC-02.05.035",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Designer & Design Suggestions",
    "objective": "Menggunakan saran desain otomatis apabila tersedia pada versi PowerPoint yang digunakan.",
    "steps": [
      "Sorot Designer/Design Ideas bila tersedia",
      "tampilkan saran mockup, pilih satu yang memenuhi keterbacaan",
      "bandingkan isi tetap."
    ],
    "practice": "Evaluasi dua usulan desain; gunakan manual layout jika fitur tidak tersedia.",
    "source": "tab ECC-02, baris 173."
  },
  {
    "id": "ECC-02.05.036",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Selection Pane",
    "objective": "Mengelola objek bertumpuk, mengganti nama dan menyembunyikan objek.",
    "steps": [
      "Home > Arrange > Selection Pane",
      "klik nama objek, rename 'Kotak judul', hide/show mata, pindah urutan",
      "lihat objek tidak terhapus."
    ],
    "practice": "Identifikasi, namai dan sembunyikan satu objek, tampilkan kembali.",
    "source": "tab ECC-02, baris 174."
  },
  {
    "id": "ECC-02.05.037",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Presentation View Management",
    "objective": "Menggunakan Normal View, Slide Sorter, Reading View, Outline View dan Zoom.",
    "steps": [
      "View > Normal, Slide Sorter, Reading View, Outline View",
      "ubah Zoom",
      "tunjuk tujuan masing-masing."
    ],
    "practice": "Urutkan slide lewat Sorter, lihat Outline dan kembali Normal.",
    "source": "tab ECC-02, baris 175."
  },
  {
    "id": "ECC-02.05.038",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Rehearse Timings",
    "objective": "Melatih dan mengatur durasi penyampaian setiap slide.",
    "steps": [
      "Slide Show > Rehearse Timings",
      "maju slide, lihat timer, Pause/Resume dan simpan timing pada salinan jika diperlukan."
    ],
    "practice": "Latih 3 slide, catat waktu dan bandingkan dengan target guru.",
    "source": "tab ECC-02, baris 176."
  },
  {
    "id": "ECC-02.05.039",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Record Slide Show",
    "objective": "Merekam presentasi dengan narasi, kamera dan pengaturan waktu.",
    "steps": [
      "Record/Record Slide Show",
      "pilih From Beginning atau Current Slide",
      "tampilkan mic/camera off/on dalam simulasi",
      "Stop, review dan simpan salinan."
    ],
    "practice": "Rekam narasi 10 detik hanya dengan izin guru tanpa merekam pihak lain.",
    "source": "tab ECC-02, baris 177."
  },
  {
    "id": "ECC-02.05.040",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Comments & Language Tools",
    "objective": "Memberikan komentar, memeriksa ejaan dan menerjemahkan teks.",
    "steps": [
      "Review > New Comment, tulis dummy, resolve",
      "Spelling, pilih saran yang tepat",
      "Translate teks nonrahasia bila tersedia."
    ],
    "practice": "Tambahkan komentar uji, perbaiki dua typo dan tinjau terjemahan satu frasa.",
    "source": "tab ECC-02, baris 178."
  },
  {
    "id": "ECC-02.05.041",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Presentation Protection",
    "objective": "Melindungi presentasi menggunakan password dan pembatasan pengeditan yang tersedia.",
    "steps": [
      "File > Info > Protect Presentation",
      "tunjuk Mark as Final (bukan keamanan kuat), password encryption bila tersedia",
      "uji pada salinan dummy."
    ],
    "practice": "Bedakan pembatasan edit dan sandi buka; lindungi salinan latihan dan pastikan bisa dibuka.",
    "source": "tab ECC-02, baris 179."
  },
  {
    "id": "ECC-02.05.042",
    "module": "ECC-02",
    "group": "02.05",
    "title": "Compress Media & Pictures",
    "objective": "Mengurangi ukuran gambar, audio dan video dalam presentasi.",
    "steps": [
      "Pilih gambar, Picture Format > Compress Pictures, pilih resolusi dan preview",
      "File > Info > Compress Media bila tersedia",
      "bandingkan ukuran sebelum/sesudah."
    ],
    "practice": "Kompres salinan presentasi dan catat pengurangan ukuran tanpa mengorbankan keterbacaan.",
    "source": "tab ECC-02, baris 180."
  }
];
