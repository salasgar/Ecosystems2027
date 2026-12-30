# Experimento 30: informe de la tanda

Hecho por herramientas/sucesion-analisis.mjs. Series completas: 36 de 36.

Entre corchetes, el intervalo de confianza del 95 % entre semillas. «Los que piden mucho» son los que no se mantienen en la roca pelada.

## Todas las series

| serie | qué es | semillas | relevo | relevo en el testigo | pedido por los primeros | pedido al final | parte de casillas con los que piden mucho, al final | retraso del relevo (miles de ciclos) | franjas sin relevo | suelo al final | descienden de los primeros |
|---|---|---|---|---|---|---|---|---|---|---|---|
| base | suelo que hacen los muertos, roca pelada al lado | 12 | 12 de 12 | 9 de 12 | 0,13 [0,12; 0,13] | 1,09 [1,07; 1,11] | 0,99 [0,99; 0,99] | 21,6 [20,9; 22,3] | 0 | 2307 [2233; 2382] | 0,54 [0,51; 0,56] |
| restos-0 | en la tierra nueva, los muertos no dejan nada | 12 | 0 de 12 | 3 de 12 | 0,11 [0,11; 0,11] | 0,11 [0,11; 0,11] | 0,00 [0,00; 0,00] | 66,0 [65,6; 66,5] | 60 | 0 [0; 0] | — [—; —] |
| suelo-hecho | la tierra nueva empieza con el mismo suelo que la vieja | 12 | 0 de 12 | 3 de 12 | 1,55 [1,52; 1,58] | 0,74 [0,74; 0,75] | 0,94 [0,93; 0,94] | 0,0 [0,0; 0,0] | 0 | 1529 [1502; 1556] | 0,87 [0,86; 0,88] |
| con-1.1 | piden 0,1 o 1,1, sin mutación | 12 | 12 de 12 | 8 de 12 | 0,10 [0,10; 0,10] | 1,10 [1,10; 1,10] | 1,00 [1,00; 1,00] | 28,2 [27,1; 29,2] | 0 | 1487 [1412; 1562] | 0,00 [0,00; 0,00] |
| solos-1.1 | todos piden 1,1, sin mutación; la mitad de sembrados | 12 | 0 de 12 | 4 de 12 | 1,10 [1,10; 1,10] | 1,10 [1,10; 1,10] | 1,00 [1,00; 1,00] | 0,0 [0,0; 0,0] | 0 | 391 [390; 392] | 0,25 [0,22; 0,28] |
| mudos-1.1 | como con-1.1, y los que piden 0,1 no dejan suelo | 12 | 0 de 12 | 0 de 12 | 0,10 [0,10; 0,10] | 0,10 [0,10; 0,10] | 0,00 [0,00; 0,00] | 80,1 [80,0; 80,3] | 60 | 0 [0; 0] | — [—; —] |
| con-0.7 | piden 0,1 o 0,7, sin mutación | 12 | 12 de 12 | 9 de 12 | 0,10 [0,10; 0,10] | 0,70 [0,70; 0,70] | 1,00 [1,00; 1,00] | 28,3 [27,3; 29,3] | 0 | 3389 [3333; 3445] | 0,00 [0,00; 0,00] |
| solos-0.7 | todos piden 0,7, sin mutación; la mitad de sembrados | 12 | 0 de 12 | 1 de 12 | 0,70 [0,70; 0,70] | 0,70 [0,70; 0,70] | 1,00 [1,00; 1,00] | 0,0 [0,0; 0,0] | 0 | 1389 [1386; 1392] | 0,52 [0,50; 0,54] |
| borrada-1.1 | como solos-1.1, y en el ciclo 30000 se borra la tierra vieja | 12 | 0 de 12 | 4 de 12 | 1,10 [1,10; 1,10] | 1,10 [1,10; 1,10] | 1,00 [1,00; 1,00] | 0,0 [0,0; 0,0] | 0 | 392 [390; 394] | 0,23 [0,20; 0,27] |
| borrada-pronto-1.1 | como solos-1.1, y en el ciclo 5000 se borra la tierra vieja | 12 | 0 de 0 | 0 de 0 | — [—; —] | 1,10 [—; —] | 0,02 [-0,02; 0,05] | — [—; —] | 0 | 2 [-3; 8] | — [—; —] |
| restos-0.8 | en la tierra nueva, queda el 80 % de lo cogido | 12 | 12 de 12 | 7 de 12 | 0,13 [0,12; 0,13] | 0,53 [0,52; 0,54] | 0,75 [0,74; 0,76] | 25,3 [24,2; 26,3] | 0 | 744 [726; 762] | 0,55 [0,53; 0,58] |
| restos-0.7 | en la tierra nueva, queda el 70 % de lo cogido | 12 | 2 de 12 | 5 de 12 | 0,12 [0,12; 0,13] | 0,37 [0,37; 0,37] | 0,41 [0,40; 0,42] | 73,6 [65,4; 81,7] | 39 | 404 [395; 412] | 0,54 [0,50; 0,58] |
| no-sirve | pedir cuesta igual y no sirve de nada | 12 | 0 de 12 | 0 de 12 | 0,06 [0,06; 0,06] | 0,06 [0,06; 0,06] | 0,01 [0,01; 0,01] | 43,8 [42,3; 45,3] | 60 | 1446 [1401; 1491] | — [—; —] |
| mudos-0.7 | como con-0.7, y los que piden 0,1 no dejan suelo | 12 | 0 de 12 | 1 de 12 | 0,10 [0,10; 0,10] | 0,10 [0,10; 0,10] | 0,00 [0,00; 0,00] | 80,1 [80,0; 80,3] | 60 | 1 [0; 1] | — [—; —] |
| con-0.9 | piden 0,1 o 0,9, sin mutación | 12 | 12 de 12 | 6 de 12 | 0,10 [0,10; 0,10] | 0,90 [0,90; 0,90] | 1,00 [1,00; 1,00] | 26,8 [25,7; 27,9] | 0 | 2258 [2179; 2337] | 0,00 [0,00; 0,00] |
| solos-0.9 | todos piden 0,9, sin mutación; la mitad de sembrados | 12 | 0 de 12 | 1 de 12 | 0,90 [0,90; 0,90] | 0,90 [0,90; 0,90] | 1,00 [1,00; 1,00] | 0,0 [0,0; 0,0] | 0 | 801 [798; 803] | 0,37 [0,35; 0,39] |
| con-1.3 | piden 0,1 o 1,3, sin mutación | 12 | 12 de 12 | 6 de 12 | 0,10 [0,10; 0,10] | 1,30 [1,30; 1,30] | 1,00 [1,00; 1,00] | 29,0 [28,1; 29,9] | 0 | 910 [851; 969] | 0,00 [0,00; 0,00] |
| solos-1.3 | todos piden 1,3, sin mutación; la mitad de sembrados | 12 | 0 de 12 | 2 de 12 | 1,30 [1,30; 1,30] | 1,30 [1,30; 1,30] | 0,98 [0,98; 0,98] | 0,0 [-0,0; 0,1] | 0 | 165 [165; 165] | 0,13 [0,10; 0,15] |
| restos-0.5 | en la tierra nueva, queda el 50 % de lo cogido | 12 | 0 de 12 | 3 de 12 | 0,12 [0,12; 0,12] | 0,24 [0,23; 0,24] | 0,09 [0,08; 0,09] | 66,4 [66,0; 66,7] | 60 | 167 [164; 169] | — [—; —] |
| con-0.5 | piden 0,1 o 0,5, sin mutación | 12 | 12 de 12 | 10 de 12 | 0,10 [0,10; 0,10] | 0,50 [0,50; 0,50] | 1,00 [1,00; 1,00] | 30,8 [29,2; 32,4] | 0 | 4597 [4536; 4659] | 0,00 [0,00; 0,00] |
| solos-0.5 | todos piden 0,5, sin mutación; la mitad de sembrados | 12 | 0 de 12 | 2 de 12 | 0,50 [0,50; 0,50] | 0,50 [0,50; 0,50] | 1,00 [1,00; 1,00] | 0,0 [0,0; 0,0] | 0 | 2408 [2399; 2417] | 0,75 [0,74; 0,77] |
| borrada-0.7 | como solos-0.7, y en el ciclo 20000 se borra la tierra vieja | 12 | 0 de 12 | 2 de 12 | 0,70 [0,70; 0,70] | 0,70 [0,70; 0,70] | 1,00 [1,00; 1,00] | 0,0 [0,0; 0,0] | 0 | 1390 [1385; 1395] | 0,51 [0,49; 0,53] |
| restos-0.95 | en la tierra nueva, queda el 95 % de lo cogido | 12 | 12 de 12 | 7 de 12 | 0,12 [0,12; 0,13] | 1,39 [1,36; 1,41] | 1,00 [1,00; 1,00] | 21,0 [20,2; 21,7] | 0 | 6054 [5953; 6155] | 0,55 [0,51; 0,59] |
| lava | tablero asentado 60 000 ciclos y borrado por la lava | 12 | 12 de 12 | 1 de 12 | 0,15 [0,14; 0,16] | 0,80 [0,78; 0,81] | 0,95 [0,94; 0,95] | 21,6 [21,2; 22,0] | 0 | 2191 [2150; 2232] | 0,48 [0,44; 0,53] |

