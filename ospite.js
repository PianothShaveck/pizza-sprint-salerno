import * as T from './three.module.js'
import {Part} from './forme.js'
import {customer} from './consegna.js'

const {sin,cos,PI}=Math
const skin=0xe6a57e,cheek=0xe6a07c,shade=0xaa664e
const wool=0x202431,lapel=0x30374a,ink=0x101522,shirt=0xe7f0ff
const silver=0xd7d6cf,white=0xfff8e9,brass=0xb48345
function ease(t){
 t=Math.max(0,Math.min(1,t))
 return t*t*(3-2*t)
}

// Each row is height, half width, front and back. The forehead and
// jaw need different centres and a flatter front than a sphere.
const skull=[
 [-.035,.04,.126,-.015],[-.016,.087,.164,-.066],[.022,.132,.178,-.107],
 [.076,.154,.166,-.138],[.126,.165,.161,-.159],[.174,.166,.149,-.169],
 [.218,.164,.158,-.172],[.268,.161,.148,-.168],[.306,.151,.13,-.151],
 [.337,.132,.105,-.134],[.36,.097,.072,-.105],[.375,.043,.027,-.059],
 [.377,0,-.013,-.013]
]
function point([y,w,front,back],angle,pad=0){
 const t=cos(angle)
 return [(w+pad)*sin(angle),y,(front+back)*.5+
  ((front-back)*.5+pad)*Math.sign(t)*Math.abs(t)**.72]
}
function surface(b,rows,color,n){
 let prev
 for(const row of rows){
  const next=Array.from({length:n},(_,i)=>point(row,i*2*PI/n))
  if(prev)for(let i=0;i<n;i++){
   const j=(i+1)%n
   b.quad(prev[i],prev[j],next[j],next[i],color)
  }
  prev=next
 }
}
function band(b,col,r,path,n=5){
 // Thin round wire, including the temples behind the ears.
 for(let i=1;i<path.length;i++){
  const a=new T.Vector3(...path[i-1]),c=new T.Vector3(...path[i])
  const axis=c.clone().sub(a).normalize()
  const u=new T.Vector3(0,1,0)
  if(Math.abs(axis.y)>.9)u.set(1,0,0)
  u.cross(axis).normalize()
  const v=axis.clone().cross(u)
  let first,last
  for(let j=0;j<=n;j++){
   const angle=j*2*PI/n
   const d=u.clone().multiplyScalar(r*cos(angle)).addScaledVector(v,r*sin(angle))
   const p=d.clone().add(a).toArray(),q=d.add(c).toArray()
   if(j)b.quad(first,p,q,last,col)
   first=p;last=q
  }
 }
}

function hair(b){
 // A receding hairline, with a much deeper fringe at the temples.
 function lock(theta,y,pad){
  let i=1
  while(i<skull.length-1&&skull[i][0]<y)i++
  const lo=skull[i-1],hi=skull[i],t=(y-lo[0])/(hi[0]-lo[0])
  return point(lo.map((x,j)=>x+(hi[j]-x)*t),theta,pad)
 }
 for(const s of [-1,1]){
  let last
  for(let i=0;i<=24;i++){
   const a=PI*i/24
   const start=.347-.033*ease(a/.91)-.117*ease((a-.81)/.58)-.12*ease((a-1.42)/.76)
   const row=Array.from({length:11},(_,j)=>{
    const t=1-(1-j/10)**2
    const p=lock(s*a,start+(.377-start)*t,.003+.008*sin(PI*t))
    p[1]+=.005*t
    return p
   })
   if(last)for(let j=0;j<10;j++){
    const color=i>10&&j<3?0xb7b5af:(i+j)%3?silver:0xe9e6db
    b.quad(last[j],row[j],row[j+1],last[j+1],color)
   }
   if(i>2&&i<=13){
    b.tri(row[1],lock(s*(a+.06),start-.018,.004),lock(s*(a+.09),start+.008,.008),silver)
   }
   last=row
  }
 }
}

