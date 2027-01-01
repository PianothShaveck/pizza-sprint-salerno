// Four jobs per chapter. The player chooses two neighbourhoods before
// taking the main commission. Helping all three can cover a missed target.
export const CHAPTERS=12
export const PRICE=62000
export const CREDIT=500
export const crossroads=[1,5,9]
export const bit=n=>1<<n
export const count=n=>(n&1)+((n>>1)&1)+((n>>2)&1)+((n>>3)&1)
export const ready=n=>count(n&7)>=2
const completed=(done,merit)=>(done&8)&&ready(done)&&((merit&8)||done===15)
const integer=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0
export const deposit=s=>CREDIT*s.merit.reduce((sum,n)=>sum+count(n),0)
export const due=s=>PRICE-deposit(s)
export const ending=s=>s.choices.filter(n=>n===2).length>=2?2:1

export function readStory(data){
 const done=[],merit=[],choices=[0,0,0]
 let chapters=0,seen=0
 for(let i=0;i<CHAPTERS;i++){
  const fork=crossroads.indexOf(i)
  const open=chapters===i&&!!(integer(data?.seen,4095)&bit(i))
  if(open){
   seen|=bit(i)
   if(fork!==-1)choices[fork]=integer(data?.choices?.[fork],2)
  }
  let mask=open&&(fork===-1||choices[fork])?integer(data?.done?.[i],15):0
  if(!ready(mask))mask&=7
  const won=mask&integer(data?.merit?.[i],15)
  done.push(mask);merit.push(won)
  if(completed(mask,won))chapters++
 }
 const owned=chapters===CHAPTERS&&data?.owned===ending({choices})?data.owned:0
 // One counter per district. Zero means the first order is still open.
 const regulars=Array.from({length:7},(_,i)=>owned?integer(data?.regulars?.[i],1e7):0)
 return {done,merit,chapters,choices,seen,owned,regulars,shifts:owned?integer(data?.shifts,1e8):0}
}

export function canRun(s,i,j){
 if(!Number.isInteger(i)||i<0||i>Math.min(s.chapters,CHAPTERS-1)||!(s.seen&bit(i)))return false
 const fork=crossroads.indexOf(i)
 if(fork!==-1&&!s.choices[fork])return false
 return Number.isInteger(j)&&j>=0&&j<=3&&(j!==3||ready(s.done[i]))
}
export function enter(s,i,choice=0){
 if(i!==s.chapters||i>=CHAPTERS)return false
 const fork=crossroads.indexOf(i)
 if(fork!==-1){
  if(s.choices[fork]||![1,2].includes(choice))return false
  s.choices[fork]=choice
 }
 s.seen|=bit(i)
 return true
}
export function stamp(s,i,j,won){
 if(!canRun(s,i,j))return null
 const before=s.chapters,first=!(s.done[i]&bit(j)),credit=!s.owned&&won&&!(s.merit[i]&bit(j))
 s.done[i]|=bit(j)
 if(won)s.merit[i]|=bit(j)
 if(i===before&&completed(s.done[i],s.merit[i]))s.chapters++
 return {first,won,credit:credit?CREDIT:0,advanced:s.chapters>before}
}

export function purchase(cfg){
 const s=cfg.story
 if(s.chapters!==CHAPTERS||s.owned||cfg.bank<due(s))return false
 cfg.bank-=due(s)
 s.owned=ending(s)
 return true
}

// New progress is additive across tabs. A choice recorded in another
// tab takes priority over an old decision screen still left open.
export function mergeStory(base,local,next){
 const a=base.story,b=local.story,c=next.story
 const patch={...c,seen:b.seen|c.seen,choices:c.choices.map((n,i)=>n||b.choices[i]),
  done:c.done.slice(),merit:c.merit.slice()}
 for(let i=0;i<CHAPTERS;i++){
  if(crossroads.some((fork,k)=>i>=fork&&c.choices[k]&&b.choices[k]&&c.choices[k]!==b.choices[k]))break
  patch.done[i]|=b.done[i];patch.merit[i]|=b.merit[i]
 }
 next.story=readStory(patch)
 if(b.owned&&!a.owned&&!c.owned)purchase(next)
 if(next.story.owned&&next.story.owned===b.owned){
  const add=(old,local,current,cap)=>Math.min(cap,current+Math.max(0,local-old))
  next.story.shifts=add(a.shifts,b.shifts,c.shifts,1e8)
  // Two tabs may finish the very same invitation, so count its first win once.
  next.story.regulars=c.regulars.map((n,i)=>Math.max(n,b.regulars[i]))
 }
}
