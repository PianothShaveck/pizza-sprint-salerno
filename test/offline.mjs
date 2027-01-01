import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {runInNewContext} from 'node:vm'

// Exercise the real two scripts in isolated globals, with in-memory browser
// events and CacheStorage. No live registration, server or internet needed.
const source=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8')
const root='https://example.test/games/pizza/',script=root+'offline.js',prefix='pizza-sprint:'+root+':'
const names=['gioco.js','index.html','salerno.json']
const storage=new Map(),mutex=new Map()
const locks={request(name,run){
 const result=(mutex.get(name)||Promise.resolve()).then(run)
 mutex.set(name,result.catch(()=>{}))
 return result
}}
let downloads=0,reads=0,network=0,release='uno',mixed=false,fail=false
const caches={
 async keys(){return [...storage.keys()]},
 async has(name){return storage.has(name)},
 async delete(name){return storage.delete(name)},
 async open(name){
  if(!storage.has(name)){
   const files=new Map()
   storage.set(name,{
    files,
    async keys(){return [...files.keys()].map(url=>({url}))},
    async match(url){reads++;if(files.has(url))return new Response(files.get(url))},
    async put(url,response){
     assert.equal(url,root+'index.html')
     assert.match(response.headers.get('Content-Type'),/^text\/html/)
     files.set(url,await response.text())
    },
    async addAll(requests){
     downloads++
     if(fail)throw Error('HTTP 503')
     for(const req of requests){
      assert.notEqual(req.url,root+'index.html')
      assert.equal(req.mode,'same-origin');assert.equal(req.redirect,'error')
      assert(names.some(file=>req.url===root+file))
      files.set(req.url,mixed&&req.url===root+'gioco.js'?'altro':release)
     }
    }
   })
  }
  return storage.get(name)
 }
}
function worker(version){
 const hash=createHash('sha256')
 for(const name of names)hash.update(name+'\0').update(version)
 const rev=hash.digest('hex').slice(0,16),handlers={}
 const self={registration:{scope:root},clients:{async claim(){}},addEventListener(type,fn){handlers[type]=fn}}
 const js=source('offline.js').replace(/^const revision=.*$/m,"const revision='"+rev+"'")
  .replace(/^const entryPage=.*$/m,()=> 'const entryPage='+JSON.stringify(version))
  .replace(/^const assets=.*$/m,'const assets='+JSON.stringify(names))
 runInNewContext(js,{self,navigator:{locks},caches,crypto,URL,Request,Response,Blob,
  async fetch(){network++;return new Response('online')}})
 const fire=(type,props={})=>{
  let result
  const wait=p=>{result=p}
  handlers[type]({...props,waitUntil:wait,respondWith:wait})
  return result
 }
 return Object.assign(new EventTarget(),{
  scriptURL:script,state:'activated',id:prefix+rev,fire,
  postMessage(data,ports){fire('message',{source:{type:'window',url:root+'?partita'},data,ports})},
  get(path,mode='navigate',headers=new Headers()){
   return fire('fetch',{request:{method:'GET',url:root+path,mode,headers}})
  }
 })
}

const other='pizza-sprint:https://example.test/games/:0123456789abcdef'
await caches.open(other);await caches.open(prefix+'unrelated')
const first=worker(release)
await first.fire('install');await first.fire('activate')
reads=0
assert.equal(await (await first.get('?offline')).text(),'uno')
assert.equal(reads,1,'Nessuna rilettura dei file al lancio')
assert.equal(first.get('../altro/'),undefined)
assert.equal(first.get('gioco.js','cors',new Headers({Range:'bytes=0-8'})),undefined)
assert.equal(network,0)
const second=worker('due')
release='due';mixed=true
await assert.rejects(second.fire('install'),/incoerente/)
assert(!storage.has(second.id)&&storage.has(first.id))
mixed=false;fail=true
await assert.rejects(second.fire('install'),/503/)
assert(!storage.has(second.id)&&storage.has(first.id))
fail=false
await second.fire('install')
assert.equal(await (await first.get('gioco.js','cors')).text(),'uno')
await second.fire('activate')
assert(!storage.has(first.id)&&storage.has(other)&&storage.has(prefix+'unrelated'))
assert.equal(await (await second.get('index.html?offline')).text(),'due')
storage.get(second.id).files.delete(root+'gioco.js')
assert.equal((await second.get('gioco.js','cors')).type,'error')
assert.equal(network,0,'Nessun modulo preso dalla rete durante la stessa pagina offline')
assert.equal(await (await second.get('')).text(),'online')
assert.equal(await (await second.get('salerno.json','cors')).text(),'online')
const rejected=second.fire('message',{source:{type:'window',url:root+'altro/'},
 data:'pizza-restore',ports:[{postMessage(){assert.fail('Messaggio da un altro progetto')}}]})
assert.equal(rejected,undefined)
console.log('Versioni miste o incomplete escluse, aggiornamento e percorsi separati OK')

