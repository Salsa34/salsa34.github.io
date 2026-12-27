// BattleBots v11.2 PWA (latar abu-abu polos, penonton dihapus): update INKREMENTAL anti force-close.
// - index.html: network-first (versi baru langsung kepakai, fallback cache offline)
// - aset lain: cache-first, boleh dari cache versi lama lalu disalin ke cache
//   baru — jadi update TIDAK mengunduh ulang 240 file sambil main.
// - cache lama tidak dihapus di activate; dibersihkan halaman sesudah migrasi lengkap.
const CACHE = "battlebots-v11-pwa-5";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  const isIndex = e.request.mode === "navigate" || url.pathname.endsWith("/index.html") || url.pathname.endsWith("/battlebots-arena/");
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (isIndex) {
      try {
        const res = await fetch(e.request);
        if (res.ok) cache.put("./index.html", res.clone());
        return res;
      } catch (err) {
        return (await cache.match("./index.html")) || (await caches.match("./index.html")) || Response.error();
      }
    }
    const hit = await cache.match(e.request, {ignoreSearch: true});
    if (hit) return hit;
    const old = await caches.match(e.request, {ignoreSearch: true});
    if (old) { cache.put(e.request, old.clone()); return old; }
    try {
      const res = await fetch(e.request);
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      throw err;
    }
  })());
});
