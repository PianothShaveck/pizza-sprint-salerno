import * as T from './three.module.js'
import {batch} from './veicoli.js'
import {pointKey} from './viabilita.js'

const {abs,min,max,cos,sin,hypot,sqrt}=Math
const green=3.1,amber=1.5,half=5,period=half*2
// Rider clocks pause at an earned red light. Traffic keeps its own time.
// The service surcharge affects deadlines but cannot skip a light phase
// or move a pedestrian across the road in a single frame.
export const trafficSeconds=r=>r.seconds+(r.signalWait||0)-(r.road?.repairPenalty||0)
export function waitAtRed(r,dt,gas){
 const q=r.light,a=r.road?.waitFor
 if(r.cool||r.v>=1.4||gas)return 0
 if(a?.moving)return max(0,min(dt,a.thanks+3-trafficSeconds(r)))
 if(!q?.window||!q.won||!q.until)return 0
 return max(0,min(dt,q.until-trafficSeconds(r)))
}
const phase=(p,t)=>(t+p.offset)%period
const color=t=>t<green?'green':t<green+amber?'amber':'red'

function pavement(net,e,side,along){
 const x=e.b.x-e.dz*side+e.dx*along,z=e.b.z+e.dx*side+e.dz*along
 let gap=Infinity
 for(const f of net.streetAt(x,z)){
  const u=x-f.a.x,v=z-f.a.z,s=max(0,min(f.l,u*f.dx+v*f.dz))
  gap=min(gap,hypot(u-f.dx*s,v-f.dz*s)-f.w*.5)
 }
 return gap
}

// The two directions of the lungomare overlap in the road model.
// Trace through both carriageways until there is room to stand.
function footpath(net,e,shift){
 const side=e.w*.5+.83
 for(const along of [2.26,1.66,2.88]){
  if(pavement(net,e,side,along-shift)<.7)continue
  for(let far=side;far+side<=13.8;far+=.2){
   if(pavement(net,e,-far,along-shift)>.7)return {along,side,far}
  }
 }
}

