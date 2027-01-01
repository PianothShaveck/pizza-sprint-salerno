import assert from 'node:assert/strict'
import {Ride,streets,field,rng,dist} from '../dist/corsa.js'
import {load} from './driver.mjs'
import {roadField} from '../dist/pendenza.js'
import {pinOn} from '../dist/giro.js'
import {parking} from '../dist/ordini.js'
import {Signals} from '../dist/incroci.js'
import {Scene,Vector3} from '../dist/three.module.js'
import {PUMP_TIME,redLine,riskAtRed,riskAtDoor,streetRules,pedestrianLimit} from '../dist/strada.js'
import {restore} from '../dist/carriera.js'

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
assert(Math.abs(repairStart-r.time-1-PUMP_TIME)<1e-6)
assert.equal(r.move,false)
assert.equal(count('wheel'),1);assert.equal(restore('{"flats":5}').flats,5)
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
