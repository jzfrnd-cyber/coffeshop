/**
 * Roast & Brew Coffee - Database Initialization & Safe Migration
 * Standar ZettBOT v4.1: Idempoten, Non-Destruktif, Tanpa Underscore pada Nama Sheet
 */

var SHEET_NAMES = {
  MENU: 'MenuKopi',
  ORDER: 'DataPesanan',
  REVIEW: 'UlasanPelanggan',
  NEWSLETTER: 'NewsletterPelanggan',
  SETTING: 'PengaturanToko',
  PROMO: 'PromoKopi',
  ADMIN: 'AkunAdmin'
};

var SHEET_SCHEMAS = {
  MenuKopi: [
    'ID Menu',
    'Nama Menu',
    'Kategori',
    'Komposisi',
    'Harga',
    'Rating',
    'Populer',
    'Status',
    'URL Gambar',
    'Diperbarui Pada'
  ],
  DataPesanan: [
    'ID Order',
    'Tanggal Waktu',
    'Nama Pelanggan',
    'No HP',
    'Jenis Layanan',
    'Detail Lokasi',
    'Daftar Item JSON',
    'Ringkasan Item',
    'Total Harga',
    'Metode Bayar',
    'Status Pesanan',
    'Catatan',
    'Kode Promo',
    'Diskon',
    'Status Bayar',
    'Ref Pembayaran'
  ],
  PromoKopi: [
    'ID Promo',
    'Kode Promo',
    'Judul Kampanye',
    'Tipe Diskon',
    'Nilai Diskon',
    'Min Belanja',
    'Kuota',
    'Terpakai',
    'Status'
  ],
  UlasanPelanggan: [
    'ID Ulasan',
    'Tanggal Waktu',
    'Nama Pelanggan',
    'Rating Bintang',
    'Komentar',
    'Status Tampil'
  ],
  NewsletterPelanggan: [
    'ID Subscriber',
    'Tanggal Daftar',
    'Email',
    'Status'
  ],
  PengaturanToko: [
    'Kunci',
    'Nilai',
    'Keterangan'
  ],
  AkunAdmin: [
    'User ID',
    'Password / PIN',
    'Terakhir Diubah',
    'Keterangan'
  ]
};

var WALLPAPER_ASSET_BASE = 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/';

