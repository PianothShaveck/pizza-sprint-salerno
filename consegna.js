import {preciseStop} from './specialita.js'
import {HOT_QUALITY} from './ordini.js'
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
 const spot=best||{side:1,along:1.32,shift:1.06};
 const x=r.x+fx*spot.along+nx*spot.side*spot.shift;
 const z=r.z+fz*spot.along+nz*spot.side*spot.shift;
 const angle=Math.atan2(r.x-x,r.z-z);
 // Choose once. Keep the camera clear of a wall and avoid framing
 // a lamp post or palm immediately over the customer's head.
 spot.yaw=spot.side*.23;
 for(const bias of [.23,-.12,.51,-.42,0]){
  const yaw=spot.side*bias,dx=sin(angle+yaw),dz=cos(angle+yaw);
  if(city.clearance(x,z,dx,dz,2.4)<2.2||city.curbBlocked(x+dx*1.8,z+dz*1.8))continue;
  if([1,2.3,3.7,5.1,6.6].some(d=>city.curbBlocked(x-dx*d,z-dz*d)))continue;
  spot.yaw=yaw;break
 }
 return spot
}

// Mark a short clear path beside the pavement and an independent
// stopping point for the patrol on the nearest aligned carriageway.
// Compute once per encounter, even when the camera is animating.
export function patrolSpot(r,city,spot){
 const dx=sin(r.heading),dz=-cos(r.heading)
 const x=r.x+dx*spot.along-dz*spot.shift*spot.side
 const z=r.z+dz*spot.along+dx*spot.shift*spot.side
 const px=r.x+dx*(spot.along+7),pz=r.z+dz*(spot.along+7)
 const car={x:px,z:pz,dir:r.heading,side:spot.side}
 let score=Infinity
 for(const e of r.net.streetAt(px,pz)){
  const dot=e.dx*dx+e.dz*dz
  if(Math.abs(dot)<.68)continue
  const d=clamp((px-e.a.x)*e.dx+(pz-e.a.z)*e.dz,0,e.l)
  const X=e.a.x+e.dx*d,Z=e.a.z+e.dz*d
  const cost=Math.hypot(X-px,Z-pz)+5*(1-Math.abs(dot))
  if(cost>=score)continue
  score=cost
  car.dir=dot>0?e.dir:e.dir+PI
  const lane=spot.side*Math.min(1.05,Math.max(0,e.w*.5-1.42))
  car.x=X+cos(car.dir)*lane;car.z=Z+sin(car.dir)*lane
 }
 const ground=r.ground
 let path={dx:0,dz:0},best=0
 for(const angle of [0,-spot.side*.24,-spot.side*.5]){
  const u=sin(r.heading+angle),v=-cos(r.heading+angle)
  let y=ground(x,z)
  for(let i=1;i<=9;i++){
   const X=x+u*.25*i,Z=z+v*.25*i,h=ground(X,Z)
   if(Math.abs(h-y)>.18||city.curbBlocked(X,Z)||Math.hypot(X-car.x+2.478*sin(car.dir),Z-car.z-2.478*cos(car.dir))<2.61)break
   if(city.clearance(x,z,u,v,.25*i+.46)<.25*i+.42)break
   const merit=i-Math.abs(angle)*4
   if(merit>best){best=merit;path={dx:u*.25*i,dz:v*.25*i}}
   y=h
  }
  if(best===9)break
 }
 return {car,path}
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
 // On wide screens the parking choices occupy the left half, even
 // when the attendant approaches from the left pavement.
 const focus=landscape&&r.encounter ? .29 :side*(landscape?.115:.178);
 const yaw=Math.atan2(dx,-dz)-Math.atan(focus*horizontal);
 const pitch=Math.atan2(y-actor.y-.9,dist)+Math.atan((landscape?.075:.155)*vertical);
 cam.position.set(x,y,z);cam.fov=Math.atan(vertical)*360/PI;cam.updateProjectionMatrix();
 cam.rotation.set(-pitch,-yaw,0,'YXZ');
}

function ease(t){
 t=clamp(t,0,1);return t*t*(3-2*t)
}

// A failed timed request below 50% is not evidence that the rider was late.
// The receipt can withhold the bonus for damage alone.
function reaction(quality,ride){
 if(quality<50)return ride?.damage>0?'damaged':'cold'
 // The double bonus is settled at the second door only. Stage sees
 // the updated delivery count after the receipt is issued.
 const kind=ride?.job?.kind
 if((kind==='time'||kind==='double'&&ride.done===3)&&ride.bill?.extra===0)return 'late'
 return quality>=HOT_QUALITY?'hot':'warm'
}

