import assert from 'node:assert/strict'
import {streets,field,Ride,zones,rng,dist,STOP_RADIUS} from '../dist/corsa.js'
import {itinerary} from '../dist/itinerari.js'
import {bonusTime,twoDoors} from '../dist/doppia.js'
import {parking,receipt,objective} from '../dist/ordini.js'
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
   const timeLeft=bonusTime(r),{current,other}=r.duo
   assert.equal(r.job.prize,current.prize)
   assert(r.swapDoors())
   assert.equal(r.job.prize,other.prize)
   assert.equal(r.duo.other,current)
   assert.equal(r.goal.i,original[3])
   assert.equal(r.route.at(-1).b.i,r.goal.i)
   assert.equal(r.duo.alt.i,goal.i)
   assert.equal(r.customer,customer)
   assert.equal(bonusTime(r),timeLeft)
   assert.equal(bonusTime(r,r.time-10),timeLeft-10)
   assert.deepEqual([r.time,r.limit,r.initial,r.seconds,r.money,r.damage],[time,limit,initial,seconds,money,damage])
   if(!alternate){
    assert(r.swapDoors());assert.equal(r.bay,bay);assert.equal(r.goal.i,goal.i)
    assert.equal(r.job.prize,current.prize)
   }else swaps++
  }
  r.step(1/60,driver.input(r))
 }
 assert.equal(r.done,3,zones[zone][0]+' '+alternate)
 assert(!r.swapDoors())
 assert.deepEqual(order.map(p=>p.i),original)
 if(seen){
  assert.equal(bills[1].extra,0)
  assert.equal(bills[2].extra,bills[2].quality>=50&&bonusTime(r)>=0?r.duo.current.prize:0)
  if(bills[2].extra)paid++
 }
}
assert(swaps>=2&&paid>0)
console.log('Doppie',routes,'ordini invertiti',swaps,'bonus pagati',paid)

// Independently trace both quotes over legal links, even when one trip
// has to loop around a one-way street. A near tie pays the same both ways.
function metres(start,goal){
 net.plan(goal)
 let length=0
 for(let p=start;p!==goal;p=p.to.b){
  assert(p.to&&p.out.includes(p.to)&&p.to.b.inc.includes(p.to))
  length+=p.to.l
  assert(length<=960)
 }
 return length
}
let longer=0,shorter=0,equal=0
for(let index=0;index<=4;index++)for(let zone=0;zone<zones.length;zone++){
 const stops=itinerary(net,zone,index),duo=twoDoors(net,stops)
 if(!duo)continue
 const [,start,a,b]=stops
 const first=Math.round(metres(start,a)+metres(a,b)),second=Math.round(metres(start,b)+metres(b,a))
 assert.equal(duo.current.metres,first)
 assert.equal(duo.other.metres,second)
 assert.equal(duo.premium,Math.abs(duo.current.prize-duo.other.prize))
 if(Math.abs(first-second)<100){
  assert.equal(duo.current.prize,duo.other.prize)
  equal++
 }else{
  assert.deepEqual([duo.current.prize,duo.other.prize],first>second?[400,250]:[250,400])
  if(first>second)longer++
  else shorter++
 }
}
assert(longer&&shorter&&equal)
console.log('Doppie su 35 itinerari, primo percorso più lungo',longer,'più breve',shorter,'premi uguali',equal)

// At Casa Manzo both approaches share a corner beside the first door.
// Replay with the same scooter. Brake for the corner, creep past with
// short releases of the gas, then stop long enough to make a delivery.
const bills=[],delays=[],r=new Ride(net,Y,(kind,b)=>{
 if(kind==='drop')bills.push(b)
 if(r.duo&&['bump','lavori','incidente','buca','portiera','curb'].includes(kind)&&b.delay)delays.push(b.delay)
})
for(const mode of ['brake','slow','stop']){
 const stop=mode==='stop',slow=mode==='slow'
 const order=itinerary(net,6,2),driver=new Driver()
 bills.length=delays.length=0
 r.intro=false;r.random=rng(737);r.roundIndex=2;r.offerDouble=true
 r.reset(6,false,null,order)
 let swapped=false,braked=false,stopping=false,brief=false
 for(let i=0;i<30*300&&!r.finished;i++){
  if(r.encounter)assert(r.resolveParking(true))
  if(!swapped&&r.duo?.alt&&!r.hold){
   assert.equal(r.job.prize,250)
   const before=bonusTime(r)
   for(const amount of [400,250,400]){
    assert(r.swapDoors())
    assert.equal(r.job.prize,amount)
    assert.equal(bonusTime(r),before)
   }
   swapped=true
  }
  const input=driver.input(r)
  if(swapped&&r.done===1){
   const distance=dist(r,order[2])
   if(input.brake&&distance<STOP_RADIUS+4&&r.v>5)braked=true
   if(slow&&distance<18){
    input.brake=r.v>2.2;input.gas=r.v<1.7
    if(r.park>0&&r.park<.27)brief=true
   }
   if(stop&&(distance<9||stopping)){
    input.brake=true;input.gas=false;stopping=true
   }
   if(!stopping)assert.equal(r.goal.i,order[3].i)
  }
  r.step(1/30,input)
  if(r.done===2&&r.hold){
   assert.equal(r.goal.i,order[stop?2:3].i)
   assert.equal(r.job.prize,stop?250:400)
   assert.equal(r.objective.state,'active')
   assert(!r.canSwap())
  }
 }
 assert.equal(r.done,3)
 assert(slow?brief:braked)
 assert.equal(bills[1].extra,0)
 // A collision during the shared order costs the same seconds as a
 // single timed request. The race clock itself keeps physical time.
 const raw=r.duo.deadline-(r.seconds-r.duo.start)
 // Moving hazards out of the junction changed the sequence on Viale
 // dei Pioppi. Count each billed impact exactly once across both legs.
 assert.deepEqual(delays,mode==='brake'?[3,3,2]:[3])
 const cost=delays.reduce((sum,n)=>sum+n,0)
 assert.equal(r.duo.penalty,cost)
 assert(Math.abs(bonusTime(r)-(raw-cost))<1e-8)
 assert.equal(bills[2].extra,stop?250:0)
 assert.equal(bonusTime(r)<0,!stop)
 if(mode==='brake')assert(raw>0&&raw<3)
 const exact={...r,done:2,bill:null,limit:60,time:40,seconds:r.duo.start+r.duo.deadline-r.duo.penalty}
 assert.equal(receipt(exact).extra,r.job.prize)
 assert.equal(objective(exact).state,'active')
 const {walk,pay}=parking(exact)
 assert.equal(walk.extra,0)
 assert(walk.tip<=pay.tip-r.job.prize)
 assert(walk.net<pay.net)
 exact.seconds+=.01
 assert.equal(objective(exact).state,'lost')
 assert.equal(receipt(exact).extra,0)
}
