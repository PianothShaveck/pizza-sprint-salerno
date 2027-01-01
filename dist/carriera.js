import {readStory} from './diario.js'
import {readStyles} from './smalti.js'
import {restoreChips} from './centraline.js'
import {restoreTests} from './collaudi.js'
import {skills,slalomAction} from './specialita.js';
export {skills};

// Save v1 is kept so the original wallet, stars and upgrades survive.
export const saveKey='pizza-sprint-v1';
export const SERVICE_COST=150
export function repairTyre(cfg,bike){
 if(cfg.bike!==bike||!(cfg.flats&(1<<bike))||cfg.bank<SERVICE_COST)return false
 cfg.flats&=~(1<<bike)
 cfg.bank-=SERVICE_COST
 return true
}
export const parts=[
 ['Motore','Accelerazione e velocità','engine',450],
 ['Freni','Riduce lo spazio di arresto','brake',350],
 ['Pneumatici','Curve più strette','wheel',390],
 ['Bauletto','−20% di danni per livello','box',300]
];

// The delivery reds, rider jacket and helmet form one palette. Equipment
// is shared. No handling preset is required to reach any destination.
export const bikes=[
 {name:'Pomodoro',detail:'Equilibrato',colors:[0xee3028,0x9b1920,0xff5940,0x067579,0x139692,0x084d54,0xffbd20,0xf38810]},
 {name:'Limone',detail:'+24% in curva, −8 km/h',stars:3,grip:1.24,speed:-8/3.6,
  colors:[0xffbf18,0xd66a16,0xffdf55,0x164697,0x2074bf,0x11285e,0xfff0ce,0xe6a848]},
 {name:'Golfo',detail:'+14 km/h, −13% in curva',stars:9,speed:14/3.6,grip:.87,
  colors:[0x0585c8,0x143986,0x46d5ee,0xfcf1cf,0xfffdf1,0xc58254,0xeb432c,0xa71f2c]},
 {name:'Granata',detail:'−44% danni, −16% spinta',stars:16,damage:.56,launch:.84,
  colors:[0x8e1239,0x540f31,0xc83648,0xb52446,0xec4066,0x65103b,0xfff5e1,0xca9e51]},
 {name:'Maiolica',detail:'−5 km/h',cards:5,brake:4.44,speed:-5/3.6,stopTarget:6,
  colors:[0x12b3a5,0x106078,0x92e6c9,0x453392,0x6556bd,0x351b72,0xffdc64,0xd39318]},
 {name:'Luci d’Artista',detail:'+30% spinta, +0,6 s turbo, +25% danni',cards:14,launch:1.3,turbo:2.55,damage:1.25,
  colors:[0x413281,0x20185a,0x9966db,0x0b2548,0x394680,0x162139,0x3affdb,0x09a3ac]}
];
export const totalStars=cfg=>Object.values(cfg.stars).reduce((a,b)=>a+b,0);
export const cardCount=cfg=>Object.keys(cfg.found).length;
export function unlocked(cfg,bike){
 return !!bike&&(!bike.stars||totalStars(cfg)>=bike.stars)&&(!bike.cards||cardCount(cfg)>=bike.cards)
}
// Keep entry upgrades affordable on the first drop. A second tier
// costs roughly as much as a specialist kit, the last two to three shifts.
export const tierPrices=[1,3.5,10];
export const price=(cfg,id)=>parts[id]?.[3]*tierPrices[cfg.tune[id]];
export function buy(cfg,id){
 const cost=price(cfg,id);
 if(!Number.isSafeInteger(cost)||cost<1||cfg.bank<cost)return false;
 cfg.bank-=cost;cfg.tune[id]++;return true
}
export function activeSkill(cfg){
 const s=skills[cfg.bike];
 return s&&unlocked(cfg,bikes[cfg.bike])&&cfg.kits[s.key]===true?s.key:null
}
export function canBuySkill(cfg){
 const s=skills[cfg.bike];
 return !!s&&unlocked(cfg,bikes[cfg.bike])&&!cfg.kits[s.key]&&
  cfg.mastery[s.key]===s.target&&Number.isSafeInteger(cfg.bank)&&cfg.bank>=s.cost
}
export function buySkill(cfg){
 if(!canBuySkill(cfg))return false;
 const {key,cost}=skills[cfg.bike];
 cfg.bank-=cost;cfg.kits[key]=true;
 return true
}

