import {
  BatchNumber,
  BatchScheduleSlot,
  CurriculumLevel,
  GraduateProfileItem,
  LabBatchSelection,
  Level1ModuleKind,
  Level2ModuleKind,
  Level3ModuleKind,
  PracticeTaskItem,
  StudentRecord,
} from '../types/lms';
import { getSyllabusSessionsForLevel } from './idsSyllabusData';

export const PASSING_SCORE_THRESHOLD = 90;
export const MAX_LAB_PC = 10;
export const MIN_LEVEL = 0;
export const MAX_LEVEL = 10;
export const TOTAL_LEVEL_COUNT = 11; // Level 0..10
export const TOTAL_MEETINGS_COUNT = 144;
export const MENTOR_ACCESS_PIN = '291212';

export const BRAND_INFO = {
  shortName: 'IDS Lab',
  fullName: 'Informatics & Digital Skills Lab',
  indonesianName: 'Lab Informatika dan Skill Digital',
  tagline: 'Toward a Brighter Future',
  logoPath: '/ids-logo.jpg',
  wallpaperPath: '/ids-samurai-wallpaper.jpg',
};

export const TEST_ACCOUNT = {
  name: 'Informatics & Digital Skills Lab',
  email: 'exclusivecomputercourse@gmail.com',
};

export const ACADEMY_CONTACT = {
  name: 'Muslih Solihin, SE',
  phoneDisplay: '0823 1863 9666',
  whatsappUrl: 'https://wa.me/6282318639666',
  email: 'exclusivecomputercourse@gmail.com',
  scheduleSummary: 'Minggu, 08.00–18.00 WIB (60 Menit / Pertemuan)',
  locationLabel: 'Lab Komputer Informatics & Digital Skills Lab (IDS Lab)',
};

export const PROGRAM_VISION_MISSION = {
  vision:
    'Pusat pengembangan keterampilan kerja dan literasi informatika yang praktis, terstruktur, dan berorientasi pada praktik nyata, guna membekali peserta menguasai Office, pengolahan data, serta kolaborasi AI yang relevan dengan dunia kerja modern.',
  missions: [
    {
      title: 'Menguasai Keterampilan Kerja & Pengolahan Data (Office & Spreadsheet)',
      description:
        'Melatih peserta mengolah dokumen administrasi, mengelola penyimpanan file lokal dan cloud, menyiapkan hasil cetak siap pakai, serta mengolah data spreadsheet menjadi laporan profesional.',
    },
    {
      title: 'Membangun Pola Pikir Informatika & Kemandirian Teknologi',
      description:
        'Menanamkan computational thinking, logika pemecahan masalah, keamanan akun/privasi, dan pemahaman cara kerja sistem komputer agar peserta mampu beradaptasi dengan teknologi baru secara mandiri.',
    },
    {
      title: 'Mengembangkan Kolaborasi AI & Karya Nyata Berbasis Progres',
      description:
        'Membimbing peserta dalam satu jalur level terpadu (Level 0–10, 144 pertemuan) untuk memanfaatkan teknologi digital, otomasi, dan Vibe Coding secara kritis, beretika, dan terverifikasi guna menghasilkan proyek nyata.',
    },
  ],
};

export const MENTOR_PROFILES = [
  {
    id: 'mentor-muslih',
    name: 'Muslih Solihin, SE',
    role: 'Founder & Lead Mentor IDS Lab',
    photoUrl: '/mentor/muslih-solihin.jpg?v=2',
    parents: 'Tuhro & Yuhanah',
    specialty: 'Admin & Finance · Data Report & Analysis · Guru Informatika Fase D · Enterprise System Builder',
    summary:
      'Membimbing kurikulum 3 tahun IDS Lab, audit kualitas proyek akhir, serta pendampingan langsung peserta menuju kesiapan kerja dan karya digital nyata.',
    educationHistory: [
      'SDN Jayanegara — Kabandungan, Sukabumi, Jawa Barat',
      'SMP Kabandungan — Kabandungan, Sukabumi, Jawa Barat',
      'SMA Albashry — Kalapanunggal, Sukabumi, Jawa Barat',
      'STIE Kalpataru — Bogor, Jawa Barat',
      'Universitas Negeri Malang — Malang, Jawa Timur',
    ],
    workHistory: [
      'Staff Tata Usaha — SMA Al Bashry, Kalapanunggal, Sukabumi, Jawa Barat',
      'Staff Administrasi — PT Cahaya Anugrah Tama, Proyek Chevron Geothermal Salak, Kabandungan, Sukabumi, Jawa Barat',
      'Lead Administrator dan Cost Control — PT Sanggar Sarana Baja, Proyek Chevron Geothermal Salak (Sukabumi, Jawa Barat) dan Chevron Geothermal Indonesia (Garut, Jawa Barat)',
      'Lead Accounting — PT Perkebunan Jayanegara Indah, Kabandungan, Sukabumi, Jawa Barat',
      'Lead Administrator & Cost Control — PT Agung Concern, Proyek Chevron Geothermal Salak (Sukabumi, Jawa Barat) dan Chevron Geothermal Indonesia (Garut, Jawa Barat)',
      'Driver Supervisor — PT Pancaran Darat Transport, Proyek Star Energy Geothermal Salak, Sukabumi, Jawa Barat',
      'Guru Tetap — Yayasan Baet El Anshar, Kalapanunggal, Sukabumi, Jawa Barat',
      'Driver Supervisor — PT Srikandi Multi Rental, Proyek Star Energy Geothermal Salak, Sukabumi, Jawa Barat',
    ],
    specializations: [
      'Admin & Finance',
      'Data Report & Analysis',
      'Motor Vehicle Safety Procedure',
      'Guru Informatika Fase D',
      'Vibe Coding Enthusiasm',
      'Tech Enthusiasm',
      'System Builder / Enterprise System Builder',
    ],
  },
];

export const LAB_FACILITIES = [
  {
    id: 'fac-1',
    title: '10 Workstation Lab Terintegrasi',
    description:
      'Setiap sesi diikuti maksimal 10 peserta (PC-01 s.d. PC-10) dengan layar ergonomis untuk latihan mengetik 10 jari dan praktik mandiri.',
  },
  {
    id: 'fac-2',
    title: 'Portal Belajar Mandiri & Pelacak 144 Pertemuan',
    description:
      'Terhubung otomatis dengan kode kurikulum L0-P1 hingga L10-P144, bank prompt Vibe Coding, kuis evaluasi akhir level, dan sertifikat digital.',
  },
  {
    id: 'fac-3',
    title: 'Ekosistem Cloud, Cetak Fisik & Keamanan CCTV',
    description:
      'Dilengkapi penyimpanan Google Drive terpusat, koneksi internet stabil, fasilitas cetak fisik dokumen, serta bangunan & area parkir terpantau CCTV aktif.',
  },
];

