# Genes por latitud, inclinación del eje y genes testigo de pago

Simulaciones del 8 y el 9 de diciembre de 2026 para tres preguntas:

1. ¿Cómo cambian los genes con la latitud?
2. Si el eje está menos inclinado, ¿cuánta superficie deja de vaciarse en invierno?
3. ¿Qué cambia cuando los genes testigo pagan lo mismo que su gen?

Todas son de 60 años, con el tablero y los parámetros por defecto salvo lo que diga el
nombre del archivo. La población se mira en los dos solsticios y los dos equinoccios de
cada año, agrupada en 16 bandas de 5,625° de |latitud| (norte y sur juntos).

**Con qué motor se hicieron.** Con el de la rama `testigos-con-coste` del 2026-12-09, anterior
a las especies, al rumbo y a los experimentos 4 y 6. Al fusionar esa rama con `main`
(2026-12-24), los testigos de más pasaron a ser opcionales: el «modelo nuevo» de abajo es
ahora `testigos = cinco`, que además añade el testigo de la fidelidad y sortea los testigos en
otro orden. Por eso estas simulaciones no se repiten número a número con el motor actual; las
del «modelo anterior» deberían repetirse con `testigos = uno` (por defecto), pero no se ha
comprobado. Las herramientas `latitud.mjs` y `resumen-latitud.mjs` siguen leyéndolas.

## Archivos

| Archivo | Qué es |
|---|---|
| `un-testigo-gratis_incl-23.44_semilla-1.json`, `-2`, `-3` | Modelo anterior, eje a 23,44°, tres semillas. |
| `un-testigo-gratis_incl-15_semilla-1.json`, `incl-10`, `incl-5` | Modelo anterior con el eje a 15°, 10° y 5°. Una semilla. |
| `testigos-de-pago_incl-23.44_semilla-1.json`, `incl-10` | Modelo nuevo, con los cuatro testigos pagando. Una semilla. |
| `testigos-gratis_incl-23.44_semilla-1.json`, `incl-10` | Modelo nuevo, con los cuatro testigos gratis (`costeTestigos=no`). Una semilla. |
| `*.log` | El seguimiento de cada simulación: población al acabar cada año. |
| `resumen_un-testigo-gratis.txt`, `resumen_testigos-gratis.txt`, `resumen_testigos-de-pago.txt` | Tablas por latitud de los años 51 a 60 y evolución de las medianas. |
| `resumen.csv` | Lo mismo para hoja de cálculo: una fila por simulación, periodo y banda. |
| `capacidad-necesaria.txt` | Cuenta sin simulación: capacidad que hace falta para pasar el año en cada latitud. |

«Modelo anterior» es el del commit `fc3ee28`: un solo gen testigo, el de la velocidad, que
no costaba nada. «Modelo nuevo» es el de la rama `testigos-con-coste`: un testigo por gen,
y cada uno paga lo que paga su gen (parámetro `costeTestigos = si`) o nada (`no`).

Cada `.json` lleva la semilla, los parámetros cambiados, y por periodo de 10 años y banda:
los cuartiles de cada gen y de cada testigo, el percentil 2 de la capacidad, la mediana de
la capacidad en cada hemisferio, la fracción de inmóviles y la ocupación en cada estación
local. Los del modelo nuevo llevan además la contabilidad de energía de toda la simulación.

## Cómo repetirlas

Modelo nuevo, desde la raíz del repositorio:

```
node herramientas/latitud.mjs --salida resultados/latitud/testigos-de-pago_incl-23.44_semilla-1.json --semilla 1 --anios 60
node herramientas/latitud.mjs --salida resultados/latitud/testigos-de-pago_incl-10_semilla-1.json --semilla 1 --anios 60 inclinacion=10
node herramientas/latitud.mjs --salida resultados/latitud/testigos-gratis_incl-23.44_semilla-1.json --semilla 1 --anios 60 costeTestigos=no
node herramientas/latitud.mjs --salida resultados/latitud/testigos-gratis_incl-10_semilla-1.json --semilla 1 --anios 60 costeTestigos=no inclinacion=10
```

Modelo anterior: `herramientas/latitud.mjs` funciona tal cual con el código de entonces.

```
git worktree add /tmp/motor-anterior fc3ee28
cp herramientas/latitud.mjs /tmp/motor-anterior/herramientas/
cd /tmp/motor-anterior
node herramientas/latitud.mjs --salida un-testigo-gratis_incl-23.44_semilla-1.json --semilla 1 --anios 60
node herramientas/latitud.mjs --salida un-testigo-gratis_incl-10_semilla-1.json --semilla 1 --anios 60 inclinacion=10
```

Y las tablas:

```
node herramientas/resumen-latitud.mjs resultados/latitud/testigos-de-pago_*.json
node herramientas/resumen-latitud.mjs --csv resultados/latitud/*.json > resultados/latitud/resumen.csv
node herramientas/capacidad-necesaria.mjs --inclinaciones 23.44,15,10,5
```

Cada simulación de 60 años tardó entre 30 y 80 minutos, con la máquina ocupada en otras
cosas. Con ella libre, unos 15 segundos por año.

