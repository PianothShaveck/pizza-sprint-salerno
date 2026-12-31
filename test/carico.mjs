import assert from 'node:assert/strict'
import {Ride,rng,field,streets,zones} from '../dist/corsa.js'
import {menu,book} from '../dist/carico.js'
import {restore,earnStars,totalStars} from '../dist/carriera.js'
import {receipt,quality,objective} from '../dist/ordini.js'
import {drive,load} from './driver.mjs'

const net=streets(load('salerno')),ground=field(load('relief'))
const cfg=restore(null)
const ride=new Ride(net,ground)
ride.intro=false;ride.offerDouble=true
const stats=[]
for(let i=0;i<zones.length;i++){
 const before=net.nodes.map(p=>p.to)
 const plan=menu(net,i)
 assert.equal(plan,menu(net,i))
 assert.deepEqual(net.nodes.map(p=>p.to),before)
 assert.equal(plan.choices.length,6)
 const [fast]=plan.choices,urgent=plan.choices.find(q=>q.order[0]===plan.urgent)
 assert(fast.seconds<urgent.seconds)
 assert(urgent.seconds<=fast.seconds*1.24)
 assert.equal(book(plan,{}),null)
 for(const q of [fast,urgent]){
  const batch=book(plan,q)
  assert.deepEqual(batch.stops,[plan.stops[0],...q.order.map(n=>plan.stops[n])])
  assert.equal(batch.limit,plan.limit)
  const log=[],rng0=rng(827);ride.random=rng0
  ride.emit=(tag,data)=>{
   if(tag==='drop'){
    assert.equal(data.quality,quality(ride))
    log.push({time:ride.time,damage:ride.damage,hot:!!data.hot})
   }
   if(tag==='next'){
    assert.equal(ride.limit,batch.limit)
    assert.equal(ride.damage,log.at(-1).damage*.5)
    assert.equal(ride.time,log.at(-1).time)
    assert(!ride.duo)
    assert.equal(ride.goal,batch.stops[ride.done+1])
   }
  }
  ride.reset(i,false,null,batch.stops,batch)
  assert.equal(ride.job.kind==='express',q===urgent)
  if(q===urgent){
   assert.equal(receipt(ride).extra,400)
   ride.damage=16;assert(!receipt(ride).extra);ride.damage=0
  }
  assert.equal(ride.limit,plan.limit)
  assert.equal(ride.time,plan.limit)
  assert.equal(ride.damage,0)
  assert.equal(ride.bundle.hot,0)
  const won=drive(ride,{pay:true})
  assert.equal(ride.bundle.hot,log.filter(a=>a.hot).length)
  assert.equal(ride.stars,won?Math.max(1,ride.bundle.hot):0)
  assert(log.every((e,n)=>n===0||e.time<log[n-1].time))
  if(won)earnStars(cfg,'t'+i,ride)
  stats.push([i,q===urgent?'express':'rapido',won,ride.bundle.hot,ride.crashes,ride.money,Math.round(ride.time)])
 }
}
const read=restore(JSON.stringify(cfg))
assert.deepEqual(cfg.stars,read.stars)
assert.deepEqual(cfg.wins,read.wins)
assert.deepEqual(cfg.best,read.best)
assert(totalStars(read)>0)
const plan=menu(net,0),b=book(plan,plan.choices[0])
ride.emit=()=>{}
ride.reset(0,false,null,b.stops,b)
ride.time=0.1;ride.step(.11,{gas:true})
assert(ride.finished);assert.equal(ride.done,0);assert.equal(ride.stars,0)
ride.reset(0,false,null,b.stops,b)
ride.time=ride.limit;ride.damage=14
assert(ride.deliver(100,0));ride.step(2)
assert.equal(ride.damage,7)
assert.equal(ride.time,ride.limit)
ride.job={kind:'clean',startDamage:7,prize:85,label:'Senza urti'}
assert.equal(receipt(ride).extra,85)
ride.impact(6,'curb');assert(!receipt(ride).extra)
ride.job={kind:'time',startTime:ride.limit,deadline:5,prize:85}
assert.equal(objective(ride).text,'Sprint 5 s')
assert.equal(receipt(ride).extra,85)
assert.equal(receipt(ride,0,6).extra,0)
ride.damage=60
assert.equal(receipt(ride).extra,0)
assert.equal(ride.objective.state,'lost')
ride.reset(0,true)
assert(!ride.bundle);assert.equal(ride.time,Infinity)
ride.reset(0)
assert(!ride.bundle);assert.equal(ride.time,ride.limit)
ride.crashes=5;assert.equal(ride.rating(290,true),1)
ride.crashes=3;assert.equal(ride.rating(290,true),1)
ride.crashes=2;assert.equal(ride.rating(290,true),2)
ride.crashes=1;assert.equal(ride.rating(290,true),3)
console.log('Tre al volo · zona, ordine, completato, calde, urti, centesimi, riserva (s)',stats)

// A request only offsets one pothole or kerb. Preserve the raw count for
// other modes, statistics and actual damage, even with three requests.
ride.crashes=3;ride.minorHits=2
assert.equal(ride.rating(290,0),1)
assert.equal(ride.rating(290,3),2)
assert.equal(ride.crashes,3)
ride.crashes=2
assert.equal(ride.rating(290,1),3)
assert.equal(ride.rating(272,1),2)
ride.minorHits=0
assert.equal(ride.rating(290,1),2)
ride.reset(0)
assert.equal(ride.minorHits,0)
