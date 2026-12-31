// A double order shares a bonus deadline, not the navigation instructions.
// Consider the legal driving distance in both directions. Long one-way
// detours cannot be estimated from straight-line distance.
function estimate(p,goal){
 let distance=0,bends=0,prev;
 for(let i=0;p!==goal&&i<160;i++){
  const e=p.to;if(!e)return null;
  distance+=e.l;
  if(prev&&Math.cos(e.dir-prev.dir)<.81)bends++;
  p=e.b;prev=e
 }
 if(p!==goal||distance<110||distance>960)return null;
 return {distance,seconds:distance/13+Math.min(bends,15)*1.48+4}
}

export function twoDoors(net,stops){
 const [,start,a,b]=stops;
 if(Math.hypot(a.x-b.x,a.z-b.z)<110)return null;
 net.plan(b);
 const toB=estimate(start,b),ab=estimate(a,b);
 net.plan(a);
 const toA=estimate(start,a),ba=estimate(b,a);
 if(!toA||!toB||!ab||!ba)return null;
 const first=toA.seconds+ab.seconds,second=toB.seconds+ba.seconds;
 const fast=Math.min(first,second),slow=Math.max(first,second);
 if(slow>fast*1.63)return null;
 // Quote both complete trips now. Only the order actually served can
 // earn the longer route's premium. Detours and repeated swaps pay nothing.
 const direct={metres:Math.round(toA.distance+ab.distance),prize:250};
 const swapped={metres:Math.round(toB.distance+ba.distance),prize:250};
 if(direct.metres>=swapped.metres+100)direct.prize=400;
 if(swapped.metres>=direct.metres+100)swapped.prize=400;
 // The longer trip must still be plausible at a brisk pace, even on a
 // one-way street. Both choices share a fixed countdown from departure.
 const deadline=Math.ceil(Math.max(fast+Math.min(14,slow-fast)*.25+4,slow*.8));
 return {
  alt:b,deadline,firstDrive:Math.max(toA.seconds,toB.seconds),
  fareMetres:Math.round((toA.distance+toB.distance)/2),
  reverse:false,premium:Math.abs(direct.prize-swapped.prize),
  get current(){return this.reverse?swapped:direct},
  get other(){return this.reverse?direct:swapped}
 }
}

export function doubleJob(r){
 const {duo}=r,second=r.done===2;
 return {
  kind:'double',label:'Doppia',
  get prize(){return duo.current.prize},
  help:second?'Consegna anche la seconda pizza entro il tempo della Doppia.':
   'Tocca Doppia per scegliere chi servire prima. Consegna entrambe le pizze entro il tempo.'
 }
}

export function bonusTime(r,time=r.time){
 const remaining=r.duo.deadline-(r.duo.penalty||0)-(r.seconds-r.duo.start)-(r.time-time);
 return Math.abs(remaining)<1e-8?0:remaining
}
