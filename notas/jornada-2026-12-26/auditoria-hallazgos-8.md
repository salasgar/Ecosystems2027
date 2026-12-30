# Auditoría de los hallazgos del experimento 8 (8.1 a 8.25)

26-12-2026, sobre `main` en `4a5b014`. Solo lectura: no se ha simulado nada ni se ha tocado el repositorio.

## Resumen

1. **Las cifras son correctas.** Casi todas las cifras principales se han recalculado con guiones propios a partir de los CSV, o se han comprobado contra las tablas por semilla de los informes, y coinciden. Lo que falla es lo que se dice con ellas.
2. **De los 25 hallazgos numerados: 4 sólidos** (8.3, 8.8, 8.18, 8.25), **17 se sostienen con matices** y **4 dicen más que los datos** (8.9, 8.11, 8.19, 8.20). De los tres resultados sin número (umbral de parentesco): uno sólido, uno con matices y uno no comprobable.
3. **Problema 1 (8.20): el control no podía dar otra cosa.** Con los tóxicos por igual, las cuatro zonas son idénticas, y un «nicho» es la lista de zonas donde se puede vivir: solo caben «todas» o «ninguna». «Un solo nicho» sale por definición.
4. La conclusión de fondo de 8.20 sí se sostiene con otras medidas que ya están guardadas (resistencia según la zona, clases, distancia genética). Hay que cambiar la prueba, no la idea.
5. **Problema 2 (8.19): las «5 o 6 semillas de 6» no son semillas con especialistas de los dos tóxicos.** Los dos a la vez, en más de la mitad de las muestras, están en 3 (75 letras), 3 (102), 4 (150) y 5 (300). Con 75 y 102 letras no se cumple el criterio fijado de antemano, en su lectura estricta.
6. **Problema 3 (8.10, 8.11, 8.13, 8.21): la longitud cambia dos cosas a la vez,** el sitio y la facilidad de encontrar un código nuevo. La ficha lo reconoce; `HALLAZGOS.md`, no. Y todo sale de una sola tabla de código, que es de las más difíciles.
7. Otros de peso: 8.12 calla que el criterio de biodiversidad fijado se cumplió con 5 de las 6 longitudes, y que hay oleadas de cazadores de hasta el 83 %; en 8.7, la base también llega a la secuencia entera (2 semillas de 4).
8. «1 de cada 99 600» y «de cada 34 millones» son un **cálculo**, no un muestreo, y están bien. «15 veces menos» compara una mediana con una media: comparando lo mismo con lo mismo son entre 10 y 13.
9. Las simulaciones más útiles: la tercera parte con las tablas de código 1 y 2, que contestan a la vez a la dependencia de la tabla y al problema 3 (unos 100 minutos).
10. Buena parte de los arreglos son de redacción y no necesitan máquina.

**Cómo leer los números.** ± es el error típico entre semillas. «p» es de una prueba de permutaciones entre semillas o de Fisher; ninguna estaba prevista y no están corregidas por hacer muchas: son una orientación. «IC» es el intervalo del 95 %.

## Tabla

«Recalculado»: **sí** = desde el CSV, el JSON o por cálculo propio; **informe** = comprobado en la tabla por semilla del `.txt`, porque el dato crudo no está guardado; **parcial** = el CSV guardado no llega (en la tercera parte lleva 1 muestra de cada 20).

### Primera parte

| Nº | Afirmación | Clase | Semillas | Recalculado | Matiz |
|---|---|---|---|---|---|
| 8.1 | La vida se enciende sola y dura 40 años | Matices | 6 + 4 | Sí: 1 de 99 625; mediana 6 551 | Los 40 años son de 4 semillas del tablero pequeño. 15 veces → 10-13 |
| 8.2 | Cuanto más improbable, más se nota la selección | Matices | 6 por luz | Sí: 113 y 763 con la cuenta de la ficha | Con medias, 88 [58-147] y 690 [430-1 210]. Luz 2,1: solo cuenta las que se encienden |
| 8.3 | Hace falta herencia | **Sólido** | 6 por luz | Informe: 0 de 6 y 0 de 6 | Probado con luz 6 y 4 |
| 8.4 | La clonación ahorra diez veces | Matices | 6 + 6 | Informe: 65 590 / 6 551 | Solo con luz 4. IC del cociente: 3,5 a 29 |
| 8.5 | Un solo fundador con luz 4 o menos | Matices | 21 de 21 | Informe | Con clones y la tabla de la nota. Sin clones o con otras tablas, no siempre |
| 8.6 | Lo que no sirve no se selecciona | Matices | 1 de 39 | Informe | «No sube» se apoya en una población y un año |
| 8.7 | Con el tablero lleno la mejora se para | Matices | 4 + 4 | Sí: 9,1 → 9,1 y 8,2 → 11,5 | La base también llega al nivel 14. Diez veces más nacimientos |
| 8.8 | El gen se conserva y el resto deriva | **Sólido** | 4 | Informe: 44,2 %; ≥ 99 % | Una tabla, una mortalidad |
| 8.9 | No depende de la secuencia ni de la mutación | **Dice más** | 6 por caso | Informe | Se enciende siempre, pero el esfuerzo cambia 155 veces con la tabla y 5 con la mutación |

