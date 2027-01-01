import assert from 'node:assert/strict'
import {creaScooter} from '../dist/veicoli.js'
import {enamel,readStyles,flagReady,flags} from '../dist/smalti.js'
import {bikes,restore} from '../dist/carriera.js'
import {profile} from '../dist/profilo.js'

const a=restore('{}')
assert.equal(a.styles.length,6)
assert.deepEqual(readStyles([[99,1,'4',-2,6]])[0],[0,1,0,0,0])
const bike=creaScooter()
const mesh=()=>{
 const result=[]
 bike.traverse(m=>{
  if(!m.geometry)return
  const p=m.geometry.attributes.position
  assert(p.array.every(Number.isFinite))
  result.push([p.count,m.geometry.attributes.color?.array.reduce((n,x)=>n+x,0)])
 })
 return result
}
for(const [id,model] of bikes.entries()){
 const original=model.colors.slice()
 bike.userData.paint(original,id)
 const before=mesh()
 for(let i=0;i<5;i++){
  const style=a.styles[id].slice()
  style[i]=i===4?1:7
  bike.userData.paint(enamel(model,style),id,style[4])
  assert.notDeepEqual(before,mesh(),model.name+' · '+i)
 }
 for(let flag=0;flag<flags.length;flag++){
  bike.userData.paint(enamel(model,[3,10,9,6,flag]),id,flag)
  assert.equal(mesh().length,before.length)
 }
 bike.userData.paint(enamel(model,a.styles[id]),id)
 assert.deepEqual(before,mesh())
 assert.deepEqual(original,model.colors)
}
assert(!flagReady(a,5)&&flagReady(a,2))
assert(flagReady({story:{chapters:10}},5))
const store={raw:'{"bank":300}',getItem(){return this.raw},setItem(k,v){this.raw=v}}
const left=profile(store),right=profile(store)
left.config.styles[0]=[1,2,3,4,0];right.config.styles[3]=[4,5,6,8,2]
left.save();right.save();left.sync()
assert.equal(left.config.bank,300)
assert.deepEqual(left.config.styles[3],[4,5,6,8,2])
assert.deepEqual(right.config.styles[0],[1,2,3,4,0])
console.log('Sei scooter, quattro colori indipendenti, bandiere, ripristino e modifiche concorrenti OK')
