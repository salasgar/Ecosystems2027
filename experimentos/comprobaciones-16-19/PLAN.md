# Comprobaciones de los hallazgos 19.1 y 19.5, del experimento 16 y del artículo «Callejones con puerta trasera»

**Escrito el 2026-12-26, antes de lanzar ninguna de estas simulaciones** (lo previo está en «Lo que ya se había visto»). Las pide
la auditoría `notas/jornada-2026-12-26/auditoria-hallazgos-16-17-19.md`. No hay mecanismo nuevo: el motor no se toca. Diseño, criterios y
predicciones son de Claude, sin revisar por Juan Luis. Los criterios no se cambian después: si alguno resulta mal elegido, se dice y se
añade otro análisis, marcado como posterior.

Todo lo lanza `bash experimentos/comprobaciones-16-19/lanza.sh 120 6`, por la cola, y los veredictos los escribe `analisis.mjs` en
`resultados/informe.txt` con las reglas de este plan. En todos, si falta una parte de las simulaciones no hay veredicto.

**Muestras independientes.** La misma semilla en dos condiciones no da mundos emparejados: todas las comparaciones entre condiciones usan el
intervalo de Welch (o Fisher, si son recuentos). Solo se restan por parejas dos medidas hechas **dentro del mismo mundo** (C2b y C5).

## C1. Hallazgo 19.5: «Con tóxicos, el cromosoma es más corto»

> 44 letras frente a 62. Aguantarlos pide una fotosíntesis de casi 13, y lo probable es que quede poca energía para letras; no está comprobado.

**Pregunta.** ¿Lo acorta lo que cuesta el tóxico, o basta con que el código tenga dos capacidades más?

**Corridas.** Tres series de 40 años con las semillas 7 a 18 (el hallazgo usó las 1 a 6): `base`, `toxicos` (`toxicos=2`) y `toxicos-gratis`
(`toxicos=2 costeToxico=0`: las mismas dos capacidades de más, y un tóxico que no cuesta). Cada una, en dos mitades de seis semillas:

    node herramientas/longitud-cromosoma.mjs --parametros experimentos/19-longitud-del-cromosoma/parametros.json --hilos 6 --semillas 7,8,9,10,11,12 --anios 40 … toxicos=2 costeToxico=0

**Medida.** La de la ficha: letras de media en los años 20 a 40. Total = base − tóxicos. Coste = tóxicos gratis − tóxicos.
Capacidades = base − tóxicos gratis. Intervalos del 95 %. La vara para «pequeño» es 8,75 letras, la mitad de la diferencia publicada (17,5).

| Resultado | Veredicto |
|---|---|
| El intervalo del total no queda por encima de 0 | El acortamiento **no se repite** |
| Coste por encima de 0, y capacidades por debajo de 8,75 | **Se confirma**, y la causa es el coste: se puede quitar «no está comprobado» |
| Coste y capacidades, los dos por encima de 0 | **Cambiar la frase**: acortan las dos cosas, con sus cifras |
| Coste por encima de 0; capacidades, ni una cosa ni otra | El coste acorta; que las capacidades también, no se descarta |
| Capacidades por encima de 0, y coste por debajo de 8,75 | **Cambiar la frase**: acorta tener más capacidades en el código, no el coste |
| Otra cosa, o menos de 8 semillas con vida en alguna serie | **No concluyente** sobre la causa |

**Predicción.** Las dos cosas: el coste, unas 12 letras; las capacidades, unas 5, que con 12 semillas quizá no se distingan de 0. No se
comprueba *por qué* acorta el coste (si es por la energía que queda).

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
| 3 a 6 | de 5 a 79 % | **Pasa a veces**; con 12 mundos no se dice si es raro o frecuente |
| 7 o más | desde 28 % | **Es frecuente** en ese mundo: el artículo puede decir que se repite, con su cifra |
| Menos de 12 mundos terminados | — | **No concluyente** |

Si la tanda se corta, solo cuentan las semillas del principio de la lista sin huecos: los mundos que acaban antes no son una muestra al azar.
Los 12 mundos son del mismo juego de parámetros: el veredicto no dice nada de otros.

**Predicción.** Cumplen 3 o 4 de 12 con el 5 %, y 0 o 1 con el 10 %. El umbral por fila cambia el veredicto en un mundo como mucho.

**El mundo del artículo.** Al final de todo, si cabe, se repite la semilla 1 para clasificarla con el umbral por fila. No cuenta para el veredicto.
Si con él deja de cumplir, hay que decirlo en el artículo.

### C2b. ¿Son «expuestas» y «protegidas» dos grupos, o dos lados de un corte móvil?

En cada muestra de los años 10 a 20 con 50 cazadores o más se mira el reparto de la defensa de las plantas, en tramos de un nivel. Hay **dos
montones** si hay un tramo con la mitad de organismos, o menos, que el mayor de cada lado, y a cada lado queda al menos el 5 % de las plantas.
**Control:** lo mismo con la capacidad que no hace nada, porque una población de pocos linajes también da montones por azar.

- **Son dos grupos:** el tiempo con dos montones es mayor en la defensa que en el control (intervalo del 95 % de la diferencia por encima de
  0) y, en la mitad de los mundos o más, la defensa los tiene más de la mitad del tiempo.
- **No se ven dos grupos propios de la defensa:** el intervalo de la diferencia queda por debajo de 10 puntos.
- **No concluyente:** lo demás, o menos de 8 mundos con cazadores en la mitad de las muestras.

**Predicción:** no concluyente; el control dará montones a menudo.

