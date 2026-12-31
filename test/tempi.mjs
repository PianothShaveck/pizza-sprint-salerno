import assert from 'node:assert/strict'
import {Ride,streets,field,rng,zones,nearbyOrders,clamp,wrap} from '../dist/corsa.js'
import {deliveryLimit,impactDelay,cooling,walkingTime} from '../dist/tempi.js'
import {quality,HOT_QUALITY} from '../dist/ordini.js'
import {dailyChallenge} from '../dist/itinerari.js'
import {Sprint,readRecord} from '../dist/sfida.js'
import {bikes} from '../dist/carriera.js'
import {load,Driver} from './driver.mjs'
import {preventivo} from './pilota.mjs'

// Equal streets, different orders. Keep the lesson forgiving and don't
// make a daily challenge tighter just because today's seed is odd.
const base={intro:false,zone:2,done:0,meet:1,initial:400,turns:2,route:[],limit:100,damage:0,v:19}
const standard=deliveryLimit(base)
assert(Number.isFinite(standard))
assert(deliveryLimit({...base,zone:0,intro:true})>standard)
assert(deliveryLimit({...base,meet:0})>standard)
assert(deliveryLimit({...base,turns:6})>standard)
assert(deliveryLimit({...base,roundIndex:1})<standard)
assert.equal(deliveryLimit({...base,roundIndex:3,daily:true}),standard)
assert.equal(deliveryLimit({...base,free:true}),Infinity)
const e={w:4.6,l:500}
assert(deliveryLimit({...base,route:[e],e,s:100})>standard)
assert.equal(deliveryLimit({...base,route:[e],e,s:100}),deliveryLimit({...base,route:[e],e:{l:500},s:400}))
assert.equal(impactDelay({...base,free:true},22),0)
assert.equal(impactDelay({...base,zone:0,intro:true},22),0)
assert.equal(impactDelay({...base,v:4},22),0)
assert.equal(impactDelay(base,6)+impactDelay(base,9),0)
assert(impactDelay(base,22)>impactDelay(base,14)&&impactDelay(base,14)>0)
assert.equal(cooling(base,69),0)
assert(cooling(base,60)>0)
assert(quality(base,38)>=HOT_QUALITY)
assert(quality(base,12)<HOT_QUALITY)
assert(cooling(base,10)-cooling(base,20)>cooling(base,50)-cooling(base,60))
assert(quality({...base,skill:'termico'},23)>quality(base,23))
assert.equal(quality({...base,skill:'termico',damage:15},100),85)
assert(walkingTime(0)>0&&walkingTime(0)<walkingTime(90)&&walkingTime(90)<walkingTime(1000))

const data=load('salerno'),net=streets(data),ground=field(load('relief')),events=[]
const hit=new Ride(net,ground,(name,value)=>events.push({name,value}))
hit.intro=false;hit.random=rng(827);hit.reset(2)
for(let i=0;i<60;i++)hit.step(1/60,{gas:true})
const {time,seconds}=hit,delay=impactDelay(hit,19)
assert(delay>0)
hit.impact(19,'bump');hit.impact(19,'bump')
assert.equal(hit.crashes,1)
assert.equal(hit.seconds,seconds)
assert.equal(events.at(-1).value.delay,delay)
assert.equal(hit.time,time-delay)

// A near-deadline hit cannot trigger a delivery on the same step or
// issue a second timeout. The time trial clock only counts actual dt.
hit.reset(2)
for(let i=0;i<60;i++)hit.step(1/60,{gas:true})
const before=hit.seconds
hit.time=1
hit.traffic=()=>hit.impact(22,'incidente')
hit.step(1/60,{gas:true})
hit.step(1/60,{gas:true})
assert(hit.finished&&hit.time===0&&hit.done===0)
assert.equal(hit.seconds,before+1/60)
assert.equal(events.filter(x=>x.name==='timeout').length,1)

const extended=process.argv.includes('--esteso')
const entries=data.pizzerie.filter(p=>p[2]).map(p=>[p[2],net.near(p)])
const places=[...new Map(entries).entries()]
const races=Array.from({length:extended?places.length:2},(_,i)=>
 dailyChallenge(net,places,new Date(2026,11,31+i,0,1)))
function run(r,active,sprint,alleys=false){
 const driver=new Driver()
 let until=0,target=0
 sprint?.track(r)
 for(let i=0;i<300*30&&!r.finished;i++){
  if(r.encounter)assert(r.resolveParking(true))
  let keys=driver.input(r)
  if(active)keys=preventivo(r,keys)
  // The benchmark policy deliberately ignores alleys. A separate
  // stock run follows the onscreen hazard hint there, without peeking
  // into the obstacle list or changing the benchmark used elsewhere.
  if(alleys&&!r.hold&&r.range>16&&r.e.w<5.4&&r.v>5&&Math.abs(keys.steer)<.7&&r.instr?.m!==0){
   const e=r.e,lane=(r.z-e.a.z)*e.dx-(r.x-e.a.x)*e.dz
   if(r.hint?.m<=32&&r.hint.m>4&&r.odometer>=until){
    target=lane+r.hint.side>0?-1.3:1.3
    until=r.odometer+r.hint.m+12
   }
   if(r.odometer<until&&(!r.instr||r.instr.m>13))
    keys.steer=clamp(.24*(target-lane)-2*wrap(r.heading-e.dir),-1,1)
  }
  r.step(1/30,keys)
  sprint?.track(r)
 }
 assert.equal(r.done,3,'Giro incompleto '+(sprint?.day||r.stops[0].i))
}

for(const [id,skill,alleys] of [[0,null],[0,null,true],[0,'termico'],[3,'assetto']]){
 let valid=0,hot=0
 for(const d of races){
  const memory={getItem(){return this.value},setItem(_,v){this.value=v}}
  const sprint=new Sprint(d.key,memory,!!skill)
  const r=new Ride(net,ground,(k,b)=>{if(k==='drop')sprint.deliver(r,b)})
  r.daily=true;r.intro=false;r.random=rng(d.seed);r.roundIndex=d.roundIndex
  r.setup=bikes[id];r.skill=skill
  if(skill)r.tune=[3,3,3,3]
  r.reset(zones.length,false,null,d.orders)
  run(r,true,sprint,alleys)
  hot+=sprint.hot
  assert.equal(sprint.record,sprint.hot===3)
  assert.equal(!!readRecord(d.key,memory,!!skill),sprint.record)
  if(sprint.record){
   valid++
   const replay=new Sprint(d.key,memory,!!skill)
   assert(replay.ghost({seconds:.1,done:0}))
  }
 }
 if(extended||alleys)assert(valid>0)
 console.log(bikes[id].name,alleys?'di serie incl. vicoli':skill||'di serie',
  valid+'/'+races.length,'record,',hot+'/'+(races.length*3),'calde')
}

if(extended)for(const active of [false,true]){
 const r=new Ride(net,ground)
 r.intro=false
 for(const [i,[,start]] of entries.entries()){
  r.random=rng(827)
  r.reset(zones.length,false,null,nearbyOrders(start,rng(439+i)))
  run(r,active)
 }
 console.log(entries.length+' pizzerie completate',active?'con sterzate preventive':'con guida centrale')
}
