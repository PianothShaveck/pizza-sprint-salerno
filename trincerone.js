// The covered railway between Largo Erchemperto and Via dei Principati.
// Use chainage from each original way so adjacent tiles share the layout.
const {floor,ceil,hypot,sin,cos,atan2,PI,abs}=Math
const roadName='Viale Ruggero Moscati'
const stone=0xc6bcac
const iron=0x344452,steel=0x778389,warm=0xfff3cf,wood=0xb47642
const enamel=[0xf8f2e8,0x596371,0x38729e,0x323944,0xaec0c8,0xd35848,0xb7b5af,0x32565b,0xefe9e2]

export function avenueGround(c,roads,stroke){
 for(const [name,w,,,p] of roads){
  if(name!==roadName||p[0]<76)continue
  if(w>6){
   stroke(p,w+7.7,'#b1aa9c')
   stroke(p,w+7.3,'#e1d7c6')
   stroke(p,w+5.1,'#85858a')
   stroke(p,w+1.1,'#669ad1')
   stroke(p,w+.76,'#88858a')
  }
 }
}
function lamp(b,x,y,z,a,dual){
 b.pole(x,y-.54,z,.14,1.34,iron,.1)
 b.pole(x,y+.8,z,.076,5.37,iron,.049)
 for(const dir of dual?[-1,1]:[1]){
  const dx=dir*cos(a),dz=dir*sin(a)
  let u=0,v=5.56
  for(let i=1;i<=9;i++){
   const k=i*PI/9,U=.7*(1-cos(k)),V=5.56+.57*sin(k)
   b.quad([x+dx*u,y+v-.04,z+dz*u],[x+dx*U,y+V-.04,z+dz*U],
    [x+dx*U,y+V+.04,z+dz*U],[x+dx*u,y+v+.04,z+dz*u],iron)
   u=U;v=V
  }
  const X=x+1.4*dx,Z=z+1.4*dz
  b.pole(X,y+5.32,Z,.218,.26,iron,.058)
  b.ball(X,y+5.2,Z,.183,.22,.183,warm)
 }
}
// Compact parked silhouettes. The body pitches with the street, leaving
// the tyres on the ground even on the descent towards Capasso.
export function parkedCar(b,x,z,a,i,Y,close){
 const c=cos(a),s=sin(a),body=enamel[i%enamel.length],glass=0x294254
 const y=Y(x,z),slope=(Y(x+1.5*c,z+1.5*s)-Y(x-1.5*c,z-1.5*s))/3
 const point=(u,h,v)=>[x+c*u-s*v,y+h+slope*u,z+s*u+c*v]
 const h=i%3?0:.16,L=i%4?1.91:1.75
 function face(A,B,C,D,color){b.quad(point(...A),point(...B),point(...C),point(...D),color)}
 function band(u,v,U,V,w,W,col){
  face([u,v,-w],[u,v,w],[U,V,W],[U,V,-W],col)
 }
 band(-L,.78,-1.43,.93,.84,.83,body)
 band(-1.43,.93,-1.06,1.43+h,.83,.68,glass)
 band(-1.06,1.43+h,.56,1.43+h,.68,.68,body)
 band(.56,1.43+h,1.24,.91,.68,.83,glass)
 band(1.24,.91,L,.77,.83,.84,body)
 for(const d of [-1,1]){
  const v=.84*d,l=L*d
  band(l,.16,l,.79,.84,.84,body)
  band(l+d*.012,.17,l+d*.012,.29,.8,.8,iron)
  band(l+d*.014,.4,l+d*.014,.53,.245,.245,0xe3e6e1)
  band(l+d*.012,.74,l+d*.012,.787,.81,.81,steel)
  if(d>0)band(l+.025,.54,l+.025,.67,.36,.36,iron)
  for(const k of [-.61,.61]){
   const u=l+d*.016
   face([u,.54,k-.19],[u,.54,k+.19],[u,.73,k+.19],[u,.73,k-.19],d>0?warm:0xd43f36)
  }
  face([-L,.16,v],[L,.16,v],[L,.795,v],[-L,.795,v],body)
  face([-L,.78,v],[L,.78,v],[1.24,.92,.83*d],[-1.43,.94,.83*d],body)
  face([-1.43,.92,.83*d],[1.24,.91,.83*d],[.56,1.43+h,.68*d],[-1.06,1.43+h,.68*d],glass)
  if(close)face([-.3,.91,.84*d],[-.21,.91,.84*d],[-.21,1.44+h,.69*d],[-.3,1.44+h,.69*d],body)
  for(const k of [-L*.65,L*.65]){
   const rim=(angle,r,w)=>point(k+r*cos(angle),.27+r*sin(angle),d*w)
   for(let j=0;j<6;j++){
    const t=j*PI/3,T=t+PI/3
    b.tri(point(k,.27,.85*d),rim(t,.315,.85),rim(T,.315,.85),0x212531)
    if(close)b.tri(point(k,.27,.86*d),rim(t,.167,.86),rim(T,.167,.86),0xaeb4b6)
   }
  }
 }
}
function furniture(b,Y,x,z,a,kiosk){
 const y=Y(x,z),box=(u,h,v,w,H,d,col)=>b.box(x+cos(a)*u-sin(a)*v,y+h,z+sin(a)*u+cos(a)*v,w,H,d,col,a)
 if(kiosk){
  box(0,-.47,0,3.54,3.1,2.4,0x49625c)
  box(0,2.63,0,4.52,.23,3.35,iron)
  box(0,2.86,0,4.36,.18,3.21,0xd6e0d8)
  for(const d of [-1,1]){
   box(0,1.05,1.21*d,3.31,1.37,.06,0x243b42)
   box(0,1,1.34*d,3.51,.1,.39,stone)
   for(let j=0;j<5;j++)for(let k=0;k<4;k++){
    const col=[0xfff2d9,0xc94b38,0xe9a743,0x72aabb,0xf4decb][(k+j*3)%5]
    box(1.79*d,.44+j*.4,k*.51-.75,.065,.35,.44,col)
    box(1.83*d,.66+j*.4,k*.51-.75,.04,.055,.34,iron)
    box((1.42-.29*k)*d,.53+j*.36,1.235,.26,.33,.06,col)
   }
  }
 }else{
  box(0,2.65,0,4.67,.17,1.83,0x43615c)
  box(0,2.6,-.87,4.51,.13,.09,warm)
  box(0,.27,.72,4.21,2.32,.09,0x739b9d)
  for(const u of [-2,0,2])box(u,-.41,.65,.1,3.13,.1,iron)
  box(-1.96,.28,0,.09,2.28,1.4,0x344962)
  box(-2.02,.54,0,.04,1.72,1.13,0xe7b361)
  for(const u of [0,5.5,8.7]){
   for(const k of [-1,1])box(u+k,-.6,.01,.095,1.17,.52,iron)
   box(u,.5,0,2.53,.1,.58,wood)
   for(const h of [.73,.91,1.09])box(u,h,.28,2.53,.13,.071,wood)
  }
 }
}
export function trincerone(b,t,Y,nearWay,tile,q){
 const owns=(x,z)=>floor(x/tile)===t.i&&floor(z/tile)===t.j
 const clear=(x,z,d)=>nearWay(x,z,t.roads)[0]>d&&(!t.closed.length||nearWay(x,z,t.closed)[0]>d)
 if(owns(65,-1335)){
  // Small planted splitter island at the west entrance.
  for(const [x,z] of [[64,-1336],[66,-1334],[68,-1332]]){
   const y=Y(x,z)
   b.pole(x,y-.23,z,1.15,.42,stone)
   b.ball(x,y+.21,z,1.09,.29,1.08,0x5c853f)
   b.pole(x,y,z,.15,1.93,wood,.095)
   for(let j=0;j<13;j++){
    const u=cos(j*2.41),v=sin(j*2.41)
    b.tri([x-.31*v,y+1.86,z+.31*u],[x+.31*v,y+1.86,z-.31*u],
     [x+u*1.03,y+2.2+sin(j*1.8)*.72,z+v*1.03],j%2?0x4e863d:0x2d5945)
   }
  }
 }
 if(owns(91,-1309.6))furniture(b,Y,91,-1309.6,.46,false)
 if(owns(549,-1087))furniture(b,Y,549,-1087,.58,true)
 for(const road of t.roads){
  const [name,w,,,p]=road
  if(name!==roadName||p[0]<76)continue
  let start=road.startS||0
  for(let k=2;k<p.length;k+=2){
   const dx=p[k]-p[k-2],dz=p[k+1]-p[k-1],len=hypot(dx,dz)
   const a=atan2(dz,dx),c=cos(a),s=sin(a)
   const at=(u,v)=>[p[k-2]+c*u-s*v,p[k-1]+s*u+c*v]
   for(const side of [-1,1]){
    const edge=side*(w>6?6.91:3.98)
    const n=ceil(len/3.1)
    for(let i=0;i<n;i++){
     const [x,z]=at(i*len/n,edge),[X,Z]=at((i+1)*len/n,edge)
     if(!owns((x+X)/2,(z+Z)/2)||!clear(x,z,.51)||!clear(X,Z,.51)||x<100||X>554)continue
     const y=Y(x,z),h=Y(X,Z)
     for(const H of [.16,1.02])b.quad([x,y+H,z],[X,h+H,Z],[X,h+H+.09,Z],[x,y+H+.09,z],steel)
     b.box(x,y-.23,z,.09,1.36,.1,iron,a)
     if(q===2)for(let j=1;j<8;j++){
      const u=j/8
      b.quad([x+(X-x)*u,y+(h-y)*u+.18,z+(Z-z)*u],[x+(X-x)*u+.047*c,y+(h-y)*u+.18,z+(Z-z)*u+.047*s],
       [x+(X-x)*u+.047*c,y+(h-y)*u+1.06,z+(Z-z)*u+.047*s],[x+(X-x)*u,y+(h-y)*u+1.06,z+(Z-z)*u],steel)
     }
    }
    const space=5.49,offset=side<0?2.45:0
    for(let j=ceil((start-offset)/space);j*space+offset<start+len;j++){
     const u=j*space+offset-start
     const [x,z]=at(u,edge-side*.39)
     if(j%4===2&&x>85&&x<411&&(side<0||x<147||x>273)){
      const [X,Z]=at(u,side*9.41)
      if(owns(X,Z)&&clear(X,Z,2.4)&&!t.shadows.some(([,h,p])=>p.some((k,i)=>!(i%2)&&hypot(X-k,Z-p[i+1])<3))){
       const h=Y(X,Z),r=2+(j%5)*.24
       b.pole(X,h-.5,Z,.21,4.27,0x76513a,.13)
       b.ball(X,h+3.99,Z,r,r+.42,r,j%3?0x447555:0x548548)
       b.ball(X-.67,h+5.25,Z-.22,r*.82,r*.74,r*.8,0x68964b)
      }
     }
     if(!(j%4)&&x>98&&x<551&&owns(x,z)&&clear(x,z,.63))
      lamp(b,x,Y(x,z),z,a-side*PI/2,x>489)
     if(w<6||j%11===5||x<102||x>414)continue
     const [X,Z]=at(u,side*4.79)
     if(t.cross.some(([u,v])=>hypot(X-u,Z-v)<6.65))continue
     if(!owns(X,Z)||!clear(X,Z,1.05)||!clear(X+2*c,Z+2*s,1)||!clear(X-2*c,Z-2*s,1))continue
     parkedCar(b,X,Z,a+(side<0?PI:0),j*7+side+3,Y,q===2)
    }
   }
   start+=len
  }
 }
}
