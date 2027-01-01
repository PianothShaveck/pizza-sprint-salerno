import * as T from './three.module.js'
import {Batch} from './forme.js'

// Local +z is the approaching rider's side of the hazard. Each coloured
// solid, including its painted markings, is submitted in one draw.
const {PI,sin,cos,atan,atan2}=Math, tau=2*PI
const ink=0x202431, steel=0x748298, white=0xfff9e4, red=0xf52320, orange=0xff5517
const flat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
const mist=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false})
mist.forceSinglePass=true

function shadow(b,x,z,w,d,a=0,y=.008,col=0x41414e) {
  const pt=i=>[x+w*cos(i)*cos(a)-d*sin(i)*sin(a),y,z+w*cos(i)*sin(a)+d*sin(i)*cos(a)]
  for(let i=0;i<12;i++) b.tri([x,y,z],pt(i*tau/12),pt((i+1)*tau/12),col)
}
function warning(b,x,y,z,s,hollow=false) {
  // Two-sided high visibility fold-out warning triangle.
  const layer=(size,col,d)=>{
    const point=(u,v)=>[x+u*s*size,y+v*s*size,z+d]
    b.tri(point(-.56,-.31),point(.56,-.31),point(0,.63),col)
  }
  layer(1.04,ink,0)
  for(const side of [-1,1]) {
    layer(1,red,side*.008)
    layer(.745,hollow?0x611c23:0xffdd43,side*.016)
    if(hollow){layer(.59,white,side*.022);layer(.45,ink,side*.028)}
    else {
      const pt=(u,v)=>[x+u*s,y+v*s,z+side*.022]
      b.quad(pt(-.048,-.025),pt(.048,-.025),pt(.075,.261),pt(-.075,.261),ink)
      b.quad(pt(-.05,-.164),pt(.05,-.164),pt(.05,-.067),pt(-.05,-.067),ink)
    }
  }
}

// Paint follows the road surface. Cars can roll over this mark, while a
// real warning sign needs space beyond the carriageway.
function chalk(b) {
  for(let i=0;i<12;i++){
    const pt=(a,d)=>[.93*d*cos(a),.045,1.08*d*sin(a)]
    const a=tau*i/12,c=a+.395
    b.quad(pt(a,1),pt(c,1),pt(c,1.115),pt(a,1.115),0xffc029)
  }
}
function roadSign(){
  const b=new Batch()
  b.box(0,0,0,.37,.11,.29,ink)
  b.box(0,.1,0,.07,1.42,.07,steel)
  warning(b,0,1.83,0,1.05)
  return b.mesh()
}
function hole() {
  const b=new Batch(),n=24
  let seed=501
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // Jagged lip, layered asphalt and shards, water inset into the broken edge.
  const rim=[],edge=[],dark=[],water=[]
  for(let i=0;i<n;i++) {
    const a=tau*i/n,r=.78+.22*rand(),x=.825*cos(a)*r,z=sin(a)*r
    rim.push([x,.015,z])
    const h=.045+rand()*.064
    edge.push([x*.87,h,z*.87]);dark.push([x*.79,h*.57,z*.79])
    water.push([x*.63,.024,z*.61+.055])
    if(i%3===0) {
      let u=x*.91,v=z*.91
      const off=(x,z,w)=>[x+sin(a)*w,.023,z-cos(a)*w]
      for(let j=0;j<4;j++) {
        const X=u+.14*cos(a)+(rand()-.5)*.24,Z=v+.16*sin(a)+(rand()-.5)*.24
        b.quad(off(u,v,.033-j*.008),off(X,Z,.026-j*.008),off(X,Z,j*.008-.026),off(u,v,j*.008-.033),ink)
        if(j===1)b.tri(off(u,v,.032),off(u,v,-.032),off(X,Z,.2),ink)
        u=X;v=Z
      }
    }
    const size=.02+rand()*.063
    if(i%2)b.ball(x*1.1,.035,z*1.1,size,size*.74,size*.67,i%3?ink:0x967f6d,4)
  }
  for(let i=0;i<n;i++) {
    const j=(i+1)%n
    b.quad(rim[i],rim[j],edge[j],edge[i],i%4?0x887568:0xbea78c)
    b.quad(edge[i],edge[j],dark[j],dark[i],i%3?0x332832:0x52414a)
    b.quad(dark[i],dark[j],water[j],water[i],0x171729)
    b.tri(water[i],water[j],[0,.024,0],0x19314a)
  }
  for(const [x,z,w] of [[-.19,-.1,.16],[-.12,.01,.21],[.18,.08,.115],[.13,.14,.08]]) {
    b.quad([x-w,.03,z],[x+w,.03,z],[x+w*.7,.03,z+.028],[x-w*.88,.03,z+.028],0x86abc2)
  }
  chalk(b)
  return b.mesh()
}

