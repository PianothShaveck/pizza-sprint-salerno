/* Each key is the OSM way in salerno.json. Wall numbers follow the surveyed
   polygon. Make the characteristic profile legible before adding lettering. */
import {martucci,ebris} from './martucci.js'
import {patrimonio} from './patrimonio.js'
import {quartieri} from './portali.js'
import {locale} from './locali.js'
const cream=0xffefd0,stone=0xd6c6ad,slate=0x263e50,glass=0x44708a,blue=0x235594,
 brick=0xa94e36,gold=0xf5b541,coal=0x202935,white=0xf9fcf6
const {min,max,cos,sin,PI,floor}=Math

// The street strips are wider than the surveyed kerbs on some corners.
// Recess the render mesh only, keeping camera and map footprints intact.
const setbacks=new Map([
 [317551741,[[1,-.04,-.48],[2,-.04,-.48]]],
 [274816317,[[1,.03,-.53],[2,.03,-.53]]],
 [274916410,[[4,0,-0.04]]],
 [275150200,[[6,0.01,-0.06],[7,0.02,-0.07],[8,0.05,-0.05]]],
 [279709884,[[3,0,0.05],[4,0,0.05]]],
 [280437570,[[22,-0.04,-0.01],[23,-0.12,-0.02],[24,-0.05,0]]],
 [326534047,[[2,0.03,-0.08],[3,0.03,-0.09]]],
 [670930053,[[5,-0.06,0],[6,-0.12,-0.01],[7,0,.69],[8,-.01,.71],[9,0,.64]]],
 [672021412,[[4,0.07,-0.07]]],
 [1497708694,[[9,0.07,-0.03],[10,0.09,-0.04]]],
 [109261324,[[11,.08,-.57],[12,.08,-.57]]],
 [103494312,[[12,-0.14,0.42],[13,-0.11,0.4],[14,-0.11,0.44]]],
 [109261164,[[0,-0.22,0.32],[1,-0.28,0.4],[2,0.27,0.35],[3,0.4,-0.04],[4,0.45,-0.06],[5,0.46,0.06]]],
 [274485877,[[2,-0.18,0.35],[3,-0.17,0.36],[4,-0.16,0.34]]],
 [274535558,[[6,0.31,-0.29],[7,0.26,-0.37],[8,0.16,-0.54],[9,0,-.39],[10,0,-.21]]],
 [274919391,[[5,0.09,-0.38],[6,0.08,-0.39],[12,0.04,0.5],[13,-0.14,0.38],[14,-0.28,0.24],[15,-0.46,0.08],[16,-0.38,-0.14],[17,-0.24,-0.28],[18,-0.09,-0.44]]],
 [275036771,[[0,0.28,-0.3],[8,0.23,-0.34]]],
 [275152013,[[3,0.01,0.46],[4,0.01,0.44]]],
 [275155273,[[2,-0.03,-0.45],[3,-0.03,-0.45]]],
 [278278361,[[5,0.44,-0.03],[6,0.46,-0.01]]],
 [278888647,[[13,-0.04,-0.37],[14,0.08,-0.46],[15,0.06,-0.37],[17,-0.11,-0.42],[18,0.03,-0.41],[19,0.03,-0.41],[20,0.07,-0.42]]],
 [279774356,[[1,-0.1,0.44],[2,-0.1,0.42],[3,-0.18,0.41]]],
 [319563496,[[5,0.11,0.02]]],
 [400592603,[[1,-0.42,-0.2],[4,0.18,-0.41],[5,0.17,-0.4],[6,0.03,-0.06]]],
 [548606233,[[7,-0.17,-0.22]]],
 [671087507,[[10,0.16,0.1]]],
 [240370379,[[1,.46,-.38],[2,.74,-.62],[3,.65,-.42],[4,.66,-.42],[5,.49,-.28]]],
 [109262291,[[10,.09,.44],[11,.73,.7],[12,.8,.24],[13,.27,.39],[14,.04,.47],[15,-.2,.46],[16,-.34,.38]]],
 [1217794055,[[0,1.28,-1.92],[7,1.75,-1.56]]],
 [109373059,[[0,.87,.36],[1,.87,.36],[2,-.55,-.22],[3,-.56,-.22]]],
 [1489612209,[[4,-.36,1.08],[5,.68,.94],[6,.72,.28]]],
 [274914957,[[3,.64,-.25],[4,.62,-.38]]],
 [672485063,[[3,-.82,.38],[4,-.51,.24]]],
 [672359787,[[3,.3,-.28]]],
 [93233206,[[2,.34,-.6],[18,.33,-.43],[19,.33,-.61],[20,.32,-.6]]],
 [103494310,[[0,.7,.25],[1,-.8,-.4],[2,-1,.4],[3,-.25,.67],[6,.7,.25]]],
 [109372946,[[1,-.76,-.34],[2,-.76,-.34]]],
 [109373060,[[0,.86,-.35],[2,.27,-.8],[3,.27,-.8],[4,.1,-.3],[6,-.64,-.9],[7,-.85,-.37],[8,.85,.37]]],
 [231517892,[[0,1.1,0],[1,1.1,0],[13,.32,.32],[24,.8,0]]],
 [240347683,[[2,-.37,.5],[3,-.37,.5]]],
 [278197917,[[15,-.1,-.56],[16,-.1,-.56]]],
 [565485276,[[6,.84,.48]]]
])
export function recess(id,p){
 const moves=setbacks.get(id)
 if(!moves)return p
 const q=p.slice()
 for(const [i,dx,dz] of moves){q[i*2]+=dx;q[i*2+1]+=dz}
 return q
}
// Follow the entrance grade on sloping plots.
const neighbourhoods=quartieri({walls,arch,gable,crest,door,label,campus})
export const entranceWall=new Map([
 ...neighbourhoods.map(([id,design])=>[id,design[3]]),
 [93532950,9],
 [103494312,13],
 [109260649,3],
 [109260652,2],
 [109261164,3],
 [109261324,11],
 [124048441,4],
 [146701200,5],
 [195158427,5],
 [195166611,0],
 [225206294,9],
 [240350612,4],
 [240356156,3],
 [240356564,2],
 [274485877,4],
 [274535558,9],
 [274919391,8],
 [274920357,0],
 [274953905,3],
 [275036771,7],
 [275152013,2],
 [275155273,2],
 [278278361,7],
 [278888647,15],
 [279774356,1],
 [279783365,1],
 [279951280,2],
 [319563496,6],
 [400592603,2],
 [548606233,14],
 [565485241,5],
 [661332861,2],
 [671087507,1],
 [671995885,0],
 [672365762,1],
 [672928650,0],
 [676594837,5],
 [946490544,2],
 [1132903878,15],
 [1500042581,6],
 [278197917,13],[93566559,3],[103494310,0],[124049466,9],[124115551,1],
 [1217794055,7],[109373059,3],[677091112,3],[1489612209,5],[671123970,2],
 [238164427,7],[240370379,1],[238160385,13],
 [1135382990,13],[671045691,1],[109262291,9],[160840152,11],
 [274914957,5],[672485063,3],[221897693,19],[672359787,32],[93233206,5],[93233205,0],[1040832073,18],
 [240366958,0],[672772879,8],[93386677,10],[160840155,4],[160840137,2],[280665255,3],[124076284,1],[275037403,9],[93535968,2],
 [195208566,3],[195154617,6],[109373058,7],[109259984,3],[109372946,2]])

