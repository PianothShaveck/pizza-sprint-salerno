import assert from 'node:assert/strict'
import {load} from './driver.mjs'
import {roadSections,markingLimits} from '../dist/viabilita.js'
import {roadSurface,squareSurface} from '../dist/lastricato.js'
import {City,nearWay,shopSills,streetCorner,edgeJoin,paintRuns,shopIndex,plasterSeed} from '../dist/citta.js'
import {schoolFrontage,limongelli,underpass} from '../dist/piazzali.js'
import {metroRoute} from '../dist/metro.js'
import {field,streets} from '../dist/corsa.js'
import {roadField} from '../dist/pendenza.js'

// Plaster must remain stable when neighbouring buildings stream in.
const finishes=[1135083411,1135083417,1135083418].map(id=>plasterSeed(id)%8)
assert.notEqual(finishes[0],finishes[1])
assert.notEqual(finishes[1],finishes[2])
assert.equal(plasterSeed(1135083411)%8,finishes[0])
// Two corners off Via Roma used to show the same gelateria.
const block=[]
assert.equal(shopIndex(block,-534.56,-1023.14,2),2)
assert.notEqual(shopIndex(block,-524.55,-1018.9,2),2)
for(let i=0;i<6;i++)assert.ok(shopIndex(block,-530,-1020+i,2)>=0)
assert.equal(shopIndex(block,-532,-1018,2),-1)
assert.equal(shopIndex(block,-460,-999,2),2)
const map=load('salerno'),{open,junctions}=roadSections(map)
// Anchors refer to the current map. Recheck them when replacing OSM data.
for(const [kind,ways,squares] of [['sett',75,4],['slab',34,39]]){
 assert.equal(open.filter(r=>roadSurface(r[4])===kind).length,ways)
 assert.equal(map.land.filter(([k,p])=>k===4&&squareSurface(p)===kind).length,squares)
}
for(const [name,count,paved] of [
 ['Via Dogana Vecchia',5,true],['Via dei Mercanti',2,true],['Corso Vittorio Emanuele',5,true],
 ['Via Filippo Smaldone',2,false],['Via Mattia Limongelli',6,false],['Viale Ruggero Moscati',4,false]
]){
 const segments=open.filter(r=>r[0]===name)
 assert.equal(segments.length,count,name)
 for(const r of segments)assert.equal(!!roadSurface(r[4]),paved,name)
}
assert.equal(squareSurface([3596.3,1343.5]),'slab')
const raw=map.buildings.find(([id])=>id===239562555)[2],copy=raw.slice()
const shop=streetCorner(239562555,raw)
assert.deepEqual(raw,copy)
for(let i=0;i<raw.length;i+=2)if(raw[i]>3598){
 assert(nearWay(raw[i],raw[i+1],open)[0]<.15)
 assert(nearWay(shop[i],shop[i+1],open)[0]>1.4,'Marciapiede in Piazza Mons. Grasso')
}
let bushes=0
schoolFrontage((x,z,a,type)=>{
 if(type!==16&&type!==0)return
 assert(nearWay(x,z,open)[0]>3.5,'Vegetazione sulla carreggiata di via Smaldone')
 bushes++
})
assert.equal(bushes,20)

// For each untrimmed bend verify that independently painted white
// lines end at the same point. Tight outer curves require an arc.
const cuts=markingLimits(open,junctions)
let turns=0,arcs=0
for(const r of open)if(r[1]>=5){
 const p=r[4],radius=r[1]*.5-.34
 for(let i=2;i<p.length-2;i+=2){
  if(cuts.get(r)?.[i]||cuts.get(r)?.[i-1])continue
  const joint=edgeJoin(p,i,radius)
  if(!joint)continue
  turns++
  const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],ex=p[i+2]-p[i],ez=p[i+3]-p[i+1]
  const a=Math.hypot(dx,dz),b=Math.hypot(ex,ez),d=joint.cut
  assert(Math.abs(d)<.5*Math.min(a,b))
  if(joint.arc){arcs++;continue}
  assert(Math.hypot(d,radius)<=radius+.25)
  assert(Math.abs((-radius*dz-d*dx)/a-(-radius*ez+d*ex)/b)<1e-6)
  assert(Math.abs((radius*dx-d*dz)/a-(radius*ex+d*ez)/b)<1e-6)
 }
}
assert(turns>12000&&arcs>250)
const zebra=(x,z=0,a=0,light=false)=>[x,z,light,a,7,true,-3.5,3.5]
const runs=(...cross)=>paintRuns(cross,0,0,1,0,2,30)?.map(x=>Math.round(x*100)/100)
assert.deepEqual(runs(zebra(10),zebra(11),zebra(20,0,Math.PI,true)),[2,8.25,12.75,15.88,20.8,30])
assert.deepEqual(runs(zebra(30),zebra(1)),[2.75,28.25])
assert.equal(runs(zebra(10,12),zebra(20,0,Math.PI/2)),undefined)
assert.deepEqual(paintRuns([zebra(10)],0,0,1,0,9,11),[])

// Shop entrances on the way up from the port. A straight line between
// the ends of the wall used to leave some visibly above the pavement.
const Y=roadField(field(load('relief')),streets(map))
let piers=0
const batch={box(x,y,z,w,h,d,col,a){
 assert(h>0)
 for(const side of [-.5,.5])for(const end of [-.5,.5]){
  const u=x+w*side*Math.cos(a)-d*end*Math.sin(a),v=z+w*side*Math.sin(a)+d*end*Math.cos(a)
  assert(nearWay(u,v,open)[0]>1.5,'Pilastro sulla strada')
 }
 if(y<Y(x,z)&&h>3)piers++
}}
for(const frame of limongelli(metroRoute(map.paths).point)){
 underpass(batch,Y,frame,true)
 const cell={cross:[],shadows:[],rail:[],posts:frame.posts.map(p=>p.outline)}
 const city={cell:()=>cell,tiles:{get:()=>cell}}
 for(const {u,w} of frame.posts){
  assert(City.prototype.curbBlocked.call(city,u,w))
  const reach=City.prototype.clearance.call(city,u-4,w,1,0,6)
  assert(reach>2.8&&reach<3.5,'La telecamera deve fermarsi davanti al pilastro')
 }
}
assert.equal(piers,6)
assert.equal(shopSills(()=>1,0,0,8,0,1,1,2,7),null)
let floating=0
for(const [id,,p] of map.buildings)if([1484399561,565103242,565103244].includes(id)){
 for(let i=0;i<p.length;i+=2){
  const x=p[i],z=p[i+1],dx=p[(i+2)%p.length]-x,dz=p[(i+3)%p.length]-z
  const count=Math.max(1,Math.round(Math.hypot(dx,dz)/3.85)),lo=Y(x,z),hi=Y(x+dx,z+dz)
  const heights=shopSills(Y,x,z,dx,dz,lo,hi,count,Infinity)
  for(let j=0;j<count;j++){
   const u=(j+.5)/count,ground=Y(x+u*dx,z+u*dz)
   const old=lo+(hi-lo)*u-.2,now=heights?(heights[j]+heights[j+1])*.5:old
   if(old>ground+.1)floating++
   assert(now<=ground-.0799,'Soglia sospesa presso '+id)
  }
 }
}
assert(floating>=5)
console.log('109 tratti, 43 piazze e slarghi, marciapiedi, soglie in pendenza e',turns,'raccordi di cui',arcs,'ad arco verificati')
