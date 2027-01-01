import * as T from './three.module.js'
import {batch,shade} from './veicoli.js'

// Metres, forward along -Z. Bodywork and markings share a single batch.
const ink=0x172437,tyre=0x222531,chrome=0xc6d8dd,ivory=0xfffef2
const glass=0x19354d,sky=0x426987,ice=0x93d8eb,blue=0x1759ae
const red=0xff2b26,orange=0xff5817,yellow=0xffdf39,teal=0x007eab
const signs=[-1,1]
const {sin,cos,PI}=Math
const turn=(x=0,y=0,z=0)=>new T.Euler(x,y,z)

function wheels(b,x,z,r){
 for(const s of signs)for(const end of signs){
  const y=r+.008,k=z*end
  const disc=(color,left,right,radius,n=12)=>b.rod(color,[s*left,y,k],[s*right,y,k],r*radius,r*radius,n)
  disc(ink,x-.17,x-.04,1.065)
  disc(tyre,x-.18,x,1)
  disc(chrome,x,x+.009,.61,10)
  disc(ink,x+.009,x+.014,.42,8)
  disc(0x8293a8,x+.014,x+.022,.25,6)
 }
}

function plate(b,y,z){
 const s=Math.sign(z)
 b.box(ink,0,y,z,.49,.147,.024)
 b.box(ivory,0,y,z+s*.014,.46,.115,.016)
 for(const x of signs)b.box(blue,x*.208,y,z+s*.025,.044,.114,.008)
}

