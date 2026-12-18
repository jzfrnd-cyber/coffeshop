/**
 * Roast & Brew Coffee - Backend Controller & API
 * Standar ZettBOT v4.1:
 * - Index-Based Column Mapping (COL) + getDisplayValues()
 * - LockService + MAX+1 Incremental ID Generator
 * - Backend Search, Filter & Pagination (Limit & Offset)
 * - SpreadsheetApp.flush() pada setiap mutasi data
 * - ScriptProperties untuk PIN Admin
 */

var COL_MENU = {
  ID: 0,
  NAMA: 1,
  KATEGORI: 2,
  KOMPOSISI: 3,
  HARGA: 4,
  RATING: 5,
  POPULER: 6,
  STATUS: 7,
  URL_GAMBAR: 8,
  UPDATED_AT: 9
};

var COL_ORDER = {
  ID: 0,
  TANGGAL: 1,
  NAMA_PELANGGAN: 2,
  NO_HP: 3,
  JENIS_LAYANAN: 4,
  DETAIL_LOKASI: 5,
  ITEMS_JSON: 6,
  RINGKASAN_ITEM: 7,
  TOTAL_HARGA: 8,
  METODE_BAYAR: 9,
  STATUS_PESANAN: 10,
  CATATAN: 11,
  KODE_PROMO: 12,
  DISKON: 13,
  STATUS_BAYAR: 14,
  REF_PEMBAYARAN: 15
};

var COL_PROMO = {
  ID: 0,
  KODE: 1,
  JUDUL: 2,
  TIPE: 3,
  NILAI: 4,
  MIN_BELANJA: 5,
  KUOTA: 6,
  TERPAKAI: 7,
  STATUS: 8
};

var COL_REVIEW = {
  ID: 0,
  TANGGAL: 1,
  NAMA: 2,
  RATING: 3,
  KOMENTAR: 4,
  STATUS_TAMPIL: 5
};

var COL_NEWSLETTER = {
  ID: 0,
  TANGGAL: 1,
  EMAIL: 2,
  STATUS: 3
};

var COL_SETTING = {
  KUNCI: 0,
  NILAI: 1,
  KETERANGAN: 2
};

/**
 * Entry point Web App Google Apps Script (Mendukung Web App & Hybrid PWA JSON API)
 */
function doGet(e) {
  ensureInitializedLight_();
  var params = (e && e.parameter) ? e.parameter : {};

  if (params.api === 'ping') {
    return jsonResponse_({ ok: true, service: 'Roast & Brew Coffee API', apiVersion: '2026.12.18-v5', timestamp: nowWib_() });
  }
  if (params.api === 'storefront') {
    var initPromo = sanitizeText_(params.promo || '', 40).toUpperCase();
    return jsonResponse_(getInitialStorefrontData(initPromo));
  }

  var template = HtmlService.createTemplateFromFile('index');
  template.INITIAL_PROMO = sanitizeText_(params.promo || '', 40).toUpperCase();
  template.INITIAL_REF = sanitizeText_(params.ref || '', 40);
  template.INITIAL_MENU = sanitizeText_(params.menu || '', 40);
  return template
    .evaluate()
    .setTitle('Roast & Brew Coffee — Artisan Coffee & Online Order')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Endpoint JSON API untuk Frontend PWA / Android APK (menggunakan text/plain agar bebas CORS preflight)
 */
function doPost(e) {
  try {
    ensureInitializedLight_();
    var rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var req = JSON.parse(rawBody);
    var fnName = String(req.fn || '').trim();
    var args = Array.isArray(req.args) ? req.args : [];

    var apiMap = {
      getInitialStorefrontData: getInitialStorefrontData,
      getMenus: getMenus,
      getReviews: getReviews,
      rateMenu: rateMenu,
      validatePromoCode: validatePromoCode,
      createOrder: createOrder,
      confirmOrderPayment: confirmOrderPayment,
      getOrderStatusPublic: getOrderStatusPublic,
      submitReview: submitReview,
      subscribeNewsletter: subscribeNewsletter,
      getAdminSecurityStatus: getAdminSecurityStatus,
      setupInitialAdminPin: setupInitialAdminPin,
      requestAdminPasswordReset: requestAdminPasswordReset,
      confirmAdminPasswordReset: confirmAdminPasswordReset,
      verifyAdminPin: verifyAdminPin,
      loginAdminAndLoadOverview: loginAdminAndLoadOverview,
      getAdminOverview: getAdminOverview,
      getOrders: getOrders,
      updateOrderStatus: updateOrderStatus,
      saveMenu: saveMenu,
      deleteMenu: deleteMenu,
      syncRecommendedMenus: syncRecommendedMenus,
      getReportData: getReportData,
      getAdminEngagementData: getAdminEngagementData,
      toggleReviewVisibility: toggleReviewVisibility,
      saveStoreSettings: saveStoreSettings,
      getPromos: getPromos,
      savePromo: savePromo,
      deletePromo: deletePromo
    };

    if (!apiMap.hasOwnProperty(fnName)) {
      return jsonResponse_({ error: true, message: 'Endpoint API tidak dikenal: ' + fnName });
    }

    var result = apiMap[fnName].apply(null, args);
    return jsonResponse_(result);
  } catch (err) {
    return jsonResponse_({
      error: true,
      message: (err && err.message) ? err.message : 'Terjadi kesalahan pada server API.'
    });
  }
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Helper untuk menyertakan file CSS dan JS modular ke index.html
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Memastikan sheet inti tersedia tanpa menjalankan seed berat jika sudah ada.
 */
function ensureInitializedLight_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return;
  if (!ss.getSheetByName('MenuKopi')) {
    setupDatabase();
  }
}

/**
 * Helper waktu standar WIB (Asia/Jakarta)
 */
function nowWib_() {
  return Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
}

/**
 * Helper sanitasi string agar aman dari formula injection Google Sheets
 */
function sanitizeText_(val, maxLen) {
  var s = String(val === null || val === undefined ? '' : val).trim();
  if (maxLen && s.length > maxLen) {
    s = s.substring(0, maxLen);
  }
  if (/^[=+\-@]/.test(s)) {
    s = "'" + s;
  }
  return s;
}

/**
 * Sanitasi aman URL gambar atau base64 raster terkompresi (PNG/JPEG/WebP), blokir SVG/script
 */
function sanitizeMediaValue_(val, maxLen) {
  var s = String(val === null || val === undefined ? '' : val).trim();
  if (!s) return '';
  var limit = maxLen || 48500;
  if (s.indexOf('data:image/') === 0) {
    if (s.length <= 450) {
      return '';
    }
    if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(s) && s.length <= limit) {
      return s;
    }
    throw new Error('Ukuran gambar upload melebihi batas sel Google Sheets (maks ~48 KB setelah kompresi).');
  }
  return sanitizeText_(s, 500);
}

/**
 * Validasi format warna Hex (#RRGGBB)
 */
function sanitizeHexColor_(val, fallback) {
  var s = String(val === null || val === undefined ? '' : val).trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(s)) {
    return s.toUpperCase();
  }
  return fallback;
}

/**
 * Helper konversi angka aman dari display value (mendukung format Indonesia "4,9" & "32.000")
 */
function parseNumberSafe_(val) {
  if (typeof val === 'number') return val;
  var s = String(val === null || val === undefined ? '0' : val).trim();
  if (!s) return 0;
  if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, '');
  } else if (/^-?\d{1,3}(,\d{3})+$/.test(s)) {
    s = s.replace(/,/g, '');
  } else if (/^-?\d+,\d+$/.test(s)) {
    s = s.replace(',', '.');
  } else {
    s = s.replace(/[^0-9.\-]/g, '');
  }
  var num = parseFloat(s);
  return isNaN(num) ? 0 : num;
}

/**
 * Helper khusus rating agar selalu akurat di rentang 1.0 - 5.0 (mencegah 4,9 terbaca 49)
 */
function parseRatingSafe_(val) {
  var num = parseNumberSafe_(val);
  if (num > 5 && num <= 50) {
    num = num / 10;
  }
  if (num < 1) return 4.8;
  if (num > 5) return 5.0;
  return Math.round(num * 10) / 10;
}

/**
 * Generator ID Sekuensial Anti-Tabrakan (MAX + 1)
 */
function generateNextId_(sheet, colIdx, prefix, dateFormatPattern) {
  var period = Utilities.formatDate(new Date(), 'Asia/Jakarta', dateFormatPattern);
  var fullPrefix = prefix + '-' + period + '-';
  var lastRow = sheet.getLastRow();
  var maxSeq = 0;

  if (lastRow > 1) {
    var ids = sheet.getRange(2, colIdx + 1, lastRow - 1, 1).getDisplayValues();
    for (var i = 0; i < ids.length; i++) {
      var idStr = String(ids[i][0] || '').trim();
      if (idStr.indexOf(fullPrefix) === 0) {
        var seqPart = parseInt(idStr.substring(fullPrefix.length), 10);
        if (!isNaN(seqPart) && seqPart > maxSeq) {
          maxSeq = seqPart;
        }
      }
    }
  }

  var nextNum = maxSeq + 1;
  var padded = ('000' + nextNum).slice(-3);
  return fullPrefix + padded;
}

/**
 * Memetakan baris sheet ke object secara aman berdasarkan COL index
 */
function mapMenuRow_(row) {
  return {
    id: row[COL_MENU.ID],
    nama: row[COL_MENU.NAMA],
    kategori: row[COL_MENU.KATEGORI],
    komposisi: row[COL_MENU.KOMPOSISI],
    harga: parseNumberSafe_(row[COL_MENU.HARGA]),
    rating: parseRatingSafe_(row[COL_MENU.RATING]),
    populer: row[COL_MENU.POPULER],
    status: row[COL_MENU.STATUS],
    urlGambar: row[COL_MENU.URL_GAMBAR],
    updatedAt: row[COL_MENU.UPDATED_AT]
  };
}

