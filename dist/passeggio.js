import * as T from './three.module.js'
import {Part} from './forme.js'
import {PI,clamp,sin,cos,min,max,rng} from './corsa.js'

// Each neighbourhood tile owns one animated mesh. Limbs rotate about
// shoulders and hips without allocating a Scene node per moving part.
function walker(b,seed,supporter,curious){
 const top=supporter?(seed%3===0?0xffeed9:0x8e263c):[0xb83f41,0xf5ddb7,0x266691,0xffb538,0x16877c,0xed7139][seed%6];
 const pants=[0x304462,0x345975,0x534038,0x323340][(seed>>2)%4];
 const skin=[0xe9a577,0xaf6848,0xffbf89,0xe39764][(seed>>4)%4];
 const hair=[0x412b27,0x4c3025,0x211c23,0xa95c2e,0xeccd8d,0xcac1aa][(seed>>5)%6];
 const start=b.p.length;
 b.loft(0,0,0,[[.775,.177,.121],[.904,.193,.151],[1.056,.165,.134],[1.296,.205,.135],[1.37,.081,.084]],top,6);
 b.pole(0,1.34,0,.068,.12,skin,.062,0,0,5);
 if(supporter){
  b.pole(0,1.286,0,.165,.099,0x9c2841,.15);
  b.box(-.093,1.02,.148,.073,.32,.034,0x792136);
  for(let i=0;i<3;i++)b.box(-.093,1.04+i*.089,.165,.074,.025,.01,0xffecd4)
 }
 if(seed%3===1){
  b.box(0,1.004,-.163,.298,.283,.15,0x534233);
  b.box(0,1.183,-.174,.302,.093,.13,0xa95538);
  for(const s of [-1,1])b.box(.125*s,1.047,.113,.031,.253,.022,0x594239)
 }
 // Only a few walkers turn to look. Keep hair, cap and eyes contiguous
 // so their yaw can change in the existing vertex pass, without a mesh.
 const neck=b.p.length;
 b.loft(0,1.4,0,[[0,.049,.045],[.07,.113,.126],[.18,.118,.123],[.263,.084,.093]],skin,7);
 b.loft(0,1.4,-.014,[[.16,.128,.145],[.239,.132,.138],[.305,.084,.085],[.324,0,0]],hair,7);
 if(seed%3===0)b.pole(0,1.348,-.079,.115,.251,hair,.106,0,-.071,7);
 if(seed%4===0)b.box(0,1.557,.116,.229,.027,.194,top);
 for(const s of [-1,1])b.box(.05*s,1.51,.115,.021,.027,.016,0x34252a);
 const parts=curious?[[start,neck,0,0],[neck,b.p.length,0,0,true]]:[[start,b.p.length,0,0]];
 for(const s of [-1,1]){
  let base=b.p.length;
  b.pole(.194*s,1.29,0,.073,-.269,top,.061,.231*s,.015,6);
  b.pole(.231*s,1.027,.015,.057,-.26,skin,.043,.245*s,.088,6);
  b.ball(.245*s,.756,.088,.061,.079,.065,skin,5);
  parts.push([base,b.p.length,1.284,-s*.85]);base=b.p.length;
  b.pole(.087*s,.82,0,.089,-.387,pants,.076,.106*s,.035,6);
  b.pole(.106*s,.44,.035,.075,-.354,pants,.055,.107*s,0,6);
  b.box(.107*s,.024,.044,.133,.091,.249,0xfff1d5);
  parts.push([base,b.p.length,.806,s])
 }
 return parts
}
function walkLength(x,z,dx,dz,t,city,nearWay){
 let maxD=city.clearance(x,z,dx,dz,4.52)-.52;
 for(const [a,b,,type] of t.deco){
  const u=a-x,v=b-z;
  const along=u*dx+v*dz;
  const gap=type===4||type===6||type===9||type===11?1.92:.83;
  if(along>0&&Math.abs(u*dz-v*dx)<gap)maxD=min(maxD,along-gap)
 }
 let len=0;
 for(let d=.6;d<=maxD;d+=.6){
  if(nearWay(x+dx*d,z+dz*d,t.roads)[0]<.53)break;
  len=d
 }
 return len
}
export class Pedestrians{
 constructor(t,city,nearWay){
  const b=new Part(),people=this.people=[];
  this.Y=city.Y;this.cpu=city.cpu;this.next=0;
  for(const [x,z,a,type,side,seed] of t.deco){
   if(type!==5)continue;
   const dx=cos(a),dz=sin(a),R=rng(seed);
   const lo=walkLength(x,z,-dx,-dz,t,city,nearWay),hi=walkLength(x,z,dx,dz,t,city,nearWay);
   const radius=(lo+hi)*.5,curious=(seed>>9&3)===0;
   people.push({x,z,dx,dz,a,seed,curious,parts:walker(b,seed,side===7,curious),radius:radius>1?radius:0,
    mid:radius>1?(hi-lo)*.5:0,speed:.86+R()*.54,scale:.91+R()*.18})
  }
  this.mesh=b.mesh();
  const {position,normal}=this.mesh.geometry.attributes;
  this.p=position.array.slice();this.n=normal.array.slice();
  position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
  this.animate(0,null);
  this.mesh.geometry.computeBoundingSphere();this.mesh.geometry.boundingSphere.radius+=9
 }
 animate(t,r,focus=null,cameraYaw=0,reduced=false){
  if(t<this.next&&this.closeUp===!!focus&&this.reduced===reduced)return;
  this.reduced=reduced;
  this.closeUp=!!focus;
  this.next=t+(this.cpu?.067:.036);
  const {position,normal}=this.mesh.geometry.attributes;
  const p=position.array,n=normal.array,P=this.p,N=this.n;
  let moved=false;
  for(const q of this.people){
   if(r&&(q.x-r.x)**2+(q.z-r.z)**2>(this.cpu?38:63)**2)continue;
   const phase=q.seed+t*q.speed/max(.9,q.radius);
   const offset=q.mid+q.radius*sin(phase);
   const dir=clamp(cos(phase)*5,-1,1);
   const step=q.radius?sin(offset*4.85+q.seed)*.38*Math.abs(cos(phase)):0;
   const yaw=q.radius?PI/2-q.a+PI*(.5-.5*dir):PI-q.a+.16*sin(phase);
   const S=sin(yaw),C=cos(yaw),k=q.scale;
   const X=q.x+offset*q.dx,Z=q.z+offset*q.dz;
   let Y=this.Y(X,Z)-step*step*.272+.003*sin(t*3+q.seed);
   if(focus){
    const dx=X-focus.x,dz=Z-focus.z;
    if(dx*dx+dz*dz<121&&Math.abs(dx*cos(cameraYaw)+dz*sin(cameraYaw))<1.53)Y-=32
   }
   let turn=0;
   if(!focus&&!reduced&&q.curious&&r?.v>.4){
    const dx=r.x-X,dz=r.z-Z,d2=dx*dx+dz*dz;
    if(d2<144){
     const front=dx*S+dz*C,side=dx*C-dz*S;
     turn=clamp(side*.24,-.88,.88)*clamp((front+2.6)/4.3,0,1)*
      clamp((144-d2)/72,0,1)*min(1,(r.v-.4)/4)*(q.radius?Math.abs(dir):1)
    }
   }
   for(const [begin,end,hinge,multiplier,head] of q.parts){
    const s=head&&turn?sin(yaw+turn):S,c=head&&turn?cos(yaw+turn):C;
    const u=sin(step*multiplier),v=cos(step*multiplier);
    for(let i=begin;i<end;i+=3){
     const x=P[i],y=P[i+1]-hinge,z=P[i+2],D=y*u+z*v;
     p[i]=X+k*(x*c+D*s);p[i+1]=Y+k*(hinge+y*v-z*u);p[i+2]=Z+k*(D*c-x*s);
     const d=N[i+1]*u+N[i+2]*v;
     n[i]=N[i]*c+d*s;n[i+1]=N[i+1]*v-N[i+2]*u;n[i+2]=d*c-N[i]*s
    }
   }
   moved=true
  }
  if(moved)position.needsUpdate=normal.needsUpdate=true
 }
}