function ambulance(b){
 // Raised roof over the treatment compartment, recessed cab and black sills.
 b.box(ink,0,.302,0,1.74,.18,4.52)
 b.skin(ivory,[[.274,.87,2.24,0,.12],[.47,.949,2.324,0,.105],
  [.92,.947,2.311,0,.1],[1.09,.92,2.248,.053,.115]])
 b.skin(glass,[[1.07,.898,.86,-1.265,.13],[1.83,.81,.55,-.948,.14]])
 b.skin(sky,[[1.69,.832,.613,-1.007,.132],[1.881,.817,.539,-.92,.17]])
 b.panel(ivory,0,1.938,-.96,1.774,.177,1.328,.17,.047)
 b.panel(ivory,0,1.578,.9,1.894,1.426,2.88,.096,.065)
 b.skin(ivory,[[1.987,.9,1.95,.329,.105],[2.12,.931,1.9,.397,.1],
  [2.302,.918,1.761,.522,.11],[2.354,.849,1.69,.55,.12]])
 // Recessed cooling vents and the white cab light support.
 b.panel(0xc7d7de,0,2.36,.71,1.09,.087,.9,.28,.036,1)
 for(let i=0;i<5;i++)b.box(0x879baa,0,2.405,.5+i*.102,.726,.012,.04)
 b.panel(ink,0,2.36,-.87,1.54,.065,.252,.24,.016,1)
 b.box(chrome,0,2.443,-.87,.56,.11,.21)
 b.box(ink,0,.374,-2.323,1.87,.164,.155)
 b.box(ink,0,.72,-2.301,.974,.322,.111)
 for(let i=0;i<3;i++)b.box(chrome,0,.622+.092*i,-2.361,.788,.023,.018)
 b.box(orange,0,.97,-2.297,1.66,.111,.044)
 plate(b,.419,-2.404)
 b.box(ink,0,.334,2.32,1.895,.167,.164)
 b.box(chrome,0,.228,2.371,1.37,.063,.133)
 b.box(ink,0,1.305,2.346,.023,1.76,.024)
 b.box(red,0,2.179,2.34,.4,.064,.03)
 plate(b,.396,2.408)
 wheels(b,.987,1.484,.329)
 for(const s of signs){
  b.rod(ivory,[s*.89,1.078,-2.029],[s*.788,1.889,-1.444],.062,.056,6)
  b.box(ink,s*.917,1.271,-1.711,.134,.05,.077)
  b.box(ink,s*.978,1.34,-1.713,.088,.224,.111)
  b.box(sky,s*.978,1.34,-1.652,.071,.182,.018)
  b.box(ink,s*.921,1.01,-.735,.044,.048,.193)
  b.box(ink,s*.683,.767,-2.297,.382,.195,.112)
  b.box(0xfff4b4,s*.655,.775,-2.36,.282,.137,.03)
  b.box(0xffad31,s*.829,.785,-2.354,.064,.14,.026)
  b.box(chrome,s*.633,.351,-2.397,.185,.049,.032)
  // Orange rescue band, reflective glass and medical roundel.
  b.box(orange,s*.947,.836,.03,.021,.206,4.054)
  b.box(yellow,s*.947,.678,.03,.02,.055,4.037)
  b.box(ink,s*.946,.464,0,.026,.076,1.99)
  b.box(0x9ab0b9,s*.95,1.39,-.354,.016,1.613,.019)
  b.box(ink,s*.96,1.497,.238,.029,.639,.89)
  b.box(glass,s*.978,1.497,.238,.016,.551,.806)
  b.box(sky,s*.988,1.679,.238,.012,.15,.799)
  b.box(ice,s*.997,1.51,.004,.01,.462,.056,turn(.39))
  b.box(orange,s*.944,2.067,.878,.027,.072,2.508)
  b.rod(teal,[s*.944,1.51,1.424],[s*.967,1.51,1.424],.412,.412,12)
  b.box(ivory,s*.971,1.51,1.424,.019,.524,.167)
  b.box(ivory,s*.973,1.51,1.424,.02,.167,.524)
  b.box(ink,s*.962,1.129,.026,.034,.054,.21)
  // Split rear doors, alternating high-visibility chevrons and stacked lamps.
  b.box(ink,s*.372,1.637,2.342,.631,.671,.028)
  b.box(glass,s*.372,1.637,2.361,.571,.607,.018)
  b.box(sky,s*.372,1.831,2.374,.565,.173,.013)
  b.box(orange,s*.389,1.113,2.349,.749,.203,.022)
  for(let i=0;i<3;i++)b.box(i===1?orange:yellow,s*.365,.57+i*.138,2.354,.695,.132,.025,turn(0,0,s*.27))
  for(const y of [1.209,1.937])b.box(chrome,s*.813,y,2.338,.12,.064,.049)
  b.box(ink,s*.832,.795,2.336,.146,.659,.073)
  b.box(red,s*.832,.778,2.377,.108,.394,.021)
  b.box(0xffae28,s*.832,1.045,2.377,.108,.105,.021)
  b.box(ivory,s*.832,.646,2.391,.109,.063,.011)
 }
 b.box(ink,.133,1.096,2.377,.163,.066,.028)
 b.box(ivory,-.371,1.634,2.392,.137,.428,.02)
 b.box(ivory,-.371,1.634,2.394,.428,.137,.02)
 // Heartbeat trace on the right pane, readable from the chase camera.
 const trace=[[.119,1.61],[.241,1.61],[.319,1.802],[.418,1.463],[.485,1.61],[.63,1.61]]
 for(let i=1;i<trace.length;i++)b.rod(0x64ffe1,[...trace[i-1],2.386],[...trace[i],2.386],.018,.018,5)
}

