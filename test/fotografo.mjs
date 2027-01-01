import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {marina} from '../dist/marina.js'
import {front} from '../dist/facciate.js'
import {Batch} from '../dist/forme.js'
import {City,nearWay} from '../dist/citta.js'
import {Stage,positionPin} from '../dist/scena.js'
import {creaScooter} from '../dist/veicoli.js'
import {Look} from '../dist/sguardo.js'

// Keep the whole directional pin on screen even when the camera rolls.
for(const [w,h] of [[320,568],[568,320],[390,760],[844,390]]){
 const cam=new T.PerspectiveCamera(71,w/h,.3,1000),pin=new T.Object3D()
 cam.position.set(-7,4,30)
 cam.rotation.set(-.14,1.7,-.08,'YXZ')
 cam.updateMatrixWorld()
 for(const d of [3,20,50])for(const x of [-3,-1.01,-.4,0,.4,1.01,3]){
  const world=new T.Vector3(x*d*cam.aspect*Math.tan(cam.fov*Math.PI/360),0,-d).applyMatrix4(cam.matrixWorld)
  pin.position.copy(world)
  const side=positionPin(pin,cam,Math.max(1.5,d*.086),h)
  assert.equal(side,Math.abs(x)>1?Math.sign(x):0)
  if(!side)assert(pin.position.distanceTo(world)<1e-8)
  pin.updateMatrixWorld()
  for(const s of [-.5,.5]){
   const edge=new T.Vector3(s,0,0).applyMatrix4(pin.matrixWorld).project(cam)
   assert(Math.abs(edge.x)<1-8/w)
  }
 }
 pin.position.copy(new T.Vector3(1,0,4).applyMatrix4(cam.matrixWorld))
 positionPin(pin,cam,2,h)
 assert(!pin.visible)
}
import {Ride,field,streets,wrap,dist} from '../dist/corsa.js'
import {roadField} from '../dist/pendenza.js'
import {roadPin} from '../dist/giro.js'
import {createPlaces} from '../dist/luoghi.js'
import {SCATTI,vicino,inquadratura,cornice} from '../dist/fotografo.js'
import {load} from './driver.mjs'

