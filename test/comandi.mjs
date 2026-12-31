import assert from 'node:assert/strict'
import {Controls} from '../dist/comandi.js'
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
