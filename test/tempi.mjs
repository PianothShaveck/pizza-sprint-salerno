import assert from 'node:assert/strict'
import {Ride,streets,field,rng,zones,nearbyOrders,clamp,wrap} from '../dist/corsa.js'
import {deliveryLimit,impactDelay,cooling,walkingTime} from '../dist/tempi.js'
import {quality,HOT_QUALITY} from '../dist/ordini.js'
import {dailyChallenge,itinerary} from '../dist/itinerari.js'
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
// A short standard leg still leaves time to line up with the bay.
// The first pickup, debut in Centro, difficult links and double orders
// keep the full quote. The standard scooter needs at least 24 seconds
// for 240 m at a steady 36 km/h, before starting and braking.
const short={...base,goal:{},done:2,turns:1,initial:240}
assert.equal(deliveryLimit(short),29)
assert.equal(deliveryLimit({...short,meet:2}),31)
for(const variant of [{done:0},{zone:1},{initial:680},{duo:{alt:null}},{daily:true},{zone:zones.length}]){
 const ride={...short,...variant}
 assert.equal(deliveryLimit(ride),deliveryLimit({...ride,goal:null}))
}
const e={w:4.6,l:500}
assert(deliveryLimit({...base,route:[e],e,s:100})>standard)
assert.equal(deliveryLimit({...base,route:[e],e,s:100}),deliveryLimit({...base,route:[e],e:{l:500},s:400}))

// Price the same flat 450 m street on first visit, replay and Sprint.
// The ordinary replay asks for a 54 km/h cruise plus launch and braking.
const door={x:0,z:-450},fork={x:0,z:-225}
const approach={b:fork,l:225,dir:0,w:6}
const straight={a:fork,b:door,l:225,dir:0,w:6}
fork.out=[straight]
const familiar={...base,initial:450,turns:0,roundIndex:1,goal:door,route:[approach,straight],
 e:approach,s:0,y:30,ground:()=>30}
const direct=deliveryLimit(familiar)
assert.equal(direct,34)
assert.equal(deliveryLimit({...familiar,roundIndex:0}),46)
assert.equal(deliveryLimit({...familiar,daily:true}),46)
for(const option of [{intro:true},{bundle:{}},{duo:{alt:null}}])
 assert.equal(deliveryLimit({...familiar,...option}),43)
assert.equal(deliveryLimit({...familiar,meet:0}),direct+2)
for(const y of [20,40])assert.equal(deliveryLimit({...familiar,y}),direct+5)

// Missing the junction means an 80 m one-way spur and a bend to
// rejoin the street. Its 94 m detour fits in the original margin.
const spur={x:80,z:-225}
spur.to={a:spur,b:door,l:Math.hypot(80,225),dir:Math.atan2(-80,225),w:6}
const side={a:fork,b:spur,l:80,dir:Math.PI/2,w:6}
fork.out.push(side)
const protectedTime=deliveryLimit(familiar)
assert(protectedTime>direct&&protectedTime<=43)
side.rev={a:spur,b:fork,l:80,dir:-Math.PI/2,w:6}
assert.equal(deliveryLimit(familiar),direct)

assert.equal(impactDelay({...base,free:true},22),0)
assert.equal(impactDelay({...base,zone:0,intro:true},22),0)
assert.equal(impactDelay({...base,v:4},22),0)
assert.equal(impactDelay(base,6)+impactDelay(base,9),0)
assert.equal(impactDelay({...base,limit:23},22),2)
assert.equal(impactDelay({...base,limit:23,impactSeconds:1},22),1)
assert.equal(impactDelay({...base,limit:23,impactSeconds:2},22),0)
assert(impactDelay(base,22)>impactDelay(base,14)&&impactDelay(base,14)>0)
assert.equal(cooling(base,69),0)
for(let t=25;t<=42;t++){
 const rate=cooling(base,t-1)-cooling(base,t)
 assert(rate>0&&Math.abs(rate-(cooling(base,t)-cooling(base,t+1)))<.043)
}
assert(quality(base,27)>=HOT_QUALITY&&quality(base,26)<HOT_QUALITY)
assert(cooling(base,60)>0)
assert(quality(base,38)>=HOT_QUALITY)
assert(quality(base,12)<HOT_QUALITY)
assert(cooling(base,10)-cooling(base,20)>cooling(base,50)-cooling(base,60))
assert(quality({...base,skill:'termico'},23)>quality(base,23))
assert.equal(quality({...base,skill:'termico',damage:15},100),85)
assert(walkingTime(0)>0&&walkingTime(0)<walkingTime(90)&&walkingTime(90)<walkingTime(1000))

