# LORVYN UNIVERSAL F&B ENGINE — Playbook Operasional Setup per Paket Pembelian (Penjual vs Pembeli)

> **SOP Resmi LORVYN DIGITAL** — Panduan super rinci dari detik pembeli melakukan pembayaran hingga pembeli menerima produk siap pakai, dipisahkan jelas untuk **Paket 1 (Template Mandiri)**, **Paket 2 (Business — Terima Beres)**, dan **Paket 3 (Premium — Domain + Android APK + Kit Promo)**.
>
> **Prinsip Keamanan & Bisnis:**
> - **1 Klien = 1 Website Live + 1 Database Google Sheets Pribadi + 1 Backend Apps Script (`/exec`) + 1 Akun Admin (`User ID` & `Password/PIN`)**.
> - **Source Code Master tetap Anda pegang 100%** (khusus Paket 2 & 3, klien hanya menerima Web App live, akses Admin, dan kepemilikan database Google Sheets miliknya).

---

## Ringkasan Perbandingan 3 Paket Penjualan

| Aspek | Paket 1: Template Mandiri (Starter) | Paket 2: Business (Terima Beres) | Paket 3: Premium (Full + Domain + APK) |
| :--- | :--- | :--- | :--- |
| **Harga Lokal / Global** | Rp150.000 – Rp200.000 / \$19 – \$29 | Rp499.000 / \$79 | Rp999.000+ / \$149+ |
| **Platform Jual** | Lynk.id / Gumroad (Otomatis) | Lynk.id / WhatsApp (Done-For-You) | Lynk.id / WhatsApp (Done-For-You) |
| **Kerja Penjual per Order** | **0 menit** (setup produk sekali di awal) | **±20 menit** (setup penuh untuk klien) | **±35 menit** (setup + domain + APK + promo) |
| **Yang Diterima Pembeli** | File ZIP bersih + Panduan Instalasi PDF | Link Web Live + Sheets Pribadi + Akun Admin + 20 Menu + QRIS | Semua Paket 2 + Custom Domain + File `.apk` (tanpa URL bar) + Video & QR Promo |
| **Batasan / Tidak Termasuk** | Tanpa jasa install, tanpa domain, tanpa APK | Tanpa custom domain `.com`/`.id` & tanpa APK | Termasuk lengkap (opsional add-on tambah cabang) |

---

# PAKET 1 — TEMPLATE MANDIRI (STARTER: Rp150.000 – Rp200.000)

Cocok untuk pembeli yang melek teknologi / pemilik usaha hemat budget yang ingin memasang sendiri. **Penjual hanya bekerja 1x di awal**, lalu setiap penjualan berjalan 100% otomatis.

## A. Apa yang Dilakukan PENJUAL (Cukup 1 Kali di Awal)
1. **Siapkan File ZIP Bersih (Master Produk Jualan):**
   - Ambil file backup bersih: `backup-master/RoastBrew-Master-Backup-20261218.zip`.
   - Pastikan di dalam ZIP **TIDAK ADA** folder `.git`, `.vercel`, `.vercel-auth`, atau `.env.local` (file di `backup-master/` sudah otomatis dibersihkan).
2. **Siapkan File Panduan Pembeli (`PANDUAN-INSTALASI.pdf`):**
   - Simpan bagian **"Langkah Pembeli Mengaktifkan Sendiri"** di bawah ini sebagai file PDF rapi agar pembeli pemula tidak bingung dan tidak terus bertanya ke WA.
3. **Upload Produk Digital di Lynk.id (atau Gumroad untuk Global):**
   - Pilih tipe produk: **Digital Product / File Download**.
   - Isi **Judul:** `Template Web App Coffee Shop & F&B Modern (Bilingual ID/EN + Rp/$ + Dashboard Kasir & QRIS)`.
   - Isi **Harga:** `Rp179.000` (atau `Rp199.000` coret dari `Rp350.000`).
   - Cantumkan **Link Demo Live:** `https://lorvyn-coffeshop.vercel.app`.
   - Tulis jelas **Batasan Paket Starter** di deskripsi:
     - *Termasuk:* Full source code HTML/CSS/JS + Google Apps Script (`code.gs`, `setup.gs`) + generator `/client-setup.html` + panduan instalasi.
     - *Tidak termasuk:* Jasa pemasangan, input menu, custom domain, dan pembuatan APK Android (tersedia di Paket Business/Premium).
   - Unggah file ZIP + PDF ke kolom *Digital Download* Lynk.id, lalu klik **Publish**.
