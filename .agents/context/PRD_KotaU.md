# Product Requirements Document (PRD)
## KotaU — Platform Eksplorasi & Itinerary Kota Berbasis Komunitas

**Domain:** kotau.id
**Kompetisi:** Nusantara Digital City — Media Cloud Indonesia
**Deadline submission:** 20 Juli 2026
**Versi dokumen:** 1.0
**Status:** Draft awal — dimulai dari 0

---

## 1. Ringkasan Eksekutif

KotaU adalah web platform berbasis komunitas yang membantu siapa pun merencanakan perjalanan ke kota-kota di Indonesia — mulai dari mencari inspirasi destinasi, menyusun itinerary harian, menemukan opsi mobilitas lokal, hingga membaca cerita dan rekomendasi dari traveler lain — semuanya dalam satu tempat.

Alih-alih menjadi website profil kota yang statis (yang lazim di kompetisi Nusantara Digital City), KotaU memposisikan diri sebagai **hub hidup** yang digerakkan oleh tiga jenis kontributor sekaligus: **Traveler** (yang membuat & berbagi itinerary/artikel), **Local Community/LC** (pelaku usaha lokal yang mendaftarkan listing), dan **Local Government/LG** (yang melengkapi info transportasi umum & konten resmi kota).

### Masalah yang diselesaikan
1. **Informasi tersebar** — destinasi di TikTok, review di Google, kuliner di Instagram, rute transportasi harus dicari terpisah.
2. **Google Maps terlalu abstrak** untuk merencanakan perjalanan multi-hari, sementara medsos hanya bicara satu titik lokasi.
3. **Catatan pribadi susah dibagikan** — traveler tetap kebingungan meski sudah riset panjang.
4. **Pelaku usaha lokal kecil** (penginapan, rental motor, warung khas daerah) tidak punya kanal untuk menjangkau traveler baru di kotanya.

### Value proposition per role
| Role | Value utama |
|---|---|
| Traveler | Satu tempat untuk riset, menyusun itinerary visual, dan membagikannya |
| Local Community (LC) | Kanal promosi langsung ke traveler yang sedang merencanakan kunjungan |
| Local Government (LG) | Kanal resmi mengisi info transportasi umum & berkontribusi konten kota |

---

## 2. Tujuan Produk

- Menjadi portal informasi kota yang **hidup dan partisipatif**, bukan direktori statis — sesuai tema kompetisi (sejarah, budaya, kuliner, destinasi, teknologi kota, peta kecil).
- Menyediakan **Itinerary Builder** sebagai fitur inti yang membedakan KotaU dari medsos maupun Google Maps.
- Menjembatani traveler dengan pelaku usaha lokal dan pemerintah daerah dalam satu ekosistem digital.
- Siap deploy di shared hosting (cPanel, domain .id) sesuai ketentuan lomba, dengan workflow development yang efisien untuk tim 3 orang dalam waktu terbatas (±10 hari efektif).

### Success metrics (untuk fase kompetisi)
- Website dapat diakses publik tanpa hambatan (syarat wajib lomba).
- Fitur inti (F01–F09, F10–F11) berjalan end-to-end tanpa bug blocking saat submission.
- Minimal 1 kota contoh terisi penuh (listing, artikel, info transum) sebagai demo data agar juri melihat ekosistem hidup, bukan shell kosong.

---

## 3. Target Pengguna & Role

| Role | Deskripsi | Kebutuhan utama |
|---|---|---|
| **Traveler** | Individu yang merencanakan/mencari inspirasi perjalanan | Riset cepat, itinerary visual, berbagi rencana |
| **Local Community (LC)** | Pemilik usaha lokal: penginapan, rental kendaraan, kuliner, guide | Promosi listing, jangkau traveler baru |
| **Local Government (LG)** | Perwakilan pemerintah daerah | Isi info transportasi umum resmi, kontribusi konten kota |
| **Developer (super admin)** | Tim internal KotaU | Kontrol penuh akun & konten (fase setelah web utama stabil, **tidak** muncul di UI publik KotaU) |

Catatan desain auth: proses register sama untuk ketiga role publik, dibedakan lewat kolom kategori (`traveler` / `lc` / `lg`) di database — user memilih kategori saat registrasi (email+password atau Google OAuth).

---

## 4. Lingkup Fitur (Functional Requirements)

Fitur diberi kode agar mudah dirujuk saat development & testing. Kolom **Prioritas** ditambahkan sebagai rekomendasi PRD untuk membantu sequencing di tengah deadline ketat (bisa disesuaikan tim).

