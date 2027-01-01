import assert from 'node:assert/strict'
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {roadField} from '../dist/pendenza.js'
import {itinerary,previewShift,service} from '../dist/itinerari.js'
import {load,drive} from './driver.mjs'

const net=streets(load('salerno')),ground=roadField(field(load('relief')),net)
const extended=process.argv.includes('--esteso')
let pairs=0
const totals=[0,0].map(()=>({paid:0,metres:0,seconds:0,errors:0,stars:0}))
for(let zone=0;zone<7;zone++)for(let n=1;n<=(extended?48:4);n++){
 const preview=previewShift(net,zone,n,true)
 assert.equal(preview.table,service(zone,n)==='table')
 if(!preview.table)continue
 pairs++
 for(const table of [true,false]){
  if(!extended&&!table)continue
  const receipts=[],r=new Ride(net,ground,(type,bill)=>{
   if(type==='drop')receipts.push({...bill,paid:r.payout})
  })
  const stops=itinerary(net,zone,n,true)
  const seed=821+n
  Math.random=rng(seed)
  Object.assign(r,{roundIndex:n,intro:false,random:rng(seed),tableOrder:table})
  r.reset(zone,false,null,stops)
  assert.equal(r.table,table)
  if(table)assert.equal(r.meet,-1)
  drive(r,{pay:true})
  const t=totals[+table]
  t.paid+=r.money-r.pending
  t.metres+=r.odometer;t.seconds+=r.seconds;t.stars+=r.stars
  if(r.done<3){t.errors++;continue}
  const sizes=table?[1,2]:[1,1,1]
  assert.deepEqual(receipts.map(q=>q.boxes),sizes)
  assert.equal(receipts.reduce((s,q)=>s+q.quality*q.boxes,0),r.pts)
  assert.equal(r.pts<=300,true)
  assert.equal(receipts.reduce((s,q)=>s+q.paid,0),r.money)
  if(table){
   assert.equal(r.goal,stops[2])
   assert.equal(r.job.kind,'express')
   assert.equal(!!receipts[1].extra,!!receipts[1].hot)
   assert.equal(r.pending,0)
   assert.equal(r.fees,0)
  }
 }
}
console.log(pairs+' tavolate, valori complessivi',totals)
assert.equal(pairs,extended?84:7)
assert.equal(totals[1].errors,0)
