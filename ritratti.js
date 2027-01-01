import {Color} from './three.module.js'
import {Part} from './forme.js'

const {sin,cos,PI}=Math
const ivory=0xfff3d9,ink=0x1d2634
// The evening uniforms are sewn onto the same torso and leg batches.
// Keep pockets and equipment close to the shirt, behind the carton.
function uniform(id,body,legs,top,accent,skin){
 const steel=0xbbd2dc,navy=0x142542
 if(id===16){
  // Sea-green scrubs with a bound V neck, clipped staff ID and pen.
  // Follow the break in the shoulder profile at y=1.35.
  body.quad([-.064,1.416,.073],[.064,1.416,.073],[.083,1.393,.105],[-.083,1.393,.105],skin)
  body.quad([-.083,1.393,.105],[.083,1.393,.105],[.054,1.35,.139],[-.054,1.35,.139],skin)
  body.tri([-.054,1.35,.139],[.054,1.35,.139],[0,1.29,.155],skin)
  for(const s of [-1,1]){
   body.quad([s*.083,1.393,.105],[s*.108,1.38,.103],[s*.081,1.35,.139],[s*.054,1.35,.139],accent)
   body.quad([s*.054,1.35,.139],[s*.081,1.35,.139],[0,1.252,.159],[0,1.29,.155],accent)
   body.box(s*.116,.901,.113,.113,.119,.021,top,-s*.44)
   body.box(s*.116,1.01,.115,.114,.017,.024,accent,-s*.44)
  }
  // Place the badge high enough to be seen above the raised carton.
  body.box(.115,1.241,.124,.103,.08,.019,0x075256,-.42)
  body.pole(.145,1.309,.12,.007,.057,0xff9458,.007,.149,.115)
  body.box(.101,1.224,.146,.094,.104,.011,ivory,-.34)
  body.box(.101,1.309,.152,.094,.019,.011,accent,-.34)
  body.box(.103,1.323,.151,.02,.023,.012,steel)
  body.oval(.081,1.276,.161,.014,.017,.006,0x508dac)
  for(const y of [1.255,1.271])body.box(.119,y,.151,.035,.005,.006,ink,-.31)
  // Tubing over the collar, silver ear pieces and a round diaphragm.
  const tube=0x12263f
  for(const s of [-1,1]){
   body.pole(s*.159,1.253,.116,.012,.124,tube,.013,s*.121,.097,8)
   body.pole(s*.121,1.377,.097,.013,.028,tube,.012,s*.103,-.015,8)
  }
  body.pole(-.099,1.231,.151,.013,.025,tube,.012,-.159,.116,8)
  body.oval(-.099,1.23,.151,.042,.042,.012,navy,10)
  body.oval(-.099,1.23,.159,.036,.036,.012,steel,10)
  body.oval(-.099,1.23,.169,.024,.024,.006,0x476786,10)
  body.pole(.084,1.1,.168,.01,.155,tube,.012,.159,.116)
  for(const x of [.043,.122]){
   body.pole(.084,1.1,.168,.007,.066,steel,.006,x,.17)
   body.oval(x,1.166,.17,.011,.014,.011,tube,6)
  }
  return
 }
 const police=id===17
 const yoke=police?navy:0x273b4d
 body.loft(0,0,0,[[1.281,.226,.159],[1.35,.21,.145],[1.406,.09,.094]],yoke,10)
 body.loft(0,0,0,[[1.356,.132,.113],[1.418,.099,.098]],yoke,10)
 body.loft(0,0,0,[[.876,.221,.157],[.937,.224,.16]],ink,10)
 body.box(0,.886,.155,.069,.041,.012,steel)
 for(const s of [-1,1]){
  body.box(s*.165,.875,.097,.078,.099,.059,navy,-s*.61)
  body.box(s*.167,1.351,0,.097,.026,.148,top)
  body.oval(s*.138,1.371,.034,.012,.009,.012,steel,6)
  body.box(s*.111,1.136,.129,.103,.087,.015,yoke,-s*.4)
  body.box(s*.111,1.204,.133,.107,.026,.018,top,-s*.4)
  body.oval(s*.107,1.197,.141,.008,.008,.005,steel,6)
 }
 if(police){
  // Pale reflective bands continue around the blue tunic.
  for(const [y,h,col] of [[1.239,.046,accent],[1.248,.026,ivory],[1.02,.022,ivory]]){
   const offset=col===ivory?.004:0,w=(y>1.2?.227:.218)+offset
   body.loft(0,0,0,[[y,w,.16+offset],[y+h,w,.16+offset]],col,10)
  }
  body.box(0,.945,.164,.014,.383,.01,navy)
  body.quad([-.077,1.396,.113],[.077,1.396,.113],[.046,1.35,.147],[-.046,1.35,.147],ivory)
  body.tri([-.046,1.35,.147],[.046,1.35,.147],[0,1.299,.159],ivory)
  body.box(-.11,1.286,.132,.069,.021,.015,steel,.41)
  for(const s of [-1,1])legs.pole(s*.11,.225,s*.063,.078,.033,accent,.081,s*.109,s*.063,8)
 }else{
  // Slate service jacket, shoulder radio, breast pen and keys on a belt.
  body.box(0,.941,.151,.011,.414,.011,steel)
  body.box(0,1.3,.16,.022,.038,.009,ink)
  body.box(.121,1.201,.138,.076,.109,.046,ink,-.38)
  body.pole(.146,1.296,.132,.006,.136,ink,.005,.162,.102)
  for(const y of [1.236,1.251,1.266])body.box(.122,y,.166,.055,.006,.007,steel,-.38)
  body.box(.12,1.281,.166,.038,.016,.009,accent,-.38)
  body.pole(-.141,1.219,.123,.007,.055,accent)
  body.box(-.104,1.267,.138,.063,.021,.011,steel,.42)
  body.oval(-.142,.894,.133,.021,.027,.014,steel,8)
  for(const s of [-1,1]){
   body.pole(-.142+s*.018,.813,.143,.006,.075,steel,.008,-.142,.143)
   body.box(-.139+s*.017,.814,.142,.019,.013,.01,steel)
   legs.box(s*.181,.603,.046,.069,.128,.088,yoke,-s*.67)
   legs.box(s*.181,.709,.047,.076,.027,.091,top,-s*.67)
  }
 }
}

