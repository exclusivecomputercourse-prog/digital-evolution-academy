import { IDS_SYLLABUS_SESSIONS } from '../../data/idsSyllabusData';
import {
  HelpSpec,
  VirtualLabActivityKind,
  VirtualLabEngineKind,
  VirtualLabMode,
} from './virtualLabEngines';

export interface VirtualLabSessionConfig extends HelpSpec {
  title: string;
  guidancePrompt: string;
  verificationHint: string;
}

const SESSION_META_BY_CODE: Record<
  string,
  Partial<
    Pick<
      VirtualLabSessionConfig,
      | 'mode'
      | 'activityKind'
      | 'hasCustomSimulation'
      | 'scenarioId'
      | 'question'
      | 'fixtureId'
      | 'hintSteps'
      | 'checkId'
      | 'transferPrompt'
      | 'guidancePrompt'
      | 'verificationHint'
    >
  >
> = {
  // === LEVEL 4 (ALL 12 SESSIONS P49-P60 MAPPED TO DEDICATED ACTIVITIES) ===
  'L4-P49': {
    mode: 'interactive',
    activityKind: 'text-cleaning',
    hasCustomSimulation: true,
    scenarioId: 'l4-p49-text-cleaning',
    question: 'Mengapa nama masih berjarak ganda setelah dirapikan?',
    fixtureId: 'fix-p49-dirty-names',
    checkId: 'chk-p49-clean',
    hintSteps: [
      'Cek spasi awal/akhir dan spasi ganda dengan penanda titik/kotak spasi sebelum menjalankan TRIM.',
      'Aktifkan CLEAN lebih dulu untuk menyapu karakter baris tersembunyi sebelum TRIM dan PROPER.',
    ],
    transferPrompt:
      'Coba pada satu baris lain di Sheets milikmu dan pertahankan sel khusus seperti singkatan merek.',
    guidancePrompt:
      'Bersihkan daftar nama sintetis memakai CLEAN, TRIM, dan PROPER; sorot ID ganda untuk ditinjau tanpa menghapus otomatis.',
    verificationHint:
      'Pastikan spasi ganda & karakter tersembunyi hilang tanpa menghapus catatan singkatan merek secara otomatis.',
  },
  'L4-P50': {
    mode: 'interactive',
    activityKind: 'split-columns',
    hasCustomSimulation: true,
    scenarioId: 'l4-p50-split-columns',
    question:
      'Pemisah mana yang memisahkan kota pada SKU-01#Jakarta tanpa memecah kode produk?',
    fixtureId: 'fix-p50-split',
    checkId: 'chk-p50-split',
    hintSteps: [
      'Perhatikan bahwa kode "SKU-01" juga memakai tanda hubung "-", sehingga "-" akan membelah kode produk.',
      'Pilih pemisah "#" agar kode SKU-01 tetap utuh di kolom 1 dan Jakarta masuk kolom 2.',
    ],
    transferPrompt:
      'Periksa kolom gabungan di Sheets milikmu (dan dua baris pengecualian jika alamat mengandung koma).',
    guidancePrompt:
      'Uji pemilihan pemisah (#, -, ,, |) pada contoh SKU-01#Jakarta untuk melihat kolom mana yang utuh vs terpecah.',
    verificationHint:
      'Kode SKU-01 tetap utuh di kolom pertama dan kota masuk ke kolom kedua.',
  },
  'L4-P51': {
    mode: 'interactive',
    activityKind: 'date-period',
    hasCustomSimulation: true,
    scenarioId: 'l4-p51-dates-quarter',
    question: 'Mengapa Januari 2025 dan Januari 2026 tidak boleh tercampur?',
    fixtureId: 'fix-p51-dates',
    checkId: 'chk-p51-dates',
    hintSteps: [
      'Mengelompokkan hanya berdasarkan MONTH() mencampur Januari dua tahun berbeda dalam satu baris.',
      'Gunakan kombinasi Tahun-Bulan (2025-01 vs 2026-01), dan pastikan 31 Maret masuk Q1 sedangkan 1 April masuk Q2.',
    ],
    transferPrompt:
      'Cek satu transaksi lintas tahun dan batas kuartal di Google Sheets milikmu.',
    guidancePrompt:
      'Bandingkan pengelompokan Bulan-Saja vs Tahun-Bulan pada data Januari dua tahun berbeda plus batas kuartal 31 Maret & 1 April.',
    verificationHint:
      'Periode transaksi Januari 2025 dan Januari 2026 terpisah jelas dan kuartal Q1/Q2 terbaca benar.',
  },
  'L4-P52': {
    mode: 'interactive',
    activityKind: 'threshold-rules',
    hasCustomSimulation: true,
    scenarioId: 'l4-p52-cond-format',
    question: 'Mengapa nilai batas dan sel kosong perlu dibedakan pada aturan warna?',
    fixtureId: 'fix-p52-threshold',
    checkId: 'chk-p52-threshold',
    hintSteps: [
      'Uji nilai 99, tepat di batas 100, dan 101 untuk target 100.',
      'Pastikan sel kosong diabaikan oleh aturan merah agar tidak ikut dinilai sebagai angka nol.',
    ],
    transferPrompt:
      'Periksa satu aturan Conditional Formatting di Sheets milikmu beserta label teks atau angkanya.',
    guidancePrompt:
      'Uji aturan < 100 vs <= 100 pada nilai 99, 100, 101, dan sel kosong.',
    verificationHint:
      'Hanya sel yang memenuhi kondisi batas yang berubah tanda; sel kosong tidak dinilai nol.',
  },
  'L4-P53': {
    mode: 'interactive',
    activityKind: 'pivot-grouping',
    hasCustomSimulation: true,
    scenarioId: 'l4-p53-pivot-sum-vs-count',
    question: 'Mengapa Pivot menghitung jumlah baris dan bukan total rupiah?',
    fixtureId: 'fix-p53-pivot',
    checkId: 'chk-p53-pivot',
    hintSteps: [
      'Bandingkan hasil fungsi COUNT (menghitung banyaknya baris = 3) melawan SUM (menjumlahkan nilai rupiah = Rp 350.000).',
      'Cocokkan Grand Total Pivot Table dengan total sumber data mentah.',
    ],
    transferPrompt:
      'Ubah pilihan Values pada Pivot di Sheets milikmu lalu cocokkan Grand Total dengan SUM data sumber.',
    guidancePrompt:
      'Kelompokkan tiga transaksi dari dua cabang memakai COUNT vs SUM untuk melihat kecocokan total rupiah.',
    verificationHint:
      'Grand Total SUM Pivot sama persis dengan total rupiah sumber data (Rp 350.000).',
  },
  'L4-P54': {
    mode: 'interactive',
    activityKind: 'margin-prediction',
    hasCustomSimulation: true,
    scenarioId: 'l4-p54-margin-pivot',
    question: 'Mengapa rata-rata margin tidak sama dengan margin gabungan?',
    fixtureId: 'fix-p54-margin-sample',
    checkId: 'chk-p54-margin',
    hintSteps: [
      'Lihat omzet masing-masing cabang: cabang mana yang bobot omzetnya lebih besar?',
      'Margin gabungan dihitung dari (Jumlah Laba) ÷ (Jumlah Omzet), bukan rata-rata dua persentase baris.',
    ],
    transferPrompt:
      'Pakai angka milikmu sendiri di Sheets untuk menghitung Calculated Field Laba/Omzet.',
    guidancePrompt:
      'Beri prediksi margin gabungan untuk omzet 100.000 & 300.000 (laba 10.000 & 90.000) terlebih dahulu sebelum membandingkan rumus.',
    verificationHint:
      'Margin gabungan memakai jumlah laba dibagi jumlah omzet (= 25% pada contoh; 21,25% untuk 250k/150k), bukan rata-rata persentase.',
  },
  'L4-P55': {
    mode: 'interactive',
    activityKind: 'chart-choice',
    hasCustomSimulation: true,
    scenarioId: 'l4-p55-chart-trend',
    question: 'Grafik apa yang memperlihatkan perubahan dari bulan ke bulan?',
    fixtureId: 'fix-p55-chart',
    checkId: 'chk-p55-chart',
    hintSteps: [
      'Line Chart menjaga urutan periode kronologis Jan → Feb → Mar → Apr pada sumbu mendatar.',
      'Pastikan judul grafik memuat topik, periode, dan satuan yang mudah dibaca.',
    ],
    transferPrompt:
      'Cek apakah pembaca langsung menangkap tren perubahan dari grafik di Google Sheets milikmu.',
    guidancePrompt:
      'Pilih jenis grafik untuk menampilkan perubahan penjualan bulan ke bulan dan uji kejelasan urutan periode & sumbu.',
    verificationHint:
      'Line Chart memperlihatkan urutan waktu & arah naik-turun paling jelas.',
  },
  'L4-P56': {
    mode: 'interactive',
    activityKind: 'slicer-branch',
    hasCustomSimulation: true,
    scenarioId: 'l4-p56-slicer-filter',
    question: 'Bagaimana memastikan semua grafik & tabel mengikuti satu Slicer cabang?',
    fixtureId: 'fix-p56-slicer',
    checkId: 'chk-p56-slicer',
    hintSteps: [
      'Pilih satu cabang di pemfilter (Slicer) dan cek apakah seluruh visual berubah serentak.',
      'Tekan Reset Filter untuk memastikan semua cabang kembali tampil dengan total awal.',
    ],
    transferPrompt:
      'Uji Slicer pada dashboard Sheets milikmu untuk minimal satu cabang lalu kembalikan ke Semua.',
    guidancePrompt:
      'Pilih satu cabang pada Slicer terhubung untuk melihat tabel & grafik berubah serempak lalu pulihkan saat direset.',
    verificationHint:
      'Tabel & grafik selalu sinkron saat cabang dipilih dan kembali utuh saat direset.',
  },
  'L4-P57': {
    mode: 'interactive',
    activityKind: 'kpi-unique-tx',
    hasCustomSimulation: true,
    scenarioId: 'l4-p57-kpi-unique',
    question: 'Bagaimana menghitung jumlah transaksi unik bila 1 pesanan punya 2 baris barang?',
    fixtureId: 'fix-p57-kpi',
    checkId: 'chk-p57-kpi',
    hintSteps: [
      'COUNTA menghitung 4 baris item padahal pesanan ORD-01 hanya 1 transaksi.',
      'Gunakan COUNTUNIQUE pada kolom ID Pesanan untuk menghasilkan 3 transaksi unik bersama total omzet Rp 420.000.',
    ],
    transferPrompt:
      'Periksa kartu Scorecard KPI jumlah transaksi & total omzet di dashboard Sheets milikmu.',
    guidancePrompt:
      'Bandingkan COUNTA vs COUNTUNIQUE untuk pesanan multi-baris bersama Scorecard total omzet dan satuannya.',
    verificationHint:
      'Jumlah transaksi unik dan total omzet memakai satuan berbeda yang cocok dengan sumber.',
  },
  'L4-P58': {
    mode: 'demo',
    activityKind: 'layout-comparison',
    hasCustomSimulation: true,
    scenarioId: 'l4-p58-layout-compare',
    question: 'Tata letak mana yang memudahkan pembaca langsung menemukan KPI dan periode?',
    fixtureId: 'fix-p58-layout',
    checkId: 'chk-p58-layout',
    hintSteps: [
      'Pisahkan tab data masukan mentah dari tab laporan tampilan dashboard.',
      'Tempatkan Kartu KPI & filter periode di zona atas agar tidak tertutup tabel baris panjang.',
    ],
    transferPrompt:
      'Rapikan urutan baca dan pisahkan sheet input vs sheet laporan pada file Google Sheets milikmu.',
    guidancePrompt:
      'Bandingkan tata letak laporan yang menumpuk tabel input vs tata letak terstruktur (KPI & periode di atas).',
    verificationHint:
      'Pembaca dapat menemukan KPI utama dan periode aktif tanpa mencari ke bawah.',
  },
  'L4-P59': {
    mode: 'interactive',
    activityKind: 'source-reconcile',
    hasCustomSimulation: true,
    scenarioId: 'l4-p59-source-sync',
    question: 'Mengapa angka kartu KPI berbeda dengan grafik setelah transaksi diubah?',
    fixtureId: 'fix-p59-sync',
    checkId: 'chk-p59-sync',
    hintSteps: [
      'Ubah nilai nominal satu transaksi pada tabel sumber.',
      'Pastikan seluruh kartu dan grafik menunjuk rentang sumber data tunggal yang sama.',
    ],
    transferPrompt:
      'Ubah satu angka uji di file Sheets milikmu dan pastikan seluruh komponen berubah konsisten.',
    guidancePrompt:
      'Ubah satu nilai transaksi lalu bandingkan kondisi rentang sumber tunggal vs rentang terputus pada kartu & grafik.',
    verificationHint:
      'Kartu ringkasan dan grafik hanya konsisten jika menunjuk sumber data terpadu yang sama.',
  },
  'L4-P60': {
    mode: 'demo',
    activityKind: 'empty-vs-zero',
    hasCustomSimulation: true,
    scenarioId: 'l4-p60-empty-vs-zero',
    question: 'Apa bedanya hasil filter data kosong dengan transaksi bernilai Rp 0?',
    fixtureId: 'fix-p60-empty-zero',
    checkId: 'chk-p60-empty-zero',
    hintSteps: [
      'Cabang yang memiliki 1 transaksi promo bernilai Rp 0 tetap memiliki 1 rekaman transaksi sah.',
      'Filter yang menghasilkan 0 baris cocok menampilkan "Data kosong" agar tidak dikira angka penjualan nol.',
    ],
    transferPrompt:
      'Uji satu filter kosong di dashboard Sheets milikmu dan tulis keterangan temuan yang jelas.',
    guidancePrompt:
      'Bandingkan filter aktif, cabang dengan 1 transaksi Rp 0, dan filter tanpa data (kosong).',
    verificationHint:
      'Dashboard membedakan data kosong (tidak ada baris) dari nilai nol (ada transaksi tercatat Rp 0).',
  },

  // === LEVEL 5 ===
  'L5-P61': {
    mode: 'demo',
    activityKind: 'ai-prediction-demo',
    hasCustomSimulation: true,
    scenarioId: 'l5-p61-ai-prediction',
    question:
      'Mengapa jawaban AI yang mengalir lancar tetap bisa salah jika tidak didukung sumber?',
    fixtureId: 'fix-p61-ai-tokens',
    checkId: 'chk-p61-tokens',
    hintSteps: [
      'AI generatif memilih kata lanjutan berdasar bobot probabilitas pola kalimat, bukan mengecek basis data fakta resmi.',
      'Bandingkan kalimat lancar AI dengan kutipan sumber resmi sebelum mengambil kesimpulan atau angka.',
    ],
    transferPrompt:
      'Catat pada tugas Google Docs milikmu satu perbedaan utama antara mesin pencari sumber vs prediksi teks AI.',
    guidancePrompt:
      'Lihat simulasi prediksi kata berbobot (token) dan bandingkan kalimat lancar AI dengan kutipan dokumen sumber resmi.',
    verificationHint:
      'Memisahkan proses prediksi pola kata AI dari verifikasi kebenaran terhadap sumber primer.',
  },
  'L5-P66': {
    mode: 'interactive',
    activityKind: 'claims-audit',
    hasCustomSimulation: true,
    scenarioId: 'l5-p66-hallucination-check',
    question: 'Bagaimana membuktikan klaim yang salah dengan data sumber?',
    fixtureId: 'fix-p66-claims',
    checkId: 'chk-p66-claims',
    hintSteps: [
      'Cocokkan tiap angka dengan baris tabel sumber pembanding sebelum menandai keliru.',
      'Pertahankan klaim yang memang terbukti benar di sumber dan sertakan rujukan pada setiap koreksi.',
    ],
    transferPrompt:
      'Uji ulang satu klaim penting di dokumen laporanmu terhadap sel data asli.',
    guidancePrompt:
      'Tandai tiga klaim salah, pilih baris sumber, dan perbaiki nilainya sambil mempertahankan satu klaim yang benar.',
    verificationHint:
      'Koreksi sah wajib memiliki sumber pembanding resmi tanpa menandai salah klaim yang benar.',
  },

  // === LEVEL 6 ===
  'L6-P75': {
    mode: 'interactive',
    activityKind: 'contrast-palette',
    hasCustomSimulation: true,
    scenarioId: 'l6-p75-color-contrast',
    question: 'Mengapa teks tetap sulit dibaca meski warna terlihat serasi?',
    fixtureId: 'fix-p75-palette',
    checkId: 'chk-p75-contrast',
    hintSteps: [
      'Bedakan proporsi komposisi warna 60–30–10 dari keterbacaan teks terhadap latar belakang.',
      'Uji pasangan hitam (#000000) pada putih (#FFFFFF) yang menghasilkan kontras maksimum 21:1.',
    ],
    transferPrompt:
      'Periksa keterbacaan teks utama pada poster atau slide di Canva tanpa hanya mengandalkan warna.',
    guidancePrompt:
      'Uji kontras rasio pasangan warna teks terhadap latar serta susun peran komposisi 60–30–10.',
    verificationHint:
      'Teks normal minimal mencapai kontras ≥ 4.5:1; dua warna diperbolehkan berbagi peran komposisi.',
  },
  'L6-P83': {
    mode: 'reference',
    activityKind: 'reference-checklist',
    hasCustomSimulation: true,
    scenarioId: 'l6-p83-slide-deck-10',
    question: 'Bagaimana memeriksa 10 slide setelah diekspor ke PDF?',
    fixtureId: 'fix-p83-deck-10',
    checkId: 'chk-p83-export',
    hintSteps: [
      'Buka file PDF hasil ekspor dan cocokkan urutannya 1–10 terhadap Google Slides.',
      'Catatan jumlah: tugas L6-P83 tetap 10 slide laporan, sedangkan proyek lanjutan Level 6 tetap 8 slide.',
    ],
    transferPrompt:
      'Periksa hasil ekspor PDF milikmu halaman demi halaman sebelum mengirim ke Mentor.',
    guidancePrompt:
      'Contoh struktur urutan 10 slide laporan bisnis serta daftar periksa ekspor PDF (terpisah dari proyek 8 slide).',
    verificationHint:
      'Pastikan dek L6-P83 berjumlah 10 slide rapi tanpa font bergeser pada PDF.',
  },

  // === LEVEL 7 ===
  'L7-P90': {
    mode: 'interactive',
    activityKind: 'discount-calc',
    hasCustomSimulation: true,
    scenarioId: 'l7-p90-input-validation',
    question: 'Apa yang harus terjadi saat masukan kosong, negatif, atau persentase di luar batas?',
    fixtureId: 'fix-p90-validation',
    checkId: 'chk-p90-validation',
    hintSteps: [
      'Uji input kosong, angka minus (-5000), serta persentase di luar rentang 0–100%.',
      'Pastikan muncul pesan ramah dan perhitungan salah tidak tampil sebagai angka akhir.',
    ],
    transferPrompt:
      'Coba setiap kasus batas pada aplikasi web kalkulator di proyek milikmu sendiri.',
    guidancePrompt:
      'Uji alur validasi input harga dan rentang diskon sebelum membangun kalkulator interaktif penuh.',
    verificationHint:
      'Menolak input negatif, kosong, dan persentase di luar 0–100%.',
  },
  'L7-P91': {
    mode: 'interactive',
    activityKind: 'discount-calc',
    hasCustomSimulation: true,
    scenarioId: 'l7-p91-discount-calc',
    question: 'Apakah hasil yang tampil merupakan potongan atau harga akhir?',
    fixtureId: 'fix-p91-discount',
    checkId: 'chk-p91-calc',
    hintSteps: [
      'Pisahkan tampilan nominal potongan (Rp) dari total yang harus dibayar setelah diskon.',
      'Uji kasus tepi: 0%, 100%, input kosong, nilai negatif/di atas 100%, dan Reset.',
    ],
    transferPrompt:
      'Coba geser nilai dan periksa tampilan aplikasi kalkulatormu pada lebar layar sempit.',
    guidancePrompt:
      'Uji kalkulator diskon terkontrol untuk harga 120.000 diskon 25% (= 90.000), batas 0%/100%, kosong, dan Reset.',
    verificationHint:
      'Sandbox berjalan terkontrol tanpa mengeksekusi kode atau HTML pengguna.',
  },

  // === LEVEL 8 ===
  'L8-P107': {
    mode: 'interactive',
    activityKind: 'workflow-recovery',
    hasCustomSimulation: true,
    scenarioId: 'l8-p107-idempotent-recovery',
    question: 'Bagaimana melanjutkan proses yang berhenti setelah membuat PDF?',
    fixtureId: 'fix-p107-recovery',
    checkId: 'chk-p107-recovery',
    hintSteps: [
      'Simpan status selesai per ID sehingga entri yang sudah berhasil (REQ-01) tidak dikirim ulang.',
      'Jalankan pemulihan dua kali untuk memastikan hasil tetap 2 PDF dan 2 email tanpa duplikat.',
    ],
    transferPrompt:
      'Tambahkan penanda status per baris di Sheet atau catatan log sebelum mengirim ulang.',
    guidancePrompt:
      'Simulasi gangguan email setelah PDF terbuat pada REQ-02 lalu uji dua kali pemulihan idempoten.',
    verificationHint:
      'Setelah pemulihan kedua, total tetap 2 PDF dan 2 email simulasi (nol duplikasi).',
  },
  'L8-P110': {
    mode: 'interactive',
    activityKind: 'batch-50',
    hasCustomSimulation: true,
    scenarioId: 'l8-p110-batch-50',
    question: 'Apa bedanya membaca 50 baris sekaligus dan satu per satu?',
    fixtureId: 'fix-p110-batch50',
    checkId: 'chk-p110-batch50',
    hintSteps: [
      'Bandingkan jumlah panggilan membaca 50 baris sekaligus (1 kali batch) vs satu per satu (50 panggilan).',
      'Pastikan urutan ID ROW-01 s.d. ROW-50 tetap sama persis pada kedua metode.',
    ],
    transferPrompt:
      'Jelaskan dampak pengelompokan baca/tulis pada skrip di Google Workspace milikmu.',
    guidancePrompt:
      'Bandingkan eksekusi 50 baris sekaligus versus satu per satu untuk melihat efisiensi panggilan tanpa kehilangan urutan ID.',
    verificationHint:
      'Jumlah panggilan simulasi berbeda jauh, namun keluaran 50 ID tetap berurutan utuh.',
  },
  'L8-P111': {
    mode: 'interactive',
    activityKind: 'load-30-ids',
    hasCustomSimulation: true,
    scenarioId: 'l8-p111-load-30',
    question: 'Bagaimana memeriksa 30 masukan tanpa kehilangan satu ID?',
    fixtureId: 'fix-p111-load30',
    checkId: 'chk-p111-load30',
    hintSteps: [
      'Cek ID unik bukan sekadar jumlah berkas — 30 berkas tetap bisa menyembunyikan 1 ID ganda dan 1 ID hilang!',
      'Perbaiki entri duplikat (DOC-14) menjadi ID yang hilang (DOC-27) lalu verifikasi 30/30 unik.',
    ],
    transferPrompt:
      'Periksa kecocokan ID unik dan isi dokumen di folder uji milikmu sendiri (proyek lanjutan tetap minimal 5 data).',
    guidancePrompt:
      'Temukan 1 ID ganda dan 1 ID hilang pada keluaran 30 dokumen sintetis lalu rekonsiliasi hingga 30 ID unik tercapai.',
    verificationHint:
      'Total 30 berkas hanya dianggap valid bila tepat 30 ID unik tanpa duplikat maupun ID hilang.',
  },

  // === LEVEL 9 ===
  'L9-P119': {
    mode: 'interactive',
    activityKind: 'stock-sit',
    hasCustomSimulation: true,
    scenarioId: 'l9-p119-idempotent-tx',
    question: 'Apa yang terjadi jika tombol bayar ditekan dua kali dengan ID transaksi yang sama?',
    fixtureId: 'fix-p119-idempotent',
    checkId: 'chk-p119-tx',
    hintSteps: [
      'Kirim satu ID transaksi (misalnya TX-101) lalu tekan Kirim Transaksi lagi dengan ID yang sama.',
      'Pastikan database hanya mencatat 1 pengurangan stok berkat kunci ID transaksi idempoten.',
    ],
    transferPrompt:
      'Uji ketahanan klik ganda pada halaman kasir Vibe Coding milikmu dengan memeriksa baris di Sheet.',
    guidancePrompt:
      'Uji pengiriman ulang ID transaksi sama untuk membuktikan stok tidak berkurang dua kali.',
    verificationHint:
      'Mengirim ulang ID yang sama bersifat idempoten (stok tidak dikurangi dua kali).',
  },
  'L9-P125': {
    mode: 'interactive',
    activityKind: 'stock-sit',
    hasCustomSimulation: true,
    scenarioId: 'l9-p125-sit-stock',
    question: 'Siapa yang memperoleh barang terakhir saat dua pesanan masuk?',
    fixtureId: 'fix-p125-sit-stock',
    checkId: 'chk-p125-stock',
    hintSteps: [
      'Jika stok tersisa 1, permintaan pertama yang sah harus mengurangi stok ke 0 dan permintaan kedua ditolak.',
      'Ulangi ID transaksi sama (idempoten) atau coba pembatalan ulang: stok hanya boleh kembali 1 kali.',
    ],
    transferPrompt:
      'Catat kasus uji SIT dan hasil uji ulangnya pada lembar dokumentasi aplikasimu.',
    guidancePrompt:
      'Uji dua pesanan pada 1 stok akhir, ulang ID transaksi yang sama, serta pembatalan sah satu kali.',
    verificationHint:
      'Saldo stok tidak pernah negatif atau bertambah dua kali akibat pembatalan berulang.',
  },
  'L9-P126': {
    mode: 'interactive',
    activityKind: 'stock-sit',
    hasCustomSimulation: true,
    scenarioId: 'l9-p126-submit-guard',
    question: 'Bagaimana mencegah dua klik berdekatan menggandakan transaksi stok?',
    fixtureId: 'fix-p126-guard',
    checkId: 'chk-p126-guard',
    hintSteps: [
      'Kirim satu permintaan sah terlebih dahulu lalu kirim ulang ID sama atau permintaan saat saldo 0.',
      'Pastikan hanya 1 perubahan sah tersimpan untuk satu permintaan yang valid.',
    ],
    transferPrompt:
      'Periksa tombol simpan nonaktif sementara dan penguncian ID pada aplikasi kasir/inventaris milikmu.',
    guidancePrompt:
      'Uji penjagaan pengiriman berulang menggunakan ID transaksi dan saldo stok.',
    verificationHint:
      'Satu permintaan sah hanya menghasilkan satu perubahan database.',
  },
  'L9-P127': {
    mode: 'reference',
    activityKind: 'reference-checklist',
    hasCustomSimulation: true,
    scenarioId: 'l9-p127-user-guide',
    question: 'Apakah pengguna baru bisa bekerja hanya dengan panduan saya?',
    fixtureId: 'fix-p127-guide',
    checkId: 'chk-p127-guide',
    hintSteps: [
      'Pastikan 3 halaman panduan memiliki tangkapan layar jelas, penanda panah, dan langkah aksi berurutan.',
      'Minta pengguna baru mengikuti panduan tanpa bantuan lisan dan catat bagian mana yang membingungkan.',
    ],
    transferPrompt:
      'Periksa PDF Panduan Pengguna milikmu beserta catatan titik henti dari pengguna uji.',
    guidancePrompt:
      'Contoh struktur 3 halaman User Guide bergambar dan daftar periksa uji keterpakaian bagi pengguna baru.',
    verificationHint:
      'Materi fokus pada kejelasan instruksi panduan, bukan simulator transaksi kasir.',
  },

  // === LEVEL 10 ===
  'L10-P137': {
    mode: 'interactive',
    activityKind: 'uat-efficiency',
    hasCustomSimulation: true,
    scenarioId: 'l10-p137-uat-efficiency',
    question: 'Mengapa waktu total membaik tetapi satu tugas melambat?',
    fixtureId: 'fix-p137-uat',
    checkId: 'chk-p137-uat',
    hintSteps: [
      'Jumlahkan durasi sebelum dan sesudah seluruh tugas untuk melihat perubahan bersih total.',
      'Laporkan juga tugas yang justru melambat (misalnya 10 → 15 menit = +50%) sebagai bahan perbaikan.',
    ],
    transferPrompt:
      'Minta pengguna nyata menguji langsung dan mengesahkan berita acara UAT di Workspace.',
    guidancePrompt:
      'Uji perhitungan dampak efisiensi UAT 3 tugas (45→3, 10→15, 5→5 menit = turun 61,67% total sekaligus menandai tugas ke-2 melambat 50%).',
    verificationHint:
      'Durasi awal nol/kosong ditolak. Data contoh tidak boleh dianggap sebagai persetujuan klien resmi.',
  },
};

