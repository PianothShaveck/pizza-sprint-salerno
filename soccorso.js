// Un solo intervento facoltativo per turno. L'ambulanza non entra nelle
// liste del traffico, non genera collisioni e non consuma numeri casuali.
const {abs,min,max,cos,sin,hypot,atan2}=Math
const eligible=r=>r.intro===false&&!r.daily&&!r.free&&!r.bundle&&!r.cup&&!r.noSirens
export function resetSoccorso(r,coppa=false){
 r.ambulanza=null
 r.prossimoSoccorso=!coppa&&eligible(r)?44:Infinity
}

// Tratto orientato in metri dalla posizione iniziale del fattorino.
// Conservare anche la strada vera dietro al motorino e fermarsi prima
// delle svolte, delle strettoie e delle linee d'arresto dei semafori.
function corridor(r){
 const base=r.e,road=[]
 if(r.route[0]!==base)return null
 let start=-r.s,e=base
 while(start> -27){
  let link,score=.985
  for(const prev of e.a.inc){
   const dot=cos(prev.dir-e.dir)
   if(prev.w>=6.4&&dot>score){link=prev;score=dot}
  }
  if(!link||road.length>=16||r.net.lights?.approach?.has(link))return null
  e=link;start-=e.l
  road.unshift({e,start})
 }
 let end=-r.s,prev=base
 for(const link of r.route){
  if(link.w<6.4||cos(link.dir-prev.dir)<.985||cos(link.dir-base.dir)<.92)break
  const light=r.net.lights?.approach?.get(link)
  road.push({e:link,start:end})
  if(light){end+=min(link.l,light.s-20);break}
  end+=link.l;prev=link
  if(end>=135)break
 }
 if(end<100)return null
 return {road,end:min(end,140)}
}

// Lasciare liberi sia la corsia di sorpasso sia il lato indicato a chi
// guida. Includere il traffico in senso opposto in avvicinamento.
function occupied(road,list){
 for(const o of list){
  if(o.kind==='turbo'||o.kind==='bonus')continue
  for(const part of road){
   const {e,start}=part,x=o.x-e.a.x,z=o.z-e.a.z
   const s=x*e.dx+z*e.dz
   if(s< -4||s>e.l+4||abs(z*e.dx-x*e.dz)>e.w*.5+.9)continue
   const closing=o.speed?max(0,-o.speed*cos(o.dir-e.dir)):0
   if(start+s>=-30&&start+s<88+3*closing)return true
  }
 }
 return false
}

function point(road,m,p){
 for(const {e,start} of road){
  const s=m-start
  if(s>e.l)continue
  p.x=e.a.x+s*e.dx;p.z=e.a.z+s*e.dz
  return
 }
}

// La corda fra i due estremi del furgone raccorda i piccoli cambi
// di direzione di OSM senza far scattare la carrozzeria al nodo.
function pose(q){
 const {nose,tail}=q
 point(q.road,q.m+2.45,nose)
 point(q.road,q.m-2.45,tail)
 const dx=nose.x-tail.x,dz=nose.z-tail.z,scale=q.offset/hypot(dx,dz)
 q.dir=atan2(dx,-dz)
 q.x=(nose.x+tail.x)*.5-dz*scale
 q.z=(nose.z+tail.z)*.5+dx*scale
}
const lane=r=>(r.z-r.e.a.z)*r.e.dx-(r.x-r.e.a.x)*r.e.dz

function request(r){
 r.prossimoSoccorso=r.odometer+13
 if(!eligible(r)||r.road?.chase||r.duo?.alt||r.line?.next||r.wrong||r.light||r.hint||r.cool||r.boost||
    r.e.w<6.4||r.v<7||r.v>25||r.range<130||r.left<130||
    cos(r.heading-r.e.dir)<.98||abs(r.steer)>.2)return
 const offer=r.sideOrder
 if(offer&&!offer.missed&&!offer.mark.hit&&
    Math.hypot(r.x-offer.mark.x,r.z-offer.mark.z)<175)return
 const path=corridor(r)
 if(!path||occupied(path.road,r.cars)||occupied(path.road,r.events))return
 const initial=lane(r),side=r.e.r[2]&&initial<-.2?-1:1
 const q={...path,nose:{},tail:{},initial,side,offset:-side*1.52,m:-22,
  v:min(31,r.v+9),gap:22,age:0,alpha:0,phase:'arrivo',held:0,braked:0}
 pose(q)
 r.ambulanza=q;r.prossimoSoccorso=Infinity
 r.emit('sirena',{side,accostato:initial*side>=.6})
}