## Veredictos

- **A. Hay relevo, siempre en el mismo orden:** no concluyente.
  La tierra nueva se ocupa a 1,83 [1,79; 1,87] columnas por cada 1000 ciclos y los que piden mucho avanzan a 1,41 [1,21; 1,61].
  Con otros cortes en vez de 0,4 (no decide): 0,3, no concluyente; 0,6, no concluyente; 0,8, no concluyente.
- **B1. Hace falta lo que dejan los muertos:** no se puede evaluar: sin relevo en la serie principal.
- **B2. Con el suelo ya hecho no hay que esperar:** no se puede evaluar: sin relevo en la serie principal.
- **B3. Si pedir no sirve, no hay relevo** (se espera NO): NO.
- **D. También hay relevo tras una lava que borra parte de un tablero ya asentado:** SÍ.
- **E. Dos grupos separados a la vez en la tierra nueva:** NO (0 semillas; en el testigo, 6; de 12). El grupo intermedio llega como mucho a ser esta parte de los ocupantes: 0,44 [0,43; 0,46].

### B4. ¿Abren la puerta los primeros?

Los que piden X (sin mutación), con los que piden 0,1 sembrados entre ellos y sin ellos, hasta la franja 5. «Veces antes»: tiempo hasta esa franja sin ellos, dividido por el tiempo con ellos.

