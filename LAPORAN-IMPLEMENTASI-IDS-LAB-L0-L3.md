# Laporan Implementasi IDS Lab Level 0–3 (Paket A–F)

Tanggal Laporan: 23 Desember 2026  
Dokumen Acuan Utama: `E:\DEA FINAL\ANTIGRAVITY-MASTER-IMPLEMENTASI-IDS-LAB-L0-L3.md` (Revisi 1.1)  
Status Deployment: **BELUM DIDEPLOY KE PRODUKSI (sesuai instruksi — pengujian lokal & browser selesai)**

---

## 1. Ringkasan Implementasi Setiap Paket

### Paket A — Integritas Dua Bukti Ujian Level 3 & Keamanan Kelas
- **A1. Dua Slot Bukti Terpisah Level 3:** Menambahkan struktur `projectEvidence` opsional pada `StudentTaskSubmission` (`spreadsheet` dan `document` terpisah), lengkap dengan status konfirmasi penyimpanan (`storageConfirmed`), status per slot (`empty`, `local_saved`, `sync_failed`, `synced`), serta pelabelan kompatibilitas data tunggal lama (`Bukti lama (sebelum pembaruan 2 bukti terpisah)`) tanpa menghapus status `lulus` sebelumnya.
- **A1. Validasi URL Ketat & Anti-Tertukar:** Membuat validator `validateProjectEvidenceUrl` di `src/utils/projectEvidence.ts` yang menolak teks acak (misal `"abcdefgh"`), protokol non-`https://`, URL tanpa ID berkas yang valid, serta mendeteksi tautan Google Sheets yang ditempel pada slot Google Docs maupun sebaliknya; tautan `drive.google.com` yang sah tetap diterima dan ditandai `isGenericDriveLink: true` untuk verifikasi jenis berkas oleh mentor.
- **A1. Ketahanan Kegagalan Penyimpanan & Sinkronisasi:** Memisahkan penyimpanan draf lokal Level 3 (`ids_lab_l3_project_drafts_v2:<studentScopeKey>`), mencegah status `siap_dinilai` jika salah satu bukti gagal atau konfirmasi penyimpanan browser gagal, menyediakan tombol kirim ulang per slot (`Kirim Ulang Bukti Ini`) tanpa menimpa bukti lain yang sudah berhasil, serta menampilkan status `"belum tersinkron ke server"` apabila baru tersimpan di browser.
- **A1. Inspeksi Mentor Ganda:** Memperbarui `StudentsView.tsx` agar mentor melihat panel **Bukti 1 · Google Spreadsheet** dan **Bukti 2 · Google Docs** berdampingan dengan pratinjau, tautan Drive, penanda Drive umum, dan status sinkron masing-masing slot.
- **A2. Keamanan Praktik Level 2 (`P17` & `P18`):** Menambahkan banner permanen `"Latihan saja — jangan masukkan kata sandi asli, PIN, atau kode OTP dari ponselmu!"`, penyamaran string sensitif (`sanitizePracticeTextForLogs`) pada `answerText`/`App.tsx`, pembersihan nilai `samplePassphrase` saat pengiriman `L2-P17`, kotak penerima latihan terkelola mentor (`mentor.latihan@idslab.sch.id`), **Pemeriksaan Pra-Kirim** (penerima, subjek, lampiran) serta dukungan mode draf terbimbing sebelum membuka Gmail di `L2-P18`, dan pengingat pemotongan data pribadi di unggahan screenshot.

### Paket B — Bantuan Pembelajaran Adaptif Level 0–3
- **Sakelar Fitur Terpisah:** Menambahkan flag `foundationHelp: boolean` di `src/config/featureFlags.ts` (default `false` di produksi; dapat diuji secara lokal lewat `localStorage` `ids_lab_feature_flags_v1` atau `VITE_FEATURE_FOUNDATION`), terpisah dari `competencyPassport`, `learningSystem`, dan `virtualLab`.
- **Komponen & Preferensi Per Siswa:** Membuat `src/features/foundation/` (`types.ts`, `useHelpPreference.ts`, `sessionGuides.ts`, `FoundationHelp.tsx`) berisi panduan untuk seluruh **43 tugas praktik efektif** (`L0-P1..P4`, `L1-P5..P14`, `L2-P17..P18, P20..P32`, `L3-P33..P46`) dan **4 proyek** (`L0-PROJECT..L3-PROJECT`), dengan 3 pilihan bebas kunci (**Pandu saya**, **Lihat contoh**, **Langsung praktik**), pengubah gaya bahasa (**Jelaskan lebih sederhana** / **Pelajari lebih lanjut**), serta tombol opsional **Dengarkan penjelasan** / **Hentikan suara** (hanya membacakan teks statis Bahasa Indonesia via Web Speech API lokal dan berhenti otomatis saat ditutup).
- **Kejelasan Kartu & Latihan Mengetik:** Memperjelas label langkah di `DashboardView.tsx` (`1. Latihan mengetik`, `2. Tugas praktik`, `2. Proyek akhir`, keterangan kecepatan L0–L3 belum dinilai), menambahkan 3 pertanyaan pemandu refleksi (`Ceritakan pengalamanmu`, min. 30 kata) pada proyek L0–L2 tanpa mengisi teks contoh ke jawaban, serta menambahkan penanda kemajuan tiap 5 soal dan fitur simpan sementara (`Istirahat Sebentar (Simpan)`) di `LevelQuizPanel.tsx`.

