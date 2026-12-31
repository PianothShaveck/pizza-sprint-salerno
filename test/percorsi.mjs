import assert from 'node:assert/strict'
import {Ride,rng,field,streets,zones,nearbyOrders} from '../dist/corsa.js'
import {sequences,shortlist} from '../dist/percorsi.js'
import {itinerary} from '../dist/itinerari.js'
import {load,drive} from './driver.mjs'

// Each side is 100 metres in the permitted direction, 300 the other way.
function loop(count=4,width=6.7,side=100){
 return streets({
  points:[[0,0],[side,0],[side,side],[0,side]],
  edges:[[0,1,0,0],[1,2,0,0],[2,3,0,0],[3,0,0,0]].slice(0,count),
  roads:[['Anello',width,1]],parking:[]
 })
}
const circle=loop(),stops=circle.nodes
const routes=sequences(circle,stops)
assert.deepEqual(routes.map(q=>[q.order.join(''),q.metres]),[
 ['123',300],['231',500],['132',600],['312',600],['213',700],['321',900]
])
assert.deepEqual(routes[0].legs.map(l=>l.bends),[0,0,0])
assert.deepEqual(routes[5].legs.map(l=>l.bends),[2,2,2])
const alley=loop(4,4.3),oneWay=loop(3),cut=loop(2)
assert(sequences(alley,alley.nodes)[0].seconds>routes[0].seconds)
assert.deepEqual(sequences(oneWay,oneWay.nodes).map(r=>r.order),[[1,2,3]])
assert.deepEqual(sequences(cut,cut.nodes),[])
const [a,b,c,d]=stops
for(const bad of [null,[a,b,c],[a,b,c,c],[a,,c,d],[a,b,c,{...d}],[a,b,c,d,a]]){
 assert.deepEqual(sequences(circle,bad),[])
}
// The same physical edge can occur on several routes, but each returned
// list belongs to just one choice, even across repeated calculations.
routes[0].order.reverse()
routes[0].legs[0].edges.pop()
assert.equal(routes[2].legs[0].edges.length,1)
assert.deepEqual(sequences(circle,stops)[0].order,[1,2,3])

// Shortlist has stricter spacing requirements than the route calculator.
// A 100 m leg is too short. A distant door along a hairpin can also be
// physically too close, even though its road distance exceeds 115 m.
assert.equal(shortlist(circle,stops),null)
const hairpin=streets({points:[[0,0],[0,200],[60,0],[240,0]],
 edges:[[0,1,0,0],[1,2,0,0],[2,3,0,0],[3,0,0,0]],roads:[['Tornante',6,1]],parking:[]})
assert(sequences(hairpin,hairpin.nodes).every(q=>q.legs.every(l=>l.metres>=115)))
assert.equal(shortlist(hairpin,hairpin.nodes),null)
const wide=loop(4,6.7,180),broken=loop(2,6.7,180)
assert.equal(shortlist(broken,broken.nodes),null)
assert.equal(shortlist(wide,[...wide.nodes.slice(0,3),wide.nodes[2],d]),null)
// Every alternative on this loop is much longer. Keep the playable set.
const fallback=shortlist(wide,[...wide.nodes,null,wide.nodes[1],d])
assert.deepEqual(fallback.choices,sequences(wide,wide.nodes))

const data=load('salerno'),net=streets(data)
const rider=new Ride(net,field(load('relief')))
rider.intro=false
rider.offerDouble=false
rider.random=rng(827)
rider.reset(0)
const before=net.nodes.map(p=>[p.cost,p.to,p.out.length,p.inc.length])
const route=rider.route.slice(),cars=rider.cars.map(f=>[f.e,f.x,f.z,f.s])
function check(load){
 const given=load.slice(),calls=[]
 const choices=sequences({nodes:net.nodes,plan(goal,paths){
  assert.notEqual(paths,net.nodes)
  assert.equal(paths.length,net.nodes.length)
  calls.push(goal)
  net.plan(goal,paths)
 }},load)
 assert.deepEqual(calls.map(p=>given.indexOf(p)),[1,2,3])
 assert(given.every((p,i)=>p===load[i]))
 assert.equal(choices.length,6)
 assert.equal(new Set(choices.map(q=>q.order.join(''))).size,6)
 for(const [rank,q] of choices.entries()){
  assert.deepEqual(q.order.slice().sort(),[1,2,3])
  assert.equal(q.legs.length,3)
  if(rank)assert(choices[rank-1].seconds<=q.seconds)
  let node=given[0],metres=0,seconds=0
  for(const [i,l] of q.legs.entries()){
   assert(Number.isInteger(l.seconds)&&l.seconds>0)
   assert(Number.isInteger(l.bends)&&l.bends>=0&&l.bends<l.edges.length)
   let length=0
   for(const e of l.edges){
    assert(e.a===node&&node.out.includes(e)&&e.b.inc.includes(e))
    length+=e.l
    node=e.b
   }
   assert(node===given[q.order[i]])
   assert.equal(l.metres,length)
   metres+=length
   seconds+=l.seconds
  }
  assert.equal(q.metres,metres)
  assert.equal(q.seconds,seconds)
 }
 return choices
}
const coast=itinerary(net,0,0),best=check(coast)[0]
assert.deepEqual(best.order,[3,1,2])
for(let z=1;z<zones.length;z++)check(itinerary(net,z,z%2))
const shops=data.pizzerie.filter(p=>p[2])
for(const j of [0,shops.length-1])check(nearbyOrders(net.near(shops[j]),rng(1931+31*j)))

function pick(zone,index,extra){
 const pool=Object.freeze([...itinerary(net,zone,index+1),
  ...itinerary(net,zone,index+11).slice(1),...itinerary(net,zone,index+20).slice(extra?1:-1)])
 const calls=new Set()
 const result=shortlist({nodes:net.nodes,plan(goal,paths){
  assert(pool.includes(goal)&&goal!==pool[0]&&!calls.has(goal))
  assert.notEqual(paths,net.nodes)
  calls.add(goal)
  net.plan(goal,paths)
 }},pool)
 const {stops,choices}=result,[fast,other]=choices
 assert.equal(stops.length,4)
 assert(stops[0]===pool[0]&&stops.every(p=>pool.includes(p)))
 assert.equal(new Set(stops).size,4)
 for(const p of stops)for(const q of stops)if(p!==q)assert(Math.hypot(p.x-q.x,p.z-q.z)>=70)
 assert(choices.every(q=>q.legs.every(l=>l.metres>=115)))
 assert.equal(choices.length,6)
 assert.notEqual(fast.order[0],other.order[0])
 assert(other.seconds>fast.seconds&&other.seconds<=fast.seconds*1.25)
 return result
}
for(let z=0;z<zones.length;z++)pick(z,0,false)
const selected=pick(6,1,true)
assert.deepEqual(selected.choices,check(selected.stops))
assert.deepEqual(pick(6,1,true),selected)

// Planning all the above must leave a live ride's GPS and traffic intact.
for(const p of net.nodes){
 const [cost,to,out,inc]=before[p.i]
 assert(p.cost===cost&&p.to===to&&p.out.length===out&&p.inc.length===inc)
}
assert.deepEqual(rider.route,route)
assert.deepEqual(rider.cars.map(f=>[f.e,f.x,f.z,f.s]),cars)
rider.random=rng(827)
rider.reset(0,false,null,[coast[0],...best.order.map(i=>coast[i])])
assert(drive(rider,{pay:true}))
console.log('Percorsi OK · sensi unici, rete disconnessa, terne e alternative urgenti, GPS e traffico invariati')
