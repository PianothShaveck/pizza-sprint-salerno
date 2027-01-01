import * as THREE from './three.module.js';

// All dimensions in metres. Forward is -Z. A batch produces a single mesh with
// vertex colours so that chrome, painted panels and decals share a draw call.
const pi=Math.PI, V=THREE.Vector3, e=(x=0,y=0,z=0)=>new THREE.Euler(x,y,z);
const chrom=0xd6e0e5, shine=0xfff8de, ink=0x18202d, tire=0x222534, rubber=0x343542;
const red=0xee3028, darkRed=0x9b1920, melon=0xff5940, amber=0xffac20;
// Coppa di Salerno: marine enamel, turquoise piping, ivory and gilt.
const salerno=[0x0b3970,0x061d42,0x24daca,0x103f72,0x16bfb8,0x082047,0xfff2d5,0xffc349];
const flat=new THREE.MeshLambertMaterial({vertexColors:true});
export function batch(){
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
  function oval(col,x,y,z,w,h,d,r,m=10,l=6){
    add(new THREE.SphereGeometry(1,m,l).scale(w,h,d),col,x,y,z,r);
  }
  function rod(col,a,b,ra,rb=ra,m=8){
    const from=new V(...a),to=new V(...b),dir=to.clone().sub(from),len=dir.length();
    const q=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize());
    const mid=from.lerp(to,.5);
    add(new THREE.CylinderGeometry(rb,ra,len,m),col,mid.x,mid.y,mid.z,q);
  }
  function torus(col,x,y,z,R,r,rot,M=16,N=6){
    add(new THREE.TorusGeometry(R,r,N,M),col,x,y,z,rot);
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
  // Optional fixed geometry lets the courier change equipment without
  // rebuilding the rider, or adding a draw call for every accessory.
  function geometry(fixed){
    const g=new THREE.BufferGeometry();
    for(const [key,a] of [['position',p],['normal',n],['color',c]]){
      const base=fixed?.attributes[key].array;
      if(!base){g.setAttribute(key,new THREE.Float32BufferAttribute(a,3));continue}
      const data=new Float32Array(base.length+a.length);
      data.set(base);data.set(a,base.length);
      g.setAttribute(key,new THREE.BufferAttribute(data,3));
    }
    if(fixed){
      const offset=fixed.attributes.position.count,base=fixed.index.array;
      const Index=offset+p.length/3<65535?Uint16Array:Uint32Array;
      const data=new Index(base.length+i.length);
      data.set(base);
      for(let j=0;j<i.length;j++)data[base.length+j]=offset+i[j];
      g.setIndex(new THREE.BufferAttribute(data,1));
    }else g.setIndex(i);
    g.computeBoundingSphere();
    return g;
  }
  function finish(material=flat){
    const g=geometry();
    const mesh=new THREE.Mesh(g,material);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
  }
  return {add,box,oval,rod,torus,skin,panel,geometry,finish};
}
const shadeMat=new THREE.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
export function shade(rx,rz,z) {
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

// The slice emblem is made from layered geometric shapes, with no texture load.
function badge(b,x,y,z,yaw,r,pitch=0){
  const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,yaw,0,'YXZ'));
  function pos(X,Y,Z){return new V(X*r,Y*r,Z*r).applyQuaternion(q).add(new V(x,y,z)).toArray()}
  function disc(col,X,Y,Z,R,m=18){b.rod(col,pos(X,Y,Z),pos(X,Y,Z+.012),R*r,R*r,m)}
  function face(col,v,Z) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(v.flatMap(([X,Y])=>pos(X,Y,Z)),3));
    const a=[];for(let j=1;j<v.length-1;j++)a.push(0,j,j+1);
    g.setIndex(a);g.computeVertexNormals();b.add(g,col);
  }
  disc(0x9d161e,0,0,0,1.05,32);disc(0xffefb8,0,0,.021,1,32);
  face(0x941b19,[[-.64,.52],[-.18,-.9],[.76,.25],[.42,.59],[-.13,.72]],.044);
  face(0xffb425,[[-.54,.46],[-.16,-.74],[.63,.24],[.34,.49],[-.1,.61]],.057);
  const pts=[[-.54,.46],[-.25,.51],[.08,.48],[.35,.39],[.61,.23]];
  for(let j=1;j<pts.length;j++){
    b.rod(0xe06816,pos(...pts[j-1],.062),pos(...pts[j],.062),r*.077,r*.077,7);
  }
  for(const [X,Y] of [[-.20,.16],[.19,.13],[-.1,-.28]])disc(0xd21a19,X,Y,.073,.142,11);
  for(const [X,Y] of [[-.03,-.05],[-.29,.35],[.37,.23]])disc(0x208048,X,Y,.085,.063,6);
}
const cross=e(0,pi/2,0);
function wheel(model,palette,champion,level){
  const b=batch();
  const [paint,,light]=palette;
  const spokes=[6,9,3,5,8,4][model];
  const rim=champion?salerno[7]:[0x575766,shine,light,0x80606b,shine,0x53ffed][model];
  const trim=champion?light:[chrom,0xffe5a1,light,0xecc089,0xffc362,0xff65d9][model];
  b.torus(tire,0,0,0,.19,.055,cross,22,8);
  if(level)for(const side of [-1,1]){
    b.torus([0,0xe9f9ee,0x68f7f0,0xffbd3f][level],side*.055,0,0,.186,.004+level*.002,cross,20,4)
  }
  if(model===3)for(let k=0;k<18;k++){
    const a=pi*k/9;
    b.box(rubber,0,.234*Math.cos(a),.234*Math.sin(a),.088,.014,.047,e(a,0,k%2?.06:-.06));
  }
  b.rod(rubber,[-.04,0,0],[.04,0,0],.164,.164,20);
  b.rod(model?paint:chrom,[-.044,0,0],[.044,0,0],.133,.133,16);
  b.rod(ink,[-.046,0,0],[.046,0,0],.115,.115,16);
  b.rod(0x7d8590,[-.064,0,0],[.064,0,0],.043);
  for(const s of [-1,1]){
    b.torus(rim,s*.05,0,0,.18,model===1?.021:model?.01:.005,cross,20,4);
    for(let k=0;k<spokes;k++){
      const t=2*k*pi/spokes;
      b.rod(trim,[s*.05,0,0],[s*.049,.126*Math.cos(t),.126*Math.sin(t)],.022,model===2||model===5?.031:.013,5);
    }
  }
  return b.geometry();
}

function pomodoro({b,tail,champion,colors:[red,darkRed,melon]}){
  b.panel(darkRed,0,.829,.691,.616,.057,.558,.2);
  b.panel(red,0,1.011,.691,.62,.374,.563,.19,.024,3);
  b.panel(champion?darkRed:0x981522,0,1.18,.691,.629,.028,.575,.20,.007);
  b.panel(melon,0,1.226,.691,.643,.076,.586,.18,.02,3);
  b.panel(0xffebc3,0,1.199,.691,.646,.012,.59,.19,.003,3);
  b.panel(red,0,1.25,.691,.623,.037,.571,.19,.015,3);
  for(const s of [-1,1]){
    b.panel(champion?darkRed:0x9d1821,s*.199,1.192,.984,.046,.077,.022);
    b.box(chrom,s*.199,1.188,.998,.039,.037,.009);
    b.box(shine,s*.208,.887,.976,.11,.027,.008);
    b.box(shine,s*.313,.89,.692,.008,.021,.35);
    b.box(0xffb323,s*.308,1.269,.706,.009,.007,.355);
    badge(b,s*.312,1.031,.699,s*pi/2,.117);
  }
  badge(b,0,1.004,.974,0,.151);
  badge(b,0,1.272,.696,0,.174,-pi/2);
  b.panel(ink,0,.536,.883,.259,.145,.05,.22);
  b.panel(chrom,0,.532,.911,.24,.125,.022,.22);
  tail.panel(0xffffff,0,.532,.927,.202,.095,.028,.35,.01);
  b.box(shine,0,.556,.943,.127,.011,.003);
  for(const s of [-1,1]){
    b.rod(ink,[s*.106,.566,.89],[s*.184,.566,.89],.015);
    b.oval(amber,s*.186,.566,.89,.044,.035,.038);
  }
}

