import assert from 'node:assert/strict'
import {load} from './driver.mjs'
import {streets,field,zones,dist} from '../dist/corsa.js'
import {roadField} from '../dist/pendenza.js'
import {attempt,encounter} from '../dist/battute.js'
import {collocaIncontri,Incontri,INCONTRI,dialogo,passaparola} from '../dist/incontri.js'
import {Pedestrians} from '../dist/passeggio.js'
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
const stories=new Set()
for(const p of INCONTRI){
 const initial=[p.battuta,p.replica]
 assert.deepEqual(dialogo(p),initial)
 const rain=dialogo(p,{pioggia:true})
 assert.deepEqual(dialogo(p,{pioggia:true,sera:true}),rain)
 for(const options of [{},{visite:1},{visite:2},{visite:3},{pioggia:true},{sera:true}]){
  const pair=dialogo(p,options)
  assert.equal(pair.length,2)
  assert(pair.every(s=>s.trim()&&s.length<=45))
  assert(!stories.has(pair.join('|')),p.id+' dialogo ripetuto')
  stories.add(pair.join('|'))
  const original=pair.slice()
  pair.reverse()
  assert.deepEqual(dialogo(p,options),original,p.id+' ordine delle voci')
 }
 assert.deepEqual(dialogo(p,{visite:4,pioggia:true}),rain)
 assert.deepEqual([p.battuta,p.replica],initial)
}
const ring=['scopa','palleggi','impasto','tela','caffe','limoni','alici','gelati','panorama',
 'traghetto','stazione','foto','aquilone','bandiere','curva']
let current=INCONTRI.find(p=>p.id==='scopa')
for(const id of ring){
 assert.equal(current.id,id)
 current=passaparola(current)
 assert(INCONTRI.includes(current))
}
assert.equal(current.id,'scopa')
assert.equal(passaparola({id:'sconosciuto'}),null)
assert.equal(ring.length,INCONTRI.length)

// Una sola mesh per i due passanti. Cambiano unicamente i vertici della
// testa del primo, non gli arti, la traiettoria o i vertici del secondo.
{
 const tile={deco:[[0,0,Math.PI,5,7,7],[1,0,Math.PI,5,1,513]],roads:[]}
 const city={Y:()=>0,cpu:true,clearance:()=>.52}
 const a=new Pedestrians(tile,city,()=>[1]),b=new Pedestrians(tile,city,()=>[1])
 const rider={x:4,z:4,v:8}
 a.animate(1,rider)
 b.animate(1,rider,null,0,true)
 const live=a.mesh.geometry.attributes.position.array
 const still=b.mesh.geometry.attributes.position.array
 const end=a.people[1].parts[0][0]
 assert(a.mesh.isMesh&&!a.mesh.children.length)
 assert.notDeepEqual(live,still)
 for(let i=0;i<live.length;i+=3){
  if(i>=end||a.p[i+1]<1.34)for(let j=0;j<3;j++)assert.equal(live[i+j],still[i+j])
 }
 a.animate(1,rider,null,0,true)
 assert.deepEqual(live,still)
 a.animate(1,rider,{x:100,z:100})
 assert.deepEqual(live,still)
 a.animate(1,{...rider,z:15})
 assert.deepEqual(live,still)
 a.mesh.geometry.dispose();b.mesh.geometry.dispose()
}

// Both layouts must keep people reachable. Re-use the same geometry
// checks for the two possible pavements of every mobile group.
const home=INCONTRI.slice()
collocaIncontri(()=>0)
assert.equal(INCONTRI.filter(p=>p.alternate).length,11)
for(const p of INCONTRI){
 const scene=encounter(p,0,{r:{}})
 assert(!scene.next)
 if(scene.timing)assert(!encounter(p,0,{r:{},effects:{reduced:true}}).timing)
 if(p.id==='scopa')for(const v of [.1,.45,.8]){
  const game=encounter(p,0,{r:{}},()=>v)
  const number=Number(game.choices[0].match(/\d+/)[0])
  const sums=game.choices.slice(1,3).map(pair=>pair.split(' + ').reduce((n,k)=>n+Number(k),0))
  assert.equal(sums[game.correct],number)
  assert.notEqual(sums[1-game.correct],number)
 }
}
for(const list of [home,INCONTRI]){
 for(const p of list){
  for(let n=0;n<21;n++){
   const {lines,choices,timing}=encounter(p,n,{r:{}})
   assert(lines||choices||timing)
   if(lines)assert(lines.every(s=>s.length<=45),lines.join(' '))
  }
 }
 const coffee=list.find(p=>p.id==='caffe')
 const lines=encounter(coffee,1,{r:{}}).lines
 assert.match(lines.join(' '),coffee.alternate?/Marconi/:/Nettuno/)
}
const game={}
assert(attempt(game,{beat:1,error:.1}))
assert.equal(attempt(game,{beat:1,error:.02}),undefined)
assert.equal(game.score,1)
attempt(game,{beat:2,error:.32});assert.equal(game.score,0)
for(const beat of [3,4,5])attempt(game,{beat,error:0})
assert.equal(game.score,3)
let people=0,triangles=0,margin=Infinity
for(const layout of [0,1]){
 collocaIncontri(()=>layout)
 people=0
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

 // Stesso tempo e stessa animazione di fondo per la scena di controllo.
 // Il confronto isola il gesto spontaneo dal normale ciclo dei personaggi.
 for(const free of [false,true]){
  const city={scene:new Scene(),Y,cpu:free}
  const active=new Incontri(city),control=new Incontri(city)
  for(const post of INCONTRI){
   const {x,z,yaw,id}=post,s=Math.sin(yaw),c=Math.cos(yaw)
   const heading=Math.atan2(-c,-s)
   function frame(t,d,v,braking=false,reduced=false){
    const r={x:x+d*c+6*s,z:z-d*s+6*c,v,heading,move:true,free}
    active.update(t,r,null,false,reduced,braking)
    control.update(t,r,null,true,reduced)
    const q=active.group.getObjectByName(id)
    const a=pose(q),b=pose(control.group.getObjectByName(id))
    assert(a.every(Number.isFinite))
    assert.deepEqual(r,{x:x+d*c+6*s,z:z-d*s+6*c,v,heading,move:true,free})
    return a.length!==b.length||a.some((x,i)=>Math.abs(x-b[i])>1e-8)
   }
   frame(0,13,9)
   assert(frame(.4,9.4,9),id+' non nota il passaggio')
   // In corsa il comando esplicito, in passeggiata il calo di velocità.
   frame(.69,6.8,free?6:9,!free)
   const q=active.group.getObjectByName(id)
   assert.equal(q.stopAt,.69,id+' non nota la frenata')
   assert(frame(2.1,3.8,0),id+' non saluta alla sosta')
   assert(!frame(4,3.8,0,true),id+' saluto ripetuto da fermo')
   assert(!frame(5,3.8,0,true))
   frame(7,32,12)
   frame(9,8,7)
   assert(frame(9.4,5.2,0),id+' ignora il nuovo arrivo')
   assert(!frame(10,4,0,false,true),id+' movimento ridotto')
   assert(!frame(11,2,9,true,true))
   active.enabled=false
   assert(!active.group.visible)
   active.enabled=true
   assert(!frame(12,2,0),id+' saluto residuo alla riattivazione')
  }
  active.dispose();control.dispose()
 }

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
}
assert.deepEqual(INCONTRI,home)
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
console.log('Incontri',INCONTRI.length,'gruppi,',people,'persone,',stories.size,'dialoghi, margine minimo',margin.toFixed(2),'m, massimo',triangles,'triangoli su CPU')
