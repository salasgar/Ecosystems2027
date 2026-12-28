# Comprobaciones de los hallazgos de los experimentos 1, 2, 3, 4 y 6: plan

Escrito por Claude el 2026-12-26, **antes de lanzar ninguna simulación de estas**, sin revisar por
Juan Luis. Corregido esa misma noche tras una revisión independiente, también **antes de simular** (qué cambió, al
final). Sale de la auditoría de esos hallazgos (`notas/jornada-2026-12-26/auditoria-hallazgos-1-a-6.md`,
en el árbol principal), que encontró frases que dicen más de lo que los datos sostienen y propuso nueve
simulaciones. Aquí se hacen las cinco primeras. No es un experimento nuevo: no hay reglas nuevas ni se
toca el motor, y el resultado será una propuesta de redacción para `HALLAZGOS.md`, no un cambio.

## Reglas comunes

- **Orden única**, por la cola, para las dos tandas (120 minutos de tope cada una, 6 hilos):
  `bash experimentos/comprobaciones-1-a-6/lanza.sh 6 114`. La segunda sigue donde se quedó la primera.
  Cada semilla es un proceso con su archivo. Ninguna simulación empieza si no va a caber antes del
  minuto 114, ni del miércoles 30-12 a las 13:30 (al escribir el plan era el lunes 28 a las 10:45; la cola se retrasó). El informe (`resultados/informe.txt`) se rehace tras cada bloque.
- **Las órdenes exactas** son las de `lanza.sh` (una línea por simulación); abajo, lo que cambia en cada
  una respecto a los parámetros de su experimento. Las herramientas son las que ya existían.
- **Semillas nuevas**: ninguna es de las que dieron el hallazgo.
- **La unidad es la semilla.** Intervalos al 95 % con la t de Student (Welch al comparar series) y, en
  proporciones, el intervalo exacto. Todo lo calcula `analiza.mjs`, escrito y comiteado con este plan.
- **Las series se comparan como muestras independientes**, aunque compartan semillas: en cuanto cambia un
  parámetro el azar diverge y no hay mundos emparejados. Solo van por parejas dos cosas: las dos especies de un mismo
  mundo (comprobación 2) y las dos ramas del experimento 4, que salen del mismo mundo guardado (comprobación 3).
- **Una serie solo da veredicto con todas sus semillas.** Si el tope la corta, se enseñan sus cifras como
  provisionales: las simulaciones que acaban antes no son una muestra al azar. En una pareja de series
  donde una quede a medias no hay veredicto.
- Cinco comprobaciones sin corregir por ser varias: cada una responde a una frase distinta.
- **No se cambia ningún criterio después de ver los datos.** Lo que se mire de más irá marcado como posterior.
- Hay pilotos previos, de coste y de recambio (semillas 901 a 903, de 1 a 10 años). No cuentan. Los que se citan están en
  `pilotos/`.

## 1. Hallazgo 12: ¿ganan los que tienen rumbo por colonizar la tierra que se vacía?

**Texto actual:** «Los que tienen rumbo ganan colonizando esa tierra. Son el 99,5 % y el 98,3 % de los
casquetes polares en verano; los errantes resisten sobre todo cerca del ecuador».

**Qué falta:** la misma competencia sin tierra que se vacíe. Con `inclinacion = 0` no hay estaciones y el
tablero está lleno todo el año. Pero eso cambia dos cosas a la vez: en los pilotos, sin estaciones hay 1,0 muertes
por organismo y año y con ellas 4,3, así que todo iría más despacio y «no pierden» podría ser «aún no ha dado
tiempo». Por eso hay una tercera serie, sin estaciones y con la muerte al azar multiplicada por 4,2
(`mortalidad = 0,0000147`), que da 4,2 y 4,3 muertes por organismo y año en dos pilotos. No iguala de qué se
muere (con estaciones, casi todos de hambre; aquí, casi todos al azar), y **sus huecos también se colonizan**: son
huecos sueltos en vez de una franja entera. Lo que distingue es eso, y no «colonizar» de «no colonizar».

**Series**, parámetros del experimento 2, 64 × 32, 60 años, semillas 11 a 22 en las tres:
`2-con-estaciones`, `2-sin-estaciones` (`inclinacion=0`) y `2-sin-estaciones-recambio`
(`inclinacion=0 mortalidad=0.0000147`).

**Medida:** cambio, entre los años 5 y 60, del logaritmo de la razón errantes / con rumbo (sumando 0,5 a cada
uno). Desde el año 5 porque la siembra ocupa el 30 % del tablero y el primer reparto es también colonizar
tierra vacía. En los datos guardados (semillas 1 a 6) ese cambio es −2,5 con estaciones.

