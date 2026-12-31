// Fripzy : service worker minimal (installation + secours hors ligne).
// Les pages et fichiers du site passent d'abord par le réseau (donc toujours à jour) ;
// le cache ne sert que si la connexion est coupée. Rien d'autre que le site n'est mis en cache.
const CACHE = "fripzy-v1";
const SHELL = ["./", "index.html", "logo.png", "icon192.png", "icon512.png", "manifest.webmanifest"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;            // Supabase, traduction, etc. : jamais interceptés
  e.respondWith(
    fetch(r).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || (r.mode === "navigate" ? caches.match("index.html") : undefined)))
  );
});
