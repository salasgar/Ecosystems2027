# Experimento 30: cuentas posteriores a los datos

Hecho por herramientas/sucesion-posterior.mjs. **Nada de esto estaba previsto antes de simular ni decide ningún criterio.** Entre corchetes, el intervalo del 95 % entre semillas.

## 1. Hacia dónde cambian lo pedido y el testigo

Cambio medio, en las cinco franjas interiores, entre la llegada y el final.

| serie | semillas | cambio de lo pedido | sube en | cambio del testigo | sube en |
|---|---|---|---|---|---|
| base | 12 | 0,96 [0,94; 0,98] | 12 | 0,12 [0,04; 0,19] | 10 |
| lava | 12 | 0,64 [0,63; 0,66] | 12 | 0,00 [-0,18; 0,18] | 8 |
| restos-0.95 | 12 | 1,26 [1,24; 1,29] | 12 | 0,20 [0,08; 0,31] | 10 |
| restos-0.8 | 12 | 0,40 [0,39; 0,41] | 12 | 0,09 [-0,04; 0,21] | 6 |
| restos-0.7 | 12 | 0,25 [0,24; 0,25] | 12 | 0,10 [0,01; 0,19] | 9 |
| restos-0.5 | 12 | 0,12 [0,11; 0,12] | 12 | 0,04 [-0,04; 0,12] | 7 |
| restos-0 | 12 | -0,00 [-0,01; 0,00] | 6 | 0,04 [0,00; 0,07] | 10 |
| no-sirve | 12 | 0,00 [-0,00; 0,00] | 7 | 0,05 [-0,01; 0,12] | 7 |
| suelo-hecho | 12 | -0,80 [-0,83; -0,77] | 0 | 0,08 [-0,02; 0,18] | 8 |

## 2. El relevo del testigo

La misma definición que en el criterio A (en 4 de 5 franjas). «A tiempo»: el del testigo llega no más tarde que el de lo pedido en esa franja. Cuentan las franjas de todas las semillas.

| serie | semillas con relevo del testigo | con relevo del testigo a tiempo | franjas con relevo del testigo | de ellas, hacia arriba | retraso del testigo (miles de ciclos, media por semilla) |
|---|---|---|---|---|---|
| base | 9 de 12 | 1 | 47 de 60 | 17 | 46,1 [29,4; 62,9] |
| lava | 1 de 12 | 0 | 17 de 60 | 8 | 21,9 [8,2; 35,6] |
| restos-0.95 | 7 de 12 | 2 | 41 de 60 | 25 | 50,2 [27,6; 72,8] |
| restos-0.8 | 7 de 12 | 0 | 38 de 60 | 22 | 47,4 [32,3; 62,5] |
| restos-0.7 | 5 de 12 | 0 | 36 de 60 | 17 | 36,2 [26,0; 46,4] |
| restos-0.5 | 3 de 12 | 0 | 21 de 60 | 12 | 28,8 [21,1; 36,5] |
| restos-0 | 3 de 12 | 0 | 24 de 60 | 15 | 30,5 [17,0; 43,9] |
| no-sirve | 0 de 12 | 0 | 0 de 60 | 0 | — [—; —] |
| suelo-hecho | 3 de 12 | 0 | 26 de 60 | 14 | 16,7 [8,6; 24,8] |
| con-0.5 | 10 de 12 | 4 | 46 de 60 | 38 | 32,5 [24,9; 40,0] |
| solos-0.5 | 2 de 12 | 0 | 19 de 60 | 11 | 9,8 [3,2; 16,4] |
| con-0.7 | 9 de 12 | 2 | 45 de 60 | 37 | 34,0 [28,2; 39,9] |
| solos-0.7 | 1 de 12 | 0 | 15 de 60 | 9 | 8,8 [3,4; 14,1] |
| con-0.9 | 6 de 12 | 3 | 41 de 60 | 24 | 26,1 [21,8; 30,5] |
| solos-0.9 | 1 de 12 | 0 | 22 de 60 | 15 | 12,7 [7,1; 18,4] |
| con-1.1 | 8 de 12 | 3 | 40 de 60 | 29 | 27,5 [17,2; 37,8] |
| solos-1.1 | 4 de 12 | 0 | 29 de 60 | 14 | 16,2 [12,3; 20,1] |
| con-1.3 | 6 de 12 | 3 | 40 de 60 | 39 | 34,2 [28,3; 40,1] |
| solos-1.3 | 2 de 12 | 0 | 20 de 60 | 10 | 21,4 [8,1; 34,7] |
| mudos-0.7 | 1 de 12 | 0 | 19 de 60 | 8 | 33,2 [18,2; 48,2] |
| mudos-1.1 | 0 de 12 | 0 | 15 de 60 | 13 | 35,7 [22,7; 48,6] |

## 3. Lo que habrían medido B1 y B2

