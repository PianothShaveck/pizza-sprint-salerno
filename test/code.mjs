// Brake to a full stop behind one or two stationary cars on each real
// light approach. Try four reaction times and three physics frame rates.
import assert from 'node:assert/strict'
import {Ride,rng,field,streets,dist} from '../dist/corsa.js'
import {load} from './driver.mjs'
const net=streets(load('salerno')),ground=field(load('relief')),r=new Ride(net,ground)
const place=(e,s,lane)=>({e,s,x:e.a.x+e.dx*s-e.dz*lane,z:e.a.z+e.dz*s+e.dx*lane,lane,dir:e.dir})
function at(p,d,lane){
  for(const [e,a] of net.lights.approach)if(a.p===p&&a.s-d>=0&&a.s-d<e.l)return place(e,a.s-d,lane)
}
const init=(p,cars,lane)=>{
 let target=3.35+cars*4.65
 let start=at(p,target+2.1,lane)
 if(!start)return false
 r.random=rng(257);r.intro=false;r.reset(2,true,start.e.a)
 Object.assign(r,start,{v:8,free:false,heading:start.e.dir,move:true,cars:[],events:[],line:null,odometer:0,prevWorld:start,cell:null,seconds:15-p.offset,time:80})
 r.pose(0);r.distance()
 for(let n=0;n<cars;n++){
  let pos=at(p,4.15+n*4.65,lane)
  if(!pos)return false
  let c={...pos,speed:0,v:7,homeLane:1,type:'auto',width:.85,length:1.9,id:++r.vehicleId,straight:true}
  r.cars.push(c);r.planTraffic(c)
 }
 return true
}
let runs=0
for(const cars of [1,2])for(const offset of [0,.25,.5,1]){
 for(const hz of [30,60,90])for(const p of net.lights.points){
  const lane=p.e.r[2]?Math.min(p.e.w*.23,1.7):p.e.lane
  assert(init(p,cars,lane))
  const lead=r.cars.at(-1)
  for(let i=0;i<Math.round(hz*(5+offset));i++)r.step(1/hz,{brake:true})
  const point={x:r.x,z:r.z}
  const label=p.e.b.i+' / '+cars+' auto / '+hz+' Hz / '+offset+' s'
  assert.equal(r.v,0,label)
  assert(r.light?.won,'Sosta in coda '+label)
  for(let i=0;i<2*hz;i++){
   r.step(1/hz,{gas:true})
   const dx=r.x-lead.x,dz=r.z-lead.z
   const gap=dx*Math.sin(lead.dir)-dz*Math.cos(lead.dir)
   const lat=dx*Math.cos(lead.dir)+dz*Math.sin(lead.dir)
   assert(Math.abs(gap)>=2.76||Math.abs(lat)>=1.19,'Paraurti '+label)
  }
  assert.equal(r.crashes,0,'Urto '+label)
  assert(dist(point,r)>1,'Blocco '+label)
  runs++
 }
}
console.log(runs,'ripartenze, nessun urto o blocco in coda')