// Silhouette comes first at street distance. At the door the cheek,
// brow and eye are separate planes so a side view keeps the same gaze.
// The moving parts stay in the three original head batches.
const haircuts=['quiff','bun','waves','long','band','braid','crop','ties','peak','bun',
 'swept','long','quiff','bob','peak','tail']
const castCuts={0:'beanie',2:'silver',4:'swept',5:'long',9:'knot',14:'flat'}
function tuft(b,x,y,z,w,h,d,offset,c){
 // A lock with a tapered, off-centre tip.
 let lower
 for(const [v,r,f] of [[-1,0,.87],[-.46,.8,.42],[.22,1,0],[.75,.72,0],[1,0,0]]){
  const p=[]
  for(let i=0;i<(r?6:1);i++)p.push([x+offset*f+w*r*cos(i*PI/3),y+h*v,z+d*(f*.58+r*sin(i*PI/3))])
  if(lower)for(let i=0;i<6;i++){
   const j=(i+1)%6
   if(!r)b.tri(lower[i],p[0],lower[j],c)
   else if(lower.length===1)b.tri(lower[0],p[i],p[j],c)
   else b.quad(lower[i],p[i],p[j],lower[j],c)
  }
  lower=p
 }
}
function hairStyle(face,id,cut,hair,accent,top,woman,skin){
 // A shallow crown behind the parting, with the temples clear of the eyes.
 face.loft(0,0,-.021,[[.096,.125,.09],[.206,.143,.136],[.266,.128,.145],
  [.302,.088,.101],[.315,.001,.001]],hair,12)
 if(id>=16){eveningHair(face,id,hair,accent);return}
 const highlight=new Color(hair).lerp(new Color(0xf1ba85),.07)
 if(cut==='beanie'){
  face.loft(0,0,0,[[.212,.153,.144],[.285,.148,.136],[.33,.092,.091],[.354,.01,.01]],top,12)
  face.pole(0,.201,0,.159,.05,top,.157,0,0,12)
  face.pole(0,.207,0,.16,.012,accent,.16,0,0,12)
  face.box(.069,.215,.139,.038,.033,.011,ivory,-.47)
 }else if(cut==='peak'||cut==='flat'){
  const c=cut==='peak'?top:0x2e4157
  face.loft(0,0,0,[[.211,.148,.142],[.26,.158,.155],[.313,.121,.137],[.335,.012,.014]],c,12)
  face.oval(0,.221,.132,.146,.014,.101,cut==='flat'?ink:accent,10)
  face.pole(0,.217,0,.152,.014,accent,.153,0,0,12)
  if(cut==='peak')face.ball(0,.27,.15,.028,.031,.009,ivory,8)
 }else if(cut==='silver'||cut==='waves'){
  // Rino has an open forehead. His neighbour wears a full wave.
  const receding=cut==='silver'
  face.loft(0,0,.02,[[.178,.12,.099],[.231,.113,.11],
   [.271,.091,.088],[.307,.028,.027]],receding?skin:hair,12)
  for(const s of [-1,1]){
   tuft(face,s*.116,.196,.007,.026,.076,.076,-s*.008,hair)
   tuft(face,s*.095,.236,.041,.04,.05,.049,-s*.01,highlight)
  }
  if(!receding)for(let k=-2;k<=2;k++)
   tuft(face,.046*k,.286-.007*k*k,.069,.056,.064,.073,.021,k%2?hair:highlight)
  else tuft(face,.019,.286,-.016,.1,.047,.085,-.045,hair)
 }else if(cut==='knot'||cut==='crop'||cut==='braid'){
  const n=cut==='crop'?10:13
  for(let i=0;i<n;i++){
   const a=i*PI*2/n
   const size=(cut==='crop'?.047:.06)+.008*sin(3*a)
   face.oval(.108*sin(a),.246+.012*sin(4*a),.099*cos(a)-.009,size,size*1.11,size,i%3?hair:highlight,5)
  }
  if(cut==='knot'){
   face.oval(.017,.34,-.039,.126,.086,.128,hair,10)
   face.pole(0,.265,0,.171,.037,0xec7152,.165,0,0,12)
   for(const s of [-1,1])tuft(face,-.095+.022*s,.301,.145,.024,.044,.024,s*.034,0xec7152)
  }
  if(cut==='braid'){
   for(let i=0;i<6;i++)face.oval(.132+.011*sin(i*3),.14-i*.046,.016+i*.015,.039,.045,.045,hair,5)
   face.pole(.131,-.096,.086,.032,.019,accent,.03)
  }
 }else{
  if(cut==='long'||cut==='bob'){
   const bob=cut==='bob'
   face.loft(0,0,-.077,[[bob?-.006:-.182,.16,.114],
    [.09,.152,.107],[.214,.136,.122],[.272,.11,.092]],hair,12)
   for(const s of [-1,1])tuft(face,.124*s,.094,.044,.026,bob?.116:.162,.048,s*.011,hair)
   if(bob)face.oval(0,.238,.084,.126,.045,.059,hair,10)
  }else if(cut==='ties'||cut==='tail'||cut==='bun'){
   if(cut==='bun')face.oval(-.058,.309,-.074,.095,.095,.096,hair)
   else for(const s of cut==='ties'?[-1,1]:[1]){
    tuft(face,s*.158,.083,-.07,.062,.157,.069,-.021*s,hair)
    face.oval(s*.133,.19,-.053,.044,.041,.048,accent,6)
   }
  }
  if(cut!=='bob'){
   const flip=[1,4,10,11,15].includes(id)?-1:1
   const high=cut==='quiff'||cut==='band'
   tuft(face,.047*flip,high?.305:.272,.069,.102,.069,.077,.048*flip,hair)
   tuft(face,-.064*flip,.254,.066,.071,.061,.071,-.042*flip,hair)
   tuft(face,.044*flip,high?.303:.273,.09,.08,.056,.055,-.065*flip,highlight)
   if(cut==='band')face.pole(0,.213,0,.176,.045,top,.177,0,0,12)
  }
 }
 if(woman){
  for(const s of [-1,1]){
   tuft(face,.122*s,.19,.035,.024,.084,.055,-.005*s,hair)
   face.ball(.14*s,.085,.045,.015,.022,.015,accent,7)
  }
 }
}

