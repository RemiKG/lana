// Lana service worker — precache the app shell, then cache-first with runtime
// caching so the PWA works offline once visited. Bump CACHE to ship updates.
const CACHE = 'lana-v1';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.png',
  './styles/brand.css',
  './styles/components.css',
  './styles/app.css',
  './src/app.js',
  './src/router.js',
  './src/store.js',
  './src/i18n.js',
  './src/dom.js',
  './src/icons.js',
  './src/chat.js',
  './src/screens/home.js',
  './src/screens/chatRosa.js',
  './src/screens/chatCarmen.js',
  './src/screens/milana.js',
  './src/screens/transparency.js',
  './src/screens/settings.js',
  './src/screens/comprobante.js',
  './assets/mascot/lana-avatar.png',
  './assets/mascot/lana-avatar-512.png',
  './assets/mascot/lana-sticker-celebrate.png',
  './assets/mascot/lana-sticker-sleep.png',
  './fonts/fredoka-600.woff2',
  './fonts/poppins-400.woff2',
  './fonts/poppins-500.woff2',
  './fonts/poppins-600.woff2',
  './fonts/poppins-700.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
