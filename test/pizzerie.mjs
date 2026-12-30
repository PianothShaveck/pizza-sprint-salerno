import {Ride,streets,field,nearbyOrders,rng,zones} from '../dist/corsa.js'
import {load,drive} from './driver.mjs'
import assert from 'node:assert/strict'
Math.random=rng(439)
const d=load('salerno'),net=streets(d),y=field(load('relief')),r=new Ride(net,y)
const shops=d.pizzerie.filter(p=>p[2]),failures=[]
let rounds=0
assert(shops.length>0)
for(const shop of shops){
  const origin=net.near(shop)
  for(let i=0;i<30;i++){
    const stops=nearbyOrders(origin)
    assert.equal(new Set(stops).size,4,'Tappe duplicate')
    assert.equal(stops[0],origin)
    rounds++
    if(i>0)continue
    r.reset(zones.length,false,null,stops)
    if(!drive(r)){
      const failed={nome:shop[2],fatte:r.done,x:r.x,z:r.z,mancano:r.left,stop:stops.map(p=>p.i)}
      failures.push(failed)
      console.error(failed)
    }
  }
}
assert.deepEqual(failures,[])
console.log(rounds,'itinerari validi,',shops.length,'pizzerie,',3*shops.length,'consegne completate')
