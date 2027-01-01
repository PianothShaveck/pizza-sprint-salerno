import {recentTracks} from './traccia.js'
import {clock} from './sfida.js'
import {INCONTRI} from './incontri.js'
import {drawMap,icon,metric} from './ui.js'
import {mapGestures,mapScale} from './mappa.js'
import {roadPin,flipPin,streetIndex,streetMatches,addressMatches,nearbyPlaces,categories,approachPin} from './giro.js'
import {zones,dist,clamp} from './corsa.js'

// A selection is a preview until the rider explicitly chooses a route or
// a transfer. Closing the sheet must never edit the ride or its destination.
const button=(act,art,text='',label=text)=>'<button data-tour="'+act+'" aria-label="'+label+'">'+
 (art?icon(art):'')+text+'</button>'
const tools=button('minus',null,'−','Allontana')+button('plus',null,'+','Avvicina')+
 button('centre','gps','','Centra')+button('all','map','','Tutta Salerno')
const switches=button('traffic','car','Traffico')+button('people','crowd','Persone')
export function tourToggles(){
 return '<div class="tourToggles">'+switches+'</div>'
}
export function updateToggles(root,config){
 for(const [act,key] of [['traffic','tourTraffic'],['people','tourPeople'],['guide','tourGuide']]){
  root.querySelector('[data-tour="'+act+'"]')?.setAttribute('aria-pressed',String(config[key]))
 }
}
function drawSpot(canvas,pin,color='#ffce48'){
 const {x,z,scale}=canvas.view
 const ctx=canvas.getContext('2d')
 ctx.save()
 ctx.resetTransform()
 ctx.translate((pin.x-x)*scale+canvas.width/2,(pin.z-z)*scale+canvas.height/2)
 ctx.rotate(pin.e.dir)
 ctx.fillStyle=color;ctx.strokeStyle='#112843';ctx.lineWidth=5
 ctx.beginPath();ctx.arc(0,0,20,0,Math.PI*2);ctx.fill();ctx.stroke()
 ctx.beginPath();ctx.moveTo(-11,9);ctx.lineTo(0,-12);ctx.lineTo(11,9);ctx.lineTo(0,5);ctx.closePath()
 ctx.fillStyle='#112843';ctx.fill()
 ctx.strokeStyle=color;ctx.lineWidth=3
 ctx.beginPath();ctx.arc(0,0,27,0,Math.PI*2);ctx.stroke()
 ctx.restore()
}
const labels=[
 ...zones.map(([name,point])=>[name,point]),
 ['Mercatello',[3327,1169]],['Porto',[-648,-475]]
]
// Use the nearest printed area label only within walking distance.
// Outside those neighbourhoods avoid guessing a street or district.
export function nearbyLabel({x,z}){
 let name='Salerno',best=550*550
 for(const [text,[px,pz]] of labels){
  const d=(x-px)**2+(z-pz)**2
  if(d<best){best=d;name=text}
 }
 return name
}
export class TourMap{
 constructor({data,ride,sights,config,choose,toggle}){
  this.data=data;this.ride=ride;this.sights=sights;this.config=config;this.choose=choose;this.toggle=toggle
  this.net=ride.net
 }
 open(root,live,pin){
  root.classList.remove('searching')
  this.root=root;this.live=live;this.post=null;this.pin=live?null:pin
  this.timed=false;this.replay=null;this.tracks=recentTracks(this.net)
  const p=live?this.ride:pin
  this.view={x:p.x,z:p.z,scale:live?1.08:.83}
  root.innerHTML='<div class="tourMap"><canvas id="atlas" aria-label="Mappa di Salerno"></canvas>'+
   '<div class="tourZoom">'+tools+'</div></div>'+
   '<div class="tourInfo"><div class="tourSearch">'+button('search','search','','Cerca via o luogo')+
    '<div class="tourScroll">'+button('browse','compass','Luoghi')+'</div></div>'+
    '<div class="tourLookup" hidden><label>'+icon('search')+'<input autocomplete="off" type="search" placeholder="Via, luogo o persona" aria-label="Via o luogo" maxlength="64"></label>'+
    button('cancel','left','','Torna alla mappa')+
    '<div class="tourFilters" hidden><select aria-label="Tipo di luogo"><option value="">Tutti i luoghi</option>'+
    categories.map(label=>'<option>'+label+'</option>').join('')+'</select><small>Dal centro mappa</small></div>'+
    '<div class="tourResults"></div></div>'+
    '<div class="tourStreet">'+icon('pin')+'<span aria-live="polite"></span>'+button('timed','clock','','Cronometra il tragitto')+button('flip','swap','','Inverti direzione')+'</div>'+
    tourToggles()+'<div class="trackInfo" hidden></div><div class="tourActions"></div></div>'
  this.canvas=root.querySelector('#atlas')
  for(const [id,t] of this.tracks.entries()){
   const b=document.createElement('button')
   b.innerHTML=icon('clock')+clock(t.time);b.dataset.tour='personal';b.dataset.id=id
   b.setAttribute('aria-label','Riprova · '+t.from.name+' → '+t.to.name+' · '+clock(t.time))
   root.querySelector('.tourScroll').appendChild(b)
  }
  for(const [i,[name]] of labels.entries()){
   const b=document.createElement('button')
   b.textContent=name;b.dataset.tour='area';b.dataset.id=i
   root.querySelector('.tourScroll').appendChild(b)
  }
  const input=root.querySelector('input')
  input.oninput=()=>this.search(input.value)
  root.querySelector('select').onchange=()=>this.search(input.value)
  input.onkeydown=e=>{
   if(e.key==='Escape'){e.stopPropagation();this.lookup(false)}
   if(e.key==='Enter'){e.preventDefault();root.querySelector('[data-tour=match]')?.click()}
  }
  this.canvas.onwheel=e=>{
   e.preventDefault()
   const c=this.canvas,b=c.getBoundingClientRect()
   const [x,z]=c.project((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)
   this.zoom(e.deltaY>0?.77:1.3,x,z)
  }
  this.render();this.resize()
 }
 lookup(visible,browse=false){
  const root=this.root,field=root.querySelector('input')
  root.querySelector('.tourLookup').hidden=!visible
  root.querySelector('.tourSearch').hidden=visible
  root.classList.toggle('searching',visible)
  if(visible){
   this.browse=browse
   root.querySelector('select').value=''
   field.value='';this.search('')
   if(!browse)field.focus({preventScroll:true})
  }
  else field.blur()
 }
 search(query){
  const s=query.toLowerCase().trim()
  const browse=this.browse&&!s
  this.root.querySelector('.tourFilters').hidden=!browse
  const reference=browse?this.view:this.live?this.ride:this.pin
  if(browse){
   const places=nearbyPlaces(reference,this.root.querySelector('select').value)
   this.showResults(places,reference,'')
   return
  }
  const contacts=this.config.tourPeople?INCONTRI.filter(p=>(p.nome+' '+p.luogo).toLowerCase().includes(s))
   .map(p=>({name:p.nome,pin:roadPin(this.net,p.x,p.z),post:p})):[]
  const entries=this.sights.filter(p=>p.name.toLowerCase().includes(s))
   .map(p=>({name:p.name,pin:roadPin(this.net,p.x,p.z)}))
  if(s.length>=2){
   this.streets??=streetIndex(this.net)
   entries.push(...addressMatches(this.net,s),...streetMatches(this.streets,s,8))
  }
  if(!s){
   entries.push(...contacts,...nearbyPlaces(reference).slice(0,12))
   entries.sort((a,b)=>dist(reference,a.pin||a)-dist(reference,b.pin||b))
  }else entries.push(...contacts)
  this.showResults(entries,reference,s)
 }
 showResults(entries,reference,s){
  const list=this.root.querySelector('.tourResults')
  this.results=entries
  list.replaceChildren();list.scrollTop=0
  if(!entries.length)list.textContent=s.length<2?'Scrivi almeno due lettere':'Nessun risultato'
  for(const [i,p] of entries.entries()){
   const b=document.createElement('button')
   b.innerHTML=icon(p.post?'chat':p.words?'pin':'picture')+'<span></span><small></small>'
   b.querySelector('span').textContent=p.name
   b.querySelector('small').textContent=metric(dist(reference,p.pin||p))
   b.dataset.tour='match';b.dataset.id=i
   list.appendChild(b)
  }
 }
 render(){
  const {root,live,pin,ride:r}=this
  updateToggles(root,this.live?{...this.config,tourTraffic:r.tourTraffic}:this.config)
  const name=pin?pin.name:r.waypoint?'Tappa · '+(r.waypoint.name||r.waypoint.out[0]?.r[0]||'Salerno'):'Tocca la mappa per spostarti'
  root.querySelector('.tourStreet span').textContent=this.post?.nome||name
  root.querySelector('[data-tour=flip]').hidden=!pin?.e.rev||!!this.replay||this.timed
  const timer=root.querySelector('[data-tour=timed]')
  const canRace=live&&pin&&dist(r,pin)>=80
  timer.hidden=!canRace||!!this.replay||this.timed
  timer.setAttribute('aria-pressed',String(this.timed))
  const actions=root.querySelector('.tourActions')
  const info=root.querySelector('.trackInfo')
  info.hidden=!this.replay;root.querySelector('.tourToggles').hidden=!!this.replay
  if(this.replay){
   const {from:start,traffic,wet,bike}=this.replay
   info.textContent=[traffic?'Traffico':'Senza auto',wet?'Bagnato':'Asciutto',bike&&('Record · '+bike)].filter(Boolean).join(' · ')
   root.querySelector('.tourStreet span').textContent=start.name===pin.name?
    pin.name+' · '+metric(dist(start,pin)):start.name+' → '+pin.name
   actions.innerHTML=button('cancelRun',null,'Indietro')+button('race','clock',clock(this.replay.time))
  }else if(this.timed&&!canRace){
   root.querySelector('.tourStreet span').textContent=pin?'Più lontano · Minimo 80 m':'Scegli l’arrivo · Minimo 80 m'
   actions.innerHTML=button('timed',null,'Annulla')+button('resume','play','Riprendi')
  }else if(this.timed){
   root.querySelector('.tourStreet span').textContent='Da qui · '+(this.post?.nome||pin.name)
   actions.innerHTML=button('timed',null,'Annulla')+button('race','clock','Avvia crono')
  }else if(!live){
   actions.innerHTML=button('start','play','Parti')
  }else if(pin){
   actions.innerHTML=button('waypoint','gps','Tappa GPS')+button('jump','teleport','Teletrasporto')
   actions.querySelector('[data-tour=waypoint]').disabled=dist(r,pin)<14
  }else{
   actions.innerHTML=(r.waypoint?button('remove','close','Tappa')+button('guide',null,'GPS'):button('timed','clock','Cronometro'))+button('resume','play','Riprendi')
   updateToggles(root,this.config)
  }
 }
 resize(){
  const c=this.canvas
  if(!c?.isConnected)return
  c.cancelGesture?.()
  c.width=c.clientWidth*2;c.height=c.clientHeight*2
  this.paint()
  c.cancelGesture=mapGestures(c,next=>{
   next.x=clamp(next.x,-2250,9750);next.z=clamp(next.z,-6650,5280)
   this.view=next;this.paint()
  },e=>{
   const b=c.getBoundingClientRect()
   const [x,z]=c.project((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)
   const hit=this.bubbles.find(p=>Math.hypot((x-p.x)*c.view.scale,(z-p.z)*c.view.scale+34)<35)
   if(hit){
    this.select(roadPin(this.net,hit.x,hit.z),Math.max(c.view.scale,1.35),hit)
    return
   }
   const pin=roadPin(this.net,x,z)
   if(!pin||pin.distance>Math.min(500,Math.max(28,53/c.view.scale))){
    if(this.live)this.select(null)
    this.root.querySelector('.tourStreet span').textContent=this.pin?'Partenza · '+this.pin.name:'Scegli una strada di Salerno'
    return
   }
   this.select(pin,c.view.scale<.34?1:0)
  })
 }
 paint(){
  const c=this.canvas
  const {x,z,scale}=this.view
  const hits=this.bubbles=[]
  if(this.config.tourPeople&&scale>.33){
   for(const p of INCONTRI){
    const u=(p.x-x)*scale+c.width/2,v=(p.z-z)*scale+c.height/2-34
    if(u<20||u>c.width-20||v<18||v>c.height-18||u>c.width-210&&v<210)continue
    if(hits.some(q=>dist(p,q)*scale<60))continue
    if(this.pin&&Math.hypot((this.pin.x-p.x)*scale,(this.pin.z-p.z)*scale+34)<46)continue
    hits.push(p)
   }
  }
  drawMap(c,this.data,this.ride,{atlas:!this.live,full:true,points:[],tour:true,posts:hits,pin:this.pin,
   sights:this.view.scale>.24?this.sights:[],found:this.config.found,view:this.view,gps:this.config.tourGuide})
  const ctx=c.getContext('2d')
  for(const p of hits){
   ctx.save();ctx.resetTransform()
   ctx.translate((p.x-x)*scale+c.width/2,(p.z-z)*scale+c.height/2-34)
   ctx.fillStyle=this.config.visits[p.id]?'#77f1d8':'#ffe49e'
   ctx.strokeStyle='#112843';ctx.lineWidth=4
   ctx.beginPath();ctx.roundRect(-22,-17,44,34,11);ctx.fill();ctx.stroke()
   ctx.beginPath();ctx.moveTo(-10,14);ctx.lineTo(-10,26);ctx.lineTo(3,14);ctx.fill()
   ctx.fillStyle='#112843'
   for(let j=-1;j<2;j++){ctx.beginPath();ctx.arc(10*j,0,3.2,0,7);ctx.fill()}
   ctx.restore()
  }
  if(this.replay)drawSpot(c,this.replay.from,'#59f7e1')
  if(this.pin)drawSpot(c,this.pin)
 }
 select(pin,scale,post=null){
  this.post=post;this.replay=null
  this.pin=pin
  if(scale)this.view={x:pin.x,z:pin.z,scale}
  this.render();this.resize()
 }
 zoom(f,x=this.view.x,z=this.view.z){
  const v=this.view,scale=mapScale(v.scale*f)
  this.view={x:x+(v.x-x)*v.scale/scale,z:z+(v.z-z)*v.scale/scale,scale}
  this.resize()
 }
 action(a,i){
  const r=this.ride
  if(a==='personal'&&this.tracks[i]){
   const {from,to}=this.tracks[i]
   if(!this.replay)this.before={pin:this.pin,post:this.post,view:this.view}
   this.pin=to;this.post=null;this.timed=false;this.replay=this.tracks[i]
   const c=this.canvas
   this.view={x:(from.x+to.x)/2,z:(from.z+to.z)/2,
    scale:mapScale(Math.min(c.width/(Math.abs(from.x-to.x)*1.5+220),c.height/(Math.abs(from.z-to.z)*1.5+220)))}
   this.render();this.resize()
  }else if(a==='cancelRun'){
   const {pin,view,post}=this.before
   this.view=view;this.select(pin,0,post)
  }else if(a==='race')this.choose('race',this.pin,this.replay)
  else if(a==='timed'){this.timed=!this.timed;this.render()}
  else if(a==='area'){
   const [x,z]=labels[i][1]
   this.select(roadPin(this.net,x,z),.89)
  }else if(a==='match'){
   const p=this.results[i];this.lookup(false);this.select(p.pin||approachPin(this.net,p),1.56,p.post)
  }else if(a==='flip')this.select(flipPin(this.pin),0,this.post)
  else if(a==='browse')this.lookup(true,true)
  else if(a==='search'||a==='cancel')this.lookup(a==='search')
  else if(a==='plus'||a==='minus')this.zoom(a==='plus'?1.72:1/1.72)
  else if(a==='centre'){
   const p=this.live?r:this.pin
   this.view={x:p.x,z:p.z,scale:1.36};this.select(this.live?null:p)
  }else if(a==='all'){
   this.view={x:3726,z:-703,scale:Math.min(this.canvas.width/12400,this.canvas.height/11800)}
   this.resize()
  }else if(a==='guide'||a==='traffic'||a==='people'){
   this.toggle(a);if(!this.config.tourPeople)this.post=null;this.render();this.paint()
  }else this.choose(a,this.pin)
 }
}
