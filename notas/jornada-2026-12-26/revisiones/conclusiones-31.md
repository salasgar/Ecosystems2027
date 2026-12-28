# Revisión de las conclusiones del experimento 31 (tamaño, superficie y volumen)

28-12-2026, 14:48. Revisado: rama `experimento-31`, commit `1b750ed`, frente a `main` en `6264232`.

**Veredicto: las conclusiones se sostienen, con matices que hay que escribir. Se puede fusionar con estos cambios (M1 a M4).** Graves: 0. Medios: 4. Menores: 8. Son todos de texto: ninguno cambia un veredicto, los datos ni el motor.

Rutas: «ficha» es `experimentos/31-tamano-superficie-volumen/EXPERIMENTO.md`; «descripción», `descripcion.html` de la misma carpeta.

## GRAVES

Ninguno.

## MEDIOS

**M1. La descripción de la app cuenta algo que no es lo que se ve** (descripción, líneas 18 y 19).
- Dice «Empiezan con tamaños entre 0,5 y 2». El `parametros.json` que carga la app siembra entre 0,285 y 0,315 (desde `d57b04e`).
- «Sube el mantenimiento a 1,5: el tamaño baja a 0,41». Desde 0,3 **sube**, y despacio: 0,42 y 0,40 el día 480 (2 semillas mías).
- «Cambia la captación a 3 y reinicia: suben». Suben, pero antes la población cae de unos 620 a unos 100 y el tamaño apenas cambia: en 7 de 8 semillas seguía en 0,30-0,34 el día 240. El día 480 las 8 estaban entre 4,1 y 8,0.
- *Arreglo:* «Empiezan todos cerca de 0,3 y en unos cuatro meses casi todos rondan 1» (día 120: 93-94 % a menos de 0,3 en logaritmo de 1); «con el mantenimiento a 1,5 se quedan cerca de 0,41, y tardan más de un año»; «con la captación a 3 quedan pocos durante meses y después el tamaño se dispara».

**M2. El hallazgo 31.5 no dice que el veredicto de su serie es «no concluyente»** (`HALLAZGOS.md`, línea 599; ficha, línea 344; descripción, línea 13).
- Por la regla previa, `caza-0.064` no concluye. La ficha lo dice en (d), pero el hallazgo, que es lo que se citará, afirma «el tamaño sube hasta el límite» sin avisar. En `HALLAZGOS.md` solo el control está marcado como posterior; el hundimiento de la población tampoco tenía criterio.
- Además, 8 de los 16 mundos empezaban en 1,8, casi en el límite. La subida larga y la caída desde 421-530 organismos se ven en los otros 8.
- *Arreglo:* añadir «Por el criterio previo esta serie queda no concluyente (7 vivas de 8 en un arranque); lo que sigue es descripción posterior», y «desde 0,3, los 8 mundos…; los otros 8 empezaban ya en 1,8».

**M3. No se reconoce que 31.1, 31.2 y los aciertos de 31.3 son consecuencia de las reglas** (`HALLAZGOS.md`, líneas 594-596; ficha, líneas 337-341 y 349; descripción, línea 11).
- Sin caza, el tamaño solo actúa a través de T(s) y de la reserva de la cría. La propia ficha **demuestra antes de simular** que gana el T más corto. Por eso la frase de la línea 349, «lo que no era evidente es cuál de las dos cuentas manda», se queda corta: puede no ser evidente, pero también sale de las reglas.
- Por hallazgo: **31.1** y **31.2**, aritmética de las reglas; la simulación comprueba que la mutación, el espacio y el azar no lo estropean. **31.3**, igual, y el fallo también es aritmética (la del almacén). **31.4**: que suba lo pone la regla «gana el mayor»; cuánto, lo daba ya la ecuación (1,12 y 1,33). **31.5** es el único que la cuenta no esperaba (decía 1,49).
- `HALLAZGOS.md` solo dice que los exponentes están puestos. *Arreglo:* añadir a la entrada «Que haya un óptimo, y que sea el de quien antes junta una cría, se deduce de las reglas; la simulación lo comprueba, no lo descubre», y lo mismo, más corto, en las líneas 349 de la ficha y 11 de la descripción.

