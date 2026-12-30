> **Este informe está mal y no hay que usarlo.** Es el que salió de la tanda, con un fallo del programa (cada semilla se medía con un corte distinto del de 0,4). Se guarda para que se vea qué cambió; lo rehace el programa del commit `7f41fe7`. El bueno es `informe.md`.

# Experimento 30: informe de la tanda

Hecho por herramientas/sucesion-analisis.mjs. Series completas: 36 de 36.

Entre corchetes, el intervalo de confianza del 95 % entre semillas. «Los que piden mucho» son los que no se mantienen en la roca pelada.

## Todas las series

| serie | qué es | semillas | relevo | relevo en el testigo | pedido por los primeros | pedido al final | parte de casillas con los que piden mucho, al final | retraso del relevo (miles de ciclos) | franjas sin relevo | suelo al final | descienden de los primeros |
|---|---|---|---|---|---|---|---|---|---|---|---|
| base | suelo que hacen los muertos, roca pelada al lado | 12 | 1 de 12 | 9 de 12 | 0,13 [0,12; 0,13] | 1,09 [1,07; 1,11] | 0,13 [-0,07; 0,33] | 121,3 [95,4; 147,1] | 50 | 2307 [2233; 2382] | 0,54 [0,51; 0,56] |
| restos-0 | en la tierra nueva, los muertos no dejan nada | 12 | 0 de 12 | 3 de 12 | 0,11 [0,11; 0,11] | 0,11 [0,11; 0,11] | 0,08 [-0,10; 0,26] | 60,5 [48,4; 72,6] | 55 | 0 [0; 0] | — [—; —] |
| suelo-hecho | la tierra nueva empieza con el mismo suelo que la vieja | 12 | 0 de 12 | 3 de 12 | 1,55 [1,52; 1,58] | 0,74 [0,74; 0,75] | 0,09 [-0,09; 0,27] | 48,3 [34,0; 62,7] | 50 | 1529 [1502; 1556] | 0,87 [0,86; 0,88] |
| con-1.1 | piden 0,1 o 1,1, sin mutación | 12 | 1 de 12 | 8 de 12 | 0,10 [0,10; 0,10] | 1,10 [1,10; 1,10] | 0,17 [-0,08; 0,41] | 69,0 [52,0; 86,1] | 50 | 1487 [1412; 1562] | 0,00 [0,00; 0,00] |
| solos-1.1 | todos piden 1,1, sin mutación; la mitad de sembrados | 12 | 0 de 12 | 4 de 12 | 1,10 [1,10; 1,10] | 1,10 [1,10; 1,10] | 0,17 [-0,08; 0,41] | 50,3 [35,4; 65,3] | 50 | 391 [390; 392] | 0,25 [0,22; 0,28] |
| mudos-1.1 | como con-1.1, y los que piden 0,1 no dejan suelo | 12 | 0 de 12 | 0 de 12 | 0,10 [0,10; 0,10] | 0,10 [0,10; 0,10] | 0,08 [-0,10; 0,26] | 73,5 [58,8; 88,2] | 55 | 0 [0; 0] | — [—; —] |
| con-0.7 | piden 0,1 o 0,7, sin mutación | 12 | 0 de 12 | 9 de 12 | 0,10 [0,10; 0,10] | 0,70 [0,70; 0,70] | 0,08 [-0,10; 0,27] | 73,5 [58,8; 88,2] | 55 | 3389 [3333; 3445] | 0,00 [0,00; 0,00] |
| solos-0.7 | todos piden 0,7, sin mutación; la mitad de sembrados | 12 | 0 de 12 | 1 de 12 | 0,70 [0,70; 0,70] | 0,70 [0,70; 0,70] | 0,08 [-0,10; 0,27] | 50,2 [40,2; 60,3] | 55 | 1389 [1386; 1392] | 0,52 [0,50; 0,54] |
| borrada-1.1 | como solos-1.1, y en el ciclo 30000 se borra la tierra vieja | 12 | 0 de 12 | 4 de 12 | 1,10 [1,10; 1,10] | 1,10 [1,10; 1,10] | 0,17 [-0,08; 0,41] | 50,3 [35,4; 65,2] | 50 | 392 [390; 394] | 0,23 [0,20; 0,27] |
| borrada-pronto-1.1 | como solos-1.1, y en el ciclo 5000 se borra la tierra vieja | 12 | 0 de 0 | 0 de 0 | — [—; —] | 1,10 [—; —] | 0,00 [0,00; 0,00] | — [—; —] | 0 | 2 [-3; 8] | — [—; —] |
| restos-0.8 | en la tierra nueva, queda el 80 % de lo cogido | 12 | 0 de 12 | 7 de 12 | 0,13 [0,12; 0,13] | 0,53 [0,52; 0,54] | 0,08 [-0,10; 0,27] | 97,8 [78,2; 117,4] | 55 | 744 [726; 762] | 0,55 [0,53; 0,58] |
| restos-0.7 | en la tierra nueva, queda el 70 % de lo cogido | 12 | 0 de 12 | 5 de 12 | 0,12 [0,12; 0,13] | 0,37 [0,37; 0,37] | 0,08 [-0,10; 0,27] | 79,4 [63,5; 95,2] | 55 | 404 [395; 412] | 0,54 [0,50; 0,58] |
| no-sirve | pedir cuesta igual y no sirve de nada | 12 | 0 de 12 | 0 de 12 | 0,06 [0,06; 0,06] | 0,06 [0,06; 0,06] | 0,06 [-0,07; 0,19] | 39,9 [31,8; 48,1] | 55 | 1446 [1401; 1491] | — [—; —] |
| mudos-0.7 | como con-0.7, y los que piden 0,1 no dejan suelo | 12 | 0 de 12 | 1 de 12 | 0,10 [0,10; 0,10] | 0,10 [0,10; 0,10] | 0,08 [-0,10; 0,26] | 73,5 [58,8; 88,2] | 55 | 1 [0; 1] | — [—; —] |
| con-0.9 | piden 0,1 o 0,9, sin mutación | 12 | 0 de 12 | 6 de 12 | 0,10 [0,10; 0,10] | 0,90 [0,90; 0,90] | 0,08 [-0,10; 0,27] | 73,6 [58,9; 88,3] | 55 | 2258 [2179; 2337] | 0,00 [0,00; 0,00] |
| solos-0.9 | todos piden 0,9, sin mutación; la mitad de sembrados | 12 | 0 de 12 | 1 de 12 | 0,90 [0,90; 0,90] | 0,90 [0,90; 0,90] | 0,08 [-0,10; 0,27] | 54,0 [43,2; 64,8] | 55 | 801 [798; 803] | 0,37 [0,35; 0,39] |
| con-1.3 | piden 0,1 o 1,3, sin mutación | 12 | 1 de 12 | 6 de 12 | 0,10 [0,10; 0,10] | 1,30 [1,30; 1,30] | 0,17 [-0,08; 0,41] | 69,5 [52,8; 86,1] | 50 | 910 [851; 969] | 0,00 [0,00; 0,00] |
| solos-1.3 | todos piden 1,3, sin mutación; la mitad de sembrados | 12 | 0 de 12 | 2 de 12 | 1,30 [1,30; 1,30] | 1,30 [1,30; 1,30] | 0,16 [-0,08; 0,40] | 43,8 [30,8; 56,8] | 50 | 165 [165; 165] | 0,13 [0,10; 0,15] |
| restos-0.5 | en la tierra nueva, queda el 50 % de lo cogido | 12 | 0 de 12 | 3 de 12 | 0,12 [0,12; 0,12] | 0,24 [0,23; 0,24] | 0,08 [-0,10; 0,27] | 60,8 [48,6; 72,9] | 55 | 167 [164; 169] | — [—; —] |
| con-0.5 | piden 0,1 o 0,5, sin mutación | 12 | 0 de 12 | 10 de 12 | 0,10 [0,10; 0,10] | 0,50 [0,50; 0,50] | 0,08 [-0,10; 0,27] | 73,5 [58,8; 88,2] | 55 | 4597 [4536; 4659] | 0,00 [0,00; 0,00] |
| solos-0.5 | todos piden 0,5, sin mutación; la mitad de sembrados | 12 | 0 de 12 | 2 de 12 | 0,50 [0,50; 0,50] | 0,50 [0,50; 0,50] | 0,08 [-0,10; 0,27] | 52,1 [41,7; 62,6] | 55 | 2408 [2399; 2417] | 0,75 [0,74; 0,77] |
| borrada-0.7 | como solos-0.7, y en el ciclo 20000 se borra la tierra vieja | 12 | 0 de 12 | 2 de 12 | 0,70 [0,70; 0,70] | 0,70 [0,70; 0,70] | 0,08 [-0,10; 0,27] | 50,3 [40,2; 60,3] | 55 | 1390 [1385; 1395] | 0,51 [0,49; 0,53] |
| restos-0.95 | en la tierra nueva, queda el 95 % de lo cogido | 12 | 1 de 12 | 7 de 12 | 0,12 [0,12; 0,13] | 1,39 [1,36; 1,41] | 0,16 [-0,07; 0,39] | 120,3 [93,7; 146,9] | 50 | 6054 [5953; 6155] | 0,55 [0,51; 0,59] |
| lava | tablero asentado 60 000 ciclos y borrado por la lava | 12 | 0 de 12 | 1 de 12 | 0,15 [0,14; 0,16] | 0,80 [0,78; 0,81] | 0,10 [-0,08; 0,28] | 57,8 [46,2; 69,4] | 55 | 2191 [2150; 2232] | 0,48 [0,44; 0,53] |

