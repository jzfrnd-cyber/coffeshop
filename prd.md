# PRD: Roast & Brew Coffee — Web App Katalog Menu, Simulasi Checkout & Dashboard Kasir/Admin

> **Dokumen Resmi ZettBOT (v4.1)** — Blueprint Produk & Single Source of Truth

---

## ZONA ATAS: SPESIFIKASI KEBUTUHAN PRODUK (BLUEPRINT AWAL)

### 1. Nama Projek & Problem Statement
- **Nama Projek:** **Roast & Brew Coffee**
- **Problem Statement:**
  Kedai kopi modern membutuhkan pengalaman pemesanan digital yang memukau secara visual sekaligus praktis dikelola oleh kasir/pemilik usaha tanpa biaya server bulanan. Pelanggan sering kali kesulitan melihat detail komposisi minuman, memesan cepat dari HP maupun laptop (Dine-In, Takeaway, Delivery), serta memilih metode bayar (QRIS/Tunai/Transfer) dengan struk yang jelas. Di sisi lain, pemilik kedai membutuhkan pencatatan pesanan, pengelolaan menu, ulasan pelanggan, dan rekap penjualan yang tersimpan rapi dan otomatis di Google Sheets.
- **Referensi Visual Desain:**
  Mengadopsi estetika **Dark Luxury Espresso & Warm Gold** (`#0E0A08` latar utama, `#1A1411` permukaan kartu, `#D6A87C` aksen emas karamel, `#F7F3EE` tipografi gading) dengan tipografi editorial serif + sans-serif modern, ikon SVG minimalis (*Anti-AI Design*), dan responsif penuh di Mobile & Desktop.

---

### 2. Peran Pengguna
1. **Pelanggan (Customer / Pengunjung):**
   - Mengakses halaman utama (*Storefront*) tanpa perlu login.
   - Melihat profil kedai, menu populer, filter kategori & pencarian menu instan, serta detail komposisi minuman.
   - Menambahkan item ke keranjang, melakukan **Simulasi Checkout Lengkap** (pilih Dine-In / Takeaway / Delivery + QRIS / Tunai / Transfer Bank), dan menerima **Struk Order Digital** yang bisa dicetak.
   - Mengirimkan ulasan pelanggan dan mendaftar newsletter kedai.
2. **Admin / Kasir (Staff & Pemilik Kedai):**
   - Masuk ke **Dashboard Admin/Kasir** melalui tombol khusus yang dilindungi **PIN Keamanan** (disimpan aman di `PropertiesService` Script Properties Google Apps Script, bukan di kode frontend).
   - Memantau metrik ringkas harian, mengelola antrean pesanan (ubah status: `Menunggu` → `Diproses` → `Siap` → `Selesai` / `Batal`, cetak ulang struk), mengelola daftar menu kopi (CRUD + toggle stok/tersedia + tandai Populer), mengexport laporan penjualan ke CSV, memoderasi ulasan, melihat subscriber newsletter, serta mengubah pengaturan dasar toko & PIN.

---

### 3. Arsitektur & Lingkungan Kerja
- **Platform:** Google Apps Script (Web App) + Google Sheets sebagai Database Cloud gratis.
- **Pola Arsitektur:** **Modular Rapi** (5 berkas utama di proyek GAS):
  1. `code.gs` — Backend Controller (`doGet`, `include()`, seluruh endpoint API pencarian/filter/pagination backend, transaksi pesanan dengan `LockService`, manajemen menu, autentikasi PIN via `ScriptProperties`, laporan & export CSV).
  2. `setup.gs` — Inisialisasi & *Safe Migration* Google Sheets (idempoten, tidak menimpa data lama, menambahkan kolom baru di paling kanan, mengisi data awal hanya jika sheet baru/kosong, serta inisialisasi PIN default aman di `ScriptProperties` jika belum disetel).
  3. `index.html` — Struktur utama halaman Pelanggan, Modal Simulasi Checkout & Struk Digital, Modal Ulasan, Modal Login PIN Admin, dan Panel Dashboard Admin/Kasir.
  4. `css.html` — Desain sistem Dark Espresso & Caramel Gold, tata letak grid responsif HP & PC, *micro-interactions*, tabel responsif (*fluid table typography*), baris teks utuh tanpa terpotong paksa, dan `@media print` khusus untuk cetak struk.
  5. `js.html` — State management frontend, *Client-Side In-Memory Cache* + *Optimistic UI* & invalidasi cache otomatis saat mutasi, Safe Preview Mode guard (`typeof google !== 'undefined'`), event delegation (`data-id`), validasi input, dan toast/modal kustom (tanpa `alert`/`confirm`).
- **Target Perangkat:** Responsif penuh untuk **Mobile (HP) & Desktop (PC/Laptop)**.

---

### 4. Alur Kerja Aplikasi (User Flow)

#### A. Alur Pelanggan (Storefront & Checkout)
1. Pelanggan membuka Web App → Halaman tampil seketika dengan Hero banner, navigasi cerdas (*navbar* + drawer mobile), dan katalog **Our Popular Drinks** serta **Menu Lengkap** yang dimuat dari backend Google Sheets (via `google.script.run` dengan cache memori lokal).
2. Pelanggan menggunakan pencarian instan atau filter kategori (`Semua`, `Hot Coffee`, `Iced Coffee`, `Non-Coffee`, `Pastry & Snack`) — dieksekusi di backend dengan pagination (`limit` & `offset`).
3. Pelanggan klik tombol `+` pada kartu menu → item masuk ke **Keranjang Belanja** (badge jumlah di navbar terupdate seketika).
4. Pelanggan membuka Drawer Keranjang, mengatur jumlah (`+`/`-`) atau catatan, lalu klik **Lanjut Checkout**.
5. Pada Modal **Simulasi Checkout Lengkap**:
   - Isi Nama Pelanggan & No. WhatsApp/HP.
   - Pilih **Jenis Layanan**:
     * **Dine-In** (wajib isi Nomor Meja),
     * **Takeaway** (ambil langsung di kasir), atau
     * **Delivery** (wajib isi Alamat Pengiriman).
   - Pilih **Metode Pembayaran**:
     * **QRIS** (tampil kode QR simulasi interaktif & tombol konfirmasi sudah bayar),
     * **Tunai** (bayar di kasir / saat pengantaran), atau
     * **Transfer Bank** (tampil nomor rekening simulasi & instruksi).
