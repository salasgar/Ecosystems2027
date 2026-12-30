# Experimento 1: el coste de moverse

**Característica:** 10, dispersión y migración ([FILOSOFIA.md](../../FILOSOFIA.md)).

## La pregunta

¿Qué costes compensa pagar por poder desplazarse? Y, más en concreto:

- ¿Cuánto se desplazan los organismos a lo largo de su vida?
- Si se desplazan poco, ¿es porque moverse les sale caro o porque no les da ventaja?

## El modelo

El de [ESPECIFICACION.md](../../ESPECIFICACION.md) con una sola especie, los **errantes**:
cada ciclo saltan a ciegas, una normal de desviación `v` (su gen de velocidad) en cada eje.
El salto cuesta `costeMovimiento · v³ · peso²`, encuentre o no la casilla libre.

En [parametros.json](parametros.json) eso es `fraccionConRumbo = 0` y `fraccionHerederos = 0`.
Lo demás son los valores con los que se construyó la app: tablero de 128 × 64, día de
100 ciclos, año de 356 días, luz todo o nada con `ganancia = 2,4`, `costeMovimiento = 5e-4`,
velocidad inicial uniforme entre 0 y 0,5.

## Cómo repetirlo

Desde la raíz del repositorio. Cada orden escribe por la salida estándar el archivo que se
indica; tarda del orden de media hora con tres hilos.

```
# 1. Desplazamiento en vida y velocidad frente al gen testigo → resultados/desplazamiento.txt
node herramientas/desplazamiento.mjs --parametros experimentos/01-coste-de-moverse/parametros.json \
     --semillas 1,2,3 --anios 50 --medida 10

# 2. Lo mismo con el salto casi gratis → resultados/salto-casi-gratis.txt
node herramientas/desplazamiento.mjs --parametros experimentos/01-coste-de-moverse/parametros.json \
     --semillas 1,2,3 --anios 25 --medida 5 costeMovimiento=1e-9

# 3. Control: nadie puede saltar → resultados/sin-salto.txt
node herramientas/desplazamiento.mjs --parametros experimentos/01-coste-de-moverse/parametros.json \
     --semillas 1,2,3 --anios 25 --medida 5 costeMovimiento=0
```

`--anios` son los años simulados y `--medida` los últimos años de los que se cuentan las
muertes. Los organismos sembrados al empezar no cuentan (y a esas alturas ya no queda
ninguno).

**En la app:** selector «Experimento» → «1 · El coste de moverse».

**Código:** etiqueta de git `experimento-1`. Cifras obtenidas con Node 26.5.0.

## Resultados

### Cuánto se desplazan (orden 1)

738 920 muertes de los años 41 a 50, tres semillas. Una casilla son 2,81° de latitud y de
longitud.

| | Todos | Los que viven 100 días o más (30 %) |
|---|---|---|
| Desplazamiento neto, media | **0,78 casillas** | 1,08 |
| Desplazamiento neto, mediana | 0,47 | 0,63 |
| Percentil 90 / percentil 99 / máximo | 1,9 / 5,4 / 25,2 | 2,7 / 7,2 / 25,2 |
| Solo en latitud, media | 0,54 filas = 1,5° | 0,76 filas = 2,1° |
| Camino recorrido, media / mediana | 520 / 20,5 casillas | 1560 / 1210 |
| Cambios de casilla, media | 7,7 | 12,7 |
| No salen de la casilla en que nacen | 61,2 % | 57,0 % |
| Vida, media / mediana | 91,6 / 6,9 días | 277 / 193 días |
| Mueren de inanición | 75,0 % | 51,1 % |

Reparto del desplazamiento neto: nulo, 19,7 % (los de velocidad 0); menos de 0,5 casillas,
32,3 %; de 0,5 a 1, 25,2 %; de 1 a 2, 13,6 %; de 2 a 5, 8,0 %; de 5 a 10, 1,1 %; más de
10, 0,1 %.

Por semilla, la media es 0,829, 0,785 y 0,732 casillas.

### La velocidad frente al gen testigo (órdenes 1, 2 y 3)

