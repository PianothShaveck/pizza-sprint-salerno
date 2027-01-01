import {PI,cos,sin,min,hypot,rng} from './corsa.js'

// Offset lobes and a darker underside keep the silhouette recognisable
// without leaves, alpha textures or separate draw calls for each tree.
const oak=[[0x255941,0x3c7c40,0x609846],[0x2d603f,0x568b3d,0x8cb053],
 [0x20533a,0x36734c,0x70a34d],[0x345f38,0x628e3e,0x9bb64b]];
const pine=[0x235340,0x38734b,0x5d9243],cypress=[0x1d4c40,0x246145,0x44784a];
const scrub=[0x425f36,0x678441,0x8c9f49],olive=[0x385b43,0x598053,0x82a76c];
const profiles=[
 [[-.57,.76],[.02,1],[.70,.69]],
 [[-.76,.66],[-.34,1],[.21,.84],[.65,.44]],
 [[-.4,.92],[.39,.76]]
];
export function crown(b,x,y,z,w,h,d,shade,seed,n,profile){
 const top=[x+w*.1,y+h,z-d*.08],base=[x-w*.1,y-h,z+d*.08];
 const step=2*PI/n;
 let previous;
 for(const [level,r] of profiles[profile]){
  let a=seed*.025+level*.24,row=[];
  for(let i=0;i<n;i++,a+=step){
   const k=sin(i*4.12+level+seed),s=r*(1+.18*k);
   row.push([x+w*(cos(a)*s+.12*level),y+h*(level+.126*k),z+d*(sin(a)*s-.07*level)])
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n;
   if(previous)b.quad(previous[i],row[i],row[j],previous[j],shade[level>.35&&i%3===0?2:1]);
   else b.tri(row[i],row[j],base,shade[0])
  }
  previous=row
 }
 for(let i=0;i<n;i++)b.tri(previous[i],top,previous[(i+1)%n],shade[2])
}
export function tree(b,x,y,z,type,seed,detail,raw){
 const r=rng(seed);
 if(type===17){
  const w=2.26+r()*.62,h=3.14+r()*.62
  const side=seed%2?1:-1
  b.pole(x,y-.8,z,.32,3.18,0x765d46,.18,x+side*.36,z,5)
  b.pole(x+side*.21,y+1.23,z,.18,1.63,0x725947,.07,x-side*.87,z+.36,4)
  crown(b,x+side*.72,y+h,z,w,1.95,w,olive,seed,6,0)
  crown(b,x-side*1.1,y+h-.38,z+.5,w*.8,1.43,w*.75,olive,seed+7,5,2)
  if(detail)crown(b,x-.1,y+h+.6,z-.67,w*.72,1.68,w*.69,olive,seed+13,5,0)
  return
 }
 if(type===16){
  const size=.68+.48*r(),tone=seed%2?scrub:olive;
  crown(b,x,y+.3,z,1.42*size,1.22*size,1.42*size,tone,seed,5,2);
  if(detail)crown(b,x+.73,y+.17,z-.52,1.04,.83,.94,seed%2?olive:scrub,seed+7,4,2);
  return
 }
 const tall=type===8,slim=tall&&seed%2===1;
 const high=tall?6.9+r()*4.1:6.86+r()*1.97;
 // On a cut slope the trunk can be considerably lower than the road.
 // Lift the crown and forks, keeping the trunk rooted at its survey point.
 const rise=raw&&y>9&&!slim?Math.max(raw(x+3.45,z),raw(x-3.45,z),raw(x,z+3.45),raw(x,z-3.45))-y:0;
 const lift=slim?0:.87+min(2.14,Math.max(0,rise-.22));
 const centre=high*(slim?.57:tall?.79:.69)+lift;
 const reach=slim?1.06:tall?3.29:2.33+r()*.47;
 const depth=slim?high*.54:tall?1.88:2.07;
 const tones=slim?cypress:tall?pine:oak[seed%4];
 b.pole(x,y-.33,z,.225,centre+.34,0x77523c,.114,x,z,detail?5:4);
 crown(b,x,y+centre,z,reach,depth,reach*.93,tones,seed,detail?7:5,slim?1:detail?0:2);
 if(!detail||slim)return;
 for(const s of [-1,1]){
  const u=x+s*reach*.59,v=z+s*.77;
  b.pole(x,y+centre-2.37,z,.11,2.38,0x76513b,.064,u,v,3);
  crown(b,u,y+centre+s*.44,v,reach*.6,depth*.7,reach*.63,tones,seed+s*6,4,2)
 }
}