**Premisa:** con estaciones los errantes pierden (intervalo por debajo de 0) y alguna franja baja del 10 %
de ocupación; sin estaciones, ninguna baja del 90 %. Si no se cumple, no concluyente.

**Criterio:**

- **Se confirma** si en las dos series sin estaciones se descarta que pierdan la mitad o más de lo que pierden
  con ellas (intervalo de «cambio sin estaciones − la mitad del cambio con estaciones» por encima de 0). Si aun
  así pierden algo (intervalo del cambio por debajo de 0), se dice «en su mayor parte».
- **Hay que cambiar la frase** si en alguna de las dos pierden y se descarta que sea menos de la mitad que con
  estaciones (los dos intervalos por debajo de 0). Si es en la de recambio igualado: «Los que tienen rumbo ganan también
  llenando huecos sueltos: no hace falta que se vacíe una franja entera».
- **No concluyente** en los demás casos, también si pierden algo y no se sabe si más o menos de la mitad.

**Predicción:** se confirma. Espero cambios cercanos a 0 sin estaciones (entre −0,5 y 0,5) y, con el
recambio igualado, una pérdida pequeña o ninguna. Mi duda mayor es esa serie: en huecos sueltos puede que
avanzar en línea recta también ayude.

## 2. Hallazgo 14: ¿viven menos los que tienen rumbo también cuando están solos?

**Texto actual:** «Colonizar tiene un precio. Los que tienen rumbo viven menos (88 días frente a 115) y
mueren más de inanición (76 % frente a 69 %)».

**Qué falta:** en el experimento 1 los errantes, solos, viven 92 días. Si cada especie sola vive lo mismo, la
diferencia no es un precio que pague la especie por moverse como se mueve: aparece al competir.

**Series**, parámetros del experimento 2, 64 × 32, 30 años, midiendo las muertes de los años 21 a 30, los mismos del hallazgo
(`desplazamiento.mjs`), semillas 11 a 22: `2-vida-juntos`, `2-vida-solo-errantes` (`fraccionConRumbo=0`) y
`2-vida-solo-con-rumbo` (`fraccionConRumbo=1`). Como extra que no decide, `2-vida-juntos-sin-estaciones`.

**Medida:** vida media por semilla, con rumbo − errantes. La inanición se da también, sin decidir.
**Premisa:** juntos, los de rumbo viven menos (intervalo por debajo de 0).

**Criterio:** *se confirma* que es de la especie si solas también viven menos y se descarta que sea menos de la mitad
que juntas; *hay que cambiar la frase* a «…pero cada especie sola vive casi lo mismo: la diferencia aparece cuando
compiten» si se descarta que solas haya la mitad de la diferencia; *no concluyente* si no, o si falla la premisa. Que la
diferencia sea **de dónde vive cada una** es la explicación probable, no algo que esto mida: se escribirá como tal.

**Predicción:** hay que cambiar la frase. Riesgos: que en 64 × 32 no se reproduzca la diferencia de partida (en un piloto,
en el año 3, los de rumbo vivían 80 días y los errantes 76), y que las semillas varíen mucho. Esa dispersión no se
conoce; según la revisión, con una desviación de 8 días el criterio acierta el 95 % de las veces, y con 18, el 35 %.
Además, los errantes van a menos y eso alarga algo su edad media al morir (3 o 4 días de los 27, estima la revisión).

## 3. Hallazgo 4.2: ¿depende el hundimiento del tamaño del tablero?

**Texto actual:** «Con día y noche y luz 3,6, los carnívoros acaban con los herbívoros. Se extinguen en las 40
parejas con carnívoros (hacia el día 710) y en ninguna sin ellos». Y, en las preguntas abiertas, que con luz
uniforme no se hunden. Todo es de 128 × 64.

**El arranque, en proporción.** El experimento repone durante 30 días hasta 10 animales de cada especie, sea cual sea
el tablero. En los datos guardados de 64 × 32 con luz uniforme se hunden 5 parejas de 6, pero los días 40, 40, 40, 50 y 60: con
diez por especie se meten ocho veces más repuestos por casilla que en 128 × 64, y eso basta para explicarlo. Aquí
`minimoArranque` va con las casillas: 40 en 256 × 128 y 3 en 64 × 32 (la proporción exacta es 2,5).

**(a) `4-dia-noche-256x128`:** parámetros del experimento 4, `modoLuz=binaria ganancia=3.6 minimoArranque=40`, 256 × 128,
parejas desde el instante 0 con carnívoros al 1 %, censo cada 10 días, **10 años** (en 128 × 64 la última extinción
fue el día 2 520, año 7), semillas 281 a 292.

