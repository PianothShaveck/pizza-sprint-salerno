export const {min,max,sin,cos,hypot,abs,atan2,PI}=Math;
export const clamp=(v,l,h)=>max(l,min(h,v)),mix=(a,b,t)=>a+(b-a)*t,wrap=a=>atan2(sin(a),cos(a)),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)|0)>>>0)/4294967296}
export const zones=[
 ['Lungomare',[-628,-901],[-291,-912],[-320,-980],[-445,-852]],
 ['Centro storico',[60,-842],[-186,-1040],[-259,-1045],[-512,-1005]],
 ['Torrione',[1196,-273],[1591,-126],[1795,13],[2113,151]],
 ['Pastena',[2717,664],[3133,1023],[3376,1155],[3647,849]],
 ['Stadio Arechi',[4783,2539],[5059,2476],[5258,2799],[5484,3092]],
 ['Fratte',[1347,-1511],[1468,-1854],[1456,-2065],[1591,-2200]],
 ['Casa Manzo',[2206,-929],[2601,-1203],[2422,-1256],[2690,-1634]]
];
export function field(relief){
 const {data,w,h,step,x:x0,z:z0}=relief;
 return (x,z)=>{
  const u=clamp((x-x0)/step,0,w-1.001), v=clamp((z-z0)/step,0,h-1.001),i=u|0,j=v|0,k=i+j*w;
  return max(1.05,mix(mix(data[k],data[k+1],u-i),mix(data[k+w],data[k+w+1],u-i),v-j));
 }
}
export function streets(d){
 const nodes=d.points.map(([x,z],i)=>({x,z,i,out:[],inc:[],parking:d.parking[i]}));
 let sectors=new Map,groundCells=new Map;
 // Each link contributes a strip of asphalt to the physical world. Index
 // the full segment, including long links with no intermediate OSM node.
 const key=(x,z)=>Math.floor(x/32)+Math.floor(z/32)*1024;
 function surface(e){
  for(let i=0;i<=Math.ceil(e.l/14);i++){
   const t=min(e.l,i*14),id=key(e.a.x+e.dx*t,e.a.z+e.dz*t);
   if(!groundCells.has(id))groundCells.set(id,new Set);
   groundCells.get(id).add(e)
  }
 }
 function streetAt(x,z){
  const k=key(x,z),edges=new Set;
  for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){
   let c=groundCells.get(k+j*1024+i);if(c)for(let e of c)edges.add(e)
  }
  return [...edges]
 }
 function make(a,b,r){
  const dx=b.x-a.x,dz=b.z-a.z,l=hypot(dx,dz),e={a,b,l,dir:atan2(dx,-dz),dx:dx/l,dz:dz/l,r,w:r[1],lane:r[2]?0:min(2.4,r[1]*.222)};
  a.out.push(e);b.inc.push(e);
  let k=Math.floor(a.x/100)+300*Math.floor(a.z/100);
  if(!sectors.has(k))sectors.set(k,[]);sectors.get(k).push(e);
  return e
 }
 for(const [a,b,i,both] of d.edges){
  let road=d.roads[i];
  if(road[3]&&road[0].startsWith('Lungomare'))road[1]=max(road[1],6.8);
  let e=make(nodes[a],nodes[b],road);surface(e);
  if(both){let back=make(nodes[b],nodes[a],e.r);e.rev=back;back.rev=e}
 }
 function nearby(p,rad=2){
  let i=Math.floor(p.x/100),j=Math.floor(p.z/100),list=[];
  for(let x=i-rad;x<=i+rad;x++)for(let z=j-rad;z<=j+rad;z++){let items=sectors.get(x+300*z);if(items)list.push(...items)}
  return list
 }
 function near([x,z]){let k=null,m=1e8;for(let n of nodes){let v=(n.x-x)**2+(n.z-z)**2;if(v<m){m=v;k=n}}return k}
 function plan(goal){
  let heap=[[goal,0]];
  for(let p of nodes){p.cost=Infinity;p.to=null}goal.cost=0;
  while(heap.length){
   let [b,c]=heap[0],last=heap.pop(),i=0;
   if(heap.length){
    while(2*i+1<heap.length){
     let j=i*2+1;if(j+1<heap.length && heap[j+1][1]<heap[j][1])j++;
     if(heap[j][1]>=last[1])break;heap[i]=heap[j];i=j
    }
    heap[i]=last
   }
   if(c>b.cost)continue;
   for(let e of b.inc){
    let nc=c+e.l*(e.w<4.4?1.9:e.r[0]?1:1.15)+(b.to&&abs(wrap(b.to.dir-e.dir))>1?5:0);
    if(nc>=e.a.cost)continue;
    e.a.to=e;e.a.cost=nc;
    let j=heap.length;
    while(j>0){let m=(j-1)>>1;if(heap[m][1]<=nc)break;heap[j]=heap[m];j=m}
    heap[j]=[e.a,nc]
   }
  }
 }
 return {near,nearby,plan,nodes,streetAt,key}
}
const forward=e=>e.b.out.filter(q=>q.b!==e.a),ahead=(e,opts=forward(e))=>opts.reduce((v,k)=>!v||abs(wrap(k.dir-e.dir))<abs(wrap(v.dir-e.dir))?k:v,null)||e.rev||e.b.out[0];
const along=(e,s,side=0)=>({x:e.a.x+e.dx*s-e.dz*side,z:e.a.z+e.dz*s+e.dx*side});
const oriented=(e,h)=>e.rev&&cos(h-e.dir)<0?e.rev:e;
const size={buca:[1.15,1.43],lavori:[1.21,1.69],incidente:[1.48,2.93]};
const cash=k=>k==='bonus'||k==='turbo';
export class Ride{
 constructor(net,ground,emit=()=>{}){
  this.net=net;this.ground=ground;this.emit=emit;this.assist=true;this.tune=[0,0,0,0];this.serial=0;this.reset(0)
 }
 reset(id,free=false,origin=null,order=null){
  Object.assign(this,{finished:false,zone:id,free,done:0,money:0,pts:0,odometer:0,seconds:0,move:false,cool:0,stun:0,park:0,hold:0,roll:0,v:0,steer:0,lean:0,cars:[],crashes:0,fares:0,tips:0,fees:0,encounter:null,bill:null,bonus:0,bag:0,chain:0,passes:0,charge:1,boost:0,events:[],cell:null,prevWorld:null,waypoint:null,trail:[],hint:null,expired:0,bruises:0,drift:0});
  this.wrong=false;this.stops=order||zones[id].slice(1).map(p=>this.net.near(p));
  let lots=this.stops.slice(1).map(p=>p.parking+Math.random()*180);
  this.meet=free?-1:id===0?0:lots.indexOf(min(...lots));
  this.potential=this.stops.slice(1).map(()=>[150,200,250,300,350][Math.floor(Math.random()*5)]);
  let p=origin||this.stops[0];this.begin(p)
 }
 get maxSpeed(){return 21+this.tune[0]*1.65}
 get brakes(){return 14.8+this.tune[1]*2.15}
 get grip(){return 1+this.tune[2]*.115}
 begin(p){
  this.goal=this.free?null:this.stops[this.done+1];this.waypoint=null;this.trail=[];
  if(this.goal)this.net.plan(this.goal);
  if(!this.done){
   this.e=this.goal?p.to:p.out.find(e=>e.r[3])||p.out[0];
   this.s=0;this.heading=this.e.dir;
   Object.assign(this,along(this.e,0,this.e.lane));this.pose(0)
  }
  this.distance();this.initial=this.left;
  this.limit=this.free?Infinity:Math.round(27+this.left/9.3+min(18,this.turns)*2.7);
  this.time=this.limit;this.damage=0;this.park=0;this.move=false;this.bag=0;
  this.charge=min(1,this.charge+.48);this.boost=0;this.steer=0;this.hint=null;
  this.events=this.events.filter(q=>!q.hit&&dist(this,q)>26&&(!this.goal||dist(q,this.goal)>18));
  this.cars=this.cars.filter(c=>dist(c,this)>25);
  this.populate(true);
  this.job=null;
  if(!this.free&&(this.zone!==0||this.done)){
   const canPass=this.cars.some(c=>dist(c,this)<.68*this.initial&&this.route.includes(c.e));
   let type=(this.zone+this.done)%3;
   if(type===2&&!canPass)type=0;
   const deadline=Math.ceil(8+this.initial/15+min(15,this.turns)*1.8);
   this.job={type,deadline,passes:this.passes,prize:type===1?150:125,label:['Pizza intatta','Consegna in '+deadline+' s','Un sorpasso'][type]}
  }
 }
 // A user-selected via point is purely navigational. The timer, payout and
 // delivery radius are tied to the original order, also when ignoring GPS.
 via(p){
  if(!p||p===this.goal||dist(this,p)<12){
   this.waypoint=null;this.trail=[];if(this.goal)this.net.plan(this.goal)
  }else{
   this.trail=[];this.waypoint=p;
   if(this.goal){
    this.net.plan(this.goal);
    let node=p;while(node.to&&this.trail.length<3500){this.trail.push(node.to);node=node.to.b}
   }
   this.net.plan(p)
  }
  this.distance()
 }
 distance(){
  let e=this.e,m=e.l-this.s;this.turns=0;this.instr=null;this.route=[e];this.address=e.r[0];
  const dest=this.waypoint||this.goal;
  this.range=this.goal?dist(this,this.goal):Infinity;
  if(dest){
   if(e.rev&&this.s+e.a.cost+9<m+e.b.cost){e=e.rev;m=this.s;this.route[0]=e}
   if(cos(this.heading-e.dir)<-.45)this.instr={m:0,angle:PI,name:e.r[0],node:e.a};
   let j=0;
   while(this.route.length<3500){
    let f=j||e.b===this.waypoint?this.trail[j++]:e.b.to;
    if(!f)break;
    const angle=wrap(f.dir-e.dir);
    if(abs(angle)>.64||ahead(e)!==f){
     if(!this.instr)this.instr={m,angle,name:f.r[0],node:e.b,w:min(e.w,f.w)};
     this.turns++
    }
    this.route.push(f);m+=f.l;e=f;if(e.r[0])this.address=e.r[0]
   }
  }
  this.left=dest?(this.range<16?this.range:m):Infinity;
  if(this.range<16)this.instr=null
 }
 pose(dt){
  let x=this.x,z=this.z,u=sin(this.heading),v=-cos(this.heading);
  this.y=this.ground(x,z);
  this.slope=clamp((this.ground(x+u*4,z+v*4)-this.ground(x-u*2,z-v*2))/6,-.27,.27);
  this.roll=mix(this.roll,clamp(this.steer*.52+this.drift,-.61,.61)*min(1,this.v/5),min(1,dt*9))
 }
 // Integrate an independent body. Steering and kerb contacts use only local
 // asphalt and heading. They never consult the GPS path or the next stop.
 drive(dt,input){
  const speed=this.v;
  this.steer=mix(this.steer,input,1-Math.exp(-dt*(input?14:22)));
  let yaw=this.steer*min(2.92,(.98+speed*.25),21.8/max(1,speed))*this.grip;
  let dir=this.e.dir+(cos(this.heading-this.e.dir)<0?PI:0);
  let delta=wrap(dir-this.heading);
  this.drift=0;
  if(this.assist&&abs(delta)<.89&&abs(input)<.12&&speed>.1){
   yaw+=delta*min(9,4+speed*.4);
   this.drift=clamp(delta*.66,-.32,.32)
  }
  this.heading=wrap(this.heading+dt*yaw);
  const sx=sin(this.heading),sz=-cos(this.heading);
  let x=this.x+speed*sx*dt,z=this.z+speed*sz*dt;
  const cell=this.net.key(x,z);
  if(this.cell!==cell){this.cell=cell;this.local=this.net.streetAt(x,z)}
  let best=Infinity,clear=Infinity,edge=this.e,s=this.s,wall,ox,oz;
  for(let q of this.local){
   const dx=x-q.a.x,dz=z-q.a.z;
   const t=clamp(dx*q.dx+dz*q.dz,0,q.l),rx=dx-q.dx*t,rz=dz-q.dz*t;
   let d=Math.sqrt(rx*rx+rz*rz),outside=d-q.w*.5+.35;
   if(outside<clear){clear=outside;wall=q;ox=rx;oz=rz}
   let grade=d+max(0,outside)*3+(1-abs(q.dx*sx+q.dz*sz))*1.55;
   if(grade<best){best=grade;edge=oriented(q,this.heading);s=edge===q?t:q.l-t}
  }
  if(clear>0&&wall){
   let len=hypot(ox,oz),out=(sx*ox+sz*oz)/len;
   x-=ox/len*clear;z-=oz/len*clear;
   let back=cos(wall.dir-this.heading)<0,turn=wrap(wall.dir+(back?PI:0)-this.heading);
   if(out*speed>8.3&&speed>11)this.impact(6,'curb');
   if(out>0&&speed>.1){
    this.v*=Math.exp(-dt*out*out*3.4);
    this.heading+=turn*min(1,dt*11);
    this.drift=clamp(turn,-.3,.3)
   }
  }
  this.odometer+=hypot(x-this.x,z-this.z);this.x=x;this.z=z;
  const changed=edge!==this.e,ds=s-this.s;
  this.e=edge;this.s=s;this.pose(dt);
  this.range=this.goal?dist(this,this.goal):Infinity;
  if(this.waypoint&&dist(this,this.waypoint)<14){this.via(null);this.emit('via')}
  else if(changed||this.range<17||this.left<17||this.instr?.m===0||abs(ds)>3)this.distance();
  else{
   let step=this.route[0]===edge?ds:-ds;
   if(this.instr)this.instr.m=max(0,this.instr.m-step);
   this.left-=step
  }
  this.wrong=!edge.rev&&cos(this.heading-edge.dir)<-.65
 }
 reverse(){
  if(this.v>2||this.hold||this.encounter)return false;
  this.heading=wrap(this.heading+PI);this.steer=0;this.v=0;
  if(this.e.rev){this.e=this.e.rev;this.s=this.e.l-this.s}
  this.pose(0);this.distance();this.emit('turn');return true
 }
 impact(value,kind){
  if(this.cool>0)return;
  this.cool=1.05;this.damage+=value*(1-.2*this.tune[3]);this.crashes++;this.chain=0;this.boost=0;
  this.v*=kind==='incidente'||kind==='bump'?.38:kind==='curb'?.76:.6;
  this.stun=.16;this.emit(kind)
 }
 turbo(){
  if(this.charge<.99||this.boost||this.hold||this.encounter||this.finished)return false;
  this.move=true;this.charge=0;this.boost=1.95;this.emit('turbo');return true
 }
 credit(kind){
  let amount=0;
  if(kind==='bonus')amount=50;
  if(kind==='pass'){this.passes++;this.chain=min(5,this.chain+1);amount=15*this.chain}
  this.charge=min(1,this.charge+(kind==='turbo'?1:.27));
  if(!this.free)this.bag+=amount;
  this.emit('collect',{kind,amount,chain:this.chain})
 }
 // Seed the vicinity, including side streets, then replenish beyond sight
 // as the rider moves. Pickups belong to the shift, not the GPS itinerary.
 populate(first=false){
  this.prevWorld={x:this.x,z:this.z};this.events=this.events.filter(q=>dist(q,this)<212);
  this.cars=this.cars.filter(c=>dist(c,this)<210);
  const links=this.net.nearby(this),start=this.intro!==false&&this.zone===0&&!this.done&&!this.free;
  const place=(e,s,sign,kind,v=5.8)=>{
   let car=kind==='auto';
   if((car||!cash(kind)&&kind!=='buca')&&e.w<5.4)return;
   if(e.w<4.2&&!cash(kind))return;
   if(kind==='incidente'&&e.w<6.2)kind='lavori';
   let lane=sign*min(car?2:1.75,e.w*.224);
   if(start&&first&&e.r[0]===this.e.r[0]&&dist(this,along(e,s))<90)lane=kind==='bonus'?0:.55;
   let p=along(e,s,lane);
   if(this.goal&&dist(p,this.goal)<(car?14:20))return;
   if(this.events.some(q=>dist(p,q)<(car?10:21))||this.cars.some(c=>dist(p,c)<(car?24:12)))return;
   if(car)this.cars.push({...p,e,s,dir:e.dir,v,lane,color:Math.random()*7|0});
   else this.events.push({...p,id:++this.serial,kind,dir:e.dir,hit:false})
  };
  if(first&&!this.free){
   let i=0,d=-(this.route[0]===this.e?this.s:this.e.l-this.s);
   let next=32;
   let menu=start?['bonus','buca','auto','turbo','lavori','bonus','incidente']:['bonus','auto','lavori','buca','turbo','incidente','bonus'];
   if(!start)for(let k=menu.length-1;k>0;k--){let j=Math.random()*(k+1)|0;[menu[j],menu[k]]=[menu[k],menu[j]]}
   for(let e of this.route){
    while(next<d+e.l&&next<min(380,this.left-23)){
     let kind=menu[i%menu.length],sign=start?[1,1,-1,1,-1,1,1][i%7]:Math.random()<.5?1:-1;
     if(!e.r[2]&&kind==='auto')sign=1;
     if(kind==='auto'&&e.w<5.4)kind='bonus';
     place(e,next-d,sign,kind,4+Math.random()*2);
     next+=start?43:32+Math.random()*20;i++
    }
    d+=e.l;if(d>=380)break
   }
  }
  for(let i=0;i<130&&links.length;i++){
   let e=links[Math.random()*links.length|0],s=Math.random()*e.l;
   if(e.l<4)continue;
   let p=along(e,s),m=dist(p,this);
   if(m<(first?46:100)||m>191)continue;
   let car=this.cars.length<13&&Math.random()<.45;
   if(!car&&this.events.length>=29)continue;
   if(first&&!this.free&&this.route.includes(e))continue;
   let kind=['bonus','buca','lavori','turbo','incidente','bonus','buca'][Math.random()*7|0];
   place(e,s,(!e.r[2]&&car)||Math.random()<.5?1:-1,car?'auto':kind,5+Math.random()*5)
  }
  // Fill long uninterrupted roads, even if there is no vertex nearby.
  if(!first||this.free){
   let e=this.e,offset=this.s+(first?39:110);
   for(let i=0;i<60&&offset>e.l;i++){offset-=e.l;e=ahead(e)}
   if(offset<=e.l)place(e,offset,Math.random()<.5?-1:1,['bonus','buca','auto','lavori','turbo','incidente'][Math.random()*6|0])
  }
 }
 traffic(dt){
  if(dist(this.prevWorld,this)>33)this.populate();
  let danger=50;this.hint=null;
  for(let q of this.events){
   if(q.hit)continue;
   const dx=q.x-this.x,dz=q.z-this.z;
   if(abs(dx)>52||abs(dz)>52)continue;
   if(cash(q.kind)){
    if(dx*dx+dz*dz<1.46){q.hit=true;this.credit(q.kind)}
    continue
   }
   let side=dx*cos(q.dir)+dz*sin(q.dir),gap=dx*sin(q.dir)-dz*cos(q.dir);
   const [w,l]=size[q.kind];
   let fwd=dx*sin(this.heading)-dz*cos(this.heading);
   if(fwd>0&&fwd<danger&&abs(side)<w+.44&&abs(dx*cos(this.heading)+dz*sin(this.heading))<5.6){
    danger=fwd;this.hint={kind:q.kind,m:fwd,side}
   }
   if(abs(gap)<l&&abs(side)<w){
    q.hit=true;this.impact(q.kind==='buca'?9:q.kind==='lavori'?14:22,q.kind)
   }
  }
  for(let c of this.cars){
   let {e}=c,t=1;
   for(let f of this.cars)if(c!==f&&(f.x-c.x)**2+(f.z-c.z)**2<43&&cos(c.dir-f.dir)>.8&&(f.x-c.x)*e.dx+(f.z-c.z)*e.dz>.01)t=.49;
   let target=e.r[2]?c.lane<0?-min(1.7,e.w*.23):min(1.7,e.w*.23):e.lane;
   for(let q of this.events){
    if(q.hit||cash(q.kind)||q.kind==='buca')continue;
    let dx=q.x-c.x,dz=q.z-c.z,gap=dx*e.dx+dz*e.dz;
    if(gap< -5||gap>25)continue;
    let offset=dz*e.dx-dx*e.dz+c.lane;
    if(abs(offset)<e.w/2)target=(offset>0?-1:1)*min(1.8,e.w*.25)
   }
   c.lane=mix(c.lane,target,min(1,dt*2.35));
   let dx=this.x-c.x,dz=this.z-c.z,gap=dx*e.dx+dz*e.dz,side=abs(dz*e.dx-dx*e.dz);
   let same=cos(this.heading-c.dir)>.78;
   if(same&&side<1.22&&gap>0&&gap<6)t=min(t,max(0,(this.v+(gap-4)*2)/c.v));
   if(!c.passed&&abs(gap)<2.78&&side<1.17&&this.v>1.3&&(!same||this.v>c.v*t+.2)){
    this.impact(16,'bump');c.passed=true;
   }
   if(same&&gap<0&&gap>-3&&side<1.17)this.v=min(this.v,c.v*t);
   if(!c.passed&&same&&gap< -1.5&&gap> -14)c.behind=true;
   if(c.behind&&!c.passed&&same&&gap>1.55&&side<4.9&&this.v>c.v){
    c.passed=true;this.credit('pass')
   }
   c.s+=c.v*dt*t;
   while(c.s>=e.l){c.s-=e.l;e=ahead(e);c.e=e}
   c.x=e.a.x+e.dx*c.s-e.dz*c.lane;c.z=e.a.z+e.dz*c.s+e.dx*c.lane;
   c.dir+=wrap(e.dir-c.dir)*min(1,dt*8)
  }
 }
 step(dt,{gas=false,brake=false,steer=0}={}){
  if(this.finished)return;
  if(this.encounter){this.encounter.age+=dt;return}
  if(this.hold>0){
   this.hold=max(0,this.hold-dt);
   if(this.hold<=0){if(this.done===3){this.finished=true;this.emit('finish');return}
    this.bill=null;this.begin(this.goal);this.emit('next')}
   return
  }
  this.cool=max(0,this.cool-dt);this.stun=max(0,this.stun-dt);
  if(gas)this.move=true;
  if(this.move){
   this.time-=dt;this.seconds+=dt;
   if(this.time<=0){this.finished=true;this.emit('timeout');return}
  }
  if(brake)this.boost=0;
  this.boost=max(0,this.boost-dt);this.charge=min(1,this.charge+dt*this.v/460);
  let accel=brake?-this.brakes:this.boost?17:gas?9.8+this.tune[0]*.85-this.v*.24:-3.9;
  let top=this.maxSpeed+(this.boost?7:0);
  if(this.v>top)accel=min(accel,-6.8);
  if(!this.stun)this.v=clamp(this.v+dt*(accel-.003*this.v*this.v-this.slope*5),0,max(this.v,top));
  this.drive(dt,steer);
  if(this.move)this.traffic(dt);
  if(this.range<13.7&&this.v<1.6&&(!gas||brake)){
   this.park+=dt;
   if(this.park>.27){
    this.v=0;this.boost=0;
    if(this.done===this.meet){
     const fee=this.zone===0||Math.random()<.78?100:200;
     const wait=Math.round(13+Math.random()*13);
     this.encounter={fee,wait,age:0};this.emit('parking',this.encounter)
    }else this.deliver(0,0)
   }
  }else this.park=0
 }
 resolveParking(pay){
  if(!this.encounter||this.hold>0||this.finished)return false;
  let {fee,wait}=this.encounter;this.encounter=null;
  this.deliver(pay?fee:0,pay?0:wait);return true
 }
 deliver(fee,delay){
  if(this.hold>0||this.done>=3)return;
  this.time=max(0,this.time-delay);this.seconds+=delay;
  const quality=clamp(100-this.damage-30*max(0,.51-this.time/this.limit)-delay*.63,0,100);
  const fare=Math.round(200+this.initial*.11);
  const hot=clamp(this.time/(this.limit*.43),0,1);
  const j=this.job;
  const success=j&&(j.type===0?this.damage===0:j.type===1?this.limit-this.time<=j.deadline:this.passes>j.passes);
  const extra=success?j.prize:0;
  const tip=Math.round(this.potential[this.done]*quality*.01*hot/5)*5+extra;
  this.bill={fare,tip,extra,fee,net:fare+tip-fee+this.bag,delay,bonus:this.bag};this.bonus+=this.bag;
  this.fares+=fare;this.tips+=tip;this.fees+=fee;this.money+=this.bill.net;
  this.pts+=quality;this.done++;this.hold=2.4;
  this.emit('drop',this.bill)
 }
 get stars(){return this.done<3?0:this.pts>=273?3:this.pts>=216?2:1}
}

// A short delivery round on directed streets, with a different set of doors
// on each replay. Explore a bounded part of the network from the last stop.
export function nearbyOrders(start,random=Math.random){
 const stops=[start];
 for(let i=0;i<3;i++){
  const origin=stops[i],discovered=new Map([[origin,0]]),queue=[origin];
  for(let head=0;head<queue.length;head++){
   const p=queue[head],cost=discovered.get(p);
   for(let e of p.out){
    let d=cost+e.l;
    if(d>710||d>=(discovered.get(e.b)??Infinity)-.05)continue;
    discovered.set(e.b,d);queue.push(e.b)
   }
  }
  const options=[];
  for(let [p,d] of discovered)if(d>235&&p.inc.some(e=>e.r[0]&&e.w>=4.5)&&stops.every(q=>dist(p,q)>130))options.push(p);
  if(!options.length){
   const ranked=Array.from(discovered).filter(([p])=>!stops.includes(p)).sort((a,b)=>b[1]-a[1]);
   options.push(...ranked.slice(0,12).map(e=>e[0]))
  }
  if(!options.length)throw Error('Strada senza sbocco');
  stops.push(options[Math.floor(random()*options.length)])
 }
 return stops
}
