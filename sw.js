// Offline copy of the game. Raise V when any file changes.
const V='egg-heist-1',CDN='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',CSS='https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@700;900&display=swap';
const FILES=['./','game.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png',CDN];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES).then(()=>fetch(CSS).then(r=>{c.put(CSS,r.clone());return r.text()}).then(t=>c.addAll(t.match(/https:[^)]+/g)||[])).catch(()=>{}))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('egg-heist-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const put=(q,r)=>{if(r.ok||r.type==='opaque'){const c=r.clone();caches.open(V).then(x=>x.put(q,c))}return r};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 if(u.origin===location.origin){ // newest version first, saved copy when there is no connection
  e.respondWith(fetch(q).then(r=>put(q,r)).catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match('./'))));return}
 if(u.href===CDN||u.host.endsWith('fonts.googleapis.com')||u.host.endsWith('fonts.gstatic.com'))
  e.respondWith(caches.match(u.href).then(r=>r||fetch(q).then(x=>put(q,x))))});
