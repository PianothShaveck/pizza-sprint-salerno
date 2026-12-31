import assert from 'node:assert/strict'
import {Ride,rng,field,streets,wrap} from '../dist/corsa.js'
import {load} from './driver.mjs'

const net=streets(load('salerno')),events=[]
const r=new Ride(net,field(load('relief')),(name,item)=>{if(name==='collect')events.push(item)})
r.intro=false
const e=net.nodes[2862].out.find(q=>q.b.i===3152)
function approach(before,speed,wet=false){
 r.random=rng(257);r.wet=wet
 r.reset(0,false,e.a,[e.a,net.nodes[3153],net.nodes[3154],net.nodes[2876]])
 const s=e.l-before
 Object.assign(r,{e,s,v:speed,move:true,heading:e.dir,events:[],cars:[],assist:true,
  x:e.a.x+e.dx*s-e.dz*1.5,z:e.a.z+e.dz*s+e.dx*1.5})
 r.prevWorld={x:r.x,z:r.z};r.pose(0);r.distance();events.length=0
}

// Via Pietro Sessa. Take a ninety-degree turn even though the destination
// is straight ahead. Nothing except the pedals and handlebar changes.
for(const hz of [30,45,60,90,120,144])for(const wet of [false,true]){
 for(const assist of [false,true])for(const [speed,before,brake,hold] of [[11,4,.16,.50],[14,5,.24,.58],[17,8,.34,.72]]){
  // On wet asphalt without stabilisation, allow one extra metre
  // on entry and release the bars by heading rather than by a timer.
  const manualWet=wet&&!assist
  approach(before+(manualWet?1:0),speed,wet);r.assist=assist
  for(let i=0;i<1.6*hz&&!r.kick;i++){
   const braking=i<brake*hz
   r.step(1/hz,{gas:!braking,brake:braking,steer:manualWet?(Math.abs(wrap(r.heading-e.dir))<1.46?-1:0):i<hold*hz?-1:0})
  }
  assert.equal(r.e.b.i,10501)
  assert.equal(r.crashes,0)
  assert.deepEqual(events.map(q=>[q.kind,q.trail,q.amount]),[['curve',true,65]],[speed,hz,wet].join(' '))
  assert(r.kick>0&&!r.pulling&&r.charge===1)
  let v=r.v
  r.step(1/hz,{})
  assert(!r.pulling&&r.v<v,'Il rilascio del gas deve rallentare')
  v=r.v;r.step(1/hz,{gas:true})
  assert(r.pulling&&(r.v-v)*hz>9&&r.charge===1)
  v=r.v;r.step(1/hz,{brake:true})
  assert(!r.pulling&&!r.kick&&r.v<v)
 }
 approach(18,14,wet)
 // Braking in a straight line or swerving in the same lane pays nothing.
 for(let i=0;i<hz;i++)r.step(1/hz,{brake:i<hz*.19,gas:i>=hz*.19,steer:i<hz*.16?-1:i<hz*.32?1:0})
 assert(!r.kick&&!r.curves&&!r.pulling)
 assert(Math.abs(wrap(r.heading-e.dir))<.25)
}
console.log('Staccata a 6 frequenze, meteo, slancio sul gas e frenata a metà uscita OK')
