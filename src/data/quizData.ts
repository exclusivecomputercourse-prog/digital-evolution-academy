import { QuizQuestion } from '../types/lms';

export const QUIZ_MAX_BONUS_POINTS = 25;
export const QUIZ_PASSING_SCORE = 75;

export function computeQuizBonusPoints(quizScore: number): number {
  const safe = Math.max(0, Math.min(100, quizScore));
  return Math.round((safe / 100) * QUIZ_MAX_BONUS_POINTS);
}

export const LEVEL_QUIZZES: Record<number, QuizQuestion[]> = {
  0: [
    {
      id: 'l0-q1',
      relatedTask: 'L0-P1 · Mindset Informatika',
      question:
        'Perbedaan utama antara ilmu Informatika dan Skill Digital terapan adalah...',
      options: [
        'Informatika fokus pada cara berpikir sistem & logika solusi, sedangkan Skill Digital fokus pada praktik pengoperasian alat/aplikasi kerja',
        'Informatika hanya untuk teknisi kabel jaringan, sedangkan Skill Digital untuk menggambar',
        'Keduanya hanya bisa dipelajari jika sudah bisa membuat game 3D',
        'Skill Digital tidak pernah menggunakan komputer maupun internet',
      ],
      correctIndex: 0,
      explanation:
        'Informatika membangun logika berpikir dan cara kerja sistem di balik layar, sedangkan Skill Digital melatih kemahiran memakai alat kerja digital.',
    },
    {
      id: 'l0-q2',
      relatedTask: 'L0-P1 · Informatika Sehari-hari',
      question:
        'Saat aplikasi belajar di HP atau komputer diperbarui sehingga letak menunya berubah, mengapa bekal cara berpikir Informatika membuat kita tetap cepat beradaptasi?',
      options: [
        'Karena kita jadi harus membeli HP baru setiap ada pembaruan aplikasi',
        'Karena kita memahami logika alur kerja sistem secara umum, bukan sekadar menghafal posisi tombol',
        'Karena tampilan aplikasi baru selalu menghapus semua tombol penting',
        'Karena Informatika mengajarkan cara mematikan pembaruan aplikasi selamanya',
      ],
      correctIndex: 1,
      explanation:
        'Memahami logika dasar sistem membuat kamu mudah mengenali fungsi fitur meskipun desain atau posisi menunya berubah.',
    },
    {
      id: 'l0-q3',
      relatedTask: 'L0-P1 · Mengetik 10 Jari',
      question:
        'Tombol baris dasar (Home Row) tempat meletakkan 8 jari saat mulai berlatih mengetik 10 jari adalah...',
      options: [
        'Q W E R — U I O P',
        'Z X C V — B N M ,',
        'A S D F — J K L ;',
        '1 2 3 4 — 7 8 9 0',
      ],
      correctIndex: 2,
      explanation:
        'Posisi awal baku mengetik 10 jari berada pada baris Home Row: A S D F untuk tangan kiri dan J K L ; untuk tangan kanan.',
    },
    {
      id: 'l0-q4',
      relatedTask: 'L0-P1 · Teknik Ibu Jari',
      question:
        'Ketika mengetik 10 jari secara ergonomis, jari yang khusus bertugas menekan tombol Spasi (Spacebar) adalah...',
      options: [
        'Kelingking kiri',
        'Jari manis kanan',
        'Telunjuk kiri',
        'Ibu jari (jempol)',
      ],
      correctIndex: 3,
      explanation:
        'Ibu jari (jempol) menekan tombol Spasi agar delapan jari lainnya tetap standby di baris huruf Home Row.',
    },
    {
      id: 'l0-q5',
      relatedTask: 'L0-P2 · Arsitektur Komputer',
      question:
        'Urutan siklus pemrosesan data pada arsitektur sistem komputer yang benar adalah...',
      options: [
        'Output → Proses → Input → Storage',
        'Input → Proses → Output (didukung Storage/Penyimpanan)',
        'Storage → Monitor → Keyboard → CPU',
        'Printer → Mouse → RAM → Listrik',
      ],
      correctIndex: 1,
      explanation:
        'Komputer menerima masukan (Input), mengolahnya di CPU/RAM (Proses), menampilkan hasil (Output), dan menyimpannya ke Storage.',
    },
    {
      id: 'l0-q6',
      relatedTask: 'L0-P2 · IPO Kehidupan Sehari-hari',
      question:
        'Saat kamu merekam pesan suara tugas memakai mikrofon lalu memutar kembali hasilnya agar terdengar lewat speaker, mikrofon dan speaker berturut-turut berperan sebagai perangkat...',
      options: [
        'Input dan Output',
        'Output dan Storage',
        'Proses dan Input',
        'Storage dan Proses',
      ],
      correctIndex: 0,
      explanation:
        'Mikrofon menangkap suara masuk (Input), sedangkan speaker mengeluarkan hasil suara kembali ke pengguna (Output).',
    },
    {
      id: 'l0-q7',
      relatedTask: 'L0-P2 · RAM vs SSD Sehari-hari',
      question:
        'Doni sedang mengetik cerita tugas sekolah di komputer, lalu listrik tiba-tiba padam sebelum ia menyimpannya. Mengapa ketikan yang belum di-Save tersebut bisa hilang?',
      options: [
        'Karena keyboard menghapus huruf yang salah ketik secara otomatis',
        'Karena monitor ikut membuang semua isi SSD setiap kali layar gelap',
        'Karena data aktif yang sedang dikerjakan baru tersimpan sementara di RAM, belum masuk ke penyimpanan permanen (SSD)',
        'Karena CPU hanya bisa bekerja jika terhubung dengan printer',
      ],
      correctIndex: 2,
      explanation:
        'RAM bersifat sementara untuk pekerjaan yang sedang aktif; agar tidak hilang saat komputer mati, data harus disimpan permanen ke Storage (SSD/Cloud).',
    },
    {
      id: 'l0-q8',
      relatedTask: 'L0-P2 · Komponen Pemroses Sistem',
      question:
        'Ketika kamu memilih berkas lama dari SSD untuk dicetak, komponen utama yang bertugas memformat isi halaman agar siap dikirim ke printer adalah...',
      options: [
        'Kabel listrik dan meja kerja',
        'CPU (Processor) dan RAM',
        'Speaker dan mikrofon',
        'Webcam dan tombol spasi',
      ],
      correctIndex: 1,
      explanation:
        'CPU sebagai otak pengolah instruksi bersama RAM memproses dan memformat data sebelum dikirim ke perangkat Output seperti printer.',
    },
    {
      id: 'l0-q9',
      relatedTask: 'L0-P3 · Dekomposisi Sehari-hari',
      question:
        'Rina diminta menyiapkan acara lomba poster kelas dan merasa tugasnya sangat besar. Penerapan pilar Dekomposisi dalam kehidupan sehari-hari ditunjukkan dengan cara...',
      options: [
        'Menunda pekerjaan sampai mendekati hari perlombaan',
        'Menghapus seluruh rencana karena terlalu banyak yang harus dikerjakan',
        'Membuat aturan yang membingungkan peserta',
        'Memecah proyek besar menjadi bagian kecil yang rapi: buat aturan lomba, siapkan folder pengumpulan, susun rubrik juri, lalu atur pameran',
      ],
      correctIndex: 3,
      explanation:
        'Dekomposisi memecah tugas besar yang terasa rumit menjadi beberapa sub-tugas kecil agar lebih mudah dikerjakan satu per satu.',
    },
    {
      id: 'l0-q10',
      relatedTask: 'L0-P3 · Pengenalan Pola Sehari-hari',
      question:
        'Kamu melihat urutan kode arsip tugas `L0-P1`, `L0-P2`, `L0-P3` atau rumus tabel nilai berulang seperti `=SUM(B2:D2)`, `=SUM(B3:D3)`. Manfaat Pengenalan Pola pada situasi tersebut adalah...',
      options: [
        'Mengetahui aturan yang berulang sehingga langkah atau rumus berikutnya dapat diterapkan jauh lebih cepat dan konsisten',
        'Membuat komputer otomatis mengganti warna lampu keyboard',
        'Menghindari penggunaan penyimpanan SSD selamanya',
        'Mengubah semua angka menjadi gambar acak',
      ],
      correctIndex: 0,
      explanation:
        'Pengenalan pola menemukan kesamaan aturan yang berulang agar kita bisa menyelesaikan banyak tugas serupa tanpa mengulang dari nol.',
    },
    {
      id: 'l0-q11',
      relatedTask: 'L0-P3 · Abstraksi Sehari-hari',
      question:
        'Saat memesan pengantaran paket ke rumah atau meminta AI merangkum laporan nilai kelas, kita cukup memberi data inti (alamat tujuan/kolom nama & skor) tanpa menyertakan warna jaket atau cuaca hari itu. Proses menyaring informasi penting ini disebut...',
      options: [
        'Duplikasi File',
        'Abstraksi',
        'Printing',
        'Overclocking',
      ],
      correctIndex: 1,
      explanation:
        'Abstraksi fokus mengambil informasi kunci yang menentukan hasil dan mengabaikan detail pengganggu yang tidak relevan.',
    },
    {
      id: 'l0-q12',
      relatedTask: 'L0-P4 · Algoritma Sehari-hari',
      question:
        'Setiap malam, Bima menyiapkan tas sekolah secara berurutan: cek jadwal besok → masukkan buku pelajaran → siapkan kotak pensil → letakkan tas di dekat pintu agar tidak tertinggal. Kebiasaan terurut bebas bingung ini mencerminkan konsep...',
      options: [
        'Error Sistem',
        'Kerusakan Hardware',
        'Algoritma',
        'Kompresi Video',
      ],
      correctIndex: 2,
      explanation:
        'Algoritma adalah rangkaian instruksi atau langkah kerja yang disusun logis, jelas, dan berurutan dari awal hingga hasil tercapai.',
    },
    {
      id: 'l0-q13',
      relatedTask: 'L0-P4 · Presisi Instruksi',
      question:
        'Komputer dan asisten AI menjalankan perintah apa adanya. Manakah contoh instruksi yang paling presisi dan bebas makna ganda (ambigu)?',
      options: [
        'Tampilkan siswa yang nilainya ≥ 90 dari kolom Skor, lalu urutkan dari nilai tertinggi ke terendah',
        'Cari nilai anak yang bagus-bagus saja lalu rapikan sebentar',
        'Simpan file ini di mana saja asal gampang ditemukan',
        'Buatkan ringkasan yang keren pokoknya',
      ],
      correctIndex: 0,
      explanation:
        'Instruksi spesifik seperti batas angka ≥ 90 dan urutan jelas mencegah sistem salah menafsirkan keinginan pengguna.',
    },
    {
      id: 'l0-q14',
      relatedTask: 'L0-P4 · Logika Kondisi (Jika–Maka)',
      question:
        'Misalkan aturan logika kelulusan sistem adalah: "JIKA Skor Tugas ≥ 90% DAN Kecepatan Ketik ≥ 10 WPM, MAKA Lulus Level 0". Jika siswa mendapat Skor 95% tetapi kecepatannya baru 8 WPM, keputusan sistem adalah...',
      options: [
        'Langsung dianggap lulus meskipun kecepatan masih 8 WPM',
        'Menghapus seluruh nilai tugas yang sudah dikerjakan',
        'Mematikan komputer karena skor di atas 90%',
        'Belum lulus dulu; siswa diarahkan berlatih mengetik lagi hingga minimal 10 WPM agar kedua syarat terpenuhi',
      ],
      correctIndex: 3,
      explanation:
        'Kondisi logika "DAN" mewajibkan kedua syarat terpenuhi sekaligus sebelum keputusan lulus dijalankan.',
    },
    {
      id: 'l0-q15',
      relatedTask: 'Level 0 · Target Evaluasi Akhir',
      question:
        'Target ketuntasan materi dan kemampuan dasar mengetik Home Row yang diharapkan di akhir Level 0 IDS Lab adalah...',
      options: [
        'Mengetik 80 WPM hanya dengan satu jari sambil melihat keyboard',
        'Ketuntasan materi minimal 90% serta membiasakan posisi Home Row dengan target awal ≥ 10 WPM dan akurasi ≥ 90%',
        'Menghafal daftar merk keyboard tanpa pernah praktik di web',
        'Mengirim foto ruangan lab tanpa menyelesaikan latihan interaktif',
      ],
      correctIndex: 1,
      explanation:
        'Di akhir Level 0, ketuntasan belajar minimal 90% dipadukan dengan penguasaan posisi Home Row tanpa melihat tuts (target ≥ 10 WPM & akurasi ≥ 90%).',
    },
  ],
  1: [
    {
      id: 'l1-q1',
      relatedTask: 'L1-P5 · Multi-Tasking Sehari-hari',
      question:
        'Saat mengerjakan tugas dengan membaca panduan di sisi kiri dan mengetik dokumen di sisi kanan layar sekaligus, shortcut Windows untuk menata dua jendela berbagi layar 50:50 adalah...',
      options: [
        'Win + Panah Kiri / Kanan (Snap Assist)',
        'Ctrl + Alt + Delete',
        'Shift + Backspace',
        'Win + L',
      ],
      correctIndex: 0,
      explanation:
        'Snap Assist (Win + Panah Kiri/Kanan) menempelkan dua jendela berdampingan rapi sehingga kamu bisa membaca referensi dan mengetik tanpa saling menutupi.',
    },
    {
      id: 'l1-q2',
      relatedTask: 'L1-P5 · Kontrol Jendela',
      question:
        'Kamu sedang membuka banyak aplikasi lalu ingin menyembunyikan jendela dokumen sebentar ke Taskbar tanpa menutup aplikasinya. Tombol jendela yang tepat ditekan adalah...',
      options: [
        'Close (×)',
        'Minimize (–)',
        'Power Off PC',
        'Delete',
      ],
      correctIndex: 1,
      explanation:
        'Minimize mengecilkan jendela ke Taskbar sementara program tetap berjalan aktif di latar belakang.',
    },
    {
      id: 'l1-q3',
      relatedTask: 'L1-P6 · Shortcut Produktivitas',
      question:
        'Saat tidak sengaja menghapus satu paragraf penting di dokumen laporan, kombinasi tombol tercepat untuk membatalkan kesalahan terakhir (Undo) adalah...',
      options: [
        'Alt + F4',
        'Ctrl + P',
        'Ctrl + Z',
        'Ctrl + Shift + N',
      ],
      correctIndex: 2,
      explanation:
        'Ctrl + Z mengembalikan langkah sebelumnya yang baru saja terhapus atau keliru.',
    },
    {
      id: 'l1-q4',
      relatedTask: 'L1-P6 · Navigasi Cepat OS',
      question:
        'Shortcut untuk langsung membuka File Explorer dan shortcut untuk membuat folder baru seketika di dalamnya berturut-turut adalah...',
      options: [
        'Ctrl + B dan Ctrl + U',
        'Win + E dan Ctrl + Shift + N',
        'Ctrl + C dan Ctrl + V',
        'Win + L dan Esc',
      ],
      correctIndex: 1,
      explanation:
        'Win + E membuka File Explorer, dan Ctrl + Shift + N langsung membuat folder baru di lokasi aktif.',
    },
    {
      id: 'l1-q5',
      relatedTask: 'L1-P7 · Struktur Folder Kerja',
      question:
        'Kakakmu menyimpan seluruh tugas sekolah, foto liburan, dan file unduhan bercampur di Desktop hingga susah mencari berkas saat dibutuhkan. Susunan folder yang paling rapi adalah...',
      options: [
        'Buat folder bertingkat (mis. Tahun > Kategori > Proyek > Arsip)',
        'Ubah semua file menjadi tersembunyi (Hidden)',
        'Hapus semua file setiap sore hari',
        'Biarkan menumpuk di folder Downloads saja',
      ],
      correctIndex: 0,
      explanation:
        'Struktur direktori bertingkat memisahkan dokumen sesuai tahun, kategori, dan status proyek agar cepat ditemukan.',
    },
    {
      id: 'l1-q6',
      relatedTask: 'L1-P8 · Penamaan ISO Sehari-hari',
      question:
        'Agar seluruh daftar file tugas mingguan otomatis urut dari waktu terlama ke terbaru saat disortir berdasarkan nama, format tanggal terbaik di awal nama file adalah...',
      options: [
        'Tanggal-Bulan (mis. 10Des)',
        'DDMMYYYY (mis. 10122026)',
        'YYYYMMDD (mis. 20261210_Kategori_NamaFile_v01)',
        'Final_Banget_Revisi(2)',
      ],
      correctIndex: 2,
      explanation:
        'Format Tahun-Bulan-Tanggal (YYYYMMDD) membuat pengurutan abjad komputer selalu sejajar dengan urutan kalender.',
    },
    {
      id: 'l1-q7',
      relatedTask: 'L1-P9 · Ekstensi & Pencarian Cepat',
      question:
        'Di sebuah folder berisi ribuan berkas foto, audio, dan teks, kata kunci wildcard pada kotak Search Windows Explorer untuk menampilkan semua file berformat PDF saja adalah...',
      options: [
        '*.pdf',
        'pdf_tolong_tampil',
        'folder:kosong',
        '*.mp3',
      ],
      correctIndex: 0,
      explanation:
        'Simbol bintang (*) berfungsi sebagai wildcard pengganti nama apa pun yang berakhiran ekstensi .pdf.',
    },
    {
      id: 'l1-q8',
      relatedTask: 'L1-P10 · ZIP & Flashdisk Sehari-hari',
      question:
        'Setelah menyalin bahan presentasi ke flashdisk di komputer sekolah, mengapa kita wajib mengklik "Safely Remove Hardware / Eject" sebelum mencabutnya?',
      options: [
        'Agar flashdisk berubah warna lampunya',
        'Untuk memastikan proses penulisan data ke memori USB sudah tuntas sempurna sehingga file tidak rusak (corrupt)',
        'Agar ukuran file bertambah dua kali lipat',
        'Karena komputer akan mati jika tidak diklik',
      ],
      correctIndex: 1,
      explanation:
        'Eject memastikan tidak ada cache data yang masih ditulis saat daya listrik USB diputus.',
    },
    {
      id: 'l1-q9',
      relatedTask: 'L1-P10 · Kompresi Arsip ZIP',
      question:
        'Kamu hendak mengumpulkan 10 foto dokumentasi dan 3 dokumen Word dalam satu kali kirim agar folder tetap utuh dan ukurannya lebih ringkas. Tindakan paling tepat adalah...',
      options: [
        'Mengirim 13 file satu per satu lewat pesan terpisah',
        'Mengubah ekstensi semua foto menjadi .txt',
        'Menyatukan semua file ke satu folder lalu mengompresnya menjadi file .zip',
        'Memotret layar komputer dengan kamera HP',
      ],
      correctIndex: 2,
      explanation:
        'Kompresi .zip membungkus banyak file & subfolder ke dalam satu arsip ringkas dan menjaga struktur folder aslinya.',
    },
    {
      id: 'l1-q10',
      relatedTask: 'L1-P11 · Ukuran Kertas & Orientasi',
      question:
        'Kamu mencetak jadwal piket kelas yang memiliki banyak kolom melebar ke samping, dan hasilnya terpotong jika memakai kertas tegak. Pengaturan Page Setup terbaik adalah...',
      options: [
        'Biarkan Portrait namun hapus separuh kolom hari',
        'Ganti Orientasi menjadi Landscape (mendatar) dan gunakan margin Narrow agar seluruh kolom muat utuh',
        'Ubah format file menjadi audio .mp3',
        'Matikan fitur Print Preview',
      ],
      correctIndex: 1,
      explanation:
        'Orientasi Landscape memutar lembar halaman mendatar sehingga tabel berkolom lebar muat tanpa terpotong.',
    },
    {
      id: 'l1-q11',
      relatedTask: 'L1-P12 · Header, Footer & Section Break',
      question:
        'Pada makalah sekolah, halaman Kata Pengantar bernomor Romawi (`i, ii`), sedangkan Bab I harus mulai dari angka `1`, sementara halaman Sampul (Cover) tidak diberi nomor. Fitur yang dipakai untuk memisahkan format halaman tersebut adalah...',
      options: [
        'Menekan tombol Spasi sampai ke halaman baru',
        'Menghapus seluruh Footer',
        'Mengganti nama file menjadi angka romawi',
        'Section Break (Next Page), memutus Link to Previous, dan mencentang Different First Page pada Cover',
      ],
      correctIndex: 3,
      explanation:
        'Section Break memungkinkan format penomoran halaman berbeda di tiap bagian, dan Different First Page menyembunyikan nomor pada Cover.',
    },
    {
      id: 'l1-q12',
      relatedTask: 'L1-P13 · Ekspor PDF Portabel',
      question:
        'Saat mengirim file `.docx` ke WhatsApp grup, posisi tabel dan huruf sering berantakan saat dibuka di HP teman. Format ekspor apa yang menjaga tata letak tetap terkunci persis sama di semua perangkat?',
      options: [
        '.pdf (Portable Document Format)',
        '.txt (Teks Polos)',
        '.exe',
        '.zip kosong',
      ],
      correctIndex: 0,
      explanation:
        'PDF menanamkan tata letak dan tampilan halaman sehingga hasilnya konsisten baik dibuka di HP, tablet, maupun komputer lain.',
    },
    {
      id: 'l1-q13',
      relatedTask: 'L1-P14 · Print Dialog & Hemat Kertas',
      question:
        'Kamu diminta mencetak 3 rangkap makalah 5 halaman sekaligus agar tiap bundel langsung tersusun urut (`1–5`, `1–5`, `1–5`), tetapi kamu hanya butuh halaman 1, dan halaman 3 sampai 5 saja. Pengaturan Print Dialog yang tepat adalah...',
      options: [
        'Pages: All Pages · Uncollated',
        'Pages: 1, 3-5 · Copies: 3 · Aktifkan Collate',
        'Pages: 1+3 · Copies: 1',
        'Hapus halaman 2 dari file selamanya',
      ],
      correctIndex: 1,
      explanation:
        'Rentang `1, 3-5` mencetak selektif tanpa halaman 2, sementara `Collate` mencetak urut per set lengkap.',
    },
    {
      id: 'l1-q14',
      relatedTask: 'L1-P15 · Masalah Printer Sehari-hari',
      question:
        'Ketika lampu indikator printer berkedip dan kertas macet tersangkut di tengah proses cetak (*Paper Jam*), tindakan paling aman agar mekanisme printer tidak rusak adalah...',
      options: [
        'Tarik kertas miring dengan paksa sambil printer menyala',
        'Tekan tombol Print 10 kali lagi untuk mendorong kertas',
        'Matikan printer terlebih dahulu, buka penutup sesuai petunjuk, lalu tarik kertas perlahan searah jalur keluar kertas',
        'Tiup atau siram baki kertas dengan air',
      ],
      correctIndex: 2,
      explanation:
        'Mematikan daya dan menarik searah jalur gulungan mencegah kertas sobek tertinggal di sensor atau mematahkan roller printer.',
    },
    {
      id: 'l1-q15',
      relatedTask: 'L1-P16 · Evaluasi Akhir Level 1',
      question:
        'Target ketuntasan praktik mengetik 10 jari (gabungan baris Top, Home, Bottom, & Number Row) di akhir Level 1 adalah...',
      options: [
        '5 WPM dengan melihat tombol satu per satu',
        '60 WPM hanya memakai dua telunjuk',
        'Tidak perlu memperhatikan kesalahan ketik sama sekali',
        'Kecepatan 15–20 WPM dengan akurasi minimal 92%',
      ],
      correctIndex: 3,
      explanation:
        'Di akhir Level 1 siswa ditargetkan menguasai kombinasi baris huruf & angka dengan kecepatan 15–20 WPM dan akurasi ≥ 92%.',
    },
  ],
  2: [
    {
      id: 'l2-q1',
      relatedTask: 'L2-P17 · Keamanan Akun Sehari-hari',
      question:
        'Agar akun Google siswa tidak mudah dibobol walau kata sandi sempat diketahui orang lain, fitur keamanan lapisan kedua yang wajib diaktifkan adalah...',
      options: [
        'Verifikasi 2 Langkah (2FA / Google Authenticator)',
        'Menghapus semua label di Gmail',
        'Menyamakan password dengan tanggal lahir',
        'Membagikan tautan Drive ke siapa saja (Public)',
      ],
      correctIndex: 0,
      explanation:
        '2FA meminta kode atau persetujuan tambahan dari ponsel Anda setiap kali ada percobaan login dari perangkat baru.',
    },
    {
      id: 'l2-q2',
      relatedTask: 'L2-P17 · Anti-Phishing Sehari-hari',
      question:
        'Kamu menerima pesan email mendesak berbunyi "Akun sekolah Anda akan ditutup hari ini, segera klik link ini dan masukkan password Gmail Anda!". Sikap paling aman adalah...',
      options: [
        'Langsung klik link dan ketikkan password agar akun tidak ditutup',
        'Cek alamat pengirim asli, jangan klik tautan mencurigakan, dan laporkan sebagai Phishing/Spam',
        'Teruskan tautan tersebut ke seluruh teman satu kelas',
        'Tulis kode OTP di kolom balasan email',
      ],
      correctIndex: 1,
      explanation:
        'Pesan mendesak yang meminta password lewat tautan luar merupakan teknik penipuan phishing.',
    },
    {
      id: 'l2-q3',
      relatedTask: 'L2-P18 · Privasi Email (Cc vs Bcc)',
      question:
        'Panitia OSIS ingin mengirim email pengumuman ke 40 peserta lomba sekaligus tanpa membuat alamat email pribadi satu peserta terlihat oleh peserta lain. Kolom penerima yang digunakan adalah...',
      options: [
        'Tulis seluruh 40 alamat di kolom Cc',
        'Tulis seluruh 40 alamat di baris Subject',
        'Masukkan 40 alamat penerima di kolom Bcc (Blind Carbon Copy)',
        'Kirim ke folder Trash dulu',
      ],
      correctIndex: 2,
      explanation:
        'Bcc menyembunyikan daftar alamat email penerima satu dengan lainnya untuk menjaga privasi.',
    },
    {
      id: 'l2-q4',
      relatedTask: 'L2-P19 · Etika Gmail & Lampiran',
      question:
        'Saat mengirim lamaran atau tugas resmi lewat Gmail dengan isi pesan "Terlampir laporan kegiatan kelompok", hal yang paling penting dicek sebelum menekan Send adalah...',
      options: [
        'Pastikan baris Subject informatif, Signature jelas, dan file lampiran (Attachment) benar-benar sudah terunggah',
        'Kosongkan baris Subject agar terlihat misterius',
        'Hapus file lampiran setelah diunggah',
        'Kirim email tanpa salam pembuka maupun penutup',
      ],
      correctIndex: 0,
      explanation:
        'Subject yang jelas, identitas pengirim (Signature), dan kelengkapan attachment adalah kunci korespondensi profesional.',
    },
    {
      id: 'l2-q5',
      relatedTask: 'L2-P20 · Kuota Cloud Google',
      question:
        'Tiba-tiba kamu tidak dapat menerima email baru di Gmail karena notifikasi "Storage is full (15 GB)". Mengapa menghapus file video besar di Google Drive dapat langsung memulihkan Gmail?',
      options: [
        'Karena Google Drive, Gmail, dan Google Photos berbagi satu kuota penyimpanan yang sama',
        'Karena Gmail menggunakan kapasitas RAM printer',
        'Karena menghapus file di Drive otomatis mengganti alamat email',
        'Karena email tidak pernah memakai ruang penyimpanan',
      ],
      correctIndex: 0,
      explanation:
        'Ruang penyimpanan akun Google (15 GB gratis) dipakai bersama oleh Drive, Gmail, dan Photos.',
    },
    {
      id: 'l2-q6',
      relatedTask: 'L2-P21 · Hak Akses Google Drive',
      question:
        'Mentor ingin memberi catatan saran perbaikan pada tugas makalah tim kamu di Google Drive, namun TIDAK boleh menghapus atau mengubah naskah asli secara langsung. Hak akses yang tepat adalah...',
      options: [
        'Editor penuh untuk publik',
        'Commenter',
        'Owner transfer',
        'Blocked',
      ],
      correctIndex: 1,
      explanation:
        'Commenter mengizinkan peninjau memberi komentar dan saran tanpa mengubah isi dokumen asli secara langsung.',
    },
    {
      id: 'l2-q7',
      relatedTask: 'L2-P22 · Version History Docs',
      question:
        'Saat mengerjakan laporan kelompok bersama di Google Docs, temanmu tidak sengaja menghapus 1 bab penuh dan menutup browser. Cara paling cepat mengembalikan naskah sebelum terhapus adalah...',
      options: [
        'Mengetik ulang satu bab dari awal',
        'Membuka File → Version history → See version history lalu memilih Restore pada versi sebelumnya',
        'Menekan Ctrl+P untuk mencetak kosong',
        'Menghapus dokumen ke Trash',
      ],
      correctIndex: 1,
      explanation:
        'Version History merekam setiap perubahan dokumen kolaboratif sehingga versi lama aman dipulihkan kapan saja.',
    },
    {
      id: 'l2-q8',
      relatedTask: 'L2-P23 · Heading & Outline Docs',
      question:
        'Untuk membuat laporan panjang di Google Docs agar langsung membentuk kerangka navigasi (*Document Outline*) dan siap dijadikan Daftar Isi otomatis, judul tiap bab sebaiknya diformat memakai...',
      options: [
        'Memperbesar huruf manual tanpa Style',
        'Styles Heading 1, Heading 2, dan Heading 3',
        'Mengetik seluruh judul dengan huruf miring saja',
        'Menaruh judul di dalam Footer',
      ],
      correctIndex: 1,
      explanation:
        'Styles Heading memberi struktur hierarki resmi yang dibaca otomatis untuk Outline dan Daftar Isi.',
    },
    {
      id: 'l2-q9',
      relatedTask: 'L2-P24 · Sheets Freeze & Data Bersih',
      question:
        'Saat mengetik daftar harga barang pada tabel Google Sheets, mengapa menulis angka murni (`25000`) lalu memformat mata uang jauh lebih tepat daripada mengetik huruf `Rp 25.000` manual?',
      options: [
        'Agar sel tetap terbaca sebagai Number (angka) sehingga dapat dihitung rumus tanpa error',
        'Karena Google Sheets tidak memiliki huruf R dan p',
        'Agar baris judul otomatis ikut bergeser hilang',
        'Supaya harga berubah menjadi tanggal kalender',
      ],
      correctIndex: 0,
      explanation:
        'Mengetik teks "Rp" manual mengubah sel menjadi Text; gunakan angka murni lalu Format → Number → Currency.',
    },
    {
      id: 'l2-q10',
      relatedTask: 'L2-P25 · Referensi Absolut ($)',
      question:
        'Harga barang di `B3`, jumlah beli di `C3`, dan persentase pajak tunggal berada di sel `F2`. Agar alamat sel pajak TIDAK ikut turun ke `F3, F4...` ketika rumus diseret ke bawah, penulisannya adalah...',
      options: [
        '=B3*C3*F2',
        '=B3+C3-F2',
        '=B3*C3*$F$2',
        '=$B$3+$C$3*F2',
      ],
      correctIndex: 2,
      explanation:
        'Simbol dolar (`$F$2`) mengunci kolom F dan baris 2 secara absolut saat rumus disalin ke baris lain.',
    },
    {
      id: 'l2-q11',
      relatedTask: 'L2-P26 · Google Slides Master',
      question:
        'Agar logo kegiatan muncul konsisten di pojok kanan atas pada seluruh 20 slide presentasi sekaligus tanpa menempelnya satu per satu, pengaturan yang digunakan di Google Slides adalah...',
      options: [
        'Copy-paste logo 20 kali secara manual',
        'Slide → Edit theme (Slide Master)',
        'Menghapus slide 2 sampai 20',
        'Mengubah presentasi menjadi teks Notepad',
      ],
      correctIndex: 1,
      explanation:
        'Slide Master (`Slide → Edit theme`) menyatukan desain tata letak, font, dan elemen berulang di seluruh slide.',
    },
    {
      id: 'l2-q12',
      relatedTask: 'L2-P27 & P28 · Google Forms Percabangan',
      question:
        'Pada Google Forms pendaftaran acara, responden yang memilih "Siswa Internal" diarahkan ke Bagian Kelas, sedangkan pilihan "Tamu Umum" diarahkan ke Bagian Asal Sekolah. Fitur ini menggunakan...',
      options: [
        'Add Section dan opsi "Go to section based on answer"',
        'Checkboxes acak tanpa section',
        'Linear scale 1–5',
        'Mengirim dua formulir terpisah secara manual',
      ],
      correctIndex: 0,
      explanation:
        'Section branching mengarahkan alur pertanyaan form secara otomatis mengikuti pilihan jawaban responden.',
    },
    {
      id: 'l2-q13',
      relatedTask: 'L2-P29 · Google Calendar Sehari-hari',
      question:
        'Kamu mengadakan sesi belajar kelompok rutin setiap hari Sabtu jam 10.00 WIB sepanjang semester. Cara terpraktis agar agenda muncul otomatis tiap pekan tanpa input ulang berkali-kali adalah...',
      options: [
        'Mengetik alarm manual tiap Jumat malam',
        'Mengatur fitur perulangan di Google Calendar: Weekly on Saturday serta mengundang email anggota tim (Add guests)',
        'Mengirim 20 lembar PDF jadwal lewat pos',
        'Mengubah zona waktu laptop tiap hari',
      ],
      correctIndex: 1,
      explanation:
        'Recurring event plus Add guests memastikan seluruh anggota mendapat pengingat jadwal rutin & link rapat otomatis.',
    },
    {
      id: 'l2-q14',
      relatedTask: 'L2-P30 · Google Meet Etika Daring',
      question:
        'Saat diminta mempresentasikan materi lewat Google Meet sementara tab browser lain sedang membuka chat pribadi, tindakan teraman & paling profesional adalah...',
      options: [
        'Membagikan seluruh layar ("Your entire screen") bersama chat pribadi',
        'Menyalakan kamera dan mikrofon semua teman secara paksa',
        'Memilih Present "A window" atau "A tab" khusus slide presentasi saja serta mematikan mic (Ctrl+D) saat tidak berbicara',
        'Membagikan password akun di kolom chat Meet',
      ],
      correctIndex: 2,
      explanation:
        'Presentasi per tab/window menjaga privasi layar, dan shortcut Ctrl+D membantu rapat bebas suara latar bising.',
    },
    {
      id: 'l2-q15',
      relatedTask: 'L2-P31 & P32 · Integrasi & Target Ketik',
      question:
        'Urutan alur kerja ekosistem Google untuk membuat acara webinar sekolah dari awal hingga hari-H, sekaligus target ketik 10 jari Level 2 yang tepat adalah...',
      options: [
        'Google Docs (proposal) → Forms (registrasi) → Sheets (rekap) → Calendar/Meet (undangan), dengan target ketik 20 WPM akurasi >85%',
        'Calendar dulu → hapus Sheets → kirim tanpa Docs, dengan target 5 WPM saja',
        'Memakai satu file .txt polos tanpa formulir pendaftaran',
        'Menggunakan password 4 angka agar cepat masuk',
      ],
      correctIndex: 0,
      explanation:
        'Integrasi menyeluruh Docs → Forms → Sheets → Calendar/Meet mengotomasi alur kegiatan, dan target ketik Level 2 adalah 20 WPM (>85% akurasi).',
    },
  ],
  3: [
    {
      id: 'l3-q1',
      relatedTask: 'L3–P33 · Surat Resmi',
      question:
        'Pada surat resmi dinas instansi, penataan **Kop Surat** di bagian paling atas halaman standar kantor biasanya memakai perataan dan pembatas berupa...',
      options: [
        'Rata tengah (Center) dengan huruf kapital tebal pada nama instansi + garis batas horizontal di bawahnya',
        'Rata kanan dengan ukuran font 6 pt tanpa alamat',
        'Warna latar hitam penuh sepanjang halaman',
        'Ditulis di bagian footer halaman terakhir',
      ],
      correctIndex: 0,
      explanation:
        'Kop surat resmi umumnya diratakan tengah (atau sejajar logo) dengan identitas instansi jelas dan dipisahkan garis batas dari isi surat.',
    },
    {
      id: 'l3-q2',
      relatedTask: 'L3–P33 · Kop Gambar & E-Sign',
      question:
        'Setelah mengunduh gambar **Kop Surat (.PNG)** dan **E-Sign tanda tangan** lalu menyisipkannya ke Google Docs lewat `Insert → Image`, agar gambar tanda tangan rapi berada di atas nama terang dan tabel tidak bergeser, pengaturan terbaiknya adalah...',
      options: [
        'Pasang Kop di area paling atas/Header, lalu letakkan gambar E-Sign di dalam sel kolom tanda tangan dengan ukuran proporsional (Wrap text / In line rapi)',
        'Ubah ukuran gambar E-Sign menjadi memenuhi seluruh halaman A4',
        'Hapus seluruh isi paragraf surat agar gambar muat',
        'Ubah jenis file gambar menjadi .mp3 terlebih dahulu',
      ],
      correctIndex: 0,
      explanation:
        'Memasang Kop di Header/atas halaman dan menyisipkan gambar E-Sign ke dalam sel blok tanda tangan menjaga susunan surat resmi tetap stabil saat dicetak.',
    },
    {
      id: 'l3-q3',
      relatedTask: 'L3–P34 · Daftar Isi Otomatis',
      question:
        'Agar fitur **Insert → Table of contents** (Daftar Isi Otomatis) di Google Docs dapat memunculkan seluruh judul BAB dan sub-bab beserta nomor halamannya, tiap judul bab wajib diformat dengan...',
      options: [
        'Styles Heading 1 (untuk BAB) dan Heading 2 (untuk sub-bab)',
        'Teks biasa yang ditebalkan (Bold) secara manual tanpa Heading',
        'Superscript dan garis coret (Strikethrough)',
        'Kotak komentar @mention',
      ],
      correctIndex: 0,
      explanation:
        'Google Docs hanya membaca paragraf ber-style Heading 1–3 untuk membangun Outline dan Daftar Isi otomatis.',
    },
    {
      id: 'l3-q4',
      relatedTask: 'L3–P35 · Formulir Cetak',
      question:
        'Agar blok tanda tangan *Orang Tua/Wali* (kiri) dan *Calon Peserta* (kanan) di bagian bawah formulir cetak tetap sejajar rapi dan tidak bergeser saat dicetak, cara terbaik membuatnya di Google Docs adalah...',
      options: [
        'Menempatkannya di dalam tabel 2 kolom lalu menyembunyikan garis tepinya (Border width 0 pt)',
        'Menekan tombol spasi 80 kali berturut-turut',
        'Memakai perataan teks rata tengah untuk kedua sisi sekaligus',
        'Menjadikan dokumen berukuran Landscape 1 cm',
      ],
      correctIndex: 0,
      explanation:
        'Tabel 2 kolom tanpa border menjaga kolom kiri dan kanan sejajar presisi di berbagai printer tanpa merusak jarak.',
    },
    {
      id: 'l3-q5',
      relatedTask: 'L3–P36 · Dasar Tabel & SUM/AVERAGE',
      question:
        'Di rentang sel `C2:C10` berisi nilai ujian siswa dalam bentuk angka, rumus Google Sheets untuk mencari **nilai rata-rata** adalah...',
      options: [
        '=AVERAGE(C2:C10)',
        '=COUNT(C2:C10)',
        '=MAX(C2:C10)',
        '=SUM(C2+C10)',
      ],
      correctIndex: 0,
      explanation:
        '=AVERAGE(rentang) menghitung rata-rata aritmatika angka dalam rentang sel, sedangkan =COUNT menghitung jumlah sel angka.',
    },
    {
      id: 'l3-q6',
      relatedTask: 'L3–P37 · COUNT vs COUNTA',
      question:
        'Perbedaan fungsi **=COUNT(A2:A10)** dan **=COUNTA(A2:A10)** saat mengolah daftar siswa adalah...',
      options: [
        'COUNT hanya menghitung sel berisi angka, sedangkan COUNTA menghitung semua sel yang terisi (baik teks nama maupun angka)',
        'COUNTA hanya menghitung sel yang berwarna merah',
        'COUNT digunakan untuk menggambar grafik lingkaran',
        'Keduanya hanya bekerja jika sel dikosongkan',
      ],
      correctIndex: 0,
      explanation:
        'Untuk menghitung jumlah nama siswa (teks), gunakan =COUNTA; untuk menghitung banyaknya kolom nilai (angka), gunakan =COUNT.',
    },
    {
      id: 'l3-q7',
      relatedTask: 'L3–P39 · Fungsi IF Tunggal',
      question:
        'Jika kolom `C2` berisi jumlah bayaran siswa dan syarat minimal lunas adalah `500000`, penulisan rumus **IF tunggal** yang benar untuk menampilkan `"Lunas"` atau `"Belum Lunas"` adalah...',
      options: [
        '=IF(C2>=500000,"Lunas","Belum Lunas")',
        '=IF(C2>=500000;Lunas;Belum)',
        '=SUM(C2>=500000,"Lunas")',
        '=IF("Lunas",C2,500000)',
      ],
      correctIndex: 0,
      explanation:
        'Sintaks dasar =IF(kondisi, nilai_jika_benar, nilai_jika_salah) mewajibkan teks keluaran diapit tanda kutip ganda.',
    },
    {
      id: 'l3-q8',
      relatedTask: 'L3–P41 · Nested IF & AND',
      question:
        'Untuk lulus sertifikat, siswa harus memenuhi **dua syarat sekaligus**: Nilai Akhir (`B2`) minimal `75` **DAN** Kehadiran (`C2`) minimal `80%`. Rumus logika yang tepat adalah...',
      options: [
        '=IF(AND(B2>=75,C2>=80),"Lolos","Belum Lolos")',
        '=IF(OR(B2=0,C2=0),"Lolos","Belum Lolos")',
        '=COUNT(B2,C2)',
        '=MAX(B2,C2)>=75',
      ],
      correctIndex: 0,
      explanation:
        'Fungsi AND(syarat1, syarat2) hanya bernilai TRUE apabila seluruh syarat di dalamnya terpenuhi bersamaan.',
    },
    {
      id: 'l3-q9',
      relatedTask: 'L3–P40 · SUMIF & COUNTIF',
      question:
        'Dalam tabel transaksi di mana kolom `B2:B20` adalah nama Divisi dan kolom `D2:D20` adalah Biaya (Rp), rumus untuk menghitung **total biaya khusus Divisi "Akademik"** adalah...',
      options: [
        '=SUMIF(B2:B20,"Akademik",D2:D20)',
        '=COUNTIF(B2:B20,"Akademik",D2:D20)',
        '=AVERAGE(B2:D20)',
        '=VLOOKUP("Akademik",D2:D20,1,FALSE)',
      ],
      correctIndex: 0,
      explanation:
        '=SUMIF(rentang_kriteria, kriteria, rentang_angka) menjumlahkan nominal pada baris yang memenuhi kriteria tertentu.',
    },
    {
      id: 'l3-q10',
      relatedTask: 'L3–P42 · SUMIFS Multi-Kriteria',
      question:
        'Pada rumus **=SUMIFS(D2:D20, B2:B20, "Bandung", C2:C20, "Lunas")**, di manakah posisi rentang angka yang akan dijumlahkan?',
      options: [
        'Di argumen paling depan (D2:D20), diikuti pasangan rentang & kriteria syaratnya',
        'Di argumen paling belakang setelah semua syarat',
        'Tidak perlu memasukkan kolom angka sama sekali',
        'Digabung dengan teks "Bandung" dalam satu sel',
      ],
      correctIndex: 0,
      explanation:
        'Berbeda dengan SUMIF (angka di akhir), pada SUMIFS rentang jumlah (sum_range) selalu ditempatkan di argumen pertama.',
    },
    {
      id: 'l3-q11',
      relatedTask: 'L3–P43 · VLOOKUP Exact Match',
      question:
        'Dalam rumus **=VLOOKUP(E2, $A$2:$C$50, 3, FALSE)**, angka `3` dan kata `FALSE` berturut-turut berarti...',
      options: [
        'Ambil data dari kolom ke-3 tabel referensi, dan cari kecocokan kode yang persis sama (Exact Match)',
        'Jumlahkan 3 baris teratas secara acak',
        'Hapus kolom ke-3 jika ada kesalahan ketik',
        'Urutkan tabel menjadi 3 bagian lalu tutup file',
      ],
      correctIndex: 0,
      explanation:
        'Argumen col_index_num (3) menunjuk urutan kolom hasil dari kiri tabel, dan FALSE memastikan pencarian tepat 100%.',
    },
    {
      id: 'l3-q12',
      relatedTask: 'L3–P44 · XLOOKUP & IFERROR',
      question:
        'Saat kode barang yang dicari tidak ada di tabel master, VLOOKUP menampilkan error `#N/A`. Cara mempercantik tampilan agar muncul tulisan `"Kode Tidak Ada"` adalah...',
      options: [
        'Membungkus dengan =IFERROR(..., "Kode Tidak Ada") atau memakai parameter fallback pada =XLOOKUP(...)',
        'Menghapus seluruh isi tabel master',
        'Mengetik huruf #N/A secara manual di semua baris',
        'Mengubah format sel menjadi Currency',
      ],
      correctIndex: 0,
      explanation:
        '=IFERROR dan parameter [missing_value] pada =XLOOKUP mengganti pesan error teknis seperti #N/A dengan keterangan yang ramah pengguna.',
    },
    {
      id: 'l3-q13',
      relatedTask: 'L3–P38 · Data Validation',
      question:
        'Agar petugas kasir tidak salah mengetik metode pembayaran (misalnya terkadang menulis "TRF", "tf", atau "Transfr"), fitur Google Sheets yang dipasang di kolom tersebut adalah...',
      options: [
        'Data → Data validation (Dropdown pilihan: Cash, Transfer, QRIS)',
        'Insert → Chart',
        'File → Page setup',
        'View → Zoom 50%',
      ],
      correctIndex: 0,
      explanation:
        'Dropdown Data Validation membatasi entri sel pada opsi baku sehingga rumus =SUMIF dan =COUNTIF tidak gagal membaca data.',
    },
    {
      id: 'l3-q14',
      relatedTask: 'L3–P37 · Sorting & Filter Views',
      question:
        'Kamu dan teman tim sedang membuka satu file database Google Sheets secara bersamaan. Agar penyaringan (filter) kelas yang kamu lakukan tidak mengubah tampilan layar temanmu, fitur terbaik yang dipilih adalah...',
      options: [
        'Data → Filter views → Create new filter view',
        'Menghapus baris kelas lain sementara',
        'Sort 1 kolom nilai saja tanpa kolom nama',
        'Menutup browser tanpa menyimpan',
      ],
      correctIndex: 0,
      explanation:
        'Filter Views bekerja lokal hanya pada tampilan pengguna yang mengaktifkannya tanpa mengganggu kolaborator lain.',
    },
    {
      id: 'l3-q15',
      relatedTask: 'L3–P45–46 · Kas & Stok Inventaris',
      question:
        'Pada Buku Kas Harian (`Masuk` di C3, `Keluar` di D3, `Saldo sebelumnya` di E2) dan Stok Barang (`Sisa` di F2 < 5), kombinasi rumus paling tepat adalah...',
      options: [
        'Saldo kas =E2+C3-D3 dan status alarm stok =IF(F2<5,"Stok Menipis","Aman")',
        'Saldo kas =C3*D3 dan status stok =MAX(F2)',
        'Saldo kas =COUNTIF(C3,D3) dan status stok =SUM(F2)',
        'Menghitung saldo secara manual memakai kalkulator meja',
      ],
      correctIndex: 0,
      explanation:
        'Saldo berjalan menambah pemasukan dan mengurangi pengeluaran dari saldo baris sebelumnya, sementara IF mendeteksi batas stok minimum.',
    },
  ],
  4: [
    {
      id: 'l4-q1',
      relatedTask: 'Tugas 1',
      question: 'Keunggulan fungsi =IFS() dibanding =IF() tunggal saat menentukan predikat A, B, atau C adalah...',
      options: [
        '=IFS() bisa menguji beberapa syarat berurutan tanpa harus menumpuk banyak kurung tutup IF di dalam IF',
        '=IFS() hanya bisa dipakai untuk huruf bukan angka',
        '=IFS() selalu menghasilkan error',
        '=IFS() tidak memakai tanda sama dengan',
      ],
      correctIndex: 0,
      explanation: 'IFS mengevaluasi pasangan syarat dan hasil secara berurutan sehingga rumus jauh lebih bersih dibaca.',
    },
    {
      id: 'l4-q2',
      relatedTask: 'Tugas 1',
      question: 'Urutan pengujian syarat yang benar dalam =IFS() jika skor ≥ 90 adalah A dan skor ≥ 80 adalah B yaitu...',
      options: [
        '=IFS(C2>=80;"B";C2>=90;"A")',
        '=IFS(C2>=90;"A";C2>=80;"B";TRUE;"C")',
        '=IFS(C2="A";90;C2="B";80)',
        '=IFS(C2<0;"A";C2>100;"B")',
      ],
      correctIndex: 1,
      explanation: 'Syarat lebih tinggi (≥ 90) harus dicek lebih dulu karena IFS berhenti pada kondisi benar pertama; TRUE bertindak sebagai nilai default.',
    },
    {
      id: 'l4-q3',
      relatedTask: 'Tugas 1',
      question: 'Dalam rumus logika AND(A2>=90; B2>=80), hasil akhirnya bernilai TRUE apabila...',
      options: [
        'Salah satu syarat saja terpenuhi',
        'Kedua syarat A2>=90 DAN B2>=80 terpenuhi bersamaan',
        'Kedua syarat bernilai salah',
        'Sel A2 dan B2 kosong',
      ],
      correctIndex: 1,
      explanation: 'Fungsi logika AND hanya menghasilkan TRUE jika semua kondisi di dalamnya benar.',
    },
    {
      id: 'l4-q4',
      relatedTask: 'Tugas 1',
      question: 'Berbeda dengan AND, fungsi logika OR(A2="Lulus"; B2>=90) akan menghasilkan TRUE bila...',
      options: [
        'Minimal salah satu syarat terpenuhi',
        'Semua syarat harus salah',
        'Hanya sel teks yang dihitung',
        'Angka berada di bawah nol',
      ],
      correctIndex: 0,
      explanation: 'OR menghasilkan TRUE cukup apabila minimal satu dari syaratnya terpenuhi.',
    },
    {
      id: 'l4-q5',
      relatedTask: 'Tugas 2',
      question: 'Pesan error "#DIV/0!" pada Google Sheets muncul akibat...',
      options: [
        'Teks terlalu panjang',
        'Rumus melakukan pembagian dengan angka nol atau sel pembagi kosong',
        'Nama fungsi adalah SUM',
        'Spreadsheet berada di Locale Indonesia',
      ],
      correctIndex: 1,
      explanation: '#DIV/0! terjadi saat pembagi bernilai 0 atau kosong.',
    },
    {
      id: 'l4-q6',
      relatedTask: 'Tugas 2',
      question: 'Penulisan rumus yang tepat untuk mengganti error pembagian A2/B2 menjadi angka 0 atau teks "-" adalah...',
      options: [
        '=IFERROR(A2/B2; "-")',
        '=ERRORIF(A2/B2)',
        '=IFS(A2/B2; 0)',
        '=TRIM(A2/B2)',
      ],
      correctIndex: 0,
      explanation: 'IFERROR(nilai; nilai_jika_error) menangkap error rumus dan menggantinya dengan nilai aman.',
    },
    {
      id: 'l4-q7',
      relatedTask: 'Tugas 3',
      question: 'Jika sel A2 berisi ID siswa "DEA-B03-012", hasil dari rumus =LEFT(A2; 3) adalah...',
      options: ['012', 'B03', 'DEA', 'DEA-B'],
      correctIndex: 2,
      explanation: 'LEFT(teks; 3) mengambil 3 karakter pertama dari sebelah kiri, yaitu "DEA".',
    },
    {
      id: 'l4-q8',
      relatedTask: 'Tugas 3',
      question: 'Pada teks "DEA-B03-012", rumus untuk mengambil 3 karakter nomor urut paling kanan ("012") adalah...',
      options: ['=RIGHT(A2; 3)', '=LEFT(A2; 3)', '=MID(A2; 1; 3)', '=TRIM(A2)'],
      correctIndex: 0,
      explanation: 'RIGHT(teks; jumlah) mengambil sejumlah karakter dari sisi paling kanan.',
    },
    {
      id: 'l4-q9',
      relatedTask: 'Tugas 3',
      question: 'Untuk mengambil bagian tengah "B03" dari teks "DEA-B03-012" (dimulai posisi huruf ke-5 sebanyak 3 karakter), rumusnya adalah...',
      options: ['=MID(A2; 5; 3)', '=MID(A2; 1; 3)', '=RIGHT(A2; 5)', '=TEXTJOIN("-"; TRUE; A2)'],
      correctIndex: 0,
      explanation: 'MID(teks; mulai_posisi; jumlah_karakter) mengekstrak potongan teks dari posisi tengah.',
    },
    {
      id: 'l4-q10',
      relatedTask: 'Tugas 4',
      question: 'Fungsi =TRIM(A2) berguna untuk membersihkan masalah data mentah berupa...',
      options: [
        'Angka desimal berlebih',
        'Spasi berlebih di awal, di akhir, maupun spasi ganda di antara kata',
        'Warna background sel',
        'Grafik yang terlalu lebar',
      ],
      correctIndex: 1,
      explanation: 'TRIM menghapus spasi berlebih dan menyisakan tepat 1 spasi antar kata.',
    },
    {
      id: 'l4-q11',
      relatedTask: 'Tugas 4',
      question: 'Untuk menggabungkan Nama Depan (A2) dan Nama Belakang (B2) dengan pemisah spasi sekaligus mengabaikan sel kosong, fungsi yang digunakan adalah...',
      options: [
        '=TEXTJOIN(" "; TRUE; A2:B2)',
        '=LEFT(" "; A2; B2)',
        '=IFERROR(A2; B2)',
        '=SPLIT(A2; " ")',
      ],
      correctIndex: 0,
      explanation: 'TEXTJOIN(delimiter; ignore_empty; rentang) menggabungkan beberapa teks dengan pemisah tertentu.',
    },
    {
      id: 'l4-q12',
      relatedTask: 'Tugas 4',
      question: 'Pada rumus =TEXTJOIN("-"; TRUE; A2:C2), arti argumen kedua TRUE adalah...',
      options: [
        'Mengubah semua huruf menjadi kapital',
        'Melewati/mengabaikan sel kosong agar tidak muncul tanda "-" ganda',
        'Menjumlahkan angka di dalam teks',
        'Menghapus seluruh isi sel A2:C2',
      ],
      correctIndex: 1,
      explanation: 'Argumen ignore_empty = TRUE membuat TEXTJOIN melewati sel yang kosong.',
    },
    {
      id: 'l4-q13',
      relatedTask: 'Project Lanjutan',
      question: 'Ketika kita memproses nama siswa mentah yang huruf besar-kecilnya berantakan (misal "  raFa   pRaTama "), fungsi tambahan untuk merapikan Kapital di Awal Tiap Kata adalah...',
      options: ['=PROPER(TRIM(A2))', '=LOWER(A2)', '=RIGHT(A2; 5)', '=COUNT(A2)'],
      correctIndex: 0,
      explanation: 'TRIM membersihkan spasi lalu PROPER mengubah huruf awal tiap kata menjadi kapital ("Rafa Pratama").',
    },
    {
      id: 'l4-q14',
      relatedTask: 'Project Lanjutan',
      question: 'Mengapa pada rumus teks di Google Sheets kata atau pemisah spasi harus diapit tanda kutip ganda (" ")?',
      options: [
        'Agar tampil lebih besar',
        'Karena dalam formula spreadsheet, teks/string literal wajib ditulis di dalam tanda kutip',
        'Supaya sel tidak bisa diedit',
        'Karena tanda kutip menggantikan tanda =',
      ],
      correctIndex: 1,
      explanation: 'Semua nilai string/teks di dalam rumus harus diapit tanda kutip ganda agar tidak dianggap nama sel.',
    },
    {
      id: 'l4-q15',
      relatedTask: 'Project Lanjutan',
      question: 'Dalam alur Project Lanjutan Level 4, urutan kerja terbaik mengolah 20 baris data mentah yang berantakan adalah...',
      options: [
        'Buat grafik dulu baru perbaiki ejaan manual satu per satu',
        'Bersihkan spasi (TRIM) → gabung/ekstrak identitas (TEXTJOIN, LEFT/MID/RIGHT) → hitung predikat aman (IFS + IFERROR)',
        'Hapus semua baris yang punya spasi ganda',
        'Ubah semua nilai menjadi 0',
      ],
      correctIndex: 1,
      explanation: 'Data harus dibersihkan dulu sebelum diekstrak dan diproses dengan rumus logika agar akurat.',
    },
  ],
  5: [
    {
      id: 'l5-q1',
      relatedTask: 'Tugas 1',
      question: 'Fungsi pencarian data modern di Google Sheets yang dapat mencari ke arah kanan maupun kiri tanpa batasan urutan kolom adalah...',
      options: ['=XLOOKUP()', '=VLOOKUP()', '=TRIM()', '=COUNT()'],
      correctIndex: 0,
      explanation: 'XLOOKUP mendukung pencarian ke segala arah serta memiliki argumen pesan jika data tidak ditemukan.',
    },
    {
      id: 'l5-q2',
      relatedTask: 'Tugas 1',
      question: 'Pada =VLOOKUP(A2; Katalog!A:C; 2; FALSE), angka 2 menunjukkan...',
      options: [
        'Hasil diambil dari kolom ke-2 pada tabel Katalog!A:C',
        'Pencarian dilakukan 2 kali',
        'Nilai harga dikalikan 2',
        'Hanya mengambil 2 huruf depan',
      ],
      correctIndex: 0,
      explanation: 'Argumen ke-3 VLOOKUP adalah indeks nomor kolom yang nilainya ingin ditarik.',
    },
    {
      id: 'l5-q3',
      relatedTask: 'Tugas 1',
      question: 'Nilai FALSE (atau 0) pada argumen terakhir VLOOKUP berfungsi agar pencarian memakai...',
      options: [
        'Kecocokan perkiraan (kurang lebih)',
        'Kecocokan persis (Exact Match)',
        'Urutan acak tanpa kunci',
        'Baris paling bawah saja',
      ],
      correctIndex: 1,
      explanation: 'FALSE memastikan VLOOKUP hanya mengembalikan data bila kode/kuncinya cocok persis.',
    },
    {
      id: 'l5-q4',
      relatedTask: 'Tugas 1',
      question: 'Pasangan dua fungsi klasik yang sering digabungkan agar fleksibel menarik data dari kolom mana pun adalah...',
      options: ['INDEX dan MATCH', 'SUM dan TRIM', 'LEFT dan RIGHT', 'MAX dan MIN'],
      correctIndex: 0,
      explanation: 'MATCH menemukan posisi barisnya dan INDEX mengambil nilainya dari kolom target.',
    },
    {
      id: 'l5-q5',
      relatedTask: 'Tugas 2',
      question: 'Berbeda dengan SUMIF biasa, fungsi =SUMIFS() dipakai ketika kita ingin menjumlahkan penjualan berdasarkan...',
      options: [
        'Hanya 1 baris teratas',
        'Lebih dari satu syarat sekaligus (misalnya Kategori tertentu DAN Bulan tertentu)',
        'Teks nama siswa saja tanpa angka',
        'Satu sel tetap tanpa syarat',
      ],
      correctIndex: 1,
      explanation: 'SUMIFS menjumlahkan rentang nilai yang memenuhi beberapa kriteria sekaligus.',
    },
    {
      id: 'l5-q6',
      relatedTask: 'Tugas 2',
      question: 'Letak rentang yang dijumlahkan (sum_range) pada rumus =SUMIFS() berada di...',
      options: [
        'Argumen paling pertama (di depan pasangan syarat-syarat)',
        'Argumen paling terakhir setelah semua syarat',
        'Di luar tanda kurung',
        'Tidak perlu ditulis',
      ],
      correctIndex: 0,
      explanation: 'Sintaks SUMIFS adalah =SUMIFS(sum_range; criteria_range1; criteria1; ...).',
    },
    {
      id: 'l5-q7',
      relatedTask: 'Tugas 2',
      question: 'Untuk menghitung berapa KALI transaksi terjadi untuk kategori "Alat Tulis" pada bulan "Januari", fungsi yang tepat adalah...',
      options: ['=COUNTIFS()', '=SUMIFS()', '=AVERAGE()', '=XLOOKUP()'],
      correctIndex: 0,
      explanation: 'COUNTIFS menghitung banyaknya baris/kejadian yang memenuhi banyak kriteria sekaligus.',
    },
    {
      id: 'l5-q8',
      relatedTask: 'Tugas 3',
      question: 'Fitur di Google Sheets untuk meringkas ratusan baris data transaksi secara instan menjadi tabel rekap per kategori & bulan adalah...',
      options: ['Insert → Pivot table', 'View → Gridlines', 'Tools → Notification settings', 'Format → Wrap'],
      correctIndex: 0,
      explanation: 'Pivot Table merangkum, mengelompokkan, dan menghitung data besar tanpa menulis banyak rumus manual.',
    },
    {
      id: 'l5-q9',
      relatedTask: 'Tugas 3',
      question: 'Di dalam panel editor Pivot Table, bagian untuk menempatkan kolom angka Omzet yang akan dijumlahkan adalah...',
      options: ['Rows', 'Columns', 'Values', 'Filters'],
      correctIndex: 2,
      explanation: 'Bagian Values digunakan untuk melakukan perhitungan (SUM, COUNT, AVERAGE) pada angka data.',
    },
    {
      id: 'l5-q10',
      relatedTask: 'Tugas 3',
      question: 'Tujuan mengumpulkan Pivot Table dan 2 grafik KPI ke dalam 1 sheet khusus bernama "Dashboard" adalah...',
      options: [
        'Agar pembaca langsung memahami ringkasan data dan tren penting dalam satu tampilan layar',
        'Untuk menyembunyikan data asli selamanya',
        'Supaya formula XLOOKUP berhenti bekerja',
        'Agar ukuran font tidak bisa dibaca',
      ],
      correctIndex: 0,
      explanation: 'Dashboard menyajikan informasi inti dan grafik secara ringkas untuk pengambilan keputusan cepat.',
    },
    {
      id: 'l5-q11',
      relatedTask: 'Tugas 4',
      question: 'Menu yang benar di Google Sheets untuk mengunduh workbook sebagai file Microsoft Excel (.xlsx) adalah...',
      options: [
        'File → Download → Microsoft Excel (.xlsx)',
        'Edit → Copy → .xlsx',
        'Insert → Drawing → Save',
        'Share → Publish to web',
      ],
      correctIndex: 0,
      explanation: 'File → Download menyediakan berbagai format ekspor termasuk Microsoft Excel (.xlsx).',
    },
    {
      id: 'l5-q12',
      relatedTask: 'Tugas 4',
      question: 'Setelah mengunduh Dashboard ke format .xlsx dan mengunggahnya ke Drive, mengapa sebaiknya hasilnya dibuka & dicek lagi?',
      options: [
        'Untuk memastikan tata letak, grafik, dan rumus tetap terbaca rapi tanpa terpotong',
        'Agar file berubah menjadi gambar kosong',
        'Untuk menghapus nama sheet',
        'Karena file .xlsx hanya bertahan 5 menit',
      ],
      correctIndex: 0,
      explanation: 'Pemeriksaan ulang menjamin tidak ada kolom terpotong atau rumus khusus yang bermasalah saat dibuka di Excel.',
    },
    {
      id: 'l5-q13',
      relatedTask: 'Project Lanjutan',
      question: 'Saat menarik data dari sheet berbeda bernama "Katalog Barang" (mengandung spasi), cara penulisan referensinya dalam rumus adalah...',
      options: [
        '\'Katalog Barang\'!A2:C30',
        'Katalog Barang-A2:C30',
        '[Katalog Barang]/A2:C30',
        'A2:C30@Katalog',
      ],
      correctIndex: 0,
      explanation: 'Nama sheet yang memiliki spasi harus diapit tanda petik tunggal (\'...\') diikuti tanda seru (!).',
    },
    {
      id: 'l5-q14',
      relatedTask: 'Project Lanjutan',
      question: 'Fitur interaktif yang bisa ditambahkan ke Dashboard & Pivot Table agar pembaca bisa mengklik filter kategori langsung dengan mudah adalah...',
      options: ['Data → Add a slicer', 'Tools → Spell check', 'Format → Strikethrough', 'Insert → Comment'],
      correctIndex: 0,
      explanation: 'Slicer adalah tombol filter visual yang terhubung langsung ke tabel, Pivot Table, dan grafik Dashboard.',
    },
    {
      id: 'l5-q15',
      relatedTask: 'Project Lanjutan',
      question: 'Mengapa data transaksi mentah sebaiknya dipisahkan di sheet tersendiri dari sheet Katalog dan sheet Dashboard?',
      options: [
        'Agar alur pengolahan data terstruktur, aman saat ditambah baris baru, dan tidak merusak tata letak Dashboard',
        'Agar jumlah file di Drive menjadi 10 buah',
        'Supaya rumus SUMIFS tidak berjalan',
        'Karena Sheets melarang lebih dari 5 baris per halaman',
      ],
      correctIndex: 0,
      explanation: 'Pemisahan sheet Data Mentah, Katalog, dan Dashboard adalah praktik standar agar sistem mudah dirawat.',
    },
  ],
  6: [
    {
      id: 'l6-q1',
      relatedTask: 'Tugas 1',
      question: 'Agar judul Bab dan Sub-bab di Google Docs muncul otomatis ke dalam Daftar Isi, gaya teks yang harus diterapkan adalah...',
      options: [
        'Memperbesar ukuran font secara manual sambil ditebalkan',
        'Menerapkan style Heading 1 dan Heading 2 dari toolbar Styles',
        'Menggunakan Bullet List saja',
        'Mengubah warna huruf menjadi biru',
      ],
      correctIndex: 1,
      explanation: 'Table of Contents (Daftar Isi otomatis) hanya membaca teks yang diberi style Heading.',
    },
    {
      id: 'l6-q2',
      relatedTask: 'Tugas 1',
      question: 'Menu di Google Docs untuk menyisipkan Daftar Isi otomatis beserta nomor halamannya adalah...',
      options: [
        'Insert → Table of contents → Page numbers',
        'Format → Line spacing',
        'Tools → Word count',
        'View → Show ruler',
      ],
      correctIndex: 0,
      explanation: 'Insert → Table of contents membuat daftar isi otomatis yang sinkron dengan Heading dokumen.',
    },
    {
      id: 'l6-q3',
      relatedTask: 'Tugas 1',
      question: 'Opsi apa yang dicentang pada Header/Page numbers agar halaman sampul (halaman 1) tidak memunculkan nomor halaman?',
      options: ['Different first page', 'Landscape mode', 'Double spacing', 'Pageless view'],
      correctIndex: 0,
      explanation: 'Different first page memisahkan header/footer halaman sampul dari halaman isi berikutnya.',
    },
    {
      id: 'l6-q4',
      relatedTask: 'Tugas 2',
      question: 'Saat menempel grafik dari Google Sheets ke Google Docs, agar grafik dapat diperbarui mengikuti data terbaru Sheets, pilih opsi...',
      options: ['Paste unlinked', 'Link to spreadsheet', 'Paste as plain text', 'Save as BMP'],
      correctIndex: 1,
      explanation: 'Link to spreadsheet menautkan grafik Docs ke file Sheets aslinya.',
    },
    {
      id: 'l6-q5',
      relatedTask: 'Tugas 2',
      question: 'Setelah angka di Google Sheets diubah, tombol apa yang muncul di pojok kanan atas grafik di Google Docs untuk memperbarui tampilan grafik?',
      options: ['Delete', 'Update', 'Unlink', 'Download'],
      correctIndex: 1,
      explanation: 'Ketika sumber Sheets berubah, tombol Update muncul di grafik Docs agar mentor/siswa tinggal klik untuk sinkronisasi.',
    },
    {
      id: 'l6-q6',
      relatedTask: 'Tugas 2',
      question: 'Jika kita memilih "Paste unlinked" saat menempel grafik, dampaknya adalah...',
      options: [
        'Grafik menjadi gambar biasa yang tidak bisa Update otomatis saat data Sheets berubah',
        'Grafik otomatis terhubung ke semua akun',
        'Dokumen berubah menjadi Spreadsheet',
        'Halaman sampul terhapus',
      ],
      correctIndex: 0,
      explanation: 'Paste unlinked memutus tautan sehingga perubahan di Sheets tidak akan memperbarui grafik di Docs.',
    },
    {
      id: 'l6-q7',
      relatedTask: 'Tugas 3',
      question: 'Tombol pada panel kanan editor Google Forms untuk memecah formulir menjadi Bagian 1, Bagian 2, dan seterusnya adalah...',
      options: ['Add section (ikon dua persegi panjang bertumpuk)', 'Add title', 'Import questions', 'Preview (ikon mata)'],
      correctIndex: 0,
      explanation: 'Add section membuat bagian halaman baru agar formulir mendukung alur percabangan.',
    },
    {
      id: 'l6-q8',
      relatedTask: 'Tugas 3',
      question: 'Untuk mengarahkan responden ke bagian tertentu berdasarkan pilihan jawabannya di Google Forms, menu yang diaktifkan adalah...',
      options: [
        'Ikon titik tiga pada soal → Go to section based on answer',
        'Settings → Make this a quiz',
        'Customize Theme → Color',
        'Send → Embed HTML',
      ],
      correctIndex: 0,
      explanation: 'Opsi Go to section based on answer mengatur lompatan section sesuai opsi pilihan ganda.',
    },
    {
      id: 'l6-q9',
      relatedTask: 'Tugas 3',
      question: 'Jenis pertanyaan yang bisa langsung menggunakan fitur "Go to section based on answer" adalah...',
      options: [
        'Short answer (Jawaban singkat)',
        'Multiple choice (Pilihan ganda) atau Dropdown',
        'Paragraph',
        'Time (Waktu)',
      ],
      correctIndex: 1,
      explanation: 'Alur percabangan tersedia pada pertanyaan dengan opsi tetap seperti Multiple choice dan Dropdown.',
    },
    {
      id: 'l6-q10',
      relatedTask: 'Tugas 4',
      question: 'Menu di Google Forms untuk menampung seluruh hasil isian responden langsung ke Google Sheets adalah...',
      options: ['Responses → Link to Sheets', 'Questions → Shuffle option order', 'Settings → Default', 'Theme → Header'],
      correctIndex: 0,
      explanation: 'Link to Sheets menghubungkan database jawaban Forms langsung ke spreadsheet yang terupdate real-time.',
    },
    {
      id: 'l6-q11',
      relatedTask: 'Tugas 4',
      question: 'Setelah mengklik ikon Preview (gambar mata) dan mengisi 1 simulasi data, apa yang harus dicek di tab Responses / Sheets?',
      options: [
        'Memastikan baris jawaban beserta waktu pengisian (Timestamp) langsung masuk lengkap',
        'Menghapus seluruh pertanyaan Forms',
        'Menutup browser tanpa menyimpan',
        'Mengubah link menjadi private',
      ],
      correctIndex: 0,
      explanation: 'Uji coba memastikan tidak ada alur percabangan macet dan data benar-benar masuk ke Sheets.',
    },
    {
      id: 'l6-q12',
      relatedTask: 'Tugas 4',
      question: 'Jika ada revisi judul sub-bab baru pada dokumen Google Docs, bagaimana cara memperbarui Daftar Isi yang sudah dibuat?',
      options: [
        'Mengetik ulang seluruh nomor halaman manual',
        'Klik kotak Daftar Isi lalu tekan tombol Refresh/Update table of contents',
        'Menghapus file Google Docs',
        'Mengunduh ulang browser',
      ],
      correctIndex: 1,
      explanation: 'Daftar Isi otomatis memiliki tombol Update untuk menyegarkan judul dan nomor halaman terbaru.',
    },
    {
      id: 'l6-q13',
      relatedTask: 'Project Lanjutan',
      question: 'Jika sebuah pertanyaan di Google Forms wajib diisi oleh responden sebelum menekan Next/Submit, pengaturan apa yang diaktifkan?',
      options: ['Toggle Required (Wajib diisi)', 'Description', 'Duplicate', 'Move to trash'],
      correctIndex: 0,
      explanation: 'Mengaktifkan Required mencegah formulir dikirim dengan pertanyaan penting yang masih kosong.',
    },
    {
      id: 'l6-q14',
      relatedTask: 'Project Lanjutan',
      question: 'Format file yang paling aman dikirim saat ingin mencetak laporan Google Docs agar tata letak tidak berubah di komputer mana pun adalah...',
      options: ['File → Download → PDF Document (.pdf)', 'Rich Text (.rtf)', 'Plain Text (.txt)', 'CSV'],
      correctIndex: 0,
      explanation: 'PDF mengunci posisi teks, halaman, dan grafik persis seperti rancangan di Docs.',
    },
    {
      id: 'l6-q15',
      relatedTask: 'Project Lanjutan',
      question: 'Rangkaian lengkap ekosistem Google Workspace pada Project Lanjutan Level 6 menghubungkan aplikasi...',
      options: [
        'Google Forms (kumpul data) → Google Sheets (olah & grafik) → Google Docs (laporan Linked Charts)',
        'Canva → File Explorer → Trash',
        'Calculator → Notepad → Paint',
        'Google Maps → YouTube → Drive Trash',
      ],
      correctIndex: 0,
      explanation: 'Forms mengumpulkan respons ke Sheets, lalu grafik Sheets ditautkan ke laporan formal di Docs.',
    },
  ],
  7: [
    {
      id: 'l7-q1',
      relatedTask: 'Tugas 1',
      question: 'Menu pada Google Slides untuk membuka Theme Builder dan mengatur layout, font, serta warna utama secara seragam adalah...',
      options: ['Slide → Edit theme', 'Insert → Animation', 'Format → Borders', 'Tools → Voice type'],
      correctIndex: 0,
      explanation: 'Slide → Edit theme membuka Theme Builder (Master Slide) yang mengatur semua layout sekaligus.',
    },
    {
      id: 'l7-q2',
      relatedTask: 'Tugas 1',
      question: 'Rasio layar standar presentasi modern (layar lebar) yang digunakan pada Google Slides adalah...',
      options: ['16:9 (Widescreen)', '1:1 (Square)', '9:16 (Portrait)', '2:5'],
      correctIndex: 0,
      explanation: 'Rasio 16:9 cocok dengan layar monitor, proyektor modern, dan laptop saat ini.',
    },
    {
      id: 'l7-q3',
      relatedTask: 'Tugas 1',
      question: 'Prinsip kombinasi warna 60-30-10 dalam desain presentasi berarti...',
      options: [
        '60% warna dominan/latar, 30% warna sekunder/kartu, 10% warna aksen penekanan',
        'Memakai 60 warna berbeda di tiap slide',
        '60% ukuran font, 30% gambar buram',
        'Hanya memakai warna hitam saja',
      ],
      correctIndex: 0,
      explanation: 'Aturan 60-30-10 menjaga presentasi tetap bersih, fokus, dan nyaman dipandang.',
    },
    {
      id: 'l7-q4',
      relatedTask: 'Tugas 2',
      question: 'Mengapa setiap halaman slide sebaiknya dibatasi maksimal sekitar 4 poin singkat saja?',
      options: [
        'Agar slide mudah dibaca cepat oleh audiens, bukan menjadi paragraf penuh teks',
        'Karena Google Slides tidak bisa mengetik lebih dari 4 baris',
        'Supaya jumlah halaman menjadi 50 slide kosong',
        'Agar ukuran file menjadi sangat besar',
      ],
      correctIndex: 0,
      explanation: 'Slide adalah alat bantu visual presentasi; poin ringkas membuat audiens fokus mendengarkan pembicara.',
    },
    {
      id: 'l7-q5',
      relatedTask: 'Tugas 2',
      question: 'Durasi dan gaya transisi antar-slide yang profesional dan nyaman untuk presentasi adalah...',
      options: [
        'Transisi lembut seperti Fade/Dissolve selama 0,3–0,5 detik',
        'Efek berputar cepat selama 5 detik tiap slide',
        'Animasi berkedip warna-warni setiap huruf',
        'Tidak perlu urutan halaman',
      ],
      correctIndex: 0,
      explanation: 'Transisi halus dan singkat menjaga alur presentasi terasa mulus tanpa mengganggu mata.',
    },
    {
      id: 'l7-q6',
      relatedTask: 'Tugas 2',
      question: 'Jika mengubah jenis huruf judul di halaman induk paling atas pada Theme Builder, perubahan tersebut akan berdampak ke...',
      options: [
        'Hanya 1 slide terakhir saja',
        'Seluruh layout slide turunan di bawahnya secara serentak',
        'File lain di Google Drive teman',
        'Tidak berpengaruh ke slide mana pun',
      ],
      correctIndex: 1,
      explanation: 'Perubahan pada Master Slide (Theme) otomatis memperbarui seluruh slide yang memakai layout tersebut.',
    },
    {
      id: 'l7-q7',
      relatedTask: 'Tugas 3',
      question: 'Fungsi fitur "Show rulers and guides" serta memberi margin pada desain poster di Canva adalah...',
      options: [
        'Menjaga teks dan elemen desain tetap sejajar rapi dan tidak menempel terlalu mepet ke tepi kertas',
        'Menghapus seluruh gambar poster',
        'Mengubah warna foto menjadi abu-abu',
        'Mengunci akun Canva',
      ],
      correctIndex: 0,
      explanation: 'Guides dan margin memastikan ruang kosong (whitespace) seimbang dan layout terlihat profesional.',
    },
    {
      id: 'l7-q8',
      relatedTask: 'Tugas 3',
      question: 'Dalam hierarki tipografi poster Canva, bagian manakah yang ukurannya harus paling besar dan paling menonjol?',
      options: [
        'Headline (Judul utama poster)',
        'Catatan kaki kecil di pojok bawah',
        'Teks paragraf panjang',
        'Nomor halaman',
      ],
      correctIndex: 0,
      explanation: 'Headline berfungsi menangkap perhatian pembaca pertama kali dalam 3 detik.',
    },
    {
      id: 'l7-q9',
      relatedTask: 'Tugas 3',
      question: 'Manfaat ruang kosong (Whitespace) yang cukup pada infografis atau poster adalah...',
      options: [
        'Membuat desain terasa lega, bersih, dan mata pembaca mudah membedakan informasi penting',
        'Menunjukkan bahwa pembuat kehabisan ide',
        'Mengurangi kualitas cetakan',
        'Menyembunyikan judul poster',
      ],
      correctIndex: 0,
      explanation: 'Whitespace mencegah desain terlihat sesak dan meningkatkan keterbacaan secara drastis.',
    },
    {
      id: 'l7-q10',
      relatedTask: 'Tugas 3',
      question: 'Untuk menghindari teks sulit dibaca di atas foto latar yang ramai pada Canva, solusi terbaik adalah...',
      options: [
        'Menambahkan kotak overlay semi-transparan atau memilih area latar yang kontras jelas dengan warna teks',
        'Mengecilkan ukuran font menjadi 6 pt',
        'Memakai warna teks yang sama persis dengan warna foto',
        'Menghapus judul poster',
      ],
      correctIndex: 0,
      explanation: 'Kontras teks dan latar yang kuat adalah syarat utama agar poster mudah dibaca dari jarak jauh.',
    },
    {
      id: 'l7-q11',
      relatedTask: 'Tugas 4',
      question: 'Saat mengunduh desain poster dari Canva untuk dimasukkan ke Google Slides dan diarsipkan di Drive, format gambar tajam yang dipilih adalah...',
      options: ['PNG (kualitas tinggi)', 'TXT', 'MP3', 'CSV'],
      correctIndex: 0,
      explanation: 'PNG menghasilkan gambar raster tajam untuk teks, ikon, dan ilustrasi di poster.',
    },
    {
      id: 'l7-q12',
      relatedTask: 'Tugas 4',
      question: 'Menu di Google Slides untuk memasukkan gambar PNG hasil desain Canva ke dalam slide presentasi adalah...',
      options: ['Insert → Image → Drive / Upload from computer', 'Slide → Duplicate slide', 'Tools → Q&A', 'Help → Updates'],
      correctIndex: 0,
      explanation: 'Insert → Image dapat mengambil gambar langsung dari folder Google Drive maupun komputer.',
    },
    {
      id: 'l7-q13',
      relatedTask: 'Project Lanjutan',
      question: 'Jika poster pertama berukuran A4 (vertikal) dan poster kedua untuk media sosial berbentuk Square (1:1), keduanya tetap terlihat satu kampanye jika...',
      options: [
        'Memakai palet warna, pasangan font, dan gaya ilustrasi yang seragam',
        'Memakai warna acak berbeda sama sekali',
        'Mengganti topik pembahasan total',
        'Menghapus judul pada poster kedua',
      ],
      correctIndex: 0,
      explanation: 'Konsistensi warna, tipografi, dan gaya visual membangun identitas seri kampanye yang kuat.',
    },
    {
      id: 'l7-q14',
      relatedTask: 'Project Lanjutan',
      question: 'Shortcut tombol di Google Slides (Windows) untuk memulai tampilan layar penuh Presentasi dari awal adalah...',
      options: ['Ctrl + F5 (atau tombol Slideshow)', 'Ctrl + A', 'Alt + F4', 'Ctrl + Z'],
      correctIndex: 0,
      explanation: 'Ctrl + F5 atau mengklik tombol Slideshow menampilkan presentasi dalam mode layar penuh.',
    },
    {
      id: 'l7-q15',
      relatedTask: 'Project Lanjutan',
      question: 'Sebelum menyematkan gambar ke dalam slide, langkah pengelompokan elemen (misal ikon + teks label) agar mudah digeser bersama di Canva/Slides adalah...',
      options: ['Group (Ctrl + G)', 'Crop', 'Delete', 'Rotate 180°'],
      correctIndex: 0,
      explanation: 'Group menyatukan beberapa objek agar dapat dipindahkan dan disejajarkan sekaligus.',
    },
  ],
  8: [
    {
      id: 'l8-q1',
      relatedTask: 'Tugas 1',
      question: 'Empat unsur utama penyusun prompt AI yang efektif di Google Gemini adalah...',
      options: [
        'Peran + Konteks + Tugas + Format Output',
        'Nama Lengkap + Alamat + Kata Sandi + Nomor HP',
        'Satu kata saja + Tanpa tanda baca',
        'Link Drive + Gambar buram + Emoji',
      ],
      correctIndex: 0,
      explanation: 'Menyebutkan Peran, Konteks, Tugas spesifik, dan Format Output menghasilkan jawaban AI yang jauh lebih tepat.',
    },
    {
      id: 'l8-q2',
      relatedTask: 'Tugas 1',
      question: 'Manakah contoh prompt yang PALING jelas dan terstruktur sesuai materi Level 8?',
      options: [
        '"Fotosintesis"',
        '"Bertindaklah sebagai guru IPA SMP. Jelaskan proses fotosintesis kepada siswa kelas 7 dalam 4 poin sederhana dan 1 tabel ringkas."',
        '"Tolong kerjakan semua"',
        '"Buatkan sesuatu tentang sekolah"',
      ],
      correctIndex: 1,
      explanation: 'Prompt kedua jelas menetapkan peran guru IPA, audiens kelas 7, topik, dan format 4 poin + 1 tabel.',
    },
    {
      id: 'l8-q3',
      relatedTask: 'Tugas 1',
      question: 'Mengapa menentukan "Format Output" (misalnya: daftar poin, tabel 3 kolom, atau maksimal 100 kata) penting dalam prompt?',
      options: [
        'Agar jawaban AI tersusun rapi sesuai kebutuhan belajar kita dan tidak terlalu bertele-tele',
        'Karena Gemini hanya bisa menjawab jika ada kata "tabel"',
        'Agar AI tidak memerlukan koneksi internet',
        'Untuk mengubah warna layar laptop',
      ],
      correctIndex: 0,
      explanation: 'Instruksi format mengarahkan bentuk susunan jawaban AI agar langsung siap dipakai atau dipelajari.',
    },
    {
      id: 'l8-q4',
      relatedTask: 'Tugas 2',
      question: 'Maksud dari "Iterasi Prompt" ketika berinteraksi dengan Google Gemini adalah...',
      options: [
        'Mengirim perintah lanjutan untuk memperbaiki, memperjelas, atau meringkas jawaban AI sebelumnya',
        'Menghapus akun Google setiap selesai bertanya',
        'Menyalin satu kata yang sama 100 kali',
        'Menutup browser sebelum jawaban selesai',
      ],
      correctIndex: 0,
      explanation: 'Iterasi prompt adalah proses menyempurnakan instruksi secara bertahap berdasarkan evaluasi jawaban awal AI.',
    },
    {
      id: 'l8-q5',
      relatedTask: 'Tugas 2',
      question: 'Jika jawaban pertama AI ternyata terlalu panjang dan bahasanya terlalu tinggi untuk siswa SMP, tindakan iterasi yang tepat adalah...',
      options: [
        'Meminta AI meringkas ulang dengan bahasa sederhana untuk anak SMP dan memberi 2 contoh nyata',
        'Langsung memercayai dan menempel seluruh paragraf tanpa dibaca',
        'Mengganti komputer',
        'Menekan tombol Print Screen 5 kali',
      ],
      correctIndex: 0,
      explanation: 'Memberi umpan balik spesifik (lebih ringkas, bahasa SMP, beri contoh) langsung memperbaiki hasil iterasi berikutnya.',
    },
    {
      id: 'l8-q6',
      relatedTask: 'Tugas 3',
      question: 'Apa yang dimaksud dengan istilah "Halusinasi AI" yang mengharuskan kita melakukan fact-checking?',
      options: [
        'AI dapat menulis jawaban yang terdengar meyakinkan padahal faktanya keliru atau tidak akurat',
        'Layar monitor berubah menjadi hitam',
        'Komputer berbunyi keras',
        'AI menolak menyalakan keyboard',
      ],
      correctIndex: 0,
      explanation: 'AI memprediksi pola bahasa sehingga kadang menghasilkan angka, tanggal, atau fakta keliru; wajib diverifikasi.',
    },
    {
      id: 'l8-q7',
      relatedTask: 'Tugas 3',
      question: 'Cara melakukan fact-checking yang benar terhadap fakta atau angka dari jawaban Gemini adalah...',
      options: [
        'Membandingkannya dengan buku pelajaran resmi, ensiklopedia, atau situs edukasi/pemerintah tepercaya',
        'Bertanya ulang pertanyaan yang persis sama tanpa sumber lain',
        'Memilih kalimat yang paling panjang saja',
        'Mengubah angka sesuka hati',
      ],
      correctIndex: 0,
      explanation: 'Verifikasi harus merujuk ke sumber primer atau referensi edukasi resmi yang terpercaya.',
    },
    {
      id: 'l8-q8',
      relatedTask: 'Tugas 3',
      question: 'Bagaimana sikap bijak saat menemukan bahwa salah satu fakta dari jawaban AI ternyata salah setelah dicek ke buku pelajaran?',
      options: [
        'Tetap memakai jawaban salah dari AI',
        'Memperbaiki informasi tersebut mengikuti sumber buku pelajaran resmi dan mencatat koreksinya',
        'Menghapus seluruh buku pelajaran',
        'Tidak perlu memberi tahu siapa pun',
      ],
      correctIndex: 1,
      explanation: 'Sumber resmi yang terverifikasi harus diutamakan saat mengoreksi kekeliruan AI.',
    },
    {
      id: 'l8-q9',
      relatedTask: 'Tugas 4',
      question: 'Data manakah yang DILARANG KERAS dimasukkan ke dalam prompt AI demi menjaga keamanan privasi?',
      options: [
        'Pertanyaan tentang rumus luas segitiga',
        'NIK, alamat rumah lengkap, nomor rekening, foto identitas, dan kata sandi akun',
        'Topik sejarah kemerdekaan Indonesia',
        'Permintaan contoh kalimat Bahasa Inggris',
      ],
      correctIndex: 1,
      explanation: 'Data pribadi sensitif tidak boleh dibagikan ke layanan AI publik untuk mencegah kebocoran privasi.',
    },
    {
      id: 'l8-q10',
      relatedTask: 'Tugas 4',
      question: 'Jika ingin meminta bantuan AI menyunting cerita pribadi, langkah aman untuk melindungi identitas siswa adalah...',
      options: [
        'Menyamarkan nama lengkap, alamat rumah, dan nama kontak dengan nama samaran',
        'Mencantumkan alamat rumah dan nomor HP orang tua secara lengkap',
        'Menempel password akun Gmail',
        'Mengunggah foto kartu keluarga',
      ],
      correctIndex: 0,
      explanation: 'Menggunakan nama samaran menjaga privasi tetap aman saat memanfaatkan bantuan AI.',
    },
    {
      id: 'l8-q11',
      relatedTask: 'Tugas 4',
      question: 'Dalam etika penggunaan AI untuk tugas sekolah, fungsi AI yang benar bagi pelajar adalah sebagai...',
      options: [
        'Teman belajar/asisten untuk riset, ide, dan pemahaman — bukan menggantikan berpikir dan menjiplak mentah',
        'Alat agar tidak perlu membaca materi sama sekali',
        'Mesin penyalin tugas tanpa diperiksa',
        'Pengganti seluruh aturan sekolah',
      ],
      correctIndex: 0,
      explanation: 'AI membantu mempercepat riset dan pemahaman konsep, namun pelajar tetap harus berpikir kritis dan memahami isinya.',
    },
    {
      id: 'l8-q12',
      relatedTask: 'Tugas 4',
      question: 'Di mana siswa Level 8 mendokumentasikan prompt terbaik, hasil iterasi, serta catatan privasi AI?',
      options: ['Google Docs', 'Recycle Bin Windows', 'Folder Trash', 'Notepad tanpa disimpan'],
      correctIndex: 0,
      explanation: 'Dokumentasi di Google Docs memudahkan peninjauan Mentor dan pengarsipan portofolio.',
    },
    {
      id: 'l8-q13',
      relatedTask: 'Project Lanjutan',
      question: 'Saat menyusun Buku Saku Prompt AI untuk 5 mata pelajaran berbeda, mengapa setiap topik perlu menyertakan elemen "Peran"?',
      options: [
        'Agar gaya penjelasan AI sesuai sudut pandang bidang ilmunya (misal guru Matematika vs guru Sejarah)',
        'Supaya jumlah kata selalu 5 huruf',
        'Agar Google Docs berubah warna menjadi merah',
        'Karena tanpa kata peran, keyboard tidak berfungsi',
      ],
      correctIndex: 0,
      explanation: 'Menetapkan peran membantu AI memilih kosakata, metode penjelasan, dan tingkat kedalaman yang relevan.',
    },
    {
      id: 'l8-q14',
      relatedTask: 'Project Lanjutan',
      question: 'Pada tabel jurnal fact-checking, kolom informasi minimal yang wajib dicatat siswa adalah...',
      options: [
        'Fakta dari AI, Sumber Referensi Pembanding, dan Status (Benar/Perlu Koreksi)',
        'Ukuran monitor dan warna mouse',
        'Waktu login saja tanpa isi',
        'Nama file musik favorit',
      ],
      correctIndex: 0,
      explanation: 'Mencatat klaim AI beserta sumber validasi menunjukkan ketelitian siswa dalam menguji kebenaran data.',
    },
    {
      id: 'l8-q15',
      relatedTask: 'Project Lanjutan',
      question: 'Jika AI menjawab tanpa menyertakan sumber referensi yang kita minta, langkah lanjutan terbaik adalah...',
      options: [
        'Menanyakan sumber resmi atau langsung memverifikasi sendiri via pencarian sumber belajar tepercaya',
        'Langsung mengklaim bahwa informasi tersebut pasti benar',
        'Mematikan Wi-Fi',
        'Menghapus seluruh dokumen',
      ],
      correctIndex: 0,
      explanation: 'Pengecekan mandiri ke sumber terpercaya memastikan tidak ada kesalahan fakta yang lolos.',
    },
  ],
  9: [
    {
      id: 'l9-q1',
      relatedTask: 'Tugas 1',
      question: 'Informasi terpenting yang wajib dijelaskan kepada Gemini saat meminta bantuan menyusun rumus Google Sheets adalah...',
      options: [
        'Nama tiap kolom, posisi selnya (misal Kolom A: Kode, Kolom C: Total), dan hasil yang diinginkan',
        'Merk keyboard dan mouse yang sedang dipakai',
        'Warna sampul buku tulis',
        'Password akun Google siswa',
      ],
      correctIndex: 0,
      explanation: 'AI membutuhkan struktur kolom & sel yang tepat agar rumus yang dibuat langsung sesuai tabel siswa.',
    },
    {
      id: 'l9-q2',
      relatedTask: 'Tugas 1',
      question: 'Ketika Gemini memberi rumus memakai koma (,) seperti =SUMIFS(C:C, A:A, "Buku") padahal Sheets kita memakai Locale Indonesia, apa yang harus disesuaikan?',
      options: [
        'Mengganti pemisah argumen koma (,) menjadi titik koma (;) sesuai pengaturan Locale Indonesia',
        'Mengubah semua huruf menjadi angka',
        'Menghapus tanda kurung tutup',
        'Membuang tanda sama dengan',
      ],
      correctIndex: 0,
      explanation: 'Locale Indonesia memakai titik koma (;) sebagai pemisah argumen agar tidak muncul Formula Parse Error.',
    },
    {
      id: 'l9-q3',
      relatedTask: 'Tugas 1',
      question: 'Mengapa kita juga perlu meminta Gemini menjelaskan CARA KERJA rumus INDEX-MATCH atau SUMIFS yang diberikannya?',
      options: [
        'Supaya siswa benar-benar paham logika rumusnya dan bisa memperbaiki jika nanti ada data berubah',
        'Agar teks rumus menjadi panjang untuk dihafal',
        'Karena Google Sheets menolak rumus tanpa komentar panjang',
        'Untuk mengubah warna grafik',
      ],
      correctIndex: 0,
      explanation: 'Memahami alur rumus membuat siswa mandiri dan mampu melakukan troubleshooting.',
    },
    {
      id: 'l9-q4',
      relatedTask: 'Tugas 2',
      question: 'Cara paling meyakinkan untuk memverifikasi bahwa rumus buatan AI di Google Sheets sudah 100% akurat adalah...',
      options: [
        'Menghitung manual 1–2 baris sampel datanya dan mencocokkan apakah hasilnya sama persis dengan output rumus',
        'Langsung percaya tanpa mengecek hasilnya',
        'Menghapus angka pada kolom transaksi',
        'Menyembunyikan kolom hasil rumus',
      ],
      correctIndex: 0,
      explanation: 'Uji hitung manual pada sampel kecil memastikan rumus tidak salah kolom atau salah syarat.',
    },
    {
      id: 'l9-q5',
      relatedTask: 'Tugas 2',
      question: 'Jika rumus buatan AI memunculkan "#N/A" atau "#ERROR!" setelah ditempel ke Sheets, langkah pertama pemeriksaan yang benar adalah...',
      options: [
        'Cek pemisah argumen (; vs ,), cek nama sheet/kolom yang dirujuk, dan pastikan kunci pencarian benar-benar ada',
        'Menghapus seluruh Google Drive',
        'Mengganti nama akun Google',
        'Membiarkan sel tetap error tanpa dicek',
      ],
      correctIndex: 0,
      explanation: 'Error rumus umumnya berasal dari perbedaan pemisah argumen Locale, typo nama sheet, atau rentang yang keliru.',
    },
    {
      id: 'l9-q6',
      relatedTask: 'Tugas 3',
      question: 'Dalam menyusun naskah halaman profil portofolio bersama Gemini di Google Docs, peran paling tepat bagi AI pada tahap awal adalah...',
      options: [
        'Membantu menyusun kerangka (outline) dan ide susunan paragraf sebelum ditulis ulang oleh siswa',
        'Mengisi nilai rapor siswa',
        'Menentukan kata sandi siswa',
        'Mengubah karya teman menjadi milik kita',
      ],
      correctIndex: 0,
      explanation: 'Outline membantu keteraturan struktur tulisan sebelum diisi pengalaman dan gaya bahasa siswa.',
    },
    {
      id: 'l9-q7',
      relatedTask: 'Tugas 3',
      question: 'Bagian utama yang sebaiknya ada dalam draf profil proyek akhir siswa di Google Docs adalah...',
      options: [
        'Perkenalan diri singkat, tujuan belajar teknologi, dan ringkasan karya terbaik yang dibuat',
        'Daftar harga komputer di toko',
        'Alamat rumah lengkap dan NIK orang tua',
        'Salinan soal matematika saja',
      ],
      correctIndex: 0,
      explanation: 'Profil portofolio memperkenalkan siapa pembuatnya, minat belajar, serta cuplikan karya yang dipamerkan.',
    },
    {
      id: 'l9-q8',
      relatedTask: 'Tugas 4',
      question: 'Mengapa siswa wajib menyunting ulang draf teks dari AI menggunakan gaya bahasa sendiri?',
      options: [
        'Agar tulisan tetap orisinal, jujur sesuai pengalaman pribadi siswa, dan tidak terasa kaku seperti robot',
        'Supaya jumlah paragraf menjadi hilang semua',
        'Agar Google Docs tidak bisa dibuka Mentor',
        'Karena teks AI tidak bisa diberi ukuran font',
      ],
      correctIndex: 0,
      explanation: 'Orisinalitas suara pribadi menjadikan portofolio autentik dan mencerminkan pemahaman nyata anak.',
    },
    {
      id: 'l9-q9',
      relatedTask: 'Tugas 4',
      question: 'Tindakan manakah yang termasuk pelanggaran etika (plagiat mentah) dalam pemanfaatan AI untuk berkarya?',
      options: [
        'Menyalin mentah seluruh hasil teks AI lalu mengakuinya sebagai karya murni tanpa membaca maupun menyunting',
        'Meminta ide kerangka tulisan lalu menulis isinya dengan pengalaman sendiri',
        'Meminta AI mengecek kesalahan ejaan tulisan buatan sendiri',
        'Meminta penjelasan cara kerja fungsi INDEX-MATCH',
      ],
      correctIndex: 0,
      explanation: 'Copy-paste mentah tanpa pemahaman dan penyuntingan melanggar prinsip orisinalitas belajar.',
    },
    {
      id: 'l9-q10',
      relatedTask: 'Tugas 4',
      question: 'Dokumen naskah profil yang sudah final di Level 9 nantinya disiapkan untuk langsung dipasangkan ke...',
      options: [
        'Website portofolio pribadi di Google Sites pada Level 10',
        'Folder Trash di Google Drive',
        'Menu Recycle Bin',
        'Pengaturan tanggal Windows',
      ],
      correctIndex: 0,
      explanation: 'Naskah final Level 9 menjadi konten utama halaman Profil dan Galeri Karya di Level 10.',
    },
    {
      id: 'l9-q11',
      relatedTask: 'Project Lanjutan',
      question: 'Jika dalam 1 tantangan rumus kita ingin mengambil nama produk dari sheet lain DAN menangani jika kode tidak ada agar tidak muncul #N/A, kombinasi rumusnya adalah...',
      options: [
        '=IFERROR(INDEX(...; MATCH(...)); "Tidak Ditemukan")',
        '=TRIM(SUM(...))',
        '=RIGHT(LEFT(...))',
        '=COUNT(AVERAGE(...))',
      ],
      correctIndex: 0,
      explanation: 'Membungkus INDEX-MATCH dengan IFERROR memastikan sel tetap bersih bila ada kode baru yang belum terdaftar.',
    },
    {
      id: 'l9-q12',
      relatedTask: 'Project Lanjutan',
      question: 'Saat meminta AI mengoreksi ejaan dan tanda baca (proofreading) naskah buatanmu sendiri, instruksi yang tepat adalah...',
      options: [
        '"Periksa kesalahan ejaan dan tanda baca teks ini tanpa mengubah gaya bahasaku dan maknanya"',
        '"Hapus semua ceritaku dan ganti dengan cerita orang lain"',
        '"Terjemahkan menjadi kode biner"',
        '"Ringkas seluruh paragraf menjadi 2 kata"',
      ],
      correctIndex: 0,
      explanation: 'Instruksi tersebut menjaga keaslian tulisan sambil meningkatkan kerapian bahasa.',
    },
    {
      id: 'l9-q13',
      relatedTask: 'Project Lanjutan',
      question: 'Apa tanda bahwa deskripsi 8 karya pada draf portofolio sudah baik dan siap tayang?',
      options: [
        'Menyebutkan nama karya, aplikasi yang dipakai, masalah yang diselesaikan, serta manfaatnya secara jelas',
        'Hanya menulis kata "Ini tugas" di setiap karya',
        'Berisi daftar sandi akun Google',
        'Semua karya diberi deskripsi copy-paste yang sama persis',
      ],
      correctIndex: 0,
      explanation: 'Deskripsi karya yang spesifik membantu orang tua dan penguji memahami nilai proyek yang dibuat.',
    },
    {
      id: 'l9-q14',
      relatedTask: 'Project Lanjutan',
      question: 'Fitur di Google Docs untuk mengecek saran perbaikan mentor pada naskah kita secara teratur tanpa menghapus tulisan asli langsung adalah...',
      options: ['Mode Suggesting & Comments', 'Clear formatting', 'Download .txt', 'Page setup'],
      correctIndex: 0,
      explanation: 'Suggesting dan Comments memungkinkan mentor memberi masukan yang bisa ditinjau siswa sebelum diterima.',
    },
    {
      id: 'l9-q15',
      relatedTask: 'Project Lanjutan',
      question: 'Kesalahan logika saat memakai =SUMIFS() yang dapat lolos tanpa error merah tapi angkanya salah saat dicek manual adalah...',
      options: [
        'Rentang sum_range dan criteria_range memiliki jumlah baris berbeda atau syarat teks typo',
        'Ukuran font tabel adalah 11 pt',
        'Nama file diberi tanggal',
        'Sheet dibuka menggunakan Chrome',
      ],
      correctIndex: 0,
      explanation: 'Pengecekan manual penting karena salah ketik syarat (misal kelebihan spasi) menghasilkan 0 walau sintaks rumus valid.',
    },
  ],
  10: [
    {
      id: 'l10-q1',
      relatedTask: 'Tugas 1',
      question: 'Empat halaman inti yang dibangun pada website portofolio pribadi Google Sites di Level 10 adalah...',
      options: [
        'Beranda, Profil, Galeri Karya, dan Kontak',
        'Login, Trash, Error, dan Iklan',
        'Database, Server, Terminal, dan Kode',
        'Spam, Draft, Archive, dan Inbox',
      ],
      correctIndex: 0,
      explanation: 'Keempat halaman tersebut membentuk portofolio digital yang lengkap, rapi, dan informatif.',
    },
    {
      id: 'l10-q2',
      relatedTask: 'Tugas 1',
      question: 'Panel di sisi kanan editor Google Sites untuk menambahkan halaman baru seperti "Galeri Karya" dan "Kontak" adalah tab...',
      options: ['Pages (Halaman)', 'Themes', 'Preview', 'Settings'],
      correctIndex: 0,
      explanation: 'Tab Pages mengatur struktur halaman dan menu navigasi website di Google Sites.',
    },
    {
      id: 'l10-q3',
      relatedTask: 'Tugas 1',
      question: 'Mengapa pada halaman Kontak portofolio anak sebaiknya tidak mencantumkan alamat rumah lengkap atau data pribadi sensitif secara terbuka?',
      options: [
        'Untuk menjaga keamanan serta privasi anak saat situs dipublikasikan ke internet',
        'Karena Google Sites akan menghapus halaman Profil',
        'Agar situs tidak bisa dipublikasikan',
        'Supaya tombol menu menghilang',
      ],
      correctIndex: 0,
      explanation: 'Situs publik dapat dilihat siapa saja; gunakan kontak resmi/akademi atau formulir aman tanpa data sensitif.',
    },
    {
      id: 'l10-q4',
      relatedTask: 'Tugas 2',
      question: 'Cara menyematkan (Embed) file Dashboard Sheets, Laporan Docs, Slide, maupun Google Forms langsung ke dalam halaman Google Sites adalah...',
      options: [
        'Panel Insert → Drive (atau pilih langsung Docs / Sheets / Slides / Forms)',
        'Mengetik URL-nya saja di header tanpa tautan',
        'Menyimpan file ke Trash lalu paste namanya',
        'Mengambil foto buram layar lalu diulang',
      ],
      correctIndex: 0,
      explanation: 'Menu Insert di Google Sites terintegrasi langsung dengan Google Drive dan seluruh file Workspace.',
    },
    {
      id: 'l10-q5',
      relatedTask: 'Tugas 2',
      question: 'Keuntungan menyematkan (Embed) karya Google Sheets/Slides/Forms di Galeri Karya dibanding hanya menulis teks biasa adalah...',
      options: [
        'Pengunjung dan orang tua dapat melihat, menggulir, bahkan mencoba formulir atau slide langsung di dalam website',
        'Halaman web menjadi tidak bisa dibuka di browser',
        'Semua file di Drive otomatis terhapus',
        'Judul situs tidak bisa diubah lagi',
      ],
      correctIndex: 0,
      explanation: 'Embed interaktif membuat portofolio menampilkan bukti nyata karya anak secara hidup.',
    },
    {
      id: 'l10-q6',
      relatedTask: 'Tugas 3',
      question: 'Ikon Preview di bilah atas Google Sites memungkinkan kita menguji kerapian tampilan situs di 3 ukuran layar berbeda, yaitu...',
      options: [
        'Desktop (Komputer), Tablet, dan Ponsel (Phone)',
        'TV Kabel, Radio, dan Jam Tangan',
        'Word, Excel, dan Paint',
        'Printer A3, A4, dan F4',
      ],
      correctIndex: 0,
      explanation: 'Mode Preview memastikan layout web tetap nyaman dibaca baik dari laptop maupun HP orang tua.',
    },
    {
      id: 'l10-q7',
      relatedTask: 'Tugas 3',
      question: 'Jika ada file Docs atau Dashboard Sheets yang disematkan di Google Sites muncul tulisan "You need access" saat dibuka orang lain, penyebabnya adalah...',
      options: [
        'File Drive aslinya masih disetel Private/Restricted dan belum diatur ke "Anyone with the link can view"',
        'Layar monitor kurang terang',
        'Nama halaman bukan Beranda',
        'Browser perlu di-zoom 200%',
      ],
      correctIndex: 0,
      explanation: 'Hak akses file di Google Drive tetap mengikuti izin masing-masing file meskipun sudah di-embed di Sites.',
    },
    {
      id: 'l10-q8',
      relatedTask: 'Tugas 3',
      question: 'Cara terbaik menguji apakah seluruh karya dan web portofolio benar-benar sudah terbuka untuk umum (tanpa terjebak login akun pribadi kita) adalah...',
      options: [
        'Membuka link situs yang sudah dipublikasikan menggunakan jendela Incognito / Private Browser',
        'Membukanya terus di akun milik sendiri',
        'Mengirim screenshot saja tanpa membuka linknya',
        'Menghapus halaman Galeri Karya',
      ],
      correctIndex: 0,
      explanation: 'Mode Incognito tidak memakai sesi login akun kita, sehingga langsung terlihat apakah akses publik sudah beres.',
    },
    {
      id: 'l10-q9',
      relatedTask: 'Tugas 4',
      question: 'Tombol di pojok kanan atas editor Google Sites agar website resmi online dan memiliki alamat URL yang bisa dibagikan adalah...',
      options: ['Publish (Publikasikan)', 'Duplicate site', 'Undo', 'Version history'],
      correctIndex: 0,
      explanation: 'Sebelum tombol Publish diklik, perubahan website baru tersimpan sebagai draf pribadi.',
    },
    {
      id: 'l10-q10',
      relatedTask: 'Tugas 4',
      question: 'Jika kita mengedit teks di Google Sites setelah sebelumnya pernah menekan Publish, agar perubahan terbaru muncul ke pengunjung web, kita wajib...',
      options: [
        'Mengklik tombol Publish kembali untuk menerbitkan pembaruan terbaru',
        'Membuat website baru dari awal',
        'Mengosongkan cache browser saja',
        'Mengganti nama file di komputer',
      ],
      correctIndex: 0,
      explanation: 'Setiap suntingan setelah publish harus di-Publish ulang agar versi live terbarui.',
    },
    {
      id: 'l10-q11',
      relatedTask: 'Tugas 4',
      question: 'Pada sesi presentasi Capstone Project di hadapan Mentor, hal utama yang perlu dijelaskan siswa adalah...',
      options: [
        'Tujuan portofolio, demo halaman situs, penjelasan karya pilihan dari level sebelumnya, dan manfaat yang dipelajari',
        'Hanya membacakan alamat URL huruf per huruf lalu duduk',
        'Mengeluh karena layar besar',
        'Membuka tab game di komputer lab',
      ],
      correctIndex: 0,
      explanation: 'Presentasi melatih komunikasi percaya diri sekaligus membuktikan penguasaan karya selama 3 tahun.',
    },
    {
      id: 'l10-q12',
      relatedTask: 'Tugas 4',
      question: 'Standar skor minimal kelulusan akhir untuk dinyatakan lulus seluruh 10 Level Program Digital Evolution Academy adalah...',
      options: ['Minimal 90%', 'Minimal 50%', 'Minimal 60%', 'Cukup 25%'],
      correctIndex: 0,
      explanation: 'Program DEA menetapkan ambang batas penguasaan minimal 90% di setiap level hingga kelulusan akhir.',
    },
    {
      id: 'l10-q13',
      relatedTask: 'Project Lanjutan',
      question: 'Pada Project Lanjutan Level 10, minimal karya nyata dari level-level sebelumnya yang disematkan ke Galeri Karya berjumlah...',
      options: [
        'Minimal 5 karya nyata (Sheets Dashboard, Laporan Docs, Slide, Form, & Poster Canva)',
        'Hanya 1 gambar kosong',
        '0 karya',
        '50 file video acak',
      ],
      correctIndex: 0,
      explanation: 'Menyematkan minimal 5 karya representatif merangkum perjalanan belajar siswa dari produktivitas data hingga desain & AI.',
    },
    {
      id: 'l10-q14',
      relatedTask: 'Project Lanjutan',
      question: 'Sebelum mengirim URL situs portofolio akhir, pengaturan "Who can view my site" pada Publish Settings di Google Sites harus dipilih ke...',
      options: ['Anyone (Public)', 'Only specific blocked users', 'Disabled', 'Offline only'],
      correctIndex: 0,
      explanation: 'Memilih Anyone pada published site agar orang tua, guru sekolah, maupun tamu dapat mengakses web portofolio.',
    },
    {
      id: 'l10-q15',
      relatedTask: 'Project Lanjutan',
      question: 'Setelah menuntaskan Level 1 hingga Level 10 dengan baik, bukti kelulusan resmi tiap level yang otomatis aktif di sistem LMS DEA berbentuk...',
      options: [
        'Sertifikat Kelulusan Kompetensi per level (Level 1–10) berformat gambar PNG siap unduh',
        'Pesan error browser',
        'Daftar antrean PC lab kosong',
        'File sementara yang terhapus besok',
      ],
      correctIndex: 0,
      explanation: 'Setiap level yang lulus terverifikasi otomatis mengaktifkan sertifikat digital yang dapat diunduh di menu Sertifikat.',
    },
  ],
};