### Segunda parte

| Nº | Afirmación | Clase | Semillas | Recalculado | Matiz |
|---|---|---|---|---|---|
| 8.10 | Las capacidades compiten por el sitio | Matices | 6 por caso | Sí: 15,1 → 36,9; 5,4 → 10,9 | Sitio y facilidad de encontrar códigos, sin separar |
| 8.11 | Con poco sitio, todos renuncian a lo mismo | **Dice más** | 6 por caso | Sí: 1,1 y 3,5 | Con 34 letras, la reproducción va de 0 a 9,9 según la semilla |
| 8.12 | No da formas de vida distintas | Matices | 6 por caso | Sí: 99,9 %; ≤ 0,7 % | Criterio fijado, cumplido en 5 de 6 longitudes. Oleadas de cazadores |
| 8.13 | Más tipos con el cromosoma largo | Matices | 18 y 12 | Sí: 1,57 ± 0,07 y 2,14 ± 0,19 (p < 0,001) | Cuenta códigos. Lo sostienen los extremos (34 y 300) |
| 8.14 | Todos los tipos salen del ataque y la defensa | Matices | 12 | Sí: 1,01 y 1,02 | Con 34, 68 y 300 letras hay también diferencias de movilidad o reproducción |
| 8.15 | Qué se selecciona | Matices | 6 por caso | Sí | Reproducción con 34 letras: 3,5 ± 1,6. Movilidad: no concluyente en dos casos |
| 8.16 | Dos estados: paz y todos contra todos | Matices | 36 + 12 | Sí: 3 de 36, 11 de 12 | 3 de 18 frente a 0 de 18: p = 0,23. Umbral puesto después |
| 8.17 | Al comerse, menos tipos y mejor fotosíntesis | Matices | 6 + 6, dos veces | Sí: p de 0,004 a 0,02 | Compara dos reglas de combate, no dos estados |
| 8.18 | Puede extinguirse | **Sólido** | 1 de 52 | Sí | IC 0,05-10 %. Frente a 0 de 130, p = 0,29 |

### Tercera parte

| Nº | Afirmación | Clase | Semillas | Recalculado | Matiz |
|---|---|---|---|---|---|
| 8.19 | Un tablero desigual da formas de vida distintas | **Dice más** | 6 por longitud | Sí: 5, 5, 5 y 6 | Los dos especialistas a la vez: 3, 3, 4 y 5 |
| 8.20 | Lo da el tablero desigual, no las capacidades | **Dice más** | 6 + 6 | Informe: 1,04 y 1,03 | La medida no podía dar otra cosa |
| 8.21 | La falta de sitio no la favorece: es al revés | Matices | 6 por longitud | Informe: 1,02 → 3,42 | 75, 102 y 150 no se distinguen. Misma confusión que 8.10 |
| 8.22 | Hay especialistas aunque quepa todo | Matices | 6 | Informe: 23 ± 8 % | Los generalistas crecen con los años. La causa no está medida |
| 8.23 | El cuarto con dos tóxicos, solo con 300 letras | Matices | 2 de 6 | Informe: 89 % y 96 % | IC de 2 de 6: 4-78 %. En 100 años |
| 8.24 | La depredación puede deshacer la diversidad | Matices | 24 y 12 | Parcial: 8 de 46 y 0 de 22 | Zonas no independientes; 51, 102 y 300 letras sin control |
| 8.25 | Hace falta tiempo | **Sólido** | 24 + 12 | Parcial: de 7 a 100 | Descriptivo |

### Resultados sin número

| Resultado | Clase | Semillas | Recalculado | Matiz |
|---|---|---|---|---|
| Umbral de parentesco (ficha, 961-992) | Matices | 6 por caso | Sí | «No aumenta» sin intervalo: con luz 4 no se puede descartar casi nada |
| Duración de los cazadores, luz 4 (1020-1048) | **Sólido** | 8 | Sí, desde los JSON: −6,0, −4,6, −2,6 y −3,6 | Plan guardado en git antes de los datos |
| Lo mismo, luz 8 (1068-1094) | **No comprobable** | 8 | No: los datos por linaje no se guardaron | El resumen es coherente. Se rehace con la orden de la línea 1064, semillas 1 a 10 |

**Varios tipos de ataque:** en `main` la opción está «sin corridas» (ficha, 1135). Los hallazgos 8.26 a 8.30 solo están en la rama `experimento-8`; no se han auditado.

## ¿Se fijaron los criterios antes de ver los datos?

- **Primera parte:** no consta ningún criterio previo.
- **Segunda parte:** la ficha dice que sí, pero criterios y resultados entraron en git en el mismo commit (`c6e706a`). No se puede comprobar.
- **Tercera parte:** sí. Están en `64fbaea` y `542f3df` (00:36) y los resultados en `663efe4` (02:53).
- **Parentesco y duración de cazadores:** sí (`9769ea1`, `dcb28de`, `b9fcacf`, anteriores a sus resultados).
- **Análisis posteriores que la ficha marca y `HALLAZGOS.md` no:** las rachas de más de diez años (8.16) y las zonas que se vacían y los años en que se pueblan (8.24 y 8.25).

