// One entry per district, unlimited attempts. An ordinary shift proves
// familiarity with the area. A Cup run never advances the regular menu.
export const entryCost=2400
const valid=i=>Number.isInteger(i)&&i>=0&&i<7
export const hasPass=(cfg,i)=>valid(i)&&!!(cfg.entries&(1<<i))
export const champion=(cfg,i)=>valid(i)&&!!(cfg.crowns&(1<<i))
export const cupCount=cfg=>[0,1,2,3,4,5,6].filter(i=>champion(cfg,i)).length
export function register(cfg,i){
 if(hasPass(cfg,i))return true
 if(!valid(i)||!(cfg.wins[i]>0)||!Number.isSafeInteger(cfg.bank)||cfg.bank<entryCost)return false
 cfg.bank-=entryCost;cfg.entries|=1<<i
 return true
}
export function winCup(cfg,i){
 if(!hasPass(cfg,i)||champion(cfg,i))return false
 cfg.crowns|=1<<i
 if(cfg.crowns===127)cfg.livery=true
 return true
}
