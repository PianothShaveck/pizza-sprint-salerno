import {Group,Vector3,IcosahedronGeometry,MeshLambertMaterial} from './three.module.js'
import {Part} from './forme.js'

// Coordinate locali in metri, come salerno.json. L'asse +Z di ciascuna
// scena guarda la strada. I personaggi e le conversazioni sono di fantasia.
export const INCONTRI=[
 ['scopa',-557.15,-885.92,3.008,'I nonni della Villa','Lungomare Trieste',
  'Scopa! E il settebello è mio.','E io che ti ho insegnato a giocare!'],
 ['palleggi',-365.37,-897.64,-3.059,'I ragazzi del pallone','Lungomare Trieste',
  'A venti palleggi offri la pizza!','Allora mi fermo a diciannove.'],
 ['impasto',-357.45,-989.85,-.117,'Lello e l’apprendista','Via Roma',
  'Gira il disco e lascialo volare!','E se atterra sul motorino?'],
 ['tela',-325.09,-1081.86,-.303,'La pittrice e il modello','Piazza Sedile del Campo',
  'Fermo così, mi manca il naso.','Sono fermo da due campane!'],
 ['caffe',-99.45,-897.66,2.744,'Le amiche del bar','Via Roma',
  'Un altro caffè prima di salire?','Solo se poi mi porti in spalla!'],
 ['limoni',715.54,-1107.46,-1.843,'Il banco di Carmela','Via Piave',
  'Senti che profumo, questi limoni!','Due per la granita, grazie.'],
 ['traghetto',852.07,-434.24,2.622,'Le sorelle in partenza','Piazza della Concordia',
  'Il traghetto per Amalfi è quello?','Sì, e la valigia è questa!'],
 ['stazione',1005.44,-546.2,-.825,'Gli amici del binario','Piazza Vittorio Veneto',
  'Il treno fa dieci minuti di ritardo.','Giusto il tempo di una pizzetta.'],
 ['foto',1368.96,-222.54,-.296,'La comitiva di Torrione','Lungomare Tafuri',
  'Tutti dentro, si vede il mare?','C’è pure il fattorino!'],
 ['alici',2153.83,-78.35,-.66,'Il pescivendolo','Via Sabato Robertelli',
  'Alici fresche, chi le vuole?','Un cartoccio per la nonna!'],
 ['aquilone',2969.17,873.6,-.703,'Nina e suo papà','Pastena',
  'Papà, arriva fino a Vietri?','Se gli dai abbastanza filo!'],
 ['bandiere',4894.38,2633.34,.789,'La trasferta in famiglia','Viale Antonio Bandiera',
  'Nonno, la bandiera la porto io!','E io tengo il ritmo!'],
 ['curva',5224.13,2709.07,-1.17,'I granata della curva','Stadio Arechi',
  'Sciarpe in alto, forza Salerno!','Fateci sentire fino a Pastena!'],
 ['gelati',1429.52,-1664.01,-2.056,'Il carretto dei gelati','Via Irno',
  'Nocciola o cioccolato?','Tutti e due, è il mio onomastico!'],
 ['panorama',2697,-1391.5,3.08,'Gli amici del sentiero','Casa Manzo',
  'Da qui conto tre navi nel golfo.','Quattro! Guarda dietro il molo.']
].map(([id,x,z,yaw,nome,luogo,battuta,replica])=>({id,x,z,yaw,nome,luogo,battuta,replica}))

const {sin,cos,PI,max,min,sqrt,floor,abs,atan2}=Math
const granata=0x9e2544,sole=0xffbd30,panna=0xfff0d7,mare=0x148b9c,blu=0x194677,
 corallo=0xeb553d,legno=0x985230,cuoio=0xc4834d,nero=0x24212c,grigio=0xe0d5c1
const sides=[-1,1],up=new Vector3(0,1,0)

function part(parent,draw,x=0,y=0,z=0){
 const b=new Part()
 draw(b)
 const m=b.mesh()
 parent.add(m)
 m.position.set(x,y,z)
 return m
}

// Il terreno vicino è fatto di due triangoli per quadrato di 4 m (suolo.js).
// Sui pendii il campione grezzo Y(x,z) può essere molto più alto delle scarpe.
function ground(Y,x,z){
 const a=4*floor(x/4),b=4*floor(z/4),u=(x-a)/4,v=(z-b)/4
 const h=Y(a+4,b)*min(u,1-v)+Y(a,b+4)*min(v,1-u)
 return h+(u+v<1?Y(a,b)*(1-u-v):Y(a+4,b+4)*(u+v-1))
}

