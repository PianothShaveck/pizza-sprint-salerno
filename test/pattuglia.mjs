import assert from 'node:assert/strict'
import {Ride,rng,field,streets,zones} from '../dist/corsa.js'
import {load,drive,Driver} from './driver.mjs'
import {itinerary} from '../dist/itinerari.js'
import {parking,receipt,HOT_QUALITY} from '../dist/ordini.js'
import {preventivo} from './pilota.mjs'

const net=streets(load('salerno')),ground=field(load('relief')),r=new Ride(net,ground)
for(const report of [false,true]){
 for(const pay of [false,true]){
  r.intro=false;r.patrolShift=report;r.random=rng(827);r.roundIndex=0;r.reset(0)
  const p=new Driver()
  for(let i=0;i<4500&&!r.encounter;i++)r.step(1/60,p.input(r))
  const q=r.encounter;assert(q&&q.walk);assert.equal(q.report,report)
  const selected=pay?q.pay:q.walk
  if(report&&!pay){
   const t=r.time
   assert.equal(q.wait,3)
   assert(r.callPatrol())
   assert(!r.callPatrol()&&!r.resolveParking(true))
   r.step(.88,{gas:true})
   assert.equal(r.time,t);assert.equal(r.done,0)
   r.step(1.03)
   assert.equal(r.time,t-q.wait);assert(r.bill.reported)
  }else{
   if(!report)assert(!r.callPatrol())
   assert(r.resolveParking(pay))
  }
  assert.equal(r.done,1);assert(!r.resolveParking(pay));assert(!r.callPatrol())
  for(const field of ['net','tip','quality','fee','bonus','delay'])assert.equal(r.bill[field],selected[field])
 }
}
r.patrolShift=false
const counters={total:0,pay:0,walk:0,tie:0,late:0,hot:0,missed:0,bay:0}
const extended=process.argv.includes('--esteso')
for(const style of [false,true])for(const zone of zones.keys())for(let i=0;i<(extended?9:1);i++){
 r.roundIndex=i;r.random=rng(920+zone*78+i);r.reset(zone,false,null,itinerary(net,zone,i))
 const p=new Driver()
 let found=false
 for(let j=0;j<600*30&&!r.finished;j++){
  if(r.encounter){
   found=true
   const {pay,walk}=r.encounter
   counters.total++
   if(!walk)counters.late++
   else{
    assert(walk.quality<=pay.quality)
    if(walk.quality<HOT_QUALITY&&pay.hot)counters.hot++
    if(pay.extra&&!walk.extra)counters.missed++
    counters[walk.net===pay.net?'tie':walk.net>pay.net?'walk':'pay']++
   }
   assert(r.resolveParking(true));break
  }
  const input=p.input(r)
  r.step(1/30,style?preventivo(r,input):input)
  if(r.bill?.freeParking){counters.bay++;found=true;break}
 }
}
assert(counters.pay>0&&counters.walk>0)
console.log('Incontri reali simulati · pagare o salire, esclusa la pattuglia',counters)