## Las cifras «1 de cada…»

Salen de `herramientas/cromosoma-al-azar.mjs`: enumera los 2¹³ aciertos y fallos posibles del gen y multiplica por las 150 posiciones. No hay muestreo ni error estadístico.

- **Rehecho aparte:** 1 de 99 625 (luz 4), 1 de 1,654 millones (3), 1 de 34,3 millones (2,4) y 1 de 1 034 millones (2,1). Coincide.
- **Con un sorteo independiente de 6 millones de cromosomas:** luz 20, 1 de 46; luz 10, 1 de 204 ± 1; luz 6, 1 de 3 263 ± 76; luz 4, 1 de 85 700 ± 10 200 (70 aciertos). Todo compatible.
- **La única aproximación** (tratar las posiciones como independientes) no se nota en estas cifras.
- **Dependen de la tabla.** Con luz 4 y las tablas 1 a 6: 1 de 8 336, 1 666, 382, 2 457, 1 578 y 1,07 millones.

## Hallazgo por hallazgo

Las líneas de `HALLAZGOS.md` se citan como H; las de `08-cromosoma-circular/EXPERIMENTO.md`, como F.

### 8.1 · Matices (H 154-157, F 422-425)

- «Dura al menos 40 años» va detrás de «en las 6 semillas (y en las 4 del tablero de 128 × 64)». Solo se siguieron 40 años las semillas 1 a 4 del tablero pequeño (`largo-g4.txt`). Las demás se pararon un año después de encenderse.
- «15 veces menos» divide la media esperada al azar (99 600) entre la mediana observada (6 551). Media con media: 12,7 [9,5-18]. Mediana con mediana: 10,5. La ficha lo avisa (F 462-464); `HALLAZGOS.md`, no.
- En el tablero grande la mediana es de 10 462, y el ahorro de medias, 8,3.

**Propuesta:** «…aparece una población que cría y se mantiene sin reponer. Las cuatro que se siguieron 40 años, en el tablero pequeño, duraron todo ese tiempo. Un cromosoma al azar cubre gastos 1 vez de cada 99 600; hicieron falta 6 551 organismos de mediana, entre 10 y 13 veces menos que sorteando.»

### 8.2 · Matices (H 158-161)

- La tendencia es clara: con medias, el ahorro es de 1,6 [0,9-3,9] con luz 6, 12,7 con luz 4, 88 con luz 3 y 690 con luz 2,4.
- Con luz 2,1, «unos 100 000 organismos» es la mediana de las tres semillas que se encendieron. Las otras tres habían creado 98 927, 108 277 y 330 923 sin encenderse. Contándolas, la estimación es de unos 330 000 organismos por encendido, y el ahorro, de unas 3 100 veces, no 10 000 (F 299).
- Con luz 3 y 2,4 se compara con el cálculo; no hay simulaciones sin clones.

**Propuesta:** «Con luz 3 hacen falta unas 90 veces menos organismos que sorteando; con luz 2,4, unas 700. Con luz 2,1 […] se enciende en 3 de 6 semillas en 20 años; contando las que no, sale a un encendido por cada 330 000 organismos creados.»

### 8.4 · Matices (H 165-167)

- Con luz 4 el efecto es claro: las seis semillas con clones crean menos organismos que cualquiera de las seis sin ellos. El tamaño, no tanto: el IC del cociente va de 3,5 a 29.
- Con luz 6, 10 y 20 no se nota diferencia (F 328), y el titular no lo dice.

**Propuesta de titular:** «La clonación no es imprescindible y, cuando el cromosoma bueno es raro (luz 4), ahorra unas diez veces (entre 3 y 30).»

### 8.5 · Matices (H 168-169)

Es cierto en las 21 semillas encendidas de `luz-gG` con luz 4 o menos. Pero con luz 4, un año después, quedan dos fundadores o más en 2 de 6 semillas sin clones, en las 6 con la tabla 3, en 2 con la tabla 5, en 1 con la 2, en 1 con la 4 y en 1 con mutación 0,03. Depende de lo raro que sea el cromosoma viable, no de la luz.

**Propuesta:** «Cuando el cromosoma viable es muy raro, toda la población desciende de un solo organismo al azar: un único fundador en todas las semillas con luz 4 o menos, con clones y la secuencia de la nota.»

### 8.6 · Matices (H 170-172)

- 1 de 39 es lo que se espera por azar (3,5 % de los cromosomas llevan el código: 1,4 de 39).
- «Su nivel no sube» se apoya en una población (nivel 2,9) mirada un año después. Hay una prueba mejor sin usar: con las tablas 1 a 6, en 23 de 36 semillas lleva el código más del 80 % de la población, con niveles de 1,1 a 4,4. También a un año.

