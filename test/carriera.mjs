import assert from 'node:assert/strict'
import {restore,earnStars,totalStars,bikes,unlocked,price,buy,parts} from '../dist/carriera.js'
const cfg=restore(JSON.stringify({bank:800,stars:{0:1,p5:2},tune:[0,2,3,1],sound:false}));
assert.equal(totalStars(cfg),3);
assert(unlocked(cfg,bikes[1])&&!unlocked(cfg,bikes[2]));
assert(buy(cfg,0));assert.equal(cfg.bank,350);assert.equal(cfg.tune[0],1);
assert(!buy(cfg,0)&&!buy(cfg,2)&&!buy(cfg,8));
const next=earnStars(cfg,0,{stars:3,money:1300});
assert.equal(next.earned,2);assert.equal(next.total,5);
assert(!earnStars(cfg,0,{stars:1,money:980}).newBest);
assert.equal(cfg.best[0],1300);assert.equal(cfg.wins[0],2);assert.equal(cfg.stars[0],3);
earnStars(cfg,1,{stars:3,money:1530});
assert.equal(earnStars(cfg,2,{stars:2,money:900}).bike,bikes[2]);
for(let i=0;i<5;i++)cfg.found['sito-'+i]=true;
cfg.bike=4;
assert.deepEqual(restore(JSON.stringify(cfg)),cfg);
const corrupt=restore('{"bank":-20,"stars":null,"tune":[4,-2,"2",1],"bike":13,"guide":42,"found":null}');
assert.deepEqual(corrupt.tune,[3,0,0,1]);assert.equal(corrupt.bank,0);assert.equal(corrupt.bike,0);
assert.deepEqual(restore('{'),restore(null));
const all=restore(null);all.bank=14900;
for(let i=0;i<parts.length;i++){
 for(let j=0;j<3;j++){assert(price(all,i)>0);assert(buy(all,i))}
 assert(!buy(all,i))
}
assert.equal(all.bank,0);
console.log('Salvataggi v1, dati invalidi, 12 acquisti, stelle, record e sblocchi OK')
