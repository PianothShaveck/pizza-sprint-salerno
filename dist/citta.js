import {frontageGround,planting,seafrontRail} from './marina.js'
import {piers} from './complessi.js'
import {forecourts,paintParking,verges,planter,visibleCar,schoolGround,schoolMedian,schoolFrontage,schoolFence,limongelli,underpass} from './piazzali.js'
import {trincerone,avenueGround,parkedCar} from './trincerone.js'
import {stationWall} from './vernieri.js'
import * as T from './three.module.js'
import {rng,cos,sin,PI,min,max,abs,hypot,atan2,clamp,dist} from './corsa.js'
import {Batch,TileBatch,facade,boat,palm,tela,texture} from './forme.js'
import {docks,sheds} from './banchina.js'
import {Frontages,bespoke} from './facciate.js'
import {gardenWater} from './parchi.js'
import {Metro} from './metro.js'
import {express,paintExpress,expressDetails} from './arterie.js'
import {rampBoundary} from './martucci.js'
import {monumenti} from './monumenti.js'
import {roadSections,markingLimits} from './viabilita.js'
import {Illuminations} from './luci.js'
import {Pedestrians} from './passeggio.js'
import {water,mainland,panoramaPlan,planUV} from './golfo.js'
import {detailDistrict,beachHut,forecourt,footing,tiledRoof,tree,hillside,crown} from './quartieri.js'
import {terrain} from './suolo.js'
import {roadSurface,squareSurface} from './lastricato.js'
const tile=128,F=Math.floor,K=(i,j)=>i+j*400;
// Untagged passages continuing the historic paving. Keep these
// inferences separate from the surveyed material in lastricato.js.
const traditional=new Set(['Piazza Sedile del Campo','Vicolo della Neve','Vicolo Guaimaro IV',"Vicolo Sant'Antonio",'Via delle Botteghelle'])
const classicLamp=(x,z)=>x<770&&x>-650&&z>-1090&&z<-430
// The simplified two-lane bend around Piazza Monsignor Grasso leaves
// only 11 cm in front of this doorway. Recess just the shop corner in
// the rendering copy, preserving the surveyed outline and road graph.
export function streetCorner(id,p){
 if(id!==239562555)return p
 const q=p.slice()
 for(let i=0;i<q.length;i+=2)if(q[i]>3598)q[i]-=1.4
 return q
}
// The roof of Auditorium Umberto I is the conservatory terrace.
// The 1.5 m deep strip against Palazzo Ruggi is part of its facade.
// Retain it for clearance but avoid a separate seven-storey shop.
const skip=new Set([1473349939,93219444,104213919,398179921,670934102,274364814,274913998,1483059609,672183803,124048428,51014450,619260920,619260921,619260922,382577434,671117435]);
// Keep the cathedral's surveyed walls for camera clearance, but replace
// the two generic apartment blocks with the nave and the cloister.
const cathedral=new Set([1572255916,1572255917]);
const muro=[0xffdca1,0xf6ab80,0xffefdb,0xf1ba90,0xfbddb9,0xf9eac9,0xf4c888,0xfff0cc,0xf7b7a0,0xf3dbba,0xe5c09b,0xf6e6c6];

const marconi=[0xe4f0e2,0xf4eece,0xfffcf4,0xe7916d,0xffe6c1,0xeee6d4,0xc0e1e4,0xf8c66c];
// Consecutive OSM footprint identifiers have almost identical first
// samples in the simulation's LCG. Scatter only the finish selection,
// leaving the street layout, vegetation and gameplay seeds unchanged.
export function plasterSeed(id){
 const h=Math.imul(id^(id>>>16),0x45d9f3b)
 return (h^(h>>>16))>>>0
}
const irno=[0xffe6c6,0xffdb94,0xeee7d3,0xe5a68b,0xffecd4,0xc0d4c7,0xbfcbd0,0xf5c990]
const caseModerne=[0xefe9e1,0xf0b464,0xe3c7b5,0xf3ddc2,0xd78c76,0xe1e5d8,0xfaf1d1,0xe3c5a4];
// Individual character of the public buildings flanking the centre.
// Keys are OSM footprints. Values specify plaster, window bay and entrance.
const palazzi={
 109260649:[0xf7cd89,6,14],109260652:[0xffe3b1,1,14],109261163:[0xf6dfc3,3,14],
 109259597:[0xffde99,2,14],109259979:[0xe2c3a2,2,14],109259984:[0xe59470,3,14],
 103494310:[0xd78e6a,2,14],109372946:[0xf4ca94,2,14],109373060:[0xffdba8,3,14],
 109373058:[0xeddcc4,6,15],109373077:[0xffbd9c,3,14],109261268:[0xca6151,6,12],
 672928650:[0xf8eeda,6,15],109373134:[0xd4957e,2,14],109373275:[0xfce6b8,1,15],
 109373129:[0xf2a99a,2,14]
};
const villa=[-607,-909,-596,-1009,-441,-988,-449,-888,-607,-909];
const linea=(a,c)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1])}
function atLine(x,z,points){
 let r=Infinity,a=0;
 for(let k=2;k<points.length;k+=2){
  let dx=points[k]-points[k-2],dz=points[k+1]-points[k-1],px=x-points[k-2],pz=z-points[k-1],u=clamp((px*dx+pz*dz)/(dx*dx+dz*dz||1),0,1),d=(px-dx*u)**2+(pz-dz*u)**2;
  if(d<r){r=d;a=atan2(dz,dx)}
 }return [Math.sqrt(r),a]
}
function noise(){
 let c=tela(256),r=rng(14),img=c.createImageData(256,256);
 for(let i=0;i<img.data.length;i+=4){let a=r();img.data[i]=img.data[i+1]=img.data[i+2]=a>.5?255:12;img.data[i+3]=r()*15}
 c.putImageData(img,0,0);return c.canvas
}
function paving(){
 // Two courses of staggered stone. Painting one repeated pattern avoids
 // thousands of tiny fillRect calls when entering a dense historic tile.
 const c=tela(8,8);
 c.fillStyle='#322e4349';c.fillRect(0,0,.78,8);c.fillRect(4,0,.78,8);
 c.fillRect(0,0,4,.72);c.fillRect(4,4,4,.72);
 c.fillStyle='#fff1d923';c.fillRect(1,1,3,.6);c.fillRect(5,5,3,.6);
 return c.canvas
}
// Warm stone between frontages and pavements. A pattern in world metres
// keeps the same joints across the edge of two independently drawn tiles.
function flags(){
 const c=tela(128),r=rng(1134)
 c.fillStyle='#b9ac98';c.fillRect(0,0,128,128)
 const stones=['#ddcdb5','#ddceb6','#e1d1b9','#d6c6b0','#dacbb4']
 for(let row=0;row<12;row++){
  const y=Math.round(row*128/12),h=Math.round((row+1)*128/12)-y
  for(let col=0;col<8;col++){
   const x=col*16+(row%2)*8
   c.fillStyle=stones[F(r()*stones.length)]
   c.fillRect(x,y,15,h-1)
   if(x>112)c.fillRect(x-128,y,15,h-1)
  }
 }
 c.fillStyle='#b9a489'
 for(let i=0;i<128;i+=64){
  c.fillRect(i,0,1.2,128);c.fillRect(0,i,128,1.2)
 }
 return c.canvas
}
function distantWall(){
 const c=tela(128,256),random=rng(4811);
 c.fillStyle='#fdffff';c.fillRect(0,0,128,256);
 for(let j=0;j<8;j++){
  c.fillStyle='#e7edef';c.fillRect(0,j*32+28,128,4);
  for(let i=0;i<4;i++){
   c.fillStyle=random()>.37?'#b4c5d2':'#cddee7';
   c.fillRect(i*32+7,j*32+6,17,18);
   c.fillStyle='#96adba';c.fillRect(i*32+4,j*32+22,23,3)
  }
 }
 c.fillStyle='#a1b3ac';c.fillRect(0,254,128,2);
 const map=texture(c,true);map.wrapT=T.ClampToEdgeWrapping;return map
}
const hillHaze=[0x91aaa8,0x93afad,0x96afa4,0xa7bab3],coastHaze=[0xa6c0cb,0xc0d2cf,0xc2cac3,0xd7d5c8];
const skylineColour=(y,i)=>(y>36?hillHaze:coastHaze)[i%4];
const oliveFar=[0x47654c,0x658856,0x89a670],leafFar=[0x305b50,0x497a5c,0x6a985f]
function distantTrees(b,t,Y){
 const ridgeline=b.length||t.i>=-5&&t.i<=-3&&t.j>=-15&&t.j<=-13;
 for(const [x,z,,type,,seed] of t.deco){
  if(t.grove&&(type===1||type===8||type===17)){
   const h=Y(x,z),slim=type===8&&seed%2===1,low=type===17
   const radius=slim?1.56:3.27,y=h+(low?3.25:slim?4.7:5.86)
   // Root simplified trunks below the decimated terrain. Keep the
   // crown close to the size and silhouette of its near counterpart.
   b.tri([x-.25,h-2,z],[x+.25,h-2,z],[x,y,z],0x72594c)
   b.tri([x,h-2,z-.25],[x,h-2,z+.25],[x,y,z],0x735f50)
   crown(b,x,y,z,radius,low?2:slim?4.56:3.3,radius,
    low?oliveFar:leafFar,seed,4,2)
   continue
  }
  if(type===1||type===8){
   if(ridgeline&&(Y.raw||Y)(x,z)>80){
    const h=Y(x,z);
    b.ball(x,h+2.56,z,3.28,4.74,3.65,seed%2?0x628867:0x507662,6);
    b.ball(x+1.67,h+3.09,z-.7,2.77,3.48,2.68,0x699275,4)
   }
   continue
  }
  if(type!==0)continue;
  const y=Y(x,z);if(y>25)continue;
  const h=4.35+rng(seed)()*3.05;
  b.pole(x,y-.8,z,.255,h+.8,0x91786a,.18,x,z,3);
  for(let i=0;i<8;i++){
   const a=2.4*i,u=cos(a),v=sin(a),f=1.44-i*.147;
   const pt=(d,w,k)=>[x+u*d-v*w,y+h+k,z+v*d+u*w];
   const l=pt(1.34,.49,f),r=pt(1.34,-.49,f);
   const color=i%2?0x62856d:0x729967;
   b.quad(pt(0,0,0),l,pt(2.94,0,f-.91),r,color)
  }
 }
}
export function nearWay(x,z,roads){
 let best=999,r,angle;
 for(let w of roads){let [d,a]=atLine(x,z,w[4]);if(d-w[1]*.5<best){r=w;best=d-w[1]*.5;angle=a}}
 return [best,angle,r]
}
// Offset stripes meet before the vertex on one side of a bend and
// after it on the other. The signed cut is radius * tan(turn / 2).
// Use a round outside join when a mitre would reach the pavement.
export function edgeJoin(p,i,radius){
 if(i<2||i+3>=p.length)return null
 const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],ex=p[i+2]-p[i],ez=p[i+3]-p[i+1]
 const a=hypot(dx,dz),b=hypot(ex,ez),dot=dx*ex+dz*ez,cross=dx*ez-dz*ex
 if(a<.1||b<.1||a*b+dot<1e-6)return null
 const offset=radius*cross/(a*b+dot),cap=.48*min(a,b)
 const round=abs(offset)>cap||offset*offset>radius*.5+.0625
 return {cut:clamp(offset,-cap,cap),arc:round?atan2(cross,dot):0}
}
// Reserve a short gap in the centre stripe through zebras and stop
// lines. Crossings can be off-centre, reversed or shared by two ways.
export function paintRuns(cross,x,z,ux,uz,from,to){
 let runs=null
 for(const [X,Z,sig,a,,,left,right] of cross){
  const u=(X-x)*ux+(Z-z)*uz,v=(Z-z)*ux-(X-x)*uz
  if(u<from-12||u>to+12||abs(v)>16)continue
  const dx=cos(a),dz=sin(a),along=ux*dx+uz*dz,side=ux*dz-uz*dx
  if(abs(along)<.85)continue
  const lo=(sig?-.8:-1.75)+v*side,hi=(sig?4.12:1.75)+v*side
  const l=u+min(lo/along,hi/along),h=u+max(lo/along,hi/along)
  if(h<=from||l>=to)continue
  const a0=(u-l)*side-v*along,a1=(u-h)*side-v*along
  if(max(a0,a1)<left||min(a0,a1)>right)continue
  runs??=[from,to]
  for(let i=runs.length-2;i>=0;i-=2){
   const start=runs[i],end=runs[i+1]
   if(h<=start||l>=end)continue
   if(l>start&&h<end)runs.splice(i,2,start,l,h,end)
   else if(l>start)runs[i+1]=l
   else if(h<end)runs[i]=h
   else runs.splice(i,2)
  }
 }
 return runs
}
// A long shop wall may cross a dip even when its endpoints are level.
// Only subdivide the plinth for a measurable change, keeping shared
// corners and the threshold at least 8 cm below the sampled doorway.
export function shopSills(Y,x,z,dx,dz,lo,hi,count,ceiling){
 const heights=new Float32Array(count+1)
 let split=false
 for(let i=0;i<=count;i++){
  const u=i/count
  const height=i===0?lo:i===count?hi:Y(x+dx*u,z+dz*u)
  heights[i]=min(ceiling,height-.2)
  if(abs(heights[i]-min(ceiling,lo+(hi-lo)*u-.2))>.1)split=true
  if(!i)continue
  const m=(i-.5)/count,limit=Y(x+dx*m,z+dz*m)-.08
  if(min(ceiling,lo+(hi-lo)*m-.2)>limit)split=true
  const excess=(heights[i-1]+heights[i])*.5-limit
  if(excess>0){heights[i-1]-=excess;heights[i]-=excess;split=true}
 }
 return split?heights:null
}
// A belt of sheltered orchards and rough vegetation on the slopes.
// Only use clear ground. Planting belongs to the cell, never to the
// current detail level, so the same trees survive a quality change.
function inPolygon(x,z,p){
 let inside=false
 for(let i=0,k=p.length-2;i<p.length;k=i,i+=2){
  if((p[i+1]>z)!==(p[k+1]>z)&&x<p[i]+(z-p[i+1])*(p[k]-p[i])/(p[k+1]-p[i+1]))inside=!inside
 }
 return inside
}
function hillsideGroves(t,Y){
 if(t.i<7||t.i>30||t.j> -4||t.j< -27||t.shadows.length>33||t.plants.length>50)return
 const x=t.i*tile,z=t.j*tile,r=rng(K(t.i,t.j)*53+91)
 if(Y(x+64,z+64)<30)return
 t.grove=true
 const valley=t.i<15&&t.j< -14
 function vacant(X,Z,gap=nearWay(X,Z,t.roads)[0]){
  if(Y(X,Z)<29||gap<5.5)return false
  // Leave the steps and entrance to San Giuseppe Lavoratore clear.
  if(X>1633&&X<1644&&Z> -539&&Z< -515)return false
  if(t.closed.some(a=>atLine(X,Z,a[4])[0]<a[1]*.5+5)||t.paths.some(a=>atLine(X,Z,a[1])[0]<4.5))return false
  if(t.shadows.some(o=>inPolygon(X,Z,o[2])||atLine(X,Z,o[2])[0]<5))return false
  if(t.areas.some(([kind,p])=>kind!==1&&inPolygon(X,Z,p))||t.rail.some(a=>inPolygon(X,Z,a.polygon)))return false
  return !t.plants.some(p=>(X-p[0])**2+(Z-p[1])**2<18)
 }
 // Bias the groups toward lines of constant elevation. A few dark
 // cypresses break the wider, silvery crowns on the valley floor.
 for(let g=0;g<4;g++){
  const u=x+18+92*r(),v=z+18+92*r()
  const a=Math.atan2(Y(u+7,v)-Y(u-7,v),Y(u,v-7)-Y(u,v+7))+(r()-.5)*.51
  const olive=valley||r()<.36
  for(let n=-2;n<=2;n++){
   const X=u+n*7*cos(a)+(r()-.5)*4,Z=v+n*7*sin(a)+(r()-.5)*4
   if(!vacant(X,Z))continue
   const type=r()<.2?16:n===-2?8:olive?17:1
   add(X,Z,type)
  }
 }
 function add(X,Z,type){
  const item=[X,Z,0,type,1,r()*4e5|0]
  t.deco.push(item);t.plants.push(item)
 }
 const initial=t.plants.length
 for(let j=0;j<7&&t.plants.length-initial<13;j++)for(let i=0;i<7;i++){
  const X=x+3+(i+r())*17.4,Z=z+3+(j+r())*17.4
  const gap=nearWay(X,Z,t.roads)[0]
  if(gap>25||!vacant(X,Z,gap))continue
  add(X,Z,r()>.62?8:17)
  if(r()<.7){
   const u=X+(r()-.5)*8,v=Z+(r()-.5)*8
   if(u>x+1&&u<x+127&&v>z+1&&v<z+127&&vacant(u,v))add(u,v,16)
  }
 }
}
// In the uplands the OSM data contains sparse woodland outlines but
// few individual trees. Keep new clumps clear of paths and built areas.
function upland(t,Y){
 if(t.planted)return;
 t.planted=true;
 hillsideGroves(t,Y);
 if(t.deco.length>21||t.shadows.length>3)return;
 const x=t.i*tile,z=t.j*tile;
 if(Y(x+64,z+64)<89)return;
 const r=rng(K(t.i,t.j)*73+671);
 for(let j=0;j<4;j++){
  const u=x+13+r()*102,v=z+13+r()*102;
  if(u> -516&&u< -338&&v> -1665&&v< -1526)continue;
  for(let i=0;i<2;i++){
   const X=u+i*(3+6*r()),Z=v+i*(r()-.5)*16;
   if(Y(X,Z)<73||nearWay(X,Z,t.roads)[0]<6)continue;
   if(t.paths.some(p=>atLine(X,Z,p[1])[0]<4)||t.closed.some(p=>atLine(X,Z,p[4])[0]<8))continue;
   if(t.shadows.some(o=>atLine(X,Z,o[2])[0]<13))continue;
   const item=[X,Z,0,i===0?8:1,1,r()*4e5|0];
   t.deco.push(item);t.plants.push(item)
  }
 }
}
// Keep the shop atlas small. Resolve repeats in footprint order, so a
// street keeps the same shops as a tile changes detail or is reloaded.
// If a block is crowded, leave a plain window instead of another sign.
export function shopIndex(block,x,z,preferred){
 let used=0
 for(const sign of block){
  if((x-sign.x)**2+(z-sign.z)**2<18**2)used|=1<<sign.n
 }
 if(used===255)return -1
 let n=preferred
 while(used&(1<<n))n=(n+3)%8
 block.push({x,z,n})
 return n
}