class Quadro extends Group{
 constructor(post,city,shade){
  super()
  this.name=post.id
  this.Y=city.Y
  this.detail=!city.cpu
  this.position.set(post.x,ground(this.Y,post.x,post.z),post.z)
  this.rotation.y=post.yaw
  this.animations=[]
  this.actors=[]
  this.shadows=new Part()
  this.next=0
  scenes[post.id](this)
  this.add(this.shadows.mesh(shade))
  this.shadows=null
 }
 height(x,z){
  const {x:X,z:Z}=this.position,s=sin(this.rotation.y),c=cos(this.rotation.y)
  return ground(this.Y,X+c*x+s*z,Z+c*z-s*x)-this.position.y
 }
 shadow(x,z,width,depth,yaw=0){
  const s=sin(yaw),c=cos(yaw)
  const point=(u,v)=>[u,this.height(u,v)+.013,v]
  const centre=point(x,z)
  let prev
  for(let i=0;i<=12;i++){
   const u=width*cos(i*PI/6),v=depth*sin(i*PI/6)
   const edge=point(x+u*c+v*s,z+v*c-u*s)
   if(prev)this.shadows.tri(centre,edge,prev,nero)
   prev=edge
  }
 }
 at(x,z,yaw=0,scale=1){
  const g=new Group()
  g.position.set(x,this.height(x,z),z)
  g.rotation.y=yaw
  g.scale.setScalar(scale)
  this.add(g)
  return g
 }
 move(fn){this.animations.push(fn)}
 greet(t,r){
  // Direzione del motorino nel riferimento della scena. Limitare la
  // torsione del collo se il guidatore oltrepassa il gruppo di lato.
  const c=cos(this.rotation.y),s=sin(this.rotation.y)
  const dx=r.x-this.position.x,dz=r.z-this.position.z
  const x=dx*c-dz*s,z=dx*s+dz*c
  const {first,line,nods}=this.greeting
  for(let i=0;i<this.actors.length;i++)this.actors[i](t-first,t-line,t-nods[i],x,z)
 }
 dispose(){
  // Il materiale Lambert di Part è condiviso con i passanti della città.
  this.traverse(o=>o.geometry?.dispose())
  this.removeFromParent()
 }
}

// Due segmenti di lunghezza fissa. Il bersaglio è la mano, il gomito
// sceglie il lato esterno dell'arco, anche con la mano sopra la testa.
function arm(body,s,skin,shirt,accent){
 const length=.32
 const sleeve=part(body,b=>{
  b.pole(0,0,0,.082,.231,shirt,.072)
  b.pole(0,.224,0,.074,.036,accent,.072)
  b.pole(0,.255,0,.065,.085,skin,.061)
 },s*.216,1.31,0)
 const lower=part(body,b=>b.pole(0,-.018,0,.066,.335,skin,.042))
 const hand=part(body,b=>b.oval(0,0,0,.056,.075,.067,skin,6))
 let fingers
 function open(amount){
  if(!fingers&&!amount)return
  fingers??=part(hand,b=>{
   for(let i=0;i<4;i++)b.oval(s*(.031*i-.046),.08-.014*abs(i-1),.01,.016,.051,.021,skin,5)
   b.oval(-s*.055,.024,.021,.024,.05,.024,skin,5)
  })
  fingers.visible=amount>0
  fingers.scale.y=max(.01,amount)
 }
 const d=new Vector3(),bend=new Vector3(),line=new Vector3(),target=new Vector3()
 function pose(x,y,z){
  const shoulder=sleeve.position
  d.set(x,y,z).sub(shoulder)
  const l=min(length*2,d.length())
  d.normalize()
  bend.set(s*.55,-1,-.38)
  bend.addScaledVector(d,-bend.dot(d)).normalize()
  lower.position.copy(shoulder).addScaledVector(d,l/2).addScaledVector(bend,sqrt(length**2-l*l/4))
  hand.position.copy(shoulder).addScaledVector(d,l)
  sleeve.quaternion.setFromUnitVectors(up,line.subVectors(lower.position,shoulder).normalize())
  lower.quaternion.setFromUnitVectors(up,line.subVectors(hand.position,lower.position).normalize())
 }
 function reach(x,y,z){
  target.set(x,y,z)
  pose(x,y,z)
 }
 function hello(age,amount){
  const f=sin(age*10),arc=sin(PI*amount)
  const {x,y,z}=target
  pose(x+(s*(.46+.119*f)-x)*amount+s*.207*arc,
   y+(1.782-y)*amount,z+(.354-z)*amount+.143*arc)
  hand.rotation.z=s*(.518*f-.25)*amount
  open(amount)
 }
 reach(s*.29,.733,.12)
 return {hand,reach,hello,open}
}

function ease(value){
 const t=max(0,min(1,value))
 return t*t*(3-2*t)
}

function face(b,skin,hair,style,accent,detail){
 const {bun,cap,glasses,beard,curls}=style
 b.loft(0,0,.01,[[0,.054,.072],[.061,.12,.124],[.17,.142,.139],[.264,.122,.115],[.3,.04,.05]],skin,8)
 b.loft(0,0,-.015,[[.17,.148,.154],[.263,.151,.153],[.333,.114,.103],[.354,.006,.008]],hair,8)
 if(bun){
  b.oval(0,.273,-.129,.11,.115,.11,hair,6)
  b.oval(0,.349,-.187,.086,.084,.085,accent,6)
 }
 if(curls){
  for(let i=0;i<8;i++){
   const a=i*PI/4
   b.oval(.112*cos(a),.26+.021*cos(3*a),.104*sin(a),.077,.091,.077,hair,5)
  }
 }
 if(cap){
  b.loft(0,0,-.006,[[.21,.161,.169],[.281,.165,.161],[.36,.091,.086],[.37,0,0]],cap,8)
  b.oval(0,.212,.118,.15,.019,.136,accent,7)
 }
 for(const s of sides){
  b.box(.055*s,.132,.137,.026,.037,.019,nero)
  if(detail){
   b.box(.056*s,.181,.137,.062,.015,.013,hair)
   b.ball(.134*s,.125,.003,.026,.047,.03,skin)
   if(bun)b.ball(.144*s,.081,.013,.017,.024,.016,sole)
  }
  if(glasses)b.box(.061*s,.115,.15,.104,.067,.017,0x263345)
 }
 if(glasses)b.box(0,.151,.152,.04,.01,.011,nero)
 b.ball(0,.113,.148,.022,.021,.033,skin)
 if(beard)b.oval(0,.043,.066,.116,.077,.081,hair,7)
 b.box(0,.057,.137,.064,.014,.017,0x812d33)
 if(detail)for(const s of sides)b.box(s*.036,.066,.132,.016,.018,.018,0x812d33)
}