6. Klik **Konfirmasi Pesanan** → Backend mengunci transaksi (`LockService`), membuat ID Order sekuensial `ORD-YYYYMMDD-XXX`, menyimpan ke sheet `DataPesanan`, menjalankan `SpreadsheetApp.flush()`, dan mengembalikan objek struk lengkap.
7. Modal otomatis beralih ke **Struk Digital Resmi** berisi kode order, rincian item, total Rupiah, metode bayar, status, serta tombol **Cetak Struk**.
8. Di bagian bawah halaman, pelanggan juga dapat menulis **Ulasan** (tersimpan ke `UlasanPelanggan`) atau mendaftar **Newsletter** (tersimpan ke `NewsletterPelanggan`).

#### B. Alur Admin / Kasir (Dashboard Terproteksi PIN)
1. Staff/Pemilik klik ikon **Admin / Kasir** di navbar → Muncul Modal **Verifikasi PIN** (default awal `1234` tersimpan di `ScriptProperties`, dapat diganti dari menu Pengaturan).
2. Setelah PIN valid di backend, Dashboard Admin/Kasir terbuka dengan 4 tab utama dan 4 kartu metrik ringkas dalam Grid 2–4 kolom (tanpa menumpuk vertikal):
   - **Tab Pesanan & Kasir:** Filter status (`Semua`, `Menunggu`, `Diproses`, `Siap`, `Selesai`, `Batal`), cari kode order/nama pelanggan (backend search & pagination), ubah status pesanan 1-klik dengan *Optimistic UI*, serta buka/cetak ulang struk pesanan.
   - **Tab Kelola Menu:** Tambah menu baru (kode otomatis `MNU-YYYYMM-XXX`), edit harga/komposisi/kategori/rating, toggle status `Tersedia`/`Habis`, tandai `Populer`, atau hapus menu.
   - **Tab Laporan Penjualan:** Filter rentang tanggal, ringkasan omzet per metode pembayaran & jenis layanan, serta tombol **Export CSV** untuk mengunduh rekap transaksi.
   - **Tab Ulasan, Newsletter & Pengaturan:** Lihat/moderasi ulasan pelanggan (`Tampil`/`Sembunyikan`), lihat daftar subscriber newsletter, dan ubah informasi toko (Nama Toko, Tagline, No. Rekening/QRIS info, PIN Admin).

---

### 5. Desain Basis Data (Google Sheets)
> **Aturan ZettBOT:** Seluruh nama tab sheet menggunakan **PascalCase tanpa karakter underscore (`_`)**. Pembacaan baris di backend wajib berbasis **indeks array (`COL`)** dan **`getDisplayValues()`**.

#### 1. Sheet `MenuKopi`
| Indeks | Kolom | Tipe Data | Contoh Isi |
| :--- | :--- | :--- | :--- |
| `0` | ID Menu | String (Auto) | `MNU-202612-001` |
| `1` | Nama Menu | String | `Caramel Velvet Cappuccino` |
| `2` | Kategori | String | `Hot Coffee` |
| `3` | Komposisi | String | `20% espresso, 40% steamed milk, 40% milk foam` |
| `4` | Harga | Number (Rp) | `32000` |
| `5` | Rating | Number | `4.9` |
| `6` | Populer | String (`Ya`/`Tidak`) | `Ya` |
| `7` | Status | String (`Tersedia`/`Habis`) | `Tersedia` |
| `8` | URL Gambar | String | `https://...` (opsional, ada fallback SVG elegan) |
| `9` | Diperbarui Pada | String (WIB) | `2026-12-17 17:30:00` |

#### 2. Sheet `DataPesanan`
| Indeks | Kolom | Tipe Data | Contoh Isi |
| :--- | :--- | :--- | :--- |
| `0` | ID Order | String (Auto) | `ORD-20261217-001` |
| `1` | Tanggal Waktu | String (WIB) | `2026-12-17 17:45:12` |
| `2` | Nama Pelanggan | String | `Budi Santoso` |
| `3` | No HP | String | `081234567890` |
| `4` | Jenis Layanan | String | `Dine-In` / `Takeaway` / `Delivery` |
| `5` | Detail Lokasi | String | `Meja 04` / `Ambil di Kasir` / `Jl. Melati No. 12` |
| `6` | Daftar Item JSON | JSON String | `[{"id":"MNU-202612-001","nama":"Cappuccino","qty":2,"harga":32000}]` |
| `7` | Ringkasan Item | String | `Cappuccino (x2), Espresso Latte (x1)` |
| `8` | Total Harga | Number (Rp) | `96000` |
| `9` | Metode Bayar | String | `QRIS` / `Tunai` / `Transfer` |
| `10` | Status Pesanan | String | `Menunggu` / `Diproses` / `Siap` / `Selesai` / `Batal` |
| `11` | Catatan | String | `Less sugar, es terpisah` |

#### 3. Sheet `UlasanPelanggan`
| Indeks | Kolom | Tipe Data | Contoh Isi |
| :--- | :--- | :--- | :--- |
| `0` | ID Ulasan | String (Auto) | `REV-202612-001` |
| `1` | Tanggal Waktu | String (WIB) | `2026-12-17 18:00:00` |
| `2` | Nama Pelanggan | String | `Sarah J.` |
| `3` | Rating Bintang | Number (1-5) | `5` |
| `4` | Komentar | String | `Kopi terbaik yang pernah saya coba, aroma roast-nya sangat nikmat.` |
| `5` | Status Tampil | String (`Tampil`/`Sembunyi`) | `Tampil` |

#### 4. Sheet `NewsletterPelanggan`
| Indeks | Kolom | Tipe Data | Contoh Isi |
| :--- | :--- | :--- | :--- |
| `0` | ID Subscriber | String (Auto) | `SUB-202612-001` |
| `1` | Tanggal Daftar | String (WIB) | `2026-12-17 18:05:00` |
| `2` | Email | String | `pelanggan@email.com` |
| `3` | Status | String | `Aktif` |

#### 5. Sheet `PengaturanToko`
| Indeks | Kolom | Tipe Data | Contoh Isi |
| :--- | :--- | :--- | :--- |
| `0` | Kunci | String | `NAMA_TOKO` |
| `1` | Nilai | String | `Roast & Brew Coffee` |
| `2` | Keterangan | String | `Nama brand yang tampil di header & struk` |

---

