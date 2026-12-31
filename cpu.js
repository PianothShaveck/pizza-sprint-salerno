import * as T from './three.module.js';

// Software fallback for WebViews without a WebGL2 context. The same geometry,
// camera, light and texture data are used as on the accelerated path.
const gamma = new Uint8Array(8193), linear = new Float32Array(256);
for (let i=0; i<=8192; ++i) {
  const x = i/8192;
  gamma[i] = Math.round(255*(x<=0.0031308 ? x*12.92 : 1.055*x**(1/2.4)-0.055));
}
for (let i=0; i<256; ++i) {
  const x = i/255;
  linear[i] = x<=0.04045 ? x/12.92 : ((x+0.055)/1.055)**2.4;
}

function readTexture(map,levels=true) {
  const img=map.image, w=img.width, h=img.height;
  let bytes;
  if (ArrayBuffer.isView(img.data)) bytes=img.data;
  else if (img.getContext && img.getContext('2d')) bytes=img.getContext('2d').getImageData(0,0,w,h).data;
  else {
    const tmp=document.createElement('canvas');
    tmp.width=w; tmp.height=h;
    const c=tmp.getContext('2d',{willReadFrequently:true});
    c.drawImage(img,0,0);
    bytes=c.getImageData(0,0,w,h).data;
  }
  const words=new Uint32Array(bytes.buffer,bytes.byteOffset,w*h);
  const mip=[{w,h,bytes,words}];
  if(levels && map.generateMipmaps) {
    // Mip levels reduce flicker on distant tiled building façades.
    for(let i=0; i<8; i++) {
      const prev=mip[i], s=prev.w;
      if(s<4 || prev.h<4)break;
      const W=s>>1,H=prev.h>>1,a=prev.words,dst=new Uint32Array(W*H);
      const mask=0xff00ff;
      for(let y=0,d=0;y<H;y++)for(let x=0;x<W;x++){
        const f=2*y*s+2*x;
        // Exact 2×2 box filter in two independent 16-bit lanes.
        const p=a[f],q=a[f+1],r=a[f+s],t=a[f+s+1];
        const rb=(p&mask)+(q&mask)+(r&mask)+(t&mask)+0x20002;
        const ga=(p>>>8&mask)+(q>>>8&mask)+(r>>>8&mask)+(t>>>8&mask)+0x20002;
        dst[d++]=(rb>>>2&mask)|(ga<<6&0xff00ff00);
      }
      mip.push({w:W,h:H,bytes:new Uint8ClampedArray(dst.buffer),words:dst});
    }
  }
  return {version:map.version, mip};
}

// Draw batches are stored in street order. Bounding small contiguous runs of
// triangles lets us discard the houses behind the camera before transforming
// their vertices. The geometry is immutable apart from the BufferAttribute
// version, which invalidates this cache.
const chunk=32*3;
function boundsOf(pos){
  const p=pos.array, bounds=new Float32Array(Math.ceil(pos.count/chunk)*6);
  for(let i=0,k=0;i<p.length;i+=chunk*3){
    const end=Math.min(p.length,i+chunk*3);
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
    for(let j=i;j<end;j+=3){
      const x=p[j],y=p[j+1],z=p[j+2];
      x0=Math.min(x,x0);x1=Math.max(x,x1);
      y0=Math.min(y,y0);y1=Math.max(y,y1);
      z0=Math.min(z,z0);z1=Math.max(z,z1);
    }
    bounds[k++]=(x1+x0)*.5;bounds[k++]=(y1+y0)*.5;bounds[k++]=(z1+z0)*.5;
    bounds[k++]=(x1-x0)*.5+.002;bounds[k++]=(y1-y0)*.5+.002;bounds[k++]=(z1-z0)*.5+.002;
  }
  return {version:pos.version,bounds};
}
function inView(box,i,planes){
  const x=box[i],y=box[i+1],z=box[i+2],a=box[i+3],b=box[i+4],c=box[i+5];
  for(let n=0;n<6;n++){
    const p=planes[n],v=p.normal;
    if(v.x*x+v.y*y+v.z*z+p.constant+Math.abs(v.x)*a+Math.abs(v.y)*b+Math.abs(v.z)*c<0)return false;
  }
  return true;
}

const rankOpaque=(a,b)=>a.order-b.order || Math.abs(a.dist)-Math.abs(b.dist);
const rankTransparent=(a,b)=>a.order-b.order || b.dist-a.dist;
// floor(log2(footprint) / 2 + .3) is the IEEE exponent of
// footprint * 2^.6, divided by two. Avoid a transcendental per texel.
const footprint32=new Float32Array(1), bits32=new Int32Array(footprint32.buffer);
const slot=()=>({x:0,y:0,z:0,q:0,r:0,g:0,b:0,a:0,u:0,v:0});

