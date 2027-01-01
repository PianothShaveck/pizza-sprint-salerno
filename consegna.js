import {portrait} from './ritratti.js'
import {preciseStop} from './specialita.js'
import {HOT_QUALITY,HANDOFF} from './ordini.js'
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

// The direct pass, a low pass from one side and a higher look over
// the lid share a single grip. Pick once per door, independent of the
// rendering clock. Each pass couples the eye line to the offer.
const lowPass={side:1,gesture:'beckon',offer:.108,arm:.314,pan:.475,height:1.46,margin:.315}
const highPass={side:-1,gesture:'invite',offer:-.094,arm:-.301,pan:-.417,height:1.962,margin:.265}
const passes=[null,lowPass,highPass]
function deliveryShot(ride){
 if(!ride?.customer||ride.customer.guest||ride.bill?.boxes===2)return null
 const first=(ride.roundIndex||0)+(ride.storyJob?0:ride.zone||0)
 // A parking exchange can pick the kerb before the count advances.
 const door=Math.max(0,(ride.done||0)-(ride.hold>0?1:0))
 return passes[(first+door)%passes.length]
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
 const shot=deliveryShot(r)
 let fallback
 spot.yaw=spot.side*.23;
 for(const bias of [.23,-.12,.51,-.42,0]){
  const yaw=spot.side*bias,dx=sin(angle+yaw),dz=cos(angle+yaw);
  if(city.clearance(x,z,dx,dz,2.4)<2.2||city.curbBlocked(x+dx*1.8,z+dz*1.8))continue;
  if([1,2.3,3.7,5.1,6.6].some(d=>city.curbBlocked(x-dx*d,z-dz*d)))continue;
  if(shot){
   // Also check the outward edge of the swing. Prefer a clean angle
   // over turning the camera through a wall on a narrow pavement.
   fallback??=yaw
   const outer=angle+yaw+shot.side*.26
   if(city.clearance(x,z,sin(outer),cos(outer),2.4)<2.33)continue
  }
  spot.yaw=yaw
  return spot
 }
 if(fallback!=null)spot.yaw=fallback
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
 // Story contacts comment on the food or the help, not on a missed
 // optional timer. Follow the priorities of answer() and nightLine().
 const contact=ride?.customer?.line
 if(contact&&ride.road?.helped)return 'hot'
 if(quality<(contact?45:50))return ride?.damage>0?'damaged':'cold'
 // The double bonus is settled at the second door only. Stage sees
 // the updated delivery count after the receipt is issued.
 const kind=ride?.job?.kind
 const due=kind==='time'||kind==='double'&&ride.done===3
 if(due&&!contact&&!ride.customer?.night&&ride.bill?.extra===0)return 'late'
 return quality>=HOT_QUALITY?'hot':'warm'
}

// Story and night dialogue can stay on screen for several seconds.
// Let the recipient take the pizza first. The special guest keeps the
// original delay for his reply and does not lose his clasped-hands pose.
export function handoffProgress(r,spot){
 if(!r.customer?.guest&&(r.customer?.line||r.customer?.night)){
  if(spot.start==null||spot.receipt!==r.bill){
   spot.receipt=r.bill
   spot.start=r.hold
  }
  return clamp((spot.start-r.hold)/HANDOFF,0,1)
 }
 return clamp(1-r.hold/HANDOFF,0,1)
}