## Veredictos

- **A. Hay relevo, siempre en el mismo orden:** NO.
  La tierra nueva se ocupa a 1,83 [1,79; 1,87] columnas por cada 1000 ciclos y los que piden mucho avanzan a 15,94 [-162,74; 194,62].
  Con otros cortes en vez de 0,4 (no decide): 0,3, no concluyente; 0,6, no concluyente; 0,8, no concluyente.
- **B1. Hace falta lo que dejan los muertos:** no se puede evaluar: sin relevo en la serie principal.
- **B2. Con el suelo ya hecho no hay que esperar:** no se puede evaluar: sin relevo en la serie principal.
- **B3. Si pedir no sirve, no hay relevo** (se espera NO): NO.
- **D. También hay relevo tras una lava que borra parte de un tablero ya asentado:** no en este plazo (sigue cambiando, o ya eran mayoría).
- **E. Dos grupos separados a la vez en la tierra nueva:** NO (0 semillas; en el testigo, 6; de 12). El grupo intermedio llega como mucho a ser esta parte de los ocupantes: 0,44 [0,43; 0,46].

### B4. ¿Abren la puerta los primeros?

Los que piden X (sin mutación), con los que piden 0,1 sembrados entre ellos y sin ellos, hasta la franja 5. «Veces antes»: tiempo hasta esa franja sin ellos, dividido por el tiempo con ellos.

