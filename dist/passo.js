// Integrate only whole physics ticks. Fractional time is carried across
// render frames. The outer loop caps elapsed time and excludes pauses.
export class PhysicsClock{
 constructor(){this.step=1/60;this.reset()}
 reset(){this.fraction=0}
 advance(seconds){
  this.fraction+=seconds*60
  const ticks=Math.floor(this.fraction+1e-9)
  this.fraction-=ticks
  return ticks
 }
}
