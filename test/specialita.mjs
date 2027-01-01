import assert from 'node:assert/strict'
import {Ride,rng,field,streets,wrap,clamp,zones,nearbyOrders} from '../dist/corsa.js'
import {Controls} from '../dist/comandi.js'
import {bikes,skills,restore,train,activeSkill,buy,unlocked,price,buySkill,earnStars,parts,tierPrices} from '../dist/carriera.js'
import {creditSkill,dropSkill,turboSeconds,preciseStop} from '../dist/specialita.js'
import {HOT_BONUS,quality} from '../dist/ordini.js'
import {load,Driver} from './driver.mjs'
import {preventivo} from './pilota.mjs'
import {itinerary} from '../dist/itinerari.js'
import {createPlaces,discover} from '../dist/luoghi.js'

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
function seafront(id,installed,stop=18,earlyBoost=false,saveCharge=false){
 start(id,installed)
 const controls=new Controls(),taps=[[55,'left'],[110,'right']]
 let turbo=0,window=0,loss=0,boosted=0
 for(let i=0;i<60*60&&!r.done;i++){
  if(r.encounter){
   const {pay,walk}=r.encounter
   if(walk){
    assert(walk.quality<=pay.quality)
    if(pay.hot&&!walk.hot)assert(pay.net>walk.net)
    else assert.equal(walk.net-pay.net,pay.fee+(walk.tip-pay.tip)+(walk.fare-pay.fare))
   }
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
  const ready=id===5&&(earlyBoost?r.odometer>=105:r.chain>=2)||id===4&&r.range<90
  if(!turbo&&ready&&!saveCharge&&r.turbo())turbo=r.boost
  if(r.boost)boosted++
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
 const result={stop:r.range,grade:r.quality,hot:r.bill.hot,skill:r.bill.skill,turbo,window,loss,duration:boosted/60}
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

// Resume a save stuck at three dodges. At Casa Manzo a real bend, even
// without a roadside obstacle, can finish training on the same chassis.
const lemon=restore('{"stars":{"0":3},"bike":1,"mastery":{"slalom":3},"bank":1350}')
for(const kind of ['bonus','pass','yield','turbo'])train(lemon,{},'collect',{kind})
for(const state of [{free:true},{stock:true}])train(lemon,state,'collect',{kind:'curve'})
assert.equal(lemon.mastery.slalom,3)
function bend(){
 const driver=new Driver()
 let action,learned
 const ride=new Ride(net,ground,(kind,value)=>{
  if(kind!=='collect')return
  learned=train(lemon,ride,kind,value)
  if(value.kind==='curve')action=value
 })
 ride.setup=bikes[1];ride.skill=activeSkill(lemon)
 ride.random=rng(2346);ride.intro=false;ride.reset(6)
 for(let i=0;i<45*10&&!action;i++)ride.step(1/45,driver.input(ride))
 assert(action&&ride.curves===1&&!ride.dodges&&!ride.crashes)
 assert.equal(ride.chainLimit,7)
 return {learned,window:ride.chainWindow,skill:action.skill}
}
assert.deepEqual(bend(),{learned:'Slalom',window:7,skill:null})
assert(buySkill(lemon))
assert.deepEqual(restore(JSON.stringify(lemon)),lemon)
assert.deepEqual(bend(),{learned:null,window:12,skill:'Slalom'})
const hit=seafront(3,false),protectedHit=seafront(3,true)
assert(hit.loss>0&&Math.abs(protectedHit.loss-hit.loss*.5)<.01)
assert.equal(hit.grade,protectedHit.grade)
// Test a real stop on the waterfront just outside the inner circle.
for(const choice of ['adjust','wait','deadline','ordinary']){
 start(4,true)
 r.meet=-1;r.bay=null
 if(choice==='ordinary'){r.setup=bikes[0];r.job=null;r.skill=null}
 for(let i=0;i<60*50&&!r.park;i++){
  const brake=r.range<(choice==='ordinary'?23:18)
  r.step(1/60,{gas:!brake,brake})
 }
 assert(r.range>6&&r.range<13.7,JSON.stringify([choice,r.range,r.time,r.v,r.park,r.done]))
 if(choice==='deadline')r.time=.31
 for(let i=0;i<23&&!r.done;i++)r.step(1/60,{brake:true})
 if(choice==='adjust'||choice==='wait'){
  assert.equal(r.done,0)
  assert(r.correctingStop)
  // Reproduce the same approach in "Un cambio di binario".
  r.offerDouble=true
  r.storyJob={stat:'stopsClose',target:2}
  assert(r.correctingStop)
  r.duo={start:r.seconds,deadline:12}
  assert(r.correctingStop)
  r.duo.deadline=.4
  assert(!r.correctingStop)
  r.duo=null;r.offerDouble=false;r.storyJob=null
  if(choice==='adjust'){
   for(let i=0;i<60&&r.range>6.2;i++)r.step(1/60,{gas:true})
   assert.equal(r.park,0)
  }
  for(let i=0;i<64&&!r.done;i++)r.step(1/60,{brake:true})
 }
 assert.equal(r.done,1,choice)
 assert.equal(r.stopsClose,Number(choice==='adjust'))
}
const ordinary=seafront(4,false,14),perfect=seafront(4,true,14),early=seafront(4,true,18)
assert.equal(preciseStop({setup:bikes[4]}),6)
assert.equal(preciseStop({setup:bikes[4],free:true}),0)
assert.equal(preciseStop({setup:bikes[2]}),0)
const precisionShift={storyJob:{stat:'stopsClose',target:2},job:{kind:'clean'},stopsClose:1}
assert.equal(preciseStop(precisionShift),6)
assert.equal(preciseStop({...precisionShift,stopsClose:2}),0)
assert.equal(preciseStop({...precisionShift,free:true}),0)
assert.equal(preciseStop({setup:bikes[2],job:{kind:'precision',target:6}}),6)
assert(perfect.stop<=6&&early.stop>6)
assert.equal(perfect.skill,'Recupero')
assert.equal(perfect.next,1)
assert(early.next<.8&&ordinary.next<.8)
// At full charge the regular departure bonus is wasted. A precise stop
// still leaves one reserve, available only on the next leg's first boost.
const full=seafront(4,true,14,false,true)
assert.equal(full.skill,'Recupero')
assert(r.turbo())
assert.equal(r.charge,.25)
r.step(1/60,{brake:true})
r.credit('turbo')
assert(r.turbo())
assert.equal(r.charge,0)
seafront(4,true,14)
start(4,true)
assert(r.turbo())
assert.equal(r.charge,0)
const missed={skill:'recupero',setup:bikes[4],done:1,range:6,charge:1}
assert.equal(dropSkill(missed),'Recupero')
missed.done=2;missed.range=6.01
assert.equal(dropSkill(missed),null)
missed.charge=0
turboSeconds(missed)
assert.equal(missed.charge,0)
assert.equal(seafront(5,false).turbo,2.55)
assert.equal(seafront(5,true).turbo,3.8)
const rolling=seafront(5,true,18,true)
assert.equal(rolling.turbo,2.55)
assert(Math.abs(rolling.duration-3.8)<.02)
assert.equal(events.filter(x=>x.skill==='Cometa').length,1)

// Torrione. Accelerate, line up and react to the drafting cue after
// 300 ms. For a regular pass spend the boost earlier, before drafting.
function tow(installed,draft=true){
 start(2,installed,2)
 const pad=new Controls()
 pad.down(1,'gas',0)
 let pressed,ready,pulled,boosted
 for(let i=0;i<60*15&&!r.passes&&!r.crashes;i++){
  if(!boosted&&r.odometer>=(draft?40:14)){
   // The wider slipstream already reaches full strength by metre 20.
   if(!draft)assert(r.draft<1)
   boosted=r.turbo()
  }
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
const comet={setup:bikes[5],skill:'cometa',chain:2,chainTime:1}
comet.boost=turboSeconds(comet)
assert.equal(creditSkill(comet,'pass',false),null)
assert.equal(comet.boost,3.8)
comet.chainTime=0
comet.boost=turboSeconds(comet)
assert.equal(comet.boost,2.55)
comet.chainTime=7
assert.equal(creditSkill(comet,'curve',false),'Cometa')
assert.equal(creditSkill(comet,'curve',false),null)
assert.equal(comet.boost,3.8)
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
function pilot(r,scan){
 const driver=new Driver();let until=0,desired=0,next=0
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
  if(scan&&r.odometer>=next){next=r.odometer+2;scan(r)}
 }
 return r.done===3
}

if(process.argv.includes('--esteso')||process.argv.includes('--scoperte')){
 // --esteso begins after free exploration. --scoperte starts from an
 // empty album and scans the actual streets as the rider goes past.
 const fresh=process.argv.includes('--scoperte'),sights=createPlaces(net)
 const cfg=restore(null),purchases=[],cards=[]
 const places=[...new Map(data.pizzerie.filter(p=>p[2]).map(p=>[p[2],net.near(p)])).entries()]
  .sort((a,b)=>a[0].localeCompare(b[0],'it'))
 if(!fresh)for(const p of sights)cfg.found[p.id]=true
 let gross=0,turns=0,late=0
 const scan=fresh?r=>{
  const place=discover(sights,r,cfg.found)
  if(place){cfg.found[place.id]=true;cards.push(place.id+' '+(turns+1))}
 }:null
 const ride=new Ride(net,ground,(k,value)=>{
  if(k==='collect'||k==='drop')train(cfg,ride,k,value)
  if(k==='drop'){cfg.bank+=ride.payout;gross+=ride.payout}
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
  if(pilot(ride,scan))earnStars(cfg,record,ride)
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
  // A full workshop can precede Granata's unlock. Keep riding until
  // the expected fifth (or, with a full album, sixth) kit is available.
  if(cfg.tune.every(v=>v===3)&&purchases.length>=(fresh?5:6)&&
     purchases.length===bikes.filter(b=>unlocked(cfg,b)).length)break
 }
 const available=skills.filter((_,i)=>unlocked(cfg,bikes[i]))
 assert(available.length>=(fresh?5:6))
 const cost=parts.reduce((sum,p)=>sum+p[3],0)*tierPrices.reduce((sum,m)=>sum+m,0)+available.reduce((sum,s)=>sum+s.cost,0)
 assert.equal(gross-cfg.bank,cost)
 assert(turns<=24&&late<=turns*.2)
 if(fresh)console.log('Turni di scoperta · '+cards.join(', '))
 console.log((turns-late)+'/'+turns+' turni vinti, '+Object.keys(cfg.found).length+' cartoline, ricambi e kit acquistati per '+cost/100+' €, residuo '+cfg.bank/100+' €')
 console.log('Turni di acquisto · '+purchases.join(', '))
}

// Optional 84-shift comparison on the seven original delivery routes.
// The same driver brakes for bends and opens the throttle on straights.
// Count actual kit effects separately from the scooter's innate tuning.
if(process.argv.includes('--confronto')){
 // The tutorial's two taps must still work when replayed with a
 // restored save, including a fully tuned Limone or Golfo.
 for(const hz of [45,60,90])for(const level of [0,3])for(const [id,bike] of bikes.entries()){
  r.tune=Array(4).fill(level);start(id,level>0)
  const taps=[[55,'left'],[110,'right']],pad=new Controls()
  for(let i=0;i<hz*40&&!r.done;i++){
   if(r.encounter){assert(r.resolveParking(true));break}
   if(taps.length&&r.odometer>=taps[0][0]){
    pad.down(1,taps.shift()[1],100);pad.up(1)
   }
   const brake=r.range<6+r.v**2/(2*r.brakes)
   r.step(1/hz,{steer:pad.steering(pad.read(),1/hz,r),gas:!brake,brake})
  }
  assert(r.done===1&&r.crashes===0&&r.passes>=1&&r.dodges>=2,bike.name+' '+level+' '+hz+' Hz')
 }
 console.log('36 consegne di prova con due tocchi a 45, 60 e 90 Hz')
 const rows=[]
 let uses
 const ride=new Ride(net,ground,(name,value)=>{
  if(value?.skill)uses++
  if(name==='turbo'&&ride.cometBoost)uses++
  if(name==='drop'&&ride.skill==='termico'&&quality({...ride,skill:null})<value.quality)uses++
 })
 for(const level of [0,3])for(const [id,bike] of bikes.entries()){
  let won=0,seconds=0,stars=0,score=0,money=0,crashes=0,peak=0
  uses=0
  ride.setup=bike;ride.tune=Array(4).fill(level);ride.skill=level?skills[id].key:null
  for(let zone=0;zone<zones.length;zone++){
   ride.random=rng(827+zone);ride.roundIndex=0;ride.intro=false
   ride.reset(zone,false,null,itinerary(net,zone,0))
   const driver=new Driver()
   for(let i=0;i<30*300&&!ride.finished;i++){
    if(ride.encounter)ride.resolveParking(true)
    const pad=preventivo(ride,driver.input(ride))
    if(!ride.hold&&ride.range>30&&ride.e.w>=5.1&&driver.path[driver.index]?.e===ride.e){
     const d=driver.path[driver.index].start+ride.s
     const next=driver.turns.find(t=>t.at>d-8)
     const open=Math.min(next?next.at-d:Infinity,ride.range)
     if(open>Math.max(28,ride.v**2/(1.6*ride.brakes)+12)&&Math.abs(wrap(ride.heading-ride.e.dir))<.2){
      pad.gas=true;pad.brake=false
      if(open>85&&!ride.hint&&!ride.draftSide&&ride.v>=7&&ride.v<23)ride.turbo()
     }
    }
    if(bike.stopTarget&&ride.range<13&&ride.v<7){
     const ahead=(ride.goal.x-ride.x)*Math.sin(ride.heading)-(ride.goal.z-ride.z)*Math.cos(ride.heading)
     pad.gas=ahead>0&&ride.range>bike.stopTarget-1;pad.brake=!pad.gas
    }
    ride.step(1/30,pad)
    peak=Math.max(peak,ride.v*3.6)
   }
   assert(ride.finished&&Number.isFinite(peak))
   if(ride.skill==='assetto')uses+=ride.crashes
   if(ride.done<3)continue
   won++;stars+=ride.stars;seconds+=ride.seconds;money+=ride.money;score+=ride.pts/3;crashes+=ride.crashes
  }
  assert(won>=5,bike.name)
  const mean=q=>+(q/won).toFixed(2)
  rows.push({livello:level,scooter:bike.name,vittorie:won,stelle:stars,secondi:mean(seconds),
   euro:mean(money/100),qualità:mean(score),urti:mean(crashes),usi:uses,'km/h':+peak.toFixed(1)})
 }
 console.table(rows)
}