// Customer coordinates, metres. Both pairs of wrists follow this path.
// Only change the carry pose once the courier has let go. Keep both
// cartons level, even when the recipient peers around a damaged corner.
function transfer(t,acting){
 const reach=ease((t-.025)/.42),release=ease((t-.51)/.32),tuck=ease((t-.59)/.34);
 const parcel={reach,release,tuck,across:0,
  along:.765-.255*reach-.073*tuck,
  up:1.108+.035*reach+.031*sin(PI*reach)-.028*tuck+.019*sin(PI*tuck)}
 switch(acting?.mood){
  case 'hot':parcel.up+=.104*tuck;break
  case 'warm':parcel.across=acting.side*.047*tuck;break
  case 'late':parcel.along+=.065*tuck;break
  case 'cold':parcel.up-=.09*tuck;parcel.along+=.01*tuck;break
  case 'damaged':
   parcel.along+=.063*tuck;parcel.up+=.048*tuck;parcel.across=acting.side*.075*tuck
 }
 return parcel
}

// The customer holds the rear half of each edge, the rider the front.
// Four curled fingers and the heel meet y=0. Only the thumb rises above
// the base, tangent to the 42 cm sidewall and below the projecting lid.
function grip(side,skin,rider){
 const b=new Part(),palm=rider?0x1d344b:skin,pads=rider?0x304960:skin;
 const x=rider?.218:.249,y=rider?-.049:-.042,z=rider?.188:-.104;
 function oval(cx,cy,cz,rx,ry,rz,col=palm){
  b.oval(side*(cx-x),cy-y,(rider?-1:1)*cz,rx,ry,rz,col)
 }
 oval(rider?.212:.235,-.036,.016,.045,.032,.042);
 oval(.2,-.043,.063,.056,.043,.057);
 for(let i=0;i<4;i++)oval(.159,-.014,.042+i*.022,.051-.009*Math.abs(1-i),.014,.013,pads);
 oval(.242,-.002,.048,.031,.039,.039);
 oval(.239,.038,.075,.029,.026,.041,pads);
 const hand=b.mesh();hand.name='wrist';
 return {hand,x,y,z}
}

