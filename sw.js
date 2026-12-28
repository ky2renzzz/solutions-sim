/* .solutions — Safe Offline Service Worker */
const CACHE_NAME = 'solutions-sim-v48';

const CORE_ASSETS = [
  './',
  './index.html',
  './style.css?v=43',
  './data.js?v=45',
  './semantics.js?v=8',
  './mascot.js?v=23',
  './snow.js?v=30',
  './ny-decor.js?v=2',
  './sound.js?v=2',
  './engine.js?v=74',
  './install-widget.js?v=5',
  './manifest.webmanifest',
  './assets/logo.webp',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/lottie/lottie-bundle.js',
  './vendor/lottie.min.js',
  './vendor/tone.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        CORE_ASSETS.map((asset) => cache.add(asset).catch(() => undefined))
      )
    )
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

  // Stale-while-revalidate for first-party app shell scripts, styles, and manifest
  const isAppShellAsset =
    (url.pathname.endsWith('.js') || url.pathname.endsWith('.css') || url.pathname.endsWith('.webmanifest')) &&
    !url.pathname.includes('/vendor/') &&
    !url.pathname.includes('/assets/lottie/');

  if (isAppShellAsset) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(req).then((cached) => {
          const networkPromise = fetch(req)
            .then((res) => {
              if (res && res.ok && res.type === 'basic') {
                cache.put(req, res.clone());
              }
              return res;
            })
            .catch(() => cached);
          return cached || networkPromise;
        })
      )
    );
    return;
  }

  // Cache-first for static media & vendor libraries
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
