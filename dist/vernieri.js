// Street side of the covered railway. Local +u points down the avenue,
// +v towards Via Polito. Heights are reconstructed from the two roadbeds.
const a=Math.atan(.5),x=186.8,z=-1258.6
const cream=0xf5e4c9,trim=0xc39c7c,stone=0xb6aea1,brick=0xb16446,
 iron=0x465059,rust=0x914936,ivory=0xfffaeb,shadow=0x283744
export const vernieri={id:'vernieri',x,z,radius:290,draw:entrance}
export const stationWall=[159,-1270.7,174,-1263.2,193.5,-1253.5,196,-1258,161,-1275]

function entrance({b,frame}){
 const {box,xyz,panel,sign}=frame(x,z,a,18)
 function strip(u,y,U,Y,v,w,col){
  const k=w*.5/Math.hypot(U-u,Y-y),du=(Y-y)*k,dy=(u-U)*k
  b.quad(xyz(u-du,y-dy,v),xyz(U-du,Y-dy,v),xyz(U+du,Y+dy,v),xyz(u+du,y+dy,v),col)
 }
 // Travertine, three window bays under a shallow segmental arch.
 box(-.8,40,-.98,17.4,7.77,4.9,cream)
 box(-1,47.76,-1.03,18,.48,5.4,stone)
 box(-1,47.57,1.52,17.5,.15,.25,trim)
 for(const h of [43.12,44.08,45.04])panel(-.8,h,1.485,17.36,.055,brick)
 box(.3,43.04,1.55,10.38,.14,.24,trim)
 for(let i=0;i<16;i++){
  const u=(i-8)*.65,U=u+.65,H=t=>45.92-.028*t*t
  b.quad(xyz(u+.3,43.17,1.5),xyz(U+.3,43.17,1.5),xyz(U+.3,H(U),1.5),xyz(u+.3,H(u),1.5),ivory)
  strip(u+.3,H(u),U+.3,H(U),1.54,.136,stone)
 }
 for(const u of [-3.16,.3,3.76]){
  panel(u,43.19,1.525,3.15,1.94,shadow)
  for(let j=0;j<4;j++){
   const k=u-1.54+j*.77
   for(const side of [-1,1])for(let row=0;row<2;row++)
    strip(k,43.66+row*.94-side*.46,k+.77,43.66+row*.94+side*.46,1.562,.036,stone)
  }
  for(const h of [43.2,44.13,45.08])panel(u,h,1.58,3.13,.052,trim)
  for(const k of [-.77,0,.77])panel(u+k,43.2,1.58,.04,1.92,stone)
 }
 box(.25,46,1.56,10.3,1,.21,stone)
 sign(.25,46.04,1.675,10.19,.92,0,c=>{
  c.fillStyle='#efe8d6';c.fillRect(0,0,512,128)
  c.font='bold 61px Arial';c.textAlign='center'
  c.fillStyle='#193c87';c.fillText('Stazione Duomo Via Vernieri',246,90,472)
  c.fillStyle='#218571';c.fillRect(487,32,14,65)
  c.fillStyle='#bd3529';c.fillRect(490,55,18,17)
 })
 for(const u of [-4,0,4])box(u,47.26,1.91,.09,.08,.92,iron)
 for(const [u,w] of [[-7.35,3.3],[6.76,1.7]]){
  panel(u,41.5,1.52,w,3.6,shadow)
  panel(u,45.12,1.53,w,.48,0xf5c951)
  panel(u,45.24,1.54,w*.74,.08,iron)
  for(const side of [-1,1])box(u+side*w*.5,41.7,1.54,.14,3.4,.15,stone)
  box(u,44.89,1.61,w*.66,.07,.07,ivory)
 }
 // Lift tower and the two flights of stairs to the red steel walkway.
 box(-14,40,-.87,3.7,9.82,5.1,brick)
 panel(-14,42.57,1.695,3.19,6.97,ivory)
 panel(-14,42.72,1.71,2.88,6.64,0x82a8ac)
 for(let j=0;j<10;j++)panel(-14,42.7+j*.72,1.73,2.92,.066,rust)
 for(const u of [-14.48,-13.52])panel(u,42.7,1.74,.073,6.65,rust)
 for(let i=0;i<12;i++)box(-10.83,41.6,3.97-i*.31,2.58,.89+i*.178,.32,cream)
 box(-10.83,44.42,-.8,2.58,.09,2,stone)
 for(let i=0;i<18;i++)box(-16.15-i*.31,44.14+i*.2,-.54,.33,.41,2.4,rust)
 for(let j=0;j<5;j++)strip(-15.9,44.5+.24*j,-21.55,48.15+.24*j,.69,.072,rust)
 box(-23.1,47.84,-1,3.3,.44,4.3,stone)
 for(const u of [-24.3,-22])box(u,41,-.5,.38,7.1,.38,stone)
 box(-10.2,47.94,.97,12,.32,2.24,rust)
 for(let i=0;i<5;i++)box(-10.2,48.26+i*.24,2.06,12,.055,.07,rust)
 for(let i=0;i<=6;i++)box(-16.15+i*2,48.24,2.06,.08,1.1,.08,iron)
 for(const u of [-15,-13]){
  const [X,,Z]=xyz(u,0,.52)
  b.ball(X,50.09,Z,.29,.29,.29,ivory)
 }
 // Pavement, bollards and parapet across the station roof.
 box(-2.9,41.45,2.17,20.72,.89,1.64,0xdac6af)
 for(const u of [-4.25,-2.61,1.7,3.34]){
  for(const k of [-.71,.71])box(u+k,42.31,2.84,.069,.93,.069,iron)
  box(u,43.21,2.84,1.47,.07,.07,iron)
 }
 for(let j=0;j<=42;j++)box(-4+j*.28,48.24,1.27,.05,1.07,.06,iron)
 for(const h of [48.3,49.29])box(1.9,h,1.27,11.9,.09,.1,iron)
}
