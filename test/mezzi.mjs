import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {creaScooter} from '../dist/veicoli.js'
import {bikes,restore} from '../dist/carriera.js'
import {garage,summary} from '../dist/officina.js'
import {CPURenderer} from '../dist/cpu.js'

// Render the rider with the shipping fallback renderer, isolating the
// bike from the background. No browser, screenshots or native packages.
const width=165,height=248
const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}}
const renderer=new CPURenderer({canvas:{width,height,getContext:()=>ctx}})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,width/height,.18,14000)
camera.position.set(0,3.55,5.72)
camera.lookAt(0,.9,.13)
const sun=new T.DirectionalLight(0xffefd9,2.04)
sun.position.set(-5.3,9,6.5)
const bike=creaScooter(),masks=[]
scene.background=new T.Color(0x5c7285)
scene.add(sun,new T.HemisphereLight(0xfafaff,0xf6e3de,2.1),bike)

const cfg=restore(null)
const cards=garage(cfg,true).match(/<svg [^>]*class="scooter">[\s\S]*?<\/svg>/g)
assert.equal(cards.length,bikes.length)
assert.equal(new Set(cards.map(s=>s.replace(/#[a-f0-9]+/gi,'#'))).size,bikes.length)
const buffers=()=>{
 const seen=new Set()
 bike.traverse(m=>{if(m.isMesh)seen.add(m.geometry)})
 return seen
}
let minChange=Infinity,minBrake=Infinity,maxTris=0,maxCalls=0
for(const [id,model] of bikes.entries()){
 assert(!/undefined|NaN|Infinity/.test(cards[id]))
 const unlocked=summary(cfg,{done:3,pts:294,bestChain:2,crashes:0},{bike:model})
 assert(unlocked.includes(cards[id]))
 const old=buffers(),discarded=new Set()
 for(const g of old)g.addEventListener('dispose',()=>discarded.add(g))
 bike.userData.paint(model.colors,id)
 const active=buffers()
 for(const g of old)assert.equal(discarded.has(g),!active.has(g))
 bike.userData.paint([...model.colors],id)
 for(const g of buffers())assert(active.has(g))
 for(const g of active){
  const {position,normal,color}=g.attributes
  assert.equal(position.count,color.count)
  assert(position.array.every(Number.isFinite)&&color.array.every(Number.isFinite))
  assert(!normal||normal.array.every(Number.isFinite))
  assert(g.index.array.every(i=>i<position.count))
 }
 bike.userData.animate(0,0,0,false)
 renderer.render(scene,camera)
 maxTris=Math.max(maxTris,renderer.info.render.triangles)
 maxCalls=Math.max(maxCalls,renderer.info.render.calls)
 const bounds=new T.Box3()
 bike.traverse(m=>{if(m.isMesh&&m!==bike.children[0])bounds.expandByObject(m,true)})
 assert(bounds.min.x>=-.44&&bounds.max.x<=.44)
 assert(bounds.min.y>=0&&bounds.max.y<1.88)
 assert(bounds.min.z>=-.92&&bounds.max.z<=1.06)

 // Test the silhouette with all colour information removed. A new
 // palette alone cannot pass this comparison against the other models.
 const mask=Uint8Array.from(renderer.depth,z=>Number(z>0))
 for(const previous of masks){
  const difference=mask.reduce((n,x,i)=>n+(x!==previous[i]),0)
  assert(difference>250,model.name)
  minChange=Math.min(minChange,difference)
 }
 masks.push(mask)
 // The red brake lamp must remain visible below the case, even with
 // panniers or a rear wing. Exclude the moving helmet from the count.
 const off=renderer.pixels.slice()
 bike.userData.animate(0,0,0,true)
 renderer.render(scene,camera)
 let brake=0
 for(let k=4*Math.floor(width*height*.56);k<off.length;k+=4)
  if(renderer.pixels[k]>off[k]+20)brake++
 assert(brake>70,model.name)
 minBrake=Math.min(minBrake,brake)
}
assert(maxTris<21000&&maxCalls<=9)

// The time-trial ghost swaps the material on every mesh, leaving the
// player's frame, brake and wheel materials intact.
const glow=new T.MeshBasicMaterial({color:0x50fff1,transparent:true,opacity:.38})
const ghost=creaScooter()
ghost.children[0].visible=false
ghost.traverse(m=>{if(m.isMesh)m.material=glow})
scene.add(ghost)
const discarded=new Set()
for(const g of buffers())g.addEventListener('dispose',()=>discarded.add(g))
bike.userData.paint(bikes[0].colors,0)
assert.equal(buffers().size,7)
assert.equal(discarded.size,6)
bike.traverse(m=>{if(m.isMesh)assert(m.material!==glow)})
bike.visible=false
renderer.render(scene,camera)
assert.equal(renderer.info.render.calls,7)
console.log(bikes.length+' scooter, almeno '+minChange+' pixel di sagoma distinti e '+minBrake+' di frenata, massimo '+maxCalls+' mesh e '+maxTris+' triangoli, fantasma OK')
