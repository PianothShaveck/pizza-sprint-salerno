import * as T from './three.module.js'
import {Batch,tela,texture} from './forme.js'
import {sin,cos,hypot,PI} from './corsa.js'

// Original festival panels, inspired by the winter illuminations along
// Salerno's shopping streets. All the tiny bulbs are drawn once on an atlas.
function panel(){
 const c=tela(768,512);
 const bulb=(x,y,r,color)=>{
  const a=c.createRadialGradient(x,y,0,x,y,5*r);
  a.addColorStop(0,'#fffde0');a.addColorStop(.21,color);a.addColorStop(.27,color+'7f');a.addColorStop(1,color+'00');
  c.fillStyle=a;c.fillRect(x-5*r,y-5*r,10*r,10*r)
 };
 const strand=(path,n,color,r=2.8)=>{
  c.strokeStyle=color+'7a';c.lineWidth=1.6;c.beginPath();
  for(let i=0;i<=n;i++){
   const [x,y]=path(i/n);
   if(i)c.lineTo(x,y);else c.moveTo(x,y);
   bulb(x,y,r,color)
  }
  c.stroke()
 };
 const gold='#ffbe49',blue='#4ae8fc',white='#fff7d1';
 function star(x,y,r,col){
  const point=i=>{
   const a=PI*i/5-PI/2,s=i%2?r*.41:r;
   return [x+s*cos(a),y+s*sin(a)]
  };
  for(let i=0;i<10;i++){
   const a=point(i),b=point(i+1);
   strand(t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])],Math.ceil(r/12),col,3)
  }
 }
 for(let row=0;row<2;row++){
  c.save();c.translate(0,row*256);
  for(let s of [-1,1]){
   for(let j=0;j<2;j++){
    strand(t=>[384+s*(81+296*t),121+j*21+sin(t*PI)*64-t*72],41,j?gold:white,2.4)
   }
   for(let j=0;j<3;j++){
    const x=384+s*(139+j*92),h=19+j*9;
    strand(t=>[x,10+42*t],7,gold,2.25);star(x,53+h,h,row?gold:blue)
   }
  }
  strand(t=>[384+89*cos(t*PI*2),123+89*sin(t*PI*2)],74,row?gold:blue,2.5);
  if(row){
   // Rosette of eight gilded petals.
   for(let j=0;j<8;j++){
    const a=PI*j/4;
    strand(t=>{
     const r=39-33*cos(t*PI*2),s=16*sin(t*PI*2);
     return [384+r*cos(a)-s*sin(a),123+r*sin(a)+s*cos(a)]
    },20,j%2?gold:white,2.84)
   }
  }else{
   star(384,126,69,gold);star(384,126,44,white);
  }
  c.restore()
 }
 return texture(c)
}
function halo(){
 const c=tela(96);let g=c.createRadialGradient(48,48,1,48,48,47);
 g.addColorStop(0,'#fffbd7f0');g.addColorStop(.21,'#ffd978b0');g.addColorStop(.53,'#ffb94948');g.addColorStop(1,'#ff9b2b00');
 c.fillStyle=g;c.fillRect(0,0,96,96);return texture(c)
}
export class Illuminations{
 constructor(roads,cell,Y){
  this.Y=Y;
  const streets=new Set(['Lungomare Trieste','Via Roma','Corso Vittorio Emanuele','Via dei Mercanti','Corso Giuseppe Garibaldi']);
  const spaced=[];
  for(const [name,w,,,p] of roads){
   if(!streets.has(name))continue;
   const prom=name==='Lungomare Trieste',gap=prom?57:34;
   let next=prom?33:17;
   for(let i=2;i<p.length;i+=2){
    const x0=p[i-2],z0=p[i-1],dx=p[i]-x0,dz=p[i+1]-z0,len=hypot(dx,dz);
    if(len<.01)continue;
    for(;next<len;next+=gap){
     const x=x0+dx*next/len,z=z0+dz*next/len;
     if(spaced.some(q=>(q.x-x)**2+(q.z-z)**2<24**2))continue;
     spaced.push({x,z});
     const tile=cell(x,z);(tile.panels??=[]).push([x,z,-dz/len,dx/len,w+1.6,prom?0:1])
    }
    next-=len
   }
  }
  const material=()=>new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,visible:false,forceSinglePass:true});
  this.lights=material();this.stars=material()
 }
 light(on){
  if(on&&!this.lights.map){
   this.lights.map=halo();this.stars.map=panel()
  }
  this.lights.visible=this.stars.visible=on
 }
 add(group,t){
  if(t.panels){
   const b=new Batch();
   for(const [x,z,nx,nz,w,row] of t.panels){
    const y=this.Y(x,z)+4.82,h=w*.31;
    const p=(s,v)=>[x+s*nx*w,y+v,z+s*nz*w];
    b.quad(p(-.5,0),p(.5,0),p(.5,h),p(-.5,h),0xffffff,1,.496,0,.502-row*.5);
   }
   group.add(b.mesh(this.stars))
  }
  const b=new Batch();
  for(const [x,z,a,type,side] of t.deco){
   if(type!==10&&type!==3)continue;
   const classic=type===10||x<770&&x>-650&&z>-1090&&z<-430;
   const y=this.Y(x,z)+(classic?4.3:5.86);
   const X=classic?x:x+sin(a)*side*1.33,Z=classic?z:z-cos(a)*side*1.33;
   const p=(u,v)=>[X-u*sin(a),y+v,Z+u*cos(a)];
   const l=classic?2.16:1.55;
   b.quad(p(-l,-l),p(l,-l),p(l,l),p(-l,l),0xffffff,1)
  }
  if(b.p.length)group.add(b.mesh(this.lights))
 }
}
