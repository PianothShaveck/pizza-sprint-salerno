import assert from 'node:assert/strict'
import {Ride,rng,field,streets,wrap,clamp,zones,nearbyOrders} from '../dist/corsa.js'
import {Controls} from '../dist/comandi.js'
import {bikes,skills,restore,train,activeSkill,buy,unlocked,price,buySkill,earnStars,parts,tierPrices} from '../dist/carriera.js'
import {creditSkill,dropSkill,turboSeconds,preciseStop} from '../dist/specialita.js'
import {HOT_BONUS} from '../dist/ordini.js'
import {load,Driver} from './driver.mjs'
import {itinerary} from '../dist/itinerari.js'
import {createPlaces} from '../dist/luoghi.js'

const data=load('salerno'),events=[],net=streets(data),ground=field(load('relief'))
const r=new Ride(net,ground,(name,value)=>{if(name==='collect')events.push(value)})
function start(id,installed,zone=0){
 r.random=rng(zone===0?827:839)
 r.skill=installed?skills[id].key:null
 r.setup=bikes[id]
 r.intro=zone===0
 r.reset(zone)
 events.length=0
}

// Drive the same opening stretch with and without each kit. The controlled
// obstacle sequence gives reproducible inputs at the two lane changes.
function seafront(id,installed,stop=18){
 start(id,installed)
 const controls=new Controls(),taps=[[55,'left'],[110,'right']]
 let turbo=0,window=0,loss=0
 for(let i=0;i<60*60&&!r.done;i++){
  if(r.encounter){
   const {pay,walk}=r.encounter
   if(walk)assert(walk.net>=pay.net+50&&walk.quality<=pay.quality)
   assert(r.resolveParking(true))
   assert.equal(r.bill.net,pay.net)
   assert.equal(r.bill.quality,pay.quality)
   break
  }
  // Granata deliberately takes the first bump. Pomodoro waits long
  // enough to cross the 85% temperature threshold on the original box.
  if(id!==3&&taps.length&&r.odometer>=taps[0][0]){
   controls.down(1,taps.shift()[1],100)
   controls.up(1)
  }
  if(!turbo&&(id===5&&r.chain>=2||id===4&&r.range<90)&&r.turbo())turbo=r.boost
  const brake=r.range<stop||id===0&&i>0&&i<21*60
  const prior=r.crashes,speed=r.v
  r.step(1/60,{steer:controls.steering(controls.read(),1/60,r),gas:!brake,brake})
  if(r.crashes>prior&&!loss)loss=speed-r.v
  window=Math.max(window,r.chainTime)
  assert(r.chainTime<=(r.chainWindow||r.chainLimit))
 }
 assert.equal(r.done,1)
 assert.equal(r.money,r.fares+r.tips+r.bonus-r.fees)
 assert.equal(r.chainLimit,7)
 const result={stop:r.range,grade:r.quality,hot:r.bill.hot,skill:r.bill.skill,turbo,window,loss}
 assert(r.depart())
 result.next=r.charge
 return result
}
const standard=seafront(0,false),insulated=seafront(0,true)
assert.equal(standard.hot,0)
assert.equal(insulated.hot,HOT_BONUS)
assert(insulated.grade>standard.grade)
assert.equal(seafront(1,false).window,7)
assert.equal(seafront(1,true).window,12)
assert.equal(events.filter(x=>x.skill==='Slalom').length,2)
assert.equal(r.chainWindow,7)
const hit=seafront(3,false),protectedHit=seafront(3,true)
assert(hit.loss>0&&Math.abs(protectedHit.loss-hit.loss*.5)<.01)
assert.equal(hit.grade,protectedHit.grade)
const ordinary=seafront(4,false,14),perfect=seafront(4,true,14),early=seafront(4,true,18)
assert.equal(preciseStop({setup:bikes[4]}),6)
assert.equal(preciseStop({setup:bikes[4],free:true}),0)
assert.equal(preciseStop({setup:bikes[2]}),0)
assert.equal(preciseStop({setup:bikes[2],job:{kind:'precision',target:6}}),6)
assert(perfect.stop<=6&&early.stop>6)
assert.equal(perfect.skill,'Recupero')
assert.equal(perfect.next,1)
assert(early.next<.8&&ordinary.next<.8)
assert.equal(seafront(5,false).turbo,2.55)
assert.equal(seafront(5,true).turbo,3.8)