// A patch on the eye follows the slope of the cheek. The whole eye
// blinks together, while the spectacles stay still on the face.
function patch(b,x,y,z,w,h,col,side,slope=.19){
 let a=[x+w,y,z-side*w*slope]
 const centre=[x,y,z+.001]
 for(let k=1;k<=10;k++){
  const t=k*PI/5,u=w*cos(t),p=[x+u,y+h*sin(t),z-side*u*slope]
  b.tri(centre,a,p,col)
  a=p
 }
}
function spectacles(face,id,side,x){
 const square=id===14||id===4||id===18
 const metal=id===5?0x57314b:id===2?0x6a483d:id===9?0x7d222c:id===11?0xa43727:ink
 const lens=(i,inside,back=0)=>{
  const t=i*PI/6
  const outline=v=>square?Math.sign(v)*Math.sqrt(Math.abs(v)):v
  const u=(.046-.008*inside)*outline(cos(t))
  const v=((square?.033:.041)-.008*inside)*outline(sin(t))
  return [x+side*u,.14+v+(id===5?.13*u:0),.149-.21*u-.007*back]
 }
 for(let i=0;i<12;i++){
  face.quad(lens(i,0),lens(i+1,0),lens(i+1,1),lens(i,1),metal)
  face.quad(lens(i,0),lens(i+1,0),lens(i+1,0,1),lens(i,0,1),metal)
 }
 face.box(side*.117,.146,.075,.011,.011,.135,metal,side*.26)
 if(side===1)face.box(0,.14,.158,.032,.009,.007,metal)
}