function mapOrderRow_(row) {
  var parsedItems = [];
  try {
    parsedItems = JSON.parse(row[COL_ORDER.ITEMS_JSON] || '[]');
  } catch (e) {
    parsedItems = [];
  }
  return {
    id: row[COL_ORDER.ID],
    tanggal: row[COL_ORDER.TANGGAL],
    namaPelanggan: row[COL_ORDER.NAMA_PELANGGAN],
    noHp: row[COL_ORDER.NO_HP],
    jenisLayanan: row[COL_ORDER.JENIS_LAYANAN],
    detailLokasi: row[COL_ORDER.DETAIL_LOKASI],
    items: parsedItems,
    ringkasanItem: row[COL_ORDER.RINGKASAN_ITEM],
    totalHarga: parseNumberSafe_(row[COL_ORDER.TOTAL_HARGA]),
    metodeBayar: row[COL_ORDER.METODE_BAYAR],
    statusPesanan: row[COL_ORDER.STATUS_PESANAN],
    catatan: row[COL_ORDER.CATATAN],
    kodePromo: row[COL_ORDER.KODE_PROMO] || '',
    diskon: parseNumberSafe_(row[COL_ORDER.DISKON] || 0),
    statusBayar: row[COL_ORDER.STATUS_BAYAR] || (row[COL_ORDER.METODE_BAYAR] === 'Tunai' ? 'Bayar di Kasir' : 'Menunggu Bayar'),
    refPembayaran: row[COL_ORDER.REF_PEMBAYARAN] || ''
  };
}

/**
 * Memastikan kolom Status Bayar & Ref Pembayaran tersedia di DataPesanan (Safe Migration)
 */
function ensureOrderPaymentColumns_(sheet) {
  if (!sheet) return;
  var lastCol = sheet.getLastColumn();
  if (lastCol < 16) {
    var headers = ['Kode Promo', 'Diskon', 'Status Bayar', 'Ref Pembayaran'];
    for (var col = Math.max(12, lastCol) + 1; col <= 16; col++) {
      var idx = col - 13;
      if (idx >= 0 && idx < headers.length) {
        sheet.getRange(1, col).setValue(headers[idx]).setFontWeight('bold').setBackground('#1A1411').setFontColor('#D6A87C');
      }
    }
  }
}

function mapReviewRow_(row) {
  return {
    id: row[COL_REVIEW.ID],
    tanggal: row[COL_REVIEW.TANGGAL],
    nama: row[COL_REVIEW.NAMA],
    rating: parseRatingSafe_(row[COL_REVIEW.RATING]),
    komentar: row[COL_REVIEW.KOMENTAR],
    statusTampil: row[COL_REVIEW.STATUS_TAMPIL]
  };
}

function mapPromoRow_(row) {
  return {
    id: row[COL_PROMO.ID],
    kode: String(row[COL_PROMO.KODE] || '').trim().toUpperCase(),
    judul: row[COL_PROMO.JUDUL],
    tipe: row[COL_PROMO.TIPE],
    nilai: parseNumberSafe_(row[COL_PROMO.NILAI]),
    minBelanja: parseNumberSafe_(row[COL_PROMO.MIN_BELANJA]),
    kuota: parseNumberSafe_(row[COL_PROMO.KUOTA]),
    terpakai: parseNumberSafe_(row[COL_PROMO.TERPAKAI]),
    status: row[COL_PROMO.STATUS]
  };
}

/**
 * Mengambil seluruh pengaturan toko sebagai key-value object
 */
function getSettingsMap_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('PengaturanToko');
  var result = {
    NAMA_TOKO: 'Roast & Brew Coffee',
    BRAND_SUBTITLE: 'ARTISAN ROASTERY & ESPRESSO BAR',
    LOGO_URL: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/logo-coffee-shop.jpg',
    WARNA_UTAMA: '#D6A87C',
    WARNA_AKSEN: '#C96E42',
    WARNA_LATAR: '#0E0A08',
    JAM_OPERASIONAL: 'Setiap Hari, 08:00 - 22:00 WIB',
    TAGLINE_HERO: 'Unlock a Superior Taste in Every Sip!',
    HERO_EYEBROW: 'ARTISAN ROASTERY • FRESHLY BREWED',
    SUBJUDUL_HERO: 'Kopi bukan sekadar minuman, melainkan seni. Kami mengundang Anda menikmati perjalanan rasa dari biji pilihan hingga cangkir sempurna.',
    SIGNATURE_KICKER: 'SIGNATURE VIDEO SPOTLIGHT',
    SIGNATURE_TITLE: 'Racikan Andalan Barista',
    CATALOG_KICKER: 'PAPAN MENU LENGKAP',
    CATALOG_TITLE: 'Pilih Racikan Favorit Anda',
    FOTO_BG_MENU: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/lounge-bar-counter.jpg',
    PHILOSOPHY_KICKER: 'OUR PHILOSOPHY',
    PHILOSOPHY_TITLE: 'Tentang Roast & Brew Coffee',
    PHILOSOPHY_DESC: 'Kami percaya secangkir kopi mempertemukan banyak cerita. Baik saat pagi yang tenang maupun berbincang hangat bersama sahabat, setiap seduhan dari biji pilihan kami hadir untuk menemani momen terbaik Anda.',
    PROFIL_KISAH: 'Berdiri sejak 2016 sebagai rumah sangrai kecil dengan fokus pada biji Arabika Nusantara petik merah dan pelayanan hangat bergaya modern.',
    PROFIL_FASILITAS: 'Wi-Fi Cepat, Stopkontak Tiap Meja, Indoor AC & Outdoor, Parkir Luas, Ruang Meeting',
    LINK_MAPS: 'https://maps.google.com/?q=Senopati+Jakarta+Selatan',
    LOUNGE_KICKER: 'COZY LOUNGE & STORY REEL',
    LOUNGE_TITLE: 'A Cozy Dark-Luxury Lounge for Coffee Lovers',
    CTA_KICKER: 'RACIKAN SPESIAL HARI INI • QRIS & STRUK INSTAN',
    CTA_TITLE: 'Siap Menikmati Kopi Sempurna Hari Ini?',
    CTA_DESC: 'Pilih racikan kopi, teh, atau pendamping hangat untuk Dine-In, Takeaway, maupun Delivery dengan pembayaran QRIS real & pelacakan langsung.',
    CTA_BUTTON: 'Pesan Sekarang',
    ALAMAT_TOKO: 'Jl. Senopati Artisan No. 88, Jakarta Selatan',
    NO_WHATSAPP: '0812-8800-9911',
    INFO_TRANSFER: 'BCA 8820-1145-99 a/n Roast & Brew Coffee',
    KURS_USD: '16000',
    GLOBAL_PAY_LABEL: 'Online Pay (Mayar / Lynk.id / Wise)',
    GLOBAL_PAY_LINK: '',
    QRIS_PAYLOAD: '',
    QRIS_IMAGE_URL: '',
    TAHUN_BERDIRI: '2016',
    STAT_PENGALAMAN: '10+',
    STAT_VARIETAS: '20+',
    STAT_PELANGGAN: '50K+',
    STAT_RATING: '4.9',
    FOTO_BG_HERO: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/hero-barista-brew.jpg',
    FOTO_HERO: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/hero-latte-croissant.jpg',
    FOTO_ABOUT: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/lounge-bar-counter.jpg',
    FOTO_INTERIOR: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/lounge-dark-amber.jpg',
    FOTO_LOUNGE_2: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/lounge-bar-counter.jpg',
    FOTO_LOUNGE_3: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/lounge-velvet-sofa.jpg',
    FOTO_CTA: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/hero-latte-croissant.jpg',
    URL_VIDEO_SIGNATURE: '',
    URL_VIDEO_PROMO: '',
    URL_WEBAPP: '',
    SOSMED_IG: 'https://instagram.com/roastandbrew.coffee',
    SOSMED_TIKTOK: 'https://tiktok.com/@roastandbrew.coffee',
    SOSMED_FB: 'https://facebook.com/roastandbrewcoffee',
    SOSMED_YT: ''
  };

  var legacyUnsplashUrls = {
    'https://images.unsplash.com/photo-1514066558159-fc8c737ef259?auto=format&fit=crop&w=1600&q=80': 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/hero-barista-brew.jpg',
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=85': 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/hero-latte-croissant.jpg',
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85': 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/lounge-bar-counter.jpg',
    'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80': 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/lounge-dark-amber.jpg',
    'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1000&q=80': 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/lounge-bar-counter.jpg',
    'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1000&q=80': 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/lounge-velvet-sofa.jpg',
    'https://images.unsplash.com/photo-1524671710025-d79530c2f957?auto=format&fit=crop&w=900&q=85': 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/hero-latte-croissant.jpg'
  };

  if (sheet && sheet.getLastRow() > 1) {
    var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 3).getDisplayValues();
    rows.forEach(function (row) {
      var key = String(row[COL_SETTING.KUNCI] || '').trim();
      var val = String(row[COL_SETTING.NILAI] || '').trim();
      if (key) {
        if (key === 'LOGO_URL' && !val) {
          result[key] = result.LOGO_URL;
        } else if (key.indexOf('FOTO_') === 0 && legacyUnsplashUrls[val]) {
          result[key] = legacyUnsplashUrls[val];
        } else if (key.indexOf('FOTO_') === 0 && !val) {
          result[key] = result[key] || '';
        } else {
          result[key] = row[COL_SETTING.NILAI];
        }
      }
    });
  }

  if (!result.URL_WEBAPP) {
    try {
      var serviceUrl = ScriptApp.getService().getUrl();
      if (serviceUrl) result.URL_WEBAPP = serviceUrl;
    } catch (err) {
      // Abaikan jika belum di-deploy
    }
  }
  return result;
}

/**
 * Load awal Storefront dalam 1 panggilan efisien (Settings + Popular + Initial Menu Page + Reviews + Active Promo)
 */
