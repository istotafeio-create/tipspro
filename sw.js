// Service worker simples: guarda a app para abrir sem rede (só ficheiros do próprio site).
const C='tipspro-v18',FILES=['./','./index.html','./manifest.webmanifest','./idioma.js?v=12','./textos.js?v=12','./jogo.js?v=5','./jogos2.js?v=1','./jogos3.js?v=1','./palpites.js?v=1','./icon.svg','./icon-192.png','./icon-512.png','./fundo/estadio.webp','./fundo/estadio-m.webp','./fundo/estadio-topo.webp'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)))});