| X | velocidad con | velocidad solos | razón de velocidades | llegada con (miles de ciclos) | llegada solos | veces antes | no llegan: con, solos | veredicto | ¿al menos el doble de despacio solos? | veredicto con franja 3, 4 y 6 (no decide) |
|---|---|---|---|---|---|---|---|---|---|---|
| 0,5 | 2,67 [—; —] | 0,63 [—; —] | 4,22 [—; —] | 83,5 [69,2; 97,8] | 86,1 [77,5; 94,7] | 1,11 [0,76; 1,64] | 11, 11 | no concluyente | no concluyente | no concluyente; no concluyente; no concluyente |
| 0,7 | 2,40 [—; —] | 0,59 [—; —] | 4,10 [—; —] | 83,6 [69,5; 97,7] | 86,3 [78,3; 94,4] | 1,11 [0,77; 1,61] | 11, 11 | no concluyente | no concluyente | no concluyente; no concluyente; no concluyente |
| 0,9 | 2,40 [—; —] | 0,51 [—; —] | 4,70 [—; —] | 83,5 [69,2; 97,8] | 96,1 [87,5; 104,7] | 1,25 [0,85; 1,82] | 11, 11 | no concluyente | no concluyente | no concluyente; no concluyente; no concluyente |
| 1,1 | 1,68 [-7,47; 10,83] | 0,42 [0,37; 0,46] | 3,64 [0,01; 1228,15] | 79,5 [63,4; 95,6] | 102,3 [91,0; 113,7] | 1,41 [0,95; 2,10] | 10, 10 | no concluyente | no concluyente | no concluyente; no concluyente; no concluyente |
| 1,3 | 1,81 [-9,03; 12,66] | 0,29 [0,27; 0,32] | 5,43 [0,01; 3581,56] | 79,8 [64,1; 95,6] | 114,7 [106,8; 122,6] | 1,58 [1,08; 2,33] | 10, 10 | no concluyente | no concluyente | no concluyente; no concluyente; no concluyente |

### B5. ¿Es el suelo de los primeros lo que ayuda?

Los mismos primeros, dejando suelo al morir y sin dejarlo (en las dos tierras). Hasta la franja 5. Decide la llegada.

| X | velocidad con | velocidad con primeros que no dejan suelo | razón de velocidades | llegada con (miles de ciclos) | llegada con primeros que no dejan suelo | veces antes | no llegan | ¿es su suelo? |
|---|---|---|---|---|---|---|---|---|
| 0,7 | 2,40 [—; —] | 2,40 [—; —] | 1,00 [—; —] | 83,6 [69,5; 97,7] | 83,6 [69,5; 97,7] | 1,00 [0,62; 1,60] | 11, 11 | no concluyente |
| 1,1 | 1,68 [-7,47; 10,83] | 2,40 [—; —] | 0,63 [—; —] | 79,5 [63,4; 95,6] | 83,5 [69,2; 97,8] | 1,07 [0,65; 1,76] | 10, 11 | no concluyente |

### B6. Sin la tierra vieja al lado: colonos en un tablero de roca

