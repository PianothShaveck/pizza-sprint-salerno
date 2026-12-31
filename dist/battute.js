import {dialogo,passaparola} from './incontri.js'

// Short encounters. A suggestion on the map is an occasional branch,
// never a mandatory destination or a replacement for the player's route.
const choices={
 caffe:['Il terzo caffè è tuo. Come lo prendi?','Amaro','Macchiato','Bravo. I dolci li prendiamo noi.','Col latte freddo, che vai di fretta!'],
 gelati:['È rimasta una pallina. Scegli tu!','Fragola','Pistacchio','Rossa come il naso del gelataio!','Verde come il semaforo. Vai!'],
 tela:['Di che colore gli faccio la maglia?','Granata','Azzurra','Adesso sì che può andare in curva.','Così si confonde col mare!'],
 aquilone:['Quanto filo gli diamo?','Tiralo giù','Più in alto','Ci è passato sopra il casco!','Papà, da qui si vede pure Amalfi!'],
 limoni:['Questi ultimi due come li usiamo?','Granita','Limonata','Il ghiaccio lo triti tu, però!','Con la menta del mio balcone.'],
 alici:['Oggi le alici come le facciamo?','Fritte','In tortiera','Te le metto nel cuoppo, allora.','Prima il pangrattato, poi l’origano.'],
 stazione:['Tre minuti al treno. Ce la facciamo?','Correte!','Prima la pizza','Meno male che la valigia ha le ruote!','Il prossimo ha meno fermate, vero?'],
 traghetto:['Dov’è finito il biglietto?','Nella borsa','Sotto il cappello','Qui c’è solo la ricevuta del bar.','Eccolo! Per fortuna non tira vento.'],
 foto:['Ci fai una foto di gruppo?','In posa','Fate ciao!','Fermi così. Tocca la fotocamera!','Al tre! Tocca la fotocamera.'],
 bandiere:['Dove ci mettiamo allo stadio?','In curva','In tribuna','Allora la bandiera la reggi tu!','Nonno, così si vede anche il portiere!'],
 curva:['Diamo il via al coro?','Forza!','Salerno!','SA-LER-NO!','Si sente fino a Fratte!']
}
function scopa(random){
 const hand=5+Math.floor(random()*3),a=1+Math.floor(random()*2),b=hand-a
 const c=hand+1+Math.floor(random()*2)
 const right=random()<.5?0:1
 const pairs=[a+' + '+b,a+' + '+c]
 if(right)pairs.reverse()
 const win='Presa! Ora prova a rubarmi il settebello.'
 const miss='Ti servivano '+a+' e '+b+'. Rivincita?'
 return {correct:right,choices:['Hai un '+hand+'. Quali carte prendi?',...pairs,...(right?[miss,win]:[win,miss])]}
}
export function encounter(post,visite,stage,random=Math.random){
 const {id}=post
 const next=passaparola(post)
 if(visite%5===3&&next&&!next.alternate)return {lines:dialogo(post,{visite:2}),next}
 // The painter, the kite, the ice cream and the photo have physical
 // reactions. Leave them available again to try the other outcome.
 const interactive=['tela','gelati','foto','aquilone','palleggi','impasto','scopa'].includes(id)
 if(interactive||(visite+post.nome.length)%3===0){
  if(id==='scopa')return scopa(random)
  if((id==='impasto'||id==='palleggi')&&!stage.effects?.reduced){
   return {timing:id,prompt:id==='impasto'?'Tocca al culmine del lancio':'Tocca quando il pallone arriva al piede'}
  }
  if(choices[id])return {choices:choices[id]}
 }
 const pioggia=stage.r.wet,sera=stage.dusk
 const voice=(pioggia||sera)&&visite%2===0?0:[0,1,3,1,0,3][visite%6]
 return {lines:dialogo(post,{visite:voice,pioggia,sera})}
}

// The animation sets the target time on the same frame as the mesh.
// Count each kick or toss once, even when two fingers tap together.
export function attempt(game,frame){
 if(!frame||game.last===frame.beat)return
 game.last=frame.beat
 const hit=Math.abs(frame.error)<=.205
 game.score=hit?(game.score||0)+1:0
 return hit?'Preso!':frame.error<0?'Troppo presto':'Troppo tardi'
}
