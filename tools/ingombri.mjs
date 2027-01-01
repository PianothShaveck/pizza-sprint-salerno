// Diagnostic only. Project nearby cars onto the axes of roadside props.
// A candidate needs visual confirmation, especially at road crossings.
import {Ride,rng,field,streets,dist,zones} from '../dist/corsa.js'
import {itinerary,service} from '../dist/itinerari.js'
import {load,Driver} from '../test/driver.mjs'
import {roadField} from '../dist/pendenza.js'
import {Imprevisti} from '../dist/imprevisti.js'
import {Scene} from '../dist/three.module.js'

const net=streets(load('salerno')),ground=roadField(field(load('relief')),net)
const props=new Imprevisti(new Scene(),ground)
const bounds={buca:[.62,.1],lavori:[.86,.24],incidente:[1,1.8],portiera:[.9,1.9]}
const seen=new Set(),hits=[]
function sample(r,zone,index){
 props.update(r.events,r,r.seconds)
 for(const car of r.cars){
  if(dist(car,r)>64)continue
  for(const q of r.events){
   if(!bounds[q.kind]||dist(q,car)>6)continue
   const key=[zone,index,q.id,car.id].join('/')
   if(seen.has(key))continue
   const sign=q.kind==='buca'?props.active.get(q.id)?.sign:null
   if(q.kind==='buca'&&!sign?.visible)continue
   const x=car.x-q.x-(sign?.position.x||0),z=car.z-q.z-(sign?.position.z||0)
   const u=x*q.e.dx+z*q.e.dz,v=z*q.e.dx-x*q.e.dz
   const cs=Math.abs(Math.cos(car.dir-q.dir)),sn=Math.abs(Math.sin(car.dir-q.dir))
   const a=car.length*cs+car.width*sn,b=car.width*cs+car.length*sn
   const [w,d]=bounds[q.kind]
   if(Math.abs(u-(q.kind==='lavori'?.26:0))>=a+d-.03||Math.abs(v)>=b+w-.03)continue
   seen.add(key)
   hits.push({key,kind:q.kind,street:q.e.r[0],at:+r.seconds.toFixed(2),car:car.type})
  }
 }
}

let complete=0,stops=0
const rounds=6
for(let zone=0;zone<zones.length;zone++)for(let index=0;index<rounds;index++){
 const seed=2719+index*11+zone*107
 Math.random=rng(seed)
 const driver=new Driver(13),r=new Ride(net,ground),kind=service(zone,index)
 Object.assign(r,{intro:false,roundIndex:index,random:rng(seed),wet:index%4===2,
  tableOrder:kind==='table',offerDouble:kind==='double',patrolShift:index%3===1})
 r.reset(zone,false,null,itinerary(net,zone,index,true))
 for(let i=0;i<6300&&!r.finished;i++){
  if(r.encounter)r.resolveParking(true)
  r.step(1/30,driver.input(r))
  if(i%3===0)sample(r,zone,index)
 }
 complete+=+(r.done===3)
 stops+=r.done
}
console.log(JSON.stringify({attempts:rounds*zones.length,complete,stops,candidates:hits.length,hits}))
