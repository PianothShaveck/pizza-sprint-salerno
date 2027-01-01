import {dist,rng,zones} from './corsa.js'
import {atBuilding} from './sosta.js'

// Search outwards on directed OSM links. Never call net.plan here: the
// player can inspect another order while the current GPS is in use.
// The cost matches the navigation preferences for ordinary named streets.
function paths(origin,limit,reverseTo=null){
 const root={node:origin,metres:0,cost:0},queue=[root],best=new Map([[origin,root]])
 for(let i=0;i<queue.length;i++){
  const prev=queue[i]
  if(best.get(prev.node)!==prev)continue
  if(prev.node===reverseTo)break
  for(const edge of reverseTo?prev.node.inc:prev.node.out){
   const node=reverseTo?edge.a:edge.b,metres=prev.metres+edge.l
   if(!reverseTo&&metres>limit)continue
   const bend=prev.edge&&Math.cos(edge.dir-prev.edge.dir)<Math.cos(1)
   const cost=prev.cost+edge.l*(edge.w<4.4?1.9:edge.r[0]?1:1.15)+(bend?5:0)
   if(reverseTo&&cost>limit)continue
   if(cost>=(best.get(node)?.cost??Infinity))continue
   const path={node,edge,prev,metres,cost}
   best.set(node,path)
   // The local frontier is small. Settle nodes by increasing cost, as in
   // the GPS, so turn penalties use the winning link at each junction.
   let lo=i+1,hi=queue.length
   while(lo<hi){
    const mid=(lo+hi)>>1
    if(queue[mid].cost<=cost)lo=mid+1
    else hi=mid
   }
   queue.splice(lo,0,path)
  }
 }
 return best
}

function links(path){
 const edges=[]
 for(let p=path;p?.edge;p=p.prev)edges.push(p.edge)
 return edges.reverse()
}

const districts=new WeakMap()
function district(net,zone,rotate){
 const slot=rotate?zone+zones.length:zone
 let list=districts.get(net)
 if(!list){list=[];districts.set(net,list)}
 if(list[slot])return list[slot]
 const anchors=zones[zone].slice(1).map(net.near),familiar=new Set()
 for(let i=1;i<anchors.length;i++){
  const path=paths(anchors[i-1],760).get(anchors[i])
  for(const e of links(path))familiar.add(e)
 }
 return list[slot]={anchors,familiar,buildings:rotate?net.buildings:null}
}

const unsuitable=/^(?:rot(?:onda|atoria)|ponte|sottopasso|galleria|svincolo|rampa)\b/i

function orders(origin,random,index=0,area,previous){
 const easy=index===1
 const stops=[origin],used=new Set()
 const targets=Array.from({length:3},()=>easy?275+random()*110:305+random()*240)
 // Change the preferred direction of each replay by the golden angle.
 // This favours different branches even on a long subdivided boulevard.
 const bearing=(index+origin.i)*Math.PI*(3-Math.sqrt(5))
 function extend(last,bends=0){
  const leg=stops.length-1,choices=[]
  const from=stops[leg]
  const dx=Math.cos(bearing+leg*.75),dz=Math.sin(bearing+leg*.75)
  const limit=easy?545:680
  // A slightly longer, wider alternative can be cheaper for the GPS.
  // Include it in the search even if the resulting door is out of range.
  for(const path of paths(from,limit+110).values()){
   const {node,metres,edge}=path
   if(metres<200||metres>limit||stops.some(p=>dist(p,node)<120))continue
   if(leg===2&&area?.rounds.some(r=>r&&r.stops[1]===stops[1]&&r.stops[2]===from&&r.stops[3]===node))continue
   const gap=area?Math.min(...area.anchors.map(p=>dist(node,p))):0
   if(area&&(gap<32||gap>680))continue
   if(leg<2&&!node.out.some(next=>next.b!==edge.a))continue
   const route=links(path)
   if(last&&(route[0].b===last.a||Math.cos(route[0].dir-last.dir)<-.65))continue
   let turns=0,same=0,recent=0,narrow=0,approach=0,backtrack=false
   for(let i=0;i<route.length;i++){
    const e=route[i]
    if(used.has(e)||used.has(e.rev)){backtrack=true;break}
    if(area?.familiar.has(e))same+=e.l
    if(previous?.used.has(e))recent+=e.l
    if(e.w<4.4||!e.r[0])narrow+=e.l
    if(i){
     const dot=Math.cos(e.dir-route[i-1].dir)
     if(dot<.8){turns++;approach=0}
     if(dot<-.8){backtrack=true;break}
    }
    approach+=e.l
   }
   if(backtrack||approach<18)continue
   // Prefer new roads, legible corners and a straight final approach.
   // A narrow alley remains possible where there is no broad alternative.
   const variation=index>1?((node.x-from.x)*dx+(node.z-from.z)*dz)*.18:0
   const nearby=previous?.stops.some(p=>dist(p,node)<55)
   const score=random()*110+variation-Math.abs(metres-targets[leg])*.46
    -same*(easy?.19:.09)-recent*.29-(nearby?115:0)-Math.max(0,gap-380)*.2
    -narrow*.5-Math.max(0,turns-1)*(easy?50:20)
    -(edge.l<12?24:0)-(!edge.r[0]||unsuitable.test(edge.r[0])?155:0)+(turns?20:0)
    -(leg===2&&!bends&&!turns?130:0)
   // Prefer a doorstep on district replays. Do not change daily routes,
   // timed ghosts or the authored campaign, or exclude open-air stops.
   const courtyard=area?.buildings&&atBuilding(area.buildings,node)
   choices.push({score:score+(courtyard?112:0),node,cost:path.cost,turns})
  }
  choices.sort((a,b)=>b.score-a.score)
  const tried=[]
  for(const c of choices){
   if(tried.length===8)break
   if(tried.some(p=>dist(p,c.node)<75))continue
   // At a fork the turn penalty can make the navigator choose a
   // different approach from our outward search. Verify its first
   // instruction and discard routes that turn back over a previous leg.
   const check=paths(c.node,c.cost+25,from).get(from)
   if(!check||check.metres>limit)continue
   const route=links(check).reverse()
   if(last&&Math.cos(route[0].dir-last.dir)<-.65)continue
   if(route.some((e,i)=>used.has(e)||used.has(e.rev)||i&&Math.cos(e.dir-route[i-1].dir)<-.8))continue
   tried.push(c.node)
   stops.push(c.node)
   for(const e of route)used.add(e)
   if(leg===2||extend(route.at(-1),bends+c.turns))return true
   for(const e of route)used.delete(e)
   stops.pop()
  }
  return false
 }
 return extend(null)?{stops,used}:null
}

