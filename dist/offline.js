// Opt-in installation. Keep one coherent release and never claim requests
// from another path on the same host. An older worker can finish its game.
const revision='1d228b59cbc59a49'
const assets=["album.js","app.webmanifest","archivio.js","audio.js","barlow-condensed-LICENSE.txt","barlow-condensed.woff2","brezza.mp3","carriera.js","cartoline.js","citta.js","comandi.js","consegna.js","corsa.js","cpu.js","doppia.js","effetti.js","forme.js","gioco.js","golfo.js","imprevisti.js","incroci.js","index.html","itinerari.js","lobster-LICENSE.txt","lobster.woff2","luci.js","luoghi.js","mappa.js","maxi.js","mezzi.js","monumenti.js","nunito-sans-LICENSE.txt","nunito-sans.woff2","officina.js","ordini.js","parcheggio.js","passeggio.js","pendenza.js","pioggia.js","pizza.svg","quartieri.js","racing-sans-one-LICENSE.txt","racing-sans-one.woff2","relief.json","salerno.json","scena.js","sfida.js","sosta.js","specialita.js","style.css","suolo.js","tempi.js","three-LICENSE.txt","three.module.js","ui.js","veicoli.js","viabilita.js"]
const base=self.registration.scope,prefix='pizza-sprint:'+base+':',cacheId=prefix+revision
const urls=new Set(assets.map(file=>new URL(file,base).href))
const index=new URL('index.html',base).href
const own=name=>name.startsWith(prefix)&&/^[a-f0-9]{16}$/.test(name.slice(prefix.length))
const exclusive=run=>navigator.locks?navigator.locks.request(prefix+'storage',run):run()
let snapshot,pending

// Inspect the request list, never the asset bodies, on normal navigation.
async function completeCache(){
 if(!await caches.has(cacheId))return null
 const cache=await caches.open(cacheId)
 const keys=new Set((await cache.keys()).map(request=>request.url))
 return [...urls].every(url=>keys.has(url))?cache:null
}
async function populate(){
 const existing=await completeCache()
 const cache=existing||await caches.open(cacheId)
 try{
  if(!existing)await cache.addAll([...urls].map(url=>
   new Request(url,{cache:'no-cache',mode:'same-origin',redirect:'error'})))
  // Match tools/offline.mjs. A deployment can change between two
  // successful responses. Never activate a release made of both.
  const parts=await Promise.all([...urls].map(async (url,i)=>{
   const response=await cache.match(url)
   return [assets[i]+'\0',await response.blob()]
  }))
  const bytes=await new Blob(parts.flat()).arrayBuffer()
  const digest=await crypto.subtle.digest('SHA-256',bytes)
  const actual=Array.from(new Uint8Array(digest,0,8),n=>n.toString(16).padStart(2,'0')).join('')
  if(actual!==revision)throw Error('Versione offline incoerente')
  return cache
 }catch(error){
  await caches.delete(cacheId)
  throw error
 }
}
function prepare(){
 if(!pending){
  pending=exclusive(populate).finally(()=>{pending=null})
  snapshot=pending.catch(()=>null)
 }
 return pending
}
self.addEventListener('install',event=>event.waitUntil(prepare()))
self.addEventListener('activate',event=>{
 event.waitUntil(exclusive(async()=>{
  if(await completeCache()){
   for(const key of await caches.keys())if(own(key)&&key!==cacheId)await caches.delete(key)
  }
  await self.clients.claim()
 }))
})
// The active worker knows which release it serves, including while
// another version is installed and waiting for old tabs to close.
self.addEventListener('message',event=>{
 const action=event.data,port=event.ports[0]
 if(!port||!['pizza-status','pizza-restore'].includes(action)||event.source?.type!=='window')return
 const page=new URL(event.source.url)
 page.search='';page.hash=''
 if(page.href!==base&&page.href!==index)return
 event.waitUntil((async()=>{
  try{
   if(action==='pizza-restore')await prepare()
   const ready=await completeCache()
   port.postMessage(ready?'ready':'missing')
  }catch{port.postMessage('failed')}
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||req.headers.has('Range'))return
 const target=new URL(req.url)
 if(req.mode==='navigate'){target.search='';target.hash=''}
 const key=target.href===base?index:target.href
 if(!urls.has(key))return
 // If the copy was evicted, load the whole page online. Do not mix
 // network modules with a partial cache or a waiting revision.
 if(!snapshot||req.mode==='navigate')snapshot=(pending||completeCache()).catch(()=>null)
 event.respondWith(snapshot.then(async cache=>{
  if(!cache)return fetch(req)
  return await cache.match(key)||Response.error()
 }))
})
