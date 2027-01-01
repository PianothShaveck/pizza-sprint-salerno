import assert from 'node:assert/strict'
import {Controls,guardPedals} from '../dist/comandi.js'
import {Ride,rng,field,streets,wrap} from '../dist/corsa.js'
import {load} from './driver.mjs'
const pad=new Controls();
const turn=()=>pad.steering(pad.read(),.02);
pad.down(1,'gas',346);
pad.move(1,null,400);
assert.equal(turn(),0);
pad.down(2,'left',48);
pad.move(1,null,400,true);
assert.equal(turn(),-1);
pad.move(1,'brake',286,true);
assert.equal(turn(),-1);
assert(pad.read().brake&&!pad.read().gas);
pad.move(2,'right',110);
assert.equal(turn(),1);
pad.up(2,true);
assert.equal(turn(),0);
pad.move(1,'gas',344,true);
assert(pad.read().gas&&!pad.read().brake);
pad.move(1,null,358,true);assert.equal(turn(),0);
pad.move(1,null,359,true);assert(turn()>0&&turn()<.03);
pad.move(1,null,405,true);assert.equal(turn(),1);
pad.keyDown('KeyA');assert.equal(turn(),-1);
pad.keyDown('KeyD');assert.equal(turn(),0);
pad.clear();assert.deepEqual(pad.read(),{left:false,right:false,gas:false,brake:false,drag:0});
pad.keyDown('KeyW');pad.keyDown('ArrowUp');pad.keyUp('KeyW');assert(pad.read().gas);
pad.keyDown('Space');assert(pad.read().brake&&!pad.read().gas);
pad.keyUp('Space');assert(pad.read().gas);
pad.down(1,'left',50);pad.up(1);assert.equal(turn(),-1);
pad.steering(pad.read(),.23);assert.equal(turn(),0);
function pulse(v,assist){
 pad.clear();pad.down(2,'left',50);pad.up(2);
 let duration=0;
 while(pad.steering(pad.read(),.005,{v,assist,grip:1})<0)duration+=.005;
 return duration
}
assert(pulse(21,true)>.22&&pulse(8,true)<.1);
assert(pulse(8,false)<.061);
console.log('Due pollici, scorrimento pedali, sterzo opzionale, tocco breve, annullamento e tastiera OK')
pad.down(2,'gas',340,735);
assert(!pad.swipe(2,340,716));
assert(!pad.swipe(2,286,680));
assert(pad.swipe(2,335,681));
assert(!pad.swipe(2,335,679));
pad.up(2);assert(!pad.swipe(2,335,600));

pad.clear();
pad.down(8,'gas',300,735);
assert(!pad.swipe(8,300,667,false));
assert(pad.swipe(8,300,663,true));
assert(!pad.swipe(8,300,659,true));
assert(!pad.swipe(8,300,735,true));
assert(pad.swipe(8,300,650,true));
pad.move(8,'brake',230,false,731);
pad.move(8,'gas',300,false,671);
assert(!pad.swipe(8,300,666,true));
assert(pad.swipe(8,300,618,true));
pad.up(8);
console.log('Nuovo swipe dopo carica, ritorno sul pedale o frenata OK');

// Two opposite inputs can arrive and disappear between animation frames.
for(const sample of [false,true]){
 pad.clear();
 pad.keyDown('KeyA');pad.keyDown('ArrowRight');
 if(sample)assert.equal(turn(),0);
 pad.keyUp('ArrowRight');assert.equal(turn(),-1);
 pad.keyUp('KeyA');assert.equal(turn(),0);
 pad.down(1,'right',100);pad.down(2,'left',40);
 if(sample)assert.equal(turn(),0);
 pad.up(2);pad.up(1);assert.equal(turn(),0);
 pad.down(3,'left',40);pad.keyDown('KeyD');
 if(sample)assert.equal(turn(),0);
 pad.up(3,true);assert.equal(turn(),1);
 pad.keyUp('KeyD');assert.equal(turn(),0)
}
for(const cancelled of [1,2]){
 pad.clear();
 pad.down(1,'left',30);pad.down(2,'left',45);
 pad.up(3-cancelled);pad.up(3-cancelled,true); // lostpointercapture after pointerup
 pad.up(cancelled,true);assert.equal(turn(),-1);
 pad.keyDown('KeyD');pad.keyUp('KeyD');assert.equal(turn(),1)
}
console.log('Pressioni opposte, tastiera e annullamento indipendente OK');

