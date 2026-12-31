import {Batch} from './forme.js'
import {Group} from './three.module.js'
import {station,stationTrees} from './fermate.js'

// Ordered rail ways in the bundled OSM snapshot. Follow the actual centre
// line in either node order. The other track at Mercatello is a passing loop.
const route=[1139,153,251,431,432,156,1491,267,265,383,188,268,169,242,240,407,395,270,413,403,406,397,412,394,266,269,264,244,241]
const replaced=new Set([...route,243,245,398,33,27,28,30,1136,29,26,404,400,410,399,136,137,1138,
 166,162,179,165,1135,391,401,408,396,411,392,178,163,177])
const {atan2,cos,sin,hypot,min,max}=Math
const iron=0x465360,edge=0xd4cdc0,cement=0xa79f90
export const stops=[
 {id:4190669370,name:'Salerno Centrale',sub:'Metropolitana',s:0,platform:-4.8,length:126},
 {id:1575879327,name:'Torrione',sub:'Via P. del Pezzo',s:1645,platform:4.7,length:147},
 {id:1575879334,name:'Pastena',sub:'R. Cocchia · Italia / Europa',s:2642,platform:4.9,length:118},
 {id:1575879328,name:'Mercatello',sub:'Mariconda',s:3446,platform:4.35,length:145},
 {id:1575879330,name:'Arbostella',sub:'Via S. Allende',s:4580,platform:5.2,length:117},
 {id:1575879331,name:'Stadio Arechi',sub:'San Leonardo · Ospedale',s:5596,platform:5.3,length:117}
]
// Elevations in the game coordinate system. The coarse DEM blends rail
// beds with road cuts. Interpolate the deck separately across underpasses.
const grade=[[-140,6.6],[52,6.75],[300,17.1],[535,23.1],[758,24.3],[1132,23.9],
 [1548,21.8],[1720,20.1],[2200,18.3],[2438,17.85],[2580,17.1],[2720,17],[2794,16.9],
 [3034,14.6],[3340,12.85],[3520,12.85],[3650,13.65],[3805,14.2],[4190,7.9],
 [4520,5.55],[4645,5.85],[4893,12.4],[5380,13.84],[5660,14.12]]
// Distance along the track, lateral offset towards the hills.
const passing=[[3271,0],[3319,3],[3370,8.35],[3495,8.95],[3549,6.25],[3621,0],
 [5405,0],[5518,10.15],[5581,10.7],[5656,10.7]]
const inland=[[-140,2.1],[1560,2.1],[1572,8.45],[1719,8.45],[1730,2.1],[2587,2.1],
 [2594,8.5],[2704,8.5],[2714,2.1],[3271,2.1],[3370,10.5],[3495,11],[3520,9.3],
 [3549,7.65],[3621,1.93],[3675,1.93],[3700,2.1],[4510,2.1],[4520,8.75],[4640,8.75],
 [4650,2.1],[5405,2.1],[5518,12.35],[5656,12.8]]
