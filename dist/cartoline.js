// Original cut-paper views of Salerno. Coordinates are local to the
// 344 × 184 print. No external images, document IDs, filters or scripts.
const sand='#ffdf99',paper='#fff5d9',cream='#fff0bb',ink='#103556',coral='#e4503b',
      teal='#07797f',blue='#116da0',leaf='#178365',pine='#124d50',gold='#ffc249';
const path=(fill,d)=>`<path fill="${fill}" d="${d}"/>`;
const line=(c,w,d)=>`<path fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" d="${d}"/>`;
const box=(c,x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const dot=(c,x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const at=(x,y,s,art)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const arch=(c,x,y,w,h)=>path(c,`M${x} ${y+h}v${w/2-h}a${w/2} ${w/2} 0 0 1 ${w} 0v${h-w/2}z`);
const birds=(x,y,s=1)=>at(x,y,s,line(ink,2.4,'M0 5Q8 3 12 9Q14 2 22 0M25 14Q30 12 33 16Q35 11 41 10'));
const cloud=(x,y,s=1)=>at(x,y,s,path(paper,'M0 0Q4-8 17-6Q25-20 39-12Q50-27 67-10Q88-10 91 0Z'));
const sky=(c,x,y,r=26,sun=cream)=>box(c,0,0,344,184)+dot(sun,x,y,r);
const hills=()=>path('#679ca8','M0 89L40 63L64 73L89 54L129 76L152 69L185 91L218 83L246 61L258 66L308 35L344 51V159H0Z')+
 path('#366889','M0 110L37 91L53 95L110 77L136 99L170 105L194 95L219 96L249 82L287 71L306 73L344 51V155H0Z');
const sea=(y,c=blue)=>box(c,0,y,344,185-y)+at(0,y,1,
 path('#51c6c1','M0 4H81L63 9H0ZM156 8H319L304 12H171ZM30 21H151L126 26H20ZM198 35H344V43H267ZM0 56H93L47 63H0Z')+
 line(paper,2,'M99 6h37M273 17h25M30 14h18M144 32h41M95 46h24M16 40h8M303 50h32M258 24h9'));
const sail=(x,y,s=1)=>at(x,y,s,path(cream,'M0-51V-10H-25ZM4-40V-10H18Z')+
 path(coral,'M4-40L9-30H4ZM-27-7H24L17 0H-21Z')+path(ink,'M-23-3H20L17 1H-19Z')+line(paper,2,'M-29 5H8'));
const palm=(x,y,s=1)=>at(x,y,s,
 path('#945140','M-5 0Q5-55-1-96Q13-55 5 0Z')+
 path(pine,'M0-94Q-30-127-51-85Q-34-98-28-97L-32-90Q-15-99-6-94Q-40-91-30-54L-20-72V-65Q-9-86 0-88Q20-83 25-53L29-65L33-57Q37-87 5-95Q25-100 47-80Q34-117 0-94Z')+
 path(leaf,'M0-93Q-5-124-38-119L-22-110L-31-109Q-4-103 0-93Q14-118 42-109Q16-138 0-104Q0-126-14-135Z'));
const umbrella=(x,y,s=1)=>at(x,y,s,
 path('#8f5a37','M-4 0L-1-36L-16-47L1-40L18-48L4-36L5 0Z')+
 path(pine,'M-36-44Q-49-58-27-64Q-22-77-4-74Q10-82 24-69Q45-67 42-52Q36-39 4-44Q-17-37-36-44')+
 path(leaf,'M-41-53Q-46-62-27-64Q-22-77-4-74Q10-82 24-69Q38-68 42-58L20-59L17-52H-13L-20-56Z'));
const flowers=(x,y,s=1)=>at(x,y,s,path(pine,'M-9 5Q-11-18 9-14Q18-38 39-17Q59-25 64 5Z')+
 path(leaf,'M-1 0Q-3-19 10-13Q19-32 31-20Q52-21 52-6L28-9L20-1Z')+
 dot('#ff8360',9,-13,4)+dot(coral,18,-20,5)+dot(coral,36,-9,4)+dot(gold,29,-17,3)+dot('#ff8360',49,-15,4));

const arcade=(x,y,n,pitch,h,c)=>at(x,y,1,repeat(n,i=>arch(c,pitch*i,0,pitch-6,h)));
const cross=(x,y,s=1)=>at(x,y,s,line(ink,2.4,'M0-12V1M-4-7H4'));
const parapet=(x,y,n,s=1)=>at(x,y,s,box(sand,0,0,n*11,5)+
 repeat(n,i=>box(sand,i*11,-5,7,5)+box('#77413c',i*11+3,9,2,6)));
const brolly=(x,y,s=1,c=coral)=>at(x,y,s,
 line(ink,2.5,'M0 0V-49')+path(paper,'M-27-33Q0-60 27-33Z')+
 path(c,'M-27-33Q-16-45 0-47Q-11-40-13-33ZM-4-33L0-47Q5-42 9-33ZM15-33Q11-42 0-47Q15-45 27-33Z'));
const scenes={
 villa:()=>sky('#7fdad2',219,38,27)+cloud(83,42,.86)+birds(178,29,.7)+hills()+
  path(leaf,'M0 83L47 76L87 97L124 87L169 102L254 82L344 99V185H0Z')+
  umbrella(71,139,1.43)+umbrella(280,122,1.05)+palm(241,127,.77)+palm(115,130,.65)+
  path(sand,'M157 109H188Q189 125 205 138Q228 155 313 184H42Q110 160 147 134Q157 126 157 109Z')+
  path('#d9985e','M164 125Q158 148 96 184H49Q143 150 164 125M206 146L246 159H223Z')+
  path(pine,'M0 84L27 108L58 102L78 118L109 115L142 128L0 169ZM344 86L290 106L263 100L245 114L206 128L344 155Z')+
  // The garden walkway recedes between a pair of fluted stone posts.
  repeat(2,i=>at(128+i*84,124,1,box('#cc8b59',-7,-39,14,39)+box(cream,-7,-39,9,39)+
   box(cream,-10,-43,20,5)+dot(sand,0,-49,7)+dot(paper,-2,-51,4)))+
  line(ink,4,'M86 142V121H122V142M90 140H119M94 133H118')+
  palm(308,172,1.31)+palm(22,164,1.16)+flowers(0,181,1.35)+flowers(64,163,.9)+flowers(247,181,1.6)+flowers(221,145,.7),
 municipio:()=>sky('#ed8d65',45,43,33)+cloud(189,25,.75)+birds(72,20,.75)+
  box('#c05e4a',0,75,344,109)+box('#efb36c',30,37,335,127)+
  repeat(10,i=>at(37+i*33,42,1,box(sand,0,0,22,34)+box('#885457',3,4,16,27)+box('#3b4763',7,8,12,23)))+
  box('#db8152',27,30,324,9)+box(paper,20,29,333,5)+box(cream,13,70,331,11)+box('#c87846',16,79,328,8)+
  box(sand,20,85,324,77)+arcade(24,88,9,36,72,'#b45d49')+arcade(29,93,9,36,67,ink)+
  repeat(9,i=>at(20+i*36,112,1,box(cream,-1,0,8,47)+box(paper,-4,-1,14,5)+box('#ca764c',-3,31,13,17)))+
  path('#9f5347','M0 158H344V184H0Z')+path(sand,'M0 161H344V171H0ZM14 175H344V184H-4Z')+
  repeat(3,i=>at(95+i*67,167,1,line(ink,3,'M0 0V-153')+dot(gold,0,-153,3)+
   path(['#971f42',paper,'#205c97'][i],'M1-149Q14-157 30-150T57-151V-116Q40-110 27-117T1-115Z')+
   (i===1?path(leaf,'M1-149Q10-154 20-153V-119Q10-121 1-115Z')+path(coral,'M38-147Q49-144 57-151V-116Q49-113 38-113Z'):
    i===2?repeat(8,j=>dot(gold,29+Math.round(10*Math.cos(j*Math.PI/4)),-132+Math.round(10*Math.sin(j*Math.PI/4)),1.6)):path(cream,'M14-135H41V-125H14Z'))))+
  palm(14,183,1.14)+flowers(275,185,1.2),
 verdi:()=>sky('#6abccc',273,35,25)+cloud(-5,38,.85)+cloud(164,27,.56)+birds(46,27,.86)+hills()+
  box('#e8a55e',0,146,344,38)+path('#c86947','M0 158H306L217 184H0Z')+
  path('#b8463b','M47 61L101 41H245L299 61Z')+box('#e97c53',48,60,248,99)+
  box('#b0493c',69,64,205,96)+box('#ffad65',85,53,174,108)+
  path(coral,'M79 53L172 27L265 53Z')+path(cream,'M75 55L172 32L269 55Z')+
  path('#ec8152','M102 51L172 36L242 51Z')+dot(sand,172,46,5)+
  box(paper,42,59,260,5)+box(cream,79,53,186,7)+box(cream,43,106,258,5)+
  repeat(5,i=>at(68+i*52,0,1,
   arch(cream,-13,68,26,34)+arch('#455369',-10,71,20,30)+
   line('#ffa460',2,'M0 75V99M-9 82H9')+box(paper,-16,98,32,5)+
   arch(cream,-17,115,34,44)+arch(ink,-13,118,26,41)+path('#824251','M-10 159V133H10V159H2V138H-2V159Z')))+
  repeat(4,i=>at(94+i*52,60,1,box(cream,-4,4,8,39)+box(paper,-7,4,14,5)+dot(coral,0,23,4)+box(cream,-5,51,10,49)))+
  path(cream,'M46 159H298L320 170H23Z')+line('#b66545',2,'M43 163H303M33 167H311')+
  umbrella(13,169,1.55)+umbrella(334,165,1.45)+flowers(1,186,1.07)+flowers(277,182,1.2),
 annunziata:()=>sky('#56b9cf',95,48,31,gold)+cloud(222,31,.85)+birds(135,25,.76)+
  path('#cc6949','M0 87L45 75L83 105L207 88L286 109L344 71V184H0Z')+
  box('#e7903d',93,51,45,127)+box(sand,92,55,33,124)+
  path('#ee9140','M89 51L104 41Q99 32 115 20Q131 35 126 41L140 51Z')+
  path(coral,'M92 51L106 40H126L139 51Z')+cross(115,22,.95)+
  arch('#8d483c',103,60,22,28)+arch(ink,108,63,17,25)+box(cream,88,50,53,5)+box(cream,88,86,53,6)+
  dot('#b75c43',115,109,15)+dot(paper,115,109,12)+line(ink,2.3,'M109 106L115 109L117 100')+box(paper,89,126,50,6)+
  box('#eb8a40',168,89,81,75)+arcade(173,96,4,19,21,'#934035')+
  path(teal,'M164 90Q164 56 209 39Q254 56 254 90Z')+
  // The multicolour tile bands narrow towards the lantern.
  repeat(4,j=>repeat(4+j*2,i=>{
   const w=[7,8,8,8][j],x=209+(i-(3+j*2)/2)*w;
   return at(x,55+j*9,1,path((i+j)%2?gold:cream,'M0-5L4 0L0 5L-4 0Z'))
  }))+
  line(sand,3,'M164 90H254M188 89Q188 57 209 39Q231 57 231 89')+
  box(cream,203,32,12,15)+path(teal,'M201 33L209 24L217 33Z')+cross(209,25,.75)+
  path('#bc4d39','M136 125L209 96L283 125V181H136Z')+
  path(sand,'M148 178V124L209 101L270 124V178Z')+
  path(cream,'M129 129L209 94L287 129L279 131L209 101L139 131Z')+
  repeat(4,i=>box(paper,151+i*34,127,7,52))+box(coral,143,126,132,5)+dot(cream,209,116,7)+
  arch(coral,189,136,40,44)+arch(ink,194,139,30,41)+
  path(cream,'M83 176H277L299 184H64Z')+palm(12,178,1.25)+flowers(259,184,1.45),
 duomo:()=>sky('#28547f',244,42,23)+dot('#28547f',253,34,21)+
  path('#877494','M0 100L44 77L75 94L143 68L195 99L225 89L272 104L326 79L344 83V184H0Z')+
  path('#e6a56c','M0 147L46 121L101 137L161 98L255 140L304 114L344 132V184H0Z')+
  repeat(9,i=>dot(sand,18+i*39,11+(i*29)%55,i%3+1))+
  box('#a4483c',109,54,69,117)+box('#ee9258',109,54,49,119)+
  repeat(3,i=>at(105,52+i*33,1,
   box(cream,0,0,76,4)+arch(paper,10,7,17,23)+arch(paper,28,7,17,23)+
   arch(ink,13,10,11,20)+arch(ink,31,10,11,20)+
   arch('#572e48',55,8,8,22)+arch('#572e48',65,7,7,22)))+
  path('#bf5941','M115 53V34Q143 6 171 34V53Z')+
  path('#fa9a52','M115 34Q140 6 171 34Z')+cross(143,22,.82)+
  repeat(6,i=>arch(i>3?'#71344a':ink,119+i*9,36,6,14))+box(cream,113,31,60,4)+box(cream,103,50,77,5)+
  path('#ffbd75','M0 149H182V126H344V184H0Z')+arcade(5,155,6,30,31,ink)+arcade(188,135,5,32,51,ink)+
  box(paper,176,125,168,5)+box(paper,0,146,182,5)+
  line('#182b4b',3,'M0 28Q45 57 106 64M179 65Q269 89 344 33')+
  repeat(4,i=>dot(gold,20+i*21,41+i*7,3))+repeat(6,i=>dot(gold,204+i*23,[71,74,73,69,62,54][i],3)),
 castello:()=>sky('#f99b67',78,48,38,cream)+cloud(203,32,1.05)+birds(38,23,1.2)+
  path('#c66b65','M0 102L25 90L53 94L104 78L141 91L163 65L235 92L270 75L303 83L344 65V164H0Z')+
  path('#615880','M0 126L83 101L152 114L234 85L258 95L307 90L344 102V184H0Z')+
  path('#874441','M46 137L82 81H113V66H182V43H220V62H240V76L276 87L292 131Z')+
  box('#d97849',148,40,52,58)+box('#b94e3d',199,40,16,56)+
  box(sand,146,37,70,6)+box('#eb9355',168,22,27,19)+box(cream,165,21,34,4)+
  arcade(171,28,3,9,7,'#6b3540')+arcade(153,51,4,12,16,ink)+
  box('#ec9e58',93,71,49,39)+parapet(93,71,5,.9)+
  path('#e78949','M116 81H206L265 105V140H116Z')+parapet(116,81,8)+
  path('#af523f','M204 81L269 99V138L204 128Z')+
  path(sand,'M204 81L270 99V104L204 86Z')+arch('#6b3540',170,96,18,33)+
  path('#f5b25c','M45 129L79 95H114V132ZM230 80H255V116H230Z')+
  parapet(79,95,3)+parapet(230,80,3,.78)+
  path('#563750','M0 161L28 136L57 129L85 116L108 120L137 104L183 126L211 116L275 132L305 120L344 135V184H0Z')+
  path(pine,'M0 157L73 145L107 123L145 135L174 155L231 117L253 129L286 110L344 144V184H0Z')+
  path(leaf,'M0 182L85 138L127 149L153 177L200 169L262 135L302 126L344 151V184H0Z')+
  path('#123654','M0 167L49 153L161 184H0ZM238 184L300 155L344 148V184Z')+
  umbrella(11,154,.91)+umbrella(320,148,.94),
 crescent:()=>sky('#44a8c0',245,36,26)+cloud(33,38,.85)+cloud(149,28,.53)+birds(109,15,.8)+
  path(ink,'M-9 10Q172 109 353 10V161Q172 112-9 161Z')+
  // Parallel balcony rails follow the same quadratic arc as the roof.
  repeat(7,i=>line(i===0?paper:cream,i===0?8:4,`M-8 ${12+i*18} Q172 ${113+i*1.3} 352 ${12+i*18}`))+
  repeat(19,i=>{
   const x=-8+20*i,k=(x-172)/180;
   const top=Math.round(63-51*k*k),feet=Math.round(132+23*k*k);
   return box(i%3===0?paper:'#9bced0',x-2,top,i%3===0?6:2,feet-top)
  })+
  path(sand,'M0 155Q172 106 344 155V184H0Z')+
  path('#deb06a','M78 184L172 130L137 184ZM201 179L237 141L228 184ZM0 167L114 139L0 179Z')+
  path(cream,'M23 154Q172 114 321 154L316 157Q172 118 28 157Z')+
  path('#bb724e','M72 159L154 155L124 143L169 152L174 137L180 152L231 144L194 156L276 159L193 163L228 179L179 166L172 184L166 166L118 178L154 163Z')+
  path(paper,'M74 159H174V138L180 156H274L174 160V184L167 163Z')+
  palm(17,177,.98)+palm(329,172,.91)+birds(277,9,.71),
 marittima:()=>sky('#f3b35e',274,49,33)+cloud(-10,36,1.2)+birds(154,31)+hills()+sea(120,'#0c728d')+
  path('#38657a','M12 128L277 119L344 133V147H16Z')+
  path(sand,'M4 123L285 116L344 129V139L11 134Z')+
  path('#cadcd4','M32 91L237 87L274 101L218 123L79 124Z')+
  path('#8eabb2','M43 99L99 112L207 110L218 123L79 124Z')+
  path(paper,'M25 79Q98 95 167 78T274 89L247 103Q174 99 131 111L52 104Z')+
  path(ink,'M20 74Q98 83 165 66T277 77L263 92Q193 82 130 102Q85 104 35 93Z')+
  path('#1399ab','M40 77L74 79L80 96L55 91ZM88 79L122 74L124 97L99 97ZM158 70L211 65L202 83L166 90ZM219 66L258 70L249 84L212 82Z')+
  path(cream,'M14 65C77 85 144 54 192 53Q248 57 284 72L275 80Q227 69 189 70C145 69 61 103 14 65Z')+
  path('#dae6dc','M14 65Q65 67 124 55Q209 36 284 72C222 53 187 53 130 66Q57 81 14 65Z')+
  path(paper,'M190 99L330 129L336 135L173 104Z')+path('#93aab6','M173 104L336 135L303 135L184 115Z')+
  line(paper,2,'M55 150H158M174 146H245M28 169H87')+sail(280,167,.89)+sail(96,164,.48),
 embarcadero:()=>sky('#f08a66',108,67,48,'#ffe475')+cloud(195,41,.84)+birds(264,28,.86)+
  path('#ad5f72','M0 82L42 73L89 93L124 86L194 103L249 80L296 87L344 65V126H0Z')+
  sea(104,'#1b7093')+
  path(gold,'M54 108H171L153 112H60ZM75 122H154L136 126H78ZM33 141H124L109 147H54Z')+
  repeat(8,i=>box(ink,43+i*37,124,7,24))+
  box(ink,33,125,287,8)+box(paper,28,120,295,8)+box('#297e9a',42,82,265,38)+
  repeat(11,i=>at(42+i*24,84,1,box(cream,0,0,3,37)+path('#8bc9c3','M4 0H19L8 16H4Z')))+
  box(blue,34,76,281,10)+box(paper,32,79,285,5)+repeat(6,i=>brolly(60+i*45,82,.89,blue))+
  path('#99483d','M153 121H198L271 184H59Z')+path('#e6a054','M158 121H195L256 184H76Z')+
  line('#ab563d',2,'M134 140H212M119 151H223M101 165H239M86 178H251')+
  line(ink,4,'M44 184L149 112V126M300 184L201 112V126M118 134V146M229 134V146M79 159V179M270 159V179')+
  line(paper,3,'M40 184L148 109M305 184L202 109'),
 caduti:()=>sky('#71cfcc',71,52,30)+cloud(186,34,.88)+birds(270,32,.93)+
  path('#689ba6','M0 64L54 75L89 67L172 94L235 76L263 81L297 67L344 71V131H0Z')+sea(88)+
  // Ferry and wake beyond the anchor memorial at Piazza della Concordia.
  at(247,102,.83,path(paper,'M0-15H77L85-4L77 0H10Z')+box(coral,15,-26,13,12)+box(paper,34,-23,34,8)+
   line(ink,3,'M3-12H73M38-19H61')+line(paper,2,'M-27 3H78M-5 8H48'))+
  sail(43,124,.81)+path('#d0935a','M0 148H344V184H0Z')+path(sand,'M0 143H344V164H0Z')+
  path('#a66447','M64 184L126 149L227 143L320 161L212 184Z')+
  path('#c5855b','M87 149L133 132H214L257 149V162L212 171H130L87 162Z')+
  path(paper,'M87 149L133 132H214L257 149L212 159H130Z')+
  path('#e6ab74','M128 149V74L170 30L217 76V147Z')+
  path(paper,'M128 149V74L170 30V154Z')+
  path(cream,'M170 30L198 85L217 76V147L170 154Z')+path('#e89351','M128 74L167 91L170 30Z')+
  path('#ffca7c','M143 84L170 43L201 84V147H143Z')+
  line(ink,6,'M171 86V134M155 97H187M143 117Q146 130 171 136Q196 130 199 117')+
  path(ink,'M135 121L142 108L153 119ZM190 119L200 108L207 121Z')+
  dot(ink,171,80,10)+dot(cream,171,80,5)+
  line(ink,3,'M-8 131Q40 172 82 145M265 146Q306 170 352 132')+
  repeat(4,i=>at([14,81,264,329][i],148,1,box(ink,-4,-9,8,24)+dot(pine,0,-10,6))),
 carnale:()=>sky('#8bcfdb',259,38,27,gold)+cloud(8,41,1.05)+birds(203,23,.9)+
  path('#779b8c','M0 90L68 65L111 85L139 107L194 95L249 103L303 83L344 78V154H0Z')+
  sea(120,teal)+
  path('#62454a','M0 82L58 65L161 81L216 107L241 106L264 141L226 151L89 149L0 144Z')+
  path('#9e6852','M0 101L73 76L192 103L227 142L185 153L145 135L63 150L0 126Z')+
  path('#d08a50','M16 125L35 64H176L218 97L226 131L174 111L88 124Z')+
  path(sand,'M19 113L33 60H133L127 97L100 112Z')+
  path(cream,'M32 58H166L173 65H31Z')+
  path('#a95e42','M132 62L171 65L189 114L124 103Z')+
  repeat(8,i=>box('#8d4a39',44+i*11,70,4,4))+
  box('#e59459',55,40,78,19)+box(cream,75,27,42,33)+box('#d07c47',117,27,17,34)+
  box(paper,72,24,64,5)+repeat(3,i=>box(ink,82+i*12,36,6,9))+
  box('#d48c4e',132,46,34,19)+box(sand,129,42,39,6)+
  path(pine,'M0 99L46 115L73 111L96 124L143 111L173 119L198 128L253 117L282 142L247 148L171 137L82 155L0 142Z')+
  umbrella(13,79,.78)+umbrella(178,93,.7)+umbrella(222,133,1.04)+
  sail(304,164,1.25)+line(cream,2,'M0 144L60 155H100M127 149H172M190 145H235'),
 pastena:()=>sky('#39b2ca',264,44,31,'#ffec93')+cloud(159,39,.63)+birds(288,33,.88)+
  path('#668fa0','M0 70L56 61L82 66L122 54L171 73L189 71L247 90H0Z')+
  repeat(12,i=>at(i*14,94,1,box([sand,cream,'#f6945b'][i%3],0,-19-i%4*4,15,34)+box(blue,4,-14,5,7)))+
  sea(92,'#0784a5')+sail(291,119,.75)+sail(216,104,.45)+
  path(paper,'M0 91Q132 94 185 106Q194 112 157 118Q111 126 222 146Q307 163 344 180V185H0Z')+
  path('#ffcd75','M0 91Q145 99 170 108Q168 112 135 118Q85 132 210 151L326 184H0Z')+
  path('#e99255','M0 136L139 150L192 173L202 184H0Z')+
  brolly(130,123,.53,blue)+brolly(93,126,.66)+brolly(47,131,.73,teal)+
  path('#a25c42','M0 184L33 151L117 156L72 164L134 166L125 184Z')+
  brolly(175,167,1.16,coral)+brolly(82,163,1.05,blue)+
  path(coral,'M110 179L141 166L200 172L181 184Z')+line(paper,4,'M151 169L128 181M168 171L152 182')+
  palm(14,183,1.54)+flowers(2,185,1.12),
 manzo:()=>sky('#ff9c73',76,59,39,'#ffe693')+cloud(194,28,.89)+birds(119,28,.91)+
  path('#b16675','M0 69L25 64L70 78L121 57L139 61L194 36L231 57L253 49L290 71L344 50V112H0Z')+
  path('#595579','M0 87L42 76L75 91L111 83L125 87L179 56L211 71L239 61L275 84L344 65V121H0Z')+
  sea(89,'#176990')+path('#ffe490','M41 94H111L97 98H29ZM65 106H102L85 109H54ZM37 119H92L72 123H28Z')+
  path('#a65a53','M238 63L297 79L344 64V184H196L214 161L149 140L124 132L179 115L207 110L184 105L152 97L209 91Z')+
  repeat(4,j=>repeat(8,i=>at(169+(i*19)+(j%2)*18-j*5,94+j*13,1,
   box([cream,'#f89d68','#d87c5b',sand][(i+j)%4],0,-(i%3)*3,17,11+(i%3)*3)+box('#7b4759',2,3,7,3))))+
  path(pine,'M344 61L264 84L322 96L217 134L171 140L90 184H344Z')+
  path('#c5755b','M344 94Q226 110 259 123T224 143Q126 159 154 184H255Q148 166 248 149Q307 139 279 123Q257 109 344 100Z')+
  line(sand,3,'M344 96Q243 110 269 123T237 146Q145 161 185 184')+
  sail(91,138,.44)+sail(51,123,.26)+umbrella(334,96,1.15)+
  path('#313957','M0 114Q28 151 73 148L169 184H0Z')+
  flowers(1,182,1.8)+flowers(76,184,.9)+flowers(275,185,1.2),
 stadio:()=>sky('#79578b',228,53,35,'#fdb45b')+
  path('#f9946b','M0 67L66 59L95 69L177 52L254 63L344 46V155H0Z')+
  path('#56456e','M0 77L73 63L131 84L186 68L225 77L293 53L344 67V140H0Z')+
  repeat(2,i=>at(i?295:48,26,1,
   line(ink,4,'M-6 69L-2 0M6 69L2 0M-5 42L4 29L-4 14')+
   box(ink,-22,-12,44,24)+repeat(10,j=>dot(cream,-16+j%5*8,j<5?-5:5,3.2))))+
  path(ink,'M0 42L83 75H261L344 42V184H0Z')+
  path('#802344','M0 53L85 81H259L344 53V184H0Z')+
  path(cream,'M0 55L84 77H260L344 55V66L260 83H84L0 66Z')+
  path('#bc3851','M0 71L83 89H261L344 71V94L261 102H83L0 94Z')+
  path(sand,'M0 96L85 103H259L344 96V103L260 108H83L0 103Z')+
  repeat(6,i=>line('#ff8064',2,`M${91+i*32} 84v39`))+
  path('#299260','M84 118H260L344 184H0Z')+
  path('#57b263','M122 118H164L156 184H59ZM201 118H232L281 184H229Z')+
  line(paper,2,'M21 179L91 121H253L323 179ZM172 121V179M137 149a35 10 0 1 0 70 0a35 10 0 1 0-70 0M88 128H124L94 160H50M255 128H220L249 160H291')+
  line(ink,4,'M37 188L22 106M299 189L314 100')+
  path('#9e2351','M22 106Q37 90 61 98T98 93L108 131Q92 145 68 136T30 143ZM313 102Q289 93 270 106T231 104L221 150Q240 156 263 143T305 144Z')+
  line(cream,7,'M31 122Q46 109 66 117T98 113M304 122Q286 114 266 125T231 126'),
};

// Keep the caption legible even in a three-column album. A painted border
// clips broad shapes without a shared SVG clipPath identifier.
// Small route stamps for the seven neighbourhoods. Keep them separate
// from the collectible prints, which stay hidden until discovered.
export function districtStamp(id){
 const sea=path(blue,'M0 33q8-3 16 0t16 0t16 0v15H0Z')+line('#67dfd8',2,'M2 39h13m11-2h18')
 const hill=path(leaf,'M0 30Q17 18 29 30L48 23V48H0Z')
 const art=[
  // Concordia, launch heading out to sea.
  ()=>dot(cream,36,13,8)+box(ink,19,7,2,18)+path(paper,'M18 10V25H7ZM23 14L36 24H23Z')+
   path(coral,'M4 27H43L35 35H13Z')+sea,
  // Duomo, double arches of the belfry.
  ()=>dot(cream,10,14,7)+box(sand,17,13,20,29)+path(coral,'M13 14Q27-8 41 14Z')+
   box(cream,14,14,26,3)+arch(ink,20,19,6,9)+arch(ink,28,19,6,9)+box(paper,15,29,25,3)+hill,
  // Forte La Carnale on the headland.
  ()=>dot(paper,38,10,6)+path(sand,'M5 30L10 15H31L38 32Z')+box(coral,9,12,24,5)+
   box(ink,14,21,3,5)+box(ink,24,21,3,5)+hill+sea,
  // Mercatello, trees and footbridge.
  ()=>box(pine,11,17,3,16)+dot(leaf,12,15,10)+dot(pine,36,22,10)+hill+sea+
   line(cream,4,'M3 36Q24 15 45 36')+line(coral,2,'M3 31Q24 10 45 31'),
  // Arechi, floodlights over the stands.
  ()=>repeat(2,i=>box(ink,9+28*i,9,2,19)+box(cream,5+28*i,8,10,6))+
   path('#872846','M1 22L24 27L47 22L40 38H8Z')+line(paper,3,'M4 26L24 31L44 26')+
   path(leaf,'M0 43Q24 30 48 43V48H0Z'),
  // Ghirelli, theatre curtains.
  ()=>box(ink,4,0,40,43)+path(gold,'M23 7H25L37 39H11Z')+
   path(coral,'M0 0H48V48H38L41 24Q30 19 29 6H19Q18 19 7 24L10 48H0Z')+box(cream,11,38,26,2),
  // Casa Manzo, rooftops above the gulf.
  ()=>dot(sand,35,13,8)+sea+path(pine,'M0 14L48 44V48H0Z')+box(cream,8,20,14,14)+
   path(coral,'M5 20L15 12L25 20Z')+box(blue,12,24,5,10)+box(sand,24,32,12,10)+box(coral,22,30,16,3)
 ]
 return '<svg aria-hidden="true" viewBox="0 0 48 48">'+box(['#fd9865','#62bcda','#f4ac63','#a1def2','#7691ca','#e85950','#ae78a4'][id],0,0,48,48)+art[id]()+'</svg>'
}

export function postcard(place){
 if(!Object.hasOwn(scenes,place.id))return '';
 const title=place.name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const art=scenes[place.id]();
 const frame=`<path fill="${paper}" fill-rule="evenodd" d="M0 0H360V240H0ZM8 8H352V192H8Z"/>`;
 const label=`<text x="17" y="226" font-family="Lob,Georgia,serif" font-size="${title.length>16?25:29}" fill="${ink}">${title}</text>`;
 const stamp=at(323,216,1,box(teal,-17,-16,34,32)+dot(gold,0,1,10)+
  path(pine,'M-1-7Q-8-17-14-10Q-10-4-1-7M1-7Q4-16 13-11Q8-4 1-7')+
  line('#ae533e',2.2,'M-56-6q10-6 21 0t21 0M-56 0q10-6 21 0t21 0M-56 6q10-6 21 0t21 0'));
 return `<svg xmlns="http://www.w3.org/2000/svg" class="postcard" viewBox="0 0 360 240" style="width:100%;height:auto" role="img"><title>${title}</title><g transform="translate(8 8)">${art}</g>${frame}${label}${stamp}</svg>`
}
