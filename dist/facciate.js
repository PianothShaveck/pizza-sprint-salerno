import {sites} from './complessi.js'
import {vernieri} from './vernieri.js'
import {Group,ShapeUtils,Vector2,MeshBasicMaterial} from './three.module.js'
import {Batch,tela,texture} from './forme.js'
import {architecture,entranceWall,recess} from './architetture.js'
import {garden,parks} from './parchi.js'

// These are street scenery. Keep the surveyed OSM polygons for the walls,
// roof, road clearance and camera. No additions to the visitor album.
const designs=new Map([
 ...architecture,
 [93774473,[5.6,0x4b4341,mercatello]],
 [50805336,[10.6,0xf5dfb4,stazione]],
 [672093589,[21.6,0xf4eee2,hotel]],
 [1158453853,[17.5,0xc0ad99,cotoniere]]
])
export const bespoke=id=>designs.has(id)

const ink=0x203445,ivory=0xfff6df,glass=0x415e6b
const {atan2,cos,sin,hypot,PI}=Math

// In each wall's frame x increases to the viewer's right and z projects
// onto the pavement. Text and clock faces share one small atlas per site.
export function front(site,x,z,a,length){
 const {b,signs}=site,c=cos(a),s=sin(a)
 const xyz=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v]
 function box(u,y,v,w,h,d,col){
  b.box(x+c*u-s*v,y,z+s*u+c*v,w,h,d,col,a)
 }
 function panel(u,y,v,w,h,col,batch=b,uv){
  batch.quad(xyz(u-w/2,y,v),xyz(u+w/2,y,v),xyz(u+w/2,y+h,v),xyz(u-w/2,y+h,v),col,...(uv||[]))
 }
 function sign(u,y,v,w,h,index,paint){
  const ctx=site.ctx??=tela(512,site.single?128:256)
  ctx.save();ctx.translate(0,index*128)
  paint(ctx);ctx.restore()
  panel(u,y,v,w,h,0xffffff,signs,site.single?[.996,.984,.002,.008]:[.996,.492,.002,index?.004:.504])
 }
 return {box,panel,sign,xyz,length,a}
}
function name(text,back,fg,size=83){
 const ink=value=>typeof value==='number'?'#'+value.toString(16).padStart(6,'0'):value
 return ctx=>{
  ctx.fillStyle=ink(back);ctx.fillRect(0,0,512,128)
  ctx.fillStyle=ink(fg);ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='900 '+size+'px Arial';ctx.fillText(text,256,69,470)
 }
}
function arches(ctx){
 ctx.fillStyle='#be2127';ctx.fillRect(0,0,512,128)
 ctx.save();ctx.scale(2,1);ctx.translate(60,0)
 ctx.strokeStyle='#ffcb10';ctx.lineWidth=13
 ctx.beginPath();ctx.moveTo(6,113)
 ctx.bezierCurveTo(6,-18,66,-18,66,103)
 ctx.bezierCurveTo(66,-18,126,-18,126,113);ctx.stroke();ctx.restore()
}
function mercatello(site){
 const {wall,b}=site,wood=0xb57b46,gold=0xffbc22
 for(const i of [0,1,2,5]){
  const {box,sign,panel,length:w}=wall(i)
  box(0,5.46,0,w+.3,.2,.4,0x231e21)
  box(0,3.54,.06,w,.18,.45,gold)
  const n=Math.floor(w/2.1)
  for(let j=0;j<n;j++){
   const x=(j-(n-1)/2)*2.1
   if((j===0||j===n-1)&&w>9){
    for(let k=-4;k<=4;k++)box(x+k*.225,-.65,.05,.18,4.14,.11,wood)
   }else{
    panel(x,.18,.04,2,3.25,j%3===0?0x345057:0x243b3d)
    panel(x,2.38,.06,2,.8,0x658387)
    panel(x,1.97,.07,1.32,.08,0xffdb94)
    if(i===1&&Math.abs(x)<2.1){
     panel(x,.84,.09,1.9,1.75,0x56372c)
     panel(x,.98,.12,1.73,1.41,0x91a3a0)
     box(x,.89,.24,2.1,.12,.52,ivory)
    }else if(j===Math.floor(n/2)){
     panel(x,.01,.09,1.74,2.28,0x243945)
     box(x,.27,.12,.075,2.12,.06,0x8b9b9f)
     box(x+.25,.82,.16,.045,.58,.08,ivory)
    }else{
     panel(x,.35,.08,1.96,.14,0xb78255)
     box(x,.78,.13,1.26,.105,.27,0xd99047)
     panel(x,.02,.1,.13,.8,0x9e7756)
     for(const side of [-.54,.54])panel(x+side,.24,.1,.31,.44,0x9b4428)
    }
   }
  }
  if(i===1){
   box(0,2.84,.22,6,.22,.52,0xc4251c)
   sign(0,3.84,.12,3.8,1.34,1,arches)
  }else if(i!==5){
   sign(.7,3.79,.1,8.7,1.47,0,name('McDonald’s','#352e2a','#fff8e8',92))
   sign(-4.65,3.81,.1,1.94,1.45,1,arches)
  }
 }
 // A high roadside sign in the strip between Via Trento and the drive.
 const x=3371,z=1161
 b.pole(x,-1,z,.23,10,ink,.19)
 for(const a of [-.86,PI-.86]){
  const {box,sign}=front(site,x,z,a,4)
  box(0,8.48,.21,4.2,2.92,.43,ink)
  sign(0,8.62,.45,3.96,2.64,1,arches)
  box(0,8.15,.22,4.22,.21,.44,gold)
 }
 b.box(3369,5.6,1184,4,.78,3,0x91857c,.71)
}