const sea=[[-140,-2.1],[600,-2.1],[638,-11.9],[3800,-11.9],[4400,-11.9],[4628,-11.8],[4650,-10.65],[4700,-11.9],[5656,-11.9]]
const bridges=[[282,345],[503,561],[1086,1166],[1531,1561],[2419,2456],[2560,2593],[2760,2821],[3011,3051],[3613,3692],[3766,3843],[4875,4912]]
const interp=(a,b,t)=>a+(b-a)*t
function at(list,s){
 for(let i=1;i<list.length;i++){
  const [end,y]=list[i],[start,x]=list[i-1]
  if(s<=end)return interp(x,y,max(0,(s-start)/(end-start)))
 }
 return list.at(-1)[1]
}
export const railHeight=s=>at(grade,s)
export const secondTrack=s=>at(passing,s)
export function metroRoute(paths){
 const line=[]
 let origin
 for(const id of route){
  const [kind,p]=paths[id]
  if(kind!==1)throw Error('Tracciato metro non aggiornato '+id)
  for(let i=0;i<p.length;i+=2){
   const j=p[0]<p.at(-2)?i:p.length-i-2,x=p[j],z=p[j+1],a=line.at(-1)
   if(a){
    const l=hypot(x-a.x,z-a.z)
    if(!l)continue
    if(i===0)throw Error('Binari scollegati '+id)
    a.angle=atan2(z-a.z,x-a.x)
    line.push({x,z,s:a.s+l})
   }else line.push({x,z,s:0})
  }
  if(id===1139)origin=line.at(-1).s
 }
 for(const p of line)p.s-=origin
 line.at(-1).angle=line.at(-2).angle
 for(let i=0;i<line.length;i++)line[i].joint=(line[i].angle+line[max(i-1,0)].angle)/2
 function point(s,v=0,y=railHeight(s)){
  let i=0,j=line.length-1
  while(j-i>1){
   const m=(i+j)>>1
   if(line[m].s<=s)i=m
   else j=m
  }
  const a=line[i],b=line[i+1],t=(s-a.s)/(b.s-a.s),angle=interp(a.joint,b.joint,t)
  return [interp(a.x,b.x,t)+sin(angle)*v,y,interp(a.z,b.z,t)-cos(angle)*v]
 }
 return {point,line}
}

function segment(line,s,end){
 const a=at(sea,s),b=at(sea,end),c=at(inland,s),d=at(inland,end)
 const span=bridges.some(([l,r])=>s>=l&&s<r)
 const middle=span?line((s+end)/2,(a+b+c+d)/4):null
 return {s,end,a,b,c,d,span,middle,polygon:[line(s,a),line(end,b),line(end,d),line(s,c),line(s,a)].flatMap(p=>[p[0],p[2]])}
}
function track(b,point,part,cpu){
 const {s,end,a,b:B,c,d,span}=part
 const P=(u,v,h)=>point(u,v,railHeight(u)+h)
 function strip(l,r,L,R,h,col){
  b.quad(P(s,l,h),P(end,L,h),P(end,R,h),P(s,r,h),col)
 }
 function wall(v,w,bot,top,col){
  b.quad(P(s,v,bot),P(end,w,bot),P(end,w,top),P(s,v,top),col)
 }
 strip(a,c,B,d,-.18,0x807e79)
 for(const [u,l,r] of [[s,a,c],[end,B,d]]){
  if(u===-68||u===5656)b.quad(P(u,l,-14),P(u,r,-14),P(u,r,-.18),P(u,l,-.18),cement)
 }
 for(const [v,w] of [[a,B],[c,d]]){
  wall(v,w,span?-1.04:-14,-.38,span?iron:cement)
  wall(v,w,-.38,-.1,edge)
  wall(v,w,-.11,.16,0x655f59)
  const side=v<0?-1:1
  if(!span){
   wall(v+side*.045,w+side*.045,-1.7,-1.48,0xb07455)
   wall(v+side*.035,w+side*.035,-14,-5.24,0x897f71)
   if(!cpu)for(let u=Math.ceil(s/6)*6;u<end;u+=6){
    const x=interp(v,w,(u-s)/(end-s))+side*.069
    b.quad(P(u,x,-14),P(u+.085,x,-14),P(u+.085,x,-.38),P(u,x,-.38),0x766e64)
   }
  }
  for(const h of [.48,1])wall(v,w,h,h+.085,iron)
  for(let i=0;i<end-s;i+=4){
   const u=s+i,t=i/(end-s),x=interp(v,w,t)
   b.quad(P(u,x,.1),P(u+.095,x,.1),P(u+.095,x,1.08),P(u,x,1.08),iron)
  }
 }
 if(span){
  strip(a,c,B,d,-1.04,0x544e4c)
  for(const u of [s,end]){
   const [l,r]=u===s?[a,c]:[B,d]
   if(bridges.some(([start,finish])=>start===u||finish===u))
    b.quad(P(u,l,-14),P(u,r,-14),P(u,r,-1.04),P(u,l,-1.04),cement)
  }
 }
 const rails=[[0,0]]
 if(s>=638)rails.push([-6,-6],[-9.65,-9.65])
 if((s>=3271&&s<3621)||s>=5405)rails.push([secondTrack(s),secondTrack(end)])
 for(const [v,w] of rails){
  strip(v-1.42,v+1.42,w-1.42,w+1.42,-.151,0x615e5d)
  if(!cpu)for(let k=Math.ceil(s/1.26)*1.26;k<end-.1;k+=1.26){
   const x=interp(v,w,(k-s)/(end-s))
   b.quad(P(k,x-1.19,-.126),P(k+.28,x-1.19,-.126),P(k+.28,x+1.19,-.126),P(k,x+1.19,-.126),0xaba395)
  }
  for(const n of [-.72,.72]){
   strip(v+n-.075,v+n+.075,w+n-.075,w+n+.075,0,edge)
   wall(v+n,w+n,-.155,0,iron)
  }
  if(v>=0||!cpu){
   wall(v,w,5.47,5.52,iron)
   if(!cpu)wall(v,w,6.31,6.35,iron)
  }
 }
 // Portals carry both the suburban line and the two through tracks.
 for(let u=Math.ceil(s/36)*36;u<end;u+=36){
  if(u<80)continue
  const p=point(u),q=point(u+1),ang=atan2(q[2]-p[2],q[0]-p[0])
  const l=at(sea,u)+.25,r=at(inland,u)-.25
  for(const v of [l,r]){
   const [x,y,z]=point(u,v)
   b.box(x,y-.22,z,.23,7.34,.23,iron,ang)
   b.box(x,y-.22,z,.41,.76,.41,edge,ang)
  }
  const [x,y,z]=point(u,(l+r)/2)
  b.box(x,y+6.84,z,.27,.25,r-l+.64,iron,ang)
  for(const v of [0,...(secondTrack(u)>2?[secondTrack(u)]:[])]){
   const [X,,Z]=point(u,v)
   b.pole(X,y+5.51,Z,.07,1.35,iron)
  }
 }
}

