/* .solutions — Safe Offline Service Worker */
const CACHE_NAME = 'solutions-sim-v1';

const CORE_ASSETS = [
  './',
  './index.html',
  './style.css?v=31',
  './data.js?v=14',
  './mascot.js?v=21',
  './snow.js?v=28',
  './ny-decor.js?v=2',
  './sound.js',
  './engine.js?v=37',
  './install-widget.js?v=1',
  './manifest.webmanifest',
  './assets/logo.webp',
  './vendor/lottie.min.js',
  './vendor/tone.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Only handle same-origin requests; never intercept external origins
  if (url.origin !== self.location.origin) return;

  // Never cache binary installers/APKs or release metadata in SW cache
  if (url.pathname.includes('/downloads/')) {
    return;
  }

  // Network-first for HTML documents so security & app updates arrive promptly
  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first for static same-origin assets
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
