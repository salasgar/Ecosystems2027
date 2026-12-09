# Especificación del modelo

Este documento describe el modelo tal como está implementado en `js/motor/`. Si el código
y este texto no coinciden, es un fallo: avisa o corrige uno de los dos.

## Experimento 1: el coste de moverse

Pregunta: ¿qué costes compensa pagar por poder desplazarse? Se busca ver bajo qué
condiciones los organismos evolucionan para resistir el invierno (almacenar energía) y bajo
cuáles para seguir al verano.

Todos los organismos son autótrofos: viven de la luz. No se comen ni se matan entre ellos.
Solo compiten por el sitio.

## El mundo

- Tablero de `columnas` × `filas` casillas, con forma de cilindro: la última columna es
  vecina de la primera; las filas no dan la vuelta. La fila 0 es el polo norte.
- En cada casilla cabe un organismo como mucho.
- El tiempo avanza en ciclos de reloj. Un día son `ciclosPorDia` ciclos (100) y un año son
  `diasPorAnio` días (356).

## La luz

- Latitud de la fila `f`: `φ = 90° − (f + 0,5) · 180° / filas`. Son los centros de las
  casillas, así que nunca vale ±90°.
- Declinación solar el día `d`: `δ = inclinación · sen(2π · d / diasPorAnio)`. El día 0 es el
  equinoccio de marzo; el solsticio de junio (verano en el norte) cae en `diasPorAnio / 4`.
- Fracción del día con luz en una latitud: `arccos(−tan φ · tan δ) / π`, recortada a 0
  (noche polar) o a 1 (sol de medianoche).
- La hora local depende de la columna: el mediodía recorre el cilindro una vez al día. En el
  ciclo `t`, es mediodía en la columna `columnas · (0,5 − (t mod día) / día)`. Una casilla
  tiene luz si su distancia a esa columna es menor que `fracción · columnas / 2`.
- La luz se calcula una vez al día para cada fila.

Dos modos de luz (`modoLuz`):

- **Todo o nada** (`binaria`): cada ciclo con luz da `ganancia` unidades de energía.
- **Según la altura del sol** (`elevacion`): cada ciclo da
  `ganancia · (π/2) · máx(0, sen φ · sen δ + cos φ · cos δ · cos h)`, donde `h` es el ángulo
  horario. El factor `π/2` hace que el ecuador en el equinoccio reciba lo mismo al día que
  en el otro modo.

Con luz todo o nada, **todas las latitudes tienen luz exactamente la mitad del año**; lo que
cambia con la latitud es cómo se reparte.

## El organismo

Variables:

- posición `(x, y)` en coma flotante; su casilla es `(⌊x + 0,5⌋, ⌊y + 0,5⌋)`;
- reserva energética `E`.

Genes (constantes durante su vida):

| Gen | Qué hace |
|---|---|
| velocidad `v` | tamaño de sus saltos; con `v = 0` es inmóvil |
| capacidad `C` | tope de su reserva |
| umbral | se reproduce cuando `E` lo supera |
| reserva al nacer | energía que da a cada cría |

### Genes testigo

Cada gen tiene un **gen testigo**: muta igual que él y paga los mismos costes de energía,
pero no hace nada. Son genes de control.

| Testigo de | Qué paga | Qué no hace |
|---|---|---|
| la velocidad `v'` | cada ciclo, el coste de un salto de tamaño `v'` | no mueve al organismo |
| la capacidad `C'` | cada ciclo, `costeCapacidad · C'`, y pesa `pesoCapacidad · C'` en los saltos | no deja almacenar más |
| el umbral | nada, porque el umbral tampoco cuesta | no decide cuándo se reproduce |
| la reserva al nacer `r'` | en cada nacimiento, `costeCriaProporcional · r'` | no da nada a la cría |

La regla es una sola: cada término del modelo en el que un gen aparece multiplicado por un
parámetro de coste se repite con su testigo. La reserva que recibe la cría no es un coste
sino un traspaso, y el testigo no lo repite.

Cómo se leen: un testigo sufre la misma deriva que su gen y la misma selección en contra
por lo que cuesta. Lo que el gen se separe de su testigo se debe a lo que el gen hace. El
testigo del umbral, que no cuesta nada, solo deriva.

Los testigos no salen gratis para la población: lo que gastan se resta de la energía de
cada organismo (partida `testigos` de la contabilidad). Por eso su coste se puede quitar con
el parámetro `costeTestigos`:

- `si` (por defecto): pagan como se ha dicho.
- `no`: no pagan nada. Entonces solo derivan, como controles neutros, y el resto del modelo
  queda exactamente como si no existieran. En las fórmulas de abajo, `v'`, `C'` y `r'` valen 0.

Son dos preguntas distintas. Con testigos gratis, un gen que se separa de su testigo está
bajo selección y no a la deriva. Con testigos de pago, un gen que se mantiene por encima de
su testigo da un beneficio que compensa lo que cuesta.

## Un ciclo de reloj

Cada ciclo actúan todos los organismos, uno detrás de otro. El orden se sortea en cada
ciclo: se recorre la lista desde un punto al azar y en un sentido al azar, de modo que para
cualquier pareja cada uno actúa antes que el otro la mitad de las veces. Las crías no actúan
en el ciclo en que nacen.

El turno de un organismo, en este orden:

1. **Luz.** Si tiene luz, `E` aumenta en la ganancia del ciclo, sin pasar de `C`.
2. **Gasto fijo.** `E` disminuye en `mantenimiento + costeCapacidad · (C + C')`.
3. **Coste del salto.** Si `v > 0` o `v' > 0`, `E` disminuye en
   `costeMovimiento · (v³ + v'³) · peso²`, con
   `peso = E + pesoCapacidad · (C + C') + pesoBase` (la `E` ya actualizada).
