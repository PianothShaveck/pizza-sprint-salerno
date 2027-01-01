import {CHAPTERS,bit,canRun,count,ready,due,ending,deposit,PRICE,CREDIT} from './diario.js'
import {chapters,endings,script} from './copione.js'
import {commission,objective,goalDisplay,kinds,localShift} from './commissioni.js'
import {districtStamp} from './cartoline.js'
import {flags} from './smalti.js'
import {icon,euro,missedStop} from './ui.js'

const money=n=>n%100?euro(n):(n/100)+' €'
const bookend=(act,title,i,disabled,arrow)=>'<button data-act="'+act+'" data-id="'+i+'" aria-label="'+title+'"'+(disabled?' disabled':'')+'>'+icon(arrow)+'</button>'
const action=(act,text,art='',cls='',id='')=>'<button data-act="'+act+'" data-id="'+id+'" class="'+cls+'">'+(art?icon(art):'')+text+'</button>'
const main=(act,text,art='play')=>action(act,text,art,'primary')
const end=content=>'<div class="end">'+content+'</div>'
const van='<svg viewBox="0 0 124 78" aria-hidden="true" class="van"><ellipse cx="62" cy="69" rx="59" ry="5" fill="#051d34" opacity=".55"/><path fill="#bd3930" d="M7 64V43l10-20h17V11h80v53Z"/><path fill="#ffefc2" d="M7 51h107v5H7zM34 9h80v13H34zM18 22h15v3H16z"/><path fill="#123459" d="M12 43l8-15h10v15Zm30-18h64v23H42z"/><path fill="#feac41" d="M59 48a13 13 0 1 1 26 0h-5a8 8 0 1 0-16 0Z"/><path fill="#fff0bc" d="M40 20h68v9H40zM40 47h68v3H40z"/><path d="M44 21v9m15-9v9m15-9v9m15-9v9m15-9v9" stroke="#f65a38" stroke-width="7"/><path d="M41 11h65" stroke="#cb3a32" stroke-width="2"/><g stroke="#122844" stroke-width="6" fill="#ffe5aa"><circle cx="23" cy="63" r="7"/><circle cx="94" cy="63" r="7"/></g></svg>'
function fund(cfg){
 const s=cfg.story,n=deposit(s)
 return '<div class="ovenFund">'+van+'<div><b>'+(s.owned?'Il tuo forno':money(due(s))+' da pagare')+'</b>'+
 '<small>'+(s.owned?endings[s.owned-1].place+' · '+s.shifts+(s.shifts===1?' turno':' turni')+' · +1 € per pizza calda':'In tasca '+money(cfg.bank))+'</small>'+
 (s.owned?'':'<div role="meter" aria-label="Fondo per il forno" aria-valuenow="'+Math.min(100,Math.floor(100*(cfg.bank+n)/PRICE))+'"><i style="width:'+Math.min(100,100*(cfg.bank+n)/PRICE)+'%"></i></div>')+'</div></div>'
}
export function archive(cfg){
 const s=cfg.story
 return chapters.concat(s.owned?[endings[s.owned-1]]:[]).map((scene,i)=>{
  if(i<CHAPTERS&&!(s.seen&bit(i)))return ''
  const id=i===CHAPTERS?i+s.owned-1:i
  return '<button class="row archiveLine" data-act="rewatch" data-id="'+id+'"><b>'+(i<CHAPTERS?String(i+1).padStart(2,'0'):'★')+'</b><span>'+scene.title+'<small>'+scene.place+'</small></span>'+icon('play')+'</button>'
 }).join('')
}
function orders(s,i){
 const n=s.done[i],missing=2-count(n&7),failed=!!(n&8)&&s.chapters===i
 const hint=i<s.chapters?'Ripeti un incarico per migliorarlo':failed?'Riprova per la stella o fai il turno rimasto':missing>0?(missing===2?'Scegli due turni':'Scegli un altro turno')+' per aprire il finale':
  n===7?'Concludi il finale per proseguire':'Completa il finale. Se manchi la stella, fai anche il terzo turno.'
 let out='<p class="chapterHint">'+hint+'</p>'
 for(let j=0;j<4;j++){
  const job=commission(s,i,j),done=n&bit(j),won=s.merit[i]&bit(j),locked=j===3&&!ready(n)
  const detail=[job.index===24&&job.kind==='night'?'':job.start,kinds[job.kind],job.sky==='rain'?'Pioggia':job.sky==='dusk'?'Tramonto':''].filter(Boolean).join(' · ')
  out+='<button class="commission'+(done?' complete':'')+(j===3?' last':'')+'" data-act="commission" data-id="'+j+'"'+(locked?' disabled':'')+'>'+
   '<i>'+(done?'✓':locked?icon('lock'):j===3?'★':String(j+1))+'</i>'+
   '<span>'+job.name+'<small>'+(locked?'Finale · '+(2-missing)+'/2':job.label)+'</small>'+(detail&&!locked?'<em>'+detail+'</em>':'')+'</span>'+
   (locked?'':won?'<b>★</b>':icon('play'))+'</button>'
 }
 return out
}
export function hub(cfg,i){
 const s=cfg.story,shop=i===CHAPTERS
 const scene=shop?null:script(i,s)
 let html='<div class="leaf">'+bookend('chapter','Capitolo precedente',i-1,!i,'left')+
  '<span><small>'+(shop?'Epilogo':'Capitolo '+(i+1)+' / 12 · '+scene.place)+'</small><strong>'+(shop?(s.owned?'Forno aperto':'Il giorno della firma'):scene.title)+'</strong></span>'+
  bookend('chapter','Capitolo successivo',i+1,i>=s.chapters,'right')+'</div>'
 if(shop){
  html+=fund(cfg)
  if(s.owned){
   html+=end(main('bake','Turno del forno'))+
    action('customers','Clienti fissi · '+s.regulars.filter(Boolean).length+'/7','crowd','row')+
    action('visitOven','Vai al furgone','pin','row')
  }else{
   const ask=due(s)
   html+='<div class="bill"><div>Forno su ruote<b>'+money(PRICE)+'</b></div><div>Obiettivi centrati<b>−'+money(deposit(s))+'</b></div>'+
    '<div>Prima apertura<b>'+endings[ending(s)-1].place+'</b></div></div>'
   html+=cfg.bank>=ask?end(main('contract','Acquista · '+money(ask),'check')):'<p class="center">Mancano '+money(ask-cfg.bank)+'. Ripeti un incarico o fai altre consegne.</p>'+end(main('lastChapter','Torna ai turni'))
  }
 }else if(!canRun(s,i,0)){
  html+='<p class="center">'+scene.intro+'</p>'+end(main('watch','Inizia capitolo'))
 }else{
  html+=orders(s,i)
  if(!(s.seen&bit(1))){
   html+='<div class="ledger"><span>Stelle '+count(s.merit[0])+'/4</span><b>Saldo '+money(cfg.bank)+'</b></div>'
  }else if(!s.owned){
   html+='<div class="ledger"><span>Forno · '+money(due(s))+'</span><b>Saldo '+money(cfg.bank)+'</b></div>'
   if(i===1)html+='<p class="small center">Ogni nuova stella vale '+money(CREDIT)+' di sconto.</p>'
  }
 }
 if(s.seen)html+=action('archive','Rivedi scene','film','archiveButton')
 return html
}
export function customers(s){
 const total=s.regulars.filter(Boolean).length
 const hint=total===7?'Tutte le zone sbloccate. Centra l’obiettivo per cambiare giro.':
  total?'✓ Giri di zona · +2 € per pizza calda. Centra l’obiettivo per cambiare giro.':
  'Centra l’obiettivo per sbloccare i giri di zona. Lì ogni pizza calda vale 2 € in più.'
 return '<p class="chapterHint">'+hint+'</p><div class="localList">'+s.regulars.map((visits,id)=>{
  const job=localShift(s,id)
  const detail=[visits?'':job.start,kinds[job.kind],job.sky==='rain'?'Pioggia':job.sky==='dusk'?'Tramonto':''].filter(Boolean).join(' · ')
  return '<button class="commission'+(visits?' complete':'')+'" data-act="localJob" data-id="'+id+'">'+
   '<i>'+districtStamp(id)+(visits?'<strong aria-label="Zona sbloccata">✓</strong>':'')+'</i><span>'+job.name+'<small>'+job.label+'</small>'+
   (detail?'<em>'+detail+'</em>':'')+'</span>'+icon('play')+'</button>'
 }).join('')+'</div>'
}
export function contract(cfg){
 return fund(cfg)+'<p class="center">Paghi '+money(due(cfg.story))+' a Mimì. Ti resteranno '+money(cfg.bank-due(cfg.story))+'.</p>'+
 end(action('close','Annulla')+main('purchase','Firma','check'))
}
export function resultPanel(cfg,job,r,result,account){
 const s=cfg.story,ok=r.done===3,net=r.money-r.pending
 let info='<div class="shiftTitle">'+job.name+'</div>'
 if(!ok)info+='<p class="center">'+missedStop(r)+(r.done?'<br>Le consegne già pagate restano tue.':'')+'</p>'
 else if(job.own){
  if(job.local){
   const {won}=objective(job,r)
   const {label,value}=goalDisplay(job,r)
   info+='<div class="receiptGoal">'+(won?'★ ':'')+label+' · '+value+'</div>'
   if(result?.first)info+='<p class="center">Giri sbloccati · '+job.start+' · +2 € per pizza calda dal prossimo giro</p>'
   else if(won)info+='<p class="center">Nuovo giro disponibile · '+job.start+'</p>'
  }
  else if(!r.stopsHot)info+='<p class="center">Nessuna pizza calda · Soglia 85%</p>'
 }
 else{
  const {won}=objective(job,r)
  const {label,value}=goalDisplay(job,r)
  const flag=flags.find(f=>f[1]===s.chapters)
  info+='<div class="receiptGoal">'+(won?'★ ':'')+label+' · '+(job.stat==='gentle'&&won?'Fatto':value)+'</div>'
  if(result?.credit&&(s.seen&bit(1)))info+='<p class="center">Forno −'+money(result.credit)+' · Restano '+money(due(s))+'</p>'
  else if(!won&&job.j===3&&!result?.advanced&&job.i===s.chapters)info+='<p class="center">Riprova o fai il terzo turno per proseguire.</p>'
  if(result?.district?.bike)info+='<p class="center">Nuovo scooter · '+result.district.bike.name+'</p>'
  else if(result?.district?.earned)info+='<p class="center">Quartiere · +'+result.district.earned+' ★</p>'
  if(result?.advanced&&flag)info+='<p class="center">Nuova bandiera · '+flag[0]+'</p>'
 }
 const next=!ok||job.local&&!result?.won?main('restart','Riprova','restart'):job.local?main('customers','Clienti fissi','crowd'):job.own?main('bake','Nuovo turno'):
  result?.advanced?main('continueStory',s.chapters===CHAPTERS?'Dal meccanico':'Prossimo capitolo'):
  main('toStory','Torna ai turni','film')
 return '<div class="shiftSummary">'+info+'</div><div class="shiftBill">'+account+'<div class="ledger"><span>Questo turno</span><b>'+(net>0?'+':'')+euro(net)+'</b></div>'+
  '<div class="ledger wallet"><span>Saldo</span><b>'+euro(cfg.bank)+'</b></div></div>'+
  end(job.local&&!result?.won?action('customers','Clienti fissi','crowd'):
   job.own||!ok?action('toStory','Storia','film'):action('restart','Riprova','restart'))+
  end(next)
}
