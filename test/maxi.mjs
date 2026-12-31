import assert from 'node:assert/strict'
import {load,Driver} from './driver.mjs'
import {preventivo} from './pilota.mjs'
import {Ride,streets,field,rng} from '../dist/corsa.js'
import {hireRack,strain,HIRE,PREMIUM} from '../dist/maxi.js'

const map=streets(load('salerno')),ground=field(load('relief'))
const wallet={deliveries:3,bank:1000}
let drops=[],spills=0
const rider=new Ride(map,ground,(name,value)=>{
 if(name==='drop'){drops.push(value);wallet.bank+=value.net}
 if(name==='slip')spills++
})
function begin(id=0){
 drops=[];spills=0;wallet.bank=1000
 rider.random=rng(827);rider.intro=false;rider.reset(id)
}
begin()
assert(!hireRack(rider,{deliveries:2,bank:900}))
assert(!hireRack(rider,{deliveries:4,bank:HIRE-1}))
rider.reset(0,true)
assert(!hireRack(rider,wallet))
begin()
rider.daily=true
assert(!hireRack(rider,wallet))
rider.daily=false
assert.equal(wallet.bank,1000)
// A boost can be the first accelerator input. The rack must already be
// attached at ignition, and subsequent throttle inputs cannot hire it again.
assert(rider.turboReady)
assert(hireRack(rider,wallet))
assert(rider.turbo())
assert(!hireRack(rider,wallet))
assert.equal(wallet.bank,1000-HIRE)
assert.equal(rider.money,-HIRE)
assert.equal(rider.bag,PREMIUM)
const bag=rider.bag
rider.roll=.56;rider.v=21
for(let i=0;i<12;i++)strain(rider,1/60)
assert(!rider.maxi.lost)
rider.roll=0
for(let i=0;i<60;i++)strain(rider,1/60)
assert.equal(rider.maxi.strain,0)
rider.roll=.56
for(let i=0;i<120;i++)strain(rider,1/60)
assert.equal(spills,1)
assert.equal(rider.bag,bag-PREMIUM)
rider.impact(18,'bump')
assert.equal(spills,1)
begin()
assert(hireRack(rider,wallet))
rider.v=4;rider.impact(16,'bump')
assert(!rider.maxi.lost&&rider.maxi.strain>.28)
for(let i=0;i<60;i++)strain(rider,1/60)
assert.equal(rider.maxi.strain,0)
rider.v=18;rider.cool=0;rider.impact(16,'bump')
assert(rider.maxi.lost&&spills===1)
let secured=0,missed=0
for(let i=0;i<7;i++){
 const run=maxi=>{
  begin(i)
  assert.equal(rider.maxi,null)
  if(maxi)assert(hireRack(rider,wallet))
  const driver=new Driver()
  for(let k=0;k<9000&&!rider.finished;k++){
   if(rider.encounter)rider.resolveParking(true)
   rider.step(1/30,preventivo(rider,driver.input(rider)))
  }
  assert.equal(rider.done,3)
  assert.equal(wallet.bank-1000,rider.money)
  return rider.money
 }
 const base=run(false),total=run(true),won=drops.filter(b=>b.maxi).length
 assert.equal(spills,3-won)
 assert.equal(total-base,won*PREMIUM-HIRE)
 secured+=won;missed+=spills
}
assert(secured>0&&missed>0)
console.log('Maxi, 7 confronti sullo stesso percorso, '+secured+' premi e '+missed+' persi, nessun doppio addebito')
