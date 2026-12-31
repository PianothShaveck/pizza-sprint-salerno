import {Vector3} from './three.module.js'
import {clamp} from './corsa.js'
import {dialogo,passaparola} from './incontri.js'
import {icon} from './ui.js'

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
  const root=this.root=$('#panorama')
  root.innerHTML='<div class="lookTop">'+key('exit','Torna alla guida','left')+
   '<span id="lookPlace"></span>'+key('hide','Nascondi comandi','eye')+'</div>'+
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
   if(e.type==='pointerup'&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<8&&root.classList.contains('clear'))
    root.classList.remove('clear')
   this.drag=null
  }
  root.onclick=e=>{
   const a=e.target.closest('button')?.dataset.look
   if(a==='exit')this.exit()
   if(a==='hide')root.classList.add('clear')
   if(a==='bike')this.bike=!this.bike
   if(a==='photo')this.save()
   if(a==='reply')this.reply()
   if(a==='plus'||a==='minus')this.zoom=clamp(this.zoom*(a==='plus'?1.25:.8),.8,2.4)
  }
 }
 near(){
  const {nearGroup:p,r,cam,Y}=this.stage,el=this.button
  el.hidden=!p||!r.free||r.tourPeople===false||!!r.boundary?.turning
  if(el.hidden)return
  point.set(p.x,Y(p.x,p.z)+2.26,p.z).project(cam)
  // Keep the tap target on the correct side as the rider goes past.
  const side=Math.sign((p.x-r.x)*cos(r.heading)+(p.z-r.z)*sin(r.heading))||1
  const x=point.z>1?side:point.x
  const margin=innerHeight<480?max(102,innerWidth*.22):36
  const left=clamp((x+1)*innerWidth/2,margin,innerWidth-margin)
  const top=clamp((1-point.y)*innerHeight/2-12,innerHeight*.34,innerHeight*.55)
  el.style.transform='translate('+Math.round(left-24)+'px,'+Math.round(top-24)+'px)'
  if(this.last!==p){
   el.setAttribute('aria-label','Saluta · '+p.nome);this.last=p
  }
 }
 open(post,visite=0){
  this.post=post;this.drag=null;this.a=this.b=0;this.zoom=1;this.bike=!post;this.line=0
  this.stage.lookMode=this
  this.root.hidden=false
  this.root.classList.remove('clear')
  $('#lookPlace').textContent=post?post.luogo:this.stage.r.e.r[0]||'Salerno'
  $('#speech').hidden=!post
  $('[data-look=bike]').hidden=!!post
  $('#printStatus').textContent=''
  if(post){
   this.stage.incontri.saluta?.(post,this.stage.t)
   $('#speech small').textContent=post.nome
   this.lines=dialogo(post,{visite,pioggia:this.stage.r.wet,sera:this.stage.dusk})
   // A local tip is optional. Following it opens a preview and leaves
   // the current route untouched until the rider chooses an action.
   this.next=passaparola(post)
   if(this.next&&visite%4!==2)this.lines.push(...dialogo(post,{visite:2}))
   $('#speech span').textContent=this.lines[0]
   $('#speech svg').outerHTML=icon('right')
  }
 }
 reply(){
  if(!this.post)return
  if(this.next&&this.line===this.lines.length-1){
   this.showGroup(this.next)
   return
  }
  this.line=(this.line+1)%this.lines.length
  $('#speech span').textContent=this.lines[this.line]
  if(this.next&&this.line===this.lines.length-1){
   $('#speech small').textContent='Mappa · '+this.next.nome
   $('#speech svg').outerHTML=icon('map')
  }
  this.stage.incontri.saluta?.(this.post,this.stage.t,this.line%2===1)
 }
 close(){
  this.stage.lookMode=null;this.drag=null;this.root.hidden=true;this.post=null
  clearTimeout(this.timer)
 }
 frame(){
  const {cam,r,city,Y}=this.stage,p=this.post||r
  const yaw=this.post?p.yaw+this.a:-r.heading+this.a
  const dx=sin(yaw),dz=cos(yaw)
  const baseFov=min(78,max(46,360/PI*atan(.44/cam.aspect)))
  cam.fov=baseFov/this.zoom
  const distance=this.post?max(3.35,1.94/(Math.tan(baseFov*PI/360)*cam.aspect)):5.3
  const d=min(distance,max(1.2,city.clearance(p.x,p.z,dx,dz,distance+.35)-.35))
  const shift=this.post?({bandiere:-.4,gelati:.3,limoni:.3,alici:.3}[p.id]||0):0
  const y=Y(p.x,p.z)
  const slope=(this.post?.14:.29)+this.b
  const x=p.x+dx*d,z=p.z+dz*d
  cam.position.set(x+shift*dz,max(Y(x,z)+.88,y+1.23+d*Math.tan(slope)),z-shift*dx)
  cam.rotation.set(-atan((cam.position.y-y-1.09)/d),yaw,0,'YXZ')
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
  const a=document.createElement('a')
  a.href=canvas.toDataURL('image/jpeg',.92)
  a.download='Salerno-'+(this.post?.id||'giro')+'-'+Date.now()+'.jpg'
  a.click()
  $('#printStatus').textContent='Foto · JPEG'
  clearTimeout(this.timer)
  this.timer=setTimeout(()=>{$('#printStatus').textContent=''},1200)
 }
}
