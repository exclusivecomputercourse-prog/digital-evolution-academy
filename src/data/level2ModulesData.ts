import { Level2ModuleKind } from '../types/lms';

export interface Level2ChoiceScenario {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Level2ModuleMeta {
  kind: Level2ModuleKind;
  code: string;
  title: string;
  subtitle: string;
  completionInstruction: string;
  scenarios: Level2ChoiceScenario[];
}

export const P21_SHARE_CASES = [
  {
    id: 'sh-tamu',
    roleTitle: 'Orang Tua / Tamu Undangan Acara',
    need: 'Hanya boleh membaca & melihat jadwal acara tanpa mengedit atau memberi saran.',
    expectedRole: 'Viewer' as const,
  },
  {
    id: 'sh-mentor',
    roleTitle: 'Mentor Pembimbing',
    need: 'Memberi catatan koreksi di pinggir paragraf tanpa langsung menimpa teks asli siswa.',
    expectedRole: 'Commenter' as const,
  },
  {
    id: 'sh-tim',
    roleTitle: 'Anggota Tim Satu Kelompok',
    need: 'Ikut menulis isi dokumen laporan dan menambah file bahan di folder bersama.',
    expectedRole: 'Editor' as const,
  },
];

export const P24_SHEET_CELLS = [
  { id: 'c-nama', sample: 'Siti Rahma', expectedType: 'Text' as const },
  { id: 'c-nilai', sample: '92', expectedType: 'Number' as const },
  { id: 'c-tgl', sample: '11/12/2026', expectedType: 'Date' as const },
  { id: 'c-harga', sample: 'Rp25.000', expectedType: 'Number' as const },
];

export const P27_FORM_QUESTIONS = [
  {
    id: 'fq-nama',
    question: 'Nama Lengkap Siswa',
    expectedType: 'Short answer' as const,
  },
  {
    id: 'fq-kelas',
    question: 'Pilih 1 Kelas / Batch',
    expectedType: 'Multiple choice' as const,
  },
  {
    id: 'fq-hobi',
    question: 'Pilih Hobi (boleh pilih lebih dari 1)',
    expectedType: 'Checkboxes' as const,
  },
];

export const P31_PIPELINE_STEPS = [
  {
    id: 'ev-meet',
    label: 'Google Calendar & Meet · Kirim undangan jadwal otomatis lengkap dengan link rapat',
  },
  {
    id: 'ev-docs',
    label: 'Google Docs · Susun proposal & surat undangan resmi event virtual',
  },
  {
    id: 'ev-sheets',
    label: 'Google Sheets · Tampung & rekap otomatis seluruh data pendaftar masuk',
  },
  {
    id: 'ev-forms',
    label: 'Google Forms · Buka formulir pendaftaran peserta online bervalidasi',
  },
];

export const P31_PIPELINE_CORRECT_ORDER = [
  'ev-docs',
  'ev-forms',
  'ev-sheets',
  'ev-meet',
];

export const LEVEL2_MODULE_SPECS: Record<Level2ModuleKind, Level2ModuleMeta> = {
  'p17-security': {
    kind: 'p17-security',
    code: 'L2–P17',
    title: 'Lab Keamanan Akun Google & Verifikasi 2 Langkah (2FA)',
    subtitle:
      'Uji ketahanan frasa sandi kuat, aktifkan simulasi 2FA, dan kenali pesan penipuan phishing.',
    completionInstruction:
      'Susun kata sandi kuat (≥ 12 karakter kombinasi huruf, angka & simbol), verifikasi kode OTP dummy 2FA, dan selesaikan 3 audit keamanan.',
    scenarios: [
      {
        id: 'p17-q1',
        prompt:
          'Manakah kombinasi kata sandi paling kuat namun tetap mudah diingat dengan teknik frasa sandi (*passphrase*)?',
        options: [
          '12345678',
          'budi2010',
          'Kopi!Pagi#2026*Lab',
          'passwordku',
        ],
        correctIndex: 2,
        explanation:
          'Passphrase memadukan kata tidak terduga, huruf kapital, angka, dan simbol (≥ 12 karakter) agar sulit ditebak maupun dibobol brute-force.',
      },
      {
        id: 'p17-q2',
        prompt:
          'Setelah kata sandi diisi benar saat login dari perangkat baru, fungsi utama Verifikasi 2 Langkah (2FA / Google Authenticator) adalah...',
        options: [
          'Menambah lapisan kode verifikasi kedua di HP pemilik akun sehingga pencuri password tetap gagal masuk',
          'Menghapus seluruh email lama otomatis',
          'Membuat orang lain bisa masuk tanpa password',
          'Mengganti alamat Gmail menjadi baru setiap hari',
        ],
        correctIndex: 0,
        explanation:
          '2FA melindungi akun meskipun kata sandi bocor, karena login membutuhkan persetujuan/kode dari perangkat tepercaya Anda.',
      },
      {
        id: 'p17-q3',
        prompt:
          'Kamu menerima email berlogo mirip bank/Google yang mengancam "Akun Anda dihapus dalam 2 jam, klik link bit.ly ini dan isi password Anda". Tindakan tepat adalah...',
        options: [
          'Segera ketik password asli di link tersebut',
          'Abaikan, cek alamat pengirim asli, jangan klik link mencurigakan, dan tandai sebagai Phishing/Spam',
          'Sebarkan link tersebut ke grup kelas',
          'Matikan monitor lalu biarkan akun terbuka di lab',
        ],
        correctIndex: 1,
        explanation:
          'Taktik mendesak agar mengklik tautan luar dan meminta password adalah ciri utama serangan phishing.',
      },
    ],
  },
  'p18-gmail-filter': {
    kind: 'p18-gmail-filter',
    code: 'L2–P18',
    title: 'Praktek Terbimbing: Mengirim Email & Lampiran ke Teman 1 Batch',
    subtitle:
      'Tugas utuh mengirim 1 email resmi sekaligus melampirkan file kepada teman satu batch dengan bimbingan mentor.',
    completionInstruction:
      'Lengkapi seluruh bagian email beserta lampiran ke teman 1 batch, kirim di Gmail dengan bimbingan mentor, lalu centang konfirmasi.',
    scenarios: [],
  },
  'p19-email-etiquette': {
    kind: 'p19-email-etiquette',
    code: 'L2–P19',
    title: 'Lab Tata Krama Email Bisnis, Signature & Template',
    subtitle:
      'Susun etika korespondensi formal yang jelas, lengkap dengan Subject presisi dan Signature profesional.',
    completionInstruction:
      'Selesaikan seluruh 3 studi kasus etika penulisan email profesional.',
    scenarios: [
      {
        id: 'p19-q1',
        prompt:
          'Kamu ingin mengirim file tugas ke Mentor melalui Gmail. Penulisan baris **Subject (Subjek)** yang paling profesional dan informatif adalah...',
        options: [
          'Tugas',
          '[Pengumpulan Tugas L2] Nama_Siswa – Proposal Event Kelas',
          'Tolong cek ya pak hehe!!',
          '(Kosong tanpa subjek)',
        ],
        correctIndex: 1,
        explanation:
          'Subject ringkas dengan tag/konteks, nama pengirim, dan isi email memudahkan penerima mencari dan memprioritaskan pesan.',
      },
      {
        id: 'p19-q2',
        prompt:
          'Apa fungsi utama pengaturan **Email Signature** di Gmail?',
        options: [
          'Menyisipkan blok identitas penutup (Nama, Jabatan/Kelas, Kontak) secara otomatis di akhir setiap email keluar',
          'Menghapus lampiran PDF',
          'Mengubah kata sandi akun setiap menit',
          'Mengunci komputer lab',
        ],
        correctIndex: 0,
        explanation:
          'Signature menjaga tampilan email formal selalu rapi dan konsisten tanpa mengetik ulang identitas di akhir pesan.',
      },
      {
        id: 'p19-q3',
        prompt:
          'Ketika isi email sudah menulis *"Terlampir kami kirimkan berkas PDF laporan..."*, hal wajib yang harus dicek sebelum menekan tombol **Send** adalah...',
        options: [
          'Pastikan file lampiran (Attachment) benar-benar sudah terunggah dan alamat tujuan benar',
          'Hapus semua teks isi agar lebih singkat',
          'Kirim ulang 10 kali berturut-turut',
          'Matikan Wi-Fi sebelum klik Send',
        ],
        correctIndex: 0,
        explanation:
          'Kesalahan paling sering di email adalah lupa melampirkan file yang disebut dalam teks; selalu cek attachment sebelum Send.',
      },
    ],
  },
  'p20-drive-cloud': {
    kind: 'p20-drive-cloud',
    code: 'L2–P20',
    title: 'Lab Arsitektur Cloud Google Drive & Manajemen Kuota',
    subtitle:
      'Tugas 1: Selesaikan 4 misi simulasi Google Drive (My Drive, Upload, Restore Trash, & Kuota 15 GB). Tugas 2: Lakukan praktik terbimbing langsung di akun Google Drive masing-masing bersama Mentor.',
    completionInstruction:
      'Tuntaskan Tugas 1 (Simulasi 4/4) dan konfirmasi Tugas 2 (Praktik Terbimbing di Google Drive asli).',
    scenarios: [],
  },
  'p21-drive-share': {
    kind: 'p21-drive-share',
    code: 'L2–P21',
    title: 'Lab Hak Akses Google Drive & Berbagi Tautan Aman',
    subtitle:
      'Atur izin akses yang tepat (`Viewer`, `Commenter`, `Editor`) agar kolaborasi berjalan lancar tanpa risiko file terhapus.',
    completionInstruction:
      'Tetapkan izin akses tepat pada 3 peran kolaborator dan selesaikan 2 kasus keamanan link.',
    scenarios: [
      {
        id: 'p21-q1',
        prompt:
          'Folder berisi file soal ujian resmi dibagikan memakai tautan umum. Pengaturan **General Access** paling aman jika hanya siswa pemilik email terdaftar yang boleh membuka adalah...',
        options: [
          'Anyone with the link → Editor',
          'Restricted (Hanya orang yang diundang/ditambahkan secara eksplisit)',
          'Anyone with the link → Delete',
          'Publik untuk semua pengguna internet',
        ],
        correctIndex: 1,
        explanation:
          'Mode Restricted mencegah tautan yang diteruskan ke pihak luar terbuka tanpa izin pemilik dokumen.',
      },
      {
        id: 'p21-q2',
        prompt:
          'Kamu membagikan materi PDF panduan di Google Drive dan tidak ingin orang luar sembarangan mengunduh, mencetak, atau menyalin isinya. Opsi pada menu roda gigi Share Settings yang dinonaktifkan adalah...',
        options: [
          '"Viewers and commenters can see the option to download, print, and copy"',
          '"Show Dark Mode"',
          '"Auto-Rename Folder"',
          '"Turn on 2FA"',
        ],
        correctIndex: 0,
        explanation:
          'Menghilangkan centang izin download/print/copy membatasi penerima hanya membaca dokumen langsung di layar Drive.',
      },
    ],
  },
  'p22-docs-collab': {
    kind: 'p22-docs-collab',
    code: 'L2–P22',
    title: 'Google Docs: Kolaborasi Ringan, Mode Suggesting & Version History',
    subtitle:
      'Tugas 1: Simulasi buka Docs bersama, Share akses, Mode Suggesting, komentar @mention, & Version History. Tugas 2: Praktik terbimbing kolaborasi di Google Docs asli.',
    completionInstruction:
      'Tuntaskan Tugas 1 (Simulasi 4/4) dan konfirmasi Tugas 2 (Praktik Terbimbing di Google Docs asli).',
    scenarios: [],
  },
  'p23-docs-format': {
    kind: 'p23-docs-format',
    code: 'L2–P23',
    title: 'Akses Google Workspace & Dasar Google Docs',
    subtitle:
      'Tugas 1: Simulasi buka Docs lewat ikon 9 titik Google Workspace, rename file, simpan otomatis ke folder, ketik singkat, & Share/Email. Tugas 2: Praktik terbimbing di Google Docs asli.',
    completionInstruction:
      'Tuntaskan Tugas 1 (Simulasi 4/4) dan konfirmasi Tugas 2 (Praktik Terbimbing di Google Docs asli).',
    scenarios: [],
  },
  'p24-sheets-basics': {
    kind: 'p24-sheets-basics',
    code: 'L2–P24',
    title: 'Dasar Google Sheets: Buka, Rename, Input Sel & Simpan',
    subtitle:
      'Tugas 1: Simulasi buka Sheets dari ikon 9 titik, rename file, isi data teks vs angka bersih, kunci baris judul, & Share. Tugas 2: Praktik terbimbing di Google Sheets asli.',
    completionInstruction:
      'Tuntaskan Tugas 1 (Simulasi 4/4) dan konfirmasi Tugas 2 (Praktik Terbimbing di Google Sheets asli).',
    scenarios: [],
  },
  'p25-sheets-formula': {
    kind: 'p25-sheets-formula',
    code: 'L2–P25',
    title: 'Google Sheets Ringan: Hitung Otomatis (=SUM), Simpan & Kirim',
    subtitle:
      'Tugas 1: Simulasi rename daftar belanja ringan, hitung otomatis =B2*C2 & =SUM, simpan ke Drive, dan Share/Email. Tugas 2: Praktik terbimbing rumus =SUM di Google Sheets asli.',
    completionInstruction:
      'Tuntaskan Tugas 1 (Simulasi 4/4) dan konfirmasi Tugas 2 (Praktik Terbimbing di Google Sheets asli).',
    scenarios: [],
  },
  'p26-slides-master': {
    kind: 'p26-slides-master',
    code: 'L2–P26',
    title: 'Dasar Google Slides: Buat 2–3 Slide Ringkas, Rename & Share',
    subtitle:
      'Tugas 1: Simulasi buka Slides dari ikon 9 titik, rename, pilih tema bersih, isi 2 slide poin ringkas, & Share/Email. Tugas 2: Praktik terbimbing membuat slide perkenalan.',
    completionInstruction:
      'Tuntaskan Tugas 1 (Simulasi 4/4) dan konfirmasi Tugas 2 (Praktik Terbimbing di Google Slides asli).',
    scenarios: [],
  },
  'p27-forms-types': {
    kind: 'p27-forms-types',
    code: 'L2–P27',
    title: 'Dasar Google Forms: Buat Form Ringan, Rename & Kirim Link',
    subtitle:
      'Tugas 1: Simulasi buka Forms dari ikon 9 titik, rename, pilih 3 tipe pertanyaan dasar, nyalakan Required, & kirim link/email. Tugas 2: Praktik terbimbing di Google Forms asli.',
    completionInstruction:
      'Tuntaskan Tugas 1 (Simulasi 4/4) dan konfirmasi Tugas 2 (Praktik Terbimbing di Google Forms asli).',
    scenarios: [],
  },
  'p28-forms-logic': {
    kind: 'p28-forms-logic',
    code: 'L2–P28',
    title: 'Google Forms: Lihat Jawaban, Validasi Ringan & Simpan ke Sheets',
    subtitle:
      'Tugas 1: Simulasi cek tab Responses, nyalakan validasi angka ringan, hubungkan Link to Sheets + rename file rekap, & Share. Tugas 2: Praktik terbimbing menghubungkan Form ke Sheets.',
    completionInstruction:
      'Tuntaskan Tugas 1 (Simulasi 4/4) dan konfirmasi Tugas 2 (Praktik Terbimbing di Google Forms asli).',
    scenarios: [],
  },
  'p29-calendar': {
    kind: 'p29-calendar',
    code: 'L2–P29',
    title: 'Dasar Google Calendar: Catat Jadwal, Pengingat & Undang Teman',
    subtitle:
      'Tugas 1: Simulasi buka Calendar dari ikon 9 titik, buat jadwal belajar, atur pengingat, dan undang teman (Add guests). Tugas 2: Praktik terbimbing di Google Calendar asli.',
    completionInstruction:
      'Tuntaskan Tugas 1 (Simulasi 4/4) dan konfirmasi Tugas 2 (Praktik Terbimbing di Google Calendar asli).',
    scenarios: [],
  },
  'p30-meet': {
    kind: 'p30-meet',
    code: 'L2–P30',
    title: 'Dasar Google Meet: Masuk Ruang, Kontrol Dasar & Bagikan Tab',
    subtitle:
      'Tugas 1: Simulasi buka Meet dari ikon 9 titik, salin link rapat, tes Mic/Kamera, pilih Present A Tab, & kirim chat sopan. Tugas 2: Praktik terbimbing di Google Meet.',
    completionInstruction:
      'Tuntaskan Tugas 1 (Simulasi 4/4) dan konfirmasi Tugas 2 (Praktik Terbimbing di Google Meet asli).',
    scenarios: [],
  },
  'p31-event-flow': {
    kind: 'p31-event-flow',
    code: 'L2–P31',
    title: 'Latihan Gabungan Ringan: Rapikan Folder Drive & Kirim via Email',
    subtitle:
      'Tugas 1: Simulasi rename 3 berkas harian, simpan ke 1 folder Drive, atur Share aman, & kirim link folder via Gmail. Tugas 2: Praktik terbimbing merapikan portofolio Drive.',
    completionInstruction:
      'Tuntaskan Tugas 1 (Simulasi 4/4) dan konfirmasi Tugas 2 (Praktik Terbimbing di Drive & Gmail asli).',
    scenarios: [],
  },
  'p32-final-audit': {
    kind: 'p32-final-audit',
    code: 'L2–P32',
    title: 'Uji Praktik Level 2: Kebiasaan Dasar Workspace & Keamanan',
    subtitle:
      'Tugas 1: Simulasi 4 kebiasaan harian dasar Google Workspace (ikon 9 titik, rename & folder, izin aman/anti-OTP, & Sign Out PC lab). Tugas 2: Verifikasi langsung Mentor.',
    completionInstruction:
      'Tuntaskan Tugas 1 (Simulasi 4/4) dan konfirmasi Tugas 2 (Verifikasi Praktik Akhir bersama Mentor).',
    scenarios: [],
  },
};
