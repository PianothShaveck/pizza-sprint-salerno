/* Each key is the OSM way in salerno.json. Wall numbers follow the surveyed
   polygon. Make the characteristic profile legible before adding lettering. */
const cream=0xffefd0,stone=0xd6c6ad,slate=0x263e50,glass=0x44708a,blue=0x235594,
 brick=0xa94e36,gold=0xf5b541,coal=0x202935,white=0xf9fcf6
const {min,max,cos,sin,PI,floor}=Math

// The street strips are wider than the surveyed kerbs on some corners.
// Recess the render mesh only, keeping camera and map footprints intact.
const setbacks=new Map([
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
export const entranceWall=new Map([[278197917,13],[93566559,3],[103494310,0],[124049466,9],[124115551,1],
 [195208566,3],[195154617,6],[109373058,7],[109259984,3],[109372946,2]])

export const architecture=new Map([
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
