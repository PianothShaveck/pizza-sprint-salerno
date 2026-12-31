import {drawMap,icon,metric} from './ui.js'
import {zones} from './corsa.js'
import {menu,book} from './carico.js'

const letters='•ABC'
const color=['#49f5de','#ffda60','#ff927d','#b3bdff']
const duration=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
const key=zone=>'t'+zone
const record=(config,i)=>config.stars[key(i)]||0
const express=b=>letters[b.urgent]+' prima e calda · +4 €'
const door=i=>'<span style="color:'+color[i]+'">'+letters[i]+'</span>'
export const batchOrder=b=>b.order.map(i=>letters[i]).join(' → ')

export function batchEntry(config){
 if(config.deliveries<3)return ''
 const stars=zones.reduce((s,_,i)=>s+record(config,i),0)
 return '<button class="row trip" data-act="bundle">'+icon('box')+'<span>Tre al volo<small>Scegli l’ordine sulla mappa</small></span><b>'+(stars?stars+'/21 ★':'Inizia')+'</b>'+icon('right')+'</button>'
}

export class Planner{
 constructor(net,data){
  this.net=net;this.data=data
 }
 open(zone,config,plan=null,order=null){
  this.plan=plan||menu(this.net,zone,config.wins[key(zone)]||0)
  if(!this.plan)return false
  this.choice=this.plan.choices.find(q=>q.order.join()===order?.join())||this.plan.choices[0]
  this.stars=record(config,zone)
  this.express=this.plan.choices.find(q=>q.order[0]===this.plan.urgent&&q!==this.plan.choices[0])||this.plan.choices[1]
  this.expanded=this.choice!==this.plan.choices[0]&&this.choice!==this.express
  return true
 }
 select(){return book(this.plan,this.choice)}
 show(body){
  const {zone,choices,limit,urgent}=this.plan
  body.innerHTML='<div class="tripMap"><div class="pickArea">'+
   '<button data-act="district" data-id="-1" aria-label="Zona precedente">'+icon('left')+'</button>'+
   '<strong>'+zones[zone][0]+' <b>'+this.stars+'/3 ★</b></strong>'+
   '<button data-act="district" data-id="1" aria-label="Zona successiva">'+icon('right')+'</button></div>'+
   '<canvas aria-label="Ordine delle tre tappe" id="tripCanvas"></canvas></div>'+
   '<div class="tripControls"><div class="tripGoal"><b>'+icon('clock')+duration(limit)+'</b><span>Un solo carico<br>Calda da 85%</span></div>'+
   '<div id="estimates"></div><div class="pickOrder">'+
   [choices[0],this.express,...choices.filter(q=>q!==this.express&&q!==choices[0])].filter(Boolean).map((q,i)=>
   '<button data-act="choose" data-id="'+choices.indexOf(q)+'">'+(i<2?'<strong>'+(i===0?'Rapida':q.order[0]===urgent?'Urgente':'Alternativa')+'</strong>':'')+q.order.map(door).join('›')+
   '<em>'+duration(q.seconds)+'</em></button>').join('')+'</div>'+
   '<button class="more" data-act="moreOrders"></button>'+
   '<div id="express" aria-live="polite">'+door(urgent)+express(this.plan).slice(1)+'</div>'+
   '<button class="primary" data-act="launch">'+icon('play')+'Parti</button></div>'
  this.body=body
  this.update()
 }
 choose(i){
  if(this.plan.choices[i]){
   this.choice=this.plan.choices[i]
   if(this.choice!==this.plan.choices[0]&&this.choice!==this.express)this.expanded=true
   this.update()
  }
 }
 update(){
  const {body,choice,plan}=this
  const estimate=body.querySelector('#estimates')
  const over=choice.seconds>plan.limit
  estimate.classList.toggle('over',over)
  const turns=choice.legs.reduce((n,leg)=>n+leg.bends,0)
  estimate.textContent=(over?'Stima oltre il limite':metric(choice.metres))+' · '+turns+' svolte'
  const extra=body.querySelector('.more')
  extra.setAttribute('aria-expanded',String(this.expanded))
  extra.textContent=this.expanded?'Meno ordini ▴':'Altri ordini ▾'
  if(this.expanded&&choice!==plan.choices[0]&&choice!==this.express)extra.textContent='Torna alla rapida'
  body.querySelector('.pickOrder').classList.toggle('expanded',this.expanded)
  body.querySelector('#express').classList.toggle('eligible',choice.order[0]===plan.urgent)
  for(const b of body.querySelectorAll('[data-act=choose]')){
   b.setAttribute('aria-pressed',String(plan.choices[b.dataset.id]===choice))
  }
  this.paint()
 }
 paint(){
  const c=this.body.querySelector('#tripCanvas')
  if(!c||!c.clientWidth||!c.clientHeight)return
  const {stops,choices}=this.plan,{legs,order}=this.choice
  const w=c.width=c.clientWidth*2,h=c.height=c.clientHeight*2
  // Fit the whole trip. Keep the start fixed when changing the order.
  const paths=choices.flatMap(q=>q.legs.flatMap(l=>l.edges.map(e=>e.a)))
  const xs=paths.map(p=>p.x),zs=paths.map(p=>p.z)
  const l=Math.min(...xs),t=Math.min(...zs),r=Math.max(...xs),b=Math.max(...zs)
  const x=(l+r)/2,z=(t+b)/2,scale=Math.max(.001,Math.min((w-86)/(r-l||1),(h-86)/(b-t||1)))
  drawMap(c,this.data,stops[0],{atlas:true,points:[],view:{x,z,scale}})
  const ctx=c.getContext('2d')
  ctx.resetTransform()
  const xy=p=>[(p.x-x)*scale+w/2,(p.z-z)*scale+h/2]
  for(let i=2;i>=0;i--){
   const edges=legs[i].edges
   ctx.beginPath();ctx.moveTo(...xy(edges[0].a))
   for(const e of edges)ctx.lineTo(...xy(e.b))
   ctx.lineWidth=i?11:15;ctx.strokeStyle='#071e37';ctx.stroke()
   ctx.lineWidth=i?6:9;ctx.strokeStyle=color[order[i]];ctx.stroke()
  }
  const hits=[]
  for(const i of [0,...order]){
   const [px,py]=xy(stops[i])
   let a=px,b=py,best=-1
   // Separate labels in dense streets, with a leader to the exact door.
   for(let j=0;j<=32;j++){
    const dx=j?Math.cos(j*Math.PI/8)*(j>16?74:48):0
    const dy=j?Math.sin(j*Math.PI/8)*(j>16?74:48):0
    const xx=px+dx,yy=py+dy
    if(xx<30||xx>w-30||yy<30||yy>h-30)continue
    const score=Math.min(68,...hits.map(p=>Math.hypot(xx-p.a,yy-p.b)))
    if(score>best){a=xx;b=yy;best=score}
    if(score===68)break
   }
   if(a!==px||b!==py){
    ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(a,b);ctx.strokeStyle=color[i];ctx.lineWidth=4;ctx.stroke()
   }
   hits.push({a,b,i})
   ctx.beginPath();ctx.arc(a,b,i?26:18,0,Math.PI*2);ctx.fillStyle=color[i];ctx.fill()
   ctx.strokeStyle='#11233b';ctx.lineWidth=5;ctx.stroke()
   ctx.fillStyle='#11233b';ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.font='bold 34px Nun';ctx.fillText(letters[i],a,b+1)
  }
  c.onclick=e=>{
   const box=c.getBoundingClientRect()
   const nearest=hits.filter(p=>p.i).map(p=>({...p,d:Math.hypot((e.clientX-box.left)*2-p.a,(e.clientY-box.top)*2-p.b)})).sort((a,b)=>a.d-b.d)[0]
   if(nearest?.d<=48){
    const i=choices.findIndex(q=>q.order[0]===nearest.i&&q!==this.choice)
    if(i>=0)this.choose(i)
   }
  }
 }
}
