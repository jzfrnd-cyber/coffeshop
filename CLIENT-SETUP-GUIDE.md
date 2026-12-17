# LORVYN COFFEE — Panduan Paket Instalasi Pembeli (White Label)

Dokumen SOP resmi **LORVYN DIGITAL** untuk menyiapkan instalasi mandiri bagi setiap pembeli **LORVYN COFFEE — White Label Website** (*1 Pembeli = 1 Website + 1 Database Google Sheets + 1 Backend GAS + PIN Admin Pribadi*).

---

## 1. Struktur Paket Penjualan

| Paket | Harga | Cakupan Pengiriman ke Pembeli |
| :--- | :--- | :--- |
| **Starter** | Rp199.000 | Source code & instalasi mandiri via panduan, database Google Sheets pribadi, kustomisasi brand penuh lewat Dashboard Admin |
| **Business** | Rp499.000 | Semua fitur Starter + dibantu setup Google Sheets & GAS Web App `/exec` + deploy live di Netlify + branding awal (logo, warna, 10 menu pertama) |
| **Premium** | Rp999.000 | Semua fitur Business + custom domain + packaging aplikasi Android APK (PWA/TWA bebas URL bar) + link promosi & studio konten sosmed siap pakai |

---

## 2. Langkah Instalasi per Pembeli Baru (15 Menit)

### Langkah A — Siapkan Database & Backend Pembeli (Terpisah per Klien)
1. Buat **1 Google Sheets baru** di akun Google pembeli (misal: `DB Coffee Shop - [Nama Klien]`).
2. Buka menu **Extensions > Apps Script**.
3. Salin isi 4 file inti dari folder `Coffe Shop Project` ke project Apps Script pembeli:
   - `setup.gs`
   - `code.gs`
   - `index.html`
   - `css.html`
   - `js.html`
4. Simpan semua file (`Ctrl+S`), lalu pilih fungsi **`setupDatabase`** pada `setup.gs` dan klik **Run (Jalankan)**. Berikan izin akses saat diminta Google.
5. Klik **Deploy > New deployment > Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Salin URL `/exec` hasil deploy tersebut.

### Langkah B — Aktivasi Keamanan PIN Admin (Wajib, Tanpa PIN Default `1234`)
1. Buka website pembeli lalu klik ikon **Gembok / Admin** di pojok kanan atas.
2. Karena instalasi masih baru, sistem otomatis menampilkan modal **"Aktivasi PIN Admin Pertama Kali"**.
3. Minta pemilik toko membuat **PIN pribadi minimal 6 karakter** (sistem menolak PIN lemah seperti `123456`, `000000`, atau karakter berulang).
4. PIN disimpan terenkripsi (**SHA-256 + Salt**) dan dilindungi **rate-limit** (kunci otomatis 5 menit jika salah 5x).

### Langkah C — Kustomisasi Identitas Brand dari Dashboard (Tanpa Sentuh Kode)
Masuk ke tab **Pengaturan & Keterlibatan -> White Label Brand & Keamanan Toko**:
- Ubah **Nama Bisnis**, **Sub-Brand**, dan unggah **Logo Bisnis** (otomatis terkompresi < 35 KB).
- Pilih preset **Tema Warna White Label** atau atur bebas lewat *Color Picker* (**Warna Utama**, **Warna Aksen**, **Warna Latar**).
- Isi **Tagline Hero**, **Alamat Toko**, **Nomor WhatsApp**, **Jam Operasional**, **Info Transfer Bank**, dan tautan **Sosial Media**.
- Buka tab **Kelola Menu** untuk menambah produk, harga, kategori, dan unggah foto produk langsung.

### Langkah D — Deploy Frontend PWA / Netlify & APK Pembeli (Paket Business & Premium)
1. Buka file `pwa/app-config.js` di paket salinan milik pembeli, lalu isi `window.ROAST_BREW_GAS_API` dengan URL `/exec` Google Apps Script milik pembeli tersebut.
2. Jika pembeli ingin **APK Android dengan nama & ikon brand sendiri**:
   - Ganti `name`, `short_name`, `description`, `theme_color`, dan `background_color` di `pwa/manifest.json`.
   - Ganti file ikon di `pwa/icons/` (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`) dengan logo pembeli.
3. Upload **isi folder `pwa/`** (bukan folder induknya) ke Netlify Drop / project Netlify milik pembeli.
4. Uji `https://<domain-pembeli>.netlify.app/manifest.json` di browser hingga tampil JSON valid, lalu kemas APK melalui PWABuilder.

---

## 3. Checklist Serah Terima ke Pembeli
- [ ] Database Google Sheets hanya milik pembeli (tidak berbagi dengan klien lain).
- [ ] URL Web App `/exec` sudah diisi di Pengaturan (`URL_WEBAPP`) dan `pwa/app-config.js`.
- [ ] PIN Admin sudah diaktifkan oleh pembeli (minimal 6 karakter, bukan `1234`).
- [ ] Test 1 transaksi Checkout (QRIS / Tunai / Transfer) & cek order masuk ke tab Pesanan serta Google Sheets `DataPesanan`.
- [ ] Test tampilan di layar HP (storefront, detail menu, keranjang, checkout, dashboard admin).