Se instalan si al final tienen al menos diez veces las casillas con que llegaron; si llegan 1440, si tienen al menos tantas; si se siembran en roca por medio tablero, si queda alguno.

| serie | qué es | semillas en que se instalan | casillas al final | suelo por casilla al llegar | ¿se instalan? |
|---|---|---|---|---|---|
| pocos-1.1 | 12 colonos sueltos que piden 1,1, en roca pelada | 0 de 12 | 0 [0; 0] | 0 [0; 0] | NO |
| muchos-1.1 | medio tablero de roca pelada sembrado con los que piden 1,1 | 0 de 12 | 0 [0; 0] | 0 [0; 0] | NO |
| pocos-0.7 | 12 colonos sueltos que piden 0,7, en roca pelada | 0 de 12 | 0 [0; 0] | 0 [0; 0] | NO |
| muchos-0.7 | medio tablero de roca pelada sembrado con los que piden 0,7 | 0 de 12 | 0 [0; 0] | 0 [0; 0] | NO |
| tras-20000-1.1 | 12 colonos que piden 1,1, donde los que piden 0,1 llevan 20000 ciclos | 12 de 12 | 2561 [2363; 2758] | 1673 [1672; 1674] | SÍ |
| tras-5000-1.1 | 12 colonos que piden 1,1, donde los que piden 0,1 llevan 5000 ciclos | 1 de 12 | 61 [-73; 195] | 334 [333; 335] | NO |
| tras-5000-muchos-1.1 | 1440 colonos que piden 1,1, donde los que piden 0,1 llevan 5000 ciclos | 12 de 12 | 2818 [2803; 2833] | 334 [333; 335] | SÍ |
| tras-10000-1.1 | 12 colonos que piden 1,1, donde los que piden 0,1 llevan 10000 ciclos | 12 de 12 | 2146 [1911; 2381] | 780 [779; 782] | SÍ |
| tras-7500-1.1 | 12 colonos que piden 1,1, donde los que piden 0,1 llevan 7500 ciclos | 10 de 12 | 1511 [974; 2048] | 557 [555; 558] | SÍ |
| tras-20000-0.7 | 12 colonos que piden 0,7, donde los que piden 0,1 llevan 20000 ciclos | 12 de 12 | 2157 [1824; 2490] | 1673 [1672; 1674] | SÍ |
| tras-5000-0.7 | 12 colonos que piden 0,7, donde los que piden 0,1 llevan 5000 ciclos | 10 de 12 | 1084 [672; 1495] | 334 [333; 335] | SÍ |
| tras-5000-muchos-0.7 | 1440 colonos que piden 0,7, donde los que piden 0,1 llevan 5000 ciclos | 12 de 12 | 2871 [2868; 2874] | 334 [333; 335] | SÍ |

### B7. Si se borra la tierra vieja cuando ya han entrado

| X | casillas al borrarla | casillas al final | simulaciones que llegan a la franja 5 | veces antes que sin borrarla | veredicto |
|---|---|---|---|---|---|
| 1,1, borrada en el ciclo 30000 | 778 [773; 783] | 2155 [2153; 2156] | 2 de 12 | 1,00 [0,84; 1,20] | siguen avanzando solos |
| 1,1, borrada en el ciclo 5000 | 164 [161; 167] | 47 [-56; 149] | 0 de 12 | 11,30 [7,53; 16,97] | pierden terreno |
| 0,7, borrada en el ciclo 20000 | 730 [725; 736] | 2158 [2157; 2159] | 1 de 12 | 1,00 [0,85; 1,18] | siguen avanzando solos |

### C. Gradación de lo que dejan los muertos

| parte que queda | r/(1 − f), con el tope de luz | pedido al final | cambio en las últimas muestras | ¿sigue la cuenta? (±20 %) | parte de casillas con los que piden mucho | ¿mayoría? |
|---|---|---|---|---|---|---|
| 0,00 | 0,10 | 0,11 [0,11; 0,11] | 0,5 % | sí | 0,08 [-0,10; 0,26] | no |
| 0,50 | 0,20 | 0,24 [0,23; 0,24] | -0,0 % | sí | 0,08 [-0,10; 0,27] | no |
| 0,70 | 0,33 | 0,37 [0,37; 0,37] | -0,5 % | sí | 0,08 [-0,10; 0,27] | no |
| 0,80 | 0,50 | 0,53 [0,52; 0,54] | -0,0 % | sí | 0,08 [-0,10; 0,27] | no |
| 0,90 | 1,00 | 1,09 [1,07; 1,11] | 2,1 % | sí | 0,13 [-0,07; 0,33] | no |
| 0,95 | 1,65 | 1,39 [1,36; 1,41] | 3,3 % | sí | 0,16 [-0,07; 0,39] | no |
