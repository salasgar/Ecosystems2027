# Comprobaciones de los hallazgos de los experimentos 1, 2, 3, 4 y 6: resultados

**Simuladas el 28-12-2026 y redactadas el 30-12-2026.** Preguntas, criterios y predicciones: [PLAN.md](PLAN.md), comiteado antes de simular (`729ef522`, corregido en `f2887d62` y `a8960139`, también antes de
simular; la tercera tanda, con la serie desde abajo del 19, en `0aaf057a`). Son 228 simulaciones, todas enteras, con semillas que no habían dado los hallazgos. Sin revisar por Juan Luis (el 31-12-2026 aprobó los cambios de redacción que se proponen).

De las comprobaciones, ninguna es del experimento 1: la que se propuso para él quedó fuera por presupuesto.

| Hallazgo | Qué se ponía a prueba | Veredicto, con el criterio escrito antes | Semillas |
|---|---|---|---|
| 12 | Los de rumbo ganan **colonizando la tierra que se vacía** | **Hay que cambiar la frase:** ganan también llenando huecos sueltos | 12 en 3 series |
| 14 | Colonizar tiene un precio: viven menos | **No concluyente:** en 64 × 32 no sale la diferencia de partida | 12 en 3 series |
| 4.2 (a) | Los carnívoros hunden a los herbívoros con día y noche | **Hay que cambiar la frase:** en 256 × 128 no se hunden en 10 años | 12 parejas |
| 4.2 (b) | Con luz uniforme y en 64 × 32 | **No concluyente:** unas veces sí y otras no | 24 parejas |
| 6.11 | El umbral de parentesco | **Se confirma que los ataques lo bajan** | 18 en 4 series |
| 6.11 | Parte de la paz es porque no se quiere | **Se confirma,** con luz 4 y con luz 10 | 18 |
| 19 | Dónde se detiene la fidelidad, desde arriba | Baja a un valor **intermedio** que la selección sostiene. Si se detiene, **no concluyente** | 12 |
| 19 | ¿Y desde abajo? | A los 150 años **no se han juntado**. Si la selección la sube, **no concluyente** | 12 |
| 20 | Al principio la fidelidad baja | **No concluyente** | 12 |

Entre corchetes, el intervalo del 95 % entre semillas. «Posterior» marca lo mirado después de ver los datos: ayuda a leerlos, pero no cambia ningún veredicto. Los veredictos salen de `analiza.mjs`; su salida entera
está en [resultados/informe.txt](resultados/informe.txt).

## Hallazgo 12. ¿Hace falta que se vacíe una franja entera?

**Medido** (64 × 32, 60 años, semillas 11 a 22; cambio del logaritmo de errantes / con rumbo entre los años 5 y 60, negativo si los errantes pierden):

| Serie | Cambio | Errantes en el año 60 | Franja más vacía |
|---|---|---|---|
| Con estaciones | −2,97 [−4,29, −1,64] | 12,1 % [3,6, 20,5] | 0 a 0,23 % ocupada |
| Sin estaciones | −1,40 [−1,64, −1,15] | 19,2 % [13,6, 24,9] | 99,8 a 100 % |
| Sin estaciones, muerte al azar × 4,2 | −7,72 [−7,99, −7,44] | 0 % | 99,8 a 99,9 % |

**Antes de leer la tabla:** en la serie de muerte aumentada **los 12 mundos se quedan con una sola especie antes del año 60** (entre el 17 y el 57), y uno de los 12 con estaciones, en el 57. La herramienta para ahí y el
análisis usa ese último año en lugar del 60, como decía el código antes de simular. El cambio queda limitado por el 0,5 que se suma, así que −7,72 no se puede leer como una velocidad.

