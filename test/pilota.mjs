// Browser-safe supplement to Driver.input. Reads the nearby world, then
// changes steering only. Leave gas, brake, navigation and parking alone.
export function preventivo(r,input){
  if(r.hold||r.encounter||r.range<18||r.v<5||r.instr?.m<17||Math.abs(input.steer)>.72)return input
  const e=r.e
  if(e.w<5.4)return input
  const lane=(r.z-e.a.z)*e.dx-(r.x-e.a.x)*e.dz
  let nearest=Infinity,target=0
  for(const list of [r.cars,r.events])for(const q of list){
    if(q.kind==='bonus'||q.kind==='turbo'||q.kind==='dosso'||q.spent)continue
    const align=Math.cos((q.dir??q.e.dir)-e.dir)
    if(Math.abs(align)<.8||!q.kind&&r.v<q.speed+1&&align>.8)continue
    const dx=q.x-r.x,dz=q.z-r.z,front=dx*e.dx+dz*e.dz,side=dz*e.dx-dx*e.dz+lane
    if(front< -5||front>36||front>=nearest||Math.abs(side)>e.w*.5)continue
    nearest=front;target=side>0?-1.1:1.1
  }
  if(nearest===Infinity)return input
  const angle=r.heading-e.dir,yaw=Math.atan2(Math.sin(angle),Math.cos(angle))
  const steer=Math.max(-1,Math.min(1,.32*(target-lane)-2.15*yaw))
  return {...input,steer}
}