### Paket C — Level 0 (Dari Klik Pertama hingga Logika Komputasi)
- **Pengenalan Awal Pre-P1:** Membuat `BeginnerMouseKeyboardIntro.tsx` (`Baru memakai komputer? Coba Klik & Keyboard (2–3 mnt)`) yang dapat diakses di Level 0 bahkan sebelum latihan mengetik dimulai atau kartu pertama terbuka, mendukung mouse dan keyboard (`Enter`/`Spasi`), tanpa timer atau dampak nilai.
- **Revisi P1–P4 Terintegrasi Tanpa Mengubah Berkas Acuan:**
  - `ReadingTaskModal.tsx` (`L0-P1`) dipecah menjadi 4 pasangan bacaan (`Bagian 1 dari 4` s.d. `4 dari 4`) dengan memori posisi terakhir per siswa serta tombol `Tampilkan Semua (8) Sekaligus`, dilengkapi `L0P1ConceptEnrichment` (Hardware, Software, Brainware, contoh 2 buku kasir toko, manfaat sehari-hari/profesi, dan etika digital).
  - `L0P2ArchitectureModal.tsx` diperkaya `L0P2ConceptEnrichment` (jejak `80, 90, 70, 100 -> Rata-rata 85`, RAM meja kerja vs SSD lemari arsip, autosave/sync, membaca file dari SSD sebelum diedit, serta pemeriksaan langsung *"Kamu menekan huruf A — di mana huruf A terlihat?"*).
  - `L0P3ThinkingModal.tsx` diperkaya contoh terpadu Poster Acara Kelas vs Catatan Panitia (`L0P3ConceptEnrichment`).
  - `L0P4AlgorithmModal.tsx` diperkaya `L0P4ConceptEnrichment` (urutan bebas ambigu, `AND` vs `OR`, `>=`, debugging langkah gagal pertama, dan pemisahan label eksplisit bahwa angka `90% & 10 WPM` pada kasus simulasi P4 adalah aturan simulasi latihan, berbeda dari syarat kelulusan kelas asli).

### Paket D — Level 1 (Konektivitas L0 → L1, Navigasi OS, Sensor & Informatika)
- **Panel "Informatika di Balik Praktik" (P5–P14):** Membuat `InformaticsBehindPracticePanel.tsx` untuk seluruh 10 sesi aktif Level 1 (`L1-P5` s.d. `L1-P14`): mulai tertutup (`aria-expanded="false"`), memiliki `aria-controls`, menutup saat `Escape` ditekan dengan fokus kembali ke tombol pemicu, serta tidak dirender untuk kode yang tidak dikenal/disaring (`L1-P15`, `L1-P99`).
- **Transisi & Sensor P5/P6:** Memperbarui `Level1PracticeModal.tsx` dengan pengantar **Tab Browser vs Jendela Terpisah**, tombol panggil mentor (`Belum Terdeteksi? Panggil Mentor`) untuk kondisi saat sensor `blur`/`resize`/`visibilitychange` di browser tidak mendeteksi aktivitas OS tanpa meluluskan otomatis, serta panduan pola *Tahan → Tekan → Lepas* dan *Win+E* menuju P7.

### Paket E — Level 2 (Pemisahan Simulasi vs Akun Google Siswa & Konektivitas L1 → L2)
- **Pemisahan Lingkungan Jelas:** Memperbarui `Level2WorkspaceModules.tsx` dan `Level2PracticeModal.tsx` agar membedakan tahap **`Tahap 1 · Simulasi Latihan (Web)`** dari **`Tahap 2 · Praktik Nyata di Akun Google Kamu`**, mempertahankan seluruh pekerjaan langsung di Google Drive/Docs/Sheets/Slides/Forms/Calendar/Meet milik siswa sendiri, disertai pengingat pemotongan tangkapan layar dan Sign Out di PC lab bersama.
- **Konektivitas L1 → L2 (`E1`):** Membuat `Level2ConceptBridgePanel.tsx` yang menghubungkan materi P17 (autentikasi berlapis fiktif), P18 (+ etika P19 dan berkas PDF P8/P13), P20 (folder lokal ke Google Drive cloud), P21 (hak akses aman *Restricted/Viewer/Commenter/Editor*), serta P24–P25 (Data → Proses L0 ke sel & rumus `=SUM` Google Sheets).

