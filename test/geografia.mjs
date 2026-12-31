import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {field,streets} from '../dist/corsa.js'
import {Vector3} from '../dist/three.module.js'
import {roadField} from '../dist/pendenza.js'
import {Batch,TileBatch} from '../dist/forme.js'
import {roadSections} from '../dist/viabilita.js'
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
function checkClearance({x,y,z},name){
 if(y>Y(x,z)+4.5)return;
 const cell=net.key(x,z);
 if(!cells.has(cell))cells.set(cell,net.streetAt(x,z));
 for(const e of cells.get(cell)){
  const dx=x-e.a.x,dz=z-e.a.z;
  const u=Math.max(0,Math.min(e.l,e.dx*dx+e.dz*dz));
  if((dx-e.dx*u)**2+(dz-e.dz*u)**2<(e.w/2)**2)
   assert.fail(`${name} invade ${e.r[0]} a ${x},${z}`)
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
  assert(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite),name);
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
console.log('Geografia',drawn.size,'tratti,',Math.round(metres),'m,',scenery,'tratti di contesto,',names.size,'monumenti');
