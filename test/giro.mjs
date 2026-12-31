import assert from 'node:assert/strict'
import {load} from './driver.mjs'
import {Ride,streets,field,rng,dist,zones} from '../dist/corsa.js'
import {roadPin,pinOn,flipPin,streetIndex,streetMatches} from '../dist/giro.js'
import {restore} from '../dist/carriera.js'
import {profile} from '../dist/profilo.js'
import {createPlaces,discover} from '../dist/luoghi.js'

const data=load('salerno'),net=streets(data),ride=new Ride(net,field(load('relief')))
const sights=createPlaces(net)
const defaults=restore(JSON.stringify({guide:false,bank:137}))
assert(defaults.tourPeople&&defaults.tourTraffic&&defaults.tourGuide&&!defaults.guide)
let raw=JSON.stringify(defaults)
const local={getItem:()=>raw,setItem:(_,s)=>raw=s}
const one=profile(local),two=profile(local)
one.config.tourTraffic=false;one.save()
two.config.tourPeople=false;two.save()
assert.deepEqual([profile(local).config.tourTraffic,profile(local).config.tourPeople],[false,false])

const all=streetIndex(net)
assert(all.length>300)
assert.equal(streetMatches(all,'trento')[0].name,'Via Trento')
assert.equal(streetMatches(all,'lungo triest')[0].name,'Lungomare Trieste')
assert.deepEqual(streetMatches(all,'---'),[])
assert.deepEqual(streetMatches(all,'èdè'),streetMatches(all,'ede'))
assert.equal(roadPin(net,NaN,0),null)
for(const entry of all){
 const p=entry.pin
 assert(p.e.a.out.includes(p.e))
 assert.equal(p.name,entry.name)
 assert.equal(p.s,p.e.l*.5)
 const flipped=flipPin(p)
 assert.equal(flipped.e,p.e.rev||p.e)
 assert(dist(flipped,p)<1e-6)
}

const pin=roadPin(net,...zones[0][1])
assert(!ride.teleport(pin)&&!ride.setTour(false,false))
ride.random=rng(754)
ride.reset(0,true,pin)
assert(ride.cars.length>0)
ride.setTour(false,true)
assert(!ride.teleport({e:pin.e,s:Infinity}))
assert(!ride.teleport({e:{...pin.e},s:2}))
assert.equal(ride.cars.length,0)
const rand=rng(827)
for(let i=0;i<180;i++){
 // Even the longest streets can be selected in the middle, not only
 // from a junction. Never use a decorative, disconnected stretch.
 const n=net.nodes[Math.floor(rand()*net.nodes.length)]
 const e=n.out[Math.floor(rand()*n.out.length)]
 const m=(.1+.8*rand())*e.l,x=n.x+e.dx*m,z=n.z+e.dz*m
 const p=roadPin(net,x,z)
 assert(p.distance<.45)
 const {odometer,seconds,charge,crashes}=ride
 assert(ride.teleport(p))
 assert(dist(p,ride)<=p.e.w/2)
 assert.equal(ride.charge,charge)
 assert.equal(ride.odometer,odometer)
 assert.equal(ride.seconds,seconds)
 assert.equal(ride.crashes,crashes)
 assert(!ride.move&&!ride.v&&!ride.waypoint&&!ride.line&&!ride.hint&&!ride.boost)
 assert(Number.isFinite(ride.x+ride.z+ride.y+ride.heading+ride.slope))
 for(let i=0;i<120;i++)ride.step(1/40,{gas:true})
 assert(!ride.cars.length&&!ride.events.length&&!ride.line&&!ride.money&&!ride.job)
 assert.equal(ride.time,Infinity)
 assert.equal(ride.done,0)
}
for(const place of sights){
 const p=roadPin(net,place.x,place.z)
 ride.teleport(p)
 ride.step(.02,{gas:true})
 assert.equal(discover(sights,ride),null)
}
ride.teleport(pin)
ride.setTour(true,false)
assert(ride.cars.length&&ride.events.length===0)
ride.via(sights.at(-1).node)
assert(ride.waypoint&&ride.route.length>1)
ride.teleport(pinOn(pin.e,0))
assert(!ride.waypoint)
ride.setTour(false,false)
ride.reset(0)
assert(!ride.free&&ride.goal&&ride.cars.length&&ride.events.some(q=>q.kind==='buca'))
assert.equal(ride.teleport(pin),false)
console.log(all.length+' vie selezionabili, 180 salti, nessuna ricompensa al salto, filtri indipendenti e ritorno alle consegne OK')
