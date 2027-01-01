import assert from 'node:assert/strict'
import {Stage} from '../dist/scena.js'
import {HANDOFF} from '../dist/ordini.js'
import {Ride} from '../dist/corsa.js'
import {cast} from '../dist/copione.js'
import * as T from '../dist/three.module.js'
import {companion,customer,courierHands,handoff,handoffProgress} from '../dist/consegna.js'

// The box and overhanging lid built by Stage, inset by one micrometre
// so that fingers touching the outside count as a grip, not a collision.
const slab=(r,lo,hi)=>new T.Box3(new T.Vector3(-r,lo,-r),new T.Vector3(r,hi,r))
const carton=slab(.209999,.000001,.069),lid=slab(.214999,.067,.079)
const second=slab(.209999,.097,.166),secondLid=slab(.214999,.164,.176)
const local=new T.Matrix4(),inverse=new T.Matrix4(),triangle=new T.Triangle()
const camera=new T.PerspectiveCamera(54,1,.18,14000)
const pizza=new T.Object3D(),gloves=courierHands()
const screens=[[320,568],[360,900],[390,844],[768,1024],[667,375],[844,390]]
const point=new T.Vector3(),end=new T.Vector3(),ray=new T.Raycaster()

function checkArm(arm,rider){
 const shoulder=arm.getObjectByName('shoulder'),elbow=arm.getObjectByName('elbow')
 const wrist=arm.getObjectByName('wrist')
 for(const mesh of [arm,shoulder,elbow,wrist]){
  assert.equal(mesh.scale.x,1)
  assert.equal(mesh.scale.y,1)
  assert.equal(mesh.scale.z,1)
 }
 // Test the actual rotated mesh endpoints, not just joint distances.
 point.set(0,rider?-.335:-.287,0).applyMatrix4(shoulder.matrixWorld)
 assert(point.distanceTo(elbow.getWorldPosition(end))<1e-8)
 point.set(0,rider?.31:.249,0).applyMatrix4(elbow.matrixWorld)
 assert(point.distanceTo(wrist.getWorldPosition(end))<1e-8)
}

function inspect(root){
 const contacts=new Set()
 root.traverseVisible(mesh=>{
  if(!mesh.isMesh||mesh.geometry.type==='CircleGeometry')return
  const attr=mesh.geometry.attributes.position
  local.multiplyMatrices(inverse,mesh.matrixWorld)
  let base=0,thumb=0
  for(let i=0;i<attr.count;i+=3){
   triangle.a.fromBufferAttribute(attr,i).applyMatrix4(local)
   triangle.b.fromBufferAttribute(attr,i+1).applyMatrix4(local)
   triangle.c.fromBufferAttribute(attr,i+2).applyMatrix4(local)
   if(carton.intersectsTriangle(triangle)||lid.intersectsTriangle(triangle)||
      second.intersectsTriangle(triangle)||secondLid.intersectsTriangle(triangle))
    assert.fail('Intersezione col cartone '+(mesh.name||mesh.id))
   if(mesh.name!=='wrist')continue
   for(const {x,y,z} of [triangle.a,triangle.b,triangle.c]){
    if(Math.abs(z)>.21)continue
    if(Math.abs(x)<.21&&Math.abs(y)<1e-6)base=Math.sign(x)
    if(y>.01&&y<.067&&Math.abs(Math.abs(x)-.21)<1e-6)thumb=Math.sign(x)
   }
  }
  if(base&&thumb===base)contacts.add(base)
 })
 return contacts
}

