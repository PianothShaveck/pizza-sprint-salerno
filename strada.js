// Street incidents use the same fixed-step clock as the scooter. Police
// follow the actual line ridden, including detours, never the GPS polyline.
import {redAt,stepWalkers,trafficSeconds} from './incroci.js'
const {abs,min,max,hypot,sin,cos,atan2}=Math
// Duration of the gesture vs. total time spent in the game.
export const PUMP_TIME=2.5,REPAIR_SECONDS=8
// Reinforced tyres absorb small impacts at a higher speed. A fast
// hit (54 km/h) can still puncture even a fully upgraded tyre.
export const potholeLimit=(level=0)=>30+level*4
export const FINE=250
export const ARREST_COST=500
export function streetRules(r){
 if(r.cup||r.exam||r.daily||!r.free&&r.zone===0&&r.intro!==false)return null
 let seed=(r.streetSeed??4673)^(r.zone+9)*547^(r.roundIndex+7)*123457
 return {
  roll(){seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296},
  walkers:new Map,yielded:new Set,trace:[],chase:null,warning:null,
  flat:!r.free&&!!r.hasFlat?.(),flatAt:0,pump:0,repairPenalty:0,holes:0,reds:0,fines:0,fineCount:0,
  helped:0,collisions:0,escaped:0,arrest:0,clearAt:0,notice:'',ttl:0
 }
}
export function riskAtRed(r){
 return !r.road?0:r.patrolShift?100:min(100,35+r.road.reds*35)
}
export function riskAtDoor(r){
 if(!r.road||r.road.flat||r.patrolShift||r.free)return 0
 return 25-5*(r.tune?.[2]||0)
}
export function damageWheel(r,reason){
 const s=r.road
 if(!s||s.flat||r.free)return false
 s.flat=true;s.flatAt=r.seconds;s.pump=0;s.holes=0
 r.boost=r.kick=0;r.pulling=false
 r.emit('wheel',{flat:true,reason})
 return true
}
export function hardHole(r){
 const s=r.road
 if(!s||s.flat||r.free||r.v<15)return
 if(r.odometer-s.lastHole>190)s.holes=0
 s.lastHole=r.odometer
 const limit=2+(r.tune[2]>=2?1:0)
 if(++s.holes>=limit)damageWheel(r,'buca')
 else if(s.holes===limit-1)r.emit('rim',{count:s.holes,limit})
}
// A repair must leave the rider time to continue. The portion already
// spent holding the brake counts towards the same eight seconds.
export const repairFits=r=>r.time+r.road.pump>REPAIR_SECONDS+1e-8
export function pump(r,dt,gas,brake){
 const s=r.road
 if(!s?.flat)return
 if(brake&&r.v<.7&&!s.chase&&repairFits(r)){
  s.pump+=dt
  if(s.pump+1e-8>=PUMP_TIME){
   // The previous steps already charged their time. Count only the
   // unspent part on completion, including the final partial step.
   const remaining=REPAIR_SECONDS-(s.pump-dt)
   s.repairPenalty+=remaining-dt
   s.flat=false;s.pump=0;r.emit('wheel',{flat:false})
   return remaining
  }
  return dt
 }else if(gas||r.v>1.5||!brake)s.pump=0
}

// In exploration a ticket only discharges the boost. In career mode
// debits are immediate, capped at cash on hand, never an unpaid loan.
function debit(r,amount){
 const paid=r.free?0:r.debit?.(amount)??0
 r.money-=paid
 return paid
}
function breakChain(r){
 r.chain=r.chainTime=r.kick=r.boost=0;r.charge=0;r.spare=false;r.corner=null
}

export function redLine(r,x,z,dt){
 const s=r.road,q=r.light
 if(!q||!s||r.free&&r.tourTraffic===false)return
 const p=q.p,{dx,dz,w}=p.e
 const before=(p.x-x)*dx+(p.z-z)*dz,after=(p.x-r.x)*dx+(p.z-r.z)*dz
 if(before<=0||after>0||abs((p.z-r.z)*dx-(p.x-r.x)*dz)>w*.5+.35)return
 const at=trafficSeconds(r)-dt*(-after)/(before-after)
 if(!redAt(p,at)||!redAt(p,at-.18)||s.lastGroup===p.group&&at-s.lastRed<7)return
 s.lastGroup=p.group;s.lastRed=at
 const risk=riskAtRed(r)
 s.reds++
 r.chain=r.chainTime=0;r.corner=null
 const detected=s.roll()*100<risk
 let paid=0
 if(detected){
  s.fineCount++;paid=debit(r,FINE);s.fines+=paid
  breakChain(r)
 }
 r.emit('redLight',{detected,paid,risk})
}

