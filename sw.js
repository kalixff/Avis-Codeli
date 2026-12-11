// Service worker : met en cache l'interface (pas les données Supabase)
const CACHE = "avis-codeli-v1";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Ne jamais mettre en cache les requêtes vers Supabase ni les non-GET
  if (req.method !== "GET" || url.origin !== self.location.origin) return;

  // Pages : réseau d'abord, cache si hors ligne
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match("./index.html")));
    return;
  }
  // Fichiers statiques : cache d'abord
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
