import assert from 'node:assert/strict'
import {Ride,streets,field,rng,dist,softCrossing} from '../dist/corsa.js'
import {load,Driver} from './driver.mjs'
import {roadField} from '../dist/pendenza.js'
import {pinOn} from '../dist/giro.js'
import {parking} from '../dist/ordini.js'
import {Signals,lampStep} from '../dist/incroci.js'
import {Scene,Vector3} from '../dist/three.module.js'
import {trafficSeconds} from '../dist/incroci.js'
import {PUMP_TIME,REPAIR_SECONDS,redLine,riskAtRed,riskAtDoor,streetRules,pedestrianLimit} from '../dist/strada.js'
import {restore} from '../dist/carriera.js'

// Screen coordinates measured above the scooter on Tafuri and Carnale.
// A light down the street or below the HUD remains fully visible.
assert.equal(lampStep(5.2,1.12),0)
assert.equal(lampStep(7.23,.87),0)
assert.equal(lampStep(8,.4),10)
assert.equal(lampStep(30,.99),10)
assert(lampStep(9,.88)>0&&lampStep(9,.88)<10)
for(const [level,speed] of [30,34,38,42].entries()){
 assert(softCrossing((speed+.49)/3.6,level))
 assert(!softCrossing((speed+.51)/3.6,level))
}
const net=streets(load('salerno')),ground=roadField(field(load('relief')),net)
const events=[],r=new Ride(net,ground,(name,value)=>events.push({name,value}))
const count=code=>events.filter(e=>e.name===code).length
const signals=new Signals(new Scene(),ground,net.lights)
let bank=1600,flat=false
r.debit=amount=>{const paid=Math.min(bank,amount);bank-=paid;return paid}
r.hasFlat=()=>flat
r.intro=false
const start=(pin)=>{
 events.length=0
 r.tune=[0,0,0,0];r.random=rng(90);r.patrolShift=false
 r.tourPeople=r.tourTraffic=true;r.reset(0,!!pin,pin)
}
for(const flags of [{exam:{}},{cup:true},{intro:true,zone:0},{daily:true}])assert(!streetRules(flags))
assert(streetRules({intro:true,zone:0,free:true}))