function remember(s,r){
 const a=s.trace,last=a[a.length-1]
 if(!last||r.odometer-last.m>=.9){
  a.push({x:r.x,z:r.z,m:r.odometer,dir:r.heading})
  if(a.length>116)a.shift()
 }
}
function follow(s,c,r){
 const a=s.trace,offset=r.odometer-c.gap
 let i=a.length-1
 while(i>0&&a[i].m>offset)i--
 const start=a[i],end=a[i+1]||{x:r.x,z:r.z,m:r.odometer,dir:r.heading}
 if(!start||start.m>offset){c.car=null;return}
 const t=min(1,(offset-start.m)/max(.001,end.m-start.m))
 const dir=start.dir+atan2(sin(end.dir-start.dir),cos(end.dir-start.dir))*t
 c.car={x:start.x+(end.x-start.x)*t,z:start.z+(end.z-start.z)*t,dir,moving:true}
}

function encounter(r,person){
 const s=r.road
 person.hit=true;s.collisions++;breakChain(r)
 r.v=min(9,r.v*.52);r.cool=max(r.cool,.62)
 r.crashes++;r.damage+=18;r.park=0;r.ambulanza=null
 s.chase={phase:'aid',person,age:0,still:0,from:r.odometer,gap:32,speed:9,car:null}
 r.emit('pedestrian')
}
function crossing(r,s,x,z,dt){
 const dx=r.x-x,dz=r.z-z,u=sin(r.heading),v=-cos(r.heading)
 const previous=s.warning
 s.warning=null
 for(const a of s.walkers.values()){
  if(!a.moving||a.hit||a.u==null){a.seen=a.wait=0;a.approached=false;continue}
  const gap=(a.x-r.x)*u+(a.z-r.z)*v
  const lateral=abs((a.x-r.x)*v-(a.z-r.z)*u)
  const ahead=gap>0&&gap<min(46,max(16,r.v*2.35))&&lateral<a.p.e.w+.75
  if(ahead){
   if(r.v>3&&gap>4)a.approached=true
   if(a.p.plain&&a.approached&&!s.yielded.has(a.p)&&!s.chase&&gap>=1.8&&gap<=11&&r.v<1.3&&lateral<a.p.e.w*.7){
    a.wait=(a.wait||0)+dt
    if(a.wait>=.23){
     s.yielded.add(a.p);a.thanks=trafficSeconds(r);s.waitFor=a
     r.credit('yield')
    }
   }else a.wait=0
   a.seen=(a.seen||0)+dt
  }else if(gap>2||gap< -1)a.seen=0
  // An early prediction must not count towards the collision grace
  // period above. Use the same lane through a bend until the last
  // five metres. Switching to the tangent earlier loses the walker
  // halfway through the corner.
  const pace=r.approachSpeed
  if(gap>0&&gap<min(46,max(16,pace*(r.wet?2.48:2.35)))){
   const e=a.p.e,projected=gap>5&&cos(r.heading-r.e.dir)>.85&&r.lookAhead().has(e)
   if(projected||ahead){
    const eta=min(2.5,gap/max(3,r.v+(pace-r.v)*min(1,gap/max(6,2*pace))))
    let offset=(a.x-r.x)*v-(a.z-r.z)*u
    let shift=((a.x-a.prevX)*v-(a.z-a.prevZ)*u)/dt
    const steering=ahead&&(e===r.e||e.rev===r.e)&&gap<r.v&&abs(r.steer)>.2&&abs(offset+shift*eta)<.85
    if(projected){
     const lane=(r.z-r.e.a.z)*r.e.dx-(r.x-r.e.a.x)*r.e.dz
     offset=a.side-(cos(e.dir-r.e.dir)>0?lane:-lane)
     shift=((a.z-a.prevZ)*e.dx-(a.x-a.prevX)*e.dz)/dt
    }
    const bend=projected&&abs(sin(e.dir-r.e.dir))>.1
    const margin=previous?.site===e.b.i&&previous.conflict?1.7:bend?1.45:1.2
    const conflict=steering||abs(offset+shift*eta)<margin
    if(!s.warning||conflict&&!s.warning.conflict||gap<s.warning.m&&conflict===s.warning.conflict){
     s.warning={x:a.x,z:a.z,m:gap,conflict,site:e.b.i}
    }
   }
  }
  if(s.chase||!(a.seen>=.9)||r.free&&r.tourTraffic===false||r.odometer<s.clearAt||r.v<1.9||abs(gap)>3||lateral>1.45||!Number.isFinite(a.prevX))continue
  // Sweep in relative coordinates against the scooter's front and
  // centre. Walking into a stationary wheel is not a rider collision.
  const relX=dx-(a.x-a.prevX),relZ=dz-(a.z-a.prevZ)
  for(const nose of [.65,0]){
   const ax=x+u*nose-a.prevX,az=z+v*nose-a.prevZ
   const t=min(1,max(0,-(ax*relX+az*relZ)/(relX*relX+relZ*relZ||1)))
   if((ax+t*relX)**2+(az+t*relZ)**2<.56**2){encounter(r,a);break}
  }
 }
}

