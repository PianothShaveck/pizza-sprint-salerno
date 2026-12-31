// Manual repeatable benchmark. Compare the two steering policies on the
// same starts. Re-price only manoeuvres actually performed on each run.
import {Ride,streets,field,rng,zones} from '../dist/corsa.js'
import {itinerary} from '../dist/itinerari.js'
import {quality,HOT_QUALITY} from '../dist/ordini.js'
import {deliveryLimit} from '../dist/tempi.js'
import {load,Driver} from './driver.mjs'
import {preventivo} from './pilota.mjs'

const net=streets(load('salerno')),ground=field(load('relief')),events=[]
let score,oldLimit,penalty,trim
const r=new Ride(net,ground,(name,payload)=>{
  if(name==='collect')events.push(payload)
  else if(name==='drop'){
    score.left.push(r.time);score.limit.push(r.limit)
    // Same controls and traffic. Count completed legs that would have
    // expired under a uniform cut rounded down to whole seconds.
    const quoted=r.limit+trim
    if(trim)score.trimmed++
    score.secondsTrimmed+=trim
    if(r.time+trim<=Math.floor(quoted*.15))score.lost15++
    if(r.time+trim<=Math.floor(quoted*.20))score.lost20++
    // Counterfactual budget on the same streets and recorded driving
    // time. This is not a second run with the older traffic model.
    const elapsed=r.limit-r.time-penalty
    score.oldLeft.push(oldLimit-elapsed)
    if(elapsed>oldLimit*.42)score.oldCold++
    if(elapsed+penalty>r.limit*.32)score.cold++
    score.hot+=+(payload.quality>=HOT_QUALITY)
    // Termico never affects steering, traffic or physics. Price the
    // same arrival again, without replaying or mutating the simulation.
    const warm=quality({...r,skill:'termico'})
    score.kitHot+=+(warm>=HOT_QUALITY)
    score.grade.push(payload.quality);score.kitGrade.push(warm)
  }else if(name==='parking'){
    score.offers++
    if(payload.walk)score.walk++
  }else if(payload?.delay){score.penalty+=payload.delay;penalty+=payload.delay}
})
const mean=values=>values.length?Math.round(values.reduce((sum,n)=>sum+n,0)*100/values.length)/100:null
const hz=30
// --andature repeats the base and first two replays at three cruising
// speeds. The driver simply lets go of the accelerator above the target.
const groups=process.argv.includes('--andature')?[10,12,14].map(speed=>({speed})):
  (process.argv.includes('--rivincite')?[false,true]:[false]).map(replay=>({replay}))
for(const {replay,speed} of groups)for(const active of [false,true]){
  const totals=[],failed=[],kinds={},series={},delta=[],collisions=[],chains=[]
  score={left:[],oldLeft:[],limit:[],grade:[],kitGrade:[],hot:0,kitHot:0,
    penalty:0,offers:0,walk:0,stars:0,oldCold:0,cold:0,trimmed:0,secondsTrimmed:0,lost15:0,lost20:0}
  for(let run=0;run<(speed?3:5);run++)for(let zone=0;zone<zones.length;zone++){
    const seed=speed?827:827+run,index=speed?run:replay?run+1:0
    r.random=rng(seed);r.intro=false;r.roundIndex=index;r.offerDouble=index%2===1
    r.reset(zone,false,null,itinerary(net,zone,index));events.length=0
    const driver=new Driver()
    for(let i=0;i<hz*300&&!r.finished;i++){
      if(r.encounter)r.resolveParking(true)
      if(!r.hold&&r.goal!==driver.goal){
        // The original quote exceeds today's limit only on short legs.
        // Longer one-way budgets stay intact in this comparison.
        trim=Math.max(0,deliveryLimit({...r,goal:null})-r.limit)
        oldLimit=r.duo?.alt?Math.ceil(24+r.duo.firstDrive*1.48):
          Math.round(27+r.initial/9.3+Math.min(18,r.turns)*2.7)
        penalty=0
      }
      const input=driver.input(r)
      if(speed&&r.v>speed)input.gas=false
      r.step(1/hz,active?preventivo(r,input):input)
    }
    if(r.done<3){failed.push([seed,zones[zone][0],index,r.done]);continue}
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
  console.log(speed?speed+' m/s':replay?'Rivincite':'Quartieri',active?'Sterzate preventive':'Guida centrale',{
    completati:totals.length,falliti:failed,manovre:kinds,serie:series,
    mediaCent:mean(totals),incrementoCent:mean(delta),massimoCent:Math.max(0,...totals),
    urti:mean(collisions),serieMiglioreMedia:mean(chains),
    treStelle:score.stars,limiteMedio:mean(score.limit),residuoMedio:mean(score.left),
    tratteRidotte:score.trimmed,secondiRidotti:score.secondsTrimmed,
    arriviPersiConTaglio15:score.lost15,arriviPersiConTaglio20:score.lost20,
    residuoVecchiaFormula:mean(score.oldLeft),raffreddamento:score.cold,vecchiaFormula:score.oldCold,
    penalitaUrtiSec:score.penalty,alPiano:score.walk+'/'+score.offers,
    qualita:mean(score.grade),qualitaTermico:mean(score.kitGrade),
    calde:score.hot,caldeTermico:score.kitHot,consegne:score.grade.length
  })
}