### Paket F — Level 3 (Virtual Lab Ringan P33–P46 & F1 Refleksi)
- **Virtual Lab Ringan Deterministik:** Membuat `Level3LightVirtualLab.tsx` berisi simulasi interaktif deterministik (tanpa `eval` formula sembarang) untuk **L3-P33 s.d. L3-P46** yang terpasang di `Level3FormatModal.tsx` maupun langsung di dialog tugas `DashboardView.tsx`, lengkap dengan alur **`1. Lihat hasil → 2. Kerja di Docs/Sheets → 3. Periksa → 4. Kirim`**, kasus uji nyata (`P36` 10/20/30 = SUM 60 / AVG 20, `P39` KKM 75 pada 74/75/76 + tanda `,` vs `;`, `P40` SUMIF 30 / COUNTIF 2, `P43` VLOOKUP tracer + `"Cek kode yang dicari"`, `P44` XLOOKUP + IFERROR, `P45` `100+40-25=115`, `P46` `8+2-3=7` + blokir overdraft stok), serta prompt refleksi diri **F1** tanpa input wajib tambahan.

---

## 2. Daftar File yang Dibuat dan Dimodifikasi

### File Baru
- `src/utils/projectEvidence.ts` — Validasi URL Google Sheets/Docs/Drive, persistensi draf lokal L3, resolusi bukti ganda/lama, dan sanitasi teks latihan.
- `src/features/foundation/types.ts` — Definisi tipe mode bantuan, kedalaman bahasa, panduan sesi, istilah glosarium, dan pertanyaan refleksi.
- `src/features/foundation/useHelpPreference.ts` — Penyimpanan preferensi bantuan per siswa (dengan fallback kesalahan penyimpanan) dan utilitas Web Speech statis Bahasa Indonesia.
- `src/features/foundation/sessionGuides.ts` — Pendaftaran panduan terstruktur untuk seluruh 43 tugas praktik dan 4 proyek Level 0–3.
- `src/features/foundation/FoundationHelp.tsx` — Panel bantuan adaptif (Pandu saya / Lihat contoh / Langsung praktik, Fundamental / Standard, suara statis opsional, glosarium).
- `src/features/foundation/BeginnerMouseKeyboardIntro.tsx` — Modul pengenalan mouse & keyboard sebelum latihan mengetik pertama Level 0.
- `src/features/foundation/Level0InformaticsModules.tsx` — Pengayaan konten P1–P4 Level 0 (Hardware/Software/Brainware, 2 Buku Kasir, RAM/SSD, Poster, logika/simulasi).
- `src/features/foundation/InformaticsBehindPracticePanel.tsx` — Panel lipat *"Informatika di Balik Praktik"* untuk Level 1 sesi P5–P14 dengan fokus keyboard & `Escape`.
- `src/features/foundation/Level2ConceptBridgePanel.tsx` — Panel jembatan konektivitas & pemisahan Simulasi vs Akun Google untuk Level 2.
- `src/features/foundation/Level3LightVirtualLab.tsx` — Mesin & UI Virtual Lab ringan deterministik untuk L3-P33 s.d. L3-P46 + F1.
- `tests/foundationRegression.ts` — Suite pengujian unit & regresi khusus Paket A–F serta invarian silabus/durasi mengetik Level 0–3.

