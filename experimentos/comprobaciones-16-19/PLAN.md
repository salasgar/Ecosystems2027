# Comprobaciones de los hallazgos 19.1 y 19.5, del experimento 16 y del artículo «Callejones con puerta trasera»

**Escrito el 2026-12-26, antes de lanzar ninguna de estas simulaciones** (lo previo está en «Lo que ya se había visto»). Las pide
la auditoría `notas/jornada-2026-12-26/auditoria-hallazgos-16-17-19.md`. No hay mecanismo nuevo: el motor no se toca. Diseño, criterios y
predicciones son de Claude, sin revisar por Juan Luis. Los criterios no se cambian después: si alguno resulta mal elegido, se dice y se
añade otro análisis, marcado como posterior.

**Corregido el mismo día, también antes de simular,** tras una revisión independiente: qué cambió está en «Cambios tras la revisión».

Todo lo lanza `bash experimentos/comprobaciones-16-19/lanza.sh 120 6`, por la cola, y los veredictos los escribe `analisis.mjs` en
`resultados/informe.txt` con las reglas de este plan. En todos, si falta una parte de las simulaciones no hay veredicto.

**Muestras independientes.** La misma semilla en dos condiciones no da mundos emparejados: todas las comparaciones entre condiciones usan el
intervalo de Welch (o una prueba exacta, si son recuentos). Solo se restan por parejas dos medidas hechas **dentro del mismo mundo** (C5).

## C1. Hallazgo 19.5: «Con tóxicos, el cromosoma es más corto»

> 44 letras frente a 62. Aguantarlos pide una fotosíntesis de casi 13, y lo probable es que quede poca energía para letras; no está comprobado.

**Preguntas.** ¿Se repite con semillas nuevas? Y (C1b), ¿basta para acortarlo un gasto parecido al que nadie se pueda resistir?

**Lo que no hace falta simular.** La auditoría pedía la serie `toxicos=2 costeToxico=0`, por si acortaba tener dos capacidades más en el código. En este motor
esa serie **es la base**: sin coste, las resistencias no hacen nada ni gastan azar (`tests/cromosoma-sustancias.test.js`; comprobado además con la semilla 101,
2 años: población y longitudes idénticas). Así que, si hay acortamiento, lo causa que los tóxicos cuesten. La duda de la auditoría queda resuelta.

**Corridas.** Series de 40 años con las semillas 7 a 18 (el hallazgo usó las 1 a 6), en dos mitades de seis: `base`, `toxicos` (`toxicos=2`) y, después de los mundos de
C2 y C3, `gasto` (`mantenimiento=1.67`):

    node herramientas/longitud-cromosoma.mjs --parametros experimentos/19-longitud-del-cromosoma/parametros.json --hilos 6 --semillas 7,8,9,10,11,12 --anios 40 … toxicos=2

El 0,67 de más es lo que paga de media, sin resistencia, un organismo repartido por los tres cuartos del tablero que se ocupan con tóxicos (un cuarto sin tóxico y dos con uno;
5 de las 6 semillas publicadas ocupan el 75-76 %). No es un control perfecto: el gasto es igual en todas partes, y el tóxico va por zonas.

**Medida.** La de la ficha: letras de media en los años 20 a 40. Intervalos del 95 %. La vara para «pequeño» es 8,75 letras, la mitad de la diferencia publicada (17,5).

| Base − tóxicos | Veredicto C1 |
|---|---|
| Intervalo por encima de 0 | **Se confirma**, y lo causa que cuesten |
| No por encima de 0, y todo él por debajo de 8,75 | **No se repite** |
| Lo demás, o menos de 8 semillas con vida | **No concluyente** |

| Base − gasto (solo si C1 se confirma) | Veredicto C1b |
|---|---|
| Intervalo por encima de 0 | Un gasto parecido **basta** para acortarlo: apoya la explicación de la ficha (queda poca energía para letras). Se dice si los tóxicos acortan más |
| No por encima de 0, y todo él por debajo de 8,75 | El gasto por sí solo **no lo explica** |
| Lo demás | **No concluyente** |

**Predicción.** Se confirma, con unas 17 letras. El gasto también acorta, unas 12.

## C2. Artículo: «Las tres formas de vida conviven de forma prolongada en un solo mundo»

