# Experimento 5, tanda 2: análisis

Generado por `analisis/analiza.mjs --tanda 2` a partir de `resultados/tanda-2/`. 6 semillas, 40 años, 2 disposiciones más el control.
Diferencias: disposición menos control, con la misma semilla y medidas con las mismas regiones. «Signos»: semillas en que la diferencia es positiva y negativa. «¿Efecto?»: sí, si las seis van en el mismo sentido (prueba de los signos, p = 0,03).

## Extinciones

Ninguna: en las 18 simulaciones la población llega viva al año 40.

## Valores medios (media de las seis semillas)

| Tablero | Organismos (últimos 10 años) | Estrategias en el tablero | Estrategias por región | Separación de los testigos, año 1 | Año 40 | Depredación por organismo y año |
|---|---:|---:|---:|---:|---:|---:|
| Sin barreras, regiones de 16 | 26444 | 8,21 | 3,06 | 0,48 | 0,37 | 43,191 |
| Regiones de 16, hueco 4 % | 22157 | 5,04 | 1,28 | 0,88 | 0,91 | 27,883 |
| Sin barreras, regiones de 8 | 26444 | 8,20 | 2,30 | 0,62 | 0,47 | 43,191 |
| Regiones de 8, hueco 8 % | 20136 | 5,22 | 1,09 | 0,91 | 0,95 | 11,417 |

En el control, las estrategias en el tablero cambian un poco con el lado porque no cuentan los organismos que están en sitio de pared.

## Pregunta 1: estabilidad

### Estrategias en el tablero, media de los últimos 10 años (medida principal)

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | +0,72 | −3,69 | −3,72 | −3,95 | −2,88 | −4,35 | −2,98 ± 1,97 | 1+ 5− | no |
| Regiones de 16, hueco 4 % | −5,17 | −4,15 | −1,26 | −3,41 | −4,57 | −0,5 | −3,18 ± 1,98 | 0+ 6− | **sí** |

### Estrategias por región, media de los últimos 10 años

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | −1,15 | −1,20 | −1,11 | −1,43 | −1,08 | −1,32 | −1,21 ± 0,14 | 0+ 6− | **sí** |
| Regiones de 16, hueco 4 % | −1,74 | −1,88 | −1,44 | −2,12 | −1,75 | −1,72 | −1,77 ± 0,23 | 0+ 6− | **sí** |

### Cuántas veces más estrategias hay en el tablero que en una región, últimos 10 años (exploratorio)

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | +3,89 | +0,76 | +0,22 | +0,86 | +1,21 | +0,33 | +1,21 ± 1,43 | 6+ 0− | **sí** |
| Regiones de 16, hueco 4 % | −0,69 | +0,91 | +1,80 | +1,71 | +0,29 | +2,83 | +1,14 ± 1,31 | 5+ 1− | no |

### Estrategias en el tablero, por tramos de años (exploratorio; media de las seis semillas)

| Tablero | 0-1 | 1-5 | 5-10 | 10-20 | 20-30 | 30-40 |
|---|---:|---:|---:|---:|---:|---:|
| Sin barreras | 5,78 | 6,50 | 7,40 | 7,77 | 8,02 | 8,21 |
| Regiones de 8, hueco 8 % | 6,42 | 5,79 | 5,37 | 5,53 | 5,35 | 5,22 |
| Regiones de 16, hueco 4 % | 6,01 | 6,05 | 5,80 | 5,51 | 5,42 | 5,04 |

### Año en que cada tipo baja del 0,1 % y no vuelve a superarlo

Media de las seis semillas; «—» si no baja en ninguna. Entre paréntesis, en cuántas no baja. Diferencias: en cuántas semillas baja más tarde (+) o antes (−) que en el control; no bajar cuenta como más tarde que cualquier año.

| Tablero | planta | cazador | acorazado | mixto |
|---|---:|---:|---:|---:|
| Sin barreras | 12,03 (1) | — | — | — |
| Regiones de 8, hueco 8 % | 3,57 · 1+ 3− | 37,21 (3) · 0+ 3− | — · 0+ 0− | — · 0+ 0− |
| Regiones de 16, hueco 4 % | 4,23 · 2+ 3− | 30,25 (4) · 0+ 2− | — · 0+ 0− | — · 0+ 0− |

### Muertes por depredación por organismo y año, años 0-40

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | −27,845 | −38,720 | −5,580 | −46,423 | −30,340 | −41,735 | −31,774 ± 15,321 | 0+ 6− | **sí** |
| Regiones de 16, hueco 4 % | −29,362 | −32,251 | +2,104 | −25,163 | −15,371 | +8,196 | −15,308 ± 17,793 | 2+ 4− | no |

### Muertes por depredación por organismo y año, por tramos (exploratorio)