- *Se confirma* si el intervalo de las parejas en que se extinguen solo con carnívoros queda por encima del 50 %
  (hacen falta 10 de 12).
- *Hay que cambiar la frase* («…en 128 × 64; en 256 × 128 no se hunden en 10 años») si el intervalo de las
  extinciones con carnívoros queda por debajo del 50 % (2 de 12 o menos).
- *No concluyente* entre medias.

**(b) `4-uniforme-64x32`:** luz uniforme de 2,4 (la base del experimento 4), 64 × 32, `minimoArranque=3`, 25 años, semillas
301 a 324.

- *Hay que añadir* que en 64 × 32 se hunden también con luz uniforme, si el intervalo de «solo con carnívoros»
  queda por encima del 50 % (18 de 24) **y también** sin las parejas con extinciones antes del día 356. Si solo pasa
  contándolas: «se hunden, pero en el arranque».
- *La frase vale también en 64 × 32* (en 25 años) si el de las extinciones con carnívoros queda por debajo del 50 % (6 de 24).
- *No concluyente* entre medias; se da la proporción.

Límite que no se puede quitar: las filas de los polos tienen 5 vecinas en vez de 8, y ahí se muere menos al azar y
se caza menos. Al cambiar el tamaño cambia la parte del tablero que son esas filas (6 % con 32 filas, 3 % con 64 y
1,6 % con 128). Iría en contra de lo que se espera en (b), porque daría más refugio al tablero pequeño.

**Predicción:** (a) se confirma, con 11 o 12 de 12, quizá más tarde que en el tablero de siempre. (b) No lo sé: con el arranque en
proporción espero bastantes menos hundimientos que antes, entre 6 y 16 de 24, y por tanto «no concluyente».

## 4. Hallazgo 6.11: ¿está seleccionado el umbral de parentesco?

**Texto actual:** «El umbral de parentesco no llega a un grado concreto, y parte de la paz es porque no se
quiere. Hay menos organismos que no atacan a nadie que sin selección (29,6 % con luz 4, frente a 39,4 %), y
entre el 30 % y el 75 % de los encuentros acaban sin ataque por parentesco».

**Qué falta:** el «sin selección» es teórico. El control es el mismo gen cuando nadie ataca
(`frecuenciaAtaque=0`): ahí el umbral no sirve para nada, pero lo arrastran igual los linajes que ganan.

**Series**, parámetros del experimento 6 con `parentesco=si`, 64 × 32, `poblacionArranque=125`, 40 años, con luz 10 y
con luz 4, semillas 11 a 22: `6-con-ataque-g10`, `6-sin-ataque-g10`, `6-con-ataque-g4` y `6-sin-ataque-g4`. Si
al final sobra tiempo, seis semillas más en las cuatro (23 a 28): el análisis usa las 18 **solo si acaba la
ampliación entera**; si no, 12. Eso lo decide el reloj, no el resultado.

**Medida principal:** umbral medio de los últimos 10 años, con ataque − sin ataque, media de las dos luces. Cada
luz por separado se da, sin decidir.

**Criterio del umbral:** *se confirma* que los ataques lo bajan si el intervalo queda por debajo de 0; *hay que
cambiar la frase* a «no se distingue de cuando nadie ataca» si incluye el 0 y queda entero por encima de
−3, o a «lo suben» si queda por encima de 0; si no, *no concluyente*. El −3 no es un margen de «da igual»: es la bajada que
estimó la auditoría, y lo que se diría es que esa bajada queda descartada. Si sale no concluyente se propondrá la diferencia
con su intervalo, sin escribir «no hay selección».
**Criterio de la paz:** la medida buena no son los encuentros perdonados, sino las parejas vecinas en que uno
podría comerse al otro. *Se confirma*, para cada luz, si superan el 0,009 % (el máximo sin el gen) en 10
de 12 semillas (14 de 18). Ese máximo es de las seis semillas del experimento original, no de esta tanda, y es el de luz 4; con
luz 10 fue menor, así que ahí es exigente.

**Predicción:** el umbral sale algo más bajo con ataques (−2 o −3), pero con 12 semillas por serie el intervalo
tendrá unos ±2,7. Según la revisión, si el efecto fuera de −3 saldría entre el 48 y el 67 % de las veces con 12 semillas y
entre el 68 y el 84 % con 18; si no hubiera efecto, lo más probable con 12 es «no concluyente». La paz se confirma con luz 4 y
está en el límite con luz 10.

