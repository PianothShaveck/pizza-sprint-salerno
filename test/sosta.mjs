import assert from 'node:assert/strict'
import {Ride,rng,field,streets,dist,STOP_RADIUS,zones,wrap,clamp,nearbyOrders} from '../dist/corsa.js'
import {Driver,load} from './driver.mjs'
import {preventivo} from './pilota.mjs'
import {itinerary} from '../dist/itinerari.js'
import {brakePreview,inBay,parkingBay} from '../dist/sosta.js'
import {Controls} from '../dist/comandi.js'
const map=load('salerno'),net=streets(map),ground=field(load('relief')),r=new Ride(net,ground)
// React to the HUD instead of assuming exact distances for both taps.
// Once the usable window closes, leave the hazard visible without
// suggesting a late swerve, including during contact.
for(const hz of [30,45,60,90])for(const reaction of [0,.5,1,1.7,Infinity]){
 Math.random=rng(827);r.reset(0)
 const pad=new Controls(),seen=new Map(),taps=[]
 for(let i=0;i<hz*20&&r.odometer<210;i++){
  const cue=r.dodgeLesson
  if(cue){
   assert(!r.warned.contact&&r.hint.m>=2+r.v*.75)
   if(!seen.has(cue))seen.set(cue,i)
   if(!taps.includes(cue)&&(i-seen.get(cue))/hz>=reaction){
    taps.push(cue)
    pad.down(1,cue==='steer'?'left':'right',100);pad.up(1)
   }
  }
  r.step(1/hz,{steer:pad.steering(pad.read(),1/hz,r),gas:true})
 }
 assert.deepEqual([...seen.keys()],['steer','right'])
 assert.equal(r.crashes,reaction===Infinity?2:0)
}
let free
for(const hz of [45,60,90])for(const at of [0,275,302]){
 Math.random=rng(827);r.reset(0)
 const taps=[[55,'left'],[110,'right']]
 if(at)taps.push([at,'right'])
 const pad=new Controls()
 for(let i=0;i<hz*31&&!r.encounter&&!r.hold;i++){
  if(taps.length&&r.odometer>=taps[0][0]){pad.down(1,taps.shift()[1],100);pad.up(1)}
  const stop=r.range<21.5
  r.step(1/hz,{steer:pad.steering(pad.read(),1/hz,r),gas:!stop,brake:stop})
 }
 assert.equal(r.crashes,0)
 assert.equal(inBay(r),!!at)
 if(at){
  assert(!r.encounter&&r.bill.freeParking)
  assert.equal(r.bill.fee+r.bill.delay,0)
  assert.equal(r.money,free)
 }else{
  assert(r.encounter&&!r.bill)
  free=r.encounter.pay.net+r.encounter.fee
 }
}
let count=0
for(let zone=0;zone<zones.length;zone++)for(let turns=0;turns<3;turns++){
 r.intro=false;r.roundIndex=turns;r.reset(zone)
 assert.equal(!!r.bay,r.meet===0)
 if(!r.bay)continue
 const b=r.bay
 const original=r.goal
 r.via(net.near(zones[3][2]))
 assert.equal(r.bay,b);assert.equal(r.goal,original)
 for(const x of [-b.width,b.width])for(const z of [-b.half,b.half]){
  const p={x:b.x-b.dz*x+b.dx*z,z:b.z+b.dx*x+b.dz*z}
  assert(dist(p,r.goal)<=STOP_RADIUS)
 }
 assert(inBay(b,b))
 count++
}
assert.equal(count,zones.length)

// Verify the physical road mask for every possible directed arrival. Short
// links may require looking up another edge on the approach to the door.
const index=new Map(),cell=(x,z)=>Math.floor(x/32)+Math.floor(z/32)*2048
let links=0
for(const goal of net.nodes){
 const edges=net.streetAt(goal.x,goal.z)
 for(const e of goal.inc){
  const b=parkingBay({net,goal,route:[e],meet:0,done:0})
  assert(b,'Stallo mancante al nodo '+goal.i)
  assert(!inBay(goal,b),'Deve rimanere disponibile la zona gialla')
  assert(b.width>=.64&&b.half>=1.55)
  assert(dist(b,goal)>=3&&dist(b,goal)<=11)
  for(const u of [-b.half,b.half])for(const v of [-b.width,b.width]){
   const x=b.x+b.dx*u-b.dz*v,z=b.z+b.dz*u+b.dx*v
   assert(inBay({x,z},b)&&dist({x,z},goal)<=STOP_RADIUS)
   assert(edges.some(f=>{
    const dx=x-f.a.x,dz=z-f.a.z,s=clamp(dx*f.dx+dz*f.dz,0,f.l)
    return Math.hypot(dx-s*f.dx,dz-s*f.dz)<=f.w*.5-.35
   }),'Angolo fuori asfalto al nodo '+goal.i)
  }
  const key=cell(b.x,b.z)
  if(!index.has(key))index.set(key,[])
  index.get(key).push(b)
  links++
 }
}