// Solve the triangle shoulder / elbow / wrist, bending out and down.
// Each link is a rigid mesh. The arm is never resized to meet the box.
const down=new T.Vector3(0,-1,0),upAxis=new T.Vector3(0,1,0);
function arm(side,top,accent,skin,rider=false){
 const a=rider?.335:.287,b=rider?.31:.249;
 const sleeve=new Part(),forearm=new Part(),root=new T.Group();
 sleeve.oval(0,0,0,.082,.08,.08,top);
 sleeve.loft(0,0,0,[[-a,.055,.055],[-a+.049,.066,.059],[-.17,.071,.074],
  [-.079,.083,.074],[0,.08,.08]],top,10);
 if(!rider)sleeve.loft(0,0,0,[[-a+.01,.062,.059],[-a+.052,.069,.064]],accent,10);
 forearm.oval(0,0,0,.059,.059,.058,rider?top:skin);
 if(rider){
  forearm.loft(0,0,0,[[0,.068,.07],[.052,.08,.079],[.103,.069,.074],
   [.139,.073,.065],[.217,.056,.053]],top,10);
  forearm.loft(0,0,0,[[.206,.062,.059],[.235,.06,.057],[.262,.048,.05]],accent,10);
  forearm.loft(0,0,0,[[.233,.061,.059],[.244,.058,.056]],0xffc550,10);
  forearm.loft(0,0,0,[[.258,.05,.051],[.275,.053,.054],[b,.043,.043]],0x1d344b,10)
 }else{
  forearm.loft(0,0,0,[[0,.057,.058],[b*.24,.06,.062],[b*.55,.05,.052],
   [b*.87,.036,.038],[b,.033,.033]],skin,10);
  if(side>0){
   forearm.loft(0,0,0,[[.185,.047,.049],[.215,.041,.043]],ink,10)
   forearm.oval(0,.2,.043,.027,.027,.008,ivory)
   forearm.box(0,.197,.051,.005,.021,.003,ink)
   forearm.box(-.014,.197,.051,.014,.005,.003,ink)
  }
 }
 const joint=rider?.043:.033;
 forearm.oval(0,b,0,joint,joint,joint,rider?0x1d344b:skin);
 const upper=sleeve.mesh(),lower=forearm.mesh(),{hand,x,y,z}=grip(side,skin,rider);
 root.name='arm';upper.name='shoulder';lower.name='elbow';root.add(upper,lower,hand);
 // First-person framing. Continue the fabric behind the near plane even
 // when the camera turns towards a second diner or backs up on narrow phones.
 if(rider){
  const fabric=new Part()
  fabric.loft(0,0,0,[[0,.079,.077],[.16,.093,.092],[1.68,.125,.11]],top,10)
  const cuff=fabric.mesh()
  cuff.rotation.x=2.09
  cuff.rotation.z=-side*.15
  root.add(cuff)
  root.userData.sleeve=cuff
 }
 const axis=new T.Vector3(),pole=new T.Vector3(),direction=new T.Vector3();
 const shoulder=upper.position,elbow=lower.position,wrist=hand.position;
 function pose(lift=0){
  axis.subVectors(wrist,shoulder);
  const d=axis.length(),along=(a*a-b*b+d*d)/(2*d);
  axis.divideScalar(d);
  // Bring a waving elbow forwards so the greeting fits a portrait view.
  pole.set(side*(rider?.12:.56*(1-lift)),-1,rider?0:-.32+.81*lift);
  pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  elbow.copy(shoulder).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)));
  upper.quaternion.setFromUnitVectors(down,direction.subVectors(elbow,shoulder).normalize());
  lower.quaternion.setFromUnitVectors(upAxis,direction.subVectors(wrist,elbow).normalize())
 }
 if(rider)root.userData.offer=({along,up,across,reach,release})=>{
  shoulder.set(side*(.313+.03*release),.952-.14*release,along+z+.49+.09*reach+.36*release);
  root.userData.sleeve.position.copy(shoulder);
  wrist.set(side*(x+.186*release)+across,up+y-.49*release,along+z+.54*release);
  hand.rotation.set(-release*.22,side*release*.31,-side*release*.41);
  pose()
 };
 else root.userData.receive=(chest,parcel,t,greet,wave,speaking)=>{
  // Dialogue uses the same articulated shoulders and elbows as delivery.
  // Rest the listener's hands. Only the speaker gestures, on alternate beats.
  if(speaking!=null){
   const beat=speaking?Math.max(0,side*wave):0
   shoulder.set(side*.205,.45,0).applyQuaternion(chest.quaternion).add(chest.position)
   wrist.set(side*(.266+beat*.104),.813+.34*beat,.1+.205*beat)
   hand.rotation.set(.18+beat*.43,0,side*(.56-.92*beat),'ZXY')
   pose(0)
   return
  }
  const ready=ease(t/.27),close=ease((t-.22)/.225);
  // Start with a readable silhouette. Clear the lid before bringing
  // the palms in under it, including on a two-carton order.
  let wide=.305,high=.909,front=.176,tilt=.33,roll=.62,lift=0
  if(greet==='both'||greet==='wave'&&side>0||greet==='left'&&side<0){
   wide=.327+.05*wave;high=1.562+.038*wave;front=.139
   tilt=1.5;roll=-1.42+.26*wave;lift=1
  }else if(greet==='open'||greet==='shrug'){
   wide=.37;high=(greet==='open'?1.2:1.36)+.034*wave;roll=-.31
  }else if(greet==='weigh'&&side<0||greet==='offer'&&side>0){
   wide=.338;high=1.289+.045*wave;roll=-.21
  }else if(greet==='heart'&&side<0||greet==='watch'&&side>0){
   wide=.119;high=(greet==='watch'?1.238:1.316)+.012*wave;front=.246
   tilt=.12;roll=-.32
  }else if(greet==='cap'&&side>0){
   wide=.226;high=1.559+.014*wave;front=.195;tilt=.3;roll=-.93;lift=1
  }else if(greet==='ready'||greet===3){
   high=1.103
  }
  shoulder.set(side*.205,.45,0).applyQuaternion(chest.quaternion).add(chest.position);
  wrist.set(side*mix(mix(wide,.344,ready),x,close)+parcel.across,mix(mix(high,1.012,ready),parcel.up+y,close),
   mix(mix(front,.222,ready),parcel.along+z,close));
  hand.rotation.set(tilt*(1-ready),0,side*roll*(1-ready),'ZXY');
  pose(lift*(1-ready))
 };
 return root
}

// One small, jointed character per regular. All parts use a common material
// and the meshes are retained between deliveries.
const ivory=0xfff3d9,ink=0x1d2634;

// Lip corners, opening and teeth in metres. A closed mouth still needs
// a dark edge several pixels thick on a phone. Keep a single geometry
// per person, including when a cached model gets a different order.
const expressions={
 hot:[.023,.025,.011],
 warm:[.006,.004,0],
 cold:[-.023,.004,0],
 late:[-.008,.005,0],
 damaged:[-.018,.033,0]
}
function expression(){
 const lips=new Part()
 for(let i=-6;i<6;i++){
  const p=(j,row)=>[.009*j,-row*.01,(row>=2?.0015:0)-.008*(j/6)**2]
  lips.quad(p(i,1),p(i+1,1),p(i+1,0),p(i,0),0x571729)
  if(i>=-5&&i<5)lips.quad(p(i,3),p(i+1,3),p(i+1,2),p(i,2),0xfff6e1)
 }
 const mouth=lips.mesh(),geometry=mouth.geometry,attr=geometry.attributes.position
 const rows=Uint8Array.from({length:attr.count},(_,i)=>Math.round(-100*attr.getY(i)))
 let last
 mouth.userData.setExpression=mood=>{
  // The guest replaces the face and supplies his own dialogue animation.
  if(geometry!==mouth.geometry||last===mood)return
  last=mood
  const [curve,gap,teeth]=expressions[mood]
  for(let i=0;i<attr.count;i++){
   const x=attr.getX(i)/.054,row=rows[i]
   const top=curve*x*x+(mood==='warm'?.009*x:0)
   const depth=row>=2?.004+(row-2)*teeth*(1-x*x):row*(.007+gap*(1-x*x))
   attr.setY(i,top-depth)
  }
  attr.needsUpdate=true
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
 }
 return mouth
}