function person(q,x,z,yaw,shirt,style={}){
 const {size=1,skin=0xe9a276,hair=0x422a2a,pants=0x274160,accent=panna,
  seat=false,kick=0,apron,bag,hello=0}=style
 const root=q.at(x,z,yaw,size),body=new Group()
 const offset=seat?.164:.047
 q.shadow(x+sin(yaw)*offset,z+cos(yaw)*offset,size*.313,size*(seat?.483:.231),yaw)
 root.name='persona'
 body.position.y=seat?-.33:0
 root.add(body)
 function leg(b,s,offset){
  const x=s*.112,z=seat?.362:s*.043
  if(seat)b.box(x,.436,-.079,.175,.164,.51,pants)
  else b.pole(x,.439-offset,z,.077,.408,pants,.106,s*.09,0,6)
  b.pole(x,.092-offset,z,.059,.37,pants,.078,x,z,6)
  b.box(x,.011-offset,z+.046,.151,.047,.285,panna)
  b.box(x,.055-offset,z+.044,.144,.073,.27,kick?shirt:0x493442)
  if(q.detail)b.box(x,.11-offset,z+.093,.14,.026,.037,accent)
 }
 let foot
 part(root,b=>{
  for(const s of sides)if(s!==kick)leg(b,s,0)
  if(seat){
   b.box(0,.383,-.009,.489,.061,.434,cuoio)
   b.box(0,.763,-.232,.482,.149,.046,cuoio)
   for(const s of sides)for(const d of sides)
    b.box(s*.19,-.05,d*.186,.05,d>0?.48:.932,.05,legno)
  }
 })
 if(kick)foot=part(root,b=>leg(b,kick,.821),0,.821,0)
 part(body,b=>{
  b.loft(0,0,0,[[.762,.188,.128],[.902,.211,.144],[1.062,.194,.146],[1.299,.234,.149],[1.389,.129,.114]],shirt)
  b.pole(0,1.352,0,.081,.139,skin)
  b.pole(0,1.342,0,.152,.064,accent,.115)
  b.loft(0,0,0,[[.811,.204,.148],[.854,.214,.149]],accent)
  if(apron){
   b.box(0,.689,.143,.368,.461,.031,apron)
   b.box(0,1.15,.146,.213,.16,.022,apron)
   b.box(.054,1.18,.164,.056,.055,.01,shirt)
  }else if(bag){
   b.box(0,.893,-.209,.361,.388,.251,bag)
   b.box(0,.922,-.35,.272,.148,.052,accent)
   for(const s of sides)b.box(s*.133,1.037,.118,.057,.294,.037,bag)
  }else{
   b.box(.096,1.187,.139,.084,.071,.016,accent)
   if(q.detail)for(let i=0;i<3;i++)b.box(0,1.14+i*.073,.149,.015,.019,.012,accent)
  }
 })
 const head=part(body,b=>face(b,skin,hair,style,accent,q.detail),0,1.426,.009)
 const arms=sides.map(s=>arm(body,s,skin,shirt,accent))
 const hand=s=>arms[+(s>0)].hand
 const reach=(s,x,y,z)=>arms[+(s>0)].reach(x,y,z)
 const phase=x*3+z
 q.move(t=>{
  head.rotation.y=.126*sin(t*1.72+phase)
  head.rotation.x=(seat?.25:.02)+.054*sin(t*2.7-phase)
 })
 const delay=[0,.57,.27][q.actors.length]
 q.actors.push((age,sinceLine,sinceNod,u,v)=>{
  const t=age-delay
  const a=ease(t/.39)*ease((3.93-sinceLine)/.58)
  if(a&&!style.binoculars){
   const angle=atan2(u-x,max(2.4,v-z))-yaw
   const look=max(-1.27,min(1.27,atan2(sin(angle),cos(angle))))
   const nod=sinceNod<1.57?.158*sin(8*sinceNod)*(1-ease((sinceNod-.72)/.85)):0
   head.rotation.y+=(look-head.rotation.y)*a
   head.rotation.x+=(nod-.079-head.rotation.x)*a
  }
  if(hello)arms[+(hello>0)].hello(t,ease(t/.404)*ease((2.29-t)/.413))
 })
 return {root,head,body,foot,hand,reach,open:s=>arms[+(s>0)].open(1)}
}

function wave(q,p,s,phase=0){
 p.open(s)
 q.move((t,near)=>{
  const a=sin(7*t+phase)
  p.reach(s,s*(.49+.085*a),1.65+.127*near+.044*cos(5*t),.223)
  p.hand(s).rotation.z=s*.51*a
 })
}