// OSM marks individual stop lines, sometimes on both carriageways. Group
// the nearby lights of one junction, then face each one into its approach.
// The timings are a game simulation, not municipal traffic schedules.
export class Crossings{
 constructor(map,net){
  this.points=[]
  this.zebras=[]
  // Include all marked crossings, also those without a walking actor.
  this.stripes=new Map()
  for(const [x,z,signal] of map.cross||[])if(!signal){
   const cell=Math.floor(x/16)
   if(!this.stripes.has(cell))this.stripes.set(cell,[])
   this.stripes.get(cell).push({x,z})
  }
  this.approach=new Map()
  const keys=new Set()
  for(const [x,z,sig] of map.cross||[])if(sig)keys.add(pointKey(x,z))
  if(!keys.size)return
  const nodes=net.nodes.filter(n=>n.inc.length&&keys.has(pointKey(n.x,n.z)))
  while(nodes.length){
   const group=[nodes.pop()]
   for(const p of group)for(let i=nodes.length-1;i>=0;i--){
    const q=nodes[i]
    if((p.x-q.x)**2+(p.z-q.z)**2<46**2)group.push(...nodes.splice(i,1))
   }
   const x=group.reduce((sum,n)=>sum+n.x,0)/group.length
   const z=group.reduce((sum,n)=>sum+n.z,0)/group.length
   const entries=group.map(n=>n.inc.reduce((a,e)=>
    (x-n.x)*(e.dx-a.dx)+(z-n.z)*(e.dz-a.dz)>0?e:a))
   const axis=entries.reduce((a,e)=>e.w>a.w?e:a)
   // A steady eastbound 17 m/s catches a green wave from Torrione.
   const offset=(8-hypot(x-1196,z+273)/17%period+period)%period
   for(const e of entries){
    const across=abs(e.dx*axis.dx+e.dz*axis.dz)<.72
    // At the stadium two mapped signals sit in the middle of a crossing
    // lane. Move the mast and its stop line upstream to the first kerb.
    let shift=0
    while(shift<min(6,e.l-2)&&pavement(net,e,e.w*.5+.55,1.25-shift)<.25)shift+=1.5
    const pedestrian=[3.7,-.3].find(d=>pavement(net,e,e.w*.5+.83,d-shift)>.7)
    const walk=footpath(net,e,shift)
    const p={e,walk,x:e.b.x-e.dx*shift,z:e.b.z-e.dz*shift,group,pedestrian,offset:offset+(across?half:0)}
    this.points.push(p)
    // Index the straight approach across tiny OSM segments, never a
    // parallel lane, the departure arm or an unrelated GPS itinerary.
    let f=e,s=-shift,next
    while(f&&s<60){
     s+=f.l
     if((this.approach.get(f)?.s??Infinity)<=s)break
     this.approach.set(f,{p,s,next})
     const prev=f.a.inc.filter(q=>q!==f.rev&&q.dx*e.dx+q.dz*e.dz>.86)
     if(prev.length!==1)break
     next=f
     f=prev[0]
    }
   }
  }
  // A subset of the painted OSM stripes has a clear pavement on
  // both sides and no conflicting turn. Keep a gap between actors.
  const stripe=new Set(map.cross.filter(q=>!q[2]).map(q=>pointKey(...q)))
  for(const n of net.nodes){
   if(!stripe.has(pointKey(n.x,n.z))||!n.inc.length||n.out.length>2||n.inc.length>2)continue
   const e=n.inc[0],side=e.w*.5+.83
   if(e.w<5.4||e.w>10.4||!n.out.some(f=>e.dx*f.dx+e.dz*f.dz>.97))continue
   if(this.points.some(p=>(n.x-p.x)**2+(n.z-p.z)**2<43**2)||
     this.zebras.some(p=>(n.x-p.x)**2+(n.z-p.z)**2<72**2))continue
   if(pavement(net,e,side,0)<.69||pavement(net,e,-side,0)<.69)continue
   this.zebras.push({x:n.x,z:n.z,e,plain:true,walk:{side,far:side,along:0},offset:n.i*3.77%17})
  }
 }
 // Keep braking space on the approach and the pedestrian markings clear.
 onStripes(obj){
  for(let i=Math.floor((obj.x-6)/16);i<=Math.floor((obj.x+6)/16);i++){
   const row=this.stripes.get(i)
   if(row)for(const p of row)if((p.x-obj.x)**2+(p.z-obj.z)**2<=36)return true
  }
  return false
 }
 reserved(obj,includeStripes=true){
  if(includeStripes&&this.onStripes(obj))return true
  for(const p of this.points){
   const x=p.x-obj.x,z=p.z-obj.z
   if(abs(x)>16||abs(z)>16)continue
   const d=x*p.e.dx+z*p.e.dz
   if(d>=-4&&d<=15&&abs(z*p.e.dx-x*p.e.dz)<p.e.w*.5+1)return true
  }
  return false
 }
 tick(r,dt,brake){
  const a=this.approach.get(r.e)
  if(!a||a.s<=r.s||a.s-r.s>min(60,r.range+10)||r.range<18||cos(r.heading-r.e.dir)<.67){
   r.light=null
   return
  }
  const {p}=a,now=trafficSeconds(r),t=phase(p,now),m=a.s-r.s
  if(r.light?.p!==p)r.light={p,held:0,won:r.paidLights.has(p.group)}
  const q=r.light
  q.color=color(t)
  q.m=m
  q.left=(t<green?green:t<green+amber?green+amber:period)-t
  // A queue can occupy the whole stop zone. A real standstill behind a
  // stopped vehicle counts too, without extending it on an empty road.
  const queue=m>10&&m<=21&&r.cars?.some(c=>c.atRed&&c.restartLimit!=null)
  q.window=q.color==='red'&&m>=3&&(m<=10||!!queue)
  if(q.color==='red'&&r.v<1.4&&(q.window||q.won))q.stoppedAt=now
  q.go=q.color==='green'&&now-q.stoppedAt<1.35&&r.v<4
  if(r.v>3)q.approached=true
  const stopped=q.window&&r.v<1.4&&!r.cool
  if(!q.won){
   q.held=stopped&&(brake||r.v<.5)&&q.approached?min(1,q.held+dt*4):0
   if(q.held>=1-1e-8){
    q.held=1
    r.paidLights.add(p.group)
    q.won=true
    q.at=now
    q.until=now+q.left
    r.credit('yield')
   }
  }
 }
 limit(c,speed,seconds){
  const a=this.approach.get(c.e)
  c.atRed=false
  if(!a||a.s-c.s>26||a.next&&c.next!==a.next||phase(a.p,seconds)<green){
   c.committed=null
   return speed
  }
  const room=a.s-c.s-c.length-2.25
  // A vehicle already across the line, or too close to brake on amber,
  // clears the junction. Never make it reverse or stop on the stripes.
  if(c.committed===a.p||room<-.1||c.speed>1&&room<c.speed*c.speed/13-.1){
   c.committed=a.p
   return speed
  }
  c.atRed=true
  return min(speed,sqrt(max(0,room)*8.8),max(0,room)*2.8)
 }
}

