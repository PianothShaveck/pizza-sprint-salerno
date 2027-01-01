import {dialogo,passaparola} from './incontri.js'

// Short encounters. A suggestion on the map is an occasional branch,
// never a mandatory destination or a replacement for the player's route.
const choices={
 caffe:['Il terzo caffè è tuo. Come lo prendi?','Amaro','Macchiato','Bravo. I dolci li prendiamo noi.','Col latte freddo, che vai di fretta!'],
 gelati:['È rimasta una pallina. Scegli tu!','Fragola','Pistacchio','Rossa come il naso del gelataio!','Verde come il semaforo. Vai!'],
 tela:['Di che colore gli faccio la maglia?','Granata','Azzurra','Adesso sì che può andare in curva.','Così si confonde col mare!'],
 aquilone:['Quanto filo gli diamo?','Tiralo giù','Più in alto','Mi è passato sopra il casco!','Papà, non mollare il rocchetto!'],
 limoni:['Questi ultimi due come li usiamo?','Granita','Limonata','Il ghiaccio lo triti tu, però!','Con la menta del mio balcone.'],
 alici:['Oggi le alici come le facciamo?','Fritte','In tortiera','Te le metto nel cuoppo, allora.','Prima il pangrattato, poi l’origano.'],
 stazione:['Tre minuti al treno. Ce la facciamo?','Correte!','Prima la pizza','Meno male che la valigia ha le ruote!','Il prossimo ha meno fermate, vero?'],
 traghetto:['Dov’è finito il biglietto?','Nella borsa','Sotto il cappello','Qui c’è solo la ricevuta del bar.','Eccolo! Per fortuna non tira vento.'],
 foto:['Ci fai una foto di gruppo?','In posa','Fate ciao!','Fermi così. Tocca la fotocamera!','Al tre! Tocca la fotocamera.'],
 bandiere:['Dove ci mettiamo allo stadio?','In curva','In tribuna','Allora la bandiera la reggi tu!','Nonno, così si vede anche il portiere!'],
 curva:['Diamo il via al coro?','Forza!','Salernitana!','SA-LER-NI-TA-NA!','Si sente fino a Fratte!']
}
// These lines can also play with motion reduced. They describe the
// current pavement or make plans, never direct the rider to a moving NPC.
const conversations={
 palleggi:[
  ['Fino a Santa Teresa ce la fai?','A piedi sì. Palleggiando, scordatelo.'],
  ['Dove ci vediamo dopo?','Al Nettuno, all’angolo con via Velia.'],
  ['Aspettiamo gli altri qui?','Hanno scritto che stanno ancora al Corso.']
 ],
 impasto:[
  ['La mia me la fai come l’altra volta?','Salernitana, un po’ più cotta. Lo so.'],
  ['Per mio fratello invece la napoletana.','Quella col bordo morbido? È già pronta.'],
  ['Questa va al tavolo fuori, la dividi?','In sei, che hanno preso pure i fritti.']
 ],
 foto:[
  ['Ci spostiamo verso la Carnale?','Aspetta, qui ci entra anche il mare.'],
  ['Dopo la foto dove andiamo?','Facciamo due passi fino alla Concordia.']
 ],
 stazione:[
  ['Passiamo da Romolo prima di partire?','Se prendi i dolci, la valigia la porto io.'],
  ['Ci vediamo al Bar Rosa, sul Corso.','Arrivo a piedi. Inizio dalla stazione.']
 ],
 scopa:[
  ['Tocca a te dare le carte.','L’ultima mano, poi ho il bus al Verdi.'],
  ['Li vedi quelli seduti a Santa Teresa?','La prossima mano la facciamo con loro.']
 ],
 curva:[
  ['Mio padre mi portava al Vestuti.','Io qui all’Arechi ci porto mia figlia.'],
  ['Dopo la partita come rientri?','Prendo la metro, scendo a Pastena.']
 ],
 alici:[
  ['Al mercato di Torrione vieni spesso?','Il sabato. Porto la spesa a mia madre.'],
  ['Queste me le pulisci tu?','Sì, intanto vai a prendere il pane.']
 ],
 bandiere:[
  ['Nonno, da che parte si entra?','Vieni, segui quello con il tamburo.'],
  ['Questa sciarpa era del tuo papà.','Nonno, c’è ancora scritto il suo nome.']
 ]
}
function chat(post,n){
 if(post.id==='caffe')return post.alternate?
  ['Ti aspetto al Marconi.','Sono già fuori, ti tengo il posto.']:
  ['Scendiamo al Nettuno per una brioche?','Sì, però col gelato. E due cucchiaini.']
 const lines=conversations[post.id]
 return lines?.[n%lines.length]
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
 // Don't skip a conversation when a map suggestion took its place.
 const suggested=next&&!next.alternate?Math.floor((visite+6)/10):0
 const local=chat(post,Math.floor(visite/2)-suggested)
 if(local&&(visite%2===1||stage.effects?.reduced&&['impasto','palleggi'].includes(id)))return {lines:local}
 // The painter, the kite, the ice cream and the photo have physical
 // reactions. Leave them available again to try the other outcome.
 const interactive=['tela','gelati','foto','aquilone','palleggi','impasto','scopa'].includes(id)
 if(interactive||(visite+post.nome.length)%3===0){
  if(id==='scopa')return scopa(random)
  if((id==='impasto'||id==='palleggi')&&!stage.effects?.reduced){
   return id==='impasto'?{timing:id,prompt:'Tocca al culmine del lancio',win:'Perfetta! Ora metti il pomodoro.'}:
    {timing:id,prompt:'Tocca quando il pallone arriva al piede',win:'Hai vinto tu. Brioche al Nettuno?'}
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