**Propuesta:** añadir «Con otras tablas, en las que el código es corriente, lo lleva casi toda la población en 23 de 36 semillas, pero su nivel se queda entre 1 y 4,4 mientras el de la fotosíntesis pasa de 7 (un año después de encenderse).»

### 8.7 · Matices (H 173-175)

- **«Aparece la secuencia entera en 3 de 4 semillas» no distingue los dos casos.** Con la mortalidad de la base también aparecen organismos de nivel 14, en 2 de 4 semillas (la 1 y la 4). Lo que cambia es que se extienda.
- **El tablero está lleno en los dos casos.** Lo que se cambia es la mortalidad, y con ella el número de nacimientos: unos 80 000 en 40 años en la base, de 657 000 a 797 000 con diez veces más.
- **A igual número de nacimientos la diferencia es mucho menor.** En los 70 000 siguientes a llenarse el tablero, el nivel cambia −0,04 ± 0,11 en la base y +0,46 ± 0,16 con recambio (p = 0,08). La subida total, 2,9 ± 0,5, necesita además muchas más generaciones.

**Propuesta:** «Con el tablero lleno y poca mortalidad, el nivel medio no se mueve en 40 años (9,1). Con diez veces más mortalidad, y por tanto unas nueve veces más nacimientos, sube de 8,2 a 11,5. Aparecen organismos con la secuencia entera en los dos casos.»

### 8.9 · Dice más que los datos (H 179-180, `descripcion.html` 80)

- «Se enciende» con todas, sí. «No depende», no: la mediana de organismos creados va de 125 (tabla 3) a 19 384 (tabla 6), y de 17 202 a 3 193 con la mutación. La propia frase acaba en «con más mutación, antes».
- Con las tablas 2 a 5, el ahorro frente al azar no se distingue de 1 (de 1,0 a 1,3); con la 1 es de 2,1 [1,3-4,8]. Solo se ve bien con la de la nota (12,7) y la 6 (49), que llevan un 4. Es lo que dice 8.2, pero significa que cuatro de las seis tablas no prueban que haya selección en el encendido.

**Propuesta:** «Se enciende con las siete secuencias probadas y con mutaciones de 0,0005 a 0,03 por letra, pero el esfuerzo cambia mucho: de 125 a 19 384 organismos según la secuencia, y cinco veces menos con la mutación más alta que con la más baja.»

### 8.10 · Matices (H 189-191)

- **La longitud no solo da sitio:** también da más posiciones donde puede aparecer un código. La ficha lo dice (F 714-717): la suma sigue subiendo de 102 a 300 letras, cuando ya cabe todo.
- **La prueba de quitar el ataque y la defensa es mejor,** pero también quita la depredación. Con 51 letras la reproducción sube 5,6 ± 1,4; con 150, donde sobra sitio, 2,0 ± 1,3. Lo atribuible al sitio es la diferencia, 3,6 ± 1,8 (p = 0,09).
- Los niveles seguían subiendo a los 40 años (la suma, de 1 a 3,5 puntos entre los años 20-30 y 30-40).

**Propuesta:** «La suma de los niveles crece con la longitud, de 15 a 37. Parte es competencia por el sitio: al quitar el ataque y la defensa, la reproducción sube 5,6 puntos con 51 letras y 2,0 con 150. Parte puede ser que en un cromosoma largo sea más fácil encontrar un código; no está separado.»

### 8.11 · Dice más que los datos (H 192-194, `capacidades/descripcion.html` 19 y 27)

Con 34 letras, nivel medio por semilla:

| | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Reproducción | 9,9 | 4,3 | 0 | 5,7 | 0,9 | 0 |
| Defensa | 2,6 | 1,4 | 0,7 | 1,1 | 1,0 | 0 |

La defensa baja en todas. La reproducción no: unas poblaciones la conservan entera y otras no la tienen, y la media de 3,5 no describe a ninguna. No es «todos lo mismo» ni, como dice F 718, «en el mismo orden». Quizá sea más interesante así: qué se conserva depende de la historia. La fotosíntesis va de 10,2 a 11,4, no «entre 10 y 11».

**Propuesta:** «Con poco sitio todos conservan la fotosíntesis (de 10,2 a 11,4) y casi pierden la defensa (de 12,0 con 300 letras a 1,1 con 34). La reproducción depende de la semilla: con 34 letras va de 0 a 9,9.»

### 8.12 · Matices (H 195-197)

La conclusión se sostiene en estas condiciones, pero faltan tres cosas:

- **El criterio de biodiversidad fijado de antemano se cumplió con 5 de las 6 longitudes** (F 674). Se descartó después, al ver que los tipos eran casi iguales. El motivo es bueno y la ficha lo explica (F 882-885), pero quien lea `HALLAZGOS.md` no se entera.
- **«No pasan del 0,7 %» es una media de medias.** Una semilla tiene el 2,6 % de media (68 letras, la 2). Y hay oleadas: en 10 de 40 simulaciones con el tablero razonablemente poblado, los cazadores pasan del 20 % en algún momento, y en esa semilla llegan al 83 % de 517 organismos en el año 6. Casi todas duran menos de un año; la de la semilla 2, unos dos.
- **«Cazador» no quiere decir que viva de cazar.** Es quien tiene ataque y una fotosíntesis de 7,07 o menos. En esas oleadas la energía de presas es del 1 al 19 % de la que ingresa la población. Eso refuerza la conclusión, y conviene decirlo.

