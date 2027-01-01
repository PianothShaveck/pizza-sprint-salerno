import {Ride,streets,field,zones,rng,dist,wrap} from '../dist/corsa.js'
import {load,drive,Driver} from './driver.mjs'
import {inBay} from '../dist/sosta.js'
import assert from 'node:assert/strict'
const net=streets(load('salerno')),y=field(load('relief'))
Math.random=rng(144)
const events=[],r=new Ride(net,y,(k,payload)=>events.push({k,payload,blue:k==='drop'&&inBay(r)}))
const count=kind=>events.filter(e=>e.k===kind).length
let bonus=0,passes=0,crashes=0

for(const manual of [true,false]){
  let attended=0,walked=0
  for(let i=0;i<zones.length;i++){
    events.length=0
    r.reset(i)
    r.assist=!manual
    const completed=drive(r,{parking(ride){
      const {money,time,done,encounter:{wait,fee}}=ride
      assert(ride.bay&&!inBay(ride)&&ride.meet===done)
      attended++
      ride.step(1,{gas:true})
      assert.equal(ride.time,time)
      assert.equal(ride.money,money)
      assert.equal(ride.done,done)
      // A roadside repair can leave less time than the walk requires.
      // Pressing a disabled option must neither charge nor dismiss it.
      const pay=manual||time<=wait
      if(!manual&&pay){
        assert.equal(ride.encounter.walk,null)
        assert(!ride.resolveParking(false))
        assert.equal(ride.time,time)
        assert.equal(ride.money,money)
        assert.equal(ride.done,done)
      }
      assert(ride.resolveParking(pay))
      assert(!ride.resolveParking(pay))
      assert.equal(ride.bill.fee,pay?fee:0)
      assert.equal(ride.time,pay?time:time-wait)
      if(!pay)walked++
    }})
    assert(completed,zones[i][0]+' consegne '+r.done+' di 3')
    assert.equal(count('drop'),3)
    assert.equal(count('next'),2)
    assert.equal(events.at(-1).k,'finish')
    const drops=events.filter(e=>e.k==='drop')
    const receipts=drops.map(e=>e.payload)
    const stop=drops[r.meet]
    assert.equal(count('parking'),stop.blue?0:1)
    assert.equal(!!stop.payload.freeParking,stop.blue)
    if(stop.blue)assert.equal(stop.payload.fee+stop.payload.delay,0)
    assert(drops.every((e,j)=>j===r.meet||!e.blue&&!e.payload.freeParking))
    assert.equal(r.money,receipts.reduce((sum,b)=>sum+b.net,0))
    assert.equal(r.money,r.fares+r.tips+r.bonus-r.fees)
    const awarded=events.filter(e=>e.k==='collect').reduce((sum,e)=>sum+e.payload.amount,0)
    const lost=events.reduce((sum,e)=>sum+(e.payload?.lossCents||0),0)
    assert.equal(r.bonus,awarded-lost)
    assert.equal(r.pending,0)
    assert(r.money>0&&r.stars>0)
    bonus+=r.bonus;passes+=r.passes;crashes+=r.crashes
  }
  if(!manual)assert(walked>0,'Almeno una consegna a piedi')
  assert(attended>0,manual?'Almeno un pagamento':'Almeno una consegna a piedi')
}
assert(bonus>0&&passes>0&&crashes>0)

// Leave Lungomare Guglielmo Marconi, steer through Via Giuseppe Scola
// and rejoin two links later. The detour is known to the controls only.
// The game must detect all three side streets and recalculate on its own.
for(const assist of [true,false]){
  Math.random=rng(257)
  r.reset(zones.findIndex(z=>z[0]==='Pastena'))
  r.assist=assist
  const {route,goal}=r,driver=new Driver()
  const turn=e=>e.r[0]==='Via Giuseppe Scola'
  const i=route.findIndex(e=>e.b.out.some(turn))
  assert(i>=0)
  const first=route[i].b.out.find(turn),rejoin=route[i+2].b
  const second=first.b.out.find(e=>e.b.out.some(f=>f.b===rejoin))
  const third=second.b.out.find(e=>e.b===rejoin)
  const detour=[first,second,third],visited=[]
  assert(!route.includes(first))
  driver.start(r,[...route.slice(0,i+1),...detour,...route.slice(i+3)])
  for(let f=0;f<900;f++){
    r.step(1/30,driver.input(r))
    if(detour.includes(r.e)&&!visited.includes(r.e)){
      visited.push(r.e)
      assert(r.route[0]===r.e,'No immediate U-turn on a short, legal diversion')
      assert.equal(r.route.at(-1).b.i,goal.i)
      assert(!r.route.some((e,i)=>i>0&&e.rev===r.route[i-1]))
    }
    if(r.e===route[i+3])break
  }
  assert.deepEqual(visited.map(e=>e.b.i),detour.map(e=>e.b.i))
  assert(r.e===route[i+3]&&r.goal===goal&&!r.waypoint)
  assert(drive(r))
}

// A waypoint changes only the directions. Let the timer expire on its own.
r.reset(0)
const {time,initial,goal}=r,via=net.near(zones[1][2])
r.via(via)
assert.equal(r.waypoint,via)
assert(r.route.some(e=>e.b===via))
assert.equal(r.goal,goal)
assert.equal(r.initial,initial)
assert.equal(r.time,time)
r.via(null)
assert.equal(r.waypoint,null)
assert.equal(r.goal,goal)
r.step(.03,{gas:true})
for(let i=0;i<(time+1)*30&&!r.finished;i++)r.step(1/30,{brake:true})
assert.equal(events.at(-1).k,'timeout')
assert.equal(r.done,0)

// Same straight, same speed and opposite steering. Neither trajectory is
// fixed by GPS, even above 45 km/h. Moving scooters cannot reverse in place.
function steering(input) {
  Math.random=rng(11)
  r.reset(0)
  for(let i=0;i<68;i++)r.step(1/30,{gas:true})
  assert(r.v*3.6>45)
  assert(!r.reverse())
  for(let i=0;i<7;i++)r.step(1/30,{gas:true,steer:input})
  return {x:r.x,z:r.z,heading:r.heading}
}
const left=steering(-1),right=steering(1)
assert(wrap(right.heading-left.heading)>.15&&dist(left,right)>.3)

// Free ride includes a standing U-turn and a boost. No navigation or timer.
const p=net.nodes.find(n=>n.out[0].rev&&!n.out.some(e=>e.r[3]))
r.reset(0,true,p)
const heading=r.heading
assert(r.reverse())
assert(Math.abs(wrap(r.heading-heading))>3.14)
assert(r.turbo())
assert(!r.turbo())
for(let i=0;i<7200;i++){
  r.step(1/30,{gas:true,steer:Math.sin(i*.085)*.63})
  assert(Number.isFinite(r.x+r.y+r.z+r.v))
  assert(!r.finished)
}
assert.equal(r.time,Infinity)
assert.equal(r.done,0)
assert(r.odometer>100)
console.log(zones.length*2,'turni,',zones.length*6,'consegne,',passes,'sorpassi,',crashes,'urti')
console.log('Altri 2 turni completati con deviazione volontaria da via Giuseppe Scola, con e senza assistenza')
console.log('Pagamento e attesa, tappa GPS, tempo scaduto, sterzo libero, inversione, turbo e guida libera OK')
