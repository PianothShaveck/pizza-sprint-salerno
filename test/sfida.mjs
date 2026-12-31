import assert from 'node:assert/strict'
import {Sprint,clock,readRecord} from '../dist/sfida.js'
import {dailyChallenge} from '../dist/itinerari.js'
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {load,drive} from './driver.mjs'

const store={getItem(){return this.value},setItem(_,v){this.value=v}}
const day='2026-12-31'
assert.equal(clock(65.93),'1:05,9')
assert.equal(clock(59.99),'1:00,0')
function record(time,quality=100,storage=store,open=false){
 const race=new Sprint(day,storage,open)
 const r={done:0,seconds:0,heading:3.12,x:0,z:100,roll:-.2}
 for(;r.done<3;){
  race.track(r)
  r.seconds+=.2;r.x+=2;r.heading=-3.13
  race.track(r)
  r.seconds+=time-.2;r.done++
  race.deliver(r,{quality})
 }
 return race
}
assert.equal(record(35,84).record,false)
assert.equal(readRecord(day,store),null)
assert.equal(record(35,85).record,true)
assert.equal(record(36).record,false)
assert.equal(record(34).saved,true)
const race=new Sprint(day,store)
assert.equal(race.best.time,102)
const records=new Map(),separate={setItem:(k,v)=>records.set(k,v),getItem:k=>records.get(k)}
assert(record(31,96,separate,true).saved)
assert.equal(readRecord(day,separate),null)
assert(record(34,90,separate).saved)
assert.equal(new Sprint(day,separate,true).best.time,93)
assert.equal(new Sprint(day,separate).best.time,102)
assert.equal(record(36,90,separate,true).delta,15)
assert.equal(record(31,84,separate).record,false)
assert.equal(readRecord('2027-01-01',store),null)
const p=race.ghost({seconds:.1,done:0})
assert(Math.abs(p.x-1)<.01&&Math.abs(p.heading)>3)
assert.equal(race.ghost({seconds:10,done:0}),null)
assert.equal(race.ghost({seconds:.1,done:0,encounter:{}}),null)
// Worst case fallback: no sample until after the first 100 ms of each leg.
const slowStore={getItem(){return this.value},setItem(_,v){this.value=v}}
const slow=new Sprint(day,slowStore)
for(let i=0;i<3;i++){
 const r={done:i,seconds:i*5+.1,x:10,z:4,heading:1.9,roll:.1}
 slow.track(r)
 r.seconds=(i+1)*5;r.done++
 slow.deliver(r,{quality:99})
}
assert.equal(slow.saved,true)
assert.equal(readRecord(day,slowStore).time,15)
const bad={getItem(){throw Error()},setItem(){throw Error()}}
assert.equal(record(30,100,bad).saved,false)
for(const corrupt of ['{','null','1',JSON.stringify({day,legs:[[1],[1],[1]]})]){
 store.value=corrupt;assert.equal(readRecord(day,store),null)
}

const data=load('salerno'),net=streets(data),Y=field(load('relief'))
const shops=[...new Map(data.pizzerie.filter(p=>p[2]).map(p=>[p[2],net.near(p)])).entries()]
const challenge=dailyChallenge(net,shops,new Date(2026,11,31))
const run=()=>{
 const boxes=[],sprint=new Sprint(day,store)
 const r=new Ride(net,Y,(k,b)=>{if(k==='drop'){sprint.deliver(r,b);boxes.push(b.quality)}})
 r.random=rng(challenge.seed);r.intro=false;r.roundIndex=challenge.roundIndex
 r.reset(7,false,null,challenge.orders)
 sprint.track(r)
 const step=r.step.bind(r)
 r.step=(dt,input)=>{step(dt,input);sprint.track(r)}
 assert(drive(r,{pay:true}))
 assert.equal(sprint.hot,boxes.filter(x=>x>=85).length)
 return [r.money,r.crashes,r.seconds,boxes,sprint.time]
}
const first=run()
assert.deepEqual(first,run())
console.log('Sprint ripetibile, tempo, soglia 85%, cambio giorno, ghost, salvataggi illeggibili OK',first)
