// All amounts are cents. A request changes the optional tip, never the
// delivery radius, legal routes or the time available for the delivery.
import {riskAtDoor} from './strada.js'
import {coolingScale} from './specialita.js'
import {bonusTime} from './doppia.js'
import {cooling,walkingTime} from './tempi.js'
export const HOT_QUALITY=85, HOT_BONUS=125;
export const HANDOFF=1.15, STOP_RADIUS=13.7;
const requests={
 clean:['Bufalina','Senza urti',150,'Evita urti e buche fino alla consegna.'],
 time:['Diavola','Sprint',150,'Consegna in {s} s, tragitto a piedi incluso.'],
 pass:['Capricciosa','Un sorpasso',125,'Spostati di lato e supera un veicolo senza toccarlo, ad almeno 22 km/h.'],
 dodge:['Calzone','Una schivata',150,'Sterza per evitare un ostacolo ad almeno 29 km/h.'],
 precision:['Marinara','Stop entro 6 m',100,'Fermati nel cerchio interno, entro 6 m.'],
 curve:['Ortolana','Una piega',150,'Tieni almeno 18 km/h in una curva decisa, evita il bordo e raddrizza lo scooter.'],
 turbo:['Quattro formaggi','Turbo 45 m',125,'Prendi velocità, poi percorri 45 m con un solo turbo.']
};
const districts=[
 ['dodge','time','precision'], // Lungomare
 ['precision','clean','time'], // Centro storico
 ['pass','dodge','time'],      // Torrione
 ['dodge','time','pass'],      // Pastena
 ['time','pass','dodge'],      // Stadio Arechi
 ['clean','precision','pass'], // Fratte
 ['clean','dodge','precision'] // Casa Manzo
];
const replays=[
 ['turbo','curve','time'],
 ['curve','time','clean'],
 ['turbo','pass','curve'],
 ['turbo','curve','precision'],
 ['pass','turbo','dodge'],
 ['turbo','dodge','time'],
 ['time','turbo','curve']
];
const names=['Ciro','Anna','Enzo','Rosa','Luca','Teresa','Peppe','Lucia','Nino','Irene','Marco','Sara','Piero','Giulia','Vito','Emma'];

// Check for a suitable location at departure. The actual manoeuvre can
// happen on any street, including a detour or an unplanned side road.
function possible(r,kind){
 if(!['pass','dodge','turbo','curve'].includes(kind))return true;
 const starts=new Map();
 let m=r.route[0]===r.e?-r.s:r.s-r.e.l;
 for(const e of r.route){starts.set(e,m);m+=e.l}
 if(kind==='turbo'){
  if(r.charge<.99)return false;
  let length=0,heading=0;
  for(const e of r.route){
   if(e.w<6.2){length=0;continue}
   if(!length||Math.cos(e.dir-heading)<.97){length=0;heading=e.dir}
   length+=e.l+Math.min(0,starts.get(e));
   if(length>=95)return true
  }
  return false
 }
 if(kind==='curve')return r.route.some((e,i)=>{
  const prev=r.route[i-1],at=starts.get(e);
  if(!prev||at<20||r.initial-at<23||r.takenCorners.has(e.a))return false;
  const angle=Math.acos(Math.cos(e.dir-prev.dir));
  const width=Math.min(e.w,prev.w);
  return angle>.74&&angle<(width>=6.2?2:1.2)&&width>=4.3&&Math.min(e.l,prev.l)>=5
 });
 if(kind==='pass')return r.cars.some(c=>{
  if(c.spent||!starts.has(c.e)||c.v>=14)return false;
  // 14 m/s cruising speed, a 1.3 s acceleration allowance and 5 m
  // to clear the front of the vehicle. Leave space to brake afterwards.
  const d=starts.get(c.e)+c.s;
  const catchAt=(d+1.3*c.v+5)/(1-c.v/14);
  if(d<=20||catchAt+20>=r.initial||c.e.w<5.4)return false;
  // Traffic takes the straightest exit. A car that peels off before
  // the rider could catch it is not a useful overtaking opportunity.
  for(let i=r.route.indexOf(c.e)+1;i<r.route.length&&starts.get(r.route[i])<catchAt+6;i++){
   const e=r.route[i-1],next=r.route[i],alignment=Math.cos(next.dir-e.dir);
   if(next.w<5.4||alignment<.9||e.b.out.some(f=>f.b!==e.a&&Math.cos(f.dir-e.dir)>alignment))return false
  }
  return true
 });
 return r.events.some(q=>{
  if(q.hit||q.spent||!['buca','lavori','incidente','portiera'].includes(q.kind))return false;
  if(!starts.has(q.e)&&!starts.has(q.e.rev))return false;
  const d=starts.has(q.e)?starts.get(q.e)+q.s:starts.get(q.e.rev)+q.e.l-q.s;
  return d>30&&d<r.initial-25&&q.e.w>=5.4
 })
}

