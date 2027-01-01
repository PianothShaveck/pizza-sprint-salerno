import * as T from './three.module.js'
import {batch} from './veicoli.js'
import {print,sign} from './forno.js'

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
 for(const s of [-1,1]){
  b.box(0x763920,x+s*.84,.40,z,.1,.79,.53)
  b.box(0xe4b481,x+s*.87,.924,z,.27,.12,.33)
 }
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
   for(const x of [-3.02,3.02]){
    b.rod(clay,[x,0,-1.7],[x,.63,-1.7],.26,.39)
    tree(b,x,-1.7,.39)
   }
   lights(b,-1.93,2.69)
  }else{
   // A ferry beyond the harbour rail.
   b.box(blue,2.76,.04,-10,8.5,1.5,1.6)
   b.box(cream,2.62,1.41,-10,7.55,1.28,1.5)
   for(let i=-5;i<=5;i++)b.box(0x296885,2.67+i*.62,1.67,-9.235,.46,.33,.13)
   b.box(clay,4.74,2.47,-10,.9,.84,1)
   b.box(blue,4.74,2.89,-10,.96,.16,1.06)
   b.rod(blue,[1,2,-10],[1,3.57,-10],.058)
   if(id===6){
    counter(b,2.34,-1.18)
    for(let i=0;i<5;i++)b.rod(cream,[1.58+i*.36,.87,-1.19],[1.58+i*.36,.91,-1.19],.145)
   }
  }
 }
 for(const s of [-1,1]){
  balcony(b,s*7.7,-3.7,6.53,s>0?0xc57156:0xeab263)
  if(set==='stage'||set==='shop'){
   for(let j=0;j<4;j++)balcony(b,s*(12.25+4.54*j),-3.84,7.23+j%2*1.1,[0xe2a573,0xbd7762,0xf2bc72,0xe68c71][j])
  }
  tree(b,s*5.2,-1)
 }
 group.add(b.finish())
 return group
}

export function insert(kind,back,sketch=false){
 const root=new T.Group(),b=batch()
 counter(b,0,0)
 if(kind==='ticket'){
  const paper=print(.37,.445,(g,x,y)=>{
   g.fillStyle='#ffedc4';g.fillRect(0,0,x,y)
   g.fillStyle='#493539';g.textAlign='center'
   if(sketch){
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
   if(back){
    g.strokeStyle='#376086';g.lineWidth=10;g.lineJoin='round'
    g.beginPath();g.moveTo(196,778);g.lineTo(179,619);g.lineTo(554,632);g.lineTo(597,765);g.closePath();g.stroke()
    for(let i=0;i<5;i++)g.strokeRect(209+i*66,650,44,48)
    for(const k of [244,507]){g.beginPath();g.arc(k,790,36,0,2*Math.PI);g.stroke()}
   }else{
    g.font='66px monospace';g.fillText('LIRE   200',x/2,683)
    g.font='54px monospace';g.fillText('SALERNO',x/2,830)
   }
  })
  paper.rotation.set(-Math.PI/2,0,-.088)
  paper.position.set(-.026,.867,0);root.add(paper)
  if(back&&!sketch){
   b.rod(clay,[.221,.862,.091],[.221,.898,.091],.064,.064,24)
   for(let i=0;i<4;i++)b.rod(blue,[.206+i%2*.03,.899,.079+Math.floor(i/2)*.027],[.206+i%2*.03,.903,.079+Math.floor(i/2)*.027],.007)
  }
 }else if(kind==='key'){
  const brass=0xe6a348
  b.torus(brass,-.144,.884,0,.081,.017,new T.Euler(Math.PI/2,0,0),24)
  b.box(brass,.043,.883,0,.24,.028,.041)
  b.box(cream,.04,.899,-.01,.237,.005,.009)
  b.box(brass,.194,.884,.014,.112,.03,.042,new T.Euler(0,-.284,0))
  for(let i=0;i<3;i++)b.box(brass,.141+.041*i,.882,.042+.024*(i%2),.021,.031,.067)
  b.rod(clay,[-.28,.867,-.178],[-.28,.873,-.178],.088,.088,12)
  b.torus(0xbcbcc2,-.212,.89,-.103,.091,.005,new T.Euler(1.42,0,0))
 }else{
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
