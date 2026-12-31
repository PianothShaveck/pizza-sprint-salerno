// Input is sampled once per frame. The physics loop consumes the minimum
// tap duration in simulation seconds, so quick taps survive a dropped frame.
const direction=key=>key==='left'?-1:key==='right'?1:0;
const pedal=key=>key==='gas'||key==='brake';
export const codes={ArrowUp:'gas',ArrowDown:'brake',ArrowLeft:'left',ArrowRight:'right',
 KeyW:'gas',KeyS:'brake',Space:'brake',KeyA:'left',KeyD:'right'};

export class Controls{
 constructor(){
  this.keys=new Map();
  this.fingers=new Map();
  this.clear()
 }
 clear(){
  this.keys.clear();this.fingers.clear();
  this.pulse=0;this.dir=0
 }
 press(key){
  if(direction(key)){
   this.dir=direction(key);
   this.pulse=.225
  }
 }
 keyDown(code){
  if(!codes[code]||this.keys.has(code))return;
  this.keys.set(code,codes[code]);this.press(codes[code])
 }
 keyUp(code){this.keys.delete(code)}
 down(id,key,x,y=0){
  this.press(key);
  this.fingers.set(id,{key,x,y,steer:0,boosted:false})
 }
 swipe(id,x,y,ready=true){
  const p=this.fingers.get(id);
  if(!p||p.key!=='gas')return false;
  const up=p.y-y;
  // A fresh upward movement starts at the pedal. Returning the thumb
  // re-arms a swipe without interrupting the throttle.
  if(up<17)p.boosted=false;
  if(p.boosted||!ready)return false;
  if(up<49||Math.abs(x-p.x)>up*.62)return false;
  p.boosted=true;return true
 }
 move(id,over,x,oneHand=false,y){
  const touch=this.fingers.get(id);
  if(!touch)return;
  if(direction(touch.key)){
   if(direction(over)&&touch.key!==over){
    touch.key=over;this.press(over)
   }
  }else if(pedal(over)&&over!==touch.key){
   touch.key=over;touch.x=x;touch.y=y??touch.y;touch.steer=0;touch.boosted=false
  }else if(touch.key==='gas'&&oneHand){
   // A thumb can rest off-centre. Only the displacement beyond the
   // dead zone counts, without a sudden jump at its boundary.
   const d=x-touch.x;
   touch.steer=Math.sign(d)*Math.min(1,Math.max(0,Math.abs(d)-14)/42)
  }
 }
 up(id,cancel=false){
  const touch=this.fingers.get(id);
  if(cancel&&touch&&direction(touch.key)===this.dir)this.pulse=0;
  this.fingers.delete(id)
 }
 read(){
  let left=false,right=false,gas=false,brake=false,drag=0;
  for(const key of this.keys.values()){
   if(key==='left')left=true;
   if(key==='right')right=true;
   if(key==='gas')gas=true;
   if(key==='brake')brake=true
  }
  for(const touch of this.fingers.values()){
   if(touch.key==='left')left=true;
   if(touch.key==='right')right=true;
   if(touch.key==='gas'){gas=true;drag=touch.steer}
   if(touch.key==='brake')brake=true
  }
  if(left&&right)this.pulse=0;
  return {left,right,gas:gas&&!brake,brake,drag}
 }
 steering(frame,dt,ride){
  // With stabilisation disabled there is no return to the street tangent.
  // Let the player make short corrective inputs. At low speed a scooter
  // yaws much faster, so a fixed pulse oversteers in a narrow alley.
  if(this.pulse&&ride){
   const rate=Math.min(2.92,.98+ride.v*.25,21.8/Math.max(1,ride.v))*ride.grip;
   this.pulse=Math.min(this.pulse,ride.assist?Math.max(.085,.245/rate):.055)
  }
  const tap=this.pulse>0?this.dir:0;
  this.pulse=Math.max(0,this.pulse-dt);
  if(frame.left||frame.right)return Number(frame.right)-Number(frame.left);
  return tap||frame.drag
 }
}
