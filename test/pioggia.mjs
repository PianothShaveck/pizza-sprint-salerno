import assert from 'node:assert/strict'
import {Scene,Fog,PerspectiveCamera,DirectionalLight,HemisphereLight,Color,Texture} from '../dist/three.module.js'
import {streets,field,Ride} from '../dist/corsa.js'
import {roadField} from '../dist/pendenza.js'
import {Rain} from '../dist/pioggia.js'
import {load} from './driver.mjs'

// Canvas pixel storage only. The test exercises the real scene colours,
// geometry and road lookup, without needing a GPU or a browser.
globalThis.document={createElement(){
 return {getContext(){return {
  canvas:this,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  putImageData(image){this.canvas.pixels=image.data}
 }}}
}};
const net=streets(load('salerno')),Y=roadField(field(load('relief')),net),r=new Ride(net,Y);
const material=()=>({color:new Color()});
const tile=()=>({userData:{q:0},children:[{userData:{},material:material()}]});
for(const cpu of [false,true]){
 const scene=new Scene(),cam=new PerspectiveCamera(),day=new Texture(),dusk=new Texture();
 const city={mountains:material(),mainland:{material:material()},distant:material(),markings:material(),
  live:new Map([[0,tile()]])};
 scene.background=day;scene.fog=new Fog(0xb5e1f4,70,410);
 const stage={scene,cam,r,cpu,Y,aspect:.47,city,signals:{near:[]},
  sun:new DirectionalLight(0xffefd9,2.04),hem:new HemisphereLight()};
 const rain=new Rain(stage);
 r.reset(0);r.v=20;
 cam.position.set(r.x-5*Math.sin(r.heading),Y(r.x,r.z)+3,r.z+5*Math.cos(r.heading));
 cam.rotation.y=-r.heading;
 rain.set(true);rain.set(true);
 assert.notEqual(scene.background,day);
 assert(scene.background.image.pixels.some(value=>value>0&&value<255));
 city.live.set(1,tile());rain.update(.016,false);
 for(const t of city.live.values())assert.notEqual(t.children[0].material.color.getHex(),0xffffff);
 for(const mesh of scene.children){
  assert(mesh.visible);
  const {drawRange,index,attributes}=mesh.geometry;
  assert(drawRange.count>0&&drawRange.count<=index.count);
  for(const a of Object.values(attributes))assert(a.array.every(Number.isFinite))
 }
 // The back of the opposite traffic signal has no illuminated lens.
 const reflect=rain.mirror,seen=[]
 rain.mirror=(x,z,h)=>{if(h===4.1)seen.push([x,z])}
 stage.signals.near=[1,-1].map(sign=>({root:{visible:true},state:'red',
  p:{x:1,z:0,e:{dx:sign*rain.fx,dz:sign*rain.fz,lane:1}}}))
 rain.lamps()
 assert.equal(seen.length,1)
 rain.mirror=reflect;stage.signals.near=[]
 stage.reduced=true;rain.update(.016,false);
 assert(!rain.spray.mesh.visible&&rain.glints.mesh.visible);
 rain.set(false);rain.set(false);
 assert.equal(scene.background,day);assert.equal(scene.fog.far,410);
 assert.equal(stage.sun.intensity,2.04);assert.equal(stage.sun.color.getHex(),0xffefd9);
 for(const t of city.live.values())assert.equal(t.children[0].material.color.getHex(),0xffffff);
 assert(scene.children.every(mesh=>!mesh.visible));
 // A time-of-day change and a change of weather can share one frame.
 rain.set(true);stage.dusk=true;scene.background=dusk;stage.sun.intensity=2.45;
 for(const t of city.live.values())t.children[0].material.color.set(0xd89ba4);
 rain.set(false);
 assert.equal(scene.background,dusk);assert.equal(stage.sun.intensity,2.45);
 for(const t of city.live.values())assert.equal(t.children[0].material.color.getHex(),0xd89ba4)
}
delete globalThis.document;
console.log('Pioggia, riflessi, movimento ridotto e ripristino delle luci OK');