function clock(ctx){
 ctx.fillStyle='#e7d4ae';ctx.fillRect(0,0,512,128)
 ctx.translate(256,64);ctx.scale(4,1)
 ctx.fillStyle='#273440';ctx.beginPath();ctx.arc(0,0,62,0,PI*2);ctx.fill()
 ctx.fillStyle='#fffae5';ctx.beginPath();ctx.arc(0,0,55,0,PI*2);ctx.fill()
 ctx.fillStyle='#253044'
 for(let i=0;i<12;i++){ctx.fillRect(-2,42,4,10);ctx.rotate(PI/6)}
 ctx.rotate(-PI/3);ctx.fillRect(-4,-31,8,36)
 ctx.rotate(PI*.66);ctx.fillRect(-3,-42,6,47)
}
function stazione(site){
 const {box,panel,sign,xyz}=site.wall(0),{b}=site
 const stone=0xe1c79f
 for(const y of [5.17,10.43])box(0,y,.05,122,.35,.81,ivory)
 for(let j=-13;j<=13;j++){
  const x=j*4.44
  const center=Math.abs(j)<3
  panel(x,-.25,.04,2.74,4,glass)
  for(let n=0;n<10;n++){
   const p=n*PI/10,q=(n+1)*PI/10
   b.tri(xyz(x,3.7,.04),xyz(x+1.37*cos(p),3.7+1.26*sin(p),.04),
    xyz(x+1.37*cos(q),3.7+1.26*sin(q),.04),j%2?glass:ink)
  }
  panel(x,3.52,.07,2.78,.18,ivory)
  panel(x,.08,.07,.11,3.47,ivory)
  box(x-1.6,-.36,.1,.33,4,.21,ivory)
  box(x+1.6,-.36,.1,.33,4,.21,ivory)
  if(center)continue
  box(x,6.17,.085,2.15,3.21,.17,ivory)
  panel(x,6.48,.185,1.62,2.65,ink)
  panel(x,6.48,.21,.12,2.65,stone)
  box(x,9.34,.16,2.53,.18,.36,ivory)
 }
 box(0,5.39,.18,22.64,6.06,.39,stone)
 box(0,11.38,.18,23.1,.39,.69,ivory)
 sign(0,7.77,.41,3.15,3.15,1,clock)
 sign(0,5.79,.42,10.4,1.74,0,name('S A L E R N O','#123c6d','#ffffff',80))
 for(const j of [-2,-1,1,2]){
  panel(j*4.4,6.72,.42,2.1,3.56,glass)
  box(j*4.4,10.22,.46,2.67,.24,.34,ivory)
  panel(j*4.4,6.72,.44,.12,3.56,stone)
 }
 box(0,4.75,1.37,30,.28,2.78,ink)
 for(let j=-3;j<=3;j++)box(j*4.42,4.39,1.39,.16,.38,2.84,glass)
 for(const j of [-1,1]){
  const x=53.23*j
  box(x,10.65,-8,15.2,1.54,16.3,stone)
  box(x,12.12,-8,15.61,.3,16.7,ivory)
  sign(x,3.95,.22,6,1.2,0,name('S A L E R N O','#123c6d','#ffffff',80))
 }
}

