import * as T from './three.module.js'
import {customer} from './consegna.js'
import {creaScooter} from './veicoli.js'
import {bikes} from './carriera.js'
import {enamel,flagReady} from './smalti.js'
import {cast,script} from './copione.js'
import {CHAPTERS,crossroads} from './diario.js'
import {fornoMobile} from './forno.js'
import {courtyard,insert} from './fondali.js'
import {icon} from './ui.js'

const palette={
 dawn:[0xffcd93,0xffccb1,0xacebff,2.38],
 dusk:[0xf6a097,0xffac79,0xd4ccff,1.94],
 day:[0x91ddff,0xfff0cc,0xf4ffff,2.1],
 rain:[0x7d9bb4,0xc3ebff,0xcbdfff,1.31]
}
const ease=t=>t*t*(3-2*t)
const shotName=id=>id<CHAPTERS?'Capitolo '+(id+1):'Finale'
function rain(){
 const pos=[]
 for(let i=0;i<270;i++){
  const x=Math.sin(47*i)*4,y=i*.71%5,z=2.6*Math.cos(23.41*i)
  pos.push(x,y,z,x+.034,y+.16,z)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 return new T.LineSegments(geo,new T.LineBasicMaterial({color:0xbfdce6,opacity:.46,transparent:true}))
}
function release(root){
 root?.removeFromParent()
 root?.traverse(o=>{
  o.geometry?.dispose()
  o.material?.map?.dispose()
  o.material?.dispose()
 })
}

export class Cinema{
 constructor(stage){
  this.stage=stage;this.people=new Map()
  this.cam=new T.PerspectiveCamera(43,1,.024,90)
  this.world=new T.Scene()
  this.key=new T.DirectionalLight(0xffefd8,2.1)
  this.key.position.set(-4,6,3)
  this.fill=new T.HemisphereLight(0xffffff,0xffded8,1.94)
  this.rim=new T.DirectionalLight(0xffd294,1.82)
  this.rim.position.set(1,2,-3)
  this.van=fornoMobile()
  this.bike=creaScooter()
  this.world.add(this.key,this.fill,this.rim,this.van,this.bike)
  this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 }
 start(id,config,body,replay,exit){
  this.id=id;this.exit=exit;this.replay=replay
  this.script=script(id,config.story)
  const {set,time,place,title}=this.script
  this.paused=this.reduced;this.elapsed=0;this.choosing=false
  const [sky,key,fill,power]=palette[time]
  this.world.background=new T.Color(sky)
  this.world.fog=new T.Fog(sky,5,39)
  this.key.color.setHex(key);this.key.intensity=power
  this.fill.color.setHex(fill)
  this.set=courtyard(set,id);this.world.add(this.set)
  if(time==='rain'&&!this.stage.cpu){
   this.rain=rain();this.world.add(this.rain)
  }
  const style=config.styles[config.bike]
  this.bike.userData.paint(enamel(bikes[config.bike],style),config.bike,flagReady(config,style?.[4])?style[4]:0)
  this.bike.userData.cup(0,config.livery,config.pro,0)
  this.bike.userData.animate(.016,0,0,false,2)
  this.bike.position.set(-.83,0,-.32);this.bike.rotation.y=-1.05
  this.van.position.set(0,0,-1.23);this.van.rotation.y=-.026
  this.van.userData.board.visible=id>=11
  this.body=body
  body.innerHTML='<div class="movieTop"><div><small>'+shotName(id)+' · '+place+'</small><strong>'+title+'</strong></div>'+
   '<button data-film="back" aria-label="Battuta precedente">'+icon('left')+'</button>'+
   '<button data-film="pause"></button><button data-film="skip">Salta</button></div>'+
   '<button class="movieNext" data-film="next" aria-label="Battuta successiva"></button>'+
   '<div class="lines" aria-live="polite"></div><div class="reel"></div>'
  this.text=body.querySelector('.lines')
  this.reel=body.querySelector('.reel')
  this.toggle(this.paused)
  this.cut(0)
 }
 toggle(pause){
  this.paused=pause
  const el=this.body.querySelector('[data-film=pause]')
  el.innerHTML=icon(pause?'play':'pause')
  el.setAttribute('aria-label',pause?'Riproduci':'Pausa')
 }
 command(key){
  if(this.choosing){
   if(key==='1'||key==='2')this.finish(Number(key))
   else if(key==='back')this.cut(this.script.shots.length-1)
   else if(key==='exit')this.finish(-1)
   return
  }
  if(key==='pause')this.toggle(!this.paused)
  if(key==='back'&&this.n)this.cut(this.n-1)
  if(key==='skip'||key==='next'&&this.n+1===this.script.shots.length){
   const {choice}=this.script
   if(choice&&!this.replay){
    this.choosing=true
    this.body.querySelector('[data-film=skip]').hidden=true
    this.body.querySelector('[data-film=pause]').hidden=true
    this.body.querySelector('.movieNext').hidden=true
    this.body.querySelector('[data-film=back]').disabled=false
    this.text.innerHTML='<b>'+choice[0]+'</b><small>La squadra che scegli più spesso aprirà il forno con te.</small>'+
     '<div class="filmChoice"><button data-film="1">'+choice[1]+'</button><button data-film="2">'+choice[2]+'</button></div>'
    this.reel.innerHTML=''
   }else this.finish(0)
  }else if(key==='next')this.cut(this.n+1)
 }
 finish(choice){
  release(this.set);release(this.prop);release(this.rain)
  this.prop=this.rain=this.set=null
  this.exit(choice)
 }
 cut(n){
  this.choosing=false
  this.n=n;this.t=0
  const shots=this.script.shots,[camera,who,line]=shots[n]
  this.duration=Math.max(3,1.1+line.length/15)
  this.camera=camera;this.who=who
  this.body.querySelector('[data-film=back]').disabled=!n
  this.body.querySelector('[data-film=skip]').hidden=false
  this.body.querySelector('[data-film=pause]').hidden=false
  this.body.querySelector('.movieNext').hidden=false
  this.text.innerHTML='<b style="color:'+cast[who].color+'">'+who+'</b><p>'+line+'</p>'+icon('right')
  this.reel.innerHTML=shots.map((s,i)=>'<i class="'+(i<n?'past':i===n?'current':'')+'"></i>').join('')
  this.progress=this.reel.querySelector('.current')
  release(this.prop);this.prop=null
  const van=camera==='truck'||camera==='oven'||(this.id===11||this.id>=12||this.id===1)&&camera==='wide'
  this.van.visible=van
  this.bike.visible=camera==='bike'
  for(const person of this.people.values())person.visible=false
  this.speaker=null
  if(['key','ticket','jar'].includes(camera)){
   this.prop=insert(camera,this.id>=10&&(this.id!==10||n>0))
   this.world.add(this.prop)
  }else if(camera!=='oven'){
   const names=[...new Set(shots.map(row=>row[1]))]
   const pair=[who,...names.filter(name=>name!==who)]
   const featured=camera==='wide'?pair.slice(0,3):camera==='truck'||camera==='bike'?[who]:pair.slice(0,2)
   for(let i=0;i<featured.length;i++){
    const name=featured[i]
    if(!this.people.has(name)){
     const model=customer(cast[name].id)
     this.people.set(name,model)
     this.world.add(model)
    }
    const actor=this.people.get(name)
    actor.visible=true
    let x=(i-(featured.length-1)/2)*.91,z=i===1?-.22:.07
    if(camera==='left'||camera==='right'){
     x=(camera==='left'?-1:1)*(i===0?.57:-.68);z=i===0?0:.35
    }
    if(camera==='bike')x=.67
    if(camera==='truck')x=-1.71
    if(van)z=.81
    actor.position.set(x,0,z)
    actor.rotation.y=(x>0?-1:1)*(i===0?.43:1.04)
    if(i===0)this.speaker=actor
   }
  }
  this.render()
 }
 update(dt){
  if(!this.paused&&!this.choosing){
   this.t+=dt;this.elapsed+=dt
   if(this.t>=this.duration){this.command('next');return}
  }
  if(!this.paused&&!this.choosing||this.dirty)this.render()
 }
 render(){
  const {cam,stage,camera,elapsed,t}=this
  const pct=Math.min(1,t/this.duration),p=this.reduced?.5:ease(pct)
  this.progress.style.transform='scaleX('+pct+')'
  for(const person of this.people.values()){
   if(!person.visible)continue
   const talk=person===this.speaker
   const phase=elapsed+person.position.x*2
   person.userData.animate(phase,talk?.065+.065*Math.sin(t*4.3):0,90)
   const head=person.getObjectByName('head')
   head.rotation.y+=person.rotation.y*.31
   if(talk){
    head.rotation.z+=.049*Math.sin(phase*3)
    head.children[0].scale.y+=.59*Math.abs(Math.sin(t*14)*Math.cos(t*6))
   }
  }
  if(this.rain){
   const xyz=this.rain.geometry.attributes.position
   for(let i=0;i<xyz.count;i+=2){
    const y=((i*.355-elapsed*5.7)%5+5)%5
    xyz.setY(i,y);xyz.setY(i+1,y+.16)
   }
   xyz.needsUpdate=true
  }
  // [subject, horizontal span, minimum vertical span, yaw, elevation]
  const side=camera==='left'?1:-1
  const [x,y,z,width,height,angle,tilt]=({
   wide:[0,1.21,.04,4.32,3.98,-.21+.26*p,.15-.1*p],
   truck:[0,1.38,-.54,5.69,4.73,-.49+.24*p,.125],
   oven:[.33,1.36,-.16,1.68,1.14,.42-.32*p,.077],
   bike:[-.19,.93,-.03,3.58,2.97,-.44+.23*p,.23],
   jar:[0,1.08,0,.68,.79,.38-.42*p,.19],
   key:[0,.89,0,.84,.68,.14-.23*p,1.01+.28*p],
   ticket:[0,.89,0,.7,.76,-.069+.11*p,1.19+.23*p]
  })[camera]||[-side*.48,1.427,.09,1.29,1.27,side*(.66-.18*p),.01]
  const w=innerWidth,h=innerHeight
  const top=this.body.querySelector('.movieTop').getBoundingClientRect().bottom
  const bottom=this.text.getBoundingClientRect().top
  const span=Math.max(height*h/Math.max(h*.42,bottom-top),width*h/w)*(1.08-.09*p)
  cam.aspect=w/h
  cam.fov=camera==='ticket'||camera==='key'?31:41
  const d=span/(2*Math.tan(cam.fov*Math.PI/360))
  cam.position.set(x+Math.sin(angle)*Math.cos(tilt)*d,y+Math.sin(tilt)*d,z+Math.cos(angle)*Math.cos(tilt)*d)
  cam.lookAt(x,y,z)
  cam.updateProjectionMatrix()
  cam.projectionMatrix.elements[9]=(top+bottom)/h-1
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  stage.renderer.render(this.world,cam)
  this.dirty=false
 }
}
