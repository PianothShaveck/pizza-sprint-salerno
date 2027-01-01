import * as T from './three.module.js'
import {batch} from './veicoli.js'
import {print,sign} from './forno.js'
import {PRICE} from './diario.js'

const wood=0xb97449,blue=0x203652,clay=0xce523d,cream=0xffe6bf
function balcony(b,x,z,h,color,windows=3){
 const width=windows*1.52
 b.box(color,x,h*.5,z,width,h,2)
 b.box(cream,x,h,z,width+.2,.19,2.1)
 for(let row=1.55;row<h-.6;row+=2.6){
  b.box(cream,x,row-1.11,z+1,width,.14,.21)
  for(let col=0;col<windows;col++){
   const k=x+(col-(windows-1)/2)*1.52
   b.box(cream,k,row,z+1,.92,1.64,.11)
   b.box((col+Math.round(row))%3?blue:0xffae5f,k,row,z+1.07,.75,1.48,.06)
   for(const s of [-1,1])b.box(0x20726e,k+s*.55,row,z+1.06,.27,1.49,.12)
   b.box(cream,k,row-.82,z+1.28,1.23,.103,.63)
   for(let j=0;j<6;j++)b.box(blue,k-.55+j*.22,row-.53,z+1.55,.032,.58,.036)
   b.box(blue,k,row-.25,z+1.55,1.22,.04,.05)
  }
 }
}
function tree(b,x,z,y=0){
 b.rod(0x674338,[x,y,z],[x+.09,y+2.9,z],.11,.07)
 for(let i=0;i<5;i++){
  const a=i*2.39
  b.oval([0x216852,0x307450,0x709a3a,0x6a913b,0x4e863d][i],x+.61*Math.cos(a),y+2.4+i*.22,z+.51*Math.sin(a),.83,.77,.71,null,7,5)
 }
}
function lights(b,z,base){
 for(let i=-16;i<16;i++){
  const h=t=>base+.55*(1-Math.cos(t*Math.PI/6))
  const x=i*.49,y=h(i)
  b.rod(blue,[x,y,z],[x+.49,h(i+1),z],.013)
  b.rod(blue,[x,y,z],[x,y-.091,z],.026)
  b.oval(i%3?0xffd385:0xfffcd3,x,y-.137,z,.054,.084,.054)
 }
}
function counter(b,x,z){
 b.box(wood,x,.81,z,2.12,.09,.75)
 for(let i=0;i<7;i++)b.box(i%2?0xa95832:0xae6138,x,.855,z+(i-3)*.1,2.12,.01,.006)
 for(const s of [-1,1])b.box(0x763920,x+s*.84,.40,z,.1,.79,.53)
}
function breakfast(){
 const b=batch()
 counter(b,0,0)
 for(let i=-2;i<=2;i++){
  const x=i*.39,z=i%2?.13:-.13
  b.rod(cream,[x,.86,z],[x,.885,z],.119,.149,20)
  b.rod(i%2?clay:blue,[x,.885,z],[x,1.005,z],.057,.069,16)
  b.rod(0x482621,[x,1.005,z],[x,1.009,z],.054,.054,16)
  b.torus(cream,x+.073,.952,z,.032,.011)
 }
 const table=b.finish()
 table.name='breakfast'
 table.position.set(2.54,0,-.18)
 return table
}
function station(b,group){
 b.box(0x917567,0,1.9,-4.8,24,4,1)
 for(let i=-8;i<=8;i++){
  b.box(0xc0e1dc,i*1.26,1.57,-4.21,1.18,2.44,.2)
  b.box(blue,i*1.26,1.57,-4.1,.048,2.44,.1)
 }
 b.box(cream,0,3.8,-3.65,26,.196,3.16)
 for(const x of [-4,4]){
  b.box(blue,x,1.91,-2.62,.23,3.78,.23)
  b.box(cream,x,3.42,-2.62,.46,.49,.43)
 }
 const name=sign('SALERNO',3.3,.57,'#ffffff','#154675','bold')
 name.position.set(0,3.27,-2.58);group.add(name)
 b.rod(cream,[2.93,2.48,-2.44],[2.93,2.48,-2.36],.37,.37,32)
 b.rod(blue,[2.93,2.48,-2.35],[2.93,2.25,-2.35],.017)
 b.rod(blue,[2.93,2.48,-2.35],[3.17,2.63,-2.35],.014)
}
function stands(b,group){
 b.box(0x388353,0,-.13,-9,40,.23,13)
 b.box(cream,0,-.008,-5.7,30,.016,.143)
 for(let j=0;j<12;j++){
  const y=.42*j,z=-10-.6*j
  b.box(0xa6a7a5,0,y,z,30,.38,.76)
  for(let i=-21;i<=21;i++){
   if(Math.abs(i)%10===0)continue
   b.box(j%5===1?cream:0x9d243c,i*.66,y+.4,z,.58,.41,.42)
  }
 }
 for(const s of [-1,1]){
  const x=s*5
  b.rod(blue,[x,0,-9],[x,7.3,-9],.13)
  b.box(blue,x,7.86,-9,2.38,1.36,.2)
  for(let i=0;i<15;i++)b.box(cream,x-1+i%5*.5,7.42+Math.floor(i/5)*.45,-8.84,.32,.32,.16)
 }
 b.box(0x91243b,0,.65,-7.2,28,1.38,.29)
 const name=sign('ARECHI',4.24,1.03,'#ffefe1','#802239','bold')
 name.position.set(.13,.74,-7);group.add(name)
}
function neighbourhood(b,group){
 // Street beneath the raised tracks, seen through the evening rain.
 b.box(0x8c8885,0,.286,-6.1,29,1,7)
 b.box(0x9e877b,0,1.61,-6.47,29,1.9,1.3)
 b.box(cream,0,2.56,-6.41,29,.22,1.34)
 for(let i=-14;i<=14;i++){
  b.box(0x633f3a,i*1.72,1.67,-5.77,.067,1.65,.054)
  b.box(blue,i*2.7,3.8,-6.96,.053,2.7,.08)
 }
 b.box(blue,0,4.91,-6.98,33,.039,.037)
 const a=batch()
 for(const x of [-3.02,3.02]){
  a.box(0xaac6d5,x,3.4,-6.28,5.96,1.45,1.02)
  a.box(0x226484,x,3.49,-5.743,5.98,.65,.062)
  for(let i=-3;i<=3;i++)a.box(0xffcd86,x+.76*i,3.51,-5.68,.64,.455,.09)
  a.box(0x29978e,x,2.94,-5.72,5.95,.104,.057)
 }
 group.userData.bus=a.finish();group.add(group.userData.bus)
 const name=sign('Mercatello',2.24,.386,'#ffffff','#114d7b','bold')
 name.position.set(-1.75,2.18,-5.674);group.add(name)
}
function workshop(b,group,bakery){
 // The shop opens onto the street. Separate the pavement from its tiled floor.
 b.box(0x536171,0,.002,4.0,41,.022,10.68)
 b.box(0xcdbaa4,0,.025,-1.46,41,.095,.24)
 for(let i=-16;i<=16;i++)b.box(cream,i*.91,.075,-1.46,.886,.015,.24)
 for(let i=-8;i<=8;i++)b.box(cream,i*2,.015,2.58,1.1,.008,.082)
 for(const x of [-3.6,3.6])b.rod(blue,[x,.025,-1.24],[x,.78,-1.24],.073)
 if(bakery){
  for(let i=-9;i<=9;i++){
   const fabric=i%2?cream:clay
   b.box(fabric,i*.394,2.628,-2.36,.397,.088,1.08)
   b.box(fabric,i*.394,2.51,-1.84,.397,.218,.068)
  }
 }
 b.box(bakery?0xd89853:0x487077,0,2.5,-4.1,15,7,1)
 for(let i=-3;i<=3;i++)b.box(cream,i*2.05,4.78,-3.5,1.19,1.8,.24)
 for(let i=-3;i<=3;i++)b.box(blue,i*2.05,4.78,-3.37,1.02,1.64,.06)
 b.box(0x1b2c3b,0,1.8,-3.51,7.58,3.6,.41)
 for(const s of [-1,1]){
  b.box(cream,3.8*s,1.86,-3.36,.24,3.74,.34)
  for(let i=0;i<4;i++)b.box(wood,s*2.87,.31+i*.66,-3.1,1.18,.098,.58)
  for(let i=0;i<12;i++){
   const x=s*(2.5+i%3*.34),y=.56+Math.floor(i/3)*.66
   if(bakery)b.oval(0xe7993e,x,y-.07,-3.08,.14,.113,.23)
   else b.rod(i%2?clay:0x319c99,[x,y-.2,-3.1],[x,y+.16,-3.1],.11)
  }
 }
 if(bakery){
  b.box(0x8f4a32,0,.57,-3.06,3.84,1.18,.47)
  b.oval(0xbd6036,0,1.05,-3.1,1.72,1.18,.43)
  b.oval(0x2d2332,0,1.08,-2.77,1.19,.9,.18)
  b.oval(0xde5521,0,1.11,-2.64,.94,.58,.09)
  for(let j=-5;j<=5;j++)b.rod(0xffbf50,[j*.124,1.01,-2.54],[j*.11,1.43+.14*Math.cos(j*2.75),-2.51],.122,.009)
  b.box(0x542a21,0,.89,-2.69,3.43,.213,.77)
 }
 for(let j=0;j<6;j++)b.box(j%2?0x476879:0x557183,0,3.54-j*.14,-2.85,7.37,.13,.14)
 const name=sign(bakery?'Antico forno':'Officina Mimì',3.23,.54)
 name.position.set(0,3.34,-2.753);group.add(name)
 lights(b,-2.42,2.78)
}
export function courtyard(set,id){
 const group=new T.Group(),b=batch()
 const water=set==='pier'||set==='terrace'
 b.box(water?0xd4b89c:0xca936e,0,-.14,3,44,.273,12)
 for(let i=-11;i<28;i++)b.box(0xa8806c,0,-.004,i*.43,39,.012,.012)
 for(let i=-18;i<18;i++)b.box(0xb2886f,i*.87,-.004,2,.014,.011,10)
 b.box(0x2887ae,0,-.72,-21,85,.063,37)
 for(let i=0;i<65;i++)b.box(i%3?0x69bece:0x3c9cbe,Math.sin(i*15)*15,-.682,-3.2-i*.23,1+(i%6)*.6,.014,.11)
 for(let i=-5;i<=5;i++){
  const h=3+Math.abs(Math.cos(i*1.38))*4
  b.rod(i%2?0x43879b:0x558898,[i*6,-1,-27],[i*6+2,h,-27],10,1.5,7)
 }
 for(let i=-2;i<=2;i++)balcony(b,-8.4+i*3.08,-15+Math.sin(i)*1.5,4+(i+3)%3*1.7,[0xde8775,0xffcb8b,0xe5b67b,0xdb8d70,cream][i+2],2)
 if(id===9)stands(b,group)
 else if(id===5)neighbourhood(b,group)
 else if(set==='shop')workshop(b,group,id===0)
 else if(id===7)station(b,group)
 else if(set==='stage'){
  b.box(0x430f29,0,3,-4.4,85,11,2)
  for(let i=-10;i<=10;i++)b.rod(i%2?0x922133:0x74132a,[i*.44,0,-3.23],[i*.44,6,-3.23],.33)
  for(const s of [-1,1]){
   b.rod(cream,[s*3.6,0,-2.68],[s*3.6,5,-2.68],.34,.3,14)
   for(let j=0;j<3;j++)b.box(wood,s*3.6,.1+j*.14,-2.68,1.01-j*.11,.14,1.01-j*.11)
  }
  lights(b,-2.16,3.18)
 }else{
  b.box(cream,0,.226,-2.76,31,.45,.32)
  for(let i=-34;i<35;i++)b.box(blue,i*.38,.684,-2.73,.049,.65,.057)
  b.box(blue,0,1.015,-2.73,29,.065,.077)
  if(set==='terrace'){
   for(const s of [-1,1]){
    const plant=batch()
    plant.rod(clay,[0,0,0],[0,.63,0],.26,.39)
    tree(plant,0,0,.39)
    const pot=plant.finish()
    pot.name='planter'
    if(id===8)pot.position.set(s*4.04,0,-.8)
    else pot.position.set(s*3.02,0,-1.7)
    group.add(pot)
   }
   lights(b,-2.53,2.69)
  }else{
   // A ferry beyond the harbour rail.
   b.box(blue,2.76,.04,-10,8.5,1.5,1.6)
   b.box(cream,2.62,1.41,-10,7.55,1.28,1.5)
   for(let i=-5;i<=5;i++)b.box(0x296885,2.67+i*.62,1.67,-9.235,.46,.33,.13)
   b.box(clay,4.74,2.47,-10,.9,.84,1)
   b.box(blue,4.74,2.89,-10,.96,.16,1.06)
   b.rod(blue,[1,2,-10],[1,3.57,-10],.058)
   if(id===6)group.add(breakfast())
  }
 }
 for(const s of [-1,1]){
  balcony(b,s*7.7,-3.7,6.53,s>0?0xc57156:0xeab263)
  if(set==='stage'||set==='shop'){
   for(let j=0;j<4;j++)balcony(b,s*(12.25+4.54*j),-3.84,7.23+j%2*1.1,[0xe2a573,0xbd7762,0xf2bc72,0xe68c71][j])
  }
  if(id!==8&&!(id===6&&s<0))tree(b,s*5.2,-1)
 }
 group.add(b.finish())
 return group
}