// Independent check against building polygons. Clip each wall segment
// to both axes of the bay and check whether it encloses the parking sign.
function wall(b,p){
 let inside=false
 for(let i=0;i<p.length;i+=2){
  const j=(i+2)%p.length,x=p[i]-b.x,z=p[i+1]-b.z,dx=p[j]-p[i],dz=p[j+1]-p[i+1]
  if((z>0)!==(z+dz>0)&&x-z*dx/dz>0)inside=!inside
  let lo=0,hi=1
  for(const [u,s,h] of [[x*b.dx+z*b.dz,dx*b.dx+dz*b.dz,b.half],[z*b.dx-x*b.dz,dz*b.dx-dx*b.dz,b.width]]){
   if(Math.abs(s)<1e-8){if(Math.abs(u)>h+.15)hi=-1;continue}
   const a=(-h-.15-u)/s,c=(h+.15-u)/s
   lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c))
  }
  if(lo<=hi)return true
 }
 return inside
}
for(const [,,p] of map.buildings){
 const xs=p.filter((_,i)=>!(i%2)),zs=p.filter((_,i)=>i%2)
 const x1=Math.min(...xs)-5,x2=Math.max(...xs)+5,z1=Math.min(...zs)-5,z2=Math.max(...zs)+5
 for(let i=Math.floor(x1/32);i<=Math.floor(x2/32);i++)for(let j=Math.floor(z1/32);j<=Math.floor(z2/32);j++){
  for(const b of index.get(i+j*2048)||[]){
   if(b.x>=x1&&b.x<=x2&&b.z>=z1&&b.z<=z2)assert(!wall(b,p),'Stallo su una facciata')
  }
 }
}
const lane=streets({points:[[0,0],[30,0]],roads:[['Vicolo',4.3,1]],edges:[[0,1,0,0]],parking:[],
 buildings:[[1,6,[18,.2,29,.2,29,3,18,3]]]})
const opposite=parkingBay({net:lane,goal:lane.nodes[1],route:lane.nodes[0].out,meet:0,done:0})
assert(opposite.z<0,'Se il bordo destro è occupato, usare il sinistro')

// Drive all the way from departure. Aim for the far half of the blue space
// to allow the scooter to straighten after the last sharp turn. Do not stop
// for the bay on the other carriageway before the turn on Via Allende.
let parked=0
function park(zone,index,stops){
 r.random=rng(827);r.roundIndex=index;r.reset(zone,false,null,stops)
 const driver=new Driver()
 for(let i=0;i<30*300&&!r.finished&&r.done<=r.meet&&!r.encounter;i++){
  const keys=preventivo(r,driver.input(r))
  if(r.bay&&r.range<43&&r.left<43&&!r.hold){
   const b=r.bay,x=b.x-r.x,z=b.z-r.z,delta=wrap(b.dir-r.heading)
   const front=x*b.dx+z*b.dz+Math.min(2.2,b.half*.62),side=z*b.dx-x*b.dz
   if(Math.abs(delta)<.88&&front> -1.6){
    const speed=Math.min(13,Math.sqrt(Math.max(0,20*(front-.1))))
    keys.gas=r.v<speed-.05;keys.brake=r.v>speed+.1||front<.25
    keys.steer=clamp(.68*side+2*delta,-1,1)
   }else if(Math.hypot(x,z)<2.1||front<-.5&&r.range<11&&Math.abs(delta)<1.45){
    keys.gas=false;keys.brake=true
   }
  }
  r.step(1/30,keys)
 }
 assert(r.bill?.freeParking&&inBay(r),'Sosta non raggiunta '+zone+' #'+index+' nodo '+r.goal.i)
 assert.equal(r.bill.fee+r.bill.delay,0)
 assert.equal(r.done,r.meet+1)
 parked++
}
for(let zone=0;zone<zones.length;zone++)for(let i=0;i<3;i++)park(zone,i,itinerary(net,zone,0))
if(process.argv.includes('--esteso')){
 const shops=map.pizzerie.filter(q=>q[2])
 for(const [i,p] of shops.entries())park(zones.length,0,nearbyOrders(net.near(p),rng(439+i)))
 for(let zone=0;zone<zones.length;zone++)for(let i=1;i<=10;i++)park(zone,i,itinerary(net,zone,i))
}
console.log(links+' ingressi su asfalto, '+parked+' soste raggiunte, tutorial a 45/60/90 Hz, alternative e GPS OK')

const approach={x:0,z:30,heading:0,steer:0,range:30,goal:{x:0,z:0},brakingDistance:15}
assert(!brakePreview(approach).hit)
approach.brakingDistance=20
assert(brakePreview(approach).hit)
approach.job={kind:'precision',target:6}
assert(!brakePreview(approach).hit)
approach.brakingDistance=26
assert(brakePreview(approach).hit)
approach.bay={x:0,z:5,dx:0,dz:-1,half:2,width:1}
assert(brakePreview(approach).bay)
assert(!brakePreview({...approach,steer:.6}))
assert(!brakePreview({...approach,heading:Math.PI}))
assert(!brakePreview({...approach,goal:null}))
assert(!brakePreview({...approach,goal:{x:16,z:0}}))
assert(brakePreview({...approach,brakingDistance:37}).late)
assert(brakePreview(approach).ideal)
const outside=brakePreview({...approach,x:2})
assert(outside.hit&&!outside.ideal&&!outside.bay)
assert(brakePreview({...approach,bay:null}).ideal)
const split=brakePreview({...approach,brakingDistance:25,job:{kind:'precision',target:3}})
assert(split.bay&&!split.hit&&!split.ideal)
r.intro=true;r.reset(0);assert.equal(r.meet,1);assert(!r.bay)