export const FACILITY_PHOTO_SLIDES = [
  {
    id: 'fac-slide-1',
    imageUrl: '/fasilitas/lab-workstation.jpg',
    tag: 'Ruang Praktik Utama',
    title: 'Meja Komputer & Workstation Ergonomis IDS Lab',
    caption:
      'Setiap meja lab dilengkapi deretan unit PC berlayar lebar, keyboard dan mouse pad terstandar, serta kursi kerja nyaman agar siswa fokus berlatih mengetik 10 jari dan praktik mandiri.',
  },
  {
    id: 'fac-slide-2',
    imageUrl: '/fasilitas/media-audiovisual.jpg',
    tag: 'Media Presentasi & Briefing',
    title: 'Perangkat Audio-Visual & Layar Materi Kelas',
    caption:
      'Area penyampaian materi dilengkapi layar monitor dan sistem speaker aktif untuk pemutaran video tutorial, pembahasan evaluasi mingguan, serta diskusi interaktif bersama mentor.',
  },
  {
    id: 'fac-slide-3',
    imageUrl: '/fasilitas/gedung-depan.jpg',
    tag: 'Gedung Ruang Belajar · Pantauan CCTV',
    title: 'Tampak Depan Bangunan Kelas IDS Lab (Terpantau CCTV)',
    caption:
      'Bangunan ruang belajar mandiri yang bersih, tenang, dan berpencahayaan baik, dilengkapi pengawasan kamera CCTV aktif di area bangunan dan pintu masuk demi menjaga keamanan serta kenyamanan siswa SMP dan SMA selama belajar.',
  },
  {
    id: 'fac-slide-4',
    imageUrl: '/fasilitas/halaman-parkir.jpg',
    tag: 'Area Parkir & Lingkungan',
    title: 'Halaman Luas, Aman & Terpantau CCTV',
    caption:
      'Halaman berkeramik dan berkonblok luas dengan pantauan CCTV area luar yang aman untuk antar-jemput orang tua, parkir kendaraan bermotor, serta tempat istirahat siswa di sela pergantian batch.',
  },
  {
    id: 'fac-slide-5',
    imageUrl: '/fasilitas/teras-lingkungan.jpg',
    tag: 'Lingkungan Belajar Asri',
    title: 'Teras Kelas Rapi & Suasana Tenang',
    caption:
      'Berada di lingkungan yang asri dan jauh dari kebisingan lalu lintas padat, membantu peserta menjaga konsentrasi penuh selama sesi praktik 60 menit.',
  },
];

export const BATCH_LIST: BatchNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
export const ONLINE_BATCH_NUMBER: BatchNumber = 10;

export function formatBatchLabel(batch: LabBatchSelection | number): string {
  if (batch === ONLINE_BATCH_NUMBER) return 'Batch Online';
  if (batch === 'test') return 'Test Lab';
  return `Batch ${batch}`;
}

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
  10: 'Online · Fleksibel',
  test: 'Mode Uji Semua Level (0–10)',
};

const L0_P1_READING_MATERIAL = {
  title: 'L0–P1 · Ekosistem IDS Lab & Mindset Informatika',
  subtitle:
    'Bahan Bacaan Interaktif Pertemuan 1 (8 Uraian) · Baca & centang seluruh uraian untuk menyelesaikan tugas ini.',
  visualCaption:
    'Peta Visual 8 Konsep Inti Ekosistem IDS Lab, Arsitektur Komputer & 4 Pilar Mindset Informatika',
  paragraphs: [
    {
      id: 'p1',
      visualKind: 'ecosystem' as const,
      heading: '1. Mengenal Ekosistem Belajar 60 Menit IDS Lab',
      body: 'Di Informatics & Digital Skills Lab (IDS Lab), setiap pertemuan mingguan berdurasi 60 menit dan terbagi ke dalam 3 fase terarah: Menit 00–10 pemanasan mengetik 10 jari, Menit 10–55 praktik inti berbasis misi nyata, serta Menit 55–60 pengumpulan bukti karya. Standar ketuntasan tiap level adalah minimal 90% dengan pendampingan langsung Mentor.',
      keyTakeaway: 'Ritme 10’ Ketik + 45’ Praktik + 5’ Bukti · Target Lulus ≥ 90%',
    },
    {
      id: 'p2',
      visualKind: 'informatics-vs-skill' as const,
      heading: '2. Perbedaan Informatika vs Skill Digital Terapan',
      body: 'Skill digital terapan adalah kemampuan mengoperasikan perangkat lunak sehari-hari seperti mengetik dokumen, mengolah spreadsheet, dan memakai AI. Sementara itu, Informatika adalah fondasi cara berpikir logis di balik alat tersebut—sehingga ketika teknologi berubah cepat, kamu tetap mudah beradaptasi.',
      keyTakeaway: 'Skill Terapan = Mahir Memakai Alat · Informatika = Paham Logika Sistemnya',
    },
    {
      id: 'p3',
      visualKind: 'ipo-architecture' as const,
      heading: '3. Arsitektur Dasar Komputer: Input, Proses, & Output',
      body: 'Semua komputer bekerja mengikuti satu siklus utama: Perangkat Input (keyboard, mouse, mikrofon) mengirimkan perintah; Unit Pemroses (CPU & RAM) mengolah instruksi; lalu hasilnya ditampilkan melalui Perangkat Output (monitor, printer) atau disimpan permanen ke SSD dan Google Drive.',
      keyTakeaway: 'Setiap perintah selalu berjalan dari Input → Proses → Output / Simpan',
    },
    {
      id: 'p4',
      visualKind: 'four-pillars-overview' as const,
      heading: '4. Pengantar 4 Pilar Mindset Informatika (Computational Thinking)',
      body: 'Sebelum membuat dokumen kompleks, dashboard data, hingga proyek Vibe Coding di Level 7–10, seorang pembelajar informatika membekali dirinya dengan empat pilar cara berpikir: Dekomposisi, Pengenalan Pola, Abstraksi, dan Algoritma agar solusi lebih rapi dan efisien.',
      keyTakeaway: '4 Pilar = Pondasi Pemecahan Masalah dari Level 0 hingga Level 10',
    },
    {
      id: 'p5',
      visualKind: 'decomposition' as const,
      heading: '5. Pilar 1 — Dekomposisi (Memecah Masalah Besar)',
      body: 'Dekomposisi berarti memecah satu pekerjaan besar yang terasa rumit menjadi beberapa bagian kecil yang mudah dikerjakan satu per satu. Contohnya saat membuat laporan sekolah atau aplikasi sederhana: kita pecah menjadi pengumpulan bahan, penyusunan struktur judul, pengolahan tabel data, lalu pengecekan akhir.',
      keyTakeaway: 'Tugas besar terasa ringan saat dipecah menjadi langkah kecil yang jelas',
    },
    {
      id: 'p6',
      visualKind: 'pattern' as const,
      heading: '6. Pilar 2 — Pengenalan Pola (Melihat Kesamaan)',
      body: 'Pengenalan pola adalah kemampuan menemukan kesamaan bentuk, urutan, atau aturan yang berulang. Di spreadsheet misalnya, ketika kamu melihat perhitungan yang sama berulang pada 50 baris data, kamu tidak menghitung manual satu per satu—cukup gunakan satu pola rumus untuk semuanya.',
      keyTakeaway: 'Temukan kesamaan yang berulang untuk bekerja jauh lebih cepat & konsisten',
    },
    {
      id: 'p7',
      visualKind: 'abstraction' as const,
      heading: '7. Pilar 3 — Abstraksi (Fokus pada Inti Penting)',
      body: 'Abstraksi membantu kita menyaring informasi: memisahkan mana data penting yang benar-benar dibutuhkan dan mengabaikan detail yang tidak relevan. Misalnya saat merancang poster atau memberi instruksi prompt ke AI, kita cukup menuliskan tujuan, audiens, dan poin inti yang jelas tanpa kalimat bertele-tele.',
      keyTakeaway: 'Saring gangguan detail, utamakan inti informasi yang menentukan hasil',
    },
    {
      id: 'p8',
      visualKind: 'algorithm' as const,
      heading: '8. Pilar 4 — Berpikir Algoritma (Langkah Urut Bebas Error)',
      body: 'Algoritma adalah rangkaian instruksi langkah demi langkah yang disusun secara logis, berurutan, dan tidak membingungkan. Saat komputer atau otomasi dijalankan—mulai dari menyimpan file rapi, membuat formula Excel, hingga Vibe Coding—urutan langkah yang tepat menentukan apakah hasilnya sukses atau error.',
      keyTakeaway: 'Susun instruksi urut Langkah 1 → Langkah 2 → Hasil Terverifikasi',
    },
  ],
  quickCheckQuestion: {
    question:
      'Manakah urutan siklus kerja sistem komputer yang benar sesuai materi bacaan di atas?',
    options: [
      'Output → CPU → Input → Cloud',
      'Input → Proses (CPU & RAM) → Output / Penyimpanan',
      'Penyimpanan → Output → Keyboard',
    ] as [string, string, string],
    correctIndex: 1 as const,
  },
};

