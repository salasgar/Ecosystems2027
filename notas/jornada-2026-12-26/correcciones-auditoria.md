# Correcciones de las auditorías que no necesitan simular

*Jornada del 2026-12-26. Hecho por Claude (Opus 5.6). Sin revisar por Juan Luis.*

Rama `correcciones-auditoria`, que sale de `origin/main` (`3cd49dd`). **No está fusionada ni subida.** Son 15 commits (`857275c` y `d7f735b` aplican una revisión independiente; `b6d68d5` y `3b1e7f9`, la auditoría de los hallazgos 8.26 a 8.30): textos, un guion nuevo que solo lee datos (`herramientas/recalcula-auditoria.mjs`) y su salida. No cambian ni `js/motor/`, ni las herramientas que ya había, ni el artículo de los callejones. `npm test`: 487 de 487 en verde, con todo aplicado.

## Lo que más cambia

1. **17.4 era un error.** En la tabla 88, la mejor cadena sí es la más fácil de encontrar por azar (55 %). La diferencia con el azar se mantiene: 11 de 12, p = 0,008.
2. **8.12.** El criterio de biodiversidad sí se cumple con cinco de las seis longitudes, pero lo que cuenta es la misma planta con el código del ataque o sin él.
3. **Muertes por depredación del 8, segunda parte:** estaban rebajadas por promediar cocientes. Con 150 letras, del 4,8 al 10 %; con 51, del 20 al 27 %.
4. **8.11 cambia de título:** no todos renuncian a lo mismo. Con 34 letras, la reproducción va de 0 a 9,9 según la semilla.
5. **8.26 a 8.29 cambian de redacción,** tras su auditoría: la depredación, con las cifras estimadas; con 300 letras no se ven más armas que en el control; en total se lleva el doble de defensa, no menos; y el sitio no lo explica todo.
6. **4.1, 8 (experimento 2), 16 y 19.3** dicen ahora con qué tablero, luz o longitud de partida valen.
7. **Diecisiete hallazgos llevan el aviso «en revisión»,** sin cambiar el veredicto: 12, 14, 19, 20, 4.2, 6.11, 8.10-8.13, 8.19-8.21, 8.23, 8.26, 19.1 y 19.5. Los seis que no decían qué falta (14, 20, 8.20, 8.21, 8.23 y 19.1) ahora lo dicen, con la tanda que lo tiene que resolver.

## Tras la revisión independiente

`revisiones/correcciones-auditoria.md`, aplicada entera en `857275c` (guion) y `d7f735b` (textos):

| Punto | Antes → después |
|---|---|
| 1. 19.5 | «Puede venir de añadir dos capacidades al código» → no: con tóxicos que no cuestan, la simulación es idéntica a la base. El error venía de la auditoría y lo copié. Falta el control con un gasto parecido (`mantenimiento=1.67`) |
| 2. 4.1 | «No ha llegado a ponerse a prueba» → no se ha podido ver si evitan extinciones; el único punto con diferencia va en contra |
| 3. 8.26 | Sin aviso → aviso con estimación: con cuatro tipos, 46 % en vez de 31 (150 letras) y 36 % en vez de 25 (300) |
| 4. 20 | «Solo pasa en este montaje» → solo se ha visto en este; en los otros tres no se puede decir |
| 5. 3,6 ± 1,8 | → 3,6 ± 1,5: 5,6 ± 1,2 con 51 letras menos 2,0 ± 1,0 con 150, como muestras independientes |
| 6 a 9 | Qué falta en cada aviso; de dónde sale cada cifra (cabecera de `HALLAZGOS.md` y de la salida del guion); 7 de 24 u 8 de 24 en la ficha; restos en `IDEAS.md` y `traspaso-ecosystems2027.md` |

