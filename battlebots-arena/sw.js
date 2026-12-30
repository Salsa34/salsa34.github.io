// BattleBots v12.1 PWA (cache stabil sejak v11.13): cache STABIL (nama tidak ganti tiap update) — aset lama
// tetap dipakai, hanya file baru yang diunduh. Update INKREMENTAL anti force-close.
// - index.html: network-first (versi baru langsung kepakai, fallback cache offline)
// - aset lain: cache-first, boleh dari cache versi lama lalu disalin ke cache
//   baru — jadi update TIDAK mengunduh ulang 240 file sambil main.
// - cache lama tidak dihapus di activate; dibersihkan halaman sesudah migrasi lengkap.
const CACHE = "battlebots-assets-v1";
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
      /* v11.13: fetch precache dari halaman sudah cache.put sendiri di sana;
         jangan menulis dobel (beban storage+memori saat muat awal). */
      /* v11.31: jangan cache.put respons range/206 media (clone parsial berat+gagal di SW) */
      if (res.ok && res.status === 200 && !e.request.headers.has("range") && !e.request.headers.get("x-bb-precache")) cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      throw err;
    }
  })());
});
