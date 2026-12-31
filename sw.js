/* Mis vinilos: funcionamiento sin conexión.
   La página se pide siempre primero a internet, así que al subir una versión nueva llega sola. */
const APP='app-3',IMG='portadas-1',FILES=['./','fuentes.css','manifest.webmanifest','icono-180.png','icono-512.png','lector.js','lector.wasm'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(APP).then(c=>Promise.all(FILES.map(f=>c.add(new Request(f,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==APP&&x!==IMG&&/^(app|portadas)-/.test(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const late=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('tiempo')),ms);p.then(r=>{clearTimeout(t);ok(r)},no)});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(r.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(APP),net=fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(x=>{if(x.ok)c.put('./',x.clone());return x});net.catch(()=>{});try{return await late(net,4000)}catch(x){return await c.match('./')||net}})());return}
 if(u.origin===location.origin){e.respondWith((async()=>{const c=await caches.open(APP),m=await c.match(r,{ignoreSearch:true}),net=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x});if(m){net.catch(()=>{});return m}return net})());return}
 /* Portadas externas que no permiten copiarse: al menos quedan en caché para verlas sin conexión */
 if(r.destination==='image'){e.respondWith((async()=>{const c=await caches.open(IMG),m=await c.match(r.url);if(m)return m;const x=await fetch(r);if(x.ok||x.type==='opaque')c.put(r.url,x.clone()).catch(()=>{});return x})())}});