4. **Inanición.** Si `E < 0`, muere.
5. **Muerte al azar.** Muere con probabilidad `mortalidad · k`, donde `k` es el número de
   casillas ocupadas entre las 8 que lo rodean (en las filas de los polos solo hay 5). Un
   organismo sin vecinos no muere por azar.
6. **Salto.** Si `v > 0`, su posición candidata es `(x + v·N(0,1), y + v·N(0,1))`.
   - Si cae en su misma casilla, se mueve dentro de ella.
   - Si cae en otra casilla y está libre, se cambia.
   - Si está ocupada, o se sale por un polo, se queda donde estaba. El coste ya está pagado.
7. **Reproducción.** Si `E > umbral` y además
   `E ≥ reserva + costeCriaFijo + costeCriaProporcional · (reserva + r')`, sondea una casilla
   al azar del cuadrado de radio `radioCria` a su alrededor (las 8 vecinas si el radio es 1).
   - Si está libre, nace ahí una cría. El progenitor pierde la reserva dada más el coste,
     incluido el del testigo; la cría recibe la reserva dada, recortada a su propia capacidad.
   - Si está ocupada o fuera del tablero, no pasa nada ni se cobra nada.
   - Como mucho una cría por ciclo.

## Mutación

Los genes de la cría son los del progenitor con una pequeña variación:

- velocidad: se le suma `sigmaVelocidad · N(0,1)`; si el resultado es negativo, queda en 0.
  Así el 0 se puede alcanzar y abandonar.
- capacidad, umbral y reserva al nacer: se multiplican por `e^(sigmaLog · N(0,1))`.
- cada testigo muta igual que su gen, con un número al azar distinto.

## Población inicial

Cada casilla se ocupa con probabilidad `densidadInicial`. La velocidad se sortea uniforme
en su rango; los otros tres genes, uniformes en escala logarítmica. Cada testigo se sortea
aparte, igual que su gen y en el mismo rango. Cada
organismo empieza con una energía igual a su umbral (o a su capacidad, si es menor).

## Detalles de implementación que afectan a los resultados

- **Normales del salto.** Salen de una tabla de 65 536 cuantiles de N(0, 1) reescalada a
  varianza 1. La cola queda cortada en ±4,3σ. Las mutaciones usan normales exactas.
- **Muerte al azar.** No se tira un dado por organismo y ciclo. A cada organismo se le
  sortea su próximo «ciclo candidato» con una geométrica de parámetro `8 · mortalidad`; al
  llegar, cuenta sus vecinos `k` y muere con probabilidad `k/8`. Si no, se sortea otro
  candidato. La probabilidad por ciclo es exactamente `mortalidad · k`.
- **Vecinos en el momento de actuar.** Las muertes de un ciclo son sucesivas, no
  simultáneas: un vecino que ya ha muerto en ese ciclo no cuenta.
- **Generador aleatorio.** sfc32, con semilla. La misma semilla y los mismos parámetros dan
  exactamente la misma simulación, y una simulación guardada continúa idéntica.
- **Sondeo único.** En la reproducción se prueba una sola casilla por ciclo. En una zona
  medio llena, la tasa de nacimientos es proporcional a la fracción de casillas libres.

## Contabilidad de energía

`mundo.cont` acumula cada partida. Siempre se cumple:

```
energía total = energía inicial + ingreso − gastoFijo − movimiento − testigos
                − reproduccion − recorteCria − energiaMuertos
```

- `ingreso`: luz realmente almacenada. `desperdicio`: luz que no cupo.
- `gastoFijo`: mantenimiento más capacidad. `gastoCapacidad`: la parte debida a la capacidad.
- `movimiento`: lo que costarían los saltos si no hubiera testigos.
- `testigos`: todo lo que se paga por los genes testigo: el gasto del de la capacidad, el
  salto del de la velocidad, el sobrecoste de los saltos por el peso del de la capacidad y
  la parte del de la reserva en cada nacimiento.
- `reproduccion`: el coste de reproducirse, sin contar lo que recibe la cría ni el testigo.
- `recorteCria`: reserva dada que no cupo en la cría.
- `energiaMuertos`: la energía que tenía cada organismo al morir (negativa en la inanición).

## Qué se mide

Una muestra por día simulado. Las series tienen tamaño fijo: cuando se llenan, promedian
sus puntos de dos en dos y siguen, así que cubren toda la historia sin crecer.

- Población, nacimientos y muertes por causa.
- Reparto de cada gen a lo largo del tiempo (histograma en escala logarítmica).
- Ocupación, velocidad media y capacidad por latitud a lo largo del tiempo.
- Presupuesto de energía por organismo y ciclo.
- **Desplazamiento de los linajes.** Cada organismo hereda la posición que tenía su línea
  en el último solsticio (`yRef`) y el desplazamiento en latitud acumulado por los saltos de
  esa línea desde entonces (`movAcum`). La media de `y − yRef` es lo que se han movido los
  linajes supervivientes; la de `movAcum` es la parte debida a saltos; la diferencia se debe
  a dónde nacieron las crías. Ambas se reinician en cada solsticio.

- **Rastro de linaje** (opcional, para análisis; `activarRastro` y `anotarRastro` en
  `mundo.js`). Cada organismo lleva una tira de anotaciones que sus crías heredan tal cual.
  Anotando la fila de todos en instantes sucesivos, cada organismo vivo acaba con la
  trayectoria en latitud de su línea de antepasados. No altera la simulación ni se guarda
  con ella. No dice nada de los linajes extinguidos ni distingue antepasados entre sí.

Con el salto a ciegas, ningún individuo puede seguir al sol a propósito. Lo que se observa
es migración de linaje: sobreviven y se reproducen los que casualmente fueron hacia la luz.
