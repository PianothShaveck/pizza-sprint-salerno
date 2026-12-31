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
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
 const arch=(x,y,w,h,t)=>{
  c.beginPath();c.arc(x+w/2,y+w/2,w/2,PI,PI*2);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath();c.fillStyle=t;c.fill()
 };
 const glass=(x,y,w,h,k)=>{
  let gradient=c.createLinearGradient(0,y,0,y+h);
  const lit=dusk&&(shop||k%3===1);
  gradient.addColorStop(0,lit?'#ffcd72':dusk?'#835773':['#76a3b8','#8ca7b2','#548496','#99bbca'][k%4]);
  gradient.addColorStop(.38,lit?'#fff5b4':dusk?'#423e66':'#4e707e');gradient.addColorStop(1,lit?'#ed8441':'#243444');
  rect(x,y,w,h,gradient);
  rect(x+2,y+2,w-4,h*.12,'#10263266');
  rect(x+w*.16,y,3,h,'#cee5e84f');rect(x+w*.72,y,w*.2,h,'#effbdd21');
  if(k===1||k===4)rect(x+5,y+h*.54,w-10,h*.43,'#ffb86961');
 };
 const flowers=(x,y)=>{
  rect(x+5,y,50,14,'#923c24');rect(x+2,y,56,4,'#e97652');
  for(let n=0;n<28;n++)rect(x+R()*55,y-R()*16-2,7,9,n<17?['#224e41','#438750'][n%2]:n%3?'#fb3255':'#ffb78f')
 };
 const slats=(x,y,w,h,k)=>{
  rect(x+4,y+4,w+2,h+2,'#26243366');rect(x,y,w,h,k?'#653c32':'#163c40');
  rect(x+4,y+4,w-8,h-8,k?'#834732':'#265652');
  for(let i=8;i<h-8;i+=6)rect(x+6,y+i,w-12,3,k?'#b76645':'#417769')
 };
 for(let j=0;j<(shop?4:8);j++)for(let i=0;i<4;i++){
  c.save();c.translate(i*256,j*256);
  const a=i+4*j,marble='#fffaf0',shade='#c6b7a8',ink='#213b47';
  rect(0,0,256,256,marble);
  if(!shop){
   const classic=j===2||j===3,modern=j===4||j===5;
   if(classic||j===6)for(let y=0;y<255;y+=23){
    rect(0,y,256,2,'#d7c6b4');for(let x=y%2?0:47;x<256;x+=94)rect(x,y,1,23,'#d6ccc0')
   }
   rect(0,0,256,modern?39:19,shade);rect(0,0,256,modern?18:7,marble);
   if(modern){
    rect(12,21,234,184,'#918f8e');rect(14,28,228,173,ink);
    for(let n=0;n<4;n++){
     let x=18+56*n;glass(x,34,52,153,(n*2+i)%4);
     let h=(n<2?(i+j)%3:i%2)*37+10;
     rect(x,33,52,h,'#f1e3d6');for(let k=35;k<33+h;k+=5)rect(x,k,52,2,'#b1aa9f')
    }
    rect(0,144,256,8,'#243e45');rect(0,152,256,55,j===5?'#71aebbaf':'#1f364362');
    for(let l=0;l<256;l+=j===5?64:13)rect(l,151,3,57,ink);
    if(i===2)flowers(128,179);if(i===0&&j===5)rect(17,145,78,56,'#ffae46');
    rect(0,205,256,24,marble);rect(0,228,256,27,'#87796f');rect(0,229,256,5,shade);
   }else if(j===7){
    rect(0,25,256,74,'#b6ad9e');
    for(let n=0;n<4;n++){glass(64*n+2,29,60,62,(n+i)%3);rect(64*n,29,3,64,ink)}
    for(let n=0;n<256;n+=12)rect(n,104,4,162,'#cec9be');
    rect(0,225,256,29,shade)
   }else{
    const arc=j===3,A=arc?arch:rect,w=j===1?98:115,x=128-w*.5;
    A(x-9,31,w+28,192,'#b49e8c');A(x-14,24,w+28,192,marble);A(x-6,32,w+12,177,ink);
    c.save();A(x,38,w,165,ink);if(arc)c.clip();
    glass(x,38,w,164,(i+j)%4);
    rect(124,38,7,164,classic?'#ffebc5':'#eee6da');rect(x,103,w,5,shade);
    if(j===6||i===2&&!classic){
     rect(x,36,w,51,'#dfd0c0');for(let k=36;k<87;k+=5)rect(x,k,w,2,'#b9a390')
    }
    c.restore();
    if(!classic&&j!==6){
     const close=i===3&&j===1;
     for(let k=0;k<2;k++)slats(close?x+k*w/2:k?x+w+5:x-54,36,close?w*.5:48,163,j===1);
    }
    if(classic){
     for(let k of [-1,1]){
      const X=128+k*76;rect(X-6,arc?87:38,13,121,shade);rect(X-8,arc?87:38,8,121,marble);
      rect(X-13,arc?84:34,25,9,'#d9b48c');
     }
     if(j===2){rect(27,24,202,9,'#af8666');rect(20,18,216,9,'#fff6dd')}
    }
    rect(39,201,181,18,'#ae9989');rect(34,198,181,10,'#fff9e6');
    if(j!==6&&j!==2){
     rect(42,149,172,5,ink);rect(42,186,172,4,ink);for(let n=43;n<216;n+=13)rect(n,152,3,47,ink);
     if(i===1||i===0&&j===0)flowers(59+i*62,183)
    }
    if(classic){rect(0,232,256,13,'#c7b5a3');rect(0,230,256,6,'#fffbea')}
   }
  }else{
   rect(0,0,256,256,'#ede3d2');for(let k=0;k<256;k+=26){
    rect(0,k,256,3,'#c2af9e');for(let x=k%4?0:50;x<256;x+=101)rect(x,k,2,26,'#d6c5b0')
   }
   rect(0,0,256,19,'#af9c8b');rect(0,217,256,39,'#b4a495');
   if(a<8){
    const b=['#114954','#ad3429','#317aa1','#202e40','#206e54','#772f48','#ac6a26','#223d5d'][a];
    rect(21,33,214,220,'#ab9581');rect(27,45,202,212,ink);
    for(let n=0;n<3;n++){
     const x=34+n*64;glass(x,69,60,172,a%4);rect(x+3,145,54,93,'#142d39ab');
     if(n!==1)for(let k=0;k<2;k++){
      rect(x,161+k*38,60,6,'#d2af80');
      for(let m=0;m<5;m++)rect(x+m*11,142+k*39+R()*10,8,16,['#ffcd79','#ba7054','#91b8bd','#feecbc'][m%4])
     }else rect(x+49,163,4,26,'#ebb865')
    }
    rect(22,25,212,45,b);rect(23,26,210,3,'#e2cb92');rect(23,65,210,2,'#ffdc95');
    c.font='900 23px sans-serif';c.textAlign='center';c.fillStyle='#fff9dc';
    c.fillText(['C A F F È','PIZZERIA','GELATERIA','E D I C O L A','FRUTTA','E N O T E C A','P A N E','BOTTEGA'][a],128,55,200)
   }else if(a<12){
    const A=a===9||a===11?arch:rect;
    A(43,27,170,230,'#aa8e73');A(46,31,164,226,marble);A(57,42,142,214,'#312c30');
    for(let k=0;k<2;k++){
     const X=61+k*69;rect(X,106,65,148,a===10?'#214544':'#734536');rect(X+6,115,53,124,'#4a3129');
     rect(X+9,118,47,117,a===10?'#34605a':'#99593e');rect(X+13,123,39,99,'#4c292c77');rect(X+54-k*50,160,8,7,'#f1cc68');
    }
    rect(209,146,16,30,'#655447');rect(212,149,9,7,'#c7a450');A(73,51,110,49,'#496372')
   }else if(a<14){
    rect(22,39,212,218,'#5d6368');for(let k=47;k<255;k+=9)rect(26,k,204,7,a===12?'#bbc2bc':'#919aa8');
    rect(111,213,34,6,ink)
   }else{
    const A=a===14?arch:rect;A(20,24,216,255,'#bfaa94');A(26,27,204,247,marble);A(34,38,188,220,ink);
    for(let k=0;k<3;k++){
     const x=43+k*58;glass(x,130,54,121,k);rect(x,190,54,4,'#ccad83');
    }
    rect(36,122,184,6,'#edd7b8');
   }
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
