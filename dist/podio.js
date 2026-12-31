import {sequences} from './percorsi.js'

// Una sola previsione per rete. Le due categorie corrono sullo stesso
// percorso, anche se il menu ricrea l'evento quando si cambia categoria.
const cache=new WeakMap()
export function obiettivi(net,event,open=false){
 const stops=event?.orders
 if(!Array.isArray(stops)||stops.length!==4)return null
 let day=cache.get(net)
 if(!day||!day.stops.every((p,i)=>p===stops[i])){
  // La matrice usa una tabella privata per il GPS. Nello Sprint l'ordine
  // è fisso, anche quando una permutazione alternativa sarebbe più corta.
  const course=sequences(net,stops).find(q=>q.order.every((v,i)=>v===i+1))
  if(!course)return null
  let narrow=0,turns=0,arc=0
  for(const leg of course.legs){
   turns+=leg.bends
   let previous
   for(const e of leg.edges){
    if(e.w<5.4)narrow+=e.l
    if(previous)arc+=Math.acos(Math.cos(e.dir-previous.dir))
    previous=e
   }
  }
  // Su una strada sinuosa come Via Belvedere si sterza spesso anche
  // senza svolte del GPS. Un mezzo giro cumulato vale una svolta, senza
  // contare due volte quelle già considerate dal navigatore.
  const bends=Math.max(turns,arc/Math.PI)
  const wide=course.metres-narrow
  // Passi di riferimento in m/s con due o tre secondi a consegna per
  // partire e fermarsi. Nei vicoli il motore Open dà meno vantaggio.
  const targets=tuned=>Object.freeze({
   gold:Math.ceil(6+wide/(tuned?21.5:19.5)+narrow/(tuned?16.25:16)+1.2*bends),
   silver:Math.ceil(9+wide/(tuned?18:16.5)+narrow/(tuned?15.25:15)+1.4*bends)
  })
  day={stops:stops.slice(),stock:targets(false),open:targets(true)}
  cache.set(net,day)
 }
 return open?day.open:day.stock
}

export function medaglia(time,targets){
 if(!Number.isFinite(time)||time<=0||!Number.isFinite(targets?.gold)||targets.gold<=0||
    !Number.isFinite(targets.silver)||targets.silver<=targets.gold)return 0
 return time<=targets.gold?3:time<=targets.silver?2:1
}

const key=open=>'pizza-sprint-podio-v1'+(open?'-open':'')
const limit=14
function validDay(day){
 if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false
 const date=new Date(day+'T00:00:00Z')
 return Number.isFinite(+date)&&date.toISOString().slice(0,10)===day
}
// Come in Sprint, tre tratte di al massimo 12.000 decimi ciascuna.
const validTime=time=>Number.isFinite(time)&&time>0&&time<=3600&&Number.isInteger(time*10)
const newest=(a,b)=>a.day<b.day?1:a.day>b.day?-1:0
function read(open,storage){
 let raw
 try{raw=(storage??globalThis.localStorage).getItem(key(open))}
 catch{return null}
 if(typeof raw!=='string'||raw.length>8192)return []
 let data
 try{data=JSON.parse(raw)}catch{return []}
 if(!Array.isArray(data))return []
 const days=new Map()
 for(const row of data){
  if(!validDay(row?.day)||!validTime(row.time)||![1,2,3].includes(row.medal))continue
  const {day,time,medal}=row
  if(!days.has(day)||days.get(day).time>time)days.set(day,{day,time,medal})
 }
 return [...days.values()].sort(newest).slice(0,limit)
}

export function storico(open=false,storage){
 return read(open,storage)??[]
}

export function premia(sprint,targets,storage=sprint?.storage){
 if(sprint?.done!==3||sprint.hot!==3||!validDay(sprint.day)||!validTime(sprint.time))return 0
 const medal=medaglia(sprint.time,targets)
 if(!medal)return 0
 const {day,open,best}=sprint
 // Rileggere alla terza consegna. Un'altra scheda può avere già
 // migliorato il record o completato la prova del giorno seguente.
 const rows=read(open,storage)
 if(!rows)return medal
 const time=best?.day===day&&validTime(best.time)?Math.min(sprint.time,best.time):sprint.time
 const prior=rows.find(row=>row.day===day)
 if(prior&&prior.time<=time||rows.length===limit&&day<rows.at(-1).day)return medal
 const entry={day,time,medal:medaglia(time,targets)}
 const next=[entry,...rows.filter(row=>row!==prior)].sort(newest).slice(0,limit)
 try{(storage??globalThis.localStorage).setItem(key(open),JSON.stringify(next))}catch{}
 // La medaglia visibile riguarda il tentativo appena concluso.
 return medal
}
