# Auditoría de las herramientas de medida (26-12-2026)

Revisión de solo lectura de `main` en 4a5b014. Rutas relativas a la raíz del repositorio.

## Resumen

1. No he encontrado ningún error de herramienta que dé la vuelta al veredicto de un hallazgo numerado. Sí hay cifras y frases que corregir antes de un artículo.
2. **8.12 dice algo que no se midió**: «el 99,9 % vive de la luz» es «el 99,9 % tiene el código de la fotosíntesis».
3. **La depredación del experimento 8 está subestimada, a menudo 2 o 3 veces,** en las simulaciones «en paz»: se promedian cocientes por muestra en vez de dividir totales (8.12, 8.16, 8.17).
4. **La semilla extinguida de 102 letras desaparece sin aviso**: las medias de esa longitud son de 5 semillas, no de 6.
5. **Artículo «callejones»**: «vive de la luz» se decide con el umbral del ecuador en mundos donde la luz cae con la latitud. En tableros pequeños afecta al 1-3 % de las plantas, pero puede ser tan grande como el grupo de los cazadores cuando son pocos.
6. «Nicho» cuenta como un nicho más a los organismos que no viven de nada. Los niveles por zona no pesan por organismos. Cambia cifras de 8.19-8.22, no veredictos.
7. El detector de ciclos del experimento 6 funciona con periodos cortos, pero no ve ciclos de ~3 000 días con ruido ni con deriva. 6.1 hay que decirlo con ese límite.
8. `capacidades.mjs` divide por n al calcular errores típicos: un 9 % cortos con 6 semillas (6.2, 6.3, 6.7).
9. **Ninguna herramienta tiene tests.** Los de `tests/` prueban el motor, no las medidas.
10. Bien: hilos y semillas (salidas idénticas con 1 y 3 hilos en 8 herramientas), muestreo en el año, emparejamiento y pruebas del experimento 4, lectura de CSV.

**Cómo leerlo.** «Comprobado» = con un script o con los datos guardados, o leyendo, según se indica. «Sospecha» = no medido. Los scripts están en `/private/tmp/claude-501/s/779390949202/scratchpad/auditoria-herramientas/` (carpeta temporal: se puede borrar sola).

---

## Problemas, por gravedad

### 1. 8.12: «vive de la luz» es en realidad «tiene el código de la fotosíntesis»

- **Dónde:** `experimentos/HALLAZGOS.md` 195; la cifra sale de la ficha 08 (l. 698-699). La definición buena está en `herramientas/cromosoma-capacidades.mjs` 164-177 (`cubre`).
- **Qué ocurre:** el 99,9 % es la parte con el código, con cualquier nivel. Quien lo tiene con nivel bajo no cubre sus gastos.
- **Comprobado** con las tablas guardadas. Cubren gastos con la luz (plantas + mixtos) del 99,0 al 99,8 % de media según la longitud, y el 97,4 % en 68 letras, semilla 2. Además, donde se comen entre sí, el 16-19 % de la energía sale de presas (51 letras s1: 19,4 %; 68 letras s2: 16 %).
- **Efecto:** infla la cifra. El veredicto (no aparece una forma cazadora estable) se mantiene.
- **Arreglo:** «alrededor del 99 % cubre sus gastos con la luz», y añadir lo de la energía de presas. La herramienta debería escribir también la clase que falta: ni cubre gastos ni ataca (0,0-0,4 %).

### 2. Muertes por depredación y energía de presas: media de cocientes, no cociente de totales

- **Dónde:** `herramientas/cromosoma-capacidades.mjs` 424-428 y 491-494.
- **Qué ocurre:** se calcula el porcentaje de cada muestra y luego se promedia. Un periodo con pocas muertes pesa como uno con una matanza. Como la depredación va a rachas, sale corta.
- **Comprobado** con `pesos.mjs` sobre los CSV guardados, años 20-40. Muertes totales = nacimientos − variación de N. Por semilla, publicado → con totales, en %:

| Letras | s1 | s2 | s3 | s4 | s5 | s6 |
|---|---|---|---|---|---|---|
| 34 | 1→1 | 6→17 | 4→4 | 4→5 | 3→5 | 1→1 |
| 51 | 91→97 | 11→24 | 5→20 | 1→2 | 1→1 | 13→17 |
| 68 | 10→22 | 93→96 | 30→57 | 1→1 | 4→14 | 10→21 |
| 150 | 1→2 | 9→18 | 2→3 | 4→6 | 2→2 | 11→31 |
| 300 | 6→18 | 2→2 | 2→2 | 3→3 | 2→2 | 10→18 |

  Con 102 letras no cambia. Con el combate al azar tampoco, salvo 51 letras s6 (33→80).
