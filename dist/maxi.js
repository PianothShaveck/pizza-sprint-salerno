// Optional extra cartons. The rack is rented for one three-stop round.
// No wallet debit before the rider actually sets off.
export const HIRE=300,PREMIUM=250
export const canHire=cfg=>cfg.bank>=HIRE&&cfg.deliveries>=3

export function loadStack(r){
 r.maxi={strain:0,dent:0,offset:0,lost:false}
 r.bag+=PREMIUM
}
export function hireRack(r,cfg){
 if(!canHire(cfg)||r.free||r.daily||r.done||r.move||r.maxi||r.finished)return false
 cfg.bank-=HIRE
 r.money-=HIRE
 loadStack(r)
 return true
}
export function strain(r,dt,shock=0){
 const load=r.maxi
 if(!load||load.lost)return
 // A short swerve is safe. Sustained lean at road speed pulls the
 // stack sideways. Give the player time to ease off and straighten.
 const lateral=r.roll*r.v
 const extraSpeed=Math.max(0,r.maxSpeed-21)
 const excess=Math.max(0,Math.abs(lateral)-5.8-.35*extraSpeed)
 load.offset+=(Math.max(-1,Math.min(1,lateral/9))-load.offset)*Math.min(1,dt*7)
 // Ride sends pre-impact speed and three classes of shock: .52 for
 // slow contact, .72 for minor obstacles, 1 for a hard hit. Protection
 // raises the spill speed on a fresh stack from 17 to at most 21 m/s.
 if(shock){
  const protection=1-(1-r.tune[3]*.1)*(r.setup?.damage??1)*(r.skill==='assetto'?.8:1)
  const force=shock>=1?Math.max(.72,.5+r.v/34):shock
  const impulse=Math.max(0,force-.17*protection)
  load.strain=Math.min(1,load.strain+impulse)
  load.offset=(load.offset<0?-1:1)*Math.min(1,Math.abs(load.offset)+impulse*.65)
  // Straightening settles the wobble. A dent stays visible on the
  // gauge until the next stop, below the "straighten" alert.
  if(shock>=.72)load.dent=Math.min(.25,load.dent+.15*impulse)
 }
 else load.strain=Math.max(load.dent,load.strain+dt*(excess?Math.min(1.42,excess*.32):-.86))
 if(load.strain<1)return
 load.lost=true
 r.bag-=PREMIUM
 r.emit('slip')
}