const bright={red:0xff3228,amber:0xffba0c,green:0x00ff93}
const lensY={red:6.14,amber:5.59,green:5.04}
const lamps=new Map(),locals=new Map()
const glow=new T.MeshBasicMaterial({vertexColors:true})
function lantern(e){
 const key=e.w+':'+e.lane
 if(!lamps.has(key)){
  const b=batch(),side=e.w*.5+.55,x=e.lane||.34,ink=0x192a34
  b.rod(0x3a4e56,[side,-.41,0],[side,6.57,0],.115,.074)
  b.rod(ink,[side,-.38,0],[side,.44,0],.15,.149)
  b.rod(0xc8d4cb,[side,.37,0],[side,.46,0],.152)
  b.rod(0x3a4e56,[side,6.52,0],[x-.1,6.52,0],.076)
  b.rod(0x3a4e56,[side,5.83,0],[side-.68,6.52,0],.04)
  b.box(0xf2e5bf,x,5.59,0,.92,1.83,.16)
  b.box(ink,x,5.59,.086,.81,1.735,.23)
  // Back of the suspended signal as seen just beyond the stop line.
  // The connecting spine is carried by the arm above the three cases.
  b.box(0x39474a,x,5.59,-.079,.86,1.77,.035)
  b.box(0x718082,x,5.68,-.182,.088,1.84,.086)
  for(const y of Object.values(lensY)){
   b.box(0x253339,x,y,-.119,.67,.507,.064)
   b.box(0x526265,x,y,-.163,.495,.357,.048)
   b.rod(0x0b161f,[x,y,.18],[x,y,.238],.262,.262,12)
   b.box(ink,x,y+.243,.297,.498,.042,.26)
  }
  const body=b.finish()
  for(const [name,y] of Object.entries(lensY)){
   // One small illuminated disc changes height and colour on phase change.
   const lit=batch()
   lit.rod(bright[name],[x,0,.236],[x,0,.259],.226,.216,16)
   lit.rod(0xfff6df,[x-.052,.074,.258],[x-.052,.074,.263],.031,.031,6)
   const lens=lit.finish(glow)
   lens.position.y=y
   lens.name=name
   body.add(lens)
  }
  lamps.set(key,body)
 }
 return lamps.get(key).clone()
}

