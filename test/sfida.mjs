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
 return finish(race,time,quality)
}
function finish(race,time,quality=100){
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
assert.deepEqual(race.ghost({seconds:.1,done:0}),p)
assert.equal(race.ghost({seconds:.1,done:0,encounter:{}}),null)

// Each split and the final record must match the visible cumulative clock.
// Rounding three separate legs used to turn equal rides into new records.
const memory={getItem(){return this.value},setItem(_,v){this.value=v}}
const stale=new Sprint(day,memory),yesterday=new Sprint('2026-12-30',memory)
for(const duration of [25.04,24.96]){
 const race=record(duration,100,memory)
 const expected=Math.round(duration*30)/10
 assert.equal(race.time,expected)
 assert.equal(readRecord(day,memory).time,expected)
 const tie=record(duration,100,memory)
 assert.equal(tie.delta,0)
 assert(!tie.record)
}
const fastest=memory.value
assert(!finish(stale,30).record)
assert.equal(stale.delta,15.1)
assert(!finish(yesterday,21).saved)
assert.equal(memory.value,fastest)

// A partial or repeated drop event cannot overwrite a working ghost.
const partial=new Sprint(day,memory)
for(let done=1;done<=3;done++){
 const r={done,seconds:done*10,x:1,z:0,roll:0,heading:0}
 partial.deliver(r,{quality:100})
 partial.deliver(r,{quality:100})
}
assert.equal(partial.hot,3)
assert(!partial.saved)
assert.equal(memory.value,fastest)
for(const [field,value] of [[5,0],[6,24000],[8,25000],[9,1800]]){
 const damaged=JSON.parse(fastest)
 damaged.legs[0][field]=value
 assert.equal(readRecord(day,{getItem:()=>JSON.stringify(damaged)}),null)
}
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
