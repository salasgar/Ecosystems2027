# Experimento 20: el Juego de la Vida con depredadores

**Característica:** 11, complejidad a partir de reglas simples (simplicidad → caos → orden), y de paso la 5, orden
a partir del caos ([FILOSOFIA.md](../../FILOSOFIA.md)). La idea es de Juan Luis, del 2026-12-25:
[Variantes deterministas del Juego de la Vida](../IDEAS.md#-variantes-deterministas-del-juego-de-la-vida).

**Estado (2026-12-27): terminado, sin revisar por Juan Luis.** Los criterios y las predicciones se escribieron antes de la tanda
(commit 830caaa) y no se han tocado. Para verlo en marcha: [automatas.html](../../automatas.html).

**En dos frases.** En una de cada tres reglas de la familia, presas y depredadores conviven 6 000 pasos sin parar ni repetirse, y hay caos en 11 de las
12 elegidas al azar; en las que mejor oscilan, el depredador va cerca de un cuarto de ciclo detrás de la presa, sin que la regla lleve azar, pero cada zona del tablero va por su cuenta.
El criterio de la característica 11 queda **a medias**: naves de presas y depredadores que salgan solas se han visto en 2 de las 12 elegidas al azar, y hacían falta 3.

**La pregunta.** Al Juego de la Vida se le añade un depredador. Sin nada de azar y con cuatro reglas, ¿salen solos el
ciclo de presa y depredador, el caos y, del caos, estructuras que nadie ha escrito?

## El modelo

No usa el motor de Ecosystems2027, que lleva azar: es un autómata propio (`js/automatas/`). Tablero cuadrado que da la
vuelta por los cuatro lados. Cada casilla está **vacía**, tiene una **presa** o tiene un **depredador**. En cada paso
todas cambian a la vez, y cada una mira solo cuántas de sus 8 vecinas son presas y cuántas son depredadores:

1. En una casilla vacía **nace** una presa si el número de presas vecinas está en `B`.
2. Una presa con `a` depredadores vecinos o más **es comida**, y su casilla pasa a ser un depredador: el depredador cría
   comiendo. Si no la comen, sigue viva si sus presas vecinas están en `S`; si no, muere.
3. Un depredador con `b` presas vecinas o más **come** y sigue vivo.
4. Si no come, aguanta `h` pasos seguidos sin comer; al siguiente, **muere de hambre**.

Son **tres estados, cuatro reglas y cinco parámetros**: dos listas (`B` y `S`) y tres números (`a`, `b`, `h`). Una regla se
escribe `B3/S23/a1/b1/h0`. Las presas de `B3/S23`, si no hay depredadores, siguen exactamente el Juego de la Vida.

El depredador que lleva `k` pasos sin comer es para la máquina un estado distinto, pero a sus vecinas les da igual.

**No hay semillas del azar en la simulación**: lo que se varía es el tablero de partida (una sopa al azar, con su
semilla) y su tamaño.

## La familia de reglas

`B` y `S` son tramos seguidos («nacen con entre 2 y 3 vecinas»): `B`, dentro de 1 a 5 (15 tramos); `S`, dentro de 0 a 6
(28 tramos); `a` y `b`, de 1 a 3; `h`, de 0 a 2. Son **11 340 reglas**. De control, las mismas 420 parejas de `B` y `S` sin
depredadores, entre ellas el Juego de la Vida, y una regla trivial en la que nace y sobrevive todo.

## Preguntas, medidas y criterios (escritos antes de la tanda principal)

> **Se cambiaron una vez, también antes de la tanda.** La primera versión (commit 171a137) la leyó otro agente de Claude,
> que no había hecho el diseño, y encontró medidas que no decían lo que se quería decir. Se corrigieron antes de que la tanda
> empezara, sin ningún dato suyo, pero **con los pilotos ya vistos**. Qué cambió está en «La revisión», más abajo.

**1. El mapa de la familia** (`barrido`). Cada regla, con cuatro sopas en un tablero de 128 × 128: 30 % o 10 % de
presas, 5 % de depredadores y dos semillas. Hasta que el tablero se repite (se detecta con una huella y se comprueba casilla a
casilla) o hasta 6 000 pasos. Cada sopa acaba en una de estas clases:

- según quién queda: nadie, solo presas, o las dos especies (solo depredadores no puede ser, porque morirían de hambre);
- según qué hace: quieto (periodo 1), ciclo corto (2 a 60), ciclo largo (más de 60) o sin repetirse en 6 000 pasos.

La clase de una regla es la que salga en 3 de las 4 sopas o en las 4; si no, «depende de la sopa». Las partes que salgan
(«tantas reglas de cada cien») valen **solo para esta familia de tramos seguidos**, no para cualquier regla de este tipo.

**2. Convivencia.** Son dos preguntas distintas:

- **Conviven**: quedan las dos especies en las cuatro sopas, se repita el tablero o no. Si se repite con las dos vivas, la
  convivencia es para siempre, y es el único caso en que eso queda demostrado.
- **Siguen activas**: además el tablero no se ha repetido y el 1 % de las casillas o más no está como 840 pasos antes. Lo segundo
  deja fuera los tableros casi quietos que tardan en repetirse solo porque sus osciladores tienen periodos distintos: 840 es múltiplo de
  todos los periodos de 1 a 8. (No vale contar las casillas que cambian en un paso: una pradera que avanza despacio cambia poco en cada
  paso, y en los pilotos se quedaba junto al límite.) A las reglas que lo cumplen en las cuatro sopas las llamo **ricas**.

En las reglas que se miran a fondo se pregunta lo mismo a los 100 000 pasos (`duracion`), con 4 sopas de 128 × 128 y 2 de
256 × 256, y tiene que cumplirse en las seis. (Un tablero finito y determinista acaba repitiéndose siempre; lo que se
pregunta es si lo hace en un tiempo que se pueda ver.)

**3. Oscilaciones** (`tamanos`). Tableros de lado 32 a 512; 6 sopas (3 en el de 512); 2 000 pasos sin medir y 8 192 medidos.
Del espectro de las dos poblaciones salen el periodo dominante, la *nitidez* (qué parte de la variación está a menos de un
20 % de esa frecuencia), el *desfase* (en fracciones de periodo; positivo si el depredador va detrás) y la *coherencia* entre
las dos (0 a 1). La *amplitud relativa* es la desviación típica **de la parte que oscila cerca de ese periodo**, sin la deriva lenta,
dividida por la media. Lo mismo en 16 ventanas de 16 × 16 casillas.
**Oscilan como en Lotka-Volterra** si en 5 de las 6 sopas del tablero de 128: periodo entre 6 y 512 pasos, nitidez ≥ 0,3, coherencia
≥ 0,5, desfase entre 0 y 0,5 y amplitud relativa de la presa ≥ 5 %. El desfase de libro es un cuarto de periodo; se dirá
que lo cumple si está entre 0,15 y 0,35.
**Con el tamaño:** se ajusta amplitud ∝ 1/ladoᵅ entre 64 y 512, sin las sopas en las que el tablero ya se repite. Si α ≥ 0,8, cada zona
va a su aire, la onda se promedia y la oscilación global es **un efecto de tablero pequeño**; si α ≤ 0,2, el tablero entero va a la vez; en
medio, ni una cosa ni la otra.

**4. Caos** (`sensibilidad`). Tablero de 256, tras 2 000 pasos; se cambia una casilla y se cuentan las que difieren hasta
1 000 pasos después; 32 cambios por regla. Hay **caos** si, en la mitad o más de los cambios, la diferencia llega a la mitad de la
que hay entre dos tableros que no tienen nada que ver. La velocidad a la que se extiende sale del paso en que llega a 40 casillas.

**5. Orden** (`censo`, `construir`, `semillas`, `ondas`). Se separa el tablero en trozos sueltos (casillas ocupadas a distancia 2 o
menos van juntas) y cada trozo se pone solo en un tablero vacío. Si repite su forma, es una **figura**: fija, oscilador o,
si además se ha desplazado, nave. Es **mixta** si tiene presas y depredadores.

- *Aparece sola* si sale en el censo (12 sopas de 256 × 256, miradas en los pasos 2 000, 3 000, 4 000 y 5 000) en 2 sopas o más **y al
  menos el triple de veces que en los mismos tableros con las casillas barajadas**. Sin ese control, una figura de pocas casillas contaría
  aunque solo hubiera salido por casualidad.
- Se clasifican primero las formas más frecuentes. Las que quedan sin mirar se cuentan y se dicen. En un tablero denso casi todo es un solo
  trozo: ahí, «ninguna figura» quiere decir que este método no las ve, no que no las haya.
- *Se puede construir* si sale al probar todas las figuras de 4 × 3 casillas, o en toda la familia, todas las de 3 × 2.
- *Se copia* si, partiendo de ella sola, en algún paso solo hay dos o más copias exactas y separadas.
- *Dura más que sus organismos* si el organismo que más dura en ella muere antes de acabarse la figura (`vidaMaxima` finita).
- *Espirales*: se buscan los núcleos (puntos en los que la fase del ciclo da una vuelta entera alrededor), se siguen de un paso a otro y
  **se suma cuánto avanza la fase en un anillo a su alrededor**. **Hay espirales** si la cuarta parte del tiempo de esos núcleos, o más,
  está en núcleos que giran 2 vueltas o más, en un tablero activo (el 1 % o más de las casillas, distinto 840 pasos después). Que un núcleo dure no basta: una zona quieta tiene
  núcleos que duran sin que nada gire. Se miran 840 pasos: si en ellos no caben 3 periodos locales, se dirá que no se sabe.

**6. Criterio de la característica 11.** El modelo tiene cuatro reglas y cinco parámetros. **Se cumple** si salen las tres cosas, y «a medias» si
sale alguna:

1. *Simplicidad → caos*: hay caos en la mitad o más de las 12 reglas elegidas al azar.
2. *Caos → orden*: en 3 o más de esas 12 aparecen solas naves u osciladores mixtos que duran más que los organismos que los forman.
3. *Más que el punto de partida*: alguna de las reglas miradas a fondo da más naves y osciladores distintos que el Juego de la Vida medido igual.

**Las reglas que se miran a fondo** las elige `seleccion` a partir del barrido, exigiendo que se diferencien entre sí en dos cifras o
más: 12 reglas ricas **al azar** (dan la idea de lo normal), las 8 ricas de más amplitud entre las que cumplen en las cuatro sopas el criterio de
oscilación (en el barrido, con periodo de 256 pasos como mucho, porque las series son más cortas), las 6 ricas con más figuras mixtas distintas que se
mueven o laten y salen el triple que barajando, y las 2 de los pilotos. Si no hay bastantes que cumplan, son menos. Lo que se diga de «lo normal» sale
solo de las 12 al azar.

**El punto de partida de Juan Luis**, `B3/S23` con depredadores, va aparte (`conway`): sus 27 variantes, con 10 sopas en tableros de 128 y
de 256 y hasta 10 000 pasos. ¿Hasta qué paso duran los depredadores?

### La revisión: qué cambió antes de la tanda

| Qué fallaba | Qué se cambió |
|---|---|
| La amplitud contaba también la deriva lenta: un latido del 0,5 % sobre una población que deriva podía pasar por oscilación | Se mide solo la parte cercana al periodo. La total se guarda aparte |
| «Conviven» y «no se repite» eran lo mismo; y un tablero casi quieto podía parecer rico | Dos preguntas separadas, y un mínimo de casillas que ya no están como 840 pasos antes |
| El censo se cortaba en las primeras formas del tablero, no en las más frecuentes | Se cuentan todas y se clasifican por orden de frecuencia. Se dice cuántas quedan sin mirar (en el piloto, ninguna de las reglas ricas: el corte casi no actuaba) |
| Una figura podía «aparecer sola» por pura casualidad | Control con las casillas barajadas |
| Un núcleo que dura no es una espiral | Se mide el giro |
| El criterio de la característica 11 no tenía cifra | Las tres condiciones de arriba |
| Los tableros que ya se repiten entraban en el ajuste de α | Se detectan mientras se mide y se quitan |
| El desfase de las ventanas se promediaba como un número normal | Media circular |

## Pilotos

No cuentan como resultado. Con unas 250 reglas salteadas se vio que la convivencia es frecuente, que hay naves mixtas y que en `B3/S23`
los depredadores se extinguen pronto. Con `B3/S0123456/a3/b1/h0` y `B2/S5/a1/b3/h1` se ajustaron los pasos y los tamaños: en ellas ya se vio que
la amplitud baja al crecer el tablero y que en `B2/S5/a1/b3/h1` el tablero de 128 acaba ordenándose hacia el paso 50 000. Los umbrales de
arriba se fijaron después de ver esas dos. Tras la revisión se repitió el piloto de las reglas salteadas para probar el código corregido: de 48 ricas,
solo una pasa el criterio de oscilación con la amplitud bien medida.

## Predicciones (Claude, antes de la tanda principal)

Son las de la primera versión, sin tocar; las palabras tienen el significado corregido de arriba.

1. Entre un tercio y dos tercios de las reglas son ricas; con `B` desde 4, casi ninguna.
2. En `B3/S23`, los depredadores desaparecen en las 27 variantes o quedan sueltos junto a figuras quietas; nunca conviven moviéndose.
3. En la mayoría de las ricas al azar el depredador va detrás de la presa, pero la oscilación global no llega al 5 % de amplitud.
4. α cercano a 1 en casi todas: no hay una onda global en un tablero grande.
5. Todas las ricas al azar son caóticas.
6. Hay naves mixtas en más de una décima parte de las reglas ricas. No aparecerá sola ninguna figura mixta que se copie.
7. Hay espirales en alguna regla de las que oscilan, y no en la mayoría de las elegidas al azar.

## Cómo repetirlo

```
bash experimentos/20-automatas-presa-depredador/lanza.sh 6      # 52 minutos con 6 hilos
node herramientas/automata-informe.mjs --carpeta experimentos/20-automatas-presa-depredador
node herramientas/automata-posterior.mjs --carpeta experimentos/20-automatas-presa-depredador
```

Lo primero escribe los CSV; lo segundo aplica los criterios (`resultados/informe.txt`, `resultados/reglas.csv` y las gráficas); lo tercero hace
los análisis posteriores (`resultados/posterior.txt`). Las capturas salen de `herramientas/automata-dibujos.mjs`.

Al ser determinista, sale lo mismo siempre, salvo el orden de las filas de los CSV, que depende de los hilos.

## Resultados

La tanda corrió entera (52 minutos). Todo lo que sigue está en [resultados/informe.txt](resultados/informe.txt). Lo que se ha mirado **después** de ver
los datos va marcado como *posterior* y está en [resultados/posterior.txt](resultados/posterior.txt).

### 1. El mapa de la familia

11 340 reglas, 4 sopas cada una, tablero de 128 × 128, 6 000 pasos:

| En qué acaba la regla | Con depredadores | Las mismas presas, sin ellos (420) |
|---|---|---|
| no queda nadie | 7,4 % | 5,2 % |
| solo presas, quietas o en un ciclo | 8,9 % | 41,7 % |
| solo presas, sin repetirse | 10,5 % | 44,0 % |
| las dos especies, quietas o en un ciclo | 23,8 % | |
| las dos especies, sin repetirse | 36,8 % | |
| depende de la sopa | 12,6 % | 9,0 % |

![Mapa de la familia](imagenes/familia.svg)

Son **ricas** (conviven y siguen activas en las cuatro sopas) **3 919 reglas, el 34,6 %**. Lo que más pesa es con cuántas vecinas empieza a nacer una presa: con 1, son
ricas el 67,1 %; con 2, el 39,8 %; con 3, el 7,9 %; con 4 o 5, ninguna.

*Posterior.* En el 63,9 % de las ricas, las presas solas tampoco se repetían en 6 000 pasos (si eso es caos no se ha medido). En el 35,8 % las presas solas acaban quietas o en un
ciclo, y es al añadir el depredador cuando el tablero sigue activo.

### 2. Convivencia

- En los 6 000 pasos del barrido, las dos especies siguen vivas en las cuatro sopas del 64,3 % de las reglas (contando las que se repiten).
- **A los 100 000 pasos, en las 28 reglas miradas a fondo siguen las dos especies** en las seis sopas (4 de 128 × 128 y 2 de 256 × 256). Siguen además activas 23:
  11 de las 12 al azar, las 8 elegidas por oscilar y 4 de las 6 elegidas por sus figuras. Las dos de los pilotos, no.
- El tamaño cuenta. En tableros de 64 × 64, 4 sopas por regla, dos reglas que en los mayores no fallan nunca pierden una especie en las cuatro sopas
  (`B345/S012/a2/b1/h2` y `B1234/S01234/a2/b3/h0`).

**El Juego de la Vida con depredadores** (27 variantes, 20 sopas cada una, 10 000 pasos):

- Con `a1` (basta un depredador vecino para comerse a la presa) desaparecen en las 180 sopas, antes del paso 30. Dejan el tablero con entre 3,5 y 30 veces menos
  presas de las que habría sin ellos.
- Con `a2` o `a3` desaparecen en 298 de 360. En las 62 restantes el tablero acaba repitiéndose cada 2 pasos, con entre 1 y 9 depredadores.
  *Posterior:* repetidas esas 62 sopas, los 128 depredadores están quietos en su casilla, junto a presas que no consiguen comerse y que los alimentan.
- **En ninguna de las 540 sopas** conviven moviéndose.

### 3. Oscilaciones

- **En las 12 reglas al azar, no.** El depredador va detrás de la presa en 10 de las 12, pero la oscilación del tablero entero (128 × 128) no llega al 5 % en 11, y ninguna cumple
  el criterio. En cinco de ellas el ciclo dura menos de 8 pasos.
- **En unas pocas, sí.** En el barrido cumplen el criterio en las cuatro sopas 45 de las 3 919 ricas. De las 8 que se eligieron por eso, 5 lo cumplen también en las series largas,
  las cinco con el depredador cerca de un cuarto de ciclo detrás:

| Regla | Periodo (pasos) | Amplitud, tablero de 128 | Amplitud, ventana de 16 × 16 | Desfase (ciclos) |
|---|---|---|---|---|
| `B3/S234/a2/b2/h2` | 120 | 12,2 % | 48 % | 0,20 |
| `B345/S012/a2/b1/h2` | 158 | 12,3 % | 42 % | 0,22 |
| `B3/S1234/a2/b2/h1` | 108 | 10,9 % | 47 % | 0,18 |
| `B3/S1234/a2/b3/h2` | 108 | 9,2 % | 42 % | 0,19 |
| `B3/S234/a2/b1/h0` | 108 | 8,9 % | 38 % | 0,23 |

  Cumplen el criterio otras dos que no se eligieron por oscilar: `B3/S0123456/a3/b1/h0` (piloto; periodo 410, desfase 0,24) y `B2/S0123/a1/b3/h0` (desfase 0,13, que no llega al cuarto).
  La amplitud es la media de 6 sopas; el periodo y el desfase, la mediana.

![Las dos poblaciones de una regla que oscila](imagenes/series-frentes.svg)

- **La onda global es un efecto de tablero pequeño.** α está entre 0,87 y 1,13 en las 28 reglas. *Posterior:* con lado 512 no cumple el criterio ninguna de las siete que lo
  cumplen con lado 128 (3 sopas cada una).

![Amplitud según el tamaño](imagenes/amplitud-tamano.svg)

  Que α valga 1 **no es un hallazgo**: es lo que sale siempre que cada zona va por su cuenta. Lo que dice es que aquí ninguna regla sincroniza el tablero.

### 4. Caos

En **11 de las 12 reglas al azar** hay caos según el criterio: entre 19 y 29 de los 32 cambios de una sola casilla acaban en un tablero que no tiene nada que ver. La que falla,
`B2/S456/a1/b2/h0`, se queda en 12. De las 28, hay caos en 23. No hay término medio: de los 896 cambios hechos en las 28 reglas, todos menos uno, o se borran del todo o pasan la mitad de la distancia que hay entre dos tableros ajenos.
La diferencia avanza entre 0,24 y 0,83 casillas por paso. En el Juego de la Vida, medido igual, 0 de 32.

### 5. Orden

**Naves.** Las figuras que aparecen solas con presas y depredadores a la vez son sobre todo naves: 552 en el censo, contando cada forma una vez por regla. Como aquí
nadie se mueve de su casilla, toda nave dura por fuerza más que sus organismos: el que más dura en cada una, 3 pasos (mediana).

![La nave más pequeña, dos presas y dos depredadores, en cinco pasos seguidos](imagenes/nave.png)

- Aparecen en **2 de las 12 reglas al azar**, en 2 de las 8 que oscilan y en las 6 elegidas por sus figuras.
- La mayoría son la misma idea: un par o una fila de presas que huye y los depredadores pegados detrás, a una casilla por paso, que es la velocidad máxima posible.
  *Posterior:* a esa velocidad van 536 de las 552, y 490 ni siquiera cambian de forma. Las 16 más lentas son de `B34/S1234/a2/b1/h1` (14) y de `B3/S0123456/a3/b1/h0` (2).
- Osciladores mixtos aparecen en dos reglas, uno en cada una. Se pueden construir en más.
- **Entre las figuras construidas, ninguna mixta se copia**: ni las de 3 × 2 en las 11 340 reglas (seguidas 48 pasos) ni las de 4 × 3 en 28 (64 pasos). En las que aparecen solas, la tanda no lo guardó.
  *Posterior:* se han puesto solas en un tablero vacío las 3 025 formas mixtas sueltas de 60 casillas como mucho que salen en una sopa de cada una de las 28 reglas (en 6 no sale ninguna), y no se copia ninguna.
  Se siguen 256 pasos como mucho; 1 073 crecen hasta el borde del tablero de 64 × 64 y se dejan de seguir antes, la mitad antes del paso 28. El revisor siguió esas 1 073 en un tablero de 160 × 160, hasta 100 pasos, y tampoco vio copiarse ninguna. Solo se cuenta como copia
  si en algún paso no hay más que copias exactas y separadas. No demuestra que no las haya mayores, más lentas o que dejen restos.

*Posterior: por qué existe esta nave.* Dos presas en columna, con los depredadores detrás, avanzan para siempre **siempre que `B` empiece en 2 y `a` sea 1 o 2**, valgan lo que valgan `S`, `b` y `h`.
Las casillas de delante ven dos presas, y nacen dos nuevas; las de los lados ven una, y no nace nada; las dos presas ven dos depredadores, y son comidas; los depredadores de la cola se quedan sin comer.
Son 2 016 reglas, comprobadas una a una, y son exactamente las mismas en las que hay alguna nave mixta entre las figuras de 3 × 2.
Lo que cambia de una regla a otra es la cola. Con `b3` son 4, 6 u 8 casillas, según `h` sea 0, 1 o 2; con `b1` o `b2`, 6, 8 o 10. La de cuatro, la del dibujo, es la menor de todas las que salen de las figuras de 3 × 2, y existe en 224 reglas, 51 de ellas ricas.
El organismo que más dura en ella, 1 paso con `b3/h0`, 2 con `b1` o `b2` y `h0`, y hasta 4 con `h2`.

*Posterior: dónde aparecen.* Alguna nave mixta aparece sola en el 35,1 % de las ricas con `B` desde 2, en 2 de las 179 con `B` desde 3 y en ninguna de las 2 535 con `B` desde 1. Pero en el 77,6 % de estas
últimas todo el tablero es un solo trozo, y ahí el método no puede verlas.

**Espirales.** En ninguna de las 26 reglas en las que se puede decir. En `B123/S2345/a1/b2/h0` los núcleos que giran dos vueltas suman el 21,9 % del tiempo de núcleo; hacía falta el 25 %. En las otras 25, menos del 9 %.
De dos no se sabe, porque su ciclo es demasiado lento para los 840 pasos mirados: `B3/S0123456/a3/b1/h0` y `B1234/S01234/a2/b3/h0`.

### 6. El criterio de la característica 11: a medias

| Condición | Hacía falta | Ha salido | |
|---|---|---|---|
| Simplicidad → caos | caos en 6 de las 12 al azar | 11 | sí |
| Caos → orden | naves u osciladores mixtos que duran más que sus organismos, solos, en 3 de las 12 | 2 | **no** |
| Más que el punto de partida | alguna regla con más naves y osciladores distintos que el Juego de la Vida (23) | `B2/S456/a1/b2/h0`, con 80 | sí |

Tres matices, los tres posteriores:

- **El «no» de la segunda no es mala suerte.** Si las naves salen en la misma parte de las reglas que en el barrido (entre el 10,8 % y el 17,2 % de las ricas, según cómo se cuente), en 12 reglas se esperan de 1,3 a 2,1, y 3 o más solo salen con una probabilidad de entre 0,13 y 0,34.
- **Pero el censo solo ve figuras sueltas**, y 10 de las 12 tienen `B` desde 1, donde casi todo el tablero suele ser un solo trozo. En esas no se han visto; no se sabe si las hay. Las otras dos sí tienen naves.
- La tercera se cumple en 9 de las 28 reglas, pero con mucha variante de la misma nave; de las 12 al azar, solo en esa.

![Las doce reglas al azar](imagenes/al-azar.png)

*Las 12 reglas elegidas al azar, en el paso 2 000. Azul, presas; naranja, depredadores, más oscuros cuanto más llevan sin comer.* Lo corriente es un hervor sin estructura a la vista. Las que tienen praderas, frentes y naves hay que buscarlas:

![Cuatro reglas escogidas](imagenes/escogidas.png)

*`B3/S234/a2/b2/h2`, `B3/S234/a2/b1/h0`, `B2/S0123/a1/b3/h0` y `B2/S5/a1/b3/h1`, en el paso 2 000.*

## Las predicciones, una a una

| | Predicción | Resultado |
|---|---|---|
| 1 | Entre un tercio y dos tercios de reglas ricas; con `B` desde 4, casi ninguna | **Acertada**, por poco: 34,6 %; con `B` desde 4, ninguna |
| 2 | En `B3/S23` desaparecen o quedan sueltos junto a figuras quietas; nunca conviven moviéndose | **Acertada** en las 540 sopas |
| 3 | En la mayoría de las al azar el depredador va detrás, pero la oscilación global no llega al 5 % | **Acertada**: detrás en 10 de 12; menos del 5 % en 11 de 12 |
| 4 | α cercano a 1 en casi todas | **Acertada**: entre 0,87 y 1,13 en las 28 |
| 5 | Todas las ricas al azar son caóticas | **Fallada**: 11 de 12 |
| 6 | Naves mixtas en más de una décima parte de las ricas; ninguna figura mixta que se copie aparece sola | La primera parte, **acertada** por poco: alguna aparece sola en el 10,8 % (425 de 3 919). La segunda **no la comprobó la tanda**; mirado después, no se ha visto copiarse ninguna de 3 025 formas, pero 1 073 se dejaron de seguir al llegar al borde del tablero |
| 7 | Espirales en alguna de las que oscilan, y no en la mayoría de las al azar | **Fallada** la primera parte: en ninguna. La segunda, acertada |

La cifra de la 6 es posterior en un detalle: la predicción no decía cómo contar. Se ha contado con la definición de «aparece sola» de esta ficha, en las 2 sopas del barrido con censo. Si vale que salga una sola vez, son el 17,2 %; con la cuenta que ya llevaba el guion del informe (3 veces o más entre las dos sopas y el triple que barajando), el 13,5 %. Con las tres se pasa del 10 %.

## Hallazgos (sin revisar por Juan Luis)

- **20.1. Con cuatro reglas y sin azar, presa y depredador conviven sin repetirse en una de cada tres reglas de esta familia** (3 919 de 11 340), en 6 000 pasos y con 4 sopas por regla. Hay caos en 11 de las 12 elegidas al azar: la mitad o más de los cambios de una casilla acaban en un tablero que no tiene nada que ver. En las demás no se ha medido.
- **20.2. El depredador detrás de la presa sale también con reglas sin azar.** En cinco de las ocho reglas elegidas por oscilar, en tableros de 128 × 128 y con 6 sopas, las dos poblaciones oscilan con el depredador cerca de un cuarto de ciclo detrás (0,18-0,23), como en Lotka-Volterra. El caos puede estar haciendo el papel del azar; no se ha comprobado. Son raras: 45 de las 3 919 pasan el criterio en el barrido. Y cada zona va por su cuenta: en un tablero grande la oscilación del conjunto se borra.
- **20.3. La persecución más pequeña son dos presas en columna con los depredadores detrás: entre cuatro y diez casillas, según `b` y `h`, que no se acaban nunca.** Si nadie aguanta el hambre (`h0`), ninguno de sus organismos dura más de dos pasos. Existe en las 2 016 reglas en las que las presas nacen con dos vecinas y no con una, y basta con uno o dos depredadores para comerse una (*posterior*, comprobado una a una).
- **20.4. En el Juego de la Vida tal cual, los depredadores no se mantienen activos.** En 540 sopas de sus 27 variantes (30 % de presas y 5 % de depredadores al empezar), desaparecen en 478 y en las otras 62 quedan de 1 a 9, quietos para siempre.
- **20.5. La característica 11 sale a medias.** Hay caos en 11 de las 12 reglas elegidas al azar; naves u osciladores de presas y depredadores que salgan solos se han visto en 2, y hacían falta 3. El censo solo ve figuras sueltas, y en las otras 10 casi todo el tablero suele ser un solo trozo: «no se han visto», no «no salen».

## Notas y límites

- **Las partes («una de cada tres») valen para esta familia** de tramos seguidos, no para cualquier autómata de presa y depredador.
- **«Siguen activas» quiere decir hasta donde se ha mirado**: 6 000 pasos en toda la familia y 100 000 en 28 reglas. `B2/S5/a1/b3/h1` se repite al fin en 3 de sus 4 sopas de 128 × 128, en dos de ellas pasado el paso 50 000.
- Las 8 que oscilan y las 6 de las figuras se eligieron **por eso**: no dicen nada de lo normal. Lo normal sale solo de las 12 al azar, y con 12 un 11 no es muy distinto de un 9: el intervalo del 95 % va del 62 % al 99,8 % de las ricas.
- Los 32 cambios de una casilla de cada regla están hechos sobre 4 sopas, 8 en cada una: no son 32 pruebas independientes.
- Las figuras solo se ven si están sueltas. En los tableros llenos el censo no ve nada, y no quiere decir que no haya estructura.
- `B3/S23` con depredadores solo se ha probado con una densidad de partida (30 % y 5 %) y dos tamaños.
- El umbral de las espirales se fijó sin haber visto ninguna regla con espirales claras: un «no» quiere decir que no llegan a él.

## Qué había ya

- **Presas y depredadores en un tablero** hay desde Wa-Tor (Dewdney, 1984), con movimiento al azar, y el autómata de De Carvalho y Tomé (2006) tiene los mismos tres estados, pero con probabilidades. Boccara y otros (1994) añadieron persecución y huida.
- **Un Juego de la Vida con cadena alimentaria** ya lo hizo [Yang (2002)](https://arxiv.org/abs/1003.5288): hasta 256 especies, cada una come a la de debajo, y con una sola especie es el de Conway. Es una sola regla, distinta de esta, y estudia extinciones en avalancha, no familias de reglas ni naves.
- **Que el ciclo salga con reglas sin azar** interesa porque en el modelo de Lugo y McKane (2008) lo mantiene el azar. No los contradice: el caos puede hacer aquí de ruido, y la amplitud del conjunto baja con el tamaño igual que con zonas independientes. Lipowski (1999) no encuentra oscilación coherente de todo el tablero en dos dimensiones; aquí tampoco la hay.
- **Recorrer familias de reglas** lo han hecho Eppstein (2010), con las de tipo Vida, y Cohen (2026, prepublicación), con las 262 144. [Liao (2021)](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2021/EECS-2021-150.pdf) busca naves en autómatas de tres estados en los que el tercero es una célula que se apaga, sin presas ni depredadores.
- **Lo que no he encontrado** es un recorrido completo de una familia determinista de presa y depredador que sin depredadores dé el Juego de la Vida. No es prueba de que no exista. Las referencias que no llevan enlace vienen del cotejo de la jornada; Yang y Liao los he abierto.

## Lo que queda

- **La misma regla con un poco de azar.** Es la comparación directa con Lugo y McKane: ¿crece la oscilación al añadirlo?
- Espirales en las dos reglas de las que no se sabe, con 5 000 pasos en vez de 840.
- Un método que vea estructuras en un tablero lleno.
- Que la regla (o parte de ella) se herede y mute: sería el puente con el resto de los experimentos.

## Decisiones tomadas

| Decisión | Quién |
|---|---|
| Un autómata propio, sin azar, en vez del motor; `modelo-propio.json` en lugar de `parametros.json` | Claude, 2026-12-26, sin revisar por Juan Luis |
| La familia: tramos seguidos de `B` y `S`, y `a`, `b`, `h` pequeños (la alternativa eran todas las listas, más de cien mil parejas) | Claude, 2026-12-26, sin revisar por Juan Luis |
| Los depredadores vecinos no estorban a que nazca una presa | Claude, 2026-12-26, sin revisar por Juan Luis |
| Los criterios de esta ficha y las cifras de los umbrales | Claude, 2026-12-26, corregidos tras la revisión de otro agente; sin revisar por Juan Luis |
| Los análisis posteriores (A a H de `posterior.txt`) | Claude, 2026-12-27, sin revisar por Juan Luis |
