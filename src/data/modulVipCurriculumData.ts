export type ModulVipSectionKey = 'kurikulum' | 'operasional';

export interface ModulVipCurriculumItem {
  no: string;
  kompetensi: string;
  materi: string;
  detail: string;
  section: ModulVipSectionKey;
  latihanNum: number | null;
}

export interface ModulVipDaftarTugasItem {
  num: number;
  no: string;
  kurikulumKey: string;
  fase: string;
  keterampilan: string;
  alatUtama: string;
  hasilLatihan: string;
}

export interface ModulVipLatihanStep {
  label: string;
  text: string;
}

export interface ModulVipLatihanGuide {
  num: number;
  title: string;
  goal: string;
  steps: ModulVipLatihanStep[];
  cekHasil: string;
  petunjuk: string;
}

export interface ModulVipRubrikItem {
  key: string;
  num: string;
  wajib: boolean;
  kriteria: string;
}

export interface ModulVipSimulasiItem {
  key: string;
  no: string;
  tugas: string;
  bukti: string;
  materiTerkait: string;
  refTarget: string;
}

export interface ModulVipTeachingStageStep {
  key: string;
  badge?: string;
  mentorNote?: string;
}

export interface ModulVipTeachingStage {
  id: string;
  stageNumber: number;
  title: string;
  focusLabel: string;
  summary: string;
  mentorGuidance: string;
  items: ModulVipTeachingStageStep[];
}

export const MODUL_VIP_HEADERS = [
  'No.',
  'Kompetensi',
  'Materi',
  'Detail yang diajarkan',
] as const;

export const MODUL_VIP_DAFTAR_TUGAS_HEADERS = [
  'No.',
  'Keterampilan',
  'Alat utama',
  'Hasil latihan',
] as const;

export const MODUL_VIP_SIMULASI_HEADERS = [
  'No.',
  'Tugas',
  'Bukti yang diperiksa mentor',
  'Materi terkait',
] as const;

export const MODUL_VIP_SHEET_META = {
  title: 'IDS LAB / Kurikulum Admin',
  penilaianNote:
    'Penilaian Excel / Latihan 37 • Minimal 90 dari 100. Butir 1, 3 dan 6 wajib terpenuhi. Kompetensi di luar Excel dinilai trainer secara terpisah.',
  pengayaanNote:
    'Pengayaan Excel di luar 37 tugas / HLOOKUP, XLOOKUP, PivotChart, Slicer, dashboard, absensi dan penggajian belum diuji secara khusus.',
  operasionalBanner:
    'PRAKTIK OPERASIONAL / 25 materi pendamping • Gunakan dokumen fiktif dan akun latihan.',
  simulasiTitle: 'SIMULASI ADMIN / Dari pesanan sampai arsip',
  simulasiScenario: "Mentor mengirim pesanan fiktif PO017 via WhatsApp kelas. Pada 15 Mei 2026, Toko Melati memesan 6 buku @ Rp8.000 dan 4 map @ Rp3.000, tanpa diskon. Buat INV017, minta paraf latihan, lalu kirim PDF ke email mentor.",
  simulasiNote: "Gunakan akun dan penerima latihan. Simpan data sumber. Mentor memilih status setelah melihat bukti. Jika alat belum tersedia, pilih Tertunda dan catat alasannya.",
  rubrikTitle: 'PENILAIAN MENTOR / 1 = mandiri dan benar • 0 = belum • wajib lulus butir 1, 3 dan 6',
  rubrikTargetNote: 'Target: Minimal 90 dari 100 (9 dari 10 butir) termasuk semua syarat Wajib (Butir 1, 3, dan 6).',
} as const;

