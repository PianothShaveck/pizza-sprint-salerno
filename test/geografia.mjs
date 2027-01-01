import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {field,streets} from '../dist/corsa.js'
import {Group,Scene,Vector3} from '../dist/three.module.js'
import {bespoke,Frontages} from '../dist/facciate.js'
import {architecture} from '../dist/architetture.js'
import {addresses} from '../dist/indirizzi.js'
import {addressMatches,validPin,nearbyPlaces,categories,approachPin,flipPin} from '../dist/giro.js'
import {express,expressDetails,exits} from '../dist/arterie.js'
import {trincerone} from '../dist/trincerone.js'
import {City,nearWay} from '../dist/citta.js'
import {Metro,service,stops} from '../dist/metro.js'
import {tree} from '../dist/quartieri.js'
import {roadField} from '../dist/pendenza.js'
import {Batch,TileBatch} from '../dist/forme.js'
import {roadSections,markingLimits,pointKey} from '../dist/viabilita.js'
import {monumenti} from '../dist/monumenti.js'

const map=JSON.parse(readFileSync(new URL('../dist/salerno.json',import.meta.url)));
// Use the original decimal coordinates, independently of the spatial index
// used by the renderer. Both traffic directions share a strip of asphalt.
const key=(a,b)=>a[0]<b[0]||a[0]===b[0]&&a[1]<=b[1]?a+'|'+b:b+'|'+a;
const net=streets(map),network=new Map();
for(const node of net.nodes)for(const e of node.out){
 const k=key([e.a.x,e.a.z],[e.b.x,e.b.z]);
 network.set(k,e.w)
}
// Paint must stop before an acute fork, including small intermediate
// vertices on either side of a tile boundary. Reversal exchanges the ends.
{
 const stem=['A',6,1,1,[104,0,126,0,127,0,129,0,148,0]]
 const branch=['B',6,1,1,[127,0,146,7]]
 const normal=['C',6,1,1,[127,0,127,40]]
 const fork=new Map([[pointKey(127,0),3.23]])
 const cut=markingLimits([stem,branch],fork).get(stem)
 assert.equal(cut[4],14)
 assert.equal(cut[6],12)
 assert(Math.abs(cut[1]-2.23)<1e-5)
 const reversed=['D',6,1,1,[148,0,129,0,127,0,126,0,104,0]]
 assert.deepEqual(markingLimits([reversed,branch],fork).get(reversed),cut.slice().reverse())
 assert(Math.abs(markingLimits([stem,normal],fork).get(stem)[4]-3.23)<1e-5)
 assert.equal(markingLimits([stem],new Map()).size,0)
}
const {open,closed}=roadSections(map),drawn=new Set();
let scenery=0,metres=0;
for(const list of [open,closed])for(const [,width,,,p] of list){
 for(let i=2;i<p.length;i+=2){
  const a=[p[i-2],p[i-1]],b=[p[i],p[i+1]],k=key(a,b);
  if(list===closed){
   assert(!network.has(k),'Tratto percorribile disegnato chiuso '+k);
   scenery++;continue
  }
  assert.equal(network.get(k),width,'Asfalto assente o larghezza errata '+k);
  assert(!drawn.has(k),'Tratto duplicato '+k);
  drawn.add(k);metres+=Math.hypot(a[0]-b[0],a[1]-b[1])
 }
}
assert.equal(drawn.size,network.size,'Mancano strade percorribili nella scena');
assert.equal(drawn.size+scenery,map.roads.reduce((n,r)=>n+r[4].length/2-1,0));
const names=new Set(),cells=new Map(),vertex=new Vector3();
const relief=JSON.parse(readFileSync(new URL('../dist/relief.json',import.meta.url)));
const Y=roadField(field(relief),net);
// Keep low vertices of custom buildings off the rideable strips. This
// also catches rotated geometry and changes to a landmark's map anchor.
function checkClearance({x,y,z},name,clearance=4.5){
 if(y>Y(x,z)+clearance)return;
 const cell=net.key(x,z);
 if(!cells.has(cell))cells.set(cell,net.streetAt(x,z));
 for(const e of cells.get(cell)){
  const dx=x-e.a.x,dz=z-e.a.z;
  const u=Math.max(0,Math.min(e.l,e.dx*dx+e.dz*dz));
  if((dx-e.dx*u)**2+(dz-e.dz*u)**2<(e.w/2)**2)
   assert.fail(`${name} invade ${e.r[0]} a ${x},${z}`)
 }
}
// Downhill verges on Via Benedetto Croce and Via Ennio D'Aniello.
// In each case a fork used to extend into the camera's path.
for(const [x,z,type,seed] of [[-1973.561,-489.608,1,234956],[2197.029,-930.408,8,219254]]){
 for(const detail of [false,true]){
  const b=new Batch();
  tree(b,x,Y(x,z),z,type,seed,detail,Y.raw);
  for(let i=0;i<b.p.length;i+=3)checkClearance(vertex.fromArray(b.p,i),'Chioma',3.3)
 }
}
for(const {name,object,lon,lat} of monumenti()){
 assert(!names.has(name),name);
 names.add(name);
 assert(Number.isFinite(lon)&&Number.isFinite(lat),name);
 const x=(lon-14.76)*84450,z=(40.67-lat)*111050;
 object.position.set(x,Y(x,z),z);
 object.updateMatrixWorld();
 object.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,{position,color,normal}=g.attributes;
  assert(g.boundingSphere.radius>0&&Number.isFinite(g.boundingSphere.radius),name);
  assert.equal(position.count%3,0,name);
  assert.equal(position.count,color.count,name);
  assert.equal(position.count,normal.count,name);
  assert(position.array.every(Number.isFinite)&&(!normal||normal.array.every(Number.isFinite)),name);
  for(let i=0;i<position.count;i++)
   checkClearance(vertex.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld),name)
 })
}
// Exercise buffer growth, reuse and interleaving with a partially built
// tile. Packed colours and normals are read as normalised values.
const reference=new Batch(),stream=new TileBatch(true),other=new TileBatch(true);
function panel(batch,x){
 batch.quad([x,0,0],[x,1,0],[x+1,1,.4],[x+1,0,.4],0xdd7079,.125,.25,-.2,.17)
}
for(let i=0;i<200;i++){
 panel(reference,i);panel(stream,i);panel(other,-i)
}
const live=other.mesh().geometry;
for(let i=200;i<500;i++){panel(reference,i);panel(stream,i);panel(other,i)}
other.mesh().geometry.dispose();
assert.equal(live.attributes.position.getX(6),-1);
const original=reference.mesh().geometry.attributes,packed=stream.mesh().geometry.attributes;
for(const name of ['position','uv'])assert.deepEqual(packed[name].array,original[name].array);
for(const [name,scale] of [['color',255],['normal',32767]]){
 assert(packed[name].normalized);
 assert.equal(original[name].count,packed[name].count);
 for(let i=0;i<original[name].array.length;i++)
  assert(Math.abs(original[name].array[i]-packed[name].array[i]/scale)<=1/scale)
}
// A job under the scooter must respect the same frame budget as any
// other job. Force two yields independently of the test machine's speed.
const city=Object.assign(Object.create(City.prototype),{
 scene:new Scene(),tiles:new Map(),live:new Map(),offshore:new Group(),landmarks:[],frontages:{update(){}},metro:{update(){}},
 *buildTile(cell,q,job){
  if(job){yield;yield}
  const mesh=job?.group||new Group();
  mesh.userData={cell,q};
  this.scene.add(mesh);return mesh
 }
});
const rider={x:64,z:64};
city.update(rider,true);
const [k,old]=[...city.live].find(([,m])=>m.userData.q===2);
old.userData.q=1;rider.x+=2;
for(let i=0;i<2;i++){
 city.update(rider);
 assert.equal(city.pending?.k,k);
 assert.equal(city.live.get(k),old);
 assert.equal(old.parent,city.scene);
 assert.equal(city.pending.group.parent,null)
}
city.update(rider);
assert.equal(city.pending,null);
assert.equal(old.parent,null);
assert.equal(city.live.get(k).userData.q,2);
city.live.get(k).userData.q=1;rider.x+=2;
city.update(rider);
assert(city.pending);
city.update({x:1000,z:1000},true);
assert.equal(city.pending,null);
assert(!city.live.has(k));
assert.equal(city.scene.children.length,city.live.size);
console.log('Geografia',drawn.size,'tratti,',Math.round(metres),'m,',scenery,'tratti di contesto,',names.size,'monumenti');