// Customer coordinates, metres. Both pairs of wrists follow this path.
// Chest, wrists and carton turn together over the planted feet. Start
// carrying away only after release and keep the lid level throughout.
function transfer(t,acting){
 const reach=ease((t-.025)/.42),release=ease((t-.51)/.32),tuck=ease((t-.59)/.34);
 const shot=acting?.shot
 const angle=shot?-shot.side*(.076+.06*reach+.152*tuck):0
 const parcel={reach,release,tuck,shot,angle,across:0,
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
 if(shot){
  const offered=1-reach
  parcel.across+=shot.offer*offered
  parcel.up+=.032*offered
  parcel.along-=(shot===lowPass?.07:.105)*offered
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
 if(rider)root.userData.offer=({along,up,across,reach,release,shot})=>{
  const offset=shot?.arm||0
  shoulder.set(side*(.313+.03*release)+offset,.952-.14*release,along+z+(shot?.438:.49+.09*reach)+.36*release);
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
  const leads=parcel.shot?.side===-side
  const ready=ease(t/(leads?.17:.27)),close=ease((t-(leads?.15:.22))/(leads?.295:.225));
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
  }else if(greet==='beckon'){
   if(side<0){
    wide=.33;high=1.342+.041*wave;front=.28;tilt=.86;roll=-.33
   }else{
    wide=.211;high=.973;front=.093;tilt=.33;roll=.52
   }
  }else if(greet==='invite'){
   wide=side<0?.342:.404;high=side<0?1.371+.05*wave:1.168;front=.21;tilt=.38;roll=-.5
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
// A shy grin, a full smile or a raised corner. Keep bad news unambiguous.
const smiles=[
 [.011,.014,.006,.007],[.019,.024,.009],[.012,.011,0],[.016,.016,.006,-.005]
]
const expressions={
 warm:[.006,.004,0,.009],
 cold:[-.023,.004,0],
 late:[-.008,.005,0],
 damaged:[-.018,.033,0]
}
function expression(variant){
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
  const [curve,gap,teeth,tilt=0]=mood==='hot'?smiles[variant%4]:expressions[mood]
  for(let i=0;i<attr.count;i++){
   const x=attr.getX(i)/.054,row=rows[i]
   const top=curve*x*x+tilt*x
   const depth=row>=2?.004+(row-2)*teeth*(1-x*x):row*(.007+gap*(1-x*x))
   attr.setY(i,top-depth)
  }
  attr.needsUpdate=true
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
 }
 return mouth
}

export function customer(variant,ordinary=false){
 const group=new T.Group(),chest=new T.Group()
 const {legs,body,face,eyes,brows,skin,top,accent,side,glasses,family,old,greeting}=portrait(variant,ordinary)
 const arms=[arm(-1,top,accent,skin),arm(1,top,accent,skin)]
 const head=face.mesh(),torso=body.mesh();
 chest.position.y=.86;torso.position.y=-.86;head.position.set(0,.58,.012);
 head.name='head';chest.add(torso,head);
 const mouth=expression(variant),gaze=eyes.mesh(),brow=brows.mesh();
 const width=[.78,.87,.82,.92][variant%4]
 mouth.position.set(0,.065,variant===2&&!ordinary?.14:.133);head.add(mouth,gaze,brow);
 const shadow=new T.Mesh(new T.CircleGeometry(.33,12),new T.MeshBasicMaterial({
  color:0x151323,transparent:true,depthWrite:false,opacity:.32
 }));
 shadow.rotation.x=-PI/2;shadow.position.y=.018;
 group.add(shadow,legs.mesh(),chest,...arms);
 const acting=group.userData.acting={side,family}
 group.userData.animate=(t,receive,quality,speaking,ride,reduced=false)=>{
  if(reduced)t=0
  const line=speaking===true?acting.dialogue:null
  const mood=acting.mood=line?.mood||reaction(quality,ride)
  acting.speaks=!!(ride?.customer?.line||ride?.customer?.night)
  acting.heading=ride?.heading
  const shot=acting.shot=ride?.hold>0&&speaking==null&&!reduced?deliveryShot(ride):null
  const parcel=transfer(receive,acting),{reach,tuck}=parcel;
  const wave=sin(t*(old||variant===18?4.8:6.4)+variant)
  let greet=greeting
  const thanks=ease((receive-.46)/.54),nod=sin(thanks*PI)
  const glance=ease(receive/.31)*(1-ease((receive-.4)/.27))
  const idle=1-reach,blink=Math.abs(((t+variant*.53)%3.7)-1.2)
  // The head follows the box, then the customer and courier make eye
  // contact. A damaged order holds the gaze on one side of the lid.
  chest.rotation.set(.122*reach-.109*tuck,0,side*.025*idle*wave,'YXZ')
  head.rotation.set(.028*sin(t*2.7)*idle+.17*glance,.1*sin(t*2.8)*idle,0)
  gaze.position.set(0,.141-.008*glance,0)
  gaze.scale.y=reduced?1:clamp(blink*15,.1,1)
  brow.position.y=(glasses?.19:.184)+.005*glance
  brow.rotation.z=0;brow.scale.y=.74
  mouth.userData.setExpression(mood)
  mouth.position.y=old||variant===18?.056:.063
  mouth.scale.set(width,1,1)
  switch(mood){
   case 'hot':
    gaze.scale.y*=1-.56*nod**4
    brow.scale.y=.7
    mouth.scale.x+=.103*reach;mouth.scale.y=.48+.45*reach+.25*nod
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
  // Story and night contacts speak while holding the order. The second
  // diner follows the box with their eyes but doesn't mouth the same line.
  if(ride?.hold>0&&!reduced){
   if(speaking===false){
    head.rotation.x+=.12+.053*sin(t*3.1)
    gaze.position.y-=.005
   }else if(speaking==null&&(ride.customer?.line||ride.customer?.night)){
    const voice=ease((receive-.24)/.42)*ease(ride.hold/.42)
    const syllable=Math.abs(sin(t*(old?11:14))*cos(t*5.2))
    mouth.scale.y*=1+voice*(.56*syllable-.21)
    head.rotation.y+=voice*.084*sin(t*3.8+variant)
    head.rotation.x+=voice*.041*sin(t*6.2)
   }
  }
  if(shot){
   // Look towards the rider, then follow the moving carton.
   head.rotation.y+=shot.side*(.22-.15*glance)
   head.rotation.x+=(shot===lowPass?.072:-.13)*(1-glance)
   head.rotation.y-=parcel.angle*(.86-.43*glance)
   if(mood==='hot'||mood==='warm')greet=shot.gesture
  }
  if(variant===16)head.rotation.z-=.12*idle;
  if(variant===17)head.rotation.x+=.075*idle;
  if(variant===18)head.rotation.y-=.14*idle;
  const beat=speaking==null?wave:sin(t*3.1+variant)
  // Solve the arms in the same space as the box, then turn the
  // complete assembly. A cached model must also reset this on approach.
  for(const a of arms){
   a.userData.receive(chest,parcel,receive,line?.gesture||greet,beat,line?.gesture?undefined:speaking)
   a.rotation.y=parcel.angle
  }
  chest.rotation.y=parcel.angle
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
 // Put the companion on the left when possible. This leaves the meal
 // in the unobstructed half of the screen on landscape phones.
 for(const back of [.35,.05])for(const side of [-1,1]){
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
 const {mood,side:turn,family,partner,shot}=acting
 const close=reduced||side?0:ease((progress-.42)/.51)
 const overhead=mood==='damaged'||mood==='cold'
 const start=(side?0:overhead?-.08:family?.092:0)*clamp((cam.aspect-.35)/.16,0,1)
 const swing=overhead?-.245:mood==='warm'?.23:family?.173:.073
 const pan=shot?shot.pan-shot.side*.096*close:turn*mix(start,swing,close)
 // If the pavement only fits a companion on the right, a standard
 // two-shot would put the cartons under the dialogue on the left.
 // Keep the lens on the recipient and step back, within the 2.2 m
 // clearance checked by meetingSpot.
 const widePair=landscape&&side>0
 const depth=landscape?(widePair?2.005:1.715):1.745+maxNarrow(cam.aspect);
 const lift=shot?.036*close:mix(-start*.71,overhead?.24:mood==='warm'?.12:0,close)
 const high=(shot?.height??1.535)-.03*reach-.071*release+lift
 const back=depth+(shot?.08:0)+.165*(1-reach)+.07*release+(side&&!landscape?.24:0);
 const sway=(.045-.029*release)*clamp((cam.aspect-.32)/.14,0,1)+pan;
 // Measure the partner in the customer's plane. A deep pavement lets
 // the two faces share a tighter frame than a shallow strip of kerb.
 let span=1.15
 if(side&&partner&&!reduced){
  const u=partner.x-x,v=partner.z-z
  span=clamp(side*(u*dz-v*dx)*back/(back-u*dx-v*dz),.69,1.3)
 }
 let aim=(reduced?0:across)-pan*mix(.75,.39,close)
 if(side)aim=widePair?0:side*span*.37
 else if(shot)aim=-pan*.28+.73*along*sin(parcel.angle)+.72*parcel.tuck*across
 let focus=(landscape?1.28+.041*close:1.148+.07*close)-(overhead?.093*close:0)
 if(shot===highPass)focus-=.12*(1-reach)
 // In portrait, the reply panel sits below the box. Keep the near
 // corner above the panel even when the customer lowers a cold meal.
 if(acting.speaks&&!landscape&&!side){
  focus-=.125*(1-.96*reach)
  if(shot===highPass)focus-=.148*reach*(1-.68*release)
  focus-=parcel.tuck*(overhead?.165:mood==='warm'?.07:0)
 }
 const portrait=Math.max(overhead?51:family?45:mood==='warm'?56:49,Math.atan(.245/cam.aspect)*360/PI)
 if(side){
  const width=landscape?(widePair?1.06:.665):.24+.2*span
  cam.fov=Math.max(landscape?48:57,Math.atan(width/cam.aspect)*360/PI)
 }else if(landscape)cam.fov=47-(overhead?3:5)*close
 else cam.fov=mix(Math.max(61,Math.atan(.22/cam.aspect)*360/PI),portrait,close)
 if(shot&&!landscape)cam.fov+=3+4*close
 if(acting.speaks&&!side){
  const clearance=landscape?Math.atan(.696/cam.aspect)*360/PI:mood==='hot'?51:67
  cam.fov=Math.max(cam.fov,clearance)
 }
 const margin=widePair?.14:side?.18:shot?.margin??(acting.speaks?.325:.25)
 const panel=landscape?Math.atan(margin*Math.tan(cam.fov*PI/360)*Math.min(cam.aspect,2.4)):0
 cam.position.set(x+dx*back+dz*sway,y+high,z+dz*back-dx*sway);
 cam.rotation.set(-Math.atan2(high-focus,back),angle+Math.atan2(sway-aim,back)+panel,0,'YXZ');
 cam.updateProjectionMatrix();
 const turnTo=angle+parcel.angle,u=sin(turnTo),v=cos(turnTo)
 pizza.rotation.set(0,turnTo,0);
 pizza.position.set(x+u*along+v*across,y+up,z+v*along-u*across);
 for(const a of hands){
  a.visible=release<1;
  a.position.copy(client.position);a.rotation.y=turnTo;
  a.userData.offer(parcel)
 }
}
function maxNarrow(aspect){return Math.max(0,.52-aspect)*1.8}