function portrait(face,eyes,brows){
 surface(face,skull,skin,24)
 hair(face)
 // Bridge, bulb and underside of the nose.
 surface(face,[[.09,.016,.195,.144],[.104,.035,.224,.141],
  [.122,.04,.235,.141],[.15,.027,.207,.138],[.195,.017,.181,.137],
  [.214,.016,.158,.136]],0xe3a07a,12)
 for(const s of [-1,1]){
  face.oval(.164*s,.149,-.006,.03,.053,.034,cheek,10)
  face.oval(.174*s,.153,.018,.013,.031,.011,shade,8)
  face.oval(.165*s,.123,.018,.017,.018,.014,skin,8)
  face.oval(.03*s,.111,.184,.023,.016,.022,cheek,10)
  face.oval(.028*s,.101,.202,.009,.004,.006,0x844736,8)
  // Cheek creases and the heavy lower lids.
  band(face,0xb67558,.003,[[s*.044,.102,.164],[s*.066,.078,.16],[s*.078,.045,.157]])
  band(face,0xca8360,.003,[[s*.037,.152,.151],[s*.069,.142,.144],[s*.099,.146,.131]])
  eyes.oval(s*.064,0,.142,.032,.012,.013,white,12)
  eyes.oval(s*.061,0,.155,.013,.012,.006,0x593a29,10)
  eyes.oval(s*.061,0,.16,.008,.009,.004,0x271c1a,10)
  eyes.oval(s*.061-.004,.005,.164,.0035,.0035,.002,white,6)
  band(eyes,0x6c3e30,.003,[[s*.033,.003,.151],[s*.057,.012,.151],
    [s*.078,.012,.149],[s*.096,.003,.145]])
  const arch=[[s*.022,-.004,.161],[s*.045,.004,.159],
   [s*.074,.008,.147],[s*.105,-.002,.129]]
  band(brows,0x826b58,.009,arch)
  band(brows,0xb8a38b,.005,arch.map(([x,y,z])=>[x,y+.005,z+.004]))
  band(face,0xc17e5d,.0024,[[s*.012,.211,.16],[s*.02,.236,.158]])
  // Fine, open lenses. The eyes remain visible through the frames.
  const rim=[]
  for(let i=0;i<=16;i++){
   const a=2*PI*i/16,x=.068+.055*cos(a)
   rim.push([s*x,.171+.035*Math.sign(sin(a))*Math.abs(sin(a))**.81,
     .201-.275*x-.007*sin(a)])
  }
  band(face,brass,.0036,rim)
  band(face,0x765232,.0038,[[s*.122,.178,.166],[s*.138,.183,.16],
   [s*.166,.191,.064],[s*.169,.186,-.014],[s*.165,.167,-.037]])
  face.oval(s*.133,.182,.162,.007,.006,.007,0xf5c879,6)
 }
 band(face,0xb78950,.0038,[[-.017,.18,.196],[0,.186,.202],[.017,.18,.196]])
 band(face,0xd9906e,.0016,[[-.091,.258,.133],[-.049,.263,.146],[0,.26,.152],
   [.049,.263,.146],[.091,.258,.133]])
}

function expression(part){
 for(let i=-6;i<6;i++){
  const edge=(j,h)=>{
   const x=j/6
   return [x*.06,h*(1-.84*x*x),.182-.014*x*x]
  }
  for(const [a,b,color] of [[-.012,-.003,0xb66b59],[-.003,.003,0x5a2827],[.003,.009,0xab6251]])
   part.quad(edge(i,a),edge(i+1,a),edge(i+1,b),edge(i,b),color)
 }
}
function suit(body,legs){
 for(const s of [-1,1]){
  const x=s*.112,z=s*.043
  legs.box(x,.01,z+.05,.135,.036,.256,ink)
  legs.oval(x,.072,z+.055,.072,.054,.137,0x262834,10)
  legs.pole(x,.093,z,.074,.37,wool,.079,x*.94,z+.019,10)
  legs.pole(x*.94,.463,z+.019,.079,.419,wool,.106,x*.79,0,10)
  legs.pole(x,.093,z,.079,.043,lapel,.078,x,z,10)
 }
 legs.loft(0,0,0,[[.744,.181,.119],[.868,.199,.133],[.95,.162,.127]],wool,12)
 surface(body,[[.792,.221,.157,-.148],[.934,.225,.169,-.145],[1.107,.22,.17,-.141],
  [1.277,.237,.151,-.147],[1.337,.226,.13,-.139],[1.407,.121,.092,-.088]],wool,16)
 body.pole(0,1.35,0,.084,.136,skin,.076,0,0,12)
 body.pole(0,1.366,0,.114,.046,shirt,.094,0,0,14)
 body.quad([-.094,1.407,.087],[-.121,1.391,.122],[.121,1.391,.122],[.094,1.407,.087],shirt)
 body.quad([-.121,1.391,.122],[-.074,1.26,.162],[.074,1.26,.162],[.121,1.391,.122],shirt)
 body.tri([-.074,1.26,.162],[0,1.085,.179],[.074,1.26,.162],shirt)
 for(const s of [-1,1]){
  body.quad([s*.17,1.357,.111],[s*.112,1.401,.127],
    [s*.059,1.249,.169],[s*.127,1.298,.148],0x383e50)
  body.quad([s*.145,1.297,.153],[s*.076,1.302,.162],
    [0,1.044,.184],[s*.066,1.142,.178],lapel)
  body.tri([s*.108,1.405,.134],[s*.009,1.362,.157],[s*.061,1.278,.171],0xf7fbff)
 }
 body.quad([-.029,1.37,.157],[-.017,1.321,.171],[.017,1.321,.171],[.029,1.37,.157],ink)
 body.quad([-.017,1.322,.172],[-.031,1.103,.184],[.031,1.103,.184],[.017,1.322,.172],0x162237)
 body.tri([-.031,1.103,.184],[0,1.064,.186],[.031,1.103,.184],0x162237)
 for(let i=0;i<8;i++)for(const x of [-.011,.011]){
  const y=1.307-i*.025,z=.174+i*.0014
  body.ball(x+(i%2?.005:0),y,z,.003,.003,.002,0x69819a,5)
 }
 body.box(.154,1.208,.133,.079,.011,.016,lapel)
 body.tri([.119,1.22,.141],[.19,1.22,.14],[.169,1.242,.144],shirt)
 for(const y of [.94,1.045])body.oval(.008,y,.178,.009,.009,.005,0x596073,8)
}