function hotel(site){
 const tint=[0x4e7586,0x709aa9,0x345665,0x405e6e]
 for(let i=0;i<site.n;i++){
  const {box,sign,panel,length:w}=site.wall(i)
  if(w<2)continue
  const n=Math.max(1,Math.floor(w/4.5))
  for(let k=0;k<5;k++){
   const h=4.48+k*3.35
   panel(0,h,.04,w,2.77,tint[1])
   if(w>12){
    for(let j=0;j<n;j++){
     const x=((j+.5)/n-.5)*w
     panel(x,h+.07,.08,w/n-.22,2.4,tint[(j*3+k*5)%4])
     panel(x,h+.07,.1,.1,2.42,ivory)
    }
    box(0,h-.23,.36,w,.3,.82,ivory)
    panel(0,h,.74,w,.62,0x7096a2)
    box(0,h+.64,.74,w,.09,.13,ivory)
   }
  }
  box(0,21.42,0,w,.46,.54,ivory)
  if(w<16)continue
  panel(0,-6,.06,w,9.9,glass)
  for(const y of [-1.6,.18,2])panel(0,y,.09,w,.17,ivory)
  for(let j=0;j<n;j++)box((j-(n-1)/2)*w/n,-6,.15,.54,10.11,.54,ivory)
  if(i===4||i===0){
   box(0,3.54,.99,20,.47,2.08,ink)
   box(0,21.65,-.08,26,2.78,.5,ivory)
   sign(0,21.68,.22,25.9,2.69,0,name('GRAND HOTEL SALERNO','#fffae9','#153d59',95))
   sign(0,3.06,2.05,16,1.02,1,name('GRAND HOTEL SALERNO','#173752','#fffbe8',80))
  }
 }
}
function cotoniere(site){
 const cladding=[0xab6547,0xcc8562,0xdfa06c,0xb87b55,0xebbf8d]
 for(let i=0;i<site.n;i++){
  const {box,panel,sign,length:w}=site.wall(i)
  box(0,17.42,0,w,.31,.47,ink)
  if(w<4)continue
  const n=Math.ceil(w/3)
  panel(0,4,.03,w,13.2,0x684940)
  for(let j=0;j<n;j++){
   const x=(j-(n-1)/2)*w/n
   box(x,4.52,.11,w/n-.15,12.58,.22,cladding[(j*7+i)%5])
   panel(x,6.35,.24,w/n-.3,3.23,j%3===0?0x405c6b:ink)
  }
  if(w<24)continue
  const main=i===8||i===3
  const span=Math.min(w-.9,27)
  if(main){
   box(0,-6,.56,span-3,18.6,1.17,0x294956)
   for(let j=-4;j<=4;j++)box(j*(span-4)/9,-6,1.2,.23,18.6,.23,ivory)
   box(0,9,.97,span,.57,2.89,ivory)
  }
  box(0,12.7,.34,span,4.33,.68,ivory)
  sign(0,12.78,.71,span-.2,4.16,0,name('Le Cotoniere','#fff4dc','#9f2926',101))
 }
}