const LEVEL_1_MODULE_BY_MEETING: Record<number, Level1ModuleKind> = {
  5: 'p5-window',
  6: 'p6-shortcut',
  7: 'p7-folder',
  8: 'p8-naming',
  9: 'p9-extension',
  10: 'p10-zip',
  11: 'p11-pagesetup',
  12: 'p12-headerfooter',
  13: 'p13-pdf',
  14: 'p14-printdialog',
  15: 'p15-printerfix',
  16: 'p16-integrated',
};

const LEVEL_2_MODULE_BY_MEETING: Record<number, Level2ModuleKind> = {
  17: 'p17-security',
  18: 'p18-gmail-filter',
  19: 'p19-email-etiquette',
  20: 'p20-drive-cloud',
  21: 'p21-drive-share',
  22: 'p22-docs-collab',
  23: 'p23-docs-format',
  24: 'p24-sheets-basics',
  25: 'p25-sheets-formula',
  26: 'p26-slides-master',
  27: 'p27-forms-types',
  28: 'p28-forms-logic',
  29: 'p29-calendar',
  30: 'p30-meet',
  31: 'p31-event-flow',
  32: 'p32-final-audit',
};

const LEVEL_3_MODULE_BY_MEETING: Record<number, Level3ModuleKind> = {
  33: 'p33-official-letter',
  34: 'p35-formal-report',
  35: 'p36-print-form',
  36: 'p37-sheets-agg',
  37: 'p45-sort-filter',
  38: 'p44-data-validation',
  39: 'p38-if-basic',
  40: 'p40-sumif-countif',
  41: 'p39-if-nested',
  42: 'p41-sumifs-countifs',
  43: 'p42-vlookup',
  44: 'p43-xlookup-iferror',
  45: 'p46-cashbook',
  46: 'p47-inventory-archive',
  47: 'p48-admin-exam',
};

function buildTasksFromSyllabus(
  level: number,
  options: {
    mode: 'drive' | 'local';
    appUrl: string;
    appLabel: string;
    submissionType?: 'url' | 'both' | 'text';
  }
): PracticeTaskItem[] {
  const sessions = getSyllabusSessionsForLevel(level).filter(
    (s) =>
      !(level === 1 && (s.meetingNumber === 15 || s.meetingNumber === 16)) &&
      !(level === 2 && s.meetingNumber === 19) &&
      !(level === 3 && s.meetingNumber === 47)
  );
  return sessions.map((session) => {
    const isReadingIntro = level === 0 && session.meetingNumber === 1;
    const isIpoSimulator = level === 0 && session.meetingNumber === 2;
    const isThinkingLab = level === 0 && session.meetingNumber === 3;
    const isAlgorithmLab = level === 0 && session.meetingNumber === 4;
    const level1Module =
      level === 1 ? LEVEL_1_MODULE_BY_MEETING[session.meetingNumber] : undefined;
    const level2Module =
      level === 2 ? LEVEL_2_MODULE_BY_MEETING[session.meetingNumber] : undefined;
    const level3Module =
      level === 3 ? LEVEL_3_MODULE_BY_MEETING[session.meetingNumber] : undefined;
    const usesWebModuleOnly =
      isReadingIntro ||
      isIpoSimulator ||
      isThinkingLab ||
      isAlgorithmLab ||
      Boolean(level1Module) ||
      Boolean(level2Module);
    const hasFormatGuideModal = usesWebModuleOnly || Boolean(level3Module);
    const isL2MergedEmail = level === 2 && session.meetingNumber === 18;
    return {
      code: session.code,
      meetingNumber: session.meetingNumber,
      text: isL2MergedEmail
        ? 'Praktek Terbimbing: Mengirim Email & Lampiran ke Teman 1 Batch'
        : session.title,
      typingDrill: session.typingDrill,
      outputTarget: isL2MergedEmail
        ? 'Email resmi lengkap dengan lampiran berkas berhasil terkirim ke teman 1 batch'
        : session.outputTarget,
      mode: usesWebModuleOnly ? 'local' : options.mode,
      submissionType: options.submissionType ?? 'both',
      submissionPlaceholder:
        options.mode === 'drive'
          ? 'Tempel tautan Google Drive/Workspace atau tuliskan ringkasan hasil praktik...'
          : 'Tuliskan ringkasan hasil praktik atau tempel tautan bukti Drive...',
      driveCopyUrl: hasFormatGuideModal ? null : options.appUrl,
      readingMaterial: isReadingIntro ? L0_P1_READING_MATERIAL : undefined,
      interactiveModule: isIpoSimulator
        ? 'ipo-simulator'
        : isThinkingLab
          ? 'thinking-lab'
          : isAlgorithmLab
            ? 'algorithm-lab'
            : undefined,
      level1Module,
      level2Module,
      level3Module,
      practiceGuide: session.practiceGuide,
      quickGuide: {
        title: `${session.code} · ${session.title}`,
        subtitle: `Target Output: ${session.outputTarget}`,
        steps: [
          `Misi Praktik Inti: ${session.practiceGuide}.`,
          `Target Bukti: Siapkan "${session.outputTarget}", unggah screenshot (Ctrl+V / pilih gambar) pada kartu tugas, lalu klik Kirim.`,
        ],
        appUrl: usesWebModuleOnly ? undefined : options.appUrl,
        appLabel: usesWebModuleOnly ? undefined : options.appLabel,
      },
    };
  });
}

