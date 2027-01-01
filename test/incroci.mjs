import assert from 'node:assert/strict'
import {Ride,streets,field,rng,dist} from '../dist/corsa.js'
import {Signals,trafficSeconds,waitAtRed} from '../dist/incroci.js'
import {Scene,Vector3,PerspectiveCamera} from '../dist/three.module.js'
import {load,Driver} from './driver.mjs'

const map=load('salerno'),net=streets(map),ground=field(load('relief')),lights=net.lights
const events=[],r=new Ride(net,ground,(name,value)=>events.push({name,value}))
const signs=new Signals(new Scene(),ground,lights)
const paid=()=>events.filter(o=>o.name==='collect'&&o.value.kind==='yield')

// 34 OSM signal records, including a duplicate and one off the usable graph.
assert.equal(map.cross.filter(p=>p[2]).length,34)
assert.equal(lights.points.length,32)
for(const [x,z,signal] of map.cross)if(!signal){
 assert(lights.reserved({x:x-3,z}))
 assert(lights.reserved({x:x+3,z}))
}
assert.equal(new Set(lights.points.map(p=>p.e.b)).size,32)
for(const p of lights.points){
  assert.equal(lights.approach.get(p.e).p,p)
  assert(dist(p,p.e.b)<6.01)
  for(const other of lights.points){
    if(other.group!==p.group)continue
    // Via la Carnale bends by 55° between its two stop lines.
    const parallel=other.e.r[0]===p.e.r[0]||Math.abs(Math.cos(other.e.dir-p.e.dir))>.72
    assert(Math.abs(Math.abs(other.offset-p.offset)-(parallel?0:5))<1e-8)
  }
  // The actual lit disc and its HUD cue must always agree.
  const item=signs.near.find(o=>o.p===p)
  const a=lights.approach.get(p.e),s=Math.max(0,a.s-5)
  const rider={e:p.e,x:p.x,z:p.z,heading:p.e.dir,s,v:6,paidLights:new Set(),range:Infinity}
  for(const [t,name] of [[0,'green'],[3.2,'amber'],[4.7,'red'],[9.9,'red'],[10.1,'green']]){
    rider.seconds=20+t-p.offset
    lights.tick(rider,1/60,false)
    signs.update(rider)
    assert.equal(rider.light.color,name)
    assert.deepEqual(item.lamp.children.filter(o=>o.visible).map(o=>o.name),[name])
    assert(rider.light.left>0&&rider.light.left<5.41)
  }
  // A signal above the rider should fade near the HUD and recover
  // its original material without changing the state of any other lamp.
  const camera=new PerspectiveCamera(60,1,.1,120)
  const lens=item.lamp.localToWorld(new Vector3(p.e.lane||.34,5.59,0))
  const solid=item.lamp.material,lightsOn=item.lamp.children.map(l=>l.material)
  for(const [range,y,kind] of [[6,.93,0],[6,.68,1],[6,.36,2],[6,.93,0],[15,.95,2]]){
    const depth=range/Math.hypot(1,y/Math.sqrt(3))
    camera.position.copy(lens).add(new Vector3(0,-depth*y/Math.sqrt(3),depth))
    signs.update(rider,camera)
    assert.equal(item.lamp.visible,kind!==0)
    if(kind===1){
      assert(item.lamp.material.opacity<1&&item.lamp.material.opacity>0)
      assert.equal(solid.opacity,1)
    }
    if(kind===2){
      assert.equal(item.lamp.material,solid)
      item.lamp.children.forEach((v,i)=>assert.equal(v.material,lightsOn[i]))
    }
    assert.deepEqual(item.lamp.children.filter(o=>o.visible).map(o=>o.name),['green'])
  }
  if(item.person){
    const {x,z}=item.person.getWorldPosition(new Vector3())
    for(const f of net.streetAt(x,z)){
      const u=x-f.a.x,v=z-f.a.z,s=Math.max(0,Math.min(f.l,u*f.dx+v*f.dz))
      assert(Math.hypot(u-f.dx*s,v-f.dz*s)>f.w*.5+.69,'Persona fuori da tutte le corsie')
    }
  }
  rider.heading+=Math.PI
  lights.tick(rider,1/60,false)
  assert.equal(rider.light,null,'Niente segnale in direzione opposta')
}