// A regular shift can begin near a previous customer. Fixed race
// schedules, practice and order planning still use the original depot.
export function itinerary(net,zone,index=0,rotate=false){
 if(!Number.isSafeInteger(index)||index<1)return zones[zone].slice(1).map(net.near)
 const area=district(net,zone,rotate)
 // Reconstruct at most six turns from the saved win count, even after
 // hundreds of games. The result is independent of preview / replay order.
 const offset=(index-1)%6,first=index-offset
 if(area.first!==first){area.first=first;area.rounds=[]}
 while(area.rounds.length<=offset){
  const lap=first+area.rounds.length
  const seed=Math.imul(lap,0x9e3779b9)^Math.imul(zone+1,0x45d9f3b)
  const start=rotate?area.anchors[lap%4]:area.anchors[0]
  const result=orders(start,rng(seed),lap,area,area.rounds.at(-1))
  area.rounds.push(result)
 }
 return (area.rounds[offset]?.stops??area.anchors).slice()
}

// Calendar dates are local. UTC arithmetic here only counts whole dates,
// so the two daylight-saving transitions cannot repeat or skip a turn.
export function dailyChallenge(net,places,date=new Date()){
 if(!places.length)return null
 const y=date.getFullYear(),m=date.getMonth()+1,d=date.getDate()
 const key=[y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-')
 const day=Date.UTC(y,m-1,d)/86400000
 const seed=Math.imul(day,0x9e3779b9)>>>0
 const sorted=places.map((_,i)=>i).sort((a,b)=>places[a][1].i-places[b][1].i)
 const shop=sorted[((day%sorted.length)+sorted.length)%sorted.length]
 const route=orders(places[shop][1],rng(seed))
 return route?{key,shop,orders:route.stops,roundIndex:seed%6,seed}:null
}

// Some regular replays end with two pizzas at the same address.
// Keep the schedule stable on retry and in the map preview.
export function service(zone,index){
 if(index>0&&(index+zone)%4===1)return 'table'
 return index%2===1||zone===5&&!index||zone===4&&index%3===2?'double':'classic'
}

// A zone marker shows this shift's origin. Quote the three base legs
// without writing into the navigation graph. Optional second addresses,
// errands and roads chosen by the player can all change the final length.
export function previewShift(net,zone,index,rotate){
 const area=district(net,zone,rotate)
 if(area.preview?.index===index)return area.preview
 const stops=itinerary(net,zone,index,rotate)
 const table=rotate&&service(zone,index)==='table'
 let length=0
 for(let i=1;i<(table?3:stops.length);i++){
  const leg=paths(stops[i],2600,stops[i-1]).get(stops[i-1])
  if(!leg){length=0;break}
  length+=leg.metres
 }
 return area.preview={index,table,origin:stops[0],length}
}

// A named pickup uses the same directed street search as the daily run.
export const fromKitchen=(origin,seed,index)=>orders(origin,rng(seed),index)?.stops
