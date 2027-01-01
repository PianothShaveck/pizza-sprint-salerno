import assert from 'node:assert/strict'
import {repairTyre,SERVICE_COST,restore,earnStars,totalStars,bikes,unlocked,price,buy,parts,train,skills,canBuySkill,buySkill,activeSkill} from '../dist/carriera.js'
import {garage,summary} from '../dist/officina.js'
const flat={bike:0,flats:3,bank:SERVICE_COST-1}
assert(!repairTyre(flat,0))
assert.equal(flat.flats,3)
flat.bank++
assert(!repairTyre(flat,1))
assert(repairTyre(flat,0))
assert.equal(flat.bank,0)
assert.equal(flat.flats,2)
flat.bank=500
assert(!repairTyre(flat,0))
assert.equal(flat.bank,500)
flat.flats|=1
assert(repairTyre(flat,0))
assert.equal(flat.bank,500-SERVICE_COST)
const short={done:0,pts:0,range:14.8,left:320,crashes:1}
const missed=summary({},short)
assert.match(missed,/Cliente a 15 m/)
assert.doesNotMatch(missed,/Qualità/)
assert.match(summary({},{...short,range:11,v:4}),/Frena/)
assert.match(summary({},{...short,range:11,v:0}),/Sosta incompleta/)
assert.match(summary({},{...short,range:140,left:2,waypoint:{}}),/Cliente a 140 m/)
assert.match(summary({},{...short,range:220,done:1,x:0,z:0,duo:{alt:{x:0,z:24}}}),/Cliente a 24 m/)
assert.match(summary({},{...short,done:1,pts:89}),/89%/)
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
const partsTotal=21605;
const all=restore(null);all.bank=partsTotal;
for(let i=0;i<parts.length;i++){
 for(let j=0;j<3;j++){assert(price(all,i)>0);assert(buy(all,i))}
 assert(!buy(all,i))
}
assert.equal(all.bank,0);
assert.equal(all.rain,false);
assert.equal(restore('{"rain":true}').rain,true);
assert.equal(restore('{"rain":"true"}').rain,false);
assert.deepEqual(cfg.mastery,{});
assert.equal(activeSkill(cfg),null);

// Each action is credited to the equipped model. A pickup during a
// series or a race in free mode cannot train another ability.
all.rain=true;
all.stars={0:3,1:3,2:3,3:3,4:3,5:1};
for(let i=0;i<14;i++)all.found['sito-'+i]=true;
const fees=skills.reduce((sum,s)=>sum+s.cost,0)
assert.equal(fees,9500)
all.bank=fees;
const maneuvers=[
 ['drop',{hot:125}],['collect',{kind:'dodge'}],['collect',{kind:'pass'}],
 ['drop',{}],['drop',{}],['collect',{kind:'curve',chain:2}]
];
for(const [id,s] of skills.entries()){
 all.bike=id;
 const [kind,payload]=maneuvers[id],ride={damage:0,range:6};
 const wallet=all.bank;
 assert.equal(activeSkill(all),null);
 assert(!buySkill(all));
 assert.equal(all.bank,wallet);
 for(const rejected of [{free:true},{daily:true,stock:true}]){
  assert.equal(train(all,{...ride,...rejected},kind,payload),null);
  assert.equal(all.mastery[s.key],undefined);
 }
 train(all,ride,'collect',{kind:'bonus',chain:2});
 train(all,{damage:5,range:6.01},'drop',{hot:0});
 assert.equal(all.mastery[s.key],undefined);
 for(let i=1;i<=s.target;i++){
  assert(!canBuySkill(all));
  const session=i===1?{...ride,daily:true,stock:false}:ride;
  assert.equal(train(all,session,kind,payload),i===s.target?s.name:null);
  assert.equal(all.mastery[s.key],i)
 }
 assert.equal(train(all,ride,kind,payload),null);
 assert.equal(all.mastery[s.key],s.target);
 const low={...all,bank:s.cost-1};
 assert(!buySkill(low));
 assert(canBuySkill(all));
 assert(garage(all,false).includes(s.name));
 assert(garage(all,false,true).includes('Specialità sospese'));
 assert(buySkill(all));
 assert(!buySkill(all));
 assert.equal(all.bank,wallet-s.cost);
 assert.equal(activeSkill(all),s.key);
 assert.deepEqual(restore(JSON.stringify(all)),all)
}
assert.equal(all.bank,0);
const tampered=restore('{"kits":{"termico":true,"scia":true},"mastery":{"termico":-1,"scia":5,"test":12}}');
assert.equal(activeSkill(tampered),null);
assert.deepEqual(tampered.mastery,{});
assert.deepEqual(tampered.kits,{});
for(const [pts,grade] of [[215,71],[216,72],[272,90],[273,91]]){
 const result=summary(all,{pts,done:3,bestChain:2,crashes:1})
 assert(result.includes('>'+grade+'%</b>'))
}
// Older saves may have paid for higher thresholds. Keep the purchases
// while clamping their old progress to the revised targets.
const legacy=restore(JSON.stringify({...all,mastery:{termico:5,slalom:5,scia:5,assetto:3,recupero:4,cometa:3}}))
assert.deepEqual(legacy,all)
assert(garage(restore(null),true).includes('+30%\u00a0frenata'))
assert(garage(all,true).includes('+21%\u00a0frenata'))
const searching=restore('{"stars":{"0":3,"1":2,"2":3}}')
assert(garage(searching,true).includes('pizzerie'))
assert(!garage(searching,false).includes('pizzerie'))
earnStars(searching,'p2',{stars:2,money:1250})
assert(!garage(searching,true).includes('pizzerie'))
const streak=restore(JSON.stringify({...all,kits:{},mastery:{},bike:5}))
for(let chain=1;chain<=6;chain++){
 const learned=train(streak,{},'collect',{kind:'dodge',chain})
 assert.equal(learned,chain===6?'Cometa':null)
 assert.equal(streak.mastery.cometa||0,Math.floor(chain/2))
}
console.log('Salvataggi v1, meteo, 12 ricambi, 6 specialità, stelle e sblocchi OK ('+(partsTotal+fees)/100+' € totali)')
