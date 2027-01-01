# Revisión de las conclusiones del experimento 30 (sucesión en tierra nueva)

- **Fecha:** lunes 28-12-2026, 14:12
- **Commit revisado:** `0236f9e` (rama `experimento-30`), frente a `3d7b8d5` (`main` remoto) y `7f41fe7` (criterios y código con los que corrió la tanda)
- **Veredicto:** las conclusiones se sostienen, con matices que hay que escribir. Todas las cifras que he rehecho coinciden y los veredictos aplican los criterios comiteados. **Se puede fusionar con los cambios de la lista del final** (solo texto; no hay que simular nada).

Abreviaturas: FICHA = `experimentos/30-sucesion-ecologica/EXPERIMENTO.md`; HALL = `experimentos/HALLAZGOS.md`; DESC = `descripcion.html` de la ficha (se publica en la app); NOTA = `notas/jornada-2026-12-26/30-sucesion.md`. Todo está **verificado** leyendo o calculando, salvo lo que se marca como supuesto.

Recuento: **0 graves, 4 medios, 11 menores.**

## El fallo del programa de análisis

- **(a) Existía, y el arreglo es solo eso.** `medir(d, corte = null)` y `s.sims.map(medir)` coinciden desde `3afceda` (26-12, 22:16; en `2c39761` `medir` aún no tenía el segundo argumento). El arreglo cambia una línea. En el mismo commit, `8de2268`, hay además tres columnas nuevas en `semillas.csv` y una función sacada fuera, que no tocan ningún veredicto. El test nuevo falla si se repone la línea vieja (comprobado).
- **(b) El corte es el de antes.** «Los que piden 0,4 o más» está en la ficha desde `2c39761`, y `corteDeRoca` no ha cambiado desde entonces. Los JSON traen el corte (0,4) calculado al simular. Con 0,3; 0,5; 0,6; 0,8 y 1,0 el relevo de lo pedido sale también en 12 de 12.
- **(c) Qué veredictos cambian.** He pasado el código de `7f41fe7` sobre los mismos datos:

| Criterio | Informe original | Rehecho |
|---|---|---|
| A | **NO** (1 de 12) | no concluyente (12 de 12; testigo, 9) |
| D | **no en este plazo** (0 de 12) | **SÍ** (12 de 12; testigo, 1) |
| B4 | no concluyente con los cinco valores | 0,5 da igual; 0,7 no concluyente; 0,9, 1,1 y 1,3 abren la puerta |
| B5 | no concluyente con los dos | SÍ con los dos |
| C, ¿son mayoría? | «no» en los seis | «sí» con 0,8, 0,9 y 0,95 |
| B1, B2, B3, B6, B7, E y C (cuenta) | — | iguales |

Los datos no se han tocado: los 432 JSON de `crudos.tar.gz` y de `/tmp` son idénticos, y al rehacer `informe.md`, `semillas.csv`, `franjas.csv` y `posterior.md` salen iguales byte a byte.

## MEDIO

**M1. La explicación del fallo es falsa en un punto y no dice qué veredictos cambiaron.** FICHA:224-225, NOTA:69.
«Solo la primera se medía bien» no es verdad: ninguna se medía bien. La primera recibía el corte 0 (todos «piden mucho», así que no hay relevo); la segunda, 1,0; la tercera, 2,0, etc. La única con relevo en el informe original es la **semilla 2** de `base`, no la 1. Además, la ficha solo cuenta el «1 de 12»: no dice que A pasó de NO a no concluyente, D de «no en este plazo» a SÍ, y que cambiaron B4, B5 y las mayorías de C. HALL no menciona el fallo.
*Arreglo:* «…así que ninguna se medía con el corte de 0,4 (la primera, con 0; la segunda, con 1; la tercera, con 2…). Cambiaron A (de NO a no concluyente), D (de «no en este plazo» a SÍ), B4, B5 y las mayorías de C; los demás quedaron igual.» Y una línea en HALL: «El informe se rehízo después de la tanda por un fallo del programa, sin cambiar criterios».

