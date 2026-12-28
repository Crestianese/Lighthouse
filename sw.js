const V="lighthouse-storm-16",F=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("lighthouse-storm-")&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||e.request.headers.has("range")||/\.(mp4|txt)$/.test(u.pathname))return;
  const page=e.request.mode==="navigate";
  e.respondWith(fetch(page?new Request(u.pathname+u.search,{cache:"no-store"}):e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put(page?"./":e.request,c)))}return r}).catch(()=>caches.match(page?"./":e.request,{ignoreSearch:true})))});
