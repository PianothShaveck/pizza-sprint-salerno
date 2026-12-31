// Opt-in installation. Keep one coherent release and never claim requests
// from another path on the same host. An older worker can finish its game.
const entryPage="<!DOCTYPE html>\n<html lang=\"it\">\n<head>\n<meta charset=\"utf-8\">\n<title>Pizza Sprint · Salerno</title>\n<meta name=\"description\" content=\"Tre pizze, uno scooter e le strade di Salerno. Un gioco 3D da guidare con i pollici.\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover\">\n<meta name=\"theme-color\" content=\"#143552\">\n<meta name=\"apple-mobile-web-app-capable\" content=\"yes\">\n<link rel=\"manifest\" href=\"./app.webmanifest\">\n<link rel=\"icon\" type=\"image/svg+xml\" href=\"./pizza.svg\">\n<link rel=\"preload\" as=\"font\" type=\"font/woff2\" crossorigin href=\"racing-sans-one.woff2\">\n<link rel=\"preload\" as=\"font\" type=\"font/woff2\" crossorigin href=\"lobster.woff2\">\n<link rel=\"stylesheet\" href=\"style.css\">\n<link rel=\"stylesheet\" href=\"esplora.css\">\n<link rel=\"stylesheet\" href=\"accessibile.css\">\n<link rel=\"stylesheet\" href=\"scaletta.css\">\n<link rel=\"modulepreload\" href=\"three.module.js\">\n</head>\n<body data-state=\"loading\">\n<canvas id=\"world\" aria-label=\"Salerno in 3D\"></canvas>\n<div id=\"shade\"></div>\n<div id=\"home\">\n <div class=\"brand\" role=\"img\" aria-label=\"Pizza Sprint Salerno\">\n  <div class=\"word first\" data-word=\"Pizza\">Pizza</div>\n  <div class=\"word second\" data-word=\"SPRINT\">SPRINT</div>\n  <span class=\"ribbon\">SALERNO</span>\n </div>\n <progress id=\"loading\" max=\"100\" value=\"4\" aria-label=\"Caricamento\"></progress>\n <div class=\"homeTools\">\n  <button id=\"shop\" data-act=\"garage\" aria-label=\"Officina\"><i data-i=\"spanner\"></i><b id=\"wallet\"></b></button>\n  <button class=\"disc\" data-act=\"album\" aria-label=\"Cartoline di Salerno\" data-i=\"picture\"></button>\n  <button id=\"sprintHome\" class=\"disc\" data-act=\"daily\" aria-label=\"Sprint di oggi\"><i data-i=\"clock\"></i><b>Sprint</b></button>\n </div>\n <div class=\"corner\"><button class=\"disc\" data-act=\"sound\" aria-label=\"Audio\"></button><button class=\"disc\" data-act=\"screen\" aria-label=\"Schermo intero\" data-i=\"fullscreen\"></button></div>\n <div id=\"launch\">\n  <button class=\"disc large\" aria-label=\"Scegli il turno sulla mappa\" data-act=\"zones\" data-i=\"map\"></button>\n  <button class=\"primary\" data-act=\"play\" id=\"start\"><i data-i=\"play\"></i>Consegne</button>\n  <button id=\"explore\" data-act=\"explore\"><i data-i=\"compass\"></i>Giro libero</button>\n  <button class=\"disc large\" aria-label=\"Opzioni e comandi\" data-act=\"options\" data-i=\"settings\"></button>\n  <button id=\"place\" data-act=\"zones\"><i data-i=\"pin\"></i><span>Lungomare</span></button>\n </div>\n</div>\n<div id=\"panorama\" hidden></div>\n<div id=\"hud\">\n <button id=\"again\" data-act=\"again\" data-i=\"restart\" hidden aria-label=\"Riprova il percorso\"></button>\n <button class=\"disc\" id=\"voice\" data-i=\"chat\" data-act=\"listen\" aria-label=\"Saluta\" hidden></button>\n <div id=\"batch\"><img src=\"pizza.svg\" alt=\"Consegne\"><b id=\"done\">0</b><span>/3</span><em id=\"quality\"></em><i id=\"heat\"></i></div>\n <div id=\"time\"><i data-i=\"clock\"></i><b id=\"seconds\">1:18</b><span id=\"raceClock\" aria-label=\"Tempo totale\" hidden><svg aria-hidden=\"true\" viewBox=\"0 0 20 20\" fill=\"currentColor\"><path d=\"M2 19V2h1v17zm2-17h13v11H4z\"/><path fill=\"#122843\" d=\"M4 2h4v4H4zm8 0h4v4h-4zM8 6h4v4H8zm-4 4h4v3H4zm8 0h4v3h-4z\"/></svg><b id=\"elapsed\"></b></span></div>\n <div id=\"right\">\n  <button class=\"disc\" aria-label=\"Pausa\" data-act=\"pause\" data-i=\"pause\"></button>\n  <button class=\"disc mini\" data-act=\"cam\" aria-label=\"Visuale\" data-i=\"cam\"></button>\n  <button class=\"disc mini\" id=\"uturn\" data-act=\"uturn\" aria-label=\"Inversione\" data-i=\"uturn\" hidden></button>\n </div>\n <button id=\"radar\" data-act=\"gps\" aria-label=\"Apri mappa\"><canvas id=\"mini\" width=\"270\" height=\"270\"></canvas></button>\n <div id=\"nav\"><div id=\"routeArrow\"></div><div><b id=\"meters\"></b><span id=\"road\"></span></div></div>\n <button id=\"request\" data-act=\"swap\" disabled hidden><span></span><b></b></button>\n <button id=\"albumMeter\" data-act=\"album\" aria-label=\"Cartoline di Salerno\" hidden><i data-i=\"picture\"></i><b id=\"albumCount\"></b></button>\n <div id=\"post\" hidden></div>\n <div id=\"rush\"></div>\n <div id=\"combo\" hidden><b></b><i></i></div>\n <div id=\"kick\" aria-hidden=\"true\"></div>\n <button id=\"power\" class=\"disc\" data-act=\"boost\" aria-label=\"Turbo\"><i data-i=\"bolt\"></i></button>\n <div id=\"notice\">\n <button id=\"coach\" hidden data-act=\"dismiss\"><span id=\"lesson\"></span><i data-i=\"close\"></i></button>\n <div id=\"flash\" role=\"status\"></div>\n </div>\n <div id=\"cameo\" hidden><small></small><strong></strong><div></div></div>\n <button id=\"gain\" data-act=\"skipDrop\" aria-label=\"Continua dopo la consegna\"></button>\n <div id=\"parking\" hidden>\n  <div class=\"bargain\">\n   <small>Parcheggiatore abusivo</small>\n   <div id=\"line\">«Dottò, lo guardo io!»</div>\n   <div class=\"choiceLabel\">Incasso netto · qualità</div>\n   <div class=\"decide\">\n    <button data-act=\"pay\"><span id=\"fee\"></span><b id=\"paid\"></b><em id=\"paidQuality\"></em></button>\n    <button data-act=\"walk\"><span id=\"delay\"></span><b id=\"walked\"></b><em id=\"walkedQuality\"></em></button>\n   </div>\n  </div>\n </div>\n <div id=\"speed\"><svg viewBox=\"0 0 100 74\"><path d=\"M10 62A42 42 0 1 1 90 62\" pathLength=\"100\"/><path id=\"speedbar\" d=\"M10 62A42 42 0 1 1 90 62\" pathLength=\"100\"/></svg><strong>0</strong><small>km/h</small></div>\n <div id=\"keys\">\n  <div id=\"steer\">\n   <button class=\"key\" id=\"left\" data-key=\"left\" aria-label=\"Sinistra\" data-i=\"left\"></button>\n   <button class=\"key\" id=\"rightKey\" data-key=\"right\" aria-label=\"Destra\" data-i=\"right\"></button>\n  </div>\n  <div id=\"pedals\">\n   <button class=\"key\" id=\"brake\" data-key=\"brake\" aria-label=\"Frena\"><svg aria-hidden=\"true\" viewBox=\"0 0 36 36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.8\" stroke-linecap=\"round\"><circle cx=\"18\" cy=\"18\" r=\"11\"/><path d=\"M6 7Q-3 18 6 29M30 7Q39 18 30 29M18 12v7m0 5v.1\"/></svg></button>\n   <button class=\"key\" id=\"gas\" data-key=\"gas\" aria-label=\"Accelera\"><i></i></button>\n  </div>\n </div>\n</div>\n<div id=\"panel\" hidden role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"heading\">\n <section id=\"card\">\n  <div class=\"title\"><h1 id=\"heading\"></h1><button class=\"disc\" data-act=\"close\" aria-label=\"Chiudi\" data-i=\"close\"></button></div>\n  <div id=\"body\"></div>\n </section>\n</div>\n<div id=\"crash\"></div>\n<button id=\"attrib\" data-act=\"about\">© OpenStreetMap</button>\n<div id=\"problem\" hidden>Caricamento interrotto<br><button class=\"primary\" onclick=\"location.reload()\">Riprova</button></div>\n<script type=\"module\">\n const problem=document.getElementById('problem');\n const failed=()=>{if(document.body.dataset.state==='loading')problem.hidden=false};\n const timeout=setTimeout(failed,32000);\n import('./gioco.js').catch(error=>{console.error(error);failed()}).finally(()=>clearTimeout(timeout))\n</script>\n</body></html>\n"
const revision='0077d9e73bd8532a'
const assets=["accessibile.css","album.js","ambiente.js","app.webmanifest","architetture.js","archivio.js","audio.js","banchina.js","barlow-condensed-LICENSE.txt","barlow-condensed.woff2","brezza.mp3","carico.js","carriera.js","cartoline.js","citta.js","comandi.js","consegna.js","coppa.js","corsa.js","cpu.js","doppia.js","effetti.js","esplora.css","esplora.js","facciate.js","fermate.js","forme.js","fotografo.js","gioco.js","giro.js","golfo.js","imprevisti.js","incontri.js","incroci.js","index.html","indirizzi.js","itinerari.js","lobster-LICENSE.txt","lobster.woff2","luci.js","luoghi.js","mappa.js","maxi.js","metro.js","mezzi.js","monumenti.js","notte.js","nunito-sans-LICENSE.txt","nunito-sans.woff2","officina.js","ordini.js","ospite.js","parcheggio.js","parchi.js","passeggio.js","pendenza.js","percorsi.js","pioggia.js","pizza.svg","podio.js","profilo.js","quartieri.js","racing-sans-one-LICENSE.txt","racing-sans-one.woff2","relief.json","rientro.js","salerno.json","scaletta.css","scaletta.js","scena.js","sfida.js","sguardo.js","slalom.js","soccorso.js","sosta.js","specialita.js","style.css","suolo.js","tempi.js","tessera.js","three-LICENSE.txt","three.module.js","torneo.js","traccia.js","ui.js","urgenza.js","veicoli.js","viabilita.js"]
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
  if(!existing){
   // Use the entry document bundled with this release. The network
   // version may contain browser-specific additions unsuitable offline.
   await cache.addAll([...urls].filter(url=>url!==index).map(url=>
    new Request(url,{cache:'no-cache',mode:'same-origin',redirect:'error'})))
   await cache.put(index,new Response(entryPage,{headers:{'Content-Type':'text/html; charset=utf-8'}}))
  }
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
