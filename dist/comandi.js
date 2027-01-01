// Input is sampled once per frame. The physics loop consumes the minimum
// tap duration in simulation seconds, so quick taps survive a dropped frame.
const direction=key=>key==='left'?-1:key==='right'?1:0;
const pedal=key=>key==='gas'||key==='brake';
const vertical=(touch,x,y)=>Math.abs(x-touch.x)<=(touch.y-y)*.62;
function arrow(touch,over,x){
 const next=direction(over);
 if(!touch.bounds?.width)return next||touch.steer;
 // A normal press starts at full lock. Compress only the inbound
 // ramp for a finger that landed near the seam. The opposite half
 // always uses the physical centre of the controls.
 const {left,width}=touch.bounds,mid=left+width/2;
 const span=Math.max(19,Math.min(26,width*.2));
 if(!touch.sliding){
  const sign=direction(touch.key);
  if((touch.x-x)*sign<=3)return sign;
  touch.sliding=true;touch.origin=sign
 }
 const u=(x-mid)*touch.origin;
 const start=Math.min(span,Math.max(0,Math.abs(touch.x-mid)-3));
 const end=Math.max(-3,Math.min(5,start-6));
 if(u>end)return touch.origin*Math.min(1,(u-end)/(start-end));
 return -touch.origin*Math.min(1,Math.max(0,-u-5)/(span-5))
}
function throttleSteer(touch,x,y){
 // A mostly vertical swipe should not turn the scooter. After firing
 // the boost, let the rider steer from the top of that same swipe.
 const above=touch.boosted&&touch.y-y>=17;
 const origin=above?touch.boostX:touch.x,d=x-origin;
 if(!above&&vertical(touch,x,y))return 0;
 // On a narrow phone the brake and screen edge can both be less
 // than 56 px away. Keep a dead zone even for off-centre starts.
 let travel=56;
 if(touch.bounds?.width){
  const {left,width}=touch.bounds;
  // Reflect the distances, keeping the drag direction in screen space.
  // Eight pixels remain reachable beyond either pedal on a 320 px phone.
  const offset=(origin-left-width/2)*touch.outer;
  // Bounds cover BOTH pedals, so a centre press on the throttle
  // starts about a quarter of the pair away from the midpoint.
  // Crossing onto the red pedal is safe while dragging horizontally.
  const room=touch.bounds.single?width/2+8-offset:Math.min(Math.max(width*.26,offset),width/2+8-offset);
  travel=Math.max(8,Math.min(travel,room))
 }
 const dead=Math.min(14,Math.max(8,travel*.6),travel-2);
 if(Math.abs(d)<=dead)return 0;
 return Math.sign(d)*Math.min(1,(Math.abs(d)-dead)/(travel-dead))
}
export const codes={ArrowUp:'gas',ArrowDown:'brake',ArrowLeft:'left',ArrowRight:'right',
 KeyW:'gas',KeyS:'brake',Space:'brake',KeyA:'left',KeyD:'right'};

