# Revisión del diseño del experimento 29 (recursos que se agotan)

26-12-2026, noche. Rama `experimento-29`, commits `fb9f778` y `0c0d968`. La tanda no ha empezado. Guiones de esta revisión: `/private/tmp/claude-501/s/779390949202/scratchpad/revisor29/`.

**Veredicto: conviene corregir antes de correr.** El mecanismo está bien y la pregunta se puede contestar. Fallan el control que decide (`sin-agotar`) y el cálculo de la «vuelta», y los dos arreglos son pequeños.

## Problemas serios

1. **`sin-agotar` quita dos ingredientes, no uno** (`series.json:4-5`, ficha líneas 83-85 y 142). Con las existencias fijas en 8 también desaparece la escasez. En los pilotos: 2017 organismos en vez de 1002, energía media de 195 en vez de 114 (por encima del umbral de criar, 180) y ningún muerto de hambre. Pasa a limitar el sitio, no la comida. Un «hace falta el agotamiento» podría deberse a la escasez, y `solo-escasez` no tiene escasez. La ficha dice que «no se puede evitar», pero **sí se puede**: descontar lo comido **a partes iguales de los tres recursos** (`agotamientoRecursos = comun`). La comida sigue siendo escasa, pero comer de uno no lo agota más que a los otros, y ser raro no tiene premio.
   - *Probado* en una copia mía (semilla 901, 2 años, 14 s): 983-1010 organismos, energía de 115 a 117, existencias de 5,6 a 5,8, casi igual que `completo`. Salen tres especialistas desiguales (63, 19 y 18 %). El menor, enrarecido al 4,5 %, iba por el 8 % un año después; en `completo` vuelve en un cuarto de año. Es una sola semilla: indica que el control es viable, no es un resultado.
   - *Arreglo:* en `recursos.js:181`, con «comun» no restar `come` de cada recurso, sino `gana / K` de los tres tras la línea 183. Añadir la opción, un test y las series `comun` (24 años) y `comun-2` (2 años), justo detrás de `completo`; en `INGREDIENTES` (`recursos-analisis.mjs:152`), que el agotamiento lo decidan ellas. `sin-agotar` se queda como «ni agotamiento ni escasez de comida». Cambia motor, tanda, análisis y ficha. Cuesta unos 7 minutos.

2. **La «vuelta» puede dar «sí» sin que ser raro tenga premio** (`recursos-analisis.mjs:76-79`; la ficha, línea 107, afirma lo contrario). La recuperación de un grupo no baja de −1/3, pero hacia arriba puede pasar mucho de 1 si el grupo era pequeño: al promediar, lo que gana uno **no** se compensa con lo que pierden los otros. Pasé por `medir` y `juzgar` datos sintéticos con un grupo mejor que los demás **siempre**, sea raro o no (400 series de 8 semillas por caso):
   - ventaja del 4 % por generación, tercios iguales: **«sí» en el 98 %**; del 2 %: «sí» en el 10 % y «no concluyente» en el 90 %;
   - ventaja del 4 % del grupo pequeño (66/20/14): «sí» en el 98 %, con recuperación media de 2,35.
   - Solo con deriva funciona bien: «no» entre el 87 y el 100 %, y ningún «sí».
   - *Arreglo:* que la cifra de cada semilla sea **la del grupo que menos se recupera**, no la media. Con eso, «no» en el 100 % de todos esos casos. En los pilotos con vuelta seguiría saliendo claramente por encima de 0,5. Cambia solo el análisis y la ficha, pero hay que comitearlo antes de la tanda.

3. **Una población extinguida cuenta como «un oficio»** (`recursos-analisis.mjs:55` y `132`). Comprobado: ocho extinciones dan «un oficio». El riesgo está en `radio1-s2.25` (con s = 3 se extinguió el piloto): estropearía el umbral. *Arreglo:* veredicto «se extingue» con 2 semillas extinguidas o más, sin usarlo en el umbral ni en los ingredientes. Solo análisis y ficha.

4. **La hora límite no se cambia editando `lanza.sh`.** `HASTA=202612281050` va en la orden ya encolada (`registro.txt`, 21:16:03) y manda sobre el guion. Para pasarla a las 13:30 hay que volver a encolar con `HASTA=202612281345` (el guion resta 15 minutos) o fijarla dentro de `lanza.sh`.

