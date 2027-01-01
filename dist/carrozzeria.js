import * as T from './three.module.js'
import {batch,creaScooter} from './veicoli.js'
import {finishes,flags,enamel,parts,trimStyle,flagReady} from './smalti.js'
import {bikes} from './carriera.js'
import {icon} from './ui.js'

const hex=n=>'#'+n.toString(16).padStart(6,'0')
const check='<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3.5"><path d="M4 13l5 5L20 6"/></svg>'
const banner=['none','chess','tri','wave','sal','fire']

// One renderer and one WebGL context, including on low-memory phones.
// Pan the camera's optical centre to the exposed part of the screen.
export class Workshop{
 constructor(stage){
  this.stage=stage
  this.cam=new T.PerspectiveCamera(42,1,.05,95)
  const scene=this.scene=new T.Scene()
  scene.background=new T.Color(0x143457)
  scene.fog=new T.Fog(0x143457,6.6,15)
  const key=new T.DirectionalLight(0xffefd9,2.38)
  key.position.set(-3,6,5)
  const rim=new T.DirectionalLight(0x90eeff,1.81)
  rim.position.set(1,2,-3)
  scene.add(key,rim,new T.HemisphereLight(0xfafaff,0xffedde,1.81))
  const b=batch()
  b.box(0x1d3d5d,0,-.33,0,60,.1,60)
  for(const [radius,y,color] of [[1.63,-.26,0x09233b],[1.59,-.19,0x14dfd4],[1.59,-.16,0x294962],[1.56,-.052,0xb7e6ea],[1.48,-.028,0x75afc5]]){
   b.rod(color,[0,y,0],[0,y+.031,0],radius,radius,80)
  }
  for(let i=0;i<32;i++){
   const a=2*Math.PI*i/32
   b.box(0xedfafa,Math.sin(a)*1.36,.006,Math.cos(a)*1.36,.1,.005,.022,new T.Euler(0,a,0))
  }
  for(let i=-12;i<=12;i++){
   const z=-4+Math.abs(i)*.08
   b.box(0x224867,i*.78,2.6,z,.74,6,.1)
   b.box(0x237894,i*.78,1.92,z+.06,.74,.02,.02)
   b.box(0x46dfeb,i*.78,1.82,z+.06,.74,.07,.02)
   b.box(0x193450,i*.78,.46,z+.06,.74,1.24,.02)
  }
  this.model=creaScooter()
  scene.add(b.finish(),this.model)
 }
 open(body,cfg,stars,reserve,sound){
  this.id=cfg.bike;this.draft=cfg.styles[this.id].slice()
  if(!flagReady(cfg,this.draft[4]))this.draft[4]=0
  this.part=0;this.yaw=-.94;this.selected=cfg
  this.model.userData.cup(stars,false,cfg.pro,reserve)
  body.innerHTML='<div id="spin" role="group" aria-label="Anteprima 3D. Scorri per ruotare">'+
   '<button class="disc" data-spin="-1" aria-label="Ruota a sinistra">'+icon('left')+'</button>'+
   '<button class="disc" data-spin="1" aria-label="Ruota a destra">'+icon('right')+'</button></div>'+
   '<div class="dyes"><div class="dyeParts">'+parts.map((n,id)=>'<button data-part="'+id+'">'+n+'</button>').join('')+'</div>'+
   '<div id="swatches"></div><div class="dyeName" aria-live="polite"></div>'+
   '<div class="dyeButtons"><button data-default>Ripristina</button><button class="primary" data-act="applyStyle">Applica</button></div></div>'
  this.body=body
  const pad=this.pad=body.querySelector('#spin')
  let drag
  pad.onpointerdown=e=>{
   if(drag||e.target.closest('button'))return
   pad.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,x:e.clientX,from:this.yaw}
  }
  pad.onpointermove=e=>{
   if(e.pointerId!==drag?.id)return
   this.yaw=drag.from+(e.clientX-drag.x)*5/pad.offsetWidth
   this.dirty=true
  }
  pad.onlostpointercapture=()=>{drag=null}
  body.querySelectorAll('[data-spin]').forEach(btn=>btn.onclick=()=>{
   this.yaw+=Math.PI/3*Number(btn.dataset.spin);this.dirty=true
  })
  body.querySelector('.dyes').onclick=e=>{
   const d=e.target.closest('button')?.dataset
   if(!d||d.act)return
   sound()
   if(d.part!=null){
    this.part=+d.part
    this.yaw=[-1.83,-.57,.82,-1.62,-.51][this.part]
   }else if(d.default!=null)this.draft=trimStyle()
   else if(d.color!=null){
    if(this.part===4&&!flagReady(cfg,+d.color)){
     this.body.querySelector('.dyeName').textContent=flags[d.color][0]+' · Completa il capitolo '+flags[d.color][1]
     return
    }
    this.draft[this.part]=+d.color
   }
   this.refresh()
   if(d.color!=null)this.body.querySelector('[data-color="'+d.color+'"]').focus({preventScroll:true})
  }
  this.refresh()
 }
 refresh(){
  const {body,part,draft,selected:cfg}=this,flag=part===4
  const base=bikes[this.id],active=draft[part]
  this.model.userData.paint(enamel(base,draft),this.id,draft[4])
  body.querySelectorAll('[data-part]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.part===part)))
  const options=flag?flags:finishes
  body.querySelector('#swatches').innerHTML=options.map(([name,color],id)=>{
   const locked=flag&&!flagReady(cfg,id)
   const ink=flag?'':' style="--paint:'+hex(id?color:base.colors[[0,0,6,3][part]])+'"'
   return '<button aria-label="'+name+(locked?', capitolo '+color:'')+'" aria-pressed="'+(active===id)+'" data-color="'+id+'" class="'+(flag?'patch '+banner[id]:'enamel')+'"'+ink+'><i>'+
    (locked?icon('lock'):active===id?check:!id?icon('restart'):'')+'</i></button>'
  }).join('')
  body.querySelector('.dyeName').textContent=options[active][0]+(cfg.livery?' · Sostituisce la livrea Coppa':'')
  this.dirty=true
 }
 render(){
  if(!this.dirty)return
  const {cam,stage,pad,model,yaw}=this
  const rect=pad.getBoundingClientRect()
  if(!rect.height||!rect.width)return
  const w=innerWidth,h=innerHeight
  const scale=Math.min(rect.width/2.95,rect.height/2.18)
  cam.aspect=w/h
  cam.fov=360/Math.PI*Math.atan(h/(scale*9.7))
  cam.position.set(0,2.13,4.7);cam.lookAt(0,.84,0)
  cam.updateProjectionMatrix()
  cam.projectionMatrix.elements[8]=1-(rect.left+rect.right)/w
  cam.projectionMatrix.elements[9]=(rect.top+rect.bottom)/h-1
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  model.rotation.y=yaw
  model.userData.animate(.016,0,0,false,2)
  stage.renderer.render(this.scene,cam)
  this.dirty=false
 }
}
