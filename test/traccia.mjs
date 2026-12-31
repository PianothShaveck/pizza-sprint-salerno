import assert from 'node:assert/strict'
import {Driver,load} from './driver.mjs'
import {Ride,streets,field,dist,zones} from '../dist/corsa.js'
import {pinOn,roadPin,flipPin,validPin} from '../dist/giro.js'
import {lastTrack,Traccia} from '../dist/traccia.js'

const net=streets(load('salerno')),height=field(load('relief'))
const e=net.nodes.flatMap(n=>n.out).find(e=>e.l>120&&e.rev&&e.w>6.3)
const from=pinOn(e,5.125),to=pinOn(e,106.625)
const archive=new Map([['pizza-sprint-crono-v1','turno'],['pizza-sprint-crono-v1-open','libera']])
const local={getItem:k=>archive.get(k),setItem:(k,v)=>archive.set(k,v)}
assert.equal(lastTrack(net,local),null)

function start(storage=local,a=from,b=to){
 let c
 const r=new Ride(net,height,event=>{if(event==='via')c.finish(r)})
 r.reset(0,true)
 r.setTour(false,false)
 r.odometer=872.1;r.seconds=103.64;r.signalWait=2.7
 assert(r.teleport(a)&&r.setTourPin(b))
 c=new Traccia(r,a,b,storage)
 assert(c.valid)
 assert.equal(c.elapsed(r),0)
 assert.equal(c.time,null)
 return {r,c}
}

function finish({r,c},driver){
 for(let i=0;i<6000&&r.waypoint;i++){
  r.step(1/30,driver?driver.input(r):{gas:true})
  c.track(r)
 }
 assert.equal(r.waypoint,null)
 assert(c.valid&&c.time>0)
 assert.equal(c.time,Math.round((r.seconds+r.signalWait-106.34)*10+1e-8)/10)
 assert.equal(r.money,0)
 assert.equal(r.done,0)
 r.step(1/30,{gas:true});c.track(r);c.finish(r)
 assert.equal(c.elapsed(r),c.time)
 assert.equal(c.ghost(r),null)
 return c
}

const first=start()
for(let i=0;i<60;i++){first.r.step(1/30,{});first.c.track(first.r)}
assert.equal(first.c.elapsed(first.r),0)
assert.equal(first.c.ghost(first.r),null)
// Il tempo di attesa già accumulato prima della partenza resta escluso.
for(let i=0;i<15;i++){first.r.signalWait+=.1;first.c.track(first.r)}
assert(Math.abs(first.c.elapsed(first.r)-1.5)<1e-9)
const slow=finish(first)
assert(slow.record&&slow.saved&&!slow.best)
const fresh=streets(load('salerno')),old=lastTrack(fresh,local)
assert(validPin(fresh,old.from)&&validPin(fresh,old.to))
assert.equal(old.from.s,from.s)
assert.equal(old.to.s,to.s)
assert.equal(old.time,slow.time)

const race=start(),otherTab=start()
assert.equal(race.c.best.time,slow.time)
assert(dist(race.r,race.c.ghost(race.r))<.01)
const fast=finish(race)
assert(fast.record&&fast.saved)
assert.equal(fast.best.time-fast.time,1.5)
assert.equal(lastTrack(net,local).time,fast.time)
const equal=finish(otherTab)
assert(!equal.record&&!equal.saved&&equal.best.time===fast.time)
const retry=start()
for(let i=0;i<60;i++){retry.r.step(1/30,{gas:true});retry.c.track(retry.r)}
const pose=retry.c.ghost(retry.r)
assert(dist(pose,retry.r)<.1&&Number.isFinite(pose.heading+pose.roll))
for(let i=0;i<10;i++){retry.r.signalWait+=.1;retry.c.track(retry.r)}
assert(dist(retry.c.ghost(retry.r),retry.r)>8)
assert(!finish(retry).record)
assert.equal(start(local,flipPin(from)).c.best,null)

// Un salto, anche di pochi centimetri, annulla il giro. Un abbandono,
// uno spostamento artificiale o un falso arrivo lasciano intatto il record.
for(const change of [
 r=>r.teleport(pinOn(e,from.s+.02)),
 r=>r.setTourPin(pinOn(e,to.s-1)),
 r=>r.seconds--,
 r=>r.x+=100,
 r=>r.odometer+=100
]){
 const {c,r}=start()
 change(r);c.track(r)
 assert(!c.valid&&!c.saved&&!c.record&&!c.ghost(r))
}
const fake=start()
fake.r.seconds+=.2;fake.r.via(null);fake.c.finish(fake.r)
assert(!fake.c.valid&&!fake.c.saved)
assert.equal(lastTrack(net,local).time,fast.time)

const unavailable=()=>{throw Error('privato')}
for(const storage of [{getItem:unavailable,setItem:assert.fail},{getItem:()=>null,setItem:unavailable}]){
 assert.equal(lastTrack(net,storage),null)
 const result=finish(start(storage))
 assert(result.record&&!result.saved)
}

const key=[...archive.keys()].at(-1),raw=archive.get(key)
for(const value of ['{','null','[]',' '.repeat(200000)+raw]){
 assert.equal(lastTrack(net,{getItem:()=>value}),null)
}
for(const corrupt of [
 data=>data.from[0]=-1,
 data=>data.to[2]=e.l+1,
 data=>data.points.pop(),
 data=>data.points[1]+=40,
 data=>data.points[5]=0,
 data=>data.points[6]+=12000,
 data=>data.points[8]=5800,
 data=>data.points[9]=611,
 data=>data.points[data.points.length-4]=data.points[1]
]){
 const data=JSON.parse(raw)
 corrupt(data)
 assert.equal(lastTrack(net,{getItem:()=>JSON.stringify(data)}),null)
}

// Dimezzamenti multipli durante un giro di oltre un'ora. Verificare anche
// il passaggio da +π a -π senza far ruotare il fantasma su se stesso.
let text
const longStore={getItem:()=>text,setItem:(_,v)=>text=v}
const long=start(longStore)
for(let i=0;i<18000;i++){
 long.r.seconds+=.2
 long.r.heading=i<8?3.12:-3.12
 long.c.track(long.r)
}
long.r.heading=e.dir
assert(finish(long).saved&&text.length<=160*1024)
const replay=start(longStore)
replay.r.seconds+=2.4
assert(Math.abs(replay.c.ghost(replay.r).heading)>3.1)

// Cambiare tragitto sostituisce la singola sfida solo alla conclusione.
const a=roadPin(net,...zones[1][1]),b=roadPin(net,...zones[1][2])
const city=start(local,a,b),driver=new Driver()
assert.equal(city.c.best,null)
assert.equal(archive.get(key),raw)
driver.start(city.r)
assert(finish(city,driver).saved)
const latest=lastTrack(net,local)
assert(dist(a,latest.from)<.01&&dist(b,latest.to)<.01)
assert.equal(start().c.best,null)
assert.equal(archive.size,3)
assert.equal(archive.get('pizza-sprint-crono-v1'),'turno')
assert.equal(archive.get('pizza-sprint-crono-v1-open'),'libera')
console.log('Cronometro libero, fantasma, rivincita, salti, archivio locale e corse lunghe OK')
