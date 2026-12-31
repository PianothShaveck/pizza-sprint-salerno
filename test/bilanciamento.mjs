// Manual repeatable benchmark. Compare the two steering policies on the
// same starts. Re-price only manoeuvres actually performed on each run.
import {Ride,streets,field,rng,zones} from '../dist/corsa.js'
import {itinerary} from '../dist/itinerari.js'
import {quality,HOT_QUALITY} from '../dist/ordini.js'
import {load,Driver} from './driver.mjs'
import {preventivo} from './pilota.mjs'

const net=streets(load('salerno')),ground=field(load('relief')),events=[]
let score
const r=new Ride(net,ground,(name,payload)=>{
  if(name==='collect')events.push(payload)
  else if(name==='drop'){
    score.left.push(r.time);score.limit.push(r.limit)
    score.hot+=+(payload.quality>=HOT_QUALITY)
    // Termico never affects steering, traffic or physics. Price the
    // same arrival again, without replaying or mutating the simulation.
    const warm=quality({...r,skill:'termico'})
    score.kitHot+=+(warm>=HOT_QUALITY)
    score.grade.push(payload.quality);score.kitGrade.push(warm)
  }else if(name==='parking'){
    score.offers++
    if(payload.walk)score.walk++
  }else if(payload?.delay)score.penalty+=payload.delay
})
const mean=values=>Math.round(values.reduce((sum,n)=>sum+n,0)*100/values.length)/100
const hz=30
const groups=process.argv.includes('--rivincite')?[false,true]:[false]
for(const replay of groups)for(const active of [false,true]){
  const totals=[],failed=[],kinds={},series={},delta=[],collisions=[],chains=[]
  score={left:[],limit:[],grade:[],kitGrade:[],hot:0,kitHot:0,penalty:0,offers:0,walk:0,stars:0}
  for(let seed=827;seed<=831;seed++)for(let zone=0;zone<zones.length;zone++){
    const index=replay?seed-826:0
    r.random=rng(seed);r.intro=false;r.roundIndex=index;r.offerDouble=index%2===1
    r.reset(zone,false,null,itinerary(net,zone,index));events.length=0
    const driver=new Driver()
    for(let i=0;i<hz*300&&!r.finished;i++){
      if(r.encounter)r.resolveParking(true)
      const input=driver.input(r)
      r.step(1/hz,active?preventivo(r,input):input)
    }
    if(r.done<3){failed.push([seed,zones[zone][0],r.done]);continue}
    let extra=0
    for(const p of events){
      if(!['pass','dodge','curve'].includes(p.kind))continue
      const tag=p.drafted?'draft':p.close?'near':p.kind
      kinds[tag]=(kinds[tag]||0)+1
      const old=(p.kind==='pass'||p.close?15:10)+Math.min(4,p.chain-1)*5
      extra+=p.amount-old;series[p.chain]=(series[p.chain]||0)+1
    }
    totals.push(r.money);delta.push(extra);collisions.push(r.crashes);chains.push(r.bestChain)
    if(r.stars===3)score.stars++
  }
  console.log(replay?'Rivincite':'Quartieri',active?'Sterzate preventive':'Guida centrale',{
    completati:totals.length,falliti:failed,manovre:kinds,serie:series,
    mediaCent:mean(totals),incrementoCent:mean(delta),massimoCent:Math.max(...totals),
    urti:mean(collisions),serieMiglioreMedia:mean(chains),
    treStelle:score.stars,limiteMedio:mean(score.limit),residuoMedio:mean(score.left),
    penalitaUrtiSec:score.penalty,alPiano:score.walk+'/'+score.offers,
    qualita:mean(score.grade),qualitaTermico:mean(score.kitGrade),
    calde:score.hot,caldeTermico:score.kitHot,consegne:score.grade.length
  })
}
