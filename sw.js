// Meu Repertório: funciona sem internet depois da primeira visita.
// Página e banco (html/json): tenta a rede por até 3,5 s e guarda a cópia; sem rede, usa a última cópia.
// Fontes e ícones: usa a cópia guardada.
const C="repertorio-c077b8f3";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(["./","db/musicas.json","db/repertorios.json","manifest.webmanifest","icon-192.png"])).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!=C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!="GET")return;const u=new URL(r.url);
 const fonts=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!=location.origin&&!fonts)return;
 const fresh=u.origin==location.origin&&(r.mode=="navigate"||/\.(json|html)$/.test(u.pathname)||u.pathname.endsWith("/"));
 if(fresh){e.respondWith(new Promise(res=>{let done=false;const key=new Request(u.origin+u.pathname);
  const fallback=()=>caches.match(key).then(m=>m||caches.match("./")).then(m=>{if(!done&&m){done=true;res(m)}});
  const t=setTimeout(fallback,3500);
  fetch(r).then(n=>{if(n.ok){const cp=n.clone();caches.open(C).then(c=>c.put(key,cp))}clearTimeout(t);if(!done){done=true;res(n)}})
   .catch(()=>{clearTimeout(t);caches.match(key).then(m=>m||caches.match("./")).then(m=>{if(!done){done=true;res(m||Response.error())}})})}));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(n=>{if(n.ok||n.type=="opaque"){const cp=n.clone();caches.open(C).then(c=>c.put(r,cp))}return n})))});
