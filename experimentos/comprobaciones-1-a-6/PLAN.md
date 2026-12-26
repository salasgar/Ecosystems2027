# Comprobaciones de los hallazgos de los experimentos 1, 2, 3, 4 y 6: plan

Escrito por Claude el 2026-12-26, **antes de lanzar ninguna simulación de estas**, sin revisar por
Juan Luis. Sale de la auditoría de esos hallazgos (`notas/jornada-2026-12-26/auditoria-hallazgos-1-a-6.md`,
en el árbol principal), que encontró frases que dicen más de lo que los datos sostienen y propuso nueve
simulaciones. Aquí se hacen las cinco primeras. No es un experimento nuevo: no hay reglas nuevas ni se
toca el motor, y el resultado será una propuesta de redacción para `HALLAZGOS.md`, no un cambio.

## Reglas comunes

- **Orden única**, por la cola, para las dos tandas (120 minutos de tope cada una, 6 hilos):
  `bash experimentos/comprobaciones-1-a-6/lanza.sh 6 114`. La segunda sigue donde se quedó la primera.
  Cada semilla es un proceso con su archivo. Ninguna simulación empieza si no va a caber antes del
  minuto 114, ni del lunes 28 a las 10:45. El informe (`resultados/informe.txt`) se rehace tras cada bloque.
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
- Hay pilotos previos, solo de coste (semillas 901 y 902, de 1 a 10 años). No cuentan.

## 1. Hallazgo 12: ¿ganan los que tienen rumbo por colonizar la tierra que se vacía?

**Texto actual:** «Los que tienen rumbo ganan colonizando esa tierra. Son el 99,5 % y el 98,3 % de los
casquetes polares en verano; los errantes resisten sobre todo cerca del ecuador».

**Qué falta:** la misma competencia sin tierra que se vacíe. Con `inclinacion = 0` no hay estaciones y el
tablero está lleno todo el año. Pero eso cambia dos cosas a la vez: en el piloto, sin estaciones muere al
año la tercera parte de organismos (1 969 frente a 6 921 en el tercer año), así que todo iría más despacio
y «no pierden» podría ser «aún no ha dado tiempo». Por eso hay una tercera serie, sin estaciones y con la
muerte al azar multiplicada por tres (`mortalidad = 0,0000105`), que iguala el recambio (6 348 muertes)
con huecos sueltos en vez de tierra vacía.

**Series**, parámetros del experimento 2, 64 × 32, 60 años, semillas 11 a 22 en las tres:
`2-con-estaciones`, `2-sin-estaciones` (`inclinacion=0`) y `2-sin-estaciones-recambio`
(`inclinacion=0 mortalidad=0.0000105`).

**Medida:** cambio, entre los años 5 y 60, del logaritmo de la razón errantes / con rumbo (sumando 0,5 a cada
uno). Desde el año 5 porque la siembra ocupa el 30 % del tablero y el primer reparto es también colonizar
tierra vacía. En los datos guardados (semillas 1 a 6) ese cambio es −2,5 con estaciones.

**Premisa:** con estaciones los errantes pierden (intervalo por debajo de 0) y alguna franja baja del 10 %
de ocupación; sin estaciones, ninguna baja del 90 %. Si no se cumple, no concluyente.

**Criterio:**

- **Se confirma** si en las dos series sin estaciones se descarta que pierdan la mitad o más de lo que pierden
  con ellas (intervalo de «cambio sin estaciones − la mitad del cambio con estaciones» por encima de 0). Si aun
  así pierden algo (intervalo del cambio por debajo de 0), se dice «en su mayor parte».
- **Hay que cambiar la frase** si en alguna de las dos pierden (intervalo por debajo de 0) y al menos la
  mitad que con estaciones. Si es en la de recambio igualado: «Los que tienen rumbo ganan también donde nada
  se vacía; que dominen los polos es consecuencia, no causa».
- **No concluyente** en los demás casos.

**Predicción:** se confirma. Espero cambios cercanos a 0 sin estaciones (entre −0,5 y 0,5) y, con el
recambio igualado, una pérdida pequeña o ninguna. Mi duda mayor es esa serie: en huecos sueltos puede que
avanzar en línea recta también ayude.

## 2. Hallazgo 14: ¿el precio de colonizar es de la especie o del sitio?

**Texto actual:** «Colonizar tiene un precio. Los que tienen rumbo viven menos (88 días frente a 115) y
mueren más de inanición (76 % frente a 69 %)».

**Qué falta:** en el experimento 1 los errantes, solos, viven 92 días. Si cada especie sola vive lo mismo, la
diferencia no la pone la especie sino dónde vive cada una cuando compiten.