**Lectura.** Los errantes pierden también sin estaciones, en las 12 semillas de las dos series. En la serie sin estaciones **pierden menos** que con ellas (−1,40 frente a −2,97; diferencia −1,57 [−2,90, −0,24]), y no se sabe si más o menos de la mitad. El veredicto sale de la serie de muerte aumentada, como estaba escrito. Con la muerte al azar subida para igualar las muertes por organismo y año, desaparecen. Así que no hace falta que se vacíe una franja
entera. Los huecos sueltos también se colonizan, de modo que esto **no** dice que ganen por algo distinto de colonizar. Lo que descarta es que haga falta la tierra que vacía el invierno.

**Posterior.** En el año 17, antes de que ningún mundo se quede con una sola especie (el primero, ese mismo año): el cambio desde el año 5 es de −0,69 [−0,99, −0,40] con estaciones, −0,34 [−0,44, −0,23] sin ellas y
−1,92 [−2,96, −0,87] con la muerte aumentada. A igual número de muertes por organismo y año (según dos pilotos; no se midió en la tanda), los errantes pierden **más deprisa** sin estaciones que con ellas. No se sabe por qué: no se muere de lo mismo (con estaciones, casi todos
de hambre; en la serie aumentada, sobre todo al azar).

**Predicción** (se confirma la frase): fallada.

## Hallazgo 14. ¿Viven menos los que tienen rumbo?

**Medido** (vida media en días, años 21 a 30, 64 × 32, semillas 11 a 22):

| | Con rumbo | Errantes | Con rumbo menos errantes |
|---|---|---|---|
| Las dos especies juntas | 84,9 | 85,8 | −0,8 [−6,4, 4,8] |
| Cada una sola | 85,5 | 75,8 | +9,8 [6,0, 13,5] |
| Juntas, sin estaciones (no decide) | 354 | 362 | −8,3 [−13,4, −3,3] |

**Lectura.** El criterio exigía que juntas, los de rumbo vivieran menos, y aquí no pasa: **no concluyente**. Los 88 días frente a 115 publicados son del tablero de 128 × 64 con 3 semillas; con este tablero y 12 semillas la diferencia
no aparece. No se sabe si es cosa del tamaño del tablero o de las pocas semillas de entonces.

**Posterior.** Solos, los de rumbo viven **más** que los errantes (9,8 días) y mueren algo menos de hambre (−2,6 puntos [−3,6, −1,6]). Esto no apoya que vivir menos sea un precio que la especie pague por moverse así, con una excepción: juntas y **sin estaciones** (serie que no decide) los de rumbo sí viven menos, 8,3 días [3,3 a 13,4], un 2 %. La inanición de la frase publicada tampoco sale en 64 × 32: juntas, 77,0 % los de rumbo y 77,3 % los errantes (−0,2 puntos [−1,6, 1,2]).

**Predicción** (hay que cambiar la frase): no se ha cumplido; el plan avisaba de este riesgo.

## Hallazgo 4.2. El tamaño del tablero

El arranque repone animales hasta un mínimo por especie, que aquí va en proporción al número de casillas (40 en 256 × 128 y 3 en 64 × 32; en el experimento, 10 en 128 × 64).

**(a) Día y noche y luz 3,6, en 256 × 128,** 10 años, semillas 281 a 292. **Ninguna pareja** se queda sin herbívoros, ni con carnívoros ni sin ellos (0 de 12; el intervalo llega al 26 %). En 128 × 64 eran 40 de 40 con carnívoros, y la última
el año 7. **Posterior:** con carnívoros, el mínimo de herbívoros es de 181 a 266, frente a 396 a 464 sin ellos, y los carnívoros siguen vivos al final en las 12 (de 257 a 616). No hay señal de que vayan a hundirse, aunque no se ha mirado
más allá de 10 años.

**(b) Luz uniforme de 2,4, en 64 × 32,** 25 años, semillas 301 a 324:

| | Sin herbívoros con carnívoros | Sin herbívoros sin ellos | Solo con / solo sin |
|---|---|---|---|
| Las 24 parejas | 14 (37 a 78 %) | 3 (3 a 32 %) | 12 / 1 (McNemar p = 0,0034) |
| Sin las que tienen extinciones el primer año | 4 de 14 (8 a 58 %) | 3 de 14 (5 a 51 %) | |

