// Build-ID wird beim Deployment automatisch durch GitHub Actions gesetzt (Commit + Lauf-Nr.).
// NICHT manuell ändern. Daten (IndexedDB) bleiben bei Updates unberührt.
const BUILD = "__BUILD__";
const CACHE = "coaching-journey-" + BUILD;
const ASSETS = ["./", "./index.html", "./styles.css", "./data.js", "./app.js", "./manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png",
  "./fonts/cormorant-latin.woff2", "./fonts/cormorant-latin-ext.woff2"];

// Alle Dateien frisch laden (?v= umgeht CDN-/Browser-Cache). Schlägt eine fehl,
// bricht die Installation ab und die alte Version bleibt vollständig aktiv.
self.addEventListener("install", e => e.waitUntil(
  caches.open(CACHE).then(c => Promise.all(ASSETS.map(u =>
    fetch(u + (u.includes("?") ? "&" : "?") + "v=" + BUILD, {cache: "reload"}).then(r => {
      if (!r.ok) throw new Error("Download fehlgeschlagen: " + u);
      return c.put(u, r);
    })
  )))
));

self.addEventListener("activate", e => e.waitUntil(
  caches.keys()
    .then(k => Promise.all(k.filter(x => x.startsWith("coaching-journey-") && x !== CACHE).map(x => caches.delete(x))))
    .then(() => self.clients.claim())
));

// Aktivierung steuert app.js – nur wenn gerade nichts bearbeitet wird.
self.addEventListener("message", e => { if (e.data === "skipWaiting") self.skipWaiting(); });

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
