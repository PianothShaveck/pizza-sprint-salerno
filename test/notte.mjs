import assert from 'node:assert/strict'
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {load,drive,Driver} from './driver.mjs'
import {roadField} from '../dist/pendenza.js'
import {bikes} from '../dist/carriera.js'
import {preventivo} from './pilota.mjs'
import {nightOrders,cameo,lineFor} from '../dist/notte.js'
import {restore} from '../dist/carriera.js'
import {commission,routeFor,startCommission} from '../dist/commissioni.js'
const net=streets(load('salerno')),ground=field(load('relief')),orders=nightOrders(net)
assert.equal(orders[1].out[0].r[0],'Via San Leonardo')
assert.equal(orders[3].out[0].r[0],'Via Ostaglio')
const tries=process.argv.includes('--esteso')?10:2
for(let i=0;i<tries;i++){
 const seen=[]
 const r=new Ride(net,ground,(name,bill)=>{
  if(name==='drop')seen.push({where:r.customer.name,id:r.customer.variant,quality:bill.quality})
 })
 r.night=true;r.patrolShift=true;r.intro=false;r.random=rng(827+i);r.roundIndex=i
 r.reset(4,false,null,orders)
 const won=drive(r,{pay:false})
 console.log(i,seen.map(s=>s.id),won,Math.round(r.odometer),Math.round(r.seconds),r.crashes,r.stars,r.money)
 assert(won)
 assert.deepEqual(seen.map(s=>s.id),[16,17,18])
 assert.equal(r.fees,0)
}
assert.equal(restore('{"stars":{"notte":2}}').stars.notte,2)
assert.equal(cameo(0),-1)
assert.equal(cameo(6),2)
assert.equal(cameo(7),1)
assert.equal(cameo(8),0)
assert.equal(cameo(9),0) // threshold fell during an ineligible shift
assert.equal(cameo(9,9),-1)
assert.equal(cameo(38,9),-1)
assert.equal(cameo(39,9),2)
assert.equal(cameo(41,9),0)
assert.equal(cameo(125,123),-1)
assert.equal(restore('{"deliveries":125}').lastGuest,0)
assert.equal(restore('{"deliveries":125,"lastGuest":123}').lastGuest,123)
assert.equal(restore('{"deliveries":0,"lastGuest":123}').lastGuest,0)
for(const q of [3,65,90])for(const i of [0,1])assert.equal(lineFor({quality:q},i).length,3)
for(const n of [6,7,8,9]){
 let guests=0
 const r=new Ride(net,ground,k=>{if(k==='drop'&&r.customer.guest)guests++})
 r.intro=false;r.guestStop=cameo(n,n===9?9:0);r.random=rng(827);r.reset(0)
 assert(drive(r,{pay:true}))
 assert.equal(guests,n<=8?1:0)
}
// A reserved hand-off wins even when the guest is due at the same stop.
// The next ordinary stop can take it, including in the story.
for(const [i,j,lesson,slot,expected] of [
 [0,0,true,0,[]],[0,0,false,2,[]],[0,0,false,0,[1]],[0,0,false,1,[2]],
 [0,1,false,0,[]],[5,3,false,0,[]],[11,3,false,0,[]]
]){
 const job=commission({choices:[1,1,1]},i,j)
 const seen=[]
 const r=new Ride(net,ground,k=>{if(k==='drop'&&r.customer.guest)seen.push(r.done)})
 r.random=rng(827)
 startCommission(r,job,routeFor(net,job),lesson,slot)
 assert(drive(r,{pay:true}),job.name)
 assert.deepEqual(seen,expected)
 assert.equal(r.customer.name,job.contact.name)
}

// A reference run on the production road surface. The long shift is
// deliberately difficult. Verify that a clean ride can earn all stars.
{
 const r=new Ride(net,roadField(ground,net)),pilot=new Driver(18.4)
 Object.assign(r,{night:true,intro:false,patrolShift:true,roundIndex:0,random:rng(855),streetSeed:0x5ace951a,
  skill:'termico',setup:bikes[0],tune:[3,3,3,3]})
 r.reset(4,false,null,orders)
 for(let tick=0;tick<16000&&!r.finished;tick++){
  if(r.encounter)r.resolveParking(!r.encounter.walk)
  const input=preventivo(r,pilot.input(r))
  if(input.gas&&r.v>13&&r.turboReady&&r.range>95&&!(r.instr?.m<52))r.turbo()
  r.step(1/60,input)
 }
 assert(r.finished&&r.done===3)
 assert.equal(r.stars,3)
 console.log('Tre stelle di notte · qualità',r.pts+'/300 · urti',r.crashes)
}