// Crossings span the entire road, including the opposite carriageway.
const crossing=lights.points.filter(p=>p.walk)
assert.equal(crossing.length,28)
for(const p of crossing){
 const display=new Signals(new Scene(),ground,{points:[p]})
 const {e,walk}=p,rider={heading:e.dir,v:0,x:p.x-e.dx*7,z:p.z-e.dz*7,free:true}
 const item=display.near[0]
 let centre=false
 for(let frame=0;frame<=320;frame++){
  const t=frame/30
  rider.seconds=20-p.offset+Math.min(4,t)
  rider.signalWait=Math.max(0,t-4)
  display.update(rider)
  const {position,children}=item.person
  assert(position.toArray().every(Number.isFinite))
  if(t<4.6)assert.equal(position.x,walk.side)
  if(t>=9.8)assert(Math.abs(position.x+walk.far)<.00001)
  if(Math.abs(position.x)<.4){
   assert.equal(item.state,'red')
   assert.equal(position.z,-walk.along)
   if(Math.abs(children[2].rotation.x)>.05)centre=true
  }
 }
 assert(centre,'Passi sulle strisce per '+e.b.i)
 const {x,z}=item.person.getWorldPosition(new Vector3())
 for(const f of net.streetAt(x,z)){
  const u=x-f.a.x,v=z-f.a.z,s=Math.max(0,Math.min(f.l,u*f.dx+v*f.dz))
  assert(Math.hypot(u-f.dx*s,v-f.dz*s)>f.w*.5+.69,'Marciapiede di arrivo')
 }
 rider.tourPeople=false
 display.update(rider)
 assert.equal(item.person.visible,false)
}
{
 const p=crossing.find(p=>p.e.b.i===21201),{e,walk}=p
 const display=new Signals(new Scene(),ground,{points:[p]})
 const car={x:p.x+e.dx*walk.along,z:p.z+e.dz*walk.along,speed:0,length:2,dir:e.dir}
 for(let frame=0;frame<300;frame++){
  display.update({x:p.x,z:p.z,heading:e.dir,v:0,seconds:20-p.offset+frame/30,cars:[car]})
  assert.equal(display.near[0].person.position.x,walk.side,'Passaggio occupato davanti al Marconi')
 }
}

// Ride from the real Torrione spawn, using the same steering and brake as
// the game. Stop for the first red and resume the entire three-order shift.
function start(){
  Math.random=rng(827)
  r.intro=false;r.reset(2)
  events.length=0
}
for(const hz of [30,60,90]){
  start()
  const driver=new Driver()
  let stop=false,balance,when,freeze,seen,green=false,combo,wall
  for(let i=0;i<130*hz&&!r.finished;i++){
    const q=r.light
    if(q&&!seen)seen=q.p
    if(!stop&&!green&&q?.color==='red'&&q.m<6+r.v**2/(2*r.brakes)){
      assert(q.m>10)
      stop=true;balance=r.bag
    }
    if(stop&&q.won&&!when){
      assert(q.window)
      assert.equal(r.bag,balance+35)
      when=r.seconds;wall=trafficSeconds(r);freeze=r.time;combo=r.chainTime
    }
    if(stop&&q.color==='green'){
      assert(trafficSeconds(r)>wall+1,'I semafori e gli altri veicoli avanzano')
      assert(Math.abs(r.seconds-when)<.05,'Cronometro e Doppia fermi al rosso')
      assert(Math.abs(combo-r.chainTime)<.05,'Serie protetta durante lo stop')
      assert(Math.abs(r.time-freeze)<.05,'Il tempo di attesa non raffredda la pizza')
      stop=false;green=true
      if(hz!==60)break
    }
    if(r.encounter)r.resolveParking(true)
    const input=driver.input(r)
    r.step(1/hz,stop?{...input,gas:false,brake:hz===60||r.v>=.45}:input)
  }
  assert(green)
  assert.equal(paid().length,1)
  assert(r.paidLights.has(seen.group))
  if(hz===60)assert.equal(r.done,3)
}

// No cash, bonus time or chain farming on a second cycle. A rider can
// ignore the offer altogether, with exactly the same controls and damage.
start()
assert.equal(r.paidLights.size,0)
const p=lights.points.find(p=>p.e.b.i===21227),e=p.e
Object.assign(r,{e,s:e.l-6,heading:e.dir,range:Infinity,seconds:15-p.offset,
  v:8,charge:0,cool:0,free:true,time:30,limit:40})