// 320 x 568 CSS pixels. Both steering limits must be reachable between
// the brake pedal (right edge 255) and the edge of the screen.
const pedals={left:211,width:94},arrows={left:15,width:95.6};
pad.clear();pad.down(1,'gas',283,490,pedals);
pad.move(1,null,257,true,490);assert.equal(turn(),-1);
pad.move(1,'gas',269,true,490);assert.equal(turn(),0);
pad.move(1,'gas',299,true,490);assert(turn()>0&&turn()<.2);
pad.move(1,null,316,true,490);assert.equal(turn(),1);
pad.down(2,'gas',274,501,pedals);assert.equal(turn(),1);
pad.move(2,'brake',232,true,530);
assert(pad.read().brake&&!pad.read().gas);
assert(!pad.swipe(1,283,415));pad.up(2,true);
pad.keyDown('Space');assert(!pad.swipe(1,283,415));pad.keyUp('Space');
pad.move(1,null,303,true,420);
assert(!pad.swipe(1,303,420),'Una sterzata già iniziata non arma il turbo');
pad.move(1,'gas',283,true,490);pad.move(1,null,303,true,420);
assert(pad.swipe(1,303,420));assert.equal(turn(),0);
pad.move(1,null,279,true,420);assert(turn()<0);
pad.move(1,'gas',283,true,490);assert(!pad.swipe(1,283,490));assert.equal(turn(),0);
pad.move(1,'brake',228,true,490);assert(pad.read().gas&&turn()===-1);
pad.move(1,'brake',228,true,519);assert(!pad.read().gas&&pad.read().brake&&turn()===-1);
pad.move(1,'gas',262,true,490);assert(pad.read().gas&&turn()<0);
pad.move(1,'gas',283,true,490);assert.equal(turn(),0);
pad.move(1,null,316,true,490);assert.equal(turn(),1);
pad.up(1);pad.down(1,'gas',303,490,pedals);
pad.move(1,null,311,true,490);assert.equal(turn(),0);
pad.move(1,null,317,true,490);assert.equal(turn(),1);
console.log('Sterzo a una mano su schermo stretto, turbo e freno simultanei OK');

// Full pressure at rest, proportional steering when sliding inwards.
// The throttle thumb cannot override a deliberate return to centre.
for(const width of [arrows.width,126,169]){
 const bounds={left:15,width},mid=15+width/2;
 pad.clear();pad.down(1,'gas',283,490,pedals);
 pad.move(1,null,316,true,490);assert.equal(turn(),1);
 pad.down(2,'left',mid-width*.28,490,bounds);
 pad.move(2,'left',mid-width*.28+3);assert.equal(turn(),-1);
 pad.move(2,null,mid);assert.equal(turn(),0);
 let previous=-1;
 for(let d=-30;d<=30;d++){
  pad.move(2,Math.abs(d)<5?null:d<0?'left':'right',mid+d);
  const steer=turn();
  assert(steer>=previous&&steer<=1);
  if(d===-10)assert(steer<0&&steer>-.5);
  if(d===10)assert(steer>0&&steer<.5);
  previous=steer
 }
 assert.equal(previous,1);
 pad.move(2,'left',mid-30);assert.equal(turn(),-1);
 pad.move(2,'right',mid+30);assert.equal(turn(),1);
 pad.move(2,'left',mid-25);pad.move(2,null,mid);assert.equal(turn(),0);
 pad.up(2);assert.equal(turn(),1);
 pad.up(1);assert.equal(turn(),0)
}
for(const start of [50,57,59]){
 pad.clear();pad.down(1,'left',start,490,arrows);
 let last=turn();
 for(let d=1;d<53;d++){
  pad.move(1,null,start+d);
  const x=turn();assert(x>=last&&x-last<.27,'Salto al pixel '+d);
  if(d<=3)assert.equal(x,-1);
  if(start+d>=68)assert(x>=0);
  if(start+d>=82)assert.equal(x,1);
  last=x
 }
 assert.equal(last,1);pad.up(1);assert.equal(turn(),0,'Nessun impulso al rilascio dopo lo scorrimento')
}
pad.down(1,'left',37,490,arrows);pad.move(1,null,63);
assert.equal(turn(),0);
pad.keyDown('KeyD');pad.keyUp('KeyD');assert.equal(turn(),1);
pad.clear();pad.down(1,'left',37,490,arrows);
for(let i=0;i<30;i++)assert.equal(turn(),-1);
pad.move(1,'left',45);assert(turn()>-1);
pad.move(1,'left',41);assert.equal(turn(),-1);
pad.up(1);assert.equal(turn(),0);
for(const side of [1,-1]){
 const mid=62.8
 pad.clear();pad.down(1,side<0?'left':'right',mid+4*side,490,arrows)
 pad.move(1,null,mid-12*side)
 assert(turn()*side<0,'Il tasto opposto non può mantenere la direzione iniziale')
 pad.move(1,null,mid-20*side);assert.equal(turn(),-side)
}
pad.clear();pad.down(1,'gas',282,552,{...pedals,bottom:558})
pad.move(1,'brake',232,true,552);assert.equal(turn(),-1)
pad.down(2,'right',84,490,arrows);pad.move(1,'brake',231,true,553)
assert(pad.read().gas&&!pad.read().brake);assert.equal(turn(),1)
pad.up(2,true);assert.equal(turn(),-1)
pad.move(1,'brake',231,true,560);assert(pad.read().brake&&!pad.read().gas)
pad.move(1,'brake',231,true,555);assert(pad.read().gas&&!pad.read().brake)
pad.clear()
// Reset on blur, visibility change, or opening a menu. Late events for
// the previous touches must neither restart the scooter nor replay taps.
pad.down(1,'gas',283,490,pedals);pad.move(1,null,316,true,490);
pad.keyDown('KeyW');pad.keyDown('KeyA');pad.down(2,'left',37,490,arrows);
pad.clear();pad.move(1,'brake',230,true,490);
pad.up(2,true);pad.keyUp('KeyA');assert(!pad.swipe(1,283,426));
assert.deepEqual(pad.read(),new Controls().read());assert.equal(turn(),0);
console.log('Modulazione, centro e inversione immediata su tre larghezze, reset OK');