## Los demás puntos del encargo

- **Grupos (2).** No fija tipos: agrupa por huecos y el número sale solo. Los umbrales están comiteados antes de la tanda, pero después de los pilotos; conviene decirlo. Un continuo con dos extremos cuenta como un solo grupo.
- **Si falta el grupo (1).** Está bien resuelto: sin dos grupos no hay ramas, y con ramas en menos de 7 semillas la vuelta no se juzga. `completo-2` no entra en ningún criterio: si no saliera estable, `sin-agotar-2` (y `comun-2`) no deberían contar. La rama intacta se guarda, pero no se usa para corregir la tendencia.
- **Comer a 3 casillas (3).** Es legítimo y está declarado: sin despensa compartida no hay competencia. Pero 3 se eligió porque a 1 no salía. `radio1` solo dice que hace falta **con s = 1,5**; con s = 2 el piloto a 1 casilla se partió (en el año 8). La tabla de ingredientes debe decir «con s = 1,5» en todas sus filas. `radio1-s2` se parte tarde: mejor 24 años que 16.
- **Factorial (4).** Quitar el agotamiento también cambia el tope (20 → 8) cuando hay escasez, pero no cuando hay abundancia, y unas series duran 24 años y otras 12. `abundante`, `solo-coste`, `solo-agotamiento` y `nada` tienen a todos casi llenos: «un oficio» sale casi por construcción. Informa más `medio`. Cada organismo come alrededor de 1,2 por ciclo (0,6 · 2048 / 1002), así que la escasez debería acabarse con una reposición cercana a 0,4, que es justo `medio`. Añadiría 0,3 y quitaría `nada`, `solo-coste` y `solo-agotamiento`.
- **Neutro (5).** Descarta que mutación y deriva formen grupos de aptitudes. El parentesco en el espacio no puede fingir grupos, porque se buscan por aptitudes y no por posición. No controla la prueba de la vuelta, porque con un solo grupo no hay ramas: eso lo hará `comun`.
- **Umbral del coste (6).** A 3 casillas, «entre 1,17 y 1,25» son los propios pilotos (1,17 no, 1,25 sí); a 1 casilla, también (1,5 no, 2 sí). Es una réplica con 8 semillas, no una predicción. φ no se ha medido: se deduce del umbral. Para que haya predicción, calcular φ con los `.eco` de los pilotos o escribir ya el umbral a 2 casillas y añadir esa serie.
- **Tiempo (7).** Con los segundos de los pilotos, hechos con el Mac cargado, me salen unos 83 minutos de reloj con 6 hilos, sin margen; con el 25 %, 104. El guion deja de empezar a los 95: se perderían las últimas (`nada`, `solo-…`), que no deciden. Las ocho primeras acaban hacia el minuto 40. No hay rondas perdidas: los hilos pasan a la serie siguiente. Es reanudable, pero solo mira el nombre del archivo: si se cambia una serie ya empezada, hay que borrar sus JSON.
- **Lecciones 12 y 13 (8).** Bien: no hay parejas por semilla, y las ramas sí salen del mismo mundo. Los polos no favorecen a ningún grupo.
- **Energía (10).** Cuadra (lo exige un test). Entra de fuera, como la luz: 0,6 por casilla y ciclo. En `sin-agotar` la entrada no tiene límite. La ficha no dice ninguna de las dos cosas, ni que las aptitudes van aparte del reparto de 100 (aquí apagado). Son dos frases.

## Comprobado y sin comprobar

- **Regla apagada (9):** los 12 `parametros.json` anteriores dan lo mismo en `origin/main` y en la rama (24 × 16, 1500 ciclos, una semilla). En el código, todo cuelga de `recursos > 0`.
- **Bien:** el plegado en los polos, el reparto cuando no cabe todo, la escritura de los JSON y el informe tras cada serie. Los tests los he leído, no ejecutado.
- **Sin comprobar:** `lanza.sh` entero, la memoria con 6 hilos y cuántas semillas de `sin-agotar-2` conservarán dos grupos.