const data=load('salerno'),net=streets(data),ground=field(load('relief')),events=[]
// Brake inside the circle before the last tick. The scooter must be
// stationary, not just below the normal slow-roll threshold.
for(const hz of [30,60,90])for(const mode of ['stop','roll','late','outside','parking']){
 const r=new Ride(net,ground)
 r.intro=false;r.random=rng(827);r.reset(3)
 const d=new Driver()
 for(let n=0;n<150*hz&&r.range>7&&!r.finished;n++)r.step(1/hz,d.input(r))
 assert(r.range<=7&&r.done===0&&r.move)
 r.meet=mode==='parking'?0:2
 r.v=mode==='roll'?1.5:0
 r.time=(mode==='late'?.5:1.5)/hz
 if(mode==='outside')r.goal={...r.goal,x:r.x+25}
 r.step(1/hz,{brake:true})
 if(mode==='parking'){
  assert(r.encounter&&r.resolveParking(true))
 }
 if(mode==='roll'||mode==='outside')r.step(1/hz,{brake:true})
 const success=mode==='stop'||mode==='parking'
 assert.equal(r.done,success?1:0,mode+' '+hz)
 assert.equal(r.finished,!success,mode+' '+hz)
}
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

// Repeat the original shift up to the pickup. Only the test rider knows
// about the missed turn. The GPS and countdown keep the original address.
const detour=new Ride(net,ground)
function collect(zone,index,leg,seed=827){
 const r=detour
 r.random=rng(seed);r.intro=false;r.roundIndex=index
 r.offerDouble=index%2===1||zone===5&&!index||zone===4&&index%3===2
 r.reset(zone,false,null,itinerary(net,zone,index))
 for(let i=0;i<leg;i++){
  assert(take().delivered,'Arrivo diretto '+[zone,index,i])
  assert(r.depart())
 }
 return r
}
function take(exit){
 const r=detour,driver=new Driver(),{done,goal,limit}=r
 // Compare only the missed-turn allowance. If a short leg already has
 // a tighter deadline, retain it on both sides of the comparison.
 const quote=deliveryLimit({...r,goal:null}),original=Math.min(limit,quote)
 assert(limit>=quote-Math.floor(quote*.15))
 assert(limit<=quote+20)
 if(r.duo)assert.equal(limit,quote)
 if(exit){
  const i=r.route.findIndex(e=>e.b===exit.a)
  assert(i>=0)
  const path=r.route.slice(0,i+1)
  for(let e=exit;e&&path.length<3500;e=e.b.to)path.push(e)
  assert(path.at(-1).b===goal)
  driver.start(r,path)
 }
 let entered=false,wrong=false
 for(let i=0;i<180*30&&r.done===done&&!r.finished;i++){
  if(r.encounter)assert(r.resolveParking(true))
  else r.step(1/30,driver.input(r))
  if(r.e===exit&&r.s>Math.min(2,exit.l*.4))entered=true
  if(r.blockedCredits)wrong=true
 }
 assert.equal(r.limit,limit)
 return {entered:entered&&!wrong,delivered:r.done>done&&r.goal===goal,elapsed:limit-r.time,original}
}

