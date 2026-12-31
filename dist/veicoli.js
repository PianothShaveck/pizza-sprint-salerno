import * as THREE from './three.module.js';

// All dimensions in metres. Forward is -Z. A batch produces a single mesh with
// vertex colours so that chrome, painted panels and decals share a draw call.
const pi=Math.PI, V=THREE.Vector3, e=(x=0,y=0,z=0)=>new THREE.Euler(x,y,z);
const chrom=0xd6e0e5, shine=0xfff8de, ink=0x18202d, tire=0x222534, rubber=0x343542;
const red=0xee3028, darkRed=0x9b1920, melon=0xff5940, amber=0xffac20;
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
  function finish(material=flat){
    const g=new THREE.BufferGeometry();
    for(const [key,a] of [['position',p],['normal',n],['color',c]])g.setAttribute(key,new THREE.Float32BufferAttribute(a,3));
    g.setIndex(i);g.computeBoundingSphere();
    const mesh=new THREE.Mesh(g,material);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
  }
  return {add,box,oval,rod,torus,skin,panel,finish};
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
function wheel(){
  const b=batch();
  b.torus(tire,0,0,0,.19,.055,cross,22,8);
  b.rod(rubber,[-.04,0,0],[.04,0,0],.164,.164,20);
  b.rod(chrom,[-.044,0,0],[.044,0,0],.133,.133,16);
  b.rod(ink,[-.046,0,0],[.046,0,0],.115,.115,16);
  b.rod(0x7d8590,[-.064,0,0],[.064,0,0],.043);
  for(const s of [-1,1]){
    b.torus(0x575766,s*.05,0,0,.18,.005,cross,20,4);
    for(let k=0;k<6;k++){
      const t=k*pi/3;
      b.rod(chrom,[s*.05,0,0],[s*.049,.126*Math.cos(t),.126*Math.sin(t)],.021,.014,5);
    }
  }
  return b.finish();
}

export function creaScooter(){
  const group=new THREE.Group(), fork=new THREE.Group(), b=batch(), f=batch();
  const rear=wheel(),front=rear.clone();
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
  b.panel(ink,0,.536,.883,.259,.145,.05,.22);
  b.panel(chrom,0,.532,.911,.24,.125,.022,.22);
  const ll=batch();
  ll.panel(0xffffff,0,.532,.927,.202,.095,.028,.35,.01);
  const lamp=ll.finish(new THREE.MeshBasicMaterial({color:0xc61816}));
  lamp.castShadow=false;lamp.receiveShadow=false;
  b.box(shine,0,.556,.943,.127,.011,.003);
  for(const s of [-1,1]){
    b.rod(ink,[s*.106,.566,.89],[s*.184,.566,.89],.015);
    b.oval(amber,s*.186,.566,.89,.044,.035,.038);
  }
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
  // Insulated delivery box on the rack.
  b.panel(ink,0,.788,.691,.551,.054,.507,.22);
  b.panel(darkRed,0,.829,.691,.616,.057,.558,.2);
  b.panel(red,0,1.011,.691,.62,.374,.563,.19,.024,3);
  b.panel(0x981522,0,1.18,.691,.629,.028,.575,.20,.007);
  b.panel(melon,0,1.226,.691,.643,.076,.586,.18,.02,3);
  b.panel(0xffebc3,0,1.199,.691,.646,.012,.59,.19,.003,3);
  b.panel(red,0,1.25,.691,.623,.037,.571,.19,.015,3);
  for(const s of [-1,1]){
    b.panel(0x9d1821,s*.199,1.192,.984,.046,.077,.022);
    b.box(chrom,s*.199,1.188,.998,.039,.037,.009);
    b.box(shine,s*.208,.887,.976,.11,.027,.008);
    b.box(shine,s*.313,.89,.692,.008,.021,.35);
    b.box(0xffb323,s*.308,1.269,.706,.009,.007,.355);
    badge(b,s*.312,1.031,.699,s*pi/2,.117);
  }
  badge(b,0,1.004,.974,0,.151);
  badge(b,0,1.272,.696,0,.174,-pi/2);
  // Rotating fork, enamel mudguard and headlamp.
  f.rod(0x646978,[0,.43,.042],[0,.89,.157],.058,.066);
  for(const s of [-1,1]){
    f.rod(chrom,[s*.082,.229,0],[s*.082,.465,.056],.026);
    f.rod(rubber,[s*.082,.247,0],[s*.082,.334,.021],.036);
  }
  f.skin(red,[[.38,.076,.219,.006,.82],[.436,.102,.203,.004,.71],
   [.49,.103,.144,.012,.68],[.521,.072,.097,.012,.87],[.531,.038,.041,.016,.89]],3);
  f.rod(red,[0,.811,.16],[0,1.014,.178],.057,.069);
  f.oval(red,0,1.007,.161,.136,.099,.136,null,14,9);
  f.rod(chrom,[0,1.016,.083],[0,1.016,.002],.095,.097,20);
  f.rod(shine,[0,1.016,.005],[0,1.016,-.009],.084,.078,20);
  f.oval(0xfffbdb,0,1.017,-.008,.076,.076,.016);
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
  // Racing stripes track the dome from the visor over the crown to the nape.
  const track=[[.257,-.208],[.311,-.183],[.349,-.144],[.375,-.094],[.386,-.04],
    [.386,.019],[.375,.076],[.35,.126],[.311,.156],[.264,.178],[.212,.191],[.055,.189]];
  for(const [x,w,color] of [[-.031,.013,shine],[.031,.013,shine],[0,.04,red]]){
    const points=[],indices=[];
    for(const [y,z] of track){
      for(const X of [x-w*.5,x+w*.5]) points.push(X,y-Math.max(0,y-.228)*X*X*15,z-z*X*X*14);
      const k=points.length/3-4;
      if(k>=0) indices.push(k,k+2,k+1,k+1,k+2,k+3);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setIndex(indices);g.computeVertexNormals();h.add(g,color);
  }
  h.oval(ink,0,.103,.19,.071,.024,.008);
  h.box(0xffe6af,0,.103,.199,.085,.011,.004);
  for(const s of [-1,1])h.box(gold,s*.102,.083,.156,.027,.021,.009,e(0,s*.60));
  headPivot.add(h.finish());
  const steering=f.finish();
  front.position.z=steering.position.z=-.143;
  fork.position.z+=.143;
  fork.add(front,steering);
  group.add(shade(.565,1.22,.04),b.finish(),rear,lamp,fork,headPivot);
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
    const assignments=[],sample=new THREE.Color();
    for(let i=0;i<col.count;i++){
      const index=swatches.indexOf(sample.fromBufferAttribute(col,i).getHex());
      if(index!==-1)assignments.push([i,index])
    }
    if(assignments.length)meshColors.push({col,assignments})
  });
  group.userData.paint=palette=>{
    const colors=palette.map(hex=>new THREE.Color(hex));
    for(const {col,assignments} of meshColors){
      for(const [vertex,index] of assignments){
        const {r,g,b}=colors[index];col.setXYZ(vertex,r,g,b)
      }
      col.needsUpdate=true
    }
  };
  let turn=0,stopping=false,lastFork=0;
  group.userData.animate=(dt,speed,steer,brake,time=0)=>{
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
