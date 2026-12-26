# Experimento 31: tamaño, superficie y volumen

**Característica:** ninguna de las numeradas; trata del tamaño del cuerpo ([FILOSOFIA.md](../../FILOSOFIA.md)).
Sale de la nota de 2011 «Crecimiendo cuadrático, cúbico, etc.»
([IDEAS.md](../IDEAS.md#tamaño-superficie-y-volumen)) y del hallazgo 6.10, la carrera de tamaño del
[experimento 6](../06-ataque-fotosintesis-defensa/EXPERIMENTO.md).

**Estado (2026-12-26): diseñado, con la tanda en cola.** Las predicciones y los criterios de esta ficha se
comitearon antes de escribir la regla (0bacb70) y del primer piloto (d57b04e). Después de los pilotos solo se han
añadido dos series, `almacen-10` y `caza-0.064`; no se ha cambiado ningún criterio.

**La pregunta.** Lo que un cuerpo capta crece con su superficie (el cuadrado del tamaño) y lo que gasta, con
su volumen (el cubo). Si el tamaño se hereda y muta, ¿se queda la población en un tamaño intermedio? ¿Es el
que dice una cuenta de lápiz y papel, también cuando se cambian los precios y los exponentes?

## En qué cambia el modelo

Una regla nueva, apagada por defecto (`tamano = no`), en `js/motor/tamano.js`. Encendida, cada organismo
tiene un gen de tamaño *s*, continuo. La cría nace con el de su madre multiplicado por *e* elevado a una normal
de desviación `sigmaTamano`, y no crece después. De *s* sale todo lo demás:

| Qué | Cuánto | Parámetros |
|---|---|---|
| Luz que capta por ciclo | luz · *s*^a | `expCaptacion` = 2 |
| Gasto de mantenimiento por ciclo | mantenimiento · *s*^b | `expMantenimiento` = 3 |
| Reserva que da a la cría | r · *s*^c | `reservaCriaTamano` (r), `expCria` = 3 |
| Lo que cuesta una cría, K(*s*) | coste fijo + (1 + coste proporcional) · r · *s*^c | los de siempre |
| Umbral para criar | K(*s*) | — |
| Capacidad de almacén | 1,2 · K(*s*) | `almacenTamano` |
| Fuerza al atacar y al defenderse | cifra del reparto · *s*^f | `expFuerza` = 3 |

La capacidad, el umbral y la reserva dejan de ser genes sueltos: los fija el tamaño. Así solo hay un gen que
seleccionar, y nadie guarda energía para varias crías a la vez. El **testigo del tamaño** nace en el mismo
rango, muta igual y no hace nada: enseña cuánto se mueve un gen solo por deriva.

El mundo es el más sencillo posible: luz uniforme (sin noche ni estaciones), nadie se mueve, la cría nace en
una casilla vecina libre y la única muerte, aparte del hambre, es la de siempre al azar, que crece con los
vecinos y **no mira el tamaño**.

## La cuenta, antes de simular

Con L la luz por ciclo, M el mantenimiento, Cf el coste fijo de una cría y V el que crece con el cuerpo:

- a un organismo le sobra por ciclo **P(s) = L·s² − M·s³**;
- una cría le cuesta **K(s) = Cf + V·s³**;
- tarda en juntarlo **T(s) = K(s) / P(s)** ciclos.

**Qué tamaño gana.** Entre dos crías pasan T(s) ciclos juntando energía y otros W buscando un hueco. W depende
de lo lleno que esté el tablero y es igual para todos, y la muerte tampoco mira el tamaño. Por tanto, haya la
densidad que haya, cría más quien tiene el T más corto. **El tamaño que no puede ser invadido es el que hace
mínimo T(s) = K/P.** No es el que más energía deja sobrante (máximo de P), que es la respuesta que parece
natural: un cuerpo grande gana más, pero sus crías también cuestan más.

Derivando, el óptimo es la única raíz positiva de

> V·L·s³ + 3·M·Cf·s − 2·L·Cf = 0

En la base (L = 1, M = 0,5, Cf = 20, V = 10) es 10·s³ + 30·s − 40 = 0, o sea **s\* = 1**. El máximo sobrante
está en 2L/3M = 1,33, y por encima de L/M = 2 no se puede vivir.

Tres consecuencias que se pueden comprobar:

1. **La competencia por el sitio no mueve el óptimo**: solo cambia lo fuerte que es la selección, que va como
   T·(mortalidad). Con más o menos muertes tiene que salir el mismo tamaño.
2. **Si todo crece igual (a = b = c = 3) no hay óptimo**: T(s) = 20/(0,5·s³) + 20 baja siempre. El tamaño sube
   sin techo, cada vez más despacio.
3. **Igualar solo captación y gasto no basta para quitar el óptimo** si la cría cuesta su volumen: con
   a = b = 2 y c = 3 queda uno en s³ = 2·Cf/V, 1,59, que no depende del mantenimiento. Y **sin coste fijo
   (Cf = 0) no hay freno por abajo**: T(s) = V·s/(L − M·s), y gana siempre el más pequeño.

### Predicciones de cada serie

`node herramientas/tamano-prediccion.mjs` (salida en `resultados/prediccion.csv`). La que se juzga es la
primera columna, **s\***. La última corrige una cosa: con mutaciones, la población no está toda en el óptimo, y
su media se aparta un poco si T(s) no es simétrica. Sale de una ecuación sin espacio.

| Serie | Qué cambia | **s\*** | Máximo sobrante | Límite de vida | Con mutación |
|---|---|---|---|---|---|
| `base` | nada | **1** | 1,33 | 2 | 0,98 |
| `todo-al-cubo` | a = 3 (a = b = c) | **no hay: sube** | — | — | sube |
| `gasto-0.125` | mantenimiento 0,125 | **1,43** | 5,33 | 8 | 1,44 |
| `gasto-1` | mantenimiento 1 | **0,626** | 0,667 | 1 | 0,61 |
| `gasto-1.5` | mantenimiento 1,5 | **0,435** | 0,444 | 0,667 | 0,42 |
| `unico-b2.5` | c = 0 (toda cría cuesta 30) y b = 2,5 | **2,56** | 2,56 | 4 | 2,42 |
| `unico-b3` | c = 0 | **1,33** | 1,33 | 2 | 1,28 |
| `unico-b4` | c = 0 y b = 4 | **1** | 1 | 1,41 | 0,96 |
| `muerte-0.0005` | mortalidad entre 4 | **1** | 1,33 | 2 | 0,97 |
| `muerte-0.006` | mortalidad por 3 | **1** | 1,33 | 2 | 0,98 |
| `despensa` | la cría recibe 9 de reserva y se pierde 1, en vez de al revés | **1** (1,11) | 1,33 | 2 | 0,98 |
| `todo-al-cuadrado` | b = 2 (a = b = 2, c = 3) | **1,59** | — | — | 1,61 |
| `sin-coste-fijo` | coste fijo 0 | **no hay: baja** | 1,33 | 2 | baja |
| `almacen-10` | mortalidad entre 4 y almacén para 10 crías (añadida tras los pilotos) | **1** | 1,33 | 2 | — |
| `caza-0` | reparto fijo 10-80-10, sin ataques | **1** | 1,33 | 2 | 0,98 |
| `caza-0.004` | lo mismo, con ataques: gana el mayor | más de 1 | — | — | 1,12 |
| `caza-0.016` | lo mismo, 4 veces más ataques | más de 1 | — | — | 1,33 |
| `caza-0.064` | lo mismo, 16 veces más ataques (añadida tras los pilotos) | más de 1 | — | — | 1,49 |
| `caza-ciega-0.016` | los mismos ataques, pero siempre gana quien ataca (`expFuerza` = 0) | **1** | — | — | 0,95 |

En `despensa` la cuenta simple tiene un fallo conocido: la cría nace con una parte de lo que necesita para su
primera cría, y esa ventaja es mayor en los grandes. Contándola sale 1,11. En las demás la diferencia es de
menos del 2 %.

En `almacen-10`, casi todos tendrán energía de sobra y la cría dependerá de encontrar hueco: es donde menos
debería pesar el tamaño. La cuenta dice que el óptimo no se mueve, porque sigue contando llegar antes a la primera
cría, aunque la selección sea más floja. Para la caza no hay óptimo de lápiz y papel; la última columna sale de la
ecuación sin espacio.

## Diseño

- Tablero de 64 × 32, 6 años de 356 días de 100 ciclos (213 600 ciclos), siembra del 30 %.
- **Cada serie sale de dos tamaños**: pequeños (0,3; 0,5 en `todo-al-cubo`) y grandes (el 90 % del límite de
  vida; si no lo hay, 1,8 en `todo-al-cubo` y 4 en `todo-al-cuadrado`).
- Semillas por arranque: 12 en `base` y `todo-al-cubo`, 8 en las demás.
- Mutación del tamaño y de su testigo: σ = 0,05.
- Orden de la tanda: 1.º `base` y `todo-al-cubo`; 2.º la gradación; 3.º las pruebas de apoyo; 4.º la caza.
- La lista de series está en `herramientas/tamano-series.mjs`, y la usan la predicción, la tanda y el análisis.

**Medida.** De cada simulación, el tamaño final *G*: la media geométrica del tamaño de la población, promediada
sobre la segunda mitad (años 3 a 6). Los intervalos son del 95 % entre semillas (t de Student), sobre el
logaritmo. Cada semilla y arranque es una muestra independiente: no se emparejan. Se guarda también, por
separado, el tamaño de los recién nacidos y el de los muertos por cada causa, para saber **por qué vía** se
aparta el tamaño de la cuenta si lo hace, y el tamaño sin las dos filas de cada polo, que son un refugio.

**Tiempo.** Por los pilotos, unos 200 minutos de un hilo para las 320 simulaciones, o sea unos 35 con 6 hilos y
la máquina libre; se cuenta con el doble. La tanda tiene un tope de 100 minutos y no empieza simulaciones nuevas
pasados 80, ni después de las 13:30 del lunes 28. Es reanudable y rehace el informe tras cada bloque. Si se corta
a mitad de un bloque, a todas sus series les faltan las mismas semillas.

## Pilotos

Nueve simulaciones cortas (semilla 901, de 0,5 a 2 años), para medir el tiempo y ver que ninguna serie extrema se
extingue. Están en `pilotos.csv` y no cuentan como resultado. Ninguna se extinguió. **Ya se parecen mucho a lo
predicho**: 0,41 y 0,42 en `gasto-1.5` (0,435), 1,46 en `gasto-0.125` (1,43), 1,32 en `caza-0.016` (1,33 con la
ecuación sin espacio), y `todo-al-cubo` pasó de 0,5 a 17. Por eso la tanda, más que decir si la cuenta vale, mide
cuánto se aparta; y las dos series añadidas buscan condiciones en las que podría fallar.

## Criterios, fijados antes de simular

Si una serie tiene menos de 8 simulaciones vivas y completas en algún arranque, su veredicto es «no concluyente».

**(a) ¿Hay un tamaño intermedio estable en la base?** «Sí» si se cumplen las cuatro:

1. *Se llega al mismo desde los dos lados*: el intervalo de la diferencia de ln G entre arranques cabe en ±0,10.
2. *Es intermedio*: desde pequeños, el intervalo de G queda por encima de 0,36 (un 20 % más que al empezar), y
   desde grandes, por debajo de 1,5 (un 20 % menos).
3. *Está quieto*: el cambio de ln s entre el tercer cuarto y el último cabe, con su intervalo, en ±0,05, en
   cada arranque.
4. *No es deriva*: la varianza entre semillas del testigo es mayor que la del tamaño, con el límite inferior
   del intervalo del cociente (F, dentro de cada arranque) por encima de 4.

«No» si el intervalo de la diferencia entre arranques queda entero fuera de ±0,10, o si en algún arranque el
intervalo de G queda entero al otro lado de los límites del punto 2. En otro caso, «no concluyente».

**(b) ¿Desaparece el óptimo si todo crece igual?** «Sí» si en `todo-al-cubo` el intervalo de G queda por encima
de 2 en los dos arranques. «No» si en alguno queda entero por debajo de 2 y además está quieto (punto 3). Si no,
«no concluyente». Que **el óptimo se deba a que la superficie y el volumen crecen distinto** solo se afirma si
(a) y (b) son «sí».

**(c) ¿Acierta la cuenta?** En `base` y las seis de la gradación, con los dos arranques juntos: «acierta» si el
intervalo de G/s\* cabe entero en 0,90-1,10; «falla» si queda entero fuera; si no, «no concluyente». En conjunto,
**la cuenta vale** si aciertan al menos 6 de las 7 y no falla ninguna, y además el intervalo de la pendiente de
ln G frente a ln s\* (una recta con un punto por serie) cabe en 0,9-1,1. **No vale** si fallan 3 o más. En los demás casos, vale en parte y se dice
dónde. Aparte: la cuenta rival, el máximo sobrante, queda **descartada** si en `base` y en `gasto-0.125` el
intervalo de G queda entero más de un 10 % por debajo de lo que ella dice (1,33 y 5,33).

**Apoyo** (mismo criterio que (c), sin entrar en su veredicto): `muerte-*`, `almacen-10` y `todo-al-cuadrado`. `despensa`: el
desplazamiento se confirma si el intervalo de G queda por encima de 1,05. `sin-coste-fijo`: «baja sin freno» si G
queda por debajo de 0,3 en los dos arranques.

**(d) Depredación, exploratoria.** «Sube» si el intervalo de la diferencia de ln G con `caza-0` queda por encima
de 0,05; «no se mueve» si cabe en ±0,05. Se atribuye a que gana el mayor, y no a la caza en sí, solo si
`caza-0.016` queda también más de 0,05 por encima de `caza-ciega-0.016`.

**Lo que espera Claude, antes de simular:** (a) sí; (b) sí; (c) vale, con desvíos de entre el 2 % y el 5 % hacia
abajo por la mutación, y `unico-b2.5` como la que más riesgo tiene de quedarse en «no concluyente»; la rival,
descartada; las series `muerte-*`, igual que la base; (d) sube, un 10-15 % con pocos ataques y un 30-40 % con
muchos, y la ciega no sube. **Qué me sorprendería:** que cambiar la mortalidad moviera el óptimo. Querría decir
que competir con los vecinos, que son parientes, favorece un tamaño distinto del que cría más deprisa.

## Cómo se decidió

| Decisión | Quién |
|---|---|
| Hacer el experimento, exponentes 2 y 3, control con a = b, gradación y criterio de comparar con la predicción | Claude (coordinadora), 2026-12-26, sin revisar por Juan Luis |
| El óptimo es el que cría más deprisa (mínimo de K/P), no el de máximo sobrante | Claude, 2026-12-26, sin revisar por Juan Luis |
| Capacidad, umbral y reserva salen del tamaño y dejan de ser genes | ídem |
| Almacén de 1,2 crías: con uno grande todos lo tienen lleno y la energía deja de importar (visto en el 19) | ídem |
| La cría nace con el tamaño de la madre y no crece | ídem |
| Control con los tres exponentes iguales, no solo a = b | ídem |
| Mundo sin noche, sin estaciones y sin movimiento | ídem |
| Caza con reparto fijo: solo evoluciona el tamaño | ídem |
| Series `almacen-10` y `caza-0.064`, añadidas tras los pilotos y antes de la tanda | ídem |

## Cómo repetirlo

```
node herramientas/tamano-prediccion.mjs                                  # la cuenta, sin simular
bash experimentos/31-tamano-superficie-volumen/lanza.sh 6                # la tanda (6 hilos)
node herramientas/tamano-analisis.mjs /tmp/eco-cola/exp31-crudos experimentos/31-tamano-superficie-volumen/resultados
```
