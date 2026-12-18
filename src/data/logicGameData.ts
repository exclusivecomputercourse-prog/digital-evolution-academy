export type LogicGameTier = 1 | 2 | 3 | 4 | 5;

export type LogicGameCategory =
  | 'Observasi & Pola'
  | 'Analisis Data & Rumus'
  | 'Kritis Digital & Audit'
  | 'Algoritma & Prompt AI'
  | 'Deduksi Kompleks';

export interface LogicGameLevel {
  level: number; // 1..100
  tier: LogicGameTier;
  tierName: string;
  category: LogicGameCategory;
  title: string;
  scenario: string;
  dataTable?: {
    headers: string[];
    rows: (string | number)[][];
  };
  codeSnippet?: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  hint: string;
  explanation: string;
}

export const LOGIC_GAME_TOTAL_LEVELS = 100;

export const LOGIC_GAME_TIERS: {
  tier: LogicGameTier;
  name: string;
  range: [number, number];
  category: LogicGameCategory;
  description: string;
}[] = [
  {
    tier: 1,
    name: 'Tier 1 · Observasi & Pola',
    range: [1, 20],
    category: 'Observasi & Pola',
    description:
      'Melatih ketajaman melihat pola deret, perbandingan ukuran digital, dan sebab-akibat teknologi.',
  },
  {
    tier: 2,
    name: 'Tier 2 · Detektif Data & Rumus',
    range: [21, 40],
    category: 'Analisis Data & Rumus',
    description:
      'Membaca tabel transaksi/absensi, mendeteksi angka anomali, dan mengaudit error rumus spreadsheet.',
  },
  {
    tier: 3,
    name: 'Tier 3 · Kritis Digital & Audit',
    range: [41, 60],
    category: 'Kritis Digital & Audit',
    description:
      'Membongkar link phishing terselubung, menguji logika IF/AND/OR, serta verifikasi klaim berbasis data.',
  },
  {
    tier: 4,
    name: 'Tier 4 · AlgoQuest & Prompt AI',
    range: [61, 80],
    category: 'Algoritma & Prompt AI',
    description:
      'Menelusuri alur loop/kondisi algoritma dan merancang prompt AI yang bebas halusinasi.',
  },
  {
    tier: 5,
    name: 'Tier 5 · Grandmaster Analitik',
    range: [81, 100],
    category: 'Deduksi Kompleks',
    description:
      'Teka-teki deduksi multi-syarat, optimasi sistem, dan studi kasus pemecahan masalah tingkat lanjut.',
  },
];