- **8.26 no se puede rehacer, solo estimar:** los CSV guardan una muestra de cada 20. La estimación pesa cada muestra por sus nacimientos y coincide con la del revisor. Con ella, además, deja de verse que la regla `mejor` dé más muertes con 300 letras (4 puntos, de −3 a 11).
- **8.27 a 8.30:** no dependen de ese promedio (son partes de las muestras o de la población), y sus cifras coinciden con los JSON guardados. Solo he añadido el alcance: 5 y 4 semillas con cuatro tipos, una tabla de código, y que el 8.30 es un solo caso. **Corregido después:** dije que la energía de presas (1,4 %) no se podía estimar, y sí se puede (ver el apartado siguiente).
- **De paso, dos errores míos:** la ficha del 3 decía mal cuáles eran los otros tres montajes del hallazgo 20, y el aviso del 19 daba por parada la fidelidad en 64 × 32, cuando su intervalo (de −0,08 a 0,11 por siglo) no descarta que siga subiendo.
- **Descartado:** nada.

## Tras la auditoría de los hallazgos 8.26 a 8.30

`auditoria-hallazgos-8-26-a-30.md`, aplicada en `b6d68d5` (guion) y `3b1e7f9` (textos). He rehecho sus cifras aparte y coinciden, salvo un redondeo (el ataque con 300 letras baja a 3,4, no a 3,5).

| Hallazgo | Antes → después |
|---|---|
| 8.26 | Del 5-6 % al 31 y 25 %, «todos» viven de la luz → comidos por día × 15 y × 7; del 6-7 % a cerca del 46 y 36 % (estimado); el 99 %. Sigue en revisión |
| 8.27 | Solo la convivencia → además, con 300 letras no se ven más armamentos que en el control (1,63 frente a 1,61); los códigos sí conviven (9-10 tipos efectivos frente a 2-3) |
| 8.28 | «Todas las defensas, pero flojas» → «se reparten la defensa»: el doble en total, la mitad cada una |
| 8.29 | «No es solo por falta de sitio» → «la falta de sitio no lo explica todo», con las dos causas posibles, sin medir |
| 8.30 | 1 de 10 → 1 de 22, sin contar dos arranques fallidos; ese criterio se puso después de ver los datos |
| Los cinco | Qué estaba fijado antes de simular (8.26 y 8.27) y qué es lectura posterior (8.28 a 8.30) |
| Ficha | Fuera «Sin resultados todavía» y «lo único que cambia»; semillas de cada media; límites del control y del corte del 10 %; la energía de presas no está rebajada (1,45 % pesada y sin pesar) |

- **Cambiado respecto a lo que proponía:** en 8.27, «no se ven más armamentos» en vez de «no hay»: la propia auditoría avisa de que ese control no es una referencia limpia.
- **Sin hacer:** `comparacion.txt` sigue vacío; la ficha lo dice y explica cómo sacar la tabla. Se rehará con los totales.
- **Descartado:** nada.
- **Falta máquina:** repetir 1 y 4 tipos con `--cadaCsv 1` (unos 50 minutos con el Mac libre), **pendiente de encolar en `comprobaciones-8`**. No están encoladas tampoco las otras dos que propone: por qué se aflojan las defensas (75 minutos) y más semillas para las extinciones (50).

## Cómo revisarlo en diez minutos

Desde la carpeta del repositorio:

```
git log --oneline origin/main..correcciones-auditoria
git diff --word-diff=color origin/main...correcciones-auditoria -- experimentos/HALLAZGOS.md
git diff --word-diff=color origin/main...correcciones-auditoria -- FILOSOFIA.md ESPECIFICACION.md experimentos/IDEAS.md experimentos/README.md
git diff --word-diff=color origin/main...correcciones-auditoria -- 'experimentos/*/descripcion.html' 'experimentos/*/*/descripcion.html'
```

- Con `HALLAZGOS.md` basta para juzgar el fondo (unos seis minutos): las fichas y las descripciones de la app repiten lo mismo con más detalle. Usa `--word-diff`, porque los párrafos tocados se han vuelto a cortar por líneas y el diff normal parece mayor de lo que es.
- Mira con más calma 4.1, 8.11, 8.12, 8.27, 8.28, 17.4 y 19.3: son los que más cambian de sentido.
- Para quitar un experimento entero: `git revert` de su commit (tabla de abajo). Todos tocan `HALLAZGOS.md`, pero en apartados distintos. Los de los experimentos 1 a 4, 8 y 19 tienen retoques en `d7f735b`: ahí puede haber conflicto si no se quita ese antes.