export class CPURenderer {
  constructor({canvas}) {
    this.domElement=canvas;
    this.ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
    this.scale=1;
    this.info={render:{calls:0,triangles:0,frame:0}};
    this.textures=new WeakMap();
    this.screen=new Float32Array(1024);
    this.flags=new Uint8Array(256);
    this.frustum=new T.Frustum();
    this.bounds=new WeakMap();
    this.localFrustum=new T.Frustum();
    this.localClip=new T.Matrix4();
    this.view=new T.Matrix4();
    this.mv=new T.Matrix4();
    this.normal=new T.Matrix3();
    this.pos=new T.Vector3();
    this.target=new T.Vector3();
    this.opaque=[];this.translucent=[];this.slots=[];
    this.a=slot();this.b=slot();this.c=slot();this.d=slot();this.e=slot();
    this.ambient=new Float64Array(12);
    this.sources=new Float64Array(6*8);
    this.clearColor=new T.Color(0);
    this.setSize(canvas.width||1,canvas.height||1,false);
  }
  setClearColor(value) {this.clearColor.set(value)}
  setPixelRatio(ratio) {this.scale=ratio;this.setSize(this.logicalW,this.logicalH,false)}
  getPixelRatio(){return this.scale}
  getSize(v){return v.set(this.logicalW,this.logicalH)}
  setSize(w,h,updateStyle=true) {
    this.logicalW=w; this.logicalH=h;
    const canvas=this.domElement;
    if(updateStyle && canvas.style){canvas.style.width=w+'px';canvas.style.height=h+'px'}
    w=Math.max(1,w*this.scale|0);h=Math.max(1,h*this.scale|0);
    if(this.w===w&&this.h===h)return;
    canvas.width=this.w=w;canvas.height=this.h=h;
    this.image=this.ctx.createImageData(w,h);
    this.pixels=this.image.data;
    this.rgba=new Uint32Array(this.pixels.buffer);
    this.depth=new Float32Array(w*h);
    this.sky=null;
  }
  texture(map) {
    let tex=this.textures.get(map);
    if (!tex || tex.version!==map.version){
      tex=readTexture(map);this.textures.set(map,tex);
    }
    return tex;
  }
  background(bg){
    if(bg?.isTexture && bg.image) {
      const {x:u,y:v}=bg.offset,{x:s,y:t}=bg.repeat;
      if(!this.sky || this.sky.tex!==bg || this.sky.version!==bg.version ||
         u!==this.sky.u || v!==this.sky.v || s!==this.sky.s || t!==this.sky.t) {
        if(!this.skySource||this.skySource.tex!==bg||this.skySource.version!==bg.version){
          this.skySource={tex:bg,version:bg.version,source:readTexture(bg,false).mip[0]};
        }
        const {w,h,words:src}=this.skySource.source;
        // Match the horizontal panorama transform used by WebGL. Keeping
        // one row lookup table avoids a modulo per pixel and frame-sized
        // allocations when the rider turns their head.
        const sky=this.sky??={dst:new Uint32Array(this.w*this.h),cols:new Uint32Array(this.w)};
        const {dst,cols}=sky;
        const repeat=bg.wrapS===T.RepeatWrapping;
        for(let x=0;x<this.w;x++){
          const a=u+(x+.5)*s/this.w;
          cols[x]=Math.floor(w*(repeat?a-Math.floor(a):Math.max(0,Math.min(1-1/w,a))));
        }
        let last=-1;
        for(let y=0, p=0; y<this.h; y++) {
          const row=Math.max(0,Math.min(h-1,Math.floor(h*(1-v-t+(y+.5)*t/this.h))))*w;
          if(row===last){dst.copyWithin(p,p-this.w,p);p+=this.w;continue}
          for(let x=0; x<this.w; x++) dst[p++]=src[row+cols[x]]|0xff000000;
          last=row;
        }
        sky.tex=bg;sky.version=bg.version;sky.u=u;sky.v=v;sky.s=s;sky.t=t;
      }
      this.rgba.set(this.sky.dst);
    } else {
      const rgb=(bg?.isColor?bg:this.clearColor).getHex();
      this.rgba.fill((rgb>>16)|(rgb&0xff00)|((rgb&255)<<16)|0xff000000);
    }
    this.depth.fill(0);
  }
  addLight(o){
    const c=o.color, p=this.pos.setFromMatrixPosition(o.matrixWorld);
    const k=o.intensity/Math.PI, A=this.ambient;
    if(o.isDirectionalLight && this.lightCount<8) {
      const L=this.sources, i=6*this.lightCount++;
      p.sub(this.target.setFromMatrixPosition(o.target.matrixWorld)).normalize();
      L[i]=p.x; L[i+1]=p.y; L[i+2]=p.z;
      L[i+3]=k*c.r; L[i+4]=k*c.g; L[i+5]=k*c.b;
    } else if (o.isHemisphereLight) {
      p.normalize();
      const g=o.groundColor;
      const r=(c.r-g.r)*k*.5, b=(c.b-g.b)*k*.5, v=(c.g-g.g)*k*.5;
      A[0]+=(c.r+g.r)*k*.5; A[1]+=(c.g+g.g)*k*.5; A[2]+=(c.b+g.b)*k*.5;
      A[3]+=r*p.x; A[4]+=v*p.x; A[5]+=b*p.x;
      A[6]+=r*p.y; A[7]+=v*p.y; A[8]+=b*p.y;
      A[9]+=r*p.z; A[10]+=v*p.z; A[11]+=b*p.z;
    } else if (o.isAmbientLight) {
      A[0]+=k*c.r;A[1]+=k*c.g;A[2]+=k*c.b;
    }
  }
  submit(mesh,mat,dist,first,last) {
    if(!mat||!mat.visible || first>=last || (mat.transparent&&mat.opacity<=0))return;
    const i=this.opaque.length+this.translucent.length;
    const s=this.slots[i] || (this.slots[i]={});
    s.mesh=mesh;s.mat=mat;s.dist=dist;s.order=mesh.renderOrder;
    s.first=first;s.last=last;
    (mat.transparent?this.translucent:this.opaque).push(s);
  }
  render(scene,camera) {
    if(scene.matrixWorldAutoUpdate!==false)scene.updateMatrixWorld();
    if(!camera.parent)camera.updateMatrixWorld();
    this.camera=camera;
    this.background(scene.background);
    this.frustum.setFromProjectionMatrix(this.view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    this.opaque.length=this.translucent.length=this.lightCount=0;this.ambient.fill(0);
    this.info.render.calls=this.info.render.triangles=0;this.info.render.frame++;
    const fog=scene.fog, fogHex=fog?.color.getHex()||0;
    this.fogR=fogHex>>16;this.fogG=fogHex>>8&255;this.fogB=fogHex&255;
    this.fogNear=fog?.near??1e12;this.fogRange=fog ? 1/(fog.far-fog.near) : 0;
    this.fogDensity=fog?.density ?? 0;
    this.near=camera.near;this.far=camera.far;
    this.minQ=1/this.far;
    const pm=camera.projectionMatrix.elements;
    this.fx=pm[0]*this.w*.5;this.fy=-pm[5]*this.h*.5;
    this.cx=(1-pm[8])*this.w*.5;this.cy=(1+pm[9])*this.h*.5;
    scene.traverseVisible(o=>{
      if(!camera.layers.test(o.layers))return;
      if(o.isLight){this.addLight(o);return}
      if(!o.isMesh || !o.geometry?.attributes.position || !o.material)return;
      const g=o.geometry;
      if(o.frustumCulled && !this.frustum.intersectsObject(o))return;
      if(!g.boundingSphere)g.computeBoundingSphere();
      const center=g.boundingSphere.center;
      const dist=-this.pos.copy(center).applyMatrix4(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z;
      const m=o.material, start=g.drawRange.start, end=Math.min(g.index?g.index.count:g.attributes.position.count,start+g.drawRange.count);
      if(Array.isArray(m)){
        for(const group of g.groups)this.submit(o,m[group.materialIndex],dist,Math.max(start,group.start),Math.min(end,group.start+group.count));
      }else this.submit(o,m,dist,start,end);
    });
    this.opaque.sort(rankOpaque);this.translucent.sort(rankTransparent);
    for(const s of this.opaque)this.draw(s);
    for(const s of this.translucent)this.draw(s);
    this.ctx.putImageData(this.image,0,0);
    // Drop references to meshes that a moving camera no longer needs.
    for(let i=this.opaque.length+this.translucent.length;i<this.slots.length;i++){
      this.slots[i].mesh=this.slots[i].mat=null;
    }
  }
  project(pos,first,last) {
    if(this.flags.length<last){
      const size=Math.max(this.flags.length*2,last);
      this.flags=new Uint8Array(size);this.screen=new Float32Array(size*4);
    }
    const p=pos.array, out=this.screen, flag=this.flags, m=this.mv.elements;
    const fx=this.fx,fy=this.fy,cx=this.cx,cy=this.cy,W=this.w,H=this.h;
    const near=this.near,far=this.far;
    for(let i=first,j=i*3,t=i*4;i<last;i++,j+=3,t+=4){
      const x=p[j],y=p[j+1],z=p[j+2];
      const u=fx*(m[0]*x+m[4]*y+m[8]*z+m[12]);
      const v=fy*(m[1]*x+m[5]*y+m[9]*z+m[13]);
      const d=-(m[2]*x+m[6]*y+m[10]*z+m[14]);
      if(d<near){
        out[t]=u;out[t+1]=v;out[t+2]=d;out[t+3]=0;
        // Test in homogeneous space even behind the near plane. A whole
        // triangle outside a side plane can skip clipping and shading.
        flag[i]=16|(u< -cx*d?1:0)|(u>=(W-cx)*d?2:0)|(v< -cy*d?4:0)|(v>=(H-cy)*d?8:0);
      }else{
        const q=1/d, a=u*q+cx, b=v*q+cy;
        out[t]=a;out[t+1]=b;out[t+2]=d;out[t+3]=q;
        flag[i]=(a<0?1:a>=W?2:0)|(b<0?4:b>=H?8:0)|(d>far?32:0);
      }
    }
  }
  draw(s){
    const {mesh,mat,first,last}=s;
    const geo=mesh.geometry, att=geo.attributes, indices=geo.index?.array;
    this.info.render.calls++;this.info.render.triangles+=(last-first)/3;
    this.mv.multiplyMatrices(this.camera.matrixWorldInverse,mesh.matrixWorld);

    this.normals=null;
    if(!mat.isMeshBasicMaterial) {
      if(!att.normal)geo.computeVertexNormals();
      this.normals=att.normal.array;
      this.normal.getNormalMatrix(mesh.matrixWorld);
    }
    this.flip=mesh.matrixWorld.determinant()<0?-1:1;
    this.side=mat.side;
    this.mr=mat.color.r;this.mg=mat.color.g;this.mb=mat.color.b;
    this.er=mat.emissive?mat.emissive.r*mat.emissiveIntensity:0;
    this.eg=mat.emissive?mat.emissive.g*mat.emissiveIntensity:0;
    this.eb=mat.emissive?mat.emissive.b*mat.emissiveIntensity:0;
    this.colors=mat.vertexColors&&att.color?att.color.array:null;
    this.cc=att.color?.itemSize||3;
    this.cd=att.color?.normalized?(this.colors instanceof Uint8Array?1/255:1/65535):1;
    this.blend=mat.transparent;this.opacity=mat.opacity;this.threshold=mat.alphaTest;
    this.test=mat.depthTest;this.write=mat.depthWrite;this.fog=mat.fog;
    this.bias=mat.polygonOffset?-mat.polygonOffsetUnits*6e-8/this.near:0;
    this.slope=mat.polygonOffset?-mat.polygonOffsetFactor:0;
    this.map=null;this.filter=false;
    if(mat.map?.image && att.uv) {
      const map=mat.map;
      // Defer canvas readback until a visible triangle samples this map.
      this.map=map;this.mip=null;
      this.filter=mat.isMeshBasicMaterial && !mat.transparent && !mat.alphaTest &&
        mat.depthTest && mat.depthWrite && !mat.polygonOffset && !this.colors &&
        mat.color.r===1 && mat.color.g===1 && mat.color.b===1 && !this.fogDensity &&
        map.wrapS===T.ClampToEdgeWrapping && map.wrapT===T.ClampToEdgeWrapping &&
        map.magFilter===T.LinearFilter && map.colorSpace===T.SRGBColorSpace;
      this.uv=att.uv.array;
      this.wrapX=map.wrapS===T.RepeatWrapping;this.wrapY=map.wrapT===T.RepeatWrapping;
      this.flipY=map.flipY;this.srgb=map.colorSpace===T.SRGBColorSpace;
      if(map.matrixAutoUpdate)map.updateMatrix();
      this.uvM=map.matrix.elements;
    }
    // A single mesh may cover an entire block of the city. Partition
    // unindexed static geometry only; the scooter and cars are indexed.
    const pos=att.position;
    if(!indices && !first && last===pos.count && last>=chunk*4){
      let cached=this.bounds.get(pos);
      if(!cached || cached.version!==pos.version){
        cached=boundsOf(pos);this.bounds.set(pos,cached);
      }
      const box=cached.bounds;
      const planes=this.localFrustum.setFromProjectionMatrix(this.localClip.multiplyMatrices(this.view,mesh.matrixWorld)).planes;
      let start=-1;
      for(let j=0,i=0;j<last;j+=chunk,i+=6){
        if(inView(box,i,planes)){
          if(start===-1)start=j;
        }else if(start>=0){
          this.project(pos,start,j);this.faces(start,j,null);start=-1;
        }
      }
      if(start!==-1){this.project(pos,start,last);this.faces(start,last,null)}
    }else{
      this.project(pos,indices?0:first,indices?pos.count:last);
      this.faces(first,last,indices);
    }
  }
  faces(first,last,indices){
    const flags=this.flags, p=this.screen;
    const N=this.normals,C=this.colors,single=!indices && !this.map && this.cc===3;
    for(let j=first;j<last-2;j+=3){
      const i=indices?indices[j]:j, k=indices?indices[j+1]:j+1, l=indices?indices[j+2]:j+2;
      if(flags[i]&flags[k]&flags[l])continue;
      if((flags[i]|flags[k]|flags[l])&16){this.clipNear(i,k,l);continue}
      const u=i*4,v=k*4,w=l*4;
      const ax=p[u],bx=p[v],cx=p[w],ay=p[u+1],by=p[v+1],cy=p[w+1];
      const area=((bx-ax)*(cy-ay)-(cx-ax)*(by-ay))*this.flip;
      const face=area>0?-1:1;
      if((face<0&&this.side===T.FrontSide)||(face>0&&this.side===T.BackSide)||Math.abs(area)<.015)continue;
      if(Math.ceil(Math.min(ay,by,cy)-.5)>=Math.ceil(Math.max(ay,by,cy)-.5)||
         Math.ceil(Math.min(ax,bx,cx)-.5)>=Math.ceil(Math.max(ax,bx,cx)-.5))continue;
      const a=this.a,b=this.b,c=this.c;
      this.vertex(a,i,face);
      // Batch.tri writes one colour and one normal for the whole face.
      // Keep arbitrary meshes correct by checking the attributes first.
      const t=i*3;
      if(single &&
         (!N || N[t]===N[t+3]&&N[t]===N[t+6]&&N[t+1]===N[t+4]&&N[t+1]===N[t+7]&&N[t+2]===N[t+5]&&N[t+2]===N[t+8]) &&
         (!C || C[t]===C[t+3]&&C[t]===C[t+6]&&C[t+1]===C[t+4]&&C[t+1]===C[t+7]&&C[t+2]===C[t+5]&&C[t+2]===C[t+8])){
        b.x=bx;b.y=by;b.z=p[v+2];b.q=p[v+3];
        c.x=cx;c.y=cy;c.z=p[w+2];c.q=p[w+3];
        b.r=c.r=a.r;b.g=c.g=a.g;b.b=c.b=a.b;b.a=c.a=a.a;
      }else{
        this.vertex(b,k,face);this.vertex(c,l,face);
      }
      this.triangle(this.a,this.b,this.c);
    }
  }
  vertex(o,i,face) {
    const s=this.screen, j=i*4;
    o.x=s[j];o.y=s[j+1];o.z=s[j+2];o.q=s[j+3];
    let r=this.mr,g=this.mg,b=this.mb,a=this.opacity;
    const C=this.colors;
    if(C){
      const cp=i*this.cc, d=this.cd;
      r*=C[cp]*d;g*=C[cp+1]*d;b*=C[cp+2]*d;
      if(this.cc===4)a*=C[cp+3]*d;
    }
    const n=this.normals;
    if(n){
      const N=this.normal.elements, t=i*3;
      const x=n[t],y=n[t+1],z=n[t+2];
      let X=N[0]*x+N[3]*y+N[6]*z,Y=N[1]*x+N[4]*y+N[7]*z,Z=N[2]*x+N[5]*y+N[8]*z;
      const len=X*X+Y*Y+Z*Z, f=len>1e-10?face/Math.sqrt(len):0;
      X*=f;Y*=f;Z*=f;
      const A=this.ambient,L=this.sources;
      let R=A[0]+A[3]*X+A[6]*Y+A[9]*Z, G=A[1]+A[4]*X+A[7]*Y+A[10]*Z, B=A[2]+A[5]*X+A[8]*Y+A[11]*Z;
      for(let l=0;l<this.lightCount*6;l+=6){
        const d=Math.max(0,X*L[l]+Y*L[l+1]+Z*L[l+2]);
        R+=L[l+3]*d;G+=L[l+4]*d;B+=L[l+5]*d;
      }
      r*=R;g*=G;b*=B;
    }
    o.r=r;o.g=g;o.b=b;o.a=a;
    if(this.map) {
      const M=this.uvM, u=this.uv[i*2], v=this.uv[i*2+1];
      o.u=M[0]*u+M[3]*v+M[6];
      const V=M[1]*u+M[4]*v+M[7];o.v=this.flipY?1-V:V;
    }
  }
  intersect(o,a,b) {
    // a is behind the near plane (homogeneous x,y), b is already projected.
    const d=this.near, t=(d-a.z)/(b.z-a.z), s=1-t;
    o.z=d;o.q=1/d;
    o.x=(s*a.x+t*(b.x-this.cx)*b.z)*o.q+this.cx;
    o.y=(s*a.y+t*(b.y-this.cy)*b.z)*o.q+this.cy;
    o.r=s*a.r+t*b.r;o.g=s*a.g+t*b.g;o.b=s*a.b+t*b.b;
    o.u=s*a.u+t*b.u;o.v=s*a.v+t*b.v;o.a=s*a.a+t*b.a;
  }
  clipNear(i,j,k) {
    const f=this.flags;
    if((f[i]&16)===(f[j]&16)){const t=i;i=k;k=j;j=t}
    else if((f[i]&16)===(f[k]&16)){const t=i;i=j;j=k;k=t}
    const a=this.a,b=this.b,c=this.c,d=this.d,e=this.e;
    // Rotate indices so i is the sole inside or outside vertex.
    const singleOut=f[i]&16;
    let face=1;
    for(let pass=0;pass<2;pass++){
      this.vertex(a,i,face);this.vertex(b,j,face);this.vertex(c,k,face);
      if(singleOut){this.intersect(d,a,b);this.intersect(e,a,c)}
      else {this.intersect(d,b,a);this.intersect(e,c,a)}
      if(pass)break;
      const p=singleOut?d:a,q=singleOut?b:d,r=singleOut?c:e;
      const det=((q.x-p.x)*(r.y-p.y)-(r.x-p.x)*(q.y-p.y))*this.flip;
      face=det>0?-1:1;
      if((face<0&&this.side===T.FrontSide)||(face>0&&this.side===T.BackSide))return;
      if(face===1 || !this.normals)break;
    }
    if(singleOut){this.triangle(d,b,c);this.triangle(d,c,e)}
    else this.triangle(a,d,e);
  }
  triangle(a,b,c) {
    // Half-open scanlines sample pixel centres. Interpolate the barycentric
    // coordinates multiplied by reciprocal depth for perspective correction.
    let t;
    if(a.y>b.y){t=a;a=b;b=t}
    if(b.y>c.y){t=b;b=c;c=t}
    if(a.y>b.y){t=a;a=b;b=t}
    const ax=a.x,ay=a.y,bx=b.x,by=b.y,cx=c.x,cy=c.y;
    const y0=Math.max(0,Math.ceil(ay-.5)),y2=Math.min(this.h,Math.ceil(cy-.5));
    if(y2<=y0 || Math.min(ax,bx,cx)>=this.w || Math.max(ax,bx,cx)<0)return;
    const dxB=bx-ax,dyB=by-ay,dxC=cx-ax,dyC=cy-ay;
    const det=dxB*dyC-dxC*dyB;
    if(Math.abs(det)<.001)return;
    const inv=1/det;
    const stride=this.w, zbuf=this.depth, out=this.pixels;
    const incL=dxC/dyC,incB=dyB>0?dxB/dyB:0, incC=cy>by?(cx-bx)/(cy-by):0;
    const qa=a.q,qb=b.q,qc=c.q;
    const Ax=qa*(by-cy)*inv,Ay=qa*(cx-bx)*inv;
    const Bx=qb*dyC*inv,By=-qb*dxC*inv;
    const Cx=-qc*dyB*inv,Cy=qc*dxB*inv;
    const Qx=Ax+Bx+Cx,Qy=Ay+By+Cy;
    const bias=this.bias+this.slope*Math.max(Math.abs(Qx),Math.abs(Qy));
    const mip=this.map?(this.mip||(this.mip=this.texture(this.map).mip)):null,wrapX=this.wrapX,wrapY=this.wrapY,encoded=this.srgb;
    const levels=mip?mip.length-1:0, filter=this.filter;
    const lod=levels ? Math.abs(((b.u-a.u)*(c.v-a.v)-(c.u-a.u)*(b.v-a.v))*inv*qa*qb*qc)*mip[0].w*mip[0].h : 0;
    const alpha=this.blend, ztest=this.test,zwrite=this.write,alphaTest=this.threshold, minQ=this.minQ;
    const fogNear=this.fog?this.fogNear:Infinity, fogRange=this.fogRange;
    const density=this.fog?this.fogDensity:0, fr=this.fogR,fg=this.fogG,fb=this.fogB;
    const er=this.er,eg=this.eg,eb=this.eb;
    const rgba=this.rgba;
    const noFog=a.z<=fogNear && b.z<=fogNear && c.z<=fogNear && !density;
    const flat=a.r===b.r && b.r===c.r && a.g===b.g && b.g===c.g && a.b===b.b && b.b===c.b;
    const opaque=!alpha && !alphaTest && !density && ztest && zwrite;
    const sampler=opaque && flat && mip && encoded && !bias;
    const bilinear=filter && noFog && mip[0].w>1 && mip[0].h>1;
    const constant=flat && !mip && (opaque||alpha&&!alphaTest&&noFog);
    let packed=0;
    if(constant){
      const r=gamma[Math.min(8192,Math.max(0,(a.r+er)*8192+.5))|0];
      const g=gamma[Math.min(8192,Math.max(0,(a.g+eg)*8192+.5))|0];
      const bl=gamma[Math.min(8192,Math.max(0,(a.b+eb)*8192+.5))|0];
      packed=0xff000000|(bl<<16)|(g<<8)|r;
    }
    const Ux=Ax*a.u+Bx*b.u+Cx*c.u,Vx=Ax*a.v+Bx*b.v+Cx*c.v;
    for(let y=y0;y<y2;++y){
      const py=y+.5, ya=py-ay;
      const edgeA=ax+incL*ya,edgeB=py<by?ax+incB*ya:bx+incC*(py-by);
      const left=Math.max(0,Math.ceil(Math.min(edgeA,edgeB)-.5)), right=Math.min(stride,Math.ceil(Math.max(edgeA,edgeB)-.5));
      if(left>=right)continue;
      const xa=left+.5-ax;
      let A=qa+Ax*xa+Ay*ya,B=Bx*xa+By*ya,C=Cx*xa+Cy*ya;
      const stop=y*stride+right;
      if(bilinear){
        // Fast path for the ground under the scooter. Interpolate nearby
        // pavement in sRGB and write directly, without any lighting pass.
        let U=A*a.u+B*b.u+C*c.u,V=A*a.v+B*b.v+C*c.v,q=A+B+C;
        const W=mip[0].w,H=mip[0].h,words=mip[0].words;
        const maxX=(W-1)*256-1,maxY=(H-1)*256-1;
        U*=W*256;V*=H*256;
        const stepU=Ux*W*256,stepV=Vx*H*256;
        for(let p=y*stride+left;p<stop;p++,q+=Qx,U+=stepU,V+=stepV) {
          if(q<zbuf[p] || q<minQ)continue;
          zbuf[p]=q;
          const z=1/q;
          // 8-bit fractions. Red and blue share an integer lane, green
          // uses its own. Each multiply-add is exact in integer range.
          const x=Math.max(0,Math.min(maxX,U*z-128))|0,y=Math.max(0,Math.min(maxY,V*z-128))|0;
          const addr=(y>>8)*W+(x>>8),f=x&255,g=y&255;
          const l=words[addr],r=words[addr+1],s=words[addr+W],t=words[addr+W+1];
          const rb=0xff00ff;
          const top=(((l&rb)*(256-f)+(r&rb)*f+0x800080)>>>8)&rb;
          const bot=(((s&rb)*(256-f)+(t&rb)*f+0x800080)>>>8)&rb;
          const green=(((l>>8&255)*(256-f)+(r>>8&255)*f)*(256-g)+
                       ((s>>8&255)*(256-f)+(t>>8&255)*f)*g+32768)>>16;
          rgba[p]=0xff000000|(green<<8)|((((256-g)*top+g*bot+0x800080)>>>8)&rb);
        }
        continue;
      }
      if(packed && opaque) {
        let q=A+B+C+bias;
        if(noFog){
          for(let p=y*stride+left;p<stop;p++,q+=Qx) {
            if(q>=zbuf[p] && q>=minQ+bias){zbuf[p]=q;rgba[p]=packed}
          }
        }else{
          const red=packed&255,green=(packed>>8)&255,blue=(packed>>16)&255;
          for(let p=y*stride+left;p<stop;p++,q+=Qx) {
            if(q<zbuf[p]||q<minQ+bias)continue;
            zbuf[p]=q;
            const z=1/(q-bias);
            if(z<=fogNear){rgba[p]=packed;continue}
            const t=Math.min(1,(z-fogNear)*fogRange),f=t*t*(3-2*t);
            rgba[p]=0xff000000|((red+(fr-red)*f+.5)|0)|((green+(fg-green)*f+.5)<<8)|((blue+(fb-blue)*f+.5)<<16);
          }
        }
        continue;
      }
      if(packed && alpha){
        const red=packed&255,green=(packed>>8)&255,blue=(packed>>16)&255;
        const stepA=Ax*a.a+Bx*b.a+Cx*c.a;
        let opacity=A*a.a+B*b.a+C*c.a,q=A+B+C;
        for(let p=y*stride+left;p<stop;p++,q+=Qx,opacity+=stepA){
          if(q<minQ||ztest&&q+bias<zbuf[p]||opacity<=0)continue;
          if(zwrite)zbuf[p]=q+bias;
          const f=Math.min(1,opacity/q),o=p*4;
          out[o]+=(red-out[o])*f;
          out[o+1]+=(green-out[o+1])*f;
          out[o+2]+=(blue-out[o+2])*f;
        }
        continue;
      }
      if(sampler){
        const r=a.r*8192,g=a.g*8192,blue=a.b*8192;
        const eR=er*8192+.5,eG=eg*8192+.5,eB=eb*8192+.5;
        let U=A*a.u+B*b.u+C*c.u,V=A*a.v+B*b.v+C*c.v,q=A+B+C;
        for(let p=y*stride+left;p<stop;p++,q+=Qx,U+=Ux,V+=Vx) {
          if(q<zbuf[p] || q<minQ)continue;
          zbuf[p]=q;
          const z=1/q;
          footprint32[0]=lod*z*z*z*1.51571656651;
          const tex=mip[Math.max(0,Math.min(levels,((bits32[0]>>>23)-127)>>1))],W=tex.w,H=tex.h;
          let u=U*z,v=V*z;
          if(wrapX)u-=Math.floor(u);
          if(wrapY)v-=Math.floor(v);
          const ix=Math.max(0,Math.min(W-1,u*W|0)),iy=Math.max(0,Math.min(H-1,v*H|0));
          const sample=tex.words[W*iy+ix];
          let R=gamma[Math.min(8192,linear[sample&255]*r+eR)|0];
          let G=gamma[Math.min(8192,linear[(sample>>8)&255]*g+eG)|0];
          let Bv=gamma[Math.min(8192,linear[(sample>>16)&255]*blue+eB)|0];
          if(z>fogNear){
            const h=Math.min(1,(z-fogNear)*fogRange),f=h*h*(3-2*h);
            R+=(fr-R)*f+.5;G+=(fg-G)*f+.5;Bv+=(fb-Bv)*f+.5;
          }
          rgba[p]=0xff000000|(R|0)|(G<<8)|(Bv<<16);
        }
        continue;
      }
      for(let p=y*stride+left;p<stop;p++,A+=Ax,B+=Bx,C+=Cx) {
        const q=A+B+C;
        if(q<minQ || (ztest&&q+bias<zbuf[p]))continue;
        const z=1/q;
        let opacity=(a.a*A+b.a*B+c.a*C)*z;
        let r=(a.r*A+b.r*B+c.r*C)*z,g=(a.g*A+b.g*B+c.g*C)*z,bv=(a.b*A+b.b*B+c.b*C)*z;
        if(mip) {
          const footprint=lod*z*z*z*1.51571656651;
          let idx=0;
          if(footprint>=4){
            footprint32[0]=footprint;
            idx=Math.min(levels,((bits32[0]>>>23)-127)>>1);
          }
          const tex=mip[idx], W=tex.w,H=tex.h,bytes=tex.bytes;
          let u=(a.u*A+b.u*B+c.u*C)*z, v=(a.v*A+b.v*B+c.v*C)*z;
          if(wrapX)u-=Math.floor(u);
          if(wrapY)v-=Math.floor(v);
            const ix=Math.max(0,Math.min(W-1,u*W|0)),iy=Math.max(0,Math.min(H-1,v*H|0));
            const off=4*(W*iy+ix);
            opacity*=bytes[off+3]/255;
            if(encoded){
              r*=linear[bytes[off]];g*=linear[bytes[off+1]];bv*=linear[bytes[off+2]];
            }else{
              r*=bytes[off]/255;g*=bytes[off+1]/255;bv*=bytes[off+2]/255;
            }
        }
        if(opacity<alphaTest || (alpha&&opacity<=0))continue;
        if(zwrite)zbuf[p]=q+bias;
        let R=gamma[Math.min(8192,Math.max(0,(r+er)*8192+.5))|0];
        let G=gamma[Math.min(8192,Math.max(0,(g+eg)*8192+.5))|0];
        let Bv=gamma[Math.min(8192,Math.max(0,(bv+eb)*8192+.5))|0];
        if(z>fogNear || density){
          const h=Math.min(1,(z-fogNear)*fogRange);
          const blend=density?1-Math.exp(-density*density*z*z):h*h*(3-2*h);
          R+=(fr-R)*blend;G+=(fg-G)*blend;Bv+=(fb-Bv)*blend;
        }
        const o=p*4;
        if(alpha&&opacity<1) {
          R=out[o]+(R-out[o])*opacity;
          G=out[o+1]+(G-out[o+1])*opacity;
          Bv=out[o+2]+(Bv-out[o+2])*opacity;
        }
        out[o]=R;out[o+1]=G;out[o+2]=Bv;
      }
    }
  }
  dispose(){
    this.slots.length=this.opaque.length=this.translucent.length=0;
    this.textures=new WeakMap();
    this.bounds=new WeakMap();
    this.map=this.mip=this.sky=this.skySource=null;
  }
}
