import assert from 'node:assert/strict'
import {counterGame,recipe} from '../dist/impasto.js'
import {commission,startCommission,routeFor,kitchenShift} from '../dist/commissioni.js'
import {Ride,streets,field,rng} from '../dist/corsa.js'
import {load} from './driver.mjs'
import {roadField} from '../dist/pendenza.js'
import {receipt} from '../dist/ordini.js'

const s={choices:[1,1,1],owned:1,shifts:0}
const game=i=>counterGame(commission(s,i,3))
assert.equal(game(1),null)
for(const i of [2,6,10]){
 const g=game(i)
 assert.equal(g.type,'slice')
 assert.equal(g.portions,i===6?6:4)
 assert.equal((g.cuts.length+1)*2,g.portions)
 const [a,b]=g.targets
 g.down(a);g.up(a)
 assert.ok(g.partial)
 g.down(b);g.cancel();g.up(a)
 assert.equal(g.score,null)
 g.down(b);g.move({x:0,y:0});g.up(a)
 assert.equal(g.score,3)
 const outside=game(i)
 outside.down({x:0,y:-1});outside.up({x:0,y:1})
 assert.equal(outside.score,0)
}
const g=game(4)
g.finish();assert.equal(g.score,null)
g.down({x:.4,y:0});g.move({x:.7,y:0});g.cancel()
assert.equal(g.good,0)
for(const {angle} of g.zones){
 const point=d=>({x:d*Math.cos(angle),y:d*Math.sin(angle)})
 g.down(point(.4));g.up(point(.69))
}
g.finish();assert.equal(g.score,3)
for(const rate of [15,30,60,120]){
 const f=game(8)
 f.tick(100);assert.equal(f.heat,0)
 f.bake()
 for(let n=0;n<3;n++){
  let t=0
  while(f.heat<.66&&t++<5*rate)f.tick(1/rate)
  f.bake()
 }
 assert.equal(f.score,3)
 const over=game(11)
 over.bake()
 for(let t=0;t<rate*20;t++)over.tick(1/rate)
 assert.equal(over.score,0)
}
assert.deepEqual([0,1,2].map(shifts=>recipe(kitchenShift({...s,shifts}))),['fire','dough','slice'])
const net=streets(load('salerno')),ground=roadField(field(load('relief')),net),r=new Ride(net,ground)
const job=commission(s,8,3),stops=routeFor(net,job)
function begin(extraSeconds){
 r.random=rng(101)
 startCommission(r,{...job,extraSeconds},stops,false)
 return r.limit
}
assert.equal(begin(6)-begin(0),6)
const owner=kitchenShift(s)
startCommission(r,owner,routeFor(net,owner),false)
assert.equal(receipt(r).bonus,r.bag+100)
r.damage=80
assert.equal(receipt(r).bonus,r.bag)
console.log('Impasto, taglio, tre giri di cottura, annullamento, tempo e ricavo del forno OK')