export const architecture=new Map([
 ...neighbourhoods,
 ...patrimonio({walls,arch,gable,crest,door,label,church,palace,hospital,sport,campus}),
 [238164427,[11.2,0xf6efde,santaMaria]],
 [240370379,[8.6,0xfffaeb,cappella]],
 [238160385,[11.6,0xe5ae96,s=>campus(s,13,'RITA LEVI MONTALCINI',0x815042,'comprensivo')]],
 [1135382993,[10.4,0xd4b997,s=>walls(s,(f,w)=>{
  f.box(0,10.2,0,w,.44,.73,brick)
  for(let u=1.6-w/2;u<w/2-1;u+=3.14){
   f.panel(u,5,.05,2.52,3.8,glass)
   f.panel(u,5,.08,.14,3.8,cream)
   f.box(u-1.42,-3,.03,.33,13.3,.4,brick)
  }
 })]],
 [1135382990,[16.2,0xe3d3bd,deSanctis]],
 [671045691,[18.1,0xe1ad82,s=>palace(s,1,'LICEO REGINA MARGHERITA',3,'columns')]],
 [109262291,[15.3,0xeed3a1,s=>palace(s,9,'LICEO CLASSICO EUROPEO',3,'school')]],
 [160840152,[10.7,0xf5dfaa,s=>campus(s,11,'DON MILANI',0x355f87,'primary')]],
 [93233206,[16.7,0xf2d594,s=>campus(s,5,'G. DA PROCIDA',0x953c30,'brick')]],
 [1040832073,[13.7,0xe5d5ba,s=>campus(s,18,'F. SEVERI',blue,'severi')]],
 [240366958,[14.4,0xe8c98d,s=>campus(s,0,'ALFANO I',0x264f87,'steps')]],
 [672772879,[13.9,0xcac1b2,s=>campus(s,8,'SABATINI MENNA',0x116c73,'art')]],
 [93386677,[12.2,0xf3cf88,s=>campus(s,10,'MEDAGLIE D’ORO',0xa94536,'primary')]],
 [160840155,[14,0xd4d8d1,s=>campus(s,4,'GALILEI · DI PALO',0x246079,'tech')]],
 [160840137,[13.5,0xe2be91,s=>campus(s,2,'N. MONTERISI',0x31776e,'middle')]],
 [280665255,[14.5,0xf3ca8a,s=>palace(s,3,'SCUOLA MATTEO MARI',2,'school')]],
 [124076284,[12,0xffe6c6,s=>campus(s,1,'R. VIRTUOSO',0x9a3e36,'hotel')]],
 [93233205,[13.8,0xf3d7af,s=>palace(s,0,'BIBLIOTECA PROVINCIALE',2,'columns')]],
 [275037403,[15.3,0xf2cf9a,s=>museum(s)]],
 [93535968,[8,0xd8bd96,s=>theatre(s,2,'TEATRO NUOVO',0x932138)]],
 [672485063,[17.3,0xe6bf8c,s=>barracks(s,3,'POLIZIA STRADALE',blue)]],
 [221897693,[17.6,0xe8debd,s=>barracks(s,19,'GUARDIA DI FINANZA',0x326447)]],
 [239565092,[16.9,0xe2dac6,s=>barracks(s,11,'CARABINIERI',0x1b2c4d)]],
 [239565093,[12.5,0xf2ecdb,s=>barracks(s,-1,'',0x1b2c4d)]],
 [672359787,[10.7,0xd3c7b9,s=>barracks(s,32,'VIGILI DEL FUOCO',0xa42a24)]],
 [1217794055,[20.3,0xf0dfc9,s=>locale(s,7,'marconi')]],
 [109373059,[22,0xeabfae,s=>locale(s,3,'nettuno')]],
 [677091112,[22,0xecdac2,s=>locale(s,3,'romolo',12,'ROMOLO',0x532e23)]],
 [1489612209,[18,0xedc997,s=>locale(s,5,'vicolo',-4,'VICOLO DELLA NEVE',0x7d2c28)]],
 [671123970,[18,0xf6d8b2,s=>locale(s,2,'rosa',0,'BAR ROSA   1966',0x852f4a)]],
 [279712203,[23.8,0xefdcb4,s=>martucci(s,arch)]],
 [274914957,[22.8,0xffeee0,s=>ebris(s,arch)]],
 [224374507,[13,0x30374c,cinema]],
 [103494310,[18,0xedc17d,s=>palace(s,0,'PROVINCIA DI SALERNO',3,'province')]],
 [109259984,[21,0xe7a888,s=>palace(s,3,'PALAZZO NATELLA',4,'liberty')]],
 [109372946,[18,0xead8b9,s=>palace(s,2,'CAMERA DI COMMERCIO',3,'columns')]],
 [109373058,[19,0xe4cfad,s=>palace(s,7,'POSTE',4,'post')]],
 [109373060,[22,0xe3ad76,s=>palace(s,7,'PALAZZO SANTORO',4,'gothic')]],
 [93566559,[17,0xf5d58b,s=>palace(s,3,'LICEO TORQUATO TASSO',3,'school')]],
 [240347683,[13,0xd18c66,villa]],
 [109261163,[8,0xf0dcbd,s=>theatre(s,3,'SALA PASOLINI',0x275360)]],
 [124049466,[11,0xe4ad77,s=>theatre(s,9,'TEATRO DELLE ARTI',0x992e35)]],
 [279534636,[7,0xb85c40,s=>theatre(s,1,'TEATRO GHIRELLI',coal)]],
 [672319262,[7,0xad5942,kiln]],
 [124115551,[16,0xf0e3c3,s=>hospital(s,1,'GIOVANNI DA PROCIDA',false)]],
 [195208566,[28,0xd4e1dd,s=>hospital(s,3,'TORRE DEL CUORE',true)]],
 [278197917,[7,0xbcae9c,family]],
 [124048202,[13,0xb86546,s=>church(s,0,true)]],
 [135847964,[14,0xffdfa4,s=>church(s,0,false)]],
 [146701110,[11,0xc3ac88,tower]],
 [195154617,[9,0xc6ddd9,s=>sport(s,6,'SIMONE VITALE',true)]],
 [1265802141,[5.8,0xe3e9da,poolEntrance]],
 [221897705,[10,0xddd4be,s=>sport(s,0,'PALATULIMIERI',false)]],
 [565485276,[9,0xe0c6a4,irno]],
 [109261268,[11,0xbd5c43,rescue]],
 [231517892,[23,0xe9e9df,novotel]],
 [237581400,[10,0xe9e1d3,s=>store(s,1,'SINISCALCHI',0xaf2937,0x214677)]],
 [1149756553,[7,0xe5e7db,s=>store(s,2,'LIDL',0x194f9d,0xf6c42f)]],
 [1149756559,[5,0xa65a38,s=>store(s,3,'BURGER KING',0x982e1c,0xf79c34)]],
 [1458495111,[12,0xdfe7dd,s=>store(s,4,'LEROY MERLIN',0x609938,0x273b33)]],
 [173191914,[15,0xe5c99d,mill]],
 [672141153,[3.2,0x85bcb0,greenhouse]],
 [672141152,[3,0x916048,kiosk]]
])