let registration,registered=0,removed=0,evict=false
function attach(active){
 registration={scope:root,active,async update(){},
  async unregister(){registration=null;removed++;return true}}
}
const service=Object.assign(new EventTarget(),{
 async getRegistration(){return registration},
 async register(url,{scope}){
  assert.equal(url,script);assert.equal(scope,root);registered++
  const active=worker(release)
  await active.fire('install');await active.fire('activate')
  if(evict)await caches.delete(active.id)
  attach(active)
  return registration
 }
})
const mb=source('index.html').match(/data-offline-mb="(\d+,\d)"/)[1]
const assets=JSON.parse(source('offline.js').match(/^const assets=(.*)$/m)[1])
const bytes=assets.reduce((n,f)=>n+readFileSync(new URL('../dist/'+f,import.meta.url)).length,0)
assert.equal(mb,(bytes/1e6).toFixed(1).replace('.',','))
function tab(){
 const page={navigator:{serviceWorker:service,locks},window:Object.assign(new EventTarget(),{caches}),
  caches,URL,MessageChannel,document:{documentElement:{dataset:{offlineMb:mb}},querySelector(){return null}},clearTimeout,
  setTimeout:(fn,ms)=>setTimeout(fn,ms===2500?50:2000)}
 const js=source('archivio.js').replace('import.meta.url',JSON.stringify(root+'archivio.js'))
  .replaceAll('export ','')
 runInNewContext(js,page)
 return {label:page.offlineLabel,click:()=>page.toggleOffline(()=>{})}
}
const wait=async(tab,pattern)=>{
 for(let i=0;i<80&&!pattern.test(tab.label());i++)await new Promise(ok=>setTimeout(ok,5))
 assert.match(tab.label(),pattern)
}
const stopped=worker('uno')
stopped.state='installing'
registration={scope:root,installing:stopped}
const opening=tab(),attempt=opening.click()
await new Promise(ok=>setImmediate(ok))
stopped.state='redundant'
stopped.dispatchEvent(new Event('statechange'))
await attempt
assert.match(opening.label(),/Riprova/)
attach(second)
const a=tab()
assert.equal(a.label(),'Gioca offline · '+mb+' MB')
await a.click()
assert.match(a.label(),/Rimuovi/)
assert.equal(removed,0);assert.equal(registered,0)
assert.equal(await (await second.get('')).text(),'due')
const b=tab()
await wait(b,/Rimuovi/)
await Promise.all([a.click(),b.click()])
assert.equal(removed,1);assert.equal(registered,0)
assert.deepEqual([...storage.keys()],[other,prefix+'unrelated'])
evict=true
const before=downloads
await Promise.all([a.click(),b.click()])
assert.equal(registered,1);assert.equal(downloads-before,2,'Un solo ripristino dopo perdita della cache')
assert.match(a.label(),/Rimuovi/);assert.match(b.label(),/Rimuovi/)
assert.equal(await (await registration.active.get('')).text(),'due')
console.log('Due schede, rimozione e reinstallazione con cache persa OK')

await caches.delete(second.id)
const retry=tab()
fail=true
const attempts=downloads
await retry.click()
assert.equal(downloads-attempts,1);assert.match(retry.label(),/Riprova/)
fail=false
const update=Object.assign(worker('tre'),{state:'installing'})
registration.installing=update
const checking=retry.click()
await new Promise(ok=>setTimeout(ok,10))
registration.installing=null;registration.waiting=update
update.state='installed';update.dispatchEvent(new Event('statechange'))
await checking;assert.match(retry.label(),/Chiudi/)
registration.waiting={scriptURL:root+'altra-app.js'}
await retry.click();assert.match(retry.label(),/Riprova/)
assert.equal(removed,1)
attach({scriptURL:script,state:'activated',postMessage(data,[port]){port.close()}})
await caches.open(prefix+'b6a23f9cea303a81')
const legacy=tab()
await wait(legacy,/precedente.*Rimuovi/)
await legacy.click()
assert.equal(removed,2);assert.equal(registered,1)
assert.deepEqual([...storage.keys()],[other,prefix+'unrelated'])
console.log('Errore persistente, attesa di altre schede, worker estraneo e rimozione v3 OK')

// Use the generated entry document so stale camera scripts, missing
// nested imports and broken offline aliases fail before publication.
release=source('index.html')
const {imports}=JSON.parse(release.match(/<script type="importmap">(.*?)<\/script>/)[1])
const versioned=worker(release)
await versioned.fire('install')
for(const name of ['gioco.js','sguardo.js','scena.js']){
 const hash=createHash('sha256').update(source(name)).digest('hex').slice(0,16)
 assert.equal(imports['./'+name],'./'+name+'?ps='+hash)
}
assert(release.includes("import('"+imports['./gioco.js']+"')"))
assert.equal(await (await versioned.get(imports['./gioco.js'].slice(2),'cors')).text(),release)
assert.equal(versioned.get('gioco.js?ps=0000000000000000','cors'),undefined)
