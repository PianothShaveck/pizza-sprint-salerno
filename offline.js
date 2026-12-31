// Opt-in installation. Keep one coherent release and never claim requests
// from another path on the same host. An older worker can finish its game.
const revision='2d0ae9048714d27a'
const assets=["album.js","app.webmanifest","archivio.js","audio.js","barlow-condensed-LICENSE.txt","barlow-condensed.woff2","brezza.mp3","carriera.js","cartoline.js","citta.js","comandi.js","consegna.js","corsa.js","cpu.js","doppia.js","effetti.js","forme.js","gioco.js","golfo.js","imprevisti.js","incroci.js","index.html","itinerari.js","lobster-LICENSE.txt","lobster.woff2","luci.js","luoghi.js","mappa.js","maxi.js","mezzi.js","monumenti.js","nunito-sans-LICENSE.txt","nunito-sans.woff2","officina.js","ordini.js","parcheggio.js","passeggio.js","pendenza.js","pioggia.js","pizza.svg","quartieri.js","racing-sans-one-LICENSE.txt","racing-sans-one.woff2","relief.json","salerno.json","scena.js","sfida.js","sosta.js","specialita.js","style.css","suolo.js","tempi.js","three-LICENSE.txt","three.module.js","ui.js","veicoli.js","viabilita.js"]
const base=self.registration.scope,prefix='pizza-sprint:'+base+':',cacheId=prefix+revision
const urls=new Set(assets.map(file=>new URL(file,base).href))
const index=new URL('index.html',base).href
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheId).then(cache=>
  cache.addAll([...urls].map(url=>new Request(url,{cache:'no-cache'})))))
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheId)await caches.delete(key)
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||req.headers.has('Range'))return
 const target=new URL(req.url)
 if(req.mode==='navigate'){target.search='';target.hash=''}
 const key=target.href===base?index:target.href
 if(!urls.has(key))return
 event.respondWith(caches.match(key,{cacheName:cacheId}).then(hit=>hit||fetch(req)))
})