// Flat enamel inlays and light lenses, viewed from the back (+Z).
// Both left and right versions use the same local winding.
function inlay(b,color,z,points){
  const vertices=points.flatMap(([x,y])=>[x,y,z]),indices=[];
  const [[x,y],[u,v],[p,q]]=points,flip=(u-x)*(q-y)<(v-y)*(p-x);
  for(let i=1;i<points.length-1;i++)indices.push(0,flip?i+1:i,flip?i:i+1);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setIndex(indices);g.computeVertexNormals();b.add(g,color);
}
// A widening enamel plate on the common rack, below the six different
// case emblems and above the brake light. The raised star facets share
// the body batch, including on the software renderer.
function cupPlate(b,count,champion){
  const [,navy,aqua,,,,,gold]=salerno;
  const half=.039*count+.018,y=.763;
  if(champion){
    b.panel(gold,0,.785,.691,.569,.045,.528,.23,.006);
    b.panel(aqua,0,.785,.691,.573,.018,.532,.23,.004);
  }
  b.panel(ink,0,y,.958,2*half,.114,.080,.22,.006);
  function enamel(color,z,w,h){
    const r=.015;
    inlay(b,color,z,[[-w,y-h+r],[-w+r,y-h],[w-r,y-h],[w,y-h+r],
      [w,y+h-r],[w-r,y+h],[-w+r,y+h],[-w,y+h-r]]);
  }
  enamel(gold,1,half,.055);
  enamel(navy,1.002,half-.007,.048);
  const points=[];
  for(let i=0;i<count;i++){
    const x=(i-(count-1)*.5)*.078;
    const tip=j=>{
      const a=pi*.5+j*pi/5,r=j%2?.017:.037;
      return [x+r*Math.cos(a),y-.003+r*Math.sin(a),1.005];
    };
    for(let j=0;j<10;j++)points.push(x,y-.003,1.010,...tip(j),...tip(j+1));
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  g.computeVertexNormals();b.add(g,0xffd04c);
}

// Embroidered sunset over the gulf. The patch follows the sloping back
// of the hood, leaving the helmet and the courier's logo unobstructed.
function sunset(b){
  const [,navy,aqua,,,,ivory,gold]=salerno;
  const y=1.301,z=.19;
  const point=(x,h,d)=>[x,y+h+.3*d,z-.3*h+d];
  for(const [color,r,d] of [[gold,.089,0],[navy,.078,.003]]){
    b.rod(color,point(0,0,d-.005),point(0,0,d),r,r,24);
  }
  const sun=[];
  for(let i=0;i<=12;i++)sun.push(...point(.045*Math.cos(i*pi/12),.008+.045*Math.sin(i*pi/12),.006));
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(sun,3));
  const triangles=[];
  for(let i=1;i<12;i++)triangles.push(0,i,i+1);
  g.setIndex(triangles);g.computeVertexNormals();b.add(g,gold);
  for(const [color,w,h] of [[ivory,.057,-.014],[aqua,.042,-.041]]){
    const crest=t=>point(w*t,h+.008*Math.sin(pi*t),.007);
    for(let i=-3;i<3;i++)b.rod(color,crest(i/3),crest((i+1)/3),.009,.009,5);
  }
}
function lens(b,color,x,y,z,r,depth=.009,m=16){
  b.rod(color,[x,y,z-depth],[x,y,z],r,r,m);
}

// Limone. Cream whitewalls, a rounded luggage pod and a citrus medallion.
function limone({b,tail,champion,colors:[paint,dark,light]}){
  const cream=0xfff0cc,leaf=0x187842,peel=0xff9f09;
  b.skin(paint,[[.796,.231,.229,.683,.69],[.824,.28,.261,.683,.75],
    [.908,.329,.297,.683,.77],[1.048,.33,.298,.683,.76],
    [1.124,.303,.276,.683,.75]],4);
  b.panel(cream,0,1.128,.683,.636,.064,.576,.74,.015,4);
  b.skin(light,[[1.15,.307,.277,.683,.73],[1.197,.271,.25,.683,.79],
    [1.217,.217,.207,.683,.84]],4);
  badge(b,0,1.219,.679,0,.137,-pi/2);
  // A chrome grab rail follows the flat underside of the pod.
  for(const s of [-1,1]){
    const rail=[[.268,.885,.514],[.321,.884,.598],[.321,.884,.762],
      [.295,.872,.855],[.245,.864,.912],[.146,.85,.945]];
    for(let i=1;i<rail.length;i++){
      const [x,y,z]=rail[i-1],[u,v,w]=rail[i];
      b.rod(chrom,[s*x,y,z],[s*u,v,w],.016,.016,6);
    }
    b.oval(cream,s*.321,1.006,.682,.026,.034,.151,e(.066),10,5);
    b.oval(cream,s*.248,.485,.512,.073,.118,.275,e(-.08),12,7);
    b.oval(light,s*.306,.485,.512,.021,.063,.133,e(-.08),9,5);
    b.rod(chrom,[s*.077,.545,.891],[s*.163,.572,.905],.014);
    lens(b,chrom,s*.172,.575,.925,.046,.039);
    lens(b,amber,s*.172,.575,.937,.035,.015);
  }
  lens(b,dark,0,.975,.989,.137,.055,28);
  lens(b,cream,0,.975,.997,.125,.012,28);
  for(let i=0;i<7;i++){
    const wedge=[];
    for(const a of [-.36,-.18,0,.18,.36]){
      const t=2*pi*i/7+a;
      wedge.push([.103*Math.cos(t),.975+.103*Math.sin(t)]);
    }
    const a=2*pi*i/7;
    wedge.push([.02*Math.cos(a),.975+.02*Math.sin(a)]);
    inlay(b,i%2?peel:champion?0xffd84a:paint,1,wedge);
  }
  b.oval(leaf,.067,1.119,.999,.073,.032,.011,e(0,0,.36),10,5);
  b.oval(0x74b44b,-.033,1.119,1,.05,.023,.009,e(0,0,-.55),9,4);
  lens(b,ink,0,.545,.905,.093,.047,20);
  lens(b,chrom,0,.545,.917,.086,.016,20);
  lens(tail,shine,0,.545,.936,.072,.022,20);
  b.oval(shine,-.024,.572,.937,.027,.009,.004,e(0,0,.32),8,4);
}

// Golfo. Low racing case, twin exhausts, raised hydrofoil and a sail.
function golfo({b,tail,colors:[paint,dark,light]}){
  const wake=0x5af2ed;
  b.skin(dark,[[.799,.242,.232,.691,.25],[.85,.30,.264,.703,.29],
    [.934,.332,.285,.697,.23],[1.07,.341,.285,.697,.19]],2);
  b.skin(paint,[[.866,.309,.271,.702,.23],[.912,.338,.288,.697,.22],
    [1.075,.343,.288,.697,.19]],2);
  b.panel(wake,0,1.075,.697,.698,.025,.59,.22,.006);
  b.skin(light,[[1.083,.346,.292,.697,.22],[1.118,.301,.256,.691,.19]],2);
  badge(b,0,1.12,.583,0,.115,-pi/2);
  for(const s of [-1,1]){
    b.rod(ink,[s*.208,1.101,.803],[s*.254,1.223,.935],.024,.019,6);
    b.box(dark,s*.382,1.236,.947,.031,.107,.194,e(-.21,0,-s*.2));
    b.box(wake,s*.403,1.251,.947,.009,.021,.185,e(-.21,0,-s*.2));
    for(let i=0;i<2;i++){
      const x=.119+i*.087;
      inlay(b,i?wake:shine,.989,[[s*x,.891],[s*(x+.061),.891],
        [s*(x+.139),1.051],[s*(x+.078),1.051]]);
    }
    b.box(shine,s*.343,.985,.633,.011,.05,.241,e(-.32));
    b.box(wake,s*.346,.925,.619,.01,.024,.225,e(-.32));
    b.skin(light,[[.382,.046,.187,.546,.27,s*.255],[.481,.078,.297,.544,.22,s*.255],
      [.639,.045,.247,.626,.2,s*.232]],1);
    for(let i=0;i<2;i++){
      const z=.41+.099*i;
      b.rod(i?wake:shine,[s*.324,.433,z],[s*.338,.481,z+.046],.016,.016,5);
      b.rod(i?wake:shine,[s*.338,.481,z+.046],[s*.32,.553,z+.114],.016,.016,5);
    }
    b.rod(dark,[s*.166,.223,.48],[s*.17,.239,.897],.057,.069,8);
    b.rod(chrom,[s*.17,.239,.888],[s*.17,.244,.922],.07,.061,8);
    lens(b,ink,s*.17,.244,.926,.048,.009,8);
    b.rod(dark,[s*.021,.51,.867],[s*.185,.595,.871],.041,.034,6);
    const blade=[[.011,.51],[.227,.646],[.204,.54],[.034,.461]];
    inlay(b,ink,.91,blade.map(([x,y])=>[x*s,y]));
    inlay(tail,shine,.915,[[s*.023,.512],[s*.208,.621],[s*.192,.561],[s*.036,.477]]);
    b.box(amber,s*.208,.533,.883,.046,.023,.04,e(0,0,s*.38));
  }
  b.box(dark,0,1.218,.948,.769,.038,.171,e(-.14));
  b.box(wake,0,1.225,1.034,.747,.017,.007);
  inlay(b,shine,.99,[[-.092,.942],[-.007,1.057],[-.007,.942]]);
  inlay(b,wake,.991,[[.007,.942],[.007,1.034],[.073,.942]]);
  inlay(b,shine,.992,[[-.108,.932],[.105,.932],[.07,.903],[-.068,.903]]);
  b.rod(dark,[0,.502,.872],[0,.541,.899],.053);
}

