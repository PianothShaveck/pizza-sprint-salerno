// Pick one curbside space on the physical approach to the customer.
// This space stays in the same place after a GPS detour or a U-turn.
// The yellow drop zone is always valid, even when arriving from another road.
export function parkingBay(ride){
 if(!ride.goal||ride.meet!==ride.done)return null;
 let remaining=0;
 for(let i=ride.route.length-1;i>=0&&remaining<10;i--){
  const e=ride.route[i];
  const length=Math.min(e.l,12.6-remaining);
  if(e.w>=4.75&&length>=4.4){
   const half=Math.min(3.75,length*.47);
   const fromEnd=Math.min(length-half,Math.max(half,6-remaining));
   const width=Math.min(1.05,e.w*.5-.4-.78);
   const side=Math.min(2.35,e.w*.5-.4-width);
   const x=e.b.x-e.dx*fromEnd-e.dz*side,z=e.b.z-e.dz*fromEnd+e.dx*side;
   return {x,z,dx:e.dx,dz:e.dz,dir:e.dir,width,half}
  }
  remaining+=e.l
 }
 return null
}
export function inBay(p,bay=p.bay){
 if(!bay)return false;
 const x=p.x-bay.x,z=p.z-bay.z;
 return Math.abs(x*bay.dx+z*bay.dz)<=bay.half&&Math.abs(z*bay.dx-x*bay.dz)<=bay.width
}
