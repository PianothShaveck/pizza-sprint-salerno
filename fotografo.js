import {Raycaster,Vector3} from './three.module.js'

// Le prime coordinate sono sul grafo stradale. Le ultime individuano
// un dettaglio della mesh di monumenti.js, rispetto alla sua origine.
export const SCATTI=[
 ['marittima','Stazione Marittima','Dal molo, cerca la conchiglia bianca',-678.3,-575.2,15,-4.8,9,-40],
 ['crescent','Crescent','Da via Alvarez, segui la curva dei balconi',-449.7,-850.4,18,76.9,16.3,-50.1],
 ['municipio','Palazzo di Città','Dal lungomare, incornicia gli archi centrali',-338.4,-906.5,17,0,3.1,0,'Portico del Municipio'],
 ['caduti','Ai caduti del mare','Avvicina la prua di pietra con lo zoom',726.8,-522.374,14,.45,2.9,-.75],
 ['carnale','Forte La Carnale','Da via Scillato, cerca la torre più alta',1771.1,-160,15,6,19,-7.2],
 ['stadio','Stadio Arechi','Dal piazzale, centra la tribuna granata',5257.5,2799.9,25,-60,12,42]
].map(([id,nome,indizio,x,z,raggio,dx,h,dz,modello=nome])=>({id,nome,indizio,x,z,raggio,dx,h,dz,modello}))

export function vicino(r){
 if(!r?.free||r.finished)return null
 return SCATTI.find(p=>(p.x-r.x)**2+(p.z-r.z)**2<=p.raggio**2)??null
}

// Dopo il render, per l'anteprima ferma e alla pressione del pulsante.
// Il dettaglio deve stare nella parte centrale della foto e la prima
// superficie visibile su almeno due raggi deve appartenere al soggetto.
export function inquadratura(stage){
 const {r,scene,cam,city,lookMode}=stage
 const shot=vicino(r)
 if(!shot||lookMode?.post||shot.id==='caduti'&&!(lookMode?.zoom>=1.2))return null
 const subject=city.landmarks.find(m=>m.name===shot.modello)?.object
 if(!subject?.visible)return null
 const aim=new Vector3(shot.dx,shot.h,shot.dz).add(subject.position)
 const d=aim.distanceTo(cam.position)
 aim.project(cam)
 if(!(d>3&&d<155&&Math.abs(aim.x)<.58&&Math.abs(aim.y)<.69&&Math.abs(aim.z)<1))return null
 const surfaces=[]
 scene.traverseVisible(o=>{
  if(o.isMesh&&o.material?.visible!==false&&o.material?.depthWrite!==false&&o.material?.opacity!==0)
   surfaces.push(o)
 })
 const ray=new Raycaster()
 ray.far=d+8
 const step=Math.min(.09,(shot.id==='caduti'?.45:1.55)*cam.projectionMatrix.elements[0]/d)
 let hits=0
 for(const x of [aim.x,aim.x-step,aim.x+step]){
  ray.setFromCamera({x,y:aim.y},cam)
  const first=ray.intersectObjects(surfaces,false)[0]
  if(first?.object.parent===subject&&++hits===2)return shot
 }
 return null
}

// Bordo in maiolica con tessere a losanga. Lasciare intatta la fascia
// inferiore riservata alle attribuzioni della fotografia in sguardo.js.
export function cornice(ctx,scatto,completa=false){
 if(!scatto&&!completa)return
 const {width:w,height:h}=ctx.canvas
 const credit=Math.max(15,Math.round(Math.min(w,h)*.032)),bottom=h-2*credit
 const unit=Math.min(credit,w/14,bottom/6)
 if(unit<4)return
 const ivory='#fff4d8',ink='#14384c',glaze=completa?'#fbbd39':'#10afa9'
 const tile=unit*.86,edge=Math.max(3,Math.round(tile*.24))
 ctx.save()
 ctx.fillStyle=completa?glaze:ivory
 ctx.fillRect(0,0,w,edge);ctx.fillRect(0,bottom-edge,w,edge)
 ctx.fillRect(0,0,edge,bottom);ctx.fillRect(w-edge,0,edge,bottom)
 ctx.strokeStyle=glaze;ctx.lineWidth=Math.max(1,edge*.34)
 ctx.strokeRect(edge,edge,w-2*edge,bottom-2*edge)
 for(const x of [tile,w-tile])for(const y of [tile,bottom-tile]){
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4)
  for(const [color,scale] of [[ivory,1.35],[ink,1.1],[glaze,.82],[ivory,.42]]){
   const s=tile*scale
   ctx.fillStyle=color;ctx.fillRect(-s/2,-s/2,s,s)
  }
  ctx.restore()
 }
 const text=scatto?.nome||'Salerno'
 ctx.font='700 '+unit+'px Nun, sans-serif'
 const width=Math.min(w-6*unit,ctx.measureText(text).width+2*unit)
 // Un tassello d'oro per ognuno dei sei scorci, anche sulle foto libere.
 if(completa){
  const space=(w-width)/2-tile*2.15,s=Math.min(unit*.5,space/5)
  for(const side of [-1,1])for(let i=0;i<3;i++){
   const x=w/2+side*(width/2+space*(i+.5)/3)
   ctx.save();ctx.translate(x,edge+.88*unit);ctx.rotate(Math.PI/4)
   ctx.fillStyle=ink;ctx.fillRect(-s*.7,-s*.7,s*1.4,s*1.4)
   ctx.fillStyle=glaze;ctx.fillRect(-s/2,-s/2,s,s)
   ctx.restore()
  }
 }
 ctx.fillStyle=ink;ctx.fillRect((w-width)/2,edge,width,unit*1.72)
 ctx.fillStyle=glaze;ctx.fillRect((w-width)/2,edge+unit*1.72,width,edge*.6)
 ctx.fillStyle=ivory;ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillText(text,w/2,edge+.88*unit,width-unit)
 ctx.restore()
}