**Al fusionar.** Fusión de prueba (`git merge-tree`): sin conflictos con `main`, con `origin/main` (que ya va por `4ace9fd`, después de `869f43e`), `arreglo-clonar-vivos`, las tres `comprobaciones-*` ni las ramas 20 a 29. Los tests se han pasado en esta rama, no sobre la fusión. **Con `experimento-18` hay conflicto** en `HALLAZGOS.md`, `IDEAS.md` y `README.md`, y lo causa esta rama: 18 sola se fusiona limpia con `origin/main`. La 16 ya choca con `origin/main` en el código, y esta rama no añade nada a eso. En la carpeta principal, `IDEAS.md` tiene cambios sin confirmar hacia la línea 719: confírmalos antes de fusionar.

## Cambios

H = `experimentos/HALLAZGOS.md`; F = `EXPERIMENTO.md` del experimento; D = su `descripcion.html`. Auditorías: **1-6**, **8**, **16-19**, **motor**, **herr.** (herramientas).

| Hallazgo | Archivo | Antes → después | Auditoría | Commit |
|---|---|---|---|---|
| Cabecera | H | No decía cuántas semillas → 3 o 6 según el hallazgo; de dónde vienen los avisos | 1-6 | `db320af` |
| 2, 3 | H, F, D | Solo la media; «lo que podrían» → medianas 20,5 y 0,47; «según una cuenta, no simulada» | 1-6 | `db320af` |
| 6 | H | «Explica la bajada» → las dos cifras, con sus años de simulación (50 y 25) | 1-6 | `db320af` |
| 8, 9 | H, F, D | «Se extinguen»; «relevo constante» → se extinguen en el tablero pequeño; más rápido en la primera década (16 puntos) | 1-6 | `db320af` |
| 12 | H, F, D | «Ganan colonizando» → aviso: falta el control sin estaciones | 1-6 | `db320af` |
| 13, 14 | H, F, D | «La ventaja está en…» → «lo que los distingue»; aviso en el 14: los errantes solos dan casi lo mismo | 1-6 | `db320af` |
| 16, 17 | H, F, D | «Ganan los herederos»; «empate» → en el tablero pequeño (p = 0,03); a los 60 años no se distingue (47 %, de 36 a 58) | 1-6 | `db320af` |
| 18, 21 | H, F, D | «Parece un gen sin efecto» → se compara con la teoría, no con un testigo; intervalo de 0,40 a 0,58 | 1-6 | `db320af` |
| 19, 20 | H, F, D | Sin matices → avisos: en 64 × 32 se para en 0,70; la bajada inicial solo sale en un montaje | 1-6 | `db320af`, `d7f735b` |
| 24 | H | «Dio los mismos recuentos» → la segunda ejecución no está guardada; lo vigila un test | 1-6 | `db320af` |
| 4.1 | H, F, D | «No aparece ningún caso» → en cinco puntos a 50 años (0 de 160); casi no había qué evitar; hay una pareja suelta en contra | 1-6 | `ba2ea7b` |
| 4.2 | H, F | Sin matices → aviso: en 64 × 32 también se hunden con luz uniforme | 1-6 | `ba2ea7b` |
| 4.3 | H, F | «A 45° no hay diferencia» → no se puede medir, los carnívoros ya han muerto; las dos «oscilaciones» son medidas distintas | 1-6 | `ba2ea7b` |
| 4.4 | H, F | «La luz se la llevan los carnívoros» → casi no aumentan los herbívoros; son números de organismos, no energía | 1-6 | `ba2ea7b` |
| 4.7 | H, F, D | «Al revés que en el experimento 3» → allí, sin estaciones, también bajaba | 1-6 | `ba2ea7b` |
| Frase de la ficha del 4 | F | «La errante avanza `v` en promedio» → 1,25 · `v` por el mismo precio | motor 5 | `ba2ea7b` |
| Robustez | D | «Falta por hacer» → apartado nuevo con los resultados | 1-6 | `ba2ea7b` |
| 6, errores típicos | H, F | Dividían por n (0,17; 0,33; 1,3; 0,013…) → con n − 1 (0,19; 0,36; 1,4; 0,015…) | 1-6, herr. 8 | `5fd1f11` |
| 6.1 | H, F, D | «Ningún ciclo» → ninguno que el análisis detecte, y qué se le escapa | 1-6, herr. 5 | `5fd1f11` |
| 6.5, 6.6 | H, F, D | «Sigue llena a 2,43»; «diez años después» → cuando la luz pasa por ahí; media de esos diez años | 1-6 | `5fd1f11` |
| 6.7, 6.8 | H, F, D | Causa como hecho; «quedan iguales» → sin comprobar; «no se distinguen», con margen | 1-6 | `5fd1f11` |
| 6.9 | H, F, D | «La paz no depende del tamaño» → también hay paz, con rebrotes en 2 de 4 semillas | 1-6 | `5fd1f11` |
| 6.10 | H, F, D | «Nadie se acerca» → no pasa del 39 % en 40 años, y en 4 de 6 aún crecía | 1-6 | `5fd1f11` |
| 6.11 | H, F, D | Sin matices → aviso: el umbral (15,2) no se distingue del azar (16,5) | 1-6 | `5fd1f11` |
| 8.1 | H, F, D | «Dura 40 años» → las cuatro que se siguieron; ahorro de 10 a 13 veces | 8 | `c9867a6` |
| 8.2 | H, F, D | 110 y 760 veces menos → unas 90 y 700, media con media; con luz 2,1 cuentan también las que no se encienden | 8 | `c9867a6` |
| 8.3 | F, D | «Nunca»; «el nivel de un cromosoma al azar» → en 20 años y con esta luz; por debajo de él | 8 | `c9867a6` |
| 8.4-8.6 | H, F, D | «Ahorra diez veces»; «un solo fundador» → cuando el cromosoma bueno es raro (de 3,5 a 29); alcance de cada uno | 8 | `c9867a6` |
| 8.7, 8.9 | H, F, D | «Aparece la secuencia entera»; «no depende de la secuencia» → aparece en los dos casos; de 125 a 19 384 organismos | 8 | `c9867a6` |
| 8.10, 8.13 | H, F, D | Sin matices → avisos: sitio y facilidad de encontrar un código van juntos; falta otra tabla de código | 8 | `658ca13` |
| 8.11 | H, F, D | «Todos renuncian a lo mismo» → todos conservan la fotosíntesis y casi pierden la defensa; aviso | 8 | `658ca13` |
| 8.12 | H, F, D | «El 99,9 % vive de la luz» → tiene el código; el 99 % o más cubre gastos con la luz; criterio cumplido en 5 de 6; oleadas de cazadores | 8, herr. 1 | `658ca13` |
| 8.14, 8.15 | H, F, D | Para todas las longitudes → con 51 y 150; la movilidad, solo en un caso; con 34, dudoso | 8 | `658ca13` |
| 8.16, depredación | H, F, D | «Del 87 al 98 %» → más del 90 %; tablas rehechas con totales; 3 de 18 frente a 0 de 18 no basta (p = 0,23) | 8, herr. 2 | `658ca13` |
| 8.17, 8.18 | H, F, D | «Cuando se comen entre sí»; comparación con el 6 → con el combate al azar; con un caso no dice nada (p = 0,29) | 8 | `658ca13` |
| Media de 5 semillas; parentesco | H, F | No se decía; «no aumenta» → con 102 letras son 5; no se ha visto que aumente (margen enorme) | 8, herr. 3 | `658ca13` |
| 8.19 | H, F, D | «Conviven los dos especialistas» en 5 o 6 de 6 → eso son dos nichos; los dos a la vez, en 3, 3, 4 y 5 de 6 (75, 102, 150 y 300 letras); aviso | 8 | `f4f917d` |
| 8.20 | H, F, D | «Un solo nicho en el control» → sale por definición; se dan las cifras que sí comparan; aviso | 8, herr. 6 y 9 | `f4f917d` |
| 8.21-8.23 | H, F, D | «Se pierde por mutación» como hecho → lo más probable; la doble resistencia va creciendo; avisos en 8.21 y 8.23 | 8 | `f4f917d` |
| 8.24, 8.25 | H, F, D | 13 de 47 zonas → 8 de 24 simulaciones frente a 0 de 12 (p = 0,03); con las mismas longitudes, p = 0,09; posterior a los datos | 8 | `f4f917d` |
| 17.1 | H, D | «Una química sorteada» → 4 tablas elegidas de 100 con una regla | 16-19 | `e3bd3fb` |
| 17.2 | H, F, D | «Menos de lo fijado» → no se puede decir; los cuatro intervalos incluyen la décima parte | 16-19 | `e3bd3fb` |
| 17.3 | H, F, D | «Con luz 6, 3 veces menos» → solo contando las que se encienden; una sola tabla | 16-19 | `e3bd3fb` |
| 17.4 | H, F, D | «En la 88 no es la más fácil» → sí lo es (error) | 16-19 | `e3bd3fb` |
| 17.6, 17.7 | H, F, D | Sin plazo ni margen → «en 20 años»; 3 de 6 es del 12 al 88 % | 16-19 | `e3bd3fb` |
| Criterios del 17 | H, F | «Fijados antes» → según la ficha; en git no se puede comprobar | 16-19 | `e3bd3fb` |
| 19.1 | H, F, D | «La partida deja huella» → aviso: las de 40 y 80 letras coinciden hacia el año 55 | 16-19 | `2168a93` |
| 19.2, 19.3 | H, F, D | Sin plazo; «se alarga aunque cueste» → a los 40 años; partiendo de 40 letras, y lo que no se puede medir | 16-19 | `2168a93` |
| 19.5 | H, F | «Lo probable es la energía» → aviso: con nutrientes también sale más corto, y no se sabe por qué | 16-19, revisión | `2168a93`, `d7f735b` |
| 8.26 a 8.30 | H, F, D | Ver «Tras la auditoría de los hallazgos 8.26 a 8.30» | revisión, herr. 2, 8.26-8.30 | `d7f735b`, `3b1e7f9` |
| Ficha del 19 | F | 1 200 generaciones; «no a otro sitio» → unas 1 300; compatible, no demostrado | 16-19 | `2168a93` |
| Características 1, 5, 6, 10 y 12 | `IDEAS.md`, `README.md` | «Nada medido», «en diseño», «sin fusionar» → estado real, con el 17, la robustez del 4 y el artículo | 1-6, 8, 16-19 | `71ebbbf` |
| Método; reserva de las plantas | `FILOSOFIA.md` | Las mismas semillas no emparejan; lo de la reserva es de una sola semilla | motor 4, 1-6 | `71ebbbf` |
| Polos | `ESPECIFICACION.md` | «Solo hay 5 vecinas» → y por eso son un pequeño refugio | motor 3 | `ee8ca17` |