function barricade() {
  const b=new Batch()
  shadow(b,.035,-.26,.94,.52)
  for(const side of [-1,1]) {
    const x=.65*side
    b.box(x,.02,-.26,.2,.11,.86,ink)
    b.box(x,.13,-.26,.085,.99,.085,steel)
    b.box(x,.1,-.26,.11,.28,.11,orange)
    const z=side===1?.93:.67
    shadow(b,x+.015,z,.25,.23)
    b.box(x,.014,z,.37,.056,.37,ink,.08*side)
    b.pole(x,.07,z,.17,.19,orange,.119)
    b.pole(x,.26,z,.119,.122,white,.086)
    b.pole(x,.382,z,.086,.205,orange,.032)
  }
  for(const [y,h] of [[.42,.155],[.73,.326]]) {
    b.box(0,y-.022,-.26,1.8,h+.044,.1,ink)
    for(const z of [-.314,-.206]) {
      b.quad([-.88,y,z],[.88,y,z],[.88,y+h,z],[-.88,y+h,z],white)
      for(let i=0;i<5;i++) {
        const x=-.858+i*.346,d=z+(z<-.26?-.004:.004)
        b.quad([x,y,d],[x+.173,y,d],[x+.323,y+h,d],[x+.15,y+h,d],red)
      }
    }
  }
  b.box(0,1.078,-.26,.22,.115,.18,ink)
  b.ball(0,1.246,-.26,.165,.154,.145,0xff7900,10)
  return b.mesh()
}

