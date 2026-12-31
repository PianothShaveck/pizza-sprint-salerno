import assert from 'node:assert/strict'
import {profile} from '../dist/profilo.js'
import {restore} from '../dist/carriera.js'
import {entryCost,hasPass,champion,register,cupCount,winCup,recordCup,cupTotal} from '../dist/tessera.js'

const c=restore(null)
assert.equal(register(c,1),false)
c.wins[1]=1;c.bank=entryCost-1
assert(!register(c,1))
c.bank++
assert(!register(c,7)&&!register(c,0)&&!winCup(c,1))
assert(register(c,1));assert(register(c,1))
assert.equal(c.bank,0)
assert(winCup(c,1));assert(!winCup(c,1))
const copy=restore(JSON.stringify(c))
assert(hasPass(copy,1)&&champion(copy,1))
assert.equal(cupCount(copy),1)
assert.equal(restore('{"crowns":127,"entries":0,"livery":true}').livery,false)
let value=JSON.stringify({...copy,bank:entryCost*6,wins:[1,1,1,1,1,1,1]})
const mem={getItem:()=>value,setItem:(_,s)=>{value=s}}
const a=profile(mem),b=profile(mem)
register(a.config,0);register(b.config,0);a.save();b.save()
assert.equal(b.config.bank,entryCost*5)
for(let i=0;i<7;i++){
 const tab=i%2?a:b;tab.sync()
 assert(register(tab.config,i));winCup(tab.config,i);tab.save()
}
a.sync();b.sync()
for(const cfg of [a.config,b.config,restore(value)]){
 assert.equal(cfg.bank,0)
 assert.equal(cupCount(cfg),7)
 assert.equal(cfg.livery,true)
}
console.log('Coppa · accesso, prezzo, iscrizioni singole tra schede, stemmi e livrea OK')

assert.equal(cupTotal(copy),null)
assert(!recordCup(copy,2,12))
for(const seconds of [-1,0,Infinity,NaN,1e9])assert(!recordCup(copy,1,seconds))
assert(recordCup(a.config,0,60.57));a.config.foto.crescent=true
assert(recordCup(b.config,0,60.72));b.config.foto.stadio=true
a.save();b.save()
assert.equal(b.config.cupTimes[0],606)
assert(!recordCup(b.config,0,60.55))
assert(recordCup(b.config,0,60.53))
for(let i=1;i<7;i++)assert(recordCup(b.config,i,60))
b.save()
assert.equal(cupTotal(restore(value)),420.5)
assert.deepEqual(restore(value).foto,{crescent:true,stadio:true})
assert.deepEqual(restore('{"cupTimes":{"0":1840},"foto":{"altro":true,"stadio":1}}').cupTimes,{})
assert.deepEqual(restore('{"foto":{"altro":true,"stadio":1}}').foto,{})
console.log('Coppa · migliori decimi per zona, totale e foto tra schede OK')
const earned=restore('{"bank":0,"wins":{"2":1},"stars":{"2":2}}')
assert(register(earned,2)&&hasPass(earned,2))
assert.equal(earned.bank,0)
value=JSON.stringify({...earned,bank:121})
const t1=profile(mem),t2=profile(mem)
t1.config.stars[4]=2;t1.config.wins[4]=1
assert(register(t1.config,4))
t2.config.bank+=10;t2.save();t1.save()
assert.equal(restore(value).bank,131)
assert(hasPass(restore(value),4))