// Bake a small relief map into the base coat before the road paint. The
// outer samples coincide across tiles, independent of the detail level.
// The same canvas is copied immediately and reused on the next tile.
let relief;
const heights=new Float32Array(19*19);
export function hillside(c,x,z,Y){
 if(Math.max(Y(x,z),Y(x+128,z),Y(x,z+128),Y(x+128,z+128),Y(x+64,z+64))<23)return;
 if(!relief){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=17;
  const ctx=canvas.getContext('2d');
  relief={ctx,image:ctx.createImageData(17,17)}
 }
 const {ctx,image}=relief;
 let pos=0;
 for(let j=-1;j<=17;j++)for(let i=-1;i<=17;i++)
  heights[pos++]=Y(x+i*8,z+j*8);
 pos=0;
 for(let j=1;j<=17;j++)for(let i=1;i<=17;i++){
  const k=i+j*19,h=heights[k];
  const light=heights[k+1]-heights[k-1]+heights[k-19]-heights[k+19];
  const shade=Math.max(-27,min(27,light*2.7+6*sin(h*.325)+4*sin((x+i*8)*.127-(z+j*8)*.08)));
  // Warm rock on exposed cuts, softer olive green on sheltered slopes.
  // Use world coordinates so neighbouring cells meet at the same shade.
  const rock=Math.max(0,min(1,(Math.abs(heights[k+1]-heights[k-1])+Math.abs(heights[k+19]-heights[k-19])-4.7)*.18))
  const dry=sin((x+i*8)*.063+(z+j*8)*.051)+sin(.27*h+(z+j*8)*.186)
  image.data[pos++]=121+shade+rock*45+dry*10;
  image.data[pos++]=156+shade-rock*9+dry*4;
  image.data[pos++]=90+shade*.68+rock*24+dry*2;
  image.data[pos++]=(h-23)*8
 }
 ctx.putImageData(image,0,0);
 c.drawImage(ctx.canvas,x-4,z-4,136,136)
}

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
 for(const [X,Z,seed] of [[-410,-1560,3],[-416.5,-1564,7]])tree(b,X,Y(X,Z),Z,8,seed,true);
 for(const [X,Z] of [[-406,-1561],[-407,-1561.9],[-407.7,-1560.8],[-395,-1563.7],[-395.6,-1564.9],[-396.4,-1565.5]]){
  const y=Y(X,Z);
  b.ball(X,y+.14,Z,.81,.65,.76,0x46673d,7);
  b.ball(X+.22,y+.4,Z,.58,.47,.56,0x729342);
  for(let k=0;k<4;k++)b.ball(X+.33*cos(k*2),y+.74,Z+.33*sin(k*2),.15,.095,.15,0xf8c74a,4)
 }
}

// Limestone and broom beside the climbing footpaths.
const rock=[0x806950,0xb7a286,0xdac6a0];
function castleShrub(b,Y,x,z,seed){
 const R=rng(seed),s=.59+R()*.71;
 for(let i=0;i<4;i++){
  const X=x+i*.46-1.1,Z=z+R()*1.97-1;
  const y=Y(X,Z),h=s*(i===0?.97:i===1?.44:.65);
  crown(b,X,y+.1,Z,s,h,s*.91,i===0?rock:i%2?olive:scrub,seed+i,5,2);
  if(i<2)continue;
  for(let j=0;j<4;j++)b.ball(X+.36*cos(j*1.58),y+h*.84,Z+.34*sin(j*1.58),.21,.17,.18,0xf5c54e,4)
 }
}
function trailFence(b,Y,owns){
 // Follow the downhill edge of the switchback, leaving the path open.
 const dx=-20.5,dz=-41.8,l=hypot(dx,dz),n=21;
 const p=(j,h,o=1.04)=>{
  const x=-370.4+dx*j/n-dz*o/l,z=-1592.9+dz*j/n+dx*o/l;
  return [x,Y(x,z)+h,z]
 };
 for(let j=1;j<=n;j++){
  const [x,y,z]=p(j,0);
  if(!owns(x,z))continue;
  b.pole(x,y-.23,z,.09,1.35,0x76513a,.085,x,z,5);
  if(j===n)continue;
  for(const height of [.41,.91]){
   b.quad(p(j,height),p(j+1,height),p(j+1,height+.123),p(j,height+.123),0x935e38);
   b.quad(p(j,height+.123,.956),p(j,height+.123,1.109),p(j+1,height+.123,1.109),p(j+1,height+.123,.956),0xd3a068)
  }
 }
}

