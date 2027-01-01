// Arechi. Keep the football pitch, stands, gates and the walk from the
// metro clear. These five OSM polygons are car parks, unlike many of the
// other paved spaces in land (piers, pedestrian plazas, forecourts).
const {sin,cos,PI,round}=Math
const axes=new Map([
 ['5395.7/2882.1',-.409],['5186.9/2573.3',-.395],['5212.3/2740.4',.81],
 ['5128.4/2691',.797],['5332.1/2512.5',-.77]
])

// Approximate the service apron opposite the cinema. The lines here
// describe parking bays within the setback, not additional roads.
function apron(x,z,a,left,right,width,occupancy=4){
 const p=[]
 for(const [u,v] of [[0,left],[width,left],[width,right],[0,right]])
  p.push(x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v)
 return [4,p,a,occupancy]
}
export function forecourts(land,inside,clear,add){
 const bays=[
  // Two small off-street rows in the setbacks of the school and the
  // facing block. These are scenic parking bays, not public parking data.
  apron(...smPoint(28,0),smaldone,5,16.3,84,4),
  apron(...smPoint(74,0),smaldone,-31,-19.2,45,4),
  apron(...smPoint(134,0),smaldone,-31,-19.2,42,4),
  apron(4906.4,2667.7,.788,31,56,222,2),
  apron(5068,2485,.746,8,35,111),
  apron(4909,2629,-.791,-34,-8,173)
 ]
 for(const [kind,p,angle,occupancy=2] of land.concat(bays)){
  if(kind!==4)continue
  const a=angle??axes.get(p[0]+'/'+p[1])
  if(a==null)continue
  const dx=cos(a),dz=sin(a)
  let u0=Infinity,u1=-Infinity,v0=Infinity,v1=-Infinity
  for(let k=0;k<p.length;k+=2){
   const u=p[k]*dx+p[k+1]*dz,v=p[k+1]*dx-p[k]*dz
   u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)
  }
  const slots=[]
  for(let v=v0+5.8;v<v1-5;v+=13.8){
   for(let u=u0+4.4,i=0;u<u1-4;u+=2.72,i++){
    const x=u*dx-v*dz,z=u*dz+v*dx
    if(i%13>10||!inside(x,z,p))continue
    if(![-1,1].every(d=>[-1,1].every(e=>inside(x+d*1.35*dx-e*2.6*dz,z+d*1.35*dz+e*2.6*dx,p))))continue
    const seed=round(x*19+z*13)
    if(!clear(x,z))continue
    slots.push([x,z,a,seed,seed%9<occupancy])
   }
  }
  add({p,slots,apron:!!angle})
 }
}

// Local metres along the east carriageway, from Via Mauri towards Via
// Limongelli. The opposite carriageway converges, so the median tapers.
const smaldone=Math.atan2(-154.5,132.5)
const median=u=>-6.12+Math.max(0,u-57)*.014
const smPoint=(u,v)=>[3429.7+cos(smaldone)*u-sin(smaldone)*v,1031.8+sin(smaldone)*u+cos(smaldone)*v]

export function schoolGround(c,x,z,width){
 if(x+width<3330||x>3680||z+width<802||z>1135)return
 c.save()
 c.translate(3429.7,1031.8);c.rotate(smaldone)
 c.fillStyle='#b8b2a1';c.fillRect(73,-49,106,32)
 c.fillStyle='#89a764'
 for(const [u,v,w,h] of [[77,-33,37,8],[138,-34,33,8],[176,-59,18,42],[113,5,40,18],[17,5,34,8],[66,5,31,9],[-82,-18,63,12],[-82,6,25,11]]){
  c.fillRect(u,v,w,h)
  c.fillStyle='#587e45';c.fillRect(u,v,w,.85)
  c.fillStyle='#89a764'
 }
 c.fillStyle='#dfcebc';c.fillRect(120,-42,12,30)
 c.fillStyle='#b5aa9a';c.fillRect(121,-40,1.3,24);c.fillRect(130,-40,1.3,24)
 // Stylised verge beds in the setbacks of the two school blocks.
 // Leave the breaks to the side streets and the shop entrances open.
 c.lineCap='round'
 const bed=(u,v,U,V,w)=>{
  c.beginPath();c.moveTo(u,v);c.lineTo(U,V)
  for(const [size,col] of [[w+.68,'#a3947b'],[w+.42,'#f3dec2'],[w,'#749457'],[w-.68,'#89ab62']]){
   c.lineWidth=size;c.strokeStyle=col;c.stroke()
  }
 }
 bed(4,-22,13,-22,6.6);bed(29,-22,40,-22,6.6)
 bed(161,7,166,7,3.8);bed(175,8,178,8,5.9)
 bed(188,9,198,9,7.8);bed(187,16,197,22,4)
 // Outer banks beside the railway underpass on Via Limongelli.
 bed(229,24,235,26,8);bed(237,-13,247,-8,7.5)
 bed(240,1,244,3,7);bed(266,9,278,14,12)
 bed(257,39,261,41,6);bed(286,55,302,63,5.4)
 // The roundabout has its own central island, not another parking bay.
 for(const [radius,col] of [[7.3,'#9b9180'],[7,'#f0e2c5'],[6.58,'#6b8f4d'],[5.85,'#91b467'],[3.5,'#638344']]){
  c.beginPath();c.arc(217.5,-5.45,radius,0,2*PI);c.fillStyle=col;c.fill()
 }
 c.restore()
}

