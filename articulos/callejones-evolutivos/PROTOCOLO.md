# Protocolo de medida

Escrito el 2026-12-26, después de explorar la semilla 1 de los cinco archivos `parametros-20261226-*.json`
(y las semillas 2 y 3 del de las 02:57, sin acabar) y **antes** de simular las semillas 2 a 6 del de las 02:23.

**Afirmación que se comprueba (Juan Luis, 2026-12-26).** En estos mundos hay biodiversidad y callejones
evolutivos: linajes de depredadores que, aunque evolucionan y dan subespecies, siguen siendo principalmente
depredadores; otros de organismos fotosintéticos con pocas defensas, y otros con muchas defensas.

**Corridas.** `parametros-20261226-0223.json`, semillas 1 a 6, 20 años, una muestra cada 40 días. La 1 es de
exploración; las cifras que confirman o desmienten son las de las semillas 2 a 6.

**Definiciones.**
- *Cazador*: tiene ataque y la luz no le cubre el gasto de seguir vivo (la del experimento 8).
- *Planta*: la luz le cubre gastos. En cada muestra con 50 cazadores o más, *protegida* si al menos la mitad
  de los cazadores vivos no pueden con su defensa (ataque ≤ defensa), y *expuesta* si no.
- *Linaje*: todos los descendientes vivos de un organismo de una muestra anterior.

**Medidas.**
1. *Conviven las tres formas de vida* en una muestra si cada una es al menos el 5 % de la población. Se da la
   parte de las muestras de los años 10 a 20. Se da por buena la convivencia en una semilla si pasa en más de
   la mitad de ellas.
2. *Los cazadores viven de la caza*: parte de su energía que viene de presas, contando toda la luz que podrían
   recibir (es una cota inferior).
3. *Consistencia*: de los descendientes vivos un año después de los cazadores (y de cada tipo de planta), qué
   parte sigue en su grupo, frente a la parte que ese grupo es de toda la población.
4. *Subespecies*: cuántos cromosomas distintos hay dentro de los linajes de cazadores y cuánto se diferencian.
5. *Callejón*: (a) qué parte de los descendientes de cazadores vuelve a vivir de la luz al cabo de 1, 2 y 4
   años; (b) si la probabilidad de que una cría de cazador recupere la fotosíntesis por mutación baja con el
   tiempo que lleva su linaje cazando; (c) para cada disposición de los genes en el cromosoma, el nivel máximo
   de fotosíntesis que permite tener una defensa dada, calculado exactamente.
   (d) si las plantas expuestas *atrapadas* (con los genes en sitios que no permiten, a la vez, cubrir gastos
   con la luz y tener la defensa que protege) tienen menos descendientes protegidos al cabo de 1, 2 y 4 años
   que las expuestas no atrapadas; y qué parte de los descendientes conserva los genes en el mismo sitio.

La (d) se añadió después de ver en la semilla 1 que los descendientes de los cazadores volvían a la luz y que
las plantas expuestas tenían un techo de defensa por debajo del ataque de los cazadores. En ese momento las
semillas 2 y 3 estaban corriendo y no se había mirado ninguna medida suya.

**Qué desmentiría la afirmación.** Que no convivan las tres; que los descendientes de cazadores no sean
cazadores más a menudo de lo que tocaría por azar; o que vuelvan a la luz sin dificultad, en cuyo caso habría
consistencia, pero no callejón.

## Segunda ronda

Escrita el 2026-12-26, vistas las semillas 1 a 6 del archivo de las 02:23 y las 1 a 3 del de las 02:57, y
**antes** de simular las semillas 4 a 8 del de las 02:57 (20 años, una muestra cada 40 días).

Lo que se ha visto y se quiere comprobar con semillas nuevas:

- **H1. Linajes duraderos de cazadores.** Hay *linaje duradero* si un linaje de cazadores dura 2 años o más y
  llega a ser el 1 % de la población. Se da el número de semillas de 5 en que aparece.
- **H2. La puerta se cierra.** En las semillas con linaje duradero, la probabilidad de que una cría de cazador
  recupere la luz por mutación de una letra es, en los linajes que llevan 2 años o más cazando, menos de la
  mitad que en los que llevan menos de tres meses.
- **H3. Se sale del callejón cazando.** Cuando el gen de la fotosíntesis aparece en un sitio nuevo y llega a
  tenerlo el 5 % de la población, sus antepasados habían perdido antes el gen y vivían de la caza. La
  desmiente un solo caso en que el sitio nuevo salga de una planta que no había dejado de serlo.

## Resultado

Escrito el 2026-12-26, con todas las corridas terminadas. Los informes están en `datos/`.

- **Ronda 1** (02:23, semillas 2 a 6): cazadores asentados en 0 de 5 (máximo, 0,54 % de la población) y
  convivencia de las tres formas en el 0 % de las muestras. Lo visto en la semilla 1 no se repite.
- **H1** (02:57, semillas 4 a 8): linaje duradero en 3 de 5 (4, 6 y 8).
- **H2**: se cumple en 2 de esas 3. Probabilidad con 2 años o más, partida por la de menos de tres meses:
  0,37 (semilla 4), 0,70 (semilla 6, no se cumple) y 0,29 (semilla 8).
