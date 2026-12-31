import {Batch,palm} from './forme.js'
import {rng} from './corsa.js'
import {front,assemble} from './facciate.js'

const {atan2,PI,min,max,sin,cos}=Math
const white=0xf7f1df,blue=0x143675,red=0xc93836,stone=0xd6c6af,brick=0xb76145,
 metal=0x5c6e73,glass=0x547889,dark=0x172b3b,green=0x2b685a

// The two halves of a single texture serve every sign at this stop.
function board(stop){
 return c=>{
  c.fillStyle='#153979';c.fillRect(0,0,512,128)
  c.fillStyle='#fff';c.font='bold 59px Arial';c.fillText(stop.name,14,57,482)
  c.font='39px Arial';c.fillText(stop.sub,14,107,482)
 }
}
function metro(c){
 c.fillStyle='#c83231';c.fillRect(0,0,512,128)
 c.fillStyle='white';c.font='bold 124px Arial';c.scale(4,1);c.fillText('M',11,109,106)
}
function totem(site,x,y,z,a){
 const {b}=site
 b.pole(x,y-.45,z,.1,3.98,metal)
 b.box(x,y+3.46,z,1.42,1.42,1.42,dark,a)
 for(let i=0;i<4;i++)front(site,x,z,a+i*PI/2,1.4).sign(0,y+3.5,.72,1.34,1.34,1,metro)
}
function entrance(site,point,Y,stop,s,v,width){
 const [x,,z]=point(s,v),q=point(s+1,v),y=Y(x,z)
 const a=atan2(q[2]-z,q[0]-x)+(v>0?PI:0)
 const f=front(site,x,z,a,width),{box,panel,xyz}=f,b=site.b
 const h=max(7.85,point(s)[1]-y+1.33),arc=min(11,width*.32)
 // Stone courses, terracotta parapet, segmental white arch and inset gates.
 box(0,y-3,-1.47,width,h+2.55,2.95,stone)
 for(const h0 of [.85,2.1,3.34])panel(0,y+h0,.03,width,.069,0xa26b58)
 box(0,y+3.38,-1.34,width-2,h-3.38,2.86,brick)
 box(0,y+h,-1.39,width-1.6,.19,3.23,white)
 for(let i=-12;i<12;i++){
  const p=(j,top)=>xyz(j*arc/12,y+3.39+(top?(1-(j/12)**2)*(h-5.62):0),.12)
  b.quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),white)
 }
 box(0,y+3.25,.44,11.9,.18,1.22,white)
 panel(0,y-.45,.08,9.3,3.69,dark)
 for(const side of [-1,1]){
  panel(side*4.12,y-.37,.095,1.56,3.61,metal)
  for(let i=0;i<7;i++)panel(side*(3.46+i*.21),y-.37,.11,.053,3.61,stone)
  for(const k of [.9,1.9,2.9])panel(side*4.12,y+k,.12,1.55,.069,white)
  panel(side*3.13,y+.1,.12,.19,3.01,0x405257)
  if(width>24)f.sign(side*(width*.5-3.3),y+4.41,.13,1.37,1.37,1,metro)
 }
 // Receding light strips and the lip of the stairs, visible from the street.
 for(let i=0;i<4;i++){
  panel(0,y+2.98-i*.25,.12,4.2-i*.93,.083-i*.014,0xffe6aa)
  panel(0,y+.04+i*.12,.12,6-i*.61,.09,0x7d8b8b)
 }
 for(const side of [-1,1]){
  const u=side*6.28
  box(u,y+1.02,.08,1.52,1.97,.14,metal)
  panel(u,y+1.11,.16,1.32,1.78,white)
  panel(u,y+2.55,.18,1.32,.34,blue)
  for(let i=0;i<5;i++)panel(u,y+1.31+i*.25,.18,1.08,.054,glass)
 }
 f.sign(0,y+h-2.03,.15,7.88,1.9,0,board(stop))
}

