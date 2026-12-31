// Audio time and private random streams keep the soundscape alive at a
// stop without advancing the ride, a traffic seed or a delivery timer.
const {min,max,sin,cos,sqrt,exp,PI}=Math
const unit=x=>max(0,min(1,x))
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296

// Project onto segments, including long stretches with no vertices nearby.
// The shoreline is open. Green polygons include their interiors.
function distance(x,z,p,closed=false){
 let best=Infinity,inside=false
 for(let i=closed?0:2,j=closed?p.length-2:0;i<p.length;j=i,i+=2){
  const u=x-p[j],v=z-p[j+1],dx=p[i]-p[j],dz=p[i+1]-p[j+1]
  if(closed&&(p[i+1]>z)!==(p[j+1]>z)&&u<dx*v/dz)inside=!inside
  const s=unit((u*dx+v*dz)/(dx*dx+dz*dz||1))
  best=min(best,(u-s*dx)**2+(v-s*dz)**2)
 }
 return inside?0:sqrt(best)
}
function bounds(p){
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
 for(let i=0;i<p.length;i+=2){
  left=min(left,p[i]);right=max(right,p[i]);top=min(top,p[i+1]);bottom=max(bottom,p[i+1])
 }
 return {p,left:left-48,right:right+48,top:top-48,bottom:bottom+48}
}

// Build each sound once in small blocks as its habitat comes into range.
// Playback uses the resulting PCM with no audio callbacks or extra timers.
function* sound(ac,kind){
 const rate=22050,buffer=ac.createBuffer(1,rate,rate),pcm=buffer.getChannelData(0)
 const draw=random(920),tau=2*PI
 function* pulse(at,len,level,shape){
  const start=Math.floor(rate*at),n=Math.floor(rate*len)
  let low=0
  for(let i=0;i<n;i++){
   const noise=2*draw()-1
   low+=.16*(noise-low)
   pcm[start+i]+=level*min(1,i/55,(n-i-1)/90)*shape(i/n,i/rate,noise,low)
   if((i&511)===511)yield
  }
 }
 if(kind==='gull'||kind==='bird'){
  const gull=kind==='gull'
  function* call(at,len,scale,level){
   let phase=0
   yield* pulse(at,len,level,(u,t,noise,low)=>{
    // Hoarse upward break and long falling tail at sea. In the trees,
    // shorter whistled calls with a much faster pitch sweep.
    const hz=gull?715+485*min(1,u*7)-550*u+33*sin(t*92)+84*low:
     2850+810*sin(u*4.9)-670*u+80*sin(t*174)
    phase+=tau*hz*scale/rate
    const body=gull?.53*sin(phase)+.23*sin(2*phase)+.1*sin(3*phase)+.055*noise:.62*sin(phase)
    return sin(PI*u)**.65*body
   })
  }
  if(gull){yield* call(0,.51,1,1);yield* call(.63,.28,.96,.59)}
  else{yield* call(0,.13,1,.95);yield* call(.19,.084,1.09,.77);yield* call(.54,.16,.9,.53)}
 }else if(kind==='cup'){
  const ceramic=(u,t)=>(.6*sin(tau*2137*t)+.28*sin(tau*3462*t))*exp(-6*u)
  yield* pulse(0,.23,.7,ceramic);yield* pulse(.15,.31,1,ceramic)
 }else if(kind==='ball'){
  yield* pulse(0,.21,1,(u,t,n)=>.69*sin(tau*t*(115+64*exp(-40*t)))*exp(-6*u)+.27*n*exp(-30*u))
 }else{
  // Heel and toe on paving stones, with a much softer second footfall.
  for(const [at,volume] of [[0,1],[.47,.74]]){
   yield* pulse(at,.17,volume,(u,t,n,low)=>(.74*low+.2*sin(tau*153*t))*exp(-6*u))
   yield* pulse(at+.095,.125,volume,(u,t,n,low)=>(.32*low+.065*n)*sin(PI*u))
  }
 }
 return buffer
}