**Lectura.** **No concluyente** por el criterio: los hundimientos solo con carnívoros son la mitad de las parejas (12 de 24). Con carnívoros hay más que sin ellos, pero buena parte es en el primer año (la mediana del día es el 90,
de 40 a 5 690); quitando las parejas con extinciones ese año, 4 frente a 3.

**Aviso: el análisis de este apartado no fue ciego del todo.** Al comprobar que las simulaciones estaban enteras (`enteras.py`) se vio, sin querer, en cuántas se quedaban sin animales las ramas de (b). Fue después de fijar todos los
criterios, incluido el de la serie desde abajo del 19.

**Predicciones:** (a) se confirma con 11 o 12 de 12: **fallada**. (b) entre 6 y 16 de 24 y no concluyente: acertada (14).

## Hallazgo 6.11. El umbral de parentesco

**Medido** (64 × 32, 40 años, semillas 11 a 28; umbral medio de los últimos 10 años; el control tiene el gen y nadie ataca):

| | Con ataque | Sin ataque | Diferencia |
|---|---|---|---|
| Luz 10 | 11,0 [8,8, 13,2] | 16,3 [14,7, 18,0] | −5,4 [−8,1, −2,7] |
| Luz 4 | 10,8 [9,3, 12,3] | 17,9 [15,6, 20,2] | −7,1 [−9,8, −4,4] |
| Las dos juntas | | | −6,2 [−8,1, −4,4] |
| No atacan a nadie (umbral de 20 o más), luz 10 | 13,7 % [5,6, 21,8] | 36,1 % [27,0, 45,3] | |
| No atacan a nadie, luz 4 | 10,7 % [5,7, 15,7] | 42,9 % [30,6, 55,1] | |

**Lectura.** Los ataques bajan el umbral: **está seleccionado** (hacia atacar a parientes más próximos, y con menos organismos que no atacan a nadie). El control sin ataques queda donde el azar (16,5). Las parejas vecinas en que uno
podría comerse al otro superan el 0,009 % en **18 de 18** semillas con las dos luces (mediana 1,07 % con luz 4 y 0,37 % con luz 10): parte de la paz es porque no se quiere. Nada de esto dice que el umbral llegue a un grado concreto.

**Posterior: no coincide con lo publicado y no se sabe por qué.** Con luz 4 las seis semillas primeras daban un umbral medio de 15,2 y un 29,6 % que no ataca a nadie; las 18 nuevas, 10,8 y 10,7 %. Con luz 10 los umbrales no se
distinguen apreciablemente (12,2 y 11,0). La revisión calculó que con luz 4 la diferencia de umbral es difícil de atribuir al sorteo (permutación, p = 0,015; con Welch, el intervalo de la diferencia, [−0,7, 9,4], incluye el 0), y que el
porcentaje acompaña al umbral. Los parámetros de la cabecera son los mismos, y por lectura del código lo añadido entre los datos publicados y la tanda está detrás de opciones apagadas. Lo más probable es el azar de seis semillas, pero
**no está comprobado**: `repite.sh` compara el motor de la tanda con el actual, no con el que dio lo publicado. Se saldría de dudas repitiendo una semilla de `parentesco-g4`.
El «30 a 75 % de encuentros sin ataque» no se ha vuelto a medir; no mide la paz, porque el parentesco se mira antes que las cifras y cuenta también encuentros que habrían acabado sin presa.

**Predicciones:** que los ataques lo bajan, y 2 o 3 puntos: el signo acertado, el tamaño mayor. La paz, confirmada con luz 4 y en el límite con luz 10: se confirma con las dos.

## Hallazgo 19. Dónde se detiene la fidelidad

**Medido** (64 × 32, solo herederos, 150 años, semillas 11 a 22):

