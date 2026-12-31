import assert from 'node:assert/strict'
import {Controls} from '../dist/comandi.js'

// Width, edge inset, pedal width, gap, pedal height. Include the small
// portrait layout, a safe area in landscape and both button sizes.
const layouts=[
 [320,9,48,10,89],[320,9,54,8,108],[390,15,65,8,108],
 [568,15,73.6,8,93],[844,47,86,8,104],[1024,15,92,8,132]
]
for(const [screen,edge,w,gap,height] of layouts)for(const leftHand of [false,true]){
 const pad=new Controls(),outer=leftHand?-1:1,width=2*w+gap
 const pedals={left:leftHand?edge:screen-edge-width,width,bottom:400}
 const arrows={left:leftHand?screen-edge-width:edge,width}
 const mid=pedals.left+width/2,gas=mid+outer*(w+gap)/2,brake=2*mid-gas,y=400-height/2
 const outside=leftHand?1:screen-1
 const down=(key,x)=>pad.down(1,key,x,y,pedals,leftHand)
 const move=(x,z=y,over=null)=>pad.move(1,over,x,true,z)
 const steer=()=>pad.steering(pad.read(),.02)

 // Either edge of the throttle can be used without releasing it. Both
 // left and right drags must still follow the physical screen direction.
 for(const end of [outside,mid]){
  down('gas',gas)
  let last=0
  for(let i=0;i<=30;i++){
   const x=gas+(end-gas)*i/30
   move(x)
   const value=steer()*Math.sign(end-gas)
   assert(value>=last-1e-8&&value<=1&&pad.read().gas)
   if(Math.abs(x-gas)<9)assert(value===0)
   last=value
  }
  assert(Math.abs(last-1)<1e-8)
  move(end,y+30)
  assert(pad.read().brake&&!pad.read().gas)
  move(gas)
  assert(steer()===0&&pad.read().gas)
  pad.up(1)
 }
 down('gas',outside-outer*9)
 move(outside)
 assert.equal(steer(),outer,'Sterzo raggiungibile anche dal bordo del vetro')
 pad.up(1)

 // Crossing the red pedal while steering does not start a turbo.
 // A fresh upward swipe permits a new turn from the top of the gesture.
 down('gas',gas)
 move(brake,y,'brake')
 assert(pad.read().gas&&steer()===-outer)
 move(gas,y-64)
 assert(!pad.swipe(1,gas,y-64))
 move(gas);move(gas,y-64)
 assert(pad.swipe(1,gas,y-64)&&steer()===0)
 assert(!pad.swipe(1,gas,y-66))
 move(outside,y-64)
 assert.equal(steer(),outer)

 // The arrows retain their physical order, and take priority over gas
 // steering until the second contact is released.
 const center=arrows.left+width/2
 pad.down(2,'left',center-30,y,arrows,leftHand)
 assert.equal(steer(),-1)
 pad.move(2,null,center,true,y)
 assert(steer()===0)
 pad.move(2,'right',center+30,true,y)
 assert.equal(steer(),1)
 pad.up(2,true)
 assert.equal(steer(),outer)
 pad.up(1)

 // Start on the brake, slide across the seam, then settle on the gas.
 // This inward-to-outward movement must not create an accidental turn.
 down('brake',brake)
 move(mid+outer*(gap/2+2),y,'gas')
 move(gas,y,'gas')
 assert(pad.read().gas&&steer()===0)
 move(outside)
 assert.equal(steer(),outer)
 pad.up(1)

 // With two thumbs the same lateral motion just changes pedals.
 down('gas',gas)
 pad.move(1,'brake',brake,false,y)
 assert(!pad.read().gas&&pad.read().brake&&steer()===0)
 pad.move(1,'gas',gas,false,y)
 assert(pad.read().gas&&!pad.read().brake&&steer()===0)
 pad.clear()
}
console.log('Gas a sinistra e a destra, frecce, freno, turbo e tasti grandi su sei disposizioni OK')