export function truckDetails(van){
 // Follow the slope of the old cab's front panel.
 const glass=batch(),ink=0x17253b
 glass.box(0x30516b,-2.211,1.655,0,.026,.713,1.62,new T.Euler(0,0,-.16))
 glass.rod(ink,[-2.25,1.29,-.44],[-2.32,1.29,-.44],.05)
 glass.rod(ink,[-2.32,1.29,-.44],[-2.27,1.575,.062],.019)
 glass.rod(ink,[-2.278,1.464,-.55],[-2.242,1.686,.67],.023)
 glass.rod(0xb9cbd0,[-2.299,1.477,-.55],[-2.263,1.699,.67],.007)
 const initials=sign('R · M',1.08,.308,'#efca8f','#852528')
 initials.position.copy(van.userData.board.position)
 const tray=batch()
 tray.box(0x504048,.42,1.074,1.28,.49,.016,.41)
 tray.rod(0x2f1e20,[.42,1.082,1.28],[.42,1.117,1.28],.182,.184,32)
 tray.torus(0x472720,.42,1.117,1.28,.169,.018,new T.Euler(Math.PI/2,0,0),32)
 for(let i=0;i<14;i++){
  const r=.036+i*.008
  tray.oval(i%3?0x201822:0x9e5429,.42+Math.cos(i*2.4)*r,1.116,1.28+Math.sin(i*2.4)*r,.023,.009,.019)
 }
 const burnt=tray.finish(),windshield=glass.finish(),pizza=bianca()
 pizza.scale.setScalar(.73)
 pizza.position.set(.47,1.066,1.29)
 windshield.name='windshield'
 van.add(windshield,initials,burnt,pizza)
 Object.assign(van.userData,{initials,burnt,pizza})
}