function platform(site,point,stop){
 const {s,platform:v,length}=stop,b=site.b
 const p=(u,d,h)=>{const a=point(u,d);a[1]+=h;return a}
 const island=s===3446||s===5596
 const width=island?(s===3446?5.1:6.16):5.55
 const start=s-length/2,end=s+length/2
 // The platform follows the grade. Taper both ends of the passing loop.
 const middle=u=>s===3446?4.22+.002*(u-s):v
 const left=u=>middle(u)-width/2,right=u=>middle(u)+width/2
 for(let u=start;u<end;u+=6){
  const k=min(end,u+6)
  function ribbon(fn,x,w,h,col){
   b.quad(p(u,fn(u)+x,h),p(k,fn(k)+x,h),p(k,fn(k)+x+w,h),p(u,fn(u)+x+w,h),col)
  }
  ribbon(left,0,width,.69,0xd4b992)
  for(const side of [-1,1]){
   const edge=side<0?left:right
   b.quad(p(u,edge(u),-.2),p(k,edge(k),-.2),p(k,edge(k),.69),p(u,edge(u),.69),stone)
   ribbon(edge,-side*.22,side*.17,.706,white)
   ribbon(edge,-side*.65,side*.33,.707,0xf4c049)
  }
 }
 for(const u of [start,end])b.quad(p(u,left(u),-.2),p(u,right(u),-.2),p(u,right(u),.69),p(u,left(u),.69),stone)
 const a=point(s),q=point(s+1),angle=atan2(q[2]-a[2],q[0]-a[0])
 const cover=s===0?94:s===4580?53:73
 for(let i=-3;i<=3;i++){
  const u=s+i*cover/7,[x,y,z]=point(u,middle(u))
  const f=front(site,x,z,angle,10)
  f.box(0,y+.54,0,.39,3.51,.5,metal)
  for(const side of [-1,1]){
   const [X,,Z]=f.xyz(0,0,side*2.15)
   b.pole(x,y+3.11,z,.13,1.04,metal,.08,X,Z,4)
  }
  if(i===-2||i===2){
   for(const rot of [angle,angle+PI]){
    const face=front(site,x,z,rot,6)
    face.sign(0,y+2.49,.28,4.76,1.18,0,board(stop))
   }
   f.box(0,y+1.18,0,3.89,.16,1.07,0x9c5e40)
   for(const d of [-1.57,1.57])f.box(d,y+.64,0,.14,.56,.97,metal)
  }
 }
 for(let u=s-cover/2;u<s+cover/2;u+=7){
  const k=min(s+cover/2,u+7)
  const roof=(t,d,dy=0)=>p(t,middle(t)+d,3.97+.052*d*d+dy)
  for(const side of [-1,1]){
   const w=2.92*side
   b.quad(roof(u,0),roof(u,w),roof(k,w),roof(k,0),white)
   b.quad(roof(u,w),roof(u,w,.21),roof(k,w,.21),roof(k,w),stone)
   b.quad(roof(u,w,.21),roof(u,0,.21),roof(k,0,.21),roof(k,w,.21),0xd2d8d6)
  }
 }
 const [x,y,z]=point(s,middle(s)),f=front(site,x,z,angle,10)
 f.box(0,y+.6,0,3.81,3.34,2.16,glass)
 f.box(0,y+3.87,0,4,.21,2.43,metal)
 for(const j of [-1.86,0,1.86])f.box(j,y+.64,0,.15,3.37,2.24,white)
 for(const side of [-1,1]){
  const u=s+side*(length/2-10),[x,y,z]=point(u,middle(u))
  b.pole(x,y+.67,z,.088,4.7,metal)
  b.box(x,y+5.33,z,.28,.16,2.74,white,angle)
 }
}
const palms=[[3427,-25],[3435,-33],[3477,-33],[3484,-27],[3432,16],[3461,28],[3477,19]]
const parkTrees=[4545,4557,4599,4611]
const planters=[-1,1].flatMap(side=>[26,38,58].map(offset=>[side,side<0?-23:17,offset]))
export function stationTrees(point){
 return [...palms,...parkTrees.map(s=>[s,31,1]),...planters.map(([,u,d])=>[5624+u,-d,1])]
  .map(([u,v,type=0])=>{
   const [x,,z]=point(u,v)
   return [x,z,type]
  })
}
function plaza(site,point,Y){
 const b=site.b,r=rng(675334871)
 // Curved rails, painted risers and stairs flanking the underpass.
 const colors=[0x239997,0x309dba,0xf5b54f,0xcb4857,0x2a6669]
 for(const side of [-1,1]){
  const curve=(i,h)=>{
   const a=i/24*1.62
   const [x,,z]=point(3454+side*(7+11*sin(a)),-26.4+9*cos(a))
   return [x,Y(x,z)+h,z]
  }
  for(let i=0;i<24;i++){
   const [x,y,z]=curve(i,0)
   b.pole(x,y+.93,z,.047,1.29,green,.047,x,z,4)
   const band=(l,h,c)=>b.quad(curve(i,l),curve(i+1,l),curve(i+1,h),curve(i,h),c)
   const color=colors[Math.floor((i+side+1)/3)%5]
   b.tri(curve(i,-.41),curve(i+1,-.41),curve(i,.94),color)
   b.tri(curve(i+1,-.41),curve(i+1,.94),curve(i,.94),i%3===0?white:color)
   band(.94,1.06,white)
   band(1.11,1.19,green)
   band(2.14,2.24,green)
  }
  const [x,,z]=point(3454+side*15,-22),f=front(site,x,z,1.2,6)
  const y=Y(x,z)
  for(let j=0;j<7;j++){
   f.box(0,y-.5,j*.52,5.75,.65+.16*j,.53,stone)
   f.box(0,y+.142+.16*j,j*.52,5.75,.05,.54,white)
  }
 }
 for(const [u,v] of palms){
  const [x,,z]=point(u,v),y=Y(x,z)
  palm(b,x,y,z,4.39+r()*1.95,r,false)
  b.box(x,y-.25,z,2.05,.51,2.05,stone,.42)
 }
 for(const [u,v] of [[3432,-28],[3469,-25],[3469,22]]){
  const [x,,z]=point(u,v),y=Y(x,z)
  b.pole(x,y-.28,z,.096,6.52,metal)
  for(const j of [-1,1])b.box(x+j*.61,y+6.11,z,1.24,.19,.28,white)
 }
}
function forecourt(site,point,Y,s){
 const {b}=site
 for(const [side,du,offset] of planters){
  const u=s+du,[x,,z]=point(u,-offset),y=Y(x,z)
  const q=point(u+1,-offset),a=atan2(q[2]-z,q[0]-x)
  const f=front(site,x,z,a,8)
  f.box(0,y-.62,0,3.5,1.12,6.6,stone)
  f.box(0,y+.49,0,3.2,.43,6.3,green)
  b.pole(x,y+.76,z,.27,4.29,0x745741)
  b.ball(x,y+5.25,z,1.81,2.11,1.89,offset===38?0x517749:0x36644c,9)
  f.box(-side*2.15,y+.51,0,.8,.16,3.42,0x9b6244)
  for(const z0 of [-1.25,1.25])f.box(-side*2.15,y-.32,z0,.7,.84,.16,metal)
  f.box(side*2.5,y-.23,-side*3,.14,6.48,.14,metal)
  f.box(side*2.5,y+6.21,-side*3,2.6,.18,.4,white)
 }
}
export function station(stop,point,Y){
 const site={b:new Batch(),signs:new Batch()},b=site.b
 platform(site,point,stop)
 const gate=(u,v,w)=>entrance(site,point,Y,stop,u,v,w)
 const marker=(u,v)=>{
  const [x,,z]=point(u,v),p=point(u+1,v)
  totem(site,x,Y(x,z),z,atan2(p[2]-z,p[0]-x))
 }
 switch(stop.s){
  case 0:{
   // Existing central station on Piazza Vittorio Veneto.
   marker(3,-62)
   const f=front(site,1027.75,-581.15,.781,16)
   f.sign(-6.34,Y(1071,-538.3)+5.82,.59,1.64,1.64,1,metro)
   break
  }
  case 1645:
   gate(1627,-13.75,29);gate(1668,10.48,28)
   marker(1621,-15);marker(1661,12)
   break
  case 2642:
   gate(2668,9.14,31);gate(2670,-14.5,26)
   marker(2655,10.51);marker(2683,-16.2)
   break
  case 3446:
   gate(3454,-16,34);gate(3462,15.46,32)
   marker(3442,-37);marker(3460,34)
   plaza(site,point,Y)
   break
  case 4580:{
   gate(4579,16.9,42)
   marker(4548,68)
   const f=point(4579,16.9),p=point(4580,16.9)
   const a=atan2(p[2]-f[2],p[0]-f[0])
   b.box(f[0]+sin(a)*-4.1,Y(f[0],f[2])-1,f[2]+cos(a)*4.1,41.8,8.52,8.2,stone,a)
   for(const u of parkTrees){
    const [x,,z]=point(u,31),y=Y(x,z)
    b.pole(x,y-.26,z,.26,6.9,0x78523e)
    b.ball(x,y+6.5,z,4.3,2.05,4.2,0x376543,10)
   }
   break
  }
  case 5596:{
   gate(5624,-15.24,35);gate(5620,15.14,30)
   marker(5616,-48);marker(5610,17.4)
   forecourt(site,point,Y,5624)
   for(const v of [0,10.7]){
    const [x,y,z]=point(5654,v),p=point(5655,v)
    const f=front(site,x,z,atan2(p[2]-z,p[0]-x),2)
    f.box(0, y,0,1.6,1.12,2.1,ironEnd)
    f.box(0,y+1.06,0,.42,.42,2.65,red)
   }
   break
  }
 }
 return assemble(site)
}
const ironEnd=0x47535d