function table(b,color,r=.44,h=.74){
 b.box(0,h-.065,0,2*r,.065,1.63*r,legno)
 b.box(0,h,0,2*r-.056,.012,1.63*r-.056,color)
 b.pole(0,-.021,0,.209,h-.034,cuoio,.056)
 b.box(0,-.026,0,.54,.066,.453,legno)
}

function scopa(q){
 q.shadow(0,0,.526,.407)
 part(q,b=>{
  table(b,0x218257)
  for(let i=0;i<5;i++){
   const x=i*.108-.22,z=sin(i*4)*.14
   b.box(x,.754,z,.092,.008,.146,panna,i*.119)
   b.ball(x,.764,z,.022,.005,.028,i%2?sole:corallo)
  }
  b.box(.013,.757,-.247,.093,.027,.154,panna)
  b.box(.013,.785,-.247,.082,.003,.138,blu)
 })
 for(const s of sides){
  const p=person(q,s*.808,.021,-s*1.436,s<0?blu:corallo,
   {seat:true,hair:grigio,beard:s<0,bun:s>0,glasses:s>0,accent:sole})
  p.reach(s,.196*s,1.365,.359)
  part(p.hand(s),b=>{
   for(let j=-1;j<2;j++){
    b.box(j*.061,.01,.031*abs(j),.091,.139,.014,panna,-j*.41)
    b.box(j*.061,.022,.031*abs(j)+.009,.075,.113,.009,blu,-j*.41)
   }
  })
  part(p.hand(-s),b=>b.box(0,-.06,.082,.096,.011,.158,panna))
  q.move(t=>{
   const play=((1+s*cos(t*2.7))*.5)**4
   p.reach(-s,-s*.174,1.377-.201*play,.328+.248*play)
   p.hand(-s).rotation.x=.94*(play-1)
   p.head.rotation.x=.22+.171*play
  })
 }
 const fan=person(q,.046,-.749,-.242,mare,{hair:grigio,cap:0xd9ac68,glasses:true,hello:1})
 fan.reach(1,.119,1.45,.239)
 fan.reach(-1,.132,1.153,.219)
}

// Un terzo di ogni spigolo dell'icosaedro forma i dodici pannelli neri.
function football(b){
 const ico=new IcosahedronGeometry(.131,0),pos=ico.attributes.position
 const point=i=>new Vector3().fromBufferAttribute(pos,i)
 for(let i=0;i<pos.count;i+=3){
  const tri=[point(i),point(i+1),point(i+2)],hex=[]
  for(let j=0;j<3;j++){
   const v=tri[j],edge=k=>v.clone().lerp(tri[(j+k)%3],1/3).setLength(.128).toArray()
   const left=edge(2),right=edge(1)
   b.tri(v.toArray(),left,right,nero)
   hex.push(left,right)
  }
  for(let j=2;j<6;j++)b.tri(hex[0],hex[j-1],hex[j],panna)
 }
 ico.dispose()
}

function palleggi(q){
 const players=sides.map(s=>person(q,s*1.19,0,-s*1.39,s<0?mare:corallo,
  {kick:s,size:.904,cap:s<0?sole:0,curls:s>0,skin:s>0?0xac6848:0xe9a276,accent:s<0?panna:sole,hello:s<0?1:0}))
 const ball=part(q,football)
 q.move(t=>{
  const phase=t/.9,u=phase-floor(phase),dir=floor(phase)%2? -1:1
  const flight=4*u*(1-u),dx=dir*(2*u-1)
  const base=(players[0].root.position.y*(1-dx)+players[1].root.position.y*(1+dx))/2
  ball.position.set(.602*dx,base+.325+.994*flight,.199)
  ball.rotation.z=t*5
  ball.rotation.x=t*3
  for(let i=0;i<2;i++){
   const p=players[i],s=sides[i]
   const kick=max(0,(1-s*cos(PI*phase))*.5)**10
   p.foot.rotation.x=.082-.676*kick
   p.head.rotation.x=.59-.431*flight
   p.reach(-s,-s*(.372+.203*kick),.854+.275*kick,.133)
   p.reach(s,s*.357,.831,.174+.115*kick)
  }
 })
}

function impasto(q){
 q.shadow(.091,.727,.562,.338)
 const cook=person(q,-.401,0,.266,corallo,{apron:panna,cap:panna,accent:mare})
 const student=person(q,.624,-.226,-.584,mare,{apron:panna,size:.91,bun:true,hello:1})
 const pizza=part(cook.body,b=>b.oval(0,0,0,.317,.036,.298,0xffd69a,12))
 part(q.at(.091,.727),b=>{
  table(b,panna,.635,.853)
  for(let i=0;i<3;i++)b.oval(-.34+.227*i,.899,.182,.098,.053,.107,0xffdb9e)
  b.pole(.413,.863,-.071,.127,.167,0x99a9b5)
  b.oval(.413,1.027,-.071,.129,.027,.129,corallo)
 })
 q.move(t=>{
  const u=t%1.53,a=min(1,u/1.065),rise=4*a*(1-a)
  const h=1.136+.283*sin(PI*a)**.63-.081*sin(max(0,u-1.065)*PI/.465)
  for(const s of sides)cook.reach(s,s*.149,h,.366)
  pizza.position.set(0,h+.089+1.168*rise,.367)
  pizza.rotation.set(.144*rise,PI*4*a,.19*rise)
  cook.head.rotation.x=.232-.834*rise
  student.head.rotation.x=.154-.669*rise
  student.reach(-1,-.101,1.449,.246)
 })
}