export function schoolMedian(c,x,z,width){
 if(x+width<3412||x>3568||z+width<867||z>1038)return
 c.save()
 c.translate(3429.7,1031.8);c.rotate(smaldone)
 c.lineCap='round'
 for(const [lo,hi] of [[7,45],[55,95],[99,149],[155,193]]){
  c.beginPath()
  for(let u=lo;u<=hi;u+=2)c.lineTo(u,median(u))
  const span=-2*median(hi)-6.45
  for(const [k,col] of [[.62,'#756e5b'],[.46,'#f1e0bb'],[0,'#72984d']]){
   c.strokeStyle=col;c.lineWidth=span+k;c.stroke()
  }
 }
 c.restore()
}

export function schoolFrontage(place){
 // Keep breaks for crossings, school gates, the two side roads and
 // driveways. No objects are added to the navigable road geometry.
 const put=(u,v,t,a=smaldone)=>place(...smPoint(u,v),a,t)
 for(let i=0;i<13;i++){
  const u=[12,25,39,61,75,89,105,117,131,144,161,175,187][i]
  put(u,median(u),i%4===0?8:1)
  if(i<10&&i!==2)put(u+4,median(u+4),6)
 }
 for(const [u,v] of [[18,6],[66,4.55],[102,4.55],[118,12],[144,9],[177,7],[188,9],[76,-32],[108,-32],[141,-32],[171,-32],[185,-29],[188,-45],[36,-22],[13,-24],[-20,-13],[-33,-12],[-48,-13],[-75,-10]]){
  put(u,v,u%3?1:8)
 }
 for(const u of [81,88,95,102,109,116,137,144,151,158,165,172])put(u,-17,21)
 for(const u of [118,134])put(u,-17,22)
 for(const u of [121,129])put(u,-21,4,smaldone+PI*.5)
 for(const u of [111,114,142,146,181])put(u,-14.5,5)
 for(const [u,v] of [[5,-22],[33,-22],[162,7],[175,8],[193,8],[198,10],[190,18],[235,26],[247,-8]]){
  put(u,v,16)
 }
 for(const [u,v] of [[20,-21],[171,9],[183,16],[200,19],[229,21],[239,-7]])put(u,v,4)
 for(const [u,v] of [[197,22],[230,24],[239,-13]])put(u,v,1)
 put(217.5,-5.45,0)
 for(let i=0;i<5;i++)put(217.5+3.4*cos(2*PI*i/5),-5.45+3.4*sin(2*PI*i/5),16)
 for(const [u,v] of [[266,9],[277,14],[258,41],[288,55],[300,63]])put(u,v,1)
 for(const [u,v] of [[241,-1],[272,14],[276,18],[261,40],[294,59]])put(u,v,16)
 put(272,8,4,smaldone+.4)
}

