import assert from 'node:assert/strict'
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {load,drive} from './driver.mjs'
import {nightOrders,cameo,lineFor} from '../dist/notte.js'
import {restore} from '../dist/carriera.js'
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
assert.equal(cameo(9),-1)
for(const q of [3,65,90])for(const i of [0,1])assert.equal(lineFor({quality:q},i).length,3)
for(const n of [6,7,8,9]){
 let guests=0
 const r=new Ride(net,ground,k=>{if(k==='drop'&&r.customer.guest)guests++})
 r.intro=false;r.guestStop=cameo(n);r.random=rng(827);r.reset(0)
 assert(drive(r,{pay:true}))
 assert.equal(guests,n<=8?1:0)
}
