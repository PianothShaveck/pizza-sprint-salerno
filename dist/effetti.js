import {inBay} from './sosta.js'
import {preciseStop} from './specialita.js'
import {STOP_RADIUS} from './ordini.js'
import * as T from './three.module.js'
import {clamp,cos,sin,rng} from './corsa.js'

// A single, preallocated mesh for all short-lived effects. Vertex colour
// and alpha also work in the software renderer, without sprite textures.
class Stream{
 constructor(scene,count){
  const g=this.geometry=new T.BufferGeometry();
  this.pos=new T.BufferAttribute(new Float32Array(count*12),3);
  this.rgba=new T.BufferAttribute(new Float32Array(count*16),4);
  this.pos.setUsage(T.DynamicDrawUsage);this.rgba.setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',this.pos);g.setAttribute('color',this.rgba);
  const index=[];
  for(let i=0;i<count*4;i+=4)index.push(i,i+1,i+2,i+2,i+3,i);
  g.setIndex(index);
  const material=new T.MeshBasicMaterial({transparent:true,vertexColors:true,
   side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  material.forceSinglePass=true;
  this.mesh=new T.Mesh(g,material);this.mesh.frustumCulled=false;
  scene.add(this.mesh);this.reset()
 }
 reset(){this.index=0}
 point(x,y,z,c,a){
  const i=this.index++;
  this.pos.setXYZ(i,x,y,z);this.rgba.setXYZW(i,c.r,c.g,c.b,a)
 }
 flush(){
  this.mesh.visible=this.index>0;
  if(!this.index)return;
  this.geometry.setDrawRange(0,this.index*1.5);
  this.pos.needsUpdate=this.rgba.needsUpdate=true
 }
}

const mint=new T.Color(0x33ffa1);
const warm=new T.Color(0xffedb5),red=new T.Color(0xff5942),cyan=new T.Color(0x3cfff0),
 light=new T.Color(0xc9fffe),gold=new T.Color(0xffc638),ink=new T.Color(0x093953),
 sand=new T.Color(0xe4c49b),smoke=new T.Color(0xe2e7ec);
export class Effects{
 constructor(stage,config){
  this.stage=stage;this.config=config;
  this.particles=Array.from({length:stage.cpu?15:44},()=>({age:0}));
  this.stream=new Stream(stage.scene,this.particles.length+105);
  this.random=rng(276);this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  this.reset()
 }
 reset(){
  this.cursor=0;this.next=0;
  for(const p of this.particles)p.life=0
 }
 burst(kind){
  if(this.reduced)return;
  const r=this.stage.r,rand=this.random;
  const dust=kind==='buca',reward=['yield','pass','dodge','curve','bonus','turbo'].includes(kind);
  const count=reward?10:dust?12:17;
  for(let i=0;i<count;i++){
   const p=this.particles[this.cursor++%this.particles.length];
   const side=rand()<.5?1:-1;
   p.life=(reward?.32:.24)+rand()*.28;p.age=0;
   p.x=r.x+side*.31*cos(r.heading);p.z=r.z+side*.31*sin(r.heading);
   p.y=r.y+(reward?.69:.11);
   const v=side*(1.9+rand()*3.2);
   p.vx=v*cos(r.heading)+r.v*.47*sin(r.heading);p.vz=v*sin(r.heading)-r.v*.47*cos(r.heading);
   p.vy=(dust?1.4:2.6)+rand()*2.2;
   p.color=reward?(kind==='turbo'||i%2?cyan:gold):dust?sand:i%3?warm:red;
   p.size=dust?.135:.057;p.gravity=reward?7.5:15
  }
 }
 emitTrail(r,boost){
  const p=this.particles[this.cursor++%this.particles.length],rand=this.random;
  const dx=sin(r.heading),dz=-cos(r.heading),side=(rand()-.5)*.24;
  p.age=0;p.life=boost?.16+rand()*.13:.24+rand()*.19;
  p.x=r.x-dx*.89-side*dz;p.z=r.z-dz*.89+side*dx;p.y=r.y+(boost?.27:.08);
  p.vx=dx*r.v*.23-dz*side*6;p.vz=dz*r.v*.23+dx*side*6;
  p.vy=rand()*.72+.16;p.gravity=0;p.color=boost?(rand()>.42?cyan:light):
   Math.abs(r.corner?.loaded||0)>=.082&&!r.corner.node?gold:smoke;
  p.size=boost?.076:.117
 }
 update(dt,home,braking){
  const {stage,stream:b}=this,r=stage.r;
  b.reset();
  if(home||r.hold||r.encounter){this.reset();b.flush();return}
  const dx=sin(r.heading),dz=-cos(r.heading);
  if(!this.reduced){
   const boost=(r.boost>0||r.pulling)&&r.v>5;
   if(boost||braking&&r.v>9){
    this.next-=dt;
    if(this.next<=0){this.emitTrail(r,boost);this.next=stage.cpu?.07:boost?.021:.038}
   }
   for(const p of this.particles){
    if(p.age>=p.life)continue;
    p.age+=dt;p.x+=p.vx*dt;p.z+=p.vz*dt;
    p.vy-=p.gravity*dt;p.y+=p.vy*dt;
    const alpha=clamp(1-p.age/p.life,0,1),size=p.size*(p.color===smoke?1.9-alpha:alpha);
    const x=-dz*size,z=dx*size,c=p.color,a=c===smoke?alpha*.43:alpha;
    b.point(p.x-x,p.y,p.z-z,c,a);b.point(p.x,p.y+size*1.45,p.z,c,a);
    b.point(p.x+x,p.y,p.z+z,c,a);b.point(p.x,p.y-size*1.45,p.z,c,a)
   }
  }
  const ground=(d,side,c,opacity)=>{
   const x=r.x+dx*d-dz*side,z=r.z+dz*d+dx*side;
   b.point(x,stage.Y(x,z)+.041,z,c,opacity)
  };
  // Broken streams tighten behind a moving vehicle. Only indicate a
  // passing side after checking the actual free gap in both directions.
  if(r.draftCar&&r.draft>0&&!this.reduced){
   const f=r.draftCar,limit=Math.min(19,r.draftGap);
   const shift=(f.z-r.z)*dx-(f.x-r.x)*dz;
   const shade=r.draft===1?gold:cyan,opacity=.39+.53*r.draft;
   for(const s of [-1,1])for(let i=0;i<5;i++){
    const u=((i*.2+1-(stage.t*.79)%1)%1),d=limit*(1-u),p=d/limit;
    const edge=s*(.38+.5*u+f.width*.7)+shift*p;
    ground(d,edge,shade,.03);
    ground(d,edge+.07*s,shade,.03);
    ground(d+limit*.116,edge-.025*s,shade,opacity);
    ground(d+limit*.116,edge-.112*s,shade,opacity)
   }
  }
  if(stage.dusk||braking){
   for(const dir of [-1,1]){
    if(dir===1&&!stage.dusk)continue;
    const c=dir>0?warm:red,alpha=dir>0?.29:braking?.44:.14;
    const steps=dir>0?6:2;
    for(let i=0;i<steps;i++){
     const d=.65+i*(dir>0?1.7:.67),d2=d+(dir>0?1.7:.67);
     const width=dir>0?.34:.27;
     for(const side of [-1,1]){
      ground(d*dir,0,c,(1-i/steps)*alpha);
      ground(d2*dir,0,c,(1-(i+1)/steps)*alpha);
      ground(d2*dir,side*d2*width,c,0);
      ground(d*dir,side*d*width,c,0)
     }
    }
   }
  }
  // Project the braking point onto the same rectangle used for payment.
  // Four green corners pin the target to the road, even when GPS is off.
  if(r.goal&&r.range<53){
   const bay=r.bay,d=r.brakingDistance;
   const projected={x:r.x+dx*d,z:r.z+dz*d};
   const parked=bay&&inBay(projected,bay);
   const target=preciseStop(r)||STOP_RADIUS;
   const remaining=(r.goal.x-projected.x)*dx+(r.goal.z-projected.z)*dz;
   // A narrow tyre mark shows where a full brake now would end.
   // Hide it on sharp turns, where a straight-line forecast misleads.
   if(d>2.3&&Math.abs(r.steer)<.43&&remaining>=-target-4&&remaining<target+11){
    const hits=Math.hypot(projected.x-r.goal.x,projected.z-r.goal.z)<=target;
    const c=parked||hits?mint:remaining<0?red:gold;
    const asphalt=r.net.streetAt(projected.x,projected.z).some(e=>{
     const x=projected.x-e.a.x,z=projected.z-e.a.z;
     const s=clamp(x*e.dx+z*e.dz,0,e.l);
     return Math.hypot(x-s*e.dx,z-s*e.dz)<e.w/2-.45
    });
    if(asphalt)for(const outline of [true,false]){
     const w=outline?.76:.67,half=outline?.23:.14,col=outline?ink:c;
     ground(d-half,-w,col,.95);ground(d-half,w,col,.95);
     ground(d+half,w,col,.95);ground(d+half,-w,col,.95)
    }
   }
   if(parked){
    const corner=(u,v)=>{
     const x=bay.x+bay.dx*u-bay.dz*v,z=bay.z+bay.dz*u+bay.dx*v;
     b.point(x,stage.Y(x,z)+.081,z,mint,1)
    };
    for(const a of [-1,1])for(const s of [-1,1]){
     const u=a*bay.half,v=s*bay.width;
     const inner=u-a*Math.min(1.38,bay.half),width=v-s*Math.min(.68,bay.width);
     corner(u,v);corner(inner,v);corner(inner,v-s*.23);corner(u,v-s*.23);
     corner(u,v);corner(u,width);corner(u-a*.23,width);corner(u-a*.23,v)
    }
   }
  }
  // Paint a return only on the last piece of a blind street. Unlike
  // a barrier it doesn't cover a junction or obscure the waterfront.
  const limit=r.boundary;
  if(limit?.dead&&!limit.turning&&limit.m>1&&limit.m<52&&limit.exit.l>5.8&&(!r.goal||r.range>25)){
   const e=limit.exit,side=limit.side;
   const opacity=clamp(Math.min((52-limit.m)/10,(limit.m-1)/2),0,1);
   const dot=(u,v,c)=>{
    const x=e.a.x+e.dx*u-e.dz*v*side,z=e.a.z+e.dz*u+e.dx*v*side;
    b.point(x,stage.Y(x,z)+.085,z,c,opacity)
   };
   for(const outline of [true,false]){
    const c=outline?ink:gold,width=outline?.25:.14;
    const arc=(a,w)=>dot(2.2-1.6*sin(a)*w,cos(a)*w,c);
    for(let i=0;i<10;i++){
     const a=i*Math.PI/10,n=(i+1)*Math.PI/10;
     arc(a,.83+width);arc(n,.83+width);arc(n,.83-width);arc(a,.83-width)
    }
    for(const k of [-1,1]){
     const l=.83*k;
     dot(2.2,l-width,c);dot(2.2,l+width,c);dot(4.5,l+width,c);dot(4.5,l-width,c)
    }
    const w=outline?.76:.53;
    dot(outline?5.76:5.48,-.83,c);dot(4.04,-.83+w,c);dot(4.04,-.83-w,c);dot(4.04,-.83-w,c)
   }
  }
  // The stopwatch is optional and its line is independent of the GPS.
  // Anyone approaching along the other legal lane can finish there too.
  if(r.free&&r.waypoint?.finish&&r.left<100){
   const {x,z,e}=r.waypoint;
   const flag=(u,v,c)=>{
    const X=x+e.dx*u-e.dz*v,Z=z+e.dz*u+e.dx*v;
    b.point(X,stage.Y(X,Z)+.088,Z,c,.98)
   };
   const n=Math.min(14,Math.max(6,Math.round(e.w/.75))),w=e.w/n;
   for(let j=0;j<n;j++)for(let row=0;row<2;row++){
    const u=(row-1)*w,v=(j-n/2)*w,c=(j+row)%2?ink:light;
    flag(u,v,c);flag(u+w,v,c);flag(u+w,v+w,c);flag(u,v+w,c)
   }
  }
  const turn=r.instr;
  // A short mark at the chosen junction only. It has no physical effect,
  // never fills an entire street and disappears with the GPS switch.
  if((r.free?this.config.tourGuide:this.config.guide)&&(r.goal||r.waypoint)&&turn&&turn.m<51&&
     turn.m<r.left-10&&Math.abs(turn.angle)>.48&&Math.abs(turn.angle)<2.57){
   const exit=r.route.find(e=>e.a===turn.node);
   if(exit){
    const plot=(along,side,c,a)=>{
     const x=exit.a.x+exit.dx*along-exit.dz*side,z=exit.a.z+exit.dz*along+exit.dx*side;
     b.point(x,stage.Y(x,z)+.085,z,c,a)
    };
    for(let i=0;i<2;i++){
     const base=1.1+i*2.35;if(base>exit.l)break;
     const opacity=clamp((51-turn.m)*.13,0,1);
     for(const outline of [true,false]){
      const extent=Math.min(1.45,exit.w*.32)+(outline?.1:0);
      const color=outline?ink:cyan;
      for(const sign of [-1,1]){
       const front=base+1.5+(outline?.12:0),tail=front-(outline?1.01:.68);
       plot(front,0,color,opacity);plot(front-1.08,extent*sign,color,opacity);
       plot(tail-1.08,extent*sign,color,opacity);plot(tail,0,color,opacity)
      }
     }
    }
   }
  }
  b.flush()
 }
}
