import {pointKey,roadSections} from './viabilita.js'

const {abs,atan2,cos,sin,sign,sqrt,min,max,PI}=Math
const angle=a=>atan2(sin(a),cos(a))

// Count physical streets, including incoming one-way lanes. The end of a
// named OSM way, a municipal border and a GPS destination are not limits.
export function roadLimits(data,net){
 const limits=new Map()
 for(const p of net.nodes){
  if(p.out.length===1&&p.inc.every(e=>e.rev))
   limits.set(p,{dead:true,closed:[]})
 }
 // For maps with scenery use the renderer's split, including ways
 // only partly open to scooters.
 if(!data.roads.every(r=>r[4]))return limits
 const nodes=new Map(net.nodes.map(p=>[pointKey(p.x,p.z),p]))
 for(const [,,,,line] of roadSections(data).closed){
  for(let i=0;i<line.length;i+=2){
   const p=nodes.get(pointKey(line[i],line[i+1]))
   if(!p?.out.length)continue
   if(!limits.has(p))limits.set(p,{dead:false,closed:[]})
   for(const j of [i-2,i+2])if(j>=0&&j<line.length){
    limits.get(p).closed.push(atan2(line[j]-p.x,p.z-line[j+1]))
   }
  }
 }
 return limits
}

// A grey branch only matters when aiming into it. If two strips leave at
// almost the same angle, keep the open one free in either travel direction.
function blocked(node,limit,h){
 return limit.closed.some(a=>cos(h-a)>.92)&&
  !node.out.some(e=>cos(h-e.dir)>.84)&&
  !node.inc.some(e=>!e.rev&&cos(h-e.dir)<-.84)
}

function approach(r){
 const {e,heading,net:{limits}}=r
 const back=cos(heading-e.dir)<0
 let prev=back?e.b:e.a,node=back?e.a:e.b,m=back?r.s:e.l-r.s,dir=heading
 // A rider can turn into a closed side street while crossing its mouth.
 // The nearest endpoint may already be just behind the front wheel.
 const side=limits.get(prev)
 if(side&&!side.dead&&e.l-m<e.w*.5&&blocked(prev,side,heading))
  return {node:prev,m:0,dead:false}
 // Follow the asphalt through short links and bends. Never look beyond
 // an unresolved fork or change the player's planned route.
 const horizon=20+.5*r.v+r.v*r.v/18
 for(let i=0;i<32&&m<=horizon;i++){
  const limit=limits.get(node)
  if(limit&&(limit.dead||blocked(node,limit,dir)))
   return {node,m,dead:limit.dead}
  if(r.junction(node))break
  const next=node.out.find(f=>f.b!==prev)||node.inc.find(f=>f.a!==prev)
  if(!next)break
  dir=next.dir+(next.a===node?0:PI)
  m+=next.l;prev=node;node=next.a===node?next.b:next.a
 }
 return null
}

// Prefer the rider's choice among legal exits. Include the last part of
// a steering tap while the bars are still returning to the centre.
function choose(r,b,input){
 const {node}=b
 const steer=abs(input)>.2?input:r.steer
 let best=Infinity
 for(const e of node.out){
  const delta=angle(e.dir-r.heading)
  let turn=sign(delta)
  if(abs(delta)>2.8){
   const lane=(r.z-node.z)*e.dx-(r.x-node.x)*e.dz
   turn=abs(steer)>.2?sign(steer):lane>.05?1:-1
  }
  const score=abs(delta)-turn*steer*.8
  if(score<best){best=score;b.exit=e;b.side=turn}
 }
 b.aim=b.exit.dir
 // At the tip of a bend the entire final link may be shorter than the
 // manoeuvre. Look a few metres into the curve, stopping at any fork.
 const {l,dir,b:next}=b.exit
 if(b.dead&&l<6&&!r.junction(next)){
  const f=next.out.find(e=>e!==b.exit.rev)
  if(f)b.aim+=angle(f.dir-dir)*min(.5,1-l/6)
 }
 b.crawl=min(3.1,b.exit.w*.4)
}

export function guideBack(r,dt,input,brake,yaw,priorSpeed=r.v){
 let b=r.boundary
 if(!b?.turning){
  b=r.boundary=approach(r)
  if(!b)return yaw
  choose(r,b,input)
  const start=b.dead?1.1:1.55
  b.turning=b.m<=start&&r.v>.05&&!(brake&&r.v<2)
  b.rate=0
  // Follow a 9 m/s² braking curve. A late entry from a very short spur
  // may already exceed the curve, so also bound the change per step.
  const cap=sqrt(b.crawl*b.crawl+18*max(0,b.m-start-.22))
  r.v=min(r.v,max(cap,priorSpeed-18*dt))
  if(!b.turning)return yaw
 }else if(!b.dead&&input*b.side<-.2&&b.node.out.length>1){
  // A late steering command can still select the other open branch.
  choose(r,b,input)
 }
 // Ease off the outer kerb after a late entry. Keep the chosen direction
 // through +/- pi even when the physics switches to the reverse edge.
 const {dx,dz,w,dir}=b.exit
 const lane=(r.z-b.node.z)*dx-(r.x-b.node.x)*dz
 const edge=min(.42,max(0,abs(lane)-w*.25)*.5)
 const aim=b.aim-sign(lane)*edge*max(0,cos(dir-r.heading))
 let remaining=b.side*angle(aim-r.heading)
 if(remaining< -PI/2)remaining+=2*PI
 if(remaining<.035||r.v<.05){r.boundary=null;return yaw}
 r.v=min(r.v,max(b.crawl,priorSpeed-18*dt))
 if(brake&&r.v<2)return yaw
 const rate=b.side*min(2.45+.45*b.side*input,remaining*6)
 b.rate+=max(-14*dt,min(14*dt,rate-b.rate))
 r.drift=b.rate*.12
 r.corner=null
 return b.rate
}
