import {bikes,parts,price,totalStars,cardCount,unlocked} from './carriera.js'
import {icon,euro} from './ui.js'

const hex=color=>'#'+color.toString(16).padStart(6,'0');

// A side elevation of the same scooter, with the selected enamel and lid.
function scooter(bike){
 const [body,dark,light,,,,helmet]=bike.colors.map(hex);
 return `<svg viewBox="0 0 170 100" aria-hidden="true" class="scooter">
 <ellipse cx="85" cy="90" rx="72" ry="5" fill="#061a34" opacity=".54"/>
 <g stroke="#0f2034" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
 ${[39,132].map(x=>`<circle cx="${x}" cy="74" r="15" fill="#19273b"/><circle cx="${x}" cy="74" r="9" fill="#b9d8e1"/><circle cx="${x}" cy="74" r="4" fill="#577198"/>`).join('')}
 <path d="M108 27L132 75" stroke="#92afcd" stroke-width="5"/>
 <path d="M19 54L59 46Q75 51 75 66L103 65Q114 57 103 29L113 28Q131 51 111 75L63 76Q62 60 41 59Q27 59 19 67Z" fill="${body}"/>
 <path d="M22 51Q9 54 11 67L14 71L65 71Q70 53 53 48Z" fill="${light}"/>
 <path d="M118 61Q135 45 150 66L119 68Z" fill="${body}"/>
 <path d="M14 66H56L66 59L65 69L15 71" fill="${dark}" stroke="none"/>
 <path d="M53 41H78Q84 41 82 48L78 51H46Z" fill="#362d32"/>
 <rect x="11" y="13" width="39" height="32" rx="6" fill="${body}"/>
 <rect x="9" y="11" width="43" height="8" rx="4" fill="${light}"/>
 <circle cx="30" cy="32" r="10" fill="#fff5c3" stroke="none"/>
 <path d="M25 26Q32 24 37 29L27 40Z" fill="#ffb331" stroke="#c74725" stroke-width="1.6"/>
 <path d="M102 25L91 24M109 26L102 11"/>
 <ellipse cx="102" cy="10" rx="6" ry="4" fill="#bfe7e9"/>
 <path d="M101 26Q106 16 117 21V32Q107 36 101 26Z" fill="${body}"/>
 <ellipse cx="117" cy="26" rx="4" ry="7" fill="#fff2a1"/>
 <path d="M53 38Q48 18 65 17Q80 17 80 37Z" fill="${helmet}"/>
 <path d="M69 27H80V33H71Z" fill="#26465e"/>
 <path d="M30 56H51M29 60H50" stroke="${dark}" stroke-width="2"/>
 </g></svg>`
}
function updateDescription(cfg,i){
 const n=cfg.tune[i],model=bikes[cfg.bike];
 const speed=v=>Math.round((21+(model.speed||0)+v*1.65)*3.6);
 const meters=v=>(138.89/(14.8+(model.brake||0)+v*2.15)).toFixed(1).replace('.',',');
 const changes=[v=>speed(v)+' km/h',v=>meters(v)+' m a 60 km/h',v=>'+'+Math.round(v*11.5)+'% in curva',v=>'−'+v*20+'% danni'];
 if(n===3)return changes[i](n);
 return i===1?meters(n)+' → '+changes[i](n+1):i===0?speed(n)+' → '+changes[i](n+1):changes[i](n+1)
}
export function garage(cfg,tab){
 const top='<div class="garageBar"><b>★ '+totalStars(cfg)+'</b><span>'+icon('picture')+cardCount(cfg)+'</span><b>'+euro(cfg.bank)+'</b></div>'+
  '<div class="switches"><button data-act="parts" class="'+(tab?'':'selected')+'">Ricambi</button><button data-act="bikes" class="'+(tab?'selected':'')+'">Scooter</button></div>';
 if(tab)return top+'<div class="bikes">'+bikes.map((bike,id)=>{
  const ready=unlocked(cfg,bike),active=cfg.bike===id;
  const goal=bike.stars?bike.stars+' stelle':bike.cards+' cartoline';
  return '<button data-act="paint" data-id="'+id+'" class="model '+(active?'active':'')+'" aria-pressed="'+active+'" '+(ready?'':'disabled')+'>'+
   scooter(bike)+'<b>'+bike.name+'</b><span>'+bike.detail+'</span><strong>'+(active?'In uso':ready?'Scegli':icon('lock')+goal)+'</strong></button>'
 }).join('')+'</div>';
 return top+parts.map(([name,desc,mark],i)=>{
  const lv=cfg.tune[i],cost=price(cfg,i),full=lv===3;
  return '<button data-act="buy" class="row upgrade '+(full?'maxed':'')+'" data-id="'+i+'" '+(full||cost>cfg.bank?'disabled':'')+'>'+icon(mark)+'<span>'+name+'<small>'+updateDescription(cfg,i)+'</small><em>'+[1,2,3].map(l=>'<i class="'+(lv>=l?'level':'')+'"></i>').join('')+'</em></span><b>'+(full?'MAX':euro(cost))+'</b></button>'
 }).join('')+'<p class="center">Ricambi condivisi fra tutti gli scooter.</p>'
}
export function summary(cfg,ride,result){
 const win=ride.done===3;
 const stats='<div class="results"><span>Qualità <b>'+Math.round(ride.pts/Math.max(1,ride.done))+'%</b></span><span>Serie <b>×'+ride.bestChain+'</b></span><span>Urti <b>'+ride.crashes+'</b></span></div>';
 if(!win)return stats;
 const unlock=result?.bike?'<button class="unlock" data-act="unlocked">'+scooter(result.bike)+'<span>Scooter sbloccato<b>'+result.bike.name+'</b></span>'+icon('right')+'</button>':'';
 let line=result?.newBest?'Nuovo record':'';
 if(result?.earned)line+=(line?' · ':'')+'+'+result.earned+' ★';
 return stats+(line?'<div class="achievement">'+line+'</div>':'')+unlock
}
