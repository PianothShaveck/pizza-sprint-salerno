// The 40 m TINITALY samples describe the hillside even across a road cut
// into it. Build a local 4 m roadbed on the same lattice as the riding mesh.
// The simulation, vehicles and scenery all query this one height function.
const {min,max,floor,sqrt,abs}=Math;
const smooth=t=>t*t*(3-2*t);

// The DEM averages the deck with Via Polito, only 17 m away. Recreate
// both levels on the same lattice as the scooter, tapering at the ends.
function trincerone(x,z){
 if(x<=73||x>=286||z< -1360||z> -1160)return 0
 const v=(z+1362.1-.5*x)*.89443
 const ramp=t=>smooth(max(0,min(1,t)))
 const deck=ramp((x-73)/78)*ramp((286-x)/86)
 const street=ramp((x-73)/78)*ramp((245-x)/45)
 return 2.45*deck*ramp((v+14)/9)*ramp((11-v)/5)
  -2.35*street*ramp((v-7)/5)*ramp((54-v)/30)
}

function roadbed(raw,net,x,z,work){
 const edges=net.streetAt(x,z);
 if(!edges.length)return null;
 let changed=false;
 // One extra sample in each direction lets us smooth junctions without
 // making results depend on the order in which cells were visited.
 for(let j=-1,k=0;j<=9;j++)for(let i=-1;i<=9;i++,k++){
  const X=x+i*4,Z=z+j*4,height=raw(X,Z);
  let sum=0,weights=0;
  for(const e of edges){
   const dx=X-e.a.x,dz=Z-e.a.z,t=dx*e.dx+dz*e.dz;
   const d=dx*e.dz-dz*e.dx,over=max(0,-t,t-e.l);
   const r=e.w*.5+8,r2=d*d+over*over;
   if(r2>=r*r)continue;
   // Project side-to-side only. At a junction blend competing tangents
   // instead of snapping to one of the ways as the scooter crosses it.
   const influence=smooth(min(1,(r-sqrt(r2))*.25));
   const weight=influence/(2+r2);
   const delta=raw(X-d*e.dz,Z+d*e.dx)-height;
   sum+=delta*weight*influence;weights+=weight
  }
  const shift=weights?max(-2.5,min(2.5,sum/weights)):0;
  work[k]=shift+trincerone(X,Z);
  if(abs(work[k])>.00001)changed=true
 }
 if(!changed)return null;
 const grid=new Float32Array(81);
 for(let j=0,k=0;j<=8;j++)for(let i=0;i<=8;i++,k++){
  const h=i+12+j*11;
  const shift=.6*work[h]+.1*(work[h-1]+work[h+1]+work[h-11]+work[h+11]);
  grid[k]=max(1.05,raw(x+i*4,z+j*4)+shift)
 }
 return grid
}

export function roadField(raw,net){
 // Same 32 m cells as the driveable surface index. A pad on the right
 // and bottom keeps every interpolation inside a single cached array.
 const cache=new Map(),work=new Float32Array(121);
 let last,grid;
 function height(x,z){
  const i=floor(x/32),j=floor(z/32),key=i+j*1024;
  if(key!==last){
   last=key;grid=cache.get(key);
   if(grid===undefined){
    if(cache.size>=1024)cache.delete(cache.keys().next().value);
    grid=roadbed(raw,net,i*32,j*32,work);cache.set(key,grid)
   }
  }
  if(!grid)return raw(x,z);
  const u=x*.25-i*8,v=z*.25-j*8,a=min(7,floor(u)),b=min(7,floor(v));
  const s=u-a,t=v-b,k=a+b*9;
  // Match the diagonal of THREE.PlaneGeometry exactly, including slopes.
  return s+t<=1
   ?grid[k]*(1-s-t)+grid[k+1]*s+grid[k+9]*t
   :grid[k+10]*(s+t-1)+grid[k+9]*(1-s)+grid[k+1]*(1-t)
 }
 height.raw=raw;
 return height
}
