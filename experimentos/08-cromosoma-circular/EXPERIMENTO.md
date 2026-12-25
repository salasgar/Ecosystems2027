# Experimento 8: cromosoma circular

**Característica:** 5, orden a partir del caos ([FILOSOFIA.md](../../FILOSOFIA.md)).

**Estado (2026-12-25): hecho. Motor, tests, herramientas, interfaz y resultados (ver «Resultados» y
«Hallazgos»).** Con el cromosoma apagado, que es como está por defecto, los experimentos
anteriores dan lo mismo, número a número. Todo está en la rama `experimento-8`, sin fusionar en
`main`.

La idea es de la nota «Código genético multifunción»
(`DESCRIPCION DE EXPERIMENTOS/Código genético multifunción.txt`, resumida en
[IDEAS.md](../IDEAS.md)):

> Las primeras moléculas de ADN que se generaron en el origen de la vida tenían secuencias
> completamente azarosas. Se fueron seleccionando por selección natural aquellas que cumplían
> alguna función.
>
> […] Creamos el biotopo y generamos organismos con cromosomas aleatorios siempre que la población
> total baje de, por ejemplo, 1000 organismos. […] Mientras no haya una especie capaz de prosperar
> por sí misma, las poblaciones de organismos que consigan mantenerse con vida tendrán la ayuda de
> la clonación artificial y seguirán siendo objeto de mutación.

Esta es la versión más sencilla, acordada con Juan Luis el 2026-12-25: una sola capacidad útil.
Lo que la nota trae de más está en «Lo que queda para después».

## Preguntas

1. Si sembramos cromosomas al azar, ¿se enciende la vida sola? Es decir, ¿aparece una población
   que se mantiene y cría sin que haya que seguir sembrando?
2. ¿Hasta qué grado de improbabilidad? La luz decide qué nivel de fotosíntesis hace falta para
   vivir, y con él cuántos cromosomas al azar valen: de 1 de cada 46 a 1 de cada mil millones.
3. ¿Hace falta la clonación de la nota, o basta con sembrar al azar?
4. ¿Es selección? Con el control sin herencia y con la capacidad sin efecto.

## En qué cambia el modelo

Todo lo de [ESPECIFICACION.md](../../ESPECIFICACION.md) sigue igual. Lo nuevo se enciende con el
parámetro `cromosoma`; con `cromosoma = no` (su valor por defecto) nada de esto interviene, no se
gasta ni un número al azar y el motor hace lo mismo que antes.

**La idea en una frase:** el cromosoma es otra forma de heredar las cifras que el motor ya usa.
En el experimento 6 la fotosíntesis es un número de 0 a 100 que se hereda y muta directamente.
Aquí ese mismo número se lee del cromosoma al nacer, y lo que se hereda y muta son las letras.

### El cromosoma

- Cada organismo lleva un cromosoma **circular** de `longitudCromosoma` letras (150).
- Las letras son 0, 1, 2, 3 y 4. Cuando se sortea una letra (al sembrar o al mutar), sale un 0 el
  40 % de las veces, un 1 el 30 %, un 2 el 20 %, un 3 el 9 % y un 4 el 1 %.

### Las capacidades y su nivel

Cada capacidad tiene una secuencia de 17 letras: las 4 primeras son su **código** y las 13
siguientes, su **secuencia de nivel**.

| Capacidad | Código | Nivel | Qué hace |
|---|---|---|---|
| Fotosíntesis | `1024` | `1023100201103` | De la luz que le toca, el organismo recibe la parte `nivel / 14`. Es la «fotosíntesis tipo F1» de la nota. |
| Sin efecto | `4012` | `0130211002031` | Nada. Es la vara de medir. |

La capacidad sin efecto tiene las mismas letras que la fotosíntesis en otro orden, así que es
igual de probable que aparezca por azar. El orden está elegido de modo que ningún código aparezca
dentro de la otra secuencia, ni al derecho ni al revés: tener una no da ni quita la otra.

**Nivel de una capacidad** en un cromosoma (regla de la nota). El cromosoma se lee hacia delante,
empezando en cada una de sus posiciones y dando la vuelta al llegar al final. Donde aparece el
código:

- por el código, 1 punto;
- cada una de las 13 letras siguientes que coincide con la secuencia de nivel suma la **prima**,
  que empieza valiendo 1;
- cada una que no coincide no suma nada y deja la prima en la mitad;
- cuando la prima baja de 0,01 (a la séptima letra fallada) se deja de contar.

Sin el código, el nivel es 0. Con las 17 letras, 14. Si el código aparece en varios sitios, vale la
copia de más nivel. Ejemplo de la nota: `1024 1043100101103` frente a `1024 1023100201103` da
1 + 2 + 4 · 0,5 + 5 · 0,25 = 6,25.

