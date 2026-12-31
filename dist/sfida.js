import {clamp,wrap} from './corsa.js'
import {HOT_QUALITY} from './ordini.js'

// One local daily record per class. Never send a rider's trace off the device.
// Points are deciseconds, centimetres and milliradians. Each delivery
// gets its own track, so the ghost never teleports between customers.
const key='pizza-sprint-crono-v1';
const recordKey=open=>open?key+'-open':key;
const stride=5,cap=18000;
const pose=(r,t)=>[Math.round(t*10),Math.round(r.x*100),Math.round(r.z*100),
 Math.round(r.heading*1000),Math.round(r.roll*1000)];
export function clock(seconds){
 const t=Math.round(seconds*10);
 return Math.floor(t/600)+':'+String(Math.floor(t/10)%60).padStart(2,'0')+','+t%10
}
export function readRecord(day,storage,open=false){
 try{
  const rec=JSON.parse((storage||localStorage).getItem(recordKey(open)));
  if(rec?.day!==day||!Array.isArray(rec.legs)||rec.legs.length!==3)return null;
  let time=0;
  for(const leg of rec.legs){
   if(!Array.isArray(leg)||leg.length<stride*2||leg.length>cap||leg.length%stride||leg[0]!==0)return null;
   for(let i=0;i<leg.length;i+=stride){
    for(let k=0;k<stride;k++)if(!Number.isSafeInteger(leg[i+k])||Math.abs(leg[i+k])>5e6)return null;
    if(i&&leg[i]<=leg[i-stride]||leg[i]>12000)return null
   }
   time+=leg[leg.length-stride]
  }
  return {...rec,time:time/10}
 }catch{return null}
}
export class Sprint{
 constructor(day,storage,open=false){
  this.open=open;
  this.day=day;this.storage=storage;this.best=readRecord(day,storage,open);this.legs=[[],[],[]];
  this.last=0;this.hot=0;this.delta=null;this.index=0;this.record=false;this.saved=false
 }
 track(r){
  const leg=this.legs[r.done];
  if(!leg||r.hold||r.encounter||r.finished||leg.length>=cap-stride)return;
  const t=r.seconds-this.last;
  // A slow frame can already contain motion before the first sample.
  // Keep the relative origin even when the caller missed the stop event.
  if(!leg.length)leg.push(...pose(r,0));
  if(leg.length&&Math.round(t*10)<leg[leg.length-stride]+2)return;
  leg.push(...pose(r,t))
 }
 deliver(r,bill){
  if(bill.quality>=HOT_QUALITY)this.hot++;
  const leg=this.legs[r.done-1],t=r.seconds-this.last;
  if(leg.length&&leg[leg.length-stride]===Math.round(t*10))leg.length-=stride;
  leg.push(...pose(r,t));this.last=r.seconds;this.index=0;
  if(this.best){
   let other=0;
   for(let j=0;j<r.done;j++){
    const l=this.best.legs[j];other+=l[l.length-stride]
   }
   this.delta=Math.round(r.seconds*10-other)/10
  }
  if(r.done===3){
   this.time=this.legs.reduce((s,l)=>s+l[l.length-stride],0)/10;
   if(this.hot===3&&(!this.best||this.time<this.best.time)){
    this.record=true;
    try{
     (this.storage||localStorage).setItem(recordKey(this.open),JSON.stringify({day:this.day,legs:this.legs}));
     this.saved=true
    }catch{}
   }
  }
 }
 ghost(r){
  const leg=this.best?.legs[r.done];
  if(!leg||r.hold||r.encounter||r.finished)return null;
  const t=(r.seconds-this.last)*10;
  while(this.index+stride<leg.length&&leg[this.index+stride]<t)this.index+=stride;
  const i=this.index,j=i+stride;
  if(j>=leg.length)return null;
  const u=clamp((t-leg[i])/(leg[j]-leg[i]),0,1);
  // A walk to the customer is represented by a time debit, not flight.
  if(leg[j]-leg[i]>10)return null;
  const lerp=k=>leg[i+k]+(leg[j+k]-leg[i+k])*u;
  return {x:lerp(1)/100,z:lerp(2)/100,roll:lerp(4)/1000,
   heading:leg[i+3]/1000+wrap((leg[j+3]-leg[i+3])/1000)*u}
 }
}