function pursuit(r,s,dt,brake){
 const c=s.chase
 c.age+=dt
 if(c.phase==='aid'){
  c.still=r.v<1.4?c.still+dt:0
  if(c.still>.38){
   c.phase='rescue';c.age=0;r.v=0
   r.emit('rescue')
  }else if(r.odometer-c.from>17||c.age>2.6&&!brake&&r.v>=1.4){
   c.phase='run';c.age=0
   // The driver loses the loose tips in the box even if they get away.
   c.lost=r.looseBonus||0
   r.bag-=c.lost
   r.emit('pursuit',{lost:c.lost})
  }
 }else if(c.phase==='run'){
  c.speed=min(20.8,c.speed+dt*3.1)
  c.gap+=r.odometer-c.last-c.speed*dt
  if(c.gap>72||c.age>18&&c.gap>25){
   s.escaped++;s.chase=null;s.clearAt=r.odometer+24
   r.emit('escaped');return
  }
  if(c.gap<=5.2||c.car&&hypot(c.car.x-r.x,c.car.z-r.z)<3.8){
   c.phase='caught';c.age=0;c.gap=5.2;r.v=0
   breakChain(r);r.emit('caught')
  }
 }
 c.last=r.odometer
 if(c.phase==='run'||c.phase==='caught')follow(s,c,r)
}

// A short pause for first aid or a roadside arrest. No input can move
// the scooter during the handover, including a held accelerator.
export function heldByPatrol(r,dt){
 const s=r.road,c=s?.chase
 if(s?.ttl>0&&!r.hold&&!r.encounter)s.ttl-=dt
 if(!c||c.phase!=='rescue'&&c.phase!=='caught')return false
 c.age+=dt
 if(c.phase==='rescue'){
  if(c.age>=2){
   s.helped++;s.chase=null;s.clearAt=r.odometer+24
   r.time-=2;r.seconds+=2
   r.emit('helped')
  }
 }else if(c.age>=1.15){
  s.arrest=debit(r,ARREST_COST);s.arrested=true
  r.finished=true;r.emit('arrest')
 }
 return true
}

export function streetStep(r,x,z,dt,brake){
 const s=r.road
 if(!s||r.timeTrial)return
 if(s.waitFor&&(!s.waitFor.moving||s.chase||r.v>1.5))s.waitFor=null
 remember(s,r)
 redLine(r,x,z,dt)
 stepWalkers(r)
 crossing(r,s,x,z,dt)
 if(s.chase)pursuit(r,s,dt,brake)
}

// Vehicle right of way. A stopped car leaves the stripes free, a car
// already inside the crossing clears it instead of reversing.
export function pedestrianLimit(s,c,speed){
 if(!s?.walkers.size)return speed
 const e=c.e
 for(const a of s.walkers.values()){
  if(!a.moving)continue
  const dx=a.x-c.x,dz=a.z-c.z,room=dx*e.dx+dz*e.dz-c.length-1.6
  if(room<-.15||room>23||abs(e.dx*dz-e.dz*dx)>a.p.e.w+.6)continue
  if(abs(e.dx*a.p.e.dx+e.dz*a.p.e.dz)<.84)continue
  speed=min(speed,Math.sqrt(max(0,room)*10),max(0,room*2.2))
 }
 return speed
}
