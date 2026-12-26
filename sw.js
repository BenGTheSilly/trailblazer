const CACHE_NAME = 'order-of-trailblazers-v22';

const APP_SHELL_URLS = [
  './',
  './index.html',
  './styles.css?v=22',
  './app.js?v=22',
  './assets/three/three.min.js?v=22',
  './assets/three/GLTFLoader.js?v=22',
  './assets/models/climber.glb?v=22',
  './game.js?v=22',
  './manifest.json?v=8',
  './assets/leaflet/leaflet.css?v=6',
  './assets/leaflet/leaflet.js?v=6',
  './assets/shark-face-boulder.png?v=5',
  './assets/icon-192.png?v=5',
  './assets/icon-512.png?v=5',
  './assets/apple-touch-icon.png?v=5',
  './data/saints_calendar.json',
  './data/parishes.json',
  './data/catholic_prayers.json'
];

const DATA_URL = './data/pa_crags.json';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        [...APP_SHELL_URLS, DATA_URL].map((url) =>
          cache.add(url).catch(() => null)
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for app shell (index.html, styles.css, app.js, manifest.json) and crag/climb JSON
  // so fresh updates land immediately when online, falling back to cache only when offline.
  if (
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('/index.html') ||
    url.pathname.endsWith('/styles.css') ||
    url.pathname.endsWith('/app.js') ||
    url.pathname.endsWith('/game.js') ||
    url.pathname.endsWith('/manifest.json') ||
    url.pathname.endsWith('/data/pa_crags.json') ||
    url.pathname.endsWith('/data/saints_calendar.json') ||
    url.pathname.endsWith('/data/parishes.json') ||
    url.pathname.endsWith('/data/catholic_prayers.json') ||
    (url.pathname.includes('/data/climbs/') && url.pathname.endsWith('.json'))
  ) {
    event.respondWith(
      fetch(new Request(request, { cache: 'no-store' }))
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Cache-first with background revalidation for app shell & assets.
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
