import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {customer,courierHands,handoff} from '../dist/consegna.js'

// The box and overhanging lid built by Stage, inset by one micrometre
// so that fingers touching the outside count as a grip, not a collision.
const slab=(r,lo,hi)=>new T.Box3(new T.Vector3(-r,lo,-r),new T.Vector3(r,hi,r))
const carton=slab(.209999,.000001,.069),lid=slab(.214999,.067,.079)
const local=new T.Matrix4(),inverse=new T.Matrix4(),triangle=new T.Triangle()
const camera=new T.PerspectiveCamera(54,1,.18,14000)
const pizza=new T.Object3D(),gloves=courierHands()
const screens=[[320,568],[360,900],[390,844],[768,1024],[667,375],[844,390]]
const point=new T.Vector3(),end=new T.Vector3()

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
   if(carton.intersectsTriangle(triangle)||lid.intersectsTriangle(triangle))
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
   if(variant>=16){
    if(i===0)greetings.add(arms.map(a=>a.getObjectByName('wrist').position.y.toFixed(2)).join('/'))
    const pos=head.geometry.attributes.position
    for(let j=0;j<pos.count;j++){
     point.fromBufferAttribute(pos,j).applyMatrix4(head.matrixWorld).project(camera)
     assert(Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))<1)
    }
   }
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
   for(const x of [-.215,.215])for(const z of [-.215,.215])for(const y of [0,.079]){
    point.set(x,y,z).applyMatrix4(pizza.matrixWorld).project(camera)
    assert(Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))<1)
   }
   frames++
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
console.log('Passaggio del cartone,',variants,'clienti,',frames,'fotogrammi,',both,'a quattro mani, nessuna intersezione')
