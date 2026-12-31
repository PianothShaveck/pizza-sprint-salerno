import * as T from './three.module.js'
import {clamp,cos,sin,rng} from './corsa.js'
import {tela,texture} from './forme.js'

const {abs,min,max,floor,sqrt}=Math;
const wrap=(x,n)=>x-n*floor(x/n+.5);
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

// Horizontally periodic cloud banks. Only the first use of a time of day
// paints the panorama. Gusts then move the texture, not the pixels.
function squall(dusk){
 const w=640,h=240,c=tela(w,h),pixels=c.createImageData(w,h);
 const random=rng(2107),field=Float32Array.from({length:128*128},()=>random());
 // Successive scanlines of a cloud octave share the same two lattice
 // rows. Cache their horizontal interpolation for the first weather switch.
 function layer(n){
  let low=new Float64Array(w),high=new Float64Array(w),last=-2;
  const result=new Float64Array(w);
  function row(out,j){
   const off=(j&127)*128;
   for(let x=0;x<w;x++){
    const u=x/w*n,i=floor(u),a=smooth(u-i);
    out[x]=field[off+i]*(1-a)+field[off+((i+1)&(n-1))]*a
   }
  }
  return v=>{
   const y=v*n*2.35,j=floor(y),b=smooth(y-j);
   if(j!==last){
    if(j===last+1){const temp=low;low=high;high=temp}
    else row(low,j);
    row(high,j+1);last=j
   }
   for(let x=0;x<w;x++)result[x]=low[x]*(1-b)+high[x]*b;
   return result
  }
 }
 const [bank,cloud,mist,wisp,detail,rays]=[4,8,16,32,64,64].map(layer);
 const high=dusk?[48,51,86]:[55,83,114],light=dusk?[175,135,156]:[184,207,218];
 const shade=dusk?[46,47,75]:[59,82,110],glow=dusk?[255,171,109]:[237,234,212];
 for(let y=0,k=0;y<h;y++){
  const v=y/h,A=bank(v),B=cloud(v),C=mist(v),D=wisp(v),E=detail(v),F=rays(v*.043);
  const dy=v-.48,fade=smooth(v*2.6-.15),strength=smooth((v-.38)*7);
  for(let x=0;x<w;x++){
   const dx=wrap(x/w-.107,1),d=.49*A[x]+.28*B[x]+.15*C[x]+.08*D[x];
   const rim=.28+.25*d+.06*E[x];
   const deck=smooth((rim-v)*17+.38)*(.28+.62*B[x]);
   const haze=fade*(.78+.22*A[x]);
   const silver=max(0,1-abs(rim-v)*18)*.14;
   const sun=(dusk?.91:.53)*max(0,1-29*dx*dx-37*dy*dy)**2;
   const veil=strength*F[x]*.08;
   for(let i=0;i<3;i++){
    const base=high[i]+(light[i]-high[i])*haze;
    const tone=base+(shade[i]-base)*deck;
    pixels.data[k++]=tone+(glow[i]-tone)*(sun+silver)+(d-.5)*53+veil*170
   }
   pixels.data[k++]=255
  }
 }
 c.putImageData(pixels,0,0);
 const sky=texture(c);sky.wrapS=T.RepeatWrapping;return sky
}

// One alpha texture for both wide sky highlights and narrow, broken
// reflections. Its long axis always points from the viewer to the light.
function rippleMask(){
 const c=tela(64,128),data=c.createImageData(64,128),random=rng(474);
 for(let j=0,k=0;j<128;j++){
  const v=(j-63.5)/64,offset=(random()-.5)*.24,width=.29+random()*.67;
  const strength=(1-v*v)**2*(.46+.54*random());
  for(let i=0;i<64;i++){
   const u=(i-31.5)/32-offset;
   data.data[k++]=255;data.data[k++]=255;data.data[k++]=255;
   data.data[k++]=255*strength*max(0,1-u*u/(width*width))**2
  }
 }
 c.putImageData(data,0,0);return texture(c)
}

