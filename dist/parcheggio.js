import * as THREE from './three.module.js';

// Local +Z faces the player. Parts that move together share one mesh.
const pi=Math.PI, V=THREE.Vector3, e=(x=0,y=0,z=0)=>new THREE.Euler(x,y,z);
const ink=0x152436,white=0xfff4da;
const flat=new THREE.MeshLambertMaterial({vertexColors:true});
function batch(){
  const p=[],n=[],c=[],i=[];
  function add(g,color,x=0,y=0,z=0,rot) {
    if(rot) g.applyQuaternion(rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(rot));
    const off=p.length/3, a=g.attributes.position.array,b=g.attributes.normal.array,t=new THREE.Color(color);
    for(let k=0;k<a.length;k+=3) {
      p.push(a[k]+x,a[k+1]+y,a[k+2]+z);
      n.push(b[k],b[k+1],b[k+2]); c.push(t.r,t.g,t.b);
    }
    if(g.index) for(const j of g.index.array) i.push(off+j);
    else for(let j=0;j<a.length/3;j++) i.push(off+j);
    g.dispose();
  }
  function box(col,x,y,z,w,h,d,r) {add(new THREE.BoxGeometry(w,h,d),col,x,y,z,r)}
  function oval(col,x,y,z,w,h,d,r,m=8,l=4){
    add(new THREE.SphereGeometry(1,m,l).scale(w,h,d),col,x,y,z,r);
  }
  function rod(col,a,b,ra,rb=ra,m=7){
    const from=new V(...a),to=new V(...b),dir=to.clone().sub(from),len=dir.length();
    const q=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize());
    const mid=from.lerp(to,.5);
    add(new THREE.CylinderGeometry(rb,ra,len,m),col,mid.x,mid.y,mid.z,q);
  }
  // Loft rounded horizontal profiles [height, half width, half depth, z,
  // corner radius as fraction, lateral centre]. Counter-clockwise from +X to +Z.
  function skin(col,sections,steps=2){
    const points=[],indices=[],side=4*(steps+1);
    for(const [y,rx,rz,z,k=.4,x=0] of sections){
      for(let j=0;j<4;j++)for(let t=0;t<=steps;t++){
        const a=(j+t/steps)*pi*.5;
        points.push(x+rx*((j===0||j===3?1:-1)*(1-k)+k*Math.cos(a)),y,
          z+rz*((j<2?1:-1)*(1-k)+k*Math.sin(a)));
      }
    }
    let top=(sections.length-1)*side;
    for(let j=0;j<side;j++){
      const l=(j+1)%side;
      for(let a=0;a<top;a+=side) indices.push(a+j,a+side+j,a+l,a+l,a+side+j,a+side+l);
      if(j>0&&j+1<side) indices.push(0,j,l,top,top+l,top+j);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setIndex(indices);g.computeVertexNormals();add(g,col);
  }
  function panel(col,x,y,z,w,h,d,k=.2,b=.015,s=2){
    const u=w/2,v=d/2,lo=y-h/2,hi=y+h/2;
    b=Math.min(b,h*.33,w*.25,d*.25);
    skin(col,[[lo,u-b,v-b,z,k,x],[lo+b,u,v,z,k,x],[hi-b,u,v,z,k,x],[hi,u-b,v-b,z,k,x]],s);
  }
  function finish(material=flat){
    const g=new THREE.BufferGeometry();
    for(const [key,a] of [['position',p],['normal',n],['color',c]])g.setAttribute(key,new THREE.Float32BufferAttribute(a,3));
    g.setIndex(i);g.computeBoundingSphere();
    const mesh=new THREE.Mesh(g,material);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
  }
  return {add,box,oval,rod,skin,panel,finish};
}
const shadeMat=new THREE.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
function shade(rx,rz,z) {
  const p=[],c=[],i=[],m=16;
  for(const [f,a] of [[.035,.52],[.53,.39],[.82,.20],[1,0]]){
    const base=p.length/3;
    for(let j=0;j<m;j++){
      const t=2*pi*j/m;
      p.push(rx*f*Math.cos(t),.018,z+rz*f*Math.sin(t));c.push(.012,.008,.024,a);
      const k=base+j,l=base+(j+1)%m;
      if(base) i.push(k-m,l-m,k,k,l-m,l);else if(j>0&&j<m-1)i.push(0,l,k);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,4));g.setIndex(i);
  return new THREE.Mesh(g,shadeMat);
}