**M2. El «sí» de la lava no es una prueba más fuerte que el «no concluyente» de `base`, y la app y la nota no avisan.** FICHA:306-307 y 320, HALL:578, DESC:12, NOTA:56-57.
Las dos series duran distinto (80 000 y 150 000 ciclos). Con `base` cortada a 80 000, el testigo sale en 3 de 12: el criterio lo admite y **A habría dado SÍ**. El testigo de `base` pasa de 3 semillas (a 60 000-80 000) a 6 (100 000), 8 (110 000) y 9 (130 000). Es decir, la duración basta para explicar toda la diferencia de veredicto. «En parte» se queda corto y, dicho de la lava, no está probado: nadie la ha alargado. DESC y NOTA presentan la lava como confirmación sin decir nada de la duración. DESC dice además que el control «falló», sin decir qué pasó ni que ese juicio es posterior.
*Arreglo en FICHA y HALL:* «Las dos series no duran lo mismo: con `base` cortada a los 80 000 ciclos de la lava, el mismo criterio también habría dado que sí (testigo, 3 de 12; mirado después). La diferencia de veredicto no dice que la lava sea distinta».
*Arreglo en DESC:* «El gen de control, que no hace nada, también cambió en 9 de los 12, más de lo que admitíamos, así que el veredicto formal es «no concluyente». Con lava sobre un tablero ya asentado el criterio da que sí, pero esa prueba dura la mitad y el control tiene menos tiempo para cambiar». Lo mismo, en corto, en NOTA.

**M3. Por qué cambia el testigo se afirma como hecho; es una hipótesis, y hay un dato en contra sin contar.** FICHA:304-305 y 320, HALL:578 («el testigo era un mal control: viaja con los linajes que se relevan»).
NOTA:67 lo llama «hipótesis, sin comprobar»; la ficha y HALL, no. Que viaje con los linajes es cierto por la regla, y sin mutación (`con-X`, 39 de 60; `solos-X`, 10 de 60) el relevo lo mueve. Pero que esa sea la causa **en `base`** no está separado del tiempo y la deriva: a los 80 000 ciclos, `base` tiene 3 de 12 y `restos-0`, **donde lo pedido no se releva nunca, también 3 de 12** (33 y 24 franjas de 60). Las 60 simulaciones tampoco son 60 casos independientes: son las mismas 12 semillas con cinco valores.
*Arreglo:* «Mirado después, el testigo parece un mal control: viaja con los linajes, y sin mutación cambia más cuando hay relevo (39 de 60 frente a 10 de 60, con las mismas 12 semillas). En `base` no se ha separado de la deriva: a igual duración cambia tanto como en `restos-0`, donde no hay relevo».

**M4. 30.2 dice que se sigue r/(1 − f) «en los seis valores», y con f = 0,95 eso no es así sin el tope de la luz.** FICHA:237 y 321, HALL:579, NOTA:58. El criterio de FICHA:132 tampoco nombra el tope.
Con f = 0,95, r/(1 − f) es 2,0 y se pide 1,39: un 31 % menos, fuera del margen. El «sí» sale de compararlo con 1,65, lo que da de sí la luz. El tope es legítimo y anterior a la tanda (está en el código desde `2c39761` y en la predicción 6), pero hay que decirlo donde se aplica. Además, ahí lo pedido sigue subiendo (1,27 a los 120 000 ciclos y 1,41 a los 150 000). La predicción 6 original daba 1,8, y 1,39 queda un 23 % por debajo.
*Arreglo en 30.2:* «Sigue a la cuenta r/(1 − f), sin pasar del tope que pone la luz (1,65), con un margen del 20 %, en los seis valores probados; con el 95 % aún subía al acabar». En la tabla C, una nota: «el tope no estaba en el texto del criterio, pero sí en el programa y en la predicción 6, antes de la tanda».

## MENOR

1. **DESC:20 y 24.** A los 14 200 ciclos la roca **no** está «casi llena»: en esa semilla está ocupado el 66 %, y en la imagen se ve vacía una franja ancha en el centro. A medio año (17 800) va por el 86 %. → «ocupada en sus dos terceras partes»; «hacia los 20 000 ciclos» (97 %).
2. **30.3 (FICHA:322, HALL:580): «con 0,5 da igual».** Es el veredicto, pero llegan un 14 % más tarde con los primeros (0,86 [0,83; 0,90]). La ficha lo dice en la línea 254 y el hallazgo no. Añadir «(algo más tarde, dentro del margen)».
3. **30.6 (FICHA:325, HALL:583, DESC:43).** El borrado pronto solo se ha probado con los que piden 1,1. Decirlo.
4. **30.5 (FICHA:324, HALL:582).** Los 1440 no solo son más: ocupan el puesto de la mitad de los primeros (quedan 1431 de unos 2840), así que también tienen menos rivales. Añadirlo a «Límites». La frase se sostiene: a los 3000 ciclos queda el 67 % de los 1440 y el 6 % de los 12, así que no es solo que haya más intentos.
5. **30.4 (FICHA:323, HALL:581).** «Los primeros estorban» sale de comparar `mudos` con `solos`, que no tenía criterio (estaba en la predicción). Decir también en el hallazgo que solo se probó con 0,7 y 1,1 y que se quita su suelo en las dos tierras.
6. **FICHA:334, Kylafis y Loreau: «Es lo mismo que 30.5».** Solo se leyó el resumen, y allí el beneficio evoluciona. → «Se parece a 30.5».
7. **DESC:41 y texto de la gráfica: «la cuenta hecha antes de simular».** La fórmula sí; el tope de 1,65 se puso tras el primer piloto. → «hecha antes de la tanda».
8. **NOTA:56: «Hay relevo», bajo «con los criterios de antes de simular».** Con esos criterios es no concluyente. → «Lo pedido se releva en 12 de 12, pero…».
9. **IDEAS:40** da el orden por hecho. Añadir «(con el criterio fijado, no concluyente en la serie principal)».
10. **FICHA:288, predicción 6 «acertada».** Recordar que la cifra original para 0,95 era 1,8 y salió 1,39.
11. **`crudos.tar.gz` (86 MB) solo está en este worktree.** Moverlo antes de borrarlo; NOTA ya lo avisa.

