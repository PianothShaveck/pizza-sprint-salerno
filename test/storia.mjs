import assert from 'node:assert/strict'
import {load,drive} from './driver.mjs'
import {Ride,streets,field,rng} from '../dist/corsa.js'
import {roadField} from '../dist/pendenza.js'
import {commission,objective,kitchenShift,startCommission,routeFor} from '../dist/commissioni.js'
import {CHAPTERS,readStory,enter,stamp,due,purchase,crossroads} from '../dist/diario.js'
import {script,cast} from '../dist/copione.js'
import {hub,resultPanel} from '../dist/storia.js'

// Keep first-day credit even before the van is introduced.
{
 const story=readStory(),cfg={story,bank:2400}
 enter(story,0)
 assert.match(hub(cfg,0),/Lungomare/)
 for(const j of [0,1,3]){
  const job=commission(story,0,j),result=stamp(story,0,j,true)
  const receipt=resultPanel(cfg,job,{money:900,pending:0,done:3,[job.stat]:job.target},result,'')
  assert.doesNotMatch(receipt+hub(cfg,0),/Forno|sconto|620 €/i)
 }
 enter(story,1,2)
 assert.equal(due(story),60500)
 assert.match(hub(cfg,1),/Forno · 605 €/)
}

const net=streets(load('salerno')),ground=roadField(field(load('relief')),net)
let paid=0
const r=new Ride(net,ground,event=>{if(event==='drop')paid+=r.payout})
const routes=new Set()
function run(job,seed=1){
 const id=job.index,stops=routeFor(net,job)
 assert.equal(new Set(stops).size,job.index===8?3:4,job.name)
 if([8,20,24,32,36,40].includes(id)){
  const destination=job.kind==='night'?{x:5776,z:2239}:job
  const p=stops[job.kind==='table'?2:3]
  assert(Math.hypot(p.x-destination.x,p.z-destination.z)<12,job.name)
 }
 assert.equal(stops.map(p=>p.i).join(),routeFor(net,job).map(p=>p.i).join())
 const route=stops.map(p=>p.i).join()
 if(seed===1){
  assert.ok(!routes.has(route),job.name)
  routes.add(route)
 }
 paid=0
 r.random=rng(id*919+seed)
 r.streetSeed=seed*1000+id
 startCommission(r,job,stops,true)
 r.wet=job.sky==='rain'
 const ok=drive(r,{pay:true})
 const win=job.own||objective(job,r).won
 if(!ok||process.env.DETAIL)console.log(id,job.name,ok?'':'FAIL',r.done,win?'★':'-',r.seconds.toFixed(1),paid,r.stopsHot,r.crashes)
 if(ok){
  if(!job.own)assert.equal(r.customer.name,job.contact.name)
  assert.equal(paid,r.money)
 }
 return {paid,seconds:r.seconds,ok,win}
}
const s=readStory()
const quality=commission(s,8,3)
assert.equal(quality.stat,'pts')
assert.deepEqual(objective(quality,{done:3,pts:254}),{won:false,progress:'84%'})
assert.deepEqual(objective(quality,{done:3,pts:255}),{won:true,progress:'85%'})
const tin=commission({choices:[]},10,2)
assert.deepEqual(objective(tin,{tips:995,money:3000}),{won:false,progress:'9,95 €'})
assert.deepEqual(objective(tin,{tips:1000,money:1000}),{won:true,progress:'10,00 €'})
let total=0,time=0,won=0
for(let i=0;i<CHAPTERS;i++){
 assert.ok(enter(s,i,1))
 const scene=script(i,s)
 for(const [,who,line] of scene.shots)assert.ok(cast[who]&&typeof line==='string')
 for(let j=0;j<4;j++){
  const job=commission(s,i,j)
  let result=run(job)
  for(let seed=2;seed<=4&&!result.ok;seed++)result=run(job,seed)
  assert.ok(result.ok,job.name)
  const {win,seconds,paid}=result
  total+=paid;time+=seconds;won+=Number(win)
  stamp(s,i,j,win)
 }
 assert.equal(s.chapters,i+1)
}
assert.ok(total>=due(s))
assert.ok(purchase({story:s,bank:total}))
console.log('48 turni ·',Math.round(time/60),'min simulati ·',won,'obiettivi ·',total/100,'€ · saldo da pagare',due(s)/100,'€')
s.choices=[2,2,2]
for(const i of crossroads){
 let ok=false
 for(let seed=1;seed<=4&&!ok;seed++)ok=run(commission(s,i,3),seed).ok
 assert.ok(ok)
}
for(const owned of [1,2]){
 for(let shifts=0;shifts<4;shifts++){
  const job=kitchenShift({owned,shifts})
  let ok=false
  for(let seed=1;seed<=4&&!ok;seed++)ok=run(job,seed).ok
  assert.ok(ok)
 }
}
