const orders=[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]
const bend=Math.cos(.64)

// Count significant bends and turns off the main continuation, just as
// the navigator does. A street name or a short OSM link alone costs no time.
function leg(paths,from,goal){
 const edges=[]
 let metres=0,narrow=0,bends=0,prev
 for(let p=from;p!==goal;){
  const e=paths[p.i].to
  if(!e||e.a!==p||!paths[e.b?.i]||edges.length>=paths.length||!Number.isFinite(e.l)||e.l<=0)return null
  if(prev){
   const alignment=Math.cos(e.dir-prev.dir)
   if(alignment<bend||p.out.some(f=>f.b!==prev.a&&Math.cos(f.dir-prev.dir)>alignment))bends++
  }
  edges.push(e)
  metres+=e.l
  if(e.w<5.4)narrow+=e.l
  p=e.b;prev=e
 }
 // Stock riding pace with an allowance to launch and stop at each door.
 // Traffic, missed turns, parking decisions and penalties vary by ride.
 const seconds=Math.round(4+metres/13.5+1.75*bends+narrow/85)
 return {metres,seconds,bends,edges}
}

// One reverse GPS search per door, shared across every possible triangle.
// The private table also keeps any active ride's GPS and traffic intact.
function matrix(net,stops){
 const paths=net.nodes.map(()=>({cost:Infinity,to:null}))
 const routes=stops.map(()=>[])
 for(let to=1;to<stops.length;to++){
  net.plan(stops[to],paths)
  for(let from=0;from<stops.length;from++)if(from!==to)
   routes[from][to]=leg(paths,stops[from],stops[to])
 }
 return routes
}

function ranked(routes,ids){
 const choices=[]
 for(const order of orders){
  const legs=order.map((to,i)=>routes[ids[i?order[i-1]:0]][ids[to]])
  if(legs.includes(null))continue
  const metres=legs.reduce((sum,l)=>sum+l.metres,0)
  const seconds=legs.reduce((sum,l)=>sum+l.seconds,0)
  choices.push({order,legs,metres,seconds})
 }
 return choices.sort((a,b)=>a.seconds-b.seconds||a.metres-b.metres)
}

// Each choice owns its arrays. The edges themselves are the physical roads.
function publish(choices){
 return choices.map(q=>({...q,order:q.order.slice(),legs:q.legs.map(l=>({...l,edges:l.edges.slice()}))}))
}

export function sequences(net,stops){
 if(!Array.isArray(stops)||stops.length!==4||new Set(stops).size!==4||
    !Array.isArray(net?.nodes)||typeof net.plan!=='function')return []
 for(const p of stops)if(!p||net.nodes[p.i]!==p)return []
 return publish(ranked(matrix(net,stops),[0,1,2,3]))
}

function repeated(trip){
 const seen=new Set()
 let metres=0
 for(const l of trip.legs)for(const e of l.edges){
  if(seen.has(e)||seen.has(e.rev))metres+=e.l
  seen.add(e)
 }
 return metres/trip.metres
}

// Keep two real options at the start. The fastest should still save some
// time, and the express detour should fit inside the shared countdown.
function rating(choices){
 const [best,second]=choices
 const alt=choices.find(q=>q.order[0]!==best.order[0])
 const ratio=alt?alt.seconds/best.seconds:3
 const useful=ratio>1&&ratio<=1.24&&second.seconds>best.seconds
 const outside=Math.max(850-best.metres,best.metres-1750,0)
 // Favour a noticeable 13% difference and avoid doubling back along the
 // same road. Keep the best playable approximation on sparse networks.
 return choices.length*100+(useful?40:0)+(alt&&alt===second?6:0)
  -Math.abs(ratio-1.13)*30-outside/100
  -repeated(best)*6-(alt?repeated(alt)*4:0)
}

const apart=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)>=70
export function shortlist(net,candidates){
 if(!Array.isArray(candidates)||!Array.isArray(net?.nodes)||typeof net.plan!=='function')return null
 const [start]=candidates
 if(!start||net.nodes[start.i]!==start)return null
 const stops=[start,...new Set(candidates.slice(1).filter(p=>p&&net.nodes[p.i]===p&&apart(start,p)))]
 if(stops.length<4)return null
 const routes=matrix(net,stops)
 let winner=null,score=-Infinity
 for(let a=1;a<stops.length-2;a++)for(let b=a+1;b<stops.length-1;b++)for(let c=b+1;c<stops.length;c++){
  const ids=[0,a,b,c]
  if(ids.some(i=>ids.some(j=>j!==0&&i!==j&&
     (!apart(stops[i],stops[j])||routes[i][j]?.metres<115))))continue
  const choices=ranked(routes,ids)
  if(!choices.length)continue
  const value=rating(choices)
  if(value>score){winner={ids,choices};score=value}
 }
 return winner&&{stops:winner.ids.map(i=>stops[i]),choices:publish(winner.choices)}
}
