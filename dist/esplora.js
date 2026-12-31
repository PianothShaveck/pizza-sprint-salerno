import {drawMap,icon} from './ui.js'
import {mapGestures,mapScale} from './mappa.js'
import {roadPin,flipPin,streetIndex,streetMatches} from './giro.js'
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
function drawSpot(canvas,pin){
 const {x,z,scale}=canvas.view
 const ctx=canvas.getContext('2d')
 ctx.save()
 ctx.resetTransform()
 ctx.translate((pin.x-x)*scale+canvas.width/2,(pin.z-z)*scale+canvas.height/2)
 ctx.rotate(pin.e.dir)
 ctx.fillStyle='#ffce48';ctx.strokeStyle='#112843';ctx.lineWidth=5
 ctx.beginPath();ctx.arc(0,0,20,0,Math.PI*2);ctx.fill();ctx.stroke()
 ctx.beginPath();ctx.moveTo(-11,9);ctx.lineTo(0,-12);ctx.lineTo(11,9);ctx.lineTo(0,5);ctx.closePath()
 ctx.fillStyle='#112843';ctx.fill()
 ctx.strokeStyle='#ffce48';ctx.lineWidth=3
 ctx.beginPath();ctx.arc(0,0,27,0,Math.PI*2);ctx.stroke()
 ctx.restore()
}
const labels=[
 ...zones.map(([name,point])=>[name,point]),
 ['Mercatello',[3327,1169]],['Porto',[-648,-475]]
]
export class TourMap{
 constructor({data,ride,sights,config,choose,toggle}){
  this.data=data;this.ride=ride;this.sights=sights;this.config=config;this.choose=choose;this.toggle=toggle
  this.net=ride.net
 }
 open(root,live,pin){
  this.root=root;this.live=live;this.pin=live?null:pin
  const p=live?this.ride:pin
  this.view={x:p.x,z:p.z,scale:live?1.08:.83}
  root.innerHTML='<div class="tourMap"><canvas id="atlas" aria-label="Mappa di Salerno"></canvas>'+
   '<div class="tourZoom">'+tools+'</div></div>'+
   '<div class="tourInfo"><div class="tourSearch">'+button('search','search','','Cerca via o luogo')+
    '<div class="tourScroll"></div></div>'+
    '<div class="tourLookup" hidden><label>'+icon('search')+'<input autocomplete="off" type="search" placeholder="Via o luogo" aria-label="Via o luogo" maxlength="64"></label>'+
    button('cancel','close','','Chiudi ricerca')+'<div class="tourResults"></div></div>'+
    '<div class="tourStreet">'+icon('pin')+'<span aria-live="polite"></span>'+button('flip','swap','','Inverti direzione')+'</div>'+
    tourToggles()+'<div class="tourActions"></div></div>'
  this.canvas=root.querySelector('#atlas')
  for(const [i,[name]] of labels.entries()){
   const b=document.createElement('button')
   b.textContent=name;b.dataset.tour='area';b.dataset.id=i
   root.querySelector('.tourScroll').appendChild(b)
  }
  const input=root.querySelector('input')
  input.oninput=()=>this.search(input.value)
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
 lookup(visible){
  const root=this.root,field=root.querySelector('input')
  root.querySelector('.tourLookup').hidden=!visible
  root.querySelector('.tourSearch').hidden=visible
  root.classList.toggle('searching',visible)
  if(visible){field.value='';this.search('');field.focus({preventScroll:true})}
  else field.blur()
 }
 search(query){
  const list=this.root.querySelector('.tourResults')
  const s=query.toLowerCase().trim()
  const entries=this.sights.filter(p=>p.name.toLowerCase().includes(s))
   .map(p=>({name:p.name,pin:roadPin(this.net,p.x,p.z)}))
  if(s.length>=2){
   this.streets??=streetIndex(this.net)
   entries.push(...streetMatches(this.streets,s,8))
  }
  this.results=entries
  list.replaceChildren();list.scrollTop=0
  if(!entries.length)list.textContent=s.length<2?'Scrivi almeno due lettere':'Nessuna via trovata'
  for(const [i,p] of entries.entries()){
   const b=document.createElement('button')
   b.textContent=p.name;b.dataset.tour='match';b.dataset.id=i
   list.appendChild(b)
  }
 }
 render(){
  const {root,live,pin,ride:r}=this
  updateToggles(root,this.config)
  const name=pin?pin.name:r.waypoint?'Tappa · '+(r.waypoint.out[0]?.r[0]||'Salerno'):'Tocca la mappa per spostarti'
  root.querySelector('.tourStreet span').textContent=name
  root.querySelector('[data-tour=flip]').hidden=!pin?.e.rev
  const actions=root.querySelector('.tourActions')
  if(!live){
   actions.innerHTML=button('start','play','Parti')
  }else if(pin){
   actions.innerHTML=button('waypoint','gps','Tappa GPS')+button('jump','teleport','Teletrasporto')
   actions.querySelector('[data-tour=waypoint]').disabled=dist(r,pin.node)<14
  }else{
   actions.innerHTML=(r.waypoint?button('remove','close','Tappa')+button('guide',null,'GPS'):'')+button('resume','play','Riprendi')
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
   let pin=roadPin(this.net,x,z)
   if(!pin||pin.distance>Math.min(500,Math.max(28,53/c.view.scale))){
    if(this.live)this.select(null);
    this.root.querySelector('.tourStreet span').textContent='Scegli una strada di Salerno'
    return
   }
   this.select(pin,c.view.scale<.34?1:0)
  })
 }
 paint(){
  const c=this.canvas
  drawMap(c,this.data,this.ride,{atlas:!this.live,full:true,points:[],tour:true,
   sights:this.view.scale>.24?this.sights:[],found:this.config.found,view:this.view,gps:this.config.tourGuide})
  if(this.pin)drawSpot(c,this.pin)
 }
 select(pin,scale){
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
  if(a==='area'){
   const [x,z]=labels[i][1]
   this.select(roadPin(this.net,x,z),.89)
  }else if(a==='match'){
   const p=this.results[i];this.lookup(false);this.select(p.pin,1.56)
  }else if(a==='flip')this.select(flipPin(this.pin))
  else if(a==='search'||a==='cancel')this.lookup(a==='search')
  else if(a==='plus'||a==='minus')this.zoom(a==='plus'?1.72:1/1.72)
  else if(a==='centre'){
   const p=this.live?r:this.pin
   this.view={x:p.x,z:p.z,scale:1.36};this.select(this.live?null:p)
  }else if(a==='all'){
   this.view={x:3726,z:-703,scale:Math.min(this.canvas.width/12400,this.canvas.height/11800)}
   this.resize()
  }else if(a==='guide'||a==='traffic'||a==='people'){
   this.toggle(a);this.render();this.paint()
  }else this.choose(a,this.pin)
 }
}