function wreck() {
  const b=new Batch(),paint=0xb8332a,scarlet=0xe44933
  const glass=0x294058,ash=0x494654
  // A crushed compact, with an offset boot and buckled bonnet. Its long
  // axis is skewed relative to the carriageway within the collision bounds.
  shadow(b,.02,.08,1.05,1.96,.21)
  const base=b.p.length
  const section=(z,w,y,l,h,s=0)=>[
    [s-w,y,z],[s+w,y,z],[s+w*.96,l,z],[s+w*.83,h,z],[s-w*.83,h,z],[s-w*.96,l,z]]
  const rows=[section(-1.48,.68,.28,.63,.88,.05),section(-1.18,.81,.24,.68,1.04),
    section(-.82,.81,.24,.72,.92),section(.96,.81,.24,.72,.91),section(1.45,.78,.28,.69,.79),section(1.61,.69,.36,.63,.72,-.06)]
  const join=(p,q,cols)=>{
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length
      b.quad(p[i],p[j],q[j],q[i],cols[i])
    }
  }
  for(let i=0;i<rows.length-1;i++)join(rows[i],rows[i+1],[ink,paint,scarlet,i===0?paint:scarlet,scarlet,paint])
  for(const row of [rows[0],rows[5]])for(let j=1;j<5;j++)b.tri(row[0],row[j],row[j+1],paint)
  const cab=(y,w,rear,front)=>[[-w,y,front],[w,y,front],[w,y,rear],[-w,y,rear]]
  const roof=cab(1.42,.587,.93,-.33)
  join(cab(.88,.7,1.35,-.857),roof,[glass,0x243849,glass,0x243849])
  b.quad(...roof,scarlet)
  for(let s of [-1,1]) {
    for(let z of [-.835,.33,1.33])b.pole(s*.698,.893,z,.05,.534,paint,.043,s*.587,z<0?-.33:z>1?.93:.32,4)
    for(let z of [-.95,1.04]) {
      const cx=s*.76
      const wheel=(r,x,col)=>{
        const pt=(k,o)=>[o,.318+r*sin(k*tau/10),z+r*cos(k*tau/10)]
        for(let i=0;i<10;i++) {
          b.tri([x,.318,z],pt(i,x),pt(i+1,x),col)
          if(r>.25)b.quad(pt(i,x),pt(i+1,x),pt(i+1,cx-.14*s),pt(i,cx-.14*s),ink)
        }
      }
      wheel(.32,.865*s,ink);wheel(.178,.872*s,steel);wheel(.082,.878*s,ash)
    }
    b.box(.49*s,.52,1.586,.256,.14,.096,0x811121)
    b.box(.49*s,.59,1.638,.228,.062,.015,0xff4626)
    b.box(.49*s,.642,-1.47,.24,.13,.084,s===1?white:ink)
    b.box(.824*s,.904,-.541,.158,.085,.135,ink)
    b.box(.798*s,.41,.035,.025,.048,1.39,ink)
    b.box(.796*s,.67,.123,.032,.045,.198,steel)
    b.box(.796*s,.67,.856,.032,.045,.172,steel)
  }
  // Split grille, folded hood and exposed underside where the bumper has
  // dropped on one side. Retain the outline of a tiny city hatchback.
  b.box(0,.501,-1.496,.694,.204,.044,ink)
  for(let i=0;i<3;i++)b.box(.031,.523+i*.052,-1.522,.612,.018,.021,steel)
  b.box(-.08,.332,-1.574,.35,.091,.032,white,.087)
  b.tri([-.578,.622,-1.514],[-.182,.8,-1.504],[-.402,.819,-1.495],ash)
  b.quad([-.526,.853,-1.48],[-.06,.852,-1.48],[.137,1.088,-1.12],[-.552,1.176,-1.21],0x902123)
  b.tri([-.555,1.175,-1.208],[-.404,.99,-.975],[-.674,.946,-1.352],0xf76f59)
  b.tri([-.555,1.175,-1.208],[-.404,.99,-.975],[.137,1.088,-1.12],scarlet)
  b.box(-.08,.595,1.618,.208,.039,.037,ink)
  b.box(-.08,.72,1.61,.632,.026,.041,0xc96a50)
  b.box(0,.38,1.622,.416,.105,.038,white)
  b.box(-.041,.19,1.603,1.51,.131,.126,ash,-.119)
  b.box(0,.31,-1.498,1.454,.111,.152,ash,.087)
  // Star fracture on the rear glass.
  const pane=(x,y)=>[x,y,1.363-(y-.88)*.42/.54]
  for(let i=0;i<7;i++){
    const a=i*tau/7
    b.tri(pane(-.14,1.17),pane(-.122,1.186),pane(-.14+.251*cos(a),1.17+.19*sin(a)),0xbad2d8)
  }
  for(let i=base;i<b.p.length;i+=3){
    const x=b.p[i],z=b.p[i+2]
    b.p[i]=x*cos(.22)-z*sin(.22);b.p[i+2]=x*sin(.22)+z*cos(.22)-.22
  }
  b.box(.47,.02,2.038,.78,.067,.2,ink)
  warning(b,.47,.355,2.038,.876,true)
  for(let i=0;i<14;i++){
    let t=i*4.77,r=.064+sin(i)*.041
    b.ball(-.36+cos(t)*.667,.039,1.893+.41*sin(t*3),r,r*.68,r*.78,[ink,0x84b7c8,red,ash][i%4],4)
  }
  return b.mesh()
}

// Annular sectors lie in XY. Their normals face a rider approaching from +z.
function arc(b,x,y,z,r,R,col,n=32,start=0,end=tau) {
  const pt=(i,d)=>[x+d*cos(start+(end-start)*i/n),y+d*sin(start+(end-start)*i/n),z]
  for(let i=0;i<n;i++){
    const c=typeof col==='function'?col(i):col
    if(r===0)b.tri([x,y,z],pt(i,R),pt(i+1,R),c)
    else b.quad(pt(i,r),pt(i,R),pt(i+1,R),pt(i+1,r),c)
  }
}