### Cómo se traduce a lo que ya tiene el motor

- La cifra `fotosintesis` del experimento 6 vale `100 · nivel / 14`, y la luz del paso 1 del turno
  se multiplica por `fotosintesis / 100`, como allí. Sin el código no se recibe luz.
- La cifra `neutra` vale `100 · nivel / 14` de la capacidad sin efecto. No interviene en nada.
- El ataque y la defensa valen 0 en todos: nadie ataca a nadie.
- Las cifras **no suman 100**: cada una depende solo de su trozo de cromosoma.
- Al encender el cromosoma, `capacidades` pasa a `absolutas`, `caracteristicaNeutra` a `si`, y
  `parentesco`, `tiposAtaque`, `eleccionAtaque` y `cadenaTrofica` a sus valores apagados. Así la
  app enseña la fotosíntesis y la cifra sin efecto con lo que ya tenía para el experimento 6.
- **Reproducirse no es una capacidad**: cualquiera cría si junta energía, como siempre.

**Cuánta fotosíntesis hace falta para vivir.** Con la luz uniforme cada organismo recibe por ciclo
`ganancia/2 · nivel/14` y gasta `mantenimiento + costeCapacidad · capacidad`. Con la base de
abajo (gasto 1,01) cubre gastos si su nivel pasa de `28,28 / ganancia`: 7,07 con luz 4.

### Herencia y mutación

- La cría lleva el cromosoma de su progenitor. Después, **cada letra cambia con probabilidad
  `mutacionLetra`** (0,002: se vuelve a sortear una letra cada tres o cuatro nacimientos). La letra
  nueva se sortea con las frecuencias de arriba, así que puede salir la misma que había.
- En vez de tirar un dado por letra, se sortea a cuántas letras está la siguiente que muta
  (una geométrica); da lo mismo y gasta menos azar. Con `mutacionLetra = 0` no se gasta ninguno.
- **Control sin herencia** (`herenciaCromosoma = no`): la cría recibe un cromosoma nuevo al azar,
  letra a letra, en vez del de su progenitor. Los clones del arranque, también.
- El nivel se vuelve a leer en cada nacimiento en que cambia alguna letra.

### Lo demás del organismo, fijo

En la base, todos los organismos son iguales en lo que no es el cromosoma, y esos genes no mutan:
inmóviles (velocidad 0), capacidad 500, umbral de reproducción 180 y reserva al nacer 70
(`sigmaVelocidad = 0`, `sigmaLog = 0`, y el mínimo y el máximo de cada rango de siembra iguales).
Son el centro, en escala logarítmica, de los rangos de siembra de los experimentos anteriores,
redondeado. Motivo: un organismo sembrado empieza con una energía igual a su umbral, así que con
umbrales distintos duraría más el de umbral alto y no el de mejor cromosoma.

### La reposición: organismos al azar y clones

Se apoya en la fase de arranque del experimento 6 (`poblacionArranque`, `diasEstablesArranque`).
Al sembrar, la población se completa con organismos al azar hasta `poblacionArranque`. Después, al
principio de cada día, si hay menos organismos que `poblacionArranque` y faltan `n`:

1. Entran `n` organismos **al azar**, cada uno con un cromosoma sorteado letra a letra, en
   casillas libres al azar. Cada uno es un **fundador** nuevo.
2. Con `clonesArranque = si` (la reposición de la nota), entran además `n` **clones**. Cada clon
   copia a un organismo elegido al azar entre los que ya estaban vivos antes de reponer (se puede
   repetir): mismos genes, su cromosoma con las mutaciones de un nacimiento y el mismo fundador.
   Entra en una casilla libre al azar. Si no había nadie vivo, no hay clones.

Todos entran con la energía de un sembrado: su umbral de reproducción. La población puede quedar
por encima de `poblacionArranque` (hasta el doble).

**Por qué importa la clonación.** Quien no cubre gastos muere de hambre, pero quien tiene algo de
fotosíntesis tarda más en morir, sigue vivo más días y por tanto se le clona más veces. Es
selección por duración, sin que nadie haya criado todavía.

**Cuándo acaba el arranque.** Como en el experimento 6, cuando pasan `diasEstablesArranque` (30)
comprobaciones diarias seguidas sin que haya hecho falta reponer. Con cromosoma se exige además que
**haya nacido alguien desde la última reposición**. Sin esa condición acabaría en falso: un
organismo con nivel 6,9 con luz 4 pierde tan poca energía que tarda meses en morir, y una
población de ellos aguanta 30 días sin reponer sin que ninguno críe. Un nacimiento, en cambio,
solo puede venir de un organismo que cubre gastos: los sembrados y los clones empiezan con la
energía justa del umbral y solo la superan si ganan más de lo que gastan.