function dress(mesh,part){
 mesh.geometry.dispose()
 mesh.geometry=part.mesh().geometry
}

// Same two palm pads, four fingers and two thumb segments as grip().
// Interlace the fingers, then restore the exact grip before contact.
function clasp(hand,s){
 const pose=new Part(),geometry=hand.geometry
 pose.oval(-s*.012,.025,0,.037,.048,.036,skin)
 pose.oval(-s*.023,.068,.005,.045,.055,.041,skin)
 for(let i=0;i<4;i++){
  const start=pose.p.length
  pose.oval(-s*.063,.054+.019*i,.043,.049-.006*Math.abs(2-i),.012,.013,skin)
  for(let j=start;j<pose.p.length;j+=3)pose.p[j+1]+=.2*(s*pose.p[j]+.063)
 }
 pose.oval(-s*.042,.071,-.023,.024,.038,.023,skin)
 pose.oval(-s*.057,.106,-.025,.023,.03,.021,skin)
 const attr=geometry.attributes.position,rest=attr.array.slice(),folded=new Float32Array(pose.p)
 attr.setUsage(T.DynamicDrawUsage)
 geometry.attributes.normal.setUsage(T.DynamicDrawUsage)
 let last
 return u=>{
  if(u===last)return
  last=u
  for(let i=0;i<rest.length;i++)attr.array[i]=folded[i]*(1-u)+rest[i]*u
  attr.needsUpdate=true
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
 }
}

// Keep the regular customer's box contact and transfer timing. Solve
// the same rigid links while the hands unfold from beneath the chin.
function sleeves(arm,s){
 const upper=arm.getObjectByName('shoulder'),lower=arm.getObjectByName('elbow')
 const hand=arm.getObjectByName('wrist')
 const a=.287,b=.249,coat=new Part(),cuff=new Part()
 coat.oval(0,0,0,.081,.075,.081,wool,10)
 coat.loft(0,0,0,[[-a,.061,.061],[-.22,.067,.067],[-.083,.078,.079],[0,.08,.08]],wool,10)
 cuff.oval(0,0,0,.063,.063,.063,wool,10)
 cuff.loft(0,0,0,[[0,.063,.063],[.087,.06,.062],[.211,.045,.049]],wool,10)
 cuff.loft(0,0,0,[[.207,.042,.044],[.237,.039,.037]],shirt,10)
 cuff.oval(0,b,0,.034,.034,.034,skin,10)
 dress(upper,coat);dress(lower,cuff)
 const original=arm.userData.receive
 const axis=new T.Vector3(),pole=new T.Vector3(),dir=new T.Vector3()
 const down=new T.Vector3(0,-1,0),up=new T.Vector3(0,1,0)
 const target=new T.Vector3(),rotation=new T.Quaternion()
 const unfold=clasp(hand,s)
 arm.userData.receive=(chest,parcel,t,greet,wave)=>{
  original(chest,parcel,t,3,0)
  const u=ease(t/.255)
  unfold(u)
  if(u===1)return
  const shoulder=upper.position,elbow=lower.position,wrist=hand.position
  target.copy(wrist);rotation.copy(hand.quaternion)
  wrist.set(s*.062,1.268+s*.005+.004*wave,.243+s*.008).lerp(target,u)
  hand.quaternion.identity().slerp(rotation,u)
  axis.subVectors(wrist,shoulder)
  const d=axis.length(),along=(a*a-b*b+d*d)/(2*d)
  axis.divideScalar(d)
  pole.set(s*.56,-1,-.32)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  elbow.copy(shoulder).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)))
  upper.quaternion.setFromUnitVectors(down,dir.subVectors(elbow,shoulder).normalize())
  lower.quaternion.setFromUnitVectors(up,dir.subVectors(wrist,elbow).normalize())
 }
}

