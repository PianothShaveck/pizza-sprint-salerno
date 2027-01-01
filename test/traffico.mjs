import assert from 'node:assert/strict'
import {Ride,streets,field,zones,rng,dist} from '../dist/corsa.js'
import {creaMezzo,aggiornaMezzo} from '../dist/mezzi.js'
import {load,drive} from './driver.mjs'

const net=streets(load('salerno')),ground=field(load('relief')),events=[]
Math.random=rng(584)
const r=new Ride(net,ground,(name,payload)=>events.push({name,payload}))

// Use the real opening stretch, with a controlled lane, speed and gap.
// The unmodified steering and delivery loops are exercised separately below.
function fixture(){
  r.intro=true;r.reset(0);r.events=[];r.cars=[];r.move=true;r.charge=0
  events.length=0
}
function position(s,lane,e=r.e){
  return {x:e.a.x+e.dx*s-e.dz*lane,z:e.a.z+e.dz*s+e.dx*lane,
    s,e,lane,dir:e.dir}
}
function vehicle(s=20,lane=1.56,v=6,e=r.e,overrides={}){
  const car={...position(s,lane,e),v,speed:v,homeLane:Math.sign(lane),type:'auto',
    width:.84,length:1.9,id:++r.vehicleId,straight:true,indicator:0,blink:0,lean:0,...overrides}
  r.planTraffic(car)
  r.cars.push(car)
  return car
}
function sample(object,gap,lane,{v=16,steer=false,opposite=false}={}){
  const {x,z,s}=position(object.s+gap,lane)
  Object.assign(r,{x,z,s,v,heading:r.e.dir+(opposite?Math.PI:0),prevWorld:{x,z}})
  if(steer)r.lastSteer=r.seconds
  r.traffic(1/60)
}
function pass(car,lane=-.9){
  for(let i=-20;i<=8;i++)sample(car,i/2,i<-13?0:lane,{steer:i===-13&&lane!==0})
}

// Crossing a pothole slowly is a deliberate alternative to a swerve.
// It cannot earn a dodge or throw the rider into a neighbouring lane.
for(const [kmh,damage] of [[5,0],[30,0],[30.4,0],[31,2],[40,4],[62,9]]){
 fixture()
 const hole={...position(20,1),kind:'buca'}
 r.events=[hole]
 sample(hole,-1,1,{v:kmh/3.6})
 assert.equal(r.damage,damage)
 assert.equal(r.crashes,Number(damage>0))
 if(!damage)assert(Math.hypot(r.x-hole.x,r.z-hole.z)<1.001)
 else assert.equal(events.find(e=>e.name==='buca').payload.loss,damage)
 sample(hole,0,1,{v:17})
 assert.equal(r.damage,damage,'Misura una volta sola')
 assert.equal(r.dodges,0)
 assert.equal(r.bag,0)
}
fixture()
const gate={...position(18,1),kind:'lavori'}
r.events=[gate]
sample(gate,0,1,{v:4})
assert.equal(r.crashes,1)
// At Via Panoramica per Giovi the hole sits less than a metre
// from the corner, on the reverse OSM edge. Only the inside clips
// the normal line through that bend.
for(const kind of ['buca','lavori'])for(const sign of [-1,1]){
 fixture();r.lessonRoad=[]
 const e=net.nodes[14662].out.find(f=>f.b.i===14661)
 r.e=net.nodes[14660].out.find(f=>f.b.i===14661)
 const q={...position(.95,sign*1.5,e),kind}
 r.events=[q]
 const p=position(8,0)
 Object.assign(r,p,{heading:p.dir,v:17.5,prevWorld:p})
 r.traffic(1/60)
 assert.equal(!!r.hazardHint(),sign>0,kind)
 if(sign>0){
  // A planned turn before this hazard should leave the GPS cue
  // alone unless the rider is carrying too much speed to stop.
  r.instr={m:9,angle:.9};r.route=[r.e];r.left=100
  assert(!r.hazardHint(true))
  assert(r.hazardHint(false))
  r.v=28
  assert(r.hazardHint(true))
 }
}
// At Piccinini the hole is 7 m down the right branch. The guided
// preview must disappear on rerouting, with GPS off or in a clear lane.
fixture();r.lessonRoad=[]
const fork=net.nodes[2090].out[0],exit=fork.b.out.find(e=>e.b.i===7860)
const p=position(fork.l-6,0,fork)
Object.assign(r,p,{heading:p.dir,v:7,prevWorld:p,route:[fork,exit],
 instr:{m:6,w:exit.w,angle:exit.dir-fork.dir}})
