import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {companion,customer,courierHands,handoff} from '../dist/consegna.js'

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
const variants=19
const greetings=new Set()
// Exercise the three evening uniforms on every screen, especially the
// taller hair and peaked cap at the top of a landscape frame.
for(let variant=0;variant<variants;variant++)for(const [width,height] of (variant<16?[screens[variant%screens.length]]:screens)){
  for(const local of [false,true]){
  const client=customer(variant,local),arms=client.children.filter(a=>a.name==='arm')
  assert.equal(arms.length,2)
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

// Simulate Stage's approach on both sides of the street. On the shallow
// pavement only a mark almost level with the recipient will fit.
const friend=customer(12,true),guestHead=friend.getObjectByName('head')
const ride={heading:0,damage:31,bill:{quality:49,boxes:2}}
const city={clearance:(x,z,dx,dz,max)=>max}
for(const pavement of [1,-1])for(const shallow of [true,false]){
 let mark
 for(const t of [0,.15,.3,.445,.51,.75,.9,1]){
  const forward=.64+.32*(1-Math.min(1,t*2.25))**2
  vera.position.set(pavement*5.4,.02,-forward)
  vera.rotation.y=Math.atan2(-vera.position.x,forward)-.42*pavement
  vera.userData.animate(t,t,49,undefined,ride)
  vera.updateMatrixWorld()
  city.curbBlocked=(x,z)=>shallow&&Math.hypot(x-vera.position.x,z-vera.position.z)>.85
  mark??=companion(vera,city,()=>0)
  assert(mark)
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
  }
  inverse.copy(pizza.matrixWorld).invert()
  checkGrip(vera,arms,t)
  assert.equal(inspect(friend).size,0)
 }
}
console.log('Cinque esiti su',layouts.length,'formati, bocca singola da',narrowest.toFixed(1),'px, tavolata su entrambi i lati')
console.log('Passaggio del cartone,',variants,'clienti,',frames,'fotogrammi,',both,'a quattro mani, nessuna intersezione')