function tela(q){
 q.shadow(0,-.077,.459,.279)
 const painter=person(q,-.812,.326,1.731,0x275885,{bun:true,cap:granata,accent:sole,apron:0xf7c576})
 const model=person(q,1.029,-.039,-.62,sole,{beard:true,hair:grigio,glasses:true,hello:1})
 model.reach(1,.308,1.019,.043)
 model.reach(-1,-.298,1.04,.036)
 part(q,b=>{
  for(const s of sides)b.pole(s*.327,-.056,.061,.033,1.936,legno,.034,s*.042,0)
  b.pole(0,-.051,-.421,.036,1.769,legno,.033,0,0)
  b.box(0,.762,.001,1,.076,.209,legno)
  b.box(0,.838,.057,.824,.901,.051,panna)
  b.box(0,.883,.111,.74,.812,.012,0x6abed4)
  b.oval(0,1.021,.138,.337,.147,.025,sole)
  b.oval(0,1.363,.143,.199,.277,.023,0xd99054)
  b.oval(0,1.547,.167,.214,.11,.015,grigio)
  for(const s of sides)b.box(s*.085,1.331,.16,.141,.073,.023,nero)
  b.box(0,1.381,.169,.13,.017,.024,nero)
 })
 painter.reach(-1,-.239,1.149,.222)
 part(painter.hand(-1),b=>{
  b.oval(0,.041,0,.145,.019,.193,panna)
  for(let i=0;i<3;i++)b.ball(.069,.065,i*.081-.078,.041,.016,.034,[granata,mare,sole][i])
 })
 part(painter.hand(1),b=>{
  b.box(0,-.011,.019,.022,.022,.258,legno)
  b.box(0,-.021,.265,.033,.042,.044,sole)
 })
 q.move(t=>{
  painter.reach(1,.091,1.226+.168*sin(t*4),.422+.068*cos(t*2))
  painter.head.rotation.x=.143*sin(t*4)
 })
}

function caffe(q){
 q.shadow(0,0,.398,.345)
 part(q,b=>{
  table(b,panna,.377,1.021)
  for(const s of sides)b.oval(s*.166,1.04,.061,.118,.016,.118,grigio)
  b.box(0,1.034,-.164,.137,.084,.093,corallo)
  for(let i=0;i<3;i++)b.box(.039*(i-1),1.114,-.164,.026,.043,.049,panna)
 })
 for(const s of sides){
  const p=person(q,s*.721,.071,-s*.989,s>0?0xbc4363:mare,
   {hair:s>0?grigio:0x412c27,bun:s>0,curls:s<0,glasses:s<0,accent:sole,hello:s>0?-1:0})
  p.reach(-s,-s*.154,1.15,.388)
  part(p.hand(s),b=>{
   b.pole(-s*.076,.051,.041,.052,.082,panna,.067)
   b.oval(-s*.076,.132,.041,.064,.008,.064,legno)
   b.box(-s*.076,.061,.041,.124,.021,.036,corallo)
  })
  q.move(t=>{
   const sip=((1+s*sin(2*t))*.5)**3
   p.reach(s,s*(.168-.089*sip),1.096+.264*sip,.337-.133*sip)
   p.hand(s).rotation.x=-.26*sip
   p.head.rotation.x=.138-.247*sip
  })
 }
}

function stripedRoof(b,width,height,color){
 for(const s of sides)b.pole(s*width*.422,-.055,-.481,.035,height+.231,legno)
 for(let i=0;i<9;i++){
  const x=width*(i/9-.5),u=x+width/9,c=i%2?panna:color
  b.quad([x,height+.243,-.556],[u,height+.243,-.556],[u,height,.655],[x,height,.655],c)
  b.quad([x,height,.655],[u,height,.655],[u,height-.138,.655],[x,height-.138,.655],c)
  b.tri([x,height-.138,.655],[u,height-.138,.655],[(x+u)/2,height-.183,.655],c)
 }
}
function fish(b,x,y,z){
 b.oval(x,y,z,.152,.062,.047,0x94c9d7,6)
 b.tri([x-.129,y,z],[x-.211,y+.061,z],[x-.211,y-.064,z],0x277591)
 b.ball(x+.096,y+.024,z+.033,.012,.013,.012,nero,4)
}

