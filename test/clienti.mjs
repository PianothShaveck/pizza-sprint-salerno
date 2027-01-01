import assert from 'node:assert/strict'
import {load,drive} from './driver.mjs'
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {roadField} from '../dist/pendenza.js'
import {readStory,mergeStory} from '../dist/diario.js'
import {parkingOutcome,localShift,routeFor,closeKitchen,startCommission} from '../dist/commissioni.js'
import {twoDoors} from '../dist/doppia.js'
import {commission,kitchenShift,goalDisplay} from '../dist/commissioni.js'

const race={stat:'seconds',target:1,seconds:100}
assert.deepEqual(goalDisplay(race,{seconds:98.1}),{label:'Tempo giro',value:'99 / 100 s',state:'active'})
assert.equal(goalDisplay(race,{seconds:100.1}).state,'lost')
assert.equal(goalDisplay({stat:'pts',target:255},{done:0,pts:0}).value,'—')
assert.equal(goalDisplay({stat:'gentle',target:1},{turbos:0,crashes:1}).value,'Un urto')
import {customers,resultPanel} from '../dist/storia.js'
import {receipt} from '../dist/ordini.js'

const r={seconds:60,done:1,pts:91,stopsHot:1,jobsWon:0,table:true}
const choice={pay:{quality:89,hot:1,boxes:2,extra:1},walk:{quality:81,hot:0,boxes:2,delay:5,extra:0}}
const hint=(stat,target)=>parkingOutcome({stat,target,seconds:64},r,choice)
for(const stat of ['stopsHot','jobsWon','seconds','pts']){
 assert.match(hint(stat,({stopsHot:2,jobsWon:1,seconds:1,pts:255})[stat]),/^A piedi/)
}
assert.equal(hint('jobsWon',2),'')
const tin=commission({},10,2)
assert.equal(parkingOutcome(tin,{done:2,tips:780},{pay:{boxes:1,tip:225},walk:{tip:220}}),'')
assert.match(parkingOutcome(tin,{done:2,tips:780},{pay:{boxes:1,tip:225},walk:{tip:215}}),/10 €/)
assert.equal(hint('stopsHot',1),'')
assert.equal(parkingOutcome({stat:'seconds',seconds:65},r,choice),'')
assert.equal(parkingOutcome({stat:'seconds',seconds:59},r,choice),'')
assert.equal(parkingOutcome({stat:'seconds',seconds:61},r,{...choice,walk:null}),'')
assert.match(parkingOutcome({stat:'seconds',seconds:61},r,{...choice,report:true}),/^Segnalando/)
const owner=()=>readStory({owned:1,seen:4095,done:Array(12).fill(15),choices:[1,1,1]})
const net=streets(load('salerno')),ground=roadField(field(load('relief')),net)
assert.equal(localShift(readStory(),0),null)
assert.equal(localShift(owner(),7),null)
assert.equal(readStory({regulars:Array(7).fill(1)}).regulars.some(Boolean),false)
assert.deepEqual(readStory({...owner(),regulars:[-1,NaN,2.1,1e15]}),owner())
// Check the complete rotation, including both endings, without relying
// on a driver accidentally choosing one of the two orders.
const checkDouble=job=>{
 if(job.kind!=='double')return
 const stops=routeFor(net,job)
 assert(twoDoors(net,stops),job.name+' #'+job.index)
 return stops.map(p=>p.i).join()
}
for(let i=0;i<48;i++)checkDouble(commission(owner(),i>>2,i%4))
for(let part=0;part<9;part++){
 const routes=new Set()
 for(let n=1;n<=32;n++){
  const s={...owner(),regulars:Array(7).fill(n),owned:part===8?2:1,shifts:n}
  const id=checkDouble(part<7?localShift(s,part):kitchenShift(s))
  if(id)routes.add(id)
 }
 assert.equal(routes.size,8)
}
// Over a complete 4 x 5 rotation every type of service can be
// encountered by day, after sunset and in the rain.
for(let id=0;id<7;id++){
 const conditions=new Map()
 for(let n=1;n<=20;n++){
  const job=localShift({...owner(),regulars:Array(7).fill(n)},id)
  if(!conditions.has(job.kind))conditions.set(job.kind,new Set())
  conditions.get(job.kind).add(job.sky)
 }
 assert.equal(conditions.size,4)
 for(const skies of conditions.values())assert.equal(skies.size,3)
}
const story=owner()
assert.equal(customers(story).match(/data-act="localJob"/g).length,7)
const visits=process.argv.includes('--esteso')?24:1
const success={done:3,stopsHot:3,clean:3,stopsClose:3,jobsWon:3,tips:1000,maxiSafe:3,pts:300,seconds:72}
for(let z=0;z<7;z++){
 const invitation=localShift(story,z),first=routeFor(net,invitation)
 assert(!invitation.regular)
 assert.equal(closeKitchen(story,invitation,{done:2}),null)
 const miss={...success,tips:995,clean:0,stopsClose:0,jobsWon:0,maxiSafe:0,crashes:1,stopsHot:0,seconds:160}
 assert(!closeKitchen(story,invitation,miss).won)
 assert.deepEqual(routeFor(net,localShift(story,z)),first)
 for(let n=0;n<=visits;n++){
  const job=localShift(story,z),stops=routeFor(net,job)
  assert.equal(job.regular,n>0)
  assert.equal(job.visits,n)
  assert(stops&&stops.length>=(job.kind==='table'?3:4),job.name)
  if(n)assert.equal(stops[0],first.at(-1))
  const r=new Ride(net,ground)
  const seed=191+z*13+n
  // Try the same traffic twice, with and without a successful bench gesture.
  for(const extraSeconds of [0,4]){
   r.random=Math.random=rng(seed);r.streetSeed=seed
   r.wet=job.sky==='rain'
   startCommission(r,{...job,extraSeconds},stops,false)
   assert.equal(receipt(r).bonus,r.bag+(n?200:100))
   if(drive(r,{pay:true}))break
   assert.equal(r.time<=0,true,'Only a deadline can justify repeating the route with extra time')
  }
  assert.equal(r.done,3,job.name+' #'+n)
  if(!n)assert.equal(r.customer.name,job.contact.name)
  // Use fixed results for progression. The driving check proves reachability.
  const result=closeKitchen(story,job,success)
  assert.equal(result.first,n===0)
  assert(result.won)
  assert.equal(readStory(story).regulars[z],n+1)
  if(!n)assert.match(resultPanel({story,bank:0},job,success,result,''),/Giri sbloccati/)
 }
}
assert.match(customers(story),/Tutte le zone sbloccate/)
const base=owner(),a=owner(),b=owner()
for(const [profile,z] of [[a,0],[a,1],[b,1],[b,2]])closeKitchen(profile,localShift(profile,z),success)
const next={story:b}
mergeStory({story:base},{story:a},next)
assert.deepEqual(next.story.regulars,[1,1,1,0,0,0,0])
assert.equal(next.story.shifts,4)
console.log('Clienti fissi · 7 inviti e '+7*visits+' turni locali, ricavi, riapertura e schede concorrenti')
