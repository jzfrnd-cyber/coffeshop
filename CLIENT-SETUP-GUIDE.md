# LORVYN UNIVERSAL F&B ENGINE — Panduan Setup Klien (White Label)

Dokumen SOP resmi **LORVYN DIGITAL** untuk menyiapkan instalasi mandiri bagi setiap pembeli **LORVYN Universal F&B Web App** (bisa untuk *Coffee Shop, Restoran, Bakery & Pastry, Tea/Boba, maupun Franchise Outlet* — **1 Klien = 1 Website + 1 Database Google Sheets + 1 Backend GAS + PIN Admin Pribadi**).

> **Prinsip Utama:** Klien **TIDAK PERLU menyentuh kode inti** (`index.html`, `css.html`, `js.html`, `code.gs`, `setup.gs`). Cukup ubah `pwa/client-config.js` (atau gunakan generator visual **`/client-setup.html`**).

---

## 1. Struktur Paket Penjualan

| Paket | Harga | Cakupan Pengiriman ke Pembeli |
| :--- | :--- | :--- |
| **Starter** | Rp199.000 | Source code & instalasi mandiri via panduan, database Google Sheets pribadi, kustomisasi brand via `client-config.js` & Dashboard Admin |
| **Business** | Rp499.000 | Semua fitur Starter + dibantu setup Google Sheets & GAS Web App `/exec` + deploy live di Vercel + branding awal (logo, warna, kategori, menu pertama) |
| **Premium** | Rp999.000 | Semua fitur Business + custom domain + packaging Android APK via PWABuilder (tanpa URL bar) + video promosi & link promo siap pakai |

---

## 2. Langkah Instalasi per Klien Baru (10–15 Menit)

### Langkah A — Siapkan Database & Backend Klien (Terpisah per Klien)
1. Buat **1 Google Sheets baru** di akun Google klien (misal: `DB Outlet - [Nama Klien]`).
2. Buka menu **Extensions > Apps Script**.
3. Salin isi 5 berkas inti dari folder project ke Apps Script klien:
   - `setup.gs`
   - `code.gs`
   - `index.html`
   - `css.html`
   - `js.html`
4. Simpan semua file (`Ctrl+S`), pilih fungsi **`setupDatabase`** di `setup.gs`, lalu klik **Run (Jalankan)** dan beri izin akses.
5. Klik **Deploy > New deployment > Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Salin URL `/exec` hasil deploy tersebut.

### Langkah B — Generate Konfigurasi Khusus Klien (`/client-setup.html`)
1. Buka halaman `/client-setup.html` di web app yang sudah live (atau tombol **"Buka Client Setup Generator"** di tab *Pengaturan Admin*).
2. Pilih preset bisnis yang paling sesuai (**Coffee Shop**, **Restoran**, **Tea & Boba**, **Bakery & Pastry**, atau **Franchise Outlet**).
3. Tempel URL `/exec` Google Apps Script klien pada kolom **`URL Web App Google Apps Script`**.
4. Sesuaikan **Nama Bisnis**, **Subtitle**, **Teks Medallion Stamp**, **Warna Tema**, **Judul Section**, dan **Daftar Kategori** (`Coffee` / `Food` / `Boba` / `Tea` — otomatis menyesuaikan pilihan ukuran, level pedas/gula, dan topping di customizer pelanggan!).
5. Klik **Unduh `client-config.js`** dan (jika perlu untuk APK berbeda) **Unduh `manifest.json`**.
6. Timpa file `pwa/client-config.js` dan `pwa/manifest.json` pada salinan folder project klien.

### Langkah C — Build & Deploy ke Vercel (atau Hosting Statis Lain)
1. Jalankan script build di Windows PowerShell agar `pwa/index.html` tersinkron dan lolos validasi sintaks:
   ```powershell
   powershell -ExecutionPolicy Bypass -File ".\build-pwa.ps1"
   ```
2. Ganti file ikon di `pwa/icons/` (`icon-192.png`, `icon-512.png`, `icon-192-maskable.png`, `icon-512-maskable.png`, `apple-touch-icon.png`) dengan logo klien jika membuat APK tersendiri.
3. Deploy folder `pwa/` ke **Vercel** project klien (`vercel deploy --prod`).

### Langkah D — Aktivasi Keamanan PIN Admin (Tanpa PIN Default `1234`)
1. Buka website klien, ketuk ikon **Gembok / Admin** di pojok kanan atas.
2. Pada instalasi baru, modal otomatis masuk ke mode **"Aktivasi PIN Admin Pertama Kali"**.
3. Buat **PIN pribadi minimal 6 karakter** (disimpan terenkripsi **SHA-256 + Salt** + rate-limit anti-bruteforce).
4. Klik **"Terapkan 20 Menu Rekomendasi"** atau tambahkan menu bisnis klien di tab **Kelola Menu** & isi **QRIS Merchant** di tab **QRIS & Pembayaran**.

---

## 3. Checklist Serah Terima ke Pembeli
- [ ] Database Google Sheets & deployment `/exec` hanya milik klien bersangkutan.
- [ ] `pwa/client-config.js` berisi `gasApiUrl`, `brand`, `theme`, `labels`, dan `categories` klien.
- [ ] `build-pwa.ps1` berjalan bersih (`0 error`).
- [ ] PIN Admin minimal 6 karakter sudah diaktifkan oleh pemilik toko.
- [ ] Test 1 order Checkout (QRIS / Tunai / Transfer) + tombol **Kirim Order ke WA Toko** + alert suara & badge di **Antrean Pesanan Admin**.