export class City{
 constructor(scene,map,Y,cpu,lights=null){
  this.scene=scene;this.Y=Y;this.cpu=cpu;this.map=map;this.noise=noise();this.tiles=new Map;this.live=new Map;
  this.wall=facade(false);this.shops=facade(true);this.paving=paving();this.flags=flags();this.crowds=new Set();
  this.coast=new Path2D();let coast=map.coast;
  this.coast.moveTo(coast[0],coast[1]);for(let i=2;i<coast.length;i+=2)this.coast.lineTo(coast[i],coast[i+1]);this.coast.lineTo(22000,28000);this.coast.lineTo(-17000,28000);this.coast.lineTo(-17000,4200);this.coast.closePath();
  const index=(kind,item,p,margin=14)=>{
   let x1=1e6,x2=-1e6,z1=1e6,z2=-1e6;
   for(let i=0;i<p.length;i+=2){x1=min(x1,p[i]);z1=min(z1,p[i+1]);x2=max(x2,p[i]);z2=max(z2,p[i+1])}
   for(let x=F((x1-margin)/tile);x<=F((x2+margin)/tile);x++)for(let z=F((z1-margin)/tile);z<=F((z2+margin)/tile);z++)(this.cell(x,z)[kind]??=[]).push(item)
  };
  // Short portions of a long way are drawn only on the cells it crosses.
  // Keep the original available in map.roads for routing and minimap display.
  const indexLine=(kind,r,slot,margin,cuts)=>{
   let p=r[slot],last=new Map(),length=0;
   const stone=kind==='roads'&&(roadSurface(p)||(traditional.has(r[0])?'sett':null))
   for(let i=2;i<p.length;i+=2){
    let x0=p[i-2],z0=p[i-1],x1=p[i],z1=p[i+1];
    let x=F((min(x0,x1)-margin)/tile),X=F((max(x0,x1)+margin)/tile);
    let z=F((min(z0,z1)-margin)/tile),Z=F((max(z0,z1)+margin)/tile);
    for(let j=x;j<=X;j++)for(let k=z;k<=Z;k++){
     const cell=this.cell(j,k);
     let entry=last.get(cell);
     if(!entry||entry.end!==i-2){
      let branch=r.slice();branch[slot]=[x0,z0];
      branch.cuts=cuts;branch.startS=length;branch.firstIndex=i-2;
      if(stone)branch.stone=stone
      cell[kind].push(branch);entry={p:branch[slot],end:i};last.set(cell,entry)
     }
     entry.p.push(x1,z1);entry.end=i
    }
    length+=hypot(x1-x0,z1-z0)
   }
  };
  const {open,closed,gates,junctions}=roadSections(map);
  for(const r of open)if(r[3]&&r[0].startsWith('Lungomare'))r[1]=max(r[1],6.8);
  const cuts=markingLimits(open,junctions);
  this.markings=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,
   depthWrite:false,opacity:.76,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,forceSinglePass:true});
  this.illuminations=new Illuminations(open,(x,z)=>this.cell(F(x/tile),F(z/tile)),Y);
  for(let r of closed)indexLine('closed',r,4,14);
  for(let r of open){
   indexLine('roads',r,4,14,cuts.get(r))
  }
  this.metro=new Metro(map.paths,Y,cpu)
  for(const [i,p] of map.paths.entries())if(!this.metro.replaces(i))indexLine('paths',p,1,6);
  for(const part of this.metro.parts){
   index('rail',part,part.polygon,part.span?38:15)
  }
  for(const frame of limongelli(this.metro.point)){
   const t=this.cell(F(frame.x/tile),F(frame.z/tile))
   t.frames??=[];t.frames.push(frame)
   for(const {outline} of frame.posts)index('posts',outline,outline,18)
  }
  for(const [x,z,type] of this.metro.plants)index('plants',[x,z,0,type],[x,z],12)
  for(let l of map.land)index('areas',l,l[1],2);
  this.frontages=new Frontages();
  this.frontages.addParks(Y);
  for(let [id,h,p] of map.buildings){
   p=streetCorner(id,p)
   index('shadows',[id,h,p],p,22);
   if(bespoke(id))this.frontages.add(id,p,Y);
   else if(!skip.has(id)&&!cathedral.has(id))this.cell(F(p[0]/tile),F(p[1]/tile)).build.push([id,h,p])
  }
  // The third OSM field is a flag, not a third coordinate. Use the actual
  // stop position of each active signal, including any kerb adjustment.
  const lightsAt=lights?.points||[];
  for(const {x,z,e,walk} of lightsAt){
   index('cross',[x,z,true,atan2(e.dz,e.dx),e.w,!!e.rev,walk ? .83-walk.far : -e.w*.5,e.w*.5],[x,z],16)
  }
  for(const [x,z,sig] of map.cross){
   if(sig&&lights)continue;
   const cell=this.cell(F(x/tile),F(z/tile)),[d,a,r]=nearWay(x,z,cell.roads);
   if(!r||d>-.7||d+r[1]*.5>1.3)continue;
   // A marked pedestrian crossing just after a light can have a second
   // OSM node. Never draw two sets of stripes on top of each other.
   if(lightsAt.some(p=>{
    const dx=x-p.x,dz=z-p.z;
    return dx*dx+dz*dz<49&&abs(dx*p.e.dz-dz*p.e.dx)<2.2&&abs(cos(a)*p.e.dx+sin(a)*p.e.dz)>.72
   }))continue;
   // Some boulevards have two parallel OSM ways whose asphalt overlaps.
   // Paint one continuous crossing, keeping the signal's own stop line.
   const half=r[1]*.5;
   const joined=cell.cross.some(c=>{
    if(sig||abs(cos(a-c[3]))<.97)return false;
    const dx=x-c[0],dz=z-c[1],u=cos(c[3]),v=sin(c[3]),side=dz*u-dx*v;
    if(abs(dx*u+dz*v-(c[2]?2.26:0))>3.1||side-half>c[7]+.64||side+half<c[6]-.64)return false;
    c[6]=max(-14,min(c[6],side-half));c[7]=min(14,max(c[7],side+half));return true
   });
   if(!joined)index('cross',[x,z,sig,a,r[1],!r[2],-half,half],[x,z],16)
  }
  let seed=rng(515);
  const decor=(x,z,a,type,side=1)=>{
   let t=this.cell(F(x/tile),F(z/tile)),[d]=nearWay(x,z,t.roads);
   if(d<.42||(x>-623&&x<-602&&z>-897&&z<-885&&type!==5)||t.shadows.some(o=>atLine(x,z,o[2])[0]<.8))return;
   let item=[x,z,a,type,side,seed()*4e5|0];
   // Keep the entrances visible from the street.
   if((type<=1||type===8)&&(
    (x>-1090&&x< -1051&&z< -901&&z> -927)||
    (x>842&&x<876&&z> -1109&&z< -1062)||
    (x>1211&&x<1268&&z> -940&&z< -902)||
    (x>1268&&x<1310&&z> -1760&&z< -1723)))return
   if(x>151&&x<202&&z> -1288&&z< -1248&&z-.5*x> -1359)return
   if((type===0||type===1)&&x>5250&&x<5280&&z>3023&&z<3076)return
   if(x>81&&x<560&&abs(z-.5*x+1362.1)<9)return
   if(x>2783&&x<2796&&z>-481&&z< -457)return
   if(x>-653&&x< -592&&z< -1308&&z> -1349)return
   if(t.rail.some(p=>!p.span&&atLine(x,z,p.polygon)[0]<((type<=1||type===8)?3.3:1)))return;
   if(type===14&&hypot(x-5110,z-2430)<55)return;
   if((type<=1||type===8)&&hypot(x-1024,z+528)<8.6)return;
   if((type<=1||type===8||type===16)&&(hypot(x-3736,z-1286)<6||hypot(x-1023,z+560)<12))return;
   if((type<=1||type===8)&&t.shadows.some(([id,,p])=>bespoke(id)&&atLine(x,z,p)[0]<3.2))return;
   // Leave the station canopy and the drive-through pylon clear of trees.
   if((type<=3||type===8)&&(hypot(x-3371,z-1161)<6.6||hypot(x-1026,z+577)<11))return;
   // Keep the turn into a side street in view. Test against the nearest
   // road, not just the boulevard used to space this row of palms.
   if((type===0||type===1||type===8)&&d<1.38)return;
   // A narrow trunk can clear the railway while the crown goes
   // straight through the deck. Use low planting below the spans.
   if((type===0||type===1||type===8)&&t.rail.some(p=>p.span&&(inPolygon(x,z,p.polygon)||atLine(x,z,p.polygon)[0]<2.1))){
    item[3]=type=16
   }
   t.deco.push(item);
   if(type<3||type===8)index('plants',item,[x,z],12)
   if(type===3||type===4||type===6||type===16)index('fixtures',item,[x,z],type===3?5:3)
   return true
  }
  for(const [x,z,a,w] of gates){
   const span=min(3.2,w*.37);
   const t=this.cell(F(x/tile),F(z/tile));
   if(nearWay(x,z,t.roads)[0]>span+.5)t.deco.push([x,z,a,15,span,0])
  }
  for(let [x,z] of map.trees)decor(x,z,0,1);
  let plantContext=tela(1);
  for(let [kind,p] of map.land){
   if(kind!==1)continue;
   let g=new Path2D(),left=1e6,top=1e6,right=-1e6,bot=-1e6;
   for(let i=0;i<p.length;i+=2){g.lineTo(p[i],p[i+1]);left=min(left,p[i]);right=max(right,p[i]);top=min(top,p[i+1]);bot=max(bot,p[i+1])}g.closePath();
   for(let j=0;j<min(180,(right-left)*(bot-top)/160);j++){
    let x=left+seed()*(right-left),z=top+seed()*(bot-top);
    if(plantContext.isPointInPath(g,x,z)&&(Y.raw||Y)(x,z)>9)decor(x,z,0,1)
   }
  }
  for(let [name,w,one,major,p] of open){
   let seaside=name.startsWith('Lungomare')&&major,space=seaside?13.5:major?24:42,offset=seed()*space,count=0;
   if(!name||w<4.4)continue;
   for(let k=2;k<p.length;k+=2){
    let u=p[k-2],v=p[k-1],dx=p[k]-u,dz=p[k+1]-v,l=hypot(dx,dz),a=atan2(dz,dx);
    if(l<.01)continue;
    for(;offset<=l;offset+=space){
     let x=u+dx*offset/l,z=v+dz*offset/l,s=seaside?(dx>0?1:-1):(count%2?1:-1);
     let add=(t,o,ss=s,dl=0)=>decor(x-sin(a)*ss*(w*.5+o)+dl*cos(a),z+cos(a)*ss*(w*.5+o)+dl*sin(a),a,t,ss);
     if(seaside){
      if(x>-430||x<-510)add(0,2.1);if(count%2===0)add(3,.8,s,5.5);
      if(count%3===0)add(4,3.8,s,-4);
      if(count%2===0)add(6,5.9,s,-2.8);
      if(count%4===0)add(1,11.5,s,3);
      if(count%3===2)add(5,2.3,-s,3);
      if(seed()>.35)add(5,3.8,s,3);
      if(seed()>.62)add(0,6.6,-s,-3)
     }else{
      if(major||seed()>.53)add(3,.86);
      // Move the procedural street tree down the same pavement to
      // leave the Annunziata's entrance clear from Via Roma.
      const church=name==='Via Roma'&&x>-517&&x< -507&&z< -995&&z> -1015
      if(major||seed()>.57)add(seed()>.84?0:1,2.1,-s,church?-6.5:0);
      if(seed()>.67)add(5,1.58,s,3)
     }
     count++
    }
    offset-=l
   }
  }
  for(let i=0;i<5;i++)decor(-438-i*7.7,-1002-i*1.12,.13,13);
  for(let i=0;i<5;i++)decor(-375-i*8.15,-980-i*.8,.09,13);
  for(let i=0;i<4;i++)decor(-145+i*10,-915+i*4,.41,13);
  for(let i=0;i<4;i++)decor(-401-i*9,-876+i*4.44,-.45,13);
  for(let [name,w,one,major,p] of open){
   if(p[0]<4690||p[0]>5730||p[1]<2340||p[1]>3260||w<4.6)continue;
   for(let i=2;i<p.length;i+=2){
    let a=atan2(p[i+1]-p[i-1],p[i]-p[i-2]),l=hypot(p[i+1]-p[i-1],p[i]-p[i-2]);
    for(let k=9;k<l;k+=34)decor(p[i-2]+k*cos(a)-(w*.5+1.6)*sin(a),p[i-1]+k*sin(a)+(w*.5+1.6)*cos(a),a,14)
   }
  }
  // Botanical garden between Verdi and the sea. Each pin is snapped to
  // the terrain, leaving the central pedestrian walk and its gates clear.
  for(let i=0;i<61;i++){
   let x=-600+seed()*147,z=-987+(x+600)*.136+seed()*75;
   if(z<-912+(x+600)*.115&&abs(z+952-(x+600)*.115)>4)decor(x,z,0,i%5===1?0:i%3===0?8:1)
  }
  for(let i=0;i<16;i++){
   if(i===3||i===10)continue;
   for(let s of [0,1]){
    let x=-602+i*10.15,z=(s?-910:-1006)+i*1.35;
    decor(x,z,.132,9,s?1:-1)
   }
  }
  for(let i=0;i<27;i++){
   let x=-195+i*33.3,z=-879+(x+195)*.423;
   if(i===5||i===6||i===17)continue;
   decor(x,z,.4,10);
   if(i%4===0)decor(x+4,z+3.1,.4,11);
   if(i%3===0)decor(x+7,z+1,.4,5)
  }
  // Shade canopies on the sand at Santa Teresa and on mapped lidos.
  for(let [k,p] of map.land){
   if(k!==2)continue;
   let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity,path=new Path2D();
   for(let i=0;i<p.length;i+=2){
    path.lineTo(p[i],p[i+1]);left=min(left,p[i]);right=max(right,p[i]);top=min(top,p[i+1]);bottom=max(bottom,p[i+1])
   }
   path.closePath();
   if(left<-435||left>5520)continue;
   let beachHue=F(seed()*4);
   for(let i=0;i<min(60,(right-left)*(bottom-top)/97);i++){
    let x=left+seed()*(right-left),z=top+seed()*(bottom-top);
    if(plantContext.isPointInPath(path,x,z))decor(x,z,.47,12,beachHue)
   }
  }
  // An extra strip of port furniture beside Concordia and the ferry pier.
  for(let i=0;i<14;i++){
   let x=754+i*11.4,z=-461+i*6.05;
   decor(x,z,.48,i%4===0?11:i%3===0?10:0);
   if(i%2===0)decor(x+1.9,z-2.8,.48,5)
  }
  // View corridors over the Irno and green hillside accents.
  for(let [name,w,one,major,p] of open){
   if(!major||!name||p[0]<1030||p[1]>-1100)continue;
   for(let i=2;i<p.length;i+=2){
    let dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],a=atan2(dz,dx),l=hypot(dx,dz);
    for(let k=9;k<l;k+=21){
     let s=seed()<.45?1:-1;
     decor(p[i-2]+k*cos(a)-s*(w*.5+3)*sin(a),p[i-1]+k*sin(a)+s*(w*.5+3)*cos(a),a,8)
    }
   }
  }
  // Trees and supporters occupy the paved forecourt, behind the public
  // streets. Keep the 28.5 m corridors to the turnstiles clear.
  const square=(u,v,type,side=1,angle=0)=>{
   const a=-.402,x=5374.8+u*cos(a)-v*sin(a),z=2718.05+v*cos(a)+u*sin(a);
   if(nearWay(x,z,this.cell(F(x/tile),F(z/tile)).roads)[0]>3.6)
    decor(x,z,a+angle,type,side)
  };
  for(let i=-3;i<=3;i++){
   const v=i*28.5+14.25;
   square(-120,v,8);square(-124,v+2,1);square(-118,v-3,1);
   square(-127.5,v,4,1,PI/2);square(-121,v-5.3,14);
   square(-120,v+5.35,6);square(-112,v,3,1,PI/2);
   if(i<3){
    square(-130,v+11,5,7);square(-114,v+16,5,7);square(-110,v+14.5,5,7)
   }
  }
  // The mapped footpaths on the eastern slopes of Arechi Castle run
  // through open scrub. Leave paths and switchbacks visibly separate.
  const shrubs=rng(2199);
  for(let j=0;j<93;j++){
   const x=-425+shrubs()*140,z=-1710+shrubs()*145;
   if(x< -393&&z> -1642||x< -367&&z> -1584)continue;
   const t=this.cell(F(x/tile),F(z/tile));
   if(nearWay(x,z,t.roads)[0]<3||t.paths.some(p=>atLine(x,z,p[1])[0]<2.6))continue;
   decor(x,z,0,j%4===0?8:16)
  }
  // The arc between Via Stabia and Santa Teresa widens into a public
  // terrace on the east side. Align benches and walkers with its curve.
  const promenade=(i,r,type)=>{
   const a=2.312+i*3.186/48,x=-544.952+r*cos(a),z=-729.346+r*sin(a);
   const t=this.cell(F(x/tile),F(z/tile));
   if(this.noWater(x,z)&&nearWay(x,z,t.roads)[0]>2.1)decor(x,z,a+PI/2,type)
  };
  for(const i of [18,21,25,28,30,40,42,45]){
   promenade(i,98,i%3===0?6:4);
   promenade(i+.64,98.8,5)
  }
  for(let i=41;i<=46;i++){
   promenade(i,103.5,i%2?13:6);
   promenade(i,108,i%2?5:3)
  }
  for(const [x,z,a,type] of [[-649,-688,1.12,5],[-646,-672,-.32,4],[-642,-673,-.32,5],
   [-639,-667,-.36,6],[-640,-663,-.36,0],[-637,-659,-.36,5]])decor(x,z,a,type);
  const clear=(x,z)=>{
   const t=this.cell(F(x/tile),F(z/tile))
   return nearWay(x,z,t.roads)[0]>4.55&&!t.shadows.some(([,,p])=>inPolygon(x,z,p)||atLine(x,z,p)[0]<3.2)
    &&nearWay(x,z,t.closed)[0]>4.55
    &&!t.paths.some(([,p])=>atLine(x,z,p)[0]<3.5)
    &&!t.rail.some(r=>inPolygon(x,z,r.polygon))
    &&!t.deco.some(([u,v])=>hypot(x-u,z-v)<3.15)
  }
  verges((x,z,a,type)=>{
   if(clear(x,z)&&decor(x,z,a,type))this.cell(F(x/tile),F(z/tile)).deco.push([x,z,a,19,1,0])
  })
  planting((x,z,a,type)=>{
   if(!clear(x,z))return
   if(type===20&&[-4.7,4.7].some(u=>!clear(x+u*cos(a),z+u*sin(a))))return
   decor(x,z,a,type)
  })
  schoolFrontage((x,z,a,type)=>{
   const span=type===21?3.5:type===6?1.6:0
   for(const u of span?[-span,0,span]:[0]){
    const X=x+cos(a)*u,Z=z+sin(a)*u,t=this.cell(F(X/tile),F(Z/tile))
    if(nearWay(X,Z,t.roads)[0]<(type===5?1:1.55)||t.shadows.some(([,,p])=>inPolygon(X,Z,p)||atLine(X,Z,p)[0]<1.35))return
    if(t.deco.some(([u,v,,k])=>k!==21&&hypot(X-u,Z-v)<(type===5?1.4:2.55)))return
   }
   if(decor(x,z,a,type)&&type===21){
    const t=this.cell(F(x/tile),F(z/tile))
    ;(t.barriers??=[]).push([x,z,cos(a),sin(a),span])
   }
  })
  forecourts(map.land,inPolygon,clear,lot=>{
   index('lots',lot,lot.p,2)
   for(const [x,z,a,k,parked] of lot.slots)if(parked)
    this.cell(F(x/tile),F(z/tile)).deco.push([x,z,a+(k%2?PI/2:-PI/2),18,1,k])
  })
  this.landmarks=monumenti();
  for(let m of this.landmarks){
   let x=(m.lon-14.76)*84450,z=(40.67-m.lat)*111050;
   m.object.position.set(x,Y(x,z),z);
   if(m.name==='Castello di Arechi'){
    const mesh=m.object.children[0];mesh.material=mesh.material.clone();mesh.material.fog=false;
    mesh.material.color.set(0xd5e5f4);m.radius=1720
   }
   scene.add(m.object)
  }
  this.backdrop();this.signage()
 }
 cell(i,j){
  let key=K(i,j),t=this.tiles.get(key);
  if(!t){t={i,j,roads:[],closed:[],build:[],shadows:[],areas:[],paths:[],plants:[],deco:[],cross:[],rail:[]};this.tiles.set(key,t)}return t
 }
 light(dusk){
  if(this.dusk===dusk)return;
  const repaint=!!this.dusk!==dusk;
  this.dusk=dusk;
  if(repaint){
   facade(false,dusk,this.wall);facade(true,dusk,this.shops)
  }
  this.illuminations.light(dusk);
  this.mountains.color.set(dusk?0xe4b0ba:0xffffff);
  this.markings.color.set(dusk?0xe8beb2:0xffffff);
  this.pending?.group.children[0]?.material.color.set(dusk?0xd89ba4:0xffffff);
  this.offshore.userData.light(dusk);
  this.mainland.material.color.set(this.cpu?(dusk?0xc09494:0x9abdb9):(dusk?0xffbec4:0xffffff));
  this.distant.color.set(dusk?0xffbeac:0xffffff);
  for(let m of this.live.values()){
   m.children[0].material.color.set(dusk?0xd89ba4:0xffffff);
   if(dusk&&m.userData.q&&!m.userData.lit){
    this.illuminations.add(m,m.userData.cell);m.userData.lit=true
   }
  }
 }
 // Physical wayfinding signs, grouped into one atlas and two meshes.
 signage(){
  const sites=[
   [-606,-892.72,.126,'Lungomare Trieste',0],[-522,-894,.13,'Villa Comunale',1],
   [-442,-880,-.17,'Santa Teresa',1],[-352,-899,-.096,'Palazzo di Città',1],
   [-256,-907,-.03,'Lungomare Trieste',0],[-45,-844,.395,'Embarcadero',1],
   [251,-720,.4,'Lungomare Trieste',0],[628,-561,.405,'Piazza della Concordia',0],
   [755,-494,.66,'Terminal traghetti',1],[-404,-881,2.7,'Piazza della Libertà',1],
   [-564.2,-835.5,1.67,'Crescent',1],[-625,-1026,3.22,'Teatro Verdi',1],
   [-381,-993,3.25,'Via Roma',0],[-483,-1007,3.26,'SS. Annunziata',1],
   [-170,-940,3.51,'Centro storico',1],[121,-824,3.53,'Via Roma',0],
   [1609,-107,.58,'Forte La Carnale',1],[1840,53,.607,'Lungomare Marconi',0],
   [2733,684,.61,'Pastena',0],[1308,-1446,-1.16,'Fratte',0],
   [-400.4,-1562.2,-2.36,'Castello di Arechi',1],
   [-41.098,-1147.102,.276,'Duomo di Salerno',2]
  ];
  const c=tela(384,sites.length*80),b=new Batch(),face=new Batch();
  sites.forEach(([x,z,a,name,tour],i)=>{
   const plaque=tour===2,y=plaque?this.Y(-44.9,-1137.1):this.Y(x,z);
   const w=plaque?3.95:i===0?4.28:name.length>17?3.96:3.37,h=plaque?.76:i===0?.97:.77;
   const left=sin(a),right=cos(a),bottom=plaque?1.31:2.42;
   const pt=(u,v,q=0)=>[x-left*u+right*q,y+bottom+v,z+right*u+left*q];
   c.save();c.translate(0,i*80);
   c.fillStyle=plaque?'#163957':tour?'#854322':'#145290';c.fillRect(0,0,384,80);
   c.strokeStyle=plaque?'#ffe09a':'#fff7e0';c.lineWidth=3;c.strokeRect(5,5,374,70);c.fillStyle='#fffbec';
   c.font=plaque?'700 41px Georgia, serif':'700 36px sans-serif';c.textAlign='center';c.fillText(name,192,53,347);
   c.restore();
   b.box(x,y+bottom,z,w,h,.064,plaque?0xb58442:0x405254,a+PI/2);
   if(!plaque)for(let s of [-1,1]){
    let [X,,Z]=pt(s*w*.34,0),H=this.Y(X,Z)-.2;
    b.pole(X,H,Z,.054,y+bottom-H,0x667878)
   }
   for(const s of [-1,1])face.quad(pt(-s*w/2,0,-s*.038),pt(s*w/2,0,-s*.038),pt(s*w/2,h,-s*.038),pt(-s*w/2,h,-s*.038),0xffffff,1,.985/sites.length,0,1-(i+1)/sites.length+.007/sites.length)
  });
  this.scene.add(b.mesh(),face.mesh(new T.MeshBasicMaterial({map:texture(c)})))
 }
 backdrop(){
  let hills=new Map,Y=this.Y.raw||this.Y,grid=this.cpu?168:126,seed=rng(528);
  const plan=this.cpu?null:panoramaPlan(this.map),uv=planUV(0,0),du=planUV(grid,0)[0]-uv[0];
  for(let x=-9200;x<13400;x+=grid)for(let z=-10500;z<8200;z+=grid){
   let a=Y(x,z),d=Y(x+grid,z),e=Y(x+grid,z+grid),f=Y(x,z+grid);
   if(max(a,d,e,f)<6)continue;
   let key=K(F(x/3024),F(z/3024));
   if(!hills.has(key))hills.set(key,new Batch());
   let b=hills.get(key);
   let col=new T.Color(plan?0xd4e6cc:0x6da591).lerp(new T.Color(plan?0x9ec4fa:0x6d93b0),clamp((a+e)/1100,0,1)).multiplyScalar(.92+seed()*.13+clamp((f-a)/440,-.12,.12));
   const [u,v]=planUV(x,z);
   b.quad([x,a-18,z],[x+grid,d-18,z],[x+grid,e-18,z+grid],[x,f-18,z+grid],col,plan?du:0,-du,u,v)
  }
  let terrain=this.mountains=new T.MeshBasicMaterial({side:T.DoubleSide,map:plan,vertexColors:true,fog:false});
  for(let b of hills.values())this.scene.add(b.mesh(terrain));
  this.offshore=water();this.scene.add(this.offshore);
  this.mainland=mainland(this.map.coast,plan);this.scene.add(this.mainland);
  let boats=new Batch();
  for(let i=0;i<55;i++){
   let x=-620+seed()*4500,z=-836+max(0,x+130)*.425+max(0,x-1250)*.35+seed()*200+80;
   if(i<14){x=-60+i*51;z=-690+i*21+seed()*61}
   if(i<4){x=95+i*56;z=-716+i*25+[14,23,3,26][i]}
   if(this.noWater(x,z))continue;
   boat(boats,x,max(1.05,Y(x,z)),z,i<4?1.55+i*.21:.76+seed()*1.45)
  }
  this.boats=boats.mesh();this.scene.add(this.boats);
  // Moorings and two passenger boats on the waterfront, separated by basin.
  const ferries=new Batch();
  for(let [x,z,a] of [[610,-395,.18],[-506,-523,-.33]]){
   let y=max(1.05,Y(x,z));
   const part=(s,h,w,H,d,col)=>ferries.box(x-s*sin(a),y+h,z+s*cos(a),w,H,d,col,a);
   part(0,-1.4,11,2.9,42,0x244e7a);part(0,1.35,11.4,2.8,43.3,0xfffcf4);
   part(-1,4,10.56,2,37.9,0x277499);part(-1,5.84,10.93,.62,38.52,0xfff1d8);
   part(-5,6.43,9.1,2.35,23.14,0xfffef2);part(-12,7.44,9.34,1.32,10,0x294762);
   part(-12,8.76,9.88,.67,10.55,0xfffbeb);part(5,6.4,4.2,5.55,4.7,0xd6462d);
   for(let i=-5;i<=5;i++)part(i*3.1,4,10.67,1.91,.37,0xf5ebd9)
  }
  for(let [x,z,l] of [[-378,-605,6],[193,-682,7],[367,-594,6],[541,-492,5],[887,-281,8]]){
   for(let i=0;i<l;i++){
    let X=x+i*10,Z=z+i*5+seed()*8;
    if(!this.noWater(X,Z))boat(ferries,X,max(1.04,Y(X,Z)),Z,.95+seed()*.67)
   }
  }
  this.quay=docks(this.Y,this.cpu);this.scene.add(ferries.mesh(),this.quay);
  // An inset shell inside selected OSM footprints stays behind the detailed
  // facades when a tile streams in. No camera-coordinate cut across town.
  const chunks=new Map();
  for(const [id,h,p] of this.map.buildings){
   if(skip.has(id)||cathedral.has(id)||bespoke(id)||sheds.has(id)||p.length>24)continue;
   const y=Y(p[0],p[1]);
   const shore=y<28&&p[1]>max(-1050,p[0]*.63-1410);
   if(id%(this.cpu?11:shore?4:6)!==0)continue;
   if(h<5&&y<37||h<2||y>260)continue;
   let x=0,z=0;
   for(let j=0;j<p.length;j+=2){x+=p[j];z+=p[j+1]}
   x*=2/p.length;z*=2/p.length;
   const key=K(F(x/1680),F(z/1680));
   if(!chunks.has(key))chunks.set(key,new Batch());
   const b=chunks.get(key),top=Y(x,z)+3.35*h-1.6;
   const bottom=min(0,top-3.35*h-22);
   const pos=(j,v)=>[x*.16+p[j]*.84,v,z*.16+p[j+1]*.84];
   for(let j=0;j<p.length;j+=2){
    const k=(j+2)%p.length;
    const col=skylineColour(y,id+j/2);
    const repeat=max(1,Math.round(hypot(p[k]-p[j],p[k+1]-p[j+1])*.212))*.25;
    b.quad(pos(j,bottom),pos(k,bottom),pos(k,top),pos(j,top),col,repeat,(top-bottom)/26.8,0,(bottom-top+3.35*h)/26.8);
    b.tri(pos(j,top),pos(k,top),[x,top,z],0xbea798,[0,0,0,0,0,0]);
   }
  }
  this.distant=new T.MeshBasicMaterial({vertexColors:true,map:distantWall(),side:T.DoubleSide,fog:false});
  for(const b of chunks.values())this.scene.add(b.mesh(this.distant))
 }
 noWater(x,z){if(!this.test)this.test=tela(2);return !this.test.isPointInPath(this.coast,x,z)}
 *ground(t,quality,job){
  let x=t.i*tile,z=t.j*tile,size=quality===2?(this.cpu?768:1024):quality?448:192,scale=size/tile,c=tela(size);
  const R=rng(K(t.i,t.j)*741);
  // Raster lines alone are narrower than a texel at street level. A single
  // batch sharpens the nearest paint without enlarging the terrain maps.
  const paint=quality===2&&!this.cpu?new TileBatch():null;
  const stones=quality===2?c.createPattern(this.paving,'repeat'):null;
  const flags=quality?c.createPattern(this.flags,'repeat'):null
  stones?.setTransform?.({a:.13,d:.14})
  flags?.setTransform?.({a:.125,d:.125})
  c.scale(scale,scale);c.translate(-x,-z);c.fillStyle='#dacbb4';c.fillRect(x,z,tile,tile)
  const walls=quality&&new Path2D()
  if(quality&&t.shadows.length){
   for(const [id,,p] of t.shadows){
    if(skip.has(id)||bespoke(id)||cathedral.has(id))continue
    walls.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)walls.lineTo(p[i],p[i+1])
    walls.closePath()
   }
   c.lineJoin='round';c.lineWidth=22;c.strokeStyle=flags;c.stroke(walls)
  }
  hillside(c,x,z,this.Y.raw||this.Y);
  if(job&&performance.now()>=job.until)yield;
  frontageGround(c,x,z,tile);
  for(let [i,p] of t.areas){
   const surface=i===4&&squareSurface(p)
   linea(p,c)
   c.fillStyle=surface==='slab'?flags||'#dacbb4':surface==='sett'?'#9b8e82':['','#82b964','#ffda9d','#55b2cd','#c4b8ac'][i]
   c.fill()
   if(surface==='sett'&&stones){c.fillStyle=stones;c.fill()}
  }
  schoolGround(c,x,z,tile)
  if(t.lots)paintParking(c,t.lots,quality);
  gardenWater(c,x,z);
  if(x+tile>1300&&x<1420&&z+tile> -1800&&z< -1720){
   c.save()
   linea([1304,-1759,1316,-1778,1329,-1769,1398,-1797,1418,-1740,1407,-1723,1308,-1734],c)
   c.fillStyle='#85b963';c.fill();c.clip()
   c.strokeStyle='#e2c289';c.lineWidth=3.5
   c.beginPath();c.arc(1327,-1757,8,0,Math.PI*2);c.stroke()
   c.beginPath();c.moveTo(1301,-1754);c.lineTo(1320,-1757)
   c.moveTo(1335,-1757);c.lineTo(1397,-1764)
   c.moveTo(1327,-1749);c.lineTo(1327,-1743);c.lineTo(1354,-1743);c.lineTo(1354,-1759);c.stroke()
   c.restore()
  }
  if(t.i===1&&t.j===-10){
   linea([155,-1274,166,-1274,197,-1256,198,-1249,174,-1246,155,-1261],c)
   c.fillStyle='#cec1ac';c.fill()
  }
  for(const part of t.rail){
   linea(part.polygon,c);c.fillStyle=part.span?'#665e56':'#827b69';c.fill()
   c.lineWidth=3.8;c.strokeStyle='#665b473a';c.stroke()
  }
  for(const [cx,cz,a,w,d] of [[3756,1246,1.2,54,24],[5448.6,2436.4,.376,62,47]]){
   if(x+tile<cx-70||x>cx+70||z+tile<cz-70||z>cz+70)continue
   c.save();c.translate(cx,cz);c.rotate(a)
   c.fillStyle='#b8afa1';c.fillRect(-w/2,0,w,d)
   c.fillStyle='#e6d9c3'
   for(let j=-w/2;j<w/2;j+=3.4)c.fillRect(j,0,.12,d)
   for(let j=1;j<d;j+=3.4)c.fillRect(-w/2,j,w,.12)
   c.fillStyle='#d5c9b9';c.fillRect(-3.1,0,6.2,d+14)
   c.fillStyle='#d5ad63';c.fillRect(1.8,0,.52,d+14)
   c.restore()
  }
  if(x+tile>5070&&x<5220&&z+tile>2370&&z<2490){
   c.save();c.translate(5129,2441);c.rotate(-.827);
   c.fillStyle='#b8aaa1';c.fillRect(-32,-18,98,19);
   c.fillStyle='#d5c9b8';
   for(let j=-31;j<66;j+=4)c.fillRect(j,-18,.32,19);
   for(let j=-17;j<1;j+=3)c.fillRect(-32,j,98,.19);
   c.restore()
  }
  if(x+tile>5190&&x<5360&&z+tile>2630&&z<2880)forecourt(c);
  const centro=x<890&&x>-950&&z<-310&&z>-1450;
  let stroke=(p,w,col)=>{linea(p,c);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
  if(centro){
   linea(villa,c);c.fillStyle='#649648';c.fill();c.strokeStyle='#cbb38f';c.lineWidth=1.6;c.stroke();
   if(x<-394&&x>-768&&z<-600&&z>-895){
    c.save();c.beginPath();c.arc(-545,-729,78,0,2*PI);c.clip();c.fillStyle='#e7d2ad';c.fill();
    c.translate(-545,-729);c.rotate(-.8);
    for(let i=-6;i<=6;i++){
     c.fillStyle='#9e8a73';c.fillRect(i*14,-80,.8,160);c.fillRect(-80,i*14,160,.8)
    }
    for(let i=0;i<12;i++){
     c.beginPath();c.moveTo(0,-29);c.lineTo(3,-7);c.lineTo(0,0);c.lineTo(-3,-7);c.fillStyle=i%2?'#9c7d69':'#b99b80';c.fill();c.rotate(PI/6)
    }
    c.restore()
   }
  }
  if(this.Y(x,z)<25){
   c.fillStyle='#199fc4';c.fill(this.coast);
   c.lineWidth=6;c.strokeStyle='#67d6d3';c.stroke(this.coast);c.lineWidth=1.6;c.strokeStyle='#ddffed';c.stroke(this.coast);
   if(quality&&(t.water??=(!this.noWater(x,z)||!this.noWater(x+128,z)||!this.noWater(x,z+128)||!this.noWater(x+128,z+128)))){
    c.save();c.clip(this.coast);
    for(let i=0;i<410;i++){c.fillStyle=i%4?'#0c75af55':'#f1ffffaa';c.fillRect(x+tile*R(),z+tile*R(),.6+R()*3,.12+.31*R())}
    c.restore()
   }
  }
  c.lineJoin='round';c.lineCap='round';
  for(let [k,p] of t.paths){
   stroke(p,[1.55,3,7,5.5,4.2][k],['#f5e1c4','#8c877e','#5caabb','#d0bfa5','#f2dfc0'][k]);
   if(k===1)stroke(p,1.42,'#555b62')
  }
  let roads=t.roads;
  for(const road of t.closed){
   const [name,w,,,p]=road,route=express(name)
   if(route){paintExpress(c,road,route,stroke);continue}
   stroke(p,w+.58,'#b1aa9c');stroke(p,w,'#c7bcac')
  }
  // Replay the complete network at each width, so a minor street
  // cannot leave a kerb, dark seam or gutter across a through road.
  const widths=new Map();
  for(const [,w,,,p] of roads){
   let path=widths.get(w);
   if(!path){path=new Path2D();widths.set(w,path)}
   path.moveTo(p[0],p[1]);
   for(let i=2;i<p.length;i+=2)path.lineTo(p[i],p[i+1])
  }
  const borders=(extra,ink)=>{
   c.strokeStyle=ink;
   for(const [w,path] of widths){c.lineWidth=w+extra;c.stroke(path)}
  };
  borders(4,'#a69b8a');
  borders(3.67,'#e4d6c4');
  if(quality===2){
   c.lineCap='butt';
   c.setLineDash([.095,1.12]);
   borders(3.65,'#645a4766');
   c.setLineDash([]);c.lineCap='round'
  }
  avenueGround(c,roads,stroke)
  schoolMedian(c,x,z,tile)
  borders(.91,'#b6ad9e');
  borders(.73,'#fff0d6');
  borders(.34,'#4c4547');
  borders(0,'#595963');
  borders(-.4,'#6d707b');
  if(job&&performance.now()>=job.until)yield;
  if(roads.some(r=>r.stone)){
   for(const r of roads)if(r.stone){
    stroke(r[4],r[1]-.18,r.stone==='sett'?'#90827c':'#a39787')
    if(stones)stroke(r[4],r[1]-.18,stones)
   }
   // Finish the stone at the mouth, not halfway across the other lane.
   for(const r of roads)if(!r.stone)stroke(r[4],r[1]-.4,'#6d707b')
  }
  if(quality){
   c.lineCap='butt';
   for(let road of roads){
    if(job&&performance.now()>=job.until)yield;
    const [name,w,one,major,p]=road;
    if(w<5)continue;
    let lungo=name.startsWith('Lungomare'),roma=name==='Via Roma',centred=!one||w>7.5;
    const divided=centred||lungo&&w>=6.8;
    let distance=road.startS;
    for(let i=2;i<p.length;i+=2){
     let dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],len=hypot(dx,dz);
     if(len<.1)continue;
     const x0=p[i-2],z0=p[i-1],ux=dx/len,uz=dz/len;
     const k=road.firstIndex+i-2,from=road.cuts?.[k]||0,to=len-(road.cuts?.[k+1]||0);
     const owned=u=>F((x0+ux*u)/tile)===t.i&&F((z0+uz*u)/tile)===t.j;
     const pt=(u,v)=>{
      const X=x0+ux*u-uz*v,Z=z0+uz*u+ux*v;
      return [X,this.Y(X,Z)+.017,Z]
     };
     const stripe=(a,b,v,width,col)=>{
      if(b<=a||!owned((a+b)*.5))return;
      const l=v-width*.5,h=v+width*.5;
      paint.quad(pt(a,l),pt(a,h),pt(b,h),pt(b,l),col)
     };
     const runs=(divided||major&&one)&&t.cross.length&&to>from&&paintRuns(t.cross,x0,z0,ux,uz,from,to)
     c.save();c.translate(x0,z0);c.rotate(atan2(dz,dx));
     if(divided&&to>from){
      c.save();c.lineWidth=.14;
      c.strokeStyle=centred?'#ebe2d3':'#d7d4caac';
      if(paint)c.globalAlpha=.38;
      const on=centred?2.9:1.9,period=centred?6.7:6
      c.setLineDash([on,period-on])
      const centre=(a,b)=>{
       c.lineDashOffset=distance+a
       c.beginPath();c.moveTo(a,0);c.lineTo(b,0);c.stroke()
       if(paint)for(let u=a-(distance+a)%period;u<b;u+=period)stripe(max(a,u),min(b,u+on),0,.136,0xe9e0ca)
      }
      if(runs)for(let j=0;j<runs.length;j+=2)centre(runs[j],runs[j+1])
      else centre(from,to)
      c.restore()
     }
     distance+=len;
     const radius=w*.5-.34
     const first=from===0&&edgeJoin(p,i-2,radius),last=to===len&&edgeJoin(p,i,radius)
     for(let dir of [-1,1]){
      const edge=radius*dir
      const a=from+(first&&first.arc*dir>=0?first.cut*dir:0)
      const b=to-(last&&last.arc*dir>=0?last.cut*dir:0)
      if(to<=from||b<=a)continue
      c.fillStyle=paint?'#fbf4e355':'#fbf4e3df';
      c.fillRect(a,edge-.0625,b-a,.125)
      if(paint)for(let u=a;u<b;u+=3)stripe(u,min(b,u+3),edge,.124,0xfff4df)
      if(last&&last.arc*dir<0){
       c.strokeStyle='#fbf4e3df';c.lineWidth=.125;c.beginPath()
       c.arc(len,0,radius,dir*PI/2,dir*PI/2+last.arc,last.arc<0);c.stroke()
      }
      if(quality===2){
       c.fillStyle='#35334436';c.fillRect(a,dir*(w*.5-.04),b-a,-dir*.21)
      }
     }
     if(len>10&&major&&one){
      c.fillStyle='#252b3a19';
      for(let d of [-1,1])for(let f of [-1,1])c.fillRect(0,d*w*.23+f*.62,len,.27);
      const u=max(3,from+.5)
      if(((i+road.firstIndex)%8===0||len>38)&&!roma&&to-from>7&&
       (!runs||runs.some((a,i)=>!(i%2)&&u>=a&&u+2.74<=runs[i+1]))){
       c.fillStyle=paint?'#eee6d44a':'#eee6d4';
       for(let d of divided?[-1,1]:[0]){
        const y=d*w*.25;
        c.fillRect(u,y-.10,1.58,.2);c.beginPath();c.moveTo(u+1.5,y-.48);c.lineTo(u+2.74,y);c.lineTo(u+1.5,y+.48);c.fill();
        if(paint&&owned(u+1.35)){
         paint.quad(pt(u,y-.1),pt(u,y+.1),pt(u+1.5,y+.1),pt(u+1.5,y-.1),0xf5ebd7);
         paint.tri(pt(u+1.5,y-.48),pt(u+1.5,y+.48),pt(u+2.74,y),0xf5ebd7)
        }
       }
      }
     }
     if(quality===2&&len>13&&nearWay(x0+ux*8+uz*(w*.5-.34),z0+uz*8-ux*(w*.5-.34),roads)[0]>-.48){
      c.fillStyle='#282a3691';c.fillRect(7.5,-w/2+.11,.98,.44);c.fillStyle='#b9b8b2';
      for(let j=0;j<7;j++)c.fillRect(7.56+j*.137,-w/2+.13,.043,.4);
      // Keep drainage covers at the kerb. A dark disk in a turning lane
      // is indistinguishable from a pothole at phone resolution.
      if(paint&&owned(8)){
       const edge=-w*.5+.14;
       stripe(7.5,8.48,edge+.2,.4,0x464851);
       for(let k=0;k<6;k++)stripe(7.58+k*.15,7.63+k*.15,edge+.2,.36,0x99978f)
      }
     }
     c.restore()
    }
   }
   if(job&&performance.now()>=job.until)yield;
   for(const [px,pz,sig,a,w,both,left,right] of t.cross){
    const sharp=paint&&F(px/tile)===t.i&&F(pz/tile)===t.j;
    const U=cos(a),V=sin(a);
    const at=(u,v)=>{
     const x=px+u*U-v*V,z=pz+u*V+v*U;
     return [x,this.Y(x,z)+.024,z]
    };
    const bar=(u,v,l,h)=>{
     c.fillRect(u,v,l,h);
     if(sharp)paint.quad(at(u,v),at(u+l,v),at(u+l,v+h),at(u,v+h),0xfff9df)
    };
    c.save();c.translate(px,pz);c.rotate(a);c.fillStyle=paint?'#fff5dfa6':'#fff5dfed';
    const span=right-left-.44,n=max(3,Math.floor(span/.86)),pitch=span/n;
    for(let j=0;j<n;j++)bar(sig?.84:-1.31,left+.22+(j+.25)*pitch,sig?2.84:2.62,pitch*.5);
    if(sig){
     const stop=w*.5-.25;
     for(let v=both?.08:-stop;v<stop;v+=1.25)bar(-.36,v,.34,min(1.25,stop-v))
    }
    c.restore()
   }
   c.fillStyle='#19283c69'
   for(const part of t.rail)if(part.span){linea(part.polygon,c);c.fill()}
   if(t.posts){
    c.lineWidth=.73;c.strokeStyle='#1f22394a'
    for(const p of t.posts){linea(p,c);c.stroke()}
   }
   for(let [id,h,p] of t.shadows){
    if(job&&performance.now()>=job.until)yield;
    c.fillStyle='#23335940';c.save();c.translate(h*1.52,-h*1.2);linea(p,c);c.fill();c.restore();
    c.fillStyle='#423b303d';linea(p,c);c.fill();
    if((this.Y.raw||this.Y)(p[0],p[1])>32){
     c.lineWidth=1.36;c.strokeStyle='#51493540';c.stroke()
    }
   }
   // Contact shadow hugs the actual footprint even on the sunlit
   // side. Batch complete outlines, avoiding canvas filters on phones.
   c.lineWidth=2.2;c.strokeStyle='#352b381c';c.stroke(walls)
   c.lineWidth=.85;c.strokeStyle='#32253238';c.stroke(walls)
   if(quality===2){c.lineWidth=.29;c.strokeStyle='#30233755';c.stroke(walls)}
   for(let [x,z,a,k] of t.plants){
    if(job&&performance.now()>=job.until)yield;
    c.fillStyle='#1d374d55';c.strokeStyle='#2936494f';c.lineWidth=.25;c.beginPath();c.moveTo(x,z);c.lineTo(x+2.7,z-2.2);c.stroke();
    if(!k)for(let i=0;i<12;i++){
     c.beginPath();c.ellipse(x+3.1+1.14*cos(i*2.4),z-2.5+.89*sin(i*2.4),1.37,.31,i*2.4,0,7);c.fill()
    }else{c.beginPath();c.ellipse(x+2.6,z-1.6,2.7,2.2,0,0,7);c.fill()}
    if(quality===2){
     c.fillStyle='#1f2c3c28';c.beginPath();c.arc(x,z,.92,0,2*PI);c.fill()
     c.fillStyle='#4b382d88';c.beginPath();c.arc(x,z,.53,0,2*PI);c.fill()
    }
   }
   if(quality===2&&t.fixtures){
    c.lineCap='round';c.lineWidth=.16;c.strokeStyle='#1f2c3c4a';c.fillStyle='#18284247'
    for(const [x,z,a,type,side] of t.fixtures){
     c.beginPath()
     if(type===3){
      c.moveTo(x,z)
      if(classicLamp(x,z)){
       c.lineTo(x+1.9,z-1.5)
       c.moveTo(x+1.9-cos(a)*.83,z-1.5-sin(a)*.83);c.lineTo(x+1.9+cos(a)*.83,z-1.5+sin(a)*.83)
      }else{
       c.lineTo(x+2.55,z-1.9);c.lineTo(x+2.55+sin(a)*side*1.28,z-1.9-cos(a)*side*1.28)
      }
      c.stroke();c.beginPath();c.arc(x,z,.25,0,2*PI)
     }else if(type===16)c.ellipse(x+.27,z-.2,1.52,1.15,0,0,7)
     else c.ellipse(x+.3,z-.26,type===4?1.32:1.9,.63,a,0,7)
     c.fill()
    }
   }
   c.resetTransform();c.fillStyle=c.createPattern(this.noise,'repeat');c.fillRect(0,0,size,size)
  }
  if(job&&performance.now()>=job.until)yield;
  const g=terrain(x,z,quality,this.Y);
  let mat=new T.MeshBasicMaterial({map:texture(c),side:T.DoubleSide,color:this.dusk?0xd89ba4:0xffffff}),mesh=new T.Mesh(g,mat);
  if(paint?.length){
   const lines=paint.mesh(this.markings);lines.renderOrder=-3;mesh.add(lines)
  }
  mesh.userData.unique=true;return mesh
 }
 // Streaming may suspend between buildings and street fixtures. The old
 // tile stays live until all of the new meshes can be installed together.
 *buildTile(t,q,job=null){
  const group=job?.group||new T.Group(),b=new TileBatch(!q),walls=new TileBatch(true),doors=new TileBatch(true),Y=this.Y;
  upland(t,Y.raw||Y);
  group.add(yield* this.ground(t,q,job));
  if(t.frames)for(const frame of t.frames)underpass(b,Y,frame,q===2)
  const block=[]
  for(let [id,h,p] of t.build){
   if(job&&performance.now()>=job.until)yield;
   const dock=sheds.has(id);
   if(dock)h=min(h,2);
   const random=rng(id),x0=p[0],z0=p[1],classic=x0<960&&z0<-420&&z0>-1650;
   const seafront=classic&&z0>-970&&z0<x0*.41-730;
   const beach=x0>1760&&z0>x0*.66-1475;
   const civic=palazzi[id],industry=dock||!classic&&(h<=2&&p.length<16&&x0>3850||x0<-840&&z0>-850);
   const finish=plasterSeed(id),valley=x0>1040&&x0<2190&&z0<-1020&&z0>-3110
   const palette=classic?muro:beach?marconi:valley?irno:caseModerne;
   let col=civic?civic[0]:industry?0xd4dedf:palette[(F(random()*palette.length)+finish)%palette.length],roof=random()>.42?0xc37651:0xdbad88;
   let area=0,base=0,low=1e6,high=0,poly=[];
   for(let i=0;i<p.length;i+=2){
    let x=p[i],z=p[i+1],y=Y(x,z);area+=x*p[(i+3)%p.length]-z*p[(i+2)%p.length];base+=y;low=min(low,y);high=max(high,y);poly.push(new T.Vector2(x,z))
   }
   base=base*2/p.length;let top=max(base+h*3.35,high+2.6);
   const terraced=base>32&&high-low>2.3;
   const foundation=low-4;
   const awn=(beach?[0x177ca4,0x1d8f8b,0xf5a333,0x28598b,0xe75742]:[0xe05340,0x178477,0xe68c37,0x367f9c,0xa64032])[F(random()*5)];
   let dir=area>0?1:-1,urban=h>=3&&base<65;
   let kind=civic?civic[1]:industry?7:classic?(id%5===1?2:id%4===0?1:id%11===2?3:0):h>=5?4+id%2:h===1?6:id%4===1?1:id%3===0?0:4;
   if(!q)roof=0xbea798;
   const dwelling=!industry&&!civic&&h<=3&&p.length<=32
   const commercial=urban&&!industry&&!civic&&(id%4!==0||seafront||beach);
   for(let i=0;i<p.length;i+=2){
    if(job&&!(i%8)&&performance.now()>=job.until)yield;
    let x=p[i],z=p[i+1],X=p[(i+2)%p.length],Z=p[(i+3)%p.length],dx=X-x,dz=Z-z,l=hypot(dx,dz),a=atan2(dz,dx),nx=sin(a)*dir,nz=-cos(a)*dir;
    if(l<.05)continue;
    let face=(dest,y,Y,col,rep=0,V=1,S=0,T=0)=>dest.quad([x,y,z],[X,y,Z],[X,Y,Z],[x,Y,z],col,-rep*dir,V,S,T);
    if(!q){
     const repeat=max(1,Math.round(l*.212))*.25;
     face(b,foundation,top,skylineColour(base,id+i/2),repeat,(top-foundation)/26.8,0,(foundation-top+3.35*h)/26.8);
     continue
    }
    if(l<1.6){face(b,foundation,top,col);continue}
    const count=max(1,Math.round(l/(industry?6:civic?4.22:3.85)));
    const lo=Y(x,z),hi=Y(X,Z),delta=hi-lo,w=l/count;
    // A block on a hill can have a level frontage on the uphill street.
    // Keep stepped masonry on the steep sides and at blind walls.
    let exposed=false;
    const doorway=dwelling&&l>5&&w>2.65&&abs(delta)/l<.13&&top-max(lo,hi)>2.47
    if(q===2&&l>3&&l<114&&(!terraced||doorway)){
     const [d]=nearWay((x+X)/2+nx*1.5,(z+Z)/2+nz*1.5,t.roads);
     exposed=d>-.9&&d<13
    }
    const porch=doorway&&exposed
    if(terraced&&!porch){
     const bottom=low+1.24,levels=max(1,Math.round((top-bottom)/3.35)),step=(top-bottom)/levels;
     const row=h>3&&id%3===1?1:kind;
     face(b,foundation,bottom,0xaa8e76);
     for(let f=0;f<levels;f++){
      const y=bottom+step*f;
      face(walls,y,y+step,col,count/4,.123,(i+id+f)%4/4,.876-row*.125)
     }
     if(q===2&&l>2.65){
      b.box((x+X)/2,top-.25,(z+Z)/2,l+.25,.32,.6,0xfff0d7,a);
      footing(b,Y,x,z,X,Z,nx,nz)
     }
     continue
    }
    const shop=terraced?finish%8:F(random()*8),main=id%count;
    let start=min(top,max(porch?-Infinity:base+3.45,(hi+lo)/2+3.12));
    if(porch&&top-start<2.1)start=top;
    // Leave room for unlettered windows beside the entrance. A single
    // shop occupies several bays, especially outside the historic centre.
    const spacing=classic||seafront?2:beach?3:4;
    // Step down with the street instead of leaving shop doors floating
    // above an averaged building base on the hillsides.
    const floor=u=>min(start-1.6,lo+u*delta-.2);
    const sills=exposed&&(urban||industry||porch)&&shopSills(Y,x,z,dx,dz,lo,hi,count,start-1.6)
    if(!sills)b.quad([x,foundation,z],[X,foundation,Z],[X,floor(1),Z],[x,floor(0),z],0x958779);
    if(urban||industry||porch){
     for(let j=0;j<count;j++){
      let u=j/count,v=(j+1)/count,x1=x+u*dx,z1=z+u*dz,x2=x+v*dx,z2=z+v*dz;
      const bay=j+(id%spacing)
      const sign=commercial&&w>2.5&&j!==main&&bay%spacing===1?
       shopIndex(block,(x1+x2)/2,(z1+z2)/2,(shop+3*F(bay/spacing))%8):-1;
      const window=classic||seafront||(id+j)%4!==2?14+((id+F(bay/spacing))%2):12+id%2
      const n=civic?(j===main?9:civic[2]):industry?13:j===main?8+id%4:sign>=0?sign:window;
      const y1=sills?sills[j]:floor(u),y2=sills?sills[j+1]:floor(v)
      if(sills)b.quad([x1,foundation,z1],[x2,foundation,z2],[x2,y2,z2],[x1,y1,z1],0x958779)
      if(porch&&j!==main&&!urban){
       walls.quad([x1,y1,z1],[x2,y2,z2],[x2,start,z2],[x1,start,z1],col,-dir*.25,.123,((i+id+j)%4+(dir>0?1:0))*.25,.876-kind*.125)
       continue
      }
      if(porch&&j===main&&start-max(y1,y2)>2.35){
       const cx=(x1+x2)/2,cz=(z1+z2)/2
       // A short projecting lintel and a brass lamp.
       // Do not extend the threshold or landing onto the carriageway.
       const tile=finish%3===0?0x365856:0xa65439
       const span=w*.76,cap=start-.29
       b.box(cx+nx*.15,cap-.12,cz+nz*.15,span,.09,.38,0x72523e,a)
       b.box(cx+nx*.18,cap-.045,cz+nz*.18,span+.1,.085,.48,tile,a)
       const u=(finish%2?1:-1)*.39
       b.box(cx+(x2-x1)*u+nx*.09,cap-.56,cz+(z2-z1)*u+nz*.09,.18,.21,.19,0xffe7ac,a)
       b.box(cx+(x2-x1)*u+nx*.09,cap-.35,cz+(z2-z1)*u+nz*.09,.25,.07,.27,0x293d43,a)
      }
      doors.quad([x1,y1,z1],[x2,y2,z2],[x2,start,z2],[x1,start,z1],col,-dir*.248,.248,(n%4+(dir>0?1:0))*.25+dir*.001,.751-F(n/4)*.25);
      if(exposed&&sign>=0&&(j+id)%3!==0){
       const xc=(x1+x2)/2,zc=(z1+z2)/2,bot=min(start-.55,(y1+y2)*.5+2.95);
       const pt=(s,L,y)=>[xc+dx/l*s+nx*L,y,zc+dz/l*s+nz*L];
       for(let n=0;n<7;n++){
        const a=w*(n/7-.5),d=a+w/7,color=n%2&&id%3!==0?0xfff1de:awn;
        b.quad(pt(a,.03,bot+.43),pt(d,.03,bot+.43),pt(d,1.26,bot),pt(a,1.26,bot),color);
        b.quad(pt(a,1.26,bot),pt(d,1.26,bot),pt(d,1.26,bot-.25),pt(a,1.26,bot-.25),color)
       }
      }
     }
    }else walls.quad([x,floor(0),z],[X,floor(1),Z],[X,start,Z],[x,start,z],col,-count/4*dir,.123,(i+id)%4/4,.876-kind*.125);
    if(start<top-.2){
     const n=max(1,Math.round((top-start)/3.35)),step=(top-start)/n;
     for(let f=0;f<n;f++){
      const row=civic&&f===0&&civic[1]===2?3:kind;
      face(walls,start+step*f,start+step*(f+1),col,count/4,.123,(i+id+f)%4/4,.876-row*.125)
     }
    }else if(start<top)face(b,start,top,col);
    if(q===2&&l>2.65){
     b.box((x+X)/2,top-.25,(z+Z)/2,l+.25,.32,.6,0xfff0d7,a);
     if(urban)b.box((x+X)/2,start-.12,(z+Z)/2,l+.03,.17,.4,0xfff2d5,a);
     if(!exposed||!urban||top-start<2.1)continue;
     const classicBay=kind===2||kind===3,modern=kind===4||kind===5;
     const point=(u,y,v)=>[x+dx*u+nx*v,y,z+dz*u+nz*v];
     if(classicBay){
      const cornice=civic?0xfef1d4:0xf9dab5;
      for(let j=0;j<=count;j+=civic?1:count){
       let u=j/count,thick=j===0||j===count?.54:.27;
       b.box(x+dx*u+nx*.11,start,z+dz*u+nz*.11,thick,top-start-.3,.38,cornice,a);
       b.box(x+dx*u+nx*.16,top-.89,z+dz*u+nz*.16,thick+.26,.42,.49,cornice,a)
      }
      b.box((x+X)/2,top-.5,(z+Z)/2,l+.29,.16,.91,0xf5c38e,a);
     }
     if(id%5===0&&!civic)continue;
     const step=(top-start)/max(1,Math.round((top-start)/3.35));
     for(let f=0;f<min(h-1,5);f++){
      const y=start+f*step+.43;
      if(y>top-2||classicBay&&f>0)continue;
      if(modern){
       b.box((x+X)/2+nx*.46,y,(z+Z)/2+nz*.46,l+.09,.21,1.13,0xffefda,a);
       b.quad(point(0,y+.19,1),point(1,y+.19,1),point(1,y+.92,1),point(0,y+.92,1),id%2?0x628293:0xeee7d7);
       b.box((x+X)/2+nx,y+.9,(z+Z)/2+nz,l,.07,.07,0x36414a,a)
      }
      for(let j=0;j<count;j++){
       if(j%2!==id%2&&!modern)continue;
       const u=(j+.5)/count,cx=x+u*dx,cz=z+u*dz;
       if(!modern){
        b.box(cx+nx*.35,y,cz+nz*.35,w*.79,.19,.86,0xfae3be,a);
        const pt=(shift,Y)=>point(u+shift/count,y+Y,.774);
        b.quad(pt(-.38,.98),pt(.38,.98),pt(.38,1.06),pt(-.38,1.06),0x293737);
        for(let s=-3;s<=3;s++)b.quad(pt(s*.12-.009,.19),pt(s*.12+.009,.19),pt(s*.12+.009,1.02),pt(s*.12-.009,1.02),0x324147)
       }
       if((j+id+f*3)%7===0){
        const off=modern?1.06:.84,H=y+(modern?.93:1.04);
        b.box(cx+nx*off,H-.13,cz+nz*off,1,.21,.23,0xb35434,a);
        for(let k=-1;k<=1;k++)b.ball(cx+nx*off+k*dx/l*.29,H+.14,cz+nz*off+k*dz/l*.29,.28,.21,.19,k===0?0xf04269:0x357744,4)
       }
      }
     }
    }
   }
   if((terraced||dwelling&&!classic&&(valley||finish%3!==0))&&p.length===8&&h<4&&tiledRoof(b,p,top,roof))continue;
   for(let [i,j,k] of T.ShapeUtils.triangulateShape(poly,[])){
    let pt=i=>[p[2*i],top,p[2*i+1]];b.tri(pt(i),pt(j),pt(k),roof)
   }
  }
  if(!q)distantTrees(b,t,Y);
  if(q)for(let [x,z,a,type,side,seed] of t.deco){
   if(job&&performance.now()>=job.until)yield;
   let r=rng(seed),y=Y(x,z),dx=sin(a)*side,dz=-cos(a)*side;
   if(type===21||type===22){schoolFence(b,Y,x,z,a,type===22,q===2);continue}
   if(type===20){seafrontRail(b,Y,x,z,a,q===2);continue}
   if(type===19){planter(b,Y,x,z,a,q===2);continue}
   if(type===18){if(visibleCar(q,seed))parkedCar(b,x,z,a,seed,Y,q===2);continue}
   if(type===0){
    if(q===2||!this.cpu)palm(b,x,y,z,4.35+r()*3.05,r,q===2);
    else{let h=4.35+r()*3.05;b.pole(x,y-.2,z,.2,h,0x966746,.14);b.ball(x,y+h,z,2.4,1.3,2.6,0x419046)}
   }
   if(type===1||type===8||type===16||type===17){
    tree(b,x,y,z,type,seed,q===2,Y.raw||Y);continue
   }
   if(type===3&&classicLamp(x,z))type=10;
   if(type===3){
    b.pole(x,y-.14,z,.095,5.75,0x3b5559,.056);b.pole(x,y-.21,z,.15,.65,0x253f4c,.13);
    b.pole(x,y+5.54,z,.062,.5,0x324657,.05,x+dx*1.28,z+dz*1.28,5);
    b.box(x+dx*1.33,y+5.87,z+dz*1.33,.36,.19,.74,0x324957,a);
    b.box(x+dx*1.33,y+5.85,z+dz*1.33,.31,.05,.69,0xffefb8,a)
   }
   if(type===4){
    b.box(x,y+.48,z,1.9,.12,.59,0x9e5a36,a);b.box(x+dx*.27,y+.78,z+dz*.27,1.9,.31,.085,0xc3804a,a);
    for(let i of [-.73,.73])b.box(x+cos(a)*i,y,z+sin(a)*i,.09,.54,.56,0x364249,a)
   }
   if(type===6&&q>1){
    b.box(x,y-.08,z,3.2,.46,.91,0xf2d0a6,a);
    for(let i=-2;i<=2;i++){
     let X=x+cos(a)*i*.59,Z=z+sin(a)*i*.59;
     b.ball(X,y+.52,Z,.53,.42,.49,0x37804b);
     for(let j=0;j<3;j++)b.ball(X+r()*.61-.28,y+.69+r()*.22,Z+r()*.48-.24,.16,.13,.14,j%2?0xf66a63:0xfc997e,4)
    }
   }
   if(type===9){
    const at=(u,h,offset=0)=>{
     let X=x+cos(a)*u+dx*offset,Z=z+sin(a)*u+dz*offset;
     return [X,Y(X,Z)+h,Z]
    };
    for(let j of [-5,5]){
     const [X,H,Z]=at(j,-.1);
     b.box(X,H,Z,.53,1.82,.53,0xe4c390,a);
     b.box(X,H+1.82,Z,.71,.13,.71,0xffe6bc,a)
    }
    for(let [h,s,color] of [[-.19,.57,0xe1b789],[.37,.11,0xf7deba],[.53,.1,0x204b49],[1.49,.12,0x204b49]])b.quad(at(-5,h),at(5,h),at(5,h+s),at(-5,h+s),color);
    if(q===2)for(let k=-4.8;k<4.8;k+=.37)b.quad(at(k,.57),at(k+.071,.57),at(k+.071,1.77),at(k,1.77),0x255347);
    const [X,H,Z]=at(.1,.55,.77);
    b.ball(X,H,Z,4.7,.91,1.43,0x387448,8);
    if(q===2)for(let i=0;i<12;i++){
     let [x,y,z]=at((r()-.5)*8.8,.76+r()*.4,.47);
     b.ball(x,y,z,.26,.18,.2,i%2?0xf35365:0xffb837,4)
    }
   }
   if(type===10){
    const green=0x234d4b;
    b.pole(x,y-.13,z,.16,3.94,green,.096);b.pole(x,y,z,.29,.71,green,.19);
    for(let side of [-1,0,1]){
     const X=x+cos(a)*side*.83,Z=z+sin(a)*side*.83,H=y+4.1-abs(side)*.53;
     if(side)b.pole(x,y+2.9,z,.061,.57,green,.063,X,Z,4);
     b.pole(X,H-.19,Z,.11,.21,green,.23);
     b.ball(X,H+.26,Z,.37,.45,.37,0xffedb5,8);
     b.pole(X,H+.53,Z,.39,.27,green,.074)
    }
   }
   if(type===11){
    const color=seed%2?0x1b8c92:0x9c3634;
    b.box(x,y-.14,z,3.8,1.3,2.6,color,a);
    b.box(x,y+1.1,z,4.01,.14,2.84,0xffedc4,a);
    b.box(x,y+1.22,z,3.72,1.33,2.52,0x325974,a);
    for(let k=-2;k<=2;k++)b.box(x+k*cos(a)*.89+dx*1.28,y+1.21,z+k*sin(a)*.89+dz*1.28,.071,1.44,.09,0xffecd4,a);
    b.box(x,y+2.51,z,4.57,.29,3.56,0xffedc1,a);
    for(let i=0;i<10;i++){
     const pt=k=>[x+2.78*cos(k*.628),y+2.86,z+2.78*sin(k*.628)];
     b.tri(pt(i),pt(i+1),[x,y+3.92,z],i%2?color:0xffefcb)
    }
   }
   if(type===12){
    const color=[0xf05a4d,0x219ca6,0xf5a62c,0x3773bf][side],h=2.24+r()*.37;
    if(x>1700&&x<4400&&seed%8===0&&nearWay(x,z,t.roads)[0]>2){
     beachHut(b,x,y,z,color);continue
    }
    b.pole(x,y-.24,z,.038,h+.28,0xffe6bb);
    for(let j=0;j<10;j++){
     const pt=k=>[x+1.62*cos(k*.628),y+h-.41,z+1.62*sin(k*.628)];
     b.tri([x,y+h,z],pt(j),pt(j+1),j%2?0xfff3d9:color)
    }
    b.box(x+.74,y+.16,z,.7,.08,1.85,color,.37)
   }
   if(type===13){
    const c=seed%2?0xa63727:0x168781;
    b.pole(x,y-.07,z,.043,2.77,0x71493c);
    for(let i=0;i<10;i++){
     const pt=k=>[x+1.91*cos(k*.628),y+2.32,z+1.91*sin(k*.628)];
     b.tri([x,y+2.93,z],pt(i),pt(i+1),i%2?0xfff0cc:c)
    }
    b.box(x,y+.78,z,1.34,.08,1.04,0xffefd8,a);
    for(let k of [-1,1]){
     let X=x+k*cos(a)*1.13,Z=z+k*sin(a)*1.13;
     b.box(X,y,Z,.37,.45,.46,c,a);
     b.box(X+k*cos(a)*.24,y+.28,Z+k*sin(a)*.24,.08,.56,.47,c,a)
    }
   }
   if(type===14){
    b.pole(x,y-.1,z,.084,6.7,0x55616f);
    const pt=(d,h)=>[x-d*sin(a),y+h,z+d*cos(a)];
    for(let [i,h,c] of [[3.26,.3,0xffefdb],[3.56,1.84,0x851936],[5.4,.4,0xffefdb],[5.8,.7,0x851936]])b.quad(pt(0,i),pt(1.15,i),pt(1.15,i+h),pt(0,i+h),c)
   }
   if(type===15){
    // Paired bollards and a white-on-red bar mark scenery-only access.
    for(let i=-1;i<=1;i++){
     let X=x-sin(a)*i*side,Z=z+cos(a)*i*side,H=Y(X,Z);
     b.pole(X,H-.14,Z,.116,1.1,0x354858);
     b.pole(X,H+.64,Z,.12,.17,0xfff0d8);
     if(i)continue;
     b.pole(X,H+.85,Z,.057,1.26,0x354858);
     const q=(u,v,o=0)=>[x-u*sin(a)+o*cos(a),H+2+v,z+u*cos(a)+o*sin(a)];
     for(let j=0;j<12;j++){
      const p=k=>q(cos(k*PI/6)*.46,sin(k*PI/6)*.46);
      b.tri(q(0,0),p(j),p(j+1),0xdd3027)
     }
     for(const o of [-.012,.012])b.quad(q(-.32,-.085,o),q(.32,-.085,o),q(.32,.085,o),q(-.32,.085,o),0xfff8de)
    }
   }
  }
  if(q===2)for(const [x,z,sig,a,,,,right] of t.cross){
   if(sig||F(x/tile)!==t.i||F(z/tile)!==t.j)continue;
   let side=right+.56,X=x-sin(a)*side,Z=z+cos(a)*side,y=Y(X,Z);
   if(nearWay(X,Z,t.roads)[0]<.35)continue;
   b.pole(X,y-.14,Z,.051,3.1,0x47535d);
   b.box(X,y+2.36,Z,.085,.60,.6,0x2659a7,a);
   for(const s of [-1,1]){
    const pt=(d,h,q=.064)=>[X+s*(q*cos(a)-d*sin(a)),y+2.36+h,Z+s*(q*sin(a)+d*cos(a))];
    const ink=0x172b3b;
    b.tri(pt(0,.552,.052),pt(-.264,.062,.052),pt(.264,.062,.052),0xf7fbf9);
    for(let i=-1;i<=1;i++)b.quad(pt(i*.132-.044,.079),pt(i*.132+.044,.079),pt(i*.132+.035,.111),pt(i*.132-.035,.111),ink);
    const limb=(u,v,U,V,w)=>b.quad(pt(u-w,v),pt(u+w,v),pt(U+w,V),pt(U-w,V),ink);
    limb(-.009,.305,.018,.22,.031);
    limb(.018,.235,.093,.124,.022);
    limb(.009,.231,-.083,.126,.022);
    limb(-.021,.302,-.097,.237,.013);
    limb(.003,.302,.084,.26,.014);
    const edge=i=>pt(-.022+.033*cos(i*PI/3),.354+.034*sin(i*PI/3));
    for(let j=1;j<5;j++)b.tri(edge(0),edge(j),edge(j+1),ink)
   }
  }
  if(job&&performance.now()>=job.until-.27)yield;
  if(q&&t.i>=0&&t.i<=4&&t.j>=-11&&t.j<=-9)trincerone(b,t,Y,nearWay,tile,q)
  if(q&&t.closed.length)expressDetails(b,group,t,Y,nearWay,tile,q)
  if(q===2)detailDistrict(b,t,this,nearWay,tile);
  if(job&&performance.now()>=job.until-.45)yield;
  if(b.length)group.add(b.mesh(q?undefined:this.distant));
  if(job&&performance.now()>=job.until-.22)yield;
  if(walls.length)group.add(walls.mesh(this.wall));
  if(doors.length)group.add(doors.mesh(this.shops));
  if(job&&performance.now()>=job.until-.18)yield;
  if(q===2&&t.deco.some(item=>item[3]===5)){
   const crowd=new Pedestrians(t,this,nearWay);
   group.userData.crowd=crowd;this.crowds.add(crowd);group.add(crowd.mesh)
  }
  group.userData.q=q;group.userData.cell=t;
  if(q&&this.dusk){this.illuminations.add(group,t);group.userData.lit=true}
  this.scene.add(group);return group
 }
 remove(m){
  if(m.userData.crowd)this.crowds.delete(m.userData.crowd);
  m.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.userData.unique){o.material.map.dispose();o.material.dispose()}});
  this.scene.remove(m)
 }
 curbBlocked(x,z){
  const here=this.tiles.get(K(F(x/tile),F(z/tile)));
  if(here?.posts?.some(p=>inPolygon(x,z,p)||atLine(x,z,p)[0]<.65))return true
  if(here)for(const [u,v,sig,a,w,,,right] of here.cross){
   // Keep the entire customer clear of a pole or a signal's mast.
   const along=sig?1.25:0,side=sig?w*.5+.55:right+.56;
   const dx=u+cos(a)*along-sin(a)*side-x,dz=v+sin(a)*along+cos(a)*side-z;
   if(dx*dx+dz*dz<.95*.95)return true
  }
  for(let i=F((x-6)/tile);i<=F((x+6)/tile);i++)for(let j=F((z-6)/tile);j<=F((z+6)/tile);j++){
   const cell=this.tiles.get(K(i,j));if(!cell)continue;
   if(cell.barriers)for(const [u,v,dx,dz,half] of cell.barriers){
    const t=clamp((x-u)*dx+(z-v)*dz,-half,half)
    if((x-u-t*dx)**2+(z-v-t*dz)**2<.58**2)return true
   }
   for(const [u,v,a,type] of cell.deco){
    const dx=u-x,dz=v-z;
    if(type===5||abs(dx)>6||abs(dz)>6)continue;
    if(type===9){
     if(abs(dx*cos(a)+dz*sin(a))<5.4&&abs(dz*cos(a)-dx*sin(a))<2.1)return true;
     continue
    }
    const radius=type===18||type===19?2.45:type===11||type===16?2.65:type===4||type===6||type===13?1.88:.84;
    if(dx*dx+dz*dz<radius*radius)return true
   }
  }
  return false
 }
 // Get the high chase camera back below the deck before it reaches a
 // bridge. Keep the low view until the rear of the camera has cleared it.
 highView(x,z){
  let d=38
  for(const part of this.cell(F(x/tile),F(z/tile)).rail){
   if(part.span)d=min(d,hypot(part.middle[0]-x,part.middle[2]-z))
  }
  const u=clamp((d-21)/17,0,1)
  return u*u*(3-2*u)
 }
 clearance(px,pz,dx,dz,maxD){
  let cell=this.cell(F(px/tile),F(pz/tile));
  const clip=a=>{
   for(let i=0;i<a.length;i+=2){
    let u=a[i]-px,v=a[i+1]-pz,b=a[(i+2)%a.length]-a[i],c=a[(i+3)%a.length]-a[i+1],det=dx*c-dz*b;
    if(abs(det)<1e-5)continue;
    let d=(u*c-v*b)/det,w=(u*dz-v*dx)/det;
    if(d>0&&d<maxD&&w>=0&&w<=1)maxD=d
   }
  }
  for(const [id,,a] of cell.shadows)if(!skip.has(id))clip(a)
  if(cell.posts)for(const p of cell.posts)clip(p)
  if(px>369&&px<508&&pz>-1255&&pz< -1025)for(const [x,z] of piers)
   clip([x-1,z-1,x+1,z-1,x+1,z+1,x-1,z+1])
  if(px>149&&px<206&&pz> -1278&&pz< -1243)clip(stationWall)
  if(px>-657&&px< -580&&pz< -1290&&pz> -1350)clip(rampBoundary)
  for(const part of cell.rail)if(!part.span)clip(part.polygon)
  return maxD
 }
 update(p,sync=false){
  if(!sync&&!this.pending&&!this.moreJobs&&abs(p.x-this.lastX)+abs(p.z-this.lastZ)<1.9)return;
  this.lastX=p.x;this.lastZ=p.z;
  this.offshore.position.set(p.x,0,p.z);
  const x=F(p.x/tile),z=F(p.z/tile),needed=new Map(),jobs=[],rad=this.cpu?2:3;
  const forward=sin(p.heading||0),across=-cos(p.heading||0);
  for(let i=x-rad;i<=x+rad;i++)for(let j=z-rad;j<=z+rad;j++){
   const dx=(i+.5)*tile-p.x,dz=(j+.5)*tile-p.z;
   const d=hypot(max(0,abs(dx)-64),max(0,abs(dz)-64));
   const k=K(i,j),m=this.live.get(k),old=m?.userData.q;
   if(d>(this.cpu?214:294)+(m?20:0))continue;
   // Promotion and demotion use distinct radii to avoid thrashing when
   // weaving back and forth along a block boundary.
   const q=d<(old===2?60:34)?2:d<(old>=1?155:121)?1:0;
   needed.set(k,q);
   if(old!==q){
    const ahead=dx*forward+dz*across;
    const priority=!m||q>old?d-clamp(ahead*.14,-22,28):d+241;
    jobs.push({i,j,d,k,q,m,priority})
   }
  }
  for(let [k,m] of this.live)if(!needed.has(k)){this.remove(m);this.live.delete(k)}
  if(this.pending&&(sync||needed.get(this.pending.k)!==this.pending.q)){
   this.remove(this.pending.group);this.pending=null
  }
  jobs.sort((a,b)=>a.priority-b.priority);
  this.moreJobs=!sync&&jobs.length>1;
  // Keep the installed tile until its replacement is complete. During a
  // ride every detail level gets at most one slice per frame, even when
  // the player crosses a tile border mid-build. Only explicit scene
  // changes (initial load or teleport) need a complete view immediately.
  if(this.pending){
   const slot=jobs.findIndex(j=>j.k===this.pending.k);
   if(slot>0)jobs.unshift(jobs.splice(slot,1)[0])
  }
  for(let {i,j,k,q,m} of jobs){
   const cell=this.cell(i,j);
   let work;
   if(sync)work=this.buildTile(cell,q);
   else{
    const job=this.pending??={k,q,group:new T.Group()};
    job.until=performance.now()+(this.cpu?1.35:1.55);
    work=job.work??=this.buildTile(cell,q,job)
   }
   const result=work.next();
   if(!result.done)break;
   this.pending=null;
   if(m)this.remove(m);
   this.live.set(k,result.value);
   if(!sync)break
  }
  if(this.quay)this.quay.visible=hypot(p.x+1100,p.z+530)<(this.cpu?575:960);
  this.frontages.update(p,this.scene);
  this.metro.update(this.scene,p)
  for(let m of this.landmarks)m.object.visible=dist(p,m.object.position)<(m.radius+420)
 }
}
