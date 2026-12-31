import assert from 'node:assert/strict'
import {Ride,streets,field,rng} from '../dist/corsa.js'
import {Controls} from '../dist/comandi.js'
import {load} from './driver.mjs'

const net=streets(load('salerno')),ground=field(load('relief')),events=[]
const r=new Ride(net,ground,(name,value)=>{if(name==='collect')events.push(value)})
r.intro=false

// Real Torrione starts. Hold the throttle, line up with one press and
// respond to the indicated side with one tap after a 300 ms reaction.
for(const hz of [30,45,60,90])for(const [seed,at,hold,side] of [
  [839,11,.25,1],[834,90,.2,-1],[828,120,.2,-1]
]){
  r.random=rng(seed);r.reset(2);events.length=0
  const c=new Controls(),dt=1/hz
  c.down(1,'gas',0)
  let pressed,ready,pulled
  for(let i=0;i<hz*15&&!r.passes&&!r.crashes;i++){
    if(!pressed&&r.odometer>=at){c.down(2,side>0?'left':'right',0);pressed=r.seconds}
    if(pressed&&r.seconds-pressed>=hold)c.up(2)
    if(!ready&&r.draftSide){
      assert.equal(r.draft,1)
      assert.equal(r.draftSide,side)
      assert(r.draftGap/(r.v-r.draftCar.speed)>.79)
      assert.equal(r.drafts,0,'Seguire un mezzo non paga')
      ready=r.seconds
    }
    if(!pulled&&r.seconds-ready>=.3){
      c.down(3,side>0?'right':'left',0);c.up(3);pulled=true
    }
    const input=c.read()
    r.step(dt,{...input,steer:c.steering(input,dt,r)})
  }
  assert(pulled&&r.crashes===0&&r.passes===1&&r.drafts===1,seed+' a '+hz+' Hz')
  assert.deepEqual(events.filter(q=>q.kind==='pass').map(q=>[q.drafted,q.amount]),[[true,90]])
}

// A 150 m one-way road on Lungomare Marconi allows repeatable relative
// speeds without altering the controls, collision detection or clocks.
const e=net.nodes[21226].out.find(q=>q.b.i===21227)
const position=(s,lane=1.56)=>({s,lane,e,x:e.a.x+e.dx*s-e.dz*lane,z:e.a.z+e.dz*s+e.dx*lane,dir:e.dir})
function fixture(){
  r.random=rng(14);r.reset(2,false,null,[e.a,e.b,e.b,e.b]);events.length=0
  Object.assign(r,position(5),{v:21,charge:0,heading:e.dir,events:[],cars:[],cell:null})
  r.pose(0);r.distance();r.prevWorld={x:r.x,z:r.z}
}
function vehicle(s,v=7){
  const c={...position(s),speed:v,v,homeLane:1,width:.85,length:1.9,type:'auto',
    id:++r.vehicleId,straight:true,indicator:0,lean:0}
  r.cars.push(c);r.planTraffic(c)
  return c
}

fixture()
const first=vehicle(37),second=vehicle(65)
let ready
for(let i=0;i<320&&r.passes<2;i++){
  if(!ready&&r.draftSide)ready=r.seconds
  const t=r.seconds-ready
  r.step(1/60,{gas:true,steer:t>=.3&&t<.6?-1:0})
  assert.equal(first.speed,7,'Nessuna frenata fantasma quando il fattorino si allontana')
}
assert(first.spent&&second.spent)
assert.equal(r.crashes,0)
assert.equal(r.passes,2)
assert.equal(r.drafts,1)
assert.equal(r.chain,2)
assert.equal(r.bag,130)
assert.equal(r.charge,1)
assert.deepEqual(events.map(q=>[q.drafted,q.amount]),[[true,90],[false,40]])
for(let i=20;i>=-10;i--)r.precision(first,'pass',i,1.3,1.19,2.76,1/60)
assert.equal(r.bag,130)

// A pothole in the passing lane is still behind the other car. Waiting
// until it is clear should leave enough room for a deliberate manoeuvre.
fixture()
vehicle(37)
r.events.push({...position(26,-1.3),kind:'buca'})
let hidden=false,clear=false
for(let i=0;i<77;i++){
  r.step(1/60,{gas:true})
  if(r.draft===1&&r.s<26){assert.equal(r.draftSide,0);hidden=true}
  if(r.draftSide){assert(r.s>27.4);clear=true}
}
assert(hidden&&clear)
assert.equal(r.bag,0)
assert(r.charge<.07)
for(let i=0;i<80&&!r.crashes;i++)r.step(1/60,{gas:true})
assert.equal(r.crashes,1)
assert.equal(r.drafts,0)
assert.equal(r.passes,0)

fixture()
vehicle(37,0)
for(let i=0;i<145;i++){
  r.step(1/60,{gas:true,steer:i>=12&&i<32?-1:0})
  assert.equal(r.draft,0)
}
assert.equal(r.crashes,0)
assert.equal(r.passes,0,'Nessun sorpasso a pagamento sulla coda ferma')

// Only riding against a one-way restriction for two seconds breaks the
// streak. Turning around restores scoring with no fee, forced stop or hit.
fixture()
Object.assign(r,position(90),{heading:e.dir+Math.PI,v:5})
r.prevWorld={x:r.x,z:r.z}
r.credit('curve')
for(let i=0;i<119;i++)r.step(1/60,{gas:true})
assert(r.wrong&&!r.blockedCredits&&r.chain===1)
r.step(1/60,{gas:true})
assert(r.blockedCredits&&r.v>10&&r.chain===0)
const before=[r.bag,r.charge,r.bestChain,r.damage,r.dodges,events.length]
r.credit('dodge',true)
assert.deepEqual([r.bag,r.charge,r.bestChain,r.damage,r.dodges,events.length],before)
for(let i=0;i<120&&r.v>0;i++)r.step(1/60,{brake:true})
assert(r.reverse())
r.step(1/60,{gas:true})
assert(!r.wrong&&!r.blockedCredits&&r.against===0)
r.credit('curve')
assert.equal(r.chain,1)
assert.equal(r.crashes,0)

fixture()
for(let i=0;i<8;i++)r.credit('curve')
assert.deepEqual(events.map(q=>q.amount),[15,20,30,40,55,70,85,85])
console.log('Scia con due tocchi a 4 frequenze, sorpasso doppio, via libera, contromano e limite serie OK')