export const MODUL_VIP_CURRICULUM_ITEMS: ModulVipCurriculumItem[] = [
  {
    "no": "01",
    "kompetensi": "Lingkungan kerja & akun digital",
    "materi": "Penyimpanan lokal & cloud (Google Drive), login Chrome & WhatsApp Web",
    "detail": "Memahami perbedaan penyimpanan lokal PC dan cloud (Google Drive), login akun Google pada browser Chrome dengan profil kerja yang tertib, menautkan WhatsApp Web secara aman di PC lab, serta membiasakan logout setelah sesi selesai.",
    "section": "kurikulum",
    "latihanNum": null
  },
  {
    "no": "02",
    "kompetensi": "Email & pengelolaan lampiran",
    "materi": "Buka email, unduh lampiran (attachment), dan Save As",
    "detail": "Membuka kotak masuk email latihan, memeriksa pengirim dan subjek pesanan, mengunduh berkas lampiran (attachment) secara aman, lalu menggunakan Save As untuk menyimpan dan menamai ulang dokumen ke folder kerja yang sesuai.",
    "section": "kurikulum",
    "latihanNum": null
  },
  {
    "no": "03",
    "kompetensi": "Komputer dasar",
    "materi": "Windows, mouse dan keyboard",
    "detail": "Buka Excel, atur dua jendela berdampingan, lalu gunakan Alt+Tab dan tangkapan layar. Hubungkan dengan seleksi dan pemindahan data pada latihan 01–05.",
    "section": "kurikulum",
    "latihanNum": null
  },
  {
    "no": "04",
    "kompetensi": "Manajemen file",
    "materi": "Arsip dan versi dokumen",
    "detail": "Buat folder Sumber, Kerja dan Laporan. Simpan salinan workbook sebelum mulai. Setelah ujian, arsipkan Nama_Admin.xlsx dan Nama_Admin.pdf tanpa menimpa sumber.",
    "section": "kurikulum",
    "latihanNum": null
  },
  {
    "no": "05",
    "kompetensi": "Mengetik dan input data",
    "materi": "Akurasi teks dan angka",
    "detail": "Latih pengetikan dengan numeric keypad. Bandingkan angka dengan sumber pada latihan 06–07. Pada latihan 28, tunjukkan mengapa nomor telepon harus disimpan sebagai teks.",
    "section": "kurikulum",
    "latihanNum": null
  },
  {
    "no": "06",
    "kompetensi": "Microsoft Word",
    "materi": "Surat pengantar laporan",
    "detail": "Gunakan kop, margin, tabel, nomor surat dan tanda tangan. Setelah latihan 37, buat surat satu halaman berisi periode, total transaksi dan ringkasan hasil per cabang.",
    "section": "kurikulum",
    "latihanNum": null
  },
  {
    "no": "07.01",
    "kompetensi": "Excel • Operasi dasar",
    "materi": "01   Blok dengan mouse",
    "detail": "Klik dan seret  —  Pilih enam sel sekaligus dan isi semuanya dengan satu perintah. Enam sel F12:H13 terisi OK. Sel di luar area kuning tetap kosong.",
    "section": "kurikulum",
    "latihanNum": 1
  },
  {
    "no": "07.02",
    "kompetensi": "Excel • Operasi dasar",
    "materi": "02   Blok dengan keyboard",
    "detail": "Shift dan panah  —  Blok sembilan sel tanpa menyeret mouse. Sembilan sel F12:H14 berisi SIAP. Sel lain di dalam bingkai tetap kosong.",
    "section": "kurikulum",
    "latihanNum": 2
  },
  {
    "no": "07.03",
    "kompetensi": "Excel • Operasi dasar",
    "materi": "03   Salin dan tempel",
    "detail": "Copy dan Paste  —  Buat salinan data tanpa menghilangkan aslinya. Tiga baris asal tetap terisi. H12:I14 sama persis dengan F12:G14.",
    "section": "kurikulum",
    "latihanNum": 3
  },
  {
    "no": "07.04",
    "kompetensi": "Excel • Operasi dasar",
    "materi": "04   Potong dan pindahkan",
    "detail": "Cut dan Paste  —  Pindahkan berkas yang sudah diproses ke daftar arsip. F12:G14 kosong. Ketiga pasangan berkas dan kode berada di H12:I14 dalam urutan semula.",
    "section": "kurikulum",
    "latihanNum": 4
  },
  {
    "no": "07.05",
    "kompetensi": "Excel • Operasi dasar",
    "materi": "05   Gabungkan sel judul",
    "detail": "Merge & Center  —  Satukan empat sel kosong menjadi satu judul yang rata tengah. Judul DAFTAR BARANG berada di tengah satu sel lebar. Baris data di bawahnya tetap terpisah.",
    "section": "kurikulum",
    "latihanNum": 5
  },
  {
    "no": "07.06",
    "kompetensi": "Excel • Input data",
    "materi": "06   Kenali sel dan alamat",
    "detail": "Navigasi  —  Temukan alamat sel dan masukkan data pertama. Klik H14. Bilah rumus harus menunjukkan 3000. Huruf menunjuk kolom, angka menunjuk baris.",
    "section": "kurikulum",
    "latihanNum": 6
  },
  {
    "no": "07.07",
    "kompetensi": "Excel • Input data",
    "materi": "07   Perbaiki dan batalkan",
    "detail": "Edit data  —  Perbaiki tiga kesalahan tanpa menghapus tabel. Nama, jumlah dan harga sama dengan contoh. Sel F15 kembali berisi Map.",
    "section": "kurikulum",
    "latihanNum": 7
  },
  {
    "no": "07.08",
    "kompetensi": "Excel • Format tabel",
    "materi": "08   Huruf dan warna",
    "detail": "Format sel  —  Buat judul kolom yang mudah dibaca. Hanya judul berwarna biru tua. Nama produk tebal dan nilai angka tidak berubah.",
    "section": "kurikulum",
    "latihanNum": 8
  },
  {
    "no": "07.09",
    "kompetensi": "Excel • Format tabel",
    "materi": "09   Perataan dan bungkus teks",
    "detail": "Alignment  —  Tampilkan teks panjang tanpa memotong isinya. Teks catatan terbaca seluruhnya. Angka jumlah berada di tengah sel.",
    "section": "kurikulum",
    "latihanNum": 9
  },
  {
    "no": "07.10",
    "kompetensi": "Excel • Format tabel",
    "materi": "10   Garis tabel dasar",
    "detail": "All Borders  —  Bedakan garis bantu layar dan garis tabel yang ikut tercetak. Ada 4 kolom dan 5 baris dengan garis luar dan dalam. Garis contoh tetap terlihat meski gridlines dimatikan.",
    "section": "kurikulum",
    "latihanNum": 10
  },
  {
    "no": "07.11",
    "kompetensi": "Excel • Format tabel",
    "materi": "11   Bingkai dan garis total",
    "detail": "Borders lanjutan  —  Beri batas luar tebal dan garis ganda di bawah total. Garis tebal mengelilingi tabel dan garis ganda menandai baris total. Periksa juga melalui pratinjau cetak.",
    "section": "kurikulum",
    "latihanNum": 11
  },
  {
    "no": "07.12",
    "kompetensi": "Excel • Format tabel",
    "materi": "12   Rupiah dan pemisah ribuan",
    "detail": "Number format  —  Tampilkan harga dalam rupiah tanpa mengubah nilai asli. Harga pertama bernilai 12000 dan tampilan menunjukkan Rp dengan pemisah ribuan. Pemisah mengikuti pengaturan komputer.",
    "section": "kurikulum",
    "latihanNum": 12
  },
  {
    "no": "07.13",
    "kompetensi": "Excel • Format tabel",
    "materi": "13   Tanggal dan persen",
    "detail": "Tipe data  —  Format angka tanggal dan potongan harga diskon. Tanggal pertama 3 Januari 2026. Diskon pertama 10%. Nilai harga tetap dapat dihitung.",
    "section": "kurikulum",
    "latihanNum": 13
  },
  {
    "no": "07.14",
    "kompetensi": "Excel • Penyalinan",
    "materi": "14   Tempel nilai saja",
    "detail": "Paste Special  —  Simpan hasil rumus sebagai angka tetap. H12 berubah saat jumlah diedit, tetapi I12 tetap 48000. Klik I12 untuk memastikan tidak ada tanda sama dengan.",
    "section": "kurikulum",
    "latihanNum": 14
  },
  {
    "no": "07.15",
    "kompetensi": "Excel • Penyalinan",
    "materi": "15   Salin format saja",
    "detail": "Format Painter  —  Tiru tampilan judul tanpa menyalin teks. F11 tetap berisi Barang, G11 Kuantitas, H11 Tarif dan I11 Rak. Hanya format yang berubah.",
    "section": "kurikulum",
    "latihanNum": 15
  },
  {
    "no": "07.16",
    "kompetensi": "Excel • Penyalinan",
    "materi": "16   Nomor urut otomatis",
    "detail": "AutoFill  —  Lanjutkan pola nomor tanpa mengetik satu per satu. F16 bernilai 5 dan H16 bernilai 50. Bandingkan pola naik 1 dan naik 10.",
    "section": "kurikulum",
    "latihanNum": 16
  },
  {
    "no": "07.17",
    "kompetensi": "Excel • Rumus",
    "materi": "17   Perkalian dan referensi",
    "detail": "Rumus pertama  —  Hitung nilai belanja dari jumlah dan harga satuan. Nilai baris pertama 48000. Ubah jumlah G12 menjadi 5, pastikan hasil menjadi 60000, lalu pulihkan menjadi 4.",
    "section": "kurikulum",
    "latihanNum": 17
  },
  {
    "no": "07.18",
    "kompetensi": "Excel • Rumus",
    "materi": "18   Jumlah dan rata-rata",
    "detail": "SUM dan AVERAGE  —  Ringkas empat nilai penjualan dengan dua fungsi. Total dan rata-rata cocok dengan contoh. Nilai rata-rata dikali empat sama dengan total.",
    "section": "kurikulum",
    "latihanNum": 18
  },
  {
    "no": "07.19",
    "kompetensi": "Excel • Rumus",
    "materi": "19   Maksimum dan minimum",
    "detail": "MAX, MIN, COUNT  —  Temukan nilai ekstrem dan hitung jumlah data angka. Ada empat nilai angka. COUNT tidak menjumlahkan nilai penjualan.",
    "section": "kurikulum",
    "latihanNum": 19
  },
  {
    "no": "07.20",
    "kompetensi": "Excel • Rumus",
    "materi": "20   Diskon bersama",
    "detail": "Referensi absolut  —  Satu tarif diskon berlaku untuk semua produk. Jumlah dan harga mengikuti baris. Diskon tetap merujuk ke I17. Harga akhir pertama 43200.",
    "section": "kurikulum",
    "latihanNum": 20
  },
  {
    "no": "07.21",
    "kompetensi": "Excel • Rumus",
    "materi": "21   Keputusan stok",
    "detail": "IF  —  Tentukan barang yang perlu dipesan kembali. Baris yang tepat di batas termasuk Pesan. Hasil mengikuti rumus saat stok berubah.",
    "section": "kurikulum",
    "latihanNum": 21
  },
  {
    "no": "07.22",
    "kompetensi": "Excel • Rumus",
    "materi": "22   Rekap per cabang",
    "detail": "SUMIF dan COUNTIF  —  Hitung omzet dan jumlah nota untuk cabang pilihan. Cabang Timur memiliki dua nota. Total hanya menghitung baris cabang itu.",
    "section": "kurikulum",
    "latihanNum": 22
  },
  {
    "no": "07.23",
    "kompetensi": "Excel • Analisis",
    "materi": "23   Urutkan satu tabel",
    "detail": "Sort  —  Urutkan nilai tertinggi hingga terendah tanpa merusak pasangan data. Urutan total turun. Nomor nota tetap bersama produk dan harga yang tepat.",
    "section": "kurikulum",
    "latihanNum": 23
  },
  {
    "no": "07.24",
    "kompetensi": "Excel • Analisis",
    "materi": "24   Saring dan pulihkan",
    "detail": "Filter  —  Tampilkan transaksi Timur, lalu pulihkan semua baris. Saat disaring, hanya NT-01 dan NT-03 terlihat. Setelah dipulihkan, seluruh empat nota terlihat.",
    "section": "kurikulum",
    "latihanNum": 24
  },
  {
    "no": "07.25",
    "kompetensi": "Excel • Analisis",
    "materi": "25   Tandai stok minimum",
    "detail": "Conditional Formatting  —  Sorot angka stok paling banyak 5 unit. Nilai 5 dan 2 berwarna. Nilai 8 dan 12 tidak berwarna. Warna harus mengikuti angka.",
    "section": "kurikulum",
    "latihanNum": 25
  },
  {
    "no": "07.26",
    "kompetensi": "Excel • Analisis",
    "materi": "26   Grafik penjualan",
    "detail": "Column Chart  —  Bandingkan penjualan empat produk menggunakan grafik kolom. Batang tertinggi adalah Buku. Ubah nilai Buku dan lihat grafik bergerak, lalu pulihkan.",
    "section": "kurikulum",
    "latihanNum": 26
  },
  {
    "no": "07.27",
    "kompetensi": "Excel • Nota",
    "materi": "27   Proyek nota siap cetak",
    "detail": "Tes keterampilan  —  Buat nota lengkap untuk pelanggan Toko Karya secara mandiri. Yang tercetak hanya nota kanan. Nilai akhir sama dengan contoh dan berubah saat jumlah diubah. Pulihkan data setelah uji.",
    "section": "kurikulum",
    "latihanNum": 27
  },
  {
    "no": "07.28",
    "kompetensi": "Excel • Kualitas data",
    "materi": "28   Rapikan daftar kontak",
    "detail": "TRIM • PROPER  —  Bersihkan nama tanpa menghilangkan angka nol pada nomor telepon. Keempat nama rapi dan nomor sama persis dengan sumber.",
    "section": "kurikulum",
    "latihanNum": 28
  },
  {
    "no": "07.29",
    "kompetensi": "Excel • Kualitas data",
    "materi": "29   Cegah input ganda",
    "detail": "COUNTIF • Validasi  —  Tandai nomor surat berulang dan batasi pilihan status. Dua baris S01 ditandai. Pilih Sudah jika daftar pilihan berfungsi.",
    "section": "kurikulum",
    "latihanNum": 29
  },
  {
    "no": "07.30",
    "kompetensi": "Excel • Kualitas data",
    "materi": "30   Cari harga dari master",
    "detail": "VLOOKUP • IFERROR  —  Cocokkan kode pesanan dan laporkan kode yang belum terdaftar. P99 perlu ditanyakan kepada bagian pembelian.",
    "section": "kurikulum",
    "latihanNum": 30
  },
  {
    "no": "07.31",
    "kompetensi": "Excel • Operasional",
    "materi": "31   Buku kas harian",
    "detail": "Saldo berjalan  —  Hitung saldo setelah setiap transaksi dan periksa uang fisik. Saldo akhir Rp160.000. Selisih Rp3.000 wajib ditelusuri.",
    "section": "kurikulum",
    "latihanNum": 31
  },
  {
    "no": "07.32",
    "kompetensi": "Excel • Operasional",
    "materi": "32   Pantau jatuh tempo",
    "detail": "DATE • IF  —  Susun daftar tindak lanjut tagihan per 15 Mei 2026. Hanya INV01 perlu ditagih. INV03 belum melewati batas.",
    "section": "kurikulum",
    "latihanNum": 32
  },
  {
    "no": "07.33",
    "kompetensi": "Excel • Operasional",
    "materi": "33   Rekap pengeluaran",
    "detail": "SUMIFS • COUNTIFS  —  Pisahkan biaya tiap divisi berdasarkan status persetujuan. Dua biaya HR disetujui. Total seluruh biaya disetujui Rp95.000.",
    "section": "kurikulum",
    "latihanNum": 33
  },
  {
    "no": "07.34",
    "kompetensi": "Excel • Operasional",
    "materi": "34   Kontrol stok gudang",
    "detail": "Stok • Selisih  —  Bandingkan catatan persediaan dengan hitung fisik. B02 kurang dua unit. Jangan langsung menimpa stok buku.",
    "section": "kurikulum",
    "latihanNum": 34
  },
  {
    "no": "07.35",
    "kompetensi": "Excel • Pelaporan",
    "materi": "35   Tabel transaksi dinamis",
    "detail": "Excel Table  —  Tambahkan transaksi dan pastikan rumus ikut diperluas. Total pulih ke Rp39.000. Pilih Sudah jika tabel meluas dan filter berfungsi.",
    "section": "kurikulum",
    "latihanNum": 35
  },
  {
    "no": "07.36",
    "kompetensi": "Excel • Pelaporan",
    "materi": "36   Laporan bulanan",
    "detail": "PivotTable  —  Buat rekap cabang dari transaksi dan uji pembaruan laporan. Bandung Rp32.000 dan Solo Rp28.000. Pilih Sudah setelah mentor melihat uji Refresh.",
    "section": "kurikulum",
    "latihanNum": 36
  },
  {
    "no": "07.37",
    "kompetensi": "Excel • Ujian mandiri",
    "materi": "37   Uji praktik admin",
    "detail": "Kasus mandiri • 60 menit  —  Serahkan laporan pesanan dan PDF satu halaman. Target minimal 90 dari 100 dengan semua syarat wajib terpenuhi. Mentor mengisi I61:I70 dengan 1 jika terbukti atau 0 jika belum. Target 9 dari 10 termasuk tiga syarat wajib.",
    "section": "kurikulum",
    "latihanNum": 37
  },
  {
    "no": "08",
    "kompetensi": "Email profesional",
    "materi": "Kirim laporan kepada atasan",
    "detail": "Buat draf email dengan subjek, periode, simpulan dan dua lampiran dari latihan 37. Periksa penerima, CC dan versi dokumen. Gunakan akun simulasi yang ditentukan trainer.",
    "section": "kurikulum",
    "latihanNum": null
  },
  {
    "no": "09",
    "kompetensi": "Google Workspace",
    "materi": "Drive, Sheets dan kolaborasi",
    "detail": "Unggah salinan laporan ujian ke folder latihan. Atur mentor sebagai Viewer. Coba komentar dan pemulihan versi pada salinan Sheets. Periksa kembali rumus setelah konversi.",
    "section": "kurikulum",
    "latihanNum": null
  },
  {
    "no": "10",
    "kompetensi": "Printer, scanner dan PDF",
    "materi": "Cetak dan digitalisasi",
    "detail": "Gunakan nota latihan 27 untuk mengatur ukuran kertas dan area cetak. Pindai contoh nota, simpan sebagai PDF dan periksa keterbacaan. Pastikan PDF latihan 37 hanya satu halaman.",
    "section": "kurikulum",
    "latihanNum": null
  },
  {
    "no": "11",
    "kompetensi": "Keamanan dan penanganan kendala",
    "materi": "Akses, backup dan pemulihan",
    "detail": "Simulasikan file terkunci, salah versi dan tautan publik. Pulihkan salinan, batasi akses dan dokumentasikan kendala. Gunakan data fiktif pada latihan 28 dan 37.",
    "section": "kurikulum",
    "latihanNum": null
  },
  {
    "no": "12",
    "kompetensi": "AI untuk administrasi",
    "materi": "Bantuan rumus dan verifikasi",
    "detail": "Setelah ujian, gunakan data fiktif untuk meminta penjelasan rumus latihan 30 atau 33. Uji saran pada kode yang hilang dan bandingkan rekap dengan data sumber. Jangan unggah data pribadi.",
    "section": "kurikulum",
    "latihanNum": null
  },
  {
    "no": "P01",
    "kompetensi": "Dokumentasi digital",
    "materi": "Tangkapan layar",
    "detail": "Coba Print Screen, Alt+Print Screen dan Windows+Shift+S. Pilih satu jendela atau area pesan yang diperlukan. Hindari QR, nomor telepon dan percakapan lain.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P02",
    "kompetensi": "Dokumentasi digital",
    "materi": "Sunting bukti",
    "detail": "Buka hasil di Snipping Tool atau Paint. Potong bagian yang tidak relevan, tandai nomor invoice dengan panah dan sorotan, lalu simpan sebagai PNG dan JPG. Bandingkan keterbacaan.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P03",
    "kompetensi": "Dokumentasi digital",
    "materi": "Tempel dan kirim",
    "detail": "Tempel gambar dengan Ctrl+V ke Word, draf email dan WhatsApp Web kelas. Periksa ukuran serta informasi yang terlihat sebelum membagikannya.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P04",
    "kompetensi": "WhatsApp Web",
    "materi": "Masuk dan keluar",
    "detail": "Buka web.whatsapp.com pada PC latihan. Tautkan akun latihan lewat Perangkat tertaut dan kode QR. Unduh satu dokumen, unggah salinan, lalu keluar setelah sesi. Jangan bagikan QR.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P05",
    "kompetensi": "WhatsApp Web",
    "materi": "Lampiran dan unduhan",
    "detail": "Unduh pesanan ke folder Sumber. Pilih Lampirkan → Dokumen untuk PDF, XLSX dan DOCX. Pilih beberapa file dengan Ctrl. Bandingkan pengiriman gambar sebagai foto dan dokumen.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P06",
    "kompetensi": "WhatsApp Web",
    "materi": "Komunikasi kerja",
    "detail": "Tulis salam, nomor pesanan, konfirmasi penerimaan dan perkiraan waktu selesai. Setelah email terkirim, beri tahu penerima dan minta konfirmasi. Latih satu pesan tindak lanjut.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P07",
    "kompetensi": "WhatsApp Web",
    "materi": "Cari arsip percakapan",
    "detail": "Cari nomor pesanan di percakapan kelas. Buka daftar dokumen, unduh revisi terbaru dan cek nama serta tanggal sebelum mengarsipkan.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P08",
    "kompetensi": "Google Drive",
    "materi": "Unggah file dan folder",
    "detail": "Di akun masing-masing, buat folder latihan terbatas. Gunakan Baru → Upload file, Upload folder dan seret file dari Explorer. Buka hasil unggahan dan cocokkan jumlah file.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P09",
    "kompetensi": "Google Drive",
    "materi": "Izin akses",
    "detail": "Pilih Bagikan → Dibatasi. Tambahkan mentor sebagai Viewer, lalu salin tautan. Bandingkan Commenter dan Editor pada dokumen latihan. Uji akses bersama mentor, lalu cabut akses uji.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P10",
    "kompetensi": "Google Drive",
    "materi": "Kelola arsip",
    "detail": "Ganti nama, buat salinan, pindahkan ke folder arsip dan unduh kembali. Bandingkan salinan dengan sumber dan pastikan izin folder tujuan sesuai.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P11",
    "kompetensi": "PDF",
    "materi": "Buat PDF",
    "detail": "Dari Word atau Excel coba Save As → PDF dan Export → PDF. Ulangi dengan Ctrl+P → Microsoft Print to PDF di Windows. Buka ketiga hasil dan periksa batas halaman.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P12",
    "kompetensi": "PDF",
    "materi": "Sunting PDF",
    "detail": "Gunakan aplikasi PDF yang disetujui sekolah. Gabungkan dua halaman, pisahkan halaman kedua, putar halaman miring dan kompres salinan. Periksa urutan halaman.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P13",
    "kompetensi": "PDF",
    "materi": "Batas ukuran",
    "detail": "Buat salinan di bawah 1 MB, 500 KB dan 200 KB. Periksa Properties, lalu perbesar angka dan tanda tangan. Jika kabur, gunakan versi terbaca dan laporkan kendalanya.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P14",
    "kompetensi": "Printer",
    "materi": "Cetak fisik",
    "detail": "Pilih printer fisik, cocokkan A4 atau F4 dengan kertas dan dukungan printer. Atur orientasi, margin, jumlah salinan dan area cetak. Periksa pratinjau sebelum mencetak nota.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P15",
    "kompetensi": "Printer",
    "materi": "Pilihan cetak",
    "detail": "Latih cetak halaman tertentu, hitam putih, warna dan dua sisi bila tersedia. Gunakan pratinjau untuk membandingkan pilihan dan cetak satu lembar uji.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P16",
    "kompetensi": "Scanner",
    "materi": "Pindai dengan perangkat",
    "detail": "Letakkan nota sesuai tanda pada pemindai. Pilih 300 dpi sebagai titik awal, atur warna dan orientasi, pindai ke PDF. Cek semua sudut, nominal dan paraf latihan.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P17",
    "kompetensi": "Scanner",
    "materi": "Pindai dengan HP",
    "detail": "Pindai dua halaman dengan aplikasi pemindai HP. Koreksi potongan otomatis, perspektif dan urutan. Simpan satu PDF lalu pindahkan ke PC dan buka kembali.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P18",
    "kompetensi": "Scanner",
    "materi": "OCR dan verifikasi",
    "detail": "Gunakan pengenalan teks pada scan contoh. Bandingkan nomor invoice, tanggal dan nominal dengan sumber. Perbaiki kesalahan seperti angka 0 yang terbaca O.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P19",
    "kompetensi": "Email profesional",
    "materi": "Susun dan kirim",
    "detail": "Gunakan akun latihan. Isi To, subjek, salam, isi dan signature. Bedakan CC dan BCC. Lampirkan PDF yang sudah dibuka ulang. Kirim hanya ke alamat simulasi mentor.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P20",
    "kompetensi": "Email profesional",
    "materi": "Kelola percakapan",
    "detail": "Simpan draf, pilih Reply atau Reply All sesuai penerima, lalu coba Forward pada percakapan simulasi. Arsipkan dan cari kembali dengan nomor invoice.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P21",
    "kompetensi": "Email profesional",
    "materi": "Kelola lampiran",
    "detail": "Unduh file, ganti nama dan buat arsip ZIP. Lampirkan file kecil. Untuk file besar, gunakan tautan Drive terbatas dan uji apakah penerima bisa membuka file.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P22",
    "kompetensi": "Transfer data",
    "materi": "HP ke komputer",
    "detail": "Coba kabel USB mode transfer file, Bluetooth bila tersedia, Drive dan WhatsApp Web. Bandingkan ukuran dan kualitas file hasil transfer. Lepas sambungan setelah selesai.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P23",
    "kompetensi": "Transfer data",
    "materi": "Flashdisk",
    "detail": "Gunakan flashdisk latihan yang dikenal. Pindai dengan antivirus, salin folder, buka hasilnya dan pilih Eject sebelum mencabut perangkat.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P24",
    "kompetensi": "Manajemen dokumen",
    "materi": "Konversi file",
    "detail": "Ubah DOCX, XLSX dan JPG menjadi PDF. Buka PDF contoh di Word untuk membuat DOCX. Bandingkan tata letak tabel dan angka. Gunakan OCR jika file hanya berupa gambar.",
    "section": "operasional",
    "latihanNum": null
  },
  {
    "no": "P25",
    "kompetensi": "Manajemen dokumen",
    "materi": "Nama file dan revisi",
    "detail": "Gunakan pola tanggal_nomor_jenis_versi, misalnya 20260515_INV017_Nota_v01.pdf. Simpan revisi sebagai v02. Pisahkan Sumber, Kerja, Final dan Bukti.",
    "section": "operasional",
    "latihanNum": null
  }
];