| serie | parte de casillas con los que piden mucho, al final | retraso del relevo (miles de ciclos) | retraso, de la semilla más corta a la más larga |
|---|---|---|---|
| base | 0,992 [0,990; 0,994] | 21,6 [20,9; 22,3] | 19,8 a 23,4 |
| lava | 0,946 [0,940; 0,953] | 21,6 [21,2; 22,0] | 20,4 a 22,6 |
| restos-0 | 0,000 [0,000; 0,000] | 66,0 [65,6; 66,5] | 64,8 a 67,0 |
| suelo-hecho | 0,936 [0,931; 0,940] | 0,0 [0,0; 0,0] | 0,0 a 0,0 |

## 4. Cuándo llegan los que piden X a cada franja

Miles de ciclos hasta tener la mitad de la franja (media de las semillas que llegan; entre paréntesis, cuántas no llegan).

| serie | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| con-0.5 | 12,8 | 23,5 | 32,2 | 41,2 | 49,7 | 56,4 |
| solos-0.5 | 4,9 | 14,0 | 23,8 | 33,0 | 42,8 | 52,2 |
| con-0.7 | 14,3 | 23,5 | 30,8 | 37,8 | 45,8 | 52,9 |
| solos-0.7 | 5,0 | 15,0 | 25,0 | 35,3 | 45,3 | 55,5 |
| con-0.9 | 16,1 | 23,4 | 30,0 | 36,7 | 43,3 | 49,3 |
| solos-0.9 | 5,5 | 17,5 | 29,2 | 41,0 | 52,9 | 64,8 |
| con-1.1 | 17,8 | 25,0 | 31,4 | 38,1 | 44,5 | 50,5 |
| solos-1.1 | 6,2 | 20,8 | 35,2 | 49,8 | 64,3 | 78,3 |
| con-1.3 | 20,3 | 26,7 | 33,2 | 38,9 | 44,6 | 50,2 |
| solos-1.3 | 7,0 | 27,8 | 47,3 | 67,6 | 87,4 | 107,5 |
| mudos-0.7 | 61,3 | — (12) | — (12) | — (12) | — (12) | — (12) |
| mudos-1.1 | — (12) | — (12) | — (12) | — (12) | — (12) | — (12) |

## 5. `mudos` frente a `solos`

| X | llegada a la franja 5 con primeros que no dejan suelo | llegada solos | razón | en `mudos`, casillas de los que piden X al final: tierra vieja | tierra nueva |
|---|---|---|---|---|---|
| 0,7 | 12 de 12 no llegan en 90 000 ciclos | 45,3 [45,0; 45,6] | más de 1,97 | 718 [717; 719] | 268 [255; 281] |
| 1,1 | 12 de 12 no llegan en 90 000 ciclos | 64,3 [64,0; 64,5] | más de 1,39 | 699 [692; 706] | 56 [48; 64] |

## 6. Lo pedido y el suelo en las franjas interiores, a lo largo del tiempo

