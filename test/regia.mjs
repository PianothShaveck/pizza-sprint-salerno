import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {Cinema} from '../dist/cinema.js'
import {CHAPTERS,readStory} from '../dist/diario.js'
import {endings} from '../dist/copione.js'

// Keep the real meshes, animation and projection. Capture the print calls on
// each paper/sign in lieu of rasterizing fonts in Node.
const noop=()=>{}
globalThis.document={createElement(){
 const text=[]
 const ctx={fillText:s=>text.push(s),fillRect:noop,beginPath:noop,lineTo:noop,stroke:noop,arc:noop,fill:noop}
 return {text,getContext:()=>ctx}
}}
globalThis.matchMedia=()=>({matches:false})
let top,bottom
const body={style:{},setAttribute:noop,querySelector(){return this},getBoundingClientRect:()=>({bottom:top,top:bottom})}
const renderer={render(world,cam){world.updateMatrixWorld();cam.updateMatrixWorld()}}
const film=new Cinema({renderer})
const screens=[
 [320,480,84,153],[320,568,84,153],[360,720,58,131],[390,760,85,162],
 [390,844,91,157],[393,852,72,162],[768,1024,79,146],[1024,768,76,151],
 [568,320,51,96],[667,375,49,107],[844,390,59,93],[1280,720,67,140]
]
function resize([w,h,header,caption]){
 globalThis.innerWidth=w;globalThis.innerHeight=h
 top=header;bottom=h-caption
}
const point=new T.Vector3()
function bounds(root,camera,maxY=Infinity){
 const result=new T.Box3()
 root.traverseVisible(mesh=>{
  if(!mesh.isMesh||mesh.material.transparent)return
  const a=mesh.geometry.attributes.position
  for(let i=0;i<a.count;i++){
   point.fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld)
   if(point.y<=maxY)result.expandByPoint(camera?point.project(camera):point)
  }
 })
 return result
}
function inFrame(mesh,label){
 const {min,max}=bounds(mesh,film.cam)
 assert(mesh.visible&&min.x<max.x&&min.x>-.98&&max.x<.98&&min.z>-1&&max.z<1,label)
 assert((1-max.y)*innerHeight/2>top&&(1-min.y)*innerHeight/2<bottom,label)
}
const words=mesh=>mesh.material.map.image.text
function firstHit(target){
 const ray=new T.Raycaster(film.cam.position,target.sub(film.cam.position).normalize())
 return ray.intersectObjects([film.van,film.set]).find(hit=>hit.object.visible)?.object
}
const inserts=['key','receipt','receipt','starter','jar','jacket','train','rearKey',
 'bricks','sketch','button','ledger','button','pizza']
const cfg={bike:0,styles:[],story:readStory()}
cfg.story.merit.fill(11)
let frames=0,receipt
resize(screens[0])
for(let id=0;id<CHAPTERS+endings.length;id++){
 film.start(id,cfg,body,false,noop)
 const {van,set}=film,{board,initials}=van.userData
 const parked=van.position.clone(),vehicle=van.visible?bounds(van):null,props=[]
 set.traverse(o=>{if(['breakfast','planter'].includes(o.name))props.push(o)})
 if(id===6||id===8){
  assert.equal(props.length,id===6?1:2)
  for(const item of props)assert(!vehicle.intersectsBox(bounds(item)),item.name)
 }
 for(let n=0;n<film.script.shots.length;n++){
  film.cut(n)
  assert.equal(van.visible,[1,3,6,8,11,12,13].includes(id))
  assert(van.position.equals(parked))
  assert.equal(board.visible,id>=CHAPTERS)
  assert.equal(van.userData.burnt.visible,id===8)
  assert.equal(van.userData.pizza.visible,id>=CHAPTERS)
  if(vehicle&&film.bike.visible)assert(!vehicle.intersectsBox(bounds(film.bike)))
  if(vehicle&&film.prop)assert(!vehicle.intersectsBox(bounds(film.prop)))
  if(film.prop){
   const prop=film.prop
   assert.equal(prop.name,inserts.shift())
   if(prop.name==='receipt'||prop.name==='button'){
    receipt??=words(prop.children[0])
    assert.deepEqual(words(prop.children[0]),receipt)
    assert(receipt.includes('LIRE   200'))
   }
   if(prop.name==='sketch')assert.deepEqual(words(prop.children[0]),['Paestum'])
   if(prop.name==='key')assert.deepEqual(words(prop.children[0]).slice(-2),['TORINO','SALERNO'])
   if(prop.name==='train')assert(words(prop.children[0]).includes('TORINO'))
   if(prop.name==='ledger')assert(words(prop.children[0]).includes('455 €'))
  }
  for(const screen of screens){
   resize(screen)
   for(const p of [0,.25,.5,.75,1]){
    film.t=p*film.duration;film.elapsed=n*4+film.t
    film.render()
    const label=[id,n,innerWidth,innerHeight,p].join('/')
    for(const actor of film.people.values())if(actor.visible){
     inFrame(actor.getObjectByName('head'),label)
     if(vehicle)assert(!vehicle.intersectsBox(bounds(actor)),label+' furgone')
    }
    if(film.listener){
     const head=film.speaker.getObjectByName('head')
     const facing=head.getWorldDirection(new T.Vector3())
     const axis=film.cam.position.clone().sub(head.getWorldPosition(point))
     assert(facing.angleTo(axis)>.24,label+' sguardo in camera')
     assert(facing.x*(film.listener.position.x-film.speaker.position.x)>0,label+' controcampo')
     for(const arm of film.speaker.children.filter(a=>a.name==='arm')){
      const {min,max}=bounds(arm,film.cam)
      assert(min.x>-1&&max.x<1,label+' gesto')
     }
    }
    if(film.prop)for(const mesh of film.prop.children)if(mesh.material.map)inFrame(mesh,label)
    if(board.visible&&['wide','oven','truck'].includes(film.camera)){
     inFrame(board,label)
     // Sample inside the painted board, off the shared triangle edge.
     assert.equal(firstHit(board.localToWorld(point.set(.03,0,0))),board,label)
    }
    if(film.camera==='truck'){
     if(initials.visible)inFrame(initials,label)
     if(props.length){
      const {min,max}=bounds(van,film.cam)
      for(const item of props){
       const zone=bounds(item,film.cam,1.1)
       assert(zone.min.x>max.x||zone.max.x<min.x,label+' '+item.name)
      }
     }
    }
    if(film.camera==='wiper')assert.equal(firstHit(point.set(-3.87,1.57,-1.23))?.name,'windshield',label)
    frames++
   }
  }
 }
 film.finish(0)
}
assert.equal(inserts.length,0)
// Return to the garage after the named van has appeared in an ending.
for(const owned of [1,2]){
 cfg.story.owned=owned
 cfg.story.choices.fill(owned)
 film.start(CHAPTERS+owned-1,cfg,body,true,noop)
 assert(film.van.userData.board.visible)
 film.finish(0)
 film.start(CHAPTERS-1,cfg,body,true,noop)
 for(const cmd of ['next','back','next','next','next','next']){
  film.command(cmd)
  assert(film.van.visible&&!film.van.userData.board.visible)
 }
 film.finish(0)
}
console.log('Regia ·',frames,'fotogrammi su',screens.length,'schermi, entrambi i finali e repliche')