**Pregunta.** El mundo de las 03:32 (`mundo-0332.json`, copia del que guardó Juan Luis) es el único que lo cumple, y no se ha repetido con otra
semilla. ¿Le pasa a menudo a ese mundo, pocas veces, o fue un caso único?

**Corridas.** Semillas 2 a 13, 20 años, muestra cada 40 días, como en el artículo:

    node herramientas/genealogia-cromosoma.mjs --parametros experimentos/comprobaciones-16-19/mundo-0332.json --semilla S --anios 20 --muestra 40 --salida CARPETA semillaCodigo=0
    node herramientas/analizar-genealogia.mjs --entrada CARPETA --desde 10 --arbol 0 --json …
    node experimentos/comprobaciones-16-19/resume.mjs CARPETA …

**Definición, fijada aquí.** Las formas son las del artículo: *cazador* (tiene ataque y la luz no le cubre el gasto), *planta expuesta* y *planta
protegida* (la luz le cubre el gasto; su defensa es menor, o no, que el ataque mediano de los cazadores; con menos de 50 cazadores no se
decide). Un mundo **cumple** si en **más de la mitad de las muestras de los años 10 a 20** (más de cinco años en total) cada
forma es **al menos el 5 %** de la población. Las muestras que falten porque el mundo se extinguió cuentan como «no conviven».

**Un cambio frente al artículo: qué es «la luz le cubre el gasto».** El artículo usa en todo el tablero el nivel de fotosíntesis que hace falta en el ecuador
(1,13), y en este mundo la luz cae con la latitud: hacen falta 1,59 a 45° y 2,2 a 60° (`auditoria-herramientas.md`, punto 4). Aquí el
**veredicto usa el nivel que hace falta en cada fila**, con la luz media de un año, y se da al lado el resultado con el del ecuador. Si no
coinciden, se dice. También se dan siempre:

- el resultado con el **corte del 10 %** (y el tiempo con el 3 %);
- una medida que no depende de la ventana: una racha seguida de dos años o más con el 5 %, en cualquier momento de los 20;
- la **latitud media** de cada forma y qué parte vive en las dos filas extremas, que son un refugio (5 vecinas en vez de 8);
- cuántos mundos tienen un linaje duradero de cazadores (A1 de la auditoría), con la definición y la clasificación del artículo.

| Mundos que cumplen, de 12 | Intervalo exacto del 95 % | Veredicto y frase |
|---|---|---|
| 0 | 0 a 26 % | **No se repite**: «en un mundo, y en ninguna de 12 repeticiones»; el caso del artículo no es típico ni de su mundo |
| 1 o 2 | hasta 48 % | **Poco frecuente**: «en menos de la mitad de las repeticiones» |
| 3 a 9 | de 5 a 95 % | **Pasa a veces**: «en k de 12», con su intervalo, sin decir si es más o menos de la mitad |
| 10 o más | desde 52 % | **Pasa en más de la mitad** de las repeticiones |
| Menos de 12 mundos terminados | — | **No concluyente** |

**La frase depende de C2b.** Solo se puede escribir «las tres formas de vida» si C2b dice que las plantas son dos grupos. Si no, es «cazadores y plantas a los dos lados
de su ataque típico», conviva lo que conviva.

**Ya se conoce un mundo casi igual que no cumple.** El de las 02:57 solo se diferencia del de las 03:32 en los días que tiene el año (356 y 456; comprobado), y
ninguna de sus 8 semillas cumple: conviven, como mucho, el 15 % del tiempo. Habrá que decirlo junto al resultado.

Si la tanda se corta, solo cuentan las semillas del principio de la lista sin huecos: los mundos que acaban antes no son una muestra al azar.
Los 12 mundos son del mismo juego de parámetros: el veredicto no dice nada de otros.

**Predicción.** Cumplen 1 o 2 de 12 con el 5 %, y ninguno con el 10 % (antes de caer en lo del mundo de las 02:57 había escrito 3 o 4, y 0 o 1). El umbral por fila cambia el veredicto en un mundo como mucho.

**El mundo del artículo.** Justo detrás de los 12 se repite la semilla 1 para clasificarla con el umbral por fila. No cuenta para el veredicto.
Si con él deja de cumplir, hay que decirlo en el artículo.

