import {serviceCounter} from './forno.js'
import {atBuilding} from './sosta.js'
import {ospite} from './ospite.js'
import {Urgenza} from './urgenza.js'
import {Imprevisti} from './imprevisti.js'
import * as T from './three.module.js'
import {creaScooter} from './veicoli.js'
import {creaMezzo,aggiornaMezzo} from './mezzi.js'
import {creaParcheggiatore} from './parcheggio.js'
import {City} from './citta.js'
import {Batch,sky,tela,texture} from './forme.js'
import {mix,sin,cos,min,max,dist,PI,wrap,clamp,HANDOFF,STOP_RADIUS} from './corsa.js'
import {StopZone,customer,frameExchange,meetingSpot,patrolSpot,companion,courierHands,handoff,handoffProgress} from './consegna.js'
import {Rain} from './pioggia.js'
import {Signals} from './incroci.js'
import {Gulls} from './golfo.js'
const palette=[0xf1dfbc,0xc34037,0x3569ab,0xcbd6da,0x20465f,0xe89e33,0x7bb8ab];
function targetTexture(outside=false,side=0){
 let c=tela(192);c.fillStyle='#ff4737';c.strokeStyle='#fffbeb';c.lineWidth=7;
 c.save()
 if(side){c.translate(96,96);c.rotate(-side*PI/2);c.translate(-96,-96)}
 c.beginPath();c.arc(96,71,63,2.52,6.91);c.lineTo(96,182);c.closePath();c.fill();c.stroke();
 c.restore()
 if(side)c.translate(-side*25,25)
 c.fillStyle='#fff7d9';c.beginPath();c.arc(96,71,42,0,Math.PI*2);c.fill();
 c.fillStyle='#a03625';c.beginPath();
 if(outside){
  c.arc(96,55,14,0,PI*2);c.fill();c.beginPath()
  c.moveTo(68,96);c.bezierCurveTo(68,63,124,63,124,96);c.closePath()
 }else{
  c.moveTo(65,71);c.lineTo(96,44);c.lineTo(127,71);c.lineTo(119,71);c.lineTo(119,94);c.lineTo(104,94);c.lineTo(104,74);c.lineTo(88,74);c.lineTo(88,94);c.lineTo(73,94);c.lineTo(73,71)
 }
 c.fill();
 return texture(c)
}
const pinRotation=new T.Quaternion()
// A pin crossing the left or right edge should point out of frame.
// Work in camera space so slopes and camera roll need no extra offsets.
export function positionPin(pin,cam,size,height){
 const p=pin.position
 p.sub(cam.position).applyQuaternion(pinRotation.copy(cam.quaternion).invert())
 if(p.z>=-cam.near){pin.visible=false;return 0}
 const h=-p.z*Math.tan(cam.fov*PI/360),w=h*cam.aspect
 const scale=min(size,h*.26)
 const edge=w-scale*.5-2*h*5/height
 const side=Math.abs(p.x)>edge?Math.sign(p.x):0
 if(side){
  p.x=edge*side
  p.y=clamp(p.y,-h*.25,h*.26)
 }
 p.applyQuaternion(cam.quaternion).add(cam.position)
 pin.quaternion.copy(cam.quaternion)
 pin.scale.setScalar(scale)
 return side
}
function target(){
 let m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:targetTexture(),alphaTest:.47,side:T.DoubleSide,depthTest:false,depthWrite:false,fog:false}));
 m.renderOrder=50;return m
}
import {Incontri} from './incontri.js'

const ease=u=>u*u*(3-2*u)

