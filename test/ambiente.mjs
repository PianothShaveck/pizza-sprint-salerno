import assert from 'node:assert/strict'
import {Ambiente} from '../dist/ambiente.js'
import {Sound} from '../dist/audio.js'
import {load} from './driver.mjs'

// Inspect the audio graph, automation, and actual PCM without a sound card.
class Param{
 value=0;events=0
 setTargetAtTime(value,t,time){
  assert(Number.isFinite(value+t+time)&&time>0)
  this.value=value;this.events++
 }
}
class Node{
 frequency=new Param();gain=new Param();Q=new Param();pan=new Param();playbackRate=new Param()
 connect(output){this.output=output}
 disconnect(){this.output=null}
 start(at,offset){this.started=true;this.offset=offset}
 stop(time){this.end=time??0}
}
class Context{
 currentTime=0;sampleRate=48000;sources=[];filters=[]
 createBufferSource(){const n=new Node();this.sources.push(n);return n}
 createGain(){return new Node()}
 createBiquadFilter(){const n=new Node();this.filters.push(n);return n}
 createStereoPanner(){return new Node()}
 createBuffer(ch,length,rate){
  assert.equal(ch,1)
  const data=new Float32Array(length)
  return {duration:length/rate,getChannelData:()=>data}
 }
 advance(dt){
  this.currentTime+=dt
  for(const n of this.sources){
   n.at??=this.currentTime
   const end=n.end??(n.loop?Infinity:n.at+n.buffer.duration/n.playbackRate.value)
   if(n.output&&end<=this.currentTime)n.onended?.()
  }
 }
}

const data=load('salerno'),ac=new Context(),bus=ac.createGain()
const random=Math.random
Math.random=()=>assert.fail('Il paesaggio sonoro non deve modificare il traffico')
const a=new Ambiente(ac,bus,data)
const [surf,air,traffic]=ac.filters.map(f=>f.output.gain)
const car=Object.freeze({x:1200,z:-273,speed:8})
const coast=Object.freeze({x:1196,z:-273,y:2,free:true,v:0,heading:0,
 cars:Object.freeze([car]),tourPeople:false,tourTraffic:false})
function listen(r,seconds,group=null){
 for(let i=0;i<seconds*144;i++){
  ac.advance(1/144)
  a.update(r,group,1/144)
 }
}
assert.equal(ac.sources.length,1)
assert(a.noise.loop&&a.noise.started&&a.out.output===bus&&!a.out.gain.value)
listen(coast,3,{id:'caffe'})
assert(surf.value>0&&air.value>0&&a.clips.has('gull'))
assert.equal(traffic.value,0)
assert(!a.clips.has('cup'))
assert(surf.events<=26,'Modulazione limitata anche a 144 Hz')
const idle=a.out.gain.value
listen({...coast,v:23},25)
assert(a.out.gain.value<idle*.15)
assert.equal(ac.sources.length,2,'Nessun nuovo richiamo ad alta velocità')
const west={...coast,x:-627.9,z:-900.8,e:{w:6.8,r:['Lungomare Trieste']}}
listen(west,.25)
assert(surf.value>0&&a.sea<.3,'Risacca più lontana al capo ovest del Lungomare')

// Pastena, beside a park at low altitude. Then an exposed hillside at
// Casa Manzo, far from the shore and from any mapped park.
listen({...coast,x:3647,z:849,y:8},1)
assert.equal(surf.value,0)
assert(air.value>0&&a.clips.has('bird'))
const hill={...coast,x:2601,z:-1203,y:179}
listen(hill,2)
assert.equal(a.park,0)
assert(air.value>0)
const before=ac.sources.length
listen({...hill,wet:true},20)
assert.equal(ac.sources.length,before)
assert(a.out.gain.value<idle)

// Both switches must take effect even within the throttle interval.
const visible={...coast,tourTraffic:true,tourPeople:true}
listen(visible,.5,{id:'caffe'})
assert(traffic.value>0&&a.pan.pan.value>0)
assert(a.clips.has('cup'))
const cup=a.person.src
a.update(coast,{id:'caffe'},.001)
assert.equal(traffic.value,0)
assert(cup.end<=ac.currentTime+.05)
const delivery={...coast,free:false,heading:Math.PI}
listen(delivery,.6,{id:'palleggi'})
assert(traffic.value>0&&a.pan.pan.value<0&&a.clips.has('ball'))
listen({...delivery,cars:[{...car,speed:0}]},.2)
assert.equal(traffic.value,0,'Nessun rumore di gomme da un veicolo fermo')
const alley={x:-186,z:-1040,y:22,v:0,e:{w:4.6,r:['Via dei Mercanti']}}
listen(alley,15)
assert(a.clips.has('steps')&&a.clips.size===5)
for(const clip of a.clips.values()){
 const pcm=clip.getChannelData(0)
 assert(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<1))
 assert(pcm.some(x=>Math.abs(x)>.1))
 assert.equal(pcm[0],0);assert.equal(pcm.at(-1),0)
}
assert.equal(ac.filters.length,3)
assert.equal(ac.sources.filter(s=>s.loop).length,1)
a.mute();a.mute()
assert.equal(a.out.gain.value,0)
listen(visible,.5)
assert.equal(a.out.gain.value,idle)
for(const flag of ['hold','encounter','finished']){
 a.update({...visible,[flag]:true},null,.001)
 assert.equal(a.out.gain.value,0)
 listen(visible,.2)
}
a.dispose();a.dispose()
assert(!a.out.output&&!a.noise.output&&a.noise.end===0)

// A long shoreline and a point deep inside a green polygon. Test mono
// routing as well, for contexts without StereoPannerNode.
ac.createStereoPanner=undefined
const b=new Ambiente(ac,bus,{coast:[-900,0,900,0],land:[[1,[-300,200,300,200,300,800,-300,800]]]},a.noise.buffer)
assert(b.noise.buffer===a.noise.buffer&&b.noise.offset>0)
b.update({x:0,z:30},null,.2)
assert.equal(b.sea,1)
b.update({x:0,z:500},null,.2)
assert.equal(b.park,1)
assert.equal(b.sea,0)
assert.equal(ac.filters.at(-1).output.output,b.out)
b.dispose()

// The engine falls quiet at rest, while the ambient mix should continue.
// Pausing or turning off all audio silences both. Music stays disabled.
const sound=new Sound(true,false)
Object.assign(sound,{ctx:ac,bus,musicBus:ac.createGain(),rain(){}})
sound.motor(0,false,true)
sound.surroundings(data,visible,null,.02)
assert(sound.ambient?.out.gain.value&&!sound.running)
sound.motor(0,false,false)
assert.equal(sound.ambient.out.gain.value,0)
sound.motor(0,false,true)
sound.surroundings(data,visible,null,.02)
assert(sound.ambient.out.gain.value)
sound.on=false;sound.mix()
sound.surroundings(data,visible,null,.02)
assert.equal(sound.ambient.out.gain.value,0)
sound.ambient.dispose()
Math.random=random
console.log('Risacca, foglie, richiami, passi e incontri, traffico stereo, impostazioni e pausa OK')
