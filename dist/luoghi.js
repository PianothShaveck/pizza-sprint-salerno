export {postcard} from './cartoline.js';

// Coordinates in the game's local projection, metres east and south.
// The first pair locates the subject (monumenti.js, citta.js or OSM);
// the second is a riding viewpoint, never a pin inside the building.
const sights=[
 ['villa','Villa Comunale',-530,-948,-511.3,-885.6,17],
 ['municipio','Palazzo di Città',-333,-917.76,-338.4,-906.5,15],
 ['verdi','Teatro Verdi',-645.4,-977,-638.8,-1021,16],
 ['annunziata','SS. Annunziata',-511,-1036,-512.1,-1005.3,18],
 ['duomo','Duomo',-21.3,-1106.5,-22.4,-1098.7,14],
 ['castello','Castello di Arechi',-432.7,-1604.6,-394.6,-1557.4,18],
 ['crescent','Crescent',-580,-764.3,-568.2,-844.1,17],
 ['marittima','Stazione Marittima',-676.4,-484.6,-648.4,-475.4,19],
 ['embarcadero','Embarcadero',-5,-784,14.6,-827.5,17],
 ['caduti','Ai caduti del mare',705,-507,718.8,-527.8,16],
 ['carnale','Forte La Carnale',1701.1,-139.2,1653.3,-88.3,20],
 ['pastena','Pastena',2774.7,713.7,2774.7,713.7,18],
 ['manzo','Casa Manzo',2576.2,-1269.8,2576.2,-1269.8,19],
 ['stadio','Stadio Arechi',5374.8,2718,5257.5,2799.9,22]
];

export function createPlaces(net){
 return sights.map(([id,name,x,z,u,v,radius])=>{
  const node=net.near([u,v]);
  // The short access road at the castle has no mapped street name.
  const street=node.out.find(e=>e.r[0])?.r[0]||(id==='castello'?'Accesso da Via Croce':'Salerno');
  return {id,name,street,x:node.x,z:node.z,node,radius,landmark:{x,z}}
 })
}

export function nearestPlace(places,ride,found={}){
 let best=null,limit=Infinity;
 for(const p of places){
  if(found[p.id])continue;
  const d=(p.x-ride.x)**2+(p.z-ride.z)**2;
  if(d<limit){best=p;limit=d}
 }
 return best
}

// The caller commits the discovery. Pausing, turning on the spot, a new
// spawn, and stationary handoff animations cannot mint cards.
export function discover(places,ride,found={}){
 if(!ride.move||ride.finished||ride.encounter||ride.hold||!(ride.v>=.5&&ride.odometer-(ride.sinceWarp||0)>=18))return null;
 const p=nearestPlace(places,ride,found);
 return p&&(p.x-ride.x)**2+(p.z-ride.z)**2<=p.radius**2?p:null
}