**Propuesta:** «No aparecen formas de vida distintas que duren. El criterio fijado (dos tipos con el 10 % o más) se cumple con cinco de las seis longitudes, pero esos tipos son la misma planta con el código del ataque o sin él. Los cazadores son de media el 0,7 % o menos; hay oleadas cortas en que pasan del 20 %, y no se mantienen.»

### 8.13 · Matices (H 198-199)

- La diferencia es real (p < 0,001), pero la sostienen los extremos: 51 y 68 letras frente a 102 y 150 no se distinguen (p = 0,22).
- El número de tipos cuenta códigos presentes, y en un cromosoma largo hay más códigos por azar. La ficha lo dice (F 848); `HALLAZGOS.md`, no.

**Propuesta:** añadir «La medida cuenta códigos, y en un cromosoma largo aparecen más aunque apenas sirvan.»

### 8.14 · Matices (H 200-201)

El control quita dos de las cuatro capacidades con las que se definen los tipos, así que tenían que bajar; que quede uno solo sí es un resultado. Pero se probó con 51 y 150 letras, y con otras hay diferencias que no son de ataque ni defensa: la movilidad distingue a los dos tipos principales en el 16 % de las muestras con 68 letras y el 14 % con 300, y con 34 hay poblaciones con reproducción y sin ella.

**Propuesta de titular:** «Con 51 y 150 letras, todos los tipos salen del ataque y la defensa.»

### 8.15 · Matices (H 202-205)

- **Reproducción con 34 letras:** 3,5 ± 1,6 sobre la capacidad sin efecto, en 4 de 6 semillas. No basta para «seleccionada con todas las longitudes» (F 723).
- **Ataque con 102 letras:** 1,0 ± 0,6, en el límite.
- **Movilidad, «no se distingue»:** vale con 34, 51 y 150 letras, donde el margen es estrecho. Con 300 (0,39 ± 0,26; IC de −0,3 a 1,1) y con 51 y combate al azar (0,45 ± 0,51) no se sabe. «Solo si hay depredación continua» se apoya en un caso de dos.

**Propuesta:** «…La movilidad solo se ve seleccionada con el combate al azar y 150 letras (1,59 ± 0,41); con 300 letras, y con 51 y combate al azar, los datos no permiten decidir.»

### 8.16 · Matices (H 206-210)

- **Los dos estados se confirman.** Con el combate determinista, el 83 % de las muestras tiene menos del 10 % de muertes por depredación y el 5 % más del 90 %; con el combate al azar, el 11 % y el 84 %.
- **«Todas con 34 a 68 letras» no prueba que dependa de la longitud:** 3 de 18 frente a 0 de 18, p = 0,23.
- **El umbral de diez años se eligió después de ver los datos** (F 893) y no se dice en `HALLAZGOS.md`.
- **«Entre un tercio y dos tercios» son medias de grupo.** Con el combate al azar, durante las rachas, va del 19 % al 92 % del tablero según la semilla.
- La duodécima simulación con combate al azar también acaba así, desde el año 33.

**Propuesta:** «…dura más de diez años seguidos en 3 simulaciones de 36 (umbral elegido después de ver los datos). Las tres tienen entre 34 y 68 letras, pero son pocas para decir que dependa de la longitud.»

### 8.17 · Matices (H 211-213)

Las cuatro diferencias se confirman, pero son entre dos reglas de combate. Dentro de la serie determinista, comparando en cada simulación las épocas de mucha depredación (más de la mitad de las muertes) con las de paz, hay menos tipos en 14 de 24 y mejor fotosíntesis solo en 7 de 24. Donde la depredación dura décadas la fotosíntesis sí sube (de 9,2 a 12,6 y de 8,5 a 13,3).

**Propuesta de titular:** «Con el combate al azar hay menos tipos y mejor fotosíntesis.»

### 8.18 · Sólido, con una frase que sobra (H 214-216)

Se ve en el CSV: el linaje pasa del 11 % al 100 % entre los días 940 y 1 060, con nivel 7,0. La comparación con «ninguna en 130 ejecuciones» no indica nada (p = 0,29); convendría quitarla o decirlo.

### 8.19 · Dice más que los datos (H 224-226, `sustancias/descripcion.html` 17)

«En 5 o 6 semillas de 6 conviven dos nichos o más: especialistas del tóxico 1 y especialistas del tóxico 2» junta dos medidas. La primera incluye semillas en las que los dos nichos son «solo vivo donde no hay tóxico» y «vivo ahí y en una zona más».

| Letras | Dos nichos o más | Los dos especialistas a la vez |
|---|---|---|
| 51 | 2 de 6 | 1 |
| 75 | 5 | 3 |
| 102 | 5 | 3 |
| 150 | 5 | 4 |
| 300 | 6 | 5 |

