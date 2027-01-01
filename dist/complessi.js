import {marina} from './marina.js'
import {crown} from './quartieri.js'
// Large open sites and linear structures. Coordinates in local metres
// from OSM ways 421676162/3, 692584938, 671087469 and relations 1114314,
// 4024100. Deck elevations, small-scale sculpture and furniture are stylised.
const {hypot,sin,cos,PI,atan2}=Math
const white=0xfff5dc,stone=0xc9b592,slate=0x30414d,glass=0x516e79,
 brass=0xb1a570,green=0x3e7561,red=0x942d41,tufo=0xb69871

export const sites=[
 marina,
 {id:'grasso',x:3611.55,z:1361.1,radius:170,draw:grasso},
 {id:'vestuti',x:878,z:-1174,radius:430,draw:vestuti},
 {id:'archi',x:411,z:-1146,radius:380,draw:aqueduct},
 {id:'giustizia',x:1212,z:-922,radius:430,draw:courts},
 {id:'pinocchio',x:1345,z:-1756,radius:300,draw:park}
]
function lettering(text,color,ink){
 return c=>{
  c.fillStyle=color;c.fillRect(0,0,512,128)
  c.fillStyle=ink;c.textAlign='center';c.font='bold 76px Arial'
  c.fillText(text,256,89,480)
 }
}
function vestuti({frame,b,Y}){
 // Art Deco gate on the Casalbore side. Curved inscription between
 // cylindrical towers, milky glass drums and the covered west stand.
 const f=frame(857,-1109.2,.302,67),{box,xyz}=f,y=22.45
 box(0,y-4,-3.9,71,10,7.8,white)
 for(let j=-7;j<=7;j++){
  const u=j*4.49
  box(u,y-.67,.09,3.8,5.75,.22,slate)
  for(let i=-3;i<=3;i++)f.panel(u+i*.49,y-.42,.23,.06,5.44,brass)
 }
 for(const d of [-1,1]){
  const u=10.72*d,[x,,z]=xyz(u,0,.33)
  box(20*d,y+5.9,-4,18,6.53,7.8,white)
  for(let j=0;j<4;j++)f.panel(d*(14.2+j*3.7),y+6.32,.08,1.67,4.92,glass)
  for(const [h,r,H,col] of [[-2,3.55,17,white],[15,3.62,.45,stone],[15.45,3.52,3.42,brass],[18.87,3.67,.43,white]]){
   b.pole(x,y+h,z,r,H,col,r,x,z,20)
  }
  for(let k=0;k<16;k++){
   const X=x+3.54*cos(k*PI/8),Z=z+3.54*sin(k*PI/8)
   b.box(X,y+15.43,Z,.078,3.5,.078,slate)
  }
  for(const h of [16.49,17.74])b.pole(x,y+h,z,3.58,.08,stone,3.58,x,z,20)
  box(d*7.19,y-1,.37,1.37,16.76,1.19,white)
 }
 box(0,y+5.84,-2.4,15.2,9.3,4.68,white)
 for(let i=-3;i<=3;i++){
  const u=i*2.02,v=.038*u*u
  box(u,y+5.82,v/2-.07,2.025,8.85,v+.22,white)
  box(u,y+14.57,v/2-.07,2.025,.42,v+.55,stone)
  if(i%2)b.box(...xyz(u,y+15,v),.078,3.45,.078,slate)
 }
 f.sign(0,y+11.47,1.62,13.43,2.86,0,c=>{
  c.fillStyle='#ffefd5';c.fillRect(0,0,512,128)
  c.fillStyle='#4b4d48';c.textAlign='center'
  c.font='bold 54px Arial';c.fillText('STADIO COMUNALE',256,57,487)
  c.font='bold 40px Arial';c.fillText('DONATO VESTUTI',256,104,436)
 })
 // Seats, cantilevered roof, perimeter and lighting pylons.
 for(const d of [-1,1])for(let i=0;i<9;i++)
  box(0,22+i*.69,-59+d*(41+i*1.35),104,.91,1.45,i%4===0?white:red)
 box(0,33,-99,91,.83,19,stone)
 const edge=[[824,-1119],[811,-1129],[785,-1211],[791,-1224],[897,-1243],[1000,-1175],[1001,-1163],[903,-1103],[895,-1099]]
 for(let j=1;j<edge.length;j++){
  const [x,z]=edge[j-1],[X,Z]=edge[j]
  const len=hypot(X-x,Z-z),a=atan2(Z-z,X-x),n=Math.ceil(len/5)
  for(let k=0;k<n;k++){
   const u=x+(X-x)*(k+.5)/n,v=z+(Z-z)*(k+.5)/n,h=Y(u,v)
   b.box(u,h-1.6,v,len/n+.18,6,.58,stone,a)
   b.box(u,h+3.58,v,len/n+.2,.48,.62,red,a)
   b.box(u,h+4.39,v,len/n+.18,1.41,.2,slate,a)
  }
 }
 for(const [x,z] of [[815,-1140],[805,-1212],[973,-1172],[916,-1123]]){
  const h=Y(x,z)
  b.pole(x,h-2,z,.49,27,slate,.24)
  const g=frame(x,z,.3,6)
  g.box(0,h+25,0,6.3,3.22,.61,slate)
  for(let j=0;j<3;j++)for(let i=-3;i<=3;i++)g.panel(i*.85,h+25.25+j*.95,.34,.69,.76,white)
 }
}
const branches=[
 [[414.5,-1226],[415.2,-1217.4],[408.3,-1199.3],[405.9,-1168.3]],
 [[404.4,-1150.3],[401.9,-1112.7],[408.4,-1105.3],[416,-1097.2],[408.2,-1083.1],[402,-1072],[398,-1064.8],[392.5,-1054.9]],
 [[479.8,-1066.2],[461.8,-1058],[447.6,-1054.1],[425,-1055.3],[406,-1061.4],[398,-1064.8]]
]
export const piers=[]
const spans=[]
for(const path of branches){
 for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],[X,Z]=path[j]
  const dx=X-x,dz=Z-z,l=hypot(dx,dz)
  // Leave the full width of both crossings under a single arch.
  const n=x===408.2||x===425?1:Math.max(1,Math.round(l/10.1))
  for(let k=0;k<n;k++){
   const u=x+dx*k/n,v=z+dz*k/n
   if(j===1&&k===0)piers.push([u,v])
   piers.push([u+dx/n,v+dz/n])
   spans.push([u+dx/n/2,v+dz/n/2,atan2(dz,dx),l/n])
  }
 }
}
function aqueduct({b,frame,Y}){
 const top=z=>38.4+Math.max(0,-z-1070)*.043
 for(const [x,z] of piers){
  const y=Y(x,z)-2,H=top(z)
  b.box(x,y,z,1.67,H-y,1.72,tufo)
  b.box(x,y,z,1.95,3.14,1.94,stone)
  b.box(x,H-4.1,z,1.86,.34,1.93,stone)
  b.box(x,H-9.57,z,1.86,.32,1.93,stone)
 }
 for(const [x,z,a,L] of spans){
  const {xyz,box}=frame(x,z,a,L),topY=top(z)
  box(0,topY-.67,0,L+.29,1,1.58,tufo)
  box(0,topY+.32,0,L+.31,.28,1.85,stone)
  for(const level of L>12||topY-Y(x,z)<11?[0]:[0,5.86]){
   const y=topY-level
   if(level)box(0,y-.48,0,L,.62,1.3,tufo)
   for(const d of [-1,1]){
    // Pointed two-centre arch. The ring is open all the way through.
    const edge=(t,v,r=0)=>xyz(d*(L/2-.76-r)*sin(t*PI*.5),y-1.23-3.24*t+r,v)
    for(let i=0;i<5;i++){
     const l=i/5,h=(i+1)/5
     b.quad(edge(l,-.7),edge(h,-.7),edge(h,.7),edge(l,.7),0x876f56)
     for(const side of [-.7,.7]){
      b.quad(edge(l,side),edge(h,side),xyz(d*(L/2-.76)*sin(h*PI*.5),y-.23,side),
       xyz(d*(L/2-.76)*sin(l*PI*.5),y-.23,side),tufo)
      const v=side*1.036
      b.quad(edge(l,v),edge(h,v),edge(h,v,.48),edge(l,v,.48),i%2?stone:0xac8862)
     }
    }
   }
  }
 }
}
function courts({frame,grove}){
 // Six offset blocks on the dark plinth along Viale Unità d'Italia.
 const buildings=[[1185,-1029,35,32,22],[1193,-994,38,28,30],[1201,-955,36,35,26],
  [1202,-917,29,25,33],[1225,-873,48,30,22],[1236,-831,32,33,27]]
 for(const [j,[x,z,w,d,h]] of buildings.entries()){
  const a=-.159,plinth=frame(x,z,a,w)
  plinth.box(0,8,0,w+1,9.54,d+1,slate)
  plinth.box(0,17.48,0,w,h,d,[0xd3a084,0xd18c66,0xbd7964,0xe5b78f,0xcb866c,0xce9377][j])
  for(let k=0;k<4;k++){
   const W=k%2?d:w,D=k%2?w:d
   const f=frame(x,z,a+k*PI/2,W)
   const n=Math.floor(W/3.6),rows=Math.floor((h-4)/3.43)
   f.panel(0,17.53,D/2+.03,W,3.54,slate)
   for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*W/n
    f.box(u,17.15,D/2+.09,.68,4.42,.63,stone)
    for(let l=0;l<rows;l++)f.panel(u,21.98+l*3.43,D/2+.05,W/n-1.55,2.37,glass)
   }
   if(k===3&&j===3){
    f.box(0,16.32,D/2+1,W,.45,2.21,slate)
    f.sign(0,18.16,D/2+.71,19,1.87,0,lettering('CITTADELLA GIUDIZIARIA','#343c42','#fff4d8'))
   }
  }
  if(j<5){
   const [u,v]=buildings[j+1]
   const length=hypot(x-u,z-v)
   const link=frame((u+x)/2,(z+v)/2,atan2(v-z,u-x),length)
   link.box(0,19.1,0,length,3.11,4.7,glass)
   link.box(0,22.21,0,length,.26,4.9,slate)
  }
 }
 grove(1220,-1015,1237,-950,6)
 grove(1254,-906,1268,-854,6)
}
function park({b,frame,gate,bench,Y,grove,fence}){
 const a=1.79
 gate(1304,-1754,a,'PARCO PINOCCHIO')
 fence(1310,-1735,1303,-1749)
 fence(1305,-1759,1316,-1778)
 grove(1311,-1742,1311,-1739,2)
 grove(1320,-1776,1341,-1770,4)
 grove(1347,-1742,1396,-1743,7)
 for(let i=0;i<4;i++)bench(1318+i*7,-1745,.03)
 // Circular basin with a bronze, jointed wooden puppet on the rim.
 const x=1327,z=-1757,y=Y(x,z)
 b.pole(x,y-1,z,6,1.66,stone,6,x,z,24)
 b.pole(x,y+.67,z,5.68,.04,0x52acc6,5.68,x,z,24)
 b.pole(x,y+.71,z,1.89,.48,white,1.64,x,z,12)
 const bronze=0x386758
 b.pole(x,y+1.18,z,.6,1.48,bronze,.33)
 b.ball(x,y+3.05,z,.63,.61,.63,bronze)
 b.pole(x,y+3.48,z,.71,1.31,green,.04,x,z,9)
 b.box(x-.93,y+3,z,1.21,.13,.16,bronze)
 for(const d of [-1,1])b.pole(x,y+2.35,z+d*.33,.17,.69,bronze,.119,x-.61,z+d*1.37)
 for(let i=0;i<3;i++){
  const f=frame(1359+i*6,-1760,.09,5),h=Y(1359+i*6,-1760)
  for(const u of [-1,1])for(const v of [-1,1])f.box(u,h-1,v,.15,4.5,.15,slate)
  f.box(0,h+1.7,0,2.55,.24,2.55,red)
  const [X,,Z]=f.xyz(0,0,0)
  b.pole(X,h+3.3,Z,2.1,1.62,[0xe9a532,red,0x397da0][i],.08,X,Z,8)
 }
}