function button(b){
 b.rod(clay,[.232,.862,.091],[.232,.883,.091],.061,.061,24)
 b.torus(0xb13626,.232,.883,.091,.053,.006,new T.Euler(Math.PI/2,0,0),24)
 for(let i=0;i<4;i++){
  const x=.217+i%2*.03,z=.077+Math.floor(i/2)*.027
  b.rod(blue,[x,.883,z],[x,.885,z],.007)
 }
}
function starter(b){
 // Motor, solenoid, terminal posts and the small pinion on the shaft.
 const steel=0x9caab5,copper=0xcb713b
 const barrel=(c,x1,x2,r,y=.953,z=0)=>b.rod(c,[x1,y,z],[x2,y,z],r,r,20)
 barrel(blue,-.207,.064,.092)
 for(const x of [-.22,-.186,.042])barrel(steel,x,x+.019,.094)
 b.rod(steel,[.064,.953,0],[.165,.953,0],.103,.045,20)
 barrel(blue,.165,.246,.024)
 barrel(copper,.181,.223,.037)
 for(let i=0;i<9;i++){
  const a=i*Math.PI*2/9
  b.box(copper,.202,.953+.04*Math.cos(a),.04*Math.sin(a),.042,.016,.015,new T.Euler(a,0,0))
 }
 barrel(steel,-.111,.085,.052,1.02,-.113)
 barrel(0x532e23,-.145,-.111,.051,1.02,-.113)
 for(const y of [.996,1.044])barrel(copper,-.181,-.145,.011,y,-.113)
 for(const x of [-.165,.025]){
  b.box(steel,x,.878,0,.053,.036,.26)
  b.rod(blue,[x,.896,.104],[x,.909,.104],.015,.015,6)
 }
}
function bricks(b){
 for(const s of [-1,1]){
  const x=.084*s,z=.033*s
  b.panel(s<0?0xc95930:0xcd6134,x,.913,z,.151,.106,.302,.09,.006)
  for(let i=-1;i<=1;i++)for(const side of [-1,1]){
   const k=x+side*.031,t=z+i*.084
   b.panel(0x8e422c,k,.966,t,.044,.002,.058,.24)
   b.panel(0x632b23,k,.968,t-.004,.044,.002,.05,.22)
  }
 }
}
function bianca(){
 // Four pieces. The last off-centre cut mirrors the player's white pizza.
 const b=batch()
 const tilt=new T.Euler(-Math.PI/2,0,0)
 const a=Math.acos(.17),angles=[0,a,Math.PI,2*Math.PI-a,2*Math.PI]
 b.rod(0x397581,[0,0,0],[0,.019,0],.237,.24,36)
 b.rod(0x8c4f2c,[0,.019,0],[0,.02,0],.204,.204,36)
 for(let k=0;k<4;k++){
  const start=angles[k],arc=angles[k+1]-start
  const x=.009*Math.sign(Math.cos(start+arc/2)),z=k<2?-.009:.009
  const shape=new T.Shape()
  shape.moveTo(.191*.17,0)
  shape.lineTo(.191*Math.cos(start),.191*Math.sin(start))
  shape.absarc(0,0,.191,start,start+arc)
  shape.closePath()
  const base=new T.ExtrudeGeometry(shape,{depth:.027,bevelEnabled:false})
  b.add(base,0xffd184,x,.02,z,tilt)
  const rim=new T.TorusGeometry(.188,.014,7,15,arc)
  rim.rotateZ(start)
  b.add(rim,0xd99046,x,.046,z,tilt)
 }
 for(let i=0;i<29;i++){
  const a=i*2.39,r=.032+.0047*i,dx=Math.cos(a)*r,dz=r*Math.sin(a)
  if(Math.abs(dx-.191*.17)<.011||Math.abs(dz)<.011)continue
  const x=dx+(dx>.191*.17?.009:-.009),z=dz+Math.sign(dz)*.009
  b.oval(i%3?0xffeaae:0xc88138,x,.046,z,.012,.003,.009)
  if(i%5===1)b.oval(0x56722c,x,.049,z,.018,.002,.004,new T.Euler(0,a,0))
 }
 const plate=b.finish()
 plate.rotation.y=-.47
 return plate
}
function jacket(b){
 // The jacket shelters the jar, with its zipper open towards the viewer.
 const fabric=0x11666a,trim=0xffbd4a
 const folds=[[.26,.864],[.24,.945],[.22,1.07],[.23,1.19],[.207,1.307]]
 const cloth=folds.map(([r,y])=>new T.Vector2(r,y))
 b.add(new T.LatheGeometry(cloth,24,.88,Math.PI*2-1.76),fabric)
 b.add(new T.LatheGeometry(cloth.reverse(),24,.88,Math.PI*2-1.76),0x184452)
 b.oval(fabric,0,1.327,0,.224,.059,.224)
 for(const s of [-1,1]){
  let prev
  for(const [r,y] of folds){
   const point=[s*r*Math.sin(.88),y,r*Math.cos(.88)]
   if(prev)b.rod(trim,prev,point,.009)
   prev=point
  }
  const arm=[s*.22,1.17,-.014],wrist=[s*.273,.951,.108]
  b.oval(fabric,s*.19,1.187,-.019,.091,.112,.104)
  b.rod(fabric,arm,wrist,.069,.056)
  b.rod(trim,wrist,[s*.279,.913,.125],.055)
 }
}

