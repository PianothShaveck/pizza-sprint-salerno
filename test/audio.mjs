import assert from 'node:assert/strict'
import {Sound} from '../dist/audio.js'

// Inspect the game's Web Audio routing and automation, without opening
// an audio device or downloading the optional music.
class Param{
 value=0;events=0
 setTargetAtTime(value,t,time){
  assert(Number.isFinite(value+t+time)&&time>0)
  this.value=value;this.events++
 }
 setValueAtTime(value){this.value=value}
 exponentialRampToValueAtTime(value){assert(value>0);this.value=value}
}
class Node{
 gain=new Param();frequency=new Param();Q=new Param()
 connect(node){this.output=node}
 start(){this.started=true}
 stop(t){this.end=t}
 setPeriodicWave(wave){this.wave=wave}
}
class Context{
 currentTime=0;sampleRate=48000;destination=new Node();filters=[];sources=[]
 createGain(){return new Node()}
 createOscillator(){const n=new Node();this.sources.push(n);return n}
 createBufferSource(){const n=new Node();this.sources.push(n);return n}
 createBiquadFilter(){const n=new Node();this.filters.push(n);return n}
 createPeriodicWave(real,imag){assert.equal(real.length,imag.length);return imag}
 createBuffer(ch,length){const data=new Float32Array(length);return {getChannelData:()=>data}}
 async suspend(){this.state='suspended'}
 async resume(){this.state='running'}
 async close(){}
}
globalThis.window={AudioContext:Context}
const sound=new Sound(false,false)
sound.enable();assert(!sound.ctx)
sound.on=true;sound.enable();sound.enable()
const ac=sound.ctx,[engine,wind,road,rain]=ac.filters
assert.equal(ac.sources.length,2)
assert(ac.sources[0].wave.length>5&&ac.sources[1].loop)
assert.equal(sound.noise.getChannelData(0).length,2*ac.sampleRate)
const level=filter=>filter.output.gain.value
function ride(t,{v=18,gas=true,brake=false,boost=false,slide=0,draft=0,pulling=false,wet=false}={}){
 ac.currentTime=t;sound.motor(v,gas,true,brake,boost,slide,draft,pulling,wet)
}
ride(0,{v:0,gas:false})
assert([engine,wind,road,rain].every(f=>level(f)===0))
ride(1)
const onset=sound.eng.value
ride(1.6)
const cruise=sound.eng.value,air=level(wind),calls=sound.eng.events,updates=road.frequency.events
assert(onset>cruise+3)
for(let i=1;i<=240;i++)ride(1.6+i/120)
assert(sound.eng.events-calls<=64,'Limite di aggiornamento a 120 Hz')
assert.equal(road.frequency.events,updates)
ride(4,{draft:1});assert(level(wind)<air*.5)
ride(4.1,{pulling:true});assert(level(wind)>air&&sound.eng.value>cruise+7)
ride(5,{gas:false,boost:true});assert(sound.eng.value>cruise+7)
assert.equal(ac.sources.length,2,'Nessuna nuova sorgente in accelerazione, scia o rilancio')

ride(5.01,{gas:false,brake:true})
const braking=level(road)
assert.equal(ac.sources.length,3);assert(ac.sources[2].end<5.2)
ride(5.1,{gas:false,brake:true,slide:-.9})
const dry=road.Q.value
assert(level(road)>braking*2&&dry>2)
ride(5.2,{gas:false,brake:true,slide:.9})
assert.equal(road.Q.value,dry)
ride(5.3,{gas:false,brake:true,slide:.9,wet:true})
assert(road.Q.value<dry&&level(rain)>0)
assert.equal(ac.sources.length,3,'Un solo attacco per una frenata continua')
ride(5.4,{v:0,gas:false,wet:true})
assert([engine,wind,road].every(f=>level(f)===0)&&level(rain)>0)
sound.motor(0,false,false)
assert([engine,wind,road,rain].every(f=>level(f)===0))
ride(6);sound.setActive(false)
assert.equal(ac.state,'suspended');assert.equal(level(engine),0)
ride(7,{gas:false,brake:true});assert.equal(ac.sources.length,3)
sound.setActive(true);ride(8);assert(level(engine)>0)
sound.on=false;sound.mix();ride(9,{gas:false,brake:true,wet:true})
assert.equal(sound.bus.gain.value,0);assert.equal(ac.sources.length,3)
assert([engine,wind,road,rain].every(f=>level(f)===0))
delete globalThis.window
console.log('Audio di guida, scia, rilancio, staccata, pioggia e silenziamento OK')