// Piazza Mons. Grasso, Mercatello. Slightly sloping annular planter.
// Keep sight lines between the three arms of the fork open.
function grasso({b,Y}){
 const cx=3611.92,cz=1361.1
 function point(i,r,h){
  const a=i*PI/20,x=cx+cos(a)*r*.937,z=cz+sin(a)*r
  return [x,Y(x,z)+h,z]
 }
 for(let i=0;i<40;i++){
  const a=point(i,8.52,.29),d=point(i+1,8.52,.29)
  b.quad(point(i,8.52,-.22),point(i+1,8.52,-.22),d,a,0xb6a288)
  b.quad(a,d,point(i+1,8.14,.29),point(i,8.14,.29),i%2?0xf9e6bd:0xebd4ad)
  b.quad(point(i,8.14,.29),point(i+1,8.14,.29),point(i+1,7.88,.18),point(i,7.88,.18),0x726445)
  b.tri(point(i,7.88,.18),point(i+1,7.88,.18),point(0,0,.39),0x85924d)
  const [x,y,z]=point(i,7.35,.27)
  crown(b,x,y,z,.75,.41+sin(i*3)*.06,.73,[0x31552e,0x50723a,0x709448],i*127,5,2)
 }
 for(let i=0;i<25;i++){
  const [x,y,z]=point(i*15.28,1.26*Math.sqrt(i),.3)
  if(i%3===0){
   b.ball(x,y+.21,z,1.1,.68,.94,0x346543)
   for(let j=0;j<7;j++)b.ball(x+.72*cos(j*2.7),y+.69+.12*sin(j*4),z+.59*sin(j*2.7),.21,.17,.22,i%2?0xffbd8f:0xfdefc3,4)
  }else{
   // Silver tussocks. Overlapping folded blades instead of alpha cards.
   for(let j=0;j<11;j++){
    const a=2.4*j+i,dx=cos(a),dz=sin(a),h=.89+.36*cos(j*7+i)
    const tip=[x+dx*.92,y+h,z+dz*.92],foot=[x,y,z]
    const l=[x+dx*.37-.24*dz,y+.52*h,z+dz*.37+.24*dx]
    const r=[x+dx*.37+.24*dz,y+.52*h,z+dz*.37-.24*dx]
    b.tri(foot,l,r,0x648367);b.tri(l,tip,r,j%2?0xc1cf89:0x93b682)
   }
  }
 }
 // The splitter is passable to either side as approached from the south.
 const [x,y,z]=point(10,6.65,.23)
 b.pole(x,y,z,.043,2.14,0x68737a)
 const q=(u,v,t=0)=>[x+u,y+2.14+v,z+t]
 for(let i=0;i<20;i++){
  const a=i*PI/10,c=(i+1)*PI/10
  for(const [r,t,col] of [[.45,0,white],[.414,.012,0x1350a6]])
   b.tri(q(0,0,t),q(r*cos(a),r*sin(a),t),q(r*cos(c),r*sin(c),t),col)
  b.tri(q(0,0,-.015),q(.45*cos(a),.45*sin(a),-.015),q(.45*cos(c),.45*sin(c),-.015),0x73787b)
 }
 for(const s of [-1,1]){
  const p=(u,v)=>q(s*u,v,.022)
  b.quad(p(.014,.205),p(.08,.26),p(.245,-.09),p(.17,-.135),white)
  b.tri(p(.29,-.225),p(.045,-.16),p(.294,.02),white)
 }
}
