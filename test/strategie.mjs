// Matched itineraries. The driver obeys the GPS and buys parking when possible.
// Changed stop order changes the streets and may change which events are met.
import {load,Driver} from './driver.mjs'
import {preventivo} from './pilota.mjs'
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {itinerary} from '../dist/itinerari.js'
import {menu,book} from '../dist/carico.js'
import {twoDoors} from '../dist/doppia.js'
const net=streets(load('salerno')),ground=field(load('relief')),rows=[]
for(let zone=0;zone<7;zone++)for(let n=0;n<6;n++){
 const seed=827+n
 const plan=menu(net,zone,n)
 const route=itinerary(net,zone,n)
 for(const mode of ['trip','double']){
  const pair=mode==='double'?twoDoors(net,route):null
  if(mode==='double'&&!pair)continue
  const fast=plan.choices[0],urgent=plan.choices.find(q=>q.order[0]===plan.urgent)
  if(mode==='trip'&&fast===urgent)continue
  for(const alternative of [false,true]){
   Math.random=rng(seed)
   const d=new Driver(),r=new Ride(net,ground)
   const batch=mode==='trip'?book(plan,alternative?urgent:fast):null
   Object.assign(r,{intro:false,roundIndex:n,random:rng(seed),offerDouble:mode==='double'})
   r.reset(zone,false,null,batch?.stops??route,batch)
   let checked=false,bonus=0,proposed=null
   r.emit=(event,b)=>{if(event==='drop'&&r.job?.kind===(batch?'express':'double'))bonus+=b.extra||0}
   for(let j=0;j<18000&&!r.finished;j++){
    if(r.encounter)r.resolveParking(true)
    if(!checked&&r.duo?.alt&&!r.hold){
     if(alternative&&!r.swapDoors())throw Error('swap')
     checked=true
     proposed=r.duo.current.prize
    }
    r.step(1/30,preventivo(r,d.input(r)))
   }
   rows.push({zone,n,mode,alternative,seed,selected:!!batch||checked,bonus,proposed,
    done:r.done,stars:r.stars,sec:+r.seconds.toFixed(1),metres:Math.round(r.odometer),
    money:r.money-r.pending,hits:r.crashes,hot:r.stopsHot})
  }
 }
}
console.log(JSON.stringify(rows))