let frames=0,both=0
function checkGrip(client,arms,t){
 for(const a of arms)checkArm(a,false)
 const customerGrip=inspect(client)
 const riderGrip=new Set()
 for(const g of gloves){
  g.updateMatrixWorld()
  checkArm(g,true)
  for(const side of inspect(g))riderGrip.add(side)
 }
 assert.equal(customerGrip.size,t>=.445?2:0)
 assert.equal(riderGrip.size,t<=.51?2:0)
 assert(customerGrip.size===2||riderGrip.size===2)
 if(customerGrip.size&&riderGrip.size)both++
 frames++
}
function inside(){
 if(!(Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))<1))
  assert.fail('Fuori campo a '+camera.aspect.toFixed(2)+' '+point.toArray())
}
function checkFrame(head){
 const pos=head.geometry.attributes.position
 for(let j=0;j<pos.count;j++){
  point.fromBufferAttribute(pos,j).applyMatrix4(head.matrixWorld).project(camera)
  inside()
 }
 // Aim just inside one lip triangle, away from its seam. Even on
 // bearded faces the skin and hair must not cover the mouth.
 const mouth=head.children[0]
 point.set(.001,-.005,0).applyMatrix4(mouth.matrixWorld).project(camera)
 ray.setFromCamera(point,camera)
 assert(ray.intersectObject(head)[0]?.object===mouth)
 const lipY=point.y
 for(const x of [-.215,.215])for(const z of [-.215,.215])for(const y of [0,.079,.176]){
  point.set(x,y,z).applyMatrix4(pizza.matrixWorld).project(camera)
  inside()
  assert(point.y<lipY)
 }
}

// Keep the actual Stage call here. A silent listener and a recipient use
// the same model, but only the recipient must catch the box at release.
{
 const noop=()=>{},stub={update:noop},scene=new T.Scene(),bike=new T.Group()
 scene.background=new T.Texture()
 scene.add(pizza,...gloves)
 bike.add(new T.Group())
 bike.userData.animate=noop
 const r={x:0,y:0,z:0,v:0,heading:0,steer:0,roll:0,slide:0,slope:0,zone:0,
  cars:[],boost:0,draft:0,events:[],goal:{x:1,z:0},range:1,damage:0,
  net:{streetAt:()=>[]},done:1,begin(){this.range=250;this.goal={x:250,z:0}},
  emit(event){assert.equal(event,'next')}}
 const stage=Object.assign(new Stage(),{
  scene,r,bike,cam:camera,pizza,hands:gloves,Y:()=>0,t:0,theta:0,last:null,orbit:0,shake:0,
  city:{...stub,clearance:(x,z,dx,dz,max)=>max,curbBlocked:()=>false,metro:{run:noop},boats:new T.Group(),crowds:[]},
  birds:{animate:noop},cars:new Map(),obstacles:stub,zoneMark:stub,sign:{},tray:{},customers:[],secondBox:{},
  man:{},incontri:{...stub},signals:stub,urgenza:stub,effects:stub,
  renderer:{render(){scene.updateMatrixWorld();camera.updateMatrixWorld()}}
 })
 for(const [w,h] of [[320,568],[667,375]]){
  globalThis.innerHeight=h
  stage.aspect=camera.aspect=w/h
  for(const reduced of [true,false])for(const kind of ['ordinary','story','night','lia']){
   stage.effects.reduced=reduced
   r.range=1;r.goal={x:1,z:0}
   const total=kind==='ordinary'?HANDOFF:kind==='night'?3.3:4.7
   r.roundIndex=kind==='night'?1:2
   r.job={kind:'time'}
   r.customer={
    story:{variant:5,line:'Salve'},night:{variant:16,night:true},
    lia:{variant:9,line:'Me ne tengo una fetta.'},ordinary:{variant:5}
   }[kind]
   const bill={quality:89,extra:0,boxes:kind==='night'||kind==='lia'?1:2}
   r.bill=bill
   const render=t=>{
    r.hold=total-t*HANDOFF
    stage.render(1/60,false)
    inverse.copy(pizza.matrixWorld).invert()
    assert(stage.client.visible&&pizza.visible)
    assert.equal(stage.client.userData.acting.mood,kind==='ordinary'?'late':'hot')
    const turn=Math.sign(pizza.rotation.y-stage.client.rotation.y)
    assert.equal(turn,reduced||bill.boxes===2?0:kind==='night'?-1:1)
    checkGrip(stage.client,stage.client.children.filter(a=>a.name==='arm'),Math.min(t,1))
    assert.equal(!!stage.friend?.visible,r.bill.boxes===2)
    if(stage.friend?.visible)assert.equal(inspect(stage.friend).size,0)
   }
   for(const t of [0,.45,.5,.84,.99])render(t)
   // During a longer exchange both hands stay on the box for the reply.
   if(kind!=='ordinary'){
    const lips=stage.client.getObjectByName('head').children[0]
    const mouthScales=new Set()
    for(const t of [1,1.3,1.7]){
     render(t)
     mouthScales.add(lips.scale.y)
    }
    assert.equal(mouthScales.size===1,reduced)
   }
   function depart(){
    // The button invokes the same simulation step as a timed departure.
    Ride.prototype.step.call(r,r.hold)
    assert.equal(r.hold,0)
    assert.equal(r.bill,null)
    stage.render(1/60,false)
    assert(!pizza.visible&&!stage.client.visible&&!stage.friend?.visible)
    assert(gloves.every(g=>!g.visible))
   }
   depart()
   // Skip right while both people have hold of the box.
   r.range=1;r.goal={x:1,z:0};r.bill={...bill}
   render(0);render(.47)
   depart()
  }
 }
 assert.equal(handoffProgress({customer:{guest:true,line:'Salve'},hold:8},{}),0)
 delete globalThis.innerHeight
 scene.remove(pizza,...gloves)
}

