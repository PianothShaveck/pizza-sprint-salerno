import assert from 'node:assert/strict'
import {streets,field,Ride,zones,rng} from '../dist/corsa.js'
import {itinerary} from '../dist/itinerari.js'
import {bonusTime} from '../dist/doppia.js'
import {Driver,load} from './driver.mjs'
const net=streets(load('salerno')),Y=field(load('relief'))
let routes=0,swaps=0,paid=0
for(let zone=0;zone<zones.length;zone++)for(const alternate of [false,true]){
 const order=itinerary(net,zone,1),original=order.map(p=>p.i)
 const bills=[]
 const r=new Ride(net,Y,(kind,b)=>{if(kind==='drop')bills.push(b)})
 const driver=new Driver()
 r.intro=false;r.random=rng(731+zone);r.roundIndex=1;r.offerDouble=true
 r.reset(zone,false,null,order)
 let seen=false
 for(let i=0;i<60*360&&!r.finished;i++){
  if(r.encounter)r.resolveParking(true)
  if(!seen&&r.duo?.alt&&!r.hold){
   seen=true;routes++
   const {goal,bay,time,limit,initial,seconds,money,damage,customer}=r
   assert.equal(r.job.kind,'double')
   const timeLeft=bonusTime(r)
   assert(r.swapDoors())
   assert.equal(r.goal.i,original[3])
   assert.equal(r.route.at(-1).b.i,r.goal.i)
   assert.equal(r.duo.alt.i,goal.i)
   assert.equal(r.customer,customer)
   assert.equal(bonusTime(r),timeLeft)
   assert.equal(bonusTime(r,r.time-10),timeLeft-10)
   assert.deepEqual([r.time,r.limit,r.initial,r.seconds,r.money,r.damage],[time,limit,initial,seconds,money,damage])
   if(!alternate){
    assert(r.swapDoors());assert.equal(r.bay,bay);assert.equal(r.goal.i,goal.i)
   }else swaps++
  }
  r.step(1/60,driver.input(r))
 }
 assert.equal(r.done,3,zones[zone][0]+' '+alternate)
 assert(!r.swapDoors())
 assert.deepEqual(order.map(p=>p.i),original)
 if(seen){
  assert.equal(bills[1].extra,0)
  assert.equal(bills[2].extra,bonusTime(r)>=0?250:0)
  if(bills[2].extra)paid++
 }
}
assert(swaps>=2&&paid>0)
console.log('Doppie',routes,'ordini invertiti',swaps,'bonus pagati',paid)