function getInitialStorefrontData(initialPromoCode) {
  ensureInitializedLight_();
  var settings = getSettingsMap_();
  var popularResult = getMenus({ category: 'Semua', popularOnly: true, page: 1, limit: 12, includeUnavailable: false });
  var menuResult = getMenus({ category: 'Semua', query: '', page: 1, limit: 20, includeUnavailable: true });
  var reviewResult = getReviews({ page: 1, limit: 6, includeHidden: false });
  var activePromo = null;

  if (initialPromoCode) {
    var promoCheck = evaluatePromoInternal_(initialPromoCode, 0, true);
    if (promoCheck.valid) {
      activePromo = promoCheck.promo;
    }
  }

  return {
    success: true,
    apiVersion: '2026.12.18-v5',
    pinConfigured: isAdminPinConfigured_(),
    settings: settings,
    popularMenus: popularResult.items,
    menus: menuResult,
    reviews: reviewResult,
    activePromo: activePromo
  };
}

/**
 * Search, Filter & Pagination Murni di Backend untuk MenuKopi
 */
function getMenus(params) {
  params = params || {};
  var query = String(params.query || '').trim().toLowerCase();
  var category = String(params.category || 'Semua').trim();
  var popularOnly = Boolean(params.popularOnly);
  var includeUnavailable = Boolean(params.includeUnavailable);
  var page = Math.max(1, parseInt(params.page || 1, 10));
  var limit = Math.max(1, Math.min(50, parseInt(params.limit || 6, 10)));

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('MenuKopi');
  if (!sheet || sheet.getLastRow() <= 1) {
    return { items: [], total: 0, page: page, limit: limit, hasMore: false, categories: [] };
  }

  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 10).getDisplayValues();
  var categoriesMap = {};
  var filtered = [];

  for (var i = 0; i < rows.length; i++) {
    var item = mapMenuRow_(rows[i]);
    if (!item.id) continue;

    if (item.kategori) {
      categoriesMap[item.kategori] = true;
    }

    if (!includeUnavailable && item.status !== 'Tersedia') continue;
    if (popularOnly && item.populer !== 'Ya') continue;
    if (category && category !== 'Semua' && item.kategori !== category) continue;

    if (query) {
      var haystack = (item.id + ' ' + item.nama + ' ' + item.kategori + ' ' + item.komposisi).toLowerCase();
      if (haystack.indexOf(query) === -1) continue;
    }

    filtered.push(item);
  }

  var total = filtered.length;
  var offset = (page - 1) * limit;
  var sliced = filtered.slice(offset, offset + limit);

  return {
    items: sliced,
    total: total,
    page: page,
    limit: limit,
    hasMore: offset + sliced.length < total,
    categories: Object.keys(categoriesMap)
  };
}

/**
 * Mengambil rekomendasi ID Menu berikutnya untuk form Admin
 */
function getNextMenuIdPreview() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('MenuKopi');
  return generateNextId_(sheet, COL_MENU.ID, 'MNU', 'yyyyMM');
}

/**
 * Membuat Pesanan Baru (Dine-In / Takeaway / Delivery + QRIS / Tunai / Transfer)
 * Menghitung ulang harga dari sheet MenuKopi di backend agar aman dari manipulasi klien.
 */
function createOrder(payload) {
  if (!payload || !payload.items || !payload.items.length) {
    throw new Error('Keranjang belanja masih kosong.');
  }

  var namaPelanggan = sanitizeText_(payload.namaPelanggan, 80);
  var noHp = sanitizeText_(payload.noHp, 30);
  var jenisLayanan = sanitizeText_(payload.jenisLayanan, 30);
  var detailLokasi = sanitizeText_(payload.detailLokasi, 160);
  var metodeBayar = sanitizeText_(payload.metodeBayar, 30);
  var catatan = sanitizeText_(payload.catatan, 240);

  if (!namaPelanggan) throw new Error('Nama pelanggan wajib diisi.');
  if (!noHp) throw new Error('Nomor HP / WhatsApp wajib diisi.');
  if (['Dine-In', 'Takeaway', 'Delivery'].indexOf(jenisLayanan) === -1) {
    throw new Error('Jenis layanan tidak valid.');
  }
  if (jenisLayanan === 'Dine-In' && !detailLokasi) {
    throw new Error('Nomor meja wajib diisi untuk layanan Dine-In.');
  }
  if (jenisLayanan === 'Delivery' && !detailLokasi) {
    throw new Error('Alamat pengantaran wajib diisi untuk layanan Delivery.');
  }
  if (jenisLayanan === 'Takeaway' && !detailLokasi) {
    detailLokasi = 'Ambil di Kasir';
  }
  if (['QRIS', 'Tunai', 'Transfer', 'Online Pay'].indexOf(metodeBayar) === -1) {
    throw new Error('Metode pembayaran tidak valid.');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var menuSheet = ss.getSheetByName('MenuKopi');
    var orderSheet = ss.getSheetByName('DataPesanan');

    // Bangun peta harga resmi dari database MenuKopi
    var menuMap = {};
    if (menuSheet && menuSheet.getLastRow() > 1) {
      var menuRows = menuSheet.getRange(2, 1, menuSheet.getLastRow() - 1, 10).getDisplayValues();
      for (var i = 0; i < menuRows.length; i++) {
        var m = mapMenuRow_(menuRows[i]);
        menuMap[m.id] = m;
      }
    }

    var sizeSurchargeMap = {
      Regular: 0,
      Small: 0,
      Reguler: 0,
      Medium: 3000,
      Large: 5000,
      'Large 16 oz': 4000,
      Jumbo: 6000,
      Upsize: 6000
    };
    var allowedSugars = [
      'Normal', 'Less Sugar', 'No Sugar', 'Less Ice', 'Tanpa Es',
      'Original', 'Sambal / Mayo', 'Pedas Mantap', 'Pedas Sedang', 'Extra Pedas'
    ];
    var addonSurchargeMap = {
      Standar: 0,
      'Saus Sambal / Mayo': 0,
      'Extra Espresso': 5000,
      'Extra Shot': 6000,
      'Oat Milk': 6000,
      'Salted Cream': 5000,
      'Boba / Jelly': 5000,
      'Cheese Foam': 5000,
      'Extra Buah': 3000,
      'Mint & Lime': 3000,
      'Extra Keju': 4000,
      'Telur / Topping': 5000
    };

    var verifiedItems = [];
    var summaryParts = [];
    var totalHarga = 0;

    for (var j = 0; j < payload.items.length; j++) {
      var reqItem = payload.items[j];
      var menuId = String(reqItem.id || '').trim();
      var qty = parseInt(reqItem.qty, 10);
      if (!menuId || isNaN(qty) || qty < 1 || qty > 99) continue;

      var dbMenu = menuMap[menuId];
      if (!dbMenu) {
        throw new Error('Menu dengan kode ' + menuId + ' tidak ditemukan.');
      }
      if (dbMenu.status !== 'Tersedia') {
        throw new Error('Maaf, menu "' + dbMenu.nama + '" sedang habis.');
      }

      var isFood = dbMenu.kategori === 'Food & Snack' || dbMenu.kategori === 'Pastry & Snack';
      var defaultSize = isFood ? 'Reguler' : 'Regular';
      var defaultSugar = isFood ? 'Original' : 'Normal';
      var size = sizeSurchargeMap.hasOwnProperty(reqItem.size) ? String(reqItem.size) : defaultSize;
      var sugar = allowedSugars.indexOf(reqItem.sugar) !== -1 ? String(reqItem.sugar) : defaultSugar;
      var addon = addonSurchargeMap.hasOwnProperty(reqItem.addon) ? String(reqItem.addon) : 'Standar';

      var sizeFee = sizeSurchargeMap[size] || 0;
      var addonFee = addonSurchargeMap[addon] || 0;
      var unitPrice = dbMenu.harga + sizeFee + addonFee;
      var subtotal = unitPrice * qty;
      totalHarga += subtotal;

      var vParts = [size];
      if (sugar !== defaultSugar) vParts.push(sugar);
      if (addon !== 'Standar') vParts.push(addon);
      var variantLabel = vParts.join(' • ');

      var displayName = variantLabel ? (dbMenu.nama + ' [' + variantLabel + ']') : dbMenu.nama;
      verifiedItems.push({
        id: dbMenu.id,
        nama: displayName,
        varian: variantLabel,
        qty: qty,
        harga: unitPrice,
        subtotal: subtotal
      });
      summaryParts.push(displayName + ' (x' + qty + ')');
    }

    if (verifiedItems.length === 0) {
      throw new Error('Tidak ada item pesanan yang valid.');
    }

    var subtotalBelanja = totalHarga;
    var appliedKode = sanitizeText_(payload.kodePromo || '', 40).toUpperCase();
    var diskon = 0;
    var promoRowNum = 0;

    if (appliedKode) {
      var promoEval = evaluatePromoInternal_(appliedKode, subtotalBelanja, false);
      if (!promoEval.valid) {
        throw new Error(promoEval.message || 'Kode promo tidak berlaku.');
      }
      diskon = promoEval.discountAmount;
      promoRowNum = promoEval.rowNumber;
    }

    var finalTotal = Math.max(0, subtotalBelanja - diskon);
    var orderId = generateNextId_(orderSheet, COL_ORDER.ID, 'ORD', 'yyyyMMdd');
    var timestamp = nowWib_();
    var paymentConfirmed = Boolean(payload && payload.paymentConfirmed);
    var paymentRef = sanitizeText_(payload && payload.paymentRef, 80);
    var statusAwal = 'Menunggu';
    var statusBayar = 'Bayar di Kasir';

    if (metodeBayar === 'QRIS' || metodeBayar === 'Transfer') {
      if (paymentConfirmed) {
        statusAwal = 'Verifikasi Bayar';
        statusBayar = 'Konfirmasi Terkirim';
        if (!paymentRef) paymentRef = metodeBayar + '-' + timestamp.replace(/[^0-9]/g, '').slice(-6);
      } else {
        statusAwal = 'Menunggu';
        statusBayar = 'Menunggu Bayar';
      }
    }

    ensureOrderPaymentColumns_(orderSheet);
    orderSheet.appendRow([
      orderId,
      timestamp,
      namaPelanggan,
      noHp,
      jenisLayanan,
      detailLokasi,
      JSON.stringify(verifiedItems),
      summaryParts.join(', '),
      finalTotal,
      metodeBayar,
      statusAwal,
      catatan,
      appliedKode,
      diskon,
      statusBayar,
      paymentRef
    ]);

    if (promoRowNum > 0) {
      var promoSheet = ss.getSheetByName('PromoKopi');
      var curUsed = parseNumberSafe_(promoSheet.getRange(promoRowNum, COL_PROMO.TERPAKAI + 1).getDisplayValue());
      promoSheet.getRange(promoRowNum, COL_PROMO.TERPAKAI + 1).setValue(curUsed + 1);
    }

    SpreadsheetApp.flush();

    return {
      success: true,
      order: {
        id: orderId,
        tanggal: timestamp,
        namaPelanggan: namaPelanggan,
        noHp: noHp,
        jenisLayanan: jenisLayanan,
        detailLokasi: detailLokasi,
        items: verifiedItems,
        ringkasanItem: summaryParts.join(', '),
        subtotalHarga: subtotalBelanja,
        kodePromo: appliedKode,
        diskon: diskon,
        totalHarga: finalTotal,
        metodeBayar: metodeBayar,
        statusPesanan: statusAwal,
        catatan: catatan,
        statusBayar: statusBayar,
        refPembayaran: paymentRef
      }
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Konfirmasi Pembayaran oleh Pelanggan (QRIS / Transfer) agar langsung terlihat berjalan oleh Barista
 */
function confirmOrderPayment(orderId, refText) {
  var idClean = sanitizeText_(orderId, 40);
  if (!idClean) throw new Error('ID Order wajib diisi.');
  var refClean = sanitizeText_(refText, 80) || ('PAY-' + nowWib_().replace(/[^0-9]/g, '').slice(-6));

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('DataPesanan');
    if (!sheet || sheet.getLastRow() <= 1) throw new Error('Pesanan tidak ditemukan.');
    ensureOrderPaymentColumns_(sheet);

    var ids = sheet.getRange(2, COL_ORDER.ID + 1, sheet.getLastRow() - 1, 1).getDisplayValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]).trim() === idClean) {
        var rowNum = i + 2;
        var curStatus = String(sheet.getRange(rowNum, COL_ORDER.STATUS_PESANAN + 1).getDisplayValue() || '').trim();
        var nextOrderStatus = (curStatus === 'Menunggu' || !curStatus) ? 'Verifikasi Bayar' : curStatus;
        sheet.getRange(rowNum, COL_ORDER.STATUS_PESANAN + 1).setValue(nextOrderStatus);
        sheet.getRange(rowNum, COL_ORDER.STATUS_BAYAR + 1).setValue('Konfirmasi Terkirim');
        sheet.getRange(rowNum, COL_ORDER.REF_PEMBAYARAN + 1).setValue(refClean);
        SpreadsheetApp.flush();
        return {
          success: true,
          id: idClean,
          statusPesanan: nextOrderStatus,
          statusBayar: 'Konfirmasi Terkirim',
          refPembayaran: refClean
        };
      }
    }
    throw new Error('ID Pesanan tidak ditemukan.');
  } finally {
    lock.releaseLock();
  }
}

