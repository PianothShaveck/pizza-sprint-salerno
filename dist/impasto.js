// The three short kitchen gestures use normalized board coordinates
// (-1 to 1). Results therefore do not depend on CSS pixels or refresh rate.
const turn=Math.PI*2
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
export const stations={
 2:'slice',4:'dough',6:'slice',8:'fire',10:'slice',11:'fire'
}
export function recipe(job){
 return job.own?['fire','dough','slice'][job.index%3]:job.j===3?stations[job.i]:null
}
export function counterGame(job){
 const type=recipe(job)
 if(!type)return null
 const i=job.own?job.index%3+3:job.i
 const angle=i===10?-.31:(job.index%4-1.6)*.52
 const offset=i===10?.135:0
 const a={x:Math.cos(angle),y:Math.sin(angle)}
 const targets=[-.797,.797].map(t=>({x:t*a.x-offset*a.y,y:t*a.y+offset*a.x}))
 // The last pass is the player's. For the family recipe the two cuts
 // meet just off centre, leaving Rino's larger serving.
 const portions=i===6||job.own&&job.index%2?6:4
 const cuts=Array.from({length:portions/2-1},(_,n)=>angle+(n+1)*turn/portions)
 const rate=i===8?.35:i===11?.405:.43
 const zones=Array.from({length:6},(_,n)=>({angle:n*turn/6,extent:.48}))
 const rounds=[]
 let time=0,active=false,rotating=0,progress=0,miss=false,drag=null,score=null
 function stretch(pos){
  const n=Math.round(Math.atan2(pos.y,pos.x)*6/turn+6)%6
  const k=zones[n]
  const d=pos.x*Math.cos(k.angle)+pos.y*Math.sin(k.angle)
  if(d>.88||d<k.extent-.12)return
  drag={n,at:d,before:k.extent}
 }
 function move(pos){
  if(!drag||score!=null)return
  if(type==='slice'){drag.end=pos;return}
  const k=zones[drag.n]
  k.extent=clamp(drag.before+pos.x*Math.cos(k.angle)+pos.y*Math.sin(k.angle)-drag.at,.36,.95)
 }
 function down(pos){
  if(score!==null||drag||type==='fire')return
  miss=false
  if(type==='dough')stretch(pos)
  else drag={start:pos,end:pos}
 }
 function up(pos){
  if(!drag)return
  move(pos)
  if(type==='slice'){
   const {start:s,end:e}=drag
   const dx=e.x-s.x,dy=e.y-s.y,len=Math.hypot(dx,dy)
   const errors=targets.map(p=>{
    const f=clamp(((p.x-s.x)*dx+(p.y-s.y)*dy)/(len*len||1),0,1)
    return Math.hypot(p.x-s.x-dx*f,p.y-s.y-dy*f)
   })
   const error=Math.max(...errors)
   if(len<1.1){miss=true;drag=null;return}
   score=error<.125?3:error<.22?2:error<.34?1:0
   return
  }
  drag=null
 }
 function finish(){
  if(type==='dough'&&score===null&&!drag){
   const valid=zones.filter(q=>q.extent>=.693&&q.extent<=.86).length
   if(valid<2)return
   score=Math.floor(valid/2)
  }
 }
 function bake(){
  if(type!=='fire'||score!==null||rotating>0)return
  if(!active){active=true;return}
  rounds.push(progress)
  progress=0
  if(rounds.length===3){
   active=false
   score=rounds.filter(q=>q>=.54&&q<=.84).length
  }else rotating=.36
 }
 function tick(dt){
  if(!active||score!==null)return
  if(rotating>0){rotating=Math.max(0,rotating-dt);return}
  time+=dt
  progress=Math.min(1,progress+dt*rate)
  if(progress>=1)bake()
 }
 return {type,i,targets,portions,cuts,zones,rounds,down,move,up,tick,bake,finish,
  cancel(){
   if(type==='dough'&&drag)zones[drag.n].extent=drag.before
   if(score===null)drag=null
  },
  get score(){return score},get drag(){return drag},get partial(){return miss},
  get time(){return time},get heat(){return progress},get active(){return active},
  get rotation(){return (Math.min(2,rounds.length)-rotating/.36)*turn/3},
  get good(){return zones.filter(q=>q.extent>=.693&&q.extent<=.86).length}
 }
}
