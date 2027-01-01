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