export const MODUL_VIP_DAFTAR_TUGAS_ITEMS: ModulVipDaftarTugasItem[] = [
  {
    "num": 1,
    "no": "01",
    "kurikulumKey": "07.01",
    "fase": "01 Blok, salin, pindah dan gabung",
    "keterampilan": "Blok dengan mouse",
    "alatUtama": "Klik dan seret",
    "hasilLatihan": "Pilih enam sel sekaligus dan isi semuanya dengan satu perintah."
  },
  {
    "num": 2,
    "no": "02",
    "kurikulumKey": "07.02",
    "fase": "01 Blok, salin, pindah dan gabung",
    "keterampilan": "Blok dengan keyboard",
    "alatUtama": "Shift dan panah",
    "hasilLatihan": "Blok sembilan sel tanpa menyeret mouse."
  },
  {
    "num": 3,
    "no": "03",
    "kurikulumKey": "07.03",
    "fase": "01 Blok, salin, pindah dan gabung",
    "keterampilan": "Salin dan tempel",
    "alatUtama": "Copy dan Paste",
    "hasilLatihan": "Buat salinan data tanpa menghilangkan aslinya."
  },
  {
    "num": 4,
    "no": "04",
    "kurikulumKey": "07.04",
    "fase": "01 Blok, salin, pindah dan gabung",
    "keterampilan": "Potong dan pindahkan",
    "alatUtama": "Cut dan Paste",
    "hasilLatihan": "Pindahkan berkas yang sudah diproses ke daftar arsip."
  },
  {
    "num": 5,
    "no": "05",
    "kurikulumKey": "07.05",
    "fase": "01 Blok, salin, pindah dan gabung",
    "keterampilan": "Gabungkan sel judul",
    "alatUtama": "Merge & Center",
    "hasilLatihan": "Satukan empat sel kosong menjadi satu judul yang rata tengah."
  },
  {
    "num": 6,
    "no": "06",
    "kurikulumKey": "07.06",
    "fase": "02 Dasar dan tampilan",
    "keterampilan": "Kenali sel dan alamat",
    "alatUtama": "Navigasi",
    "hasilLatihan": "Temukan alamat sel dan masukkan data pertama."
  },
  {
    "num": 7,
    "no": "07",
    "kurikulumKey": "07.07",
    "fase": "02 Dasar dan tampilan",
    "keterampilan": "Perbaiki dan batalkan",
    "alatUtama": "Edit data",
    "hasilLatihan": "Perbaiki tiga kesalahan tanpa menghapus tabel."
  },
  {
    "num": 8,
    "no": "08",
    "kurikulumKey": "07.08",
    "fase": "02 Dasar dan tampilan",
    "keterampilan": "Huruf dan warna",
    "alatUtama": "Format sel",
    "hasilLatihan": "Buat judul kolom yang mudah dibaca."
  },
  {
    "num": 9,
    "no": "09",
    "kurikulumKey": "07.09",
    "fase": "02 Dasar dan tampilan",
    "keterampilan": "Perataan dan bungkus teks",
    "alatUtama": "Alignment",
    "hasilLatihan": "Tampilkan teks panjang tanpa memotong isinya."
  },
  {
    "num": 10,
    "no": "10",
    "kurikulumKey": "07.10",
    "fase": "02 Dasar dan tampilan",
    "keterampilan": "Garis tabel dasar",
    "alatUtama": "All Borders",
    "hasilLatihan": "Bedakan garis bantu layar dan garis tabel yang ikut tercetak."
  },
  {
    "num": 11,
    "no": "11",
    "kurikulumKey": "07.11",
    "fase": "02 Dasar dan tampilan",
    "keterampilan": "Bingkai dan garis total",
    "alatUtama": "Borders lanjutan",
    "hasilLatihan": "Beri batas luar tebal dan garis ganda di bawah total."
  },
  {
    "num": 12,
    "no": "12",
    "kurikulumKey": "07.12",
    "fase": "02 Dasar dan tampilan",
    "keterampilan": "Rupiah dan pemisah ribuan",
    "alatUtama": "Number format",
    "hasilLatihan": "Tampilkan harga dalam rupiah tanpa mengubah nilai asli."
  },
  {
    "num": 13,
    "no": "13",
    "kurikulumKey": "07.13",
    "fase": "02 Dasar dan tampilan",
    "keterampilan": "Tanggal dan persen",
    "alatUtama": "Tipe data",
    "hasilLatihan": "Format angka tanggal dan potongan harga diskon."
  },
  {
    "num": 14,
    "no": "14",
    "kurikulumKey": "07.14",
    "fase": "03 Salin dan pola",
    "keterampilan": "Tempel nilai saja",
    "alatUtama": "Paste Special",
    "hasilLatihan": "Simpan hasil rumus sebagai angka tetap."
  },
  {
    "num": 15,
    "no": "15",
    "kurikulumKey": "07.15",
    "fase": "03 Salin dan pola",
    "keterampilan": "Salin format saja",
    "alatUtama": "Format Painter",
    "hasilLatihan": "Tiru tampilan judul tanpa menyalin teks."
  },
  {
    "num": 16,
    "no": "16",
    "kurikulumKey": "07.16",
    "fase": "03 Salin dan pola",
    "keterampilan": "Nomor urut otomatis",
    "alatUtama": "AutoFill",
    "hasilLatihan": "Lanjutkan pola nomor tanpa mengetik satu per satu."
  },
  {
    "num": 17,
    "no": "17",
    "kurikulumKey": "07.17",
    "fase": "04 Rumus kerja",
    "keterampilan": "Perkalian dan referensi",
    "alatUtama": "Rumus pertama",
    "hasilLatihan": "Hitung nilai belanja dari jumlah dan harga satuan."
  },
  {
    "num": 18,
    "no": "18",
    "kurikulumKey": "07.18",
    "fase": "04 Rumus kerja",
    "keterampilan": "Jumlah dan rata-rata",
    "alatUtama": "SUM dan AVERAGE",
    "hasilLatihan": "Ringkas empat nilai penjualan dengan dua fungsi."
  },
  {
    "num": 19,
    "no": "19",
    "kurikulumKey": "07.19",
    "fase": "04 Rumus kerja",
    "keterampilan": "Maksimum dan minimum",
    "alatUtama": "MAX, MIN, COUNT",
    "hasilLatihan": "Temukan nilai ekstrem dan hitung jumlah data angka."
  },
  {
    "num": 20,
    "no": "20",
    "kurikulumKey": "07.20",
    "fase": "04 Rumus kerja",
    "keterampilan": "Diskon bersama",
    "alatUtama": "Referensi absolut",
    "hasilLatihan": "Satu tarif diskon berlaku untuk semua produk."
  },
  {
    "num": 21,
    "no": "21",
    "kurikulumKey": "07.21",
    "fase": "04 Rumus kerja",
    "keterampilan": "Keputusan stok",
    "alatUtama": "IF",
    "hasilLatihan": "Tentukan barang yang perlu dipesan kembali."
  },
  {
    "num": 22,
    "no": "22",
    "kurikulumKey": "07.22",
    "fase": "04 Rumus kerja",
    "keterampilan": "Rekap per cabang",
    "alatUtama": "SUMIF dan COUNTIF",
    "hasilLatihan": "Hitung omzet dan jumlah nota untuk cabang pilihan."
  },
  {
    "num": 23,
    "no": "23",
    "kurikulumKey": "07.23",
    "fase": "05 Olah data dan laporan",
    "keterampilan": "Urutkan satu tabel",
    "alatUtama": "Sort",
    "hasilLatihan": "Urutkan nilai tertinggi hingga terendah tanpa merusak pasangan data."
  },
  {
    "num": 24,
    "no": "24",
    "kurikulumKey": "07.24",
    "fase": "05 Olah data dan laporan",
    "keterampilan": "Saring dan pulihkan",
    "alatUtama": "Filter",
    "hasilLatihan": "Tampilkan transaksi Timur, lalu pulihkan semua baris."
  },
  {
    "num": 25,
    "no": "25",
    "kurikulumKey": "07.25",
    "fase": "05 Olah data dan laporan",
    "keterampilan": "Tandai stok minimum",
    "alatUtama": "Conditional Formatting",
    "hasilLatihan": "Sorot angka stok paling banyak 5 unit."
  },
  {
    "num": 26,
    "no": "26",
    "kurikulumKey": "07.26",
    "fase": "05 Olah data dan laporan",
    "keterampilan": "Grafik penjualan",
    "alatUtama": "Column Chart",
    "hasilLatihan": "Bandingkan penjualan empat produk menggunakan grafik kolom."
  },
  {
    "num": 27,
    "no": "27",
    "kurikulumKey": "07.27",
    "fase": "05 Olah data dan laporan",
    "keterampilan": "Proyek nota siap cetak",
    "alatUtama": "Tes keterampilan",
    "hasilLatihan": "Buat nota lengkap untuk pelanggan Toko Karya secara mandiri."
  },
  {
    "num": 28,
    "no": "28",
    "kurikulumKey": "07.28",
    "fase": "06 Praktik admin kantor dan ujian mandiri",
    "keterampilan": "Rapikan daftar kontak",
    "alatUtama": "TRIM • PROPER",
    "hasilLatihan": "Bersihkan nama tanpa menghilangkan angka nol pada nomor telepon."
  },
  {
    "num": 29,
    "no": "29",
    "kurikulumKey": "07.29",
    "fase": "06 Praktik admin kantor dan ujian mandiri",
    "keterampilan": "Cegah input ganda",
    "alatUtama": "COUNTIF • Validasi",
    "hasilLatihan": "Tandai nomor surat berulang dan batasi pilihan status."
  },
  {
    "num": 30,
    "no": "30",
    "kurikulumKey": "07.30",
    "fase": "06 Praktik admin kantor dan ujian mandiri",
    "keterampilan": "Cari harga dari master",
    "alatUtama": "VLOOKUP • IFERROR",
    "hasilLatihan": "Cocokkan kode pesanan dan laporkan kode yang belum terdaftar."
  },
  {
    "num": 31,
    "no": "31",
    "kurikulumKey": "07.31",
    "fase": "06 Praktik admin kantor dan ujian mandiri",
    "keterampilan": "Buku kas harian",
    "alatUtama": "Saldo berjalan",
    "hasilLatihan": "Hitung saldo setelah setiap transaksi dan periksa uang fisik."
  },
  {
    "num": 32,
    "no": "32",
    "kurikulumKey": "07.32",
    "fase": "06 Praktik admin kantor dan ujian mandiri",
    "keterampilan": "Pantau jatuh tempo",
    "alatUtama": "DATE • IF",
    "hasilLatihan": "Susun daftar tindak lanjut tagihan per 15 Mei 2026."
  },
  {
    "num": 33,
    "no": "33",
    "kurikulumKey": "07.33",
    "fase": "06 Praktik admin kantor dan ujian mandiri",
    "keterampilan": "Rekap pengeluaran",
    "alatUtama": "SUMIFS • COUNTIFS",
    "hasilLatihan": "Pisahkan biaya tiap divisi berdasarkan status persetujuan."
  },
  {
    "num": 34,
    "no": "34",
    "kurikulumKey": "07.34",
    "fase": "06 Praktik admin kantor dan ujian mandiri",
    "keterampilan": "Kontrol stok gudang",
    "alatUtama": "Stok • Selisih",
    "hasilLatihan": "Bandingkan catatan persediaan dengan hitung fisik."
  },
  {
    "num": 35,
    "no": "35",
    "kurikulumKey": "07.35",
    "fase": "06 Praktik admin kantor dan ujian mandiri",
    "keterampilan": "Tabel transaksi dinamis",
    "alatUtama": "Excel Table",
    "hasilLatihan": "Tambahkan transaksi dan pastikan rumus ikut diperluas."
  },
  {
    "num": 36,
    "no": "36",
    "kurikulumKey": "07.36",
    "fase": "06 Praktik admin kantor dan ujian mandiri",
    "keterampilan": "Laporan bulanan",
    "alatUtama": "PivotTable",
    "hasilLatihan": "Buat rekap cabang dari transaksi dan uji pembaruan laporan."
  },
  {
    "num": 37,
    "no": "37",
    "kurikulumKey": "07.37",
    "fase": "06 Praktik admin kantor dan ujian mandiri",
    "keterampilan": "Uji praktik admin",
    "alatUtama": "Kasus mandiri • 60 menit",
    "hasilLatihan": "Serahkan laporan pesanan dan PDF satu halaman. Target minimal 90 dari 100 dengan semua syarat wajib terpenuhi."
  }
];