### Contabilidad

- `mundo.cont.clonados`: clones añadidos por la reposición. `repuestos` cuenta solo los organismos
  al azar (los del instante 0 incluidos). La energía con que entran unos y otros va a
  `energiaRepuestos`, y el balance de energía es el del experimento 6.
- Cada organismo lleva `fundador`: el número de orden del organismo al azar del que desciende
  (por nacimientos o por clonación). `mundo.nFundadores` es cuántos se han creado.
- **Distancia genética** entre dos organismos (definición de la nota): la fracción de posiciones
  del cromosoma en que tienen letras distintas. Entre dos cromosomas al azar vale de media
  `1 − Σ frecuencia²` = 70,2 %. (La nota dice 80 %, que es el valor con cinco letras igual de
  probables.)

### Parámetros nuevos

| Parámetro | Por defecto | Qué es |
|---|---|---|
| `cromosoma` | `no` | `si` enciende todo lo de esta ficha |
| `longitudCromosoma` | 150 | letras del cromosoma |
| `mutacionLetra` | 0,002 | probabilidad de que cambie cada letra en un nacimiento o en un clon |
| `herenciaCromosoma` | `si` | `no`: la cría y el clon reciben un cromosoma al azar (control) |
| `clonesArranque` | `si` | `no`: la reposición solo añade organismos al azar. Solo cuenta con cromosoma |
| `semillaCodigo` | 0 | 0: las secuencias de la nota. Otro número: secuencias sorteadas con él |

Con `semillaCodigo` distinto de 0, las 17 letras de la fotosíntesis se sortean con las frecuencias
de las letras, usando un generador propio que no toca el de la simulación. La capacidad sin efecto
son esas mismas letras barajadas (las 4 del código entre sí y las 13 del nivel entre sí), con la
misma condición de que ningún código aparezca dentro de la otra secuencia.

### Decisiones

| Decisión | Quién | Por qué |
|---|---|---|
| Letras 0-4 con frecuencias 40/30/20/9/1, cromosoma circular de 150, código de 4 letras y 13 de nivel, prima que se reduce a la mitad con cada fallo, secuencia `1024 1023100201103` | Juan Luis, nota «Código genético multifunción» | Es el experimento |
| Reposición con tantos clones como organismos al azar | Juan Luis, la misma nota; confirmado el 2026-12-25 | Es el experimento. Se puede apagar para ver si hace falta |
| Una sola capacidad útil (la fotosíntesis) y otra sin efecto | Acordado con Juan Luis, 2026-12-25 | La versión más sencilla que responde a si la vida se enciende. El movimiento, en un mundo sin estaciones, solo cuesta |
| Reproducirse viene dado; no es una capacidad | Acordado, 2026-12-25 | Si lo fuera, los que hacen fotosíntesis pero no crían no morirían nunca (sin vecinos no hay muerte al azar) y llenarían el cupo de la reposición |
| Los demás genes, fijos e iguales para todos | Acordado, 2026-12-25 | Que lo único que varíe y se herede sea el cromosoma |
| Capacidad 500, umbral 180 y reserva al nacer 70 | Claude, revisable | El centro de los rangos de siembra de los otros experimentos |
| La cifra del motor es `100 · nivel / 14` | Claude, revisable | Lo más simple: con el nivel máximo se recibe toda la luz |
| Solo se lee hacia delante, y con varias copias vale la mejor | Claude, revisable | Las cuatro lecturas y la suma de copias quedan para después |
| Solo mutación de una letra, 0,002 por letra y nacimiento | Claude, revisable | Las mutaciones de copiar e intercambiar trozos quedan para después. El valor es un parámetro |
| El clon copia los genes sin mutarlos y muta solo el cromosoma | Claude, revisable | En la base no hay otros genes que muten |
| El arranque no acaba sin un nacimiento desde la última reposición | Claude | Evita que acabe en falso con una población que dura pero no cría |
| La capacidad sin efecto son las letras de la fotosíntesis en otro orden | Claude | Que las dos sean igual de probables por azar |
| Tabla del código como un número (`semillaCodigo`) y no como texto | Claude, revisable | Los parámetros del motor son números u opciones |
| Base sin ciclos de luz (`modoLuz = uniforme`) y con `ganancia = 4` | Claude, revisable | Es la base del experimento 6. Con luz 4 solo vale 1 de cada 100 000 cromosomas al azar, que es el caso interesante |

## Cómo repetirlo

