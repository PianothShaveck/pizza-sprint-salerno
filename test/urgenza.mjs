import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {shade} from '../dist/veicoli.js'
import {Urgenza} from '../dist/urgenza.js'
import {CPURenderer} from '../dist/cpu.js'

const scene=new T.Scene(),fleet=new Urgenza(scene)
const normal=shade(.44,1,0)
const ground=(x,z)=>2+x*.2-z*.05
const ambulance=Object.freeze({x:1,z:2,dir:Math.PI/2,alpha:.4})
const patrol=Object.freeze({x:3,z:-2,dir:0,side:1})
const r=Object.freeze({ground,ambulanza:ambulance,patrol})
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,[x,y].join(' ≠ '))
fleet.update(r,.25)
const a=fleet.ambulanza,p=fleet.patrol
assert(a.root.visible&&p.root.visible)
near(a.root.rotation.y,-Math.PI/2)
near(a.vehicle.rotation.x,Math.atan(.2))
near(p.vehicle.rotation.x,Math.atan(.05))
near(a.root.position.y,ground(1,2)+.036)
near(a.paint.opacity,.4)
near(p.paint.opacity,1)
near(a.shadow.material.opacity,.4)
near(normal.material.opacity,1)
assert(a.left.lens.material.color.g>a.right.lens.material.color.g)
fleet.update(r,.75)
assert(a.left.lens.material.color.g<a.right.lens.material.color.g)
const original=p.agent.root.position.x
assert(original<0)
fleet.update({...r,patrol:{...patrol,side:-1}})
near(p.agent.root.position.x,-original)
scene.updateMatrixWorld()
const foot=p.agent.root.getWorldPosition(new T.Vector3())
near(foot.y,ground(foot.x,foot.z)+.036)

// Bound the solid geometry in road coordinates. The transparent contact
// shadows and light halos may extend past the mirrors.
const flat={ground:()=>0,ambulanza:{x:0,z:0,dir:0},patrol:{x:0,z:0,dir:0}}
function bounds(part){
 const box=new T.Box3()
 part.traverse(o=>{
  if(o.material?.isMeshLambertMaterial)box.expandByObject(o,true)
 })
 return box
}
for(const side of [-1,1])for(const t of [.86,2.59]){
 flat.patrol.side=side
 fleet.update(flat,t)
 scene.updateMatrixWorld()
 for(const [model,width,length] of [[a,2.05,4.9],[p,1.7,3.6]]){
  const {min,max}=bounds(model.vehicle)
  assert(max.x<=width/2&&min.x>=-width/2)
  assert(max.z<=length/2&&min.z>=-length/2)
  assert(min.y>=0&&min.y<.05)
 }
 const agent=bounds(p.agent.root)
 assert(agent.min.x>=-.85&&agent.max.x<=.85)
 assert(agent.min.z>1.8&&agent.max.z<3.1)
}

for(const stop of [{hold:1},{encounter:{}},{finished:true},{ambulanza:null},{ambulanza:{...ambulance,alpha:0}}]){
 fleet.update({...r,...stop},1)
 assert(!a.root.visible&&p.root.visible)
}
fleet.update(r,1,true)
assert(!a.root.visible&&!p.root.visible)
fleet.update({ground},1)
assert(!a.root.visible&&!p.root.visible)
assert.equal(scene.children.length,2)

// Render through the game's software path without a DOM. Time advances
// both lamps and the paddle, then leaves every pixel steady in reduced mode.
const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}}
const renderer=new CPURenderer({canvas:{width:360,height:206,getContext:()=>ctx}})
const camera=new T.PerspectiveCamera(29,360/206,.1,80)
camera.position.set(-1.6,3.6,10.6)
camera.lookAt(0,1.25,0)
scene.add(new T.HemisphereLight(0xfffaf7,0xcacdd9,2.3))
flat.ambulanza.x=-2
flat.patrol.x=2
function render(t,reduced){
 fleet.update(flat,t,false,reduced)
 renderer.render(scene,camera)
 assert.equal(fleet.ambulanza,a)
 assert.equal(fleet.patrol,p)
 assert(a.root.visible&&p.root.visible)
 assert.equal(a.paint.opacity,1)
 assert(!a.paint.transparent)
 return renderer.rgba.slice()
}
const first=render(.25,false),next=render(.75,false)
assert(first.some((pixel,i)=>pixel!==next[i]))
assert.deepEqual(render(.25,true),render(.75,true))
const {calls,triangles}=renderer.info.render
console.log('Urgenze 3D · ingombri, pendenza, luci, dissolvenze e movimento ridotto OK', {calls,triangles})
