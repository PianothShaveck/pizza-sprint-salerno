import assert from 'node:assert/strict'
import {Ride,streets,field,zones,rng,dist} from '../dist/corsa.js'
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
function position(s,lane){
  const {e}=r
  return {x:e.a.x+e.dx*s-e.dz*lane,z:e.a.z+e.dz*s+e.dx*lane,
    s,e,lane,dir:e.dir}
}
function vehicle(s=20,lane=1.56,v=6){
  const car={...position(s,lane),v,homeLane:Math.sign(lane)}
  r.cars.push(car)
  return car
}
function sample(object,gap,lane,{v=16,steer=false,opposite=false}={}){
  const {x,z,s}=position(object.s+gap,lane)
  Object.assign(r,{x,z,s,v,heading:r.e.dir+(opposite?Math.PI:0),flick:steer?1:0,prevWorld:{x,z}})
  r.traffic(1/60)
}
function pass(car,lane=-.9){
  for(let i=-20;i<=8;i++)sample(car,i/2,lane)
}

// The previous implementation rewarded a pass even 113 m down another road.
fixture()
let car=vehicle()
for(const gap of [-8,-3,-1,0,1,73.9,113.2])sample(car,gap,-.9)
assert.equal(r.passes,0)
fixture();car=vehicle()
pass(car,0)
assert.equal(r.passes,0,'Nessun premio lasciando lo scooter in mezzeria')
pass(car)
assert.equal(r.passes,1)
assert.equal(r.chain,1)
assert.equal(r.bag,15)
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
assert.deepEqual(events.filter(e=>e.name==='collect').map(e=>e.payload.amount),[10,15,20,25])
assert.equal(r.bag,70)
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

// A deliberate, well-timed tap in the actual introduction dodges the hole.
for(const hz of [45,60,90])for(const at of [44,55,61,65]){
  Math.random=rng(584);r.reset(0)
  let tap=.225
  for(let i=0;i<hz*15&&r.odometer<84;i++){
    const steer=r.odometer>=at&&tap>0?-1:0
    r.step(1/hz,{gas:true,steer})
    if(steer)tap-=1/hz
  }
  assert.equal(r.dodges,1)
  assert.equal(r.crashes,0)
}
Math.random=rng(829);r.intro=false;r.reset(0)
assert(drive(r,{buttons:true,pay:true}),'Lungomare e Traversa Santa Lucia')
console.log('Traffico, distanze, schivate attive, contatti, serie e sette profili OK')