**En la app:** selector «Experimento» → «8 · Cromosoma circular». El mapa en color RGB enseña la
fotosíntesis en verde (negro: sin el código; verde vivo: nivel alto), y la pestaña «Capacidades»,
la fotosíntesis media y la cifra sin efecto. Al principio se ven puntos que aparecen y desaparecen
(los organismos al azar y los clones, que mueren de hambre en dos días); cuando alguno llega a
cubrir gastos, su mancha verde crece hasta llenar el tablero. El grupo «Cromosoma circular» del
panel tiene los parámetros nuevos.

**Sin interfaz**, con `herramientas/cromosoma.mjs`. El `parametros.json` de esta carpeta es la
base: tablero de 128 × 64, sin ciclos de luz, `ganancia = 4`, cromosoma de 150 letras, organismos
inmóviles con los demás genes fijos, sin siembra por densidad y arranque con 500 organismos. Casi
todo se ha hecho en un tablero de 64 × 32 (cuatro veces más rápido), con el arranque a 125 para
mantener la misma densidad:

```
P=experimentos/08-cromosoma-circular/parametros.json
PEQ="columnas=64 filas=32 poblacionArranque=125"
COMUN="--parametros $P --hilos 3 --semillas 1,2,3,4,5,6 --anios 20 --despues 1"
```

`--anios 20` es el máximo que se simula; `--despues 1` para cada semilla un año después de que
acabe su arranque, que es cuando ya no hay más que ver de cómo se enciende. `--hilos` es cuántas
semillas se simulan a la vez: no cambia ningún resultado.

**Ojo con `zsh`** (la terminal por defecto de macOS): no parte `$PEQ` ni `$COMUN` en palabras, la
herramienta recibe un solo argumento que no entiende y **simula el tablero grande sin avisar**.
Hay que ejecutar las órdenes en `bash`, o escribir antes `setopt shwordsplit`. La cabecera del
informe dice el tablero que se ha simulado de verdad: conviene mirarla.

| Nº | Orden | Salida en `resultados/` |
|---|---|---|
| 1 | `node herramientas/cromosoma.mjs $COMUN $PEQ ganancia=G`, con G = 20, 10, 6, 4, 3, 2.4 y 2.1 | `luz-gG.txt` |
| 2 | la 1 con `clonesArranque=no`, con G = 20, 10, 6 y 4 | `sin-clones-gG.txt` |
| 3 | la 1 con `herenciaCromosoma=no`, con G = 20, 10, 6 y 4 | `sin-herencia-gG.txt` |
| 4 | `node herramientas/cromosoma.mjs $COMUN $PEQ semillaCodigo=T`, con T = 1 a 6 | `tabla-T-g4.txt` |
| 5 | `node herramientas/cromosoma.mjs $COMUN $PEQ mutacionLetra=M`, con M = 0.0005, 0.008 y 0.03 | `mutacion-M-g4.txt` |
| 6 | `node herramientas/cromosoma.mjs --parametros $P --hilos 3 --semillas 1,2,3,4 --anios 20 --despues 1` | `tablero-grande-g4.txt` |
| 7 | `node herramientas/cromosoma.mjs --parametros $P --hilos 3 --semillas 1,2,3,4 --anios 40 --muestra 20 --salida experimentos/08-cromosoma-circular/resultados/largo-g4.csv $PEQ` | `largo-g4.txt` y `.csv` |
| 8 | la 7 con `mortalidad=3.5e-5` al final y `largo-recambio-g4.csv` en `--salida` | `largo-recambio-g4.txt` y `.csv` |
| 9 | `node herramientas/cromosoma-al-azar.mjs --parametros $P` | `al-azar.txt` |

La orden 9 no simula nada: calcula uno de cada cuántos cromosomas al azar llega al nivel que hace
falta con cada luz. Las imágenes de la descripción de la app salen de
`node herramientas/graficas-cromosoma.mjs` (las gráficas, a partir de estos informes) y de
`node herramientas/capturas.mjs --parametros $P --fechas 0.1,0.23,0.3,2 --color rgb --escala 4 --salida experimentos/08-cromosoma-circular/imagenes/mapa-rgb`
(los mapas).

Cómo leer los informes. Los días se cuentan desde 0. «primer nac.» es el día del primer
nacimiento: como solo cría quien cubre gastos, es el día en que la vida se enciende. «creados»
son los organismos que la reposición había creado hasta ese día, entre los sorteados y los clones
(los del instante 0 incluidos). «fin arranque» es el día en que el motor deja de reponer. «fundador» es el día en que se creó el
organismo al azar del que desciende el primer nacido, y «días clon.», los días que ese linaje pasó
sin criar, mantenido solo por la clonación. La cabecera da la referencia: de 20 000 cromosomas al
azar, cuántos traen el código y cuántos llegan al nivel que hace falta con esa luz.

