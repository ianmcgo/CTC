// Keeps the whole site on the device. VERSION and FILES are written by scripts/stamp.mjs.
const VERSION = '2e978807642e';
const FILES = [
  'css/app.css',
  'fonts/alegreya-sans-latin-400-italic.woff2',
  'fonts/alegreya-sans-latin-400-normal.woff2',
  'fonts/alegreya-sans-latin-700-normal.woff2',
  'fonts/alegreya-sans-latin-800-normal.woff2',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon.svg',
  'index.html',
  'js/app.js',
  'js/art.js',
  'js/career.js',
  'js/combat.js',
  'js/data/book1-charts.js',
  'js/data/book1-rules.js',
  'js/data/book2-charts.js',
  'js/data/book2-rules.js',
  'js/data/book3-charts.js',
  'js/data/book3-rules.js',
  'js/data/chart.js',
  'js/data/scenes.js',
  'js/dice.js',
  'js/encounters.js',
  'js/figures.js',
  'js/gm.js',
  'js/library.js',
  'js/markup.js',
  'js/people.js',
  'js/play.js',
  'js/recruit.js',
  'js/ships.js',
  'js/shipyard.js',
  'js/solo.js',
  'js/store.js',
  'js/ui.js',
  'js/worldgen.js',
  'js/worlds.js',
  'manifest.webmanifest',
];
const CACHE = `ctc-${VERSION}`;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('ctc-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const key = request.mode === 'navigate' ? 'index.html' : request;
  event.respondWith(caches.match(key, { ignoreSearch: true }).then(hit => hit ?? fetch(request)));
});