// One shared set of geometries per outfit. Separate hips and shoulders
// let each pedestrian keep their own stride and acknowledge a stop.
function walker(id){
 const key=id%3
 if(!locals.has(key)){
  const b=batch(),arm=batch(),skin=[0xffbd83,0x9b6244,0xd78c59][key]
  const shirt=[0x087d82,0xdf423e,0xffbc2c][key],hair=[0x522e28,0x221f28,0x362319][key]
  const navy=0x263855,white=0xfff4de
  const legs=[]
  for(const s of [-1,1]){
   const leg=batch()
   leg.rod(navy,[0,-.78,.02],[0,0,0],.067,.095,6)
   leg.box(white,0,-.815,.065,.152,.11,.265)
   const limb=leg.finish()
   limb.position.set(.103*s,.87,0)
   legs.push(limb)
   b.oval(white,.047*s,1.511,.116,.026,.023,.013,null,6,4)
   b.oval(navy,.047*s,1.512,.125,.014,.018,.009,null,6,4)
   b.rod(hair,[s*.025,1.546,.128],[s*.07,1.54,.103],.006)
   b.oval(skin,.126*s,1.493,0,.022,.035,.022,null,6,4)
  }
  const right=batch()
  right.rod(shirt,[0,0,0],[.063,-.164,0],.093,.079,6)
  right.rod(skin,[.063,-.164,0],[.097,-.465,.08],.064,.05,6)
  right.oval(skin,.097,-.479,.08,.063,.078,.057,null,6,4)
  const sleeve=right.finish()
  sleeve.position.set(.178,1.244,0)
  b.skin(shirt,[[.767,.185,.134,0],[1.129,.187,.134,0],[1.281,.218,.14,0],[1.35,.082,.08,0]],1)
  if(key===1){
   // Backpack fixed to the torso. Its loops follow the shoulders, leaving
   // the front of the shirt clear when the pedestrian bends to check a knee.
   const leather=0x663121
   b.oval(leather,0,1.065,-.151,.179,.235,.113,null,8,6)
   b.panel(0xb96c39,0,1.062,-.213,.296,.302,.107)
   b.panel(0x86412a,0,1.111,-.266,.285,.118,.043)
   b.box(0xf8c672,0,1.056,-.29,.041,.039,.012)
   for(const side of [-1,1]){
    const x=.119*side
    b.rod(leather,[x,1.22,-.156],[x,1.33,-.033],.021)
    b.rod(leather,[x,1.33,-.033],[x,1.294,.145],.021)
    b.rod(leather,[x,1.294,.145],[x,1.172,.143],.021)
    b.rod(leather,[x,1.172,.143],[side*.184,1.012,.085],.021)
    b.rod(leather,[side*.184,1.012,.085],[side*.15,.986,-.136],.021)
   }
  }else if(key===0){
   b.oval(0x4a2d24,0,.905,0,.195,.037,.147,null,10,4)
   b.panel(0x824228,.052,.864,.155,.225,.134,.082)
   b.box(0xffc257,.052,.883,.2,.047,.021,.012)
  }
  b.rod(skin,[0,1.31,0],[0,1.463,0],.067)
  b.oval(skin,0,1.506,0,.134,.172,.138,null,8,6)
  b.oval(skin,0,1.479,.13,.017,.024,.022,null,6,4)
  b.rod(0x752f28,[-.023,1.448,.12],[.023,1.448,.12],.005)
  b.oval(hair,0,1.605,-.027,.149,.111,.148,null,8,5)
  if(key===1)b.oval(hair,0,1.434,-.109,.141,.201,.115,null,8,5)
  if(key===2)b.box(white,0,1.601,.142,.252,.035,.157)
  arm.rod(shirt,[0,0,0],[-.064,-.175,0],.093,.079,6)
  arm.rod(skin,[-.064,-.175,0],[-.089,-.438,.072],.064,.049,6)
  arm.oval(skin,-.089,-.47,.072,.064,.089,.059,null,6,4)
  const body=b.finish(),hand=arm.finish()
  hand.position.set(-.178,1.244,0)
  body.add(hand,sleeve,...legs)
  locals.set(key,body)
 }
 return locals.get(key).clone()
}

