const CACHE = "cfp-v3.8";
const FILES = ["./", "index.html", "app.js?v=3.8", "feed.js?v=3.8", "manifest.json", "store.js?v=3.8", "history.js?v=3.8", "stats.js?v=3.8", "box.js?v=3.8", "bracket.js?v=3.8", "logo.png", "icon-192.png", "icon-512.png", "mask-192.png", "mask-512.png", "touch-180.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("cfp-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