// Granata. Strapped panniers sit inside the mirrors' width. The case
// carries a crenellated tower inspired by the fort above the city.
function granata({b,tail,champion,colors:[paint,dark,light]}){
  const brass=0xf9bd57,canvas=champion?dark:0x5c2434,leather=champion?ink:0x352333;
  b.panel(ink,0,.836,.687,.64,.084,.583,.17);
  b.panel(paint,0,1.055,.687,.615,.399,.563,.11);
  b.panel(leather,0,1.231,.687,.636,.035,.583,.12);
  b.panel(light,0,1.278,.687,.644,.081,.594,.13);
  b.panel(dark,0,1.32,.687,.564,.033,.516,.12);
  badge(b,0,1.34,.687,0,.139,-pi/2);
  for(const s of [-1,1]){
    b.box(leather,s*.211,1.065,.977,.054,.507,.035);
    b.box(leather,s*.211,1.339,.687,.054,.022,.595);
    b.box(brass,s*.211,1.196,.997,.081,.078,.016);
    b.box(dark,s*.211,1.196,1.008,.051,.041,.009);
    b.box(ink,s*.296,1.047,.925,.055,.322,.111);
    for(const y of [.879,1.247]){
      b.panel(rubber,s*.286,y,.937,.085,.095,.105,.17);
      lens(b,chrom,s*.286,y,.996,.013,.012,7);
    }
    b.box(shine,s*.316,1.058,.624,.02,.111,.307);
    b.box(brass,s*.322,1.058,.624,.013,.04,.31);
    // Folded leather flaps, reinforcing straps and reflective tabs.
    b.panel(canvas,s*.319,.542,.607,.18,.344,.521,.31,.021);
    b.panel(ink,s*.319,.414,.607,.189,.07,.53,.27);
    b.panel(leather,s*.319,.703,.607,.203,.099,.548,.31,.021);
    b.panel(paint,s*.319,.648,.864,.166,.101,.049,.18);
    b.box(brass,s*.319,.612,.894,.071,.047,.015);
    b.box(shine,s*.319,.481,.868,.126,.024,.016);
    for(const z of [.478,.736]){
      b.box(leather,s*.409,.566,z,.021,.276,.055);
      b.box(brass,s*.423,.578,z,.012,.043,.066);
    }
    b.box(ink,s*.157,.545,.877,.132,.093,.07);
    b.box(amber,s*.166,.545,.917,.076,.048,.024);
  }
  b.panel(ink,0,.55,.909,.227,.162,.065,.17);
  for(let i=0;i<3;i++)tail.box(shine,0,.502+i*.048,.945,.186,.031,.023);
  inlay(b,brass,.975,[[-.138,1.192],[.138,1.192],[.127,.959],[0,.881],[-.127,.959]]);
  inlay(b,dark,.978,[[-.119,1.172],[.119,1.172],[.11,.972],[0,.905],[-.11,.972]]);
  b.box(shine,0,1.037,.982,.142,.118,.008);
  b.box(shine,0,1.095,.985,.171,.029,.009);
  for(const x of [-.066,0,.066])b.box(shine,x,1.121,.986,.039,.037,.008);
  b.box(dark,0,1.002,.99,.043,.053,.006);
  lens(b,dark,0,1.025,.994,.022,.006,8);
}

function tile(b,x,y,z,r,petals,heart){
  const points=[[1,0],[0,1],[-1,0],[0,-1]];
  for(const [u,v] of points){
    const lobe=[[.04,0],[.48,.29],[.96,0],[.48,-.29]];
    inlay(b,petals,z,lobe.map(([a,c])=>[x+(u*a-v*c)*r,y+(v*a+u*c)*r]));
  }
  lens(b,heart,x,y,z+.004,r*.225,.006,8);
}

// Maiolica. Tin-glazed ivory, hand-set blue flowers, ochre edging
// and two arched chrome handles, as in a picnic basket.
function maiolica({b,tail,champion,colors:[paint,dark,light]}){
  const ivory=0xfff3d9,cobalt=0x164489,ochre=0xffad29;
  b.panel(dark,0,.85,.69,.635,.10,.553,.25);
  b.panel(paint,0,1.014,.69,.636,.339,.556,.22);
  b.panel(ochre,0,1.183,.69,.655,.029,.579,.22);
  b.skin(ivory,[[1.192,.326,.288,.69,.21],[1.226,.306,.258,.69,.29],
    [1.268,.253,.225,.69,.52],[1.278,.194,.198,.69,.65]],4);
  badge(b,0,1.281,.69,0,.116,-pi/2);
  b.box(ivory,0,1.014,.972,.547,.286,.018);
  for(let row=0;row<2;row++)for(let col=0;col<4;col++){
    const x=(col-1.5)*.136,y=.944+row*.14;
    tile(b,x,y,.986,.069,(row+col)%2?cobalt:champion?light:paint,ochre);
    if(!row&&col<3)b.box(ochre,x+.068,1.015,.989,.028,.028,.006,e(0,0,pi/4));
  }
  for(const s of [-1,1]){
    const grip=[[.226,1.21,.523],[.373,1.358,.572],[.373,1.358,.812],[.226,1.21,.86]];
    for(let i=1;i<grip.length;i++){
      const p=grip[i-1],q=grip[i];
      b.rod(i===2?ochre:chrom,[s*p[0],p[1],p[2]],[s*q[0],q[1],q[2]],i===2?.023:.015);
    }
    b.box(ivory,s*.319,1.015,.69,.009,.265,.396);
    for(const z of [.556,.69,.824]){
      b.box(cobalt,s*.327,1.015,z,.011,.087,.087,e(pi*.25));
      b.box(ochre,s*.333,1.015,z,.008,.038,.038,e(pi*.25));
    }
    b.oval(ivory,s*.246,.492,.485,.067,.117,.274,e(-.08),12,7);
    for(let i=0;i<3;i++){
      const x=.301+.012*(i===1);
      b.box(paint,s*x,.495,.344+i*.142,.014,.078,.078,e(pi*.25));
    }
    b.rod(chrom,[0,.553,.876],[s*.188,.553,.892],.026);
    lens(b,chrom,s*.092,.554,.923,.082,.059,20);
    lens(b,ochre,s*.092,.554,.932,.072,.013,20);
    lens(tail,shine,s*.092,.554,.946,.056,.021,20);
    lens(b,amber,s*.196,.554,.911,.037,.047,12);
  }
}

function star(b,color,x,y,z,r){
  for(let i=0;i<8;i++){
    const t=i*pi/4,c=Math.cos(t),s=Math.sin(t),a=i%2?.68:1;
    inlay(b,color,z,[[0,0],[.23,.20],[a,0],[.23,-.20]].map(([u,v])=>[x+r*(u*c-v*s),y+r*(u*s+v*c)]));
  }
}

