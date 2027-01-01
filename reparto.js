import {projects,thresholds,costs,tests,medals,score,total,canFit,reserve} from './collaudi.js'
import {zones} from './corsa.js'
import {icon,euro} from './ui.js'
import {clock} from './sfida.js'
import {parts} from './carriera.js'

const weather=t=>t.sky==='rain'?'rain':t.sky==='dusk'?'moon':'sun'
const stamp=n=>n===2?'◆◆':n===1?'◆◇':'◇◇'
const goal=t=>clock(t.gold).split(',')[0]

export function projectList(cfg,i,playable){
 const p=projects[i],level=cfg.pro[i],points=total(cfg,i),ready=cfg.tune[i]===3
 const tab=projects.map((q,id)=>`<button data-act="project" data-id="${id}" aria-pressed="${id===i}">
  ${icon(q.icon)}${['Motore','Freni','Gomme','Box'][id]}</button>`).join('')
 const meter=level===3?'Max':Math.min(points,thresholds[level])+'/'+thresholds[level]+' ◆'
 const learn=level===3?'':`<button data-act="fit" ${canFit(cfg,i)?'':'disabled'}>${icon(canFit(cfg,i)?'spanner':'lock')}${euro(costs[level])}</button>`
 const bonus=reserve(cfg)
 const completed=cfg.times.filter(Boolean).length
 const trophy=bonus===.5?'Tutti gli ori · riserva 50%':bonus?'Riserva 25% · 28 ori per il 50%':completed+'/28 prove · Al traguardo sblocchi il 25%'
 return `<div class="proTabs">${tab}</div>
  <div class="project">
   <div><strong>${p.name} ${level}/3</strong><b>${meter}</b>${learn}</div>
   <span>${level<3?'Liv. '+(level+1)+' · ':''}${p.effect(Math.min(level+1,3))}</span>
  </div>`+(!ready?`<p class="center">${parts[i][0]} al livello 3 per partire.</p>`:
    playable?'':'<p class="center">Torna al menu per partire.</p>')+
  tests.filter(t=>t.part===i).map(t=>{
   const n=medals(cfg,t)
   return `<button class="row course" data-act="testRoad" data-id="${t.id}" ${ready&&playable?'':'disabled'}>
    ${icon(weather(t))}<span>${zones[t.zone][0]}<small>${t.label}</small></span>
    <b class="grade${n}" aria-label="${n} punti su 2">${stamp(n)}</b>${icon('right')}</button>`
  }).join('')+`<p class="proBonus">${trophy}<br>Riserva sul primo turbo del turno.</p>`
}

export function previewTest(cfg,t){
 const time=cfg.times[t.id]
 return `<div class="eventTarget">${icon(weather(t))}<strong>${t.label}</strong></div>
  <p class="center">${t.help}</p>
  <div class="row course"><b class="grade1">◆</b><span>Obiettivo + 3 consegne</span></div>
  <div class="row course"><b class="grade2">◆◆</b><span>In più, finisci entro ${goal(t)}</span></div>
  <p class="center">${projects[t.part].name} · ${total(cfg,t.part)}/14 ◆${time?'<br>Record · '+clock(time/1000):''}</p>
  <div class="end"><button class="disc" data-act="tests" aria-label="Collaudi">${icon('left')}</button>
   <button class="primary" data-act="runTest">${icon('play')}Parti</button></div>`
}
export function testReport(cfg,r,grade){
 const t=r.exam,n=total(cfg,t.part),level=cfg.pro[t.part]
 const tip=grade?grade===2?'◆◆ Oro':'◆ Oro entro '+goal(t):t.label+' · '+score(r)+'/'+t.target
 const progress=level===3?'Max':Math.min(n,thresholds[level])+'/'+thresholds[level]+' ◆'
 return `<div class="achievement">${clock(r.seconds)} · ${tip}</div>
  <div class="starTip">${projects[t.part].name} · ${progress}${canFit(cfg,t.part)?' · Monta ora':''}</div>`
}
