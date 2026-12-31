import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {streets} from '../dist/corsa.js'
import {roadSections} from '../dist/viabilita.js'
import {monumenti} from '../dist/monumenti.js'

const map=JSON.parse(readFileSync(new URL('../dist/salerno.json',import.meta.url)));
// Use the original decimal coordinates, independently of the spatial index
// used by the renderer. Both traffic directions share a strip of asphalt.
const key=(a,b)=>a[0]<b[0]||a[0]===b[0]&&a[1]<=b[1]?a+'|'+b:b+'|'+a;
const network=new Map();
for(const node of streets(map).nodes)for(const e of node.out){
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
const names=new Set();
for(const {name,object,lon,lat} of monumenti()){
 assert(!names.has(name),name);
 names.add(name);
 assert(Number.isFinite(lon)&&Number.isFinite(lat),name);
 object.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,{position,color,normal}=g.attributes;
  assert(g.boundingSphere.radius>0&&Number.isFinite(g.boundingSphere.radius),name);
  assert.equal(position.count%3,0,name);
  assert.equal(position.count,color.count,name);
  assert.equal(position.count,normal.count,name);
  assert(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite),name)
 })
}
console.log('Geografia',drawn.size,'tratti,',Math.round(metres),'m,',scenery,'tratti di contesto,',names.size,'monumenti');