// City builds the actual 3D tiles, trees and monuments. Only texture
// painting is stubbed out. Keep the coast polygon for placement of boats.
globalThis.Path2D=class {
 constructor(){this.points=[]}
 moveTo(x,z){this.points.push([x,z])}
 lineTo(x,z){this.points.push([x,z])}
 closePath(){}
}
function isPointInPath({points},x,z){
 let inside=false
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [a,b]=points[i],[c,d]=points[j]
  if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside
 }
 return inside
}
const image=(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
const gradient=()=>({addColorStop(){}})
const ctx=canvas=>new Proxy({canvas,isPointInPath,createImageData:image,
 getImageData:(x,z,w,h)=>image(w,h),measureText:s=>({width:s.length*8}),
 createLinearGradient:gradient,createRadialGradient:gradient
},{get:(target,key)=>target[key]??(()=>{})})
globalThis.document={createElement:()=>({getContext(){return ctx(this)}})}

// On a narrow screen, check both sides of the feature, not just its
// centre. The terminal roof also needs sky above and space on both sides.
function checkView(stage,p,model){
 const probes={marittima:[.33,.13],crescent:[.5,.20],carnale:[.27,.30],caduti:[.11,.01]}
 if(!probes[p.id])return
 const [x,y]=probes[p.id],ray=new T.Raycaster(),objects=[]
 stage.scene.traverseVisible(o=>{
  if(o.isMesh&&o.material?.visible!==false&&o.material?.depthWrite!==false&&o.material?.opacity!==0)
   objects.push(o)
 })
 ray.far=165
 const hit=(u,v)=>{
  ray.setFromCamera({x:u,y:v},stage.cam)
  return ray.intersectObjects(objects,false)[0]?.object.parent===model
 }
 assert(hit(-x,y)&&hit(x,y),p.id+' coperto in verticale')
 if(p.id==='marittima')assert(!hit(-.95,y)&&!hit(.95,y)&&!hit(0,.35))
}

function checkDrivingCamera(city,scene){
 const ride=new Ride(net,Y),cam=new T.PerspectiveCamera(54,1,.18,14000)
 ride.reset(0,true);ride.setTour(false,false)
 const stage=Object.assign(new Stage(),{r:ride,cam,city,Y,bike:creaScooter(),t:0,
  orbit:0,shake:0,freeLook:0,effects:{reduced:false}})
 const wheel=new T.Vector3()
 // Via Duomo on a grade and Via dei Mercanti between tight facades.
 for(const [x,z,heading] of [[-69.425,-958.998,.31856],[-36.647,-1006.421,-1.3172]]){
  for(const [w,h] of [[390,760],[760,390]])for(const far of [false,true])for(const fps of [30,60,90]){
   globalThis.innerHeight=h;stage.aspect=cam.aspect=w/h
   Object.assign(ride,{x,z,heading,v:0,roll:0,steer:0,slide:0,drift:0});ride.pose(1)
   stage.far=far;stage.last=null;stage.driveView(1/fps,false,true)
   assert(ride.reverse())
   stage.poseBike();stage.bike.updateMatrixWorld(true)
   for(const axle of [.643,-.66]){
    wheel.set(0,0,axle).applyMatrix4(stage.bike.matrixWorld)
    assert(Math.abs(wheel.y-Y(wheel.x,wheel.z))<.03,'Ruota fuori quota dopo inversione')
   }
   for(let frame=0;frame<fps;frame++){
    const {x:tilt,y:yaw}=cam.rotation
    stage.driveView(1/fps,false,false)
    assert(Math.abs(cam.rotation.x-tilt)*fps<6,'Scatto verticale durante inversione')
    assert(Math.abs(wrap(cam.rotation.y-yaw))*fps<13,'Scatto laterale durante inversione')
    assert(Math.abs(cam.rotation.x)<.65,'Visuale a picco sul sellino')
   }
   assert(stage.offset>4&&Math.abs(wrap(cam.rotation.y+ride.heading))<.01)
  }
 }
 const yaw=cam.rotation.y
 assert(ride.reverse())
 for(let i=0;i<5;i++)stage.driveView(1/60,false,false)
 assert(ride.reverse())
 for(let i=0;i<30;i++){
  stage.driveView(1/60,false,false)
  assert(Math.abs(wrap(yaw-cam.rotation.y))<.5,'Giro completo dopo doppia inversione')
 }
 stage.effects.reduced=true
 assert(ride.reverse());stage.driveView(1/60,false,false)
 assert(Math.abs(wrap(cam.rotation.y+ride.heading))<.01,'Rotazione con movimento ridotto')
 // On the bend in Via Antonio Mazza the high camera used to retract
 // over three metres in one frame when the corner came into view.
 stage.effects.reduced=false;stage.far=true
 globalThis.innerHeight=760;stage.aspect=cam.aspect=390/760
 for(const fps of [30,60,90]){
  Object.assign(ride,{x:39.2,z:-888.76,heading:-.158,v:5.6,roll:.18})
  ride.pose(0);stage.driveView(1/fps,false,true)
  assert(stage.offset>8)
  for(let i=1;i<=fps*.65;i++){
   const offset=stage.offset
   ride.heading+=.84/fps
   ride.x+=Math.sin(ride.heading)*ride.v/fps;ride.z-=Math.cos(ride.heading)*ride.v/fps
   ride.pose(0);stage.driveView(1/fps,false,false)
   assert((offset-stage.offset)*fps<22,'Rientro improvviso a ridosso della facciata')
  }
  assert(stage.offset<6)
 }
 // Via dei Principati. A close lamp used to cover the rear wheel at
 // the exit of the bend. Clip its mesh only for the driving camera.
 stage.far=false
 Object.assign(ride,{x:495.59038,z:-855.30811,heading:2.660887,v:3.9955})
 ride.pose(1);ride.roll=.30989
 stage.driveView(1/60,false,true)
 stage.theta=2.652089-ride.roll*.206;stage.pitch=-.02568
 stage.driveView(0,false,false)
 city.update(ride,true);scene.updateMatrixWorld(true);cam.updateMatrixWorld(true)
 const target=new T.Vector3(ride.x-Math.sin(ride.heading)*.82,ride.y+.42,ride.z+Math.cos(ride.heading)*.82)
 const ray=new T.Raycaster(cam.position,target.clone().sub(cam.position).normalize(),.18,cam.position.distanceTo(target)-.05)
 const meshes=[]
 scene.traverseVisible(o=>{if(o.isMesh&&o.material?.depthWrite!==false)meshes.push(o)})
 for(const hit of ray.intersectObjects(meshes,false))
  assert(hit.point.project(cam).z < -1,'Lampione davanti allo scooter')
 stage.lookMode={};stage.driveView(1/60,false,false)
 assert.equal(cam.near,.18)
 delete globalThis.innerHeight
}

const map=load('salerno'),net=streets(map),Y=roadField(field(load('relief')),net)
const places=createPlaces(net),r=new Ride(net,Y)
r.reset(0,true);r.setTour(false,false)
assert.equal(new Set(SCATTI.map(p=>p.id)).size,SCATTI.length)
assert(SCATTI.length>=4&&SCATTI.length<=6)

for(const cpu of [true,false]){
 const scene=new T.Scene(),city=new City(scene,map,Y,cpu)
 // Eight stadium lots and three bays outside the school entrance.
 const lots=new Set([...city.tiles.values()].flatMap(t=>t.lots||[]))
 const school=[...lots].filter(l=>l.p[0]<3600)
 assert.equal(lots.size-school.length,8)
 assert.equal(school.length,3)
 for(const lot of school){
  assert(lot.slots.length>0)
  for(const [x,z,a] of lot.slots){
   const u=(x-3429.7)*Math.cos(a)+(z-1031.8)*Math.sin(a)
   assert(u<117||u>135,'Accesso alla scuola occupato')
  }
 }
 const parked=[...city.tiles.values()].flatMap(t=>t.deco.filter(d=>d[3]===18))
 assert(parked.length>20&&parked.length<150,parked.length)
 assert.equal(parked.length,[...lots].flatMap(l=>l.slots.filter(s=>s[4])).length)
 const paths=map.paths.map(([,p])=>[null,0,0,0,p])
 for(const [x,z] of parked){
  assert(nearWay(x,z,map.roads)[0]>4.55)
  assert(nearWay(x,z,paths)[0]>2.5)
 }
 if(!cpu){
  const water=map.land.filter(([k])=>k===3).map(([,p])=>({points:Array.from({length:p.length/2},(_,i)=>p.slice(i*2,i*2+2))}))
  const site={b:new Batch(),signs:new Batch(),single:true}
  let vessels=0
  marina.draw({b:site.b,Y,frame(x,z,a,length){
   if(length===15){
    vessels++
    for(const [d,t] of [[-6.45,2.1],[-6.45,-2.1],[7.5,0],[3.83,-2.1],[3.83,2.1]]){
     const u=x+d*Math.cos(a)-t*Math.sin(a),v=z+d*Math.sin(a)+t*Math.cos(a)
     assert(!city.noWater(u,v)||water.some(p=>isPointInPath(p,u,v)), 'Scafo a terra '+[u,v])
    }
   }
   return front(site,x,z,a,length)
  }})
  assert(vessels>30)
 }
 const cam=new T.PerspectiveCamera(54,1,.18,14000)
 const stage={r,Y,city,cam,scene}
 const look=stage.lookMode={stage,bike:false,post:null}
 const render=()=>{
  Look.prototype.frame.call(look)
  cam.updateMatrixWorld(true)
 }
 for(const p of SCATTI){
  const place=places.find(t=>t.id===p.id)
  assert(place&&dist(place.landmark,p)<200)
  const pin=roadPin(net,p.x,p.z)
  assert(pin.distance<.01&&r.teleport(pin))
  assert.equal(vicino(r),p)
  assert.equal(vicino({...r,free:false}),null)
  assert.equal(vicino({...r,x:r.x+200}),null)
  city.update(r,true);scene.updateMatrixWorld(true)
  const model=city.landmarks.find(m=>m.name===p.modello).object
  for(const [w,h] of [[320,568],[568,320],[390,844],[844,390]]){
   cam.aspect=w/h
   Object.assign(look,{a:0,b:-.40,zoom:1})
   render()
   assert.equal(inquadratura(stage),null,'Uno scatto appena aperta la fotocamera')
   // Use real drag distances and two presses of + for the smaller statue.
   // Never replace the game's camera positioning with camera.lookAt().
   const yaw=Math.atan2(r.x-model.position.x-p.dx,r.z-model.position.z-p.dz)
   const scale=3.9/Math.min(720,w)
   const dragX=-wrap(yaw+r.heading)/scale,dragY=-.06/scale
   assert(Math.abs(dragX)<w*.78&&Math.abs(dragY)<h*.65)
   look.a=dragX*scale
   look.b=Math.max(-.45,look.b+dragY*scale)
   render()
   if(p.id==='caduti'){
    assert.equal(inquadratura(stage),null)
    look.zoom=1.25**2
    render()
   }
   assert(cam.position.y>=Y(cam.position.x,cam.position.z)+.88)
   assert.equal(inquadratura(stage),p,p.id+' '+w+'×'+h)
   if(w===390)checkView(stage,p,model)
   // A photograph of the back of a wall must not count at the same pin.
   const wall=new T.Mesh(new T.BoxGeometry(15,15,.3),new T.MeshBasicMaterial())
   cam.getWorldDirection(wall.position).multiplyScalar(2).add(cam.position)
   wall.quaternion.copy(cam.quaternion)
   scene.add(wall);wall.updateMatrixWorld(true)
   assert.equal(inquadratura(stage),null)
   scene.remove(wall)
   wall.geometry.dispose();wall.material.dispose()
   look.a+=Math.PI;render()
   assert.equal(inquadratura(stage),null)
  }
 }
 if(!cpu)checkDrivingCamera(city,scene)
}

for(const [shot,complete] of [[null,false],[SCATTI[0],false],[SCATTI[1],true],[null,true]]){
 const context=ctx({width:390,height:844}),labels=[],colors=[]
 let saves=0
 context.save=()=>saves++
 context.restore=()=>saves--
 context.fillRect=()=>colors.push(context.fillStyle)
 context.fillText=text=>labels.push(text)
 cornice(context,shot,complete)
 assert.equal(saves,0)
 assert.deepEqual(labels,shot?[shot.nome]:complete?['Salerno']:[])
 assert.equal(colors.includes('#fbbd39'),complete)
}
console.log('Sei scorci, quattro formati, due livelli di dettaglio, occlusioni e cornici OK')