### 4.1 Auth & Akun

| Kode | Fitur | Deskripsi | Aktor | Prioritas |
|---|---|---|---|---|
| F01 | Login | Autentikasi username & password | Traveler, LC, LG | Must-have |
| F02 | Register | Daftar via email+password atau Google OAuth; user memilih kategori (Traveler/LC/LG) saat register, disimpan sebagai kolom kategori tunggal | Traveler, LC, LG | Must-have |

### 4.2 Itinerary (fitur inti / core differentiator)

| Kode | Fitur | Deskripsi | Aktor | Prioritas |
|---|---|---|---|---|
| F03 | Itinerary Builder | Membuat rencana perjalanan per hari secara visual: tambah destinasi, kuliner, penginapan, catatan per hari. Tiap item punya durasi stay & deskripsi kegiatan | Traveler | Must-have |
| F04 | Share Itinerary | Bagikan lewat link, dua mode: *view only* dan *edit* (kolaborasi) | Traveler | Must-have |
| F05 | View Itinerary di Web | Tampilan publik itinerary via link: peta rute, waktu perjalanan, durasi stay, deskripsi kegiatan (mirip Google Maps shared route + konteks itin) | Traveler | Must-have |
| F06 | Export Itinerary PDF | Export ke PDF siap cetak/offline | Traveler | Should-have |
| F07 | Buka Rute di Google Maps | Satu klik membuka seluruh rute itinerary di Google Maps | Traveler | Should-have |
| F08 | Opsi Mobilitas | Tiap perpindahan lokasi bisa dilengkapi moda: transum lokal (angkot/bus/kereta dari data LG), rental dari listing LC, atau jalan kaki | Traveler | Should-have |
| F09 | AI Trip Planner | Input preferensi (alam/sejarah/kuliner), durasi, budget → AI menyusun rekomendasi itinerary berbasis data komunitas KotaU | Traveler | Nice-to-have (butuh data komunitas cukup matang) |

### 4.3 Konten & Artikel

| Kode | Fitur | Deskripsi | Aktor | Prioritas |
|---|---|---|---|---|
| F10 | Tulis Artikel | Artikel bertag kota: review, panduan, sejarah, cerita perjalanan. Format teks + foto; video hanya via embed (YouTube/TikTok/Instagram), tidak upload langsung. Bisa diedit/dihapus oleh pembuatnya sendiri; jika diedit muncul label "last edited [tanggal]" | Traveler, LC, LG | Must-have |
| F11 | Share Itinerary di Artikel | Saat menulis artikel, penulis bisa menyisipkan itinerary miliknya dalam mode view-only (pembaca lihat rute, tidak bisa edit) | Traveler, LC, LG | Should-have |
| F12 | Social Map Explorer | Peta interaktif menampilkan bubble konten medsos per lokasi fisik; klik titik → muncul postingan orang yang pernah ke sana (butuh integrasi API medsos) | Traveler | Nice-to-have (risiko tinggi — dependency API eksternal) |
| F13 | Multi-Feed Agregator | Satu halaman agregasi konten lintas platform (TikTok/Instagram/YouTube) berdasarkan pencarian nama kota | Traveler | Nice-to-have (risiko tinggi — dependency API eksternal) |

### 4.4 Listing & Mobilitas Lokal

| Kode | Fitur | Deskripsi | Aktor | Prioritas |
|---|---|---|---|---|
| F14 | Daftar Listing | LC mendaftarkan layanan: penginapan, rental kendaraan, kuliner, guide lokal — info, harga, kontak | LC | Must-have |
| F15 | Listing di Social Map | Listing terdaftar muncul sebagai titik di Social Map Explorer, bisa di-save traveler | Traveler | Depends on F12 |
| F16 | Saved Listing sebagai Saran di Itin | Listing yang di-save muncul sebagai saran saat menambahkan lokasi/akomodasi di Itinerary Builder | Traveler | Should-have |
| F17 | Info Transum | LC/LG mengisi rute transportasi umum lokal (angkot, bus, kereta) yang muncul sebagai opsi mobilitas di itinerary | LC, LG | Should-have |

### 4.5 Non-Functional Requirements

| Kode | Requirement | Deskripsi | Aktor |
|---|---|---|---|
| NFR1 | Multi-bahasa | Pengaturan Bahasa Indonesia & Inggris | Semua role |
| NFR2 | Dark/Light Mode | Toggle tampilan terang/gelap | Semua role |
| NFR3 | Responsive | Menyesuaikan ukuran layar; desain mobile ala native app (navbar/menu di bawah untuk mobile, di atas untuk PC) | Semua role |