export const CURRICULUM_LEVELS: CurriculumLevel[] = [
  {
    level: 0,
    id: 'level-0',
    year: 1,
    semester: 1,
    semesterTag: 'Tahun 1 · Fondasi (4 Pertemuan)',
    sessionCount: 4,
    title: 'Digital Foundations & Informatics Mindset',
    summarySkill:
      'Informatika vs skill digital, arsitektur Input-Proses-Output komputer, berpikir komputasional (Dekomposisi & Pola), algoritma logika, dan posisi jari Home Row (ASDF–JKL;).',
    targetCheckpoint:
      'Kuis pemahaman konsep di web + lolos tes posisi jari dasar tanpa melihat keyboard.',
    badgeTitle: 'Informatics Explorer',
    badgeSubtitle: 'Level 0 · Home Row & Computational Thinking',
    unlockedSkills: [
      'Membedakan informatika dan keterampilan digital terapan',
      'Alur kerja komputer Input → Proses → Output & penyimpanan',
      'Berpikir komputasional: dekomposisi, pola & algoritma langkah presisi',
      'Postur ergonomis & posisi jari dasar Home Row (ASDF–JKL;)',
    ],
    toolName: 'IDS Portal & Touch Typing Dasar',
    practiceSteps: getSyllabusSessionsForLevel(0).map(
      (s) => `${s.code}: ${s.title}`
    ),
    practiceUrl: null,
    practiceTasks: buildTasksFromSyllabus(0, {
      mode: 'local',
      appUrl: 'https://drive.google.com',
      appLabel: 'Buka Google Drive Arsip',
      submissionType: 'both',
    }),
    continuationProject: {
      title: 'Proyek Akhir Level 0: Rancang Sistem Aktivitas Harian',
      brief:
        'Gabungkan pemahaman P1–P4 dengan merancang 1 sistem kerja proyek nyata langsung di modul web: petakan arsitektur IPO, susun diagram algoritma bebas ambigu, dan catat refleksi kesiapan Home Row menuju Level 1.',
      deliverables: [
        'Pemetaan komponen Input → Proses → Output → Storage pada proyek pilihan.',
        'Diagram alur 4 langkah algoritma aktivitas harian yang bebas ambigu.',
        'Refleksi kesiapan Home Row & ringkasan portofolio otomatis Level 0.',
      ],
      estimatedMeetings: 'Pertemuan 1–4 (Proyek Penutup Level 0)',
    },
  },
  {
    level: 1,
    id: 'level-1',
    year: 1,
    semester: 1,
    semesterTag: 'Tahun 1 · OS & Berkas (10 Pertemuan)',
    sessionCount: 10,
    title: 'OS Mastery, File Architecture & Print Readiness',
    summarySkill:
      'Navigasi OS Windows, 15 shortcut produktivitas, hierarki folder standar kerja, penamaan file ISO, arsip ZIP, tata letak A4/F4, ekspor PDF/A, dan kesiapan cetak fisik tanpa terpotong.',
    targetCheckpoint:
      'Struktur folder kerja terstandar + 1 dokumen cetak fisik siap pakai tanpa terpotong.',
    badgeTitle: 'System & File Architect',
    badgeSubtitle: 'Level 1 · OS, Arsip & Print Ready',
    unlockedSkills: [
      'Navigasi Windows & 15 shortcut kerja (Win+E, Alt+Tab, Ctrl+Shift+N)',
      'Hirarki folder bertingkat & penamaan file standar YYYYMMDD',
      'Kompresi arsip ZIP, manajemen ekstensi file & ekspor PDF',
      'Konfigurasi halaman A4/F4, header/footer & cetak fisik tanpa terpotong',
    ],
    toolName: 'Windows Explorer, PDF & Print Setup',
    practiceSteps: getSyllabusSessionsForLevel(1)
      .filter((s) => s.meetingNumber !== 15 && s.meetingNumber !== 16)
      .map((s) => `${s.code}: ${s.title}`),
    practiceUrl: null,
    practiceTasks: buildTasksFromSyllabus(1, {
      mode: 'local',
      appUrl: '',
      appLabel: '',
      submissionType: 'text',
    }),
    continuationProject: {
      title: 'Paket Arsip Terstandar & Dokumen Siap Cetak Level 1',
      brief:
        'Rancang arsitektur paket arsip kerja berstandar ISO & ZIP, konfigurasi cetak PDF A4/F4 bebas terpotong, dan tulis refleksi penguasaan OS & manajemen berkas langsung di modul web.',
      deliverables: [
        'Struktur pohon folder & format penamaan ISO YYYYMMDD untuk paket kerja.',
        'Simulasi konfigurasi PDF/A, ukuran kertas A4/F4, & Print Setup siap cetak.',
        'Refleksi kesiapan OS & manajemen berkas (minimal 30 kata) menuju Level 2.',
      ],
      estimatedMeetings: 'Pertemuan 5–14 (Proyek Penutup Level 1)',
    },
  },
  {
    level: 2,
    id: 'level-2',
    year: 1,
    semester: 2,
    semesterTag: 'Tahun 1 · Google Ecosystem (15 Pertemuan)',
    sessionCount: 15,
    title: 'Google Ecosystem & Account Security',
    summarySkill:
      'Keamanan akun Google & 2FA, etika Gmail bisnis, Google Drive terstruktur, kolaborasi Google Docs, Google Sheets, Google Slides, Google Forms, Calendar & Meet.',
    targetCheckpoint:
      'Paket simulasi kegiatan berbasis ekosistem Google (Form → Sheets → Docs → Calendar).',
    badgeTitle: 'Cloud & Security Guardian',
    badgeSubtitle: 'Level 2 · 2FA & Google Workspace',
    unlockedSkills: [
      'Audit keamanan akun Google, kata sandi kuat & aktivasi 2FA',
      'Korespondensi Gmail bisnis dengan filter, label & signature',
      'Kolaborasi Google Drive, Docs, Sheets & Slides real-time',
      'Automasi survei Google Forms & penjadwalan Google Calendar/Meet',
    ],
    toolName: 'Google Workspace & Security',
    practiceSteps: getSyllabusSessionsForLevel(2)
      .filter((s) => s.meetingNumber !== 19)
      .map((s) =>
        s.meetingNumber === 18
          ? 'L2-P18: Praktek Terbimbing: Mengirim Email & Lampiran ke Teman 1 Batch'
          : `${s.code}: ${s.title}`
      ),
    practiceUrl: null,
    practiceTasks: buildTasksFromSyllabus(2, {
      mode: 'local',
      appUrl: '',
      appLabel: '',
      submissionType: 'text',
    }),
    continuationProject: {
      title: 'Simulasi Kegiatan Terpadu Google Workspace',
      brief:
        'Rancang pengamanan akun (2FA + hak akses Drive) serta hubungkan Docs, Forms, Sheets ($), dan Calendar/Meet langsung di ruang proyek web Level 2.',
      deliverables: [
        'Audit keamanan akun 2FA & pengaturan izin Viewer/Commenter/Editor di Drive.',
        'Rancangan alur kegiatan terpadu Docs → Forms → Sheets → Calendar/Meet.',
        'Refleksi penguasaan ekosistem Google & target ketik 20 WPM (minimal 30 kata).',
      ],
      estimatedMeetings: 'Pertemuan 17–32 (Proyek Penutup Level 2)',
    },
  },
  {
    level: 3,
    id: 'level-3',
    year: 1,
    semester: 2,
    semesterTag: 'Tahun 1 · Admin Office (14 Materi + Ujian Tahun Ke-1)',
    sessionCount: 14,
    title: 'Office & Spreadsheet Administration Mastery',
    summarySkill:
      'Pengolah Kata profesional (surat resmi utuh ber-Kop gambar & tanda tangan E-Sign, daftar isi otomatis, formulir cetak) dan Pengolah Angka (tabel dasar, Sort/Filter, Dropdown, IF, SUMIF/SUMIFS, VLOOKUP/XLOOKUP, Buku Kas & Stok).',
    targetCheckpoint:
      'Ujian Kelulusan Tahun Ke-1 (Tanpa Kuis): 2 Tugas Akhir — Spreadsheet 2-Sheet A4 Landscape & Google Docs Surat Lengkap Tabel Ber-Border.',
    badgeTitle: 'Certified Office Administrator',
    badgeSubtitle: 'Level 3 · Lulus Tahun Ke-1 Office Mastery',
    unlockedSkills: [
      'Penyusunan surat resmi utuh dengan Kop instansi terpasang, tabel ber-border & E-Sign',
      'Heading styles, daftar isi otomatis & formulir cetak standar kantor',
      'Tata tabel database bersih, Sorting/Filter, Data Validation Dropdown & Format A4 Landscape',
      'Rumus admin SUM, AVERAGE, COUNTIF, SUMIF, IF bertingkat, VLOOKUP & XLOOKUP',
    ],
    toolName: 'Docs / Word & Sheets / Excel',
    practiceSteps: getSyllabusSessionsForLevel(3)
      .filter((s) => s.meetingNumber !== 47)
      .map((s) => `${s.code}: ${s.title}`),
    practiceUrl: 'https://docs.google.com/spreadsheets/',
    practiceTasks: buildTasksFromSyllabus(3, {
      mode: 'drive',
      appUrl: 'https://docs.google.com/spreadsheets/',
      appLabel: 'Buka Docs / Sheets',
      submissionType: 'both',
    }),
    continuationProject: {
      title: 'Tugas Kelulusan Tahun Ke-1: Hanya 2 Tugas (Spreadsheet & Google Docs)',
      brief:
        'Sebagai syarat kelulusan Tahun Ke-1 (tanpa kuis pilihan ganda), selesaikan 2 tugas akhir: (1) Spreadsheet 2-Sheet format A4 Landscape siap cetak & fungsi logika Level 2–3, dan (2) Google Docs Surat Resmi utuh lengkap dengan Kop gambar, variasi Tabel Ber-Border, dan E-Sign.',
      deliverables: [
        'Tugas 1 (Spreadsheet): Sheet 1 contoh lengkap A4 Landscape + Sheet 2 data mentah yang diformat & dirumuskan siswa hingga hasil akhir sama persis.',
        'Tugas 2 (Google Docs): 1 halaman surat resmi utuh ber-Kop gambar, variasi Tabel Ber-Border rapi di dalam surat, dan tanda tangan E-Sign siswa.',
      ],
      estimatedMeetings: 'Ujian Akhir Tahun Ke-1 (Hanya 2 Tugas · Tanpa Kuis)',
    },
  },
  {
    level: 4,
    id: 'level-4',
    year: 2,
    semester: 3,
    semesterTag: 'Tahun 2 · Data Analytics (12 Pertemuan)',
    sessionCount: 12,
    title: 'Business Data Analytics & Dynamic Dashboards',
    summarySkill:
      'Data cleaning (TRIM, PROPER, SPLIT), fungsi Lookup & QUERY, Pivot Table, Slicer interaktif, grafik dinamis, dan mengetik 10 jari target ≥ 25 WPM.',
    targetCheckpoint:
      'Dashboard laporan operasional/keuangan interaktif di Spreadsheet.',
    badgeTitle: 'Data & Dashboard Analyst',
    badgeSubtitle: 'Level 4 · Analytics & ≥ 25 WPM',
    unlockedSkills: [
      'Pembersihan data kotor memakai TRIM, CLEAN, PROPER & Split',
      'Penggabungan tabel XLOOKUP / VLOOKUP & QUERY laporan',
      'Pivot Table multi-dimensi, Slicer filter & Scorecard KPI',
      'Mengetik 10 jari terukur target kecepatan minimal 25 WPM',
    ],
    toolName: 'Google Sheets Analytics',
    practiceSteps: getSyllabusSessionsForLevel(4).map(
      (s) => `${s.code}: ${s.title}`
    ),
    practiceUrl: 'https://docs.google.com/spreadsheets/',
    practiceTasks: buildTasksFromSyllabus(4, {
      mode: 'drive',
      appUrl: 'https://docs.google.com/spreadsheets/',
      appLabel: 'Buka Google Sheets Analytics',
      submissionType: 'both',
    }),
    continuationProject: {
      title: 'Executive Operational & Finance Dashboard',
      brief:
        'Bersihkan minimal 50 baris data mentah transaksi, susun Pivot Table dengan Slicer, lalu bangun Dashboard KPI 1 halaman.',
      deliverables: [
        'Sheet Data Bersih tanpa duplikat atau inkonsistensi teks.',
        'Pivot Table & Slicer aktif yang mengubah grafik otomatis.',
        'Ringkasan insight bisnis 1 halaman siap presentasi.',
      ],
      estimatedMeetings: 'Pertemuan 49–60 (12 sesi)',
    },
  },
  {
    level: 5,
    id: 'level-5',
    year: 2,
    semester: 3,
    semesterTag: 'Tahun 2 · AI Collaboration (12 Pertemuan)',
    sessionCount: 12,
    title: 'AI Collaboration & Critical Digital Literacy',
    summarySkill:
      'Cara kerja AI generatif, teknik prompting RCTF berbasis konteks, ringkasan & olah data berbantuan AI, verifikasi fakta (anti-hallucination), deteksi penipuan digital & hak cipta.',
    targetCheckpoint:
      'Laporan analisis data berbantuan AI yang telah lolos verifikasi fakta.',
    badgeTitle: 'Critical AI Collaborator',
    badgeSubtitle: 'Level 5 · Prompting & Fact-Check',
    unlockedSkills: [
      'Memahami arsitektur dasar AI generatif & batasannya',
      'Menulis prompt terstruktur (Role, Context, Task, Format)',
      'Protokol verifikasi silang anti-halusinasi & validasi angka',
      'Etika digital, deteksi phishing/deepfake & sitasi hak cipta',
    ],
    toolName: 'AI Assistant & Google Workspace',
    practiceSteps: getSyllabusSessionsForLevel(5).map(
      (s) => `${s.code}: ${s.title}`
    ),
    practiceUrl: 'https://docs.google.com/document/',
    practiceTasks: buildTasksFromSyllabus(5, {
      mode: 'drive',
      appUrl: 'https://docs.google.com/document/',
      appLabel: 'Buka Google Docs AI Report',
      submissionType: 'both',
    }),
    continuationProject: {
      title: 'Laporan Analisis Data Berbantuan AI & Audit Fakta',
      brief:
        'Gunakan teknik prompting terstruktur untuk membantu analisis dataset kerja, lalu sertakan tabel verifikasi sumber terhadap setiap klaim AI.',
      deliverables: [
        'Log riwayat iterasi prompt terstruktur (RCTF).',
        'Checklist fact-checking membandingkan output AI vs data asli.',
        'Dokumen laporan final di Google Docs bebas informasi palsu.',
      ],
      estimatedMeetings: 'Pertemuan 61–72 (12 sesi)',
    },
  },
  {
    level: 6,
    id: 'level-6',
    year: 2,
    semester: 4,
    semesterTag: 'Tahun 2 · Visual Design (12 Pertemuan)',
    sessionCount: 12,
    title: 'Visual Communication & Presentation Design',
    summarySkill:
      'Prinsip desain C-R-A-P (Contrast, Repetition, Alignment, Proximity), hierarki visual, tipografi & palet warna konsisten untuk infografis, poster informasi & dek presentasi kerja.',
    targetCheckpoint:
      'Portofolio media informasi & dek presentasi profesional siap tayang.',
    badgeTitle: 'Visual Storyteller',
    badgeSubtitle: 'Level 6 · C-R-A-P & Slide Design',
    unlockedSkills: [
      'Penerapan framework Contrast, Repetition, Alignment & Proximity',
      'Pemilihan pasangan font & palet warna aksesibel',
      'Perancangan infografis data, poster informasi & media sosial',
      'Penyusunan dek presentasi profesional & teknik penyampaian 3 menit',
    ],
    toolName: 'Canva & Google Slides',
    practiceSteps: getSyllabusSessionsForLevel(6).map(
      (s) => `${s.code}: ${s.title}`
    ),
    practiceUrl: 'https://www.canva.com',
    practiceTasks: buildTasksFromSyllabus(6, {
      mode: 'drive',
      appUrl: 'https://www.canva.com',
      appLabel: 'Buka Canva / Slides',
      submissionType: 'both',
    }),
    continuationProject: {
      title: 'Portofolio Media Informasi & Pitch Deck Profesional',
      brief:
        'Rancang satu paket media visual terpadu berisi poster infografis data dan dek presentasi 8 slide dengan identitas merek konsisten.',
      deliverables: [
        '1 Infografis ringkasan data berstandar C-R-A-P.',
        '1 Dek presentasi 8 slide tanpa teks bertumpuk.',
        'Tautan presentasi publik & rekaman/hasil uji presentasi 3 menit.',
      ],
      estimatedMeetings: 'Pertemuan 73–84 (12 sesi)',
    },
  },
  {
    level: 7,
    id: 'level-7',
    year: 2,
    semester: 4,
    semesterTag: 'Tahun 2 · Vibe Coding Intro (12 Pertemuan)',
    sessionCount: 12,
    title: 'System Logic & Vibe Coding Foundations',
    summarySkill:
      'Arsitektur cara kerja halaman web & alur interaksi pengguna secara konseptual (tanpa menulis kode manual), menerjemahkan kebutuhan menjadi prompt-to-app untuk halaman profil, katalog, atau kalkulator web interaktif.',
    targetCheckpoint:
      'Mini Showcase Tahun Ke-2: Aplikasi web interaktif sederhana hasil Vibe Coding mandiri.',
    badgeTitle: 'Vibe Coding Builder',
    badgeSubtitle: 'Level 7 · Prompt-to-App Foundations',
    unlockedSkills: [
      'Memahami arsitektur Frontend, data & interaksi pengguna secara konseptual',
      'Menyusun spesifikasi fitur (prompt-to-app) berbahasa alami',
      'Membangun web profil, katalog informasi & kalkulator interaktif via AI',
      'Menguji tata letak desktop/HP serta memperbaiki bug dengan prompt',
    ],
    toolName: 'Vibe Coding AI & Web Preview',
    practiceSteps: getSyllabusSessionsForLevel(7).map(
      (s) => `${s.code}: ${s.title}`
    ),
    practiceUrl: 'https://aistudio.google.com/',
    practiceTasks: buildTasksFromSyllabus(7, {
      mode: 'drive',
      appUrl: 'https://aistudio.google.com/',
      appLabel: 'Buka Vibe Coding Studio',
      submissionType: 'both',
    }),
    continuationProject: {
      title: 'Mini Showcase Tahun Ke-2: Web Interaktif Hasil Vibe Coding',
      brief:
        'Bangun minimal satu aplikasi web interaktif sederhana (kalkulator bisnis, halaman profil, atau katalog layanan) murni lewat spesifikasi prompt bersama AI dan uji langsung di browser.',
      deliverables: [
        'Dokumen spesifikasi fitur & alur pengguna sebelum build.',
        'Tautan preview / tangkapan layar aplikasi berjalan di desktop & HP.',
        'Catatan perbaikan iteratif selama pengujian mandiri.',
      ],
      estimatedMeetings: 'Pertemuan 85–96 (12 sesi)',
    },
  },
  {
    level: 8,
    id: 'level-8',
    year: 3,
    semester: 5,
    semesterTag: 'Tahun 3 · Workflow Automation (16 Pertemuan)',
    sessionCount: 16,
    title: 'Workflow Automation & AI-Assisted Integration',
    summarySkill:
      'Menghubungkan Google Forms, Sheets, Docs & Gmail secara otomatis (Trigger → Action: input data → sertifikat/surat PDF otomatis → terkirim email) serta Vibe Coding untuk otomasi kerja tanpa input berulang.',
    targetCheckpoint:
      'Sistem administrasi otomatis end-to-end berjalan lancar tanpa input berulang.',
    badgeTitle: 'Workflow Automation Specialist',
    badgeSubtitle: 'Level 8 · Trigger–Action & Integrasi Cloud',
    unlockedSkills: [
      'Merancang logika Trigger & Action lintas aplikasi Google Workspace',
      'Otomasi formulir masuk ke generasi dokumen/sertifikat PDF',
      'Notifikasi email terpersonalisasi otomatis via Gmail/Apps Script',
      'Mengetik 10 jari target kecepatan ≥ 30 WPM dengan akurasi ≥ 93%',
    ],
    toolName: 'Google Forms, Sheets, Docs & Automation',
    practiceSteps: getSyllabusSessionsForLevel(8).map(
      (s) => `${s.code}: ${s.title}`
    ),
    practiceUrl: 'https://script.google.com',
    practiceTasks: buildTasksFromSyllabus(8, {
      mode: 'drive',
      appUrl: 'https://script.google.com',
      appLabel: 'Buka Google Apps Script',
      submissionType: 'both',
    }),
    continuationProject: {
      title: 'Sistem Administrasi Otomatis End-to-End',
      brief:
        'Bangun rantai otomasi utuh mulai dari peserta mengisi Google Form hingga terbit surat/sertifikat PDF otomatis dan terkirim ke email tujuan.',
      deliverables: [
        'Diagram alur logika Trigger → Action lengkap.',
        'Bukti uji beban simulasi minimal 5 data masuk berhasil terproses otomatis.',
        'Tangkapan layar email & file PDF hasil generasi otomatis di Drive.',
      ],
      estimatedMeetings: 'Pertemuan 97–112 (16 sesi)',
    },
  },
  {
    level: 9,
    id: 'level-9',
    year: 3,
    semester: 5,
    semesterTag: 'Tahun 3 · App & Database Builder (16 Pertemuan)',
    sessionCount: 16,
    title: 'Database Integration & Vibe Coding App Builder',
    summarySkill:
      'Arsitektur database relasional sederhana di Google Sheets, UI/UX fungsional, serta membangun aplikasi kerja nyata via Vibe Coding (Kasir, Inventaris Stok & Event Manager) lengkap dengan SIT dan User Guide.',
    targetCheckpoint:
      'Prototipe aplikasi kerja/web fungsional yang menyimpan dan membaca data secara nyata.',
    badgeTitle: 'Vibe Coding App Builder',
    badgeSubtitle: 'Level 9 · Fullstack Data & UI App',
    unlockedSkills: [
      'Merancang skema database berelasi (Primary/Foreign Key) di Sheets',
      'Mendesain UI/UX fungsional dengan validasi & sanitasi input',
      'Membangun aplikasi Kasir, Mutasi Inventaris & Event Presensi via AI',
      'Menyusun System Integration Test (SIT) & Panduan Pengguna',
    ],
    toolName: 'Google Sheets DB & Vibe Coding Builder',
    practiceSteps: getSyllabusSessionsForLevel(9).map(
      (s) => `${s.code}: ${s.title}`
    ),
    practiceUrl: 'https://docs.google.com/spreadsheets/',
    practiceTasks: buildTasksFromSyllabus(9, {
      mode: 'drive',
      appUrl: 'https://docs.google.com/spreadsheets/',
      appLabel: 'Buka Backend Google Sheets',
      submissionType: 'both',
    }),
    continuationProject: {
      title: 'Portofolio Aplikasi Kerja Terhubung Database Nyata',
      brief:
        'Selesaikan aplikasi Kasir atau Inventaris terhubung Google Sheets lengkap dengan validasi stok/diskon, bukti transaksi tersimpan nyata, dan panduan pengguna.',
      deliverables: [
        'Skema tabel relasional database di Google Sheets.',
        'Aplikasi kerja web fungsional hasil Vibe Coding dengan CRUD nyata.',
        'Lembar hasil uji SIT skenario edge-case + User Guide siap pakai.',
      ],
      estimatedMeetings: 'Pertemuan 113–128 (16 sesi)',
    },
  },
  {
    level: 10,
    id: 'level-10',
    year: 3,
    semester: 6,
    semesterTag: 'Tahun 3 · Capstone & Demo Day (16 Pertemuan)',
    sessionCount: 16,
    title: 'Capstone Project & Graduation Demo Day',
    summarySkill:
      'Identifikasi masalah nyata klien/UMKM/sekolah, integrasi Tiga Pilar IDS Lab (Database + Otomasi + Aplikasi Vibe Coding), UAT langsung bersama klien, video demo, hingga Graduation Demo Day (30–35 WPM).',
    targetCheckpoint:
      'Proyek Capstone Final, dokumentasi lengkap, portofolio 3 tahun, & Sertifikat Kelulusan.',
    badgeTitle: 'IDS Lab Graduate Fellow',
    badgeSubtitle: 'Level 10 · 144 Pertemuan & Demo Day',
    unlockedSkills: [
      'User research, analisis kebutuhan klien & perancangan solusi 3 pilar',
      'Integrasi penuh Database, Dashboard, Workflow Automation & Vibe Coding App',
      'Pelaksanaan User Acceptance Test (UAT) & iterasi umpan balik klien',
      'Video demo produk, dokumentasi teknis & presentasi Graduation Demo Day',
    ],
    toolName: 'Solusi Terpadu 3 Pilar & Demo Day',
    practiceSteps: getSyllabusSessionsForLevel(10).map(
      (s) => `${s.code}: ${s.title}`
    ),
    practiceUrl: 'https://docs.google.com/document/',
    practiceTasks: buildTasksFromSyllabus(10, {
      mode: 'drive',
      appUrl: 'https://docs.google.com/document/',
      appLabel: 'Buka Workspace Capstone L10',
      submissionType: 'both',
    }),
    continuationProject: {
      title: 'Graduation Demo Day & Portofolio 3 Tahun IDS Lab',
      brief:
        'Presentasikan solusi terpadu yang telah diuji UAT oleh klien/pengguna nyata lengkap dengan video demo produk dan dokumentasi portofolio 144 pertemuan.',
      deliverables: [
        'Proposal Capstone, arsitektur Tiga Pilar & laporan hasil UAT klien.',
        'Aplikasi fungsional + alur otomasi + dashboard berjalan terintegrasi.',
        'Slide presentasi, video demo produk & portofolio 3 tahun siap karier.',
      ],
      estimatedMeetings: 'Pertemuan 129–144 (16 sesi)',
    },
  },
];