// The player and family have stable identities across cinematic and
// delivery shots. No ordinary neighbour should wear the same face.
for(const {id} of Object.values(cast)){
 const face=local=>customer(id,local).getObjectByName('head').geometry.attributes.position.array
 assert.notDeepEqual(face(false),face(true))
}

const variants=19
const greetings=new Set()
// Exercise the three evening uniforms on every screen, especially the
// taller hair and peaked cap at the top of a landscape frame.
for(let variant=0;variant<variants;variant++)for(const [width,height] of (variant<16?[screens[variant%screens.length]]:screens)){
  for(const local of [false,true]){
  const client=customer(variant,local),arms=client.children.filter(a=>a.name==='arm')
  assert.equal(arms.length,2)
  let draws=0,triangles=0
  client.traverse(mesh=>{
   if(!mesh.isMesh)return
   draws++
   const g=mesh.geometry
   triangles+=(g.index?.count??g.attributes.position.count)/3
  })
  assert(draws<=13&&triangles<=4200)
  const head=client.getObjectByName('head')
  camera.aspect=width/height
  client.rotation.y=variant*.63
  client.position.set(3123+variant,21.5,-908)
  for(let i=0;i<=40;i++){
   const t=i/40
   client.userData.animate(variant*1.3+t,t,variant%3?92:58)
   handoff(camera,client,pizza,gloves,t,camera.aspect>1.17)
   camera.updateMatrixWorld()
   pizza.updateMatrixWorld()
   inverse.copy(pizza.matrixWorld).invert()
   client.updateMatrixWorld()
   if(variant>=16&&i===0)greetings.add(arms.map(a=>a.getObjectByName('wrist').position.y.toFixed(2)).join('/'))
   checkGrip(client,arms,t)
   checkFrame(head)
  }
  assert(gloves.every(g=>!g.visible))
  client.userData.animate(1,.74,100)
  const nod=head.quaternion.clone()
  client.userData.animate(1,1,100)
  assert(head.quaternion.angleTo(nod)>.2)
  const thanks=head.quaternion.clone()
  client.userData.animate(1,1,50)
  assert(head.quaternion.angleTo(thanks)>.2)
 }
}
assert(both>=variants)
assert.equal(greetings.size,3)