| Fidelidad media | Año 0 | Años 1-10 | Años 30-50 | Años 80-100 | Años 131-150 |
|---|---|---|---|---|---|
| Desde arriba (0,9 a 1) | 0,95 | 0,90 | 0,82 | 0,77 | **0,749** [0,721, 0,777] |
| Desde abajo (0 a 0,1) | 0,05 | 0,10 | 0,17 | 0,24 | **0,339** [0,281, 0,397] |

(Las columnas intermedias son posteriores; las de los años 131 a 150 son las del criterio.)

- **Desde arriba:** baja hasta un valor intermedio; queda por encima del 0,64 que dejaría la mutación sola en el caso lento, así que la selección la sostiene (según una cuenta aproximada de la mutación sola, sin simular); y la décima más alta es la más llena (25,2 % [20,2, 30,2]). El cambio desde
  los años 81-100 es de −0,044 por siglo [−0,118, 0,031]: **no se puede decir** que se haya detenido.
- **Desde abajo:** a los 150 años la diferencia con la de arriba es de 0,41 [0,35, 0,47]: **no se han juntado**. Si la selección la sube: **no concluyente** (el intervalo toca el 0,36 que era el límite).
- **Posterior:** desde abajo sigue subiendo al final (de 0,24 a 0,34 entre los dos últimos tramos), así que no está quieta. Y va por debajo de lo que la cuenta del plan daba a la mutación sola (0,46, o 0,36 a la mitad de velocidad): esa
  cuenta es aproximada y no está simulada. No se sabe si las dos acabarán en el mismo sitio.

Todo vale para 64 × 32; en el tablero por defecto no se ha comprobado nada.

**Predicciones:** desde arriba, de 0,70 a 0,78 con la décima más alta como la más llena: acertada. Desde abajo, de 0,55 a 0,68: **fallada**.

## Hallazgo 20. ¿Baja la fidelidad al principio?

**Medido** (128 × 64, solo herederos, semillas 11 a 22): cambio de la fidelidad media entre los años 0 y 10 de **−0,023 [−0,055, 0,009]**; baja en 9 de 12. Publicado, con 6 semillas: a 0,44 en las seis (−0,059).

**Lectura.** **No concluyente:** puede ser que no baje, o que baje hasta 0,055. No está confirmado. **Posterior:** las 12 nuevas varían más que las 6 publicadas (desviación 0,050 y 0,015) y caen menos; juntando las 18 la bajada sí se ve (−0,035 [−0,057, −0,013]), pero ahí entran las que dieron el hallazgo. **Posterior:** la caída publicada queda fuera del intervalo nuevo por poco (el extremo es −0,055).

**Predicción** (se confirma, de 0,04 a 0,06 en al menos 10 de 12): fallada.

## Cambios que propongo en los hallazgos

**Aplicadas el 31-12-2026, con el visto bueno de Juan Luis de ese día.** Las frases publicadas ya son las nuevas, y los avisos «En revisión» se han quitado. La columna «Frase actual» es la de antes de aplicarlas. Las propuestas, con todos los sitios donde sale cada frase (rutas dentro de `experimentos/`):

