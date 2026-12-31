// A single user-activated context. Download and decode the optional track
// only after a gesture. Effects and music share the master mute switch.
export class Sound{
 constructor(on,music=true){
  this.on=on;this.music=music;this.ride=false;this.active=true;this.lastMotor=-1
 }
 enable(){
  if(!this.on)return;
  try{
   if(this.ctx){
    if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
    this.mix();return
   }
   const ac=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
   this.bus=ac.createGain();this.bus.connect(ac.destination);this.bus.gain.value=.5;
   this.musicBus=ac.createGain();this.musicBus.gain.value=0;this.musicBus.connect(this.bus);
   const amp=ac.createGain();amp.gain.value=0;this.vol=amp.gain;
   const o=ac.createOscillator(),second=ac.createOscillator();
   o.type='sawtooth';second.type='triangle';
   const filter=ac.createBiquadFilter();filter.type='lowpass';this.tone=filter.frequency;
   filter.frequency.value=265;filter.Q.value=-3;
   o.connect(filter);second.connect(filter);filter.connect(amp);amp.connect(this.bus);
   o.start();second.start();this.eng=o.frequency;this.hum=second.frequency;
   const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),data=buf.getChannelData(0);
   // Independent noise keeps audio settings from changing traffic spawns.
   let seed=547;
   for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)|0;data[i]=seed/2147483648}
   this.noise=buf;
   const src=ac.createBufferSource(),bp=ac.createBiquadFilter(),wind=ac.createGain();
   src.buffer=buf;src.loop=true;src.connect(bp);bp.type='bandpass';bp.frequency.value=650;
   bp.connect(wind);wind.gain.value=0;wind.connect(this.bus);this.wind=wind.gain;src.start();
   const drops=ac.createBiquadFilter(),rain=ac.createGain();
   drops.type='highpass';drops.frequency.value=2050;drops.Q.value=.15;
   src.connect(drops);drops.connect(rain);rain.connect(this.bus);rain.gain.value=0;this.rain=rain.gain;
   this.mix()
  }catch{this.ctx?.close().catch(()=>{});this.ctx=null}
 }
 mix(){
  const ac=this.ctx;if(!ac)return;
  const audible=this.active&&this.on;
  this.rain.setTargetAtTime(this.wet?.064:0,ac.currentTime,.25);
  this.bus.gain.setTargetAtTime(audible?.55:0,ac.currentTime,.028);
  this.musicBus.gain.setTargetAtTime(this.music?(this.ride?.68:.34):0,ac.currentTime,.18);
  if(!audible||!this.music||this.song||this.pending)return;
  this.pending=true;
  fetch(new URL('./brezza.mp3',import.meta.url))
   .then(r=>{if(!r.ok)throw Error('Audio');return r.arrayBuffer()})
   .then(b=>ac.decodeAudioData(b))
   .then(buffer=>{
    if(ac!==this.ctx)return;
    const source=ac.createBufferSource();source.buffer=buffer;source.loop=true;
    source.connect(this.musicBus);source.start();this.song=source
   }).catch(()=>{this.pending=false})
 }
 setActive(active){
  this.active=active;
  if(!this.ctx)return;
  this.mix();
  if(!active)this.ctx.suspend().catch(()=>{});
  else if(this.on)this.ctx.resume().catch(()=>{})
 }
 motor(v,gas,ride,brake=false,boost=false){
  if(!this.ctx)return;
  const t=this.ctx.currentTime;
  if(this.ride!==ride){this.ride=ride;this.mix()}
  else if(ride&&t-this.lastMotor<.023)return;
  this.lastMotor=t;
  const freq=44+v*5.65+(gas?16:0)+Math.sin(t*23)*2+(boost?19:0);
  this.eng.setTargetAtTime(freq,t,.08);this.hum.setTargetAtTime(freq/2+.63,t,.075);
  this.tone.setTargetAtTime(158+v*7+(gas?88:0),t,.08);
  this.vol.setTargetAtTime(ride&&this.on?.04+.002*v+(gas?.03:0):0,t,.08);
  this.wind.setTargetAtTime(ride&&this.on?.0022*v:0,t,.09);
  if(brake&&ride&&v>9&&!this.braking)this.burst(.19,2400,.12);
  this.braking=brake
 }
 burst(duration,hz,level){
  const ac=this.ctx,t=ac.currentTime;
  const node=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();
  node.buffer=this.noise;node.connect(f);f.type='bandpass';f.frequency.value=hz;
  f.frequency.exponentialRampToValueAtTime(hz*.38,t+duration);f.connect(v);v.connect(this.bus);
  v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(level,t+.01);
  v.gain.exponentialRampToValueAtTime(.0001,t+duration);
  node.start(t,.2);node.stop(t+duration+.01)
 }
 fx(k,chain=1){
  if(!this.ctx||!this.on||!this.active)return;
  const ac=this.ctx;
  const ping=(from,to,length,gain,delay=0,wave='sine')=>{
   const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+delay;
   o.type=wave;o.connect(v);v.connect(this.bus);o.frequency.setValueAtTime(from,t);
   o.frequency.exponentialRampToValueAtTime(to,t+length*.6);
   v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(gain,t+.007);
   v.gain.exponentialRampToValueAtTime(.0001,t+length);o.start(t);o.stop(t+length+.01)
  };
  if(k==='bump'){this.burst(.31,720,.74);ping(145,30,.32,.55,0,'triangle');return}
  if(k==='turbo'){this.burst(.76,1630,.31);ping(98,480,.59,.22);return}
  if(k==='pass'||k==='dodge'||k==='curve'){
   const f=560+Math.min(5,chain)*91;
   ping(f*.84,f,.15,.17);ping(f*1.4,f*1.5,.23,.14,.065);return
  }
  if(k==='drop'||k==='finish'||k==='discover'){
   const notes=k==='finish'?[523,659,784,1047]:k==='discover'?[784,1047,1319]:[659,784,988];
   notes.forEach((f,i)=>ping(f*.995,f,.28,.2,i*.072,'triangle'));return
  }
  const cue={bonus:[1180,1860,.22,.21],tap:[510,720,.09,.13],brake:[640,470,.13,.22],late:[211,75,.25,.23]};
  ping(...(cue[k]||[450,360,.11,.08]))
 }
}
