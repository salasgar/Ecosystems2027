# Revisión independiente de la rama `tests-herramientas`

*2026-12-26. Revisado: `6e711cf` (32 commits sobre `origin/main`, `3cd49dd`). Hecho por Claude (Opus 5.6). Solo lectura.*

**Actualización (segunda pasada, `8b1a7ef`): ya se puede fusionar entera. Ver el último apartado; lo que sigue describe `6e711cf`.**

**Veredicto: se pueden fusionar los tests y doce de los catorce arreglos. Dos no, tal como están: el umbral de luz por fila (`008ac31`) y los linajes por fundador (`6e711cf`).**

El cambio para poder importar las herramientas no altera ninguna cifra, y los doce arreglos buenos hacen lo que dicen. El problema es `008ac31`: con las genealogías reales del artículo de los callejones, que siguen en el disco, cambia sus conclusiones, y las notas no lo avisan.

## Problemas serios

**1. `008ac31` cambia qué es un «cazador», y con ello el resultado principal del artículo.** `herramientas/analizar-genealogia.mjs` 53, 65-68 y 72.

He pasado la versión de `main` y la de la rama por diez genealogías guardadas en `/private/tmp/claude-501/s/983226766199/scratchpad/gen/` (unos 20 s la que medí). En las siete que he cotejado enteras, `main` da el mismo texto que el publicado.

| Mundo | Medida | Publicado | Con la rama |
|---|---|---|---|
| 03:32 s1 | Tiempo en que conviven las tres formas | 63,2 % | **47,4 %** |
| 02:57 s1 | Lo mismo | 14,6 % | 46,1 % |
| 02:23 s1 | Expuestas que siguen expuestas a 1 año | 95,8 % | 64,9 % |
| 02:23 s1 | Expuestas atrapadas | 65,3 % | 32,5 % |
| 02:57 s4 | Energía de los cazadores que viene de presas | 99,6 % | 62,8 % |

- El artículo dice que el 03:32 es el único mundo que pasa del 50 % de convivencia. Con la rama no pasaría.
- **Por qué:** toda planta con algo de ataque que esté en una latitud donde no cubre gastos pasa a ser «cazador», aunque en el ecuador viviera de sobra de la luz. Son el 29 % de los cazadores nuevos en 02:23 s1, el 46 % en 02:57 s1 y el 4 % en 03:32 s1 (años 10 a 20). En 02:23 hay 24 filas de 132 donde no basta ni el nivel 14, que es el máximo.
- Muchos están de paso: en 02:23 s2 de los registros de cazadores, 40 208 son de linajes con menos de un trimestre y 785 de linajes con más. En 02:57 s1, en cambio, bastantes duran años.
- **Efecto en cadena:** la defensa que «protege» es la mediana del ataque de los cazadores. En 02:23 s1, en las muestras con pocos cazadores de verdad, pasa de no poder decidirse a valer 1, y eso reclasifica plantas de todo el tablero. Si la mediana se calcula solo con quienes no vivirían ni en el ecuador, las expuestas que siguen vuelven al 86,9 % y las atrapadas al 64,8 %. En 03:32 eso no cambia nada: el 47,4 % viene del umbral.
- El umbral por fila es lo que pedía la auditoría y es una definición razonable. Lo que falta es decidir qué son esas plantas fuera de sitio. La réplica del 8 ya les da un camino aparte («por latitud») y `comprobaciones-16-19` da los dos resultados.

**2. Con genealogías antiguas, `008ac31` mezcla dos definiciones en la medida 2.** `analizar-genealogia.mjs` 124-128.
- La luz de los cazadores se suma con el umbral por fila, pero las presas se clasificaron al simular con el del ecuador (`genealogia-cromosoma.mjs` 58). La parte de presas sale corta: en 02:23 s2 baja del 58,9 al 3,4 %, y con los datos guardados solo se puede decir que está entre el 3 y el 47 %. No avisa. Las cifras de energía de la tabla tienen este defecto.

**3. `008ac31` está a medias.** `analizar-genealogia.mjs` 357: la defensa máxima de las «mudanzas» (5e) sigue con el umbral uniforme, mientras que «atrapada» (338 y 348) usa el de la fila. En una fila polar, una planta sale «atrapada» por la latitud y no por el orden de sus genes.

**4. `6e711cf` arregla el recuento, pero lo aleja de lo que dice su título.** `analizar-genealogia.mjs` 183 y 200.
- La línea se titula «Veces que un linaje de plantas se hace cazador». En la genealogía de juguete del autor, de los 61 linajes, 58 son cazadores sembrados o clonados en el arranque, que nunca fueron plantas (46 fundadores, algunos contados en varias muestras). Los pasos de planta a cazador son **3**. Antes eran 12 de 15.
- Agrupar por fundador es mejor que separar uno a uno (3 674), pero lo correcto es no contar como «paso» a quien no tiene antepasado en la muestra anterior, o darlo aparte.
- Efecto en lo publicado: ninguno en el texto del artículo, que usa los linajes grandes y no el total.

