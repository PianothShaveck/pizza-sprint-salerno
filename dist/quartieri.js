import {PI,cos,sin,min,hypot,rng} from './corsa.js'

// All street furniture goes into the owning tile's opaque batch. The
// landmarks below are keyed to local OSM paths, in metres east and south.
function castleSteps(b,Y){
 const x=-396.37,z=-1561.71,dx=-401.3-x,dz=-1573.7-z;
 const l=hypot(dx,dz),a=Math.atan2(dz,dx),nx=-dz/l,nz=dx/l,n=40;
 // Straight flights on an uneven hillside. Constant risers and deeply
 // embedded sides prevent the terrain from swallowing individual steps.
 const bottom=Y(x,z)+.39,rise=(Y(x+dx,z+dz)+.42-bottom)/n;
 const p=(j,s,h=0)=>[x+dx*j/n+s*nx,bottom+rise*j+h,z+dz*j/n+s*nz];
 for(let j=0;j<n;j++){
  const [X,H,Z]=p(j+.5,0);
  b.box(X,H-1.6,Z,l/n+.015,1.6,2.1,j%3?0xac8965:0xb69274,a);
  b.box(X,H-.049,Z,l/n+.067,.06,2.12,j%4?0xf6d8a8:0xe4c49e,a)
 }
 for(const side of [-1,1]){
  for(let j=0;j<=n;j+=5){
   const [X,H,Z]=p(j,side*1.16);
   b.box(X,H-1.36,Z,.31,1.71,.38,0xc79970,a);
   b.box(X,H+.35,Z,.36,.085,.425,0xe9ca99,a);
   b.pole(X,H+.4,Z,.046,.74,0x3e403c,.042,X,Z,5);
   if(j===n)continue;
   for(const s of [1.035,1.28]){
    const o=s*side;
    b.quad(p(j,o,-1.62),p(j+5,o,-1.62),p(j+5,o,.26),p(j,o,.26),j%2?0xa58060:0xbb9270);
    b.quad(p(j,o,.26),p(j+5,o,.26),p(j+5,o,.335),p(j,o,.335),0xf5dfab)
   }
   b.quad(p(j,1.035*side,.335),p(j,1.28*side,.335),p(j+5,1.28*side,.335),p(j+5,1.035*side,.335),0xf3d79a);
   for(const h of [.68,1.06])b.quad(p(j,side*1.16,h),p(j+5,side*1.16,h),p(j+5,side*1.16,h+.069),p(j,side*1.16,h+.069),0x493c34)
  }
 }
 for(const [X,Z,h] of [[-410,-1560,7],[-416.5,-1564,8.5]]){
  const y=Y(X,Z);
  b.pole(X,y-.37,Z,.147,1.9,0x735640);
  b.ball(X,y+h*.54,Z,.95,h*.515,1.04,0x264f40,8);
  b.ball(X-.14,y+h*.68,Z,.76,h*.46,.74,0x447749,7)
 }
 for(const [X,Z] of [[-406,-1561],[-407,-1561.9],[-407.7,-1560.8],[-395,-1563.7],[-395.6,-1564.9],[-396.4,-1565.5]]){
  const y=Y(X,Z);
  b.ball(X,y+.14,Z,.81,.65,.76,0x46673d,7);
  b.ball(X+.22,y+.4,Z,.58,.47,.56,0x729342);
  for(let k=0;k<4;k++)b.ball(X+.33*cos(k*2),y+.74,Z+.33*sin(k*2),.15,.095,.15,0xf8c74a,4)
 }
}