### C2b. ¿Son «expuestas» y «protegidas» dos grupos, o dos lados de un corte móvil?

En cada muestra de los años 10 a 20 con 50 cazadores o más se mira el reparto de la defensa de las plantas, en tramos de un nivel. Hay **dos
montones en el corte** si hay un tramo con la mitad de organismos, o menos, que el mayor de cada lado; a cada lado queda al menos el 5 % de las plantas; **y el centro
de ese tramo está a un nivel o menos del ataque mediano de los cazadores**, que es lo que separa expuestas de protegidas. Dos montones que quedan los dos del mismo lado no cuentan.

Se cuentan los mundos en que eso pasa más de la mitad del tiempo, entre los que tienen cazadores en la mitad de las muestras o más:

- **Son dos grupos:** en la mitad de esos mundos o más.
- **No son dos grupos en la mayoría:** el intervalo exacto del 95 % queda por debajo del 50 %.
- **No concluyente:** lo demás, o menos de 8 mundos con cazadores.

De apoyo, sin decidir: cuánto se hereda ser expuesta o protegida al cabo de un año, descontado el azar; y lo mismo con la capacidad sin efecto, que con la tabla 0
casi nadie lleva (nivel medio de 0,005 y 0,07 en el mundo del artículo) y por eso no sirve de control. **Límite:** dos montones pueden ser solo dos linajes
numerosos, o plantas con y sin el gen de la defensa; dice que están separadas, no por qué.

**Predicción:** no concluyente, por falta de mundos con cazadores.

## C3. El mismo mundo con las tablas de código 1, 2 y 10

**Pregunta.** Todo el artículo usa la tabla 0. ¿Conviven las tres formas con otras?

**Corridas.** Las mismas órdenes con `semillaCodigo=1`, `2` y `10`, semillas 2 a 5 de cada una: 12 mundos. La auditoría proponía la 3, pero en ella el código de la
reproducción es más raro que los demás; en la 1, la 2 y la 10, como en la 0, todas las capacidades son igual de fáciles de encontrar.

**Veredicto** sobre los 12 juntos, con la tabla de C2. **C3b, si depende de la tabla:** prueba exacta con las cuatro tablas por separado (12, 4, 4 y 4 mundos) y la cuenta de
cada una. Con p < 0,05, «depende de la tabla»; si no, **no concluyente**: solo se vería una diferencia grande.

**Límite.** Con la tabla cambia también lo fácil que es encontrar los códigos: son 9, 13,5 y 6 veces más corrientes en la 1, la 2 y la 10 que en la 0. No se pueden separar
las dos cosas. Y son tres tablas: no representan a todas.

**Predicción.** Cumplen 2 o 3 de 12, repartidos de forma desigual entre las tablas, y C3b no concluyente.

## C4. Hallazgo 19.1: «No aparece una longitud óptima única, ni en 120 años»

> Con cinco capacidades, desde 20, 40 y 80 letras se llega a 57, 71 y 84. La diferencia está sobre todo en las letras de más: la longitud de partida deja huella.

**Corridas.** `base` (40 letras), `longitudCromosoma=20` y `longitudCromosoma=80`, 120 años, semillas 7 a 18 (el hallazgo, 1 a 6).

**Criterio.** El de la ficha falla un 18 % de las veces aunque no haya diferencias; aquí se usan intervalos. Medida: letras de media en los años 90 a 120.

- Una pareja es **distinta** si el intervalo del 98,3 % de su diferencia (95 % repartido entre tres parejas) no contiene 0; **igual**, si el del 90 %
  cabe entre −10 y 10 letras; si no, **no concluyente**. Diez letras es lo que la ficha dice que no es de fiar entre dos series.
- **Óptimo único.** Alguna pareja distinta: **se confirma** que en 120 años no se llega a una longitud única. Las tres iguales: **cambiar la frase**, las
  tres partidas llegan a lo mismo. Si no, **no concluyente**.
- **Huella.** Se juzga aparte de 20 a 40 y de 40 a 80. **Deja huella** si la pareja es distinta al final **y ya lo era en los años 50 a 60** (intervalo
  del 95 % por encima de 0). Distinta al final y, en los años 50 a 60, un intervalo todo por debajo de 10 letras: se separaron después, y eso **no es huella**. Distinta al final sin que se vea si
  ya lo era: **no concluyente**. Igual: **no hay huella**.