lights.tick(r,1/60,false)
r.v=0
for(let i=0;i<20;i++)lights.tick(r,1/60,true)
assert.equal(r.charge,.35)
assert(waitAtRed(r,1/60,false)>0)
assert.equal(waitAtRed(r,1/60,true),0,'Il gas interrompe la pausa')
assert.equal(paid().length,1)
assert.equal(paid()[0].value.amount,0)
assert.equal(r.chain,0)
r.seconds+=10
const before=r.time
for(let i=0;i<60;i++)lights.tick(r,1/60,true)
assert.equal(r.time,before)
assert.equal(waitAtRed(r,1/60,false),0,'Nessuna pausa nei giri successivi')
assert.equal(paid().length,1)
r.light=null
r.v=20
lights.tick(r,1/60,false)
assert.equal(r.v,20)
assert.equal(r.damage,0)
assert.equal(paid().length,1)

// The same crossing vehicle must not grant an automatic right of way
// to the rider facing a red signal.
r.cars=[]
const node={x:r.x+6*Math.sin(r.heading),z:r.z-6*Math.cos(r.heading)}
const incoming={junction:node,dir:r.heading+Math.PI/2,length:1.9}
r.light={p:node,color:'green',m:6}
assert(r.mustYield(incoming,8))
r.light.color='red'
assert(!r.mustYield(incoming,8))
// Three cars queue over real OSM links. Even the third clears the crossing
// on the next green. Brake lamps are wired to the actual wheel speed.
start()
r.events=[];r.cars=[];r.move=true
for(const [d,v] of [[19,8.5],[30,9.3],[43,9.7]]){
  const lane=1.55,s=e.l-d
  const c={x:e.a.x+e.dx*s-e.dz*lane,z:e.a.z+e.dz*s+e.dx*lane,s,e,lane,dir:e.dir,
    speed:v,v,homeLane:1,type:'auto',width:.85,length:1.9,id:++r.vehicleId,straight:true}
  r.cars.push(c);r.planTraffic(c)
}
r.seconds=13.1-p.offset
const cars=r.cars
for(let j=0;j<660;j++){
  const v=cars.map(c=>c.speed)
  r.seconds+=1/60;r.traffic(1/60)
  for(let i=0;i<cars.length;i++){
    const c=cars[i]
    if(i)assert(dist(c,cars[i-1])>4.5)
    if(j<410){
      assert.equal(c.e,e)
      assert(e.l-c.s>c.length+2.2)
      assert((v[i]-c.speed)*60<9)
    }
    if(j===405)assert(c.speed<.05&&c.braking&&c.atRed)
  }
}
assert(cars.every(c=>c.e!==e))
const close={e,s:e.l-5,length:1.9,v:10,speed:10}
assert.equal(lights.limit(close,10,13.2-p.offset),10,'Non inchiodare sotto la lanterna')

for(let seed=820;seed<850;seed++){
  Math.random=rng(seed);r.reset(2)
  for(const q of r.events)if(!['bonus','turbo'].includes(q.kind))assert(!lights.reserved(q))
}
console.log('32 lanterne, precedenze e coda, attesa facoltativa, 3 frequenze, nessun doppio bonus OK')


// A cleared crossing still takes up a slot when the street is repopulated.
// Check all districts on the actual map, also after subsequent refreshes.
let slots=0
for(let zone=0;zone<7;zone++)for(let seed=0;seed<8;seed++){
 const rider=new Ride(net,ground)
 rider.random=rng(3001+seed)
 rider.intro=false
 rider.reset(zone)
 for(let i=0;i<3;i++){
  for(const item of rider.events)if(['buca','lavori','portiera','incidente','dosso'].includes(item.kind))
   assert(!lights.onStripes(item),item.kind+' sulle strisce')
  for(const gap of rider.gaps){
   slots++
   assert(lights.onStripes(gap))
   assert(!rider.events.includes(gap))
  }
  assert(rider.gaps.length+rider.events.length<=30)
  rider.populate()
 }
}
assert(slots>0)
console.log('Attraversamenti liberi in 7 quartieri, 56 partenze e 112 aggiornamenti')
