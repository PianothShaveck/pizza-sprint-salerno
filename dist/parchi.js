// Surveyed entrances, stream and bridge endpoints from OpenStreetMap.
// Furniture, planting and play equipment are illustrative.
const stream=[3902,849,3889,847,3868,849,3858,851,3849,855,3844,859,3839,866,3835,872,3828,877,
 3818,878,3799,880,3788,882,3781,890,3773,900,3737,909,3727,913,3716,919,3708,925,3705,928]
const pine=0x235943,green=0x4d8751,leaf=0x7aa548,stone=0xe6d7b6,wood=0xb27645,blue=0x347898,red=0xd95737
const {cos,sin,atan2,hypot}=Math

export function gardenWater(c,x,z){
 if(x<3787&&x+128>3737&&z<1372&&z+128>1289){
  c.save()
  c.beginPath();c.moveTo(3739,1293);c.lineTo(3777,1291);c.lineTo(3775,1348)
  c.lineTo(3758,1354);c.lineTo(3755,1374);c.lineTo(3738,1371)
  c.fillStyle='#82b85a';c.fill()
  c.fillStyle='#d9cdb4'
  c.beginPath();c.moveTo(3741,1368);c.lineTo(3758,1349);c.lineTo(3772,1377);c.lineTo(3740,1385);c.fill()
  c.fillStyle='#a9624c'
  for(const dz of [1300,1315,1330])c.fillRect(3746,dz,10,9)
  c.strokeStyle='#e2d8be';c.lineWidth=2.3
  c.beginPath();c.moveTo(3736,1320);c.lineTo(3761,1320);c.moveTo(3762,1291);c.lineTo(3760,1347);c.lineTo(3741,1368);c.stroke()
  c.restore()
 }
 if(x>3906||x+128<3700||z>933||z+128<843)return
 c.beginPath();c.moveTo(stream[0],stream[1])
 for(let i=2;i<stream.length;i+=2)c.lineTo(stream[i],stream[i+1])
 c.lineWidth=7;c.strokeStyle='#629957';c.stroke()
 c.lineWidth=3.8;c.strokeStyle='#58b6bc';c.stroke()
}
export const parks=[
 {x:3756,z:1324,radius:290,draw:fornari},
 {x:-540,z:-1242,radius:345,draw:minerva},
 {x:3857,z:1006,radius:525,draw:mercatello},
 {x:4496,z:2008,radius:360,draw:arbostella}
]
export function garden(site,Y,draw,front){
 const {b}=site
 const frame=(x,z,a,L)=>front(site,x,z,a,L)
 function gate(x,z,a,text){
  const f=frame(x,z,a,10),y=Y(x,z)
  for(const u of [-4.7,4.7]){
   const [X,,Z]=f.xyz(u,0,0)
   f.box(u,Y(X,Z)-.65,0,.79,4.93,.79,stone)
   f.box(u,y+4.05,0,1.04,.23,1.03,pine)
  }
  f.box(0,y+3.01,0,10.2,1.23,.88,pine)
  f.sign(0,y+3.06,.46,9.73,1.13,0,site.name(text,pine,0xfff6d2,87))
 }
 function fence(x,z,X,Z){
  const n=Math.ceil(hypot(X-x,Z-z)/4),a=atan2(Z-z,X-x),dx=(X-x)/n,dz=(Z-z)/n
  for(let i=0;i<n;i++){
   const u=x+i*dx,v=z+i*dz,y=Y(u,v)
   const next=Y(u+dx,v+dz)
   b.box(u,y-.35,v,.17,1.96,.17,pine,a)
   for(const h of [.48,1.32])b.quad([u,y+h,v],[u+dx,next+h,v+dz],
    [u+dx,next+h+.14,v+dz],[u,y+h+.14,v],pine)
   if(i%4!==1)b.ball(u+dx/2,y+.46,v+dz/2,2.4,.84,1.73,i%2?green:leaf)
  }
 }
 function grove(x,z,X,Z,n){
  for(let i=0;i<=n;i++){
   const u=x+(X-x)*i/n,v=z+(Z-z)*i/n,y=Y(u,v),h=3.1+(i*7%5)*.51
   b.pole(u,y-.5,v,.27,h+.58,0x76513a,.16)
   b.ball(u,y+h,v,3,3.8,2.96,i%2?green:pine,8)
   b.ball(u+1.35,y+h+.97,v-.41,2.45,2.38,2.45,i%2?leaf:green)
  }
 }
 function bench(x,z,a){
  const f=frame(x,z,a,2.7),y=Y(x,z)
  for(const u of [-1,1])f.box(u,y-.23,0,.18,.81,.56,pine)
  f.box(0,y+.51,0,2.6,.12,.65,wood)
  f.box(0,y+.73,-.28,2.6,.48,.12,wood)
 }
 draw({b,Y,frame,gate,grove,bench,fence})
}
function minerva({b,Y,frame}){
 // Retaining walls step down towards Vicolo Ferrante Sanseverino.
 const beds=[[-570,-1270,15],[-562,-1262,14],[-553,-1253,13],[-543,-1243,12],[-532,-1234,11],[-520,-1225,11],[-507,-1222,10]]
 const herb=[0x639544,0x417652,0x9ea858,0x7272ae,0x649850]
 for(const [i,[x,z,w]] of beds.entries()){
  const y=Y(x,z)+2.4,f=frame(x,z,-.75,w)
  f.box(0,y-9,0,w,9,11.8,0xb09272)
  f.box(0,y-.31,0,w+.3,.31,12,stone)
  for(const u of [-.22,.22])for(const v of [-2.4,2.4]){
   f.box(u*w,y,v,w*.34,.34,3.8,0xad6f4a)
   f.box(u*w,y+.28,v,w*.33,.38,3.7,herb[(i+(v>0?1:0)+(u>0?2:0))%5])
  }
  for(const v of [-4,0,4]){
   const [X,,Z]=f.xyz(-w*.4,0,v)
   b.pole(X,y,Z,.21,3.36,stone)
   f.box(-w*.4,y+3.32,v,2.54,.18,.21,wood)
   b.ball(X,y+3.66,Z,1.8,.7,2.46,green,8)
  }
  f.box(-w*.4,y+3.18,0,.24,.21,12,wood)
  const [X,,Z]=f.xyz(w*.36,0,-3)
  b.pole(X,y,Z,.18,2.6,wood)
  b.ball(X,y+3.72,Z,1.17,3.67,1.21,pine,8)
  if(!i||i===6){
   b.pole(x,y+.4,z,2.12,.51,stone,2.12,x,z,12)
   b.pole(x,y+.91,z,1.88,.07,0x45adc2,1.88,x,z,12)
   const rim=i=>[x+1.88*cos(i*Math.PI/6),y+.98,z+1.88*sin(i*Math.PI/6)]
   for(let j=0;j<12;j++)b.tri([x,y+.98,z],rim(j+1),rim(j),0x51bdd2)
   b.pole(x,y+.88,z,.29,1.04,stone)
   b.pole(x,y+1.79,z,.29,.45,stone,1.12,x,z,10)
  }
 }
}
function mercatello({b,Y,frame,gate,grove,bench,fence}){
 gate(3935,1150,-.17,'PARCO DEL MERCATELLO')
 gate(3806,843,2.89,'PARCO DEL MERCATELLO')
 fence(3815,1209,3920,1168);fence(3920,1168,3932,1155)
 fence(3939,1146,3949,1132);fence(3948,1118,3951,1078)
 fence(3772,854,3800,847);fence(3812,841,3823,838)
 fence(3756,1091,3798,1199);fence(3863,808,3891,840)
 grove(3815,1198,3912,1160,9);grove(3940,1103,3960,1032,7)
 grove(3762,1082,3800,1177,8);grove(3873,840,3930,892,6)
 grove(3700,911,3741,1018,8);grove(3837,1076,3908,1124,6)
 grove(3926,1148,3912,1145,2);grove(3942,1143,3946,1135,1)
 for(const x of [3925,3943]){
  const z=x===3925?1155:1149,y=Y(x,z)
  b.box(x,y-.33,z,5.1,.94,1.73,stone,-.17)
  for(let i=0;i<6;i++)b.ball(x-2+i*.79,y+.76,z,1,.59,.97,i%2?0xc84553:0xe8934b)
 }
 for(let i=0;i<5;i++)bench(3884+i*9,1118+i*6,.62)
 for(const [x,z,X,Z] of [[3869,1030,3875,1025],[3831,979,3837,974],[3821,966,3826,961],
  [3793,916,3804,930],[3830,882,3829,867],[3739,905,3743,913]]){
  const l=hypot(X-x,Z-z),f=frame((x+X)/2,(z+Z)/2,atan2(Z-z,X-x),l)
  const y=Math.max(Y(x,z),Y(X,Z))+.24
  f.box(0,y-.3,0,l,.3,2.78,wood)
  for(const side of [-1.25,1.25]){
   f.box(0,y+1.1,side,l,.14,.12,pine)
   for(let j=0;j<=4;j++)f.box((j/4-.5)*l,y,side,.12,1.1,.12,pine)
  }
 }
 // Rock garden beside the glasshouse.
 for(let i=0;i<17;i++){
  const x=3749+cos(i*2.4)*14,z=1036+sin(i*2.4)*16,y=Y(x,z)
  b.ball(x,y+.28,z,1.5,1.1,1.1,stone)
  b.pole(x+.85,y,z,.27,2.3,pine,.19)
  b.pole(x+.85,y+.64,z,.19,1.16,leaf,.13,x+1.6,z)
 }
}
function arbostella({b,Y,frame,gate,grove,bench,fence}){
 gate(4485,1972,Math.PI+.39,'PARCO ARBOSTELLA')
 fence(4451,1958,4479,1969);fence(4491,1974,4563,2003)
 fence(4428,2010,4449,1959);fence(4563,2003,4546,2056)
 grove(4454,1966,4470,1972,2);grove(4527,1997,4556,2009,3)
 grove(4439,2006,4461,2015,3);grove(4515,2037,4545,2049,4)
 for(let i=0;i<4;i++)bench(4479-i*4,1983+i*9,1.97)
 // A timber slide tower and a double swing, opposite the football pitch.
 const f=frame(4505,1995,.39,10),y=Y(4505,1995)
 for(const u of [-1.46,1.46])for(const v of [-1.46,1.46])f.box(u,y-.5,v,.21,4.52,.21,wood)
 f.box(0,y+1.9,0,3.16,.22,3.16,blue)
 f.box(0,y+2.25,-1.45,2.96,.66,.16,0xffbf35)
 b.pole(4505,y+4,1995,2.63,1.72,red,.08,4505,1995,4)
 for(let i=0;i<13;i++){
  f.box(-1.65-i*.34,y+1.91-i*.154,0,.4,.21,1.21,red)
  for(const v of [-.61,.61])f.box(-1.65-i*.34,y+1.97-i*.154,v,.4,.35,.12,0xffb134)
 }
 const swing=frame(4517,2000,.39,8),h=Y(4517,2000)
 swing.box(0,h+3.59,0,7.77,.23,.23,red)
 for(const u of [-3.61,3.61])for(const v of [-1.7,1.7]){
  const [x,,z]=swing.xyz(u,0,v),[X,,Z]=swing.xyz(u,0,0)
  b.pole(x,h-.41,z,.13,4.1,blue,.13,X,Z)
 }
 for(const u of [-1.68,1.68]){
  swing.box(u,h+.68,0,1.22,.14,.53,red)
  for(const d of [-.54,.54])swing.box(u+d,h+.8,0,.055,2.82,.055,pine)
 }
 for(const j of [-1,1]){
  const x=4413+cos(.38)*j*12,z=1997+sin(.38)*j*12
  const goal=frame(x,z,.38+Math.PI/2,5),h=Y(x,z)
  for(const u of [-2.5,2.5])goal.box(u,h-.4,0,.13,2.71,.13,stone)
  goal.box(0,h+2.25,0,5.13,.14,.14,stone)
 }
}