/**
 * Cek Status Pesanan Publik untuk Live Order Tracker Pelanggan (tanpa membocorkan data pribadi)
 */
function getOrderStatusPublic(orderId) {
  var idClean = sanitizeText_(orderId, 40);
  if (!idClean) return { success: false, message: 'ID Order tidak valid.' };

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('DataPesanan');
  if (!sheet || sheet.getLastRow() <= 1) return { success: false, message: 'Pesanan tidak ditemukan.' };

  var colCount = Math.min(16, Math.max(12, sheet.getLastColumn()));
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, colCount).getDisplayValues();
  for (var i = rows.length - 1; i >= 0; i--) {
    if (String(rows[i][COL_ORDER.ID] || '').trim() === idClean) {
      var o = mapOrderRow_(rows[i]);
      return {
        success: true,
        order: {
          id: o.id,
          tanggal: o.tanggal,
          namaPelanggan: o.namaPelanggan,
          jenisLayanan: o.jenisLayanan,
          detailLokasi: o.detailLokasi,
          ringkasanItem: o.ringkasanItem,
          totalHarga: o.totalHarga,
          metodeBayar: o.metodeBayar,
          statusPesanan: o.statusPesanan,
          statusBayar: o.statusBayar,
          refPembayaran: o.refPembayaran
        }
      };
    }
  }
  return { success: false, message: 'Pesanan tidak ditemukan.' };
}

/**
 * Mengambil ulasan pelanggan dengan pagination backend
 */
/**
 * Pelanggan memberikan rating bintang (1-5) langsung pada sebuah menu di MenuKopi
 */
function rateMenu(menuId, starInput) {
  var idClean = sanitizeText_(menuId, 40);
  var star = parseInt(starInput, 10);
  if (!idClean || isNaN(star) || star < 1 || star > 5) {
    throw new Error('Rating harus antara 1 sampai 5 bintang.');
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('MenuKopi');
    if (!sheet || sheet.getLastRow() <= 1) throw new Error('Menu tidak ditemukan.');
    var ids = sheet.getRange(2, COL_MENU.ID + 1, sheet.getLastRow() - 1, 1).getDisplayValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]).trim() === idClean) {
        var rowNum = i + 2;
        var curRating = parseRatingSafe_(sheet.getRange(rowNum, COL_MENU.RATING + 1).getDisplayValue());
        var nextRating = Math.round(((curRating * 4 + star) / 5) * 10) / 10;
        nextRating = Math.max(1.0, Math.min(5.0, nextRating));
        sheet.getRange(rowNum, COL_MENU.RATING + 1).setValue(nextRating);
        SpreadsheetApp.flush();
        return { success: true, id: idClean, rating: nextRating, userStar: star };
      }
    }
    throw new Error('Menu tidak ditemukan.');
  } finally {
    lock.releaseLock();
  }
}

function getReviews(params) {
  params = params || {};
  var includeHidden = Boolean(params.includeHidden);
  var page = Math.max(1, parseInt(params.page || 1, 10));
  var limit = Math.max(1, Math.min(50, parseInt(params.limit || 6, 10)));

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('UlasanPelanggan');
  if (!sheet || sheet.getLastRow() <= 1) {
    return { items: [], total: 0, page: page, limit: limit, hasMore: false };
  }

  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 6).getDisplayValues();
  var list = [];
  for (var i = rows.length - 1; i >= 0; i--) {
    var rev = mapReviewRow_(rows[i]);
    if (!rev.id) continue;
    if (!includeHidden && rev.statusTampil !== 'Tampil') continue;
    list.push(rev);
  }

  var total = list.length;
  var offset = (page - 1) * limit;
  var sliced = list.slice(offset, offset + limit);

  return {
    items: sliced,
    total: total,
    page: page,
    limit: limit,
    hasMore: offset + sliced.length < total
  };
}

/**
 * Mengirim ulasan pelanggan baru ke Google Sheets
 */
function submitReview(payload) {
  var nama = sanitizeText_(payload && payload.nama, 60);
  var komentar = sanitizeText_(payload && payload.komentar, 320);
  var rating = parseInt(payload && payload.rating, 10);

  if (!nama) throw new Error('Nama Anda wajib diisi.');
  if (!komentar) throw new Error('Komentar ulasan wajib diisi.');
  if (isNaN(rating) || rating < 1 || rating > 5) rating = 5;

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('UlasanPelanggan');
    var revId = generateNextId_(sheet, COL_REVIEW.ID, 'REV', 'yyyyMM');
    var timestamp = nowWib_();

    sheet.appendRow([revId, timestamp, nama, rating, komentar, 'Tampil']);
    SpreadsheetApp.flush();

    return {
      success: true,
      review: {
        id: revId,
        tanggal: timestamp,
        nama: nama,
        rating: rating,
        komentar: komentar,
        statusTampil: 'Tampil'
      }
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Mendaftarkan email ke sheet NewsletterPelanggan
 */
function subscribeNewsletter(emailInput) {
  var email = sanitizeText_(emailInput, 100).toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Masukkan alamat email yang valid.');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('NewsletterPelanggan');
    var lastRow = sheet.getLastRow();

    if (lastRow > 1) {
      var rows = sheet.getRange(2, 1, lastRow - 1, 4).getDisplayValues();
      for (var i = 0; i < rows.length; i++) {
        if (String(rows[i][COL_NEWSLETTER.EMAIL] || '').trim().toLowerCase() === email) {
          return {
            success: true,
            alreadySubscribed: true,
            message: 'Email Anda sudah terdaftar di newsletter kami.'
          };
        }
      }
    }

    var subId = generateNextId_(sheet, COL_NEWSLETTER.ID, 'SUB', 'yyyyMM');
    var timestamp = nowWib_();
    sheet.appendRow([subId, timestamp, email, 'Aktif']);
    SpreadsheetApp.flush();

    return {
      success: true,
      alreadySubscribed: false,
      message: 'Terima kasih! Email Anda berhasil terdaftar untuk promo & menu terbaru.'
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Helper keamanan PIN Admin: hashing SHA-256 + salt, deteksi PIN lemah, dan rate limiting
 */
function hashPinWithSalt_(pin, salt) {
  var digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(salt || '') + ':' + String(pin || ''),
    Utilities.Charset.UTF_8
  );
  return digest.map(function (b) {
    var v = b < 0 ? b + 256 : b;
    return ('0' + v.toString(16)).slice(-2);
  }).join('');
}

function isWeakPin_(pin) {
  var p = String(pin || '').trim().toLowerCase();
  if (p.length < 6) return true;
  var blacklist = ['123456', '654321', '000000', '111111', '222222', '123123', 'admin1', 'admin123', 'qwerty', 'password'];
  if (blacklist.indexOf(p) !== -1) return true;
  if (/^(.)\1+$/.test(p)) return true;
  return false;
}

function ensureAdminAccountSheet_(ss) {
  var sheet = ss.getSheetByName('AkunAdmin');
  if (!sheet) {
    sheet = ss.insertSheet('AkunAdmin');
    sheet.getRange(1, 1, 1, 4).setValues([['User ID', 'Password / PIN', 'Terakhir Diubah', 'Keterangan']]);
    sheet.getRange(1, 1, 1, 4).setFontWeight('bold').setBackground('#1A1411').setFontColor('#D6A87C');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function readAdminAccountFromSheet_() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) return null;
    var sheet = ss.getSheetByName('AkunAdmin');
    if (!sheet || sheet.getLastRow() < 2) return null;
    var row = sheet.getRange(2, 1, 1, 2).getDisplayValues()[0];
    var uid = String(row[0] || '').trim().toLowerCase();
    var pin = String(row[1] || '').trim();
    if (pin && pin.length >= 6) {
      return { userId: uid || 'admin', pin: pin };
    }
  } catch (e) {
    // Abaikan jika sheet belum siap
  }
  return null;
}

function writeAdminAccountToSheet_(uid, plainPin) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) return;
    var sheet = ensureAdminAccountSheet_(ss);
    var safeUid = sanitizeText_(uid || 'admin', 40).toLowerCase();
    var existingRow = sheet.getLastRow() >= 2 ? sheet.getRange(2, 1, 1, 2).getDisplayValues()[0] : ['', ''];
    var pinToWrite = (plainPin && String(plainPin).trim().length >= 6) ? String(plainPin).trim() : String(existingRow[1] || '').trim();
    sheet.getRange(2, 1, 1, 4).setValues([[
      safeUid,
      pinToWrite,
      nowWib_(),
      'Sinkron otomatis 2-arah dengan Web App (jaga Google Sheets tetap Privat)'
    ]]);
    SpreadsheetApp.flush();
  } catch (e) {
    // Abaikan error penulisan sekunder
  }
}