export class Ambiente{
 constructor(ac,bus,data,noise=null){
  this.ac=ac;this.draw=random(1543);this.clips=new Map()
  this.coast=data.coast||[]
  this.parks=(data.land||[]).filter(([kind])=>kind===1).map(([,p])=>bounds(p))
  this.x=Infinity;this.z=Infinity
  this.out=ac.createGain();this.out.gain.value=0;this.out.connect(bus)
  const src=this.noise=ac.createBufferSource()
  src.buffer=noise||ac.createBuffer(1,2*ac.sampleRate,ac.sampleRate)
  if(!noise){
   const pcm=src.buffer.getChannelData(0)
   let seed=8147
   for(let i=0;i<pcm.length;i++)pcm[i]=(seed=Math.imul(seed,1664525)+1013904223|0)/2147483648
  }
  // One continuous source. Independent bands for the body of the wave,
  // spray or leaves, and the nearest set of moving tyres.
  const band=(hz,q,output=this.out)=>{
   const f=ac.createBiquadFilter(),v=ac.createGain()
   f.type='bandpass';f.frequency.value=hz;f.Q.value=q;v.gain.value=0
   src.connect(f);f.connect(v);v.connect(output)
   let gain=0
   return (level,time)=>{
    if(level===gain)return
    v.gain.setTargetAtTime(level,ac.currentTime,time);gain=level
   }
  }
  this.surf=band(276,.52)
  this.air=band(1920,.8)
  this.pan=ac.createStereoPanner?.()
  this.pan?.connect(this.out)
  this.tyres=band(495,1.12,this.pan)
  // When Sound supplies its noise buffer, start out of phase with the
  // scooter to avoid reinforcing the same samples through both paths.
  src.loop=true;src.start(0,noise?.73:0)
 }
 place(x,z,promenade){
  if((x-this.x)**2+(z-this.z)**2<16&&promenade===this.promenade)return
  this.x=x;this.z=z;this.promenade=promenade
  // Sound carries across the open space at the western end of Lungomare
  // Trieste. The mapped shoreline is 230 m from the road there.
  const range=promenade?295:170
  this.sea=unit((range-distance(x,z,this.coast))/(range-40))
  let d=48
  for(const park of this.parks){
   if(x<park.left||x>park.right||z<park.top||z>park.bottom)continue
   d=min(d,distance(x,z,park.p,true))
   if(!d)break
  }
  this.park=unit((48-d)/38)
 }
 ready(kind){
  if(this.clips.has(kind))return true
  if(!this.render){
   this.render=sound(this.ac,kind);this.kind=kind
  }
  return false
 }
 play(channel,kind,level){
  this.stop(channel)
  const ac=this.ac,src=ac.createBufferSource(),amp=ac.createGain()
  src.buffer=this.clips.get(kind);src.playbackRate.value=.93+.15*this.draw()
  amp.gain.value=level;src.connect(amp);amp.connect(this.out)
  this[channel]={src,amp}
  src.onended=()=>{
   src.disconnect();amp.disconnect()
   if(this[channel]?.src===src)this[channel]=null
  }
  src.start()
 }
 stop(channel){
  const item=this[channel]
  if(!item)return
  const t=this.ac.currentTime
  item.amp.gain.setTargetAtTime(0,t,.007)
  item.src.stop(t+.04);this[channel]=null
 }
 update(r,group,delta=.12){
  if(!this.ac)return
  if(!r||r.hold||r.encounter||r.finished)return this.mute()
  if(this.render){
   const next=this.render.next()
   if(next.done){this.clips.set(this.kind,next.value);this.render=null}
  }
  const people=!r.free||r.tourPeople!==false,traffic=!r.free||r.tourTraffic!==false
  const id=people&&group?.id
  const t=this.ac.currentTime
  if(!this.active){
   this.nextBird=t+1.6;this.nextStep=t+2.7
  }else if((this.wait-=delta)>0&&traffic===this.traffic&&people===this.people&&id===this.id)return
  this.wait=.12;this.active=true
  if(!people)this.stop('person')
  if(id&&id!==this.id)this.nextStep=t+.32
  this.id=id;this.people=people;this.traffic=traffic
  const {x,z,v=0,y=0,heading=0}=r
  const street=r.e?.r?.[0]||''
  this.place(x,z,street.startsWith('Lungomare'))
  const sea=this.sea,green=max(this.park,unit((y-35)/50))*(1-sea)
  const level=(r.free?1:.74)*(1-.9*unit(v/21))*(r.wet?.63:1)
  if(level!==this.level){
   this.out.gain.setTargetAtTime(level,t,.094);this.level=level
  }
  // The foamy wash lags behind the heavier swell.
  const phase=t*1.23+.6*sin(.49*t)
  const crest=(.5+.5*sin(phase))**2*(.86+.14*sin(.37*t))
  const wash=(.5+.5*sin(phase-.58))**3
  const breeze=.6+.19*sin(.85*t)+.1*sin(2.17*t)+.08*sin(4.1*t)
  this.surf(sea*(.042+.084*crest),.24)
  this.air(sea*(.008+.032*wash)+green*.033*breeze,.14)
  let near,range=24**2
  if(traffic&&r.cars)for(const car of r.cars){
   const d=(x-car.x)**2+(z-car.z)**2
   if(car.speed>.6&&d<range){near=car;range=d}
  }
  if(near){
   const d=sqrt(range)
   this.tyres(.135*(1-d/24)**2*unit(near.speed/7),.08)
   const side=(near.x-x)*cos(heading)+(near.z-z)*sin(heading)
   this.pan?.pan.setTargetAtTime(.8*side/(d+2),t,.078)
  }else this.tyres(0,traffic?.11:.012)

  if(v>14)return
  if(max(sea,green)>.24&&!r.wet){
   const gull=sea>=green,kind=gull?'gull':'bird'
   if(this.ready(kind)&&t>=this.nextBird){
    this.play('bird',kind,(gull?.033:.017)*max(sea,green))
    this.nextBird=t+(gull?12:7)+this.draw()*10
   }
  }
  if(people){
   if(id||/^(Piazza|Largo|Vicolo)/.test(street)||r.e?.w<5.4&&green<.5){
    const kind=id==='caffe'||id==='gelati'?'cup':id==='palleggi'||id==='impasto'?'ball':'steps'
    if(this.ready(kind)&&t>=this.nextStep){
     const volume=kind==='cup'?.038:kind==='ball'?.074:.1
     this.play('person',kind,volume*(id?1:.61))
     this.nextStep=t+5+this.draw()*7
    }
   }
  }
 }
 mute(){
  if(!this.active)return
  this.active=false;this.id=null;this.level=0
  this.out.gain.setTargetAtTime(0,this.ac.currentTime,.015)
  this.stop('person');this.stop('bird')
 }
 dispose(){
  if(!this.ac)return
  this.mute();this.noise.stop();this.noise.disconnect()
  this.out.disconnect();this.clips.clear();this.render=null;this.ac=null
 }
}
