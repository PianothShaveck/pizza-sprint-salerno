// Storage and registration stay within this exact project, also on
// github.io where several independent games can share one origin.
const root=new URL('./',import.meta.url).href
const script=new URL('offline.js',root).href
const prefix='pizza-sprint:'+root+':'
let service
try{service=navigator.serviceWorker}catch{}
const ours=r=>r?.scope===root&&[r.active,r.installing,r.waiting].some(w=>w?.scriptURL===script)
let busy=false,ready=false,failed=false
export function offlineLabel(){
 return !service||!('caches' in window)?'':busy?'Attendi…':failed?'Offline · Riprova':
  ready?'Copia offline · Rimuovi':'Gioca offline · 6,7 MB'
}
async function stored(){
 const key=(await caches.keys()).find(n=>n.startsWith(prefix))
 if(!key)return false
 const cache=await caches.open(key)
 return !!await cache.match(new URL('index.html',root))&&!!await cache.match(new URL('salerno.json',root))
}
if(service)service.getRegistration(root).then(async r=>{
 if(ours(r)&&r.active)ready=await stored()
}).catch(()=>{})
export async function toggleOffline(update){
 if(busy||!service)return
 busy=true;failed=false;update()
 try{
  const current=await service.getRegistration(root)
  if(current?.scope===root&&!ours(current))throw Error('Scope already in use')
  if(ours(current)&&current.active&&ready){
   await current.unregister()
   for(const name of await caches.keys())if(name.startsWith(prefix))await caches.delete(name)
   ready=false
  }else{
   if(ours(current)&&current.active)await current.unregister()
   const registration=await service.register(script,{scope:root,type:'module'})
   const worker=registration.installing||registration.waiting||registration.active
   await new Promise((ok,fail)=>{
    function changed(){
     if(worker.state==='activated')ok()
     if(worker.state==='redundant')fail()
    }
    worker.addEventListener('statechange',changed)
    changed()
   })
   if(!await stored())throw Error('Missing game data')
   ready=true
  }
 }catch{failed=true}
 finally{busy=false;update()}
}
