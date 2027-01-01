import assert from 'node:assert/strict'
import {Ride,streets,field,rng,dist,wrap} from '../dist/corsa.js'
import {load,Driver} from './driver.mjs'
import {service} from '../dist/itinerari.js'
import {roadField} from '../dist/pendenza.js'
import {Imprevisti} from '../dist/imprevisti.js'
import {Scene} from '../dist/three.module.js'

const net=streets(load('salerno')),ground=field(load('relief')),r=new Ride(net,ground)
const road=(a,b)=>net.nodes[a].out.find(e=>e.b.i===b)
const position=(e,s,lane)=>({e,s,x:e.a.x+e.dx*s-e.dz*lane,z:e.a.z+e.dz*s+e.dx*lane})
r.random=rng(257)

// Brake on the real approach. Never set the rider's pose after the stop.
function approach(e,{before=1.5,lane=0,v=14,assist=true,grade=0}={}){
  r.ground=grade?(x,z)=>grade*(x*e.dx+z*e.dz):ground
  r.reset(0,true,e.a)
  Object.assign(r,position(e,e.l-before,lane),{v,assist,wet:!!grade,heading:e.dir,
    move:true,events:[],cars:[],line:null,cell:null})
  r.prevWorld={x:r.x,z:r.z}
  r.pose(0);r.distance()
}