## Cifras recalculadas

`node herramientas/recalcula-auditoria.mjs` solo lee los CSV y los informes guardados. Su salida está en `experimentos/RECALCULO-AUDITORIA-2026-12-26.txt`; repetirlo da lo mismo. Los errores típicos usan n − 1 y los intervalos son del 95 %.

| Qué | Antes | Ahora | Cómo |
|---|---|---|---|
| Ataque − sin efecto (exp. 6), luz 4, 10 y 20 | ± 0,17, 0,33 y 1,3 | ± 0,19, 0,36 y 1,4 | n − 1 |
| Depredación (exp. 8), 34, 51, 68, 102, 150 y 300 letras | 3,0, 20, 25, 1,5, 4,8 y 4,2 % | 5,4, 27, 35, 1,6, 10 y 7,6 % | Comidos entre muertes, con los totales de los años 20 a 40 |
| Combate al azar, 51 letras | 87 ± 11 % | 95 ± 3 % | Lo mismo |
| Parentesco, luz 4 (sin, fijo, heredable) | 12, 21 y 7,3 % | 17, 22 y 12,9 % | Lo mismo |
| Resistencia por zonas, control uniforme | No se daba | 2,3 y 2,5 puntos frente a 0,00 y −0,05 (75 letras) | Años 50 a 100 |
| Cocientes del 17 | Sin intervalo | 0,073, 0,088, 0,176 y 0,119, con intervalo | Remuestreo, 12 semillas |
| Depredación con cuatro tipos de ataque, 150 y 300 letras | 31 y 25 % | 46 y 36 %, estimado | Cada muestra, pesada por sus nacimientos |
| Diferencias del 19 | Sin intervalo | Ver 19.1, 19.3 y 19.5 | Welch entre semillas |
| Poca mortalidad (exp. 19) | 46 ± 1 en la base | 47,5; diferencia 4,3 [−1,4; 10,0] | Misma ventana de generaciones |