// Luci d'Artista. The illuminated arches and star belong to a single
// unlit mesh so that their cyan and magenta survive the sunset lighting.
function luci(kit){
  const {b,tail,colors:[paint,dark,light]}=kit;
  const aqua=0x54fdf2,pink=kit.champion?salerno[7]:0xff62cd,bulbs=kit.bulbs=batch();
  b.skin(dark,[[.795,.232,.238,.681,.18],[.89,.322,.282,.689,.19],
    [1.046,.367,.284,.689,.27],[1.186,.331,.282,.689,.26],
    [1.249,.243,.229,.69,.21]],1);
  b.panel(paint,0,1.255,.69,.491,.036,.469,.18,.009,1);
  badge(b,0,1.276,.689,0,.128,-pi/2);
  const corners=[[-.237,.831],[-.32,1.044],[-.282,1.168],[-.205,1.225],
    [.205,1.225],[.282,1.168],[.32,1.044],[.237,.831],[-.237,.831]];
  for(let j=1;j<corners.length;j++){
    const p=corners[j-1],q=corners[j],color=j<4||j===7?pink:aqua;
    b.rod(paint,[...p,.964],[...q,.964],.029,.029,6);
    bulbs.rod(color,[...p,.993],[...q,.993],.01,.01,6);
  }
  for(const s of [-1,1]){
    b.skin(paint,[[.887,.022,.154,.723,.2,s*.316],[1.052,.049,.181,.722,.21,s*.359],
      [1.274,.017,.108,.744,.18,s*.343]],1);
    bulbs.rod(aqua,[s*.378,1.048,.901],[s*.344,1.267,.863],.015,.009,5);
    bulbs.rod(pink,[s*.402,1.053,.583],[s*.397,1.053,.895],.013,.013,5);
    b.oval(dark,s*.242,.499,.544,.084,.141,.327,e(-.08),12,7);
    bulbs.rod(aqua,[s*.308,.486,.36],[s*.328,.499,.535],.012);
    bulbs.rod(pink,[s*.328,.499,.535],[s*.32,.512,.67],.012);
    bulbs.rod(pink,[s*.32,.512,.67],[s*.293,.534,.785],.012);
    star(bulbs,pink,s*.197,1.066,.993,.05);
    star(bulbs,aqua,s*.139,.933,.992,.036);
    b.rod(ink,[s*.12,.555,.868],[s*.198,.555,.896],.028);
    lens(bulbs,pink,s*.192,.555,.928,.031,.041,8);
  }
  star(bulbs,aqua,0,1.029,.991,.161);
  lens(bulbs,shine,0,1.029,.998,.038,.009,8);
  b.panel(ink,0,.554,.91,.318,.138,.059,.71);
  for(const [y,w] of [[.579,.262],[.529,.177]])tail.box(shine,0,y,.946,w,.032,.018);
}