export function insert(kind,credit){
 const root=new T.Group(),b=batch()
 root.name=kind
 counter(b,0,0)
 if(kind==='starter')starter(b)
 else if(kind==='bricks')bricks(b)
 else if(kind==='pizza'){
  const plate=bianca()
  plate.position.set(-.061,.861,0);root.add(plate)
  button(b)
 }else if(kind==='train'){
  const ticket=print(.54,.278,(g,w,h)=>{
   g.fillStyle='#ffedc4';g.fillRect(0,0,w,h)
   g.fillStyle='#236665';g.fillRect(0,0,w,92)
   g.fillStyle='#ffffff';g.font='bold 54px monospace';g.fillText('SOLA ANDATA',38,65)
   g.fillStyle='#243b59';g.font='bold 73px monospace'
   g.fillText('SALERNO',38,192)
   g.fillText('TORINO',38,283)
   g.font='49px monospace';g.fillText('2ª CLASSE',38,363)
   for(let j=0;j<h;j+=23)g.fillRect(563,j,4,12)
   for(let j=0;j<20;j++)g.fillRect(608+j*6,117,2+j%4,244)
  })
  ticket.rotation.set(-Math.PI/2,0,.083)
  ticket.position.y=.866;root.add(ticket)
 }else if(kind==='ledger'){
  const ledger=print(.442,.483,(g,w,h)=>{
   g.fillStyle='#fff5da';g.fillRect(0,0,w,h)
   g.fillStyle='#accbcb'
   for(let j=0;j<7;j++)g.fillRect(0,180+j*99,w,3)
   g.fillStyle='#284976';g.textAlign='center'
   g.font='italic bold 96px Georgia';g.fillText('Conti di Lia',w/2,132)
   g.font='bold 61px monospace'
   for(const [i,title,cents] of [[0,'Forno',PRICE],[1,'Quote',-credit],[3,'Restano',PRICE-credit]]){
    if(i===3)g.fillStyle='#a03832'
    g.textAlign='left';g.fillText(title,67,363+i*99)
    g.textAlign='right';g.fillText(cents/100+' €',w-67,363+i*99)
   }
   g.fillRect(65,534,w-130,7)
  })
  ledger.rotation.set(-Math.PI/2,0,-.074)
  ledger.position.y=.866;root.add(ledger)
 }else if(['receipt','sketch','button'].includes(kind)){
  const paper=print(.37,.445,(g,x,y)=>{
   g.fillStyle='#ffedc4';g.fillRect(0,0,x,y)
   g.fillStyle='#493539';g.textAlign='center'
   if(kind==='sketch'){
    // A child's coloured-pencil sketch on the back of the receipt.
    g.lineCap='round';g.lineJoin='round'
    const stroke=(color,...pts)=>{
     g.strokeStyle=color;g.lineWidth=12;g.beginPath()
     for(const [x,y] of pts)g.lineTo(x,y)
     g.stroke()
    }
    const ink='#31577b'
    stroke('#87814e',[59,724],[358,704],[699,713])
    stroke(ink,[118,595],[99,299],[589,311],[667,601],[112,592])
    for(let i=0;i<5;i++){
     const x=139+90*i
     stroke(ink,[x,419],[x-8,342],[x+65,346],[x+64,419],[x,419])
    }
    stroke('#ca5136',[125,493],[622,508],[135,521],[625,536])
    for(const x of [154,241,506,599])stroke(ink,[x,596],[x+4,684],[x+31,681])
    g.fillStyle='#eca22f'
    g.beginPath();g.arc(605,155,66,0,Math.PI*2);g.fill()
    for(let i=0;i<10;i++){
     const a=i*.628
     stroke('#eca22f',...[83,117].map(r=>[605+Math.cos(a)*r,155+Math.sin(a)*r]))
    }
    g.font='italic 68px Georgia';g.fillStyle=ink;g.fillText('Paestum',237,222)
    return
   }
   g.font='bold 77px monospace';g.fillText('FORNO  RINO',x/2,126)
   g.fillRect(88,168,x-176,6)
   g.font='italic bold 102px Georgia';g.fillText('Una bianca',x/2,306)
   g.font='bold 158px monospace';g.fillText('06:10',x/2,498)
   g.fillRect(88,550,x-176,4)
   g.font='66px monospace';g.fillText('LIRE   200',x/2,683)
   g.font='54px monospace';g.fillText('SALERNO',x/2,830)
  })
  paper.rotation.set(-Math.PI/2,0,-.088)
  paper.position.set(-.026,.867,0);root.add(paper)
  if(kind==='button')button(b)
 }else if(kind==='key'||kind==='rearKey'){
  const brass=0xe6a348
  b.torus(brass,-.144,.884,0,.081,.017,new T.Euler(Math.PI/2,0,0),24)
  b.box(brass,.043,.883,0,.24,.028,.041)
  b.box(cream,.04,.899,-.01,.237,.005,.009)
  b.box(brass,.194,.884,.014,.112,.03,.042,new T.Euler(0,-.284,0))
  for(let i=0;i<3;i++)b.box(brass,.141+.041*i,.882,.042+.024*(i%2),.021,.031,.067)
  if(kind==='rearKey'){
   b.panel(blue,-.25,.871,-.218,.189,.019,.099,.32)
   const tag=sign('RETRO',.155,.053,'#fff0c8','#203652','bold')
   tag.rotation.x=-Math.PI/2
   tag.position.set(-.25,.882,-.229);root.add(tag)
  }else{
   // The ticket home echoes the one in the opposite direction later.
   const ticket=print(.343,.153,(g,w,h)=>{
    g.fillStyle='#ffedc4';g.fillRect(0,0,w,h)
    g.fillStyle='#236665';g.fillRect(0,0,w,64)
    g.fillStyle='#fff';g.font='bold 41px monospace';g.fillText('SOLA ANDATA',38,48)
    g.fillStyle='#21395b';g.font='bold 78px monospace'
    g.fillText('TORINO',36,158);g.fillText('SALERNO',36,251)
    for(let i=0;i<18;i++)g.fillRect(535+i*11,90,3+(i*7)%6,h-120)
    for(let y=0;y<h;y+=26)g.fillRect(485,y,5,14)
    g.fillStyle='#d2b88a';g.fillRect(0,h-8,w,8)
   })
   ticket.rotation.set(-Math.PI/2,0,.115)
   ticket.position.set(.13,.863,-.151);root.add(ticket)
   b.rod(0x883126,[-.28,.861,-.178],[-.28,.87,-.178],.085,.085,18)
   b.rod(clay,[-.28,.87,-.178],[-.28,.875,-.178],.082,.082,18)
   b.torus(0xfaa767,-.28,.875,-.178,.067,.002,new T.Euler(Math.PI/2,0,0),24)
   // Brass pizza paddle stamped on the old leather keyring.
   b.rod(cream,[-.293,.875,-.194],[-.293,.877,-.194],.028,.028,12)
   b.rod(cream,[-.291,.876,-.194],[-.251,.876,-.142],.005)
   b.torus(0x834326,-.144,.863,.012,.081,.013,new T.Euler(Math.PI/2,0,0),24)
   b.box(0x854529,.045,.862,.013,.235,.002,.04)
  }
  b.torus(0xbcbcc2,-.212,.89,-.103,.091,.005,new T.Euler(1.42,0,0))
 }else{
  if(kind==='jacket')jacket(b)
  b.rod(0x82b9ab,[0,.868,0],[0,1.248,0],.156,.156,24)
  b.rod(0xf4cc87,[0,.9,0],[0,1.118,0],.16,.16,24)
  b.rod(0xa63d27,[0,1.253,0],[0,1.319,0],.176,.176,24)
  for(let i=0;i<24;i++){
   const a=i*2.4
   b.oval(0xc68a50,.16*Math.cos(a),.917+(i%7)*.03,.16*Math.sin(a),.009,.013,.009)
  }
  b.box(0xffe3b4,0,1.199,.149,.206,.068,.036)
  const tag=sign('MADRE',.19,.054,'#682c23','#ffe6bc','bold')
  tag.position.set(0,1.199,.169);root.add(tag)
 }
 root.add(b.finish())
 return root
}
