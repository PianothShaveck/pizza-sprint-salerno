// Alternative energy strategies. No stacking: a purchased controller
// can be swapped with any other owned one, including the stock chip.
export const chips=[
 {name:'Di serie',icon:'engine',cost:0,help:'Turbo a carica piena.'},
 {name:'Impulso',icon:'bolt',cost:5800,help:'Dal 50% puoi dare uno scatto breve. Al 100% hai il turbo intero.'},
 {name:'Volano',icon:'wheel',cost:7600,help:'Lascia il gas sopra i 36 km/h. Ogni 10 m senza frenare recuperi il 10%.'},
 {name:'Staffetta',icon:'straight',cost:9400,help:'Ogni 2 manovre in serie guadagni un turbo di riserva. Lo usi prima della carica.'}
]
export const readyForChip=c=>c.tune.every(v=>v===3)
export function owned(c,i){
 return Number.isInteger(i)&&i>=0&&i<chips.length&&(i===0||!!(c.chips&1<<i))
}
export function mount(c,i){
 if(!readyForChip(c)||!Number.isInteger(i)||i<0||i>=chips.length)return false
 if(!owned(c,i)){
  if(!Number.isSafeInteger(c.bank)||c.bank<chips[i].cost)return false
  c.bank-=chips[i].cost
  c.chips|=1<<i
 }
 c.chip=i
 return true
}
export function restoreChips(c,old){
 c.chips=readyForChip(c)&&Number.isInteger(old.chips)&&old.chips>=0&&old.chips<16?old.chips&14:0
 c.chip=owned(c,old.chip)?old.chip:0
}
// Avoid double billing a permanent purchase when another tab has
// already bought the same item. Respect the most recent selection.
export function reconcileChips(base,local,next){
 next.chips|=base.chips
 const previous=next.chip
 for(let i=1;i<chips.length;i++)if(owned(local,i)&&!owned(next,i))mount(next,i)
 next.chip=local.chip!==base.chip&&owned(next,local.chip)?local.chip:previous
}
export function partialBoost(r){
 return r.chip===1&&r.charge>=.5&&r.charge<.99
}
export function coast(r,metres,gas,brake){
 if(r.chip!==2||gas||brake||r.boost||r.cool||r.wrong||r.v<=10||!r.move)return
 r.charge=Math.min(1,r.charge+.01*metres)
}
export function bankBoost(r,kind){
 if(r.chip!==3||!r.chain||r.chain%2||r.spare||r.wrong||
   !(kind==='pass'||kind==='curve'||kind==='dodge'))return false
 r.spare=true
 return true
}