**M4. Faltan dos predicciones numéricas falladas, y en esas series se llama selección a lo que ya es sobre todo mutación** (ficha, líneas 246, 248, 274 y «Lo que se predijo y no salió»).
- `prediccion.csv`, anterior a la tanda, daba con mutación 15,4 en `todo-al-cubo` y 0,039 en `sin-coste-fijo`. Ha salido 34 y 46, y 0,007 y 0,007: entre 2 y 3 veces más, y unas 5 veces menos. La ficha solo dice que esa ecuación queda a menos de un 2,5 % «en las seis» que aciertan.
- «`sin-coste-fijo` baja hasta donde deja el ciclo (0,007)»: el ciclo deja de distinguir en s ≈ 0,095. El tamaño ya iba por 0,04-0,05 al acabar el primer año, y acaba unas diez veces por debajo. Lo mismo pasa en `todo-al-cubo` por encima de 5, como la ficha avisaba antes de simular. El veredicto previo (G < 0,3) está bien aplicado.
- *Arreglo:* añadir las dos a las predicciones falladas y escribir «pasa de 0,1, donde el ciclo deja de distinguir; lo que baja después es mutación sin freno», y el equivalente en (b).

## MENORES

1. Ficha, 320: «viven 318 organismos los 6 años». 318 es la media de los años 3 a 6; pasado el día 100, alguna simulación baja hasta 60.
2. `HALLAZGOS.md`, 594 y ficha, 246: «llega a 34 y a 46» son medias de los años 3 a 6. El último día son 47 y 68 de media geométrica, con mundos entre 25 y 158.
3. `HALLAZGOS.md`, 595, 598 y 599: «24 semillas» y «16 semillas» son 12 + 12 y 8 + 8 simulaciones con los mismos números de semilla en los dos arranques (la población inicial es la misma en los que he mirado). Decir «simulaciones».
4. `HALLAZGOS.md`, 596: el 3,59 «desde grandes» no es adonde llegan, sino donde empezaron: no nació nadie. La ficha lo dice; el hallazgo no.
5. Ficha, apoyo de (c): «el tamaño no se mueve ni un 1 %» vale entre las dos `muerte-*` (0,9 %). Entre `muerte-0.0005` y la base hay un 1,4 % [1,2; 1,6].
6. Ficha, 5: el enlace `IDEAS.md#tamaño-superficie-y-volumen` está roto, porque el título lleva ahora ✅. Debe ser `#-tamaño-superficie-y-volumen`.
7. `traspaso-experimento-31.md`, 5: los criterios se fijaron en `0bacb70`, no en `d57b04e`.
8. Las simulaciones posteriores fueron 34, no 32: las dos primeras (semilla 1, 14:12) se repitieron dentro de las 16 y dan lo mismo. Y la «cuenta aparte en otro lenguaje» no tiene guion guardado; la mía, independiente, la confirma.

## Lo que se pedía mirar con cuidado

- **Simulaciones posteriores.** Son 16 + 16, de 6 años, 8 por arranque (hora de los archivos: 14:22 a 14:31, tras acabar la tanda a las 14:09). Marcadas como posteriores en la ficha, `HALLAZGOS.md`, la descripción, la nota y la tabla de decisiones. Ningún veredicto las usa: el informe sale igual solo con los 320 crudos.
- **`caza-0.064`.** La regla «menos de 8 vivas» está en `0bacb70` (línea 118), antes de la regla del motor y de los pilotos, y se aplica tal cual (7 y 8 vivas).
- **`unico-b2.5`.** La causa está **medida**, no supuesta: 0 nacimientos en las 8 de grandes, un test con 2,68 y 2,72, y la prueba que cambia solo el almacén (2,394 y 2,392). Que los pequeños se queden en 2,14 por hijas estériles está puesto como *lectura*, y es correcto: lo apoya la ecuación con la pared (2,10), no una medida directa.
- **Exclusión en `validar`.** Está, y la cubre un test (`tests/tamano.test.js`, «con el cromosoma encendido…»). Quitándola en mi copia, ese test falla y guardar y cargar cambia la simulación (umbral 20,3 frente a 400); con ella, sale igual.

## Recalculado o comprobado, y coincide