export const MODUL_VIP_LATIHAN_GUIDES: Record<number, ModulVipLatihanGuide> = {
  "1": {
    "num": 1,
    "title": "Blok dengan mouse",
    "goal": "Pilih enam sel sekaligus dan isi semuanya dengan satu perintah.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Cari F12, yaitu kolom F baris 12. Arahkan penunjuk ke tengah sel kuning itu, bukan ke garis tepinya."
      },
      {
        "label": "Langkah 2",
        "text": "Tahan tombol kiri mouse. Seret sampai H13 sehingga 3 kolom dan 2 baris terpilih. Lepaskan tombol mouse."
      },
      {
        "label": "Langkah 3",
        "text": "Tanpa mengeklik lagi, ketik OK lalu tahan Ctrl dan tekan Enter. Lepaskan kedua tombol. Lihat baris 17."
      }
    ],
    "cekHasil": "Enam sel F12:H13 terisi OK. Sel di luar area kuning tetap kosong. Klik SELAMAT! di bawah.",
    "petunjuk": "Bila hanya satu sel terisi, tekan Ctrl+Z. Blok ulang enam sel lalu gunakan Ctrl+Enter, bukan Enter saja."
  },
  "2": {
    "num": 2,
    "title": "Blok dengan keyboard",
    "goal": "Blok sembilan sel tanpa menyeret mouse.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Tekan Ctrl+G, ketik F12 lalu tekan Enter. Sekarang F12 menjadi sel aktif."
      },
      {
        "label": "Langkah 2",
        "text": "Tahan Shift. Tekan panah kanan dua kali dan panah bawah dua kali. Lepas Shift. Pastikan F12:H14 terpilih."
      },
      {
        "label": "Langkah 3",
        "text": "Tanpa menekan tombol panah lagi, ketik SIAP dan tekan Ctrl+Enter untuk mengisi sembilan sel sekaligus."
      }
    ],
    "cekHasil": "Sembilan sel F12:H14 berisi SIAP. Sel lain di dalam bingkai tetap kosong.",
    "petunjuk": "Jika blok terlalu lebar, tekan satu tombol panah untuk membatalkan pilihan lalu ulangi dari F12."
  },
  "3": {
    "num": 3,
    "title": "Salin dan tempel",
    "goal": "Buat salinan data tanpa menghilangkan aslinya.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Sorot F12:G14 sebagai sumber. Tekan Ctrl+C atau pilih Home → Copy."
      },
      {
        "label": "Langkah 2",
        "text": "Klik H12 satu kali sebagai sudut kiri atas tujuan. Tekan Ctrl+V atau klik Paste."
      },
      {
        "label": "Langkah 3",
        "text": "Tekan Esc untuk mengakhiri mode salin. Bandingkan pasangan data kiri dan kanan dalam tabelmu."
      }
    ],
    "cekHasil": "Tiga baris asal tetap terisi. H12:I14 sama persis dengan F12:G14.",
    "petunjuk": "Pilih hanya satu sel tujuan. Excel menyesuaikan sendiri ukuran area tempel."
  },
  "4": {
    "num": 4,
    "title": "Potong dan pindahkan",
    "goal": "Pindahkan berkas yang sudah diproses ke daftar arsip.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Pilih F12:G14 di tabel kanan. Tekan Ctrl+X atau pilih Home → Cut."
      },
      {
        "label": "Langkah 2",
        "text": "Klik H12 lalu tekan Ctrl+V. Amati kolom asal setelah data pindah."
      },
      {
        "label": "Langkah 3",
        "text": "Coba Ctrl+Z untuk mengembalikan data, kemudian Ctrl+Y untuk memindahkannya kembali."
      }
    ],
    "cekHasil": "F12:G14 kosong. Ketiga pasangan berkas dan kode berada di H12:I14 dalam urutan semula.",
    "petunjuk": "Copy menggandakan data. Cut memindahkan data setelah ditempel. Pastikan tujuan kosong."
  },
  "5": {
    "num": 5,
    "title": "Gabungkan sel judul",
    "goal": "Satukan empat sel kosong menjadi satu judul yang rata tengah.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Periksa F12:I12. Hanya F12 berisi teks. Pastikan G12 sampai I12 kosong agar tidak ada isi yang hilang."
      },
      {
        "label": "Langkah 2",
        "text": "Blok F12:I12 dengan mouse atau Shift+panah kanan tiga kali. Buka Home (Beranda) → Alignment (Perataan)."
      },
      {
        "label": "Langkah 3",
        "text": "Klik Merge & Center (Gabungkan dan Tengahkan). Cocokkan dengan contoh. Jika sesuai, pilih Sudah di G17."
      }
    ],
    "cekHasil": "Judul DAFTAR BARANG berada di tengah satu sel lebar. Baris data di bawahnya tetap terpisah.",
    "petunjuk": "Untuk membatalkan, buka panah Merge & Center lalu pilih Unmerge Cells. Jangan gabungkan sel berisi banyak nilai."
  },
  "6": {
    "num": 6,
    "title": "Kenali sel dan alamat",
    "goal": "Temukan alamat sel dan masukkan data pertama.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Cari kotak nama di kiri bilah rumus. Ketik F12 di sana lalu tekan Enter."
      },
      {
        "label": "Langkah 2",
        "text": "Ketik Buku di F12. Tekan Tab untuk berpindah ke G12, lalu isi 4. Lanjutkan ke H12 dan I12 mengikuti contoh."
      },
      {
        "label": "Langkah 3",
        "text": "Lengkapi baris 13–15. Pakai Enter untuk turun dan Tab untuk ke kanan."
      }
    ],
    "cekHasil": "Klik H14. Bilah rumus harus menunjukkan 3000. Huruf menunjuk kolom, angka menunjuk baris.",
    "petunjuk": "Jika kursor berpindah saat mengetik, klik dua kali sel untuk menyunting isinya."
  },
  "7": {
    "num": 7,
    "title": "Perbaiki dan batalkan",
    "goal": "Perbaiki tiga kesalahan tanpa menghapus tabel.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Bandingkan kedua tabel. Klik F12 lalu tekan F2 untuk mengubah Bku menjadi Buku."
      },
      {
        "label": "Langkah 2",
        "text": "Di G13 ganti 80 dengan 8. Di H14 ganti 30000 dengan 3000. Tekan Enter setiap selesai."
      },
      {
        "label": "Langkah 3",
        "text": "Pilih F15 dan tekan Delete. Gunakan Ctrl+Z untuk mengembalikannya. Coba Ctrl+Y lalu Ctrl+Z lagi."
      }
    ],
    "cekHasil": "Nama, jumlah dan harga sama dengan contoh. Sel F15 kembali berisi Map.",
    "petunjuk": "Delete menghapus isi. Klik satu kali untuk mengganti seluruh isi, F2 untuk memperbaiki sebagian."
  },
  "8": {
    "num": 8,
    "title": "Huruf dan warna",
    "goal": "Buat judul kolom yang mudah dibaca.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Sorot F11:I11 dengan menyeret mouse dari F11 sampai I11. Buka Home (Beranda) lalu cari grup Font."
      },
      {
        "label": "Langkah 2",
        "text": "Tekan Ctrl+B. Pilih Fill Color (ikon ember) biru tua. Pilih Font Color (huruf A bergaris warna) putih."
      },
      {
        "label": "Langkah 3",
        "text": "Sorot F12:F15. Tekan Ctrl+B agar nama produk tampak tebal seperti contoh."
      }
    ],
    "cekHasil": "Hanya judul berwarna biru tua. Nama produk tebal dan nilai angka tidak berubah.",
    "petunjuk": "Kalau warna huruf sama dengan latar, gunakan Ctrl+Z lalu pilih warna huruf yang kontras."
  },
  "9": {
    "num": 9,
    "title": "Perataan dan bungkus teks",
    "goal": "Tampilkan teks panjang tanpa memotong isinya.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Pilih F11:I11. Pada Home → Alignment, klik Center dan Middle Align agar judul rata tengah pada dua arah."
      },
      {
        "label": "Langkah 2",
        "text": "Pilih G12:G15. Tekan Center. Pilih I12:I15 lalu aktifkan Wrap Text (Bungkus Teks)."
      },
      {
        "label": "Langkah 3",
        "text": "Jika ada kata terpotong, pilih baris 12–15. Buka Home → Format → AutoFit Row Height."
      }
    ],
    "cekHasil": "Teks catatan terbaca seluruhnya. Angka jumlah berada di tengah sel.",
    "petunjuk": "Wrap Text memecah tampilan menjadi beberapa baris tanpa memindahkan teks ke sel lain."
  },
  "10": {
    "num": 10,
    "title": "Garis tabel dasar",
    "goal": "Bedakan garis bantu layar dan garis tabel yang ikut tercetak.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Sorot F11:I15. Cari ikon kotak bergaris di Home → Font → Borders (Batas)."
      },
      {
        "label": "Langkah 2",
        "text": "Klik panah kecil di samping ikon. Pilih All Borders agar setiap sel memiliki batas tipis."
      },
      {
        "label": "Langkah 3",
        "text": "Buka File → Print untuk melihat pratinjau. Periksa tabel kanan lalu kembali dengan Esc. Tidak perlu mencetak."
      }
    ],
    "cekHasil": "Ada 4 kolom dan 5 baris dengan garis luar dan dalam. Garis contoh tetap terlihat meski gridlines dimatikan.",
    "petunjuk": "Jika hanya tepi luar yang terlihat, pilih ulang seluruh rentang lalu gunakan All Borders."
  },
  "11": {
    "num": 11,
    "title": "Bingkai dan garis total",
    "goal": "Beri batas luar tebal dan garis ganda di bawah total.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Pilih F11:I16 lalu gunakan Home → Borders → All Borders."
      },
      {
        "label": "Langkah 2",
        "text": "Masih di area yang sama, pilih Thick Outside Borders. Perhatikan garis dalam tetap tipis."
      },
      {
        "label": "Langkah 3",
        "text": "Pilih F16:I16 lalu pilih Bottom Double Border. Jika namanya berbeda gunakan Ctrl+1 → Border dan pilih garis ganda di sisi bawah."
      }
    ],
    "cekHasil": "Garis tebal mengelilingi tabel dan garis ganda menandai baris total. Periksa juga melalui pratinjau cetak.",
    "petunjuk": "Jika garis dalam hilang, pasang kembali garis tipis lebih dahulu lalu bingkai luar dan garis total."
  },
  "12": {
    "num": 12,
    "title": "Rupiah dan pemisah ribuan",
    "goal": "Tampilkan harga dalam rupiah tanpa mengubah nilai asli.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Sorot H12:H15. Tekan Ctrl+1 untuk membuka Format Cells (Format Sel)."
      },
      {
        "label": "Langkah 2",
        "text": "Pilih Currency (Mata Uang), simbol Rp dan 0 angka desimal. Klik OK."
      },
      {
        "label": "Langkah 3",
        "text": "Pilih G12:G15. Gunakan Number dengan 0 desimal. Klik H12 dan lihat angka asli di bilah rumus."
      }
    ],
    "cekHasil": "Harga pertama bernilai 12000 dan tampilan menunjukkan Rp dengan pemisah ribuan. Pemisah mengikuti pengaturan komputer.",
    "petunjuk": "Jangan ketik Rp bersama angkanya. Jika tampak ####, lebarkan kolom H dengan menarik tepi kanan judul kolom."
  },
  "13": {
    "num": 13,
    "title": "Tanggal dan persen",
    "goal": "Format angka tanggal dan potongan harga diskon.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Pilih G12:G15. Tekan Ctrl+1 → Date dan pilih tampilan tanggal dengan bulan berupa singkatan."
      },
      {
        "label": "Langkah 2",
        "text": "Pilih H12:H15. Klik Percent Style (%) di tab Home. Gunakan 0 desimal."
      },
      {
        "label": "Langkah 3",
        "text": "Pilih I12:I15 dan tampilkan sebagai rupiah tanpa desimal seperti latihan 12."
      }
    ],
    "cekHasil": "Tanggal pertama 3 Januari 2026. Diskon pertama 10%. Nilai harga tetap dapat dihitung.",
    "petunjuk": "Excel menyimpan tanggal sebagai angka seri. Angka 0,1 menjadi 10% setelah diformat sebagai persen."
  },
  "14": {
    "num": 14,
    "title": "Tempel nilai saja",
    "goal": "Simpan hasil rumus sebagai angka tetap.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Klik H12 dan baca rumus pada bilah fx. Sorot H12:H15 lalu tekan Ctrl+C."
      },
      {
        "label": "Langkah 2",
        "text": "Klik I12. Pilih Home → Paste ▼ → Values (ikon 123), atau Ctrl+Alt+V lalu pilih Values dan OK."
      },
      {
        "label": "Langkah 3",
        "text": "Tekan Esc. Ubah F12 dari 4 menjadi 5. Amati H12 dan I12, lalu kembalikan F12 ke 4."
      }
    ],
    "cekHasil": "H12 berubah saat jumlah diedit, tetapi I12 tetap 48000. Klik I12 untuk memastikan tidak ada tanda sama dengan.",
    "petunjuk": "Jika I12 ikut berubah atau berisi rumus, hapus isinya dan ulangi dengan ikon 123."
  },
  "15": {
    "num": 15,
    "title": "Salin format saja",
    "goal": "Tiru tampilan judul tanpa menyalin teks.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Perhatikan bahwa teks judul tabel kanan berbeda dari kiri. Sorot A11:D11."
      },
      {
        "label": "Langkah 2",
        "text": "Klik Home → Format Painter (ikon kuas), lalu sapukan kuas ke F11:I11."
      },
      {
        "label": "Langkah 3",
        "text": "Tekan Esc. Pastikan judul di kanan masih menggunakan istilah semula dan warna mengikuti contoh."
      }
    ],
    "cekHasil": "F11 tetap berisi Barang, G11 Kuantitas, H11 Tarif dan I11 Rak. Hanya format yang berubah.",
    "petunjuk": "Jika isi kiri ikut tersalin, batalkan lalu pilih ikon kuas, bukan Copy."
  },
  "16": {
    "num": 16,
    "title": "Nomor urut otomatis",
    "goal": "Lanjutkan pola nomor tanpa mengetik satu per satu.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Pilih F12:F13 yang berisi 1 dan 2. Arahkan mouse ke kotak kecil di sudut kanan bawah pilihan."
      },
      {
        "label": "Langkah 2",
        "text": "Saat penunjuk menjadi tanda tambah tipis, tarik sampai F16 lalu lepaskan."
      },
      {
        "label": "Langkah 3",
        "text": "Di H12:H13 ketik 10 dan 20. Sorot keduanya lalu tarik sampai H16."
      }
    ],
    "cekHasil": "F16 bernilai 5 dan H16 bernilai 50. Bandingkan pola naik 1 dan naik 10.",
    "petunjuk": "Jika seluruh baris berisi angka sama, gunakan dua angka awal sebagai pola atau pilih Fill Series."
  },
  "17": {
    "num": 17,
    "title": "Perkalian dan referensi",
    "goal": "Hitung nilai belanja dari jumlah dan harga satuan.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Klik I12, ketik =G12*H12 lalu Enter. Tanda * berarti kali."
      },
      {
        "label": "Langkah 2",
        "text": "Klik kembali I12. Tarik titik isi di sudut kanan bawah sampai I15."
      },
      {
        "label": "Langkah 3",
        "text": "Klik I14. Periksa bahwa nomor baris pada rumus otomatis berubah menjadi 14."
      }
    ],
    "cekHasil": "Nilai baris pertama 48000. Ubah jumlah G12 menjadi 5, pastikan hasil menjadi 60000, lalu pulihkan menjadi 4.",
    "petunjuk": "Jika Excel menampilkan rumus sebagai tulisan, ubah format menjadi General lalu tekan F2 dan Enter."
  },
  "18": {
    "num": 18,
    "title": "Jumlah dan rata-rata",
    "goal": "Ringkas empat nilai penjualan dengan dua fungsi.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Pilih I16 dan ketik =SUM(I12:I15) lalu tekan Enter."
      },
      {
        "label": "Langkah 2",
        "text": "Di I17 ketik =AVERAGE(I12:I15). Gunakan format mata uang pada kedua hasil."
      },
      {
        "label": "Langkah 3",
        "text": "Ubah jumlah baris kedua dari 8 ke 9. Periksa bahwa kedua ringkasan berubah lalu pulihkan ke 8."
      }
    ],
    "cekHasil": "Total dan rata-rata cocok dengan contoh. Nilai rata-rata dikali empat sama dengan total.",
    "petunjuk": "Jangan memasukkan baris total ke dalam rentang AVERAGE."
  },
  "19": {
    "num": 19,
    "title": "Maksimum dan minimum",
    "goal": "Temukan nilai ekstrem dan hitung jumlah data angka.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Di I16 gunakan =MAX(I12:I15). Di I17 gunakan =MIN(I12:I15)."
      },
      {
        "label": "Langkah 2",
        "text": "Di I18 gunakan =COUNT(I12:I15). Bedakan jumlah sel berangka dan jumlah rupiah."
      },
      {
        "label": "Langkah 3",
        "text": "Cocokkan hasil terbesar dan terkecil dengan nama barang pada baris yang benar."
      }
    ],
    "cekHasil": "Ada empat nilai angka. COUNT tidak menjumlahkan nilai penjualan.",
    "petunjuk": "Jika hasil COUNT kurang dari empat, periksa apakah terdapat angka yang disimpan sebagai teks."
  },
  "20": {
    "num": 20,
    "title": "Diskon bersama",
    "goal": "Satu tarif diskon berlaku untuk semua produk.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Klik I17 yang berisi 10%. Di I12 ketik =G12*H12*(1-$I$17)."
      },
      {
        "label": "Langkah 2",
        "text": "Salin I12 ke bawah sampai I15. Periksa bagian $I$17 tetap sama pada semua baris."
      },
      {
        "label": "Langkah 3",
        "text": "Ubah I17 menjadi 20%. Lihat perubahan semua hasil. Pulihkan menjadi 10%."
      }
    ],
    "cekHasil": "Jumlah dan harga mengikuti baris. Diskon tetap merujuk ke I17. Harga akhir pertama 43200.",
    "petunjuk": "Saat mengedit rumus, pilih referensi I17 lalu tekan F4 untuk mengunci kolom dan baris."
  },
  "21": {
    "num": 21,
    "title": "Keputusan stok",
    "goal": "Tentukan barang yang perlu dipesan kembali.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Baca aturan ini. Bila stok kurang dari atau sama dengan batas, tampilkan Pesan. Selain itu tampilkan Cukup."
      },
      {
        "label": "Langkah 2",
        "text": "Ketik =IF(G12<=H12,\"Pesan\",\"Cukup\") di I12 lalu tarik sampai I15."
      },
      {
        "label": "Langkah 3",
        "text": "Periksa baris dengan stok sama dengan batas. Ubah nilai stok dan pastikan keputusan mengikuti, lalu pulihkan."
      }
    ],
    "cekHasil": "Baris yang tepat di batas termasuk Pesan. Hasil mengikuti rumus saat stok berubah.",
    "petunjuk": "Jika Excel menolak koma pemisah argumen, gunakan titik koma. Ketik tanda petik lurus untuk teks."
  },
  "22": {
    "num": 22,
    "title": "Rekap per cabang",
    "goal": "Hitung omzet dan jumlah nota untuk cabang pilihan.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Baca nama cabang di G17. Pada I17 ketik =SUMIF(G12:G15,G17,I12:I15)."
      },
      {
        "label": "Langkah 2",
        "text": "Di I18 gunakan =COUNTIF(G12:G15,G17). Periksa jumlah baris cabang yang dipilih."
      },
      {
        "label": "Langkah 3",
        "text": "Ganti G17 dengan Barat untuk menguji dua rumus. Kembalikan ke Timur."
      }
    ],
    "cekHasil": "Cabang Timur memiliki dua nota. Total hanya menghitung baris cabang itu.",
    "petunjuk": "SUMIF menjumlahkan nominal. COUNTIF menghitung banyaknya baris yang memenuhi syarat."
  },
  "23": {
    "num": 23,
    "title": "Urutkan satu tabel",
    "goal": "Urutkan nilai tertinggi hingga terendah tanpa merusak pasangan data.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Sorot seluruh F11:I15, bukan hanya kolom total. Buka Data → Sort."
      },
      {
        "label": "Langkah 2",
        "text": "Centang My data has headers. Pilih kolom Total, Sort On Cell Values, Largest to Smallest."
      },
      {
        "label": "Langkah 3",
        "text": "Klik OK. Cocokkan ID dan nama barang dengan contoh dari atas ke bawah."
      }
    ],
    "cekHasil": "Urutan total turun. Nomor nota tetap bersama produk dan harga yang tepat.",
    "petunjuk": "Jika Excel bertanya, pilih Expand the selection hanya untuk cakupan tabel kanan. Batalkan bila contoh kiri ikut terseleksi."
  },
  "24": {
    "num": 24,
    "title": "Saring dan pulihkan",
    "goal": "Tampilkan transaksi Timur, lalu pulihkan semua baris.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Sorot F11:I15 saja. Buka Data → Filter atau tekan Ctrl+Shift+L."
      },
      {
        "label": "Langkah 2",
        "text": "Di panah Cabang pilih hanya Timur. Perhatikan ID yang terlihat. Bandingkan dengan daftar acuan pada baris 17–18."
      },
      {
        "label": "Langkah 3",
        "text": "Pilih Select All pada filter Cabang. Matikan filter setelah seluruh empat nota muncul kembali."
      }
    ],
    "cekHasil": "Saat disaring, hanya NT-01 dan NT-03 terlihat. Setelah dipulihkan, seluruh empat nota terlihat.",
    "petunjuk": "Filter menyembunyikan baris pada kedua sisi lembar. Acuan di bawah tabel tetap dapat dibaca."
  },
  "25": {
    "num": 25,
    "title": "Tandai stok minimum",
    "goal": "Sorot angka stok paling banyak 5 unit.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Sorot G12:G15. Buka Home → Conditional Formatting → Highlight Cells Rules → Less Than."
      },
      {
        "label": "Langkah 2",
        "text": "Masukkan 6 karena stok menggunakan bilangan bulat. Pilih warna merah muda dengan teks merah lalu klik OK."
      },
      {
        "label": "Langkah 3",
        "text": "Ubah G12 dari 8 menjadi 4 untuk menguji warna. Pulihkan G12 ke 8."
      }
    ],
    "cekHasil": "Nilai 5 dan 2 berwarna. Nilai 8 dan 12 tidak berwarna. Warna harus mengikuti angka.",
    "petunjuk": "Gunakan aturan otomatis. Warna yang diisi manual tidak berubah ketika stok berubah."
  },
  "26": {
    "num": 26,
    "title": "Grafik penjualan",
    "goal": "Bandingkan penjualan empat produk menggunakan grafik kolom.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Sorot F11:G15. Buka Insert → Column or Bar Chart → 2-D Clustered Column."
      },
      {
        "label": "Langkah 2",
        "text": "Ganti judul menjadi Penjualan per produk. Pastikan sumbu mendatar berisi empat nama barang dan nilai dalam rupiah."
      },
      {
        "label": "Langkah 3",
        "text": "Geser grafik ke area F17:I29. Perkecil dengan menarik sudutnya agar tidak menutup data atau contoh."
      }
    ],
    "cekHasil": "Batang tertinggi adalah Buku. Ubah nilai Buku dan lihat grafik bergerak, lalu pulihkan.",
    "petunjuk": "Jika muncul dua seri, periksa lagi rentang F11:G15 dan pastikan baris 11 dipakai sebagai judul."
  },
  "27": {
    "num": 27,
    "title": "Proyek nota siap cetak",
    "goal": "Buat nota lengkap untuk pelanggan Toko Karya secara mandiri.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Lengkapi tabel kanan. Terapkan format judul, perataan, rupiah, garis tipis dan bingkai. Gunakan contoh di kiri sebagai acuan."
      },
      {
        "label": "Langkah 2",
        "text": "Hitung total tiap produk dengan rumus. Tambahkan subtotal, diskon 10% dan nilai akhir yang harus dibayar. Gunakan tarif pada H17."
      },
      {
        "label": "Langkah 3",
        "text": "Pilih F10:I18 → Page Layout → Print Area → Set Print Area. Tekan Ctrl+P, atur agar muat satu halaman dan periksa tanpa mencetak."
      }
    ],
    "cekHasil": "Yang tercetak hanya nota kanan. Nilai akhir sama dengan contoh dan berubah saat jumlah diubah. Pulihkan data setelah uji.",
    "petunjuk": "Periksa subtotal dikurangi diskon. Jangan mengurangi persentase langsung dari nilai rupiah."
  },
  "28": {
    "num": 28,
    "title": "Rapikan daftar kontak",
    "goal": "Bersihkan nama tanpa menghilangkan angka nol pada nomor telepon.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Di H12 ketik =PROPER(TRIM(G12)) untuk membuang spasi berlebih dan merapikan huruf awal. Salin sampai H15."
      },
      {
        "label": "Langkah 2",
        "text": "Pilih I12:I15. Tekan Ctrl+1 → Text → OK. Ketik ulang nomor di kolom F ke kolom I, termasuk nol di depan."
      },
      {
        "label": "Langkah 3",
        "text": "Klik I12. Pastikan Formula Bar menampilkan semua digit. Jangan simpan nomor telepon sebagai bilangan."
      }
    ],
    "cekHasil": "Keempat nama rapi dan nomor sama persis dengan sumber.",
    "petunjuk": "TRIM menyisakan satu spasi antarkata. Gunakan data fiktif ini saja."
  },
  "29": {
    "num": 29,
    "title": "Cegah input ganda",
    "goal": "Tandai nomor surat berulang dan batasi pilihan status.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Di H12 ketik =IF(COUNTIF($F$12:$F$15,F12)>1,\"Cek\",\"Unik\") lalu salin sampai H15."
      },
      {
        "label": "Langkah 2",
        "text": "Ketik Baru di F17 dan Proses di F18. Pilih I12:I15 → Data → Data Validation → List. Isi Source dengan =$F$17:$F$18."
      },
      {
        "label": "Langkah 3",
        "text": "Uji kata Salah dan pastikan Excel menolak. Pilih status seperti contoh. Jangan hapus surat ganda sebelum memeriksa sumber."
      }
    ],
    "cekHasil": "Dua baris S01 ditandai. Pilih Sudah jika daftar pilihan berfungsi.",
    "petunjuk": "Pada Error Alert pilih Stop. Laporkan kedua baris S01 kepada mentor."
  },
  "30": {
    "num": 30,
    "title": "Cari harga dari master",
    "goal": "Cocokkan kode pesanan dan laporkan kode yang belum terdaftar.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "F12:G15 adalah daftar harga. H12:H15 adalah pesanan dengan urutan berbeda."
      },
      {
        "label": "Langkah 2",
        "text": "Di I12 ketik =IFERROR(VLOOKUP(H12,$F$12:$G$15,2,FALSE),\"Cek kode\") lalu salin ke I15."
      },
      {
        "label": "Langkah 3",
        "text": "Ganti H14 menjadi P01. Pastikan harga muncul, lalu pulihkan ke P99. Jangan mengganti harga yang hilang dengan nol."
      }
    ],
    "cekHasil": "P99 perlu ditanyakan kepada bagian pembelian.",
    "petunjuk": "FALSE meminta kode yang persis sama. Tanda $ menjaga lokasi daftar harga."
  },
  "31": {
    "num": 31,
    "title": "Buku kas harian",
    "goal": "Hitung saldo setelah setiap transaksi dan periksa uang fisik.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Di I12 ketik =G12-H12. Di I13 ketik =I12+G13-H13 lalu salin I13 ke I14:I15."
      },
      {
        "label": "Langkah 2",
        "text": "Hitung selisih terhadap kas fisik Rp157.000 di I17 dengan =I15-157000. Nilai positif berarti kas fisik kurang."
      },
      {
        "label": "Langkah 3",
        "text": "Beri format rupiah. Ketik di F18 tindakan yang perlu dilakukan. Jangan mengubah transaksi demi menyamakan saldo."
      }
    ],
    "cekHasil": "Saldo akhir Rp160.000. Selisih Rp3.000 wajib ditelusuri.",
    "petunjuk": "Periksa kuitansi dan hitung ulang uang bersama petugas kas."
  },
  "32": {
    "num": 32,
    "title": "Pantau jatuh tempo",
    "goal": "Susun daftar tindak lanjut tagihan per 15 Mei 2026.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Kolom G berisi tanggal dalam bulan Mei. Di I12 ketik =IF(H12=\"Ya\",\"Lunas\",IF(DATE(2026,5,G12)<DATE(2026,5,15),\"Tagih\",\"Pantau\"))"
      },
      {
        "label": "Langkah 2",
        "text": "Salin sampai I15. Tagihan yang jatuh tempo hari ini masih masuk Pantau. Pembayaran lunas selalu didahulukan."
      },
      {
        "label": "Langkah 3",
        "text": "Di I17 hitung jumlah yang perlu ditagih dengan =COUNTIF(I12:I15,\"Tagih\")."
      }
    ],
    "cekHasil": "Hanya INV01 perlu ditagih. INV03 belum melewati batas.",
    "petunjuk": "Uji mengubah H12 ke Ya, amati I17 lalu pulihkan."
  },
  "33": {
    "num": 33,
    "title": "Rekap pengeluaran",
    "goal": "Pisahkan biaya tiap divisi berdasarkan status persetujuan.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Di I12 ketik =SUMIFS($H$12:$H$15,$F$12:$F$15,F12,$G$12:$G$15,\"OK\") dan salin sampai I15."
      },
      {
        "label": "Langkah 2",
        "text": "Di I17 ketik =COUNTIFS(F12:F15,\"HR\",G12:G15,\"OK\"). Di I18 hitung total disetujui dengan =SUMIF(G12:G15,\"OK\",H12:H15)."
      },
      {
        "label": "Langkah 3",
        "text": "Jangan menjumlahkan kolom I karena total divisi muncul berulang. Bandingkan dengan transaksi sumber."
      }
    ],
    "cekHasil": "Dua biaya HR disetujui. Total seluruh biaya disetujui Rp95.000.",
    "petunjuk": "Baris Tunda tetap menampilkan total yang disetujui untuk divisinya."
  },
  "34": {
    "num": 34,
    "title": "Kontrol stok gudang",
    "goal": "Bandingkan catatan persediaan dengan hitung fisik.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Kolom G adalah saldo awal. Kolom H berisi perubahan bersih. Nilai negatif berarti barang keluar. Di I12 ketik =G12+H12 dan salin ke bawah."
      },
      {
        "label": "Langkah 2",
        "text": "Hasil hitung fisik berturut-turut 15, 6, 11, 9. Ketik kode barang yang berbeda di F17. Hitung selisih fisik dikurangi catatan di I17."
      },
      {
        "label": "Langkah 3",
        "text": "Tulis tindakan di F18. Simpan catatan awal untuk pemeriksaan petugas gudang."
      }
    ],
    "cekHasil": "B02 kurang dua unit. Jangan langsung menimpa stok buku.",
    "petunjuk": "Telusuri bukti barang keluar dan ulangi hitung fisik."
  },
  "35": {
    "num": 35,
    "title": "Tabel transaksi dinamis",
    "goal": "Tambahkan transaksi dan pastikan rumus ikut diperluas.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Blok F11:I14 → Ctrl+T. Centang My table has headers. Pastikan hanya tiga transaksi awal masuk tabel."
      },
      {
        "label": "Langkah 2",
        "text": "Di I12 ketik =G12*H12. Pastikan rumus mengisi seluruh kolom. Di baris 15 ketik T04, 4 dan 3000 pada F sampai H."
      },
      {
        "label": "Langkah 3",
        "text": "Periksa rumus baris baru. Di I17 ketik =SUBTOTAL(109,I12:I15). Filter T04 saja, periksa 12000 lalu hapus filter."
      }
    ],
    "cekHasil": "Total pulih ke Rp39.000. Pilih Sudah jika tabel meluas dan filter berfungsi.",
    "petunjuk": "Jika baris baru belum masuk, pilih Table Design → Resize Table → F11:I15."
  },
  "36": {
    "num": 36,
    "title": "Laporan bulanan",
    "goal": "Buat rekap cabang dari transaksi dan uji pembaruan laporan.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Blok F11:I15 → Insert → PivotTable → Existing Worksheet. Klik F26 sebagai tujuan. Contoh rekap ada di A26:B29."
      },
      {
        "label": "Langkah 2",
        "text": "Tarik Cabang ke Rows dan Nilai ke Values. Pastikan Sum, bukan Count. Cocokkan total dengan contoh."
      },
      {
        "label": "Langkah 3",
        "text": "Ubah I12 dari 12000 menjadi 13000. Klik kanan PivotTable → Refresh. Periksa total 61000 lalu pulihkan I12 dan Refresh kembali."
      }
    ],
    "cekHasil": "Bandung Rp32.000 dan Solo Rp28.000. Pilih Sudah setelah mentor melihat uji Refresh.",
    "petunjuk": "Jika muncul Count, pilih Value Field Settings → Sum. Laporan dibuat di bawah panduan."
  },
  "37": {
    "num": 37,
    "title": "Uji praktik admin",
    "goal": "Serahkan laporan pesanan dan PDF satu halaman. Target minimal 90 dari 100 dengan semua syarat wajib terpenuhi.",
    "steps": [
      {
        "label": "Langkah 1",
        "text": "Gunakan salinan pribadi. Baca rubrik di baris 60. Salin F26:I56 ke sheet baru bernama Kerja. Pertahankan sumber asli. Gunakan master A27:B30."
      },
      {
        "label": "Langkah 2",
        "text": "Di Kerja buat tabel. Tandai ID ganda dan kode asing. Baca konfirmasi A33:D36. Perbaiki salinan, cari harga dengan rumus, lalu hitung nilai setiap baris."
      },
      {
        "label": "Langkah 3",
        "text": "Buat rekap cabang di sheet Laporan, cocokkan total, tulis simpulan dan ekspor PDF. Serahkan bersama berkas Excel kepada mentor."
      }
    ],
    "cekHasil": "Mentor mengisi I61:I70 dengan 1 jika terbukti atau 0 jika belum. Target 9 dari 10 termasuk tiga syarat wajib.",
    "petunjuk": "Jika belum lolos, ulangi bagian yang bernilai 0 lalu minta mentor menguji dengan perubahan jumlah baru."
  }
};

