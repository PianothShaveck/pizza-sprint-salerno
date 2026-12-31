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
