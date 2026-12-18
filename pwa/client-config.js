/**
 * LORVYN UNIVERSAL F&B ENGINE — Konfigurasi Khusus Klien (White Label)
 * =====================================================================
 * Pembeli / Klien CUKUP mengedit file ini (atau generate lewat /client-setup.html)
 * untuk menyesuaikan bisnis Coffee Shop, Restoran, Bakery, Tea/Boba, maupun Franchise
 * tanpa perlu menyentuh kode inti aplikasi (index.html, css.html, js.html, code.gs).
 */
window.LORVYN_CLIENT_CONFIG = {
  gasApiUrl: 'https://script.google.com/macros/s/AKfycbymTTTHTnDmegpYLAEGSR9zPl1edJKDMscZlCGRs-2I8ldAxEUTC-1gbfsEsTDGfR1_/exec',
  nichePreset: 'coffee', // Pilihan: 'coffee' | 'restaurant' | 'bakery' | 'tea-boba' | 'franchise'
  brand: {
    name: 'Roast & Brew Coffee',
    subtitle: 'ARTISAN ROASTERY & ESPRESSO BAR',
    eyebrow: 'ARTISAN ROASTERY \u2022 FRESHLY BREWED',
    sealText: 'ROAST & BREW \u2022 ARTISAN RESERVE \u2022',
    taglineHero: 'Unlock a Superior Taste in Every Sip!',
    subjudulHero: 'Kopi bukan sekadar minuman, melainkan seni. Kami mengundang Anda menikmati perjalanan rasa dari biji pilihan hingga cangkir sempurna.',
    logoUrl: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/logo-coffee-shop.jpg'
  },
  theme: {
    primary: '#D6A87C',
    accent: '#C96E42',
    background: '#0E0A08'
  },
  labels: {
    signatureKicker: 'SIGNATURE VIDEO SPOTLIGHT',
    signatureTitle: 'Racikan Andalan Barista',
    ribbonText: 'FRESHLY ROASTED DAILY  \u2022  20 MENU REKOMENDASI  \u2022  CUSTOM GULA & CUP  \u2022  QRIS REAL & STRUK INSTAN',
    catalogKicker: 'PAPAN MENU LENGKAP',
    catalogTitle: 'Pilih Racikan Favorit Anda',
    searchPlaceholder: 'Cari menu, varian, atau bahan...',
    aboutBadge: '100% Arabika Pilihan',
    ctaKicker: 'RACIKAN SPESIAL HARI INI \u2022 QRIS & STRUK INSTAN',
    ctaTitle: 'Siap Menikmati Kopi Sempurna Hari Ini?',
    ctaDesc: 'Pilih racikan kopi, teh, atau pendamping hangat untuk Dine-In, Takeaway, maupun Delivery dengan pembayaran QRIS real & pelacakan langsung.',
    ctaTag: 'Ready in 5 Mins',
    ctaButton: 'Pesan Sekarang',
    loungeKicker: 'COZY LOUNGE & STORY REEL',
    loungeTitle: 'A Cozy Dark-Luxury Lounge for Coffee Lovers'
  },
  categories: [
    { key: 'Coffee Based', label: 'Coffee Based', icon: 'coffee', group: 'coffee' },
    { key: 'Signature Iced', label: 'Signature Iced', icon: 'iced', group: 'iced' },
    { key: 'Non-Coffee', label: 'Non-Coffee', icon: 'milk', group: 'noncoffee' },
    { key: 'Tea & Refresher', label: 'Tea & Refresher', icon: 'tea', group: 'tea' },
    { key: 'Food & Snack', label: 'Food & Snack', icon: 'food', group: 'food' }
  ],
  assets: {
    heroBg: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/hero-barista-brew.jpg',
    heroPhoto: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/hero-latte-croissant.jpg',
    aboutPhoto: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/lounge-bar-counter.jpg',
    lounge1: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/lounge-dark-amber.jpg',
    lounge2: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/lounge-bar-counter.jpg',
    lounge3: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/lounge-velvet-sofa.jpg',
    ctaPhoto: 'https://lorvyn-coffeshop.vercel.app/assets/wallpaper/hero-latte-croissant.jpg',
    signatureVideoUrl: ''
  }
};
