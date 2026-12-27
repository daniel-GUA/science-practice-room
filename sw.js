// Keeps a copy of the site on the device so it opens without internet.
// Pages and question files: try the internet first (so updates arrive), fall back to the saved copy.
// Fonts and PDFs: use the saved copy first. The database and AI marking are never cached.
const CACHE = 'spr-8d76721d43';
const CORE = ["./", "index.html", "bank.json", "mocks.json", "cards.json", "practicals.json", "manifest.webmanifest", "icon-192.png", "fonts/atkinson-hyperlegible-latin-400-italic.woff2", "fonts/atkinson-hyperlegible-latin-400-normal.woff2", "fonts/atkinson-hyperlegible-latin-700-normal.woff2", "fonts/lexend-latin-400-normal.woff2", "fonts/lexend-latin-600-normal.woff2", "fonts/lexend-latin-700-normal.woff2"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('spr-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const cacheFirst = /\/(fonts|pdf)\//.test(u.pathname) || /\.png$/.test(u.pathname);
  if (cacheFirst) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })));
  } else {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, {ignoreSearch: true}).then(hit => hit || caches.match('index.html'))));
  }
});
