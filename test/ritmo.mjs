import assert from 'node:assert/strict'
// Observe pickup opportunities on 35 ordinary shifts. An interval with no
// active line, turn cue, hazard, light or slipstream may still require
// steering or braking. It does not directly measure player engagement.
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {load,Driver} from './driver.mjs'
import {itinerary} from '../dist/itinerari.js'
const net=streets(load('salerno')),ground=field(load('relief')),r=new Ride(net,ground)
let total=0,withLine=0,lines=0,doors=0,opportunities=0,noCue=0,meters=0,completed=0
for(let zone=0;zone<7;zone++)for(let i=0;i<5;i++){
 r.intro=false;r.roundIndex=i;r.random=rng(827+i);r.reset(zone,false,null,itinerary(net,zone,i))
 let leg=-1,prev=null,here=false;const p=new Driver()
 for(let j=0;j<600*30&&!r.finished;j++){
  if(r.encounter)r.resolveParking(true)
  if(!r.hold&&r.done!==leg){
   if(here)withLine++
   here=false;leg=r.done;doors++
  }
  if(r.line&&prev!==r.line){lines++;prev=r.line;here=true}
  if(!r.hold&&r.v>10&&r.range>70){
   total++
   if(r.line)opportunities++
   if(!r.line&&!r.hint&&!r.instr&&!r.draft&&!r.light)noCue++
  }
  r.step(1/30,p.input(r))
 }
 if(here)withLine++
 meters+=r.odometer;completed+=r.done===3
}
console.log({total,withLine,lines,doors,opportunities,noCue,meters,completed})
assert.equal(completed,35)
assert.equal(doors,105)
assert(withLine>=65)
assert(opportunities/total>.21)