- **8.24:** el guion da 7 de 24, porque los CSV guardan una muestra de cada 20. Los textos dan 8 de 24, que es lo que dicen los informes, hechos con todas las muestras.
- **19 y 20:** las cifras de `latitud/` salen del guion del auditor, no del mío, porque ese CSV no está en git.

## Lo que no se ha aplicado

**Espera simulación** (ramas `comprobaciones-1-a-6`, `comprobaciones-8` y `comprobaciones-16-19`): el veredicto de los hallazgos con aviso, menos el 8.26, que está pendiente de encolar en `comprobaciones-8` (1 y 4 tipos con `--cadaCsv 1`). Al terminar, hay que quitar cada aviso o cambiar el hallazgo.

**Pendiente en otras ramas:**
- **Experimento 16** (`experimento-16`): 16-a, 16-b y 16-d dicen más que los datos. La auditoría trae las frases nuevas. El README de esa rama sigue diciendo «piloto hecho».
- **`clonarVivos`** pierde el gen de la distancia de nacimiento: arreglado en `arreglo-clonar-vivos`.

**Artículo «Callejones con puerta trasera»**, propuestas para quien lo lleva:
- A1: añadir «en 3 de los 10 mundos simulados para comprobarlo».
- A3: la convivencia depende del corte (63 % del tiempo con el 5 %; 15 % con el 10 %) y ese mundo no se ha repetido con otra semilla.
- A4: lo de que las expuestas no bajan del 67 % vale para los 8 mundos de la tabla; hay otros tres que lo desmienten.
- A5: decir que en tres mundos no se midió la energía.
- Tres frases: «los callejones son reales», «un cazador no tiene ese problema» y «de los doce sitios nuevos» (hubo 17).
- Umbral del ecuador en los mundos con luz por latitud (herramientas, punto 4).