// Torrione. Accelerate, line up and react to the drafting cue after
// 300 ms. For a regular pass spend the boost earlier, before drafting.
function tow(installed,draft=true){
 start(2,installed,2)
 const pad=new Controls()
 pad.down(1,'gas',0)
 let pressed,ready,pulled,boosted
 for(let i=0;i<60*15&&!r.passes&&!r.crashes;i++){
  if(!boosted&&r.odometer>=(draft?40:20))boosted=r.turbo()
  if(!pressed&&r.odometer>=11){pad.down(2,'left',0);pressed=r.seconds}
  if(pressed&&r.seconds-pressed>=.25)pad.up(2)
  if(!ready&&(draft?r.draftSide:r.odometer>25))ready=r.seconds
  if(!pulled&&r.seconds-ready>=.3){
   pad.down(3,'right',0);pad.up(3);pulled=true
  }
  const input=pad.read()
  r.step(1/60,{...input,steer:pad.steering(input,1/60,r)})
 }
 assert(boosted&&pulled&&r.passes===1&&r.drafts===Number(draft)&&r.crashes===0)
 assert.equal(r.bag,draft?90:35)
 return r.charge
}
assert(tow(false)<.65)
assert.equal(tow(true),1)
assert.equal(events.at(-1).skill,'Risucchio')
assert(Math.abs(tow(true,false)-tow(false,false)-.3)<1e-8)
assert.equal(creditSkill({skill:'scia',charge:1},'pass',false),null)
const nearFull={skill:'scia',charge:.95}
assert.equal(creditSkill(nearFull,'pass',false),'Risucchio')
assert.equal(nearFull.charge,1)
assert.equal(dropSkill({skill:'recupero',charge:0,done:3,range:5}),null)
assert.equal(turboSeconds({skill:'cometa',chain:1,chainTime:6}),1.95)
assert.equal(turboSeconds({skill:'cometa',chain:2,chainTime:0}),1.95)
console.log('Sei specialità a confronto con lo stesso scooter senza kit, sul Lungomare e a Torrione')

// Isolate each chassis on level ground with no traffic or kits. Sample
// the same 210 m of asphalt, then brake and turn from exactly 60 km/h.
function measure(ride,model,level,wet){
 ride.setup=model;ride.wet=wet;ride.tune=Array(4).fill(level)
 ride.random=rng(584);ride.reset(0)
 const dt=1/120
 let launch
 for(let i=0;i<15*120&&ride.odometer<210;i++){
  ride.step(dt,{gas:true})
  if(!launch&&ride.v>=60/3.6)launch=ride.seconds
 }
 assert(launch&&ride.odometer>=210)
 const speed=ride.v*3.6
 ride.reset(0);ride.v=60/3.6
 for(let i=0;i<2*120&&ride.v>0;i++)ride.step(dt,{brake:true})
 assert.equal(ride.v,0)
 const braking=ride.odometer
 ride.reset(0);ride.v=60/3.6
 const heading=ride.heading
 for(let i=0;i<30;i++)ride.drive(dt,1)
 const turn=Math.abs(wrap(ride.heading-heading))*180/Math.PI
 ride.impact(16,'bump')
 return {speed,launch,braking,turn,damage:ride.damage}
}
const bench=new Ride(net,()=>0)
bench.intro=false;bench.traffic=()=>{}
for(const [level,wet] of [[0,false],[3,false],[3,true]]){
 const samples=bikes.map(model=>measure(bench,model,level,wet))
 const [base,lime,gulf,red,tile,lights]=samples
 assert(lime.turn>base.turn*1.2&&lime.speed<=base.speed-7.9)
 assert(gulf.speed>=base.speed+13.9&&gulf.turn<base.turn*.9)
 assert(red.damage<base.damage*.6&&red.launch>base.launch*1.2)
 assert(tile.braking<base.braking*.85&&tile.speed<=base.speed-4.9)
 assert(lights.launch<base.launch*.8&&lights.damage>=base.damage*1.24)
 if(!level&&process.argv.includes('--esteso')){
  console.table(samples.map((q,id)=>({scooter:bikes[id].name,'km/h':+q.speed.toFixed(1),
   '0-60 s':+q.launch.toFixed(2),'frenata m':+q.braking.toFixed(2),
   'curva °':+q.turn.toFixed(1),danni:+q.damage.toFixed(1)})))
 }
}