r.events=[{...position(7,-1,exit),kind:'buca'}]
r.traffic(1/60)
assert.equal(r.hazardHint(),null)
assert.equal(r.hazardHint(true).after,true)
assert.equal(r.hazardHint(true).m,13)
r.route=[fork,fork.b.out.find(e=>e!==exit)]
assert.equal(r.hazardHint(true),null)
r.route=[fork,exit]
r.events=[{...position(7,-1.7,exit),kind:'buca'}]
assert.equal(r.hazardHint(true),null)
// The previous implementation rewarded a pass even 113 m down another road.
fixture()
let car=vehicle()
for(const gap of [-8,-3,-1,0,1,73.9,113.2])sample(car,gap,-.9,{steer:true})
assert.equal(r.passes,0)
fixture();car=vehicle()
pass(car,0)
assert.equal(r.passes,0,'Nessun premio lasciando lo scooter in mezzeria')
pass(car)
assert.equal(r.passes,1)
assert.equal(r.chain,1)
assert.equal(r.bag,35)
assert(r.charge>0)
pass(car)
assert.equal(r.passes,1,'Lo stesso veicolo può rendere solo una volta')
sample(car,-2,car.lane)
assert.equal(r.crashes,1,'Un veicolo già superato resta solido')
assert.equal(r.chainTime,0)
assert.equal(r.chain,0)
assert.equal(r.bestChain,1)
for(let i=0;i<180;i++){
  r.cool=Math.max(0,r.cool-1/60)
  sample(car,-2,car.lane)
}
assert.equal(r.crashes,1,'Contatto continuo, un solo danno')
sample(car,-15,car.lane)
sample(car,-2,car.lane)
assert.equal(r.crashes,2,'Dopo una separazione reale è un altro urto')

// Check both directions of travel, active steering, speed and one-shot credit.
function dodge(object,opposite=false,v=16){
  for(let i=-24;i<=8;i++)sample(object,(opposite?-1:1)*i/2,i<-10?1:-.2,{opposite,v,steer:true})
}
fixture();car=vehicle()
dodge(car,true,5)
assert.equal(r.dodges,0)
dodge(car,true)
assert.equal(r.dodges,1)
assert.equal(r.passes,0)
dodge(car,true)
assert.equal(r.dodges,1)
for(const kind of ['lavori','incidente','buca']){
  const obstacle={...position(20,1.56),kind}
  r.events=[obstacle];r.cars=[]
  dodge(obstacle);dodge(obstacle)
}
assert.equal(r.dodges,4)
assert.equal(r.bestChain,4)
assert.deepEqual(events.filter(e=>e.name==='collect').map(e=>e.payload.amount),[45,50,60,70])
assert.equal(r.bag,225)
r.events=[]
for(let i=0;i<r.chainLimit*60+2;i++)r.step(1/60,{brake:true})
assert.equal(r.chain,0)
assert.equal(r.bestChain,4)
assert.equal(r.chainTime,0)

// A faster AI car follows a slower leader without driving through it.
fixture()
const leader=vehicle(15,1.56,3),follower=vehicle(5,1.56,11)
for(let i=0;i<300;i++){
  r.traffic(1/60)
  assert(dist(leader,follower)>4.4)
}
assert(follower.speed<3.1)

// Regression on Lungomare Clemente Tafuri. A car that had passed a
// barricade kept its left blinker on for 50 s while waiting for the rider
// behind it to let it merge. Recreate that geometry without relying on RNG.
fixture()
car=vehicle(14,.48,4.68,r.e,{homeLane:-1,follow:true})
for(let i=0;i<120;i++)sample(car,-3.1,.1,{v:4.7})
assert(car.lane< -1.3&&car.indicator===0)
assert.equal(r.crashes,0)
for(const side of [-1,1]){
  fixture()
  car=vehicle(14,side*1.56,5,r.e,{follow:true})
  for(let i=0;i<84;i++)sample(car,-3.1,side*1.56,{v:5})
  assert.equal(r.passSide,-side,'Il tasto suggerito deve corrispondere al lato libero')
  r.events=[{...position(car.s+10,side*.25),kind:'lavori'}]
  sample(car,-3.1,side*1.56,{v:5})
  assert.equal(r.passSide,0,'Nessun invito al sorpasso se la corsia è occupata')
}