- **Criterios:** entre `606f7bf` y `1b750ed` no cambia ninguno, ni ninguna predicción. En la ficha solo cambian el estado, la hora límite y lo añadido. `tamano.js`, `tamano.mjs`, las series y el análisis son los mismos desde `2177ebb`, el commit que llevan las 320 simulaciones.
- **Con un guion mío en Python, desde los crudos:** el tamaño de las 319 vivas; los intervalos de las 19 series; todas las razones y diferencias de (a) a (d); la pendiente (1,068 [1,019; 1,116]); el cociente de varianzas; ocupación, desviaciones, energía perdida y días de llegada; población y tamaño de `caza-0.064`, y las 32 posteriores. Los veredictos de (a) a (d) salen como los da el autor.
- **Archivos:** `informe.txt`, `resumen.csv`, `trayectorias.csv` y `prediccion.csv` se rehacen idénticos; `crudos.tar.gz` es igual que los crudos de la cola.
- **Motor apagado:** 20 `parametros.json` ajenos × 2 semillas (32 × 16, 6000 ciclos): población, contadores y genes comparados, iguales que en `6264232`.
- **`npm test`** en una copia de `1b750ed`: 837 pasan, 0 fallan.
- **Fusiones:** respecto a `main` no se borra nada en `HALLAZGOS.md`, `README.md`, `ESPECIFICACION.md` ni `index.html`; en `IDEAS.md` solo cambian las dos líneas de esta idea; `articulos/` no cambia; los 20 `parametros.json` ajenos solo ganan los 10 parámetros nuevos.
- **Tipos:** no se clasifica a los organismos en tipos fijados de antemano.
- **Bibliografía:** lo citado concuerda con `bibliografia-pendientes.md`. No he leído los artículos.

## Sin comprobar

La app en un navegador, y el motor apagado en simulaciones largas o en tableros grandes.

---

# Segunda pasada

28-12-2026, 15:00. Revisado: `cfb493e`, con `git diff 1b750ed cfb493e` (descontado `e0626a3`).

**Veredicto: se puede fusionar con estos retoques (R1 a R3, más los menores que se quieran).** Graves: 0. Medios: 1. Menores: 6. Todo es texto.

**Dos errores son míos, de la primera pasada.** Pedí escribir que pasados 5 y 0,1 lo que mueve el tamaño es la mutación, y no se sostiene (R1). Y el mínimo de 60 organismos del control estaba mal: mi guion solo miraba la última simulación leída.

## MEDIO

**R1. «Lo que sube después se debe sobre todo a la mutación» no está medido, y así dicho no puede ser** (`HALLAZGOS.md`, 596; ficha, 252 y 281; nota, 11).
- La mutación multiplica por *e* elevado a una normal de media cero: sube y baja por igual, y sola no mueve la media del logaritmo. La mueven la selección o el azar.
- En los datos, el tamaño sube en la segunda mitad en 23 de 24 mundos de `todo-al-cubo` y baja en 14 de 16 de `sin-coste-fijo`. El testigo, que muta igual, acaba en `todo-al-cubo` por encima de donde empezó en 10 de 24.
- Lo compatible con las reglas: la mutación sigue produciendo pequeños (el 3-4 % de los vivos está por debajo de 5) y esos crían menos. Es una explicación, no una medida. `HALLAZGOS.md` ni siquiera nombra esa pared, y la línea 281 dice «mutación, sin nada que la frene», que no haría bajar la media.
- *Texto propuesto.*
  - `HALLAZGOS.md`, 596, última frase: «Desde un tamaño de 5 la ventaja de ser mayor es muy pequeña. No se ha medido qué lo hace subir después; la mutación sola no, porque sube y baja por igual.»
  - Ficha, 252: «desde ahí la ventaja de ser mayor es muy pequeña. La mutación sola no explica que siga subiendo, porque sube y baja por igual, y el testigo, que muta igual, acaba más alto que al empezar en 10 mundos de 24. Puede ser que la mutación siga dando pequeños y que esos críen menos; no se ha medido».
  - Ficha, 281: «Lo que baja después no se ha medido a qué se debe; la mutación sola no basta, porque sube y baja por igual.»
  - Nota, 11: «Desde 5 la ventaja es muy pequeña, y no se ha medido qué lo hace subir.»
  - La línea 80 de la ficha es anterior a los datos: no se toca.