## 5. Hallazgo 19: ¿dónde se detiene la fidelidad?

**Texto actual:** «No se sabe dónde se detiene. A los 200 años sigue subiendo una décima por siglo».

**Serie** `3-fidelidad-desde-arriba`: parámetros del experimento 3 con solo herederos (`fraccionConRumbo=0
fraccionHerederos=1`), 64 × 32, 150 años, semillas 11 a 22, fidelidad inicial de 0,9 a 1. Con la siembra uniforme ya hay datos en este
tablero: entre los años 81-100 y 131-150 aún subía (+0,12 por siglo, de 0,03 a 0,20, según la revisión), en torno a 0,7.

**La mutación sola** llevaría la media a 0,5 desde cualquier sitio, así que bajar desde 0,95 no dice nada de la
selección. Con pasos de 0,03 y unas 4 generaciones al año, la distancia a 0,5 se reduce a la tercera parte cada 60 años: en el año 140
quedaría en 0,54, y en 0,64 si fuera la mitad de rápido. Es una cuenta, no una simulación.

**Medidas:** fidelidad media de los años 131 a 150, su cambio por siglo desde los años 81 a 100, y su reparto por décimas.

**Criterio**, tres respuestas separadas:

- *Nivel:* «baja hasta un valor intermedio» si el intervalo queda por debajo de 0,85; «se queda arriba» si queda por encima
  de 0,9; si no, no concluyente.
- *¿Se detiene?* Sí, si el intervalo del cambio cabe entero entre −0,1 y 0,1 por siglo; no, si queda entero a un lado de 0;
  si no, no concluyente, y no se escribe «se detiene».
- *Frente a la mutación sola:* «la selección la sostiene» si el nivel queda por encima de 0,64; «no queda por encima» si
  queda por debajo de 0,54. Si además la décima más alta tiene más del 16 % de los organismos (lo que dejaría la mutación
  sola en el caso lento), se añade que lo favorecido sigue siendo heredar casi siempre.

La frase nueva solo valdrá para 64 × 32; en el tablero por defecto no se comprueba nada de esto. **No se hace** la serie desde
abajo que proponía la auditoría: costaba 35 minutos y no cabía. Queda sin respuesta si hay un solo punto de llegada.

**Predicción:** baja a 0,70-0,78, por encima de la mutación sola, con la décima más alta como la más llena. No sé si se verá que se detiene.

## 6. Hallazgo 20: ¿baja la fidelidad al principio?

**Texto actual:** «Al principio baja. En los primeros 10 años la fidelidad cae a 0,44 en las seis semillas, y luego
se recupera». Se vio sin buscarlo.

**Serie** `3-bajada-inicial`: la orden 3 de la ficha 03 (solo herederos, 128 × 64), 10 años, semillas 11 a 22.

**Medida:** cambio de la fidelidad media entre los años 0 y 10. **Criterio:** *se confirma* si el intervalo queda por
debajo de 0 (y se dice si la caída puede ser menor de 0,03); *hay que cambiar la frase* si llega a 0 y descarta una
caída de 0,03 o más; si no, *no concluyente*. Que «luego se recupera» no se comprueba: haría falta más plazo.

**Predicción:** se confirma, con una caída de 0,04 a 0,06 en al menos 10 de las 12.

## Orden, coste y lo que queda fuera

Coste medido en pilotos, con la máquina muy cargada (segundos de procesador por año simulado): 64 × 32, 7 con
estaciones y 9 sin ellas o en el experimento 6; 128 × 64, 22; 256 × 128 con día y noche, unos 50 por rama; experimento 4
en 64 × 32, 2,7 por rama. Con 6 hilos:

| Bloque | Qué | Minutos | Acumulado |
|---|---|---|---|
| 1 | Hallazgo 12 | 50 | 50 |
| 2 | Hallazgo 14 | 21 | 71 |
| 3 | 4.2 (a) | 33 | 104 |
| 4 | 4.2 (b) | 9 | 113 |
| 5 | 6.11 | 48 | 161 |
| 6 | Hallazgo 20 | 7 | 168 |
| 7 | Hallazgo 19 | 35 | 203 |
| 8 | Extra: ampliación del 6.11 | 24 | 227 |
| 9 | Extra: vida juntos sin estaciones | 9 | 236 |

Hay 228 minutos útiles entre las dos tandas. Los seis primeros bloques caben con un 25 % de margen (210). El 7 cabe si el coste no
sube más de un 12 %; **con un 25 % más se queda sin veredicto**. Los extras solo correrán si la máquina va más deprisa
que en los pilotos.