La segunda columna coincide con la «No anidados» de la ficha. El criterio fijado pedía 4 semillas de 6 con nichos que no fueran uno parte del otro «en todos los casos». Leído como exige la tabla, se cumple con 150 y 300 letras y no con 75 ni 102. Con 102, dos semillas (la 1 y la 2) no tienen especialistas del tóxico 1 en ninguna muestra: su zona está al 4 % y al 6 %. F 1445 dice «se cumple» sin esa salvedad, que sí está en F 1483-1486.

**Propuesta:** «Con 75 letras o más, en 5 o 6 semillas de 6 conviven organismos que pueden vivir en zonas distintas. Los especialistas de los dos tóxicos a la vez, durante más de la mitad del tiempo, están en 3 semillas de 6 con 75 y 102 letras, 4 con 150 y 5 con 300. El criterio fijado de antemano se cumple con 150 y 300.»

### 8.20 · Dice más que los datos (H 227-228, F 1446-1449 y 1471, `sustancias/descripcion.html` 40)

**Verificado en el código.** Con el reparto uniforme, `sustanciasEn` (`js/motor/cromosoma.js`) devuelve lo mismo en todas las casillas. `cromosoma-capacidades.mjs` (184-191) define el nicho como la lista de zonas con balance positivo. Con cuatro zonas iguales, el nicho es «las cuatro» o «ninguna»: el número efectivo no puede pasar de 2, y solo se acercaría si media población no pudiera vivir en ningún sitio.

**Con las clases (qué resistencias se llevan), el control no da un solo tipo:** conviven dos clases o más, en más de la mitad de las muestras, en 3 de 6 semillas con 75 letras y en 5 de 6 con 150.

**La idea se sostiene con lo que ya está guardado:**

| Medida (años 50-100) | Zonas, 75 | Por igual, 75 | Zonas, 150 | Por igual, 150 |
|---|---|---|---|---|
| Resistencia 1: noreste menos suroeste | 2,3 ± 0,9 | 0,00 ± 0,04 | 3,3 ± 0,9 | −0,03 ± 0,09 |
| Resistencia 2: suroeste menos noreste | 2,5 ± 0,7 | −0,05 ± 0,13 | 4,9 ± 0,6 | −0,21 ± 0,18 |
| Número efectivo de clases | 2,30 ± 0,20 | 1,36 ± 0,11 | 2,62 ± 0,12 | 1,58 ± 0,13 |
| Distancia genética entre zonas / dentro | 1,37 ± 0,09 | 1,12 ± 0,01 | 1,34 ± 0,04 | 1,14 ± 0,01 |

Es un análisis posterior a los datos y hay que presentarlo así.

**Propuesta:** «Que cada zona tenga su especialista se debe a que el tablero es desigual. Con los mismos tóxicos por igual, la resistencia no cambia de unas zonas a otras (diferencia de 0,00 ± 0,04 y −0,05 ± 0,13 con 75 letras, frente a 2,3 y 2,5) y hay menos clases de organismos (1,36 frente a 2,30), aunque no una sola.» En F 1471, cambiar «todo lo que sale» por «la especialización por zonas».

### 8.21 · Matices (H 229-231)

- Los extremos se distinguen (34 y 75 letras, p = 0,02; 75 y 300, p = 0,01). En medio, no: 2,29, 2,23 y 2,68 con 75, 102 y 150 (p de 0,28 a 0,88).
- «No la favorece» está bien apoyado. «Es al revés» puede deberse al sitio, a lo que cuesta encontrar los códigos o a que 100 años sean pocos (F 1476-1482). `HALLAZGOS.md` lo deja para «Preguntas abiertas».

**Propuesta:** añadir «No se sabe si es por el sitio, porque en un cromosoma corto cuesta más encontrar un código nuevo o porque 100 años son pocos.»

### 8.22 · Matices (H 232-233)

- El 23 ± 8 % es la media de 43, 51, 15, 3, 9 y 15 %.
- **Aumenta con el tiempo:** 3, 9, 20 y 25 % en los cuatro cuartos de siglo. A los 100 años no se sabe dónde para.
- «Resiste a los dos» quiere decir que lleva los dos códigos, aunque sea con nivel 1.
- «Lo demás se pierde por mutación» es una explicación, no una medida.

**Propuesta:** «Con 300 letras, a los 100 años, solo el 23 ± 8 % lleva las dos resistencias, y esa parte ha ido creciendo. Lo más probable es que en cada zona se pierda por mutación la que no sirve; no está medido.»

### 8.23 · Matices (H 234-235)

- 2 de 6 tiene un IC del 4 al 78 %. Frente a las 42 simulaciones con 150 letras o menos y tóxicos por zonas, ninguna poblada, la diferencia es clara (p = 0,01); frente a las 6 de 150 letras solas, no (p = 0,45).
- «No pasa del 4 %» vale para las medias con ataque. Sin ataque hay una semilla con el 4,9 %, y en momentos sueltos se llega al 7 %.

**Propuesta:** «En 100 años, el cuarto con los dos tóxicos solo se puebla con 300 letras, y en 2 semillas de 6. Con 150 o menos, ninguna simulación pasa del 5 % de media.»