// Use one cached actor for all the outcomes, including the two sides
// of both quality thresholds. Measure the actual projected lip vertices.
const outcomes=[
 ['hot',85,0],['warm',84,0],['cold',49,0],['damaged',49,31],['late',85,0,true]
]
const layouts=[...screens,[390,760],[660,340],[600,500]]
const vera=customer(5),head=vera.getObjectByName('head'),mouth=head.children[0]
const arms=vera.children.filter(a=>a.name==='arm')
const reactions=new Set(),poses=new Set(),shots=new Set(),heights={}
let narrowest=Infinity
for(const [mood,quality,damage,late] of outcomes){
 const ride={damage,job:{kind:late?'time':'curve'},bill:{quality,extra:late?0:100}}
 for(const t of [0,.12,.25,.375,.445,.51,.525,.68,.78,.85,.925,1]){
  vera.userData.animate(.35+t,t,quality,undefined,ride)
  vera.updateMatrixWorld()
  assert.equal(vera.userData.acting.mood,mood)
  if(!t)poses.add(arms.map(a=>a.getObjectByName('wrist').position.y.toFixed(1)).join('/'))
  for(const [w,h] of layouts)for(const reduced of [true,false]){
   camera.aspect=w/h
   handoff(camera,vera,pizza,gloves,t,w/h>1.17,0,reduced)
   camera.updateMatrixWorld()
   pizza.updateMatrixWorld()
   checkFrame(head)
   const lips=new T.Box3(),attr=mouth.geometry.attributes.position
   for(let j=0;j<attr.count;j++){
    point.fromBufferAttribute(attr,j).applyMatrix4(mouth.matrixWorld).project(camera)
    inside()
    lips.expandByPoint(point)
   }
   narrowest=Math.min(narrowest,w*(lips.max.x-lips.min.x)/2)
   if(w===390&&h===760&&t===1){
    if(reduced)assert.equal(camera.fov,61)
    else{
     heights[mood]=point.copy(pizza.position).project(camera).y
     reactions.add(Array.from(attr.array).join())
     shots.add([camera.position.x,camera.position.y,camera.fov].join())
    }
   }
  }
  inverse.copy(pizza.matrixWorld).invert()
  checkGrip(vera,arms,t)
 }
}
assert.equal(poses.size,5)
assert.equal(reactions.size,5)
assert(shots.size>=3)
assert(narrowest>10)
assert(heights.hot>heights.warm&&heights.warm>heights.cold)
for(const done of [2,3]){
 vera.userData.animate(.3,.3,85,undefined,{done,job:{kind:'double'},bill:{extra:0}})
 assert.equal(vera.userData.acting.mood,done===3?'late':'hot')
}

// A missed optional timer used to make Lia scowl while offering a hot
// slice. Family replies follow the food and the rescue, not the extra.
{
 const lia=customer(9),head=lia.getObjectByName('head')
 const arms=lia.children.filter(a=>a.name==='arm')
 const r={customer:{line:'Me ne tengo una fetta.'},heading:0,roundIndex:0,hold:3,
  job:{kind:'time'},bill:{boxes:1,extra:0},done:3}
 for(const [quality,damage,helped,mood] of [
  [89,0,0,'hot'],[45,8,0,'warm'],[44,8,0,'damaged'],[44,0,0,'cold'],[32,12,1,'hot']
 ]){
  lia.userData.animate(.35,1,quality,undefined,{...r,damage,road:{helped}})
  assert.equal(lia.userData.acting.mood,mood)
 }
 // Compare projected lid depth during the four-hand grip. A different
 // character, colour or starting gesture alone must not pass this test.
 for(const [w,h] of [[320,568],[667,375],[640,540],[390,844]]){
  camera.aspect=w/h
  const depth=[]
  for(const done of [1,2,3])for(const t of [0,.16,.28,.45,.51,.64,.83,1]){
   r.done=done
   lia.userData.animate(.35+t,t,89,undefined,r)
   lia.updateMatrixWorld()
   handoff(camera,lia,pizza,gloves,t,w/h>1.17)
   camera.updateMatrixWorld()
   pizza.updateMatrixWorld()
   inverse.copy(pizza.matrixWorld).invert()
   checkFrame(head)
   checkGrip(lia,arms,t)
   const project=(x,y,z)=>point.set(x,y,z).applyMatrix4(pizza.matrixWorld).project(camera)
   if(t===.45){
    const far=project(0,.079,-.215).y
    depth.push((far-project(0,.079,.215).y)*h/2)
   }
   for(const x of [-.215,.215])for(const z of [-.215,.215]){
    project(x,0,z)
    const bottom=h*(1+point.y)/2,left=w*(1+point.x)/2
    if(w/h>1.17)assert(left>Math.min(w*.43,350)+15||bottom>170)
    else assert(bottom>198)
   }
  }
  assert(depth[1]+8<depth[0]&&depth[0]+16<depth[2])
 }
 // A reused actor returns to the direct pose on reduced motion and
 // when the next stop first comes into view.
 for(const [ride,reduced] of [[r,true],[null,false]]){
  lia.userData.animate(1,.45,89,undefined,ride,reduced)
  assert.equal(head.parent.rotation.y,0)
  assert(arms.every(a=>a.rotation.y===0))
 }
}

