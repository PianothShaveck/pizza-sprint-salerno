import {clamp,dist,wrap} from './corsa.js'
import {pinOn,validPin} from './giro.js'
import {trafficSeconds} from './incroci.js'

// Un solo percorso locale. La direzione di partenza e la distanza sul
// segmento distinguono anche due partenze sulla stessa strada.
const key='pizza-sprint-giro-crono-v1'
const stride=5,capacity=4096*stride,maxChars=160*1024
const pack=p=>[p.e.a.i,p.e.b.i,p.s]
const same=(a,b)=>a.e===b.e&&Math.abs(a.s-b.s)<.01

function unpack(net,data){
 if(!Array.isArray(data)||data.length!==3||!data.every(Number.isFinite))return null
 const [a,b,s]=data
 if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b))return null
 const e=net.nodes[a]?.out.find(edge=>edge.b.i===b)
 return validPin(net,{e,s})?pinOn(e,s):null
}

function startPosition(p){
 return {x:p.x-p.e.dz*p.e.lane,z:p.z+p.e.dx*p.e.lane}
}

// Confronta le posizioni con le stesse strisce d'asfalto di Ride.drive.
// In una cella di 32 m riusa l'elenco di strade per i campioni vicini.
function onRoad(net,cache,x,z){
 const cell=net.key(x,z)
 if(cell!==cache.cell){cache.roads=net.streetAt(x,z);cache.cell=cell}
 return cache.roads.some(e=>{
  const u=x-e.a.x,v=z-e.a.z,s=clamp(u*e.dx+v*e.dz,0,e.l)
  return (u-e.dx*s)**2+(v-e.dz*s)**2<=(e.w*.5+.02)**2
 })
}

// Decimi, centimetri e milliradianti. Ricavare il tempo dall'ultimo
// campione impedisce a un totale isolato di battere il giro registrato.
function check(net,from,to,points){
 if(!from||!to||!Array.isArray(points)||points.length<stride*2||
    points.length>capacity||points.length%stride||points[0]!==0)return null
 const start=startPosition(from),end=points.length-stride,ticks=points[end]
 if(!Number.isSafeInteger(ticks)||ticks<=0||dist(start,to)<14)return null
 const maxGap=Math.max(10,Math.ceil(ticks/512))
 const cache={}
 for(let i=0;i<points.length;i+=stride){
  for(let k=0;k<stride;k++)if(!Number.isSafeInteger(points[i+k]))return null
  const x=points[i+1]/100,z=points[i+2]/100
  if(Math.abs(points[i+3])>3142||Math.abs(points[i+4])>610)return null
  if(!i&&Math.hypot(x-start.x,z-start.z)>.01)return null
  if(i===end&&Math.hypot(x-to.x,z-to.z)>14.01)return null
  if(i){
   const j=i-stride,dt=points[i]-points[j]
   // Margine per il turbo, le spinte laterali e i due arrotondamenti.
   if(dt<=0||dt>maxGap||Math.hypot(points[i+1]-points[j+1],points[i+2]-points[j+2])>550*(dt+1))return null
  }
  if(!onRoad(net,cache,x,z))return null
 }
 return ticks/10
}

function read(net,storage){
 let raw
 // Uno spazio inaccessibile è diverso da uno vuoto. Nel primo caso
 // non tentare di sovrascrivere un record che non possiamo confrontare.
 try{raw=(storage??globalThis.localStorage).getItem(key)}catch{return undefined}
 if(typeof raw!=='string'||raw.length>maxChars)return null
 let data
 try{data=JSON.parse(raw)}catch{return null}
 const from=unpack(net,data?.from),to=unpack(net,data?.to)
 const time=check(net,from,to,data?.points)
 return time===null?null:{from,to,time,points:data.points}
}

export function lastTrack(net,storage){
 const best=read(net,storage)
 if(!best)return null
 const {from,to,time}=best
 return {from,to,time}
}

function add(points,r,tick){
 points.push(tick,Math.round(r.x*100),Math.round(r.z*100),
  Math.round(wrap(r.heading)*1000),Math.round(r.roll*1000))
}

