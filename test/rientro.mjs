import assert from 'node:assert/strict'
import {Ride,rng,field,streets,dist,wrap} from '../dist/corsa.js'
import {guideBack} from '../dist/rientro.js'
import {load} from './driver.mjs'

const net=streets(load('salerno')),nodes=net.nodes
const r=new Ride(net,field(load('relief')))
r.random=rng(391)
r.intro=false
r.reset(0,true)
r.traffic=()=>{} // Isolate kerb physics from random collisions and signals.
const link=(a,b)=>nodes[a].out.find(e=>e.b===nodes[b])
function start(e,m,v,lane=e.lane){
 const s=Math.max(0,e.l-m)
 Object.assign(r,{e,s,v,heading:e.dir,x:e.a.x+e.dx*s-e.dz*lane,z:e.a.z+e.dz*s+e.dx*lane,
  move:true,cell:null,odometer:0,boost:0,roll:0,steer:0,slide:0,drift:0,boundary:null,
  events:[],cars:[],line:null,crashes:0,wrong:false})
 r.pose(0);r.distance()
}

// Use real inputs all the way through the manoeuvre. A round cap must
// neither kill the speed nor teleport the body or flip the camera in place.
function through(p,hz=30){
 let warning=0,turn=0
 for(let i=0;i<10*hz;i++){
  const {x,z,heading,v}=r
  r.step(1/hz,{gas:true})
  assert(r.v>0&&!r.crashes&&!r.wrong,'Urto o arresto al nodo '+p.i)
  assert(dist(r,{x,z})<=r.v/hz+1e-6)
  if(r.boundary?.turning){
   assert.equal(r.boundary.node.i,p.i)
   assert(Math.abs(wrap(r.heading-heading))*hz<3)
   assert((v-r.v)*hz<=18.001)
   turn++
  }else if(turn)return {warning,duration:turn/hz}
  else if(r.boundary?.node===p)warning=Math.max(warning,r.boundary.m)
 }
 assert.fail('Nessuna uscita dal nodo '+p.i)
}

// Count physical edges independently of roadLimits and include even the
// 85-centimetre end of Via Raffaele Lettieri just beyond a four-way fork.
const ends=nodes.filter(p=>p.inc.length===1&&p.out.length===1&&p.inc[0].rev===p.out[0])
assert.equal(ends.length,696)
for(const p of ends){
 assert(net.limits.get(p).dead)
 start(p.inc[0],8,8)
 const {duration}=through(p)
 assert(duration>1&&duration<2.1)
 assert(Math.cos(r.heading-p.out[0].dir)>.8)
}

// Full boost on an avenue and a narrow pier, with both steering modes.
for(const hz of [30,60,90])for(const id of [7832,6521]){
 const p=nodes[id]
 start(p.inc[0],94,32)
 r.assist=id===7832;r.tune[0]=3;r.boost=5
 const {warning}=through(p,hz)
 assert(warning>75)
 assert(r.e===p.out[0])
 for(let i=0;i<hz;i++)r.step(1/hz,{gas:true})
 assert(!r.boundary&&dist(r,p)>6&&r.v>8)
}
r.tune[0]=0;r.assist=true
start(link(13883,13882),14,12)
assert(through(nodes[13881]).warning>17,'Avviso prima della curva sul tratto corto')
start(link(19130,19131),4,16)
r.step(1/60,{gas:true})
assert(!r.boundary&&r.v>=16,'Bivio ancora libero')

// Probe every one-way link in both directions. The end of a one-way
// segment is never itself a reason to take the controls.
let lanes=0
for(const p of nodes)for(const e of p.out)if(!e.rev){
 lanes++
 for(const reverse of [false,true]){
  const node=reverse?e.a:e.b
  start(e,reverse?e.l-1:1,12)
  if(reverse)r.heading=wrap(e.dir+Math.PI)
  guideBack(r,1/60,0,false,0)
  if(!r.boundary?.turning)continue
  assert.equal(r.boundary.node.i,node.i)
  assert(!r.boundary.dead&&node.out.includes(r.boundary.exit))
  assert(net.limits.get(node).closed.some(a=>Math.cos(r.heading-a)>.9))
  assert(!node.out.some(q=>Math.cos(r.heading-q.dir)>.85))
 }
}
assert.equal(lanes,8635)
// At Via Posidonia, the straight-on scenery beyond Via Giovanni Matina
// leads into a legal right turn. The through street remains untouched.
start(link(14184,1166),44,19)
assert(through(nodes[1166]).warning>35)
assert(r.e===link(1166,1167))
start(link(1165,1166),6,10)
for(let i=0;i<60;i++){
 r.step(1/60,{gas:true});assert(!r.boundary)
}

// Via Antonio Conforti ends opposite a closed spur. Even after the first
// fraction of a turn, either direction of Viale Michele Peluso is usable.
for(const side of [-1,1]){
 start(link(11446,11445),1,3)
 for(let i=0;i<120;i++){
  r.step(1/60,{gas:true,steer:i>=9&&i<18?side:0})
  if(i===8)assert(r.boundary.turning)
 }
 assert(r.e===link(11445,side>0?4857:18554))
 assert(!r.boundary&&!r.wrong&&!r.crashes)
}

// Brake during a turn, hold still, steer manually and use the explicit
// reverse action. No automatic movement or stale steering on restart.
const end=nodes[7832],road=end.inc[0]
start(road,.9,2)
for(let i=0;i<15;i++)r.step(1/60,{gas:true})
assert(r.boundary.turning)
for(let i=0;i<30;i++)r.step(1/60,{brake:true})
const {x,z,heading}=r
for(let i=0;i<30;i++)r.step(1/60,{brake:true})
assert.equal(r.v,0);assert.equal(r.heading,heading);assert.equal(dist(r,{x,z}),0)
for(let i=0;i<15;i++)r.step(1/60,{steer:1})
assert(wrap(r.heading-heading)>.12)
assert(r.reverse()&&!r.boundary)
r.step(1/60,{gas:true})
assert(!r.boundary&&r.v>0)

// The same endpoint can be a customer. Both the blue bay and the final
// metre of the street are reachable before the next order starts.
for(const bay of [true,false]){
 r.roundIndex=bay?0:1
 r.reset(0,false,road.a,[road.a,end,road.a,end])
 start(road,bay?6:.4,1.4)
 if(bay)Object.assign(r,{x:r.bay.x,z:r.bay.z})
 for(let i=0;i<30&&!r.hold;i++)r.step(1/60,{brake:true})
 assert.equal(r.done,1)
 assert.equal(!!r.bill.freeParking,bay)
 assert(r.depart()&&!r.boundary)
}
console.log('Rientro progressivo su',ends.length,'estremità,',lanes,'sensi unici, turbo, bivi e sosta')
