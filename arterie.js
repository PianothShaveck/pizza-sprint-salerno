import {MeshBasicMaterial} from './three.module.js'
import {Batch,texture} from './forme.js'
import {front} from './facciate.js'

const {sin,cos,hypot,floor,max,PI}=Math
// Only contextual ways enter this pass. SS 18 through town is rideable.
export function express(name){
 if(name==='Tangenziale di Salerno')return 'T'
 if(name==='Autostrada A3 Napoli-Salerno')return 'A3'
 if(name==='Autostrada del Mediterraneo'||name==='Autostrada A2 dir Diramazione Napoli')return 'A2'
 return null
}
// Advance signs on the OSM carriageway approaching each motorway junction.
// Position, tangent, carriageway width, route and signed destination.
export const exits=[
 [-34.8,-1632.3,2.8343,7.8,"A3","Salerno"],
 [-861.89,-1315.61,-0.4869,7.8,"A3","Salerno"],
 [1629.77,-3157.56,1.1968,7.8,"A2","Fratte"],
 [2577.34,-3045.11,-3.0663,11.3,"A2","A30 Roma"],
 [8745.84,1441.83,0.7908,11.3,"A2","Pontecagnano"],
 [1603.49,-1782.17,0.8792,7.8,"T","Salerno Centro"],
 [1703.53,-1665.22,-2.0781,7.8,"T","Via Irno"],
 [2270.4,-786.1,0.5654,7.8,"T","Sala Abbagnano"],
 [2676.7,-715.6,-2.8988,7.8,"T","Torrione"],
 [4025.5,466.8,-2.3504,7.8,"T","Pastena · Giovi"],
 [3833.32,278.27,-2.4048,7.8,"T","Pastena · Giovi"],
 [4791.64,1443.91,0.8772,7.8,"T","Mariconda"],
 [5035.61,1664.23,0.7012,7.8,"T","Mariconda"],
 [5901.28,2210.9,0.4716,7.8,"T","Ospedale"],
 [6174.84,2475.62,-2.1588,7.8,"T","Ospedale"],
 [7154.85,3521.64,-2.5497,7.8,"T","Stadio Arechi"],
 [6860.95,3324.09,-2.5486,7.8,"T","Stadio Arechi"],
 [7868.1,3732.1,-0.1509,7.8,"T","Aversana"]
]
export function paintExpress(c,road,route,stroke){
 const [,w,,,p]=road,tang=route==='T',lanes=Math.max(1,Math.floor(w/3.5))
 stroke(p,w+.55,'#a4a6a2')
 stroke(p,w,tang?'#596370':'#404b52')
 c.save()
 c.strokeStyle='#f7f5e8'
 const stripe=offset=>{
  c.beginPath()
  for(let i=0;i<p.length;i+=2){
   const a=max(0,i-2),b=Math.min(i+2,p.length-2)
   const dx=p[b]-p[a],dz=p[b+1]-p[a+1],k=offset/(hypot(dx,dz)||1)
   const x=p[i]-dz*k,z=p[i+1]+dx*k
   if(i)c.lineTo(x,z)
   else c.moveTo(x,z)
  }
  c.stroke()
 }
 const edge=w*.5-(tang?.29:.56)
 c.lineWidth=.19
 stripe(-edge);stripe(edge)
 c.setLineDash(tang?[3,5]:[4.5,7.5]);c.lineDashOffset=road.startS||0
 c.lineWidth=.16
 for(let j=1;j<lanes;j++)stripe((2*j/lanes-1)*edge)
 c.restore()
}

function panel(route,name){
 return c=>{
  c.fillStyle=route==='T'?'#075bb1':'#007249'
  c.fillRect(0,0,512,128)
  c.strokeStyle=c.fillStyle='#fffcf4';c.lineWidth=4
  c.strokeRect(5,5,502,118)
  c.font='bold 32px Arial'
  c.fillText(route==='T'?'TANGENZIALE   SS 18':route+'    AUTOSTRADA',20,42,390)
  c.font='bold 65px Arial';c.fillText(name,17,106,389)
  c.lineWidth=10;c.beginPath();c.moveTo(420,98);c.lineTo(481,37)
  c.moveTo(438,37);c.lineTo(481,37);c.lineTo(481,80);c.stroke()
 }
}
const metal=0x9caab2,steel=0x465564
export function expressDetails(b,group,t,Y,nearWay,tile,q){
 const clear=(x,z)=>nearWay(x,z,t.roads)[0]>2.1
 const owns=(x,z)=>floor(x/tile)===t.i&&floor(z/tile)===t.j
 for(const [x,z,a,w,route,name] of exits){
  if(!owns(x,z))continue
  const site={b,signs:new Batch(),single:true},f=front(site,x,z,a+PI/2,w)
  const base=Y(x,z)
  for(const u of [-w*.5,w*.5]){
   const [X,,Z]=f.xyz(u,0,0)
   if(clear(X,Z))f.box(u,Y(X,Z)-.55,0,.32,base+6.05-Y(X,Z),.35,metal)
  }
  f.box(0,base+5.33,0,w+.4,.36,.33,steel)
  f.box(0,base+5.56,0,9.34,2.38,.22,steel)
  f.sign(0,base+5.6,.128,9.24,2.3,0,panel(route,name))
  const mesh=site.signs.mesh(new MeshBasicMaterial({map:texture(site.ctx)}))
  mesh.userData.unique=true
  group.add(mesh)
 }
 for(const road of t.closed){
  const [name,w,,,p]=road,route=express(name)
  if(!route)continue
  const tang=route==='T'
  for(let k=2;k<p.length;k+=2){
   const dx=p[k]-p[k-2],dz=p[k+1]-p[k-1],len=hypot(dx,dz)
   const n=Math.ceil(len/5),a=Math.atan2(dz,dx)
   for(const side of [-1,1]){
    const x=p[k-2]-sin(a)*side*w/2,z=p[k-1]+cos(a)*side*w/2
    const barrier=side<0&&!tang,top=barrier?1.06:.86
    for(let i=0;i<n;i++){
     const X=x+dx*i/n,Z=z+dz*i/n,U=x+dx*(i+1)/n,V=z+dz*(i+1)/n
     if(!owns((X+U)/2,(Z+V)/2)||!clear(X,Z)||!clear(U,V)||!clear((X+U)/2,(Z+V)/2))continue
     const y=Y(X,Z),h=Y(U,V)
     const band=(low,high,col)=>b.quad([X,y+low,Z],[U,h+low,V],[U,h+high,V],[X,y+high,Z],col)
     band(barrier?-.45:.46,top,barrier?0xb0aaa1:metal)
     band(top-.13,top,tang?0x1767ac:0x148362)
     if(q===2){
      b.box(X,y-.29,Z,.16,top+.32,.16,steel,a)
      b.box(X,y+top-.07,Z,.24,.14,.19,side<0?0xffefe0:0xe75638,a)
     }
    }
   }
  }
 }
}
