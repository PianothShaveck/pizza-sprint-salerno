import * as T from './three.module.js'
import {batch,shade,creaAuto} from './veicoli.js'

// Traffic shares geometries and materials. The ground shadow stays level
// when a rider leans. Only the lights that are on add a draw call.
const templates=new Map(),unlit=new T.MeshBasicMaterial({vertexColors:true})
const ink=0x202734,tyre=0x20202a,chrome=0xc0ced2,glass=0x304c62,cream=0xffefcf
const red=0xad252b,gold=0xf79919

function scooter(paint,variant){
 const b=batch(),seat=variant?0x773b29:ink,jacket=variant?0xf9ac32:0x1d6874
 for(const z of [-.64,.63]){
  b.rod(tyre,[-.066,.232,z],[.066,.232,z],.232,.232,12)
  b.rod(chrome,[-.073,.232,z],[.073,.232,z],.143,.143,10)
  b.rod(ink,[-.083,.232,z],[.083,.232,z],.062,.062,8)
 }
 b.box(ink,0,.224,.015,.47,.09,.92)
 b.skin(paint,[[.27,.20,.41,.38],[.43,.30,.46,.39],[.62,.26,.43,.38],[.70,.20,.38,.35]],1)
 b.panel(seat,0,.72,.315,.50,.105,.76,.55,.033,1)
 b.skin(paint,[[.21,.19,.13,-.39],[.52,.265,.123,-.53],[.87,.245,.102,-.51],[.98,.123,.10,-.44]],1)
 b.box(ink,0,.57,-.664,.155,.20,.024)
 b.oval(paint,0,.453,-.657,.125,.082,.29,null,8,4)
 b.rod(chrome,[0,.28,-.64],[0,1.04,-.43],.052,.06,6)
 b.rod(ink,[-.366,1.058,-.428],[.366,1.058,-.428],.037,.037,7)
 b.rod(paint,[0,1.058,-.395],[0,1.058,-.565],.135,.121,10)
 b.rod(cream,[0,1.058,-.56],[0,1.058,-.59],.092,.092,10)
 b.rod(ink,[.237,.283,.324],[.237,.339,.844],.072,.081,8)
 b.rod(chrome,[.269,.302,.458],[.27,.341,.81],.064,.061,7)
 b.rod(ink,[.271,.334,.799],[.271,.344,.861],.038,.033,6)
 b.rod(chrome,[-.164,.721,.764],[.164,.721,.764],.017,.017,6)
 b.box(red,0,.597,.843,.215,.085,.044)
 b.box(cream,0,.425,.853,.177,.118,.022)
 b.box(0x3c526a,0,.424,.867,.109,.024,.009)
 // A jacket, helmet and bent limbs read clearly at street scale.
 b.skin(jacket,[[.775,.177,.148,.156],[1.13,.207,.158,.083],[1.276,.24,.14,.026],[1.338,.128,.10,.018]],1)
 b.panel(ink,0,1.31,.04,.30,.087,.225,.45,.011,1)
 if(variant){
  b.panel(0x29354b,0,1.071,.279,.315,.38,.157,.49,.038,1)
  b.panel(0x496689,0,1.01,.359,.256,.139,.046,.44,.014,1)
  b.box(cream,0,1.056,.385,.196,.025,.008)
 }else b.box(cream,0,1.109,.241,.33,.041,.018)
 b.rod(ink,[0,1.30,.025],[0,1.448,.006],.089,.091,6)
 b.oval(variant?ink:cream,0,1.523,-.02,.191,.210,.199,null,10,6)
 b.oval(variant?gold:paint,0,1.527,-.016,.056,.214,.205,null,10,6)
 b.oval(glass,0,1.515,-.111,.196,.134,.145,null,10,4)
 b.box(chrome,0,1.533,-.251,.139,.022,.014)
 for(const s of [-1,1]){
  b.rod(0x324457,[s*.132,.786,.118],[s*.188,.658,-.196],.094,.082,6)
  b.rod(0x2a394b,[s*.188,.66,-.196],[s*.198,.345,-.138],.082,.054,6)
  b.box(ink,s*.197,.317,-.182,.13,.095,.229)
  b.box(chrome,s*.197,.284,-.183,.136,.021,.232)
  b.rod(jacket,[s*.191,1.231,.043],[s*.305,1.032,-.098],.076,.064,6)
  b.rod(jacket,[s*.305,1.032,-.098],[s*.31,1.058,-.394],.064,.047,6)
  b.box(ink,s*.315,1.056,-.418,.085,.093,.119)
  b.rod(chrome,[s*.232,1.052,-.43],[s*.342,1.226,-.485],.012,.013,5)
  b.box(ink,s*.342,1.226,-.485,.121,.075,.039)
  b.box(chrome,s*.342,1.226,-.462,.103,.057,.009)
  b.rod(chrome,[s*.157,.722,.766],[s*.226,.722,.559],.017,.017,6)
  b.rod(cream,[s*.293,.488,.234],[s*.284,.517,.65],.012,.012,5)
  if(variant)b.rod(ink,[s*.13,1.2,.301],[s*.157,1.295,-.055],.026,.026,5)
  b.box(gold,s*.162,.593,.816,.067,.053,.054)
 }
 const root=new T.Group()
 root.add(shade(.49,1.15,0),b.finish())
 return root
}