**Comprobado:** con las órdenes de arriba, los primeros años salen con la misma población,
organismo a organismo, que la apuntada en los `.log` (dos años de las dos simulaciones del
modelo nuevo y de dos del anterior, y un año de una tercera). No se han repetido los 60 años.

**Los archivos del modelo anterior no se pueden repetir con el modelo nuevo**, ni con
`costeTestigos=no`: al nacer se sortean ahora más mutaciones y la secuencia de azar ya no
es la misma. En promedio sí sale lo mismo: es lo que miden las simulaciones con los cuatro
testigos gratis (más abajo).

## Lo medido

Años 51 a 60. La ocupación en invierno es la fracción de casillas ocupadas en el solsticio
de invierno de cada hemisferio.

**Inclinación del eje, modelo anterior** (una semilla por inclinación; tres a 23,44°):

| Eje | Llena en invierno hasta | Vacía en invierno desde | Capacidad máxima (mediana de banda) |
|---|---|---|---|
| 23,44° | 39° | 51° (56° en una de las tres semillas) | 1 009 a 1 168, a 39–45° |
| 15° | 51° | 62° | 899, a 51–56° |
| 10° | 62° | 73° | 855, a 62–68° |
| 5° | 73° | 84° | 797, a 73–79° |

«Llena» es ocupación de 0,95 o más; «vacía», de 0,01 o menos. Entre las dos hay una o dos
bandas a medias.

**Testigos gratis frente a testigos de pago.** Entre barras, las tres semillas del modelo
anterior; lo demás es de una semilla.

| | Un testigo gratis (modelo anterior) | Cuatro testigos gratis | Cuatro testigos de pago |
|---|---|---|---|
| Eje a 23,44°: ocupación en invierno a 39–45° | 0,74 / 0,81 / 0,82 | 0,80 | 0,33 |
| Eje a 23,44°: ocupación en invierno a 45–51° | 0,11 / 0,21 / 0,25 | 0,19 | 0,01 |
| Eje a 23,44°: capacidad máxima | 1 009 / 1 122 / 1 168 | 1 111 | 820 |
| Eje a 23,44°: velocidad en el polo (84–90°) | 0,147 / 0,137 / 0,135 | 0,142 | 0,137 |
| Eje a 10°: ocupación en invierno a 62–68° | 0,69 | 0,79 | 0,36 |
| Eje a 10°: ocupación en invierno a 68–73° | 0,08 | 0,11 | 0,01 |
| Eje a 10°: capacidad máxima | 855 | 972 | 706 |

Con el eje a 23,44°, el modelo nuevo con los cuatro testigos gratis cae dentro de lo que
dan las tres semillas del modelo anterior. Con testigos de pago queda muy fuera. O sea:
lo que encoge la zona habitada en invierno y rebaja la capacidad es que los testigos
paguen, no que haya cuatro en vez de uno.

Con el eje a 10° va en el mismo sentido, pero ahí hay una sola semilla de cada variante y
las dos gratis difieren entre sí (0,69 y 0,79; 855 y 972) sin que se sepa cuánto de eso es
azar.

Los testigos de pago se llevan el 5,5 % de la energía almacenada con el eje a 23,44° y el
4,7 % a 10°. El movimiento se lleva el 8,4 % y el 4,3 % con testigos de pago, y el 10,6 % y
el 6,1 % con testigos gratis.

**Los testigos gratis no se quedan quietos.** Sin coste solo los mueve la deriva, y en 60
años se nota: la mediana del testigo de la capacidad empezó hacia 500 y acaba entre 312 y
488 según la banda con el eje a 23,44°, y entre 504 y 963 con el eje a 10°. El de pago acaba
entre 120 y 191 en las dos. Un gen que se separe de su testigo gratis menos que eso no
demuestra nada.

**Cada gen frente a su testigo de pago** (eje a 23,44°, medianas):

| Latitud | Velocidad | Su testigo | Capacidad | Su testigo | Umbral | Su testigo | Reserva | Su testigo |
|---|---|---|---|---|---|---|---|---|
| 0–6° | 0,050 | 0,049 | 568 | 140 | 108 | 133 | 84,2 | 75,5 |
| 34–39° | 0,003 | 0,021 | 820 | 140 | 233 | 115 | 69,4 | 55,8 |
| 84–90° | 0,137 | 0,053 | 592 | 129 | 148 | 114 | 68,2 | 58,2 |

El testigo del umbral no paga nada, porque el umbral tampoco tiene coste propio.

## Lo que hay que tener en cuenta

- Casi todo es de **una sola semilla**. Solo el modelo anterior a 23,44° tiene tres, y entre
  ellas la ocupación de las bandas del borde varía bastante (de 0,11 a 0,25 a 45–51°).
- Con testigos de pago solo hay una semilla por inclinación. La diferencia con los gratis a
  23,44° es mucho mayor que lo que varían las tres semillas del modelo anterior, pero no se
  sabe cuánto varía el propio modelo de pago de una semilla a otra.
- Las bandas juntan los dos hemisferios. La mediana de la capacidad por hemisferio está en
  los `.json` (`capN`, `capS`) y en el CSV.
- En las bandas que se vacían en invierno, las medianas son de los que estaban allí en las
  otras estaciones.