function mercato(q){
 q.shadow(0,.327,1.121,.496)
 const pesce=q.name==='alici',color=pesce?blu:0x168459
 part(q,b=>{
  stripedRoof(b,2.1,2.133,color)
  for(const s of sides)for(const d of sides)b.box(s*.799,-.068,.339+d*.24,.062,.798,.061,legno)
  b.box(0,.692,.326,1.823,.092,.591,cuoio)
  b.box(0,.326,.621,1.817,.428,.03,color)
  for(let i=-1;i<2;i++){
   const x=i*.594
   b.box(x,.784,.328,.557,.081,.508,pesce?0x5b9ebf:legno)
   for(let j=0;j<3;j++){
    if(pesce)fish(b,x+.031,.921,.512-j*.137)
    else for(let k=-1;k<2;k++)b.oval(x+k*.164,.918,.492-j*.161,.091,.095,.085,
     i<0?corallo:i?0xf08a23:0xffdf35,5)
   }
   b.box(x,.818,.596,.591,.085,.023,cuoio)
   b.box(x,.586,.651,.214,.119,.022,panna)
   b.box(x,.643,.663,.142,.019,.005,color)
   b.box(x-.034,.613,.663,.074,.012,.005,color)
  }
 })
 const seller=person(q,-.134,-.204,.343,pesce?mare:corallo,
  {apron:panna,hair:0x733125,bun:!pesce,beard:pesce,cap:pesce?blu:0,hello:-1})
 const buyer=person(q,1.337,.375,-1.099,pesce?granata:mare,{skin:0xb76f51,glasses:true,bun:true,accent:sole})
 part(seller.hand(1),b=>{
  if(pesce)fish(b,0,.11,0)
  else{
   b.oval(0,.106,0,.094,.076,.067,0xffdc27)
   b.ball(.028,.197,0,.069,.021,.034,0x397734)
  }
 })
 part(buyer.hand(-1),b=>{
  b.box(0,-.478,0,.21,.313,.39,cuoio)
  b.box(0,-.421,0,.218,.048,.396,sole)
  for(const s of sides)b.pole(0,-.186,s*.13,.018,.213,legno,.018,0,0)
 })
 seller.reach(-1,-.299,1.079,.407)
 q.move(t=>{
  const show=.5+.5*sin(t*2.83)
  seller.reach(1,.402,1.117+.28*show,.441)
  buyer.reach(1,.227,1.228+.088*sin(3*t),.424)
  buyer.head.rotation.x=.12+.107*sin(3*t)
 })
}

function viaggio(q){
 const port=q.name==='traghetto'
 const a=person(q,-.571,.02,.312,port?corallo:mare,{bun:port,bag:sole,glasses:true})
 const b=person(q,.537,-.168,-.621,port?mare:sole,
  {size:.94,bag:granata,hair:0xaa572f,cap:port?0:blu,bun:port})
 // Manico e mano condividono lo stesso riferimento, anche in salita.
 a.reach(-1,-.418,.787,.094)
 part(a.hand(-1),m=>{
  for(const s of sides){
   m.pole(0,-.38,s*.071,.014,.366,nero)
   m.box(0,-.785,s*.144,.082,.084,.057,nero)
  }
  m.box(0,-.701,0,.256,.412,.397,port?sole:corallo)
  m.box(0,-.687,0,.263,.378,.037,blu)
  m.box(0,-.056,0,.057,.044,.189,nero)
  m.box(0,-.465,.201,.106,.096,.018,panna)
 })
 if(port)wave(q,a,1)
 else{
  // L'orologio al polso viene alzato e ricontrollato.
  part(a.hand(1),m=>m.box(.069,-.028,0,.068,.071,.126,nero))
  q.move(t=>{
   const high=.5+.5*cos(t*2.1)
   a.reach(1,.046,1.04+.196*high,.367)
   a.head.rotation.x=.137+.597*high
  })
 }
 b.reach(-1,-.241,1.146,.23)
 part(b.hand(-1),m=>{
  m.box(0,0,0,.156,.096,.017,panna)
  m.box(-.045,0,.011,.039,.096,.017,corallo)
 })
 wave(q,b,1,1.9)
}

function gelati(q){
 q.shadow(0,.384,1.014,.465)
 const vendor=person(q,-.249,-.166,.404,corallo,{cap:panna,apron:panna,accent:blu,hello:-1})
 const child=person(q,1.153,.598,-1.865,sole,{size:.685,cap:mare,accent:corallo})
 child.reach(-1,-.129,1.322,.38)
 const parent=person(q,1.217,-.184,-.786,mare,{glasses:true,bun:true})
 parent.reach(-1,-.182,1.134,.302)
 part(q,b=>{
  stripedRoof(b,1.691,2.081,corallo)
  b.box(0,.163,.373,1.526,.573,.648,0x6abbd3)
  b.box(0,.695,.373,1.562,.107,.702,panna)
  for(const s of sides){
   b.oval(s*.576,.208,.71,.232,.236,.065,nero)
   b.oval(s*.576,.208,.763,.144,.146,.039,panna)
  }
  for(let i=-2;i<=2;i++){
   b.pole(i*.268,.803,.34,.108,.038,0xa8aaab)
   b.oval(i*.268,.85,.34,.112,.071,.116,[legno,panna,0xf57883,sole,0x96c581][i+2])
  }
 })
 part(vendor.hand(1),b=>{
  b.pole(0,-.031,0,.008,.202,cuoio,.084)
  b.oval(0,.182,0,.089,.092,.091,legno)
  b.oval(.017,.277,0,.078,.073,.078,0xffc777)
 })
 q.move(t=>{
  const offer=.5+.5*sin(t*2.7)
  vendor.reach(1,.376+.171*offer,1.169-.164*offer,.311+.061*offer)
  vendor.head.rotation.x=.249
  child.reach(1,.261,1.337+.326*offer,.497)
  child.head.rotation.x=-.283
  parent.head.rotation.x=.366
 })
}