### 8.24 · Matices (H 236-237)

- **Las zonas no son independientes:** hay dos por simulación y a veces se vacían a la vez. Por simulaciones, con la tabla de la ficha: 8 de 24 con ataque y 0 de 12 sin él (p = 0,03).
- **Solo hay control sin ataque con 75 y 150 letras.** Con esas longitudes son 5 zonas de 22 frente a 0 de 22, o 3 simulaciones de 11 frente a 0 de 12 (p = 0,09).
- **A favor:** en 7 de los 8 vaciados que se ven en el CSV, la depredación llegó al 44 % de las muertes o más en los diez años anteriores.
- **«Se vacían» no es definitivo:** al menos 2 de esas 8 zonas vuelven a pasar del 85 %.
- El 13 de 47 no se puede rehacer con lo guardado: con 1 muestra de cada 20 salen 8 de 46 y 0 de 22.
- El análisis se pensó después de ver los datos (F 1487) y aquí no se dice.

**Propuesta:** «Con ataque, en 8 de 24 simulaciones se vacía alguna zona con tóxico que ya estaba poblada, casi siempre tras una época de mucha depredación; a veces se repuebla. Sin ataque, en ninguna de 12. Con las mismas longitudes (75 y 150 letras) son 3 de 11 y 0 de 12: hacen falta más semillas. Análisis hecho después de ver los datos.»

### Umbral de parentesco · Matices (F 961-992)

- Las cifras coinciden, y el criterio y el número de comparaciones se fijaron antes. Bien hecho.
- Falta el intervalo. Con luz 4 y umbral fijo, la diferencia de muertes por depredación es de +9 ± 17 puntos: caben un aumento grande y una bajada grande. «No aumenta de forma general» debería ser «no se ha visto que aumente».
- Comparando por parejas de semillas, como se hizo después con la duración, la bajada de tipos con luz 4 pasa de «baja» y «apunta» (−2,7 y −2,0) a clara en los dos (−4,0 y −3,1).

## Incoherencias entre documentos

| Qué | Dónde | Arreglo |
|---|---|---|
| «Sin herencia no se enciende **nunca**» | `descripcion.html` 16; la 68 y 8.3 dicen que con luz 20 y 10 sí queda población | «Con esta luz, sin herencia no se enciende en 20 años» |
| Presenta un tablero de 128 × 64 y da «unos 6 500 organismos, quince veces menos» | `descripcion.html` 11 y 16 | Es del tablero de 64 × 32. En el de 128 × 64 son 10 462 |
| Cazadores: 0,7 % o 0,6 % | H 197 y F 843, frente a F 698 y `capacidades/descripcion.html` 34 | 0,6 % es la serie principal; 0,7 % incluye el combate al azar |
| «Del 87 % al 98 %» o «al 97 %» | H 208 y F 858, frente a F 754 | Lo mismo |
| Criterio de biodiversidad cumplido o no | F 674 y 882; no está en H, ni en `IDEAS.md` 18, ni en la descripción | Decirlo (ver 8.12) |
| «Conviven, casi siempre, especialistas del 1 y del 2» | `sustancias/descripcion.html` 17 | Ver 8.19 |
| «El nivel medio se queda en el de un cromosoma válido al azar» (1,9 y 3,0) | F 343 y 431 | Un cromosoma válido al azar tiene de media 2,3 y 3,5. La población queda por debajo porque muchos recién nacidos no son viables |
| «Las seis semillas llegan a tener alguna resistencia en el 5 % (años 1 a 51)», con 34 letras | F 1423 | No se puede comprobar: en el CSV (1 de 20), la semilla 3 no llega nunca y la 4, en una muestra |
| Característica 12: «Nada medido» y «ninguno todavía» | `IDEAS.md` 64, `README.md` de experimentos | Ya hay un artículo sobre ello en `main` |

`experimentos/README.md` no da cifras del experimento 8 y no contradice nada más.

## Alcance que debería decir el artículo

- **Una sola tabla de código en la segunda y la tercera parte.** En la de la nota cada código lo trae el 3,5 % de los cromosomas al azar; en la 1 y la 2, el 28 % y el 39 %. Todo lo que dependa de cuánto se tarda en encontrar un código puede cambiar.
- **Un valor de casi todo:** luz 4, coste del tóxico 1, una mortalidad por parte y tablero de 64 × 32. La tercera parte no se ha probado en el grande; la segunda, sí, con 4 semillas y resultado parecido.
- **40 y 100 años son plazos, no estados finales:** los niveles, los nichos y los generalistas seguían cambiando.

## Qué simulaciones harían falta para cerrar las dudas

Ordenadas por lo que más ganaría el artículo. **Coste:** la tercera parte tardó 2 h 24 min para 12 series de 6 semillas y 100 años con 6 hilos (`traspaso-experimento-8.md`), o sea, unos 12 minutos por serie con el Mac libre. Lo demás está escalado desde ahí: son estimaciones. Los criterios, escritos y guardados en git antes de lanzar.