// Decorative sites stay off the collectible list. Check the real footprints,
// including the long, irregular mall, without a WebGL context or image files.
const fronts=new Frontages(),set=new Scene()
for(const [id,,p] of map.buildings)if(bespoke(id))fronts.add(id,p,Y)
assert.equal(fronts.places.length,4+architecture.size)
fronts.addParks(Y)
const metro=new Metro(map.paths,Y)
const bridges=metro.parts.filter(p=>p.span)
const viewCity={cell:()=>({rail:bridges})}
for(const p of bridges){
 const [x,,z]=p.middle
 assert.equal(City.prototype.highView.call(viewCity,x,z),0)
}
assert.equal(City.prototype.highView.call(viewCity,3732,1292),1)
assert.equal(new Set(addresses.map(a=>a[1])).size,160)
const centre={x:3732,z:1293}
const ordered=nearbyPlaces(centre)
assert.equal(ordered.length,addresses.length)
assert.equal(ordered[0].name,'Metro Mercatello')
assert.equal(nearbyPlaces(centre,'Parchi')[0].name,'Parco di Via Fornari')
assert.deepEqual(new Set(categories.flatMap(c=>nearbyPlaces(centre,c))),new Set(ordered))
for(const place of ordered){
 const approach=approachPin(net,place),other=flipPin(approach)
 assert(validPin(net,other))
 assert.equal(other.name,place.name)
 assert.equal(other.view,place.view)
 assert.deepEqual(approach,addressMatches(net,place.name)[0].pin,place.name)
}
assert.equal(addressMatches(net,'metro').length,7)
assert.equal(addressMatches(net,'metropolitana').length,7)
assert.equal(addressMatches(net,'mariconda')[0].name,'Metro Mercatello')
for(const [id,name,x,z,,,tx,tz,rise,eye] of addresses){
 assert(rise===undefined||Number.isFinite(rise),name+' · inclinazione')
 if(eye!==undefined){
  assert(Array.isArray(eye)&&[2,3].includes(eye.length)&&eye.every(Number.isFinite),name+' · camera')
  assert(Math.hypot(tx-eye[0],tz-eye[1])>1,name+' · distanza camera')
 }
 const result=addressMatches(net,name).find(p=>p.name===name)
 assert(result&&validPin(net,result.pin),name)
 const {pin}=result
 assert(Math.hypot(pin.x-x,pin.z-z)<.15,name)
 assert(Math.hypot(tx-x,tz-z)<95,name)
 assert((tx-x)*pin.e.dx+(tz-z)*pin.e.dz>0,name)
 if(id==='moscati'){
  assert.equal(pin.e.r[0],'Viale Ruggero Moscati')
  assert(Y(186.5,-1268.7)-Y(175,-1253.8)>5)
  continue
 }
 const site=fronts.places.find(p=>id?p.id===id:p.draw&&Math.hypot(p.x-tx,p.z-tz)<200)
  ||metro.items.find(p=>p.stop?.id===id)
 assert(site&&Math.hypot(site.x-tx,site.z-tz)<site.radius,name)
}
assert.equal(addressMatches(net,'parco mercatello')[0].name,'Parco del Mercatello')
assert.equal(addressMatches(net,'cinema')[0].name,'The Space Cinema')
for(const [query,name] of [['de sanctis','Liceo Francesco De Sanctis'],['alfano','Liceo Alfano I'],
 ['monterisi','Scuola Nicola Monterisi'],['bar marconi','Bar Marconi'],['minore','Santa Maria a Mare Minore'],
 ['cemusa','Centro Musicale Salernitano'],['grasso','Piazza Monsignor Grasso'],
 ['san gregorio','Museo virtuale della Scuola Medica Salernitana'],['smaldone','Istituto Filippo Smaldone'],
 ['nettuno','Bar Gelateria Nettuno'],['conservatorio','Conservatorio Giuseppe Martucci']]){
 assert.equal(addressMatches(net,query)[0].name,name)
}
// Check the furniture, parked cars and lamp bases against every road
// below and above the covered railway, including the two forks.
const nearby=roads=>roads.filter(r=>r[4].some((x,i,p)=>!(i%2)&&x>0&&x<675&&p[i+1]>-1450&&p[i+1]<-960))
const roads=nearby(open),secondary=nearby(closed)
let avenue=0
for(let i=0;i<=4;i++)for(let j=-11;j<=-9;j++){
 const batch=new Batch()
 trincerone(batch,{i,j,closed:secondary,roads,cross:map.cross,shadows:map.buildings},Y,nearWay,128,2)
 assert(batch.p.every(Number.isFinite))
 avenue+=batch.p.length/9
 for(let k=0;k<batch.p.length;k+=3)checkClearance(vertex.fromArray(batch.p,k),'Trincerone')
}
assert(avenue>5000&&avenue<52000)
const away={x:-2000,z:-4000}
fronts.update(away,set)
assert.equal(set.children.length,0)
const context=new Proxy({canvas:{},createLinearGradient:()=>({addColorStop(){}})},{get:(target,key)=>target[key]??(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>context})}
try{
 assert(!open.some(r=>express(r[0])))
 assert.deepEqual(new Set(exits.map(a=>a[4])),new Set(['A2','A3','T']))
 for(const [x,z,a,w,route,destination] of exits){
  const road=closed.find(([name,width,,,p])=>{
   if(w!==width||express(name)!==route)return false
   for(let j=2;j<p.length;j+=2){
    const u=x-p[j-2],v=z-p[j-1],dx=p[j]-p[j-2],dz=p[j+1]-p[j-1]
    const len=Math.hypot(dx,dz),along=(u*dx+v*dz)/len
    if(along>=-.01&&along<=len+.01&&Math.abs(u*dz-v*dx)<.01*len&&Math.abs(a-Math.atan2(dz,dx))<.001)return true
   }
   return false
  })
  assert(road,destination)
  const group=new Group(),batch=new Batch(),tile={i:Math.floor(x/128),j:Math.floor(z/128),closed:[]}
  expressDetails(batch,group,tile,Y,()=>[99],128,2)
  assert(group.children.length&&group.children.every(o=>o.userData.unique))
  for(let i=0;i<batch.p.length;i+=3)checkClearance(vertex.fromArray(batch.p,i),destination)
  City.prototype.remove.call({scene:set},group)
 }
 for(const site of fronts.places){
  fronts.update(site,set)
  const {object}=site
  assert(object.visible)
  assert(object.children.length===1||object.children.length===2)
  object.updateMatrixWorld()
  for(const {geometry} of object.children){
   const {position,uv}=geometry.attributes
   assert(position.count<=3*(site.draw?7000:4800),site.id+" · "+position.count/3)
   assert(position.array.every(Number.isFinite))
   if(uv)assert(uv.count===position.count&&uv.array.every(v=>v>=0&&v<=1))
   for(let i=0;i<position.count;i++)
    checkClearance(vertex.fromBufferAttribute(position,i).applyMatrix4(object.matrixWorld),site.id||'Parco')
  }
  fronts.update({x:site.x+site.radius+10,z:site.z},set)
  assert(!object.visible)
  fronts.update(site,set)
  assert.equal(site.object,object)
  fronts.update(away,set)
  if(site.draw||architecture.has(site.id)){
   assert.equal(site.object,null)
   assert(!set.children.includes(object))
  }
 }
 assert.equal(set.children.length,4)
 // Sample the long edges too. A bridge could have both ends outside a
 // road but still hit the camera in the middle of the underpass.
 const railScene=new Scene()
 for(const item of metro.items){
  metro.update(railScene,item)
  const {mesh}=item
  assert(mesh.visible)
  mesh.traverse(o=>{
   if(!o.geometry)return
   const {position,normal}=o.geometry.attributes
   assert(position.array.every(Number.isFinite)&&(!normal||normal.array.every(Number.isFinite)))
   const a=new Vector3(),b=new Vector3()
   for(let i=0;i<position.count;i++){
    a.fromBufferAttribute(position,i)
    b.fromBufferAttribute(position,i%3===2?i-2:i+1)
    const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)))
    for(let k=0;k<n;k++)checkClearance(vertex.lerpVectors(a,b,k/n),'Metro',4.65)
   }
  })
  metro.update(railScene,item)
  assert.equal(mesh,item.mesh)
 }
 metro.update(railScene,away)
 assert.equal(railScene.children.length,0)
 const times=[0,88,144,195,292,390]
 for(const [i,stop] of stops.entries())for(const direction of [1,-1]){
  for(const dt of [-4,0,4])assert.equal(service(times[i]*direction+dt).s,stop.s)
 }
 const ride={free:true,tourTraffic:true}
 for(const [i,t] of [[3,11],[5,206]]){
  const [x,,z]=metro.point(stops[i].s)
  Object.assign(ride,{x,z})
  metro.run(railScene,ride,t)
  const [first,second]=metro.trains
  assert(first.visible)
  const car=first.children[1],before=car.position.clone()
  if(i===3){
   assert(second.visible)
   assert(before.distanceTo(second.children[1].position)>8)
  }
  metro.run(railScene,ride,t+1)
  assert(before.distanceTo(car.position)<.01)
 }
 metro.run(railScene,{...ride,tourTraffic:false},206)
 assert(metro.trains.every(t=>!t.visible))
}finally{delete globalThis.document}
console.log(fronts.places.length-10,'edifici, cinque parchi, Marina, acquedotto, Cittadella, Vestuti e sette stazioni, ricerca, ingombri, treni, riuso e rilascio OK')
