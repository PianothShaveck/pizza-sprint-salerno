// Optional visual check: node test/coppa-mezzi.mjs
import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {creaScooter} from '../dist/veicoli.js'
import {bikes} from '../dist/carriera.js'
import {CPURenderer} from '../dist/cpu.js'

const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}}
const renderer=new CPURenderer({canvas:{getContext:()=>ctx}})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(69,1,.18,14000)
const bike=creaScooter(),sun=new T.DirectionalLight(),sky=new T.HemisphereLight()
scene.background=new T.Color(0x5c7285)
scene.add(sun,sky,bike)
const buffers=()=>{
 const group=new Set()
 bike.traverse(m=>{if(m.isMesh)group.add(m.geometry)})
 return group
}
let maximum=0,cases=0
// Count separated gold marks along the centre of the actual rendered
// plaque. The end caps are outside this line, as are the case emblems.
function render(count){
 renderer.render(scene,camera)
 maximum=Math.max(maximum,renderer.info.render.triangles)
 const {w,h,pixels}=renderer
 const p=new T.Vector3(.039*count,.760,1.008).project(camera)
 const end=Math.floor((1+p.x)*w/2),row=Math.floor((1-p.y)*h/2)
 let groups=0,prev=false
 for(let i=w-end;i<end;i++){
  const k=(i+row*w)*4,gold=pixels[k]>150&&pixels[k+1]>85&&pixels[k+2]<130
  if(gold&&!prev)groups++
  prev=gold
 }
 assert.equal(groups,count)
 cases++
 return pixels.slice()
}
for(const dusk of [false,true]){
 const w=dusk?844:390,h=dusk?390:844
 renderer.setSize(w,h,false)
 camera.aspect=w/h;camera.fov=dusk?56:69;camera.updateProjectionMatrix()
 camera.position.set(0,dusk?3.24:3.55,dusk?5.79:5.72)
 camera.rotation.set(dusk?-.289:-.249,0,0,'YXZ')
 sun.position.set(-5.3,dusk?3.5:9,6.5)
 sun.color.set(dusk?0xffba70:0xffefd9);sun.intensity=dusk?2.45:2.04
 sky.color.set(dusk?0xe7d2ff:0xfafaff);sky.groundColor.set(dusk?0xd4a5a1:0xf6e3de)
 sky.intensity=dusk?1.45:2.1
 for(const [id,model] of bikes.entries()){
  const palette=Object.freeze(model.colors.slice())
  bike.userData.paint(palette,id)
  bike.userData.cup(0,true)
  const original=render(0),calls=renderer.info.render.calls
  let seven
  for(let n=1;n<=7;n++){
   bike.userData.cup(n,false)
   const active=buffers()
   seven=render(n)
   assert.equal(renderer.info.render.calls,calls)
   bike.userData.paint(model.colors,id)
   bike.userData.cup(n,n<7)
   for(const g of buffers())assert(active.has(g))
  }
  bike.userData.cup(7,true)
  const worn=render(7)
  assert.equal(renderer.info.render.calls,calls)
  assert(worn.some((v,i)=>v!==seven[i]))
  const other=(id+1)%bikes.length
  bike.userData.paint(bikes[other].colors,other)
  bike.userData.paint(model.colors,id)
  assert.deepEqual(render(7),worn)
  bike.userData.cup(7,false)
  assert.deepEqual(render(7),seven)
  bike.userData.cup(0,false)
  assert.deepEqual(render(0),original)
 }
}
assert(maximum<21000)
console.log(cases+' viste, 6 scooter, 1–7 stelle, livrea reversibile, '+maximum+' triangoli al massimo')
