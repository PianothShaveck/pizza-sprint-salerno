import * as T from './three.module.js'
import {Part,tela,texture} from './forme.js'
import {clamp,mix,sin,cos,PI} from './corsa.js'

// Project a delivery decal onto the same four-metre grid and diagonals as
// the nearby terrain. A street mask keeps it off gardens and house fronts.
export class StopZone {
 constructor(Y,radius){
  this.Y=Y;this.radius=radius;
  this.paint=tela(384);this.mask=tela(384);
  const geo=new T.PlaneGeometry(32,32,8,8);geo.rotateX(-PI/2);
  const mat=new T.MeshBasicMaterial({map:texture(this.paint),transparent:true,depthWrite:false,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  this.mesh=new T.Mesh(geo,mat);this.mesh.renderOrder=-2
 }
 prepare(goal,net,precision,bay){
  this.goal=goal;this.precision=precision;this.bay=bay;
  const cx=Math.round(goal.x/4)*4,cz=Math.round(goal.z/4)*4;
  const {geometry:g,material:m}=this.mesh,a=g.attributes.position;
  for(let i=0;i<a.count;i++)a.setY(i,this.Y(cx+a.getX(i),cz+a.getZ(i))+.026);
  a.needsUpdate=true;g.computeBoundingSphere();this.mesh.position.set(cx,0,cz);
  const c=this.paint,k=this.mask;
  for(const ctx of [c,k]){
   ctx.resetTransform();ctx.clearRect(0,0,384,384);
   ctx.setTransform(12,0,0,12,192-cx*12,192-cz*12);
  }
  k.lineCap='round';k.strokeStyle='#fff';
  const edges=net.streetAt(goal.x,goal.z);
  // The bike centre needs 35 cm of clearance from either kerb.
  for(const {a,b,w} of edges){
   k.beginPath();k.moveTo(a.x,a.z);k.lineTo(b.x,b.z);k.lineWidth=w-.7;k.stroke();
  }
  c.save();
  c.beginPath();c.arc(goal.x,goal.z,this.radius,0,2*PI);c.clip();
  c.fillStyle=bay?'#ffd13955':'#fff5';c.fillRect(cx-16,cz-16,32,32);
  c.strokeStyle=bay?'#ffd139':'#fff';
  for(let i=0;i<2;i++){
   c.beginPath();c.arc(goal.x,goal.z,this.radius-(i?.95:.2),0,2*PI);
   c.lineWidth=i?.48:.4;c.setLineDash(i?[.55,.47]:[]);c.stroke()
  }
  if(precision){
   c.beginPath();c.arc(goal.x,goal.z,precision-.18,0,2*PI);
   c.setLineDash([]);c.lineWidth=.36;c.stroke();c.fillStyle='#fff6';c.fill()
  }
  if(bay){
   c.translate(bay.x,bay.z);c.rotate(bay.dir);c.setLineDash([]);
   const w=bay.width,h=bay.half;
   c.fillStyle='#0070dd';c.fillRect(-w,-h,2*w,2*h);
   c.strokeStyle='#ebfeff';c.lineWidth=.14;
   c.strokeRect(-w+.07,-h+.07,2*w-.14,2*h-.14);
   c.scale(1,1.65);c.fillStyle='#fff';c.font='bold 1.8px sans-serif';
   c.textAlign='center';c.textBaseline='middle';c.fillText('P',0,0)
  }
  c.restore();c.resetTransform();c.globalCompositeOperation='destination-in';
  c.drawImage(k.canvas,0,0);c.globalCompositeOperation='source-over';m.map.needsUpdate=true;
 }
 update(r,visible,t){
  this.mesh.visible=visible;
  if(!visible)return;
  const precision=r.job?.kind==='precision'?r.job.target:0;
  if(r.goal!==this.goal||precision!==this.precision||r.bay!==this.bay)this.prepare(r.goal,r.net,precision,r.bay);
  const m=this.mesh.material;
  const ready=r.range<=(precision||this.radius)&&r.v<1.6;
  m.color.set(r.bay?0xffffff:ready?0x55ffb9:0xffd139);m.opacity=ready?1:.92+.08*sin(t*5)
 }
}

// Choose a visible kerb outside the union of the road strips, not the
// centreline of an arbitrary incident edge. Keep out of walls at junctions.
export function meetingSpot(r,city){
 const hd=r.heading,fx=sin(hd),fz=-cos(hd),nx=cos(hd),nz=sin(hd);
 const edges=r.net.streetAt(r.x,r.z);
 let best,score=Infinity;
 for(const side of [1,-1])for(const along of [1.32,2.1,.64]){
  for(let shift=1;shift<=5.4;shift+=.2){
   const dx=fx*along+side*nx*shift,dz=fz*along+side*nz*shift;
   const x=r.x+dx,z=r.z+dz,len=Math.hypot(dx,dz);
   if(city.clearance(r.x,r.z,dx/len,dz/len,len+.46)<len+.44)continue;
   let gap=Infinity;
   for(const e of edges){
    const u=x-e.a.x,v=z-e.a.z,s=clamp(e.dx*u+e.dz*v,0,e.l);
    gap=Math.min(gap,Math.hypot(u-e.dx*s,v-e.dz*s)-e.w/2)
   }
   const blocked=city.curbBlocked(x,z);
   const cost=(gap<.32?7-gap:0)+(blocked?9:0)+shift+Math.abs(along-1.32)*.86+(side<0?.16:0);
   if(cost<score){score=cost;best={side,along,shift}}
   if(gap>=.32&&!blocked)break
  }
 }
 return best||{side:1,along:1.32,shift:1.06}
}

// Pivot around the rider as the distance to the kerb changes. A fixed
// camera aimed down the road crops the speaker on narrow phones.
export function frameExchange(cam,r,Y,actor,side,landscape,city){
 // Frame around the rear delivery case. When the customer is several
 // metres to one side it can otherwise hide the hands and the pizza.
 const ax=r.x-.72*sin(r.heading),az=r.z+.72*cos(r.heading);
 const length=Math.hypot(actor.x-ax,actor.z-az);
 const angle=Math.atan2(actor.x-ax,az-actor.z)-side*Math.asin(Math.min(.8,(landscape?1.18:.92)/length));
 const bx=-sin(angle),bz=cos(angle),lateral=side*(landscape?.59:.46);
 const behind=Math.max(.82,Math.min(landscape?2.77:2.55,city.clearance(ax,az,bx,bz,3.2)-.38));
 const x=ax+bx*behind+bz*lateral,z=az+bz*behind-bx*lateral;
 const y=Y(x,z)+1.52;
 const dx=actor.x-x,dz=actor.z-z,dist=Math.hypot(dx,dz);
 const vertical=Math.max(landscape?.291:.329,(landscape?1.73:2.12)/dist,.96/(dist*cam.aspect));
 const horizontal=vertical*cam.aspect;
 const yaw=Math.atan2(dx,-dz)-side*Math.atan((landscape?.115:.178)*horizontal);
 const pitch=Math.atan2(y-actor.y-.9,dist)+Math.atan((landscape?.075:.155)*vertical);
 cam.position.set(x,y,z);cam.fov=Math.atan(vertical)*360/PI;cam.updateProjectionMatrix();
 cam.rotation.set(-pitch,-yaw,0,'YXZ');
}

// One small, jointed character per regular. All parts use a common material
// and the meshes are retained between deliveries.
const ivory=0xfff3d9,ink=0x1d2634;
export function customer(variant){
 const [skin,hair,top,accent,jeans]=[
  [0xe8a274,0x542a22,0x138580,0xffd151,0x24364e],
  [0xc6825d,0x3c2525,0xc43259,0xffda73,0x1b4051],
  [0xe9ad80,0xcac0b2,0x315580,0xd86044,0x6a483d],
  [0xf3b682,0xa13d28,0xffac29,0x197e93,0x2d4863]
 ][variant];
 const group=new T.Group(),body=new Part(),face=new Part(),arms=[],hands=[];
 const woman=variant%2===1,old=variant===2;
 for(const s of [-1,1]){
  let x=.116*s,z=s*.055;
  body.box(x,0,z+.045,.146,.069,.28,ivory);
  body.oval(x,.088,z+.05,.077,.066,.136,top);
  body.pole(x,.097,z,.067,.365,jeans,.079,x*.94,z+.021,8);
  body.pole(x*.94,.448,z+.021,.08,.431,jeans,.109,x*.76,0,8);
  body.pole(x,.107,z,.071,.049,0x496580,.073);
 }
 body.loft(0,0,0,[[.745,.182,.123],[.85,.201,.132],[.95,.162,.13]],jeans);
 body.loft(0,0,0,[[.845,.21,.145],[.928,.218,.153],[1.04,woman?.182:.21,.148],[1.28,.222,.155],[1.35,.206,.139],[1.405,.084,.09]],top,10);
 body.pole(0,1.37,0,.076,.124,skin,.073);
 body.pole(0,1.365,0,.143,.049,accent,.11,0,0,10);
 if(!woman){
  body.box(0,.881,.151,.018,.48,.012,ivory);
  body.box(-.103,1.192,.143,.093,.076,.012,accent)
 }else{
  body.box(.062,1.203,.156,.059,.172,.037,accent);
  body.box(.102,1.276,.14,.037,.106,.017,accent)
 }
 face.oval(0,.131,.013,.126,.159,.129,skin,10);
 face.oval(0,.212,-.018,.142,.118,.145,hair,10);
 if(woman){
  face.oval(0,.069,-.088,.154,.229,.101,hair);
  if(variant===1)face.oval(.039,.32,-.051,.1,.095,.089,hair)
 }else if(!old){
  face.loft(0,0,-.018,[[.207,.15,.152],[.269,.142,.144],[.324,.104,.105],[.349,0,0]],top,10);
  face.oval(0,.219,.124,.148,.016,.101,accent,10)
 }else{
  face.oval(0,.04,.067,.1,.093,.077,hair);
  face.box(0,.143,.148,.046,.01,.009,ink)
 }
 face.oval(0,.105,.139,.026,.026,.021,skin,6);
 face.oval(0,.064,.136,.045,.016,.006,0x812d33);
 face.oval(0,.068,.142,.033,.007,.004,ivory,6);
 for(const s of [-1,1]){
  face.oval(.126*s,.119,0,.024,.044,.026,skin,6);
  if(woman){
   face.oval(.116*s,.177,.045,.035,.089,.056,hair);
   face.oval(.134*s,.084,.024,.015,.022,.015,accent,6)
  }
  if(old)face.oval(.054*s,.141,.129,.043,.039,.013,ink);
  face.oval(.054*s,.141,.132,old?.035:.028,old?.032:.025,old?.016:.012,ivory);
  face.oval(.052*s,.14,.145,.014,.018,.009,ink);
  face.oval(.048*s,.148,.153,.005,.006,.003,0xffffff,5);
  face.oval(.053*s,.18,.124,.034,.009,.009,hair,6);
  const upper=new Part(),lower=new Part();
  upper.oval(0,0,0,.084,.082,.084,top);
  upper.pole(0,0,0,.084,-.224,top,.068,.049*s,.054,8);
  upper.pole(.044*s,-.202,.048,.071,-.049,accent,.069,.054*s,.06,8);
  const shoulder=upper.mesh();shoulder.position.set(s*.205,1.31,0);
  lower.oval(0,0,0,.06,.062,.059,skin);
  // The forearm points forward in its rest pose and pivots up to wave.
  for(let j=0;j<8;j++){
   const p=(u,v)=>[cos(u*PI/4)*(.06-v*.074),sin(u*PI/4)*(.06-v*.074),v];
   lower.quad(p(j,0),p(j+1,0),p(j+1,.258),p(j,.258),skin)
  }
  lower.oval(0,.013,.297,.063,.034,.082,skin);
  lower.oval(-s*.044,.021,.273,.033,.028,.05,skin,6);
  const elbow=lower.mesh();elbow.rotation.order='ZXY';elbow.position.set(.054*s,-.248,.06);
  shoulder.add(elbow);group.add(shoulder);arms.push(shoulder);hands.push(elbow)
 }
 const head=face.mesh();head.position.set(0,1.44,.012);
 const shadow=new T.Mesh(new T.CircleGeometry(.33,12),new T.MeshBasicMaterial({
  color:0x151323,transparent:true,depthWrite:false,opacity:.32
 }));
 shadow.rotation.x=-PI/2;shadow.position.y=.018;
 group.add(shadow,body.mesh(),head);
 group.userData.animate=(t,receive,quality)=>{
  const take=clamp(receive*1.94,0,1),wave=sin(t*6+variant),happy=quality>=75;
  head.rotation.x=(.055*sin(t*2.7))+(happy?.14*sin(receive*PI*4):.25)*take;
  head.rotation.y=.125*sin(t*2.8)*(1-take);
  head.rotation.z=take*(happy?.045:.17);
  arms[0].rotation.z=mix(-.29,-.05,take);
  arms[1].rotation.z=mix(1.47+wave*.12,.05,take);
  hands[0].rotation.x=mix(1.1,-.04,take);
  hands[1].rotation.x=mix(-1.16+wave*.21,-.04,take);
  hands[0].rotation.y=mix(.02,.31,take);
  hands[1].rotation.y=mix(-.11,-.31,take);
  hands[1].rotation.z=-arms[1].rotation.z+wave*.39*(1-take);
 };
 return group
}
