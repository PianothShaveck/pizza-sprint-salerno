import {roadSign} from './indicazioni.js'
import {Bench} from './pala.js'
import {recipe} from './impasto.js'
import {CHAPTERS,bit,enter,canRun,stamp,purchase} from './diario.js'
import {answer,parkingOutcome,commission,objective as taskStatus,goalDisplay,kitchenShift,localShift,closeKitchen,routeFor,startCommission} from './commissioni.js'
import {hub,archive,contract,customers,resultPanel} from './storia.js'
import {Cinema} from './cinema.js'
import {parkOven} from './forno.js'
import {Workshop} from './carrozzeria.js'
import {enamel,flagReady} from './smalti.js'
import {trafficSeconds} from './incroci.js'
import {SERVICE_COST,repairTyre} from './carriera.js'
import {PUMP_TIME,REPAIR_SECONDS,repairFits,potholeLimit,riskAtRed} from './strada.js'
import {mount,owned,partialBoost} from './centraline.js'
import {offerAhead} from './bivi.js'
import {PhysicsClock} from './passo.js'
import {tests,projects,canFit,fit,record,reserve} from './collaudi.js'
import {projectList,previewTest,testReport} from './reparto.js'
import {collocaIncontri} from './incontri.js'
import {train,buySkill,canBuySkill,activeSkill,buy,price,parts,bikes,unlocked,earnStars} from './carriera.js'
import {profile,resetProgress} from './profilo.js'
import {saveKey} from './carriera.js'
import {garage,summary} from './officina.js'
import {offlineLabel,toggleOffline} from './archivio.js'
import {nightOrders,cameo,lineFor,nightLine} from './notte.js'
import {entry,trophyShelf,preview,award} from './torneo.js'
import {prove,obiettivo} from './coppa.js'
import {cupCount,hasPass,register,winCup,recordCup} from './tessera.js'
import {canHire,hireRack,PREMIUM,HIRE,loadStack} from './maxi.js'
import {mapGestures,mapScale} from './mappa.js'
import {preciseStop} from './specialita.js'
import {Look,photoAlbum} from './sguardo.js'
import {SCATTI} from './fotografo.js'
import {TourMap,tourToggles,updateToggles,nearbyLabel} from './esplora.js'
import {pinOn,roadPin} from './giro.js'
import {Album} from './album.js'
import {createPlaces} from './luoghi.js'
import {Controls,codes,guardPedals} from './comandi.js'
import {Ride,STOP_RADIUS,POTHOLE_KMH,softCrossing,streets,field,zones,nearbyOrders,abs,min,max,dist,clamp} from './corsa.js'
import {HOT_QUALITY,HOT_BONUS,paidNow} from './ordini.js'
import {brakePreview,inBay} from './sosta.js'
import {Effects} from './effetti.js'
import {itinerary,dailyChallenge,previewShift,service} from './itinerari.js'
import {Planner,batchEntry,batchOrder} from './scaletta.js'
import {Traccia} from './traccia.js'
import {obiettivi,storico,premia} from './podio.js'
import {Sprint,clock,readRecord,testGhost} from './sfida.js'
import {rng} from './corsa.js'
import {roadField} from './pendenza.js'
import {Stage} from './scena.js'
import {Sound} from './audio.js'
import {icon,prepIcons,metric,euro,drawMap} from './ui.js'

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const {config,save:writeProfile,sync,expired}=profile();
let unsaved=false
function save(){
 unsaved=!writeProfile()
 $('#saveWarning').hidden=!unsaved||!canWarn(modal)
 return !unsaved
}
function canWarn(mode){
 return ['story','contract','archive','pause','finish','timeout','garage','arrest','options','resetScope','resetStory','resetAll'].includes(mode)
}
// A reset in another tab invalidates even a suspended shift.
function checkReset(){if(expired())location.reload()}
addEventListener('storage',e=>{if(e.key===saveKey)checkReset()})
addEventListener('pageshow',e=>{if(e.persisted)checkReset()})
let cup=null,cupZone=0,cupBack='',firstCup=false,betterCup=false;
let zoneSelection=null,showChallenges=false;
let pace=null,department=0,proTab=false,selectedTest=null,grade=0;
let film=null,mission=null,report=null,page=0,fromArchive='story',originalShift=null
function startFilm(id,replay=false){
 if(state!=='home')return
 const s=config.story
 if(replay?id<CHAPTERS?!(s.seen&bit(id)):!s.owned||id!==CHAPTERS+s.owned-1:
   id<CHAPTERS?id!==s.chapters:!s.owned||id!==CHAPTERS+s.owned-1)return
 openPanel('film')
 document.body.classList.add('cinema')
 film??=new Cinema(stage)
 film.start(id,config,$('#body'),replay,choice=>{
  document.body.classList.remove('cinema')
  if(!replay&&choice>=0&&id<CHAPTERS){
   sync()
   if(enter(config.story,id,choice))save()
  }
  equip();stage.render(0,true)
  openPanel(replay?'archive':'story')
 })
 latest=performance.now()
}
function readChapter(i,watch=false){
 sync();page=Math.min(config.story.chapters,Math.max(0,i))
 if(watch&&page<CHAPTERS&&!canRun(config.story,page,0))startFilm(page)
 else openPanel('story')
}
let bench=null,fromCustomers=false
function takeJob(job){
 // A repeat order from a completed shift has no live ride to resume.
 if(state==='ride'&&!free)backHome()
 if(!recipe(job)){depart(job);return}
 fromCustomers=!!job.local
 openPanel('kitchen')
 bench=new Bench(job,$('#body'),audio,seconds=>{
  bench=null
  depart({...job,extraSeconds:seconds})
 })
}
function depart(job){
 // Keep the parked ride alive while preparing dough. Only departure
 // commits to leaving the street and replacing the active route.
 if(state==='ride')backHome()
 originalShift={zone,shop,orders}
 mission=job;zone=job.zone;free=false;shop=-1;origin=null
 start(false,job.sky)
}
function storyAction(a,id){
 switch(a){
  case 'story':sync();readChapter(config.story.chapters,true);break
  case 'chapter':readChapter(id);break
  case 'lastChapter':readChapter(CHAPTERS-1);break
  case 'watch':startFilm(page);break
  case 'archive':fromArchive=modal;openPanel('archive');break
  case 'rewatch':startFilm(id,true);break
  case 'commission':
   sync()
   if(canRun(config.story,page,id))takeJob(commission(config.story,page,id))
   else readChapter(page)
   break
  case 'contract':sync();openPanel('contract');break
  case 'purchase':
   sync()
   if(purchase(config)){
    save();audio.fx('discover')
    startFilm(CHAPTERS+config.story.owned-1)
   }else readChapter(CHAPTERS)
   break
  case 'closeCounter':close();break
  case 'bake':
   sync()
   if(config.story.owned){if(state!=='ride'||!free)page=CHAPTERS;takeJob(kitchenShift(config.story))}
   break
  case 'customers':
   if(state==='ride'&&ride.finished)backHome()
   sync()
   if(state==='home'&&config.story.owned){page=CHAPTERS;openPanel('customers')}
   break
  case 'localJob':{
   if(modal!=='customers')break
   sync()
   const job=localShift(config.story,id)
   if(job)takeJob(job)
   break
  }
  case 'visitOven':{
   const job=kitchenShift(config.story),[start,target]=routeFor(net,job)
   net.plan(target)
   const pin=config.story.owned===1?pinOn(start.to.b.to,5):pinOn(start.to,3)
   pin.view={x:stage.oven.position.x,z:stage.oven.position.z,rise:.075}
   beginTour(pin);break
  }
  case 'continueStory':backHome();readChapter(config.story.chapters,true);break
  case 'toStory':{const chapter=mission?.own?CHAPTERS:page;backHome();readChapter(chapter);break}
  default:return false
 }
 return true
}
let workshop=null
let bikeTab=false,result=null,reserved=false;
const extraReady=()=>!mission&&reserved&&!cup&&!ride.night&&!free&&!sprint&&!ride.bundle&&canHire(config);
const pad=new Controls();
guardPedals(document);
let launchAt=0;
const keyCaps=all('.key');
let dismissed='',tutorialDone=false,missed=false;
let returnTo='',view=null,coach='',steerTime=0,lastResize=0,usedPower=false,seenCurve=false,looking=null;
collocaIncontri()
const audio=new Sound(config.sound,config.music),stage=new Stage();
let state='loading',modal='',zone=0,free=false,origin=null,screenMode=false,latest=0,until=0,prompt='',near=[],minimapAt=-200,radarCenter=null,prevKey='',firstBrake=false;
const progress=$('#loading');
const get=async(f,weight)=>{
 const response=await fetch(f+'.json');
 if(!response.ok)throw Error('Mappa · '+f);
 const json=await response.json();
 progress.value+=weight;
 return json
};
const paintProgress=()=>new Promise(resolve=>{
 const fallback=setTimeout(resolve,90);
 requestAnimationFrame(()=>{clearTimeout(fallback);setTimeout(resolve,0)})
});
prepIcons();
progress.value=17;
const [data,heights]=await Promise.all([get('salerno',34),get('relief',19)]);
await paintProgress();
const net=streets(data),Y=roadField(field(heights),net),ride=new Ride(net,Y,signal);
ride.hasFlat=()=>!!(config.flats&(1<<config.bike))
ride.debit=n=>{
 sync()
 const paid=min(n,config.bank)
 config.bank-=paid
 save()
 return paid
}
const sights=createPlaces(net);
const album=new Album(sights,config,()=>{
 save();audio.fx('discover')
});
const cartography={sights,found:config.found};
let albumReturn='',sightId=0,tourStart=null,previousShift=null;
const tour=new TourMap({data,ride,sights,config,choose:tourChoice,toggle:toggleTour});
const planner=new Planner(net,data);
let planReturn='',activePlan=null;
const points=zones.map(z=>net.near(z[1]));
let zoneStarts=points;
const places=[...new Map(data.pizzerie.filter(p=>p[2]).map(p=>[p[2],net.near(p)])).entries()].sort((a,b)=>a[0].localeCompare(b[0],'it'));
let shop=-1,orders=null,daily=null,sprint=null,openClass=false,trial=null;
const stock=()=>!!sprint&&!sprint.open;
let retryRun=null;
const canSetRain=()=>!mission&&!trial&&!cup&&(state==='home'||ride.free||!sprint&&!ride.done&&!ride.move&&!(ride.intro&&ride.zone===0));
const inWorkshop=()=>state!=='ride'||ride.finished||free||!sprint&&!ride.move&&!ride.hold&&!ride.encounter;
const dayEntry=()=>{
 const challenge=dailyChallenge(net,places);if(!challenge)return '';
 const best=readRecord(challenge.key,undefined,openClass);
 return '<button class="row daily" data-act="daily">'+icon('clock')+'<span>Sprint di oggi</span><b>'+(best?clock(best.time):'3 calde')+'</b>'+icon('right')+'</button>'
};
function splitTime(delta){
 if(delta==null)return '';
 return ' · '+(delta>0?'+':delta<0?'−':'±')+Math.abs(delta).toFixed(1).replace('.',',')+' s'
}
const awards=['','Bronzo','Argento','Oro'];
function podium(event){
 const target=obiettivi(net,event,openClass);
 if(!target)return '';
 const history=storico(openClass);
 return '<div class="podium">'+[3,2,1].map(i=>'<b data-medal="'+i+'">'+awards[i]+'<small>'+
  (i===1?'3 calde':clock(i===3?target.gold:target.silver))+'</small></b>').join('')+'</div>'+
  (history.length?'<details class="history"><summary>Le tue medaglie · '+history.length+'</summary>'+
   history.map(q=>'<div data-medal="'+q.medal+'">'+q.day.split('-').reverse().join('/')+'<b>'+awards[q.medal]+'</b>'+clock(q.time)+'</div>').join('')+'</details>':'')
}
function dayScore(){
 if(!sprint)return '';
 const text=sprint.hot<3?sprint.hot+'/3 calde':sprint.record?sprint.saved?'Record di oggi':'Record non salvato':'Record '+clock(sprint.best.time);
 return '<p class="center trial">'+(sprint.medal?awards[sprint.medal]+' · ':'')+clock(sprint.time??ride.seconds)+' · '+text+'</p>'
}
const roundName=()=>mission?mission.name:ride.night?'Turno di notte':daily?sprint?.open?'Sprint Open':'Sprint di serie':free?'Giro libero':shop>=0?places[shop][0]:zones[zone][0];
const recordId=()=>ride.night?'notte':activePlan?'t'+zone:shop>=0?'p'+shop:zone;
const safeRound=()=>roundName().replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
ride.assist=config.assist;ride.tune=config.tune;
progress.value=82;await paintProgress();
await stage.init($('#world'),ride,data,Y);stage.far=config.far;stage.light(config.dusk);
stage.effects=new Effects(stage,config);
const look=new Look(stage,close,post=>{
 close();openPanel('explore');tour.select(roadPin(net,post.x,post.z),1.46,post)
});
function openLook(post){
 if(ride.road?.chase||!free||state!=='ride'||post&&!ride.tourPeople)return;
 resetKeys();audio.motor(0,false,false);$('#panel').hidden=true;
 modal='look';document.body.classList.add('lookMode');
 look.open(post,post?config.visits[post.id]:0,config,save);
 if(post){config.visits[post.id]=(config.visits[post.id]||0)+1;save()}
 latest=performance.now()
}
// A forecast applies to the next district, never to a manually chosen ride.
let forecast='';
const nextSky=()=>shop>=0?'':['dusk','rain','','dusk','','rain',''][zone];
function weather(){
 // Conditions stay fixed during a paid order. Disable the optional
 // shower for a new player's first lesson and the shared daily course.
 const dusk=(!mission&&!cup&&config.dusk)||forecast==='dusk';
 if(stage.dusk!==dusk){stage.weather(false);stage.light(dusk)}
 ride.wet=audio.wet=(!mission&&!cup&&config.rain||forecast==='rain')&&!daily&&!(ride.intro&&ride.zone===0&&!ride.free);
 stage.weather(ride.wet);audio.mix()
}
weather();
function equip(){
 parkOven(stage,config.story.owned)
 const model=stock()?0:config.bike;
 ride.chip=stock()?0:config.chip;
 ride.pro=stock()?null:config.pro;ride.reserveBoost=stock()?0:reserve(config);
 ride.skill=stock()?null:activeSkill(config);
 ride.setup=bikes[model];ride.tune=stock()?[0,0,0,0]:config.tune;
 const style=stock()?null:config.styles[model]
 stage.bike.userData.paint(enamel(ride.setup,style),model,flagReady(config,style?.[4])?style[4]:0);
 stage.bike.userData.cup(cupCount(config),config.livery,ride.pro,ride.reserveBoost)
}
equip();
progress.value=96;
stage.render(.016,true);
progress.value=100;
let phone=matchMedia('(any-pointer:coarse)').matches||innerWidth<=900;
document.addEventListener('pointerdown',e=>{
 document.body.classList.remove('keyboard');
 if(e.pointerType==='touch'||e.pointerType==='pen')phone=true
},true);
function soundIcons(){all('[data-act=sound]').forEach(n=>n.innerHTML=icon(config.sound?'sound':'mute'))}
function syncScreen(){
 screenMode=!!document.fullscreenElement;
 $('[data-act=screen]').innerHTML=icon(screenMode?'minimize':'fullscreen')
}
function resetKeys(){
 const hud=$('#hud');
 for(const option of ['leftHand','bigKeys','oneHand'])hud.classList.toggle(option,!!config[option]);
 $('#gas').setAttribute('aria-description',config.oneHand?
  'Scorri lateralmente per sterzare, in basso per frenare e in alto per il turbo.':
  'Scorri in alto per il turbo o sul pedale rosso per frenare.');
 launchAt=0;pad.clear();looking=null;stage.freeLook=0;stage.freePitch=0;all('.key').forEach(n=>n.classList.remove('pressed'))
}
function show(next){
 state=next;document.body.dataset.state=next;
 resetKeys();$('#panel').hidden=true;modal='';latest=performance.now();
 $('#problem').hidden=true;
 if(next!=='ride')audio.motor(0,false,false);
 if(next==='home'){
  $('#shop').classList.toggle('ready',canBuySkill(config)||projects.some((_,i)=>canFit(config,i))||parts.some((_,i)=>price(config,i)<=config.bank));
  $('#shop').setAttribute('aria-label','Officina · '+euro(config.bank));$('#place').textContent=roundName();
 }
 if(next==='ride'){hud(performance.now());minimapAt=-200}
}
function rackOption(){
 if(config.deliveries<3||state==='ride'&&!ride.finished)return '';
 if(!canHire(config))reserved=false;
 return '<button class="row rack" data-act="rack" aria-pressed="'+reserved+'" '+(canHire(config)?'':'disabled')+'>'+
  icon(reserved?'on':'box')+'<span>Maxi · 1 turno<small>+'+euro(PREMIUM)+(modal==='zones'&&!reserved?' a tappa intatta':' a tappa senza urti forti né pieghe estreme')+'</small>'+
  (reserved?'<small>Addebito al primo gas</small>':modal==='zones'?'':'<small>Turni normali e pizzerie</small>')+'</span><b>'+euro(HIRE)+'</b></button>'
}
// Away from a live shift the rider can use the workshop pump. During
// play only a full stop with the brake held can restore the wheel.
function repairInProgress(){
 return !!(ride.road?.repairPenalty&&!ride.road.flat&&ride.hasFlat())
}
const brakeTime=String(PUMP_TIME).replace('.',',')+' s'
function flatHint(r){
 if(!repairFits(r))return 'Gomma sgonfia · Manca tempo per riparare'
 const action=r.road.pump?'Ripara · '+Math.min(99,Math.ceil(100*r.road.pump/PUMP_TIME))+'%':'Gomma sgonfia · Tieni il freno'
 return action+' (−'+REPAIR_SECONDS+' s)'
}
function serviceWheel(){
 if(!ride.hasFlat()||state!=='home'&&!ride.finished)return ''
 const manual='In corsa · Freno −'+REPAIR_SECONDS+' s'
 if(config.bank<SERVICE_COST)return '<p class="center">Gomma sgonfia<br>'+manual+'</p>'
 return '<button class="row" data-act="pumpTyre" data-id="'+config.bike+'">'+icon('spanner')+
  '<span>Ripara gomma<small>'+manual+'</small></span><b>'+euro(SERVICE_COST)+'</b></button>'
}
function account(){
 const oven=mission?.own?(mission.regular?200:100)*ride.stopsHot:0
 const unpaid=ride.pending>0?'<div class="extra">'+(ride.finished?'Bonus persi<b>−':'A fine turno<b>')+euro(ride.pending)+'</b></div>':'';
 return '<div class="bill"><div>Consegne<b>'+euro(ride.fares)+'</b></div><div>Mance<b>+'+euro(ride.tips)+'</b></div>'+(oven?'<div class="extra">Forno · '+ride.stopsHot+(ride.stopsHot===1?' calda':' calde')+'<b>+'+euro(oven)+'</b></div>':'')+(ride.bonus>oven?'<div class="extra">Bonus e manovre<b>+'+euro(ride.bonus-oven)+'</b></div>':'')+(ride.maxi&&!cup&&!mission?'<div>Portapizze Maxi<b>−'+euro(HIRE)+'</b></div>':'')+(ride.fees?'<div>Parcheggiatore<b>−'+euro(ride.fees)+'</b></div>':'')+(ride.road?.fines?'<div>Multa al rosso<b>−'+euro(ride.road.fines)+'</b></div>':'')+(ride.road?.arrest?'<div>Fuga<b>−'+euro(ride.road.arrest)+'</b></div>':'')+unpaid+'</div>'
}
let replies=null;
function specialDelivery(bill){
 const who=ride.customer;
 if(!who.guest&&!who.night&&!who.line)return;
 const box=$('#cameo'),price=euro(ride.payout);
 box.hidden=false;
 box.querySelector('small').textContent=(who.guest?'De Luca · Parodia':who.name)+' · '+bill.quality+'% · +'+price;
 const line=box.querySelector('strong'),buttons=box.querySelector('div');
 if(who.guest){
  replies=lineFor(bill,Math.floor(config.deliveries/33),who.order,ride.damage);
  line.textContent='«'+replies[0]+'»';
  buttons.innerHTML=[1,2].map(i=>'<button data-act="reply" data-id="'+i+'">'+replies[i][0]+'</button>').join('');
  ride.hold=9
  ride.guestCue={start:ride.hold,duration:replies[0].length/17,reply:false}
 }else{
  line.textContent='«'+(who.line?answer(who,bill,ride):nightLine(ride.done-1,bill.hot))+'»';
  buttons.innerHTML='<button data-act="skipDrop">Avanti</button>';ride.hold=who.line?Math.max(3,line.textContent.length/15+1):3.3
 }
}
function clearMeeting(){
 $('#cameo').hidden=true;replies=null;
 $('#parking').hidden=true;$('#hud').classList.remove('meet','drop');$('#gain').textContent=''
}
function start(replay=false,sky='',plan=replay?activePlan:null,shipment=plan?ride.bundle:null,event=replay?cup:null,night=replay&&ride.night){
 sync();
 zoneSelection=null;timer.reset();
 activePlan=plan;ride.night=!!night;cup=event;ride.exam=event?.pro?event:null;grade=0;ride.cup=!!cup;firstCup=betterCup=false;
 retryRun=trial=null;$('#again').hidden=true;
 if(!replay)forecast=sky;
 clearMeeting();album.reset();stage.effects.reset();resetReward();
 $('#albumMeter').hidden=!free;
 result=null;
 if(!replay)daily=null;
 sprint=daily?new Sprint(daily.key,undefined,openClass):null;
 if(sprint)sprint.targets=obiettivi(net,daily,openClass);
 pace=ride.exam?testGhost(ride.exam):null;
 stage.sprint=pace||sprint;stage.ghostOn=config.ghost;
 equip();
 ride.daily=!!daily;ride.stock=stock();ride.random=cup?rng(cup.seed):daily?rng(daily.seed):null;
 report=null;ride.storyJob=null;
 ride.intro=!mission&&config.school<9&&!daily&&!plan&&!cup&&!night;
 ride.roundIndex=cup?cup.index:plan?plan.index:daily?daily.roundIndex:replay?ride.roundIndex:config.wins[recordId()]||0;
 if(zone===0&&shop<0&&ride.intro)ride.roundIndex=0;
 const regular=!mission&&!night&&!cup&&!plan&&!daily&&!ride.intro&&!free&&shop<0
 const kind=regular&&service(zone,ride.roundIndex)
 ride.offerDouble=kind==='double'
 ride.tableOrder=kind==='table'
 // A report clears the next full shift in this district. Keep it through
 // retries and through special runs which have their own parking rules.
 ride.reportZone=(regular&&!ride.tableOrder||mission&&mission.kind!=='table'&&
  !(mission.index===1&&config.school<9))?1<<zone:0
 ride.secured=!!(config.patrolled&ride.reportZone)
 if(mission)orders=routeFor(net,mission);
 else if(night)orders=nightOrders(net);
 else if(plan)orders=shipment.stops;
 else if(!free&&shop<0)orders=itinerary(net,zone,ride.roundIndex,!cup&&!ride.intro);
 ride.tourTraffic=config.tourTraffic;ride.tourPeople=config.tourPeople;
 const completed=Object.values(config.wins).reduce((a,b)=>a+b,0);
 if(!replay)ride.patrolShift=!!night||!daily&&!ride.intro&&!free&&!cup&&completed%3===1;
 ride.guestStop=!ride.tableOrder&&!night&&!cup&&!free&&!daily&&!ride.intro&&!plan?cameo(config.deliveries,config.lastGuest):-1;
 if(daily)ride.patrolShift=false;
 if(!replay)ride.streetSeed=Math.floor(Math.random()*4294967296);
 if(mission)startCommission(ride,mission,orders,config.school<9,ride.guestStop)
 else ride.reset(shop>=0?7:zone,free,free?tourStart||origin:null,free?null:orders,shipment)
 ride.assist=config.assist;
 if(cup?.maxi)loadStack(ride);
 weather();
 (pace||sprint)?.track(ride);
 stage.last=null;stage.look=0;stage.orbit=0;stage.theta=ride.heading;stage.pitch=Math.atan(ride.slope);
 stage.arrival(free?tourStart?.view:null);
 stage.scale=stage.cpu?.60:1;stage.resize();stage.city.update(ride,true);
 $('#voice').hidden=true;
 $('#right [data-act=cam]').hidden=!free;
 $('#right [data-act=cam]').setAttribute('aria-label','Scatta una foto');
 firstBrake=false;prompt='';dismissed='';tutorialDone=false;missed=false;lesson('');steerTime=0;usedPower=false;seenCurve=false;$('#coach').hidden=true;$('#gain').textContent='';$('#hud').classList.toggle('free',free);
 $('#time').hidden=free;$('#batch').hidden=free;
 $('#time').classList.toggle('shared',!!ride.bundle)
 $('#time').classList.toggle('race',!!(sprint||cup));$('#raceClock').hidden=!sprint&&!cup;
 avg=0;frames=0;show('ride');stage.render(0,false);latest=performance.now()
}
function beginTour(pin){
 previousShift=zoneSelection||{zone,shop,orders};
 tourStart=pin;origin=pin.node;free=true;shop=-1;
 start()
}
function toggleTour(action){
 const key={traffic:'tourTraffic',people:'tourPeople',guide:'tourGuide'}[action];
 if(!key)return;
 config[key]=action==='traffic'&&trial?!trial.traffic:!config[key];save();
 if(state==='ride'&&ride.free){
  if(action==='traffic'&&trial){ride.via(null);cancelTrack()}
  ride.setTour(trial?.traffic??config.tourTraffic,config.tourPeople);
  stage.render(0,false);minimapAt=-200
 }
}
function cancelTrack(){
 retryRun=null;$('#again').hidden=true;
 if(!trial)return;
 stage.sprint=trial=null;ride.timeTrial=false;
 ride.setTour(config.tourTraffic,config.tourPeople);
 weather();
 $('#albumMeter').hidden=false;$('#time').hidden=true
}
function jumpTour(pin){
 if(!ride.teleport(pin))return false;
 cancelTrack();
 stage.last=null;stage.theta=ride.heading;stage.orbit=stage.ahead=stage.shake=0;stage.pitch=Math.atan(ride.slope);
 stage.arrival(pin.view);
 stage.effects.reset();resetReward();album.reset();resetKeys();radarCenter=null;
 $('#voice').hidden=true;stage.render(0,false);
 return true
}
function startTrack(from,to,rules=null){
 if(!from||!to||dist(from,to)<75)return;
 if(state==='home')beginTour(from);
 else if(state!=='ride'||!ride.free||!jumpTour(from))return;
 if(!ride.setTourPin(to)){show('ride');return}
 ride.waypoint.finish=true;ride.charge=1;
 if(rules){
  ride.setTour(rules.traffic,config.tourPeople);
  ride.wet=audio.wet=rules.wet;stage.weather(rules.wet);audio.mix()
 }
 ride.timeTrial=true;stage.sprint=trial=new Traccia(ride,from,to);
 config.tourGuide=true;save();
 $('#albumMeter').hidden=true;$('#time').hidden=false;$('#time').classList.remove('warn','cooling');
 show('ride');
 flash(trial.best?'Record · '+clock(trial.best.time):'Il tempo parte col gas',1800,'good')
}
function tourChoice(action,pin,replay){
 if(action==='race'){
  startTrack(replay?.from||pinOn(ride.e,clamp(ride.s,0,ride.e.l)),pin,replay);
  return
 }
 if(action==='start'&&state==='home'&&pin){beginTour(pin);return}
 if(state!=='ride'||!ride.free)return;
 if(action==='jump'&&pin){
  if(jumpTour(pin)){show('ride');flash(pin.name,1550,'good')}
  return
 }
 if(action==='waypoint'&&pin){if(!ride.setTourPin(pin))return;cancelTrack();config.tourGuide=true;save()}
 if(action==='remove'){cancelTrack();ride.via(null)}
 show('ride')
}
function backHome(){
 if(mission){
  ;({shop,zone,orders}=originalShift)
  mission=originalShift=ride.storyJob=null
 }
 clearMeeting();cup=null;ride.exam=null;ride.cup=ride.night=false;ride.guestStop=-1;ride.patrolShift=false;activePlan=null;cancelTrack();sync();album.count();
 forecast='';
 if(free){
  if(previousShift)({shop,zone,orders}=previousShift);
  previousShift=tourStart=origin=null;free=false
 }
 if(daily){shop=-1;zone=0;free=false}
 stage.sprint=pace=sprint=daily=null;ride.daily=ride.stock=false;ride.random=null;ride.offerDouble=false;ride.roundIndex=0;
 ride.secured=ride.tableOrder=false;ride.reportZone=0;
 equip();ride.intro=false;ride.reset(0);weather();stage.pitch=0;stage.orbit=0;
 stage.last=null;stage.look=1;stage.scale=1;stage.resize();stage.city.update(ride,true);stage.render(.016,true);
 show('home')
}
function flash(s,ms=1450,tone=''){
 $('#flash').className=tone;
 prompt=s;until=performance.now()+ms;$('#flash').textContent=s
}
function parkingGrade(choice){
 if(!choice)return '—';
 return choice.quality+'% · '+(choice.hot?'Calda':choice.quality<50?'Rovinata':'Tiepida')
}
function signal(k,value){
 const road=ride.road
 const warn=(text,ok=false)=>{
  road.notice=text;road.ttl=2.35;road.ok=ok
 }
 // The kit takes effect immediately on the road. Settle it together
 // with this leg, so restarting cannot refund the clock but keep the fix.
 if((k==='drop'||k==='timeout'||k==='arrest')&&repairInProgress()){
  config.flats&=~(1<<config.bike)
  if(k!=='drop')save()
 }
 if(k==='wheel'){
  if(value.flat){
   config.flats|=1<<config.bike
   save()
  }
  warn(value.flat?flatHint(ride):'Gomma riparata · −'+REPAIR_SECONDS+' s',!value.flat)
  audio.fx(value.flat?'bump':'soft')
  return
 }
 if(k==='rim'){warn('Buca forte · Rischio gomma');return}
 if(k==='redLight'){
  warn(value.detected?(value.paid?'Rosso · Multa −'+euro(value.paid):'Rosso · Turbo perso'):'Rosso · Serie interrotta')
  if(value.detected)audio.fx('pattuglia')
  return
 }
 if(k==='pedestrian'){
  lesson('');resetReward();audio.fx('bump')
  stage.shake=stage.effects.reduced?0:.45
  return
 }
 if(k==='rescue'||k==='pursuit'||k==='caught'){
  audio.fx(k==='rescue'?'sirena':'pattuglia')
  if(value?.lost){resetReward();reward('Bonus',-value.lost)}
  return
 }
 if(k==='helped'){warn(free?'Soccorsi arrivati':'Soccorsi arrivati · −2 s',true);return}
 if(k==='escaped'){warn('Pattuglia seminata');return}
 if(k==='arrest'){openPanel('arrest');return}
 const learned=!free&&!stock()&&(k==='collect'||k==='drop')?train(config,ride,k,value):null;
 if(k==='turn')return;
 if(k==='sirena'){audio.fx('sirena');return}
 if(k==='slip'){ride.maxi.lossAt=ride.seconds;audio.fx('late');flash('Maxi perso',1300,'alert');return}
 if(k==='via'){
  if(!trial){flash('Tappa raggiunta');return}
  trial.finish(ride);
  const title=trial.record&&trial.saved?'Record':'Tempo';
  const label=trial.time==null?'Prova interrotta':title+' · '+clock(trial.time);
  const track=trial;
  cancelTrack();
  if(track.time!=null)retryRun={from:track.from,to:track.to,traffic:track.traffic,wet:track.wet,expires:performance.now()+8000};
  audio.fx('finish');flash(label,4000,'good');return
 }
 if(k==='turbo'){audio.fx('turbo');if(value?.pulse)reward('Impulso',0);usedPower=true;return}
 if(k==='collect'){
  const {kind,amount,chain}=value;
  if(!free&&!stock()&&(kind==='pass'||kind==='curve'||kind==='dodge'))save();
  if(kind==='dosso'){
   stage.effects.burst('bonus');audio.fx('bonus',3)
   reward('Rilancio',amount);return
  }
  if(kind==='extra'){
   stage.effects.burst('bonus');audio.fx('bonus',4)
   reward(value.label+' ⚡',amount);return
  }
  if(kind==='soccorso'){audio.fx('bonus');reward('Via libera!',amount);return}
  if(kind==='slice'){
   stage.effects.burst('bonus');
   audio.fx('bonus',value.count*2);
   reward(value.count===3?'Tris ⚡':'Spicchi '+value.count+'/3',amount);return
  }
  stage.effects.burst(kind);
  audio.fx(kind==='turbo'||kind==='yield'?'bonus':kind,chain);
  const title=({yield:'Precedenza',pass:value.drafted?'Scia!':'Sorpasso',dodge:value.close?'A pelo!':'Schivata',curve:value.trail?'Staccata!':'Piega',turbo:'Carico!',bonus:'Bonus'})[kind]||'Bonus';
  const progress=kind==='curve'&&mission?.stat==='curves'&&ride.curves<=mission.target?' '+ride.curves+'/'+mission.target:''
  reward(value.banked?'Turbo di riserva':(value.skill?value.skill+' · ':'')+(kind==='bonus'&&!free?'':title+progress),amount,learned);return
 }
 if(k==='finish'||k==='timeout'){
  audio.fx(k==='finish'?'finish':'late');
  $('#cameo').hidden=true;
  openPanel(k);return
 }
 if(k==='next'){
  (pace||sprint)?.track(ride);
  clearMeeting();firstBrake=false;prompt='';dismissed='';missed=false;return
 }
 if(k==='parking'){
  resetKeys();audio.fx('tap');prompt='';
  $('#hud').classList.add('meet');$('#parking').hidden=false;
  $('.bargain small').textContent=value.report?'Pattuglia vicina':'Parcheggiatore abusivo';
  $('.bargain .decide').hidden=false;
  $('#line').textContent='«'+value.line+'»';
  $('#fee').textContent='Paga '+euro(value.fee);
  const amount=option=>'+'+euro(paidNow(ride,option))+(ride.done+option.boxes<3?' ora':'');
  $('#paid').textContent=amount(value.pay);$('#paidQuality').textContent=parkingGrade(value.pay);
  $('#delay').textContent=(value.report?'Segnala':'A piedi')+' · '+value.wait+'\u00a0s';
  $('[data-act=walk]').disabled=!value.walk;
  $('#walked').textContent=value.walk?amount(value.walk):'Fuori tempo';
  $('#walkedQuality').textContent=parkingGrade(value.walk);
  const ceiling=choice=>ride.rating(ride.pts+choice.quality+100*(2-ride.done),ride.jobsWon||choice.extra||ride.done<2,ride.bundle?ride.bundle.hot+Number(!!choice.hot)+2-ride.done:undefined);
  const different=!mission&&!sprint&&!cup&&value.walk&&ceiling(value.pay)!==ceiling(value.walk);
  const warning=parkingOutcome(mission,ride,value)
  $('.choiceLabel').textContent=value.risk&&value.walk?'A piedi · '+value.risk+'% gomma sgonfia':warning||(
   value.report&&ride.reportZone&&value.walk?'Segnala · Prossima sosta qui gratis':different?'Questa pizza · ★ possibili':value.report?'Questa pizza · Qualità':
   value.walk&&value.pay.extra&&!value.walk.extra?'A piedi perdi il bonus':
   sprint&&value.walk?(value.pay.hot&&!value.walk.hot?'A piedi perdi il record':'A piedi · +'+value.wait+' s sul cronometro'):
   ride.bundle?'Un solo tempo per le tre pizze':
   !mission&&!cup&&value.walk?.quality<91&&value.pay.quality>=91?'Per 3 ★ serve il 91% di media':'Questa pizza · Qualità');
  for(const [el,option] of [['#paidQuality',value.pay],['#walkedQuality',value.walk]]){
   const text=$(el);
   if(different)text.textContent+=' · '+'★'.repeat(ceiling(option));
   text.classList.toggle('cooler',!!option&&!option.hot)
  }
  return
 }
 if(k==='drop'){
  if(value.reported)config.patrolled|=ride.reportZone;
  if(ride.secured&&ride.done===3)config.patrolled&=~ride.reportZone;
  sprint?.deliver(ride,value);
  pace?.deliver(ride,value,obiettivo(ride)===ride.exam.target);
  if(sprint&&ride.done===3)sprint.medal=premia(sprint,sprint.targets);
  clearMeeting();resetReward();resetKeys();audio.fx('drop');$('#hud').classList.add('drop');
  $('#gain').innerHTML='+'+euro(ride.payout)+(ride.pending?' ora':'')+'<span>'+(value.boxes===2?'Tavolata':ride.customer.name)+' · '+value.quality+'%'+(value.extra?' · Richiesta ✓':'')+'</span>'+
   (ride.pending?'<span>Alla fine +'+euro(ride.pending)+'</span>':ride.done===3&&ride.payout>value.cash?'<span>Bonus inclusi</span>':'')+
   (value.flat?'<span>Gomma sgonfia · Freno −'+REPAIR_SECONDS+' s</span>':value.reported?'<span>'+(ride.reportZone?'Prossimo turno qui · sosta libera':'Posto liberato')+'</span>':value.freeParking?'<span>Parcheggio gratis</span>':'')+
   (learned?'<span>Officina · '+learned+'</span>':value.maxi?'<span>Maxi +'+euro(PREMIUM)+'</span>':value.skill?'<span>'+value.skill+'</span>':'')+
   (pace?.delta!=null?'<span>Record'+splitTime(pace.delta)+'</span>':'')+
   (sprint?'<span>'+sprint.hot+'/3 calde · '+clock(ride.seconds)+splitTime(sprint.delta)+'</span>':'');
  if(mission?.stat&&ride.done<3&&!value.flat&&!value.reported&&!learned){
   const goal=goalDisplay(mission,ride)
   const status=document.createElement('span')
   status.className='goalUpdate'
   status.textContent=goal.label+' · '+goal.value
   $('#gain').append(status)
  }
  const gain=$('#gain')
  gain.setAttribute('aria-label',Array.from(gain.childNodes,n=>n.textContent).join('. ')+'. Continua')
  $('#hud').classList.toggle('last',ride.done===3);
  specialDelivery(value);
  config.played=true;config.bank+=ride.payout;
  if(ride.done===3&&ride.intro&&ride.zone===0){config.school=9;tutorialDone=true}
  config.deliveries+=value.boxes;config.bestChain=max(config.bestChain,ride.bestChain);
  if(ride.customer.guest)config.lastGuest=config.deliveries;
  if(value.quality===100)config.perfect+=value.boxes;
  if(value.extra)config.requests++;
  // Handoff animation can be interrupted by pause, reload or switching apps.
  // Persist the result and the final payout together before showing it.
  if(ride.done===3&&!sprint){
   sync();
   if(mission){
    if(mission.own)report=closeKitchen(config.story,mission,ride)
    else{
     report=stamp(config.story,mission.i,mission.j,taskStatus(mission,ride).won)
     if(report)report.district=earnStars(config,zone,ride)
    }
   }else if(ride.exam)grade=record(config,ride);
   else if(cup){
    if(obiettivo(ride)===cup.target){
     firstCup=winCup(config,zone);betterCup=recordCup(config,zone,ride.seconds)
    }
   }else result=earnStars(config,recordId(),ride)
  }
  save();
  if(ride.done===3&&cup)equip();
  return
 }
 if(k==='suspension'){
  audio.fx('soft')
  if(!stage.effects.reduced)stage.shake=Math.max(stage.shake,.16)
  return
 }
 const impacts={portiera:'Portellone',bump:'Tamponamento',curb:'Marciapiede',buca:'Buca',lavori:'Barriera',incidente:'Incidente'};
 if(impacts[k]){
  stage.effects.burst(k);audio.fx('bump');stage.shake=stage.effects.reduced?0:value?.graze?.18:.66;$('#crash').classList.add('hit');setTimeout(()=>$('#crash').classList.remove('hit'),140);
  if(config.sound&&phone&&navigator.userActivation?.hasBeenActive)navigator.vibrate?.(35);
  if(value?.lossCents&&!coach){resetReward();reward('',-value.lossCents)}
  const damage=value?.loss?' −'+value.loss+'%':''
  const delay=!sprint&&value?.delay?' · −'+value.delay+' s':''
  flash((ride.maxi?.lossAt===ride.seconds?'Maxi perso · ':'')+(value?.graze?'Contatto':impacts[k])+damage+delay,1120,'alert')
 }
}
function ratingDetail(r){
 if(r.bundle){
  const b=r.bundle;
  return '<div class="tempReport">'+b.grades.map((g,i)=>'<b class="'+(g>=HOT_QUALITY?'hot':'')+'">'+'•ABC'[b.order[i]]+' '+g+'%</b>').join('')+'</div>'+
   '<div class="starTip">'+b.hot+'/3 calde · da 85%</div>'
 }
 if(r.done<3)return '';
 const hits=r.ratedHits()
 const saved=hits<r.crashes?'<div class="starTip">Richiesta riuscita · 1 urto perdonato</div>':''
 if(r.stars===3)return saved;
 const goal=r.stars===1?[r.pts<216&&'72% qualità',hits>2&&'max 2 urti'].filter(Boolean).join(' · '):[
  r.pts<273&&'91% qualità',hits>1&&'max 1 urto',!r.jobsWon&&'1 richiesta'
 ].filter(Boolean).join(' · ');
 return saved+'<div class="starTip">Per '+(r.stars+1)+' ★ · '+goal+'</div>'
}
function stars(n){return '★'.repeat(n)+'<i aria-hidden="true" class="empty">'+'★'.repeat(3-n)+'</i>'}
function btn(act,label,i,cl='disc'){return '<button class="'+cl+'" aria-label="'+label+'" data-act="'+act+'">'+icon(i)+(cl==='primary'?label:'')+'</button>'}
function row(act,label,i,x=''){return '<button class="row" data-act="'+act+'">'+icon(i)+'<span>'+label+'</span>'+x+'</button>'}
const mapTag='<canvas id="atlas"></canvas>';
function controlsHelp(touch){
 const sections=[
  [config.oneHand?'gesture':'wheel',config.oneHand?'Una mano':'Due pollici',[
   ['straight','Gas', config.oneHand?'Sul giallo sterza ↔ e frena ↓. Puoi anche toccare il rosso.':'Tieni il giallo. Scorri sul rosso per frenare.'],
   [config.oneHand?'gesture':'left','Sterzo', config.oneHand?'Sul giallo scorri di lato e torna al centro. Più ti allontani, più sterzi.':'Tocca per schivare, tieni per girare. Scorri fra le frecce per dosare.'],
   ['bolt','Turbo', 'Scorri in su sul gas o tocca il fulmine. Frena per interromperlo.'],
   ['cam','Visuale','Trascina il paesaggio per guardarti intorno. Cambia altezza in Opzioni.']
  ]],
  ['engine','Tastiera',[
   ['wheel','Frecce o WASD','Spazio frena. Maiusc attiva il turbo.'],
   ['uturn','U inverte','M apre la mappa, C cambia visuale ed Esc mette in pausa.']
  ]],
  ['map','Scegli la tua strada',[
   ['gps','Radar','Due dita per lo zoom. Tocca per fissare una tappa. Puoi spegnere il GPS.'],
   ['uturn','Inversione','Rallenta fino a fermarti per invertire.'],
   ['brake','Buche','Schivale di lato per il bonus. Se non hai spazio, passaci sopra a '+POTHOLE_KMH+' km/h o meno. Con pneumatici migliorati il limite sale fino a 42 km/h.'],
   ['turnR','Curve','Il numero arancione è la velocità consigliata. Sul bagnato frena prima.'],
   ['teleport','Giro libero','Tocca una strada e scegli GPS o teletrasporto. Per sfidarti tocca il cronometro a oltre 80 m.'],
   ['swap','Doppia consegna','Tocca il 2 sulla mappa per scegliere chi servire prima.']
  ]],
  ['box','Consegne e mance',[
   ['home','Fermati al segnaposto rosso','Entro 13 m. Mira al cerchio piccolo per uno stop preciso.'],
   ['pin','P blu gratis','La barra a terra indica dove ti fermerai se freni ora. Verde nella zona di consegna, quattro angoli verdi nella P. A piedi perdi tempo e calore. Nei turni di zona, segnala l’abusivo alla pattuglia per avere la sosta libera al prossimo turno qui.'],
   ['car','Strisce e semafori','Dai la precedenza per recuperare turbo e bonus. Se urti un pedone, fermati subito per aiutarlo. Se scappi rischi di perdere il turno e 5 €. Al rosso rischi 2,50 € e il turbo. Il rischio sale a ogni infrazione. In giro libero non spendi soldi.'],
   ['spanner','Gomma sgonfia','Buche prese da 54 km/h in su e soste incustodite possono danneggiare la gomma. Da fermo, tieni il freno per '+brakeTime+'. La riparazione costa '+REPAIR_SECONDS+' s di turno. Fuori turno puoi pagare '+euro(SERVICE_COST)+' in officina.'],
   ['car','Ambulanza','Accosta sul lato indicato, o rallenta se sei già al bordo. Lasciarla passare ricarica il turbo.'],
   ['trophy','Recupero stelle','Se soddisfi almeno una richiesta, per le stelle non conta un urto lieve contro una buca o un bordo. I danni alla pizza restano.'],
   ['clock','Calda da 85%','Urti e ritardo rovinano la pizza. Le richieste dei clienti sono facoltative.'],
   ['box','Fine turno','Paga e mancia sono subito tue. I premi di guida e i ritiri extra arrivano alla terza pizza. Sotto il 50% perdi il premio del cliente e la paga si riduce fino a zero al 20%.'],
   ['clock','Tre al volo','Dopo tre consegne puoi scegliere l’ordine in mappa. Il tempo è unico. Ogni scatola assorbe metà del danno per quella sotto.'],
   ['rain','Pioggia','+1 € per pizza calda. Tutorial sul Lungomare e Sprint restano asciutti.']
  ]],
  ['bolt','Serie e sorpassi',[
   ['engine','Scia','Scia dorata? Supera sul lato libero e dai gas per lo slancio.'],
   ['pin','Arrivo','La barra sulla strada stima dove ti fermerai. Verde se centri la P gratuita o, dove manca, il bersaglio.'],
   ['slice','Tre spicchi','Raccoglili in fila per caricare il turbo e incassare 1 € durante le consegne.'],
   ['brake','Staccata','Frena mentre entri in curva. Raddrizza e dai gas per una spinta in uscita.'],
   ['box','Manovre','Il premio arriva a 4 € per tratta. Un urto te ne costa un quarto.'],
   ['bolt','Ritiri','Scegli se deviare per l’extra. Il tempo è una stima del costo. In collina rallenta a 25 km/h sul sacchetto.'],
   ['bolt','Serie','Concatena schivate, pieghe e sorpassi per ricaricare il turbo. Due secondi contromano interrompono la serie.'],
   ['brake','Semaforo rosso','Fermati in coda o 3–10 m prima delle strisce. Incassi il bonus e il tempo si ferma fino al verde.']
  ]]
 ];
 if(!touch)[sections[0],sections[1]]=[sections[1],sections[0]];
 return '<div class="guide">'+sections.map(([key,title,lines],index)=>
  '<details name="help"'+(index?'':' open')+'><summary>'+icon(key)+title+'</summary>'+
  lines.map(([symbol,name,tip])=>'<div>'+icon(symbol)+'<span><b>'+name+'</b>'+tip+'</span></div>').join('')+
  '</details>').join('')+'</div>'
}
function pairText(duo){
 const leg=q=>metric(q.metres)+' · +'+euro(q.prize);
 return leg(duo.current)+' ⇄ '+leg(duo.other)
}
function refreshPrices(){
 if(modal!=='garage'||!sync())return false;
 openPanel('garage');
 $('#heading').textContent='Prezzi aggiornati';
 return true
}
function settingsPanel(){
 const toggle=(act,label,art,checked)=>'<button class="row" data-act="'+act+'" aria-pressed="'+!!checked+'">'+icon(art)+'<span>'+label+'</span><i class="toggle"></i></button>'
 const change=(act,label,art,value)=>row(act,label,art,'<b>'+value+icon('swap')+'</b>')
 return '<div class="settingGroup">'+
  toggle('leftHand','Gas a sinistra','swap',config.leftHand)+
  toggle('bigKeys','Tasti grandi','enlarge',config.bigKeys)+
  toggle('oneHand','Una mano · ↔ sterza ↓ frena','gesture',config.oneHand)+
  toggle('assist','Stabilizza lo sterzo','wheel',config.assist)+
  row('help','Comandi','help',icon('right'))+'</div>'+
  '<div class="settingGroup">'+
  change('cam','Visuale','cam',config.far?'Alta':'Vicina')+
  (cup||ride.night||mission?'':change('light','Luce',stage.dusk?'moon':'sun',stage.dusk?'Tramonto':'Giorno'))+
  (canSetRain()?toggle('rain',free?'Pioggia':'Pioggia · +1 € a pizza calda','rain',ride.wet):'')+'</div>'+
  '<div class="settingGroup">'+toggle('audioSetting','Audio',config.sound?'sound':'mute',config.sound)+
  toggle('music','Musica','music',config.music)+'</div>'+
  (state==='home'&&config.story.seen?row('archive','Rivedi scene','film',icon('right')):'')+
  (offlineLabel()?row('offline',offlineLabel(),'box',icon('right')):'')+
  '<div class="settingFoot">'+(config.school<9?'<button data-act="skip">Termina tutorial</button>':state==='home'?'<button data-act="learn">Ripeti tutorial</button>':'')+
  '<button data-act="about">Mappa e crediti</button></div>'+
  '<button class="forgetLink" data-act="resetScope">Azzera progressi</button>'
}
function openPanel(mode){
 if(state==='ride'&&ride.road?.chase&&!ride.finished&&['gps','explore','look','album','garage'].includes(mode))return
 if(mode==='gps'&&ride.free&&state==='ride')mode='explore';
 if(mode==='zones'&&state==='home'&&!modal){
  showChallenges=false;
  zoneSelection={shop,zone,orders,free,origin}
 }
 if(mode==='garage'||mode==='zones'){sync();album.count()}
 if(mode==='album'&&modal!=='sight'&&modal!=='album')albumReturn=modal;
 if(mode==='garage'&&modal!=='garage'&&modal!=='testRoad'&&modal!=='styling')returnTo=modal;
 if(mode==='gps'&&modal!=='gps')view=null;
 const inSettings=modal==='options'&&mode==='options'
 const scroll=inSettings?$('#card').scrollTop:0
 const focus=inSettings?document.activeElement?.dataset.act:null
 resetKeys();audio.motor(0,false,false);modal=mode;
 $('#saveWarning').hidden=!unsaved||!canWarn(mode)
 const title=$('#heading'),body=$('#body'),card=$('#card');
 $('#panel').hidden=false;card.scrollTop=0;card.className='';
 $('[data-act=close]').hidden=false;let content='';
 if(mode==='customers'){
  title.textContent='Clienti fissi · '+config.story.regulars.filter(Boolean).length+'/7'
  card.className='storyCard customersCard'
  body.innerHTML=customers(config.story)
  return
 }
 if(mode==='counter'){
  title.textContent='Le sei e dieci'
  card.className='storyCard'
  body.innerHTML='<p class="center">'+(config.story.owned===1?'Gio · Molo Manfredi':'Vera · Teatro Verdi')+
    '</p><p class="center">Inizia un turno dal tuo forno.<br>+1 € per pizza calda</p>'+
    '<div class="end"><button data-act="closeCounter">Resta in giro</button><button class="primary" data-act="bake">Al banco</button></div>'
  return
 }
 if(mode==='kitchen'){
  title.textContent='Al banco';card.className='kitchenCard';return
 }
 if(mode==='film'){
  title.textContent='Le sei e dieci'
  card.className='cinemaCard'
  return
 }
 if(['story','archive','contract'].includes(mode)){
  card.className='storyCard'+(mode==='story'&&page===CHAPTERS?' epilogue':'')
  title.textContent=mode==='archive'?'Rivedi scene':mode==='contract'?'Contratto':'Le sei e dieci'
  body.innerHTML=mode==='archive'?archive(config):mode==='contract'?contract(config):hub(config,page)
  return
 }
 if(mission&&(mode==='finish'||mode==='timeout')){
  title.textContent=mode==='timeout'?'Tempo scaduto':report?.advanced?'Capitolo chiuso':'Turno concluso'
  card.className='storyCard resultsCard'
  body.innerHTML=resultPanel(config,mission,ride,report,serviceWheel()+(ride.done||ride.money||ride.road?.fines?account():''))
  return
 }
 if(mode==='styling'){
  card.className='atelier';title.textContent=bikes[config.bike].name
  document.body.classList.add('styling')
  workshop??=new Workshop(stage)
  workshop.open(body,config,cupCount(config),reserve(config),()=>audio.fx('tap'))
  workshop.render()
  return
 }
 if(mode==='arrest'){
  title.textContent='Carcere di Fuorni'
  card.className='custodyCard'
  $('[data-act=close]').hidden=true
  const bill=free||!ride.done&&!ride.road.arrest&&!ride.road.fines&&!ride.money?'':'<details class="receipt"><summary>Scontrino<span>Netto '+euro(ride.money-ride.pending)+'</span></summary>'+account()+'</details>'
  body.innerHTML='<div class="custody" aria-hidden="true"><i></i></div><div class="outcome"><p class="center">Fuga dopo l’investimento'+(ride.road.arrest?' · −'+euro(ride.road.arrest):'')+'<br>Fermati subito per prestare soccorso.</p>'+
   bill+'</div><div class="end">'+btn('home','Menu','home')+
   (free?btn('fuorni','Riparti da Fuorni','play','primary'):btn('restart','Riprova','restart','primary'))+'</div>'
  return
 }
 if(mode==='explore'){
  title.textContent='Giro libero';card.className='tour';
  const p=points[zone],e=p.out.find(link=>link.r[3])||p.out[0];
  tour.open(body,state==='ride',pinOn(e,0));return
 }
 if(mode==='cup'||mode==='event'){
  title.textContent=mode==='cup'?'Coppa di Salerno':zones[cupZone][0];
  card.className='tournament';
  body.innerHTML=mode==='cup'?trophyShelf(config):preview(config,cupZone);return
 }
 if(mode==='planner'){
  title.textContent='Tre al volo';card.className='planner';planner.show(body);return
 }
 if(mode==='daily'){
  title.textContent='Sprint di oggi';card.className='challenge';
  const event=dailyChallenge(net,places),record=readRecord(event.key,undefined,openClass);
  const classes=['Di serie','Open'].map((name,i)=>'<button data-act="category" data-id="'+i+'" class="'+(openClass===!!i?'selected':'')+'" aria-pressed="'+(openClass===!!i)+'">'+name+'</button>');
  content='<div class="switches">'+classes.join('')+'</div><p class="center">'+
   (openClass?bikes[config.bike].name+' · La tua officina':'Pomodoro · Senza potenziamenti')+'</p>'+
   '<div class="chrono">'+icon('clock')+(record?clock(record.time):'3 × 85%')+'</div>'+
   '<p class="center" id="dayShop"></p><p class="center">Tre pizze calde, nel minor tempo.</p>'+podium(event)+
   (record?row('ghost','Il tuo fantasma','clock',icon(config.ghost?'on':'off')):'')+
   '<div class="end">'+btn('zones','Mappa','map')+btn('race','Parti','play','primary')+'</div>';
  body.innerHTML=content;$('#dayShop').textContent=places[event.shop][0];return
 }else if(mode==='album'){
  title.textContent='Cartoline · '+album.progress;card.className='album';
  content=(state!=='ride'||free?photoAlbum(config):'')+album.list(state==='ride'?ride:origin||points[zone])
 }else if(mode==='sight'){
  title.textContent=sights[sightId].name;card.className='sight';
  content=album.detail(sightId,state==='ride')
 }else if(mode==='zones'){
  title.textContent='Salerno';card.className=showChallenges?'mapcard specials':'mapcard';
  const page=showChallenges?'challenges':shop>=0?'shops':'career';
  const tabs=[['career','Turni'],['challenges','Sfide'],['shops','Pizzerie'],['free','Libero']];
  content=(showChallenges?'':mapTag)+'<div class="switches">'+tabs.map(([id,text])=>
   '<button data-act="'+id+'"'+(id===page?' class="selected" aria-current="page"':'')+'>'+text+'</button>'
  ).join('')+'</div><div id="list"></div>'
 }else if(mode==='gps'){
  title.textContent=ride.waypoint?'Tappa intermedia':'Destinazione';
  card.className='gpscard';
  content=mapTag+'<p>'+(ride.canSwap()?pairText(ride.duo):'Tocca per aggiungere una tappa.')+'</p><div class="maptools"><button data-act="zoomout" aria-label="Allontana">−</button><button data-act="zoomin" aria-label="Avvicina">+</button><button data-act="center" aria-label="Centra">'+icon('gps')+'</button><button data-act="route" class="'+(config.guide?'selected':'')+'">GPS '+(config.guide?'✓':'off')+'</button>'+(ride.waypoint?'<button data-act="direct" aria-label="Togli tappa">'+icon('close')+' Tappa</button>':'')+'</div><div class="row">'+icon('pin')+'<span id="here"></span><b>'+metric(ride.left)+'</b></div><div class="end">'+(ride.canSwap()?btn('swap','Inverti ordine','swap'):'')+btn('close','Riprendi','play','primary')+'</div>'
 }else if(mode==='garage'){
  title.textContent='Officina';card.className='garage';
  content=serviceWheel()+garage(config,bikeTab,stock()&&!ride.finished,proTab?projectList(config,department,state==='home'||ride.finished):'')+(bikeTab||proTab?'':rackOption())
 }else if(mode==='testRoad'){
  title.textContent=zones[selectedTest.zone][0]
  content=previewTest(config,selectedTest)
 }else if(mode==='resetScope'){
  title.textContent='Azzera progressi'
  sync()
  content=(config.story.seen?row('resetStory','Solo la storia','restart',icon('right')):'')+
   row('resetAll','Tutti i progressi','restart',icon('right'))+
   '<p class="center">Audio, comandi e copia offline restano su questo dispositivo.</p>'
 }else if(mode==='resetStory'||mode==='resetAll'){
  const all=mode==='resetAll'
  title.textContent=all?'Azzerare tutto?':'Ricominciare la storia?'
  content='<p class="resetText">'+(all?'Perderai '+euro(config.bank)+', scooter, personalizzazioni, potenziamenti, cartoline, storia, record e percorsi salvati.':'Perderai capitoli, scelte, scene, bandiere della storia e forno. Conservi il saldo attuale, gli scooter, gli altri premi e i record.')+
   (state==='ride'?' Il turno verrà interrotto.':'')+' Non puoi annullare questa operazione.</p>'+
   '<div class="resetButtons"><button data-act="cancelReset">Annulla</button><button data-act="confirmReset">'+(all?'Azzera tutto':'Azzera storia')+'</button></div><p role="alert" id="resetError"></p>'
 }else if(mode==='options'){
  title.textContent='Opzioni';
  card.className='settingsCard'
  content=settingsPanel()
 }else if(mode==='help'){
  title.textContent='Comandi';
  content=controlsHelp(phone)
 }else if(mode==='about'){
  title.textContent='Mappa e crediti';
  content='<div class="about">© <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>. Dati del 29 dicembre 2026 via Geofabrik. <a download href="salerno.json">Mappa adattata</a> distribuita con licenza <a target="_blank" rel="noopener" href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a>.<p>Il gioco segue la rete percorribile del comune di Salerno. Edifici, traffico e percorsi sono adattati al gioco. Ordini, clienti e incontri coi parcheggiatori sono di fantasia. Le pizzerie sono punti sulla mappa e non sono affiliate al gioco. Non usare per la navigazione.</p>Rilievo ricampionato e filtrato da Tarquini S., I. Isola, M. Favalli, A. Battistini, G. Dotta (2023). <a target="_blank" rel="noopener" href="https://doi.org/10.13127/tinitaly/1.1">TINITALY 1.1</a>, INGV. <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.<p><a target="_blank" href="./three-LICENSE.txt">Three.js</a> · '+['Lobster','Racing Sans One','Barlow Condensed','Nunito Sans'].map(n=>'<a target="_blank" href="./'+n.replaceAll(' ','-').toLowerCase()+'-LICENSE.txt">'+n+'</a>').join(' · ')+'</p></div>'
 }else if(mode==='pause'){
  title.textContent='Pausa';card.className='pauseCard';
  content='<div class="row">'+icon('map')+'<span>'+safeRound()+'</span><b>'+(free?metric(ride.odometer):euro(ride.money))+'</b></div>'+
   (repairInProgress()?'<p class="center">Se abbandoni ora perdi la riparazione.</p>':'')+
   (ride.road?.chase?'<p class="center">'+(ride.road.chase.phase==='aid'?'Frena per soccorrere il pedone.':'Intervento in corso')+'</p>':free?tourToggles()+row('gps','Mappa e teletrasporto','map')+row('photo','Scatta una foto','cam')+(trial?row('cancelTrack','Ferma cronometro','clock'):''):'')+
   (mission?'<div class="orderInfo"><b>'+mission.label+'</b> '+(mission.stat?taskStatus(mission,ride).progress:'')+(mission.extraSeconds?'<p>Al banco · +'+mission.extraSeconds+' s a sosta</p>':'')+'</div>':'')+
   (cup?'<div class="orderInfo"><b>'+(ride.exam?'Collaudo · Oro entro '+clock(cup.gold).split(',')[0]:'Coppa di Salerno')+'</b><p>'+cup.label+' · '+obiettivo(ride)+'/'+cup.target+'</p></div>':ride.job?'<div class="orderInfo"><b>'+ride.customer.order+' · '+ride.customer.name+'</b><p>'+ride.job.help+' +'+euro(ride.job.prize)+'</p></div>':'')+
   (sprint?.best||pace?.best||trial?.best?row('ghost','Il tuo fantasma','clock',icon(config.ghost?'on':'off')):'')+(free?'':account()+'<p class="center">Calda da '+HOT_QUALITY+'% · +'+euro(HOT_BONUS)+(mission?'':cup?ride.exam?'<br>'+ride.exam.help:'':sprint?'<br>Record con tre pizze calde':ride.bundle?'<br>'+batchOrder(ride.bundle)+' · '+ride.bundle.hot+'/3 calde<br>Un solo tempo. La scatola sotto prende metà danni.<br>★★ due calde · ★★★ tre calde':'<br>★★ 72%, max 2 urti · ★★★ 91%, max 1 urto e 1 richiesta<br>La prima richiesta compensa 1 buca o bordo')+'</p>')+(!inWorkshop()||ride.road?.chase?'':row('garage','Officina','spanner','<b>'+euro(config.bank)+'</b>'))+ (ride.road?.chase?'':row('album','Cartoline','picture','<b>'+album.progress+'</b>'))+row('options','Opzioni e comandi','settings')+row('restart','Ricomincia','restart')+
   '<div class="end">'+btn('home','Menu','home')+btn('close','Riprendi','play','primary')+'</div>'
 }else{
  const won=mode==='finish';card.className='resultsCard';
  title.textContent=won?ride.exam?grade===2?'Oro!':grade?'Superato!':'Riprova':cup?obiettivo(ride)===cup.target?'Coppa vinta!':'Prova conclusa':sprint?(sprint.hot===3?'Tre calde!':'Sprint finito'):ride.bundle?(ride.bundle.hot===3?'Tre calde!':'Tre al volo'):'Turno finito!':'Tempo scaduto';
  $('[data-act=close]').hidden=true;
  // The result and the optional next step are independent columns in
  // landscape. A new scooter and a suggested activity never compete.
  const record=!cup&&!sprint&&!result?.newBest&&config.best[recordId()]
 const bill=ride.done||ride.money||ride.fees||ride.road?.fines||ride.maxi&&!cup
  const regular=won&&!ride.bundle&&!sprint&&!cup
  const pro=regular&&config.tune.every(n=>n===3)&&config.pro.some(n=>n<3)
  const suggest=regular&&!result?.bike&&config.deliveries>=3&&config.deliveries<9&&!pro
  const action=row(pro?'tests':'garage',(pro?'Collaudi':'Officina')+
   '<small>Saldo '+euro(config.bank)+'</small>','spanner',icon('right'))
  const note=ride.exam?testReport(config,ride,grade):cup?award(config,ride,firstCup,betterCup):sprint?dayScore():ratingDetail(ride)
  content='<div class="scoreSide">'+(won&&!cup&&!sprint?'<div class="star">'+stars(ride.stars)+'</div>':'')+
   '<div class="amount">'+euro(ride.money-ride.pending)+'</div><p class="center">'+safeRound()+' · '+(won?'':ride.done+'/3 · ')+metric(ride.odometer)+'</p>'+
   summary(config,ride,result)+note+'</div>'+
   '<div class="walletSide">'+serviceWheel()+(bill?'<details class="receipt"'+(!won?' open':'')+'><summary>Scontrino'+(record?'<span>Record '+euro(record)+'</span>':'')+'</summary>'+
    account()+'</details>':'')+(suggest?batchEntry(config):'')+(ride.exam?'':action)+'</div>'+
   '<div class="end">'+btn('home','Menu','home')+(cup?btn('restart','Riprova','restart')+(ride.exam?btn('tests','Collaudi','spanner','primary'):btn('cup','Coppa','trophy','primary')):ride.bundle?btn('restart','Riprova','restart')+btn('planAgain',won?'Altra zona':'Riorganizza','map','primary'):won?btn('restart','Riprova','restart')+(sprint?btn('opposite',sprint.open?'Di serie':'Open','swap','primary'):btn('next',shop>=0?'Nuovi ordini':'Avanti · '+zones[(zone+1)%zones.length][0].replace(' storico','').replace('Stadio ',''),nextSky()==='rain'?'rain':nextSky()==='dusk'?'sunset':'play','primary')):btn('restart','Riprova','restart','primary'))+'</div>'
 }
 body.innerHTML=content;
 if(inSettings){
  card.scrollTop=scroll
  if(focus)body.querySelector('[data-act="'+focus+'"]')?.focus({preventScroll:true})
 }
 if(mode==='pause'&&free)updateToggles(body,{...config,tourTraffic:ride.tourTraffic});
 if(mode==='finish'&&shop<0&&!ride.bundle&&!cup&&!sprint){
  const weather=nextSky()==='rain'?', pioggia':nextSky()==='dusk'?', tramonto':'';
  $('[data-act=next]').setAttribute('aria-label','Avanti · '+zones[(zone+1)%zones.length][0]+weather)
 }
 if(mode==='sight')$('#sightStreet').textContent=sights[sightId].street;
 if(mode==='gps')$('#here').textContent=(ride.waypoint?ride.waypoint.out[0]?.r[0]:ride.address)||'Salerno';
 if(mode==='zones')zoneList();
 if(mode==='gps'||mode==='zones')paintAtlas()
}
function zoneList(){
 const list=$('#list');
 if(showChallenges){
  const unlock=config.deliveries<3?'<p class="nextShift">'+icon('moon')+'<span>Notte e Tre al volo</span><b>'+config.deliveries+'/3 consegne</b></p>':'';
  list.innerHTML=dayEntry()+entry(config)+batchEntry(config)+(unlock||
   row('night','Turno di notte<small>Ruggi · Pattuglia · Fuorni</small>','moon','<b>'+stars(config.stars.notte||0)+'</b>'));
  return
 }
 if(shop>=0){
  list.innerHTML=rackOption()+'<p>Tre consegne · Stelle per qualità media, guida e richieste dei clienti.</p>'+places.map(([label],i)=>
   '<button data-act="shop" data-id="'+i+'" class="row '+(i===shop?'selected':'')+'">'+icon('pin')+'<span></span><b>'+((config.stars['p'+i]||0)?stars(config.stars['p'+i]):'')+'</b></button>'
  ).join('');
  all('#list [data-act=shop] span').forEach((el,i)=>el.textContent=places[i][0]);return
 }
 const lessons=config.school<9
 const shifts=zones.map((_,i)=>previewShift(net,i,lessons&&i===0?0:config.wins[i]||0,!lessons))
 zoneStarts=shifts.map(s=>s.origin)
 list.innerHTML=(config.deliveries>=3?rackOption():'')+zones.map(([label],i)=>{
  const shift=shifts[i],detail=shift.table?'Tavolata · 2 tappe':!lessons&&(config.patrolled&(1<<i))?'Sosta libera':'';
  const length=shift.length?'<small>≈'+metric(Math.round(shift.length/50)*50)+'</small>':'';
  return '<button data-act="zone" data-id="'+i+'" class="row '+(zone===i?'selected':'')+'"><span>'+(i+1)+' · '+label+
   (detail?'<small>'+detail+'</small>':'')+'</span>'+length+'<b>'+stars(config.stars[i]||0)+'</b></button>'
 }).join('');
}
function paintAtlas(){
 if(!modal)return;
 if(modal==='explore'){tour.resize();return}
 if(modal==='planner'){planner.paint();return}
 let c=$('#atlas');if(!c)return;
 c.cancelGesture?.();
 c.width=c.clientWidth*2;c.height=c.clientHeight*2;
 drawMap(c,data,ride,{...cartography,gps:config.guide,view,atlas:modal==='zones',full:shop>=0,places:shop>=0?places:null,points:zoneStarts,id:zone,origin:shop>=0?places[shop][1]:null});
 if(modal==='gps'){
  c.cancelGesture=mapGestures(c,next=>{
   view=next;
   drawMap(c,data,ride,{...cartography,gps:config.guide,view})
  },e=>{
   let b=c.getBoundingClientRect();
   let [x,z]=c.project((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);
   if(ride.duo?.alt&&dist({x,z},ride.duo.alt)*c.view.scale*b.width/c.width<=21){
    if(!ride.canSwap())return;
    ride.swapDoors();view=null;minimapAt=-200;openPanel('gps');return
   }
   const p=net.near([x,z]);ride.via(p);config.guide=true;save();view=null;openPanel('gps')
  })
 }
 if(modal==='zones')c.onclick=e=>{
  let b=c.getBoundingClientRect(),[x,z]=c.project((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);
  if(shop>=0){
   let p={x,z};shop=places.indexOf(places.reduce((a,b)=>dist(p,a[1])<dist(p,b[1])?a:b));
   let sel=all('#list [data-act=shop]');sel.forEach((v,i)=>v.classList.toggle('selected',i===shop));sel[shop].scrollIntoView({block:'center'});paintAtlas();return
  }
  const p={x,z},hit=c.hits.reduce((a,b)=>dist(p,a)<dist(p,b)?a:b);
  const units=c.project(1,.5)[0]-c.project(0,.5)[0];
  if(dist(p,hit)*b.width/units<=23){
   zone=c.hits.indexOf(hit);origin=null;start()
  }
 }
}
function close(){
 if(modal==='kitchen'){
  bench=null
  if(state==='ride')show('ride')
  else openPanel(fromCustomers?'customers':'story')
  return
 }
 if(modal==='customers'){openPanel('story');return}
 if(modal==='film'){film.command('exit');return}
 if(modal==='archive'){openPanel(fromArchive);return}
 if(modal==='contract'){openPanel('story');return}
 if(mission&&['finish','timeout','arrest'].includes(modal)){const {local,own}=mission;backHome();if(local)openPanel('customers');else readChapter(own?CHAPTERS:page);return}
 if(modal==='resetStory'||modal==='resetAll'){openPanel('resetScope');return}
 if(modal==='resetScope'){openPanel('options');return}
 if(modal==='styling'){
  document.body.classList.remove('styling')
  equip();stage.render(0,state==='home');openPanel('garage');return
 }
 if(modal==='testRoad'){openPanel('garage');return}
 if(modal==='event'){openPanel('cup');return}
 if(modal==='cup'){openPanel(cupBack);return}
 if(modal==='planner'){openPanel(planReturn);return}
 if(modal==='look'){
  look.close();document.body.classList.remove('lookMode');
  stage.render(0,false);show('ride');return
 }
 if(modal==='sight'){openPanel('album');return}
 if(modal==='album'&&albumReturn){openPanel(albumReturn);return}
 if(modal==='garage'&&ride.exam&&ride.finished&&state==='ride'){backHome();return}
 if(modal==='garage'&&returnTo){openPanel(returnTo);return}
 if(zoneSelection&&(modal==='daily'||modal==='explore')){openPanel('zones');return}
 if(modal==='zones'&&zoneSelection){
  ;({shop,zone,orders,free,origin}=zoneSelection)
  zoneSelection=null
 }
 if(modal==='finish'||modal==='timeout'||modal==='arrest'){backHome();return}
 if(modal==='help'){openPanel('options');return}
 if((modal==='options'||modal==='about')&&state==='ride'){openPanel('pause');return}
 show(state)
}
function camera(){
 config.far=!config.far;stage.far=config.far;save();if(modal==='options')openPanel('options')
}
document.addEventListener('click',async e=>{
 if(modal==='kitchen'){
  const action=e.target.closest('button[data-kitchen]')?.dataset.kitchen
  if(action==='action'){bench.action();return}
  if(action==='skip'){bench.start(0);return}
 }
 if(modal==='film'){
  const key=e.target.closest('button[data-film]')?.dataset.film
  if(key){audio.fx('tap');film.command(key)}
  else if(e.target.closest('#body')&&!film.choosing&&!e.target.closest('.movieTop'))film.command('next')
  return
 }
 const item=e.target.closest('button[data-tour]');
 if(item&&!item.disabled){
  audio.enable();audio.fx('tap');
  if(modal==='explore')tour.action(item.dataset.tour,Number(item.dataset.id));
  else if(modal==='pause'&&free){toggleTour(item.dataset.tour);updateToggles($('#body'),{...config,tourTraffic:ride.tourTraffic})}
  return
 }
 const el=e.target.closest('button[data-act]');if(!el||state==='loading')return;
 let a=el.dataset.act;
 if(a==='sound'||a==='audioSetting'){
  config.sound=audio.on=!audio.on;save();soundIcons();audio.mix();audio.enable();audio.fx('tap');if(modal==='options')openPanel('options');return
 }
 audio.enable();audio.fx('tap');
 if(storyAction(a,Number(el.dataset.id)))return
 switch(a){
  case 'retrySave':
   if(save())audio.fx('bonus')
   else el.textContent='Ancora non salvato · Riprova'
   break
  case 'resetScope':if(modal==='options')openPanel(a);break
  case 'resetStory':case 'resetAll':if(modal==='resetScope')openPanel(a);break
  case 'cancelReset':openPanel('options');break
  case 'confirmReset':
   if(modal==='resetStory'||modal==='resetAll'){
    if((modal==='resetAll'||!unsaved||save())&&resetProgress(modal==='resetStory'?'story':'all')){
     el.disabled=true;location.reload()
    }else $('#resetError').textContent='Salvataggio non disponibile. Riprova.'
   }
   break
  case 'styling':
   if(modal==='garage'&&inWorkshop()){sync();openPanel('styling')}
   break
  case 'applyStyle':
   if(modal==='styling'){
    sync()
    config.styles[workshop.id]=workshop.draft.slice()
    config.livery=false
    save();audio.fx('bonus');close()
   }
   break
  case 'night':
   if(modal==='zones'&&config.deliveries>=3){
    zone=4;free=false;shop=-1;origin=null;
    start(false,'dusk',null,null,null,true)
   }
   break;
  case 'reply':{
   if(!ride.hold||!replies||modal)break;
   $('#cameo strong').textContent='«'+replies[Number(el.dataset.id)][1]+'»';
   $('#cameo div').innerHTML='<button data-act="skipDrop">Avanti</button>';
   const duration=$('#cameo strong').textContent.length/15
   replies=null;ride.hold=Math.max(3.4,duration+1.25)
   ride.guestCue={start:ride.hold,duration,reply:true}
   audio.fx('bonus');break
  }
  case 'cup':
   if(['zones','finish','timeout'].includes(modal)){sync();cupBack=modal;openPanel('cup')}
   break;
  case 'shelf':if(modal==='event')openPanel('cup');break;
  case 'event':
   if(modal!=='cup')break;
   sync();cupZone=Number(el.dataset.id);
   if(!config.wins[cupZone]&&!hasPass(config,cupZone)){
    zone=cupZone;shop=-1;free=false;origin=null;start();break
   }
   openPanel('event');break;
  case 'enroll':
   if(modal!=='event')break;
   sync();
   if(register(config,cupZone)){
    save();
    if(hasPass(config,cupZone)){
     zone=cupZone;shop=-1;free=false;origin=null;
     start(false,prove[zone].sky,null,null,prove[zone]);break
    }
   }
   openPanel('event');break;
  case 'livery':
   if(modal==='cup'&&cupCount(config)===7){
    config.livery=!config.livery;save();equip();stage.render(0,state==='home');openPanel('cup')
   }
   break;
  case 'bundle':case 'planAgain':{
   if(config.deliveries<3||!['zones','finish','timeout'].includes(modal))break;
   planReturn=modal;
   const retry=a==='planAgain'&&modal==='timeout';
   const district=a==='planAgain'&&!retry?(zone+1)%zones.length:zone;
   if(planner.open(district,config,retry?activePlan:null,retry?ride.bundle.order:null))openPanel('planner');
   break
  }
  case 'district':{
   if(modal!=='planner')break;
   const i=(planner.plan.zone+Number(el.dataset.id)+zones.length)%zones.length;
   if(planner.open(i,config))openPanel('planner');
   break
  }
  case 'moreOrders':{
   if(modal!=='planner')break;
   planner.expanded=!planner.expanded;
   if(!planner.expanded&&planner.choice!==planner.express)planner.choose(0);
   else planner.update();
   break
  }
  case 'choose':if(modal==='planner')planner.choose(Number(el.dataset.id));break;
  case 'launch':{
   if(modal!=='planner')break;
   const shipment=planner.select();
   if(!shipment)break;
   zone=shipment.zone;shop=-1;free=false;origin=null;
   start(false,'',planner.plan,shipment);break
  }
  case 'again':
   if(!modal&&free&&retryRun)startTrack(retryRun.from,retryRun.to,retryRun);
   break;
  case 'cancelTrack':ride.via(null);cancelTrack();show('ride');break;
  case 'photo':openLook(null);break;
  case 'listen':
   if(look.atOven&&free&&!trial&&!ride.road?.chase&&config.story.owned){page=CHAPTERS;openPanel('counter')}
   else if(stage.nearGroup)openLook(stage.nearGroup)
   break
  case 'sight':sightId=Number(el.dataset.id);openPanel('sight');break;
  case 'viewpoint':{
   const shot=SCATTI[Number(el.dataset.id)];
   if(modal!=='album'||!shot||state==='ride'&&!free)break;
   openPanel('explore');tour.select(roadPin(net,shot.x,shot.z),1.55);
   break
  }
  case 'visit':{
   const place=sights[sightId];
   if(state!=='ride'){
    // Start from a real neighbourhood and let the player ride to the view.
    if(!origin||dist(origin,place)<75){
     const starts=points.filter(p=>dist(p,place)>75);
     origin=starts.reduce((a,b)=>dist(a,place)<dist(b,place)?a:b)
    }
    const e=origin.out.find(link=>link.r[3])||origin.out[0];
    beginTour(pinOn(e,0))
   }
   cancelTrack();ride.via(place.node);if(free)config.tourGuide=true;else config.guide=true;save();show('ride');flash(place.name,1500,'good');break
  }
  case 'tests':
   if(!inWorkshop())break;
   if(modal!=='testRoad'){
    const open=projects.findIndex((_,i)=>canFit(config,i));
    department=(modal==='finish'||modal==='timeout')&&ride.exam?ride.exam.part:
     open>=0?open:Math.max(0,config.tune.findIndex((n,i)=>n===3&&config.pro[i]<3))
   }
   proTab=true;bikeTab=false;openPanel('garage');break;
  case 'project':
   if(modal==='garage'&&proTab&&projects[Number(el.dataset.id)]){
    department=Number(el.dataset.id);openPanel('garage')
   }
   break;
  case 'testRoad':{
   const t=tests[Number(el.dataset.id)]
   if(modal==='garage'&&proTab&&t?.part===department&&config.tune[department]===3&&(state==='home'||ride.finished)){
    selectedTest=t;openPanel('testRoad')
   }
   break
  }
  case 'runTest':
   if(modal==='testRoad'&&selectedTest&&(state==='home'||ride.finished)){
    sync()
    if(config.tune[selectedTest.part]!==3){openPanel('garage');break}
    zone=selectedTest.zone;shop=-1;free=false;origin=null
    start(false,selectedTest.sky,null,null,selectedTest)
   }
   break;
  case 'fit':
   if(modal==='garage'&&proTab&&!refreshPrices()&&fit(config,department)){
    save();equip();audio.fx('drop');openPanel('garage')
   }
   break;
  case 'pumpTyre':{
   if(!['finish','timeout','garage'].includes(modal)||state!=='home'&&!ride.finished)break
   sync()
   if(repairTyre(config,Number(el.dataset.id))){
    if(ride.road){ride.road.flat=false;ride.road.pump=0}
    save();audio.fx('soft')
   }
   openPanel(modal)
   break
  }
  case 'garage':case 'unlocked':case 'bikes':case 'parts':
   if(!inWorkshop())break;
   proTab=false;bikeTab=a==='bikes'||a==='unlocked';openPanel('garage');break;
  case 'rack':{
   if(!canHire(config))break;
   if(modal==='zones'){reserved=!reserved;openPanel(modal);break}
   if(modal!=='garage')break;
   reserved=!reserved;
   const y=$('#card').scrollTop;
   openPanel('garage');$('#card').scrollTop=y;break
  }
  case 'paint':{
   const i=Number(el.dataset.id);
   if(modal==='garage'&&unlocked(config,bikes[i])){
    const y=$('#card').scrollTop;
    config.bike=i;equip();if(ride.road&&!ride.free)ride.road.flat=ride.hasFlat();save();stage.render(0,state==='home');
    openPanel('garage');$('#card').scrollTop=y
   }
   break
  }
  case 'chip':{
   if(modal!=='garage'||bikeTab||proTab||refreshPrices())break
   const i=Number(el.dataset.id)
   if(!owned(config,i)&&!el.classList.contains('confirm')){
    const card=$('#card'),scroll=card.scrollTop
    openPanel('garage');card.scrollTop=scroll
    const buy=card.querySelector('[data-act="chip"][data-id="'+i+'"]')
    buy.classList.add('confirm')
    const priceTag=buy.querySelector('b')
    priceTag.prepend('Compra',document.createElement('br'))
    buy.focus({preventScroll:true})
    break
   }
   if(mount(config,i)){
    const card=$('#card'),scroll=card.scrollTop
    save();equip();audio.fx('drop');openPanel('garage');card.scrollTop=scroll
   }
   break
  }
  case 'skill':{
   if(refreshPrices())break;
   if(modal==='garage'&&buySkill(config)){
    const y=$('#card').scrollTop;
    equip();save();audio.fx('drop');openPanel('garage');$('#card').scrollTop=y
   }
   break
  }
  case 'buy':{
   if(refreshPrices())break;
   if(modal==='garage'&&buy(config,Number(el.dataset.id))){
    const y=$('#card').scrollTop;
    save();audio.fx('drop');openPanel('garage');$('#card').scrollTop=y
   }
   break
  }
  case 'learn':config.school=0;save();free=false;shop=-1;zone=0;origin=null;start();break;
  case 'dismiss':dismissed=coach;lesson('');break;
  case 'skip':config.school=9;save();lesson('');openPanel('options');break;
  case 'skipDrop':if(ride.hold&&!modal)ride.step(ride.hold);break;
  case 'boost':requestTurbo();break;
  case 'center':view=null;paintAtlas();break;
  case 'zoomin':case 'zoomout':{
   const v=$('#atlas').view;view={...v,scale:mapScale(v.scale*(a==='zoomin'?1.65:1/1.65))};paintAtlas();break
  }
  case 'route':config.guide=!config.guide;save();openPanel('gps');break;
  case 'swap':
   if(ride.swapDoors()){
    view=null;minimapAt=-200;
    if(modal==='gps')openPanel('gps');
    else{hud(performance.now());flash(metric(ride.duo.current.metres)+' · +'+euro(ride.duo.current.prize),1200,'good')}
   }
   break;
  case 'direct':ride.via(null);view=null;openPanel('gps');break;
  case 'screen':try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}break;
  case 'pay':case 'walk':
   if(!modal&&ride.encounter){
    if(a==='walk'&&ride.callPatrol()){
     audio.fx('pattuglia');
     $('.bargain small').textContent='Polizia · Sosta libera';
     $('#line').textContent=['«Agente, stavo andando!»','«Io? Aspetto un amico!»','«Va bene, me ne vado!»'][ride.encounter.attendant];
     $('.choiceLabel').textContent=ride.reportZone?'Sosta libera anche al prossimo turno qui':'';
     $('.bargain .decide').hidden=true
    }else ride.resolveParking(a==='pay');
    latest=performance.now();stage.render(0,false)
   }
   break;
  case 'play':if(shop>=0)orders=nearbyOrders(places[shop][1]);start();break;
  case 'fuorni':{
   if(modal!=='arrest'||!free)break
   origin=nightOrders(net)[3];tourStart=null;start();break
  }
  case 'restart':start(true);break;
  case 'ghost':config.ghost=stage.ghostOn=!config.ghost;save();openPanel(modal);break;
  case 'category':openClass=el.dataset.id==='1';openPanel('daily');break;
  case 'opposite':
   if(!sprint||modal!=='finish')break;
   openClass=!sprint.open;
   // Same daily course in the other class.
  case 'race':{
   daily=dailyChallenge(net,places);if(!daily)break;
   shop=daily.shop;orders=daily.orders;origin=null;free=false;start(true);break
  }
  case 'close':close();break;
  case 'next':{
   const sky=nextSky();
   if(shop>=0)orders=nearbyOrders(places[shop][1]);else zone=(zone+1)%zones.length;
   free=false;start(false,sky);break
  }
  case 'home':backHome();break;
  case 'shop':shop=Number(el.dataset.id);orders=nearbyOrders(places[shop][1]);free=false;origin=null;start();break;
  case 'challenges':showChallenges=true;shop=-1;free=false;openPanel('zones');break;
  case 'shops':showChallenges=false;shop=0;free=false;orders=nearbyOrders(places[shop][1]);openPanel('zones');break;
  case 'zone':shop=-1;zone=Number(el.dataset.id);free=false;origin=null;start();break;
  case 'career':showChallenges=false;shop=-1;free=false;openPanel('zones');break;
  case 'free':case 'explore':openPanel('explore');break;
  case 'uturn':ride.reverse();break;
  case 'cam':if(free&&state==='ride'&&!modal)openLook(null);else camera();break;
  case 'offline':await toggleOffline(()=>{
   const label=$('[data-act=offline] span');if(label)setText(label,offlineLabel())
  });break;
  case 'rain':if(!canSetRain())break;if(forecast==='rain')forecast='';config.rain=!ride.wet;weather();stage.render(0,state==='home');save();openPanel('options');break;
  case 'light':if(cup||ride.night)break;if(forecast==='dusk')forecast='';config.dusk=!stage.dusk;stage.weather(false);stage.light(config.dusk);stage.weather(ride.wet);stage.render(0,state==='home');save();openPanel('options');break;
  case 'music':config.music=audio.music=!audio.music;audio.mix();save();openPanel('options');break;
  case 'leftHand':case 'bigKeys':case 'oneHand':config[a]=!config[a];save();openPanel('options');break;
  case 'assist':config.assist=!config.assist;ride.assist=config.assist;save();openPanel('options');break;
  default:openPanel(a)
 }
});
if(!document.fullscreenEnabled)$('[data-act=screen]').hidden=true;
document.addEventListener('fullscreenchange',syncScreen);
window.addEventListener('contextmenu',e=>e.preventDefault());
// Swiping, using Shift or tapping the bolt can start a ride before
// the simulation has sampled the first accelerator frame.
function firstGas(){
 if(!ride.move&&reserved)sync();
 if(!ride.move&&extraReady()&&hireRack(ride,config)){
  reserved=false;save();audio.fx('bonus')
 }
}
function requestTurbo(){
 if(!modal&&state==='ride'&&ride.road?.flat){
  flash(repairFits(ride)?'Freno da fermo '+brakeTime+' · Costo '+REPAIR_SECONDS+' s':flatHint(ride),2200,'alert');return
 }
 if(modal||state!=='ride'||pad.read().brake||!ride.turboReady)return;
 firstGas();ride.turbo()
}
function controls(){
 const frame=pad.read();
 // A tap skips the exchange at rest. Holding the same press rolls
 // straight into the next order after the road comes back into view.
 if(launchAt){
  if(!frame.gas||performance.now()>=launchAt)launchAt=0;
  else frame.gas=false
 }
 for(const el of keyCaps)el.classList.toggle('pressed',frame[el.dataset.key]);
 return frame
}
for(const button of keyCaps){
 button.onpointerdown=e=>{
  const key=button.dataset.key;
  if(modal||state!=='ride'||ride.encounter)return;
  if(ride.hold&&ride.done===3){if(key==='gas')ride.step(ride.hold);return}
  if(ride.hold>0){
   if(key!=='gas'||!ride.depart())return;
   launchAt=performance.now()+240
  }
  e.preventDefault();audio.enable();
  button.setPointerCapture(e.pointerId);
  const rect=button.parentElement.getBoundingClientRect()
  const bounds=config.oneHand?{single:true,left:rect.left,width:rect.width,bottom:rect.bottom}:rect
  pad.down(e.pointerId,key,e.clientX,e.clientY,bounds,config.leftHand);button.classList.add('pressed')
 };
 button.onpointermove=e=>{
  if(!pad.fingers.has(e.pointerId))return;
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]');
  pad.move(e.pointerId,target?.dataset.key,e.clientX,config.oneHand,e.clientY)
  if(pad.swipe(e.pointerId,e.clientX,e.clientY,ride.turboReady))requestTurbo()
 };
 button.onlostpointercapture=button.onpointerup=button.onpointercancel=e=>{
  if(pad.fingers.get(e.pointerId)?.key==='gas')launchAt=0;
  pad.up(e.pointerId,e.type!=='pointerup');button.classList.remove('pressed')
 }
}
$('#nav').addEventListener('click',()=>{if(free&&!modal&&state==='ride')openPanel('gps')});
const pane=$('#hud');
pane.addEventListener('pointerdown',e=>{
 if(modal||state!=='ride'||ride.encounter||ride.hold||e.target.closest('button, .free #nav')||looking)return;
 if(e.clientY>=Math.min($('#steer').getBoundingClientRect().top,$('#pedals').getBoundingClientRect().top))return;
 looking={id:e.pointerId,x:e.clientX,y:e.clientY};
 pane.setPointerCapture(e.pointerId)
});
pane.addEventListener('pointermove',e=>{
 if(looking?.id!==e.pointerId)return;
 stage.freePitch=clamp((looking.y-e.clientY)*2.1/innerHeight,-.31,.71);
 stage.freeLook=clamp((e.clientX-looking.x)*4.7/min(innerWidth,610),-Math.PI,Math.PI)
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])pane.addEventListener(event,e=>{
 if(looking?.id===e.pointerId){stage.freeLook=0;stage.freePitch=0;looking=null}
});
onkeydown=e=>{
 if(modal==='film'){
  const key={ArrowLeft:'back',ArrowRight:'next',Escape:'exit',Space:'pause',Enter:'next',Digit1:'1',Digit2:'2'}[e.code]
  if(key&&!(e.code==='Enter'&&e.target?.tagName==='BUTTON')){
   e.preventDefault();if(!e.repeat)film.command(key)
  }
  return
 }
 if(e.target?.tagName==='INPUT')return;
 if(codes[e.code]){phone=false;document.body.classList.add('keyboard')}
 if(e.code==='Escape'&&!e.repeat){if(modal==='explore'&&tour.root.classList.contains('searching'))tour.lookup(false);else if(modal)close();else if(state==='ride')openPanel('pause');return}
 if(modal||state==='loading')return;
 if(state==='home'){if(e.code==='Enter'&&document.activeElement===document.body){audio.enable();start()}return}
 if(ride.encounter)return;
 if(ride.hold&&ride.done===3&&!e.repeat&&codes[e.code]==='gas'){ride.step(ride.hold);return}
 if(ride.hold>0){
  if(e.repeat||codes[e.code]!=='gas'||!ride.depart())return;
  launchAt=performance.now()+240
 }
 if(e.code.startsWith('Shift')&&!e.repeat)requestTurbo();
 if(e.code==='KeyC'&&!e.repeat)camera();
 if(e.code==='KeyM'&&!e.repeat)openPanel('gps');
 if(e.code==='KeyP'&&!e.repeat)openPanel('pause');
 if(e.code==='KeyU'&&!e.repeat)ride.reverse();
 if(codes[e.code]){e.preventDefault();if(!e.repeat)pad.keyDown(e.code)}
};
onkeyup=e=>{if(codes[e.code]==='gas')launchAt=0;pad.keyUp(e.code)};
function pause(){resetKeys();if(modal==='look')close();if(!modal&&state==='ride'&&!ride.finished)openPanel('pause')}
document.addEventListener('visibilitychange',()=>{audio.setActive(!document.hidden);if(document.hidden)pause()});
window.addEventListener('blur',pause);
$('#world').addEventListener('webglcontextlost',event=>{event.preventDefault();pause()});
$('#world').addEventListener('webglcontextrestored',()=>{stage.resize();if(modal==='film'){film.dirty=true;return}if(modal==='styling')workshop.dirty=true;else stage.render(0,state==='home')});
window.addEventListener('resize',()=>{stage.resize();if(modal==='film'){film.dirty=true;return}if(modal==='styling'){workshop.dirty=true;return}paintAtlas();stage.render(0,state==='home')});
const lessons={
 right:['#rightKey','Lavori · Tocca →','Lavori · Premi →'],
 go:['#gas','Tieni il gas per partire','Tieni ↑ per partire'],
 free:['#gas','Gas · Tieni premuto','Tieni ↑ · Spazio frena'],
 greet:['#voice','Tocca il fumetto per salutare','Clicca il fumetto per salutare'],
 moveMap:['#radar','Mappa · Tappa o teletrasporto','M · Tappa o teletrasporto'],
 steer:['#left','Tocca ← per schivare','Tocca ← per schivare'],
 freeSteer:['#left, #rightKey','Tocca ↔ o tieni in curva','← → brevi o tieni per curvare'],
 bay:['#nav','P blu · Sosta gratis','P blu · Sosta gratis'],
 bayL:['#left','Tocca ← · P gratis','Tocca ← · P gratis'],
 bayR:['#rightKey','Tocca → · P gratis','Tocca → · P gratis'],
 gps:['#radar','Tocca la mappa per deviare','Strada libera · M apre la mappa'],
 turbo:['#power','Tocca ⚡ per il turbo','Maiusc per lo scatto'],
 brake:['#brake','Frena ora','Spazio · Frena ora'],
 curve:['#brake','Frena in piega · Poi gas','Spazio in piega · Poi ↑'],
 turnL:['#left','Tieni ← per svoltare','Tieni ← per svoltare'],
 turnR:['#rightKey','Tieni → per svoltare','Tieni → per svoltare'],
 back:['#uturn','Da fermo puoi invertire','Premi U per invertire'],
 next:['#gas','Gas per il prossimo cliente','↑ per il prossimo cliente']
};
let lessonInput;
function lesson(id){
 if(id===dismissed)id='';
 const input=phone?(config.oneHand?'pad':'touch'):'keys';
 if(coach===id&&(!id||lessonInput===input))return;
 lessonInput=input;
 coach=id;for(let el of all('.teach'))el.classList.remove('teach');
 $('#coach').hidden=!id;
 $('#notice').classList.toggle('pedalTip',id==='go'||id==='free');
 if(id){prompt='';setText($('#flash'),'')}
 if(!id)return;
 let [selector,touch,keys]=lessons[id];
 if(config.oneHand){
  if(id==='go'||id==='free')touch='↔\u00a0Sterza · ↓\u00a0Frena · ↑\u00a0Turbo'
  if(selector.includes('#left')||selector.includes('#rightKey')){
   selector='#gas'
   touch=touch.replace('Tocca','Scorri').replace('Tieni','Scorri').replace(' o tieni in curva',' sul gas')
  }
  if(id==='brake')touch='↓ Frena ora'
  if(id==='turbo'){selector='#gas';touch='↑ Turbo sul gas'}
 }
 $('#lesson').textContent=phone?touch:keys;
 for(let el of all(selector))el.classList.add('teach')
}
function teach(r,stop,curve,turn,nearHazard){
 let id='';
 if((!mission||r.intro||mission.i===0)&&!r.road?.chase&&!r.road?.warning?.conflict&&!r.road?.flat&&!(r.road?.ttl>0)&&!cup&&!sprint&&!trial&&!r.bundle&&(!free||!prompt||performance.now()>=until)&&config.school<9&&!r.encounter&&!r.hold&&!r.finished){
  if(r.boundary&&(r.boundary.turning||r.move&&r.boundary.m<max(14,r.v*2.35)))id='';
  else if(!r.move&&(!free||r.odometer<1&&!Object.keys(config.visits).length))id=r.done===1&&!free?'gps':r.done?'next':free?'free':'go';
  else if(free&&!look.atOven&&stage.nearGroup&&r.v<4&&!config.visits[stage.nearGroup.id])id='greet';
  else if(free&&r.odometer>82&&r.odometer<132&&!r.waypoint&&!r.boundary)id='moveMap';
  else if(stop){
   id='brake'
  }else if(!free&&r.range<41&&r.v<2&&missed)id='back';
  else if(curve&&turn.m<33&&!seenCurve&&(!nearHazard||turn.m<nearHazard.m)){
   id=turn.m>8?'curve':turn.angle<0?'turnL':'turnR';

  }else if(r.done===2&&r.seconds<95&&!usedPower&&r.turboReady&&r.v>5&&r.left>125&&!curve&&!r.hint&&!r.light)id='turbo';
  else if(!r.done){
   const d=r.odometer;
   if(!free&&shop<0&&zone===0&&r.dodgeLesson)id=r.dodgeLesson;
   else if((free||shop>=0||zone!==0)&&d>22&&d<65&&r.v>1&&steerTime<.11&&!nearHazard)id='freeSteer';
   else if(r.bay&&r.range<98&&r.range>Math.max(46,r.v*1.35+r.v*r.v/(2*r.brakes)+8)&&!r.hint&&!nearHazard){
    const b=r.bay,side=(b.z-r.z)*b.dx-(b.x-r.x)*b.dz;
    const straight=r.e.dx*b.dx+r.e.dz*b.dz>.998;
    id=!straight||abs(side)<b.width?'bay':side>0?'bayR':'bayL'
   }
   else if(!usedPower&&r.charge>=.99&&d>158&&d<223&&r.left>78&&!r.hint)id='turbo'
  }
  if((coach==='turnL'||coach==='turnR')&&(id!==coach||dismissed===coach))seenCurve=true;
  if((r.done>=2&&usedPower&&seenCurve||r.done>=3)&&!free&&!tutorialDone){config.school=9;save();tutorialDone=true;id=''}
 }
 // A gentle approach can still be followed by a sharp turn.
 if(id==='turbo'&&(nearHazard||!r.clearForTurbo||turn&&turn.m<=95&&abs(turn.angle)>.53))id='';
 lesson(id);

}
const kick=$('#kick');
let popAnimation,lastReward=-Infinity,rewardAmount=0,rewardTitle='',mastered='';
function resetReward(){
 popAnimation?.cancel();lastReward=-Infinity;
 kick.textContent=''
}
function reward(title,cents,learned){
 const now=performance.now(),merge=now-lastReward<280&&rewardAmount>=0&&cents>=0;
 if(!merge){rewardAmount=0;rewardTitle='';mastered=''}
 if(title)rewardTitle=title;
 if(learned)mastered=learned;
 rewardAmount+=cents;lastReward=now;
 const amount=Math.abs(rewardAmount);
 const value=amount%100?euro(amount).replace(' ','\u00a0'):amount/100+'\u00a0€';
 kick.textContent=mastered?'Officina · '+mastered:rewardTitle+
  (amount?(rewardTitle?' ':'')+(rewardAmount<0?'−':'+')+value:'');
 if(merge&&popAnimation?.playState==='running')return;
 popAnimation?.cancel();
 popAnimation=kick.animate([{opacity:0,transform:'translateY(6px) scale(.8)'},{opacity:1,transform:'translateY(-2px)',offset:.15},{opacity:1,offset:.7},{opacity:0,transform:'translateY(-28px)'}],{duration:940,easing:'ease-out'})
}
const request=$('#request'),objectiveName=request.querySelector('span'),rewardValue=request.querySelector('b');
const combo=$('#combo'),chainText=combo.querySelector('b'),chainBar=combo.querySelector('i');
const condition=$('#quality'),heat=$('#heat');
const fitRoad=roadSign($('#nav'),$('#road'))
function setText(el,copy){if(el.textContent!==String(copy))el.textContent=copy}
let orderShown,orderResult,resultSince,taskUntil=0,taskJob;
function orderHud(r,focus){
 const objective=cup?null:r.objective;
 if(orderShown!==r.job||orderResult!==objective?.state){
  orderShown=r.job;orderResult=objective?.state;resultSince=r.seconds
 }
 const resolved=orderResult==='won'||orderResult==='lost';
 const offer=!focus&&r.sideOrder&&(config.guide||r.sideOrder.slow)&&offerAhead(r);
 request.hidden=!offer&&(!objective||(focus&&!r.duo?.alt)||!!r.hold||!!r.encounter||
  (resolved&&!r.duo?.alt&&r.seconds-resultSince>2.2));
 if(offer){
  request.classList.remove('choose');request.disabled=true;
  if(request.dataset.result!=='extra')request.dataset.result='extra';
  setText(objectiveName,offer);setText(rewardValue,'+'+r.sideOrder.price/100+' €')
 }else if(!request.hidden){
  const {state,text}=objective;
  const choose=r.canSwap();
  request.classList.toggle('choose',choose);
  if(request.disabled===choose)request.disabled=!choose;
  if(request.dataset.result!==state)request.dataset.result=state;
  setText(objectiveName,text);setText(rewardValue,state==='won'?'✓':state==='lost'?'×':'+'+euro(r.job.prize))
 }
 // Brief mission reminder in the existing request slot at departure.
 if(mission&&(!r.move||taskJob!==mission)){
  taskJob=mission;taskUntil=r.seconds+2.25
 }
 const introTask=mission&&r.seconds<taskUntil&&mission.stat!=='jobsWon'&&!resolved&&(!r.move||r.range>70)
 const showTask=mission?.stat&&!offer&&(!focus||!r.move&&!!coach)&&!r.duo?.alt&&!r.hold&&!r.encounter&&
  (request.hidden||introTask||mission.stat==='seconds'&&mission.seconds>=r.seconds||mission.stat==='gentle'&&!r.turbos&&!r.crashes)
 request.classList.toggle('cupGoal',!!cup||!!showTask)
 if(showTask){
  const task=goalDisplay(mission,r)
  request.classList.remove('choose');request.disabled=true;request.hidden=false
  request.dataset.result=task.state
  setText(objectiveName,task.label);setText(rewardValue,task.value)
 }
 if(cup){
  request.classList.remove('choose');request.disabled=true;request.hidden=focus||!!r.hold||!!r.encounter;
  const n=obiettivo(r);request.dataset.result=n===cup.target?'won':'active';
  setText(objectiveName,cup.unit);setText(rewardValue,n+'/'+cup.target)
 }
 if(!r.free){
  let q=r.quality;
  setText(condition,q<100?q+'%':'');
  const stacked=!!r.maxi&&!r.maxi.lost;
  const batch=$('#batch');
  batch.classList.toggle('stacked',stacked);
  if(stacked){
   const balance=String(Math.round(100*(1-r.maxi.strain))/100);
   if(batch.dataset.balance!==balance){
    batch.dataset.balance=balance;batch.style.setProperty('--balance',balance)
   }
  }
  $('#batch').classList.toggle('unstable',!!r.maxi&&!r.maxi.lost&&r.maxi.strain>.28);
  if(heat.dataset.q!==String(q)){
   $('#batch').classList.toggle('hot',q>=HOT_QUALITY);
   heat.dataset.q=q;heat.style.transform='scaleX('+q/100+')';
   heat.style.background=q>=HOT_QUALITY?'var(--aqua)':q>=72?'var(--yellow)':'#ff6956'
  }
 }
 combo.hidden=focus||r.chain<2||!r.chainTime||!!r.hold||!!r.encounter;
 if(!combo.hidden){
  setText(chainText,'×'+r.chain);chainBar.style.transform='scaleX('+r.chainTime/(r.chainWindow||r.chainLimit)+')'
 }
}
function hud(t,brakeHeld){
 album.step(ride);
 let r=ride,secs=max(0,Math.ceil(r.time));
 if(!r.free){
  if(sprint||cup)setText($('#elapsed'),r.exam?clock(r.seconds)+' / '+clock(r.exam.gold).split(',')[0]:clock(r.seconds));
  $('#time').classList.toggle('roadTest',!!r.exam);
  $('#raceClock').classList.toggle('overGold',!!r.exam&&Math.round(r.seconds*10)>r.exam.gold*10);
  setText($('#done'),r.done);setText($('#seconds'),Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0'));const timer=$('#time')
  timer.classList.toggle('cooling',r.time<=r.limit*.43)
  timer.classList.toggle('warn',r.time<min(16,max(8,r.limit*.25)))
 }
 if(retryRun&&t>=retryRun.expires)retryRun=null;
 $('#again').hidden=!retryRun;
 if(trial){
  setText($('#seconds'),clock(trial.elapsed(r)));
  if(r.move&&prompt==='Il tempo parte col gas')prompt=''
 }
 $('#uturn').hidden=!(r.v<2&&!r.hold&&!r.boundary?.turning&&(r.move||free||r.done||r.wrong));
 setText($('#speed strong'),Math.round(r.v*3.6));$('#speedbar').style.strokeDashoffset=100-min(100,r.v*100/(r.maxSpeed+7));
 const road=r.road,chase=road?.chase
 const power=$('#power')
 power.classList.toggle('flat',!!road?.flat)
 const label=road?.flat?(repairFits(r)?'Gomma sgonfia. Tieni il freno da fermo per '+brakeTime+'. Costo '+REPAIR_SECONDS+' s.':flatHint(r)):'Turbo'
 if(power.getAttribute('aria-label')!==label)power.setAttribute('aria-label',label)
 $('#hud').classList.toggle('incident',!!chase)
 $('#hud').classList.toggle('cutaway',chase?.phase==='rescue'||chase?.phase==='caught')
 $('#radar').disabled=!!chase
 $('#hud').classList.toggle('pursuit',chase?.phase==='run'||chase?.phase==='caught')
 $('#brake').classList.toggle('aid',chase?.phase==='aid'||!!road?.pump)
 $('#power').style.setProperty('--p',360*(road?.flat?road.pump/PUMP_TIME:r.charge)+'deg');
 $('#power').classList.toggle('spare',!!r.hasSpare);
 $('#power').classList.toggle('pulse',partialBoost(r));
 $('#power').classList.toggle('charged',r.charge>=.99);$('#power').classList.toggle('burn',r.boost>0);
 $('#rush').classList.toggle('on',r.boost>0||r.pulling);
 $('#nav').classList.toggle('streetOnly',free&&!r.waypoint);
 let turn=r.instr,a=turn?.angle||0,gps=free?config.tourGuide&&r.waypoint:config.guide,notify=gps&&turn&&turn.m<112&&turn.m<r.left-10&&r.range>15;
 // A GPS reversal in place has no junction width and uses the U-turn button.
 let curve=notify&&abs(a)>.53&&turn.w>0;
 const safe=curve?clamp(Math.sqrt(21.8*r.grip*(turn.w*.6+1)/Math.tan(min(3.1,abs(a))*.5)),5.4,16):0;
 const speedAdvice=Math.round(safe*3.6);
 let braking=curve&&turn.m<max(config.school<9&&!seenCurve?39:15,(r.v*r.v-safe*safe)/(2*r.brakes)+r.v*.83+6);
 let arrow=notify?abs(a)>2.58?'uturn':a>0?'turnR':'turnL':!gps?'gps':r.left<52?'pin':'straight';
 if(prevKey!==arrow){$('#routeArrow').innerHTML=icon(arrow);prevKey=arrow}
 setText($('#meters'),metric(notify?max(0,turn.m):gps?r.left:free?r.odometer:r.range));
 let streetName=(!gps?r.e.r[0]:notify?turn.name||r.e.r[0]:r.waypoint?r.waypoint.name||r.waypoint.out[0]?.r[0]:r.address)||nearbyLabel(gps&&!notify&&r.goal?r.goal:r);

 const tooFast=!!braking&&r.v>safe+1;
 if(t-minimapAt>(stage.cpu?150:86)){
  if(!radarCenter||dist(r,radarCenter)>68){radarCenter={x:r.x,z:r.z};near=net.nearby(r,3).filter(e=>!e.rev||e.a.i<e.b.i)}
  drawMap($('#mini'),data,r,{...cartography,mini:true,near:near.includes(r.e)||near.includes(r.e.rev)?near:[...near,r.e],gps:free?config.tourGuide:config.guide});minimapAt=t
 }
 let dx=r.goal?r.goal.x-r.x:0,dz=r.goal?r.goal.z-r.z:0;
 let approaching=r.range<=STOP_RADIUS||dx*Math.sin(r.heading)-dz*Math.cos(r.heading)>0;
 const precise=preciseStop(r),target=precise||STOP_RADIUS;
 // Warn before the braking point, without telling the rider to stop outside the bay.
 const approach=approaching&&!r.hold&&!r.encounter;
 const brakeAt=max(target,(precise?2.3:r.bay?4.8:8.5)+r.brakingDistance+r.v*.30);
 const stop=approach&&r.range<=brakeAt;
 const slowing=approach&&r.v>5&&r.range<=brakeAt+r.v*.92&&(!notify||turn.m>r.range-5);
 const preview=!notify&&!r.waypoint&&gps&&approach&&brakePreview(r);
 const onTarget=preview?.ideal;
 const forecast=preview&&(r.v>5||preview.bay||preview.hit);
 if(forecast){
  const b=r.bay;
  const offset=b?(b.z-preview.z)*b.dx-(b.x-preview.x)*b.dz:0;
  const direction=b&&Math.abs(offset)>b.width&&Math.cos(r.heading-b.dir)>.94?(offset>0?'P a destra':'P a sinistra'):'Fuori dalla P';
  streetName=preview.bay?preview.ideal?'P gratis':'P · Fuori centro':preview.hit&&b?direction:preview.ideal&&precise?'Centro ✓':preview.distance<1?'Zona di stop':preview.hit?'Stop in zona':'Frenata '+metric(preview.distance)
 }
 setText($('#road'),fitRoad(braking?'≈ '+speedAdvice+' km/h':streetName,free&&!r.waypoint));
 $('#nav').classList.toggle('onTarget',!!onTarget);
 $('#nav').classList.toggle('braking',tooFast||slowing||stop);
 if((slowing||stop)&&!firstBrake){firstBrake=true;audio.fx('brake')}
 const overtake=r.draftSide||r.passSide;
 $('#left').classList.toggle('passing',overtake===-1&&!coach&&!braking&&!stop);
 $('#rightKey').classList.toggle('passing',overtake===1&&!coach&&!braking&&!stop);
 const repair=road?.flat&&!r.hold&&!r.encounter&&r.v<5
 $('#gas').classList.toggle('hint',!r.move&&!r.hold&&!repair&&!chase);
 $('#gas').classList.toggle('kickReady',(r.hump?.ready||r.kick>0&&!r.pulling)&&!r.boost&&!r.hold);
 $('#brake').classList.toggle('loaded',Math.abs(r.corner?.loaded||0)>=.082&&!r.hold);
 $('#brake').classList.toggle('hint',stop||tooFast||!!repair);
 $('#speed').classList.toggle('warn',tooFast||slowing||stop);
 missed=!free&&!approaching&&r.range<41;
 const nearHazard=r.hazardHint(gps);
 teach(r,stop&&!brakeHeld&&r.v>1.6,curve&&(tooFast||turn.m<=8),turn,nearHazard);
 // Keep the rider's attention on the turn and the last few metres.
 // The Doppia selector remains available for an actual route choice.
 const nearTurn=curve&&turn.m<max(21,r.v*1.5)
 const parking=approach&&r.range<=STOP_RADIUS
 orderHud(r,stop||slowing||nearTurn||parking||tooFast||!!coach||!!nearHazard||!!r.hint||!!r.draftSide||!!r.humpCue);
 let hint='',tone='';
 const light=r.move&&r.light;
 const red=light&&light.color==='red'&&light.m<min(43,max(16,r.v*r.v/(2*r.brakes)+r.v+12));
 if(r.correctingStop){hint='Gas · ancora '+Math.ceil(r.range-precise)+' m';tone='parking'}
 else if(stop&&inBay(r)&&r.v<3){hint='';tone='good'}
 else if(stop){hint=r.v<1.6?(r.park?'✓':'Lascia il gas'):brakeHeld||coach==='brake'?'':'Frena!';tone='alert'}
 else if(slowing&&!nearHazard&&!r.hint&&!coach){hint=config.school<9?'Lascia il gas':'';tone='alert'}
 else if(coach.startsWith('bay'))hint='';
 else if(r.bay&&approaching&&r.range<74&&r.range>target&&!nearHazard&&!r.hint&&config.school<9&&dismissed!=='bayL'&&dismissed!=='bayR'&&dismissed!=='bay'){hint='P blu · Sosta gratis';tone='parking'}
 else if(r.range<23&&approaching&&r.v<2)hint='Ancora '+metric(r.range-target);
 else if(missed)hint=r.v>=2?'Cliente superato · Frena':coach?'':'Inverti';
 else if(!r.move&&!r.done&&extraReady()){hint='Maxi · −'+euro(HIRE)+' al via';tone='parking'}
 else if(r.maxi&&!r.maxi.lost&&r.maxi.strain>.28){hint='Maxi · Raddrizza!';tone='alert'}
 else if(r.boundary&&(r.boundary.turning||r.move&&r.boundary.m<Math.max(14,r.v*1.95))){
  const b=r.boundary;
  hint=b.turning?(b.side>0?'Rientro ↷':'↶ Rientro'):(b.dead?'Fine strada':'Strada chiusa')+' · '+metric(b.m);
  tone='parking'
 }
 else if(r.wrong){hint=r.blockedCredits?'Contromano · Serie sospesa':'Contromano';tone='alert'}
 else if(tooFast&&!coach&&!nearHazard){hint='Rallenta';tone='alert'}
 else if(nearHazard){
  if(nearHazard.after){
   hint=nearHazard.kind==='buca'?'Buca dopo la svolta':'Lavori dopo la svolta';tone='alert'
  }else if(nearHazard.kind==='buca'){
   const safe=softCrossing(r.v,r.tune[2])
   hint=safe?'Buca · Piano così':'Buca · Schiva o ≤ '+potholeLimit(r.tune[2])+' km/h'
   tone=safe?'good':'alert'
  }else{
   hint=({portiera:'Portellone',lavori:'Lavori',incidente:'Incidente'})[nearHazard.kind]+' · '+metric(nearHazard.m);tone='alert'
  }
 }
 else if(r.ambulanza?.phase==='arrivo'&&!r.ambulanza.leaving&&!coach){
  const q=r.ambulanza;
  hint='Ambulanza · '+(q.initial*q.side>=.6?'Rallenta':q.side>0?'Accosta a destra':'Accosta a sinistra');tone='parking'
 }
 else if(light?.go&&!coach){hint='Verde · Gas';tone='good'}
 else if(red&&!coach){
  tone=light.won?'good':'rosso';
  if(light.won)hint='Verde tra '+Math.ceil(light.left)+' s';
  else if(light.window&&light.m>10)hint='In coda · Stop'
  else if(light.m>=3&&light.m>r.v*r.v/(2*r.brakes)+2&&light.left>r.v/r.brakes+.25)hint=light.window?'Fermati qui':'Rosso · Stop '+(free?'+ turbo':'+0,35 €')
 }else if(r.draftSide&&!coach&&!braking&&!stop){hint=r.draftSide===1?'Scia · Passa a destra':'Scia · Passa a sinistra';tone='good'}
 else if(r.humpCue&&!coach&&!braking&&!r.hint){hint=r.humpCue;tone=r.hump?.ready?'good':'parking'}
 else if(!r.move&&mission?.own&&!mission.local&&!r.done){hint=mission.label;tone='good'}
 else if(!r.move&&r.table){hint=r.done?'Due pizze · '+r.customer.name:'Tavolata · 3 pizze in 2 tappe';tone='good'}
 else if(!r.move&&r.night){hint=r.customer.name;tone='good'}
 else if(!r.move&&cup){hint=r.exam?(pace?.best?'Record · '+clock(pace.best.time):'Oro entro '+clock(cup.gold).split(',')[0]):cup.label;tone='good'}
 else if(!r.move&&r.bundle){hint=batchOrder(r.bundle)+' · '+r.bundle.hot+'/3 calde';tone='good'}
  else if(!r.move&&sprint){hint='Calde '+sprint.hot+'/3 · '+HOT_QUALITY+'%';tone='good'}
 else if(!r.move&&r.canSwap()){hint=r.duo.premium?'Tocca ⇄ · '+metric(r.duo.other.metres)+' · +'+euro(r.duo.other.prize):'Tocca Doppia per scegliere';tone='good'}
 else if(free&&look.atOven&&!trial&&r.v<1.6){hint='Tocca la pizza per aprire il forno';tone='good'}
 else if(free&&stage.framing){hint='Dai gas per ripartire';tone='parking'}
 else if(!r.move&&r.wet&&!r.done){hint=free?'Asfalto bagnato':'Pioggia · +1 € se calda';tone='parking'}
 else if(!r.move&&r.job){hint=r.customer.order+' · '+r.customer.name;tone='good'}
 else if(!r.move&&shop>=0&&r.done===0)hint=roundName();
 else if(!r.move&&r.free)hint='Scorri per guardarti intorno';
 if(r.hold||r.encounter||coach==='free')hint='';
 if(road&&!trial&&!r.hold&&!r.encounter){
  if(chase){
   hint=chase.phase==='aid'?'Pedone! Frena per aiutare':chase.phase==='rescue'?'Soccorso in corso':chase.phase==='caught'?'Fermato dalla polizia':'Polizia · '+Math.ceil(chase.gap)+' m'
   tone=chase.phase==='rescue'?'good':'alert';prompt=''
  }else if(road.warning?.conflict&&r.v>1.8){
   hint='Pedone · '+Math.ceil(road.warning.m)+' m';tone='alert'
  }else if(road.waitFor?.moving&&r.v<1.4&&trafficSeconds(r)<road.waitFor.thanks+3){
   hint='Precedenza · Tempo fermo';tone='good';prompt=''
  }else if(road.ttl>0&&!stop&&!road.pump&&!nearHazard){
   hint=road.notice;tone=road.ok?'good':'alert';prompt=''
  }else if(road.flat&&!stop&&!nearHazard&&(r.v<5||r.seconds-road.flatAt<6&&!nearTurn&&!tooFast)){
   hint=flatHint(r);tone='parking';prompt=''
  }else if(r.light?.color==='red'&&!r.light.won&&r.light.m>10&&!free&&!stop&&(!nearHazard||r.light.m<nearHazard.m)){
   hint='Rosso · Rischio multa '+riskAtRed(r)+'%';tone='rosso'
  }
 }
 const compactCard=!r.free||trial||r.waypoint||!$('#voice').hidden;
 album.notify(r,t,(!compactCard||t-lastReward>1050)&&(!prompt||t>=until)&&
  (r.free||r.v<12)&&!r.canSwap()&&!coach&&!hint&&!r.hold&&!r.encounter&&!braking&&!stop&&!r.finished,
  compactCard?reward:null);
 if(!prompt||t>=until||stop||r.boundary?.turning||tone==='alert'||tone==='rosso'){
  prompt='';
  const label=$('#flash');setText(label,coach?'':hint);if(label.className!==tone)label.className=tone
 }
}
const timer=new PhysicsClock();
let avg=0,frames=0;
function frame(time){
 if(modal==='kitchen'){
  const dt=(time-latest)/1000
  if(document.hidden)latest=time
  else if(dt>=1/40){bench.update(Math.min(.1,dt));latest=time}
  requestAnimationFrame(frame);return
 }
 if(modal==='film'){
  const dt=(time-latest)/1000
  if(document.hidden)latest=time
  else if(dt>=(stage.cpu?1/18:1/36)){film.update(Math.min(.12,dt));latest=time}
  requestAnimationFrame(frame);return
 }
 if(modal==='styling'){workshop.render();latest=time;requestAnimationFrame(frame);return}
 let delta=(time-latest)/1000;
 if(modal==='look'&&!document.hidden){
  if(delta>=(stage.cpu?1/26:1/50)){stage.render(min(.07,delta),false);look.guide(time);latest=time}
  requestAnimationFrame(frame);return
 }
 if(modal||document.hidden||state==='loading'||state==='home'&&delta<(stage.cpu?.34:.045)){requestAnimationFrame(frame);return}
 let dt=clamp(delta,0,stage.cpu?.3:.12);latest=time;
 if(state==='ride'){
  let ctrl=controls();
  if(ctrl.gas&&!ride.move)firstGas();
  const n=timer.advance(dt);
  for(let i=0;i<n&&!modal;i++){
   const step=timer.step,steer=pad.steering(ctrl,step,ride);
   if(Math.abs(steer)>.12){
    steerTime+=step;
    if(steer<0?coach==='steer'||coach==='turnL'||coach==='bayL':coach==='right'||coach==='turnR'||coach==='bayR')dismissed=coach
   }
   if(coach==='brake'&&ctrl.brake)dismissed=coach;
   ride.step(step,{gas:ctrl.gas,brake:ctrl.brake,steer});
   if(trial)trial.track(ride)
   else if(stage.sprint)stage.sprint.track(ride)
  }
  if(!modal){
   audio.motor(ride.v,ctrl.gas,!ride.encounter&&!ride.hold,ctrl.brake,ride.boost>0,ride.slide,ride.draft,ride.pulling,ride.wet);hud(time,ctrl.brake);
   avg+=min(delta,.25);frames++;
   if((frames>=34||stage.cpu&&frames>=6&&avg/frames>.10)&&time-lastResize>1700){
    let fps=frames/avg;avg=0;frames=0;
    let s=stage.scale,limit=stage.cpu?.42:.58;
    if(fps<(stage.cpu?17:33))s=max(limit,s*.87);
    else if(fps>(stage.cpu?29:54))s=min(stage.cpu?.83:1,s*1.065);
    if(abs(s-stage.scale)>.013){stage.scale=s;lastResize=time;stage.resize()}
   }
   stage.render(dt,false,ctrl.brake);look.near();
   audio.surroundings(data,ride,stage.nearGroup,dt);
  }
 }else stage.render(dt,true);
 requestAnimationFrame(frame)
}
soundIcons();syncScreen();show('home');requestAnimationFrame(frame)
