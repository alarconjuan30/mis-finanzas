// Red primero: cada actualización llega sola. Sin conexión se abre la última versión guardada.
const C='finanzas-1',BASE=['./','index.html','config.js','nube.js','manifest.webmanifest','icono-192.png','icono-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('finanzas-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 const guarda=x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,y)))}return x};
 if(u.origin===location.origin)e.respondWith(fetch(r,{cache:'no-cache'}).then(guarda).catch(async()=>await caches.match(r,{ignoreSearch:true})||(r.mode==='navigate'?caches.match('index.html'):Response.error())));
 else if(/^(www\.gstatic|fonts\.googleapis|fonts\.gstatic)\.com$/.test(u.host))e.respondWith(caches.match(r).then(x=>x||fetch(r).then(guarda)))});
