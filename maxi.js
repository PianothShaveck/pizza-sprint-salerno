// Optional extra cartons. The rack is rented for one three-stop round.
// No wallet debit before the rider actually sets off.
export const HIRE=300,PREMIUM=250
export const canHire=cfg=>cfg.bank>=HIRE&&cfg.deliveries>=3

export function loadStack(r){
 r.maxi={strain:0,offset:0,lost:false}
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
 // A low-speed contact makes the cartons wobble. Straightening
 // promptly can save them. Hard impacts still knock them off.
 if(shock){
  const protection=(1-r.tune[3]*.1)*(r.setup?.damage??1)*(r.skill==='assetto'?.8:1)
  load.strain=Math.min(1,load.strain+shock*protection)
 }
 else load.strain=Math.max(0,load.strain+dt*(excess?Math.min(1.42,excess*.32):-.86))
 if(load.strain<1)return
 load.lost=true
 r.bag-=PREMIUM
 r.emit('slip')
}