export class Controls{
 constructor(){
  this.keys=new Map();
  this.fingers=new Map();
  this.taps=new Map();
  this.clear()
 }
 clear(){
  this.keys.clear();this.fingers.clear();this.taps.clear();this.dir=0
 }
 press(source,steer,tap=true){
  // Resolve chords on input, even if both buttons are released
  // before the next frame. A cancellation only removes its own tap.
  this.taps.delete(source);
  if(!steer)return;
  const {left,right}=this.read();
  if(left&&right){this.taps.clear();return}
  if(this.dir!==Math.sign(steer))this.taps.clear();
  this.dir=Math.sign(steer);
  if(tap)this.taps.set(source,.225)
 }
 keyDown(code){
  if(!codes[code]||this.keys.has(code))return;
  this.keys.set(code,codes[code]);this.press(code,direction(codes[code]))
 }
 keyUp(code){this.keys.delete(code)}
 down(id,key,x,y=0,bounds,leftHand=false){
  const touch={key,x,y,bounds,outer:leftHand?-1:1,steer:direction(key),boosted:false};
  this.fingers.set(id,touch);this.press(touch,touch.steer)
 }
 swipe(id,x,y,ready=true){
  const p=this.fingers.get(id);
  if(!p||p.key!=='gas')return false;
  const up=p.y-y;
  // A fresh upward movement starts at the pedal. Returning the thumb
  // re-arms a swipe without interrupting the throttle.
  if(up<17)p.boosted=false;
  if(p.boosted||p.turning||!ready)return false;
  if(up<49||!vertical(p,x,y)||this.read().brake)return false;
  p.boosted=true;p.boostX=x;return true
 }
 move(id,over,x,oneHand=false,y){
  const touch=this.fingers.get(id);
  if(!touch)return;
  // Sliding from the brake meets the inner edge of the throttle. Let
  // the thumb settle on the gas before interpreting a turn outwards.
  if(touch.key==='gas'&&touch.center!=null){
   const gap=(touch.center-touch.x)*touch.outer,step=(x-touch.x)*touch.outer;
   if(gap>0&&step>0)touch.x+=Math.min(step,gap)*touch.outer
  }
  if(direction(touch.key)){
   if(pedal(over))return;
   const steer=arrow(touch,over,x);
   if(steer===touch.steer)return;
   touch.steer=steer;
   if(steer)touch.key=steer<0?'left':'right';
   this.press(touch,steer,!touch.sliding)
  }else if(touch.bounds?.single&&touch.key==='brake'&&over!=='gas'){
   touch.steer=throttleSteer(touch,x,y)
  }else if(oneHand&&touch.key==='gas'&&y!=null&&touch.bounds?.width){
   // A thumb crossing the brake is still steering. Pull down to
   // brake in the same turn, or press the red pedal independently.
   const down=y-touch.y,room=(touch.bounds?.bottom??Infinity)-touch.y;
   touch.braking=down>=(touch.braking?5:Math.min(28,Math.max(8,room*.8)));
   touch.steer=throttleSteer(touch,x,y);
   if(!touch.boosted&&touch.steer)touch.turning=true;
   if(Math.abs(x-touch.x)<12&&Math.abs(down)<17)touch.turning=false
  }else if(pedal(over)&&over!==touch.key){
   touch.key=over;touch.x=x;touch.y=y??touch.y;touch.steer=0;touch.boosted=touch.turning=touch.braking=false;
   if(over==='gas'&&touch.bounds?.width)touch.center=touch.bounds.left+touch.bounds.width*(touch.bounds.single?.5:.5+.25*touch.outer)
  }else if(touch.key==='gas'){
   touch.steer=oneHand?throttleSteer(touch,x,y):0
  }
 }
 up(id,cancel=false){
  const touch=this.fingers.get(id);
  if(cancel&&touch)this.taps.delete(touch);
  this.fingers.delete(id)
 }
 read(){
  let left=0,right=0,gas=false,brake=false,drag=0,arrows=false;
  for(const key of this.keys.values()){
   if(key==='left')left=1;
   if(key==='right')right=1;
   if(key==='gas')gas=true;
   if(key==='brake')brake=true
  }
  for(const touch of this.fingers.values()){
   if(direction(touch.key)){
    arrows=true;
    left=Math.max(left,-touch.steer);
    right=Math.max(right,touch.steer)
   }
   if(touch.key==='gas'){gas=true;if(touch.braking)brake=true;drag=drag||touch.steer}
   if(touch.key==='brake'){brake=true;drag=drag||touch.steer}
  }
  const frame={left:left>0,right:right>0,gas:gas&&!brake,brake,drag:arrows?0:drag};
  if(arrows&&left<1&&right<1)frame.strength=Math.max(left,right);
  return frame
 }
 steering(frame,dt,ride){
  // With stabilisation disabled there is no return to the street tangent.
  // Let the player make short corrective inputs. At low speed a scooter
  // yaws much faster, so a fixed pulse oversteers in a narrow alley.
  let limit=.225;
  if(this.taps.size&&ride){
   const rate=Math.min(2.92,.98+ride.v*.25,21.8/Math.max(1,ride.v))*ride.grip;
   limit=ride.assist?Math.max(.085,.245/rate):.055
  }
  const tap=this.taps.size?this.dir:0;
  for(const [source,remaining] of this.taps){
   const left=Math.min(remaining,limit)-dt;
   if(left>0)this.taps.set(source,left);
   else this.taps.delete(source)
  }
  if(frame.left||frame.right)return (Number(frame.right)-Number(frame.left))*(frame.strength??1);
  return tap||frame.drag
 }
}

// A touch can finish on the captured brake but produce a compatibility
// click on a *new* button at the same coordinates (notably "Al piano").
// Discard that click only. A second finger can choose immediately.
export function guardPedals(root){
 let released=null
 root.addEventListener('pointerdown',e=>{
  if(e.pointerId===released?.pointerId)released=null
 },true)
 root.addEventListener('pointerup',e=>{
  released=e.target.closest?.('[data-key]')?
   {pointerId:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}:null
 },true)
 root.addEventListener('click',e=>{
  if(!released||!e.detail||e.timeStamp-released.time>800)return
  if(e.pointerId!=null?e.pointerId!==released.pointerId:
   Math.hypot(e.clientX-released.x,e.clientY-released.y)>8)return
  released=null;e.preventDefault();e.stopImmediatePropagation()
 },true)
}
