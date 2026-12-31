import {preciseStop} from './specialita.js'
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
  const precision=preciseStop(r);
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
  [0xf3b682,0xa13d28,0xffac29,0x197e93,0x2d4863],
  [0xc77f50,0x39211b,0x174d87,0x71d7e8,0x32353a],
  [0xf1ba8c,0x392233,0x7d3470,0xffb040,0x213859],
  [0x965136,0x302724,0x379569,0xd7f0e2,0x3f3542],
  [0xdf976b,0x4b291a,0xe76429,0xf6d670,0x133754],
  [0xe29b6a,0x873a1d,0xc93232,0xfae185,0x302b34],
  [0x84462c,0x221933,0x0b7f91,0xeadc96,0x432733],
  [0xe5a982,0x5c3025,0xa4314e,0xefe9d7,0x263855],
  [0xf0af84,0xeb964b,0x1e5864,0xff7c58,0x363140],
  [0xe6a66f,0x2d1f24,0xf1e3ba,0x233d71,0x39516c],
  [0xba7a58,0x47312b,0x7c2651,0x8be4dd,0x252942],
  [0xd59172,0xb7af98,0x14445e,0xf19b45,0x504342],
  [0xffc399,0x61351c,0x55af84,0xffed96,0x263e5a]
 ][variant];
 const group=new T.Group(),body=new Part(),face=new Part(),arms=[],hands=[];
 const woman=variant%2===1,old=variant===2||variant===14;
 const glasses=old||[4,5,11,13].includes(variant);
 const curls=[4,6,7,9,10,12,15].includes(variant);
 for(const s of [-1,1]){
  let x=.116*s,z=s*.055;
  body.box(x,.01,z+.045,.139,.043,.26,0x354352);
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
 if(curls){
  for(let i=0;i<11;i++){
   const a=i*PI/5.5;
   face.oval(.108*sin(a),.238+.028*sin(3*a),.094*cos(a)-.01,.058,.075,.061,hair)
  }
  if(variant===9||variant===15)face.oval(.015,.307,-.038,.16,.12,.17,hair,10);
  if(!woman&&variant!==4)face.oval(0,.034,.052,.11,.08,.08,hair);
 }else if(woman){
  face.oval(0,.069,-.088,.154,.229,.101,hair);
  if(variant===1)face.oval(.039,.32,-.051,.1,.095,.089,hair)
 }else if(!old){
  face.loft(0,0,-.018,[[.207,.15,.152],[.269,.142,.144],[.324,.104,.105],[.349,0,0]],top,10);
  face.oval(0,.219,.124,.148,.016,.101,accent,10)
 }else{
  face.oval(0,.04,.067,.1,.093,.077,hair);
 }
 if(glasses)face.box(0,.143,.148,.046,.01,.009,ink);
 if(variant===8||variant===12){
  for(let k=-2;k<=2;k++)body.box(0,1.04+k*.057,.149,.38,.018,.012,accent);
 }
 if(variant===3||variant===13)for(let k=-3;k<=3;k++)body.oval(k*.034,1.263+.007*k*k,.151,.015,.015,.014,ivory);
 face.oval(0,.105,.137,.018,.016,.018,skin,8);
 const eyes=new Part(),lips=new Part();
 // A curved smile with raised corners. Its height changes on the handoff.
 for(let i=-5;i<5;i++){
  const edge=(x,low=0)=>[x*.009,.019*(x/5)**2-low*(.022*(1-(x/5)**2)+.003),-.007*(x/5)**2];
  lips.quad(edge(i,1),edge(i+1,1),edge(i+1),edge(i),0x782031);
  const tooth=(x,low=0)=>[x*.009,.019*(x/5)**2-.003-low*(.009*(1-(x/5)**2)),.0015-.007*(x/5)**2];
  if(i>=-4&&i<4)lips.quad(tooth(i,1),tooth(i+1,1),tooth(i+1),tooth(i),0xfff6e1)
 }
 for(const s of [-1,1]){
  face.oval(.126*s,.119,0,.024,.044,.026,skin,6);
  if(woman){
   face.oval(.116*s,.177,.045,.035,.089,.056,hair);
   face.oval(.134*s,.084,.024,.015,.022,.015,accent,6)
  }
  if(glasses)face.oval(.054*s,.141,.129,.043,.039,.013,ink);
  if(glasses)face.oval(.054*s,.141,.133,.035,.032,.016,0xe5f0e2,10);
  const lens=glasses?.151:.136;
  eyes.oval(.052*s,0,lens,.014,.019,.009,ink,10);
  eyes.oval(.052*s-.004,.007,lens+.007,.004,.0045,.003,0xffffff,6);
  face.oval(.054*s,.18,.124,.026,.0055,.007,hair,8);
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
 const mouth=lips.mesh(),gaze=eyes.mesh();
 gaze.position.y=.141;mouth.position.set(0,.065,old?.149:.139);head.add(mouth,gaze);
 const shadow=new T.Mesh(new T.CircleGeometry(.33,12),new T.MeshBasicMaterial({
  color:0x151323,transparent:true,depthWrite:false,opacity:.32
 }));
 shadow.rotation.x=-PI/2;shadow.position.y=.018;
 group.add(shadow,body.mesh(),head);
 group.userData.animate=(t,receive,quality)=>{
  const u=clamp(receive*2.35,0,1),take=u*u*(3-2*u);
  const wave=sin(t*(old?4.8:6.4)+variant),happy=quality>=75;
  const greet=variant%4,thanks=clamp((receive-.48)*2.1,0,1);
  const nod=sin(thanks*PI),squint=happy?nod**4:0;
  const blink=Math.abs(((t+variant*.53)%3.7)-1.2);
  gaze.scale.y=clamp(blink*15,.1,1)*(1-.32*squint);
  gaze.scale.x=1+.04*squint;
  mouth.scale.y=happy?.45+take*(.58+.18*sin(receive*PI*7)):.45-take*.37;
  mouth.scale.x=happy?.82+.29*take:.72;
  gaze.position.y=.141-.005*take;
  head.rotation.x=.04*sin(t*2.7)+take*(happy?.11*(1-thanks)+nod*(old?.24:.15):.25);
  head.rotation.y=.125*sin(t*2.8)*(1-take)+take*(happy?.045*sin(receive*PI*2+variant):.19*sin(thanks*PI*3));
  head.rotation.z=(greet%2?-1:1)*(happy?.095*nod:.14*take);
  // Different greetings converge to the same palms beneath the carton.
  // Keep the elbows in place once the rider relinquishes the box.
  for(let i=0;i<2;i++){
   const sign=i?1:-1,waves=greet===0&&i===1||greet===1&&i===0;
   const lifted=waves?1.47+wave*.12:greet===2?.73+wave*.07:greet===3?.19:.29;
   arms[i].rotation.z=sign*mix(lifted,.05,take);
   hands[i].rotation.x=mix(waves?-1.16+wave*.21:greet===2?-.23:greet===3?.12:1.1,-.04,take);
   hands[i].rotation.y=-sign*mix(waves?.11:.02,.31,take);
   hands[i].rotation.z=waves?-arms[i].rotation.z+sign*wave*.39*(1-take):0
  }
 };
 return group
}

// From the rider's eyes, the carton stays on a pair of gloved palms
// until it rests on the customer's hands. All offsets are customer-local.
export function courierHands(){
 const hands=[];
 for(const side of [-1,1]){
  const b=new Part(),cloth=0x106669,cuff=0x069591,glove=0x1d344b;
  b.pole(side*.114,-.244,.442,.093,.198,cloth,.06,0,.058,10);
  b.pole(side*.018,-.077,.122,.069,.035,cuff,.066,0,.058,10);
  b.pole(side*.012,-.066,.093,.067,.012,0xffc550,.067,side*.008,.077,10);
  b.oval(0,-.036,.026,.067,.036,.088,glove);
  for(let i=0;i<4;i++)b.oval(side*(i-1.5)*.026,-.019,-.034,.016,.018,.052,0x243b52);
  b.oval(side*.062,.008,.018,.02,.031,.06,glove);
  const hand=b.mesh();hand.visible=false;hands.push(hand)
 }
 return hands
}
export function handoff(cam,client,pizza,hands,progress,landscape){
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 const reach=ease((progress-.025)/.42),release=ease((progress-.46)/.34);
 const angle=client.rotation.y,dx=sin(angle),dz=cos(angle);
 const {x,y,z}=client.position;
 const depth=landscape?1.77:1.8+maxNarrow(cam.aspect);
 const high=1.505-.036*reach+.027*release;
 const back=depth+.12*(1-reach)+.08*release;
 const sway=.13+.08*release;
 cam.position.set(x+dx*back+dz*sway,y+high,z+dz*back-dx*sway);
 cam.rotation.set(-Math.atan2(high-(landscape?1.28:1.205),back),angle+Math.atan2(sway,back),0,'YXZ');
 cam.fov=landscape?47:61;cam.updateProjectionMatrix();
 const along=.345+(1-reach)*.475,up=1.133-.123*(1-reach)+.053*sin(PI*reach);
 pizza.rotation.set(0,angle,0);
 pizza.position.set(x+dx*along,y+up,z+dz*along);
 for(let i=0;i<hands.length;i++){
  const hand=hands[i],side=i?1:-1;
  hand.visible=release<.9;
  const offset=side*(.171+.18*release+.011*sin(PI*reach)),forward=along+.127+.76*release;
  hand.scale.set(1,1,1+.74*reach);
  hand.rotation.set(-release*.17,angle+side*(.08+.31*release),-side*(release*.35+.058*sin(PI*reach)));
  hand.position.set(x+dz*offset+dx*forward,y+up-.58*release,z-dx*offset+dz*forward)
 }
}
function maxNarrow(aspect){return Math.max(0,.52-aspect)*1.8}