## Resultados

Todo en el tablero de 64 × 32 con arranque de 125, seis semillas (1 a 6) y la secuencia de la nota,
salvo donde se diga. «Se enciende» quiere decir que acaba el arranque: la población pasa 30 días
sin que haga falta reponer y habiendo criado. De cada cifra se da la mediana de las semillas y,
entre paréntesis, la menor y la mayor.

### Lo que da el azar solo

Cálculo, sin simular (`al-azar.txt`). El código `1024` lo trae el 3,5 % de los cromosomas al azar,
y con él un nivel medio de 1,8. Llegar al nivel que hace falta es mucho más raro, y más cuanto
menos luz:

| Luz | Nivel necesario | Cromosomas al azar que lo alcanzan |
|---|---|---|
| 20 | más de 1,41 | 1 de cada 46 |
| 10 | más de 2,83 | 1 de cada 202 |
| 6 | más de 4,71 | 1 de cada 3 330 |
| 4 (la base) | más de 7,07 | 1 de cada 99 600 |
| 3 | más de 9,43 | 1 de cada 1,65 millones |
| 2,4 | más de 11,8 | 1 de cada 34 millones |
| 2,1 | más de 13,5: las 17 letras | 1 de cada 1 030 millones |

La referencia sorteada de la cabecera de los informes coincide donde hay casos bastantes: de
20 000 cromosomas, 440 con luz 20 (1 de cada 45) y 93 con luz 10 (1 de cada 215).

### Con herencia y clones: la luz (`luz-gG.txt`)

| Luz | Se enciende | Día del primer nacimiento | Organismos creados hasta entonces | Al azar haría falta | Nivel medio un año después |
|---|---|---|---|---|---|
| 20 | 6 de 6 | 0 (0 a 0) | 125 (125 a 125) | 46 | 3,3 |
| 10 | 6 de 6 | 1 (0 a 2) | 246 (125 a 371) | 202 | 4,1 |
| 6 | 6 de 6 | 29,5 (0 a 389) | 1 390 (125 a 6 193) | 3 330 | 5,9 |
| 4 | 6 de 6 | 276 (101 a 1 803) | 6 551 (4 311 a 12 843) | 99 600 | 8,6 |
| 3 | 6 de 6 | 334 (165 a 1 055) | 14 658 (7 949 a 40 947) | 1,65 millones | 11,6 |
| 2,4 | 6 de 6 | 847 (251 a 2 803) | 44 989 (15 432 a 119 440) | 34 millones | 12,5 |
| 2,1 | 3 de 6 en 20 años | 3 120 (778 a 4 468) | 104 059 (41 348 a 307 130) | 1 030 millones | 14 |

«Organismos creados» cuenta los sorteados y los clones, más o menos mitad y mitad. Con luz 20 y 10
alguno de los 125 primeros ya cubre gastos y no hay nada que explicar. Desde luz 4 hacia abajo, la
vida se enciende con muchos menos organismos de los que harían falta sorteando: 15 veces menos con
luz 4, 110 con luz 3, 760 con luz 2,4 y, en las tres semillas que se encienden con luz 2,1, unas
10 000 veces menos.

Cómo ocurre, con luz 4 o menos:

- **El linaje que acaba criando existía mucho antes de criar.** Desciende de un organismo al azar
  que no cubría gastos, y pasó una mediana de 275 días (de 61 a 1 506) con luz 4 sin que ninguno
  criara, mantenido solo por la clonación y mejorando por mutación. Con luz 3 son 267 días; con
  2,4, 567; con 2,1, 604.
- **El primero que cría tiene el nivel justo.** Con luz 4, entre 7,25 y 8,88 (hace falta más de
  7,07); con luz 3, entre 9,5 y 13; con 2,4, entre 12 y 13; con 2,1, 14.
- **Toda la población desciende de un solo organismo al azar.** Un año después queda un único
  fundador con descendientes en todas las semillas con luz 4, 3, 2,4 y 2,1. Con luz 20 quedan de 2
  a 6 y con luz 10 y 6, de 1 a 3. La distancia genética media es del 1 % al 5 % donde hay un solo
  fundador (entre dos cromosomas al azar, 70 %).
- **Las tres semillas que no se encienden con luz 2,1** acaban con unos 130 organismos de nivel
  13: tienen 16 de las 17 letras y les falta la última, un 3, que sale el 9 % de las veces. No ha
  nacido ninguno. Ver «la trampa de los casi viables» en «Notas y límites».

