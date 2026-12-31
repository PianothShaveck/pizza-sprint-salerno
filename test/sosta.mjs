import assert from 'node:assert/strict'
import {Ride,rng,field,streets,dist,STOP_RADIUS,zones} from '../dist/corsa.js'
import {load} from './driver.mjs'
import {inBay} from '../dist/sosta.js'
import {Controls} from '../dist/comandi.js'
const net=streets(load('salerno')),ground=field(load('relief')),r=new Ride(net,ground)
let free
for(const hz of [45,60,90])for(const at of [0,275,302]){
 Math.random=rng(827);r.reset(0)
 const taps=[[55,'left'],[110,'right']]
 if(at)taps.push([at,'right'])
 const pad=new Controls()
 for(let i=0;i<hz*31&&!r.encounter&&!r.hold;i++){
  if(taps.length&&r.odometer>=taps[0][0]){pad.down(1,taps.shift()[1],100);pad.up(1)}
  const stop=r.range<21.5
  r.step(1/hz,{steer:pad.steering(pad.read(),1/hz,r),gas:!stop,brake:stop})
 }
 assert.equal(r.crashes,0)
 assert.equal(inBay(r),!!at)
 if(at){
  assert(!r.encounter&&r.bill.freeParking)
  assert.equal(r.bill.fee+r.bill.delay,0)
  assert.equal(r.money,free)
 }else{
  assert(r.encounter&&!r.bill)
  free=r.encounter.pay.net+r.encounter.fee
 }
}
let count=0
for(let zone=0;zone<zones.length;zone++)for(let turns=0;turns<3;turns++){
 r.intro=false;r.roundIndex=turns;r.reset(zone)
 if(!r.bay)continue
 const b=r.bay
 const original=r.goal
 r.via(net.near(zones[3][2]))
 assert.equal(r.bay,b);assert.equal(r.goal,original)
 for(const x of [-b.width,b.width])for(const z of [-b.half,b.half]){
  const p={x:b.x-b.dz*x+b.dx*z,z:b.z+b.dx*x+b.dz*z}
  assert(dist(p,r.goal)<=STOP_RADIUS)
 }
 assert(inBay(b,b))
 count++
}
assert(count>=4)
console.log('Sosta gratuita tramite sterzo e freno a 45/60/90 Hz, alternative e GPS OK')
