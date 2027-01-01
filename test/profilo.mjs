import assert from 'node:assert/strict'
import {profile} from '../dist/profilo.js'
import {restore,saveKey,buy,buySkill,earnStars,skills} from '../dist/carriera.js'
import {hireRack} from '../dist/maxi.js'

function wallet(bank,extra={}){
 return {
  raw:JSON.stringify({bank,...extra}),writes:0,
  getItem(key){assert.equal(key,saveKey);if(this.blocked)throw Error('Bloccato');return this.raw},
  setItem(key,value){assert.equal(key,saveKey);if(this.full)throw Error('Spazio');this.raw=value;this.writes++},
  get data(){return restore(this.raw)}
 }
}
const store=wallet(1000)
{
 const memory=wallet(0,{deliveries:80})
 const one=profile(memory),two=profile(memory)
 one.config.lastGuest=++one.config.deliveries
 assert(one.save())
 two.config.sound=false
 assert(two.save())
 assert.equal(memory.data.lastGuest,81)
}
const a=profile(store),b=profile(store),{tune,found}=b.config
a.config.bank+=730;a.config.deliveries++;a.config.played=true
a.config.found.duomo=true;a.config.guide=false
assert(buy(a.config,0));assert(a.save())
b.config.sound=false;b.config.found.teatro=true
assert(b.save())
assert.equal(store.data.bank,1280);assert.equal(store.data.deliveries,1)
assert.equal(b.config.tune,tune);assert.equal(b.config.found,found)
assert.equal(tune[0],1);assert.deepEqual(found,{duomo:true,teatro:true})
assert(!store.data.sound&&!store.data.guide&&store.data.played)
assert(a.sync());assert(!a.sync());assert.deepEqual(a.config,b.config)
assert.equal(store.writes,2,'La sincronizzazione non scrive')

for(const [tab,amount,stars] of [[a,610,3],[b,840,2]]){
 tab.config.bank+=amount;tab.config.deliveries++;tab.config.perfect++
 tab.config.requests++;tab.config.bestChain=stars+1
 tab.config.mastery.termico=3
 earnStars(tab.config,'p2',{money:amount,stars})
}
assert(a.save())
assert(b.sync());assert(!b.sync());assert(b.save());assert(b.save())
assert.equal(store.data.bank,2730)
assert.equal(store.data.deliveries,3);assert.equal(store.data.requests,2)
assert.equal(store.data.perfect,2);assert.equal(store.data.bestChain,4)
assert.equal(store.data.wins.p2,2);assert.equal(store.data.stars.p2,3)
assert.equal(store.data.best.p2,840);assert.equal(store.data.mastery.termico,skills[0].target)
assert(a.sync())
for(const tab of [a,b]){
 assert(buySkill(tab.config))
 assert(hireRack({money:0,bag:0},tab.config))
 assert(tab.save())
}
assert(store.data.kits.termico);assert.equal(store.data.bank,2730-skills[0].cost-600)

const shop=wallet(10000),c=profile(shop),d=profile(shop)
assert(buy(c.config,0)&&buy(c.config,0));assert(c.save())
assert(buy(d.config,0)&&buy(d.config,1));assert(d.save())
assert.deepEqual(shop.data.tune,[2,1,0,0]);assert.equal(shop.data.bank,10000-450-1575-350)
const small=wallet(450),e=profile(small),f=profile(small)
assert(buy(e.config,0)&&buy(f.config,1));assert(e.save());assert(f.save())
assert.equal(small.data.bank,0);assert.deepEqual(small.data.tune,[1,0,0,0])
assert.deepEqual(f.config.tune,small.data.tune)

const damaged=wallet(0)
damaged.raw=null
const g=profile(damaged)
g.config.bank=525;assert(g.save())
for(const raw of ['{','null','{"bank":"500"}']){
 damaged.raw=raw
 assert(!g.sync());assert.equal(g.config.bank,525)
 assert(g.save());assert.equal(damaged.data.bank,525)
}
damaged.blocked=true
const h=profile(damaged)
h.config.bank+=300;h.config.deliveries++
assert(!h.save());assert.equal(h.config.bank,300)
damaged.blocked=false;damaged.full=true
assert(!h.save());assert.equal(h.config.bank,825)
damaged.full=false
g.config.bank+=90;g.config.deliveries++;assert(g.save())
assert(h.save());assert.equal(damaged.data.bank,915)
assert.equal(damaged.data.deliveries,2)
console.log('Schede concorrenti, ricavi, acquisti condivisi, noleggi distinti e ripresa del salvataggio OK')

const city=wallet(0),dawn=profile(city),night=profile(city)
dawn.config.visits.scopa=1
night.config.visits.scopa=2
night.config.visits.gelati=1
dawn.save();night.save();dawn.sync()
assert.deepEqual(dawn.config.visits,{scopa:3,gelati:1})
assert.deepEqual(restore('{"visits":{"scopa":-1,"__proto__":8,"valore!":1}}').visits,{})

// Police reports are local to a district. Two tabs may report or consume
// separate shifts without erasing each other's progress.
{
 const local=wallet(0)
 const left=profile(local),right=profile(local)
 left.config.patrolled=1<<2;left.save()
 right.config.patrolled=1<<3;right.save()
 assert.equal(local.data.patrolled,12)
 left.config.patrolled=0;left.save()
 assert.equal(local.data.patrolled,8)
 assert.equal(restore('{}').patrolled,0)
}
