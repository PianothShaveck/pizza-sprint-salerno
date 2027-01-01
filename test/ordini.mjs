import assert from 'node:assert/strict'
import {Ride,streets,field,rng,zones,wrap,clamp,HANDOFF,STOP_RADIUS} from '../dist/corsa.js'
import {newOrder,objective,parking,receipt,paidNow,HOT_QUALITY,HOT_BONUS} from '../dist/ordini.js'
import {Driver,drive,load} from './driver.mjs'
import {itinerary} from '../dist/itinerari.js'

// Isolate each request from traffic randomness. Reusing the same paid
// pass or dodge from a previous customer must never satisfy a new job.
const e={w:7,l:300,dir:0}
const sample={intro:false,done:0,assigned:[],s:0,e,route:[e],initial:300,turns:1,
 range:5,time:60,limit:60,damage:0,bag:35,passes:3,dodges:2,curves:1,charge:1,odometer:0,takenCorners:new Set,
 cars:[{e,s:55,v:6}],events:[{e,s:80,kind:'buca'}],goal:{parking:64}}
const bend={...sample,job:{kind:'curve',start:1,target:1,label:'Una piega'}}
assert.equal(objective(bend).text,'Piega ≥18 km/h')
assert.deepEqual(objective({...bend,curves:2}),{state:'won',text:'Una piega'})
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
assert.notEqual(order(2,{cars:[{e,s:190,v:6}]}).job.kind,'pass') // too far at 14 m/s
const junction={...e,l:60,b:{out:[{dir:0,b:{}}]}}
assert.notEqual(order(2,{e:junction,route:[junction,{...e,dir:.3}],cars:[{e:junction,s:50,v:6}]}).job.kind,'pass')
assert.notEqual(order(0,{roundIndex:1,charge:.5}).job.kind,'turbo')
assert.notEqual(order(0,{roundIndex:1,done:1}).job.kind,'curve')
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
assert.equal(objective(exact).text,'Stop qui!')
exact.range+=.01
assert.equal(receipt(exact).extra,0)
assert.equal(objective(exact).text,'Ancora 1 m')
assert(exact.range<STOP_RADIUS)

const warm=receipt(order(1,{damage:100-HOT_QUALITY}))
const cold=receipt(order(1,{damage:101-HOT_QUALITY}))
assert.equal(warm.hot,HOT_BONUS)
assert.equal(cold.hot,0)
assert(warm.tip-cold.tip>=HOT_BONUS)

// Vary the actual arrival time by single seconds. Include both sides
// of the hot threshold, the higher parking tariff and a missed sprint.
let walks=0,late=0,lostBoth=0,paidWins=0,heatWins=0,walkWins=0,minimum=Infinity,maximum=0
for(const zone of [1,4,5])for(const limit of [45,60,90,120])
for(const damage of [0,5,14,15,16,30,50,75,100])
for(const metres of [0,4,25,64,200,250,251,360,950]){
 const r=order(zone,{limit,damage,meet:0,goal:{parking:metres}})
 let previous=Infinity,previousWalk=Infinity
 for(r.time=limit;r.time>0;r.time--){
  const {pay,walk,fee,wait}=parking(r),bay=receipt(r)
  assert(pay.tip<=previous)
  previous=pay.tip
  assert.equal(pay.fee,fee)
  assert(pay.net>=0&&pay.cash>=0&&pay.cash<=pay.net)
  assert.equal(pay.net+fee,bay.net)
  assert.equal(!!walk,r.time>wait)
  if(!walk){late++;continue}
  walks++
  assert(walk.quality<=pay.quality&&walk.tip<=pay.tip)
  assert(walk.tip<=previousWalk)
  previousWalk=walk.tip
  // Heat lost on foot must not count as an impact on a clean order.
  const withoutService=receipt({...r,time:r.time-wait,damage:r.damage+wait*.35,
   job:r.job.kind==='clean'?{...r.job,startDamage:wait*.35}:r.job})
  assert.equal(walk.quality,withoutService.quality)
  assert.equal(walk.extra,withoutService.extra)
  assert.equal(walk.hot,withoutService.hot)
  assert.equal(walk.tip,withoutService.tip)
  assert.equal(walk.fare,withoutService.fare)
  assert.equal(walk.cash,walk.fare+walk.tip)
  assert.equal(pay.cash,Math.max(0,pay.fare+pay.tip-pay.fee))
  if(walk.quality<50)assert.equal(walk.extra,0)
  if(walk.quality<=20)assert.equal(walk.fare,0)
  assert.equal(walk.net,walk.fare+walk.tip+walk.bonus)
  const missed=pay.extra-walk.extra
  assert.equal(walk.net-pay.net,fee-(pay.fare-walk.fare)-(pay.tip-walk.tip))
  assert(walk.net<=bay.net)
  if(missed){
   assert(r.job.kind==='time'||walk.quality<50)
   assert.equal(missed,r.job.prize)
   if(pay.net>walk.net)paidWins++
   if(pay.hot&&!walk.hot)lostBoth++
   continue
  }
  if(pay.hot&&!walk.hot){
   assert(pay.net>walk.net)
   heatWins++
  }else{
   if(walk.net>=pay.net)walkWins++
   else paidWins++
  }
  minimum=Math.min(minimum,walk.net-pay.net)
  maximum=Math.max(maximum,walk.net-pay.net)
 }
}
assert(lostBoth>0&&paidWins>0&&heatWins>0&&walkWins>0)
assert(paidWins+heatWins>walks*.2&&walkWins>walks*.2)
console.log(walks+' scelte a piedi ('+minimum+'–'+maximum+' cent senza scadenze perse), '+late+' fuori tempo, '+lostBoth+' perdono caldo e Sprint, '+(paidWins+heatWins)+' più convenienti pagando, '+walkWins+' salendo')