// Count the event on the machine that earned it. Switching scooters
// during a shift cannot transfer earlier deliveries or manoeuvres.
export function train(cfg,r,k,value){
 const s=skills[cfg.bike];
 if(!s||r.free||r.stock||!value||!unlocked(cfg,bikes[cfg.bike]))return null;
 const count=cfg.mastery[s.key]||0;
 if(count>=s.target)return null;
 let earned=false;
 if(k==='drop'){
  if(s.key==='termico')earned=value.hot>0;
  if(s.key==='assetto')earned=r.damage===0;
  if(s.key==='recupero')earned=r.range<=bikes[cfg.bike].stopTarget
 }else if(k==='collect'){
  if(s.key==='slalom')earned=slalomAction(value.kind);
  if(s.key==='scia')earned=value.kind==='pass';
  // Reward each pair. A six-action streak is worth as much progress
  // as three short ones, so breaking a streak on purpose never helps.
  if(s.key==='cometa')earned=value.chain>=2&&value.chain%2===0&&['pass','dodge','curve'].includes(value.kind)
 }
 if(!earned)return null;
 cfg.mastery[s.key]=count+1;
 return count+1===s.target?s.name:null
}
export function earnStars(cfg,id,ride){
 const before=totalStars(cfg),previous=cfg.best[id]||0;
 cfg.wins[id]=(cfg.wins[id]||0)+1;
 cfg.best[id]=Math.max(ride.money,previous);
 cfg.stars[id]=Math.max(ride.stars,cfg.stars[id]||0);
 const total=totalStars(cfg);
 return {total,newBest:ride.money>previous,earned:total-before,
  bike:bikes.find(b=>b.stars>before&&b.stars<=total)}
}
const int=(n,cap=1e9)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,cap):0;
export function restore(raw){
 const cfg={epoch:0,lastGuest:0,story:readStory(),sound:true,music:true,oneHand:false,leftHand:false,bigKeys:false,dusk:false,rain:false,assist:true,far:false,stars:{},best:{},wins:{},played:false,
  mastery:{},kits:{},styles:readStyles(),flats:0,patrolled:0,entries:0,crowns:0,cupTimes:{},livery:false,
  chips:0,chip:0,times:Array(28).fill(0),pro:[0,0,0,0],bank:0,tune:[0,0,0,0],guide:true,tourTraffic:true,tourPeople:true,tourGuide:true,ghost:true,school:0,found:{},foto:{},visits:{},bike:0,deliveries:0,bestChain:0,perfect:0,requests:0};
 let old;
 try{old=JSON.parse(raw)}catch{return cfg}
 if(!old||typeof old!=='object')return cfg;
 for(const key of Object.keys(cfg)){
  if(typeof cfg[key]==='boolean'&&typeof old[key]==='boolean')cfg[key]=old[key];
  if(typeof cfg[key]==='number')cfg[key]=int(old[key])
 }
 cfg.story=readStory(old.story);
 cfg.lastGuest=Math.min(cfg.lastGuest,cfg.deliveries);
 cfg.styles=readStyles(old.styles);
 cfg.flats=int(old.flats,63);
 cfg.patrolled=int(old.patrolled,127);
 cfg.tune=cfg.tune.map((_,i)=>int(old.tune?.[i],3));
 restoreTests(cfg,old);restoreChips(cfg,old);
 for(const key of ['best','wins','stars']){
  for(const [id,n] of Object.entries(old[key]||{})){
   if(/^(?:notte|t?[0-6]|p\d{1,3})$/.test(id))cfg[key][id]=int(n,key==='stars'?3:1e9)
  }
 }
 for(const id of ['marittima','crescent','municipio','caduti','carnale','stadio']){
  if(old.foto?.[id]===true)cfg.foto[id]=true
 }
 for(const [id,n] of Object.entries(old.visits||{})){
  if(/^[a-z]{2,20}$/.test(id)&&int(n))cfg.visits[id]=int(n)
 }
 for(const [id,seen] of Object.entries(old.found||{})){
  if(seen===true&&/^[a-z0-9-]{1,40}$/i.test(id))cfg.found[id]=true
 }
 for(const [id,s] of skills.entries()){
  if(!unlocked(cfg,bikes[id]))continue;
  const count=int(old.mastery?.[s.key],s.target);
  if(count)cfg.mastery[s.key]=count;
  if(count===s.target&&old.kits?.[s.key]===true)cfg.kits[s.key]=true
 }
 cfg.entries=cfg.entries<=127?cfg.entries:0;
 cfg.crowns=cfg.crowns<=127?cfg.crowns&cfg.entries:0;
 for(let i=0;i<7;i++){
  const t=int(old.cupTimes?.[i]);
  if(t>0&&t<=864000&&(cfg.crowns&(1<<i)))cfg.cupTimes[i]=t
 }
 cfg.livery=cfg.livery&&cfg.crowns===127;
 if(!unlocked(cfg,bikes[cfg.bike]))cfg.bike=0;
 return cfg
}