### File Dimodifikasi (Implementasi Level 0–3 + Integrasi)
- `package.json` — Penambahan skrip `"test:foundation": "tsx tests/foundationRegression.ts"`.
- `src/config/featureFlags.ts` — Penambahan switch `foundationHelp` (default `false`).
- `src/types/lms.ts` — Ekstensi tipe `ProjectEvidenceSlot` dan `StudentProjectEvidence` pada `StudentTaskSubmission`.
- `src/services/firestoreSync.ts` — Penanganan pruning lampiran gambar di dalam `projectEvidence` saat ukuran dokumen mendekati batas Cloud Firestore.
- `src/utils/taskStatus.ts` — Preservasi `projectEvidence` saat transisi `pending_minggu_lalu`.
- `src/App.tsx` — Dukungan `updateStudentAndSyncAsync`, sinkronisasi `projectEvidence` non-destruktif, preservasi status saat lulus, dan sanitasi teks ringkasan.
- `src/components/L3ProjectModal.tsx` — Validasi URL ketat per slot, pengingat privasi capture, status lokal vs tersinkron per slot, dan kirim ulang per bukti gagal.
- `src/components/DashboardView.tsx` — Penghubung draf lokal & sync L3 dual-proof, mounting `FoundationHelp`, `BeginnerMouseKeyboardIntro`, `Level3LightVirtualLab`, serta label langkah ramah anak & L0–L3 unscored typing.
- `src/components/StudentsView.tsx` — Tampilan inspeksi mentor 2 bukti berdampingan (`Bukti 1 · Google Spreadsheet` & `Bukti 2 · Google Docs`) serta label `"Bukti lama"`.
- `src/components/ReadingTaskModal.tsx` — Tampilan 4 pasangan bacaan (`Bagian 1 dari 4` s.d. `4 dari 4`), opsi buka semua sekaligus, dan pengayaan P1.
- `src/components/L0P2ArchitectureModal.tsx`, `src/components/L0P3ThinkingModal.tsx`, `src/components/L0P4AlgorithmModal.tsx` — Integrasi pengayaan konsep L0–P2..P4.
- `src/components/L0ProjectModal.tsx`, `src/components/L1ProjectModal.tsx`, `src/components/L2ProjectModal.tsx` — Penambahan 3 pertanyaan pemandu refleksi & label `"Ceritakan pengalamanmu"`.
- `src/components/Level1PracticeModal.tsx` — Integrasi panel *"Informatika di Balik Praktik"* (P5–P14), pengantar Tab vs Jendela, dan opsi panggil mentor pada keterbatasan sensor.
- `src/components/Level2PracticeModal.tsx`, `src/components/Level2WorkspaceModules.tsx` — Banner `"Latihan saja"` P17, pre-check P18 penerima/subjek/lampiran + penerima latihan mentor + pemisahan visual Simulasi vs Akun Google Kamu + jembatan E1.
- `src/components/Level3FormatModal.tsx` — Penyematan `Level3LightVirtualLab` di seluruh format contoh L3.
- `src/components/LevelQuizPanel.tsx` — Penanda kemajuan per 5 soal (`Bagian 1–3`) dan penyimpanan otomatis/istirahat sementara jawaban di `localStorage`.
- `tests/idsLabThreeStageRegression.ts` — Penyesuaian assertion object default flag karena bertambahnya properti `foundationHelp: false`.

*Catatan integritas:* 8 berkas acuan akademik yang dilindungi **tidak disentuh sama sekali** (`IDS/Silabus 144 Pertemuan IDS Lab.xlsx`, `src/data/idsSyllabusData.ts`, `src/data/mockData.ts`, `src/data/typingData.ts`, `src/data/quizData.ts`, `src/data/advancedQuizData.ts`, `src/data/advancedModulesData.ts`, `src/data/advancedSessionRegistry.ts`).

---

## 3. Perbandingan Sebelum dan Sesudah Implementasi

| Aspek | Sebelum Implementasi | Sesudah Implementasi (Lokal) |
|---|---|---|
| Bukti Ujian Level 3 | Input `>= 8` karakter (`"abcdefgh"`) mengaktifkan tombol Kirim; hanya 1 gambar (`\|\|`) terkirim dan 0 URL diteruskan ke `App.tsx`/`StudentsView`. | Wajib 2 bukti terpisah (`spreadsheet` & `document`) tervalidasi URL `https://docs.google.com/...` / Drive bertanda khusus / gambar; kirim ulang independen per bukti; status sync lokal vs server dipisahkan; mentor melihat kedua bukti terpisah. |
| Keamanan Level 2 | P17 belum memuat kotak larangan permanen; P18 memakai fallback `teman.batch1@gmail.com` dan langsung membuka link Gmail tanpa ringkasan cek pra-kirim. | Banner `"Latihan saja"`, sanitasi kata sandi/OTP di log, target awal Kotak Latihan Terkelola Mentor + Pemeriksaan Pra-Kirim penerima/subjek/lampiran + dukungan draf terbimbing + arahan potong screenshot. |
| Bantuan Adaptif & Refleksi | Semua siswa melihat teks penjelasan statis yang sama tanpa mode bantuan atau jeda kuis tersimpan. | `FoundationHelp` tersembunyi di balik switch `foundationHelp` (`false` default prod): 3 mode bantuan non-kunci, pilihan bahasa sederhana/lanjutan, suara statis opsional, 3 pertanyaan refleksi L0–L2, dan jeda kuis per 5 soal tersimpan. |
| Level 0 (P1–P4) | P1 tampil 8 paragraf memanjang sekaligus tanpa Hardware/Software/Brainware & contoh kasir eksplisit; belum ada pengenalan awal sebelum ketik pertama. | Pengenalan Mouse & Keyboard sebelum `CARD TYPE 10 M`; P1 tampil dalam 4 pasangan bacaan + `L0P1ConceptEnrichment`; P2 memuat contoh nilai `80,90,70,100->85` & cek huruf A; P4 membedakan aturan simulasi dari kelulusan resmi. |
| Level 1 (P5–P14) | Belum ada panel *"Informatika di Balik Praktik"* P5–P14 maupun tombol panggil mentor jika sensor browser tidak mendeteksi aksi OS. | Panel lipat *"Informatika di Balik Praktik"* di P5–P14 dengan fokus `Escape`; pengantar Tab vs Jendela + permintaan cek mentor saat sensor belum menyala. |
| Level 2–3 Integrasi | Simulasi vs akun Google siswa di L2 serta alur contoh–kerja–cek L3 belum seragam di setiap modul; rumus L3 belum punya mini-simulasi per sesi P33–P46. | Pemisahan visual tegas Simulasi vs Akun Google di L2, jembatan konsep E1, serta `Level3LightVirtualLab` deterministik di seluruh L3-P33 s.d. L3-P46. |

