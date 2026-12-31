import {zones} from './corsa.js'
import {prove,obiettivo} from './coppa.js'
import {clock} from './sfida.js'
import {cupCount,hasPass,champion,admission,cupTotal} from './tessera.js'
import {icon,euro} from './ui.js'

export function entry(cfg){
 if(!zones.some((_,i)=>cfg.wins[i]))return ''
 return '<button class="row cup" data-act="cup">'+icon('trophy')+'<span>Coppa di Salerno</span><b>'+cupCount(cfg)+'/7</b>'+icon('right')+'</button>'
}
export function trophyShelf(cfg){
 const n=cupCount(cfg),total=cupTotal(cfg)
 return '<div class="shelf">'+icon('trophy')+'<span>'+n+'/7 · '+(n===7?'Livrea sbloccata':'Vinci la livrea del Golfo')+'</span><b>'+euro(cfg.bank)+'</b></div>'+
  (n===7?'<button class="row" data-act="livery">'+icon('trophy')+'<span>Livrea del Golfo</span>'+icon(cfg.livery?'on':'off')+'</button>':'')+
  (total?'<p class="center">Somma dei record · '+clock(total)+'</p>':
   '<p class="center">Vinci un turno nella zona per accedere.<br>Con due stelle entri gratis.</p>')+
  prove.map(({label},i)=>{
   const win=champion(cfg,i),joined=hasPass(cfg,i),open=cfg.wins[i]||joined
   return '<button data-act="event" data-id="'+i+'" class="row event '+(win?'gold':!open?'lock':'')+'">'+
    icon(win?'trophy':open?'play':'map')+'<span>'+zones[i][0]+'<small>'+label+'</small></span><b>'+
    (win?cfg.cupTimes[i]?clock(cfg.cupTimes[i]/10):'✓':joined?'Via':open?admission(cfg,i)?euro(admission(cfg,i)):'Gratis':'Turno')+'</b></button>'
  }).join('')
}

export function preview(cfg,i){
 const p=prove[i],paid=hasPass(cfg,i),cost=admission(cfg,i),ready=paid||cfg.bank>=cost
 return '<div class="eventTarget">'+icon('trophy')+'<strong>'+p.label+'</strong></div>'+
  '<p class="center">Completa anche le tre consegne.'+
  (p.maxi?'<br>Portapizze Maxi incluso.':p.sky==='dusk'?'<br>Al tramonto.':'')+'</p>'+
  (cfg.cupTimes[i]?'<div class="row">'+icon('clock')+'<span>Record</span><b>'+clock(cfg.cupTimes[i]/10)+'</b></div>':'')+
  '<div class="row">'+icon('box')+'<span>In cassa</span><b>'+euro(cfg.bank)+'</b></div>'+
  '<p class="center">'+(paid?'Iscrizione attiva':!cost?'Due stelle · Ingresso gratuito':ready?'Una sola iscrizione. Con due stelle entri gratis.':'Due stelle o altri '+euro(cost-cfg.bank)+' per entrare.')+'</p>'+
  '<div class="end"><button class="disc" data-act="shelf" aria-label="Coppa di Salerno">'+icon('left')+'</button>'+
  '<button class="primary" data-act="enroll" '+(ready?'':'disabled')+'>'+icon('play')+(paid||!cost?'Parti':'Iscriviti · 24 €')+'</button></div>'
}
export function award(cfg,r,first,improved){
 const p=prove[r.zone],n=obiettivo(r),win=r.done===3&&n===p.target
 return '<div class="eventTarget">'+icon('trophy')+'<strong>'+p.unit+' · '+n+'/'+p.target+'</strong></div>'+
  (win?'<p class="center">'+(improved?'Record · '+clock(r.seconds):clock(r.seconds)+' · Record '+clock(cfg.cupTimes[r.zone]/10))+'</p>':'')+
  '<p class="center">'+(win?first?cupCount(cfg)===7?'Livrea del Golfo sbloccata!':'Nuovo stemma · '+cupCount(cfg)+'/7':'Prova superata':p.label+' · 3 consegne')+'</p>'
}