## C3. El mismo mundo con las tablas de código 1, 2 y 3

**Pregunta.** Todo el artículo usa la tabla 0. ¿Conviven las tres formas con otras?

**Corridas.** Las mismas órdenes con `semillaCodigo=1`, `2` y `3`, semillas 2 a 5 de cada una: 12 mundos. **Veredicto** sobre los 12 juntos, con la tabla de
C2. Con 4 mundos por tabla no se dice nada de cada tabla por separado. **C3b, si depende de la tabla:** Fisher de dos colas, 12 mundos de la tabla 0 contra 12
de las otras. Con p < 0,05, «depende de la tabla»; si no, «no se ha visto que dependa», que no es «no depende»: con estos números solo
se ve una diferencia grande (5 contra 0, por ejemplo). Son tres tablas: no representan a todas.

**Predicción.** Cumplen 2 o 3 de 12, repartidos de forma desigual entre las tablas, y p > 0,05.

## C4. Hallazgo 19.1: «No aparece una longitud óptima única, ni en 120 años»

> Con cinco capacidades, desde 20, 40 y 80 letras se llega a 57, 71 y 84. La diferencia está sobre todo en las letras de más: la longitud de partida deja huella.

**Corridas.** `base` (40 letras), `longitudCromosoma=20` y `longitudCromosoma=80`, 120 años, semillas 7 a 18 (el hallazgo, 1 a 6).

**Criterio.** El de la ficha falla un 18 % de las veces aunque no haya diferencias; aquí se usan intervalos. Medida: letras de media en los años 90 a 120.

- Una pareja es **distinta** si el intervalo del 98,3 % de su diferencia (95 % repartido entre tres parejas) no contiene 0; **igual**, si el del 90 %
  cabe entre −10 y 10 letras; si no, **no concluyente**. Diez letras es lo que la ficha dice que no es de fiar entre dos series.
- **Óptimo único.** Alguna pareja distinta: **se confirma** que en 120 años no se llega a una longitud única. Las tres iguales: **cambiar la frase**, las
  tres partidas llegan a lo mismo. Si no, **no concluyente**.
- **Huella.** Se juzga aparte de 20 a 40 y de 40 a 80. **Deja huella** si la pareja es distinta al final **y ya lo era en los años 50 a 60** (intervalo
  del 95 % por encima de 0). Distinta al final pero no en los años 50 a 60: se separaron después, y eso **no es huella**. Igual: **no hay huella**.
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
   talón. Giro = media, para retrasos de 10 días a un año, de corr(talón ahora, arma después) − corr(arma ahora, talón después). Una fluctuación sin
   orden en el tiempo da 0 aunque armas y talones estén relacionados. Decide esta.

| Giro, media de 12 semillas (intervalo del 95 %) | Veredicto |
|---|---|
| Por encima de 0 y por encima del de los testigos, y el intervalo no queda entero bajo 0,1 | **Se confirma** que hay persecución |
| Lo mismo, pero todo el intervalo por debajo de 0,1 | Hay persecución, **pero muy débil** |
| No está por encima de 0 o del testigo, y todo el intervalo queda por debajo de 0,1 | **Cambiar la frase**: el arma más eficaz cambia sin que se mida persecución |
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
si cabe; el informe se rehace tras cada bloque; y nada pasa del **lunes 28 a las 10:45**. Orden: C1, C2, C3, C4, C5 y la semilla 1 del artículo.

Estimación con 6 hilos: C1, 24 min; C2, de 50 a 90 (dos rondas de seis mundos); C3, lo mismo; C4, 90; C5, 50; la semilla 1, de 25 a 45. En total, de
290 a 390 minutos de 348: **C5 o la semilla 1 pueden quedarse fuera**. Al encolar (20:44 del día 26) había
17 tandas delante: si todas agotaran su tope, el turno llegaría el lunes a las 12:50 y no se simularía nada. Lo que no quepa se dice, no se da por hecho.

## Lo que ya se había visto al escribir este plan

- Los resultados publicados y los de la auditoría. Que el corte cambia el resultado del mundo de la semilla 1 (63 % con el 5 %, 15 % con el 10 %) ya se sabía: el 5 % se
  elige por ser el del protocolo del artículo, no por lo que dé.
- **Tres de los 18 mundos del artículo no llegan al año 10** (00:45, 01:02 y 01:24 acaban en los años 8,2, 6 y 4,8), así que no podían cumplir su criterio: el
  «1 de 18» es en realidad 1 de 15. Visto en los datos guardados al preparar esto.
- Pilotos, que no cuentan: semilla 1 del mundo de las 03:32, 3,7 años (idéntico al del artículo); tabla 1, semilla 2, hasta 1,3 años, que no se usó
  más que para medir el tiempo y probar los análisis, aunque se repetirá entero en C3; `toxicos-gratis`, semilla 7, 4 años, igual en C1 (35 letras a los 2-4 años);
  y la semilla 1 del 16, 2 y 3 años.
- El guion se ensayó entero con un simulador de mentira que inventa resultados.

## Lo que se queda fuera

- Repetir el 19.2 y el 19.3 con otras tablas, y el 17.3 y el 17.4 con más semillas o tablas (puntos 5, 7 y 8 de la auditoría): no caben, y casi todo se arregla con la redacción.
- El 16-a, el 16-d, el 17.1, el 17.2 y los demás del artículo: la auditoría dice que no hace falta simular.
- La «puerta trasera»: la replica otro agente (`08-replica-puerta-trasera.md`).
