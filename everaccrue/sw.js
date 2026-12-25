/* everaccrue service worker. Bump CACHE_VERSION on every release. */
const CACHE_VERSION = 10;
const CACHE = "everaccrue-v" + CACHE_VERSION;
const CORE = ["./", "./index.html", "./app.js", "./lessons.js", "./course-ai.js", "./course-maker.js", "./course-dev.js", "./shell.js", "./puzzles.js", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(async u => {
    // The version query skips the browser cache and Cloudflare's cache, so an update never saves old files.
    const r = await fetch(u + "?v=" + CACHE_VERSION, { cache: "reload" });
    if (!r.ok) throw new Error(u + " " + r.status);
    await c.put(u, r);
  }))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("everaccrue-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const fontHost = url.host === "fonts.googleapis.com" || url.host === "fonts.gstatic.com";
  if (url.origin !== location.origin && !fontHost) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put("./index.html", c)); } return r; }).catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === "opaque") { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
    return r;
  })));
});
