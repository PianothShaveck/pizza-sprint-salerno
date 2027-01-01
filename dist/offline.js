// Opt-in installation. Keep one coherent release and never claim requests
// from another path on the same host. An older worker can finish its game.
const entryPage="<!DOCTYPE html>\n<html lang=\"it\" data-offline-mb=\"7,5\">\n<head>\n<meta charset=\"utf-8\">\n<title>Pizza Sprint · Salerno</title>\n<meta name=\"description\" content=\"Tre pizze, uno scooter e le strade di Salerno. Un gioco 3D da guidare con i pollici.\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover\">\n<meta name=\"theme-color\" content=\"#143552\">\n<meta name=\"apple-mobile-web-app-capable\" content=\"yes\">\n<link rel=\"manifest\" href=\"./app.webmanifest\">\n<link rel=\"icon\" type=\"image/svg+xml\" href=\"./pizza.svg\">\n<link rel=\"preload\" as=\"font\" type=\"font/woff2\" crossorigin href=\"racing-sans-one.woff2\">\n<link rel=\"preload\" as=\"font\" type=\"font/woff2\" crossorigin href=\"lobster.woff2\">\n<link rel=\"preload\" as=\"font\" type=\"font/woff2\" crossorigin href=\"barlow-condensed.woff2\">\n<link rel=\"stylesheet\" href=\"style.css?ps=76b014824dea0fa7\">\n<link rel=\"stylesheet\" href=\"esplora.css?ps=e486fc695461b229\">\n<link rel=\"stylesheet\" href=\"accessibile.css?ps=7c5beeeb7bc7e9cd\">\n<link rel=\"stylesheet\" href=\"storia.css?ps=10cb459bd97d0acd\">\n<link rel=\"stylesheet\" href=\"scaletta.css?ps=c18eca2a3e252963\">\n<script type=\"importmap\">{\"imports\":{\"./album.js\":\"./album.js?ps=351ae246869885b5\",\"./ambiente.js\":\"./ambiente.js?ps=cb6fc77708c3eaa7\",\"./architetture.js\":\"./architetture.js?ps=ac73b35f4afca39e\",\"./archivio.js\":\"./archivio.js?ps=6655c641773309df\",\"./arterie.js\":\"./arterie.js?ps=f0eaed4fca4ec0f9\",\"./audio.js\":\"./audio.js?ps=baba28351fffd574\",\"./banchina.js\":\"./banchina.js?ps=e62b8fdd88ce9425\",\"./battute.js\":\"./battute.js?ps=e4fdb2f686ca4067\",\"./bivi.js\":\"./bivi.js?ps=acd1ce77e44ba59f\",\"./carico.js\":\"./carico.js?ps=edc5345593f9e224\",\"./carriera.js\":\"./carriera.js?ps=ecd4abd847cb0058\",\"./carrozzeria.js\":\"./carrozzeria.js?ps=f020758c0b7a79fb\",\"./cartoline.js\":\"./cartoline.js?ps=4be60e22322aa04d\",\"./centraline.js\":\"./centraline.js?ps=9dff0cd450658f97\",\"./cinema.js\":\"./cinema.js?ps=dcacf62ff7b92d1b\",\"./citta.js\":\"./citta.js?ps=979274d42b5c3e06\",\"./collaudi.js\":\"./collaudi.js?ps=995161ddeede7249\",\"./comandi.js\":\"./comandi.js?ps=1f14cdba707a7745\",\"./commissioni.js\":\"./commissioni.js?ps=e3b2f8ce6edeb503\",\"./complessi.js\":\"./complessi.js?ps=0b4469044fb35d5e\",\"./consegna.js\":\"./consegna.js?ps=14a52a85e8de3625\",\"./copione.js\":\"./copione.js?ps=62eabbb9b20a99ac\",\"./coppa.js\":\"./coppa.js?ps=0bc565f540d3ec07\",\"./corsa.js\":\"./corsa.js?ps=fd5a3b5f5d359d14\",\"./cpu.js\":\"./cpu.js?ps=9764b47bee797cf2\",\"./diario.js\":\"./diario.js?ps=3e1d7728f98cc65c\",\"./doppia.js\":\"./doppia.js?ps=a80d4fae0d72e209\",\"./dossi.js\":\"./dossi.js?ps=777aade1aa59a4e3\",\"./effetti.js\":\"./effetti.js?ps=44e22e3adf2db287\",\"./esplora.js\":\"./esplora.js?ps=60271bc40d037af1\",\"./facciate.js\":\"./facciate.js?ps=e340a27e4a4db238\",\"./fermate.js\":\"./fermate.js?ps=f435111b533e9659\",\"./fondali.js\":\"./fondali.js?ps=38d70b4172065cc3\",\"./forme.js\":\"./forme.js?ps=da9423ca8ac4e008\",\"./forno.js\":\"./forno.js?ps=0c66ae9792e264b4\",\"./fotografo.js\":\"./fotografo.js?ps=3cea980b12e0de06\",\"./gioco.js\":\"./gioco.js?ps=178cdbea12b748d3\",\"./giro.js\":\"./giro.js?ps=312ec9103cbd5554\",\"./golfo.js\":\"./golfo.js?ps=e86864dcaa01ad17\",\"./impasto.js\":\"./impasto.js?ps=fa047843b62349d8\",\"./imprevisti.js\":\"./imprevisti.js?ps=c34999ae072ec513\",\"./incontri.js\":\"./incontri.js?ps=6e20c98278d13c77\",\"./incroci.js\":\"./incroci.js?ps=33369d895d09605b\",\"./indicazioni.js\":\"./indicazioni.js?ps=ad2ac609ef006acc\",\"./indirizzi.js\":\"./indirizzi.js?ps=bde64157846344b5\",\"./itinerari.js\":\"./itinerari.js?ps=ee7bd4a2eac63ebe\",\"./lastricato.js\":\"./lastricato.js?ps=c6797034589e1669\",\"./locali.js\":\"./locali.js?ps=a0da5926e1eda3d9\",\"./luci.js\":\"./luci.js?ps=70283b2a0cb1f903\",\"./luoghi.js\":\"./luoghi.js?ps=119a8072221ebcfd\",\"./mappa.js\":\"./mappa.js?ps=94317992c255e43b\",\"./marina.js\":\"./marina.js?ps=30d8f7a708bc877d\",\"./martucci.js\":\"./martucci.js?ps=beb07fbff929ef3c\",\"./maxi.js\":\"./maxi.js?ps=813bd570880287be\",\"./metro.js\":\"./metro.js?ps=b9a05dfead31b057\",\"./mezzi.js\":\"./mezzi.js?ps=4dd612afad00af3b\",\"./monumenti.js\":\"./monumenti.js?ps=e26de57a49376f4b\",\"./notte.js\":\"./notte.js?ps=bc4b804742e0aaaf\",\"./officina.js\":\"./officina.js?ps=b13385f11400af13\",\"./ordini.js\":\"./ordini.js?ps=278b33a3b011550f\",\"./ospite.js\":\"./ospite.js?ps=a2384f2370f21a8a\",\"./pala.js\":\"./pala.js?ps=19bd00394c461fe4\",\"./parcheggio.js\":\"./parcheggio.js?ps=68ca06d23dd03903\",\"./parchi.js\":\"./parchi.js?ps=4ae5889b8367be69\",\"./passeggio.js\":\"./passeggio.js?ps=f082c0c618f922e2\",\"./passo.js\":\"./passo.js?ps=4b678aa1ac7dd15e\",\"./patrimonio.js\":\"./patrimonio.js?ps=56863cb71eeb460e\",\"./pendenza.js\":\"./pendenza.js?ps=5e143df055bd6314\",\"./percorsi.js\":\"./percorsi.js?ps=ba9326d08072e982\",\"./piazzali.js\":\"./piazzali.js?ps=53ab028a0b602cb2\",\"./pioggia.js\":\"./pioggia.js?ps=9b279f843ca474cf\",\"./podio.js\":\"./podio.js?ps=8e541cc7df12cb5b\",\"./portali.js\":\"./portali.js?ps=9b9ae228540dfd62\",\"./profilo.js\":\"./profilo.js?ps=78a64df08d80d06c\",\"./quartieri.js\":\"./quartieri.js?ps=e15cd86f558835a9\",\"./reparto.js\":\"./reparto.js?ps=88228b140d04f250\",\"./rientro.js\":\"./rientro.js?ps=13c88c5923602d69\",\"./ritratti.js\":\"./ritratti.js?ps=c1c05206a8f92e0c\",\"./scaletta.js\":\"./scaletta.js?ps=4fa508259fe06696\",\"./scena.js\":\"./scena.js?ps=bd565fec05102312\",\"./sfida.js\":\"./sfida.js?ps=9dc96f5acfe73b9f\",\"./sguardo.js\":\"./sguardo.js?ps=fa26cdd6178a8ba3\",\"./slalom.js\":\"./slalom.js?ps=dda1303eb56eead1\",\"./smalti.js\":\"./smalti.js?ps=5a8d8bb112a6c4f9\",\"./soccorso.js\":\"./soccorso.js?ps=0f7b580ef5ab3c93\",\"./sosta.js\":\"./sosta.js?ps=d5dbb99b09ce53f4\",\"./specialita.js\":\"./specialita.js?ps=3a200c8dbc9bc4ad\",\"./storia.js\":\"./storia.js?ps=596a56e55d26493b\",\"./strada.js\":\"./strada.js?ps=0ba3940da35af2df\",\"./suolo.js\":\"./suolo.js?ps=c4f265fbde81455b\",\"./tempi.js\":\"./tempi.js?ps=7b96cb1b30d216a0\",\"./tessera.js\":\"./tessera.js?ps=6208652614af6e62\",\"./three.module.js\":\"./three.module.js?ps=ce1fa418de16a194\",\"./torneo.js\":\"./torneo.js?ps=8427e8b8e779ff8b\",\"./traccia.js\":\"./traccia.js?ps=2af4b818373149ad\",\"./trincerone.js\":\"./trincerone.js?ps=2e062f7ec9c467eb\",\"./ui.js\":\"./ui.js?ps=d990e12bbadb6c70\",\"./urgenza.js\":\"./urgenza.js?ps=cce98d1a3336440d\",\"./veicoli.js\":\"./veicoli.js?ps=d5174761b4a8c8da\",\"./vernieri.js\":\"./vernieri.js?ps=8611a2f33ed30391\",\"./viabilita.js\":\"./viabilita.js?ps=ffe038e5f7712218\"}}</script>\n<link rel=\"modulepreload\" href=\"three.module.js?ps=ce1fa418de16a194\">\n</head>\n<body data-state=\"loading\">\n<canvas id=\"world\" aria-label=\"Salerno in 3D\"></canvas>\n<div id=\"shade\"></div>\n<div id=\"home\">\n <div class=\"brand\" role=\"img\" aria-label=\"Pizza Sprint Salerno\">\n  <div class=\"word first\" data-word=\"Pizza\">Pizza</div>\n  <div class=\"word second\" data-word=\"SPRINT\">SPRINT</div>\n  <span class=\"ribbon\">SALERNO</span>\n </div>\n <progress id=\"loading\" max=\"100\" value=\"4\" aria-label=\"Caricamento\"></progress>\n <div class=\"homeTools\">\n  <button id=\"shop\" data-act=\"garage\" aria-label=\"Officina\"><i data-i=\"spanner\"></i><b>Officina</b></button>\n  <button class=\"disc\" data-act=\"album\" aria-label=\"Cartoline di Salerno\"><i data-i=\"picture\"></i><b>Album</b></button>\n  <button id=\"sprintHome\" class=\"disc\" data-act=\"daily\" aria-label=\"Sprint di oggi\"><i data-i=\"clock\"></i><b>Sprint di oggi</b></button>\n </div>\n <div class=\"corner\"><button class=\"disc\" data-act=\"sound\" aria-label=\"Audio\"></button><button class=\"disc\" data-act=\"screen\" aria-label=\"Schermo intero\" data-i=\"fullscreen\"></button></div>\n <div id=\"launch\">\n  <button class=\"disc large\" aria-label=\"Scegli il turno sulla mappa\" data-act=\"zones\"><i data-i=\"map\"></i><b>Zone</b></button>\n  <button class=\"primary\" data-act=\"play\" id=\"start\"><span><i data-i=\"play\"></i>Consegne</span><small id=\"place\">Lungomare</small></button>\n  <div class=\"modes\"><button id=\"story\" data-act=\"story\"><i data-i=\"film\"></i>Storia</button>\n  <button id=\"explore\" data-act=\"explore\"><i data-i=\"compass\"></i>Giro libero</button></div>\n  <button class=\"disc large\" aria-label=\"Opzioni e comandi\" data-act=\"options\"><i data-i=\"settings\"></i><b>Opzioni</b></button>\n </div>\n</div>\n<div id=\"panorama\" hidden></div>\n<div id=\"hud\">\n <button id=\"again\" data-act=\"again\" data-i=\"restart\" hidden aria-label=\"Riprova il percorso\"></button>\n <button class=\"disc\" id=\"voice\" data-i=\"chat\" data-act=\"listen\" aria-label=\"Saluta\" hidden></button>\n <div id=\"batch\"><img src=\"pizza.svg\" alt=\"Consegne\"><b id=\"done\">0</b><span>/3</span><em id=\"quality\"></em><i id=\"heat\"></i></div>\n <div id=\"time\"><i data-i=\"clock\"></i><b id=\"seconds\">1:18</b><span id=\"raceClock\" aria-label=\"Tempo totale\" hidden><svg aria-hidden=\"true\" viewBox=\"0 0 20 20\" fill=\"currentColor\"><path d=\"M2 19V2h1v17zm2-17h13v11H4z\"/><path fill=\"#122843\" d=\"M4 2h4v4H4zm8 0h4v4h-4zM8 6h4v4H8zm-4 4h4v3H4zm8 0h4v3h-4z\"/></svg><b id=\"elapsed\"></b></span></div>\n <div id=\"right\">\n  <button class=\"disc\" aria-label=\"Pausa\" data-act=\"pause\" data-i=\"pause\"></button>\n  <button class=\"disc mini\" data-act=\"cam\" aria-label=\"Visuale\" data-i=\"cam\"></button>\n  <button class=\"disc mini\" id=\"uturn\" data-act=\"uturn\" aria-label=\"Inversione\" data-i=\"uturn\" hidden></button>\n </div>\n <button id=\"radar\" data-act=\"gps\" aria-label=\"Apri mappa\"><canvas id=\"mini\" width=\"270\" height=\"270\"></canvas></button>\n <div id=\"nav\"><div id=\"routeArrow\"></div><div><b id=\"meters\"></b><span id=\"road\"></span></div></div>\n <button id=\"request\" data-act=\"swap\" disabled hidden><span></span><b></b></button>\n <button id=\"albumMeter\" data-act=\"album\" aria-label=\"Cartoline di Salerno\" hidden><i data-i=\"picture\"></i><b id=\"albumCount\"></b></button>\n <div id=\"post\" hidden></div>\n <div id=\"rush\"></div>\n <div id=\"combo\" hidden><b></b><i></i></div>\n <div id=\"kick\" aria-hidden=\"true\"></div>\n <button id=\"power\" class=\"disc\" data-act=\"boost\" aria-label=\"Turbo\"><i data-i=\"bolt\"></i></button>\n <div id=\"notice\">\n <button id=\"coach\" hidden data-act=\"dismiss\"><span id=\"lesson\"></span><i data-i=\"close\"></i></button>\n <div id=\"flash\" role=\"status\"></div>\n </div>\n <div id=\"cameo\" hidden><small></small><strong></strong><div></div></div>\n <button id=\"gain\" data-act=\"skipDrop\" aria-label=\"Continua dopo la consegna\"></button>\n <div id=\"parking\" hidden>\n  <div class=\"bargain\">\n   <small>Parcheggiatore abusivo</small>\n   <div id=\"line\">«Dottò, lo guardo io!»</div>\n   <div class=\"choiceLabel\">Incasso netto · qualità</div>\n   <div class=\"decide\">\n    <button data-act=\"pay\"><span id=\"fee\"></span><b id=\"paid\"></b><em id=\"paidQuality\"></em></button>\n    <button data-act=\"walk\"><span id=\"delay\"></span><b id=\"walked\"></b><em id=\"walkedQuality\"></em></button>\n   </div>\n  </div>\n </div>\n <div id=\"speed\"><svg viewBox=\"0 0 100 74\"><path d=\"M10 62A42 42 0 1 1 90 62\" pathLength=\"100\"/><path id=\"speedbar\" d=\"M10 62A42 42 0 1 1 90 62\" pathLength=\"100\"/></svg><strong>0</strong><small>km/h</small></div>\n <div id=\"keys\">\n  <div id=\"steer\">\n   <button class=\"key\" id=\"left\" data-key=\"left\" aria-label=\"Sinistra\" data-i=\"left\"></button>\n   <button class=\"key\" id=\"rightKey\" data-key=\"right\" aria-label=\"Destra\" data-i=\"right\"></button>\n  </div>\n  <div id=\"pedals\">\n   <button class=\"key\" id=\"brake\" data-key=\"brake\" aria-label=\"Frena\"><svg aria-hidden=\"true\" viewBox=\"0 0 36 36\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.8\" stroke-linecap=\"round\"><circle cx=\"18\" cy=\"18\" r=\"11\"/><path d=\"M6 7Q-3 18 6 29M30 7Q39 18 30 29M18 12v7m0 5v.1\"/></svg></button>\n   <button class=\"key\" id=\"gas\" data-key=\"gas\" aria-label=\"Accelera\"><i></i></button>\n  </div>\n </div>\n</div>\n<div id=\"panel\" hidden role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"heading\">\n <section id=\"card\">\n  <div class=\"title\"><h1 id=\"heading\"></h1><button class=\"disc\" data-act=\"close\" aria-label=\"Chiudi\" data-i=\"close\"></button></div>\n  <div id=\"saveWarning\" role=\"alert\" hidden>Progressi non salvati. Tieni aperta questa scheda.<button data-act=\"retrySave\">Riprova</button></div>\n  <div id=\"body\"></div>\n </section>\n</div>\n<div id=\"crash\"></div>\n<button id=\"attrib\" data-act=\"about\">© OpenStreetMap</button>\n<div id=\"problem\" hidden>Caricamento interrotto<br><button class=\"primary\" onclick=\"location.reload()\">Riprova</button></div>\n<script type=\"module\">\n const problem=document.getElementById('problem');\n const failed=()=>{if(document.body.dataset.state==='loading')problem.hidden=false};\n const timeout=setTimeout(failed,32000);\n import('./gioco.js?ps=178cdbea12b748d3').catch(error=>{console.error(error);failed()}).finally(()=>clearTimeout(timeout))\n</script>\n</body></html>\n"
const revision='b0b480063e2bb4ac'
const assets=["accessibile.css","album.js","ambiente.js","app.webmanifest","architetture.js","archivio.js","arterie.js","audio.js","banchina.js","barlow-condensed-LICENSE.txt","barlow-condensed.woff2","battute.js","bivi.js","brezza.mp3","carico.js","carriera.js","carrozzeria.js","cartoline.js","centraline.js","cinema.js","citta.js","collaudi.js","comandi.js","commissioni.js","complessi.js","consegna.js","copione.js","coppa.js","corsa.js","cpu.js","diario.js","doppia.js","dossi.js","effetti.js","esplora.css","esplora.js","facciate.js","fermate.js","fondali.js","forme.js","forno.js","fotografo.js","gioco.js","giro.js","golfo.js","impasto.js","imprevisti.js","incontri.js","incroci.js","index.html","indicazioni.js","indirizzi.js","itinerari.js","lastricato.js","lobster-LICENSE.txt","lobster.woff2","locali.js","luci.js","luoghi.js","mappa.js","marina.js","martucci.js","maxi.js","metro.js","mezzi.js","monumenti.js","notte.js","nunito-sans-LICENSE.txt","nunito-sans.woff2","officina.js","ordini.js","ospite.js","pala.js","parcheggio.js","parchi.js","passeggio.js","passo.js","patrimonio.js","pendenza.js","percorsi.js","piazzali.js","pioggia.js","pizza.svg","podio.js","portali.js","profilo.js","quartieri.js","racing-sans-one-LICENSE.txt","racing-sans-one.woff2","relief.json","reparto.js","rientro.js","ritratti.js","salerno.json","scaletta.css","scaletta.js","scena.js","sfida.js","sguardo.js","slalom.js","smalti.js","soccorso.js","sosta.js","specialita.js","storia.css","storia.js","strada.js","style.css","suolo.js","tempi.js","tessera.js","three-LICENSE.txt","three.module.js","torneo.js","traccia.js","trincerone.js","ui.js","urgenza.js","veicoli.js","vernieri.js","viabilita.js"]
const base=self.registration.scope,prefix='pizza-sprint:'+base+':',cacheId=prefix+revision
const urls=new Set(assets.map(file=>new URL(file,base).href))
// Map only the exact versioned JS/CSS URLs declared by this release.
// The verified offline copy keeps one canonical entry per file.
const aliases=new Map()
for(const [,file,query] of entryPage.matchAll(/["'](?:\.\/)?([\w.-]+\.(?:js|css))(\?ps=[a-f0-9]{16})["']/g)){
 const url=new URL(file,base).href
 if(urls.has(url))aliases.set(url+query,url)
}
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
 const key=target.href===base?index:aliases.get(target.href)||target.href
 if(!urls.has(key))return
 // If the copy was evicted, load the whole page online. Do not mix
 // network modules with a partial cache or a waiting revision.
 if(!snapshot||req.mode==='navigate')snapshot=(pending||completeCache()).catch(()=>null)
 event.respondWith(snapshot.then(async cache=>{
  if(!cache)return fetch(req)
  return await cache.match(key)||Response.error()
 }))
})