// Check the projected crossing before leaving the kerb, including cars
// already committed on amber and riders continuing through the light.
function occupied(p,r,from,to,seconds){
 const {e,walk}=p
 const x=p.x+e.dx*walk.along-e.dz*from,z=p.z+e.dz*walk.along+e.dx*from
 const pace=(to-from)/seconds
 function intersects(c,angle,speed,radius){
  const u=c.x-x,v=c.z-z
  if(u*u+v*v>90*90)return false
  const dx=sin(angle)*speed+e.dz*pace,dz=-cos(angle)*speed-e.dx*pace
  const t=max(0,min(seconds,-(u*dx+v*dz)/(dx*dx+dz*dz||1)))
  return (u+t*dx)**2+(v+t*dz)**2<radius*radius
 }
 // A walker can judge immediate danger, not a rider's course for
 // an entire five-second crossing, especially around a bend.
 if(hypot(r.x-x,r.z-z)<max(12,(r.v||0)*1.75+2)&&intersects(r,r.heading??0,r.v||0,1.58))return true
 for(const c of r.cars||[])if(intersects(c,c.dir,c.speed,c.length+.6))return true
 return false
}
// Position is advanced at physics frequency. A skipped render must
// never change which pedestrian stepped off the kerb.
function walkStep(item,r,now){
  const {p}=item,{e,walk}=p
  // Keep the pedestrian signals synchronised. Ordinary crossings instead
  // vary between departures, with the same timing on an immediate retry.
  const shift=p.plain&&r.streetSeed?(Math.imul(r.streetSeed,e.b.i*2+1)>>>0)/4294967296*17:0
  const interval=p.plain?17:period,clock=now+p.offset+shift,t=clock%interval,cycle=Math.floor(clock/interval)
  const delay=green+amber+.18+((e.b.i+cycle)%5)*.067
  const duration=min(interval-.29-delay,(walk.side+walk.far)/(1.46+e.b.i%4*.09))
  if(item.cycle!==cycle){
   if(item.departed){
    item.left=!item.left
    // Sometimes linger on the new pavement for a full cycle.
    item.rest=(cycle+e.b.i)%3===0
   }else item.rest=false
   item.departed=false;item.hit=false;item.cycle=cycle
  }
  const from=item.left?-walk.far:walk.side,to=item.left?walk.side:-walk.far
  if(!item.rest&&!item.departed&&t>=delay&&t<delay+duration){
   const elapsed=t-delay
   // On first streaming into range a crossing may already be underway.
   // A blocked walker can retry briefly, without jumping into the road.
   const start=item.recent?elapsed:0
   if(start<=.42&&!r.ambulanza&&!occupied(p,r,from,to,duration-start)){
    item.departed=true;item.start=delay+start
   }
  }
  item.recent=true
  const u=item.departed?min(1,max(0,(t-item.start)/(delay+duration-item.start))):0
  const side=from+(to-from)*u,d=walk.along
  item.side=side;item.u=u;item.travel=(to-from)*u
  item.prevX=item.x;item.prevZ=item.z
  item.x=p.x-e.dz*side+e.dx*d;item.z=p.z+e.dx*side+e.dz*d
  item.moving=u>0&&u<1&&abs(side)<e.w/2+.24
}

export function redAt(p,seconds){
 return phase(p,seconds)>=green+amber
}