function deterministicRand(seed: number): () => number {
  let state = (seed * 9301 + 49297) % 233280;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

function buildOptions(
  seed: number,
  correctAnswer: string,
  distractors: string[]
): { options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  const unique: string[] = [correctAnswer];
  for (const d of distractors) {
    if (!unique.includes(d)) unique.push(d);
    if (unique.length === 4) break;
  }
  let pad = 1;
  while (unique.length < 4) {
    const candidate = `${correctAnswer} (Opsi ${pad++})`;
    if (!unique.includes(candidate)) unique.push(candidate);
  }

  const rng = deterministicRand(seed * 37 + 13);
  const indexed = unique.slice(0, 4).map((text, idx) => ({
    text,
    isCorrect: idx === 0,
    sortKey: rng(),
  }));
  indexed.sort((a, b) => a.sortKey - b.sortKey);

  const correctIndex = indexed.findIndex((item) => item.isCorrect) as
    | 0
    | 1
    | 2
    | 3;
  return {
    options: [
      indexed[0].text,
      indexed[1].text,
      indexed[2].text,
      indexed[3].text,
    ],
    correctIndex,
  };
}

function buildTier1Level(level: number): LogicGameLevel {
  const tierMeta = LOGIC_GAME_TIERS[0];
  const subType = (level - 1) % 4;

  if (subType === 0) {
    // Progressive difference sequence (level-scaled)
    const start = 2 + level;
    const step = 2 + Math.floor(level / 3);
    const accel = level >= 9 ? Math.floor(level / 5) : 0;
    const seq = [start];
    for (let i = 1; i < 6; i++) {
      seq.push(seq[i - 1] + step + accel * (i - 1));
    }
    const answer = seq[5];
    const shown = seq.slice(0, 5).join(', ');
    const { options, correctIndex } = buildOptions(level, String(answer), [
      String(answer + step),
      String(answer - 2),
      String(answer + accel + 3),
    ]);

    return {
      level,
      tier: 1,
      tierName: tierMeta.name,
      category: tierMeta.category,
      title: `Analisis Pola Deret #${level}`,
      scenario:
        'Dalam sistem logika komputer, mengenali aturan pertumbuhan angka membantu kita memprediksi kapasitas data berikutnya.',
      codeSnippet: `Urutan sinyal: ${shown}, ?`,
      question: 'Berapakah angka yang paling tepat untuk menggantikan tanda (?)?',
      options,
      correctIndex,
      hint: 'Hitung selisih antara satu angka dengan angka di sebelahnya, lalu perhatikan apakah selisihnya tetap atau ikut bertambah.',
      explanation:
        accel === 0
          ? `Setiap langkah bertambah tetap sebesar +${step}, sehingga ${seq[4]} + ${step} = ${answer}.`
          : `Selisih antarangka bertambah +${accel} di setiap langkah, sehingga penambahan terakhir menghasilkan ${seq[4]} + ${answer - seq[4]} = ${answer}.`,
    };
  }

  if (subType === 1) {
    // Digital size & speed reasoning
    const mbSizes = [250, 500, 750, 1024, 1500][Math.floor(level / 4) % 5];
    const speedMbps = [10, 20, 25, 40, 50][Math.floor(level / 5) % 5];
    // 1 Byte = 8 bits -> speed MB/s = speedMbps / 8
    const totalMegabits = mbSizes * 8;
    const seconds = Math.round(totalMegabits / speedMbps);
    const { options, correctIndex } = buildOptions(level, `${seconds} detik`, [
      `${Math.max(1, Math.round(mbSizes / speedMbps))} detik`,
      `${seconds * 2} detik`,
      `${seconds + 15} detik`,
    ]);

    return {
      level,
      tier: 1,
      tierName: tierMeta.name,
      category: tierMeta.category,
      title: `Kalkulasi Transfer Data #${level}`,
      scenario: `Seorang siswa ingin mengunduh file proyek sebesar ${mbSizes} MB dengan kecepatan internet stabil ${speedMbps} Mbps (Megabit per detik). Ingat: 1 Byte = 8 bit.`,
      question: 'Perkiraan waktu paling mendekati untuk mengunduh file tersebut adalah...',
      options,
      correctIndex,
      hint: 'Kalikan ukuran MB dengan 8 terlebih dahulu untuk mengubah Megabyte menjadi Megabit, lalu bagi dengan Mbps.',
      explanation: `${mbSizes} MB × 8 = ${totalMegabits} Megabit. Dibagi kecepatan ${speedMbps} Mbps hasilnya sekitar ${seconds} detik (bukan dibagi langsung tanpa dikali 8).`,
    };
  }

  if (subType === 2) {
    const cases: {
      title: string;
      scenario: string;
      question: string;
      correct: string;
      wrong: [string, string, string];
      hint: string;
      exp: string;
    }[] = [
      {
        title: 'Misteri Baterai Cepat Habis',
        scenario:
          'Rafi menggunakan ponsel di ruang bawah tanah dengan sinyal hanya 1 bar, padahal kecerahan layar sudah redup. Dalam 1 jam baterainya turun 25%.',
        question: 'Analisis penyebab teknis paling logis atas borosnya baterai tersebut:',
        correct:
          'Modem ponsel terus menaikkan daya pancar agar tetap terhubung ke menara sinyal yang lemah',
        wrong: [
          'Baterai membeku karena suhu ruangan lebih dingin',
          'Jam di ponsel berjalan dua kali lebih cepat saat sinyal hilang',
          'Layar yang redup menyerap lebih banyak listrik daripada layar terang',
        ],
        hint: 'Pikirkan kerja antena/modem seluler ketika jarak menara pemancar terasa jauh.',
        exp: 'Saat sinyal lemah, chip modem ponsel meningkatkan tenaga transmisi berkali-kali lipat untuk mempertahankan koneksi, sehingga baterai cepat terkuras.',
      },
      {
        title: 'Foto Blur Saat Di-Zoom',
        scenario:
          'Dina mengirim foto poster 300×300 piksel ke grup lalu memperbesarnya ke ukuran spanduk 3 meter. Hasil cetaknya tampak kotak-kotak pecah.',
        question: 'Mengapa gambar tersebut pecah saat diperbesar?',
        correct:
          'Gambar raster memiliki jumlah piksel tetap sehingga pembesaran memaksa piksel melebar',
        wrong: [
          'Printer kehabisan tinta warna dasar',
          'File gambar dikirim pada malam hari saat server sibuk',
          'Nama file terlalu panjang sehingga resolusinya berkurang',
        ],
        hint: 'Bedakan sifat gambar berbasis titik (piksel/raster) dengan grafik vektor.',
        exp: 'Foto bitmap/raster tersusun dari kisi piksel tetap (300×300). Jika dipaksa dicetak sangat besar tanpa resolusi tinggi atau format vektor, setiap titik terlihat membesar.',
      },
      {
        title: 'Laptop Penuh Tab Browser',
        scenario:
          'Ketika membuka 35 tab browser sekaligus sambil mengedit video, laptop menjadi patah-patah (lag) meskipun ruang kosong SSD masih 200 GB.',
        question: 'Komponen utama apa yang kemungkinan besar sedang penuh sesak?',
        correct:
          'RAM (Memori Kerja Sementara) kehabisan ruang untuk menyimpan proses yang sedang aktif',
        wrong: [
          'Kabel charger tidak cukup panjang',
          'SSD rusak total karena terlalu kosong',
          'Keyboard mengirim sinyal terlalu cepat ke layar',
        ],
        hint: 'Program yang sedang terbuka disimpan sementara di memori cepat, bukan di penyimpanan arsip SSD.',
        exp: 'Tab browser dan editor video memakai RAM (Random Access Memory). Meski penyimpanan permanen (SSD) masih lega, penuhnya RAM memaksa sistem memindahkan data ke disk yang jauh lebih lambat.',
      },
      {
        title: 'Password Kuat vs Mudah Ditebak',
        scenario:
          'Sistem sekolah menolak kata sandi "Sukabumi2012" dan menyarankan frasa acak seperti "Kopi!Jaya#84Lari".',
        question: 'Mengapa kata sandi kedua jauh lebih aman terhadap tebakan otomatis?',
        correct:
          'Kombinasi kata tidak berpola, panjang, angka, serta simbol meningkatkan ribuan kali kemungkinan tebakan',
        wrong: [
          'Komputer tidak bisa membaca nama kota di Indonesia',
          'Tanda seru membuat layar berkedip saat diretas',
          'Kata sandi yang lebih panjang memperkecil ukuran monitor',
        ],
        hint: 'Serangan tebakan otomatis (brute-force/kamus) mencoba kata populer + tahun lahir terlebih dahulu.',
        exp: 'Bot peretas selalu memprioritaskan kata kamus + tahun lahir ("Sukabumi2012"). Kombinasi acak panjang dengan simbol acak memperluas ruang kombinasi secara eksponensial.',
      },
      {
        title: 'Kenapa Video Lebih Besar dari Teks',
        scenario:
          'Sebuah dokumen laporan teks 20 halaman hanya berukuran 120 KB, sedangkan rekaman video 1 menit beresolusi HD mencapai 45.000 KB.',
        question: 'Alasan teknis utama di balik perbedaan ukuran file tersebut adalah...',
        correct:
          'Video menyimpan ribuan gambar berurutan (frame per detik) ditambah jalur data audio',
        wrong: [
          'Teks hanya menggunakan huruf berwarna hitam',
          'Video wajib diberi kata sandi terenkripsi otomatis',
          'Dokumen teks disimpan di luar komputer',
        ],
        hint: 'Hitung berapa gambar yang tampil setiap detik di dalam video (misal 30 FPS × 60 detik = 1.800 gambar).',
        exp: 'Video 30 FPS berdurasi 1 menit berisi 1.800 gambar beresolusi tinggi beserta gelombang suara, jauh melampaui data karakter teks.',
      },
    ];
    const picked = cases[Math.floor(level / 4) % cases.length];
    const { options, correctIndex } = buildOptions(
      level,
      picked.correct,
      picked.wrong
    );
    return {
      level,
      tier: 1,
      tierName: tierMeta.name,
      category: tierMeta.category,
      title: `${picked.title} (Lv.${level})`,
      scenario: picked.scenario,
      question: picked.question,
      options,
      correctIndex,
      hint: picked.hint,
      explanation: picked.exp,
    };
  }

  // subType === 3: Odd-one-out / technical classification
  const groups: {
    title: string;
    items: [string, string, string, string];
    oddIndex: number;
    hint: string;
    exp: string;
  }[] = [
    {
      title: 'Klasifikasi Perangkat Keras',
      items: ['Mouse Optik', 'Scanner Dokumen', 'Printer Laser', 'Mikrofon'],
      oddIndex: 2,
      hint: 'Kelompokkan mana perangkat INPUT (memasukkan data ke komputer) dan mana perangkat OUTPUT.',
      exp: 'Mouse, Scanner, dan Mikrofon adalah perangkat INPUT, sedangkan Printer Laser adalah perangkat OUTPUT.',
    },
    {
      title: 'Format Dokumen vs Eksekusi Program',
      items: ['laporan.pdf', 'data_kas.xlsx', 'setup_hadiah.exe', 'foto_ktm.png'],
      oddIndex: 2,
      hint: 'Mana file yang berupa program aplikasi yang langsung bisa menjalankan perintah di komputer?',
      exp: 'File .exe adalah program eksekusi (bisa membawa malware jika dari sumber asing), sedangkan .pdf, .xlsx, dan .png adalah file dokumen/media.',
    },
    {
      title: 'Jaringan Lokal vs Internet Publik',
      items: ['IP 192.168.1.10', 'IP 127.0.0.1 (Localhost)', 'Domain sekolah.sch.id', 'IP 10.0.0.5'],
      oddIndex: 2,
      hint: 'Cek mana alamat lokal internal komputer/LAN dan mana nama domain publik.',
      exp: '192.168.x.x, 10.0.x.x, dan 127.0.0.1 adalah alamat IP privat/lokal, sedangkan sekolah.sch.id adalah domain publik internet.',
    },
    {
      title: 'Fungsi Logika vs Agregasi Angka',
      items: ['=SUM(B2:B10)', '=AVERAGE(B2:B10)', '=IF(B2>=75,"Lulus","Ulang")', '=MAX(B2:B10)'],
      oddIndex: 2,
      hint: 'Tiga rumus menghitung statistik angka, satu rumus membuat keputusan bercabang.',
      exp: '=SUM, =AVERAGE, dan =MAX menghitung nilai statistik angka, sedangkan =IF mengambil keputusan logika bersyarat.',
    },
    {
      title: 'Media Penyimpanan Non-Volatile vs Volatile',
      items: ['SSD NVMe', 'Flashdisk USB', 'RAM DDR4', 'Harddisk Eksternal'],
      oddIndex: 2,
      hint: 'Mana memori yang datanya langsung hilang begitu listrik/komputer dimatikan?',
      exp: 'RAM bersifat volatile (data hilang saat daya mati), sedangkan SSD, Flashdisk, dan Harddisk menyimpan data secara permanen.',
    },
  ];
  const g = groups[Math.floor(level / 4) % groups.length];
  const correct = g.items[g.oddIndex];
  const others = g.items.filter((_, i) => i !== g.oddIndex);
  const { options, correctIndex } = buildOptions(level, correct, others);

  return {
    level,
    tier: 1,
    tierName: tierMeta.name,
    category: tierMeta.category,
    title: `${g.title} #${level}`,
    scenario:
      'Kemampuan klasifikasi cepat membantu mengidentifikasi komponen atau file yang berbeda sifat di antara sekumpulan data.',
    question:
      'Dari 4 pilihan berikut, manakah satu item yang TIDAK termasuk dalam kelompok yang sama?',
    options,
    correctIndex,
    hint: g.hint,
    explanation: g.exp,
  };
}

function buildTier2Level(level: number): LogicGameLevel {
  const tierMeta = LOGIC_GAME_TIERS[1];
  const subType = (level - 21) % 4;

  if (subType === 0) {
    // Table anomaly / hidden revenue mismatch detective
    const basePrice = 5000 + (level % 5) * 1000;
    const rows = [
      ['Buku Tulis', 4, basePrice, 4 * basePrice],
      ['Pulpen Gel', 6, 3000, 6 * 3000],
      ['Penghapus', 5, 2000, 5 * 2000],
      ['Penggaris', 3, 4000, 3 * 4000 + 5000], // intentional discrepancy (+5000 error)
    ];
    const targetRowName = 'Penggaris';
    const expected = 3 * 4000;
    const { options, correctIndex } = buildOptions(
      level,
      `${targetRowName} (seharusnya Rp ${expected.toLocaleString('id-ID')})`,
      [
        `Buku Tulis (seharusnya Rp ${(4 * basePrice + 1000).toLocaleString('id-ID')})`,
        `Pulpen Gel (seharusnya Rp 21.000)`,
        `Penghapus (seharusnya Rp 12.000)`,
      ]
    );

    return {
      level,
      tier: 2,
      tierName: tierMeta.name,
      category: tierMeta.category,
      title: `Audit Tabel Transaksi #${level}`,
      scenario:
        'Kasir koperasi sekolah mencatat tabel penjualan di bawah ini, namun total akhir tidak cocok dengan uang di laci. Temukan baris yang perhitungannya keliru!',
      dataTable: {
        headers: ['Barang', 'Qty', 'Harga Satuan', 'Total Tercatat'],
        rows: rows.map((r) => [
          r[0],
          r[1],
          `Rp ${Number(r[2]).toLocaleString('id-ID')}`,
          `Rp ${Number(r[3]).toLocaleString('id-ID')}`,
        ]),
      },
      question: 'Baris barang mana yang hasil perkalian Qty × Harga Satuan-nya SALAH?',
      options,
      correctIndex,
      hint: 'Kalikan kolom Qty dan Harga Satuan satu per satu pada setiap baris.',
      explanation: `Pada baris ${targetRowName}, 3 × Rp 4.000 seharusnya Rp ${expected.toLocaleString('id-ID')}, bukan Rp ${(expected + 5000).toLocaleString('id-ID')}.`,
    };
  }

  if (subType === 1) {
    // Spreadsheet Formula Debugging
    const formulaCases = [
      {
        title: 'Error #DIV/0! di Laporan',
        snippet: 'A2 = Total Penjualan (250000)\nB2 = Jumlah Hari Buka (0)\nC2 = =A2/B2  --> Menghasilkan #DIV/0!',
        question: 'Cara paling tepat mengatasi error #DIV/0! agar laporan tetap rapi saat hari buka masih 0:',
        correct: '=IF(B2=0, 0, A2/B2)',
        wrong: ['=SUM(A2,B2)', '=A2*B2', '=AVERAGE(A2/0)'],
        hint: 'Komputer tidak bisa membagi angka dengan nol (0). Gunakan fungsi kondisi sebelum membagi.',
        exp: 'Dengan =IF(B2=0, 0, A2/B2), jika pembagi bernilai 0 maka hasilnya aman ditampilkan 0 tanpa memunculkan #DIV/0!.',
      },
      {
        title: 'Rumus Copy-Paste Bergeser',
        snippet: 'B1 = Persentase Diskon (10%)\nD2 = Harga × Diskon --> =C2*B1\nSaat ditarik ke baris D3, rumusnya berubah menjadi =C3*B2 (salah sel!).',
        question: 'Simbol apa yang harus dipasang pada B1 agar tetap terkunci saat rumus ditarik ke bawah?',
        correct: '=C2*$B$1',
        wrong: ['=C2*#B#1', '=C2*@B1', '=SUM(C2:B1)'],
        hint: 'Di Google Sheets / Excel, pengunci referensi absolut memakai tanda mata uang dolar.',
        exp: 'Tanda $ ($B$1) mengunci kolom B dan baris 1 sehingga ketika disalin ke baris mana pun tetap merujuk ke sel diskon B1.',
      },
      {
        title: 'Fungsi =SUM vs =COUNT',
        snippet: 'Kolom B berisi daftar skor ujian 5 siswa: [80, 90, 85, 70, 95].\nMentor ingin tahu BERAPA BANYAK siswa yang sudah memiliki nilai di tabel (bukan jumlah nilainya).',
        question: 'Rumus mana yang tepat untuk menghitung banyaknya sel angka?',
        correct: '=COUNT(B2:B6)',
        wrong: ['=SUM(B2:B6)', '=MAX(B2:B6)', '=MIN(B2:B6)'],
        hint: 'COUNT artinya menghitung banyaknya item/sel, sedangkan SUM menjumlahkan total nilainya.',
        exp: '=COUNT(B2:B6) mengembalikan 5 (jumlah siswa yang terisi nilainya), sedangkan =SUM menjumlahkan total skor (420).',
      },
      {
        title: 'Peringatan Teks "Rp" di Angka',
        snippet: 'B2 berisi teks ketikan manual "Rp 50.000"\nB3 berisi teks ketikan manual "Rp 25.000"\nRumus =SUM(B2:B3) menghasilkan 0.',
        question: 'Mengapa =SUM(B2:B3) menghasilkan 0?',
        correct:
          'Mengetik huruf "Rp" secara manual mengubah sel menjadi teks sehingga diabaikan oleh SUM; seharusnya ketik angka murni lalu format Currency',
        wrong: [
          'Spreadsheet tidak mendukung angka ribuan',
          'Harus memakai tanda kali (*) di dalam SUM',
          'Sel B2 harus dihapus warnanya terlebih dahulu',
        ],
        hint: 'Rumus matematika hanya menghitung angka murni, bukan string/teks.',
        exp: 'Jika mengetik huruf "R" dan "p", komputer membacanya sebagai kata teks. Ketik 50000 dan 25000 sebagai angka murni lalu gunakan menu Format → Currency.',
      },
    ];
    const picked = formulaCases[Math.floor((level - 21) / 4) % formulaCases.length];
    const { options, correctIndex } = buildOptions(
      level,
      picked.correct,
      picked.wrong
    );
    return {
      level,
      tier: 2,
      tierName: tierMeta.name,
      category: tierMeta.category,
      title: `${picked.title} (Lv.${level})`,
      scenario:
        'Seorang admin lab mengalami kendala rumus saat mengolah laporan Spreadsheet.',
      codeSnippet: picked.snippet,
      question: picked.question,
      options,
      correctIndex,
      hint: picked.hint,
      explanation: picked.exp,
    };
  }

  if (subType === 2) {
    // Percentage & discount comparison puzzle
    const price = 100000 + (level % 4) * 20000;
    const discPct = 20 + (level % 3) * 5; // 20%, 25%, 30%
    const finalPrice = Math.round(price * (1 - discPct / 100));
    const wrongFixed = price - 25000;
    const cheaper = finalPrice < wrongFixed ? `Diskon ${discPct}%` : 'Potongan Rp 25.000';
    const diff = Math.abs(finalPrice - wrongFixed);
    const correctAnswer = `${cheaper} (hemat lebih banyak Rp ${diff.toLocaleString('id-ID')})`;

    const { options, correctIndex } = buildOptions(level, correctAnswer, [
      `${finalPrice < wrongFixed ? 'Potongan Rp 25.000' : `Diskon ${discPct}%`} (lebih murah)`,
      'Harganya sama persis tidak ada selisih',
      `Lebih mahal Rp ${(diff + 10000).toLocaleString('id-ID')}`,
    ]);

    return {
      level,
      tier: 2,
      tierName: tierMeta.name,
      category: tierMeta.category,
      title: `Analisis Diskon Toko #${level}`,
      scenario: `Sebuah item peralatan belajar berharga Rp ${price.toLocaleString('id-ID')}. Toko A memberi diskon ${discPct}%, sedangkan Toko B memberi potongan langsung Rp 25.000.`,
      question: 'Penawaran mana yang lebih menguntungkan pembeli?',
      options,
      correctIndex,
      hint: `Hitung ${discPct}% dari ${price.toLocaleString('id-ID')}, lalu bandingkan selisihnya dengan Rp 25.000.`,
      explanation: `Harga akhir Toko A adalah Rp ${finalPrice.toLocaleString('id-ID')} sedangkan Toko B adalah Rp ${wrongFixed.toLocaleString('id-ID')}. Jadi ${correctAnswer}.`,
    };
  }

  // subType === 3: Trend & Average reasoning
  const s1 = 60 + (level % 5) * 4;
  const s2 = s1 + 10;
  const s3 = s2 + 8;
  const targetAvg = 80;
  const needed = targetAvg * 4 - (s1 + s2 + s3);
  const { options, correctIndex } = buildOptions(level, String(needed), [
    String(needed - 6),
    String(needed + 5),
    String(targetAvg),
  ]);

  return {
    level,
    tier: 2,
    tierName: tierMeta.name,
    category: tierMeta.category,
    title: `Target Rata-Rata Nilai #${level}`,
    scenario: `Nilai 3 kuis pertama seorang siswa adalah ${s1}, ${s2}, dan ${s3}. Agar lulus predikat Baik, rata-rata dari 4 kuis minimal harus ${targetAvg}.`,
    dataTable: {
      headers: ['Kuis 1', 'Kuis 2', 'Kuis 3', 'Kuis 4', 'Target Rata-rata'],
      rows: [[s1, s2, s3, '?', targetAvg]],
    },
    question: 'Berapa nilai minimal yang HARUS diraih pada Kuis 4?',
    options,
    correctIndex,
    hint: `Total nilai 4 kuis minimal harus 4 × ${targetAvg} = ${targetAvg * 4}. Kurangi dengan total 3 kuis pertama.`,
    explanation: `Total target = 4 × ${targetAvg} = ${targetAvg * 4}. Jumlah 3 kuis awal = ${s1 + s2 + s3}. Sisa yang wajib dicapai = ${targetAvg * 4} - ${s1 + s2 + s3} = ${needed}.`,
  };
}

function buildTier3Level(level: number): LogicGameLevel {
  const tierMeta = LOGIC_GAME_TIERS[2];
  const subType = (level - 41) % 3;

  if (level === 50) {
    // Milestone Lv 50 Special Multi-Angle Audit Case (NO mention of hidden prize!)
    const { options, correctIndex } = buildOptions(
      50,
      'Pesan palsu: domain resmi bank bukan .xyz dan OTP rahasia tidak pernah diminta via link WhatsApp',
      [
        'Aman diklik selama memakai mode Incognito dan WiFi cepat',
        'Pesan asli karena menggunakan nama bank terkenal dan ada logo gembok',
        'Cukup isi email saja tanpa PIN agar sistem bank memverifikasi',
      ]
    );
    return {
      level: 50,
      tier: 3,
      tierName: tierMeta.name,
      category: tierMeta.category,
      title: 'Tantangan Evaluasi Tengah Jalur (Lv.50)',
      scenario:
        'Seorang siswa menerima pesan mendesak: "AKUN ANDA AKAN DIBLOKIR DALAM 2 JAM! Segera konfirmasi data login & kode OTP di https://bankmandiri-verify.akun-aman.xyz/login sebelum pukul 21.00!"',
      codeSnippet:
        'URL Target: https://bankmandiri-verify.akun-aman.xyz/login\nDomain Utama: akun-aman.xyz',
      question:
        'Sebagai auditor keamanan digital, kesimpulan kritis yang paling akurat adalah...',
      options,
      correctIndex,
      hint: 'Perhatikan domain paling kanan sebelum "/login" dan permintaan darurat disertai kode OTP.',
      explanation:
        'Ini taktik phishing klasik: (1) menciptakan rasa panik ("2 jam diblokir"), (2) menyamarkan subdomain "bankmandiri-verify" di atas domain asli ".xyz", dan (3) memancing kode OTP.',
    };
  }

  if (subType === 0) {
    // Phishing / Domain Spoofing Audit
    const fakeDomains = [
      {
        fake: 'https://accounts.google.com.security-check-id.com/signin',
        real: 'accounts.google.com',
        reason:
          'Domain intinya sebenarnya adalah "security-check-id.com", sedangkan "accounts.google.com" hanyalah subdomain jebakan di depan',
      },
      {
        fake: 'https://bantuan-kuota-kemdikbud.blogspot.com/claim',
        real: 'kemdikbud.go.id',
        reason:
          'Situs resmi pemerintah Indonesia selalu berakhiran ".go.id", bukan hosting blog gratis ".blogspot.com"',
      },
      {
        fake: 'https://paypaI-support-verify.net/account',
        real: 'paypal.com',
        reason:
          'Menggunakan huruf kapital "I" sebagai ganti "l" (typosquatting) serta ekstensi domain ".net" yang bukan milik resmi',
      },
      {
        fake: 'https://wa-admin-verif.online/download/cek_hadiah.apk',
        real: 'whatsapp.com',
        reason:
          'Menyuruh mengunduh file installer ".apk" dari luar Play Store/App Store yang sangat rawan mencuri SMS OTP perbankan',
      },
    ];
    const picked = fakeDomains[Math.floor((level - 41) / 3) % fakeDomains.length];
    const { options, correctIndex } = buildOptions(level, picked.reason, [
      'Aman karena diawali protokol https:// dan tidak ada spasi',
      'Aman jika dibuka lewat HP Android versi terbaru',
      'Merupakan URL resmi karena memuat nama brand besar di bagian depan alamat',
    ]);

    return {
      level,
      tier: 3,
      tierName: tierMeta.name,
      category: tierMeta.category,
      title: `Audit Keaslian Tautan #${level}`,
      scenario: `Beredar tautan berikut di grup chat siswa:\n${picked.fake}\n(Situs asli lembaga terkait: ${picked.real})`,
      codeSnippet: picked.fake,
      question: 'Mengapa tautan tersebut harus dicurigai sebagai jebakan digital?',
      options,
      correctIndex,
      hint: 'Periksa akar domain paling kanan sebelum tanda "/" dan periksa apakah ada file instalasi berbahaya.',
      explanation: picked.reason + '.',
    };
  }

  if (subType === 1) {
    // IF / AND / OR Conditional Boundary Logic
    const minScore = 75;
    const minAttend = 80;
    const stuScore = level % 2 === 0 ? 75 : 74;
    const stuAttend = level % 3 === 0 ? 78 : 85;
    const useAnd = level % 2 === 0;
    const passed = useAnd
      ? stuScore >= minScore && stuAttend >= minAttend
      : stuScore >= minScore || stuAttend >= minAttend;
    const status = passed ? 'LULUS' : 'REMEDIAL';

    const { options, correctIndex } = buildOptions(
      level,
      `${status} — karena syarat ${useAnd ? 'DAN (keduanya wajib terpenuhi)' : 'ATAU (salah satu cukup)'} bernilai ${passed ? 'BENAR' : 'SALAH'}`,
      [
        `${passed ? 'REMEDIAL' : 'LULUS'} — karena nilai ujian selalu mengalahkan syarat absensi`,
        'ERROR — operator >= tidak bisa dipakai pada angka desimal atau bulat',
        `${passed ? 'REMEDIAL' : 'LULUS'} — karena batas minimal selalu dikurangi 1`,
      ]
    );

    return {
      level,
      tier: 3,
      tierName: tierMeta.name,
      category: tierMeta.category,
      title: `Logika Gerbang IF/AND/OR #${level}`,
      scenario:
        'Dalam sistem penilaian otomatis LMS, syarat kelulusan ditulis menggunakan kondisi logika pemrograman.',
      codeSnippet: `Aturan: =IF(${useAnd ? 'AND' : 'OR'}(Nilai >= ${minScore}, Absensi >= ${minAttend}), "LULUS", "REMEDIAL")\nData Siswa: Nilai = ${stuScore}, Absensi = ${stuAttend}`,
      question: 'Output status apa yang akan dicetak oleh sistem beserta alasannya?',
      options,
      correctIndex,
      hint: `Evaluasi satu-satu: apakah ${stuScore} >= ${minScore}? Apakah ${stuAttend} >= ${minAttend}? Lalu gabungkan dengan ${useAnd ? 'AND' : 'OR'}.`,
      explanation: `Nilai >= ${minScore} bernilai ${stuScore >= minScore}, Absensi >= ${minAttend} bernilai ${stuAttend >= minAttend}. Operator ${useAnd ? 'AND menuntut KEDUANYA benar' : 'OR cukup SALAH SATU benar'}, sehingga hasilnya ${status}.`,
    };
  }

  // subType === 2: Information & Claim Fact-Check
  const claims = [
    {
      claim:
        'Judul berita viral: "MINUM AIR DINGIN LANGSUNG MENYEBABKAN JANTUNG BERHENTI DALAM 5 MENIT!" tanpa nama dokter, tanpa jurnal medis, dan menyuruh sebarkan ke 10 grup.',
      correct:
        'Klaim tidak valid: memakai bahasa sensasional/kepanikan tanpa rujukan riset medis terverifikasi serta memaksa penyebaran berantai',
      wrong: [
        'Pasti benar karena ditulis menggunakan huruf kapital seluruhnya',
        'Valid karena sudah diteruskan lebih dari 100 kali di WhatsApp',
        'Benar apabila dibaca pada siang hari yang panas',
      ],
      hint: 'Ciri disinformasi: huruf kapital berlebihan, klaim ekstrem tanpa sumber ahli kredibel, dan ajakan "sebarkan sekarang".',
      exp: 'Informasi kesehatan yang sah selalu mencantumkan sumber institusi resmi/jurnal dan tidak menggunakan ancaman berantai.',
    },
    {
      claim:
        'Sebuah toko online mengklaim "Rating Bintang 5.0 Sempurna dari 120 Pembeli!", namun saat diperiksa, 118 ulasan masuk di menit yang sama dengan kalimat identik kata per kata.',
      correct:
        'Indikasi ulasan palsu (bot/manipulasi): pola waktu dan teks ulasan yang seragam tidak wajar untuk perilaku manusia',
      wrong: [
        'Bukti toko sangat cepat mengirim barang dalam 1 detik',
        'Menandakan semua pembeli adalah saudara kembar yang kompak',
        'Berarti sistem jam server toko sedang mati total',
      ],
      hint: 'Perhatikan pola timestamp (waktu) dan keberagaman gaya penulisan ulasan.',
      exp: 'Analisis pola log/waktu mendeteksi bahwa ratusan komentar identik dalam 1 menit hampir pasti dihasilkan skrip otomatis/fake review.',
    },
  ];
  const c = claims[level % claims.length];
  const { options, correctIndex } = buildOptions(level, c.correct, c.wrong);

  return {
    level,
    tier: 3,
    tierName: tierMeta.name,
    category: tierMeta.category,
    title: `Audit Fakta & Pola Data #${level}`,
    scenario: c.claim,
    question: 'Kesimpulan analisis kritis yang paling tepat terhadap kasus ini adalah...',
    options,
    correctIndex,
    hint: c.hint,
    explanation: c.exp,
  };
}

function buildTier4Level(level: number): LogicGameLevel {
  const tierMeta = LOGIC_GAME_TIERS[3];
  const subType = (level - 61) % 3;

  if (subType === 0) {
    // Algorithm Trace with Loops & Conditionals
    const loops = 3 + (level % 4); // 3..6
    const mult = 2 + (level % 3); // 2..4
    let score = 0;
    for (let i = 1; i <= loops; i++) {
      score += i % 2 === 0 ? i * mult : i;
    }
    const { options, correctIndex } = buildOptions(level, String(score), [
      String(score + mult),
      String(Math.max(1, score - loops)),
      String(loops * mult),
    ]);

    return {
      level,
      tier: 4,
      tierName: tierMeta.name,
      category: tierMeta.category,
      title: `Telusur Algoritma Loop #${level}`,
      scenario:
        'Telusuri nilai variabel `total` di setiap putaran perulangan (loop) dari `i = 1` hingga selesai.',
      codeSnippet: `total = 0\nUNTUK i = 1 SAMPAI ${loops}:\n  JIKA i GENAP:\n    total = total + (i * ${mult})\n  LAINNYA:\n    total = total + i\nCETAK total`,
      question: 'Nilai akhir apa yang akan dicetak oleh `CETAK total`?',
      options,
      correctIndex,
      hint: `Uji satu demi satu nilai i = 1, 2, ..., ${loops}. Jika genap kalikan ${mult}, jika ganjil tambahkan i saja.`,
      explanation: `Menelusuri tiap iterasi dari i=1 sampai i=${loops} (genap dikali ${mult}, ganjil ditambah i) menghasilkan total akhir = ${score}.`,
    };
  }

  if (subType === 1) {
    // AI Prompt Engineering Diagnosis
    const promptCases = [
      {
        title: 'Mengatasi Halusinasi Prompt AI',
        badPrompt: '"Buatkan laporan keuangan sekolah bulan ini lengkap dengan angkanya!"',
        question: 'Apa kelemahan kritis prompt tersebut dan cara memperbaikinya?',
        correct:
          'AI tidak memiliki data asli sekolah sehingga berisiko mengarang angka (halusinasi); wajib lampirkan data riil & batasi hanya mengolah data tersebut',
        wrong: [
          'Kurang kata "Tolong dong" di awal kalimat sehingga AI menolak menjawab',
          'Prompt terlalu panjang sehingga melebihi memori server Google',
          'Harus ditulis seluruhnya memakai bahasa Inggris kuno agar angka akurat',
        ],
        hint: 'Model AI generatif memprediksi kata, bukan meramal transaksi keuangan sekolah Anda.',
        exp: 'Tanpa data sumber (konteks), AI akan mengisi celah dengan angka fiktif. Berikan data tabel mentah lalu instruksikan format output & batasan agar tetap faktual.',
      },
      {
        title: 'Struktur Prompt Aplikasi (Vibe Coding)',
        badPrompt: '"Bikinin web bagus buat toko kue sekarang."',
        question: 'Elemen apa yang PALING dibutuhkan agar AI menghasilkan kode web sesuai kebutuhan nyata?',
        correct:
          'Menetapkan fitur spesifik (katalog, keranjang, total harga), target pengguna, gaya tampilan, serta batasan teknis',
        wrong: [
          'Menambahkan 10 tanda seru agar AI bekerja lebih cepat',
          'Meminta AI menebak warna kesukaan pemilik toko secara acak',
          'Menghapus seluruh spasi agar prompt lebih ringkas',
        ],
        hint: 'Prinsip prompt presisi: Spesifikkan Fitur + Alur Pengguna + Struktur Output.',
        exp: 'Prompt samar menghasilkan web generik. Semakin jelas alur (input → proses → output) dan batasan desain, semakin siap pakai kode yang dihasilkan.',
      },
      {
        title: 'Validasi Output AI sebelum Dipublikasi',
        badPrompt:
          'Siswa menyalin mentah-mentah kutipan undang-undang hasil AI ke tugas presentasi tanpa mengecek ke sumber asli.',
        question: 'Risiko terbesar dari kebiasaan langsung copy-paste jawaban AI adalah...',
        correct:
          'AI dapat menghasilkan kutipan pasal atau sumber yang terdengar meyakinkan namun ternyata keliru/tidak pernah ada',
        wrong: [
          'File presentasi otomatis berubah menjadi dokumen kosong setelah 24 jam',
          'Huruf hasil AI tidak bisa dicetak oleh printer warna',
          'Ukuran layar laptop menyusut jika menampilkan teks AI',
        ],
        hint: 'AI hebat dalam merangkai kalimat rapi, tetapi tetap membutuhkan verifikasi fakta manusia.',
        exp: 'Dalam kolaborasi AI, manusia berperan sebagai auditor: setiap klaim hukum, angka, dan referensi harus dicek ke sumber tepercaya.',
      },
    ];
    const picked = promptCases[Math.floor((level - 61) / 3) % promptCases.length];
    const { options, correctIndex } = buildOptions(
      level,
      picked.correct,
      picked.wrong
    );

    return {
      level,
      tier: 4,
      tierName: tierMeta.name,
      category: tierMeta.category,
      title: `${picked.title} (Lv.${level})`,
      scenario: 'Analisis kualitas interaksi antara pengguna dengan AI:',
      codeSnippet: `Kasus Prompt:\n${picked.badPrompt}`,
      question: picked.question,
      options,
      correctIndex,
      hint: picked.hint,
      explanation: picked.exp,
    };
  }

  // subType === 2: Binary Search / Algorithm Efficiency
  const items = [64, 128, 256, 512, 1024][Math.floor((level - 61) / 3) % 5];
  const stepsBinary = Math.round(Math.log2(items));
  const { options, correctIndex } = buildOptions(
    level,
    `Maksimal ${stepsBinary} langkah pengecekan (Binary Search: bagi dua terus-menerus)`,
    [
      `Minimal ${items} langkah karena wajib mengecek satu per satu dari awal`,
      `Cukup ${Math.round(items / 2)} langkah saja`,
      'Tidak bisa dicari meskipun data sudah terurut',
    ]
  );

  return {
    level,
    tier: 4,
    tierName: tierMeta.name,
    category: tierMeta.category,
    title: `Efisiensi Pencarian Data #${level}`,
    scenario: `Tersedia daftar ${items} Nomor ID siswa yang SUDAH TERURUT rapi dari kecil ke besar. Kita ingin menemukan posisi satu ID tertentu dengan cara paling efisien.`,
    question:
      'Dengan strategi membelah daftar menjadi dua bagian tepat di tengah (Binary Search), berapa batas maksimal langkah yang dibutuhkan?',
    options,
    correctIndex,
    hint: `Hitung berapa kali angka ${items} bisa dibagi 2 sampai tersisa 1 item.`,
    explanation: `Setiap langkah Binary Search membuang separuh data sekaligus. Karena 2^${stepsBinary} = ${items}, hanya butuh maksimal ${stepsBinary} langkah pengecekan!`,
  };
}

function buildTier5Level(level: number): LogicGameLevel {
  const tierMeta = LOGIC_GAME_TIERS[4];

  if (level === 100) {
    // Final Level 100 Grandmaster Challenge (NO mention of voucher/reward!)
    const { options, correctIndex } = buildOptions(
      100,
      'Rafa di PC-2 (Sheets), Bima di PC-1 (AI Prompt), Sinta di PC-3 (Coding)',
      [
        'Rafa di PC-1 (Coding), Bima di PC-2 (Sheets), Sinta di PC-3 (AI Prompt)',
        'Rafa di PC-3 (Sheets), Bima di PC-2 (AI Prompt), Sinta di PC-1 (Coding)',
        'Rafa di PC-2 (Coding), Bima di PC-3 (Sheets), Sinta di PC-1 (AI Prompt)',
      ]
    );
    return {
      level: 100,
      tier: 5,
      tierName: tierMeta.name,
      category: tierMeta.category,
      title: 'Tantangan Grandmaster Analitik (Lv.100)',
      scenario:
        'Tiga siswa terbaik — Rafa, Bima, dan Sinta — masing-masing duduk di PC-1, PC-2, dan PC-3 dengan modul berbeda (Sheets, AI Prompt, Coding). Diketahui:\n1) Siswa yang memakai PC-3 mengerjakan modul Coding.\n2) Bima TIDAK duduk di PC-2 dan TIDAK mengerjakan Coding.\n3) Rafa tidak mengerjakan AI Prompt dan bukan pengguna PC-3.',
      question:
        'Berdasarkan deduksi seluruh syarat di atas, susunan posisi dan modul yang PALING AKURAT adalah...',
      options,
      correctIndex,
      hint: 'Mulai dari fakta #1 dan #2: siapa yang tersisa untuk PC-3 (Coding)? Lalu tentukan posisi Bima.',
      explanation:
        'Dari (1) PC-3 = Coding. Dari (2) Bima bukan Coding -> bukan PC-3, dan Bima bukan PC-2 -> Bima pasti di PC-1. Dari (3) Rafa bukan PC-3 -> Rafa pasti di PC-2, sehingga Sinta di PC-3 (Coding). Karena Rafa tidak memakai AI Prompt, Rafa di PC-2 = Sheets dan Bima di PC-1 = AI Prompt.',
    };
  }

  const subType = (level - 81) % 3;

  if (subType === 0) {
    // 3-person ordering / constraint deduction parameterized by level
    const names = [
      ['Andi', 'Citra', 'Deni'],
      ['Fajar', 'Gita', 'Hana'],
      ['Kiki', 'Lina', 'Miko'],
    ][level % 3];
    const [n1, n2, n3] = names;
    // Always construct a clean unique ranking 1st, 2nd, 3rd
    // Clues: n2 finishes ahead of n1; n3 is not last; n2 is not 1st.
    // Wait: if n2 is ahead of n1, and n2 is not 1st -> n2 MUST be 2nd, n1 MUST be 3rd, and n3 MUST be 1st!
    const correctOrder = `Juara 1: ${n3}, Juara 2: ${n2}, Juara 3: ${n1}`;
    const { options, correctIndex } = buildOptions(level, correctOrder, [
      `Juara 1: ${n2}, Juara 2: ${n3}, Juara 3: ${n1}`,
      `Juara 1: ${n1}, Juara 2: ${n2}, Juara 3: ${n3}`,
      `Juara 1: ${n3}, Juara 2: ${n1}, Juara 3: ${n2}`,
    ]);

    return {
      level,
      tier: 5,
      tierName: tierMeta.name,
      category: tierMeta.category,
      title: `Deduksi Peringkat Multi-Syarat #${level}`,
      scenario: `Dalam lomba logika antara ${n1}, ${n2}, dan ${n3}:\n• ${n2} meraih peringkat lebih tinggi daripada ${n1}.\n• ${n2} bukan Juara 1.\n• Tidak ada nilai kembar (hanya ada Juara 1, 2, dan 3).`,
      question: 'Kesimpulan urutan peringkat yang PASTI benar adalah...',
      options,
      correctIndex,
      hint: `Karena ${n2} lebih tinggi dari ${n1} tetapi bukan Juara 1, posisi berapa yang tersisa untuk ${n2}?`,
      explanation: `Karena ${n2} di atas ${n1}, ${n2} tidak mungkin Juara 3. Karena ${n2} bukan Juara 1, maka ${n2} PASTI Juara 2, sehingga ${n1} di bawahnya menjadi Juara 3 dan ${n3} menjadi Juara 1.`,
    };
  }

  if (subType === 1) {
    // System Cost & Bottleneck Optimization
    const users = 40 + (level % 5) * 10;
    const perServerCap = 15;
    const serversNeeded = Math.ceil(users / perServerCap);
    const { options, correctIndex } = buildOptions(
      level,
      `${serversNeeded} unit server (karena ${serversNeeded - 1} unit hanya muat ${(serversNeeded - 1) * perServerCap} pengguna)`,
      [
        `${serversNeeded - 1} unit server (sisanya akan antre otomatis dalam 0 detik)`,
        `${Math.floor(users / 5)} unit server`,
        '1 unit server sudah cukup selama layarnya besar',
      ]
    );

    return {
      level,
      tier: 5,
      tierName: tierMeta.name,
      category: tierMeta.category,
      title: `Optimasi Kapasitas Sistem #${level}`,
      scenario: `Sebuah aplikasi kelas harus melayani ${users} siswa login bersamaan tanpa lag. Setiap 1 unit server maksimal hanya sanggup menangani ${perServerCap} koneksi stabil secara serentak.`,
      question: 'Berapa jumlah minimal server aktif yang wajib disiapkan?',
      options,
      correctIndex,
      hint: `Bagi ${users} dengan ${perServerCap}. Dalam kapasitas sistem nyata, hasil desimal selalu dibulatkan ke ATAS (CEILING).`,
      explanation: `${users} ÷ ${perServerCap} = ${(users / perServerCap).toFixed(2)}. Jika hanya memasang ${serversNeeded - 1} server, sisa ${users - (serversNeeded - 1) * perServerCap} siswa akan gagal koneksi; maka wajib dibulatkan ke atas menjadi ${serversNeeded} unit server.`,
    };
  }

  // subType === 2: Root-Cause System Debugging
  const rootCases = [
    {
      title: 'Investigasi Kegagalan Simpan Cloud',
      scenario:
        'Sebuah aplikasi web lancar berjalan di laptop mentor, tetapi gagal menyimpan data saat siswa mengirim foto beresolusi 8 MB ke database yang membatasi ukuran dokumen maksimal 1 MB.',
      question: 'Akar masalah dan solusi arsitektur paling tepat adalah...',
      correct:
        'Mengompres gambar di sisi klien (browser) menjadi di bawah 300 KB sebelum dikirim ke database',
      wrong: [
        'Meminta seluruh siswa mengganti merek browser ke Internet Explorer',
        'Menghapus nama siswa dari formulir agar teksnya lebih sedikit',
        'Mengganti warna latar belakang formulir menjadi putih polos',
      ],
      hint: 'Bandingkan ukuran foto (8 MB) dengan batas dokumen database (1 MB).',
      exp: 'Masalah utamanya adalah payload gambar terlalu besar dibanding batas dokumen database. Kompresi proporsional sebelum unggah menyelesaikan masalah tanpa perlu mematikan fitur foto.',
    },
    {
      title: 'Prioritas Audit Keamanan Web',
      scenario:
        'Ditemukan 3 temuan pada web lab: (A) Warna tombol kurang cerah, (B) Siapa saja bisa mengedit data nilai siswa orang lain tanpa cek kepemilikan, (C) Jarak footer kurang 4 piksel.',
      question: 'Sebagai engineer yang kritis, mana yang wajib diprioritaskan paling pertama?',
      correct:
        'Temuan (B) terlebih dahulu karena menyangkut keamanan integritas data dan hak akses pengguna',
      wrong: [
        'Temuan (C) karena jarak 4 piksel langsung terlihat oleh mata',
        'Temuan (A) karena warna tombol menentukan kecepatan internet',
        'Menunda ketiganya selama 6 bulan agar sistem istirahat',
      ],
      hint: 'Bedakan antara bug visual/kosmetik dengan celah keamanan & integritas data.',
      exp: 'Dalam rekayasa perangkat lunak, celah otorisasi/keamanan data (Temuan B) berisiko merusak seluruh sistem dan wajib diperbaiki sebelum polish tampilan (A dan C).',
    },
  ];
  const rc = rootCases[level % rootCases.length];
  const { options, correctIndex } = buildOptions(level, rc.correct, rc.wrong);

  return {
    level,
    tier: 5,
    tierName: tierMeta.name,
    category: tierMeta.category,
    title: `${rc.title} (Lv.${level})`,
    scenario: rc.scenario,
    question: rc.question,
    options,
    correctIndex,
    hint: rc.hint,
    explanation: rc.exp,
  };
}

export const LOGIC_GAME_LEVELS: LogicGameLevel[] = Array.from(
  { length: LOGIC_GAME_TOTAL_LEVELS },
  (_, idx) => {
    const level = idx + 1;
    if (level <= 20) return buildTier1Level(level);
    if (level <= 40) return buildTier2Level(level);
    if (level <= 60) return buildTier3Level(level);
    if (level <= 80) return buildTier4Level(level);
    return buildTier5Level(level);
  }
);