## Veredictos, uno a uno

Entre `7f41fe7` y `0236f9e` no cambian en la ficha ni los criterios ni las predicciones; solo el estado, un enlace, los resultados y los límites (los cinco primeros son los de antes). Tampoco cambian `suelo.js`, `sucesion.mjs`, `series.json` ni `lanza.sh`. A, B1 a B7, C, D y E salen de aplicar los criterios tal como estaban, con la salvedad del tope (M4). B1 y B2 están bien como «no se puede evaluar», y lo que habrían medido va aparte y marcado. Las predicciones falladas están escritas como falladas (la 5, las tres de los pilotos sobre A, B1 y B2, la de 0,5 y la de 0,7 y 0,9).

## Recalculado con un guion mío (Python, sin usar el del autor), 12 semillas por serie

- **30.1:** 0,13 → 1,09; 12 de 12 y testigo 9 de 12; retraso 21 600 [20 900; 22 300]; lava 0,15 → 0,80, 12 y 1, 21 600 [21 200; 22 000]. Una vida dura 1000 ciclos (casillas ocupadas entre muertes), así que «22 vidas» está bien.
- **30.2:** los seis valores de lo pedido, la parte de casillas y el cambio final.
- **30.3:** llegadas, razones y velocidades de los cinco valores, con las franjas 3, 4, 5 y 6. **30.4:** 12 de 12 no llegan en `mudos`; cotas 1,97 y 2,02; 56 y 268 casillas.
- **30.5 y 30.6:** todas las semillas instaladas, el suelo al llegar (334, 557, 780, 1673), 778 y 730 casillas al borrar, 11 de 12 que pierden terreno, la de 560 y la de 731.
- **30.7:** 0 y 6 semillas con dos grupos (con una definición mía algo distinta); 54 % [51; 56].
- **Posterior:** cambio de lo pedido y del testigo (0,96 y 0,12; 12 y 10 semillas), «a tiempo» en 1, `base` cortada en 3, llegadas a la franja 1, 0,69 hacia el ciclo 40 000 con el suelo hecho.

Todo coincide.

## Motor, tests y fusión

- **Regla apagada = `main`.** En copias con `git archive`: 19 archivos de parámetros × 2 semillas, tablero de 32 × 16, 4000 ciclos. El estado guardado es idéntico al de `3d7b8d5` (quitando de la comparación los parámetros nuevos y el contador `gastoPedir`), con los parámetros de `main` y con los de la rama.
- **Regla encendida, tras juntar `main`:** tres simulaciones de la tanda (`base-3`, `con-1.1-5`, `borrada-pronto-1.1-4`) se repiten iguales en sus primeros 8000 ciclos.
- **`npm test`:** 812 de 812 (785 de `main` más 27).
- **Fusión `3dab13b`:** `3d7b8d5` es antepasado de la rama; no quedan marcas de conflicto. En los 19 `parametros.json` ajenos solo se añaden 14 líneas, sin quitar ninguna. En HALL solo se añade. No cambian `articulos/`, `FILOSOFIA.md` ni las fichas ajenas.
- **App:** los tres colores solo se ofrecen con `suelo = si`, y el cambio de color al abrir un experimento también. Con la regla apagada no hacen nada (leído, y con test).
- **Tipos fijados de antemano:** no los hay en el motor. «Los que piden mucho» es un corte del análisis que sale de las reglas, y la ficha lo dice. Las series `con`, `solos` y `mudos` siembran valores fijos como prueba, y también está dicho.
- **Bibliografía:** las cuatro referencias están en `bibliografia-pendientes.md`, y lo que se les atribuye coincide con lo anotado allí, salvo el matiz del menor 6.

