# Experimento 29: recursos que se agotan. ¿Salen varios oficios a la vez?

**Característica:** 1 (biodiversidad) de [FILOSOFIA.md](../../FILOSOFIA.md).

**Estado (2026-12-28):** hecho y analizado. **Sin revisar por Juan Luis.** Los criterios y las predicciones se comitearon antes de la tanda (`3e9d67b`) y no se han tocado.

**En pocas palabras:** sí. La población se parte sola en tres oficios de un tercio cada uno, y si uno se enrarece, vuelve (8 semillas de 8). Con el coste
de la serie principal (s = 1,5) hace falta que cada recurso se agote por su lado, que la comida escasee (con el doble siguen los tres; con diez veces más, no), que ser generalista cueste y comer a más de una casilla.
Que los oficios que viven de un solo recurso sean tres como mucho está puesto en las reglas.

Los experimentos 6, 8 y 16 buscaron biodiversidad en un tablero igual en todas partes y no la encontraron: con las mismas reglas para todos,
una forma de vida acababa quedándose con todo. Aquí el tablero también es igual en todas partes, pero hay **tres recursos que se agotan**. Si muchos
viven del mismo, ese recurso escasea y le va mejor a quien viva de otro. Ser raro tendría premio, y podrían convivir varios oficios.

**No es una idea nueva: es una reproducción, con controles.** Østman, Lin y Adami (2014) lo vieron en organismos digitales sin espacio, con nueve
recursos: la diversidad aparece cuando los recursos se agotan, son escasos y ser generalista cuesta. Aquí se prueba con espacio, con organismos que
viven quietos en su casilla y solo compiten con los de alrededor.

**Lo que este experimento no puede demostrar.** Los tres recursos y el coste de ser generalista están puestos en las reglas. Un sí querrá decir que
con eso basta para que una población de generalistas iguales se parta sola en oficios que conviven, no que los oficios salgan de la nada. Y
el número de oficios que viven de un solo recurso no puede pasar de tres.

## Preguntas

1. ¿Se parte la población en varios grupos que viven cada uno de un recurso, y conviven?
2. ¿Es una convivencia con equilibrio, en la que al grupo que escasea le va mejor y se recupera, o solo tardan en desaparecer?
3. ¿Cuáles de los tres ingredientes hacen falta: que los recursos se agoten, que escaseen, que ser generalista cueste?
4. ¿Cuánto tiene que costar ser generalista? ¿Depende de lo lejos que se come?

## En qué cambia el modelo