| X | velocidad con | velocidad solos | razón de velocidades | llegada con (miles de ciclos) | llegada solos | veces antes | no llegan: con, solos | veredicto | ¿al menos el doble de despacio solos? | veredicto con franja 3, 4 y 6 (no decide) |
|---|---|---|---|---|---|---|---|---|---|---|
| 0,5 | 0,66 [0,62; 0,69] | 0,63 [0,63; 0,64] | 1,03 [0,97; 1,09] | 49,7 [47,7; 51,7] | 42,8 [42,5; 43,0] | 0,86 [0,83; 0,90] | 0, 0 | da igual | no | no concluyente; no concluyente; da igual |
| 0,7 | 0,77 [0,72; 0,81] | 0,60 [0,59; 0,60] | 1,28 [1,22; 1,36] | 45,8 [44,4; 47,1] | 45,3 [45,0; 45,6] | 0,99 [0,96; 1,02] | 0, 0 | no concluyente | no | no concluyente; no concluyente; no concluyente |
| 0,9 | 0,88 [0,85; 0,92] | 0,51 [0,50; 0,51] | 1,74 [1,67; 1,82] | 43,3 [42,0; 44,7] | 52,9 [52,6; 53,2] | 1,22 [1,18; 1,26] | 0, 0 | abren la puerta | no | avanzan más deprisa, pero no está claro que lleguen antes; abren la puerta; abren la puerta |
| 1,1 | 0,91 [0,86; 0,95] | 0,41 [0,41; 0,42] | 2,18 [2,08; 2,30] | 44,5 [43,3; 45,7] | 64,3 [64,0; 64,5] | 1,45 [1,41; 1,49] | 0, 0 | abren la puerta | sí | abren la puerta; abren la puerta; abren la puerta |
| 1,3 | 0,99 [0,95; 1,02] | 0,30 [0,30; 0,30] | 3,31 [3,19; 3,43] | 44,6 [43,5; 45,7] | 87,4 [87,0; 87,8] | 1,96 [1,91; 2,01] | 0, 0 | abren la puerta | sí | abren la puerta; abren la puerta; abren la puerta |