function features(face,eyes,brows,id,skin,hair,ordinary,woman,glasses){
 const elder=id===2||id===14||id===18
 const angular=[0,5,8,11,14,17].includes(id)
 const cheek=id===2||id===6||id===9?.135:angular?.122:.128
 const jaw=woman?.092:angular?.118:.108
 const base=elder?-.029:-.014
 // A flatter front between the temples keeps the far eye attached in profile.
 const outline=[[0,1],[.49,.956],[.81,.765],[1,.15],[.89,-.5],[.49,-.86],
  [0,-1],[-.49,-.86],[-.89,-.5],[-1,.15],[-.81,.765],[-.49,.956]]
 let prev
 for(const [y,w,d] of [[base,.044,.071],[.013,jaw*.8,.111],[.05,jaw,.126],
  [.114,cheek,.133],[.162,cheek,.13],[.207,cheek*.95,.124],
  [.268,.091,.085],[.293,.035,.044]]){
  const next=outline.map(([a,b])=>[a*w,y,b*d])
  if(prev)for(let k=0;k<12;k++){
   const j=(k+1)%12
   face.quad(prev[k],prev[j],next[j],next[k],skin)
  }
  prev=next
 }
 const shade=new Color(skin).multiplyScalar(.73)
 const warm=new Color(skin).lerp(new Color(0xde5332),.23)
 const bearded=(!ordinary&&id===2)||[0,6,10,12].includes(id)&&ordinary
 const moustache=ordinary&&(id===2||id===14)||!ordinary&&id===14
 if(bearded){
  const short=id===6||id===0
  face.loft(0,0,.006,[[short?-.03:-.06,.049,.097],[.001,.099,.125],
   [.048,.122,.113],[.089,cheek,.061]],hair,12)
 }
 const tip=elder?.159:angular?.152:.154
 const wing=elder?.024:.018
 const centre=[0,.106,tip],left=[-wing,.101,.132],right=[wing,.101,.132]
 face.tri(left,centre,[0,.15,.126],skin)
 face.tri(right,centre,[0,.15,.126],warm)
 face.tri(left,right,centre,shade)
 const brow=elder?0x67423b:hair
 const iris=[0x72422e,0x366060,0x553735,0x6c4127][id%4]
 const gap=elder?.055:angular?.05:.052
 for(const s of [-1,1]){
  const x=gap*s
  face.oval(s*cheek,.116,-.001,.026,.043,.031,skin,6)
  face.ball(s*(cheek+.01),.119,.022,.013,.024,.008,warm)
  if(bearded)tuft(face,s*.115,.083,.029,.019,.074,.054,-.02*s,hair)
  if(moustache)tuft(face,s*.041,.084,.13,.048,.013,.014,s*.031,hair)
  if(woman||id===4){
   patch(face,s*.083,.103,.116,.017,.008,warm,s,.63)
   if([1,4,11,15].includes(id)){
    for(let i=0;i<3;i++)patch(face,s*(.064+i*.011),.101+(i%2)*.011,.131-i*.006,.0035,.0035,shade,s,.63)
   }
  }
  const hood=elder?.014:woman?.02:.017
  const broad=woman?.026:.023
  patch(eyes,x,.003,.132,broad+.002,hood+.003,0x36212a,s)
  patch(eyes,x,0,.134,broad,hood,0xfff6df,s)
  patch(eyes,x-s*.002,.002,.136,.014,hood,iris,s)
  patch(eyes,x-s*.002,.003,.138,.01,hood*.82,0x161724,s)
  patch(eyes,x-.005,.009,.14,.0045,.0045,0xffffff,s)
  if(glasses)spectacles(face,id,s,x)
  const thick=woman?.009:elder?.017:.014
  const lift=angular?.008:.003
  const depth=glasses?.134:.131
  brows.quad([.022*s,0,depth],[.061*s,lift,depth-.007],
   [.061*s,lift+thick,depth-.007],[.022*s,thick,depth],brow)
  brows.quad([.061*s,lift,depth-.007],[.093*s,-.01,depth-.025],
   [.093*s,-.004,depth-.025],[.061*s,lift+thick,depth-.007],brow)
 }
}

