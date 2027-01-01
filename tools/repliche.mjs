// Run from the repository root with node tools/repliche.mjs [1..5].
// The same roads, seed, parking policy, orders, clock and release threshold
// are used for each pair. The two drivers are scripts, not skill percentiles.
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {load,Driver} from '../test/driver.mjs'
import {roadField} from '../dist/pendenza.js'
import {commission,localShift,routeFor,objective,startCommission} from '../dist/commissioni.js'
import {preventivo} from '../test/pilota.mjs'

const repetitions=Number(process.argv[2]??5)
if(!Number.isInteger(repetitions)||repetitions<1||repetitions>5)throw Error('Scegli da 1 a 5 ripetizioni')
const net=streets(load('salerno')),ground=roadField(field(load('relief')),net)
const jobs=[
 ...Array.from({length:48},(_,i)=>commission({choices:[1,1,1]},i>>2,i%4)),
 ...[1,5,9].map(i=>commission({choices:[2,2,2]},i,3)),
 ...Array.from({length:7},(_,i)=>localShift({owned:1,regulars:Array(7).fill(0)},i))
]

function run(job,stops,n,tune,avoid){
 const seed=1000*(1+n)+job.index
 Math.random=rng(seed)
 const legs=[]
 const r=new Ride(net,ground,name=>{
  if(name==='drop')legs.push({
   range:+r.range.toFixed(1),grade:r.quality,tip:r.bill.tip,
   time:+r.time.toFixed(1),crashes:r.crashes
  })
 })
 r.streetSeed=seed
 r.random=rng(job.index*919+n+1)
 r.tune=Array(4).fill(tune)
 r.wet=job.sky==='rain'
 startCommission(r,job,stops,false)
 const driver=new Driver(17.5)
 let pulse=0,braking=0,last=null
 for(let i=0;i<18000&&!r.finished;i++){
  if(r.encounter)r.resolveParking(true)
  let input=driver.input(r)
  if(avoid)input=preventivo(r,input)
  if(r.goal!==last){last=r.goal;pulse=braking=0}
  if(!r.hold&&!r.encounter&&r.range<30&&r.range>0&&!r.road?.flat){
   const toward=(r.goal.x-r.x)*Math.sin(r.heading)-(r.goal.z-r.z)*Math.cos(r.heading)
   // Test responses from 5 to 13 ticks. Both drivers can correct a
   // premature stop during the same window that the HUD presents.
   if(!braking&&r.range<Math.max(6,2.3+r.brakingDistance+.3*r.v)&&toward>=0)braking=5+n*2
   if(!pulse&&r.correctingStop&&r.park>=.23)
    pulse=Math.min(17,Math.max(7,Math.ceil(Math.sqrt((r.range-5.8)/6)*26)))
   if(pulse>0){pulse--;input={gas:true}}
   else if(braking>1){braking--;input={gas:r.v<driver.cruise,steer:input.steer||0}}
   else if(braking||r.range<=6)input={brake:true,steer:input.steer||0}
  }
  r.step(1/30,input)
 }
 if(!r.finished||!Number.isFinite(r.money+r.seconds))throw Error(job.name+' '+seed)
 return {tune,avoid,done:r.done,won:r.done===3&&objective(job,r).won,
  seconds:+r.seconds.toFixed(1),hot:r.stopsHot,crashes:r.crashes,money:r.money,legs}
}

const groups=[]
for(const job of jobs){
 const stops=routeFor(net,job)
 for(let n=0;n<repetitions;n++){
  const rows=[]
  for(const avoid of [false,true])for(const tune of [0,3])rows.push(run(job,stops,n,tune,avoid))
  groups.push({job:job.name,seed:1000*(1+n)+job.index,stops:stops.map(p=>p.i),rows})
 }
}
const totals=groups[0].rows.map(({tune,avoid},i)=>{
 const samples=groups.map(g=>g.rows[i])
 const sum=f=>samples.reduce((n,r)=>n+Number(f(r)),0)
 return {tune,avoid,count:samples.length,finished:sum(r=>r.done===3),won:sum(r=>r.won),
  crashes:sum(r=>r.crashes),hot:sum(r=>r.hot),cents:sum(r=>r.money)}
})
console.log(JSON.stringify({totals,groups},null,1))