function resolveDefaultEngineForLevel(level: number): VirtualLabEngineKind {
  switch (level) {
    case 4:
      return 'sheet';
    case 5:
      return 'claims';
    case 6:
      return 'design';
    case 7:
      return 'web';
    case 8:
      return 'workflow';
    case 9:
      return 'records';
    default:
      return 'uat';
  }
}

function buildAll96SessionConfigs(): Record<string, VirtualLabSessionConfig> {
  const out: Record<string, VirtualLabSessionConfig> = {};
  for (const s of IDS_SYLLABUS_SESSIONS) {
    if (s.level < 4 || s.level > 10) continue;
    const override = SESSION_META_BY_CODE[s.code];
    const engine = resolveDefaultEngineForLevel(s.level);
    const hasCustomSimulation = Boolean(override?.hasCustomSimulation);
    const activityKind: VirtualLabActivityKind =
      override?.activityKind ?? 'guided-session';
    const mode: VirtualLabMode = override?.mode ?? 'reference';
    const scenarioId =
      override?.scenarioId ?? `${s.code.toLowerCase()}-guided`;

    out[s.code] = {
      code: s.code,
      level: s.level,
      meetingNumber: s.meetingNumber,
      mode,
      engine,
      activityKind,
      hasCustomSimulation,
      scenarioId,
      title: s.title,
      question:
        override?.question ??
        `Apa target dan pemeriksaan inti untuk ${s.code} (${s.title})?`,
      fixtureId: override?.fixtureId ?? `fix-${s.code.toLowerCase()}`,
      checkId: override?.checkId ?? `chk-${s.code.toLowerCase()}`,
      hintSteps: override?.hintSteps ?? [
        `Langkah utama sesi: ${s.practiceGuide}.`,
        `Target karya wajib: ${s.outputTarget}.`,
      ],
      transferPrompt:
        override?.transferPrompt ??
        `Terapkan langsung di aplikasi Workspace milikmu untuk menghasilkan: ${s.outputTarget}.`,
      guidancePrompt:
        override?.guidancePrompt ??
        `Panduan ringkas ${s.code}: ${s.practiceGuide}`,
      verificationHint:
        override?.verificationHint ??
        `Bukti resmi karya: ${s.outputTarget}.`,
    };
  }
  return out;
}

/**
 * Complete verified registry of all 96 sessions L4-L10 (P49-P144).
 * Maps every session cleanly to either its exact matching simulation/reference activity
 * or concise `guided-session` guidance derived from `practiceGuide` and `outputTarget`
 * without ever falling back to irrelevant generic simulators.
 */
export const VIRTUAL_LAB_REGISTRY: Record<string, VirtualLabSessionConfig> =
  buildAll96SessionConfigs();

export function getVirtualLabSpec(params: {
  code?: string;
  level: number;
  meetingNumber?: number;
}): VirtualLabSessionConfig | null {
  if (!params.code) return null;
  const spec = VIRTUAL_LAB_REGISTRY[params.code];
  if (!spec) return null;
  if (spec.level !== params.level) return null;
  if (
    params.meetingNumber !== undefined &&
    spec.meetingNumber !== params.meetingNumber
  ) {
    return null;
  }
  return spec;
}