4. **Saat Ada Pembeli Checkout:**
   - Pembeli bayar lewat QRIS/VA/E-Wallet di Lynk.id → **Lynk.id otomatis mengirimkan link download ke email pembeli dalam hitungan detik.** Penjual langsung menerima saldo masuk tanpa kerja manual.

## B. Apa yang Diterima PEMBELI & Langkah Aktivasi Mandiri
- **Yang diterima pembeli:**
  1. File `RoastBrew-Master-Backup-20261218.zip`
  2. File `PANDUAN-INSTALASI.pdf`
- **Langkah yang dikerjakan sendiri oleh pembeli:**
  1. **Buat Database:** Buka `sheets.new` → klik **Ekstensi > Apps Script** → salin 5 file (`code.gs`, `setup.gs`, `index.html`, `css.html`, `js.html`) → jalankan fungsi `setupDatabase` → klik **Terapkan > Aplikasi Web** (`Execute as: Me`, `Who has access: Anyone`) → salin URL `/exec`.
  2. **Atur Identitas Toko:** Buka `client-setup.html` → pilih preset bisnis, tempel URL `/exec`, ubah nama toko, warna, dan kategori → klik **Unduh `client-config.js` & `manifest.json`** → timpa file di folder `pwa/`.
  3. **Hosting Gratis:** Jalankan `build-pwa.ps1` (di Windows) lalu unggah folder `pwa/` ke akun **Vercel** atau **Netlify** gratis milik pembeli.
  4. **Aktivasi Admin:** Buka link web app → klik tombol **Admin** → buat `User ID` + `Password/PIN` pribadi (minimal 6 karakter) → mulai kelola menu & QRIS dari Dashboard Admin.

---

# PAKET 2 — BUSINESS / TERIMA BERES WEB APP (Rp499.000 / \$79)

Pembeli **tidak perlu paham coding, Apps Script, maupun Vercel**. Pembeli tinggal kirim data toko, tunggu ±1 hari kerja (kerja riil Anda hanya ±20 menit), lalu terima website live + database + akun kasir siap pakai.

## A. Apa yang Dilakukan PENJUAL Step-by-Step (±20 Menit per Klien)

### Langkah 1 — Terima Pembayaran & Kumpulkan Data Klien (2 Menit)
- Setelah pembeli bayar (via produk *Jasa Terima Beres* di Lynk.id atau transfer langsung), kirim **Form Data Klien** ini ke WA pembeli:
  ```text
  Halo Kak [Nama], terima kasih sudah order Paket Business LORVYN Web App!
  Mohon kirimkan data berikut agar kami langsung proses instalasi website & database pribadi Kakak:
  1. Nama Bisnis / Coffee Shop:
  2. Tagline singkat:
  3. Logo Bisnis (JPG/PNG) & Warna pilihan:
  4. Email Google aktif (untuk akses penuh Database Google Sheets):
  5. No. WhatsApp Toko (penerima order):
  6. Alamat Lengkap, Link Google Maps & Jam Buka:
  7. Foto QRIS Merchant (opsional, bisa disusul):
  8. Daftar Menu & Harga (atau mau kami isi dulu 20 Menu Rekomendasi Coffee Shop?):
  ```

