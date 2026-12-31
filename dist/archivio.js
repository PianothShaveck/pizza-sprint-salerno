// Storage and registration stay within this exact project, also on
// github.io where several independent games can share one origin.
const root=new URL('./',import.meta.url).href
const script=new URL('offline.js',root).href
const prefix='pizza-sprint:'+root+':'
const service=navigator.serviceWorker
const ours=r=>r?.scope===root&&[r.active,r.installing,r.waiting].some(w=>w?.scriptURL===script)
let busy=false,ready=false,failed=false
export function offlineLabel(){
 return !service||!('caches' in window)?'':busy?'Attendi…':failed?'Offline · Riprova':
  ready?'Copia offline · Rimuovi':'Gioca offline · 6,7 MB'
}
if(service)service.getRegistration(root).then(r=>{ready=ours(r)&&!!r.active}).catch(()=>{})
export async function toggleOffline(update){
 if(busy||!service)return
 busy=true;failed=false;update()
 try{
  const current=await service.getRegistration(root)
  if(current?.scope===root&&!ours(current))throw Error('Scope already in use')
  if(ours(current)&&current.active){
   await current.unregister()
   for(const name of await caches.keys())if(name.startsWith(prefix))await caches.delete(name)
   ready=false
  }else{
   const registration=await service.register(script,{scope:root})
   const worker=registration.installing||registration.waiting||registration.active
   await new Promise((ok,fail)=>{
    function changed(){
     if(worker.state==='activated')ok()
     if(worker.state==='redundant')fail()
    }
    worker.addEventListener('statechange',changed)
    changed()
   })
   ready=true
  }
 }catch{failed=true}
 finally{busy=false;update()}
}
