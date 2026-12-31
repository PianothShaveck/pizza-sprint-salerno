// One kit per scooter, in the same order as bikes. The keys are stable
// save identifiers. Prices are in cents, like the rest of the garage.
export const skills=[
 {key:'termico',name:'Termico',goal:'Pizze calde',target:5,cost:2200,
  effect:'−35% raffreddamento'},
 {key:'slalom',name:'Slalom',goal:'Schivate in turno',target:5,cost:2600,
  effect:'Schivata → serie di 12 s'},
 {key:'scia',name:'Risucchio',goal:'Sorpassi in turno',target:5,cost:3200,
  effect:'Sorpasso in scia → turbo carico'},
 {key:'assetto',name:'Assetto',goal:'Consegne senza urti',target:3,cost:3800,
  effect:'Gli urti ti rallentano la metà'},
 {key:'recupero',name:'Recupero',goal:'Fermate precise',target:4,cost:3000,
  effect:'Stop entro 6 m → turbo carico'},
 {key:'cometa',name:'Cometa',goal:'Serie ×2 in turno',target:3,cost:4500,
  effect:'Da ×2 il turbo dura 3 s'}
];

export const coolingScale=r=>r.skill==='termico'?.65:1;
export const impactScale=r=>r.skill==='assetto'?.5:1;
export const turboSeconds=r=>r.skill==='cometa'&&r.chain>=2&&r.chainTime>0?3:1.95;
// Maiolica shows the inner ring while learning the braking technique,
// before the rider has bought the regenerative kit.
export const preciseStop=r=>r.free?0:r.job?.kind==='precision'?r.job.target:r.setup?.stopTarget??0;

// Called after the ordinary reward. A coin or traffic light cannot
// extend a series or cancel the previous dodge's longer window.
export function creditSkill(r,kind,drafted){
 if(kind!=='pass'&&kind!=='curve'&&kind!=='dodge')return null;
 // The steering check for a pass still needs a recent gesture.
 // Only the visible series timer gets the five additional seconds.
 r.chainWindow=r.chainLimit;
 if(r.skill==='slalom'&&kind==='dodge'){
  r.chainTime=r.chainWindow=12;
  return 'Slalom'
 }
 if(r.skill==='scia'&&kind==='pass'&&drafted&&r.charge<.99){
  r.charge=1;
  return 'Risucchio'
 }
 return null
}

export function dropSkill(r){
 if(r.skill==='recupero'&&r.done<3&&r.range<=preciseStop(r)&&r.charge<.99){
  r.charge=1;
  return 'Recupero'
 }
 return null
}