function getRecommendedMenusSeed_(ym, nowWib) {
  var crop43 = '?auto=format&fit=crop&w=720&h=540&crop=center&q=85';
  return [
    // 1. Coffee Based (4 Menu Inti • 45° Café Shot 4:3)
    ['MNU-' + ym + '-001', 'Americano', 'Coffee Based', 'Kopi hitam rasa ringan & clean (Espresso 30 ml + Air 120 ml • Cup 8 oz)', 20000, 4.9, 'Ya', 'Tersedia', 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd' + crop43, nowWib],
    ['MNU-' + ym + '-002', 'Café Latte', 'Coffee Based', 'Kopi espresso dengan susu creamy & lembut (Espresso 30 ml + Susu 150 ml • Cup 8 oz)', 25000, 4.9, 'Ya', 'Tersedia', 'https://images.unsplash.com/photo-1541167760496-1628856ab772' + crop43, nowWib],
    ['MNU-' + ym + '-003', 'Cappuccino', 'Coffee Based', 'Perpaduan susu steamed & foam tebal (Espresso 30 ml + Susu 120 ml + Foam • Cup 8 oz)', 25000, 4.9, 'Ya', 'Tersedia', 'https://images.unsplash.com/photo-1534778101976-62847782c213' + crop43, nowWib],
    ['MNU-' + ym + '-004', 'Mocha', 'Coffee Based', 'Perpaduan kopi, cokelat & susu creamy (Espresso 30 ml + Chocolate 20 ml + Susu 150 ml)', 28000, 4.8, 'Tidak', 'Tersedia', 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04' + crop43, nowWib],

    // 2. Signature Iced (4 Menu Inti • 45° Café Shot 4:3)
    ['MNU-' + ym + '-005', 'Iced Vanilla Latte', 'Signature Iced', 'Latte dingin aroma vanilla lembut (Espresso 30 ml + Susu 150 ml + Vanilla Syrup 25 ml + Es)', 28000, 4.9, 'Ya', 'Tersedia', 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735' + crop43, nowWib],
    ['MNU-' + ym + '-006', 'Iced Caramel Latte', 'Signature Iced', 'Kopi susu aroma caramel manis & creamy (Espresso 30 ml + Susu 150 ml + Caramel 20 ml + Es)', 30000, 4.9, 'Tidak', 'Tersedia', 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5' + crop43, nowWib],
    ['MNU-' + ym + '-007', 'Brown Sugar Coffee', 'Signature Iced', 'Kopi susu manis khas brown sugar (Espresso 30 ml + Susu 150 ml + Brown Sugar 25 ml + Es)', 28000, 4.9, 'Ya', 'Tersedia', 'https://images.unsplash.com/photo-1572442388796-11668a67e53d' + crop43, nowWib],
    ['MNU-' + ym + '-008', 'Aren Latte', 'Signature Iced', 'Kopi susu manis gula aren Nusantara (Espresso 30 ml + Susu 150 ml + Gula Aren 25 ml + Es)', 27000, 5.0, 'Ya', 'Tersedia', 'https://images.unsplash.com/photo-1553909489-cd47e0907980' + crop43, nowWib],

    // 3. Non-Coffee (4 Menu Inti • 45° Café Shot 4:3)
    ['MNU-' + ym + '-009', 'Classic Chocolate', 'Non-Coffee', 'Cokelat susu rasa klasik lembut (Chocolate Powder 25 g + Susu 180 ml + Gula 10 g)', 25000, 4.8, 'Tidak', 'Tersedia', 'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed' + crop43, nowWib],
    ['MNU-' + ym + '-010', 'Dark Chocolate', 'Non-Coffee', 'Cokelat rasa lebih pekat & autentik (Dark Chocolate Powder 30 g + Susu 180 ml)', 28000, 4.9, 'Tidak', 'Tersedia', 'https://images.unsplash.com/photo-1517578239113-b03992dcdd25' + crop43, nowWib],
    ['MNU-' + ym + '-011', 'Matcha Latte', 'Non-Coffee', 'Matcha creamy berpadu susu segar (Matcha Powder 4 g + Susu 180 ml + Gula 15 ml)', 30000, 4.9, 'Ya', 'Tersedia', 'https://images.unsplash.com/photo-1560148196-df61132466ce' + crop43, nowWib],
    ['MNU-' + ym + '-012', 'Taro Latte', 'Non-Coffee', 'Minuman creamy aroma taro lembut (Taro Powder 25 g + Susu 180 ml • Cup 16 oz)', 27000, 4.8, 'Tidak', 'Tersedia', 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f' + crop43, nowWib],

    // 4. Tea & Refresher (4 Menu Inti • 45° Café Shot 4:3)
    ['MNU-' + ym + '-013', 'Lemon Tea', 'Tea & Refresher', 'Teh hitam segar dengan perasan lemon (Black Tea 150 ml + Lemon Syrup 20 ml + Es)', 20000, 4.8, 'Tidak', 'Tersedia', 'https://images.unsplash.com/photo-1556679343-c7306c1976bc' + crop43, nowWib],
    ['MNU-' + ym + '-014', 'Lychee Tea', 'Tea & Refresher', 'Teh manis aroma leci dengan buah leci (Black Tea 150 ml + Lychee Syrup 20 ml + Buah Leci)', 23000, 4.9, 'Tidak', 'Tersedia', 'https://images.unsplash.com/photo-1544145945-f90425340c7e' + crop43, nowWib],
    ['MNU-' + ym + '-015', 'Lemon Soda', 'Tea & Refresher', 'Minuman soda dingin rasa lemon segar (Soda 180 ml + Lemon Syrup 20 ml + Es)', 22000, 4.8, 'Tidak', 'Tersedia', 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd' + crop43, nowWib],
    ['MNU-' + ym + '-016', 'Lychee Mojito', 'Tea & Refresher', 'Soda segar dengan leci, lime & daun mint (Soda 180 ml + Lychee 20 ml + Lime + Mint)', 25000, 4.9, 'Tidak', 'Tersedia', 'https://images.unsplash.com/photo-1551024709-8f23befc6f87' + crop43, nowWib],

    // 5. Food & Snack (4 Menu Inti • 45° Café Shot 4:3)
    ['MNU-' + ym + '-017', 'French Fries', 'Food & Snack', 'Kentang goreng renyah gurih (Kentang 150 g + Seasoning + Saus Cocol)', 22000, 4.8, 'Tidak', 'Tersedia', 'https://images.unsplash.com/photo-1576107232684-1279f390859f' + crop43, nowWib],
    ['MNU-' + ym + '-018', 'Chicken Nugget', 'Food & Snack', 'Nugget ayam goreng renyah dengan saus (Nugget 5-6 pcs + Saus)', 25000, 4.8, 'Tidak', 'Tersedia', 'https://images.unsplash.com/photo-1562967914-608f82629710' + crop43, nowWib],
    ['MNU-' + ym + '-019', 'Croissant', 'Food & Snack', 'Pastry berlapis renyah dan buttery panggang harian (Croissant 1 pcs)', 22000, 4.9, 'Ya', 'Tersedia', 'https://images.unsplash.com/photo-1555507036-ab1f4038808a' + crop43, nowWib],
    ['MNU-' + ym + '-020', 'Beef Burger', 'Food & Snack', 'Burger daging sapi juicy & saus khas (Bun + Beef Patty + Cheese + Lettuce + Sauce)', 35000, 4.9, 'Tidak', 'Tersedia', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd' + crop43, nowWib]
  ];
}

/**
 * Jalankan fungsi ini sekali dari editor Google Apps Script untuk menyiapkan
 * seluruh sheet, header kolom, pengaturan awal, dan data contoh (jika kosong).
 * Aman dijalankan berulang kali (Safe Migration).
 */
function setupDatabase() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Spreadsheet aktif tidak ditemukan. Pastikan script terikat pada Google Sheets.');
  }

  var nowWib = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
  var ym = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMM');
  var ymd = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMdd');

  // 1. Safe Migration untuk seluruh tab sheet
  Object.keys(SHEET_SCHEMAS).forEach(function (tabName) {
    ensureSheetAndHeaders_(ss, tabName, SHEET_SCHEMAS[tabName]);
  });

  // 2. Seed 20 Menu Rekomendasi Utama hanya jika sheet MenuKopi baru/kosong (baris <= 1)
  var menuSheet = ss.getSheetByName(SHEET_NAMES.MENU);
  if (menuSheet.getLastRow() <= 1) {
    var seedMenus = getRecommendedMenusSeed_(ym, nowWib);
    menuSheet.getRange(2, 1, seedMenus.length, seedMenus[0].length).setValues(seedMenus);
  }

  // 3. Seed UlasanPelanggan hanya jika baru/kosong
  var reviewSheet = ss.getSheetByName(SHEET_NAMES.REVIEW);
  if (reviewSheet.getLastRow() <= 1) {
    var seedReviews = [
      ['REV-' + ym + '-001', nowWib, 'Sarah J.', 5, 'Kopi terbaik yang pernah saya coba! Rasa cappuccino-nya seimbang dan suasananya sangat nyaman.', 'Tampil'],
      ['REV-' + ym + '-002', nowWib, 'Michael T.', 5, 'Setiap kunjungan selalu memuaskan. Pemesanan dari meja sangat cepat dan baristanya ramah.', 'Tampil'],
      ['REV-' + ym + '-003', nowWib, 'Emma R.', 5, 'Aren Latte dan Croissant-nya juara! Harga bersahabat dengan kualitas kafe modern.', 'Tampil']
    ];
    reviewSheet.getRange(2, 1, seedReviews.length, seedReviews[0].length).setValues(seedReviews);
  }

  // 4. Seed PengaturanToko hanya jika baru/kosong + Safe Migration kunci/wallpaper baru
  var settingSheet = ss.getSheetByName(SHEET_NAMES.SETTING);
  var defaultSettingsList = [
    ['NAMA_TOKO', 'Roast & Brew Coffee', 'Nama merek kedai kopi yang tampil di header dan struk'],
    ['BRAND_SUBTITLE', 'ARTISAN ROASTERY & ESPRESSO BAR', 'Label sub-brand di bawah nama toko'],
    ['LOGO_URL', WALLPAPER_ASSET_BASE + 'logo-coffee-shop.jpg', 'URL atau gambar terkompresi logo merek kedai'],
    ['WARNA_UTAMA', '#D6A87C', 'Warna aksen utama brand (Format Hex, contoh #D6A87C)'],
    ['WARNA_AKSEN', '#C96E42', 'Warna aksen tombol & sorotan sekunder (Format Hex, contoh #C96E42)'],
    ['WARNA_LATAR', '#0E0A08', 'Warna dasar latar belakang website (Format Hex, contoh #0E0A08)'],
    ['JAM_OPERASIONAL', 'Setiap Hari, 08:00 - 22:00 WIB', 'Jam buka kedai kopi pada footer dan informasi kontak'],
    ['TAGLINE_HERO', 'Unlock a Superior Taste in Every Sip!', 'Judul utama pada bagian hero halaman depan'],
    ['HERO_EYEBROW', 'ARTISAN ROASTERY • FRESHLY BREWED', 'Label atas kecil pada Hero section'],
    ['SUBJUDUL_HERO', 'Kopi bukan sekadar minuman, melainkan seni. Kami mengundang Anda menikmati perjalanan rasa dari biji pilihan hingga cangkir sempurna.', 'Deskripsi singkat pada hero section'],
    ['SIGNATURE_KICKER', 'SIGNATURE VIDEO SPOTLIGHT', 'Subjudul atas bagian Signature'],
    ['SIGNATURE_TITLE', 'Racikan Andalan Barista', 'Judul utama bagian Signature'],
    ['CATALOG_KICKER', 'PAPAN MENU LENGKAP', 'Subjudul atas bagian Katalog Menu'],
    ['CATALOG_TITLE', 'Pilih Racikan Favorit Anda', 'Judul utama bagian Katalog Menu'],
    ['FOTO_BG_MENU', WALLPAPER_ASSET_BASE + 'lounge-bar-counter.jpg', 'Foto latar belakang atmosferik pada Papan Menu Lengkap'],
    ['PHILOSOPHY_KICKER', 'OUR PHILOSOPHY', 'Subjudul atas bagian Tentang Kami'],
    ['PHILOSOPHY_TITLE', 'Tentang Roast & Brew Coffee', 'Judul utama bagian Tentang Kami'],
    ['PHILOSOPHY_DESC', 'Kami percaya secangkir kopi mempertemukan banyak cerita. Baik saat pagi yang tenang maupun berbincang hangat bersama sahabat, setiap seduhan dari biji pilihan kami hadir untuk menemani momen terbaik Anda.', 'Paragraf deskripsi Filosofi / Tentang Kami'],
    ['PROFIL_KISAH', 'Berdiri sejak 2016 sebagai rumah sangrai kecil dengan fokus pada biji Arabika Nusantara petik merah dan pelayanan hangat bergaya modern.', 'Profil singkat Coffee Shop pada bagian Tentang Kami'],
    ['PROFIL_FASILITAS', 'Wi-Fi Cepat, Stopkontak Tiap Meja, Indoor AC & Outdoor, Parkir Luas, Ruang Meeting', 'Daftar fasilitas Coffee Shop (pisahkan dengan koma)'],
    ['LINK_MAPS', 'https://maps.google.com/?q=Senopati+Jakarta+Selatan', 'Link Google Maps lokasi Coffee Shop'],
    ['LOUNGE_KICKER', 'COZY LOUNGE & STORY REEL', 'Subjudul atas bagian Cozy Lounge'],
    ['LOUNGE_TITLE', 'A Cozy Dark-Luxury Lounge for Coffee Lovers', 'Judul utama bagian Cozy Lounge'],
    ['CTA_KICKER', 'RACIKAN SPESIAL HARI INI • QRIS & STRUK INSTAN', 'Subjudul atas Banner CTA bawah'],
    ['CTA_TITLE', 'Siap Menikmati Kopi Sempurna Hari Ini?', 'Judul utama Banner CTA bawah'],
    ['CTA_DESC', 'Pilih racikan kopi, teh, atau pendamping hangat untuk Dine-In, Takeaway, maupun Delivery dengan pembayaran QRIS real & pelacakan langsung.', 'Deskripsi Banner CTA bawah'],
    ['CTA_BUTTON', 'Pesan Sekarang', 'Teks tombol pada Banner CTA bawah'],
    ['ALAMAT_TOKO', 'Jl. Senopati Artisan No. 88, Jakarta Selatan', 'Alamat kedai untuk struk dan footer'],
    ['NO_WHATSAPP', '0812-8800-9911', 'Nomor kontak resmi kedai kopi'],
    ['INFO_TRANSFER', 'BCA 8820-1145-99 a/n Roast & Brew Coffee', 'Rekening simulasi untuk metode bayar Transfer Bank'],
    ['KURS_USD', '16000', 'Kurs konversi Rupiah ke 1 USD (contoh: 16000 -> Rp 18.400 = $1.15)'],
    ['GLOBAL_PAY_LABEL', 'Online Pay (Mayar / Lynk.id / Wise)', 'Nama tombol pembayaran online / internasional'],
    ['GLOBAL_PAY_LINK', '', 'URL Payment Link dari Mayar.id, Lynk.id, Midtrans, Wise, atau Stripe (opsional)'],
    ['QRIS_PAYLOAD', '', 'String QRIS Merchant resmi (000201...) untuk QRIS dinamis sesuai total belanja'],
    ['QRIS_IMAGE_URL', '', 'Upload foto QRIS Merchant toko jika tidak memakai string payload EMVCo'],
    ['TAHUN_BERDIRI', '2016', 'Tahun berdiri untuk statistik pengalaman'],
    ['STAT_PENGALAMAN', '10+', 'Angka statistik pengalaman kedai'],
    ['STAT_VARIETAS', '20+', 'Angka statistik varietas menu & biji kopi'],
    ['STAT_PELANGGAN', '50K+', 'Angka statistik total pelanggan puas'],
    ['STAT_RATING', '4.9', 'Angka rata-rata kepuasan pelanggan'],
    ['FOTO_BG_HERO', WALLPAPER_ASSET_BASE + 'hero-barista-brew.jpg', 'URL foto latar belakang atmosferik di Hero section'],
    ['FOTO_HERO', WALLPAPER_ASSET_BASE + 'hero-latte-croissant.jpg', 'URL foto utama penyajian kopi di Hero section'],
    ['FOTO_ABOUT', WALLPAPER_ASSET_BASE + 'lounge-bar-counter.jpg', 'URL foto bar kopi pada bagian Filosofi / Tentang Kami'],
    ['FOTO_INTERIOR', WALLPAPER_ASSET_BASE + 'lounge-dark-amber.jpg', 'URL/Upload foto suasana utama Cozy Lounge'],
    ['FOTO_LOUNGE_2', WALLPAPER_ASSET_BASE + 'lounge-bar-counter.jpg', 'URL/Upload foto sudut Espresso Bar Cozy Lounge'],
    ['FOTO_LOUNGE_3', WALLPAPER_ASSET_BASE + 'lounge-velvet-sofa.jpg', 'URL/Upload foto sudut Quiet Corner Cozy Lounge'],
    ['FOTO_CTA', WALLPAPER_ASSET_BASE + 'hero-latte-croissant.jpg', 'URL foto kopi di Banner CTA bawah'],
    ['URL_VIDEO_SIGNATURE', '', 'URL video MP4 atau YouTube Shorts untuk Video Produk Signature (opsional)'],
    ['URL_VIDEO_PROMO', '', 'URL video MP4 atau YouTube untuk bagian Video Reel Kedai (opsional)'],
    ['URL_WEBAPP', '', 'URL publik Web App Google Apps Script (/exec) untuk generator link promosi'],
    ['SOSMED_IG', 'https://instagram.com/roastandbrew.coffee', 'Link akun Instagram resmi kedai'],
    ['SOSMED_TIKTOK', 'https://tiktok.com/@roastandbrew.coffee', 'Link akun TikTok resmi kedai'],
    ['SOSMED_FB', 'https://facebook.com/roastandbrewcoffee', 'Link halaman Facebook resmi kedai'],
    ['SOSMED_YT', '', 'Link channel YouTube resmi kedai (opsional)']
  ];

  var legacyUnsplashDefaults = {
    'https://images.unsplash.com/photo-1514066558159-fc8c737ef259?auto=format&fit=crop&w=1600&q=80': true,
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=85': true,
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85': true,
    'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80': true,
    'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1000&q=80': true,
    'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1000&q=80': true,
    'https://images.unsplash.com/photo-1524671710025-d79530c2f957?auto=format&fit=crop&w=900&q=85': true
  };

  if (settingSheet.getLastRow() <= 1) {
    settingSheet.getRange(2, 1, defaultSettingsList.length, 3).setValues(defaultSettingsList);
  } else {
    var existingRows = settingSheet.getRange(2, 1, settingSheet.getLastRow() - 1, 2).getDisplayValues();
    var existingKeyRowMap = {};
    existingRows.forEach(function (r, idx) {
      var k = String(r[0] || '').trim();
      if (k) {
        existingKeyRowMap[k] = { rowNum: idx + 2, val: String(r[1] || '').trim() };
      }
    });
    defaultSettingsList.forEach(function (pair) {
      var k = pair[0];
      if (!existingKeyRowMap[k]) {
        settingSheet.appendRow(pair);
      } else if (k === 'LOGO_URL' && !existingKeyRowMap[k].val) {
        settingSheet.getRange(existingKeyRowMap[k].rowNum, 2).setValue(pair[1]);
      } else if (k.indexOf('FOTO_') === 0 && (!existingKeyRowMap[k].val || legacyUnsplashDefaults[existingKeyRowMap[k].val])) {
        settingSheet.getRange(existingKeyRowMap[k].rowNum, 2).setValue(pair[1]);
      }
    });
  }

  // 5. Seed contoh 1 DataPesanan hanya jika kosong agar admin langsung melihat format tabel
  var orderSheet = ss.getSheetByName(SHEET_NAMES.ORDER);
  if (orderSheet.getLastRow() <= 1) {
    var sampleItems = JSON.stringify([
      { id: 'MNU-' + ym + '-001', nama: 'Caramel Velvet Cappuccino', qty: 1, harga: 32000, subtotal: 32000 },
      { id: 'MNU-' + ym + '-007', nama: 'Almond Butter Croissant', qty: 1, harga: 28000, subtotal: 28000 }
    ]);
    orderSheet.appendRow([
      'ORD-' + ymd + '-001',
      nowWib,
      'Nadia Kusuma',
      '081234567890',
      'Dine-In',
      'Meja 03',
      sampleItems,
      'Caramel Velvet Cappuccino (x1), Almond Butter Croissant (x1)',
      60000,
      'QRIS',
      'Selesai',
      'Kurangi gula sedikit',
      '',
      0,
      'Lunas',
      'QRIS-SEED'
    ]);
  }

  // 5b. Seed PromoKopi hanya jika baru/kosong
  var promoSheet = ss.getSheetByName(SHEET_NAMES.PROMO);
  if (promoSheet && promoSheet.getLastRow() <= 1) {
    var seedPromos = [
      ['PRM-' + ym + '-001', 'SOFTLAUNCH20', 'Grand Opening Diskon 20%', 'Persen', 20, 30000, 100, 0, 'Aktif'],
      ['PRM-' + ym + '-002', 'NGOPIHEMAT', 'Potongan Spesial Rp 10.000', 'Nominal', 10000, 50000, 150, 0, 'Aktif']
    ];
    promoSheet.getRange(2, 1, seedPromos.length, seedPromos[0].length).setValues(seedPromos);
  }

  // 6. Keamanan PIN Admin: Tidak ada PIN default '1234'.
  // Pemilik wajib membuat PIN pribadi minimal 6 karakter saat pertama kali membuka Dashboard Admin.
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('ADMIN_PIN') === '1234') {
    props.deleteProperty('ADMIN_PIN');
  }

  SpreadsheetApp.flush();
  return {
    success: true,
    message: 'Database berhasil disiapkan (Safe Migration aktif). Buka Dashboard Admin untuk aktivasi PIN pertama kali.'
  };
}

/**
 * Memastikan sheet tersedia dan menambahkan kolom baru di paling kanan jika belum ada.
 * Tidak pernah menghapus atau mengosongkan data yang sudah ada.
 */
function ensureSheetAndHeaders_(ss, tabName, expectedHeaders) {
  var sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
  }

  var lastCol = sheet.getLastColumn();
  if (sheet.getLastRow() === 0 || lastCol === 0) {
    sheet.getRange(1, 1, 1, expectedHeaders.length).setValues([expectedHeaders]);
    sheet.getRange(1, 1, 1, expectedHeaders.length).setFontWeight('bold').setBackground('#1A1411').setFontColor('#D6A87C');
    sheet.setFrozenRows(1);
    return sheet;
  }

  // Sinkronisasi kolom baru secara non-destruktif di posisi paling kanan
  var existingHeaders = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0];
  var existingLower = existingHeaders.map(function (h) {
    return String(h || '').trim().toLowerCase();
  });

  var addedHeaders = [];
  expectedHeaders.forEach(function (header) {
    if (existingLower.indexOf(header.toLowerCase()) === -1) {
      addedHeaders.push(header);
    }
  });

  if (addedHeaders.length > 0) {
    var startCol = lastCol + 1;
    sheet.getRange(1, startCol, 1, addedHeaders.length).setValues([addedHeaders]);
    sheet.getRange(1, startCol, 1, addedHeaders.length).setFontWeight('bold').setBackground('#1A1411').setFontColor('#D6A87C');
  }

  return sheet;
}