// Compare the actual trajectories at the first obstacle on Lungomare.
const ride=new Ride(streets(load('salerno')),field(load('relief')));
function trajectory(hz,action){
 ride.random=rng(584);ride.reset(0);
 pad.clear();pad.down(1,'gas',283,490,pedals);
 let start,heading,angle;
 for(let i=0;i<8*hz&&ride.odometer<82;i++){
  if(start===undefined&&ride.odometer>=55){
   start=i;heading=ride.heading;
   if(action==='key'){pad.keyDown('KeyA');pad.keyUp('KeyA')}
   else{
    pad.down(2,'left',37,490,arrows);
    if(action==='tap')pad.up(2);
    if(action==='trim')pad.move(2,'left',52)
   }
  }
  if(i-start===Math.ceil(.32*hz)){
   angle=wrap(heading-ride.heading);pad.up(2)
  }
  const input=pad.read();
  ride.step(1/hz,{...input,steer:pad.steering(input,1/hz,ride)})
 }
 assert(ride.odometer>=82&&ride.dodges===1&&!ride.crashes,action+' @ '+hz);
 return {angle,x:ride.x,z:ride.z}
}
for(const hz of [45,60,90]){
 assert.deepEqual(trajectory(hz,'tap'),trajectory(hz,'key'));
 const trim=trajectory(hz,'trim'),hold=trajectory(hz,'hold');
 assert(trim.angle>.05&&hold.angle>trim.angle*2)
}
console.log('Lungomare, 12 schivate con sterzo modulato, tocco, tastiera o pressione prolungata OK');

{
 const listeners={}
 guardPedals({addEventListener(tag,fn){listeners[tag]=fn}})
 const ev={pointerId:8,target:{closest:()=>true},timeStamp:123,clientX:229,clientY:510,detail:1}
 let stopped=0
 const click={...ev,preventDefault(){},stopImmediatePropagation(){stopped++}}
 listeners.pointerup(ev)
 listeners.click({...click,detail:0})
 listeners.click({...click,pointerId:9})
 assert.equal(stopped,0)
 listeners.click(click)
 assert.equal(stopped,1)
 listeners.pointerup(ev)
 listeners.pointerdown(ev)
 listeners.click(click)
 assert.equal(stopped,1)
 listeners.pointerup(ev)
 listeners.click({...click,pointerId:undefined})
 assert.equal(stopped,2)
}

for(const mirror of [false,true]){
 for(const offset of [2,10,19,30,42]){
  pad.clear()
  const x=mirror?15+offset:305-offset
  pad.down(1,'gas',x,490,mirror?arrows:pedals,mirror)
  for(const delta of [3,8,11,15,20,25]){
   pad.move(1,null,x-delta,true,490);const left=turn()
   pad.move(1,null,x+delta,true,490);assert.equal(left+turn(),0)
  }
 }
}

// Centre and inner half of the gas pedal. A single CSS pixel should
// not jump more than 10% of the steering range, on either hand.
for(const mirror of [false,true])for(const width of [94,115,137]){
 const bounds={left:10,width},side=mirror?-1:1
 for(const offset of [.08,.17,.26]){
  const x=bounds.left+width*(.5+side*offset)
  pad.clear();pad.down(1,'gas',x,490,bounds,mirror)
  let last=0
  for(let dx=0;dx<=Math.ceil(width*.27);dx++){
   pad.move(1,null,x+side*dx,true,490)
   const steer=turn()*side
   assert(steer>=last&&steer-last<=.1)
   last=steer
  }
  assert.equal(last,1)
 }
}


// On the combined pad there is no seam between steering buttons.
// Test both hands, a drag through the brake strip, then a direct stop.
for(const left of [true,false])for(const w of [104,140]){
 const single=new Controls(),x=left?12:235
 const bounds={single:true,left:x,width:w,bottom:189}
 single.down(1,'gas',x+w/2,80,bounds,left)
 for(const dir of [-1,1]){
  single.move(1,null,x+w/2+dir*56,true,82)
  assert.equal(single.read().drag,dir)
  single.move(1,'brake',x+w/2+dir*39,true,142)
  assert(single.read().brake&&!single.read().gas&&single.read().drag*dir>.3)
  single.move(1,'gas',x+w/2,true,80)
  assert(single.read().gas&&!single.read().brake&&!single.read().drag)
 }
 single.up(1,true)
 single.down(1,'brake',x+w/2,158,bounds,left)
 single.move(1,'brake',x+w/2+31,true,154)
 assert(single.read().brake&&!single.read().gas&&single.read().drag>0)
 single.move(1,'gas',x+w/2,true,88)
 assert(single.read().gas&&!single.read().brake&&!single.read().drag)
 single.up(1)
}
