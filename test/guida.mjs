import assert from 'node:assert/strict'
import {Ride,rng,field,streets,zones} from '../dist/corsa.js'
import {load,drive} from './driver.mjs'
const map=load('salerno'),net=streets(map),ground=field(load('relief'));
let hits=[]
const r=new Ride(net,ground,(name,v)=>hits.push(v?.kind||name))
function firstLeg(now,step){
 Math.random=rng(584)
 hits=[];r.reset(0);let tap=.225
 for(let i=0;i<3300&&r.odometer<82;i++){
  const left=r.odometer>=now&&tap>0
  r.step(step,{gas:true,steer:left?-1:0})
  if(left)tap-=step
 }
 assert(r.odometer>=82)
 assert(hits.includes('bonus'))
 assert.equal(hits.includes('buca'),now===Infinity,'Schivata a '+now+' m')
}
for(let step of [1/45,1/60,1/90])for(let d of [Infinity,44,55,61,65])firstLeg(d,step)
console.log('Primo bonus, urto e 12 schivate con un singolo tocco OK')
function stop(tune){
 r.tune=tune;Math.random=rng(143);r.reset(0)
 for(let i=0;i<135;i++)r.step(1/60,{gas:true})
 const v=r.v
 while(r.v>16)r.step(1/60,{brake:true})
 const start=r.odometer
 while(r.v>0)r.step(1/60,{brake:true})
 return {v,braking:r.odometer-start}
}
// Recovery may cut propulsion, never the rider's brake.
for(const hz of [30,60,90]){
 r.reset(0);r.v=20;r.move=true
 r.impact(10,'curb')
 const v=r.v
 r.step(1/hz,{brake:true})
 assert(r.stun>0&&r.v<v-10/hz,'Frenata immediata anche dopo un urto')
}
const original=stop([0,0,0,0]),tuned=stop([3,3,3,3]);
assert(tuned.v>original.v&&tuned.braking<original.braking)
console.log('Accelerazione e spazio di frenata OK')
r.intro=false;Math.random=rng(735)
for(let i=0;i<zones.length;i++){
 r.reset(i)
 assert(drive(r,{pay:true}),zones[i][0])
 assert.equal(r.money,r.fares+r.tips+r.bonus-r.fees)
}
console.log('7 turni completati con tutti i potenziamenti e ostacoli variabili')

// Compare the continuous stop forecast with the game's stepped motion
// on a real road, with an imposed constant grade for repeatability.
let error=0
for(const slope of [-.16,0,.16])for(const wet of [false,true])for(const level of [0,3]){
 const e=net.nodes[21226].out.find(edge=>edge.b.i===21227)
 const sim=new Ride(net,(x,z)=>slope*(x*e.dx+z*e.dz))
 for(const hz of [30,60,90])for(const v of [10,21,28]){
  sim.intro=false;sim.random=rng(14);sim.reset(2,false,null,[e.a,e.b,e.b,e.b])
  Object.assign(sim,{e,v,s:6,x:e.a.x+6*e.dx,z:e.a.z+6*e.dz,heading:e.dir,
   wet,tune:[0,level,0,0],move:true,cars:[],events:[],line:null})
  sim.prevWorld={x:sim.x,z:sim.z};sim.pose(0);sim.distance()
  const prediction=sim.brakingDistance
  for(let i=0;i<4*hz&&sim.v>0;i++)sim.step(1/hz,{brake:true})
  assert.equal(sim.v,0)
  error=Math.max(error,Math.abs(prediction-sim.odometer))
 }
}
assert(error<.6)
console.log('108 previsioni di frenata con pendenza costante, scarto massimo '+error.toFixed(2)+' m')

// A nearby truck or a work site in the other lane must silence
// the invitation to boost, even if it is not on a collision course.
r.reset(0)
Object.assign(r,{v:14,heading:0,range:155,cars:[],events:[],x:0,z:0})
assert(r.clearForTurbo)
r.cars.push({x:2,z:-35})
assert(!r.clearForTurbo)
r.cars.length=0
r.events.push({kind:'lavori',x:-2,z:-15,hit:true})
assert(!r.clearForTurbo)
r.events[0].kind='turbo'
assert(r.clearForTurbo)
r.light={};assert(!r.clearForTurbo)

// On the exposed bend in Via D'Aniello, the police car must be
// positioned independently of the pedestrian's offset from the rider.
{
 const {patrolSpot,frameExchange}=await import('../dist/consegna.js')
 const {PerspectiveCamera,Vector3}=await import('../dist/three.module.js')
 const e={dx:0,dz:-1,l:24,w:8.3,dir:0,a:{x:0,z:0}}
 const here={x:0,z:-1,heading:0,net:{streetAt:()=>[e]},ground:(_,z)=>-.14*z}
 const city={clearance:(x,z,u,v,len)=>len,curbBlocked:(x,z)=>Math.abs(x)>5.2||z< -4}
 for(const side of [1,-1]){
  const {car,path}=patrolSpot(here,city,{side,shift:4.4,along:1.32})
  assert(Math.abs(car.x)<e.w/2-1.3&&side*car.x>0)
  // The left-hand decision panel must stay clear of both pavements.
  for(const aspect of [568/320,852/393,4/3]){
   const cam=new PerspectiveCamera(55,aspect,.1,100)
   const face=new Vector3(4.4*side,here.ground(0,-2.32),-2.32)
   frameExchange(cam,{...here,encounter:{}},here.ground,face,side,true,city)
   cam.updateMatrixWorld()
   face.y+=1.55
   face.project(cam)
   assert(face.x>.12&&face.x<.68&&Math.abs(face.y)<.8,'Parcheggiatore visibile a destra della scelta')
  }
  assert(path.dz<0&&path.dz>=-1.68&&Math.abs(path.dx)<.1)
 }
}

const {nearbyLabel}=await import('../dist/esplora.js')
assert.equal(nearbyLabel({x:3320,z:1130}),'Mercatello')
assert.equal(nearbyLabel({x:2700,z:661}),'Pastena')
assert.equal(nearbyLabel({x:-7800,z:7100}),'Salerno')
