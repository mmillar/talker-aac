/* Offline support: every app file is kept on the iPad. The app opens from that copy instantly,
   even with no internet, and quietly fetches updates in the background for the next launch.
   Bump VERSION whenever the file list changes. */
const VERSION = 'talker-v8';
const FILES = ['./', './app.js', './admin.js', './search.js', './board.js', './symbols.js', './manifest.webmanifest',
  './fonts/atkinson-hyperlegible-latin-400-normal.woff2', './fonts/atkinson-hyperlegible-latin-700-normal.woff2',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(e.request, {ignoreSearch: true});
    // Only keep genuine app files: never a login page or error that a company sign-in (e.g. Cloudflare Access) might return.
    const fresh = fetch(e.request).then(r => { if (r.ok && !r.redirected && r.type === 'basic') cache.put(e.request, r.clone()); return r; }).catch(() => null);
    return hit || (await fresh) || (e.request.mode === 'navigate' && await cache.match('./')) || Response.error();
  }));
});
