import assert from 'node:assert/strict'
import {Ride,streets,field,rng,zones,dist} from '../dist/corsa.js'
import {monumenti} from '../dist/monumenti.js'
import {createPlaces,discover,nearestPlace,postcard} from '../dist/luoghi.js'
import {load,Driver} from './driver.mjs'

const net=streets(load('salerno')),ground=field(load('relief'))
const ride=new Ride(net,ground),places=createPlaces(net)
const starts=zones.map(zone=>net.near(zone[1]))
assert.equal(places.length,14)
assert.equal(new Set(places.map(p=>p.id)).size,places.length)
const views=new Set()
for(const p of places){
 assert.equal(dist(p,p.node),0)
 assert(p.node.inc.length&&p.node.out.length&&p.street)
 assert(p.radius>=14&&p.radius<=22)
 for(const q of places)if(p!==q)assert(dist(p,q)>p.radius+q.radius)
 const svg=postcard(p)
 assert(svg.startsWith('<svg ')&&svg.endsWith('</svg>'))
 assert(svg.includes('viewBox="0 0 360 240"')&&svg.includes('<title>'+p.name+'</title>'))
 assert(!/<script|<image|href=|\sid=|url\(/i.test(svg))
 views.add(svg.replaceAll(p.name,''))
 assert.equal(postcard(p),svg)
}
assert.equal(views.size,places.length)

// Compare all eleven 3D subjects to their surveyed anchors. A viewpoint
// is separate from the anchor: the stadium centre is inside the field.
const landmarks=monumenti().map(m=>({x:(m.lon-14.76)*84450,z:(40.67-m.lat)*111050}))
for(const p of places)if(!['villa','pastena','manzo'].includes(p.id)){
 assert(landmarks.some(pt=>dist(p.landmark,pt)<.2),p.name)
}
const hill=places.find(p=>p.id==='manzo'),shore=places.find(p=>p.id==='pastena')
assert.equal(hill.street,'Via Casa Manzo')
assert(ground(hill.x,hill.z)>190)
assert.equal(shore.street,'Lungomare Guglielmo Marconi')
assert(ground(shore.x,shore.z)<10)

let metres=0
const album={}
for(const [i,p] of places.entries()){
 // A free start at the marker, turning in place and the first few metres
 // with the motor running are not a discovery.
 ride.reset(0,true,p.node)
 assert.equal(nearestPlace(places,ride),p)
 assert.equal(discover(places,ride),null)
 ride.reverse()
 for(let k=0;k<30;k++)ride.step(1/60,{gas:true})
 assert(ride.v>0&&ride.odometer<18)
 assert.equal(discover(places,ride),null)

 // Check the directed graph from all seven official starts. Then ride
 // from the closest by route cost using only normal scooter inputs.
 net.plan(p.node)
 assert(starts.every(n=>Number.isFinite(n.cost)),p.name)
 const from=starts.reduce((a,b)=>a.cost<b.cost?a:b)
 Math.random=rng(333+i)
 ride.reset(starts.indexOf(from),true,from)
 ride.via(p.node)
 assert.equal(ride.waypoint,p.node)
 const initial=ride.left,driver=new Driver(),seen={}
 driver.start(ride)
 for(let k=0;k<30*600&&ride.odometer<initial*1.6+300&&!seen[p.id];k++){
  ride.step(1/30,driver.input(ride))
  const found=discover(places,ride,seen)
  if(!found)continue
  assert(dist(ride,found)<=found.radius)
  assert.equal(!!seen[found.id],false)
  assert.equal(discover(places,ride,seen),found)
  seen[found.id]=true
  assert.equal(discover(places,ride,seen),null)
 }
 assert(seen[p.id],p.name)
 assert.equal(ride.money,0)
 album[p.id]=true
 metres+=ride.odometer
}
assert.equal(nearestPlace(places,ride,album),null)
assert.equal(discover(places,ride,album),null)

// The ordinary first delivery passes the garden and the Town Hall. Both
// are available without stopping, overriding the GPS or accepting a quest.
Math.random=rng(584)
ride.reset(0)
const goal=ride.goal,found={}
for(let k=0;k<60*48&&ride.odometer<310;k++){
 ride.step(1/60,{gas:true})
 const p=discover(places,ride,found)
 if(p)found[p.id]=true
}
assert.deepEqual(found,{villa:true,municipio:true})
assert.equal(ride.goal,goal)
assert.equal(ride.waypoint,null)

// From the historic centre, make a real detour via the Embarcadero.
// The longer path changes neither the customer's address nor the clock.
Math.random=rng(584)
ride.reset(1)
const {initial,goal:customer,limit}=ride
const pier=places.find(p=>p.id==='embarcadero'),driver=new Driver(18.5)
assert(!ride.route.some(e=>e.b===pier.node))
ride.via(pier.node)
assert(ride.left>initial+400)
assert.equal(ride.limit,limit)
// The crossing clock keeps running while the delivery clock is frozen.
for(let k=0;k<30*(limit+ride.signalWait)&&!ride.done&&!ride.finished;k++){
 if(ride.encounter)ride.resolveParking(true)
 ride.step(1/30,driver.input(ride))
 const p=discover(places,ride,found)
 if(p)found[p.id]=true
}
assert(found.embarcadero)
assert.equal(ride.goal,customer)
assert.equal(ride.waypoint,null)
assert.equal(ride.done,1)
assert(ride.time>0)
console.log(places.length+' cartoline, '+Math.round(metres)+' m in giro libero, '+places.length*starts.length+' collegamenti e deviazione in consegna OK')
