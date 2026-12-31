import assert from 'node:assert/strict'
import {Ride,rng,field,streets,dist} from '../dist/corsa.js'
import {roadPin,pinOn,flipPin} from '../dist/giro.js'
import {load,Driver} from './driver.mjs'

const net=streets(load('salerno')),nodes=net.nodes
const link=(a,b)=>nodes[a].out.find(e=>e.b===nodes[b])
let arrivals=0
const r=new Ride(net,field(load('relief')),name=>{if(name==='via')arrivals++})
r.random=rng(85)
const saved=nodes.map(p=>({to:p.to,cost:p.cost,out:p.out.slice(),inc:p.inc.slice()}))
const long=link(4570,7832),mark=pinOn(long,142)
assert(!r.setTourPin(mark),'Una tappa libera non sostituisce la consegna')
r.tourTraffic=false
r.reset(0,true,pinOn(long,4))

const close=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' ≠ '+b)
function choose(pin){
 const pose=()=>[r.x,r.z,r.s,r.heading,r.v,r.seconds,r.odometer,r.charge]
 const before=pose()
 assert(r.setTourPin(pin))
 assert.deepEqual(pose(),before)
 close(dist(r.waypoint,pin),0)
 close(dist(r.route.at(-1).b,pin),0)
 assert.equal(r.waypoint.name,pin.name)
 // Sum the physical route, omitting the distance already covered on
 // its first link. Only the very last edge may be a partial street.
 const first=r.route[0].base||r.route[0]
 let total=first===r.e?-r.s:first===r.e.rev?r.s-r.e.l:0
 for(const [i,e] of r.route.entries()){
  assert(e.l>0&&e.a.out.includes(e.base||e))
  if(i)assert(e.a===r.route[i-1].b)
  if(e.base)assert(i===r.route.length-1&&e.l<e.base.l)
  total+=e.l
 }
 close(r.left,total)
}

// The nearest OSM node to both markers is the departure junction.
// The actual marker is 138 m ahead, irrespective of the selected arrow.
const picked=roadPin(net,mark.x,mark.z,long)
assert(dist(r,picked.node)<14)
for(const p of [picked,flipPin(picked)]){
 choose(p)
 assert(r.route.length===1&&!r.instr)
 close(r.left,138)
}
const active=r.waypoint
for(const p of [null,{e:{}},{e:{...long},s:50},{e:long,s:NaN},{e:long,s:-1},
 {e:long,s:long.l+1},pinOn(long,5)]){
 assert(!r.setTourPin(p)&&r.waypoint===active)
}
for(let i=0;i<600&&r.waypoint;i++){
 r.step(1/60,{gas:true})
 if(r.waypoint)close(r.left,mark.s-r.s)
}
assert.equal(arrivals,1)
assert(dist(r,mark)<14&&!r.waypoint&&r.left===Infinity)

// A two-way street permits an immediate reversal. Exact endpoints are
// ordinary junctions, reachable without a zero-length last leg.
r.teleport(pinOn(long,242))
choose(mark)
assert.equal(r.instr.angle,Math.PI)
close(r.left,100)
assert(r.reverse()&&!r.instr)
close(r.left,100)
choose(pinOn(long,0));close(r.left,242)
choose(pinOn(long,long.l));close(r.left,long.l-242)
r.via(null)
assert(!r.waypoint&&r.left===Infinity)

const branch=link(3152,20284)
r.teleport(pinOn(link(3152,2862),0))
choose(flipPin(pinOn(branch,31)))
assert(r.instr.m===0&&r.instr.node===branch.a)
close(r.left,31)
const approach=link(2862,3152)
r.teleport(pinOn(approach,7))
assert(!r.waypoint)
choose(pinOn(branch,31));close(r.left,approach.l-7+31)

// Via Giovanni Matina is one-way. To reach a point already passed,
// ride the legal loop via Via Posidonia, then traverse just 20 m.
const one=link(14184,1166)
r.teleport(pinOn(one,41))
choose(pinOn(one,20))
assert(r.route[0]===one&&r.route.at(-1).base===one&&r.left>140)
const d=new Driver()
d.start(r)
for(let i=0;i<1200&&r.waypoint;i++){
 r.step(1/60,d.input(r))
 assert(!r.wrong)
}
assert.equal(arrivals,2)
assert(!r.waypoint&&r.e===one)

// The two carriageways of Lungomare Marconi pass within five metres.
// Crossing the marker on the wrong side must not dismiss the route.
const lane=link(21226,21227),parallel=link(21205,21206),pin=pinOn(lane,lane.l*.5)
r.teleport(pinOn(parallel,16))
choose(pinOn(link(21206,21207),32))
assert(!r.turns&&!r.instr,'Nessuna falsa svolta per il tratto parziale')
choose(pin)
let nearest=Infinity
for(let i=0;i<200;i++){
 r.step(1/60,{gas:true})
 nearest=Math.min(nearest,dist(r,pin))
}
assert(nearest<5&&r.waypoint&&r.left>500)
assert.equal(arrivals,2)
r.teleport(pinOn(lane,5))
assert(r.reverse()&&r.wrong)
choose(pin)
assert.equal(r.instr.angle,Math.PI)
assert(r.reverse()&&!r.instr)

// No extra nodes, changed adjacency, or leaked routing pointers in the
// original map. The delivery cache can coexist with the tour route.
assert.equal(nodes.length,saved.length)
for(const p of nodes){
 const old=saved[p.i]
 assert(p.to===old.to&&p.cost===old.cost)
 for(const key of ['inc','out'])
  assert(p[key].length===old[key].length&&p[key].every((e,i)=>e===old[key][i]))
}
r.via(lane.b)
assert(r.waypoint===lane.b)
close(r.left,lane.l-r.s)
r.reset(0)
assert(r.goal&&!r.waypoint&&r.route.at(-1).b===r.goal)
console.log('Tappe libere su rettilinei, bivi, sensi unici e carreggiate parallele OK')
