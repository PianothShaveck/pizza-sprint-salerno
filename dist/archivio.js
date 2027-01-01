// Storage and registration stay within this exact project, also on
// github.io where several independent games can share one origin.
const root=new URL('./',import.meta.url).href
const script=new URL('offline.js',root).href
const prefix='pizza-sprint:'+root+':'
const own=name=>name.startsWith(prefix)&&/^[a-f0-9]{16}$/.test(name.slice(prefix.length))
const exclusive=(name,run)=>navigator.locks?navigator.locks.request(prefix+name,run):run()
function ours(r){
 if(r?.scope!==root)return false
 const workers=[r.active,r.installing,r.waiting].filter(Boolean)
 return workers.length>0&&workers.every(w=>w.scriptURL===script)
}
let service,channel,watching=false,busy=false,failed=false,state='missing',serial=0
try{if(window.caches)service=navigator.serviceWorker}catch{}

// Inspect the copy only when Options is first opened. Ignore late replies
// from an earlier inspection if an install or removal has since started.
async function refresh(){
 if(busy)return
 const id=++serial
 try{
  const next=await inspect(await service.getRegistration(root))
  if(id!==serial)return
  state=next;failed=false
  const label=document.querySelector('[data-act=offline] span')
  if(label)label.textContent=offlineLabel()
 }catch{}
}
export function offlineLabel(){
 if(!service)return ''
 if(!watching){
  watching=true
  window.addEventListener('focus',refresh)
  service.addEventListener('controllerchange',refresh)
  try{channel=new BroadcastChannel(prefix);channel.onmessage=refresh}catch{}
  refresh()
 }
 if(busy)return 'Attendi…'
 if(failed)return removable()?'Rimuovi · Riprova':'Offline · Riprova'
 if(state==='previous')return 'Copia precedente · Rimuovi'
 if(state==='waiting')return 'Chiudi le schede e riapri'
 return state==='ready'?'Copia offline · Rimuovi':'Gioca offline · '+document.documentElement.dataset.offlineMb+' MB'
}
const removable=()=>state==='ready'||state==='previous'
function ask(worker,restore=false){
 return new Promise((resolve,reject)=>{
  const {port1,port2}=new MessageChannel()
  function finish(result){
   clearTimeout(timer);port1.close()
   if(result==='failed')reject(Error('Copia offline non disponibile'))
   else resolve(result)
  }
  const timer=setTimeout(()=>finish(restore?'failed':'unknown'),restore?60000:2500)
  port1.onmessage=e=>finish(e.data)
  try{worker.postMessage(restore?'pizza-restore':'pizza-status',[port2])}
  catch{finish('failed')}
 })
}
async function inspect(r){
 if(!ours(r)||!r.active)return 'missing'
 const status=await ask(r.active)
 if(status==='ready')return status
 // Older v3 workers do not reply. Allow explicit removal of their
 // scoped copy without claiming that all of its assets are present.
 if(status==='unknown'&&(await caches.keys()).some(own))return 'previous'
 return r.waiting?'waiting':'missing'
}
function installed(worker,r){
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>done(false),60000)
  function done(ok){
   clearTimeout(timer);worker.removeEventListener('statechange',changed)
   if(ok)resolve()
   else reject(Error('Installazione offline interrotta'))
  }
  function changed(){
   if(worker.state==='activated'||worker.state==='installed'&&r.active&&r.active!==worker)done(true)
   if(worker.state==='redundant')done(false)
  }
  worker.addEventListener('statechange',changed)
  changed()
 })
}
async function install(r){
 if(!r)r=await service.register(script,{scope:root,type:'module',updateViaCache:'none'})
 else if(r.active){
  const current=await inspect(r)
  if(current!=='missing')return current
  if(!r.installing&&!r.waiting)await r.update()
 }
 if(!ours(r))throw Error('Registrazione offline inattesa')
 const worker=r.installing||r.waiting||r.active
 await installed(worker,r)
 if(worker.state==='installed')return 'waiting'
 const status=await ask(worker)
 if(status==='ready')return status
 // Registering the same script can reuse an active worker even after
 // eviction. Only an explicit install and a confirmed miss allow a refill.
 if(status==='missing'&&await ask(worker,true)==='ready')return 'ready'
 throw Error('Copia offline incompleta')
}
export async function toggleOffline(update){
 if(busy||!service)return
 // Keep the action shown at click time, even if another tab acts first.
 const remove=removable()
 serial++;busy=true;failed=false;update()
 try{
  state=await exclusive('manage',async()=>{
   const current=await service.getRegistration(root)
   if(current?.scope===root&&!ours(current))throw Error('Scope già occupato')
   if(!remove)return install(ours(current)?current:null)
   if(ours(current))await current.unregister()
   await exclusive('storage',async()=>{
    if((await service.getRegistration(root))?.scope===root)throw Error('Registrazione ancora attiva')
    for(const name of await caches.keys())if(own(name))await caches.delete(name)
   })
   return 'missing'
  })
  channel?.postMessage('changed')
 }catch(error){failed=true;console.warn('Pizza Sprint offline',error)}
 finally{busy=false;update()}
}
