import {Ride,streets,field,zones,rng} from '../dist/corsa.js'
import {load,drive} from './driver.mjs'
import assert from 'node:assert/strict'
Math.random=rng(827)
const r=new Ride(streets(load('salerno')),field(load('relief')))
const failures=[]
for(let i=0;i<zones.length;i++){
  r.reset(i)
  const success=drive(r,{buttons:true})
  const rating=r.stars===1?'1 stella':r.stars+' stelle'
  const collisions=r.crashes===1?'1 urto':r.crashes+' urti'
  console.log(zones[i][0],r.done+'/3',Math.round(r.odometer)+' m',rating,r.money+' cent',collisions)
  if(!success)failures.push([zones[i][0],r.done,r.x,r.z,r.left])
}
assert.deepEqual(failures,[])