// The evening uniforms are sewn onto the same torso and leg batches.
// Keep pockets and equipment close to the shirt, behind the carton.
function uniform(id,body,legs,top,accent,skin){
 const steel=0xbbd2dc,navy=0x142542
 if(id===16){
  // Sea-green scrubs with a bound V neck, clipped staff ID and pen.
  // Follow the break in the shoulder profile at y=1.35.
  body.quad([-.064,1.416,.073],[.064,1.416,.073],[.083,1.393,.105],[-.083,1.393,.105],skin)
  body.quad([-.083,1.393,.105],[.083,1.393,.105],[.054,1.35,.139],[-.054,1.35,.139],skin)
  body.tri([-.054,1.35,.139],[.054,1.35,.139],[0,1.29,.155],skin)
  for(const s of [-1,1]){
   body.quad([s*.083,1.393,.105],[s*.108,1.38,.103],[s*.081,1.35,.139],[s*.054,1.35,.139],accent)
   body.quad([s*.054,1.35,.139],[s*.081,1.35,.139],[0,1.252,.159],[0,1.29,.155],accent)
   body.box(s*.116,.901,.113,.113,.119,.021,top,-s*.44)
   body.box(s*.116,1.01,.115,.114,.017,.024,accent,-s*.44)
  }
  // Place the badge high enough to be seen above the raised carton.
  body.box(.115,1.241,.124,.103,.08,.019,0x075256,-.42)
  body.pole(.145,1.309,.12,.007,.057,0xff9458,.007,.149,.115)
  body.box(.101,1.224,.146,.094,.104,.011,ivory,-.34)
  body.box(.101,1.309,.152,.094,.019,.011,accent,-.34)
  body.box(.103,1.323,.151,.02,.023,.012,steel)
  body.oval(.081,1.276,.161,.014,.017,.006,0x508dac)
  for(const y of [1.255,1.271])body.box(.119,y,.151,.035,.005,.006,ink,-.31)
  // Tubing over the collar, silver ear pieces and a round diaphragm.
  const tube=0x12263f
  for(const s of [-1,1]){
   body.pole(s*.159,1.253,.116,.012,.124,tube,.013,s*.121,.097,8)
   body.pole(s*.121,1.377,.097,.013,.028,tube,.012,s*.103,-.015,8)
  }
  body.pole(-.099,1.231,.151,.013,.025,tube,.012,-.159,.116,8)
  body.oval(-.099,1.23,.151,.042,.042,.012,navy,10)
  body.oval(-.099,1.23,.159,.036,.036,.012,steel,10)
  body.oval(-.099,1.23,.169,.024,.024,.006,0x476786,10)
  body.pole(.084,1.1,.168,.01,.155,tube,.012,.159,.116)
  for(const x of [.043,.122]){
   body.pole(.084,1.1,.168,.007,.066,steel,.006,x,.17)
   body.oval(x,1.166,.17,.011,.014,.011,tube,6)
  }
  return
 }
 const police=id===17
 const yoke=police?navy:0x273b4d
 body.loft(0,0,0,[[1.281,.226,.159],[1.35,.21,.145],[1.406,.09,.094]],yoke,10)
 body.loft(0,0,0,[[1.356,.132,.113],[1.418,.099,.098]],yoke,10)
 body.loft(0,0,0,[[.876,.221,.157],[.937,.224,.16]],ink,10)
 body.box(0,.886,.155,.069,.041,.012,steel)
 for(const s of [-1,1]){
  body.box(s*.165,.875,.097,.078,.099,.059,navy,-s*.61)
  body.box(s*.167,1.351,0,.097,.026,.148,top)
  body.oval(s*.138,1.371,.034,.012,.009,.012,steel,6)
  body.box(s*.111,1.136,.129,.103,.087,.015,yoke,-s*.4)
  body.box(s*.111,1.204,.133,.107,.026,.018,top,-s*.4)
  body.oval(s*.107,1.197,.141,.008,.008,.005,steel,6)
 }
 if(police){
  // Pale reflective bands continue around the blue tunic.
  for(const [y,h,col] of [[1.239,.046,accent],[1.248,.026,ivory],[1.02,.022,ivory]]){
   const offset=col===ivory?.004:0,w=(y>1.2?.227:.218)+offset
   body.loft(0,0,0,[[y,w,.16+offset],[y+h,w,.16+offset]],col,10)
  }
  body.box(0,.945,.164,.014,.383,.01,navy)
  body.quad([-.077,1.396,.113],[.077,1.396,.113],[.046,1.35,.147],[-.046,1.35,.147],ivory)
  body.tri([-.046,1.35,.147],[.046,1.35,.147],[0,1.299,.159],ivory)
  body.box(-.11,1.286,.132,.069,.021,.015,steel,.41)
  for(const s of [-1,1])legs.pole(s*.11,.225,s*.063,.078,.033,accent,.081,s*.109,s*.063,8)
 }else{
  // Slate service jacket, shoulder radio, breast pen and keys on a belt.
  body.box(0,.941,.151,.011,.414,.011,steel)
  body.box(0,1.3,.16,.022,.038,.009,ink)
  body.box(.121,1.201,.138,.076,.109,.046,ink,-.38)
  body.pole(.146,1.296,.132,.006,.136,ink,.005,.162,.102)
  for(const y of [1.236,1.251,1.266])body.box(.122,y,.166,.055,.006,.007,steel,-.38)
  body.box(.12,1.281,.166,.038,.016,.009,accent,-.38)
  body.pole(-.141,1.219,.123,.007,.055,accent)
  body.box(-.104,1.267,.138,.063,.021,.011,steel,.42)
  body.oval(-.142,.894,.133,.021,.027,.014,steel,8)
  for(const s of [-1,1]){
   body.pole(-.142+s*.018,.813,.143,.006,.075,steel,.008,-.142,.143)
   body.box(-.139+s*.017,.814,.142,.019,.013,.01,steel)
   legs.box(s*.181,.603,.046,.069,.128,.088,yoke,-s*.67)
   legs.box(s*.181,.709,.047,.076,.027,.091,top,-s*.67)
  }
 }
}

