import {Ride,streets,field,zones,nearbyOrders,abs,min,max,dist,clamp} from './corsa.js'
import {Stage} from './scena.js'
import {Sound,icon,prepIcons,metric,euro,drawMap} from './ui.js'

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const config={sound:true,dusk:false,assist:true,far:false,stars:{},best:{},played:false,bank:0,tune:[0,0,0,0],guide:true,school:0};
try{Object.assign(config,JSON.parse(localStorage.getItem('pizza-sprint-v1')||'{}'))}catch{}
const save=()=>{try{localStorage.setItem('pizza-sprint-v1',JSON.stringify(config))}catch{}};
const parts=[
 ['Motore','Accelerazione e velocità','engine',450],
 ['Freni','Spazio di arresto ridotto','brake',350],
 ['Pneumatici','Curve più strette','wheel',390],
 ['Bauletto','−20% di danni per livello','box',300]
];
const cost=(i)=>parts[i][3]*[1,2,4][config.tune[i]];
let pulse=0,dir=0;
let returnTo='',view=null,coach='',slow=1,steerTime=0,lastResize=0,usedPower=false,seenCurve=false,looking=null;
const audio=new Sound(config.sound),stage=new Stage(),keys=new Set,pointers=new Map;
let state='loading',modal='',zone=0,free=false,origin=null,screenMode=false,latest=0,until=0,prompt='',near=[],minimapAt=-200,radarCenter=null,prevKey='',firstBrake=false;
const get=f=>fetch(f+'.json').then(d=>{if(!d.ok)throw Error('Mappa');return d.json()});
prepIcons();
const [data,heights]=await Promise.all([get('salerno'),get('relief')]);
const Y=field(heights),net=streets(data),ride=new Ride(net,Y,signal);
const points=zones.map(z=>net.near(z[1]));
const places=[...new Map(data.pizzerie.filter(p=>p[2]).map(p=>[p[2],net.near(p)])).entries()].sort((a,b)=>a[0].localeCompare(b[0],'it'));
let shop=-1,orders=null;
const roundName=()=>free?'Giro libero':shop>=0?places[shop][0]:zones[zone][0];
const recordId=()=>shop>=0?'p'+shop:zone;
const safeRound=()=>roundName().replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
ride.assist=config.assist;ride.tune=config.tune;
await stage.init($('#world'),ride,data,Y);stage.far=config.far;stage.light(config.dusk);
stage.render(.016,true);
const phone=matchMedia('(pointer:coarse)').matches;
function soundIcons(){all('[data-act=sound]').forEach(n=>n.innerHTML=icon(config.sound?'sound':'mute'))}
function syncScreen(){
 screenMode=!!document.fullscreenElement;
 $('[data-act=screen]').innerHTML=icon(screenMode?'minimize':'fullscreen')
}
function resetKeys(){
 pulse=0;keys.clear();pointers.clear();looking=null;stage.freeLook=0;all('.key').forEach(n=>n.classList.remove('pressed'))
}
function show(next){
 state=next;document.body.dataset.state=next;
 resetKeys();$('#panel').hidden=true;modal='';latest=performance.now();
 $('#problem').hidden=true;
 if(next!=='ride')audio.motor(0,false,false);
 if(next==='home'){
  $('#wallet').textContent=euro(config.bank);$('#place span').textContent=roundName();
  $('#start').innerHTML=icon('play')+(free?'Parti':'Gioca')
 }
 if(next==='ride'){hud(performance.now());minimapAt=-200}
}
function account(){
 return '<div class="bill"><div>Consegne<b>'+euro(ride.fares)+'</b></div><div>Mance<b>+'+euro(ride.tips)+'</b></div>'+(ride.bonus?'<div class="extra">Bonus e sorpassi<b>+'+euro(ride.bonus)+'</b></div>':'')+(ride.fees?'<div>Parcheggiatore<b>−'+euro(ride.fees)+'</b></div>':'')+'</div>'
}
function clearMeeting(){
 $('#parking').hidden=true;$('#hud').classList.remove('meet','drop');$('#gain').textContent=''
}
function start(){
 clearMeeting();
 ride.intro=config.school<9;ride.reset(shop>=0?7:zone,free,free?origin:null,shop>=0?orders:null);ride.assist=config.assist;
 stage.last=null;stage.look=0;stage.orbit=0;stage.theta=ride.heading;stage.pitch=Math.atan(ride.slope);
 stage.scale=stage.cpu?.60:1;stage.resize();stage.city.update(ride,true);
 firstBrake=false;prompt='';lesson('');slow=1;steerTime=0;usedPower=false;seenCurve=false;$('#coach').hidden=true;$('#gain').textContent='';$('#hud').classList.toggle('free',free);
 $('#time').hidden=free;$('#batch').hidden=free;
 avg=0;frames=0;show('ride');stage.render(0,false);latest=performance.now()
}
function backHome(){
 ride.reset(0);stage.pitch=0;stage.orbit=0;
 stage.last=null;stage.look=1;stage.scale=1;stage.resize();stage.city.update(ride,true);stage.render(.016,true);
 show('home')
}
function flash(s,ms=1450,tone=''){
 $('#flash').className=tone;
 prompt=s;until=performance.now()+ms;$('#flash').textContent=s
}
function signal(k,value){
 if(k==='turn'){stage.theta=ride.heading;return}
 if(k==='via'){flash('Tappa raggiunta');return}
 if(k==='turbo'){audio.fx('turbo');usedPower=true;return}
 if(k==='collect'){
  const {kind,amount,chain}=value;
  audio.fx(kind==='turbo'?'bonus':kind);
  let title=kind==='pass'?'Sorpasso ×'+chain:kind==='turbo'?'Turbo carico':'Bonus';
  flash(title+(!free&&amount?'  +'+euro(amount):''),1050,'good');return
 }
 if(k==='finish'||k==='timeout'){
  if(k==='finish'){
   config.best[recordId()]=max(config.best[recordId()]||0,ride.money);
   config.stars[recordId()]=max(config.stars[recordId()]||0,ride.stars);save()
  }
  openPanel(k);return
 }
 if(k==='next'){
  clearMeeting();firstBrake=false;prompt='';slow=1;return
 }
 if(k==='parking'){
  resetKeys();audio.fx('tap');prompt='';
  $('#hud').classList.add('meet');$('#parking').hidden=false;
  $('#line').textContent=value.fee===100?'«Dottò, lo guardo io!»':'«Capo, qui sta sicuro!»';
  $('#fee').textContent=value.fee/100+' €';$('#delay').textContent='−'+value.wait+' s';return
 }
 if(k==='drop'){
  clearMeeting();resetKeys();audio.fx('drop');$('#hud').classList.add('drop');
  $('#gain').innerHTML='+'+euro(value.net)+'<span>Mancia '+euro(value.tip-value.extra)+'</span>'+(value.extra?'<span>Obiettivo +'+euro(value.extra)+'</span>':'')+(value.bonus?'<span>Bonus +'+euro(value.bonus)+'</span>':'')+(value.fee?'<span class="deduct">Parcheggio −'+euro(value.fee)+'</span>':value.delay?'<span class="deduct">A piedi · '+value.delay+' s</span>':'');
  config.played=true;config.bank+=value.net;save();return
 }
 const impacts={bump:'Tamponamento',curb:'Marciapiede',buca:'Buca',lavori:'Barriera',incidente:'Incidente'};
 if(impacts[k]){
  audio.fx('bump');stage.shake=.66;$('#crash').classList.add('hit');setTimeout(()=>$('#crash').classList.remove('hit'),140);
  if(config.sound)navigator.vibrate?.(45);
  flash(impacts[k]+(free?'':' · Pizza '+Math.max(0,100-Math.round(ride.damage))+'%'),940,'alert')
 }
}
function stars(n){return '★'.repeat(n)+'☆'.repeat(3-n)}
function btn(act,label,i,cl='disc'){return '<button class="'+cl+'" aria-label="'+label+'" data-act="'+act+'">'+icon(i)+(cl==='primary'?label:'')+'</button>'}
function row(act,label,i,x=''){return '<button class="row" data-act="'+act+'">'+icon(i)+'<span>'+label+'</span>'+x+'</button>'}
const mapTag='<canvas id="atlas"></canvas>';
function openPanel(mode){
 if(mode==='garage'&&modal!=='garage')returnTo=modal;
 if(mode==='gps'&&modal!=='gps')view=null;
 resetKeys();audio.motor(0,false,false);modal=mode;
 const title=$('#heading'),body=$('#body'),card=$('#card');
 $('#panel').hidden=false;card.scrollTop=0;card.className='';
 $('[data-act=close]').hidden=false;let content='';
 if(mode==='zones'){
  title.textContent='Salerno';card.className='mapcard';
  content=mapTag+'<div class="switches"><button data-act="career" class="'+(free||shop>=0?'':'selected')+'">Turni</button><button data-act="shops" class="'+(shop>=0?'selected':'')+'">Pizzerie</button><button data-act="free" class="'+(free?'selected':'')+'">Libero</button></div><div id="list"></div>'
 }else if(mode==='gps'){
  title.textContent=ride.waypoint?'Tappa intermedia':free?'Giro libero':ride.address||roundName();
  card.className='gpscard';
  content=mapTag+'<p>Trascina per esplorare. Tocca una strada per passarci.</p><div class="maptools"><button data-act="zoomout" aria-label="Allontana">−</button><button data-act="zoomin" aria-label="Avvicina">+</button><button data-act="center" aria-label="Centra">'+icon('gps')+'</button><button data-act="route" class="'+(config.guide?'selected':'')+'">GPS '+(config.guide?'✓':'off')+'</button>'+(ride.waypoint?'<button data-act="direct">Togli tappa</button>':'')+'</div><div class="row">'+icon('pin')+'<span id="here"></span><b>'+metric(free&&!ride.waypoint?ride.odometer:ride.left)+'</b></div><div class="end">'+btn('close','Riprendi','play','primary')+'</div>'
 }else if(mode==='garage'){
  title.textContent='Officina';
  content='<div class="row">'+icon('spanner')+'<span>Disponibili</span><b class="coins">'+euro(config.bank)+'</b></div>'+parts.map(([name,desc,mark],i)=>{
   const lv=config.tune[i],price=cost(i),full=lv===3;
   return '<button data-act="buy" class="row upgrade '+(full?'maxed':'')+'" data-id="'+i+'" '+(full||price>config.bank?'disabled':'')+'>'+icon(mark)+'<span>'+name+'<small>'+desc+'</small><em>'+[1,2,3].map(l=>'<i class="'+(lv>=l?'level':'')+'"></i>').join('')+'</em></span><b>'+(full?'MAX':euro(price))+'</b></button>'
  }).join('')+'<p class="center">Ogni consegna finanzia i prossimi potenziamenti.</p>'
 }else if(mode==='options'){
  title.textContent='Opzioni';
  content=row('audioSetting','Audio',config.sound?'sound':'mute',icon(config.sound?'on':'off'))+
   row('assist','Stabilizza lo sterzo','wheel',icon(config.assist?'on':'off'))+
   row('cam',config.far?'Visuale alta':'Visuale vicina','cam')+
   row('light',config.dusk?'Tramonto':'Giorno',config.dusk?'moon':'sun')+
   row('help','Comandi','help')+'<button class="small" data-act="about">Mappa e crediti</button>'
 }else if(mode==='help'){
  title.textContent='Comandi';
  content=row('learn','Ripeti il tutorial','play')+'<p>Giallo per accelerare, rosso per frenare. Un tocco a sinistra o a destra sposta lo scooter, una pressione lunga lo fa girare. Puoi sterzare anche trascinando il dito sul gas. Scorri sul paesaggio per guardarti intorno.</p><p>Il radar suggerisce un percorso. Toccalo per cambiare itinerario o spegnere il GPS. Il tasto di inversione compare da fermo.</p><p>In curva il numero arancione è una velocità consigliata. Più vai forte, più spazio ti serve. Fermati entro 13 m dalla casa.</p><p>Schiva le buche e le auto. I sorpassi in serie e i gettoni aumentano il compenso. Il fulmine dà uno scatto. Il freno lo interrompe.</p><p>Le mance dipendono da puntualità e condizioni della pizza. Gli obiettivi facoltativi le aumentano. Se trovi un parcheggiatore abusivo puoi cambiare posto e fare un tratto a piedi.</p>'+(phone?'':'<p>Usa WASD o le frecce. Spazio frena, Maiusc attiva il turbo, U inverte, M apre la mappa, Esc mette in pausa, C cambia visuale.</p>')+'<div class="end">'+btn('close','OK','on','primary')+'</div>'
 }else if(mode==='about'){
  title.textContent='Mappa e crediti';
  content='<div class="about">© <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>. Dati del 29 dicembre 2026 via Geofabrik. <a download href="salerno.json">Mappa adattata</a> distribuita con licenza <a target="_blank" rel="noopener" href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a>.<p>Il gioco segue la rete percorribile del comune di Salerno. Edifici, traffico e percorsi sono adattati al gioco. Ordini, clienti e incontri coi parcheggiatori sono di fantasia. Le pizzerie sono punti sulla mappa e non sono affiliate al gioco. Non usare per la navigazione.</p>Rilievo ricampionato e filtrato da Tarquini S., I. Isola, M. Favalli, A. Battistini, G. Dotta (2023). <a target="_blank" rel="noopener" href="https://doi.org/10.13127/tinitaly/1.1">TINITALY 1.1</a>, INGV. <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.<p><a target="_blank" href="./three-LICENSE.txt">Three.js</a> · '+['Lobster','Racing Sans One','Barlow Condensed','Nunito Sans'].map(n=>'<a target="_blank" href="./'+n.replaceAll(' ','-').toLowerCase()+'-LICENSE.txt">'+n+'</a>').join(' · ')+'</p></div>'
 }else if(mode==='pause'){
  title.textContent='Pausa';
  content='<div class="row">'+icon('map')+'<span>'+safeRound()+'</span><b>'+(free?metric(ride.odometer):euro(ride.money))+'</b></div>'+
   (ride.job?'<p>'+ride.job.label+' · +'+euro(ride.job.prize)+'</p>':'')+(free?'':account())+row('garage','Officina','spanner','<b>'+euro(config.bank)+'</b>')+row('options','Opzioni e comandi','settings')+row('restart','Ricomincia','restart')+
   '<div class="end">'+btn('home','Menu','home')+btn('close','Riprendi','play','primary')+'</div>'
 }else{
  const won=mode==='finish';
  title.textContent=won?'Turno finito!':'Tempo scaduto';
  $('[data-act=close]').hidden=true;
  content=(won?'<div class="star">'+stars(ride.stars)+'</div>':'')+'<div class="amount">'+euro(ride.money)+'</div><p class="center">'+safeRound()+' · '+ride.done+'/3 · '+metric(ride.odometer)+'</p>'+
   account()+row('garage','Officina','spanner','<b>'+euro(config.bank)+'</b>')+(config.best[recordId()]?'<p class="center">Record '+euro(config.best[recordId()])+'</p>':'')+
   '<div class="end">'+btn('home','Menu','home')+(won?btn('restart','Riprova','restart')+btn('next',shop>=0?'Nuovi ordini':'Avanti','play','primary'):btn('restart','Riprova','restart','primary'))+'</div>'
 }
 body.innerHTML=content;
 if(mode==='gps')$('#here').textContent=(ride.waypoint?.out[0]||ride.e).r[0]||'Salerno';
 if(mode==='zones')zoneList();
 if(mode==='gps'||mode==='zones')paintAtlas()
}
function zoneList(){
 if(shop>=0){
  $('#list').innerHTML='<p>Tre consegne diverse a ogni turno.</p>'+places.map(([label],i)=>'<button data-act="shop" data-id="'+i+'" class="row">'+icon('pin')+'<span></span><b>'+((config.stars['p'+i]||0)?stars(config.stars['p'+i]):'')+'</b></button>').join('');
  all('#list .row span').forEach((el,i)=>el.textContent=places[i][0]);return
 }
 $('#list').innerHTML=free?'<p>Tocca la mappa per scegliere la partenza.</p><div class="row">'+icon('pin')+'<span id="origin"></span></div><div class="end">'+btn('play','Parti','play','primary')+'</div>':
 zones.map(([label],i)=>'<button data-act="zone" data-id="'+i+'" class="row '+(zone===i?'selected':'')+'"><span>'+(i+1)+' · '+label+'</span><b>'+stars(config.stars[i]||0)+'</b></button>').join('');
 if(free)$('#origin').textContent=(origin||points[zone]).out.find(e=>e.r[0])?.r[0]||'Salerno'
}
function paintAtlas(){
 let c=$('#atlas');if(!c)return;
 c.width=c.clientWidth*2;c.height=c.clientHeight*2;
 drawMap(c,data,ride,{gps:config.guide,view,atlas:modal==='zones',full:free||shop>=0,places:shop>=0?places:null,points,id:zone,origin:free?origin:shop>=0?places[shop][1]:null});
 if(modal==='gps'){
  let touch=null;
  c.onpointerdown=e=>{
   c.setPointerCapture(e.pointerId);
   touch={px:e.clientX,py:e.clientY,...c.view,pan:false}
  };
  c.onpointermove=e=>{
   if(!touch)return;
   let dx=e.clientX-touch.px,dy=e.clientY-touch.py;
   if(!touch.pan&&Math.hypot(dx,dy)<6)return;
   touch.pan=true;
   view={x:touch.x-2*dx/touch.scale,z:touch.z-2*dy/touch.scale,scale:touch.scale};
   drawMap(c,data,ride,{gps:config.guide,view})
  };
  c.onpointercancel=()=>touch=null;
  c.onpointerup=e=>{
   if(!touch||touch.pan){touch=null;return}
   touch=null;let b=c.getBoundingClientRect();
   let [x,z]=c.project((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);
   const p=net.near([x,z]);ride.via(p);config.guide=true;save();view=null;openPanel('gps')
  }
 }
 if(modal==='zones')c.onclick=e=>{
  let b=c.getBoundingClientRect(),[x,z]=c.project((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);
  if(shop>=0){
   let p={x,z};shop=places.indexOf(places.reduce((a,b)=>dist(p,a[1])<dist(p,b[1])?a:b));
   let sel=all('#list .row');sel.forEach((v,i)=>v.classList.toggle('selected',i===shop));sel[shop].scrollIntoView({block:'center'});paintAtlas();return
  }
  if(free)origin=net.near([x,z]);else{
   let p={x,z};zone=c.hits.indexOf(c.hits.reduce((a,b)=>dist(p,a)<dist(p,b)?a:b))
  }
  zoneList();paintAtlas();
  if(!free)$('#list .selected')?.scrollIntoView({block:'nearest'})
 }
}
function close(){
 if(modal==='garage'&&returnTo){openPanel(returnTo);return}
 if(modal==='zones'&&shop>=0)orders=nearbyOrders(places[shop][1]);
 if(modal==='finish'||modal==='timeout'){backHome();return}
 if(modal==='help'){openPanel('options');return}
 if((modal==='options'||modal==='about')&&state==='ride'){openPanel('pause');return}
 show(state)
}
function camera(){
 config.far=!config.far;stage.far=config.far;save();if(modal==='options')openPanel('options')
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('button[data-act]');if(!el||state==='loading')return;
 let a=el.dataset.act;
 if(a==='sound'||a==='audioSetting'){
  config.sound=audio.on=!audio.on;save();soundIcons();audio.enable();audio.fx('tap');if(modal==='options')openPanel('options');return
 }
 audio.enable();audio.fx('tap');
 switch(a){
  case 'buy':{
   if(modal!=='garage')break;
   let i=Number(el.dataset.id),price=cost(i);
   if(price<=config.bank&&config.tune[i]<3){config.bank-=price;config.tune[i]++;save();audio.fx('drop');openPanel('garage')}
   break
  }
  case 'learn':config.school=0;save();if(state==='ride')start();else{free=false;shop=-1;zone=0;start()}break;
  case 'skip':config.school=9;save();slow=1;lesson('');break;
  case 'boost':if(!modal&&state==='ride')ride.turbo();break;
  case 'center':view=null;paintAtlas();break;
  case 'zoomin':case 'zoomout':{
   const v=$('#atlas').view;view={...v,scale:clamp(v.scale*(a==='zoomin'?1.65:1/1.65),.038,6)};paintAtlas();break
  }
  case 'route':config.guide=!config.guide;save();openPanel('gps');break;
  case 'direct':ride.via(null);view=null;openPanel('gps');break;
  case 'screen':try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}break;
  case 'pay':case 'walk':if(!modal&&ride.encounter){ride.resolveParking(a==='pay');latest=performance.now();stage.render(0,false)}break;
  case 'play':if(shop>=0)orders=nearbyOrders(places[shop][1]);start();break;
  case 'restart':start();break;
  case 'close':close();break;
  case 'next':if(shop>=0)orders=nearbyOrders(places[shop][1]);else zone=(zone+1)%zones.length;free=false;start();break;
  case 'home':backHome();break;
  case 'shop':shop=Number(el.dataset.id);orders=nearbyOrders(places[shop][1]);free=false;origin=null;start();break;
  case 'shops':shop=0;free=false;orders=nearbyOrders(places[shop][1]);openPanel('zones');break;
  case 'zone':shop=-1;zone=Number(el.dataset.id);free=false;origin=null;start();break;
  case 'career':case 'free':shop=-1;free=a==='free';if(free)origin=points[zone];openPanel('zones');break;
  case 'uturn':ride.reverse();break;
  case 'cam':camera();break;
  case 'light':config.dusk=!config.dusk;stage.light(config.dusk);stage.render(0,state==='home');save();openPanel('options');break;
  case 'assist':config.assist=!config.assist;ride.assist=config.assist;save();openPanel('options');break;
  default:openPanel(a)
 }
});
if(!document.fullscreenEnabled)$('[data-act=screen]').hidden=true;
document.addEventListener('fullscreenchange',syncScreen);
window.addEventListener('contextmenu',e=>e.preventDefault());
const codes={ArrowUp:'gas',ArrowDown:'brake',ArrowLeft:'left',ArrowRight:'right',KeyW:'gas',KeyS:'brake',Space:'brake',KeyA:'left',KeyD:'right'};