export function stepWalkers(r){
 const {lights}=r.net,state=r.road
 const now=trafficSeconds(r)
 if(!lights)return
 if(r.free&&r.tourPeople===false){state.walkers.clear();state.centre=null;return}
 if(!state.centre||(r.x-state.centre.x)**2+(r.z-state.centre.z)**2>21**2){
  state.centre={x:r.x,z:r.z}
  for(const p of state.walkers.keys())if((p.x-r.x)**2+(p.z-r.z)**2>86**2)state.walkers.delete(p)
  for(const sites of [lights.points||[],lights.zebras||[]]){
   for(const p of sites)if(p.walk&&(p.x-r.x)**2+(p.z-r.z)**2<80**2&&!state.walkers.has(p)){
    state.walkers.set(p,{p})
   }
  }
 }
 for(const item of state.walkers.values()){
  if((item.p.x-r.x)**2+(item.p.z-r.z)**2>53**2){item.recent=false;item.moving=false;continue}
  walkStep(item,r,now)
 }
}
function animateWalker(item,r,Y,now){
 const {p,person:actor,root}=item,{e,walk}=p
 const age=r.light?.p===p?now-r.light.at:now-(r.road?.walkers.get(p)?.thanks??-Infinity)
 let wave=age>=0&&age<2.1?min(1,age*4,(2.1-age)*3):0
 let stride=0,turn=-.63,bend=0,flinch=0
 if(walk){
  let track=r.road?.walkers.get(p)
  if(!track||track.u==null){
   if(!r.road)walkStep(item,r,now)
   track=r.road?{u:0,side:walk.side,travel:0}:item
  }
  let {side,u}=track
  const d=walk.along,c=r.road?.chase
  const startled=c?.person===track&&c.phase==='aid',aided=c?.person===track&&c.phase==='rescue'
  const weight=aided||startled?0:min(1,u*13,(1-u)*13)
  stride=sin(track.travel*4.45)*.43*weight
  const face=side>0?-1:1,heading=track.left?1:-1
  turn=face*.63*(1-weight)+heading*1.57*weight
  if(startled||aided){
   // Move aside from the front wheel. The walker bends at the hip,
   // checks a knee and only acknowledges the rider once upright.
   const f=c.age,across=(r.z-p.z)*e.dx-(r.x-p.x)*e.dz
   const gap=side-across
   const clearance=max(0,.96-abs(gap))
   side+=(gap<0?-1:1)*clearance*max(0,min(1,(2.75-hypot(r.x-track.x,r.z-track.z))*.88))
   turn=Math.atan2(r.x-track.x,r.z-track.z)+e.dir
   flinch=startled?max(0,1-f*2.7):0
   bend=.76*(startled?1-flinch:max(0,min(1,(1.33-f)*1.6)))
   wave=aided?min(1,max(0,(f-1.25)*4),(2.04-f)*4):0
  }
  actor.position.set(side,Y(p.x-e.dz*side+e.dx*d,p.z+e.dx*side+e.dz*d)-root.position.y+.063*stride**2,-d)
 }
 const [hand,sleeve,a,b]=actor.children
 hand.rotation.z=-.04-wave*(2.36+.32*sin(now*15))
 hand.rotation.x=-stride*.76*(1-wave);sleeve.rotation.x=stride*.76
 if(flinch){hand.rotation.z=-1.42*flinch;sleeve.rotation.z=flinch}
 else sleeve.rotation.z=0
 hand.rotation.x-=bend*.94
 sleeve.rotation.x-=bend*1.32
 const tilt=bend-.29*flinch
 a.rotation.x=stride-tilt;b.rotation.x=-stride-tilt
 actor.rotation.set(tilt,turn+.32*wave+.07*sin(now*2+e.b.i),0,'YXZ')
 if(tilt){
  actor.position.y+=.87*(1-cos(tilt))
  const back=.87*sin(tilt)
  actor.position.x-=sin(actor.rotation.y)*back
  actor.position.z-=cos(actor.rotation.y)*back
 }
}