export function ospite(){
 const client=customer(0),head=client.getObjectByName('head'),chest=head.parent
 const torso=chest.children.find(m=>m!==head)
 const feet=client.children.find(m=>m.isMesh&&m.geometry.type!=='CircleGeometry')
 const [mouth,gaze,brow]=head.children
 const legs=new Part(),body=new Part(),face=new Part(),eyes=new Part(),brows=new Part(),lips=new Part()
 suit(body,legs);portrait(face,eyes,brows);expression(lips)
 for(const [mesh,shape] of [[torso,body],[feet,legs],[head,face],[mouth,lips],[gaze,eyes],[brow,brows]])dress(mesh,shape)
 const arms=client.children.filter(m=>m.name==='arm')
 sleeves(arms[0],-1);sleeves(arms[1],1)
 const move=client.userData.animate
 const attr=mouth.geometry.attributes.position,rest=attr.array.slice()
 attr.setUsage(T.DynamicDrawUsage)
 mouth.geometry.attributes.normal.setUsage(T.DynamicDrawUsage)
 let lastBend,lastTalk
 client.userData.animate=(time,receive=0,quality=100,speaking=false,ride=null)=>{
  move(time,receive,quality)
  const waiting=1-ease(receive/.36),reaction=ease((receive-.48)/.46)
  const nod=sin(PI*reaction),happy=quality>=85
  const glance=(1-waiting)*(1-ease((receive-.42)/.25))
  // Look down at the box, pause, then look straight back at the rider.
  // The retort gets a single raised brow, not a looping head bob.
  const cue=speaking&&ride?.guestCue,age=cue?cue.start-ride.hold:0
  const beat=cue?ease(age/.26)*ease((cue.duration-age)/.3):0
  const glanceDown=cue&&!cue.reply?sin(PI*ease(age/.94)):0
  const dry=cue?.reply?beat:0
  const accent=speaking?sin(6*time)*(.32+.68*beat):0
  head.rotation.x=.047*waiting+.155*glance+(happy?.27*nod-.046*reaction:.166*reaction)+.037*accent+.26*glanceDown-.06*dry
  head.rotation.y=(.201+.096*sin(1.7*time))*waiting*(1-.82*beat)+(happy?.055*reaction:.22*sin(2*PI*reaction))
  head.rotation.z=(happy?.058*nod:-.115*reaction)-.092*dry
  gaze.position.set(-.005*waiting,.177-.004*glance,0)
  brow.position.y=.211+(happy?.011:-.008)*reaction+.006*glance+.009*dry
  brow.rotation.z=.074*accent+(happy?0:.077*reaction)+.103*dry
  mouth.position.set(0,.058,0);mouth.scale.set(1,1,1)
  const bend=-.008+(happy?.018:-.009)*reaction
  const talk=speaking?.019*Math.max(0,.32+.62*sin(time*24)*cos(time*7)):0
  if(bend===lastBend&&talk===lastTalk)return
  lastBend=bend;lastTalk=talk
  for(let i=0;i<rest.length;i+=3){
   const x=rest[i]/.06
   attr.array[i+1]=rest[i+1]+bend*x*x-(rest[i+1]<0?talk*(1-x*x):0)
  }
  attr.needsUpdate=true
  mouth.geometry.computeVertexNormals()
  mouth.geometry.computeBoundingSphere()
 }
 client.userData.animate(0)
 return client
}
