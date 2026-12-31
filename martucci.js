import {rng} from './corsa.js'

// The music school is set back on a terrace. Its approach starts much
// further west, at the hairpin below Via Fra' Generoso.
const ivory=0xfff1d3,ink=0x293744,iron=0x364448,ash=0x827970,rose=0xd59d83
const {sin,cos,PI,atan2,hypot}=Math
const rampEdge=[-638.3,-1335.1,-636,-1331.5,-632,-1328,-627,-1325.3,-610,-1317.3,-599,-1312,-593,-1309]
export const rampBoundary=[...rampEdge,-600,-1345,-644,-1343]
function plaque(c){
 c.fillStyle='#fffbec';c.fillRect(0,0,512,128)
 c.fillStyle='#a02b39'
 for(let i=0;i<5;i++){
  c.beginPath();c.arc(19+12*i,62+(i%2?7:-7),7,0,7);c.fill()
 }
 c.fillStyle='#273747';c.font='bold 33px Arial'
 c.fillText('CONSERVATORIO DI MUSICA',90,40,404)
 c.font='bold 48px Arial';c.fillText('GIUSEPPE MARTUCCI',90,88,398)
 c.font='23px Arial';c.fillText('S A L E R N O',92,117)
}
function rubble(c){
 const rand=rng(7012)
 c.fillStyle='#a99881';c.fillRect(0,0,512,128)
 for(let row=0;row<8;row++){
  for(let x=-rand()*30;x<512;){
   const w=17+rand()*25,y=row*16,t=91+Math.floor(rand()*45)
   c.fillStyle='rgb('+t+','+(t-5)+','+(t-10)+')'
   c.beginPath();c.moveTo(x+2,y+4);c.lineTo(x+w*.34,y+.5)
   c.lineTo(x+w-4,y+1);c.lineTo(x+w-1,y+10);c.lineTo(x+w-6,y+15)
   c.lineTo(x+3,y+14);c.closePath();c.fill();x+=w
  }
 }
}
function access(s){
 const b=s.b
 const gate=s.frame(-640.9,-1339.05,.988,9)
 const y=10.4
 // Ashlar piers, open iron gates, plaques and a barrier on the ramp.
 for(const side of [-1,1]){
  const u=side*4.68
  gate.box(u,y-3,0,1.58,8,1.25,0x514f50)
  for(let j=0;j<13;j++)gate.panel(u,y-1+j*.46,.64,1.57,.026,0xb4a38c)
  for(let j=0;j<11;j++)gate.box(side*3.79,y-1.74,-j*.21,.055,6.02,.055,iron)
  for(const h of [.28,2.4,4.18])gate.box(side*3.79,y+h,-1.03,.095,.089,2.23,iron)
  gate.box(u,y+4.94,0,1.85,.29,1.63,ash)
 }
 gate.box(0,y+4.81,0,9.12,.52,1.14,ash)
 gate.box(0,y+5.25,0,11.38,.22,1.39,0xbcb19c)
 gate.box(-2.87,y-1.11,-4,.42,3.31,.46,iron)
 gate.box(0,y+1.91,-4,5.78,.16,.17,ivory)
 for(let i=-3;i<=3;i++)gate.panel(i*.81,y+1.92,-3.9,.36,.15,0xc63834)
 gate.sign(4.68,y+1.94,.69,2.73,.79,0,plaque)
 gate.panel(4.68,y+1.1,.69,.52,.45,0xba8d45)
 gate.panel(-4.68,y+1.07,.69,.58,.7,0x94332b)
 // Bend east behind the gate, staying under the north retaining wall.
 const deck=[
  [gate.xyz(-3.9,10.05,2.4),gate.xyz(3.9,7.53,2.4)],
  [gate.xyz(-3.9,10.96,0),gate.xyz(3.9,8.48,0)],
  [[-638,11.89,-1345],[-635,10.21,-1334]],
  [[-632,12.41,-1344],[-631,12.15,-1331]],
  [[-625,13.22,-1340],[-625,12.95,-1328]],
  [[-615,14.07,-1336],[-615,13.81,-1324]],
  [[-603,15.11,-1332],[-603,14.77,-1319]],
  [[-595,15.57,-1328],[-595,15.37,-1315]]
 ]
 for(let j=1;j<deck.length;j++){
  const [a,c]=deck[j-1],[d,e]=deck[j]
  const at=(u,v,h=0)=>a.map((x,k)=>((1-u)*x+u*c[k])*(1-v)+((1-u)*d[k]+u*e[k])*v+(k===1?h:0))
  b.quad(a,c,e,d,rose)
  for(let n=1;n<5;n++){
   const v=n/5
   b.quad(at(.08,v,.027),at(.92,v,.027),at(.92,v+.012,.027),at(.08,v+.012,.027),0xbb826e)
  }
  for(const u of [.04,.92])b.quad(at(u,0,.03),at(u+.04,0,.03),at(u+.04,1,.03),at(u,1,.03),ivory)
  for(const u of [0,1]){
   const h=j>1?(u?.34:5):0
   b.quad(at(u,0,-6),at(u,1,-6),at(u,1,h),at(u,0,h),ash)
   if(h)b.quad(at(u,0,h-.23),at(u,1,h-.23),at(u,1,h),at(u,0,h),ivory)
  }
  if(j===1)b.quad(a,c,at(1,0,-3),at(0,0,-3),ash)
  if(j>2){
   for(let i=0;i<9;i++)b.quad(at(1,i/9,.34),at(1,(i+.1)/9,.34),at(1,(i+.1)/9,1.38),at(1,i/9,1.38),iron)
   b.quad(at(1,0,1.3),at(1,1,1.3),at(1,1,1.41),at(1,0,1.41),iron)
  }
 }
 const rand=rng(7281)
 for(let i=0;i<rampEdge.length-2;i+=2){
  const [x,z,X,Z]=rampEdge.slice(i,i+4),w=hypot(X-x,Z-z),a=atan2(Z-z,X-x)
  const f=s.frame((x+X)/2,(z+Z)/2,a,w),n=Math.ceil(w/5)
  f.box(0,-6,-.49,w+.14,17.33,1,ash)
  f.sign(0,-4,.043,w,15.28,1,rubble)
  f.box(0,11.26,0,w+.12,.29,1.09,0xb9ae98)
  f.box(0,12.68,0,w+.17,.26,1,ash)
  for(let j=0;j<n;j++){
   const u=(j/n-.5)*w
   f.box(u,-4,.03,.44,16.9,.42,0x89847a)
   for(let k=1;k<11;k++)f.panel(u+k*w/n/11,11.51,.06,.053,1.2,iron)
   for(let k=0;k<4;k++)f.panel(u+w/(2*n),3+k*2.35,.07,.17,.28,ink)
   if(i>=4){
    const [X,,Z]=f.xyz(u+.3,0,.21)
    for(let k=0;k<4;k++)b.ball(X+rand()*.63,10-k*.48,Z,.74-k*.1,.69,.43,k%2?0x587337:0x3c6441,5)
   }
  }
  b.quad(f.xyz(-w/2,11.32,0),f.xyz(w/2,11.32,0),f.xyz(w/2,11.32,-5),f.xyz(-w/2,11.32,-5),rose)
 }
}
function clock(s,f,y){
 for(let j=0;j<32;j++){
  const p=(a,r)=>f.xyz(r*sin(a*PI/16),y+r*cos(a*PI/16),.83)
  s.b.tri(p(j,0),p(j,1.45),p(j+1,1.45),ivory)
  s.b.quad(p(j,1.45),p(j+1,1.45),p(j+1,1.6),p(j,1.6),iron)
 }
 for(let i=0;i<12;i++){
  const a=i*PI/6
  f.panel(1.21*sin(a),y+1.21*cos(a)-.11,.87,.13,.22,iron)
 }
 for(const [a,r] of [[-.83,.78],[.97,1.19]]){
  const p=(d,w)=>f.xyz(d*sin(a)+w*cos(a),y+d*cos(a)-w*sin(a),.91)
  s.b.quad(p(0,-.074),p(r,-.06),p(r,.06),p(0,.074),ink)
 }
}
export function martucci(s,arch){
 s.single=false
 const f=s.wall(1)
 for(let i=0;i<s.n;i++){
  const face=s.wall(i),w=face.length
  face.box(0,23.41,0,w,.4,.68,ivory)
  if(i===1)continue
  for(let u=2.1-w/2;u<w/2-1;u+=4.3)for(const y of [8,12.6,17.2,21.2]){
   face.panel(u,y-1,.06,1.64,2.37,ink)
   face.panel(u,y-1,.11,.09,2.37,ivory)
  }
 }
 // The low portico and the upper clock stand out from the pale facade.
 for(let j=-7;j<=7;j++){
  const x=j*4.61
  arch(s,f,x,-.16,3.11,7.53,0xab8764)
  arch(s,f,x,.04,2.82,7.16,j%3?0xd4b68e:ink,.13)
  if(j%3)f.panel(x,.02,.15,2.7,.64,0x987d68)
  for(let k=0;k<3;k++){
   const y=8.91+k*5
   if(!k||!j)arch(s,f,x,y,1.9,3.11,ink,.12)
   else f.panel(x,y,.12,1.61,2.91,ink)
   f.panel(x,y+.12,.14,1.39,2.14,0x526372)
   f.panel(x,y,.16,.1,2.4,ivory)
   f.panel(x,y+1.84,.17,1.6,.12,iron)
   f.box(x,y-.19,.11,2.13,.19,.38,ivory)
  }
 }
 for(const y of [8,13.1,18.1,23.33])f.box(0,y,.05,71,.18,.43,ivory)
 f.box(0,23,-1.75,5.16,6.3,5,0xe9d2a7)
 f.box(0,29.3,-1.75,5.74,.34,5.48,ivory)
 clock(s,f,26.86)
 const terrace=[[-530,-1312],[-462,-1337],[-465,-1309],[-496,-1304],[-530,-1302]]
 const p=(i,y)=>[terrace[i][0],y,terrace[i][1]]
 for(let j=1;j<4;j++)s.b.tri(p(0,0),p(j,0),p(j+1,0),0xa87559)
 for(let i=1;i<5;i++){
  const j=(i+1)%5
  s.b.quad(p(i,-9),p(j,-9),p(j,0),p(i,0),0xa49177)
  const [x,z]=terrace[i],[X,Z]=terrace[j],a=atan2(Z-z,X-x),w=hypot(X-x,Z-z)
  const side=s.frame((x+X)/2,(z+Z)/2,a,w)
  side.box(0,0,0,w,.88,.42,ivory)
  side.box(0,.89,0,w,.15,.57,ash)
  if(i===3)s.frame((x+X)/2,(z+Z)/2,a+PI,w).sign(0,-3,.05,9.65,2.03,0,plaque)
 }
 access(s)
}
export function ebris(s,arch){
 for(let i=0;i<s.n;i++){
  const f=s.wall(i),w=f.length
  f.box(0,22.53,0,w,.3,.56,ivory)
  for(const y of [8,15.32])f.panel(0,y,.04,w,.14,0xd4c0ac)
  for(let x=2.6-w/2;x<w/2-1.6;x+=4.63){
   for(const y of [9.58,16.77]){
    arch(s,f,x,y,1.72,3.76,ink)
    f.panel(x,y,.11,.12,3,0xb3ada0)
    f.box(x,y-.14,.03,2.16,.22,.52,0xd3c2b0)
   }
   if(i===5)arch(s,f,x,-2,2.75,8.48,x<0?0xc1aa97:ink)
  }
  if(i===5)f.sign(0,4,.22,6.93,1.69,0,s.name('EBRIS',ink,ivory))
 }
}