### 4.6 Fase Developer Panel (post-MVP)

Dashboard super admin khusus tim developer (**tidak** tampil di web publik KotaU, terpisah sebagai panel sendiri). Baru dikerjakan **setelah** semua fitur utama berjalan stabil. Scope: kontrol penuh akun user & moderasi/kontrol postingan (artikel, itinerary, listing).

---

## 5. Alur Pengguna Utama (Key User Flows)

### 5.1 Traveler — Membuat & Berbagi Itinerary
1. Register/Login sebagai Traveler (F01/F02)
2. Buka Itinerary Builder → buat trip baru → tambah hari
3. Tiap hari: tambah destinasi/kuliner/penginapan + durasi stay + catatan (F03)
4. Isi opsi mobilitas antar lokasi (F08)
5. Share via link view/edit (F04) atau embed di artikel (F11)
6. Opsional: export PDF (F06) atau buka rute di Gmaps (F07)

### 5.2 Traveler — Riset via Artikel & Peta Sosial
1. Cari kota → lihat Multi-Feed Agregator (F13) & Social Map Explorer (F12)
2. Baca artikel komunitas bertag kota tsb (F10)
3. Save listing LC yang menarik (F15)
4. Listing tersimpan otomatis muncul sebagai saran saat menyusun itinerary (F16)

### 5.3 LC — Mendaftarkan Usaha
1. Register/Login sebagai LC (kategori `lc`)
2. Isi form Daftar Listing: jenis usaha, info, harga, kontak (F14)
3. Listing tampil di Social Map Explorer (F15)
4. Opsional: isi info transum jika relevan (rental kendaraan, dsb.) (F17)

### 5.4 LG — Kontribusi Info Kota
1. Register/Login sebagai LG (kategori `lg`)
2. Isi info transportasi umum resmi kota (F17)
3. Tulis artikel resmi (sejarah/budaya/panduan kota) (F10)

---

## 6. Data & Konten — Aturan Bisnis Penting

- Artikel, Itinerary, dan Info Transum hanya bisa **diedit/dihapus oleh pembuatnya sendiri**.
- Setiap edit pada konten (artikel/itin/transum) menampilkan label **"last edited [tanggal]"**.
- Kategori user (`traveler` / `lc` / `lg`) disimpan sebagai satu kolom di tabel user; alur register identik untuk ketiganya, hanya dibedakan pilihan kategori di awal.
- Video di artikel **hanya via embed** (YouTube/TikTok/Instagram) — tidak ada upload video langsung (mengurangi beban storage di shared hosting).
- Panel Developer/super admin adalah entitas terpisah dari akun publik, tidak boleh terekspos di UI KotaU biasa.

---

## 7. Tech Stack

| Layer | Pilihan |
|---|---|
| Backend / BaaS | Supabase |
| Frontend | Vite + TypeScript + Tailwind CSS + React |
| Database | PostgreSQL + PostGIS (untuk data geospasial: peta, lokasi, rute) |
| Peta | Leaflet |
| Deployment (dev) | Docker |
| Deployment (production) | Shared hosting mediacloud.id via cPanel (**bukan** VPS) |

> **Catatan penting untuk development:** Karena target akhir adalah shared hosting cPanel (bukan VPS), environment development harus dirancang agar proses build/deploy semudah mungkin dipindahkan — hindari fitur yang butuh long-running process/background worker khas VPS (mis. cron job kompleks, WebSocket server terpisah) kecuali benar-benar bisa jalan di shared hosting.

---

## 8. Desain & Brand Identity

- **Logo:** gaya bento-box minimalis, dengan pin lokasi merah sebagai ikon sentral kata "kotau".
- **Warna:**
  - Biru: `#0055C0`
  - Merah: `#FE0000`
  - Oranye: `#E87031`
- **Tipografi:** primary **Montserrat**, secondary **Comforta** (dipakai terbatas agar tidak monoton — bersih tapi kurang familiar untuk body text panjang). Khusus mention kota Jakarta, font berubah menjadi varian "Jakarta+".
- **Gaya visual:** Bento grid layout — kotak-kotak konten tersusun rapi dengan styling yang membuatnya terasa premium/familiar (terinspirasi UI seperti Bolt, Nev portfolio, bentogrids.com). Cocok diterapkan di landing page, dashboard listing, dan halaman eksplorasi kota (banyak kartu konten heterogen: destinasi, kuliner, cerita, listing).
- Logo bersifat dinamis mengikuti warna background/mood halaman (referensi: variasi logo Jakarta Future Festival pada background hitam, hijau, biru).
- NFR2 (dark/light mode) harus konsisten dengan pendekatan logo dinamis ini.