function patrol(b){
 // Short hatchback with a contrasting roof, checked stripe and spoiler.
 b.box(ink,0,.238,0,1.377,.153,3.271)
 b.skin(blue,[[.238,.684,1.616,0,.144],[.4,.777,1.743,0,.12],
  [.719,.791,1.713,0,.133],[.884,.745,1.641,.023,.17],[.95,.715,1.354,.129,.19]])
 b.skin(glass,[[.885,.748,1.325,.136,.152],[1.356,.632,.822,.239,.21]])
 b.skin(sky,[[1.252,.667,.954,.21,.17],[1.378,.64,.812,.24,.19]])
 b.panel(ivory,0,1.39,.232,1.355,.124,1.825,.241,.046)
 b.box(blue,0,1.406,1.129,1.305,.056,.157)
 b.box(ink,0,1.472,.137,1.206,.059,.257)
 b.box(ivory,0,1.539,.137,.361,.102,.201)
 b.box(ink,0,.369,-1.705,1.339,.132,.095)
 b.box(ink,0,.657,-1.713,.675,.172,.078)
 b.box(chrome,0,.677,-1.757,.644,.026,.015)
 b.box(ink,0,.317,1.682,1.355,.111,.153)
 b.box(ivory,0,.778,1.698,.902,.131,.044)
 b.box(red,0,1.385,1.216,.298,.045,.02)
 plate(b,.478,-1.748)
 plate(b,.524,1.75)
 wheels(b,.803,1.078,.279)
 for(const s of signs){
  b.rod(blue,[s*.69,.902,-1.114],[s*.596,1.384,-.55],.04,.056,6)
  b.rod(ink,[s*.747,.918,.211],[s*.636,1.37,.23],.047,.048,6)
  b.rod(ivory,[s*.716,.886,1.352],[s*.586,1.389,1.003],.08,.089,6)
  b.box(blue,s*.785,1.014,-.741,.121,.076,.133)
  b.box(sky,s*.785,1.02,-.661,.09,.062,.032)
  b.box(ivory,s*.786,.64,-.016,.031,.159,2.784,turn(-.046))
  for(let i=0;i<7;i++){
   const z=(i-3)*.153
   b.box(blue,s*.805,.642+z*.046+(i%2?.039:-.039),z,.011,.078,.152)
  }
  for(const z of [-.016,.817])b.box(ink,s*.771,.832,z,.034,.034,.151)
  b.box(ink,s*.765,.359,0,.054,.066,1.45)
  b.box(ivory,s*.516,.691,-1.696,.349,.127,.097)
  b.box(yellow,s*.688,.693,-1.673,.044,.126,.069)
  b.box(ink,s*.574,.731,1.678,.253,.227,.098)
  b.box(red,s*.574,.731,1.732,.208,.186,.036)
  b.box(0xffa535,s*.574,.707,1.754,.209,.04,.019)
  b.box(chrome,s*.561,.336,1.76,.151,.041,.016)
 }
}

