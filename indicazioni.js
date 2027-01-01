// Fit a single line without pushing the next instruction over the road.
// Keep the full label on the map. Some streets have near namesakes.
const prefix=/^(Via|Viale|Piazza|Piazzale|Corso|Traversa|Lungomare|Vicolo|Largo|Salita|Vicololetto|Discesa|Piazzetta|Vialetto|Strada|Ponte|Rotonda|Rotatoria) (.+)$/i
const short={Viale:'V.le',Piazza:'P.za',Piazzale:'P.le',Corso:'C.so',Traversa:'Trav.',Lungomare:'L.mare',Vicolo:'V.co',Piazzetta:'P.tta',Largo:'L.go',Ponte:'P.te'}
const distinguish={
 'Giovanni De Falco':'Gio. De Falco','Gaetano De Falco':'Ga. De Falco',
 'Alfredo Capone':'Al. Capone','Arturo Capone':'Ar. Capone',
 'Mario Avallone':'Mar. Avallone','Matteo Avallone':'Mat. Avallone',
 'Giuseppe Centola':'Giu. Centola','Giovanni Centola':'Gio. Centola',
 'Cupa Calenda':'Cupa Calenda','Costanzella Calenda':'Cos. Calenda',
 'Adalgiso Amendola':'Ad. Amendola','Aniello Amendola':'An. Amendola',
 'Amendola Giovanni Battista':'G.B. Amendola'
}
function compact(full){
 return full.replace('Autostrada A2 dir Diramazione Napoli','A2 dir Napoli')
  .replace('Autostrada del Mediterraneo','A2 Mediterraneo').replace('Autostrada A3 Napoli-Salerno','A3 Napoli')
  .replace('Tangenziale di Salerno','Tangenziale').replace('Diramazione Napoli','Dir. Napoli')
  .replace(/^Strada (Statale|Provinciale) (\d+)(.*)$/,(_,k,n,rest)=>
   (k==='Statale'?'SS':'SP')+' '+n+(/Raccordo/.test(rest)?' racc.':/Fuorni/.test(rest)?' Fuorni':''))
  .replace(' (accesso anche con Telepass)','').replace('"Porta del Mare"','Porta del Mare')
  .replace(' (Corsia Preferenziale)',' bus').replace('Corsia Preferenziale Bus','Corsia bus')
  .replace('Inversione di Marcia','Inversione').replace('Cimitero di Salerno','Cimitero')
  .replace('MetroPark Viale Unità d\'Italia','MetroPark').replace('Località ','Loc. ')
  .replace(/^Parcheggio Piazza /,'P P.za ').replace('Salerno Retail Park','Retail Park')
  .replace('Sottopasso Diego Cacciatore','Sott. Cacciatore').replace('Condominio ','Cond. ')
  .replace('Rampa Dei Longobardi','Longobardi').replace('delle Vittime dell\'Alluvione','Vittime Alluvione')
  .replace('Panoramica per Sala Abbagnano','Sala Abbagnano').replace('120 Traversa Migliaro','Trav. Migliaro')
  .replace('De Marinis Orientale','De Marinis Est').replace(/^Via fra /,'Via ').replace(/^Parcheggio (?:Sotteraneo )?/,'P ').replace('Centro Commerciale ','C.C. ')
}
export function streetLabel(full,fits){
 if(fits(full))return full
 const text=compact(full)
 if(text!==full&&fits(text))return text
 const match=prefix.exec(text)
 if(!match)return text
 const type=match[1][0].toUpperCase()+match[1].slice(1),kind=short[type]||type
 const name=match[2].replace(/^Monsignor Gregorio Maria Grasso$/,'Mons. Grasso')
  .replace(/\bSan(?:ta|to)? /g,'S. ').replace(/\bSant[’']/g,'S. ')
  .replace(/^(?:Gen\.|Generale|Ten\. Col\.) /,'')
 const initial=distinguish[name]||name.replace(/^(?!(?:De|Del|Della|Di|Delle|Degli|Dei|Da|La|Le|Lo|San) )([A-ZÀ-Ú])[A-Za-zà-ú]+ /,'$1. ')
 const two=initial.replace(/^([A-ZÀ-Ú]\. )([A-ZÀ-Ú])[a-zà-ú]{2,} /,'$1$2. ')
 const last=two.replace(/^(?:[A-ZÀ-Ú]\. |Mons\. )+/,'')
 const options=[kind+' '+name,kind+' '+initial,kind+' '+two]
 if(/^(Luigi Settembrini|Ippolito di Pastina)$/.test(name))options.push(kind+' '+last)
 const core=last.replace(/^(?:da|di|della|del|per) /,'')
 options.push(name,initial,two,core)
 return options.find(fits)||core
}

// Get the budget once per layout. Reading the DOM while the speedometer
// changes would otherwise cause forced layouts on every animation frame.
export function roadSign(nav,element){
 const pen=document.createElement('canvas').getContext('2d')
 let width=0,mode,previous,label
 const reset=()=>{width=0}
 window.addEventListener('resize',reset)
 document.fonts?.ready.then(reset)
 return (full,free)=>{
  if(!width||mode!==free){
   const box=getComputedStyle(nav),font=getComputedStyle(element)
   const pad=parseFloat(box.paddingLeft)+parseFloat(box.paddingRight)+parseFloat(box.columnGap)
   const border=parseFloat(box.borderLeftWidth)+parseFloat(box.borderRightWidth)
   const arrow=parseFloat(getComputedStyle(nav.querySelector('svg')).width)
   width=Math.min(parseFloat(font.maxWidth)||190,parseFloat(box.maxWidth)-pad-border-arrow)-2
   pen.font=font.fontWeight+' '+font.fontSize+' '+font.fontFamily
   previous=null;mode=free
  }
  if(full!==previous){
   previous=full
   label=streetLabel(full,text=>pen.measureText(text).width<=width)
   element.title=full===label?'':full
  }
  return label
 }
}
