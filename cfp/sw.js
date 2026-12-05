const CACHE = "cfp-v2.8";
const FILES = ["./", "index.html", "app.js?v=2.8", "feed.js?v=2.8", "manifest.json", "store.js?v=2.8", "history.js?v=2.8", "bracket.js?v=2.8", "logo.png", "cover-180.png", "cover-192.png", "cover-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("cfp-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
