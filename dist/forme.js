import * as T from './three.module.js'
import {rng,cos,sin,PI,min,max,hypot} from './corsa.js'
export function tela(w,h=w){
 let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')
}
export function texture(ctx,repeat=false){
 let t=new T.CanvasTexture(ctx.canvas);t.colorSpace=T.SRGBColorSpace;
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
 t.anisotropy=4;return t
}
const tint=new Map(),solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const rings=[];
function ring(n){
 return rings[n]??=Array.from({length:n},(_,i)=>[cos(i*PI*2/n),sin(i*PI*2/n),sin(i*4.2)*.14])
}
export class Batch{
 constructor(){this.p=[];this.c=[];this.u=[]}
 tri(a,b,c,col,uv=null){
  this.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
  let color=col;
  if(!col?.isColor){color=tint.get(col);if(!color){color=new T.Color(col);tint.set(col,color)}}
  const {r,g,b:B}=color;this.c.push(r,g,B,r,g,B,r,g,B);
  if(uv)this.u.push(...uv)
 }
 quad(a,b,c,d,col,w=0,h=1,s=0,v=0){
  this.tri(a,b,c,col,w?[s,v,s+w,v,s+w,v+h]:null);this.tri(a,c,d,col,w?[s,v,s+w,v+h,s,v+h]:null)
 }
 box(x,y,z,w,h,d,col,ang=0){
  const u=cos(ang),v=sin(ang),a=u*w/2,b=v*w/2,c=-v*d/2,f=u*d/2,H=y+h;
  const A=[x-a-c,y,z-b-f],B=[x+a-c,y,z+b-f],C=[x+a+c,y,z+b+f],D=[x-a+c,y,z-b+f];
  const E=[A[0],H,A[2]],F=[B[0],H,B[2]],G=[C[0],H,C[2]],I=[D[0],H,D[2]];
  this.quad(A,E,F,B,col);this.quad(B,F,G,C,col);this.quad(C,G,I,D,col);this.quad(D,I,E,A,col);
  this.quad(I,G,F,E,col);this.quad(A,B,C,D,col)
 }
 pole(x,y,z,r,h,col,topR=r,x2=x,z2=z,n=6){
  const shape=ring(n);
  let a=[x+r,y,z],b=[x2+topR,y+h,z2];
  for(let i=1;i<=n;i++){
   const [u,v]=shape[i%n],c=[x+r*u,y,z+r*v],d=[x2+topR*u,y+h,z2+topR*v];
   this.quad(a,b,d,c,col);a=c;b=d
  }
 }
 ball(x,y,z,a,b,c,col,n=6){
  const u=[x,y+b,z],d=[x,y-b,z],shape=ring(n);
  let v=[x+a,y,z];
  for(let i=1;i<=n;i++){
   const [s,t,k]=shape[i%n],w=[x+a*s,y+k*b,z+c*t];
   this.tri(w,v,u,col);this.tri(v,w,d,col);v=w
  }
 }
 mesh(mat=solid){
  return makeMesh(mat,new Float32Array(this.p),new Float32Array(this.c),this.u.length?new Float32Array(this.u):null)
 }
}
export function makeMesh(mat,p,c,uv,packed=false){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3,packed));
  if(uv)g.setAttribute('uv',new T.BufferAttribute(uv,2));
  if(!mat.isMeshBasicMaterial){
   // Faces are independent. One cross product serves all three vertices.
   const n=packed?new Int16Array(p.length):new Float32Array(p.length),scale=packed?32767:1;
   for(let i=0;i<p.length;i+=9){
    const ax=p[i+3]-p[i],ay=p[i+4]-p[i+1],az=p[i+5]-p[i+2];
    const bx=p[i+6]-p[i],by=p[i+7]-p[i+1],bz=p[i+8]-p[i+2];
    const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,k=scale/(Math.sqrt(x*x+y*y+z*z)||1);
    n[i]=n[i+3]=n[i+6]=x*k;n[i+1]=n[i+4]=n[i+7]=y*k;n[i+2]=n[i+5]=n[i+8]=z*k
   }
   g.setAttribute('normal',new T.BufferAttribute(n,3,packed))
  }
  g.computeBoundingSphere();return new T.Mesh(g,mat)
}

