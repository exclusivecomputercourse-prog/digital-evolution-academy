import { QuizQuestion } from '../types/lms';

/**
 * Bank Soal Kuis Evaluasi Level 4–10 (15 soal per level = 105 soal).
 * Diselaraskan 100% dengan silabus resmi IDS Lab Tahun 2 & Tahun 3 (M49–M144).
 */
export const ADVANCED_LEVEL_QUIZZES: Record<number, QuizQuestion[]> = {
  4: [
    {
      id: 'l4-q1',
      relatedTask: 'L4–P49 · Data Cleaning & TRIM/PROPER',
      question:
        'Kolom Nama Pelanggan berisi data kotor seperti `"  andi   pratama  "` dengan spasi berlebih dan huruf kecil semua. Kombinasi rumus paling tepat untuk merapikannya otomatis menjadi `"Andi Pratama"` adalah...',
      options: [
        '=PROPER(TRIM(A2))',
        '=UPPER(CLEAN(A2))',
        '=LEFT(A2, 5)',
        '=COUNTIF(A2, "Andi")',
      ],
      correctIndex: 0,
      explanation:
        '=TRIM() menghapus spasi berlebih di awal, tengah, dan akhir teks, lalu =PROPER() mengubah huruf awal tiap kata menjadi kapital.',
    },
    {
      id: 'l4-q2',
      relatedTask: 'L4–P49 · Fungsi CLEAN vs TRIM',
      question:
        'Saat mengimpor data dari aplikasi luar, sering ikut terbawa karakter baris tak terlihat (*non-printable character*) yang mengacaukan pencocokan rumus. Fungsi pembersih khusus karakter tersebut adalah...',
      options: ['=CLEAN(A2)', '=SUM(A2)', '=LOWER(A2)', '=NOW()'],
      correctIndex: 0,
      explanation:
        '=CLEAN() menghapus karakter non-cetak (kode ASCII 0–31) hasil salinan web atau sistem luar yang tidak terhapus oleh TRIM biasa.',
    },
    {
      id: 'l4-q3',
      relatedTask: 'L4–P50 · SPLIT & Text to Columns',
      question:
        'Sel `A2` berisi data gabungan `"SKU-014 | Keyboard Mechanical | 350000"`. Jika ingin memecahnya otomatis menjadi 3 kolom terpisah memakai rumus Google Sheets, penulisannya adalah...',
      options: [
        '=SPLIT(A2, "|")',
        '=JOIN("|", A2)',
        '=LEN(A2)',
        '=FIND("|", A2)',
      ],
      correctIndex: 0,
      explanation:
        '=SPLIT(teks, pemisah) memecah satu sel berisi teks terstruktur menjadi beberapa kolom berdasarkan tanda pemisahnya.',
    },
    {
      id: 'l4-q4',
      relatedTask: 'L4–P51 · Ekstraksi Tanggal & DATEDIF',
      question:
        'Untuk mengelompokkan puluhan tanggal transaksi (`B2:B100`) menjadi laporan bulanan di tabel analitik serta menghitung lama kerja karyawan hingga hari ini, pasangan rumus yang dipakai adalah...',
      options: [
        '=YEAR(B2), =MONTH(B2), =TEXT(B2,"mmm-yyyy"), dan =DATEDIF(TglMasuk, TODAY(), "Y")',
        '=TRIM(B2) dan =UPPER(B2)',
        '=AVERAGE(B2) dan =MIN(B2)',
        '=VLOOKUP(TODAY(), B2, 1, TRUE)',
      ],
      correctIndex: 0,
      explanation:
        'Fungsi YEAR/MONTH/TEXT mengekstrak periode tanggal transaksi, sedangkan DATEDIF menghitung selisih tahun/bulan/hari terhadap tanggal hari ini.',
    },
    {
      id: 'l4-q5',
      relatedTask: 'L4–P52 · Conditional Formatting',
      question:
        'Manajer ingin seluruh baris cabang yang omzetnya di bawah target (`< 5000000`) langsung menyala merah muda, sedangkan baris tertinggi berwarna hijau. Fitur Google Sheets paling tepat adalah...',
      options: [
        'Format → Conditional formatting (aturan nilai & skala warna otomatis)',
        'File → Page setup',
        'Tools → Spelling',
        'Insert → Special characters',
      ],
      correctIndex: 0,
      explanation:
        'Conditional formatting mewarnai sel atau seluruh baris secara dinamis mengikuti perubahan nilai angka di dalamnya.',
    },
    {
      id: 'l4-q6',
      relatedTask: 'L4–P53 · Pivot Table Multi-Dimensi',
      question:
        'Pada panel **Pivot table editor**, jika ingin melihat baris berisi *Kategori Produk*, kolom berisi *Bulan*, dan isi tengah menjumlahkan *Total Omzet*, penempatan yang benar adalah...',
      options: [
        'Rows: Kategori Produk · Columns: Bulan · Values: Total Omzet (SUM)',
        'Rows: Total Omzet · Columns: Kategori Produk · Filters: Bulan',
        'Values: Kategori Produk · Filters: Total Omzet',
        'Masukkan semua kolom sekaligus ke Filters',
      ],
      correctIndex: 0,
      explanation:
        'Rows menyusun pengelompokan vertikal, Columns menyusun perbandingan horizontal per periode, dan Values menghitung agregasi angkanya.',
    },
    {
      id: 'l4-q7',
      relatedTask: 'L4–P54 · Calculated Field & Persentase',
      question:
        'Dalam Pivot Table profitabilitas produk, mengapa kita menambahkan **Calculated Field** (`=Omzet - Modal`) alih-alih mengetik rumus sel manual di samping Pivot Table?',
      options: [
        'Karena Calculated Field otomatis mengikuti penyaringan (filter), urutan ulang, dan penambahan data Pivot Table tanpa bergeser salah baris',
        'Karena Google Sheets melarang tanda minus di sel biasa',
        'Supaya kolom modal terhapus permanen',
        'Agar ukuran angka berubah menjadi nol',
      ],
      correctIndex: 0,
      explanation:
        'Calculated Field menjadi bagian internal Pivot Table sehingga ikut berubah dinamis saat baris Pivot bertambah atau difilter.',
    },
    {
      id: 'l4-q8',
      relatedTask: 'L4–P55 · Pemilihan Grafik Bisnis',
      question:
        'Untuk memperlihatkan *tren kenaikan penjualan selama 12 bulan berturut-turut* vs *perbandingan pangsa pasar antar 4 kategori produk*, pilihan grafik paling komunikatif adalah...',
      options: [
        'Line Chart (grafik garis) untuk tren 12 bulan, dan Bar/Column Chart untuk membandingkan kategori',
        'Pie Chart 25 potongan untuk tren harian',
        'Tabel teks polos 200 baris tanpa grafik',
        'Scatter plot acak untuk judul laporan',
      ],
      correctIndex: 0,
      explanation:
        'Line Chart paling efektif menampilkan pergerakan antar waktu, sedangkan Bar/Column Chart memudahkan mata membandingkan besaran antar kategori.',
    },
    {
      id: 'l4-q9',
      relatedTask: 'L4–P56 · Dashboard & Slicer Interaktif',
      question:
        'Fungsi komponen **Slicer** (`Data → Add a slicer`) yang dipasang di bagian atas sheet Dashboard KPI adalah...',
      options: [
        'Membuat tombol filter interaktif sehingga seluruh Pivot Table dan grafik Dashboard ikut tersaring serentak sesuai cabang atau bulan yang diklik',
        'Memotong setengah ukuran kertas cetak PDF',
        'Menghapus rumus XLOOKUP dari sheet Master',
        'Mengubah warna ikon Google Drive',
      ],
      correctIndex: 0,
      explanation:
        'Slicer memberi pengalaman filter satu-klik pada Dashboard tanpa harus masuk ke menu Filter di tiap tabel.',
    },
    {
      id: 'l4-q10',
      relatedTask: 'L4–P56 · Scorecard KPI Chart',
      question:
        'Pada Google Sheets, jenis grafik khusus yang dipakai untuk menampilkan satu angka ringkasan besar seperti `"Total Omzet Bulan Ini: Rp 48.500.000"` di atas Dashboard adalah...',
      options: ['Scorecard chart', 'Waterfall chart', 'Histogram', 'Geo chart'],
      correctIndex: 0,
      explanation:
        'Scorecard chart menonjolkan satu metrik KPI utama agar langsung terbaca dalam hitungan detik oleh pengambil keputusan.',
    },
    {
      id: 'l4-q11',
      relatedTask: 'L4–P57 · XLOOKUP & INDEX-MATCH',
      question:
        'Di tabel Master, `Nama Cabang` ada di kolom **A** dan `Kode Cabang` ada di kolom **C**. Mengapa `VLOOKUP` langsung gagal mencari memakai `Kode Cabang`, dan bagaimana solusinya?',
      options: [
        'Karena VLOOKUP hanya bisa membaca ke sebelah kanan kunci; gunakan =XLOOKUP(C2, Master!C:C, Master!A:A, "Tidak Ada") atau =INDEX(Master!A:A, MATCH(C2, Master!C:C, 0))',
        'Karena nama cabang tidak boleh mengandung huruf vokal',
        'Ubah semua angka menjadi spasi ganda',
        'Matikan fitur Lookup dan ketik manual satu per satu',
      ],
      correctIndex: 0,
      explanation:
        'XLOOKUP dan INDEX+MATCH dapat menarik data dari kolom di sebelah kiri maupun kanan kunci pencarian secara fleksibel.',
    },
    {
      id: 'l4-q12',
      relatedTask: 'L4–P58 · Fungsi QUERY Bergaya SQL',
      question:
        'Pada rumus `=QUERY(Data!A1:E100, "SELECT B, SUM(E) WHERE D = \'Lunas\' GROUP BY B ORDER BY SUM(E) DESC", 1)`, apa arti klausa **`ORDER BY SUM(E) DESC`** dan angka **`1`** di akhir?',
      options: [
        'Mengurutkan total omzet kategori lunas dari yang terbesar ke terkecil, serta menyatakan 1 baris paling atas adalah Header',
        'Menghapus seluruh baris yang tidak lunas dan menyisakan 1 baris kosong',
        'Mengubah semua huruf di kolom B menjadi angka 1',
        'Menjumlahkan kolom A sebanyak 1 kali saja secara acak',
      ],
      correctIndex: 0,
      explanation:
        'ORDER BY ... DESC mengurutkan peringkat tertinggi ke terendah, sedangkan argumen terakhir `1` memberi tahu QUERY bahwa baris 1 adalah judul kolom.',
    },
    {
      id: 'l4-q13',
      relatedTask: 'L4–P59 · Analisis Penjualan & Insight',
      question:
        'Setelah Dashboard menampilkan bahwa Kategori A memiliki *jumlah transaksi terbanyak* tetapi *laba bersih terendah*, kesimpulan analitik (insight) bisnis yang paling tepat adalah...',
      options: [
        'Volume laris tidak otomatis berarti untung besar; tinjau ulang margin harga jual, diskon, atau biaya modal pada Kategori A',
        'Data Kategori A pasti error dan harus dihapus dari laporan',
        'Sembunyikan grafik laba agar rapat terlihat aman',
        'Hentikan pencatatan transaksi mulai bulan depan',
      ],
      correctIndex: 0,
      explanation:
        'Analitik bisnis membaca hubungan antar metrik (volume vs margin laba) untuk menghasilkan rekomendasi tindakan yang konkret.',
    },
    {
      id: 'l4-q14',
      relatedTask: 'L4–P60 · Standar Mengetik & Export Evaluasi',
      question:
        'Salah satu syarat kelulusan Level 4 selain Dashboard & Kuis adalah uji mengetik 10 jari dengan target kecepatan dan praktik arsitektur sheet yang bersih, yaitu...',
      options: [
        'Target mengetik minimal 25 WPM serta memisahkan sheet Data Mentah, Data Bersih, Pivot/Analisis, dan Dashboard secara rapi',
        'Cukup 5 WPM dengan 1 jari dan mencampur seluruh rumus acak di 1 sheet tanpa header',
        'Menghapus Data Mentah setelah Pivot dibuat',
        'Mengetik manual seluruh angka total tanpa rumus SUM atau QUERY',
      ],
      correctIndex: 0,
      explanation:
        'Pemisahan sheet sumber vs olahan vs Dashboard menjaga integritas analitik, dan Level 4 menargetkan kecepatan mengetik minimal 25 WPM.',
    },
    {
      id: 'l4-q15',
      relatedTask: 'Project L4 · Executive Operational Dashboard',
      question:
        'Pada Project Lanjutan Level 4 (*Executive Operational & Finance Dashboard*), alur kerja profesional dari awal hingga selesai adalah...',
      options: [
        'Bersihkan 50+ baris data kotor (TRIM/PROPER/SPLIT) → Validasi Lookup → Bangun Pivot Table & Calculated Field → Rangkai Scorecard, Grafik & Slicer 1 halaman',
        'Buat grafik dulu dari data kosong → isi angka perkiraan → hapus Slicer',
        'Cukup buat cover judul tanpa tabel transaksi maupun Pivot',
        'Salin screenshot dashboard orang lain tanpa mengolah dataset',
      ],
      correctIndex: 0,
      explanation:
        'Dashboard terpercaya selalu berawal dari data bersih agar Pivot Table, XLOOKUP/QUERY, dan Slicer menampilkan angka yang akurat.',
    },
  ],

  5: [
    {
      id: 'l5-q1',
      relatedTask: 'L5–P61 · Cara Kerja AI Generatif',
      question:
        'Mengapa model AI generatif seperti Gemini terkadang dapat mengarang fakta atau angka statistik yang tampak meyakinkan (*hallucination*)?',
      options: [
        'Karena AI bekerja dengan memprediksi probabilitas pola kata berikutnya dari data latihnya, bukan mengecek kebenaran fakta di dunia nyata secara otomatis',
        'Karena komputer sedang kehabisan baterai CMOS',
        'Karena AI terhubung ke kalkulator rusak',
        'Karena pengguna memakai tema warna gelap (Dark Mode)',
      ],
      correctIndex: 0,
      explanation:
        'AI generatif menghasilkan teks berbasis pola probabilitas bahasa, sehingga manusia wajib menjadi verifikator kebenaran isi.',
    },
    {
      id: 'l5-q2',
      relatedTask: 'L5–P62 · Kerangka Prompt RCTF',
      question:
        'Dalam metode penyusunan prompt **RCTF** (Role, Context, Task, Format), fungsi bagian **`Context`** dan **`Format`** adalah...',
      options: [
        'Context memberi latar belakang situasi/audiens nyata agar relevan, sedangkan Format mengunci bentuk output (misalnya tabel 4 kolom atau checklist maksimal 150 kata)',
        'Context berisi sandi Gmail siswa, sedangkan Format adalah merek laptop',
        'Context dan Format hanya dipakai untuk menggambar foto',
        'Keduanya diisi dengan 1 kata singkat agar AI menebak sendiri',
      ],
      correctIndex: 0,
      explanation:
        'Context mencegah jawaban AI terlalu umum, sementara Format memastikan hasilnya langsung rapi dan siap pakai.',
    },
    {
      id: 'l5-q3',
      relatedTask: 'L5–P62 · Perbandingan Prompt Buruk vs RCTF',
      question:
        'Manakah contoh prompt yang sudah memenuhi seluruh unsur **R-C-T-F** secara lengkap?',
      options: [
        '"Bertindaklah sebagai Analis Operasional Lab (R). Berikut rekap absensi 30 siswa bulan ini yang tingkat kehadirannya turun di sore hari (C). Analisis 3 penyebab paling masuk akal dan usulkan jadwal solusi (T). Sajikan dalam tabel 3 kolom & poin maksimal 120 kata (F)."',
        '"Tolong buatkan jadwal bagus sekarang juga."',
        '"Analisis data lab."',
        '"Cari jawaban ujian paling cepat tanpa penjelasan."',
      ],
      correctIndex: 0,
      explanation:
        'Prompt pertama menetapkan Peran, Konteks kondisi data, Tugas analisis spesifik, serta Format output tabel & batas panjang.',
    },
    {
      id: 'l5-q4',
      relatedTask: 'L5–P63 · AI Pendamping Penulisan Docs',
      question:
        'Saat memakai AI untuk membantu menyusun laporan kegiatan atau surat resmi di Google Docs, prinsip kolaborasi yang paling etis dan efektif adalah...',
      options: [
        'Gunakan AI untuk menyusun kerangka awal, merapikan tata bahasa (*proofreading*), dan variasi kalimat, lalu tinjau & lengkapi dengan fakta riil karya sendiri',
        'Salin mentah seluruh jawaban AI termasuk teks kurung siku `[Nama Kota Anda]` tanpa dibaca',
        'Minta AI menulis pengalaman fiktif padahal kegiatan tidak pernah dilakukan',
        'Hapus seluruh bagian hasil observasi asli diganti karangan AI',
      ],
      correctIndex: 0,
      explanation:
        'AI berperan sebagai asisten penyusun dan editor; data nyata dan akuntabilitas isi tetap berada di tangan penulis.',
    },
    {
      id: 'l5-q5',
      relatedTask: 'L5–P64 · AI untuk Rumus Google Sheets',
      question:
        'Ketika meminta AI membuatkan rumus Google Sheets seperti `=SUMIFS` atau `=QUERY`, detail terpenting yang wajib disertakan di prompt agar rumusnya langsung jalan adalah...',
      options: [
        'Nama setiap sheet, rentang kolom/sel persis (misal Kolom B=Kategori, Kolom E=Omzet), syarat kondisi, serta aturan pemisah Locale (`;` atau `,`)',
        'Warna tema tab browser yang sedang aktif',
        'Password akun Google pemilik file',
        'Minta rumus terpanjang walau tidak tahu arti tiap kolomnya',
      ],
      correctIndex: 0,
      explanation:
        'Spesifikasi posisi sel dan Locale memungkinkan AI menulis rumus tepat sasaran tanpa banyak Formula Parse Error.',
    },
    {
      id: 'l5-q6',
      relatedTask: 'L5–P65 · AI untuk Data Storytelling',
      question:
        'Agar AI tidak berhalusinasi saat diminta menulis narasi kesimpulan (*data storytelling*) dari laporan penjualan, langkah paling aman sebelum mem-prompt adalah...',
      options: [
        'Tempelkan angka ringkasan asli yang sudah dihitung terverifikasi (misal dari Pivot Table) dan instruksikan AI agar HANYA merujuk angka yang diberikan',
        'Suruh AI mengarang sendiri angka penjualan bulan lalu',
        'Kirim screenshot buram tanpa angka sama sekali',
        'Biarkan AI menebak omzet dari nama perusahaan saja',
      ],
      correctIndex: 0,
      explanation:
        'Membatasi konteks (*grounding*) pada angka ringkasan terverifikasi menekan risiko halusinasi statistik.',
    },
    {
      id: 'l5-q7',
      relatedTask: 'L5–P66 · Alur Prompt Bertahap (Multi-Step)',
      question:
        'Mengapa teknik **Prompt Chaining (Multi-Step Workflow)** untuk tugas kompleks lebih baik dibanding satu prompt raksasa sekaligus?',
      options: [
        'Karena tiap tahap (1. Rangkum masalah → 2. Pilih solusi → 3. Susun tabel rencana) bisa diperiksa dan dikoreksi sebelum lanjut ke tahap berikutnya',
        'Karena AI hanya bisa membaca 5 huruf per hari',
        'Agar file dokumen terhapus otomatis',
        'Supaya jawaban tahap akhir tidak nyambung dengan tahap awal',
      ],
      correctIndex: 0,
      explanation:
        'Prompt bertahap menjaga kontrol kualitas manusia di setiap pos pemeriksaan sehingga output akhir jauh lebih akurat.',
    },
    {
      id: 'l5-q8',
      relatedTask: 'L5–P67 · Protokol Fact-Checking',
      question:
        'Dalam tabel **Audit Verifikasi Fakta**, kamu mendapati AI menyebut sebuah aturan undang-undang tahun 2024 dengan nomor pasal lengkap. Tindakan verifikasi paling tepat adalah...',
      options: [
        'Cari teks resmi peraturan tersebut di portal pemerintah/sumber primer tepercaya; jika nomor pasal berbeda atau fiktif, koreksi lalu catat di jurnal audit',
        'Langsung percaya karena format nomor pasalnya terlihat rapi',
        'Tanyakan ulang pertanyaan sama ke AI yang sama sebagai sumber pembanding tunggal',
        'Hapus catatan sumber agar tidak ada yang memeriksa',
      ],
      correctIndex: 0,
      explanation:
        'AI sering mengarang sitasi, tanggal, atau nomor aturan secara meyakinkan; cek selalu ke sumber primer resmi.',
    },
    {
      id: 'l5-q9',
      relatedTask: 'L5–P68 · Keamanan Digital & Privasi AI',
      question:
        'Manakah informasi berikut yang **WAJIB disamarkan atau tidak boleh diunggah** saat berkonsultasi dengan layanan AI publik?',
      options: [
        'Data pribadi sensitif seperti NIK, foto KTP/Kartu Keluarga, alamat rumah lengkap siswa, nomor rekening, dan kata sandi akun',
        'Contoh kalimat bahasa Inggris untuk latihan percakapan',
        'Struktur kolom tabel penjualan fiktif buatan sendiri',
        'Daftar topik materi presentasi kelas',
      ],
      correctIndex: 0,
      explanation:
        'Prinsip minimalisasi data melindungi identitas pribadi dan kerahasiaan data klien dari risiko paparan di layanan AI.',
    },
    {
      id: 'l5-q10',
      relatedTask: 'L5–P68 · Deteksi Phishing & Deepfake',
      question:
        'Sekarang penipu memakai AI untuk meniru suara guru atau kepala sekolah (*voice cloning / deepfake*) meminta transfer mendadak. Verifikasi paling aman adalah...',
      options: [
        'Tutup panggilan, lalu hubungi langsung nomor telepon resmi sekolah atau konfirmasi tatap muka / saluran resmi terpisah',
        'Langsung transfer karena suaranya mirip 99%',
        'Kirim kode OTP ke pengirim pesan tersebut',
        'Bagikan ulang pesan mencurigakan itu ke semua grup agar diklik',
      ],
      correctIndex: 0,
      explanation:
        'Out-of-band verification lewat jalur resmi terpisah mematahkan rekayasa sosial berbasis suara atau video palsu AI.',
    },
    {
      id: 'l5-q11',
      relatedTask: 'L5–P69 · Template Prompt & Custom Gems',
      question:
        'Jika setiap minggu kita harus mengecek draf pengumuman agar baku, ramah orang tua, dan bebas salah ketik, cara paling efisien adalah...',
      options: [
        'Menyimpan satu **Template Prompt Reusable / Custom Gem** berisi aturan gaya bahasa, peran, dan format cek tetap yang tinggal diisi naskah baru',
        'Mengetik ulang instruksi panjang dari nol setiap kali membuka chat',
        'Mengubah format teks menjadi gambar buram',
        'Menghapus seluruh riwayat template kerja',
      ],
      correctIndex: 0,
      explanation:
        'Template prompt terstandar menjaga konsistensi mutu hasil kerja tim sekaligus menghemat waktu penulisan instruksi.',
    },
    {
      id: 'l5-q12',
      relatedTask: 'L5–P70 · Hak Cipta & Sitasi Karya',
      question:
        'Ketika menggunakan gambar ilustratif buatan AI atau kutipan riset dalam laporan proyek kelas, praktik literasi digital yang benar adalah...',
      options: [
        'Mencantumkan sumber rujukan asli untuk data/kutipan serta menandai keterangan aset ilustrasi atau bantuan alat AI secara jujur',
        'Mengklaim data survei resmi pemerintah sebagai hasil temuan pribadi tanpa sumber',
        'Menghapus seluruh daftar pustaka agar terlihat ringkas',
        'Mengambil foto berhak cipta berwatermark lalu memotong watermark-nya',
      ],
      correctIndex: 0,
      explanation:
        'Transparansi sumber dan penghormatan hak cipta adalah inti etika akademik dan profesional di era AI.',
    },
    {
      id: 'l5-q13',
      relatedTask: 'L5–P71 · Proyek Mini Kolaborasi AI',
      question:
        'Dalam proses pengerjaan laporan analisis berbasis AI, mengapa kita wajib menyimpan **Log Iterasi Prompt** (Prompt V1 → Perbaikan V2)?',
      options: [
        'Untuk menunjukkan jejak berpikir kritis bagaimana siswa memperbaiki instruksi yang kurang tepat hingga memperoleh output terukur',
        'Agar ukuran file dokumen menjadi sangat berat',
        'Karena Google Docs tidak mengizinkan dokumen di bawah 20 halaman',
        'Untuk menyembunyikan hasil fakta akhir',
      ],
      correctIndex: 0,
      explanation:
        'Log iterasi membuktikan kemampuan *prompt engineering* dan evaluasi hasil, bukan sekadar salin-tempel sekali klik.',
    },
    {
      id: 'l5-q14',
      relatedTask: 'L5–P72 · Evaluasi Literasi AI Level 5',
      question:
        'Saat AI memberi rumus `=SUMIFS(...)` dengan pemisah koma (`,`), lalu muncul `#ERROR!` di Google Sheets Locale Indonesia, langkah troubleshooting mandiri yang benar adalah...',
      options: [
        'Memeriksa pengaturan Locale Sheet lalu mengganti koma pemisah argumen menjadi titik koma (`;`) dan menguji ulang 2 baris hitung manual',
        'Menghapus seluruh spreadsheet dan berganti kertas biasa',
        'Memaksa AI mengulang rumus yang sama 10 kali tanpa menjelaskan error-nya',
        'Menonaktifkan internet saat membuka rumus',
      ],
      correctIndex: 0,
      explanation:
        'Memahami penyebab error lokal (`;` vs `,`) dan memvalidasi manual memastikan kendali tetap di tangan pengguna.',
    },
    {
      id: 'l5-q15',
      relatedTask: 'Project L5 · Laporan AI & Audit Fakta',
      question:
        'Tiga dokumen/bagian bukti utama yang wajib ada pada Project Lanjutan Level 5 (*Laporan Analisis Data Berbantuan AI & Audit Fakta*) adalah...',
      options: [
        'Log Iterasi Prompt RCTF + Checklist Audit Fact-Checking (Klaim AI vs Sumber Asli) + Laporan Final Google Docs bebas halusinasi',
        'Hanya 1 kalimat chat tanpa verifikasi sumber',
        'Kumpulan tautan acak tanpa penjelasan konteks data',
        'Screenshot halaman login tanpa dokumen hasil analisis',
      ],
      correctIndex: 0,
      explanation:
        'Ketiga bagian membuktikan alur utuh kolaborasi AI yang produktif sekaligus bertanggung jawab.',
    },
  ],

  6: [
    {
      id: 'l6-q1',
      relatedTask: 'L6–P73 · Prinsip Desain C-R-A-P',
      question:
        'Kepanjangan empat prinsip tata letak desain visual profesional **C-R-A-P** adalah...',
      options: [
        'Contrast, Repetition, Alignment, dan Proximity',
        'Color, Resolution, Animation, dan Print',
        'Create, Resize, Archive, dan Publish',
        'Center, Rotate, Adjust, dan Paste',
      ],
      correctIndex: 0,
      explanation:
        'Contrast menciptakan fokus, Repetition menjaga konsistensi, Alignment merapikan garis grid, dan Proximity mengelompokkan elemen terkait.',
    },
    {
      id: 'l6-q2',
      relatedTask: 'L6–P73 · Alignment & Proximity',
      question:
        'Sebuah poster berisi judul acara, tanggal, lokasi, dan 3 ikon yang jaraknya berantakan dan diletakkan sembarangan tanpa garis sejajar. Prinsip C-R-A-P mana yang paling dilanggar?',
      options: [
        'Alignment (kesejajaran garis grid) dan Proximity (kedekatan pengelompokan informasi terkait)',
        'Repetition jumlah halaman saja',
        'Ukuran file PDF',
        'Kecepatan mengetik WPM',
      ],
      correctIndex: 0,
      explanation:
        'Elemen yang berhubungan (misal ikon lokasi + alamat) harus didekatkan (*Proximity*) dan disejajarkan pada garis grid (*Alignment*).',
    },
    {
      id: 'l6-q3',
      relatedTask: 'L6–P74 · Tipografi & Hierarki Visual',
      question:
        'Dalam desain poster dan slide profesional, batas aman jumlah keluarga font (typeface) dan aturan hierarki ukuran agar pembaca menangkap pesan inti dalam 3 detik adalah...',
      options: [
        'Maksimal 2 keluarga font serasi (1 Display/Heading tegas + 1 Body bersih) dengan selisih ukuran mencolok antara Headline, Subjudul, dan Isi',
        'Memakai 6 jenis font hias sambung yang berbeda di satu slide',
        'Menyamakan ukuran judul dan catatan kaki menjadi 12 pt semua',
        'Menulis seluruh paragraf memakai huruf kapital semua (*ALL CAPS*)',
      ],
      correctIndex: 0,
      explanation:
        'Kontras ukuran yang jelas dan maksimal 2 pasangan font membangun hierarki baca yang cepat tanpa terlihat kacau.',
    },
    {
      id: 'l6-q4',
      relatedTask: 'L6–P75 · Psikologi Warna & Aturan 60-30-10',
      question:
        'Penerapan aturan proporsi warna **60-30-10** serta aksesibilitas kontras teks yang benar pada desain slide atau poster adalah...',
      options: [
        '60% latar netral bersih, 30% kartu/panel pendukung, 10% warna aksen penekanan (tombol/angka penting) dengan kontras teks tinggi',
        'Memakai warna neon kuning teks di atas latar putih bersih',
        'Mengisi 100% latar dengan pola foto ramai di bawah paragraf kecil',
        'Mengganti palet warna berbeda di setiap halaman slide',
      ],
      correctIndex: 0,
      explanation:
        '60-30-10 mencegah mata lelah akibat terlalu banyak warna kuat, sementara kontras teks-latar menjamin keterbacaan.',
    },
    {
      id: 'l6-q5',
      relatedTask: 'L6–P76 · Perancangan Infografis Data',
      question:
        'Saat mengubah tabel angka laporan menjadi sebuah **Infografis Data**, prinsip penyajian visual terbaik adalah...',
      options: [
        'Pilih 3–5 angka paling berdampak, pasangkan ikon/grafik ringkas dan alur baca nomor urut yang jelas (*Visual Flow*)',
        'Tempel seluruh tabel 100 baris mentah berfont ukuran 7 pt ke dalam poster',
        'Hilangkan satuan angka (%, Rp, orang) supaya grafik tampak kosong',
        'Acak urutan langkah dari kanan bawah ke kiri atas',
      ],
      correctIndex: 0,
      explanation:
        'Infografis menyaring data padat menjadi cerita visual ringkas dengan alur pandang yang intuitif.',
    },
    {
      id: 'l6-q6',
      relatedTask: 'L6–P77 · Storytelling Deck Presentasi',
      question:
        'Mengapa slide presentasi kerja (*Pitch Deck*) sebaiknya membatasi **1 gagasan inti per slide** dengan poin singkat (bukan paragraf panjang)?',
      options: [
        'Agar audiens memindai poin kunci dalam 3 detik lalu fokus mendengarkan penjelasan pembicara, bukan sibuk membaca tembok teks',
        'Karena Google Slides akan error jika mengetik lebih dari 2 kalimat',
        'Supaya jumlah slide menjadi 60 halaman berulang',
        'Agar presentasi selesai dalam 5 detik tanpa bicara',
      ],
      correctIndex: 0,
      explanation:
        'Slide adalah penguat visual pembicara (*billboard*), bukan pengganti naskah dokumen laporan.',
    },
    {
      id: 'l6-q7',
      relatedTask: 'L6–P78 · Layout Grid & Whitespace',
      question:
        'Apa fungsi utama memberi ruang kosong (*Whitespace / Negative Space*) yang cukup serta mengaktifkan *Show Rulers & Guides* saat mendesain di Canva atau Slides?',
      options: [
        'Memberi ruang napas visual agar elemen penting menonjol dan memastikan seluruh kartu sejajar konsisten dengan margin aman',
        'Karena pembuat desain kehabisan bahan gambar',
        'Untuk menyembunyikan judul utama di luar kanvas',
        'Supaya cetakan terpotong di pinggir kertas',
      ],
      correctIndex: 0,
      explanation:
        'Whitespace meningkatkan kejelasan hingga 30% lebih nyaman dibaca, sedangkan grid/guides mengunci konsistensi margin.',
    },
    {
      id: 'l6-q8',
      relatedTask: 'L6–P79 · Konsistensi Brand Kit & Aset',
      question:
        'Kamu mendesain 1 poster A4, 1 slide presentasi 16:9, dan 1 kartu profil tim untuk proyek yang sama. Agar ketiganya langsung dikenali sebagai satu kesatuan merek (*Brand Identity*), wajib menjaga konsistensi...',
      options: [
        'Kode warna Hex palet utama, pasangan font, penempatan logo, dan gaya ilustrasi/ikon (misal seluruh ikon memakai gaya outline atau flat seragam)',
        'Mengganti tema warna setiap berganti format gambar',
        'Mencampur ikon 3D, sketsa pensil, dan foto hitam-putih acak di satu kartu',
        'Menghilangkan logo di semua media',
      ],
      correctIndex: 0,
      explanation:
        'Repetition pada palet Hex, font, logo, dan gaya ikon menciptakan identitas merek yang kredibel dan profesional.',
    },
    {
      id: 'l6-q9',
      relatedTask: 'L6–P80 · Media Edukasi vs Promosi',
      question:
        'Perbedaan penekanan tata letak paling jelas antara poster **Promosi Produk** dan poster **Edukasi Prosedur** adalah...',
      options: [
        'Promosi menonjolkan foto produk hero, manfaat utama, & tombol Call-to-Action (CTA), sedangkan Edukasi menonjolkan langkah bernomor urut yang mudah diikuti',
        'Promosi tidak boleh mencantumkan harga atau kontak sama sekali',
        'Edukasi harus dibuat buram supaya dibaca pelan-pelan',
        'Keduanya wajib memakai 100% warna hitam polos',
      ],
      correctIndex: 0,
      explanation:
        'Tujuan komunikasi menentukan elemen visual apa yang menjadi titik fokus pertama (*Visual Anchor*).',
    },
    {
      id: 'l6-q10',
      relatedTask: 'L6–P81 · Slide Dinamis & Transisi Efektif',
      question:
        'Untuk menyisipkan transisi dan animasi slide presentasi eksekutif di Google Slides tanpa mengganggu konsentrasi audiens, pilihan paling tepat adalah...',
      options: [
        'Gunakan transisi halus konsisten seperti Dissolve/Fade (0,3–0,5 detik) serta animasi *Appear* bertahap hanya pada poin kunci',
        'Gunakan efek berputar 360° lambat pada setiap huruf di semua 10 slide',
        'Tambahkan suara ledakan keras setiap berpindah slide',
        'Ubah rasio layar dari 16:9 ke 1:1 di tengah presentasi',
      ],
      correctIndex: 0,
      explanation:
        'Animasi ringan memandu alur perhatian audiens secara terarah tanpa menciptakan gangguan visual.',
    },
    {
      id: 'l6-q11',
      relatedTask: 'L6–P82 · Editing Aset Visual & Format Ekspor',
      question:
        'Untuk mengunggah poster tajam ke slide presentasi serta mencetak brosur berkualitas tinggi, pilihan format ekspor dari Canva yang tepat masing-masing adalah...',
      options: [
        'PNG resolusi tinggi (atau SVG untuk logo vektor) untuk layar/slide, dan PDF Print (300 DPI) untuk percetakan fisik',
        'TXT atau CSV untuk gambar poster',
        'PNG ukuran 100×100 piksel lalu diperbesar ke ukuran baliho',
        'Audio MP3 untuk tampilan slide',
      ],
      correctIndex: 0,
      explanation:
        'PNG mempertahankan ketajaman teks/grafik digital tanpa kompresi buram, sedangkan PDF Print menjaga standar cetak.',
    },
    {
      id: 'l6-q12',
      relatedTask: 'L6–P83 · Katalog Portfolio Desain',
      question:
        'Saat menyusun halaman portofolio karya desain di dek presentasi, informasi pendukung apa yang membuat karya desainmu tampak matang secara profesional?',
      options: [
        'Menuliskan studi kasus singkat: Masalah Audiens → Solusi Visual (Palet & C-R-A-P) → Hasil/Link Publik',
        'Menempel gambar kecil buram di pojok tanpa judul maupun penjelasan',
        'Menulis daftar kata sandi akun Canva',
        'Hanya menaruh 10 halaman kosong',
      ],
      correctIndex: 0,
      explanation:
        'Menjelaskan alasan di balik pilihan desain membuktikan desainer berpikir strategis, bukan sekadar menghias.',
    },
    {
      id: 'l6-q13',
      relatedTask: 'L6–P84 · Audit Visual Sebelum Publish',
      question:
        'Sebelum presentasi 3 menit di depan penguji, kamu melakukan *Squint Test* (menyipitkan mata memandang slide) dan teks judul justru tenggelam ke warna latar. Perbaikan paling tepat adalah...',
      options: [
        'Naikkan rasio kontras dengan menggelapkan latar atau menambah overlay gradien di belakang teks serta perbesar bobot judul',
        'Kecilkan ukuran font judul agar makin tersembunyi',
        'Tambahkan lebih banyak stiker emoji di sekitar judul',
        'Matikan lampu proyektor sepenuhnya',
      ],
      correctIndex: 0,
      explanation:
        'Squint Test cepat menguji apakah hierarki visual dan kontras warna tetap terbaca jelas dari jauh.',
    },
    {
      id: 'l6-q14',
      relatedTask: 'L6–P84 · Teknis Presentasi 3 Menit',
      question:
        'Struktur presentasi 8 slide dalam waktu 3 menit (sekitar 20 detik per slide) agar penyampaian memukau dan tepat waktu adalah...',
      options: [
        'Pembuka Masalah (Slide 1–2) → Solusi & Data Infografis (Slide 3–5) → Demo/Hasil Desain (Slide 6–7) → Kesimpulan & Ajakan (Slide 8)',
        'Membaca kata per kata isi slide sambil membelakangi audiens',
        'Menghabiskan 2 menit 50 detik hanya di halaman cover',
        'Menyisipkan 100 baris teks di tiap slide agar dibaca sendiri oleh juri',
      ],
      correctIndex: 0,
      explanation:
        'Alur naratif Masalah → Solusi → Bukti → Kesimpulan membuat audiens mudah mengikuti keseluruhan ide.',
    },
    {
      id: 'l6-q15',
      relatedTask: 'Project L6 · Portofolio Media & Pitch Deck',
      question:
        'Paket kelengkapan Project Lanjutan Level 6 (*Portofolio Media Informasi & Pitch Deck Profesional*) wajib mencakup...',
      options: [
        '1 Poster Infografis Data berstandar C-R-A-P + 1 Pitch Deck 8 slide konsisten identitas merek + Tautan Presentasi & uji penyampaian 3 menit',
        'Hanya 1 paragraf teks di Notepad',
        '5 gambar acak dari internet tanpa diedit palet maupun grid-nya',
        'Spreadsheet mentah tanpa visualisasi sama sekali',
      ],
      correctIndex: 0,
      explanation:
        'Kolaborasi poster infografis dan pitch deck yang konsisten membuktikan penguasaan komunikasi visual Level 6.',
    },
  ],

  7: [
    {
      id: 'l7-q1',
      relatedTask: 'L7–P85 · Arsitektur Halaman Web',
      question:
        'Dalam cara kerja aplikasi web interaktif modern di browser, peran utama komponen **UI (Tampilan)**, **State (Data Sementara)**, dan **Event (Aksi Klik/Ketik)** adalah...',
      options: [
        'Event pengguna mengubah nilai State, lalu UI langsung memperbarui tampilan hasil hitungan/daftar secara otomatis di layar browser',
        'UI mencetak seluruh komputer ke printer sebelum tombol bisa diklik',
        'State bertugas mengganti merek monitor setiap 5 menit',
        'Aplikasi web tidak memerlukan Event klik sama sekali',
      ],
      correctIndex: 0,
      explanation:
        'Pola State → UI + Event adalah inti interaktivitas aplikasi web client-side modern.',
    },
    {
      id: 'l7-q2',
      relatedTask: 'L7–P86 · Filosofi Vibe Coding',
      question:
        'Apa perbedaan mendasar pendekatan **Vibe Coding** (Level 7) dibandingkan menulis seluruh baris sintaks HTML/CSS/JS dari nol secara manual?',
      options: [
        'Di Vibe Coding, pembuat fokus merumuskan logika, arsitektur PRD, aturan validasi, dan pengalaman pengguna dalam bahasa alami yang presisi untuk dibangun bersama AI lalu diuji & diiterasi',
        'Di Vibe Coding kita hanya mengetik satu kata "buatkan web" lalu langsung lulus tanpa diuji',
        'Vibe Coding berjalan tanpa browser dan tanpa skenario logika',
        'Vibe Coding melarang manusia membaca atau menguji hasil aplikasinya',
      ],
      correctIndex: 0,
      explanation:
        'Vibe Coding mengangkat peran siswa menjadi *Product Builder* yang merancang spesifikasi logika, mengarahkan AI, dan memverifikasi kualitas app.',
    },
    {
      id: 'l7-q3',
      relatedTask: 'L7–P87 · Dokumen PRD Bahasa Alami',
      question:
        'Komponen wajib di dalam dokumen spesifikasi fitur (**PRD Bahasa Alami**) sebelum mulai membangun aplikasi web via AI adalah...',
      options: [
        'Tujuan & Pengguna Target → Daftar Input & Aturan Validasi → Logika Hitung/Filter → Tata Letak Output di Desktop & HP',
        'Hanya warna favorit pembuat dan alamat rumah',
        'Daftar kata sandi akun Gmail seluruh teman sekelas',
        'Paragraf puisi panjang tanpa menyebut fitur input maupun tombol',
      ],
      correctIndex: 0,
      explanation:
        'PRD yang jelas meminimalkan kesalahan interpretasi AI pada percobaan build pertama.',
    },
    {
      id: 'l7-q4',
      relatedTask: 'L7–P88 · Web Profil Digital Interaktif',
      question:
        'Saat membangun **Web Profil Digital Interaktif** di sesi Vibe Coding Sesi 1, fitur responsif penting yang harus diminta di prompt agar nyaman dibuka orang tua dari HP maupun laptop adalah...',
      options: [
        'Grid kartu fleksibel yang otomatis tersusun bertumpuk rapi 1 kolom di layar HP dan 2–3 kolom di layar Desktop tanpa scroll menyamping',
        'Mengunci lebar halaman ke 2000 piksel supaya terpotong di HP',
        'Memakai ukuran teks 6 px tanpa tombol navigasi',
        'Menghilangkan semua kontras warna latar dan teks',
      ],
      correctIndex: 0,
      explanation:
        'Desain responsif memastikan elemen tetap terbaca nyaman dan tidak meluber ke samping (*horizontal overflow*) di layar kecil.',
    },
    {
      id: 'l7-q5',
      relatedTask: 'L7–P89 · Iterasi Komponen UI dengan Prompt',
      question:
        'Hasil build pertama web profil sudah bagus, tetapi bagian proyek belum punya tombol filter kategori dan teks terlalu mepet di HP. Cara memberi prompt iterasi terbaik adalah...',
      options: [
        'Tulis perintah terarah: "Pertahankan desain saat ini. Tambahkan tab filter [Semua/Data/Desain] di atas galeri kartu, dan beri jarak padding p-4 di layar mobile"',
        'Ulangi menulis "Buat web dari awal lagi yang berbeda total"',
        'Hapus seluruh isi dokumen PRD',
        'Komplain singkat "Jelek, perbaiki!" tanpa menyebut bagian mana yang diubah',
      ],
      correctIndex: 0,
      explanation:
        'Prompt iterasi yang spesifik mengunci bagian yang sudah benar sekaligus menginstruksikan perubahan terukur.',
    },
    {
      id: 'l7-q6',
      relatedTask: 'L7–P90 · Logika Input & Validasi Web Calculator',
      question:
        'Kamu merancang **Kalkulator Bisnis / Biaya Cetak** di web. Pengguna ternyata memasukkan jumlah lembar negatif (`-5`) atau membiarkan harga kosong. Penanganan edge-case paling aman adalah...',
      options: [
        'Pasang validasi input: tolak angka negatif / tampilkan pesan peringatan ramah sebelum menghitung, sehingga total tidak pernah menjadi Rp -50.000',
        'Biarkan muncul tulisan `NaN` atau total negatif',
        'Tutup paksa seluruh tab browser pengguna',
        'Ganti semua hasil angka menjadi kalimat acak',
      ],
      correctIndex: 0,
      explanation:
        'Validasi input dan pencegahan `NaN`/nilai minus adalah syarat dasar kalkulator web yang andal.',
    },
    {
      id: 'l7-q7',
      relatedTask: 'L7–P91 · Kalkulator Interaktif & Live Output',
      question:
        'Keuntungan membuat kalkulator web langsung memakai pembaruan **Reactive / Live Calculation** (angka otomatis terhitung saat nilai diubah) ditambah tombol **Reset** adalah...',
      options: [
        'Pengguna langsung melihat simulasi biaya/diskon real-time tanpa reload halaman, dan mudah mengulang hitungan baru lewat 1 klik Reset',
        'Halaman harus di-refresh F5 tiap selesai mengetik 1 digit angka',
        'Data hasil hitungan disembunyikan dari layar',
        'Menghilangkan seluruh label satuan mata uang Rupiah',
      ],
      correctIndex: 0,
      explanation:
        'Respons cepat plus tombol reset yang jelas menciptakan pengalaman pengguna (*UX*) alat bantu web yang sangat intuitif.',
    },
    {
      id: 'l7-q8',
      relatedTask: 'L7–P92 · Struktur Data Katalog Sederhana',
      question:
        'Untuk membangun **Web Katalog Produk/Menu** yang memiliki fitur pencarian kata kunci dan filter kategori, cara menyusun data item paling bersih di spesifikasi adalah...',
      options: [
        'Daftar objek terstruktur yang seragam: `{ id, nama, kategori, harga, deskripsi, stokTersedia }` sehingga mudah disaring dan diurutkan',
        'Menggabungkan semua menu ke dalam 1 paragraf teks panjang tanpa pemisah',
        'Membuat gambar statis 1 foto besar yang tidak bisa diklik atau dicari',
        'Menghapus informasi harga dan kategori produk',
      ],
      correctIndex: 0,
      explanation:
        'Struktur data seragam per item memungkinkan mesin filter, pencarian, dan kartu tampilan bekerja otomatis meski item bertambah.',
    },
    {
      id: 'l7-q9',
      relatedTask: 'L7–P93 · Katalog Produk & Filter Multi-Kriteria',
      question:
        'Di aplikasi Web Katalog, pengguna mencari `"Mouse"` sekaligus memilih kategori `"Elektronik"`, ternyata tidak ada item yang cocok. Tampilan UX terbaik saat hasil kosong adalah...',
      options: [
        'Tampilkan pesan *Empty State* yang jelas ("Produk tidak ditemukan") beserta tombol cepat "Reset Filter" agar pengguna tidak mengira web error',
        'Biarkan layar kosong putih total tanpa teks apa pun',
        'Tutup seluruh website secara otomatis',
        'Tampilkan produk acak yang salah kategori tanpa penjelasan',
      ],
      correctIndex: 0,
      explanation:
        'Empty state yang informatif dan tombol reset filter menjaga pengguna tetap paham status aplikasi.',
    },
    {
      id: 'l7-q10',
      relatedTask: 'L7–P94 · Troubleshooting di Browser & DevTools',
      question:
        'Saat menguji web app buatanmu di browser, tombol `"Hitung"` tiba-tiba tidak merespons. Informasi apa yang perlu dicek di Chrome DevTools (`F12 → Console`) untuk dilaporkan ke AI agar bug cepat teratasi?',
      options: [
        'Pesan error merah di tab Console, langkah pasti sebelum error terjadi, serta perilaku yang seharusnya muncul',
        'Menebak ukuran RAM server Google Cloud',
        'Mengubah wallpaper Windows berulang kali',
        'Cukup menulis "error tolong benerin" tanpa melihat tab Console maupun skenario kliknya',
      ],
      correctIndex: 0,
      explanation:
        'Menyertakan pesan error Console + langkah reproduksi membantu AI menemukan akar bug pada percobaan perbaikan pertama.',
    },
    {
      id: 'l7-q11',
      relatedTask: 'L7–P94 · Uji Lintas Perangkat (Mobile Check)',
      question:
        'Cara termudah menguji apakah web Vibe Coding sudah rapi di layar ponsel (`375px`) langsung dari komputer lab tanpa memindahkan file berkali-kali adalah...',
      options: [
        'Membuka Inspect Element (`Ctrl+Shift+I`) lalu mengaktifkan **Toggle Device Toolbar** (`Ctrl+Shift+M`) untuk simulasi ukuran layar HP',
        'Memperbesar zoom monitor hingga 500%',
        'Mengganti resolusi monitor lab ke 800×600 secara permanen',
        'Hanya menguji di layar penuh monitor 24 inci',
      ],
      correctIndex: 0,
      explanation:
        'Device Toolbar di browser memperlihatkan langsung apakah ada teks terpotong atau tombol terlalu kecil di layar ponsel.',
    },
    {
      id: 'l7-q12',
      relatedTask: 'L7–P95 · Persistensi Data Lokal (LocalStorage)',
      question:
        'Pada aplikasi daftar tugas atau catatan belanja sederhana (*client-side*), agar riwayat input pengguna tidak langsung hilang saat halaman di-refresh browser, kita meminta AI menambahkan...',
      options: [
        'Penyimpanan `localStorage` pada browser saat ada perubahan data',
        'Menghapus seluruh riwayat tiap kali tombol diklik',
        'Menyimpan data hanya di clipboard sementara',
        'Meminta pengguna mengetik ulang setiap detik',
      ],
      correctIndex: 0,
      explanation:
        '`localStorage` menyimpan state ringan langsung di browser pengguna tanpa memerlukan setup server backend terlebih dahulu.',
    },
    {
      id: 'l7-q13',
      relatedTask: 'L7–P95 · Penyempurnaan Micro-UX & Validasi',
      question:
        'Manakah daftar pemeriksaan kualitas akhir (*Quality Gate*) paling lengkap sebelum Web App Level 7 dipamerkan di Mini Showcase?',
      options: [
        'Semua tombol & kalkulasi valid → Edge case input kosong/negatif aman → Tampilan rapi di Desktop & HP → Zero error merah di Console',
        'Hanya memeriksa warna logo depan saja',
        'Memastikan seluruh tombol dimatikan agar tidak diklik penguji',
        'Mengganti seluruh teks label menjadi huruf acak',
      ],
      correctIndex: 0,
      explanation:
        'Quality gate memastikan aplikasi benar-benar siap dipakai orang lain, bukan hanya tampak bagus di tangkapan layar diam.',
    },
    {
      id: 'l7-q14',
      relatedTask: 'L7–P96 · Mini Showcase Tahun Ke-2',
      question:
        'Pada evaluasi **Mini Showcase Tahun Ke-2 (Akhir Level 7)**, penguji tidak hanya melihat aplikasi berjalan, tetapi juga menilai kemampuan siswa menjelaskan...',
      options: [
        'Masalah yang diselesaikan app, spesifikasi PRD awal, logika Input → Output, serta catatan perbaikan bug saat pengujian browser',
        'Jumlah baris huruf acak tanpa memahami cara kerja tombolnya',
        'Harga perangkat keras komputer lab',
        'Hanya nama merek browser yang dipakai',
      ],
      correctIndex: 0,
      explanation:
        'Kemampuan menjelaskan arsitektur logika dan proses iterasi membedakan pembangun sistem dari sekadar penyalin kode.',
    },
    {
      id: 'l7-q15',
      relatedTask: 'Project L7 · Web App Interaktif Vibe Coding',
      question:
        'Tiga artefak utama yang wajib dikumpulkan dalam Project Lanjutan Level 7 (*Mini Showcase Tahun Ke-2*) adalah...',
      options: [
        'Dokumen PRD Spesifikasi Fitur + Tautan/Screenshot Aplikasi Berjalan di Desktop & HP + Catatan Pengujian & Iterasi Bug',
        'Satu file audio tanpa tampilan aplikasi web',
        'Daftar rumus Excel kosong tanpa antarmuka web',
        'Screenshot layar error Console yang belum diperbaiki',
      ],
      correctIndex: 0,
      explanation:
        'PRD, bukti jalan lintas perangkat, dan log iterasi merupakan standar lengkap proyek Vibe Coding Level 7.',
    },
  ],

  8: [
    {
      id: 'l8-q1',
      relatedTask: 'L8–P97 · Konsep Trigger & Action',
      question:
        'Dalam arsitektur otomasi alur kerja digital (*Workflow Automation*), pasangan istilah **Trigger** dan **Action** berarti...',
      options: [
        'Trigger adalah kejadian pemicu otomatis (misalnya saat Form dikirim atau pukul 07.00 pagi), sedangkan Action adalah tugas lanjutan yang dieksekusi sistem (misalnya buat PDF dan kirim email)',
        'Trigger adalah nama tombol matikan komputer, Action adalah wallpaper layar',
        'Trigger dilakukan secara manual 100 kali oleh manusia',
        'Action selalu dijalankan sebelum Trigger terjadi',
      ],
      correctIndex: 0,
      explanation:
        'Otomasi bekerja atas prinsip sebab-akibat: ketika *Trigger* terpenuhi, sistem menjalankan serangkaian *Action* tanpa campur tangan manual.',
    },
    {
      id: 'l8-q2',
      relatedTask: 'L8–P98 · Peta Alur Cloud Google Workspace',
      question:
        'Urutan aliran data paling logis untuk **sistem pendaftaran acara otomatis beserta penerbitan tiket/sertifikat PDF** di ekosistem Google adalah...',
      options: [
        'Google Forms (Input) → Google Sheets (Rekam & Trigger) → Google Docs Template (Ganti Placeholder → Ekspor PDF) → Gmail (Kirim Email Lampiran PDF)',
        'Gmail Trash → Google Maps → Calculator → Forms',
        'PDF kosong → Hapus Form → Kirim tanpa nama peserta',
        'Google Docs → Print fisik → Ketik ulang ke Google Forms',
      ],
      correctIndex: 0,
      explanation:
        'Alur ujung-ke-ujung memindahkan data peserta dari Form masuk ke Sheets, diolah ke template Docs menjadi PDF, lalu dikirim otomatis via Gmail.',
    },
    {
      id: 'l8-q3',
      relatedTask: 'L8–P99 · Skrip Otomasi Berbahasa Alami',
      question:
        'Saat memakai Vibe Coding untuk membuat skrip **Google Apps Script**, detail terpenting yang wajib disebutkan dalam prompt spesifikasi agar skrip langsung tepat adalah...',
      options: [
        'Nama tab Sheet & posisi kolom data (`A:Timestamp, B:Nama, C:Email`), ID template Docs & folder Drive tujuan, serta isi subjek/body email',
        'Warna mouse dan merk monitor komputer',
        'Cukup menulis "Buat skrip otomatis yang hebat"',
        'Memasukkan password akun Google pribadi ke dalam kode skrip',
      ],
      correctIndex: 0,
      explanation:
        'Apps Script berinteraksi langsung dengan objek Sheet, kolom, ID template Docs, dan folder Drive sehingga seluruh koordinatnya harus jelas.',
    },
    {
      id: 'l8-q4',
      relatedTask: 'L8–P100 · Otomasi Pengiriman Email Konfirmasi',
      question:
        'Agar sistem mengirim email konfirmasi ke peserta baru menggunakan Apps Script segera setelah menekan Submit di Google Forms, jenis pemicu (*Installable Trigger*) yang dipilih adalah...',
      options: [
        '`On form submit` (berbasis Spreadsheet atau Form)',
        '`On open` setiap kali file ditutup paksa',
        'Menjalankan tombol Run manual tiap 10 detik oleh operator',
        '`On print` pada printer kabel',
      ],
      correctIndex: 0,
      explanation:
        'Pemicu `On form submit` mengeksekusi fungsi secara otomatis tepat ketika ada data respons baru masuk.',
    },
    {
      id: 'l8-q5',
      relatedTask: 'L8–P101 · Template Dokumen Dinamis (Placeholder)',
      question:
        'Di template sertifikat atau surat resmi Google Docs, mengapa penanda kata seperti `{{NAMA_SISWA}}` dan `{{TANGGAL_LULUS}}` sangat efektif dipakai untuk otomasi?',
      options: [
        'Karena tanda kurung kurawal ganda unik (`{{...}}`) tidak akan tertukar dengan kata biasa saat skrip menjalankan perintah `replaceText()`',
        'Karena Google Docs otomatis mencetak tebal semua tanda kurung',
        'Agar teks tersebut tidak bisa terbaca oleh manusia maupun skrip',
        'Supaya semua peserta menerima sertifikat tanpa nama',
      ],
      correctIndex: 0,
      explanation:
        'Delimiter unik seperti `{{...}}` memastikan fungsi `body.replaceText()` hanya mengganti slot variabel dinamis tanpa merusak kalimat lain.',
    },
    {
      id: 'l8-q6',
      relatedTask: 'L8–P102 · Otomasi Pembuatan Dokumen PDF',
      question:
        'Dalam skrip otomasi Google Docs → PDF agar file template asli **TIDAK ikut tertimpa data peserta pertama**, urutan langkah skrip yang wajib dilakukan adalah...',
      options: [
        'Buat salinan (`makeCopy`) dari template ke folder sementara → Isi placeholder di file salinan → `saveAndClose()` → Ekspor `getAs(MimeType.PDF)` → Simpan/Kirim PDF',
        'Edit langsung file template utama lalu hapus kata aslinya',
        'Ekspor PDF dulu sebelum mengganti nama peserta',
        'Kirim file spreadsheet kosong tanpa konversi PDF',
      ],
      correctIndex: 0,
      explanation:
        'Template master harus tetap utuh; proses penggantian teks selalu dilakukan pada salinan sementara (`makeCopy`) lalu disimpan sebelum ekspor PDF.',
    },
    {
      id: 'l8-q7',
      relatedTask: 'L8–P103 · Mencegah Pengiriman Email Ganda (Idempotensi)',
      question:
        'Bagaimana cara paling andal mencegah otomasi mengirim email sertifikat **2 kali ke orang yang sama** apabila skrip sempat berjalan ulang atau ada revisi baris?',
      options: [
        'Tambahkan kolom khusus `Status_Kirim` di Sheet; skrip wajib mengecek jika sudah terisi `"TERKIRIM"` maka baris tersebut dilewati (*skip*)',
        'Hapus seluruh data peserta setelah 1 orang dikirim',
        'Matikan koneksi internet setiap jam ganjil',
        'Biarkan peserta menerima 5 email identik',
      ],
      correctIndex: 0,
      explanation:
        'Kolom status (*flagging / idempotency check*) menjamin setiap baris hanya dieksekusi sukses satu kali dan aman dilanjutkan jika berhenti di tengah jalan.',
    },
    {
      id: 'l8-q8',
      relatedTask: 'L8–P104 · Otomasi Notifikasi Peringatan Cepat',
      question:
        'Manajer butuh notifikasi instan ke grup chat/email **hanya jika** ada laporan stok darurat `< 5 unit`. Di mana logika penyaring (*Filter Condition*) tersebut dipasang?',
      options: [
        'Di awal fungsi otomasi (`if (sisaStok < 5) { kirimPeringatan(); }`) sehingga sistem tidak memenuhi inbox dengan pesan untuk stok yang masih aman',
        'Kirim notifikasi peringatan setiap 1 menit meskipun semua stok penuh',
        'Matikan seluruh notifikasi tanpa pengecualian',
        'Tunggu akhir tahun baru mengecek stok',
      ],
      correctIndex: 0,
      explanation:
        'Notifikasi kondisional mencegah *alert fatigue* (kebanjiran pesan tidak penting) agar peringatan darurat langsung diperhatikan.',
    },
    {
      id: 'l8-q9',
      relatedTask: 'L8–P105 · Scheduled Automation (Time-Driven)',
      question:
        'Selain dipicu pengisian form, jika ingin sistem mengirim email rekap absensi atau pengingat tagihan otomatis **setiap hari Senin pukul 08.00 pagi**, jenis pemicu di Apps Script adalah...',
      options: [
        'Time-driven trigger (Week timer → Every Monday, 8am–9am)',
        'On edit trigger manual',
        'Shutdown trigger komputer',
        'Screenshot manual setiap hari Minggu malam',
      ],
      correctIndex: 0,
      explanation:
        'Time-driven trigger menjalankan tugas rutin secara terjadwal di server cloud Google meskipun laptop siswa sedang mati.',
    },
    {
      id: 'l8-q10',
      relatedTask: 'L8–P106 · Rekap Laporan Mingguan Otomatis',
      question:
        'Pada otomasi **Rekap Laporan Mingguan**, mengapa proses agregasi angka di Sheets sebaiknya dilakukan terlebih dahulu sebelum merangkai isi HTML/teks email ringkasan?',
      options: [
        'Agar email pimpinan langsung menyajikan ringkasan KPI akurat (Total Transaksi, Rata-rata, Daftar Pending) siap baca dalam 10 detik tanpa membuka 500 baris mentah',
        'Supaya email dikirim kosong tanpa angka apa pun',
        'Agar seluruh baris transaksi minggu lalu terhapus otomatis',
        'Karena Gmail melarang pengiriman lebih dari 1 kata',
      ],
      correctIndex: 0,
      explanation:
        'Agregasi sebelum distribusi menghasilkan laporan eksekutif yang ringkas, akurat, dan siap ditindaklanjuti.',
    },
    {
      id: 'l8-q11',
      relatedTask: 'L8–P107 · Error Handling & Fail-Safe',
      question:
        'Salah satu baris data di Google Sheets ternyata berisi alamat email tidak valid (`tanpa @`). Agar satu baris bermasalah tersebut **tidak menghentikan pengiriman 49 peserta lainnya**, struktur kode yang digunakan adalah...',
      options: [
        'Membungkus proses per baris di dalam blok `try { ... } catch (err) { catatErrorKeLog(err); }` serta memvalidasi format email sebelum mengirim',
        'Hapus blok pengecekan error agar program langsung macet total di baris ke-2',
        'Kirim email ke alamat kosong tanpa validasi',
        'Ulangi loop tak terbatas saat terjadi error',
      ],
      correctIndex: 0,
      explanation:
        'Pola `try/catch` + validasi lokal mengisolasi error pada baris bermasalah agar antrean baris lain tetap berjalan aman.',
    },
    {
      id: 'l8-q12',
      relatedTask: 'L8–P108 · Multi-Kondisi Logika Otomasi',
      question:
        'Di sebuah alur seleksi otomatis: Nilai ≥ 90 → Kirim Template Sertifikat PDF; Nilai < 90 → Kirim Template Email Remedial dengan daftar materi kurang. Pendekatan paling rapi adalah...',
      options: [
        'Percabangan logika `if / else` yang memanggil fungsi pemilihan template berbeda sesuai status skor peserta serta mencatat keterangan ke kolom Status',
        'Kirim sertifikat kelulusan ke semua orang termasuk yang nilainya 20',
        'Buat 2 formulir pendaftaran terpisah yang membuat peserta bingung',
        'Jangan mengirim balasan apa pun selamanya',
      ],
      correctIndex: 0,
      explanation:
        'Percabangan logika di satu pipeline pusat menjaga aturan bisnis konsisten dan mudah diperbarui.',
    },
    {
      id: 'l8-q13',
      relatedTask: 'L8–P109 · Audit Log Pemantauan Kinerja',
      question:
        'Apa fungsi utama membuat sheet tambahan bernama **`Log_Otomasi`** yang mencatat `[Timestamp | Baris/ID | Aksi | Status Sukses/Gagal | Pesan Error]` setiap kali skrip berjalan?',
      options: [
        'Memudahkan pelacakan riwayat eksekusi, membuktikan siapa sudah terkirim, dan mempercepat diagnosis saat ada kegagalan sistem',
        'Menambah jumlah tab agar file tampak penuh saja',
        'Menggantikan seluruh data siswa dengan huruf acak',
        'Menyembunyikan error dari admin sistem',
      ],
      correctIndex: 0,
      explanation:
        'Audit log adalah mata dan rekam jejak sistem otomasi yang berjalan di latar belakang (*background*).',
    },
    {
      id: 'l8-q14',
      relatedTask: 'L8–P110–111 · Kuota Cloud & Uji Beban Simulasi',
      question:
        'Google Apps Script memiliki batas kuota eksekusi harian (misalnya durasi maksimal ~6 menit per eksekusi & kuota kirim Gmail harian). Agar aman saat memproses ratusan baris, strategi optimasi yang tepat adalah...',
      options: [
        'Gunakan `getValues()` & `setValues()` secara *batch* (baca/tulis array sekaligus, bukan panggil `getRange().getValue()` berulang di tiap baris) dan lakukan uji simulasi 5–20 baris terlebih dahulu',
        'Panggil pembacaan dan penulisan sel satu per satu di dalam loop 10.000 baris sambil menyalakan email tes ke orang acak',
        'Pasang trigger berjalan setiap 1 detik sekali',
        'Abaikan kuota dan langsung kirim ke 5.000 email publik tanpa uji simulasi',
      ],
      correctIndex: 0,
      explanation:
        'Operasi array batch mempercepat eksekusi Apps Script hingga puluhan kali lipat sehingga aman dari timeout kuota cloud.',
    },
    {
      id: 'l8-q15',
      relatedTask: 'Project L8 · Sistem Administrasi Otomatis End-to-End',
      question:
        'Kriteria bukti keberhasilan utama pada **Project Lanjutan Level 8** (*Workflow Automation Specialist*) adalah...',
      options: [
        'Diagram Trigger → Action + Skrip otomasi ber-error handling & kolom idempotensi + Uji simulasi min. 5 data menghasilkan PDF di Drive, email terkirim, & Audit Log tercatat rapi',
        'Hanya tangkapan layar formulir kosong yang belum dihubungkan ke Sheet maupun Docs',
        'Mengirim email sertifikat satu per satu secara manual pakai Copy-Paste',
        'Menulis skrip tanpa pernah diuji run maupun dicek log error-nya',
      ],
      correctIndex: 0,
      explanation:
        'Kesesuaian diagram alur, keandalan logika fail-safe, serta bukti simulasi PDF & log audit membuktikan penguasaan Level 8.',
    },
  ],

  9: [
    {
      id: 'l9-q1',
      relatedTask: 'L9–P113 · Arsitektur Database Berelasi',
      question:
        'Dalam perancangan database aplikasi kasir atau inventaris, mengapa **Tabel Master Produk** (`id_produk, nama, harga, stok`) dipisah dari **Tabel Transaksi** (`id_trx, tanggal, id_produk, qty, total`)?',
      options: [
        'Mencegah penumpukan data berulang (*redundancy*), memudahkan update harga di 1 tempat Master, dan menjaga riwayat transaksi tetap konsisten melalui relasi Primary Key & Foreign Key',
        'Agar kasir harus mengetik ulang nama dan harga produk secara manual di setiap transaksi',
        'Supaya stok produk tidak pernah berubah saat terjual',
        'Karena Google Sheets hanya mendukung 1 baris per sheet',
      ],
      correctIndex: 0,
      explanation:
        'Normalisasi database memisahkan tabel master dan transaksi dengan kunci penghubung unik (`id_produk`) agar integritas data terjaga.',
    },
    {
      id: 'l9-q2',
      relatedTask: 'L9–P113 · Primary Key vs Foreign Key',
      question:
        'Pada relasi dua tabel tersebut, syarat mutlak kolom **`id_produk`** di Tabel Master Produk sebagai **Primary Key (PK)** adalah...',
      options: [
        'Nilainya harus **unik (tidak boleh kembar)** dan **tidak boleh kosong (NOT NULL)** untuk setiap barang',
        'Boleh sama persis untuk 5 barang berbeda dan boleh dikosongkan',
        'Wajib berubah acak setiap detik',
        'Harus berisi paragraf deskripsi panjang 500 huruf',
      ],
      correctIndex: 0,
      explanation:
        'Primary Key mengidentifikasi setiap baris master secara unik agar Foreign Key di tabel transaksi tidak salah menarik data.',
    },
    {
      id: 'l9-q3',
      relatedTask: 'L9–P114 · Google Sheets sebagai Backend DB',
      question:
        'Saat Google Sheets difungsikan sebagai **Backend Database** bagi aplikasi web hasil Vibe Coding (misalnya lewat Apps Script Web App API), aturan paling penting dalam struktur baris pertama Sheet adalah...',
      options: [
        'Baris 1 wajib berisi nama kolom (*header*) tunggal yang konsisten tanpa *merged cells* (penggabungan sel), dan baris data dimulai rapi dari baris ke-2 tanpa baris kosong pemisah',
        'Gabungkan (*Merge Cells*) header A1:D2 dengan hiasan judul bertumpuk dan selipkan baris kosong tiap 3 baris',
        'Letakkan grafik dan logo di tengah kolom tabel database mentah',
        'Ubah urutan kolom setiap kali pengguna membuka web',
      ],
      correctIndex: 0,
      explanation:
        'Backend API membaca baris 1 sebagai skema nama properti JSON; *merged cells* atau baris hiasan merusak pemetaan kolom otomatis.',
    },
    {
      id: 'l9-q4',
      relatedTask: 'L9–P115 · Desain UI/UX Fungsional Aplikasi Kerja',
      question:
        'Dalam merancang antarmuka (**UI/UX**) aplikasi kerja seperti Kasir atau Pengelola Stok yang dipakai berjam-jam tiap hari, prioritas desain paling tepat adalah...',
      options: [
        'Alur input super cepat dengan tombol aksi utama jelas, pencarian instan, umpan balik *Loading/Sukses/Error* eksplisit, dan angka sejajar kanan yang mudah dipindai',
        'Animasi lambat 5 detik setiap kali kasir menekan tombol tambah barang',
        'Warna teks abu-abu muda di atas latar putih yang sulit dibaca cepat',
        'Menyembunyikan tombol Simpan di menu bawah tanpa label',
      ],
      correctIndex: 0,
      explanation:
        'UI aplikasi kerja mengutamakan kejelasan, kecepatan entri, pencegahan salah tekan, dan umpan balik sistem yang nyata.',
    },
    {
      id: 'l9-q5',
      relatedTask: 'L9–P116 · Vibe Coding Data Binding & CRUD',
      question:
        'Keempat operasi dasar manajemen data pada aplikasi terhubung database dikenal dengan singkatan **CRUD**, yaitu...',
      options: [
        'Create (Tambah), Read (Baca/Tampil), Update (Ubah), dan Delete (Hapus)',
        'Copy, Resize, Undo, dan Download',
        'Chart, Row, User, dan Design',
        'Calculate, Reset, Upload, dan Draw',
      ],
      correctIndex: 0,
      explanation:
        'Aplikasi kerja penuh harus mampu menambah, membaca daftar, memperbarui status/stok, dan menghapus data tidak terpakai secara aman.',
    },
    {
      id: 'l9-q6',
      relatedTask: 'L9–P117–118 · Aplikasi Kasir: Keranjang, Diskon & Kembalian',
      question:
        'Di aplikasi Kasir, jika pengguna mengetik uang bayar **kurang** dari Total Akhir setelah diskon (`uangBayar < grandTotal`), perilaku aplikasi yang benar adalah...',
      options: [
        'Tampilkan pesan status "Uang Bayar Kurang Rp ...", nonaktifkan atau blokir tombol **Selesaikan Transaksi** hingga nominal mencukupi',
        'Simpan transaksi tetap lunas dengan kembalian minus `-Rp 20.000`',
        'Kurangi paksa harga produk supaya pas',
        'Hapus seluruh isi keranjang tanpa peringatan',
      ],
      correctIndex: 0,
      explanation:
        'Penjaga logika transaksi mencegah pencatatan nota lunas ketika pembayaran belum mencukupi.',
    },
    {
      id: 'l9-q7',
      relatedTask: 'L9–P119–120 · Pencatatan Transaksi & Struk Digital',
      question:
        'Mengapa setiap selesai transaksi kasir wajib dihasilkan **ID Transaksi unik** beserta **Struk Digital** (`window.print()` CSS `@media print` atau nota PDF)?',
      options: [
        'Sebagai bukti sah pelanggan dan kunci lacak unik di Database Transaksi apabila di kemudian hari ada audit kas atau retur barang',
        'Agar kasir harus mengetik ulang isi nota ke buku tulis',
        'Supaya harga barang di Master terhapus setiap nota dicetak',
        'Untuk menghabiskan tinta printer tanpa menyimpan data ke tabel',
      ],
      correctIndex: 0,
      explanation:
        'Nomor nota unik menjadi jejak audit yang menghubungkan struk fisik/digital ke baris transaksi persis di backend database.',
    },
    {
      id: 'l9-q8',
      relatedTask: 'L9–P121–122 · Aplikasi Inventaris & Mutasi Stok',
      question:
        'Mengapa menghitung stok akhir dengan mencatat **log mutasi (`Masuk / Keluar / Rusak`)** jauh lebih aman dibanding mengetik menimpa langsung angka stok di satu sel?',
      options: [
        'Karena riwayat keluar-masuk tercatat lengkap kapan dan oleh siapa stok berubah, sehingga selisih stok mudah diaudit',
        'Karena log mutasi otomatis menggandakan jumlah barang di gudang',
        'Supaya barang yang rusak terlihat masih siap jual',
        'Agar tidak perlu mencatat tanggal transaksi',
      ],
      correctIndex: 0,
      explanation:
        'Audit trail mutasi memastikan setiap perubahan jumlah barang di gudang selalu dapat dipertanggungjawabkan.',
    },
    {
      id: 'l9-q9',
      relatedTask: 'L9–P123 · Indikator Stok Minimum & Anti-Minus',
      question:
        'Sebuah produk memiliki `Stok = 3`, `Batas Minimum = 5`, dan seseorang mengajukan permintaan keluar `4 unit`. Dua respon sistem inventaris yang paling tepat adalah...',
      options: [
        'Tampilkan lencana alarm **"Stok Menipis"** pada item (`3 <= 5`) DAN **tolak transaksi keluar 4 unit** karena melebihi stok tersisa (`4 > 3`)',
        'Izinkan keluar 4 unit sehingga stok di database menjadi `-1`',
        'Tampilkan status "Stok Melimpah" berwarna hijau terang',
        'Hapus produk dari tabel Master agar tidak perlu dibeli ulang',
      ],
      correctIndex: 0,
      explanation:
        'Alarm stok minimum memperingatkan pemesanan ulang tepat waktu, dan guard anti-minus menjaga konsistensi stok nyata.',
    },
    {
      id: 'l9-q10',
      relatedTask: 'L9–P124 · Event Manager & Presensi Kehadiran',
      question:
        'Pada modul **Presensi Kehadiran Event**, bagaimana mencegah 1 peserta melakukan **check-in ganda** (*double check-in*) di daftar hadir digital?',
      options: [
        'Validasi apakah `id_peserta` untuk `id_event` tersebut sudah tercatat berstatus Hadir; jika sudah, tolak entri baru & tampilkan jam check-in sebelumnya',
        'Izinkan peserta check-in 10 kali agar jumlah hadir terlihat besar',
        'Hapus nama peserta lain saat check-in baru masuk',
        'Matikan fitur pencarian nama dan kode peserta',
      ],
      correctIndex: 0,
      explanation:
        'Pengecekan keunikan kombinasi `(id_event, id_peserta)` menjaga keakuratan rekap daftar hadir acara.',
    },
    {
      id: 'l9-q11',
      relatedTask: 'L9–P125 · System Integration Test (SIT)',
      question:
        'Tujuan utama menjalankan **System Integration Test (SIT)** pada aplikasi Level 9 sebelum diserahkan ke pengguna adalah...',
      options: [
        'Memastikan seluruh modul terhubung (UI Input → Validasi → Backend Database → Tampilan & Laporan) bekerja utuh baik di skenario normal maupun skenario *edge-case*/error',
        'Hanya mengecek apakah warna tombol pembuka terlihat bagus',
        'Memastikan bug tetap dibiarkan agar penguji mencarinya',
        'Menghapus seluruh isi tabel database sebelum dipakai',
      ],
      correctIndex: 0,
      explanation:
        'SIT memverifikasi integrasi antar lapisan aplikasi dari antarmuka hingga penyimpanan data secara menyeluruh.',
    },
    {
      id: 'l9-q12',
      relatedTask: 'L9–P125 · Perbaikan Bug Terstruktur',
      question:
        'Ketika ditemukan bug pada pengujian SIT bahwa setelah tombol `"Simpan"` ditekan 2 kali cepat, transaksi tersimpan **ganda** di Google Sheets, solusi UI/kode paling tepat untuk diminta ke AI adalah...',
      options: [
        'Nonaktifkan tombol Simpan (*loading/disabled state*) segera saat proses kirim berjalan (*in-flight guard*) hingga respon selesai diterima',
        'Minta pengguna berjanji hanya mengklik super pelan',
        'Hapus seluruh fungsi simpan ke database',
        'Pasang popup iklan di tengah form kasir',
      ],
      correctIndex: 0,
      explanation:
        'Loading/disabled state selama permintaan asynchronous berjalan adalah standar anti-double-submit pada aplikasi CRUD.',
    },
    {
      id: 'l9-q13',
      relatedTask: 'L9–P126 · Pengamanan Input & Sanitasi',
      question:
        'Mengapa aplikasi backend Google Sheets/Web perlu melakukan **validasi dan sanitasi input di sisi kode/server**, bukan hanya mengandalkan atribut `required` di tampilan form HTML?',
      options: [
        'Karena pemeriksaan di tampilan UI bisa dilewati dari Inspect Element atau kiriman API langsung; validasi ulang di backend menjaga database tetap aman dari angka minus, teks formula injection (`=CMD`), atau field kosong',
        'Karena atribut HTML sudah menghapus seluruh isi database',
        'Agar pengguna tidak bisa mengetik huruf sama sekali',
        'Supaya form kehilangan judul kolom',
      ],
      correctIndex: 0,
      explanation:
        'Pertahanan berlapis (*defense in depth*) mewajibkan aturan bisnis dan sanitasi input dicek ulang di lapisan penyimpanan data.',
    },
    {
      id: 'l9-q14',
      relatedTask: 'L9–P127 · Penyusunan User Guide Aplikasi',
      question:
        'Isi minimal sebuah **Panduan Pengoperasian Aplikasi (*User Guide*)** yang mudah dipakai karyawan atau staf baru tanpa harus menelepon pembuat aplikasi adalah...',
      options: [
        'Tujuan & Hak Akses Login → Langkah Kerja Fitur Utama (dengan screenshot berpanah) → Contoh Skenario Salah/Error & Solusinya (FAQ)',
        'Hanya berisi ucapan terima kasih 2 baris',
        'Tempel seluruh 1.000 baris kode aplikasi mentah tanpa penjelasan tombol',
        'Tulis sandi pribadi admin di halaman sampul depan',
      ],
      correctIndex: 0,
      explanation:
        'User Guide yang praktis membimbing alur klik harian serta memberi langkah pemecahan masalah mandiri saat terjadi kendala.',
    },
    {
      id: 'l9-q15',
      relatedTask: 'Project L9 · Aplikasi Kerja Full-Stack Vibe Coding',
      question:
        'Kelengkapan bukti kelulusan **Project Lanjutan Level 9** (*Vibe Coding Application Builder*) terdiri atas...',
      options: [
        'Skema Relasi Database (Master PK + Transaksi FK di Sheets) + Aplikasi Kerja CRUD Fungsional (Kasir/Stok/Event) + Hasil Pengujian SIT & User Guide siap pakai',
        'Desain poster statis saja tanpa penyimpanan data nyata',
        'Tabel spreadsheet manual tanpa antarmuka aplikasi maupun uji SIT',
        'Hanya dokumen rencana tanpa aplikasi berjalan',
      ],
      correctIndex: 0,
      explanation:
        'Gabungan skema database berelasi, aplikasi berjalan CRUD nyata, uji SIT, dan User Guide membuktikan kompetensi Level 9.',
    },
  ],

  10: [
    {
      id: 'l10-q1',
      relatedTask: 'L10–P129 · Identifikasi Masalah & Klien Capstone',
      question:
        'Kriteria pemilihan masalah nyata untuk **Proyek Capstone Level 10** (klien UMKM, sekolah, atau komunitas) yang paling tepat adalah...',
      options: [
        'Masalah berulang yang dapat diukur dampaknya (misal pencatatan manual lambat & sering salah hitung), ada narasumber/klien nyata untuk diuji UAT, dan terjangkau diselesaikan dalam waktu Capstone',
        'Proyek fiktif super abstrak yang tidak memiliki pengguna maupun data nyata untuk diuji',
        'Hanya menyalin ulang kalkulator sederhana dari tugas minggu pertama',
        'Membuat salinan platform media sosial raksasa sendirian tanpa klien',
      ],
      correctIndex: 0,
      explanation:
        'Capstone terbaik memecahkan kendala nyata yang terukur dampaknya bagi klien riil sehingga proses User Research & UAT otentik.',
    },
    {
      id: 'l10-q2',
      relatedTask: 'L10–P130 · User Research & Wawancara Klien',
      question:
        'Saat mewawancarai klien UMKM atau pengurus organisasi pada sesi **User Research**, jenis pertanyaan paling efektif untuk menemukan kebutuhan sebenarnya adalah...',
      options: [
        'Tanyakan alur kerja harian mereka saat ini, di langkah mana paling sering terjadi keterlambatan/kesalahan catat, serta laporan apa yang wajib mereka lihat setiap minggu',
        'Langsung memaksa klien memakai fitur canggih tanpa mendengar masalah mereka',
        'Hanya bertanya "Apakah Bapak suka warna biru atau merah?" lalu selesai',
        'Mengarang sendiri seluruh keluhan klien tanpa wawancara',
      ],
      correctIndex: 0,
      explanation:
        'User Research menggali alur kerja eksisting (*as-is workflow*) dan titik macet (*pain points*) sebelum merancang solusi teknologi.',
    },
    {
      id: 'l10-q3',
      relatedTask: 'L10–P131 · Arsitektur Solusi Tiga Pilar IDS Lab',
      question:
        'Apa saja **Tiga Pilar Terpadu IDS Lab** yang harus saling terhubung di dalam arsitektur Proyek Capstone Level 10?',
      options: [
        '(1) Database Bersih & Dashboard Analitik (Data), (2) Alur Otomasi Dokumen/Notifikasi (Automation), dan (3) Antarmuka Aplikasi Kerja Vibe Coding (Web App)',
        '(1) Catatan Kertas, (2) Kalkulator Saku, dan (3) Game Acak',
        '(1) Wallpaper Layar, (2) Font Tebal, dan (3) Folder Sampah',
        'Hanya 1 halaman poster tanpa database, tanpa otomasi, dan tanpa aplikasi',
      ],
      correctIndex: 0,
      explanation:
        'Capstone Level 10 memadukan seluruh kompetensi Tahun 1–3 menjadi satu ekosistem sistem kerja yang saling sinkron.',
    },
    {
      id: 'l10-q4',
      relatedTask: 'L10–P132 · Database Pusat & Pembersihan Data Klien',
      question:
        'Klien menyerahkan daftar pelanggan lama berisi ratusan baris yang penuh nama ganda, spasi berlebih, dan nomor HP tidak seragam. Langkah Capstone Tahap 1 sebelum data masuk aplikasi adalah...',
      options: [
        'Lakukan *Data Cleaning & Deduplication* (`TRIM/PROPER`, standarisasi format, hapus duplikat, tetapkan Primary Key unik) lalu muat ke struktur Master Database bersih',
        'Impor seluruh data kotor langsung apa adanya ke aplikasi kasir',
        'Hapus seluruh data pelanggan lama tanpa cadangan',
        'Ketik ulang satu per satu di Microsoft Paint',
      ],
      correctIndex: 0,
      explanation:
        'Prinsip *Garbage In, Garbage Out* mengharuskan data historis klien dibersihkan dan distandarisasi dulu sebelum sistem aktif dipakai.',
    },
    {
      id: 'l10-q5',
      relatedTask: 'L10–P133 · Dashboard Analitik Klien',
      question:
        'Dashboard Capstone Tahap 2 yang terhubung langsung dengan database transaksi klien harus membantu pemilik usaha mengambil keputusan dalam < 15 detik, misalnya dengan menampilkan...',
      options: [
        'Scorecard KPI kunci (Omzet, Total Order, Margin), grafik tren periode, peringkat produk terlaris/stok menipis, plus Slicer filter periode',
        'Daftar 1.000 baris mentah tanpa ringkasan maupun grafik',
        'Angka statistik palsu yang tidak tersambung ke database',
        'Foto kantor klien berukuran penuh menutupi seluruh tabel',
      ],
      correctIndex: 0,
      explanation:
        'Dashboard eksekutif menerjemahkan data operasional harian menjadi indikator kesehatan bisnis yang cepat dibaca.',
    },
    {
      id: 'l10-q6',
      relatedTask: 'L10–P134 · Otomasi Kerja Terintegrasi Capstone',
      question:
        'Contoh paling tepat integrasi **Pilar Otomasi** (Tahap 3) ke dalam aplikasi Capstone UMKM atau Lembaga adalah...',
      options: [
        'Saat transaksi/pendaftaran baru masuk lewat App/Form → Otomatis menerbitkan kwitansi/surat PDF dari template → Kirim email konfirmasi ke klien + Rekap mingguan ke Owner dengan Audit Log',
        'Admin tetap mengirim satu per satu file PDF manual lewat chat tiap tengah malam',
        'Sistem menghapus catatan transaksi otomatis setiap 5 menit',
        'Otomasi hanya menyalakan lampu monitor tanpa memproses data',
      ],
      correctIndex: 0,
      explanation:
        'Otomasi mengeliminasi pekerjaan administratif berulang sehingga klien merasakan langsung penghematan waktu kerja.',
    },
    {
      id: 'l10-q7',
      relatedTask: 'L10–P135–136 · Vibe Coding Frontend & Integrasi Sistem',
      question:
        'Saat menyambungkan antarmuka aplikasi Vibe Coding (Tahap 4) dengan database serta alur otomasi yang sudah dibuat, poin integrasi paling krusial yang wajib diverifikasi adalah...',
      options: [
        'Data yang diinput dari Frontend UI tersimpan persis ke tabel backend, langsung memperbarui Dashboard KPI, dan memicu alur notifikasi/PDF sesuai syarat tanpa duplikasi',
        'Tombol Simpan hanya memunculkan alert teks palsu padahal tidak menulis apa pun ke database',
        'Tampilan bagus di desktop tetapi semua tombol input hilang di layar tablet/HP',
        'Frontend terhubung ke database contoh lain yang bukan milik klien',
      ],
      correctIndex: 0,
      explanation:
        'Integrasi end-to-end memastikan aliran data mulus dari UI pengguna hingga analitik dan otomasi di belakang layar.',
    },
    {
      id: 'l10-q8',
      relatedTask: 'L10–P137 · User Acceptance Test (UAT)',
      question:
        'Apa perbedaan fokus antara **SIT (Level 9)** dengan **UAT / User Acceptance Test (Level 10)**?',
      options: [
        'SIT menguji fungsi teknis antar komponen sistem oleh pengembang, sedangkan **UAT menguji langsung oleh klien/pengguna nyata** pada skenario kerja asli untuk memastikan sistem nyaman dipakai dan menyelesaikan masalah mereka',
        'SIT dilakukan sesudah lulus, UAT tidak pernah melibatkan klien',
        'UAT hanya memeriksa ejaan warna tema saja tanpa menguji skenario kerja',
        'Keduanya berarti mencetak sertifikat kosong',
      ],
      correctIndex: 0,
      explanation:
        'Keberhasilan UAT diukur dari persetujuan dan keberhasilan pengguna non-teknis mengoperasikan solusi dalam tugas nyata.',
    },
    {
      id: 'l10-q9',
      relatedTask: 'L10–P137 · Mengukur Dampak Efisiensi Saat UAT',
      question:
        'Dalam lembar **Hasil UAT Klien**, bukti paling meyakinkan di hadapan juri Demo Day bahwa solusi Capstone benar-benar berdampak adalah...',
      options: [
        'Perbandingan metrik sebelum vs sesudah sistem (misalnya waktu rekap & cetak nota turun dari 45 menit/hari menjadi < 2 menit + 0 kesalahan hitung) disertai catatan umpan balik klien',
        'Pernyataan umum "Katanya klien lumayan suka" tanpa angka pengukuran maupun daftar uji',
        'Memaksa klien mengisi skor 100 tanpa mencoba aplikasi sama sekali',
        'Menyembunyikan catatan keluhan klien saat uji coba',
      ],
      correctIndex: 0,
      explanation:
        'Metrik kuantitatif *Before vs After* membuktikan nilai bisnis nyata dari solusi informatika yang dibangun.',
    },
    {
      id: 'l10-q10',
      relatedTask: 'L10–P138 · Iterasi Berbasis Umpan Balik Klien',
      question:
        'Saat UAT, staf kasir klien mengeluh tulisan tombol *"Cetak Nota"* terlalu kecil saat memakai tablet. Sikap profesional pembangun sistem pada tahap iterasi adalah...',
      options: [
        'Mencatat temuan di log UAT, memperbaiki UI tombol agar lebih besar/kontras & mudah dijangkau ibu jari, lalu menguji ulang langsung ke staf kasir hingga dikonfirmasi nyaman',
        'Menyalahkan mata staf kasir karena tidak terbiasa dengan tombol ukuran 9 px',
        'Menghapus fitur cetak nota seluruhnya',
        'Membiarkan keluhan itu sampai Demo Day selesai',
      ],
      correctIndex: 0,
      explanation:
        'Iterasi responsif terhadap temuan UAT menyempurnakan kesesuaian sistem di lingkungan kerja nyata.',
    },
    {
      id: 'l10-q11',
      relatedTask: 'L10–P139 · Laporan Akhir & Dokumentasi Teknis',
      question:
        'Dua komponen dokumentasi yang wajib disatukan pada tahap akhir agar proyek Capstone mudah dilanjutkan atau dirawat klien maupun tim penerus adalah...',
      options: [
        '**Dokumentasi Teknis** (diagram arsitektur 3 pilar, skema tabel database, daftar trigger/skrip) + **User Guide** langkah pakai & penanganan kendala harian',
        'Hanya berisi sampul judul dan nama grup tanpa diagram arsitektur',
        'Kumpulan file sementara yang tidak diberi nama',
        'Menyimpan seluruh dokumen hanya di memori sementara browser',
      ],
      correctIndex: 0,
      explanation:
        'Dokumentasi teknis dan panduan pengguna menjamin keberlanjutan (*maintainability*) sistem setelah diserahkan ke klien.',
    },
    {
      id: 'l10-q12',
      relatedTask: 'L10–P140 · Video Demo Produk 2–3 Menit',
      question:
        'Alur produksi **Video Demo Produk** yang efektif sebagai bagian portofolio digital Capstone adalah...',
      options: [
        'Perkenalan & Masalah Klien (20 dtk) → Demo Input App → Bukti Data Masuk DB & Dashboard Update → Bukti PDF/Email Otomatis Terbit (90 dtk) → Hasil Dampak UAT (20 dtk)',
        'Rekaman layar diam selama 10 menit tanpa suara penjelasan dan teks kursor buram',
        'Hanya menampilkan animasi intro logo selama 2 menit tanpa memperlihatkan aplikasi bekerja',
        'Video beresolusi rendah yang tulisannya tidak terbaca',
      ],
      correctIndex: 0,
      explanation:
        'Video demo terstruktur memperlihatkan alur kerja nyata aplikasi dari ujung ke ujung secara ringkas dan meyakinkan.',
    },
    {
      id: 'l10-q13',
      relatedTask: 'L10–P141–142 · Slide & Gladi Bersih Demo Day',
      question:
        'Aturan presentasi dan persiapan mitigasi risiko saat menghadapi sesi tanya jawab & **Live Demo** pada Graduation Demo Day adalah...',
      options: [
        'Slide ringkas berstandar C-R-A-P, sudah menguji seluruh alur Live Demo di komputer presentasi, serta menyiapkan video/tangkapan layar cadangan bila jaringan melambat',
        'Menaruh teks skrip panjang di slide dan baru membuka aplikasi saat giliran presentasi dimulai',
        'Mengandalkan ingatan saja tanpa menguji skenario data demo terlebih dahulu',
        'Membuka tab acak di depan panelis juri',
      ],
      correctIndex: 0,
      explanation:
        'Gladi bersih + cadangan video demo menjaga kelancaran presentasi profesional di hadapan orang tua dan penguji.',
    },
    {
      id: 'l10-q14',
      relatedTask: 'L10–P143–144 · Portofolio 3 Tahun & Standar Kelulusan',
      question:
        'Standar kelulusan lengkap Program **Informatics & Digital Skills (IDS) Lab** di akhir Level 10 mencakup...',
      options: [
        'Skor praktik ≥ 90%, Kuis Evaluasi Level 10 ≥ 75%, kecepatan mengetik 30–35 WPM, Proyek Capstone 3 Pilar lolos UAT + Live Demo Day, serta kompilasi Portofolio Karya 3 Tahun (M1–M144)',
        'Cukup menyelesaikan 1 tugas mengetik Home Row Level 0',
        'Hadir 1 pertemuan tanpa menyusun proyek Capstone maupun portofolio',
        'Lulus kuis saja dengan nilai 40% tanpa aplikasi',
      ],
      correctIndex: 0,
      explanation:
        'Lulusan IDS Lab dibekali keseimbangan literasi informatika, kecepatan kerja digital, karya nyata ber-UAT, dan portofolio siap karier.',
    },
    {
      id: 'l10-q15',
      relatedTask: 'Project L10 · Graduation Demo Day & Portofolio',
      question:
        'Checklist artefak final **Graduation Demo Day & Portofolio 3 Tahun (Project Lanjutan Level 10)** terdiri atas...',
      options: [
        'Proposal & Arsitektur 3 Pilar + Aplikasi Capstone, Otomasi & Dashboard Terintegrasi + Laporan UAT Klien + Deck Presentasi, Video Demo & Portofolio Lengkap Level 0–10',
        'Hanya formulir kosong Google Forms tanpa backend',
        '1 gambar poster tanpa aplikasi maupun data klien',
        'Dokumen yang seluruh angkanya berasal dari halusinasi AI tanpa UAT',
      ],
      correctIndex: 0,
      explanation:
        'Seluruh paket tersebut menjadi bukti puncak perjalanan belajar 144 pertemuan yang siap dipresentasikan ke klien, sekolah, maupun dunia kerja.',
    },
  ],
};
