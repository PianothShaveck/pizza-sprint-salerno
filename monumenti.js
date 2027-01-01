import * as THREE from './three.module.js';
import {makeMesh} from './forme.js';

// Original low-poly landmarks. X east, Z south, dimensions in metres.
// Footprints and survey positions derived from OpenStreetMap contributors (ODbL).
export function monumenti(){
  const out=[], P=Math.PI, sin=Math.sin, cos=Math.cos;
  const colors=new Map(), mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  // The largest monument has fewer than 25k triangles. Reuse scratch
  // storage rather than growing arrays for each building on a phone.
  const xyz=new Float32Array(9*25000),rgb=new Uint16Array(9*25000);
  let count=0;
  let cx=0,cz=0,ca=1,sa=0;
  function local(x,z,a=0){cx=x;cz=z;ca=cos(a);sa=sin(a)}
  function vertex(x,y,z,c){
    xyz[count]=cx+ca*x-sa*z; rgb[count++]=c.r;
    xyz[count]=y; rgb[count++]=c.g;
    xyz[count]=cz+sa*x+ca*z; rgb[count++]=c.b;
  }
  function color(hex){
    // Keep fine differences in the shadowed recesses of the arcades.
    if (!colors.has(hex)) colors.set(hex,new THREE.Color(hex).multiplyScalar(65535).addScalar(.5));
    return colors.get(hex)
  }
  function tri(a,b,c,hex){
    const col=color(hex);
    vertex(a[0],a[1],a[2],col);vertex(b[0],b[1],b[2],col);vertex(c[0],c[1],c[2],col)
  }
  function quad(a,b,c,d,hex){tri(a,b,c,hex);tri(a,c,d,hex)}
  // Front faces +Z, all box heights are measured upwards from y.
  function rect(x,y,z,w,h,col){
    const l=x-w/2,r=x+w/2;
    quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],col)
  }
  function box(x,y,z,w,h,d,col){
    const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2,U=y+h;
    const A=[l,y,b],B=[r,y,b],C=[r,y,f],D=[l,y,f],a=[l,U,b],b1=[r,U,b],c=[r,U,f],d1=[l,U,f];
    quad(A,a,b1,B,col);quad(B,b1,c,C,col);quad(C,c,d1,D,col);quad(D,d1,a,A,col);
    quad(A,B,C,D,col);quad(a,d1,c,b1,col)
  }
  function tube(x,y,z,r,R,h,n,col,top=true){
    function p(i,rad,v){const a=i*P*2/n;return [x+rad*sin(a),v,z+rad*cos(a)]}
    for (let i=0;i<n;i++){
      const a=p(i,r,y),b=p(i+1,r,y),c=p(i+1,R,y+h),d=p(i,R,y+h);
      if (R===0) tri(a,b,c,col); else quad(a,b,c,d,col);
      if(top && R>0)tri([x,y+h,z],d,c,col)
    }
  }
  function arch(x,y,z,w,h,col,trim,border=.13){
    const r=w/2,s=y+h-r,point=(i,R,b)=>[x+R*cos(i*P/10),s+R*sin(i*P/10),z+b];
    rect(x,y,z,w,h-r,col);
    for(let i=0;i<10;i++){
      tri([x,s,z],point(i,r,0),point(i+1,r,0),col);
      if (trim)quad(point(i,r,.014),point(i,r+border,.014),point(i+1,r+border,.014),point(i+1,r,.014),trim)
    }
    if(trim)for(const d of [-1,1])rect(x+d*(r+border/2),y,z+.014,border,h-r,trim)
  }
  function done(name,lon,lat,radius,angle=0){
    if(count>xyz.length)throw Error(name);
    const mesh=makeMesh(mat,xyz.slice(0,count),rgb.slice(0,count),null,true);
    if(name==='Teatro Giuseppe Verdi')mesh.scale.set(1.055,1,1.173);
    if(name==='Campanile del Duomo')mesh.scale.set(.82,1,.82);
    mesh.rotation.y=-angle;
    const object=new THREE.Group();
    object.name=name;object.add(mesh);out.push({name,lon,lat,radius,object});
    count=0;local(0,0)
  }
  // Arab-Norman belfry, cornice bands, bifore windows and circular lantern.
  function campanile(lon,lat,angle){
    const dark=0x293340,brick=0xad6951,marble=0xefd6ad,stone=0xca8b62;
    box(0,-7,0,10.15,20,10.15,0xa77b5f);
    box(0,1.8,0,10.37,.38,10.37,0xcea07c);
    box(0,10.86,0,10.32,.19,10.32,0xc89671);
    for(let i=0;i<4;i++){
      local(0,0,i*P/2);
      for(let j=0;j<20;j++){
        for(let k=0;k<8;k++){
          const idx=i*8+k+j*3, x=-4.5+1.23*k+(j%2)*.31;
          const c=[0xb48b6a,0x90694e,0xb88666,0xbb9072,0xa47761][(idx*7+k)%5];
          rect(x,.28+j*.62,5.093,.88+.17*sin(idx),.3+.16*cos(idx),c)
        }
      }
      arch(0,6.56,5.13,.77,2.4,dark,0xd4ac84,.16);
      rect(0,3.8,5.15,3.9,.94,0xdbc2a6);
      for(let j=0;j<4;j++)rect(0,3.97+j*.17,5.17,3.36-.4*j,.05,0x8c7059)
    }
    local(0,0);
    for(let i=0;i<3;i++){
      const y=13+i*10,d=9.95-i*.12;
      box(0,y,0,d,10,d,i===1?0xaa684e:brick);
      box(0,y,0,d+.44,.34,d+.44,marble);
      box(0,y+.34,0,d+.22,.15,d+.22,0x7d503a);
      for(let j=0;j<4;j++){
        local(0,0,j*P/2);
        const z=d/2;
        for(let l=0;l<11;l++){
          const yy=y+.7+.82*l;
          for(let k=0;k<6;k++){
            const x=(k-2.5)*1.44+sin(l*18+k)*.34;
            if(Math.abs(x)>2.35||l===0||l===10)rect(x,yy,z+.022,.6+.28*cos(k*8+l),.25,l%3?stone:0xab7357)
          }
        }
        for(const s of [-1,1]){
          rect(s*(z-.42),y+.5,z+.02,.21,9.5,stone);
          arch(s*1.25,y+1.3,z+.045,2.1,6.8,dark,marble,.21)
        }
        tube(0,y+1.17,z+.14,.3,.22,5.86,8,marble);
        box(0,y+6.84,z+.05,.74,.34,.72,marble);
        box(0,y+1.02,z+.05,5.7,.28,.7,marble)
      }
    }
    local(0,0);
    box(0,43,0,10.22,.46,10.22,marble);
    tube(0,43.46,0,4.52,4.52,7,24,brick);
    for(let i=0;i<12;i++){
      local(0,0,i*P/6);
      arch(0,44.1,4.55,1.58,4.4,dark,marble,.18);
      tube(-1.16,43.8,4.36,.15,.13,4.12,6,marble);
      for(let j=0;j<6;j++){
        const a=j*P/3,b=(j+1)*P/3;
        tri([0,49.45,4.57],[.54*cos(a),49.45+.54*sin(a),4.57],[.54*cos(b),49.45+.54*sin(b),4.57],j%2?stone:marble)
      }
    }
    local(0,0);
    tube(0,50.46,0,4.6,5,.34,24,marble);
    tube(0,50.8,0,5,5,.28,24,0x964e31);
    for(let i=0;i<5;i++){
      const a=i*P/10,b=(i+1)*P/10;
      tube(0,51.08+sin(a)*3.58,0,4.59*cos(a),4.59*cos(b),3.58*(sin(b)-sin(a)),24,0xc77949,false)
    }
    box(0,54.45,0,.15,1.86,.15,0x513a2b);
    box(0,55.55,0,1.1,.14,.15,0x513a2b);
    done('Campanile del Duomo',lon,lat,5.5,angle)
  }
  // The axis and corner positions follow OSM ways 1572255916/7. In this
  // frame +X points along the nave, +Z towards Via Roberto il Guiscardo.
  function duomo(){
    const travertine=0xf5dfb9,plaster=0xf0cd91,tufa=0xcb9b6b,brick=0xa6644b;
    const bronze=0x304741,glass=0x354854,deep=0x483a39,roof=0xbf6445;
    const cornice=(x,y,z,w,c=travertine)=>box(x,y,z,w,.29,.47,c);
    // Two-tone stone inlays, modelled in the plane of the masonry.
    function rosette(x,y,z,r){
      const p=(a,d,h=0)=>[x+r*d*cos(a),y+r*d*sin(a),z+h];
      for(let j=0;j<16;j++){
        const a=j*P/8,b=a+P/8;
        tri([x,y,z],p(a,.81),p(b,.81),j%2?bronze:0x895445);
        quad(p(a,.82),p(a,1),p(b,1),p(b,.82),j%2?travertine:0xe5b781);
        if(j%2===0)tri(p(a-.46,.14,.012),p(a,.78,.012),p(a+.46,.14,.012),travertine)
      }
    }
    function opening(x,z,r,spring,top){
      const rim=(i,R,v)=>[x+R*cos(i*P/14),spring+R*sin(i*P/14),z+v];
      for(let j=0;j<14;j++){
        const a=rim(j,r,0),b=rim(j+1,r,0);
        quad(a,b,[b[0],top,z],[a[0],top,z],plaster);
        quad(a,b,rim(j+1,r,-1.34),rim(j,r,-1.34),tufa);
        quad(rim(j,r,.04),rim(j+1,r,.04),rim(j+1,r+.32,.04),rim(j,r+.32,.04),j%2?travertine:0xeacb9e)
      }
    }
    // Broad pale portal with a real opening through to the courtyard.
    local(0,0,P/2);
    for(const s of [-1,1]){
      box(s*9.97,-4,-2.62,14.95,15.54,3.04,plaster);
      box(s*9.97,-3,-1.12,14.96,4.27,.23,tufa);
      box(s*9.97,1.19,-1.03,14.91,.1,.18,travertine);
      for(let j=0;j<9;j++)rect(s*(3.11+1.65*j),-.34,-.996,.023,1.52,0xa77756);
      for(let j=0;j<3;j++){
        const x=s*(6.37+j*4.29);
        arch(x,2.4,-1.056,1.72,3.41,glass,travertine,.16);
        rect(x,2.39,-1.026,.105,3.29,tufa);
        for(let l=0;l<3;l++)rect(x,3.05+l*.72,-1.018,1.69,.06,0xb99471);
        cornice(x,2.16,-1.11,2.28);
        rect(x,8.48,-1.05,1.63,1.25,deep);
        for(let l=-1;l<=1;l++)rect(x+l*.41,8.48,-1.02,.083,1.25,tufa);
        cornice(x,8.24,-1.11,2.08);
        box(x,9.76,-1.03,1.98,.12,.32,travertine);
        for(const d of [-1,1]){
          box(x+d*.875,8.46,-1.03,.12,1.31,.24,travertine);
          box(x+d*.89,2.37,-1.01,.14,2.71,.31,travertine);
          box(x+d*.89,4.87,-.97,.28,.14,.43,0xe5bd8a)
        }
        box(x,5.63,-1.01,.37,.45,.32,travertine);
        if(j<2){
          const v=x+2.145*s;
          box(v,.52,-1.108,.37,10.48,.29,0xe7be86);
          box(v,1.29,-1.087,.58,.29,.37,travertine);
          box(v,6.91,-1.05,.51,.22,.46,travertine);
          box(v,10.49,-1.12,.66,.28,.45,tufa)
        }
      }
      box(s*10.67,6.75,-1.053,13.07,.15,.46,travertine);
      box(s*10.67,7.01,-1.076,13.07,.09,.38,tufa);
      for(const x of [3.38,4.21,16.91]){
        box(s*x,.18,-1.04,.59,10.89,.48,travertine);
        box(s*x,10.41,-1.02,.88,.52,.73,tufa);
        box(s*x,.04,-1.02,.91,1.29,.71,travertine);
        box(s*x,1.29,-.99,.86,.23,.69,0xd1a87c);
        box(s*x,10.19,-1.01,.73,.19,.61,0xe4c49c);
        box(s*x,10.87,-.98,1.09,.24,.86,travertine);
        for(let j=-1;j<=1;j++)rect(s*x+j*.14,1.61,-.793,.035,8.54,0xd9ba9c)
      }
      // Wrought-iron lanterns, set forward of the moulded portal.
      const u=s*3.86;
      box(u,2.68,-.68,.083,.086,.76,bronze);
      tube(u,2.53,-.25,.12,.32,.18,6,bronze);
      tube(u,2.71,-.25,.25,.31,.52,6,0xffdb8b);
      tube(u,3.23,-.25,.39,.07,.29,6,bronze);
      for(const d of [-1,1])box(u+d*.18,2.71,-.061,.052,.56,.052,bronze);
      // Stone lions at the foot of the entrance.
      const x=s*2.83;
      box(x,.15,-.21,.91,1.25,1.72,tufa);
      box(x,.27,-.21,1,.13,1.86,travertine);
      box(x,1.32,-.21,1,.2,1.89,travertine);
      box(x,1.51,-.25,.57,.58,1.23,0xe4c293);
      tube(x,1.66,.22,.33,.41,.58,8,0xcca478);
      tube(x,2.16,.31,.36,.25,.36,8,travertine);
      box(x,2.14,.63,.36,.19,.2,travertine);
      box(x,2.26,.74,.15,.097,.06,0x7d604a);
      for(const k of [-1,1]){
        box(x+k*.194,1.49,.47,.16,.28,.49,travertine);
        box(x+k*.194,1.51,.71,.22,.116,.22,travertine);
        tube(x+k*.227,2.393,.29,.118,.07,.213,5,tufa);
        box(x+k*.135,2.32,.601,.062,.047,.048,deep)
      }
    }
    for(let i=0;i<8;i++)box(0,-1.52,1.08-i*.29,4.89,1.52+i*.185,.31,0xecd2ab);
    box(0,-2.1,-2.67,5.04,3.41,3.4,travertine);
    opening(0,-1.09,2.51,5.28,11.44);
    // Carved archivolt over the open gate. Keep the centre unobstructed
    // so the courtyard is still visible from Piazza Alfano Primo.
    const ring=(a,r,z)=>[cos(a)*r,5.28+sin(a)*r,z];
    for(let i=0;i<19;i++){
      const a=i*P/19,b=a+P/19-.009;
      quad(ring(a,2.55,-.91),ring(a,3,-.89),ring(b,3,-.89),ring(b,2.55,-.91),i%2?0xd4a974:travertine);
      quad(ring(a,2.5,-.87),ring(a,2.57,-.87),ring(b,2.57,-.87),ring(b,2.5,-.87),bronze);
      quad(ring(a,2.94,-.84),ring(a,3.05,-.84),ring(b,3.05,-.84),ring(b,2.94,-.84),travertine)
    }
    for(const s of [-1,1]){
      box(2.777*s,1.34,-.99,.49,3.97,.29,0xd3af7b);
      box(2.59*s,1.35,-.84,.12,3.98,.13,travertine);
      box(2.83*s,5.05,-.94,.72,.26,.56,travertine);
      rosette(2.38*s,7.68,-.93,.36)
    }
    box(0,7.77,-.88,.5,.61,.41,travertine);
    cornice(0,11.32,-1.13,35.06);cornice(0,11.69,-1.19,35.27);
    box(0,8.54,-1.038,4.84,1.69,.32,travertine);
    box(0,10.18,-.97,5.18,.19,.63,tufa);
    for(let j=-1;j<=1;j++)rect(0,9.32+j*.29,-.868,3.28-.31*Math.abs(j),.062,0x80614c);
    for(const s of [-1,1])rosette(s*2.03,9.33,-.83,.24);
    tri([-5.3,11.96,-1.14],[0,15.42,-1.14],[5.3,11.96,-1.14],plaster);
    rosette(0,13.34,-.93,1.06);
    for(const s of [-1,1])quad([s*5.45,11.86,-1.05],[0,15.37,-1.05],[0,15.81,-1.05],[s*5.45,12.27,-1.05],travertine);
    box(0,15.4,-1.46,.17,1.99,.18,bronze);box(0,16.52,-1.46,1.23,.16,.18,bronze);

    // The atrium, its arcades and the bronze doors at the far end.
    local(0,0);
    box(19.45,-2.42,0,31.12,3.73,25.98,0xe3c7a2);
    for(let i=0;i<8;i++)for(let j=-1;j<=1;j++){
      const x=5.81+i*3.84,z=j*3.84;
      quad([x-1.81,1.325,z],[x,1.325,z+1.81],[x+1.81,1.325,z],[x,1.325,z-1.81],(i+j)%2?0xa4765d:travertine)
    }
    box(19.45,-4,-15.31,31.12,14.13,5.13,plaster);
    box(19.45,-4,15.62,31.12,14.13,5.67,plaster);
    box(15.71,-4,21.69,21.82,13.43,7.46,0xd3a571);
    // Blind arcade and paired openings on the north side of the atrium.
    local(19.45,-15.31,P);
    for(let j=-3;j<=3;j++){
      const x=j*4.29;
      arch(x,1.13,2.593,3.41,6.49,0xd4a772,travertine,.16);
      arch(x,1.16,2.63,2.94,6.14,0xe2bb85,tufa,.11);
      for(const s of [-1,1]){
        arch(x+s*.594,3.42,2.69,.88,2.65,glass,travertine,.115);
        rect(x+s*.594,4.54,2.72,.87,.064,tufa)
      }
      cornice(x,3.17,2.64,2.71);
      rosette(x,6.69,2.7,.35);
      for(let i=0;i<6;i++)rect(x,1.34+i*.29,2.68,2.93,.028,0xc2996e)
    }
    for(let j=0;j<8;j++){
      const x=(j-3.5)*4.29;
      box(x,-2,2.6,.41,10.61,.53,travertine);
      box(x,5.66,2.65,.63,.24,.7,tufa)
    }
    cornice(0,8.44,2.67,31.23);cornice(0,9.85,2.67,31.4);
    for(const s of [-1,1]){
      local(19.49,0,s===1?P:0);
      for(let j=0;j<7;j++){
        const x=-13.26+j*4.42;
        if(j<6)opening(x+2.21,-10.52,2.14,4.25,7.23);
        tube(x,1.28,-10.52,.265,.205,3.03,7,travertine);
        box(x,4.12,-10.52,.65,.25,.65,tufa)
      }
      cornice(0,7.15,-10.52,27.32);
    }
    local(0,0);
    tube(19.3,1.32,0,2.03,2.12,.41,14,tufa);tube(19.3,1.73,0,1.94,1.94,.04,14,0x5ca7a9);
    tube(19.3,1.76,0,.32,.24,1.02,8,travertine);tube(19.3,2.78,0,.32,.96,.29,10,travertine);

    // The aisle facing the street, pitched roofs and three east apses.
    local(0,0);
    box(71.64,-5,.82,73.43,18.3,38.94,0xdaa979);
    box(71.64,12.85,.82,73.43,8.58,18.2,0xeac28f);
    for(const s of [-1,1]){
      const p=(u,v,h)=>[u,h,.82+v*s];
      quad(p(34.56,0,25.54),p(108.76,0,25.54),p(108.76,9.44,21.4),p(34.56,9.44,21.4),s>0?roof:0x9e5941);
      quad(p(34.56,9.06,16.6),p(108.76,9.06,16.6),p(108.76,19.87,13.26),p(34.56,19.87,13.26),s>0?0xcf7550:brick);
    }
    for(const u of [34.94,108.32]){
      tri([u,21.4,-8.28],[u,25.5,.82],[u,21.4,9.92],tufa);
      for(const s of [-1,1])tri([u,13.21,.82+s*9.09],[u,16.58,.82+s*9.09],[u,13.21,.82+s*19.48],plaster)
    }
    for(const [z,r,x] of [[-13.25,4.87,108.58],[.9,7.77,109.48],[14.09,5.75,107.32]]){
      const h=r>6?16.8:12.08;
      tube(x,-5,z,r,r,5+h,14,tufa);tube(x,h,z,r+.29,r+.29,.3,14,travertine);
      tube(x,h+.3,z,r+.37,0,2.4,14,roof)
    }
    for(const s of [-1,1]){
      local(71.65,.82,s>0?0:P);
      cornice(0,13.08,19.47,73.51);
      for(let j=0;j<10;j++){
        const x=-32.7+j*7.26;
        arch(x,5.94,19.506,1.61,4.11,glass,tufa,.17);
        rect(x,5.91,19.54,.085,3.71,travertine);
        arch(x,17.4,9.14,1.73,2.94,glass,travertine,.17);
        box(x-3.52,-4,19.47,.72,16.95,.49,tufa);
        box(x-3.52,11.96,19.47,.9,.42,.71,travertine)
      }
    }
    local(15.71,25.44);
    cornice(0,9.19,0,21.98);
    for(let i=-2;i<=2;i++){
      const x=i*4;
      arch(x,-2.77,.04,2.53,6.45,deep,travertine,.23);
      arch(x,4.85,.04,1.23,2.79,glass,travertine,.13);
      rect(x,-2.77,.071,.18,5.41,bronze)
    }
    local(34.84,.82,P/2);
    for(const s of [-1,0,1]){
      const x=s*7.82;
      arch(x,1.32,.025,s?3.1:4.7,s?5.25:7.24,bronze,travertine,.36);
      for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)rect(x+i*.82,1.76+j*.91,.06,.71,.76,0x587065);
    }
    arch(0,12.93,.028,5.22,6.3,glass,travertine,.3);
    done('Duomo di Salerno',14.76-44.9/84450,40.67+1137.1/111050,121,.276)
  }
  function verdi(lon,lat,angle){
    const stucco=0xf0ac86,trim=0xffd0a6,base=0xaa8372,shade=0xbd7859,glass=0x46586a,entry=0x352e30;
    function medallion(x,y,z){
      const p=(j,r,e)=>[x+r*cos(j*P/7),y+r*sin(j*P/7),z+e];
      for(let j=0;j<14;j++){
        quad(p(j,.41,.09),p(j,.59,.09),p(j+1,.59,.09),p(j+1,.41,.09),trim);
        tri(p(j,.41,.09),p(j+1,.41,.09),[x,y,z+.23],j%4?0xd98b66:0xc67854)
      }
    }
    function window(x,z){
      const y=10.4;
      arch(x,y,z,2.7,6.45,glass,trim,.29);
      rect(x,y+4.9,z+.03,2.7,.1,entry);
      rect(x,y,z+.04,.11,4.9,entry);
      box(x,y-.23,z,3.8,.24,.68,trim);
      for(let j=-3;j<=3;j++)rect(x+j*.39,y,z+.36,.18,.77,trim);
      box(x,y+.73,z+.32,3.02,.16,.24,trim)
    }
    function wing(w,d,z){
      box(0,-5,z,w,6.46,d,base);
      box(0,1.46,z,w,8.02,d,0xde9571);
      box(0,9.48,z,w,9.88,d,stucco);
      for(const [y,h,ex,c] of [[1.38,.22,.21,trim],[8.95,.28,.26,shade],[9.2,.35,.64,trim],[9.55,.22,.42,shade],[9.77,.17,.34,trim],[16.92,.17,.24,trim],[18.76,.22,.36,shade],[19.17,.23,.74,trim],[19.4,.4,1.24,trim],[19.8,.24,.76,shade]]){
        box(0,y,z,w+ex,h,d+ex,c)
      }
    }
    wing(34,53,0);
    for(let i=0;i<2;i++){
      local(0,0,i*P);
      wing(17.5,6.5,29.4);
      for(let j=-1;j<=1;j++){
        const x=5.2*j;
        for(const a of [-1,1])medallion(x+a*2.15,15.46,32.73);
        window(x,32.69);
        arch(x,.05,32.7,3.85,7.61,entry,trim,.19);
        arch(x,.18,32.76,2.94,6.56,0x5d3633);
        arch(x,.25,32.78,2.56,6.22,0x4c676d);
        // Deep red theatre doors, fluted fanlights and brass pull handles.
        for(const s of [-1,1]){
          const X=x+s*.67;
          rect(X,.37,32.801,1.31,4.49,0x752d2c);
          rect(X,.64,32.81,1.02,1.91,0x542628);
          rect(X,2.84,32.82,1.01,1.74,0x385361);
          rect(X,4.16,32.83,1.01,.31,0x69818b);
          rect(X,2.84,32.84,.06,1.74,0xd4a15b);
          rect(x+s*.146,3.04,32.85,.074,.76,0xf2bc68);
          rect(x+s*1.52,1.22,32.83,.069,3.68,0xf9cd7e)
        }
        rect(x,4.86,32.83,2.96,.14,0xf4ba76);
        for(let l=0;l<=6;l++){
          const pt=(a,r)=>[x+r*cos(a),4.98+r*sin(a),32.83];
          quad(pt(l*P/6,.14),pt(l*P/6,1.24),pt(l*P/6+.038,1.24),pt(l*P/6+.038,.14),0xdca464)
        }
        box(x,7.53,32.68,.56,.67,.38,trim);
        for(let l=0;l<3;l++)box(x+(l-1)*1.48,17.41,32.66,.25,.49,.32,trim)
      }
      for(const sign of [-1,1]){
        for(const x of [2.57,7.79]){
          for(let j=1;j<=16;j++)rect(sign*x,1.39+j*.44,32.83,1.13,.063,shade);
          box(sign*x,1.45,32.67,1.06,5.25,.25,stucco);
          box(sign*x,6.5,32.68,1.33,.33,.41,trim);
          box(sign*x,9.9,32.71,.66,6.9,.27,trim);
          box(sign*x,16.58,32.72,1.2,.38,.45,trim)
        }
        window(12.5*sign,26.55);
        arch(12.5*sign,.14,26.56,3.77,6.9,entry,trim,.22);
        for(let j=0;j<3;j++)rect(12.5*sign+(j-1)*1.25,7.31,26.55,.7,1.04,glass)
      }
      for(let j=0;j<31;j++)box((j-15)*.56,18.75,32.83,.24,.45,.43,trim);
      tri([-9.1,20.04,32.69],[9.1,20.04,32.69],[0,22.07,32.69],stucco);
      for(const s of [-1,1]){
        const a=[0,22.07,32.92],b=[s*9.24,20.05,32.92],c=[s*9.24,20.05,26],d=[0,22.07,26];
        quad(a,b,c,d,0x9e5947);
        quad(a,b,[s*9.24,19.74,32.92],[0,21.76,32.92],trim)
      }
    }
    for(const s of [-1,1]){
      local(0,0,s*P/2);
      for(let i=-5;i<=5;i++){
        const x=i*4.68;
        window(x,17.045);
        for(let j=1;j<=16;j++)rect(x+1.98,1.39+j*.44,17.057,1.75,.058,shade);
        arch(x,1.48,17.04,2.38,4.5,glass,trim,.22);
        rect(x,1.48,17.08,.14,3.43,entry);
        for(let j=0;j<3;j++)rect(x+(j-1)*.92,7.04,17.06,.57,1.2,glass);
        box(x+2,9.93,17.08,.45,6.98,.2,trim)
      }
      for(let j=0;j<78;j++)box((j-38.5)*.67,18.73,17.17,.24,.49,.43,trim);
      for(const e of [-1,1]){
        window(e*29.57,8.81);
        arch(e*29.57,.14,8.83,3.6,6.9,entry,trim,.22)
      }
    }
    local(0,0);
    for(const s of [-1,1])quad([s*17.1,20.03,26.37],[s*17.1,20.03,-26.37],[0,23.5,-18.68],[0,23.5,18.68],0xbc6749);
    for(const s of [-1,1])tri([-17.1,20.03,26.37*s],[17.1,20.03,26.37*s],[0,23.5,18.68*s],0xb35e42);
    done('Teatro Giuseppe Verdi',lon,lat,11,angle)
  }
  // Portico, six waterfront blocks and upper loggias. Each bay is a true
  // radial section, so the two facades follow distinct, continuous arcs.
  function crescent(){
    const stone=0xefe4ce,roof=0xfff2d4,shadow=0xb9a892,deep=0x52636c,glass=0x49778b;
    const N=48,start=2.312,angle=3.186/N,ix=35,iz=35;
    function pt(i,r,y){return [ix+r*cos(start+i*angle),y,iz+r*sin(start+i*angle)]}
    function strip(i,j,r,R,y,h,c,ends=false){
      const a=pt(i,r,y),b=pt(j,r,y),d=pt(i,R,y),e=pt(j,R,y),A=pt(i,r,y+h),B=pt(j,r,y+h),D=pt(i,R,y+h),E=pt(j,R,y+h);
      quad(a,b,B,A,c);quad(d,D,E,e,c);quad(a,d,e,b,c);quad(A,B,E,D,c);
      if(ends){quad(a,A,D,d,c);quad(b,e,E,B,c)}
    }
    function front(i,j,r,y,h,c){
      quad(pt(i,r,y),pt(j,r,y),pt(j,r,y+h),pt(i,r,y+h),c)
    }
    for(let i=0;i<N;i++){
      const opening=(i%8===7&&i!==N-1);
      const H=opening?15.05:6.3;
      if(!opening){
        strip(i,i+1,82,94,-5.7,12.2,deep,true);
        strip(i,i+1,77.9,95.3,-5.6,5.87,shadow);
        strip(i,i+1,77.7,95.45,.17,.28,roof);
        for(let k=0;k<2;k++){
          front(i+.07+.47*k,i+.47+.47*k,81.89,.65,4.87,k?glass:0x5b8590);
          const u=i+.07+.47*k;
          front(u,u+.4,94.08,.65,4.9,k?glass:0x608390);
          front(u,u+.4,94.1,4.73,.65,0x87a9b5);
          front(u+.13,u+.16,94.12,1.05,4.49,0x274659);
          front(u+.32,u+.339,94.12,1.05,4.49,0x2d4d60);
          front(u,u+.4,94.12,3.83,.12,0xc0ad8e);
          front(u+.06,u+.125,94.135,2.44,1.29,(i+k)%3?0xeac292:0x84a6ac);
          front(u,u+.4,94.14,1.24,.15,0x304f5c);
          front(u+.02,u+.37,94.145,1.41,.4,i%3?0x849b9b:0xc2a984);
          front(u+.17,u+.19,94.15,2.06,1.09,0xbca16e)
        }
        front(i+.02,i+.98,94.17,5.51,.49,i%4===0?0x315965:0x655a54);
        front(i+.07,i+.93,94.18,5.51,.067,0xffdb94);
        strip(i,i+1,77.74,95.32,6.03,.82,stone,true);
        strip(i,i+1,77.72,95.36,6.83,.23,shadow)
      }
      strip(i,i+1,79.8,94.1,H,28.46-H,stone,opening||i===0||i===N-1);
      if(opening){
        strip(i,i+1,77.8,95,H-.35,.73,roof,true);
        for(let j=1;j<=4;j++)strip(i,i+1,78.25,95,H+j*2.9,.26,roof)
        // The tall openings through the outer perimeter lead to the
        // sea-facing piazza. Recessed soffits give each one real depth.
        for(let j=0;j<5;j++){
          const r=80+j*3.4;
          strip(i,i+1,r,r+.38,H-.61,.29,shadow);
          front(i+.39,i+.61,r+.42,H-.65,.15,0xffdda3)
        }
        for(const k of [.085,.915])strip(i+k-.045,i+k+.045,94.55,95.34,-5.5,H+5.25,roof,true)
      }
      // The public pavement on Via Stabia falls almost four metres from
      // the podium to the western end. Follow the curve down in treads
      // rather than leaving a blank wall below the shop windows.
      if(i<17){
        const n=20-Math.floor(i*.93);
        for(let j=0;j<n;j++){
          const r=95.41+j*.232,y=.38-j*.207;
          front(i,i+1,r+.232,y-.215,.215,j%4?0xb4a089:0x9d8d79);
          quad(pt(i,r,y),pt(i+1,r,y),pt(i+1,r+.234,y),pt(i,r+.234,y),j%3?stone:roof)
        }
      }
      for(let f=0;f<5;f++){
        const y=7.1+f*4.12;
        if(opening && f<2)continue;
        strip(i,i+1,77.92,95,y,.36,roof);
        front(i+.078,i+.922,79.67,y+.39,3.37,deep);
        front(i+.081,i+.92,94.19,y+.39,3.43,shadow);
        for(let k=0;k<2;k++){
          const left=i+.115+.406*k, right=left+.37;
          const tint=[glass,0x598391,0x73949d,0x436a80][(i*7+f*5+k)%4];
          front(left,right,79.61,y+.46,3.07,tint);
          front(left+.042,right-.042,94.28,y+.45,3.07,tint);
          front(left,right,79.56,y+2.94,.39,0x8eabb3);
          const blind=(i*17+f*7+k*3)%11;
          front(left+.041,right-.041,94.32,y+2.79,.73,0x819ca4);
          if(blind<3)front(left+.041,right-.041,94.34,y+1.96+blind*.36,1.56-blind*.36,blind?0xe4d6be:0xbdad95);
          front(left+.181,left+.205,94.38,y+.46,3.05,0xe6d6bc)
        }
        front(i,i+1,78.03,y+.4,.77,0x92aeb3);
        front(i,i+1,78.01,y+1.16,.11,stone);
        front(i,i+1,94.86,y+.42,.72,0x8b9fa1);
        front(i,i+1,94.88,y+1.14,.11,stone);
        front(i+.476,i+.524,94.92,y+.41,.76,0xdacdb7);
        if((i*3+f*7)%9<2){
          const left=i+(f%2?.18:.55);
          front(left,left+.24,95.01,y+.96,.34,0xad6c51);
          front(left-.042,left+.273,95.02,y+1.3,.26,0x447958);
          front(left+.054,left+.22,95.03,y+1.54,.12,(i+f)%3?0x71924d:0xdf7671)
        }
      }
      strip(i,i+1,77.8,95.34,27.56,.63,roof);
      strip(i,i+1,78.12,95.01,28.18,.23,shadow);
      strip(i,i+1,77.69,95.49,28.37,.67,stone);
      strip(i,i+1,78.23,94.87,29,.61,roof);
      strip(i,i+1,80.03,93,29.52,.38,0xcac0b2,true)
    }
    for(let i=0;i<=N;i++){
      const special=(i%8===0||i%8===7);
      const w=special ? .092 : .056;
      for(const r of [78.63,94.55]){
        strip(i-w,i+w,r-.57,r+.57,-5.7,12.03,stone,true);
        strip(i-w*1.22,i+w*1.22,r-.7,r+.7,5.56,.43,roof,true);
        if(special)strip(i-w,i+w,r-.66,r+.66,6.12,22.94,stone,true);
        else strip(i-w,i+w,r-.34,r+.34,6.71,21.02,roof,true)
      }
    }
    // Squared-off end wings facing Piazza della Libertà.
    for(const s of [-1,1]){
      const x=s>0?101:-24,z=s>0?-32:107;
      local(x,z,.692);
      box(0,-5,0,12.5,34.8,25.9,stone);
      for(const side of [-1,1]){
        local(x,z,.692+side*P/2);
        for(let j=-2;j<=2;j++){
          const q=j*4.77;
          rect(q,.37,6.29,4.48,5.56,deep);
          for(let k=-1;k<=1;k++)rect(q+k*1.35,.64,6.32,1.23,4.93,glass);
          for(let f=0;f<5;f++){
            const y=7.21+f*4.11;
            rect(q,y,6.32,4.12,3.41,shadow);
            for(let k of [-.89,.89])rect(q+k,y+.14,6.34,1.72,3.06,k>0?glass:0x668392)
          }
        }
        for(let f=0;f<6;f++)box(0,6.68+f*4.11,6.33,25.93,.44,.81,roof);
        for(let k of [-1,1])box(k*12.23,-4,6.35,.93,33.71,1.1,stone)
      }
      for(const d of [0,P]){
        local(x,z,.692+d);
        rect(0,-1.03,13.07,10.26,7.23,deep);
        for(let f=0;f<5;f++){
          for(let k=-1;k<=1;k++)rect(k*3.47,7.23+f*4.11,13.08,2.93,3.32,glass);
          box(0,6.8+f*4.11,13.1,12.6,.47,1.97,roof)
        }
        for(const k of [-1,1])box(k*5.73,-5,13.29,1,33.67,1.08,stone);
        box(0,28.11,13.29,12.68,.78,1.43,roof)
      }
      for(const d of [-P/2,P/2]){
        local(x,z,.692+d);
        for(let f=0;f<5;f++){
          for(let k=-2;k<=2;k++)rect(k*4.56,7.24+f*4.1,6.33,3.84,3.46,glass);
          box(0,6.81+f*4.1,6.48,25.93,.44,1.35,roof)
        }
      }
    }
    done('Crescent',14.7531326,40.6768829,35)
  }
  // Sculpted shell on Molo Manfredi, including the sweeping glass ribbon.
  function terminal(){
    local(1.63,-3.12);
    const ivory=0xf6f1dc,silver=0xd6d6c9,trim=0xe7e5df,side=0xb3bab7;
    // The asymmetric roof undulates in both directions. The coloured
    // tessellation echoes the blue-grey finish of the real shell.
    function roof(t,u){
      let h=11.76+1.23*sin(5*t+.24)+.77*sin(3*t-.6)*u-(1.14+.95*sin(t*4.8))*u*u;
      return [t*48.5,h,(13.8+1.13*sin(3.2*t-.55))*u+1.48*cos(3.8*t)]
    }
    const foot=(p,y)=>[p[0],p[1]+y,p[2]];
    const shades=[0xa8beca,0xb7c9cd,0xacc4d0,0x9dbac9,0xc0cbce,0x97b7c8,0xbdc9ce];
    for(let i=0;i<32;i++){
      const lo=i/16-1,hi=lo+1/16;
      for(let j=0;j<12;j++){
        const a=j/6-1,b=a+1/6;
        const A=roof(lo,a),B=roof(lo,b),C=roof(hi,b),D=roof(hi,a);
        quad(A,B,C,D,j===0||j===11?ivory:shades[(i*3+j*5+i*j)%7]);
        quad(foot(A,-.53),foot(D,-.53),foot(C,-.53),foot(B,-.53),silver);
        if(j===0)quad(A,D,foot(D,-.53),foot(A,-.53),ivory);
        if(j===11)quad(B,C,foot(C,-.53),foot(B,-.53),ivory);
        if(i===0)quad(A,B,foot(B,-.53),foot(A,-.53),ivory);
        if(i===31)quad(D,C,foot(C,-.53),foot(D,-.53),ivory)
      }
    }
    function hull(t,u){
      const R=roof(.84*t,.735*u);
      const H=6.2+1.12*t+.87*sin(t*4.5+u*.36);
      const s=R[2];
      return [[34*t,-3.66,s*.56],[37*t,1.96,s*.67],[39*t,H-.8,s*.85],[46*t,H-.2,s*1.36],[46*t,H+.16,s*1.36],[R[0],H+.18,R[2]],foot(R,-.49)]
    }
    // The approach along the pier is almost entirely below the eaves.
    // Follow the sloping shell with the lobby glazing and the soffit.
    const blend=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t)
    const raised=(a,h)=>[a[0]*1.003,a[1]+h,a[2]*1.008]
    function join(A,B,n,end=false){
      const windows=!end&&n>2&&n<25
      for(let j=0;j<6;j++){
        if(j===1&&windows)continue
        const col=j===5?(n%3===0?0x28617b:0x25546c):j===0?(n%3?0x4c727c:0x4d666b):[side,trim,side,ivory,ivory][j];
        quad(A[j],B[j],B[j+1],A[j+1],col);
      }
      const m=(a,b)=>a.map((v,k)=>v+.067*(b[k]-v));
      const off=p=>[p[0]*1.003,p[1],p[2]*1.005];
      quad(off(A[5]),off(m(A[5],B[5])),off(m(A[6],B[6])),off(A[6]),0x143240)
      // Glazed bays with a continuous transom, narrow mullions and
      // reflections of the water. Retain the solid tapered ends.
      if(windows){
        // Tile the twisted face once. Coplanar decals fall behind its
        // diagonal on bends and flicker in the mobile depth buffer.
        const point=(u,t)=>blend(blend(A[1],A[2],t),blend(B[1],B[2],t),u)
        const rows=[0,.07,.43,.46,.78,1],cols=[0,.035,.495,.525,.985,1]
        for(let i=0;i<5;i++)for(let j=0;j<5;j++){
          const a=cols[i],b=cols[i+1],h=rows[j],H=rows[j+1]
          const col=j===0||j===4?side:i%2===0||j===2?0x243f51:
            j===1?n%4===0?0x4c8792:0x406d80:n%4===1?0x58959e:0x629ba8
          quad(point(a,h),point(b,h),point(b,H),point(a,H),col)
        }
      }
      // Deck rail above the white lip. The lower shadow line and
      // inlaid lights track its curve, including around the bow.
      const rail=(a,b,h,H,col)=>{
        const p=(u,v)=>raised(blend(A[4],B[4],u),v)
        quad(p(a,h),p(b,h),p(b,H),p(a,H),col)
      }
      rail(0,1,.68,.75,0xacc2c5)
      rail(0,1,.24,.276,0x69888e)
      rail(0,.026,0,.7,0x415e6c)
      const underside=(u,t)=>foot(blend(blend(A[2],B[2],u),blend(A[3],B[3],u),t),-.045)
      const strip=(a,b,h,H,col)=>quad(underside(a,h),underside(b,h),underside(b,H),underside(a,H),col)
      strip(0,1,.915,.966,0xa0aaa6)
      strip(0,.012,.02,.915,0xb1baba)
      if(n%2===0)strip(.27,.73,.69,.76,0xffedb5)
    }
    for(const s of [-1,1]){
      for(let i=0;i<28;i++)join(hull(i/14-1,s),hull((i+1)/14-1,s),i);
      for(let i=0;i<8;i++)join(hull(s,i/4-1),hull(s,(i+1)/4-1),i,true)
    }
    // Access ramp and the two solid, tapered end balustrades.
    for(const s of [-1,1]){
      const z=4.5*s;
      quad([26,6.42,0],[26,6.42,z],[71,.11,z],[71,.11,0],trim);
      quad([26,7.3,z],[26,-4,z],[71,-4,z],[71,1.03,z],silver);
      quad([26,7.3,z],[26,7.3,z+s*.34],[71,1.03,z+s*.34],[71,1.03,z],ivory)
      const edge=(x,h)=>[x,7.3-(x-26)*6.27/45+h,z+s*.35]
      quad(edge(26,-.32),edge(71,-.32),edge(71,-.17),edge(26,-.17),0x6e8d95)
      for(let i=0;i<15;i++){
        const x=26+3*i
        quad(edge(x,-6),edge(x+.028,-6),edge(x+.028,-.32),edge(x,-.32),0xafb9b9)
      }
    }
    done('Stazione Marittima',14.7519905,40.6743636,19,1.228)
  }
  function castle(){
    const stone=0xb3916e,cream=0xe1bb90,dark=0x5c4a42;
    function rampart(x,z,X,Z,h,H,i){
      const dx=X-x,dz=Z-z,d=Math.hypot(dx,dz),a=Math.atan2(dz,dx);
      local(x,z,a);
      quad([0,-36,0],[d,-36,0],[d,H,0],[0,h,0],i%2?stone:0xc2a283);
      quad([0,h,0],[d,H,0],[d,H,-2.16],[0,h,-2.16],cream);
      quad([0,-36,-2.16],[d,-36,-2.16],[d,H,-2.16],[0,h,-2.16],0xa48261);
      if(i===12||i===13){
        // The eastern curtain is seen almost edge-on from the hairpin.
        // Battered stonework casts a rhythm of shadows on the long wall.
        for(const t of [.14,.39,.65,.9]){
          const x=d*t,y=h+(H-h)*t-2.6;
          const p=(s,v,f)=>[x+s*(1.82-.96*v),-34+(y+34)*v,(2.75-1.98*v)*f];
          quad(p(-1,0,1),p(1,0,1),p(1,1,1),p(-1,1,1),0xb89675);
          for(const s of [-1,1])quad(p(s,0,0),p(s,1,0),p(s,1,1),p(s,0,1),0x997655);
          quad(p(-1,1,0),p(1,1,0),p(1,1,1),p(-1,1,1),cream);
          box(x,y,.42,1.94,.27,.87,cream);
          for(let j=1;j<11;j++){
            const v=1-j*.081;
            quad(p(-.86,v,1.008),p(.87,v,1.008),p(.87,v+.008,1.008),p(-.86,v+.008,1.008),0x9b775e)
          }
        }
      }
      let n=Math.max(Math.floor(d/2.34),1);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,v=h+(H-h)*t;
        if((j+2*i)%6!==0)box(t*d,v-.46,-.55,1.13,1.03+.23*sin(i*8+j),1.2,cream);
        if(j%3===1)rect(t*d,v-3.85,.04,.32,1.2,dark);
        for(let l=0;l<4;l++){
          const idx=9*j+8*i+l*5;
          rect(t*d+sin(idx)*.5,v-1.6-l*2.35+cos(idx)*.7,.03,.87+sin(idx)*.51,.44,idx%3===0?0x997b60:0xcdb194)
        }
        // The visitor's road is much lower than the top of the fort.
        // The masonry needs to continue down to the actual approach.
        if(z+Z>4||x+X>48){
          for(let l=0;l<9;l++){
            const id=j*77+l*17+i;
            rect(t*d+sin(id)*.42,v-10-l*2.35+cos(id)*.38,.043,1.12+.4*cos(id),.58,l%2?0xa88867:0xc9a985)
          }
          if(j%4===2)rect(t*d,v-12.14,.058,.34,1.72,dark)
        }
      }
    }
    function masonry(w,d,h,start=1){
      const tx=cx,tz=cz,rot=Math.atan2(sa,ca);
      for(let j=0;j<4;j++){
        local(tx,tz,rot+j*P/2);
        const width=j%2?d:w,f=j%2?w:d;
        for(let row=0;row<8;row++){
          const y=start+(h-start)*(row+.16)/8;
          for(let k=0;k<Math.floor(width/1.82);k++){
            const l=j*16+k+row*2;
            rect(-width*.5+1.04+1.75*k+.18*cos(l),y,f*.5+.022,1.14+.27*sin(l),.37+.11*cos(l),[0xc6a27e,0xa98969,0xb89677,0xcdae8c,0xae8966][(l+row)%5])
          }
        }
        for(const s of [-1,1])for(let row=0;row<7;row++)rect(s*(width/2-.45),h-.71*row-.62,f/2+.033,row%2?.54:.86,.58,cream);
      }
      local(tx,tz,rot);
      box(0,h,0,w+.3,.31,d+.3,0xe3c39f)
    }
    const ring=[[-19,-40,15],[-38,-28,15],[-34,-24,14],[-56,-8,8],[-57,6,8],[-45,11,7],[-31,6,8],[0,16,10],[3,10,9],[9,11,9],[31,28,5],[50,45,-6],[65,31,-6],[27,-6,9]];
    for(let i=0;i<ring.length;i++){
      const [x,z,h]=ring[i],[X,Z,H]=ring[(i+1)%ring.length];rampart(x,z,X,Z,h,H,i)
    }
    local(-17,-18,.61);
    box(0,-12,0,26,32,14,0xcda77f);masonry(26,14,20,6);
    box(-6,-9,-3,13,35,12,0xc5a17b);
    box(-6,25.9,-3,13.2,.7,12.2,cream);
    for(let i=-2;i<=2;i++)arch(i*4.8,14,7.08,1.58,3.8,dark,cream,.14);
    for(let i=-1;i<=1;i++)arch(-6+3.4*i,21,3.08,.96,2.1,dark);
    local(3,-2,.39);
    box(0,-17,0,21,30.23,18,0xc49b78);masonry(21,18,13.23,5);
    for(let i=-2;i<=2;i++)arch(i*3.48,8.74,9.05,.94,2.25,dark);
    local(-46,-1,.3);box(0,-16,0,11,27.23,13,stone);masonry(11,13,11.23,3);
    local(26,7,.7);
    box(0,-18,0,23,26.8,14,0xd4ac84);masonry(23,14,8.8,-1);
    box(0,8.77,0,23.1,.38,14.4,cream);
    for(let i=-2;i<=2;i++)arch(i*3.8,4.04,7.06,1.34,2.84,dark);
    local(46,27,.73);
    box(0,-37,0,22,34,11,stone);masonry(22,11,-3,-9);
    box(-3,-34,3,7,34.34,7,cream);
    arch(-3,-5,6.54,1.9,3.6,dark);
    // The path climbing from the road terminates at the lower gate.
    local(31.35,30.96,-.389);
    box(0,-15,-1.23,4.14,9.3,2.52,stone);
    arch(0,-10.26,.072,2.29,3.55,0x3d302a,cream,.27);
    arch(0,-10.17,.094,1.99,3.26,0x664332);
    for(let i=-4;i<=4;i++)rect(i*.216,-10.23,.113,.035,2.57,0x422f28);
    for(let s of [-1,1]){
      for(let j=0;j<2;j++)rect(s*.53,-9.6+j*1.25,.126,.83,.11,0x302e30);
      box(s*1.72,-12,.01,.51,5.84,.37,0xcaab87)
    }
    box(0,-6.8,.12,.43,.57,.32,0xffddb4);
    box(0,-5.91,-1.24,4.46,.36,2.93,cream);
    done('Castello di Arechi',14.7548767,40.6844497,32)
  }
  function forte(){
    const plaster=0xc6b495,rock=0x9b8769,cap=0xd9c4a0,deep=0x514539;
    // The sea-facing tower and the buttresses remain compact on a rocky spur.
    const corners=[[-14,-36],[-13,2],[-15,8],[-11,10],[-12,47],[-14,50],[13,50],[9,30],[4,28],[4,17],[12,18],[15,14],[16,-20],[21,-21],[20,-26],[-3,-48],[-10,-45]];
    for(let i=0;i<corners.length;i++){
      const [x,z]=corners[i],[X,Z]=corners[(i+1)%corners.length];
      const d=Math.hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x);
      // The central rock shelf supports the masonry. It is intentionally
      // tapered, not a second building projected across the whole park.
      const shelf=([u,v],r,h)=>[u*r,h,v*r];
      const A=corners[i],B=corners[(i+1)%corners.length];
      quad(shelf(A,1.125,-14),shelf(B,1.125,-14),shelf(B,1.08,2),shelf(A,1.08,2),i%3?0x838356:0x9e9466);
      quad(shelf(A,1.08,2),shelf(B,1.08,2),shelf(B,1.01,4.7),shelf(A,1.01,4.7),rock);
      quad(shelf(A,1.02,4.6),shelf(B,1.02,4.6),shelf(B,.88,12.41),shelf(A,.88,12.41),i%2?plaster:0xbba888);
      tri(shelf(A,.88,12.4),shelf(B,.88,12.4),[0,12.4,0],rock);
      function slab(t,y){
        const scale=1.02-(y-4.6)/7.81*.14+.004;
        return [(x+(X-x)*t)*scale,y,(z+(Z-z)*t)*scale]
      }
      for(let j=0;j<10;j++)for(let k=0;k<Math.floor(d/1.72);k++){
        const l=i*13+k+j*2,u=1.72/d*(k+.12+.11*sin(l)),v=u+(1.15+.22*sin(l))/d;
        const h=4.77+j*.736,H=h+.38+.12*cos(l);
        const col=[0xbca784,0xbaa98c,0xcebd9a,0xa9937a,0xcab693][(l+j)%5];
        quad(slab(u,h),slab(v,h),slab(v,H),slab(u,H),col)
      }
      local(x*.88,z*.88,a);
      box(d*.44,12.26,0,d*.88+.32,.42,.71,cap);
      local(0,0);
      for(let j=1;j<d*.88;j+=2.76){
        const u=j/(d*.88),v=Math.min(1,u+.28/d);
        quad(slab(u,10.55),slab(v,10.55),slab(v,10.92),slab(u,10.92),deep)
      }
      local(0,0)
    }
    function block(x,z,w,d,h,c){
      box(x,3,z,w,h-3,d,c);
      box(x,h,z,w+.45,.41,d+.45,cap);
      box(x,h+.41,z,w-.46,.08,d-.46,0x9d8b73);
      for(let i=0;i<4;i++){
        local(x,z,i*P/2);
        const b=i%2?d:w,f=i%2?w:d;
        for(let j=0;j<6;j++){
          for(let k=0;k<Math.floor(b/1.55);k++){
            const idx=i+j*2+k;
            rect(-b*.5+1.02+k*1.52+.22*cos(idx),h-4.89+j*.71,f*.5+.03,.87+.11*sin(idx),.39,idx%2?0xa6937d:0xc9bb9a)
          }
        }
        for(let l=0;l<Math.floor(b/4);l++){
          const wx=-b/2+2+4*l;
          rect(wx,h-3.68,f/2+.1,1.21,1.69,deep);
          rect(wx,h-3.86,f/2+.12,1.74,.19,cap)
        }
      }
      local(0,0)
    }
    block(-1,37,18,11,17.1,plaster);
    block(-8,43,6.12,6.24,19.1,0xc0ad8e);
    block(-2,6,16,19,18.3,0xd3c2a8);
    block(4,-4,8.5,9.12,22.94,plaster);
    block(9,-21,9,10,16.91,0xbda381);
    block(-7,-28,9,12.18,16.4,plaster);
    done('Forte La Carnale',14.7801427,40.6712535,16,.266)
  }

  function stadio(){
    const light=0xf5ebca,red=0x963446,garnet=0x6d2535,concrete=0xbcaf98,steel=0x47535d;
    // Open seating bowl. Both tiers widen towards the top.
    function stand(w,width,radius,n,main){
      const p=(u,v,y)=>[(w+(width-w)*v)*u*.5,y,radius+v*32];
      function ribbon(a,b,y,h,c,l=-1,r=1){
        quad(p(l,a,y),p(r,a,y),p(r,b,h),p(l,b,h),c)
      }
      ribbon(0,.39,1,9,garnet);
      ribbon(.39,.39,9,11.4,light);
      ribbon(.39,1,11.4,25.9,main?red:0xeadcbb);
      ribbon(0,0,.03,1.12,0x98554c);
      ribbon(.57,1,9.6,24.5,concrete);
      for(let k=1;k<22;k++){
        if(k===9)continue;
        const t=k/22,y=k<9?1+t*8/.39:11.4+14.5*(t-.39)/.61;
        ribbon(t,t,y,y+.36,k<9?red:k%3?0xd4bf9e:light)
      }
      for(let i=0;i<=n;i++){
        const a=i/n*2-1;
        ribbon(0,.39,1.36,9.39,light,a-.014,a+.014);
        ribbon(.39,1,11.83,26.35,light,a-.014,a+.014);
        const x=width*a*.5;
        box(x,-2,radius+31.15,.84,27.28,1.22,concrete);
        box(x,9.1,radius+31.91,1.14,16.71,1.13,0xddd0af);
        if(i!==n){
          const dx=width/n;
          const sign=i%2===0?1:-1;
          const z=radius+32.58;
          const x1=sign===1?x:x+dx,x2=sign===1?x+dx:x;
          quad([x1,8.4,z],[x2,16.3,z],[x2,17.16,z],[x1,9.24,z],light);
          quad([x2,17.14,z],[x1,24.6,z],[x1,25.43,z],[x2,17.96,z],light)
        }
      }
      for(const h of [3.8,8.47,16.4,24.39,25.92])box(0,h,radius+31.47,width+1,.63,2.1,h===25.92?garnet:concrete);
      box(0,.27,radius+25.8,width*.91,7,5.1,main?red:0xac6c58);
      box(0,9.32,radius+26,width*.92,6,4.78,steel);
      if(main){
        box(0,22.59,radius+27.11,width*.64,3.8,5.6,0x426072);
        box(0,27.48,radius+21.41,width*.96,.91,23.44,light);
        for(let i=0;i<n;i++)box(width*(i/n-.47),26.65,radius+22,.68,.89,23.7,steel)
        // Match-day pennants on the trusses, paired with the claret
        // approaches below. A geometric ball reads without lettering.
        for(const x of [-width/3,0,width/3]){
          const z=radius+33.17;
          rect(x,13.4,z,6.32,12.46,garnet);
          tri([x-3.16,13.4,z],[x+3.16,13.4,z],[x,11.38,z],garnet);
          for(const side of [-1,1]){
            rect(x+side*2.85,13.4,z+.04,.18,12.46,light);
            rect(x+side*2.59,13.4,z+.04,.081,12.46,light)
          }
          const ball=(i,r,h)=>[x+r*sin(i*P/10),19.6+r*cos(i*P/10),z+h];
          for(let j=0;j<20;j++)tri(ball(j,2.1,.07),ball(j+1,2.1,.07),ball(0,0,.07),light);
          for(let j=0;j<20;j+=4){
            tri(ball(j,.87,.12),ball(j+4,.87,.12),ball(0,0,.12),garnet);
            quad(ball(j-1,2.1,.12),ball(j+1,2.1,.12),ball(j+.67,1.59,.12),ball(j-.67,1.59,.12),garnet);
            quad(ball(j-.18,.72,.12),ball(j+.18,.72,.12),ball(j+.13,1.66,.12),ball(j-.13,1.66,.12),garnet)
          }
        }
      }
      for(let k=0;k<4;k++){
        const x=(k-1.5)*width*.226,z=radius+32.49;
        box(x,-2.16,z,6.85,10,5.83,0x9f4e4e);
        for(let j=0;j<3;j++){
          box(x,1.1+2.42*j,z+2.26,7.17,.35,1.94,light);
          rect(x,.04+2.42*j,z+2.98,4.99,.91,steel)
        }
      }
    }
    for(let i=0;i<4;i++){
      local(0,0,i*P/2);
      if(i%2)stand(119,154,43,18,i===1);else stand(81,112,64,14,false)
    }
    // Outer gates and ticket kiosks along the western forecourt.
    local(-94,0,P/2);
    for(let i=-6;i<=6;i++){
      const x=i*9.5,gate=i%3===0;
      box(x,-1,0,9.34,1.42,.51,concrete);
      box(x-4.65,-.42,0,.29,4.21,.38,steel);
      box(x,3.47,0,9.55,.18,.28,steel);
      for(let j=-7;j<=7;j++)rect(x+j*.599,.4,.13,.087,3.1,steel);
      if(gate){
        box(x,3.58,0,9.42,1.6,.48,garnet);
        rect(x,4.91,.26,9.14,.11,light);
        for(let j=-1;j<=1;j++){
          box(x+j*2.69,.06,.24,.63,1.35,.76,steel);
          box(x+j*2.69,1.42,.22,.69,.14,.82,red);
          rect(x+j*2.69,3.97,.26,1.33,.54,light)
        }
      }
    }
    for(const s of [-1,1]){
      const x=s*35.4;
      box(x,-.95,4.3,6.4,4.1,3.2,garnet);
      box(x,3.06,4.3,7.36,.41,4.24,light);
      for(let j=-1;j<=1;j++){
        rect(x+j*1.87,1.06,5.92,1.55,1.64,steel);
        box(x+j*1.87,1.06,5.98,1.62,.12,.43,light)
      }
      tube(x,3.39,4.3,.085,.064,6.81,6,steel);
      for(let j=0;j<7;j++){
        const p=(u,v)=>[x+u*.44,10.17-.034*u+v,4.31+.24*sin(u*1.23)];
        quad(p(j,0),p(j+1,0),p(j+1,-1.85),p(j,-1.85),j===3?light:garnet)
      }
    }
    local(0,0);
    // Four tilted floodlight arrays.
    for(const s of [-1,1])for(const u of [-1,1]){
      local(0,0);
      const x=s*65,z=u*86;
      tube(x,-3,z,1.24,.57,45,8,steel);
      local(x,z,Math.atan2(x,-z));
      box(0,40,0,10.53,5.07,.72,steel);
      for(let i=0;i<7;i++)for(let j=0;j<3;j++)rect(1.38*(i-3),40.47+j*1.41,.4,1.13,1.12,0xfff9d9)
    }
    local(0,0);
    const field=(x,z,w,d,y,c)=>quad([x-w*.5,y,z-d*.5],[x-w*.5,y,z+d*.5],[x+w*.5,y,z+d*.5],[x+w*.5,y,z-d*.5],c);
    for(let i=0;i<14;i++)field(0,(i-6.5)*8.64,80.52,8.65,.66,i%2?0x4c9953:0x5ca95c);
    const mark=(x,z,w,d)=>field(x,z,w,d,.71,light);
    for(const s of [-1,1]){
      mark(34*s,0,.23,105);
      mark(0,52.5*s,68,.23);
      mark(0,36*s,40.3,.23);
      mark(0,47*s,18.32,.23);
      for(const t of [-1,1]){
        mark(20.15*t,44.25*s,.23,16.5);
        mark(9.16*t,49.75*s,.23,5.5);
        box(3.66*t,.67,52.5*s,.17,2.44,.17,light)
      }
      box(0,3.08,s*52.5,7.5,.18,.18,light)
    }
    mark(0,0,68,.23);
    for(let j=0;j<40;j++){
      const c=(i,r)=>[r*cos(i*P/20),.71,r*sin(i*P/20)];
      quad(c(j,9.08),c(j+1,9.08),c(j+1,9.3),c(j,9.3),light)
    }
    done('Stadio Arechi',14.8236448,40.6455241,102,-.402)
  }
  // Map coordinates in the same local metric grid used by the road mesh.
  function place(name,x,z,r,a=0){done(name,14.76+x/84450,40.67-z/111050,r,a)}
  function annunciation(){
    const stone=0xffedd2,ochre=0xffb16d,red=0xe58258,dark=0x3a4850;
    box(0,-5,0,14.6,20.7,37.5,ochre);
    box(0,14.95,0,15.31,.91,38,stone);
    box(0,-4,18.3,13.4,11.67,1.3,red);
    for(let i of [-5.45,-4.93,4.93,5.45])box(i,-2,19.2,.43,17.1,.64,stone);
    // Embossed copper leaves, two vacant marble niches and medallion.
    // The frontage is over a metre below the centre of the nave.
    for(let i=0;i<8;i++){
      const y=.035-.17*i,w=4.98+.13*i,z=19.26+.323*i;
      box(0,-1.69,z,w,1.72-.17*i,.333,0xbfa993);
      box(0,y-.05,z+.014,w+.055,.055,.345,stone)
    }
    rect(0,0,19.05,4.1,4.86,0x26373a);
    for(const side of [-1,1]){
      box(side*2.18,0,19.13,.42,4.8,.47,stone);
      box(side*2.18,0,19.17,.54,.56,.52,0xcdbca7);
      box(side*2.18,4.34,19.17,.57,.35,.55,stone);
      rect(.95*side,.045,19.075,1.86,4.48,0x527069);
      for(let j=0;j<4;j++)for(let k=0;k<2;k++){
        const x=side*(.515+.87*k),y=.2+1.06*j;
        rect(x,y,19.095,.795,.975,0x2d4645);
        rect(x,y+.092,19.114,.65,.82,(j+k)%2?0x477470:0x50736a);
        quad([x-.31,y+.49,19.136],[x,y+.86,19.136],[x+.31,y+.49,19.136],[x,y+.12,19.136],0x769281)
      }
      box(side*.114,1.14,19.17,.063,.54,.094,0xd3a459);
      const u=side*3.59;
      arch(u,1.2,19.03,1.12,2.7,0xa76449,stone,.19);
      arch(u,1.2,19.066,.9,2.48,0xd58c63);
      box(u,1.06,19.14,1.62,.22,.46,stone)
    }
    box(0,4.56,19.14,4.96,.29,.51,0xd3b69a);
    box(0,4.84,19.2,5.27,.17,.62,stone);
    const roundel=(i,r,z)=>[cos(i*P/10)*r,6.17+sin(i*P/10)*r,z];
    for(let i=0;i<20;i++){
      tri([0,6.17,19.05],roundel(i,.91,19.05),roundel(i+1,.91,19.05),0xb48f75);
      quad(roundel(i,.9,19.13),roundel(i,1.08,19.13),roundel(i+1,1.08,19.13),roundel(i+1,.9,19.13),stone)
    }
    tri([-.73,6.61,19.09],[-.18,6.18,19.09],[-.46,5.98,19.09],stone);
    tri([-.24,6.37,19.09],[-.05,5.68,19.09],[-.58,5.68,19.09],stone);
    tri([.27,6.22,19.09],[.61,5.66,19.09],[.04,5.66,19.09],stone);
    for(const d of [-1,1])arch(d*.22,6.285-d*.084,19.11,.22,.21,stone)
    arch(0,9.3,19.18,3.8,4.4,dark,stone,.26);
    arch(0,9.46,19.205,3.47,4.09,0x597881);
    for(let i=-1;i<=1;i++)rect(i*.85,9.46,19.23,.085,2.38,dark)
    for(let i=1;i<=3;i++)rect(0,9.41+i*.8,19.24,3.55,.09,dark)
    for(let i=1;i<6;i++){
      const point=(r,w)=>[r*cos(i*P/6)+w,11.8+r*sin(i*P/6),19.24]
      quad(point(0,-.055),point(0,.055),point(1.76,.055),point(1.76,-.055),dark)
    }
    box(0,9.11,19.18,4.43,.21,.56,stone);
    for(let y of [7.4,15.5])box(0,y,18.76,14.3,.51,1.89,stone);
    tri([-7,16,19],[7,16,19],[0,19.3,19],stone);
    tri([-5.4,16.3,19.1],[5.4,16.3,19.1],[0,18.63,19.1],red);
    // Glazed dome with alternating yellow and turquoise lozenges.
    const z=4;
    tube(0,15.6,z,6.43,6.43,5,16,ochre);
    for(let i=0;i<8;i++){
      local(0,z,i*P/4);arch(0,16.1,6.38,1.44,3.63,dark,stone,.19);
      box(2.1,15.6,6,.49,4.8,.61,stone)
    }
    local(0,0);
    tube(0,20,z,6.87,6.87,.76,32,stone);
    const dome=(i,j)=>{
      const a=i/32*P*2,t=j/11*P*.469,r=6.55*cos(t);
      return [r*cos(a),20.75+7.61*sin(t),z+r*sin(a)]
    };
    for(let i=0;i<32;i++)for(let j=0;j<11;j++){
      const v=dome(i,j),w=dome(i+1,j),u=dome(i,j+1),t=dome(i+1,j+1);
      const c=(i+j)%2?0x0b928f:0xffb820,d=i%4===0?0xfff0ba:(i-j)%2?0xf9d348:0x195597;
      tri(v,w,u,c);tri(w,t,u,d)
    }
    for(let i=0;i<8;i++)for(let j=0;j<11;j++)quad(dome(4*i,j),dome(4*i+.15,j),dome(4*i+.15,j+1),dome(4*i,j+1),stone);
    tube(0,27.87,z,1.74,1.74,.35,12,stone);tube(0,28.22,z,1.43,1.43,2.77,12,ochre);
    tube(0,30.99,z,1.58,.22,1.88,12,0x458974);
    box(0,32.7,z,.14,1.49,.14,dark);box(0,33.42,z,.88,.13,.14,dark);
    // Clock tower on the Via Portacatena side of the complex.
    const tx=-8.55,tz=-15;
    for(let i=0;i<4;i++){
      const y=[-4,9,16,23][i],w=6.4-i*.38,h=i===0?13:7;
      box(tx,y,tz,w,h,w,i%2?red:ochre);
      for(let j=0;j<4;j++){
        local(tx,tz,j*P/2);
        arch(0,y+h-5.7,w/2+.03,2.55,4.28,i===2?0xae6848:dark,stone,.23);
        for(let s of [-1,1]){
          box(s*(w/2-.63),y,w/2,.67,h,.47,stone);
          box(s*(w/2-.63),y+h-.97,w/2,.91,.33,.74,stone)
        }
        if(i===2){
          const pt=(k,r,d)=>[r*cos(k*P/12),y+3.46+r*sin(k*P/12),w/2+d];
          for(let k=0;k<24;k++){
            tri(pt(k,1.44,.27),pt(k+1,1.44,.27),pt(k,0,.27),stone);
            if(k%2===0)quad(pt(k,1.31,.31),pt(k+.2,1.31,.31),pt(k+.2,1.08,.31),pt(k,1.08,.31),dark)
          }
          tri(pt(4,.98,.33),pt(9,.08,.33),pt(21,.08,.33),dark);tri(pt(11,.73,.33),pt(4,.09,.33),pt(16,.09,.33),dark)
        }
      }
      local(0,0);box(tx,y+h-.59,tz,w+.87,.59,w+.87,stone)
    }
    tube(tx,30,tz,2.94,1.26,1.56,8,stone);tube(tx,31.56,tz,1.26,1.93,1.1,8,red);
    tube(tx,32.66,tz,1.93,.19,2.46,8,ochre);box(tx,35.04,tz,.2,1.82,.2,0x846645);
    box(tx,36,tz,1.22,.19,.2,0x846645);
    place('SS. Annunziata',-511,-1036,32,.119)
  }
  function embarcadero(){
    const trim=0xfff3d9,blue=0x297899,glass=0x5ba3b0;
    box(0,-2,0,44,2.73,7.4,trim);
    box(0,.73,0,43.6,3.52,6.96,glass);
    for(let x=-21.8;x<22;x+=2.72)for(let s of [-1,1])box(x,.76,s*3.58,.24,3.53,.24,trim);
    box(0,4.2,0,45,.58,8.42,trim);box(0,4.51,0,45.1,.12,8.48,blue);
    for(let s of [-1,1]){
      box(0,5.7,s*3.97,44,.12,.12,trim);
      for(let i=-11;i<=11;i++)box(i*2,4.76,s*3.97,.077,.94,.077,blue);
      for(let k=-3;k<=3;k++){
        const x=k*6.13;
        tube(x,4.7,0,.06,.06,2.26,6,blue);
        for(let i=0;i<12;i++){
          const p=i=>[x+2.86*cos(i*P/6),6.8,2.86*sin(i*P/6)];
          if(s===1)tri([x,7.88,0],p(i),p(i+1),i%2?trim:blue)
        }
      }
    }
    place('Embarcadero',-5,-784,32,.402)
  }
  function caduti(){
    const bronze=0x315453,marble=0xead8b9;
    for(let i=0;i<3;i++)tube(0,i*.25,0,3.64-i*.49,3.64-i*.49,.25,6,marble);
    for(let i=0;i<14;i++){
      const a=2*P*i/14;local(4.35*sin(a),4.35*cos(a),-a);
      tube(0,-.21,0,.14,.12,.93,6,bronze)
    }
    local(0,0);
    for(let s of [-1,1]){
      quad([0,.75,-1.34],[s*1.41,.75,1.1],[s*1.41,3.39,1.1],[0,4.32,-2.14],marble);
      tri([0,4.32,-2.14],[s*1.41,3.39,1.1],[0,3.39,1.1],marble);
      local(0,0,s*.56);
      box(s*.4,.79,1.8,.62,.15,.14,bronze)
    }
    local(0,0);box(0,.69,1.19,2.7,2.75,.2,marble);box(0,.94,1.36,.19,2.85,.19,bronze);
    box(0,3.06,1.38,1.34,.19,.19,bronze);
    place('Ai caduti del mare',705,-507,9,.48)
  }
  function municipio(){
    const stone=0xffeed4,sand=0xdfbd95;
    // On the approach along the waterfront the line of sight grazes the
    // arches. Keep the piers slim in depth and shade their inner cheeks.
    function pier(x,y,w,h,d,c,shade){
      const l=x-w/2,r=x+w/2,z=1.2+d*.18,b=z-d;
      rect(x,y,z,w,h,c);
      rect(x,y,b,w,h,shade);
      for(const v of [l,r])quad([v,y,b],[v,y,z],[v,y+h,z],[v,y+h,b],shade);
      quad([l,y+h,b],[l,y+h,z],[r,y+h,z],[r,y+h,b],c)
    }
    for(let i=0;i<16;i++){
      let x=-30+i*4;
      pier(x,-.61,.68,3.32,.37,stone,0x925f4b);
      pier(x,-.72,.91,1.03,.54,sand,0x7f5a4a);
      pier(x,.31,.89,.1,.51,stone,0x93624e);
      pier(x,2.54,.87,.19,.52,stone,0x89553e);
      pier(x,2.73,.98,.12,.58,sand,0x946650);
      rect(x,2.72,1.2,.66,2.72,sand);
      if(i<15){
        // Deep, shaded shop bays make the arcade readable from the road.
        box(x+2,-1.45,-.79,3.52,6.83,.21,0x514041);
        box(x+2,.06,-.66,2.49,3.35,.17,0x304350);
        for(let s of [-1,0,1])box(x+2+s*1.15,.04,-.52,.083,3.35,.13,0x986c49);
        box(x+2,2.55,-.52,2.44,.106,.13,0xf2c98b);
        for(let j=0;j<8;j++){
          const p=(j,top=false)=>[x+2-1.67*cos(j*P/8),top?5.43:2.72+1.55*sin(j*P/8),1.2];
          const lip=k=>[x+2-1.87*cos(k*P/8),2.72+1.76*sin(k*P/8),1.24];
          const back=k=>[...p(k).slice(0,2),-.52];
          quad(p(j),p(j+1),p(j+1,true),p(j,true),sand);
          quad(p(j),p(j+1),lip(j+1),lip(j),stone);
          quad(p(j),p(j+1),back(j+1),back(j),0xad7e5d)
        }
      }
    }
    box(0,5.34,0,61.32,.42,3.37,stone);
    box(0,5.76,0,61.12,.15,3.17,sand);
    for(let i=-1;i<=1;i++) {
      let x=i*6;
      tube(x,-.1,2.42,.09,.054,12.5,6,0xb4966d);
      for(let j=0;j<6;j++){
        const p=(k,y)=>[x+k*.51,12.24+y-k*.095,2.46+.33*sin(k*1.28)];
        quad(p(j,0),p(j+1,0),p(j+1,-2),p(j,-2),i===0?[0x128564,0xfffcf4,0xd03132][j>>1]:i===1?0x21498e:0x792744)
      }
    }
    place('Portico del Municipio',-333,-917.76,36,-.104)
  }
  annunciation();
  embarcadero();
  caduti();
  municipio();
  terminal();
  crescent();
  verdi(14.7523574,40.6787978,.105);
  campanile(14.7597478,40.679964,.261);
  duomo();
  castle();
  forte();
  stadio();
  return out
}
