const V='eduperf-gh-v4';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Réseau d'abord ; si la connexion est lente (3 s), on affiche la copie gardée en mémoire.
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    net.catch(()=>{});
    const hit=await c.match(e.request);
    if(!hit)return net;
    return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),3000))]);
  })());
});
