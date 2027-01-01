import {addresses} from './indirizzi.js'

// Pin the centreline of a real, rideable segment. The lane offset is added
// only when placing the scooter. OSM nodes on a straight can be far apart.
export function roadPin(net,x,z,preferred=null){
 if(!Number.isFinite(x)||!Number.isFinite(z))return null
 let best=null,score=Infinity
 const local=net.streetAt(x,z)
 function project(e){
  const u=x-e.a.x,v=z-e.a.z
  const s=Math.max(0,Math.min(e.l,u*e.dx+v*e.dz))
  const d=(u-s*e.dx)**2+(v-s*e.dz)**2
  // At a junction prefer the outgoing, named street with room to set off.
  const bias=(e===preferred||e.rev===preferred?-1:0)+(e.r[0]?0:.04)+(e.r[3]?0:.01)
  const merit=d+bias+(!e.rev&&s>e.l-1?.16:0)
  if(merit>=score)return
  score=merit
  const back=e.rev&&(e.b.out.length===1&&e.a.out.length>1||s>e.l-1&&e.a.out.length!==1)
  best=pinOn(back?e.rev:e,back?e.l-s:s,Math.sqrt(d))
 }
 for(const e of local)project(e)
 // A tap on a park, beach or plaza may be outside the road grid.
 // Only do a city-wide scan on a deliberate selection, never while panning.
 if(!best||best.distance>20){
  for(const n of net.nodes)for(const e of n.out)if(!e.rev||e.a.i<e.b.i)project(e)
 }
 return best
}
export function pinOn(e,s,distance=0){
 const x=e.a.x+e.dx*s,z=e.a.z+e.dz*s
 return {x,z,e,s,distance,node:s<e.l*.5?e.a:e.b,
  name:e.r[0]||e.b.out.find(f=>f.r[0])?.r[0]||e.a.inc.find(f=>f.r[0])?.r[0]||'Salerno'}
}
export function flipPin(pin){
 if(!pin?.e.rev)return pin
 const reversed=pinOn(pin.e.rev,pin.e.l-pin.s,pin.distance)
 if(pin.view)Object.assign(reversed,{name:pin.name,view:pin.view})
 return reversed
}

export function validPin(net,pin){
 const e=pin?.e
 return !!e?.a&&net.nodes[e.a.i]===e.a&&e.a.out.includes(e)&&
  Number.isFinite(pin.s)&&pin.s>=0&&pin.s<=e.l
}

// A routing-only destination. The final legs use the same road, width
// and direction as their physical counterparts, ending at the marker.
// Neither the marker nor its legs enter the traffic or asphalt graph.
export function tourWaypoint(net,{e,s}){
 if(s<1e-6)s=0
 else if(e.l-s<1e-6)s=e.l
 const p=pinOn(e,s)
 p.i=net.nodes.length
 p.out=[e]
 if(s===0||s===e.l)p.endpoint=p.node
 else{
  const leg=(base,l)=>({...base,base,l,b:p,rev:null})
  p.inc=[leg(e,s)]
  if(e.rev)p.inc.push(leg(e.rev,e.l-s))
 }
 return p
}

// A text index over the *connected* streets. Do not select decorative OSM
// ways, private approaches or roads outside Salerno. Built on first search.
function normal(s){
 return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
}
// Keep landmarks off the road HUD. The catalogue is ordered around the
// centre of the map, so panning works before a rider has chosen a start.
const themes=[
 ['Storia',/^(Piazza Monsignor|Palazzo|Acquedotto|Torre |San Pietro|Complesso|Ave Gratia|Villa Carrara|Fornace|Trincerone)/],
 ['Parchi',/^(Parco |Giardino )/],
 ['Locali',/^(Bar |Pasticceria|Vicolo|McDonald|Burger King|Grand Hotel|Novotel)/],
 ['Cultura',/^(Centro Musicale|Museo|Archivio|Teatro|Sala Pasolini|Fondazione|Biblioteca|Conservatorio|Auditorium|The Space)/],
 ['Sport',/^(Stadio |Pala(Silvestri|Tulimieri)|Piscina|Marina d)/],
 ['Scuole',/^(Convitto|Università|Liceo|Istituto|Scuola|Alberghiero)/],
 ['Chiese',/^(Convento|Chiesa|Santa Maria|Cuore Immacolato)/],
 ['Stazioni',/^(Metro |Stazione )/],
 ['Commercio',/^(Conad|Euronics|Bricocenter|La Fabbrica|Galleria |Lidl|Le Cotoniere|Leroy|Siniscalchi|Pastificio|Irno Center)/]
]
export const categories=[...themes.map(([label])=>label),'Servizi']
const scenery=addresses.map(([,name,x,z,reverse,aliases,tx,tz,rise,eye])=>({
 name,x,z,reverse,words:normal(name+' '+aliases),view:{x:tx,z:tz,rise,eye},
 category:themes.find(([,pattern])=>pattern.test(name))?.[0]||'Servizi'
}))
export function nearbyPlaces(centre,category=''){
 const d=p=>(centre.x-p.x)**2+(centre.z-p.z)**2
 return scenery.filter(p=>!category||p.category===category).sort((a,b)=>d(a)-d(b))
}
export function approachPin(net,{name,x,z,reverse,view}){
 const approach=roadPin(net,x,z)
 const pin=reverse?flipPin(approach):approach
 return {...pin,name,view}
}
export function addressMatches(net,s){
 return streetMatches(scenery,s,8).map(p=>({...p,pin:approachPin(net,p)}))
}
export function streetIndex(net){
 const roads=new Map()
 for(const n of net.nodes)for(const e of n.out){
  if(e.rev&&e.a.i>e.b.i)continue
  const name=e.r[0]
  if(!name)continue
  let road=roads.get(name)
  if(!road)roads.set(name,road={name,words:normal(name),parts:[],x:0,z:0,total:0})
  road.parts.push(e)
  road.x+=e.l*(e.a.x+e.b.x)/2
  road.z+=e.l*(e.a.z+e.b.z)/2
  road.total+=e.l
 }
 const list=[]
 for(const {name,words,parts,x,z,total} of roads.values()){
  const dx=x/total,dz=z/total
  let best=Infinity,spot
  for(const e of parts){
   const value=(dx-(e.a.x+e.b.x)/2)**2+(dz-(e.a.z+e.b.z)/2)**2
   if(value<best){best=value;spot=e}
  }
  list.push({name,words,pin:pinOn(spot,spot.l/2)})
 }
 return list.sort((a,b)=>a.name.localeCompare(b.name,'it'))
}
export function streetMatches(index,s,limit=5){
 const text=normal(s)
 if(text.length<2)return []
 const words=text.split(' ')
 const results=[]
 for(const entry of index){
  const t=entry.words
  if(!words.every(w=>t.includes(w)))continue
  const title=normal(entry.name)
  const rank=title===text?0:title.startsWith(text+' ')?1:title.endsWith(' '+text)?2:
   title.includes(' '+text+' ')?3:title.startsWith(text)?4:title.includes(text)?5:
   t.endsWith(' '+text)||t.includes(' '+text+' ')?6:t.includes(' '+text)?7:8
  results.push({entry,rank})
 }
 return results.sort((a,b)=>a.rank-b.rank).slice(0,limit).map(r=>r.entry)
}