// Streaming repeatedly builds the same kinds of geometry. Keep a small
// scratch pool for these batches only. An unfinished generator owns its
// buffers until mesh() copies the live range into the immutable geometry.
const scratch=[[],[]];
export class TileBatch extends Batch{
 constructor(textured=false){
  super();this.length=0;this.pool=scratch[+textured];this.textured=textured
 }
 grow(){
  const prev=this.length,cap=prev?prev*2:9*256;
  const buf=!prev&&this.pool.pop();
  if(buf){this.p=buf.p;this.c=buf.c;this.u=buf.u;return}
  const p=new Float32Array(cap),c=new Uint8Array(cap);
  p.set(this.p);c.set(this.c);this.p=p;this.c=c;
  if(this.textured){
   const u=new Float32Array(cap/3*2);u.set(this.u);this.u=u
  }
 }
 tri(a,b,c,col,uv=null){
  const i=this.length;
  if(i===this.p.length)this.grow();
  const pos=this.p,t=this.c;
  pos[i]=a[0];pos[i+1]=a[1];pos[i+2]=a[2];
  pos[i+3]=b[0];pos[i+4]=b[1];pos[i+5]=b[2];
  pos[i+6]=c[0];pos[i+7]=c[1];pos[i+8]=c[2];
  let rgb=col;
  if(!col?.isColor){rgb=tint.get(col);if(!rgb){rgb=new T.Color(col);tint.set(col,rgb)}}
  t[i]=t[i+3]=t[i+6]=rgb.r*255+.5;
  t[i+1]=t[i+4]=t[i+7]=rgb.g*255+.5;
  t[i+2]=t[i+5]=t[i+8]=rgb.b*255+.5;
  if(uv)this.u.set(uv,i/3*2);
  // The skyline atlas leaves its upper-right corner white for solid
  // colours on roofs and distant foliage in the very same draw call.
  else if(this.textured)this.u.fill(.99,i/3*2,i/3*2+6);
  this.length=i+9
 }
 mesh(mat=solid){
  const n=this.length,p=this.p.slice(0,n),c=this.c.slice(0,n),uv=this.textured?this.u.slice(0,n/3*2):null;
  if(this.pool.length<2&&this.p.length<=9*32768)this.pool.push({p:this.p,c:this.c,u:this.u});
  this.p=[];this.c=[];this.u=[];this.length=0;
  return makeMesh(mat,p,c,uv,true)
 }
}
// Four different bays wrap horizontally. Eight rows share one draw call
// per tile, from the historic quarter to the apartments in Pastena.
export function facade(shop=false,dusk=false,material=null){
 const c=material?material.map.image.getContext('2d'):tela(1024,shop?1024:2048),R=rng(7952);
 const marble='#fffaf0',shade='#c6b7a8',ink='#213b47',brass='#efbe71';
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
 const dot=(x,y,w,h,t,angle=0)=>{
  c.beginPath();c.ellipse(x,y,w,h,angle,0,PI*2);c.fillStyle=t;c.fill()
 };
 const poly=(t,...p)=>{
  c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();c.fillStyle=t;c.fill()
 };
 const line=(x,y,X,Y,w,t)=>{
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=t;c.lineWidth=w;c.stroke()
 };
 const arch=(x,y,w,h,t)=>{
  c.beginPath();c.arc(x+w/2,y+w/2,w/2,PI,PI*2);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath();c.fillStyle=t;c.fill()
 };
 const gradient=(y,h,a,b,d)=>{
  const g=c.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,a);g.addColorStop(.4,b);g.addColorStop(1,d);return g
 };
 // Broad reflections and recessed reveals survive the smaller mip levels.
 const shine=(x,y,w,h)=>{
  poly('#d5faff24',x,y+h*.72,x+w*.53,y,x+w*.78,y,x,y+h);
  poly('#e2fbff18',x+w*.48,y+h,x+w,y+h*.26,x+w,y+h*.43,x+w*.6,y+h)
 };
 const glass=(x,y,w,h,k)=>{
  const lit=dusk&&(shop||k%3===1);
  const sky=['#87bccf','#a0bdc9','#70a3bd','#b3d5de'][k%4];
  rect(x,y,w,h,lit?gradient(y,h,'#ffb65f','#fff3b1','#e88345'):dusk?
   gradient(y,h,'#835773','#534a78','#243444'):gradient(y,h,sky,'#50778a','#253a4d'));
  rect(x,y,w,h*.106,'#1026324f');rect(x,y,w*.087,h,'#19313438');
  rect(x,y+h*.68,w,h*.32,lit?'#97411535':'#172a372d');
  if(k%4===1)rect(x+w*.6,y,w*.34,h,'#fff2d645');
  if(w>70||k%2===0)shine(x,y,w,h);
  else rect(x+w*.22,y,w*.15,h,'#eef5ff17')
 };
 const flowers=(x,y)=>{
  rect(x+7,y+6,53,14,'#54342c55');rect(x+5,y,50,14,'#923c24');rect(x+2,y,56,4,'#e97652');
  for(let n=0;n<19;n++)dot(x+6+R()*46,y-2-R()*13,n<12?8:4,n<12?6:4,
   n<12?['#224e41','#54864b'][n%2]:n%3?'#fb3255':'#ffb78f')
 };
 const slats=(x,y,w,h,k)=>{
  rect(x+5,y+5,w+2,h+2,'#26243348');rect(x,y,w,h,k?'#653c32':'#163c40');
  rect(x+4,y+4,w-8,h-8,k?'#834732':'#265652');
  for(let i=9;i<h-8;i+=8)rect(x+6,y+i,w-12,3,k?'#b76645':'#417769');
  rect(x+3,y+h*.55,w-6,7,k?'#6e3d2c':'#19403e')
 };
 const blind=(x,y,w,h)=>{
  if(h<4)return;
  rect(x,y+5,w,h,'#1d303577');rect(x,y,w,h,'#f1e6d6');
  for(let i=6;i<h;i+=7)rect(x,y+i,w,2,'#bdb4a8');
  rect(x,y+h-4,w,4,'#a8998b')
 };
 const fanlight=(x,y,r,t)=>{
  for(let k=1;k<6;k++)line(x,y,x+r*cos(k*PI/6),y-r*sin(k*PI/6),4,t);
  c.beginPath();c.arc(x,y,r*.36,PI,PI*2);c.lineWidth=5;c.strokeStyle=t;c.stroke()
 };
 const ashlar=(step,t)=>{
  for(let y=0;y<256;y+=step){
   rect(0,y,256,2,t);
   for(let x=y%(step*2)?0:64;x<256;x+=128)rect(x,y,2,step,t)
  }
 };
 function apartment(i,j){
  // Continuous slabs align with citta.js. Alternate deep loggias, glazed
  // doors and masonry piers, without breaking the shared balcony edge.
  const left=i===1?28:12,w=[232,200,232,185][i],n=i===1||i===3?3:4;
  const heights=(j===4?[[16,16,74,74],[8,8,8],[42,42,12,12],[117,67,67]]:
   [[0,0,0,0],[111,111,21],[14,14,30,30],[8,52,52]])[i];
  rect(0,0,256,206,gradient(0,206,'#a69b92','#f5eee4','#e0cebd'));
  rect(left-4,19,w+8,190,'#b4a296');rect(left,25,w,179,ink);
  for(let k=0;k<n;k++){
   const x=left+4+k*(w-4)/n,d=(w-4)/n-4;
   glass(x,30,d,167,(k*2+i)%4);
   if((i===1&&k!==0)||(i===3&&k===1))rect(x,30,d,167,'#fff5dc62');
   if(i===0&&j===5&&k<2){
    poly('#f7e9d5a6',x,30,x+d,30,x+d*.27,124,x+d*.49,196,x,196);
    rect(x+3,30,4,162,'#fffae98c')
   }
   blind(x,29,d,heights[k])
  }
  rect(0,16,256,21,'#261e294a');rect(0,0,256,16,marble);rect(0,16,256,4,shade);
  if(i===3){
   rect(202,23,43,177,'#c6af99');rect(203,23,4,177,'#a98c77');
   rect(214,49,21,6,'#ad917e');rect(214,59,21,6,'#ad917e')
  }
  if(i===1)flowers(153,177);
  if(i===2&&j===5){
   rect(43,173,39,29,'#c36039');
   for(let k=-2;k<=2;k++)dot(63+k*9,155+3*k*k,7,31,'#326347',k*.48)
  }
  rect(0,147,256,57,j===5?'#71b9c68a':'#25374753');
  rect(0,142,256,7,ink);rect(0,141,256,2,'#adc7c8');
  for(let l=0;l<256;l+=j===5?64:16)rect(l,149,3,56,ink);
  if(j===5)for(let l=0;l<256;l+=64)shine(l+4,149,59,54);
  if(i===0&&j===5){
   rect(26,144,63,46,'#ffba61');rect(26,179,63,4,'#fff4d9')
  }
  rect(0,202,256,5,ink);rect(0,207,256,22,marble);rect(0,229,256,27,'#87796f');rect(0,229,256,5,shade)
 }
 function windowBay(i,j){
  const classic=j===2||j===3,arc=j===3,A=arc?arch:rect,w=j===1?98:115,x=128-w*.5;
  A(x-8,32,w+28,192,'#b49e8c');A(x-14,24,w+28,192,marble);A(x-6,32,w+12,177,ink);
  c.save();
  if(arc){arch(x,38,w,165,ink);c.clip()}
  glass(x,38,w,164,(i+j)%4);
  if(i===0||(i===3&&!classic)){
   for(const s of [-1,1]){
    const u=128+s*w*.5;
    poly('#fff5dfa6',u,38,u-s*w*.34,38,u-s*14,139,u-s*21,202,u,202);
    rect(u-(s>0?16:0),138,16,5,'#c0925f')
   }
  }else if(classic&&i===3){
   rect(x+1,38,32,164,'#fff2d486');rect(x+5,38,6,164,'#fffef875')
  }
  const frame=classic?'#ffebc5':'#eee6da';
  rect(125,38,6,164,frame);rect(x,99,w,6,frame);
  if(arc)fanlight(128,99,w/2,frame);
  if(classic){
   rect(x,152,w,3,'#fce5c7bc');
   if(i===2)blind(x,arc?105:38,w,arc?24:48)
  }else if(j===6)blind(x,38,w,[21,63,94,5][i]);
  else if(i===2)blind(x,38,w,48);
  c.restore();
  if(!classic&&j!==6){
   for(let k=0;k<2;k++){
    const closed=i===3&&(j===1||k===1);
    slats(closed?x+k*w/2:k?x+w+5:x-54,36,closed?w*.5:48,163,j===1)
   }
  }
  if(classic){
   for(let k of [-1,1]){
    const X=128+k*76;
    rect(X-6,arc?87:38,13,121,shade);rect(X-8,arc?87:38,8,121,marble);
    rect(X-13,arc?84:34,25,9,'#d9b48c')
   }
   if(arc)poly('#dbc4ab',115,19,141,19,136,42,120,42);
   else{rect(27,24,202,9,'#af8666');rect(20,18,216,9,'#fff6dd')}
  }
  poly('#5138393a',34,207,215,207,228,228,48,228);
  rect(39,201,181,18,'#ae9989');rect(34,198,181,10,'#fff9e6');
  if(j!==6&&j!==2){
   rect(42,149,172,5,ink);rect(42,186,172,4,ink);for(let n=43;n<216;n+=14)rect(n,152,3,47,ink);
   if(i===1||i===0&&j===0)flowers(59+i*62,183)
  }
  if(classic){rect(0,232,256,13,'#c7b5a3');rect(0,230,256,6,'#fffbea')}
 }

 // There are only eight commercial slots. Give each a distinct silhouette
 // at riding distance, with the smaller products inside the display case.
 const signs=['CAFFÈ','PIZZERIA','GELATERIA','EDICOLA','FRUTTA','ENOTECA','PANE','BOTTEGA'];
 const paints=['#114954','#ad3429','#317aa1','#202e40','#206e54','#772f48','#ac6a26','#223d5d'];
 function display(a){
  const cream='#fff3c9',red='#ec533d',gold='#ffd25a',wood='#99542e';
  const shelf=y=>{
   rect(0,y,124,7,'#cc8950');rect(0,y,124,2,'#ffdea4');rect(0,y+7,124,3,'#201e2999')
  };
  if(a===0){
   dot(64,186,51,7,cream);dot(64,185,40,4,'#d7bba2');
   dot(99,160,17,14,cream);dot(99,160,10,8,'#513424');
   poly(cream,24,142,99,142,87,183,40,183);
   dot(61,142,38,7,'#d8cbc1');dot(61,142,32,5,'#4e2c29');
   for(let x=45;x<=77;x+=16){
    line(x,125,x+5,117,4,'#fffadaad');line(x+5,117,x,108,4,'#fffadaad')
   }
   shelf(193)
  }else if(a===1){
   arch(7,95,110,111,'#ac6443');arch(15,102,94,105,'#563330');
   dot(62,157,42,42,'#ce7030');dot(62,156,37,37,'#ffcc6d');
   for(let n=0;n<6;n++){
    const u=n*PI/3;
    dot(62+24*cos(u),156+24*sin(u),7,7,red);
    dot(62+23*cos(u+.51),156+23*sin(u+.51),6,5,cream)
   }
   dot(56,158,5,10,'#41864a',-.71);dot(68,154,5,9,'#387440',.74);shelf(202)
  }else if(a===2){
   poly('#f7b264',33,137,89,137,61,195);
   poly('#ca723a',76,137,89,137,61,195);
   dot(43,135,18,18,'#ff7689');dot(78,135,18,18,'#9cc878');dot(60,114,19,19,cream);
   rect(0,194,124,23,'#c1dfe5');
   for(let i=0;i<4;i++)dot(17+30*i,202,13,7,[red,gold,cream,'#70b49e'][i]);
   rect(0,196,124,19,'#9cd4e655')
  }else if(a===3){
   for(let j=0;j<2;j++){
    const y=108+j*54;
    for(let i=0;i<3;i++){
     const x=6+38*i,t=[red,'#3485ae',gold][(i+j)%3];
     rect(x,y,34,41,'#f8eaca');rect(x,y,34,8,t);rect(x+3,y+11,16,19,t);
     for(let k=0;k<4;k++)rect(x+21,y+12+5*k,10,2,ink);
     rect(x+3,y+33,28,3,ink)
    }
    shelf(y+41)
   }
  }else if(a===4){
   for(let j=0;j<3;j++){
    const y=136+j*36;
    for(let k=0;k<10;k++){
     const x=10+k%5*23+(k<5?0:8),v=y-(k<5?21:8);
     dot(x,v+2,12,11,['#ce902b','#bd5f35','#bb392e'][j]);
     dot(x,v,11,9,[gold,'#ff923f',red][j]);
     if(k<5)dot(x+4,v-9,7,4,'#69a24a',-.4)
    }
    shelf(y)
   }
  }else if(a===5){
   for(let j=0;j<2;j++){
    const y=151+j*54;
    for(let i=0;i<5;i++){
     const x=8+i*23,b=i%2?'#234b36':'#2f1e2d';
     rect(x+5,y-42,6,16,b);rect(x+4,y-42,8,7,i%2?red:gold);
     dot(x+8,y-25,8,8,b);rect(x,y-25,16,25,b);rect(x+1,y-20,14,13,cream)
    }
    shelf(y)
   }
  }else if(a===6){
   for(let n=0;n<4;n++){
    const x=27+n*23;
    dot(x,143,12,43,'#c86c30',.28);dot(x-2,142,10,41,'#ffbe63',.28);
    for(let k=-1;k<=1;k++)line(x-6-k*5,146+k*17,x+5-k*5,138+k*17,4,cream)
   }
   rect(6,158,112,43,wood);
   for(let i=0;i<3;i++){
    const x=26+i*36;
    dot(x,185,20,13,'#e6903e');dot(x,181,14,4,'#ffdf95',-.41)
   }
   shelf(203)
  }else{
   dot(66,153,43,43,cream);dot(66,153,37,37,'#2688ac');dot(66,153,29,29,cream);
   dot(67,155,15,20,gold,.75);dot(78,139,6,11,'#3b9357',1.2);
   for(const x of [22,102]){
    dot(x,183,15,18,'#fff4d9');rect(x-9,158,18,16,cream);
    rect(x-12,156,24,7,'#267599');rect(x-14,178,28,8,'#229ea9')
   }
   shelf(201)
  }
 }
 function shopfront(a){
  const paint=paints[a],doorLeft=[1,3,4,6].includes(a);
  const x=doorLeft?33:161,u=doorLeft?99:33;
  rect(20,29,216,227,'#ab9581');rect(26,37,204,219,ink);
  rect(31,71,194,184,paint);
  glass(x,76,62,149,a%4);
  rect(x,106,62,119,'#1528357f');rect(x,105,62,6,paint);
  rect(x+6,115,50,106,'#15283538');
  rect(x+6,229,50,18,'#2d323977');rect(x+(doorLeft?51:7),153,5,36,brass);
  rect(x+17,127,28,16,'#f2dfbc');rect(x+22,133,18,4,paint);
  c.save();c.translate(u,0);
  glass(0,76,124,139,a%4);
  rect(0,77,124,141,dusk?'#71363aa8':'#1f2839ac');
  for(const k of [25,99]){
   rect(k-1,77,2,15,ink);dot(k,95,7,6,dusk?'#fffac2':'#ffd18a');
   poly(brass,k-10,94,k-3,86,k+3,86,k+10,94)
  }
  display(a);
  poly('#d6ffff20',0,138,39,80,74,80,0,190);
  rect(0,215,124,5,brass);rect(0,225,124,18,'#10252e4f');
  c.restore();
  const vintage=a===0||a===5||a===6
  if(vintage){
   rect(22,28,212,51,'#f8e9be');rect(22,73,212,5,paint);
   for(const n of [34,222])dot(n,50,5,5,paint);
   c.font='bold 30px Georgia, serif';c.fillStyle=paint
  }else if(a===2||a===4){
   rect(24,32,208,45,paint);dot(128,44,68,31,paint)
   rect(30,66,196,3,'#f6dfc9')
   c.font='italic bold 27px sans-serif';c.fillStyle='#fff9da'
  }else{
   rect(24,22,208,55,paint);rect(25,24,206,3,brass);rect(25,71,206,3,brass);
   c.font='900 25px sans-serif';c.fillStyle='#fffae3'
   for(const n of [37,219])dot(n,49,3,3,brass)
  }
  c.textAlign='center';c.fillText(signs[a],128,58,166)
 }

 function portal(a){
  const arc=a===9||a===11,A=arc?arch:rect;
  const wood=['#835033','#684536','#28534d','#844a32'][a-8];
  A(40,25,176,231,'#a48d7b');A(46,27,164,229,marble);A(55,36,146,220,'#2c3037');
  c.save();
  if(arc){arch(60,42,136,68,ink);c.clip()}
  glass(60,42,136,69,a%4);
  if(arc)fanlight(128,110,68,ink);
  else for(let j=1;j<5;j++)rect(59+j*27,41,4,70,ink);
  c.restore();
  for(let k=0;k<2;k++){
   const x=60+k*70;
   rect(x,115,66,141,wood);
   for(const [y,h] of [[122,73],[202,38]]){
    rect(x+7,y,52,h,'#fff2c25e');rect(x+7,y,50,h-3,'#211d279e');
    rect(x+12,y+5,41,h-11,wood)
   }
   rect(x+4,245,58,8,brass);
   dot(x+55-k*43,165,5,6,brass)
  }
  rect(212,143,17,29,'#5e4d44');rect(215,146,11,7,brass);
  for(let i=0;i<3;i++)rect(216,157+i*4,9,2,shade);
  if(arc)poly('#dac6af',115,21,141,21,137,47,119,47);
  else{rect(37,21,182,12,marble);rect(37,33,182,5,shade)}
 }
 function arcade(a){
  const arc=a===14,A=arc?arch:rect;
  A(20,24,216,232,'#bfaa94');A(26,27,204,229,marble);A(34,38,188,218,ink);
  c.save();
  if(arc){arch(39,44,178,89,ink);c.clip()}
  glass(39,44,178,90,2);
  if(arc)fanlight(128,133,89,ink);
  else for(let n=1;n<4;n++)rect(37+n*45,42,5,93,ink);
  c.restore();
  rect(35,134,186,7,'#edd7b8');
  for(let k=0;k<3;k++){
   const x=43+k*58;
   glass(x,145,54,103,k);rect(x,193,54,4,'#ccad83');
   rect(x,220,54,26,'#2e3746b0');rect(x+4,224,46,3,'#d7c1a08f')
  }
  if(arc)poly('#d9c0a3',114,19,142,19,138,48,118,48)
 }
 const plaster=gradient(0,256,'#e1d4c7',marble,'#f7efdf');
 for(let j=0;j<(shop?4:8);j++)for(let i=0;i<4;i++){
  c.save();c.translate(i*256,j*256);
  c.beginPath();c.rect(0,0,256,256);c.clip();
  const a=i+4*j;
  if(!shop){
   rect(0,0,256,256,plaster);
   if(j===2||j===3||j===6)ashlar(28,'#b49d8075');
   rect(0,0,256,18,shade);rect(0,0,256,7,marble);
   if(j===4||j===5)apartment(i,j);
   else if(j===7){
    rect(0,25,256,74,'#b6ad9e');
    for(let n=0;n<4;n++){
     glass(64*n+2,29,60,62,(n+i)%3);
     rect(64*n,29,4,64,ink);rect(64*n,55,64,3,ink)
    }
    for(let n=0;n<256;n+=16)rect(n,104,4,152,'#cec9be');
    rect(0,225,256,31,shade)
   }else windowBay(i,j)
  }else{
   rect(0,0,256,256,'#ede3d2');ashlar(26,'#b0998080');
   rect(0,0,256,19,'#af9c8b');rect(0,217,256,39,'#b4a495');
   if(a<8)shopfront(a);
   else if(a<12)portal(a);
   else if(a<14){
    rect(22,39,212,217,'#5d6368');
    for(let k=47;k<255;k+=10)rect(26,k,204,8,a===12?'#bbc2bc':'#919aa8');
    rect(26,47,204,28,'#34414c36');
    for(let n=0;n<5;n++)rect(43+35*n,89,29,6,'#465460');
    rect(111,213,34,6,ink);rect(26,243,204,13,'#52595e')
   }else arcade(a)
  }
  c.restore()
 }
 if(material){material.map.needsUpdate=true;return material}
 return new T.MeshLambertMaterial({vertexColors:true,map:texture(c,true),side:T.DoubleSide})
}
export function sky(dusk=false){
 const c=tela(2048,768),g=c.createLinearGradient(0,0,0,403),R=rng(453);
 g.addColorStop(0,dusk?'#282752':'#195eb2');
 g.addColorStop(.51,dusk?'#59498e':'#2a9ae0');
 g.addColorStop(.74,dusk?'#c35d88':'#65c6f4');
 g.addColorStop(.88,dusk?'#ff9569':'#a0dbf5');
 g.addColorStop(1,dusk?'#ffda9d':'#dceff5');
 c.fillStyle=g;c.fillRect(0,0,2048,768);
 // One panorama, oriented west-southwest toward the gulf.
 const sx=220,sy=dusk?331:119;
 let glow=c.createRadialGradient(sx,sy,7,sx,sy,149);
 glow.addColorStop(0,'#ffffe4');glow.addColorStop(.18,'#ffecaca8');glow.addColorStop(1,'#ffda8500');
 c.fillStyle=glow;c.fillRect(sx-154,sy-154,308,308);
 c.fillStyle='#fffee2';c.beginPath();c.arc(sx,sy,dusk?13:9,0,2*PI);c.fill();
 for(let i=0;i<34;i++){
  const x=75+R()*1898,y=136+R()*229,a=.33+R()*.74;
  c.save();c.translate(x,y);c.scale(a,a*(.34+R()*.38));
  for(let j=0;j<12;j++){
   const dx=R()*98-49,k=1-Math.abs(dx)/55,h=(8+R()*18)*k;
   c.beginPath();c.ellipse(dx,-.72*h,17+R()*15,h,0,0,2*PI);
   c.fillStyle=dusk?'#ffe4b52d':'#fffcf340';c.fill()
  }c.restore()
 }
 const t=texture(c);t.wrapS=T.RepeatWrapping;return t
}
export function palm(b,x,y,z,h,rand,detailed=true){
 const a=rand()*.65-.32,tx=x+a,tz=z+a*.6;
 b.pole(x,y-.25,z,.235,h+.25,0x966746,.15,tx,tz);
 if(detailed){
  for(let j=0;j<6;j++)b.pole(x+a*j/6,y+h*j/6,z+a*j/10,.24-j*.013,.10,0x77523e,.24-j*.013);
  b.ball(tx,y+h-.3,tz,.45,.67,.46,0x916238);
 }
 for(let i=0;i<(detailed?14:10);i++){
  let t=i*2.4,a=cos(t),e=sin(t),l=1.6+rand()*1.7,f=i<5?1.1:i<10?.53:.06,
  col=[0x239053,0x458c3d,0x77ae3e,0x277746,0x328545,0x97bd3c,0x326940][i%7],
  p=[tx,y+h,tz],m=[tx+a*l*.54,y+h+f*1.35+.24,tz+e*l*.54],q=[tx+a*l,y+h+f*2-1.08,tz+e*l];
  for(let s of [-1,1]){
   let w=[m[0]-e*.38*s,m[1]-.17,m[2]+a*.38*s];b.tri(p,m,w,col);b.tri(w,m,q,col);
   if(detailed&&i%2===0)for(let j of [.28,.58,.76]){
    let k=j+.23,pt=(t,d)=>[tx+a*l*t-e*d*s,y+h+f*t*2+Math.sin(t*PI)*.74-t*t*1.1-.29*d,tz+e*l*t+a*d*s];
    b.tri(pt(j,0),pt(k,0),pt(k+.02,.46-j*.16),col)
   }
  }
 }
}
export class Part extends Batch {
 oval(x,y,z,rx,ry,rz,col,n=8){
  this.loft(x,y,z,[
   [-ry,.1*rx,.1*rz],[-.65*ry,rx*.78,rz*.78],[0,rx,rz],
   [.65*ry,rx*.78,rz*.78],[ry,.1*rx,.1*rz]
  ],col,n)
 }
 loft(x,y,z,rows,col,n=8){
  let prev;
  for(const [h,a,b] of rows){
   const next=[];
   for(let j=0;j<n;j++){
    const theta=2*PI*j/n;next.push([x+a*cos(theta),y+h,z+b*sin(theta)])
   }
   if(prev)for(let j=0;j<n;j++){
    let k=(j+1)%n;this.quad(prev[j],next[j],next[k],prev[k],col)
   }
   prev=next
  }
 }
}
export function boat(b,x,y,z,s=1){
 b.box(x,y,z,s*2.6,.6*s,6*s,0xf4efe7);b.box(x,y+.5*s,z,s*2.35,.17*s,6.1*s,0x245276);
 b.pole(x,y,z,.06,8*s,0xffe7c9);
 b.tri([x,y+s,z],[x,y+8*s,z],[x+s*1.4,y+s,z+3.1*s],0xfffcf1);
 b.tri([x,y+1.3*s,z-.36],[x,y+7*s,z-.25],[x-s,y+s,z-2.6*s],0xffeabe)
}