| serie | ciclo | pedido | suelo |
|---|---|---|---|
| base | 5000 | 0,12 [0,11; 0,13] | 0 [0; 1] |
| base | 10000 | 0,15 [0,14; 0,15] | 32 [28; 37] |
| base | 20000 | 0,21 [0,20; 0,21] | 354 [338; 370] |
| base | 30000 | 0,35 [0,34; 0,36] | 879 [862; 897] |
| base | 40000 | 0,48 [0,46; 0,49] | 1337 [1322; 1352] |
| base | 50000 | 0,59 [0,57; 0,61] | 1716 [1686; 1746] |
| base | 60000 | 0,69 [0,67; 0,71] | 1987 [1943; 2031] |
| base | 80000 | 0,84 [0,82; 0,86] | 2335 [2270; 2401] |
| base | 100000 | 0,96 [0,94; 0,98] | 2477 [2401; 2552] |
| base | 120000 | 1,05 [1,03; 1,07] | 2435 [2349; 2522] |
| base | 150000 | 1,09 [1,07; 1,12] | 2278 [2208; 2349] |
| restos-0.95 | 5000 | 0,13 [0,12; 0,14] | 0 [0; 1] |
| restos-0.95 | 10000 | 0,15 [0,14; 0,16] | 36 [31; 40] |
| restos-0.95 | 20000 | 0,21 [0,20; 0,22] | 405 [389; 420] |
| restos-0.95 | 30000 | 0,36 [0,35; 0,37] | 1044 [1026; 1062] |
| restos-0.95 | 40000 | 0,50 [0,49; 0,51] | 1678 [1655; 1701] |
| restos-0.95 | 50000 | 0,63 [0,61; 0,64] | 2270 [2237; 2303] |
| restos-0.95 | 60000 | 0,75 [0,73; 0,76] | 2827 [2788; 2867] |
| restos-0.95 | 80000 | 0,95 [0,93; 0,98] | 3783 [3733; 3833] |
| restos-0.95 | 100000 | 1,13 [1,10; 1,16] | 4577 [4490; 4664] |
| restos-0.95 | 120000 | 1,27 [1,25; 1,29] | 5274 [5196; 5352] |
| restos-0.95 | 150000 | 1,41 [1,38; 1,44] | 6176 [6072; 6280] |
| suelo-hecho | 5000 | 1,45 [1,41; 1,48] | 441 [434; 448] |
| suelo-hecho | 10000 | 1,20 [1,17; 1,23] | 416 [401; 431] |
| suelo-hecho | 20000 | 0,83 [0,81; 0,84] | 552 [531; 572] |
| suelo-hecho | 30000 | 0,70 [0,69; 0,72] | 826 [801; 850] |
| suelo-hecho | 40000 | 0,69 [0,68; 0,71] | 1126 [1095; 1158] |
| suelo-hecho | 50000 | 0,72 [0,71; 0,73] | 1400 [1374; 1426] |
| suelo-hecho | 60000 | 0,76 [0,75; 0,77] | 1633 [1605; 1662] |
| lava | 5000 | 0,14 [0,06; 0,22] | 0 [-0; 0] |
| lava | 10000 | 0,22 [0,17; 0,27] | 7 [4; 10] |
| lava | 20000 | 0,20 [0,19; 0,21] | 197 [168; 226] |
| lava | 30000 | 0,30 [0,29; 0,31] | 685 [639; 732] |
| lava | 40000 | 0,44 [0,43; 0,45] | 1177 [1131; 1223] |
| lava | 50000 | 0,56 [0,54; 0,58] | 1564 [1524; 1605] |
| lava | 60000 | 0,67 [0,65; 0,68] | 1875 [1836; 1915] |
| lava | 80000 | 0,83 [0,81; 0,84] | 2262 [2227; 2297] |

## 7. Tierra vieja borrada pronto

Casillas de los que piden 1,1 en la tierra nueva al final, por semilla: 0, 0, 0, 560, 0, 0, 0, 0, 0, 0, 0, 0.
En `tras-5000-1.1`, en todo el tablero: 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 731, 0.

## 8. El relevo según lo que dure la simulación

`lava` y `restos-0` duran 80 000 ciclos, y `base`, 150 000. Cada serie, cortada en ese ciclo: semillas (de 12) con relevo de lo pedido y del testigo, franjas (de 60) con relevo del testigo, y lo que diría el criterio A.

| serie | cortada en el ciclo | relevo de lo pedido | relevo del testigo | franjas con relevo del testigo | criterio A |
|---|---|---|---|---|---|
| base | 60000 | 12 | 3 | 29 | SÍ |
| base | 80000 | 12 | 3 | 33 | SÍ |
| base | 100000 | 12 | 6 | 38 | no concluyente |
| base | 110000 | 12 | 8 | 42 | no concluyente |
| base | 130000 | 12 | 9 | 45 | no concluyente |
| base | 150000 | 12 | 9 | 47 | no concluyente |
| lava | 60000 | 12 | 0 | 13 | SÍ |
| lava | 80000 | 12 | 1 | 17 | SÍ |
| restos-0 | 60000 | 0 | 2 | 19 | NO |
| restos-0 | 80000 | 0 | 3 | 24 | NO |

## 9. Los colonos que piden 1,1, donde los primeros llevan 5000 ciclos

Casillas de las que se miden; media de las 12 semillas.

| ciclos desde que llegan | 12 colonos: los que piden 1,1 | 12 colonos: los primeros | 1440 colonos: los que piden 1,1 | 1440 colonos: los primeros |
|---|---|---|---|---|
| 0 | 12,0 | 2846,1 | 1440,0 | 1430,1 |
| 1000 | 5,3 | 2850,0 | 1197,7 | 1656,1 |
| 2000 | 1,6 | 2855,9 | 1062,0 | 1797,3 |
| 3000 | 0,7 | 2857,3 | 966,8 | 1892,3 |
| 5000 | 2,1 | 2854,9 | 920,7 | 1945,4 |
| 10000 | 3,9 | 2853,3 | 1321,0 | 1549,3 |
| 30000 | 60,9 | 2795,4 | 2817,9 | 57,1 |

## 10. Cuánta roca está ocupada en `base` (%)

| ciclo | semilla 1, la de la app | las 12 |
|---|---|---|
| 5000 | 20 | 18 [16; 19] |
| 10000 | 46 | 43 [41; 45] |
| 14000 | 66 | 64 [62; 66] |
| 15000 | 71 | 69 [67; 71] |
| 18000 | 86 | 85 [83; 87] |
| 20000 | 97 | 95 [94; 97] |
| 25000 | 100 | 100 [100; 100] |