### B5. ¿Es el suelo de los primeros lo que ayuda?

Los mismos primeros, dejando suelo al morir y sin dejarlo (en las dos tierras). Hasta la franja 5. Decide la llegada.

| X | velocidad con | velocidad con primeros que no dejan suelo | razón de velocidades | llegada con (miles de ciclos) | llegada con primeros que no dejan suelo | veces antes | no llegan | ¿es su suelo? |
|---|---|---|---|---|---|---|---|---|
| 0,7 | 0,77 [0,72; 0,81] | 0,88 [0,72; 1,04] | 0,90 [0,77; 1,05] | 45,8 [44,4; 47,1] | 90,0 [90,0; 90,0] | 1,97 [1,91; 2,03] | 0, 12 | SÍ |
| 1,1 | 0,91 [0,86; 0,95] | — [—; —] | — [—; —] | 44,5 [43,3; 45,7] | 90,0 [90,0; 90,0] | 2,02 [1,97; 2,08] | 0, 12 | SÍ |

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
| 1,1, borrada en el ciclo 30000 | 778 [773; 783] | 2155 [2153; 2156] | 12 de 12 | 1,00 [1,00; 1,01] | siguen avanzando solos |
| 1,1, borrada en el ciclo 5000 | 164 [161; 167] | 47 [-56; 149] | 0 de 12 | 7,23 [4,88; 10,69] | pierden terreno |
| 0,7, borrada en el ciclo 20000 | 730 [725; 736] | 2158 [2157; 2159] | 12 de 12 | 1,00 [0,99; 1,01] | siguen avanzando solos |

### C. Gradación de lo que dejan los muertos

| parte que queda | r/(1 − f), con el tope de luz | pedido al final | cambio en las últimas muestras | ¿sigue la cuenta? (±20 %) | parte de casillas con los que piden mucho | ¿mayoría? |
|---|---|---|---|---|---|---|
| 0,00 | 0,10 | 0,11 [0,11; 0,11] | 0,5 % | sí | 0,00 [0,00; 0,00] | no |
| 0,50 | 0,20 | 0,24 [0,23; 0,24] | -0,0 % | sí | 0,09 [0,08; 0,09] | no |
| 0,70 | 0,33 | 0,37 [0,37; 0,37] | -0,5 % | sí | 0,41 [0,40; 0,42] | no |
| 0,80 | 0,50 | 0,53 [0,52; 0,54] | -0,0 % | sí | 0,75 [0,74; 0,76] | sí |
| 0,90 | 1,00 | 1,09 [1,07; 1,11] | 2,1 % | sí | 0,99 [0,99; 0,99] | sí |
| 0,95 | 1,65 | 1,39 [1,36; 1,41] | 3,3 % | sí | 1,00 [1,00; 1,00] | sí |