// Actual stop lines, including approaches which span several OSM links.
for(const p of net.lights.points){
 const {e}=p
 start(pinOn(e,e.l-Math.min(10,e.l)))
 r.v=9;r.tourPeople=false;r.seconds=16-p.offset
 for(let i=0;i<60&&r.odometer<16&&r.e===e;i++)r.step(1/60,{gas:true})
 assert.equal(count('redLight'),1,e.r[0]);assert.equal(r.money,0)
}
assert.equal(bank,1600)
const p=net.lights.points[0],{dx,dz}=p.e
function cross(t,roll=0,reverse=false){
 const sign=reverse?-1:1
 Object.assign(r,{x:p.x+.1*dx*sign,z:p.z+.1*dz*sign,seconds:t-p.offset,light:{p}})
 r.road.roll=()=>roll
 redLine(r,p.x-.1*dx*sign,p.z-.1*dz*sign,.02)
}
start()
for(const phase of [2,3.8,4.7])cross(20+phase)
cross(26,0,true)
assert.equal(count('redLight'),0)
assert.equal(riskAtRed(r),35)
r.chain=4;cross(26,.36);assert.equal(r.chain,0);assert.equal(bank,1600)
cross(27);assert.equal(count('redLight'),1)
assert.equal(riskAtRed(r),70)
cross(36,.69);assert.equal(bank,1350);assert.equal(r.charge,0)
assert.equal(riskAtRed(r),100)
bank=73;cross(46,.999);assert.equal(bank,0);assert.equal(r.money,-323)
assert.equal(r.road.fines,323)
start();r.patrolShift=true;assert.equal(riskAtRed(r),100)
assert.equal(riskAtDoor(r),0)
for(const [pay,roll,damaged] of [[true,.01,false],[false,.23,true],[false,.26,false]]){
 start();r.road.roll=()=>roll
 r.encounter=parking(r);assert.equal(r.encounter.risk,25)
 assert(r.resolveParking(pay))
 assert.equal(r.road.flat,damaged);assert.equal(!!r.bill.flat,damaged)
}
start();r.patrolShift=true;r.encounter=parking(r);assert(r.callPatrol())
r.step(2,{});assert(r.bill.reported&&!r.road.flat)
start();r.tune[2]=3;assert.equal(riskAtDoor(r),10)
for(let i=0;i<3;i++){r.v=17;r.cool=0;r.impact(5,'buca');assert.equal(r.road.flat,i===2)}
assert.equal(r.maxSpeed,11);assert(!r.turboReady)
flat=true;start();assert(r.road.flat)
const repairStart=r.time
r.step(1,{brake:true});r.step(.01,{});assert.equal(r.road.pump,0)
for(let i=0;i<60*PUMP_TIME-1;i++)r.step(1/60,{brake:true})
assert(r.road.flat)
r.step(1/60,{brake:true});assert(!r.road.flat&&r.maxSpeed>11&&r.turboReady)
assert.equal(REPAIR_SECONDS,8)
assert(Math.abs(repairStart-r.time-1-REPAIR_SECONDS)<1e-6)
assert(Math.abs(r.seconds-1-REPAIR_SECONDS)<1e-6)
assert.equal(r.move,false)
assert.equal(count('wheel'),1);assert.equal(restore('{"flats":5}').flats,5)
for(const hz of [30,60,90]){
 start()
 const budget=r.time
 r.move=true
 r.road.waitFor={moving:true,thanks:r.seconds}
 r.step(1/hz,{brake:true})
 assert.equal(r.time,budget)
 assert.equal(r.road.pump,0)
 r.road.waitFor=null
 const redClock=trafficSeconds(r)
 for(let i=0;i<hz*PUMP_TIME;i++)r.step(1/hz,{brake:true})
 assert.equal(r.road.flat,false)
 assert(Math.abs(budget-r.time-REPAIR_SECONDS)<1e-6)
 assert(Math.abs(trafficSeconds(r)-redClock-PUMP_TIME)<1e-6)
 assert.equal(count('wheel'),1)
 for(const margin of [-2,0,.1]){
  start();r.move=true;r.time=REPAIR_SECONDS+margin
  for(let i=0;i<hz*PUMP_TIME;i++)r.step(1/hz,{brake:true})
  assert(!r.finished)
  assert.equal(r.road.flat,margin<=0)
  assert.equal(r.road.pump,0)
  assert.equal(count('wheel'),Number(margin>0))
  assert(Math.abs(r.time-(margin>0?margin:REPAIR_SECONDS+margin-PUMP_TIME))<1e-6)
 }
}
flat=false