### Sin clones (`sin-clones-gG.txt`)

| Luz | Se enciende | Día del primer nacimiento | Organismos creados hasta entonces (todos al azar) | Con clones |
|---|---|---|---|---|
| 20 | 6 de 6 | 0 (0 a 0) | 125 (125 a 125) | 125 |
| 10 | 6 de 6 | 1 (0 a 2) | 186 (125 a 248) | 246 |
| 6 | 6 de 6 | 24 (0 a 87) | 1 568 (125 a 5 357) | 1 390 |
| 4 | 6 de 6 | 1 074 (277 a 4 879) | 65 590 (17 059 a 298 633) | 6 551 |

Sin clones también se enciende, pero con luz 4 es esperar a que salga el cromosoma bueno: la
mediana de 65 590 es la que corresponde a sortear con 1 acierto de cada 99 600 (mediana esperada,
69 000). Los clones lo dejan en la décima parte. Con luz 6 o más no se nota diferencia.

### Sin herencia (`sin-herencia-gG.txt`)

La cría y el clon reciben un cromosoma al azar en vez del de su progenitor.

| Luz | Se enciende | Qué queda |
|---|---|---|
| 20 | 6 de 6 (día 76, de 68 a 91) | Unos 1 500 organismos un año después, y creciendo. Nivel medio 1,9, de 23 a 38 fundadores, distancia genética 70 % |
| 10 | 6 de 6 (día 535, de 506 a 606) | Unos 150 organismos, creciendo despacio. Nivel medio 3,0 |
| 6 | 0 de 6 en 20 años | De 74 a 97 organismos, con 232 000 sorteados y otros tantos clones por semilla, y 248 000 nacimientos entre las seis |
| 4 | 0 de 6 en 20 años | De 7 a 21 organismos, con 407 000 sorteados y otros tantos clones por semilla |

Con mucha luz hay población aunque no haya herencia: salen tantos cromosomas válidos por azar que
los pocos que cubren gastos crían lo bastante para reponerse. Pero no mejora: el nivel medio se
queda en el de un cromosoma válido al azar (1,9 con luz 20 y 3,0 con luz 10, frente a 3,3 y 4,1
con herencia), y los organismos son tan distintos entre sí como dos cromosomas al azar. Con luz 6
o menos no se enciende nunca.

### La capacidad sin efecto

Un año después de encenderse, en las 39 semillas encendidas de `luz-gG.txt` la capacidad sin
efecto está en menos del 1 % de los organismos en 38. En la que queda (luz 2,4, semilla 3) la
tiene el 89 %, con nivel 3,3: la llevaba el fundador. Es lo esperable: la trae el 3,5 % de los
cromosomas al azar, o sea, 1 fundador de cada 28. Lo mismo pasa en `sin-clones-g4.txt`, semilla 1
(94 %, nivel 1,0).

Con otras tablas de código, en las que el código es más corriente, casi todos la tienen, pero su
nivel se queda entre 1 y 4,5, como al azar, mientras el de la fotosíntesis pasa de 7.

### Otras tablas de código (`tabla-T-g4.txt`, luz 4)

Secuencias sorteadas con las frecuencias de las letras. Son más corrientes que la de la nota,
cuyo código lleva un 4 (la letra del 1 %).

| `semillaCodigo` | Secuencia | Cromosomas al azar con el código | Se enciende | Día del primer nacimiento | Organismos creados hasta entonces |
|---|---|---|---|---|---|
| 0 (la nota) | `1024 1023100201103` | 3,5 % | 6 de 6 | 276 (101 a 1 803) | 6 551 |
| 1 | `1302 1010322000023` | 28 % | 6 de 6 | 247 (9 a 415) | 3 616 |
| 2 | `3101 0020110202011` | 39 % | 6 de 6 | 14 (8 a 1 008) | 806 |
| 3 | `1120 0001002311000` | 66 % | 6 de 6 | 0 (0 a 20) | 125 |
| 4 | `2000 1203021022001` | 86 % | 6 de 6 | 88 (0 a 296) | 2 302 |
| 5 | `3202 0000101202000` | 19 % | 6 de 6 | 26 (5 a 1 116) | 1 242 |
| 6 | `2322 0431111230110` | 10 % | 6 de 6 | 1 009 (267 a 3 416) | 19 384 |

Se enciende con todas. La de la nota no es de las fáciles: solo la 6, que también lleva un 4,
tarda más.

### La tasa de mutación (`mutacion-M-g4.txt`, luz 4)

