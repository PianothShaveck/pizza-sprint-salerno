import assert from 'node:assert/strict'
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {load,Driver} from './driver.mjs'
import {itinerary} from '../dist/itinerari.js'
import {humpSite,rollHump,approachHump} from '../dist/dossi.js'

const net=streets(load('salerno')),ground=field(load('relief'))
for(const act of ['gas','coast','brake','late','resume']){
 const p=new Driver(),r=new Ride(net,ground)
 Object.assign(r,{intro:false,roundIndex:1,random:rng(890)})
 r.reset(1,false,null,itinerary(net,1,1))
 const q=r.events.find(x=>x.kind==='dosso'&&r.route.includes(x.e))
 assert(q)
 const events=[]
 r.emit=(event,data)=>{if(data?.kind==='dosso')events.push(data)}
 let first=null,ready=null,peak=0,post=false
 for(let i=0;i<60*20;i++){
  const input=p.input(r)
  if(r.humpCue)first??=i
  if(r.hump?.ready)ready??=i
  if(first!=null&&i-first>=24){
   input.gas=act==='gas'||ready!=null&&(act==='resume'&&i-ready>=16||act==='late'&&i-ready>=78)
   input.brake=act==='brake'&&ready!=null
  }
  r.step(1/60,input)
  peak=Math.max(peak,r.ridge)
  if(q.spent&&!r.hump){post=true;break}
 }
 assert(post&&peak>.06&&peak<.25)
 assert.equal(events.length,act==='resume'?1:0)
 if(act==='resume'){
  assert.equal(events[0].amount,55)
  assert(ready-first>30)
  assert(r.pulling)
  approachHump(r,q,0,0,1,false,false,1/60)
  rollHump(r,.2,true,false)
  assert.equal(events.length,1)
 }
 for(const flag of ['cup','stock','daily','free','night'])assert(!humpSite({...r,[flag]:true,events:[]},q.e,q.s,'buca'))
}
console.log('Dosso, rilascio, ripresa, ritardo e freno OK')