| | Frase actual | Propuesta | Sitios |
|---|---|---|---|
| P12 | «Los que tienen rumbo ganan colonizando esa tierra.» | «**Los que tienen rumbo ganan también sin tierra que se vacíe.** Los casquetes polares son casi solo suyos (99,5 % y 98,3 %), pero no hace falta que se vacíe una franja entera: en 64 × 32 y 60 años (12 semillas), los errantes pierden también sin estaciones, aunque menos (−1,40 frente a −2,97 en el cambio del logaritmo de la razón; no se sabe si más o menos de la mitad), y con la muerte al azar subida para dejar huecos sueltos desaparecen antes del año 60 en las 12 (entre el 17 y el 57).» | `HALLAZGOS.md` 12; `02-dos-especies/EXPERIMENTO.md`, hallazgo 4; `02-dos-especies/descripcion.html`, resumen («Lo más probable es que los de rumbo ganen colonizando…») y lista («Los de rumbo ganan colonizando esa tierra»); `IDEAS.md`, característica 10 («Con rumbo sí compensa: medio tablero se vacía en invierno y lo repueblan…») y preguntas copiadas («que por ahora se apoya en el reparto por latitud»); `HALLAZGOS.md`, «Preguntas abiertas», la misma frase |
| P14 | «Colonizar tiene un precio. Los que tienen rumbo viven menos (88 días frente a 115)…» | «**No está claro que colonizar tenga un precio.** En el tablero por defecto, los que tienen rumbo viven menos (88 días frente a 115; 3 semillas). En 64 × 32, con 12 semillas nuevas, la diferencia no aparece: 84,9 frente a 85,8 (−0,8 [−6,4, 4,8]); y cada especie sola, los de rumbo viven más (85,5 frente a 75,8). Tampoco sale que mueran más de hambre (77,0 % frente a 77,3 %).» | `HALLAZGOS.md` 14; `02-dos-especies/EXPERIMENTO.md`, hallazgo 7; `02-dos-especies/descripcion.html`, lista («Colonizar tiene un precio») |
| P4.2 | «Con día y noche y luz 3,6, los carnívoros acaban con los herbívoros.» | «**En 128 × 64,** con día y noche y luz 3,6, los carnívoros acaban con los herbívoros (40 de 40). En 256 × 128 no pasa en 10 años (0 de 12). En 64 × 32 pasa también con luz uniforme, pero solo en parte: 14 de 24 con carnívoros y 3 de 24 sin ellos, y 4 y 3 de 14 quitando las que tienen extinciones el primer año.» | `HALLAZGOS.md` 4.2; `04-depredadores/EXPERIMENTO.md`, «Estado» del principio, hipótesis y reservas de la fase 5; `04-depredadores/descripcion.html`, resumen («En el único punto con diferencia…») y lista de la robustez; `IDEAS.md`, característica 6 |
| P4.2b | Pregunta abierta: «¿Por qué… los carnívoros hunden a los herbívoros con día y noche y no con luz uniforme, en el tablero de 128 × 64?» | Cambiar el paréntesis por «(En el de 64 × 32, con luz uniforme, unas veces sí y otras no, y buena parte en el primer año: hallazgo 4.2.)» y añadir: «Y depende del tamaño: en 256 × 128 tampoco los hunden con día y noche (10 años).» | `HALLAZGOS.md`, «Preguntas abiertas» |
| P6.11 | «El umbral de parentesco no llega a un grado concreto, y parte de la paz es porque no se quiere. Hay menos organismos que no atacan a nadie que sin selección (29,6 % con luz 4, frente a 39,4 %), y entre el 30 % y el 75 % de los encuentros acaban sin ataque por parentesco.» | «**El umbral de parentesco no llega a un grado concreto, pero los ataques lo bajan,** y parte de la paz es porque no se quiere. Con el gen y sin ataques queda como al azar; con ataques baja 6,2 puntos [4,4 a 8,1] (18 semillas por serie, luz 4 y 10). Con luz 4 no ataca a nadie el 10,7 % (29,6 % en las seis semillas primeras), frente al 42,9 % sin ataques. Y hay parejas vecinas en que uno podría comerse al otro (mediana 1,07 % con luz 4) donde sin el gen había como mucho el 0,009 %. El umbral medio no es robusto: con día y noche salía al revés según la luz.» (La última frase se queda: estas series son sin día y noche y no dicen nada de ella.) | `HALLAZGOS.md` 6.11; `06-ataque-fotosintesis-defensa/EXPERIMENTO.md`, «Variante 2» (tabla y puntos) y hallazgo 11; `06-ataque-fotosintesis-defensa/descripcion.html`, dos puntos de la variante 2 y el pie de la figura; `IDEAS.md`, característica 2 |
| P19 | «No se sabe dónde se detiene. A los 200 años sigue subiendo una décima por siglo.» | «**No se sabe dónde se detiene.** En el tablero por defecto, a los 200 años sigue subiendo una décima por siglo. En 64 × 32, empezando arriba baja a 0,75 [0,72 a 0,78] en 150 años, por encima de lo que daría la mutación sola según una cuenta aproximada, sin simular; empezando abajo sube más despacio y va por 0,34. No se han juntado.» | `HALLAZGOS.md` 19; `HALLAZGOS.md`, «Preguntas abiertas» («¿Hasta dónde sube la fidelidad?»: «parece pararse en torno a 0,70»); `03-herencia-del-rumbo/EXPERIMENTO.md`, hallazgo 4; `03-herencia-del-rumbo/descripcion.html`, «Hasta dónde sube la fidelidad»; `IDEAS.md`, preguntas copiadas |
| P20 | «Al principio baja. En los primeros 10 años la fidelidad cae a 0,44 en las seis semillas, y luego se recupera.» | «**No está confirmado que baje al principio.** En las seis primeras semillas cae a 0,44 en 10 años; con 12 nuevas el cambio es de −0,023 [−0,055, 0,009] y baja en 9.» | `HALLAZGOS.md` 20; `HALLAZGOS.md`, «Preguntas abiertas» («¿Por qué baja la fidelidad al principio?»); `03-herencia-del-rumbo/EXPERIMENTO.md`, hallazgo 5 y «Notas y límites»; `03-herencia-del-rumbo/descripcion.html`, «Al principio pasa lo contrario» y el texto alternativo de la gráfica de 200 años; `IDEAS.md`, preguntas copiadas |