// Una vettura può ancora svoltare da una traversa dopo l'avviso. In
// quel caso rinunciare al sorpasso senza spostare né frenare il traffico.
function danger(q,list){
 const dx=sin(q.dir),dz=-cos(q.dir)
 for(const o of list){
  if(o.kind==='turbo'||o.kind==='bonus'||o.kind==='dosso')continue
  const x=o.x-q.x,z=o.z-q.z,m=x*dx+z*dz
  if(m< -7||m>35)continue
  const side=abs(z*dx-x*dz)
  if(abs(m)<6.8&&side<2.8)return 2
  if(m<0||side>10)continue
  const speed=o.speed||0,angle=(o.dir??q.dir)-q.dir
  // Le auto possono cambiare corsia senza cambiare orientamento.
  if(side<3.6+speed*abs(sin(angle))*.65&&m<7+(q.v-speed*cos(angle))*.65)return 1
 }
 return 0
}

export function soccorso(r,dt,brake){
 const q=r.ambulanza
 if(!q){
  if(r.odometer>=r.prossimoSoccorso)request(r)
  return
 }
 const part=q.road.find(p=>p.e===r.e)
 if(!part||!eligible(r)||r.range<20||r.finished||r.hold||r.encounter){
  r.ambulanza=null;return
 }
 const at=part.start+r.s,offset=lane(r)*q.side
 const gap=at-q.m,room=offset>=.6&&!r.scrape
 q.age+=dt
 const threat=max(danger(q,r.cars),danger(q,r.events))
 if(threat===2){r.ambulanza=null;return}
 if(threat||r.wrong||r.light||r.cool||r.range<40||r.hint?.m<35||
    q.end-q.m<22||q.age>6||gap>35||gap< -30)q.leaving=true
 q.alpha=q.leaving?max(0,q.alpha-dt/.48):min(1,q.alpha+dt/.36)
 if(!q.alpha&&q.leaving){r.ambulanza=null;return}

 // Una sterzata verso il bordo o una frenata se si è già accostati.
 // Il passaggio può avvenire anche senza premio se la corsia è libera.
 if(r.steer*q.side>.1)q.steered=true
 if(brake)q.braked+=dt
 if(gap>0&&room&&(q.braked>=.1||q.steered&&offset-q.initial*q.side>.4))q.held+=dt
 // Se lo scooter era già di lato, lasciare il tempo di leggere l'avviso
 // e rallentare. Una risposta esplicita apre subito la corsia.
 if(!q.leaving&&q.phase==='arrivo'&&room&&gap<(q.held?15:9))q.phase='passaggio'
 if(q.phase==='passaggio'&&!room&&gap>5)q.phase='arrivo'
 const following=q.phase==='arrivo'
 const speed=following?min(31,max(0,r.v+(gap-7)*1.3)):min(34,max(19,r.v+10))
 q.v+=max(-dt*12,min(dt*6,speed-q.v))
 const next=q.m+q.v*dt
 q.m=following?max(q.m,min(next,at-5.8)):next
 q.gap=at-q.m
 if(q.m>=q.end-2.5||abs(q.gap)<4.4&&offset<.4){r.ambulanza=null;return}
 pose(q)
 if(!q.leaving&&q.phase==='passaggio'&&q.gap< -4.4){
  q.phase='via'
  if(q.held>=.28){
   const amount=r.stash(75)
   r.charge=min(1,r.charge+.35)
   r.emit('collect',{kind:'soccorso',amount,chain:r.chain})
  }
 }
}