- Se da también el cambio de cada diferencia entre los años 50-60 y 110-120. Si se acercan, la frase tiene que decirlo.

**Predicción.** De 20 a 40, distinta, con huella y acercándose. De 40 a 80, no concluyente. La frase quedaría en «la serie que empieza en 20 sigue más corta».

## C5. Experimento 16: «Persecución: sí, en las diez»

**Pregunta.** El arma más eficaz cambia casi cada año, tanto como si se sorteara. ¿Hay algo que distinga eso de una fluctuación sin persecución?

**Corridas.** 3 armas, γ = 1 y γ = 1,5, semillas 7 a 18, 40 años, con lo demás como en el barrido de la ficha. El 16 no está fusionado: se simula desde
una **copia congelada** de su rama, `/tmp/comp16-copia`, **commit `0e4a79d0b0744d5d56f6c7d73059e1e859ef3bf5`** (el del barrido). A la herramienta `armas.mjs` de esa
copia se le aplica `armas-series.patch`, que solo añade `--series`: guarda todas las muestras y las mismas medidas en los repartos testigo, que se
heredan igual y no hacen nada. Comprobado: con la semilla 1 da los mismos dos primeros años que el barrido. La rama del 16 no se toca.

**Medidas**, en los últimos 30 de 40 años:

1. Cambios del arma más eficaz de un año al siguiente, en las armas, en los testigos y por sorteo (19,3 en 29 cambios posibles). Solo se describe.
2. **Giro.** Si las armas persiguen a los talones, primero sube un talón y después el arma que lo aprovecha; y cuando sube un arma, después baja ese
   talón. Giro = media, para retrasos de 10 a **60 días**, de corr(talón ahora, arma después) − corr(arma ahora, talón después). Una fluctuación sin
   orden en el tiempo da 0 aunque armas y talones estén relacionados. Decide esta. Al lado se dan las ventanas de 120 y 360 días: la de un año no ve los ciclos de
   un año o menos, porque lo positivo y lo negativo se anulan (hay un test).

| Giro, media de 12 semillas (intervalo del 95 %) | Veredicto |
|---|---|
| Por encima de 0 y por encima del de los testigos, y el intervalo no queda entero bajo 0,1 | **Se confirma** que hay persecución |
| Lo mismo, pero todo el intervalo por debajo de 0,1 | Hay persecución, **pero muy débil** |
| No está por encima de 0 o del testigo, y todo el intervalo queda por debajo de 0,1 | **Cambiar la frase**: el arma más eficaz cambia sin que se mida persecución, con ciclos de unos tres meses a dos años |
| Lo demás, o menos de 8 semillas con vida | **No concluyente** |

**Predicción.** Con γ = 1, giro positivo y pequeño (0,05 a 0,2) y por encima del testigo; con γ = 1,5, algo mayor. El testigo cambia de arma menos veces.

## Qué se guarda

- De cada mundo de C2 y C3 (`resultados/mundos/`): el informe y el JSON del análisis del artículo; `-formas.json`, con las dos clasificaciones, la latitud y los repartos de cada
  muestra; y `-crudo.br`, con **la fila y los seis niveles de cada organismo en cada muestra**, para volver a clasificar con cualquier otro criterio. El crudo son unos
  megas por mundo y se queda en el disco, fuera de git.
- **No se guardan** quién desciende de quién ni los cromosomas: medio giga por mundo, y no hay sitio para 25. Se rehacen iguales repitiendo la orden.
- De C1 y C4, el informe, la serie y el resumen de cada semilla. De C5, el informe y todas las muestras.

## Presupuesto y orden

Tres tandas de 120 minutos como mucho, `compB-1` a `compB-3`, con la misma orden: cada una sigue donde se quedó la anterior. Antes de cada simulación se mira
si cabe; el informe se rehace tras cada bloque; y nada pasa del **miércoles 30 a las 13:30** (el plan decía el lunes 28; se amplió el 27-12-2026, entre la primera tanda y la segunda, porque la cola estaba retenida, sin tocar criterios ni predicciones). Orden: C1, C2, la semilla 1 del artículo, C3, C1b, C4 y C5. Los mundos van en una sola lista, para que ningún hilo espere al más lento, y el
informe se rehace tras cada uno.

