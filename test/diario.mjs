import assert from 'node:assert/strict'
import {readStory,canRun,enter,stamp,ending,purchase,deposit,due,crossroads,CHAPTERS,PRICE} from '../dist/diario.js'
import {profile,resetProgress} from '../dist/profilo.js'
import {restore,saveKey} from '../dist/carriera.js'
import {tests} from '../dist/collaudi.js'

const complete=(s,bits)=>{
 for(let c=0;c<CHAPTERS;c++){
  const fork=crossroads.indexOf(c)
  if(fork>=0)assert(!enter(s,c))
  assert(enter(s,c,bits&1<<fork?2:1))
  assert(!canRun(s,c,3))
  assert(!canRun(s,c+1,0))
  assert.equal(stamp(s,c,0,true).credit,500)
  assert.equal(stamp(s,c,0,true).credit,0)
  assert(!canRun(s,c,3))
  stamp(s,c,2,false)
  assert(canRun(s,c,3))
  assert(!stamp(s,c,3,false).advanced)
  assert(stamp(s,c,c%2?3:1,true).advanced)
  assert.equal(s.chapters,c+1)
  assert.deepEqual(readStory(JSON.parse(JSON.stringify(s))),s)
 }
}
for(let n=0;n<8;n++){
 const cfg=restore('{}'),s=cfg.story
 assert(!purchase(cfg))
 complete(s,n)
 assert.equal(ending(s),[0,1,2,4].includes(n)?1:2)
 assert.equal(due(s)+deposit(s),PRICE)
 cfg.bank=due(s)-1;assert(!purchase(cfg));cfg.bank++
 assert(purchase(cfg));assert(!purchase(cfg))
 assert.equal(cfg.bank,0);assert.equal(s.owned,ending(s))
 // A replay can still earn a star, but cannot discount a paid contract.
 assert.equal(stamp(s,0,2,true).credit,0)
 assert.ok(s.merit[0]&4)
 assert.equal(cfg.bank,0)
 assert.deepEqual(restore(JSON.stringify(cfg)).story,s)
}
assert.deepEqual(readStory({owned:1,seen:999999,done:[15]}),readStory())
const map=new Map(),storage={
 getItem:k=>map.get(k)??null,
 setItem(k,v){if(this.blocked)throw Error('quota');map.set(k,v)},
 removeItem:k=>map.delete(k)
}
const cfg=restore('{}')
complete(cfg.story,5);cfg.bank=due(cfg.story)+500;cfg.sound=false;cfg.deliveries=89
map.set(saveKey,JSON.stringify(cfg))
const a=profile(storage),b=profile(storage)
assert(purchase(a.config)&&purchase(b.config));a.save();b.save()
assert.equal(b.config.bank,500)
map.set('another-site','keep')
map.set('pizza-sprint-external','keep')
map.set('pizza-sprint-crono-v1','record')
map.set('pizza-sprint-podio-v1-open','record')
map.set('pizza-sprint-giro-crono-v1','record')
for(const t of tests)map.set('pizza-sprint-collaudo-v1-'+t.id,'record')
assert(resetProgress('story',storage))
assert.equal(map.get('pizza-sprint-crono-v1'),'record')
assert(b.expired());assert(!a.save())
const c=profile(storage)
assert.equal(c.config.bank,500);assert.equal(c.config.deliveries,89)
assert.deepEqual(c.config.story,readStory())
storage.blocked=true
assert(!resetProgress('all-does-not-exist',storage))
storage.blocked=false
assert(resetProgress('all',storage))
assert(!c.save())
const d=profile(storage)
assert.equal(d.config.bank,0);assert.equal(d.config.deliveries,0)
assert.equal(d.config.sound,false)
assert.deepEqual([...map.keys()],[saveKey,'another-site','pizza-sprint-external'])
assert.equal(map.get('another-site'),'keep')
map.set('pizza-sprint-crono-v1','record')
assert(!resetProgress('all',{...storage,setItem(k,v){if(k===saveKey)throw Error('quota');map.set(k,v)}}))
assert.equal(map.get('pizza-sprint-crono-v1'),'record')
console.log('Scelte, recuperi, acquisto unico, due reset mirati e protezione fra schede OK')
