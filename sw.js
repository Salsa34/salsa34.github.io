// Kh PWA: offline untuk situs utama. BattleBots punya SW sendiri di /battlebots-arena/.
const CACHE="kh-pwa-v1";
const CORE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./assets/css/style.css","./assets/js/main.js"];
self.addEventListener("install",e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);await Promise.allSettled(CORE.map(u=>c.add(u)));await self.skipWaiting();})())});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{for(const k of await caches.keys()){if(k!==CACHE&&k.startsWith("kh-pwa-"))await caches.delete(k);}await self.clients.claim();})())});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const url=new URL(e.request.url);
  if(url.origin!==self.location.origin)return;
  if(url.pathname.startsWith("/battlebots-arena/"))return; // ditangani SW BattleBots
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const res=await fetch(e.request);
      if(res.ok)cache.put(e.request,res.clone());
      return res;
    }catch(err){
      const hit=await cache.match(e.request,{ignoreSearch:true});
      if(hit)return hit;
      if(e.request.mode==="navigate"){const home=await cache.match("./index.html",{ignoreSearch:true});if(home)return home;}
      throw err;
    }
  })());
});
