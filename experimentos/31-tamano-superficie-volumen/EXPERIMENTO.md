# Experimento 31: tamaño, superficie y volumen

**Característica:** ninguna de las numeradas; trata del tamaño del cuerpo ([FILOSOFIA.md](../../FILOSOFIA.md)).
Sale de la nota de 2011 «Crecimiendo cuadrático, cúbico, etc.»
([IDEAS.md](../IDEAS.md#-tamaño-superficie-y-volumen)) y del hallazgo 6.10, la carrera de tamaño del
[experimento 6](../06-ataque-fotosintesis-defensa/EXPERIMENTO.md).

**Estado (2026-12-28): hecho y analizado. Resultados sin revisar por Juan Luis.** 320 simulaciones en 17 minutos, con los
criterios fijados antes. Las predicciones y los criterios se comitearon antes de escribir la regla (0bacb70) y del
primer piloto (d57b04e). Después de los pilotos solo se añadieron dos series, `almacen-10` y `caza-0.064`. Una revisión
independiente pidió corregir el criterio (c) y varias frases; se hizo **antes de tener datos** (606f7bf,
[qué cambió](#correcciones-tras-la-revisión-antes-de-los-datos)).

**En resumen.** Con estas reglas la población se queda en un tamaño intermedio, el mismo empiece pequeña o grande: 0,99
cuando la cuenta decía 1. Si todo crece igual, el óptimo desaparece. **No gana el que más energía deja sobrante, sino el
que antes junta la de una cría**: en las dos series que distinguen entre las dos cuentas, el tamaño está a menos de un 2 % de
la segunda y muy lejos de la primera. Las dos cosas se deducen de las reglas: la simulación las comprueba, no las descubre. El conjunto se queda en **«vale en parte»**: la cuenta acierta en seis series de siete y falla en
`unico-b2.5`, porque se dejó fuera el almacén, que ahí no permite criar a los grandes. Con caza en la que gana el mayor,
el tamaño sube un 13 % con pocos ataques y un 34 % con cuatro veces más. Con dieciséis veces más, la serie queda «no concluyente» por el
criterio fijado antes, porque una simulación se extinguió; lo que se ve en ella es que el tamaño llega a donde la luz solo da para mantenerse y
quedan 10 organismos o menos en las 16 simulaciones. Eso no lo esperaba la cuenta.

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
   T·(mortalidad). Con más o menos muertes tiene que salir el mismo tamaño. Con estas reglas casi no puede ser de
   otra forma, porque sin caza el tamaño solo actúa a través de T(s) y de la reserva con que nace la cría: que
   salga comprueba el motor y la cuenta, no descubre nada sobre la competencia.
2. **Si todo crece igual (a = b = c = 3) no hay óptimo**: T(s) = 20/(0,5·s³) + 20 baja siempre. Pero baja cada
   vez menos: vale 60 en s = 1, 25 en 2, 20,3 en 5 y 20,01 en 14. Desde 5 o así casi no hay selección, y lo que el
   tamaño siga subiendo se debe sobre todo a la mutación, que solo encuentra pared por abajo.
3. **Igualar solo captación y gasto no basta para quitar el óptimo** si la cría cuesta su volumen: con
   a = b = 2 y c = 3 queda uno en s³ = 2·Cf/V, 1,59, que no depende del mantenimiento. Y **sin coste fijo
   (Cf = 0) no hay freno por abajo**: T(s) = V·s/(L − M·s), y gana siempre el más pequeño, hasta donde
   deja el reloj: no se puede tener más de una cría por ciclo, y por debajo de s ≈ 0,1 ya se junta en menos de uno.
   Así que el óptimo necesita las dos cosas: que lo que se gana crezca menos que lo que se gasta y que haya un coste
   fijo por cría.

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
| `sin-coste-fijo` | coste fijo 0 | **no hay: baja** hasta donde deja el ciclo | 1,33 | 2 | baja |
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
pasados 80, ni después de las 13:30 del miércoles 30 (era el lunes 28; se amplió en 2177ebb, sin tocar nada más,
porque la cola estuvo parada el 27). Es reanudable y rehace el informe tras cada bloque. Si se corta
a mitad de un bloque, a todas sus series les faltan las mismas semillas. Al final tardó 17 minutos.

## Pilotos

Nueve simulaciones cortas (semilla 901, de 0,5 a 2 años), para medir el tiempo y ver que ninguna serie extrema se
extingue. Están en `pilotos.csv` y no cuentan como resultado. Ninguna se extinguió. **Ya se parecen mucho a lo
predicho**: 0,41 y 0,42 en `gasto-1.5` (0,435), 1,46 en `gasto-0.125` (1,43), 1,32 en `caza-0.016` (1,33 con la
ecuación sin espacio), y `todo-al-cubo` pasó de 0,5 a 14
(12,6 de media en la segunda mitad), con el testigo en 0,6. Son solo tres valores distintos de s\*, con una semilla
cada uno. Por eso la tanda, más que decir si la cuenta vale, mide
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
«no concluyente». Un «sí» quiere decir que no hay óptimo donde lo había, no que el tamaño suba para siempre. Que
**el óptimo se deba a que lo que se gana crece menos que lo que se gasta, junto con un coste fijo por cría**, solo se
afirma si (a) y (b) son «sí».

**(c) ¿Acierta la cuenta?** *(Corregido tras la revisión, antes de los datos.)* Una serie «acierta» si el
intervalo de G/s\* cabe entero en 0,90-1,10 **en cada uno de los dos arranques**. «Falla» si en alguno queda entero
fuera, o si el de la diferencia de ln G entre arranques queda entero fuera de ±0,10. Si no, «no concluyente».

- **Veredicto principal: ¿gana quien antes junta la energía de una cría, y no quien tiene más sobrante?** Lo deciden
  solo `base` y `gasto-0.125`, las dos series en que las dos cuentas dicen cosas claramente distintas (1 frente a
  1,33, y 1,43 frente a 5,33). «Sí» si las dos aciertan y en las dos queda descartada la cuenta rival; «no» si alguna
  falla; si no, «no concluyente». La rival queda descartada en una serie si el intervalo de G queda entero más de un
  10 % por debajo de lo que ella dice; no lo queda si está entero por encima de ese límite; si lo cruza, «no
  concluyente».
- **En conjunto, las siete series** (`base` y las seis de la gradación): la cuenta **vale** si el veredicto principal
  es «sí», aciertan al menos 6, no falla ninguna y el intervalo de la pendiente de ln G frente a ln s\* (una recta con
  un punto por serie) cabe en 0,9-1,1. **No vale** si fallan 3 o más. **Vale en parte** si alguna acierta y alguna
  falla. En los demás casos, «no concluyente».

**Qué dice y qué no dice un acierto.** En las otras cinco series las dos cuentas casi coinciden: son iguales en las
tres `unico-*`, y difieren un 2 % en `gasto-1.5` y un 6 % en `gasto-1`. Que acierten dice que el tamaño sigue a los
precios y a los exponentes, no cuál de las dos cuentas es la buena. `despensa` (1 frente a 1,11) es la otra serie
que separa dos cuentas: la simple y la que tiene en cuenta la primera cría.

**Apoyo** (mismo criterio que (c), sin entrar en su veredicto): `muerte-*`, `almacen-10` y `todo-al-cuadrado`. `despensa`: el
desplazamiento se confirma si el intervalo de G queda por encima de 1,05. `sin-coste-fijo`: «baja hasta donde deja
el ciclo» si G queda por debajo de 0,3 en los dos arranques.

**(d) Depredación, exploratoria.** «Sube» si el intervalo de la diferencia de ln G con `caza-0` queda por encima
de 0,05; «no se mueve» si cabe en ±0,05. Se atribuye a que gana el mayor, y no a la caza en sí, solo si
`caza-0.016` queda también más de 0,05 por encima de `caza-ciega-0.016`.

**Lo que espera Claude, antes de simular:** (a) sí; (b) sí; (c) vale, con desvíos de entre el 2 % y el 5 % hacia
abajo por la mutación, y `unico-b2.5` como la que más riesgo tiene de quedarse en «no concluyente»; la rival,
descartada; las series `muerte-*`, igual que la base; (d) sube, un 10-15 % con pocos ataques y un 30-40 % con
muchos, y la ciega no sube. **Qué me sorprendería:** que cambiar la mortalidad moviera el óptimo. Querría decir
que competir con los vecinos, que son parientes, favorece un tamaño distinto del que cría más deprisa.

### Correcciones tras la revisión, antes de los datos

Un revisor independiente rehízo la cuenta por su lado y llegó al mismo criterio y a las mismas raíces. Con un modelo
suyo, también sin espacio, espera estas razones G/s\*: base 0,99; `gasto-0.125` 1,02; `gasto-1` 0,98; `gasto-1.5`
0,97; `unico-b2.5` 0,96; `unico-b3` y `unico-b4` 0,97; `muerte-*` 0,98-0,99; `almacen-10` 0,98; `todo-al-cuadrado`
1,03, y `despensa` 1,09. Lo que se cambió, el 26-12 por la noche, con la tanda en cola y ninguna simulación hecha:

- **(c) exige el acierto en cada arranque.** Antes se juntaban los dos, y podía salir «vale» aunque no llegaran al
  mismo tamaño: con datos inventados, separados un 10 % a cada lado, salía en 197 de 200.
- **«Vale en parte» y «rival no descartada» ya no pueden salir solo porque el intervalo sea ancho.**
- **El veredicto principal pasa a las dos series que distinguen entre cuentas.**
- **Se rebajan tres frases** que prometían de más: la de la mortalidad, «sube sin techo» y «baja sin freno»; y se
  añade el coste fijo a la causa del óptimo.

Las series, las semillas, lo que se guarda y los criterios (a), (b) y (d) no han cambiado. El punto 4 de (a) es fácil
de cumplir, porque al testigo no lo frena nada: descarta la deriva, pero no es una prueba exigente.

## Resultados

La tanda está completa: 320 simulaciones, ninguna cortada. **Una se extinguió** (`caza-0.064`, desde pequeños, semilla 4). La
ficha ya decía qué hacer: con menos de 8 vivas en un arranque, la serie queda «no concluyente». Ninguna otra serie pierde
simulaciones. Los intervalos son del 95 % entre semillas. El informe entero, tal como salió, está en `resultados/informe.txt`. Una cuenta
aparte, escrita en otro lenguaje a partir de los mismos datos (`comprobacion.py`), da los mismos tamaños en las 319 vivas (difieren en menos de 0,00001) y los mismos
38 intervalos, uno por serie y arranque.

Los dos arranques de una serie usan los mismos números de semilla, y empiezan con la misma población en los mismos sitios: «12 + 12» son 24
simulaciones, no 24 semillas distintas.

### (a) ¿Hay un tamaño intermedio estable? **Sí**

Desde pequeños, 0,990 [0,989; 0,991]; desde grandes, 0,989 [0,988; 0,990] (12 semillas cada uno). La diferencia, en
logaritmo, es 0,001 [−0,001; 0,002]. En la segunda mitad no se mueve. Llegan en unos 100 días los pequeños y 40 los grandes (mirado después). El
testigo, que muta igual, se queda en cada semilla en un sitio distinto. Se cumplen los cuatro puntos.

### (b) ¿Desaparece el óptimo si todo crece igual? **Sí**

Con los tres exponentes a 3, el tamaño medio de los años 3 a 6 es 34 [27; 44] desde pequeños y 46 [35; 61] desde grandes, y sigue subiendo: el último
día es 47 y 68, con mundos entre 25 y 158 (12 semillas cada uno). La ecuación con mutación decía 15,4. Todos han pasado de 5 el día 200, y
desde ahí la ventaja de ser mayor es muy pequeña. La mutación sola no explica que siga subiendo, porque sube y baja por igual, y el testigo, que muta igual, acaba más alto que al
empezar en 10 mundos de 24. Puede ser que la mutación siga dando pequeños y que esos críen menos; no se ha medido. Como (a) y (b) son «sí», el criterio permite decir que **en estas reglas el óptimo se debe a que lo que
se gana crece menos que lo que se gasta, junto con un coste fijo por cría**. La otra mitad concuerda: sin
coste fijo, el tamaño baja, y no se para en ningún sitio intermedio (0,007 de media en los años 3 a 6; 8 semillas por arranque).

### (c) ¿Acierta la cuenta? **La principal, sí. El conjunto, «vale en parte»**

| Serie | Predicho (antes junta una cría) | Máximo sobrante | Medido desde pequeños | Desde grandes | Medido / predicho | |
|---|---|---|---|---|---|---|
| `base` | 1 | 1,33 | 0,990 | 0,989 | 0,989 [0,989; 0,990] | acierta |
| `gasto-0.125` | 1,43 | 5,33 | 1,457 | 1,453 | 1,017 [1,016; 1,019] | acierta |
| `gasto-1` | 0,626 | 0,667 | 0,606 | 0,606 | 0,968 [0,966; 0,970] | acierta |
| `gasto-1.5` | 0,435 | 0,444 | 0,412 | 0,411 | 0,946 [0,940; 0,953] | acierta |
| `unico-b2.5` | 2,56 | 2,56 | **2,140** | **3,589** | 0,836 y 1,402, por separado | **falla** |
| `unico-b3` | 1,33 | 1,33 | 1,286 | 1,286 | 0,965 [0,964; 0,965] | acierta |
| `unico-b4` | 1 | 1 | 0,964 | 0,965 | 0,965 [0,964; 0,965] | acierta |

(12 semillas por arranque en `base` y 8 en las demás.)

- **Veredicto principal: sí.** En `base` y `gasto-0.125` acierta la cuenta de quien antes junta la energía de una cría, y la del máximo
  sobrante queda descartada en las dos.
- **En conjunto: vale en parte.** Aciertan 6 y falla 1. La pendiente es 1,068 [1,019; 1,116], que tampoco cabe en 0,9-1,1.
- La ecuación con mutación, escrita antes de simular, explica casi todo lo que se apartan las que aciertan: queda a menos de
  un 2,5 % de lo medido en las seis.

**Apoyo.** Aciertan `muerte-0.0005` (0,976 de lo predicho), `muerte-0.006` (0,984), `almacen-10` (0,974) y `todo-al-cuadrado` (1,026). La
mortalidad cambia por 12 entre las dos primeras y la ocupación pasa del 99 % al 25 %, y entre ellas el tamaño no cambia ni un 1 %; de la primera a la base hay un 1,4 %. Como se avisó, eso comprueba el motor: con
estas reglas no podía salir otra cosa. `despensa` se desplaza a 1,068 [1,068; 1,069]: cuenta también la primera cría, como se
esperaba, aunque se predecía 1,11. `sin-coste-fijo` cumple su criterio (por debajo de 0,3): 0,007 en los dos arranques. Pero el
criterio lo llamaba «baja hasta donde deja el ciclo», y ha bajado mucho más. El ciclo deja de distinguir tamaños hacia 0,1, y por ahí pasan todos antes del día
210. Lo que baja después no se ha medido a qué se debe; la mutación sola no basta, porque sube y baja por igual.

### (d) Depredación, exploratoria

| Serie | Tamaño | Diferencia (ln) con `caza-0` | |
|---|---|---|---|
| `caza-0` | 0,989 | — | |
| `caza-0.004` | 1,115 | +0,120 [0,119; 0,121] | sube |
| `caza-0.016` | 1,326 | +0,294 [0,293; 0,295] | sube |
| `caza-ciega-0.016` | 0,975 | −0,014 [−0,015; −0,013] | no se mueve |
| `caza-0.064` | hasta 2 | — | **no concluyente** (una extinguida) |

(16 simulaciones por serie.) `caza-0.016` queda 0,308 [0,307; 0,309] por encima de `caza-ciega-0.016`: por el criterio, la subida se
atribuye a que gana el mayor y no a la caza en sí. La ecuación sin espacio había dicho 1,12, 1,33 y, para la ciega, 0,95: que suba lo pone la
regla, y cuánto, lo daba ya la ecuación.

### Lo que se predijo y no salió

- **El conjunto de (c).** Se esperaba «vale» y salió «vale en parte». De `unico-b2.5` se temía que quedara sin concluir por falta de
  precisión; falló con toda claridad y por otra causa.
- **`caza-0.064`.** La ecuación decía 1,49. El tamaño subió hasta 2 y la población se hundió.
- **Los desvíos de (c)**, «de entre el 2 % y el 5 % hacia abajo». Solo es verdad en `gasto-1`, `unico-b3` y `unico-b4`. La base se aparta un 1 %,
  `gasto-1.5` un 5,4 %, y `gasto-0.125` un 1,7 % **hacia arriba**.
- **`todo-al-cubo` y `sin-coste-fijo`, el valor.** Se acertó hacia dónde van, pero no cuánto. La ecuación con mutación daba 15,4 y 0,039 a los 6 años
  (`resultados/prediccion.csv`). El último día son 47 y 68 en la primera, entre 3 y 4,4 veces más, y 0,0054 y 0,0050 en la segunda, entre 7 y 8 veces menos. Son las
  dos series en que la selección se apaga, y no se ha mirado por qué se queda corta la ecuación.
- **`despensa`.** La cuenta con primera cría decía 1,11 y el revisor 1,09; salió 1,07.

## Mirado después de ver los datos

Nada de esto estaba en los criterios. Sale de `herramientas/tamano-posterior.mjs`, y las cifras están en `resultados/posterior/`.

**Por qué falla `unico-b2.5`: la cuenta se olvidó del almacén.** En cada ciclo entra la luz hasta llenar el almacén y después se
paga el gasto. Ahí la cría cuesta 30 y caben 36, así que quien gasta más de 6 por ciclo no llega nunca a tener 30: **por encima de
2,70 no se puede criar**, y el óptimo, 2,56, está pegado a esa pared. En las demás series la pared no existe o queda por encima del límite de vida.

- Desde grandes (3,6) no nació nadie en toda la simulación, en las 8 semillas. El 3,589 no es adonde llevó la evolución: es el tamaño con que empezaron los
  que quedaban.
- Desde pequeños se quedan en 2,14, por debajo del óptimo. La ecuación con mutación, con la pared añadida, da 2,10; sin ella, 2,42. *Lectura:*
  las hijas de las que están cerca de la pared salen a menudo estériles, y eso empuja hacia abajo.
- **Prueba nueva:** la misma serie con almacén para 2 crías en vez de 1,2. Desde pequeños da 2,394 [2,390; 2,399] y desde grandes 2,392 [2,387; 2,396] (8 semillas
  cada uno). La ecuación decía 2,42 en los dos. Es un 0,934 de lo predicho: con el almacén mayor, la cuenta también habría acertado ahí.

El veredicto no cambia: la cuenta que se comiteó no tenía la pared, y en esa serie falla.

**Qué pasa en `caza-0.064`: ganar tamaño hunde a la población.** Por el criterio, esta serie no concluye; esto es una descripción de lo que se ve. Desde pequeños, las 8 llegan a tener entre 421 y 530 organismos. Luego el tamaño sigue subiendo y
la población baja: 471 de media mientras el tamaño medio está entre 0,9 y 1,3; 253 entre 1,3 y 1,6; 128 entre 1,6 y 1,9, y 9 por encima. El
2 es el límite de vida: con ese tamaño la luz solo da para mantenerse. Las otras 8 empezaban ya en 1,8, casi en el límite, y nunca pasan de 132 organismos después del primer mes.
Al final quedan 10 o menos en las 16, y una se extinguió.

- **Control nuevo:** los mismos ataques, pero ganando siempre quien ataca, para que el tamaño no sirva en la pelea (8 + 8 simulaciones). El tamaño se queda en 0,968
  desde pequeños y 0,967 desde grandes, y en los años 3 a 6 viven 318 [317; 319] organismos de media, nunca menos de 265. Desde
  pequeños, antes bajan todas a entre 44 y 66, y se recuperan. **No los hunde que haya tantos ataques, sino que gane el mayor.**
- Que no se extingan del todo es cosa de las reglas: la muerte al azar crece con los vecinos, así que quien se queda solo no muere.
- Se parece a la carrera de tamaño del hallazgo 6.10. Allí el freno era que un cuerpo mayor costara más; aquí ya cuesta más, y con
  bastantes ataques ese freno no llega.

**Otras cosas.**

- Con caza hay **un solo tamaño** más frecuente, no grandes y pequeños conviviendo.
- Con caza las crías que nacen son algo menores que los vivos (−0,03 en logaritmo con `caza-0.016`) y los comidos, menores aún (−0,07): criar favorece a los
  pequeños y no ser comido, a los grandes.
- Con la mortalidad entre 4 y el almacén de 1,2 no cabe el 25 % de la luz; con el almacén para 10, el 1 %. El tamaño sale casi igual, 0,976 y 0,974: en esa
  comparación, perder energía por falta de sitio no lo mueve.

## Hallazgos

Sin revisar por Juan Luis. Todo vale para un tablero de 64 × 32 con luz uniforme, sin movimiento, con cuerpos que no crecen y 6 años.

**31.1, 31.2 y los aciertos de 31.3 se deducen de las reglas**, y la cuenta estaba hecha antes de simular. La simulación comprueba que la mutación, el espacio y el
azar no lo estropean; no lo descubre. En 31.4, que el tamaño suba lo pone la regla «gana el mayor». Lo que la cuenta no esperaba: el fallo de 31.3, que también sale de las reglas (el almacén, que se dejó fuera), 31.5 y cuánto sube el tamaño si todo crece como el cubo (decía 15,4; el último día son 47 y 68).

- **31.1.** Si se capta como el cuadrado del tamaño, se gasta como el cubo y cada cría tiene un coste fijo, la población se queda en un tamaño intermedio, el mismo
  desde pequeños que desde grandes: 0,99. Si todo crece como el cubo, no hay óptimo y el tamaño sube.
- **31.2.** El tamaño que gana es el que antes junta la energía de una cría, no el que más energía deja sobrante. Las dos cuentas se separan en dos
  series (1 frente a 1,33; 1,43 frente a 5,33), y sale 0,99 y 1,45.
- **31.3.** La cuenta a mano vale en parte: acierta a menos de un 6 % en seis series de siete. Falla en la que el almacén no deja criar a los cuerpos un poco
  mayores que el óptimo (causa mirada después): ahí los que empiezan grandes no tienen ni una cría.
- **31.4 (exploratorio).** Con caza en la que gana el mayor, el tamaño sube: 1,12 con pocos ataques y 1,33 con cuatro veces más. Si el tamaño no cuenta en la pelea, no sube.
- **31.5 (descripción posterior a los datos).** Por el criterio previo, la serie es «no concluyente», porque en un arranque quedan 7 vivas de 8. Con dieciséis veces más ataques, los 8 mundos que
  empiezan en 0,3 crecen hasta el límite de vida, 2, y pasan de entre 421 y 530 organismos a 10 o menos. Los otros 8 empezaban ya en 1,8 y acaban igual. Con los mismos ataques, si el tamaño no cuenta en la
  pelea, viven unos 320.

## Qué no se puede decir

- **Que esto pase en los seres vivos.** Los exponentes 2 y 3 los hemos puesto nosotros. Que haya un óptimo, y que sea el de quien antes junta la energía de una cría, se deduce de las reglas; la simulación lo comprueba, no lo descubre.
- **Que la competencia no importe para el tamaño.** Aquí la muerte al azar no mira el tamaño y todos esperan hueco igual. Kozłowski y Weiner (1997) sacan el óptimo de la producción **y** de la mortalidad
  (solo he podido leer el resumen); aquí falta esa mitad.
- **Cuánto pesa la selección con el tablero lleno.** Žliobaitė y Fortelius (2019) dicen que con todo ocupado el tamaño deja de importar. Dónde se para no
  cambia, pero la fuerza no se ha medido bien: los tamaños están algo más repartidos con el tablero lleno (0,198 de desviación, frente a 0,159 en la base), y también con el tablero medio vacío (0,183).
- **A partir de cuántos ataques se hunde la población.** Está entre 0,016 y 0,064, y no hay nada en medio.
- **Que con caza no puedan convivir varios tamaños.** En el modelo de Roy, Brännström y Dieckmann (2024) conviven, pero allí se caza mejor a los que son
  bastante menores que uno; aquí cualquiera mayor come a cualquiera menor.

Clauset y Erwin (2008) avisan de que ver subir el tamaño desde cerca de un mínimo no prueba que ser grande compense. Por eso
aquí se empieza desde los dos lados y con un testigo. En vida artificial no hemos encontrado un experimento como este, en dos búsquedas.

## Qué se podría hacer después

- **La gradación de la caza entre 0,016 y 0,064**, para ver si el hundimiento llega de golpe.
- **Crías que nacen pequeñas y crecen**: entonces lo que se decide es cuándo dejar de crecer.
- **Que la muerte dependa del tamaño**: es lo que en teoría sí movería el óptimo.
- **Presas de un tamaño ideal** para cada cazador, para ver si la población se parte en varios tamaños.
- **Un tablero vacío que se llena**: ¿ganan primero los pequeños y luego los grandes?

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
| Correcciones del análisis pedidas por la revisión independiente, aceptadas todas, antes de los datos | ídem |
| Las dos pruebas posteriores, de 16 simulaciones cada una (`unico-b2.5` con almacén para 2 crías y el control de `caza-0.064`; las dos primeras se repitieron dentro de las 32, así que se lanzaron 34), y ocho cortas, de año y medio, para describir lo que se ve en la app | Claude, 2026-12-28, después de ver los datos |
| Correcciones de las conclusiones pedidas por un revisor independiente (solo texto; ningún veredicto cambia) | Claude, 2026-12-28 |
| Series `almacen-10` y `caza-0.064`, añadidas tras los pilotos y antes de la tanda | ídem |

## Cómo repetirlo

```
node herramientas/tamano-prediccion.mjs                                  # la cuenta, sin simular
bash experimentos/31-tamano-superficie-volumen/lanza.sh 6                # la tanda (6 hilos)
node herramientas/tamano-analisis.mjs /tmp/eco-cola/exp31-crudos experimentos/31-tamano-superficie-volumen/resultados
node herramientas/tamano-posterior.mjs /tmp/eco-cola/exp31-crudos experimentos/31-tamano-superficie-volumen/resultados   # lo mirado después
node herramientas/graficas-tamano.mjs                                    # las gráficas de la descripción
python3 experimentos/31-tamano-superficie-volumen/comprobacion.py /tmp/eco-cola/exp31-crudos   # la cuenta aparte
```

`tamano-posterior.mjs` lleva en un comentario las órdenes de las simulaciones posteriores. Los datos de cada simulación (`crudos.tar.gz`, 5,8 MB) no están en git;
`resumen.csv` tiene una fila por simulación y basta para rehacer las medias, los intervalos y los veredictos.