function walls(s,draw){
 for(let i=0;i<s.n;i++){
  const f=s.wall(i)
  if(f.length>1)draw(f,f.length,i)
 }
}
function arc(s,f,x,y,r,color,v=.08){
 let a=f.xyz(x+r,y,v)
 for(let j=1;j<=10;j++){
  const b=f.xyz(x+r*cos(j*PI/10),y+r*sin(j*PI/10),v)
  s.b.tri(f.xyz(x,y,v),a,b,color);a=b
 }
}
function arch(s,f,x,y,w,h,color,v=.08){
 f.panel(x,y,v,w,h-w/2,color)
 arc(s,f,x,y+h-w/2,w/2,color,v)
}
function gable(s,f,x,y,w,h,color,v=.16){
 s.b.tri(f.xyz(x-w/2,y,v),f.xyz(x+w/2,y,v),f.xyz(x,y+h,v),color)
}
function crest(s,f,x,y,r){
 for(let i=0;i<16;i++){
  const point=(k,d)=>f.xyz(x+cos(k*PI/8)*d,y+sin(k*PI/8)*d,.23)
  s.b.tri(point(0,0),point(i,r),point(i+1,r),i%2?blue:0x72a3af)
  s.b.quad(point(i,r),point(i,r*1.17),point(i+1,r*1.17),point(i+1,r),cream)
 }
}
function door(f,x,w,h,v=.1){
 f.panel(x,-.45,v,w,h+.45,slate)
 for(const i of [-1,1]){
  f.panel(x+i*w*.25,.26,v+.02,w*.45,h-.42,glass)
  f.panel(x+i*.13,.84,v+.04,.07,.63,cream)
 }
}
function label(s,f,text,x,y,w,h,bg=slate,fg=cream,v=.25){
 f.sign(x,y,v,w,h,0,s.name(text,bg,fg,91))
}
function cinema(s){
 const orange=0xff722d
 walls(s,(f,w,i)=>{
  f.box(0,12.65,0,w,.36,.48,coal)
  if(w<9)return
  f.panel(0,4,.03,w,7.9,0x202137)
  for(let j=1;j<w-1;j+=3)f.box(j-w/2,4.1,.08,.13,7.6,.24,0x474865)
  if(![2,4,6,8,9,23,18].includes(i))return
  const entry=i===4||i===8
  const span=min(w-.5,23)
  f.box(0,4,.65,span,.53,1.56,coal)
  f.box(0,4.35,1.45,span,.19,.12,orange)
  if(entry||i===9||i===23){
   f.box(0,7.05,.26,span,4.24,.58,coal)
   label(s,f,'THE SPACE CINEMA',0,7.23,span-.45,3.8,coal,orange,.57)
  }
  for(let j=-2;j<=2;j++){
   const x=j*span/5
   if(entry&&Math.abs(j)<2){door(f,x,span/5-.18,3.75);continue}
   f.box(x,.45,.12,2.1,3.23,.25,0xf6da94)
   f.panel(x,.55,.26,1.91,3.04,[0x243663,0x9a3740,0x177c80,0x603880,0x30546a][j+2])
   arc(s,f,x,2.1,.74,j%2?0xffba57:0xffe6ac,.28)
   gable(s,f,x,1.05,1.88,1.35,coal,.3)
   f.panel(x,.77,.32,1.27,.13,white)
  }
  for(let j=1;j<span;j+=1.2)f.panel(j-span/2,4.07,1.46,.24,.14,cream)
  if(entry)for(const d of [-1,1]){
   const x=d*span*.44
   f.box(x,-1,6,3.8,1.68,1.63,0x806758)
   for(let k=-1;k<=1;k++){
    const [X,,Z]=f.xyz(x+k*1.1,0,6)
    s.b.ball(X,.96,Z,1.17,.77,.95,0x58874b)
   }
   f.box(x,.57,6.94,3.96,.14,.56,0xda9a5c)
  }
 })
}
function palace(s,main,text,floors,style){
 const post=style==='post',gothic=style==='gothic',school=style==='school'
 const h=s.height,step=(h-5.3)/floors
 walls(s,(f,w,i)=>{
  f.box(0,h-.45,0,w,.46,.74,cream)
  f.panel(0,-3,.03,w,7.35,stone)
  if(w<3)return
  f.box(0,4.24,.1,w,.28,.46,cream)
  const n=max(1,floor(w/(school?3.5:4.15))),dw=w/n
  for(let j=0;j<n;j++){
   const x=(j-(n-1)/2)*dw
   if(post||school)f.panel(x,.2,.08,2.2,3.5,slate)
   else arch(s,f,x,-.4,2.55,4.32,slate)
   f.panel(x,.15,.1,1.92,2.6,glass)
   f.panel(x,.15,.13,.12,2.62,stone)
   for(let k=0;k<floors;k++){
    const y=4.96+step*k
    if(gothic){
     f.panel(x,y,.06,2.45,step-.92,cream)
     gable(s,f,x,y+step-.92,2.45,.57,cream,.08)
     for(const side of [-.54,.54]){
      f.panel(x+side,y,.11,.89,step-1.11,slate)
      gable(s,f,x+side,y+step-1.11,.89,.45,slate,.12)
     }
    }else{
     f.panel(x,y,.05,2.04,step-.51,cream)
     f.panel(x,y+.13,.09,1.63,step-.86,post?glass:slate)
     f.panel(x,y+.15,.11,.13,step-.87,stone)
    }
    const ledge=!school&&!post&&(k===0||style==='liberty'&&(j%3===0||k===2))
    if(ledge){
     f.box(x,y-.22,.26,2.6,.23,.7,cream)
     f.panel(x,y,.61,2.45,.64,0xab9d8e)
     f.panel(x,y+.61,.63,2.54,.11,cream)
     for(let q=-2;q<=2;q++)f.panel(x+.48*q,y,.63,.1,.61,cream)
    }
    if(style==='province'&&!k)gable(s,f,x,y+step-.56,2.4,.51,cream)
   }
   if(gothic)f.box(x,h,-.14,.98,.89,.52,stone)
   if(post||style==='columns')f.box(x-dw/2+.18,4.42,.09,.38,h-4.9,.26,cream)
  }
  if(i!==main&&!(style==='columns'&&i===0))return
  const cols=style==='columns',span=cols?13:10
  f.box(0,-1,.19,span,5.31,.42,cream)
  door(f,0,4.1,3.03,.43)
  if(cols||style==='province'){
   for(const u of [-1,1])for(const offset of [2.7,span*.44]){
    const [x,,z]=f.xyz(u*offset,0,.53)
    s.b.pole(x,-.45,z,.36,4.83,stone,.29)
    f.box(u*offset,3.87,.54,.88,.36,.78,cream)
   }
   gable(s,f,0,4.47,span+.6,1.68,cream,.79)
  }
  label(s,f,text,0,3.15,post?5:span-.4,1.03,cream,post?blue:coal,1.01)
  if(style==='liberty'||gothic){
   for(const a of [-1,1]){
    const [x,,z]=f.xyz(a*(w/2-2.8),0,-3.3)
    s.b.pole(x,h-1,z,2.7,2.8,stone,2.7,x,z,12)
    s.b.pole(x,h+1.8,z,2.98,gothic?1.1:2.9,gothic?brick:0x4a726e,.37,x,z,12)
   }
  }
 })
}
function villa(s){
 walls(s,(f,w,i)=>{
  f.box(0,12.74,0,w,.43,.84,cream)
  if(w<10){
   for(const y of [5,9])arch(s,f,0,y,2.1,3.12,slate)
   crest(s,f,0,2.91,.73)
   return
  }
  f.panel(0,-3,.05,w,7.3,stone)
  arch(s,f,0,-.52,4.6,4.74,0x625e60)
  arch(s,f,0,-.53,3.67,4.21,0x43312b,.12)
  for(const y of [4.57,8.48]){
   f.box(0,y-.3,.2,w,.34,.6,cream)
   for(let j=-4;j<=4;j++){
    const x=j*3.47
    arch(s,f,x,y,3.11,3.79,cream)
    arch(s,f,x,y,2.65,3.5,0x523e36,.12)
    f.panel(x,y,.15,3,.78,stone)
    for(let k=-2;k<=2;k++)f.panel(x+k*.5,y,.18,.17,.81,cream)
   }
  }
  for(const x of [-4,4])crest(s,f,x,3.13,.49)
  if(i===2)label(s,f,'VILLA CARRARA',0,4.55,5.6,.86,cream,slate,.52)
 })
}
function theatre(s,main,text,color){
 const factory=main===1
 walls(s,(f,w,i)=>{
  f.box(0,s.height-.25,0,w,.27,.54,color)
  if(w<6)return
  for(let x=2-w/2;x<w/2-1.6;x+=4){
   if(factory)arch(s,f,x,.4,2.1,4.98,slate)
   else f.panel(x,5,.06,2.2,1.52,glass)
   f.box(x-1.63,-.5,.04,.32,s.height+.23,.23,factory?brick:cream)
  }
  if(i!==main&&!(main===3&&i===2)&&!(factory&&i===3))return
  const span=min(18,w-.5)
  f.box(0,-1,.19,span,5.84,.39,color)
  for(const x of [-3.4,0,3.4])door(f,x,3,3.28,.4)
  f.box(0,3.35,.8,span,.32,1.67,color)
  f.panel(0,3.39,1.65,span,.1,gold)
  label(s,f,text,0,3.72,span-.4,1.66,color,white,.43)
  for(const x of [-.4,.4]){
   f.panel(x*span,.42,.41,2,2.69,cream)
   f.panel(x*span,.58,.43,1.78,2.36,brick)
   arc(s,f,x*span,1.76,.78,gold,.46)
  }
 })
}
function kiln(s){
 walls(s,(f,w)=>{
  f.box(0,6.6,0,w,.39,.62,0x743c31)
  for(let x=2.2-w/2;x<w/2-2;x+=4.4){
   arch(s,f,x,.12,3,4.8,0xd18c60)
   arch(s,f,x,.12,2.45,4.44,0x503737,.11)
  }
 })
 // The chimney of the old Salid works, inside the kiln footprint.
 const x=1357,z=-2073
 s.b.pole(x,6,z,2.87,26,brick,1.49,x,z,12)
 for(let j=0;j<6;j++){
  const r=2.93-.21*j
  s.b.pole(x,8+4*j,z,r,.22,coal,r,x,z,12)
 }
 s.b.pole(x,31.4,z,1.83,1.25,0x8e422d,1.94,x,z,12)
}
function hospital(s,main,text,heart){
 const h=s.height,col=heart?0x327b84:0x577169
 walls(s,(f,w,i)=>{
  f.box(0,h-.3,0,w,.35,.43,cream)
  if(w<5)return
  for(let y=4.5;y<h-2;y+=3.21){
   f.panel(0,y,.04,w-.7,1.92,col)
   const count=floor(w/3.5)
   for(let j=0;j<count;j++){
    const x=(j-(count-1)/2)*(w-.7)/count
    f.panel(x,y+.13,.07,(w-.7)/count-.32,1.66,glass)
    f.panel(x,y,.1,.11,1.91,white)
   }
   f.panel(0,y-.2,.14,w,.21,cream)
  }
  if(i!==main&&!(heart&&i===8))return
  f.box(0,-1,.18,15,h+1.6,.47,white)
  for(const x of [-6.6,6.6])f.panel(x,.01,.43,1.05,h,col)
  const y=h-5.8
  f.panel(0,y,.45,4.44,4.44,blue)
  for(const x of [-1,1])f.panel(x,y+.55,.47,.71,3.34,white)
  f.panel(0,y+1.89,.48,2.11,.66,white)
  if(heart)for(let k=8;k<y-1;k+=3.21)f.panel(0,k,.45,9.43,1.64,glass)
  door(f,0,6,3.58,.44)
  f.box(0,3.54,1.05,16,.39,2.28,col)
  label(s,f,text,0,4.16,11.8,1.78,white,col,.51)
 })
}
function cross(f,h){
 f.box(0,h,-.38,.22,2.82,.22,coal)
 f.box(0,h+1.6,-.38,1.68,.22,.24,coal)
}
function church(s,main,rose){
 const h=s.height
 walls(s,(f,w,i)=>{
  f.box(0,h-.28,0,w,.33,.79,cream)
  if(i!==main){
   for(let x=2-w/2;x<w/2-1.3;x+=4.1){
    arch(s,f,x,6.7,1.72,4.82,cream)
    arch(s,f,x,6.92,1.34,4.32,glass,.12)
    f.box(x-1.55,-.81,.08,.51,h+.51,.32,rose?brick:stone)
   }
   return
  }
  const top=rose?3.9:2.6
  // A solid pediment, with both returns visible in a three-quarter view.
  gable(s,f,0,h,w,top,cream,.14)
  gable(s,f,0,h+.25,w-1.1,top-.69,rose?brick:stone,.16)
  for(const d of [-1,1]){
   const x=d*w/2
   s.b.quad(f.xyz(x,h,.14),f.xyz(0,h+top,.14),f.xyz(0,h+top,-4),f.xyz(x,h,-4),brick)
  }
  cross(f,h+top)
  for(const u of [-.46,-.22,.22,.46])f.box(u*w,-.52,.11,.44,h+.44,.39,cream)
  arch(s,f,0,-.6,3.76,6.2,cream)
  arch(s,f,0,-.6,3.02,5.72,0x573831,.11)
  if(rose){
   crest(s,f,0,9.21,2.11)
   for(const u of [-.34,.34])arch(s,f,u*w,.2,1.48,3.79,0x472e27)
  }else{
   arch(s,f,0,7,3.25,4.85,cream)
   arch(s,f,0,7.26,2.84,4.28,glass,.14)
   f.box(0,5.67,.17,4.5,.39,.61,cream)
  }
 })
}
function family(s){
 walls(s,(f,w)=>{
  f.panel(0,.35,.06,w,3.01,0x6e5140)
  for(let x=.35-w/2;x<w/2;x+=1.17)f.box(x,-.3,.14,.23,7.47,.36,stone)
 })
 const entrance=s.wall(13)
 entrance.box(0,-1,.26,7.8,5.17,.54,0x735138)
 for(const x of [-1.52,1.52])door(entrance,x,2.84,3.8,.56)
 entrance.box(0,4,.72,8.4,.31,1.73,cream)
 for(let i=0;i<4;i++)entrance.box(0,-.96,.81+i*.34,7.92,.98-i*.16,.39,stone)
 entrance.box(0,4.52,.19,.19,2.14,.36,slate)
 entrance.box(0,5.83,.19,1.38,.19,.36,slate)
 // Intersecting stepped shells at Fratte, independent centres and crowns.
 for(const [x,z,r,h] of [[1498,-2824,11.1,12],[1512,-2817,10.7,15],[1509,-2838,12,18]]){
  for(let i=0;i<8;i++){
   const radius=r*(1-.105*i),y=5+i*h/8
   s.b.pole(x,y,z,radius,h/8,0xb4a692,radius-.16,x,z,22)
   s.b.pole(x,y+h/8-.16,z,radius+.1,.18,0xe3d5bb,radius+.1,x,z,22)
  }
  s.b.pole(x,5+h,z,r*.27,.49,glass,.03,x,z,18)
 }
}
function tower(s){
 walls(s,(f,w,i)=>{
  f.box(0,9.76,0,w,.53,.74,stone)
  f.box(0,10.64,0,w,.39,.9,cream)
  for(let x=1-w/2;x<w/2;x+=2.05)f.box(x,9.13,.25,.5,.75,.49,0x96826a)
  for(const x of [-4,0,4]){
   f.panel(x,5,.06,.77,1.71,0x433d39)
   f.panel(x,6.71,.09,.94,.18,stone)
  }
  if(i===0){
   arch(s,f,0,-.52,2.78,4.29,0x49352c)
   for(let j=0;j<13;j++)f.box(j*.53-7,-.29,1.21,.56,.58+j*.37,2.43,stone)
   f.box(.38,-.3,1.21,1.87,5.14,2.43,stone)
  }
 })
 s.b.box(4206,10.9,1971,12,4,9,0xc6b491,.79)
 s.b.box(4206,14.89,1971,12.58,.24,9.51,cream,.79)
}
function poolEntrance(s){
 walls(s,(f,w,i)=>{
  f.box(0,5.43,0,w,.37,.48,blue)
  f.panel(0,.35,.06,w,3.54,glass)
  for(let x=.7-w/2;x<w/2;x+=2.46)f.box(x,-.56,.1,.23,4.71,.32,white)
  if(i===3){
   door(f,0,5.9,3.62,.31)
   f.box(0,3.58,.51,21,.32,1.22,blue)
   label(s,f,'PISCINA SIMONE VITALE',0,3.95,19,1.47,blue,white)
  }
 })
}
function sport(s,main,text,pool){
 const col=pool?0x167e9e:0x802d41,h=s.height
 walls(s,(f,w,i)=>{
  f.panel(0,3.94,.04,w,h-4.44,pool?glass:0x6593a3)
  for(let x=1-w/2;x<w/2;x+=2.8)f.box(x,-.3,.07,.29,h+.4,.35,cream)
  f.box(0,3.62,.08,w,.4,.45,col)
  f.box(0,h-.25,0,w,.34,.67,white)
  if(i===main){
   door(f,0,5.4,3.45,.29)
   f.box(0,3.4,.69,w,.29,1.64,col)
   label(s,f,text,0,3.86,min(w,19),1.98,col,white,.5)
  }
  if(pool&&w>7){
   for(let j=0;j<3;j++)for(let k=0;k<12;k++){
    const p=t=>f.xyz((t/12-.5)*w,6.39+j*.68+sin(t*PI/3)*.33,.33)
    const a=p(k),b=p(k+1)
    s.b.quad(a,b,[b[0],b[1]+.17,b[2]],[a[0],a[1]+.17,a[2]],white)
   }
  }
  if(!pool&&i===main){
   const p=(j,d)=>f.xyz(-w*cos(j*PI/16)/2,h+4.4*sin(j*PI/16),-d)
   for(let j=0;j<16;j++){
    s.b.quad(p(j,0),p(j+1,0),p(j+1,54),p(j,54),j%2?0xa9bbc0:0xc2ced0)
    for(const d of [0,54])s.b.tri(f.xyz(0,h,-d),p(j,d),p(j+1,d),col)
   }
  }
 })
}
function irno(s){
 walls(s,(f,w,i)=>{
  f.box(0,8.7,0,w,.33,.85,cream)
  for(let x=1.8-w/2;x<w/2-1;x+=3.5){
   f.panel(x,5,.04,1.57,2.51,slate)
   f.panel(x,4.84,.07,1.93,.19,white)
  }
  if(i===5||i===0||i===6){
   door(f,0,3.35,3.2)
   f.box(0,3.14,.55,w,.27,1.21,slate)
   label(s,f,'Salerno Irno',0,3.52,9,1.56,0x103577,white,.31)
  }
 })
}
function rescue(s){
 const f=s.wall(3)
 for(let j=-1;j<=1;j++){
  const x=j*6.86
  f.box(x,.01,.05,6.17,5.05,.14,0xb62220)
  for(let k=1;k<11;k++)f.panel(x,k*.44,.14,6.11,.039,0x701f21)
  for(const u of [-1,0,1]){
   f.panel(x+u*1.72,2.55,.16,1.56,.84,slate)
   f.panel(x+u*1.72,8.13,.09,1.31,1.88,glass)
  }
  f.panel(x,1.49,.18,6.1,.18,cream)
 }
 label(s,f,'VIGILI DEL FUOCO   115',0,5.47,20,1.89,0x931c1b,white)
 walls(s,(f,w)=>f.box(0,10.76,0,w,.28,.59,cream))
}
function novotel(s){
 walls(s,(f,w,i)=>{
  f.box(0,22.58,0,w,.44,.49,white)
  f.panel(0,-2,.04,w,6.19,slate)
  for(let y=4.6;y<21;y+=3.28){
   const n=max(1,floor(w/3.6))
   for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*w/n
    f.panel(x,y,.08,w/n*.75,2.41,glass)
    f.panel(x,y+.09,.1,.13,2.33,cream)
   }
   f.panel(0,y-.27,.12,w,.18,0x889da8)
  }
  if([18,0,6,12,9].includes(i)){
   label(s,f,'NOVOTEL',0,19.37,min(w,13),2.7,0x223861,white)
   f.box(0,3.54,.48,w,.26,1.06,blue)
   if(w>8){
    door(f,0,4.32,3.46)
    label(s,f,'NOVOTEL',0,3.82,7.8,1.48,0x223861,white)
   }
  }
 })
}
function store(s,main,text,col,accent){
 const h=s.height,burger=text==='BURGER KING',lidl=text==='LIDL',leroy=text==='LEROY MERLIN'
 walls(s,(f,w,i)=>{
  const entry=i===main
  f.box(0,h-.46,0,w,.48,.56,col)
  f.panel(0,h-1.06,.08,w,.55,accent)
  if(w<8)return
  if(burger||entry||w>40){
   const n=min(25,floor(w/3))
   for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*w/n
    f.panel(x,-.41,.06,w/n-.2,4.01,glass)
    f.panel(x,1.82,.07,w/n-.2,.13,stone)
    if(burger)f.box(x,.49,.11,.21,3.19,.25,0x633f31)
   }
  }
  if(!entry&&!(burger&&i===1||!burger&&w>60))return
  const width=burger?11:lidl?9:min(32,w*.7)
  const base=burger?3.15:4
  f.box(0,-.86,.24,width,base+1.11,.51,col)
  door(f,0,6,base-.25,.53)
  f.box(0,base-.25,.87,width+.61,.3,1.83,accent)
  if(leroy)gable(s,f,0,base,width,8,col,.52)
  if(lidl){
   f.box(0,base,.31,5.14,5.15,.62,col)
   f.sign(0,base+.14,.64,4.85,4.85,0,ctx=>{
    ctx.fillStyle='#194f9d';ctx.fillRect(0,0,512,128)
    ctx.scale(4,1);ctx.fillStyle='#ffdc34';ctx.beginPath();ctx.arc(64,64,61,0,2*PI);ctx.fill()
    ctx.fillStyle='#194f9d';ctx.font='900 41px Arial';ctx.textAlign='center';ctx.fillText('LIDL',64,79,107)
   })
  }else{
   const ht=burger?2.36:4.25
   f.box(0,base,.31,width,ht,.62,col)
   label(s,f,text,0,base+.1,width-.4,ht-.22,col,white,.65)
  }
 })
}
function mill(s){
 walls(s,(f,w,i)=>{
  f.box(0,14.46,0,w,.58,.52,brick)
  f.panel(0,6,.06,w,3.97,glass)
  for(let j=1-w/2;j<w/2;j+=5.8)f.box(j,-.5,.12,.58,14.96,.29,cream)
  if(i===1||i===5)label(s,f,'ANTONIO AMATO',0,9.98,33,4.38,0x9b2327,cream,.35)
 })
 for(let j=0;j<6;j++){
  const x=7905+j*8,z=3184+j*3.47
  s.b.pole(x,14,z,4.19,14,stone,4.19,x,z,12)
  s.b.pole(x,28,z,4.24,2.46,brick,.74,x,z,12)
 }
}
function greenhouse(s){
 walls(s,(f,w)=>{
  f.box(0,2.98,0,w,.22,.29,cream)
  f.box(-w/2,-.33,0,.2,3.54,.22,cream)
  f.panel(0,.35,.06,w-.14,2.45,0x497e78)
 })
 for(const [x,z,r] of [[3745,1030,6.1],[3751,1039,7.6],[3759,1036,5.8]]){
  s.b.pole(x,3.1,z,r,3.17,0x9bcfc6,.74,x,z,10)
  for(let i=0;i<10;i++){
   const a=i*PI/5
   s.b.pole(x+r*cos(a),3.1,z+r*sin(a),.11,3.2,cream,.11,x+.74*cos(a),z+.74*sin(a))
  }
 }
}
function kiosk(s){
 walls(s,(f,w)=>{
  f.panel(0,1,.05,w-.18,1.63,slate)
  f.box(0,1,.18,w,.14,.53,cream)
 })
 s.b.pole(3846,2.84,1051,5.64,1.9,0xb75732,.35,3846,1051,8)
}

