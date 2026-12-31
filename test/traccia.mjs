import assert from 'node:assert/strict'
import {Driver,load} from './driver.mjs'
import {Ride,streets,field,dist,zones,rng} from '../dist/corsa.js'
import {pinOn,roadPin,flipPin,validPin} from '../dist/giro.js'
import {bikes} from '../dist/carriera.js'
import {lastTrack,recentTracks,Traccia} from '../dist/traccia.js'

const net=streets(load('salerno')),height=field(load('relief'))
const e=net.nodes.flatMap(n=>n.out).find(e=>e.l>120&&e.rev&&e.w>6.3)
const from=pinOn(e,5.125),to=pinOn(e,106.625)
const archive=new Map([['pizza-sprint-crono-v1','turno'],['pizza-sprint-crono-v1-open','libera']])
const local={getItem:k=>archive.get(k),setItem:(k,v)=>archive.set(k,v)}
assert.equal(lastTrack(net,local),null)
assert.deepEqual(recentTracks(net,local),[])

function start(storage=local,a=from,b=to,{traffic=false,wet=false,bike=0,seconds=103.64}={}){
 let c
 const r=new Ride(net,height,event=>{if(event==='via')c.finish(r)})
 r.setup=bikes[bike];r.random=rng(827);r.wet=wet
 r.reset(0,true)
 r.setTour(traffic,false)
 r.odometer=872.1;r.seconds=seconds;r.signalWait=2.7
 assert(r.teleport(a)&&r.setTourPin(b))
 r.waypoint.finish=true
 c=new Traccia(r,a,b,storage)
 assert(c.valid)
 assert.equal(c.start,seconds)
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
 assert.equal(c.time,Math.round((r.seconds-c.start)*10+1e-8)/10)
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
// Un arresto volontario dopo il primo gas conta nel tempo della prova.
first.r.step(1/30,{gas:true});first.c.track(first.r)
for(let i=0;i<44;i++){first.r.step(1/30,{brake:true});first.c.track(first.r)}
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
assert(Math.abs(fast.best.time-fast.time-1.5)<.11)
assert.equal(lastTrack(net,local).time,fast.time)
const equal=finish(otherTab)
assert(!equal.record&&!equal.saved&&equal.best.time===fast.time)
const retry=start()
for(let i=0;i<60;i++){retry.r.step(1/30,{gas:true});retry.c.track(retry.r)}
const pose=retry.c.ghost(retry.r)
assert(dist(pose,retry.r)<.1&&Number.isFinite(pose.heading+pose.roll))
for(let i=0;i<10;i++){retry.r.signalWait+=.1;retry.c.track(retry.r)}
assert.deepEqual(retry.c.ghost(retry.r),pose)
for(let i=0;i<10;i++){retry.r.seconds+=.1;retry.c.track(retry.r)}
assert(dist(retry.c.ghost(retry.r),retry.r)>8)
assert(!finish(retry).record)
assert.equal(start(local,flipPin(from)).c.best,null)

// Un salto, anche di pochi centimetri, annulla il giro. Un abbandono,
// uno spostamento artificiale o un falso arrivo lasciano intatto il record.
for(const change of [
 r=>r.teleport(pinOn(e,from.s+.02)),
 r=>r.setTourPin(pinOn(e,to.s-1)),
 r=>r.setTour(true,false),
 r=>r.wet=true,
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
let writes=0
for(const storage of [{getItem:unavailable,setItem:()=>writes++},{getItem:()=>null,setItem:unavailable},
 {getItem:()=>'{"version":3}',setItem:()=>writes++}]){
 assert.equal(lastTrack(net,storage),null)
 assert.deepEqual(recentTracks(net,storage),[])
 const result=finish(start(storage))
 assert(result.record&&!result.saved)
}
assert.equal(writes,0)

const key=[...archive.keys()].at(-1),raw=archive.get(key)
for(const value of ['{','null','[]',' '.repeat(400000)+raw]){
 assert.equal(lastTrack(net,{getItem:()=>value}),null)
}
for(const corrupt of [
 data=>data.from[0]=-1,
 data=>data.to[2]=e.l+1,
 data=>data.wet='no',
 data=>data.traffic=0,
 data=>data.points.pop(),
 data=>data.points[1]+=40,
 data=>data.points[5]=0,
 data=>data.points[6]+=12000,
 data=>data.points[8]=5800,
 data=>data.points[9]=611,
 data=>data.points[data.points.length-4]=data.points[1]
]){
 const data=JSON.parse(raw)
 corrupt(data.tracks[0])
 assert.equal(lastTrack(net,{getItem:()=>JSON.stringify(data)}),null)
}

// Dimezzamenti multipli durante un giro di oltre un'ora. Verificare anche
// il passaggio da +π a -π senza far ruotare il fantasma su se stesso.
let text
const longStore={getItem:()=>text,setItem:(_,v)=>text=v}
const long=start(longStore)
for(let i=0;i<18000;i++){
 long.r.seconds+=.2
 long.r.heading=i<16?3.12:-3.12
 long.c.track(long.r)
}
long.r.heading=e.dir
assert(finish(long).saved&&text.length<=160*1024)
const replay=start(longStore)
replay.r.seconds+=4.8
assert(Math.abs(replay.c.ghost(replay.r).heading)>3.1)

// Cambiare tragitto sposta l'ultimo completato in cima ai recenti.
const a=roadPin(net,...zones[1][1]),b=roadPin(net,...zones[1][2])
const city=start(local,a,b),driver=new Driver()
assert.equal(city.c.best,null)
assert.equal(archive.get(key),raw)
driver.start(city.r)
assert(finish(city,driver).saved)
const latest=lastTrack(net,local)
assert(dist(a,latest.from)<.01&&dist(b,latest.to)<.01)
assert.equal(start().c.best.time,fast.time)
assert.equal(recentTracks(net,local).length,2)
const slower=finish(start(local,from,to,{bike:1}))
assert(!slower.record&&!slower.saved)
assert.equal(lastTrack(net,local).time,fast.time)
assert.equal(recentTracks(net,local)[0].bike,bikes[0].name)

// Le altre tre combinazioni sono prove distinte sullo stesso tracciato.
for(const [traffic,wet] of [[true,false],[false,true],[true,true]]){
 const ride=start(local,from,to,{traffic,wet})
 assert(!ride.c.best&&!ride.c.ghost(ride.r))
 const won=finish(ride)
 assert(won.record&&won.saved)
 const [row]=recentTracks(net,local)
 assert.equal(row.traffic,traffic)
 assert.equal(row.wet,wet)
 assert.equal(row.time,won.time)
}
const recent=recentTracks(fresh,local)
assert.deepEqual(recent.map(t=>[t.traffic,t.wet]),[[true,true],[false,true],[true,false],[false,false]])
assert(recent.every(t=>validPin(fresh,t.from)&&validPin(fresh,t.to)&&!('points' in t)))
assert.equal(start(local,a,b).c.best,null)
assert.equal(start().c.best.time,fast.time)
const broken=JSON.parse(archive.get(key))
broken.tracks[0].points[0]=-1
broken.tracks[1].bike='<img>'
const survivors=recentTracks(net,{getItem:()=>JSON.stringify(broken)})
assert.equal(survivors.length,3)
assert.equal(survivors[0].bike,undefined)

// Formato precedente con un solo percorso. La lettura non modifica l'archivio.
const one=JSON.parse(raw).tracks[0]
const legacy={value:JSON.stringify({from:one.from,to:one.to,points:one.points}),
 getItem(){return this.value},setItem(_,v){this.value=v}}
const [previous]=recentTracks(net,legacy)
assert(previous.traffic&&!previous.wet&&!previous.bike)
assert.equal(previous.time,fast.time)
assert.equal(start(legacy,from,to,{traffic:true}).c.best.time,fast.time)
assert(!JSON.parse(legacy.value).version)
assert(finish(start(legacy)).saved)
assert.equal(recentTracks(net,legacy).length,2)

// Una vecchia traccia piena deve poter convivere con altre tre. Conservare
// anche l'ultimo campione quando il numero di pose di partenza è pari.
const points=[],extra=4096-one.points.length/5
for(let i=0;i<extra;i++)points.push(i*2,...one.points.slice(1,5))
for(let i=0;i<one.points.length;i+=5)points.push(one.points[i]+extra*2,...one.points.slice(i+1,i+5))
legacy.value=JSON.stringify({from:one.from,to:one.to,points})
const retained=lastTrack(net,legacy).time
assert.equal(retained,(fast.time*10+extra*2)/10)
assert(finish(start(legacy)).saved)
assert.equal(recentTracks(net,legacy)[1].time,retained)
assert.equal(JSON.parse(legacy.value).tracks[1].points.length,2048*5)

// Torrione, stessi comandi della strada. Al rosso lo stop riconosciuto
// ferma il cronometro mentre il semaforo continua a scorrere.
const signal=start(local,roadPin(net,...zones[2][1]),roadPin(net,...zones[2][2]),{seconds:107.3})
const guide=new Driver()
guide.start(signal.r)
let stop=false,when=null,green=false
for(let i=0;i<60*60&&signal.r.waypoint;i++){
 const {c,r}=signal,q=r.light
 if(!green&&q?.color==='red'&&q.m<6+r.v**2/(2*r.brakes))stop=true
 if(stop&&q?.won&&when===null)when=c.elapsed(r)
 if(stop&&q?.color==='green'){
  assert(when>0&&r.signalWait>3.7)
  assert(Math.abs(c.elapsed(r)-when)<.02)
  stop=false;green=true
 }
 const input=guide.input(r)
 r.step(1/60,stop?{...input,gas:false,brake:true}:input)
 c.track(r)
}
assert(green&&signal.c.saved)
assert.equal(signal.c.time,Math.round((signal.r.seconds-107.3)*10)/10)
assert.equal(archive.size,3)
assert.equal(archive.get('pizza-sprint-crono-v1'),'turno')
assert.equal(archive.get('pizza-sprint-crono-v1-open'),'libera')
console.log('Quattro sfide, traffico, pioggia, rosso, fantasma, migrazione e salti OK')