// Preserve brief thumb taps between two animation frames. A continuous
// press takes precedence over the buffered input, including a reversal.
function pressed(key){
 if(key==='left'||key==='right'){dir=key==='left'?-1:1;pulse=.225}
}
function controls(){
 let active=new Set(keys),drag=0;
 for(let p of pointers.values()){active.add(p.key);if(p.steer)drag=p.steer}
 for(let el of all('.key'))el.classList.toggle('pressed',active.has(el.dataset.key));
 return {gas:active.has('gas'),brake:active.has('brake'),steer:drag||Number(active.has('right'))-Number(active.has('left'))}
}
for(let n of all('.key')){
 n.onpointerdown=e=>{
  if(modal||state!=='ride'||ride.encounter||ride.hold>0)return;e.preventDefault();audio.enable();n.setPointerCapture(e.pointerId);
  let key=n.dataset.key;pressed(key);pointers.set(e.pointerId,{key,x:e.clientX,steer:0});n.classList.add('pressed')
 };
 n.onpointermove=e=>{
  let p=pointers.get(e.pointerId);if(!p)return;
  if(p.key==='gas'){
   let d=e.clientX-p.x,v=abs(d)<11?0:clamp(d/39,-1,1);
   p.steer=v
  }
  if(p.key==='left'||p.key==='right'){
   let key=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]')?.dataset.key;
   if((key==='left'||key==='right')&&p.key!==key){p.key=key;pressed(key)}
  }
 };
 n.onlostpointercapture=n.onpointerup=n.onpointercancel=e=>{pointers.delete(e.pointerId);n.classList.remove('pressed')}
}
const pane=$('#hud');
pane.addEventListener('pointerdown',e=>{
 if(modal||state!=='ride'||ride.encounter||ride.hold||e.target.closest('button')||looking)return;
 looking={id:e.pointerId,x:e.clientX};
 pane.setPointerCapture(e.pointerId)
});
pane.addEventListener('pointermove',e=>{
 if(looking?.id!==e.pointerId)return;
 stage.freeLook=clamp((looking.x-e.clientX)*4.7/min(innerWidth,610),-Math.PI,Math.PI)
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])pane.addEventListener(event,e=>{
 if(looking?.id===e.pointerId){stage.freeLook=0;looking=null}
});
onkeydown=e=>{
 if(e.code==='Escape'&&!e.repeat){if(modal)close();else if(state==='ride')openPanel('pause');return}
 if(modal||state==='loading')return;
 if(state==='home'){if(e.code==='Enter'&&document.activeElement===document.body){audio.enable();start()}return}
 if(ride.encounter||ride.hold>0)return;
 if(e.code.startsWith('Shift')&&!e.repeat)ride.turbo();
 if(e.code==='KeyC'&&!e.repeat)camera();
 if(e.code==='KeyM'&&!e.repeat)openPanel('gps');
 if(e.code==='KeyP'&&!e.repeat)openPanel('pause');
 if(e.code==='KeyU'&&!e.repeat)ride.reverse();
 if(codes[e.code]){e.preventDefault();let k=codes[e.code];keys.add(k);if(!e.repeat)pressed(k)}
};
onkeyup=e=>keys.delete(codes[e.code]);
function pause(){resetKeys();if(!modal&&state==='ride'&&!ride.finished)openPanel('pause')}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',pause);
$('#world').addEventListener('webglcontextlost',event=>{event.preventDefault();pause()});
$('#world').addEventListener('webglcontextrestored',()=>{stage.resize();stage.render(0,state==='home')});
window.addEventListener('resize',()=>{stage.resize();paintAtlas();stage.render(0,state==='home')});
const lessons={
 go:['#gas','<b>Tieni premuto il giallo</b> per partire. Porta la pizza alla casa rossa.'],
 free:['#gas','<b>Tieni premuto il giallo.</b> Qui puoi esplorare senza tempo limite.'],
 steer:['#left','<b>Premi un attimo a sinistra</b> per schivare la buca. Poi rilascia.'],
 freeSteer:['#left, #rightKey','<b>Tocco breve</b> per spostarti. Tieni premuto per curvare.'],
 gps:['#radar','<b>La strada la scegli tu.</b> Il GPS ricalcola. Tocca il radar per cambiare percorso.'],
 turbo:['#power','<b>Tocca il fulmine</b> per il turbo. Il freno lo interrompe.'],
 brake:['#brake','<b>Frena col rosso.</b> Fermati entro 13 m dalla casa per consegnare.'],
 curve:['#brake','<b>Rallenta prima della curva.</b> La velocità arancione è un consiglio.'],
 turnL:['#left','<b>Svolta a sinistra</b> tenendo premuto. Rilascia quando sei in linea.'],
 turnR:['#rightKey','<b>Svolta a destra</b> tenendo premuto. Rilascia quando sei in linea.']
};
function lesson(id){
 if(coach===id)return;
 coach=id;for(let el of all('.teach'))el.classList.remove('teach');
 $('#coach').hidden=!id;if(!id)return;
 let [selector,copy]=lessons[id];
 $('#lesson').innerHTML=copy;
 for(let el of all(selector))el.classList.add('teach')
}
function teach(r,stop,curve,turn){
 slow=1;
 if(config.school>=9||r.encounter||r.hold||r.finished)return lesson('');
 if(!r.move&&r.done===0)return lesson(free?'free':'go');
 if(stop&&r.done===0){
  if(r.v>6)slow=.58;
  return lesson('brake')
 }
 if(curve&&turn.m<39&&turn.m>7&&!seenCurve){
  slow=.56;return lesson('curve')
 }
 if(curve&&turn.m<=7&&!seenCurve){
  slow=.49;return lesson(turn.angle<0?'turnL':'turnR')
 }
 if(coach==='turnL'||coach==='turnR'){
  seenCurve=true;
  if(r.done&&!free){config.school=9;save()}
 }
 if(!r.done){
  if(r.odometer<42)return r.odometer>1?lesson('gps'):lesson('');
  if(r.odometer<75&&steerTime<.11){
   slow=.56;
   return lesson(free||shop>=0||zone!==0?'freeSteer':'steer')
  }
  if(r.odometer<135)return lesson('');
  if(!usedPower&&r.charge>=.99&&r.odometer<215&&r.left>78)return lesson('turbo')
 }
 if(r.done>=2&&!free){config.school=9;save()}
 lesson('')
}
function hud(t){
 let r=ride,secs=Math.ceil(r.time);
 if(!r.free){
  $('#done').textContent=r.done;$('#seconds').textContent=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0');$('#time').classList.toggle('warn',secs<16)
 }
 $('#uturn').hidden=!(r.v<2&&!r.hold);
 $('#speed strong').textContent=Math.round(r.v*3.6);$('#speedbar').style.strokeDashoffset=100-min(100,r.v*100/(r.maxSpeed+7));
 $('#power').style.setProperty('--p',360*r.charge+'deg');
 $('#power').classList.toggle('charged',r.charge>=.99);$('#power').classList.toggle('burn',r.boost>0);
 $('#rush').classList.toggle('on',r.boost>0);
 let turn=r.instr,a=turn?.angle||0,gps=config.guide&&(!free||r.waypoint),notify=gps&&turn&&turn.m<112&&turn.m<r.left-10&&r.range>15;
 let curve=notify&&abs(a)>.53&&abs(a)<2.6;
 const safe=curve?clamp(Math.sqrt(21.8*r.grip*(turn.w*.6+1)/Math.tan(abs(a)*.5)),5.4,16):0;
 const speedAdvice=Math.round(safe*3.6);
 let braking=curve&&turn.m<max(config.school<9&&!seenCurve?39:15,(r.v*r.v-safe*safe)/(2*r.brakes)+r.v*.83+6);
 let arrow=notify?abs(a)>2.58?'uturn':a>0?'turnR':'turnL':!gps?'gps':r.left<52?'pin':'straight';
 if(prevKey!==arrow){$('#routeArrow').innerHTML=icon(arrow);prevKey=arrow}
 $('#meters').textContent=metric(notify?max(0,turn.m):gps?r.left:free?r.odometer:r.range);
 let road=(!gps?r.e.r[0]:notify?turn.name||r.e.r[0]:r.waypoint?r.waypoint.out[0].r[0]:r.address)||'Salerno';
 if(road.length>18)road=road.replace(/^Piazzale /,'P.le ').replace(/^Lungomare /,'L.mare ').replace(/^Piazza /,'P.za ').replace(/^Corso /,'C.so ').replace(/^(Via|Viale|C.so|L.mare|P.le) ([A-Z])[a-z]+ /,'$1 $2. ');
 $('#road').textContent=braking?'≈ '+speedAdvice+' km/h':road;
 $('#nav').classList.toggle('braking',!!braking);
 if(t-minimapAt>(stage.cpu?150:86)){
  if(!radarCenter||dist(r,radarCenter)>68){radarCenter={x:r.x,z:r.z};near=net.nearby(r,3).filter(e=>!e.rev||e.a.i<e.b.i)}
  drawMap($('#mini'),data,r,{mini:true,near:near.includes(r.e)||near.includes(r.e.rev)?near:[...near,r.e],gps:config.guide});minimapAt=t
 }
 let dx=r.goal?r.goal.x-r.x:0,dz=r.goal?r.goal.z-r.z:0;
 let approaching=r.range<14||dx*Math.sin(r.heading)-dz*Math.cos(r.heading)>0;
 let stop=r.range<9+r.v*r.v/(2*r.brakes)+r.v*.30||r.range<=13.7;
 stop=stop&&approaching&&!r.hold&&!r.encounter;
 if(stop&&!firstBrake){firstBrake=true;audio.fx('brake')}
 $('#gas').classList.toggle('hint',!r.move&&!r.hold);
 $('#brake').classList.toggle('hint',stop||!!braking&&r.v>safe+.6);
 $('#speed').classList.toggle('warn',!!braking&&r.v>safe+.6);
 teach(r,stop,curve,turn);
 let hint='',tone='';
 if(stop){hint=r.v<1.6?'Lascia il gas':'Frena!';tone='alert'}
 else if(r.range<23&&approaching&&r.v<2)hint='Ancora '+metric(r.range-12);
 else if(!free&&!approaching&&r.range<41)hint='Casa alle spalle · Fermati e inverti';
 else if(r.wrong){hint='Contromano';tone='alert'}
 else if(braking&&r.v>safe+1){hint='Rallenta · '+speedAdvice+' km/h';tone='alert'}
 else if(r.hint&&r.hint.m<max(19,r.v*2.15)){
  hint=({buca:'Buca',lavori:'Lavori',incidente:'Incidente'})[r.hint.kind]+' · '+metric(r.hint.m);tone='alert'
 }
 else if(!r.move&&r.job){hint=r.job.label+' · +'+euro(r.job.prize);tone='good'}
 else if(!r.move&&shop>=0&&r.done===0)hint=roundName();
 else if(!r.move&&r.free)hint='Scorri per guardarti intorno';
 if(r.hold||r.encounter)hint='';
 if(!prompt||t>=until||stop||tone==='alert'){
  prompt='';
  $('#flash').textContent=hint;$('#flash').className=tone
 }
}
let avg=0,frames=0;
function frame(time){
 let delta=(time-latest)/1000;
 if(modal||document.hidden||state==='loading'||state==='home'&&delta<(stage.cpu?.34:.045)){requestAnimationFrame(frame);return}
 let dt=clamp(delta,0,stage.cpu?.3:.12);latest=time;
 if(state==='ride'){
  let ctrl=controls();
  if(Math.abs(ctrl.steer)>.2)steerTime+=dt;
  let elapsed=dt*(ride.hold||ride.encounter?1:slow),n=Math.ceil(elapsed/.023);
  for(let i=0;i<n&&!modal;i++){
   let step=elapsed/n,steer=ctrl.steer||(pulse>0?dir:0);
   ride.step(step,{...ctrl,steer});pulse=max(0,pulse-step)
  }
  if(!modal){
   audio.motor(ride.v,ctrl.gas,!ride.encounter&&!ride.hold);hud(time);
   avg+=min(delta,.25);frames++;
   if((frames>=34||stage.cpu&&frames>=6&&avg/frames>.10)&&time-lastResize>1700){
    let fps=frames/avg;avg=0;frames=0;
    let s=stage.scale,limit=stage.cpu?.42:.58;
    if(fps<(stage.cpu?17:33))s=max(limit,s*.87);
    else if(fps>(stage.cpu?29:54))s=min(stage.cpu?.83:1,s*1.065);
    if(abs(s-stage.scale)>.013){stage.scale=s;lastResize=time;stage.resize()}
   }
   stage.render(dt,false,ctrl.brake);
  }
 }else stage.render(dt,true);
 requestAnimationFrame(frame)
}
soundIcons();syncScreen();show('home');requestAnimationFrame(frame)