function garden(b,Y){
 const x=-559.9,z=-965.1,y=Y(x,z),cream=0xffdcaa;
 for(const [h,r,R,H,c] of [[-.64,3.54,3.54,.93,0xd3b488],[.29,3.23,3.03,.66,cream],[.95,3.27,3.27,.14,0xecc195],
  [.91,.63,.36,1.32,0xc79974],[2.22,.39,1.51,.49,cream],[2.71,1.51,1.53,.1,0xc6a378],
  [2.78,.31,.16,.88,0xe3c598],[3.59,.19,.74,.34,cream]]){
  b.pole(x,y+h,z,r,H,c,R,x,z,16)
 }
 const at=(a,r,h)=>[x+cos(a)*r,y+h,z+sin(a)*r];
 for(const [r,h] of [[3.06,1.08],[1.44,2.81],[.71,3.93]]){
  for(let i=0;i<16;i++)b.tri([x,y+h,z],at(i*PI/8,r,h),at((i+1)*PI/8,r,h),0x55c6cd)
 }
 for(let i=0;i<8;i++){
  const jet=(j,s)=>at(i*PI/4+s,1.45+j*.24,2.83+.18*j-.15*j*j);
  for(let j=0;j<4;j++)b.quad(jet(j,-.024),jet(j,.024),jet(j+1,.024),jet(j+1,-.024),0xb8eff3)
 }
}

// Laundry is suspended only where the alley actually has two opposing
// walls. Even the longest sheet is above the elevated camera's roofline.
function laundry(b,city,x,z,nx,nz,seed){
 const left=city.clearance(x,z,-nx,-nz,9.5),right=city.clearance(x,z,nx,nz,9.5);
 if(left>=9.5||right>=9.5||min(left,right)<1.9)return;
 const R=rng(seed),y=city.Y(x,z)+7.67+R()*.71;
 const point=(u,h=0,fold=0)=>{
  const d=(left+right)*u-left;
  return [x+nx*d-nz*fold,y-.53*sin(u*PI)-h,z+nz*d+nx*fold]
 };
 for(let j=0;j<6;j++){
  const a=j/6,c=(j+1)/6;
  b.quad(point(a),point(c),point(c,.029),point(a,.029),0x57443f)
 }
 for(let j=0;j<4;j++){
  const start=.115+.198*j,end=start+.104+R()*.073,h=.63+R()*.49;
  const color=[0xfcf1d9,0xe99066,0xe9ecf4,0x6d99b2,0xdfc070][(j+seed)%5];
  for(let k=0;k<3;k++){
   const l=start+(end-start)*k/3,r=l+(end-start)/3;
   const edge=u=>point(u,h+(u-start)*.46,.11+.103*sin(u*32));
   b.quad(point(l),point(r),edge(r),edge(l),color);
   if(j===2)b.quad(point(l,.13,.06),point(r,.13,.06),point(r,.21,.066),point(l,.21,.066),0xc43e31)
  }
 }
}

// Retaining walls, river railings and the lower parapet on open slopes
// follow the terrain. Each short section must fit outside the full road
// network, including adjacent branches and the opposite carriageway.
function parapet(b,city,x,z,ux,uz,length,kind,index,side){
 const at=(u,h,v=0)=>{
  const X=x+ux*u-uz*side*v,Z=z+uz*u+ux*side*v;
  return [X,city.Y(X,Z)+h,Z]
 };
 const a=-length*.5,c=length*.5;
 const band=(l,r,h,H,col,v=0)=>b.quad(at(l,h,v),at(r,h,v),at(r,H,v),at(l,H,v),col);
 if(kind==='wall'){
  band(a,c,-.4,1.27,index%3===0?0xbda280:0xc9ad87);
  for(let i=0;i<3;i++){
   const h=.14+i*.36,mid=i%2===0?.37:-.37;
   band(a,c,h,h+.04,0x987e68,-.016);
   band(mid,mid+.04,h,h+.36,0xa18970,-.012)
  }
  band(a,c,1.25,1.42,0xf5dfb6,-.05);
  b.quad(at(a,1.42,-.05),at(c,1.42,-.05),at(c,1.42,.48),at(a,1.42,.48),0xe7d2ab)
 }else{
  const river=kind==='river',steel=river?0x2d595c:0x627b85;
  band(a,c,-.33,.25,0xac9f8b);
  band(a,c,.25,.32,0xe7dac2);
  band(a,c,.54,.63,steel);
  band(a,c,.83,river?.94:1.04,river?steel:0xbec9c8);
  // The upright reads from both sides of the road with just two planes.
  band(a,a+.12,-.11,1.1,steel);
  b.quad(at(a,-.11,-.06),at(a,-.11,.06),at(a,1.1,.06),at(a,1.1,-.06),steel);
  if(river){
   for(let j=0;j<5;j++){
    const u=a+length*j/5;band(u,u+.047,.31,.87,steel)
   }
  }else if(index%3===0){
   band(a,a+.26,.855,1.015,0xffedb5,-.036);
   band(a+.09,a+.21,.855,1.015,0xdf452e,-.044)
  }
 }
}