### 6. Aturan Validasi & Logika Khusus
1. **Penomoran Sekuensial Anti-Tabrakan (`MAX + 1` + `LockService`):**
   - `ORD-YYYYMMDD-XXX` untuk Pesanan (reset nomor urut per hari berdasarkan angka terbesar yang tercatat di hari berjalan, bukan `rowCount + 1`).
   - `MNU-YYYYMM-XXX`, `REV-YYYYMM-XXX`, `SUB-YYYYMM-XXX` menggunakan `MAX + 1` per bulan berjalan.
   - Seluruh operasi tulis memakai `LockService.getScriptLock().waitLock(10000)` dan diakhiri `SpreadsheetApp.flush()`.
2. **Standar Data & Waktu Bebas Distorsi:**
   - Seluruh baca data menggunakan `range.getDisplayValues()` + pemetaan indeks konstanta `COL`.
   - Timestamp resmi menggunakan `Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss')`.
3. **Search, Filter & Pagination di Backend:**
   - Pengambilan daftar menu, antrean pesanan, ulasan, dan laporan mendukung parameter `{ query, category/status, page, limit }` yang dieksekusi di `code.gs`.
4. **Client-Side In-Memory Cache & Optimistic UI:**
   - Data yang sudah dimuat pada tab/halaman disimpan di cache memori JavaScript klien agar perpindahan tab terasa instan (`0 detik`).
   - Mutasi data (tambah order, update status, edit menu, kirim ulasan) otomatis meng-invalidasi cache modul terkait dan memperbarui UI secara lokal seketika.
5. **Keamanan & Sanitasi:**
   - PIN Admin wajib dibuat sendiri oleh pemilik toko pada aktivasi pertama kali (minimal 6 karakter, menolak pola lemah seperti `123456`/`000000`, tanpa PIN default `1234`), disimpan terenkripsi dengan hash SHA-256 + salt (`ADMIN_PIN_HASH`, `ADMIN_PIN_SALT`) di `PropertiesService.getScriptProperties()`, dan dilindungi rate-limit (5x gagal berturut-turut dikunci 5 menit via `CacheService`).
   - Sanitasi input teks di backend (`sanitizeText_`) mencegah formula injection Google Sheets (`=`, `+`, `-`, `@`), serta `sanitizeMediaValue_` memvalidasi gambar upload/URL (PNG/JPG/WebP terkompresi maks 35 KB, menolak SVG/script) dan XSS escaping di frontend.
   - **Larangan Nested Template Literals:** Seluruh perenderan HTML dinamis di `js.html` menggunakan concatenation atau helper DOM/escape aman tanpa backtick bersarang, serta menggunakan `data-id` event delegation (tanpa inline string pada `onclick`).
   - **Safe Preview Mode:** Setiap pemanggilan `google.script.run` dicek ketersediaannya agar tidak melempar `ReferenceError` di luar iframe GAS.
   - **Anti-Button Deadlock:** Setiap aksi async wajib memakai `.withFailureHandler()` untuk mengaktifkan kembali tombol yang di-disable dan memunculkan toast error.

---

### 7. Rencana Antarmuka (UI Components)
- **Header Navigasi:** Brand `ROAST & BREW`, tautan bagian halaman, tombol Cari, tombol Keranjang dengan counter badge, CTA `Pesan Sekarang`, tombol masuk `Admin/Kasir`, serta drawer menu khusus HP.
- **Hero Section:** Tagline premium, judul serif kontras tinggi dua warna, deskripsi singkat, CTA `Jelajahi Menu`, dan visual cangkir kopi + biji kopi artistik.
- **Bagian Menu Populer & Katalog Penuh:** Search input, filter kategori pill, grid kartu menu (gambar/ilustrasi kopi, badge rating `★`, nama, komposisi, harga `Rp`, tombol `+` emas), serta tombol "Muat Lebih Banyak" (pagination backend).
- **Bagian Keunggulan (4 Pilar):** 4 kartu ringkas dengan ikon SVG garis tipis (`Biji Kopi Premium`, `Suasana Nyaman`, `Racikan Personal`, `Barista Profesional`).
- **Bagian Tentang Kami + Statistik:** Foto/ilustrasi barista, narasi brand, dan 4 kartu angka statistik (`10+`, `25+`, `50K+`, `4.9`).
- **Bagian Ulasan Pelanggan:** Grid kartu ulasan berbintang + modal form "Tulis Ulasan".
- **Banner CTA & Footer:** Banner ajakan pesan kopi, tautan cepat, dan form input **Newsletter** yang terhubung ke Google Sheets.
- **Drawer Keranjang & Modal Checkout + Struk:** Alur belanja lengkap dari keranjang hingga cetak struk digital.
- **Overlay / Panel Dashboard Admin & Kasir:** Modal login PIN + tampilan admin dengan 4 kartu metrik grid, tabel responsif antrean pesanan, CRUD menu, laporan & export CSV, serta pengaturan toko.

---

### 8. Kriteria Pengujian (Checklist Verifikasi Pengguna)
- [ ] Menjalankan `setupDatabase()` di `setup.gs` berhasil membuat 5 tab sheet tanpa underscore dan mengisi data awal tanpa error; jika dijalankan ulang kedua kali, data tidak terduplikasi/terhapus.
- [ ] Halaman Pelanggan tampil rapi di layar HP maupun Laptop dengan tema gelap-emas elegan dan ikon SVG tajam tanpa teks terpotong.
- [ ] Pencarian & filter kategori menu bekerja responsif dan memuat data langsung dari Google Sheets.
- [ ] Menambah kopi ke keranjang, mengisi Checkout (Dine-In/Takeaway/Delivery + QRIS/Tunai/Transfer), dan konfirmasi pesanan berhasil mencatat baris baru di sheet `DataPesanan` dengan ID `ORD-YYYYMMDD-XXX` dan menampilkan Struk Digital yang bisa dicetak.
- [ ] Mengirim Ulasan dan mendaftar Newsletter tersimpan ke sheet `UlasanPelanggan` dan `NewsletterPelanggan`.
- [ ] Membuka Dashboard Admin pada instalasi baru memunculkan form **Aktivasi PIN Admin Pertama Kali** (minimal 6 karakter, tanpa PIN bawaan `1234`), lalu setelah aktif menampilkan metrik penjualan, antrean pesanan, CRUD menu + upload foto, pengaturan White Label, dan export CSV.

---

## ZONA BAWAH: MASTER CONTEXT & LOGIKA SISTEM TERKINI (LIVING CONTEXT)