| Tablero | 0-5 | 5-10 | 10-20 | 20-40 |
|---|---:|---:|---:|---:|
| Sin barreras | 105,927 | 70,286 | 37,308 | 24,481 |
| Regiones de 8, hueco 8 % | 25,759 | 11,616 | 10,772 | 8,207 |
| Regiones de 16, hueco 4 % | 61,212 | 31,205 | 26,794 | 19,145 |

### Muertes por depredación por organismo y año, años 0-5 (exploratorio)

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | −68,176 | −112,505 | −68,704 | −106,337 | −36,553 | −88,733 | −80,168 ± 29,614 | 0+ 6− | **sí** |
| Regiones de 16, hueco 4 % | −67,644 | −40,042 | +1,980 | −83,960 | −30,899 | −47,728 | −44,716 ± 31,372 | 1+ 5− | no |

### Muertes por depredación por organismo y año, años 20-40 (exploratorio)

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | −19,786 | −13,910 | +13,560 | −25,183 | −29,316 | −23,015 | −16,275 ± 16,277 | 1+ 5− | no |
| Regiones de 16, hueco 4 % | −22,895 | −20,457 | +7,380 | −5,620 | −5,996 | +15,569 | −5,336 ± 15,820 | 2+ 4− | no |

### Año de la paz armada: desde él, todos los años con menos de 0,1 muertes por depredación por organismo (exploratorio)

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | 0 | 0 | 0 | 0 | 0 | 0 | 0 ± 0 | 0+ 0− | no |
| Regiones de 16, hueco 4 % | 0 | −2 | 0 | 0 | 0 | 0 | −0,3 ± 0,9 | 0+ 1− | no |

### Reparto medio A / F / D, últimos 10 años (exploratorio)

| Tablero | A | F | D |
|---|---:|---:|---:|
| Sin barreras | 8,72 | 36,40 | 24,08 |
| Regiones de 8, hueco 8 % | 11,87 | 38,94 | 16,95 |
| Regiones de 16, hueco 4 % | 12,28 | 38,07 | 16,89 |

### Organismos, media de los últimos 10 años (exploratorio: cuánto sitio quitan las paredes)

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | −4360 | −7556 | −6835 | −7302 | −4534 | −7257 | −6307 ± 1533 | 0+ 6− | **sí** |
| Regiones de 16, hueco 4 % | −1595 | −6039 | −5195 | −2760 | −4076 | −6056 | −4287 ± 1915 | 0+ 6− | **sí** |

## Pregunta 4: deriva

### Separación de los testigos (media de los cuatro) en el año 40 (medida principal)

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | +0,6 | +0,35 | +0,59 | +0,52 | +0,48 | +0,34 | +0,48 ± 0,12 | 6+ 0− | **sí** |
| Regiones de 16, hueco 4 % | +0,59 | +0,48 | +0,65 | +0,63 | +0,53 | +0,38 | +0,54 ± 0,11 | 6+ 0− | **sí** |

### Separación de los testigos por año (media de las seis semillas)

| Tablero | Año 1 | Año 10 | Año 20 | Año 30 | Año 40 |
|---|---:|---:|---:|---:|---:|
| Sin barreras, regiones de 16 | 0,48 | 0,36 | 0,39 | 0,37 | 0,37 |
| Regiones de 16, hueco 4 % | 0,88 | 0,87 | 0,89 | 0,9 | 0,91 |
| Sin barreras, regiones de 8 | 0,62 | 0,46 | 0,51 | 0,49 | 0,47 |
| Regiones de 8, hueco 8 % | 0,91 | 0,96 | 0,95 | 0,95 | 0,95 |

### Fundadores: separación de los testigos en el año 1

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | +0,34 | +0,24 | +0,31 | +0,42 | +0,31 | +0,15 | +0,3 ± 0,098 | 6+ 0− | **sí** |
| Regiones de 16, hueco 4 % | +0,45 | +0,32 | +0,4 | +0,53 | +0,44 | +0,28 | +0,4 ± 0,098 | 6+ 0− | **sí** |

### Deriva: lo que crece la separación de los testigos del año 1 al 40

| Disposición | s1 | s2 | s3 | s4 | s5 | s6 | Media ± IC 95 % | Signos | ¿Efecto? |
|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| Regiones de 8, hueco 8 % | +0,26 | +0,11 | +0,28 | +0,094 | +0,17 | +0,19 | +0,18 ± 0,081 | 6+ 0− | **sí** |
| Regiones de 16, hueco 4 % | +0,14 | +0,17 | +0,25 | +0,096 | +0,087 | +0,099 | +0,14 ± 0,065 | 6+ 0− | **sí** |

### Crecimiento del año 1 al 40, sin restar el control (media ± IC 95 %, signos)

