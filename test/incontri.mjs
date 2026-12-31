import assert from 'node:assert/strict'
import {load} from './driver.mjs'
import {streets,field,zones,dist} from '../dist/corsa.js'
import {roadField} from '../dist/pendenza.js'
import {Incontri,INCONTRI} from '../dist/incontri.js'
import {Scene,Vector3} from '../dist/three.module.js'

const map=load('salerno'),net=streets(map),Y=roadField(field(load('relief')),net)
const scene=new Scene(),city={scene,Y,cpu:true},groups=new Incontri(city)
const vertex=new Vector3()
function gap(p,e){
 const x=p.x-e.a.x,z=p.z-e.a.z
 const s=Math.max(0,Math.min(e.l,x*e.dx+z*e.dz))
 return Math.hypot(x-s*e.dx,z-s*e.dz)-e.w/2
}
function pose(group){
 group.updateMatrixWorld()
 const result=[]
 group.traverseVisible(o=>{if(o.isMesh)result.push(...o.matrixWorld.elements)})
 return result
}

assert.equal(new Set(INCONTRI.map(p=>p.id)).size,INCONTRI.length)
let people=0,triangles=0,margin=Infinity
for(const p of INCONTRI){
 assert(p.nome&&p.luogo&&p.battuta&&p.replica)
 assert(Math.max(p.battuta.length,p.replica.length)<=40)
 const r=net.near([p.x,p.z])
 assert(dist(r,p)<16,p.id+' lontano dal nodo GPS')
 // Un palo può essere esterno all'ingombro dei personaggi ma in asse
 // con il primo piano, come sulle strisce davanti alla Villa Comunale.
 for(const [x,z] of map.cross){
  const u=(x-p.x)*Math.cos(p.yaw)-(z-p.z)*Math.sin(p.yaw)
  const v=(x-p.x)*Math.sin(p.yaw)+(z-p.z)*Math.cos(p.yaw)
  assert(v<0||v>10||Math.abs(u)>1.65,p.id+' dietro il segnale di attraversamento')
 }
 assert.equal(groups.update(0,r),p)
 const group=groups.group.getObjectByName(p.id)
 const actors=group.children.filter(o=>o.name==='persona')
 people+=actors.length
 assert(actors.length>=2)
 const edges=net.streetAt(p.x,p.z).filter(e=>gap(p,e)<7)
 assert(edges.length&&edges.some(e=>gap(p,e)<4))
 // Portare ogni vertice nello spazio del mondo, comprese le estremità
 // degli oggetti in movimento e le dimensioni diverse dei bambini.
 for(const t of [0,.45,.9,1.28]){
  assert.equal(groups.update(t,r),p)
  let total=0
  group.updateMatrixWorld()
  group.traverse(o=>{
   if(!o.isMesh)return
   const {position,normal}=o.geometry.attributes
   total+=position.count/3
   assert.equal(normal.count,position.count)
   assert(o.matrixWorld.elements.every(Number.isFinite))
   for(let i=0;i<position.count;i++){
    vertex.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
    for(const e of edges)margin=Math.min(margin,gap(vertex,e))
   }
  })
  assert(total>0&&total<3300,p.id+' troppo costoso su CPU')
  triangles=Math.max(triangles,total)
  assert(margin>.9,p.id+' sul bordo stradale')
 }
 const start=pose(group)
 groups.update(2,r)
 assert.notDeepEqual(pose(group),start)
 groups.update(3,r,null,false,true)
 const reduced=pose(group)
 assert(!groups.saluta(p,3))
 groups.update(6,r,null,false,true)
 assert.deepEqual(pose(group),reduced)
 assert.equal(groups.update(7,r,null,true),null)
 assert.equal(groups.update(8,r,p),null)
 assert(!group.visible)
 assert.equal(groups.update(9,r),p)
 assert(group.visible)
 const control=new Incontri(city)
 control.update(9,r)
 const ordinary=control.group.getObjectByName(p.id)
 assert(groups.saluta(p,9))
 for(const t of [9.44,10.3,10.6,14.4]){
  if(t===10.3)assert(groups.saluta(p,t,true))
  groups.update(t,r)
  control.update(t,r)
  const actual=pose(group),base=pose(ordinary)
  if(t===10.3||t===10.6)assert.notDeepEqual(actual,base,p.id+' senza risposta')
  if(t===14.4){
   assert.equal(actual.length,base.length)
   assert(actual.every((x,i)=>Math.abs(x-base[i])<1e-8),p.id+' non torna in posa')
  }
  let total=0
  group.traverseVisible(o=>{if(o.isMesh)total+=o.geometry.attributes.position.count/3})
  assert(total<3300)
  triangles=Math.max(triangles,total)
 }
 control.dispose()
}
assert.equal(people,34)

// Campionare anche i tratti lunghi fra nodi, comprese le carreggiate
// parallele di Torrione. Non basta il punto più vicino all'incontro.
for(const [zone,...stops] of zones){
 const seen=new Set()
 for(let i=1;i<stops.length;i++){
  net.plan(net.near(stops[i]))
  for(let e=net.near(stops[i-1]).to;e;e=e.b.to){
   for(let s=0;s<e.l;s+=4){
    const hit=groups.update(0,{x:e.a.x+e.dx*s,z:e.a.z+e.dz*s})
    if(hit)seen.add(hit.id)
   }
  }
 }
 assert(seen.size,zone+' senza incontri')
 if(zone==='Lungomare')assert(seen.has('scopa')&&seen.has('palleggi'))
}

const p=INCONTRI[0],r=net.near([p.x,p.z])
groups.enabled=false
assert.equal(groups.update(0,r),null)
assert(!groups.saluta(p,0))
assert(!groups.group.visible)
groups.enabled=true
city.clearance=()=>1
assert.equal(groups.update(1,r),null)
delete city.clearance
const far={x:p.x+70,z:p.z}
assert.equal(groups.update(2,far),null)
assert(!groups.group.children.some(o=>o.visible))
city.cpu=false
groups.update(3,far)
assert(groups.group.getObjectByName(p.id).visible)
let released=0
groups.group.traverse(o=>o.geometry?.addEventListener('dispose',()=>released++))
groups.update(4,{x:3000,z:0})
assert(released>0)
assert.equal(groups.group.children.length,0)
groups.update(5,r)
groups.dispose()
assert.equal(scene.children.length,0)
assert.equal(groups.group.children.length,0)
console.log('Incontri',INCONTRI.length,'gruppi,',people,'persone, margine minimo',margin.toFixed(2),'m, massimo',triangles,'triangoli su CPU')
