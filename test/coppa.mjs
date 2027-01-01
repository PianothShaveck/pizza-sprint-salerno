import {roadField} from '../dist/pendenza.js'
import assert from 'node:assert/strict'
import {Ride,streets,field,rng,zones,dist,clamp,wrap} from '../dist/corsa.js'
import {PhysicsClock} from '../dist/passo.js'
import {prove,obiettivo} from '../dist/coppa.js'
import {bikes,tierPrices} from '../dist/carriera.js'
import {loadStack} from '../dist/maxi.js'
import {itinerary} from '../dist/itinerari.js'
import {Driver,load} from './driver.mjs'
import {preventivo} from './pilota.mjs'

// Work only through the ordinary steering, throttle and brake. Approach
// the next slice laterally, creep inside the precision circle, leave
// space for traffic, or ease off with a heavy stack on the Fratte hills.
function play(r,pilot,active){
 const c=pilot.input(r)
 if(!active||r.hold||r.finished)return c
 if(r.zone===0&&!r.trios){
  const m=r.line?.marks[r.line.next]
  if(m&&dist(m,r)<26){
   const offset=(m.x-r.x)*Math.cos(m.dir)+(m.z-r.z)*Math.sin(m.dir)
   return {...c,steer:clamp(.32*offset-2.15*wrap(r.heading-m.dir),-1,1)}
  }
 }
 if(r.zone===1&&r.range<10&&r.range>5)return {...c,gas:r.v<3.8,brake:r.v>4.2}
 const u=preventivo(r,c)
 if(r.zone===5&&r.v>14)u.gas=false
 return u
}

const net=streets(load('salerno')),ground=roadField(field(load('relief')),net)
const ride=new Ride(net,ground),initial=[]
assert.equal(prove.length,zones.length)
assert.equal(new Set(prove.map(q=>q.label)).size,zones.length)
assert.equal(obiettivo({zone:7}),0)
assert.equal(obiettivo({zone:0,line:{next:2}}),2)
assert.equal(obiettivo({zone:0,line:null}),0)
assert.equal(obiettivo({zone:0,trios:1,line:null}),3)

function run(zone,hz,active=true,tuned=false,assist=true){
 const {index,seed,sky,maxi,bundle,target}=prove[zone]
 const drops=[],moves=[],pilot=new Driver(),r=ride
 const label=[zones[zone][0],hz+' Hz',active?'prova':'centro',tuned?'kit':'base',assist?'assistito':'manuale'].join(' · ')
 assert(!bundle&&Number.isInteger(seed)&&Number.isInteger(index))
 assert(['','dusk','rain'].includes(sky))
 Object.assign(r,{cup:true,intro:false,offerDouble:false,roundIndex:index,random:rng(seed),
  wet:sky==='rain',setup:bikes[0],tune:Array(4).fill(tuned?tierPrices.length:0),skill:tuned?'termico':null,assist})
 r.emit=(kind,msg)=>{
  if(kind==='drop')assert.equal(msg.extra,0,label)
  if(kind==='drop')drops.push({close:r.range<=6,hot:!!msg.hot,maxi:!!msg.maxi})
  if(kind==='collect')moves.push(msg)
 }
 r.reset(zone,false,null,itinerary(net,zone,index))
 if(maxi)loadStack(r)
 assert.equal(r.job,null,label)
 assert.equal(obiettivo(r),0,label)
 assert.equal(r.stopsClose+r.maxiSafe+r.stopsHot,0,label)
 // Retry the same course after a different ride, including the first
 // obstacles, vehicles and slice line. Runtime object IDs may differ.
 const point=p=>[p.x,p.z,p.kind]
 const layout=[r.stops.map(p=>p.i),r.events.map(point),r.cars.map(point),r.line?.marks.map(point)]
 initial[zone]??=layout
 assert.deepEqual(layout,initial[zone],label)
 const clock=new PhysicsClock()
 let reached=false
 for(let frame=0;frame<300*hz&&!r.finished;frame++){
  const ticks=clock.advance(1/hz)
  for(let i=0;i<ticks&&!r.finished;i++){
   if(r.encounter)assert(r.resolveParking(true))
   r.step(clock.step,play(r,pilot,active))
   const value=obiettivo(r)
   assert(Number.isInteger(value)&&value>=0&&value<=target,label)
   if(reached)assert.equal(value,target,label)
   reached||=value===target
  }
 }
 assert(r.finished,label)
 assert.equal(drops.length,r.done,label)
 assert.equal(r.stopsClose,drops.filter(d=>d.close).length,label)
 assert.equal(r.maxiSafe,drops.filter(d=>d.maxi).length,label)
 assert.equal(r.stopsHot,drops.filter(d=>d.hot).length,label)
 const count=fn=>moves.filter(fn).length
 const measured=[count(m=>m.kind==='slice'&&m.count===3)*3,r.stopsClose,
  count(m=>m.kind==='curve'||m.kind==='dodge'),count(m=>m.kind==='pass'),
  Math.max(0,...moves.map(m=>m.chain||0)),r.maxiSafe,r.stopsHot][zone]
 assert.equal(obiettivo(r),Math.min(target,measured),label)
 if(active){
  assert.equal(r.done,3,label)
  assert.equal(obiettivo(r),target,label)
 }
 return measured
}

const extended=process.argv.includes('--esteso')
const rates=extended?[24,30,45,50,59,60,75,90,120,144,165,240]:[30,60,120]
const results=[]
for(let z=0;z<zones.length;z++){
 const {index,target}=prove[z]
 assert(index>=2,zones[z][0]+' · la Coppa deve avere un percorso dedicato')
 const first=itinerary(net,z,0),course=itinerary(net,z,index)
 assert.equal(course[0].i,first[0].i)
 assert(course.slice(1).every(p=>!first.includes(p)),zones[z][0]+' · indirizzo ripetuto dal giro iniziale')
 const control=run(z,30,false)
 assert(control<target,zones[z][0]+' · obiettivo raggiunto con sola guida centrale')
 const attempts=rates.map(hz=>run(z,hz))
 assert.equal(new Set(attempts).size,1,zones[z][0]+' · esiti discordanti fra frequenze')
 if(extended)for(const hz of [30,60,120]){
  run(z,hz,true,false,false)
  run(z,hz,true,true,true)
  run(z,hz,true,true,false)
 }
 results.push([zones[z][0],control,prove[z].target,Math.min(...attempts),Math.max(...attempts)])
}
console.log('Coppa di Salerno · '+rates.length+' frequenze · centro, obiettivo, minimo e massimo con guida attiva',results)