function eveningHair(face,id,hair,accent){
 if(id===16){
  face.oval(0,.111,-.085,.134,.147,.079,hair)
  face.oval(.045,.278,-.081,.093,.069,.086,accent)
  face.oval(.064,.334,-.103,.108,.107,.105,hair,10)
  face.oval(-.054,.227,.084,.084,.049,.048,hair,10)
 }else if(id===17){
  // Two-tone peaked cap with a plain brass stud.
  face.loft(0,0,0,[[.205,.149,.149],[.26,.158,.155]],ink,12)
  face.loft(0,0,0,[[.252,.174,.168],[.302,.18,.17],[.351,.121,.121],[.357,0,0]],ivory,12)
  face.oval(0,.213,.129,.149,.015,.096,ink,10)
  face.oval(0,.256,.17,.021,.022,.01,0xffcf54)
 }else{
  face.oval(-.039,.266,.046,.109,.058,.084,hair,10)
  for(const s of [-1,1]){
   face.oval(s*.125,.173,.005,.022,.068,.071,0xadb1ae)
   face.oval(s*.024,.094,.135,.026,.008,.008,hair)
  }
 }
}

// Six city regulars used to share the exact face and clothes of the
// family. Keep the cast recognisable from the film to their doorstep.
const neighbours={
 0:[0xbb7552,0x231e21,0x0b6466,0xf5c85a,0x39314e],
 2:[0xf6bf92,0xffeee0,0x802337,0xeac690,0x3e3647],
 4:[0xe2a276,0x913320,0x578434,0xffecab,0x2a3642],
 5:[0x945139,0x271e26,0x1d7d94,0x81f1d8,0x322449],
 9:[0xf7b484,0xa35321,0xc5404d,0xfee1c2,0x534273],
 14:[0xc9855c,0x4b2b26,0xe9a138,0x344961,0x2e4149]
}
// Gio touches his cap, Rino opens his arms, Vera waves with both hands,
// Lia greets with a hand on her heart and Mimì raises his left hand.
const familyGreeting={0:'cap',2:'open',5:'both',9:'heart',14:'left'}
const streetGreeting=['wave','left','ready','open']
// Keep the film costumes at the door, sewn into the moving torso/head
// batches. The apron, pockets and pendant stay behind the nearest lid.
function costume(id,body,face){
 if(id===2||id===9){
  const c=id===2?0xffe6be:0xec7152
  body.box(0,.944,.17,.284,.36,.025,c)
  for(const s of [-1,1])body.pole(s*.125,1.22,.159,.017,.141,c,.017,s*.109,.121)
  body.box(0,.759,.16,.33,.23,.034,c)
  body.box(0,.918,.184,.324,.033,.011,0x9b3b2e)
  body.box(.055,1.046,.186,.114,.069,.011,0xc87851)
 }else if(id===14){
  for(const s of [-1,1]){
   body.box(s*.127,1.11,.144,.086,.084,.026,0xffc460)
   body.box(s*.127,1.164,.157,.093,.017,.016,0xe4cfaf)
  }
  body.box(.126,1.169,.145,.024,.094,.023,0xb3221b)
 }else if(id===5){
  for(const s of [-1,1])body.pole(0,1.191,.17,.011,.162,0xeec976,.011,s*.11,.126)
  body.oval(0,1.197,.177,.024,.034,.016,0x54f0ca)
  face.oval(-.111,.233,.125,.032,.032,.025,0x54f0ca)
 }else if(id===0){
  body.box(0,1.155,.156,.41,.035,.023,0xf5c13c)
  body.box(0,1.086,.158,.39,.032,.019,0xfff0cc)
 }
}
// Strong shapes above the box line, with seams and pockets kept on the
// moving torso. Follow the ribs around the waist instead of floating a
// straight strip in front of a curved shirt.
function wardrobe(id,body,top,accent,skin,waist,trim){
 const shade=new Color(top).multiplyScalar(.62)
 const band=(y,h,col)=>{
  const width=y<1.04?waist+(.218-waist)*(1.04-y)/.112:waist+(.222-waist)*(y-1.04)/.24
  const depth=y<1.04?.153:.155
  body.loft(0,0,0,[[y,width+.005,depth+.005],[y+h,width+.005,depth+.005]],col,12)
 }
 function collar(color,hem,neck){
  body.quad([-.077,1.397,.107],[.077,1.397,.107],[.104,1.35,.151],[-.104,1.35,.151],color)
  body.tri([-.104,1.35,.151],[.104,1.35,.151],[0,neck,.167],color)
  for(const s of [-1,1]){
   body.quad([0,neck,.167],[.104*s,1.35,.151],[.12*s,1.345,.142],[0,neck-.028,.169],hem)
   body.tri([.1*s,1.389,.102],[.14*s,1.339,.119],[.051*s,1.292,.162],hem)
  }
 }
 function blossom(x,y){
  for(let i=0;i<5;i++){
   const a=i*PI/2.5
   body.ball(x+.021*sin(a),y+.021*cos(a),.149,.014,.014,.008,ivory)
  }
  body.ball(x,y,.155,.014,.015,.008,0xffbc2c)
 }
 if([0,2,9,10].includes(id)){
  // Open overshirt and tee. A single side has the button row.
  const inside=id===2?accent:ivory
  body.quad([-.077,.862,.158],[.077,.862,.158],[.077,1.32,.162],[-.077,1.32,.162],inside)
  body.quad([-.077,1.32,.162],[.077,1.32,.162],[.074,1.358,.151],[-.074,1.358,.151],inside)
  body.quad([-.074,1.358,.151],[.074,1.358,.151],[.074,1.39,.114],[-.074,1.39,.114],inside)
  for(const s of [-1,1]){
   body.quad([.069*s,.855,.161],[.085*s,.855,.159],[.09*s,1.316,.164],[.064*s,1.316,.167],shade)
   body.quad([.07*s,1.156,.168],[.141*s,1.299,.139],[.094*s,1.388,.109],[.068*s,1.323,.168],top)
   body.tri([.141*s,1.299,.133],[.081*s,1.267,.174],[.161*s,1.32,.122],shade)
  }
  for(const y of [.934,1.026,1.118])body.ball(-.076,y,.167,.01,.01,.008,accent)
  if(id===9)blossom(.121,1.253)
  else {
   body.box(.133,1.142,.128,.092,.084,.013,shade,-.5)
   body.box(.132,1.215,.132,.095,.017,.019,accent,-.5)
  }
 }else if(id===1||id===7||id===15){
  collar(skin,accent,id===15?1.286:1.234)
  if(id===15)blossom(-.109,1.238)
  else {
   for(const y of [1.128,1.167])body.ball(0,y,.157,.01,.01,.009,ivory)
   band(.9,.026,accent)
  }
 }else if(id===3||id===11){
  // A folded neckerchief with two tails tucked over the shoulder.
  const dark=new Color(accent).multiplyScalar(.62)
  body.pole(0,1.346,0,.148,.056,accent,.122,0,0,12)
  body.quad([-.125,1.364,.102],[.105,1.357,.114],[.056,1.274,.165],[-.044,1.303,.165],accent)
  body.tri([-.116,1.353,.117],[.055,1.289,.166],[-.012,1.297,.166],dark)
  body.quad([.047,1.31,.164],[.086,1.32,.158],[.139,1.19,.124],[.07,1.151,.153],accent)
  body.tri([.047,1.31,.167],[.088,1.313,.161],[.013,1.203,.163],dark)
  body.ball(.057,1.304,.166,.024,.021,.014,ivory,8)
 }else if(id===4&&trim){
  // Track jacket shared by the courier in the family scenes.
  body.box(0,.866,.151,.02,.493,.012,accent)
  body.box(0,1.262,.16,.026,.057,.009,ivory)
  for(const s of [-1,1]){
   body.quad([.012*s,1.168,.159],[.109*s,1.214,.144],[.109*s,1.272,.144],[.012*s,1.224,.159],accent)
   body.quad([.109*s,1.214,.144],[.189*s,1.26,.085],[.189*s,1.322,.081],[.109*s,1.272,.144],accent)
  }
 }else if(id===4||id===8||id===12){
  if(id===8)collar(ink,ivory,1.265)
  for(let k=0;k<5;k++)band(.94+k*.069,id===12?.026:.014,accent)
  if(id!==12){
   body.box(-.111,1.213,.145,.066,.079,.011,ivory,.34)
   body.box(-.11,1.22,.151,.046,.062,.012,top,.34)
  }
 }else if(id===5){
  band(.93,.04,accent)
  body.quad([-.145,1.335,.122],[-.096,1.35,.143],[-.045,1.278,.16],[-.098,1.265,.145],ink)
  body.quad([-.098,1.265,.145],[-.045,1.278,.16],[.036,1.169,.17],[-.012,1.132,.166],ink)
  body.quad([-.012,1.132,.166],[.036,1.169,.17],[.114,1.039,.137],[.075,1.005,.148],ink)
  body.quad([.075,1.005,.148],[.114,1.039,.137],[.182,.923,.092],[.164,.875,.113],ink)
  body.box(-.035,1.172,.169,.061,.037,.012,0xf5c15d)
  body.box(-.035,1.181,.181,.038,.018,.009,ink)
 }else if(id===13){
  for(let k=-3;k<=3;k++)body.ball(k*.034,1.258+.009*k*k,.157-.003*k*k,.017,.017,.014,ivory,7)
  body.ball(0,1.221,.161,.021,.027,.014,accent,8)
  band(.949,.05,accent)
 }else{
  collar(ink,top,1.271)
  body.box(0,.88,.153,.014,.347,.012,shade)
  for(const s of [-1,1]){
   body.box(s*.11,1.142,.132,.102,.083,.012,shade,-s*.44)
   body.box(s*.11,1.216,.138,.101,.023,.013,accent,-s*.44)
   body.ball(s*.11,1.223,.15,.008,.008,.008,ivory)
  }
 }
}