// Two draw calls, also supported by the software rasterizer. All storage
// is allocated once, with a fixed maximum even at a crowded intersection.
class Sheets{
 constructor(scene,n,map,order){
  const g=this.geometry=new T.BufferGeometry(),indices=[];
  this.limit=n*4;
  this.pos=new T.BufferAttribute(new Float32Array(12*n),3).setUsage(T.DynamicDrawUsage);
  this.tint=new T.BufferAttribute(new Float32Array(16*n),4).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',this.pos);g.setAttribute('color',this.tint);
  const uv=map?new Float32Array(8*n):null;
  for(let i=0;i<n*4;i+=4){
   indices.push(i,i+1,i+2,i,i+2,i+3);
   if(uv)uv.set([0,0,1,0,1,1,0,1],i*2)
  }
  g.setIndex(indices);if(uv)g.setAttribute('uv',new T.BufferAttribute(uv,2));
  const material=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,
   side:T.DoubleSide,depthWrite:false,forceSinglePass:true,fog:false});
  this.mesh=new T.Mesh(g,material);this.mesh.renderOrder=order;
  this.mesh.frustumCulled=false;this.mesh.visible=false;
  this.n=0;scene.add(this.mesh)
 }
 point(x,y,z,c,a){
  const i=this.n++;this.pos.setXYZ(i,x,y,z);this.tint.setXYZW(i,c.r,c.g,c.b,a)
 }
 flush(){
  this.mesh.visible=!!this.n;
  if(this.n){
   this.geometry.setDrawRange(0,this.n*1.5);
   this.pos.needsUpdate=this.tint.needsUpdate=true
  }
  this.n=0
 }
}

