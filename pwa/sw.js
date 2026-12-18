/* Roast & Brew Coffee - Service Worker v1.4 (Universal F&B Engine + Signature Video Spotlight) */
const CACHE_NAME = 'roast-brew-pwa-v10';
const CORE_ASSETS = [
  '/',
  '/manifest.json',
  '/client-config.js',
  '/app-config.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(
        CORE_ASSETS.map(function (url) {
          return cache.add(url).catch(function () {
            return null;
          });
        })
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
          return Promise.resolve();
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') {
    return;
  }

  var reqUrl = new URL(req.url);
  if (reqUrl.hostname.indexOf('script.google.com') !== -1 || reqUrl.hostname.indexOf('googleusercontent.com') !== -1) {
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(new Request(req.url, { cache: 'no-store' }))
        .then(function (networkRes) {
          var copy = networkRes.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put('/', copy);
          });
          return networkRes;
        })
        .catch(function () {
          return caches.match('/').then(function (cached) {
            return cached || caches.match('/index.html');
          });
        })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) {
        return cached;
      }
      return fetch(req).then(function (networkRes) {
        if (networkRes && networkRes.status === 200 && reqUrl.origin === self.location.origin) {
          var copy = networkRes.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, copy);
          });
        }
        return networkRes;
      });
    })
  );
});