```
# en bash, no en zsh
P=experimentos/08-cromosoma-circular/parametros.json
R=experimentos/08-cromosoma-circular/resultados
PEQ="columnas=64 filas=32 poblacionArranque=125"
CAP="ataqueCromosoma=si movilidadCromosoma=si reproduccionCromosoma=si mortalidad=3.5e-5"
SUS="mutacionLetra=0.005 toxicos=2 costeToxico=1"
H="node herramientas/cromosoma-capacidades.mjs --parametros $P --hilos 6"
```

**1. La tercera parte con otras dos tablas de código** (8.19, 8.20, 8.21 y el alcance). 6 semillas, 100 años, unos 100 minutos.

```
for T in 1 2; do for N in 34 75 150; do
  $H --semillas 1,2,3,4,5,6 --anios 100 --salida $R/sustancias-tabla$T-L$N.csv $PEQ $CAP $SUS longitudCromosoma=$N semillaCodigo=$T
done; done
for T in 1 2; do
  $H --semillas 1,2,3,4,5,6 --anios 100 --salida $R/sustancias-uniforme-tabla$T-L150.csv $PEQ $CAP $SUS longitudCromosoma=150 semillaCodigo=$T repartoSustancias=uniforme
done
```

- Con estas tablas los códigos son de ocho a once veces más corrientes. Si con 34 letras siguen sin poblarse las zonas con tóxico, lo que falta es sitio; si se pueblan, era la dificultad de encontrar el código.
- Comprobado que en las tablas 1 y 2 todas las capacidades son igual de probables. De la 3 en adelante, no: no usarlas.
- Medir la especialización con la resistencia según la zona y las clases, no con los nichos.

**2. La segunda parte con las mismas tablas** (8.10 a 8.13). 6 semillas, 40 años, unos 30 minutos.

```
for T in 1 2; do for N in 34 51 150; do
  $H --semillas 1,2,3,4,5,6 --anios 40 --salida $R/capacidades-tabla$T-L$N.csv $PEQ $CAP longitudCromosoma=$N semillaCodigo=$T
done; done
```

**3. Más semillas para la depredación que vacía zonas** (8.24). 18 semillas nuevas con ataque y sin él, 100 años, unos 70 minutos. Criterio: simulaciones, no zonas, en las que se vacía alguna.

```
S=$(seq -s, 7 24 | sed 's/,$//')
$H --semillas $S --anios 100 --salida $R/sustancias-L75-mas.csv $PEQ $CAP $SUS longitudCromosoma=75
$H --semillas $S --anios 100 --salida $R/sustancias-sin-ataque-L75-mas.csv $PEQ $CAP $SUS longitudCromosoma=75 ataqueCromosoma=no
```

**4. Trescientos años con 51 y 300 letras** (8.21 a 8.23: si los cortos solo van con retraso y dónde paran los generalistas). 6 semillas, unos 70 minutos.

```
for N in 51 300; do $H --semillas 1,2,3,4,5,6 --anios 300 --cadaCsv 5 --salida $R/sustancias-300a-L$N.csv $PEQ $CAP $SUS longitudCromosoma=$N; done
```

**5. Cuarenta años en el tablero grande** (8.1). 4 semillas, unos 15 minutos.

```
node herramientas/cromosoma.mjs --parametros $P --hilos 4 --semillas 1,2,3,4 --anios 40 --muestra 20 --salida $R/largo-grande-g4.csv
```

**6. Más semillas con luz 2,1** (8.2). 12 semillas nuevas, 60 años como mucho. Coste sin medir; tendría que ser poco, porque mientras no se enciende hay unos 130 organismos.

```
node herramientas/cromosoma.mjs --parametros $P --hilos 6 --semillas 7,8,9,10,11,12,13,14,15,16,17,18 --anios 60 --despues 1 $PEQ ganancia=2.1
```

**7. La movilidad con 51 letras y combate al azar** (8.15). 12 semillas nuevas, 40 años, unos 10 minutos.

```
$H --semillas 7,8,9,10,11,12,13,14,15,16,17,18 --anios 40 --salida $R/capacidades-azar-L51-mas.csv $PEQ $CAP longitudCromosoma=51 combate=azar
```

**No necesitan simulación:** 8.4, 8.5, 8.6, 8.7, 8.9, 8.11, 8.12, 8.14, 8.16, 8.17, 8.18, las incoherencias y la prueba nueva de 8.20, que ya está calculada arriba.

## Qué no se ha comprobado

- El motor: esta auditoría supone que hace lo que dice la especificación.
- Las cifras de la tercera parte son las de los informes `.txt`, calculadas con todas las muestras; el CSV guardado lleva 1 de cada 20 y solo permite comprobarlas de forma aproximada.
- Los pilotos (F 1250-1291) se han leído, no recalculado.
- Los guiones de las cuentas están en `/private/tmp/claude-501/s/779390949202/scratchpad/auditoria-b/`, que es temporal: `p1b.py`, `p2.py`, `p2b.py`, `p3.py`, `p3b.py`, `p4.py`, `p5.py`, `p6.py` y `p7.py`.
