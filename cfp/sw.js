const CACHE = "cfp-v3.7";
const FILES = ["./", "index.html", "app.js?v=3.7", "feed.js?v=3.7", "manifest.json", "store.js?v=3.7", "history.js?v=3.7", "stats.js?v=3.7", "bracket.js?v=3.7", "logo.png", "icon-192.png", "icon-512.png", "mask-192.png", "mask-512.png", "touch-180.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("cfp-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