// Timetable for two shuttles. They meet on separate tracks at Mercatello
// and reverse at the termini. Each leg starts and ends at zero speed.
const schedule=[0,88,144,195,292,390]
export function service(t){
 const phase=((t%780)+780)%780,returning=phase>390
 const time=returning?780-phase:phase
 for(let i=1;i<schedule.length;i++){
  if(time>schedule[i])continue
  const duration=schedule[i]-schedule[i-1]-9
  const f=min(1,max(0,(time-schedule[i-1]-4.5)/duration))
  const k=.21,dist=f<k?f*f/(2*k):f>1-k?1-k-(1-f)**2/(2*k):f-k/2
  return {s:interp(stops[i-1].s,stops[i].s,dist/(1-k)),returning}
 }
}
function carriage(){
 const b=new Batch(),blue=0x1b528a,white=0xe7eeed,glass=0x19354b
 b.box(0,.35,0,16.55,.59,2.49,iron)
 b.box(0,.91,0,16.68,2.93,2.86,white)
 b.box(0,3.8,0,16.38,.22,2.71,0x899aa3)
 b.box(0,4,0,8.9,.27,2.21,0x5c747b)
 for(const side of [-1,1]){
  b.box(0,.91,side*1.436,16.65,.55,.04,blue)
  b.box(0,3.46,side*1.436,16.63,.19,.04,0x2da4ae)
  b.box(0,1.89,side*1.44,16.6,1.35,.04,glass)
  for(let i=-4;i<=4;i++)b.box(i*1.81,1.89,side*1.47,.15,1.35,.03,white)
  for(const u of [-5.47,5.47]){
   b.box(u,.95,side*1.48,1.72,2.54,.04,0xec6b36)
   for(const a of [-.4,.4])b.box(u+a,1.84,side*1.51,.59,1.27,.04,glass)
  }
  b.box(side*8.34,1.01,0,.24,2.5,2.82,blue)
  b.box(side*8.48,1.83,0,.06,1.47,2.53,glass)
  for(const v of [-.91,.91])b.box(side*8.5,1.37,v,.09,.19,.48,0xffe994)
  b.box(side*5.9,.05,0,2.4,.61,2.25,0x222e39)
 }
 return b.mesh()
}
export class Metro{
 constructor(paths,Y,cpu=false){
  const {point,line}=metroRoute(paths)
  this.point=point;this.cpu=cpu;this.far=cpu?370:530
  const cuts=new Set([-68,...line.map(p=>p.s),...grade.map(p=>p[0]),...bridges.flat(),...inland.map(p=>p[0]),...sea.map(p=>p[0]),...passing.map(p=>p[0])])
  for(let u=0;u<=5656;u+=18)cuts.add(u)
  const sorted=[...cuts].filter(u=>u>=-68&&u<=5656).sort((a,b)=>a-b)
  this.parts=[];this.items=[];this.trains=[];this.plants=stationTrees(point)
  let chunk
  for(let i=1;i<sorted.length;i++){
   const s=sorted[i-1],end=sorted[i]
   if(!chunk||s-chunk.start>=165){
    const [x,,z]=point(s+85)
    const parts=[]
    chunk={start:s,x,z,radius:103,parts,build:()=>{
     const b=new Batch()
     for(const part of parts)track(b,point,part,cpu)
     return b.mesh()
    }}
    this.items.push(chunk)
   }
   const part=segment(point,s,end)
   chunk.parts.push(part);this.parts.push(part)
  }
  for(const stop of stops){
   const [x,,z]=point(stop.s)
   this.items.push({x,z,radius:110,stop,build:()=>station(stop,point,Y)})
  }
 }
 replaces(i){return replaced.has(i)}
 update(scene,p){
  for(const item of this.items){
   const {x,z,radius}=item,d2=(p.x-x)**2+(p.z-z)**2
   const near=d2<(this.far+radius)**2
   if(near&&!item.mesh){
    item.mesh=item.build()
    scene.add(item.mesh)
   }
   if(!item.mesh)continue
   item.mesh.visible=near
   if(d2>(this.far+radius+230)**2){
    scene.remove(item.mesh)
    item.mesh.traverse(o=>{
     o.geometry?.dispose()
     if(o.material?.map){o.material.map.dispose();o.material.dispose()}
    })
    item.mesh=null
   }
  }
 }
 run(scene,p,t){
  for(let i=0;i<2;i++){
   const {s,returning}=service(t+184+i*390)
   // Use the passing loop on the way back. At Arechi the train must
   // depart from the same track it arrived on.
   const pos=u=>this.point(u,returning&&u<3621?secondTrack(u):0)
   const [x,,z]=pos(s)
   let train=this.trains[i]
   const near=(!p.free||p.tourTraffic!==false)&&(p.x-x)**2+(p.z-z)**2<(this.far+40)**2
   if(!near){if(train)train.visible=false;continue}
   if(!train){
    train=this.trains[i]=new Group()
    const car=this.car??=carriage()
    train.add(car.clone(),car.clone(),car.clone());scene.add(train)
   }
   train.visible=true
   for(let j=0;j<3;j++){
    const u=s+(j-1)*17.38,obj=train.children[j],a=pos(u-8),b=pos(u+8)
    obj.position.set(...pos(u))
    obj.rotation.set(0,-atan2(b[2]-a[2],b[0]-a[0]),atan2(b[1]-a[1],16),'YXZ')
   }
  }
 }
}
