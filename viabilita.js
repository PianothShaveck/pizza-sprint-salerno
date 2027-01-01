// The OSM import retains motorways, private driveways and disconnected roads
// as scenery. Render the *same* network as the physics and the radar. Some
// OSM ways cross the boundary, so counting complete ways alone is not enough.
export const pointKey=(x,z)=>Math.round(x*10)*1e6+Math.round(z*10);
export function roadSections({points,edges,roads}){
 const counts=new Uint32Array(roads.length),nodes=new Map();
 for(let i=0;i<points.length;i++)nodes.set(pointKey(...points[i]),i);
 const degree=new Uint8Array(points.length),width=new Float32Array(points.length),junctions=new Map();
 for(let [a,b,i] of edges){
  counts[i]++;degree[a]++;degree[b]++;
  width[a]=Math.max(width[a],roads[i][1]);width[b]=Math.max(width[b],roads[i][1])
 }
 for(let i=0;i<points.length;i++)if(degree[i]>=3)junctions.set(pointKey(...points[i]),.5*width[i]+.23);
 const partial=new Map(),open=[],closed=[],gates=[];
 for(let i=0;i<roads.length;i++){
  const road=roads[i];
  if(!counts[i])closed.push(road);
  else if(counts[i]===road[4].length/2-1)open.push(road);
  else partial.set(i,new Set())
 }
 const key=(a,b)=>Math.min(a,b)*points.length+Math.max(a,b);
 for(let [a,b,i] of edges)partial.get(i)?.add(key(a,b));
 for(let [i,links] of partial){
  const road=roads[i],p=road[4];
  let prev=nodes.get(pointKey(p[0],p[1])),branch,state;
  for(let j=2;j<p.length;j+=2){
   const next=nodes.get(pointKey(p[j],p[j+1]));
   const allowed=links.has(key(prev,next));
   if(allowed!==state){
    state=allowed;branch=road.slice();branch[4]=[p[j-2],p[j-1]];
    (state?open:closed).push(branch)
   }
   branch[4].push(p[j],p[j+1]);prev=next
  }
 }
 // Only put a gate on a decorative approach that actually joins our graph.
 for(const [name,w,one,major,p] of closed){
  for(let i=0;i<p.length;i+=2){
   if(!nodes.has(pointKey(p[i],p[i+1])))continue;
   for(const step of [-2,2]){
    let remaining=5.8;
    for(let j=i+step;j>=0&&j<p.length;j+=step){
     const x=p[j-step],z=p[j-step+1],dx=p[j]-x,dz=p[j+1]-z,len=Math.hypot(dx,dz);
     if(len>=remaining){
      gates.push([x+dx*remaining/len,z+dz*remaining/len,Math.atan2(dz,dx),w]);break
     }
     if(nodes.has(pointKey(p[j],p[j+1])))break;
     remaining-=len
    }
   }
  }
 }
 return {open,closed,gates,junctions}
}

// Trim paint at the mouth of a junction. Use the opposing kerb, not
// just the node radius: the two roads can merge at a shallow angle.
// Distances refer to the full way, even when a tile shows only a slice.
export function markingLimits(open,junctions){
 const limits=new Map(),arms=new Map()
 for(const road of open){
  const p=road[4],w=road[1]*.5
  for(let i=0;i<p.length;i+=2){
   const key=pointKey(p[i],p[i+1])
   if(!junctions.has(key))continue
   if(!arms.has(key))arms.set(key,[])
   if(!limits.has(road))limits.set(road,new Float32Array(p.length-2))
   for(const step of [-2,2]){
    if(i+step<0||i+step>=p.length)continue
    const dx=p[i+step]-p[i],dz=p[i+step+1]-p[i+1],len=Math.hypot(dx,dz)
    if(len>.01)arms.get(key).push({x:dx/len,z:dz/len,w,cuts:limits.get(road),slot:step>0?i:i-1})
   }
  }
 }
 for(const [key,branches] of arms)for(const a of branches){
  let cut=junctions.get(key)
  for(const b of branches){
   if(a===b)continue
   const dot=a.x*b.x+a.z*b.z
   if(dot<=0)continue
   const sine=Math.abs(a.x*b.z-a.z*b.x)
   cut=Math.max(cut,Math.min(14,(b.w+.18+dot*(a.w-.34))/Math.max(.2,sine)))
  }
  a.cuts[a.slot]=cut
 }
 // Carry any unspent distance over short OSM shape segments.
 for(const [road,cuts] of limits){
  const p=road[4]
  for(let i=0;i<cuts.length-2;i+=2){
   const j=cuts.length-1-i
   cuts[i+2]=Math.max(cuts[i+2],cuts[i]-Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]))
   cuts[j-2]=Math.max(cuts[j-2],cuts[j]-Math.hypot(p[j+1]-p[j-1],p[j+2]-p[j]))
  }
 }
 return limits
}
