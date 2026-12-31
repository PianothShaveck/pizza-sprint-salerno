// One entry per district, unlimited attempts. An ordinary shift proves
// familiarity with the area. A Cup run never advances the regular menu.
export const entryCost=2400
export const admission=(cfg,i)=>(cfg.stars[i]||0)>=2?0:entryCost
const valid=i=>Number.isInteger(i)&&i>=0&&i<7
export const hasPass=(cfg,i)=>valid(i)&&!!(cfg.entries&(1<<i))
export const champion=(cfg,i)=>valid(i)&&!!(cfg.crowns&(1<<i))
export const cupCount=cfg=>[0,1,2,3,4,5,6].filter(i=>champion(cfg,i)).length
export function register(cfg,i){
 if(hasPass(cfg,i))return true
 if(!valid(i)||!(cfg.wins[i]>0)||!Number.isSafeInteger(cfg.bank)||cfg.bank<admission(cfg,i))return false
 cfg.bank-=admission(cfg,i);cfg.entries|=1<<i
 return true
}
export function winCup(cfg,i){
 if(!hasPass(cfg,i)||champion(cfg,i))return false
 cfg.crowns|=1<<i
 if(cfg.crowns===127)cfg.livery=true
 return true
}

// Times are saved in tenths, exactly as shown in the clock. Serving all
// three customers alone never qualifies an unsuccessful district attempt.
export function recordCup(cfg,i,seconds){
 if(!champion(cfg,i)||!Number.isFinite(seconds)||seconds<=0)return false
 const ticks=Math.round(seconds*10)
 if(ticks<1||ticks>864000||cfg.cupTimes[i]&&cfg.cupTimes[i]<=ticks)return false
 cfg.cupTimes[i]=ticks
 return true
}
export function cupTotal(cfg){
 if(cupCount(cfg)!==7)return null
 let ticks=0
 for(let i=0;i<7;i++){
  if(!cfg.cupTimes[i])return null
  ticks+=cfg.cupTimes[i]
 }
 return ticks/10
}
