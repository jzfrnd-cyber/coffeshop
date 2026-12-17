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
  PROMO: 'PromoKopi'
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
  ]
};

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

  var defaultMenuPhotos = {
    'Caramel Velvet Cappuccino': 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=700&q=80',
    'Artisan Honey Latte': 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=700&q=80',
    'Dark Belgian Mocha': 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=700&q=80',
    'Classic Artisanal Americano': 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=700&q=80',
    'Iced Brown Sugar Espresso': 'https://images.unsplash.com/photo-1544517175-98e4cc2b461b?auto=format&fit=crop&w=700&q=80',
    'Cold Brew Citrus Tonic': 'https://images.unsplash.com/photo-1524671710025-d79530c2f957?auto=format&fit=crop&w=700&q=80',
    'Uji Ceremonial Matcha Latte': 'https://images.unsplash.com/photo-1560148196-df61132466ce?auto=format&fit=crop&w=700&q=80',
    'Almond Butter Croissant': 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=80',
    'Burnt Basque Cheesecake': 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=700&q=80'
  };

  // 2. Seed MenuKopi hanya jika baru/kosong (baris <= 1)
  var menuSheet = ss.getSheetByName(SHEET_NAMES.MENU);
  if (menuSheet.getLastRow() <= 1) {
    var seedMenus = [
      ['MNU-' + ym + '-001', 'Caramel Velvet Cappuccino', 'Hot Coffee', '20% espresso, 40% steamed milk, 40% milk foam', 32000, 4.9, 'Ya', 'Tersedia', defaultMenuPhotos['Caramel Velvet Cappuccino'], nowWib],
      ['MNU-' + ym + '-002', 'Artisan Honey Latte', 'Hot Coffee', '30% single origin espresso, 70% silky steamed milk', 35000, 5.0, 'Ya', 'Tersedia', defaultMenuPhotos['Artisan Honey Latte'], nowWib],
      ['MNU-' + ym + '-003', 'Dark Belgian Mocha', 'Hot Coffee', '30% espresso, 60% dark chocolate, 10% steamed milk', 36000, 4.8, 'Ya', 'Tersedia', defaultMenuPhotos['Dark Belgian Mocha'], nowWib],
      ['MNU-' + ym + '-004', 'Classic Artisanal Americano', 'Hot Coffee', 'Double shot espresso arabika Gayo dengan air panas terfilter; karakter bold, bersih, dan karamel alami', 26000, 4.9, 'Ya', 'Tersedia', defaultMenuPhotos['Classic Artisanal Americano'], nowWib],
      ['MNU-' + ym + '-005', 'Iced Brown Sugar Espresso', 'Iced Coffee', 'Double shot espresso, gula aren organik, susu segar dingin', 34000, 4.9, 'Ya', 'Tersedia', defaultMenuPhotos['Iced Brown Sugar Espresso'], nowWib],
      ['MNU-' + ym + '-006', 'Cold Brew Citrus Tonic', 'Iced Coffee', '18-hour cold brew arabika Gayo, ekstrak yuzu, soda dingin', 38000, 4.7, 'Tidak', 'Tersedia', defaultMenuPhotos['Cold Brew Citrus Tonic'], nowWib],
      ['MNU-' + ym + '-007', 'Uji Ceremonial Matcha Latte', 'Non-Coffee', 'Pure matcha Uji grade A, susu oat/fresh milk, krim lembut', 37000, 4.8, 'Tidak', 'Tersedia', defaultMenuPhotos['Uji Ceremonial Matcha Latte'], nowWib],
      ['MNU-' + ym + '-008', 'Almond Butter Croissant', 'Pastry & Snack', 'Croissant berlapis mentega Prancis dengan taburan almond panggang', 28000, 4.9, 'Tidak', 'Tersedia', defaultMenuPhotos['Almond Butter Croissant'], nowWib],
      ['MNU-' + ym + '-009', 'Burnt Basque Cheesecake', 'Pastry & Snack', 'Cheesecake panggang karamel lembut dengan aroma vanila Madagaskar', 42000, 5.0, 'Tidak', 'Tersedia', defaultMenuPhotos['Burnt Basque Cheesecake'], nowWib]
    ];
    menuSheet.getRange(2, 1, seedMenus.length, seedMenus[0].length).setValues(seedMenus);
  } else {
    // Safe Migration: lengkapi URL Gambar hanya jika sel masih kosong & tambahkan Americano jika belum ada
    var existingMenuRows = menuSheet.getRange(2, 1, menuSheet.getLastRow() - 1, 10).getDisplayValues();
    var hasAmericano = false;
    var maxMnuSeq = 0;
    var mnuPrefix = 'MNU-' + ym + '-';
    for (var mIdx = 0; mIdx < existingMenuRows.length; mIdx++) {
      var mIdStr = String(existingMenuRows[mIdx][0] || '').trim();
      if (mIdStr.indexOf(mnuPrefix) === 0) {
        var seqVal = parseInt(mIdStr.substring(mnuPrefix.length), 10);
        if (!isNaN(seqVal) && seqVal > maxMnuSeq) maxMnuSeq = seqVal;
      }
      var mName = String(existingMenuRows[mIdx][1] || '').trim();
      if (mName.toLowerCase().indexOf('americano') !== -1) {
        hasAmericano = true;
      }
      var mUrl = String(existingMenuRows[mIdx][8] || '').trim();
      if (!mUrl && defaultMenuPhotos[mName]) {
        menuSheet.getRange(mIdx + 2, 9).setValue(defaultMenuPhotos[mName]);
      }
    }
    if (!hasAmericano) {
      var nextMnuId = mnuPrefix + ('000' + (maxMnuSeq + 1)).slice(-3);
      menuSheet.appendRow([
        nextMnuId,
        'Classic Artisanal Americano',
        'Hot Coffee',
        'Double shot espresso arabika Gayo dengan air panas terfilter; karakter bold, bersih, dan karamel alami',
        26000,
        4.9,
        'Ya',
        'Tersedia',
        defaultMenuPhotos['Classic Artisanal Americano'],
        nowWib
      ]);
    }
  }

  // 3. Seed UlasanPelanggan hanya jika baru/kosong
  var reviewSheet = ss.getSheetByName(SHEET_NAMES.REVIEW);
  if (reviewSheet.getLastRow() <= 1) {
    var seedReviews = [
      ['REV-' + ym + '-001', nowWib, 'Sarah J.', 5, 'Kopi terbaik yang pernah saya coba! Rasa caramel cappuccino-nya seimbang dan suasananya sangat nyaman.', 'Tampil'],
      ['REV-' + ym + '-002', nowWib, 'Michael T.', 5, 'Setiap kunjungan selalu memuaskan. Pemesanan dari meja sangat cepat dan baristanya ramah.', 'Tampil'],
      ['REV-' + ym + '-003', nowWib, 'Emma R.', 5, 'Barista profesional dan biji kopi berkualitas premium. Roast & Brew tidak pernah mengecewakan.', 'Tampil']
    ];
    reviewSheet.getRange(2, 1, seedReviews.length, seedReviews[0].length).setValues(seedReviews);
  }

  // 4. Seed PengaturanToko hanya jika baru/kosong + Safe Migration kunci baru
  var settingSheet = ss.getSheetByName(SHEET_NAMES.SETTING);
  var defaultSettingsList = [
    ['NAMA_TOKO', 'Roast & Brew Coffee', 'Nama merek kedai kopi yang tampil di header dan struk'],
    ['BRAND_SUBTITLE', 'ARTISAN ROASTERY & ESPRESSO BAR', 'Label sub-brand di bawah nama toko'],
    ['LOGO_URL', '', 'URL atau gambar terkompresi logo merek kedai (kosongkan untuk emblem bawaan)'],
    ['WARNA_UTAMA', '#D6A87C', 'Warna aksen utama brand (Format Hex, contoh #D6A87C)'],
    ['WARNA_AKSEN', '#C96E42', 'Warna aksen tombol & sorotan sekunder (Format Hex, contoh #C96E42)'],
    ['WARNA_LATAR', '#0E0A08', 'Warna dasar latar belakang website (Format Hex, contoh #0E0A08)'],
    ['JAM_OPERASIONAL', 'Setiap Hari, 08:00 - 22:00 WIB', 'Jam buka kedai kopi pada footer dan informasi kontak'],
    ['TAGLINE_HERO', 'Unlock a Superior Taste in Every Sip!', 'Judul utama pada bagian hero halaman depan'],
    ['SUBJUDUL_HERO', 'Kopi bukan sekadar minuman, melainkan seni. Kami mengundang Anda menikmati perjalanan rasa dari biji pilihan hingga cangkir sempurna.', 'Deskripsi singkat pada hero section'],
    ['ALAMAT_TOKO', 'Jl. Senopati Artisan No. 88, Jakarta Selatan', 'Alamat kedai untuk struk dan footer'],
    ['NO_WHATSAPP', '0812-8800-9911', 'Nomor kontak resmi kedai kopi'],
    ['INFO_TRANSFER', 'BCA 8820-1145-99 a/n Roast & Brew Coffee', 'Rekening simulasi untuk metode bayar Transfer Bank'],
    ['QRIS_PAYLOAD', '', 'String QRIS Merchant resmi (000201...) untuk QRIS dinamis sesuai total belanja'],
    ['QRIS_IMAGE_URL', '', 'Upload foto QRIS Merchant toko jika tidak memakai string payload EMVCo'],
    ['TAHUN_BERDIRI', '2016', 'Tahun berdiri untuk statistik pengalaman'],
    ['STAT_PENGALAMAN', '10+', 'Angka statistik pengalaman kedai'],
    ['STAT_VARIETAS', '25+', 'Angka statistik varietas biji kopi'],
    ['STAT_PELANGGAN', '50K+', 'Angka statistik total pelanggan puas'],
    ['STAT_RATING', '4.9', 'Angka rata-rata kepuasan pelanggan'],
    ['FOTO_BG_HERO', 'https://images.unsplash.com/photo-1514066558159-fc8c737ef259?auto=format&fit=crop&w=1600&q=80', 'URL foto latar belakang atmosferik di Hero section'],
    ['FOTO_HERO', 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=85', 'URL foto utama penyajian kopi di Hero section'],
    ['FOTO_ABOUT', 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85', 'URL foto barista/latte art di bagian Tentang Kami'],
    ['FOTO_INTERIOR', 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80', 'URL/Upload foto suasana utama Cozy Lounge'],
    ['FOTO_LOUNGE_2', 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1000&q=80', 'URL/Upload foto sudut Espresso Bar Cozy Lounge'],
    ['FOTO_LOUNGE_3', 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1000&q=80', 'URL/Upload foto sudut Quiet Corner Cozy Lounge'],
    ['FOTO_CTA', 'https://images.unsplash.com/photo-1524671710025-d79530c2f957?auto=format&fit=crop&w=900&q=85', 'URL foto kopi di Banner CTA bawah'],
    ['URL_VIDEO_PROMO', '', 'URL video MP4 atau YouTube untuk bagian Video Reel Kedai (opsional)'],
    ['URL_WEBAPP', '', 'URL publik Web App Google Apps Script (/exec) untuk generator link promosi'],
    ['SOSMED_IG', 'https://instagram.com/roastandbrew.coffee', 'Link akun Instagram resmi kedai'],
    ['SOSMED_TIKTOK', 'https://tiktok.com/@roastandbrew.coffee', 'Link akun TikTok resmi kedai'],
    ['SOSMED_FB', 'https://facebook.com/roastandbrewcoffee', 'Link halaman Facebook resmi kedai'],
    ['SOSMED_YT', '', 'Link channel YouTube resmi kedai (opsional)']
  ];

  if (settingSheet.getLastRow() <= 1) {
    settingSheet.getRange(2, 1, defaultSettingsList.length, 3).setValues(defaultSettingsList);
  } else {
    var existingKeys = settingSheet.getRange(2, 1, settingSheet.getLastRow() - 1, 1).getDisplayValues().map(function (r) {
      return String(r[0] || '').trim();
    });
    defaultSettingsList.forEach(function (pair) {
      if (existingKeys.indexOf(pair[0]) === -1) {
        settingSheet.appendRow(pair);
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
