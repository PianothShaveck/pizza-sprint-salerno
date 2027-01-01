// A shop on a side street can add an item to an ordinary delivery.
// Stay out of the shortest-path table: the player can always ignore it.
// Bound the search locally and never draw from the traffic RNG.
const {hypot,abs,max,min,cos,round}=Math
const menus=[
 ['Granita','Brioche','Gelato'],['Sfogliatella','Cuoppo','Babbà'],
 ['Crocchè','Arancino','Calzone'],['Frittatina','Crostatina','Zeppole'],
 ['Panino','Bibita','Patatine'],['Taralli','Focaccia','Panuozzo'],
 ['Delizia','Scazzetta','Pastiera']
]
function distance(p,q){return hypot(p.x-q.x,p.z-q.z)}
function nearLine(p,e){
 const dx=p.x-e.a.x,dz=p.z-e.a.z
 const u=max(0,min(e.l,dx*e.dx+dz*e.dz))
 return hypot(dx-u*e.dx,dz-u*e.dz)
}
function counter(r,edges,length){
 // Prefer a clear part of the street, away from junctions and from
 // the original route. Both directions of a two-way road can collect.
 let walked=0
 for(const e of edges){
  const width=p=>p.out.length+p.inc.length>4?7:2
  const lo=max(width(e.a),21-walked),hi=min(e.l-width(e.b),length-walked-15,99-walked)
  if(hi>=lo&&e.w>=4.2){
   const s=min(hi,max(lo,41-walked))
   const x=e.a.x+e.dx*s-e.dz*e.lane,z=e.a.z+e.dz*s+e.dx*e.lane
   const p={x,z,e,s,dir:e.dir,kind:'extra',hit:false}
   if(!r.route.some(f=>nearLine(p,f)<14)&&!r.net.lights?.reserved(p)&&
      !r.events.some(q=>distance(q,p)<9)&&!r.cars.some(q=>distance(q,p)<8))return p
  }
  walked+=e.l
  if(walked>92)break
 }
}
// Long hillside streets rarely have a legal loop. Alternate the parts
// of a shift with a rolling pickup. Slow on a straight, with a clear
// approach, and trade a few seconds for the item and a full charge.
function rollingPickup(r,path,at,seed){
 if(r.zone!==6||r.roundIndex%3===2||r.done<r.roundIndex%2||r.left<255)return
 const options=[]
 for(let i=1;i<path.length-1;i++){
  const e=path[i],s=e.l*.5,d=at.get(e.b).d-s
  if(e.w<5||s<8||d<110||d>r.left-97||d>310)continue
  if(cos(e.dir-path[i-1].dir)<.93||cos(e.dir-path[i+1].dir)<.91)continue
  const x=e.a.x+e.dx*s-e.dz*e.lane,z=e.a.z+e.dz*s+e.dx*e.lane
  const mark={x,z,e,s,dir:e.dir,kind:'extra',hit:false}
  if(r.net.lights?.reserved(mark)||r.events.some(q=>distance(q,mark)<23)||
     r.cars.some(q=>distance(q,mark)<17))continue
  options.push({fork:e.a,edges:[e],extra:0,mark,price:200,slow:25})
 }
 return options[seed%options.length]
}

export function sideOrder(r,forwardLink){
 if(r.free||r.stock||r.daily||r.cup||r.exam||r.night||r.bundle||r.duo?.alt||
    r.intro!==false||r.waypoint||r.left<185||r.route.length<3||r.offered)return null
 const path=r.route,at=new Map()
 let d=path[0]===r.e?-r.s:r.s-r.e.l
 for(let i=0;i<path.length;i++){
  const e=path[i]
  d+=e.l;at.set(e.b,{i,d})
 }
 const choices=[]
 for(let i=0;i<path.length-1;i++){
  const incoming=path[i],fork=incoming.b,d=at.get(fork).d
  if(d<52||d>r.left-72)continue
  for(const first of fork.out){
   if(first===path[i+1]||first.b===incoming.a||cos(first.dir-incoming.dir)<-.48||
      cos(first.dir-path[i+1].dir)>.84)continue
   const edges=[]
   // Follow the same forward loop the navigator uses on taking that
   // branch. Its preferred suffix alone could make an immediate U-turn.
   const prefix=first.rev&&first.b.to===first.rev?forwardLink(first,r.goal,r.net.nodes):null
   let next=first,len=0,bends=0,join=null,index=0
   while(next&&len<275&&edges.length<22){
    if(next.w<3.6||next.b===fork||next.b===incoming.a)break
    if(edges.length){
     const dot=cos(next.dir-edges.at(-1).dir)
     if(dot<-.54)break
     if(dot<.69)bends++
    }
    len+=next.l;edges.push(next)
    join=at.get(next.b)
    if(join)break
    next=prefix&&index<prefix.length?prefix[index++]:next.b.to
   }
   if(!join||join.i<=i||bends>3||len>294)continue
   const extra=round(len-join.d+d)
   if(extra<3||extra>106||len<49||extra/13+bends*1.35>10)continue
   const seconds=Math.ceil(extra/12+bends*1.35+1.6)
   if(r.time<r.left/17+seconds+3)continue
   const mark=counter(r,edges,len)
   if(!mark)continue
   choices.push({fork,edges,extra,mark,seconds,price:extra>=52||bends>=2?300:200})
  }
 }
 const seed=(r.roundIndex*73+r.done*17+r.goal.i)>>>0
 const order=choices.length?choices[seed%choices.length]:rollingPickup(r,path,at,seed)
 if(!order)return null
 const menu=menus[r.zone]||menus[seed%menus.length]
 order.label=menu[(r.roundIndex+r.done+r.zone)%menu.length]
 order.mark.id=++r.serial
 return order
}

export function collectSideOrder(r){
 const order=r.sideOrder
 if(!order||order.mark.hit||r.free||r.blockedCredits||r.wrong)return
 const p=order.mark
 if(order.missed||r.e!==p.e&&r.e!==p.e.rev)return
 if(order.slow){
  if(r.e!==p.e)return
  if(r.s-p.s>2.5)order.missed=true
  if(r.v*3.6>order.slow||order.missed)return
 }
 if(distance(p,r)>2.5)return
 p.hit=true
 r.charge=1
 r.emit('collect',{kind:'extra',label:order.label,amount:order.price})
}

// Share the customer's one-line objective only while a choice is ahead.
// Never point back to a turn the player already passed.
export function offerAhead(r){
 const order=r.sideOrder
 if(!order||order.mark.hit||r.wrong||r.hold||r.encounter||r.waypoint)return null
 const {fork,edges,mark}=order
 if(order.missed)return null
 if(order.slow){
  if(distance(mark,r)>105)return null
  let d=-r.s
  for(const e of r.route){
   if(e===mark.e)return d+mark.s<=105?'Ritiro ≤ '+order.slow+' km/h':null
   d+=e.l
   if(d>105)break
  }
  return null
 }
 if(edges.includes(r.e)){
  const a=edges.indexOf(r.e),b=edges.indexOf(mark.e)
  return a<b||a===b&&r.s<=mark.s?order.label:null
 }
 if(distance(fork,r)>101)return null
 let length=r.route[0]===r.e?-r.s:r.s-r.e.l
 for(const e of r.route){
  length+=e.l
  if(length>101)break
  if(e.b===fork&&length>7){
   const f=edges[0]
   const direction=cos(f.dir-e.dir)>.9?'↑':e.dx*f.dz-e.dz*f.dx>0?'↱':'↰'
   return 'Extra '+direction+' ≈'+order.seconds+' s'
  }
 }
 return null
}
