import {Ride,streets,field,rng} from '../dist/corsa.js'
import {load,drive} from '../test/driver.mjs'
import {roadField} from '../dist/pendenza.js'
import {commission,objective,startCommission,routeFor} from '../dist/commissioni.js'
import {CHAPTERS,enter,stamp,due,purchase} from '../dist/diario.js'
import {restore,earnStars,buy,bikes,totalStars} from '../dist/carriera.js'
import {recipe} from '../dist/impasto.js'
import assert from 'node:assert/strict'

// Run separately from the short route tests. Each profile is restored at
// the end of every turn. Two riders buy parts, two ride stock. For the
// kitchen we inject a four-second score or skip it, never cash or stamps.
const net=streets(load('salerno')),ground=roadField(field(load('relief')),net)
for(let profile=0;profile<4;profile++){
 let cfg=restore()
 const list=[]
 class TestRide extends Ride{
  step(dt,input){
   if(this.road?.flat&&!this.hold&&!this.road.chase)return super.step(dt,{brake:true})
   return super.step(dt,input)
  }
 }
 const r=new TestRide(net,ground,(name,value)=>{
  if(name==='drop'){
   cfg.bank+=r.payout
   if(value.reported)cfg.patrolled|=r.reportZone
   if(r.done===3&&r.secured)cfg.patrolled&=~r.reportZone
  }
  if(name==='wheel')cfg.flats=Number(value.flat)
 })
 r.hasFlat=()=>!!cfg.flats
 r.debit=n=>{const k=Math.min(n,cfg.bank);cfg.bank-=k;return k}
 for(let i=0;i<CHAPTERS;i++){
  const choice=profile===0?1:profile===1?2:1+(profile+i*(i+1)/2+(i>>2))%2
  enter(cfg.story,i,choice)
  const first=(i+profile)%3
  for(const j of [first,(first+1)%3,3,(first+2)%3]){
   if(cfg.story.chapters>i)break
   const job=commission(cfg.story,i,j)
   if(profile%2&&recipe(job))job.extraSeconds=4
   for(let run=0;run<5;run++){
    const seed=100000*(1+profile)+job.index*13+run
    r.random=rng(seed);r.streetSeed=seed
    r.tune=cfg.tune;r.setup=bikes[0];r.reportZone=job.kind==='table'||job.index===1?0:1<<job.zone;r.secured=!!(cfg.patrolled&r.reportZone)
    startCommission(r,job,routeFor(net,job),!i&&list.length===0)
    r.wet=job.sky==='rain'
    const ok=drive(r,{pay:profile<2})
    let win=false
    if(ok){
     win=objective(job,r).won
     stamp(cfg.story,i,j,win)
     earnStars(cfg,job.zone,r)
     if(profile%2&&i<6)for(let k=0;k<4;k++)buy(cfg,k)
    }
    list.push({i,j,seed,run,ok,win,seconds:r.seconds,km:r.odometer/1000,credits:cfg.bank,price:due(cfg.story),earned:r.money,crashes:r.crashes,flat:r.road?.flat,reds:r.road?.reds,hit:r.road?.collisions,hots:r.stopsHot,tune:[...r.tune]})
    if(ok)break
   }
   cfg=restore(JSON.stringify(cfg))
  }
  if(cfg.story.chapters===i)break
 }
 const sum=k=>list.reduce((v,r)=>v+(+r[k]||0),0)
 const out={profile,chapters:cfg.story.chapters,choices:cfg.story.choices,minutes:sum('seconds')/60,km:sum('km'),attempts:list.length,ok:sum('ok'),won:sum('win'),reds:sum('reds'),hit:sum('hit'),flat:sum('flat'),stars:totalStars(cfg),tune:cfg.tune,credits:cfg.bank,price:due(cfg.story),purchased:purchase(cfg),owned:cfg.story.owned}
 console.log(JSON.stringify(out))
 assert.equal(out.chapters,CHAPTERS)
 assert.ok(out.purchased)
}
