import {Ambiente} from './ambiente.js'

// A single user-activated context. Download and decode the optional track
// only after a gesture. Effects and music share the master mute switch.
export class Sound{
 constructor(on,music=true){
  this.on=on;this.music=music;this.ride=false;this.active=true;this.lastMotor=-1;
  this.lastBrake=-1;this.revAt=this.airAt=-1;this.metres=0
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
   // One cylinder. Keep the third and fourth harmonics audible on small
   // speakers without the continuous high buzz of a sawtooth.
   const o=ac.createOscillator();
   const exhaust=new Float32Array([0,.78,.47,.65,.56,-.39,.24,.21,-.16,.11,.08,.056,-.045,.03]);
   o.setPeriodicWave(ac.createPeriodicWave(new Float32Array(exhaust.length),exhaust));
   const filter=ac.createBiquadFilter();filter.type='lowpass';this.tone=filter.frequency;
   filter.frequency.value=265;filter.Q.value=-3;
   o.frequency.value=23;o.connect(filter);filter.connect(amp);amp.connect(this.bus);
   o.start();this.eng=o.frequency;
   const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),data=buf.getChannelData(0);
   // Independent noise keeps audio settings from changing traffic spawns.
   let seed=547;
   for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)|0;data[i]=seed/2147483648}
   this.noise=buf;
   const src=ac.createBufferSource();
   src.buffer=buf;src.loop=true;
   // Keep one looping source and schedule only actual changes to
   // each band. Steady cruising leaves the filter coefficients alone.
   const band=(hz,q,time)=>{
    const f=ac.createBiquadFilter(),v=ac.createGain();
    f.type='bandpass';f.frequency.value=hz;f.Q.value=q;v.gain.value=0;
    src.connect(f);f.connect(v);v.connect(this.bus);
    let level=0;
    return (t,amp,freq=hz,width=q)=>{
     if(amp!==level){v.gain.setTargetAtTime(amp,t,time);level=amp}
     if(freq!==hz){f.frequency.setTargetAtTime(freq,t,time);hz=freq}
     if(width!==q){f.Q.setTargetAtTime(width,t,time);q=width}
    }
   };
   this.wind=band(650,.75,.07);this.road=band(260,.85,.035);this.rain=band(2250,.58,.18);
   src.start();
   this.mix()
  }catch{this.ctx?.close().catch(()=>{});this.ctx=null}
 }
 surroundings(data,r,group,dt){
  if(!this.ctx||!this.active||!this.on||!this.ride||this.noAmbience)return;
  try{
   this.ambient??=new Ambiente(this.ctx,this.bus,data,this.noise);
   this.ambient.update(r,group,dt)
  }catch{
   // A missing audio node must not stop input or animation on older phones.
   this.noAmbience=true;this.ambient?.dispose();this.ambient=null
  }
 }
 mix(){
  const ac=this.ctx;if(!ac)return;
  const audible=this.active&&this.on;
  if(!audible||!this.ride){this.quiet();this.ambient?.mute()}
  this.rain(ac.currentTime,this.wet&&this.ride&&audible ? .045 : 0);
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
 quiet(){
  if(!this.running)return;
  const t=this.ctx.currentTime;
  this.vol.setTargetAtTime(0,t,.035);
  this.wind(t,0);this.road(t,0);
  this.running=this.loaded=this.braking=this.pulling=this.boosting=false;
  this.draft=0;this.revAt=this.airAt=-1
 }
 motor(v,gas,ride,brake=false,boost=false,slide=0,draft=0,pulling=false,wet=false){
  if(!this.ctx)return;
  const t=this.ctx.currentTime;
  if(this.ride!==ride||ride&&this.wet!==wet){
   this.ride=ride;if(ride)this.wet=wet;this.mix()
  }
  const load=(gas||boost)&&!brake;
  if(!ride||!this.on||!this.active||(!load&&v<.25)){this.quiet();return}
  const opening=load&&(!this.loaded||pulling&&!this.pulling||boost&&!this.boosting);
  if(this.running&&!opening&&load===this.loaded&&brake===this.braking&&t-this.lastMotor<.032)return;
  if(opening)this.revAt=t;
  if(this.draft>.65&&draft<.25)this.airAt=t;
  if(this.running)this.metres+=v*Math.min(.15,t-this.lastMotor);
  this.running=true;
  this.lastMotor=t;
  // The clutch takes up quickly. Under load the revs flare briefly
  // before settling, then wind down more slowly on a closed throttle.
  const speed=Math.min(1,v/26),rolling=Math.min(1,v/5);
  const flare=load?Math.max(0,1-(t-this.revAt)/.28)**2:0;
  const flutter=Math.sin(t*7.7)+.42*Math.sin(t*17.3)+.24*Math.sin(t*31);
  const revs=19+10*rolling+1.15*v+(load?14-4*speed+6*flare:0)+(boost?7:pulling?5:0);
  const level=.029*rolling+.037*speed+(load?.055:0)+.022*flare+(boost||pulling?.017:0);
  this.eng.setTargetAtTime(revs+.65*flutter,t,load?.05:.115);
  this.tone.setTargetAtTime(190+180*speed+(load?235+165*flare:0)+(boost?165:pulling?135:0)-60*draft,t,.055);
  this.vol.setTargetAtTime(level*(1+.025*flutter)*(1-.15*draft),t,load?.036:.069);
  // Air falls quiet behind another vehicle and rushes back on the pass.
  const rush=Math.max(0,1-(t-this.airAt)/.42);
  this.wind(t,(.13*speed+.09*rush)*speed*(1-.65*draft),540+970*speed-360*draft);
  // Roll, brake scrub and spray share one noise path. A wet surface
  // spreads out the dry tyre's narrower friction band.
  const slip=Math.min(1,Math.abs(slide));
  const rough=1+.09*Math.sin(this.metres*.91)+.04*Math.sin(this.metres*2.5);
  const friction=.09*speed*rough+(brake?.045*rolling:0)+(wet?.085:.24)*slip;
  const contact=wet?1200+35*v+450*slip:220+10*v+slip*(500+26*v);
  this.road(t,friction,contact,wet?.7:.85+2*slip);
  if(brake&&!this.braking&&v>8&&t-this.lastBrake>.35){
   this.burst(.14,wet?2100:1350,.13);this.lastBrake=t
  }
  this.loaded=load;this.braking=brake;this.pulling=pulling;this.boosting=boost;this.draft=draft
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
  if(k==='sirena'||k==='pattuglia'){
   const n=k==='sirena'?4:2;
   for(let i=0;i<n;i++){const f=i%2?606:771;ping(f,f,.235,.085,.23*i,'triangle')}
   return
  }
  if(k==='soft'){ping(112,60,.13,.14,0,'triangle');return}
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