function foto(q){
 const p=person(q,-.117,.23,.223,sole,{size:.951,skin:0xb86a48,bag:mare,cap:granata})
 const a=person(q,-.754,-.143,.74,corallo,{bun:true,accent:sole})
 const b=person(q,.629,-.108,-.683,blu,{glasses:true,curls:true,accent:corallo})
 wave(q,a,-1,1.08)
 wave(q,b,1)
 part(p.hand(1),m=>{
  m.box(0,.043,0,.117,.209,.029,nero)
  m.box(0,.052,-.015,.104,.184,.008,0x68d2cc)
  m.box(0,.051,.016,.104,.186,.008,corallo)
  m.box(.034,.191,.021,.027,.039,.008,nero)
 })
 q.move(t=>{
  const pan=.21*sin(t*1.643)
  p.reach(1,.274+pan,1.53+.081*cos(t*2.35),.508)
  p.hand(1).rotation.y=.221+pan
  p.head.rotation.y=.243+pan
  a.head.rotation.y=.219+.1*pan
  b.head.rotation.y=.138+.19*pan
 })
}

function aquilone(q){
 const kid=person(q,-.488,.12,.348,corallo,{size:.726,bun:true,bag:sole})
 const father=person(q,.576,-.19,-.609,mare,{glasses:true,beard:true,hello:1})
 father.reach(-1,-.28,1.036,.116)
 kid.reach(-1,-.143,1.273,.322)
 const anchor=kid.hand(1)
 part(anchor,b=>b.box(0,-.021,0,.116,.094,.084,sole))
 const string=part(anchor,b=>b.pole(0,0,0,.009,1,panna,.009,0,0,4))
 const kite=part(anchor,b=>{
  const top=[0,.566,0],bottom=[0,-.821,0],hub=[0,0,.166]
  for(const s of sides){
   const wing=[s*.584,.132,0]
   b.tri(top,wing,hub,s>0?corallo:sole)
   b.tri(bottom,wing,hub,s>0?mare:panna)
  }
  b.pole(0,-.836,0,.019,1.393,legno)
  for(let i=0;i<4;i++){
   const h=-.937-i*.237,x=.088*sin(i*1.91)
   b.pole(x,h,0,.012,i?.237:.128,panna,.012,i?.088*sin((i-1)*1.91):0,0,4)
   for(const s of sides)b.tri([x,h,0],[x+s*.117,h+.07,0],[x+s*.122,h-.061,0],i%2?sole:corallo)
  }
 })
 q.move(t=>{
  const drift=sin(t*1.12)
  father.reach(1,.235,1.732,.16)
  father.head.rotation.x=-.58
  kid.head.rotation.x=-.653
  kid.reach(1,.348,1.57+.119*drift,.317)
  string.rotation.z=-.242-.29*drift
  string.scale.y=3.719
  kite.position.set(0,string.scale.y,0).applyQuaternion(string.quaternion)
  kite.rotation.set(.184*cos(t*2.6),-.314+.28*drift,.419*sin(t*2.86))
 })
}

function drum(q,x,z,size){
 const p=person(q,x,z,-.288,granata,{size,cap:granata,accent:panna,hair:grigio})
 part(p.body,b=>{
  b.pole(0,.731,.38,.285,.307,granata)
  b.oval(0,1.039,.38,.284,.029,.284,panna,10)
  for(const h of [.73,.953])b.pole(0,h,.38,.292,.053,panna)
  for(const s of sides){
   b.pole(.171*s,1.004,.306,.031,.339,panna,.031,s*.17,.104)
   b.pole(s*.13,.753,.647,.017,.24,sole)
   part(p.hand(s),m=>{
    m.box(0,-.018,.028,.027,.027,.266,cuoio)
    m.oval(0,0,.288,.042,.044,.043,panna,6)
   })
  }
 })
 q.move(t=>{
  const beat=sin(t*10)
  for(const s of sides){
   const up=.5+.5*s*beat
   p.reach(s,s*.194,1.119+.192*up,.186)
   p.hand(s).rotation.x=.125-.775*up
  }
  p.head.rotation.x=.104+.166*beat
 })
}

function bandiere(q){
 const child=person(q,-.593,.294,.437,panna,{size:.765,cap:granata,accent:granata})
 drum(q,.548,-.114,.962)
 child.reach(-1,-.092,1.292,.32)
 const pole=part(child.hand(1),b=>{
  b.pole(0,-.561,0,.021,2.273,panna)
  b.ball(0,1.723,0,.037,.048,.045,sole)
  for(let i=0;i<7;i++){
   const x=-i*.22,X=x-.22,z=.124*sin(i*1.91),Z=.124*sin((i+1)*1.91)
   for(const [a,d,c] of [[.779,1.14,granata],[1.14,1.322,panna],[1.322,1.677,granata]])
    b.quad([x,a,z],[x,d,z],[X,d,Z],[X,a,Z],c)
  }
 })
 q.move(t=>{
  child.reach(1,.028,1.51+.067*sin(4*t),.331)
  pole.rotation.z=.026+.308*sin(3.83*t)
  pole.rotation.y=-.24+.187*cos(3.83*t)
 })
}

