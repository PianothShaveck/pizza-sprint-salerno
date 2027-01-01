// Long-form progression probe. Deliberately use the same GPS follower for
// all scooters. Its results describe this policy, not human completion time.
// Usage: node test/stagione.mjs [bike index] [starting balance in cents] [--ori]
// The optional additional runs retry missing gold medals with different
// cruising speeds and short turbo bursts, preserving every prior result.
import {roadField} from '../dist/pendenza.js'
import assert from 'node:assert/strict'
import {load,Driver} from './driver.mjs'
import {preventivo} from './pilota.mjs'
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {itinerary} from '../dist/itinerari.js'
import {loadStack} from '../dist/maxi.js'
import {tests,record,fit,reserve,medals} from '../dist/collaudi.js'
import {bikes,restore,skills,activeSkill} from '../dist/carriera.js'
import {profile} from '../dist/profilo.js'
const net=streets(load('salerno')),ground=roadField(field(load('relief')),net)
const bike=Number(process.argv[2]||5),bank=Number(process.argv[3]||0)
assert(bikes[bike])
const key=skills[bike].key
let raw=JSON.stringify({deliveries:96,bike,bank,tune:[3,3,3,3],
 stars:{0:3,1:3,2:3,3:3,4:3,5:3,6:3},
 found:Object.fromEntries(Array.from({length:14},(_,i)=>['spot'+i,true])),
 kits:{[key]:true},mastery:{[key]:skills[bike].target}})
const store={getItem:()=>raw,setItem:(_,s)=>{raw=s}}
const rows=[]
const extras=process.argv.includes('--ori')?[23,22,25,24,21,26,20,22.5,23.5,24.5]:[]
for(const [pass,cruise] of [21,24,17.5,...extras].entries()){
 const turbo=pass>=3&&pass%2===1
 for(const exam of tests){
  const {config:c,save}=profile(store)
  assert.equal(c.bike,bike)
  assert.equal(activeSkill(c),key)
  if(medals(c,exam)===2||cruise===17.5&&medals(c,exam))continue
  const {seed,zone,index}=exam
  Math.random=rng(seed)
  const d=new Driver(cruise),r=new Ride(net,ground)
  Object.assign(r,{intro:false,roundIndex:index,random:rng(seed),tune:c.tune,setup:bikes[bike],
   skill:activeSkill(c),cup:true,exam,pro:c.pro,reserveBoost:reserve(c)})
  r.reset(zone,false,null,itinerary(net,zone,index))
  r.wet=exam.sky==='rain'
  if(exam.maxi)loadStack(r)
  r.emit=event=>{
   if(event==='drop'){c.bank+=r.payout;c.deliveries++;save()}
  }
  for(let i=0;i<60*360&&!r.finished;i++){
   let input=preventivo(r,d.input(r))
   if(exam.metric==='stopsClose'&&r.range<9&&!r.hold&&r.range>5.5&&r.v<5)input={gas:true}
   if(turbo&&input.gas&&r.v>10&&r.turboReady&&r.range>95&&!(r.instr?.m<52))r.turbo()
   r.step(1/60,input)
  }
  const grade=record(c,r)
  for(let i=0;i<4;i++)while(fit(c,i)){}
  save()
  assert.deepEqual(restore(raw),c)
  rows.push({id:exam.id,cruise,turbo,grade,done:r.done,sec:Math.round(r.seconds*10)/10,
   hits:r.crashes,earned:r.money-r.pending,balance:c.bank,parts:c.pro.slice(),reserve:reserve(c)})
 }
}
console.log(JSON.stringify({bike,bank,rows}))