### Status Arsitektur & Lingkungan Aktif
- **Mode:** Produk komersial **LORVYN UNIVERSAL F&B ENGINE** (*LORVYN DIGITAL*), berbasis arsitektur Hybrid Google Apps Script (`code.gs`, `setup.gs`, `index.html`, `css.html`, `js.html`) + Paket PWA Siap APK (`pwa/index.html`, `pwa/client-config.js`, `pwa/client-setup.html`, `pwa/manifest.json`, `pwa/sw.js`, `pwa/app-config.js`, `pwa/.well-known/assetlinks.json`, `pwa/vercel.json`, `pwa/icons/*`, `build-pwa.ps1`) + SOP Instalasi Klien (`CLIENT-SETUP-GUIDE.md`)
- **Database:** Google Sheets terpisah per pelanggan (7 Tab: `MenuKopi`, `DataPesanan`, `UlasanPelanggan`, `NewsletterPelanggan`, `PengaturanToko`, `PromoKopi`, `AkunAdmin`)
- **Target Tampilan:** Responsif Mobile & Desktop + Android TWA APK Standalone (Tanpa URL Bar)
- **Status Implementasi:** Tahap Universal White-Label Multi-Bisnis (`client-config.js` + `/client-setup.html`), pembersihan root & script `build-pwa.ps1`, perbaikan total error Screenshot & delay PIN login (1-langkah `loginAdminAndLoadOverview` + fallback v4), diferensiasi visual **Signature Video Spotlight (`Our Signature`)** vs **Café Menu Board 2-Kolom (`Katalog Lengkap`)**, medali stempel emas eksklusif, badge *Best Seller*, auto-polling Kasir 20 detik + alert suara ding + badge antrean, serta tombol 1-klik **Kirim Order ke WA Toko** telah diterapkan & siap diverifikasi.

### Skema Kolom Database Terkini yang Sedang Berjalan
- `MenuKopi`: `[0] ID Menu | [1] Nama Menu | [2] Kategori | [3] Komposisi | [4] Harga | [5] Rating | [6] Populer | [7] Status | [8] URL Gambar | [9] Diperbarui Pada`
- `DataPesanan`: `[0] ID Order | [1] Tanggal Waktu | [2] Nama Pelanggan | [3] No HP | [4] Jenis Layanan | [5] Detail Lokasi | [6] Daftar Item JSON | [7] Ringkasan Item | [8] Total Harga | [9] Metode Bayar | [10] Status Pesanan | [11] Catatan | [12] Kode Promo | [13] Diskon | [14] Status Bayar | [15] Ref Pembayaran`
- `UlasanPelanggan`: `[0] ID Ulasan | [1] Tanggal Waktu | [2] Nama Pelanggan | [3] Rating Bintang | [4] Komentar | [5] Status Tampil`
- `NewsletterPelanggan`: `[0] ID Subscriber | [1] Tanggal Daftar | [2] Email | [3] Status`
- `PengaturanToko`: `[0] Kunci | [1] Nilai | [2] Keterangan`
- `PromoKopi`: `[0] ID Promo | [1] Kode Promo | [2] Judul Kampanye | [3] Tipe Diskon | [4] Nilai Diskon | [5] Min Belanja | [6] Kuota | [7] Terpakai | [8] Status`

### Logika Bisnis & Formula Hitung yang Berlaku Saat Ini
- **Format Mata Uang & Rating:** Rupiah Indonesia (`Rp`) + normalisasi angka desimal lokal (`parseNumberSafe_()` & `parseRatingSafe_()` menjaga rating akurat di rentang `1.0 – 5.0` meskipun locale Google Sheets memakai koma `"4,9"`).
- **Auto ID:** `ORD-YYYYMMDD-XXX`, `MNU-YYYYMM-XXX`, `REV-YYYYMM-XXX`, `SUB-YYYYMM-XXX`, `PRM-YYYYMM-XXX` via `MAX + 1` & `LockService`.
- **Perhitungan Subtotal, Varian, Promo & Total Order:** Dihitung ulang dan divalidasi di backend `code.gs` berdasarkan harga resmi `MenuKopi`, surcharge varian (`Size`: `Small/Regular +0`, `Medium +3.000`, `Large +6.000`; `Add-On`: `Standar +0`, `Extra Shot +6.000`, `Oat Milk +7.000`), serta validasi kode promo `PromoKopi` (kuota, status aktif, minimum belanja) sebelum mencetak Struk Digital.
- **Keamanan Admin:** Tidak ada fallback PIN `1234`. Saat pertama kali buka Dashboard Admin, `getAdminSecurityStatus()` & `setupInitialAdminPin()` mewajibkan pembuatan PIN minimal 6 karakter non-lemah. PIN disimpan sebagai `ADMIN_PIN_HASH` (SHA-256) + `ADMIN_PIN_SALT` di `ScriptProperties` dan dilindungi rate-limit (5x gagal -> kunci 5 menit via `CacheService`).
- **Sistem White Label Brand & Upload Media:** Pemilik toko dapat mengubah `NAMA_TOKO`, `BRAND_SUBTITLE`, `LOGO_URL` (unggah file terkompresi < 35 KB atau URL `https://`), `WARNA_UTAMA`, `WARNA_AKSEN`, `WARNA_LATAR` (via preset maupun *Color Picker* yang memicu CSS variables real-time), `JAM_OPERASIONAL`, statistik beranda, foto produk (upload Canvas auto-compress < 35 KB atau URL), WhatsApp, alamat, rekening transfer, dan sosmed langsung dari Dashboard Admin tanpa edit kode. Setiap pembeli memakai database Google Sheets, GAS `/exec`, dan deploy Netlify sendiri.
- **Link Promosi, Sosial Media & Studio Video:** `doGet(e)` membaca parameter `?promo=` & `?ref=` untuk mengaktifkan banner promo dan auto-diskon saat Checkout; tautan sosmed (`SOSMED_IG`, `SOSMED_TIKTOK`, `SOSMED_FB`, `SOSMED_YT`) tampil dinamis di Hero & Footer; serta *Promo Video Studio* (Canvas + `MediaRecorder` `.webm` rasio 9:16 & 16:9) tersedia di Tab Admin `Link & Promo` maupun file lokal `promo-video.html`.
- **Sistem Pembayaran QRIS Real & Live Order Tracker:** Mendukung `QRIS_PAYLOAD` EMVCo (`000201...` yang otomatis menyisipkan nominal persis di Tag `54` + menghitung CRC16-CCITT) dan `QRIS_IMAGE_URL` (unggah foto QRIS merchant). Pesanan cashless berkonfirmasi pelanggan masuk dengan status aktif `Verifikasi Bayar` / `Konfirmasi Terkirim` (dilacak via `getOrderStatusPublic` & stepper 4-tahap + auto-polling 10 detik + bar mengambang), lalu kasir menekan 1-klik **"Terima & Racik"** untuk mengubah status menjadi `Diproses` / `Lunas`.
- **Aset Foto Real, Cozy Lounge, Story Reel & Tools Interaktif:** Logo *Monogram Crest* SVG dinamis + support *override* `LOGO_URL`; modal entry menu dua-tab dengan Dropzone JPG auto-compress (tanpa teks base64 mentah); upload JPG langsung untuk foto lounge & hero (`FOTO_INTERIOR`, `FOTO_LOUNGE_2`, `FOTO_LOUNGE_3`, `FOTO_BG_HERO`, `FOTO_HERO`, `FOTO_ABOUT`, `FOTO_CTA`); *Cozy Lounge* 3 zona + *Interactive Story Reel* 5-chapter dengan progress bar; *Floating Mobile Cart Bar*; serta **Admin Kelola Menu** dengan Thumbnail, Search/Filter, Quick Toggle `Tersedia`/`Habis`, Duplikat, dan Generator Deep-Link `?menu=`.

