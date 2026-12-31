import assert from 'node:assert/strict'
import {Ride,streets,field,rng,zones,wrap,clamp} from '../dist/corsa.js'
import {bikes,skills} from '../dist/carriera.js'
import {dailyChallenge} from '../dist/itinerari.js'
import {roadField} from '../dist/pendenza.js'
import {Sprint,readRecord} from '../dist/sfida.js'
import {obiettivi,medaglia,storico,premia} from '../dist/podio.js'
import {Driver,load} from './driver.mjs'
import {preventivo} from './pilota.mjs'

const targets={gold:74,silver:88}
for(const [time,award] of [[73.9,3],[74,3],[74.1,2],[88,2],[88.1,1]]){
 assert.equal(medaglia(time,targets),award)
}
for(const t of [NaN,Infinity,-1,0,'75',undefined])assert.equal(medaglia(t,targets),0)
for(const goals of [null,{gold:0,silver:5},{gold:5,silver:5},{gold:6,silver:3},{gold:5,silver:Infinity}]){
 assert.equal(medaglia(3,goals),0)
}

function memory(){
 const db=new Map()
 return {db,getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
}
const archive=memory(),day='2026-12-31'
const result={day,done:3,hot:3,time:81,open:false,storage:archive}
for(const invalid of [{done:2},{hot:2},{time:0},{time:81.01},{day:'2026-02-29'},{day:'31-12-2026'}]){
 assert.equal(premia({...result,...invalid},targets),0)
}
assert.equal(archive.db.size,0)
assert.equal(premia(result,targets),2)
assert.equal(premia({...result,open:true,time:92},targets),1)
assert.equal(premia({...result,time:71},targets),3)
assert.equal(premia(result,targets),2)
assert.deepEqual(storico(false,archive),[{day,time:71,medal:3}])
assert.deepEqual(storico(true,archive),[{day,time:92,medal:1}])
// Un record Sprint già esistente può precedere l'introduzione del podio.
premia({...result,open:true,best:{day,time:72.4}},targets)
assert.deepEqual(storico(true,archive),[{day,time:72.4,medal:3}])

for(let i=1;i<=16;i++)premia({...result,day:'2027-01-'+String(i).padStart(2,'0')},targets)
const saved=storico(false,archive)
assert.equal(saved.length,14)
assert.equal(saved[0].day,'2027-01-16')
assert.equal(saved.at(-1).day,'2027-01-03')
premia({...result,time:50},targets)
assert.deepEqual(storico(false,archive),saved)
premia({...result,day:'2027-01-11',time:70},targets)
assert.deepEqual(storico(false,archive)[0],saved[0])
assert.equal(storico(false,archive)[5].time,70)
assert.equal(storico(true,archive).length,1)
assert.equal(archive.db.size,2)
assert.equal(readRecord(day,archive),null)

const bad=()=>{throw Error('Privato')}
let writes=0
for(const storage of [{getItem:bad,setItem:()=>writes++},{getItem:()=>null,setItem:bad}]){
 assert.deepEqual(storico(false,storage),[])
 assert.equal(premia(result,targets,storage),2)
}
assert.equal(writes,0)
for(const raw of ['{','null','"x"',' '.repeat(9000)+JSON.stringify(saved)]){
 assert.deepEqual(storico(false,{getItem:()=>raw}),[])
}
const clean={day,time:81,medal:2}
const mixed=[null,{...clean,time:86},clean,{...clean,day:'2027-02-31'},
 {...clean,time:-3},{...clean,time:70,medal:4},{...clean,day:'<script>'}]
assert.deepEqual(storico(false,{getItem:()=>JSON.stringify(mixed)}),[clean])

const data=load('salerno'),net=streets(data),ground=roadField(field(load('relief')),net)
const shops=[...new Map(data.pizzerie.filter(p=>p[2]).map(p=>[p[2],net.near(p)])).entries()]
const today=dailyChallenge(net,shops,new Date(2026,11,31))
net.plan(today.orders[2])
const gps=net.nodes.map(p=>[p.cost,p.to])
let calls=0
const probe={nodes:net.nodes,plan(goal,table){
 assert(table&&table!==net.nodes)
 calls++
 net.plan(goal,table)
}}
const base=obiettivi(probe,today),open=obiettivi(probe,{...today,orders:today.orders.slice()},true)
assert(base.gold>open.gold&&base.silver>open.silver)
assert.equal(calls,3)
assert.equal(obiettivi(probe,today),base)
assert.equal(obiettivi(probe,null),null)
assert.equal(obiettivi(probe,{orders:Array(4).fill(net.nodes[0])}),null)
// Invertire due porte allunga il percorso anche se la permutazione più
// breve resta disponibile per la modalità a scelta libera.
const [shop,a,b,c]=today.orders
const changed=obiettivi(probe,{orders:[shop,b,a,c]})
assert(changed.gold>base.gold)
assert.equal(calls,6)
for(const n of net.nodes){
 assert.equal(gps[n.i][0],n.cost)
 assert.equal(gps[n.i][1],n.to)
}

// Solo comandi di guida. Sterzata preventiva anche nel vicolo, dove la
// posizione dell'ostacolo è quella suggerita dal gioco. Il pilota rapido
// può dare gas e usare il turbo sui rettilinei con spazio per frenare.
function run(event,id,pace,storage){
 const tuned=id>=0,sprint=new Sprint(event.key,storage,tuned)
 const r=new Ride(net,ground,(k,b)=>{if(k==='drop')sprint.deliver(r,b)})
 r.daily=true;r.stock=!tuned;r.intro=false;r.random=rng(event.seed);r.roundIndex=event.roundIndex
 r.setup=bikes[Math.max(id,0)];r.skill=skills[id]?.key??null
 if(tuned)r.tune=[3,3,3,3]
 r.reset(zones.length,false,null,event.orders)
 sprint.track(r)
 const driver=new Driver()
 let until=0,target=0
 for(let i=0;i<30*300&&!r.finished;i++){
  if(r.encounter)assert(r.resolveParking(true))
  const keys=preventivo(r,driver.input(r))
  const e=r.e
  if(!r.hold&&r.range>16&&e.w<5.4&&r.v>5&&Math.abs(keys.steer)<.7&&r.instr?.m!==0){
   const lane=(r.z-e.a.z)*e.dx-(r.x-e.a.x)*e.dz
   if(r.hint?.m<=32&&r.hint.m>4&&r.odometer>=until){
    target=lane+r.hint.side>0?-1.3:1.3
    until=r.odometer+r.hint.m+12
   }
   if(r.odometer<until&&(!r.instr||r.instr.m>13))
    keys.steer=clamp(.24*(target-lane)-2*wrap(r.heading-e.dir),-1,1)
  }
  if(pace==='prudente'&&r.v>14)keys.gas=false
  if(pace==='turbo'&&!r.hold&&r.range>30&&e.w>=5.1&&driver.path[driver.index]?.e===e){
   const d=driver.path[driver.index].start+r.s
   const next=driver.turns.find(t=>t.at>d-8)
   const space=Math.min(next?next.at-d:Infinity,r.range)
   if(space>Math.max(28,r.v**2/(1.6*r.brakes)+12)&&Math.abs(wrap(r.heading-e.dir))<.2){
    keys.gas=true;keys.brake=false
    if(space>85&&!r.hint&&!r.draftSide&&r.v>=7&&r.v<23)r.turbo()
   }
  }
  r.step(1/30,keys)
  sprint.track(r)
 }
 assert.equal(sprint.done,3,event.key)
 const goals=obiettivi(net,event,tuned)
 const award=premia(sprint,goals)
 assert.equal(award,sprint.hot===3?medaglia(sprint.time,goals):0)
 return award
}

const extended=process.argv.includes('--calibra'),races=memory()
const runs=[[-1,'prudente'],[-1,'normale'],[-1,'turbo'],[0,'prudente'],[0,'normale'],[3,'turbo']]
const stats=runs.map(([id,pace])=>({classe:id<0?'Serie':'Open',mezzo:bikes[Math.max(0,id)].name,
 passo:pace,fredde:0,bronzo:0,argento:0,oro:0}))
for(let i=0;i<(extended?14:1);i++){
 const event=dailyChallenge(net,shops,new Date(2026,11,31+i))
 for(const [j,[id,pace]] of runs.entries()){
  const award=run(event,id,pace,races)
  stats[j][['fredde','bronzo','argento','oro'][award]]++
 }
 for(const category of [false,true]){
  const best=readRecord(event.key,races,category)
  const row=storico(category,races).find(q=>q.day===event.key)
  assert.equal(row?.time,best?.time)
 }
}
if(extended){
 console.table(stats)
 for(const start of [0,3]){
  const [steady,normal,quick]=stats.slice(start,start+3)
  assert(steady.bronzo>0&&normal.argento>0&&quick.oro>=3)
  assert(quick.oro>normal.oro&&normal.argento>steady.argento)
 }
}else assert(stats.some(q=>q.oro))
console.log('Podio Sprint, stime su rete, GPS intatto, categorie e storico di 14 giorni OK')