// Two vehicles with equal arrival times must never wait for each other.
// The junction has a 5 m approach link to exercise signalling across nodes.
const crossing=streets({
  points:[[-60,0],[-5,0],[0,0],[60,0],[0,-60],[0,60]],parking:[],
  edges:[[0,1,0,1],[1,2,0,1],[2,3,0,1],[4,2,1,1],[2,5,1,1]],
  roads:[['Est',6.8,0],['Sud',6.8,0]]
})
const east=crossing.nodes[0].out[0],south=crossing.nodes[4].out[0]
fixture()
const first=vehicle(46,east.lane,8,east),second=vehicle(46,south.lane,8,south)
let slowed=false
for(let i=0;i<360;i++){
  r.traffic(1/60)
  if(second.braking)slowed=true
  assert(dist(first,second)>3.9)
}
assert(slowed&&first.x>15&&second.z>10)
for(const [seed,direction] of [[1,-1],[6,1]]){
  fixture()
  const car=vehicle(46,east.lane,8,east,{seed,straight:false})
  assert.equal(car.next.b,crossing.nodes[2])
  r.traffic(1/60)
  assert.equal(car.indicator,direction)
  assert(car.x< -10,'Freccia prima del tratto breve che porta allo svincolo')
  let low=car.speed
  for(let i=0;i<240;i++){r.traffic(1/60);low=Math.min(low,car.speed)}
  assert(car.z*direction>8&&low<5)
  assert.equal(car.indicator,0)
}

// At a two-way bottleneck, vans from opposite directions must leave room
// for each other while pulling around the wreck.
const stretch=streets({points:[[0,0],[150,0]],roads:[['Rettilineo',6.8,0]],edges:[[0,1,0,1]],parking:[]})
const road=stretch.nodes[0].out[0],van={type:'van',width:.96,length:2.35}
for(const offset of [-5,0,5]){
  fixture()
  const wreck={...position(75,1.55,road),kind:'incidente'}
  r.events=[wreck]
  const a=vehicle(55,road.lane,7,road,van),b=vehicle(55+offset,road.lane,8,road.rev,van)
  let signalled=false
  for(let i=0;i<710;i++){
    r.traffic(1/60)
    if(a.indicator===-1)signalled=true
    assert(dist(a,b)>a.width+b.width)
    if(Math.abs(a.x-wreck.x)<3.8)assert(Math.abs(a.z-wreck.z)>2.25)
  }
  assert(signalled&&a.x>95&&b.x<55)
}

// Different silhouettes change physical clearance at identical positions.
for(const [type,width,length,gap,side,hits] of [
  ['auto',.84,1.9,-2,.93,1],['scooter',.36,.91,-2,.93,0],
  ['auto',.84,1.9,-3,0,0],['van',.96,2.35,-3,0,1]
]){
  fixture()
  const car=vehicle(20,1.56,6,r.e,{type,width,length})
  sample(car,gap,car.lane-side)
  assert.equal(r.crashes,hits)
}

// Cached geometry is immutable. A brake or turn light must affect one
// instance only, even when two vehicles share the same paint and body.
for(const type of ['auto','scooter','van'])for(const variant of [0,1]){
  const a=creaMezzo(type,0x3569ab,variant),b=creaMezzo(type,0x3569ab,variant)
  const body=a.children[1],lights=body.children
  assert.equal(body.geometry,b.children[1].geometry)
  assert(body.geometry.index.count<=9000)
  assert(body.geometry.attributes.position.array.every(Number.isFinite))
  aggiornaMezzo(a,{type,braking:true,indicator:-1,lean:.2},true,.1)
  assert(lights.every(m=>m.visible))
  assert.equal(lights[1].scale.x,-1)
  assert(b.children[1].children.every(m=>!m.visible))
  aggiornaMezzo(a,{type,braking:false,indicator:1},false,.49)
  assert(lights.every(m=>!m.visible))
  assert.equal(Math.abs(body.rotation.z),0)
}