// With a stationary rider both half circles lead to the same heading.
// Check the walls once at reversal, then shorten the boom before it
// swings into the narrowest part. Prefer space over a fixed turn side.
function pivot(city,r,theta,offset){
 const turn=wrap(r.heading-theta)
 // A second tap can reverse the rider again while the camera is still
 // catching up. In that case retrace the short arc, never a full orbit.
 const sweeps=[turn]
 if(Math.abs(turn)>2.65)sweeps.push(turn-Math.sign(turn)*2*PI)
 let best
 for(const sweep of sweeps){
  let room=offset,total=0
  for(let i=1;i<=12;i++){
   const a=theta+i*sweep/12
   const d=city.clearance(r.x,r.z,-sin(a),cos(a),offset+.6)-.55
   room=min(room,d)
   total+=d
  }
  const score=room+total/48
  if(!best||score>best.score)best={sweep,room:max(1.25,room),score,offset,age:0}
 }
 return best
}

export class Stage{
 async init(canvas,r,map,Y){
  this.canvas=canvas;this.r=r;this.Y=Y;this.t=0;this.theta=r.heading;this.last=null;this.shake=0;this.look=0;this.far=false;this.orbit=0;this.freeLook=0;
  try{
   let gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
   if(!gl)throw Error('software');
   this.renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false})
  }catch{
   const {CPURenderer}=await import('./cpu.js');this.renderer=new CPURenderer({canvas});this.cpu=true
  }
  let scene=this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(54,1,.18,14000);
  this.scale=1;this.resize();this.day=sky();scene.background=this.day;
  scene.fog=new T.Fog(0xb5e1f4,45,this.cpu?375:545);
  let sun=new T.DirectionalLight(0xffefd9,2.04);sun.position.set(-5.3,9,6.5);
  this.sun=sun;this.hem=new T.HemisphereLight(0xfafaff,0xf6e3de,2.1);scene.add(this.hem,sun);
  this.signals=new Signals(scene,Y,r.net.lights);
  this.urgenza=new Urgenza(scene);
  this.city=new City(scene,map,Y,this.cpu,r.net.lights);this.city.update(r,true);
  this.incontri=new Incontri(this.city);
  this.bike=creaScooter();scene.add(this.bike);
  this.carCache=new Map;this.cars=new Map;this.obstacles=new Imprevisti(scene,Y,this.cpu,this.city);
  this.sign=target();this.house=this.sign.material.map;scene.add(this.sign);
  this.customers=[];
  this.men=[creaParcheggiatore()];this.man=this.men[0];scene.add(this.man);
  let pack=new Batch();
  pack.box(0,0,0,.42,.069,.42,0xffe6a8);pack.box(0,.067,0,.43,.012,.43,0xf05135);pack.box(0,.079,0,.392,.002,.392,0xffd469);
  pack.box(0,.082,0,.334,.002,.334,0xfff0cc);
  for(let i=0;i<12;i++){
   const a=i*PI/6,b=a+PI/6;
   pack.tri([0,.086,0],[.124*cos(b),.086,.124*sin(b)],[.124*cos(a),.086,.124*sin(a)],0xf05135);
  }
  pack.tri([-.073,.087,.051],[.073,.087,.051],[0,.087,-.085],0xffdb6a);
  pack.box(0,.088,.049,.153,.003,.022,0xd66c26);
  for(const [x,z] of [[-.028,.017],[.026,.028],[.004,-.026]])pack.box(x,.092,z,.024,.002,.024,0xef4830);
  this.hands=courierHands();scene.add(...this.hands);
  this.pizza=pack.mesh();scene.add(this.pizza);
  this.secondBox=this.pizza.clone();this.secondBox.position.y=.097;
  this.pizza.add(this.secondBox);
  // A low rack spans all six cases. The tied cartons move as one load.
  const tray=new Batch();
  tray.box(0,0,0,.62,.03,.58,0x263953);
  for(const s of [-1,1])tray.box(.23*s,-.092,0,.025,.10,.41,0x304366);
  const stack=new Batch();
  for(let i=0;i<3;i++){
   stack.box(0,i*.072,0,.535,.064,.49,0xffe6aa);
   stack.box(0,.061+i*.072,0,.544,.012,.50,[0x09ad85,0xf5edce,0xed4933][i])
  }
  for(const s of [-1,1]){
   stack.box(.187*s,0,0,.03,.22,.511,0x243b52)
  }
  this.tray=tray.mesh();this.tray.position.set(0,1.343,.70);
  this.stack=stack.mesh();this.tray.add(this.stack);this.tray.visible=false;
  this.bike.add(this.tray);

  this.zoneMark=new StopZone(Y,STOP_RADIUS);scene.add(this.zoneMark.mesh);
  this.birds=new Gulls(map.coast,this.cpu);scene.add(this.birds.mesh)
 }
 light(dusk){
  this.dusk=!!dusk;
  if(dusk&&!this.evening)this.evening=sky(true);
  this.scene.background=dusk?this.evening:this.day;
  this.sun.position.set(-5.3,dusk?3.5:9,6.5);
  this.sun.color.set(dusk?0xffba70:0xffefd9);
  this.sun.intensity=dusk?2.45:2.04;
  this.hem.intensity=dusk?1.45:2.1;
  this.hem.color.set(dusk?0xe7d2ff:0xfafaff);this.hem.groundColor.set(dusk?0xd4a5a1:0xf6e3de);
  this.scene.fog.color.set(dusk?0xffc399:0xb5e1f4);
  this.city.light(this.dusk)
 }
 weather(active){
  if(active&&!this.rain)this.rain=new Rain(this);
  this.rain?.set(active)
 }
 resize(){
  let w=innerWidth,h=innerHeight;this.aspect=w/h;
  const scale=(this.cpu?min(1.7,Math.sqrt(575000/(w*h))):min(2,devicePixelRatio,Math.sqrt(1980000/(w*h))))*this.scale;
  this.renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()
 }
 renderGhost(r,home){
  if(this.ghost)this.ghost.visible=false;
  if(home||!this.sprint||!this.ghostOn)return;
  const p=this.sprint.ghost(r);
  if(!p)return;
  const d=dist(p,r);if(d<3.6||d>78)return;
  if(!this.ghost){
   const g=this.ghost=creaScooter();
   g.children[0].visible=false;
   const glow=this.outline=new T.MeshBasicMaterial({color:0x50fff1,transparent:true,opacity:.38,depthWrite:true});
   g.traverse(o=>{if(o.isMesh)o.material=glow});
   this.scene.add(g)
  }
  const ghost=this.ghost;
  ghost.visible=true;this.outline.opacity=.42*min(1,(d-3.6)/4,(78-d)/22);
  ghost.position.set(p.x,this.Y(p.x,p.z)+.03,p.z);
  const x=sin(p.heading),z=-cos(p.heading);
  const pitch=Math.atan((this.Y(p.x+x*2,p.z+z*2)-this.Y(p.x-x*2,p.z-z*2))*.25);
  ghost.rotation.set(pitch,-p.heading,-p.roll*.87,'YXZ')
 }
 // A searched destination can sit to one side of the road. Frame it
 // while parked, then yield to the normal camera as the rider sets off.
 arrival(view){
  const r=this.r
  this.framing=false;this.visit=null;this.orbit=this.rise=0
  if(!view||!r.free||this.effects.reduced)return
  this.framing=true
  this.visit=view
  this.orbit=clamp(wrap(Math.atan2(view.x-r.x,r.z-view.z)-r.heading),-1.42,1.42)
  this.rise=view.rise??.134
 }
 driveView(dt,home,reset){
  const {r,cam,Y,t}=this,landscape=this.aspect>1.17
  let f=home?1:0;this.look=this.last===null?f:mix(this.look,f,min(1,dt*5.2));
  let l=this.look,hd=r.heading;
  const reverse=!reset&&Math.abs(wrap(hd-this.prev.heading))>2.65&&r.v<2.1
  if(reset||reverse&&this.effects.reduced){
   this.theta=hd;this.pivot=null;this.offset=undefined
   this.pitch=Math.atan(r.slope);this.surge=this.ahead=0
  }else if(home||r.hold||r.encounter||this.freeLook||this.freePitch||this.lookMode||this.framing||this.effects.reduced)this.pivot=null
  else if(reverse)this.pivot=pivot(this.city,r,this.theta,this.offset)
  let arm=Infinity
  if(this.pivot){
   const p=this.pivot,u=min(1,(p.age+=dt)/.42)
   this.theta=hd-p.sweep*(1-ease(u))
   if(u<.65)arm=mix(p.offset,p.room,ease(min(1,u*2.85)))
   if(u===1)this.pivot=null
  }else this.theta+=wrap(hd-this.theta)*(1-Math.exp(-dt*12.7))
  if(home||!r.free||r.v>.12||this.freeLook||this.freePitch||this.lookMode||this.effects.reduced||this.sprint)this.framing=false;
  if(!this.framing)this.orbit=mix(this.orbit,home||r.hold||r.encounter?0:this.freeLook,1-Math.exp(-dt*15));
  // Look through a bend using the bars, never the navigation route.
  const aim=this.effects.reduced||home||r.hold||r.encounter||this.freeLook?0:
   (r.steer*.118+r.slide*.07)*clamp((r.v-2)/7,0,1);
  this.ahead=mix(this.ahead||0,aim,1-Math.exp(-dt*8.6));
  let yaw=this.theta+this.ahead+this.orbit+l*((landscape?.385:.308)+sin(t*.22)*.078)+r.roll*.206*(1-l);
  const rate=reset||!dt?0:wrap(yaw-this.prev.yaw)/dt
  this.prev={x:r.x,z:r.z,heading:hd,yaw};this.last=r.zone;
  this.pitch=mix(this.pitch||0,Math.atan(r.slope),min(1,dt*7));
  let h=this.pitch*cos(this.orbit),forward=sin(yaw),front=-cos(yaw),right=cos(yaw),side=sin(yaw);
  const rush=clamp(r.v/24,0,1);
  this.surge=mix(this.surge||0,this.effects.reduced?0:min(1,r.boost*2.7+(r.pulling?.64:0)+r.draft*.15),1-Math.exp(-dt*8));
  const high=this.far?this.city.highView(r.x,r.z):0
  let distCam=mix((landscape?5.79:5.72)+high*2.9+rush*.27+this.surge*.16,landscape?4.48:4.99,l);
  this.shake=max(0,this.shake-dt*1.5);
  let clear=this.city.clearance(r.x,r.z,-forward,-front,distCam+.6)-.55;
  // The long boom can clear a corner on one frame and hit the next
  // facade several metres closer on the next. Predict only in a bend.
  if(high&&r.v>2&&Math.abs(rate)>.25&&!home&&!this.freeLook&&!this.freePitch&&!this.lookMode&&!this.pivot){
   const a=yaw+clamp(rate*.20,-.51,.51),u=r.v*.20
   const room=this.city.clearance(r.x+sin(hd)*u,r.z-cos(hd)*u,-sin(a),cos(a),distCam+.6)-.55
   clear=min(clear,max(4.8,this.offset-18*dt,room))
  }
  let desired=max(1.25,min(distCam,clear,arm));
  this.offset=home?distCam:this.offset===undefined?desired:min(desired,mix(this.offset,desired,min(1,dt*4)));
  // Descend with the boom in alleys, including when high view is on.
  // Otherwise the camera looks straight down and hides the next street.
  const lift=home?0:high*clamp((this.offset-4.8)/max(.1,distCam-4.8),0,1)
  let height=mix((landscape?3.24:3.55)+lift*2.48-rush*.19,landscape?1.93:2.2,l)
  const tight=home?0:clamp((4.8-this.offset)/3.35,0,1);
  if(!home){
   height=mix(height,2.52,tight);distCam=this.offset
  }
  let X=r.x-forward*distCam,Z=r.z-front*distCam;
  let up=max(Y(X,Z)+1.03,r.y+height-h*distCam)+this.shake*Math.sin(t*42)*.107;
  let pan=l*(landscape?1.17:0);
  // Keep the near side of a street lamp from filling the phone on a
  // bend. Restore the close plane for portraits, photos and cutaways.
  const closeUp=home||r.encounter||r.hold||this.framing||this.lookMode||r.road?.chase
  cam.near=closeUp ? .18 : clamp((distCam-2)*.34,.18,min(1.15,.84/this.aspect))
  cam.fov=mix((landscape?56:69)+r.v*.235+this.surge*5.4+tight*(landscape?23:16),landscape?44:56,l);cam.updateProjectionMatrix();
  cam.position.set(X-right*pan,up,Z-side*pan);
  // Leave the bottom strip for the pedals and the first-ride hint.
  const shortScreen=!landscape&&!this.framing?clamp((590-innerHeight)/110,0,1)*.067:0
  let pitch=mix((landscape?.289:.249+shortScreen)+lift*.135-rush*.048,landscape?.165:.155,l)-h;
  if(tight)pitch=mix(pitch,Math.atan((up-r.y-1.53)/distCam),tight);
  if(!this.framing)this.rise=mix(this.rise||0,home||r.encounter||r.hold?0:this.freePitch||0,1-Math.exp(-dt*12));
  pitch-=this.rise;
  // A wall behind the rider can push the camera almost overhead.
  // Keep the selected entrance in frame even on steep or narrow streets.
  if(this.framing&&this.visit&&!this.visit.eye){
   const {x,z}=this.visit
   const range=Math.hypot(X-x,Z-z)
   const target=Math.atan2(up-Y(x,z)-3.5,range)
   const limit=target+(landscape?.14:.18)
   if(pitch>limit){
    this.rise+=pitch-limit;pitch=limit
   }
  }
  cam.rotation.order='YXZ';cam.rotation.set(-pitch,-yaw,-r.roll*.078,'YXZ');
 }
 // The chase camera eases into a hill. The tyres have to meet it now,
 // particularly when the rider has just turned round on a steep grade.
 poseBike(){
  const {r,bike,Y,t}=this
  const dir=r.heading+r.steer*.075+r.slide*.137,dx=sin(dir),dz=-cos(dir)
  const front=Y(r.x+dx*.66,r.z+dz*.66),rear=Y(r.x-dx*.643,r.z-dz*.643)
  const pitch=clamp(Math.atan2(front-rear,1.303),-.52,.52)
  const lift=this.effects.reduced?0:r.ridge||0
  bike.position.set(r.x,(front+rear)*.5+lift+.009+sin(t*11)*r.v*.00045,r.z)
  bike.rotation.set(pitch+(this.effects.reduced?0:r.nose||0),-dir,-r.roll*.87,'YXZ')
  bike.children[0].rotation.z=r.roll*.87
 }
 render(dt,home,braking=false){
  const r=this.r,cam=this.cam,bike=this.bike,Y=this.Y,t=this.t+=dt;
  if(this.oven)serviceCounter(this,r,t)
  const landscape=this.aspect>1.17,hd=r.heading;
  const reset=!this.prev||this.last===null||this.last!==r.zone||dist(this.prev,r)>70
  this.city.update(r,reset)
  this.city.metro.run(this.scene,r,t)
  this.driveView(dt,home,reset)
  // Some pedestrian alleys are hidden behind a block of houses. Show
  // the courtyard from its entrance only during the parked preview.
  if(this.framing&&this.visit?.eye){
   const {x,z,eye:[u,v,h=2.23]}=this.visit
   cam.position.set(u,Y(u,v)+h,v)
   cam.lookAt(x,Y(x,z)+6.65,z)
   cam.fov=landscape?74:88;cam.updateProjectionMatrix()
  }
  const chase=r.road?.chase
  if(!home&&chase?.phase==='rescue'){
   // Cut back to the crossing while the rider stays with the pedestrian.
   const a=chase.person,{dx,dz}=a.p.e
   const gap=dist(a,r),side=dx*(r.z-a.z)>dz*(r.x-a.x)?1:-1
   const retreat=min(3.35,this.city.clearance(a.x,a.z,-dz*side,dx*side,4)-.25)
   const x=a.x-dz*side*retreat,z=a.z+dx*side*retreat
   if(gap>2&&retreat>1.55){
    cam.position.set(x,max(Y(x,z),Y(a.x,a.z))+1.68,z)
    cam.lookAt(a.x,Y(a.x,a.z)+1.08,a.z)
    cam.fov=landscape?57:67;cam.updateProjectionMatrix()
   }
  }
  if(!home&&chase?.phase==='caught'&&chase.car){
   // Cut to the front of the stopped scooter looking back at the patrol.
   const {car}=chase,dx=r.x-car.x,dz=r.z-car.z,d=Math.hypot(dx,dz)||1
   const x=r.x+dx/d*3,z=r.z+dz/d*3
   cam.position.set(x,Math.max(Y(x,z),r.y)+2.8,z)
   cam.lookAt(r.x-dx*.4,r.y+1,r.z-dz*.4)
  }
  this.lookMode?.frame();
  this.poseBike()
  bike.userData.animate(dt,r.v,clamp(r.roll*1.7,-1,1),braking,t);
  this.tray.visible=!!r.maxi&&!home;
  if(r.maxi){
   const {offset,strain,lost}=r.maxi;
   if(this.rackLoad!==r.maxi){this.rackLoad=r.maxi;this.fall=0}
   const side=offset<0?-1:1;
   if(lost)this.fall+=dt;
   const t=this.effects.reduced?0:this.fall;
   this.stack.visible=!lost||(!this.effects.reduced&&t<.53);
   this.stack.position.set(offset*.055+side*t*2.35,.031+t*(.52-5.8*t),t*1.72);
   this.stack.rotation.z=-offset*(.06+.21*strain)-side*t*3.1;
   this.stack.rotation.y=.045*offset+t*.62
  }
  this.birds.animate(t,r);this.city.boats.position.y=.095*sin(t*1.53);
  for(let [c,m] of this.cars)if(!r.cars.includes(c)){this.scene.remove(m);this.carCache.get(m.userData.pool).push(m);this.cars.delete(c)}
  for(let c of r.cars){
   let car=this.cars.get(c);

   const distance=dist(c,r),visible=(!this.lookMode?.post||dist(c,this.lookMode.post)>9)&&(!(r.encounter||r.hold>0)||distance>8)&&distance<(this.cpu?83:168);
   if(!visible){if(car)car.visible=false;continue}
   if(!car){
    const type=c.type||'auto',pool=type+c.color;
    if(!this.carCache.has(pool))this.carCache.set(pool,[]);
    car=this.carCache.get(pool).pop()||creaMezzo(type,palette[c.color],c.color%2);
    car.userData.pool=pool;this.scene.add(car);this.cars.set(c,car)
   }
   car.visible=true;
   aggiornaMezzo(car,c,this.dusk,t);
   car.position.set(c.x,Y(c.x,c.z)+.04,c.z);
   car.rotation.set(clamp((Y(c.x+sin(c.dir)*2,c.z-cos(c.dir)*2)-Y(c.x-sin(c.dir)*2,c.z+cos(c.dir)*2))*.25,-.27,.27),-c.dir,0,'YXZ')
  }
  this.obstacles.update(home?[]:r.events,r,t);
  let g=r.goal;this.sign.visible=!!(g&&!home&&r.range<112&&r.hold<=0&&!r.encounter);
  this.zoneMark.update(r,this.sign.visible&&r.range<83,t);
  if(this.client)this.client.visible=false;
  if(this.friend)this.friend.visible=false;
  this.pizza.visible=!!(g&&!home&&r.hold>0);
  this.secondBox.visible=r.bill?.boxes===2;
  bike.visible=!this.pizza.visible&&(!this.lookMode||this.lookMode.bike);
  if(!this.pizza.visible)for(const h of this.hands)h.visible=false;
  const exchange=this.pizza.visible||r.encounter;
  if(exchange&&!this.spot)this.spot=meetingSpot(r,this.city);
  if(!exchange)this.spot=null;
  const actor=(mesh,approach,bob)=>{
   const {side,shift,along}=this.spot,forward=along+approach*.32;
   let x=r.x+cos(hd)*shift*side+sin(hd)*forward,z=r.z+sin(hd)*shift*side-cos(hd)*forward;
   mesh.position.set(x,Y(x,z)+.02+bob,z);
   mesh.rotation.y=Math.atan2(r.x-x,r.z-z)+this.spot.yaw;
   frameExchange(cam,r,Y,mesh.position,side,landscape,this.city)
  };
  if(g&&!home&&(this.pizza.visible||r.range<80)&&!r.encounter){
   const guest=r.customer?.guest;
   const variant=guest?'guest':r.customer?.variant??0;
   const role=!guest&&r.customer?.line?'cast'+variant:variant
   if(!this.customers[role]){this.customers[role]=guest?ospite():customer(variant,role===variant);this.scene.add(this.customers[role])}
   const client=this.client=this.customers[role];client.visible=true;
   const receive=this.pizza.visible?handoffProgress(r,this.spot):0;
   const cue=guest&&r.hold>HANDOFF&&!this.effects.reduced&&r.guestCue
   const elapsed=cue?cue.start-r.hold:0
   client.userData.animate(t,receive,r.bill?.quality??100,guest?!!cue&&elapsed<cue.duration:undefined,this.pizza.visible?r:null,this.effects.reduced);
   if(this.pizza.visible){
    const approach=(1-clamp(receive*2.25,0,1))**2;
    actor(client,approach,.041*sin(approach*PI*2));
    const mark=this.secondBox.visible&&(this.spot.friend??=companion(client,this.city,Y));
    if(mark){
     const idx=(variant+7)%16
     if(!this.customers[idx]){this.customers[idx]=customer(idx,true);this.scene.add(this.customers[idx])}
     const friend=this.friend=this.customers[idx]
     friend.visible=true
     friend.position.set(mark.x,mark.y,mark.z)
     friend.rotation.y=mark.yaw
     friend.userData.animate(t+.46,0,r.bill.quality,false,r,this.effects.reduced)
    }
    handoff(cam,client,this.pizza,this.hands,receive,landscape,mark?.side,this.effects.reduced)
   }else{
    const e=r.route[r.route.length-1],s=e.w*.5+.67;
    const cx=g.x-e.dz*s-e.dx*2.2,cz=g.z+e.dx*s-e.dz*2.2;
    client.position.set(cx,Y(cx,cz),cz);client.rotation.y=Math.atan2(r.x-cx,r.z-cz)
   }
  }
  if(this.sign.visible){
   const outside=!atBuilding(r.net.buildings,g)
   let sz=max(1.5,r.range*.086);
   this.sign.position.set(g.x,Y(g.x,g.z)+1.87+sz*.6+sin(t*3)*.17,g.z);
   const side=positionPin(this.sign,cam,sz,innerHeight)
   if(side){
    const arrows=this.edgePins??=[]
    this.sign.material.map=arrows[side+1+(outside?3:0)]??=targetTexture(outside,side)
   }else this.sign.material.map=outside?(this.personPin??=targetTexture(true)):this.house
  }
  r.patrol=null;
  if(r.encounter&&!home&&this.man.userData.id!==r.encounter.attendant){
   this.scene.remove(this.man);
   const id=r.encounter.attendant;
   this.man=this.men[id]??=creaParcheggiatore(id);
   this.scene.add(this.man);
  }
  this.man.visible=!!(r.encounter&&!home);
  if(this.man.visible){
   const {age}=r.encounter,approach=1-clamp(age*1.7,0,1);
   actor(this.man,approach,Math.sin(approach*PI*3)*.035);
   const m=this.man,call=r.encounter.called;
   this.man.userData.animate(t,call);
   if(r.encounter.report){
    const p=m.position,side=this.spot.side;
    const {car,path}=this.spot.patrol??=patrolSpot(r,this.city,this.spot)
    const dx=sin(car.dir),dz=-cos(car.dir);
    // The agent faces the parking attendant from the rear of the car.
    // Both stay in the stopped scene, never in the collision simulation.
    const approach=call==null?0:1.6*clamp(call*1.25,0,1);
    r.patrol={x:car.x-dx*approach,z:car.z-dz*approach,dir:car.dir,side};
    if(call!=null){
     const u=clamp((call-.12)/1.32,0,1),walk=this.effects.reduced?0:u*u;
     m.rotation.y+=side*2.7*clamp(call*2.4,0,1);
     p.x+=path.dx*walk;p.z+=path.dz*walk;
     p.y=Y(p.x,p.z)+.02+(this.effects.reduced?0:Math.abs(sin(call*14))*.07);
     // Keep both faces in the same shot. The rider's helmet would
     // otherwise occlude the officer on tall phone displays.
     bike.visible=false;
     const a=cam.position,c=r.patrol;
     const ax=c.x-2.478*dx+.12*side*dz,az=c.z-2.478*dz-.12*side*dx;
     const officer=Math.atan2(ax-a.x,a.z-az),man=Math.atan2(p.x-a.x,a.z-p.z);
     const between=wrap(man-officer);
     const span=max(.34,Math.abs(between)*.5+.142);
     const tanV=max(.34,Math.tan(span)/cam.aspect);
     const yaw=officer+between*.5-(landscape?Math.atan(.28*tanV*cam.aspect):0);
     const pitch=Math.atan2(a.y-(p.y+Y(ax,az))*.5-.98,Math.hypot(ax-p.x,az-p.z)*.36+3.4);
     cam.fov=Math.atan(tanV)*360/PI;cam.updateProjectionMatrix();
     cam.rotation.set(-pitch-(landscape?0:.10),-yaw,0,'YXZ');
    }
   }
  }
  const focus=this.lookMode?.post?this.lookMode.post:this.man.visible?this.man.position:this.pizza.visible?this.client.position:null;
  const people=!r.free||r.tourPeople!==false;
  for(const crowd of this.city.crowds){
   crowd.mesh.visible=people;
   if(people)crowd.animate(t,r,focus,-cam.rotation.y,this.effects?.reduced)
  }
  this.incontri.enabled=people;
  this.nearGroup=this.incontri.update(t,r,this.lookMode?null:focus,home,this.effects?.reduced,braking);
  this.signals.update(r,this.lookMode?null:cam);
  this.urgenza.update(r,t,home,this.effects.reduced);
  this.renderGhost(r,home);
  if(this.lookMode)this.effects.stream.mesh.visible=false;
  else this.effects?.update(dt,home,braking);
  const background=this.scene.background,vertical=cam.fov*PI/180;
  const horizontal=Math.atan(Math.tan(vertical*.5)*cam.aspect)/PI;
  background.repeat.set(horizontal,vertical/(.75*PI));
  background.offset.set(.5-.5*horizontal-cam.rotation.y/(2*PI),.5-.5*background.repeat.y+cam.rotation.x/(.75*PI));
  this.rain?.update(dt,home);
  this.renderer.render(this.scene,cam)
 }
}
