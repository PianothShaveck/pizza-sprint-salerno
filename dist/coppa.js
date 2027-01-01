import {score} from './collaudi.js'
// Each Cup course starts at the regular district pickup but visits three
// other doors. Keep the route and traffic seed fixed across retries.
export const prove=[
 {label:'3 spicchi in fila',unit:'Spicchi',target:3,seed:829,index:15,sky:'',maxi:false,bundle:false},
 {label:'3 stop entro 6 m',unit:'Stop precisi',target:3,seed:829,index:33,sky:'dusk',maxi:false,bundle:false},
 {label:'3 schivate o curve pulite',unit:'Manovre',target:3,seed:829,index:6,sky:'',maxi:false,bundle:false},
 {label:'3 sorpassi',unit:'Sorpassi',target:3,seed:828,index:7,sky:'',maxi:false,bundle:false},
 {label:'Raggiungi la serie ×3',unit:'Serie',target:3,seed:829,index:8,sky:'dusk',maxi:false,bundle:false},
 {label:'2 consegne Maxi intatte',unit:'Maxi intatte',target:2,seed:843,index:5,sky:'',maxi:true,bundle:false},
 {label:'2 pizze calde sotto la pioggia',unit:'Calde',target:2,seed:834,index:17,sky:'rain',maxi:false,bundle:false}
]

// Show the current slice streak until a whole line has been collected.
// Later missed lines cannot take away a completed challenge.
export function obiettivo(r){
 if(r.exam)return score(r)
 const t=prove[r.zone]?.target
 if(!t)return 0
 let count
 switch(r.zone){
  case 0:count=r.trios?t:r.line?.next;break
  case 1:count=r.stopsClose;break
  case 2:count=r.dodges+r.curves;break
  case 3:count=r.passes;break
  case 4:count=r.bestChain;break
  case 5:count=r.maxiSafe;break
  case 6:count=r.stopsHot;break
 }
 return Math.min(t,count||0)
}