---

## 4. Hasil Pengujian Aktual

### A. Pengujian Lokal (CLI, Type Check, Unit/Regression, Build & Integritas)
1. **`npm run lint` (`tsc --noEmit`)**: **LULUS** — 0 error TypeScript setelah seluruh perubahan akhir.
2. **`npm run test:regression` (`tsx tests/idsLabThreeStageRegression.ts`)**: **LULUS** — `4/4 suites, Paket A/B/C verified` (regresi Level 4–10 dan arsitektur 3-tahap aman).
3. **`npm run test:foundation` (`tsx tests/foundationRegression.ts`)**: **LULUS** — seluruh assertion Paket A–F terverifikasi:
   - Penolakan string acak `"abcdefgh"`, protokol `http://`, dan tautan Docs/Sheets tertukar; penerimaan 2 link, 2 gambar, serta kombinasi; deteksi Drive generik; persistensi lokal & penanganan kegagalan kuota; pelabelan `"Bukti lama"`; sanitasi rahasia P17.
   - Sakelar `foundationHelp` default `false` & independen; isolasi preferensi per siswa & fallback storage; cakupan panduan seluruh **43 tugas praktik efektif** (4, 10, 15, 14) + **4 proyek** L0–L3; seluruh **60 soal kuis** (`15 × 4` level L0–L3) utuh; jadwal ketik **`4 × 600s` + `43 × 300s`** utuh; skor ketik L0–L3 tidak dinilai dan L4–L10 tetap dinilai.
   - Pengayaan L0 (`BeginnerIntroTriggerBanner`, P1–P4), L1 (*"Informatika di Balik Praktik"* P5–P14 dengan `aria-expanded="false"`, tersembunyi untuk kode `L1-P15`/`L1-P99`), L2 (`E1` bridge & warning P17/P18/P23), L3 (`P33–P46` sim deterministik dengan hitungan eksak P36/P39/P40/P41/P42/P43/P44/P45/P46).
4. **`npm run build` (`vite build`)**: **LULUS** — build produksi `dist/` selesai dalam ~6.3s (`✓ 1780 modules transformed`).
5. **Pemeriksaan Integritas 8 Berkas Acuan (`verify_academic_integrity.ts`)**: **LULUS** — **8/8 hash SHA-256 identik** dengan baseline, chunk lazy `VirtualLabPanel` utuh.