export function portrait(variant,ordinary=false){
 const local=ordinary&&neighbours[variant]
 const [skin,hair,top,accent,jeans]=local||[
  [0xe8a274,0x542a22,0x854633,0xffe6be,0x24364e],
  [0xc6825d,0x3c2525,0xc43259,0xffda73,0x1b4051],
  [0xe9ad80,0xcac0b2,0x315580,0xd86044,0x6a483d],
  [0xf3b682,0xa13d28,0xffac29,0x197e93,0x2d4863],
  [0xc77f50,0x39211b,0x174d87,0x71d7e8,0x32353a],
  [0xf1ba8c,0x392233,0x7d3470,0xffb040,0x213859],
  [0x965136,0x302724,0x379569,0xd7f0e2,0x3f3542],
  [0xdf976b,0x4b291a,0xe76429,0xf6d670,0x133754],
  [0xe29b6a,0x873a1d,0xc93232,0xfae185,0x302b34],
  [0x84462c,0x221933,0x0b7f91,0xeadc96,0x432733],
  [0xe5a982,0x5c3025,0xa4314e,0xefe9d7,0x263855],
  [0xf0af84,0xeb964b,0x1e5864,0xff7c58,0x363140],
  [0xe6a66f,0x2d1f24,0xf1e3ba,0x233d71,0x39516c],
  [0xba7a58,0x47312b,0x7c2651,0x8be4dd,0x252942],
  [0xd59172,0xb7af98,0x14445e,0xf19b45,0x504342],
  [0xffc399,0x61351c,0x55af84,0xffed96,0x263e5a],
  [0xe3a377,0x472536,0x007575,0x86ead2,0x13555b],
  [0xb97251,0x281e28,0x254e8f,0xdbfa58,0x152b49],
  [0xe2a375,0x565052,0x476070,0xf3bd59,0x243346]
 ][variant];
 const legs=new Part(),body=new Part(),face=new Part(),eyes=new Part(),brows=new Part()
 const evening=variant>=16,woman=evening?variant===16:variant%2===1,old=variant===2||variant===14
 const glasses=local?variant===9:old||[4,5,11,13,18].includes(variant)
 const family=!ordinary&&familyGreeting[variant],side=variant%2?-1:1
 const boot=evening&&!woman||old||family&&variant===0
 const stride=boot?.142:[.107,.12,.128][variant%3]
 const casualShoe=variant%3===0?ivory:variant%3===1?jeans:top
 for(const s of [-1,1]){
  const x=stride*s,z=s*side*(boot?.034:.061)
  const shoe=boot?0x3e302e:evening?ivory:casualShoe
  legs.loft(x,0,z+.045,[[.004,.074,.145],[.036,.078,.147]],boot?ink:ivory,10)
  legs.loft(x,0,z+.045,[[.036,.078,.147],[.078,.077,.136],[.116,.056,.092]],shoe,10)
  legs.pole(x,.064,z,.074,.092,shoe,.077,x,z,8)
  if(!boot)for(const y of [.088,.103])legs.box(x,y,z+.142,.061,.011,.021,accent)
  legs.pole(x,.134,z,.071,.32,jeans,.078,x*.94,z+.021,8)
  legs.pole(x*.94,.448,z+.021,.08,.431,jeans,.109,s*.088,0,8)
  legs.pole(x,.125,z,.077,.038,new Color(jeans).multiplyScalar(1.38),.079,x,z,8)
 }
 legs.loft(0,0,0,[[.745,.182,.123],[.85,.201,.132],[.95,.162,.13]],jeans)
 const waist=evening?.21:old||variant===6?.234:woman?.178:.204
 body.loft(0,0,0,[[.845,.21,.145],[.928,.218,.153],[1.04,waist,.148],
  [1.28,.222,.155],[1.35,.206,.139],[1.405,.084,.09]],top,evening?10:12)
 body.pole(0,1.37,0,.076,.124,skin,.073)
 if(!evening)body.loft(0,0,0,[[1.374,.16,.13],[1.417,.109,.098],[1.422,.073,.076]],accent,12)
 if(evening)uniform(variant,body,legs,top,accent,skin)
 else if(family)costume(variant,body,face)
 else wardrobe(variant,body,top,accent,skin,waist,!ordinary)
 const cut=local?haircuts[variant]:castCuts[variant]||haircuts[variant]
 hairStyle(face,variant,cut,hair,accent,top,woman,skin)
 features(face,eyes,brows,variant,skin,hair,ordinary,woman,glasses)
 const greeting=family||(evening?['wave','ready','open'][variant-16]:streetGreeting[variant%4])
 return {legs,body,face,eyes,brows,skin,top,accent,side,glasses,family,old,greeting}
}