// When riding under an overhead light, its housing may pass between the
// camera and the HUD. Fade only the near lamp, never its pedestrian or
// the next crossing. Keep the unmodified materials for all farther lights.
const lensPoint=new T.Vector3(),fades=new WeakMap(),opaque=new WeakMap()
function dim(mesh,step){
 if(!opaque.has(mesh))opaque.set(mesh,mesh.material)
 const base=opaque.get(mesh)
 if(step===10){mesh.material=base;return}
 let bank=fades.get(base)
 if(!bank){bank=[];fades.set(base,bank)}
 if(!bank[step]){
  const m=base.clone()
  m.transparent=true;m.opacity=step/10
  bank[step]=m
 }
 mesh.material=bank[step]
}
export function lampStep(distance,screenY){
 const proximity=1-T.MathUtils.smoothstep(distance,7.6,11.5)
 return Math.round(10*(1-proximity*T.MathUtils.smoothstep(screenY,.51,.84)))
}
function clearView(item,cam){
 const m=item.lamp
 let step=10
 if(cam){
  const {p,root}=item,{e}=p,lateral=e.lane||.34
  lensPoint.set(p.x-e.dz*lateral+e.dx*1.25,root.position.y+5.59,p.z+e.dx*lateral+e.dz*1.25)
  const distance=lensPoint.distanceTo(cam.position)
  if(distance<11.5){
   lensPoint.project(cam)
   if(lensPoint.z<1)step=lampStep(distance,lensPoint.y)
  }
 }
 if(step===(item.step??10))return
 item.step=step
 m.visible=step>0
 if(step){
  dim(m,step)
  for(const lens of m.children)dim(lens,step)
 }
}

export class Signals{
 constructor(scene,Y,lights){
  this.scene=scene
  this.Y=Y
  this.near=lights.points.map(p=>({p}))
  this.extra=[]
 }
 build(item){
  const {p}=item,{e,x,z}=p,Y=this.Y,side=e.w*.5+.83
  const root=item.root=new T.Group()
  root.position.set(x,Y(x,z),z)
  root.rotation.y=-e.dir
  const lamp=item.lamp=lantern(e)
  lamp.position.z=-1.25
  root.add(lamp)
  if(p.pedestrian){
   const person=item.person=walker(e.b.i)
   const d=p.pedestrian
   person.position.set(side,Y(x-e.dz*side+e.dx*d,z+e.dx*side+e.dz*d)-root.position.y,-d)
   person.rotation.y=-.63
   root.add(person)
  }
  this.scene.add(root)
 }
 update(r,cam=null){
  let count=0
  if(cam)cam.updateMatrixWorld()
  if(r.road&&!r.timeTrial&&(!r.free||r.tourPeople!==false))for(const item of r.road.walkers.values()){
   const p=item.p
   if(!p.plain||(r.x-p.x)**2+(r.z-p.z)**2>=48**2)continue
   let view=this.extra[count]
   if(!view){
    const root=new T.Group(),person=walker(count+1)
    root.add(person);this.scene.add(root)
    this.extra.push(view={root,person})
   }
   count++;view.p=p;view.root.visible=true
   view.root.position.set(p.x,this.Y(p.x,p.z),p.z)
   view.root.rotation.y=-p.e.dir
   animateWalker(view,r,this.Y,trafficSeconds(r))
  }
  for(;count<this.extra.length;count++)this.extra[count].root.visible=false
  for(const item of this.near){
   const {p}=item,d=(p.x-r.x)**2+(p.z-r.z)**2
   if(d>105**2){
    if(item.root)item.root.visible=false
    item.recent=false
    continue
   }
   if(!item.root)this.build(item)
   item.root.visible=true
   if(item.step<10||d<22**2)clearView(item,cam)
   const state=color(phase(p,trafficSeconds(r)))
   if(item.state!==state){
    item.state=state
    for(const lens of item.lamp.children)lens.visible=lens.name===state
   }
   const actor=item.person
   if(!actor)continue
   actor.visible=(!r.free||r.tourPeople!==false)&&d<48**2
   if(!actor.visible){item.recent=false;item.moving=false;continue}
   animateWalker(item,r,this.Y,trafficSeconds(r))
  }
 }
}
