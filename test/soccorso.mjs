import assert from 'node:assert/strict'
import {Ride,streets,field,rng,clamp,dist} from '../dist/corsa.js'
import {Controls} from '../dist/comandi.js'
import {roadField} from '../dist/pendenza.js'
import {resetSoccorso,soccorso} from '../dist/soccorso.js'
import {load} from './driver.mjs'

const net=streets(load('salerno')),ground=roadField(field(load('relief')),net)
function start(zone,seed,flags={}){
 const log=[]
 const ride=new Ride(net,ground,(event,data)=>{
  if(event==='sirena'||event==='collect'&&data.kind==='soccorso')log.push({event,data})
 })
 Object.assign(ride,{random:rng(seed),streetSeed:0x5ace951a,intro:false,roundIndex:0},flags)
 ride.reset(zone,!!flags.free)
 return {ride,log}
}

function onRoad(x,z){
 return net.streetAt(x,z).some(e=>{
  const u=x-e.a.x,v=z-e.a.z,s=clamp(u*e.dx+v*e.dz,0,e.l)
  return Math.hypot(u-e.dx*s,v-e.dz*s)<=e.w/2
 })
}

// Use the full 4.9 × 2.05 m body, including both ends in a bend.
function checkPose(r,q){
 assert(Number.isFinite(q.x+q.z+q.dir+q.v+q.gap))
 assert(q.alpha>=0&&q.alpha<=1)
 const dx=Math.sin(q.dir),dz=-Math.cos(q.dir)
 for(const a of [-2.45,2.45])for(const b of [-1.025,1.025])
  assert(onRoad(q.x+a*dx-b*dz,q.z+a*dz+b*dx))
 function separate(o,w,l){
  const u=o.x-q.x,v=o.z-q.z
  assert(Math.abs(u*dx+v*dz)>l+2.45||Math.abs(v*dx-u*dz)>w+1.025)
 }
 separate(r,.5,1.1)
 for(const c of r.cars)separate(c,c.width,c.length)
 for(const p of r.events)if(!['bonus','turbo'].includes(p.kind))separate(p,1.4,2.45)
}

// Drive an identical control ride alongside the one with the siren.
// Neither the traffic draw nor any physical or delivery state may change.
function exercise(zone,seed,action,hz){
 const {ride:r,log}=start(zone,seed)
 const {ride:baseline}=start(zone,seed,{noSirens:true})
 const pad=new Controls(),phases=new Set()
 let acted=false,prev,at,left=false
 r.charge=baseline.charge=.1
 for(let i=0;i<15*hz;i++){
  const before=r.ambulanza,age=r.seconds-at
  if(action==='left'&&!left&&r.odometer>16){
   pad.down(1,'left',100);pad.up(1);left=true
  }
  if(before&&!acted&&(action==='tap'||action==='left')&&age>.3){
   pad.down(1,before.side===1?'right':'left',100);pad.up(1)
   acted=true
  }
  const brake=action==='brake'&&age>.3&&age<1.6
  const input={gas:!brake,brake,steer:pad.steering(pad.read(),1/hz,r)}
  r.step(1/hz,input)
  baseline.step(1/hz,input)
  for(const key of ['x','z','v','heading','odometer','seconds','time','damage','crashes','money','chain','e','goal','left']){
   assert.equal(r[key],baseline[key],key)
  }
  if(log.length===2&&!phases.has('via')){
   assert.equal(r.bag-baseline.bag,75)
   assert.equal(r.charge,Math.min(1,baseline.charge+.35))
  }
  const q=r.ambulanza
  if(!q){
   if(before)break
   continue
  }
  if(!before){
   at=r.seconds
   assert.equal(log[0].event,'sirena')
   assert.equal(log[0].data.side,left?-1:1)
   if(!left)assert.equal(log[0].data.accostato,zone===4)
   assert(q.gap>=20&&dist(q,r)>20&&q.alpha===0)
  }
  checkPose(r,q)
  if(prev)assert(dist(prev,q)*hz<38)
  prev={x:q.x,z:q.z,alpha:q.alpha}
  phases.add(q.phase)
 }
 assert.equal(r.ambulanza,null)
 assert.equal(r.prossimoSoccorso,Infinity)
 assert(phases.has('arrivo')&&prev.alpha<.1)
 assert.equal(r.crashes,0)
 assert.deepEqual(r.cars.map(c=>[c.x,c.z]),baseline.cars.map(c=>[c.x,c.z]))
 if(action==='ignore'){
  assert.equal(log.length,1)
  assert.equal(r.bag,baseline.bag)
  assert.equal(r.charge,baseline.charge)
 }else{
  assert.deepEqual([...phases],['arrivo','passaggio','via'])
  assert.equal(log.length,2)
  assert.equal(log[1].data.amount,75)
 }
 for(let i=0;i<2*hz;i++)r.step(1/hz,{gas:true})
 assert.equal(r.ambulanza,null)
 assert.equal(log.length,action==='ignore'?1:2)
}
for(const hz of [30,60,90])exercise(0,826,'tap',hz)
exercise(0,826,'left',60)
exercise(3,835,'tap',45)
exercise(4,830,'brake',60)
exercise(0,829,'ignore',60)

for(const flags of [{intro:true},{free:true},{daily:true},{cup:true},{noSirens:true}]){
 const {ride,log}=start(0,826,flags)
 for(let i=0;i<60*6;i++)ride.step(1/60,{gas:true})
 assert.equal(ride.prossimoSoccorso,Infinity)
 assert.equal(ride.ambulanza,null)
 assert.equal(log.length,0)
}

// At the exact same point, a red light, a car behind the scooter or a
// roadwork cone where the player would pull over must suppress the cue.
function ready(){
 const state=start(0,826,{noSirens:true}),r=state.ride
 for(let i=0;i<60*8&&r.odometer<44;i++)r.step(1/60,{gas:true})
 assert(r.odometer>=44)
 r.noSirens=false;resetSoccorso(r)
 return state
}
for(const change of [
 r=>resetSoccorso(r,true),
 r=>r.bundle={},
 r=>r.line={next:1},
 r=>r.light={color:'red'},
 r=>r.cars.push({x:r.x-22*r.e.dx,z:r.z-22*r.e.dz,dir:r.e.dir,speed:5}),
 r=>r.events.push({kind:'lavori',x:r.x+32*r.e.dx-r.e.dz,z:r.z+32*r.e.dz+r.e.dx})
]){
 const {ride,log}=ready()
 change(ride);soccorso(ride,1/60,false)
 assert.equal(ride.ambulanza,null)
 assert.equal(log.length,0)
}
const {ride,log}=ready()
soccorso(ride,1/60,false)
for(let i=0;i<30;i++)ride.step(1/60,{gas:true})
const q=ride.ambulanza
assert(q&&q.alpha===1)
ride.cars.push({x:q.x+18*Math.sin(q.dir),z:q.z-18*Math.cos(q.dir),dir:q.dir,speed:0})
soccorso(ride,1/60,false)
assert(q.leaving&&q.alpha<1)
assert.equal(log.length,1)
ride.reset(0)
assert.equal(ride.ambulanza,null)
assert(Number.isFinite(ride.prossimoSoccorso))
console.log('Ambulanza, passaggio, gesto, premio unico, traffico e modalità escluse OK')