function eveningHair(face,id,hair,accent){
 if(id===16){
  face.oval(0,.111,-.085,.134,.147,.079,hair)
  face.oval(.045,.278,-.081,.093,.069,.086,accent)
  face.oval(.064,.334,-.103,.108,.107,.105,hair,10)
  face.oval(-.054,.227,.084,.084,.049,.048,hair,10)
 }else if(id===17){
  // Two-tone peaked cap with a plain brass stud.
  face.loft(0,0,0,[[.205,.149,.149],[.26,.158,.155]],ink,12)
  face.loft(0,0,0,[[.252,.174,.168],[.302,.18,.17],[.351,.121,.121],[.357,0,0]],ivory,12)
  face.oval(0,.213,.129,.149,.015,.096,ink,10)
  face.oval(0,.256,.17,.021,.022,.01,0xffcf54)
 }else{
  face.oval(-.039,.266,.046,.109,.058,.084,hair,10)
  for(const s of [-1,1]){
   face.oval(s*.125,.173,.005,.022,.068,.071,0xadb1ae)
   face.oval(s*.024,.094,.135,.026,.008,.008,hair)
  }
 }
}

// Six city regulars used to share the exact face and clothes of the
// family. Keep the cast recognisable from the film to their doorstep.
const neighbours={
 0:[0xbb7552,0x231e21,0x0b6466,0xf5c85a,0x39314e],
 2:[0xf6bf92,0xffeee0,0x802337,0xeac690,0x3e3647],
 4:[0xe2a276,0x913320,0x578434,0xffecab,0x2a3642],
 5:[0x945139,0x271e26,0x1d7d94,0x81f1d8,0x322449],
 9:[0xf7b484,0xa35321,0xc5404d,0xfee1c2,0x534273],
 14:[0xc9855c,0x4b2b26,0xe9a138,0x344961,0x2e4149]
}
// Gio touches his cap, Rino opens his arms, Vera waves with both hands,
// Lia greets with a hand on her heart and Mimì raises his left hand.
const familyGreeting={0:'cap',2:'open',5:'both',9:'heart',14:'left'}
const streetGreeting=['wave','left','ready','open']
// Keep the film costumes at the door, sewn into the moving torso/head
// batches. The apron, pockets and pendant stay behind the nearest lid.
function costume(id,body,face){
 if(id===2||id===9){
  const c=id===2?0xffe6be:0xec7152
  body.box(0,.944,.17,.284,.36,.025,c)
  for(const s of [-1,1])body.pole(s*.125,1.22,.159,.017,.141,c,.017,s*.109,.121)
  body.box(0,.759,.16,.33,.23,.034,c)
  body.box(0,.918,.184,.324,.033,.011,0x9b3b2e)
  body.box(.055,1.046,.186,.114,.069,.011,0xc87851)
  if(id===9)face.oval(.017,.302,-.026,.167,.029,.186,c,12)
 }else if(id===14){
  for(const s of [-1,1]){
   body.box(s*.127,1.11,.144,.086,.084,.026,0xffc460)
   body.box(s*.127,1.164,.157,.093,.017,.016,0xe4cfaf)
  }
  body.box(.126,1.169,.145,.024,.094,.023,0xb3221b)
  face.oval(0,.274,.007,.176,.088,.184,0x2e4157,12)
  face.oval(0,.219,.119,.135,.012,.09,0x1b2f3e)
 }else if(id===5){
  for(const s of [-1,1])body.pole(0,1.191,.17,.011,.162,0xeec976,.011,s*.11,.126)
  body.oval(0,1.197,.177,.024,.034,.016,0x54f0ca)
  face.oval(-.116,.24,.087,.033,.033,.025,0x54f0ca)
 }else if(id===0){
  body.box(0,1.155,.156,.41,.035,.023,0xf5c13c)
  body.box(0,1.086,.158,.39,.032,.019,0xfff0cc)
 }
}
export function customer(variant,ordinary=false){
 const local=ordinary&&neighbours[variant]
 const [skin,hair,top,accent,jeans]=local||[
  [0xe8a274,0x542a22,0x854633,0xffe6be,0x24364e],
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
  [0xffc399,0x61351c,0x55af84,0xffed96,0x263e5a],
  [0xe3a377,0x472536,0x007575,0x86ead2,0x13555b],
  [0xb97251,0x281e28,0x254e8f,0xdbfa58,0x152b49],
  [0xe2a375,0x565052,0x476070,0xf3bd59,0x243346]
 ][variant];
 const group=new T.Group(),chest=new T.Group(),legs=new Part(),body=new Part(),face=new Part(),arms=[];
 const evening=variant>=16,woman=evening?variant===16:variant%2===1,old=variant===2||variant===14;
 const glasses=local?variant===9:old||[4,5,11,13,18].includes(variant);
 const curls=local?[0,5].includes(variant):[4,6,7,9,10,12,15].includes(variant);
 for(const s of [-1,1]){
  let x=.116*s,z=s*.055;
  legs.box(x,.01,z+.045,.139,.043,.26,0x354352);
  legs.oval(x,.088,z+.05,.077,.066,.136,evening?(woman?ivory:ink):top);
  legs.pole(x,.097,z,.067,.365,jeans,.079,x*.94,z+.021,8);
  legs.pole(x*.94,.448,z+.021,.08,.431,jeans,.109,x*.76,0,8);
  legs.pole(x,.107,z,.071,.049,0x496580,.073);
 }
 legs.loft(0,0,0,[[.745,.182,.123],[.85,.201,.132],[.95,.162,.13]],jeans);
 body.loft(0,0,0,[[.845,.21,.145],[.928,.218,.153],[1.04,woman?.182:.21,.148],[1.28,.222,.155],[1.35,.206,.139],[1.405,.084,.09]],top,10);
 body.pole(0,1.37,0,.076,.124,skin,.073);
 if(!evening)body.pole(0,1.365,0,.143,.049,accent,.11,0,0,10);
 const family=!ordinary&&familyGreeting[variant],side=variant%2?-1:1
 if(evening)uniform(variant,body,legs,top,accent,skin);
 else if(family)costume(variant,body,face)
 else if(!woman){
  body.box(0,.881,.151,.018,.48,.012,ivory);
  body.box(-.103,1.192,.143,.093,.076,.012,accent)
 }else{
  body.box(.062,1.203,.156,.059,.172,.037,accent);
  body.box(.102,1.276,.14,.037,.106,.017,accent)
 }
 face.oval(0,.131,.013,.126,.159,.129,skin,10);
 face.oval(0,.212,-.018,.142,.118,.145,hair,10);
 if(evening)eveningHair(face,variant,hair,accent);
 else if(local&&old){
  for(const s of [-1,1])face.oval(s*.046,.081,.134,.05,.016,.013,hair);
  if(variant===14){
   face.oval(0,.248,-.01,.161,.102,.164,accent,10)
   face.oval(0,.213,.108,.155,.018,.116,top,10)
  }else for(let i=0;i<4;i++)face.oval(-.093+i*.05,.248,.055,.055,.071,.061,hair)
 }else if(curls){
  for(let i=0;i<11;i++){
   const a=i*PI/5.5;
   face.oval(.108*sin(a),.238+.028*sin(3*a),.094*cos(a)-.01,.058,.075,.061,hair)
  }
  if(variant===9||variant===15)face.oval(.015,.307,-.038,.16,.12,.17,hair,10);
  if(!woman&&variant!==4)face.oval(0,.021,.036,.11,.08,.08,hair);
 }else if(woman){
  face.oval(0,.069,-.088,.154,.229,.101,hair);
  if(variant===1||local)face.oval(.039,.32,-.051,.1,.095,.089,hair)
 }else if(!old){
  face.loft(0,0,-.018,[[.207,.15,.152],[.269,.142,.144],[.324,.104,.105],[.349,0,0]],top,10);
  face.oval(0,.219,.124,.148,.016,.101,accent,10)
 }else{
  face.oval(0,.04,.067,.1,.093,.077,hair);
 }
 if(glasses)face.box(0,.143,.148,.046,.01,.009,ink);
 if(variant===8||variant===12||local&&variant===4){
  for(let k=-2;k<=2;k++)body.box(0,1.04+k*.057,.149,.38,.018,.012,accent);
 }
 if(variant===3||variant===13)for(let k=-3;k<=3;k++)body.oval(k*.034,1.263+.007*k*k,.151,.015,.015,.014,ivory);
 face.oval(0,.105,.137,.018,.016,.018,skin,8);
 const eyes=new Part(),brows=new Part();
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
  const browZ=glasses?.15:.136
  const color=old?0x593e37:ink
  brows.quad([.023*s,.002,browZ],[.058*s,-.003,browZ-.005],
   [.058*s,.013,browZ-.005],[.023*s,.018,browZ],color)
  brows.quad([.058*s,-.003,browZ-.005],[.083*s,-.016,browZ-.014],
   [.083*s,-.005,browZ-.014],[.058*s,.013,browZ-.005],color)
  arms.push(arm(s,top,accent,skin))
 }
 const head=face.mesh(),torso=body.mesh();
 chest.position.y=.86;torso.position.y=-.86;head.position.set(0,.58,.012);
 head.name='head';chest.add(torso,head);
 const mouth=expression(),gaze=eyes.mesh(),brow=brows.mesh();
 mouth.position.set(0,.065,old?.149:.139);head.add(mouth,gaze,brow);
 const shadow=new T.Mesh(new T.CircleGeometry(.33,12),new T.MeshBasicMaterial({
  color:0x151323,transparent:true,depthWrite:false,opacity:.32
 }));
 shadow.rotation.x=-PI/2;shadow.position.y=.018;
 group.add(shadow,legs.mesh(),chest,...arms);
 const greeting=family||(evening?['wave','ready','open'][variant-16]:streetGreeting[variant%4])
 const acting=group.userData.acting={side,family}
 group.userData.animate=(t,receive,quality,speaking,ride)=>{
  const line=speaking===true?acting.dialogue:null
  const mood=acting.mood=line?.mood||reaction(quality,ride)
  acting.heading=ride?.heading
  const parcel=transfer(receive,acting),{reach,tuck}=parcel;
  const wave=sin(t*(old||variant===18?4.8:6.4)+variant)
  let greet=greeting
  const thanks=ease((receive-.46)/.54),nod=sin(thanks*PI)
  const glance=ease(receive/.31)*(1-ease((receive-.4)/.27))
  const idle=1-reach,blink=Math.abs(((t+variant*.53)%3.7)-1.2)
  // The head follows the box, then the customer and courier make eye
  // contact. A damaged order holds the gaze on one side of the lid.
  chest.rotation.x=.122*reach-.109*tuck
  chest.rotation.z=side*.025*idle*wave
  head.rotation.set(.028*sin(t*2.7)*idle+.17*glance,.1*sin(t*2.8)*idle,0)
  gaze.position.set(0,.141-.008*glance,0)
  gaze.scale.y=clamp(blink*15,.1,1)
  brow.position.y=(glasses?.19:.184)+.005*glance
  brow.rotation.z=0;brow.scale.y=.74
  mouth.userData.setExpression(mood)
  mouth.position.y=local&&old?.056:.064
  mouth.scale.set(.89,1,1)
  switch(mood){
   case 'hot':
    gaze.scale.y*=1-.56*nod**4
    brow.scale.y=.7
    mouth.scale.set(.8+.25*reach,.52+.45*reach+.28*nod,1)
    head.rotation.x+=.28*nod-.085*reach
    head.rotation.z=side*(family?.21:.09)*nod
    if(variant===0||variant===14)chest.rotation.x+=.082*nod
    break
   case 'warm':
    greet=side<0?'weigh':'offer'
    chest.rotation.z+=side*.069*tuck
    head.rotation.z=side*(.23*reach+.16*idle)
    head.rotation.y-=side*.11*tuck
    brow.rotation.z=side*.15
    gaze.scale.y*=.82
    break
   case 'cold':
    greet='shrug'
    chest.rotation.x-=.032*tuck
    head.rotation.x+=.199*reach
    head.rotation.y+=side*.43*sin(thanks*PI*2)
    brow.scale.y=1.12
    mouth.position.y+=.008
    break
   case 'damaged':
    greet=side<0?'open':'ready'
    chest.rotation.z-=side*.108*tuck
    head.rotation.x+=.21*reach
    head.rotation.z-=side*.18*reach
    head.rotation.y+=side*.096*tuck
    gaze.scale.y*=1.14
    gaze.position.x=side*.003
    brow.position.y+=.012
    mouth.scale.x=.47;mouth.position.y+=.017
    break
   case 'late':
    greet='watch'
    head.rotation.x+=.33*idle+.064*reach
    head.rotation.y+=.44*idle-.25*tuck
    gaze.scale.y*=.66
    brow.scale.y=-1.24
    break
  }
  if(variant===16)head.rotation.z-=.12*idle;
  if(variant===17)head.rotation.x+=.075*idle;
  if(variant===18)head.rotation.y-=.14*idle;
  const beat=speaking==null?wave:sin(t*3.1+variant)
  for(const a of arms)a.userData.receive(chest,parcel,receive,line?.gesture||greet,beat,line?.gesture?undefined:speaking)
 };
 return group
}

