// Run with node tools/soste.mjs. Compare both receipts at the same stop.
// Isolate the walk vs. parking decision. No patrols or carried punctures.
// Money is in cents. The workshop cost is the expected cost of choosing
// a paid repair if the tyre is damaged, not a second parking fee.
import assert from 'node:assert/strict'
import {Ride,rng,field,streets,zones} from '../dist/corsa.js'
import {load,Driver} from '../test/driver.mjs'
import {roadField} from '../dist/pendenza.js'
import {itinerary} from '../dist/itinerari.js'
import {SERVICE_COST} from '../dist/carriera.js'

const net=streets(load('salerno')),ground=roadField(field(load('relief')),net)
function approach(zone,index,level){
 const seed=4172+zone+index*39
 Math.random=rng(seed)
 const r=new Ride(net,ground),driver=new Driver()
 r.intro=false
 r.roundIndex=index
 r.streetSeed=seed
 r.random=rng(seed)
 r.tune=Array(4).fill(level)
 r.reset(zone,false,null,itinerary(net,zone,index,true))
 for(let i=0;i<18000&&!r.finished;i++){
  if(r.encounter){
   const {pay,walk,risk,wait}=r.encounter
   assert.equal(!!walk,r.time>wait)
   const repair=SERVICE_COST*risk/100
   return {zone,index,seed,stop:r.done,remaining:+r.time.toFixed(2),wait,risk,
    pay:pay.net,walk:walk?.net??null,delta:walk?walk.net-repair-pay.net:null}
  }
  if(r.done>r.meet){
   assert(r.bill.freeParking)
   return {zone,index,seed,bay:true}
  }
  const w=r.road?.warning
  const stop=w?.conflict&&w.m<3+r.v*.17+r.v**2/(2*r.brakes)
  const input=driver.input(r)
  r.step(1/30,stop?{brake:true}:input)
 }
 throw Error('Sosta non raggiunta '+zone+' #'+index)
}
const runs=[]
for(const level of [0,3]){
 const rows=[]
 for(let index=0;index<12;index++)for(let z=0;z<zones.length;z++)rows.push(approach(z,index,level))
 const count=f=>rows.filter(f).length
 const totals={
  bay:count(r=>r.bay),forced:count(r=>r.delta===null),
  pay:count(r=>r.delta<0),walk:count(r=>r.delta>0),tie:count(r=>r.delta===0)
 }
 assert.equal(Object.values(totals).reduce((a,b)=>a+b),rows.length)
 runs.push({level,totals,rows})
}
console.log(JSON.stringify(runs,null,1))
