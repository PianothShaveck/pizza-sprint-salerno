import assert from 'node:assert/strict'
import {mapGestures,mapScale} from '../dist/mappa.js'

const raf=new Map()
let serial=0
globalThis.requestAnimationFrame=f=>{raf.set(++serial,f);return serial}
globalThis.cancelAnimationFrame=id=>raf.delete(id)
const canvas={
 width:600,height:400,view:{x:10,z:30,scale:2},isConnected:true,
 getBoundingClientRect:()=>({width:300,height:200,left:10,top:50}),
 setPointerCapture(){}
}
let taps=0,frames=0
const gesture=mapGestures(canvas,v=>{canvas.view=v;frames++},()=>taps++)
const pointer=(k,i,x,y=100)=>canvas['on'+k]({type:k,pointerId:i,button:0,clientX:x,clientY:y})
const press=(i,x)=>pointer('pointerdown',i,x)
const move=(i,x)=>pointer('pointermove',i,x)
const end=(i,x)=>pointer('pointerup',i,x)
press(1,100);move(1,102);end(1,102)
assert.equal(taps,1)
press(1,100);pointer('pointercancel',1,100);end(1,100)
assert.equal(taps,1)
press(1,110);press(2,160);move(1,60);move(2,160)
assert.equal(raf.size,1)
for(const fn of [...raf.values()])fn()
assert.deepEqual(canvas.view,{scale:4,x:10,z:5})
assert.equal(frames,1)
end(1,60);move(2,170);end(2,170)
assert.deepEqual(canvas.view,{scale:4,x:5,z:5})
assert.equal(taps,1)
press(1,110);press(2,140);end(2,140);end(1,110)
assert.equal(taps,1)
press(1,120);end(1,120);pointer('lostpointercapture',1,120)
assert.equal(taps,2)
assert.equal(mapScale(30),6)
assert.equal(mapScale(.0001),.038)
press(1,100);move(1,125);gesture();end(1,125)
assert.equal(raf.size,0)
assert.equal(frames,2)
console.log('GPS a due dita, centro dello zoom, trascinamento, tocchi e rotazione senza tappe involontarie OK')