- **Efecto:** desinfla la depredación en 8.12, 8.16 y 8.17. Los dos estados siguen viéndose, pero menos separados: 68 letras s3 pasa al 57 % y azar-51 s6 al 80 %. El recuento de 8.16 (3 de 36 y 11 de 12) usa otro criterio, más de diez años seguidos, y no lo he rehecho; la horquilla «del 87 % al 98 %» sí sube un poco.
- `capacidades.mjs` y `longitud-cromosoma.mjs` sí usan totales: la misma etiqueta mide cosas distintas según la herramienta, y no se deben comparar.
- **Arreglo:** acumular muertes y energías y dividir al final. Se puede rehacer con los CSV, sin simular.

### 3. Semillas extinguidas que desaparecen de las medias

- **Dónde:** `cromosoma-capacidades.mjs` 95-105 (`media` y `errorTipico` descartan NaN) y `resumenDe`, que descarta N = 0. También `longitud-cromosoma.mjs` 153-154.
- **Comprobado:** con 102 letras, la semilla 2 se extinguió el día 1126. Las medias y los ± de esa longitud son de 5 semillas; la ficha solo lo dice en una fila (l. 663) y HALLAZGOS habla de 6.
- **Efecto:** sesgo de supervivencia hacia la paz, porque la perdida fue justo la que se pasó a la depredación. Toca las cifras de 102 letras de 8.10-8.13 y 8.15; no cambia las tendencias con la longitud.
- **Bien resuelto en otras:** `comparar-longitud.mjs` escribe «vivas x de n» y `capacidades.mjs` avisa.
- **Arreglo:** escribir n junto a cada media.

### 4. Artículo «callejones»: umbral del ecuador en mundos con luz por latitud

- **Dónde:** `herramientas/analizar-genealogia.mjs` 42 y 48-61, y `genealogia-cromosoma.mjs` 45-49. Ambas usan `nivelViable` (`js/motor/cromosoma.js`, ~424), que supone luz uniforme.
- **Qué ocurre:** los mundos 02:23, 02:57, 03:32 y 04:32 usan `modoLuz = elevacion`. **Comprobado** con `latviable.mjs`: nivel de fotosíntesis que hace falta de media anual.

| Mundo | Umbral usado | Ecuador | 45° | 60° | 70° | 80° |
|---|---|---|---|---|---|---|
| 03:32 | 1,13 | 1,14 | 1,59 | 2,20 | 3,13 | 5,44 |
| 02:23 | 4,04 | 4,06 | 5,65 | 7,85 | 10,90 | 19,75 (imposible: el máximo es 14) |

- **Tamaño, comprobado solo en pequeño** con `clase-lat.mjs`: tableros de 66 × 58 (02:57, 3 semillas) y 66 × 34 (02:23, 2 semillas), 5 años. Pasado el arranque, el 1-3 % de las «plantas» no cubre gastos en su fila. Casi ninguna ataca, pero cuando hay cazadores las que sí atacan son tantas como ellos: 02:23 s1, año 4,5, 12 cazadores contados y 13 «plantas» con ataque bajo su umbral; año 5, 0 y 13; 02:57 s1, año 5, 7 y 10; 02:57 s3, año 5, 5 y 5.
- **Sospecha:** en los mundos reales, con muchos cazadores, el efecto relativo será menor. No se puede saber: las genealogías no están guardadas.
- **Efecto:** ningún hallazgo numerado. En el artículo cuenta cazadores de menos y plantas de más, y puede tomar por «vuelta a la luz» un cambio que en esa latitud no da para vivir. Eso toca sobre todo las medidas 5(a) y 5(b), y H2 y H3.
- **Arreglo:** umbral por fila. `analizar-genealogia.mjs` ya calcula la luz de cada fila (94-104). Repetir al menos una semilla de 02:57 y otra de 02:23 antes de publicar.
- En el experimento 8 la luz es uniforme y el umbral vale.

### 5. Detector de ciclos: qué puede ver y qué no

- **Dónde:** `herramientas/capacidades.mjs` 256-314.
- **Qué ocurre:** mira solo el ataque medio y N, exige una desviación de al menos 1 unidad de ataque y toma el primer máximo de la autocorrelación.
- **Comprobado** con series sintéticas de amplitud 2, 20 réplicas (`ciclos.mjs`, con el código copiado literalmente): 20/20 con periodos de 60-400 días y 19-20/20 con 1 000. **0/20** con 3 000 días y ruido 0,3, y 0/20 con 1 000 días más una deriva de 10. Sin falsos positivos con ruido correlacionado (0/20).
- **Comprobado** con otro método (periodograma) en 10 series guardadas (`ciclos-reales.mjs`): ningún pico destacable. El mayor, ~812 días y 15 % de la varianza, en `proporcionales-freno-g4` s5.
- **Efecto:** 6.1 se sostiene, pero debe decir «ningún ciclo de más de ~1,4 unidades de amplitud, ni descartados los de varios años». Casi ninguna de las 130 series está guardada, así que no se puede rehacer entero.
- **Arreglo:** quitar la tendencia antes de buscar, y guardar las series.

