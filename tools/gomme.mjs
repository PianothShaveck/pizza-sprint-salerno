// First stop, equal departure and seed. 0 rides on with a flat, 1 holds the
// brake before departure, 2 has already paid for a repair in the workshop.
// Net includes manoeuvres and pending bonuses, not just cash in the wallet.
import {Ride,rng,field,streets,zones} from '../dist/corsa.js'
import {load,Driver} from '../test/driver.mjs'
import {roadField} from '../dist/pendenza.js'
import {itinerary} from '../dist/itinerari.js'
import assert from 'node:assert/strict'
import {HOT_QUALITY} from '../dist/ordini.js'
import {SERVICE_COST} from '../dist/carriera.js'
import {preventivo} from '../test/pilota.mjs'

const net=streets(load('salerno')),ground=roadField(field(load('relief')),net)
function approach(zone,index,mode){
 const seed=827+zone+index*39
 Math.random=rng(seed)
 const r=new Ride(net,ground),driver=new Driver()
 driver.autoRepair=mode!==0
 r.intro=false;r.roundIndex=index;r.streetSeed=seed;r.random=rng(seed)
 r.hasFlat=()=>mode!==2
 r.reset(zone,false,null,itinerary(net,zone,index,true))
 const meters=r.range,time=r.time

 for(let i=0;i<18000&&!r.finished&&!r.done;i++){
  if(r.encounter)r.resolveParking(true)
  if(r.done)break
  let input=driver.input(r)
  if(!r.road.flat||mode===0)input=preventivo(r,input)
  if(r.road.flat&&mode===1)input={brake:true}
  const w=r.road?.warning
  if(w?.conflict&&w.m<3+r.v*.17+r.v**2/(2*r.brakes))input={brake:true}
  r.step(1/30,input)
 }
 assert(r.finished||r.done,'Turno bloccato '+[zone,index,mode])
 return {zone,index,mode,m:Math.round(meters),time,done:r.done,
  remaining:Math.round(r.range),s:+r.seconds.toFixed(2),
  repairs:r.road.repairPenalty>0,impact:r.impactSeconds,
  net:r.money-(mode===2?SERVICE_COST:0),crashes:r.crashes,grade:r.bill?.quality,
  arrest:r.road?.chase?.phase
 }
}
const rows=[]
for(let n=0;n<6;n++)for(let z=0;z<zones.length;z++)for(const mode of [0,1,2])rows.push(approach(z,n,mode))
const totals=[]
for(const mode of [0,1,2]){
 const all=rows.filter(r=>r.mode===mode),ok=all.filter(r=>r.done)
 totals.push({mode,ok:ok.length,n:all.length,hot:ok.filter(r=>r.grade>=HOT_QUALITY).length,
  repaired:all.filter(r=>r.repairs).length,subtotal:all.reduce((a,r)=>a+r.net,0)})
}
console.log(JSON.stringify({totals,rows},null,1))
