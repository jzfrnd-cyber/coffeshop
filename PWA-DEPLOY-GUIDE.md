# Panduan Mengubah Roast & Brew Coffee Menjadi APK Android (Tanpa URL Bar) dengan PWABuilder

> **Ringkasan Arsitektur:** Database tetap gratis 100% di **Google Sheets + Google Apps Script** (`code.gs` & `setup.gs`), sedangkan tampilan aplikasinya dijalankan lewat folder **`pwa/`** agar memenuhi seluruh syarat **PWABuilder** dan bisa menyembunyikan URL bar (*full-screen app mode*).

---

## Langkah 1: Siapkan Backend API di Google Apps Script
1. Perbarui berkas **`code.gs`**, **`setup.gs`**, **`index.html`**, **`css.html`**, dan **`js.html`** di proyek Google Apps Script Anda.
2. Jalankan fungsi **`setupDatabase`** di `setup.gs` (1 kali saja jika baru).
3. Klik **Terapkan (Deploy) → Deployment baru (New deployment) → Jenis: Aplikasi Web (Web app)**:
   - *Jalankan sebagai (Execute as):* **Saya (Me)**
   - *Yang memiliki akses (Who has access):* **Siapa saja (Anyone)**
4. Salin **URL Aplikasi Web** yang berakhiran `/exec` (contoh: `https://script.google.com/macros/s/AKfycb.../exec`).

---

## Langkah 2: Sambungkan URL API ke Folder `pwa/`
1. Buka file **`pwa/app-config.js`** di komputer Anda.
2. Tempelkan URL `/exec` tadi ke dalam `window.ROAST_BREW_GAS_API`:
   ```javascript
   window.ROAST_BREW_GAS_API = 'https://script.google.com/macros/s/AKfycb.../exec';
   ```
3. Simpan file `pwa/app-config.js`.

---

## Langkah 3: Hosting Gratis Folder `pwa/`
*(Catatan: Anda **tidak perlu** menginstal Node.js/npm jika menggunakan website PWABuilder langsung.)*

Pilih salah satu layanan hosting HTTPS gratis berikut (rekomendasi: **Vercel** atau **Netlify** karena folder `.well-known` otomatis aktif tanpa konfigurasi tambahan):
- **Opsi A — Netlify Drop (Paling Praktis):**
  1. Buka `https://app.netlify.com/drop` dan login gratis.
  2. Drag & drop seluruh isi folder **`pwa/`** (pastikan `index.html`, `manifest.json`, `sw.js`, folder `icons/`, dan folder `.well-known/` ikut terunggah).
  3. Anda langsung mendapat URL HTTPS seperti `https://roast-brew-coffee.netlify.app`.
- **Opsi B — Vercel / GitHub Pages:**
  1. Upload isi folder **`pwa/`** ke repository GitHub atau deploy via Vercel.
  2. Khusus GitHub Pages, pastikan ada file kosong bernama `.nojekyll` di root agar folder `.well-known/` tidak diabaikan oleh Jekyll.

---

## Langkah 4: Generate APK Android di PWABuilder
1. Buka **`https://www.pwabuilder.com`**.
2. Masukkan URL HTTPS situs PWA Anda dari Langkah 3, lalu klik **Start**.
3. Pastikan hasil pengecekan **Manifest** dan **Service Worker** berstatus hijau/lolos.
4. Klik **Package For Stores → Android → Generate Package**.
5. Isi **Package ID** sesuai keinginan (misal: `com.roastandbrew.coffee.twa` — samakan dengan yang ada di `.well-known/assetlinks.json`), pastikan opsi **Display mode** adalah **`standalone`**, lalu klik **Download Package**.

---

## Langkah 5: Wajib! Sembunyikan URL Bar di APK (`assetlinks.json`)
Agar saat APK dibuka di HP Android **tidak muncul bar URL browser di bagian atas**:

1. Ekstrak file `.zip` hasil unduhan dari PWABuilder.
2. Di dalam `.zip`, buka file **`assetlinks.json`** (atau lihat file `readme.txt` di dalamnya) dan salin nilai **`package_name`** serta **`sha256_cert_fingerprints`**.
3. Buka **`pwa/.well-known/assetlinks.json`** di komputer Anda, lalu ganti bagian:
   ```json
   [
     {
       "relation": ["delegate_permission/common.handle_all_urls"],
       "target": {
         "namespace": "android_app",
         "package_name": "com.roastandbrew.coffee.twa",
         "sha256_cert_fingerprints": [
           "TEMPEL_KODE_SHA256_DARI_PWABUILDER_DI_SINI"
         ]
       }
     }
   ]
   ```
4. Upload ulang folder **`pwa/`** ke Netlify/Vercel/GitHub Pages Anda.
5. Pastikan saat membuka `https://DOMAIN-ANDA/.well-known/assetlinks.json` di browser, JSON di atas langsung tampil tanpa error 404.
6. Install file **`.apk`** dari `.zip` PWABuilder ke HP Android Anda — aplikasi **Roast & Brew Coffee** akan terbuka penuh (*full-screen*) dengan ikon eksklusif di layar utama dan **tanpa bar URL**!

---

## Opsional: Jika Ingin Memakai PWABuilder CLI (Sesuai Screenshot)
Jika suatu saat Anda tetap ingin memakai **PWABuilder CLI** di terminal komputer:
1. Unduh dan instal **Node.js LTS** dari `https://nodejs.org` (otomatis menyertakan `npm`).
2. Restart terminal, lalu jalankan `npm install -g @pwabuilder/cli`.