function isAdminPinConfigured_() {
  var sheetAcc = readAdminAccountFromSheet_();
  if (sheetAcc && sheetAcc.pin) return true;
  var props = PropertiesService.getScriptProperties();
  var hash = props.getProperty('ADMIN_PIN_HASH');
  var salt = props.getProperty('ADMIN_PIN_SALT');
  if (hash && salt) return true;
  var legacy = props.getProperty('ADMIN_PIN');
  return Boolean(legacy && legacy !== '1234');
}

function getAdminUserId_() {
  var sheetAcc = readAdminAccountFromSheet_();
  if (sheetAcc && sheetAcc.userId) return sheetAcc.userId;
  var props = PropertiesService.getScriptProperties();
  var uid = String(props.getProperty('ADMIN_USER_ID') || '').trim();
  return uid || 'admin';
}

function storeHashedAdminPin_(newPin, newUserId) {
  var props = PropertiesService.getScriptProperties();
  var salt = Utilities.getUuid();
  var hash = hashPinWithSalt_(newPin, salt);
  props.setProperty('ADMIN_PIN_SALT', salt);
  props.setProperty('ADMIN_PIN_HASH', hash);
  var finalUid = (newUserId && String(newUserId).trim().length >= 3)
    ? sanitizeText_(newUserId, 40).toLowerCase()
    : (props.getProperty('ADMIN_USER_ID') || 'admin');
  props.setProperty('ADMIN_USER_ID', finalUid);
  props.deleteProperty('ADMIN_PIN');
  writeAdminAccountToSheet_(finalUid, newPin);
}

function getAdminSecurityStatus() {
  var cache = CacheService.getScriptCache();
  var lockUntil = Number(cache.get('ADMIN_PIN_LOCK_UNTIL') || 0);
  var nowMs = Date.now();
  var remainSec = lockUntil > nowMs ? Math.ceil((lockUntil - nowMs) / 1000) : 0;
  return {
    success: true,
    pinConfigured: isAdminPinConfigured_(),
    lockedSeconds: remainSec
  };
}

function setupInitialAdminPin(newPinInput, newUserIdInput) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (isAdminPinConfigured_()) {
      return { success: false, message: 'Akun Admin sudah pernah diatur. Silakan login menggunakan User ID & Password/PIN aktif.' };
    }
    var uid = sanitizeText_(newUserIdInput || 'admin', 40).toLowerCase();
    if (uid.length < 3) {
      return { success: false, message: 'User ID Admin minimal 3 karakter.' };
    }
    var newPin = String(newPinInput || '').trim();
    if (newPin.length < 6) {
      return { success: false, message: 'Password / PIN Admin minimal 6 karakter.' };
    }
    if (isWeakPin_(newPin)) {
      return { success: false, message: 'Password / PIN terlalu mudah ditebak (hindari 123456, 000000, atau karakter berulang).' };
    }
    storeHashedAdminPin_(newPin, uid);
    return { success: true, adminUserId: uid, message: 'Akun Admin (' + uid + ') berhasil diaktifkan!' };
  } finally {
    lock.releaseLock();
  }
}

function maskEmailAddress_(email) {
  var s = String(email || '').trim();
  var at = s.indexOf('@');
  if (at <= 1) return s ? ('***' + s.substring(at)) : 'Email Pemilik';
  return s.charAt(0) + '***' + s.charAt(at - 1) + s.substring(at);
}

/**
 * Mengirim kode OTP 6 digit (berlaku 10 menit) HANYA ke alamat Gmail pemilik Google Apps Script.
 */
function requestAdminPasswordReset() {
  var cache = CacheService.getScriptCache();
  var coolUntil = Number(cache.get('ADMIN_RESET_COOL_UNTIL') || 0);
  var nowMs = Date.now();
  if (coolUntil > nowMs) {
    var sisa = Math.ceil((coolUntil - nowMs) / 1000);
    return { success: false, message: 'Tunggu ' + sisa + ' detik sebelum meminta kode OTP baru.' };
  }

  var ownerEmail = '';
  try {
    ownerEmail = String(Session.getEffectiveUser().getEmail() || '').trim();
  } catch (e) {
    ownerEmail = '';
  }
  if (!ownerEmail) {
    return {
      success: false,
      needsManualSheetReset: true,
      message: 'Email pemilik tidak terdeteksi otomatis. Silakan reset langsung lewat Google Sheets di tab AkunAdmin baris ke-2.'
    };
  }

  var otp = String(Math.floor(100000 + Math.random() * 900000));
  var payload = JSON.stringify({ otp: otp, exp: nowMs + 600000, fails: 0 });
  var storeName = 'Coffee Shop Web App';
  try {
    var sMap = getSettingsMap_();
    if (sMap && sMap.NAMA_TOKO) storeName = sMap.NAMA_TOKO;
  } catch (e2) {}

  try {
    MailApp.sendEmail({
      to: ownerEmail,
      subject: '[' + storeName + '] Kode OTP Reset Password Admin: ' + otp,
      body: 'Halo Pemilik ' + storeName + ',\n\n' +
        'Berikut adalah kode OTP 6 digit untuk mereset Password / PIN Dashboard Admin Anda:\n\n' +
        '    ' + otp + '\n\n' +
        'Kode ini berlaku selama 10 menit dan hanya dapat digunakan 1 kali.\n' +
        'Jika Anda tidak merasa meminta reset password, abaikan email ini.\n\n' +
        'Waktu permintaan: ' + nowWib_() + ' WIB'
    });
  } catch (mailErr) {
    return {
      success: false,
      needsManualSheetReset: true,
      message: 'Pengiriman email otomatis belum diizinkan pada Apps Script ini. Gunakan cara cepat: ubah Password langsung di Google Sheets tab AkunAdmin baris ke-2.'
    };
  }

  cache.put('ADMIN_RESET_OTP_DATA', payload, 600);
  cache.put('ADMIN_RESET_COOL_UNTIL', String(nowMs + 60000), 60);
  return {
    success: true,
    maskedEmail: maskEmailAddress_(ownerEmail),
    message: 'Kode OTP 6 digit telah dikirim ke email pemilik (' + maskEmailAddress_(ownerEmail) + '). Berlaku 10 menit.'
  };
}

/**
 * Memverifikasi kode OTP 6 digit dan menyimpan Username/Password Admin baru.
 */