---

## 9. Constraints

| Aspek | Detail |
|---|---|
| Deadline | 20 Juli 2026 (submission lomba); tenggat internal tim: 15 Juli 2026 |
| Status awal | Dari nol — belum ada kode, auth, atau schema |
| Deployment | cPanel + shared hosting (bukan VPS) — desain arsitektur & environment harus mempertimbangkan ini sejak awal development |
| Tim | 3 orang: PM, Backend Engineer, Frontend Engineer |
| Biaya/registrasi lomba | Sudah dibayar, domain .id sudah didapat — tinggal development & deployment |
| Konten lomba wajib | Karya harus bisa diakses publik dengan mudah (syarat mutlak lomba) |

---

## 10. Timeline & Pembagian Kerja

| Tanggal | Fase | PIC |
|---|---|---|
| 6–7 Juli | Bangun basic Frontend, ajukan review ke PM | FE |
| 8–10 Juli | Bangun Backend, testing internal per fitur (tanpa perlu approval PM tiap langkah) | BE |
| 11–12 Juli | Integrasi ("perkawinan") FE + BE | FE, BE |
| 13–14 Juli | Testing menyeluruh | Semua (PM memimpin testing tahap kedua) |
| 15 Juli | Deployment | Semua |

**Pembagian tanggung jawab:**
- **PM:** review FE tahap awal; memimpin testing tahap kedua (setelah integrasi FE+BE) dan proses deployment.
- **BE & FE:** mengerjakan tupoksi masing-masing, melakukan integrasi FE-BE, dan terlibat di testing tahap pertama (unit/fitur).

---

## 11. Out of Scope (Fase Ini)

- Panel Developer/super admin — ditunda sampai fitur utama publik stabil.
- Upload video langsung di artikel (hanya embed).
- Fitur yang bergantung penuh pada API medsos eksternal (F12 Social Map Explorer, F13 Multi-Feed Agregator) sebaiknya diperlakukan sebagai **stretch goal**, bukan fitur wajib MVP, mengingat risiko rate-limit/akses API dan waktu pengerjaan yang sangat terbatas.
- Payment gateway (tidak disebutkan sebagai kebutuhan — tidak ada transaksi in-app).

---

## 12. Risiko & Rekomendasi PRD

| Risiko | Dampak | Mitigasi yang disarankan |
|---|---|---|
| Dependency API pihak ketiga (medsos) untuk F12/F13 | Tinggi — bisa gagal total karena rate limit/approval API | Turunkan ke prioritas nice-to-have; siapkan fallback data dummy/manual untuk demo |
| AI Trip Planner (F09) butuh data komunitas yang cukup | Sedang | Isi data seed (listing, artikel, itin contoh) untuk 1 kota demo sebelum deadline |
| Deployment shared hosting vs. arsitektur modern (Vite/React/Supabase) | Sedang | Pastikan build output statis (Vite build) bisa di-serve langsung dari cPanel; Supabase sebagai backend terpisah (hosted), bukan self-hosted di shared hosting |
| Waktu sangat ketat (10 hari efektif, 3 fase besar) | Tinggi | Prioritaskan Must-have (F01–F08, F10, F14) selesai dulu sebelum menyentuh Should/Nice-to-have |

---

## 13. Lampiran — Ringkasan Kompetisi

- **Penyelenggara:** Media Cloud Indonesia
- **Tema:** Nusantara Digital City — mendigitalisasi kota melalui website informatif mencakup sejarah, budaya, kuliner, destinasi wisata, teknologi/potensi modern, dan peta kecil.
- **Syarat karya:** sesuai tema, menggunakan domain .ID, orisinal (belum pernah dipublikasi/dilombakan), bebas bahasa pemrograman/tools, harus dapat diakses publik.
- **Timeline lomba:**
  - Pendaftaran & pengerjaan: 6 Maret – 30 Juni 2026
  - Technical meeting: 10 Juli 2026
  - Pengumpulan website: **20 Juli 2026**
  - Penjurian & seleksi 10 besar: 25 Juli – 5 Agustus 2026
  - Presentasi 10 besar: 10 Agustus 2026
  - Penjurian 10 besar: 11–15 Agustus 2026
  - Pengumuman pemenang: 20 Agustus 2026