export const GRADUATE_OUTCOMES: GraduateProfileItem[] = [
  {
    id: 'grad-1',
    number: '01',
    title: 'Berpikir Komputasional & Sistem',
    description:
      'Menguasai dekomposisi masalah, logika algoritma, cara kerja hardware/OS, manajemen berkas standar ISO, serta kesiapan cetak fisik tanpa kesalahan.',
  },
  {
    id: 'grad-2',
    number: '02',
    title: 'Data, Informasi & Spreadsheet',
    description:
      'Terampil membersihkan data kotor, menyusun database rapi, memakai fungsi Lookup/QUERY, hingga merancang Dashboard Pivot & Slicer interaktif.',
  },
  {
    id: 'grad-3',
    number: '03',
    title: 'Otomasi & Vibe Coding Aplikasi',
    description:
      'Mampu merancang alur kerja otomatis (Forms–Sheets–Docs–Gmail) dan membangun aplikasi web kerja nyata via spesifikasi prompt terstruktur.',
  },
  {
    id: 'grad-4',
    number: '04',
    title: 'Keamanan Siber & Literasi AI Kritis',
    description:
      'Memahami perlindungan akun 2FA, privasi data pribadi, pencegahan penipuan digital, serta verifikasi fakta anti-halusinasi pada output AI.',
  },
  {
    id: 'grad-5',
    number: '05',
    title: 'Komunikasi Visual & Demo Day Nyata',
    description:
      'Menguasai desain C-R-A-P, dokumentasi pengguna, kolaborasi tim cloud, hingga mempresentasikan proyek solusi nyata di Graduation Demo Day.',
  },
];