function confirmAdminPasswordReset(otpInput, newPinInput, newUserIdInput) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var otpCode = String(otpInput || '').replace(/\s+/g, '').trim();
    if (otpCode.length !== 6) {
      return { success: false, message: 'Masukkan 6 digit kode OTP dari email pemilik.' };
    }
    var cache = CacheService.getScriptCache();
    var raw = cache.get('ADMIN_RESET_OTP_DATA');
    if (!raw) {
      return { success: false, message: 'Kode OTP sudah kedaluwarsa atau belum diminta. Klik Kirim Kode OTP lagi.' };
    }
    var data = JSON.parse(raw);
    if (!data || !data.otp || Date.now() > Number(data.exp || 0)) {
      cache.remove('ADMIN_RESET_OTP_DATA');
      return { success: false, message: 'Kode OTP sudah kedaluwarsa. Silakan minta kode baru.' };
    }
    if (otpCode !== String(data.otp)) {
      var nextFails = Number(data.fails || 0) + 1;
      if (nextFails >= 5) {
        cache.remove('ADMIN_RESET_OTP_DATA');
        return { success: false, message: 'Kode OTP salah 5 kali dan telah hangus. Silakan minta kode OTP baru.' };
      }
      data.fails = nextFails;
      cache.put('ADMIN_RESET_OTP_DATA', JSON.stringify(data), 600);
      return { success: false, message: 'Kode OTP tidak cocok. Sisa percobaan: ' + (5 - nextFails) + 'x.' };
    }

    var newPin = String(newPinInput || '').trim();
    if (newPin.length < 6) {
      return { success: false, message: 'Password / PIN baru minimal 6 karakter.' };
    }
    if (isWeakPin_(newPin)) {
      return { success: false, message: 'Password / PIN terlalu mudah ditebak (hindari 123456, 000000, atau karakter berulang).' };
    }
    var uidRaw = String(newUserIdInput || '').trim();
    var finalUid = uidRaw.length >= 3 ? sanitizeText_(uidRaw, 40).toLowerCase() : getAdminUserId_();

    storeHashedAdminPin_(newPin, finalUid);
    cache.remove('ADMIN_RESET_OTP_DATA');
    cache.remove('ADMIN_PIN_FAIL_COUNT');
    cache.remove('ADMIN_PIN_LOCK_UNTIL');

    return {
      success: true,
      adminUserId: finalUid,
      message: 'Password Admin (' + finalUid + ') berhasil diperbarui! Silakan masuk dengan password baru Anda.'
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Verifikasi User ID & Password/PIN Admin menggunakan ScriptProperties (SHA-256 + Rate Limit, TANPA fallback 1234)
 */
function verifyAdminPin(pinInput, userIdInput) {
  var pin = String(pinInput || '').trim();
  if (!pin) {
    return { valid: false, message: 'Password / PIN wajib diisi.' };
  }

  var cache = CacheService.getScriptCache();
  var lockUntil = Number(cache.get('ADMIN_PIN_LOCK_UNTIL') || 0);
  var nowMs = Date.now();
  if (lockUntil > nowMs) {
    var sisa = Math.ceil((lockUntil - nowMs) / 1000);
    return { valid: false, lockedSeconds: sisa, message: 'Terlalu banyak percobaan salah. Coba lagi dalam ' + sisa + ' detik.' };
  }

  if (!isAdminPinConfigured_()) {
    return { valid: false, needsSetup: true, message: 'Akun Admin belum dibuat. Silakan buat User ID & Password/PIN awal.' };
  }

  var expectedUserId = getAdminUserId_().toLowerCase();
  if (userIdInput !== undefined && userIdInput !== null && String(userIdInput).trim() !== '') {
    var reqUserId = String(userIdInput).trim().toLowerCase();
    if (reqUserId !== expectedUserId) {
      var uFails = Number(cache.get('ADMIN_PIN_FAIL_COUNT') || 0) + 1;
      cache.put('ADMIN_PIN_FAIL_COUNT', String(uFails), 600);
      return { valid: false, message: 'User ID atau Password/PIN tidak sesuai. Sisa percobaan: ' + Math.max(0, 5 - uFails) + 'x.' };
    }
  }

  var sheetAcc = readAdminAccountFromSheet_();
  var props = PropertiesService.getScriptProperties();
  var storedHash = props.getProperty('ADMIN_PIN_HASH');
  var storedSalt = props.getProperty('ADMIN_PIN_SALT');
  var matched = false;

  if (sheetAcc && sheetAcc.pin) {
    matched = (pin === sheetAcc.pin);
    if (matched && (!storedHash || !storedSalt || hashPinWithSalt_(pin, storedSalt) !== storedHash)) {
      var syncSalt = Utilities.getUuid();
      props.setProperty('ADMIN_PIN_SALT', syncSalt);
      props.setProperty('ADMIN_PIN_HASH', hashPinWithSalt_(pin, syncSalt));
      props.setProperty('ADMIN_USER_ID', sheetAcc.userId);
    }
  } else if (storedHash && storedSalt) {
    matched = (hashPinWithSalt_(pin, storedSalt) === storedHash);
    if (matched) {
      writeAdminAccountToSheet_(expectedUserId, pin);
    }
  } else {
    var legacyPin = props.getProperty('ADMIN_PIN');
    if (legacyPin && legacyPin !== '1234' && pin === legacyPin) {
      matched = true;
      storeHashedAdminPin_(pin, expectedUserId);
    }
  }

  if (!matched) {
    var fails = Number(cache.get('ADMIN_PIN_FAIL_COUNT') || 0) + 1;
    cache.put('ADMIN_PIN_FAIL_COUNT', String(fails), 600);
    if (fails >= 5) {
      var untilMs = nowMs + 300000;
      cache.put('ADMIN_PIN_LOCK_UNTIL', String(untilMs), 300);
      cache.remove('ADMIN_PIN_FAIL_COUNT');
      return { valid: false, lockedSeconds: 300, message: 'Login salah 5 kali. Akses dikunci sementara selama 5 menit.' };
    }
    return { valid: false, message: 'User ID atau Password/PIN tidak sesuai. Sisa percobaan: ' + (5 - fails) + 'x.' };
  }

  cache.remove('ADMIN_PIN_FAIL_COUNT');
  cache.remove('ADMIN_PIN_LOCK_UNTIL');
  return { valid: true, adminUserId: expectedUserId };
}

function assertAdminPin_(pinInput) {
  var check = verifyAdminPin(pinInput);
  if (!check.valid) {
    throw new Error('Akses ditolak: PIN Admin tidak valid.');
  }
}

function buildAdminOverviewPayload_(ss) {
  var todayPrefix = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd');
  var orderSheet = ss.getSheetByName('DataPesanan');
  var omzetHariIni = 0;
  var pesananAktif = 0;
  var pesananHariIni = 0;
  var itemCountMap = {};

  if (orderSheet && orderSheet.getLastRow() > 1) {
    var ovColCount = Math.min(16, Math.max(12, orderSheet.getLastColumn()));
    var orderRows = orderSheet.getRange(2, 1, orderSheet.getLastRow() - 1, ovColCount).getDisplayValues();
    for (var i = 0; i < orderRows.length; i++) {
      var o = mapOrderRow_(orderRows[i]);
      var isToday = String(o.tanggal || '').indexOf(todayPrefix) === 0;
      if (isToday && o.statusPesanan !== 'Batal') {
        omzetHariIni += o.totalHarga;
        pesananHariIni++;
      }
      if (['Menunggu', 'Verifikasi Bayar', 'Diproses', 'Siap'].indexOf(o.statusPesanan) !== -1) {
        pesananAktif++;
      }
      if (o.statusPesanan !== 'Batal' && o.items && o.items.length) {
        o.items.forEach(function (it) {
          itemCountMap[it.nama] = (itemCountMap[it.nama] || 0) + (parseInt(it.qty, 10) || 1);
        });
      }
    }
  }

  var topMenu = '-';
  var topQty = 0;
  Object.keys(itemCountMap).forEach(function (name) {
    if (itemCountMap[name] > topQty) {
      topQty = itemCountMap[name];
      topMenu = name;
    }
  });

  var newsletterSheet = ss.getSheetByName('NewsletterPelanggan');
  var totalSubscriber = newsletterSheet && newsletterSheet.getLastRow() > 1 ? newsletterSheet.getLastRow() - 1 : 0;

  var ordersPage = getOrdersInternal_({ page: 1, limit: 20, status: 'Semua', query: '' });
  var menusPage = getMenus({ page: 1, limit: 100, includeUnavailable: true, category: 'Semua' });
  var nextMenuId = getNextMenuIdPreview();
  var settings = getSettingsMap_();

  return {
    success: true,
    apiVersion: '2026.12.18-v5',
    metrics: {
      omzetHariIni: omzetHariIni,
      pesananHariIni: pesananHariIni,
      pesananAktif: pesananAktif,
      topMenu: topMenu,
      topMenuQty: topQty,
      totalSubscriber: totalSubscriber
    },
    orders: ordersPage,
    menus: menusPage,
    nextMenuId: nextMenuId,
    settings: settings
  };
}

/**
 * Login & Muat Dashboard Admin dalam 1 kali panggilan API (lebih cepat 50%)
 */
function loginAdminAndLoadOverview(pinInput, userIdInput) {
  var check = verifyAdminPin(pinInput, userIdInput);
  if (!check.valid) {
    return {
      success: false,
      valid: false,
      needsSetup: Boolean(check.needsSetup),
      lockedSeconds: check.lockedSeconds || 0,
      message: check.message || 'User ID atau Password/PIN tidak sesuai.'
    };
  }
  var payload = buildAdminOverviewPayload_(SpreadsheetApp.getActiveSpreadsheet());
  payload.valid = true;
  payload.adminUserId = check.adminUserId || getAdminUserId_();
  return payload;
}

/**
 * Memuat ringkasan Dashboard Admin (Metrik Grid + Daftar Pesanan Awal + Menu Preview ID)
 */
function getAdminOverview(pinInput) {
  assertAdminPin_(pinInput);
  var payload = buildAdminOverviewPayload_(SpreadsheetApp.getActiveSpreadsheet());
  payload.valid = true;
  return payload;
}

function getOrdersInternal_(params) {
  params = params || {};
  var query = String(params.query || '').trim().toLowerCase();
  var status = String(params.status || 'Semua').trim();
  var page = Math.max(1, parseInt(params.page || 1, 10));
  var limit = Math.max(1, Math.min(50, parseInt(params.limit || 10, 10)));

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('DataPesanan');
  if (!sheet || sheet.getLastRow() <= 1) {
    return { items: [], total: 0, page: page, limit: limit, hasMore: false };
  }

  var ordColCount = Math.min(16, Math.max(12, sheet.getLastColumn()));
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, ordColCount).getDisplayValues();
  var filtered = [];

  for (var i = rows.length - 1; i >= 0; i--) {
    var o = mapOrderRow_(rows[i]);
    if (!o.id) continue;
    if (status && status !== 'Semua' && o.statusPesanan !== status) continue;

    if (query) {
      var hay = (o.id + ' ' + o.namaPelanggan + ' ' + o.noHp + ' ' + o.ringkasanItem + ' ' + o.detailLokasi).toLowerCase();
      if (hay.indexOf(query) === -1) continue;
    }

    filtered.push(o);
  }

  var total = filtered.length;
  var offset = (page - 1) * limit;
  var sliced = filtered.slice(offset, offset + limit);

  return {
    items: sliced,
    total: total,
    page: page,
    limit: limit,
    hasMore: offset + sliced.length < total
  };
}

/**
 * Search, Filter & Pagination Murni di Backend untuk Antrean Pesanan Admin
 */
function getOrders(params) {
  params = params || {};
  assertAdminPin_(params.pin);
  return getOrdersInternal_(params);
}

/**
 * Memperbarui Status Pesanan di Admin/Kasir
 */