// Bathing huts, aligned to the strip of sand south-east of Torrione.
export function beachHut(b,x,y,z,color){
 const a=.64,u=cos(a),v=sin(a),ivory=0xfff0d7;
 const p=(s,h,d)=>[x+u*s-v*d,y+h,z+v*s+u*d];
 b.box(x,y-.25,z,1.81,2.67,1.68,color,a);
 for(const side of [-1,1]){
  for(let i=-3;i<=3;i+=2){
   const s=i*.225;
   b.quad(p(s-.105,0,.852*side),p(s+.105,0,.852*side),p(s+.105,2.43,.852*side),p(s-.105,2.43,.852*side),ivory)
  }
  b.tri(p(-.905,2.42,.84*side),p(.905,2.42,.84*side),p(0,2.92,.84*side),color);
  b.quad(p(0,2.95,-.98),p(0,2.95,.98),p(side*1.07,2.39,.98),p(side*1.07,2.39,-.98),ivory)
 }
 b.quad(p(-.44,0,.87),p(.44,0,.87),p(.44,2.15,.87),p(-.44,2.15,.87),0x255373);
 for(let j=0;j<4;j++){
  const h=1.69+j*.094;
  b.quad(p(-.32,h,.89),p(.32,h,.89),p(.32,h+.04,.89),p(-.32,h+.04,.89),ivory)
 }
}

export function forecourt(c){
 // The coloured lanes match the 9.5 m spacing of the stadium gates.
 c.save();c.translate(5374.8,2718.05);c.rotate(-.402);
 c.fillStyle='#b9b2a7';c.fillRect(-151,-105,83,210);
 c.fillStyle='#d2c4ae';c.fillRect(-140,-95,72,190);
 for(let i=-6;i<=6;i++){
  const z=i*9.5;
  c.fillStyle=i%3?'#dacdbb':'#9d4e54';c.fillRect(-134,z-2.8,60,5.6);
  c.fillStyle='#f9ead5';
  for(const s of [-1,1])c.fillRect(-134,z+s*2.7,60,.18)
 }
 for(let i=-3;i<=3;i++){
  const z=i*28.5+14.25;
  c.fillStyle='#a29079';c.fillRect(-127,z-4.9,14,9.8);
  c.fillStyle='#8c9f5d';c.fillRect(-126.5,z-4.4,13,8.8)
 }
 c.fillStyle='#6054493f';
 for(let i=0;i<28;i++)c.fillRect(-151+i*3,-105,.13,210);
 for(let i=-35;i<=35;i++)c.fillRect(-151,i*3,.13+83,.13);
 c.fillStyle='#936462';c.fillRect(-138,-95,.64,190);c.fillRect(-137,-95,.24,190);
 c.fillStyle='#fff0cd';c.fillRect(-138.5,-95,.24,190);
 c.restore()
}

// On steep slopes the street may cross several floor levels along one
// facade. A stepped stone base follows the surveyed grade, while all
// windows stay on horizontal courses above it.
export function footing(b,Y,x,z,X,Z,nx,nz){
 const dx=X-x,dz=Z-z,n=Math.ceil(hypot(dx,dz)/2.8);
 const p=(j,h,o=.049)=>[x+dx*j/n+nx*o,h,z+dz*j/n+nz*o];
 let low=Y(x,z);
 for(let j=0;j<n;j++){
  const high=Y(x+dx*(j+1)/n,z+dz*(j+1)/n);
  const top=Math.ceil((Math.max(low,high)+.39)*2)*.5;
  b.quad(p(j,low-1.6),p(j+1,high-1.6),p(j+1,top),p(j,top),j%3===0?0xa78a73:0xb89c84);
  b.quad(p(j,top-.12,.071),p(j+1,top-.12,.071),p(j+1,top,.071),p(j,top,.071),0xeed4b4);
  low=high
 }
}