- **H3**: desmentida. En las semillas 4, 5 y 8 hay sitios nuevos que vienen de plantas (4 casos). Además, en las
  corridas de exploración ya había excepciones mínimas (0,02 % y 0,12 %) grabadas antes de escribirla.
- **03:32, semilla 1** (exploración; es el mundo exportado hasta el año 10,6): convivencia en el 63 % de las
  muestras de los años 10 a 20, el único mundo de 18 que cumple el criterio. En él la puerta no se cierra
  (cociente de H2, 1,34).

## Añadido tras una revisión

Escrito el 2026-12-26 por la noche, después de ver todos los datos. Nada de esto es comprobación: es otra lectura de los mismos 18 mundos.

- **No consta en git que el protocolo sea anterior a los datos**: entraron en el mismo commit (`4a5b014`).
- **Convivencia:** solo 15 mundos llegan al año 10, así que es 1 de 15. En el 03:32 depende del mínimo que se pida a cada forma: 82 % de las
  muestras con el 3 %, 63 % con el 5 % (el fijado), 34 % con el 7 % y 15 % con el 10 %.
- **Umbral de luz:** el protocolo dice «la luz le cubre gastos» sin decir en qué latitud. Se usó el del ecuador. Con el de cada latitud, el 03:32
  baja al 47,4 %, y ningún mundo cumple el criterio (`datos/umbral-por-latitud.txt`).
- **Sitios nuevos del gen de la fotosíntesis:** 17 llegaron al 5 % de la población. H3 se miró en 12; los otros 5 venían de organismos
  sembrados al azar al principio.
- **Salidas del techo de defensa:** la medida 5 solo seguía el gen de la fotosíntesis. Siguiendo también el de la defensa hay cuatro mundos en que
  se sale, no tres: en 02:57, semilla 8, se salió sin dejar de ser planta (`datos/salidas-del-techo.txt`).
- **Herencia de «protegida» y «expuesta»:** se compara (parte que sigue − azar) / (1 − azar), a un año. Es peor en las protegidas en 6 de los 8
  mundos con linajes duraderos, y prácticamente igual en 03:32 (0,90 y 0,90) y en 02:57, semilla 1 (0,93 y 0,95).

## Comprobación con mundos nuevos

Escrito el 2026-12-28. Las dos comprobaciones las diseñaron y corrieron otras sesiones, con el plan y los criterios comiteados antes de simular;
aquí solo se recoge lo que dicen. Informes copiados en `datos/` (`replica-puerta-trasera*.txt` y `convivencia-repetida*.txt`); lo que lleva
`-posterior` se contó después de ver los datos y es exploración.

- **Salida del techo pasando por la caza** (`experimentos/08-cromosoma-circular/replica-puerta-trasera/REPLICA.md`; hallazgos 8.P1 a 8.P5).
  Parámetros de las 02:57; 25 mundos con la mitad de la población topada (techo menor que 7), copiados con la puerta abierta y tapiada y
  seguidos 10 años como mucho; escapar es que el 5 % de la población supere el techo de sus antepasadas. Con la puerta abierta escapan 15 de
  25, 10 por la caza (40 %; IC 95 %: 23-59 %); tapiada, 7 (28 %; 14-48 %); 8 mundos escapan solo con ella abierta y ninguno al revés
  (p = 0,004). Por la caza son 10 de 15 escapes (p = 0,15): no se demuestra que sea el camino habitual ni que haga falta. Sin ataques (8
  mundos), ninguno escapa. Quién es planta se decide con el umbral de cada fila: estas cifras no existen con el del ecuador.
  Posterior: con listones del 10 y el 20 % la diferencia entre abierta y tapiada no es significativa (p = 0,06 y 0,19); 60 de las 68
  aperturas por la caza venían de topadas con ataque de 2 o más.
- **Convivencia** (`experimentos/comprobaciones-16-19/PLAN.md`, apartados C2, C2b y C3). Parámetros de las 03:32, 20 años. Con el umbral
  del ecuador, el de este artículo: 0 de 12 semillas nuevas cumplen la medida 1 (IC 95 %: 0-26 %; el que más, el 4 % del tiempo) y 0 de 12
  con las tablas de código 1, 2 y 10 (el que más, el 37 %). Con el de cada fila, que es el que decide en aquel plan: 0 de 12 y 1 de 12.
  Linaje duradero (H1), en 4 de 12 y en 4 de 12. Dos montones de defensa separados por el ataque típico: 2 de 11 mundos con el umbral de
  fila (el fijado) y 1 de 8 con el del ecuador (posterior): no concluyente. Por el criterio de aquel plan, el artículo deja de decir «tres
  formas de vida» y dice «cazadores y plantas a los dos lados de su ataque típico».
- **Resultado para este protocolo.** La medida 1 (convivencia) no se repite. H1 se repite en otros mundos. H3 seguía desmentida; la
  comprobación añade que la salida por la caza existe y que cerrarla reduce las salidas, sin ser la única.
