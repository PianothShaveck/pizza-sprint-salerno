const cream=0xfff0d7,iron=0x293848,glass=0x29435a,stone=0xc9bca6,white=0xfffcf4
const {PI,cos,sin,min,max,round}=Math
function waves(c){
 c.fillStyle='#fffcf4';c.fillRect(0,0,512,128)
 c.strokeStyle='#293f68';c.lineWidth=3.5
 for(let i=0;i<4;i++){
  c.beginPath()
  for(let x=0;x<=512;x+=2)c.lineTo(x,49+i*9+5*sin(x/15))
  c.stroke()
 }
 c.font='400 91px Arial';c.lineWidth=6;c.strokeStyle='#fffcf4'
 c.strokeText('NETTUNO',33,99,277)
 c.fillStyle='#c6432b';c.fillText('NETTUNO',33,99,277)
 c.font='bold 15px Arial';c.fillStyle='#233654';c.fillText('BAR  ·  GELATERIA',338,115)
}
function blade(c){
 c.translate(256,64);c.scale(4,1)
 c.fillStyle='#f9ead1';c.beginPath();c.arc(0,0,64,0,PI*2);c.fill()
 c.lineWidth=2;c.strokeStyle='#304d73';c.beginPath();c.arc(0,0,54,0,PI*2);c.stroke()
 c.fillStyle='#c44829';c.font='bold 36px Arial';c.fillText('BAR',-36,13,72)
}
function upper(s,main,style){
 const h=s.height
 for(let i=0;i<s.n;i++){
  const f=s.wall(i),w=f.length,n=max(1,round(w/4.55)),levels=round((h-5.8)/4)
  f.panel(0,-5,.03,w,10.43,stone)
  for(const y of [5.34,h-.67,h-.19])f.box(0,y,-.02,w,.24,.68,cream)
  for(let j=0;j<n;j++){
   const x=(j-(n-1)/2)*w/n
   if(i!==main)f.panel(x,-.25,.06,2.38,4.14,glass)
   for(let l=0;l<levels;l++){
    const y=5.83+l*(h-6)/levels
    f.panel(x,y,.04,2,3.04,cream)
    f.panel(x,y+.05,.08,1.66,2.75,glass)
    for(const side of [-1,1])f.panel(x+side*1.14,y,.09,.58,2.84,style==='nettuno'?0x586579:0x38594e)
    if(i===main||j%3===0&&l===0){
     f.box(x,y-.19,.38,2.88,.21,1.08,cream)
     for(const a of [-1.22,-.62,0,.62,1.22])f.panel(x+a,y,.93,.055,.94,iron)
     for(const v of [.25,.89])f.panel(x,y+v,.95,2.56,.082,iron)
    }
   }
  }
 }
}
function windowBay(f,u,awning,color,depth){
 f.panel(u,-.28,.09,3.33,4.43,iron)
 f.panel(u,.06,.12,3.11,3.53,glass)
 for(const x of [-1.42,0,1.42])f.panel(u+x,.03,.15,.07,3.67,cream)
 f.panel(u,.28,.16,2.89,.34,stone)
 if(awning){
  f.box(u,3.28,depth/2,4.04,.115,depth,color)
  f.panel(u,3.05,depth+.02,4.04,.25,color)
 }
}
// A shallow counter behind the glazing, clear of the pavement. Each
// dessert is a few coloured planes in the existing facade draw call.
function counter(f,u,kind){
 const gelato=kind==='nettuno',bar=kind==='marconi'
 f.panel(u,.68,.17,2.77,2.21,bar?0x604733:0x493733)
 f.panel(u,2.69,.18,2.73,.105,0xffdc92)
 f.panel(u,.47,.18,2.79,1.27,gelato?0xa9d7d2:0xb4936e)
 f.panel(u,.9,.19,2.77,.77,0x514346)
 for(let row=0;row<2;row++){
  const y=.96+row*.36
  f.panel(u,y-.04,.206,2.77,.048,0xffe6ac)
  for(let i=0;i<5;i++){
   const k=u+(i-2)*.529
   const fill=gelato?[0xdba090,0xa4c470,0x8a533c,cream,0xe9a340][(i+row*2)%5]:bar?0xdf8e3b:row?0x8e4633:cream
   f.panel(k,y,.22,.436,.152,fill)
   f.panel(k,y+.152,.22,.37,.056,gelato?white:0xffcc66)
   if(!gelato&&!bar)f.panel(k,y+.21,.22,.085,.064,0xc93232)
  }
 }
 for(const v of [-1.34,0,1.34])f.panel(u+v,.38,.236,.055,2.55,cream)
 f.box(u,1.72,.23,2.86,.075,.19,cream)
}
function nettuno(s,f){
 s.single=false
 const u=7
 for(const y of [.72,1.32,1.92,2.52,3.12,3.72,4.32])f.panel(0,y,.045,f.length,.026,0xa29179)
 for(const k of [-13,-8.5,-4,0,14])f.panel(k,.12,.08,2.78,3.88,glass)
 for(const side of [-1,1])windowBay(f,u+side*2.85,true,white,1.93)
 counter(f,u-2.85,'nettuno')
 f.box(u,4.17,.19,11.38,1.16,.33,white)
 f.sign(u,4.22,.37,11.31,1.05,0,waves)
 f.panel(u,1.56,.16,1.84,.91,0x459791)
 const [x,,z]=f.xyz(u,0,1.07)
 s.b.pole(x,-.25,z,.17,1.52,0xc78439,.48,x,z,9)
 for(const [a,y,k,col] of [[-.19,1.33,.33,0xf0af32],[.19,1.34,.33,0xe4757b],[0,1.59,.37,white]])
  s.b.ball(x+a,y,z,k,k,k,col,8)
 const [X,,Z]=f.xyz(12.62,0,1.24)
 f.box(12.62,4.55,.65,.11,.08,1.29,iron)
 for(const side of [-1,1]){
  const face=s.frame(X,Z,f.a+side*PI/2,2)
  face.sign(0,3.63,.085,1.51,1.51,1,blade)
 }
 // Parked scooters, staggered along the kerb beside Via Velia.
 for(const [j,color] of [0x345688,0x9a3131,0xeee9de,0x385057].entries()){
  const [a,,b]=f.xyz(j*1.54+1.22,0,3.06)
  const g=s.frame(a,b,f.a+1.04,2),base=s.Y?.(a,b)??0
  for(const side of [-.61,.61]){
   const point=(i,r,v)=>g.xyz(side+r*cos(i*PI/6),base+.29+r*sin(i*PI/6),v)
   for(let i=0;i<12;i++){
    s.b.quad(point(i,.29,-.09),point(i+1,.29,-.09),point(i+1,.29,.09),point(i,.29,.09),iron)
    for(const v of [-.09,.09]){
     s.b.tri(point(0,0,v),point(i,.29,v),point(i+1,.29,v),iron)
     s.b.tri(point(0,0,v*1.1),point(i,.16,v*1.1),point(i+1,.16,v*1.1),0x92a1a5)
    }
   }
  }
  g.box(-.33,base+.41,0,.96,.4,.54,color)
  g.box(.14,base+.28,0,.69,.14,.45,color)
  g.box(.66,base+.87,0,.18,.17,.22,0xffebb5)
  g.box(-.32,base+.81,0,.88,.13,.48,iron)
  g.box(.52,base+.32,0,.25,.83,.5,color)
  g.box(.55,base+1.13,0,.14,.08,.87,iron)
  g.box(-.84,base+.83,0,.48,.41,.53,iron)
  g.box(-1.09,base+.93,0,.045,.11,.48,0xdb3e31)
 }
}
function marconi(s,f){
 s.single=false
 const blue=0x104bac
 const fascia=c=>{
  const g=c.createLinearGradient(0,0,0,128)
  g.addColorStop(0,'#ffde5c');g.addColorStop(1,'#fffbdd')
  c.fillStyle=g;c.fillRect(0,0,512,128)
  c.fillStyle='#105586';c.font='bold italic 105px Georgia';c.fillText('Bar',10,95,160)
  c.font='75px Georgia';c.fillText('Marconi',181,84,321)
  c.font='bold 30px Arial';c.fillText('Cornetteria',323,119,178)
 }
 for(const side of [-1,1]){
  const x=side*2.39
  windowBay(f,x,false)
  if(side===1)counter(f,x,'marconi')
  f.box(x,3.38,.66,4.52,.11,1.3,blue)
  f.panel(x,3.12,1.33,4.54,.27,blue)
  for(let i=0;i<14;i++){
   const u=x+(i-6.5)*.323
   s.b.tri(f.xyz(u-.17,3.13,1.33),f.xyz(u,3.018,1.33),f.xyz(u+.17,3.13,1.33),blue)
  }
  f.box(x,3.68,.22,4.8,1.35,.27,iron)
  f.sign(x,3.75,.37,4.7,1.21,0,fascia)
 }
 f.box(-5.07,1.21,.19,.68,1.02,.37,0x922737)
 f.panel(-5.07,1.94,.39,.51,.092,iron)
 const [X,,Z]=f.xyz(-5.1,0,.84)
 const blade=s.frame(X,Z,f.a+PI/2,1.27)
 blade.box(0,3.38,0,1.32,1.55,.18,iron)
 blade.sign(0,3.44,.115,1.22,1.45,1,c=>{
  c.fillStyle='#202e42';c.fillRect(0,0,512,128)
  c.fillStyle='#aa2830';c.fillRect(0,0,194,128)
  c.fillStyle='#fff9e6';c.scale(4,1);c.font='bold 39px Arial'
  for(const [i,l] of [...'BAR'].entries())c.fillText(l,9,37+41*i)
  c.font='bold 90px Arial';c.fillText('T',61,83)
  c.font='bold 16px Arial';c.fillText('TABACCHI',52,112,74)
 })
}
export function locale(s,main,kind,x,text,bg){
 upper(s,main,kind)
 const f=s.wall(main)
 if(kind==='marconi')return marconi(s,f)
 if(kind==='nettuno')return nettuno(s,f)
 const narrow=kind==='vicolo',depth=narrow?.24:1.55
 for(let u=2-f.length/2;u<f.length/2-1.6;u+=4.2)if(Math.abs(u-x)>6)windowBay(f,u,false)
 for(const a of [-2.27,2.27])windowBay(f,x+a,kind==='romolo',bg,depth)
 f.box(x,3.86,.13,9.3,1.19,.25,bg)
 f.sign(x,3.94,.28,9.04,1.04,0,s.name(text,bg,cream,78))
 if(narrow){
  for(const u of [x-2.27,x+2.27]){
   f.panel(u,.21,.17,2.72,3.35,0x5d3527)
   for(const v of [-.65,.65]){
    f.panel(u+v,1.06,.185,1.16,2.25,0xd18d4d)
    f.panel(u+v,1.18,.19,1.02,1.95,0x80472f)
    for(const k of [.52,1.88,2.53])f.panel(u+v,k,.203,1.13,.061,0x482d26)
    f.panel(u+v,2.6,.21,.95,.43,0xffd98b)
   }
  }
  f.panel(x,.64,.18,1.02,1.73,0x9b6946)
  f.panel(x,.71,.21,.9,1.57,cream)
  for(let k=0;k<8;k++)f.panel(x,.94+k*.14,.22,.71,.035,iron)
  return
 }
 if(kind==='rosa'){
  for(let i=-9;i<=9;i++){
   const u=x+i*.46,col=i%2?bg:cream
   s.b.quad(f.xyz(u-.23,3.78,.11),f.xyz(u+.23,3.78,.11),f.xyz(u+.23,3.02,1.78),f.xyz(u-.23,3.02,1.78),col)
   f.panel(u,2.8,1.78,.46,.23,col)
  }
  for(const u of [x-2.21,x+2.21]){
   f.panel(u,2.07,.19,2.65,.09,0xffd68b)
   for(let j=0;j<4;j++){
    f.panel(u+j*.66-.96,2.16,.19,.28,.38,0xc68355)
    f.panel(u+j*.66-.96,2.54,.19,.11,.21,cream)
   }
  }
 }else{
  counter(f,x-2.27,kind)
  for(const u of [-4.6,-.48,.48,4.6])f.box(x+u,.02,.165,.095,3.81,.16,0xd7ad6c)
 }
 for(const side of [-1,1]){
  f.box(x+side*4.74,-.35,.76,1.09,.96,.82,0xaf6247)
  const [X,,Z]=f.xyz(x+side*4.74,0,.76)
  s.b.ball(X,.94,Z,.66,.68,.64,0x377355,7)
  if(side===1||kind==='rosa')for(let j=0;j<5;j++)f.panel(x+side*2.28+j*.46-1,1.2,.19,.39,.39,[0xebbc6a,cream,0xe17655][j%3])
 }
}