export const SUNDAY_SCHEDULE: BatchScheduleSlot[] = [
  {
    id: 'slot-08',
    time: '08.00–09.00',
    batches: [6],
    batchLabel: 'Batch 6',
    activeTopic: 'Level 0–1 · Fondasi Informatika & OS Mastery',
    mentorName: 'Mentor Dimas',
    maxPc: 10,
  },
  {
    id: 'slot-09',
    time: '09.00–10.00',
    batches: [7],
    batchLabel: 'Batch 7',
    activeTopic: 'Level 2 · Google Ecosystem & Keamanan 2FA',
    mentorName: 'Mentor Dimas',
    maxPc: 10,
  },
  {
    id: 'slot-10',
    time: '10.00–11.00',
    batches: [8],
    batchLabel: 'Batch 8',
    activeTopic: 'Level 8–9 · Otomasi & Vibe Coding App Builder',
    mentorName: 'Mentor Nadya',
    maxPc: 10,
  },
  {
    id: 'slot-11',
    time: '11.00–12.00',
    batches: [9],
    batchLabel: 'Batch 9',
    activeTopic: 'Level 0 · Digital Foundations & Home Row',
    mentorName: 'Mentor Nadya',
    maxPc: 10,
  },
  {
    id: 'slot-13',
    time: '13.00–14.00',
    batches: [1],
    batchLabel: 'Batch 1',
    activeTopic: 'Level 3–4 · Office Admin & Business Analytics',
    mentorName: 'Mentor Dimas',
    maxPc: 10,
  },
  {
    id: 'slot-15',
    time: '15.00–16.00',
    batches: [3],
    batchLabel: 'Batch 3',
    activeTopic: 'Level 5 · AI Collaboration & Fact-Checking',
    mentorName: 'Mentor Nadya',
    maxPc: 10,
  },
  {
    id: 'slot-16',
    time: '16.00–17.00',
    batches: [2, 4],
    batchLabel: 'Batch 2 & 4',
    activeTopic: 'Level 6–7 · Desain Visual & Vibe Coding Dasar',
    mentorName: 'Mentor Muslih',
    maxPc: 10,
  },
  {
    id: 'slot-17',
    time: '17.00–18.00',
    batches: [5],
    batchLabel: 'Batch 5',
    activeTopic: 'Level 10 · Capstone Project & Demo Day',
    mentorName: 'Mentor Muslih',
    maxPc: 10,
  },
  {
    id: 'slot-online',
    time: 'Online · Fleksibel',
    batches: [10],
    batchLabel: 'Batch Online',
    activeTopic: 'Level 0–10 · Belajar Mandiri & Mentoring Online',
    mentorName: 'Mentor Muslih',
    maxPc: 34,
  },
];

// Data siswa dimulai kosong — diisi melalui Onboarding Siswa atau Panel Mentor
export const INITIAL_STUDENTS: StudentRecord[] = [];

export const REGISTRATION_QUOTA_MAX = 34;
export const REGISTRATION_EXISTING_BASELINE = 14;

export interface RegistrationQuotaStats {
  max: number;
  used: number;
  remaining: number;
  isFull: boolean;
}

/**
 * Menghitung pemakaian dan sisa kuota pendaftaran siswa baru secara konsisten.
 */
export function getRegistrationQuotaStats(
  applicantCount: number,
  studentCount: number
): RegistrationQuotaStats {
  const used = Math.max(
    1,
    applicantCount + Math.max(0, studentCount - REGISTRATION_EXISTING_BASELINE)
  );
  const remaining = Math.max(0, REGISTRATION_QUOTA_MAX - used);
  return {
    max: REGISTRATION_QUOTA_MAX,
    used,
    remaining,
    isFull: used >= REGISTRATION_QUOTA_MAX,
  };
}

export function getLevelMeta(level: number): CurriculumLevel {
  return (
    CURRICULUM_LEVELS.find((item) => item.level === level) ??
    CURRICULUM_LEVELS[0]
  );
}