export const MODUL_VIP_SIMULASI_ITEMS: ModulVipSimulasiItem[] = [
  {
    "key": "SIM-01",
    "no": "01",
    "tugas": "Buka WhatsApp Web",
    "bukti": "Akun latihan aktif dan percakapan mentor benar. QR tidak disimpan.",
    "materiTerkait": "P04 →",
    "refTarget": "P04"
  },
  {
    "key": "SIM-02",
    "no": "02",
    "tugas": "Unduh pesanan",
    "bukti": "Berkas PO017 dapat dibuka dan cocok dengan pesan.",
    "materiTerkait": "P05 →",
    "refTarget": "P05"
  },
  {
    "key": "SIM-03",
    "no": "03",
    "tugas": "Buat folder pelanggan",
    "bukti": "Folder Toko Melati berisi Sumber, Kerja, Final dan Bukti.",
    "materiTerkait": "P25 →",
    "refTarget": "P25"
  },
  {
    "key": "SIM-04",
    "no": "04",
    "tugas": "Beri nama file",
    "bukti": "Nama memuat tanggal, nomor, jenis dan versi. Salinan sumber tetap utuh.",
    "materiTerkait": "P25 →",
    "refTarget": "P25"
  },
  {
    "key": "SIM-05",
    "no": "05",
    "tugas": "Input transaksi",
    "bukti": "Dua baris pesanan sesuai sumber. Kerjakan di workbook terpisah agar latihan 27 tetap utuh.",
    "materiTerkait": "Latihan 27",
    "refTarget": "Latihan 27"
  },
  {
    "key": "SIM-06",
    "no": "06",
    "tugas": "Buat invoice",
    "bukti": "INV017 mencantumkan pelanggan, tanggal, rincian, rumus dan total Rp60.000.",
    "materiTerkait": "Latihan 27",
    "refTarget": "Latihan 27"
  },
  {
    "key": "SIM-07",
    "no": "07",
    "tugas": "Atur Print Area",
    "bukti": "Pratinjau memuat hanya invoice lengkap dalam satu halaman.",
    "materiTerkait": "P14 →",
    "refTarget": "P14"
  },
  {
    "key": "SIM-08",
    "no": "08",
    "tugas": "Cetak ke PDF",
    "bukti": "Microsoft Print to PDF menghasilkan PDF yang terbaca dan tidak terpotong.",
    "materiTerkait": "P11 →",
    "refTarget": "P11"
  },
  {
    "key": "SIM-09",
    "no": "09",
    "tugas": "Cetak fisik",
    "bukti": "Satu lembar tercetak. Mentor memberi paraf simulasi.",
    "materiTerkait": "P14 →",
    "refTarget": "P14"
  },
  {
    "key": "SIM-10",
    "no": "10",
    "tugas": "Pindai invoice",
    "bukti": "PDF hasil scan menampilkan nomor, nominal dan paraf dengan jelas.",
    "materiTerkait": "P16 →",
    "refTarget": "P16"
  },
  {
    "key": "SIM-11",
    "no": "11",
    "tugas": "Kompres salinan",
    "bukti": "PDF hasil scan di bawah 500 KB dan tetap terbaca. File asli disimpan.",
    "materiTerkait": "P13 →",
    "refTarget": "P13"
  },
  {
    "key": "SIM-12",
    "no": "12",
    "tugas": "Unggah ke Drive",
    "bukti": "Folder terbatas berisi invoice Excel dan PDF final berparaf. Keduanya bisa dibuka.",
    "materiTerkait": "P08 →",
    "refTarget": "P08"
  },
  {
    "key": "SIM-13",
    "no": "13",
    "tugas": "Periksa akses",
    "bukti": "Mentor dapat melihat tanpa mengedit. Akses umum tetap Dibatasi.",
    "materiTerkait": "P09 →",
    "refTarget": "P09"
  },
  {
    "key": "SIM-14",
    "no": "14",
    "tugas": "Kirim email",
    "bukti": "Alamat mentor benar. Subjek memuat INV017. Lampiran PDF final dan tautan Drive sesuai.",
    "materiTerkait": "P19 →",
    "refTarget": "P19"
  },
  {
    "key": "SIM-15",
    "no": "15",
    "tugas": "Konfirmasi WhatsApp",
    "bukti": "Pesan menyebut nomor invoice dan pengiriman email serta meminta konfirmasi.",
    "materiTerkait": "P06 →",
    "refTarget": "P06"
  },
  {
    "key": "SIM-16",
    "no": "16",
    "tugas": "Capture bukti",
    "bukti": "Bukti pengiriman menampilkan waktu dan nomor invoice. Alamat pribadi dan percakapan lain tidak terlihat.",
    "materiTerkait": "P01 →",
    "refTarget": "P01"
  },
  {
    "key": "SIM-17",
    "no": "17",
    "tugas": "Arsipkan dan keluar",
    "bukti": "Bukti tersimpan di folder Bukti. Temukan kembali INV017, lalu logout dari akun latihan di PC bersama.",
    "materiTerkait": "P07 →",
    "refTarget": "P07"
  }
];

