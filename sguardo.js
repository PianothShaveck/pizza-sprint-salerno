import {Vector3} from './three.module.js'
import {clamp} from './corsa.js'
import {encounter,attempt} from './battute.js'
import {icon} from './ui.js'
import {SCATTI,vicino,inquadratura,cornice} from './fotografo.js'

const count=cfg=>SCATTI.filter(p=>cfg.foto[p.id]).length
export function photoAlbum(cfg){
 const n=count(cfg)
 return '<details class="vedute"><summary>'+icon('cam')+'Scorci di Salerno <b>'+n+'/'+SCATTI.length+'</b></summary>'+
  '<p>'+(n===SCATTI.length?'Cornice oro sbloccata':'Scegli una via, apri la fotocamera e centra il soggetto. Completa la serie per la cornice oro.')+'</p>'+
  SCATTI.map((p,i)=>'<button class="row" data-act="viewpoint" data-id="'+i+'">'+
   icon(cfg.foto[p.id]?'trophy':'pin')+'<span>'+p.nome+'<small>'+p.indizio+'</small></span>'+icon('right')+'</button>').join('')+'</details>'
}

const {sin,cos,min,max,atan,PI}=Math
const $=s=>document.querySelector(s)
const point=new Vector3()
const key=(name,label,mark)=>'<button data-look="'+name+'" class="disc" aria-label="'+label+'" title="'+label+'">'+icon(mark)+'</button>'