// Simulate Stage's approach on both sides of the street. On the shallow
// pavement only a mark almost level with the recipient will fit.
const friend=customer(12,true),guestHead=friend.getObjectByName('head')
const ride={heading:0,damage:31,bill:{quality:49,boxes:2}}
const city={clearance:(x,z,dx,dz,max)=>max}
for(const pavement of [1,-1])for(const side of [-1,1])for(const shallow of [true,false]){
 let mark
 for(const t of [0,.15,.3,.445,.51,.75,.9,1]){
  const forward=.64+.32*(1-Math.min(1,t*2.25))**2
  vera.position.set(pavement*5.4,.02,-forward)
  vera.rotation.y=Math.atan2(-vera.position.x,forward)-.42*pavement
  vera.userData.animate(t,t,49,undefined,ride)
  vera.updateMatrixWorld()
  city.curbBlocked=(x,z)=>{
   const u=x-vera.position.x,v=z-vera.position.z,a=vera.rotation.y
   return side*(u*Math.cos(a)-v*Math.sin(a))<0||shallow&&Math.abs(u*Math.sin(a)+v*Math.cos(a))>.1
  }
  mark??=companion(vera,city,()=>0)
  assert.equal(mark?.side,side)
  friend.position.set(mark.x,mark.y,mark.z)
  friend.rotation.y=mark.yaw
  friend.userData.animate(t+.46,0,49,false,ride)
  friend.updateMatrixWorld()
  assert(friend.position.distanceTo(vera.position)>.8)
  for(const [w,h] of layouts){
   camera.aspect=w/h
   handoff(camera,vera,pizza,gloves,t,w/h>1.17,mark.side)
   camera.updateMatrixWorld()
   pizza.updateMatrixWorld()
   checkFrame(head)
   checkFrame(guestHead)
   if(w/h>1.17){
    // Leave room for the bottom-left reply panel on a landscape phone.
    // Test the nearest corners of the bottom box, which project lowest.
    for(const x of [-.215,.215]){
     point.set(x,0,.215).applyMatrix4(pizza.matrixWorld).project(camera)
     const left=w*(1+point.x)/2,bottom=h*(1+point.y)/2
     assert(left>Math.min(w*.43,350)+15||bottom>170)
    }
   }
  }
  inverse.copy(pizza.matrixWorld).invert()
  checkGrip(vera,arms,t)
  assert.equal(inspect(friend).size,0)
 }
}
console.log('Cinque esiti su',layouts.length,'formati, bocca singola da',narrowest.toFixed(1),'px, tavolata su entrambi i lati')
console.log('Passaggio del cartone,',variants,'clienti,',frames,'fotogrammi,',both,'a quattro mani, nessuna intersezione')
