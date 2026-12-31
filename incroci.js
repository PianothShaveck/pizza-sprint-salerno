import * as T from './three.module.js'
import {batch} from './veicoli.js'
import {pointKey} from './viabilita.js'

const {abs,min,max,cos,sin,hypot,sqrt}=Math
const green=3.1,amber=1.5,half=5,period=half*2
// Rider clocks pause at an earned red light. Traffic keeps its own time.
export const trafficSeconds=r=>r.seconds+(r.signalWait||0)
export function waitAtRed(r,dt,gas){
 const q=r.light
 if(!q?.window||!q.won||!q.until||r.cool||r.v>=1.4||gas)return 0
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

// OSM marks individual stop lines, sometimes on both carriageways. Group
// the nearby lights of one junction, then face each one into its approach.
// The timings are a game simulation, not municipal traffic schedules.
export class Crossings{
 constructor(map,net){
  this.points=[]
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
    const p={e,x:e.b.x-e.dx*shift,z:e.b.z-e.dz*shift,group,pedestrian,offset:offset+(across?half:0)}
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
 }
 // Keep braking space on the approach and the pedestrian markings clear.
 reserved(obj){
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
const lensY={red:4.59,amber:4.04,green:3.49}
const lamps=new Map(),locals=new Map()
const glow=new T.MeshBasicMaterial({vertexColors:true})
function lantern(e){
 const key=e.w+':'+e.lane
 if(!lamps.has(key)){
  const b=batch(),side=e.w*.5+.55,x=e.lane||.34,ink=0x192a34
  b.rod(0x3a4e56,[side,-.41,0],[side,5.02,0],.115,.074)
  b.rod(ink,[side,-.38,0],[side,.44,0],.15,.149)
  b.rod(0xc8d4cb,[side,.37,0],[side,.46,0],.152)
  b.rod(0x3a4e56,[side,4.97,0],[x-.1,4.97,0],.076)
  b.rod(0x3a4e56,[side,4.28,0],[side-.68,4.97,0],.04)
  b.box(0xf2e5bf,x,4.04,0,.92,1.83,.16)
  b.box(ink,x,4.04,.086,.81,1.735,.23)
  for(const y of Object.values(lensY)){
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

// Keep the pedestrian entirely on the pavement, even if the player leaves
// immediately. The raised hand is a response to stopping, not a blocking NPC.
function walker(id){
 const key=id%3
 if(!locals.has(key)){
  const b=batch(),arm=batch(),skin=[0xffbd83,0x9b6244,0xd78c59][key]
  const shirt=[0x087d82,0xdf423e,0xffbc2c][key],hair=[0x522e28,0x221f28,0x362319][key]
  const navy=0x263855,white=0xfff4de
  for(const s of [-1,1]){
   b.rod(navy,[.102*s,.09,.03*s],[.09*s,.88,0],.067,.095,6)
   b.box(white,.102*s,.055,.06+.03*s,.152,.11,.265)
   b.box(navy,.053*s,1.515,.132,.025,.028,.022)
  }
  b.rod(shirt,[.178,1.244,0],[.241,1.08,0],.093,.079,6)
  b.rod(skin,[.241,1.08,0],[.275,.779,.08],.064,.05,6)
  b.skin(shirt,[[.767,.185,.134,0],[1.129,.187,.134,0],[1.281,.218,.14,0],[1.35,.082,.08,0]],1)
  b.rod(white,[-.157,1.277,.129],[.161,.823,.151],.018)
  b.panel(0x9a5031,.172,.84,.13,.224,.205,.149)
  b.rod(skin,[0,1.31,0],[0,1.463,0],.067)
  b.oval(skin,0,1.506,0,.134,.172,.138,null,8,6)
  b.oval(hair,0,1.605,-.027,.149,.111,.148,null,8,5)
  if(key===1)b.oval(hair,0,1.434,-.109,.141,.201,.115,null,8,5)
  if(key===2)b.box(white,0,1.601,.142,.252,.035,.157)
  arm.rod(shirt,[0,0,0],[-.064,-.175,0],.093,.079,6)
  arm.rod(skin,[-.064,-.175,0],[-.089,-.438,.072],.064,.049,6)
  arm.oval(skin,-.089,-.47,.072,.064,.089,.059,null,6,4)
  const body=b.finish(),hand=arm.finish()
  hand.position.set(-.178,1.244,0)
  body.add(hand)
  locals.set(key,body)
 }
 return locals.get(key).clone()
}

export class Signals{
 constructor(scene,Y,lights){
  this.scene=scene
  this.Y=Y
  this.near=lights.points.map(p=>({p}))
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
 update(r){
  for(const item of this.near){
   const {p}=item,d=(p.x-r.x)**2+(p.z-r.z)**2
   if(d>105**2){
    if(item.root)item.root.visible=false
    continue
   }
   if(!item.root)this.build(item)
   item.root.visible=true
   const state=color(phase(p,trafficSeconds(r)))
   if(item.state!==state){
    item.state=state
    for(const lens of item.lamp.children)lens.visible=lens.name===state
   }
   const actor=item.person
   if(!actor)continue
   actor.visible=(!r.free||r.tourPeople!==false)&&d<48**2
   if(!actor.visible)continue
   const age=r.light?.p===p?trafficSeconds(r)-r.light.at:Infinity
   const wave=age>=0&&age<2.1?min(1,age*4,(2.1-age)*3):0
   actor.children[0].rotation.z=-.04-wave*(2.36+.32*sin(r.seconds*15))
   actor.rotation.y=-.63+.32*wave+.07*sin(r.seconds*2+p.e.b.i)
  }
 }
}