El gen testigo muta igual que la velocidad y no interviene en nada: marca dónde estaría la
velocidad si no hubiera selección. Medias del periodo de medida, una cifra por semilla:

| Variante | Velocidad media | Testigo (media) | Inmóviles (v = 0) | Gasto en moverse / ingreso | Desplazamiento neto medio |
|---|---|---|---|---|---|
| Por defecto (`costeMovimiento = 5e-4`) | 0,061 · 0,057 · 0,057 | 0,270 · 0,302 · 0,262 | 19 % · 20 % · 20 % | 11 % | 0,78 casillas |
| Salto casi gratis (`1e-9`) | 0,144 · 0,147 · 0,146 | 0,247 · 0,247 · 0,262 | 12 % · 12 % · 12 % | 0,003 % | 1,24 casillas |
| Sin salto (`0`: nadie se mueve) | 0,300 · 0,231 · 0,236 | 0,302 · 0,288 · 0,278 | 3,7 % · 4,8 % · 4,4 % | 0 | 0 |

## Hallazgos

1. **Un organismo acaba a menos de una casilla de donde nació.** De media, 0,78 casillas
   (mediana 0,47); el 61 % muere en la misma casilla en la que nació. En latitud son 1,5°.
   Ni los longevos viajan: los que pasan de 100 días se alejan 1,08 casillas de media.
2. **Andan mucho para no ir a ningún sitio.** El camino que suman sus saltos es de 520
   casillas de media, casi todo vaivén dentro de su casilla.
3. **No pueden moverse aunque lo intenten: el tablero está lleno donde hay vida.** Solo el 1 % de
   los saltos que caen en otra casilla la encuentran libre (0,0097 · 0,0097 · 0,0091). Con su
   velocidad y lo que viven, en un tablero vacío se alejarían 11,3 casillas (media cuadrática); en
   la simulación son 1,37, ocho veces menos. Lo del tablero vacío es una cuenta, no una
   simulación.
4. **Hay selección en contra de moverse, no deriva.** La velocidad queda en 0,058 mientras el
   gen testigo se mantiene en 0,28: casi cinco veces menos, y lo mismo en las tres semillas.
   Se estabiliza ya hacia el año 5 y no cambia en los 45 siguientes.
5. **Moverse a ciegas perjudica incluso gratis.** Con el coste del salto reducido a casi
   nada, la velocidad sigue quedando muy por debajo del testigo (0,146 frente a 0,252) y hay
   casi el triple de inmóviles que en el control sin salto. El coste no es lo único que frena el
   movimiento: el salto a ciegas es malo por sí mismo.
6. **El coste empeora las cosas, pero no las explica solas.** De unos 0,27 (lo que marca el testigo) a
   0,146 baja por lo que perjudica el salto en sí; de 0,146 a 0,058, por lo que cuesta. Con
   el coste por defecto, moverse se lleva el 11 % de la energía que ingresan.
7. **El control funciona.** Cuando nadie puede saltar, la velocidad no sirve para nada y se
   comporta como el testigo (0,256 frente a 0,289, dentro de lo que varía de una semilla a
   otra).
8. **La mayoría muere joven y de hambre.** La vida media es de 92 días pero la mediana es de
   7: el 75 % muere de inanición. Las latitudes altas se despueblan cada invierno y se
   repueblan cada verano (ver el reparto por latitud del experimento 2).

## Notas y límites

- **Con `costeMovimiento = 0` nadie salta**, tenga la velocidad que tenga: el motor solo
  mueve a quien paga algo por moverse. Por eso «gratis» se prueba con `1e-9` y el coste 0 se
  usa como control.
- El hallazgo 5 dice que el salto a ciegas perjudica, no por qué. Lo más probable es que
  aleje a las crías del sitio donde su progenitor ha demostrado que se puede vivir, pero eso
  no está medido.
- Todo es con luz todo o nada y los parámetros por defecto. Otros análisis de este
  experimento (duración del día, linajes) están en [resultados/](../../resultados/) y se
  describen en el [README](../../README.md).