// The officer faces approaching traffic (+Z). The raised hand and paddle
// turn together at the elbow. Both fit within the parked car's width.
function officer(material){
 const root=new T.Group(),b=batch(),arm=batch(),navy=0x203759,skin=0xc98261,vest=0xe0f841
 const white=0xe8f6fa
 for(const s of signs){
  const x=s*.133,z=s*.061
  b.panel(ink,x,.063,z+.05,.143,.126,.284,.39,.029)
  b.rod(navy,[x,.098,z],[x*.87,.433,z+.019],.081,.095,7)
  b.rod(navy,[x*.87,.424,z+.019],[s*.085,.891,0],.091,.108,8)
  b.rod(white,[x,.181,z],[x,.211,z],.086,.088,7)
 }
 b.skin(navy,[[.814,.192,.139,0,.68],[.966,.168,.123,0,.68],
  [1.32,.236,.149,.006,.71],[1.381,.212,.12,0,.79],[1.419,.114,.102,0,.8]])
 b.skin(vest,[[.96,.188,.14,.012,.67],[1.157,.205,.152,.013,.64],[1.331,.228,.15,.012,.75]])
 b.rod(navy,[0,1.203,.163],[0,1.377,.075],.026,.111,8)
 for(const s of signs){
  b.rod(white,[s*.133,1.088,.134],[s*.153,1.329,.122],.023,.022,6)
  b.box(yellow,s*.203,1.365,0,.101,.027,.157)
 }
 for(const y of [1.036,1.119]){
  const w=y>1.08?.208:.204
  b.skin(white,[[y-.022,w,.155,.014,.61],[y+.022,w,.157,.014,.61]],2)
 }
 b.box(ink,0,1.12,.173,.018,.314,.013)
 b.panel(ink,0,.925,0,.41,.097,.285,.44)
 b.box(chrome,0,.921,.148,.073,.054,.019)
 b.box(ink,-.159,.933,.092,.114,.136,.099)
 // One hand rests at the shoulder radio.
 b.rod(navy,[.193,1.315,.026],[.283,1.075,.136],.081,.069)
 b.rod(navy,[.285,1.075,.136],[.164,1.276,.214],.066,.054)
 b.box(ink,.142,1.279,.189,.092,.136,.06)
 b.box(chrome,.143,1.328,.222,.058,.014,.008)
 b.rod(ink,[.177,1.332,.189],[.185,1.456,.189],.009)
 b.oval(skin,.157,1.263,.228,.055,.062,.047,null,7,4)
 b.oval(0xd89266,.115,1.29,.243,.023,.042,.022,turn(0,0,.46),6,4)
 b.rod(navy,[-.193,1.309,.014],[-.325,1.161,.128],.086,.068)
 b.rod(skin,[0,1.365,.014],[0,1.48,.014],.077)
 b.oval(0x463136,0,1.574,-.014,.14,.159,.133,null,9,5)
 b.oval(skin,0,1.546,.046,.128,.156,.118,null,10,6)
 for(const s of signs){
  b.oval(skin,s*.12,1.534,.029,.026,.041,.028,null,6,4)
  b.oval(ink,s*.047,1.565,.151,.012,.016,.009,null,6,4)
  b.box(0x402c30,s*.049,1.595,.147,.044,.008,.01,turn(0,0,s*.075))
 }
 b.oval(0xd58a5d,0,1.53,.16,.017,.024,.021,null,6,4)
 b.box(0x753c39,0,1.483,.153,.049,.008,.009)
 b.rod(navy,[0,1.62,0],[0,1.69,0],.149,.159,10)
 b.rod(white,[0,1.68,0],[0,1.758,.01],.177,.151,10)
 b.oval(ink,0,1.625,.13,.142,.019,.106,turn(.05),10,4)
 b.rod(yellow,[0,1.676,.15],[0,1.676,.172],.027,.023,6)
 arm.rod(navy,[0,0,0],[-.083,.252,.077],.069,.055,7)
 arm.rod(white,[-.069,.21,.062],[-.081,.237,.073],.061,.059,7)
 arm.rod(ink,[-.1,.204,.082],[-.1,.551,.082],.019)
 arm.oval(skin,-.097,.286,.083,.061,.071,.056,null,7,4)
 arm.rod(white,[-.101,.552,.066],[-.101,.552,.099],.136,.136,16)
 arm.rod(red,[-.101,.552,.06],[-.101,.552,.104],.1,.1,16)
 const gesture=arm.finish(material)
 gesture.position.set(-.325,1.161,.128)
 const shadow=shade(.406,.341,.036)
 shadow.material=shadow.material.clone()
 root.add(shadow,b.finish(material),gesture)
 root.name='Agente'
 return {root,gesture,shadow}
}

// A small radial falloff around the roof lamps works on both renderers.
// No point lights, image downloads or animated textures.
function glow(x,y,z,radius){
 const g=new T.CircleGeometry(radius,12)
 const rgba=[]
 for(let i=0;i<g.attributes.position.count;i++)rgba.push(1,1,1,i?0:1)
 g.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0x47acff,vertexColors:true,
  side:T.DoubleSide,transparent:true,depthWrite:false}))
 m.position.set(x,y,z)
 m.renderOrder=1
 return m
}

function beacon(medical,s){
 const b=batch(),x=s*(medical?.513:.385),y=medical?2.459:1.55,z=medical?-.87:.137
 const w=medical?.51:.413
 b.panel(0x4695ff,x,y,z,w,.135,.211,.32,.022,1)
 b.box(0xffffff,x,y+.015,z,w*.83,.072,.227)
 if(medical){
  b.box(0x3c8bff,s*.619,2.184,2.342,.385,.116,.046)
  b.box(0xffffff,s*.619,2.191,2.37,.282,.071,.021)
  b.box(0x95c6ff,s*.284,.761,-2.384,.176,.066,.026)
  for(const a of [-1,1])b.box(0x74bcff,s*.943,2.169,.833+a*.998,.031,.087,.267)
 }else{
  b.box(0x9bdcff,s*.193,.632,-1.769,.126,.047,.021)
 }
 const lens=b.finish(new T.MeshBasicMaterial({vertexColors:true}))
 lens.castShadow=lens.receiveShadow=false
 lens.name=s<0?'Lampeggiante sinistro':'Lampeggiante destro'
 return {lens,halo:glow(x,y+.046,z,medical?.578:.475)}
}

