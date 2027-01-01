import {crown} from './quartieri.js'
// The selected wall follows the vertex order in the bundled OSM snapshot.
// Buildings share a small vocabulary of mouldings, doors and arches.
const {sin,cos,min,max,floor,PI}=Math
const marble=0xffeed1,stone=0xc6b49b,wood=0x613d2e,tile=0xa35036,
 slate=0x273b4d,sea=0x166c86,gold=0xf5c15d,glass=0x497380,white=0xf8f8ef
export function patrimonio({walls,arch,gable,crest,door,label,church,palace,hospital,sport,campus}){
 // The Barra wraps around a recessed forecourt. Keep both projecting
 // wings aligned with the street, including the side facing the start.
 function barra(s){
  const stucco=0xfff1d8,belt=0xf6dfbd,iron=0x354554
  walls(s,(f,w,i)=>{
   const main=i===3,street=i<=6
   const bays=main?19:max(1,Math.round(w/3.62)),span=w/bays
   f.panel(0,-4,.02,w,4.59,0xab9b88)
   f.panel(0,.59,.03,w,3.98,belt)
   if(street)for(let k=1;k<7;k++)f.panel(0,.59+k*.56,.045,w,.036,0xe2c5a5)
   f.box(0,4.57,.12,w,.25,.49,stucco)
   f.panel(0,4.28,.075,w,.12,0xcfac8c)
   f.box(0,s.height-.31,.1,w,.34,.78,stucco)
   f.panel(0,s.height-.74,.07,w,.19,belt)
   for(const side of [-1,1])f.panel(side*(w/2-.23),4.61,.058,.46,9.28,stucco)
   for(let j=0;j<bays;j++){
    const x=(j-(bays-1)/2)*span
    if(main&&Math.abs(x)<4.4)continue
    const [X,,Z]=f.xyz(x,0,.2)
    const step=street?min(1.14,max(0,s.Y(X,Z)+.20)):0
    for(let k=0;k<3;k++){
     const rise=k?0:step,y=1+k*4.25+rise
     f.panel(x,y-.1,.08,1.97,3.04-rise,stucco)
     f.panel(x,y,.10,1.6,2.77-rise,iron)
     f.panel(x,y+.10,.12,1.4,2.5-rise,glass)
     if(!street)continue
     f.panel(x,y,.14,.08,2.71-rise,0xab9481)
     f.panel(x,y+1.62-rise*.55,.15,1.48,.078,0xc1ac94)
     const shutter=(.28+((i+3*j+2*k)%5)*.24)*(1-rise*.28)
     f.panel(x,y+2.73-rise-shutter,.17,1.54,shutter,0xddd8c9)
     f.panel(x,y+2.7-rise-shutter,.18,1.56,.04,0x826957)
     f.panel(x,y-.19,.22,2.11,.15,stucco)
     if(k===1){
      f.panel(x,y+2.91,.24,2.25,.16,stucco)
      gable(s,f,x,y+3.06,2.2,.46,stucco,.32)
      gable(s,f,x,y+3.07,1.66,.28,0xdbaf92,.33)
     }
    }
   }
   if(!main)return
   f.panel(0,0,.2,9.98,13.7,belt)
   for(const x of [-3.34,0,3.34]){
    arch(s,f,x,-.32,2.64,4.5,stucco,.26)
    arch(s,f,x,-.30,2.3,4.27,iron,.29)
    door(f,x,2.1,2.88,.32)
    arch(s,f,x,4.65,2.38,4,stucco,.26)
    arch(s,f,x,4.67,2.05,3.79,glass,.3)
    f.panel(x,4.72,.35,.08,3.68,stucco)
    f.panel(x,9.35,.27,2.16,3.35,stucco)
    f.panel(x,9.54,.29,1.83,2.95,iron)
   }
   for(const x of [-4.78,-1.67,1.67,4.78]){
    f.box(x,2.05,.51,.5,4.19,.66,stucco)
    f.box(x,3.95,.74,.72,.45,1.02,stucco)
    f.box(x,8.96,.28,.44,8.85,.54,stucco)
   }
   f.box(0,4.39,.8,10.43,.39,1.71,stucco)
   f.box(0,5.47,1.55,10.38,.13,.26,stucco)
   for(let k=-15;k<=15;k++)f.panel(k*.33,4.55,1.6,.14,.9,stucco)
   label(s,f,'G. BARRA',0,4.27,4.2,1.13,stucco,iron,1.72)
   for(const a of [-1,1]){
    const [x,y,z]=f.xyz(a*1.83,5.33,1.45),[X,,Z]=f.xyz(a*2.88,7.77,2.69)
    s.b.pole(x,y,z,.048,2.44,iron,.034,X,Z)
    const point=(k,d)=>f.xyz(a*(2.88+k*.44),7.77-d-k*.21,2.69+sin(k*1.65)*.23)
    for(let k=0;k<3;k++)s.b.quad(point(k,0),point(k+1,0),point(k+1,1.37),point(k,1.37),a<0?[0x168055,white,0xd13631][k]:0x254882)
   }
  })
 }
 function gallery(s,main,title,style,rose=false){
  const h=s.height,tufo=style==='tufo',portico=style==='portico'
  walls(s,(f,w,i)=>{
   f.panel(0,-6,.025,w,6.85,stone)
   f.box(0,h-.53,-.01,w,.52,.67,marble)
   if(w<2.6)return
   const n=max(1,floor(w/(tufo?4.7:3.95))),spacing=w/n
   const floors=max(1,Math.round((h-5.3)/3.83)),step=(h-5.3)/floors
   f.panel(0,4.52,.04,w,.21,marble)
   for(let j=0;j<n;j++){
    const u=(j-(n-1)/2)*spacing
    if(portico||i===main&&tufo){
     arch(s,f,u,-.6,spacing-.28,4.98,marble)
     arch(s,f,u,-.6,spacing-.78,4.61,wood,.11)
     f.panel(u,0,.13,.12,3.04,stone)
    }else{
     f.panel(u,1.3,.05,1.37,2.1,slate)
     for(let k=-2;k<=2;k++)f.panel(u+k*.24,1.31,.08,.04,2.1,stone)
     f.panel(u,1.18,.083,1.66,.15,marble)
    }
    for(let k=0;k<floors;k++){
     const y=5+k*step
     if(rose&&i===main&&k===2&&j===Math.floor(n/2)){
      crest(s,f,u,y+1.18,1.07)
     }else if(tufo&&i===main&&k<2){
      arch(s,f,u,y,3.53,3.49,stone)
      for(let t=-1;t<=1;t++)arch(s,f,u+t*.94,y+.15,.81,2.49-.34*Math.abs(t),slate,.14)
      for(let a=0;a<12;a++){
       const p=(j,r)=>f.xyz(u+r*cos(j*PI/12),y+1.6+r*sin(j*PI/12),.18)
       s.b.quad(p(a,1.51),p(a,1.82),p(a+1,1.82),p(a+1,1.51),a%2?marble:0x8c8172)
      }
     }else{
      f.panel(u,y,.06,1.83,step-.73,marble)
      f.panel(u,y+.11,.09,1.52,step-1.09,slate)
      f.panel(u,y+.14,.12,.08,step-1.11,stone)
      if(i===main&&k===0&&style!=='museum')gable(s,f,u,y+step-.73,2.21,.61,marble)
      if(style==='shutters'&&i===main)for(const d of [-1,1])f.panel(u+d*1.16,y,.11,.68,step-.86,0x456655)
     }
     f.panel(u,y-.16,.19,min(3.43,spacing-.14),.2,marble)
    }
   }
   if(i!==main)return
   if(!tufo){
    const W=min(w-1.1,4.05)
    arch(s,f,0,-.52,W+.74,5.26,marble,.16)
    arch(s,f,0,-.53,W,4.87,wood,.18)
    for(const d of [-1,1]){
     f.panel(d*W*.24,.18,.2,W*.39,2.71,0x86543a)
     f.panel(d*.22,1.26,.21,.084,.65,gold)
    }
    f.box(0,4.63,.19,5.29,.21,.5,marble)
    for(let j=-8;j<=8;j++)f.panel(j*.29,4.8,.45,.05,.97,slate)
    f.panel(0,5.76,.45,4.88,.087,slate)
   }
   if(title)label(s,f,title,0,3.02,min(6.7,w-.18),.91,style==='museum'?0x74332c:marble,style==='museum'?white:slate,.245)
   if(style==='museum'&&w>9)for(const d of [-1,1]){
    f.panel(d*3.91,1.5,.18,1.12,4.21,d===1?0x943345:sea)
    crest(s,f,d*3.91,4.68,.37)
    for(let a=0;a<3;a++)f.panel(d*3.91,2.1+a*.26,.25,.78,.073,marble)
   }
  })
 }
 function belfry(s,f,x,z,w,h,color=stone){
  const [X,,Z]=f.xyz(x,0,z)
  f.box(x,s.height-.5,z,w,h-s.height+.5,w,color)
  for(const H of [h-4.9,h-.36])f.box(x,H,z,w+.57,.36,w+.57,marble)
  for(let i=0;i<4;i++){
   const a=f.a+PI*i/2
   const side=s.frame(X-sin(a)*w*.5,Z+cos(a)*w*.5,a,w)
   for(const u of [-.21,.21])arch(s,side,w*u,h-4.12,w*.34,3.17,slate)
  }
  s.b.pole(X,h,Z,w*.79,3.61,tile,.08,X,Z,8)
 }
 function barone(s){
  gallery(s,3,'','tufo',true)
  const f=s.wall(3)
  belfry(s,f,4,-4,6.67,27,0xd18d56)
  for(let j=0;j<9;j++)f.box((j-4)*2.1,s.height,-.21,1,.85,.58,stone)

 }
 function morte(s){
  const x=59.03,z=-1204.73,h=s.height
  walls(s,(f,w,i)=>{
   f.box(0,h-.49,0,w,.49,.58,marble)
   f.panel(0,.15,.046,w,.73,stone)
   if(i===9||i===8){
    arch(s,f,0,-.45,3.3,5.65,stone)
    arch(s,f,0,-.45,2.72,5.04,wood,.14)
    gable(s,f,0,5.03,3.7,1.1,marble)
    crest(s,f,0,7.23,.84)
   }else if(w>2.3)arch(s,f,0,4.5,1.42,3.01,glass)
  })
  for(let j=0;j<6;j++){
   const u=j*PI/12,v=u+PI/12
   s.b.pole(x,h+sin(u)*5,z,6.5*cos(u),5*(sin(v)-sin(u)),j%2?0x907963:0xa78364,6.5*cos(v),x,z,16)
  }
  s.b.pole(x,h+4.8,z,1.35,1.94,marble)
  s.b.pole(x,h+6.74,z,1.56,1.49,0x53756e,.04)
 }
 function atrium(s,main,style){
  const h=s.height
  walls(s,(f,w,i)=>{
   f.box(0,h-.33,0,w,.34,.47,marble)
   if(w<3)return
   const n=max(1,floor(w/3.2))
   for(let j=0;j<n;j++){
    const u=(j-(n-1)/2)*w/n
    arch(s,f,u,h-4.21,1.19,3.17,slate)
    if(i===main&&style==='corte'){
     if(j<n-1)f.box(u+w/n/2,-1,.052,.21,h-1,.16,stone)
     f.panel(u,5.08,.06,1.11,1.92,wood)
     arch(s,f,u,0,w/n-.36,4.52,stone)
     arch(s,f,u,-.08,w/n-.86,4.34,wood,.12)
    }else if(i!==main)f.panel(u,1.4,.11,.54,1.94,0x755446)
   }
   if(i!==main)return
   if(style==='corte'){
    f.panel(0,4.58,.08,w,.25,marble)
    label(s,f,'SAN PIETRO A CORTE',.18,4.27,5.63,.65,0x75442f,marble)
    belfry(s,f,5.2,-7.7,3.71,22.94)
    for(let j=0;j<13;j++)f.box(-5+j*.47,-.37,1.34,.49,.63+j*.238,2.41,stone)
    return
   }
   gable(s,f,0,h,w,3.41,style==='crocifisso'?white:stone)
   const top=f.xyz(0,h+3.45,0)
   for(const d of [-1,1])s.b.quad(top,f.xyz(w*d*.5,h,0),f.xyz(w*d*.5,h,-8),f.xyz(0,h+3.45,-8),tile)
   crest(s,f,0,h-1.17,1.2)
   for(const d of [-1,0,1]){
    const u=d*w*.305
    arch(s,f,u,-.55,3.43,5.51,marble)
    arch(s,f,u,-.57,2.8,5.11,wood,.12)
    if(style==='benedetto'){
     const [X,,Z]=f.xyz(u,0,1.02)
     s.b.pole(X,-.6,Z,.25,5.8,marble,.21)
    }
   }
   if(style==='benedetto')f.box(0,5.16,.52,w,.48,1.51,stone)
  })
 }
 function modern(s,main,accent,style){
  const h=s.height
  walls(s,(f,w,i)=>{
   f.box(0,h-.4,0,w,.44,.55,white)
   if(w<4)return
   const n=max(1,floor(w/3.65))
   for(let j=0;j<n;j++){
    const u=(j-(n-1)/2)*w/n
    f.panel(u,h*.3,.036,1.34,h*.6,accent)
    f.panel(u,h*.33,.067,1.06,h*.55,glass)
    for(let a=0;a<4;a++)f.panel(u,h*(.34+a*.132),.09,1.08,.087,white)
   }
   if(i!==main)return
   const W=min(15,w-.36)
   f.box(0,-1,.16,W,h+1,.34,style==='stair'?marble:white)
   for(let j=-3;j<=3;j++)f.panel(j*W/8,5.21,.36,W/8-.12,h-6.1,[accent,glass,sea,0x5ca7a5][Math.abs(j)])
   if(style==='stair')for(let j=0;j<7;j++)f.box(0,-.5,.52+j*.29,W-.44,1.79-j*.19,.35,stone)
   if(style==='spire')belfry(s,f,w*.33,-3.3,3.7,h+8.43,accent)
   door(f,0,6.71,4.41,.4)
   f.box(0,4.29,.64,W-.16,.34,1.4,accent)
   f.box(0,h-4,.55,.42,6.56,.31,stone)
   f.box(0,h-.17,.55,3.34,.37,.31,stone)
  })
 }

 function arcade(s,main,title,col,style){
  const high=style==='fabbrica',h=s.height
  walls(s,(f,w,i)=>{
   if(w<2.1)return
   f.panel(0,.01,.05,w,h-.2,glass)
   const n=max(1,floor(w/(high?5.8:3.8)))
   for(let j=0;j<n;j++){
    const u=(j-(n-1)/2)*w/n
    f.box(u-w/n*.5+.15,-.56,.04,.32,h+.51,.45,white)
    if(high){
     const y=5.1+sin(j*.8)*1.02+.32*(j%3)
     f.panel(u,y,.32,w/n-.13,h-y,white)
     for(let v=0;v<4;v++)f.panel(u-1.6+v*1.07,y+.6,.35,.42,h-y-1.1,stone)
    }else if(j%3===0)f.panel(u,4.27,.09,w/n-.35,h-4.4,col)
   }
   for(let j=5;j<h;j+=3.5)f.box(0,j,.18,w,.27,.54,white)
   if(i!==main)return
   const span=min(32,w-.6)
   f.box(0,-.7,.42,span,.94,.93,slate)
   for(let k=-1;k<=1;k++)door(f,4.1*k,3.8,3.96,.21)
   f.box(0,4,.9,span,.39,2,white)
   label(s,f,title,0,4.54,.87*span,min(3.42,h-4.64),col,white,.71)
  })
 }
 function picentina(s){
  const x=6712.13,z=4640.22
  s.b.pole(x,-3,z,6.34,14.61,0xb39c7c,5.54,x,z,16)
  s.b.pole(x,11.48,z,5.54,1.51,stone,6.21,x,z,16)
  s.b.pole(x,-1,z,6.59,2.7,0x907658,6.21,x,z,16)
  s.b.pole(x,1.67,z,6.35,.27,stone,6.34,x,z,16)
  s.b.pole(x,11.38,z,5.79,.32,0x806248,5.79,x,z,16)
  const gate=s.frame(x+5.73,z,-PI/2,4.5)
  arch(s,gate,0,2.6,2.56,4.11,stone,.34)
  arch(s,gate,0,2.66,2.1,3.8,wood,.37)
  gate.box(0,2.39,.16,2.67,.31,1.34,stone)
  const foot=s.Y(x+11.5,z)
  for(let j=0;j<14;j++){
   const h=2.7+(foot-2.7)*j/14
   gate.box(0,foot-.4,1.02+j*.35,2.52,h-foot+.4,.37,j%2?stone:0xc2aa85)
   for(const side of [-1,1])gate.box(side*1.35,foot-.4,1.02+j*.35,.27,h-foot+.86,.37,0x927453)
  }
  for(let k=0;k<8;k++)gate.panel((k-3.5)*.24,2.69,.39,.042,2.83,0x412f29)
  for(let i=0;i<11;i++){
   const a=PI*i*2/11
   const f=s.frame(x-sin(a)*5.31,z+cos(a)*5.31,a,3)
   f.box(0,12.92,0,2.4,1.62,1.43,0xac8e6e)
   f.panel(0,13.43,.74,.38,.77,wood)
   f.box(0,11.78,.53,1.09,1.23,.57,0x93724f)
   if(i%3===0)f.panel(0,6.14,.65,.71,2.05,slate)
   for(let j=0;j<5;j++){
    const y=2.21+(j+.53*sin(i*7+j))*1.78
    f.panel(sin(5*i+2*j)*1.21,y,.87-y*.052,1.55+.45*cos(i+j),.39,j%2?0xa78f73:0xc2ac8f)
   }
  }
  // Coastal scrub on the sandy setback. Keep the low foreground clear
  // along the sightline from Via Pastore to the tower.
  for(let i=0;i<60;i++){
   const a=i*2.39996,r=11+(i*29%43)
   const X=x+cos(a)*r,Z=z+sin(a)*r
   if(X<x-15||Z>z+32||Z<z-28||X>x&&Math.abs(Z-z)<5.4)continue
   const y=s.Y(X,Z)
   s.b.ball(X,y-.31,Z,4.2,.89,2.75,0xd1b47e,7)
   for(let j=-1;j<2;j++){
    const X1=X+j*1.52,Z1=Z+sin(i+j)
    const shade=i%2?[0x566338,0x788546,0x94a157]:[0x3e613e,0x57784a,0x7f9854]
    crown(s.b,X1,s.Y(X1,Z1)+.23,Z1,1.71,.89+.46*sin(i+j),1.53,shade,i*3+j,5,2)
   }
  }
  for(let j=0;j<62;j++){
   const X=x+11.65+j*.79
   gate.box(0,s.Y(X,z)-.13,X-x-5.73,2.32,.24,.77,j%3?0xb58d62:0xc9a475)
  }
  for(const d of [-1,1]){
   for(let j=0;j<=15;j++){
    const X=x+9+j*3.1,Z=z+d*(2.36+sin(j*.32)*.65),y=s.Y(X,Z)
    s.b.pole(X,y-.28,Z,.099,1.37,wood,.093,X,Z,6)
    if(j){
     const prev=Z-d*(sin(j*.32)-sin((j-1)*.32))*.65
     const f=s.frame(X-1.55,(Z+prev)*.5,Math.atan2(Z-prev,3.1),3.12)
     f.box(0,(y+s.Y(X-3.1,prev))*.5+.78,0,3.21,.1,.11,0xac814f)
    }
   }
  }
 }
 function ceramics(s){
  const f=s.wall(1)
  for(let j=0;j<11;j++){
   const u=4*(j-5)
   arch(s,f,u,.21,2.9,4.9,marble)
   arch(s,f,u,.14,2.54,4.68,wood,.11)
   if(j===5)continue
   const [x,,z]=f.xyz(u,0,1.54)
   const col=[sea,marble,tile,0x378985][j%4]
   s.b.pole(x,-.3,z,.41,1.2,col,.67)
   s.b.pole(x,.9,z,.67,.52,col,.21)
   s.b.pole(x,1.42,z,.21,.16,marble,.33)
  }
  f.box(0,5.69,0,f.length,.5,.77,tile)
  label(s,f,'MUSEO CITTÀ CREATIVA',0,4.03,12.6,1.42,sea,white)
 }
 function fratte(s){
  walls(s,(f,w,i)=>{
   f.box(0,8.48,0,w,.37,1.6,tile)
   for(const u of [-.32,0,.32]){
    f.panel(w*u,4.57,.05,1.8,2.81,marble)
    f.panel(w*u,4.68,.09,1.59,2.53,0x25443e)
    arch(s,f,w*u,-.51,2.71,4.08,marble)
    arch(s,f,w*u,-.51,2.31,3.87,slate,.12)
   }
   if(i===2||i===0)label(s,f,'Fratte',0,3.36,5.7,1.08,0x173b87,white)
  })
 }
 function harbour(s){
  palace(s,0,'GUARDIA COSTIERA',3,'post')
  const f=s.wall(0)
  for(let j=0;j<3;j++){
   const u=7.6+j*1.16
   f.panel(u,.28,.18,1.06,3.71,[tile,white,sea][j])
  }
  const [x,,z]=f.xyz(0,0,-3.3)
  s.b.pole(x,s.height,z,.13,7.52,slate,.075)
  f.box(0,s.height+6.6,-3.3,4.5,.15,.25,white)
  for(let j=-2;j<=2;j++)f.panel(j*.86,s.height+5.66,-3.29,.69,.79,[tile,gold,sea,white,0xa62433][j+2])
 }
 return [
  [93532950,[14.8,0xe0b57d,s=>modern(s,9,0xa15638,'spire')]],
  [103494312,[17,0xe0ae74,s=>gallery(s,13,'PINACOTECA','museum')]],
  [109260649,[14.4,0xf6b59c,barra]],
  [109260652,[22,0xffdca2,s=>palace(s,2,'SORGENTE DEGLI UBERTI',4,'liberty')]],
  [109261164,[19.63,0xe2bc82,s=>gallery(s,3,'MUSEO DIOCESANO','museum')]],
  [109261324,[17.6,0xe7d8bd,s=>palace(s,11,'GENIO CIVILE',3,'post')]],
  [124048441,[12.8,0xe7b68f,s=>modern(s,4,0x387a87,'stair')]],
  [146701200,[10.7,0x987959,picentina]],
  [195158427,[16.4,0xf2eee2,s=>campus(s,5,'REGIONE CAMPANIA',0x245d97,'tech','')]],
  [195166611,[11.95,0xb6b8bf,s=>arcade(s,0,'LA FABBRICA',0xcc492d,'fabbrica')]],
  [225206294,[9.8,0xd4e1e9,s=>arcade(s,9,'GALLERIA MEDITERRANEO',sea)]],
  [240350612,[15.3,0xe4cfa8,s=>church(s,4,false)]],
  [240356156,[12.7,0xd7b59d,s=>modern(s,3,0x93654d,'spire')]],
  [240356564,[15.4,0xd4e2ed,s=>hospital(s,2,'ASL PASTENA')]],
  [274485877,[11.5,0xfef5de,s=>atrium(s,4,'crocifisso')]],
  [274535558,[9.51,0xd9b88c,morte]],
  [274919391,[15.2,0xecbc96,s=>gallery(s,8,'SAN MASSIMO','shutters')]],
  [274920357,[15.03,0xb68f69,s=>gallery(s,0,'','tufo')]],
  [274953905,[19.1,0xc79962,barone]],
  [275036771,[14.4,0xd0a780,s=>atrium(s,7,'benedetto')]],
  [275152013,[17.2,0xe4c9a5,s=>gallery(s,3,'ARCHIVIO DI STATO','portico')]],
  [275155273,[17.57,0xffe6bc,s=>gallery(s,2,'SANTA SOFIA','portico')]],
  [278278361,[18.1,0xf6d8a8,s=>gallery(s,7,'AVE GRATIA PLENA','shutters')]],
  [278888647,[16.72,0xf4ca94,s=>gallery(s,15,'RUGGI D’ARAGONA','shutters')]],
  [279774356,[12.2,0xf3daaa,s=>gallery(s,1,'MUSEO PAPI','museum')]],
  [279783365,[5.87,0xc46337,ceramics]],
  [279951280,[13.6,0xd09d69,s=>campus(s,2,'A. GENOVESI',sea,'brick','ISTITUTO')]],
  [319563496,[17.7,0xeec697,s=>gallery(s,6,'TRIBUNALE MINORI','portico')]],
  [400592603,[17,0xd9c7aa,s=>palace(s,2,'BANCA D’ITALIA',3,'post')]],
  [548606233,[11.9,0xd5d9de,s=>arcade(s,14,'IRNO CENTER',0x263e5a)]],
  [565485241,[18.6,0xe7daca,s=>hospital(s,5,'TORTORELLA')]],
  [661332861,[12.43,0xb2a183,s=>atrium(s,0,'corte')]],
  [671087507,[10.8,0xe0e0d1,s=>sport(s,1,'PALASILVESTRI',false)]],
  [671995885,[19.07,0xffdaa1,s=>gallery(s,0,'PALAZZO GENOVESE','shutters')]],
  [672365762,[13.28,0xe8c698,s=>arcade(s,1,'GALLERIA POSIDONIA',0x984f35)]],
  [672928650,[17.4,0xfffbeb,harbour]],
  [676594837,[13.8,0xf9eed7,s=>hospital(s,5,'VILLA DEL SOLE')]],
  [946490544,[8.6,0xf1d496,fratte]],
  [1132903878,[14.76,0xf0c7a6,s=>modern(s,15,0x717a86)]],
  [1500042581,[13.33,0xe9a579,s=>church(s,6,true)]]
 ]
}
