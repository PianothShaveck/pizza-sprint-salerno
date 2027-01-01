import assert from 'node:assert/strict'
import {streetLabel} from '../dist/indicazioni.js'
import {load} from './driver.mjs'

const label=(s,n)=>streetLabel(s,text=>text.length<=n)
for(const [name] of load('salerno').roads){
 if(!name)continue
 assert.equal(label(name,500),name)
 const small=label(name,13)
 assert.ok(small.trim().length>0&&small.length<=name.length)
}
assert.equal(label('Lungomare Trieste',14),'L.mare Trieste')
assert.equal(label('Via De Luca',9),'De Luca')
assert.equal(label('Piazza Monsignor Gregorio Maria Grasso',13),'Mons. Grasso')
for(const [a,b] of [['Giovanni De Falco','Gaetano De Falco'],['Arturo Capone','Alfredo Capone'],['Mario Avallone','Matteo Avallone'],['Giovanni Centola','Giuseppe Centola']])
 assert.notEqual(label('Via '+a,14),label('Via '+b,14))
assert.equal(label('Strada Statale 18 Tirrena Inferiore',12),'SS 18')
console.log('Nomi integri dove possibile e abbreviazioni distinte degli omonimi')