export class Traccia{
 constructor(ride,fromPin,toPin,storage){
  this.net=ride.net
  this.storage=storage
  this.start=trafficSeconds(ride)
  this.stops=ride.stops
  this.waypoint=ride.waypoint
  this.record=this.saved=false
  this.best=this.time=null
  this.points=[]
  this.ghostCache={}
  this.interval=2
  this.valid=false
  if(!ride.free||!Number.isFinite(this.start)||!validPin(this.net,fromPin)||
     !validPin(this.net,toPin)||!this.waypoint)return
  this.from=pinOn(fromPin.e,fromPin.s)
  this.to=pinOn(toPin.e,toPin.s)
  if(!same(this.to,this.waypoint)||dist(ride,startPosition(this.from))>.01||dist(ride,this.to)<14)return
  this.valid=true
  this.previous=this.start
  this.x=ride.x;this.z=ride.z;this.metres=ride.odometer
  add(this.points,ride,0)
  this.compare(read(this.net,storage))
 }
 compare(other){
  if(other&&same(this.from,other.from)&&same(this.to,other.to)&&
     (!this.best||other.time<this.best.time))this.best=other
 }
 elapsed(r){
  return this.time??Math.max(0,trafficSeconds(r)-this.start)
 }
 sample(r,final){
  if(!this.valid||this.time!==null)return false
  const now=trafficSeconds(r),dt=now-this.previous,travel=r.odometer-this.metres
  // Il salto sulla mappa conserva tempo e chilometri, ma Ride.reset
  // sostituisce le tappe. Controllare anche i frame fra due campioni.
  if(!r.free||r.net!==this.net||r.stops!==this.stops||r.finished||
    (final?r.waypoint!==null:r.waypoint!==this.waypoint)||
    !Number.isFinite(now+travel+r.x+r.z+r.heading+r.roll)||dt<0||travel<0||
    travel>55*dt+.5||dist(this,r)>travel+15*dt+.5){
   this.valid=false
   return false
  }
  this.previous=now;this.metres=r.odometer;this.x=r.x;this.z=r.z
  // Campionare al passaggio del decimo. Arrotondare in anticipo farebbe
  // restare il fantasma indietro anche ripetendo gli stessi comandi.
  const points=this.points,ticks=(now-this.start)*10+1e-8
  const tick=final&&now>this.start?Math.max(1,Math.round(ticks)):Math.floor(ticks)
  const last=points[points.length-stride]
  if(final){
   if(tick===last&&tick>0)points.length-=stride
  }else if(tick<last+this.interval)return true
  // Per giri lunghi dimezzare la densità, conservando l'origine e un
  // posto per il passaggio finale anche tra due frame del rendering.
  if(points.length>=capacity-stride&&!final){
   let n=0
   for(let i=0;i<points.length;i+=stride*2){
    for(let k=0;k<stride;k++)points[n++]=points[i+k]
   }
   points.length=n
   this.interval*=2
  }
  add(points,r,tick)
  return true
 }
 track(r){this.sample(r,false)}
 finish(r){
  if(!this.sample(r,true))return
  this.time=check(this.net,this.from,this.to,this.points)
  if(this.time===null){this.valid=false;return}
  // Un'altra scheda potrebbe avere migliorato il tempo nel frattempo.
  const latest=read(this.net,this.storage)
  this.compare(latest)
  if(this.best&&this.best.time<=this.time)return
  this.record=true
  if(latest===undefined)return
  const raw=JSON.stringify({from:pack(this.from),to:pack(this.to),points:this.points})
  if(raw.length>maxChars)return
  try{
   (this.storage??globalThis.localStorage).setItem(key,raw)
   this.saved=true
  }catch{}
 }
 ghost(r){
  if(!this.valid||!this.best||this.time!==null||r.finished||r.hold||r.encounter)return null
  const t=this.elapsed(r)*10,p=this.best.points
  if(!Number.isFinite(t)||t>p[p.length-stride])return null
  let lo=0,hi=p.length/stride-1
  while(hi-lo>1){
   const mid=(lo+hi)>>1
   if(p[mid*stride]<=t)lo=mid
   else hi=mid
  }
  const i=lo*stride,j=hi*stride
  const u=(t-p[i])/(p[j]-p[i])
  const lerp=k=>p[i+k]+(p[j+k]-p[i+k])*u
  const x=lerp(1)/100,z=lerp(2)/100
  // Sulle tracce molto lunghe la densità ridotta può tagliare una curva.
  if(p[j]-p[i]>10&&!onRoad(this.net,this.ghostCache,x,z))return null
  return {x,z,roll:lerp(4)/1000,
   heading:p[i+3]/1000+wrap((p[j+3]-p[i+3])/1000)*u}
 }
}