function slice(){
 const b=new Batch()
 arc(b,0,0,0,0,.57,0x075258,24)
 arc(b,0,0,.005,.487,.553,0x62ffe0,24)
 arc(b,0,0,.009,.465,.485,0xeaffd6,24)
 // Pizza silhouette with a raised cornicione and basil.
 b.tri([-.36,.22,.02],[0,-.416,.02],[.36,.22,.02],0xff7c1d)
 b.tri([-.317,.213,.023],[0,-.347,.023],[.317,.213,.023],0xffed91)
 arc(b,0,-.39,.026,.625,.738,0xffb03d,10,1.04,2.1)
 arc(b,0,-.39,.029,.698,.738,0xffea92,10,1.04,2.1)
 for(const [x,y] of [[-.142,.133],[.111,.086],[-.021,-.11]])arc(b,x,y,.033,0,.074,0xe33523,9)
 b.tri([-.063,.007,.035],[.025,-.002,.035],[.026,.113,.035],0x269449)
 return b.mesh(flat)
}
function token(euro) {
  const b=new Batch()
  arc(b,0,0,0,.493,.564,0x8e440c)
  arc(b,0,0,.008,.439,.534,i=>i<16?0xffeb74:0xffa309)
  arc(b,0,0,.012,.415,.453,0xfffcab)
  arc(b,0,0,.01,0,.415,euro?0xe98a0a:0x40245e)
  for(const offset of [1,0]) {
    const y=offset*-.04,z=.03-offset*.006,c=offset?0x8a4218:euro?0xfffee4:0xffed57
    if(euro) {
      arc(b,.055,y,z,.199,.301,c,22,.86,tau-.86)
      for(let k of [-.073,.063]) {
        const v=k+y
        b.quad([-.326,v-.036,z],[.125,v-.036,z],[.151,v+.036,z],[-.299,v+.036,z],c)
      }
    } else {
      const p=(x,v)=>[x,v+y,z]
      b.quad(p(.031,.357),p(.211,.357),p(.011,.096),p(-.18,.096),c)
      b.quad(p(-.18,.096),p(.269,.096),p(.153,-.046),p(-.288,-.046),c)
      b.tri(p(-.031,-.046),p(.153,-.046),p(-.157,-.362),c)
    }
  }
  return b.mesh(flat)
}

