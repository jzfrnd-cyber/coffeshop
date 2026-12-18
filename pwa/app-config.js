/**
 * Konfigurasi Backend Google Apps Script (Legacy Alias -> Mengacu ke client-config.js).
 * Pengaturan utama klien berada di pwa/client-config.js agar tetap kompatibel penuh.
 */
(function () {
  var cfg = window.LORVYN_CLIENT_CONFIG || {};
  window.ROAST_BREW_GAS_API = cfg.gasApiUrl || 'https://script.google.com/macros/s/AKfycbymTTTHTnDmegpYLAEGSR9zPl1edJKDMscZlCGRs-2I8ldAxEUTC-1gbfsEsTDGfR1_/exec';
})();