// From the rider's eyes, the carton stays on a pair of gloved palms
// until it rests on the customer's hands. All offsets are customer-local.
export function courierHands(){
 return [-1,1].map(side=>{
  const a=arm(side,0x106669,0x069591,null,true);
  a.visible=false;return a
 })
}
// Invite a second diner into view only when the pavement fits both.
// Pick one mark on the ground, independent of the greeting animation.
export function companion(client,city,Y){
 const {x,y,z}=client.position,a=client.rotation.y
 // Stage advances the customer 32 cm along the road, often towards
 // the companion's mark. Leave room for both pairs of elbows there.
 const hd=client.userData.acting.heading
 const advance=hd==null?0:.32*sin(hd+a)
 for(const back of [.35,.05])for(const side of [1,-1]){
  const across=side*(.81+Math.max(0,-side*advance))
  const X=x+across*cos(a)-back*sin(a),Z=z-across*sin(a)-back*cos(a)
  const h=Y(X,Z),d=Math.hypot(X-x,Z-z)
  if(Math.abs(h-y)>.18||city.curbBlocked(X,Z))continue
  if(city.clearance(x,z,(X-x)/d,(Z-z)/d,d+.39)<d+.37)continue
  const mark={x:X,y:h+.022,z:Z,side,yaw:a-side*.43}
  client.userData.acting.partner=mark
  return mark
 }
 return false
}

