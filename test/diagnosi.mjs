// Independent routed runs for repeatable comparisons. A: centreline,
// B: evade hazards, C: B with a full box, D: B with all upgrades,
// E: centreline, slow only for potholes.
// Does not attempt to model people. It never writes to the user profile.
import {roadField} from '../dist/pendenza.js'
import {load,Driver} from './driver.mjs'
import {preventivo} from './pilota.mjs'
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {itinerary} from '../dist/itinerari.js'
const net=streets(load('salerno')),ground=roadField(field(load('relief')),net)
const styles={A:[0,0,0,0],B:[0,0,0,0],C:[0,0,0,3],D:[3,3,3,3],E:[0,0,0,0]}
const runs=[]
// Keep the original 245 dry runs. A separate set exercises later routes
// at 30 Hz, alternating rain and dry asphalt with independent traffic.
const mixed=process.argv.includes('--misto'),hz=mixed?30:60
const measure=process.argv.includes('--misure'),cues=[]
const seeds=(zone,n)=>mixed?[9901+13*n+zone*17]:n?[827+n]:[827,1132,1960]
for(let zone=0;zone<7;zone++)for(let n=mixed?5:0;n<(mixed?12:5);n++)for(const seed of seeds(zone,n)){
 for(const [style,tune] of Object.entries(styles)){
  const hits=[],bills=[],warnings=new Map(),d=new Driver()
  const displays=new Map()
  let choice=null,slowUntil=0
  Math.random=rng(seed)
  const r=new Ride(net,ground,(key,q)=>{
   if(key==='parking')choice={step:r.done,job:r.job?.kind,patrol:q.report,wait:q.wait,pay:q.pay,walk:q.walk}
   if(key==='drop')bills.push([q.quality,q.extra,q.freeParking||false])
   if(!['bump','incidente','curb','lavori','buca','portiera'].includes(key))return
   const warned=warnings.get(r.events.find(o=>o.kind===key&&o.contact)?.id)
   hits.push({key,metres:Math.round(r.odometer),road:r.e.r[0],step:r.done,
    lead:key==='bump'||key==='curb'?null:warned&&r.seconds-warned.last<.25?+(r.seconds-warned.start).toFixed(2):0})
  })
  Object.assign(r,{intro:false,roundIndex:n,random:rng(seed),tune})
  if(mixed)r.wet=(n+zone)%2===0
  r.reset(zone,false,null,itinerary(net,zone,n,true))
  for(let j=0;j<600*hz&&!r.finished;j++){
   if(r.encounter)r.resolveParking(true)
   const q=r.hint
   // The next hole may arrive while the previous one's notice is up.
   // Never count that first hole's warning towards the second one.
   const cue=r.hazardHint(true)
   if(cue&&!r.road?.chase&&!(r.road?.warning?.conflict&&r.v>1.8)){
    const prev=warnings.get(cue.id)
    warnings.set(cue.id,{start:prev&&r.seconds-prev.last<.25?prev.start:r.seconds,last:r.seconds})
    if(measure&&(cue.kind==='buca'||cue.kind==='lavori')){
     const key=r.done+'/'+cue.id
     if(!displays.has(key))displays.set(key,{frames:0,episodes:0,last:-Infinity})
     const item=displays.get(key)
     if(r.seconds-item.last>=.25)item.episodes++
     item.frames++
     item.last=r.seconds
    }
   }
   const input=d.input(r)
   if(style==='E'){
    if(q?.kind==='buca'&&q.m<r.brakingDistance+r.v*.38+4)
     slowUntil=Math.max(slowUntil,r.odometer+q.m+2)
    if(r.odometer<slowUntil&&r.v>7.7){input.brake=true;input.gas=false}
   }
   r.step(1/hz,style==='A'||style==='E'?input:preventivo(r,input))
  }
  if(measure)cues.push(...displays.values())
  runs.push({zone,n,seed,style,stars:r.stars,done:r.done,sec:Math.round(r.seconds),
   money:r.money-r.pending,quality:r.pts,crashes:r.crashes,minor:r.minorHits,hits,choice,bills})
 }
}
if(measure){
 const contacts=runs.flatMap(r=>r.hits.filter(q=>q.key==='buca'||q.key==='lavori'))
 console.log(JSON.stringify({hz,runs:runs.length,completed:runs.filter(r=>r.done===3).length,
  contacts:contacts.length,under1s:contacts.filter(q=>q.lead<1).length,
  under1_5s:contacts.filter(q=>q.lead<1.5).length,minLead:Math.min(...contacts.map(q=>q.lead)),
  cues:cues.length,interrupted:cues.filter(a=>a.episodes>1).length,under250ms:cues.filter(a=>a.frames/hz<.25).length}))
}else console.log(JSON.stringify(runs))
