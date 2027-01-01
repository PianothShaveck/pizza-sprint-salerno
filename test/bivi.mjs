import assert from 'node:assert/strict'
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {collectSideOrder,offerAhead} from '../dist/bivi.js'
import {receipt} from '../dist/ordini.js'
import {itinerary} from '../dist/itinerari.js'
import {load,Driver} from './driver.mjs'

const net=streets(load('salerno')),ground=field(load('relief'))
function pastena(opts={}){
 const r=new Ride(net,ground)
 Object.assign(r,{intro:false,roundIndex:0,random:rng(827)},opts)
 r.reset(3,false,null,itinerary(net,3,0))
 return r
}
// Same streets, same traffic. Choose with steering only. Never assign
// a waypoint or change the ticket, GPS plan, deadline or stop.
for(const take of [false,true]){
 const r=pastena(),driver=new Driver(),goal=r.goal,limit=r.limit
 const {fork,edges,mark,price,extra,label}=r.sideOrder
 const a=r.route.findIndex(e=>e.b===fork)
 const b=r.route.findIndex(e=>e.b===edges.at(-1).b)
 assert(a>=0&&b>a)
 assert(extra>0&&extra<=106)
 assert(!r.route.includes(mark.e))
 const path=[...r.route.slice(0,a+1),...edges,...r.route.slice(b+1)]
 for(let i=1;i<path.length;i++)assert.equal(path[i-1].b.i,path[i].a.i)
 if(take)driver.start(r,path)
 let alerts=0,collected=0
 r.emit=(event,data)=>{
  if(event==='collect'&&data.kind==='extra'){
   assert.equal(label,data.label)
   assert.equal(price,data.amount)
   assert.equal(r.charge,1)
   assert.equal(receipt(r).bonus,r.bag+price)
   collected++
  }
 }
 for(let i=0;i<60*90&&!r.done&&!r.finished;i++){
  if(offerAhead(r)?.startsWith('Extra'))alerts++
  if(r.encounter)r.resolveParking(true)
  else r.step(1/60,driver.input(r))
 }
 assert(alerts>10)
 assert.equal(r.goal.i,goal.i)
 assert.equal(limit,r.limit)
 assert.equal(r.waypoint,null)
 assert.equal(r.done,1)
 assert.equal(collected,+take)
 assert.equal(mark.hit,take)
 assert.equal(r.bill.bonus,r.bag+(take?price:0))
 assert.equal(offerAhead(r),null)
 for(let i=0;i<80;i++)r.step(1/60,{})
 assert.equal(r.sideOrder,null)
}
const r=pastena(),p=r.sideOrder.mark
Object.assign(r,{x:p.x,z:p.z})
collectSideOrder(r)
assert.equal(p.hit,false,'No pickup on another road at the same coordinates')
Object.assign(r,{e:p.e,wrong:true})
collectSideOrder(r)
assert.equal(p.hit,false)
r.reset(0,true)
assert.equal(r.sideOrder,null)
for(const mode of ['cup','daily','intro','stock','night'])assert.equal(pastena({[mode]:true}).sideOrder,null)
console.log('Pastena, due itinerari per lo stesso cliente, extra e rientro OK')


// A hillside pickup needs a deliberate slowdown, with no route edits.
// Check an actual approach at different rates and an ignored one.
for(const hz of [30,60,90])for(const slow of [true,false]){
 const r=new Ride(net,ground)
 Object.assign(r,{intro:false,roundIndex:0,random:rng(827)})
 r.reset(6,false,null,itinerary(net,6,0,true))
 const p=r.sideOrder.mark,pilot=new Driver(17.5)
 assert.equal(r.sideOrder.slow,25)
 let marks=0,prompt=0,conflict=0
 r.emit=(event,data)=>{if(event==='collect'&&data.kind==='extra')marks++}
 for(let i=0;i<60*hz&&!r.done;i++){
  if(r.encounter){r.resolveParking(true);break}
  const cmd=pilot.input(r)
  if(offerAhead(r)){
   prompt++
   if(r.ambulanza?.phase==='arrivo')conflict++
  }
  if(slow&&!p.hit&&Math.hypot(r.x-p.x,r.z-p.z)<10+Math.max(0,(r.v*r.v-35)/(2*r.brakes))){
   cmd.brake=r.v>6.25;cmd.gas=r.v<5.7
  }
  r.step(1/hz,cmd)
 }
 assert(prompt>hz)
 assert.equal(conflict,0)
 assert.equal(marks,+slow,hz+' Hz')
 assert.equal(r.bill.bonus,r.bag+(slow?200:0))
 assert(r.done)
}
console.log('Ritiro a Casa Manzo a 30, 60 e 90 Hz, senza sovrapposizioni con la sirena')