export function building(id,polygon,Y){
 const [height,color,details]=designs.get(id),n=polygon.length/2
 const b=new Batch(),signs=new Batch(),object=new Group()
 const points=[]
 let area=0
 for(let i=0;i<polygon.length;i+=2){
  const x=polygon[i],z=polygon[i+1]
  points.push(new Vector2(x,z))
  area+=x*polygon[(i+3)%polygon.length]-z*polygon[(i+2)%polygon.length]
 }
 for(const ids of ShapeUtils.triangulateShape(points,[])){
  const [a,c,d]=ids.map(i=>[points[i].x,height,points[i].y])
  b.tri(a,d,c,color)
 }
 function wall(i){
  const u=points[i],v=points[(i+1)%n]
  const dx=v.x-u.x,dz=v.y-u.y,k=area>0?-1:1
  return front(site,(u.x+v.x)/2,(u.y+v.y)/2,atan2(k*dz,k*dx),hypot(dx,dz))
 }
 const site={b,signs,n,wall,name,height,Y,single:architecture.has(id),frame:(...args)=>front(site,...args)}
 for(let i=0;i<n;i++){
  const frame=wall(i)
  frame.panel(0,-10,0,frame.length,height+10,color)
 }
 details(site)
 return assemble(site,object)
}
export function assemble(site,object=new Group()){
 const {b,signs}=site
 object.add(b.mesh())
 if(site.ctx)object.add(signs.mesh(new MeshBasicMaterial({map:texture(site.ctx)})))
 return object
}

// Retain nearby meshes through U-turns. Reclaim distant geometry and
// private sign textures during longer rides and repeated teleports.
export class Frontages{
 constructor(){this.places=[]}
 addParks(Y){
  for(const park of [...parks,vernieri,...sites])this.places.push({...park,y:0,Y})
 }
 add(id,p,Y){
  let x=p[0],z=p[1],radius=550
  if(architecture.has(id)){
   const xs=p.filter((_,i)=>!(i%2)),zs=p.filter((_,i)=>i%2)
   x=(Math.min(...xs)+Math.max(...xs))/2;z=(Math.min(...zs)+Math.max(...zs))/2
   radius=310+hypot(Math.max(...xs)-x,Math.max(...zs)-z)
  }
  // Use the seafront entrance elevation rather than the hill behind it.
  let y
  if(id===279712203)y=80.7 // Martucci courtyard, cut into the hillside
  else if(entranceWall.has(id)){
   const j=entranceWall.get(id)*2,k=(j+2)%p.length
   y=Y((p[j]+p[k])/2,(p[j+1]+p[k+1])/2)
  }else y=id===672093589?Y(1347,-253):id===1158453853?Y(1450,-3763):Y(x,z)
  this.places.push({x,y,z,Y,p:recess(id,p),id,radius})
 }
 update(r,scene){
  for(const place of this.places){
   const {x,y,z,p,id,radius}=place
   const d2=(r.x-x)**2+(r.z-z)**2,near=d2<radius**2
   if(near&&!place.object){
    if(place.draw){
     const site={b:new Batch(),signs:new Batch(),name,single:true}
     garden(site,place.Y,place.draw,front)
     place.object=assemble(site)
    }else place.object=building(id,p,(X,Z)=>place.Y(X,Z)-y)
    const object=place.object
    object.position.y=y
    scene.add(object)
   }
   if(place.object)place.object.visible=near
   if(place.object&&(place.draw||architecture.has(id))&&d2>(radius+245)**2){
    scene.remove(place.object)
    for(const mesh of place.object.children){
     mesh.geometry.dispose()
     if(mesh.material.map){
      mesh.material.map.dispose()
      mesh.material.dispose()
     }
    }
    place.object=null
   }
  }
 }
}
