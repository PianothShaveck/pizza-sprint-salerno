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

// Each reverse GPS search supplies all three approaches to one door.
// The nine directed legs fit every order, including asymmetric one-way
// detours. Keep unreachable orders out of the list of choices.
export function sequences(net,stops){
 if(!Array.isArray(stops)||stops.length!==4||new Set(stops).size!==4||
    !Array.isArray(net?.nodes)||typeof net.plan!=='function')return []
 for(const p of stops)if(!p||net.nodes[p.i]!==p)return []
 const paths=net.nodes.map(()=>({cost:Infinity,to:null}))
 const routes=stops.map(()=>[])
 for(let to=1;to<=3;to++){
  net.plan(stops[to],paths)
  for(let from=0;from<=3;from++)if(from!==to)
   routes[from][to]=leg(paths,stops[from],stops[to])
 }
 const choices=[]
 for(const order of orders){
  const trip=order.map((to,i)=>routes[i?order[i-1]:0][to])
  if(trip.includes(null))continue
  const legs=trip.map(l=>({...l,edges:l.edges.slice()}))
  const metres=legs.reduce((sum,l)=>sum+l.metres,0)
  const seconds=legs.reduce((sum,l)=>sum+l.seconds,0)
  choices.push({order:order.slice(),legs,metres,seconds})
 }
 return choices.sort((a,b)=>a.seconds-b.seconds||a.metres-b.metres)
}