function helmetDetails({h,champion,colors:[paint,dark,light,,,,,gold]},model){
  // Racing stripes track the dome from the visor over the crown to the nape.
  const track=[[.257,-.208],[.311,-.183],[.349,-.144],[.375,-.094],[.386,-.04],
    [.386,.019],[.375,.076],[.35,.126],[.311,.156],[.264,.178],[.212,.191],[.055,.189]];
  const stripes=[
    [[-.031,.013,shine],[.031,.013,shine],[0,.04,paint]],
    [[0,.057,0x236e48]],
    [[-.039,.043,shine],[.039,.043,shine],[0,.024,paint]],
    [[-.056,.016,gold],[.056,.016,gold],[0,.079,paint]],
    [],
    [[0,.078,dark]]
  ];
  const crest=champion?[[-.057,.018,gold],[-.028,.04,paint],[0,.016,light],
    [.028,.04,paint],[.057,.018,gold]]:stripes[model];
  for(const [x,w,color] of crest){
    const points=[],indices=[],steps=Math.ceil(w/.018);
    for(const [y,z] of track){
      for(let j=0;j<=steps;j++){
        const X=x+w*(j/steps-.5),k=points.length/3,prev=k-steps-1;
        points.push(X,y+.0015-Math.max(0,y-.228)*X*X*15,z*(1.015-X*X*14));
        if(j&&prev>0)indices.push(prev-1,k-1,prev,prev,k-1,k);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setIndex(indices);g.computeVertexNormals();h.add(g,color);
  }
  function band(color,y,r){
    for(let i=-6;i<6;i++){
      const point=a=>[.185*Math.sin(a),y,.184*Math.cos(a)-.002];
      h.rod(color,point(pi*i/12),point(pi*(i+1)/12),r,r,6);
    }
  }
  if(model===0){
    h.oval(ink,0,.103,.19,.071,.024,.008);
    h.box(0xffe6af,0,.103,.199,.085,.011,.004);
    for(const s of [-1,1])h.box(gold,s*.102,.083,.156,.027,.021,.009,e(0,s*.60));
  }else if(model===1){
    band(0x5f3928,.124,.026);
    h.box(0xffc362,0,.124,.207,.083,.063,.012);
    h.box(0x7d4927,0,.124,.217,.056,.039,.011);
    h.oval(0x267740,.036,.392,.014,.078,.023,.047,e(.2,0,.37),10,5);
    h.oval(0x69ac39,-.044,.387,.019,.058,.02,.034,e(.3,0,-.17),9,5);
    for(const s of [-1,1])h.rod(0x5f3928,[s*.17,.124,.017],[s*.192,.144,-.055],.026);
  }else if(model===2){
    h.skin(dark,[[.20,.12,.051,.157,.34],[.23,.155,.052,.171,.29],
      [.247,.146,.039,.156,.29]],1);
    h.box(light,0,.227,.221,.267,.015,.013);
    for(const s of [-1,1]){
      h.rod(ink,[s*.023,.118,.189],[s*.119,.144,.146],.017,.012,6);
      h.rod(paint,[s*.122,.241,.124],[s*.156,.224,.205],.029,.021,5);
    }
  }else if(model===3){
    band(paint,.129,.033);
    band(0xffc35e,.129,.012);
    h.panel(ink,0,.123,.202,.152,.069,.032,.17);
    for(let j=0;j<3;j++)h.box(0xf7ba66,0,.105+j*.018,.221,.11,.008,.006);
    for(const s of [-1,1]){
      h.rod(paint,[s*.15,.137,-.017],[s*.206,.137,-.017],.073,.071,10);
      h.rod(0xe4b263,[s*.206,.137,-.017],[s*.216,.137,-.017],.036,.034,8);
    }
  }else if(model===4){
    band(dark,.174,.022);
    lens(h,0x194484,0,.188,.207,.105,.054,20);
    lens(h,shine,0,.188,.213,.093,.017,20);
    tile(h,0,.188,.218,.088,paint,0xffad29);
    for(const s of [-1,1]){
      h.box(shine,s*.138,.175,.132,.047,.048,.014,e(0,s*.81,pi/4));
      h.box(paint,s*.143,.175,.138,.025,.025,.014,e(0,s*.81,pi/4));
    }
  }else{
    band(paint,.17,.029);
    lens(h,dark,0,.192,.212,.114,.065,8);
    star(h,champion?gold:0xff72db,0,.192,.217,.095);
    lens(h,shine,0,.192,.221,.022,.006,8);
    for(const s of [-1,1]){
      h.rod(dark,[s*.158,.164,0],[s*.212,.164,0],.083,.067,8);
      h.rod(champion?gold:0xff6ed6,[s*.213,.164,0],[s*.226,.164,0],.048,.047,8);
      h.rod(paint,[s*.203,.165,.044],[s*.183,.255,.142],.028,.013,5);
    }
  }
}

// These parts pivot with the wheel. The lower cover follows the rake
// of the steering tube and stays clear of the front mudguard.
function fairing({champion,colors:[paint,dark,light]},model){
  const f=batch(),round=model!==2&&model!==5;
  const panel=[paint,0xffedc0,dark,0x353142,shine,dark][model];
  f.skin(panel,[[.549,.055,.07,.07,.74],[.607,.086,.085,.08,.61],
    [.815,.096,.092,.13,.61],[.906,.072,.077,.148,.71]],2);
  if(model===4){
    for(let i=0;i<3;i++)f.box(i===1?paint:0x155bbc,0,.634+.076*i,-.003+.016*i,.049,.049,.017,e(0,0,pi/4));
  }else if(model===2||model===5){
    for(const s of [-1,1]){
      f.rod(model===2?light:0x58ffef,[s*.027,.61,-.006],[s*.078,.806,.026],.013,.018,6);
      f.rod(model===2?shine:champion?salerno[7]:0xff68da,[s*.014,.647,-.008],[s*.043,.774,.016],.009,.008,5);
    }
  }else{
    for(let i=0;i<4;i++){
      f.box(model===1?dark:chrom,0,.635+.041*i,-.003+.008*i,.103,.015,.017);
    }
  }
  if(round){
    f.oval(paint,0,1.007,.161,.136,.099,.136,null,14,9);
    f.rod(model===4?0xffbe50:chrom,[0,1.016,.083],[0,1.016,.002],.095,.097,20);
    f.rod(shine,[0,1.016,.005],[0,1.016,-.009],.084,.078,20);
    f.oval(0xfffbdb,0,1.017,-.008,.076,.076,.016);
  }
  if(model===1){
    f.oval(0x2d6774,0,1.113,.155,.174,.116,.032,e(.22),14,7);
    f.oval(0x73c3d2,0,1.145,.162,.151,.078,.035,e(.22),14,6);
    for(const s of [-1,1])f.rod(chrom,[s*.146,1.02,.181],[s*.127,1.193,.148],.009);
  }
  if(model===3){
    f.panel(ink,0,1.139,.143,.327,.236,.07,.24);
    f.panel(0x456578,0,1.201,.136,.311,.09,.07,.21);
    for(const s of [-1,1]){
      f.panel(ink,s*.156,.974,.09,.114,.093,.132,.21);
      f.box(0xffcf59,s*.156,.974,.018,.079,.053,.02);
      f.rod(rubber,[s*.094,.917,.012],[s*.094,1.109,.012],.012);
    }
    for(const y of [.975,1.016,1.057])f.rod(ink,[-.096,y,-.021],[.096,y,-.021],.009);
  }
  if(!round){
    f.skin(paint,[[.896,.096,.067,.117,.4],[.974,.198,.104,.104,.26],
      [1.052,.216,.114,.112,.29],[1.091,.161,.083,.123,.23]],1);
    f.skin(0x193752,[[1.071,.164,.035,.092,.31],[1.158,.155,.023,.139,.29],
      [1.215,.096,.012,.166,.41]],2);
    for(const s of [-1,1]){
      const a=s*(model===2?.29:.09);
      f.box(ink,s*.102,1.007,-.001,.176,.071,.031,e(0,0,a));
      f.box(model===2?shine:0x62fff6,s*.102,1.007,-.019,.151,.04,.013,e(0,0,a));
      f.box(model===2?light:champion?salerno[7]:0xff6eda,s*.103,1.05,-.012,.158,.012,.012,e(0,0,a));
      f.box(dark,s*.212,1.014,.09,.049,.091,.149,e(0,0,-s*.2));
    }
  }
  return f;
}

// Fit the same hardware to any body kit. Integrate the parts into the
// existing buffers, including the auxiliary brake lights.
function hardware({b,tail},[engine,regen,tyres,shell],reserve){
  const alloy=reserve===.5?0xffbe30:reserve?0x57f9eb:0xc2d0d5
  for(const s of [-1,1]){
    if(engine){
      const x=s*.175
      b.rod(ink,[x,.224,.53],[x,.232,.914],.073,.076,10)
      b.rod(alloy,[x,.233,.903],[x,.237,.95],.077,.079,10)
      b.rod(0x162235,[x,.237,.951],[x,.237,.956],.053,.052,10)
      for(let j=0;j<engine;j++)b.rod(0x4fc2c9,[x,.23,.875-j*.048],[x,.23,.888-j*.048],.077,.077,10)
    }
    if(regen){
      b.panel(ink,s*.203,.455,.872,.161,.072,.062,.36)
      for(let j=0;j<regen;j++){
        const x=s*(.157+j*.046)
        b.box(0x911637,x,.456,.907,.027,.049,.015)
        tail.box(0xff3527,x,.456,.918,.029,.052,.014)
      }
    }
    if(shell){
      const x=s*.341
      b.rod(ink,[s*.204,.73,.604],[x,.805,.63],.021,.02,6)
      b.rod(alloy,[x,.804,.63],[x,.804,.986],.022,.022,6)
      b.rod(alloy,[x,.804,.986],[s*.238,.803,1.017],.023,.022,6)
      b.rod(ink,[s*.238,.803,1.017],[s*.205,.737,.871],.02,.022,6)
      for(let j=0;j<shell;j++)b.box(0xffab30,x,.806,.928-.072*j,.049,.049,.035)
    }
    if(reserve){
      b.rod(ink,[s*.275,.49,.49],[s*.31,.515,.698],.032,.037,6)
      b.rod(alloy,[s*.311,.515,.701],[s*.286,.536,.831],.036,.025,6)
    }
  }
}

function pennant(b,id){
  const pole=0x33394d
  b.rod(pole,[-.21,.789,.862],[-.377,.871,.871],.018)
  b.rod(chrom,[-.377,.871,.871],[-.405,1.595,.914],.009,.006,6)
  b.oval(0xffcb38,-.405,1.59,.914,.017,.017,.017,null,6,4)
  // Two bends in the cloth catch the sun at different angles. Paint
  // both faces so the emblem survives a full orbit in the workshop.
  const themes=[
   null,[0x141d2e,0xfff4de],[0x00a270,0xfff5eb,0xe83939],
   [0x114489,0x20dddb,0xffffff],[0x911439,0xffc745,0xffffff],
   [0x11345f,0xf84a39,0xffca4e]
  ]
  const palette=themes[id]
  if(!palette)return
  let x=-.405,z=.914
  const w=.041,h=.039
  for(let i=0;i<6;i++){
   const yaw=i<2?.53:i<4?-.24:.27
   const dx=Math.cos(yaw)*w,dz=Math.sin(yaw)*w
   for(let j=0;j<4;j++){
    const c=id===1?(i+j)%2:id===2?i>>1:id===3?(j>1?1:j===1&&i>1&&i<5?2:0):
     id===4?(i===2||j===1?1:0):j===3?1:(i===2||i===3)&&(j===1||j===2)?2:0
    b.box(palette[c],x-dx/2,1.553-h*j-.009*i,z+dz/2,w+.002,h+.002,.008,e(0,yaw,-.18))
   }
   x-=dx;z+=dz
  }
}
function equipment(model,colors,count,champion,parts,reserve,flag){
  const kit={b:batch(),tail:batch(),h:batch(),colors,champion};
  const design=[pomodoro,limone,golfo,granata,maiolica,luci][model];
  if(colors.length>=11)kit.colors=colors.slice(8)
  design(kit);
  kit.colors=colors
  if(flag)pennant(kit.b,flag)
  hardware(kit,parts,reserve);
  if(count)cupPlate(kit.b,count,champion);
  if(champion)sunset(kit.b);
  helmetDetails(kit,model);
  return kit;
}

export function creaScooter(){
  const group=new THREE.Group(), fork=new THREE.Group(), b=batch(), f=batch();
  const rear=new THREE.Mesh(new THREE.BufferGeometry(),flat);
  rear.castShadow=rear.receiveShadow=true;
  const front=rear.clone();
  rear.position.set(0,.245,.643);front.position.set(0,.245,0);fork.position.z=-.66;
  // Underbody, cradle, sweeping pressed steel leg shield and floor.
  b.panel(ink,0,.207,.04,.45,.085,1.05,.40);
  b.panel(red,0,.259,.022,.498,.063,.94,.33);
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)b.box(rubber,s*(.092+.048*j),.293,-.115,.023,.013,.454);
    b.box(chrom,s*.242,.24,-.042,.016,.02,.635);
  }
  b.skin(red,[[.228,.189,.089,-.354],[.28,.234,.104,-.372],[.42,.249,.082,-.461],
     [.695,.232,.078,-.503],[.842,.211,.075,-.503],[.896,.168,.061,-.491],[.908,.126,.041,-.486]],4);
  b.skin(darkRed,[[.427,.161,.049,-.404],[.691,.18,.065,-.443],[.735,.168,.064,-.443]],2);
  b.panel(chrom,0,.672,-.369,.062,.025,.009);
  for(const s of [-1,1]){
    b.rod(chrom,[.244*s,.415,-.46],[.221*s,.82,-.50],.009);
    b.oval(amber,.192*s,.731,-.555,.021,.073,.014,e(0,0,-.08*s));
  }
  b.rod(red,[0,.416,-.538],[0,.961,-.49],.076,.061);
  // Rear cowling, two painted side pods, seat with contrast piping.
  b.skin(red,[[.269,.17,.34,.422],[.341,.208,.422,.452],[.505,.245,.439,.46],
   [.645,.242,.4,.455],[.711,.199,.351,.422],[.728,.18,.315,.412]],4);
  b.panel(ink,0,.299,.849,.182,.239,.045,.36);
  for(const s of [-1,1]){
    b.oval(red,.195*s,.482,.499,.102,.179,.374,e(-.08),16,9);
    b.oval(melon,.289*s,.532,.486,.009,.011,.106);
    for(let j=0;j<3;j++){
      const z=.397+.063*j;
      b.rod(0x901820,[s*(.293-.003*(2-j)),.461,z],[s*(.294-.004*(2-j)),.505,z+.019],.009);
    }
    const band=[[.25,.236],[.273,.334],[.289,.438],[.289,.55],[.277,.663],[.256,.754]];
    for(let j=1;j<band.length;j++){
      b.rod(chrom,[s*band[j-1][0],.426,band[j-1][1]],[s*band[j][0],.426,band[j][1]],.009,.009,6);
    }
    b.rod(0x777e89,[s*.119,.248,.635],[s*.119,.315,.322],.056);
    b.rod(chrom,[s*.147,.699,.45],[s*.222,.758,.863],.016);
    b.rod(chrom,[s*.207,.757,.855],[s*.207,.544,.75],.013);
    b.rod(ink,[s*.18,.635,.675],[s*.18,.781,.726],.031);
  }
  b.rod(ink,[.161,.21,.391],[.166,.212,.85],.053,.066);
  b.rod(chrom,[.161,.221,.505],[.164,.22,.80],.064,.068);
  b.rod(rubber,[.165,.222,.834],[.167,.222,.87],.042,.036);
  b.rod(ink,[.166,.222,.867],[.166,.222,.873],.029);
  b.skin(0x432927,[[.689,.171,.296,.233],[.707,.188,.31,.233],[.758,.196,.304,.235],[.796,.184,.284,.235],[.806,.151,.239,.236]],4);
  b.skin(0xf4bf8c,[[.742,.198,.313,.234,.4],[.754,.198,.313,.234,.4]],4);
  // Brake light, indicators, plate with dark glyphs.
  const lamp=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0xc61816}));
  b.box(ink,0,.361,.90,.19,.158,.03);
  b.box(0xfff8e6,0,.362,.92,.17,.132,.011);
  b.box(0x2257b1,-.074,.362,.927,.022,.13,.004);
  for(let j=0;j<2;j++)for(let k=0;k<4;k++){
    const x=-.043+.034*k,y=.391-.058*j;
    // Seven-segment SA 86 / 0926.
    const strokes=[109,119,127,125,63,111,91,125][4*j+k];
    const centres=[[0,.019],[.01,.01],[.01,-.01],[0,-.019],[-.01,-.01],[-.01,.01],[0,0]];
    centres.forEach(([u,v],m)=>{if(strokes&(1<<m))b.box(ink,x+u,y+v,.929,u?.006:.024,u?.021:.006,.004)});

  }
  b.panel(ink,0,.788,.691,.551,.054,.507,.22);
  // Rotating fork, enamel mudguard and headlamp.
  f.rod(0x646978,[0,.43,.042],[0,.89,.157],.058,.066);
  for(const s of [-1,1]){
    f.rod(chrom,[s*.082,.229,0],[s*.082,.465,.056],.026);
    f.rod(rubber,[s*.082,.247,0],[s*.082,.334,.021],.036);
  }
  f.skin(red,[[.38,.076,.219,.006,.82],[.436,.102,.203,.004,.71],
   [.49,.103,.144,.012,.68],[.521,.072,.097,.012,.87],[.531,.038,.041,.016,.89]],3);
  f.rod(red,[0,.811,.16],[0,1.014,.178],.057,.069);
  f.oval(ink,0,1.085,.211,.075,.014,.046,e(.28));
  f.oval(0x92ccd6,0,1.094,.213,.061,.009,.037,e(.28));
  for(const s of [-1,1]){
    f.rod(red,[0,1.008,.186],[.237*s,1.008,.221],.069,.037);
    f.rod(ink,[s*.222,1.008,.219],[s*.355,1.007,.24],.025);
    f.rod(chrom,[s*.212,1.005,.183],[s*.342,.976,.185],.009);
    f.rod(chrom,[s*.188,1.033,.20],[s*.266,1.194,.164],.009);
    f.rod(chrom,[s*.266,1.194,.164],[s*.352,1.208,.182],.009);
    f.oval(ink,s*.36,1.211,.186,.074,.058,.025,e(0,.28*s));
    f.oval(0x93d1e6,s*.365,1.212,.199,.066,.049,.016,e(0,.28*s));
    f.oval(0xeaf7ff,s*.36,1.228,.214,.038,.008,.004,e(0,.28*s,.20));
  }
  // Rider. Separate thigh, calf and foot axes give a relaxed, seated posture.
  const teal=0x067579, sea=0x139692, shadow=0x084d54, denim=0x284062;
  const skin=0xc17a54, hair=0x472d28, helmet=0xffbd20, gold=0xf38810;
  b.oval(denim,0,.873,.086,.20,.127,.195,null,14,8);
  for(const s of [-1,1]){
    const hip=[s*.111,.876,.082], knee=[s*.178,.693,-.266],ankle=[s*.159,.387,-.129];
    b.rod(denim,hip,knee,.116,.085,12);
    b.oval(denim,...knee,.086,.093,.092);
    b.rod(denim,knee,ankle,.084,.057,12);
    b.rod(0x447196,[s*.162,.423,-.145],[s*.159,.392,-.131],.066,.064);
    b.rod(0x38527b,[s*.217,.842,.07],[s*.259,.691,-.247],.005);
    b.panel(0xffeed9,s*.16,.314,-.189,.137,.042,.261,.47,.008);
    b.oval(0xf8e2c6,s*.16,.348,-.203,.069,.056,.127);
    b.oval(0xe85239,s*.16,.357,-.128,.066,.059,.068);
    b.box(shine,s*.16,.373,-.068,.064,.019,.008);
    b.rod(0xd84437,[s*.223,.339,-.146],[s*.215,.368,-.254],.009);
  }
  b.skin(shadow,[[.9,.168,.135,.093,.72],[.954,.189,.154,.092,.7],[.99,.186,.157,.088,.72]],4);
  b.skin(teal,[[.951,.189,.156,.091,.74],[.988,.197,.167,.078,.82],
    [1.046,.183,.154,.066,.71],[1.179,.203,.156,.01,.79],[1.29,.232,.149,-.048,.76],
    [1.339,.217,.132,-.064,.75],[1.376,.134,.097,-.077,.81]],4);
  b.rod(shadow,[0,.974,-.089],[0,1.359,-.222],.008);
  b.rod(0xffcc79,[0,1.268,-.193],[0,1.313,-.211],.008);
  // Hood drapes over the upper back.
  b.skin(shadow,[[1.143,.047,.03,.165,.86],[1.194,.126,.055,.144,.86],
    [1.315,.171,.089,.056,.82],[1.368,.156,.109,.04,.84]],3);
  b.skin(sea,[[1.168,.052,.04,.167,.86],[1.223,.14,.073,.132,.83],
    [1.339,.191,.121,.053,.88],[1.397,.156,.121,.023,.84],[1.407,.118,.10,.011,.88]],3);
  b.rod(skin,[0,1.325,-.086],[0,1.508,-.141],.077,.083,12);
  b.rod(darkRed,[0,1.333,-.091],[0,1.407,-.118],.122,.115,16);
  b.torus(melon,0,1.395,-.111,.108,.021,e(pi*.47));
  const forearms=batch();
  for(const s of [-1,1]){
    const a=[s*.2,1.281,-.042],j=[s*.317,1.057,-.163],w=[s*.299,1.027,-.368];
    b.oval(teal,...a,.09,.092,.093);
    b.rod(teal,a,j,.089,.073,12);
    b.rod(sea,[s*.219,1.244,-.062],[s*.229,1.225,-.072],.09,.089,12);
    b.rod(0xffd06a,[s*.232,1.219,-.075],[s*.238,1.208,-.0815],.089,.088,12);
    b.oval(shadow,...j,.075,.076,.08);
    forearms.rod(teal,j,w,.076,.055,12);
    forearms.rod(shadow,[s*.301,1.032,-.343],[s*.297,1.02,-.39],.057,.05,12);
    forearms.rod(ink,[s*.298,1.024,-.366],[s*.29,1.013,-.421],.041,.051,10);
    forearms.oval(ink,s*.287,1.009,-.441,.061,.048,.057);
    forearms.oval(0x40525b,s*.293,1.044,-.444,.051,.014,.032);
    forearms.oval(ink,s*.245,1.002,-.419,.026,.024,.044);
  }
  // The head pivots independently at the neck.
  const h=batch(),headPivot=new THREE.Group();
  headPivot.position.set(0,1.429,-.143);
  h.oval(skin,0,.104,-.041,.121,.144,.153,null,14,9);
  h.oval(hair,0,.088,.026,.139,.108,.122);
  h.oval(hair,0,.034,-.105,.101,.063,.078);
  h.oval(skin,0,.042,-.16,.071,.047,.041);
  h.rod(ink,[-.099,.028,-.106],[.099,.028,-.106],.012);
  h.skin(ink,[[.019,.143,.157,.006,.93],[.041,.171,.172,.003,.98],[.15,.185,.19,-.008,.98]],5);
  h.skin(helmet,[[.041,.161,.161,.012,.94],[.057,.176,.176,.011,.955],
    [.211,.187,.204,-.015,.99],[.263,.178,.19,-.014,.99],[.31,.152,.168,-.013,.99],
    [.347,.116,.134,-.008,.99],[.373,.069,.085,-.009,.99],[.385,.024,.03,-.01,.99]],6);
  // Visor with perimeter rubber gasket and sky reflection.
  h.oval(ink,0,.156,-.122,.185,.12,.128,e(.04),20,10);
  h.oval(0x19526d,0,.165,-.131,.181,.103,.125,e(.04),20,10);
  h.oval(0x5ca4bc,0,.198,-.14,.167,.064,.111,e(.04),18,8);
  h.oval(0xbbf0f3,-.068,.206,-.232,.057,.011,.007,e(.09,.28,.21));
  h.oval(0x073047,0,.089,-.171,.134,.027,.063);
  for(const s of [-1,1]){
    h.rod(ink,[.155*s,.14,-.066],[.189*s,.14,-.066],.042,.042,14);
    h.rod(chrom,[.188*s,.14,-.066],[.194*s,.14,-.066],.032,.032,14);
    h.rod(0x586776,[.193*s,.14,-.066],[.196*s,.14,-.066],.014,.014);
    h.rod(ink,[s*.049,.302,-.149],[s*.105,.286,-.14],.009);
  }
  const helmetMesh=h.finish(),shell=helmetMesh.geometry,body=b.finish(),frame=body.geometry;
  headPivot.add(helmetMesh);
  const steering=f.finish(),column=steering.geometry;
  front.position.z=steering.position.z=-.143;
  fork.position.z+=.143;
  fork.add(front,steering);
  group.add(shade(.565,1.22,.04),body,rear,lamp,fork,headPivot);
  // Skin the forearms between the fixed elbows and the moving grips.
  // Only the small arm buffer is dynamic. The body stays in one batch.
  const sleeves=forearms.finish();
  group.add(sleeves);
  const position=sleeves.geometry.attributes.position,rest=position.array.slice();
  position.setUsage(THREE.DynamicDrawUsage);
  const swatches=[red,darkRed,melon,teal,sea,shadow,helmet,gold];
  const meshColors=[];
  group.traverse(mesh=>{
    const col=mesh.geometry?.attributes.color;
    if(!col||col.itemSize!==3)return;
    // Every solid in a batch has one colour. One range per panel
    // saves thousands of individual vertex assignments.
    const spans=[],sample=new THREE.Color(),a=col.array;
    for(let i=0;i<col.count;){
      let end=i+1;
      while(end<col.count&&a[3*end]===a[3*i]&&a[3*end+1]===a[3*i+1]&&a[3*end+2]===a[3*i+2])end++;
      const index=swatches.indexOf(sample.fromBufferAttribute(col,i).getHex());
      if(index!==-1)spans.push([i,end,index]);
      i=end;
    }
    if(spans.length)meshColors.push({col,spans})
  });
  let current=-1,flag=0,enamel=[],garland=null,districts=0,champion=false;
  group.userData.paint=(palette,model=0,marker=0)=>{
    if(!Number.isInteger(model)||model<0||model>5)model=0;
    if(current===model&&flag===marker&&palette.length===enamel.length&&enamel.every((color,i)=>palette[i]===color))return;
    current=model;flag=marker;enamel=palette.slice();
    repaint();
  };
  let parts=[0,0,0,0],reserve=0
  group.userData.cup=(count,enabled=false,levels=null,boost=0)=>{
    const won=Number.isInteger(count)?THREE.MathUtils.clamp(count,0,7):0;
    const wear=won===7&&enabled===true;
    if(won===districts&&wear===champion&&boost===reserve&&parts.every((v,i)=>v===(levels?.[i]||0)))return;
    parts=levels?levels.slice():[0,0,0,0];reserve=boost;
    districts=won;champion=wear;
    repaint();
  };
  function repaint(){
    const model=current,palette=champion?salerno:enamel;
    const colors=palette.map(hex=>new THREE.Color(hex));
    for(const {col,spans} of meshColors){
      for(const [start,end,index] of spans){
        const {r,g,b}=colors[index];
        for(let vertex=start;vertex<end;vertex++)col.setXYZ(vertex,r,g,b);
      }
      col.needsUpdate=true
    }
    const kit=equipment(model,palette,districts,champion,parts,reserve,flag);
    if(body.geometry!==frame)body.geometry.dispose();
    if(helmetMesh.geometry!==shell)helmetMesh.geometry.dispose();
    if(steering.geometry!==column)steering.geometry.dispose();
    body.geometry=kit.b.geometry(frame);
    helmetMesh.geometry=kit.h.geometry(shell);
    steering.geometry=fairing(kit,model).geometry(column);
    lamp.geometry.dispose();
    lamp.geometry=kit.tail.geometry();
    rear.geometry.dispose();
    rear.geometry=front.geometry=wheel(model,palette,champion,parts[2]);
    if(garland){
      group.remove(garland);
      garland.geometry.dispose();garland.material.dispose();
      garland=null;
    }
    if(kit.bulbs){
      garland=kit.bulbs.finish(new THREE.MeshBasicMaterial({vertexColors:true}));
      garland.castShadow=garland.receiveShadow=false;
      group.add(garland);
    }
  }
  group.userData.paint(swatches);
  let turn=0,stopping=false,lastFork=0;
  group.userData.animate=(dt,speed,steer,brake,time=0)=>{
    if(garland)garland.material.color.setScalar(.91+.09*Math.sin(time*2.7));
    turn+=(THREE.MathUtils.clamp(steer||0,-1,1)-turn)*(1-Math.exp(-dt*13));
    front.rotation.x=rear.rotation.x=(rear.rotation.x-speed*dt/.245)%(2*pi);
    fork.rotation.y=-turn*(.148-.068*Math.min(Math.abs(speed)/12,1));
    if(Math.abs(fork.rotation.y-lastFork)>.0005){
      lastFork=fork.rotation.y;
      const s=Math.sin(lastFork),c=Math.cos(lastFork)-1;
      for(let j=0;j<rest.length;j+=3){
        const x=rest[j],z=rest[j+2],arm=THREE.MathUtils.clamp((-z-.176)/.195,0,1);
        position.array[j]=x+(x*c+(z-fork.position.z)*s)*arm;
        position.array[j+2]=z+((z-fork.position.z)*c-x*s)*arm
      }
      position.needsUpdate=true
    }
    headPivot.rotation.y=-turn*.19+.016*Math.sin(time*1.72);
    headPivot.rotation.z=-turn*.052;
    headPivot.rotation.x=(brake?-.052:0)+.012*Math.sin(1.48*time);
    headPivot.position.y=1.429+.003*Math.sin(time*3.1)+Math.min(.004,Math.abs(speed)*.0004)*Math.sin(time*22);
    if(stopping!==!!brake){
      stopping=!!brake;lamp.material.color.set(stopping?0xff3820:0xc61816);
    }
  };
  return group;
}

