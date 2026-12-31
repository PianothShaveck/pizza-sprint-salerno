import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {courierHands,customer,handoff} from '../dist/consegna.js'
import {ospite} from '../dist/ospite.js'

const guest=ospite(),head=guest.getObjectByName('head'),mouth=head.children[0]
const arms=guest.children.filter(m=>m.name==='arm')
const wrists=arms.map(arm=>arm.getObjectByName('wrist'))
const grips=customer(0).children.filter(m=>m.name==='arm').map(arm=>arm.getObjectByName('wrist'))
const {animate}=guest.userData
const positions=m=>m.geometry.attributes.position.array
assert.equal(arms.length,2)
const closed=positions(mouth).slice(),clasp=wrists.map(m=>positions(m).slice())
assert(wrists[0].position.distanceTo(wrists[1].position)<.14)
assert(wrists.every(m=>m.position.y>1.24&&m.position.z>.2))
animate(.064,0,100,true)
assert.notDeepEqual(positions(mouth),closed)
animate(.064)
assert.deepEqual(positions(mouth),closed)
let draws=0,triangles=0
guest.traverse(m=>{
 if(!m.isMesh)return
 draws++
 triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3
 assert(positions(m).every(Number.isFinite))
})
assert(draws<=13&&triangles<8000)

// Keep contact tangent to the box, including its overhanging lid.
const slab=(r,lo,hi)=>new T.Box3(new T.Vector3(-r,lo,-r),new T.Vector3(r,hi,r))
const carton=slab(.209999,.000001,.069),lid=slab(.214999,.067,.079)
const pizza=new T.Object3D(),hands=courierHands(),camera=new T.PerspectiveCamera()
const local=new T.Matrix4(),inverse=new T.Matrix4(),triangle=new T.Triangle()
const point=new T.Vector3(),end=new T.Vector3()
let frames=0
for(const aspect of [320/568,844/390]){
 camera.aspect=aspect
 guest.position.set(-1470,37,980)
 guest.rotation.y=aspect
 for(let i=0;i<=80;i++){
  const t=i/80
  animate(1.7+t,t,aspect<1?94:51)
  handoff(camera,guest,pizza,hands,t,aspect>1.17)
  camera.updateMatrixWorld()
  pizza.updateMatrixWorld()
  guest.updateMatrixWorld()
  inverse.copy(pizza.matrixWorld).invert()
  for(const [j,arm] of arms.entries()){
   const shoulder=arm.getObjectByName('shoulder'),elbow=arm.getObjectByName('elbow')
   const wrist=wrists[j]
   point.set(0,-.287,0).applyMatrix4(shoulder.matrixWorld)
   assert(point.distanceTo(elbow.getWorldPosition(end))<1e-8)
   point.set(0,.249,0).applyMatrix4(elbow.matrixWorld)
   assert(point.distanceTo(wrist.getWorldPosition(end))<1e-8)
   if(t>=.255)assert.deepEqual(positions(wrist),positions(grips[j]))
  }
  let contacts=0
  guest.traverseVisible(mesh=>{
   if(!mesh.isMesh||mesh.geometry.type==='CircleGeometry')return
   const attr=mesh.geometry.attributes.position
   local.multiplyMatrices(inverse,mesh.matrixWorld)
   let base=false,thumb=false
   for(let k=0;k<attr.count;k+=3){
    triangle.a.fromBufferAttribute(attr,k).applyMatrix4(local)
    triangle.b.fromBufferAttribute(attr,k+1).applyMatrix4(local)
    triangle.c.fromBufferAttribute(attr,k+2).applyMatrix4(local)
    if(carton.intersectsTriangle(triangle)||lid.intersectsTriangle(triangle))
     assert.fail('Intersezione col cartone a '+t+' in '+(mesh.name||mesh.id))
    if(mesh.name!=='wrist')continue
    for(const {x,y,z} of [triangle.a,triangle.b,triangle.c]){
     if(Math.abs(z)>.21)continue
     if(Math.abs(x)<.21&&Math.abs(y)<1e-6)base=true
     if(y>.01&&y<.067&&Math.abs(Math.abs(x)-.21)<1e-6)thumb=true
    }
   }
   if(base&&thumb)contacts++
  })
  assert.equal(contacts,t>=.445?2:0)
  point.set(0,.38,0).applyMatrix4(head.matrixWorld).project(camera)
  assert(Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))<1)
  frames++
 }
}
animate(1,.71,93)
const nod=head.quaternion.clone()
animate(1,1,93)
const pleased=head.quaternion.clone(),smile=positions(mouth).slice()
assert(nod.angleTo(pleased)>.2)
animate(1,1,52)
assert(pleased.angleTo(head.quaternion)>.2)
assert.notDeepEqual(smile,positions(mouth))
animate(0)
assert.deepEqual(positions(mouth),closed)
for(const [i,wrist] of wrists.entries())assert.deepEqual(positions(wrist),clasp[i])
console.log('Ospite,',triangles,'triangoli,',draws,'mesh,',frames,'fotogrammi, presa ed espressioni verificate')