El mecanismo está en `js/motor/recursos.js` y se enciende con `recursos` = 3; con 0 no se gasta azar y todo da lo mismo número a número. La
regla completa está en [ESPECIFICACION.md](../../ESPECIFICACION.md#recursos-que-se-agotan-experimento-29).

- **Existencias.** En cada casilla hay de los tres recursos. Se reponen 0,2 por ciclo, hasta un tope de 20. Todas las casillas son iguales.
- **Aptitudes.** Cada organismo reparte una unidad entre los tres recursos: (0,33; 0,33; 0,33) es un generalista y (1; 0; 0), un especialista. La
  cría hereda el reparto con una mutación pequeña (desviación 0,05). **No hay tipos fijados**: cualquier reparto vale, y todos empiezan de generalistas iguales.
- **Comer.** Una vez por ciclo, cada organismo prueba una casilla al azar a 3 casillas de distancia o menos y se come de cada recurso la parte
  0,25 · aptitud^s de lo que haya.
- **El coste de ser generalista es el exponente s.** Con s = 1 no cuesta nada. Con s = 1,5, un generalista come el 58 % de lo que comería un
  especialista con las mismas existencias; con s = 2, el 33 %.
- **Control: agotamiento común** (`agotamientoRecursos = comun`). Lo que come cada uno se descuenta a partes iguales de los tres recursos de la casilla. La comida escasea
  igual, pero vivir de un recurso no lo gasta más que a los otros, y ser raro no tiene premio.
- **Testigo.** Cada organismo lleva un segundo reparto que se hereda y muta igual y no hace nada. Dice cuántos grupos salen por azar.

Lo demás es lo más simple posible: sin luz, sin ataques, sin moverse, todos con la misma capacidad y el mismo umbral para criar, cría en una casilla
vecina y mortalidad al azar de 0,0004 por vecina y ciclo (unas 53 generaciones por año con el tablero medio vacío).

La comida entra de fuera, como la luz en otros experimentos: 0,6 unidades de energía por casilla y ciclo como mucho, entre los tres recursos (sin agotamiento, no hay límite). Las aptitudes van aparte del reparto de
100 unidades entre ataque, fotosíntesis y defensa del experimento 6, que aquí está apagado.

**Por qué se come alrededor y no solo en la propia casilla.** Si cada uno comiera solo de la suya, no competiría con nadie: ser raro no daría ninguna
ventaja y no habría nada que probar.

## Pilotos

Semilla 901, una por caso, de 4 a 8 años. **No cuentan como resultado.** Las cifras están en [pilotos/simulaciones.csv](pilotos/simulaciones.csv) (`r3` es comer a 3 casillas y `r1`, a 1).

- Con s = 1,5 y comiendo a 3 casillas, la población se parte en tres especialistas de un tercio cada uno antes del año 1,5. Si a uno se le
  deja en el 8 %, vuelve al 33 % en un cuarto de año.
- Comiendo a 1 casilla, con el mismo s, todos siguen siendo generalistas. Con s = 2 aparecen dos grupos al cabo de unos años. **La distancia a la que se come
  es un cuarto ingrediente**, que no estaba en el encargo: por eso tiene sus series.
- Con s = 1 y 1,1, un solo grupo de generalistas. Con 1,17, un solo grupo ancho. Con 1,25, tres grupos desde el año 2.
- Con diez veces más de todo, o sin agotamiento y con las existencias en 20, sobra comida: todos están casi llenos y las aptitudes se
  dispersan casi como el testigo.
- Sin agotamiento y con las existencias fijas en 8 salen tres especialistas en medio año, pero desiguales, y van desapareciendo. El tablero se llena (2000 organismos en vez de 1000).
- Con agotamiento común salen tres especialistas desiguales (63, 19 y 18 % en el año 2), con tantos organismos y tan poca comida como con todo puesto. Los
  dos menores, dejados en el 5 %, seguían por debajo del 10 % dos años después.
- Con s = 3 y comiendo a 1 casilla, los generalistas del principio se mueren de hambre en medio año. Por eso no se pasa de 2,25.

Las predicciones de abajo están escritas **después** de ver estos pilotos y **antes** de la tanda. Para `completo`, `comun`, `sin-coste`, `abundante`, `neutro`,
`radio1` y casi todos los costes, son lo que ya se vio con una semilla: la tanda dice si se repite con ocho nuevas y más tiempo. Predicciones de verdad son las de `radio2`, `radio2-s1.2`, `comida-x1.5` y las de
`comun` a los 24 años. También los umbrales con los que se deciden los grupos (el hueco de 0,1 y los demás) se fijaron con los pilotos a la vista.

## Revisión independiente, antes de la tanda

El 2026-12-26, un revisor independiente leyó la ficha, el motor y el análisis. El mecanismo le pareció bien. **Lo de abajo es lo corregido**; el diseño anterior está en el commit `0c0d968`. Lo que cambió:

- **El control del agotamiento.** Era `sin-agotar`, que quita a la vez la escasez: el tablero se llena y nadie pasa hambre. Ahora deciden `comun` y `comun-2`.
- **La vuelta.** Se promediaban los grupos de cada mundo, y un grupo mejor que los demás, sea raro o no, daba «sí». Ahora vale la del grupo que menos se recupera.
- **Las extinciones** contaban como «un oficio». Ahora la serie «se extingue» y no sirve para nada más.
- **Lo que solo repite los pilotos** se dice, y hay series nuevas con predicción de verdad: comer a 2 casillas y vez y media de comida.

## Series

Tablero de 64 × 32, tres recursos, ocho semillas por serie: 1 a 8, y 11 a 18 en las dos series que acaban en el año 2 (ninguna se ha usado en pilotos). El plan está en [series.json](series.json), en orden de importancia: si la
tanda se queda sin tiempo, falta lo último.

| Serie | Qué cambia | Años |
|---|---|---|
| **`completo`** | los tres ingredientes | 24 |
| **`comun`** | lo comido se descuenta por igual de los tres recursos: hay escasez, pero ser raro no tiene premio | 24 |
| `completo-2`, `comun-2` | como las dos anteriores, y los grupos se enrarecen en el año 2 | 2 |
| `sin-coste` | s = 1 | 24 |
| `abundante` | reposición y tope por 10 | 24 |
| `neutro` | control: las aptitudes no sirven para nada | 24 |
| `radio1` | se come a 1 casilla | 24 |
| `s1.25`, `s1.1`, `s1.2`, `s2` | otros costes | 16 |
| `radio2`, `radio2-s1.2` | se come a 2 casillas, con s = 1,5 y con 1,2 | 16 |
| `radio1-s2`, `radio1-s2.25` | se come a 1 casilla, con otros costes | 24 y 16 |
| `desde-uno`, `comun-desde-uno` | todos empiezan especializados en el mismo recurso | 16 |
| `sin-agotar` | ni agotamiento ni escasez de comida: existencias fijas en 8 | 24 |
| `comida-x1.5`, `comida-x2` | reposición y tope por 1,5 y por 2 | 12 |

**Por qué hay dos series que acaban en el año 2.** Sin premio al raro también salen tres especialistas enseguida, y el azar los va borrando. A los 24 años puede no quedar un segundo grupo que enrarecer, y no se
podría mirar si vuelve. En el año 2 todavía hay varios.

**Por qué no están las otras combinaciones de quitar dos ingredientes.** Darían un solo grupo por construcción, no por lo que pase en el mundo. Con s = 1 y los tres recursos siempre iguales
(agotamiento común o ninguno), todos los repartos comen lo mismo. Con comida de sobra, todos están llenos coman como coman. En los dos casos las aptitudes no cuentan, y eso ya es `neutro`. A `abundante` le pasa
casi lo mismo, así que de la escasez dicen más `comida-x1.5` y `comida-x2`.

La misma semilla en dos series **no** da mundos emparejados: se comparan como muestras independientes.

## Medidas y criterios, fijados antes de la tanda

Las cuentas están en `herramientas/recursos-analisis.mjs` y `herramientas/recursos-grupos.mjs`, comiteados a la vez que esta ficha. Se mide cada medio año.

**Grupo.** Un montón de organismos de aptitudes parecidas, separado de los demás por un hueco. La distancia entre dos repartos es la parte de la
unidad que habría que cambiar de recurso. Dos organismos van juntos si hay entre ellos una cadena de organismos con pasos de 0,1 o menos,
contando solo los que tienen cerca al menos el 2 % de la población. Así, unos pocos mutantes a medio camino no juntan dos grupos. No se dice de antemano cuántos ni dónde.

1. **Presencia.** Una simulación pasa si tiene **dos grupos o más del 10 %** en el 90 % de las muestras de la segunda mitad (con el tablero medio vacío, unas 640 generaciones
   en las series de 24 años y 420 en las de 16; con el tablero lleno, el doble). La serie da **sí** con 7 semillas o más de 8, y si además el testigo no pasa en más de una; **no** con 1 o ninguna;
   si no, **a veces**. Al lado se da la misma cuenta con el corte del 5 %, que no decide.
2. **Vuelta.** Al acabar, de cada mundo salen ramas: una intacta y una por cada grupo. En cada una, a tres de cada cuatro organismos de ese grupo se
   les cambian las aptitudes por las de organismos de los otros grupos, sin matar a nadie, y se sigue 2 años (unas 105 generaciones; 220 con el tablero lleno). La **recuperación** es 0 si el grupo se queda donde se
   dejó y 1 si vuelve a su parte de antes; se usa la media del segundo año, y de cada mundo vale **la del grupo que menos se recupera**. Si el intervalo del 95 % entre semillas queda entero
   **por encima de 0,5, sí**; entero por debajo, **no**; si no, no concluyente. Solo se mira si hay ramas en 7 semillas o más.
   - Con el que menos, y no con la media, porque un grupo que sea mejor sin más vuelve aunque ser raro no tenga premio; entonces son los otros los que no vuelven.
3. **Veredicto de cada serie.** «Oficios estables»: presencia y vuelta. «Oficios sin equilibrio»: hay grupos, siempre o a veces, y no vuelven. «Un oficio»: no hay presencia. «Se extingue»: se extinguen 2 poblaciones o más; esa serie no cuenta ni
   para los ingredientes ni para el umbral. Lo demás, no concluyente. **Con menos de 8 semillas acabadas no hay veredicto.**
4. **Qué ingredientes hacen falta, con s = 1,5.** Uno hace falta si `completo` da oficios estables y la serie sin él da un oficio o varios sin equilibrio. No hace falta si sin él también salen
   estables. Las series son `comun` (que cada recurso se agote por su lado), `abundante`, `sin-coste` y `radio1`. `comun-2` también vale para el primero, si `completo-2` da oficios estables: basta con que una de las dos lo conteste, si la
   otra no la contradice. Si `neutro` no da un solo oficio, la medida no sirve y no se contesta. `sin-agotar` no decide nada.
5. **Umbral del coste.** Entre el mayor s que da «un oficio» y el menor que da «oficios estables».

**Sin criterio, para entender lo que pase:** de qué come cada grupo; desde qué año hay grupos y cuánto dura cada uno; existencias; cuánto gana por generación el
grupo enrarecido; descendencia por cabeza de cada grupo frente a su parte de la población (sale negativa hasta por puro azar: solo vale comparada con otra serie);
cuántos descendientes cambian de grupo; y, en `completo`, cuántos grupos quedan tras 10 años sin mutación. Nadie come a nadie, así que no hay nada que decir de
presas y depredadores.

## Predicciones

1. `completo`: tres grupos de un tercio cada uno en las ocho semillas, cada uno con más del 90 % de su comida de un solo recurso. Oficios estables. Sin
   mutación siguen los tres.
2. `comun`: salen especialistas, porque especializarse rinde, pero nada premia al raro y el azar los va borrando. A los 24 años queda uno solo en al menos la mitad de las semillas. En `comun-2` hay
   varios y **no vuelven** si se enrarecen; en `completo-2`, sí, todos (recuperación cerca de 1). **Es la predicción que más importa.** En `sin-agotar`, como en `comun`.
3. `sin-coste` y `abundante`: un oficio. En `abundante`, las aptitudes se dispersan como el testigo, porque a nadie le falta comida.
4. `neutro`: un grupo ancho, como el testigo.
5. `radio1`: un oficio, de generalistas. Es con s = 1,5; con s = 2 espero varios (el piloto se partió, pero tarde).
6. `desde-uno`: acaba como `completo`. `comun-desde-uno`: un solo oficio, casi siempre el del principio.
7. **Umbral del coste.** Si todos comieran de la misma despensa, bastaría cualquier s mayor que 1. Pero un especialista vive rodeado de sus crías, que comen de lo mismo, y agota
   lo suyo alrededor. Si φ es la parte de lo que se come alrededor de él que se comen él y sus parientes, haría falta s > 1/(1 − φ). No he medido φ.
   - A 3 casillas, entre 1,17 y 1,25; a 1 casilla, entre 1,5 y 2. **Esto no es una predicción: son los pilotos.**
   - **A 2 casillas no hay piloto.** De los otros dos umbrales salen φ de 0,17 y 0,43 aproximadamente; pasando de uno a otro en proporción al logaritmo de la distancia, a 2 casillas φ sería 0,24 y el umbral, 1,3. Por
     tanto, `radio2-s1.2` da un oficio y `radio2`, con 1,5, oficios estables.
   - En `comun`, el especialista no agota lo suyo más que lo de los demás: por eso allí también salen especialistas.
8. `comida-x1.5`: oficios estables. Con 0,6 de comida por casilla viven unos 1000 organismos, así que con 0,9 vivirían unos 1500 y seguiría faltando comida. `comida-x2`: dudo, porque el tablero ya casi se llena.

**Qué se vería si la idea fuera falsa.** En `completo`, un solo grupo, o varios que al enrarecerlos se quedan donde están. O lo mismo en `comun`
que en `completo`: entonces los grupos no se deberían a que los recursos se agotan.

## Resultados

Tanda del 2026-12-28: las 21 series, 168 simulaciones, sin cortes ni extinciones. **Son 8 semillas por serie.** El informe que escribe el programa está en [resultados/informe.md](resultados/informe.md) y las medidas de cada
simulación, en `resultados/medidas.tar.gz`. Los criterios son los de arriba, sin cambios. Un recuento aparte, hecho desde las medidas con otro programa, da los mismos números en las 21 series.

| Serie | Semillas con dos grupos o más | Recuperación del grupo que menos vuelve (IC 95 %) | Veredicto |
|---|---|---|---|
| **`completo`** | 8 de 8 | 0,97 [0,95; 0,98] | oficios estables |
| **`comun`** | 5 de 8 | −0,15 [−0,30; −0,00], solo 5 semillas: no se mira | no concluyente |
| `completo-2` | 8 de 8 | 0,97 [0,96; 0,99] | oficios estables |
| **`comun-2`** | 8 de 8 | −0,26 [−0,35; −0,16] (la media de todos los grupos, mirada después: −0,08 [−0,20; 0,04]) | oficios sin equilibrio |
| `sin-coste`, `abundante`, `neutro` | 0 de 8 | – | un oficio |
| `s1.1` | 0 de 8 | – | un oficio |
| `s1.2` | 6 de 8 | 0,94 [0,91; 0,97], 7 semillas | no concluyente |
| `s1.25` | 8 de 8 | 0,95 [0,93; 0,97] | oficios estables |
| `s2` | 8 de 8 | 0,98 [0,97; 0,98] | oficios estables |
| `radio2` | 8 de 8 | 0,96 [0,94; 0,97] | oficios estables |
| `radio2-s1.2` | 0 de 8 | – | un oficio |
| `radio1`, `radio1-s2` | 0 de 8 | – | un oficio |
| `radio1-s2.25` | 0 de 8 | 0,72 [0,51; 0,94], solo 5 semillas: no se mira | un oficio |
| `desde-uno` | 8 de 8 | 0,97 [0,96; 0,98] | oficios estables |
| `comun-desde-uno` | 0 de 8 | – | un oficio |
| `comida-x1.5` | 8 de 8 | 0,97 [0,96; 0,98] | oficios estables |
| `comida-x2` | 8 de 8 | 0,98 [0,96; 0,99] | oficios estables |
| `sin-agotar` (no decide) | 4 de 8 | −0,02 [−0,31; 0,27], solo 4 semillas: no se mira | no concluyente |

El testigo no da dos grupos en ninguna semilla de ninguna serie.

### Respuestas a las preguntas

1. **¿Se parte la población?** Sí, en `completo`: tres grupos en las 8 semillas, desde el año 1 hasta el 24 (unas 1270 generaciones). Cada uno tiene entre el 31 y el 35 % de la población en todas las muestras de la segunda mitad.
   De media, cada organismo saca de un solo recurso el 96 % de lo que come (no está medido: se calcula con las aptitudes de cada organismo al acabar). La aptitud principal media es 0,89 (el testigo, 0,61).
2. **¿Hay equilibrio?** Sí. Un grupo dejado en el 8 % está en el 33 % un cuarto de año después, en las 24 ramas (de 0,32 a 0,35). Tras diez años sin mutación siguen los tres en las 8 semillas: no los mantiene la mutación.
3. **¿Qué ingredientes hacen falta, con s = 1,5?** Los tres de la pregunta y también comer lejos, según el criterio fijado:
   - **Que cada recurso se agote por su lado.** Lo contesta `comun-2`: hay grupos, pero el que se enrarece no vuelve (del 8,7 % pasa al 6,3 % en dos años). `comun` por sí sola queda en «no concluyente», porque solo 5 semillas conservan varios grupos toda la segunda mitad. Que no vuelvan sale casi de la propia regla (ver abajo).
   - **Que la comida escasee** (`abundante`, con diez veces más), **que ser generalista cueste** (`sin-coste`) y **comer a 3 casillas y no a 1** (`radio1`): sin cualquiera de ellos, un solo oficio en las 8 semillas. El doble de comida no basta para quitar los oficios.
4. **¿Cuánto tiene que costar?** Comiendo a 3 casillas, el umbral está entre 1,1 y 1,25 (con 1,2, no concluyente). A 2 casillas, entre 1,2 y 1,5. Los dos intervalos se solapan: lo que dice que a 2 hace falta más es s = 1,2, con dos grupos en 6 semillas de 8 a 3 casillas y en 0 de 8 a 2.
   A 1 casilla, con la medida fijada, no hay oficios estables ni con 2,25. **Pero eso depende del corte de 0,1 con el que se separan los grupos** (ver «Posterior a los datos»). Con s = 1,5 no depende: hay un solo grupo con todos los cortes.

### Qué sale de las propias reglas y qué no

**Por aritmética, sin necesidad de simular:**

- Que haya como mucho tres oficios que vivan de un solo recurso: hay tres recursos. La medida cuenta grupos de aptitudes, sean de uno o de varios recursos, y de esos podría haber más.
- Que con s = 1 y las mismas existencias de los tres dé igual un reparto que otro.
- Que con comida de sobra las aptitudes casi no cuenten (`abundante`): todos están llenos.
- Que un recurso que comen pocos se gaste menos, y que eso premie a quien vive de él. Lo que no dice la cuenta es si el premio basta para que ningún grupo se pierda.
- **Que en `comun` los grupos no vuelvan.** Como lo comido se descuenta de los tres por igual, las existencias de los tres recursos son siempre idénticas. Lo que come cada uno no depende de cuántos haya de su oficio, y solo queda el azar.
  El «no» de `comun-2` estaba casi asegurado: comprueba que el control hace lo que tenía que hacer. Lo informativo es la otra mitad, que en `completo` el premio baste.
- Que en `comun` rinda especializarse: con las mismas existencias de todo y s mayor que 1, come más quien se dedica a uno solo.

**No se sigue de esas cuentas:** que una población de generalistas idénticos se parta ella sola, con mutaciones pequeñas, en grupos separados; dónde cae el umbral del coste y cuánto depende de la distancia a la que se come; que
con s = 1,5 y a 1 casilla nadie se especialice; y que, sin premio al raro, salgan casi siempre varios oficios a la vez y tarden tanto en perderse.

### Predicciones

| | Predicción | Resultado |
|---|---|---|
| 1 | `completo`: tres grupos de un tercio, más del 90 % de la comida de un recurso, estables, y siguen sin mutación | acertada (8 de 8) |
| 2 | En `comun-2` los grupos no vuelven y en `completo-2` sí. Era la que más importaba | acertada |
| 2 | En `comun`, a los 24 años queda uno solo en al menos la mitad de las semillas | **fallada**: en 3 de 8 |
| 2 | `sin-agotar`, como `comun` | parecido: queda uno solo en 4 de 8 |
| 3 y 4 | `sin-coste`, `abundante` y `neutro`: un grupo; en `abundante`, las aptitudes como el testigo | acertadas (0,61 y 0,61) |
| 5 | `radio1`, un oficio de generalistas | acertada |
| 5 | A 1 casilla con s = 2 espero varios | **fallada** con la medida fijada (0 de 8); con un corte más fino, no |
| 6 | `desde-uno` acaba como `completo`; `comun-desde-uno`, con un solo oficio, casi siempre el del principio | acertada; se quedan en el del principio las 8 |
| 7 | A 3 casillas, umbral entre 1,17 y 1,25 (repite los pilotos) | compatible: entre 1,1 y 1,25 |
| 7 | A 1 casilla, umbral entre 1,5 y 2 (repite los pilotos) | **fallada** con la medida fijada: ni con 2 ni con 2,25; con un corte más fino, hay grupos ya con 2 |
| 7 | A 2 casillas, con 1,2 un oficio y con 1,5 oficios estables | acertada, pero vale poco: el intervalo es ancho, y uno de los dos datos de los que salía, el de 1 casilla, depende de cómo se cuenten los grupos |
| 8 | `comida-x1.5`: estables, con unos 1500 organismos | acertada en los oficios; son 1381 organismos |
| 8 | `comida-x2`: dudaba | estables, con 1717 organismos |

### Posterior a los datos

Lo de este apartado se decidió mirar **después** de ver los resultados. Describe; no prueba nada. Las cifras están en [resultados/posterior.md](resultados/posterior.md) y, las del corte entre
grupos, en [resultados/corte-de-grupos.md](resultados/corte-de-grupos.md). Ninguna cambia un veredicto.

- **A 1 casilla, que haya grupos o no depende del corte entre grupos** (lo encontró la revisión de las conclusiones; la cuenta está rehecha aquí). El criterio separa los grupos con un hueco de 0,1 y da un solo oficio. Con un hueco de 0,075, al acabar hay dos grupos o más
  en las 8 semillas con s = 2 y en las 8 con 2,25, y tres en 12 de las 16. No es solo por afinar: con ese hueco el testigo sigue en un grupo en 7 semillas de 8 con s = 2 y en las 8 con 2,25, y `neutro`, `abundante` y `radio1` (s = 1,5) dan un grupo en las 8. Con 0,06 el testigo ya se parte en muchas series: ese corte no vale.
  - **Son oficios de otra clase.** Donde hay tres, cada uno vive de **dos** recursos y deja el tercero: por ejemplo, (0,45; 0,08; 0,48), (0,46; 0,47; 0,07) y (0,07; 0,49; 0,44). No son mezclas de especialistas: uno a uno, cerca del 90 % de los organismos de esos grupos también vive de dos.
  - **Siguen ahí, al menos dos años más.** Con 0,075 hay dos grupos o más en 30 de 32 muestras con s = 2 y en 32 de 32 con 2,25. Con 0,1, en esos mismos mundos, en 0 y en 16 de 32. Los grupos quedan casi pegados, y el corte de 0,1 los junta y los separa: que con 2,25 el criterio vea dos grupos en unas muestras
    (entre el 31 y el 75 % de las de la tanda, según la semilla) y en otras no es probablemente cosa de la medida.
  - **Lo que no se sabe:** si vuelven al enrarecerlos. No se ha probado, así que no se puede decir que sean estables; tampoco que no los haya.
- **`s1.2` no concluye porque los grupos se tocan, no porque desaparezcan.** El número de grupos cambia 7,4 veces de media en 15 intervalos de medio año. Con un hueco de 0,075 hay tres especialistas al acabar en las 8 semillas.
- **En las series que deciden, el corte no importa.** En `completo`, `comun`, `completo-2`, `comun-2`, `sin-coste`, `abundante`, `radio1`, `radio2`, `radio2-s1.2` y `s1.1`, el número de grupos al acabar es el mismo con 0,075, 0,1 y 0,125. En `s1.25`, con 0,125 bajan de tres a dos en 2 semillas; dos o más hay siempre.
- **Cambios de oficio.** La característica 1 pide que de tarde en tarde un linaje cambie de grupo. En `completo`, con los tres oficios ya formados, no se ha visto ninguno: 0 de 95 395 descendientes mirados al cabo de un año, en 8 semillas. Con s = 1,25 a 3 casillas cambia el 0,26 % al año, y a 2 casillas con s = 1,5, el 0,40 %,
  en las 8 semillas de cada una, y los tres oficios siguen estables. Con s = 1,5 a 3 casillas también se cambia cuando hay oficios vacíos: en `desde-uno` todos empiezan viviendo del mismo recurso y acaban en los tres oficios en 8 semillas de 8. *Hipótesis:* frenan el cambio lo que se pierde al pasar por en medio y que el oficio de llegada ya esté ocupado.
- **«No vuelven» no quiere decir que ser raro perjudique.** El −0,26 de `comun-2` es del grupo que peor vuelve de cada mundo, y elegir el peor lo baja. La media de todos es −0,08 [−0,20; 0,04]: compatible con que no haya ni premio ni castigo.
- **Dónde vive cada oficio.** En `completo` están mezclados por todo el tablero, sin zonas grandes: es del mismo oficio el 52 % de los vecinos inmediatos, y a 2 casillas ya solo el 30 % (por azar, 33 %).

## Hallazgos

Los mismos que en [HALLAZGOS.md](../HALLAZGOS.md). Sin revisar por Juan Luis.

- **29.1.** Con tres recursos que se agotan, una población de generalistas iguales se parte sola en tres oficios que conviven en equilibrio.
- **29.2.** Lo que da el equilibrio es que cada recurso se agote por su lado. Si se gastan los tres a la vez también salen especialistas, pero los que escasean no vuelven; esto último sale casi de la propia regla.
- **29.3.** Con s = 1,5 también hacen falta la escasez (con diez veces más comida no hay oficios; con el doble, sí), que ser generalista cueste y comer a más de una casilla.
- **29.4.** Cuanto más cerca se come, más tiene que costar ser generalista. A 1 casilla, con la medida fijada, no hay oficios estables ni con el coste mayor probado, pero eso depende del corte entre grupos: con uno algo más fino sí se ven grupos, y donde hay tres cada uno vive de dos recursos (posterior a los datos; no se ha probado si vuelven).
- **29.5 (posterior a los datos).** En la serie principal, con los tres oficios ya formados, no se ha visto a ningún linaje cambiar de oficio. Con s = 1,25, o comiendo a 2 casillas, alguno cambia de vez en cuando y los tres siguen.

**Hipótesis sin comprobar.** Que con s = 1,5 y a 1 casilla no se partan porque un especialista vive rodeado de sus crías, que agotan lo mismo que él. Encaja con que el umbral suba al comer más cerca, y con que en `completo` el 52 % de los vecinos inmediatos sean del mismo
oficio (por azar sería un 33 %), pero no se ha medido cuánto se quitan los parientes.

**Qué queda.** Probar si los grupos de dos recursos que asoman a 1 casilla vuelven al enrarecerlos, con un criterio fijado antes; medir ese efecto de los parientes; probar con más recursos; ver si los tres oficios aguantan cuando alguien se los puede comer; y que los recursos los produzcan los propios organismos, para que el número de oficios no esté puesto de antemano
([IDEAS.md](../IDEAS.md)).

## Límites conocidos de antemano

- **Tres recursos como mucho dan tres oficios.** No dice nada de cuántos saldrían con más.
- **24 años son unas 1270 generaciones** con el tablero medio vacío, y el doble con el tablero lleno. «Conviven» quiere decir en ese plazo. La prueba de la vuelta es lo que permite esperar que sigan, y solo dice que ningún grupo se pierde por escasear una vez.
- **Que haga falta comer lejos** solo se contesta para s = 1,5. Se eligió comer a 3 casillas porque a 1, con ese coste, el piloto no se partió.
- **Un continuo** de repartos sin hueco en medio cuenta como un solo grupo, aunque en las puntas haya dos especialistas.
- **Los polos** tienen menos vecinas y se muere menos en ellos. Comer no les da ventaja: todas las casillas reciben las mismas visitas. No se mide por latitud.
- Un tablero de 64 × 32 es pequeño, y Østman y otros vieron que con poblaciones pequeñas hay menos tipos.
- El corte de 0,1 para el hueco entre grupos es una decisión. Se guarda el mundo del final de cada simulación por si hay que probar otro, y se dirá que es posterior.

## Cómo repetirlo

```
node --test tests/recursos.test.js
bash experimentos/29-recursos-que-se-agotan/lanza.sh 6
```

La tanda tardó 37 minutos con 6 hilos. Deja los datos en `/tmp/eco-cola/exp29-crudos` y el informe en `resultados/`. Las medidas de aquella tanda están en `resultados/medidas.tar.gz`; los mundos del final no se guardan en git. Se puede cortar y volver a lanzar: no repite lo que ya está.
Lo posterior a los datos y las gráficas salen de esas medidas: `node herramientas/recursos-posterior.mjs` y `node herramientas/graficas-recursos.mjs`.
La tabla del corte entre grupos (`node herramientas/recursos-corte.mjs`) sale de `resultados/organismos-final.bin.gz`, que tiene la casilla y las aptitudes de todos los organismos del final de las 168 simulaciones. **Solo el seguimiento de 2 años a 1 casilla necesita
los mundos completos (`.eco`), que no están en git:** para rehacerlo hay que repetir antes `radio1-s2` y `radio1-s2.25`, que salen iguales con la misma semilla. Sus cifras están en `resultados/seguimiento-*.csv`.
Una simulación suelta: `node herramientas/recursos.mjs --parametros experimentos/29-recursos-que-se-agotan/parametros.json --serie prueba --semillas 901 --anios 8 --rama 2 --ramasin 0 exponenteRecursos=2`.

## Decisiones tomadas

Todas de Claude, 2026-12-26, **sin revisar por Juan Luis** (la revisión independiente también la hizo Claude, en otra sesión).

| Decisión | Por qué | Alternativa |
|---|---|---|
| Tres recursos | Es lo mínimo para distinguir «varios» de «dos bandos» | De 1 a 4 (`recursos`) |
| Se come a 3 casillas | A 1 casilla, en los pilotos no se partían con s = 1,5 | `radio1`, `radio2` |
| s = 1,5 en la serie principal | Ventaja moderada, no la mayor que funciona | `s1.1` a `s2` |
| Empezar de generalistas iguales | Los oficios tienen que salir solos | `desde-uno` |
| Enrarecer cambiando aptitudes en vez de matando | Así no se deja sitio libre, que ayudaría a todos | Matar a tres de cada cuatro |
| Control del agotamiento: descontar por igual de los tres | Es lo único que quita el premio al raro sin quitar la escasez (idea del revisor) | `sin-agotar`, que quita las dos cosas |
| Vale el grupo que menos se recupera | La media da «sí» si un grupo es mejor sin más (idea del revisor) | La media, que sigue en el CSV |
| Sin luz, sin ataques, sin moverse | Aislar el mecanismo | Añadirlos después, si sale |
| Mortalidad de 0,0004 | Más generaciones por año | 0,0001, como en otros experimentos |

## Antecedentes

- **Østman, Lin y Adami (2014)**, *Trade-offs drive resource specialization and the gradual establishment of ecotypes*, *BMC Evolutionary Biology* 14, 113,
  [doi](https://doi.org/10.1186/1471-2148-14-113) (leído entero, en la versión de [arXiv](https://arxiv.org/abs/1310.8634)). Mil organismos sin espacio y nueve recursos. Con mucha entrada de recursos queda un tipo aunque ser generalista
  cueste; con poca y coste alto, casi nueve; sin coste quedan unos dos, que según los autores se irían perdiendo con más tiempo. Lo prueban, entre otras cosas, reintroduciendo tipos raros: de ahí sale la prueba de la vuelta.
- **Chow y otros (2004)**, *Adaptive radiation from resource competition in digital organisms*, *Science* 305, 84-86,
  [doi](https://doi.org/10.1126/science.1096307) (del artículo, solo el resumen; el material suplementario, entero). En Avida, la mayor diversidad sale con una entrada de recursos intermedia.
