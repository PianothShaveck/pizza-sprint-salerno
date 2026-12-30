import assert from 'node:assert/strict'
import {Ride,streets,field,rng,zones,HANDOFF,STOP_RADIUS} from '../dist/corsa.js'
import {newOrder,objective,parking,receipt} from '../dist/ordini.js'
import {Driver,drive,load} from './driver.mjs'

// Isolate each request from traffic randomness. Reusing the same paid
// pass or dodge from a previous customer must never satisfy a new job.
const e={w:7,l:300}
const sample={intro:false,done:0,assigned:[],s:0,e,route:[e],initial:300,turns:1,
 range:5,time:60,limit:60,damage:0,bag:35,passes:3,dodges:2,
 cars:[{e,s:55,v:6}],events:[{e,s:80,kind:'buca'}],goal:{parking:64}}
function order(zone,options={}){
 const ride={...sample,zone,...options}
 return Object.assign(ride,newOrder(ride))
}
for(const [zone,key,kind] of [[2,'passes','pass'],[3,'dodges','dodge']]){
 const r=order(zone)
 assert.equal(r.job.kind,kind)
 assert.equal(objective(r).state,'active')
 assert.equal(receipt(r).extra,0)
 r[key]++
 assert.equal(objective(r).state,'won')
 assert.equal(receipt(r).extra,r.job.prize)
 assert.notEqual(order(zone,{cars:[],events:[]}).job.kind,kind)
 assert.notEqual(order(zone,{cars:[{e,s:55,v:6,spent:true}],events:[{e,s:80,kind:'buca',spent:true}]}).job.kind,kind)
}
const clean=order(5)
assert.equal(receipt(clean).extra,clean.job.prize)
clean.damage=9
assert.equal(objective(clean).state,'lost')
assert.equal(receipt(clean).extra,0)
const sprint=order(4)
sprint.time=sprint.limit-sprint.job.deadline
assert.equal(receipt(sprint).extra,sprint.job.prize)
assert.equal(parking(sprint).walk.extra,0)
sprint.time-=.01
assert.equal(objective(sprint).state,'lost')
assert.equal(receipt(sprint).extra,0)
const exact=order(1,{range:6})
assert.equal(receipt(exact).extra,exact.job.prize)
exact.range+=.01
assert.equal(receipt(exact).extra,0)
assert(exact.range<STOP_RADIUS)

// Warmth and tip must not improve as time goes by. At the exact boundary
// there is no walking option, and no quote with a zero-second delivery.
let previous=Infinity
for(let time=60;time>0;time--){
 const r={...clean,time}
 const {pay,walk,wait}=parking(r)
 assert(pay.tip<=previous)
 assert.equal(!!walk,time>wait)
 if(walk)assert(walk.quality<=pay.quality&&walk.tip<=pay.tip)
 previous=pay.tip
}

// The real first route, with actual brake and gas inputs. Test the
// late-arrival branch by waiting at departure once the clock starts.
const net=streets(load('salerno')),ground=field(load('relief')),events=[]
const r=new Ride(net,ground,k=>events.push(k))
for(const [pay,wait] of [[true,0],[false,0],[true,32]]){
 Math.random=rng(827)
 r.reset(0)
 events.length=0
 assert.equal(r.job,null)
 assert.equal(r.customer.order,'Margherita')
 const driver=new Driver()
 for(let i=0;i<60*r.limit&&!r.encounter&&!r.finished;i++){
  r.step(1/60,i>0&&i<wait*60?{brake:true}:driver.input(r))
 }
 assert(r.encounter)
 const active=r.encounter,old=r.time
 if(wait){
  assert.equal(active.walk,null)
  assert(!r.resolveParking(false))
  assert.equal(r.encounter,active)
  assert.equal(r.time,old)
  assert.equal(r.money,0)
 }
 const quote=pay?active.pay:active.walk
 r.step(2,{gas:true})
 assert(r.resolveParking(pay))
 assert(!r.resolveParking(pay))
 assert.deepEqual(r.bill,quote)
 assert.equal(r.money,quote.net)
 assert.equal(r.quality,quote.quality)
 assert.equal(r.time,old-quote.delay)
 assert.equal(r.hold,HANDOFF)
 const seconds=r.seconds,first=r.customer.name
 assert(r.depart())
 assert(!r.depart())
 assert.equal(events.filter(k=>k==='next').length,1)
 assert.equal(r.seconds,seconds)
 assert.equal(r.hold,0)
 assert.notEqual(r.customer.name,first)
 assert.equal(r.job.kind,'time')
 const {deadline}=r.job
 r.via(net.near(zones[1][2]))
 assert.equal(r.job.deadline,deadline)
}

Math.random=rng(827)
r.intro=false
for(let i=0;i<zones.length;i++){
 r.reset(i)
 assert(drive(r,{buttons:true,pay:true}),zones[i][0])
 assert.equal(new Set(r.assigned).size,3)
 assert.equal(r.money,r.fares+r.tips+r.bonus-r.fees)
 assert(r.jobsWon>=0&&r.jobsWon<=3)
 assert(!r.depart())
}
r.reset(0,true)
assert.equal(r.customer,null)
assert.equal(r.objective,null)
assert.equal(r.jobsWon,0)
assert(!r.deliver())
console.log('5 obiettivi, 7 quartieri, mance, anteprime parcheggio, arrivo tardivo e ripartenza OK')