export function newOrder(r){
 if(r.free)return {job:null,customer:null};
 const shop=r.zone>=districts.length;
 const district=shop?r.trafficZone:r.zone,round=r.roundIndex||0;
 // An address can draw a different neighbour on the next visit. Keep
 // previews deterministic and never consume traffic or incident randomness.
 const door=r.goal?.i||0
 let id=((shop?r.stops[0].i:district)*3+r.done+round*5+door)%names.length
 for(let n=0;n<names.length&&r.recentCustomers?.includes(id);n++){
  id=(id+5)%names.length
 }
 const customer={name:names[id],variant:id,order:'Margherita'};
 if(r.intro!==false&&r.zone===0&&!r.done)return {job:null,customer};
 const index=(r.done+(shop?r.stops[0].i:0)+Math.floor(round/2))%3;
 const choices=[districts[district][index],'clean','precision','time'];
 if(round%2)choices.unshift(replays[district][index]);
 // Replay routes can move all bends out of the usual corner slot. On
 // winding routes use a suitable bend in place of a generic request.
 else if(round&&!shop&&r.turns>=2&&['time','clean','precision'].includes(choices[0]))choices.unshift('curve');
 const kind=choices.find(k=>!r.assigned.includes(k)&&possible(r,k));
 const [order,label,prize,help]=requests[kind];
 // The first timed run on the Lungomare teaches turns. Other express
 // orders reward using the boost or braking later on long straights.
 const beginner=r.intro!==false&&r.zone===0;
 const deadline=Math.ceil((beginner?6:3)+r.initial/(beginner?15:18.5)+Math.min(15,r.turns)*1.65);
 const target=({time:deadline,precision:6,clean:0,turbo:45})[kind]??1;
 const start=({pass:r.passes,dodge:r.dodges,curve:r.curves})[kind]??0;
 customer.order=order;
 return {customer,job:{kind,label:kind==='time'?'Entro '+deadline+' s':label,prize,target,start,deadline,help:help.replace('{s}',deadline),progress:0,last:r.odometer}}
}

function stairs(r,time){
 // The walk is made outside the insulated rack. A nearby patrol can
 // clear the bay while the other boxes stay on the scooter.
 return r.done===r.meet&&!r.patrolShift?Math.max(0,r.time-time)*.35:0
}

function achieved(r,time){
 const j=r.job;
 if(quality(r,time)<50)return false;
 switch(j?.kind){
  case 'double':return r.done===2&&bonusTime(r,time)>=0;
  case 'express':return quality(r,time)>=HOT_QUALITY;
  case 'clean':return r.damage===(j.startDamage??0);
  case 'time':return (j.startTime??r.limit)-time<=j.deadline+1e-8;
  case 'pass':return r.passes-j.start>=j.target;
  case 'dodge':return r.dodges-j.start>=j.target;
  case 'precision':return r.range<=j.target;
  case 'curve':return r.curves-j.start>=j.target;
  case 'turbo':return j.progress>=j.target;
  default:return false
 }
}

export function objective(r){
 const j=r.job;
 if(!j)return null;
 if(j.kind==='double'&&r.done<3){
  const left=bonusTime(r),name=r.canSwap?.()?'Doppia ⇄':'Doppia';
  return left>=0?{state:'active',text:name+' '+Math.ceil(left)+' s'}:{state:'lost',text:name}
 }
 if(!r.bill&&quality(r)<50)return {state:'lost',text:'Sotto il 50%'};
 if(r.bill)return {state:r.bill.extra?'won':'lost',text:j.label};
 const ok=achieved(r,r.time);
 let state='active',text=j.label;
 if(j.kind==='time')text='Sprint '+Math.max(0,Math.ceil(j.deadline-((j.startTime??r.limit)-r.time)))+' s';
 if(j.kind==='curve'&&!ok)text='Piega ≥18 km/h'
 if(j.kind==='turbo'&&j.progress>0&&!ok)text='Turbo '+Math.floor(j.progress)+'/45 m';
 if(j.kind==='precision'&&r.range<=STOP_RADIUS)text=ok?'Stop qui!':'Ancora '+Math.ceil(r.range-j.target)+' m';
 if(j.kind==='time'||j.kind==='clean'||j.kind==='express'){
  if(!ok)state='lost'
 }else if(j.kind!=='precision'&&ok)state='won';
 return {state,text}
}

