import assert from 'node:assert/strict'
import {Ride,rng,field,streets,dist} from '../dist/corsa.js'
import {Controls} from '../dist/comandi.js'
import {load} from './driver.mjs'
import {itinerary} from '../dist/itinerari.js'
const net=streets(load('salerno')),ground=field(load('relief')),events=[]
const r=new Ride(net,ground,(name,q)=>{if(name==='collect'&&q.kind==='slice')events.push(q)})

// Gas and three short taps. The first two take the safe line past the
// pothole and the barrier. A third laneside flick finishes the set.
for(const hz of [30,45,50,59,60,75,90,120,144,165,240]){
 for(const taps of [[],[[48,'left'],[96,'right']],[[48,'left'],[96,'right'],[143,'right']]]){
  const n=taps.length
  events.length=0;r.random=rng(827);r.reset(0)
  assert.equal(r.line.marks.length,3)
  const pad=new Controls()
  for(let i=0;i<16*hz&&r.odometer<222;i++){
   if(taps.length&&r.odometer>=taps[0][0]){pad.down(1,taps.shift()[1],100);pad.up(1)}
   r.step(1/hz,{steer:pad.steering(pad.read(),1/hz,r),gas:true})
  }
  assert.equal(r.trios,n===3?1:0)
  assert.deepEqual(events.map(v=>v.count),[1,2,3].slice(0,n),'Frequenza '+hz)
  assert.equal(events.reduce((a,v)=>a+v.amount,0),n===3?100:0)
  if(n)assert.equal(r.crashes,0)
 }
}
r.intro=false
for(let zone=0;zone<7;zone++)for(let i=0;i<4;i++){
 r.roundIndex=i;r.random=rng(242+i);r.reset(zone,false,null,itinerary(net,zone,i))
 if(!r.line)continue
 for(const p of r.line.marks){
  assert(dist(r.goal,p)>=42)
  assert(!net.lights?.reserved(p))
  assert(!r.events.some(q=>dist(p,q)<9),'Spicchi separati dagli ostacoli')
 }
}
console.log('Tre spicchi con tocchi reali a 11 frequenze, premio unico e traiettorie facoltative OK')
