# Comprobaciones de los hallazgos del experimento 8 con otras tablas de código: resultados

**Hechas el 28-12-2026.** Preguntas, criterios y predicciones: [PLAN.md](PLAN.md), comiteado antes de simular (`e39fa0d` y `95e713c`). Son 112 simulaciones, todas terminadas, con ocho semillas nuevas (201 a 208) por condición. Sin revisar por Juan Luis.

**La duda.** La segunda y la tercera parte del experimento 8 salen de una sola tabla de código (la «tabla 0», la de la nota), en la que los códigos son raros. Alargar el cromosoma da más sitio, pero también hace más fácil encontrar un código. Aquí se repite con las tablas 1 y 2, en las que los códigos
son 9 y 13,5 veces más corrientes. La 1 es la prueba limpia; la 2 cambia también lo fácil que es subir de nivel. Los hallazgos se exigen con las dos.

| | Hallazgo | Veredicto, con el criterio escrito antes |
|---|---|---|
| 1A | 8.21: con 34 letras nadie sale de la zona sin tóxicos | **No concluyente** según el plan. Con la tabla 1 salen en 6 de 8, y «34 letras sí bastan»; con la 2, en 5 de 8, y hacían falta 6 |
| 1B | 8.21: con más letras hay más nichos | **Se confirma** |
| 1C | 8.19: conviven los especialistas de los dos tóxicos | **Es lo normal:** 14 de 16 con 75 letras y 15 de 16 con 150 |
| 1D | 8.20: la especialización sale con el tablero desigual | **Se confirma** |
| 1E | 8.23: el cuarto con los dos tóxicos solo se puebla con 300 letras | **Hay que cambiarlo:** con estas tablas se puebla en 8 de 16 con 150 letras y en 1 de 16 con 75 |
| 2A | 8.10: la suma de los niveles crece con el cromosoma | Estimación, sin veredicto: 15,7 puntos más de 34 a 150 letras con la tabla 1 y 10,9 con la 2 |
| 2B | 8.11: con poco sitio se pierde la defensa | **Depende de la tabla:** con la 1 se pierde más de la mitad; con la 2, no |
| 2B | 8.11: … y la reproducción | **No concluyente:** con la 1 la conservan las 8; con la 2 no se puede decidir |
| 2C | 8.12: no se mantienen cazadores | **No concluyente:** se mantienen en 1 de 48 |
| 2D | 8.13: hay más tipos con el cromosoma largo | **Se confirma** |