### B. Pengujian Browser Nyata (`vite preview` Lokal + Google Chrome Headless CDP)
Dijalankan pada server lokal `http://127.0.0.1:4173/?app=lab` menggunakan akun penguji sintetis **Tester Batch 10** (`291212`) dengan penulisan eksternal ke Firestore/Google diblokir di lapis jaringan agar aman bagi data produksi:
- **0 error konsol (`consoleErrors: []`)** dan **0 eksepsi runtime (`exceptions: []`)**.
- Memastikan default flag `foundationHelp` nonaktif sebelum override lokal diaktifkan, kemudian menguji saat `foundationHelp: true`.
- **Level 0:** Kartu `CARD TYPE 10 M` & `5 M` terpasang sesuai aturan; *"Baru memakai komputer?"* dapat dibuka & ditutup sebelum menekan latihan mengetik; `FoundationHelp` menyimpan preferensi (`{"mode":"contoh","depth":"fundamental"}`) saat berpindah mode; setelah melewati latihan ketik uji, modal `L0-P1` menampilkan `Hardware`, `Brainware`, `2 Buku Kasir`, dan `Bagian 1 dari 4`.
- **Level 1:** Modal `L1-P5` menampilkan panduan *Tab Browser vs Jendela Terpisah*, catatan keterbatasan sensor (`Sensor belum terdeteksi`), panel `Informatika di Balik Praktik (L1-P5)` dalam kondisi awal `aria-expanded="false"`, terbuka saat diklik, dan menutup kembali sambil mengembalikan fokus ke tombol pemicu saat tombol **`Escape`** ditekan (`{"collapsed":true,"focused":true}`).
- **Level 2:** Modal `L2-P17` menampilkan banner peringatan permanen `"Latihan saja"` serta panel jembatan `Autentikasi Berlapis`.
- **Level 3:** Modal tugas `L3-P33` menampilkan `Virtual Lab Ringan L3-P33`, alur 4 langkah (`1. Lihat hasil...`), tombol refleksi diri `F1`, serta perubahan UI interaktif saat toggle Kop Surat diuji.
- **Level 4:** Memastikan kartu `CARD TYPE 10 M` dan `CARD TASK 1` Level 4 tetap tampil normal tanpa regresi.
- **Responsif & Tema (Light Mode & Dark Mode):** Diukur langsung di Chrome pada **`1366×768`**, **`768×1024`**, dan **`360×800`** dalam Mode Terang (`darkClass: false`) dan Mode Gelap (`darkClass: true`) — seluruhnya menghasilkan **`overflowPx: 0`** (0 luapan horizontal).

### C. Pengujian Staging & Produksi
- **Staging:** Tidak tersedia lingkungan staging terpisah; uji pratinjau lokal dilakukan via `vite preview` terhadap hasil `vite build`.
- **Produksi:** **TIDAK DILAKUKAN** (sesuai larangan deployment produksi dan pemblokiran mutasi Firestore produksi).

---

## 5. Fitur yang Berhasil Diimplementasikan

Seluruh ruang lingkup **Paket A, B, C, D, E, dan F** pada dokumen master Revisi 1.1 telah diimplementasikan secara nyata pada kode aplikasi:
1. Perbaikan penuh Ujian Level 3 dua bukti terpisah + validasi URL ketat + ketahanan gagal simpan/sinkron + tampilan dual-bukti di Panel Mentor (`StudentsView.tsx`).
2. Pengamanan input sensitif `P17` + penyaringan penerima & pra-kirim `P18` + sanitasi log.
3. Switch `foundationHelp` (off by default di produksi) beserta sistem bantuan adaptif 3 mode, 2 kedalaman bahasa, suara statis opsional, glosarium, label kartu ramah siswa, 3 pertanyaan pemandu refleksi L0–L2, dan simpan jeda kuis per 5 soal.
4. Modul Level 0 pemula klik-pertama (`BeginnerMouseKeyboardIntro`) sebelum typing gate, P1 dalam 4 pasangan bacaan, dan pengayaan konsep P1–P4.
5. Panel *"Informatika di Balik Praktik"* untuk seluruh sesi P5–P14 dengan perilaku aksesibel penuh (`aria-expanded`, `aria-controls`, `Escape` return focus) + penanganan keterbatasan sensor P5/P6.
6. Pemisahan tegas simulasi web vs praktik akun Google siswa dan konektivitas E1 pada Level 2.
7. Virtual Lab ringan deterministik untuk L3-P33 s.d. L3-P46 + refleksi diri F1.

---

## 6. Fitur yang Belum Selesai atau Belum Teruji Penuh di Lingkungan Nyata

1. **Interaksi Klik Modal `L3ProjectModal` di Browser untuk Penguji Tanpa Membuka 14 Prasyarat Tugas L3:** Pada alur browser headless dengan akun Batch 10 Tester, `L3ProjectModal` berada di baris ke-15 Level 3 yang secara kunci kurikulum menunggu tugas L3 sebelumnya berstatus `lulus`. Perilaku penolakan `"abcdefgh"`, tautan tertukar (`Docs` vs `Sheets`), 2 tautan, 2 gambar, kombinasi gambar+tautan, kegagalan kuota penyimpanan, serta kompatibilitas bukti lama **telah diverifikasi melalui `npm run test:foundation` (`tsx`) terhadap `computeL3ProjectProgress`, `validateProjectEvidenceUrl`, `saveL3ProjectDraft`, `resolveLegacyOrDualEvidence`**, namun belum diklik-submit langsung dari browser terhadap akun yang berstatus siap ujian L3.
2. **Sensor OS Windows Fisik (P5 & P6):** Pemindahan dua jendela Windows nyata (`Win + ←/→`, `Alt + Tab`, `Win + E`, `Win + D`) dan perilaku sensor browser `resize`/`blur`/`visibilitychange` pada perangkat lab Windows fisik belum diuji pada PC Windows kelas nyata.
3. **Unggahan Gambar ke Apps Script Drive Eksklusif & Firestore Live Sync:** Karena pengujian memakai penolakan jaringan eksternal untuk melindungi data produksi, respon nyata Google Apps Script Web App (`uploadTaskCaptureToExclusiveDrive`) dan round-trip `upsertStudentInCloud` pada Firestore live belum dieksekusi di pengujian ini.
4. **Audio Web Speech API di Speaker Perangkat Fisik & Google Chrome DevTools MCP Lokal:** Panggilan tombol *"Dengarkan penjelasan"* di browser headless tidak dapat memverifikasi keluaran audio fisik pada speaker komputer lab.

