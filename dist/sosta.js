import {preciseStop} from './specialita.js'
import {STOP_RADIUS} from './ordini.js'

const {abs,min,max,sqrt,hypot,floor}=Math
const footprints=new WeakMap()
const cell=(x,z)=>floor(x/64)+floor(z/64)*2048

// Each address only needs the OSM walls that reach its drop circle.
// Build the lookup once per map, including buildings across cell borders.
function nearby(buildings,goal){
 if(!buildings)return []
 let tiles=footprints.get(buildings)
 if(!tiles){
  tiles=new Map()
  for(const [,,p] of buildings){
   let x1=Infinity,x2=-Infinity,z1=Infinity,z2=-Infinity
   for(let i=0;i<p.length;i+=2){
    x1=min(x1,p[i]);x2=max(x2,p[i]);z1=min(z1,p[i+1]);z2=max(z2,p[i+1])
   }
   for(let i=floor((x1-20)/64);i<=floor((x2+20)/64);i++)
    for(let j=floor((z1-20)/64);j<=floor((z2+20)/64);j++){
     const key=i+j*2048
     if(!tiles.has(key))tiles.set(key,[])
     tiles.get(key).push(p)
    }
  }
  footprints.set(buildings,tiles)
 }
 return tiles.get(cell(goal.x,goal.z))||[]
}

// A courtyard can be several metres deep. Use the actual nearest wall,
// including long façades with no vertex near the meeting point.
const doors=new WeakMap()
export function atBuilding(buildings,goal){
 if(!buildings)return false
 if(doors.has(goal))return doors.get(goal)
 const found=nearby(buildings,goal).some(p=>{
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   const x=goal.x-p[i],z=goal.z-p[i+1],dx=p[j]-p[i],dz=p[j+1]-p[i+1]
   const t=min(1,max(0,(x*dx+z*dz)/(dx*dx+dz*dz||1)))
   if((x-t*dx)**2+(z-t*dz)**2<=400)return true
  }
  return false
 })
 doors.set(goal,found)
 return found
}

// Transform the wall into the bay's frame. Test every segment against
// the rectangle, then handle the case of a bay enclosed by a footprint.
function overlaps(b,p){
 const {x,z,dx,dz}=b,h=b.half+.16,w=b.width+.16
 let a=(p.at(-2)-x)*dx+(p.at(-1)-z)*dz,c=(p.at(-1)-z)*dx-(p.at(-2)-x)*dz,inside=false
 for(let i=0;i<p.length;i+=2){
  const u=(p[i]-x)*dx+(p[i+1]-z)*dz,v=(p[i+1]-z)*dx-(p[i]-x)*dz
  if((c>0)!==(v>0)&&a-c*(u-a)/(v-c)>0)inside=!inside
  if(max(a,u)>=-h&&min(a,u)<=h&&max(c,v)>=-w&&min(c,v)<=w&&
     abs(a*v-c*u)<=h*abs(v-c)+w*abs(u-a))return true
  a=u;c=v
 }
 return inside
}

// Protect one side of the physical approach for free parking. The
// centreline and the doorstep must remain valid ways to meet the attendant.
export function parkingBay({goal,meet,done,route=[],net}){
 if(!goal||meet!==done)return null
 const walls=nearby(net?.buildings,goal)
 let best=null,score=Infinity
 function tryLink(e,remaining){
  const span=min(e.l,12.6-remaining)
  if(span<=0)return
  // The road mask and physics both have round caps. A short OSM link
  // can fit a scooter over its endpoints by giving up some outer width.
  const radius=e.w*.5-.4
  const cap=min(1,sqrt(max(0,radius**2-1.56**2)))
  const half=min(3.75,max(span*.47,min(1.95,span*.5+cap)))
  const end=min(span*.5,half),fromEnd=max(end,min(span-end,6-remaining))
  const over=max(0,half-fromEnd,half+fromEnd-e.l)
  const room=sqrt(max(0,radius**2-over**2))
  const width=min(1.05,(room-.26)*.5)
  if(width<.5)return
  const {dx,dz,dir}=e
  for(const sign of [1,-1]){
   const side=sign*min(2.35,room-width)
   const x=e.b.x-dx*fromEnd-dz*side,z=e.b.z-dz*fromEnd+dx*side
   const u=x-goal.x,v=z-goal.z,d=hypot(u,v)
   const far=abs(u*dx+v*dz)+half,edge=abs(v*dx-u*dz)+width
   if(far*far+edge*edge>STOP_RADIUS**2)continue
   const cost=(d<3||d>11?10:0)+abs(d-6)*.24+(3.75-half)*.55+max(0,1.7-half)*4+(sign<0?.3:0)
   if(cost>=score)continue
   const b={x,z,dx,dz,dir,width,half}
   if(inBay(goal,b)||walls.some(p=>overlaps(b,p)))continue
   best=b;score=cost
  }
 }
 let remaining=0
 for(let i=route.length-1;i>=0&&remaining<12.6;i--){
  tryLink(route[i],remaining)
  remaining+=route[i].l
 }
 if(score<10)return best
 // Very short final links, crossings and bends sometimes need another
 // incoming branch. Never search along a one-way exit or an unrelated road.
 const queue=(goal.inc||[]).map(e=>({e,m:0})),seen=new Set()
 for(let i=0;i<queue.length;i++){
  const {e,m}=queue[i]
  if(seen.has(e)||m>=12.6)continue
  seen.add(e)
  tryLink(e,m)
  for(const f of e.a.inc||[])if(f!==e.rev)queue.push({e:f,m:m+e.l})
 }
 return best
}
export function inBay(p,bay=p.bay){
 if(!bay)return false
 const x=p.x-bay.x,z=p.z-bay.z
 return abs(x*bay.dx+z*bay.dz)<=bay.half+1e-8&&abs(z*bay.dx-x*bay.dz)<=bay.width+1e-8
}


// Prediction shared by the road marking and the instrument panel. A
// forecast is only meaningful on a straight approach to the actual door.
// The rider can still choose any route, including with navigation off.
export function brakePreview(r){
 if(!r.goal||r.hold||r.encounter||r.range>60||abs(r.steer)>.43)return null
 const dx=Math.sin(r.heading),dz=-Math.cos(r.heading)
 const u=r.goal.x-r.x,v=r.goal.z-r.z,along=u*dx+v*dz
 if(along<0||abs(v*dx-u*dz)>STOP_RADIUS)return null
 const distance=r.brakingDistance,remaining=along-distance
 const target=preciseStop(r)||STOP_RADIUS
 if(remaining>target+13||remaining< -target-6)return null
 const x=r.x+dx*distance,z=r.z+dz*distance
 const bay=inBay({x,z},r.bay)
 const hit=hypot(x-r.goal.x,z-r.goal.z)<=target
 return {x,z,distance,bay,hit,ideal:hit&&(!r.bay||bay),late:remaining<0&&!hit}
}