**Pide tocar herramientas o motor**, que estaba fuera del encargo:
- La gráfica `capacidades-depredacion.svg` y los informes `.txt` siguen con las cifras antiguas de depredación; la ficha lo avisa. Los informes del 6 siguen dividiendo por n.
- La herramienta debería dar totales, contar aparte el nicho «ninguna», dar niveles por zona ponderados y poner al lado la distancia genética del control.
- NaN con `expPeso` no entero, redondeo de resistencias al medir, comentario sobre el orden de actuación y tests para las medidas.

**No se puede rehacer con lo guardado:** la parte de energía que viene de presas en la segunda parte del 8, también media de cocientes (en los tipos de ataque se ha comprobado que no cambia), y los datos por linaje con luz 8.

**Menor, sin tocar:** en 8.8, los porcentajes por letra son sobre quienes tienen el código, no sobre toda la población.

**Bibliografía a fondo:** no he añadido citas. Las que propone van sobre todo con el artículo y con los experimentos 18 y 22 a 25, que están en otras ramas. La que más toca a `main` es Guttenberg y Goldenfeld (2008), el modelo más parecido a los experimentos 6 y 8; convendría citarla en sus fichas.

**Desacuerdos con las auditorías:** ninguno de fondo. Dos detalles: en el 19, la auditoría dice que tóxicos y nutrientes no se distinguen (7,2 letras [−0,1; 14,5], años 20 a 40), pero en los años 30 a 40 sí (9,5 [2,0; 16,9]), y la ficha da las dos cifras. Y en el 8.24 se mantienen las 8 simulaciones de los informes, por lo dicho arriba.
