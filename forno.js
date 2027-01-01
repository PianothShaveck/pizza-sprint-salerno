import * as T from './three.module.js'
import {customer} from './consegna.js'
import {batch,shade} from './veicoli.js'

// Original sign painting on a canvas, also used for the little paper props.
export function print(width,height,paint){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=Math.round(768*height/width)
 const g=canvas.getContext('2d')
 paint(g,canvas.width,canvas.height)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}))
}
export function sign(text,w,h,color='#ffdf99',back='#943730',font='italic bold'){
 return print(w,h,(g,x,y)=>{
  g.fillStyle=back;g.fillRect(0,0,x,y)
  g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
  g.font=font+' '+Math.round(y*.8)+'px Georgia,serif'
  g.fillText(text,x/2,y*.54,x*.93)
 })
}
export function fornoMobile(){
 const group=new T.Group(),b=batch()
 const red=0xb82627,ink=0x17253b,cream=0xffe6b3,metal=0xa9bbc0
 b.box(ink,0,.4,0,4.46,.21,1.67)
 b.box(red,0,.85,0,4.44,.85,1.87)
 b.box(cream,0,.74,0,4.47,.112,1.9)
 b.box(0x812529,.71,1.59,0,3.01,1.92,1.86)
 b.box(cream,.71,2.52,0,3.1,.135,1.97)
 b.box(cream,-1.47,2.125,0,1.42,.155,1.88)
 b.box(0x30516b,-1.45,1.63,0,1.26,.89,1.76)
 b.box(red,-2.16,1.62,0,.082,.97,1.8,new T.Euler(0,0,-.16))
 for(const s of [-1,1]){
  const z=s*.92
  for(const x of [-1.57,1.61]){
   b.rod(ink,[x,.363,z*.80],[x,.363,z*1.092],.37,.37,16)
   b.rod(cream,[x,.363,z*1.095],[x,.363,z*1.103],.229,.229,16)
   b.oval(metal,x,.366,z*1.11,.141,.141,.052)
   b.torus(0x7d2727,x,.37,z,.404,.051)
  }
  b.box(red,-.863,1.46,z,.115,1.34,.067)
  b.box(cream,-1.92,1.63,z,.05,.79,.048)
  b.box(cream,-1.105,1.035,z*1.04,.175,.038,.045)
  b.box(ink,-2.223,.877,z*.76,.066,.235,.284)
  b.oval(cream,-2.26,.877,z*.76,.044,.084,.093)
  b.box(metal,s*2.224,.433,0,.14,.133,1.97)
 }
 b.box(cream,-2.23,.85,0,.035,.28,.8)
 for(let i=0;i<4;i++)b.box(ink,-2.255,.757+i*.06,0,.03,.029,.71)
 b.box(ink,.68,1.543,.947,2.63,1.12,.044)
 b.box(0xc78145,.68,1.02,1.14,2.94,.09,.58)
 b.box(0x472941,.68,.96,1.16,2.94,.052,.56)
 for(const x of [-.61,1.98]){
  b.box(red,x,1.59,1.017,.09,1.06,.104)
  b.rod(cream,[x,1.44,.986],[x,1.96,1.708],.024)
 }
 // Brick arch and the orange inner surface of the oven
 for(let i=0;i<11;i++){
  const a=i*Math.PI/10
  b.box(i%2?0xa64e2c:0xce6537,.34+.53*Math.cos(a),1.2+.53*Math.sin(a),1.009,.193,.148,.122,new T.Euler(0,0,a))
 }
 const flames=batch()
 flames.oval(0xcc3920,.34,.16,1.003,.412,.357,.031)
 flames.oval(0xff9434,.34,.128,1.035,.339,.252,.029)
 for(let i=-2;i<=2;i++)flames.rod(0xffdc5d,[.34+i*.099,.059,1.075],[.377+i*.099,.3+.064*Math.cos(i*2),1.069],.061,.006)
 b.box(ink,.34,1.087,1.061,1.21,.146,.1)
 for(let i=0;i<5;i++)b.box(i%2?cream:0xe9a967,1.479,1.107+i*.069,1.14,.567,.062,.36)
 b.rod(0x36662e,[-.35,1.079,1.197],[-.35,1.34,1.197],.043,.038)
 b.rod(0x36662e,[-.35,1.34,1.197],[-.35,1.43,1.197],.019)
 for(let i=-7;i<=7;i++){
  const x=.704+i*.205,c=i%2?cream:red
  b.box(c,x,2.069,1.33,.206,.055,.92,new T.Euler(.204,0,0))
  b.box(c,x,1.91,1.775,.206,.118,.043)
  b.oval(c,x,1.854,1.775,.102,.069,.021)
 }
 b.rod(ink,[1.6,2.56,-.44],[1.6,2.89,-.44],.121)
 b.rod(metal,[1.6,2.89,-.44],[1.6,2.97,-.44],.19,.13)
 const board=sign('Le sei e dieci',2.52,.325)
 board.position.set(.66,2.296,.954)
 const clock=batch()
 clock.rod(cream,[-1.54,.916,.96],[-1.54,.916,.994],.141,.141,24)
 clock.rod(ink,[-1.54,.916,1],[-1.54,.834,1],.008)
 clock.rod(ink,[-1.54,.916,1],[-1.447,.977,1],.008)
 const fire=flames.finish()
 fire.position.y=1.1;group.userData.fire=fire
 group.add(fire,b.finish(),board,clock.finish(),shade(3.08,1.54,0))
 group.userData.board=board
 return group
}

// The two pitches are beside the first service road, off the carriageway.
export function parkOven(stage,place){
 stage.pitchId=place
 if(!place){if(stage.oven)stage.oven.visible=false;return}
 const oven=stage.oven??=fornoMobile()
 if(!oven.parent)stage.scene.add(oven)
 const [x,z,a]=place===1?[-641.15,-456.8,-1.68]:[-649.1,-1029.2,-.13]
 oven.position.set(x,stage.Y(x,z)+.021,z)
 oven.rotation.y=a
 oven.visible=true
 if(!oven.userData.partner){
  const partner=customer(place===1?0:5)
  partner.position.set(-2.78,0,.61)
  partner.rotation.y=.72
  oven.userData.partner=partner;oven.add(partner)
 }
}
export function serviceCounter(stage,r,t){
 const van=stage.oven
 if(!van||!stage.pitchId)return
 const d=Math.hypot(r.x-van.position.x,r.z-van.position.z)
 van.visible=d<175
 if(!van.visible)return
 const actor=van.userData.partner
 actor.visible=d<52&&(!r.free||r.tourPeople!==false)
 if(actor.visible)actor.userData.animate(t,d<12?.09+.09*Math.sin(t*4):0,98,d<12)
}