| `mutacionLetra` | Letras que cambian por nacimiento | Se enciende | Día del primer nacimiento | Organismos creados hasta entonces | Nivel medio un año después | Distancia genética |
|---|---|---|---|---|---|---|
| 0,0005 | 0,05 | 6 de 6 | 1 036 (61 a 4 365) | 17 202 | 7,9 | 0,1 % a 0,9 % |
| 0,002 (la base) | 0,2 | 6 de 6 | 276 (101 a 1 803) | 6 551 | 8,6 | 1,5 % a 4,7 % |
| 0,008 | 0,8 | 6 de 6 | 123 (24 a 754) | 5 194 | 9,9 | 8,7 % a 16 % |
| 0,03 | 3 | 6 de 6 | 74 (54 a 119) | 3 193 | 9,7 | 28 % a 40 % |

(«Letras que cambian» es `150 · mutacionLetra · 0,70`: tres de cada diez veces la letra sorteada
es la misma que había.) En este intervalo, más mutación enciende antes. Ni con tres letras
cambiadas por nacimiento se pierde el gen.

### El tablero grande (`tablero-grande-g4.txt`)

La base tal cual: 128 × 64, arranque de 500, semillas 1 a 4. Se enciende en las 4. Primer
nacimiento el día 60 (41 a 104), con 10 462 organismos creados (8 720 a 18 550). Con cuatro veces
más organismos por día tarda la cuarta parte en días, y crea más o menos los mismos.

### Cuarenta años (`largo-g4`, `largo-recambio-g4`)

Luz 4, tablero de 64 × 32, semillas 1 a 4, sin parar al acabar el arranque.

| | Mortalidad de la base (3,5 · 10⁻⁶) | Diez veces más (3,5 · 10⁻⁵) |
|---|---|---|
| Población el año 40 | 2 048 en las cuatro: tablero lleno | 2 046 a 2 048 |
| Nivel medio el año 4 | 9,1 | 8,2 |
| Nivel medio el año 20 | 9,1 | 11,0 |
| Nivel medio el año 40 | 9,1 (7,5 a 10,6) | 11,5 (10,6 a 12,1) |
| Mayor nivel el año 40 | 10,5 a 14 | 13 a 14; la secuencia entera en 3 de 4 |
| Distancia genética el año 40 | 10 % a 13 % | 42 % a 47 % |
| Capacidad sin efecto | menos del 2 % la tiene | menos del 4 % |

La población dura los 40 años sin siembra en las ocho ejecuciones. Con la mortalidad de la base,
el nivel medio no se mueve desde que el tablero se llena. Con diez veces más, sigue subiendo
durante los 40 años, cada vez más despacio.

Con más mortalidad, las primeras letras del gen quedan fijadas (las cinco primeras de las 13 de
nivel, en el 99 % o más de los organismos en las cuatro semillas) y las últimas no (la última,
entre el 0 % y el 72 %): son las que menos puntos dan, porque valen la mitad por cada fallo
anterior. Mientras, el resto del cromosoma se va diferenciando: dos organismos difieren ya en el
44 % de las letras, y siguen teniendo el mismo gen.

## Hallazgos

- **8.1. La vida se enciende sola.** Con la base (luz 4), en las 6 semillas del tablero pequeño y
  en las 4 del grande: aparece una población que cría y se mantiene sin reponer, y dura al menos
  40 años. Un cromosoma al azar cubre gastos 1 vez de cada 99 600; hicieron falta 6 551 organismos
  (mediana), 15 veces menos.
- **8.2. Cuanto más improbable, más se nota la selección.** Con luz 3 hacen falta 110 veces menos
  organismos que sorteando; con luz 2,4, 760 veces menos. Con luz 2,1, que exige las 17 letras
  exactas (1 cromosoma de cada 1 030 millones), se enciende en 3 de 6 semillas en 20 años, tras
  crear unos 100 000 organismos.
- **8.3. Hace falta herencia.** Sin ella, con luz 6 o menos no se enciende en ninguna semilla en
  20 años. Con luz 20 y 10 sí queda una población, porque salen muchos cromosomas válidos por
  azar, pero no mejora: su nivel medio es el de un cromosoma válido al azar.
- **8.4. La clonación de la nota no es imprescindible, pero ahorra diez veces.** Sin clones
  también se enciende con luz 4, con 65 590 organismos en vez de 6 551: los que corresponden a
  esperar el cromosoma bueno. Con clones, el linaje que acaba criando pasa antes una mediana de 275
  días sin criar, mejorando por mutación mientras la clonación lo mantiene.
- **8.5. Toda la población desciende de un solo organismo al azar** cuando la luz es poca (4 o
  menos): un único fundador en todas las semillas.