**Arreglo mínimo de los dos:** una opción `--umbral ecuador|fila` que por defecto deje el del artículo, o los dos resultados siempre; plantas fuera de sitio como clase propia y fuera de la mediana; medida 2 anulada si la genealogía es antigua; línea 357 igual que las demás; y linajes sin antepasado en otra línea.

**Si se fusiona entera:** la orden que publica el artículo (`generar.mjs` 173-175) dejaría de dar sus cifras. Y no hay que llevarla a `comprobaciones-16-19` con la tanda en marcha: `mundo.sh` usa esta herramienta y `resume.mjs` da por hecho que clasifica con el ecuador.

## Los catorce arreglos

| Arreglo | ¿Bien? | Comprobación |
|---|---|---|
| `fbe4e6d` cociente de totales, y tramo de la extinción | Sí | Pasado por los CSV guardados: 5,4, 27, 35, 1,6, 10 y 7,6 %, lo mismo que `correcciones-auditoria`. La versión anterior reproduce lo publicado (± 0,1) |
| `d1722ce` clase que faltaba | Sí | Leído; las cuatro clases suman 1 |
| `1414629`, `8924a83` «n = 5 de 6» | Sí | Con 102 letras lo escribe |
| `ed3aec2` «ninguna» no es nicho | Sí, con un pero | Ver observación 1 |
| `8492d71` zonas ponderadas | Sí | Con 75 letras, la diferencia de resistencia 2 pasa de 1,97 a 2,64; los controles siguen cerca de 0 |
| `9073cdb` CSV de `especies` | Sí | 33 y 33; los seis CSV publicados tienen 27 y 27 |
| `792873d` n − 1 | Sí | Coincide con 6.2, 6.3 y 6.7 corregidos |
| `f508fbd` detector de ciclos | Sí, pero arregla menos de lo que parece | Ver observación 2 |
| `7fa440d` centésimas | Sí | Leído; las antiguas se siguen leyendo |
| `266e8f6` longitud variable | Sí | Leído |
| `d063d1a` último periodo de `latitud` | Sí | Leído |
| `008ac31` umbral por fila | **No así** | Problemas 1 a 3 |
| `6e711cf` linajes | **No así** | Problema 4 |

**Cómo dejar fuera los dos:** `6e711cf` se revierte limpio. `008ac31` choca, también después de quitar `6e711cf` y `7fa440d` (entonces, solo en el archivo de tests). Es más fácil un commit nuevo encima. Las notas dicen que solo chocan dos reverts; son tres, porque `7fa440d` también choca.

## ¿Los tests prueban algo?

Sí, pero cubren menos de lo que sugieren las notas.

- **Bien:** los valores esperados que he mirado están hechos a mano (91/110, 36/14, √125…) o vienen de fuera, como los umbrales por latitud, que son los de la auditoría. No he visto resultados del código copiados como esperados. No queda ningún `todo` ni `skip`.
- **Los tests de los arreglos fallan sin ellos:** con las herramientas de antes de los arreglos fallan 15 de los 57, y los 14 arreglos tienen al menos uno.
- **Roturas a propósito:** de 26 cambios que he metido en una copia, los tests detectan 9 y **se les escapan 17**. Se escapan, entre otros:
  - en `cromosoma-capacidades`: cambiar la distancia genética «dentro» por «entre», el este por el oeste, «en su nicho», «ajustados» y «les falta», el corte de convivencia (0,10 a 0,30) y el de los brotes;
  - en `analizar-genealogia`: que nadie esté atrapado, la probabilidad de volver a la luz, la energía de presas y los antepasados a varios años, que son el núcleo del artículo;
  - en `especies`, el día de extinción; en `desplazamiento`, las distancias. Su único test comprueba que el total es la suma de las semillas.
- Las notas dan esas herramientas por cubiertas y en «sin cubrir» solo citan herramientas enteras. Conviene añadir esta lista.

## ¿El cambio para importarlas altera algo?

No, en lo que he comparado (`origin/main` frente a `c03afac`, el último commit antes de los arreglos):
- `comparar-longitud` con los datos guardados del 19: texto y gráficas idénticos.
- `analizar-genealogia` con la genealogía real de 02:23 s1 (4 millones de registros): texto y JSON idénticos.
- El diagnóstico de `capacidades` en las 74 series guardadas del 6: idéntico.
- `cromosoma-capacidades`, `capacidades` y `longitud-cromosoma` en tableros de 32 × 16: idénticos.

## Coherencia con `correcciones-auditoria`

