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
 // The shorter choice should be discoverable rather than obligatory.
 if(Math.max(first,second)>Math.min(first,second)*1.63)return null;
 const pace=Math.min(first,second);
 return {
  alt:b,deadline:Math.ceil(pace+Math.min(14,Math.abs(second-first))*.25+4),
  firstLimit:Math.ceil(24+Math.max(toA.seconds,toB.seconds)*1.48),
  fareMetres:Math.round((toA.distance+toB.distance)/2),
  reverse:false
 }
}

export function doubleJob(r){
 const second=r.done===2;
 return {
  kind:'double',label:'Doppia',prize:250,
  help:second?'Seconda pizza prima dello scadere del bonus.':
   'Due clienti, un bonus. Tocca Doppia per cambiare il primo indirizzo. Puoi fermarti a entrambe le case.'
 }
}

export const bonusTime=(r,time=r.time)=>r.duo.deadline-(r.seconds-r.duo.start)-(r.time-time);
