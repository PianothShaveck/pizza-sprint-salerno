import {streetRules,streetStep,hardHole,potholeLimit,pump,heldByPatrol,damageWheel,pedestrianLimit} from './strada.js'
import {partialBoost,coast,bankBoost} from './centraline.js'
import {humpSite,approachHump,rollHump} from './dossi.js'
import {sideOrder,collectSideOrder} from './bivi.js'
import {nightClient,nightJob} from './notte.js';
import {resetSoccorso,soccorso} from './soccorso.js';
import {roadLimits,guideBack} from './rientro.js';
import {validPin,tourWaypoint} from './giro.js';
import {prepareLine,rideLine} from './slalom.js';
import {loadStack,strain,PREMIUM} from './maxi.js';
import {deliveryLimit,impactDelay} from './tempi.js';
import {newOrder,objective,quality,receipt,paidNow,parking,HANDOFF,STOP_RADIUS} from './ordini.js';
import {creditSkill,dropSkill,turboSeconds,impactScale,preciseStop} from './specialita.js';
import {twoDoors,doubleJob,bonusTime} from './doppia.js';
import {parkingBay,inBay} from './sosta.js';
import {Crossings,trafficSeconds,waitAtRed} from './incroci.js';
export {HANDOFF,STOP_RADIUS};
export const POTHOLE_KMH=potholeLimit();
// Compare displayed km/h so that a visible 30 never costs an impact.
export const softCrossing=(v,level)=>Math.round(v*3.6)<=potholeLimit(level);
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
 // Free-ride markers can supply a private table with an extra slot for
 // their endpoint. Ordinary orders keep their existing per-node cache.
 function plan(goal,paths=nodes){
  let heap=[[goal,0]];
  for(let p of paths){p.cost=Infinity;p.to=null}paths[goal.i].cost=0;
  while(heap.length){
   let [b,c]=heap[0],last=heap.pop(),i=0;
   if(heap.length){
    while(2*i+1<heap.length){
     let j=i*2+1;if(j+1<heap.length && heap[j+1][1]<heap[j][1])j++;
     if(heap[j][1]>=last[1])break;heap[i]=heap[j];i=j
    }
    heap[i]=last
   }
   const suffix=paths[b.i];
   if(c>suffix.cost)continue;
   for(let e of b.inc){
    const prev=paths[e.a.i];
    let nc=c+e.l*(e.w<4.4?1.9:e.r[0]?1:1.15)+(suffix.to&&abs(wrap(suffix.to.dir-e.dir))>1?5:0);
    if(nc>=prev.cost)continue;
    prev.to=e;prev.cost=nc;
    let j=heap.length;
    while(j>0){let m=(j-1)>>1;if(heap[m][1]<=nc)break;heap[j]=heap[m];j=m}
    heap[j]=[e.a,nc]
   }
  }
 }
 const net={near,nearby,plan,nodes,streetAt,key,buildings:d.buildings};
 net.lights=new Crossings(d,net);
 net.limits=roadLimits(d,net);
 return net
}
const forward=e=>e.b.out.filter(q=>q.b!==e.a),ahead=(e,opts=forward(e))=>opts.reduce((v,k)=>!v||abs(wrap(k.dir-e.dir))<abs(wrap(v.dir-e.dir))?k:v,null)||e.rev||e.b.out[0];
const along=(e,s,side=0)=>({x:e.a.x+e.dx*s-e.dz*side,z:e.a.z+e.dz*s+e.dx*side});
const oriented=(e,h)=>e.rev&&cos(h-e.dir)<0?e.rev:e;
const size={portiera:[1.97,2.1],buca:[1.15,1.43],lavori:[1.21,1.69],incidente:[1.48,2.93]};
// Only the tyres take a pothole. Project its centre onto the wheel
// track in the pothole's local oval (0.825 m lip + 0.055 m tyre).
const wheelClearance=.88;
function onHole(side,gap,along,across){
 const k=1/(wheelClearance*wheelClearance);
 const s=clamp((gap*along-k*side*across)/(along*along+k*across*across),-.64,.66);
 const x=side+s*across,z=gap-s*along;
 return k*x*x+z*z<1
}
// Leave about five seconds at cruising speed to recover the line after
// a centre-line hazard. Don't thin out intersecting or parallel streets.
function nearbyHazard(events,e,p){
 return events.some(q=>{
  if(q.kind!=='buca'&&q.kind!=='lavori'&&q.kind!=='incidente')return false;
  const width=q.kind==='buca'?wheelClearance:size[q.kind][0];
  if(abs(q.lane)>=width||dist(p,q)>=88)return false;
  return e.r[0]&&q.e.r[0]===e.r[0]||
   abs((q.z-p.z)*e.dx-(q.x-p.x)*e.dz)<e.w&&abs(q.e.dx*e.dx+q.e.dz*e.dz)>.75
 })
}
// Roads stacked in the source map can share a single rendered surface.
// Never put a barrier across the centre of an unconnected street below.
function acrossStreet(net,e,p,width){
 return net.streetAt(p.x,p.z).some(f=>{
  if(f.r===e.r||e.r[0]&&e.r[0]===f.r[0]||
     f.a===e.a||f.a===e.b||f.b===e.a||f.b===e.b)return false;
  const dx=p.x-f.a.x,dz=p.z-f.a.z,s=dx*f.dx+dz*f.dz;
  return s>=0&&s<=f.l&&abs(dx*f.dz-dz*f.dx)<width+.5
 })
}
const cash=k=>k==='bonus'||k==='turbo';
// An obstacle just inside a bend reaches a rider rounding the corner
// even when it clears the straight part of the same lane. Check both
// ends in the direction of the obstacle's edge, including reverse travel.
function insideBend(q,offset){
 const {e,s}=q,reach=4+size[q.kind][1];
 if(s<reach)for(const f of e.a.inc){
  if(f.dx*e.dx+f.dz*e.dz>.8&&(f.dx*e.dz-f.dz*e.dx)*Math.sign(offset)<-.16)return true
 }
 if(e.l-s<reach)for(const f of e.b.out){
  if(f.dx*e.dx+f.dz*e.dz>.8&&(e.dx*f.dz-e.dz*f.dx)*Math.sign(offset)<-.16)return true
 }
 return false
}
// When a rider deliberately takes a side street, prefer a short loop
// forward to an immediate U-turn. The directed road graph and its cached
// plan stay intact. The optional prefix must reconnect without revisiting
// the previous junction, even if the junction is just a few metres away.
function forwardLink(incoming,destination,paths){
 const {a,b}=incoming,costA=paths[a.i].cost,costB=paths[b.i].cost;
 if(a===destination||costA<52||b===destination)return null;
 const ceiling=costA+min(205,80+costA*.23)-incoming.l;
 if(costB>ceiling)return null;
 const queue=[{node:b,via:incoming,g:0,back:null,score:costB}];
 const seen=new Map([[a,-1],[b,0]]);
 for(let count=0;queue.length&&count<72;count++){
  let best=0;
  for(let i=1;i<queue.length;i++)if(queue[i].score<queue[best].score)best=i;
  const here=queue.splice(best,1)[0],p=here.node;
  if(here.g>seen.get(p))continue;
  // A suffix reaching this destination may never return through a or b.
  // Its cost strictly decreases on every link, so stop checking early.
  let q=p;
  while(q!==a&&q!==b&&paths[q.i].to&&paths[q.i].cost>=min(costA,costB))q=paths[q.i].to.b;
  if(q!==a&&q!==b){
   const links=[];
   for(let h=here;h.back;h=h.back)links.push(h.via);
   return links.reverse()
  }
  for(const e of p.out){
   const angle=abs(wrap(e.dir-here.via.dir));
   if(angle>2.65)continue;
   const g=here.g+e.l*(e.w<4.4?1.9:e.r[0]?1:1.15)+(angle>1?5:0);
   const score=g+paths[e.b.i].cost;
   if(score>ceiling||g>=(seen.get(e.b)??Infinity))continue;
   seen.set(e.b,g);queue.push({node:e.b,via:e,g,score,back:here})
  }
 }
 return null
}
// Protect a fork even when OSM has split its approach into several
// tiny segments. Count the two directions of one street only once.
function blindEnd(node,from,metres,clearance){
 for(let i=0;metres<clearance&&i<12;i++){
  let link=null,next=null
  for(const e of node.out){
   if(e.b===from)continue
   if(link)return true
   link=e;next=e.b
  }
  for(const e of node.inc){
   if(e.rev||e.a===from)continue
   if(link)return true
   link=e;next=e.a
  }
  if(!link)return true
  const dx=node.x-from.x,dz=node.z-from.z
  const dot=(dx*(next.x-node.x)+dz*(next.z-node.z))/(Math.hypot(dx,dz)*link.l)
  if(dot<.86)return true
  metres+=link.l;from=node;node=next
 }
 return false
}
export class Ride{
 constructor(net,ground,emit=()=>{}){
  this.recentCustomers=[]
  this.net=net;this.ground=ground;this.emit=emit;this.assist=true;this.tune=[0,0,0,0];this.serial=0;this.reset(0)
 }
 reset(id,free=false,origin=null,order=null,bundle=null){
  this.lastPass=null;this.lastSteer=-Infinity;
  this.spare=false;this.offered=false;this.sideOrder=null;this.local=null;
  this.turbos=this.clean=0;this.reserveUsed=false;this.pending=this.payout=this.stopsClose=this.maxiSafe=this.stopsHot=0;
  this.bundle=!free&&bundle?{...bundle,hot:0,grades:[]}:null;
  Object.assign(this,{finished:false,maxi:null,zone:id,free,done:0,money:0,pts:0,odometer:0,seconds:0,signalWait:0,move:false,cool:0,stun:0,park:0,hold:0,roll:0,v:0,steer:0,lean:0,cars:[],crashes:0,fares:0,tips:0,fees:0,encounter:null,bill:null,bonus:0,bag:0,chain:0,passes:0,charge:1,boost:0,events:[],gaps:[],cell:null,prevWorld:null,waypoint:null,trail:[],hint:null,expired:0,minorHits:0,drift:0});
  this.sinceWarp=0;
  this.trios=0;this.chainLimit=7;this.chainTime=this.bestChain=this.dodges=this.curves=0;
  this.draft=this.draftGap=this.draftSide=this.drafts=this.against=0;
  this.draftCar=null;this.blockedCredits=false;
  this.takenCorners=new Set;this.paidLights=new Set;this.light=null;this.vehicleId=0;
  this.duo=null;this.wrong=false;this.stops=order?.slice()||zones[id].slice(1).map(p=>this.net.near(p));
  this.jobsWon=0;this.assigned=[];
  this.timeTrial=false;
  this.roundIndex=id===0&&this.intro!==false?0:max(0,this.roundIndex|0);
  this.road=streetRules(this);
  const lots=this.stops.slice(1).map(p=>p.parking);
  const first=id===0?0:lots.indexOf(min(...lots));
  this.table=!!(this.tableOrder&&!free&&!this.daily&&!this.bundle&&!this.cup&&!this.exam&&!this.night&&this.intro===false)
  this.meet=free||this.exam||this.table||this.secured?-1:this.night?0:this.intro===true&&id===0?1:(first+this.roundIndex)%3;
  this.patrol=null;
  let p=origin||this.stops[0];this.begin(p)
  resetSoccorso(this,!!this.cup||!!this.noSirens)
 }
 get maxSpeed(){return this.road?.flat?11:21+this.tune[0]*1.65+(this.setup?.speed??0)}
 get brakes(){return (14.8+this.tune[1]*2.15+(this.setup?.brake??0))*(this.wet?.88:1)}
 // Integrate braking plus quadratic drag along the current grade.
 // This is a forecast at the present heading, not an automatic stop.
 get brakingDistance(){
  const deceleration=this.brakes+this.slope*5;
  return Math.log1p(.003*this.v*this.v/deceleration)/.006
 }
 // Estimate mean speed over the next two seconds of a launch. Cap
 // the gain at low speed so a slow queue doesn't fill the HUD.
 get approachSpeed(){
  const top=this.maxSpeed+(this.boost?7:0);
  return this.v+min(this.v*.6,6,max(0,top-this.v)*.5)
 }
 // Teach the two opening taps only on the scripted straight. A rider
 // already passing on the opposite side must not be sent across it.
 get dodgeLesson(){
  const o=this.warned,h=this.hint
  if(!this.lessonRoad.length||!o||o.contact||o.spent||!h||h.id!==o.id||
    h.m<2+max(4,this.v*.75)||!this.lessonRoad.includes(o.e)||cos(o.dir-this.heading)<.9)return ''
  if(h.kind==='buca'&&this.odometer>22&&this.odometer<76&&h.side>=0)return 'steer'
  if(h.kind==='lavori'&&this.odometer>83&&this.odometer<140&&h.side<=0)return 'right'
  return ''
 }
 hazardHint(guided=false){
  const q=this.hint,turn=this.instr;
  const prior=this.preview;this.preview=null;
  const reach=max(19,this.approachSpeed*(this.wet?2.45:2.28));
  if(q&&!this.warned?.contact){
   if(q.kind!=='buca'&&q.kind!=='lavori')return q.m<max(19,this.v*2.15)?q:null;
   // Keep the guided HUD quiet about hazards beyond an exit or
   // the last stop unless the rider still needs braking room.
   if(q.m<reach){
    if(!guided||!this.warned)return q;
    // Even a shallow fork can take us away from the straight road.
    if(q.m<=this.brakingDistance+this.v*.75+2||q.m<=this.left+6&&
       (!turn||q.m<=turn.m+6||
        this.route.includes(this.warned.e)||this.route.includes(this.warned.e.rev))){
     this.preview=this.warned;return q
    }
   }
  }
  if(!guided||this.free||!this.move||this.lessonRoad.length||this.route[0]!==this.e)return null;
  // On a guided ride a tight bend can hide the next few links. Only
  // preview the selected branch, and only the first metres after a
  // turn. This cue never enters steering, collision or scoring logic.
  const lane=(this.z-this.e.a.z)*this.e.dx-(this.x-this.e.a.x)*this.e.dz;
  let best=null;
  for(const o of this.events){
   if(o.contact||o.kind!=='buca'&&o.kind!=='lavori'||dist(o,this)>reach)continue;
   let start=-this.s;
   for(const e of this.route){
    if(start>=reach)break;
    if(o.e!==e&&o.e!==e.rev){start+=e.l;continue}
    const m=start+(o.e===e?o.s:e.l-o.s);
    if(m<=0||m>=(best?.m??reach))break;
    const after=turn&&abs(turn.angle)>.53&&turn.m<m;
    if(after&&(!turn.w||turn.m>10||m-turn.m>13))break;
    const side=(o.e===e?o.lane:-o.lane)-(after?0:lane);
    const width=size[o.kind][0],bend=!after&&abs(sin(e.dir-this.e.dir));
    const margin=bend>.5?.45:.18;
    // On a bend the nearest link can jump from one side of the rider
    // to the other. Keep an existing warning for a central obstacle
    // through that transition, but drop it on a clear lane or a reroute.
    const central=bend>.24&&(abs(o.lane)<width&&abs(lane)<1.5||abs(lane)<.8);
    const hold=prior===o&&!after&&abs(side)<width+(central?1.16:.58);
    // Coming out of a turn, include a fraction of a second of actual
    // lateral motion towards the hazard. Do not extrapolate our current
    // heading past the end of this link, where the tangent changes.
    const drift=!after&&m<22&&(bend>.2||m<14)?
     clamp(sin(this.heading-this.e.dir)*min(m,this.e.l-this.s,this.v*.42),-.76,.76):0;
    if(hold||abs(side)<width+margin||abs(side-drift)<width+.18){
     best={kind:o.kind,id:o.id,m,side,after};this.preview=o
    }
    break
   }
  }
  return best
 }
 get grip(){return (1+this.tune[2]*.115)*(this.setup?.grip??1)*(this.wet?.91:1)*(1+(this.pro?.[2]||0)*(this.wet?.07:.04))}
 begin(p){
  this.boundary=null;
  this.tourPlan=null;
  if(this.done===1&&!this.table&&this.offerDouble&&!this.free&&!this.bundle){
   this.duo=twoDoors(this.net,this.stops);
   if(this.duo)this.duo.start=this.seconds
  }else if(this.done===2&&this.duo)this.duo.alt=null;
  this.routeEdge=null;this.goal=this.free?null:this.stops[this.done+1];this.waypoint=null;this.trail=[];
  if(this.goal)this.net.plan(this.goal);
  if(!this.done){
   const pin=this.free&&p.e;
   this.e=pin?p.e:this.goal?p.to:p.out.find(e=>e.r[3])||p.out[0];
   this.s=pin?p.s:0;this.heading=this.e.dir;
   Object.assign(this,along(this.e,this.s,this.e.lane));this.pose(0)
  }
  this.distance();this.initial=this.left;
  this.limit=this.bundle?.limit??(deliveryLimit(this)+(this.storyJob?.extraSeconds||0)+(this.storyJob?.allowance||0));
  if(this.duo?.alt){
   this.initial=this.duo.fareMetres
  }
  if(!this.bundle||!this.done){this.time=this.limit;this.damage=0;this.impactSeconds=0}
  // The top box takes the full hit. Each box below it is shielded by
  // the one above. Heat loss and the deadline apply to the entire stack.
  else this.damage*=.5
  this.hump=null;this.humpCue='';this.ridge=this.nose=0;
  this.shellUsed=false;this.park=0;this.move=false;this.bag=0;
  if(this.maxi)loadStack(this);
  this.slide=this.kick=this.scrape=0;this.pulling=false;
  this.charge=min(1,this.charge+.48);this.boost=0;this.steer=0;
  this.hint=this.warned=this.preview=null;
  this.events=this.events.filter(q=>!q.hit&&dist(this,q)>26&&(!this.goal||dist(q,this.goal)>(q.kind==='incidente'?42:18)));
  this.cars=this.cars.filter(c=>dist(c,this)>25);
  this.populate(true);
  Object.assign(this,newOrder(this));
  if(this.duo)this.job=doubleJob(this);
  if(this.table&&this.done===1){
   this.customer.order='Tavolata'
   this.job={kind:'express',label:'2 calde ≥85%',prize:150,help:'Porta entrambe le pizze allo stesso tavolo con almeno 85% di qualità.'}
  }
  if(this.bundle){
   const b=this.bundle;
   if(!this.done&&b.order[0]===b.urgent){
    this.job={kind:'express',label:'Calda ≥85%',prize:400,help:'Porta la prima pizza con almeno 85% di qualità.'};
    this.customer.order='Diavola'
   }else{
    this.job.startTime=this.time;this.job.startDamage=this.damage
   }
  }
  if(this.storyJob?.contact&&this.done===(this.table?1:2)){
   this.customer={...this.customer,...this.storyJob.contact}
  }else if(this.night&&!this.free){
   this.customer=nightClient(this.done);this.job=nightJob(this)
  }else if(!this.free&&this.done===this.guestStop){
   this.customer={...this.customer,name:'V. De Luca',guest:true}
  }
  // In the Cup the district challenge replaces the customer request.
  if(this.cup)this.job=null;
  if(this.job)this.assigned.push(this.job.kind);
  this.bay=parkingBay(this);
  this.sideOrder=sideOrder(this,forwardLink);
  if(this.sideOrder)this.offered=true;
  // Pin both kerbside bays to the physical streets before any change
  // of target. Selecting another address must not move either bay.
  if(this.duo?.alt){
   const duo=this.duo;
   duo.bays=new Map([[this.goal,this.bay]]);
   if(this.meet===this.done){
    this.net.plan(duo.alt);
    const route=[];
    for(let n=p;n.to&&route.length<1000;n=n.to.b)route.push(n.to);
    duo.bays.set(duo.alt,parkingBay({net:this.net,goal:duo.alt,meet:this.meet,done:this.done,route}));
    this.net.plan(this.goal)
   }else duo.bays.set(duo.alt,null)
  }
 }
 // A free ride has no deliveries, street obstacles or timed rewards.
 // Sound and graphics use these flags only while free is true.
 setTour(traffic,people){
  if(!this.free)return false;
  this.tourPeople=people;
  if(this.tourTraffic===traffic)return true;
  this.tourTraffic=traffic;
  this.cars=[];this.draftCar=null;this.passSide=this.draftSide=this.draft=this.draftGap=0;
  if(traffic)this.populate(true);
  return true
 }
 teleport(pin){
  if(!this.free||this.road?.chase||!validPin(this.net,pin))return false;
  const {odometer,seconds,charge,signalWait,paidLights,crashes}=this;
  this.reset(this.zone,true,pin);
  // Keep the real distance and world clock. Cancel ongoing manoeuvres,
  // clear the old traffic and do not mint a turbo or a postcard on arrival.
  Object.assign(this,{odometer,seconds,charge,signalWait,paidLights,crashes,sinceWarp:odometer});
  return true
 }
 setTourPin(pin){
  if(!this.free||this.road?.chase||!validPin(this.net,pin))return false;
  const p=tourWaypoint(this.net,pin);
  if(dist(this,p)<14)return false;
  this.routeEdge=null;this.waypoint=p;this.trail=[];
  this.tourPlan??=Array.from({length:this.net.nodes.length+1},()=>({}));
  this.net.plan(p.endpoint||p,this.tourPlan);
  this.distance();return true
 }
 // Change only the destination, never the driving state or timer. If
 // the other door is reached before the selected one, serve it first.
 canSwap(arrival=false){
  return !!this.duo?.alt&&(arrival||this.range>STOP_RADIUS+4)&&this.done===1&&!this.hold&&!this.encounter&&!this.finished
 }
 swapDoors(arrival=false){
  if(!this.canSwap(arrival))return false;
  const alt=this.duo.alt;
  this.duo.alt=this.goal;this.duo.reverse=!this.duo.reverse;
  this.stops[2]=this.goal=alt;this.stops[3]=this.duo.alt;
  this.via(null);
  this.bay=this.duo.bays.get(this.goal);this.park=0;
  return true
 }
 // A user-selected via point is purely navigational. The timer, payout and
 // delivery radius are tied to the original order, also when ignoring GPS.
 via(p){
  this.routeEdge=null;this.tourPlan=null;
  if(!p||p===this.goal||dist(this,p)<14){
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
  const dest=this.waypoint?.endpoint||this.waypoint||this.goal;
  this.range=this.goal?dist(this,this.goal):Infinity;
  if(dest){
   // On the selected street use only the distance still to travel.
   // A point behind us on a one-way requires a legal loop via the end.
   const pin=this.waypoint;
   if(this.tourPlan&&(pin.e===e||pin.e===e.rev)){
    const end=pin.e===e?pin.s:e.l-pin.s;
    const direct=end>=this.s?e:e.rev;
    if(direct){
     this.route[0]=pin.endpoint?direct:pin.inc.find(f=>f.base===direct);
     this.left=abs(end-this.s);
     if(cos(this.heading-direct.dir)<-.45)this.instr={m:0,angle:PI,name:e.r[0],node:direct.a};
     return
    }
   }
   const paths=this.tourPlan||this.net.nodes,atA=paths[e.a.i],atB=paths[e.b.i];
   let prefix=null,k=0;
   // A free start can point down any street at a junction. Until the
   // scooter leaves the junction, give the turn from its actual heading
   // instead of routing round the block or back along a zero-length leg.
   const exit=atA.to;
   const atStart=exit&&exit!==e&&max(this.s,this.odometer-this.sinceWarp)<min(e.w,exit.w)*.5-.35;
   if(atStart){
    e=exit;m=e.l;this.route[0]=e;
    const angle=wrap(e.dir-this.heading);
    if(abs(angle)>.2)this.instr={m:0,angle,name:e.r[0],node:e.a,w:e.w}
   }else if(e.rev&&(atB.to===e.rev||this.s+atA.cost+9<m+atB.cost)){
    if(this.move&&!this.wrong&&cos(this.heading-e.dir)>.15){
     if(this.routeEdge!==e){
      this.routeEdge=e;this.link=forwardLink(e,dest,paths)
     }
     prefix=this.link
    }
    if(!prefix){e=e.rev;m=this.s;this.route[0]=e}
   }
   if(!atStart&&cos(this.heading-e.dir)<-.45)this.instr={m:0,angle:PI,name:e.r[0],node:e.a};
   let j=0;
   while(this.route.length<3500){
    let f=prefix&&k<prefix.length?prefix[k++]:
     j||e.b===this.waypoint?this.trail[j++]:paths[e.b.i].to;
    if(!f)break;
    const angle=wrap(f.dir-e.dir);
    if(abs(angle)>.64||ahead(e)!==(f.base||f)){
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
 // Count each two-way street once, including incoming one-way streets.
 junction(p){
  let count=p.out.length;
  for(const e of p.inc)if(!e.rev)count++;
  return count>2
 }
 // Integrate an independent body. Steering and kerb contacts use only local
 // asphalt and heading. They never consult the GPS path or the next stop.
 drive(dt,input,brake=false,powered=false,priorSpeed=this.v){
  let speed=this.v;
  this.steer=mix(this.steer,input,1-Math.exp(-dt*(input?14:22)));
  const steering=this.steer*min(2.92,(.98+speed*.25),21.8/max(1,speed))*this.grip;
  // Briefly load the front wheel by braking *into* a turn. Fade the
  // extra yaw out at low speed and when countersteering. No GPS snap.
  const loading=brake&&!this.cool&&!this.stun?this.steer*clamp((speed-6)/5,0,1):0;
  this.slide=mix(this.slide,loading,1-Math.exp(-dt*(loading?13:18)));
  if(abs(this.slide)<.002)this.slide=0;
  let yaw=steering*(1+max(0,this.slide*Math.sign(input))*(this.wet?.14:.23));
  const backward=cos(this.heading-this.e.dir)<0;
  const dir=this.e.dir+(backward?PI:0),delta=wrap(dir-this.heading);
  const remaining=backward?this.s:this.e.l-this.s;
  this.drift=0;
  if(this.assist&&remaining>0&&abs(delta)<1.17&&abs(input)<.12&&speed>.1){
   // Straighten a released handlebar, but make the rider take larger
   // bends. Never pull the bars back towards the end of a blind alley.
   const damping=(1-clamp((abs(delta)-.3)*1.5,0,.62))*clamp((1.17-abs(delta))/.37,0,1);
   yaw+=delta*min(9,4+speed*.4)*damping;
   this.drift=clamp(delta*.66,-.32,.32)
  }
  yaw=guideBack(this,dt,input,brake,yaw,priorSpeed);speed=this.v;
  this.heading=wrap(this.heading+dt*yaw);
  const sx=sin(this.heading),sz=-cos(this.heading);
  // At a fork the centre of a side street can pass under a wheel going
  // straight. Compare lateral drift over the width of the approach.
  // Include the remaining yaw of a released handlebar (same decay as above)
  // only for road selection. The body still moves on its actual heading.
  const fork=this.s<this.e.w&&this.junction(this.e.a)||this.e.l-this.s<this.e.w&&this.junction(this.e.b);
  const coast=fork&&dt?steering*dt/Math.expm1(dt*22):0;
  const mx=coast?sin(this.heading+coast):sx,mz=coast?-cos(this.heading+coast):sz;
  let x=this.x+speed*sx*dt,z=this.z+speed*sz*dt;
  const cell=this.net.key(x,z);
  if(this.cell!==cell){this.cell=cell;this.local=this.net.streetAt(x,z)}
  let best=Infinity,clear=Infinity,edge=this.e,s=this.s,wall,ox,oz;
  for(let q of this.local){
   const dx=x-q.a.x,dz=z-q.a.z;
   const t=clamp(dx*q.dx+dz*q.dz,0,q.l),rx=dx-q.dx*t,rz=dz-q.dz*t;
   let d=Math.sqrt(rx*rx+rz*rz),outside=d-q.w*.5+.35;
   if(outside<clear){clear=outside;wall=q;ox=rx;oz=rz}
   const lateral=abs(q.dx*mz-q.dz*mx)*this.e.w;
   const alignment=fork?lateral:(1-abs(q.dx*sx+q.dz*sz))*1.55;
   // Keep a parallel lane even where the two strips overlap for several
   // metres after the fork. This preference ends at either kerb or endpoint.
   const inside=t>0&&t<q.l&&outside<=0&&(q===this.e||q===this.e.rev);
   const grade=(inside?min(d,lateral):d)+max(0,outside)*3+alignment;
   if(grade<best){best=grade;edge=oriented(q,this.heading);s=edge===q?t:q.l-t}
  }
  this.scrape=clear>0&&speed>3&&!this.boundary?.turning?this.scrape+dt:0;
  if(this.scrape>.18){this.chain=this.chainTime=0;this.kick=0}
  if(clear>0&&wall){
   // Keep the wheels on the asphalt during a guided turn, without a second steering impulse.
   let len=hypot(ox,oz),out=this.boundary?.turning?0:(sx*ox+sz*oz)/len;
   x-=ox/len*clear;z-=oz/len*clear;
   if(out*speed>8.3&&speed>11)this.impact(6,'curb');
   if(out>0&&speed>0){
    this.v*=Math.exp(-dt*(out*out*3.4+(this.scrape>.18?.48:0)));
    // A wide approach can extend beyond the kerb of a crossing street.
    // Its rounded end has a different tangent from the incoming road.
    const axial=ox*wall.dx+oz*wall.dz;
    if(abs(axial)>.001){
     if(out>.9)this.v=0;
     const node=axial>0?wall.b:wall.a;
     const open=node.out.length>1||node.out.length===1&&(!node.out[0].rev||node.inc.length>1);
     if(powered&&speed<3&&open){
      // Roll along the rim in the direction chosen by the rider. At a
      // head-on stop prefer a legal exit. Keep blind alleys free to turn.
      const normal=atan2(ox,-oz),angle=wrap(this.heading-normal);
      const exit=node.out.reduce((a,b)=>cos(b.dir-this.heading)>cos(a.dir-this.heading)?b:a);
      const side=abs(input)>.12?input:out<.9?angle:wrap(exit.dir-normal);
      const turn=(side<0?-PI/2:PI/2)-angle;
      this.heading=wrap(this.heading+clamp(turn,-dt*3.8,dt*3.8))
     }
    }else{
     // Hitting a kerb nearly square-on, let the rider choose the side.
     // A neutral handlebar should not send them against a one-way street.
     let turn=wrap(wall.dir-this.heading),back=abs(turn)>PI/2;
     if(out>.85){
      if(abs(input)>.12)back=turn*input<0;
      else if(!wall.rev)back=false
     }
     if(back)turn=wrap(turn+PI);
     this.heading+=turn*min(1,dt*11);
     this.drift=clamp(turn,-.3,.3)
    }
   }
  }
  this.odometer+=hypot(x-this.x,z-this.z);this.x=x;this.z=z;
  const changed=edge!==this.e,ds=s-this.s;
  this.e=edge;this.s=s;this.pose(dt);
  const wasWrong=this.wrong,first=this.route[0];
  this.wrong=!edge.rev&&cos(this.heading-edge.dir)<-.65;
  this.range=this.goal?dist(this,this.goal):Infinity;
  if(changed||wasWrong!==this.wrong||first!==edge&&first!==edge.rev||
    this.range<17||this.left<17||this.instr?.m===0||abs(ds)>3)this.distance();
  else{
   let step=this.route[0]===edge?ds:-ds;
   if(this.instr)this.instr.m=max(0,this.instr.m-step);
   this.left-=step
  }
  // A parallel street can pass within the arrival circle while still a
  // long ride away. Honour the directed approach to a free-ride marker.
  // A timed line is crossed at the flag. On short spurs allow for
  // steering around the road end before reaching its centre.
  const arrival=this.waypoint?.finish?(this.waypoint.endpoint?4:1.55):14;
  if(this.waypoint&&(!this.tourPlan||this.left<arrival)&&dist(this,this.waypoint)<14){
   this.via(null);this.emit('via')
  }
  if(abs(input)>.18&&speed>3)this.lastSteer=this.seconds;
  // A clean bend needs a real change of street direction and a steady exit.
  // Track the physical junction once per shift, independently of navigation.
  let c=this.corner;
  if(this.cool||clear>0||speed<5||!this.move||(c&&this.odometer-c.at>32))this.corner=null;
  else if(!c){
   if(abs(input)>.28&&abs(delta)<.42)this.corner={at:this.odometer,heading:this.heading,dir,settled:0,loaded:0}
  }else{
   const out=edge.dir+(cos(this.heading-edge.dir)<0?PI:0);
   const turn=abs(wrap(out-c.dir));
   if(!c.node&&brake&&abs(input)>.33&&speed>7)
    c.loaded+=Math.sign(input)*dt*min(1,abs(this.slide)*2.5);
   if(changed&&!c.node&&turn>.45)c.node=cos(this.heading-edge.dir)>0?edge.a:edge.b;
   // Unassisted riders straighten the final few degrees by hand.
   // Allow a small corrective input without requiring perfect alignment.
   const steady=this.assist?.2:.47;
   c.settled=abs(wrap(out-this.heading))<steady&&abs(this.steer)<(this.assist?.27:.4)?c.settled+dt:0;
   if(c.settled>.14){
    if(c.node&&turn>.66&&turn<2.6&&abs(wrap(this.heading-c.heading))>.58&&!this.takenCorners.has(c.node)){
     const trail=c.loaded*Math.sign(wrap(out-c.dir))>=.082;
     this.takenCorners.add(c.node);this.credit('curve',false,false,trail)
    }
    this.corner=null
   }
  }
 }
 reverse(){
  if(this.v>2||this.hold||this.encounter)return false;
  this.boundary=null;
  this.slide=this.kick=0;this.pulling=false;
  this.heading=wrap(this.heading+PI);this.steer=0;this.v=0;this.drift=0;this.corner=null;
  if(this.e.rev){this.e=this.e.rev;this.s=this.e.l-this.s}
  this.wrong=!this.e.rev&&cos(this.heading-this.e.dir)<-.65;
  this.pose(0);this.distance();this.emit('turn');return true
 }
 impact(value,kind){
  if(this.cool>0)return;
  if(kind==='buca')hardHole(this);
  const before=this.quality
  const graze=kind==='bump'&&value<=7;
  if(kind==='buca'||kind==='curb'||graze)this.minorHits++
  this.kick=this.slide=0;this.pulling=false;
  this.chainTime=0;this.corner=null;this.lastPass=null;this.lastSteer=-Infinity;
  const absorption=this.shellUsed?0:(this.pro?.[3]||0)*.25;
  this.shellUsed=true;
  this.cool=1.05;this.damage+=value*(1-.2*this.tune[3])*(this.setup?.damage??1)*(1-absorption);this.crashes++;this.chain=0;this.boost=0;
  const loss=graze?.18+value*.03:kind==='incidente'||kind==='bump'?.62:kind==='curb'?.24:.4;
  const delay=impactDelay(this,value);this.impactSeconds+=delay;this.time=max(0,this.time-delay);
  if(this.duo)this.duo.penalty=(this.duo.penalty||0)+delay;
  if(this.maxi)strain(this,0,this.v<6?.52:value<=9?.72:1);
  this.v*=1-loss*impactScale(this);
  const lossCents=this.free?0:Math.ceil(this.looseBonus/20)*5;
  this.bag-=lossCents;
  this.stun=(graze?.055:.16)*impactScale(this);this.emit(kind,{delay,lossCents,graze,loss:Math.max(0,before-this.quality)})
 }
 get hasSpare(){return this.chip===3&&this.spare}
 // A lesson invites a novice to commit to a straight burst. Even a
 // barrier in the other lane and slower cars need to be out of view.
 get clearForTurbo(){
  if(!this.turboReady||this.v<5||this.light||this.hint||this.wrong||this.stun||this.ambulanza?.phase==='arrivo'||this.range<88)return false
  const dx=sin(this.heading),dz=-cos(this.heading),reach=max(60,this.v*3.35)
  const near=q=>{
   const x=q.x-this.x,z=q.z-this.z,d=x*dx+z*dz
   return d>-.7&&d<reach&&abs(z*dx-x*dz)<4.4
  }
  return !this.events.some(q=>!cash(q.kind)&&near(q))&&!this.cars.some(near)
 }
 get turboReady(){
  return !this.road?.flat&&(!this.road?.chase||this.road.chase.phase==='run')&&(this.charge>=.99||partialBoost(this)||this.hasSpare)&&!this.boost&&!this.hold&&!this.encounter&&!this.finished
 }
 turbo(){
  if(!this.turboReady)return false;
  const pulse=partialBoost(this),left=this.hasSpare?this.charge:pulse?this.charge-.5:0
  this.spare=false
  this.move=true;this.charge=0;this.boost=turboSeconds(this);
  if(pulse)this.boost*=.44
  this.charge=min(1,this.charge+left)
  if(!this.reserveUsed&&this.reserveBoost){this.charge=min(1,this.charge+this.reserveBoost);this.reserveUsed=true}
  this.turbos++;this.emit('turbo',{pulse});return true
 }
 get looseBonus(){return Math.max(0,this.bag-(this.maxi&&!this.maxi.lost?PREMIUM:0))}
 stash(cents){
  const gained=this.free?0:Math.max(0,Math.min(cents,400-this.looseBonus))
  this.bag+=gained
  return gained
 }
 credit(kind,close=false,drafted=false,trail=false){
  let amount=kind==='bonus'?50:0,charge=kind==='turbo'?1:.27;
  if(kind==='yield'){amount=35;charge=.35}
  else if(!cash(kind)){
   if(this.blockedCredits)return;
   if(kind==='pass')this.passes++;
   if(drafted)this.drafts++;
   if(kind==='dodge')this.dodges++;
   if(kind==='curve')this.curves++;
   this.chainTime=this.chainLimit;this.chain++;this.bestChain=max(this.chain,this.bestChain);
   const streak=min(6,this.chain-1);
   // A good exit opens a short acceleration window. It neither spends
   // turbo nor drives the scooter if the player lifts off the throttle.
   if(trail||drafted)this.kick=drafted?.8:.68;
   if(kind==='pass'&&this.pro?.[0])this.kick=max(this.kick,.2+.3*this.pro[0]);
   const reward=drafted?90:trail?65:kind==='pass'?35:close?45:15;
   amount=reward+[0,5,15,25,40,55,70][streak];
   charge=.18+.035*min(4,streak)+(drafted?.36:close?.1:kind==='pass'?.06:0)
  }
  this.charge=min(1,this.charge+charge);
  amount=this.stash(amount);
  const skill=creditSkill(this,kind,drafted),banked=bankBoost(this,kind);
  this.emit('collect',{kind,amount:this.free?0:amount,chain:this.chain,close,drafted,trail,skill,banked})
 }
 // Each neighbourhood has a different pace, spacing and mix. Choose it from
 // the current position, also for custom starts and cross-district rides.
 static districts=[
  {cars:10,speed:1,step:34,mix:['bonus','auto','lavori','buca','turbo','incidente','bonus']}, // Lungomare
  {cars:7,speed:.80,step:28,mix:['bonus','buca','turbo','auto','bonus','buca','lavori']}, // Centro
  {cars:12,speed:1.04,step:30,mix:['auto','buca','turbo','auto','bonus','incidente','lavori']}, // Torrione
  {cars:14,speed:.94,step:30,mix:['auto','bonus','auto','buca','auto','turbo','lavori']}, // Pastena
  {cars:11,speed:1.22,step:39,mix:['turbo','auto','bonus','incidente','turbo','auto','buca']}, // Stadio
  {cars:10,speed:.92,step:32,mix:['lavori','bonus','auto','buca','turbo','lavori','auto']}, // Fratte
  {cars:8,speed:.87,step:37,mix:['buca','bonus','auto','buca','turbo','bonus','lavori']} // Casa Manzo
 ];
 // Decide the exit before signalling. The same vehicle/node pair must give
 // the same answer when a street is split into many short OSM links.
 exitFor(c,e){
  const options=forward(e),straight=ahead(e,options);
  const width=c.type==='van'?5.4:c.type==='scooter'?3.4:4.2;
  if((c.straight&&straight.w>=width)||options.length<2)return straight;
  const choices=options.filter(q=>q!==straight&&q.w>=width&&cos(q.dir-e.dir)>-.57);
  if(!choices.length)return straight;
  const n=(Math.imul(c.seed,1664525)^Math.imul(e.b.i,1013904223))>>>0;
  const rate=c.type==='scooter'?45:c.type==='van'?19:31;
  return straight.w<width||n%100<rate?choices[(n>>>9)%choices.length]:straight
 }
 // Cache the next intersection and bend on link entry. This avoids late
 // indicators at junctions that have a small approach segment.
 planTraffic(c){
  c.junction=null;c.bend=0;c.crossAt=c.bendAt=Infinity;
  let e=c.e,at=e.l;
  for(let i=0;i<16;i++){
   const next=this.exitFor(c,e);
   if(!i)c.next=next;
   const crossing=e.b.out.some(f=>f!==next&&f!==e.rev)||e.b.inc.some(f=>f!==e&&f!==next.rev);
   const angle=wrap(next.dir-e.dir);
   if(!c.junction&&crossing){c.junction=e.b;c.crossAt=at}
   if(!c.bend&&abs(angle)>.52){c.bend=angle;c.bendAt=at;c.signalTurn=crossing||abs(angle)>1.1}
   if((c.junction&&c.bend)||at>c.e.l+24||next===e.rev)break;
   e=next;at+=e.l
  }
 }
 // Seed the vicinity, including side streets, then replenish beyond sight
 // as the rider moves. Pickups belong to the shift, not the GPS itinerary.
 populate(first=false){
  const random=this.random||Math.random;
  if(first){this.lastSteer=-Infinity;this.corner=null;this.passSide=0}
  // A crossing takes up the same space in the distribution as a hazard.
  // Leave the slot empty instead of rolling more traffic and roadworks nearby.
  if(this.gaps.length)this.events.push(...this.gaps)
  this.prevWorld={x:this.x,z:this.z};this.events=this.events.filter(q=>{
   const d=dist(q,this);return (d<212||this.lessonRoad?.length&&this.odometer<98&&d<295)&&(!q.hit||!cash(q.kind)||d<20)
  });
  this.cars=this.cars.filter(c=>dist(c,this)<210);
  let nearest=Infinity;
  for(let i=0;i<zones.length;i++)for(let j=1;j<zones[i].length;j++){
   const [x,z]=zones[i][j],d=(this.x-x)**2+(this.z-z)**2;
   if(d<nearest){nearest=d;this.trafficZone=i}
  }
  const profile=Ride.districts[this.trafficZone];
  // Fixed races and the timed double have calibrated traffic and deadlines.
  const ordinary=!this.offerDouble&&!this.bundle&&!this.cup&&!this.daily&&!this.stock&&!this.night;
  const links=this.net.nearby(this),start=this.intro!==false&&this.zone===0&&!this.done&&!this.free;
  if(first){
   this.lessonRoad=[];
   if(start){
    this.lessonRoad=this.route.slice()
   }
  }
  if(this.free){
   this.line=null;
   if(this.tourTraffic===false)return
  }
  // Keep the first two exercises repeatable. Side streets remain populated,
  // but no random cars should enter the lesson from a connecting street.
  const crossesLesson=(e,s,car)=>{
   for(let i=0;i<38;i++){
    if(this.lessonRoad.some(f=>e===f||e===f.rev))return true;
    if(!car)return false;
    if(this.lessonRoad.some(f=>f.b===e.b||f.a===e.b))return true;
    s-=e.l;if(s< -180)return false;
    e=ahead(e)
   }
   return false
  };
  const place=(e,s,sign,kind,v=5.8,fixedLane)=>{
   let car=kind==='auto';
   if(this.free&&!car)return;
   if(car?this.cars.length>=profile.cars:this.events.length>=30)return;
   // The historic centre has slow local scooters in the narrower lanes.
   // Do not seed cars, vans or hard barriers there.
   if(e.w<5.4&&(car?(start||this.trafficZone!==1):kind==='lavori'||kind==='incidente'))return;
   if(e.w<4.2&&!cash(kind))return;
   if(start&&fixedLane===undefined&&crossesLesson(e,s,car))return;
   if(kind==='incidente'&&e.w<6.2)kind='lavori';
   // Set up market vans only on straight, broad approaches with space
   // beside the loading gate. Its swing stops short of the road centre.
   if(!start&&(kind==='lavori'||kind==='incidente')&&e.w>=6.35&&
      s>8&&s<e.l-8&&(e.a.i+Math.floor(s/7))%3===0)kind='portiera';
   if(fixedLane===undefined&&(kind==='incidente'||kind==='lavori'||kind==='buca')){
    const crossing=q=>abs(q.dx*e.dx+q.dz*e.dz)<.77;
    const from=e.a.out.some(crossing)||e.a.inc.some(crossing)?7:0;
    const until=e.l-(e.b.out.some(crossing)||e.b.inc.some(crossing)?7:0);
    if(s<from||s>until){
     if(kind==='buca'){
      if(until<from)return;
      s=clamp(s,from,until)
     }else kind='bonus'
    }
   }
   let lane=sign*min(car?2:1.75,e.w*.224);
   // Vary the offset without taking an extra draw from the traffic
   // stream or changing the fixed layouts for the lesson and races.
   const adjust=ordinary&&!start&&fixedLane===undefined;
   if(!start&&e.w>=5.4&&(kind==='buca'||kind==='lavori')){
    const position=random();
    if(position<.38)lane*=ordinary?.38+position*.32:.47
   }
   if(fixedLane!==undefined)lane=fixedLane;
   if(kind==='portiera')lane=sign*(e.w*.5-.86);
   if(fixedLane===undefined&&humpSite(this,e,s,kind)){kind='dosso';lane=0}
   // Quarter-width spacing in an alley used to put every pothole
   // on the same wheel line. Mix patches near the kerb and the centre.
   if(adjust&&e.w<5.4&&kind==='buca'){
    const band=(e.a.i*29+e.b.i*13+Math.floor(s*2))%9;
    lane=sign*(.58+.08*band)
   }
   let p=along(e,s,lane);
   if(adjust&&(kind==='buca'||kind==='lavori')&&abs(lane)<1.22&&nearbyHazard(this.events,e,p)){
    lane=sign*min(e.w*.5-.9,kind==='buca'?1.5:1.62);p=along(e,s,lane)
   }
   // The road 145 m ahead can double back through our field of view.
   // Check the final position after snapping to the edge of a junction.
   if(!first&&dist(p,this)<max(58,this.v*2.7))return;
   const gap=car?14:kind==='dosso'?68:kind==='incidente'?42:20;
   if(this.goal&&dist(p,this.goal)<gap||this.duo?.alt&&dist(p,this.duo.alt)<gap)return;
   if(!start&&!car&&!cash(kind)&&this.net.lights?.reserved(p,false))return;

   if(fixedLane===undefined&&!start&&ordinary&&size[kind]){
    const safe=kind==='buca'?7:9
    if(blindEnd(e.a,e.b,s,safe)||blindEnd(e.b,e.a,e.l-s,safe))return
   }
   if(!first&&!car&&this.sideOrder&&!this.sideOrder.mark.hit&&dist(p,this.sideOrder.mark)<(this.sideOrder.slow?23:10))return;
   // Allow time to change lanes between successive hazards, especially
   // around the bends of Casa Manzo. Pickups can sit closer to the action.
   if(this.events.some(q=>dist(p,q)<(car?10:cash(kind)||cash(q.kind)?21:profile.step))||
      this.cars.some(c=>dist(p,c)<(car?24:12)))return;
   if(car){
    const courier=start&&kind==='auto'&&fixedLane>0;
    const sample=courier?3.2:random()*7,color=sample|0,dice=sample-color;
    const vans=this.trafficZone===5||this.trafficZone===4?.28:.15;
    const bikes=this.trafficZone===1||this.trafficZone===2?.41:.26;
    const type=courier?'scooter':fixedLane!==undefined?'auto':e.w<5.4||dice<bikes?'scooter':e.w>=6.2&&dice>1-vans?'van':'auto';
    const width=type==='scooter'?.36:type==='van'?.96:color%2?.87:.82;
    const length=type==='scooter'?.91:type==='van'?2.35:color%2?1.99:1.77;
    const straight=start||first&&!this.free&&this.route.includes(e);
    const speed=e.w<5.4?min(6.6,v*profile.speed):v*profile.speed*(type==='van'?.83:type==='scooter'&&!straight?1.13:1);
    const c={...p,e,s,dir:e.dir,v:speed,speed,lane,homeLane:sign,color,type,width,length,
     id:++this.vehicleId,seed:sample*1e7|0,straight,indicator:0,blink:0,braking:false,lean:0};
    this.planTraffic(c);this.cars.push(c)
   }else{
    const overlap=adjust&&size[kind]&&acrossStreet(this.net,e,p,size[kind][0]);
    this.events.push({...p,id:++this.serial,e,s,lane,kind,dir:e.dir,hit:false,overlap})
   }
  };
  if(first&&!this.free){
   // A carried-over car can be the pass opportunity on the next order.
   for(const c of this.cars)if(!c.straight&&this.route.includes(c.e)){
    c.straight=true;this.planTraffic(c)
   }
   let i=0,d=-(this.route[0]===this.e?this.s:this.e.l-this.s);
   // Later ordinary shifts alternate a local convoy, a quieter opening
   // and the usual mix. No extra random draw in lessons or ranked races.
   const returning=ordinary&&this.roundIndex>=2&&this.intro===false;
   const wave=returning?(this.roundIndex+this.done+this.trafficZone)%3:0;
   let next=start?13:wave===1?41:wave===2?54:32;
   const lesson=[[13,'bonus',0],[27,'auto',1.89],[51,'bonus',-1.42],[75,'buca',.55],[139,'lavori',-1.17],[166,'auto',-1.56],[200,'turbo',.75],[239,'bonus',2.45],[277,'portiera',-2.54]];
   let menu=profile.mix.slice();
   if(!start)for(let k=menu.length-1;k>0;k--){let j=random()*(k+1)|0;[menu[j],menu[k]]=[menu[k],menu[j]]}
   for(let e of this.route){
    while(next<d+e.l&&next<min(start?286:234,this.left-23)){
     if(start){
      const [,kind,lane]=lesson[i++];
      place(e,next-d,Math.sign(lane),kind,lane===1.89?5.4:4.6,lane);
      next=lesson[i]?.[0]??Infinity;continue
     }
     let kind=menu[i%menu.length],sign=random()<.5?1:-1;
     const convoy=wave===1&&i<2&&e.w>=5.4&&this.left>215;
     if(convoy){kind='auto';sign=1}
     if(!e.r[2]&&kind==='auto')sign=1;
     if(kind==='auto'&&e.w<5.4)kind='bonus';
     place(e,next-d,sign,kind,(convoy?5.5:4)+random()*2);
     const space=random();
     next+=convoy&&!i?25+space*6:wave===2?profile.step+14+space*29:
      wave===1?profile.step+space*31:profile.step+space*16;
     i++
    }
    d+=e.l;if(d>=(start?286:234))break
   }
  }
  // Give a manually chosen road first pick of the available slots. Include
  // long links whose endpoints may be outside the neighbourhood index.
  if(!first&&!this.free){
   let e=this.e,offset=this.s+(first?39:145);
   for(let i=0;i<60&&offset>e.l;i++){offset-=e.l;e=ahead(e)}
   if(offset<=e.l)place(e,offset,e.r[2]&&random()<.5?-1:1,profile.mix[random()*profile.mix.length|0])
  }
  for(let i=0;i<130&&links.length;i++){
   if(this.cars.length>=profile.cars&&(this.free||this.events.length>=30))break;
   let e=links[random()*links.length|0],s=random()*e.l;
   if(e.l<4)continue;
   let p=along(e,s),m=dist(p,this);
   if(m<(first?46:139)||m>191)continue;
   if(first&&!this.free&&(this.route.includes(e)||e.rev&&this.route.includes(e.rev)))continue;
   let kind=profile.mix[random()*profile.mix.length|0];
   if(this.cars.length<profile.cars&&random()<.23)kind='auto';
   place(e,s,(!e.r[2]&&kind==='auto')||random()<.5?1:-1,kind,5+random()*5)
  }
  this.gaps=[]
  this.events=this.events.filter(q=>{
   if(!q.overlap&&(cash(q.kind)||!this.net.lights?.onStripes?.(q)))return true
   this.gaps.push(q)
   return false
  })
  if(!this.free)prepareLine(this,ahead,first,start)
 }
 // Follow one object from approach to clearance. Being behind a vehicle on a
 // parallel road cannot turn into a pass much later at the next intersection.
 precision(o,kind,ahead,side,w,l,dt){
  if(o.spent)return;
  const pass=kind==='pass';
  if(!kind||this.cool||this.blockedCredits||o.speed<1.2&&!o.run?.clean||this.v<(pass?6:8)||
     abs(side)>5.5||ahead>(pass?34:58)||ahead< -l-2){
   o.run=null;return
  }
  let a=o.run;
  // Do not time out a clean pass while the vehicles are abreast.
  if(a&&(a.kind!==kind||a.ahead-ahead>1.8||ahead-a.ahead>.45||a.age>6.5&&ahead>l+.8&&!a.wake))a=o.run=null;
  // Measure the rider's lane relative to the asphalt, not to the tangent
  // of a hazard around a bend or a car changing lanes.
  const e=this.e,lane=((this.z-e.a.z)*e.dx-(this.x-e.a.x)*e.dz)*(cos(this.heading-e.dir)<0?-1:1);
  if(!a){
   const obstacleLane=cos(this.heading-o.e.dir)<0?-o.lane:o.lane;
   if(ahead>l+.8)o.run={kind,ahead,entry:lane,blocked:abs(lane-obstacleLane)<w,at:this.seconds,age:0};
   return
  }
  a.age+=dt;a.ahead=ahead;
  // Rebase before the rider actually steers. A curved centreline can
  // shift the apparent lane by half a metre on an otherwise straight run.
  if(!pass&&this.lastSteer<a.at-.35)a.entry=lane;
  // Follow a moving vehicle on our actual street, then pull out. Charge
  // earlier at high closing speeds to leave time for a thumb response.
  // No reward until the rider clears the vehicle without touching it.
  if(pass&&(o.e===e||this.lookRoad?.has(o.e)))a.sameRoad=true;
  if(pass&&ahead>l&&(!this.lessonRoad.length||this.odometer>300)){
   const gap=ahead-l,closing=this.v-o.speed;
   const straight=o.e===e||this.lookRoad?.has(o.e);
   const clear=straight&&!o.indicator&&!o.atRed&&!o.braking&&!o.follow&&o.speed>=3&&this.v>=8&&!this.wrong;
   const behind=abs(side)<w+.32&&cos(this.heading-o.dir)>.925&&
    gap>max(4,closing*.7)&&gap<min(9+closing*1.95,closing*3.1,31);
   if(clear&&behind&&!this.boost){
    if(!a.wake)a.wakeAt=this.seconds;
    if(!a.wake||abs(side)<a.alignment){a.wakeLane=lane;a.alignment=abs(side)}
    a.wake=min(1,(a.wake||0)+dt/clamp(.45-closing*.008,.29,.43));
    if(a.wake===1)a.readyUntil=this.seconds+2.6
   }else if(!clear||!(a.readyUntil>=this.seconds)){
    // Losing the slipstream for one sample shouldn't destroy a
    // build-up. Withdraw the passing suggestion immediately, however.
    a.wake=max(0,(a.wake||0)-dt*2.35);a.readyUntil=0;a.guided=0
   }
   if(a.wake&&clear&&gap>2&&(!this.draftCar||gap<this.draftGap)){
    this.draft=a.wake;this.draftCar=o;this.draftGap=gap;
    const red=this.light?.color==='red'&&this.light.m<ahead+12;
    let hint=a.wake===1&&!red&&!this.hint&&gap>closing*(a.guided?.48:.8)&&abs(side)<w+.25?this.passingSpace(o,w):0;
    // passingSpace checks the free lane beside the car. When drafting we
    // must also clear the whole gap *between* it and the player.
    if(hint){
     const blocked=q=>{
      if(q===o||q.kind==='dosso'||cash(q.kind))return false;
      const x=q.x-this.x,z=q.z-this.z,m=x*e.dx+z*e.dz;
      const rear=q.kind?size[q.kind][1]+.3:q.length+.9;
      if(m< -rear||m>ahead+13)return false;
      const margin=q.kind?size[q.kind][0]+.25:q.width+.55;
      const offset=(z*e.dx-x*e.dz)*hint;
      return offset> -margin&&offset<2.8+margin
     };
     if(this.events.some(blocked)||this.cars.some(blocked))hint=0
    }
    this.draftSide=a.guided=hint
   }
  }
  if(abs(ahead)<l){
   if(abs(side)<w){o.run=null;return}
   if(pass){
    // Reward an intentional move for this vehicle or its immediate
    // neighbour in a double pass. A turn several streets ago is irrelevant.
    const delta=this.seconds-this.lastSteer,prev=this.lastPass;
    const pulledOut=delta<1.5||delta<3&&this.lastSteer>=a.at-.2&&abs(lane-a.entry)>.42;
    const together=prev&&prev.e===e&&Math.sign(side)===prev.side&&this.seconds-prev.time<2.15&&delta<4;
    const intro=this.lessonRoad.length&&this.odometer<300&&delta<this.chainLimit;
    if(a.sameRoad&&abs(side)-w<2.9&&(pulledOut||together||intro)){
     a.clean=true;
     if(a.wake===1&&this.seconds<=a.readyUntil&&this.lastSteer>=a.wakeAt&&abs(lane-a.wakeLane)>.5)a.drafted=true
    }
   }else if(this.lastSteer>=a.at-.35&&abs(lane-a.entry)>.42){
    if(abs(side)-w<1)a.close=true;
    if(a.blocked||a.close)a.clean=true
   }
  }else if(ahead<=-l){
   o.run=null;
   if(a.clean){
    if(pass)this.lastPass={time:this.seconds,side:Math.sign(side),e};
    o.spent=true;this.credit(kind,!!a.close,!!a.drafted)
   }
  }
 }
 // Glance off a vehicle or barrier towards the nearest usable shoulder.
 // A bounded correction keeps control with the player even on narrow streets.
 deflect(o,side,width,dt,crossing=false){
  const dir=abs(side)>.12?Math.sign(side):o.lane>0?-1:1;
  let axis=this.heading,shift;
  if(crossing){
   // The flank of a turning car can cut right across the lane. Resolve
   // against the visible body, even when the previous impact is on cooldown.
   axis=o.dir;
   const closing=max(0,-dir*sin(this.heading-axis));
   this.v*=1-closing*closing;
   shift=clamp(dir*(width+.04)-side,-dt*15,dt*15)
  }else{
   // A stationary barrier at the mouth of a junction must never push
   // a rider backwards into the previous street.
   const edge=o.e.w*.5-.35;
   const goal=clamp(o.lane+dir*(width+.04),-edge,edge);
   shift=clamp(goal-o.lane-side,-dt*11,dt*11)*cos(this.heading-o.e.dir)
  }
  const x=this.x+cos(axis)*shift,z=this.z+sin(axis)*shift;
  // At a junction the collider and rider can belong to different
  // streets. Keep the correction inside the union of asphalt strips.
  let distance=Infinity,cx=x,cz=z;
  for(const q of this.local||[this.e]){
   const dx=x-q.a.x,dz=z-q.a.z;
   const t=clamp(dx*q.dx+dz*q.dz,0,q.l),rx=dx-q.dx*t,rz=dz-q.dz*t;
   const len=hypot(rx,rz),outside=len-q.w*.5+.35;
   if(outside<=0){cx=x;cz=z;break}
   if(outside<distance){distance=outside;cx=x-rx*outside/len;cz=z-rz*outside/len}
  }
  this.x=cx;this.z=cz
 }
 // Keep a single priority order for a junction. The nearer arrival goes
 // first, then the lower stable id. A vehicle already across keeps priority
 // until its tail has cleared the conflict area.
 mustYield(c,d){
  const node=c.junction;
  if(d<c.length+1||d>18)return false;
  const dx=node.x-this.x,dz=node.z-this.z;
  const light=this.light;
  const riderRed=light?.color==='red'&&light.m<32&&dist(light.p,node)<24;
  if(!riderRed&&abs(dx)<32&&abs(dz)<32&&abs(cos(c.dir-this.heading))<.8){
   const front=dx*sin(this.heading)-dz*cos(this.heading);
   if(front> -2.6&&front<max(2.6,this.v*1.25)&&abs(dx*cos(this.heading)+dz*sin(this.heading))<3.4)return true
  }
  for(const f of this.cars){
   if(f===c||f.atRed&&!f.clearing)continue;
   // Some intersections are represented by two close OSM nodes. Never
   // make two vehicles already inside wait for each other's rear bumper.
   if(c.clearing&&f.clearing===node&&f.junction===c.clearing){
    if(f.id<c.id)return true;
    continue
   }
   if(f.clearing===node)return true;
   if(c.clearing||f.junction!==node)continue;
   const gap=f.crossAt-f.s;
   if(gap>18||cos(c.dir-f.dir)>.8)continue;
   if(cos(c.dir-f.dir)<-.8&&c.bendAt!==c.crossAt&&f.bendAt!==f.crossAt)continue;
   const eta=gap/f.v-d/c.v;
   if(gap<f.length+1||eta<0||eta===0&&f.id<c.id)return true
  }
  return false
 }
 // A wreck on a two-way street temporarily removes a lane. Give whichever
 // vehicle reaches it first enough room to pull out and return to its side.
 yieldAtBlock(c,q,d){
  const e=c.e;
  for(const f of this.cars){
   if(f===c||cos(f.dir-e.dir)>-.82)continue;
   // The approach on the other side is already yielding to us. Clear
   // the junction while that vehicle is still fully in its own lane.
   if(c.clearing&&f.junction===c.clearing&&!f.clearing&&f.crossAt-f.s>f.length+1&&
      f.lane>f.width&&!f.shift)continue;
   const x=f.x-q.x,z=f.z-q.z,other=x*e.dx+z*e.dz;
   // The obstruction is offset by a lane. Measure the oncoming vehicle
   // from the road centre, otherwise a bend can hide the entire far lane.
   if(other< -14||other>d||abs((f.z-e.a.z)*e.dx-(f.x-e.a.x)*e.dz)>e.w*.5)continue;
   if(other< -10&&f.lane>.92&&!f.shift)continue;
   if(other<d||f.id<c.id)return true
  }
  return false
 }
 // A slower vehicle may cover the safe line just as the scooter reaches
 // a hole. Warn before the rider commits to passing on the blocked side.
 tightPass(m,lane,obstacle,width){
  if(this.v<9||m>this.v*1.7)return false
  for(const c of this.cars){
   if(c.speed>this.v-3||c.indicator||!this.lookRoad.has(c.e)||cos(c.dir-this.e.dir)<.97||
      abs(c.lane-lane)>c.width+.34||obstacle*c.lane>=0||
      abs(obstacle-c.lane)>width+c.width+1.3)continue
   const gap=(c.x-this.x)*this.e.dx+(c.z-this.z)*this.e.dz
   if(gap>0&&gap<m&&abs(m-gap-c.speed*m/this.v)<c.length+4)return true
  }
  return false
 }
 // Only suggest a way out of a queue if a scooter actually fits and no
 // opposing vehicle, barrier or junction is about to occupy the gap.
 passingSpace(c,w){
  if(this.range<30||c.indicator||c.junction&&c.crossAt-c.s<18||c.bendAt-c.s<18)return 0;
  const {e}=c,sign=c.lane>0?-1:1,offset=sign*(w+.2);
  if(abs(c.lane+offset)>e.w*.5-.48)return 0;
  for(const f of this.cars){
   if(f===c)continue;
   const x=f.x-c.x,z=f.z-c.z,front=x*e.dx+z*e.dz;
   if(front> -10&&front<(cos(e.dir-f.dir)>.8?18:38)&&abs(z*e.dx-x*e.dz-offset)<f.width+.62)return 0
  }
  for(const q of this.events){
   if(cash(q.kind)||q.kind==='dosso')continue;
   const x=q.x-c.x,z=q.z-c.z,front=x*e.dx+z*e.dz;
   if(front> -4&&front<21&&abs(z*e.dx-x*e.dz-offset)<size[q.kind][0]+.3)return 0
  }
  return sign
 }
 moveVehicle(c,speed,target,signal,dt){
  const scooter=c.type==='scooter';
  speed=min(speed,c.speed+dt*(scooter?4:c.type==='van'?2.1:3.1));
  c.stopLight=speed<c.speed-dt*.8||speed<.5?.38:max(0,(c.stopLight||0)-dt);
  c.braking=c.stopLight>0;c.speed=speed;
  if(signal){c.indicator=signal;c.blink=.32}
  else if(c.indicator&&(c.blink-=dt)<=0)c.indicator=0;
  const shift=dt*(scooter?3.5:2.55);
  c.lane+=clamp((target-c.lane)*min(1,dt*2.35),-shift,shift);
  if(c.clearing&&(c.release-=speed*dt)<=0)c.clearing=null;
  c.s+=speed*dt;
  while(c.s>=c.e.l){
   if(c.e.b===c.junction){c.clearing=c.junction;c.release=c.length+2.1}
   c.s-=c.e.l;c.e=c.next;this.planTraffic(c)
  }
  // Start turning the visible body a few metres before the OSM vertex;
  // limit yaw rate so the inside wheels never swing around a stopped car.
  const e=c.e,bend=wrap(c.next.dir-e.dir);
  const desired=e.dir+bend*.5*clamp(1-(e.l-c.s)/min(4,e.l),0,1);
  const rate=min(scooter?3.4:2.3,speed/max(.9,abs(c.lane)+.4));
  const yaw=clamp(wrap(desired-c.dir)*8,-rate,rate);
  c.dir+=yaw*dt;
  if(scooter)c.lean=mix(c.lean,clamp(yaw*speed*.039,-.36,.36),min(1,dt*8));
  c.x=e.a.x+e.dx*c.s+cos(c.dir)*c.lane;c.z=e.a.z+e.dz*c.s+sin(c.dir)*c.lane
 }
 lookAhead(){
  // Look along the physical continuation of the lane, never the GPS path.
  // The tangent of a barrier 45 m around a bend can miss the rider by metres.
  if(this.lookEdge!==this.e){
   this.lookEdge=this.e;this.lookRoad=new Set;
   let e=this.e;
   for(let m=-e.l;m<65&&!this.lookRoad.has(e);m+=e.l,e=ahead(e)){
    if(cos(e.dir-this.e.dir)<.7)break;
    this.lookRoad.add(e);if(e.rev)this.lookRoad.add(e.rev)
   }
  }
  return this.lookRoad
 }
 traffic(dt,brake=false,gas=false){
  rollHump(this,dt,gas,brake);
  if(dist(this.prevWorld,this)>33)this.populate();
  const previous=this.warned;this.warned=null;
  let danger=58;this.hint=null;this.passSide=0;
  const sx=sin(this.heading),sz=-cos(this.heading);
  this.lookAhead();
  const lights=this.lessonRoad.length&&this.odometer<300?null:this.net.lights;
  if(lights)lights.tick(this,dt,brake);
  const lane=(this.z-this.e.a.z)*this.e.dx-(this.x-this.e.a.x)*this.e.dz;
  for(let q of this.events){
   if(q.hit&&cash(q.kind))continue;
   const dx=q.x-this.x,dz=q.z-this.z;
   if(abs(dx)>60||abs(dz)>60){q.run=null;continue}
   if(cash(q.kind)){
    if(dx*dx+dz*dz<1.46){q.hit=true;this.credit(q.kind)}
    continue
   }
   let side=dx*q.e.dz-dz*q.e.dx,gap=dx*q.e.dx+dz*q.e.dz;
   let fwd=dx*sx+dz*sz,align=sx*q.e.dx+sz*q.e.dz;
   if(q.kind==='dosso'){
    approachHump(this,q,gap,side,align,gas,brake,dt);continue
   }
   let [w,l]=size[q.kind];
   if(q.kind==='portiera'){
    // Start the swing far enough in advance even at full boost. It
    // stays where it is near the rider and closes after they have left.
    const facing=abs(align)>.77&&fwd>Math.max(14,this.v*1.1)&&fwd<54;
    const target=facing?1:fwd>54||fwd< -5?0:q.open||0;
    q.open=clamp((q.open||0)+dt*(target?1.42:-.94),0,1);
    const reach=1.05*sin(q.open*1.31);
    const door=side*q.lane<=0&&gap> -1.65&&gap<.05;
    w=door?1.02+reach:1.07
   }
   if(!q.contact&&fwd>0&&fwd<danger){
    const projected=this.lookRoad.has(q.e)&&abs(align)>.75;
    const offset=projected?(cos(q.e.dir-this.e.dir)>0?lane:-lane)-q.lane:side;
    // The local lane and the scooter's heading diverge coming out
    // of a bend. Once visible, give the warning a wider exit margin
    // so small corrections do not repeatedly hide and show it.
    const width=q.kind==='portiera'?2.15:w
    const cross=abs(dz*sx-dx*sz)
    const margin=projected?(this.lessonRoad.length?.04:.18):.28
    const bend=projected&&!this.lessonRoad.length&&(q.kind==='buca'||q.kind==='lavori')
    const inside=bend&&abs(offset)<width+(previous===q&&abs(lane)<.8?1.05:q.kind==='lavori'?.56:.46)&&insideBend(q,offset)
    // On a sequence of short links the front wheel keeps its tangent
    // briefly before following the bend. Allow that outward drift only
    // for a hazard reaching the centre line on the approaching curve.
    const outside=bend&&abs(q.lane)<width&&fwd<this.v*1.6&&abs(offset)<width+.82&&
     abs(offset)<width+margin+this.v*.1*sin(q.e.dir-this.e.dir)*Math.sign(offset)
    const onCourse=inside||outside||(projected||cross<3.5&&abs(align)>.63)&&abs(offset)<width+margin
    const close=fwd<max(11,this.v*1.07)&&abs(align)>.72
    const converging=close&&cross<width+.1&&abs(offset)<width+1
    const retain=previous===q&&abs(offset)<width+.58&&(projected||cross<4)
    const squeeze=!onCourse&&projected&&abs(align)>.97&&abs(offset)<width+1.4&&
     (q.kind==='buca'||q.kind==='lavori')&&this.tightPass(fwd,lane,align>0?q.lane:-q.lane,width)
    if(onCourse||!this.lessonRoad.length&&(converging||retain||squeeze)){
     this.warned=q;
     danger=fwd;this.hint={kind:q.kind,id:q.id,m:fwd,side:align>0?-offset:offset}
    }
   }
   if(abs(gap)<l&&abs(side)<w&&(q.kind!=='buca'||q.contact||onHole(side,gap,align,sz*q.e.dx-sx*q.e.dz))){
    if(!q.contact){
     q.contact=q.hit=q.spent=true;
     // A rider boxed in by traffic can feather the brake and roll
     // through. Sample once at contact, including when leaving a stop.
     if(q.kind==='buca'){
      q.soft=softCrossing(this.v,this.tune[2])
      if(q.soft){
       if(this.v>1.3)this.emit('suspension')
      }else this.impact(clamp(Math.round((this.v*3.6-potholeLimit(this.tune[2]))*.42),2,9),q.kind)
     }else this.impact(q.kind==='lavori'?14:22,q.kind)
    }
    if(q.kind!=='buca'||!q.soft&&this.v>5)this.deflect(q,side,w,dt)
   }else if(abs(gap)>l+4||abs(side)>w+1.5)q.contact=q.hit=false;
   this.precision(q,abs(align)>.77?'dodge':null,align>0?gap:-gap,side,q.kind==='buca'?wheelClearance:w,l,dt)
  }
  // Resolve the approaches before testing who has priority at a junction.
  for(const c of this.cars){
   // Avoid trapping a rider for an entire block behind a slow van that
   // just turned into a narrow lane. Braking and priority still apply.
   const cruise=c.e.w<5.4?clamp(c.v,7,8):c.v;
   c.allowed=lights?lights.limit(c,cruise,trafficSeconds(this)):cruise
  }
  for(let c of this.cars){
   const {e,width,length}=c,w=width+.34,l=length+.86;
   let speed=pedestrianLimit(this.timeTrial?null:this.road,c,c.allowed),signal=0;
   if(c.bend){
    const d=c.bendAt-c.s,limit=clamp((c.type==='scooter'?7:5.7)/abs(c.bend),3.1,10);
    speed=min(speed,Math.sqrt(limit*limit+9*max(0,d-1.6)));
    if(c.signalTurn&&d<max(9,c.v*1.8))signal=Math.sign(c.bend)
   }
   if(c.junction&&this.mustYield(c,c.crossAt-c.s))speed=min(speed,max(0,(c.crossAt-c.s-length-2.1)*1.25));
   // Match a slower queue in the same lane, keeping a full car length even
   // behind stopped traffic. Cars in the adjacent lane can move freely.
   for(let f of this.cars){
    if(c===f)continue;
    const dx=f.x-c.x,dz=f.z-c.z;
    if(abs(dx)>15||abs(dz)>15||abs(dz*e.dx-dx*e.dz)>width+f.width+.14)continue;
    const gap=dx*e.dx+dz*e.dz;
    if(gap>0&&gap<15&&cos(c.dir-f.dir)>.72)speed=min(speed,max(0,(gap-length-f.length-.75)*1.6))
   }
   const room=max(0,e.w*.5-width-.15),laneWidth=min(room,clamp(e.w*.23,1.33,1.7));
   let target=e.r[2]?c.homeLane*laneWidth:min(room,e.lane),blocked=Infinity,obstacle;
   for(let q of this.events){
    if(cash(q.kind)||q.kind==='buca'||q.kind==='dosso')continue;
    let dx=q.x-c.x,dz=q.z-c.z,gap=dx*e.dx+dz*e.dz;
    if(gap< -5||gap>25||gap>=blocked)continue;
    // Use the road axis. The car starts yawing before a bend, so
    // subtracting its lane from its pose can flip the passing side.
    const offset=(q.z-e.a.z)*e.dx-(q.x-e.a.x)*e.dz;
    if(abs(offset)>=e.w/2)continue;
    if(e.rev&&gap>9&&this.yieldAtBlock(c,q,gap)){
     speed=min(speed,max(0,(gap-11-length)*1.35));continue
    }
    const clearance=size[q.kind][0]+width;
    if(abs(offset-target)<clearance){
     obstacle=q;blocked=gap;target=clamp(offset+(offset>0?-1:1)*clearance,-room,room);
     if(gap>0)speed=min(speed,Math.sqrt(25+8*max(0,gap-length-4)))
    }else if(q.kind==='lavori'&&gap>0&&gap<length+3.5&&
      abs(offset-c.lane)<width+.9&&(e===q.e||e.rev===q.e)){
     // On the way back from a pass the normal lane may already be clear
     // while the front of the vehicle is still in line with a barrier.
     const shiftTime=(width+.9-abs(offset-c.lane))/(c.type==='scooter'?2.9:2.1)+max(0,c.wait||0);
     const safe=max(1.2,(gap-length-.5)/shiftTime);
     if(speed>safe){obstacle=q;blocked=gap;speed=safe}
    }
   }
   const dx=this.x-c.x,dz=this.z-c.z,fx=sin(c.dir),fz=-cos(c.dir);
   const gap=dx*fx+dz*fz,side=dz*fx-dx*fz,align=sx*fx+sz*fz,same=align>.78;
   // If the rider is stopped against our flank, clear the junction.
   // Braking for a rider ahead still takes priority at the front bumper.
   const crossing=abs(align)<.78;
   const flank=c.contact&&crossing&&gap<length&&abs(side)>width;
   if(!flank&&abs(side)<w+(gap>l?.22:0)&&gap>0&&gap<11){
    if(same||this.v<1.3)speed=min(speed,max(0,(same?this.v:0)+(gap-l-.54)*1.8));
    if(!same&&this.v<1.3)target=(side+c.lane>0?-1:1)*min(1.8,room)
   }
   // If both vehicles have actually stopped, treat the green light as
   // a queue restart. Approaching at speed is still a rear-end impact.
   if(c.atRed&&same&&!c.contact&&abs(side)<w&&gap<=-l&&gap> -8&&this.v<.5&&c.speed<1.3){c.follow=true;c.restartLimit=0}
   if(!same||abs(side)>w+.74||gap< -12||gap>0)c.follow=false;
   const queued=c.follow&&gap> -6&&abs(side)<w&&this.v>1&&speed<10;
   c.queue=queued?(c.queue||0)+dt:0;
   if(c.queue>.7)c.pullAside=2.2;
   else if(c.pullAside)c.pullAside=max(0,c.pullAside-dt);
   if(c.pullAside&&blocked===Infinity&&!signal){
    target=Math.sign(target)*min(room,abs(target)+.36);
    if(c.queue>1.1&&!this.hint&&!c.atRed)this.passSide=this.passingSpace(c,w)
   }
   // Before entering the opposite lane allow an approaching rider to
   // clear the bottleneck. A car already alongside the blockage must
   // finish pulling out: stopping it there would seal the only exit.
   if(obstacle&&e.rev&&blocked>length+4&&align<-.82&&this.v>1.3&&
      gap> -l&&(this.lookRoad.has(e)||this.lookRoad.has(obstacle.e))){
    const home=min(room,e.lane);
    const offset=(cos(this.e.dir-e.dir)<0?-lane:lane)-home;
    // Targets release 5 m past the obstruction. Include the return
    // indicator, the lateral movement and a margin for easing into lane.
    const returning=.85+abs(target-home)/(c.type==='scooter'?3.5:2.55);
    const crossingTime=(blocked+5)/clamp(c.v,3,6)+returning;
    if(offset*(target-home)>0&&abs(offset)>width&&
       abs(offset)<abs(target-home)+w+.1&&gap<blocked+5+l+c.v*returning+this.v*crossingTime){
     // Roll up to the waiting point as the scooter passes instead of
     // sprinting to the bottleneck and braking into a stationary queue.
     const roomToWait=max(0,blocked-length-6);
     const arrival=max(.1,(gap-roomToWait+l)/this.v);
     const roll=max(1.5,roomToWait/arrival,c.speed-4*dt);
     target=home;speed=min(speed,roomToWait*1.35,roll)
    }
   }
   // Announce a lane change before moving into the rider's passing lane.
   const switchSide=target-c.lane;
   if(abs(switchSide)>.74){
    const direction=Math.sign(switchSide);
    if(c.shift!==direction){c.shift=direction;c.wait=.4}
    if(!signal)signal=direction;
    // A rider already behind the rear bumper leaves the lane clear.
    // Waiting for that rider to pass would pin both vehicles in the middle.
    const closing=same&&!c.follow?clamp((this.v-speed)*.65,0,9):0;
    // After rear contact the scooter may still be inside the safety
    // margin. It cannot clear a merge if its speed is capped by us.
    const trailing=same&&c.follow&&gap< -length&&abs(side)<w;
    if((c.wait-=dt)>0||!trailing&&gap> -l-closing&&gap<l+1.6&&side*direction>0&&abs(side)<abs(switchSide)+w){
     target=c.lane;
     if(blocked>0)speed=min(speed,max(0,(blocked-length-3.1)*1.35))
    }
   }else c.shift=0;
   if(c.follow&&abs(side)<w){
    // A clean launch needs room to initiate a pass (0.8 m in precision).
    // Cars stop for pedestrians too. Apply the same pre-step limit as at
    // a red light, or repeated gas presses creep through the rear bumper.
    const restart=c.restartLimit!=null||speed<.5,pace=restart?min(speed,c.speed):speed;
    const limit=max(0,pace-(gap+l+(restart?.95:.32))*1.5);
    this.v=min(this.v,limit);
    if(restart)c.restartLimit=limit
   }else c.restartLimit=null;
   if(abs(gap)<l&&abs(side)<w){
    const pace=min(speed,c.speed)
    if(!c.contact&&this.v>1.3&&(!same||this.v>pace+.2)){
     // At a queue the boxes can meet as both riders ease off. Settle
     // behind the vehicle instead of applying a full-speed crash.
     const ahead=same&&gap<0
     const closing=max(0,this.v-pace)
     const settling=ahead&&align>.97&&gap< -length&&this.v<5&&closing<1.6
     if(!settling){
      const full=c.type==='scooter'?11:c.type==='van'?19:16
      // Account for a small speed difference on a straight, but retain
      // the risk of swerving at speed or meeting oncoming traffic.
      let speedAtImpact=same?max(closing,this.v*.6):this.v
      // Alongside a car most of the speed difference is tangential.
      // Keep the full cost for a rear-end hit or a sharp swerve.
      if(same&&gap> -length&&abs(side)>width*.8){
       const across=this.v*(sz*fx-sx*fz)-pace*sin(e.dir-c.dir);
       speedAtImpact=min(speedAtImpact,abs(across)+closing*.12)
      }
      const value=max(3,Math.round(full*min(1,speedAtImpact/8)))
      this.impact(value,'bump')
     }
     if(settling)c.restartLimit=pace
     c.spent=true;c.follow=ahead
    }
    c.contact=true;
    if(align<-.78&&gap>0&&abs(side)<width){
     // Two vehicles can close faster than the lateral correction can
     // separate them. Brake both on head-on impact until the flank clears.
     const time=max(dt,(w-abs(side))/11);
     const limit=max(0,gap-length)/time,total=this.v+speed;
     if(limit<total){this.v*=limit/total;speed*=limit/total}
    }
    if(same&&gap< -length)this.v=min(this.v,pace);
    // At right angles the rider can clear the nose while the car yields.
    // The full longitudinal safety margin still counts for impact damage.
    else if(!crossing||gap<length)this.deflect(c,side,w,dt,crossing)
   }else if(abs(gap)>l+1.22||abs(side)>w+.74)c.contact=false;
   const kind=same&&this.v>speed+.3?'pass':align<-.78?'dodge':null;
   this.precision(c,kind,same?-gap:gap,side,w,l,dt);
   this.moveVehicle(c,speed,target,signal,dt)
  }
 }
 step(dt,{gas=false,brake=false,steer=0}={}){
  this.draft=this.draftGap=this.draftSide=0;this.draftCar=null;
  if(this.finished||heldByPatrol(this,dt))return;
  if(this.encounter){
   const q=this.encounter;q.age+=dt;
   if(q.called!=null&&(q.called+=dt)>=1.9)this.resolveParking(false);
   return
  }
  if(this.hold>0){
   this.hold=max(0,this.hold-dt);
   if(this.hold<=0){if(this.done===3){this.finished=true;this.emit('finish');return}
    this.bill=null;this.begin(this.goal);this.emit('next')}
   return
  }
  // Holding the brake to yield is not consent to spend repair time.
  const wait=this.move?waitAtRed(this,dt,gas):0;
  const pumping=pump(this,dt,gas,brake&&!wait);
  if(gas)this.move=true;
  const elapsed=pumping||dt-wait;
  this.cool=max(0,this.cool-elapsed);this.stun=max(0,this.stun-elapsed);
  // Repairs count against both the stop deadline and the shift goal.
  if(this.move||pumping){
   this.signalWait+=wait;
   this.chainTime=max(0,this.chainTime-elapsed);
   if(!this.chainTime)this.chain=0;
   this.time-=elapsed;this.seconds+=elapsed;
   if(this.time<=0&&!this.road?.chase){this.finished=true;this.emit('timeout');return}
  }
  if(brake){this.boost=0;if(!wait)this.kick=0}
  this.kick=max(0,this.kick-elapsed);
  this.pulling=!!(!this.road?.flat&&gas&&!brake&&this.kick&&!this.boost);
  this.boost=max(0,this.boost-dt);this.charge=min(1,this.charge+dt*this.v/460);
  let accel=brake?-this.brakes:this.boost?17:gas?(9.8+this.tune[0]*.85)*(this.setup?.launch??1)-this.v*.24:-3.9;
  if(this.road?.flat&&accel>0)accel*=.6;
  if(this.pulling)accel+=7.8;
  let top=this.maxSpeed+(this.boost?7:this.pulling?2.45:0);
  if(this.v>top)accel=min(accel,-6.8);
  const priorSpeed=this.v;
  if(!this.stun||brake)this.v=clamp(this.v+dt*(accel-.003*this.v*this.v-this.slope*5),0,max(this.v,top));
  // Only kinetic energy shed at the brake above 36 km/h. A collision
  // or queue constraint applied elsewhere cannot recharge the gauge.
  if(brake&&this.pro?.[1]&&priorSpeed>10){
   this.charge=min(1,this.charge+.01*this.pro[1]*max(0,priorSpeed-max(10,this.v)))
  }
  // Match a stopped queue before integrating: otherwise repeated
  // taps of gas creep through the bumper one physics step at a time.
  for(const c of this.cars)if(c.restartLimit!=null)this.v=min(this.v,c.restartLimit);
  const metres=this.odometer,lastX=this.x,lastZ=this.z
  this.drive(dt,steer,brake,!brake&&(gas||this.boost>0),priorSpeed);
  if(this.chip===2)coast(this,this.odometer-metres,gas,brake)
  if(this.maxi&&this.move)strain(this,dt);
  // Briefly crossing the mouth of a one-way street is harmless. Only
  // sustained riding against its direction suspends precision bonuses.
  this.against=this.wrong?this.against+(this.v>1?dt:0):0;
  this.blockedCredits=this.against>=2-1e-8;
  if(this.blockedCredits){this.chain=this.chainTime=0;this.corner=null}
  if(this.move){streetStep(this,lastX,lastZ,dt,brake);this.traffic(dt,brake,gas);rideLine(this);soccorso(this,dt,brake)}
  if(this.time<=0&&!this.road?.chase){this.finished=true;this.emit('timeout');return}
  if(this.road?.chase){this.park=0;return}
  if(this.move&&this.sideOrder)collectSideOrder(this);
  const j=this.job;
  if(j?.kind==='turbo'&&j.progress<j.target){
   j.progress=this.boost>0?j.progress+this.odometer-j.last:0;
   j.last=this.odometer
  }
  // Braking for a corner beside the other customer is not a delivery.
  const other=this.duo?.alt&&this.done===1&&dist(this,this.duo.alt)<=STOP_RADIUS;
  if((this.range<=STOP_RADIUS||other)&&this.v<1.6&&(!gas||brake)){
   this.park+=dt;
   // The short hold distinguishes a stop from rolling through a
   // junction. Never lose to that delay after coming to a full stop.
   // A rider braking just short of the inner circle can ease back
   // onto the throttle. Never defer a free bay or the other door.
   const pause=!other&&this.correctingStop ? .96 : .27
   if(this.park>pause||this.v===0&&this.time<=.27){
    if(other)this.swapDoors(true);
    this.v=0;this.kick=this.slide=this.boost=0;this.pulling=false;
    if(this.done===this.meet&&!inBay(this)){
     this.encounter=parking(this);this.emit('parking',this.encounter)
    }else this.deliver()
   }
  }else this.park=0
 }
 get correctingStop(){
  if(!this.park||this.hold||this.encounter||this.range>STOP_RADIUS||this.v>=1.6||this.time+this.park<1)return false
  if(this.night||this.daily||this.exam||this.bundle||this.cup)return false
  // The precision objective also occurs on shared deliveries. Leave
  // the existing stop delay alone if the shared bonus is about to expire.
  if(this.offerDouble&&(this.storyJob?.stat!=='stopsClose'||this.duo&&bonusTime(this)+this.park<1))return false
  const target=preciseStop(this)
  if(!target||this.range<=target||inBay(this))return false
  return (this.goal.x-this.x)*sin(this.heading)-(this.goal.z-this.z)*cos(this.heading)>0
 }
 get quality(){return this.bill?.quality??quality(this)}
 get objective(){return objective(this)}
 // A fresh accelerator press may skip the rest of the handoff. Advance
 // only the cutscene, using the same transition as an automatic restart.
 depart(){
  if(!this.hold||this.done>=3||this.finished)return false;
  this.step(this.hold);return true
 }
 callPatrol(){
  const q=this.encounter;
  if(!q?.report||!q.walk||q.called!=null||this.finished)return false;
  q.called=0;return true
 }
 resolveParking(pay){
  if(!this.encounter||this.hold>0||this.finished)return false;
  if(this.encounter.called!=null&&this.encounter.called<1.9)return false;
  const choice=pay?this.encounter.pay:this.encounter.walk;
  if(!choice)return false;
  const risk=this.encounter.risk;
  this.encounter=null;
  return this.deliver(choice.fee,choice.delay,!pay&&risk&&this.road.roll()*100<risk)
 }
 deliver(fee=0,delay=0,tampered=false){
  if(this.hold>0||this.done>=3||this.finished||this.encounter)return false;
  const bill=receipt(this,fee,delay);
  if(!bill)return false;
  if(tampered&&damageWheel(this,'sosta'))bill.flat=true;
  this.time-=delay;this.seconds+=delay;
  if(this.done===this.meet&&inBay(this))bill.freeParking=true;
  if(this.patrolShift&&delay)bill.reported=true;
  if(this.maxi)bill.maxi=!this.maxi.lost;
  if(!this.damage)this.clean++;
  if(this.range<=6)this.stopsClose++;
  if(bill.maxi)this.maxiSafe++;
  if(bill.hot)this.stopsHot+=bill.boxes;
  this.bill=bill;this.bonus+=bill.bonus;
  this.fares+=bill.fare;this.tips+=bill.tip;this.fees+=bill.fee;this.money+=bill.net;
  if(this.bundle){
   this.bundle.grades.push(bill.quality);
   if(bill.hot)this.bundle.hot++
  }
  if(bill.extra)this.jobsWon++;
  this.payout=paidNow(this,bill);
  this.pending+=bill.net-this.payout;
  this.pts+=bill.quality*bill.boxes;this.done+=bill.boxes;this.hold=HANDOFF;
  const skill=dropSkill(this);if(skill)bill.skill=skill;
  // Remember faces across shifts in this session, only after the handoff.
  const c=this.customer
  if(!c.guest&&!c.line&&!this.night){
   this.recentCustomers.push(c.variant)
   if(this.recentCustomers.length>8)this.recentCustomers.shift()
  }
  this.emit('drop',bill);return true
 }
 // A satisfied request can offset one minor mistake per shift. It
 // never restores heat, money or time, or changes the actual crash log.
 ratedHits(request=this.jobsWon){
  return this.crashes-(request&&this.minorHits>0?1:0)
 }
 // Parking alternatives and the final scoreboard use the same thresholds.
 rating(points,request,hot=this.bundle?.hot){
  if(this.bundle)return hot===3?3:hot>=2?2:1;
  const hits=this.ratedHits(request)
  return points>=273&&hits<=1&&request?3:points>=216&&hits<=2?2:1
 }
 get stars(){return this.done<3?0:this.rating(this.pts,this.jobsWon)}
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