Estimación con 6 hilos: C1, 16 min; los 25 mundos, de 105 a 190; C1b, 8; C4, 90; C5, 50. En total, de 270 a 355 minutos, y no todos los 348 de las tres tandas se
aprovechan: **C5, y quizá C4, pueden quedarse fuera**. Si un mundo tarda 45 minutos, los 12 de C2 caben justos en `compB-1`. Lo que no quepa se dice, no se da por hecho.

## Lo que ya se había visto al escribir este plan

- Los resultados publicados y los de la auditoría. Que el corte cambia el resultado del mundo de la semilla 1 (63 % con el 5 %, 15 % con el 10 %) ya se sabía: el 5 % se
  elige por ser el del protocolo del artículo, no por lo que dé.
- **Tres de los 18 mundos del artículo no llegan al año 10** (00:45, 01:02 y 01:24 acaban en los años 8,2, 6 y 4,8), así que no podían cumplir su criterio: el
  «1 de 18» es en realidad 1 de 15. Visto en los datos guardados al preparar esto.
- Pilotos, que no cuentan: semilla 1 del mundo de las 03:32, 3,7 años (idéntico al del artículo); tabla 1, semilla 2, hasta 1,3 años, que no se usó
  más que para medir el tiempo y probar los análisis, aunque se repetirá entero en C3; la semilla 7 de la base del 19, 4 años (35 letras a los 2-4 años), que también se repite en C1; `gasto`,
  semillas 101 a 103, 3 años, para ver que se enciende (36 ± 3 letras);
  y la semilla 1 del 16, 2 y 3 años.
- El guion se ensayó entero con un simulador de mentira que inventa resultados.

## Lo que se queda fuera

- Repetir el 19.2 y el 19.3 con otras tablas, y el 17.3 y el 17.4 con más semillas o tablas (puntos 5, 7 y 8 de la auditoría): no caben, y casi todo se arregla con la redacción.
- El 16-a, el 16-d, el 17.1, el 17.2 y los demás del artículo: la auditoría dice que no hace falta simular.
- La «puerta trasera»: la replica otro agente (`08-replica-puerta-trasera.md`).

## Cambios tras la revisión

Revisión independiente del 2026-12-26 (`notas/jornada-2026-12-26/revisiones/diseno-compB.md`), aplicada antes de que corriera nada. La versión anterior está en el commit `8557c3f`.

| Qué decía la revisión | Qué se ha hecho |
|---|---|
| C1: `toxicos-gratis` es la base, número a número | Comprobado. Fuera la serie; el veredicto es sobre el total. Se añade `gasto` (C1b), que sí puede dar algo distinto |
| C2b: el control sin efecto está casi vacío, y el valle puede no caer en el corte | El valle tiene que caer en el corte; el control ya no decide |
| C2 podía decir «tres formas» aunque C2b dijera que no | La frase depende de C2b |
| C2: faltaba decir que el mundo de las 02:57, casi igual, no cumple en ninguna de 8 | Comprobado y dicho; la predicción baja |
| C2: «frecuente» con 7 de 12 decía más que su intervalo | «Más de la mitad», solo desde 10 de 12; de 3 a 9, la cuenta y su intervalo |
| C3b: juntar las tablas esconde las diferencias; en la 3 una capacidad es más rara | Prueba exacta con las cuatro tablas; la 10 en vez de la 3 |
| C4: «no es huella» podía salir por falta de datos | Solo si el intervalo de los años 50 a 60 queda por debajo de 10 letras |
| C5: la ventana de un año no ve ciclos de un año o menos | Decide la de 60 días |
| Presupuesto: la segunda ronda de mundos podía no caber en la primera tanda | Una sola lista de mundos, con la semilla 1 detrás de C2 |

**No se ha aplicado** no simular dos veces los primeros 40 años de `base` (están también en C4): son 8 minutos, y así C1 no depende de que C4 llegue a correr. Tampoco la serie
opcional con `costeToxico=0.5`: diría si hay gradación, pero no por qué vía acorta, que es lo que se pregunta C1b.
