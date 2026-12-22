import { QuizQuestion } from '../types/lms';
import { ADVANCED_LEVEL_QUIZZES } from './advancedQuizData';

export const QUIZ_MAX_BONUS_POINTS = 25;
export const QUIZ_PASSING_SCORE = 75;
export const CURRENT_QUIZ_BANK_VERSION = '2026-12-v2';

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
  ...ADVANCED_LEVEL_QUIZZES,
};
