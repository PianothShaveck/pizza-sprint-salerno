// A marked hump is a chance to release the throttle and pick up
// acceleration on the far side. It never deals damage. Time is simulation
// time, so pausing or running at a different refresh rate costs no frames.
const {abs,cos,sin,min,max,PI}=Math
export function humpSite(r,e,s,kind){
 if(kind!=='buca'&&kind!=='lavori'||r.intro!==false||r.free||r.stock||r.cup||r.daily||r.exam||r.night)return false
 if(e.w<4.6||e.w>9.6||s<9||s>e.l-12)return false
 if(r.events.some(q=>q.kind==='dosso'))return false
 // Local lanes are more likely to have traffic calming. Don't take
 // a random draw out of the stream used to plan the next car.
 const ticket=(Math.imul(e.a.i,73)+Math.imul(e.b.i,37)+r.roundIndex*13+r.done*17)>>>0
 return ticket%10<(e.r[3]?4:7)
}

export function approachHump(r,q,gap,side,align,gas,brake,dt){
 if(r.ambulanza?.phase==='arrivo')return
 if(abs(align)<.86||r.e!==q.e&&r.e!==q.e.rev&&!r.lookRoad.has(q.e))return
 const forward=align>0?gap:-gap
 // The prompt must last until the front wheel actually mounts the hump.
 // A fixed warning distance could stop a slow rider short on an uphill.
 const lead=min(r.v*1.52,(r.v*r.v-16)/(10+max(0,r.slope*12)))
 if(forward>.59&&!q.spent&&!r.boost&&!r.wrong&&r.v>5){
  if(forward<lead)q.near=true
  if(q.near&&forward<46){
   q.coast=gas||brake?0:(q.coast||0)+dt
   r.humpCue=q.coast>.1?'Dosso · Attendi':'Dosso · Lascia il gas'
  }
 }
 if(abs(forward)>1.64||abs(side)>q.e.w*.5-.34||r.e!==q.e&&r.e!==q.e.rev)return
 // Match the model at rest. The two wheels ride over at different times.
 const level=d=>max(0,min(1,(1.59-abs(d))/.94))
 const front=level(forward-.63),rear=level(forward+.63)
 r.ridge=max(r.ridge,(front+rear)*.055)
 if(!r.hump)r.nose=(front-rear)*.078
 if(forward>.59||forward<-.66||q.spent)return
 q.spent=true
 if(r.v<5||r.wrong||r.blockedCredits||r.cool||r.boost)return
 const ready=!gas&&!brake&&q.coast>=.08
 r.hump={age:0,ready,amplitude:min(.235,r.v*.012)}
 if(ready)r.humpCue='Ora gas!'
 r.emit('suspension')
}

export function rollHump(r,dt,gas,brake){
 r.humpCue='';r.ridge=r.nose=0
 const state=r.hump
 if(!state)return
 const t=state.age+=dt
 if(t>1.12||r.wrong||r.boost||r.cool||r.v<2||r.blockedCredits||r.ambulanza?.phase==='arrivo'){r.hump=null;return}
 if(t<.39){
  const u=t/.39
  r.ridge=state.amplitude*4*u*(1-u)
  r.nose=.085*sin(2*PI*u)
 }
 if(brake)state.ready=false
 if(!state.ready)return
 if(gas){
  // Award once, on a fresh pull away. The bump is spent even if the
  // player returns to the same point later in this leg.
  state.ready=false
  r.kick=max(r.kick,.92)
  r.charge=min(1,r.charge+.38)
  const amount=r.stash(55)
  r.emit('collect',{kind:'dosso',amount})
 }else r.humpCue='Ora gas!'
}