function updateOrderStatus(pinInput, orderId, newStatus, nextPaymentStatus) {
  assertAdminPin_(pinInput);
  var allowed = ['Menunggu', 'Verifikasi Bayar', 'Diproses', 'Siap', 'Selesai', 'Batal'];
  if (allowed.indexOf(newStatus) === -1) {
    throw new Error('Status pesanan tidak valid.');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('DataPesanan');
    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) throw new Error('Data pesanan tidak ditemukan.');
    ensureOrderPaymentColumns_(sheet);

    var ids = sheet.getRange(2, COL_ORDER.ID + 1, lastRow - 1, 1).getDisplayValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]).trim() === String(orderId).trim()) {
        var rowNum = i + 2;
        sheet.getRange(rowNum, COL_ORDER.STATUS_PESANAN + 1).setValue(newStatus);
        var resolvedPay = sanitizeText_(nextPaymentStatus || '', 40);
        if (!resolvedPay && (newStatus === 'Diproses' || newStatus === 'Siap' || newStatus === 'Selesai')) {
          resolvedPay = 'Lunas';
        }
        if (resolvedPay) {
          sheet.getRange(rowNum, COL_ORDER.STATUS_BAYAR + 1).setValue(resolvedPay);
        }
        SpreadsheetApp.flush();
        return { success: true, id: orderId, statusPesanan: newStatus, statusBayar: resolvedPay };
      }
    }
    throw new Error('ID Pesanan ' + orderId + ' tidak ditemukan.');
  } finally {
    lock.releaseLock();
  }
}

/**
 * Tambah atau Perbarui Menu Kopi (Admin)
 */
function saveMenu(pinInput, menuPayload) {
  assertAdminPin_(pinInput);

  var nama = sanitizeText_(menuPayload && menuPayload.nama, 80);
  var kategori = sanitizeText_(menuPayload && menuPayload.kategori, 40);
  var komposisi = sanitizeText_(menuPayload && menuPayload.komposisi, 200);
  var harga = parseNumberSafe_(menuPayload && menuPayload.harga);
  var rating = parseNumberSafe_(menuPayload && menuPayload.rating);
  var populer = menuPayload && menuPayload.populer === 'Ya' ? 'Ya' : 'Tidak';
  var status = menuPayload && menuPayload.status === 'Habis' ? 'Habis' : 'Tersedia';
  var urlGambar = sanitizeMediaValue_(menuPayload && menuPayload.urlGambar, 48500);

  if (!nama) throw new Error('Nama menu wajib diisi.');
  if (!kategori) throw new Error('Kategori menu wajib dipilih.');
  if (harga <= 0) throw new Error('Harga menu harus lebih dari 0.');
  if (rating < 1 || rating > 5) rating = 4.8;

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('MenuKopi');
    var now = nowWib_();
    var targetId = String((menuPayload && menuPayload.id) || '').trim();
    var isEdit = Boolean(menuPayload && menuPayload.isEdit && targetId);

    if (isEdit && sheet.getLastRow() > 1) {
      var ids = sheet.getRange(2, COL_MENU.ID + 1, sheet.getLastRow() - 1, 1).getDisplayValues();
      for (var i = 0; i < ids.length; i++) {
        if (String(ids[i][0]).trim() === targetId) {
          sheet.getRange(i + 2, 1, 1, 10).setValues([[
            targetId, nama, kategori, komposisi, harga, rating, populer, status, urlGambar, now
          ]]);
          SpreadsheetApp.flush();
          return {
            success: true,
            isEdit: true,
            menu: {
              id: targetId, nama: nama, kategori: kategori, komposisi: komposisi,
              harga: harga, rating: rating, populer: populer, status: status,
              urlGambar: urlGambar, updatedAt: now
            }
          };
        }
      }
      throw new Error('Menu yang akan diubah tidak ditemukan.');
    }

    var newId = generateNextId_(sheet, COL_MENU.ID, 'MNU', 'yyyyMM');
    sheet.appendRow([newId, nama, kategori, komposisi, harga, rating, populer, status, urlGambar, now]);
    SpreadsheetApp.flush();

    return {
      success: true,
      isEdit: false,
      menu: {
        id: newId, nama: nama, kategori: kategori, komposisi: komposisi,
        harga: harga, rating: rating, populer: populer, status: status,
        urlGambar: urlGambar, updatedAt: now
      },
      nextMenuId: generateNextId_(sheet, COL_MENU.ID, 'MNU', 'yyyyMM')
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Hapus Menu Kopi (Admin)
 */
function deleteMenu(pinInput, menuId) {
  assertAdminPin_(pinInput);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('MenuKopi');
    if (!sheet || sheet.getLastRow() <= 1) throw new Error('Menu tidak ditemukan.');
    var ids = sheet.getRange(2, COL_MENU.ID + 1, sheet.getLastRow() - 1, 1).getDisplayValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]).trim() === String(menuId).trim()) {
        sheet.deleteRow(i + 2);
        SpreadsheetApp.flush();
        return { success: true, id: menuId };
      }
    }
    throw new Error('Menu tidak ditemukan.');
  } finally {
    lock.releaseLock();
  }
}

/**
 * Terapkan 20 Menu Rekomendasi Utama secara bersih di sheet MenuKopi (Admin)
 */
function syncRecommendedMenus(pinInput) {
  assertAdminPin_(pinInput);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ensureSheetAndHeaders_(ss, 'MenuKopi', SHEET_SCHEMAS.MenuKopi);
    var ym = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMM');
    var nowWib = nowWib_();
    var rows = getRecommendedMenusSeed_(ym, nowWib);
    if (sheet.getLastRow() > 1) {
      sheet.getRange(2, 1, sheet.getLastRow() - 1, 10).clearContent();
    }
    sheet.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
    SpreadsheetApp.flush();
    return {
      success: true,
      apiVersion: '2026.12.18-v5',
      total: rows.length,
      menus: getMenus({ page: 1, limit: 100, includeUnavailable: true, category: 'Semua' })
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Laporan Penjualan & Data Export CSV (Admin)
 */
function getReportData(pinInput, startDate, endDate) {
  assertAdminPin_(pinInput);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('DataPesanan');
  var start = String(startDate || '').trim();
  var end = String(endDate || '').trim();

  var orders = [];
  var totalOmzet = 0;
  var totalTransaksi = 0;
  var byPayment = { QRIS: 0, Tunai: 0, Transfer: 0 };
  var byService = { 'Dine-In': 0, Takeaway: 0, Delivery: 0 };

  if (sheet && sheet.getLastRow() > 1) {
    var rptColCount = Math.min(16, Math.max(12, sheet.getLastColumn()));
    var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, rptColCount).getDisplayValues();
    for (var i = rows.length - 1; i >= 0; i--) {
      var o = mapOrderRow_(rows[i]);
      var dateOnly = String(o.tanggal || '').substring(0, 10);
      if (start && dateOnly < start) continue;
      if (end && dateOnly > end) continue;

      orders.push(o);
      if (o.statusPesanan !== 'Batal') {
        totalOmzet += o.totalHarga;
        totalTransaksi++;
        byPayment[o.metodeBayar] = (byPayment[o.metodeBayar] || 0) + o.totalHarga;
        byService[o.jenisLayanan] = (byService[o.jenisLayanan] || 0) + 1;
      }
    }
  }

  return {
    success: true,
    summary: {
      totalOmzet: totalOmzet,
      totalTransaksi: totalTransaksi,
      rataRataOrder: totalTransaksi > 0 ? Math.round(totalOmzet / totalTransaksi) : 0,
      byPayment: byPayment,
      byService: byService
    },
    orders: orders
  };
}

/**
 * Moderasi Ulasan & Daftar Subscriber (Admin)
 */
function getAdminEngagementData(pinInput) {
  assertAdminPin_(pinInput);
  var reviews = getReviews({ page: 1, limit: 50, includeHidden: true });

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var subSheet = ss.getSheetByName('NewsletterPelanggan');
  var subscribers = [];
  if (subSheet && subSheet.getLastRow() > 1) {
    var rows = subSheet.getRange(2, 1, subSheet.getLastRow() - 1, 4).getDisplayValues();
    for (var i = rows.length - 1; i >= 0; i--) {
      subscribers.push({
        id: rows[i][COL_NEWSLETTER.ID],
        tanggal: rows[i][COL_NEWSLETTER.TANGGAL],
        email: rows[i][COL_NEWSLETTER.EMAIL],
        status: rows[i][COL_NEWSLETTER.STATUS]
      });
    }
  }

  return {
    success: true,
    reviews: reviews.items,
    subscribers: subscribers
  };
}

function toggleReviewVisibility(pinInput, reviewId, nextStatus) {
  assertAdminPin_(pinInput);
  var validStatus = nextStatus === 'Sembunyikan' ? 'Sembunyikan' : 'Tampil';
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('UlasanPelanggan');
    if (!sheet || sheet.getLastRow() <= 1) throw new Error('Ulasan tidak ditemukan.');
    var ids = sheet.getRange(2, COL_REVIEW.ID + 1, sheet.getLastRow() - 1, 1).getDisplayValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]).trim() === String(reviewId).trim()) {
        sheet.getRange(i + 2, COL_REVIEW.STATUS_TAMPIL + 1).setValue(validStatus);
        SpreadsheetApp.flush();
        return { success: true, id: reviewId, statusTampil: validStatus };
      }
    }
    throw new Error('ID Ulasan tidak ditemukan.');
  } finally {
    lock.releaseLock();
  }
}

/**
 * Simpan Pengaturan Toko & Opsional Ganti PIN Admin (Admin)
 */