### Langkah 2 — Buat Database Google Sheets & Backend `/exec` Pribadi Klien (5 Menit)
1. Buka **[sheets.new](https://sheets.new)** → beri nama: **`DB Web App - [Nama Bisnis Klien]`**.
2. Klik **Ekstensi (Extensions) > Apps Script**.
3. Tempel 5 berkas inti dari folder master Anda (`code.gs`, `setup.gs`, `index.html`, `css.html`, `js.html`) lalu tekan **`Ctrl + S`**.
4. Pilih fungsi **`setupDatabase`** di `setup.gs` → klik **Jalankan (Run)** → setujui izin Google.
   - Cek Google Sheets: pastikan sudah terbentuk **7 tab**: `MenuKopi`, `DataPesanan`, `UlasanPelanggan`, `NewsletterPelanggan`, `PengaturanToko`, `PromoKopi`, dan **`AkunAdmin`**.
5. Klik **Terapkan (Deploy) > Deployment baru > Aplikasi Web**:
   - *Jalankan sebagai:* **Saya (Me)**
   - *Yang memiliki akses:* **Siapa saja (Anyone)**
   - Klik **Terapkan** → **Salin URL `/exec`** milik klien.
6. Klik tombol **Bagikan (Share)** di pojok kanan atas Google Sheets → masukkan **Email Google klien** → pilih peran **Editor** → klik **Kirim**.

### Langkah 3 — Generate Konfigurasi Khusus Klien Tanpa Edit Kode Inti (3 Menit)
1. Buka **`https://lorvyn-coffeshop.vercel.app/client-setup.html`**.
2. Pilih preset bisnis klien (*Coffee Shop / Restoran / Tea & Boba / Bakery / Franchise*).
3. Tempel **URL `/exec` klien** dari Langkah 2.
4. Isi Nama Bisnis, Subtitle, Tagline, Warna Tema, dan Kategori sesuai permintaan klien.
5. Klik **Unduh `client-config.js`** dan **Unduh `manifest.json`**.

### Langkah 4 — Duplikasi Folder Klien, Ganti Ikon & Build PWA (3 Menit)
1. Ekstrak `backup-master/RoastBrew-Master-Backup-20261218.zip` ke folder baru khusus klien, misal: **`D:\Clients\Kopi-Senja\`** *(jangan ubah folder master!)*.
2. Timpa `pwa/client-config.js` dan `pwa/manifest.json` di folder klien dengan file unduhan Langkah 3.
3. Ganti file logo di `pwa/icons/` (`icon-192.png`, `icon-512.png`, `icon-192-maskable.png`, `icon-512-maskable.png`, `apple-touch-icon.png`) menggunakan logo klien.
4. Buka PowerShell di `D:\Clients\Kopi-Senja\` dan jalankan:
   ```powershell
   powershell -ExecutionPolicy Bypass -File ".\build-pwa.ps1"
   ```
   Pastikan muncul pesan **`SUKSES! ... lulus pengecekan sintaksis.`**

### Langkah 5 — Deploy Live ke Vercel Project Klien (2 Menit)
1. Masuk ke folder `pwa` milik klien:
   ```powershell
   cd D:\Clients\Kopi-Senja\pwa
   vercel deploy --prod
   ```
2. Pilih **Set up and deploy: Y**, **Link to existing project: N**, ketik nama project baru (misal `kopi-senja-coffee`), tekan Enter.
3. Salin link produksi live yang keluar: **`https://kopi-senja-coffee.vercel.app`**.

### Langkah 6 — Aktivasi Admin, Isi Menu Awal, QRIS & Profil Toko (4 Menit)
1. Buka URL live klien → klik tombol **Admin** (gembok/tab bawah).
2. Buat **`User ID`** awal (misal `owner_senja`) dan **`Password / PIN`** sementara (misal `Senja2026!`) → klik **Aktifkan** *(otomatis tersimpan ke tab **`AkunAdmin`** di Google Sheets klien)*.
3. Masuk ke Dashboard Admin:
   - **Tab `Kelola Menu`:** Klik **`Terapkan 20 Menu Rekomendasi`** (atau input menu & foto JPG klien).
   - **Tab `QRIS & Pembayaran`:** Unggah foto QRIS Merchant klien → klik **Simpan Konfigurasi QRIS Toko**.
   - **Tab `Ulasan & Pengaturan`:** Isi No. WA Toko, Alamat, Jam Operasional, Link Maps, Sosmed (IG/TikTok/FB), dan Kurs USD (jika butuh mode global) → klik **Simpan Pengaturan**.

### Langkah 7 — Quality Check (QA) & Serah Terima Resmi ke Pembeli (2 Menit)
- Lakukan 1 order percobaan di HP → pastikan masuk ke tab `DataPesanan` Google Sheets, bunyi notifikasi kasir berbunyi, dan tombol **Kirim Order ke WA Toko** mengarah ke WA klien. Setelah sukses, hapus baris pesanan percobaan di Google Sheets agar database klien bersih.
- Kirim **Template Pesan Serah Terima** (ada di bagian bawah dokumen ini) ke WhatsApp pembeli.

## B. Apa yang Diterima PEMBELI Paket Business & Cara Pakainya
- **Yang diterima pembeli:**
  1. **Link Web App Live** (`https://namaklien.vercel.app`) siap dipasang di Bio IG, TikTok, QR Meja, dan WhatsApp.
  2. **Akses Editor Penuh ke Database Google Sheets Pribadi** (7 tab: menu, pesanan, ulasan, newsletter, pengaturan, promo, `AkunAdmin`).
  3. **Akun Dashboard Admin / Kasir** (`User ID` + `Password/PIN` sementara).
  4. **Branding awal, 10–20 menu awal, dan QRIS sudah terpasang.**
- **Yang dilakukan pembeli setelah terima:**
  1. Buka link web app → masuk Dashboard Admin → **ganti Password/PIN sendiri** di tab `Ulasan & Pengaturan` (atau edit langsung di tab `AkunAdmin` pada Google Sheets).
  2. Mulai sebarkan link / cetak QR meja → setiap ada pesanan masuk, kasir memantau dari tab `Antrean Pesanan` dan mencetak struk 1 klik.

---

# PAKET 3 — PREMIUM / FULL BRANDING + CUSTOM DOMAIN + ANDROID APK (Rp999.000+ / \$149+)

Cocok untuk coffee shop serius, restoran, atau franchise yang ingin tampil dengan **domain sendiri (`.com`/`.id`)**, punya **aplikasi Android `.apk` tanpa URL bar**, dan langsung dapat materi promosi siap posting.

## A. Apa yang Dilakukan PENJUAL Step-by-Step (±35 Menit Total)
1. **Jalankan seluruh Langkah 1 sampai Langkah 6 dari Paket 2 (Business)** hingga website live di Vercel, database, menu, dan QRIS aktif 100%.
2. **Langkah Ekstra A — Hubungkan Custom Domain Klien (`.com` / `.id`):**
   - Buka Dashboard **Vercel** project klien → **Settings > Domains** → ketik domain klien (misal `order.kopisenja.com` atau `kopisenja.id`).
   - Arahkan DNS di registrar domain klien (Niagahoster / Rumahweb / Cloudflare / Namecheap):
     - Untuk subdomain (`order.kopisenja.com`): buat record **`CNAME`** mengarah ke `cname.vercel-dns.com`.
     - Untuk root domain (`kopisenja.com`): buat **`A Record`** mengarah ke `76.76.21.21`.
   - Tunggu 2–5 menit hingga SSL HTTPS otomatis berstatus **Valid Configuration**.
3. **Langkah Ekstra B — Buat Aplikasi Android APK Tanpa URL Bar via PWABuilder:**
   - Buka **[https://www.pwabuilder.com](https://www.pwabuilder.com)** → masukkan URL domain resmi klien (`https://order.kopisenja.com`) → klik **Start**.
   - Pastikan **Manifest** & **Service Worker** berwarna hijau → klik **Package For Stores > Android > Generate Package**.
   - Unduh file ZIP dari PWABuilder dan ekstrak → Anda akan mendapatkan:
     - `app-release-signed.apk` *(file aplikasi Android siap install)*
     - `assetlinks.json` *(kunci verifikasi agar URL bar browser hilang)*
4. **Langkah Ekstra C — Kunci Verifikasi Hilangkan URL Bar (TWA):**
   - Salin isi `assetlinks.json` dari PWABuilder ke file `pwa/.well-known/assetlinks.json` di folder klien (`D:\Clients\Kopi-Senja\pwa\.well-known\assetlinks.json`).
   - Deploy ulang 1 kali dari folder `pwa/` klien:
     ```powershell
     vercel deploy --prod
     ```
   - Uji install file `.apk` di HP Android: buka aplikasi → **tampil full-screen seperti aplikasi native tanpa bilah alamat URL!**
5. **Langkah Ekstra D — Siapkan Kit Promosi Siap Sebar:**
   - Masuk ke Dashboard Admin klien > Tab **`Link & Promo`**:
     - Buat 1 kode promo perdana (contoh: `GRANDOPEN20` — diskon 20%).
     - Unduh **QR Code Promo** untuk dicetak di meja kasir/tent card.
     - Buka **Studio Video Promosi Sosmed** di tab yang sama → klik **Render & Unduh Video (9:16)** untuk mendapatkan video promosi `.webm` siap upload ke Instagram Reels, TikTok, dan WhatsApp Status klien.
6. **Langkah Ekstra E — QA & Serah Terima Lengkap:**
   - Uji domain resmi + APK + 1 order percobaan → hapus order percobaan → kirim **Pesan Serah Terima Resmi** beserta lampiran file `.apk`, QR Code Promo, dan Video Promosi ke WA/Google Drive klien.

## B. Apa yang Diterima PEMBELI Paket Premium & Cara Pakainya
- **Yang diterima pembeli:**
  1. Semua hak Paket Business (Web App Live, Google Sheets Pribadi, Akun Admin, 20 Menu, QRIS).
  2. **Domain Resmi Bisnis** (`https://order.namaklien.com`) aktif HTTPS.
  3. **File Aplikasi Android (`NamaBisnis.apk`)** bebas URL bar — bisa langsung di-install di HP kasir, pemilik, maupun dibagikan ke pelanggan tetap.
  4. **Kit Promosi Launching:** Video Promosi Sosmed 9:16 + Link & QR Code Promo aktif.
- **Yang dilakukan pembeli setelah terima:**
  1. Install file `.apk` di HP Android kasir/owner.
  2. Login Admin & ganti Password/PIN sendiri (via Dashboard Admin atau tab `AkunAdmin` Sheets).
  3. Cetak QR Code untuk meja/kasir dan upload video promosi ke IG Reels/TikTok/WA Status.

---

## Template Pesan WhatsApp Serah Terima Resmi ke Pembeli (Paket 2 & 3)

```text
Halo Kak [Nama Pembeli], kabar baik!
Web App [Nama Bisnis] sudah LIVE dan siap digunakan 100% 🎉

Berikut paket lengkap yang Kakak terima:

🌐 1. Link Web App Live:
https://[domain-atau-vercel-klien]

📊 2. Database Google Sheets Pribadi (Menu, Pesanan, Omzet & Pengaturan):
[Link Google Sheets Klien]
(Email Kakak sudah diberikan akses Editor penuh. Semua order masuk real-time ke sini)

🔐 3. Akses Dashboard Admin / Kasir:
- Cara masuk: Klik ikon Gembok (PC) atau tab "Admin" di bar bawah (HP)
- User ID: [admin_klien]
- Password / PIN awal: [PinSementara123]
*Demi keamanan, Kakak bisa langsung mengganti User ID & Password/PIN sendiri kapan saja di Tab "Ulasan & Pengaturan" atau langsung mengeditnya di tab "AkunAdmin" pada Google Sheets.*

📱 4. File Aplikasi Android (.apk) & Kit Promosi *(khusus Paket Premium)*:
[Link Google Drive berisi file .apk + QR Code Promo + Video Promosi 9:16]

💡 Panduan Singkat Harian:
- Edit / tambah menu & foto: Dashboard Admin > Kelola Menu
- Pantau order & cetak struk: Dashboard Admin > Antrean Pesanan (otomatis bunyi notifikasi saat order masuk)
- Lihat omzet & menu terlaris: Dashboard Admin > Grafik & Analitik
- Ubah teks promo / profil toko / jam buka: Dashboard Admin > Ulasan & Pengaturan (atau langsung di tab PengaturanToko pada Google Sheets)

Silakan dicoba dulu ya Kak. Jika butuh bantuan di hari pertama pemakaian, silakan kabari kami! 🙏☕
```

---

## Peluang Upsell Setelah Serah Terima (Pendapatan Berulang)
1. **Upgrade Paket Starter → Business (+Rp300.000):** Jika pembeli Paket 1 (Template Mandiri) merasa repot pasang sendiri, tawarkan jasa terima beres cukup tambah selisihnya.
2. **Add-On Tambah Cabang Outlet (Rp250.000 / cabang):** Buat 1 Google Sheets + 1 URL `/exec` + 1 deploy Vercel terpisah per cabang baru.
3. **Maintenance & Update Fitur Tahunan (Rp150.000 – Rp300.000 / tahun):** Update tampilan baru, backup berkala, dan support prioritas WhatsApp.