// A fan with interpolated vertex opacity works in both renderers, including
// the software fallback. No canvas textures or frame-by-frame uploads.
function gradient(discs,overlay=null) {
  const pos=[],rgb=[],idx=[],color=new T.Color()
  for(const [x,y,z,rx,ry,col,opacity] of discs) {
    const start=pos.length/3
    color.set(col)
    pos.push(x,y,z);rgb.push(color.r,color.g,color.b,opacity)
    for(let i=0;i<16;i++){
      const a=i*tau/16
      pos.push(x+rx*cos(a),y+ry*sin(a),z);rgb.push(color.r,color.g,color.b,0)
      idx.push(start,start+1+i,start+1+(i+1)%16)
    }
  }
  if(overlay) {
    for(let i=0;i<overlay.p.length;i+=3) {
      idx.push(pos.length/3)
      pos.push(overlay.p[i],overlay.p[i+1],overlay.p[i+2])
      rgb.push(overlay.c[i],overlay.c[i+1],overlay.c[i+2],1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,4))
  geo.setIndex(idx);geo.computeBoundingSphere()
  return new T.Mesh(geo,mist)
}
function halo() {
  const b=new Batch()
  arc(b,0,0,.021,.598,.64,0xffef89,15,.11,PI-.16)
  arc(b,0,0,.021,.598,.64,0xffc420,15,PI+.11,tau-.16)
  // Small glint on the leading tip of the rotating ring.
  for(let i=0;i<4;i++) {
    const p=(a,r)=>[.62+r*cos(a),.068+r*sin(a),.032]
    b.quad([.62,.068,.032],p(i*PI*.5-.785,.041),p(i*PI*.5,.135),p(i*PI*.5+.785,.041),white)
  }
  return gradient([[0,0,-.045,1.16,1.16,0xffd72d,.96]],b)
}

function smoke() {
  const discs=[]
  for(let i=0;i<10;i++){
    const radius=.27+.058*i
    discs.push([sin(i*2.6)*radius*.48+i*.035,i*.217,0,radius,radius*1.1,
      i<4?0x231e2b:i<7?0x3c3948:0x5d5a65,.97-i*.067])
  }
  return gradient(discs)
}
function lamps(crash) {
  const discs=[]
  for(const s of crash?[-1,1]:[0]) {
    const x=crash?.478*s-.365:0,z=crash?.109*s+.041:0
    discs.push([x,0,z,.55,.49,0xff5605,.81],[x,0,z,.278,.268,0xffb000,1],
      [x,0,z,.173,.154,0xffffc1,1])
    if(crash) {
      const frontX=.35+s*.473,frontZ=-3.158+s*.109
      discs.push([frontX,.08,frontZ,.467,.456,0xff7010,.932],
        [frontX,.08,frontZ,.168,.135,0xffffcd,1])
    }
  }
  return gradient(discs)
}
function bonusShadow(){
  const b=new Batch()
  shadow(b,0,0,.581,.581,0,.015,0x44404c)
  for(let i=0;i<4;i++){
    const a=PI*i/2,pt=(k,r)=>[cos(a+k)*r,.021,sin(a+k)*r]
    for(let j=0;j<4;j++) {
      const t=j*.343
      b.quad(pt(t,.561),pt(t,.625),pt(t+.343,.625),pt(t+.343,.561),0xffcf37)
    }
  }
  return b.mesh(flat)
}
function burst() {
  const b=new Batch()
  for(let i=0;i<16;i++){
    const a=i*tau/16,spoke=(r,dy,side)=>[cos(a)*r-sin(a)*side,dy,sin(a)*r+cos(a)*side]
    const h=.36*sin(4.53*i)
    b.tri(spoke(.51,h*.64,-.052),spoke(.51,h*.64+.107,.052),spoke(.91,h,0),i%2?0xffef6a:0xff9a0a)
  }
  return b.mesh(flat)
}

// Keep the silhouette and warning colours visible at a distance for a
// fraction of the close model's triangle count.
function distant(kind) {
  const b=new Batch()
  if(kind==='buca') {
    shadow(b,0,0,.83,1,0,.024,ink)
    chalk(b)
  } else if(kind==='lavori') {
    b.box(0,.42,-.26,1.8,.66,.114,red)
    for(let s of [-1,1]){
      b.box(s*.66,.075,-.26,.092,.35,.085,ink)
      for(let i=0;i<5;i++){
        const x=-.882+i*.35,z=-.26+s*.066
        b.quad([x,.42,z],[x+.176,.42,z],[x+.336,1.08,z],[x+.16,1.08,z],white)
      }
    }
    b.ball(0,1.217,-.26,.158,.155,.14,orange)
  } else if(kind==='incidente') {
    b.box(0,.03,-.21,1.64,.42,3.35,ink,.22)
    b.box(0,.39,-.21,1.64,.487,3.31,0xc83526,.22)
    b.box(0,.87,-.21,1.34,.53,1.754,0x294058,.22)
    warning(b,.47,.355,2.038,.876,true)
  } else {
    arc(b,0,0,0,0,.612,0xffcf1c,14)
    arc(b,0,0,.012,0,.434,kind==='bonus'?white:0x4c2857,14)
    if(kind==='turbo')b.tri([.183,.34,.02],[-.177,-.34,.02],[-.167,.137,.02],0xffed57)
  }
  return b.mesh(flat)
}

// Small greengrocer van with a hinged, reflective side gate. Local +X
// points into the road. Mirrors as a unit when it parks on the right.
function mercato(){
 const b=new Batch(),body=0x138587,trim=0xffdb83;
 shadow(b,0,0,.91,1.77);
 b.box(0,.27,0,1.47,.36,3.14,body);
 b.box(0,.57,-.835,1.445,.59,1.44,body);
 b.box(0,1.09,-.825,1.36,.53,1.26,0x235274);
 b.box(0,1.61,-.819,1.45,.107,1.4,trim);
 b.box(0,.615,.716,1.47,.18,1.724,0x744330);
 b.box(0,.317,1.591,1.5,.106,.13,ink);
 b.box(0,.448,1.584,.387,.128,.03,white);
 for(const side of [-1,1]){
  const x=side*.657;
  b.box(x,1.08,-.28,.074,.54,.106,body);
  b.box(x,.467,1.594,.15,.092,.057,red);
  b.box(x,.562,1.594,.15,.064,.057,orange);
  for(const z of [-1,.995]){
   b.ball(x,.318,z,.154,.318,.316,ink,10);
   b.ball(side*.766,.318,z,.051,.172,.177,steel,8)
  }
  for(const z of [.24,1.41])b.pole(x,.77,z,.036,1.104,body);
 }
 for(let i=0;i<7;i++){
  const color=i%2?white:0xff9a22;
  b.box((i-3)*.225,1.84,.77,.226,.08,1.765,color);
  b.box((i-3)*.225,1.722,1.643,.226,.16,.031,color);
  b.box(-.775,1.686,.03+i*.249,.033,.184,.25,color)
 }
 for(let i=0;i<3;i++){
  for(let j=0;j<2;j++){
   const x=(j-.5)*.615,z=.127+i*.524;
   b.box(x,.79,z,.586,.174,.47,0xd78c37);
   for(let k=0;k<6;k++){
    const u=x+((k%3)-1)*.172,v=z+((k>>1)%2-.5)*.20;
    b.ball(u,.989+(k%2)*.044,v,.103,.106,.092,(i+j)%2?0xffbe13:0xe9432e);
    b.ball(u+.03,1.087+(k%2)*.044,v,.054,.03,.07,0x4e9525,4)
   }
  }
 }
 b.box(-.72,.811,.715,.05,.377,1.725,body);
 b.box(0,.816,1.564,1.46,.318,.057,body);
 warning(b,0,1.219,1.63,.526);
 return b.mesh()
}
function gate(){
 const b=new Batch();
 b.box(0,0,.536,.078,.558,1.07,0x0d767d);
 b.box(0,.538,.536,.086,.055,1.07,0xffde74);
 for(const s of [-1,1])for(let i=0;i<6;i++)b.box(s*.042,.197,.09+i*.176,.012,.141,.174,i%2?white:red);
 b.box(0,.05,1.061,.093,.466,.053,red);
 return b.mesh()
}
// A folded takeaway bag on a dark medallion. The matching yellow
// stroke on the radar ends at this pickup, never at the customer.
function extra(){
 const b=new Batch()
 arc(b,0,0,0,0,.81,ink,24)
 arc(b,0,0,.008,.676,.773,0xffcf39,24)
 arc(b,0,.215,.013,.187,.241,white,16,0,PI)
 b.quad([-.32,.231,.018],[.32,.231,.018],[.404,-.406,.018],[-.404,-.406,.018],0xffcb37)
 b.tri([-.404,-.406,.021],[-.32,.23,.021],[-.248,-.406,.021],0xe28420)
 b.quad([-.26,-.026,.028],[.26,-.026,.028],[.26,-.136,.028],[-.26,-.136,.028],ink)
 b.quad([-.057,.137,.029],[.057,.137,.029],[.057,-.289,.029],[-.057,-.289,.029],ink)
 return b.mesh(flat)
}
// A rubber speed table, painted on both approaches. Model X is
// normalised and scaled to this particular road when taken from the pool.
function hump(){
 const b=new Batch()
 for(const sign of [-1,1]){
  const p=(u,v)=>[u,.012+.12*Math.min(1,(1.59-v)/.94),v*sign]
  // The rubber and paint share edges, not overlapping faces.
  for(let i=0;i<11;i++){
   const a=i/11-.5,c=(i+1)/11-.5
   b.quad(p(a,1.59),p(c,1.59),p(c,.65),p(a,.65),i%2?ink:0xffbd22)
   b.quad(p(a,.65),p(c,.65),p(c,0),p(a,0),i%2?0xffda49:0x363b44)
  }
  for(const x of [-.32,-.1,.1,.32]){
   const a=(u,v)=>[u,.009,sign*v]
   b.tri(a(x-.061,2.96),a(x+.061,2.96),a(x,1.99),white)
  }
 }
 return b.mesh()
}
const build={dosso:hump,extra,slice,portiera:mercato,buca:hole,lavori:barricade,incidente:wreck,bonus:()=>token(true),turbo:()=>token(false)}
export class Imprevisti {
  constructor(scene,Y,cpu=false,city=null) {
    this.city=city
    this.Y=Y;this.limit=cpu?90:137;this.detail=cpu?37:56
    this.root=new T.Group();this.root.name='Imprevisti';scene.add(this.root)
    this.assets=new Map();this.active=new Map();this.reserve=new Map()
    this.frame=0
  }
  // All instances, including retired ones, refer to the same immutable
  // geometries. Only create a model when it first appears in the game.
  mesh(key,make) {
    let source=this.assets.get(key)
    if(!source){source=make();this.assets.set(key,source)}
    return new T.Mesh(source.geometry,source.material)
  }
  create(kind) {
    const group=new T.Group(),pickup=kind==='extra'||kind==='bonus'||kind==='turbo'||kind==='slice'
    group.name=kind
    const add=(name,make,parent=group)=>{
      const m=this.mesh(name,make);parent.add(m);return m
    }
    const model=add(kind,build[kind])
    const far=kind==='dosso'||kind==='extra'||kind==='portiera'||kind==='slice'?model:add('far-'+kind,()=>distant(kind))
    const o={kind,group,pickup,model,far}
    if(kind==='buca')o.sign=add('segnale-buca',roadSign)
    if(kind==='portiera'){
      o.gate=add('portellone',gate);o.gate.position.set(.709,.806,.279)
    }
    if(pickup){
      o.shadow=add('ombra',bonusShadow)
      o.glow=add('aura',halo,model)
    }
    if(kind==='incidente'||kind==='lavori') {
      const crash=kind==='incidente'
      o.lamp=add('luci-'+kind,()=>lamps(crash))
      o.lamp.position.set(0,crash?.615:1.244,crash?1.402:-.092)
      if(crash)o.smoke=add('fumo',smoke)
    }
    return o
  }
  retire(id,o) {
    this.active.delete(id);this.root.remove(o.group)
    if(!this.reserve.has(o.kind))this.reserve.set(o.kind,[])
    const reserve=this.reserve.get(o.kind)
    if(reserve.length<12)reserve.push(o)
  }
  place(o,item,net) {
    const {x,z,dir=0}=item,Y=this.Y
    const slopeX=(Y(x+1,z)-Y(x-1,z))*.5,slopeZ=(Y(x,z+1)-Y(x,z-1))*.5
    const pitch=atan(slopeX*sin(dir)-slopeZ*cos(dir))
    const roll=atan((slopeX*cos(dir)+slopeZ*sin(dir))*cos(pitch))
    const floor=o.sign?o.model:o.pickup?o.shadow:o.group
    floor.rotation.set(pitch,-dir,roll,'YXZ')
    o.group.position.set(x,Y(x,z)+.023,z)
    if(o.sign){
      o.far.rotation.copy(floor.rotation)
      const {e,lane}=item
      const side=Math.sign(lane)||1
      const dx=side*cos(dir),dz=side*sin(dir)
      o.sign.visible=false
      if(e&&Number.isFinite(lane))for(const lead of [1.9,3.3,0]){
        const px=x-sin(dir)*lead,pz=z+cos(dir)*lead
        const offset=e.w*.5+.74-Math.abs(lane)
        const X=px+dx*offset,Z=pz+dz*offset
        if(this.city&&(this.city.curbBlocked(X,Z)||this.city.clearance(px,pz,dx,dz,offset+.7)<offset+.7))continue
        if(net?.streetAt(X,Z).some(q=>{
          const s=Math.max(0,Math.min(q.l,(X-q.a.x)*q.dx+(Z-q.a.z)*q.dz))
          return Math.hypot(X-q.a.x-s*q.dx,Z-q.a.z-s*q.dz)<q.w*.5+.63
        }))continue
        o.sign.position.set(X-x,Y(X,Z)-o.group.position.y+.09,Z-z)
        o.sign.rotation.y=-dir
        o.sign.visible=true
        break
      }
    }
    if(item.kind==='dosso')o.group.scale.x=item.e.w-.52
    o.x=x;o.z=z;o.dir=dir;o.hit=!!item.hit;o.flash=-Infinity
    o.phase=(sin(x*15.3+z*.37)+1)*PI
    if(o.sparks)o.sparks.visible=false
  }
  update(items,r,t) {
    const frame=++this.frame
    const cameraX=-sin(r.heading)*3.5,cameraZ=cos(r.heading)*3.5
    const marks=items===r.events?r.line?.marks:null
    const extra=items===r.events&&!r.hold&&!r.sideOrder?.missed?r.sideOrder?.mark:null
    const base=items.length+(marks?.length||0)
    for(let i=0;i<base+(extra?1:0);i++) {
      const item=i===base?extra:i<items.length?items[i]:marks[i-items.length]
      const {id,x,z,kind,hit}=item
      const dx=r.x-x,dz=r.z-z,d2=dx*dx+dz*dz
      if(d2>this.limit*this.limit||!Object.hasOwn(build,kind))continue
      let o=this.active.get(id)
      if(o&&o.kind!==kind){this.retire(id,o);o=null}
      if(!o) {
        if(hit&&(kind==='extra'||kind==='turbo'||kind==='bonus'||kind==='slice'))continue
        o=this.reserve.get(kind)?.pop()||this.create(kind)
        this.root.add(o.group);this.active.set(id,o)
        this.place(o,item,r.net)
      } else if(o.x!==x||o.z!==z||o.dir!==(item.dir??0))this.place(o,item,r.net)
      if(hit&&!o.hit) {
        o.flash=t
        if(!o.sparks){o.sparks=this.mesh('scintille',burst);o.group.add(o.sparks)}
      }
      o.hit=!!hit
      if(o.sparks){
        const k=(t-o.flash)/.36
        o.sparks.visible=k>=0&&k<1
        if(o.sparks.visible) {
          const s=.26+k*1.46
          o.sparks.position.y=(o.pickup?.89:.36)+k*.86
          o.sparks.rotation.y=k*.45
          o.sparks.scale.set(s,1-k,s)
        }
      }
      const close=d2<this.detail*this.detail
      o.model.visible=close;if(o.model!==o.far)o.far.visible=!close;else o.model.visible=true
      if(o.gate){
        o.model.visible=true;
        o.group.scale.x=item.lane>0?-1:1;
        o.gate.rotation.y=(item.open||0)*1.31
      }
      const phase=t*3+o.phase
      if(o.pickup){
        // Moving traffic can cover a slice after the line was laid.
        // Don't lure the rider into its bumper. Keep the token in place
        // for riders who slow down and let the car clear.
        if((kind==='extra'||kind==='slice')&&!hit&&r.cars.some(c=>{
          const u=x-c.x,v=z-c.z
          return Math.abs(u*c.e.dx+v*c.e.dz)<c.length+1.6&&Math.abs(v*c.e.dx-u*c.e.dz)<c.width+.54
        })){o.model.visible=o.shadow.visible=false;continue}
        o.shadow.visible=close&&!hit
        if(hit) {
          o.model.visible=o.far.visible=false
          if(!o.sparks?.visible)continue
        }
        const token=close?o.model:o.far
        // A pickup close to the camera used to cover a whole crossing.
        // Lower it towards the asphalt as it passes under the rider.
        const distance=Math.sqrt(d2)
        const factor=.36+.64*Math.min(1,distance/17)
        token.scale.setScalar(factor)
        o.shadow.scale.setScalar(factor)
        token.position.y=(.95+.075*sin(phase))*factor
        o.glow.visible=distance>5
        const yaw=atan2(dx+cameraX,dz+cameraZ)
        token.rotation.set(-.108,yaw+sin(phase*.75)*.422,sin(phase)*.063,'YXZ')
        o.glow.scale.setScalar(1.025+.042*cos(phase*1.64))
        o.glow.rotation.z=-phase*.85
      }
      if(o.lamp)o.lamp.visible=sin(phase*3.84)>.05
      if(o.smoke) {
        const cloud=o.smoke
        cloud.position.set(.32+.111*sin(phase*.44),.839+.094*sin(phase),-1.42)
        cloud.scale.set(1+.108*cos(phase),.91+.117*cos(phase*.61),1)
        cloud.rotation.y=atan2(dx+cameraX,dz+cameraZ)+o.dir
      }
      o.frame=frame
    }
    for(const [id,o] of this.active)if(o.frame!==frame)this.retire(id,o)
  }
}