**Series**, parámetros del experimento 2, 64 × 32, 20 años, midiendo las muertes de los años 11 a 20
(`desplazamiento.mjs`), semillas 11 a 22: `2-vida-juntos`, `2-vida-solo-errantes` (`fraccionConRumbo=0`),
`2-vida-solo-con-rumbo` (`fraccionConRumbo=1`) y `2-vida-juntos-sin-estaciones` (`inclinacion=0`).

**Medida:** vida media por semilla, con rumbo − errantes. La inanición se da también, sin decidir.
**Premisa:** juntos, los de rumbo viven menos (intervalo por debajo de 0).

**Criterio:** *se confirma* que es de la especie si solas también viven menos y al menos la mitad que juntas;
*hay que cambiar la frase* («…pero solas las dos viven casi lo mismo: la diferencia es de dónde vive cada
una») si se descarta que solas haya la mitad de la diferencia; *no concluyente* si no, o si falla la premisa.

**Predicción:** hay que cambiar la frase. Riesgo: que en 64 × 32 no se reproduzca la diferencia de partida.
No se compara dentro de la misma latitud, que era lo que pedía la auditoría: la herramienta no guarda dónde muere cada uno.

## 3. Hallazgo 4.2: ¿depende el hundimiento del tamaño del tablero?

**Texto actual:** «Con día y noche y luz 3,6, los carnívoros acaban con los herbívoros. Se extinguen en las 40
parejas con carnívoros (hacia el día 710) y en ninguna sin ellos». Y, en las preguntas abiertas, que con luz
uniforme no se hunden. Todo es de 128 × 64.

**(a) `4-dia-noche-256x128`:** parámetros del experimento 4, `modoLuz=binaria ganancia=3.6`, 256 × 128, parejas
desde el instante 0 con carnívoros al 1 %, censo cada 10 días, **10 años** (en 128 × 64 la última extinción
fue el día 2 520, año 7), semillas 281 a 292.

- *Se confirma* si el intervalo de las parejas en que se extinguen solo con carnívoros queda por encima del 50 %
  (hacen falta 10 de 12).
- *Hay que cambiar la frase* («…en 128 × 64; en 256 × 128 no se hunden en 10 años») si el intervalo de las
  extinciones con carnívoros queda por debajo del 50 % (2 de 12 o menos).
- *No concluyente* entre medias.

**(b) `4-uniforme-64x32`:** luz uniforme de 2,4 (la base del experimento 4), 64 × 32, 50 años, semillas 301 a 324.

- *Hay que añadir* que en 64 × 32 se hunden también con luz uniforme, si el intervalo de «solo con carnívoros»
  queda por encima del 50 % (18 de 24).
- *La frase vale también en 64 × 32* si el de las extinciones con carnívoros queda por debajo del 50 % (6 de 24).
- *No concluyente* entre medias; se da la proporción.

En las dos se da también la cuenta sin las parejas con extinciones antes del día 356, que era el control del
experimento. Y hay un estorbo que la auditoría no menciona: el arranque repone hasta 10 animales de cada
especie **sea cual sea el tablero**, así que en 64 × 32 hay cuatro veces más carnívoros por casilla que en
128 × 64. La serie de apoyo `4-uniforme-64x32-arranque3` (`minimoArranque=3`, mismas semillas) lo pone en
proporción; no decide.

Límite que no se puede quitar: las filas de los polos tienen 5 vecinas en vez de 8, y ahí se muere menos al azar y
se caza menos. Al cambiar el tamaño cambia la parte del tablero que son esas filas (6 % con 32 filas, 3 % con 64 y
1,6 % con 128). Iría en contra de lo que se espera en (b), porque daría más refugio al tablero pequeño.

**Predicción:** (a) se confirma, con 11 o 12 de 12, quizá más tarde que en el tablero de siempre; (b) hay que
añadirlo, con unas 18 a 22 de 24, y menos con el arranque en proporción.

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
cambiar la frase* a «no se distingue de un gen sin efecto» si queda entero entre −3 y 3 (el rango es de 0 a
33, y la auditoría estima 3), o a «lo suben» si queda por encima de 0; si no, *no concluyente*.
**Criterio de la paz:** la medida buena no son los encuentros perdonados, sino las parejas vecinas en que uno
podría comerse al otro. *Se confirma* si, con las dos luces, superan el 0,009 % (el máximo sin el gen) en 10
de 12 semillas (14 de 18).