export function quality(r,time=r.time){
 if(r.free)return 100;
 // Apply the kit only to heat loss. A dented pizza stays dented.
 const cold=(cooling(r,time)+stairs(r,time))*coolingScale(r);
 return Math.max(0,Math.round(100-r.damage-cold))
}

function gratuity(r,time){
 const grade=quality(r,time);
 const extra=achieved(r,time)?r.job.prize:0;
 const hot=grade>=HOT_QUALITY?HOT_BONUS:0;
 const weather=r.wet&&hot?100:0
 const tip=(grade<=20?0:5*Math.round(45*(grade/100)**1.5))+extra+hot+weather;
 return {grade,extra,hot,tip,weather}
}

export function receipt(r,fee=0,delay=0){
 const time=r.time-delay;
 if(time<=0||r.free)return null;
 const {grade,extra,hot,tip,weather}=gratuity(r,time);
 // The shop covers the run. The customer pays for a usable pizza.
 // Below 50%, the fare drops linearly to zero at 20%. The parking
 // attendant can never collect more than the rider made at this door.
 const boxes=r.table&&r.done===1?2:1
 // One trip, with the second carton paid as a handling supplement.
 const fare=Math.round(((boxes===2?300:200)+r.initial*.11)*Math.max(0,Math.min(1,(grade-20)/30)))
 const bonus=r.bag+(r.storyJob?.own&&hot?(r.storyJob.regular?200:100)*boxes:0)+(r.sideOrder?.mark.hit?r.sideOrder.price:0)
 fee=Math.min(fee,fare+tip+bonus)
 const net=fare+tip+bonus-fee
 // A delivered pizza earns its fare and the customer's tip even if
 // the next stop times out. Settle the shift bonuses on the third drop.
 const cash=Math.max(0,fare+tip-fee)
 return {boxes,fare,tip,extra,hot,weather,fee,net,cash,delay,bonus,quality:grade}
}

// Compare the two parking options on exactly the same basis as the
// handoff. Only the last stop releases outstanding shift rewards.
export function paidNow(r,bill){
 return r.done+bill.boxes===3?bill.net+r.pending:bill.cash
}

// Use the district and the visit, independent of the run's gameplay RNG.
function attendantLine(r,id,report,metres){
 if(report)return ['Hai visto chi arriva?', 'Solo un minuto, eh?', 'Uè, già te ne vai?'][id]
 if(r.wet)return ['Tutto bagnato, eh?', 'Con quest’acqua, fai presto!', 'Piove! Lascialo qua.'][id]
 if(r.time<12)return ['Corri, ci penso io!', 'Guarda l’orologio!', 'Si fredda, muoviti!'][id]
 if(metres>250)return ['A piedi? È lunga!', 'Hai voglia a camminare…', 'È lontano il parcheggio!'][id]
 return [
  ['Posto vista mare!', 'Pure tu sul lungomare?', 'Dottò, lo guardo io!'],
  ['Occhio al vicolo!', 'Non ci passa più nessuno!', 'Stretto, eh? Ci penso io.'],
  ['Capo, sta bene qua!', 'Lo tieni acceso?', 'Solo una consegna?'],
  ['Un’altra margherita?', 'Piano col cavalletto!', 'Lo lasci qui, guagliò?'],
  ['Sei qui per la partita?', 'Ci stiamo tutti, vieni!', 'Forza granata!'],
  ['Ti tengo il posto?', 'Solo il tempo di salire?', 'Scendi subito, però!'],
  ['In salita, freno tirato!', 'Tieni d’occhio la discesa!', 'Sali ancora?']
 ][r.zone]?.[id]??['Capo, qui sta sicuro!', 'Il casco te lo porti?', 'Fai con calma!'][id]
}

export function parking(r){
 // OSM distances are in metres to the nearest mapped public parking area.
 // Compress walking time for the game, particularly in the hills.
 const metres=r.goal.parking;
 const fee=r.zone===1||metres>250?120:100;
 const report=!!r.patrolShift
 const wait=report?3:walkingTime(metres);
 const pay=receipt(r,fee)
 const attendant=((r.zone|0)+(r.roundIndex|0))%3
 return {age:0,risk:riskAtDoor(r),attendant,line:attendantLine(r,attendant,report,metres),fee:pay?.fee??fee,wait,pay,walk:receipt(r,0,wait),report}
}