// The real first route, with actual brake and gas inputs. Test the
// late-arrival branch by waiting at departure once the clock starts.
const net=streets(load('salerno')),ground=field(load('relief')),events=[]
const r=new Ride(net,ground,k=>events.push(k))
for(const [pay,wait] of [[true,0],[false,0],[true,36]]){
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

// Hold about 14 m/s in Torrione. Change lane when the leading car is
// close enough.
Math.random=rng(839)
r.reset(2)
assert.equal(r.job.kind,'pass')
const car=r.cars.find(c=>r.route.includes(c.e))
for(let f=0;f<60*20&&!r.passes;f++){
 const e=r.e,lane=(r.z-e.a.z)*e.dx-(r.x-e.a.x)*e.dz
 const front=(car.x-r.x)*e.dx+(car.z-r.z)*e.dz
 const target=front<21?-Math.sign(car.lane)*1.4:e.lane
 const steer=clamp(.19*(target-lane)-1.9*wrap(r.heading-e.dir),-1,1)
 r.step(1/60,{gas:r.v<13.9,steer})
 assert(r.v<14.05)
}
assert.equal(r.objective.state,'won')

// A replay on the Lungomare asks for a full-speed boost then a bend.
// Starting the boost from rest cannot cover 45 m. The second run takes a
// rolling start and carries enough speed into the turn on the next leg.
r.roundIndex=1
Math.random=rng(828)
r.reset(0)
assert.equal(r.job.kind,'turbo')
assert(r.turbo())
for(let i=0;i<130;i++)r.step(1/60,{gas:true})
assert.equal(r.objective.state,'active')
assert.equal(r.job.progress,0)
Math.random=rng(828)
r.reset(0)
const rider=new Driver()
for(let i=0;i<60*160&&r.done<2&&!r.finished;i++){
 if(r.encounter)r.resolveParking(true)
 if(!r.hold&&r.goal!==rider.goal){
  rider.start(r)
  if(r.job.kind==='curve')for(const q of rider.turns)q.speed=Math.max(q.speed,6.8)
 }
 const input=rider.input(r)
 if(r.job.kind==='turbo'&&r.objective.state==='active'&&r.v>14)r.turbo()
 if(r.boost)input.brake=false
 r.step(1/60,input)
}
assert.deepEqual(r.assigned,['turbo','curve'])
assert.equal(r.jobsWon,2)

// The even replay at Fratte has two usable bends. Take the real route
// with an ordinary scooter, then exclude already paid corners.
r.roundIndex=2
r.random=rng(827)
r.reset(5,false,null,itinerary(net,5,2))
assert.equal(r.job.kind,'curve')
const used=new Set(r.route.map(e=>e.a))
assert.notEqual(newOrder({...r,assigned:[],takenCorners:used}).job.kind,'curve')
const bends=new Driver()
bends.start(r)
for(const q of bends.turns)q.speed=Math.max(q.speed,6.8)
for(let i=0;i<30*90&&!r.done&&!r.finished;i++){
 if(r.encounter)r.resolveParking(true)
 r.step(1/30,bends.input(r))
}
assert.equal(r.done,1)
assert.equal(r.bill.extra,r.job.prize)
r.reset(0,true)
assert.equal(r.customer,null)
assert.equal(r.objective,null)
assert.equal(r.jobsWon,0)
assert(!r.deliver())
console.log('7 obiettivi, 7 quartieri, mance, anteprime parcheggio, arrivo tardivo e rivincita OK')

// A 50 cent driving bonus and 25 cents held from the previous stop.
// The amount on the parking button becomes the immediately credited sum.
for(const [boxes,done,now] of [[1,1,440],[1,2,515],[2,1,515]]){
 const bill={cash:440,net:490,boxes}
 const r={done,pending:25}
 assert.equal(paidNow(r,bill),now)
 assert.equal(r.pending+bill.net-now,now===440?75:0)
}

// Retry the same district, then switch to an adjacent one. Browsing a
// quote doesn't count as having met its customer.
{
 const seen=[]
 const ride=new Ride(net,ground)
 ride.intro=false
 for(let i=0;i<24;i++){
  const zone=i<4?0:i%zones.length
  ride.roundIndex=i<4?0:Math.floor(i/zones.length)
  ride.reset(zone)
  const name=ride.customer.name
  assert(!seen.slice(-8).includes(name))
  assert.equal(ride.recentCustomers.length,Math.min(i,8))
  assert.equal(newOrder(ride).customer.name,name)
  assert(ride.deliver())
  seen.push(name)
 }
 assert(new Set(seen).size>=12)
}