// The small play garden beside Santa Maria a Mare, south of the railway.
function fornari({b,Y,frame,bench}){
 const lime=0xb3cd38,yellow=0xffc027
 for(const [x,z,X,Z] of [[3741,1294,3741,1317],[3741,1323,3739,1368],[3741,1294,3773,1294],[3773,1294,3773,1346]]){
  const n=Math.ceil(hypot(X-x,Z-z)/2),a=atan2(Z-z,X-x),w=hypot(X-x,Z-z)/n
  for(let i=0;i<n;i++){
   const u=x+(X-x)*(i+.5)/n,v=z+(Z-z)*(i+.5)/n,h=Y(u,v)
   const f=frame(u,v,a,w)
   f.box(0,h-.3,0,w+.03,.73,.31,stone)
   for(let j=0;j<7;j++)f.panel((j/7-.5)*w,h+.42,0,.053,1.08,pine)
   for(const y of [.5,1.42])f.panel(0,h+y,0,w,.073,pine)
  }
 }
 for(const x of [3744,3768])for(let i=0;i<4;i++){
  const z=1299+14*i,y=Y(x,z),h=i===2?5:3.24
  b.pole(x,y-.26,z,.23,h+.3,wood,.14)
  for(let j=0;j<13;j++){
   const a=j*2.4,r=j%2?2.54:1.75
   const pt=(d,t,w)=>[x+d*cos(a)-w*sin(a),y+h+t,z+d*sin(a)+w*cos(a)]
   const L=pt(1,1,-.38),R=pt(1,1,.38)
   b.tri(pt(0,0,0),L,R,pine)
   b.tri(L,R,pt(r,j%2?-.31:1.59,0),j%3?green:leaf)
  }
 }
 for(let i=0;i<4;i++)bench(3764,1305+11*i,Math.PI/2)
 const f=frame(3751,1319,0,4),y=Y(3751,1319)
 for(const x of [-1,1])for(const z of [-1,1])f.box(x,y-.23,z,.19,4.03,.19,wood)
 f.box(0,y+1.62,0,2.4,.17,2.36,wood)
 f.box(-1,y+1.89,0,.16,1.18,2,lime)
 for(const side of [-1,1]){
  const p=(u,v)=>f.xyz(u,y+4.85-Math.abs(u)*.93,v)
  b.quad(p(0,-1.3),p(1.48*side,-1.3),p(1.48*side,1.3),p(0,1.3),red)
 }
 for(let i=0;i<9;i++){
  f.box(0,y+1.59-i*.196,1.26+i*.38,1.49,.18,.44,red)
  for(const side of [-1,1])f.box(side*.72,y+1.64-i*.196,1.26+i*.38,.12,.36,.44,yellow)
  f.box(0,y+1.56-i*.19,-1.29-i*.21,1.26,.12,.24,wood)
 }
 const swing=frame(3751,1335,Math.PI/2,6),h=Y(3751,1335)
 swing.box(0,h+3.32,0,6,.17,.19,wood)
 for(const u of [-2.84,2.84])for(const v of [-1.4,1.4]){
  const [x,,z]=swing.xyz(u,0,v),[X,,Z]=swing.xyz(u,0,0)
  b.pole(x,h-.16,z,.094,3.54,wood,.094,X,Z)
 }
 for(const u of [-1.31,1.31]){
  swing.box(u,h+.61,0,1.04,.1,.48,pine)
  for(const d of [-.47,.47])swing.box(u+d,h+.69,0,.045,2.67,.045,pine)
 }
 for(let j=0;j<3;j++){
  const x=3748+2.35*j,z=1303+j,h=Y(x,z),color=[red,lime,stone][j]
  b.pole(x,h-.21,z,.12,.77,yellow)
  b.box(x,h+.5,z,.98,.17,.47,color)
  b.ball(x-.39,h+.94,z,.28,.39,.2,color,5)
 }
}