function van(paint,variant){
 const b=batch(),shell=variant?paint:0xf2eee3,trim=variant?cream:paint===0xf1dfbc?0x278790:paint
 // Short cab, high cargo roof, split rear doors and a coloured waist band.
 b.box(ink,0,.258,0,1.76,.126,4.35)
 b.skin(shell,[[.255,.87,2.25,0,.12],[.46,.96,2.31,0,.1],[.98,.95,2.29,0,.09],
  [1.124,.917,2.215,.041,.095]],2)
 b.skin(glass,[[1.114,.909,.856,-1.276,.115],[1.87,.83,.5,-.966,.126]],2)
 b.skin(0x48677f,[[1.801,.842,.535,-.989,.147],[1.91,.824,.49,-.95,.196]],2)
 b.panel(shell,0,1.54,.797,1.894,1.272,3.04,.101,.065,2)
 b.panel(shell,0,1.97,-.9,1.785,.17,1.354,.18,.041,1)
 b.box(ink,0,1.32,2.326,.024,1.61,.029)
 b.box(ink,.132,1.016,2.352,.158,.046,.039)
 b.box(ink,0,.331,2.279,1.893,.127,.164)
 b.box(ink,0,.385,-2.301,1.918,.164,.134)
 b.box(ink,0,.765,-2.279,.945,.32,.113)
 for(let y=.653;y<.95;y+=.096)b.box(chrome,0,y,-2.344,.861,.023,.013)
 b.rod(cream,[0,.755,-2.34],[0,.755,-2.376],.081,.081,6)
 b.rod(0x264259,[0,.755,-2.377],[0,.755,-2.38],.054,.054,6)
 b.box(red,0,2.015,2.325,.378,.073,.03)
 for(const s of [-1,1]){
  for(const z of [-1.459,1.43]){
   b.rod(tyre,[s*.712,.337,z],[s*.972,.337,z],.337,.337,12)
   b.rod(chrome,[s*.973,.337,z],[s*.985,.337,z],.205,.205,10)
   b.rod(ink,[s*.986,.337,z],[s*.992,.337,z],.109,.109,8)
  }
  b.rod(shell,[s*.892,1.108,-2.076],[s*.81,1.913,-1.426],.055,.052,6)
  b.box(shell,s*.867,1.51,-.841,.095,.816,.068)
  b.box(ink,s*.934,1.263,-1.678,.243,.058,.075)
  b.box(ink,s*1.058,1.319,-1.676,.139,.245,.127)
  b.box(glass,s*1.058,1.319,-1.603,.122,.215,.026)
  b.box(ink,s*.95,1.019,-.859,.041,.054,.203)
  b.box(ink,s*.952,.605,.006,.02,.062,2.06)
  b.box(0x738390,s*.947,1.298,-.638,.012,1.395,.015)
  b.box(ink,s*.958,1.092,-.421,.028,.05,.198)
  b.box(trim,s*.949,1.517,.81,.014,.254,2.814)
  b.box(trim,s*.949,1.314,.81,.014,.044,2.814)
  b.box(trim,s*.45,variant?1.19:1.513,2.325,.82,variant?.093:.254,.017)
  for(const y of [1.328,1.943])b.box(chrome,s*.875,y,2.326,.095,.066,.038)
  if(variant){
   b.box(ink,s*.423,1.621,2.333,.707,.568,.036)
   b.box(glass,s*.423,1.621,2.359,.638,.508,.022)
   b.box(0x527289,s*.423,1.805,2.371,.638,.137,.011)
  }else{
   // Citrus livery in relief on the two flanks of the produce van.
   b.oval(0x23403d,s*.968,1.551,.93,.018,.247,.305,new T.Euler(-.25,0,0),10,4)
   b.oval(0xffc42c,s*.989,1.551,.93,.016,.214,.272,new T.Euler(-.25,0,0),10,4)
   b.oval(0x40934a,s*1.004,1.768,.718,.015,.069,.149,new T.Euler(.32,0,0),8,4)
  }
  b.box(cream,s*.674,.792,-2.281,.342,.166,.093)
  b.box(gold,s*.857,.797,-2.26,.072,.162,.09)
  b.box(ink,s*.808,.884,2.298,.162,.554,.078)
  b.box(red,s*.808,.864,2.342,.126,.42,.032)
  b.box(gold,s*.808,1.122,2.342,.126,.105,.032)
  b.box(cream,0,.535,s*2.351,.426,.114,.033)
  b.box(0x294891,-.187,.535,s*2.374,.042,.113,.016)
  if(variant)b.box(ink,0,2.208,.782+s*.966,1.585,.072,.085)
 }
 const root=new T.Group()
 root.add(shade(1.38,2.881,0),b.finish())
 return root
}