| Tablero | Crecimiento | Signos |
|---|---:|:---:|
| Sin barreras, regiones de 16 | −0,11 ± 0,085 | 0+ 6− |
| Regiones de 16, hueco 4 % | +0,028 ± 0,063 | 4+ 2− |
| Sin barreras, regiones de 8 | −0,14 ± 0,1 | 0+ 6− |
| Regiones de 8, hueco 8 % | +0,041 ± 0,038 | 6+ 0− |

### Genes de verdad frente a su testigo, año 40

Separación del gen menos la de su testigo, en el mismo tablero (media ± IC 95 %, signos). Negativo: el gen se separa menos que su testigo, la selección lo sujeta.

| Tablero | vel | cap | umbral | reserva |
|---|---:|---:|---:|---:|
| Sin barreras, regiones de 16 | −0,037 ± 0,14 (2+ 4−) | −0,18 ± 0,17 (0+ 6−) | +0,1 ± 0,14 (5+ 1−) | −0,14 ± 0,15 (1+ 5−) |
| Regiones de 16, hueco 4 % | −0,054 ± 0,15 (3+ 3−) | −0,067 ± 0,11 (1+ 5−) | −0,02 ± 0,041 (2+ 4−) | −0,27 ± 0,12 (0+ 6−) |
| Sin barreras, regiones de 8 | −0,029 ± 0,14 (2+ 4−) | −0,17 ± 0,18 (1+ 5−) | +0,092 ± 0,14 (5+ 1−) | −0,12 ± 0,15 (1+ 5−) |
| Regiones de 8, hueco 8 % | +0,014 ± 0,045 (3+ 3−) | −0,027 ± 0,042 (2+ 4−) | −0,029 ± 0,021 (1+ 5−) | −0,1 ± 0,059 (0+ 6−) |

### Genes del reparto frente a la media de los testigos, año 40 (exploratorio)

El ataque y la defensa no tienen testigo propio: se restan de la media de los cuatro que hay. Positivo: las regiones se diferencian más en ese gen que en los que no hacen nada (media ± IC 95 %, signos).

| Tablero | ataque | defensa | ataque2 | defensa2 |
|---|---:|---:|---:|---:|
| Sin barreras, regiones de 16 | −0,17 ± 0,19 (1+ 5−) | −0,026 ± 0,21 (3+ 3−) | −0,18 ± 0,12 (0+ 6−) | −0,09 ± 0,16 (2+ 4−) |
| Regiones de 16, hueco 4 % | −0,055 ± 0,12 (2+ 4−) | +0,019 ± 0,084 (4+ 2−) | −0,041 ± 0,12 (3+ 3−) | −0,054 ± 0,091 (2+ 4−) |
| Sin barreras, regiones de 8 | −0,19 ± 0,21 (1+ 5−) | −0,033 ± 0,23 (3+ 3−) | −0,19 ± 0,14 (1+ 5−) | −0,11 ± 0,16 (2+ 4−) |
| Regiones de 8, hueco 8 % | +0,025 ± 0,018 (6+ 0−) | +0,018 ± 0,016 (5+ 1−) | +0,019 ± 0,014 (6+ 0−) | +0,02 ± 0,021 (5+ 1−) |

### Separación de los genes de verdad en el año 40, menos el control (media ± IC 95 %, signos)

| Disposición | vel | cap | umbral | reserva | ataque | defensa | ataque2 | defensa2 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Regiones de 8, hueco 8 % | +0,55 ± 0,088 (6+ 0−) | +0,55 ± 0,043 (6+ 0−) | +0,4 ± 0,17 (6+ 0−) | +0,51 ± 0,066 (6+ 0−) | +0,7 ± 0,11 (6+ 0−) | +0,53 ± 0,18 (6+ 0−) | +0,69 ± 0,13 (6+ 0−) | +0,61 ± 0,16 (6+ 0−) |
| Regiones de 16, hueco 4 % | +0,57 ± 0,2 (6+ 0−) | +0,58 ± 0,099 (6+ 0−) | +0,44 ± 0,15 (6+ 0−) | +0,44 ± 0,11 (6+ 0−) | +0,66 ± 0,23 (6+ 0−) | +0,59 ± 0,23 (6+ 0−) | +0,69 ± 0,16 (6+ 0−) | +0,58 ± 0,1 (6+ 0−) |

## Preguntas 2 y 3: huecos y tamaños

Diferencias entre dos disposiciones con la misma semilla (la primera menos la segunda): media ± IC 95 % y signos. Los huecos se comparan dentro de un mismo tamaño de región (limpio: la pared apenas cambia). Los tamaños, con el mismo hueco (mezcla aislar con quitar sitio).

| Comparación | Estrategias en el tablero | Estrategias por región | Testigos, año 40 | Testigos, año 1 | Crecimiento 1→40 | Depredación | Organismos |
|---|---:|---:|---:|---:|---:|---:|---:|
Sin comparaciones: en esta tanda no hay dos disposiciones con el mismo tamaño de región ni con el mismo hueco.

