import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {field,streets} from '../dist/corsa.js'
import {roadField} from '../dist/pendenza.js'
import {terrain} from '../dist/suolo.js'

const data=name=>JSON.parse(readFileSync(new URL('../dist/'+name+'.json',import.meta.url)));
const net=streets(data('salerno')),raw=field(data('relief')),Y=roadField(raw,net);
let samples=0,before=0,after=0,gradeError=0,centreError=0;
// Sample both verges independently of the 4 m terrain grid. Include
// short connecting ways, turns and intersections, once per road segment.
for(const node of net.nodes)for(const e of node.out){
 if(e.rev&&e.a.i>e.b.i)continue;
 const count=Math.ceil(e.l/6),d=.45*e.w;
 for(let i=0;i<count;i++){
  const u=(i+.5)*e.l/count,x=e.a.x+u*e.dx,z=e.a.z+u*e.dz;
  const bank=f=>Math.abs(f(x+e.dz*d,z-e.dx*d)-f(x-e.dz*d,z+e.dx*d))/(2*d);
  const grade=f=>(f(x+3*e.dx,z+3*e.dz)-f(x-3*e.dx,z-3*e.dz))/6;
  before+=bank(raw);after+=bank(Y);
  gradeError+=Math.abs(grade(raw)-grade(Y));
  centreError+=Math.abs(raw(x,z)-Y(x,z));samples++
 }
}
assert(after<before*.25,'Pendenza trasversale eccessiva');
assert(gradeError/samples<.01,'Salite alterate');
assert(centreError/samples<.05,'Quota dell’asse stradale alterata');

// All representations have the same continuous perimeter. The detailed
// mesh must also agree with the scooter's height between vertices.
const borders=[];
for(const q of [0,1,2]){
 const x=2560,z=-1280; // Via Casa Manzo
 const g=terrain(x,z,q,Y),p=g.attributes.position.array,rim=[];
 for(let i=0;i<p.length;i+=3){
  if(p[i]===x||p[i]===x+128||p[i+2]===z||p[i+2]===z+128)
   rim.push([p[i],p[i+1],p[i+2]])
 }
 assert.equal(rim.length,128);
 borders.push(rim.sort());
 const t=g.index.array;
 let area=0;
 for(let i=0;i<t.length;i+=3){
  const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
  const tri=(p[b+2]-p[a+2])*(p[c]-p[a])-(p[c+2]-p[a+2])*(p[b]-p[a]);
  assert(tri>0,'Triangolo degenere o invertito');area+=tri*.5;
  if(q===2){
   const centre=j=>(p[a+j]+p[b+j]+p[c+j])/3;
   assert(Math.abs(centre(1)-Y(centre(0),centre(2)))<.02,'Scooter fuori dal piano stradale')
  }
 }
 assert.equal(area,128*128);
 g.dispose()
}
assert.deepEqual(borders[0],borders[2]);assert.deepEqual(borders[1],borders[2]);
console.log('Pendenza trasversale media su',samples,'campioni',
 (100*before/samples).toFixed(2)+'% → '+(100*after/samples).toFixed(2)+'%');