fixture()
r.tune=[1,1,1,1]
const defaults=[r.maxSpeed,r.brakes,r.grip]
r.setup={speed:1.1,brake:-.55,grip:1.07,damage:.94}
assert.deepEqual([r.maxSpeed,r.brakes,r.grip],[defaults[0]+1.1,defaults[1]-.55,defaults[2]*1.07])
r.impact(10,'bump')
assert.equal(r.damage,8*.94)
r.setup=null;r.tune=[0,0,0,0]

// A barrier crossing the mouth of a turning must not push the rider back.
fixture()
const block={...position(20,1.56),kind:'incidente'}
r.events=[block]
for(let i=0;i<90;i++){
  const {x,z}=position(20,1.56)
  Object.assign(r,{x,z,heading:r.e.dir-Math.PI/2,v:6,prevWorld:{x,z}})
  r.traffic(1/60)
  assert(dist(r,{x,z})<.001)
}
assert.equal(r.crashes,1)

// The same physical district drives the profile, even outside career mode.
for(let i=0;i<zones.length;i++){
  r.reset(0,true,net.near(zones[i][1]))
  assert.equal(r.trafficZone,i)
  assert(r.cars.length<=Ride.districts[i].cars)
  assert(r.events.length<=30)
  r.credit('dodge')
  assert.equal(r.bag,0)
  assert.equal(events.at(-1).payload.amount,0)
}

// The actual introduction rewards a wide early dodge, pays more for a
// close one, then lets the next deliberate tap set up a pass on the right.
function opening(hz,at,back=Infinity,duration=.225,end=252){
  Math.random=rng(827);r.reset(0);events.length=0
  let tap=duration,returnTap=.225
  for(let i=0;i<hz*24&&r.odometer<end;i++){
    const steer=r.odometer>=at&&tap>0?-1:r.odometer>=back&&returnTap>0?1:0
    r.step(1/hz,{gas:true,steer})
    // The barrier is on the continuation of a bend. It must be signalled
    // before the second tap, then dismissed as soon as the lane is clear.
    if(r.odometer>=92&&r.odometer<=98)assert.equal(r.hint?.kind,'lavori')
    if(back<=113&&r.odometer>=128&&r.odometer<=135)assert.equal(r.hint,null)
    if(steer<0)tap-=1/hz
    if(steer>0)returnTap-=1/hz
  }
  assert(r.odometer>=end)
  return events.filter(e=>e.payload?.kind==='dodge').map(e=>e.payload)
}
const [early]=opening(60,35,Infinity,.41,85)
assert.equal(early.close,false)
assert.equal(r.passes,1,'Lo scarto anticipato supera lo scooter del mercato')
assert.equal(early.chain,2)
assert.equal(early.amount,20)
opening(60,Infinity)
assert.equal(r.crashes,2)
assert.equal(r.bestChain,0)
assert.equal(r.damage,23)
for(const hz of [45,60,90])for(const at of [44,55,61,65]){
  const [first,second]=opening(hz,at,at+58)
  assert.equal(first.close,true)
  const earlyPass=at===44
  assert.equal(first.amount,earlyPass?50:45)
  assert.equal(first.amount-(first.chain===2?5:0),early.amount-5+30)
  assert.equal(second.close,true)
  assert.equal(r.dodges,2)
  assert.equal(r.passes,earlyPass?2:1)
  assert.equal(r.bestChain,earlyPass?4:3)
  assert.equal(r.crashes,0)
}
Math.random=rng(829);r.intro=false;r.reset(0)
assert(drive(r,{buttons:true,pay:true}),'Lungomare e Traversa Santa Lucia')
console.log('Traffico, distanze, schivate attive, contatti, serie e sette profili OK')

// A slow approach at the lights, a scrape and a full rear-end impact
// use the same car and geometry. Light contact cannot earn a pass.
for(const [v,pace,damage] of [[3,2,0],[3,0,6],[14,2,16]]){
 fixture()
 r.setup=null;r.tune=[0,0,0,0];r.pro=[]
 const lead=vehicle(25,1.56,6,r.e,{speed:pace})
 sample(lead,-2.61,lead.lane,{v})
 assert.equal(r.damage,damage)
 assert.equal(r.crashes,Number(damage>0))
 assert.equal(r.minorHits,Number(damage===6))
 assert(lead.spent&&lead.follow&&r.v<=pace)
 assert.equal(r.passes,0)
}
