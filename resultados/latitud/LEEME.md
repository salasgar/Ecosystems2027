# Genes por latitud, inclinación del eje y genes testigo de pago

Simulaciones del 8 de diciembre de 2026 para tres preguntas:

1. ¿Cómo cambian los genes con la latitud?
2. Si el eje está menos inclinado, ¿cuánta superficie deja de vaciarse en invierno?
3. ¿Qué cambia cuando los genes testigo pagan lo mismo que su gen?

Todas son de 60 años, con el tablero y los parámetros por defecto salvo lo que diga el
nombre del archivo. La población se mira en los dos solsticios y los dos equinoccios de
cada año, agrupada en 16 bandas de 5,625° de |latitud| (norte y sur juntos).

## Archivos

| Archivo | Qué es |
|---|---|
| `un-testigo-gratis_incl-23.44_semilla-1.json`, `-2`, `-3` | Modelo anterior, eje a 23,44°, tres semillas. |
| `un-testigo-gratis_incl-15_semilla-1.json`, `incl-10`, `incl-5` | Modelo anterior con el eje a 15°, 10° y 5°. Una semilla. |
| `testigos-de-pago_incl-23.44_semilla-1.json`, `incl-10` | Modelo nuevo, con los cuatro testigos pagando. Una semilla. |
| `*.log` | El seguimiento de cada simulación: población al acabar cada año. |
| `resumen_un-testigo-gratis.txt`, `resumen_testigos-de-pago.txt` | Tablas por latitud de los años 51 a 60 y evolución de las medianas. |
| `resumen.csv` | Lo mismo para hoja de cálculo: una fila por simulación, periodo y banda. |
| `capacidad-necesaria.txt` | Cuenta sin simulación: capacidad que hace falta para pasar el año en cada latitud. |

«Modelo anterior» es el del commit `fc3ee28`: un solo gen testigo, el de la velocidad, que
no costaba nada. «Modelo nuevo» es el de la rama `testigos-con-coste`: un testigo por gen,
y cada uno paga lo que paga su gen (parámetro `costeTestigos = si`).

Cada `.json` lleva la semilla, los parámetros cambiados, y por periodo de 10 años y banda:
los cuartiles de cada gen y de cada testigo, el percentil 2 de la capacidad, la mediana de
la capacidad en cada hemisferio, la fracción de inmóviles y la ocupación en cada estación
local. Los del modelo nuevo llevan además la contabilidad de energía de toda la simulación.

## Cómo repetirlas

Modelo nuevo, desde la raíz del repositorio:

```
node herramientas/latitud.mjs --salida resultados/latitud/testigos-de-pago_incl-23.44_semilla-1.json --semilla 1 --anios 60
node herramientas/latitud.mjs --salida resultados/latitud/testigos-de-pago_incl-10_semilla-1.json --semilla 1 --anios 60 inclinacion=10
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
es la misma. Debería salir lo mismo en promedio, pero no se ha comprobado.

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

**Testigos de pago frente al modelo anterior:**

| | Un testigo gratis | Testigos de pago |
|---|---|---|
| Eje a 23,44°: ocupación en invierno a 39–45° | 0,74 / 0,81 / 0,82 | 0,33 |
| Eje a 23,44°: ocupación en invierno a 45–51° | 0,11 / 0,21 / 0,25 | 0,01 |
| Eje a 23,44°: capacidad máxima | 1 009 / 1 122 / 1 168 | 820 |
| Eje a 10°: ocupación en invierno a 62–68° | 0,69 | 0,36 |
| Eje a 10°: capacidad máxima | 855 | 706 |

Los testigos se llevan el 5,5 % de la energía almacenada con el eje a 23,44° y el 4,7 % a 10°.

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
- La comparación entre testigos gratis y de pago mezcla dos cambios: que paguen y que haya
  cuatro en vez de uno. Para separarlos falta simular el modelo nuevo con `costeTestigos=no`.
- Las bandas juntan los dos hemisferios. La mediana de la capacidad por hemisferio está en
  los `.json` (`capN`, `capS`) y en el CSV.
- En las bandas que se vacían en invierno, las medianas son de los que estaban allí en las
  otras estaciones.
