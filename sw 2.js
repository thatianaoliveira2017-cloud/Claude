// Funciona sem internet: tenta a rede e, se falhar, usa a cópia guardada
const CACHE='foco90-v3';
const ARQUIVOS=['./','index.html','estilo.css','dados.js','hoje.js','planejar.js','app.js','revisao.js','manifest.json','icone.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQUIVOS))));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  e.respondWith(fetch(e.request).then(r=>{const copia=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copia));return r;}).catch(()=>caches.match(e.request)));
});