---

## 7. Kendala Teknis dan Risiko yang Masih Tersisa

1. **Aktivasi Flag di Produksi (`foundationHelp`):** `foundationHelp` sengaja disetel `false` pada build produksi default (`DEFAULT_PRODUCTION_FEATURE_FLAGS`). Ketika pengelola siap mengaktifkan bantuan adaptif untuk siswa secara luas, `VITE_FEATURE_FOUNDATION=true` perlu dikonfigurasi pada build environment (sementara perbaikan **Paket A**, konten **Level 0**, panel **Informatika L1**, pengamanan **Level 2**, dan **Virtual Lab Ringan L3** tetap aktif secara aman di mode standar maupun saat flag bantuan aktif).
2. **Akurasi Sensor Jendela Browser di P5/P6:** Pembacaan event `blur`/`resize`/`visibilitychange` tetap dibatasi oleh kebijakan sandbox browser (aktivitas tab lain bisa terhitung atau `Win+E` bisa terabaikan). Karena itu, mekanisme permintaan cek langsung oleh mentor telah disediakan sebagai jalur bantu resmi tanpa auto-lulus palsu.
3. **Keterbatasan Kuota `localStorage` untuk Screenshot Ukuran Besar:** Apabila siswa mengunggah dua gambar capture resolusi tinggi untuk Ujian Tahun Ke-1 pada browser dengan sisa memori ketat, `saveL3ProjectDraft` akan menampilkan pesan error memori penuh dan menganjurkan memakai tautan Google Sheets/Docs; perilaku ini aman tetapi perlu dipantau saat uji coba di tablet/PC lab ber-RAM terbatas.

---

## 8. Status Kesiapan Uji Coba Bersama Siswa

- **Kesiapan Uji Terbimbing (Lokal / Kelas Terkontrol):** **SIAP** untuk uji coba terbimbing di PC lab (disarankan mulai dengan `VITE_FEATURE_FOUNDATION=true` khusus lingkungan uji/lokal atau override `localStorage` pada perangkat uji).
- **Kesiapan Aktivasi Ujian Level 3 Resmi:** **SIAP secara kode setelah verifikasi unggahan live Drive/Firestore pada 1 akun uji terisolasi**. Pastikan melakukan uji coba 1 kali pengiriman dual-bukti Ujian Tahun Ke-1 menggunakan 1 akun uji sintetis ke webhook Drive & Firestore staging/terpisah sebelum menyalakan untuk penilaian resmi siswa.
- **Kesiapan Deployment Produksi:** **Belum dilakukan (sengaja ditahan untuk audit lanjutan sesuai instruksi).**

---

## 9. Perbaikan Lanjutan Pasca-Audit (`Audit-Pasca-Implementasi-IDS-Lab-L0-L3.md`)

Seluruh 4 prioritas rekomendasi pada `E:\DEA FINAL\Audit-Pasca-Implementasi-IDS-Lab-L0-L3.md` telah diimplementasikan dan diverifikasi pada 23 Desember 2026 tanpa menambah fitur di luar rekomendasi audit dan tanpa deployment produksi:

1. **Prioritas A1 — Isolasi Pengumpulan Ujian Level 3 (> 2.200 ms & Konflik Status):**
   - Menghilangkan panggilan ganda `onSubmitTaskWork` berbasis `Promise.race` berbatas 2.200 ms di `src/components/DashboardView.tsx`.
   - Menambahkan koordinator `executeL3ProjectSubmission` dan `computeL3EvidenceFingerprint` di `src/utils/projectEvidence.ts`: satu permintaan terversi (`l3InFlightRef` + `l3LatestDraftByTaskRef`), pengabaian respons basi jika draf diubah di tengah jalan, serta penandaan antarmuka `"Masih menyimpan ke server... tetap tunggu di sini."` (`onSlowNotice` pada 2.200 ms) tanpa mengirim permintaan kedua atau menurunkan status kelulusan.
   - Memperbarui `updateStudentAndSyncAsync` (`commitAfterCloud: true`) dan `handleSubmitTaskWork` (`awaitCloudCommit: true`) di `src/App.tsx` agar status akademik (`siap_dinilai` + `storageConfirmed: true`) di `students` baru dikomit setelah `upsertStudentInCloud` benar-benar selesai; kegagalan upload/cloud menjaga draf lokal tetap utuh (`L3ProjectModal.tsx`) untuk retry aman.