## MENORES

- **R2.** Descripción, 19: «con otras, unos ocho meses». Con las otras siete semillas el tablero se llena (más de 1000 organismos) los días 240, 270, 290, 300, 350, 350 y 400. Tampoco dice que son simulaciones posteriores. *Texto:* «Con la semilla 1, la de la app, tarda algo más de un año; con otras siete, entre ocho y trece meses (visto en ocho simulaciones hechas después de la tanda).»
- **R3.** Ficha, 333: «bajan todas a entre 44 y 130». Ese 130 es un mínimo contado desde el día 100; esa simulación ya había bajado a 66 el día 60. *Texto:* «bajan todas a entre 44 y 66».
- **R4.** La ficha no menciona las 8 simulaciones cortas de la captación 3. En la línea 399, añadir: «y ocho cortas, de año y medio, para describir lo que se ve en la app».
- **R5.** Que las pruebas posteriores repetidas son 34 y no 32 no está escrito en ningún texto. Basta en la misma línea: «(las dos primeras se repitieron dentro de las 32)».
- **R6.** `HALLAZGOS.md`, 593 y ficha, 350: «La cuenta no esperaba dos cosas». Tampoco acertó cuánto sube `todo-al-cubo` (15,4 frente a 47 y 68), y ese 15,4 no está en `HALLAZGOS.md`. *Texto:* «Lo que la cuenta no esperaba: el fallo de 31.3…, 31.5 y cuánto sube el tamaño si todo crece como el cubo (decía 15,4)».
- **R7.** `traspaso-experimento-31.md`, 3: dice que está juntado `6264232`; ya es `e0626a3`.

## Los 12 puntos

| Punto | Estado |
|---|---|
| M1 app | Resuelto; queda R2 |
| M2 «no concluyente» en 31.5 | Resuelto en todas las copias |
| M3 se deduce de las reglas | Resuelto en todas las copias; matiz en R6 |
| M4 predicciones falladas | A medias: están en la lista de falladas, pero la causa que pedí es incorrecta (R1) y falta el 15,4 en `HALLAZGOS.md` (R6) |
| m1 los 318 | Resuelto; una cifra mal (R3) |
| m2, m3, m4, m5, m6, m7 | Resueltos |
| m8 cuenta aparte y 34 pruebas | A medias: `comprobacion.py` está y funciona; lo de las 34 no está escrito (R5) |

## Las tres discrepancias: tiene razón el autor en las tres

1. **Gasto 1,5:** el día 360 van por 0,37-0,41 (8 semillas). «Alrededor de un año» es correcto.
2. **Control de caza:** el mínimo es 44 (semilla 1, día 140), no 60.
3. **M4:** la predicción es del último día y se compara con el último día: 47 y 68 frente a 15,4, de 3 a 4,4 veces más; 0,0054 y 0,0050 frente a 0,039, de 7 a 8 veces menos.

## Comprobado y bien

- **Criterios, cuenta y predicciones previas:** idénticos a `606f7bf`. `prediccion.csv`, `informe.txt` y `resumen.csv` no cambian.
- **`js/`, `tests/` e `index.html`:** sin cambios entre `1b750ed` y `cfb493e`. `npm test` en una copia: 837 pasan, 0 fallan.
- **`comprobacion.py`:** 319 vivas, diferencia máxima de 0,000005, y 38 intervalos iguales.
- **«La misma población en los mismos sitios»:** cierto en las 160 parejas de siembras.
- **Descripción:** lo que dice de la base (600, 400, 1400 y cerca de 1 a los cuatro meses), de los 100 organismos con captación 3 y del 0,41 concuerda con los datos.
- **8 cortas:** marcadas como posteriores en `posterior.txt`, el guion y el traspaso; no en la descripción (R2) ni en la ficha (R4).
- **`e0626a3`:** la rama no cambia nada en `notas/` respecto a él. La nota corregida del árbol principal sigue sin commit: la que hay en git es la antigua.

**Sin comprobar:** la app en un navegador; lo dice el autor.
