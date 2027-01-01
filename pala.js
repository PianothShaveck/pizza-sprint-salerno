import {rng} from './corsa.js'
import {counterGame} from './impasto.js'
import {icon} from './ui.js'

const {PI,sin,cos}=Math,turn=2*PI
const line=(g,color,x,y,a,b,w)=>{
 g.strokeStyle=color;g.lineWidth=w
 g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
}
function oval(g,c,x,y,w,h=w,theta=0){
 g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,theta,0,turn);g.fill()
}
function ring(g,color,r,w,start=0,end=turn){
 g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.arc(0,0,r,start,end);g.stroke()
}
function glaze(g,light,dark,rad){
 const grad=g.createRadialGradient(-.2,-.33,0,0,0,rad)
 grad.addColorStop(0,light);grad.addColorStop(1,dark)
 return grad
}
function crust(g,color,r,noise){
 g.beginPath()
 for(let n=0;n<128;n++){
  const t=turn*n/128
  const d=r+noise*(.56*cos(7*t)+.43*sin(14*t)+.6*cos(5*t)+.29*sin(19*t))
  g.lineTo(d*cos(t),d*sin(t))
 }
 g.closePath();g.fillStyle=color;g.fill()
}
function pastry(g,white){
 const rand=rng(61241)
 g.save();g.translate(0,.039);crust(g,'#1c0c07a8',.792,.022)
 g.translate(0,-.013);crust(g,'#953d19',.783,.02);g.restore()
 crust(g,glaze(g,'#ffeab1','#d27b2f',.811),.786,.02)
 crust(g,glaze(g,'#fff5cd','#ffb54d',.777),.759,.021)
 crust(g,'#bf5b19',.684,.03)
 crust(g,white?glaze(g,'#fff4c9','#ffd488',.64):glaze(g,'#ff7629','#cc3219',.64),.659,.03)
 for(let i=0;i<190;i++){
  const a=rand()*turn,r=.692+rand()*.074
  const rx=.003+rand()**3*.035
  const x=r*cos(a),y=r*sin(a)
  oval(g,'#ffda82',x,y-.009,rx*1.52,rx*1.05,a+1.5)
  oval(g,i%4?'#b0622b':'#712d19',x,y+.006,rx,rx*.74,a+1.5)
 }
 for(let i=0;i<152;i++){
  const a=rand()*turn,r=Math.sqrt(rand())*.61
  oval(g,white?'#cf862844':'#ffe06972',r*cos(a),r*sin(a),.008+rand()*.033,rand()*.022,a)
 }
 for(let i=0;i<(white?28:12);i++){
  const a=i*2.39,r=Math.sqrt((i+.41)/(white?28:12))*.55
  g.save();g.translate(r*cos(a),r*sin(a));g.rotate(a)
  if(white){
   oval(g,'#d58d41',0,0,.032,.014)
   oval(g,'#ffedb9',0,.014,.028,.012)
   if(i%2)for(let k=-1;k<=1;k++)oval(g,'#418041',0,0,.041,.007,k*.57)
  }else{
   crust(g,'#9b2518a3',.119,.015);g.translate(-.006,-.013)
   crust(g,glaze(g,'#fffeed','#ffe49a',.121),.109,.017)
   oval(g,'#ec9036',.018,.04,.034,.017)
   oval(g,'#f7b85b',-.039,.006,.014,.009)
  }
  g.restore()
 }
 if(!white)for(let i=0;i<6;i++){
  const a=i*2.39,r=Math.sqrt(i/6)*.52
  g.save();g.translate(r*cos(a),r*sin(a));g.rotate(i*2.1)
  oval(g,'#361c1d58',0,.017,.089,.047)
  oval(g,'#176432',0,0,.097,.046)
  oval(g,'#489034',-.014,-.01,.082,.036)
  line(g,'#abc645',-.08,0,.09,0,.007)
  for(let k=0;k<4;k++)line(g,'#83ba47',-.04+k*.026,0,-.017+k*.026,.029,.004)
  g.restore()
 }
}
function board(g,fire){
 const rand=rng(126)
 for(let i=0;i<8;i++){
  const y=-1+i*.25
  g.fillStyle=fire?['#53201b','#713123','#63261d'][i%3]:['#b06133','#9b4b28','#a95931'][i%3]
  g.fillRect(-1,y,2,.251)
  for(let j=0;j<20;j++){
   const h=y+rand()*.24
   line(g,rand()>.42?'#ffc67722':'#551f1826',rand()*2-1,h,rand()*2-1,h+.006,.003+rand()*.008)
  }
  line(g,'#361420',-1,y,1,y,.009)
 }
 oval(g,'#451a15b0',0,.06,.95,.93)
 oval(g,fire?'#271b23':'#9b4f2c',0,0,.94)
 oval(g,fire?'#42281e':glaze(g,'#ffc980','#e09451',.96),0,0,.91)
 ring(g,fire?'#ff8e47':'#ffce87',.916,.013)
 for(let i=0;i<1150;i++){
  const a=rand()*turn,r=.56+rand()*.51
  oval(g,fire?'#ff9b464a':'#ffeac974',r*cos(a),r*sin(a),.001+.006*rand())
 }
}
function cache(draw){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=720
 const g=canvas.getContext('2d')
 g.setTransform(360,0,0,360,360,360)
 draw(g)
 return canvas
}
function dough(g,model){
 const z=model.zones
 for(let i=0;i<6;i++){
  const {angle:a,extent:d}=z[i],ok=d>=.693&&d<=.86
  ring(g,ok?'#13bb93':'#6c371e50',.784,.155,a-.49,a+.49)
  ring(g,ok?'#e7fff9':'#fff2d6',.867,.018,a-.49,a+.49)
 }
 function blob(c,y){
  g.beginPath()
  for(let i=0;i<120;i++){
   const r=z[Math.floor(i/20)].extent,s=z[(Math.floor(i/20)+1)%6].extent
   const d=r+(s-r)*(.5-.5*cos(PI*(i%20)/20)),a=turn*i/120
   g.lineTo(cos(a)*d,sin(a)*d+y)
  }
  g.closePath();g.fillStyle=c;g.fill()
 }
 blob('#793e2a99',.046);blob('#d4904a',.028)
 blob(glaze(g,'#fff5db','#ffce83',.88),0)
 for(const {angle:a,extent:d} of z){
  const done=d>=.693&&d<=.86
  const x=cos(a)*(d-.079),y=sin(a)*(d-.079)
  oval(g,'#f8e1ae',x,y+.013,.072,.062,a)
  oval(g,done?'#80ad67':'#e5ad68',x,y,.071,.061,a)
  if(done)continue
  g.save();g.translate(x,y);g.rotate(a+(d>.86?PI:0))
  g.lineCap='round'
  line(g,'#613426',-.029,0,.051,0,.019)
  for(const s of [-1,1])line(g,'#613426',.017,.03*s,.051,0,.019)
  g.restore()
 }
}
function slice(g,m){
 const [a,b]=m.targets
 function cut(x,y,u,v){
  line(g,'#6a341b',x,y,u,v,.021)
  line(g,'#ffe9b0',x,y+.012,u,v+.012,.007)
 }
 for(const angle of m.cuts){
  const x=.78*cos(angle),y=.78*sin(angle)
  cut(-x,-y,x,y)
 }
 if(m.score!==null){
  g.save()
  g.beginPath();g.arc(0,0,.785,0,turn);g.clip()
  const {start:s,end:e}=m.drag
  cut(2*s.x-e.x,2*s.y-e.y,2*e.x-s.x,2*e.y-s.y)
  g.restore()
  return
 }
 if(m.score===null){
  g.setLineDash([.045,.04]);line(g,'#42211f',a.x,a.y,b.x,b.y,.018);g.setLineDash([])
  for(const p of [a,b]){
   oval(g,'#12304a',p.x,p.y,.1);oval(g,'#ffe069',p.x,p.y,.076);oval(g,'#fff5cb',p.x,p.y,.041)
  }
 }
 if(m.drag){
  const {start:s,end:e}=m.drag
  line(g,'#722616',s.x,s.y,e.x,e.y,.029)
  line(g,'#ffe8b1',s.x,s.y,e.x,e.y,.011)
  if(m.score===null){
   oval(g,'#0d2034',e.x,e.y,.085)
   oval(g,'#d8e8ed',e.x,e.y,.065)
   oval(g,'#23425a',e.x,e.y,.025)
  }
 }
}
function bake(g,m,base){
 g.save();g.rotate(m.rotation)
 g.drawImage(base,-1,-1,2,2)
 const heats=m.active?[...m.rounds,m.heat]:m.rounds
 for(let j=0;j<heats.length;j++){
  const h=heats[j],a=-PI/2-j*turn/3
  const grad=g.createRadialGradient(0,0,.29,0,0,.8)
  grad.addColorStop(0,'#812e1000');grad.addColorStop(1,h>.84?'#3a100bf5':'#b6340ed6')
  g.beginPath();g.moveTo(0,0);g.arc(0,0,.802,a-PI/3,a+PI/3);g.closePath()
  g.globalAlpha=h;g.fillStyle=grad;g.fill();g.globalAlpha=1
 }
 g.restore()
 for(let i=0;i<17;i++){
  const a=PI*(1.145+i*.044)
  const h=.113+.055*sin(i*1.87+m.time*6)
  g.save();g.translate(.823*cos(a),.823*sin(a));g.rotate(a+PI/2)
  for(const [color,f] of [['#f25c1c',1],['#ffb32a',.72],['#ffe495',.46]]){
   g.beginPath();g.moveTo(-.058*f,0)
   g.bezierCurveTo(-.086*f,-.073,-.015*f,-h*f*.51,.029*f,-h*f)
   g.bezierCurveTo(.017*f,-h*f*.64,.075*f,-.038,.052*f,0)
   g.fillStyle=color;g.fill()
  }
  g.restore()
 }
 const from=PI*.18,to=PI*.82
 ring(g,'#162336',.871,.097,from,to)
 ring(g,'#82f8ce',.87,.064,to-(to-from)*.84,to-(to-from)*.54)
 const a=to-(to-from)*m.heat
 oval(g,'#1a2636',.87*cos(a),.87*sin(a),.061)
 oval(g,'#fff',.87*cos(a),.87*sin(a),.043)
}
const instructions={
 slice:['La bianca di Rino','Ultimo taglio fra i punti gialli'],
 dough:['L’impasto di Rino','Trascina i bordi fino all’anello'],
 fire:['La bocca del forno','Gira sul verde, tre volte']
}
export class Bench{
 constructor(job,body,audio,start){
  const m=this.model=counterGame(job),fire=m.type==='fire'
  this.audio=audio;this.start=start
  this.base=cache(g=>board(g,fire))
  if(m.type!=='dough')this.pizza=cache(g=>pastry(g,m.type==='slice'))
  const [title,tip]=instructions[m.type]
  const hint=m.type==='slice'?m.portions+' spicchi · '+tip:tip
  body.innerHTML='<div class="worktop"><canvas width="720" height="720" aria-label="'+title+'"></canvas></div>'+
   '<div class="recipe"><b>'+title+'</b><p aria-live="polite">'+hint+'</p><small>Fino a +6 s per sosta</small>'+
   '<button class="primary" data-kitchen="action"></button><button data-kitchen="skip">Parti subito</button></div>'
  this.text=body.querySelector('p');this.sub=body.querySelector('small')
  this.btn=body.querySelector('.primary');this.skip=body.querySelector('[data-kitchen=skip]')
  const canvas=this.canvas=body.querySelector('canvas')
  const point=e=>{
   const box=canvas.getBoundingClientRect()
   return {x:(e.clientX-box.left)*2/box.width-1,y:(e.clientY-box.top)*2/box.height-1}
  }
  canvas.onpointerdown=e=>{
   if(this.pointer!=null||m.score!==null)return
   if(fire){this.action();return}
   canvas.setPointerCapture(e.pointerId)
   this.pointer=e.pointerId
   m.down(point(e));this.draw()
  }
  canvas.onpointermove=e=>{
   if(this.pointer!==e.pointerId)return
   m.move(point(e));this.draw()
  }
  canvas.onpointerup=e=>{
   if(this.pointer!==e.pointerId)return
   this.pointer=null
   m.up(point(e))
   if(m.partial)this.text.textContent='Prova un taglio più lungo'
   audio.fx('soft');this.draw()
  }
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{
   if(this.pointer!==e.pointerId)return
   this.pointer=null;m.cancel();this.draw()
  }
  this.draw()
 }
 action(){
  const m=this.model
  if(m.score!==null){this.start(m.score*2);return}
  if(m.type==='dough')m.finish()
  if(m.type==='fire')m.bake()
  this.audio.fx('soft')
  this.draw()
 }
 update(dt){
  if(!this.model.active)return
  this.model.tick(dt);this.draw()
 }
 draw(){
  const m=this.model,g=this.canvas.getContext('2d')
  g.setTransform(360,0,0,360,360,360)
  g.drawImage(this.base,-1,-1,2,2)
  if(m.type==='dough'){
   dough(g,m)
   this.btn.disabled=m.score===null&&(this.pointer!=null||m.good<2)
  }
  if(m.type==='slice'){g.drawImage(this.pizza,-1,-1,2,2);slice(g,m)}
  if(m.type==='fire')bake(g,m,this.pizza)
  if(m.score!==null){
   if(!this.skip.hidden){
    this.audio.fx(m.score?'bonus':'soft')
    this.text.textContent=['Ci pensa Lia','Quasi!','Bel lavoro','A regola d’arte'][m.score]
    this.sub.textContent=m.score?'+'+m.score*2+' s per ogni sosta':'Tempo normale'
    this.skip.hidden=true
    this.btn.hidden=false;this.btn.innerHTML=icon('play')+'Parti'
   }
  }else if(m.type==='slice')this.btn.hidden=true
  else{
   const next=m.type==='fire'?m.active?'Gira · '+(m.rounds.length+1)+'/3':'Inforna':m.good===6?'In forno':m.good<2?'Stendi · '+m.good+'/6':'Conferma · '+m.good+'/6'
   if(this.btn.textContent!==next)this.btn.textContent=next
  }
 }
}