## Cómo se repite, y que el motor de ahora da lo mismo

La tanda: `bash experimentos/comprobaciones-1-a-6/lanza.sh 6 114`, por la cola, tres veces (la tercera con 84). Análisis: `node experimentos/comprobaciones-1-a-6/analiza.mjs`. Comprobaciones del análisis: `enteras.py` (simulaciones completas)
y `repaso.py resultados/informe.txt` (rehace las cuentas por otro camino: coinciden todas).

El 30-12-2026, tras juntar `origin/main` (`c9b16b7f`), se repitieron tramos iniciales de ocho series con el motor actual ([repite.sh](repite.sh) y [repite.py](repite.py)). **Todas las filas comunes coinciden, número a número:** errantes con y
sin estaciones, fidelidad desde abajo, bajada inicial, experimento 4 en 64 × 32 (16 años) y en 256 × 128 (1 año) y experimento 6 (8 años). La repetición añade la fila del último día, que la tanda no tiene porque siguió. El experimento de vida
(`desplazamiento.mjs`) no escribe filas por año: se comparó el motor de la tanda (`cec9e3f1`) con el actual en la misma orden corta (6 años), y la salida es igual. No se han repetido las series enteras.

Las cifras marcadas «posterior» salen de [posterior.py](posterior.py); las que la revisión añade en 6.11 (p = 0,015 y el intervalo de Welch), de la revisión, sin guion aquí.

## Límites

- Los hallazgos 12 y 14 se comprueban solo en 64 × 32; el 19, también. El 4.2 (b) es en 64 × 32 y el (a), 10 años en 256 × 128.
- Las filas de los polos tienen 5 vecinas en vez de 8 y ahí se muere menos; su peso cambia con el tamaño del tablero.
- En la serie de muerte aumentada del 12 no se muere de lo mismo que con estaciones.
- Los CSV de `especies.mjs` guardados aquí tienen la cabecera antigua, con 27 nombres para 33 columnas (el análisis lee por posición). En `origin/main` ya está corregida.
- Quedan sin hacer, por presupuesto, cuatro de las nueve simulaciones de la auditoría: el ataque con mucha luz (6.3), la población con luz 2,4 (6.5), más semillas para la victoria de los herederos (16) y el experimento 1 con más semillas.