La cuarta comprobación del plan (8.26, uno y cuatro tipos de ataque) se añadió después: son otras 40 simulaciones (tanda `compC-3`), analizadas el 30-12-2026. Está [más abajo](#cuarta-comprobación-la-depredación-con-uno-y-con-cuatro-tipos-de-ataque-826) y no cambia nada de lo de aquí.

Entre corchetes, el intervalo del 95 % entre semillas. «Posterior» marca lo mirado después de ver los datos: ayuda a leerlos, pero no cambia ningún veredicto. La tabla 0 son las seis semillas ya publicadas.

## Un fallo del programa de análisis, corregido

El plan dice que una simulación que se extingue «cuenta como “no pasa” en los recuentos y se excluye de las medias». El programa la metía en las medias. Solo hay una extinguida de las 112: `capacidades-tabla2-L34-s208`, sin tóxicos, que se quedó con uno o dos organismos hacia el año 1,5 y desapareció en el 22.
Corregirlo **cambia un veredicto**, el de la defensa en 2B con la tabla 2:

| Tabla 2, 34 letras | Como estaba (n = 8) | Corregido (n = 7) |
|---|---|---|
| Mitad de la defensa con 150 letras menos la que hay con 34 | −1,40 [−3,50 a 0,70]: no se puede decidir | −2,07 [−3,71 a −0,43]: conserva más de la mitad |
| Veredicto de la defensa, juntas las dos tablas | No concluyente | Depende de la tabla |
| Suma de los niveles con 34 letras | 21,6 [18,1 a 25,2] | 23,0 [21,2 a 24,8] |
| Tipos, 150 menos 34 letras | 1,08 [0,64 a 1,52] | 0,99 [0,57 a 1,41] |

Los criterios no se han tocado. El plan pide también ocho semillas completas para dar un veredicto: la extinguida está completa, y solo sale de las medias; por eso hay veredicto con n = 7.

La exclusión tiene ahora un test. Las medidas de las que dependen los veredictos se han recalculado con otro programa del mismo autor, escrito a partir del plan (`verifica.py`), y coinciden en las 112 simulaciones. La revisión independiente ha recalculado aparte las medidas y los intervalos, y también coinciden.

Hay otra población minúscula que no se extingue: `sustancias-tabla2-L34-s205` acaba el siglo con unos 20 organismos. Cuenta como «no pasa» y entra en las medias de nichos con un 1, como manda el plan; sin ella, 1B sale igual (1,81 [0,91 a 2,71]; posterior).

## Tercera parte: los tóxicos por zonas (8.19 a 8.23)

### 1A y 1B. ¿Es la falta de sitio? (8.21)

**Medido** (años 50 a 100; la columna de la tabla 0, con las mismas medidas en las series publicadas):

| | Tabla 0 | Tabla 1 | Tabla 2 |
|---|---|---|---|
| 34 letras: se puebla alguna zona con un tóxico | 0 de 6 (0-46 %) | 6 de 8 (35-97 %) | 5 de 8 (24-91 %) |
| Número efectivo de nichos, 34 letras | 1,00 | 2,18 [1,47 a 2,89] | 2,02 [1,21 a 2,84] |
| 75 letras | 2,25 [1,54 a 2,96] | 3,11 [2,97 a 3,25] | 3,30 [2,45 a 4,15] |
| 150 letras | 2,67 [2,11 a 3,22] | 3,78 [3,43 a 4,13] | 3,97 [3,63 a 4,31] |
| 150 menos 34 | 1,67 [1,11 a 2,22] | **1,60 [0,86 a 2,35]** | **1,95 [1,11 a 2,79]** |

Estos nichos no cuentan a quienes no podrían vivir en ninguna zona. Las cifras publicadas sí los cuentan: por eso son algo mayores (1,02 con 34 letras y 2,68 con 150).

**Lectura.** «Falta sitio» pedía que con códigos corrientes las zonas siguieran vacías en 7 de 8, y no pasa con ninguna de las dos tablas. Lo que no se puede decir según el plan, por una simulación, es que 34 letras basten «con las dos». Lo que sí deja de valer como frase general es «con 34 letras nadie sale de la zona
sin tóxicos». Que con más letras hay más nichos se repite con las tres tablas, pero **no se sabe por qué**: dentro de una tabla, alargar sigue dando a la vez más sitio y más ocasiones de encontrar un código.

**Posterior.**

- Lo de poblar alguna zona con 34 letras cambia con la tabla: 6 de 8 frente a 0 de 6 (p = 0,01) con la 1, y 5 de 8 (p = 0,03) con la 2. Cada tabla tiene también otros solapes entre genes.
- **Hipótesis:** con la tabla de la nota, a los cromosomas cortos les faltaban, en parte, ocasiones de encontrar el código. Hay dos datos que no encajan con que sea solo eso. Con esa tabla y 34 letras **el código llega a aparecer y no prospera**: según la ficha, alcanza el 5 % de la población en las 6 semillas
  (aunque está así del 0 al 44 % del tiempo, y con las tablas 1 y 2, del 12 al 100 %). Y **el efecto de la longitud no baja con códigos corrientes**: 1,60 y 1,95 nichos, frente a 1,67. No lo descarta, porque al alargar también se encuentran más códigos. El sitio puede contar también.
- 34 letras con la tabla 1 y 150 con la tabla 0, que tienen parecida facilidad para encontrar un código, no se distinguen: 2,18 y 2,67 nichos (−0,49 [−1,29 a 0,32]). Tampoco se puede decir que sean iguales.
- **Cómo caben en 34 letras:** no con una resistencia alta, sino con la fotosíntesis casi entera (de 12,9 a 14,0) y poco más que el código de la resistencia (nivel 3,1 y 2,4). En la zona sin tóxicos la fotosíntesis se queda en 10. Conservan algo de defensa y de reproducción. La ficha ya hacía esta cuenta; **mi plan se equivocaba** al
  suponer que haría falta una resistencia de 6 a 8.

**Predicciones.** 1A (se confirma que falta sitio): **fallada**. 1B: acertada.

### 1C. ¿Conviven los dos especialistas? (8.19)

**Medido.** Simulaciones en las que los dos son el 10 % o más en la misma muestra, durante más de la mitad del tiempo:

| | Tabla 0 | Tabla 1 | Tabla 2 | Tablas 1 y 2 |
|---|---|---|---|---|
| 75 letras | 3 de 6 | 8 de 8 | 6 de 8 | **14 de 16** (62-98 %) |
| 150 letras | 4 de 6 | 8 de 8 | 7 de 8 | **15 de 16** (70-100 %) |
| 34 letras (sin criterio) | 0 de 6 | 4 de 8 | 1 de 8 | — |

**Lectura.** El 8.19 sale reforzado: con códigos corrientes, lo que con la tabla de la nota pasaba en la mitad o dos tercios de las simulaciones es lo normal.

**Posterior.** «Casi sin la otra resistencia» se matiza. Con 150 letras, en la zona de un tóxico la resistencia que no sirve tiene de media nivel 0,9 con la tabla 1 y 1,7 con la 2 (la que sirve, 5,3 y 5,6). Lleva los dos códigos a la vez, aunque sea con poco nivel, el 29 % y el 53 % de la población, frente al 3 % con la tabla 0.

**Predicción** (la mitad con 75 letras y de dos tercios a tres cuartos con 150): se quedó corta.

### 1D. ¿Lo da el tablero desigual? (8.20)

**Medido** con 150 letras. La *especialización* es cuánto más alta es cada resistencia en la zona donde sirve que en la del otro tóxico, de media entre las dos (los niveles van de 0 a 14):

| | Tabla 1 | Tabla 2 |
|---|---|---|
| Tóxicos por zonas, años 50 a 100 | 4,45 [3,91 a 5,00] | 3,87 [3,19 a 4,54] |
| Tóxicos por igual, años 30 a 60 | −0,07 [−0,27 a 0,13] | −0,35 [−0,95 a 0,25] |
| **Diferencia (decide)** | **4,52 [3,96 a 5,08]** | **4,22 [3,40 a 5,04]** |
| Diferencia en los mismos años, 30 a 60 (secundaria) | 4,32 [3,63 a 5,00] | 3,75 [3,04 a 4,46] |

**Lectura.** La especialización es grande y se repite. **Lo que no prueba:** con los tóxicos por igual las cuatro zonas son idénticas y la diferencia tenía que ser 0; el control solo dice cuánto ruido hay. El «un solo nicho» publicado sale también aquí, en los 16 controles, y tampoco podía salir otra cosa: con zonas iguales, un organismo puede vivir en todas o en ninguna. Y en el control no hay una sola clase de organismo: conviven dos o más, según qué resistencias llevan, en 8 de 8 y 5 de 8.

**Predicción:** acertada.

### 1E. El cuarto con los dos tóxicos (8.23)

**Medido.** Se puebla con 150 letras en 3 de 8 (tabla 1) y 5 de 8 (tabla 2): 8 de 16 (25-75 %). Con 75, en 0 de 8 y 1 de 8: 1 de 16 (0-30 %).

**Lectura.** «Solo con el cromosoma más largo» vale solo para lo que se vio con la tabla de la nota.

**Posterior.** Donde se puebla, se llena y sigue lleno al final (99 o 100 % en los años 90 a 100), y tarda: pasa del 50 % entre los años 18 y 71. La diferencia entre estas tablas y la 0 con 150 letras (8 de 16 frente a 0 de 6) está en el límite: p = 0,051.

**Predicción** (hay que cambiarla, a cara o cruz): acertada.

## Segunda parte: las capacidades, sin tóxicos (8.10 a 8.13)

**Medido** (niveles medios, años 20 a 40):

| | Suma | Fotosíntesis | Ataque | Defensa | Movilidad | Reproducción | Tipos |
|---|---|---|---|---|---|---|---|
| Tabla 0, 34 letras (6) | 15,1 | 10,2 | 0,3 | 1,1 | 0,0 | 3,5 | 1,37 |
| Tabla 1, 34 letras (8) | 20,3 [19,0 a 21,7] | 10,5 | 0,3 | 3,3 | 0,0 | 6,2 | 1,60 |
| Tabla 2, 34 letras (7) | 23,0 [21,2 a 24,8] | 10,3 | 1,2 | 6,4 | 0,1 | 5,0 | 1,70 |
| Tabla 0, 150 letras (6) | 32,2 | 10,6 | 3,4 | 10,0 | 0,1 | 8,1 | 1,89 |
| Tabla 1, 150 letras (8) | 36,1 [32,9 a 39,3] | 10,8 | 3,9 | 11,3 | 0,7 | 9,5 | 2,39 |
| Tabla 2, 150 letras (8) | 33,9 [32,0 a 35,7] | 10,5 | 1,1 | 8,6 | 1,6 | 12,1 | 2,70 |

- **2A (8.10), estimación.** De 34 a 150 letras la suma sube 15,7 [12,4 a 19,1] y 10,9 [8,6 a 13,2]. Con 34 letras solo caben dos genes enteros, así que esto no podía salir de otra manera: no prueba nada nuevo.
- **2B (8.11).** Lo que se pierde con poco sitio **depende de la tabla**. Con la 1, la defensa (queda el 29 %) y no la reproducción, que pasa de 5 en las 8 poblaciones. Con la 2, la defensa aguanta (queda el 74 %) y la reproducción baja al 42 % de media, sin que el criterio permita decidir: 4 poblaciones pasan de 5 y ninguna baja de 2. Que la defensa aguante con la tabla 2 tiene un motivo posible, avisado en el
  plan: dentro de otros genes se leen trozos de defensa. No está medido. La fotosíntesis se conserva siempre, pero sin ella no se vive.
- **2C (8.12).** En 47 de las 48 simulaciones los cazadores no se mantienen. En una (tabla 1, 34 letras, semilla 208) son el 10 % o más durante el 56 % de los años 20 a 40. *Posterior:* fueron entre el 24 y el 28 % de la población del año 8 al 32 y después desaparecieron. La energía que entra viene casi toda de la luz (el 6 %, de presas).
- **2D (8.13).** 0,78 [0,27 a 1,30] y 0,99 [0,57 a 1,41] tipos más con 150 letras que con 34. La medida cuenta códigos, y en un cromosoma largo aparecen más aunque no sirvan.

**Predicciones.** 2A (de 17 a 21): acertada con la tabla 1, corta con la 2. 2B (defensa perdida y reproducción conservada): acertada con la 1, no con la 2. 2C (ninguno): fallada por una. 2D: acertada.

## Cuarta comprobación: la depredación con uno y con cuatro tipos de ataque (8.26)

**Medido** (30-12-2026). 40 simulaciones con semillas nuevas, todas terminadas: un tipo, 201 a 208; cuatro, 201 a 212; con 150 y 300 letras, tabla de la nota, 100 años, medias de los años 50 a 100. Las muertes son los totales exactos entre la primera y la última muestra de la ventana. Sin revisar por Juan Luis (el 31-12-2026 aprobó el cambio de redacción). Criterios y predicciones, en [PLAN.md](PLAN.md), comiteados antes de simular; las cifras salen con `ataques.mjs` ([informe](resultados/ataques/informe.txt)).

| | Pregunta | 150 letras | 300 letras |
|---|---|---|---|
| | Supervivientes, con 1 y con 4 tipos | 8 de 8 y 11 de 12 | 7 de 8 y 12 de 12 |
| | Muertes por depredación, 1 tipo | 6,1 % [5,3 a 6,8] | 6,4 % [5,9 a 7,0] |
| | Muertes por depredación, 4 tipos | 44,3 % [38,5 a 50,1] | 42,4 % [34,3 a 50,5] |
| 4A | Puntos que añaden cuatro tipos sobre uno | 38,2 [32,4 a 44,1]: **se confirma** | 36,0 [27,9 a 44,1]: **se confirma** |
| 4B | ¿Se queda corta la cifra publicada (31 % y 25 %)? | **Sí**; la de la auditoría (46 %) cabe | **Sí**; la de la auditoría (36 %) cabe |
| 4C | Comidos al día, veces | 12,4 [9,6 a 16,1]; la auditoría decía 15: cabe | 10,6 [7,4 a 15,1]; la auditoría decía 7: **no cabe** |
| 4D | Las demás muertes al día, veces | 1,00 [1,00 a 1,01]: **no cambian** | 1,00 [0,99 a 1,00]: **no cambian** |

**De dónde sale la distancia con lo publicado** (sin veredicto, pedido por la revisión antes de simular). Con la medida antigua, estas simulaciones dan 30,2 % [25,8 a 34,6] y 29,9 % [24,4 a 35,5]: con 150 letras, casi el 31 % publicado; con 300, algo más que el 25 %, que cabe en el intervalo. Dividir totales añade 14,1 puntos [11,8 a 16,5] y 12,5 [9,4 a 15,6]. Con 150 letras, toda la distancia es la forma de medir; con 300, unas tres cuartas partes.

**Sin criterio, para describir.** Con cuatro tipos viven de la luz el 98,9 % y las presas dan de media el 1,4 % de la energía. De las 24 simulaciones con cuatro tipos, ninguna fracasa al arrancar y **una se extingue ya asentada** (150 letras, semilla 208): el tablero está lleno en el año 62,9, quedan 272 organismos en el 64,6, casi todos cazadores (98,5 %), y después ninguno. Las medias son de las que sobreviven, y las que se extinguen pueden ser las de más depredación. *Posterior:* en la 208, la depredación es el 70 % de las muertes entre el año 50 y su última muestra, más que en cualquiera de las 11 que sobreviven con 150 letras (de 33 a 60 %); contándola, la media pasaría de 44,3 a 46,4 % [39,4 a 53,5]. El sesgo va a la baja y es pequeño. Con un tipo y 300 letras, la semilla 204 no llega a arrancar.

**Posterior** (mirado después de ver los datos): en muestras sueltas de la ventana, los cazadores llegan con cuatro tipos al 35 % (150 letras) y al 21 % (300); se guarda una muestra de cada 10. Con semillas nuevas, 150 y 300 letras dan casi lo mismo (44 y 42 %), así que aquí no asoma que haya más depredación con menos sitio. La comparación no tenía criterio.

**Predicciones.** 4A: acertada. 4B: acertado el veredicto; la cifra, con 150 sí (44 %, previsto de 40 a 50) y con 300 no (42 %, previsto de 32 a 40). 4C: con 150 sí (12,4, previsto de 11 a 18) y con 300 no (10,6, previsto de 6 a 9). 4D: acertada. Extinguidas ya asentadas: fallada (1, previstas de 2 a 5).

**Comprobado aparte** (30-12-2026): las medias de la depredación, los comidos y las demás muertes se han rehecho desde los CSV con otro programa corto y coinciden. Con el motor de `main` en `c9b16b7`, los tramos iniciales de tres simulaciones de la tanda (semillas 201, 205 y 205; 8 o 10 años) y una entera (L150, cuatro tipos, semilla 208, hasta que se extingue) dan lo mismo muestra a muestra.

**Límites.** Solo uno y cuatro tipos: las cifras de dos y tres siguen siendo la estimación de la auditoría, y la regla `mejor` no se ha repetido. Una sola tabla de código. Pasar de uno a cuatro tipos añade a la vez ataques posibles y defensas que mantener. 100 años son un plazo.

### Propuesta de redacción (aplicada)

**Aplicada el 31-12-2026, con el visto bueno de Juan Luis de ese día:** 8.26, final del 8.30 y línea del 8.27. Lo que dice «la frase actual» se refiere a la de antes.

**8.26**, en lugar de la frase actual y de su aviso:

> **Cada tipo de ataque añade depredación.** De uno a cuatro tipos, las muertes por depredación pasan del 6 % al 44 % [39 a 50] con 150 letras, y del 6 % al 42 % [34 a 51] con 300. Los comidos por día se multiplican por 12 [10 a 16] y por 11 [7 a 15], y las demás muertes no cambian. Casi todos, el 99 % de media, siguen viviendo de la luz, y las presas dan de media el 1,4 % de la energía. Son medias de las simulaciones que sobreviven (con un tipo, 8 de 8 y 7 de 8; con cuatro, 11 de 12 y 12 de 12), y las que se extinguen pueden ser las de más depredación. Una sola tabla de código, años 50 a 100. Los pasos de dos y tres tipos solo se han medido en las primeras series; con 300 letras, el de tres a cuatro no se distingue. (Las cifras publicadas al principio, 31 % y 25 %, promediaban porcentajes y se quedaban cortas.)

La frase actual dice además que en muestras sueltas los cazadores llegan al 20 %, y al 27 % con tres tipos. Propongo quitarlo; si se quiere conservar, con las semillas nuevas es el 35 % y el 21 % con cuatro tipos (posterior) y con tres no se ha repetido.

**8.30**, sustituir el final («Es un caso entre 22 […]. Un solo caso no da una frecuencia») por: «Van dos casos: uno entre 22 simulaciones y otro entre las 24 de una comprobación con semillas nuevas, los dos con 150 letras y la regla `azar`. Son pocos para dar una frecuencia».

**Todos los sitios donde aparece** (rutas dentro de `experimentos/`):

| Sitio | Qué dice | Propuesta |
|---|---|---|
| `08-cromosoma-circular/EXPERIMENTO.md`, hallazgo 8.26 | La frase y el aviso | La de arriba |
| `HALLAZGOS.md`, 8.26 | Lo mismo | La de arriba; y quitar la excepción del 8.26 en la introducción |
| `08-cromosoma-circular/capacidades/descripcion.html`, «En el grupo Cromosoma circular» (visible en la app) | «del 6 % a cerca del 46 %» y el aviso | «del 6 % a cerca del 44 %», sin aviso |
| `EXPERIMENTO.md`, «Las cuatro preguntas», 2 | Unos 13 ± 1 puntos por tipo con 150 y 10 ± 1 con 300; comidos de 3,4 a 52 y de 4,4 a 33 | Conservar la frase antigua como estimación de cada paso, y añadir: «Con semillas nuevas y totales exactos, de uno a cuatro tipos son 38 y 36 puntos más, y los comidos pasan de 3,7 a 49 y de 4,0 a 47 al día; los pasos intermedios no se han repetido» |
| `EXPERIMENTO.md`, tablas de resultados y «Aviso (26-12-2026)» | 30,9 % y 24,8 % (medida antigua) y estimación 45,8 % y 36,2 % | Dejarlas como historia; junto al aviso, las cifras de aquí |
| `EXPERIMENTO.md`, hallazgo 8.30 y «Extinciones»; `HALLAZGOS.md`, 8.30 | Un caso entre 22 | Sustituir el final por la frase de arriba |
| `EXPERIMENTO.md`, «Las predicciones» (tipos de ataque) | «Más con 150 letras que con 300: solo apunta a ello»; «una de cada cuatro muertes es por depredación» | «Con semillas nuevas no asoma»; «cerca de cuatro de cada diez» |
| `HALLAZGOS.md`, cabecera de «Varios tipos de ataque» | «6 semillas», «las medias son de las 5 y 4 que no se extinguen» | Añadir: «el 8.26 usa las de una comprobación aparte: 8 semillas con un tipo y 12 con cuatro» |
| `../traspaso-experimento-8.md`, «Comparación de 1, 2, 3 y 4 tipos» | «del 6-7 % a cerca del 36-46 % de las muertes, estimado; en revisión» | «del 6 % a cerca del 42-44 % de las muertes, con uno y cuatro tipos» |
| `08-cromosoma-circular/EXPERIMENTO.md`, «Comprobado ya» (tras el «Aviso (26-12-2026)») | Que el cambio está propuesto, sin aplicar | Actualizarlo al aplicar la propuesta |
| `EXPERIMENTO.md` y `HALLAZGOS.md`, 8.27 | «ninguna […] pasa del 32 %»; en la ficha, 23,6 % frente a 14,9 % de convivencia de armas | Ver «Un dato que toca al 8.27», abajo |

**Un dato que toca al 8.27** (posterior). Con cuatro tipos, la convivencia de armas pasa del 32 % en una superviviente (300 letras, semilla 205: 36 %) y en la que se extingue (150 letras, semilla 208: 42,6 %). El «no» del 8.27 se mantiene: ninguna llega a la mitad. La ventaja de 150 sobre 300 letras (24 frente a 15 %) no se repite: 18,7 y 18,5 % de media entre las que sobreviven. Propuesta, si se aplica: añadir al 8.27 «en una comprobación con semillas nuevas, una superviviente llega al 36 %, y 150 y 300 letras dan lo mismo».

## Cambios que propongo en los hallazgos 8.10 a 8.24

**Aprobados por Juan Luis el 28-12-2026 y aplicados**, junto con las correcciones de `correcciones-auditoria` (lo que esa rama decía de más se ha conservado). Las «frases actuales» son las de `main` antes de aplicarlos.

**Al escribir la lista:** la rama `correcciones-auditoria`, entonces sin fusionar, reescribía estos mismos hallazgos, así que con ella las «frases actuales» ya no coincidirían, y les pone avisos «en revisión». Todos piden repetirlo con otras tablas de código, y eso ya está hecho. Algunos dicen algo más, que hay que conservar: en 8.10, que no están separados el sitio y las posiciones donde puede aparecer un código; en 8.13, que la diferencia la sostienen los extremos;
en 8.19, que el criterio de antemano, leído de forma estricta, no se cumple con 75 ni 102 letras; en 8.21, que 100 años pueden ser pocos y que con la tabla de la nota no se distinguen 75, 102 y 150 letras;
en 8.23, que 2 de 6 con 300 letras es poco. El del 8.20 (el control no podía dar otra cosa) queda recogido en la propuesta. Esa rama ya choca hoy con `main` en varios archivos.

| Nº | Frase actual | Propuesta | En qué se apoya |
|---|---|---|---|
| 8.10 | «Las capacidades compiten por el sitio del cromosoma. La suma de los niveles de las cinco va de 15 con 34 letras a 37 con 300» | Añadir: «Con otras dos tablas, de códigos más corrientes, también crece: 15,7 [12,4 a 19,1] y 10,9 [8,6 a 13,2] puntos de 34 a 150 letras. Pero con 34 solo caben dos genes enteros, así que tenía que crecer» | 2A |
| **8.11** | «Con poco sitio, todos renuncian a lo mismo. […] la defensa baja de 12,0 (300 letras) a 1,1 (34), y la reproducción, de 10,0 a 3,5» | «**Con poco sitio se conserva la fotosíntesis, y lo demás que se pierde depende de la tabla de código.** Con 34 letras queda, de la defensa que hay con 150, el 11 % con la tabla de la nota, el 29 % con la 1 y el 74 % con la 2. La reproducción la conservan las 8 poblaciones con la tabla 1; con las otras varía mucho de unas a otras. El 74 % sale de 7 simulaciones, sin una que se extinguió; con ella no se puede decidir. La tabla 2 cambia también lo fácil que es subir de nivel» | 2B; los porcentajes, posteriores |
| 8.12 | «Esa competencia no da formas de vida distintas. […] Los cazadores no pasan del 0,7 %» | «Esa competencia no da formas de vida distintas que duren, salvo excepción. […] Los cazadores son de media el 0,7 % o menos. Con otras dos tablas se mantienen en 1 de 48 simulaciones (de 0 a 11 %): fueron la cuarta parte de la población durante 24 años y desaparecieron» | 2C; la duración, posterior |
| 8.13 | «Hay más tipos con el cromosoma largo que con el corto» | Añadir: «Se repite con otras dos tablas: de 34 a 150 letras, 0,78 [0,27 a 1,30] y 0,99 [0,57 a 1,41] tipos más. La medida cuenta códigos, y en un cromosoma largo aparecen más aunque no sirvan» | 2D |
| 8.19 | «Con 75 letras o más, en 5 o 6 semillas de 6 conviven dos nichos o más: especialistas del tóxico 1 y especialistas del tóxico 2, cada uno en su zona y casi sin la otra resistencia» | «Los especialistas de los dos tóxicos están a la vez, cada uno en su zona, más de la mitad del tiempo en 3 de 6 simulaciones con 75 letras y en 4 de 6 con 150. Con otras dos tablas, de códigos más corrientes, es lo normal: 14 de 16 (62-98 %) y 15 de 16 (70-100 %)» | 1C. No es la medida publicada: «dos nichos o más», que son 5 o 6 de 6, incluye a quien vive solo en la zona sin tóxicos. Esta es más estricta |
| 8.20 | «Lo que la da es que el tablero sea desigual, no que haya más capacidades. Con los mismos tóxicos repartidos por igual hay un solo nicho en las 12 simulaciones» | «**El tablero desigual da especialistas de cada zona.** Con 150 letras y otras dos tablas, cada resistencia es de media 4,45 [3,91 a 5,00] y 3,87 [3,19 a 4,54] niveles más alta donde sirve que donde no. Con los tóxicos por igual, −0,07 [−0,27 a 0,13] y −0,35 [−0,95 a 0,25]: ahí las zonas son idénticas y solo se ve el ruido. Tampoco entonces son todos iguales: conviven varias clases» | 1D. Se quita «no que haya más capacidades»: con las zonas iguales no puede haber especialistas de zona, se tengan las capacidades que se tengan, así que el control no lo prueba |
| **8.21** | «La falta de sitio en el cromosoma no la favorece: es al revés. […] Con 34 letras nadie sale de la zona sin tóxicos» | «**Con más letras hay más nichos, pero no se sabe si es por el sitio.** De 34 a 150 letras, 1,67, 1,60 y 1,95 nichos más con las tablas 0, 1 y 2. Alargar da más sitio y también más ocasiones de encontrar un código. Con la tabla de la nota, con 34 letras nadie sale de la zona sin tóxicos (0 de 6); con códigos más corrientes salen en 6 de 8 (35-97 %) y 5 de 8 (24-91 %), con la fotosíntesis casi entera y poco más que el código de la resistencia» | 1A, 1B; el último detalle, posterior. Los nichos, sin contar a quienes no vivirían en ninguna zona |
| **8.23** | «El cuarto con los dos tóxicos solo se puebla con el cromosoma más largo: en 2 semillas de 6 con 300 letras. Con 150 o menos no pasa del 4 %» | «**El cuarto con los dos tóxicos es el que más cuesta poblar.** Con la tabla de la nota solo pasa con 300 letras, en 2 de 6. Con otras dos, de códigos más corrientes, en 8 de 16 con 150 letras (25-75 %) y en 1 de 16 con 75 (0-30 %)» | 1E. El titular es posterior: ningún criterio preguntaba cuál cuesta más. Con estas tablas y 150 letras, cada zona con un solo tóxico se puebla en las 16 |
| 8.24 | (sin cambios) | Dato posterior, por si se retoma: con estas tablas, todas con ataque, se vacía alguna zona en 9 de las 43 simulaciones con alguna poblada (10-36 %). No hay control sin ataque | — |

El 8.22 y el 8.25 se quedan como están; al 8.22 se le puede añadir lo dicho en 1C sobre quién lleva los dos códigos.

**Los mismos textos, en otros sitios** (líneas de `main` en `e0626a3`; las rutas, dentro de `experimentos/08-cromosoma-circular/` salvo las que empiezan por `experimentos/`). «Tabla 0»: la frase describe bien las series publicadas, y basta añadir que es con la tabla de la nota:

| Hallazgo | Dónde |
|---|---|
| 8.10 | `EXPERIMENTO.md` 725-728 y 847-849; `capacidades/descripcion.html` 26 |
| 8.11 | `EXPERIMENTO.md` 486-487, 729-733 y 850-852; `capacidades/descripcion.html` 19, 27, 30 (texto alternativo, tabla 0) y 82 («todos reparten igual»); `sustancias/descripcion.html` 9 («todos acababan repartiendo el cromosoma igual»); `experimentos/IDEAS.md` 18 |
| 8.12 | `EXPERIMENTO.md` 486-487, 697-698 y 709 (tabla 0), 853-856, 885-888 (respuesta a la pregunta del encargo) y 1337-1339; `capacidades/descripcion.html` 19 y 34; `sustancias/descripcion.html` 9; `experimentos/IDEAS.md` 18 |
| 8.13 | `EXPERIMENTO.md` 680-683 («hay más tipos cuanto más sitio hay»: atribuye al sitio lo que la medida no separa), 857-859, 885-888 y 1337-1339; `capacidades/descripcion.html` 35 y 38 (texto alternativo, tabla 0) |
| 8.19 | `EXPERIMENTO.md` 1620-1623; `sustancias/descripcion.html` 17 y 39; `experimentos/IDEAS.md` 18 («ahí sí conviven especialistas de cada zona, más cuanto más largo es el cromosoma») |
| 8.20 | `EXPERIMENTO.md` 1624-1627, 1646 y 1648-1650; `sustancias/descripcion.html` 18 («Lo que las da es que el tablero sea desigual»), 40 y 68 |
| 8.21 | `EXPERIMENTO.md` 1466-1475 (pilotos de 20 años: «lo que frena es encontrar el código nuevo, no el sitio»; matizar con la hipótesis de 1A), 1600-1604 (vale para la tabla 0), 1628-1629, 1643 (tabla 0), 1648-1650 y 1654-1659; `sustancias/descripcion.html` 18, 41, 44 (texto alternativo, tabla 0), 67 (tabla 0, que es la que carga la app) y **74** («Lo que no se sabe todavía», visible en la app: es la misma pregunta abierta de `HALLAZGOS.md`); `experimentos/IDEAS.md` 18 |
| 8.23 | `EXPERIMENTO.md` 1634-1636 y 1644-1645 (tabla 0); `sustancias/descripcion.html` 48 (texto alternativo, tabla 0) y 49 |
| «Una sola tabla del código», en los límites | `EXPERIMENTO.md` 905-907 y 1667-1668: añadir que estas comprobaciones usan otras dos |
| Todos | `experimentos/HALLAZGOS.md` 189-200, 224-237 y la pregunta abierta de los cromosomas cortos |

En `HALLAZGOS.md`, «Preguntas abiertas», la de por qué los cromosomas cortos no pueblan las zonas con tóxico y su gemela de `sustancias/descripcion.html` 74, tienen ya parte de la respuesta: «Con códigos más corrientes sí las pueblan, en 11 de 16 simulaciones en 100 años. Con la tabla de la nota el código llega a aparecer, pero no prospera. No está separado si lo que falta son ocasiones de encontrarlo, sitio o las dos cosas».

**Artículo «Callejones con puerta trasera»:** nada que cambiar. No usa ninguno de estos hallazgos, y sus mundos llevan otros parámetros.

## Límites

- Dos tablas más, no «cualquier tabla». La 2 cambia dos cosas a la vez.
- Ocho semillas por condición: con 5 u 6 de 8 no se puede afinar una frecuencia. No se añaden más para decidir 1A: seguir hasta que salga algo favorece que salga.
- No se ha separado el sitio de la facilidad de encontrar códigos. Se podría sembrar con el código de las resistencias ya puesto en cromosomas de distinta longitud.
- 1D compara años distintos (50 a 100 y 30 a 60); con los mismos sale igual.
- Son nueve preguntas sin corrección por hacer varias. Pedir lo mismo en dos tablas hace de freno.
- Los 100 años y los 40 de la segunda parte son un plazo, no un final.

## Cómo rehacer las cifras

    node experimentos/comprobaciones-8/analiza.mjs      # los veredictos: resultados/informe.txt
    node experimentos/comprobaciones-8/posterior.mjs    # lo marcado «posterior»: resultados/posterior.txt
    python3 experimentos/comprobaciones-8/verifica.py   # la segunda cuenta de las medidas de cada simulación
    node experimentos/comprobaciones-8/ataques.mjs      # la cuarta comprobación (8.26): resultados/ataques/informe.txt
    node experimentos/comprobaciones-8/analiza.mjs --referencia   # las mismas medidas en las series publicadas (tabla 0)

Las simulaciones se repiten con `lanza.sh` y `lanza-ataques.sh`, que se saltan lo hecho. En `resultados/` están las 112 series y sus informes, y `por-simulacion.csv`, con una fila por simulación.
