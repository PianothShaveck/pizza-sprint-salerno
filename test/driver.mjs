// Test driver only. Read the street centreline at departure from each stop,
// then follow it with the same steering, accelerator and brake as the game.
// No edits to the scooter, collision state, traffic, clock or route.
import {clamp,wrap} from '../dist/corsa.js'
import {readFileSync} from 'node:fs'

export const load=name=>JSON.parse(readFileSync(new URL('../dist/'+name+'.json',import.meta.url)))
export class Driver {
  constructor(cruise=17.5){this.goal=null;this.cruise=cruise;this.autoRepair=true}
  start(r,route=r.route) {
    this.goal=r.goal
    let pos=route[0]===r.e?-r.s:r.s-r.e.l
    this.path=route.map(e=>{
      const start=pos
      pos+=e.l
      return {e,start,end:pos}
    })
    this.index=0
    this.turns=[]
    for(let i=1;i<this.path.length;i++){
      const {e,start}=this.path[i]
      const angle=Math.abs(wrap(e.dir-this.path[i-1].e.dir))
      if(angle>.16)this.turns.push({at:start,speed:clamp(5.5/angle,3.8,17.5)})
    }
  }
  input(r) {
    if(r.hold>0||r.encounter||r.finished)return {}
    if(r.goal!==this.goal)this.start(r)
    // React to the same crossing warning and repair prompt as the player.
    if(r.road?.chase?.phase==='aid'||this.autoRepair&&r.road?.flat&&r.range>45)return {brake:true}
    if(r.range<=8)return {brake:true}
    // Project on the nearest segment within the next few metres. Ignore
    // crossings further along this route, even when they are physically close.
    let best=Infinity,at=0
    for(let i=this.index;i<this.path.length;i++){
      const {e,start}=this.path[i]
      if(start>at+9&&Number.isFinite(best))break
      const x=r.x-e.a.x,z=r.z-e.a.z,s=clamp(x*e.dx+z*e.dz,0,e.l)
      const error=(x-s*e.dx)**2+(z-s*e.dz)**2
      if(error<best){best=error;at=start+s;this.index=i}
    }
    const ahead=at+2.35+.32*r.v
    let j=this.index
    while(j+1<this.path.length&&this.path[j].end<ahead)j++
    const {e,start}=this.path[j],offset=clamp(ahead-start,0,e.l)
    const x=e.a.x+e.dx*offset-r.x,z=e.a.z+e.dz*offset-r.z
    const delta=wrap(Math.atan2(x,-z)-r.heading)
    if(Math.abs(delta)>2.38&&r.v<=2){r.reverse();return {}}
    const steer=clamp(delta*(1.55+.094*r.v),-1,1)
    // Keep a margin for the braking distance, steering lag and hills.
    let speed=Math.min(this.cruise,Math.sqrt(Math.max(0,19*(r.range-5))))
    for(const turn of this.turns){
      const d=turn.at-at
      if(d< -1.6)continue
      if(d>22)break
      speed=Math.min(speed,Math.sqrt(turn.speed**2+19*Math.max(0,d-2.7)))
    }
    const crossing=r.road?.warning
    if(crossing?.conflict&&crossing.m<3+r.v*.17+r.v*r.v/(2*r.brakes))return {steer,brake:true}
    if(Math.abs(delta)>1.1)speed=0
    else if(Math.abs(delta)>.57)speed=Math.min(speed,4.2)
    return {steer,gas:r.v<speed,brake:r.v>speed+.55}
  }
}

export function drive(r,{pay=false,parking,buttons=false}={}) {
  const driver=new Driver()
  const hz=buttons?60:30
  let input
  for(let i=0;i<600*hz&&!r.finished;i++){
    if(r.encounter) {
      if(parking)parking(r)
      // The walking choice is disabled if the pizza would arrive too late.
      // Exercise the remaining button instead of pressing a disabled one.
      else if(!r.resolveParking(pay||!r.encounter.walk))throw Error('Parcheggio non risolto')
    }
    // Test the directional buttons independently of analogue gas dragging.
    // Hold each button for five physics ticks between decisions.
    if(!buttons||i%5===0){
      input=driver.input(r)
      if(buttons)input.steer=Math.abs(input.steer)>.22?Math.sign(input.steer):0
    }
    r.step(1/hz,input)
    if(!Number.isFinite(r.x+r.y+r.z+r.v+r.heading+r.money))throw Error('Stato del fattorino non valido')
  }
  return r.finished&&r.done===3
}