const rain=new T.Color(0xe4f6ff),gold=new T.Color(0xffc575),head=new T.Color(0xffedd3);
const day=new T.Color(0xbde2ff),evening=new T.Color(0xcbb7f4);
const signal={red:new T.Color(0xff423a),green:new T.Color(0x20ffd3),amber:new T.Color(0xffbf20)};
export class Rain{
 constructor(stage){
  this.stage=stage;this.time=0;this.active=false;this.skies=[];
  this.pref=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  this.glints=new Sheets(stage.scene,stage.cpu?16:54,rippleMask(),-5);
  this.spray=new Sheets(stage.scene,stage.cpu?156:430,null,9);
  const random=rng(919);
  this.drops=Array.from({length:stage.cpu?310:980},()=>({
   x:random()*24,y:random()*14,z:random()*24,v:7+random()*5,opacity:.32+random()*.38
  }));
  this.sites=[];this.dry=[];this.last=null
 }
 set(active){
  active=!!active;if(this.active===active)return;
  this.active=active;
  const s=this.stage;
  if(active){
   this.far=s.scene.fog.far;
   this.light();this.ground();
  }else{
   this.spray.mesh.visible=this.glints.mesh.visible=false;
   const storm=s.scene.background;
   // Stage.light may already have installed a new dry sky this frame.
   if(this.last===!!s.dusk){
    this.background.repeat.copy(storm.repeat);this.background.offset.copy(storm.offset);
    s.scene.background=this.background;
    s.sun.intensity=this.sun;s.hem.intensity=this.hem;
    for(const [color,value] of this.dry)color.copy(value);
   }
   s.scene.fog.far=this.far;
   this.dry.length=0;this.ground();this.last=null
  }
 }
 light(){
  const s=this.stage,{scene,sun,hem,city}=s,dusk=!!s.dusk;
  if(this.last!==dusk){
   this.background=scene.background;this.sun=sun.intensity;this.hem=hem.intensity;
   this.last=dusk;this.dry.length=0;
   for(const color of [sun.color,hem.color,hem.groundColor,scene.fog.color,
    city.mountains.color,city.mainland.material.color,city.distant.color,city.markings.color]){
    this.dry.push([color,color.clone()])
   }
  }
  const sky=this.skies[+dusk]??=squall(dusk);
  sky.repeat.copy(scene.background.repeat);sky.offset.copy(scene.background.offset);
  scene.background=sky;
  sun.intensity=dusk?1.62:1.28;sun.color.set(dusk?0xffbe98:0xe9f3ff);
  hem.intensity=dusk?1.62:2.08;
  hem.color.set(dusk?0xd4d6ff:0xd9eeff);hem.groundColor.set(dusk?0xc09ca8:0xb5c6cf);
  scene.fog.color.set(dusk?0xaf8fa4:0xacc7d6);scene.fog.far=this.far*.88;
  city.mountains.color.set(dusk?0xa489a4:0xa9bbc9);
  city.mainland.material.color.set(dusk?0xb993a8:0xb9cbd6);
  city.distant.color.set(dusk?0xe5afac:0xc2d5e0);
  city.markings.color.set(dusk?0xffe6d9:0xe4f3ff)
 }
 ground(){
  const s=this.stage;
  for(const tile of s.city.live.values()){
   const mesh=tile.children[0],d=mesh.userData,c=mesh.material.color;
   if(this.active){
    if(d.wet===this.last)continue;
    d.dry=c.getHex();d.wet=this.last;c.set(s.dusk?0x9f87a4:0xa4b8c9)
   }else if(d.wet!==undefined){
    if(d.wet===!!s.dusk)c.setHex(d.dry);
    delete d.wet;delete d.dry
   }
  }
 }
 // The roadbed uses the same elevation samples as the scooter. Sampling
 // all four corners keeps patches on the asphalt on hills and bends.
 patch(x,z,u,v,w,l,c,a){
  const b=this.glints,Y=this.stage.Y;
  if(b.n>=b.limit||a<=.01)return;
  const dx=u*l,dz=v*l,ox=v*w,oz=-u*w;
  let X=x-dx-ox,Z=z-dz-oz;b.point(X,Y(X,Z)+.029,Z,c,a);
  X=x-dx+ox;Z=z-dz+oz;b.point(X,Y(X,Z)+.029,Z,c,a);
  X=x+dx+ox;Z=z+dz+oz;b.point(X,Y(X,Z)+.029,Z,c,a);
  X=x+dx-ox;Z=z+dz-oz;b.point(X,Y(X,Z)+.029,Z,c,a)
 }
 mirror(x,z,h,col,brightness,width=1){
  const dx=x-this.cx,dz=z-this.cz,d2=dx*dx+dz*dz;
  if(d2<4||d2>2500||dx*this.fx+dz*this.fz<1)return;
  const d=sqrt(d2),t=this.eye/(this.eye+h),u=dx/d,v=dz/d;
  const X=this.cx+dx*t,Z=this.cz+dz*t,f=brightness*smooth((50-d)/20);
  const length=min(3.9,.45+d*t*.28);
  if(this.stage.cpu){
   this.patch(X,Z,u,v,.53*width,length*.88,col,f);
   return
  }
  this.patch(X,Z,u,v,.91*width,length,col,f*.53);
  this.patch(X,Z,u,v,.29*width,length*.84,col,f)
 }
 lamps(){
  const s=this.stage,{r}=s;
  this.mirror(r.x-sin(r.heading)*.78,r.z+cos(r.heading)*.78,.74,signal.red,.68,.74);
  for(const item of s.signals.near){
   if(!item.root?.visible||!item.state)continue;
   const {x,z,e}=item.p,side=e.lane||.34;
   if(e.dx*this.fx+e.dz*this.fz<.2)continue;
   this.mirror(x+1.25*e.dx-e.dz*side,z+1.25*e.dz+e.dx*side,4.1,signal[item.state],.96)
  }
  for(const c of r.cars){
   const dx=c.x-this.cx,dz=c.z-this.cz;
   if(dx*dx+dz*dz>31*31)continue;
   const u=sin(c.dir),v=-cos(c.dir),approach=dx*u+dz*v<0;
   const f=approach?1.62:-1.62;
   this.mirror(c.x+u*f,c.z+v*f,.66,approach?head:signal.red,s.dusk?.71:.38,.86)
  }
  for(const tile of s.city.live.values()){
   if(!tile.userData.q)continue;
   const t=tile.userData.cell;
   if(abs(t.i*128+64-this.cx)>114||abs(t.j*128+64-this.cz)>114)continue;
   for(const [x,z,a,type,side] of t.deco){
    if(type!==3&&type!==10)continue;
    const old=type===10||x<770&&x>-650&&z>-1090&&z<-430;
    const span=old?0:1.33*side;
    this.mirror(x+sin(a)*span,z-cos(a)*span,old?4.3:5.86,gold,s.dusk?.92:.48,1.21)
   }
  }
 }
 roads(){
  const s=this.stage,r=s.r,cell=r.net.key(r.x,r.z);
  if(this.cell!==cell){
   this.cell=cell;this.sites.length=0;
   for(const e of r.net.streetAt(r.x,r.z)){
    const random=rng(e.a.i*7351+e.b.i),n=Math.ceil(e.l/5.6);
    for(let i=0;i<n;i++){
     const k=(i+.5)*e.l/n,o=(random()>.5?1:-1)*e.w*(.14+random()*.15);
     this.sites.push({x:e.a.x+k*e.dx-o*e.dz,z:e.a.z+k*e.dz+o*e.dx,
      u:e.dx,v:e.dz,w:min(.74,e.w*.14)*(.65+.83*random()),l:min(3,e.l/n*.58),phase:random()})
    }
   }
  }
  for(const p of this.sites){
   const x=p.x-this.cx,z=p.z-this.cz,d2=x*x+z*z;
   if(d2>1060||x*this.fx+z*this.fz<(s.cpu?4:1.4))continue;
   this.patch(p.x,p.z,p.u,p.v,p.w,p.l,s.dusk?evening:day,.24+.19*p.phase);
   if(this.reduced||s.cpu||d2>166||this.spray.n+32>this.spray.limit*.32)continue;
   const age=(this.time*1.26+p.phase)%1;
   if(age>.66)continue;
   const b=this.spray,h=s.Y(p.x,p.z)+.033,r=.05+age*.28,a=.39*(1-age/.66);
   for(let j=0;j<8;j++){
    const u=j*Math.PI/4,v=u+Math.PI/4;
    b.point(p.x+r*cos(u),h,p.z+r*sin(u),day,a);
    b.point(p.x+r*cos(v),h,p.z+r*sin(v),day,a);
    b.point(p.x+(r+.019)*cos(v),h,p.z+(r+.019)*sin(v),day,.012);
    b.point(p.x+(r+.019)*cos(u),h,p.z+(r+.019)*sin(u),day,.012)
   }
  }
 }
 falling(home){
  const s=this.stage,b=this.spray,t=this.time,C=s.cam.position;
  const speed=home?0:s.r.v,dx=sin(s.r.heading)*speed,dz=-cos(s.r.heading)*speed;
  const u=-this.fz,v=this.fx;
  for(const p of this.drops){
   const x=wrap(p.x+1.7*t-C.x,24),z=wrap(p.z-.85*t-C.z,24);
   const depth=x*this.fx+z*this.fz;
   if(depth<1.28||depth>11.94||abs(x*u+z*v)>depth*s.aspect*.92)continue;
   const y=wrap(p.y-p.v*t-C.y,14),X=C.x+x,Y=C.y+y,Z=C.z+z;
   if(y>depth*.67||y< -depth*1.53||Y<s.Y(X,Z))continue;
   const k=smooth((depth-1.28)/1.6)*smooth((12-depth)/2);
   const a=p.opacity*k*(home?.7:1),w=depth*.00103;
   const exposure=min(.031,depth*.0043),L=X+(dx-1.7)*exposure,H=Y+p.v*exposure,N=Z+(dz+.85)*exposure;
   b.point(X-u*w,Y,Z-v*w,rain,a);
   b.point(X+u*w,Y,Z+v*w,rain,a);
   b.point(L+u*w*.34,H,N+v*w*.34,rain,.015);
   b.point(L-u*w*.34,H,N-v*w*.34,rain,.015);
   if(b.n>=b.limit)break
  }
 }
 update(dt,home){
  if(!this.active)return;
  const s=this.stage,cam=s.cam;
  if(s.scene.background!==this.skies[+!!s.dusk])this.light();
  this.reduced=!!(s.reduced||this.pref?.matches);
  if(!this.reduced)this.time+=dt;
  this.cx=cam.position.x;this.cz=cam.position.z;
  this.eye=max(.65,cam.position.y-s.Y(this.cx,this.cz));
  this.fx=-sin(cam.rotation.y);this.fz=-cos(cam.rotation.y);
  this.ground();this.lamps();this.roads();
  if(!this.reduced){
   this.falling(home);
   const sky=s.scene.background;
   sky.offset.x=.5-.5*sky.repeat.x-cam.rotation.y/(2*Math.PI)+this.time*.00083
  }
  this.glints.flush();this.spray.flush()
 }
}