export function tiledRoof(b,p,top,roof){
 const x=p[2]-p[0],z=p[3]-p[1],u=p[6]-p[0],v=p[7]-p[1];
 const a=hypot(x,z),d=hypot(u,v),r=min(a,d);
 if(r<4||a>42||d>42||Math.abs(x*u+z*v)>.32*a*d)return false;
 const corner=i=>[p[i%4*2],top,p[i%4*2+1]],start=a<d?0:1;
 const A=corner(start),B=corner(start+1),C=corner(start+2),D=corner(start+3);
 const mid=(a,b)=>[(a[0]+b[0])/2,top+min(2.4,r*.17),(a[2]+b[2])/2];
 const L=mid(A,B),R=mid(C,D);
 b.tri(A,B,L,0xf2dab3);b.tri(C,D,R,0xf2dab3);
 b.quad(A,L,R,D,roof);b.quad(B,C,R,L,0xb15639);
 return true
}

export function detailDistrict(b,t,city,nearWay,size){
 const owns=(x,z)=>Math.floor(x/size)===t.i&&Math.floor(z/size)===t.j;
 if(owns(-401,-1565))castleSteps(b,city.Y);
 if(owns(-559.9,-965.1))garden(b,city.Y);
 const hill=city.Y((t.i+.5)*size,(t.j+.5)*size)>48;
 const old=t.i>=-5&&t.i<=3&&t.j>=-11&&t.j<=-7;
 const irno=t.i>=8&&t.i<=12&&t.j>=-21&&t.j<=-8;
 if(!hill&&!old&&!irno)return;
 function section(p,w,river,seed){
  for(let i=2;i<p.length;i+=2){
   const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],len=hypot(dx,dz);
   if(len<1.6)continue;
   const ux=dx/len,uz=dz/len,nx=-uz,nz=ux;
   if(old&&!river&&w<=4.6){
    for(let d=(seed%13)+5;d<len;d+=31){
     const x=p[i-2]+ux*d,z=p[i-1]+uz*d;
     if(owns(x,z)&&z< -901&&z> -1340&&x<291)laundry(b,city,x,z,nx,nz,seed+i)
    }
   }
   if(!river&&(!hill||w<4.6))continue;
   const n=Math.ceil(len/2.49),length=len/n;
   for(let j=0;j<n;j++){
    const d=(j+.5)*length,x=p[i-2]+ux*d,z=p[i-1]+uz*d;
    if(!owns(x,z))continue;
    const raw=city.Y.raw||city.Y,grade=raw(x+nx*8,z+nz*8)-raw(x-nx*8,z-nz*8);
    if(!river&&(Math.abs(grade)<1.23||city.Y(x,z)<59))continue;
    for(const side of [-1,1]){
     const kind=river?'river':grade*side>0?'wall':'rail';
     const offset=side*(river?4.25:w*.5+1.79),X=x+nx*offset,Z=z+nz*offset;
     if(nearWay(X,Z,t.roads)[0]<length*.5+.32)continue;
     if(t.closed.length&&nearWay(X,Z,t.closed)[0]<length*.5+.32)continue;
     if(!river&&city.clearance(x,z,nx*side,nz*side,Math.abs(offset)+.28)<Math.abs(offset)+.2)continue;
     parapet(b,city,X,Z,ux,uz,length,kind,j,side)
    }
   }
  }
 }
 if(hill||old)for(const [name,w,,,p] of t.roads){
  if(name)section(p,w,false,(Math.abs(Math.floor(p[0]*37+p[1]*11))%4096))
 }
 if(irno)for(const [k,p] of t.paths)if(k===2)section(p,0,true,0)
}