### 6. «Nicho» incluye a los que no viven en ningún sitio

- **Dónde:** `cromosoma-capacidades.mjs` 191-192 y 225-229.
- **Comprobado** con `nichos.mjs` (el CSV trae 1 de cada 20 muestras). Quitando «ninguna», el número efectivo casi no cambia con zonas: 75 letras 2,30→2,25; 150: 2,69→2,67; 300: 3,42→3,42. En los controles uniformes explica **toda** la diferencia con 1: 1,04→1,00 y 1,03→1,00.
- **Efecto:** 8.20 sale reforzado; 8.19 y 8.21, igual.
- **Arreglo:** excluir «ninguna» y dar su porcentaje aparte.

### 7. Niveles por zona sin peso por organismos

- **Dónde:** `cromosoma-capacidades.mjs` 485-488.
- **Qué ocurre:** una muestra con un solo organismo en la zona pesa como una con la zona llena.
- **Comprobado** con `pesos.mjs`. Diferencia de resistencia entre zonas, publicada → ponderada: resistencia 1, 1,17→1,49 (102 letras) y 3,27→3,67 (150); resistencia 2, 2,49→3,49 (75) y 4,88→5,54 (150). Los controles uniformes siguen cerca de 0 (como mucho −0,21).
- **Efecto:** desinfla la especialización de 8.19-8.22. No cambia veredictos.
- **Arreglo:** ponderar por organismos.

### 8. Error típico dividido por n

- **Dónde:** `capacidades.mjs` 118-122, usado en 486 y 503.
- **Comprobado leyendo.** Con 6 semillas, los ± salen un 9 % cortos (√(6/5)). Ya lo vio la auditoría de 1-6. Toca 6.2, 6.3 y 6.7. Las demás herramientas usan n − 1.
- **Arreglo:** dividir por n − 1.

### 9. Distancia genética «entre / dentro»: la referencia no es 1

- **Dónde:** `cromosoma-capacidades.mjs` 247-255.
- **Comprobado** en las tablas: el control uniforme ya da 1,12-1,14, por pura distancia en el tablero. Además «dentro» pesa por organismo y «entre» por zona.
- **Efecto:** solo hay estructura por zonas si se supera el control. El informe no lo dice.
- **Arreglo:** dar siempre al lado el valor del control.

### 10. Ninguna herramienta tiene tests

- **Comprobado:** `grep herramientas tests/*.js` no da nada. Las funciones de medida no se exportan, así que no se pueden probar sin copiarlas.
- **Efecto:** nada concreto, pero los problemas 2, 3, 6 y 8 los habría cazado un test con datos inventados.
- **Arreglo mínimo:** sacar a un módulo la media, el error típico, los cocientes, las clases, el nicho y el detector de ciclos, y probarlos con casos de respuesta conocida.

### 11. Menores

Comprobados leyendo, salvo indicación. Ninguno toca un hallazgo numerado, salvo donde se dice.

- **Redondeo de niveles a décimas** (`genealogia-cromosoma.mjs` 67): comprobado con `redondeo.mjs` que clasifica mal 1 o 2 de los 383 niveles posibles en cada mundo (p. ej. 1,1406 con umbral 1,131; 4,0469 con 4,040). Efecto en el artículo sin medir, previsiblemente mínimo. Arreglo: guardar ×100 en `Uint16`.
- **Genealogía con longitud variable:** `genealogia-cromosoma.mjs` 72 supone longitud fija y no avisa si `mutacionLongitud` > 0. Los mundos usados la tienen a 0. Solo lee un tipo de ataque, y el mundo 04:32 tiene tres.
- **Linajes sin antepasado:** en `analizar-genealogia.mjs` 169, los sembrados en una misma muestra se juntan en un solo linaje. Deforma el recuento durante el arranque.
- **`latitud.mjs` 127-138:** pierde el último periodo si la población se extingue a mitad de década. Con `diaInicial` ≠ 0 correría las estaciones, igual que `especies.mjs` 96. En las fichas siempre es 0.
- **`cadena.mjs` 154 y 168-169:** si falla un hilo, la tabla sale sin esa semilla (termina con código 1).
- **`comparar-longitud.mjs` 100:** el título dice siempre «años 20 a 40».
- **`estadisticas.js`:** las medianas de velocidad y capacidad salen de un histograma de 44 intervalos, de ~18 % de ancho. No dar más precisión que esa.
- **Extinción** contada desde el día 0 en unas herramientas y desde el 1 en otras.
- **«Letras útiles»** cuenta 17 por capacidad aunque el nivel sea parcial. Es la definición de «de más» en 19.4 y conviene decirlo.
- **8.7 y 8.8:** los porcentajes por letra son sobre quienes tienen el código, no sobre todos.
- **`cromosoma.mjs`:** las medianas del resumen son solo de semillas encendidas (8.2 con luz 2,1; ya señalado en la auditoría del 8).

