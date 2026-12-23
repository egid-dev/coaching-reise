// Network-first: neue Commits sind beim nächsten Öffnen sichtbar, offline wird der Cache genutzt.
// Bei jedem Update trotzdem die Versionsnummer erhöhen. Daten (IndexedDB) bleiben unberührt.
const CACHE = "coaching-journey-v2.2.0";
const ASSETS = ["./", "./index.html", "./styles.css", "./data.js", "./app.js", "./manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png",
  "./fonts/cormorant-latin.woff2", "./fonts/cormorant-latin-ext.woff2"];
self.addEventListener("install", e => e.waitUntil(
  caches.open(CACHE).then(c => Promise.all(ASSETS.map(u => c.add(new Request(u, {cache: "reload"})).catch(() => {}))))
));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())
));
self.addEventListener("message", e => { if (e.data === "skipWaiting") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  const key = req.mode === "navigate" ? "./index.html" : url.pathname.includes("/fonts/") ? req : url.origin + url.pathname;
  if (url.pathname.includes("/fonts/")) { e.respondWith(caches.match(req).then(r => r || fetch(req))); return; }
  e.respondWith((async () => {
    try {
      const net = fetch(req.mode === "navigate" ? url.origin + url.pathname : req.url, {cache: "no-cache", credentials: "same-origin"});
      const cached = await caches.match(key, {ignoreSearch: true});
      // Langsames Netz: nach 4 s die gespeicherte Version zeigen, im Hintergrund trotzdem aktualisieren
      const res = cached ? await Promise.race([net, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 4000))]) : await net;
      if (res.ok) { const c = await caches.open(CACHE); c.put(key, res.clone()); }
      return res;
    } catch (err) {
      if (err && err.message === "timeout") e.waitUntil(fetch(req.url, {cache: "no-cache"}).then(r => r.ok && caches.open(CACHE).then(c => c.put(key, r))).catch(() => {}));
      return (await caches.match(key, {ignoreSearch: true})) || (await caches.match(req, {ignoreSearch: true})) || Response.error();
    }
  })());
});
