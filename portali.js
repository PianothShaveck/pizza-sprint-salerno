import {crown} from './quartieri.js'
// Street-level silhouettes and details for the entrances in indirizzi.js.
// Each record gives the OSM footprint, main wall, cornice height, render
// colour and decorative pass. Heights and ornament are illustrative.
const {min,max,round,cos,sin,PI}=Math
const marble=0xffeed2,stone=0xcab596,lead=0x304353,glass=0x486778,
 wood=0x643a2c,brass=0xc79a4d,white=0xf8f5e7,iron=0x26373e

export function quartieri({walls,arch,gable,crest,door,label,campus}){
 function cornice(f,w,h){
  f.panel(0,-6,.018,w,6.8,stone)
  f.box(0,h-.43,0,w,.23,.49,stone)
  f.box(0,h-.23,0,w,.24,.68,marble)
 }
 function cross(f,u,y,size,col,v=.31){
  f.box(u,y,v,.095*size,size,.13,col)
  f.box(u,y+.61*size,v,.65*size,.094*size,.14,col)
 }
 function portal(s,f,w,h,accent){
  arch(s,f,0,-.8,w+.72,h+1.12,marble,.145)
  arch(s,f,0,-.8,w,h+.8,wood,.173)
  for(const d of [-1,1]){
   for(let i=0;i<3;i++)f.panel(d*w*.25,.26+i*.77,.19,w*.39,.64,accent)
   f.panel(d*.13,1.02,.198,.064,.42,brass)
  }
  f.box(0,h+.25,.15,w+1,.21,.51,marble)
 }
 function portico(s,main,text,accent,type){
  const h=s.height
  walls(s,(f,w,i)=>{
   cornice(f,w,h)
   if(w<2.8)return
   if(i!==main){
    const n=max(1,round(w/5))
    for(let j=0;j<n;j++){
     const x=(j-(n-1)/2)*w/n
     arch(s,f,x,h*.45,1.34,h*.32,marble)
     arch(s,f,x,h*.45+.17,1.03,h*.32-.33,glass,.11)
     f.panel(x,h*.45+.18,.13,.09,h*.32-.37,brass)
    }
    return
   }
   const span=min(14.5,w-.5),rise=min(h*.21,span*.24)
   const belt=h*.52,margin=span*.43
   if(type!=='stone'){
    gable(s,f,0,h-.02,span,rise,marble)
    gable(s,f,0,h+.12,span*.78,rise*.71,accent,.19)
    cross(f,0,h+rise-.23,1.5,iron)
   }else{
    f.panel(0,-4,.04,span,h+3.46,accent)
    for(let y=.4;y<h-.55;y+=.56)f.panel(0,y,.045,span,.044,stone)
    cross(f,0,h-.23,1.66,iron)
   }
   f.box(0,belt,.17,span,.28,.48,marble)
   for(const d of [-1,1]){
    for(const x of span>10?[margin,margin-.73]:[margin]){
     f.box(d*x,-1,.1,.47,h+.56,.29,marble)
     for(const y of [.48,belt-.28,h-.72])f.box(d*x,y,.14,.68,.26,.43,stone)
    }
    if(span>11.8){
     arch(s,f,d*span*.26,1.13,1.17,2.7,marble)
     arch(s,f,d*span*.26,1.34,.9,2.3,accent,.1)
    }
   }
   portal(s,f,min(span*.34,3.2),min(4.33,belt-1.42),0x815439)
   if(type==='rose'||type==='stone')crest(s,f,0,h*.75,min(span*.137,h*.134))
   else{
    const bw=type==='bells'?1.26:2.22
    const n=type==='bells'?3:1
    for(let j=0;j<n;j++){
     const x=(j-(n-1)/2)*1.69
     arch(s,f,x,belt+.72,bw+.31,h*.29,marble)
     arch(s,f,x,belt+.88,bw,h*.29-.32,lead,.13)
     f.panel(x,belt+.9,.145,.12,h*.29-.4,brass)
    }
    gable(s,f,0,h*.865,n===1?3.5:5.5,.75,marble)
   }
   if(text)label(s,f,text,0,belt-.57,min(span*.62,5.2,max(2.6,text.length*.275)),.65,marble,wood,.24)
  })
 }
 function sails(s,main,text,accent,style){
  const h=s.height
  walls(s,(f,w,i)=>{
   if(w<1)return
   f.box(0,h-.44,0,w,.43,.57,marble)
   f.panel(0,-6,.02,w,7.1,accent)
   if(w<3)return
   if(i!==main){
    const n=max(1,round(w/4.5))
    for(let j=0;j<n;j++){
     const x=(j-(n-1)/2)*w/n
     f.panel(x,h*.5,.04,1.62,h*.38,lead)
     for(let k=0;k<3;k++)f.panel(x+(k-1)*.49,h*.51,.06,.37,h*.35,[0x649bb2,0xe29d64,0x467c94][k])
    }
    return
   }
   const span=min(17,w-.7),rise=style==='lantern'?h*.42:style==='glass'?0:h*.2
   f.panel(0,.1,.052,span,h-.57,accent)
   if(rise)gable(s,f,0,h-.48,span,rise,accent)
   const n=2*round(span/2.5)+1,strip=span/n
   for(let j=0;j<n;j++){
    const u=(j-(n-1)/2)*strip,y=h-.88+rise*(1-(2*Math.abs(u)+strip)/span)
    f.panel(u,4.87,.11,strip*.89,y-4.9,j%2?glass:lead)
    if(style==='glass')for(let k=0;k<4;k++)
     f.panel(u,4.91+k*(y-4.9)/4,.14,strip*.74,(y-4.9)/4-.14,[0x277791,0x61afa8,0xda794c,0xeaba55][(j+3*k)%4])
    else f.box(u,4.85,.22,.21,y-4.85,.47,marble)
   }
   if(style==='lantern'){
    f.box(span*.37,h-.5,-1,2.28,5.4,2.44,accent)
    f.panel(span*.37,h+.53,.24,1.45,3.77,iron)
    f.box(span*.37,h+4.9,-1,2.7,.32,2.86,marble)
   }
   cross(f,0,5.4,h*.54,white,.66)
   door(f,0,min(span-.35,5.62),3.49,.18)
   f.box(0,3.32,.37,span,.28,1.1,marble)
   label(s,f,text,0,3.64,min(span-.4,10),.98,accent,white,.33)
  })
 }
 function sanMichele(s,main){
  // The neighbouring wing overlaps the east end of this wall. Move the
  // portal two bays west, then turn the walk into the opening on Bastioni.
  const f=s.wall(main),u=2*f.length/7
  corte(s,main,'',0x674338,'arcade',2)
  for(const d of [-1,1]){
   f.box(u+d*1.89,-1,.19,.42,5.25,.44,stone)
   f.box(u+d*1.89,4.23,.25,.78,.26,.56,marble)
   const tip=(x,y)=>f.xyz(u+d*x,y,.58)
   s.b.quad(tip(2.42,4.43),tip(2.42,4.74),tip(.85,5.6),tip(.85,5.26),marble)
  }
  arch(s,f,u,4.95,2.45,3.35,marble,.8)
  arch(s,f,u,5.11,2.09,3.04,lead,.82)
  f.panel(u,5.11,.85,.10,3.04,stone)
  f.panel(u,6.85,.85,2.08,.1,stone)
  label(s,f,'SAN MICHELE',u,4.09,4.3,.72,0x684239,marble,.89)
  const [x,,z]=f.xyz(u,0,.24)
  const walk=s.frame(x,z,PI+.147,14)
  yard(s,main,[37,7.3,'olive'],walk,9.5)
 }
 function corte(s,main,text,accent,style,offset=0){
  const h=s.height
  walls(s,(f,w,i)=>{
   cornice(f,w,h)
   if(w<2.72)return
   const n=i===main?2*Math.floor((w-3)/8)+1:max(1,round(w/4.4)),span=w/n
   const levels=round((h-4.88)/4),step=(h-4.88)/levels
   f.panel(0,-4,.025,w,8.65,style==='stone'?stone:0xe6c6a4)
   f.box(0,4.55,.09,w,.25,.5,marble)
   for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*span,entry=i===main&&j===(n-1)/2+offset
    if(entry){
     const [a,,c]=f.xyz(x,0,0)
     portal(s,offset?s.frame(a,c,f.a,span):f,min(span-.84,3.17),4.08,0x945a3b)
    }
    else if(style==='arcade'){
     arch(s,f,x,-1,span-.42,5.43,marble,.06)
     arch(s,f,x,-1,span-.81,5.16,lead,.084)
     f.panel(x,0,.1,span-1.24,2.67,wood)
    }else{
     f.panel(x,1.1,.05,1.46,2.4,marble)
     f.panel(x,1.32,.066,1.21,1.98,lead)
     if(i===main)for(let k=-2;k<=2;k++)f.panel(x+k*.215,1.34,.085,.051,1.95,iron)
    }
    for(let k=0;k<levels;k++){
     const y=5.28+step*k
     f.panel(x,y,.035,1.64,step-.9,marble)
     f.panel(x,y+.13,.066,1.39,step-1.21,glass)
     for(const d of [-1,1])f.panel(x+d*.95,y+.1,.098,.53,step-1.14,accent)
     if(i===main)f.box(x,y-.08,.09,1.85,.18,.52,marble)
     else f.panel(x,y-.08,.119,1.85,.18,marble)
     if(!k&&(entry&&!offset||i===main&&style==='loggia')){
      f.box(x,y-.21,.25,2.74,.22,.97,marble)
      f.box(x,y+.82,.68,2.65,.071,.07,iron)
      for(let m=-5;m<=5;m++)f.panel(x+.25*m,y,.68,.046,.83,iron)
     }
    }
   }
   if(i===main&&text)label(s,f,text,0,4.46,min(w-.7,8.2),.73,accent,marble,.42)
  })
 }
 function museum(s,main){
  walls(s,(f,w,i)=>{
   cornice(f,w,s.height)
   if(i!==main||w<5)return
   for(const d of [-1,1]){
    f.box(d*w*.435,-2,.12,.64,s.height+1.58,.4,marble)
    f.panel(d*2.52,1.03,.05,.97,2.37,0x863e30)
    for(let k=0;k<6;k++)f.panel(d*2.52,1.34+.24*k,.08,.72-.08*(k%3),.07,marble)
   }
   arch(s,f,0,-2,3.9,6.66,marble)
   arch(s,f,0,-1,3.23,5.28,lead,.13)
   door(f,0,2.92,2.97,.16)
   f.box(0,4.64,.15,w-.36,.22,.52,marble)
   crest(s,f,0,7.63,1.27)
   gable(s,f,0,s.height,w,1.61,marble)
   gable(s,f,0,s.height+.11,w*.82,1.19,0xc17a54,.19)
   label(s,f,'MUSEO   SCUOLA MEDICA',0,4.87,w*.87-.83,.74,0x843225,marble)
  })
 }
 function office(s,main,text,accent,style){
  const h=s.height
  walls(s,(f,w,i)=>{
   f.box(0,h-.35,0,w,.32,.6,accent)
   if(w<2.2)return
   const n=max(1,round(w/5.33)),span=w/n
   const rows=round((h-4.5)/3.83),step=(h-4.5)/rows
   for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*span
    f.panel(x,-2,.025,span-.7,5.48,lead)
    for(let k=0;k<rows;k++){
     const y=4.46+k*step
     f.panel(x,y,.05,span-.46,step-.82,lead)
     for(let a=-1;a<=1;a++)f.panel(x+a*(span-.54)/3,y+.21,.07,(span-.81)/3,step-1.24,(k+j+a)%4?glass:0x76979b)
    }
    if(style==='fins')f.box(x+span*.43,-1,.25,.32,h+.68,.67,white)
   }
   if(i!==main)return
   const bw=min(16,w-.52)
   f.box(0,-3,.12,bw,7.53,.39,accent)
   door(f,0,5.5,3.25,.36)
   f.box(0,3.19,.47,bw,.22,1.2,white)
   label(s,f,text,0,3.44,bw-.18,1.05,accent,white,.34)
   if(style==='aid')for(const d of [-1,1]){
    f.panel(5*d,1.39,.33,1.95,.58,0xffcb2d)
    f.panel(5*d,.7,.33,.58,1.95,0xffcb2d)
   }
  })
 }
 function market(s,main,text,accent,trim,shape){
  walls(s,(f,w,i)=>{
   f.panel(0,-4,.02,w,5.26,lead)
   f.panel(0,s.height-2.85,.04,w,2.85,accent)
   f.panel(0,s.height-3.1,.04,w,.25,trim)
   if(i!==main)return
   const a=min(22,w-.65)
   for(let j=-4;j<=4;j++){
    const u=j*a/9
    f.panel(u,.22,.045,a/9-.16,4.16,glass)
    f.panel(u,.99,.063,a/9-.16,.16,accent)
   }
   door(f,0,4.65,3.53,.085)
   f.box(0,4.27,.42,a,.35,1.46,accent)
   if(shape==='gable')gable(s,f,0,s.height,a,2.8,trim)
   label(s,f,text,0,s.height-2.69,a*.66,2.44,accent,white,.13)
   for(const d of [-1,1])f.box(d*(a/2-.32),-1,.46,.39,5.31,.45,trim)
   if(shape==='sun'||shape==='star'){
    for(let j=0;j<10;j++){
     const p=k=>f.xyz(-a*.417+cos(k*PI/5)*(k%2?.54:1.16),s.height-1.51+sin(k*PI/5)*(k%2?.54:1.16),.14)
     s.b.tri(f.xyz(-a*.417,s.height-1.51,.14),p(j),p(j+1),trim)
    }
   }
  })
 }
 function music(s,main){
  walls(s,(f,w,i)=>{
   cornice(f,w,s.height)
   if(w<2.5)return
   const n=max(1,round(w/3.91))
   for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*w/n
    f.panel(x,5.19,.056,1.74,2.86,marble)
    f.panel(x,5.39,.086,1.43,2.48,glass)
    for(const d of [-1,1])f.panel(x+d,5.36,.09,.52,2.54,0x305845)
    if(i!==main)f.panel(x,.02,.07,2.17,3.76,glass)
   }
   if(i!==main)return
   f.panel(0,-1,.052,w-.31,5.46,lead)
   door(f,0,1.89,2.88,.13)
   for(const d of [-1,1]){
    f.panel(d*2.35,.44,.073,2.27,2.22,glass)
    for(let k=0;k<2;k++){
     const u=d*(1.9+k*.87),[x,y,z]=f.xyz(u,1.02,.155)
     s.b.ball(x,y,z,.32,.42,.057,k?0xedbb63:0xc57139)
     f.panel(u,1.21,.171,.112,1.05,wood)
     f.panel(u,2.19,.175,.186,.23,brass)
    }
   }
   for(let k=0;k<31;k++){
    const x=(k-15)*.232
    f.panel(x,2.89,.111,.215,.49,white)
    if(![2,6].includes(k%7)&&k!==30)f.panel(x+.112,3.1,.131,.126,.31,iron)
   }
   label(s,f,'CENTRO MUSICALE SALERNITANO',0,3.49,w-.5,.82,lead,white)
  })
 }

 // Distances measured in the local street-facing frame. A yard is
 // included only where there is room between the OSM plot and the kerb.
 const courts=new Map([
  [93535967,[13,6,'olive']], [125750514,[6,5,'box']],
  [195158432,[13,6,'olive']], [195158438,[5,5,'box']],
  [195163209,[21,9,'walk']], [237581403,[11,8,'post']],
  [238162052,[4,3.2,'box']], [240346317,[6,6,'box']],
  [240368731,[10,6,'walk']], [240376840,[5,3.3,'box']],
  [240378230,[5,8,'post']], [240386058,[21,5,'walk']],
  [242912784,[32,12,'post']], [274916410,[6,3,'terrace']],
  [280441176,[3,3.6,'box']], [400592611,[17,7,'olive']],
  [623370823,[11,9,'walk']], [671510075,[5,5,'box']],
  [672298463,[12,6,'walk']],
  [675884207,[4,5,'box']], [679137870,[12,5,'olive']],
  [1001196530,[15,6,'cypress']], [1135386726,[20,6,'olive']],
  [1253313616,[7,7,'box']], [1497708694,[7,4,'terrace']]
 ])
 function yard(s,main,[distance,span,style],f=s.wall(main),start=3.56){
  const ground=(u,v)=>{
   const [x,,z]=f.xyz(u,0,v)
   return s.Y(x,z)
  }
  if(style==='terrace'){
   // Cut into the hillside with a stone plinth rather than a door
   // suspended on the downhill side of the site.
   if(distance===6){
    // Border the uphill side of the steps with a terraced planter.
    for(let i=0;i<5;i++){
     const v=1.2+i*1.65,h=max(.63,ground(3,v)+.6,ground(4.2,v+1)+.57)
     f.box(3.47,-5,v,1.94,h+5,1.68,0x95836f)
     f.box(3.47,h,v,2.06,.18,1.7,marble)
     for(const u of [3.2,3.82]){
      const [x,,z]=f.xyz(u,0,v-.4)
      s.b.ball(x,h+.37,z,.71,.64,.85,i%2?0x487845:0x639355)
     }
    }
   }
   for(let j=0;j<13;j++){
    const u=(j-6)*.64
    f.box(u,-6,1.34,.66,6.13,2.52,stone)
    f.box(u,.13,1.34,.66,.16,2.52,marble)
    const v=2.76
    for(let k=0;k<8;k++)f.box(u,-5,v+k*.32,.66,5.23-k*.164,.33,k%2?stone:0xc2ac89)
   }
   return
  }
  const width=style==='post'?3.6:min(2.2,span-.99)
  const point=(u,v)=>f.xyz(u,ground(u,v)+.092,v)
  for(let v=.28,j=0;v<distance;v+=1.46,j++){
   const h=min(distance,v+1.47)
   for(const [u,q,color] of [[-width,width,j%2?0xd4c0a3:0xdeccb2],[-width-.23,-width,stone],[width,width+.23,stone]])
    s.b.quad(point(u,v),point(q,v),point(q,h),point(u,h),color)
  }
  for(const d of [-1,1]){
   const u=span*d
   for(let v=min(distance-1,start);v<distance;v+=style==='post'?4:7.6){
    const y=ground(u,v),[x,,z]=f.xyz(u,y,v)
    if(style==='post'){
     s.b.pole(x,y-.22,z,.112,1.2,lead)
     s.b.pole(x,y+.78,z,.12,.17,0xf5bd26)
     continue
    }
    const bush=style==='box'||style==='walk'&&span<8||style==='olive'&&v<5
    f.box(u,y-.67,v,2,1.18,1.61,style==='walk'?lead:stone)
    f.box(u,y+.45,v,2.13,.14,1.74,marble)
    f.box(u,y+.59,v,1.98,.2,1.54,0x346342)
    if(bush){
     for(let k=-1;k<=1;k++){
      const [a,,c]=f.xyz(u+k*.59,y,v)
      s.b.ball(a,y+.83,c,.52,.45,.48,0x508245)
      s.b.ball(a+.07,y+1.18,c+.12,.24,.18,.21,k?0xdb5e54:0xffe6ad,5)
     }
    }else{
     const cypress=style==='cypress'
     s.b.pole(x,y+.64,z,.17,2.66,0x795b43,.09)
     const tint=style==='olive'?[0x385b43,0x598053,0x82a76c]:[0x1d4c40,0x346443,0x588f48]
     const seed=round(x*7.4+z*.321)
     crown(s.b,x,y+3.22,z,cypress?.79:1.47,cypress?2.87:1.11,cypress?.82:1.4,tint,seed,6,cypress?1:0)
     if(!cypress)crown(s.b,x+.37,y+3.65,z+.31,1.12,.88,1.06,tint,seed+7,5,2)
     if(v+3.5<distance){
      const base=ground(u,v+3)
      for(const z of [2.28,3.72])f.box(u,base-.29,v+z,.59,.78,.137,iron)
      for(let k=-1;k<=1;k++)f.box(u+k*.214,base+.43,v+3,.19,.09,2.1,0xac6c37)
      f.box(u+d*.28,base+.69,v+3,.09,.37,2.15,0x995929)
     }
    }
   }
  }
 }
 const entries=[
  [93535967,5,14.5,0xf5d197,(s,m)=>portico(s,m,'CONSOLAZIONE',0xaf5439,'bells')],
  [125750514,0,9.8,0xf5eddb,(s,m)=>office(s,m,'MISERICORDIA',0x163b76,'aid')],
  [195158432,1,12.8,0xf6bc83,(s,m)=>sails(s,m,'S. VINCENZO',0x99392a,'fins')],
  [195158438,4,13.4,0xf7dcaa,(s,m)=>campus(s,m,'GALLOTTA',0x215d78,'middle','ISTITUTO')],
  [195163209,1,20.5,0xd4dde2,(s,m)=>office(s,m,'AGENZIA DELLE ENTRATE',0x1e526e,'tax')],
  [237581403,3,8.7,0xc6d6e0,(s,m)=>market(s,m,'Euronics',0x165290,0xffd642,'star')],
  [238162052,2,9.3,0xf5ca91,(s,m)=>music(s,m)],
  [240346317,1,12.4,0xf4e3cc,(s,m)=>office(s,m,'CONFINDUSTRIA',0x254872,'fins')],
  [240368731,6,16.5,0xefd8bd,(s,m)=>campus(s,m,'S. CATERINA • AMENDOLA',0x8a3543,'brick','IIS')],
  [240376840,1,11.5,0xffe4b6,(s,m)=>portico(s,m,'ROSARIO',0xb6654c,'rose')],
  [240378230,0,8.2,0xe8e4d7,(s,m)=>market(s,m,'BRICOCENTER',0xaf3024,0xffbf2b,'gable')],
  [240386058,2,10.4,0xf8edcc,(s,m)=>campus(s,m,'ARBOSTELLA',0x1d6891,'primary')],
  [242912784,0,9.7,0xeadccb,(s,m)=>market(s,m,'CONAD',0xb52a27,0xffce34,'sun')],
  [274366477,3,10.8,0xffebc1,(s,m)=>portico(s,m,'',0xb7784d,'tympanum')],
  [274816317,1,16.2,0xf4c693,(s,m)=>portico(s,m,'S. FILIPPO NERI',0xb97656,'bells')],
  [274912428,3,14.5,0xedd9c4,(s,m)=>portico(s,m,'S. GIORGIO',0x807263,'stone')],
  [274916410,5,14.1,0xfbd195,(s,m)=>portico(s,m,'S. LORENZO',0xbf723e,'rose')],
  [275150200,10,18.7,0xffdb9c,(s,m)=>corte(s,m,'CONVITTO TASSO',0x773f32,'arcade')],
  [279709884,2,13.7,0xffdda2,(s,m)=>portico(s,m,'S. MARIA DELLE GRAZIE',0xc88b60,'tympanum')],
  [279771766,0,10.5,0xdfc5a5,(s,m)=>museum(s,m)],
  [279948036,0,12.6,0xf4d0b1,(s,m)=>sails(s,m,'S. DEMETRIO',0xa05542,'glass')],
  [280437570,0,16.7,0xe69f82,(s,m)=>corte(s,m,'',0x325451,'loggia')],
  [280441176,4,16.8,0xf4d597,(s,m)=>portico(s,m,'S. DOMENICO',0xb07439,'stone')],
  [293141864,1,15.9,0xf1beae,(s,m)=>corte(s,m,'',0x315046,'stone')],
  [317551741,1,17.2,0xf8dbab,(s,m)=>corte(s,m,'TAR CAMPANIA',0x445667,'arcade')],
  [326534047,4,14.7,0xf6e1bf,(s,m)=>corte(s,m,'SUOR ORSOLA BENINCASA',0x7f3e34,'stone')],
  [400592611,1,11.3,0xf6c886,(s,m)=>portico(s,m,'S. PIETRO IN VINCULIS',0xc87345,'tympanum')],
  [623370823,0,15.5,0xefe6d3,(s,m)=>campus(s,m,'LANZALONE',0x386b89,'middle')],
  [670930053,6,18.1,0xedc180,(s,m)=>corte(s,m,'',0x435f54,'loggia')],
  [671045690,1,15.1,0xffdfae,(s,m)=>campus(s,m,'PIRRO',0x296a65,'middle')],
  [671510075,3,10.8,0xffe6a9,(s,m)=>campus(s,m,'G. COSTA',0x9b4432,'primary')],
  [672021412,2,15.6,0xf9cb94,sanMichele],
  [672022405,0,11.1,0xffe6ba,(s,m)=>portico(s,m,'S. APOLLONIA',0xc58971,'stone')],
  [672298463,2,12.7,0xeed7a9,(s,m)=>sails(s,m,'MEDAGLIA MIRACOLOSA',0x52667c,'glass')],
  [675884207,10,15.3,0xe6c6ab,(s,m)=>campus(s,m,'F. TRANI',0x2e4a77,'tech','ISTITUTO')],
  [679137870,0,10.6,0xffc98c,(s,m)=>portico(s,m,'S. LUCIA',0xc35f33,'rose')],
  [1001196530,1,13.4,0xe7d4be,(s,m)=>portico(s,m,'',0x8c8070,'stone')],
  [1135386726,2,14.1,0xf6d5aa,(s,m)=>sails(s,m,'S. EUSTACHIO',0x9d5531,'fins')],
  [1253313616,18,15.7,0xf5e1ca,(s,m)=>campus(s,m,'F. SMALDONE',0x833e34,'brick','ISTITUTO')],
  [1497708694,11,15.2,0xefbf9d,(s,m)=>sails(s,m,'S. GIUSEPPE LAVORATORE',0x9e462b,'lantern')],
 ]
 return entries.map(([id,m,h,color,detail])=>[id,[h,color,s=>{
  detail(s,m)
  if(courts.has(id))yard(s,m,courts.get(id))
 },m]])
}
