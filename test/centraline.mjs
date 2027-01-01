import assert from 'node:assert/strict'
import {chips,mount,coast,partialBoost} from '../dist/centraline.js'
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {restore} from '../dist/carriera.js'
import {profile} from '../dist/profilo.js'
import {load} from './driver.mjs'

const full={tune:[3,3,3,3],bank:30000}
assert.equal(restore('{"chips":14,"chip":1}').chip,0)
assert.equal(restore(JSON.stringify({...full,chips:7,chip:3})).chip,0)
assert.equal(restore(JSON.stringify({...full,chips:14,chip:5})).chip,0)
const c=restore(null)
assert(!mount(c,1))
Object.assign(c,full)
assert(!mount(c,-1)&&!mount(c,1.3)&&!mount(c,4))
for(let i=1;i<4;i++){
 const before=c.bank
 assert(mount(c,i))
 assert.equal(c.chip,i)
 assert.equal(c.bank,before-chips[i].cost)
 assert.deepEqual(restore(JSON.stringify(c)),c)
 assert(mount(c,0)&&mount(c,i))
 assert.equal(c.bank,before-chips[i].cost)
}
for(const [balance,id] of [[12000,1],[12000,2],[24000,3]]){
 let raw=JSON.stringify({...full,bank:balance})
 const store={getItem:()=>raw,setItem:(_,s)=>{raw=s}}
 const a=profile(store),b=profile(store)
 assert(mount(a.config,1)&&mount(b.config,id))
 a.save();b.save()
 const result=restore(raw)
 const ok=id!==1&&balance>=chips[1].cost+chips[id].cost
 assert.equal(result.bank,balance-chips[1].cost-(ok?chips[id].cost:0))
 assert.equal(result.chip,ok?id:1)
}
const net=streets(load('salerno')),ground=field(load('relief'))
const r=new Ride(net,ground)
r.random=rng(827);r.intro=false;r.reset(0)
r.chip=1;r.charge=.499;assert(!r.turboReady&&!r.turbo())
r.charge=.64;assert(partialBoost(r)&&r.turboReady&&r.turbo())
assert(Math.abs(r.charge-.14)<1e-8&&r.boost<1)
assert(!r.turbo())
r.boost=0;r.charge=1
assert(r.turbo()&&r.boost>1&&r.charge===0)
r.chip=3
const before=r.boost
r.credit('bonus')
assert.equal(r.boost,before)
r.credit('pass')
assert(!r.hasSpare)
r.boost=0;r.credit('curve');assert.equal(r.boost,0)
assert(r.hasSpare&&r.turboReady)
const saved=r.charge
assert(r.turbo()&&!r.hasSpare)
assert.equal(r.charge,saved)
r.boost=0;r.credit('bonus')
assert(!r.hasSpare)
r.credit('dodge');r.credit('curve');assert(r.hasSpare)
r.reset(0);assert(!r.hasSpare)
r.move=true
r.charge=.15;r.v=16;r.chip=2
for(const [gas,brake] of [[true,false],[false,true],[true,true]])coast(r,10,gas,brake)
assert.equal(r.charge,.15)
r.wrong=true;coast(r,10,false,false)
assert.equal(r.charge,.15)
r.wrong=false;coast(r,10,false,false)
assert.equal(r.charge,.25)
coast(r,100,false,false)
assert.equal(r.charge,1)
console.log('Centraline, carica, ripristino e acquisti su due schede OK')
