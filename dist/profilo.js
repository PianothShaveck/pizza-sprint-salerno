import {chips,owned,reconcileChips} from './centraline.js'
import {costs,fit} from './collaudi.js'
import {register,hasPass,admission} from './tessera.js'
import {restore,saveKey,buy,parts,tierPrices,skills} from './carriera.js'

// Each tab contributes only the progress since its last read. A record is
// a personal best, whereas two deliveries in the same district both count.
function merge(base,local,next){
 for(const key of ['sound','music','oneHand','leftHand','bigKeys','dusk','rain','assist','far','guide','tourTraffic','tourPeople','tourGuide','ghost','school','bike']){
  if(local[key]!==base[key])next[key]=local[key]
 }
 // Preserve changes in other neighbourhoods made by another tab.
 for(const key of ['patrolled','flats']){
  const changed=local[key]^base[key]
  next[key]=(next[key]&~changed)|(local[key]&changed)
 }
 for(const [id,palette] of local.styles.entries()){
  if(palette.some((v,i)=>v!==base.styles[id][i]))next.styles[id]=palette.slice()
 }
 next.played ||= local.played
 next.bestChain=Math.max(next.bestChain,local.bestChain)
 Object.assign(next.found,local.found)
 Object.assign(next.foto,local.foto)
 const add=(old=0,current=0,latest=0)=>Math.min(1e9,Math.max(old,latest)+Math.max(0,current-old))
 for(const key of ['deliveries','perfect','requests'])next[key]=add(base[key],local[key],next[key])
 for(const key of ['stars','best'])for(const [id,n] of Object.entries(local[key])){
  next[key][id]=Math.max(n,next[key][id]||0)
 }
 for(const key of ['wins','visits'])for(const [id,n] of Object.entries(local[key])){
  next[key][id]=add(base[key][id],n,next[key][id])
 }
 for(const {key,target} of skills){
  const count=add(base.mastery[key],local.mastery[key],next.mastery[key])
  if(count)next.mastery[key]=Math.min(target,count)
 }

 // Separate earnings and one-off rentals from permanent purchases, then
 // replay only upgrades still missing and affordable on the latest balance.
 let delta=local.bank-base.bank
 for(let i=0;i<7;i++)if(hasPass(local,i)&&!hasPass(base,i))delta+=admission(local,i)
 for(const [i,level] of local.tune.entries()){
  for(let n=base.tune[i];n<level;n++)delta+=parts[i][3]*tierPrices[n]
  next.tune[i]=Math.max(base.tune[i],next.tune[i])
 }
 for(const [id,time] of local.times.entries()){
  if(time&&(!next.times[id]||time<next.times[id]))next.times[id]=time
 }
 for(const [i,level] of local.pro.entries()){
  for(let n=base.pro[i];n<level;n++)delta+=costs[n]
  next.pro[i]=Math.max(base.pro[i],next.pro[i])
 }
 for(const {key,cost} of skills)if(local.kits[key]&&!base.kits[key])delta+=cost
 for(let i=1;i<chips.length;i++)if(owned(local,i)&&!owned(base,i))delta+=chips[i].cost
 next.bank=Math.max(0,next.bank+delta)
 for(const [i,level] of local.tune.entries()){
  for(let n=next.tune[i];n<level;n++)if(!buy(next,i))break
 }
 for(const [i,level] of local.pro.entries()){
  for(let n=next.pro[i];n<level;n++)if(!fit(next,i))break
 }
 for(let i=0;i<7;i++)if(hasPass(local,i))register(next,i)
 next.crowns|=local.crowns&next.entries
 for(let i=0;i<7;i++){
  const t=local.cupTimes[i]
  if(t&&(next.crowns&(1<<i)))next.cupTimes[i]=Math.min(t,next.cupTimes[i]||Infinity)
 }
 if(next.crowns===127&&(local.livery!==base.livery||base.crowns!==127&&local.crowns!==base.crowns))next.livery=true
 if(base.livery&&!local.livery)next.livery=false
 Object.assign(next.kits,base.kits)
 for(const {key,cost} of skills){
  if(local.kits[key]&&!next.kits[key]&&next.bank>=cost){next.bank-=cost;next.kits[key]=true}
 }
 reconcileChips(base,local,next)
}

export function profile(storage){
 const store=()=>storage??globalThis.localStorage
 function read(){try{return store().getItem(saveKey)}catch{}}
 let snapshot=read()
 const config=restore(snapshot)
 function reconcile(raw){
  if(raw==null||raw===snapshot)return false
  // Never replace a live wallet with defaults after a damaged write.
  try{
   const bank=JSON.parse(raw)?.bank
   if(!Number.isSafeInteger(bank)||bank<0)return false
  }catch{return false}
  const next=restore(raw)
  merge(restore(snapshot),config,next)
  const {tune,found,pro}=config
  Object.assign(pro,next.pro)
  Object.assign(tune,next.tune);Object.assign(found,next.found)
  Object.assign(config,next,{tune,found,pro})
  snapshot=raw
  return true
 }
 function save(){
  const raw=read()
  if(raw===undefined)return false
  reconcile(raw)
  try{
   const value=JSON.stringify(config)
   if(value!==raw)store().setItem(saveKey,value)
   snapshot=value
   return true
  }catch{return false}
 }
 return {config,save,sync:()=>reconcile(read())}
}