// Missing Traversa Santa Lucia forces a 395 m loop. A waypoint, even
// when removed again, cannot earn another allowance or reset the clock.
const leg=collect(0,0,1),exit=net.nodes[637].out.find(e=>e.b.i===7606)
const ordinary=deliveryLimit({...leg,goal:null})
assert.equal(leg.limit,ordinary+19)
for(const other of [{daily:true},{duo:{alt:null}},{zone:zones.length}])
 assert.equal(deliveryLimit({...leg,...other}),ordinary)
assert.equal(deliveryLimit({...leg,intro:true,done:0}),Math.round(27+leg.initial/9.3+Math.min(18,leg.turns)*2.7))
const beforeVia=leg.time
leg.via(exit.b);leg.via(null)
assert.equal(leg.time,beforeVia)
const recovered=take(exit)
assert(recovered.entered&&recovered.delivered&&recovered.elapsed>recovered.original)
const centro=collect(1,0,0)
assert.equal(centro.limit,deliveryLimit({...centro,goal:null,zone:2})+20)
console.log('Rientro sul Lungomare, riserva unica al ritiro e primo Centro OK')

// On the actual network the straight at Arechi can be timed more
// tightly. Preserve room to start uphill in Fratte and brake downhill
// in Casa Manzo. Both are ridden from the pizzeria with normal traffic.
const flat=collect(4,1,1)
assert(flat.limit<deliveryLimit({...flat,bundle:{}}))
assert(take().delivered)
for(const [zone,index,sign] of [[5,1,1],[6,3,-1]]){
 const ride=collect(zone,index,0)
 assert(sign*(ground(ride.goal.x,ride.goal.z)-ride.y)>10)
 assert(ride.limit>deliveryLimit({...ride,ground:()=>ride.y}))
 assert(take().delivered)
}

// Optional audit of every alternative with a one-way approach or exit.
// Replay from the same seed instead of moving the scooter or the deadline.
// node test/tempi.mjs --deviazioni 827
if(process.argv.includes('--deviazioni')){
 const seed=Number(process.argv[process.argv.indexOf('--deviazioni')+1])||827
 const totals={legs:0,protected:0,choices:0,entered:0,oneWay:0,delivered:0,recovered:0,
  missed:0,deliveredMisses:0,savedMisses:0,hotBefore:0,hotAfter:0,changedStars:0}
 for(let zone=0;zone<zones.length;zone++)for(let index=0;index<4;index++){
  let originalPoints=0
  for(let stop=0;stop<3;stop++){
   const r=collect(zone,index,stop,seed),route=r.route
   totals.legs++
   const direct=take()
   assert(direct.delivered)
   if(r.limit>direct.original)totals.protected++
   const previous=quality({...r,limit:direct.original},direct.original-direct.elapsed)
   originalPoints+=previous
   if(previous>=HOT_QUALITY)totals.hotBefore++
   if(r.bill.quality>=HOT_QUALITY)totals.hotAfter++
   if(stop===2&&r.rating(originalPoints,r.jobsWon)!==r.stars)totals.changedStars++
   for(let i=1;i<route.length;i++){
    const prev=route[i-1],wanted=route[i]
    for(const other of prev.b.out){
     if(other===wanted||other===prev.rev||prev.rev&&other.rev)continue
     totals.choices++
     collect(zone,index,stop,seed)
     const t=take(other)
     if(!t.entered)continue
     totals.entered++
     if(other.rev)continue
     totals.oneWay++
     const miss=Math.cos(prev.dir-other.dir)>Math.cos(prev.dir-wanted.dir)
     if(miss)totals.missed++
     if(!t.delivered)continue
     totals.delivered++
     if(miss)totals.deliveredMisses++
     if(t.elapsed>=t.original){
      totals.recovered++
      if(miss)totals.savedMisses++
     }
    }
   }
  }
 }
 assert(totals.protected<totals.legs/3&&totals.savedMisses>0)
 console.log('Deviazioni da 4 turni per quartiere, seed',seed,totals)
}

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