**Predicción:** el umbral sale algo más bajo con ataques (−2 o −3), pero con 12 semillas por serie el intervalo
tendrá unos ±2,7, así que lo más probable es que roce el «no concluyente». La paz se confirma con luz 4 y
está en el límite con luz 10.

## 5. Hallazgo 19: ¿dónde se detiene la fidelidad?

**Texto actual:** «No se sabe dónde se detiene. A los 200 años sigue subiendo una décima por siglo».

**Series**, parámetros del experimento 3 con solo herederos (`fraccionConRumbo=0 fraccionHerederos=1`), 64 × 32, 150
años, semillas 11 a 22: `3-fidelidad-desde-arriba` (fidelidad inicial de 0,9 a 1) y `3-fidelidad-desde-abajo` (de
0 a 0,1). Con la siembra uniforme ya hay datos: en este tablero se para en torno a 0,70 desde el año 100. La
mutación sola llevaría la media a 0,5 desde cualquier sitio, en unos 60 años por cada reducción a la tercera
parte (cuenta aproximada, con 3 o 4 generaciones al año).

**Medida:** fidelidad media de los años 131 a 150, y su reparto por décimas.

**Criterio, desde arriba:** *hay que cambiar la frase* a «en 64 × 32 la media se detiene en un valor intermedio» si
el intervalo queda por debajo de 0,85; a «se queda arriba» si queda por encima de 0,9; si no, *no concluyente*.
Si además en la décima más alta hay más del 10 % de los organismos (intervalo entero), se añade que lo más
frecuente es la fidelidad más alta: la media sería intermedia porque la mutación la aparta de 1, no porque
haya un óptimo intermedio. Y si el cambio entre los años 81-100 y 131-150 se distingue de 0, no se dice «se detiene», sino
«a los 150 años va por… y aún cambia». **Las dos juntas:** *un solo punto de llegada* si la diferencia cabe entre −0,1 y
0,1; *a los 150 años no se han juntado* si supera 0,1; si no, *no concluyente*. En el tablero por defecto,
nada de esto se comprueba.

**Predicción:** desde arriba baja a 0,70-0,78, con la décima más alta como la más llena. Desde abajo sube a
0,5-0,7. Es probable que no quede claro si se juntan.

## 6. Hallazgo 20: ¿baja la fidelidad al principio?

**Texto actual:** «Al principio baja. En los primeros 10 años la fidelidad cae a 0,44 en las seis semillas, y luego
se recupera». Se vio sin buscarlo.

**Serie** `3-bajada-inicial`: la orden 3 de la ficha 03 (solo herederos, 128 × 64), 15 años, semillas 11 a 22.

**Medida:** cambio de la fidelidad media entre los años 0 y 10. **Criterio:** *se confirma* si el intervalo queda por
debajo de 0 (y se dice si la caída puede ser menor de 0,03); *hay que cambiar la frase* si llega a 0 y descarta una
caída de 0,03 o más; si no, *no concluyente*. Que «luego se recupera» no se comprueba: haría falta más plazo.

**Predicción:** se confirma, con una caída de 0,04 a 0,06 en al menos 10 de las 12.

## Orden, coste y lo que queda fuera

Orden de más a menos necesario: 1, 2, 3 (a y b), 4, 5 desde arriba, 6, 5 desde abajo, la ampliación del 4 y la serie
de apoyo del 3. El 6 va antes que la segunda mitad del 5 porque cuesta la tercera parte.

Coste medido en pilotos, con la máquina muy cargada (segundos de procesador por año simulado): 64 × 32, 7 con
estaciones y 9 sin ellas o en el experimento 6; 256 × 128 con día y noche, unos 50 por rama; experimento 4 en 64 × 32,
2,7 por rama. Con 6 hilos, en minutos: bloque 1, 50; 2, 20; 3a, 35; 3b, 18; 4, 48; 5 desde arriba, 35; 6, 11; 5
desde abajo, 35. Suman 252 con esas cifras, que son pesimistas, y hay 228 útiles entre las dos tandas. **Es
fácil que «desde abajo» quede a medias y que la ampliación del 4 y la serie de apoyo no lleguen a correr.**

De las nueve simulaciones de la auditoría quedan fuera las cuatro últimas, por presupuesto: el ataque con mucha
luz (6.3), la población con luz 2,4 (6.5), más semillas de la victoria de los herederos (16) y el experimento 1 con
más semillas (4, 5 y 6). Y, de la primera, los 150 años: bastan 60, porque con estaciones a los 60 ya queda
un 7,5 % de errantes. Tampoco se repite en 128 × 64, que costaría unos 50 minutos: el resultado valdrá para 64 × 32.
