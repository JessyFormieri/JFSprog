/* JFSprog – service worker : fonctionne hors-ligne, mais prend toujours la version la plus récente quand le réseau est là. */
const CACHE='jfsprog-v1';
const CORE=['./','./index.html','./assets.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{
      const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),4000);
      const net=await fetch(r,{cache:'no-cache',signal:ctl.signal});clearTimeout(t);
      if(net&&net.ok){c.put(r,net.clone())}
      return net;
    }catch(err){
      const hit=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await c.match('./index.html'):null);
      if(hit)return hit;
      return new Response('Hors-ligne : ouvre l’appli une fois avec du réseau.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }
  })());
});
