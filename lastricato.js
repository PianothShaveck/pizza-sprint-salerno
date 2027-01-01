// © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright
// Salerno, 2027-01-01. Overpass ways with surface=sett or paving_stones,
// matched to the local OSM grid in metres. The comments identify each
// source way. Match the first directed edge, not the name: a single
// street may change material and one node can start several roads.
// For pedestrian polygons retain only the first vertex, as compile.py
// simplifies the rest of each outline. No runtime network requests.
const setts=new Set([
 '-394.6,-1557.4,-389,-1554.7', // 104213934
 '620.6,-720.6,607.7,-726.3', // 673737670 · Corso Vittorio Emanuele
 '757.5,-660.3,691.9,-689.1', // 676577841 · Corso Vittorio Emanuele
 '607.7,-726.3,546.7,-753.3', // 676577843 · Corso Vittorio Emanuele
 '218.6,-897.5,249.5,-884.5', // 676577846 · Corso Vittorio Emanuele
 '-193.5,-1015,-194.1,-1007.2', // 658959962 · Largo Antica Corte
 '-194.1,-1007.2,-192.6,-1001.5', // 658959963 · Largo Antica Corte
 '-723.1,-1028,-725.3,-991', // 671188884 · Largo dei Pioppi
 '38.3,-890.2,26.5,-896.6', // 350598369 · Largo Dogana Regia
 '-422.9,-1244.7,-406.8,-1245.4', // 669471992 · Largo Giovanni Luciani
 '-695.7,-597.1,-700.6,-601.7', // 1176586086 · Molo Manfredi
 '-177.9,-1186.7,-114.6,-1188.6', // 658953358 · Piazza Abate Conforti
 '-122.2,-1193.3,-114.6,-1188.6', // 658953359 · Piazza Abate Conforti
 '-166.9,-1222,-163.3,-1218.6', // 689447376 · Piazza Abate Conforti
 '-113.5,-1198.6,-114.6,-1188.6', // 689447378 · Piazza Abate Conforti
 '-49.9,-1161,-48,-1168.5', // 326534785 · Piazza Alfano Primo
 '-48.7,-1172.6,-49,-1173.2', // 658953346 · Piazza Alfano Primo
 '119.6,-946.6,118.7,-944.5', // 486556363 · Piazza Giacomo Matteotti
 '211.8,-900.9,216.8,-898.7', // 93332523 · Piazza Sedile di Portanova
 '185.2,-912.7,192.5,-927.5', // 668730052 · Piazza Sedile di Portanova
 '211.8,-900.9,185.2,-912.7', // 676577847 · Piazza Sedile di Portanova
 '101.2,-900.2,100,-894.3', // 486556364 · Piazzetta Piantanova
 '-728.7,-775,-731.3,-777.7', // 671188882 · Traversa Molo Vecchio
 '543.5,-661.1,525.2,-611.6', // 280465636 · Via Alfredo de Marsico
 '-209.2,-947.6,-207.7,-953.7', // 274374535 · Via Antica Corte
 '30.4,-989.5,40.7,-1018.1', // 93660140 · Via Antonio Genovesi
 '76.3,-1107.1,63.4,-1083', // 438653302 · Via Antonio Genovesi
 '28.1,-854.4,34.1,-869', // 280459779 · Via Antonio Mazza
 '41.1,-885.7,38.3,-890.2', // 350598370 · Via Antonio Mazza
 '40.7,-884.9,41.1,-885.7', // 671103403 · Via Antonio Mazza
 '34.1,-869,40.7,-884.9', // 671103404 · Via Antonio Mazza
 '-212.1,-1031,-218.9,-1011.4', // 280432450 · Via Arechi
 '-218.9,-1011.4,-202.5,-1006.5', // 486605182 · Via Arechi
 '607.7,-726.3,610.7,-733.4', // 403388474 · Via degli orti
 '-243.5,-1084,-242.4,-1088', // 274374531 · Via dei Canali
 '-251.2,-1065.5,-246.5,-1079.9', // 658959964 · Via dei Canali
 '48.7,-1044.3,65,-1038.2', // 93664397 · Via dei Canapari
 '182.6,-915,179.2,-916.6', // 668730051 · Via dei Mercanti
 '-112.8,-1030.7,-113.8,-1029.2', // 676577844 · Via dei Mercanti
 '-207.5,-1045.3,-215.7,-1048.3', // 93332517 · Via Dogana Vecchia
 '-215.7,-1048.3,-224.5,-1052.1', // 486603220 · Via Dogana Vecchia
 '-224.5,-1052.1,-236,-1058.5', // 486603221 · Via Dogana Vecchia
 '-236,-1058.5,-251.2,-1065.5', // 486603222 · Via Dogana Vecchia
 '-251.2,-1065.5,-275,-1069.3', // 691994650 · Via Dogana Vecchia
 '-86.7,-899.1,-73.3,-938.2', // 50718372 · Via Duomo
 '342.4,-843.8,342.6,-854.1', // 93338845 · Via Fieravecchia
 '-335.3,-1057.7,-258.4,-1045.2', // 195221690 · Via Giovanni da Procida
 '-258.4,-1045.2,-228.8,-1036.8', // 486609775 · Via Giovanni da Procida
 '-1.6,-909.2,-15.7,-871.2', // 708329986 · Via Giuseppe Vigorito
 '144.5,-990.7,158,-983.9', // 293144547 · Via Mario Iannelli
 '14.7,-1227.5,18.9,-1224.4', // 658953355 · Via Matteo della Porta
 '10,-1193.5,12.7,-1167.7', // 280438090 · Via Nicola Monterisi
 '-364.2,-1055.9,-366.9,-1056.2', // 486617539 · Via Porta Catena
 '-282,-972.5,-295.8,-924.8', // 81132449 · Via Porta di Mare
 '-258.4,-1045.2,-263,-1028.8', // 486609776 · Via Porta di Mare
 '-472.7,-1176.5,-473.1,-1183.9', // 658957135 · Via Porta di Ronca
 '-473.1,-1183.9,-474.2,-1193', // 670930552 · Via Porta di Ronca
 '193.9,-930.4,207.4,-959.8', // 400593152 · Via Porta Elina
 '48,-1082.3,55.6,-1081.1', // 669400443 · Via Roberto il Guiscardo
 '158.6,-1040.2,139.4,-1051.8', // 93660139 · Via San Michele
 '-73.3,-938.2,-57.3,-933.8', // 195221688 · Via Sant'Agostino
 '15.3,-950.4,5.3,-926.9', // 350599748 · Via Sant'Agostino
 '21.9,-898.9,-1.6,-909.2', // 658966375 · Via Sant'Agostino
 '26.5,-896.6,21.9,-898.9', // 669471996 · Via Sant'Agostino
 '-246,-1181.1,-188.8,-1185', // 438654548 · Via Torquato Tasso
 '-333.1,-1178.9,-321.8,-1181.8', // 486613666 · Via Torquato Tasso
 '-343.1,-1179,-333.1,-1178.9', // 486613668 · Via Torquato Tasso
 '-402,-1177.1,-397.3,-1178.3', // 486613672 · Via Torquato Tasso
 '-422.4,-1176.6,-402,-1177.1', // 486613674 · Via Torquato Tasso
 '-472.7,-1176.5,-467.7,-1176.1', // 671723652 · Via Torquato Tasso
 '-213.2,-1223.9,-203.7,-1223.9', // 486611607 · Via Trotula de Ruggiero
 '-193.3,-1224.8,-176.7,-1224.5', // 486611608 · Via Trotula de Ruggiero
 '-406.8,-1245.4,-389.8,-1245.4', // 658953369 · Via Trotula de Ruggiero
 '-240.9,-1224.5,-213.2,-1223.9', // 670930064 · Via Trotula de Ruggiero
 '158,-983.9,163.6,-997.3', // 486599802 · Vicolo Castel Terracina
])
const slabs=new Set([
 '2966.8,879.2,2943.9,907.8', // 280666846
 '901.7,-595.8,899.4,-590.5', // 676577838
 '910.1,-601.9,906.3,-598.3', // 676577845
 '-424,-1731.4,-426.8,-1725.3', // 689447383
 '2881.2,437,2890.8,420.3', // 1165587780
 '763.5,-658.1,812.7,-635.1', // 676577837 · Corso Vittorio Emanuele
 '186.1,-833.7,205.4,-883.5', // 658966373 · Piazza Sedile di Portanova
 '1290.9,-253.1,1315.2,-245.7', // 672096874 · Piazzale Salerno Capitale
 '1313,-229.3,1314,-234', // 1364755602 · Piazzale Salerno Capitale
 '1290.9,-253.1,1290.4,-247.4', // 1364755603 · Piazzale Salerno Capitale
 '3163,301.3,3139.9,340.8', // 1273121773 · Traversa Antonio Stassano
 '3224.9,279,3200.3,321.4', // 1273122490 · Traversa Renato d'Andrea
 '3475.3,306.5,3446.9,292.6', // 293065398 · Via Achille Napoli
 '3202.7,266.5,3178.3,309.5', // 1273124026 · Via Agostino De Cupiti
 '3224.1,213.7,3211.6,180.8', // 293067457 · Via Benedetto Bonazzi
 '2942.7,405.2,2908.5,383.7', // 672381623 · Via Carmine Coppola
 '1346.5,-357.6,1322.8,-366.8', // 400574892 · Via Diego Cacciatore
 '3186.1,313.7,3160.4,356.3', // 1273121774 · Via Diego Pisapia
 '3206.6,324.7,3179.9,370.6', // 1273121775 · Via Elsa Maria Ricciardi
 '2863.8,426.7,2861.9,422.6', // 669406900 · Via Felice Cuomo
 '2869.2,429.9,2863.8,426.7', // 1360905605 · Via Felice Cuomo
 '2862.7,445.4,2862.5,441.1', // 1360908152 · Via Felice Cuomo
 '2932.8,422.7,2897.6,402.7', // 69424652 · Via Filippo Rizzi
 '3209.2,326.2,3206.6,324.7', // 1160274839 · Via Francesco Petrarca
 '918.3,-622.4,910.1,-601.9', // 413707917 · via Generale Andrea Papa
 '899.4,-590.5,879.7,-543.9', // 413707918 · Via Ludovico De Bartolomeis
 '2942.7,405.2,2932.8,422.7', // 672381619 · Via Matarazzo Francesco
 '2942.7,405.2,2952.9,388.6', // 672381621 · Via Matarazzo Francesco
 '2932.8,422.7,2924.4,439.5', // 672381625 · Via Matarazzo Francesco
 '2905.2,475,2902.7,473.2', // 69428514 · Via Pizone Michele
 '2931.6,497.5,2905.2,475', // 1360909162 · Via Pizone Michele
 '172.2,-797.2,175.4,-804.1', // 50706423 · Via Portanova
 '2869.2,429.9,2881.2,437', // 70638752 · Via Virgilio
 '48.1,-998.9,42.8,-985.4', // 275157079 · Vicolo di San Petrillo
])
const squares=new Set([
 '2021.8,-168.8', // 384173660
 '969.2,-575.4', // 398163005
 '654.8,-713.8', // 400593886
 '988.6,-520.6', // 486533575
 '1026.4,-519.3', // 486533577
 '932.4,-576.3', // 486533890
 '-621,-892.9', // 486608842
 '1453.7,-191.5', // 543004378
 '3431.8,388', // 671803127
 '1186.2,-1275.5', // 672085306
 '1300.9,-2283.2', // 672110866
 '3591.2,423.2', // 672334575
 '3859.1,799.9', // 672718654
 '791.4,-561.5', // 678137716
 '1192.9,-286.4', // 678137719
 '1295,-249.8', // 678137720
 '1210,-434.9', // 679135089
 '2355.4,169.3', // 680543279
 '2301,152', // 680543282
 '-366,-916.4', // 691048348
 '782.9,-1010.4', // 699817255
 '765.5,-1226.6', // 732487169
 '2948.6,511.1', // 1077427151
 '2986.6,533.2', // 1077427152
 '4611.6,2196.3', // 1259370903
 '4570.3,2172.4', // 1259370904
 '4590.8,2270', // 1259370905
 '-719.2,-859.5', // 1273183950 · Largo Ferruccio Parri
 '3091.9,735', // 400196240 · Piazza della Resistenza
 '250.4,-846.1', // 411796618 · Piazza Flavio Gioia
 '118.7,-944.5', // 486555851 · Piazza Giacomo Matteotti
 '2424.6,140.4', // 680543280 · Piazza Gian Camillo Gloriosi
 '1845.1,-180.4', // 672085321 · Piazza Giovanni Nicotera
 '549.2,-1505.1', // 124198678 · Piazza Marino Filangieri
 '3596.3,1343.5', // 280667398 · Piazza Monsignor Gregorio Maria Grasso
 '110.6,-1235.4', // 669400437 · Piazza Sedile di Portarotese
 '522.7,-907.4', // 669460893 · Piazza Ventiquattro Maggio
 '996.4,-554.2', // 547948478 · Piazza Vittorio Veneto
 '633.7,-1270.1', // 732487164 · Piazzetta Monsignor Bolognini
])
const stoneSquares=new Set([
 '-668.3,-946.8', // 357219308
 '25.5,-904.3', // 486553570
 '-28.9,-1093.9', // 486594331
 '-57.3,-933.8', // 350599749 · Piazza S. Agostino
])

export function roadSurface(p){
 const key=p[0]+','+p[1]+','+p[2]+','+p[3]
 return setts.has(key)?'sett':slabs.has(key)?'slab':null
}

export function squareSurface(p){
 const key=p[0]+','+p[1]
 return stoneSquares.has(key)?'sett':squares.has(key)?'slab':null
}