- **8.6. Lo que no sirve no se selecciona.** La capacidad sin efecto, igual de probable que la
  fotosíntesis, solo está en la población cuando la traía el fundador (1 semilla de 39), y su
  nivel no sube.
- **8.7. Con el tablero lleno la mejora se para, salvo que haya recambio.** Con la mortalidad de
  la base el nivel medio se queda en 9,1 del año 2 al 40. Con diez veces más mortalidad sube de
  8,2 (año 4) a 11,5 (año 40) y aparece la secuencia entera en 3 de 4 semillas.
- **8.8. El gen se conserva y el resto del cromosoma deriva.** A los 40 años con más mortalidad,
  dos organismos difieren en el 44 % de sus letras, y las cinco primeras letras de nivel del gen
  las tiene el 99 % o más.
- **8.9. No depende de la secuencia ni de la tasa de mutación.** Se enciende con las seis tablas
  sorteadas y con mutaciones de 0,0005 a 0,03 por letra; con más mutación, antes.

## Notas y límites

- **La trampa de los casi viables.** Un organismo al que le falta muy poco para cubrir gastos
  tarda semanas en morir. Si la población se llena de ellos, no hace falta reponer; sin reposición
  no hay clones, y sin clones ni nacimientos no hay mutación. El avance se para hasta que mueren.
  Explica las esperas más largas (los 1 506 días de la semilla 5 con luz 4) y las tres semillas sin
  encender con luz 2,1, paradas a una letra del final. Es una consecuencia de la regla de
  reposición de la nota, no un fallo.
- **Por qué se para la mejora con el tablero lleno** (8.7) no está medido. Lo más probable: todos
  los que cubren gastos tienen la reserva llena y crían en cuanto queda un hueco, así que tener
  más nivel apenas da ventaja; con más muertes hay más huecos y cuenta quién repone antes la
  energía.
- **«Organismos creados» compara cosas algo distintas.** Los clones no son sorteos nuevos, y el
  cálculo de «al azar haría falta» es la media de sorteos necesarios, no la mediana (la mediana es
  0,69 veces la media). Las diferencias que se comentan son de 15 veces en adelante.
- **Seis semillas por caso** (cuatro en el tablero grande y en las de 40 años). Las medianas de
  días tienen mucho margen: con luz 4 van de 101 a 1 803.
- **Los 20 años son un límite de la ejecución**, no del modelo: las tres semillas de luz 2,1 que no
  se encienden podrían hacerlo después.
- **Con una sola capacidad útil no puede salir más que una forma de vida.** El experimento
  responde a si la vida se enciende; no a si después aparecen formas distintas.
- **La energía de los organismos creados es un regalo.** Cada sorteado y cada clon entra con 180
  de energía. Mientras dura el arranque, el mundo recibe energía de fuera; después, solo luz.
- El motor y las herramientas están en la rama `experimento-8`. Tests: `tests/cromosoma.test.js`
  (40, con la huella de replicabilidad de este experimento).

## Lo que queda para después

Con una sola capacidad útil no puede salir biodiversidad: todos acaban siendo la misma planta.
Esta versión responde a si la vida se enciende, no a si después surgen formas de vida distintas.
Lo que la nota trae de más, en el orden en que parece razonable añadirlo (propuesta de Claude,
vista con Juan Luis el 2026-12-25):

1. **Movimiento** (el nivel da la velocidad) y **las cuatro lecturas** del cromosoma (al derecho,
   al revés, las posiciones impares y, al revés, las múltiplos de 3). Con una sola capacidad, las
   lecturas solo multiplican las oportunidades de que aparezca el código; hacen falta dos
   capacidades para que una misma letra sirva a dos cosas.
2. **Ataque y defensa por niveles**, con el combate del experimento 6, que ya está hecho. Aquí
   puede haber quien viva sin fotosíntesis.
3. **Duplicación de genes** (sumar las copias en vez de quedarse con la mejor) y las mutaciones de
   copiar e intercambiar trozos, que van juntas.
4. **Discapacidades**: una fila más de la tabla, con efecto negativo.
5. **Envejecimiento** por mutaciones acumuladas en vida, y zonas con más mutación (característica
   9 de [FILOSOFIA.md](../../FILOSOFIA.md)).
6. **Ataque y defensa por secuencias**, y capacidades con parámetros (la temperatura óptima).
7. **Sexo**: recombinación y rechazo de pareja (característica 7). Va lo último porque el motor no
   tiene crías de dos progenitores.

Tampoco se ha hecho, y sería barato: que los demás genes (capacidad, umbral, reserva) evolucionen
a la vez que el cromosoma (basta con abrir sus rangos de siembra y poner `sigmaLog` mayor que 0), y
probar con día y noche o con estaciones.