## Sin comprobar

- La app en un navegador, y si la regla apagada hace más lento el motor.
- Si la lava, alargada a 150 000 ciclos, también perdería el SÍ (es lo que supongo por `base`).

## Cambios que pido antes de fusionar

1. M1: corregir «solo la primera se medía bien» y decir qué veredictos cambiaron (FICHA y NOTA; una línea en HALL).
2. M2: la duración de la lava, en FICHA, HALL, DESC y NOTA; y en DESC, qué le pasó al control.
3. M3: la explicación del testigo, como hipótesis y con el dato de `restos-0` (FICHA y HALL).
4. M4: el tope de la luz en 30.2 y en la tabla C (FICHA, HALL y NOTA).
5. Menor 1: «casi llena» en DESC, porque se publica y la imagen lo desmiente. Los demás menores, si da tiempo.

**Se puede fusionar con estos cambios.**

# Segunda pasada

- **Fecha:** lunes 28-12-2026, 14:17
- **Commit revisado:** `1122b86`, frente a `0236f9e`
- **Veredicto:** los 15 puntos están atendidos y no hay afirmaciones nuevas sin respaldo. Quedan **0 graves, 0 medios y 3 menores**, ninguno obligatorio. **Se puede fusionar.**

## Los 15 puntos

| Punto | Estado | Comprobado |
|---|---|---|
| M1 | resuelto | FICHA, HALL (una línea), NOTA y traspaso dicen lo mismo |
| M2 | resuelto | FICHA (tabla, posterior, 30.1 y límites), HALL, DESC, NOTA y traspaso |
| M3 | resuelto | FICHA, HALL y NOTA lo dan como hipótesis, con el dato en contra |
| M4 | resuelto | FICHA (veredicto C, nota posterior, predicción 6 y 30.2), HALL, NOTA y pie de la gráfica |
| Menores 1 a 10 | resueltos | En el 2, el autor tiene razón (abajo) |
| Menor 11 | sin cambios, como estaba previsto | Mover `crudos.tar.gz` antes de borrar el worktree |

- **El 16 % es lo correcto; mi 14 % estaba mal dicho.** Con los primeros tardan 49,7 miles de ciclos y solos 42,8: 1,16 veces, es decir, **un 16 % más tarde**. El 14 % es lo que se ahorran los que van solos, la razón al revés (0,86). Donde arriba pone «un 14 % más tarde» hay que leer 16 %.
- 30.1 a 30.7 son iguales letra por letra en FICHA y HALL. No queda ninguna copia de las frases viejas en la ficha, HALL, IDEAS, DESC, la gráfica, los guiones, el traspaso ni NOTA.

## Lo nuevo

- **`informe-original-con-fallo.md`:** he pasado el código de `7f41fe7` sobre los crudos y sale idéntico, salvo el aviso añadido arriba.
- **Tabla de veredictos que cambian:** exacta y completa para los criterios. Los de B1, B2, B3, B6, B7, E y la cuenta de C no cambian.
- **Apartados 8, 9 y 10 de `posterior.md`:** rehechos con un guion mío, coinciden todas las cifras (`base`, 3, 3, 6, 8, 9 y 9 semillas y 29, 33, 38, 42, 45 y 47 franjas; `restos-0`, 3 y 24 a los 80 000; 1430 primeros de unos 2850; 66 % a los 14 000 ciclos y 97 % a los 20 000).
- Con el código de la rama, `informe.md`, `semillas.csv`, `franjas.csv` y `posterior.md` se rehacen iguales byte a byte.
- **Criterios, predicciones y lectura de los pilotos:** idénticos a los de `7f41fe7`. `js/` no cambia desde `0236f9e`, y `origin/main` sigue en `3d7b8d5`.
- **`npm test`** en una copia de `1122b86`: 812 de 812.

## MENOR (opcionales)

1. **DESC:12.** Lo de la duración de la lava se vio después de los datos y la app no lo dice. → «…el mismo criterio da que sí, pero (mirado después) esa prueba dura más o menos la mitad…».
2. **DESC:14.** «Si los primeros ocupan el sitio y no dejan suelo, cierran el paso» no dice con qué valores, y HALL sí. → añadir «(probado con los que piden 0,7 y 1,1)».
3. **FICHA, tabla del fallo.** También cambió la columna que juzga la predicción 5 («¿al menos el doble de despacio?»): de no concluyente con los cinco valores a «sí» con 1,1 y 1,3 y «no» con los demás. No es un criterio, pero decide una predicción. Bastaría una frase debajo de la tabla.

**Se puede fusionar.** Los tres retoques son opcionales y no piden otra pasada.