// Also fit the existing hatchback and estate. A single right-hand indicator
// mesh includes the front and rear lenses and mirrors for a left turn.
function lamps(type,variant){
 const stop=batch(),turn=batch(),night=batch()
 if(type==='scooter'){
  stop.box(0xff3a20,0,.597,.873,.226,.103,.015)
  turn.box(0xffbc22,.164,.593,.853,.099,.085,.019)
  turn.box(0xffbc22,.228,.84,-.621,.083,.086,.041)
  night.box(0xfff5c2,0,1.058,-.595,.157,.128,.017)
  night.box(0xe61a23,0,.597,.868,.203,.072,.015)
 }else{
  const truck=type==='van'
  const x=truck?.808:variant?.596:.597,y=truck?.865:variant?.854:.755
  const z=truck?2.367:variant?2.019:1.805
  const w=truck?.142:variant?.323:.152,h=truck?.392:variant?.098:.176
  for(const s of [-1,1]){
   stop.box(0xff3420,s*x,y,z+.016,w,h,.029)
   night.box(0xda1726,s*x,y,z,w*.94,h*.83,.018)
   night.box(0xffefbb,s*(truck?.674:variant?.569:.55),truck?.792:.701,
    truck?-2.334:variant?-2.033:-1.813,truck?.34:variant?.366:.182,.116,.031)
  }
  stop.box(0xff301e,0,truck?2.016:variant?1.434:1.38,truck?2.353:variant?1.267:1.151,.36,.065,.037)
  turn.box(0xffbd19,truck?.808:variant?.74:.686,truck?1.121:y,truck?2.376:z+.044,.144,.118,.034)
  turn.box(0xffbd19,truck?.857:variant?.748:.716,truck?.797:.67,truck?-2.317:variant?-2.016:-1.696,.117,.114,.054)
 }
 return [stop,turn,night].map(b=>{
  const m=b.finish(unlit);m.castShadow=m.receiveShadow=m.visible=false;return m
 })
}

export function creaMezzo(type='auto',color=0xc34037,variant=0){
 variant&=1
 const key=type+'-'+color+'-'+variant
 let root=templates.get(key)
 if(!root){
  root=type==='scooter'?scooter(color,variant):type==='van'?van(color,variant):creaAuto(color,variant)
  root.name=type
  root.children[1].add(...lamps(type,variant))
  if(templates.size<48)templates.set(key,root)
 }
 return root.clone()
}

export function aggiornaMezzo(mesh,c,dusk,t){
 const body=mesh.children[1],[stop,turn,night]=body.children
 stop.visible=!!c.braking
 turn.visible=!!c.indicator&&t%.64<.35
 turn.scale.x=c.indicator<0?-1:1
 night.visible=!!dusk
 if(c.type==='scooter')body.rotation.z=c.lean?-c.lean:0
}
