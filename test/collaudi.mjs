import {PhysicsClock} from '../dist/passo.js'
import {roadField} from '../dist/pendenza.js'
import assert from 'node:assert/strict'
import {load,Driver} from './driver.mjs'
import {preventivo} from './pilota.mjs'
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {itinerary} from '../dist/itinerari.js'
import {loadStack} from '../dist/maxi.js'
import {tests,record,score,medals,total,fit,reserve} from '../dist/collaudi.js'
import {restore,saveKey} from '../dist/carriera.js'
import {testGhost} from '../dist/sfida.js'
import {profile} from '../dist/profilo.js'
const net=streets(load('salerno')),ground=roadField(field(load('relief')),net),rows=[]
const cfg=restore(JSON.stringify({bank:25000,tune:[3,3,3,3],deliveries:121,bike:0}))
const hz=Number(process.argv[2])||30
for(const exam of tests){
 const {seed,zone,index}=exam
 const route=itinerary(net,zone,index)
 const storage=new Map(),storageAPI={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
 const ghost=testGhost(exam,storageAPI)
 Math.random=rng(seed)
 // For the reference run use a faster cruise on heat-sensitive orders.
 // Explicit benchmark speeds always override the reference policy.
 const cruise=process.argv[2]?Number(process.argv[3])||17.5:exam.metric==='stopsHot'?21:17.5
 const d=new Driver(cruise),r=new Ride(net,ground)
 Object.assign(r,{intro:false,roundIndex:index,random:rng(seed),tune:cfg.tune,cup:true,exam})
 r.reset(zone,false,null,route)
 r.wet=exam.sky==='rain'
 if(exam.maxi)loadStack(r)
 assert(!record(cfg,r))
 ghost.track(r)
 r.emit=(event,b)=>{
  if(event==='drop')ghost.deliver(r,b,score(r)===exam.target)
  if(event==='next')ghost.track(r)
 }
 assert.equal(r.meet,-1)
 const timer=new PhysicsClock()
 for(let j=0;j<600*hz&&!r.finished;j++)for(let n=timer.advance(1/hz);n>0&&!r.finished;n--){
  if(r.encounter)r.resolveParking(true)
  let input=preventivo(r,d.input(r))
  // Approach the inner circle instead of stopping at the outside edge.
  if(exam.metric==='stopsClose'&&r.range<9&&!r.hold&&r.range>5.5&&r.v<5)input={gas:true}
  r.step(timer.step,input);ghost.track(r)
 }
 if(r.done===3&&score(r)===exam.target){
  assert(ghost.saved,'Missing trace '+exam.id)
  assert.equal(testGhost(exam,storageAPI).best.time,Math.round(r.seconds*10)/10)
  assert(!testGhost(tests[(exam.id+1)%28],storageAPI).best)
 }else assert(!ghost.saved)
 rows.push([exam.id,r.done,score(r)+'/'+exam.target,Math.round(r.seconds*10)/10,exam.gold,record(cfg,r)])
}
console.log(rows.map(r=>r.join(' ')).join('\n'))

assert.equal(tests.length,28)
assert.equal(new Set(tests.map(t=>t.zone+'-'+t.index)).size,28)
assert(rows.every(r=>r[1]===3))
if(!process.argv[2])assert(rows.every(r=>r[5]>0))
assert.deepEqual(restore(JSON.stringify(cfg)),cfg)
const saved={tune:[3,3,3,3],bank:90000,times:tests.map(t=>t.gold*1000)}
const full=restore(JSON.stringify(saved))
assert.equal(reserve(full),.5)
for(let i=0;i<4;i++){
 assert.equal(total(full,i),14)
 assert(fit(full,i)&&fit(full,i)&&fit(full,i)&&!fit(full,i))
}
assert.equal(full.bank,28000)
assert.deepEqual(restore(JSON.stringify(full)),full)
full.times[0]+=100
assert.equal(reserve(full),.25)
full.times[1]=0
assert.equal(reserve(full),0)
const bad=restore(JSON.stringify({tune:[3,3,3,2],pro:[-1,4,3,3],times:[-1,1e30,7.1,'1',false]}))
assert.deepEqual(bad.pro,[0,0,0,0])
assert(!bad.times.some(Boolean))
assert(!fit(bad,0))
let value=JSON.stringify(saved)
const store={getItem:k=>k===saveKey?value:null,setItem(k,v){assert.equal(k,saveKey);value=v}}
const a=profile(store),b=profile(store),levels=b.config.pro
assert(fit(a.config,0)&&fit(b.config,0))
assert(a.save()&&b.save())
assert.equal(b.config.pro,levels)
assert.equal(b.config.bank,86800)
assert(fit(a.config,1)&&fit(b.config,2))
assert(a.save()&&b.save())
assert.deepEqual(restore(value).pro,[1,1,1,0])
assert.equal(restore(value).bank,80400)
const r=new Ride(net,ground)
const grip=r.grip
r.pro=[3,3,3,3];r.reserveBoost=.5
assert.equal(r.grip,grip*1.12)
r.wet=true
assert.equal(r.grip,grip*.91*1.21)
r.credit('pass')
assert(Math.abs(r.kick-1.1)<1e-6)
r.impact(12,'bump');assert.equal(r.damage,3)
r.cool=0;r.impact(12,'bump');assert.equal(r.damage,15)
r.charge=1
assert(r.turbo());assert.equal(r.charge,.5)
r.boost=0;r.charge=1
assert(r.turbo());assert.equal(r.charge,0)
r.skill='recupero';r.done=1;r.reserveLeg=1;r.reserveUsed=false;r.reserveBoost=.25
r.boost=0;r.charge=1
assert(r.turbo());assert.equal(r.charge,.5)
r.charge=0
r.stun=r.boost=0;r.v=20;r.cars=[];r.events=[]
r.step(1/30,{brake:true})
assert(r.charge>.012&&r.charge<.026)
console.log('28 collaudi, salvataggi, officina, effetti e fantasmi OK')
