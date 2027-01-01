// Optional controlled comparison. All strategies get the same start, route,
// initial setup and random seed. Traffic may diverge as speed changes.
import {roadField} from '../dist/pendenza.js'
import {load,Driver} from './driver.mjs'
import {preventivo} from './pilota.mjs'
import {Ride,rng,field,streets} from '../dist/corsa.js'
import {itinerary,service} from '../dist/itinerari.js'
const net=streets(load('salerno')),ground=roadField(field(load('relief')),net)
// --margini stresses starts in traffic and deadlines at a slower pace.
const margins=process.argv.includes('--margini')
const hz=30,rows=[],styles=margins?['base','linea','veloce']:['base','linea','dosso','spinta','veloce']
for(let zone=0;zone<7;zone++)for(let index=0;index<(margins?50:10);index++){
 const route=itinerary(net,zone,index,true),kind=service(zone,index)
 const seed=2719+index*11+zone*107
 for(const style of styles){
  Math.random=rng(seed)
  const pace=style==='veloce'?(margins?17.5:21):(margins?13:17.5)
  const d=new Driver(pace),r=new Ride(net,ground)
  Object.assign(r,{intro:false,roundIndex:index,random:rng(seed),wet:index%4===2,tableOrder:kind==='table',offerDouble:kind==='double',patrolShift:index%3===1})
  r.reset(zone,false,null,route)
  const row={zone,index,seed,style,kind,wet:r.wet,turbo:0,urti:0,dossi:0,salti:0,bassa:0,soste:0,stelle:0}
  if(margins)row.arr=[]
  let passed=0,stopped=0,lag=Array(7).fill('')
  r.emit=(event,data)=>{
   if(event==='suspension'){row.dossi++;passed=r.v}
   if(event==='collect'&&data?.kind==='dosso'){row.salti++;if(passed<6)row.bassa++}
   if(margins&&(event==='drop'||event==='timeout'))
    row.arr.push([event,r.done,+r.time.toFixed(2),r.limit,r.e.r[0],r.crashes,Math.round(r.odometer)])
   if(event==='parking')row.soste++
  }
  for(let j=0;j<hz*300&&!r.finished;j++){
   if(r.encounter)r.resolveParking(true)
   const input=style==='base'?d.input(r):preventivo(r,d.input(r))
   const cue=lag.shift()
   lag.push(r.hint?'':r.humpCue)
   if(!r.hold&&r.range>16&&!input.brake&&style!=='base'&&style!=='linea'){
    if(cue?.startsWith('Dosso')&&r.v>4.5)input.gas=false
    if(cue==='Ora gas!'&&r.v>4.5)input.gas=true
    if((style==='spinta'||style==='veloce')&&!cue&&!r.humpCue&&!r.hint&&!r.hump&&r.turboReady&&input.gas&&Math.abs(input.steer)<.23&&r.range>55&&(r.instr?.m??100)>45&&r.v>3&&r.turbo())row.turbo++
   }
   r.step(1/hz,input)
   if(!r.hold&&input.gas&&!input.brake&&r.v<.25)stopped++;else stopped=0
   row.attesa=Math.max(row.attesa||0,stopped)
   if(!Number.isFinite(r.v+r.x+r.z+r.seconds))throw Error('Stato non valido')
  }
  Object.assign(row,{metri:Math.round(r.odometer),secondi:+r.seconds.toFixed(2),consegne:r.done,urti:r.crashes,qualita:r.pts,stelle:r.stars,centesimi:r.money-(r.pending||0),sorpassi:r.passes})
  rows.push(row)
 }
}
console.log(JSON.stringify(rows))
