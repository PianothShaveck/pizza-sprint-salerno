import assert from 'node:assert/strict'
import {Ride,streets,field,rng,wrap} from '../dist/corsa.js'
import {load} from './driver.mjs'

const net=streets(load('salerno')),nodes=net.nodes,events=[]
const r=new Ride(net,field(load('relief')),name=>events.push(name))
const road=(from,to)=>nodes[from].out.find(e=>e.b===nodes[to])
r.random=rng(257)
r.intro=false

// Start on the last metres of a real street. Keep traffic outside the
// experiment, then use only the ordinary accelerator, brake and steering.
function approach(from,to,before,v,side=0,goal=null){
  const e=road(from,to),s=e.l-before
  assert(s>=0&&Math.abs(side)<e.w/2-.35)
  r.reset(0,!goal,e.a,goal?[e.a,nodes[goal],nodes[3154],nodes[2876]]:null)
  Object.assign(r,{e,s,v,heading:e.dir,events:[],cars:[],assist:true,
    x:e.a.x+e.dx*s-e.dz*side,z:e.a.z+e.dz*s+e.dx*side})
  r.prevWorld={x:r.x,z:r.z}
  r.pose(0);r.distance();events.length=0
  return e
}

for(const hz of [30,60,90]){
  const step=steer=>r.step(1/hz,{gas:true,steer})
  // Belvedere forks by 32 degrees. At the outer edge even a rider going
  // straight passes closer to the centre line of Via Nicola Petrosino.
  for(const [speed,before,hold] of [[3,1.5,.36],[16,4.8,.5],[21,6.3,.5]]){
    for(const turn of [false,true]){
      let free
      for(const goal of [null,turn?999:4789]){
        approach(997,998,before,speed,turn?-2:speed===21?3.5:2.4,goal)
        if(goal)assert.equal(r.route.at(-1).b.i,goal)
        for(let i=0;i<1.4*hz;i++)step(turn&&i<hz*hold?1:0)
        assert.equal(r.e.b.i,turn?4789:999,'Belvedere '+speed+' m/s, '+hz+' Hz')
        assert.equal(r.crashes,0)
        const pose=[r.x,r.z,r.heading,r.v,r.odometer]
        if(!goal)free=pose
        else assert.deepEqual(pose,free,'Il GPS contrario non deve cambiare la traiettoria')
      }
    }
  }
  // Release while the handlebar is still returning across Via Pietro Sessa.
  // The chosen exit is on the other side of the oncoming lane.
  approach(2862,3152,.75,3,1.5,3153)
  for(let i=0;i<1.6*hz;i++)step(i<.4*hz?-1:0)
  assert.equal(r.e.b.i,10501,'La svolta a sinistra non si annulla al rilascio')
  assert(r.s>8&&r.crashes===0)

  // The split is only 17 degrees here. The asphalt overlaps for more
  // than the width of the street, even beyond the junction itself.
  for(const turn of [false,true]){
    approach(1114,1115,4.8,16,2)
    for(let i=0;i<1.2*hz;i++)step(turn&&i<.3*hz?1:0)
    assert.equal(r.e.b.i,turn?19906:1116,'Via degli Eucalipti o Viale delle Rose')
  }

  // Stopping just before the guided turn still leaves both ways out.
  for(const steer of [-1,0,1]){
    const e=approach(148,149,5,6)
    for(let i=0;i<1.6*hz&&(!r.boundary||r.boundary.m>2.2);i++)step(0)
    for(let i=0;i<.7*hz;i++)r.step(1/hz,{brake:true})
    assert(r.v===0&&r.boundary?.m<2,'Frenata in fondo a Via Cernicchiara')
    if(!steer)assert(r.reverse())
    else {
      for(let i=0;i<3*hz&&Math.abs(wrap(r.heading-e.dir))<2.85;i++)step(steer)
      assert(wrap(r.heading-e.dir)*steer>2.8)
    }
    for(let i=0;i<1.6*hz;i++)step(0)
    assert(r.e===e.rev&&r.s>8,'Uscita dal vicolo a '+hz+' Hz')
    assert.equal(r.crashes,0,'Nessun urto durante il rientro')
  }
}

// Start tapping as the automatic turn begins. Add the signed yaw of
// each tick because a full left turn crosses the +/- pi wrap.
const alley=approach(2818,2819,5,6)
let rotation=0
for(let i=0;i<300;i++){
  const before=r.heading
  r.step(1/60,{gas:true,steer:i>=42&&(i-42)%60<13?-1:0})
  rotation+=wrap(r.heading-before)
}
assert(rotation< -2.85&&r.e===alley.rev&&r.s>8&&!r.crashes)

// At a junction the first turn starts here. Do not send the player on
// a circuit of the block, or request a U-turn down an unused approach.
for(const [start,to] of [[11018,11019],[3152,20284]]){
  r.reset(0,true,nodes[start])
  const branch=road(start,to),before=[r.x,r.z,r.heading,r.v]
  r.via(nodes[to])
  assert.deepEqual([r.x,r.z,r.heading,r.v],before)
  assert(Math.abs(r.left-branch.l)<.01)
  assert.equal(r.instr.m,0)
  assert(Math.abs(wrap(r.instr.angle-branch.dir+r.heading))<.01)
  const steer=Math.sign(r.instr.angle)
  for(let i=0;i<100;i++){
    const turn=Math.abs(wrap(branch.dir-r.heading))>.67
    r.step(1/60,{gas:true,steer:turn?steer:0})
  }
  assert(r.e===branch&&r.s>8&&r.crashes===0)
}

const close=approach(21226,21227,13,0)
r.via(close.b)
r.step(1/60)
assert(!r.waypoint&&!events.includes('via'),'Una tappa già nel raggio non genera un falso arrivo')

const oneWay=approach(21226,21227,80,0)
r.via(oneWay.b)
assert(r.reverse()&&r.wrong)
assert.equal(r.instr.angle,Math.PI)
assert(r.reverse()&&!r.wrong)
assert.equal(r.instr,null)
for(let i=0;i<5*60;i++)r.step(1/60,{gas:true})
assert.equal(r.waypoint,null)
assert.equal(events.filter(name=>name==='via').length,1)
assert.equal(r.time,Infinity)
console.log('Bivi a 3, 16 e 21 m/s, GPS contrario, fondi ciechi, inversioni e tappe a 3 frequenze OK')
