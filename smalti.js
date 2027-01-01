// Each slot is independent. Zero always means the factory finish of this
// model, including its original shadows, trim and case.
export const finishes=[
 ['Di serie'],
 ['Porcellana',0xfff6df,0xb7bac2,0xffffff],
 ['Grafite',0x2a364b,0x101a2d,0x627088],
 ['Corallo',0xf6473a,0x971f32,0xff8166],
 ['Granata',0x8e1239,0x500d2c,0xcb4263],
 ['Mandarino',0xff791c,0xb33e16,0xffac43],
 ['Limone',0xffce29,0xd58410,0xffec6a],
 ['Basilico',0x1e9062,0x115742,0x5cce82],
 ['Acquamarina',0x18cdbc,0x0f757c,0x85f3df],
 ['Tirreno',0x157bc8,0x153879,0x48cbf5],
 ['Iris',0x7652da,0x3e218c,0xb49bff],
 ['Peonia',0xf45c98,0xa52b68,0xffacca]
]
export const flags=[
 ['Nessuno',0],['Scacchi',0],['Italia',0],
 ['Golfo',3],['Granata',7],['Il forno',10]
]
export const parts=['Carena','Baule','Casco','Giacca','Bandiera']
export const flagReady=(cfg,id)=>!!flags[id]&&flags[id][1]<=(cfg.story?.chapters||0)
export function trimStyle(raw){
 return parts.map((_,i)=>{
  const n=raw?.[i]
  return Number.isInteger(n)&&n>=0&&n<(i===4?flags:finishes).length?n:0
 })
}
export const readStyles=raw=>Array.from({length:6},(_,i)=>trimStyle(raw?.[i]))
export function enamel(bike,style){
 const c=bike.colors.slice()
 if(!style)return c
 const [body,trunk,hat,coat]=style.map(i=>finishes[i])
 if(body?.length>1)c.splice(0,3,...body.slice(1))
 if(coat?.length>1)c.splice(3,3,coat[1],coat[3],coat[2])
 if(hat?.length>1)c.splice(6,2,hat[1],hat[2])
 if(trunk?.length>1)c.push(...trunk.slice(1))
 else c.push(...bike.colors.slice(0,3))
 return c
}