// Two stylised concrete frames either side of Via Limongelli. Read
// the rail's own deck elevation, independent of the smoothed road DEM.
export function limongelli(point){
 return [3021.4,3042.7].map(s=>{
  const [x,y,z]=point(s,-5),[X,,Z]=point(s,0),a=Math.atan2(Z-z,X-x)
  const posts=[-10.3,-5,.3].map(v=>{
   const [u,,w]=point(s,v),outline=[]
   for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]]){
    outline.push(u+cos(a)*i*.83-sin(a)*j*.775,w+sin(a)*i*.83+cos(a)*j*.775)
   }
   return {u,w,outline}
  })
  return {x,y,z,a,posts}
 })
}
export function underpass(b,Y,{x,y,z,a,posts},detail){
 b.box(x,y-1.91,z,13.8,.89,1.67,0xaaa799,a)
 for(const {u,w} of posts){
  const h=Y(u,w)
  b.box(u,h-.4,w,1.32,y-h-1.5,1.24,0xbdb7a5,a)
  b.box(u,h-.3,w,1.66,1.15,1.55,0x857f76,a)
  if(detail){
   b.box(u,y-2.37,w,1.85,.46,1.49,0x999485,a)
   b.box(u,h+.88,w,1.35,.17,1.27,0xfbefe3,a)
   b.box(u,h+1.05,w,1.35,.13,1.27,0xb85e3f,a)
  }
 }
}

export function schoolFence(b,Y,x,z,a,gate,detail){
 const pt=u=>[x+cos(a)*u,z+sin(a)*u]
 if(gate){
  const y=Y(x,z)
  b.box(x,y-.22,z,.79,2.52,.72,0xc38963,a)
  b.box(x,y+2.3,z,.9,.13,.82,0xeee0ca,a)
  b.box(x,y+2.43,z,.29,.26,.29,0xffedb5,a)
  return
 }
 for(const u of [-1.75,1.75]){
  const [X,Z]=pt(u),h=Y(X,Z)
  b.box(X,h-.42,Z,3.52,1.02,.37,0xcc9468,a)
  b.box(X,h+.6,Z,3.55,.105,.46,0xffe6c6,a)
  b.box(X,h+1.63,Z,3.56,.087,.11,0x274551,a)
  const n=detail?10:4
  for(let i=0;i<n;i++){
   const [U,V]=pt(u+3.5*(i/n-.5))
   b.box(U,h+.68,V,.067,.98,.08,0x345462,a)
  }
 }
}

export function paintParking(c,lots,quality){
 for(const {p,slots,apron} of lots){
  c.save()
  c.beginPath();c.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.closePath();c.fillStyle=apron?'#a7a5a0':'#95979a';c.fill()
  c.strokeStyle='#e2d9bf';c.lineWidth=.55;c.stroke()
  c.strokeStyle='#e7e6d8';c.lineWidth=.19
  for(const [x,z,a,k,parked] of slots){
   c.save();c.translate(x,z);c.rotate(a)
   c.strokeRect(-1.36,-2.5,2.72,5)
   if(parked&&visibleCar(quality,k)){
    c.fillStyle='#38445088'
    c.fillRect(-.83,-2.27,2.19,4.27)
   }
   c.restore()
  }
  c.restore()
 }
}

// A stretch of service frontage before the first mapped car parks.
// Trees come in clusters, leaving breaks for shop fronts and access.
export function verges(place){
 for(const [x,z,X,Z,side] of [
  [4895,2643,5058,2477,1],[4895,2643,5058,2477,-1],
  [5059,2476,5162,2572,-1],[5059,2476,5162,2572,1],
  [5166,2583,5209,2684,-1],[5166,2583,5209,2684,1],
  [5400,2893,5599,3190,1],[5587,2895,5469,2930,-1]
 ]){
  const a=Math.atan2(Z-z,X-x),dx=cos(a),dz=sin(a)
  for(let d=15,i=0;d<Math.hypot(X-x,Z-z)-11;d+=16,i++){
   if(i%5===3)continue
   const gap=(10+i%3*2.6)*side
   place(x+dx*d-dz*gap,z+dz*d+dx*gap,a,i%4===0?8:1)
  }
 }
}

export const visibleCar=(quality,k)=>quality===2||quality===1&&k%3===0

// Low planted strips between the pavement and the service lanes.
export function planter(b,Y,x,z,a,full){
 const y=Y(x,z)
 b.box(x,y-.27,z,4.55,.49,2.1,0xc0ad92,a)
 b.box(x,y+.22,z,4.66,.09,2.21,0xe6d6b8,a)
 b.box(x,y+.305,z,4.3,.04,1.9,0x657947,a)
 for(const dir of [-1,1]){
  const X=x+dir*cos(a)*1.21,Z=z+dir*sin(a)*1.21
  b.ball(X,y+.52,Z,.75,.49,.76,dir>0?0x50854c:0x659849)
  if(full)for(const d of [-1,1]){
   b.ball(X+.24*d,y+.866,Z-.22,.158,.136,.146,d>0?0xbd4461:0xffe6be)
  }
 }
}