// Unscripted motion on Piazza San Francesco d'Assisi. Only set the
// starting clock and pin. The rider and actor actually have to meet.
assert.equal(net.lights.zebras.length,200)
const z=net.lights.zebras.find(p=>p.e.b.i===785)
const pin=pinOn(z.e,z.e.l-45)
for(const hz of [30,60,90])for(const action of ['yield','help','flee','empty','timed','noCars']){
 start(pin);r.seconds=21.2-z.offset
 if(action==='empty')r.setTour(true,false)
 if(action==='timed')r.timeTrial=true
 if(action==='noCars')r.setTour(false,true)
 let warned=false,police=false,first=0
 for(let i=0;i<hz*14&&!r.finished;i++){
  const s=r.road,a=s.walkers.get(z)
  if(s.warning?.conflict){
   if(!warned)first=r.seconds
   warned=true
   if(hz===60&&a?.moving&&action==='yield'){
    signals.update(r)
    const view=signals.extra.find(v=>v.p===z)
    assert(view?.root.visible)
    const foot=view.person.getWorldPosition(new Vector3())
    assert(dist(foot,a)<.001)
    const c={e:z.e,x:z.x-4*z.e.dx,z:z.z-4*z.e.dz,length:2}
    assert(pedestrianLimit(s,c,14)<2)
   }
  }
  if(s.chase){
   assert(r.seconds-first>.55)
   assert(!r.teleport(pin))
   if(s.chase.car){police=true;assert(Number.isFinite(s.chase.car.x+s.chase.car.z))}
  }
  const brake=action==='yield'&&warned&&r.odometer>26&&!!a?.moving||
   action==='help'&&!!s.chase||action==='flee'&&s.chase?.phase==='run'&&s.chase.age>1.3
  r.step(1/hz,{gas:!brake,brake})
  if(r.odometer>66&&!s.chase)break
 }
 if(action==='yield'){
  assert(warned&&r.road.yielded.has(z));assert.equal(count('pedestrian'),0)
  assert.equal(events.filter(o=>o.value?.kind==='yield').length,1)
 }else if(action==='help'){
  assert.equal(count('pedestrian'),1);assert.equal(r.road.helped,1)
  assert(!r.finished&&!r.road.chase)
 }else if(action==='flee'){
  assert.equal(count('pursuit'),1);assert(police&&r.road.arrested&&r.finished)
  assert.equal(count('arrest'),1);assert.equal(r.money,0)
 }else assert(!r.road.collisions&&!r.road.chase)
}
// Compare the first HUD cue with the actual contact at full throttle.
// For the two fixed fixtures, move the start and the obstacle 8 m back
// from the stripes, switch off pedestrians and keep the same 45 m run.
// Delay is in physics ticks after the cue, not after starting the ride.
r.streetSeed=0
function approach(kind,delay=Infinity){
 const {e}=z,walking=kind==='pedone',s=e.l-8
 start(walking?pin:pinOn(e,s-45))
 r.seconds=21.2-z.offset
 const target=walking?z:{kind,e,s,lane:0,x:e.a.x+e.dx*s,z:e.a.z+e.dz*s,dir:e.dir}
 if(!walking){r.setTour(false,false);r.events=[target]}
 let first=Infinity,metres,brakeAt
 for(let tick=1;tick<=360;tick++){
  const brake=tick>first+delay
  if(brake&&brakeAt==null)brakeAt=r.odometer
  r.step(1/60,{gas:!brake,brake})
  const m=(target.x-r.x)*e.dx+(target.z-r.z)*e.dz
  if(first===Infinity&&(walking?r.road.warning?.conflict&&r.v>1.8:r.hazardHint(true))){
   first=tick;metres=m
  }
  if(r.crashes||target.contact||brake&&r.v===0||m<0){
   // The front wheel plus the swept pedestrian radius require 1.21 m.
   const safe=!r.crashes&&(walking?m>1.21:!target.contact||target.soft)
   return {first,metres,lead:(tick-first)/60,m,safe,stopping:brakeAt==null?0:r.odometer-brakeAt}
  }
 }
 assert.fail(kind+' non raggiunto')
}
for(const kind of ['pedone','buca','lavori'])for(const wet of [false,true]){
 r.wet=wet
 const hit=approach(kind),first=approach(kind,72),retry=approach(kind,42)
 assert(!hit.safe&&hit.lead>=2&&hit.metres>=36,kind)
 assert(first.safe&&retry.safe&&retry.m>first.m)
 assert.equal(first.first,hit.first)
 assert.equal(retry.first,hit.first)
 let lo=72,hi=Math.ceil(hit.lead*60)
 while(lo+1<hi){
  const mid=(lo+hi)>>1
  if(approach(kind,mid).safe)lo=mid
  else hi=mid
 }
 assert(lo>=81,kind+' deve lasciare almeno 1,35 s per iniziare la frenata')
 if(process.argv.includes('--misure'))console.log(kind,wet?'pioggia':'asciutto',{
  metri:hit.metres.toFixed(2),secondi:hit.lead.toFixed(2),reazione:(lo/60).toFixed(2),
  frenata:approach(kind,lo).stopping.toFixed(2),restanoPrimo:first.m.toFixed(2),restanoSecondo:retry.m.toFixed(2)
 })
}
// Same crossing, but the actor will still be well clear when we pass.
r.wet=true
start(pin);r.seconds=20.2-z.offset
for(let i=0;i<220;i++){
 r.step(1/60,{gas:true})
 assert(!r.road.warning?.conflict&&!r.crashes)
}
// Via Matteo Silvatico curves through four links. Follow the road
// without reacting to the warning so that it must survive the bend.
const nodes=[14959,12503,818,3525,3526,3527]
const path=nodes.slice(1).map((id,i)=>net.nodes[nodes[i]].out.find(f=>f.b.i===id))
const bend=net.lights.zebras.find(p=>p.e===path[3]),driver=new Driver()
start(pinOn(path[0],path.slice(0,4).reduce((sum,f)=>sum+f.l,0)-45))
r.seconds=21.4-bend.offset;driver.start(r,path)
let firstWarning
for(let i=0;i<260&&!r.road.chase;i++){
 r.step(1/60,{gas:true,steer:driver.input(r).steer})
 if(r.road.warning?.conflict)firstWarning??=r.seconds
 if(firstWarning&&!r.road.chase)assert(r.road.warning?.conflict)
}
assert(r.road.collisions===1&&r.seconds-firstWarning>2)
// Optional wider sample. Reconstruct the last 45 m where the approach
// is unambiguous. Ignore every cue and measure actual separation.
if(process.argv.includes('--misure')){
 let passages=0,alerts=0,clear=0
 const leads=[]
 for(const p of net.lights.zebras){
  const {e}=p,chain=[e]
  let length=e.l
  while(length<45){
   const f=chain[0],links=f.a.inc.filter(g=>g!==f.rev&&Math.cos(g.dir-f.dir)>.85)
   if(links.length!==1)break
   chain.unshift(links[0]);length+=links[0].l
  }
  const angle=Math.acos(Math.cos(e.dir-chain[0].dir))
  if(length<=45||angle<=.18||angle>=.7)continue
  const next=e.b.out.find(f=>f!==e.rev&&Math.cos(e.dir-f.dir)>.9)
  if(next)chain.push(next)
  const origin=pinOn(chain[0],length-45)
  for(let phase=30;phase<=67;phase++){
   start(origin);r.seconds=17-p.offset+phase/10;driver.start(r,chain);passages++
   let first,side=Infinity
   for(let tick=1;tick<300;tick++){
    r.step(1/60,{gas:true,steer:driver.input(r).steer})
    const m=(p.x-r.x)*e.dx+(p.z-r.z)*e.dz,a=r.road.walkers.get(p)
    if(m<2&&m>-1&&a?.moving)side=Math.min(side,Math.abs(a.side-((r.z-p.z)*e.dx-(r.x-p.x)*e.dz)))
    if(r.road.chase){leads.push(first?(tick-first)/60:0);break}
    if(r.road.warning?.conflict&&r.v>1.8)first??=tick
    if(m< -2)break
   }
   if(first){alerts++;if(side>1.5)clear++}
  }
 }
 console.log('Curve sul bagnato',{passaggi:passages,urti:leads.length,avvisi:alerts,liberi:clear,
  sottoUnSecondo:leads.filter(t=>t<1).length,minimo:Math.min(...leads).toFixed(2),
  media:(leads.reduce((a,b)=>a+b,0)/leads.length).toFixed(2)})
}
r.wet=false
console.log('Preavvisi, frenata al primo e secondo tentativo, pioggia e attraversamento in curva OK')

// A paid shift loses the current takings when fleeing. Debits use the
// wallet, while the car follows the rider independently of the GPS.
start()
bank=620
r.move=true;r.bag=135;r.v=7
r.road.chase={phase:'aid',age:2.7,from:0,speed:9,still:0,gap:32}
for(let i=0;i<420&&!r.finished;i++)r.step(1/60,{gas:i<35,brake:i>=35})
assert(r.road.arrested);assert.equal(r.bag,0);assert.equal(bank,120)
assert.equal(r.money,-500);assert.equal(count('arrest'),1)
r.step(1,{});assert.equal(bank,120)
start()
r.move=true;r.v=20;r.odometer=100
r.road.chase={phase:'run',age:2,from:0,last:100,speed:9,gap:71.95}
r.step(1/30,{gas:true})
assert(!r.road.chase&&r.road.escaped===1)
assert.equal(count('escaped'),1);assert.equal(bank,120)
console.log('32 rossi, multe, soste, gomme, soccorso e inseguimento a 30/60/90 Hz OK')