// Build only the attendants actually encountered. Geometries are shared
// across visits, with one active rig in the scene at any given time.
const cache=[];
function parts(id){
  const skin=0xd99165, light=0xeaa071, shadeSkin=0xad624c;
  const navy=0x22334d,denim=0x34537a,trim=0xffc417,reflective=0xeaffb0;
  const [jacket,shirt,beard]=[
    [0xff690d,0x24465f,0x4b3131],
    [0xcbd633,0x514257,0xaca8a0],
    [0xcb3b2b,0x293d39,skin]
  ][id];
  const b=batch(),h=batch(),pay=batch(),signal=batch();
  for(const a of [-1,1]){
    let z=a>0?-.046:.078,x=.157*a;
    b.panel(0xebe5ce,x,.025,z+.054,.157,.05,.302,.44,.012,1);
    b.skin(navy,[[.042,.078,.147,z+.054,.44,x],[.076,.074,.139,z+.054,.52,x],[.114,.07,.092,z+.009,.44,x],[.151,.064,.08,z,.5,x]]);
    b.box(white,x,.094,z+.14,.077,.014,.028,e(.45));
    b.box(white,x,.107,z+.112,.072,.014,.028,e(.45));
    b.box(0xd66f30,x+a*.066,.078,z+.036,.016,.029,.103,e(.101));
    b.skin(denim,[[.123,.077,.089,z,.67,x],[.16,.085,.091,z,.64,x],
      [.33,.075,.082,z+.011,.76,x*.96],[.44,.084,.093,z+.029,.72,x*.95],
      [.484,.086,.091,z+.038,.68,x*.955],[.655,.099,.103,z*.6,.71,x*.828],
      [.84,.109,.138,.009,.78,x*.641],[.901,.097,.122,.008,.68,x*.602]]);
    b.skin(0x476790,[[.127,.079,.092,z,.67,x],[.155,.086,.093,z,.64,x]],1);
    b.rod(0x264160,[x+.067*a,.212,z+.03],[x*.95+.084*a,.441,z+.042],.005,.006,5);
    b.box(0x3c5a80,x*.86,.652,z*.60+.114,.121,.122,.025,e(a*-.21,0,a*.05));
    b.box(navy,x*.86,.702,z*.60+.125,.125,.027,.02,e(a*-.22,0,a*.05));
  }
  b.skin(denim,[[.757,.16,.127,0,.72],[.865,.192,.16,0,.82],[.951,.177,.125,0,.69]]);
  // Shirt, vest, reflective strips and waist pouch.
  const torso=[[.87,.211,.157,.016,.62],[.972,.212,.166,.019,.66],
   [1.11,.206,.158,.017,.66],[1.257,.225,.149,.007,.76],
   [1.336,.24,.135,0,.84],[1.375,.211,.119,0,.84],[1.417,.102,.089,0,.89]];
  b.skin(jacket,torso,3);
  function section(y){
   const j=torso.findIndex(v=>v[0]>=y),a=torso[j-1],z=torso[j];
   return a.map((v,k)=>v+(z[k]-v)*(y-a[0])/(z[0]-a[0]));
  }
  function tape(y,margin){
   let [h,x,r,z,k]=section(y);return [h,x+margin,r+margin,z,k];
  }
  function ribbon(x,y,w,Z,col){
   const vertices=[],tri=[];
   for(let j=0;j<y.length;j++){
    const [h,rx,rz,z,k]=section(y[j]);
    for(const i of [-1,1]){
     const px=x[j]+i*w*.5,u=Math.max(0,Math.abs(px)/rx+k-1)/k;
     vertices.push(px,h,z+rz*(1-k+k*Math.sqrt(Math.max(0,1-u*u)))+Z);
    }
    const a=2*j;
    if(j)tri.push(a-2,a-1,a,a,a-1,a+1);
   }
   const g=new THREE.BufferGeometry();
   g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
   g.setIndex(tri);g.computeVertexNormals();b.add(g,col);
  }
  b.skin(0xd74210,[[.862,.211,.157,.016,.62],[.882,.213,.16,.015,.61]],2);
  for(const y of [1.029,1.14]){
   b.skin(trim,[tape(y-.028,.005),tape(y+.028,.005)],3);
   b.skin(reflective,[tape(y-.019,.008),tape(y+.019,.008)],3);
  }
  b.rod(0xaa3616,[0,.86,.179],[0,1.161,.184],.009,.009,5);
  b.rod(0xaa3616,[0,1.159,.184],[0,1.293,.153],.009,.009,5);
  b.box(0x465361,0,1.246,.174,.019,.032,.011,e(-.22));
  b.box(0xc0c7ca,0,1.232,.183,.013,.028,.007,e(-.22));
  for(let a of [-1,1]){
    const points=[.125,.132,.141,.144,.123,.105].map(x=>x*a);
    const levels=[1.161,1.257,1.336,1.375,1.397,1.409];
    ribbon(points,levels,.061,.003,trim);
    ribbon(points,levels,.047,.005,reflective);
    b.rod(0xe34911,[0,1.257,.163],[.103*a,1.416,.053],.017,.014,6);
  }
  b.rod(shirt,[0,1.235,.118],[0,1.397,.011],.049,.117,10);
  b.rod(0x14293b,[0,1.364,.008],[0,1.403,.014],.114,.09,10);
  b.rod(0x315670,[0,1.373,.008],[0,1.395,.015],.113,.103,10);
  b.oval(skin,0,1.425,.089,.073,.053,.052,e(.09),12,7);
  b.rod(skin,[0,1.383,.018],[0,1.485,.025],.075,.075,10);
  b.box(0xb6431b,.117,1.232,.163,.104,.081,.024,e(-.144,.269));
  b.box(0xff9a27,.121,1.259,.177,.107,.023,.013,e(-.144,.269));
  b.box(white,.123,1.218,.182,.047,.009,.005,e(-.144,.269));
  b.skin(ink,[[.877,.217,.16,.016,.64],[.935,.216,.166,.022,.63]],3);
  b.box(0xc3c6b7,-.132,.904,.161,.053,.04,.027,e(0,-.477));
  b.panel(ink,.04,.901,.196,.269,.145,.124,.42,.028);
  b.panel(navy,.04,.877,.24,.211,.102,.078,.35,.017,1);
  b.box(0x8eabb6,.04,.929,.269,.188,.009,.009);
  b.box(0xffc32b,-.027,.908,.283,.015,.038,.009,e(0,0,.17));
  b.box(0xed5c22,.099,.872,.28,.05,.016,.005);
  // Upper arms, rolled shirt cuffs. Elbows anchor the two gestures.
  for(const a of [-1,1]){
    const up=a===1, x=a*.209, dx=a*(up?.181:.104), dy=up?-.145:-.244, dz=up?.094:.076;
    const at=t=>[x+dx*t,1.312+dy*t,dz*t];
    b.oval(shirt,x,1.312,0,.091,.087,.102,null,9,5);
    b.rod(shirt,at(.03),at(.61),.093,.079,10);
    b.rod(0x335b70,at(.54),at(.67),.084,.081,9);
    b.rod(skin,at(.62),at(1),.065,.055,8);
    b.oval(skin,...at(1),.056,.059,.054);
  }
  // An upturned, half-open hand.
  pay.rod(skin,[0,0,0],[.052,.035,.23],.055,.039,9);
  pay.rod(ink,[.046,.028,.199],[.055,.033,.229],.045,.044,9);
  pay.box(0xc2c5bd,.049,.008,.212,.063,.029,.046);
  pay.rod(skin,[.054,.031,.216],[.067,.035,.269],.034,.041);
  pay.oval(light,.074,.041,.294,.065,.028,.07);
  for(let j=0;j<4;j++){
    const x=.031+j*.028,d=.397-Math.abs(j-1)*.014;
    pay.rod(light,[x,.04,.309],[x+.013,.062,d],.016,.013,6);
    pay.oval(light,x+.013,.062,d,.013,.013,.014,null,5,3);
  }
  pay.rod(light,[.032,.04,.261],[-.016,.093,.317],.022,.017,6);
  pay.oval(light,-.016,.093,.317,.017,.018,.018,null,5,3);
  // Raised hand with spread fingers.
  signal.rod(skin,[0,0,0],[.021,.239,.08],.054,.036,10);
  signal.oval(light,.026,.28,.085,.06,.076,.029,e(.055));
  for(let j=0;j<4;j++){
    const x=-.016+j*.026,y=.413-.014*Math.abs(j-1);
    signal.rod(light,[x,.311,.09],[x*1.49-.01,y,.1],.015,.012,6);
    signal.oval(light,x*1.49-.01,y,.1,.012,.013,.013,null,5,3);
  }
  signal.rod(light,[-.007,.267,.082],[-.068,.314,.11],.024,.016,7);
  signal.oval(light,-.068,.314,.11,.016,.017,.016,null,6,3);
  // Expressive head built around the neck joint.
  h.skin(beard,[[.016,.057,.073,.054,.78],[.046,.092,.098,.039,.82],[.122,.111,.115,.018,.85],[.194,.114,.122,.004,.92],[.252,.09,.093,.003,.91]],3);
  h.skin(skin,[[.069,.08,.094,.051,.77],[.103,.111,.111,.038,.86],[.148,.116,.116,.027,.93],[.229,.115,.122,.02,.95],[.251,.095,.102,.017,.89]],3);
  h.oval(shadeSkin,0,.116,.148,.029,.024,.021);
  h.oval(light,0,.123,.149,.027,.029,.025,null,9,5);
  if(id!==2)h.oval(beard,0,.078,.14,.067,.031,.014,null,10,5);
  h.oval(0x472121,0,.065,.151,.039,.014,.007);
  h.oval(0xffefd7,0,.067,.156,.033,.007,.004,e(0,0,.07));
  for(const a of [-1,1]){
    h.oval(skin,a*.114,.127,.013,.027,.04,.026);
    h.oval(shadeSkin,a*.124,.129,.026,.014,.026,.013);
    if(id!==2)h.oval(id===1?0x756e65:0x281d25,a*.028,.088,.148,.037,.012,.011,e(0,a*.136,a*-.178));
    h.oval(white,a*.05,.15,.13,.026,.022,.013,e(0,a*.26));
    h.oval(0x29212a,a*.049,.15,.14,.013,.017,.009);
    h.oval(0xfffcf4,a*.045,.157,.148,.004,.005,.003,null,5,3);
    h.oval(0x35252a,a*.052,.181+a*.006,.13,.035,.009,.011,e(0,a*.27,a*-.08));
  }
  if(id===1){
    // Receding silver hair, round glasses and a moustache.
    h.oval(skin,0,.213,.015,.118,.098,.119,null,12,6);
    h.oval(beard,0,.223,-.045,.128,.093,.092,null,10,5);
    h.rod(ink,[-.025,.155,.163],[.025,.155,.163],.005);
    for(const a of [-1,1]){
      h.oval(beard,a*.106,.213,.002,.024,.054,.059);
      const rim=new THREE.TorusGeometry(.035,.004,4,12);
      h.add(rim,ink,a*.054,.147,.152,e(0,a*.26));
      h.rod(ink,[a*.09,.15,.143],[a*.126,.157,.025],.004);
    }
  }else if(id===2){
    // Ribbed wool cap with a broad turned-up cuff.
    h.skin(0x263954,[[.193,.128,.14,.012,.98],[.277,.134,.142,.006,.96],
     [.344,.086,.084,-.014,.96],[.353,.016,.026,-.036,.93]],3);
    h.skin(0x345575,[[.195,.132,.146,.012,.95],[.249,.137,.15,.011,.95]],3);
    h.skin(0xf6c059,[[.213,.136,.149,.012,.95],[.227,.137,.15,.012,.95]],3);
    h.box(white,.047,.224,.151,.044,.032,.011,e(0,.27));
  }else{
    h.skin(navy,[[.204,.126,.129,.012,.92],[.228,.134,.145,.015,.89],
     [.274,.125,.132,.012,.91],[.315,.08,.093,.009,.94],[.328,.023,.031,.006,.93]],3);
    h.skin(0x23485c,[[.202,.127,.132,.012,.92],[.223,.136,.146,.016,.91]],3);
    h.oval(jacket,0,.214,.143,.134,.013,.105,e(.084),14,4);
    h.oval(0x294a60,0,.22,.141,.135,.014,.105,e(.084),14,4);
    h.oval(0xff7812,0,.258,.151,.035,.029,.006,e(.33));
    h.box(white,0,.26,.159,.044,.009,.007,e(.33));
    h.oval(navy,0,.331,.008,.017,.009,.017,null,6,3);
  }
  return [b.finish(),h.finish(),pay.finish(),signal.finish(),shade(.48,.353,.054)];
}
export function creaParcheggiatore(id=0){
 const group=new THREE.Group();
 group.userData.id=id;
 cache[id]??=parts(id);
 const [body,head,hand,arm,shadow]=cache[id].map(m=>m.clone());
 head.position.set(0,1.42,.022);
 hand.position.set(-.313,1.068,.076);arm.position.set(.39,1.167,.094);
 group.add(shadow,body,head,hand,arm);
 group.userData.animate=(time=0,called=null)=>{
  const t=time,phase=Math.sin(t*2.7),greet=Math.sin(t*4.75);
  head.rotation.set(-.132+.042*phase,.09*Math.sin(t*1.68),.044*Math.sin(t*1.8));
  hand.rotation.set(.038+phase*.28,.14+phase*.08,.067*Math.cos(t*2.7));
  arm.rotation.set(.058+greet*.085,.15,-.21+.335*greet);
  if(id===1){
   // A glance at the wrist, palm out, other hand low.
   const glance=Math.max(0,Math.sin(t*1.85));
   head.rotation.set(.08+.45*glance,-.3*glance,-.055);
   hand.rotation.set(-.3-.39*glance,.52,-1.34*glance);
   arm.rotation.set(1.38+phase*.14,.25,-.6);
  }else if(id===2){
   // Wave the rider into the space alongside the kerb.
   head.rotation.set(-.06,.22*phase,.12);
   hand.rotation.set(.79+.12*phase,-.49,-.41);
   arm.rotation.set(.39+.22*phase,.24,-1.36+.24*greet);
  }
  if(called!=null){
   const turn=Math.min(1,called*5);
   head.rotation.y+=.53*turn;
   hand.rotation.x-=.8*turn;
   arm.rotation.z+=turn*(1.12+.4*Math.sin(called*13))
  }
 };
 group.userData.animate();return group;
}