No se contradicen en las cifras ya rehechas (8.12, 8.16, 6.2, 6.3, 6.7). Tres ajustes en las notas de la rama:
- **8.26-8.30:** solo cambia el 8.26 (y la energía de presas y el reparto por tipos de ataque, si se citan). `correcciones-auditoria` tiene razón: 8.27 a 8.30 no dependen de ese promedio.
- **8.10-8.18:** cambian la depredación y la energía de presas (8.12, 8.16 y 8.17), no 8.10, 8.11, 8.13 ni 8.14.
- **8.20:** `correcciones-auditoria` acaba de escribir 2,3 y 2,5 puntos de resistencia entre zonas **sin** ponderar. Quien repita la serie con la rama verá otras cifras, algo mayores. El veredicto no cambia.

## Observaciones menores

1. **CSV de sustancias:** `nichos_efectivos` y `nichos_conviven` conservan el nombre con otra definición, y no hay columna «sin nicho» ni «ni luz ni ataque» (`cromosoma-capacidades.mjs` 811-818). Las notas avisan de no mezclar los JSON; vale igual para los CSV.
2. **Detector de ciclos, series sintéticas (40 por caso):** con periodo de 1 000 días y deriva pasa de 0 a 40 de 40 sin ruido, pero solo a 14 con ruido de 0,3. Con 2 000 o 3 000 días y ruido sigue en 0 de 40. El aviso de 6.1 («se le escaparían ciclos de varios años») sigue haciendo falta. Casi no da falsos positivos: 2 de 40 en el peor caso.
3. Los mensajes de los arreglos no explican qué cifra cambia; solo está en las notas, que no van en git.

## Comprobado y bien

- La rama solo toca `herramientas/` y `tests/`. `npm test`: 544 de 544, sin pendientes.
- Fusión de prueba limpia con `correcciones-auditoria`, `comprobaciones-8`, `comprobaciones-16-19`, la réplica del 8 y los experimentos 18, 30 y 31.

## Sin comprobar

- `cadena`, `rutas`, `cromosoma`, `especies`, `desplazamiento` y `latitud` antes y después del cambio: he leído el diff y he visto que las salidas de juguete que guardó el autor coinciden, pero no las he repetido.
- Los otros ocho mundos del artículo. **Esas genealogías están en una carpeta temporal que puede borrarse sola**: si se quiere rehacer el artículo sin simular, conviene copiarlas antes (unos 5 GB).
- Si los cazadores añadidos en 02:57 s1 viven de verdad de las presas: las genealogías antiguas no lo guardan por organismo.

Mis guiones y salidas están en `/private/tmp/claude-501/s/779390949202/scratchpad/revisor-tests/`.

## Segunda pasada

*2026-12-26, sobre `8b1a7ef` (35 commits). Solo lo que cambian `c6978bc`, `e4522d6` y `8b1a7ef`.*

**Veredicto: se puede fusionar entera.** Los cuatro problemas serios están resueltos y no he visto ninguno nuevo.

1. **Por defecto, como antes: sí.** En 02:23 s1 y 02:57 s4 (copias de `~/eco-respaldo-genealogias-2026-12-26/gen/`), el texto y el JSON salen idénticos byte a byte a los de `main`.
2. **`--umbral-luz fila`: completa.**
   - La medida 2 usa quién cazaba con el umbral de cada fila (`cazaFila`, que ahora guarda la simulación). Con una genealogía antigua no se calcula, y lo avisa en pantalla y en el informe. En 02:23 s1, el resto sale igual que con `6e711cf`.
   - La defensa máxima de las mudanzas (5e) ya usa el umbral de las filas: el de en medio de donde viven los que llevan el gen en el sitio nuevo.
   - La mediana del ataque sigue contando a las plantas fuera de sitio, así que con esta opción las cifras del artículo cambian como en la tabla de arriba. El informe avisa de que no es la definición del artículo.
3. **`--linajes pasos`: bien.** En el juguete da 3 pasos y 58 aparte; por defecto, 15, como antes. En 02:23 s1 da 2 054 pasos y 0 aparte: ahí el recuento publicado ya era correcto.
4. **Roturas a propósito: se detectan las 26** (antes, 9), incluidas atrapadas, vuelta a la luz y energía de presas. Los esperados nuevos que he leído están hechos a mano: 3 de 4 atrapadas, presas igual a tres veces la luz (3/4), y la probabilidad de volver, sumando las frecuencias de las siete letras que faltan. En la distancia entre zonas el esperado sale de la función del motor, que no es lo que se prueba.
5. **`npm test`: 562 de 562, sin pendientes.** La rama sigue tocando solo `herramientas/` y `tests/`.

**Queda, y no impide fusionar:**
- Ningún test cubre la defensa máxima de las mudanzas con `--umbral-luz fila`: si se devuelve al umbral uniforme, no salta nada.
- Con genealogías antiguas, `--linajes pasos` junta en uno por muestra los linajes sin antepasado y no lo avisa. Los pasos salen bien; el número de «aparte» puede quedar corto.
- Los CSV de sustancias siguen con `nichos_efectivos` y `nichos_conviven` cambiados de definición y sin columna «sin nicho»: no mezclar los nuevos con los publicados.