for(const hz of [30,60,90,120,144]){
  const dt=1/hz
  function stop(){
    for(let i=0;i<hz;i++)r.step(dt,{brake:true})
    assert.equal(r.v,0)
    const pose=[r.x,r.z,r.heading]
    for(let i=0;i<hz/2;i++)r.step(dt)
    assert.deepEqual([r.x,r.z,r.heading],pose,'Senza gas né sterzo si resta fermi')
  }
  function depart(steer=0,turbo=false){
    const start={x:r.x,z:r.z}
    if(turbo)assert(r.turbo())
    for(let i=0;i<2*hz;i++){
      const {x,z,v}=r
      r.step(dt,{gas:!turbo,steer:i<hz*.21?steer:0})
      // One integration step plus at most the same distance projected
      // onto the nearest kerb, which can belong to a different street.
      assert(dist({x,z},r)<=2*(v+19*dt)*dt+1e-8,'Nessun salto per liberarsi dal bordo')
    }
    assert(dist(r,start)>8,'Ripartenza a '+hz+' Hz')
    assert(!r.wrong&&r.crashes===0)
  }

  // Via Adolfo Cilento is wider than Lungomare Trieste. The protruding
  // semicircle used to zero the speed on every frame, even under throttle.
  const e=road(483,484)
  for(const assist of [true,false]){
    for(const grade of [0,.27,-.27]){
      approach(e,{assist,grade})
      stop()
      assert(Math.abs(dist(r,e.b)-(e.w*.5-.35))<1e-7)
      depart(0,grade<0)
      assert.equal(r.e.b.i,7630)
    }

    // Both exits of Via Luigi De Marzia are legal. A brief turn from
    // rest must win even if the waypoint is down the opposite branch.
    for(const side of [-1,1]){
      approach(road(888,3657),{assist})
      stop()
      r.via(net.nodes[side<0?3659:17030])
      depart(side)
      assert.equal(r.e.b.i,side<0?17030:3659)
    }
  }

  // Offset wheel at a short link on Via Stazio, then a straight kerb
  // on Via Irno where the nearest tangent would point against traffic.
  approach(road(14196,3031),{lane:-1.3})
  stop();depart()
  assert.equal(r.e.b.i,3032)
  approach(road(376,377))
  stop();depart()

  // Red at Torrione. Wait behind a stationary car, collect the stop
  // credit, then accelerate on green while the car clears the junction.
  const p=net.lights.points.find(p=>p.e.b.i===21227)
  approach(p.e,{before:8.8,lane:1.55,v:5})
  const c={...position(p.e,p.e.l-4.15,1.55),lane:1.55,dir:p.e.dir,speed:0,
    v:7,homeLane:1,type:'auto',width:.85,length:1.9,id:++r.vehicleId,straight:true}
  r.cars.push(c);r.planTraffic(c)
  r.seconds=15-p.offset
  for(let i=0;i<hz;i++)r.step(dt,{brake:true})
  assert(r.light?.won&&c.atRed&&!r.v)
  for(let i=0;i<4.3*hz;i++)r.step(dt,{brake:true})
  assert(r.light?.color==='green'&&!c.atRed&&c.speed>0&&r.signalWait>4)
  depart()

  // Leave the same line early, on green or after a short reaction time.
  // A slow launch by the lead car must not let us drive into its boot.
  for(const delay of [-2,0,.5]){
    approach(p.e,{before:10.1,lane:1.55,v:8})
    const lead={...position(p.e,p.e.l-4.15,1.55),lane:1.55,dir:p.e.dir,speed:0,
      v:7,homeLane:1,type:'auto',width:.85,length:1.9,id:++r.vehicleId,straight:true}
    r.cars.push(lead);r.planTraffic(lead)
    r.seconds=15-p.offset
    for(let i=0;i<Math.round(hz*(5+delay));i++)r.step(dt,{brake:true})
    assert(r.light?.won&&!r.v)
    const start={x:r.x,z:r.z}
    for(let i=0;i<Math.round(hz*(2-Math.min(0,delay)));i++){
      r.step(dt,{gas:true})
      assert(dist(r,lead)>=lead.length+.86,'Spazio dietro il paraurti')
    }
    assert.equal(r.crashes,0,'Nessuna penalità ripartendo da fermi in coda')
    assert(dist(start,r)>4,'La coda avanza al verde')
    if(delay===.5){
      for(let i=0;i<3*hz;i++)r.step(dt,{gas:true,steer:i<.3*hz?-1:0})
      assert(!r.crashes&&r.passes===1,'Il sorpasso pulito dopo la coda vale una volta')
    }
  }
}
// Two real approaches where the leading car used to wait for the scooter
// behind it to pass, or alternate its indicator at the same construction site.
const terrain=roadField(ground,net)
// A sign is optional where the verge is blocked. Its pole must never
// occupy the lane, including when a pooled object is used on the other side.
{
 const e=road(11205,11206),city={curbBlocked:()=>false,clearance:()=>50}
 const props=new Imprevisti(new Scene(),terrain,false,city)
 for(const lane of [-1.6,.8]){
  const item={...position(e,8,lane),id:1,kind:'buca',lane,dir:e.dir}
  props.update([item],item,1)
  const {sign,model}=props.active.get(1)
  assert(sign.visible)
  const lateral=lane+sign.position.z*e.dx-sign.position.x*e.dz
  assert(lateral*Math.sign(lane)>e.w*.5+.62)
  model.geometry.computeBoundingBox()
  assert(model.geometry.boundingBox.max.y<.15)
  props.update([],item,2)
 }
 city.curbBlocked=()=>true
 const hole={...position(e,8,1),id:3,kind:'buca',lane:1,dir:e.dir}
 props.update([hole],hole,3)
 assert(!props.active.get(3).sign.visible)
}
// Opposing van returning from an overtake in Via Ennio D'Aniello.
{
 const original=Math.random,seed=2719+5*11+6*107
 try{
  Math.random=rng(seed)
  const ride=new Ride(net,terrain),driver=new Driver(13),kind=service(6,5)
  Object.assign(ride,{intro:false,roundIndex:5,random:rng(seed),tableOrder:kind==='table',offerDouble:kind==='double'})
  ride.reset(6,false,null,[11183,11207,1139,8309].map(i=>net.nodes[i]))
  let passed=false
  for(let i=0;i<1200;i++){
   if(ride.encounter)ride.resolveParking(true)
   ride.step(1/30,driver.input(ride))
   const c=ride.cars.find(c=>c.id===11),q=ride.events.find(q=>q.id===71)
   if(!c||!q||dist(q,c)>5)continue
   assert.equal(q.kind,'lavori')
   const dx=c.x-q.x,dz=c.z-q.z
   if(Math.abs(dx*q.e.dx+dz*q.e.dz-.26)>c.length+.21)continue
   assert(Math.abs(dz*q.e.dx-dx*q.e.dz)>c.width+.86)
   passed=true
  }
  assert(passed)
 }finally{Math.random=original}
}
// Pin the original stops. Rotating customer addresses must not silently
// move the fixture away from the construction site that caused the jam.
for(const [zone,index,street,stops] of [
 [0,2,'Via Indipendenza',[86,15302,674,10613]],
 [6,32,'Via Belvedere',[1037,932,963,981]]
]){
  const original=Math.random,seed=2719+index*11+zone*107
  try{
    Math.random=rng(seed)
    const driver=new Driver(13),ride=new Ride(net,terrain),kind=service(zone,index)
    Object.assign(ride,{intro:false,roundIndex:index,random:rng(seed),wet:index%4===2,
      tableOrder:kind==='table',offerDouble:kind==='double',patrolShift:index%3===1})
    ride.reset(zone,false,null,stops.map(i=>net.nodes[i]))
    let waited=0,reached=false
    for(let i=0;i<5400&&!ride.finished;i++){
      if(ride.encounter)ride.resolveParking(true)
      const input=driver.input(ride)
      ride.step(1/30,input)
      if(ride.e.r[0]!==street||!ride.events.some(q=>q.kind==='lavori'&&dist(ride,q)<15))continue
      reached=true
      waited=input.gas&&!input.brake&&ride.v<.25?waited+1:0
      assert(waited<30,street+' · coda bloccata al cantiere')
    }
    assert(reached,street+' · cantiere non incontrato')
  }finally{Math.random=original}
}
console.log('Ripartenze ai bordi e in coda, sensi unici, sterzo con GPS contrario e pendenze a 5 frequenze OK')

// Optional sweep of roughly T-shaped junctions, excluding blind alleys.
// Check sustained motion only. This is not a test of route choice.
if(process.argv.includes('--rete')){
  const approaches=net.nodes.flatMap(n=>n.out).filter(e=>{
    const exits=e.b.out.filter(f=>f!==e.rev)
    return e.l>7&&r.junction(e.b)&&exits.length&&
      exits.every(f=>Math.abs(Math.abs(wrap(f.dir-e.dir))-Math.PI/2)<.5)
  })
  for(const lane of [0,.5,-.5,1.3,-1.3]){
    const stuck=[]
    for(const e of approaches){
      approach(e,{before:1,lane,v:0})
      for(let i=0;i<90;i++)r.step(1/60,{gas:true})
      const last={x:r.x,z:r.z}
      for(let i=0;i<60;i++)r.step(1/60,{gas:true})
      if(dist(r,last)<.04)stuck.push([e.a.i,e.b.i])
    }
    console.log('Scarto laterale',lane,'m ·',stuck.length,'blocchi su',approaches.length,'accessi')
    assert.deepEqual(stuck,[])
  }
}
