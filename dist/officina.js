import {potholeLimit} from './strada.js'
import {enamel} from './smalti.js'
import {chips,readyForChip,owned} from './centraline.js'
import {bikes,parts,price,totalStars,cardCount,unlocked,skills,canBuySkill,activeSkill} from './carriera.js'
import {icon,euro,missedStop} from './ui.js'

const hex=color=>'#'+color.toString(16).padStart(6,'0');

// The workshop shows the same case, fairing, helmet and wheels as the
// rider. Keep a strong outer contour even on the small unlock banner.
function scooter(bike,style){
 const model=Math.max(0,bikes.indexOf(bike));
 const colors=enamel(bike,style).map(hex);
 const [body,dark,light,,,,helmet]=colors;
 const cream='#fff2cf',aqua='#57fff0',pink='#ff70db',rim=['#a2bfcd',cream,aqua,'#e5af60','#f9bf53',pink][model];
 const sports=model===2||model===5;
 const path=(d,fill,stroke='none',w=2.6)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
 const outline=(d,fill)=>path(d,fill,'#101f35');
 const line=(d,stroke,w)=>path(d,'none',stroke,w);
 const disc=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="none"/>`;
 const tile=(x,y,color)=>`<g transform="translate(${x} ${y})">`+
   path('M0-6L2-3L1-1L3-2L6 0L3 2L1 1L2 3L0 6L-2 3L-1 1L-3 2L-6 0L-3-2L-1-1L-2-3Z',color)+disc(0,0,1.9,'#ffb429')+'</g>';
 function wheel(x){
  const spokes=['M-8 0H8M-4-7L4 7M-4 7L4-7','M-8 0H8M0-8V8M-6-6L6 6M-6 6L6-6',
   'M0-9V0L8 5M0 0L-8 5','M0-8V0L8 2M0 0L-8 2M-5 7L0 0L5 7','M0-8V8M-8 0H8M-6-6L6 6M-6 6L6-6','M-6-6L6 6M-6 6L6-6'][model];
  return `<g transform="translate(${x} 74)">
   <circle r="16" fill="#19273b"/>${model===3?'<circle r="16" fill="none" stroke="#101c29" stroke-dasharray="4 3" stroke-width="4"/>':''}
   ${disc(0,0,model===1?13:11,rim)+disc(0,0,8,'#243249')+line(spokes,rim,sports?3.5:2)+disc(0,0,3.7,'#e7edf5')}</g>`
 }
 function box(){
  const [body,dark,light]=colors.length>8?colors.slice(8):colors;
  switch(model){
   case 0:return outline('M10 15H54V40Q54 46 48 46H17Q10 46 10 40Z',body)+
    outline('M12 9H52Q58 9 56 18H8Q6 9 12 9Z',light)+disc(32,32,11,cream)+
    path('M25 25Q32 23 40 29L29 41Z','#ffba2d','#ba3826',1.8)+disc(31,29,1.8,body)+disc(34,32,1.7,body)+disc(30,35,1.5,body);
   case 1:return outline('M9 29Q9 12 32 12T55 29Q55 46 42 46H21Q9 46 9 29Z',body)+
    path('M11 23Q16 14 32 14T53 23Z',light)+line('M10 24H54',cream,4)+disc(32,33,10,cream)+disc(32,33,8,'#ff9b0a')+
    line('M24 33H40M28 26L36 40M36 26L28 40',cream,1.7)+path('M32 23Q37 14 45 18Q41 25 32 23Q22 23 21 17Q28 15 32 23','#248545');
   case 2:return line('M19 27L13 14','#101f35',5)+outline('M5 8L26 11L23 16L5 15Z',aqua)+
    outline('M9 24L48 21L56 25L54 44L18 46Z',body)+line('M14 28L54 26',light,4)+
    path('M16 31H24L19 42H16ZM39 30H45L40 42H34ZM47 30H52L48 42H42Z',aqua)+
    path('M21 39L31 28V39ZM33 32L37 39H33ZM22 40H36L33 43H25Z',cream);
   case 3:return outline('M10 10H54V45H10Z',body)+outline('M8 7H56V15H8Z',light)+
    line('M16 9V44M48 9V44','#432536',5)+line('M13 18H19M45 18H51','#ffc758',3)+
    path('M21 20H43V35L32 42L21 35Z',dark,'#f9bd57',1.7)+
    path('M25 24H28V27H31V24H34V27H37V24H40V30H38V36H34V32H31V36H27V30H25Z',cream);
   case 4:return outline('M10 18H55V45H10Z',body)+outline('M9 18Q12 8 32 8T56 18Z',cream)+
    line('M16 10L20 5H43L49 10','#ffb742',2.8)+path('M12 20H53V42H12Z',cream)+
    line('M10 18H55','#ffb742',3)+[0,1,2].map(i=>tile(19+13*i,26,i%2?body:'#1853a6')+tile(19+13*i,36,i%2?'#1853a6':body)).join('');
   case 5:return outline('M6 25L14 12H49L57 25L50 45H15Z',dark)+
    line('M10 26L16 15H47L53 25L47 42',aqua,2.7)+line('M47 42H17L10 26',pink,2.7)+
    path('M32 16L34 23L40 20L37 26L45 28L37 30L40 36L34 33L32 41L30 33L24 36L27 30L19 28L27 26L24 20L30 23Z',aqua)+
    disc(32,28,2.3,cream)+disc(17,24,1.9,pink)+disc(46,32,2.1,pink);
  }
 }
 function pod(){
  switch(model){
   case 0:return outline('M14 57Q23 46 52 49Q71 50 68 70H13Q9 65 14 57Z',light)+
    path('M13 66H56L65 58V69H14Z',dark)+line('M28 56H51M27 60H50',dark,2.2);
   case 1:return outline('M11 63Q12 49 39 48Q71 49 68 70H13Z',body)+
    path('M18 62Q20 52 41 52Q57 52 62 63Q32 71 18 62Z',cream)+line('M32 59H49',light,4);
   case 2:return outline('M9 56L19 49L52 47L71 59L62 69H27Z',light)+
    path('M10 57L41 58L52 48L62 54L50 65L27 66Z',body)+
    line('M32 61L42 52M42 61L52 52',cream,3)+outline('M10 69L40 72L36 78L8 75Z','#acc9d8');
   case 3:return outline('M11 45H50L55 52V70H9V51Z','#5c2434')+
    outline('M9 46H54V55H9Z','#422438')+line('M18 47V69M45 47V69',dark,5)+
    line('M15 56H21M42 56H48','#ffc86a',3)+line('M25 63H37',cream,2.5);
   case 4:return outline('M10 62Q20 46 48 48Q68 49 68 69H13Z',body)+
    path('M17 62Q23 52 42 52T62 62Q38 70 17 62Z',cream)+tile(39,59,body)+disc(26,60,2,'#174493')+disc(52,60,2,'#174493');
   case 5:return outline('M9 55L24 47H54L69 56L61 68L29 71L12 65Z',dark)+
    line('M14 56L30 63L49 59',pink,3)+line('M49 59L61 57',aqua,3)+line('M25 49H50',light,3);
  }
 }
 const lid=[
  line('M68 19Q62 25 62 35',body,3),
  line('M58 31H78','#6b4228',4)+path('M71 18Q65 18 62 11Q69 9 71 18Q75 8 82 10Q79 17 71 18','#56ab52'),
  path('M56 24L69 26V30H55Z',body)+line('M70 18L63 36',cream,3),
  line('M70 19L65 36',body,5)+line('M57 32H81',body,3.5)+disc(67,31,3,'#ffb850'),
  disc(67,29,7,cream)+tile(67,29,body),
  disc(65,30,7,dark)+disc(65,30,4,pink)+line('M67 20L61 26',body,3)
 ][model];
 const screen=['',outline('M107 25Q101 6 113 8L119 24Z','#72ceda'),
  outline('M108 23L102 9L125 23Z','#3c6384'),outline('M104 21L101 6H114L120 24Z','#3d5166'),
  '',outline('M108 23L102 10H110L124 24Z','#423d77')][model];
 const nose=sports?outline('M101 25L111 18L130 24L123 34H108Z',body)+line('M116 25L126 27',model===2?cream:aqua,4):
  outline('M104 27Q105 18 121 20V34Q109 36 104 27Z',body)+'<ellipse cx="122" cy="27" rx="5" ry="7" fill="#fff2a1"/>'+
  (model===3?line('M116 25H128M116 30H128','#17283c',2.2):'');
 return `<svg viewBox="0 0 170 100" aria-hidden="true" class="scooter">
 <ellipse cx="84" cy="90" rx="77" ry="5" fill="#061a34" opacity=".54"/>
 <g stroke="#101f35" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
 ${wheel(38)+wheel(134)}
 ${line('M113 28L134 75','#92afcd',6)+line('M112 30L133 74','#eef9f8',2)}
 ${outline('M18 55L53 45Q75 46 76 65H102Q114 57 104 29L115 28Q131 51 111 75H65L51 59L19 63Z',body)}
 ${line('M74 71H106',light,3)+line('M102 32L109 55',dark,3)}
 ${sports?outline('M117 64L126 55L142 54L154 64L123 68Z',body):outline('M117 66Q134 42 153 65L120 69Z',body)}
 ${line('M131 59L143 60',model===5?aqua:light,3)}
 ${outline('M43 40H81Q89 40 86 47L80 50H37Z','#3f2a35')+line('M56 44H81','#956a51',2)}
 ${pod()+box()}
 ${outline('M58 39Q54 17 71 17Q87 17 87 39Z',helmet)+lid}
 ${outline('M76 27H87L89 34H78Z','#27526a')+line('M79 29L85 30','#9ae3ff',1.8)}
 ${line('M108 26L95 24M109 26L100 12','#101f35',4)+line('M109 26L100 12','#a3ccdd',1.8)}
 <ellipse cx="98" cy="11" rx="6" ry="4" fill="#bfe7e9"/>
 ${screen+nose}
 </g></svg>`
}
function updateDescription(cfg,i){
 const n=cfg.tune[i],model=bikes[cfg.bike];
 const speed=v=>Math.round((21+(model.speed||0)+v*1.65)*3.6);
 // On a dry level road the deceleration is brakes + drag * speed².
 // Include the drag term so the estimate also fits the short sports stop.
 const meters=v=>{
  const brakes=14.8+(model.brake||0)+v*2.15,drag=.003;
  return (Math.log1p(drag*(60/3.6)**2/brakes)/(2*drag)).toFixed(1).replace('.',',')
 };
 const changes=[v=>speed(v)+' km/h',v=>meters(v)+' m a 60 km/h',v=>'+'+Math.round(v*11.5)+'% in curva · Buche ≤ '+potholeLimit(v)+' km/h',v=>'−'+v*20+'% danni'];
 if(n===3)return changes[i](n);
 return i===1?meters(n)+' → '+changes[i](n+1):i===0?speed(n)+' → '+changes[i](n+1):changes[i](n+1)
}
function specialty(cfg,sprint){
 const s=skills[cfg.bike],progress=cfg.mastery[s.key]||0;
 const owned=!!activeSkill(cfg),available=!sprint&&canBuySkill(cfg);
 const mark=owned?'on':progress===s.target?'bolt':'lock';
 const goal=owned?'':'<small>'+s.goal+'&nbsp;'+progress+'/'+s.target+'</small>';
 const status=owned?(sprint?'In pausa':'Attiva'):euro(s.cost);
 return '<button data-act="skill" class="row upgrade'+(owned?' maxed':'')+'" style="width:100%;margin-inline:0" '+(available?'':'disabled')+'>'+
  icon(mark)+'<span>'+bikes[cfg.bike].name+' · '+s.name+'<small>'+s.effect+'</small>'+goal+'</span><b>'+status+'</b></button>'
}
function controllers(c,sprint){
 const note=sprint?'Sospese nello Sprint di serie':'Puoi cambiarla gratis dopo l’acquisto'
 return '<h2 class="chipTitle">Centraline</h2><p class="center chipNote">'+note+'</p>'+
  chips.map(({name,cost,help,icon:pic},i)=>{
   const active=c.chip===i,have=owned(c,i),label=active?'In uso':have?'Monta':euro(cost)
   return '<button class="row chip'+(active?' selected':'')+'" data-act="chip" data-id="'+i+'" aria-pressed="'+active+'" '+
    (active||!have&&cost>c.bank?'disabled':'')+'>'+icon(pic)+'<span>'+name+'<small>'+help+'</small></span><b>'+label+'</b></button>'
  }).join('')+'<p class="center chipNote">'+parts.map((_,i)=>updateDescription(c,i)).join(' · ')+'</p>'
}

export function garage(cfg,tab,sprint=false,proPage=''){
 const top='<div class="garageBar"><b>★ '+totalStars(cfg)+'</b><span>'+icon('picture')+cardCount(cfg)+'</span><b>'+euro(cfg.bank)+'</b></div>'+
  '<div class="switches"><button data-act="parts" class="'+(tab||proPage?'':'selected')+'">Ricambi</button><button data-act="bikes" class="'+(tab?'selected':'')+'">Scooter</button>'+
   (cfg.tune.includes(3)?'<button data-act="tests" class="'+(proPage?'selected':'')+'">Collaudi</button>':'')+'</div>'+
  (sprint?'<p class="center">Specialità sospese nello Sprint di serie.</p>':'');
 if(proPage)return top+proPage;
 const suggestShops=tab&&!sprint&&totalStars(cfg)>=7&&!unlocked(cfg,bikes[3])&&
  !Object.keys(cfg.wins).some(id=>id.startsWith('p'));
 if(tab)return top+'<button class="styleEntry" data-act="styling"><i></i>Personalizza '+bikes[cfg.bike].name+icon('right')+'</button><div class="bikes">'+bikes.map((bike,id)=>{
  const ready=unlocked(cfg,bike),active=cfg.bike===id;
  const goal=bike.stars?bike.stars+' stelle':bike.cards+' cartoline';
  const braking=bike.brake?'+'+Math.round(100*bike.brake/(14.8+cfg.tune[1]*2.15))+'% frenata, ':'';
  const detail=(braking+bike.detail).replaceAll(', ','<br>').replaceAll(' ','\u00a0');
  const installed=!sprint&&cfg.kits[skills[id].key]?icon('bolt'):'';
  return '<button data-act="paint" data-id="'+id+'" class="model '+(active?'active':'')+'" aria-pressed="'+active+'" '+(ready?'':'disabled')+'>'+
   scooter(bike,cfg.styles?.[id])+'<b>'+bike.name+'</b><span>'+detail+'</span><strong>'+installed+(active?'In uso':ready?'Scegli':icon('lock')+goal)+'</strong></button>'
 }).join('')+'</div>'+(suggestShops?'<p class="center">Anche le pizzerie danno stelle.</p>':'');
 if(readyForChip(cfg))return top+specialty(cfg,sprint)+controllers(cfg,sprint)
 return top+specialty(cfg,sprint)+'<p class="center partsTitle">Ricambi condivisi</p>'+parts.map(([name,desc,mark],i)=>{
  const lv=cfg.tune[i],cost=price(cfg,i),full=lv===3;
  return '<button data-act="buy" class="row upgrade '+(full?'maxed':'')+'" data-id="'+i+'" '+(full||cost>cfg.bank?'disabled':'')+'>'+icon(mark)+'<span>'+name+'<small>'+updateDescription(cfg,i)+'</small><em>'+[1,2,3].map(l=>'<i class="'+(lv>=l?'level':'')+'"></i>').join('')+'</em></span><b>'+(full?'MAX':euro(cost))+'</b></button>'
 }).join('')
}
export function summary(cfg,ride,result){
 const win=ride.done===3;
 // 272/3 is still below the 91% requirement for a third star.
 const average=Math.floor(ride.pts/Math.max(1,ride.done));
 const stats='<div class="results"><span>Qualità <b>'+average+'%</b></span><span>Serie <b>'+(ride.bestChain?'×'+ride.bestChain:'—')+'</b></span><span>Urti <b>'+ride.crashes+'</b></span></div>';
 if(!win){
  const hint=missedStop(ride)
  return (ride.done?stats:'')+(hint?'<p class="center">'+hint+'</p>':'')
 }
 const unlock=result?.bike?'<button class="unlock" data-act="unlocked">'+scooter(result.bike)+'<span>Scooter sbloccato<b>'+result.bike.name+'</b></span>'+icon('right')+'</button>':'';
 let line=result?.newBest?'Nuovo record':'';
 if(result?.earned)line+=(line?' · ':'')+'+'+result.earned+' ★';
 return stats+(line?'<div class="achievement">'+line+'</div>':'')+unlock
}