Quedan fuera por presupuesto, de las nueve simulaciones de la auditoría, las cuatro últimas (6.3, 6.5, 16 y el experimento 1 con más
semillas), la mitad de la cuarta (la fidelidad desde abajo), los 150 años de la primera (a los 60 ya queda un 7,5 % de errantes con
estaciones) y repetir el 12 y el 14 en 128 × 64: su resultado valdrá para 64 × 32.

## Qué cambió tras la revisión independiente (26-12, antes de simular)

| Hallazgo | Antes | Ahora |
|---|---|---|
| 4.2 | Arranque de 10 por especie en todos los tableros; la serie en proporción, de apoyo y la última | En proporción en las dos series que deciden; en 64 × 32 decide también la cuenta sin el primer año; 25 años en vez de 50. Sin serie de apoyo: el caso de 10 ya está en los datos guardados |
| 14 | Años 11 a 20; «es de dónde vive cada una» | Años 21 a 30; «aparece cuando compiten» |
| 12 | Muerte al azar por 3, que igualaba las muertes totales; «donde nada se vacía» | Por 4,2, que iguala las muertes por organismo; «llenando huecos sueltos». La mitad se exige con intervalo en los dos sentidos |
| 19 | «Se detiene» si el cambio no se distinguía de 0; sin referencia; serie desde abajo | Intervalo dentro de ±0,1 por siglo; comparación con la mutación sola; sin serie desde abajo |
| 6.11 | «No hay selección apreciable» si cabía en ±3 | «Se descarta una bajada de 3» |
| 20 | 15 años | 10, que es lo que usa el análisis |

## Tercera tanda (añadido el 28-12)

Escrito cuando ya habían corrido las dos primeras (192 simulaciones), **sin haber abierto el informe ni leído ningún
veredicto**. La máquina fue muy cargada y no cupieron 24 simulaciones: las de luz 4 de la ampliación del 6.11 (semillas 23 a 28, con y sin
ataque) y las 12 de `2-vida-juntos-sin-estaciones`. `compA-3` las termina: `lanza.sh 6 84`, 90 minutos de tope. Con la
ampliación entera, el 6.11 se analiza con 18 semillas, como estaba dicho. Los criterios de arriba no cambian.

**Se recupera la serie desde abajo del hallazgo 19**, que se había quitado por falta de tiempo: `3-fidelidad-desde-abajo`, igual que la
de arriba pero con fidelidad inicial de 0 a 0,1, semillas 11 a 22, 150 años.

**Criterio** (medida: fidelidad media de los años 131 a 150). El primero ya estaba en la versión `f2887d6`; el segundo es nuevo.

- *¿Se juntan?* «Un solo punto de llegada» si el intervalo de «desde arriba − desde abajo» cabe entre −0,1 y 0,1; «a los 150 años no se
  han juntado» si queda por encima de 0,1; si no, no concluyente.
- *¿Sube por selección?* La mutación sola la acercaría a 0,5 desde abajo sin pasarlo (0,46 en el año 140, o 0,36 si fuera la mitad de
  rápida). «La selección la sube también desde abajo» si el intervalo queda por encima de 0,5; «desde abajo la selección no la sube» si
  queda por debajo de 0,36; si no, no concluyente.

**Predicción:** sube por encima de 0,5, hasta 0,55-0,68, sin alcanzar a la de arriba: lo más probable es que «¿se juntan?» salga no
concluyente. Mi duda es la bajada inicial del hallazgo 20: si con fidelidad baja heredar el rumbo perjudica, podría quedarse abajo.
Coste, con lo medido en las otras dos tandas: 13 minutos el 6.11, 10 la vida y 24 esta serie; unos 47 en total.

**Repaso del análisis (28-12), a ciegas.** `enteras.py` comprueba que las simulaciones están completas y `repaso.py` rehace todas las cuentas de
`analiza.mjs` por otro camino y dice solo si coinciden, sin enseñar cifras. Coinciden todas. No fue ciego del todo: al
contar dónde acaba cada simulación se ve ya en cuáles del 4.2 se quedan sin animales. Eso fue después de fijar todos los criterios,
incluido el de la serie desde abajo. Y se vio una cosa que conviene saber
al leer el hallazgo 12: en la serie de recambio igualado los 12 mundos se quedan con una sola especie antes del año 60 (entre el 17 y el
57), y uno de los 12 con estaciones, en el 57. La herramienta para ahí, y el análisis usa ese último año en lugar del 60, como ya decía el código
antes de simular. El cambio queda entonces limitado por el 0,5 que se suma, así que su tamaño no se puede leer como una velocidad.
