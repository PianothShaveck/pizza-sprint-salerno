// Each part has seven road tests. A pass and a gold time are permanent
// and independent of regular stars, checkpoint prizes and Cup entries.
export const projects=[
 {name:'Ripresa',icon:'engine',effect:n=>'Slancio di '+[0,'0,5','0,8','1,1'][n]+' s dopo un sorpasso'},
 {name:'Dinamo',icon:'brake',effect:n=>'Frenando da 72 a 36 km/h recuperi il '+n*10+'% di turbo'},
 {name:'Mescola',icon:'wheel',effect:n=>'Tenuta in curva +'+n*4+'% · sul bagnato +'+n*7+'%'},
 {name:'Guscio',icon:'box',effect:n=>'Primo urto di ogni consegna · −'+n*25+'% danni'}
]
export const thresholds=[2,6,10],costs=[3200,5900,9400]
const goals={
 passes:['Sorpassi','Supera le auto senza toccarle.'],
 bestChain:['Serie','Concatena sorpassi, pieghe e schivate.'],
 stopsClose:['Stop precisi','Consegna entro 6 m dal centro.'],
 curves:['Pieghe','Sterza in curva e raddrizza senza urti.'],
 dodges:['Schivate','Cambia traiettoria per evitare un ostacolo.'],
 maxiSafe:['Maxi intatte','Evita gli urti e le pieghe estreme. Portapizze incluso.'],
 clean:['Senza danni','Consegna senza danneggiare la pizza.'],
 stopsHot:['Calde','Consegna con almeno l’85% di qualità.']
}
// Each row is a department. Each column selects the route, objective,
// target and gold time for that district. Wet and dusk runs are fixed.
const courses=[
 [[7,'passes',2,90],[10,'passes',1,72],[11,'bestChain',3,65],[9,'passes',4,68],[7,'bestChain',2,72],[9,'bestChain',4,81],[11,'passes',3,73]],
 [[1,'stopsClose',1,67],[5,'stopsClose',2,72],[4,'curves',2,78],[0,'stopsClose',2,92],[9,'clean',2,93],[13,'stopsClose',2,76],[5,'stopsClose',3,68]],
 [[12,'dodges',2,70],[7,'dodges',3,83],[5,'curves',2,79],[3,'curves',3,107],[11,'curves',3,61],[15,'dodges',2,89],[12,'curves',2,67]],
 [[2,'maxiSafe',2,69],[6,'maxiSafe',2,69],[0,'stopsHot',3,81],[13,'clean',2,86],[14,'maxiSafe',3,60],[10,'maxiSafe',3,69],[0,'stopsHot',3,75]]
]
export const tests=courses.flatMap((row,part)=>row.map(([n,metric,target,gold],zone)=>{
 const [unit,help]=goals[metric]
 return {id:part*7+zone,part,zone,metric,target,gold,unit,help,pro:true,
  label:metric==='bestChain'?'Serie ×'+target:unit+' · '+target,
  seed:2330+n+zone*17,index:n+21,sky:n%4===0?'rain':n%4===1?'dusk':'',
  maxi:metric==='maxiSafe'}
}))
export function score(r){
 return Math.min(r.exam.target,r[r.exam.metric]||0)
}
export function record(cfg,r){
 const t=r.exam
 if(!t||tests[t.id]!==t||cfg.tune[t.part]!==3||r.zone!==t.zone||r.done!==3||
    !Number.isFinite(r.seconds)||r.seconds<=0||score(r)!==t.target)return 0
 const time=Math.round(r.seconds*10)*100
 const prev=cfg.times[t.id]
 if(!prev||time<prev)cfg.times[t.id]=time
 return time<=t.gold*1000?2:1
}
export function medals(cfg,t){
 const time=cfg.times[t.id]
 return !time?0:time<=t.gold*1000?2:1
}
export const total=(cfg,i)=>courses[i].reduce((n,_,z)=>n+medals(cfg,tests[i*7+z]),0)
export function reserve(cfg){
 if(cfg.times.some(t=>!t))return 0
 return tests.every(t=>medals(cfg,t)===2)?.5:.25
}
export function canFit(cfg,i){
 const n=cfg.pro[i]
 return !!projects[i]&&cfg.tune[i]===3&&n<3&&total(cfg,i)>=thresholds[n]&&
  Number.isSafeInteger(cfg.bank)&&cfg.bank>=costs[n]
}
export function fit(cfg,i){
 if(!canFit(cfg,i))return false
 cfg.bank-=costs[cfg.pro[i]++]
 return true
}
export function restoreTests(cfg,old){
 for(const t of tests){
  const time=old.times?.[t.id]
  if(cfg.tune[t.part]===3&&Number.isSafeInteger(time)&&time>=1000&&time<=3600000)cfg.times[t.id]=time
 }
 for(let i=0;i<4;i++){
  const n=old.pro?.[i]
  if(Number.isInteger(n)&&n>=1&&n<=3&&total(cfg,i)>=thresholds[n-1])cfg.pro[i]=n
 }
}