2. **Prioritas A2 — Preservasi Bukti Ganda pada `prepareStudentForCloud` (`src/services/firestoreSync.ts`):**
   - Menghapus jalur lama yang dapat membuang `captureDataUrl` utama apabila melebihi batas `850.000` byte tanpa URL pengganti.
   - Memprioritaskan penghapusan duplikat kompatibilitas berlebih (`stripDuplicateCompatibilityFields`), hanya memangkas `captureDataUrl` pada entri yang sudah memiliki `driveFileUrl` atau `workUrl` sah, memvalidasi keutuhan dua slot melalui `validateDualEvidenceIntegrity`, dan melempar `CloudPayloadTooLargeError` yang terstruktur bila ukuran masih melebihi batas.
   - Menjaga akses `import.meta.env` di `src/services/firebaseClient.ts` agar modul produksi `firestoreSync.ts` dapat diimpor langsung oleh runner pengujian `tsx`.
3. **Prioritas F — Penyempurnaan Simulasi XLOOKUP Level 3 P44 (`src/features/foundation/Level3LightVirtualLab.tsx`):**
   - Memperbarui `simulateP44XlookupIferror` dan UI `L3-P44` dengan tabel rujukan berwarna untuk rentang kunci (`A2:A4`), rentang hasil (`B2:B4` / `B2:B3`), dan kolom harga (`C2:C4`), tampilan rumus langsung `=XLOOKUP` / `=IFERROR`, uji kunci ditemukan (`K01..K03`), kunci tidak ada (`K99 -> #N/A`), serta uji ketidaksesuaian panjang rentang (`A2:A4` vs `B2:B3` -> `#VALUE!`) beserta penjelasan penyebab error sebelum ditutup `IFERROR`.
4. **Prioritas `foundationHelp` Feature Flag Matrix (`src/config/featureFlags.ts` & komponen terkait):**
   - Mengikat seluruh panel bantuan/pengayaan opsional (`BeginnerIntroTriggerBanner`, `L0P1..L0P4ConceptEnrichment`, `InformaticsBehindPracticePanel`, `Level2ConceptBridgePanel`, dan `Level3LightVirtualLab` pada `DashboardView.tsx`, `ReadingTaskModal.tsx`, `L0P2..P4`, `Level1PracticeModal.tsx`, `Level2PracticeModal.tsx`, dan `Level3FormatModal.tsx`) ke `foundationHelpEnabled ?? foundationHelp`.
   - Saat `foundationHelp = false` (default produksi), panel pengayaan/Virtual Lab opsional tersembunyi bersih, sementara proteksi integritas data dan keamanan kelas (A1 dual-bukti + validasi URL + `prepareStudentForCloud`, A2 banner `"Latihan saja"` P17 + Pra-Kirim P18 + sanitasi log, catatan keterbatasan sensor P5, serta pemisahan Simulasi vs Akun Google L2) tetap aktif penuh.

### Verifikasi Ulang Pasca-Audit (23 Desember 2026)
- **`npm run lint` (`tsc --noEmit`)**: **LULUS** (0 error).
- **`npm run test:foundation` (`tsx tests/foundationRegression.ts`)**: **LULUS** (`ALL FOUNDATION TESTS PASSED (Paket A–F, Audit A1/A2, P44 XLOOKUP & Flag Matrix verified)`), mencakup uji langsung latensi **100 ms, 2.200 ms, 3.000 ms, dan 10.000 ms**, double-click, perubahan bukti di tengah respons lambat, kegagalan jaringan + retry, A2 duplikat 300k/300k + batas ukuran, P44 range mismatch, serta matriks `foundationHelp` OFF/ON.
- **`npm run test:regression`**: **LULUS** (`4/4 suites, Paket A/B/C verified`).
- **`npm run build` & `verify_academic_integrity.ts`**: **LULUS** (`✓ 1780 modules transformed`, `8/8 SHA-256 identical`, chunk lazy `VirtualLabPanel-9tdTollb.js`).
- **Browser Nyata Chrome Headless (`vite preview` lokal):** **LULUS** (`11/11` cek lulus dengan `consoleErrors: []`, `exceptions: []`), memverifikasi langsung perilaku `foundationHelp=false` vs `foundationHelp=true`, Level 0–4, serta responsivitas `1366px`, `768px`, `360px` Light & Dark mode (`overflowPx: 0`).
