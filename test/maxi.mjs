import assert from 'node:assert/strict'
import {load,Driver} from './driver.mjs'
import {preventivo} from './pilota.mjs'
import {Ride,streets,field,rng} from '../dist/corsa.js'
import {hireRack,strain,HIRE,PREMIUM} from '../dist/maxi.js'
import {bikes} from '../dist/carriera.js'
import {itinerary} from '../dist/itinerari.js'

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

// Check the actual collision path. A pothole at speed or an ordinary
// impact leaves time to respond, even on a stock bike.
function collision(speed,level=0,model=0,skill=null,value=16){
 const ride=new Ride(map,ground)
 ride.tune=[0,0,0,level];ride.setup=bikes[model];ride.skill=skill
 assert(hireRack(ride,{deliveries:3,bank:HIRE}))
 ride.v=speed;ride.impact(value,value===9?'buca':'bump')
 return ride
}
function settle(ride,hz=60){
 ride.roll=0
 for(let i=0;i<2*hz;i++)strain(ride,1/hz)
 ride.cool=0 // Two seconds exceed the ordinary collision cooldown.
 assert(!ride.maxi.lost&&Math.abs(ride.maxi.offset)<.001)
 assert(ride.maxi.strain>0&&ride.maxi.strain<.28)
}
for(const hz of [30,60,120]){
 const pothole=collision(21,0,0,null,9)
 assert(pothole.maxi.strain>.28&&Math.abs(pothole.maxi.offset)>.2)
 settle(pothole,hz)
 const careful=collision(14)
 settle(careful,hz)
 careful.v=8;careful.impact(16,'bump')
 settle(careful,hz)
 const corner=collision(14)
 corner.roll=.56;corner.v=19
 for(let i=0;i<hz/2;i++)strain(corner,1/hz)
 assert(corner.maxi.lost)
}
// Upgrades soften impacts. Neither the highest level nor Assetto
// guarantees a payout after a fast crash or repeated hard contacts.
assert(collision(17.3).maxi.lost)
assert(!collision(17.3,1).maxi.lost)
assert(collision(18,1).maxi.lost)
assert(!collision(18,3).maxi.lost)
assert(collision(20.8,3,3).maxi.lost)
assert(!collision(20.8,3,3,'assetto').maxi.lost)
for(const [id,bike] of bikes.entries()){
 const fast=collision(24,3,id,id===3?'assetto':null)
 assert(fast.maxi.lost&&fast.bag===0,bike.name)
}
const repeated=collision(17,3,3,'assetto')
settle(repeated)
repeated.v=17;repeated.impact(16,'bump')
assert(repeated.maxi.lost&&repeated.bag===0)

let secured=0,missed=0
for(let i=0;i<7;i++){
 const run=maxi=>{
  begin(i)
  assert.equal(rider.maxi,null)
  if(maxi)assert(hireRack(rider,wallet))
  const driver=new Driver()
  for(let k=0;k<9000&&!rider.finished;k++){
   if(rider.encounter)rider.resolveParking(true)
   const load=rider.maxi
   rider.step(1/30,preventivo(rider,driver.input(rider)))
   if(load!==rider.maxi){
    assert(!rider.maxi.lost&&rider.maxi.strain===0&&rider.maxi.dent===0)
    assert.equal(rider.bag,PREMIUM)
   }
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

// Optional balance check. Run once with --serie=2340 and once with
// --serie=8900. Each profile repeats the same 27 rounds after the first
// tutorial round, when the Maxi becomes available. No edits to traffic,
// time, collision state or speed. The net column covers the rack alone.
const series=process.argv.find(arg=>arg.startsWith('--serie='))
if(series){
 const seed=Number(series.slice(8))
 assert(Number.isSafeInteger(seed))
 const rows=[]
 for(const style of ['centro','prudente','turbo']){
  for(const [model,parts] of [[0,[0,0,0,0]],[0,[0,0,0,1]],[3,[3,3,3,3]]]){
   let rewards=0,delivered=0,wins=0,hits=0
   let kept=0
   const ride=new Ride(map,ground,(name,value)=>{
    if(name==='drop'){delivered++;if(value.maxi)kept++}
   })
   ride.setup=bikes[model];ride.skill=model===3?'assetto':null
   ride.tune=parts;ride.intro=false
   for(let t=1;t<28;t++){
    const zone=t%7,round=Math.floor(t/7)
    ride.random=rng(seed+t);ride.roundIndex=round
    ride.offerDouble=round%2===1||zone===5&&!round||zone===4&&round%3===2
    ride.reset(zone,false,null,itinerary(map,zone,round))
    ride.wet=zone===2||zone===6
    assert(hireRack(ride,{deliveries:3,bank:HIRE}))
    const driver=new Driver()
    for(let i=0;i<600*45&&!ride.finished;i++){
     if(ride.encounter){
      const {pay,walk}=ride.encounter
      assert(ride.resolveParking(!walk||pay.net>=walk.net))
     }
     let keys=driver.input(ride)
     if(style==='prudente'){
      keys=preventivo(ride,keys)
      if(ride.v>=14.5)keys.gas=false
     }else if(style==='turbo'){
      const space=Math.min(ride.range,ride.instr?.m??Infinity)
      if(space>87&&ride.turboReady&&ride.v>=14)ride.turbo()
      if(ride.boost&&space>ride.brakingDistance+12){keys.gas=true;keys.brake=false}
     }
     ride.step(1/45,keys)
    }
    assert(ride.finished)
    if(ride.done===3){wins++;rewards+=kept}
    kept=0
    hits+=ride.crashes
   }
   rows.push({guida:style,mezzo:bikes[model].name,bauletto:parts[3],vittorie:wins,
    urti:hits,consegne:delivered,premi:rewards,netto:(rewards*PREMIUM-27*HIRE)/100})
  }
 }
 console.table(rows)
}