function flags(s,f,y,v){
 for(const side of [-1,1]){
  const u=side*1.6,[x,,z]=f.xyz(u,0,v)
  s.b.pole(x,y,z,.045,2.9,slate)
  for(let i=0;i<3;i++){
   const k=u+i*.39
   const pt=(d,h)=>f.xyz(d,y+h-.23*(d-u),v+.06+.12*sin(4*(d-u)))
   s.b.quad(pt(k,1.9),pt(k+.39,1.9),pt(k+.39,2.77),pt(k,2.77),side<0?[0x13734b,white,0xcf382c][i]:blue)
  }
 }
}
// The entrance on Via Stanzione is across a sloping courtyard from
// the classrooms. Follow its grade independently of the school floor.
function deSanctis(s){
 const red=0x9b3b33
 walls(s,(f,w)=>{
  f.panel(0,16,.21,w,.34,cream)
  if(w<2.1)return
  const n=Math.ceil(w/4.7),d=w/n
  for(let j=0;j<n;j++){
   const u=(j-(n-1)/2)*d
   f.panel(u-d/2+.18,-2,.15,.35,18,red)
   for(let y=1;y<15;y+=4){
    f.panel(u,y,.08,d-.43,2.52,slate)
    f.panel(u,y+.19,.11,d-.72,2,glass)
    f.panel(u,y,.13,.09,2.41,cream)
    f.panel(u,y-.19,.17,d-.35,.16,stone)
   }
  }
 })
 const gate=s.frame(2790,-470,1.22,40),h=s.Y(2790,-470)
 for(const side of [-1,1]){
  gate.box(side*6,h-2,0,.82,6.32,.82,red)
  for(let j=0;j<20;j++){
   const u=side*(6.54+j*.59),[x,,z]=gate.xyz(u,0,0),y=s.Y(x,z)
   gate.panel(u,y-.73,0,.62,1.18,stone)
   gate.panel(u,y+.43,0,.088,1.61,slate)
   gate.panel(u,y+1.92,0,.62,.1,slate)
  }
 }
 gate.box(0,h+3.45,0,13.4,1.5,.9,red)
 label(s,gate,'LICEO  F. DE SANCTIS',0,h+3.6,13,1.19,red,white,.47)
 // A planted strip on each side frames the walk to the school.
 for(const x of [2798,2808,2818,2828,2838]){
  for(const z of [-481,-457]){
   const y=s.Y(x,z)
   s.b.box(x,y-.8,z,6.41,1.13,2.4,stone)
   s.b.box(x,y+.27,z,6.05,.57,2.17,0x538449)
   s.b.pole(x,y+.52,z,.23,3.54,0x835d43,.15,x,z,6)
   s.b.ball(x,y+4.49,z,2.76,2.33,2.36,x%4?0x527b44:0x6a9448,6)
  }
 }
 const path=(x,z)=>[x,s.Y(x,z)+.16,z]
 for(let x=2786;x<2850;x+=4){
  const z=-470+(x-2790)*.112
  s.b.quad(path(x,z-5),path(x,z+5),path(x+4,z+5.448),path(x+4,z-4.552),0xc7b19c)
 }
}
function campus(s,main,name,color,kind,prefix){
 const h=s.height,art=kind==='art',primary=kind==='primary',tech=kind==='tech',severi=kind==='severi'
 const palette=[0xffb028,0xcd5240,0x307e98,0x48a08d]
 walls(s,(f,w,i)=>{
  f.box(0,h-.3,0,w,.34,.58,cream)
  f.panel(0,-5,.03,w,5.93,stone)
  if(w<3)return
  const n=max(1,floor(w/(tech?7.4:5.54))),span=w/n,rows=h>15?4:3
  const level=(h-.91)/rows
  for(let j=0;j<n;j++){
   const u=(j-(n-1)/2)*span
   if(art||kind==='brick'||tech)f.box(u-span/2+.24,-2,.05,.43,h+1.6,.38,art?palette[j%4]:tech?slate:brick)
   for(let k=0;k<rows;k++){
    const y=1.2+k*level
    f.panel(u,y,.07,span-.84,level*.69,severi?0x782d2c:primary?palette[(j+k)%4]:color)
    f.panel(u,y+.13,.097,span-1.11,level*.69-.31,(j+k)%3?slate:glass)
    const div=severi?5:3
    for(let d=1;d<div;d++)f.panel(u+(span-1.11)*(d/div-.5),y+.08,.126,.09,level*.69-.19,severi?brick:stone)
    if(primary||art)f.panel(u,y-.31,.129,span-.84,.41,palette[(j+3*k)%4])
   }
   if(tech&&i===1){
    const p=(a,y)=>f.xyz(u+a,y,.27)
    s.b.quad(p(-span/2,h),p(-span/2+.27,h),p(span/2,1.3),p(span/2-.27,1.3),cream)
   }
  }
  if(i!==main)return
  const width=min(15.8,w-.9),d=kind==='steps'?2.15:1.04
  f.box(0,-2,.15,width,6.51,.32,color)
  for(const a of [-1,0,1])door(f,a*3.23,2.99,3.55,.34)
  for(const side of [-1,1])f.box(side*(width*.5-.37),-1.3,d-.18,.38,4.91,.37,color)
  f.box(0,3.45,d/2,width+.42,1.51,d,color)
  const school={comprensivo:'I.C.',severi:'LICEO SCIENTIFICO',steps:'LICEO STATALE',primary:'SCUOLA PRIMARIA',brick:'LICEO SCIENTIFICO',tech:'ISTITUTO TECNICO',middle:'SCUOLA MEDIA',art:'LICEO ARTISTICO',hotel:'ALBERGHIERO'}[kind]
  label(s,f,(prefix??school)+'   '+name,0,3.58,width-.12,1.22,white,color,d+.04)
  if(kind==='steps')for(let k=0;k<4;k++)f.box(0,-.5,k*.46+.61,10.1,1.07-.14*k,.47,stone)
  if(art)for(let k=0;k<6;k++)f.box((k-2.5)*1.85,h-.4,-1.7,1.42,1.5+sin(k*.91),2.88,palette[k%4])
  flags(s,f,4.85,d-.17)
 })
}
function barracks(s,main,text,color){
 const fire=main===32,h=s.height
 walls(s,(f,w,i)=>{
  f.box(0,h-.24,0,w,.27,.54,cream)
  f.panel(0,-3,.03,w,4.15,stone)
  if(w<3.2)return
  const n=max(1,floor(w/4.7))
  for(let j=0;j<n;j++){
   const u=(j-(n-1)/2)*w/n
   for(let y=1.38;y<h-2.1;y+=3.96){
    if(main===3)arch(s,f,u,y,1.82,2.75,slate)
    else f.panel(u,y,.09,2.67,2.08,glass)
    f.panel(u,y,.13,.11,2.13,stone)
    f.panel(u,y-.22,.13,2.79,.22,cream)
   }
  }
  if(fire&&[26,27,28,30,32,33,18,19,20].includes(i)){
   const doors=floor(w/5)
   for(let j=0;j<doors;j++){
    const u=(j-(doors-1)/2)*w/doors
    f.panel(u,-.58,.22,4.72,5.81,color)
    for(let k=1;k<11;k++)f.panel(u,k*.46,.24,4.65,.05,0x71302a)
    for(const a of [-1,0,1])f.panel(u+a*1.44,2.8,.26,1.33,.75,slate)
   }
  }
  if(i!==main)return
  const d=main===3?.28:1.12,y=fire?5.25:3.72
  if(!fire){
   f.box(0,-2,.16,9,6.24,.39,stone)
   door(f,0,5.28,3.71,.38)
   for(let j=-7;j<=7;j++)f.panel(j*.35,-.84,.49,.06,4.49,ironColor)
  }
  f.box(0,y,d/2,12.4,1.72,d,color)
  f.panel(0,y+.04,d+.04,12.32,.14,main===19?gold:0xd43a3b)
  label(s,f,text,0,y+.25,12.01,1.31,color,white,d+.063)
  flags(s,f,y+1.72,d-.15)
  if(main===19||main===11)for(const side of [-1,1]){
   const u=side*6.92
   f.box(u,-1,8,1,4.48,1,stone)
   f.box(u,-.52,4,.34,1.31,8,stone)
   f.box(u+side*2.9,-.51,8,5.63,1.39,.42,stone)
   f.box(u,3.41,8,1.16,.33,1.16,color)
   for(let j=0;j<23;j++)f.box(u+side*(.57+j*.22),-.81,8,.084,3.9,.11,ironColor)
   f.box(u+side*2.9,2.93,8,5.59,.12,.19,ironColor)
  }
 })
}
const ironColor=0x505c60
function museum(s){
 walls(s,(f,w,i)=>{
  f.box(0,14.96,0,w,.41,.61,cream)
  if(w<3)return
  const n=max(1,floor(w/4.26))
  for(let j=0;j<n;j++){
   const x=(j-(n-1)/2)*w/n
   arch(s,f,x,-1,2.88,6,0x755543)
   arch(s,f,x,6.92,1.86,3.64,slate)
   f.box(x,6.71,.1,2.16,.25,.49,cream)
   f.panel(x,12.22,.06,1.65,1.47,ironColor)
  }
  if(i===9||i===1){
   f.box(0,-1,.21,6,6,.47,stone)
   arch(s,f,0,-1,3.92,5.42,slate,.51)
   label(s,f,'MUSEO ARCHEOLOGICO',0,4.72,10.38,1.45,0x762f32,white,.56)
   for(const side of [-1,1])f.panel(side*4.83,6.32,.32,1.28,6.62,0x97393b)
  }
 })
}