export const MODUL_VIP_RUBRIK_ITEMS: ModulVipRubrikItem[] = [
  {
    "key": "RUB-01",
    "num": "01",
    "wajib": true,
    "kriteria": "Wajib • Sumber utuh, 30 transaksi lengkap, kedua koreksi tercatat dan 30 ID unik."
  },
  {
    "key": "RUB-02",
    "num": "02",
    "wajib": false,
    "kriteria": "Tabel dapat difilter. Terapkan validasi Unit bilangan bulat positif dan uji penolakan angka negatif."
  },
  {
    "key": "RUB-03",
    "num": "03",
    "wajib": true,
    "kriteria": "Wajib • Harga dari master dan nilai per baris menggunakan rumus. Uji satu perubahan unit lalu pulihkan."
  },
  {
    "key": "RUB-04",
    "num": "04",
    "wajib": false,
    "kriteria": "Buat PivotTable yang menampilkan jumlah nota serta total nilai per cabang."
  },
  {
    "key": "RUB-05",
    "num": "05",
    "wajib": false,
    "kriteria": "Perbarui PivotTable setelah perubahan unit, lalu pulihkan data dan Refresh."
  },
  {
    "key": "RUB-06",
    "num": "06",
    "wajib": true,
    "kriteria": "Wajib • Total laporan sama dengan jumlah nilai transaksi. Selisih nol dan 10 nota per cabang."
  },
  {
    "key": "RUB-07",
    "num": "07",
    "wajib": false,
    "kriteria": "Format rupiah, judul periode Mei 2026, nama penyusun dan kolom terbaca tanpa terpotong."
  },
  {
    "key": "RUB-08",
    "num": "08",
    "wajib": false,
    "kriteria": "Sebutkan cabang dengan nilai terbesar, nilainya, dan satu tindak lanjut yang didukung angka."
  },
  {
    "key": "RUB-09",
    "num": "09",
    "wajib": false,
    "kriteria": "PDF Laporan satu halaman terbaca, tanpa data mentah. Kedua nama file sesuai petunjuk."
  },
  {
    "key": "RUB-10",
    "num": "10",
    "wajib": false,
    "kriteria": "Selesai mandiri dalam 60 menit dan dapat menjelaskan satu koreksi serta cara memeriksa total."
  }
];

