// One kit per scooter, in the same order as bikes. The keys are stable
// save identifiers. Prices are in cents, like the rest of the garage.
export const skills=[
 {key:'termico',name:'Termico',goal:'Pizze calde ≥85%',target:4,cost:950,
  effect:'−35% raffreddamento'},
 {key:'slalom',name:'Slalom',goal:'Schivate o curve pulite',target:4,cost:1350,
  effect:'Curva o schivata → serie di 12 s'},
 {key:'scia',name:'Risucchio',goal:'Sorpassi in turno',target:4,cost:1650,
  effect:'Sorpasso +30% turbo · 100% in scia'},
 {key:'assetto',name:'Assetto',goal:'Consegne senza urti',target:3,cost:1950,
  effect:'−50% velocità persa negli urti'},
 {key:'recupero',name:'Recupero',goal:'Arrivi precisi',target:3,cost:1350,
  effect:'Entro 6 m → pieno, il 1° turbo lascia 25%'},
 {key:'cometa',name:'Cometa',goal:'Serie ×2, ×4…',target:3,cost:2250,
  effect:'Da ×2 il turbo dura 3,8 s'}
];

export const coolingScale=r=>r.skill==='termico'?.65:1;
export const impactScale=r=>r.skill==='assetto'?.5:1;
const cometSeconds=3.8;
const normalTurbo=r=>r.setup?.turbo??1.95;
export function turboSeconds(r){
 // Ride.turbo has just spent the charge. The reserve survives only the
 // first launch after this delivery. A restart always starts at done=0.
 if(r.reserveLeg){
  if(r.skill==='recupero'&&r.reserveLeg===r.done)r.charge=.25;
  r.reserveLeg=0
 }
 // Record this on ignition, not on the scooter. A later turbo on the
 // same model can qualify again, resetting the flag on every launch.
 r.cometBoost=r.skill==='cometa'&&r.chain>=2&&r.chainTime>0;
 return r.cometBoost?cometSeconds:normalTurbo(r)
}
// Maiolica shows the inner ring while learning the braking technique,
// before the rider has bought the regenerative kit.
export function preciseStop(r){
 if(r.free)return 0
 if(r.exam)return r.exam.metric==='stopsClose'?6:r.setup?.stopTarget??0
 if(r.cup&&r.zone===1)return 6
 if(r.job?.kind==='precision')return r.job.target
 // A shift can ask for precise stops even when this customer wants heat.
 if(r.storyJob?.stat==='stopsClose'&&r.stopsClose<r.storyJob.target)return 6
 return r.setup?.stopTarget??0
}

// Both are manoeuvres already verified by Ride. A clean corner needs
// a steady exit and can be earned only once per junction in a shift.
export const slalomAction=kind=>kind==='dodge'||kind==='curve';

// Called after the ordinary reward. A coin or traffic light cannot
// extend a series or cancel the previous manoeuvre's longer window.
export function creditSkill(r,kind,drafted){
 if(kind!=='pass'&&kind!=='curve'&&kind!=='dodge')return null;
 // The steering check for a pass still needs a recent gesture.
 // Only the visible series timer gets the five additional seconds.
 r.chainWindow=r.chainLimit;
 if(r.skill==='slalom'&&slalomAction(kind)){
  r.chainTime=r.chainWindow=12;
  return 'Slalom'
 }
 if(r.skill==='scia'&&kind==='pass'&&r.charge<.99){
  r.charge=drafted?1:Math.min(1,r.charge+.3);
  return 'Risucchio'
 }
 // Starting the turbo just before the second dodge should be as
 // rewarding as starting just after it. Don't reset elapsed time.
 if(r.skill==='cometa'&&r.chain===2&&r.boost>0&&!r.cometBoost){
  r.cometBoost=true;
  r.boost+=cometSeconds-normalTurbo(r);
  return 'Cometa'
 }
 return null
}

export function dropSkill(r){
 // Normal departure already adds 48%. Preserve a benefit for an accurate
 // stop even with a full gauge, without stacking unused reserves.
 r.reserveLeg=0;
 if(r.skill==='recupero'&&r.done>0&&r.done<3&&r.range<=preciseStop(r)){
  r.charge=1;
  r.reserveLeg=r.done;
  return 'Recupero'
 }
 return null
}
