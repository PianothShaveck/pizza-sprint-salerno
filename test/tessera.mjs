import assert from 'node:assert/strict'
import {profile} from '../dist/profilo.js'
import {restore} from '../dist/carriera.js'
import {entryCost,hasPass,champion,register,cupCount,winCup} from '../dist/tessera.js'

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