### Log Pembaruan Resmi
- **2026-12-17:** Penyusunan blueprint awal `prd.md` versi 1.0 sesuai hasil wawancara penemuan produk ZettBOT.
- **2026-12-17:** Implementasi penuh 5 berkas modular GAS (`setup.gs`, `code.gs`, `index.html`, `css.html`, `js.html`) mencakup Storefront, Keranjang, Simulasi Checkout (Dine-In/Takeaway/Delivery + QRIS/Tunai/Transfer), Struk Digital Siap Cetak, Ulasan, Newsletter, dan Dashboard Admin/Kasir terproteksi PIN.
- **2026-12-17:** Revisi visual menggunakan referensi foto real penyajian kopi & pastry pada Hero, Tentang Kami, Banner CTA, serta 8 item menu `MenuKopi` lengkap dengan *Safe Migration* di `setup.gs`, opsi edit URL foto di Pengaturan Admin, dan *graceful SVG fallback*.
- **2026-12-17:** Peningkatan estetika eksklusif: Logo *Artisan Crest* SVG emas, tipografi editorial `Cormorant Garamond` + *gold foil gradient*, serta penyeragaman nuansa foto menu melalui *Dark Luxury Studio Color-Grading & Espresso Vignette*.
- **2026-12-17:** Penambahan **Modal Detail Visual & Kustomisasi Menu (*Make It Yours*)** saat memilih kartu menu (foto besar sajian, penjelasan rasa, pilihan Ukuran/Gula/Add-On, stepper jumlah), validasi harga varian di `code.gs`, pemisahan varian pada Keranjang, serta penambahan `Classic Artisanal Americano` secara *Safe Migration* di `setup.gs`.
- **2026-12-17:** Transformasi tampilan editorial *Dark Espresso & Warm Parchment* + penambahan **Background Atmosferik Hero (`FOTO_BG_HERO`) & Ambient Backdrop**, stempel melingkar *Made With Love*, pita *Warm Parchment* 4 pilar, *Signature Carousel* (`<` `>`), *Our Philosophy* dengan *organic pebble mask*, modal *Kisah Kami*, sistem **Favorit (`♡`)**, serta penyempurnaan *Tap-to-Detail* dengan ukuran `Small/Medium/Large` & 5 bintang visual.
- **2026-12-17:** Perbaikan scroll pop-up detail menu (`overflow-y: auto` + `modal-open` body lock) dan normalisasi parsing rating (`49.0` → `4.9`); penambahan *Interactive Showcase Switcher* (4 thumbnail), *Café Ambience & Brew Reel*, integrasi Sosial Media (Hero & Footer), sistem **Link Promosi Siap Jual** (`PromoKopi`, `?promo=`, Generator Link, QR Code & WhatsApp Share), serta **Studio Video Promosi Sosmed** (`.webm` 9:16 & 16:9) di Tab Admin `Link & Promo` dan berkas mandiri `promo-video.html`.
- **2026-12-17:** Konversi ke arsitektur **Hybrid PWA + GAS JSON API** agar siap dikemas menjadi APK Android via PWABuilder tanpa URL bar: penambahan router `doPost`/`doGet` JSON API di `code.gs`, adapter `fetch()` & registrasi Service Worker di `js.html`, pembaruan logo & ikon eksklusif coffee shop (`pwa/icons/icon-512.png`, `icon-192.png`, `apple-touch-icon.png` + emblem navbar/footer/struk), folder siap hosting `pwa/` (`manifest.json` standalone, `sw.js`, `.well-known/assetlinks.json`, `vercel.json`, `app-config.js`, `index.html`), serta panduan `PWA-DEPLOY-GUIDE.md`.
- **2026-12-17:** Optimasi deteksi PWABuilder khusus Netlify & Vercel: path absolut root (`/`, `/manifest.json`, `/sw.js`, `/icons/*`), registrasi `sw.js` langsung di `<head>`, pre-cache ringan anti-timeout pada `sw.js`, serta penambahan `pwa/_headers`, `pwa/netlify.toml`, dan `Access-Control-Allow-Origin: *` pada `pwa/vercel.json`.
- **2026-12-17:** Implementasi **LORVYN COFFEE — White Label Edition (Step 6–8)**: penghapusan total PIN default `1234` + aktivasi PIN awal wajib (min. 6 karakter, SHA-256 + salt, rate-limit 5x gagal -> kunci 5 menit); penambahan `LOGO_URL`, `BRAND_SUBTITLE`, `WARNA_UTAMA`, `WARNA_AKSEN`, `WARNA_LATAR`, `JAM_OPERASIONAL`, dan statistik di `PengaturanToko`; *Theme Preset & Color Picker* CSS real-time; *Canvas Auto-Compress Upload* untuk Logo Toko & Foto Produk; optimasi responsivitas sentuh mobile; rebuild bundel `pwa/index.html` (manifest sebelum font & *deferred storefront fetch* agar bebas timeout PWABuilder); serta penyusunan `CLIENT-SETUP-GUIDE.md` untuk serah terima paket instalasi terpisah per pembeli.
- **2026-12-18:** Penyempurnaan UI/UX & Alur Pembayaran Real: desain ulang Logo *Monogram Crest* SVG eksklusif (inisial dinamis); pembaruan form entry menu ke Dropzone Upload JPG dual-tab tanpa string base64 mentah + upload JPG foto Lounge/Hero; penambahan **Cozy Lounge (3 sudut suasana)** + **Interactive 5-Chapter Story Reel**; pengaktifan **QRIS Real** (generator nominal EMVCo Tag-54 + CRC16 atau upload foto QRIS Merchant); **Live Order Tracker 4-Tahap** + auto-polling 10 detik + bar mengambang di HP (`#activeOrderTrackerBar`, `#mobileCartBar`); serta upgrade Admin Menu (Thumbnail, Search/Filter, Quick Toggle `Tersedia`/`Habis`, Duplikat, 1-Klik `Terima & Racik`, dan Deep-Link `?menu=`).
- **2026-12-18 (Update Live Sync & QRIS Admin):** Perbaikan render foto JPG unggahan (`data:image/...`) di kartu menu & pop-up detail lewat `isValidMediaSource()`; penambahan tab khusus Admin **QRIS & Pembayaran** (`#tabQris`) beserta **Generator Kode QRIS Tagihan** & modal **Kode QRIS** per pesanan (`#qrisOrderModal`); kenaikan muatan awal katalog live (`limit: 12`); sinkronisasi keranjang otomatis (`syncCartWithLiveMenus()`); serta penyelarasan **Struk Mode Admin vs Mode Pelanggan** termasuk fallback `ringkasanItem` untuk data order lama di Google Sheets.
- **2026-12-18 (Fix Batas Gambar 48.5 KB, QRIS Background Putih & Guard GAS Deployment v4):** Diagnosa root cause foto menu terpotong 300 karakter & kegagalan simpan QRIS karena endpoint GAS `/exec` masih menjalankan deployment versi lama; menaikkan batas `sanitizeMediaValue_` di `code.gs` menjadi `48500` karakter (aman di bawah limit sel 50.000 Google Sheets); menambahkan kompresi adaptif multi-tahap (`compressImageFileToDataUrl` hingga `<= 46500` karakter) serta latar belakang `#FFFFFF` otomatis pada unggahan QRIS PNG transparan (`setQrisImageFile`); menambahkan pendeteksi foto terpotong (`isTruncatedDataUrl`, badge `ERR` di tabel Admin & pop-up Edit Menu); serta menambahkan penanda versi API `2026.12.18-v4` dan banner peringatan `#adminBackendMismatchBanner` apabila backend Google Apps Script belum di-deploy ulang ke versi terbaru.
- **2026-12-18 (Fix Showcase Broken Image, Android File Mime, Validasi QRIS EMVCo, SW v3 & Penguji Endpoint GAS):** Menambahkan guard `isValidMediaSource` di `renderShowcaseSection()` agar foto menu `<= 450` char tidak tampil rusak di Hero Showcase; pembersihan otomatis data `data:image/` terpotong pada `sanitizeMediaValue_` dan quick-toggle menu; fallback ekstensi file gambar untuk browser Android/WebView; validasi pesan jelas saat String Payload QRIS tidak diawali `000201`; bump Service Worker ke `roast-brew-pwa-v3` dengan `cache: 'no-store'` pada navigasi; serta tombol **Tes Versi Server** & input **Simpan & Uji URL `/exec` Baru** (`localStorage` override prioritas pertama) langsung di `#adminBackendMismatchBanner`.
- **2026-12-18 (Wallpaper & Logo Baru, Penyempurnaan UI/UX, 20 Menu Rekomendasi & Kustomisasi Adaptif):** Mengintegrasikan 7 aset resmi folder `Wallpaper/` menjadi logo medali default & ikon PWA/APK (`logo-coffee-shop.jpg`), backdrop Hero (`hero-barista-brew.jpg` + `hero-latte-croissant.jpg`), ambient wallpaper, dan 3 sudut Cozy Lounge (`lounge-dark-amber.jpg`, `lounge-bar-counter.jpg`, `lounge-velvet-sofa.jpg`); memperbarui tombol Hero (`Jelajahi Menu` berikon kopi, `Kisah Kami`, dan pill `Live Menu`), CTA Banner (latar suasana cafe & aksi promo), dan kartu statistik *Our Philosophy* berproporsi seragam; memperbarui katalog menjadi **20 menu rekomendasi utama** dalam 5 kategori simetris (4 item per kategori: `Coffee Based`, `Signature Iced`, `Non-Coffee`, `Tea & Refresher`, `Food & Snack`) beserta filter berikon SVG, petunjuk interaktif kartu `Ketuk untuk Racik`, serta tombol Admin `Terapkan 20 Menu Rekomendasi` (`syncRecommendedMenus`); dan merombak pop-up `#menuDetailModal` dengan tata letak 1-baris lapang anti-dempet serta opsi adaptif sesuai kategori menu (penyelarasan biaya kategori di `createOrder()` dan bump versi backend `2026.12.18-v5` + `roast-brew-pwa-v4`).
- **2026-12-18 (Universal Client Setup, Diferensiasi Section, Fix Error Screenshot & Zero-Lag Admin PIN):** Menambahkan mesin konfigurasi **Universal White-Label (`pwa/client-config.js` & `/client-setup.html`)** dengan 5 preset multi-bisnis (*Coffee Shop, Restoran, Tea & Boba, Bakery, Franchise*) serta kategori + customizer dinamis tanpa menyentuh kode inti; membersihkan root project (`Coffe Shop Project.zip`, `pwa/netlify.toml`, `pwa/_headers`, `promo-video.html`) dan menambahkan `build-pwa.ps1`; memperbaiki zero-lag input PIN & login 1-langkah (`loginAdminAndLoadOverview`) lengkap dengan fallback `v4` (`Endpoint API tidak dikenal` teratasi lewat `syncRecommendedMenusFallbackViaSaveMenu`); memperbaiki navigasi topbar dari dalam Admin View & menghilangkan tombol `Duplikat`/`Link` pada tabel menu; memperbarui stempel medali emas **ROAST & BREW • ARTISAN RESERVE •**; membedakan visual **Signature Video Spotlight (`Our Signature`)** vs **Uniform Café Menu Card Grid (`Katalog Lengkap`)**; serta menambahkan **Best Seller ribbon**, **Auto-polling Antrean Kasir 20 detik + alert suara ding + badge jumlah**, dan **1-klik Kirim Order ke WA Toko**.
- **2026-12-18 (Penyeragaman Font, Kartu Menu Modern Seragam, Pop-up Bebas Scroll & Uji Universal Client 1-Klik):** Menyeragamkan seluruh tipografi web app ke **`Plus Jakarta Sans`** untuk konsistensi proporsi & keterbacaan di semua halaman/modal; merombak grid `Katalog Lengkap` menjadi kartu 4-kolom seragam dengan foto `4:3` jernih cerah alami, judul & harga 1 baris, deskripsi 2 baris rapi, pilihan **Size cepat**, stepper `[- 1 +]`, dan tombol `+ Keranjang` langsung di kartu; menyinkronkan CSS `Our Signature` (`16:10` spotlight + kartu editorial 2-kolom); memadatkan `#menuDetailModal` (`detail-top-stage: 155px`, opsi rapat) dan `#menuFormModal` (grid multi-kolom rapat anti-scrollbar); menyempurnakan `/client-setup.html` dengan alur 3 langkah, **Editor Kategori Visual**, dan tombol **Simpan & Uji Langsung di Web App (`/?clientPreview=1`)** beserta bar `#clientPreviewBar` (`Reset ke Default`); serta bump Service Worker ke `roast-brew-pwa-v7`.
- **2026-12-18 (Global Edition ID/EN + USD, Online Pay, Tab Grafik & Analitik, Login User ID + PIN, Notif Habis, Marking Delivery, Live Refresh 10 dtk, Backup Master & Katalog Jualan):** Menambahkan switcher **`ID | EN`** & **`Rp | $`** dengan konversi harga otomatis `IDR ↔ USD` berbasis `KURS_USD` (default `16000`, misal `Rp 18.400 → $1.15`) di seluruh halaman/struk/grafik; menambahkan metode pembayaran global fleksibel **`Online Pay`** (`GLOBAL_PAY_LINK` & `GLOBAL_PAY_LABEL` untuk Mayar.id, Lynk.id, Midtrans, Wise, PayPal/Stripe); menambahkan tab Admin **`Grafik & Analitik`** (`#tabAnalytics` — Tren Omzet Harian Canvas, Top 8 Menu Terlaris, & Distribusi Layanan/Pembayaran); menghilangkan tombol `Setup Client Baru` dari header Dashboard Admin; memperbarui login Admin menjadi **`User ID` + `Password / PIN`** (default User ID `admin` untuk akun eksisting); menambahkan penanda & toast notifikasi **Produk Habis (`HABIS`/`SOLD OUT`)**, marking **`DELIVERY • ANTAR KE RUMAH`** (+ tahap 4 Live Tracker `4. Diantar`), serta tombol **`Refresh Pesanan`** + auto-polling 10 detik + highlight baris baru; membuat `PRICING-SALES-CATALOG.md` (Lokal IDR & Global USD) dan arsip bersih `backup-master/RoastBrew-Master-Backup-20261218.zip`; serta bump Service Worker ke `roast-brew-pwa-v9`.
- **2026-12-18 (Full ID↔EN, 2-Way AkunAdmin Sheets Sync, Editorial Coffee Typography, Seragam 4:3 Angle Foto Menu, Full-CMS Sheets + BG Menu + Ken Burns Reel, Rating Bintang Interaktif + Panel Komposisi + Request Pelanggan, Logo Emblem Tajam & Profil Coffee Shop):** Menyempurnakan translasi penuh `ID ↔ EN` di seluruh storefront, modal, keranjang & checkout; menambahkan tab `AkunAdmin` di Google Sheets dengan sinkronisasi 2 arah (`code.gs` + `setup.gs`); menerapkan tipografi editorial coffee shop (`Playfair Display` + `Dancing Script` + `Oswald` + `Plus Jakarta Sans`); menyeragamkan crop 4:3 & sudut pandang 20 foto menu (`w=720&h=540&fit=crop&crop=center`); menambahkan latar atmosferik `#menuSection` (`FOTO_BG_MENU`), Full-CMS `PengaturanToko` (Hero, Signature, Katalog, Philosophy, Lounge, CTA), dan efek gerakan **Ken Burns** + progress bar pada Signature Reel; mengaktifkan **Rating Bintang 1–5 Interaktif** per menu (`rateMenu`), memisahkan komposisi ke panel `<details>` terpisah di pop-up, dan menambahkan kolom **Request / Catatan Khusus** per item; mengganti logo default ke emblem SVG *rounded-square* 48px yang tajam (Cangkir Kopi + Uap + Biji Kopi); menambahkan kartu **Profil Coffee Shop** (`#aboutProfileCard`) yang dapat diedit dari Sheets; serta bump Service Worker ke `roast-brew-pwa-v10`.
- **2026-12-18 (Foto Menu 100% Utuh Studio Framing, Pop-up Toggle Sub-Menu, Signature Editorial "Glacé", Mobile Anti-Geser Kiri-Kanan + Fluid Motion & Full 100% ID↔EN User + Admin):** Mengubah framing foto pada Papan Menu, Pop-up Detail (`230px`), dan Signature Showcase ke `object-fit: contain` berlatar studio spotlight agar gelas tinggi & cangkir tampil 100% utuh tanpa terpotong; menambahkan **Segmented Sub-Menu Toggle** (`Racik Pesanan` vs `Info, Rating & Request`) pada `#menuDetailModal` agar bebas tumpuk & bebas scroll panjang; merombak `#popularSection` menjadi **Panggung Editorial 3-Kolom "Glacé"** dengan tipografi watermark raksasa, visual produk tengah melayang utuh, dan selector 4 thumbnail berbingkai emas; mengunci **Zero Horizontal Overflow** (`overflow-x: clip; touch-action: pan-y`) + grid kartu 2-kolom presisi mobile + *scroll-reveal*, *cart bump*, & *sheet slide-up*; memperluas **Full 100% `ID ↔ EN`** ke seluruh halaman User, seluruh Dashboard Admin (KPI, 7 tab, tabel, tombol, status), serta *Smart Content Translator* (`trDynamicText`) untuk deskripsi 20 menu & fasilitas toko; serta bump Service Worker ke `roast-brew-pwa-v11`.
- **2026-12-18 (Foto Penuh Edge-to-Edge Anti-Kotak, Fix Story Reel & "Icepresso", Automatic Bilingual DOM Engine 100% User+Admin & Mobile Bottom Navigation Bar):** Menghilangkan pillarbox/kotak gelap di sekitar foto menu, Signature Glacé (`3:4` portrait penuh), dan pop-up detail (`260px` penuh `object-fit: cover; object-position: center 42%`); melonggarkan tipografi pop-up; menyamakan tinggi kartu Cozy Lounge & Story Reel; memperbaiki batas kata `trDynamicText` (anti-`Icepresso`); menambahkan **Automatic Bilingual DOM Engine (`translateDomTreeByMode`)** untuk menerjemahkan 100% seluruh 7 tab Dashboard Admin (termasuk KPI currency, Analytics, QRIS, Promos, Reports & Settings), customizer pop-up + harga varian dinamis `$`/`Rp`, 4 Jaminan Layanan, Cozy Lounge, Story Reel, Testimoni, dan Footer; merapikan upper header mobile anti-potong; menambahkan **Bottom Navigation Bar khusus Mobile (`#mobileBottomNav`)** + kategori sticky + kartu menu 2-kolom presisi; serta bump Service Worker ke `roast-brew-pwa-v12`.
- **2026-12-18 (Pembersihan & Restrukturisasi Paket Google Drive — Opsi 1):** Menghapus seluruh folder placeholder `Video-Tutorial` dari Paket 1, 2, dan 3 beserta rujukannya di file panduan `.txt`; merakit ulang arsip source code bersih (`03-Source-Code-LORVYN-Coffee-Shop.zip` / `04-Source-Code-LORVYN-Coffee-Shop.zip`, 1.047 KB, hanya berisi 22 file produksi inti dalam struktur `backend-gas/` + `frontend-pwa/`, bebas kebocoran `pwa/.env.local`, bebas folder `Wallpaper/` duplikat, dan bebas dokumen internal `prd.md`/`revisi.md`/`PRICING-SALES-CATALOG.md`); menyertakan ZIP source code bersih ke ketiga paket distribusi; serta membangun ulang `PAKET-1-STARTER-SIAP-UPLOAD-LYNKID.zip`, `PAKET-2-BUSINESS-TERIMA-BERES.zip`, dan `PAKET-3-PREMIUM-DOMAIN-DAN-APK.zip`.
- **2026-12-18 (Backup Data Pribadi Lengkap, Placeholder Kosong Khusus Client & Sinkronisasi 3 PDF Panduan):** Membuat arsip backup pribadi lengkap (`backup-master/LORVYN-Backup-Pribadi-Lengkap-20261218.zip`, 6,65 MB) + `backup-master/CATATAN-KONFIGURASI-PRIBADI.txt` tanpa menyentuh workspace demo live; mengisolasi penuh paket ZIP client dengan placeholder kosong (`gasApiUrl: ''`, `brand.*: ''`, nol fallback GAS pribadi di `app-config.js`, aset relatif `/assets/wallpaper/...` di PWA, serta placeholder `DOMAIN-WEB-ANDA.vercel.app` di GAS — terverifikasi 0 kebocoran data pribadi); merender ulang 3 PDF panduan (`01-Panduan-Paket-Starter-Template-Mandiri.pdf`, `02-Panduan-Paket-Business-Terima-Beres.pdf`, `03-Panduan-Paket-Premium-Full-Domain-APK.pdf`) agar 100% sinkron dengan struktur `backend-gas/` + `frontend-pwa/` tanpa perintah PowerShell `build-pwa.ps1`; serta membangun ulang seluruh ZIP distribusi.
- **2026-12-19 (Penambahan Slot Link Google Drive di File Panduan `.txt` Tiap Paket — Opsi A):** Menambahkan bagian resmi Link Google Drive (placeholder siap isi) di `00-PANDUAN-UPLOAD-KE-GOOGLE-DRIVE.txt`, `00-BACA-SAYA-TERLEBIH-DAHULU.txt`, `00-AKSES-RESMI-KLIEN.txt`, dan `00-AKSES-RESMI-KLIEN-PREMIUM.txt` serta membangun ulang `PAKET-1`, `PAKET-2`, dan `PAKET-3` (upload otomatis via `gdrive` CLI sempat tertahan kuota global `403 RATE_LIMIT_EXCEEDED`).
- **2026-12-19 (Kosongkan Total Data Master di Seluruh Paket Google Drive):** Mengosongkan 100% data master/dummy pada `backend-gas/setup.gs` (`setupDatabase()` hanya membuat 7 tab + header kolom; `MenuKopi`, `DataPesanan`, `UlasanPelanggan`, `PromoKopi`, `NewsletterPelanggan`, `AkunAdmin` kosong 0 baris; seluruh nilai identitas/kontak/rekening/sosmed di `PengaturanToko` dikosongkan kecuali warna hex & `KURS_USD: '16000'`), mengosongkan fallback master di `backend-gas/code.gs` (`getSettingsMap_()`), menetralkan `frontend-pwa/manifest.json` (`My Coffee Shop`), lulus syntax check Node.js & audit **0 temuan data master**, serta membangun ulang ketiga paket distribusi tanpa menyentuh workspace master pribadi dan `backup-master/`.
- **2026-12-19 (Modal Admin 2-Tab Masuk/Daftar Baru, Toggle Lihat Password & Lupa Password Aman via OTP Gmail Pemilik):** Menambahkan menu 2 tab (`Masuk` & `Daftar Baru`) + badge status toko baru + tombol SVG lihat/sembunyikan password + panel `Lupa Password / PIN?` pada `#pinModal` (`index.html`, `css.html`, `js.html`); menambahkan 2 endpoint backend di `code.gs` (`requestAdminPasswordReset` dengan OTP 6 digit berlaku 10 menit ke Gmail pemilik via `MailApp` + rate-limit 60 detik, dan `confirmAdminPasswordReset` dengan verifikasi OTP sekali pakai & buka blokir rate-limit); menyertakan panduan fallback reset cepat via Google Sheets tab `AkunAdmin`; merakit ulang `pwa/index.html` via `build-pwa.ps1` (lulus syntax check); bump Service Worker ke `roast-brew-pwa-v13` & deploy live production ke `https://lorvyn-coffeshop.vercel.app`; memperbarui arsip `backup-master/LORVYN-Backup-Pribadi-Lengkap-20261218.zip`; serta menyinkronkan ke seluruh 3 paket `paket-google-drive/` (tetap 0 data master).