export const MODUL_VIP_TEACHING_STAGES: ModulVipTeachingStage[] = [
  {
    id: 'tahap-1',
    stageNumber: 1,
    title: 'Tahap 1 · Kebiasaan Lab, Akun Kerja & Manajemen Berkas',
    focusLabel: 'Pra-Excel · Hari 1–2',
    summary:
      'Membangun disiplin login/logout Chrome & WA Web, transfer file aman, dokumentasi screenshot, struktur folder kerja, serta akurasi pengetikan sebelum memegang Excel.',
    mentorGuidance:
      'Pindahkan kebiasaan P25 (penamaan YYYYMMDD_No_Jenis_v01 & folder Sumber/Kerja/Final/Bukti), WA Web (P04–P05), Screenshot (P01–P03), dan Transfer Data (P22–P23) ke awal kelas agar langsung dipakai di semua materi berikutnya. Untuk materi 06 (MS Word), ajarkan tata letak kop/tabel/halaman di sini, lalu kerjakan tugas surat laporan penuhnya di Tahap 4 setelah Ujian 37.',
    items: [
      { key: '01' },
      {
        key: 'P04',
        badge: 'Operasional Awal',
        mentorNote: 'Wajib langsung dipraktikkan agar siswa terbiasa logout WA Web setiap selesai kelas.',
      },
      {
        key: 'P05',
        badge: 'Operasional Awal',
        mentorNote: 'Unduh bahan latihan ke folder Sumber.',
      },
      { key: '02' },
      { key: '03' },
      {
        key: 'P01',
        badge: 'Bukti Kerja',
        mentorNote: 'Ajarkan Win+Shift+S untuk dokumentasi tugas harian.',
      },
      { key: 'P02' },
      { key: 'P03' },
      { key: '04' },
      {
        key: 'P25',
        badge: 'Dipindah dari akhir P25',
        mentorNote: 'Aturan folder Sumber/Kerja/Final/Bukti & penamaan versi wajib dipakai sejak hari pertama.',
      },
      {
        key: 'P22',
        badge: 'Transfer Dokumen',
      },
      { key: 'P23' },
      { key: '05' },
      {
        key: '06',
        badge: 'Layout Awal · Proyek Akhir Tahap 4',
        mentorNote: 'Ajarkan kop, margin, tabel, tanda tangan Word di sini; surat pengantar laporan lengkap dibuat setelah Latihan 37.',
      },
    ],
  },
  {
    id: 'tahap-2',
    stageNumber: 2,
    title: 'Tahap 2 · Excel Dasar s.d. Proyek Nota Siap Cetak (01–27)',
    focusLabel: 'Excel Pemula–Menengah · Latihan 01–27',
    summary:
      'Menguasai navigasi sel, format angka/Rupiah/tanggal, rumus dasar & absolut ($), logika IF/SUMIF, grafik, pengaturan cetak & PDF, hingga proyek Nota Siap Cetak.',
    mentorGuidance:
      'Sebelum Latihan 01, beri pengantar 2 menit tentang alamat sel (F12) & Ctrl+Z. Latihan 14 (Paste Values) sengaja ditempatkan setelah 17–20 supaya siswa sudah paham perbedaan sel berisi rumus (=) vs angka mati. Materi 10, P11, P14, P15 (Print Area & PDF) disisipkan tepat sebelum Latihan 27 agar nota siap ekspor 1 halaman.',
    items: [
      {
        key: '07.01',
        mentorNote: 'Beri pengantar 2 menit arti alamat sel (F12) & Undo (Ctrl+Z) sebelum mulai.',
      },
      { key: '07.02' },
      { key: '07.03' },
      { key: '07.04' },
      { key: '07.05' },
      { key: '07.06' },
      { key: '07.07' },
      { key: '07.08' },
      { key: '07.09' },
      { key: '07.10' },
      { key: '07.11' },
      { key: '07.12' },
      { key: '07.13' },
      {
        key: '07.15',
        badge: 'Sebelum Paste Values',
        mentorNote: 'Format Painter cocok dipelajari langsung setelah materi formatting 08–13.',
      },
      { key: '07.16' },
      {
        key: '07.17',
        mentorNote: 'Kenalkan konsep rumus diawali tanda "=" di sini sebelum membekukan nilai di Latihan 14.',
      },
      { key: '07.18' },
      { key: '07.19' },
      { key: '07.20' },
      {
        key: '07.14',
        badge: 'Disisipkan setelah 17–20',
        mentorNote: 'Sekarang siswa sudah paham rumus (=), sehingga fungsi Paste Values (123) lebih mudah dimengerti.',
      },
      { key: '07.21' },
      { key: '07.22' },
      { key: '07.23' },
      { key: '07.24' },
      { key: '07.25' },
      { key: '07.26' },
      {
        key: '10',
        badge: 'Prasyarat 27 & 37',
        mentorNote: 'Kenalkan ukuran kertas, Print Area, dan ekspor PDF 1 halaman sebelum proyek Nota 27.',
      },
      { key: 'P11', badge: 'Prasyarat PDF' },
      { key: 'P14', badge: 'Prasyarat Cetak' },
      { key: 'P15' },
      {
        key: '07.27',
        badge: 'Milestone Nota 1',
      },
    ],
  },
  {
    id: 'tahap-3',
    stageNumber: 3,
    title: 'Tahap 3 · Excel Admin Lanjutan (28–36)',
    focusLabel: 'Excel Operasional Kantor · Latihan 28–36',
    summary:
      'Pembersihan kontak & format Text nomor telepon, pencegahan duplikasi, VLOOKUP master harga, buku kas, jatuh tempo tagihan, SUMIFS pengeluaran, kontrol stok, Excel Table, dan PivotTable.',
    mentorGuidance:
      'Urutan Latihan 28–36 sudah sangat runtut. Pastikan pada Latihan 31 (kas fisik) dan 34 (stok fisik) siswa membiasakan mencatat selisih di kolom tindakan dan tidak menimpa data transaksi sumber.',
    items: [
      { key: '07.28' },
      { key: '07.29' },
      { key: '07.30' },
      { key: '07.31' },
      { key: '07.32' },
      { key: '07.33' },
      { key: '07.34' },
      { key: '07.35' },
      { key: '07.36' },
    ],
  },
  {
    id: 'tahap-4',
    stageNumber: 4,
    title: 'Tahap 4 · Olah Dokumen PDF, Ujian Mandiri 37 & Surat Pengantar Word',
    focusLabel: 'Evaluasi Inti · Target Minimal 90/100',
    summary:
      'Penguasaan penggabungan/kompresi PDF & konversi file sebagai bekal menyerahkan berkas Ujian Praktik Admin 60 menit serta surat pengantar laporan 1 halaman.',
    mentorGuidance:
      'Ajarkan P12–P13 (sunting/kompres PDF) & P24 (konversi file) terlebih dahulu sebelum Ujian 37 dimulai. Setelah Latihan 37 dinilai menggunakan Rubrik 10 butir (syarat wajib 1, 3, 6), arahkan siswa menuntaskan proyek surat pengantar MS Word (referensi materi 06) memakai angka hasil ujiannya.',
    items: [
      {
        key: 'P12',
        badge: 'Prasyarat Berkas Ujian',
      },
      {
        key: 'P13',
        badge: 'Prasyarat Berkas Ujian',
        mentorNote: 'Pastikan hasil PDF laporan di bawah batas ukuran namun angka tetap tajam terbaca.',
      },
      { key: 'P24' },
      {
        key: '07.37',
        badge: 'Ujian 60 Menit + Rubrik 10 Butir',
        mentorNote: 'Nilai lewat tab Rubrik Ujian 37; lanjutkan membuat surat pengantar laporan 1 halaman dari materi 06.',
      },
    ],
  },
  {
    id: 'tahap-5',
    stageNumber: 5,
    title: 'Tahap 5 · Simulasi Kerja Admin Utuh (PO017 → INV017 → Arsip) & Penutup',
    focusLabel: 'Integrasi Alur Kerja Nyata · 17 Langkah Simulasi + 08–12',
    summary:
      'Menjalankan alur kerja admin lengkap dari pesanan WhatsApp masuk, invoice, cetak & paraf, pemindaian scanner/OCR, unggah & izin Google Drive, pengiriman email profesional, capture bukti, hingga pemanfaatan AI secara aman.',
    mentorGuidance:
      'Ajarkan keterampilan operasional yang belum dipakai (Scanner P16–P18, komunikasi WA P06–P07, Drive P08–P10, Email P19–P21) lalu jalankan Simulasi Admin SIM-01 s.d. SIM-17 secara kronologis. Tutup program dengan tugas pelaporan ujian (08–09), keamanan/pemulihan (11), dan etika AI untuk verifikasi rumus (12).',
    items: [
      { key: 'P16', badge: 'Persiapan Scan Nota' },
      { key: 'P17' },
      { key: 'P18' },
      { key: 'P06', badge: 'Etika Konfirmasi Kerja' },
      { key: 'P07' },
      { key: 'P08', badge: 'Kolaborasi Drive' },
      { key: 'P09' },
      { key: 'P10' },
      { key: 'P19', badge: 'Etika Email Resmi' },
      { key: 'P20' },
      { key: 'P21' },
      { key: 'SIM-01', badge: 'Mulai Alur PO017' },
      { key: 'SIM-02' },
      { key: 'SIM-03' },
      { key: 'SIM-04' },
      { key: 'SIM-05' },
      { key: 'SIM-06' },
      { key: 'SIM-07' },
      { key: 'SIM-08' },
      { key: 'SIM-09' },
      { key: 'SIM-10' },
      { key: 'SIM-11' },
      { key: 'SIM-12' },
      { key: 'SIM-13' },
      { key: 'SIM-14' },
      { key: 'SIM-15' },
      { key: 'SIM-16' },
      { key: 'SIM-17', badge: 'Akhir Alur & Logout' },
      {
        key: '08',
        badge: 'Pelaporan Ujian 37',
      },
      { key: '09', badge: 'Kolaborasi Ujian 37' },
      { key: '11', badge: 'Audit Keamanan & Backup' },
      { key: '12', badge: 'Penutup AI Admin' },
    ],
  },
];
