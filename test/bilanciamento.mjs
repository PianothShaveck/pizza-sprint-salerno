// Manual repeatable benchmark. Compare the two steering policies on the
// same starts. Re-price only manoeuvres actually performed on each run.
import {Ride,streets,field,rng,zones} from '../dist/corsa.js'
import {load,Driver} from './driver.mjs'
import {preventivo} from './pilota.mjs'

const net=streets(load('salerno')),ground=field(load('relief')),events=[]
const r=new Ride(net,ground,(name,payload)=>{if(name==='collect')events.push(payload)})
const mean=values=>Math.round(values.reduce((sum,n)=>sum+n,0)*100/values.length)/100
const hz=30
for(const active of [false,true]){
  const totals=[],failed=[],kinds={},series={},delta=[],collisions=[],chains=[]
  for(let seed=827;seed<=831;seed++)for(let zone=0;zone<zones.length;zone++){
    r.random=rng(seed);r.intro=false;r.reset(zone);events.length=0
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
  }
  console.log(active?'Sterzate preventive':'Guida centrale',{
    completati:totals.length,falliti:failed,manovre:kinds,serie:series,
    mediaCent:mean(totals),incrementoCent:mean(delta),massimoCent:Math.max(...totals),
    urti:mean(collisions),serieMiglioreMedia:mean(chains)
  })
}