// Planters sit on the treads of the outer curve. With the pavement four
// metres below the podium a terrain sample would bury them in the stairs.
function crescentPlanters(b,Y,owns){
 const origin=Y(-579.95193,-764.346045);
 for(const i of [1,3,5,7,8,10,12,14,16]){
  const a=2.312+i*3.186/48,u=cos(a),v=sin(a);
  const step=Math.max(2,12-Math.floor(i*.69)),r=95.41+(step+.5)*.232;
  const x=-544.95193+r*u,z=-729.346045+r*v;
  if(!owns(x,z))continue;
  const y=origin+.38-step*.207;
  b.box(x,y-.81,z,1.42,1.65,1.42,0xd4bea0,a);
  b.box(x,y+.84,z,1.49,.12,1.49,0xffefd1,a);
  b.box(x,y+.96,z,1.35,.02,1.35,0x76513b,a);
  b.pole(x,y+.96,z,.089,1.21,0x624a32,.064,x+.04,z,5);
  crown(b,x,y+2.35,z,1.06,1.01,1.11,oak[i%4],i*63,7,0);
  for(let j=0;j<8;j++){
   const t=a+j*PI/4;
   b.ball(x+.98*cos(t),y+2.23+.46*sin(j*7.7),z+.96*sin(t),.133,.143,.13,0xffaa2d,4)
  }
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
 t.barriers=[]
 const owns=(x,z)=>Math.floor(x/size)===t.i&&Math.floor(z/size)===t.j;
 if(owns(-401,-1565))castleSteps(b,city.Y);
 if(t.i>=-4&&t.i<=-3&&t.j>=-13&&t.j<=-12){
  trailFence(b,city.Y,owns);
  for(const [x,z] of [[-378,-1592],[-376,-1593],[-379,-1598],[-381,-1590],[-380,-1595],
   [-372,-1608],[-373,-1610],[-375,-1616],[-372,-1614],[-390,-1621],[-384,-1629],
   [-404,-1565],[-405,-1566],[-406,-1566],[-413,-1562],[-390,-1561.5],[-393,-1563]]){
   if(owns(x,z))castleShrub(b,city.Y,x,z,Math.round(13*x+z))
  }
 }
 if((t.i===-5||t.i===-6)&&(t.j===-6||t.j===-7))crescentPlanters(b,city.Y,owns);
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
     if(X>76&&X<559&&Math.abs(Z-.5*X+1362.1)<11)continue // Moscati railings
     if(kind==='wall'&&X> -647&&X< -591&&Z< -1308&&Z> -1348)continue // Martucci gate and stone ramp
     if(nearWay(X,Z,t.roads)[0]<length*.5+.32)continue;
     if(t.closed.length&&nearWay(X,Z,t.closed)[0]<length*.5+.32)continue;
     if(!river&&city.clearance(x,z,nx*side,nz*side,Math.abs(offset)+.28)<Math.abs(offset)+.2)continue;
     parapet(b,city,X,Z,ux,uz,length,kind,j,side)
     t.barriers.push([X,Z,ux,uz,length/2])
    }
   }
  }
 }
 if(hill||old)for(const [name,w,,,p] of t.roads){
  if(name)section(p,w,false,(Math.abs(Math.floor(p[0]*37+p[1]*11))%4096))
 }
 if(irno)for(const [k,p] of t.paths)if(k===2)section(p,0,true,0)
}
