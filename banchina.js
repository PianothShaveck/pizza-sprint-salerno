import {marinaServices} from './marina.js'
import {Batch} from './forme.js'

// Local axes along the western quay of Molo Tre Gennaio. The two
// carriageways run on either side of the stacks. Positions and dimensions
// of the movable equipment and of the moored freighter are illustrative.
const a=Math.atan2(360,131.5),c=Math.cos(a),s=Math.sin(a)
const x=(t,u)=>-1178.2+c*t+s*u,z=(t,u)=>-709.6+s*t-c*u
const p=(t,u,h)=>[x(t,u),h,z(t,u)]
const white=0xfffaeb,ink=0x203949,iron=0x526479,paint=0xf5a333
const enamel=[0x287a8a,0xd4663a,0x29668e,0xd39737,0x368985,0x913b37,0xdfd5bd]
export const sheds=new Set([...marinaServices,173838343,173838347,173838349,173838351])
export function docks(Y,cpu){
 const b=new Batch()
 function box(t,u,h,w,d,H,col){
  b.box(x(t,u),h,z(t,u),w,H,d,col,a)
 }
 function rod(t,u,h,T,U,H,r,col){
  b.pole(x(t,u),h,z(t,u),r,H-h,col,r,x(T,U),z(T,U),5)
 }
 function cargo(t,u,h,id){
  const col=enamel[id%enamel.length]
  box(t,u,h,11.86,2.4,2.52,col)
  box(t,u,h+2.42,12,2.44,.15,iron)
  if(cpu)return
  for(const side of [-1,1]){
   const f=t+5.96*side
   for(const v of [-.88,.88,0])box(f,u+v,h+.07,.08,.08,2.35,iron)
   box(f,u-.48,h+1.23,.1,.54,.27,white)
   for(let j=-4;j<=4;j++){
    const T=t+j*1.17,U=u+side*1.22
    b.quad(p(T,U,h+.07),p(T+.11,U,h+.07),p(T+.11,U,h+2.45),p(T,U,h+2.45),iron)
   }
  }
 }
 function level(t,u){return Y(x(t,u),z(t,u))}
 for(let t=42;t<=372;t+=18){
  const h=level(t,2.3)
  box(t,2.3,h-.25,1.25,1.1,.54,ink)
  box(t,2.3,h+.26,.72,.72,.53,paint)
  box(t,2.3,h+.74,1.01,.92,.16,paint)
  if(t>221)box(t,2.3,h+.86,1.18,.71,.22,iron)
 }
 for(let i=0;i<6;i++)for(let j=0;j<3;j++){
  const t=65+i*24,u=35+j*6,h=level(t,u)
  cargo(t,u,h-.65,i+4*j)
  if((i+j)%3!==1)cargo(t,u,h+1.94,i*2+j+1)
 }
 // Keep the entire hull in the basin, with a deck tapering into the bow.
 const key=[[-55,4],[-49,9],[26,9],[42,7],[56,.35]]
 for(let i=1;i<key.length;i++)for(const side of [-1,1]){
  const [l,v]=key[i-1],[r,w]=key[i],L=l+206,R=r+206,V=v*side-14,W=w*side-14
  b.quad(p(L,V,-3),p(R,W,-3),p(R,W,1.1),p(L,V,1.1),0xbc4b36)
  b.quad(p(L,V,1.1),p(R,W,1.1),p(R,W,6.6),p(L,V,6.6),0x1d3955)
  b.quad(p(L,V,6.6),p(R,W,6.6),p(R,-14,6.6),p(L,-14,6.6),iron)
  rod(L,V,6.5,R,W,6.5,.1,white)
 }
 box(151,-14,-2,.35,8,8.6,ink)
 box(166,-14,6.6,14,15,8.6,white)
 box(161,-14,14.4,6,6,5.6,0xc45c35)
 box(161,-14,19.65,6,6,.86,ink)
 box(171,-14,14.8,6.35,18.75,2.5,white)
 box(171,-14,15.77,6.58,18.93,1.15,ink)
 box(171,-14,17.26,7.15,19.54,.48,white)
 rod(172,-14,17.3,172,-14,26,.17,white)
 box(172,-14,21,.18,7,.25,white)
 for(let j=-3;j<=3;j++)box(171,-14+j*2.6,15.66,6.83,.21,1.34,white)
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  cargo(185+i*12.3,-17+3*j,6.6,i*5+j)
  if(i<3)cargo(185+i*12.3,-17+3*j,9.19,3*i+2*j)
 }
 for(const t of [116,288]){
  const u=t===116?5:18,h=level(t,u),end=t===116?-21:-12
  box(t,u,h-1,8,5.5,2.65,iron)
  for(const side of [-1,1]){
   rod(t+3*side,u,h,t+1.7*side,u,20,.61,paint)
   rod(t+3*side,u,h+1.6,t-1.7*side,u,18,.21,ink)
   rod(t+1.7*side,u,20,t+.35*side,u+6,32,.32,paint)
   rod(t+1.7*side,u,19,t+1.1*side,end,29,.28,paint)
   rod(t+.35*side,u+6,32,t+1.1*side,end,29,.087,ink)
  }
  box(t,u,18.5,6.25,7,2.68,paint)
  box(t,u-3.1,19.5,3.8,2.7,1.89,ink)
  box(t,u-3.15,21.21,4,3,.44,white)
  rod(t,end,14,t,end,29,.087,ink)
  box(t,end,13.55,3,1,.65,paint)
 }
 return b.mesh()
}