// Pan and zoom around real geometry. The simulation remains paused. In an
// encounter the camera stands on the street and looks towards the pavement.
export class Look{
 constructor(stage,exit,showGroup){
  this.showGroup=showGroup
  this.stage=stage;this.exit=exit
  this.button=$('#voice')
  this.camera=$('#right [data-act=cam]')
  const root=this.root=$('#panorama')
  root.innerHTML='<div class="lookTop">'+key('exit','Torna alla guida','left')+
   '<span id="lookPlace"></span>'+key('hide','Nascondi comandi','eye')+'</div>'+
   '<div id="risposte" hidden><span></span><button data-look="a"></button><button data-look="b"></button></div>'+
   '<button id="speech" data-look="reply"><small></small><span></span>'+icon('right')+'</button>'+
   '<div class="lookBottom">'+key('minus','Allontana','minus')+key('photo','Salva foto','cam')+
    key('plus','Avvicina','plus')+key('bike','Mostra o nascondi scooter','wheel')+'</div>'+
   '<span id="printStatus" role="status"></span>'
  root.onpointerdown=e=>{
   if(e.target.closest('button')||this.drag)return
   this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:this.a,b:this.b}
   root.setPointerCapture(e.pointerId)
  }
  root.onpointermove=e=>{
   const d=this.drag
   if(!d||e.pointerId!==d.id)return
   const scale=3.9/(this.zoom*min(720,innerWidth))
   this.a=d.a+(e.clientX-d.x)*scale
   if(this.post)this.a=clamp(this.a,-.93,.93)
   this.b=clamp(d.b+(e.clientY-d.y)*scale,-.45,.78)
  }
  root.onpointerup=root.onpointercancel=root.onlostpointercapture=e=>{
   const d=this.drag
   if(!d||e.pointerId!==d.id)return
   if(e.type==='pointerup'&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<8){
    if(root.classList.contains('clear'))root.classList.remove('clear')
    else if(this.post&&this.game?.timing&&!this.game.done)this.reply()
   }
   this.drag=null
  }
  root.onclick=e=>{
   const a=e.target.closest('button')?.dataset.look
   if(a==='exit')this.exit()
   if(a==='hide')root.classList.add('clear')
   if(a==='bike')this.bike=!this.bike
   if(a==='photo')this.save()
   if(a==='reply')this.reply()
   if(a==='a'||a==='b')this.choose(+(a==='b'))
   if(a==='plus'||a==='minus')this.zoom=clamp(this.zoom*(a==='plus'?1.25:.8),.8,2.4)
  }
 }
 near(){
  const {nearGroup,r,cam,Y,oven}=this.stage,el=this.button
  const p=r.free&&!r.timeTrial&&r.v<1.6&&oven?.visible&&Math.hypot(oven.position.x-r.x,oven.position.z-r.z)<14?oven.position:nearGroup
  const own=!!p&&p===oven?.position
  this.atOven=own
  const spot=!!vicino(r)
  if(spot!==this.atSpot){
   this.atSpot=spot
   this.camera.classList.toggle('viewpoint',spot)
  }
  el.hidden=!p||!r.free||(!own&&r.tourPeople===false)||!!r.boundary?.turning||!!r.road?.chase
  if(el.hidden)return
  point.set(p.x,Y(p.x,p.z)+(own?3.15:2.26),p.z).project(cam)
  // Keep the tap target on the correct side as the rider goes past.
  const side=Math.sign((p.x-r.x)*cos(r.heading)+(p.z-r.z)*sin(r.heading))||1
  const x=point.z>1?side:point.x
  const margin=innerHeight<480?max(102,innerWidth*.22):36
  const left=clamp((x+1)*innerWidth/2,margin,innerWidth-margin)
  const top=clamp((1-point.y)*innerHeight/2-12,innerHeight*.34,innerHeight*.55)
  el.style.transform='translate('+Math.round(left-24)+'px,'+Math.round(top-24)+'px)'
  if(this.last!==p){
   el.innerHTML=icon(own?'slice':'chat')
   el.setAttribute('aria-label',own?'Apri il forno':'Saluta · '+p.nome);this.last=p
  }
 }
 open(post,visite=0,config,save){
  this.config=config;this.persist=save;this.subject=post?null:vicino(this.stage.r)
  this.nextGuide=0;this.capture=$('[data-look=photo]');this.capture.classList.remove('framed')
  this.post=post;this.drag=null;this.a=this.b=0;this.zoom=1;this.bike=!post;this.line=0
  this.stage.lookMode=this
  this.root.hidden=false
  this.root.classList.remove('clear')
  $('#lookPlace').textContent=post?post.luogo:this.stage.r.e.r[0]||'Salerno'
  if(this.subject){
   this.b=-.40;this.bike=false
   $('#lookPlace').textContent=this.subject.nome
  }
  $('#risposte').hidden=true
  $('#speech').hidden=!post
  $('[data-look=bike]').hidden=!!post
  $('#printStatus').textContent=''
  if(post){
   this.stage.incontri.saluta?.(post,this.stage.t)
   this.game=encounter(post,visite||0,this.stage)
   const {choices,timing,prompt}=this.game
   if(choices){
    $('#speech').hidden=true
    $('#risposte').hidden=false
    $('#risposte span').textContent=choices[0]
    $('#risposte [data-look=a]').textContent=choices[1]
    $('#risposte [data-look=b]').textContent=choices[2]
   }else if(timing)this.speech('0 / 3',prompt,'play')
   else this.speech(post.nome,this.game.lines[0],'right')
  }
 }
 speech(title,text,mark){
  $('#speech').hidden=false
  $('#speech small').textContent=title
  $('#speech span').textContent=text
  $('#speech svg').outerHTML=icon(mark)
 }
 choose(index){
  if(!this.post||!this.game.choices||$('#risposte').hidden)return
  const scene=this.stage.incontri.active.get(this.post)
  scene?.choose?.(index)
  if(scene)scene.reduced=null
  $('#risposte').hidden=true
  this.game.done=true
  this.game.retry=this.post.id==='scopa'&&index!==this.game.correct
  this.speech(this.post.nome,this.game.choices[3+index],this.game.retry?'restart':'left')
  this.stage.incontri.saluta(this.post,this.stage.t,true)
 }
 guide(time){
  const shot=this.subject
  if(!shot||time<this.nextGuide)return
  // Project the detail after the renderer has updated the camera. Only
  // check occlusion once the user pauses to frame the picture.
  this.nextGuide=time+120
  const {city,cam}=this.stage
  const model=city.landmarks.find(m=>m.name===shot.modello)?.object
  if(!model)return
  point.set(shot.dx,shot.h,shot.dz).add(model.position).project(cam)
  let cue='',ok=false
  if(point.z>1||Math.abs(point.x)>=.58){
   const right=point.z>1?point.x<0:point.x>0
   cue=right?'Trascina →':'← Trascina'
  }else if(Math.abs(point.y)>=.69)cue=point.y>0?'Alza la visuale':'Abbassa la visuale'
  else if(shot.id==='caduti'&&this.zoom<1.2)cue='Zoom +'
  else if(!this.drag){
   const key=[this.a,this.b,this.zoom,this.bike,cam.aspect].join()
   if(key!==this.lastView||time>=this.rescan){
    this.lastView=key;this.rescan=time+950
    this.aligned=!!inquadratura(this.stage)
   }
   ok=this.aligned
   cue=ok?'✓':this.bike?'Nascondi lo scooter':'Cambia angolo'
  }
  this.capture.classList.toggle('framed',ok)
  const el=$('#lookPlace'),text=shot.nome+(cue?' · '+cue:'')
  if(el.textContent!==text)el.textContent=text
 }
 reply(){
  if(!this.post)return
  const game=this.game
  if(game.retry){this.open(this.post,0,this.config,this.persist);return}
  if(game.done){this.exit();return}
  if(game.timing){
   const result=attempt(game,this.stage.incontri.active.get(this.post)?.target)
   if(!result)return
   if(game.score===3){
    game.done=true
    this.speech('3 / 3',game.timing==='impasto'?'Perfetta! Ora metti il pomodoro.':'La pizza la offriamo noi!','trophy')
   }else this.speech(result+' · '+game.score+' / 3',game.prompt,'play')
  }else{
   if(this.line===game.lines.length-1){
    if(game.next)this.showGroup(game.next)
    else this.exit()
    return
   }
   this.line++
   this.speech(game.next?'Mappa · '+game.next.nome:this.post.nome,game.lines[this.line],game.next?'map':'left')
  }
  this.stage.incontri.saluta?.(this.post,this.stage.t,true)
 }
 close(){
  this.stage.lookMode=null;this.drag=null;this.root.hidden=true;this.post=null
  clearTimeout(this.timer)
 }
 frame(){
  const {cam,r,city,Y}=this.stage,p=this.post||r
  // Drag right to look right. Three.js positive yaw turns to the left.
  const yaw=(this.post?p.yaw:-r.heading)-this.a
  const dx=sin(yaw),dz=cos(yaw)
  const kite=this.post?.id==='aquilone',toss=this.post?.id==='impasto'
  const baseFov=kite?75:min(78,max(toss?61:46,360/PI*atan(.44/cam.aspect)))
  cam.fov=baseFov/this.zoom
  const distance=this.post?max(kite?6.45:3.35,1.94/(Math.tan(baseFov*PI/360)*cam.aspect)):5.3
  const d=min(distance,max(1.2,city.clearance(p.x,p.z,dx,dz,distance+.35)-.35))
  const shift=this.post?({bandiere:-.4,gelati:.3,limoni:.3,alici:.3}[p.id]||0):0
  const y=Y(p.x,p.z)
  const slope=(this.post?.14:.29)+this.b
  const x=p.x+dx*d,z=p.z+dz*d
  cam.position.set(x+shift*dz,max(Y(x,z)+.88,y+1.23+d*Math.tan(slope)),z-shift*dx)
  cam.rotation.set(-atan((cam.position.y-y-(kite?2.54:toss?1.38:1.09))/d),yaw,0,'YXZ')
  cam.updateProjectionMatrix()
 }
 save(){
  // Copy in the same frame as the render. No preserveDrawingBuffer or
  // second WebGL context is needed, including on iOS.
  const stage=this.stage
  stage.render(0,false)
  const src=stage.canvas,canvas=document.createElement('canvas')
  canvas.width=src.width;canvas.height=src.height
  const ctx=canvas.getContext('2d')
  ctx.drawImage(src,0,0)
  const h=max(15,Math.round(min(canvas.width,canvas.height)*.032))
  ctx.font=h+'px Nun, sans-serif'
  ctx.fillStyle='#10243dc9';ctx.fillRect(0,canvas.height-2*h,canvas.width,2*h)
  ctx.fillStyle='#fff';ctx.textBaseline='middle'
  ctx.fillText('Salerno  ·  © OpenStreetMap contributors  ·  TINITALY',h*.65,canvas.height-h,canvas.width-1.3*h)
  const shot=inquadratura(stage),fresh=shot&&!this.config.foto[shot.id]
  if(fresh){this.config.foto[shot.id]=true;this.persist()}
  const n=count(this.config),complete=n===SCATTI.length
  cornice(ctx,shot,complete)
  const a=document.createElement('a')
  a.href=canvas.toDataURL('image/jpeg',.92)
  a.download='Salerno-'+(shot?.id||this.post?.id||'giro')+'-'+Date.now()+'.jpg'
  a.click()
  $('#printStatus').textContent=fresh&&complete?'Cornice oro!':shot?'✓ Scorci · '+n+'/'+SCATTI.length:'Foto · JPEG'
  clearTimeout(this.timer)
  this.timer=setTimeout(()=>{$('#printStatus').textContent=''},1200)
 }
}