// Mercatello. The glazed lantern sits above the shorter nave, visible
// over the palms from the play area and from the metro approach.
function santaMaria(s){
 const roof=0x465b62,plaster=0xfff8ea,blueGlass=0x39567b
 function lights(f,w,n,y,h){
  const pitch=w/n
  for(let i=0;i<n;i++){
   const x=(i+.5)*pitch-w/2
   const pt=(u,v,d)=>f.xyz(x+u*pitch,y+h*v,d)
   s.b.quad(pt(-.23,0,.1),pt(.23,0,.1),pt(.36,.88,.1),pt(-.36,.88,.1),blueGlass)
   s.b.tri(pt(-.36,.88,.1),pt(.36,.88,.1),pt(0,.94,.1),blueGlass)
   f.panel(x,y,.13,.057,h*.91,slate)
   s.b.tri(pt(-.74,-.24,.19),pt(-.28,-.24,.19),pt(-.5,1.31,.19),stone)
   s.b.tri(pt(-.5,-.24,.2),pt(-.28,-.24,.2),pt(-.5,1.31,.2),plaster)
  }
 }
 walls(s,(f,w,i)=>{
  f.box(0,10.89,0,w,.33,.41,plaster)
  f.panel(0,-3,.03,w,4,stone)
  lights(f,w,Math.round(w/3.3),6.36,3.98)
  if(i===7){
   f.box(0,4.78,.78,15.2,.37,2.1,plaster)
   for(const j of [-1,0,1]){
    f.panel(4.4*j,.12,.08,3.52,4.59,slate)
    for(const k of [-1,1])f.panel(4.4*j+k*.82,.17,.11,1.57,4.41,0x714431)
   }
   for(const x of [-7,-2.16,2.16,7])f.box(x,-1,1.48,.46,5.82,.46,plaster)
   for(let j=0;j<5;j++)f.box(0,-1.4,1.03+j*.55,16.3,1.72-.11*j,.59,stone)
   label(s,f,'SANTA MARIA A MARE',0,5.22,10,.91,plaster,slate)
  }
 })
 const a=1.22,x=3786,z=1357
 s.b.box(x,11.1,z,13.3,4.97,13.3,plaster,a)
 for(let i=0;i<4;i++){
  const angle=a+i*PI/2
  const side=s.frame(x-sin(angle)*6.66,z+cos(angle)*6.66,angle,13.3)
  lights(side,12.76,7,11.2,4.13)
  side.box(0,15.86,0,13.96,.29,.69,cream)
  for(let j=0;j<14;j++){
   const p=u=>side.xyz(u,16.14,.28)
   s.b.tri(p(j-7),p(j-6),[x,23.49,z],j%2?roof:0x52686c)
  }
 }
 s.b.pole(x,23.3,z,.093,2.87,slate)
 s.b.box(x,25.25,z,1.55,.14,.14,slate,a)
}
function cappella(s){
 const f=s.wall(1),w=f.length
 walls(s,(wall,l,i)=>{
  wall.panel(0,-3,.023,l,4,stone)
  wall.box(0,8.52,0,l,.19,.3,cream)
  if(i!==1&&l>6)arch(s,wall,0,4.72,1.88,2.89,slate)
 })
 for(const side of [-1,1])f.box(side*(w*.5-.51),-.9,.015,.71,9.43,.35,0xede0c7)
 f.panel(0,-.32,.08,3.9,4.55,stone)
 for(const side of [-1,1])f.panel(side*.85,-.22,.13,1.66,4.1,0x2a5446)
 arch(s,f,0,5.13,2.83,2.61,slate,.15)
 for(let j=-4;j<=4;j++)f.panel(j*.29,5.13,.19,.052,2.55-j*j*.04,stone)
 for(const depth of [0,-14])gable(s,f,0,8.6,w,2.51,0xfff6df,depth)
 for(const side of [-1,1]){
  const p=(u,v)=>f.xyz(u,11.16-Math.abs(u)*5/w,v)
  const u=side*(w*.5+.17)
  s.b.quad(p(0,.16),p(u,.16),p(u,-14),p(0,-14),brick)
 }
 f.box(0,11,-.1,.145,1.94,.145,slate)
 f.box(0,12.24,-.1,1.11,.14,.14,slate)
}
