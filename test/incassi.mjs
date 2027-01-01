import assert from 'node:assert/strict'
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {hireRack,PREMIUM,HIRE} from '../dist/maxi.js'
import {load,drive} from './driver.mjs'
import {receipt} from '../dist/ordini.js'

const net=streets(load('salerno')),ground=field(load('relief'))
let wallet=0,stops=[]
const r=new Ride(net,ground,(key,bill)=>{
 if(key!=='drop')return
 wallet+=r.payout
 assert.equal(wallet,r.money-r.pending)
 if(r.done<3)assert.equal(r.payout,bill.cash)
 stops.push({paid:r.payout,earned:bill.net,base:bill.fare+bill.tip,bonus:bill.bonus,held:r.pending})
})
for(const maxi of [false,true]){
 stops=[];wallet=0;r.random=rng(827);r.reset(0)
 if(maxi){assert(hireRack(r,{deliveries:5,bank:500}));wallet-=HIRE}
 assert(drive(r,{pay:false}))
 assert.equal(stops.length,3)
 assert.equal(stops[0].paid,stops[0].base)
 assert.equal(stops[0].held,stops[0].bonus)
 assert.equal(stops[2].held,0)
 assert.equal(wallet,stops.reduce((s,q)=>s+q.earned,maxi?-HIRE:0))
 assert.equal(r.money,wallet)
 console.log(maxi?'Maxi':'Normale',stops)
}
wallet=0;r.reset(0)
r.credit('bonus')
r.deliver()
const first=r.bill
assert.equal(wallet,first.fare+first.tip)
assert.equal(first.net,first.cash+r.pending)
assert(r.pending>0)
r.reset(0)
assert.equal(r.pending,0)
assert.equal(r.payout,0)
assert(wallet<first.net)
// Driving in circles cannot keep increasing the bonus. The optional
// rack and its loss are accounted for separately from the manoeuvres.
for(const maxi of [false,true]){
 r.reset(0)
 if(maxi)hireRack(r,{deliveries:5,bank:500})
 for(let i=0;i<100;i++)r.credit('bonus')
 assert.equal(r.looseBonus,400)
 r.impact(6,'curb')
 assert.equal(r.looseBonus,300)
 assert.equal(r.bag,300+(maxi?PREMIUM:0))
 assert.equal(r.stash(200),100)
 assert.equal(r.looseBonus,400)
}
r.reset(1);r.wet=true;r.range=2
r.job={kind:'precision',target:6,prize:100}
let last=Infinity
for(let d=0;d<=100;d++){
 r.damage=d
 const b=receipt(r)
 assert(b.net<=last)
 last=b.net
 assert.equal(b.weather,d<=15?100:0)
 assert.equal(b.extra,d<=50?100:0)
 if(d>=80)assert.equal(b.net,0)
}
r.reset(0,true)
assert.equal(r.stash(80),0)
assert.equal(r.bag,0)
console.log('Saldo dopo ogni tappa, trasferimento unico, abbandono, tetto bonus, perdite, Maxi e qualità OK')

// Two completed stops, then an actual timeout. A restart must never
// grant the unpaid bonuses or take back either customer's tip.
wallet=0;r.intro=false;r.reset(3)
let confirmed=0,held=0
for(let i=0;i<2;i++){
 r.credit('bonus')
 assert(r.deliver())
 assert(r.bill.tip>0)
 confirmed+=r.bill.fare+r.bill.tip
 held+=r.bill.bonus
 assert.equal(r.pending,held)
 assert.equal(wallet,confirmed)
 assert(r.depart())
}
r.time=.01;r.step(1/30,{gas:true})
assert(r.finished&&r.done===2)
assert.equal(r.money-r.pending,confirmed)
r.reset(3)
assert.equal(wallet,confirmed)
assert.equal(r.pending,0)