---

## Comprobado y bien

- **Hilos y semillas:** ejecutadas con 1 y con 3 hilos en tableros de 32 × 16 (2-3 semillas, 1-2 años), dan archivos idénticos byte a byte `capacidades`, `cromosoma-capacidades`, `longitud-cromosoma`, `cromosoma`, `especies`, `desplazamiento`, `cadena` y `barrido` (en este último, quitando la última columna del CSV, `segundos`, que es el tiempo de cálculo). No prueba los casos con un hilo que falla.
- **Momento del muestreo:** `especies.mjs` guarda solo al acabar el año. No sesga: la fidelidad por cuartos del año es 0,695 / 0,685 / 0,687 / 0,696 con estaciones y 0,411 en los cuatro sin ellas (`cuartos.mjs`).
- **Submuestreos:** las parejas para la distancia genética se sortean entre todos. No hay «los primeros N».
- **Medidas que usan generador propio:** no alteran la simulación.
- **`desplazamiento.mjs`:** ventana de muertes, exclusión de fundadores y el 61 % que no sale de su casilla. Ese 61 % es «no sale nunca», cota inferior de «muere donde nació».
- **Experimento 4** (`cadena.mjs` y los `analiza.mjs`): columnas por nombre, parejas incompletas fuera y avisadas, misma ventana en las dos ramas, binomial exacta y Holm correctos.
- **`duracion-cazadores.mjs`:** tres brazos desde el mismo estado y misma censura; `mundoDeEstado` copia los arrays, así que los brazos no se pisan.
- **Errores típicos** con n − 1 y n = semillas en `cromosoma-capacidades`, `longitud-cromosoma` y `comparar-longitud`: no toman muestras correlacionadas como independientes.
- **`cromosoma-al-azar.mjs`** (enumeración exacta), `primerNacido` de `cromosoma.mjs`, y `vuelta()` de `analizar-genealogia.mjs`, que usa las mismas frecuencias de mutación que el motor.
- **Luz calculada en `analizar-genealogia.mjs`:** 0,999-1,01 veces la del motor.
- **`SerieDiezmada`**, contabilidad diaria y extinciones de `estadisticas.js`.
- **Archivos parciales:** `series-longitud.sh` y `lanza.sh` renombran al terminar. El CSV de fidelidad no tiene filas repetidas (9 612).

## Cobertura

**Leídas enteras:** en `herramientas/`, `especies`, `argumentos`, `desplazamiento`, `latitud`, `resumen-latitud`, `cromosoma`, `cromosoma-al-azar`, `cromosoma-capacidades`, `capacidades`, `capacidad-necesaria`, `cadena`, `calibrar`, `barrido`, `duracion-cazadores`, `muertes-y-cria`, `linajes`, `genealogia-cromosoma`, `analizar-genealogia`, `longitud-cromosoma`, `comparar-longitud` y `series-longitud.sh`; `js/motor/estadisticas.js`; los `analiza.mjs` de los experimentos 3 y 4, `fidelidad-por-latitud.mjs` y el simulador de `juguete/fidelidad`.

De ellas, `latitud`, `resumen-latitud`, `linajes`, `barrido`, `calibrar`, `capacidad-necesaria` y `muertes-y-cria` no sostienen ningún hallazgo numerado.

**Sin cubrir:**

- `graficas-cromosoma`, `graficas-cromosoma-capacidades`, `graficas-cromosoma-sustancias` y los `figuras.mjs` y `generar.mjs` del artículo: solo una búsqueda de cálculos. `graficas-cromosoma-capacidades.mjs` 127 vuelve a promediar por semilla las filas del CSV con `organismos > 0`, así que hereda el problema 3 y, si dibuja la depredación, el 2.
- `graficas-descripciones`, `capturas`, `rendimiento`, `servir.py`.
- `experimentos/04-depredadores/juguete/juguete-herbivoros.mjs` y los scripts de `calibracion-robustez` y `calibracion-arranque`.
- Las herramientas que solo están en otras ramas (experimentos 16, 17, 18 y 20-28), incluida `armas.mjs`.
- No he repetido ninguna simulación publicada.
