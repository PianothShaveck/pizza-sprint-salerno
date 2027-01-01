import {clamp,wrap} from './corsa.js'
import {HOT_QUALITY} from './ordini.js'

// One local daily record per class. Never send a rider's trace off the device.
// Points are deciseconds, centimetres and milliradians. Each delivery
// gets its own track, so the ghost never teleports between customers.
const key='pizza-sprint-crono-v1';
const recordKey=open=>open?key+'-open':key;
const stride=5,cap=18000;
const pose=(r,tick)=>[tick,Math.round(r.x*100),Math.round(r.z*100),
 Math.round(r.heading*1000),Math.round(r.roll*1000)];
export function clock(seconds){
 const t=Math.round(seconds*10);
 return Math.floor(t/600)+':'+String(Math.floor(t/10)%60).padStart(2,'0')+','+t%10
}
function duration(legs){
 if(!Array.isArray(legs)||legs.length!==3)return null;
 let ticks=0;
 for(const leg of legs){
  if(!Array.isArray(leg)||leg.length<stride*2||leg.length>cap||leg.length%stride||leg[0]!==0)return null;
  for(let i=0;i<leg.length;i+=stride){
   for(let k=0;k<stride;k++)if(!Number.isSafeInteger(leg[i+k])||Math.abs(leg[i+k])>5e6)return null;
   if(leg[i]>12000||Math.abs(leg[i+3])>6300||Math.abs(leg[i+4])>610)return null;
   if(!i)continue;
   const dt=leg[i]-leg[i-stride];
   // Allow for a maximum-speed boost, side impacts and rounding both
   // timestamps to tenths, but reject jumps across the map in one frame.
   const cm=Math.hypot(leg[i+1]-leg[i+1-stride],leg[i+2]-leg[i+2-stride]);
   if(dt<=0||cm>600*(dt+1))return null
  }
  ticks+=leg[leg.length-stride]
 }
 return ticks/10
}
function storedRecord(storage,open){
 const raw=(storage||localStorage).getItem(recordKey(open));
 let rec;
 try{rec=JSON.parse(raw)}catch{return null}
 if(typeof rec?.day!=='string')return null;
 const time=duration(rec.legs);
 return time===null?null:{day:rec.day,legs:rec.legs,time}
}
export function readRecord(day,storage,open=false){
 try{
  const rec=storedRecord(storage,open);
  return rec?.day===day?rec:null
 }catch{return null}
}
export class Sprint{
 constructor(day,storage,open=false){
  this.open=open;
  this.day=day;this.storage=storage;this.best=readRecord(day,storage,open);this.legs=[[],[],[]];
  this.last=0;this.ticks=0;this.done=0;this.hot=0;this.delta=null;this.index=0;this.record=false;this.saved=false
 }
 track(r){
  const leg=this.legs[r.done];
  if(r.done!==this.done||!leg||r.hold||r.encounter||r.finished||leg.length>=cap-stride)return;
  const tick=Math.round(r.seconds*10)-this.ticks;
  // A slow frame can already contain motion before the first sample.
  // Keep the relative origin even when the caller missed the stop event.
  if(!leg.length)leg.push(...pose(r,0));
  if(tick<leg[leg.length-stride]+2)return;
  leg.push(...pose(r,tick))
 }
 deliver(r,bill,qualified){
  if(r.done!==this.done+1||r.done>3)return;
  this.done=r.done;
  if(bill.quality>=HOT_QUALITY&&bill.quality<=100)this.hot++;
  // Round the same cumulative time as the HUD. The difference between
  // consecutive splits keeps the existing relative ghost format.
  const leg=this.legs[r.done-1],total=Math.round(r.seconds*10),tick=total-this.ticks;
  if(leg.length&&leg[leg.length-stride]===tick)leg.length-=stride;
  leg.push(...pose(r,tick));this.last=r.seconds;this.ticks=total;this.index=0;
  let latest;
  if(r.done===3){
   this.time=total/10;
   // A second tab may have beaten this run, even on a new calendar day.
   try{latest=storedRecord(this.storage,this.open)}catch{}
   if(latest?.day===this.day&&(!this.best||latest.time<this.best.time))this.best=latest
  }
  if(this.best){
   let other=0;
   for(let j=0;j<r.done;j++){
    const l=this.best.legs[j];other+=l[l.length-stride]
   }
   this.delta=(total-other)/10
  }
  if(r.done===3&&(qualified??(this.hot===3))&&(!this.best||this.time<this.best.time)){
   this.record=true;
   if(latest===undefined||latest?.day>this.day||duration(this.legs)!==this.time)return;
   try{
    (this.storage||localStorage).setItem(recordKey(this.open),JSON.stringify({day:this.day,legs:this.legs}));
    this.saved=true
   }catch{}
  }
 }
 ghost(r){
  const leg=this.best?.legs[r.done];
  if(!leg||r.hold||r.encounter||r.finished)return null;
  const t=(r.seconds-this.last)*10;
  if(this.index>=leg.length||t<leg[this.index])this.index=0;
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

// One optional local trace per road test. Keep these records out of the
// daily leaderboard, and allow time records even if a trace cannot be saved.
export function testGhost(exam,storage){
 const id='pizza-sprint-collaudo-v1-'+exam.id
 return new Sprint(String(exam.seed)+'-'+exam.index,{
  getItem:()=> (storage||localStorage).getItem(id),
  setItem:(_,value)=> (storage||localStorage).setItem(id,value)
 })
}
