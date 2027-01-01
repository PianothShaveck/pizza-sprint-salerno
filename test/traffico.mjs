import assert from 'node:assert/strict'
import {Ride,streets,field,zones,rng,dist} from '../dist/corsa.js'
import {creaMezzo,aggiornaMezzo} from '../dist/mezzi.js'
import {load,drive,Driver} from './driver.mjs'
import {roadField} from '../dist/pendenza.js'
import {itinerary} from '../dist/itinerari.js'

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
// A pannier hanging over the lip is not a wheel strike. Check the
// rounded end too, and both axles when crossing at an angle.
for(const [side,gap,yaw,hit] of [
 [.96,0,0,false],[.84,0,0,true],[.8,1.3,0,false],[.6,1.3,0,true],
 [.94,1,-.5,true],[.94,-1,.5,true],[.94,1,.5,false]
]){
 fixture()
 const p=position(20-gap,side)
 Object.assign(r,p,{heading:p.dir+yaw,v:17,prevWorld:p})
 r.events=[{...position(20,0),kind:'buca'}]
 r.traffic(1/60)
 assert.equal(r.crashes,Number(hit),'Impronta delle gomme '+[side,gap,yaw])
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
  r.instr.angle=.39
  assert(!r.hazardHint(true),'Anche una diramazione dolce lascia il pericolo fuori dal percorso')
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

// Guided previews should survive the short OSM links inside the bend,
// while a different branch or a rider holding the safe side stays quiet.
const street=(from,to)=>net.nodes[from].out.find(e=>e.b.i===to)
function warningAt(chain,s,lane,v,yaw=0){
 const route=chain.slice(1).map((to,i)=>street(chain[i],to))
 const point=position(s,lane,route[0])
 Object.assign(r,point,{v,heading:point.dir+yaw,prevWorld:point,route,left:120,instr:null})
 r.traffic(1/60)
 return r.hazardHint(true)
}
fixture();r.lessonRoad=[]
const bastioni=street(4263,4264)
r.events=[{...position(18.1,1.03,bastioni),kind:'buca'}]
assert(warningAt([4259,4260,4261,4262,4263,4264],.15,-.43,16.07,-.13))
assert(warningAt([4260,4261,4262,4263,4264],.3,-1.01,15,-.24))
assert(!warningAt([4260,4261,4262,4263,4264],.3,-1.85,15,-.24))
assert(!warningAt([4260,4261,4262,4263,4264],.3,-1.01,15,-.24))
fixture();r.lessonRoad=[]
const manzo=[6913,21592,21593,21594]
r.events=[{...position(3.42,1.5,street(21594,21593)),kind:'buca'}]
assert(!warningAt(manzo,4.39,.2,9.7,.13))
assert(warningAt(manzo,4.39,.2,9.7,-.13))
assert(!r.hazardHint(false))
// Via Casa Manzo, a barrier on the inside of a bend in the reverse
// direction. Warn the returning rider before the tangent changes.
fixture();r.lessonRoad=[]
r.events=[{...position(12,1.50,street(4793,4792)),kind:'lavori'}]
assert(warningAt([4791,4792,4793],1.83,.23,11.41,-.01))
fixture();r.lessonRoad=[]
// In the S-bend at Pertini the rider moves one lane width away from
// the cone and immediately back. Do not lose the preview in between.
r.events=[{...position(2,-.84,street(673,15229)),kind:'lavori'}]
assert(warningAt([759,760,668,669,670,671,672,673,15229],.48,.5,15.2,.18))
assert(warningAt([760,668,669,670,671,672,673,15229],1.45,1.37,16.21,.2))
assert(warningAt([668,669,670,671,672,673,15229],.29,1.46,16.6,-.12))
// Via dei Mercanti, immediately after the turn. Same lane position,
// different direction of travel across it.
fixture();r.lessonRoad=[]
r.events=[{...position(7,1.03,street(10558,17075)),kind:'buca'}]
assert(!warningAt([10558,17075],1.02,-.79,4,-.86))
assert(warningAt([10558,17075],1.02,-.79,4,.86))
// Via Torrione changes direction in under a metre. Extending the old
// heading through the next two links used to flash a spurious alert.
fixture();r.lessonRoad=[]
r.events=[{...position(3.87,1.75,street(428,429)),kind:'buca'}]
assert(!warningAt([425,426,427,428,429],2.17,.076,17.74,.055))
// Via degli Eucalipti bends left over three short links. At speed the
// rider drifts towards the outside before the wheel follows the turn.
for(const lane of [-.82,.82,1.75]){
 fixture();r.lessonRoad=[]
 const path=[1122,1121,1120,1119]
 r.events=[{...position(7,lane,street(1120,1119)),kind:'buca'}]
 assert.equal(!!warningAt(path,2.5,-Math.sign(lane)*.97,17.6),lane===.82)
}

// On Lungomare Colombo, the rider is clear of a hole but the car in
// front closes that lane. Only a pass tight against the hole is risky.
for(const sign of [-1,1]){
 fixture();r.lessonRoad=[]
 const e=street(11107,11108),q={...position(7.58,sign*1.52,street(11108,11042)),kind:'buca'}
 const path=[11107,11108,11042]
 r.events=[q]
 assert(!warningAt(path,4.6,-sign*.83,17.5))
 const c=vehicle(16.6,-sign*1.56,6,e)
 assert(warningAt(path,4.6,-sign*.83,17.5))
 assert(r.hazardHint(false))
 c.speed=17
 assert(!warningAt(path,4.6,-sign*.83,17.5))
}
// Via Magnone turns back on itself. The point 145 m along the road
// lies only 15 m away in the opposite direction. Do not spawn there.
fixture()
const magn=street(8401,8400),where=position(5.8,-.33,magn)
Object.assign(r,where,{heading:magn.dir,v:17.5,intro:false,lessonRoad:[],gaps:[],random:()=>.11})
r.populate()
assert(!r.events.some(q=>dist(q,r)<58))
assert(!r.cars.some(q=>dist(q,r)<58))
r.random=null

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

// On Via Fratelli Magnone the barrier sat near the kerb on a bend.
// The opposite van is over half a road away from it, still in lane.
fixture()
car=vehicle(10,1.5,6)
const barrier={...position(25,2.4),kind:'lavori'}
const oncoming=vehicle(28,-1.5,5,r.e,{dir:r.e.dir+Math.PI,lane:1.5})
assert(r.yieldAtBlock(car,barrier,15),'Lascia passare chi viene di fronte')
// Via Caterina Galzigna. The opposing car is waiting at the junction
// the van has just left. Both used to wait forever behind the same link.
car.clearing=r.e.a
Object.assign(oncoming,{junction:r.e.a,crossAt:oncoming.s+4.1,shift:0})
assert(!r.yieldAtBlock(car,barrier,15),'Liberare prima il centro dell’incrocio')
oncoming.crossAt=oncoming.s+1
assert(r.yieldAtBlock(car,barrier,15),'Chi è già impegnato deve poter passare')
car.clearing=null
Object.assign(oncoming,position(28,-5),{dir:r.e.dir+Math.PI,lane:1.5})
assert(!r.yieldAtBlock(car,barrier,15),'Non aspettare veicoli su strade parallele')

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
// The same random draw on a straight: retain a real risk in open
// space, but leave a recovery line next to the second of two hazards.
for(const where of ['open','previous','overlap']){
 fixture()
 // Via Alfonso Gatto and Via Madonna del Monte share a rendered road
 // surface even though the graph has no junction between them.
 const level=where==='overlap'?145:180
 r.net=streets({points:[[0,0],[260,0],[level,-10],[level,10]],
  roads:[['Rettilineo',6.8,0],['Sottopasso',6.7,0]],edges:[[0,1,0,1],[2,3,1,1]],parking:[]})
 const e=r.net.nodes[0].out[0]
 const p=position(0,0,e)
 Object.assign(r,p,{heading:p.dir,v:17,goal:null,route:[e],intro:false,lessonRoad:[],gaps:[]})
 if(where==='previous')r.events.push({...position(85,-.7,e),kind:'lavori'})
 let first=true
 r.random=()=>{
  if(!first)return .12
  first=false
  const mix=Ride.districts[r.trafficZone].mix
  return (mix.indexOf('buca')+.5)/mix.length
 }
 r.populate()
 const hole=r.events.find(q=>q.e===e&&q.kind==='buca'&&q.s===145)
 assert.equal(!!hole,where!=='overlap')
 if(hole)assert.equal(hole.lane>1.3,where==='previous')
 r.random=null;r.net=net
}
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

// On Via Carlo Gatti two drivers in succession cut across the scooter
// to pass a roadside van. An oncoming rider occupies space too. Hold
// their line through the meeting and let the van finish the manoeuvre.
for(const speed of [4,6,9])for(const start of [55,71,92,130,142]){
 fixture()
 const truck=vehicle(30,road.lane,speed,road,van)
 const works={...position(55,1.55,road),kind:'lavori'}
 r.events=[works]
 r.local=[road]
 for(let i=0;i<600&&(truck.x<80||r.x>50);i++){
  const where=position(road.l-Math.max(1,start-i*13/30),0,road.rev)
  Object.assign(r,where,{prevWorld:where,heading:road.rev.dir,v:13})
  r.traffic(1/30)
  if(Math.abs(truck.x-works.x)<truck.length+.8)assert(Math.abs(truck.z-works.z)>truck.width+.84)
 }
 assert.equal(r.crashes,0,'Il furgone ha tagliato la strada allo scooter')
 assert(truck.x>=80,'Il furgone non è ripartito dopo aver dato la precedenza')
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

// Via Brignano: head-on closing speed used to exceed the lateral
// separation rate, putting the scooter inside the van for two frames.
for(const hz of [30,60]){
 fixture()
 const truck=vehicle(50,0,7.55,road,van),p=position(52.5,.1,road)
 Object.assign(r,p,{e:road.rev,heading:road.rev.dir,v:17.5,prevWorld:p,local:[road]})
 for(let i=0;i<hz*2;i++){
  r.traffic(1/hz)
  assert(Math.abs(r.x-truck.x)>=truck.length||Math.abs(r.z-truck.z)>=truck.width)
  r.v=Math.min(17.5,r.v+6/hz)
  r.x-=road.dx*r.v/hz;r.z-=road.dz*r.v/hz
 }
 assert.equal(r.crashes,1)
 assert(r.x<truck.x-truck.length,'Liberare il passaggio dopo il frontale')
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
// At the same rider speed, brushing a car during a straight pass
// cannot cost the same as turning sharply into its side.
for(const yaw of [0,.56]){
 fixture();r.intro=false;r.lessonRoad=[];r.limit=r.time=50
 const car=vehicle(19,1.56,5)
 const p=position(19.2,.43)
 Object.assign(r,p,{heading:p.dir+yaw,v:17,prevWorld:p})
 r.traffic(1/30)
 assert.equal(r.crashes,1)
 assert.equal(r.minorHits,Number(!yaw))
 assert.equal(r.impactSeconds,yaw?3:0)
 assert.equal(r.passes,0)
}
// A stationary queue can also form at a zebra with no traffic light.
// Holding gas behind a stopped car cannot advance by a few cm per frame.
for(const hz of [30,60]){
 fixture()
 const lead=vehicle(25,1.56,0)
 sample(lead,-2.61,lead.lane,{v:9})
 for(let i=0;i<5*hz;i++)r.step(1/hz,{gas:true})
 assert(dist(r,lead)>=lead.length+.5&&r.v<.1)
 assert.equal(r.crashes,1)
 lead.v=5
 for(let i=0;i<3*hz;i++)r.step(1/hz,{gas:true})
 assert(r.v>1.5&&r.crashes===1,'Ripartire con la coda senza un altro urto')
}

// Pastore and Centola: a vehicle turning across us used to be able to
// drive through the rider. A damage cooldown must not disable separation.
for(const side of [-1,1])for(const hz of [30,60]){
 fixture()
 const van=vehicle(15,0,5,r.e,{type:'van',length:2.35,width:.96,speed:0})
 const {x,z,s}=position(van.s+1,side*1.14)
 Object.assign(r,{x,z,s,v:12,heading:r.e.dir-side*Math.PI/2,prevWorld:{x,z},local:[r.e],cool:.5})
 r.traffic(1/hz)
 const separation=side*((r.z-van.z)*r.e.dx-(r.x-van.x)*r.e.dz)
 assert(separation>van.width+.26&&r.v<.1,'Il furgone attraversa lo scooter')
 assert.equal(r.crashes,0)
 // Even pressing the gas against the door must let the van finish
 // crossing, otherwise rider and driver continually yield to each other.
 for(let i=0;i<2*hz;i++){
  r.v=.3
  r.x+=side*r.e.dz*.02;r.z-=side*r.e.dx*.02
  r.traffic(1/hz)
 }
 assert(van.s>17.5,'Ripartenza bloccata al contatto laterale')
}
fixture()
car=vehicle(15,0,5,r.e,{speed:0,contact:true})
{
 const {x,z,s}=position(car.s+car.length+.1,car.width+.24)
 Object.assign(r,{x,z,s,v:1,heading:r.e.dir-Math.PI/2,prevWorld:{x,z}})
 r.traffic(1/30)
 assert.equal(car.speed,0,'Il veicolo deve cedere il passo davanti al paraurti')
 assert.equal(r.v,1,'Lo scooter deve poter liberare il passaggio')
}
console.log('Traffico, distanze, schivate attive, contatti, serie e sette profili OK')

// Optional 30 Hz replay. This checks the rider centre against the actual
// oriented traffic rectangles, not mesh overlap or camera visibility.
if(process.argv.includes('--sagome')){
 Math.random=rng(827)
 const ride=new Ride(net,roadField(field(load('relief')),net))
 ride.intro=false;ride.reset(0)
 const stats={runs:0,completed:0,vehicles:0,frames:0,depth:0,waits:0}
 for(let zone=0;zone<7;zone++)for(let n=0;n<40;n++){
  const driver=new Driver(),seen=new Set(),seed=827+zone*13+n*7
  Math.random=ride.random=rng(seed)
  ride.streetSeed=seed;ride.roundIndex=n
  ride.reset(zone,false,null,itinerary(net,zone,n,true))
  let idle=0
  for(let t=0;t<30*220&&!ride.finished;t++){
   if(ride.encounter)ride.resolveParking(true)
   const input=driver.input(ride)
   ride.step(1/30,input)
   if(ride.hold||ride.encounter||ride.road.chase||ride.finished)continue
   // Includes legitimate queues, e.g. a driver waiting for a pedestrian.
   if(input.gas&&!input.brake&&ride.v<.7&&ride.range>16&&!ride.road.flat){
    if(++idle===61)stats.waits++
   }else idle=0
   for(const c of ride.cars){
    const dx=ride.x-c.x,dz=ride.z-c.z
    if(dx*dx+dz*dz>64)continue
    const x=Math.sin(c.dir),z=-Math.cos(c.dir)
    const depth=Math.min(c.width-Math.abs(dz*x-dx*z),c.length-Math.abs(dx*x+dz*z))
    if(depth>0){seen.add(c.id);stats.frames++;stats.depth=Math.max(stats.depth,depth)}
   }
  }
  stats.runs++;stats.vehicles+=seen.size
  if(ride.done===3)stats.completed++
 }
 console.log(JSON.stringify(stats))
}

// Optional fixed stress sample, not the distribution of all jobs. Compare
// the same 11 difficult routes (including both forks) on nine traffic seeds.
if(process.argv.includes('--incarichi')){
 const {commission,localShift,routeFor,objective,startCommission}=await import('../dist/commissioni.js')
 const {preventivo}=await import('./pilota.mjs')
 const height=roadField(field(load('relief')),net)
 const jobs=[...[4,17,18,20,24,40,43,47].map(i=>commission({choices:[1,1,1]},(i-1)>>2,(i-1)%4)),
  ...[5,9].map(ch=>commission({choices:[2,2,2]},ch,3)),
  localShift({owned:1,regulars:Array(7).fill(0)},6)]
 for(const pro of [false,true]){
  const stats={pro,runs:0,completed:0,won:0,crashes:0,worst:0,over6:0,within70m:0,waits:0}
  for(const job of jobs)for(let n=1;n<=9;n++){
   const seed=n*1000+job.index,driver=new Driver(pro?18:13)
   Math.random=rng(seed)
   const ride=new Ride(net,height)
   ride.streetSeed=seed;ride.random=rng(job.index*919+n)
   ride.tune=pro?[3,3,3,3]:[0,0,0,0]
   startCommission(ride,job,routeFor(net,job),false)
   ride.wet=job.sky==='rain'
   let idle=0,last=-Infinity
   for(let i=0;i<18000&&!ride.finished;i++){
    if(ride.encounter)ride.resolveParking(true)
    const input=ride.road?.chase?.phase==='aid'||ride.road?.flat?{brake:true}:driver.input(ride)
    if(input.gas&&!input.brake&&ride.v<.7&&ride.range>16&&!ride.road?.flat){
     if(++idle===30)stats.waits++
    }else idle=0
    const before=ride.crashes
    ride.step(1/30,pro?preventivo(ride,input):input)
    if(before<ride.crashes){
     if(ride.odometer-last<70)stats.within70m++
     last=ride.odometer
    }
   }
   stats.runs++
   if(ride.done===3){stats.completed++;if(objective(job,ride).won)stats.won++}
   stats.crashes+=ride.crashes
   stats.worst=Math.max(stats.worst,ride.crashes)
   if(ride.crashes>6)stats.over6++
  }
  console.log(JSON.stringify(stats))
 }
}