// Optional economy check. Follow the driver's turns and use steering
// to move away from hazards or pull out of another vehicle's slipstream.
function pilot(r){
 const driver=new Driver();let until=0,desired=0
 for(let i=0;i<60*350&&!r.finished;i++){
  if(r.encounter)r.resolveParking(true)
  const input=driver.input(r)
  if(!r.hold&&r.range>28&&r.v>5&&r.e.w>=5.1&&driver.goal===r.goal&&driver.path[driver.index]?.e===r.e){
   const e=r.e,lane=(r.z-e.a.z)*e.dx-(r.x-e.a.x)*e.dz
   const d=driver.path[driver.index].start+r.s
   const turn=driver.turns.some(q=>q.at-d> -7&&q.at-d<24)
   const head=wrap(r.heading-e.dir)
   if(!turn&&Math.abs(head)<.65){
    const preferred=Math.min(1.42,e.w*.5*.45)
    if(r.hint?.m<32 && r.hint?.m>8&&r.odometer>until){
      desired=lane-Math.sign(r.hint.side)*2.5
      until=r.odometer+r.hint.m+5
    }else if((r.passSide||r.draftSide)&&r.odometer>until){
      desired=lane+(r.draftSide||r.passSide)*2.7
      until=r.odometer+43
    }
    const target=clamp(r.odometer<until?desired:preferred,1-e.w*.5,e.w*.5-1)
    input.steer=clamp(.19*(target-lane)-1.90*head,-1,1)
   }
  }
  if(r.setup.stopTarget&&r.range<13&&r.v<7){
   // Roll forward into the inner ring after braking.
   const ahead=(r.goal.x-r.x)*Math.sin(r.heading)-(r.goal.z-r.z)*Math.cos(r.heading)
   input.gas=ahead>0&&r.range>r.setup.stopTarget-1;input.brake=!input.gas
  }
  r.step(1/60,input)
 }
 return r.done===3
}

if(process.argv.includes('--esteso')){
 // The rider has already explored Salerno in free mode. The album is
 // full but the wallet, star counter and workshop start empty.
 const cfg=restore(null),purchases=[]
 const places=[...new Map(data.pizzerie.filter(p=>p[2]).map(p=>[p[2],net.near(p)])).entries()]
  .sort((a,b)=>a[0].localeCompare(b[0],'it'))
 for(const p of createPlaces(net))cfg.found[p.id]=true
 let gross=0,turns=0,late=0
 const ride=new Ride(net,ground,(k,value)=>{
  if(k==='collect'||k==='drop')train(cfg,ride,k,value)
  if(k==='drop'){cfg.bank+=value.net;gross+=value.net}
 })
 for(let turn=0;turn<28;turn++){
  // Four local pizzerias earn stars as well. Then return to the seven
  // districts, with alternate itineraries and double deliveries.
  const shop=turn>=zones.length&&turn<zones.length+4?turn-zones.length:-1
  const zone=shop>=0?7:turn<zones.length?turn:(turn-4)%zones.length
  const record=shop>=0?'p'+shop:zone,round=cfg.wins[record]||0
  const orders=shop>=0?nearbyOrders(places[shop][1],rng(451+shop)):itinerary(net,zone,round)
  const next=bikes.findIndex((b,i)=>!cfg.kits[skills[i].key]&&unlocked(cfg,b))
  const id=next>=0?next:turn%skills.length
  cfg.bike=unlocked(cfg,bikes[id])?id:0
  ride.setup=bikes[cfg.bike]
  ride.tune=cfg.tune;ride.skill=activeSkill(cfg)
  ride.random=rng(827+turn)
  ride.roundIndex=round;ride.offerDouble=round%2===1;ride.intro=false
  ride.reset(zone,false,null,orders)
  // Only successful shifts unlock stars. A timeout still leaves each
  // earlier paid delivery in the wallet, as it does in the game.
  if(pilot(ride))earnStars(cfg,record,ride)
  else{
   assert(ride.finished&&ride.time<=0,record+' #'+round)
   late++
  }
  turns++
  if(buySkill(cfg))purchases.push(skills[cfg.bike].name+' '+turns)
  // Buy one shared upgrade at a time and keep €15 for the next kit.
  const part=cfg.tune.indexOf(Math.min(...cfg.tune))
  if(!cfg.tune[part]||cfg.bank>price(cfg,part)+1500||purchases.length===skills.length)buy(cfg,part)
  assert.deepEqual(restore(JSON.stringify(cfg)),cfg)
  if(cfg.tune.every(v=>v===3)&&purchases.length===skills.length)break
 }
 const cost=parts.reduce((sum,p)=>sum+p[3],0)*tierPrices.reduce((sum,m)=>sum+m,0)+skills.reduce((sum,s)=>sum+s.cost,0)
 assert.equal(gross-cfg.bank,cost)
 assert(turns<=24&&late<=turns*.2)
 console.log((turns-late)+'/'+turns+' turni vinti, album già completo, ricambi e kit acquistati per '+cost/100+' €, residuo '+cfg.bank/100+' €')
 console.log('Turni di acquisto · '+purchases.join(', '))
}