// Two silhouettes sharing construction code. The visible hubs are rotationally
// symmetric and can be merged with the stationary body even on moving cars.
const autoTemplates=new Map();
export function creaAuto(color=0x9eb5bf,variant=0){
  const key=new THREE.Color(color).getHexString()+'-'+(variant%2);
  if(autoTemplates.has(key)) return autoTemplates.get(key).clone();
  const car=makeCar(color,variant);
  if(autoTemplates.size<48) autoTemplates.set(key,car.clone());
  return car;
}
function makeCar(color,variant){
  const small=variant%2===0, g=new THREE.Group(),b=batch();
  const W=small?.82:.87,L=small?1.77:1.99,R=small?.291:.317,A=small?1.127:1.251;
  const body=color, roof=small?0xfff0d7:body;
  const glass=0x284552,glassHi=0x446779, trim=0x213342, chrome=0xb9c9cf;
  const belt=small?.937:.973, high=small?1.426:1.479;
  const baseF=small?-1.137:-1.286,baseB=small?1.604:1.793;
  const roofF=small?-.543:-.604, roofB=small?1.257:1.498;
  const edge=W-.044, top=W-(small?.202:.156);
  const F=small?.31:.216, K=small?.176:.107;
  b.box(ink,0,.225,0,W*1.72,.126,L*1.68);
  b.skin(body,[[.207,W-.099,L-.143,.01,F],[.284,W-.04,L-.053,.012,F],
    [.442,W-.008,L,.002,F],[.661,W,L-.021,.026,F],[.808,W-.011,L-.102,.069,F],
    [belt,W-.031,(-baseF+baseB)/2+.021,(baseF+baseB)/2,K]],3);
  b.skin(trim,[[belt-.026,edge+.016,(baseB-baseF)/2+.021,(baseF+baseB)/2,K],
    [belt+.04,edge-.002,(baseB-baseF)/2-.036,(baseF+baseB)/2,K]],2);
  const glassLine=u=>{
    const f=THREE.MathUtils.lerp(baseF,roofF,u), r=THREE.MathUtils.lerp(baseB,roofB,u);
    return [THREE.MathUtils.lerp(belt,high,u),THREE.MathUtils.lerp(edge,top,u),(r-f)/2,(f+r)/2,K];
  };
  b.skin(glass, [glassLine(.026),glassLine(.80)],3);
  b.skin(glassHi,[glassLine(.797),glassLine(.972)],3);
  b.skin(roof,[[high-.036,top+.018,(roofB-roofF)/2+.05,(roofF+roofB)/2,K],
    [high+.017,top+.01,(roofB-roofF)/2+.016,(roofF+roofB)/2,K],
    [high+.069,top-.097,(roofB-roofF)/2-.11,(roofF+roofB)/2,.29]],3);
  for(const s of [-1,1]){
    // Pillars and trim.
    b.rod(body,[s*edge*.96,belt-.018,baseF+.081],[s*top*.943,high,roofF+.063],.054,.051,7);
    b.rod(body,[s*edge*.897,belt+.008,baseB-.143],[s*top*.922,high-.009,roofB-.1],small?.115:.109,small?.085:.069,7);
    b.box(trim,s*((edge+top)*.5),.5*(belt+high),small?.412:.191,.057,high-belt+.025,small?.089:.122,e(0,0,s*Math.atan2(edge-top,high-belt)));
    if(!small)b.rod(trim,[s*edge,belt,1.224],[s*top,high,1.151],.022,.022,5);
    b.rod(chrome,[s*edge,belt-.015,baseF+.214],[s*edge,belt-.015,baseB-.221],.015,.015,5);
    b.box(chrome,s*(W-.009),belt-.114,small?.238:.032,.055,.039,.194);
    if(!small)b.box(chrome,s*(W-.009),belt-.114,.996,.055,.039,.183);
    b.box(trim,s*(W-.03),.303,0,.04,.074,A*1.45);
    const line=small?.412:.191;
    b.rod(trim,[s*(W-.026),belt-.021,line],[s*W,.648,line],.006,.006,5);
    b.rod(trim,[s*W,.648,line],[s*(W-.019),.348,line-.037],.006,.006,5);
    b.rod(body,[s*(W-.018),.366,-A+.38],[s*(W-.018),.366,A-.38],.019,.019,5);
    // Door mirrors.
    b.rod(trim,[s*.95*edge,belt+.054,baseF+.343],[s*(W+.089),belt+.065,baseF+.364],.043,.032,5);
    b.oval(body,s*(W+.091),belt+.103,baseF+.352,.112,.066,.071,null,8,4);
    b.box(glassHi,s*(W+.09),belt+.105,baseF+.41,.153,.083,.013);
    for(const z of [-A,A]){
      // Tyre, dark wheel arch, double rim and central cap.
      const ax=(u,r,v,m=12,col=tire)=>b.rod(col,[s*(W+u),R,z],[s*(W+v),R,z],r,r,m);
      b.rod(ink,[s*(W-.111),R+.026,z],[s*(W+.003),R+.026,z],R+.024,R+.024,14);
      ax(-.163,R,.013,14,tire);
      ax(.013,R*.659,.025,12,chrome);
      ax(.025,R*.496,.029,12,0x596878);
      ax(.029,R*.258,.034,10,chrome);
    }
    if(small){
      b.rod(chrome,[s*.532,.639,-1.612],[s*.549,.694,-1.746],.142,.132,14);
      b.rod(0xfff4ce,[s*.549,.689,-1.739],[s*.552,.705,-1.765],.116,.11,14);
      b.oval(0xfffcf0,s*.556,.714,-1.765,.11,.099,.037,e(.396,-s*.099),10,6);
      b.oval(shine,s*.531,.415,-1.736,.081,.077,.074,null,8,4);
      b.oval(0xd91a24,s*.597,.753,1.691,.101,.163,.101,null,8,6);
      b.box(shine,s*.596,.752,1.792,.119,.045,.009);
    }else{
      b.box(trim,s*.572,.68,-1.912,.436,.165,.149,e(.19,-s*.13));
      b.box(0xfff4df,s*.568,.687,-1.974,.387,.116,.066,e(.19,-s*.13));
      b.box(amber,s*.748,.686,-1.954,.048,.095,.079);
      b.box(0xaa1623,s*.596,.827,1.882,.44,.177,.168,e(-.19,s*.19));
      b.box(0xf13228,s*.594,.853,1.939,.427,.08,.074,e(-.19,s*.19));
      b.box(0xffdfb8,s*.503,.784,1.990,.205,.034,.02,e(-.19,s*.19));
      b.box(trim,s*.555,high+.075,.48,.052,.045,1.62);
    }
  }
  // Slim bumpers, plates, grille and lights.
  b.box(small?chrome:trim,0,.362,L-.009,1.37,.093,.092);
  b.box(ink,0,.354,-L+.009,small?.84:1.149,.161,.11);
  for(const h of [.319,.357,.395])b.box(0x485261,0,h,-L-.049,small?.802:1.098,.013,.011);
  b.box(trim,0,.592,-L+.038,small?.514:.839,.158,.057);
  b.box(chrome,0,.626,-L-.004,.63,.03,.044);
  b.rod(0xbb3232,[0,.613,-L-.014],[0,.613,-L-.042],.058,.058,9);
  b.box(shine,0,.613,-L-.043,.053,.012,.007);
  b.box(trim,0,high-.052,roofB+.026,.366,.072,.054);
  b.box(0xef221c,0,high-.048,roofB+.06,.322,.036,.03);
  b.rod(ink,[-.28,belt+.041,baseB-.011],[.238,belt+.114,baseB-.055],.014,.014,5);
  b.box(chrome,0,.747,L-.017,.53,.034,.051);
  for(const s of [-1,1]){
    b.box(0xf8f2de,0,.487,s*(L+.005),.419,.099,.024);
    for(const x of [-.196,.196])b.box(0x3569b5,x,.487,s*(L+.019),.025,.098,.009);
    b.box(0x657185,0,.491,s*(L+.02),.211,.035,.01);
  }
  g.add(shade(W*1.53,L*1.298,.015),b.finish());
  return g;
}
