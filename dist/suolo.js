import {BufferGeometry,Float32BufferAttribute} from './three.module.js'

// All three detail levels meet at 4 m intervals along their borders.
// Only the interior is decimated. An ordinary coarse plane would expose
// gaps where a raised shoulder straddles the next tile.
const shapes=[];
function shape(q){
 const step=4>>q,positions=[],uv=[],triangles=[];
 const ids=new Int16Array(33*33).fill(-1);
 function vertex(i,j){
  const key=i+33*j;
  if(ids[key]===-1){
   ids[key]=positions.length/3;
   positions.push(i*4,0,j*4);uv.push(i/32,1-j/32)
  }
  return ids[key]
 }
 for(let j=0;j<32;j+=step)for(let i=0;i<32;i+=step){
  const I=i+step,J=j+step;
  if(step===1||i&&j&&I<32&&J<32){
   const a=vertex(i,j),b=vertex(i,J),c=vertex(I,J),d=vertex(I,j);
   triangles.push(a,b,d,b,c,d);
   continue
  }
  // Fan from the interior corner, including in the four corner squares.
  const rim=[vertex(i,j)];
  if(!i)for(let v=j+1;v<J;v++)rim.push(vertex(i,v));
  rim.push(vertex(i,J));
  if(J===32)for(let u=i+1;u<I;u++)rim.push(vertex(u,J));
  rim.push(vertex(I,J));
  if(I===32)for(let v=J-1;v>j;v--)rim.push(vertex(I,v));
  rim.push(vertex(I,j));
  if(!j)for(let u=I-1;u>i;u--)rim.push(vertex(u,j));
  const a=vertex(I===32?i:I,J===32?j:J),start=rim.indexOf(a);
  for(let k=1;k+1<rim.length;k++)
   triangles.push(a,rim[(start+k)%rim.length],rim[(start+k+1)%rim.length])
 }
 const geometry=new BufferGeometry();
 geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
 geometry.setIndex(triangles);
 return geometry
}

export function terrain(x,z,q,Y){
 const g=(shapes[q]??=shape(q)).clone();
 const p=g.attributes.position.array;
 for(let i=0;i<p.length;i+=3){
  p[i]+=x;p[i+2]+=z;
  p[i+1]=Y(p[i],p[i+2])
  // The relief samples bridge across the Martucci forecourt. Cut back
  // the visual terrain behind the retaining wall, clear of the roadbed.
  const X=p[i],Z=p[i+2]
  // The cut is hidden by the station facade and the elevator shaft.
  if(X>=160&&X<=196&&Z>=-1280&&Z<=-1248){
   const u=(X-186.8)*.89443+(Z+1258.6)*.44721,v=Z+1258.6-.5*(X-186.8)
   if(u>=-26&&u<=9&&v>=-2.8&&v<6.2)p[i+1]=Math.min(p[i+1],42.25)
  }
  if(X>=-644&&X<=-592&&Z>=-1348&&Z<=(X===-644?-1344:-1336+(X+640)*.43))
   p[i+1]=Math.min(p[i+1],90.4+(X+644)*.095)
  // San Lorenzo's steps and terraced bed occupy the hollow between
  // the hill and the church. The nearest street is at least 8 m away.
  if(X>=-368&&X<=-356&&Z>=-1304&&Z<=-1296)
   p[i+1]=Math.min(p[i+1],81.3-(X+368)*.2)
  if(X>=-532&&X<=-460&&Z<=-1304&&Z>=-1319-(X+529)*.37)
   p[i+1]=Math.min(p[i+1],80.3)
 }
 return g
}