function curva(q){
 const leader=person(q,-.242,.119,.078,granata,{cap:granata,beard:true})
 const fan=person(q,-1.052,-.164,.266,panna,{size:.911,accent:granata,bun:true})
 drum(q,.808,.059,1)
 wave(q,fan,-1)
 part(fan.body,b=>{
  b.pole(0,1.262,0,.197,.119,granata,.186)
  b.box(-.121,.879,.146,.114,.464,.051,granata)
  for(let i=0;i<3;i++)b.box(-.121,.911+i*.057,.164,.118,.024,.044,panna)
 })
 const scarf=part(leader.body,b=>{
  b.box(0,-.113,0,1.285,.208,.057,granata)
  for(const s of sides){
   for(let j=0;j<2;j++)b.box((.49+.092*j)*s,-.113,0,.047,.208,.062,panna)
   for(let j=0;j<5;j++)b.box(s*.66,-.113+j*.044,0,.071,.024,.033,panna)
  }
  b.box(0,-.055,0,.267,.098,.064,panna)
  b.box(0,-.096,0,.105,.177,.067,panna)
 })
 q.move(t=>{
  const cheer=sin(t*5)
  scarf.position.set(0,1.832+.046*cheer,.105)
  scarf.rotation.z=.132*sin(t*2.82)
  for(const s of sides){
   leader.reach(s,s*.422,scarf.position.y+.422*s*sin(scarf.rotation.z),.105)
   leader.hand(s).rotation.z=scarf.rotation.z
  }
  leader.head.rotation.x=-.227+.123*cheer
 })
}

function panorama(q){
 const lookout=person(q,-.514,.116,-.143,mare,{cap:sole,bag:corallo,binoculars:true})
 const friend=person(q,.647,-.197,-.218,sole,{bun:true,bag:blu})
 part(lookout.head,b=>{
  for(const s of sides){
   b.box(s*.086,.083,.162,.126,.112,.219,nero)
   b.box(s*.086,.087,.374,.114,.098,.012,0x59afda)
  }
  b.box(0,.122,.21,.172,.037,.086,nero)
 })
 for(const s of sides)friend.reach(s,.269*s,1.125,.348)
 part(friend.body,b=>{
  b.box(0,1.061,.355,.532,.332,.027,panna)
  b.box(0,1.262,.375,.511,.048,.011,mare)
  for(const s of sides)b.box(s*.115,1.076,.373,.035,.275,.014,corallo)
 })
 q.move(t=>{
  const a=.43*sin(t*1.34)
  lookout.head.rotation.y=a
  for(const s of sides)lookout.reach(s,.143*s*cos(a)+.246*sin(a),1.558,.246*cos(a)-.143*s*sin(a))
  friend.head.rotation.set(.205+.326*cos(t*2),-.17+.28*sin(t*2),0)
 })
}

const scenes={
 scopa,palleggi,impasto,tela,caffe,limoni:mercato,alici:mercato,
 traghetto:viaggio,stazione:viaggio,foto,aquilone,bandiere,curva,gelati,panorama
}

export class Incontri{
 constructor(city){
  this.city=city
  this.shade=new MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.176,depthWrite:false})
  this.group=new Group()
  this.group.name='Incontri'
  this.active=new Map()
  city.scene.add(this.group)
 }
 set enabled(value){this.group.visible=!!value}
 get enabled(){return this.group.visible}
 saluta(post,time,replica=false){
  const q=this.active.get(post)
  if(!this.enabled||!q?.visible||q.reduced||!Number.isFinite(time))return false
  // Un secondo tocco cambia chi annuisce, senza azzerare il movimento
  // del braccio in corso né riportare gli sguardi di scatto al centro.
  const greeting=q.greeting??={first:time,nods:[-Infinity,-Infinity,-Infinity]}
  greeting.line=time
  greeting.nods[replica?1:0]=time
  q.next=time
  return true
 }
 update(t,r,focus=null,home=false,reduced=false){
  if(!this.enabled)return null
  const {cpu}=this.city,range=cpu?54:92
  let nearest=null,best=21**2
  for(const post of INCONTRI){
   const dx=post.x-r.x,dz=post.z-r.z,d2=dx*dx+dz*dz
   let q=this.active.get(post)
   if(d2>range**2){
    if(q){
     q.visible=false
     // Non ricostruire i modelli a ogni inversione di marcia sul limite.
     if(d2>(range+28)**2){q.dispose();this.active.delete(post)}
    }
    continue
   }
   if(!q){
    q=new Quadro(post,this.city,this.shade)
    this.group.add(q)
    this.active.set(post,q)
   }
   q.visible=!focus||(focus.x-post.x)**2+(focus.z-post.z)**2>13**2
   if(!q.visible)continue
   if(!home&&!focus&&!r.hold&&!r.encounter&&d2<best){
    const d=sqrt(d2)
    if(d<1||!this.city.clearance||this.city.clearance(r.x,r.z,dx/d,dz/d,d)>=d){
     nearest=post
     best=d2
    }
   }
   if(q.reduced===reduced&&(reduced||t>=q.time&&t<q.next))continue
   q.reduced=reduced
   q.time=t
   q.next=t+(d2>32**2?(cpu?.15:.083):(cpu?.0625:1/30))
   const pose=reduced?.42:t,near=reduced?0:max(0,1-sqrt(d2)/29)
   for(const fn of q.animations)fn(pose,near)
   if(q.greeting){
    const finished=reduced||t>=q.greeting.line+4
    q.greet(finished?q.greeting.line+4:t,r)
    if(finished)q.greeting=null
   }
  }
  return nearest
 }
 dispose(){
  this.enabled=false
  for(const q of this.active.values())q.dispose()
  this.active.clear()
  this.group.removeFromParent()
  this.shade.dispose()
 }
}