function saveStoreSettings(pinInput, settingsPayload, newPin, newUserId) {
  assertAdminPin_(pinInput);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('PengaturanToko');
    var rows = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, 3).getDisplayValues() : [];
    var rowMap = {};
    for (var i = 0; i < rows.length; i++) {
      rowMap[String(rows[i][COL_SETTING.KUNCI]).trim()] = i + 2;
    }

    var allowedKeys = [
      'NAMA_TOKO', 'BRAND_SUBTITLE', 'LOGO_URL', 'WARNA_UTAMA', 'WARNA_AKSEN', 'WARNA_LATAR',
      'JAM_OPERASIONAL', 'HERO_EYEBROW', 'TAGLINE_HERO', 'SUBJUDUL_HERO',
      'SIGNATURE_KICKER', 'SIGNATURE_TITLE', 'CATALOG_KICKER', 'CATALOG_TITLE', 'FOTO_BG_MENU',
      'PHILOSOPHY_KICKER', 'PHILOSOPHY_TITLE', 'PHILOSOPHY_DESC', 'PROFIL_KISAH', 'PROFIL_FASILITAS', 'LINK_MAPS',
      'LOUNGE_KICKER', 'LOUNGE_TITLE', 'CTA_KICKER', 'CTA_TITLE', 'CTA_DESC', 'CTA_BUTTON',
      'ALAMAT_TOKO', 'NO_WHATSAPP', 'INFO_TRANSFER', 'KURS_USD', 'GLOBAL_PAY_LABEL', 'GLOBAL_PAY_LINK',
      'QRIS_PAYLOAD', 'QRIS_IMAGE_URL', 'TAHUN_BERDIRI', 'STAT_PENGALAMAN',
      'STAT_VARIETAS', 'STAT_PELANGGAN', 'STAT_RATING', 'FOTO_BG_HERO', 'FOTO_HERO',
      'FOTO_ABOUT', 'FOTO_INTERIOR', 'FOTO_LOUNGE_2', 'FOTO_LOUNGE_3', 'FOTO_CTA',
      'URL_VIDEO_SIGNATURE', 'URL_VIDEO_PROMO', 'URL_WEBAPP', 'SOSMED_IG', 'SOSMED_TIKTOK', 'SOSMED_FB', 'SOSMED_YT'
    ];
    var mediaKeys = [
      'LOGO_URL', 'QRIS_IMAGE_URL', 'FOTO_BG_HERO', 'FOTO_BG_MENU', 'FOTO_HERO',
      'FOTO_ABOUT', 'FOTO_INTERIOR', 'FOTO_LOUNGE_2', 'FOTO_LOUNGE_3', 'FOTO_CTA'
    ];
    allowedKeys.forEach(function (key) {
      if (settingsPayload && settingsPayload[key] !== undefined) {
        var cleanVal = '';
        if (mediaKeys.indexOf(key) !== -1) {
          cleanVal = sanitizeMediaValue_(settingsPayload[key], 48500);
        } else if (key === 'QRIS_PAYLOAD') {
          cleanVal = sanitizeText_(settingsPayload[key], 1200);
        } else if (key === 'WARNA_UTAMA') {
          cleanVal = sanitizeHexColor_(settingsPayload[key], '#D6A87C');
        } else if (key === 'WARNA_AKSEN') {
          cleanVal = sanitizeHexColor_(settingsPayload[key], '#C96E42');
        } else if (key === 'WARNA_LATAR') {
          cleanVal = sanitizeHexColor_(settingsPayload[key], '#0E0A08');
        } else {
          cleanVal = sanitizeText_(settingsPayload[key], 320);
        }
        if (rowMap[key]) {
          sheet.getRange(rowMap[key], COL_SETTING.NILAI + 1).setValue(cleanVal);
        } else {
          sheet.appendRow([key, cleanVal, 'Pengaturan white label toko']);
        }
      }
    });

    var trimmedUser = sanitizeText_(newUserId || '', 40).toLowerCase();
    if (trimmedUser && trimmedUser.length >= 3) {
      PropertiesService.getScriptProperties().setProperty('ADMIN_USER_ID', trimmedUser);
      writeAdminAccountToSheet_(trimmedUser, '');
    }

    if (newPin && String(newPin).trim().length > 0) {
      var trimmedNewPin = String(newPin).trim();
      if (trimmedNewPin.length < 6) {
        throw new Error('Password / PIN Admin baru minimal 6 karakter.');
      }
      if (isWeakPin_(trimmedNewPin)) {
        throw new Error('Password / PIN Admin baru terlalu lemah. Gunakan minimal 6 karakter unik.');
      }
      storeHashedAdminPin_(trimmedNewPin, trimmedUser || getAdminUserId_());
    }

    SpreadsheetApp.flush();
    return {
      success: true,
      apiVersion: '2026.12.18-v5',
      settings: getSettingsMap_()
    };
  } finally {
    lock.releaseLock();
  }
}

/* =========================================================
 * PROMO KAMPANYE & LINK PROMOSI SIAP JUAL
 * ========================================================= */

function evaluatePromoInternal_(codeInput, subtotal, previewOnly) {
  var code = sanitizeText_(codeInput, 40).toUpperCase();
  if (!code) return { valid: false, message: 'Kode promo belum diisi.' };

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('PromoKopi');
  if (!sheet || sheet.getLastRow() <= 1) {
    return { valid: false, message: 'Kode promo "' + code + '" tidak ditemukan.' };
  }

  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 9).getDisplayValues();
  for (var i = 0; i < rows.length; i++) {
    var p = mapPromoRow_(rows[i]);
    if (p.kode === code) {
      if (p.status !== 'Aktif') {
        return { valid: false, message: 'Promo "' + code + '" sudah tidak aktif.' };
      }
      if (p.kuota > 0 && p.terpakai >= p.kuota) {
        return { valid: false, message: 'Kuota promo "' + code + '" sudah habis.' };
      }
      if (!previewOnly && subtotal < p.minBelanja) {
        return {
          valid: false,
          message: 'Minimum belanja Rp ' + p.minBelanja + ' untuk memakai kode "' + code + '".'
        };
      }
      var disc = 0;
      if (!previewOnly) {
        if (p.tipe === 'Persen') {
          disc = Math.round(subtotal * (p.nilai / 100));
        } else {
          disc = Math.min(subtotal, p.nilai);
        }
      }
      return {
        valid: true,
        promo: p,
        discountAmount: disc,
        rowNumber: i + 2
      };
    }
  }
  return { valid: false, message: 'Kode promo "' + code + '" tidak ditemukan.' };
}

function validatePromoCode(codeInput, subtotalAmount) {
  var subtotal = parseNumberSafe_(subtotalAmount);
  var res = evaluatePromoInternal_(codeInput, subtotal, false);
  if (!res.valid) {
    return { valid: false, message: res.message };
  }
  return {
    valid: true,
    promo: res.promo,
    discountAmount: res.discountAmount
  };
}

function getPromos(pinInput) {
  assertAdminPin_(pinInput);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('PromoKopi');
  if (!sheet || sheet.getLastRow() <= 1) {
    return { success: true, items: [] };
  }
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 9).getDisplayValues();
  var items = [];
  for (var i = rows.length - 1; i >= 0; i--) {
    var p = mapPromoRow_(rows[i]);
    if (p.id) items.push(p);
  }
  return { success: true, items: items };
}

function savePromo(pinInput, payload) {
  assertAdminPin_(pinInput);
  var kode = sanitizeText_(payload && payload.kode, 30).toUpperCase().replace(/\s+/g, '');
  var judul = sanitizeText_(payload && payload.judul, 80);
  var tipe = (payload && payload.tipe === 'Nominal') ? 'Nominal' : 'Persen';
  var nilai = parseNumberSafe_(payload && payload.nilai);
  var minBelanja = Math.max(0, parseNumberSafe_(payload && payload.minBelanja));
  var kuota = Math.max(1, parseInt((payload && payload.kuota) || 100, 10));
  var status = (payload && payload.status === 'Nonaktif') ? 'Nonaktif' : 'Aktif';

  if (!kode) throw new Error('Kode promo wajib diisi.');
  if (!judul) throw new Error('Judul kampanye wajib diisi.');
  if (nilai <= 0) throw new Error('Nilai diskon harus lebih dari 0.');
  if (tipe === 'Persen' && nilai > 90) throw new Error('Diskon persen maksimal 90%.');

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('PromoKopi');
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      var rows = sheet.getRange(2, 1, lastRow - 1, 9).getDisplayValues();
      for (var i = 0; i < rows.length; i++) {
        if (String(rows[i][COL_PROMO.KODE] || '').trim().toUpperCase() === kode) {
          var existingId = rows[i][COL_PROMO.ID];
          var existingUsed = parseNumberSafe_(rows[i][COL_PROMO.TERPAKAI]);
          sheet.getRange(i + 2, 1, 1, 9).setValues([[
            existingId, kode, judul, tipe, nilai, minBelanja, kuota, existingUsed, status
          ]]);
          SpreadsheetApp.flush();
          return {
            success: true,
            promo: {
              id: existingId, kode: kode, judul: judul, tipe: tipe,
              nilai: nilai, minBelanja: minBelanja, kuota: kuota, terpakai: existingUsed, status: status
            }
          };
        }
      }
    }

    var newId = generateNextId_(sheet, COL_PROMO.ID, 'PRM', 'yyyyMM');
    sheet.appendRow([newId, kode, judul, tipe, nilai, minBelanja, kuota, 0, status]);
    SpreadsheetApp.flush();
    return {
      success: true,
      promo: {
        id: newId, kode: kode, judul: judul, tipe: tipe,
        nilai: nilai, minBelanja: minBelanja, kuota: kuota, terpakai: 0, status: status
      }
    };
  } finally {
    lock.releaseLock();
  }
}

function deletePromo(pinInput, promoId) {
  assertAdminPin_(pinInput);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('PromoKopi');
    if (!sheet || sheet.getLastRow() <= 1) throw new Error('Promo tidak ditemukan.');
    var ids = sheet.getRange(2, COL_PROMO.ID + 1, sheet.getLastRow() - 1, 1).getDisplayValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]).trim() === String(promoId).trim()) {
        sheet.deleteRow(i + 2);
        SpreadsheetApp.flush();
        return { success: true, id: promoId };
      }
    }
    throw new Error('Promo tidak ditemukan.');
  } finally {
    lock.releaseLock();
  }
}