function build(scene,medical){
 const root=new T.Group(),vehicle=new T.Group(),b=batch()
 if(medical)ambulance(b)
 else patrol(b)
 const paint=new T.MeshLambertMaterial({vertexColors:true})
 const body=b.finish(paint),shadow=medical?shade(1.265,2.797,0):shade(1.064,2.097,0)
 // shade() normally shares its material with all traffic, so isolate fades.
 shadow.material=shadow.material.clone()
 const left=beacon(medical,-1),right=beacon(medical,1)
 body.name=medical?'Ambulanza':'Pattuglia'
 root.name=body.name+' · evento'
 vehicle.add(shadow,body,left.lens,right.lens,left.halo,right.halo)
 root.add(vehicle)
 const agent=medical?null:officer(paint)
 if(agent)root.add(agent.root)
 scene.add(root)
 return {root,vehicle,paint,shadow,left,right,agent}
}

function fade(material,alpha){
 const blended=alpha<1
 if(material.transparent!==blended){
  material.transparent=blended
  material.needsUpdate=true
 }
 material.opacity=alpha
}

const blueOff=new T.Color(0x1548d6),blueOn=new T.Color(0xd1faff)
function light(b,power,alpha){
 const m=b.lens.material
 m.color.lerpColors(blueOff,blueOn,power)
 fade(m,alpha)
 b.halo.material.opacity=power*alpha*.53
}

function pose(model,p,ground,t,reduced){
 const {root,vehicle,paint,shadow,agent}=model
 const {x,z,dir}=p,alpha=Math.min(1,p.alpha??1),u=sin(dir),v=cos(dir)
 const y=ground(x,z),span=agent?1.078:1.484
 root.visible=true
 root.position.set(x,y+.036,z)
 root.rotation.y=-dir
 const front=ground(x+u*span,z-v*span),back=ground(x-u*span,z+v*span)
 vehicle.rotation.x=Math.atan2(front-back,span*2)
 vehicle.position.y=(front+back)*.5-y
 shadow.material.opacity=alpha
 fade(paint,alpha)
 // One smooth cycle per second. Reduced motion keeps both sides steady.
 const wave=sin(t*PI*2)
 light(model.left,reduced?.72:.5+.5*wave,alpha)
 light(model.right,reduced?.72:.5-.5*wave,alpha)
 if(agent){
  const s=p.side<0?-1:1,dx=-s*.12,dz=2.478
  agent.root.visible=!p.moving
  agent.root.position.set(dx,ground(x+dx*v-dz*u,z+dx*u+dz*v)-y,dz)
  agent.root.scale.x=s
  agent.root.rotation.y=s*.31
  agent.shadow.material.opacity=alpha
  agent.gesture.rotation.z=reduced?0:sin(t*1.82)*.107
 }
}

export class Urgenza{
 constructor(scene){this.scene=scene}
 update(r,t=0,home=false,reduced=false){
  this.show('ambulanza',home||r.finished||r.hold||r.encounter?null:r.ambulanza,r.ground,t,reduced)
  this.show('patrol',home?null:r.road?.chase?.car||r.patrol,r.ground,t,reduced)
 }
 show(id,p,ground,t,reduced){
  if(!p||!Number.isFinite(p.x+p.z+p.dir+(p.alpha??1))||(p.alpha??1)<=0){
   if(this[id])this[id].root.visible=false
   return
  }
  const model=this[id]??=build(this.scene,id==='ambulanza')
  pose(model,p,ground,t,reduced)
 }
}