// Follow the presenter's hands into the exchange. On release hold a
// two-shot if there is room on the pavement, otherwise follow the face.
// The off-axis shots pivot around the carton so both edges stay visible.
export function handoff(cam,client,pizza,hands,progress,landscape,side=0,reduced=false){
 const acting=client.userData.acting
 const parcel=transfer(progress,acting),{reach,release,along,up,across}=parcel;
 const angle=client.rotation.y,dx=sin(angle),dz=cos(angle);
 const {x,y,z}=client.position;
 const {mood,side:turn,family,partner}=acting
 const close=reduced||side?0:ease((progress-.42)/.51)
 const overhead=mood==='damaged'||mood==='cold'
 const start=(side?0:overhead?-.08:family?.092:0)*clamp((cam.aspect-.35)/.16,0,1)
 const pan=turn*mix(start,overhead?-.245:mood==='warm'?.23:family?.173:.073,close)
 const depth=landscape?1.715:1.745+maxNarrow(cam.aspect);
 const high=1.535-.03*reach-.071*release+mix(-start*.71,overhead?.24:mood==='warm'?.12:0,close);
 const back=depth+.165*(1-reach)+.07*release+(side&&!landscape?.24:0);
 const sway=(.045-.029*release)*clamp((cam.aspect-.32)/.14,0,1)+pan;
 // Measure the partner in the customer's plane. A deep pavement lets
 // the two faces share a tighter frame than a shallow strip of kerb.
 let span=1.15
 if(side&&partner&&!reduced){
  const u=partner.x-x,v=partner.z-z
  span=clamp(side*(u*dz-v*dx)*back/(back-u*dx-v*dz),.69,1.3)
 }
 const aim=side?side*span*.37:(reduced?0:across)-pan*mix(.75,.39,close)
 const focus=(landscape?1.28+.041*close:1.148+.07*close)-(overhead?.093*close:0)
 const portrait=Math.max(overhead?51:family?45:mood==='warm'?56:49,Math.atan(.245/cam.aspect)*360/PI)
 if(side){
  const width=landscape?.61:.24+.2*span
  cam.fov=Math.max(landscape?48:57,Math.atan(width/cam.aspect)*360/PI)
 }else if(landscape)cam.fov=47-(overhead?3:5)*close
 else cam.fov=mix(Math.max(61,Math.atan(.22/cam.aspect)*360/PI),portrait,close)
 const margin=side?.19*clamp((cam.aspect-1.17)/.46,0,1):.25
 const panel=landscape?Math.atan(margin*Math.tan(cam.fov*PI/360)*Math.min(cam.aspect,2.4)):0
 cam.position.set(x+dx*back+dz*sway,y+high,z+dz*back-dx*sway);
 cam.rotation.set(-Math.atan2(high-focus,back),angle+Math.atan2(sway-aim,back)+panel,0,'YXZ');
 cam.updateProjectionMatrix();
 pizza.rotation.set(0,angle,0);
 pizza.position.set(x+dx*along+dz*across,y+up,z+dz*along-dx*across);
 for(const a of hands){
  a.visible=release<1;
  a.position.copy(client.position);a.rotation.y=angle;
  a.userData.offer(parcel)
 }
}
function maxNarrow(aspect){return Math.max(0,.52-aspect)*1.8}
