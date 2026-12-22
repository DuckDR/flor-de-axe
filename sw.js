// Troque a versão a cada publicação para as pessoas receberem a atualização.
const V='flor-v11',MIDIA='flor-midia';
const BASE=['./','index.html','manifest.webmanifest','css/app.css','js/app.js','js/lua.js','js/petalas.js','js/som.js','js/narra.js','dados/ervas.js','dados/receitas.js','dados/axe.js','fontes/Lora.woff','fontes/Nunito.woff','img/petalas.webp','img/fundo-noite.webp','img/fundo-dia.webp','img/icone-192.png','audio/lista.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(BASE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==MIDIA).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function parcial(req,res){const m=/bytes=(\d+)-(\d*)/.exec(req.headers.get('range')||'');if(!m||res.status!==200)return res;const b=await res.arrayBuffer(),i=+m[1],f=m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;return new Response(b.slice(i,f+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mp4','Content-Range':`bytes ${i}-${f}/${b.byteLength}`,'Content-Length':f-i+1,'Accept-Ranges':'bytes'}})}
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  const midia=/\/(img|audio)\/.+\.(webp|m4a|mp4|png|jpg)$/.test(u.pathname);
  e.respondWith((async()=>{
    const c=await caches.match(u.href,{ignoreSearch:true})||(r.mode==='navigate'&&await caches.match('index.html'));
    if(c)return parcial(r,c.clone());
    const n=await fetch(midia?u.href:r);
    if(n.status===200&&midia){const k=await caches.open(MIDIA);e.waitUntil(k.put(u.href,n.clone()).catch(()=>{}))}
    return midia?parcial(r,n):n;
  })());
});
