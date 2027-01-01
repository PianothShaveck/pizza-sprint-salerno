import {roadField} from '../dist/pendenza.js'
import assert from 'node:assert/strict'
import {Ride,streets,field,rng,zones,dist,wrap} from '../dist/corsa.js'
import {dailyChallenge,itinerary,previewShift} from '../dist/itinerari.js'
import {drive,load} from './driver.mjs'
import {atBuilding} from '../dist/sosta.js'

const extended=process.argv.includes('--esteso')
const data=load('salerno'),net=streets(data),ground=roadField(field(load('relief')),net)
const shops=[...new Map(data.pizzerie.filter(p=>p[2]).map(p=>[p[2],net.near(p)])).entries()]
const key=stops=>stops.map(p=>p.i).join(',')
const rounds=[],dates=[],doors=new Set()
{
 const wall=[[0,0,[64,-40,70,-40,70,40,64,40]]]
 assert(atBuilding(wall,{x:44,z:0}))
 assert(!atBuilding(wall,{x:43.9,z:0}))
 let near=0,total=0
 for(let area=0;area<zones.length;area++)for(let n=1;n<=12;n++){
  const stops=itinerary(net,area,n,true)
  assert.equal(new Set(stops).size,4)
  for(const p of stops.slice(1)){
   total++
   if(atBuilding(net.buildings,p))near++
  }
 }
 assert(near/total>.85,near+' indirizzi su '+total)
}

// Inspecting a challenge must not replace the directions of an active run.
const r=new Ride(net,ground),before=net.nodes.map(p=>[p.to,p.cost])
for(let zone=0;zone<zones.length;zone++){
 const base=zones[zone].slice(1).map(net.near)
 assert.equal(key(itinerary(net,zone,0)),key(base))
 const seen=new Set()
 for(let index=1;index<=10;index++){
  const stops=itinerary(net,zone,index)
  assert.equal(stops[0],base[0])
  assert.equal(new Set(stops).size,4)
  for(const p of stops.slice(1)){
   assert(base.every(b=>dist(p,b)>=32))
   assert(base.some(b=>dist(p,b)<=680))
   doors.add(p)
  }
  seen.add(key(stops))
  rounds.push({zone,index,stops})
 }
 assert.equal(seen.size,10)
 // Evict the small cache, then reproduce an early route after a reload.
 const again=itinerary(net,zone,1)
 assert.equal(key(again),key(rounds.at(-10).stops))
 again.pop()
 assert.equal(itinerary(net,zone,1).length,4)
}
assert(doors.size>120)
assert.equal(dailyChallenge(net,[]),null)
for(let i=0;i<(extended?365:shops.length);i++){
 const date=new Date(2026,11,31+i,0,1)
 const daily=dailyChallenge(net,shops,date)
 assert(daily&&daily.orders[0]===shops[daily.shop][1])
 assert.equal(new Set(daily.orders).size,4)
 assert.notEqual(daily.key,dates.at(-1)?.key)
 if(i===0||date.getDate()===1){
  date.setHours(23,59)
  const late=dailyChallenge(net,[...shops].reverse(),date)
  assert.equal(late.key,daily.key)
  assert.equal(late.seed,daily.seed)
  assert.equal(key(late.orders),key(daily.orders))
 }
 dates.push(daily)
}
assert.equal(new Set(dates.slice(0,shops.length).map(d=>d.shop)).size,shops.length)
net.nodes.forEach((p,i)=>{
 assert.equal(p.to,before[i][0])
 assert.equal(p.cost,before[i][1])
})

// Use the actual navigator to verify every street direction and junction.
// In particular, two formerly ambiguous approaches on Via Posidonia must
// not send the scooter back over a link used on the preceding delivery.
const roads=new Set(),lengths=[],first=[],seconds=[]
let newMetres=0,total=0
function route(stops){
 const edges=new Set()
 let prev=null
 for(let i=0;i<3;i++){
  const goal=stops[i+1]
  net.plan(goal)
  let node=stops[i],metres=0
  while(node!==goal){
   const e=node.to
   assert(e&&node.out.includes(e)&&e.b.inc.includes(e),key(stops))
   if(prev)assert(Math.abs(wrap(e.dir-prev.dir))<2.55,key(stops))
   assert(!edges.has(e)&&!edges.has(e.rev),key(stops))
   edges.add(e)
   metres+=e.l
   node=e.b
   prev=e
  }
  assert(metres>=198&&metres<=682,key(stops))
 }
 return edges
}
// Alternating kitchens in ordinary shifts should not change a course
// already published in the Cup, even if both use the same district.
for(let zone=0;zone<zones.length;zone++){
 const origins=new Set(),first=key(itinerary(net,zone,1,true))
 for(let i=0;i<=(extended?30:7);i++){
  const fixed=key(itinerary(net,zone,i))
  const stops=itinerary(net,zone,i,true)
  origins.add(stops[0].i)
  assert.equal(key(itinerary(net,zone,i)),fixed)
  if(i)route(stops)
 }
 assert(origins.size>=3,zones[zone][0])
 assert.equal(key(itinerary(net,zone,1,true)),first)
}
let previous=new Set(),completed=0
for(const {zone,index,stops} of rounds){
 if(!extended&&index>1&&!(zone===3&&(index===2||index===8)))continue
 const edges=route(stops)
 let metres=0
 for(const e of edges){
  metres+=e.l
  if(index>1&&!previous.has(e)&&!previous.has(e.rev))newMetres+=e.l
  if(!roads.has(e.rev))roads.add(e)
 }
 if(index>1)total+=metres
 previous=edges
 lengths.push(metres)
 Math.random=rng(835+index*29+zone)
 r.intro=false
 r.roundIndex=index
 r.reset(zone,false,null,stops)
 assert(drive(r,{buttons:true,pay:true}),zones[zone][0]+' #'+index)
 if(index===1)first.push(r.seconds)
 seconds.push(r.seconds)
 completed++
}
if(extended)assert(newMetres/total>.6)
const dailyCount=extended?shops.length:1
for(const d of dates.slice(0,dailyCount)){
 Math.random=rng(d.seed)
 r.roundIndex=d.roundIndex
 r.reset(zones.length,false,null,d.orders)
 assert(drive(r,{pay:true}),d.key)
}
const range=values=>Math.round(Math.min(...values))+'–'+Math.round(Math.max(...values))
const unique=[...roads].reduce((sum,e)=>sum+e.l,0)
console.log(rounds.length+' rivincite, '+doors.size+' destinazioni, '+dates.length+' date riproducibili')
console.log(completed+' turni e '+dailyCount+' sfide completati, '+range(lengths)+' m, '+range(seconds)+' s, prime rivincite '+range(first)+' s')
if(extended)console.log(Math.round(unique)+' m di strade distinte, '+Math.round(100*newMetres/total)+'% di tracciato diverso dal turno precedente')

for(let z=0;z<7;z++)for(const turn of [0,1,7]){
 const stops=itinerary(net,z,turn,true)
 const {origin,length}=previewShift(net,z,turn,true)
 assert.equal(origin,stops[0])
 assert(length>300&&length<3200,'stima '+z+' '+turn+' '+length)
}
