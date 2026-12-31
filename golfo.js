import * as T from './three.module.js'
import {Batch,tela,texture} from './forme.js'
import {PI,cos,sin} from './corsa.js'

// The far terrain lies below the detailed tiles to avoid clipping them.
// In the flat coastal belt it can sink below sea level. Close the gap with
// the mapped shoreline, below even the lowest sample in the riding field.
// One distant, low-resolution plan restores the street grid and parks
// visible from the hills, without generating thousands of extra meshes.
const span=10240,west=-2048,north=-4608;
export function panoramaPlan(map){
 const c=tela(1024);
 c.fillStyle='#98b5ad';c.fillRect(0,0,1024,1024);
 c.scale(1024/span,1024/span);c.translate(-west,-north);
 function path(p){
  c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 }
 for(const [kind,col] of [[1,'#789e83'],[2,'#d7c6a9'],[3,'#7db3c7']]){
  c.beginPath();
  for(const [k,p] of map.land)if(k===kind){path(p);c.closePath()}
  c.fillStyle=col;c.fill()
 }
 c.beginPath();
 for(const [,h,p] of map.buildings)if(h>1){path(p);c.closePath()}
 c.fillStyle='#b8aaa1';c.fill();
 for(let major=0;major<=1;major++){
  c.beginPath();
  for(const [name,,,large,p] of map.roads)if(large===major&&name)path(p);
  c.strokeStyle=major?'#d4d4bc':'#b8c5bb';c.lineWidth=major?14:7;c.stroke()
 }
 // Outside the survey area the texture clamps to the outermost pixels.
 // Keep that narrow border uniform to avoid stretching roads to the horizon.
 c.resetTransform();c.strokeStyle='#98b5ad';c.lineWidth=6;c.strokeRect(0,0,1024,1024);
 return texture(c)
}
export const planUV=(x,z)=>[(x-west)/span,1-(z-north)/span];
export function mainland(coast,plan){
 const land=[];
 for(let i=0;i<coast.length;i+=2)land.push(new T.Vector2(coast[i],coast[i+1]));
 for(const [x,z] of [[22000,28000],[22000,-14500],[-17000,-14500],[-17000,4200]]){
  land.push(new T.Vector2(x,z))
 }
 const faces=T.ShapeUtils.triangulateShape(land,[]);
 const pos=[],uv=[];
 for(const p of land){pos.push(p.x,.32,p.y);uv.push(...planUV(p.x,p.y))}
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(faces.flat());
 return new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,color:plan?0xffffff:0x9abdb9,map:plan,fog:false}))
}

// Match the far edge of the local sea tiles before darkening at the
// horizon. The rings move with the viewer, not with the shoreline.
export function water(){
 const radii=[0,197,288,378,770,2340,14500];
 const day=[0x4ab7d6,0x71bad6,0x9dd6e8,0xaddff0,0x91cfdf,0x74b9d1,0x6bb2cd];
 const dusk=[0x9479a9,0xc38986,0xf6b897,0xffc399,0xf0af92,0xbf8daa,0x9071a8];
 const pos=[],idx=[],segments=32,geo=new T.BufferGeometry();
 for(let i=0;i<radii.length;i++)for(let j=0;j<segments;j++){
  const a=2*PI*j/segments;
  pos.push(sin(a)*radii[i],-2,cos(a)*radii[i]);
  const p=i*segments+j,q=i*segments+(j+1)%segments;
  if(i)idx.push(p-segments,p,q,q,q-segments,p-segments)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.BufferAttribute(new Float32Array(pos.length),3));
 geo.setIndex(idx);
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}));
 mesh.userData.light=evening=>{
  const colors=geo.attributes.color;
  for(const [i,tint] of (evening?dusk:day).entries()){
   const c=new T.Color(tint);
   for(let j=0;j<segments;j++)colors.setXYZ(i*segments+j,c.r,c.g,c.b)
  }
  colors.needsUpdate=true
 };
 mesh.userData.light(false);return mesh
}

// Gulls circle fixed sites along the mapped coastline. Their position in
// the world is independent of the player's speed, gaze and direction.
export class Gulls{
 constructor(coast,cpu){
  this.flocks=[];this.next=0;this.interval=cpu?.084:.033;this.limit=cpu?12:24;
  for(let i=0;i<coast.length;i+=2){
   let x=coast[i],z=coast[i+1];
   if(x< -1400||x>7200||z< -1300||z>4400)continue;
   if(!this.flocks.some(q=>(q.x-x)**2+(q.z-z)**2<154**2))this.flocks.push({x,z,phase:i})
  }
  const b=new Batch(),pearl=0xfffcf4,gray=0x9cabb8,tip=0x274159;
  b.tri([0,.045,.36],[-.115,0,-.34],[.115,0,-.34],pearl);
  b.tri([0,.023,.47],[-.07,0,.26],[.07,0,.26],0xe8a034);
  for(const s of [-1,1]){
   const a=[0,.015,.19],m=[s*.434,.123,.099],n=[s*.451,.104,-.131],d=[0,0,-.221],w=[s*.796,.069,-.084];
   b.quad(a,m,n,d,pearl);b.tri(m,n,w,gray);
   b.tri(n,w,[s*.985,.044,-.266],tip);
   b.tri(a,[0,-.099,-.057],d,gray)
  }
  const g=new T.BufferGeometry();
  this.shape=b.p;
  const p=new Float32Array(b.p.length*this.limit),c=new Float32Array(p.length);
  for(let i=0;i<this.limit;i++)c.set(b.c,b.p.length*i);
  g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('color',new T.BufferAttribute(c,3));
  this.mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  this.mesh.frustumCulled=false;this.mesh.visible=false
 }
 animate(t,r){
  if(t<this.next)return;
  this.next=t+this.interval;
  const g=this.mesh.geometry,p=g.attributes.position.array,S=this.shape;
  let k=0;
  for(const {x,z,phase} of this.flocks){
   if((r.x-x)**2+(r.z-z)**2>228**2)continue;
   for(let j=0;j<4&&k<p.length;j++){
    const turn=t*(.203+.013*j)+phase+j*.236,dx=cos(turn),dz=sin(turn);
    const X=x+dx*(29+3*j),Z=z+dz*(29+3*j),Y=12+j*.91+sin(t*.72+j)*1.8;
    const beat=sin(t*12.7+phase+j*1.94)*Math.max(0,cos(t*1.44+phase+j))*.39;
    for(let i=0;i<S.length;i+=3){
     const a=S[i],b=S[i+1],c=S[i+2];
     p[k++]=X+a*dx-c*dz;p[k++]=Y+b+beat*Math.abs(a)+a*.13;
     p[k++]=Z+a*dz+c*dx
    }
   }
  }
  this.mesh.visible=k>0;
  if(k){g.setDrawRange(0,k/3);g.attributes.position.needsUpdate=true}
 }
}
