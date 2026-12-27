const CACHE = "cfp-v4.2";
const FILES = ["./", "index.html", "app.js?v=4.2", "feed.js?v=4.2", "manifest.json", "store.js?v=4.2", "history.js?v=4.2", "stats.js?v=4.2", "box.js?v=4.2", "bracket.js?v=4.2", "nfl.js?v=4.2", "logo.png", "app-192.png", "app-512.png", "bleed-192.png", "bleed-512.png", "apple-180.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("cfp-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
