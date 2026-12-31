# Experimento 8: cromosoma circular

**Característica:** 5, orden a partir del caos ([FILOSOFIA.md](../../FILOSOFIA.md)). La segunda
parte y la tercera, la 1, biodiversidad.

**Estado (2026-12-25): hecho. Motor, tests, herramientas, interfaz y resultados (ver «Resultados» y
«Hallazgos»).** Con el cromosoma apagado, que es como está por defecto, los experimentos
anteriores dan lo mismo, número a número. Está en `main` desde el 2026-12-25.

**La [segunda parte](#segunda-parte-varias-capacidades-que-compiten-por-el-cromosoma)** (ataque,
defensa, movilidad y reproducción leídos del mismo cromosoma) está hecha y en `main` desde el
2026-12-25, con su propia entrada en el selector de la app.

**La [tercera parte](#tercera-parte-un-biotopo-que-no-es-igual-en-todas-partes)** (tóxicos en unas
zonas del tablero y no en otras) está hecha y en `main` desde el 2026-12-26, también con entrada propia.
Los nutrientes repartidos de forma desigual, con su tanda leída el 2026-12-30 (hallazgos 8.42 a 8.45, sin revisar por Juan Luis).

**La [réplica de la «puerta trasera»](replica-puerta-trasera/REPLICA.md)** (característica 12) comprueba, con criterios escritos antes de simular y 25 mundos nuevos, la
salida del tope que contó el artículo [«Callejones con puerta trasera»](../../articulos/callejones-evolutivos/index.html). No comprueba lo demás que cuenta: la convivencia de tres formas de vida y los linajes duraderos de cazadores. Hecha el 2026-12-28 (hallazgos 8.P1 a 8.P5).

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

La primera parte es la versión más sencilla, acordada con Juan Luis el 2026-12-25: una sola
capacidad útil. La segunda añade cuatro capacidades más, y la tercera, tóxicos y
nutrientes. Lo demás que trae la nota está en «Lo que
queda para después».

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
  `tiposAtaque`, `eleccionAtaque` y `cadenaTrofica` a sus valores apagados (y `parentesco`, salvo
  con el ataque de la segunda parte encendido). Así la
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
vida se enciende con muchos menos organismos de los que harían falta sorteando: dividiendo la
columna de «al azar» (que es una media) entre la mediana, 15 veces menos con luz 4, 110 con luz 3
y 760 con luz 2,4. Comparando media con media son 13, 88 y 690; y mediana con mediana, 10,5 con
luz 4. Con luz 2,1 hay que contar también las tres semillas que no se encienden: sale un encendido
por cada 330 000 organismos creados, unas 3 100 veces menos que sorteando.

Cómo ocurre, con luz 4 o menos:

- **El linaje que acaba criando existía mucho antes de criar.** Desciende de un organismo al azar
  que no cubría gastos, y pasó una mediana de 275 días (de 61 a 1 506) con luz 4 sin que ninguno
  criara, mantenido solo por la clonación y mejorando por mutación. Con luz 3 son 267 días; con
  2,4, 567; con 2,1, 604.
- **El primero que cría tiene el nivel justo.** Con luz 4, entre 7,25 y 8,88 (hace falta más de
  7,07); con luz 3, entre 9,5 y 13; con 2,4, entre 12 y 13; con 2,1, 14.
- **Toda la población desciende de un solo organismo al azar**, con clones y con esta secuencia.
  Un año después queda un único fundador con descendientes en todas las semillas con luz 4, 3, 2,4
  y 2,1. Con luz 20 quedan de 2 a 6 y con luz 10 y 6, de 1 a 3. La distancia genética media es del
  1 % al 5 % donde hay un solo fundador (entre dos cromosomas al azar, 70 %).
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
69 000). Los clones lo dejan en la décima parte (intervalo del 95 % del cociente, de 3,5 a 29).
Con luz 6 o más no se nota diferencia. Sin clones quedan dos fundadores o más en 2 de las 6
semillas con luz 4.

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
queda en 1,9 con luz 20 y 3,0 con luz 10, frente a 3,3 y 4,1 con herencia. Es incluso menos que el
de un cromosoma válido al azar (2,3 y 3,5 de media), porque muchos recién nacidos no son viables;
y los organismos son tan distintos entre sí como dos cromosomas al azar. Con luz 6 o menos no se
enciende nunca.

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

Se enciende con todas, pero el esfuerzo cambia mucho, de 125 a 19 384 organismos. La de la nota no
es de las fáciles: solo la 6, que también lleva un 4, tarda más. Con las tablas 2 a 5 el ahorro
frente al azar no se distingue de 1: ahí no se ve que la selección ayude a encender. Con ellas
quedan a veces dos fundadores o más (en las 6 semillas con la 3, en 2 con la 5 y en 1 con la 2 y
con la 4).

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
| Mayor nivel el año 40 | 10,5 a 14 | 13 a 14; la secuencia entera en 3 de 4 (en la base, en algún momento, en 2 de 4) |
| Distancia genética el año 40 | 10 % a 13 % | 42 % a 47 % |
| Capacidad sin efecto | menos del 2 % la tiene | menos del 4 % |

La población dura los 40 años sin siembra en las ocho ejecuciones. Con la mortalidad de la base,
el nivel medio no se mueve desde que el tablero se llena. Con diez veces más, sigue subiendo
durante los 40 años, cada vez más despacio. Más mortalidad es también más nacimientos: de 657 000
a 797 000 en 40 años, frente a unos 80 000 en la base.

Con más mortalidad, las primeras letras del gen quedan fijadas (las cinco primeras de las 13 de
nivel, en el 99 % o más de los organismos en las cuatro semillas) y las últimas no (la última,
entre el 0 % y el 72 %): son las que menos puntos dan, porque valen la mitad por cada fallo
anterior. Mientras, el resto del cromosoma se va diferenciando: dos organismos difieren ya en el
44 % de las letras, y siguen teniendo el mismo gen.

## Hallazgos

- **8.1. La vida se enciende sola.** Con la base (luz 4), en las 6 semillas del tablero pequeño y
  en las 4 del grande: aparece una población que cría y se mantiene sin reponer. Las cuatro que se
  siguieron 40 años, en el tablero pequeño, duraron todo ese tiempo. Un cromosoma al azar cubre
  gastos 1 vez de cada 99 600; hicieron falta 6 551 organismos (mediana), entre 10 y 13 veces
  menos que sorteando.
- **8.2. Cuanto más improbable, más se nota la selección.** Con luz 3 hacen falta unas 90 veces
  menos organismos que sorteando; con luz 2,4, unas 700. Con luz 2,1, que exige las 17 letras
  exactas (1 cromosoma de cada 1 030 millones), se enciende en 3 de 6 semillas en 20 años, tras
  crear unos 100 000 organismos; contando las que no, un encendido por cada 330 000.
- **8.3. Hace falta herencia.** Sin ella, con luz 6 o menos no se enciende en ninguna semilla en
  20 años. Con luz 20 y 10 sí queda una población, porque salen muchos cromosomas válidos por
  azar, pero no mejora: su nivel medio queda por debajo del de un cromosoma válido al azar.
- **8.4. La clonación de la nota no es imprescindible, y ahorra unas diez veces cuando el
  cromosoma bueno es raro (luz 4).** Sin clones también se enciende con luz 4, con 65 590
  organismos en vez de 6 551: los que corresponden a esperar el cromosoma bueno. Con clones, el
  linaje que acaba criando pasa antes una mediana de 275 días sin criar, mejorando por mutación
  mientras la clonación lo mantiene.
- **8.5. Toda la población desciende de un solo organismo al azar** cuando el cromosoma viable es
  muy raro: un único fundador en todas las semillas con luz 4 o menos, con clones y la secuencia
  de la nota.
- **8.6. Lo que no sirve no se selecciona.** La capacidad sin efecto, igual de probable que la
  fotosíntesis, solo está en la población cuando la traía el fundador (1 semilla de 39). Con otras
  tablas la lleva más del 80 % de la población en 23 de 36 semillas, y su nivel se queda entre 1 y
  4,4 (un año después de encenderse).
- **8.7. Con el tablero lleno la mejora se para, salvo que haya recambio.** Con la mortalidad de
  la base el nivel medio se queda en 9,1 del año 2 al 40. Con diez veces más mortalidad, y unas
  nueve veces más nacimientos, sube de 8,2 (año 4) a 11,5 (año 40). La secuencia entera aparece en
  los dos casos.
- **8.8. El gen se conserva y el resto del cromosoma deriva.** A los 40 años con más mortalidad,
  dos organismos difieren en el 44 % de sus letras, y las cinco primeras letras de nivel del gen
  las tiene el 99 % o más.
- **8.9. Se enciende con todas las secuencias y mutaciones probadas, pero el esfuerzo cambia
  mucho:** de 125 a 19 384 organismos creados según la secuencia, y de 17 202 a 3 193 al subir la
  mutación de 0,0005 a 0,03 por letra.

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
  0,69 veces la media). Por eso en los hallazgos se compara media con media.
- **Seis semillas por caso** (cuatro en el tablero grande y en las de 40 años). Las medianas de
  días tienen mucho margen: con luz 4 van de 101 a 1 803.
- **Los 20 años son un límite de la ejecución**, no del modelo: las tres semillas de luz 2,1 que no
  se encienden podrían hacerlo después.
- **Con una sola capacidad útil no puede salir más que una forma de vida.** El experimento
  responde a si la vida se enciende; no a si después aparecen formas distintas.
- **La energía de los organismos creados es un regalo.** Cada sorteado y cada clon entra con 180
  de energía. Mientras dura el arranque, el mundo recibe energía de fuera; después, solo luz.
- Tests: `tests/cromosoma.test.js` (40, con la huella de replicabilidad de este experimento).

## Segunda parte: varias capacidades que compiten por el cromosoma

**Característica:** 1, biodiversidad ([FILOSOFIA.md](../../FILOSOFIA.md)).

**Estado (2026-12-25): hecho y en `main`.** Motor, tests, herramienta de medida, gráficas,
entrada propia en el selector de la app, con su descripción, y resultados. Con las tres opciones nuevas
apagadas, que es como están por defecto, la primera parte da lo mismo número a número.

**En una frase:** las capacidades compiten por el sitio, pero esa competencia no da formas de vida
distintas que duren: con poco sitio todos conservan la fotosíntesis, y qué más se pierde depende de
la tabla de código (ver «Hallazgos de la segunda parte»).

Encargo de Juan Luis del 2026-12-25:

> De momento la única característica que hay disponible es la fotosíntesis. Hay que añadir más
> capacidades: ataque, defensa, movilidad, capacidad reproductiva (probabilidad de reproducirte
> cuando tienes suficiente reserva energética), etc. […] La idea es que tener una capacidad ocupa
> un espacio en el cromosoma que no podrá ser usado para otra capacidad (o sí podrá, pero no con
> tanta eficacia). Esa competencia de las capacidades puede dar lugar a biodiversidad. Eso es lo
> que quiero comprobar.

Es lo que dice la nota original: «Como el tamaño del genoma es limitado, un organismo no podrá
estar especializado en muchas capacidades a la vez».

### Preguntas

1. Con varias capacidades leídas del mismo cromosoma, ¿cuáles se seleccionan y cuáles no?
2. **¿Salen formas de vida distintas que conviven?** Por ejemplo, plantas que se defienden y
   cazadores que no hacen la fotosíntesis.
3. **¿Depende de que falte sitio en el cromosoma?** Es la hipótesis de Juan Luis. Cada capacidad
   entera ocupa 17 letras: en un cromosoma de 300 caben todas de sobra y en uno de 34, solo dos.
   Si la hipótesis es cierta, con cromosomas cortos tiene que haber más tipos que con largos.

### En qué cambia el modelo

Todo lo de la primera parte sigue igual. Lo nuevo son cuatro capacidades más, que se encienden
con tres parámetros. Con los tres en `no` (su valor por defecto) el motor hace lo mismo que en la
primera parte, número a número.

| Capacidad | Parámetro que la enciende | Código | Nivel | Qué hace |
|---|---|---|---|---|
| Ataque | `ataqueCromosoma` | `0214` | `0020011131230` | Es el ataque del experimento 6, con la cifra `100 · nivel / 14` |
| Defensa | `ataqueCromosoma` | `4210` | `1100103200123` | Es la defensa del experimento 6, con la cifra `100 · nivel / 14` |
| Movilidad | `movilidadCromosoma` | `1204` | `1303220100011` | Su velocidad es `velocidadCromosoma · nivel / 14` (0,5 con el nivel 14). Sin el código no se mueve |
| Reproducción | `reproduccionCromosoma` | `1240` | `3101001213020` | Pasado el umbral de reproducción, intenta criar en cada ciclo con probabilidad `probCriaSinCodigo + (1 − probCriaSinCodigo) · nivel / 14` |

- **El nivel se lee igual que el de la fotosíntesis**: 1 punto por el código y hasta 13 por las
  letras siguientes, de 0 a 14.
- **Las secuencias** son las letras de la fotosíntesis en otro orden, como la de la capacidad sin
  efecto: las seis son igual de probables por azar (el 3,5 % de los cromosomas de 150 letras trae
  cada código) y ningún código aparece dentro de otra secuencia, ni al derecho ni al revés. Con
  otra `semillaCodigo` se sortean de la misma manera; la fotosíntesis y la capacidad sin efecto de
  cada tabla son las mismas que en la primera parte.
- **Ataque y defensa.** Como en el experimento 6 con el combate determinista: en cada ciclo, quien
  tiene ataque prueba con probabilidad `frecuenciaAtaque` (0,05) una de las 8 casillas vecinas. Si
  hay alguien y su nivel de ataque es mayor que el nivel de defensa del otro, se lo come y gana la
  mitad de su reserva (`aprovechamientoPresa`). Con niveles iguales no pasa nada. En las
  corridas de esta ficha no hay gen de parentesco: se ataca también a los parientes. Desde el
  2026-12-26 se puede encender (ver [«Opción: umbral de parentesco»](#opción-umbral-de-parentesco)).
- **Movilidad.** Quien tiene velocidad salta a ciegas, como los errantes del experimento 1, y
  paga lo mismo que ellos: `costeMovimiento · velocidad³ · peso²` en cada ciclo. Con el nivel 1
  (velocidad 0,036) el coste es de 0,0006 por ciclo; con el nivel 14 (0,5), de 1,6, más de lo que
  da la luz. La velocidad de la cría sale de su propio cromosoma.
- **Reproducción.** En la primera parte, quien pasa del umbral intenta criar en todos los ciclos.
  Ahora lo intenta con una probabilidad que va de `probCriaSinCodigo` (0,002: una vez cada cinco
  días) sin el código a 1 con las 17 letras. Con solo el código (nivel 1) ya es 0,073.
- **Ninguna capacidad cuesta energía por tenerla.** Lo único que cuesta es moverse. El coste de
  tener una capacidad es el sitio: sus 17 letras no pueden ser a la vez las de otra.
- **Cuando falta sitio.** Dos capacidades pueden compartir letras si el final de una coincide con
  el principio de la otra, o tener una entera y de la otra solo el código y unas pocas letras: la
  regla del nivel da puntos por las que coincidan. Es el «sí podrá, pero no con tanta eficacia»
  del encargo, y sale de la regla del nivel, sin regla nueva.

**Parámetros nuevos**

| Parámetro | Por defecto | Qué es |
|---|---|---|
| `ataqueCromosoma` | `no` | `si`: el ataque y la defensa se leen del cromosoma |
| `movilidadCromosoma` | `no` | `si`: la velocidad se lee del cromosoma |
| `velocidadCromosoma` | 0,5 | velocidad con el nivel 14 de movilidad |
| `reproduccionCromosoma` | `no` | `si`: la probabilidad de intentar criar se lee del cromosoma |
| `probCriaSinCodigo` | 0,002 | probabilidad por ciclo de intentar criar sin el código de la reproducción |

Desde el 2026-12-26 se pueden leer también del cromosoma, cada una con su opción, el almacenamiento
(`almacenCromosoma`), el umbral de reproducción (`umbralCromosoma`), la energía que se da a la cría
(`reservaCromosoma`), la distancia de nacimiento (`distanciaCromosoma`) y la longevidad
(`longevidadCromosoma`). Las pidió Juan Luis («que más capacidades dependan del cromosoma»); la lista
concreta y los valores por defecto son de Claude, **sin revisar por Juan Luis**. En las corridas de
esta ficha están apagadas y no hay nada medido con ellas. Las reglas, en
[ESPECIFICACION.md](../../ESPECIFICACION.md).

**Decisiones**

| Decisión | Quién | Por qué |
|---|---|---|
| Las capacidades: ataque, defensa, movilidad y reproducción, y que compitan por el sitio del cromosoma | Juan Luis, 2026-12-25 | Es el experimento |
| La reproducción es la probabilidad de intentar criar cuando se tiene reserva suficiente | Juan Luis, 2026-12-25 | Es el experimento |
| Tener una capacidad no cuesta energía | Claude, revisable | Que el único coste sea el sitio, que es lo que se quiere comprobar |
| Sin el código de la reproducción se cría poco, pero se cría (0,002 por ciclo) | Claude, revisable | Con 0, quien hace la fotosíntesis y no cría no muere ni deja descendencia, llena el cupo de la reposición y el arranque se queda parado (lo que ya se preveía en la primera parte) |
| Probabilidad de criar y velocidad, en línea recta con el nivel | Claude, revisable | Lo más simple, como la fotosíntesis |
| Velocidad 0,5 con el nivel 14 | Claude, revisable | Es la mayor velocidad de siembra del experimento 1 |
| Combate determinista, intentos de ataque 0,05 por ciclo y aprovechamiento de la presa 0,5 | Claude, revisable | Los valores del experimento 6. El combate al azar es una variante |
| Las secuencias nuevas son las letras de la fotosíntesis en otro orden | Claude, revisable | Que todas las capacidades sean igual de probables por azar: lo que las distinga será la selección |
| Solo lectura hacia delante | Claude, revisable | Una regla nueva cada vez. Las cuatro lecturas de la nota son otra manera de que las capacidades compitan y quedan para después |
| Mortalidad de 3,5 · 10⁻⁵, diez veces la de la base | Claude, revisable | Con la de la base hay una generación al año y la mejora se para con el tablero lleno (hallazgo 8.7); con esta hay unas diez generaciones al año |
| La variable del experimento es la longitud del cromosoma | Claude, revisable | Es lo que pone o quita la competencia por el sitio sin tocar nada más |

### Corridas

La base de esta parte es la de la primera con las tres opciones encendidas y más mortalidad:

```
P=experimentos/08-cromosoma-circular/parametros.json
PEQ="columnas=64 filas=32 poblacionArranque=125"
CAP="ataqueCromosoma=si movilidadCromosoma=si reproduccionCromosoma=si mortalidad=3.5e-5"
COMUN="--parametros $P --hilos 6 --semillas 1,2,3,4,5,6 --anios 40"
```

Las mismas advertencias que en la primera parte: en `bash`, no en `zsh`. `R` es
`experimentos/08-cromosoma-circular/resultados`.

| Nº | Qué | Orden | Salida en `resultados/` |
|---|---|---|---|
| 10 | La longitud del cromosoma | `node herramientas/cromosoma-capacidades.mjs $COMUN --salida $R/capacidades-LN.csv $PEQ $CAP longitudCromosoma=N`, con N = 34, 51, 68, 102, 150 y 300 | `capacidades-LN.txt` y `.csv` |
| 11 | Combate al azar | la 10 con `combate=azar` al final y `capacidades-azar-LN.csv` en `--salida`, con N = 51 y 150 | `capacidades-azar-LN.txt` y `.csv` |
| 12 | Sin ataque ni defensa (control) | la 10 con `ataqueCromosoma=no` al final y `capacidades-sin-ataque-LN.csv` en `--salida`, con N = 51 y 150 | `capacidades-sin-ataque-LN.txt` y `.csv` |
| 13 | Tablero grande | `node herramientas/cromosoma-capacidades.mjs --parametros $P --hilos 6 --semillas 1,2,3,4 --anios 20 --salida $R/capacidades-grande-L51.csv $CAP longitudCromosoma=51` | `capacidades-grande-L51.txt` y `.csv` |
| 14 | Gráficas | `node herramientas/graficas-cromosoma-capacidades.mjs` | `imagenes/capacidades-*.svg` |

En un cromosoma de 34 letras caben 2 capacidades enteras; en uno de 51, 3; en uno de 68, 4; en
uno de 102, las 6 (contando la que no hace nada); en los de 150 y 300 sobra sitio. La 12 dice qué
parte de lo que salga se debe a que unos se comen a otros. La 13 usa la base tal cual (128 × 64,
arranque de 500).

**En la app:** selector «Experimento» → «8 · Segunda parte: capacidades que compiten por el
cromosoma». Carga `capacidades/parametros.json`: la base de esta parte con el tablero de 64 × 32,
51 letras y la semilla 1, que es la simulación de la gráfica de más abajo (en paz hasta el año 12
y «todos contra todos» hasta el 38). La longitud se cambia en «Letras del cromosoma», en el grupo
«Cromosoma circular» del panel. Con el mapa en color RGB, el rojo es el ataque, el verde la
fotosíntesis y el azul la defensa. La descripción que enseña la app es
`capacidades/descripcion.html`.

### Medidas, fijadas antes de mirar los resultados

Antes de fijarlas se hicieron cuatro pilotos de 10 a 12 años con la semilla 1 (cromosomas de 34,
51, 68 y 150 letras) para comprobar que el motor funcionaba y ver cuánto tardaba; de ellos salió
la medida de los brotes. Las corridas de la tabla se lanzaron después.

Se toma una muestra cada 20 días. El resumen de cada semilla es la media de sus muestras de la
segunda mitad (años 20 a 40), y el de cada caso, la media de las seis semillas con su error típico.

- **Tipo** de un organismo: qué capacidades tiene (nivel mayor que 0), sin contar la que no hace
  nada. Se escribe con una letra por capacidad o una raya: `FAD-R` hace la fotosíntesis, ataca,
  se defiende, no se mueve y tiene la capacidad de reproducirse.
- **Tipos presentes:** los que son al menos el 5 % de la población.
- **Número efectivo de tipos:** `1 / Σ fracción²`. Vale 1 si todos son del mismo tipo y 2 si hay
  dos tipos a partes iguales.
- **Conviven:** parte de las muestras en que hay dos tipos o más con al menos el 10 % cada uno.
- **Papeles:** *planta* (la luz le cubre gastos y no tiene ataque), *mixto* (la luz le cubre
  gastos y tiene ataque) y *cazador* (tiene ataque y la luz no le cubre gastos).
- **Depredación:** parte de las muertes que son por depredación, parte de la energía ingresada
  que viene de comerse a otro, y **brotes** (parte de las muestras en que la depredación es al
  menos la cuarta parte de las muertes desde la muestra anterior).
- **Nivel medio de cada capacidad**, comparado con el de la capacidad sin efecto en la misma
  semilla: lo que no la supere no está seleccionado.
- Suma de los niveles de las cinco capacidades útiles, distancia genética media y fundadores.

**Qué se considerará biodiversidad:** que en la segunda mitad convivan dos tipos o más (al menos
el 10 % cada uno) en más de la mitad de las muestras, en 4 semillas de 6 o más. **Qué apoyaría
la hipótesis:** que el número efectivo de tipos y la convivencia sean mayores con los cromosomas
cortos (34, 51 y 68 letras) que con los largos (150 y 300), con diferencias mayores que el error
típico. Si salen iguales, o mayores con los largos, la competencia por el sitio no es lo que da
la diversidad en este modelo.

**Qué se espera** (predicciones de Claude, escritas antes de las corridas):

- Con el cromosoma largo, la «paz armada» del experimento 6: todos con defensa, que no cuesta
  nada, y el ataque sin seleccionar.
- Con el cromosoma corto, la defensa compite con la fotosíntesis y con la reproducción. Si se
  pierde cuando no hay atacantes, los atacantes pueden volver: brotes de depredación repetidos.
- La movilidad no se selecciona: sin estaciones, moverse solo cuesta.
- La reproducción sí, y más con el tablero lleno, donde cría quien antes prueba la casilla que
  queda libre.

### Resultados de la segunda parte

Tablero de 64 × 32, 6 semillas, 40 años. Las cifras son de los años 20 a 40: media de las
semillas ± error típico. En las 36 simulaciones el arranque acaba (entre el día 88 y el 1 721) y
toda la población desciende de un solo organismo al azar. **Con 102 letras, las medias de todas
las tablas son de 5 semillas:** la 2 se extingue el día 1 126.

#### Los tipos (`capacidades-LN.txt`)

| Letras | Caben | Tipos presentes | N.º efectivo de tipos | Conviven | Semillas que cumplen el criterio |
|---|---|---|---|---|---|
| 34 | 2 | 1,67 ± 0,21 | 1,37 ± 0,12 | 50 ± 16 % | 3 de 6 |
| 51 | 3 | 2,09 ± 0,13 | 1,60 ± 0,06 | 72 ± 6 % | 6 de 6 |
| 68 | 4 | 2,31 ± 0,12 | 1,74 ± 0,11 | 74 ± 2 % | 6 de 6 |
| 102 | todas | 2,33 ± 0,16 | 1,70 ± 0,16 | 79 ± 13 % | 4 de 5 (la sexta se extingue) |
| 150 | todas | 2,31 ± 0,09 | 1,89 ± 0,10 | 92 ± 3 % | 6 de 6 |
| 300 | todas | 2,88 ± 0,33 | 2,38 ± 0,35 | 88 ± 7 % | 6 de 6 |

![Número efectivo de tipos según la longitud del cromosoma](imagenes/capacidades-tipos.svg)

Juntando las semillas, el número efectivo de tipos es 1,57 ± 0,07 con los cromosomas cortos (34,
51 y 68 letras; 18 simulaciones) y 2,14 ± 0,19 con los largos (150 y 300; 12 simulaciones).
Conviven dos tipos o más en el 65 ± 6 % de las muestras con los cortos y en el 90 ± 4 % con los
largos. **Sale al revés de lo que pedía la hipótesis: hay más tipos cuanto más largo es el
cromosoma.** No se sabe si es por el sitio: la medida cuenta códigos, y en uno largo aparecen más.

El criterio de biodiversidad, tal como se fijó, se cumple con todas las longitudes menos con 34.
Pero hay que mirar qué tipos son los que conviven:

| Letras | Los dos tipos más frecuentes, cuando conviven | Se diferencian en |
|---|---|---|
| 34 | `F---R` + `F-D-R` 45 %, `F-D-R` + `FAD-R` 29 % | defensa 45 %, ataque 41 % |
| 51 | `F-D-R` + `FAD-R` 50 %, `F---R` + `F-D-R` 28 % | ataque 58 %, defensa 36 % |
| 68 | `F-D-R` + `FAD-R` 54 %, `F---R` + `F-D-R` 25 % | ataque 55 %, defensa 30 %, movilidad 14 % |
| 102 | `F-D-R` + `FAD-R` 84 % | ataque 91 % |
| 150 | `F-D-R` + `FAD-R` 86 % | ataque 86 % |
| 300 | `F-D-R` + `FAD-R` 62 %, `F-DMR` + `FADMR` 24 % | ataque 86 %, movilidad 8 % |

Con cualquier longitud, los tipos que conviven son la misma planta con el código del ataque o sin
él (o con el de la defensa o sin él). No son formas de vida distintas:

| Letras | Plantas | Mixtos | Cazadores | Energía que viene de presas |
|---|---|---|---|---|
| 34 | 79 ± 7 % | 21 ± 7 % | 0,06 ± 0,02 % | 0,10 ± 0,04 % |
| 51 | 55 ± 14 % | 45 ± 14 % | 0,23 ± 0,15 % | 3,4 ± 3,2 % |
| 68 | 48 ± 15 % | 51 ± 15 % | 0,61 ± 0,40 % | 3,2 ± 2,6 % |
| 102 | 80 ± 5 % | 20 ± 5 % | 0,04 ± 0,01 % | 0,03 ± 0,01 % |
| 150 | 48 ± 9 % | 52 ± 9 % | 0,17 ± 0,07 % | 0,21 ± 0,11 % |
| 300 | 53 ± 6 % | 47 ± 6 % | 0,15 ± 0,06 % | 0,14 ± 0,07 % |

Los cazadores (con ataque y sin luz bastante) no pasan del 0,6 % de media con ninguna longitud. El
99,9 % de los organismos tiene el código de la fotosíntesis, y entre el 99,3 % (68 letras) y el
99,8 % cubre sus gastos con la luz (plantas más mixtos): **casi todos viven de la luz.** Hay, eso
sí, oleadas de cazadores: en 10 de 40 simulaciones (las 36 y las 4 del tablero grande) pasan del
20 % en alguna muestra con el tablero poblado, y en una (68 letras, semilla 2) llegan al 83 % de
517 organismos. Casi todas duran menos de un año (mirado después de ver los datos).

#### Los niveles: la competencia por el sitio sí existe

| Letras | Fotosíntesis | Reproducción | Defensa | Ataque | Movilidad | Sin efecto | Suma de las cinco útiles |
|---|---|---|---|---|---|---|---|
| 34 | 10,2 ± 0,4 | 3,5 ± 1,6 | 1,1 ± 0,4 | 0,25 ± 0,08 | 0,02 ± 0,01 | 0,01 ± 0,01 | 15,1 ± 2,1 |
| 51 | 11,1 ± 0,6 | 5,4 ± 1,1 | 4,5 ± 1,4 | 1,9 ± 0,8 | 0,01 ± 0,01 | 0,01 ± 0,01 | 22,9 ± 1,0 |
| 68 | 11,2 ± 0,5 | 5,4 ± 0,8 | 7,0 ± 1,2 | 3,1 ± 1,1 | 0,24 ± 0,16 | 0,16 ± 0,08 | 27,0 ± 1,9 |
| 102 | 11,4 ± 0,1 | 8,3 ± 1,1 | 7,7 ± 1,3 | 1,1 ± 0,6 | 0,18 ± 0,16 | 0,10 ± 0,09 | 28,7 ± 1,5 |
| 150 | 10,6 ± 0,4 | 8,1 ± 0,7 | 10,0 ± 1,2 | 3,4 ± 0,9 | 0,08 ± 0,02 | 0,03 ± 0,01 | 32,2 ± 1,5 |
| 300 | 10,7 ± 0,2 | 10,0 ± 0,7 | 12,0 ± 1,0 | 3,9 ± 0,7 | 0,47 ± 0,27 | 0,08 ± 0,02 | 36,9 ± 1,8 |

![Nivel medio de cada capacidad según la longitud del cromosoma](imagenes/capacidades-niveles.svg)

- **La suma de los niveles crece con el sitio**, de 15 con 34 letras a 37 con 300, y no se para al
  llegar a las 102 letras en las que ya caben todas las capacidades: que quepan no quiere decir
  que sea igual de fácil encontrarlas. Lo más probable (no está medido) es que en un cromosoma
  largo haya más sitios donde puede aparecer el código de una capacidad sin estropear otra.
- **Con poco sitio se conserva la fotosíntesis y casi se pierde la defensa** (con esta tabla de
  código; con otras, lo que se pierde cambia: ver 8.11). La fotosíntesis no
  baja (entre 10,2 y 11,4 con todas las longitudes). La defensa baja en todas las semillas (de
  12,0 a 1,1 de media). La reproducción baja de media de 10,0 a 3,5, pero depende de la semilla:
  con 34 letras, 9,9, 4,3, 0, 5,7, 0,9 y 0 (semillas 1 a 6). Dos semillas de seis acaban sin su
  código y una, sin ninguna capacidad más que la fotosíntesis (`F----`, el 100 % de la población).
- **Reproducción:** seleccionada con 51 letras o más (entre 5,2 y 10 puntos por encima de la
  capacidad sin efecto). Con 34 no está claro: 3,5 ± 1,6, y solo en 4 de 6 semillas.
- **Defensa:** seleccionada con todas las longitudes. Con 150 y 300 letras la tiene el 98 % o más.
- **Ataque:** por encima de la capacidad sin efecto con todas las longitudes (de 0,23 ± 0,08 con 34
  letras a 3,8 ± 0,7 con 300), pero casi siempre por debajo de la defensa. Lo tiene entre el 20 %
  y el 52 % de la población.
- **Movilidad:** no se distingue de la capacidad sin efecto (la diferencia va de 0,00 ± 0,01 a
  0,08 ± 0,19), salvo quizá con 300 letras, donde no se puede decidir (0,39 ± 0,26, y la tiene el
  25 ± 13 % de la población, con niveles de 1 a 3: velocidades de 0,04 a 0,1, que casi no
  cuestan).

#### La depredación

| Letras | Muertes por depredación | Brotes | Semillas con más de 10 años seguidos de depredación |
|---|---|---|---|
| 34 | 5,4 ± 2,4 % | 2,6 ± 1,4 % | 1 (la 4, del año 7 al 18) |
| 51 | 27 ± 14 % | 22 ± 15 % | 1 (la 1, del año 13 al 38) |
| 68 | 35 ± 14 % | 30 ± 16 % | 1 (la 2, del año 9 al 40, el final) |
| 102 | 1,6 ± 0,3 % | 0,2 ± 0,1 % | 0 |
| 150 | 10 ± 5 % | 4,8 ± 2,3 % | 0 |
| 300 | 7,6 ± 3,3 % | 3,4 ± 2,1 % | 0 |

![Parte de las muertes que son por depredación según la longitud del cromosoma](imagenes/capacidades-depredacion.svg)

**Cifras corregidas el 26-12-2026.** «Muertes por depredación» es ahora el total de comidos entre
el total de muertes de los años 20 a 40 de cada semilla (`herramientas/recalcula-auditoria.mjs`).
Antes, y así siguen el informe `.txt` y la gráfica, era la media de los cocientes de cada muestra,
que da el mismo peso a una época con pocas muertes que a otra con muchas y las rebajaba: 3,0, 20,
25, 1,5, 4,8 y 4,2 %. La energía que viene de presas tiene el mismo defecto y no se puede rehacer
con lo guardado.

«Años seguidos de depredación» es la racha más larga de muestras en que la depredación es al
menos la mitad de las muertes (medida añadida después de ver los resultados, contando los 40
años). En las otras 33 simulaciones la racha más larga dura menos de 5 años.

Hay dos estados, y la misma simulación puede pasar de uno a otro:

- **Paz.** El tablero está lleno (unos 2 000 organismos en 2 048 casillas) y casi nadie muere
  comido.
- **Todos contra todos.** Del 93 % al 98 % de las muertes son por depredación y el tablero se
  queda, de media, entre un tercio y la mitad (de 620 a 970 organismos en las tres rachas largas).
  No hay cazadores y presas: del 80 % al 93 % de los organismos son del mismo papel, el mixto, que
  hace la fotosíntesis y se come a sus vecinos, que son sus parientes. Los cazadores sin luz
  bastante son del 1 % al 2 %. De la energía que ingresa, del 12 % al 21 % viene de comerse a
  otro; el resto, de la luz.

| Racha larga | Organismos | Muertes por depredación | Energía de presas | Ataque | Defensa | Fotosíntesis | Tipo más frecuente |
|---|---|---|---|---|---|---|---|
| 34 letras, semilla 4 | 619 | 97 % | 20 % | 1,9 | 0,1 | 12,7 | `FA--R` |
| 51 letras, semilla 1 | 698 | 98 % | 21 % | 4,1 | 3,5 | 13,3 | `FAD-R` |
| 68 letras, semilla 2 | 974 | 93 % | 12 % | 6,4 | 6,5 | 10,3 | `FAD-R`, y desde el año 24 `FADMR` |

![Una simulación con el cromosoma de 51 letras](imagenes/capacidades-historia-51.svg)

En la semilla 1 con 51 letras ese estado dura 25 años y se acaba cuando la defensa media pasa de
3,5 a 9: en dos años el tablero se vuelve a llenar y el ataque baja a 1. Mientras dura, la
fotosíntesis sube hasta 13,6 de 14 (antes, con el tablero lleno, estaba entre 7,5 y 8,5): con
medio tablero vacío y muertes continuas hay mucho recambio, que es lo que hacía mejorar el nivel
en la primera parte (hallazgo 8.7).

![Una simulación con el cromosoma de 300 letras](imagenes/capacidades-historia-300.svg)

Con 300 letras (semilla 2) hay un brote al principio (el 93 % de las muertes entre los años 2 y
4), la defensa llega a 13 antes del año 8 y desde entonces la depredación se queda entre el 2 % y
el 4 % de las muertes: la «paz armada» del experimento 6.

**Una extinción.** Con 102 letras, la semilla 2 se queda sin organismos el día 1 126, ya pasado el
arranque (que acabó el día 282 y no vuelve a activarse). Venía de un «todos contra todos» con unos
620 organismos, casi todos sin defensa. Un linaje con ataque 1,2, defensa 2,6 y fotosíntesis de
nivel 7,0, justo por debajo de lo que hace falta para cubrir gastos (7,07), se los come a todos en
100 días; cuando ya no queda a quién comerse, muere de hambre en otros 100. Es 1 de 36. (En el
experimento 6 no hubo ninguna en 130 ejecuciones, pero con un solo caso la diferencia no dice
nada: p = 0,29.)

#### Los controles: combate al azar y sin ataque (`capacidades-azar-LN.txt`, `capacidades-sin-ataque-LN.txt`)

Con el combate al azar, el atacante saca un número entre 0 y su ataque y el atacado otro entre 0
y su defensa: un ataque menor que la defensa también gana a veces. Sin ataque (`ataqueCromosoma =
no`) solo quedan la fotosíntesis, la movilidad y la reproducción.

| Caso | Organismos | N.º efectivo de tipos | Conviven | Muertes por depredación | Fotosíntesis | Reproducción | Defensa | Ataque | Movilidad menos sin efecto |
|---|---|---|---|---|---|---|---|---|---|
| 51 letras | 1 770 ± 200 | 1,60 ± 0,06 | 72 ± 6 % | 27 ± 14 % | 11,1 ± 0,6 | 5,4 ± 1,1 | 4,5 ± 1,4 | 1,9 ± 0,8 | 0,00 ± 0,01 |
| 51, combate al azar | 1 320 ± 250 | 1,17 ± 0,06 | 20 ± 11 % | 95 ± 3 % | 13,2 ± 0,4 | 6,7 ± 1,0 | 5,9 ± 1,0 | 4,2 ± 1,1 | 0,45 ± 0,51 |
| 51, sin ataque | 2 050 ± 0 | 1,01 ± 0,00 | 0 % | — | 9,7 ± 0,3 | 10,9 ± 0,5 | — | — | 0,00 ± 0,00 |
| 150 letras | 2 040 ± 6 | 1,89 ± 0,10 | 92 ± 3 % | 10 ± 5 % | 10,6 ± 0,4 | 8,1 ± 0,7 | 10,0 ± 1,2 | 3,4 ± 0,9 | 0,05 ± 0,03 |
| 150, combate al azar | 1 080 ± 200 | 1,40 ± 0,10 | 52 ± 14 % | 98 ± 0 % | 13,0 ± 0,6 | 5,9 ± 1,4 | 12,4 ± 1,4 | 8,9 ± 1,3 | 1,59 ± 0,41 |
| 150, sin ataque | 2 050 ± 0 | 1,02 ± 0,00 | 0 % | — | 10,1 ± 0,3 | 10,1 ± 0,7 | — | — | −0,02 ± 0,01 |

- **Sin ataque ni defensa hay un solo tipo.** Con las dos longitudes probadas, el 98 % o más de
  los organismos es `F-R` (fotosíntesis y reproducción, sin movilidad) en las 12 simulaciones, y
  en ninguna muestra conviven dos tipos. Con 51 y 150 letras, los tipos de la serie principal
  salen de tener o no los códigos del ataque y de la defensa. Con otras hay más diferencias: la
  movilidad con 68 y 300 letras, y la reproducción con 34.
- **El ataque y la defensa le quitan sitio a la reproducción.** En el cromosoma de 51 letras, la
  reproducción llega a 10,9 ± 0,5 sin ellos y se queda en 5,4 ± 1,1 con ellos. En el de 150,
  10,1 ± 0,7 frente a 8,1 ± 0,7. Quitar el ataque y la defensa quita también la depredación, así
  que lo que se puede achacar al sitio es la diferencia entre las dos subidas, 5,6 ± 1,2 con 51
  letras menos 2,0 ± 1,0 con 150: 3,6 ± 1,5 puntos (cuatro grupos de semillas independientes;
  `herramientas/recalcula-auditoria.mjs`).
- **Con el combate al azar, «todos contra todos» es lo normal:** el 95 % de las muertes con 51
  letras (en la semilla 6, el 80 %, porque no empieza hasta el año 33) y el 98 % con 150, con el
  tablero a la mitad o a dos tercios de media (del 19 % al 92 % según la semilla). El 86 % y el
  98 % de los organismos son mixtos; los cazadores sin luz bastante, el 0,6 % y el 0,7 %. De la
  energía que ingresa, el 19 % y el 21 % viene de comerse a otro.
- **Con el combate al azar hay menos tipos, no más:** 1,17 frente a 1,60 con 51 letras y 1,40
  frente a 1,89 con 150. Casi todos llevan los códigos del ataque (87 % y 99 %) y de la defensa.
- **La movilidad solo se ve seleccionada así.** Con el combate al azar y 150 letras queda
  1,59 ± 0,41 por encima de la capacidad sin efecto, y la tiene el 65 ± 15 % de la población (con
  niveles de hasta 5: velocidad 0,18). Con 51 letras no se puede decidir (0,45 ± 0,51). Sin
  ataque, nada: −0,02 ± 0,01.

#### El tablero grande (`capacidades-grande-L51.txt`)

Tablero de 128 × 64 (8 192 casillas), 51 letras, 4 semillas, 20 años; cifras de los años 10 a 20.

| Tablero | N.º efectivo de tipos | Conviven | Cazadores | Muertes por depredación | Fotosíntesis | Reproducción | Defensa | Ataque |
|---|---|---|---|---|---|---|---|---|
| 64 × 32 (años 20 a 40) | 1,60 ± 0,06 | 72 ± 6 % | 0,23 ± 0,15 % | 27 ± 14 % | 11,1 ± 0,6 | 5,4 ± 1,1 | 4,5 ± 1,4 | 1,9 ± 0,8 |
| 128 × 64 (años 10 a 20) | 1,71 ± 0,07 | 86 ± 5 % | 0,46 ± 0,40 % | 28 ± 24 % | 11,1 ± 0,8 | 4,1 ± 1,0 | 4,5 ± 0,8 | 1,9 ± 1,6 |

Sale lo mismo con cuatro veces más casillas. Tres semillas acaban en paz con el tablero lleno
(unos 8 180 organismos) y una, la 1, en «todos contra todos»: 1 815 organismos de media, el 98,6 %
de las muertes por depredación, el 96 % mixtos y el 1,7 % cazadores, con movilidad de nivel 1,9.
Tampoco aquí aparecen cazadores y presas como dos formas de vida.

### Hallazgos de la segunda parte

- **8.10. Las capacidades compiten por el sitio del cromosoma.** La suma de los niveles de las
  cinco va de 15 con 34 letras a 37 con 300. Al quitar el ataque y la defensa de un cromosoma de
  51 letras, la reproducción sube de 5,4 a 10,9; en uno de 150, de 8,1 a 10,1. Con otras dos
  tablas, de códigos más corrientes, también crece: 15,7 [12,4 a 19,1] y 10,9 [8,6 a 13,2] puntos
  de 34 a 150 letras. Pero con 34 solo caben dos genes enteros, así que tenía que crecer. Alargar
  el cromosoma da más sitio y también más posiciones donde puede aparecer un código, y no está
  separado.
- **8.11. Con poco sitio se conserva la fotosíntesis, y lo demás que se pierde depende de la tabla
  de código.** Con la de la nota, la fotosíntesis se queda entre 10,2 y 11,4 con todas las
  longitudes; la defensa baja de 12,0 (300 letras) a 1,1 (34), y la reproducción, de 10,0 a 3,5.
  Con 34 letras queda, de la defensa que hay con 150, el 11 % con la tabla de la nota, el 29 % con
  la 1 y el 74 % con la 2. La reproducción la conservan las 8 poblaciones con la tabla 1; con las
  otras varía mucho de unas a otras (con la de la nota, 9,9, 4,3, 0, 5,7, 0,9 y 0 según la
  semilla). El 74 % sale de 7 simulaciones, sin una que se extinguió; con ella no se puede
  decidir. La tabla 2 cambia también lo fácil que es subir de nivel. Los porcentajes se han
  calculado después de ver los datos.
- **8.12. Esa competencia no da formas de vida distintas que duren, salvo excepción.** El 99,9 %
  de los organismos tiene el código de la fotosíntesis con todas las longitudes, y el 99 % o más
  cubre sus gastos con la luz. El criterio de biodiversidad fijado (dos tipos con el 10 % o más)
  se cumple con cinco de las seis longitudes, pero esos tipos son la misma planta con el código
  del ataque o sin él. Los cazadores (con ataque y sin luz bastante) son de media el 0,7 % o
  menos; hay oleadas cortas en que pasan del 20 %, en 10 de 40 simulaciones, y no se mantienen.
  Con otras dos tablas se mantienen en 1 de 48 simulaciones (de 0 a 11 %): fueron la cuarta parte
  de la población durante 24 años y desaparecieron.
- **8.13. Hay más tipos con el cromosoma largo que con el corto,** al revés de lo esperado: número
  efectivo de tipos 1,57 ± 0,07 con 34, 51 y 68 letras y 2,14 ± 0,19 con 150 y 300. La diferencia
  la sostienen los extremos, 34 y 300 letras. Se repite con otras dos tablas: de 34 a 150 letras,
  0,78 [0,27 a 1,30] y 0,99 [0,57 a 1,41] tipos más. La medida cuenta códigos, y en un cromosoma
  largo aparecen más aunque no sirvan.
- **8.14. Con 51 y 150 letras, todos los tipos salen del ataque y la defensa.** Sin ellos hay un
  solo tipo (`F-R`, número efectivo 1,01 y 1,02).
- **8.15. Se seleccionan la reproducción y la defensa; el ataque, a medias; la movilidad, solo en
  un caso.** El ataque queda por encima de la capacidad sin efecto con todas las longitudes, pero
  lo lleva solo entre el 20 % y el 52 % de la población, casi siempre con menos nivel que la
  defensa de los demás. La movilidad solo se ve seleccionada con el combate al azar y 150 letras
  (1,59 ± 0,41 por encima); con 300 letras, y con 51 y combate al azar, los datos no permiten
  decidir, como tampoco la reproducción con 34.
- **8.16. Hay dos estados: paz y todos contra todos.** En paz el tablero está lleno. En el otro,
  un solo tipo que hace la fotosíntesis se come a sus vecinos, el tablero se queda entre un tercio
  y dos tercios y casi todas las muertes (más del 90 %) son por depredación. Con el combate
  determinista dura más de diez años seguidos en 3 simulaciones de 36 (umbral elegido después de
  ver los datos). Las tres tienen entre 34 y 68 letras, pero son pocas para decir que dependa de
  la longitud (3 de 18 frente a 0 de 18, p = 0,23). Con el combate al azar es lo normal (11 de
  12). En el tablero grande pasa igual (1 semilla de 4).
- **8.17. Con el combate al azar hay menos tipos y mejor fotosíntesis.** Comparado con el
  determinista, el número efectivo de tipos baja de 1,60 a 1,17 (51 letras) y de 1,89 a 1,40
  (150), y la fotosíntesis sube de 11 a 13.
- **8.18. Puede extinguirse.** En 1 de las 52 simulaciones con ataque (102 letras, semilla 2), un
  linaje con ataque y fotosíntesis justo por debajo de lo que hace falta para vivir se come a toda
  la población y muere de hambre el día 1 126.

**Las predicciones.** La paz armada con el cromosoma largo: sí (defensa 12 con 300 letras), aunque
el ataque no queda «sin seleccionar» del todo. Brotes repetidos con el cromosoma corto: a medias;
hay más depredación con 51 y 68 letras, pero por dos semillas con rachas de décadas, y con 34 hay
poca. La movilidad no se selecciona: sí. La reproducción sí: sí.

**La respuesta a la pregunta del encargo.** Las capacidades compiten por el sitio (8.10), pero en
este mundo esa competencia no da biodiversidad (8.12, 8.13): todas las casillas son iguales, así
que lo más probable es que haya pocas maneras buenas de repartir el cromosoma y que las ventajas
sean las mismas en todas partes. Lo que el encargo deja para más adelante (sustancias tóxicas y
nutrientes repartidos de forma desigual) es lo que haría que cada sitio premiara un reparto
distinto. Es el siguiente paso natural.

### Notas y límites de la segunda parte

- **El «tipo» cuenta códigos, no maneras de vivir.** Por eso el criterio de biodiversidad fijado
  de antemano se cumple con casi todas las longitudes sin que haya formas de vida distintas. La
  medida que sí las distingue es la de los papeles (planta, mixto, cazador) y la energía que viene
  de las presas.
- **No se sabe qué mantiene juntos a los que llevan el ataque y a los que no.** No es solo deriva:
  el código del ataque lo lleva del 20 % al 52 % de la población, y el de la capacidad sin efecto,
  del 1 % al 12 %. Lo más probable es que quien ataca viva en parte de los que pierden la defensa
  por mutación (en paz hay pocas muertes por depredación, pero no cero). No está medido.
- **La depredación tiene mucha varianza.** Las medias de 51 y 68 letras (27 % y 35 % de las
  muertes) dependen mucho de una semilla cada una con décadas de «todos contra todos» (97 % y
  96 %); en las otras cinco va del 1 % al 57 %. Con seis semillas no se puede decir con qué
  frecuencia pasa.
- **Las rachas de depredación** se midieron después de ver los resultados. También las oleadas de
  cazadores. De lo demás, la ficha decía que estaba fijado, pero criterios y resultados entraron
  en git a la vez (`c6e706a`), así que no se puede comprobar.
- **La capacidad sin efecto no es una vara exacta:** diferencias con ella de menos de 0,1 puntos
  no dicen nada.
- **Un solo valor de casi todo:** mortalidad de 3,5 · 10⁻⁵, intentos de ataque 0,05 por ciclo,
  aprovechamiento de la presa 0,5, velocidad máxima 0,5, probabilidad de criar sin el código 0,002,
  luz 4 y una sola tabla del código. Los hallazgos 8.10 a 8.13 se han repetido con otras dos
  ([comprobaciones del 8](../comprobaciones-8/RESULTADOS.md)).
- **No se ha medido cuánto se solapan las capacidades** (letras que sirven a dos a la vez) en los
  cromosomas cortos.
- **Las capacidades no cuestan energía.** Con un coste por tenerlas, además del sitio, la
  renuncia podría ser otra.
- Tests: `tests/cromosoma-capacidades.test.js` (24).

### Opción: umbral de parentesco

Pedida por Juan Luis el 2026-12-26, para que los cazadores no se coman a su propia familia.
**Apagada por defecto**; apagada, no se gasta azar y todo da lo mismo que antes, número a número.

- **Se enciende** con `parentesco = si`, y solo cuenta con `ataqueCromosoma = si`. Es la regla del
  [experimento 6](../06-ataque-fotosintesis-defensa/EXPERIMENTO.md): cada organismo lleva una
  cadena de 32 bits, a cada cría le cambia uno, y nadie ataca a otro cuya cadena difiera de la
  suya en menos bits que su umbral (1 entre progenitor y cría, 2 entre hermanos, unos 16 entre
  extraños). Con umbral 0 se ataca a todos; con más de 32, a nadie.
- **La cadena y el umbral no se leen del cromosoma** ni ocupan sitio en él: se heredan aparte. El
  umbral muta con `sigmaUmbralParentesco`. Para tener un umbral igual para todos y fijo, esa σ a 0
  y el mínimo y el máximo al empezar iguales.
- **Los clones del arranque** llevan la cadena de su original con un bit cambiado, como una cría, y
  su mismo umbral, sin mutar, como los demás genes del clon.
- **En la app:** grupo «Ataque, fotosíntesis y defensa», «Gen de parentesco». Hay que reiniciar. La
  pestaña «Capacidades» enseña entonces el umbral medio y los encuentros en que se perdona, y el
  mapa se puede colorear por el umbral. `herramientas/cromosoma-capacidades.mjs` añade una línea
  con las dos cosas.
- **Al arrancar casi siempre queda un solo fundador**, así que el umbral de toda la población sale
  del de ese organismo: con el rango de 0 a 33, puede tocar uno tan alto que casi nadie ataque a
  nadie durante mucho tiempo.
- Tests: `tests/cromosoma-parentesco.test.js` (8).

#### Corridas del umbral de parentesco

Pregunta: con el umbral, ¿hay más depredación y más biodiversidad que sin él?

Dos configuraciones de Juan Luis del 2026-12-26, en un tablero de 64 × 32 (la suya es de
264 × 132): cromosoma de 75 letras, mutación de 0,005 por letra y arranque de 125, con

- **luz 4 y mortalidad 3,5 · 10⁻⁵** (la primera), o
- **luz 8 y mortalidad 0,00235** (la segunda).

En cada una, tres casos: **sin** umbral; umbral **fijo** de 5 para todos; y umbral **heredable**, de
2 a 8 al empezar y con σ 0,5. Seis semillas, 20 años.

```
P=experimentos/08-cromosoma-circular/capacidades/parametros.json
R=experimentos/08-cromosoma-circular/resultados
COMUN="--parametros $P --hilos 3 --semillas 1,2,3,4,5,6 --anios 20"
L4="longitudCromosoma=75 mutacionLetra=0.005 ganancia=4 mortalidad=3.5e-5"
L8="longitudCromosoma=75 mutacionLetra=0.005 ganancia=8 mortalidad=0.00235"
FIJO="parentesco=si umbralParentescoInicialMin=5 umbralParentescoInicialMax=5 sigmaUmbralParentesco=0"
HERED="parentesco=si umbralParentescoInicialMin=2 umbralParentescoInicialMax=8"
node herramientas/cromosoma-capacidades.mjs $COMUN --salida $R/parentesco-l8-sin.csv $L8 > $R/parentesco-l8-sin.txt
```

y lo mismo con `$L8 $FIJO`, `$L8 $HERED`, `$L4`, `$L4 $FIJO` y `$L4 $HERED` (en `bash`, no en `zsh`).

**Fijado antes de mirar los resultados.** Se comparan las medias de los años 10 a 20 de cada semilla.
Depredación: parte de las muertes que son por depredación, parte de la energía que viene de presas y
parte de cazadores. Biodiversidad: número efectivo de tipos y distancia genética media. Se dirá que el
umbral aumenta algo si la diferencia de medias con el caso sin umbral pasa del doble de su error
típico; entre una y dos veces, que apunta a ello; por debajo, que no se ve diferencia. Son 20
comparaciones: alguna puede pasar del doble por azar, así que cuenta más lo que salga igual en las dos
configuraciones o en los dos tipos de umbral.

**Resultado (sin revisar por Juan Luis).** No se ha visto que el umbral aumente de forma general
ni la depredación ni la biodiversidad. Con luz 4 el margen es enorme: con el umbral fijo, la
diferencia de muertes por depredación es de 5 ± 20 puntos, así que no se descarta ni un aumento ni
una bajada grandes. Las muertes por depredación están recalculadas el 26-12-2026 con los totales,
como arriba. Medias de las seis semillas ± error típico, y entre corchetes la diferencia con «sin»
dividida por su error típico:

| | sin | fijo (5) | heredable |
|---|---|---|---|
| **Luz 8** · muertes por depredación | 4,2 ± 0,3 % | 5,0 ± 0,2 % [+2,6] | 10,0 ± 5,4 % [+1,1] |
| energía de presas | 1,08 ± 0,07 % | 1,40 ± 0,06 % [+3,5] | 2,8 ± 1,6 % [+1,1] |
| cazadores | 0,56 ± 0,02 % | 0,55 ± 0,05 % [−0,1] | 0,65 ± 0,09 % [+1,0] |
| n.º efectivo de tipos | 2,33 ± 0,05 | 2,46 ± 0,07 [+1,6] | 2,26 ± 0,04 [−1,0] |
| distancia genética | 25,9 ± 1,7 % | 25,4 ± 1,4 % [−0,2] | 24,6 ± 1,7 % [−0,6] |
| **Luz 4** · muertes por depredación | 17 ± 12 % | 22 ± 15 % [+0,2] | 12,9 ± 4,2 % [−0,3] |
| energía de presas | 0,8 ± 0,7 % | 2,8 ± 2,7 % [+0,7] | 0,3 ± 0,1 % [−0,7] |
| cazadores | 0,50 ± 0,28 % | 0,47 ± 0,31 % [−0,1] | 0,37 ± 0,12 % [−0,4] |
| n.º efectivo de tipos | 2,04 ± 0,04 | 1,77 ± 0,09 [−2,7] | 1,86 ± 0,08 [−2,0] |
| distancia genética | 26,5 ± 1,7 % | 24,0 ± 0,9 % [−1,4] | 25,3 ± 1,4 % [−0,6] |

- **Depredación:** solo aumenta, según el criterio, con luz 8 y umbral fijo, y poco: del 4,2 % al
  5,0 % de las muertes. No se repite con luz 4. Lo que apunta el heredable con luz 8 se debe a una
  sola semilla (la 5, con el 37 %); las otras cinco están entre el 3 y el 6 %, como sin umbral.
- **Biodiversidad:** no aumenta en ningún caso. Con luz 4 hay menos tipos efectivos: baja con el umbral
  fijo y apunta a bajar con el heredable (1,99 veces). Con luz 8 y umbral fijo apunta a subir.
- **Las etapas de mucha depredación dependen de la semilla.** Con más del 35 % de las muertes hay
  una semilla de seis en tres casos: luz 4 sin umbral (la 2, 80 %), luz 4 con umbral fijo (la 6,
  96 %) y luz 8 heredable (la 5, 37 %). Aparecen con umbral y sin él; seis semillas no bastan para
  saber si el umbral cambia su frecuencia.
- **El umbral sí actúa:** descarta por parentesco entre el 27 y el 36 % de los encuentros
  de un organismo con ataque con un vecino (muchos de los demás tampoco acaban en caza, por la defensa). El heredable, que empieza
  entre 2 y 8, queda de media en 6,2 ± 0,3 con luz 8 y en 4,9 ± 0,5 con luz 4.
- **Límites:** seis semillas, 20 años y un tablero 17 veces menor que el de Juan Luis (264 × 132). En el
  suyo caben más grupos a la vez y las etapas de depredación podrían ser más frecuentes o durar más. Cuánto
  duran las poblaciones pequeñas de cazadores, que era la pregunta de partida, se mide aparte (abajo).

#### Cuánto duran las poblaciones de cazadores

Pregunta: con el umbral, ¿duran más las pequeñas poblaciones de cazadores que surgen y se extinguen?

Con la primera configuración de Juan Luis (luz 4, mortalidad 3,5 · 10⁻⁵), en su tablero de 264 × 132.
Se simula con el gen de parentesco puesto pero sin efecto (umbral 0) hasta el primer día con 100
cazadores vivos. De ese mismo estado salen tres copias que solo difieren en el umbral: **sin** (0),
**fijo** (5 para todos) y **heredable** (uno al azar entre 2 y 8 para cada organismo, con σ 0,5).

Un linaje empieza con un cazador (con ataque y con una fotosíntesis que no le cubre gastos) cuyo
progenitor no lo era, y lo forman él y sus descendientes mientras sigan siendo cazadores. Se cuentan los
que nacen en los 100 días siguientes a la separación, y a cada uno se le sigue 60 días: todos tienen el
mismo tiempo para durar. Nueve semillas (1 a 9).

```
node herramientas/duracion-cazadores.mjs --parametros experimentos/08-cromosoma-circular/resultados/duracion-cazadores-parametros.json \
  --semilla 1 --salida experimentos/08-cromosoma-circular/resultados/duracion-cazadores-1.json
```

**Fijado antes de mirar los resultados.** Por semilla: (1) parte de los linajes que duran 30 días o más;
(2) duración media de los que llegan a 10 cazadores a la vez; (3) media de cazadores vivos. Se compara
cada copia con la de «sin» de su misma semilla. Mismo criterio que arriba: «aumenta» si la diferencia
media pasa del doble de su error típico, «apunta» entre una y dos veces, «no se ve diferencia» por
debajo. Son seis comparaciones. De qué mueren (hambre, comidos, azar) y cuántos linajes llegan a 10
cazadores se dan para entender el resultado, no para decidirlo.

**Resultado (sin revisar por Juan Luis).** No duran más: duran algo menos. La semilla 7 no llegó a 100
cazadores en 1500 días (el tope de la herramienta) y no cuenta; quedan ocho. Medias ± error típico y,
entre corchetes, la diferencia con «sin» por semilla dividida por su error típico:

| | sin | fijo (5) | heredable |
|---|---|---|---|
| (1) linajes que duran 30 días o más | 3,3 ± 0,4 % | 1,1 ± 0,2 % [−6,0] | 1,6 ± 0,5 % [−4,6] |
| (2) duración de los que llegan a 10 cazadores | 33,4 ± 1,9 días | 29,2 ± 1,4 días [−2,6] | 28,3 ± 1,2 días [−3,6] |
| (3) cazadores vivos | 850 ± 170 | 870 ± 90 [+0,2] | 950 ± 130 [+0,9] |
| linajes que nacen | 1670 ± 220 | 4820 ± 540 [+6,1] | 3980 ± 650 [+3,8] |
| linajes que llegan a 10 cazadores | 41 ± 6 | 55 ± 6 [+3,1] | 58 ± 6 [+4,2] |
| linajes que duran 30 días o más (número) | 51 ± 6 | 46 ± 6 [−1,2] | 49 ± 8 [−0,5] |
| cazas al día, de todos | 770 ± 170 | 2220 ± 230 [+10,5] | 1670 ± 320 [+5,0] |

- **La bajada de (1) se debe sobre todo a que nacen entre dos y tres veces más linajes**, casi todos muy
  breves: el número de los que duran 30 días o más no cambia de forma clara.
- **(2) baja entre 4 y 5 días**, en siete de las ocho semillas con cada umbral. Llegan más linajes a 10
  cazadores, pero su mayor tamaño es el mismo (unos 20) y se acaban antes.
- **De qué mueren** los de linajes que llegan a 10: comidos, del 30 ± 8 % al 49 ± 6 % con el umbral fijo
  [+2,4] y al 37 ± 7 % con el heredable [+1,6]; de hambre, del 57 ± 7 % al 43 ± 5 % y al 51 ± 6 %. No se
  ha registrado quién se los come. Con el umbral fijo no puede ser su familia cercana.
- **Explicación posible, sin comprobar del todo:** quien ataca deja de perder a sus crías y el ataque se
  extiende antes entre las plantas; de ellas nacen más cazadores, y también más organismos capaces de
  comérselos. En tres semillas miradas después, las plantas con ataque eran a los 100 días el 80 % con
  umbral fijo frente al 54 % sin él (semilla 3) y el 74 % frente al 53 % (semilla 8), pero en la 6 fue al
  revés (73 % frente a 82 %).
- **Límites:** una sola configuración (la de luz 8, abajo), y solo la época en que empieza a haber cazadores (100 días
  desde que hay 100 vivos), no los años posteriores. A los que siguen vivos a los 60 días se les cuentan
  60. El umbral se pone de golpe en un mundo que ha evolucionado sin él.

#### Lo mismo con luz 8

Con la segunda configuración (luz 8, mortalidad 0,00235), las mismas nueve semillas y hasta 3000 días
para llegar a 100 cazadores. Dos semillas de prueba, que no cuentan: la 101 no llega en 3000 días, y en
la 102 nacen unos 27 000 linajes en 100 días, pero ninguno llega a 10 cazadores ni dura 30 días. Las
medidas (1) y (2) no sirven aquí, y se cambian por otras **antes de lanzar las nueve semillas**:

(1') duración media de todos los linajes; (2') parte de los linajes que llegan a 3 cazadores a la vez;
(3) media de cazadores vivos. Mismo criterio y otras seis comparaciones. Se dirá también cuántos llegan
a 10 cazadores y cuántos duran 30 días. Las semillas que no lleguen a 100 cazadores se sustituyen por las
siguientes (10, 11…) hasta tener ocho válidas, como con luz 4 (añadido con las corridas en marcha, al ver
que la 3 se extinguió antes de tener cazadores, y sin haber visto ningún resultado).

```
node herramientas/duracion-cazadores.mjs --parametros experimentos/08-cromosoma-circular/resultados/duracion-cazadores-l8-parametros.json \
  --semilla 1 --tope 3000 --salida experimentos/08-cromosoma-circular/resultados/duracion-cazadores-l8-1.json
```

**Resultado (sin revisar por Juan Luis).** Tampoco duran más; y aquí casi no hay poblaciones de cazadores,
con umbral ni sin él. Las semillas 3 y 6 no llegaron a 100 cazadores; con la 10 quedan ocho. Medias ±
error típico y, entre corchetes, la diferencia con «sin» por semilla dividida por su error típico:

| | sin | fijo (5) | heredable |
|---|---|---|---|
| (1') duración media de un linaje, en días | 0,497 ± 0,005 | 0,494 ± 0,007 [−0,8] | 0,495 ± 0,005 [−0,8] |
| (2') linajes que llegan a 3 cazadores | 0,44 ± 0,12 % | 0,29 ± 0,03 % [−1,6] | 0,29 ± 0,04 % [−1,7] |
| (3) cazadores vivos | 140 ± 6 | 163 ± 6 [+8,9] | 163 ± 7 [+6,4] |
| linajes que nacen | 26 300 ± 1400 | 31 000 ± 1400 [+14,7] | 31 200 ± 1600 [+5,9] |
| muertes de esos cazadores: al azar | 54 ± 1 % | 50 ± 1 % [−8,1] | 51 ± 1 % [−6,7] |
| de hambre | 34 ± 1 % | 30 ± 1 % [−5,2] | 31 ± 1 % [−3,6] |
| comidos | 12 ± 1 % | 21 ± 1 % [+7,5] | 17 ± 1 % [+6,2] |
| cazas al día, de todos | 3300 ± 310 | 5950 ± 330 [+10,0] | 5110 ± 470 [+7,4] |

- **No se ve diferencia en la duración.** Que lleguen a 3 cazadores apunta a bajar, no a subir.
- **Hay un 16 % más de cazadores vivos**, en las ocho semillas y con los dos umbrales, porque nacen más
  de progenitores que no lo son (un 18-19 % más de linajes), no porque sus linajes duren más.
- **Casi ningún linaje crece.** De unos 700 000 linajes seguidos entre las tres copias, uno llegó a 10
  cazadores y ninguno duró 30 días; el más largo de cada copia dura entre 7 y 9 días de media.
- **Por qué, probablemente:** la mitad de estos cazadores muere al azar. Con seis casillas vecinas
  ocupadas, esa muerte llega de media a los 0,7 días (48 días con la mortalidad de la otra
  configuración). No se ha comprobado cambiando solo la mortalidad.
- **Es probable que la mayoría de las cazas las hagan plantas con ataque:** serían más de 20 al día por
  cazador si fueran todas suyas. No se ha registrado quién caza.
- **Límites:** los mismos que con luz 4. Los datos de cada linaje no se guardan en el repositorio (unos
  40 MB); se regeneran con la orden de arriba, y el resumen está en `resultados/duracion-cazadores-l8.txt`.


### Opción: varios tipos de ataque

Pedida por Juan Luis el 2026-12-26: poder poner varios tipos de ataque, cada uno con su defensa. Es
la idea «n armas y n escudos» de [IDEAS.md](../IDEAS.md#armas-y-escudos). **Por defecto hay un solo
tipo**, y entonces todo da lo mismo que antes, número a número.

- **Se enciende** con `tiposAtaqueCromosoma` (de 1 a 4; 1 por defecto), y solo cuenta con
  `ataqueCromosoma = si`. Cada tipo añade dos capacidades al cromosoma, un ataque y su defensa, cada
  una con su secuencia de 17 letras y su nivel de 0 a 14.
- **Una defensa solo sirve contra el ataque de su tipo.** El ataque 2 se compara con la defensa 2 de
  la presa, tenga la que tenga de las demás. Lo demás del combate no cambia: gana el nivel
  estrictamente mayor, o el sorteo si `combate = azar`, y el parentesco perdona igual.
- **Con qué ataque ataca quien tiene varios** lo dice `usoAtaques`: con `azar` (por defecto), con uno
  de los que tiene, todos con la misma probabilidad; con `mejor`, con el que más ventaja le da contra
  esa presa (su nivel menos el de la defensa de ese tipo; si empatan, el de número más bajo). Con
  `mejor`, a la presa le basta que le falte una defensa para estar en peligro. Quien tiene un solo
  ataque usa siempre ese.
- **No cuesta energía** tener un ataque o una defensa, como las demás capacidades. Con cuatro tipos
  hacen falta 68 letras solo para las cuatro defensas enteras: para que quepa todo, hay que alargar
  el cromosoma.

| Tipo | Ataque | Defensa |
|---|---|---|
| 1 | `0214 0020011131230` | `4210 1100103200123` |
| 2 | `4120 1031100020123` | `1402 2312010030110` |
| 3 | `2401 3010031010221` | `4201 1023110201300` |
| 4 | `1420 3121020113000` | `0421 1300122103010` |

- **Las secuencias** son, como las otras, las letras de la fotosíntesis en otro orden, así que todas
  son igual de probables por azar. Eso vale con `semillaCodigo = 0`: con otra tabla, las de los tipos
  2 a 4 casi siempre se tienen que sortear con otras letras, y unos tipos son más fáciles de
  encontrar por azar que otros.
- **En la app:** grupo «Cromosoma circular», «Tipos de ataque, cada uno con su defensa» (hay que
  reiniciar). El mapa se puede colorear por el ataque o por la defensa de más nivel de cada
  organismo; en el color RGB, el rojo y el azul son el tipo en que tiene más nivel. La pestaña
  «Capacidades» dibuja la media de cada tipo, y al pulsar en un organismo salen todos sus niveles.
- **Para medir:** `herramientas/cromosoma-capacidades.mjs` añade cuántos ataques y cuántas defensas
  lleva cada organismo, y qué parte de las peleas y de los comidos es de cada tipo.
- **Resultados:** la comparación de 1, 2, 3 y 4 tipos está hecha (ver [«Resultados de los tipos de
  ataque»](#resultados-de-los-tipos-de-ataque)).
- Tests: `tests/cromosoma-tipos-ataque.test.js` (18).

| Decisión | Quién | Por qué |
|---|---|---|
| Varios tipos de ataque, cada uno con su defensa | Juan Luis, 2026-12-26 | Es el encargo |
| Hasta cuatro tipos | Claude, revisable | Con las letras de la nota hay 24 códigos posibles, y con cuatro tipos ya se usan 16 |
| Solo se ataca con los ataques que se tienen | Claude, revisable | En el experimento 6 el tipo se sortea aunque no se tenga ese ataque; aquí, el que se especializara en uno perdería casi todos los intentos |
| Al azar entre los que tiene, por defecto | Claude, revisable | Es lo más parecido al experimento 6. La otra regla queda como opción |

#### Corridas de los tipos de ataque

**Estado (2026-12-26): hechas.** Pedidas por Juan Luis; el diseño es de Claude, revisable. Los hallazgos
(8.26 a 8.30) están sin revisar por Juan Luis.

**Preguntas**

1. Con más tipos de ataque, cada uno con su defensa, ¿hay más biodiversidad?
2. ¿Hay más depredación? Para estar a salvo hacen falta más defensas.
3. ¿Depende de que quepan en el cromosoma?
4. ¿Cambia con los años el ataque que más mata, porque la población se defiende del que manda?

**Diseño.** La base es la de la segunda parte (tablero de 64 × 32, luz 4, mortalidad 3,5 · 10⁻⁵,
combate determinista, sin parentesco), con lo que Juan Luis decidió para la tercera: 100 años y
mutación de 0,005 por letra, para dar tiempo a que aparezcan los códigos. Semillas 1 a 6. El resumen
de cada semilla es la media de los años 50 a 100.

| Nº | Qué | Series |
|---|---|---|
| 18 | 1, 2, 3 y 4 tipos, con 150 y con 300 letras | 8 |
| 19 | Control: 4 tipos con `frecuenciaAtaque=0`, con 150 y con 300 letras | 2 |
| 20 | 4 tipos con `usoAtaques=mejor`, con 150 y con 300 letras | 2 |

- **Las dos longitudes** separan el efecto de los tipos del de la falta de sitio. Contando la que no
  hace nada, con 1, 2, 3 y 4 tipos hay 6, 8, 10 y 12 capacidades, que enteras ocupan 102, 136, 170 y
  204 letras: en 150 caben las de 1 y 2 tipos y no las de 3 y 4; en 300 caben todas.
- **El control** hace falta porque con más tipos hay más códigos, y el número de tipos de organismo
  sube solo con eso (hallazgo 8.13). En el control los códigos están, mutan y se heredan, pero nadie
  ataca. Como allí los tipos no hacen nada, la misma serie sirve para 1, 2, 3 y 4: se cuentan solo los
  primeros. Límite: sin ataques tampoco hay muertes por depredación, así que el tablero está más lleno.

```
bash herramientas/series-tipos-ataque.sh 6        # 6 hilos; en resultados/tipos/
node herramientas/comparar-tipos-ataque.mjs       # la comparación; vale con el lote a medias
```

El lote se puede cortar y volver a lanzar: se salta las series terminadas. Para que empiece solo cuando
acaben las simulaciones de otras sesiones: `bash herramientas/esperar-mac-libre.sh ORDEN`.

**Medidas, fijadas antes de lanzarlas.** Las de la segunda parte, y además:

- **Arma:** un ataque que supera la defensa de su tipo de al menos el 10 % de la población. Tener el
  código no basta: tiene que servir de algo en ese momento.
- **Armamento** de un organismo: qué armas lleva, o ninguna. No se fijan grupos de antemano, salen de
  esa cuenta.
- **Número efectivo de armamentos** (`1 / Σ fracción²`, con «ninguno» como uno más) y **conviven armas**
  (parte de las muestras con dos armamentos distintos, los dos con algún arma, de al menos el 10 % de
  la población cada uno).
- **Parejas comibles:** parte de las parejas al azar en que el primero podría comerse al segundo.
- **Relevos:** en cada año con al menos el 10 % de muertes por depredación, manda el ataque con más de
  la mitad de los comidos; se cuentan las veces que cambia el que manda.

**Criterios, fijados antes de lanzarlas.** Una diferencia, o la pendiente por cada tipo más, *se ve* si
pasa del doble de su error típico; entre una y dos veces, *apunta a*.

- **Pregunta 1. Hay biodiversidad de armas** con un número de tipos si conviven dos armamentos en más de
  la mitad de las muestras, en 4 semillas de 6 o más, **y** el número efectivo de armamentos se ve mayor
  que en el control contando los mismos tipos. Con un tipo no puede salir: solo hay un arma. Se dirá que
  **más tipos dan más biodiversidad** si además la distancia genética, que no depende de cuántos códigos
  haya, sube con el número de tipos. El número efectivo de tipos de la segunda parte se da, pero no decide.
- **Pregunta 2.** Sube la parte de muertes por depredación. Las parejas comibles la acompañan.
- **Pregunta 3.** El resultado de la pregunta 1 es distinto con 150 y con 300 letras.
- **Pregunta 4** es exploratoria: se dan los relevos, sin veredicto.
- Son 16 medidas en dos longitudes: alguna puede pasar del doble por azar. Las que deciden son la
  convivencia de armas, el número efectivo de armamentos, la distancia genética y las muertes por
  depredación; las demás ayudan a entenderlas.

**Qué se espera** (predicciones de Claude, escritas antes de lanzarlas, viendo ya los tres primeros
años de dos pilotos con 4 tipos):

- Más depredación con más tipos, y más con 150 letras que con 300, porque no caben todas las defensas.
- Con 300 letras y 100 años, casi todos con todas las defensas: la paz armada de siempre, y sin
  convivencia de armas.
- Con 150 letras y 3 o 4 tipos, defensas más flojas y menos reproducción. Es el caso con más
  posibilidades de que convivan armas distintas.
- `mejor` da más depredación que `azar`.

**Los pilotos** (semillas 101 y 102, que no se cuentan) solo sirven para comprobar que las medidas
funcionan.

#### Resultados de los tipos de ataque

Medias de los años 50 a 100 ± error típico, 6 semillas; con cuatro tipos y la regla `azar`, 5 (150
letras) y 4 (300), porque las demás se extinguen. Cada serie está en `resultados/tipos/`. La tabla
entera, con las 16 medidas y los veredictos, sale con el comparador (la orden está arriba):
`resultados/tipos/comparacion.txt` está vacío y se rehará cuando estén los totales de la
depredación (ver el aviso). Los valores p de este apartado son de pruebas exactas de permutaciones
entre semillas, no previstas en el diseño y sin corregir por hacer muchas.

| Con 150 letras | 1 tipo | 2 tipos | 3 tipos | 4 tipos | Sin ataques (4 códigos) |
|---|---|---|---|---|---|
| Muertes por depredación | 5,4 ± 0,3 % | 12,7 ± 0,3 % | 19,3 ± 1,9 % | 30,9 ± 3,2 % | 0 |
| Conviven armas (parte de las muestras) | 0 | 7,3 ± 1,3 % | 13,4 ± 4,1 % | 23,6 ± 3,3 % | 0 |
| Armamentos (número efectivo) | 1,18 ± 0,01 | 1,34 ± 0,02 | 1,53 ± 0,08 | 1,78 ± 0,08 | 1,20 ± 0,02 |
| Parejas comibles | 2,2 ± 0,1 % | 4,6 ± 0,1 % | 6,4 ± 0,7 % | 9,9 ± 1,0 % | 8,5 ± 0,8 % |
| Nivel medio de sus defensas (de 14) | 11,2 ± 0,7 | 8,3 ± 0,6 | 6,4 ± 0,5 | 5,2 ± 0,1 | 0,05 ± 0,01 |
| Nivel de reproducción | 12,4 ± 0,3 | 10,4 ± 0,8 | 8,3 ± 1,0 | 8,4 ± 1,0 | 13,0 ± 0,01 |
| Distancia genética | 42,2 ± 0,7 % | 35,3 ± 0,8 % | 34,2 ± 1,3 % | 30,9 ± 0,7 % | 52,2 ± 0,2 % |

| Con 300 letras | 1 tipo | 2 tipos | 3 tipos | 4 tipos | Sin ataques (4 códigos) |
|---|---|---|---|---|---|
| Muertes por depredación | 5,9 ± 0,4 % | 11,8 ± 0,6 % | 19,6 ± 0,8 % | 24,8 ± 1,0 % | 0 |
| Conviven armas (parte de las muestras) | 0 | 5,2 ± 1,2 % | 11,0 ± 1,0 % | 14,9 ± 1,7 % | 4,5 ± 4,4 % |
| Armamentos (número efectivo) | 1,16 ± 0,02 | 1,33 ± 0,02 | 1,55 ± 0,02 | 1,63 ± 0,06 | 1,61 ± 0,11 |
| Parejas comibles | 2,2 ± 0,1 % | 4,4 ± 0,2 % | 6,7 ± 0,1 % | 8,0 ± 0,3 % | 20,5 ± 2,4 % |
| Nivel medio de sus defensas (de 14) | 10,5 ± 0,8 | 8,7 ± 0,6 | 7,3 ± 0,3 | 6,1 ± 0,2 | 0,09 ± 0,01 |
| Nivel de reproducción | 12,8 ± 0,04 | 11,9 ± 0,2 | 10,5 ± 0,4 | 10,1 ± 0,2 | 12,6 ± 0,4 |
| Distancia genética | 49,8 ± 0,6 % | 44,4 ± 0,9 % | 37,5 ± 0,8 % | 34,5 ± 1,0 % | 57,4 ± 1,0 % |

La columna «sin ataques» cuenta los cuatro tipos. El comparador, para el criterio, la recalcula con los
mismos tipos que cada serie.

**Aviso (26-12-2026): las muertes por depredación de estas tablas están rebajadas.** Son la media
de los cocientes de cada muestra, no el cociente de los totales (ver «Cifras corregidas» en la
segunda parte), y los CSV solo guardan una muestra de cada 20, así que no se pueden rehacer.
Pesando cada muestra guardada por sus nacimientos sale esta estimación
(`herramientas/recalcula-auditoria.mjs`):

| Muertes por depredación, estimación | 1 tipo | 2 tipos | 3 tipos | 4 tipos | 4 tipos, `mejor` |
|---|---|---|---|---|---|
| 150 letras | 5,6 ± 0,3 % | 17,2 ± 1,5 % | 27,2 ± 3,8 % | 45,8 ± 4,7 % | 42,6 ± 5,5 % |
| 300 letras | 7,1 ± 0,6 % | 17,2 ± 2,4 % | 30,4 ± 2,5 % | 36,2 ± 1,8 % | 40,3 ± 2,7 % |

La conclusión se refuerza: cada tipo añade unos 13 ± 1 puntos con 150 letras y 10 ± 1 con 300.
Solo el paso de 3 a 4 tipos con 300 letras deja de distinguirse (6 puntos más, intervalo del 95 %
de −1 a 13). Tampoco se ve ya lo que se dice de la regla `mejor` con 300 letras (4 puntos más, de
−3 a 11). La energía de presas es también una media de cocientes, pero no está rebajada: su
denominador, la energía que entra, casi no cambia, porque el tablero sigue lleno. Con cuatro tipos
y 150 letras da 1,45 % pesada y 1,45 % sin pesar, en las mismas muestras. Las demás medidas de las
tablas no dependen de esto: son partes de las muestras o de la población.

**Comprobado ya** (tanda del 28-12-2026, analizada el 30): uno y cuatro tipos con semillas nuevas y los
totales exactos. De uno a cuatro tipos, las muertes por depredación pasan del 6,1 al 44,3 %
[38,5 a 50,1] con 150 letras y del 6,4 al 42,4 % [34,3 a 50,5] con 300. El cambio de redacción que
salió de ahí lo aprobó Juan Luis el 31-12-2026 y está aplicado. Las cifras están en
[las comprobaciones](../comprobaciones-8/RESULTADOS.md#cuarta-comprobación-la-depredación-con-uno-y-con-cuatro-tipos-de-ataque-826).

**Extinciones.** Tres de las 60 simulaciones con ataques, todas con 4 tipos y la regla `azar`; con
`mejor` no se extingue ninguna de las 12. Solo una es de la depredación: con 150 letras, semilla
6, un linaje armado se come a una población ya asentada (del 78 % al 95 % de las muertes) y
desaparece el año 23. Las otras dos, con 300 letras, son arranques fallidos: la semilla 5 muere
antes del primer año, y la 3 vive cinco años con un solo linaje cuya fotosíntesis, 7,06, no llega
a los 7,07 que hacen falta. Que esas dos son arranques fallidos se decidió después de ver los
datos: para la herramienta, las 12 de `azar` acaban el arranque. Las medias de 4 tipos son, por
eso, de 5 y de 4 semillas. En estas series, un caso entre 22 es compatible con una frecuencia de entre el 0,1 % y
el 23 %, y no permite decir que con más tipos haya más extinciones (0 de 36 con uno a tres tipos,
p = 0,38). Van dos casos: uno entre 22 simulaciones y otro entre las 24 de una comprobación con semillas nuevas, los dos con 150 letras y la regla `azar`. Son pocos para dar una frecuencia.

**Las cuatro preguntas**

1. **¿Más biodiversidad?** Con el criterio fijado, no: en ninguna semilla conviven dos armamentos
   en más de la mitad de las muestras (la que más, un 32 %). Sí conviven más a menudo cuantos más
   tipos hay. El criterio pedía además más armamentos que en el control con los mismos tipos: con
   150 letras los hay (1,34 frente a 1,09 con dos tipos, 1,53 frente a 1,16 con tres y 1,78 frente
   a 1,20 con cuatro; p = 0,002 en los tres casos) y con 300 no se ve diferencia (1,33 frente a
   1,28, 1,55 frente a 1,47 y 1,63 frente a 1,61; p = 0,53, 0,33 y 0,89). La distancia genética,
   que tenía que subir para decir que más tipos dan más biodiversidad, baja, pero no vale como
   prueba de menos diversidad (ver los límites). Los **códigos** sí conviven: con cuatro tipos hay
   8,8 ± 0,4 y 9,9 ± 0,4 tipos efectivos de organismo (150 y 300 letras), frente a 1,6 ± 0,1 y
   2,8 ± 0,3 en el control. Es el número que se había prometido dar sin que decidiera; casi todos
   son la misma planta con distintos ataques y defensas, como en 8.12.
2. **¿Más depredación?** Sí, y mucho: cada tipo añade unos 13 ± 1 puntos a las muertes por
   depredación con 150 letras y 10 ± 1 con 300, según la estimación del aviso (8,2 ± 0,8 y
   6,5 ± 0,3 con las cifras de las tablas). De uno a cuatro tipos, los comidos por día pasan de
   3,4 a 52 con 150 letras y de 4,4 a 33 con 300 (también estimado), y las demás muertes se quedan
   en 57 o 58: la depredación se suma a las otras, no las sustituye. Con semillas nuevas y totales
   exactos, de uno a cuatro tipos son 38 y 36 puntos más, y los comidos pasan de 3,7 a 49 y de 4,0
   a 47 al día; los pasos intermedios no se han repetido. Ataca más gente (del 32 % de
   la población al 81-84 %) y cada atacante puede con más presas (del 7 % de las parejas al 12 %
   con 150 letras y al 9,5 % con 300).
3. **¿Depende del sitio?** La respuesta a la primera pregunta es «no» con 150 y con 300, pero con
   150 se cumple la mitad del criterio (más armamentos que en el control) y con 300, ninguna. Con
   4 tipos, además, las armas conviven más con 150 letras (23,6 % frente a 14,9 %, 2,3 veces el
   error), aunque es una diferencia floja: p = 0,08, y con la regla `mejor` desaparece (17 % y
   15,5 %). Con semillas nuevas no se
   repite: 18,7 y 18,5 %. Con 2 y con 3 no se ve.
4. **¿Cambia el ataque que más mata?** Sí, de 6 a 12 veces en cien años con dos tipos o más. No basta para
   decir que la población se defiende del que manda: con dos tipos, si cada año mandara uno al azar, saldrían
   unos 10 cambios, y salen 9,7 ± 1,8 y 6,2 ± 0,9.

**La otra regla (`mejor`).** Atacar siempre con el ataque más ventajoso da más muertes por
depredación con 300 letras (29,8 ± 1,5 % frente a 24,8 ± 1,0 %) y no se ve diferencia con 150. No
hace que convivan más armas. (Con la estimación por totales, tampoco se ve diferencia con 300: ver
el aviso de arriba.)

#### Hallazgos de los tipos de ataque

- **8.26. Cada tipo de ataque añade depredación.** De uno a cuatro tipos, las muertes por depredación
  pasan del 6 % al 44 % [39 a 50] con 150 letras, y del 6 % al 42 % [34 a 51] con 300. Los comidos
  por día se multiplican por 12 [10 a 16] y por 11 [7 a 15], y las demás muertes no cambian. Casi
  todos, el 99 % de media, siguen viviendo de la luz, y las presas dan de media el 1,4 % de la
  energía. Son medias de las simulaciones que sobreviven (con un tipo, 8 de 8 y 7 de 8; con cuatro,
  11 de 12 y 12 de 12), y las que se extinguen pueden ser las de más depredación. Una sola tabla de
  código, años 50 a 100. Los pasos de dos y tres tipos solo se han medido en las primeras series;
  con 300 letras, el de tres a cuatro no se distingue. (Las cifras publicadas al principio, 31 % y
  25 %, promediaban porcentajes y se quedaban cortas.)
- **8.27. No dan una biodiversidad de armas que dure.** Dos armamentos distintos conviven en el
  24 ± 3 % de las muestras con cuatro tipos y 150 letras, y en el 15 ± 2 % con 300; el criterio
  pedía más de la mitad, y ninguna de las 21 simulaciones con cuatro tipos que sobreviven pasa del
  32 %. En una comprobación con semillas nuevas, una superviviente llega al 36 %, y 150 y 300 letras dan lo mismo. Con más tipos conviven más a menudo, pero a ratos: la racha más larga dura unos ocho años.
  Con 300 letras, además, no se ven más armamentos que en el control sin ataques (que no es una
  referencia limpia; ver los límites). Lo que sí conviven son los códigos: de 9 a 10 tipos
  efectivos, frente a 2 o 3 en el control, casi todos la misma planta con distintos ataques y
  defensas.
- **8.28. Se reparten la defensa.** Con cuatro tipos, el 71 ± 4 % (150 letras) y el 84 ± 1 % (300)
  tienen el código de las cuatro. En total llevan el doble de defensa que con un tipo, pero cada
  una se queda en la mitad: de 11 a 5 y a 6 sobre 14. La suma de las defensas, con 1, 2, 3 y 4
  tipos, es 11,2, 16,5, 19,3 y 20,7 con 150 letras, y 10,5, 17,3, 21,7 y 24,3 con 300. Contando
  solo a quien lleva cada defensa, baja lo mismo (de 11,4 a 5,7 y de 10,8 a 6,4). Los ataques
  también se aflojan (de 6,2 a 3,5 y de 6,0 a 3,4 en quien los lleva), y aun así las defensas
  protegen menos: las parejas comibles pasan del 2 % al 8-10 %. *Lectura posterior: la medida
  estaba prevista, pero sin criterio.*
- **8.29. La falta de sitio no lo explica todo.** Con 300 letras caben enteras todas las
  capacidades, y aun así cada defensa baja de 10,5 a 6,1 (4,5 ± 0,8, p = 0,010) y la reproducción
  de 12,8 a 10,1 (p = 0,005). No se sabe por qué (ver los límites). Con 150 letras la bajada solo
  apunta a ser mayor (1,5 ± 1,1 más); con cuatro tipos sí queda más baja cada defensa (5,2 frente
  a 6,1, p = 0,008). *Análisis hecho después de ver los datos: la pregunta 3 era sobre la
  biodiversidad de armas.*
- **8.30. Una población ya asentada puede extinguirse por la depredación,** como en 8.18. Con
  cuatro tipos, 150 letras y la regla `azar`, un tablero que llevaba diez años lleno se vacía en
  cuatro. Van dos casos: uno entre 22 simulaciones y otro entre las 24 de una comprobación con semillas nuevas, los dos con 150 letras y la regla `azar`. Son pocos para dar una frecuencia.

**Las predicciones.** Más depredación con más tipos: sí. Más con 150 letras que con 300: con semillas nuevas no asoma. La paz armada con 300 letras: no; casi todos llevan todas
las defensas, pero cerca de cuatro de cada diez muertes son por depredación. Que con 300 no convivan armas: sí, según el criterio. Defensas más flojas y menos
reproducción con 150: sí en las defensas con cuatro tipos; en la reproducción, apunta a ello. Que
`mejor` dé más depredación: con 300 sí, con 150 no (con la estimación por totales, en ninguna).

**Notas y límites**

- **Qué estaba fijado de antemano.** El plan, las medidas y las predicciones entraron en git
  (`96fab89`) nueve horas antes que los resultados (`8be8874`). Cubren 8.26 y 8.27; 8.28, 8.29 y
  8.30 son lecturas posteriores.
- **Entre 1 y 4 tipos cambia un solo parámetro, pero trae dos cosas a la vez:** más ataques
  posibles y más defensas que mantener. Y pasar de 150 a 300 letras cambia el sitio y también lo
  fácil que es encontrar un código.
- **El control sin ataques no es una referencia limpia para las armas.** Allí las defensas
  desaparecen y cualquier código de ataque, aunque sea de nivel 1, cuenta como arma: con 300
  letras va armado el 21 % de la población, casi como con cuatro tipos (22 %), y en una semilla
  conviven armas en el 27 % de las muestras. No distinguirse de él no demuestra que no haya
  efecto.
- **La convivencia de armas depende del corte del 10 %.** Para que convivan dos armamentos tiene
  que ir armado al menos el 20 % de la población, y eso solo pasa en el 48 % (150 letras) y el
  44 % (300) de las muestras con cuatro tipos: con ese corte era casi imposible llegar a la mitad.
  Con lo guardado no se puede saber qué saldría con otro.
- **La distancia genética no era una buena medida para esto.** El criterio la daba por independiente del
  número de códigos, y no lo es: con más defensas hay más letras que la selección conserva iguales en todos,
  y eso baja la distancia aunque haya la misma diversidad. Con un tipo se conservan tres capacidades (51
  letras) y con cuatro, seis (102): si las demás letras variaran igual, la distancia bajaría del 42 % al
  20 % con 150 letras y del 50 % al 40 % con 300. Baja al 31 % y al 34 %. Haría falta medirla solo en las
  letras que no codifican nada. Se deja el criterio como estaba: el resultado es «no» sin contar con ella.
- **Por qué se aflojan las defensas con sitio de sobra no está medido.** Una posibilidad es que,
  con una mutación de 0,005 por letra, cueste más mantener seis capacidades a la vez que tres.
  Otra, que con los ataques repartidos entre cuatro tipos cada defensa pare solo una parte y se
  seleccione menos; esa no necesita ni falta de sitio ni mucha mutación. Se vería repitiendo 1 y 4
  tipos con la mitad de mutación y con 600 letras; no está encolado.
- El comparador contaba las simulaciones extinguidas en «años de caza» y «relevos». Se corrigió después de ver
  los resultados; no toca ninguna medida de las que deciden.
- Una sola tabla del código, una mutación y una mortalidad. Aquí no se arregla repitiendo con otra
  tabla: con `semillaCodigo` distinto de 0, los tipos 2 a 4 dejan de ser igual de fáciles de
  encontrar que el 1.

## Tercera parte: un biotopo que no es igual en todas partes

**Características:** 1, biodiversidad, y 3, el medio físico ([FILOSOFIA.md](../../FILOSOFIA.md)).

**Estado (2026-12-30): hechos los tóxicos (2026-12-26) y los nutrientes (2026-12-30).** Con las sustancias
apagadas, que es como están por defecto, la primera y la segunda parte dan lo mismo número a número.
Los hallazgos (8.19 a 8.25) están sin revisar por Juan Luis.

Encargo de Juan Luis del 2026-12-25, en el mismo mensaje que la segunda parte:

> Más adelante, añadiremos la capacidad de sobrevivir a sustancias tóxicas, que estarán
> distribuidas no uniformemente por el biotopo, capacidad de absorber cada nutriente del medio, etc.

La segunda parte acabó en que la competencia por el sitio del cromosoma existe, pero no da formas
de vida distintas que duren; lo más probable es que sea porque todas las casillas son iguales y las
ventajas son las mismas en todas partes (hallazgos 8.12 y 8.13). Aquí cada parte del tablero premia un reparto distinto.

### Preguntas

1. Si cada parte del tablero pide una capacidad distinta, **¿salen formas de vida distintas, cada
   una en su sitio?**
2. **¿Depende de que falte sitio en el cromosoma?** Es la hipótesis de Juan Luis, ahora con un
   mundo en el que puede cumplirse: con un cromosoma corto no caben todas las resistencias a la
   vez y tendría que haber especialistas de cada zona; con uno largo cabe todo y bastaría un
   generalista.
3. ¿Qué parte de lo que salga se debe a que el tablero no es igual en todas partes, y qué parte a
   que hay más capacidades? Lo dice el control con las mismas sustancias repartidas por igual.

### En qué cambia el modelo

Todo lo de la primera y la segunda parte sigue igual. Lo nuevo son hasta dos tóxicos y dos
nutrientes, que se encienden con `toxicos` y `nutrientes` (0, 1 o 2; por defecto 0). Resistir
cada tóxico y absorber cada nutriente es una capacidad más del cromosoma, con su secuencia de 17
letras y su nivel de 0 a 14.

| Sustancia | Dónde está | Capacidad | Código | Nivel |
|---|---|---|---|---|
| Tóxico 1 | mitad este (columnas de la mitad en adelante) | resistencia 1 | `1042` | `0320030101121` |
| Tóxico 2 | mitad sur (filas de la mitad en adelante) | resistencia 2 | `0412` | `1001200230113` |
| Nutriente 1 | mitad oeste | absorción 1 | `4021` | `0230123010110` |
| Nutriente 2 | mitad norte | absorción 2 | `2014` | `2331111200000` |

- **Las zonas.** Con dos sustancias de una clase el tablero queda en cuatro cuartos. Con los dos
  tóxicos: noroeste sin ninguno, noreste con el 1, suroeste con el 2 y sureste con los dos. Con
  los dos nutrientes: noroeste con los dos, noreste con el 2, suroeste con el 1 y sureste sin
  ninguno. El tablero es un cilindro: en el sentido este-oeste cada zona toca a su vecina por
  los dos lados.
- **Tóxico.** En cada ciclo, quien está en una casilla con un tóxico pierde
  `costeToxico · (1 − nivel/14)`: todo sin el código de la resistencia y nada con las 17 letras.
  Con los dos tóxicos se suman las dos pérdidas.
- **Nutriente.** En cada ciclo, quien está en una casilla con un nutriente gana
  `gananciaNutriente · nivel/14`: nada sin el código de la absorción. Se suma a la energía de la
  luz y tiene el mismo tope (la capacidad de la reserva).
- **Ninguna capacidad cuesta energía por tenerla**, como en la segunda parte: el coste es el sitio.
- **Reparto de control** (`repartoSustancias` = `uniforme`): todas las casillas tienen la mitad
  de cada tóxico y de cada nutriente. En el tablero entero hay lo mismo, pero ningún sitio es
  distinto de otro.
- **Las cuentas con luz 4** (que da `2 · nivel/14` por ciclo, con un gasto de seguir vivo de
  1,01): sin tóxicos hace falta un nivel de fotosíntesis de más de 7,07. Con un tóxico de coste
  `c`, hace falta `2 · f + c · r > 14,14 + 14 · c`, donde `f` es el nivel de fotosíntesis y `r` el
  de la resistencia.

**Las secuencias nuevas.** Son, como las de la segunda parte, las letras de la fotosíntesis en
otro orden, para que por azar sean igual de probables. La regla de la primera parte (que ningún
código aparezca dentro de otra secuencia ni al derecho ni al revés) no deja sitio para tantas:
con las letras del código salen 24 códigos, y cada capacidad gasta el suyo y su inverso. Las
cuatro secuencias nuevas cumplen la regla solo al derecho, que es como lee el motor. Las seis
anteriores no cambian. (Con `semillaCodigo` de 3 en adelante, algunas secuencias de las
capacidades añadidas caen en el sorteo letra a letra y dejan de tener las mismas letras: ya
pasaba en la segunda parte. Todas las corridas usan la tabla 0.)

**Parámetros nuevos**

| Parámetro | Por defecto | Qué es |
|---|---|---|
| `toxicos` | 0 | número de tóxicos (0, 1 o 2) |
| `costeToxico` | 1 | energía que se pierde por ciclo en una casilla con un tóxico, sin resistencia |
| `nutrientes` | 0 | número de nutrientes (0, 1 o 2) |
| `gananciaNutriente` | 1 | energía que se gana por ciclo en una casilla con un nutriente, con el nivel 14 |
| `repartoSustancias` | `zonas` | `uniforme`: la mitad de cada sustancia en todas las casillas (control) |

**Contabilidad:** lo que quitan los tóxicos va dentro del gasto fijo y además aparte
(`gastoToxicos`); lo que dan los nutrientes, dentro del ingreso y además aparte
(`ingresoNutrientes`).

**En la app:** la ficha del organismo da sus niveles de resistencia y de absorción, y las casillas
vacías se tiñen según sus sustancias (malva y naranja los tóxicos, rojizo donde están los dos;
verde y azul los nutrientes), con su leyenda debajo. El color «Resistencia a los tóxicos» pinta cada
organismo según las resistencias que tiene. Entrada propia en el selector: «8 · Tercera parte: tóxicos
en medio tablero», que carga `sustancias/parametros.json` (75 letras, semilla 3).

**Decisiones**

| Decisión | Quién | Por qué |
|---|---|---|
| Tóxicos y nutrientes repartidos de forma desigual, con una capacidad para cada uno | Juan Luis, 2026-12-25 | Es el experimento |
| Reparto por mitades cruzadas, fijo | Claude, revisable | Lo más simple que da zonas con ninguna, una y dos sustancias, y del mismo tamaño |
| Pérdida y ganancia en línea recta con el nivel | Claude, revisable | Como la fotosíntesis |
| El nutriente se suma a la luz y tiene su mismo tope | Claude, revisable | Una sola reserva de energía, sin regla nueva |
| Las secuencias nuevas, con la regla solo al derecho | Claude, revisable | No caben más con la regla entera (ver arriba) |
| 100 años, 75 letras de base y mutación de 0,005 por letra | Juan Luis, 2026-12-26 | Dar tiempo y ocasiones a que aparezcan los códigos, sin tocar las reglas |
| `costeToxico` = 1 | Claude, revisable | Con menos, las zonas con un tóxico se pueblan sin resistencia (pilotos) |
| Un control con las sustancias repartidas por igual | Claude, a propuesta de otra sesión | Separa el efecto de que el tablero sea desigual del de tener más capacidades |

### Pilotos

Antes de fijar nada se hicieron pilotos de 20 años con las semillas 101, 102 y 103 (distintas de
las de las series), en el tablero de 64 × 32 y con la base de la segunda parte. Sus informes
están en `resultados/pilotos-sustancias/`.

Medias de los años 10 a 20 (± error típico de las tres semillas). «Ocupación»: organismos por
casilla en el cuarto sin tóxico, en los dos cuartos con un tóxico y en el cuarto con los dos.

| Piloto | Organismos | Ocupación: sin tóxico / T1 / T2 / T1+T2 | Fotosíntesis | Resistencia 1 | Resistencia 2 |
|---|---|---|---|---|---|
| 51 letras, coste 1 | 346 ± 39 | 66 % / 0,5 % / 0,6 % / 0,02 % | 8,6 ± 0,3 | 0,000 | 0,005 |
| 51 letras, coste 0,75 | 1 390 ± 110 | 92 % / 88 % / 88 % / 1,7 % | 12,7 ± 0,1 | 0,19 ± 0,10 | 0,07 ± 0,04 |
| 51 letras, coste 0,5 | 1 330 ± 95 | 92 % / 83 % / 81 % / 3,9 % | 11,3 ± 0,6 | 0,004 | 0,001 |
| 150 letras, coste 1 | 791 ± 190 | 94 % / 35 % / 25 % / 0,5 % | 11,4 ± 0,8 | 1,02 ± 0,97 | 0,49 ± 0,49 |
| 150 letras, coste 0,75 | 1 000 ± 290 | 93 % / 51 % / 52 % / 0,7 % | 11,0 ± 1,1 | 0,03 ± 0,01 | 0,007 |
| 150 letras, coste 0,5 | 1 500 ± 75 | 99 % / 91 % / 94 % / 8,3 % | 11,8 ± 0,1 | 0,014 | 0,004 |

| Piloto | Organismos | Fotosíntesis | Absorción 1 | Absorción 2 | Energía que viene de los nutrientes |
|---|---|---|---|---|---|
| 51 letras, ganancia 1 | 1 880 ± 73 | 11,1 ± 1,0 | 1,06 ± 0,98 | 0,001 | 2,5 ± 2,3 % |
| 51 letras, ganancia 2 | 1 970 ± 63 | 8,9 ± 1,4 | 0,26 ± 0,23 | 0,51 ± 0,51 | 7,9 ± 7,7 % |
| 150 letras, ganancia 1 | 2 040 ± 2 | 10,8 ± 0,1 | 0,05 ± 0,04 | 0,012 | 0,1 % |
| 150 letras, ganancia 2 | 2 020 ± 22 | 9,5 ± 0,8 | 0,29 ± 0,27 | 0,007 | 1,6 ± 1,4 % |

Lo que dicen:

- **Con coste menor que 1, las zonas con un tóxico se pueblan sin resistencia**, subiendo la
  fotosíntesis (de 10-11 a 12-13). Es lo que dice la cuenta: con coste 0,5 basta un nivel de
  10,6, y con 0,75, de 12,3. La resistencia casi no aparece en 20 años.
- **Con coste 1 la resistencia hace falta** (ni con el nivel 14 de fotosíntesis se cubre), y
  entonces las zonas con tóxico tardan: con 51 letras no las puebla nadie en 20 años; con 150,
  en dos de las tres semillas, y ahí sí con resistencia (en una, el 92 % lleva la resistencia 1;
  en otra conviven los que no llevan ninguna, 40 %, los que llevan la 2, 40 %, y los que llevan
  las dos, 16 %).
- **El cuarto con los dos tóxicos queda casi vacío en todos** (menos del 9 %).
- **Los nutrientes se usan poco**: como mucho el 8 % de la energía. Solo en una semilla (51
  letras, ganancia 2) hay dos clases de absorción repartidas por el tablero.
- **Lo que frena es encontrar el código nuevo, no el sitio.** Los códigos de las capacidades
  nuevas llevan la letra 4, que sale el 1 % de las veces. Es lo que ya pasaba con la defensa y la
  reproducción en la segunda parte, pero aquí hay más códigos que encontrar. Y encontrarlos es
  más fácil con el cromosoma largo, lo que se mezcla con lo que se quiere medir. *(Después de las
  [comprobaciones](../comprobaciones-8/RESULTADOS.md): es una hipótesis. Con códigos más corrientes,
  34 letras sí pueblan zonas con tóxico, pero el efecto de la longitud no baja; el sitio puede
  contar también.)*

### Lo que se decidió tras los pilotos

Con las reglas y los tiempos de los pilotos, lo que se mide es sobre todo **cuánto se tarda en
encontrar cada código**, que depende de la longitud por una razón distinta de la del sitio. Claude
propuso cuatro salidas: empezar con las capacidades ya puestas en los organismos del arranque (la que
recomendaba), inmigración, correr más tiempo o más mutación. **Juan Luis decidió el 2026-12-26 no
tocar las reglas** y dar más ocasiones de encontrar los códigos:

- **100 años** en vez de 40;
- **75 letras** como longitud de base, en vez de 51 (caben 4,4 capacidades enteras);
- **mutación de 0,005** por letra, en vez de 0,002.

El coste del tóxico se queda en 1, que es el único de los probados con el que la resistencia hace
falta. El arranque sigue siendo al azar.

### Medidas, fijadas antes de las corridas

Las de la segunda parte, y además, por zonas (los cuatro cuartos del tablero):

- **Ocupación** de cada zona (organismos por casilla) y **nivel medio** de cada capacidad en ella.
- **Nicho** de un organismo: las zonas en las que ganaría energía sin cazar (luz más nutrientes,
  menos el gasto de seguir vivo y menos los tóxicos). Se escribe con las siglas de las zonas:
  `NO+NE` puede vivir en el noroeste y en el noreste. No se fijan grupos de antemano: salen de
  esa cuenta, organismo a organismo.
- **Número efectivo de nichos** (`1 / Σ fracción²`) y **nichos que conviven** (parte de las
  muestras con dos nichos o más de al menos el 10 % de la población cada uno).
- **En su nicho:** organismos cuya zona es una de las de su nicho. **Zonas por nicho:** en
  cuántas zonas, de media, podría vivir un organismo (de 0 a 4).
- **Clase:** qué capacidades de sustancias tiene un organismo (nivel mayor que 0). Con ella,
  *ajustados* (justo las de las sustancias de su casilla), *les falta*, *les sobra* y
  *generalistas* (las tienen todas). Es la medida por códigos; la de los nichos es la que cuenta.
- **Distancia genética entre zonas y dentro de una zona**, y su cociente. En el control dice
  cuánta diferencia sale solo de que las crías nacen al lado de sus padres.

**Qué se considerará biodiversidad:** que en la segunda mitad convivan dos nichos o más (al menos
el 10 % cada uno) en más de la mitad de las muestras, en 4 semillas de 6 o más, **y** que esos
nichos no sean uno parte del otro en todos los casos (un organismo que puede vivir en todas
partes y otro que solo puede en una son el mismo generalista con más o menos nivel, no dos
maneras de vivir). **Qué apoyaría la hipótesis:** que el número efectivo de nichos y la
convivencia sean mayores con los cromosomas cortos (34, 51 y 68 letras) que con los largos (150
y 300), y las zonas por nicho, menores, con diferencias mayores que el error típico; y que en el
control uniforme no pase.

**Qué se espera** (predicciones de Claude, escritas antes de las corridas):

- Con el cromosoma corto (34 y 51 letras), si los códigos están disponibles: un especialista en
  cada zona con tóxico (fotosíntesis y su resistencia) y el cuarto con los dos tóxicos vacío o
  casi, porque no caben tres capacidades enteras con buen nivel.
- Con el cromosoma largo (150 y 300): un generalista con las dos resistencias en todo el tablero.
- En el control uniforme: un solo nicho con cualquier longitud.
- Con las reglas tal como están y 40 años: las zonas con tóxico, más pobladas cuanto más largo el
  cromosoma, que es lo contrario de la hipótesis y por otra razón (lo que se tarda en encontrar
  cada código).

Predicciones para las corridas de 100 años con mutación 0,005 (de Claude, escritas el 2026-12-26
antes de lanzarlas, pero viendo ya los primeros 40 años de los pilotos de 75 letras):

- Con 34 letras, en la mayoría de las semillas solo se puebla el noroeste.
- Con 51 y 75, en la mayoría se puebla al menos una zona con un tóxico, con especialistas de esa
  zona; el cuarto con los dos tóxicos, vacío o casi.
- Con 150 y 300, las zonas con tóxico se pueblan antes, y con el tiempo ganan los que llevan las dos
  resistencias: menos nichos efectivos y más zonas por nicho que con 75.
- En el control uniforme, un solo nicho.

### Corridas

La base es la de la segunda parte (`$P`, `$PEQ` y `$CAP` de su apartado «Corridas»), con seis
semillas (1 a 6), 100 años y la mutación nueva. El resumen de cada semilla es la media de los años
50 a 100. Como allí, en `bash` y no en `zsh`.

```
SUS="mutacionLetra=0.005 toxicos=2 costeToxico=1"
COMUN="--parametros $P --hilos 6 --semillas 1,2,3,4,5,6 --anios 100"
```

| Nº | Qué | Orden | Salida en `resultados/` |
|---|---|---|---|
| 15 | La longitud del cromosoma, con dos tóxicos | `node herramientas/cromosoma-capacidades.mjs $COMUN --salida $R/sustancias-LN.csv $PEQ $CAP $SUS longitudCromosoma=N`, con N = 34, 51, 75, 102, 150 y 300 | `sustancias-LN.txt` y `.csv` |
| 16 | Control: los mismos tóxicos por igual en todo el tablero | la 15 con `repartoSustancias=uniforme` al final y `sustancias-uniforme-LN.csv` en `--salida`, con N = 75 y 150 | `sustancias-uniforme-LN.txt` y `.csv` |
| 17 | Control: sin ataque ni defensa | la 15 con `ataqueCromosoma=no` al final y `sustancias-sin-ataque-LN.csv` en `--salida`, con N = 75 y 150 | `sustancias-sin-ataque-LN.txt` y `.csv` |

Las gráficas salen de `node herramientas/graficas-cromosoma-sustancias.mjs`. Los `.csv` guardados
llevan una muestra de cada veinte, una cada 400 días (con todas ocupan 61 MB): se sacan con `--cadaCsv 20`. Los informes `.txt`
están calculados con todas las muestras.

Los nutrientes, solos y junto con los tóxicos, quedan para después de ver estas: en los pilotos se
usaban poco. El control sin sustancias es la serie de la segunda parte (`capacidades-LN`), con la
salvedad de que allí son 40 años y mutación de 0,002.

### Resultados de la tercera parte

Medias de los años 50 a 100, seis semillas, ± error típico. «Conviven»: semillas en las que dos nichos
o más pasan del 10 % en más de la mitad de las muestras (el criterio fijado). «No anidados»: semillas
en las que, además, dos de esos nichos no son uno parte del otro en más de la mitad de las muestras
(solo se guardan los tres nichos más frecuentes, así que es una cota inferior).

| Letras | N.º efectivo de nichos | Conviven | No anidados | Zonas por nicho | Generalistas | Ocupación: sin tóxico / T1 / T2 / T1+T2 |
|---|---|---|---|---|---|---|
| 34 | 1,02 ± 0,01 | 0 de 6 | 0 | 0,99 ± 0,00 | 0,0 % | 97 % / 3 % / 3 % / 0,0 % |
| 51 | 1,53 ± 0,33 | 2 de 6 | 1 | 1,20 ± 0,13 | 2,4 ± 1,9 % | 100 % / 21 % / 29 % / 0,6 % |
| 75 | 2,29 ± 0,28 | 5 de 6 | 3 | 1,49 ± 0,11 | 1,9 ± 0,9 % | 94 % / 71 % / 57 % / 1,5 % |
| 102 | 2,23 ± 0,34 | 5 de 6 | 3 | 1,50 ± 0,12 | 8,6 ± 3,5 % | 100 % / 43 % / 77 % / 1,7 % |
| 150 | 2,68 ± 0,22 | 5 de 6 | 4 | 1,66 ± 0,09 | 3,4 ± 1,2 % | 96 % / 76 % / 89 % / 2,8 % |
| 300 | 3,42 ± 0,28 | 6 de 6 | 5 | 2,06 ± 0,15 | 23 ± 8 % | 100 % / 100 % / 97 % / 33 % |
| 75, tóxicos por igual (*) | 1,04 ± 0,00 | 0 de 6 | 0 | 3,56 ± 0,36 | 21 ± 9 % | 90 % en las cuatro |
| 150, tóxicos por igual (*) | 1,03 ± 0,00 | 0 de 6 | 0 | 3,94 ± 0,00 | 29 ± 9 % | 100 % en las cuatro |
| 75, sin ataque | 2,34 ± 0,34 | 5 de 6 | 3 | 1,57 ± 0,13 | 1,3 ± 0,7 % | 100 % / 59 % / 80 % / 2,3 % |
| 150, sin ataque | 2,84 ± 0,15 | 6 de 6 | 5 | 1,72 ± 0,05 | 2,6 ± 1,1 % | 100 % / 95 % / 92 % / 3,5 % |

(*) Con los tóxicos por igual las cuatro zonas son idénticas, así que un nicho solo puede ser «las
cuatro» o «ninguna»: estas dos filas salen casi 1 por definición (auditoría del 26-12-2026). Lo
que sí compara los dos tableros, mirado después de ver los datos
(`herramientas/recalcula-auditoria.mjs` y los informes):

| Años 50 a 100 | Por zonas, 75 | Por igual, 75 | Por zonas, 150 | Por igual, 150 |
|---|---|---|---|---|
| Resistencia 1, noreste menos suroeste | 2,3 ± 0,9 | 0,00 ± 0,04 | 3,3 ± 0,9 | −0,03 ± 0,09 |
| Resistencia 2, suroeste menos noreste | 2,5 ± 0,7 | −0,05 ± 0,13 | 4,9 ± 0,6 | −0,21 ± 0,18 |
| N.º efectivo de clases | 2,30 ± 0,20 | 1,36 ± 0,11 | 2,62 ± 0,12 | 1,58 ± 0,13 |
| Distancia genética entre zonas / dentro | 1,37 ± 0,09 | 1,12 ± 0,01 | 1,34 ± 0,04 | 1,14 ± 0,01 |

**Quién vive en cada zona.** Donde una zona con un tóxico está poblada, sus habitantes llevan de
media un nivel de 2 a 6 en la resistencia de su zona y casi nada en la otra (de 0,0 a 0,2 en la
mayoría de los casos; 1,7 como mucho), y una fotosíntesis de 13 a 14. En el noroeste la
fotosíntesis se queda entre 10 y 12. Es lo que dice la cuenta: con fotosíntesis 13,5 basta un nivel de resistencia
mayor que 1,1. O sea, que vivir con un tóxico no pide las 17 letras de la resistencia, sino una
fotosíntesis casi entera y poco más que el código.

**Cuándo se pueblan** (una zona con un tóxico pasa del 50 % de ocupación):

| Letras | Zonas pobladas alguna vez (de 12) | Año en que se puebla la primera, por semilla | Zonas que después se vacían (menos del 10 %) |
|---|---|---|---|
| 34 | 0 | — | — |
| 51 | 4 | 21, 39 | 3 (2 semillas) |
| 75 | 10 | 15, 24, 28, 41, 68 | 4 (2 semillas) |
| 102 | 9 | 14, 22, 46, 48, 69 | 5 (3 semillas) |
| 150 | 12 | 6, 17, 23, 24, 38, 79 | 1 |
| 300 | 12 | 7, 11, 15, 18, 33, 49 | 0 |
| 75, sin ataque | 10 | 23, 24, 31, 31, 64, 99 | 0 |
| 150, sin ataque | 12 | 15, 33, 33, 34, 38, 67 | 0 |

**El código aparece en todos los casos, pero con el cromosoma corto no prospera.** Con 34 letras,
las seis semillas llegan a tener alguna de las dos resistencias en el 5 % de la población (por
primera vez entre los años 1 y 51, según los informes; con los CSV, que guardan una muestra de
cada 20, no se puede comprobar: ahí la semilla 3 no llega nunca) y ninguna puebla una zona con
tóxico. En el noroeste, donde aparece, la resistencia no sirve de nada; para cruzar hace falta a
la vez una fotosíntesis alta, que allí tampoco es necesaria.

**Las zonas se vacían cuando vuelve la depredación.** En la semilla 3 con 75 letras, los
especialistas de las dos zonas conviven desde el año 27 hasta que, pasado el 75, la depredación
sube del 2 % de las muertes a más del 50 %; el ataque y la defensa suben y las dos zonas bajan del
10 % hacia el año 90 (la del tóxico 1 se repuebla después a medias). En las 12 simulaciones sin
ataque no se vacía ninguna de las 22 zonas pobladas. Como las dos zonas de una simulación no son
independientes, lo que hay que comparar son simulaciones: 8 de 24 con ataque y 0 de 12 sin él
(p = 0,03); con las mismas longitudes, 75 y 150, 3 de 11 y 0 de 12 (p = 0,09). Estas cuentas salen
de la tabla de arriba, hecha con todas las muestras; los CSV guardan una de cada 20 y con ellos
`herramientas/recalcula-auditoria.mjs` solo ve 7 de 24 (p = 0,07).

![Número efectivo de nichos según la longitud](imagenes/sustancias-nichos.svg)

![Ocupación de cada zona según la longitud](imagenes/sustancias-ocupacion.svg)

![La semilla 3 con 75 letras](imagenes/sustancias-historia-75.svg)

### Hallazgos de la tercera parte

- **8.19. Un tablero desigual da formas de vida distintas.** Con dos tóxicos por mitades cruzadas
  y 75 letras o más, en 5 o 6 semillas de 6 conviven organismos que pueden vivir en zonas
  distintas (dos nichos o más). Los especialistas de los dos tóxicos están a la vez, cada uno en
  su zona, más de la mitad del tiempo en 3 de 6 simulaciones con 75 y 102 letras, en 4 con 150 y
  en 5 con 300 (en 1 con 51). Con otras dos tablas, de códigos más corrientes, es lo normal: 14 de
  16 con 75 letras (62-98 %) y 15 de 16 con 150 (70-100 %). Leído de forma estricta, el criterio
  fijado de antemano se cumple con 150 y 300 letras, y no con 75 ni 102.
- **8.20. El tablero desigual da especialistas de cada zona.** Con 150 letras y otras dos tablas,
  cada resistencia es de media 4,45 [3,91 a 5,00] y 3,87 [3,19 a 4,54] niveles más alta donde
  sirve que donde sirve la otra. Con los tóxicos por igual, −0,07 [−0,27 a 0,13] y −0,35 [−0,95 a
  0,25]: ahí las zonas son idénticas, no puede haber especialistas de zona y solo se ve el ruido.
  Por eso el «un solo nicho» de ese control tenía que salir. Tampoco entonces son todos iguales:
  conviven varias clases. Con la tabla de la nota y 75 letras pasa lo mismo: 2,3 ± 0,9 y 2,5 ± 0,7
  puntos de diferencia entre zonas con el tablero desigual, y 0,00 ± 0,04 y −0,05 ± 0,13 con el
  igual (mirado después de ver los datos).
- **8.21. Con más letras hay más nichos, pero no se sabe si es por el sitio.** Con la tabla de la
  nota, el número efectivo de nichos sube de 1,02 ± 0,01 con 34 letras a 3,42 ± 0,28 con 300;
  entre 75, 102 y 150 letras no se distingue. De 34 a 150 letras hay 1,67, 1,60 y 1,95 nichos más
  con las tablas 0 (la de la nota), 1 y 2, sin contar a quienes no vivirían en ninguna zona.
  Alargar da más sitio y también más ocasiones de encontrar un código. Con la tabla de la nota,
  con 34 letras nadie sale de la zona sin tóxicos en 100 años (0 de 6); con códigos más corrientes
  salen en 6 de 8 (35-97 %) y 5 de 8 (24-91 %), con la fotosíntesis casi entera y poco más que el
  código de la resistencia (esto último, visto después). Cien años pueden ser pocos.
- **8.22. Hay especialistas aunque quepa todo.** Con 300 letras caben 17 capacidades enteras y
  solo hay 7 útiles, y aun así los que llevan las dos resistencias son, entre los años 50 y 100,
  el 23 ± 8 % (43, 51, 15, 3, 9 y 15 % según la semilla), y esa parte va creciendo: 3, 9, 20 y
  25 % en los cuatro cuartos de siglo. La especialización no sale de que el sitio obligue a
  elegir. Lo más probable es que en cada zona solo se seleccione lo que allí sirve y lo demás se
  pierda por mutación; no está medido. Con otras dos tablas y 150 letras lleva los dos códigos, aunque sea con
  poco nivel, el 29 % y el 53 % de la población, frente al 3 % con la de la nota (visto después).
- **8.23. El cuarto con los dos tóxicos es el que más cuesta poblar.** Con la tabla de la nota
  solo pasa con 300 letras, en 2 de 6 (del 4 % al 78 %, son pocas); con 150 o menos no pasa del 5
  % de media. Con otras dos, de códigos más corrientes, se puebla en 8 de 16 con 150 letras (25-75
  %) y en 1 de 16 con 75 (0-30 %). Con estas tablas y 150 letras, cada zona con un solo tóxico se
  puebla en las 16. Todo en 100 años. Que sea el que más cuesta se ha mirado después de ver los
  datos.
- **8.24. La depredación puede deshacer la diversidad.** En 8 de las 24 simulaciones con ataque en
  que se puebla alguna zona con un tóxico, se vacía después al menos una; sin ataque, en ninguna
  de 12. Con las mismas longitudes (75 y 150 letras) son 3 de 11 y 0 de 12: hacen falta más
  semillas. A veces se repuebla. Análisis pensado después de ver los datos. Sin ataque salen los
  mismos nichos (2,34 frente a 2,29 con 75 letras; 2,84 frente a 2,68 con 150).
- **8.25. Hace falta tiempo.** Las zonas con tóxico empiezan a poblarse entre los años 6 y 99
  (mirado después de ver los datos); en los pilotos de 20 años apenas se veía. Con cromosomas
  cortos la serie sigue cambiando a los 100 años.

**Las predicciones.** Con 34 letras solo se puebla el noroeste: sí, en las seis. Con 51 y 75 se
puebla al menos una zona con tóxico en la mayoría: con 75 sí, con 51 no. El cuarto con los dos
tóxicos, vacío: sí. Con 150 y 300 las zonas se pueblan antes: sí. Con 150 y 300 ganan los
generalistas y hay menos nichos que con 75: **no**, hay más. En el control uniforme, un solo
nicho: sí, pero no podía ser de otra manera.

**La respuesta a las preguntas.** 1: sí, salen formas de vida distintas, cada una en su sitio. 2:
no hace falta que falte sitio: con más letras hay más, y no se sabe si es por el sitio. Con 34
letras y la tabla de la nota no llegan a salir; con otras dos, a veces sí. 3: la especialización por
zonas sale con el tablero desigual; con el tablero igual no puede salir.

### Notas y límites de la tercera parte

- **No está separado por qué fallan los cromosomas cortos.** Para vivir con un tóxico bastan unas 22
  letras (la fotosíntesis entera y poco más que el código de la resistencia), así que en 34 cabe un especialista. Lo más probable es
  que falten letras libres donde pueda aparecer el código nuevo: con 34, dos capacidades
  enteras (la fotosíntesis y la reproducción, por ejemplo) ya no dejan ninguna. Sería otra manera de que el sitio cuente, en contra de la diversidad
  y no a favor. No está medido. Con otras dos tablas, de códigos más corrientes, los de 34 letras sí
  pueblan alguna zona con tóxico en 11 de 16 simulaciones: les faltaban, al menos en parte, ocasiones de
  encontrar el código.
- **Los años importan.** Parte de la diferencia entre longitudes puede ser retraso: con más de 100
  años, los cromosomas de 51 letras quizá poblaran más zonas.
- **«No anidados» no estaba definido con esa precisión** antes de mirar: el criterio decía que los
  nichos no fueran uno parte del otro «en todos los casos». Con la lectura estricta de la tabla lo
  cumplen en más de la mitad de las muestras 3 semillas de 6 con 75 y 102 letras, 4 con 150 y 5 con
  300. La causa principal de que no sean más es que la segunda zona se puebla tarde.
- **La tabla de zonas que se vacían** y la de los años en que se pueblan se pensaron después de ver los
  resultados.
- **Un solo valor de casi todo:** coste del tóxico 1, luz 4, mutación 0,005, tablero de 64 × 32, una
  sola tabla del código y zonas fijas. Tablero grande, sin probar. Los hallazgos 8.19 a 8.23 se han
  repetido con otras dos tablas ([comprobaciones del 8](../comprobaciones-8/RESULTADOS.md)).
- **Los nutrientes** solo se han visto en pilotos de 20 años.

**Tests:** `tests/cromosoma-sustancias.test.js`. Comprobado el 2026-12-26: `npm test` en verde, y los
experimentos anteriores, iguales a los de `main`.

### Los cromosomas cortos: qué les falta para poblar las zonas con tóxico

**Estado (2026-12-30): tanda hecha (48 de 48 simulaciones) y leída; resultados y hallazgos 8.38 a 8.41 al final del
apartado, sin revisar por Juan Luis.** El diseño, los criterios y las predicciones se escribieron el 2026-12-26, antes de la
tanda, y no se han cambiado. Encargo de la sesión
que coordina la jornada del 26 de diciembre, para cerrar la primera de las notas de arriba. No cambia ninguna regla.

**Pregunta.** Con 34 letras no se puebla ninguna zona con tóxico en 100 años (0 de 6 semillas) y con 51, en 2 de 6. Para vivir con
un tóxico hace falta `2 · f + r > 28,14` (`f`, nivel de fotosíntesis; `r`, el de la resistencia), que son unas 22 letras: caben en 34. ¿Qué falla?

| | Hipótesis | Qué la apoyaría | Qué iría en contra |
|---|---|---|---|
| a | **Falta sitio:** no quedan letras libres donde ensayar un código sin romper lo que sirve | Veredicto 2 «se cruza antes», con el 3 «sobre todo el sitio» (faltan letras para el código) o con el 3 bis (faltan para la fotosíntesis) | Veredicto 2 «aliviar el sitio no basta» |
| b | **Solo falta tiempo** | Veredicto 1: cruzan 7 de 8 o más en 300 años | Cruza 1 de 8 o ninguna |
| c | **Falta fotosíntesis:** en la zona limpia no hace falta mucha, y sin ella alta la resistencia no basta | Veredicto 3 «sobre todo la fotosíntesis» y veredicto 4 «se cruza antes» | Veredicto 4 «no basta» (con reservas, abajo) |
| d | **Nacen menos:** sin sitio para la reproducción hay menos crías y menos ocasiones | Veredicto 3 «sobre todo que nacen menos» | Que el ritmo de nacimientos sea parecido |
| e | **Nacen y no prosperan:** salen crías capaces, pero no fundan población | Veredicto 5 | Que prosperen igual que con 150 letras |

**La fotosíntesis puede ser baja por dos razones** que hay que distinguir: porque le quita el sitio otra capacidad (entonces c es una forma de a) o porque en la zona limpia no se selecciona más. Lo dice
el veredicto 3 bis.

a, c y d no se excluyen, y cualquiera de ellas puede dar además que con más tiempo se cruce: b solo dice si 300 años bastan. La
hipótesis de que el código es demasiado raro la prueba otra tanda, con otras tablas de código (`comprobaciones-8`), y aquí no se repite.

#### Cómo se mide

Cada simulación acaba al **cruzar**: cuando una de las dos zonas con un solo tóxico pasa de la mitad de sus casillas ocupadas (lo mismo
que «se puebla» en la tabla de arriba). Lo que se mide es cuánto se tarda y qué pasa hasta entonces. Lo hace
`herramientas/cromosoma-cruce.mjs`, con las cuentas de `herramientas/vecindario.mjs`.

**El vecindario mutacional.** Un día de cada veinte se toma a las madres de todos los que han nacido ese día (no a la población entera: las que
más crían son las del borde) y se calcula, sin sortear nada, qué parte de las crías que podría dar cada una:

1. **gana el código** de una resistencia que la madre no tiene;
2. y además **a la madre le bastaría su fotosíntesis** para vivir con la resistencia que sale;
3. y además **el código nuevo no pisa la fotosíntesis**: la cría podría vivir en la zona del tóxico;
4. y además no pierde nada de reproducción ni de defensa (solo descriptivo).

Aparte se cuenta la otra vía, **mejorar** un código que la madre ya tenía. Con eso, las crías capaces que se esperan al año son un producto:

`nacimientos al año × códigos ganados por nacimiento × parte con madre de fotosíntesis bastante × parte sin romperla`

y la diferencia entre 150 y 34 letras se reparte, en logaritmos, entre **sitio** (códigos ganados y no romper), **fotosíntesis** y **ritmo** de nacimientos. Las
partes suman 1. El reparto se hace con los años que van del fin del arranque al 100 (o al cruce), que son los de la tabla que se quiere explicar.

Son cuentas de primer orden: no descuentan que otra mutación de la misma cría la estropee (más o menos una de cada diez, igual con
todas las longitudes). `tests/vecindario.test.js` las compara con sortear 400 000 crías con la mutación del motor. **Controles:** ganar el código de la capacidad sin efecto; y las crías
capaces que de verdad nacen, contadas una a una al acabar su primer día, frente a las que se esperan de los nacidos que llegan vivos a ese momento.

#### Series

Ocho semillas nuevas (301 a 308) en cada una; entre series son muestras independientes. Lo demás, como en la serie 15.

| Serie | Letras | Años como mucho | Qué cambia | Para qué |
|---|---|---|---|---|
| `base-L34` | 34 | 300 | nada | 1, 2, 3, 4 y 5 |
| `alivio-L34` | 34 | 300 | sin ataque, defensa, movilidad ni reproducción leídas del cromosoma | 2 |
| `base-L150` | 150 | 100 | nada | 3 y 5 |
| `base-L51` | 51 | 300 | nada | 1 |
| `alivio-L150` | 150 | 100 | como `alivio-L34` | control de 2 |
| `exigente-L34` | 34 | 300 | luz 3 y coste del tóxico 0,5 | 4 |

- **El alivio** deja libres las 17 letras de la reproducción y las de la defensa, pero cambia también el ritmo de cría: sin esa capacidad todos lo intentan en
  cada ciclo. Por eso la comparación se hace por años y **por nacimientos**, y se repite con 150 letras, donde sobra sitio.
- **La zona limpia exigente** sube la fotosíntesis que hace falta para vivir en ella de 7,07 a 9,43 sin tocar el cromosoma. La frontera
  con el tóxico queda en `3 · f + r > 42,28`, algo más dura: con `f` = 13,5 pide `r` > 1,8 en vez de 1,1, y con 13, 3,3 en vez de 2,1. Así que un «sí» vale, y un «no»
  vale menos. No hay manera de subir una sin mover la otra con los parámetros que existen.

#### Criterios

Los aplica `cortos/analiza.mjs`, comiteado con este plan. **Sin las ocho simulaciones terminadas en todas las series de un criterio no hay veredicto.**

| Nº | Se mide | Sí | No | No concluyente |
|---|---|---|---|---|
| 1 (b) | Cuántas cruzan en 300 años, con 34 y con 51 letras, aparte | 7 u 8 de 8: «basta con esperar» | 0 o 1: «no basta con 300 años» | De 2 a 6: se da la frecuencia con su intervalo |
| 2 (a) | `alivio-L34` frente a `base-L34`: qué grupo cruza antes (rangos logarítmicos, permutación exacta, una cola) | p < 0,05 **y** más cruces por nacimiento (límite inferior del 90 % sobre 1). Con lo primero y sin lo segundo: «puede ser solo porque nacen más» | Con el alivio cruzan 0 o 1, o el intervalo del 95 % no llega al doble por año | Lo demás |
| 2, control | Lo mismo con 150 letras | Si el alivio también acelera ahí (intervalo sobre 1), lo de 34 no se atribuye al sitio | El intervalo no llega al doble | Lo demás |
| 3 (a, c, d) | Reparto de la diferencia entre 150 y 34 letras; intervalos del 95 % remuestreando simulaciones | «Sobre todo X» si el límite inferior de su parte pasa de 0,5. «Las dos cosas» si sitio y fotosíntesis pasan de 0,1 | — | Lo demás. También si no está claro que con 150 salgan más del doble de crías capaces, o si en alguna de las dos series la mayoría viene de mejorar un código que ya había |
| 3 bis | Si falta fotosíntesis, ¿es porque compite por el sitio? Parte de las madres con 13 o más, por simulación, `alivio-L34` frente a `base-L34` (permutación exacta, una cola) | p < 0,05: «sube cuando no compite» | — | Lo demás |
| 4 (c) | `exigente-L34` frente a `base-L34`, como en 2 | Como en 2 | Cruzan 0 o 1 | Lo demás. La prueba no vale si la fotosíntesis de las madres no sube al menos 1 |
| 5 (e) | Cruces por cada cría capaz nacida, 34 frente a 150 letras | Intervalo entero por debajo de 1: «nacen y prosperan menos» | Entero por encima de 0,5: «prosperan igual o más» | Lo demás, o si nacen menos de 20 con 34 letras |

**Fuerza de la prueba 2.** Con 8 y 8 semillas, si sin alivio cruzaran una vez cada 1 000 años, un alivio que multiplicara el ritmo por 3 saldría el 36 % de las veces; por 5,
el 72 %, y por 10, el 95 %. Si cruzaran una vez cada 3 300 años, por 10 saldría el 67 %. Un efecto pequeño del sitio se quedará en «no concluyente».

#### Lo que ya se sabía al escribir esto

- **De los CSV publicados**, mirados para diseñar: en la zona limpia y **antes de cruzar**, la fotosíntesis media es casi la misma con todas las longitudes (de 9,5 a 10,9 con 34 letras
  y de 9,3 a 11,0 con 150, según la semilla). La diferencia de la ficha (10,4 y 11,8) es de los años 50 a 100, cuando con 300 letras las zonas con tóxico ya están
  pobladas. Rebaja la hipótesis c, pero una media no dice cuántos tienen 13 o más.
- **De un piloto por condición** (semilla 901, `cortos/resultados/piloto.txt`):
  - Con 34 letras, en 35 años, no nació ninguna cría capaz ni se esperaba (menos de 0,004 al año): los códigos sí se ganan (de 550 a 910 por millón de nacimientos), pero menos del
    0,3 % de las madres tenía la fotosíntesis en 13 o más. Hacia el año 25 apareció la reproducción y las letras libres bajaron de 19 a 6.
  - Con 34 letras y el alivio, esa parte sube al 44-49 %. Entonces lo que frena es otra cosa: se ganan menos códigos (de 80 a 160 por millón) y de cada diez que valdrían, de siete a nueve pisan la
    fotosíntesis. Se esperaba una cría capaz cada siete a catorce años; en 34 años no cruzó.
  - La de 51 letras cruzó en el año 20 y la de 150, en el 17, con 7 y 40 crías capaces nacidas antes (con 150 se esperaban 60 de todos los nacimientos, y con mucha depredación una de cada cuatro crías no llega viva al final de su primer día). O sea que la mayoría de las crías capaces no llega a fundar una población.
  - La zona exigente llevó la fotosíntesis de las madres a 11,1 en los diez primeros años; en la base, 8,2.

#### Predicciones (de Claude, antes de la tanda y con lo de arriba a la vista)

1. Con 34 letras cruzan de 0 a 3 de 8 en 300 años: «no basta» o «no concluyente», a partes iguales; que cruzaran 7 me sorprendería mucho. Con 51, de 4 a 7.
2. El alivio acelera el cruce con 34 letras (sale que sí la mitad de las veces; si no, «no concluyente»). Con 150 letras no se nota.
3. «Sobre todo la fotosíntesis» (seis de cada diez), por lo visto en el piloto; si no, «las dos cosas» o «no concluyente».
   3 bis: la fotosíntesis sube con el alivio (ocho de cada diez). Si salen las dos, la respuesta es que falta sitio, pero no para el código nuevo: para tener a la vez la fotosíntesis alta y la reproducción.
4. La zona exigente sube la fotosíntesis más de 1 nivel, pero no llega a dar un «sí» (una de cada tres que sí).
5. No se podrá decir: con 34 letras nacerán menos de 20 crías capaces.

#### Cómo repetirlo

```
bash experimentos/08-cromosoma-circular/cortos/lanza.sh 6 110     # la tanda; repetida, sigue donde se quedó
node experimentos/08-cromosoma-circular/cortos/analiza.mjs        # el informe, también en cortos/resultados/informe.txt
```

La orden de una simulación, con `N` letras y semilla `S`, está en `una`, en `lanza.sh`:

```
node herramientas/cromosoma-cruce.mjs --parametros experimentos/08-cromosoma-circular/parametros.json --semilla S --anios 300 --salida F.json
  columnas=64 filas=32 poblacionArranque=125 ataqueCromosoma=si movilidadCromosoma=si reproduccionCromosoma=si mortalidad=3.5e-5
  mutacionLetra=0.005 toxicos=2 costeToxico=1 longitudCromosoma=N
```

con `ataqueCromosoma=no movilidadCromosoma=no reproduccionCromosoma=no` detrás en las de alivio y `ganancia=3 costeToxico=0.5` en la exigente.

**Coste.** Calculado con el piloto (de 1,6 a 2,2 segundos de procesador por año simulado) y con los 3 segundos de reloj por año que midió `comprobaciones-8` con 34 letras y otras seis simulaciones en marcha: unos
440 minutos de un hilo, **de 80 a 90 minutos con 6 hilos**; si no cruzara ninguna, unos 110. Con el Mac saturado como la noche del 26 (de 4 a 5 segundos por año con 34 letras, y 10 o más con 150), de 120 a 150. Las simulaciones que no
acaben guardan su estado y la misma orden las sigue; van de más a menos necesarias, y si algo se queda fuera son la exigente (4) y el control de 150 letras.

| Decisión | Quién | Alternativa |
|---|---|---|
| Parar al cruzar | Claude, 2026-12-26, sin revisar por Juan Luis | Correr hasta el final: más caro, y lo de después no contesta a la pregunta |
| Medir a las madres de los nacidos, no a toda la población | Claude, ídem | La población entera, que da mucho peso al interior, donde casi no se cría |
| Aliviar quitando tres capacidades a la vez | Claude, ídem | Una a una: más limpio y el triple de caro |
| Ocho semillas | Claude, ídem | Doce solo en las dos primeras series, si el veredicto 2 queda en el aire |
| No probar a poner el código a mano en poblaciones ya evolucionadas | Claude, por la decisión de Juan Luis del 2026-12-26 sobre el arranque | Sería la prueba más directa de c y de e |

#### Resultados

La tanda corrió el 30-12-2026 de 04:13 a 05:42 (hora peninsular), por la cola común, con el commit `8ea3b8e`; las 48 simulaciones acabaron. El
informe entero es `cortos/resultados/informe.txt`, y los veredictos son los de `cortos/analiza.mjs`, sin tocar. Los años
cuentan desde el principio de la simulación (el arranque dura de 0,7 a 1,5 años con 34 letras; en la zona exigente, hasta 4,4).

| Serie | Cruzan | Año del cruce | Cruces por siglo | Por millón de nacimientos | Crías capaces nacidas | Fotosíntesis de las madres (13 o más) |
|---|---|---|---|---|---|---|
| `base-L34` | 6 de 8 | 9,8 · 25 · 36 · 45 · 54 · 127; dos pasan de 300 | 0,68 | 0,48 | 36 | 10,4 (2 %) |
| `alivio-L34` | 8 de 8 | de 29 a 199 | 1 | 0,81 | 100 | 11,2 (26 %) |
| `exigente-L34` | 6 de 8 | de 7,0 a 295; dos pasan de 300 | 0,48 | 0,7 | 86 | 12,5 (61 %) |
| `base-L51` | 7 de 8 | de 23 a 165; la otra se extingue en el año 23 | 1,2 | 0,99 | 115 | 10,3 (6 %) |
| `base-L150` | 8 de 8 | de 12 a 66 | 3,1 | 2,5 | 59 | 10,0 (5 %) |
| `alivio-L150` | 8 de 8 | de 1,6 a 35 | 6,2 | 4,6 | 95 | 11,0 (13 %) |

Las dos últimas columnas son de los años que van del fin del arranque al 100 o al cruce; la fotosíntesis, media de todas las
madres medidas. Nacen al año casi los mismos con 34 letras que con 150 (12 200 y 12 800).

**Cómo cruzan.** Los que pueblan la zona llevan la fotosíntesis casi entera (de 12,8 a 14,0) y poco más que el código de la
resistencia (de 1,1 a 3,7 con 34 letras; de 1,3 a 3,7 con 51), lo que pide la cuenta `2 · f + r > 28,14`.

**El control de la cuenta.** Las crías capaces que nacen de verdad, contadas una a una, se parecen a las que da la cuenta de
primer orden: 32 frente a 33 (`base-L34`), 40 y 51, 52 y 52, 95 y 71, 59 y 63, 95 y 79.

**Los veredictos.**

| Nº | Veredicto | Con qué |
|---|---|---|
| 1, 34 letras | No concluyente | Cruzan 6 de 8 en 300 años ([35 a 97] %) |
| 1, 51 letras | **Basta con esperar 300 años** | Cruzan 7 de 8 ([47 a 100] %) |
| 2 (sitio) | No concluyente | 8 cruces con el alivio frente a 6; p = 0,35; por año, × 1,6 [0,47 a 5,4]; por nacimiento, × 1,7 [0,62 a 4,9] |
| 2, control | No se ve que el alivio acelere donde sobra sitio, pero el intervalo no descarta que lo doble | 8 frente a 8; p = 0,072; por año, × 2 [0,65 a 6,1] |
| 3 (qué falta) | No concluyente: no está claro que con 150 letras salgan más del doble de crías capaces | × 11 [1,9 a 230]; de la diferencia, sitio 0,5 [0,31 a 1,8], fotosíntesis 0,48 [−0,85 a 0,69], ritmo 0,018 [−0,062 a 0,17] |
| 3 bis | **La fotosíntesis sube cuando no compite** con otras capacidades | Madres con 13 o más: 23 % con el alivio y 5 % sin él, por simulación; p = 0,0014 |
| 4 (fotosíntesis) | No concluyente; la prueba vale (la fotosíntesis de las madres sube 2,1) | 6 frente a 6 cruces; p = 0,73; por nacimiento, × 1,5 [0,48 a 4,5] |
| 5 (nacen y no prosperan) | No concluyente | 36 crías capaces con 34 letras y 59 con 150; cruces por cada una, × 1,2 [0,35 a 4] |

El 3 sería «no concluyente» también por la otra regla: con 34 letras, el 76 % de las crías capaces que se esperan vienen de
mejorar un código que la madre ya tenía, no de ganarlo (con 150, el 25 %). Está casi todo en dos semillas (302 y 306, con el 1 % y
el 0 % de ganar); en las otras seis, del 58 al 100 % viene de ganarlo.

**La pregunta, hipótesis por hipótesis.**

| | Hipótesis | Qué ha salido |
|---|---|---|
| b | Solo falta tiempo | Con 51 letras, sí (7 de 8). Con 34, casi: 6 de 8, y 5 de ellas antes del año 55 |
| a | Falta sitio | El alivio no acelera de forma que se vea con 8 semillas (2). Pero el sitio sí le quita fotosíntesis (3 bis) |
| c | Falta fotosíntesis | Con 2,1 niveles más de fotosíntesis no se cruza antes (4, no concluyente). Cuando falta, es por el sitio (3 bis) |
| d | Nacen menos | No: nacen al año casi los mismos, y el ritmo explica como mucho el 17 % de la diferencia (3) |
| e | Nacen y no prosperan | No se sabe (5). Las cruces por cada cría capaz se parecen con 34 y con 150 letras |

O sea: **los cromosomas cortos sí pueblan las zonas con tóxico, más despacio.** Con 150 letras se cruza unas cinco veces más por
nacimiento que con 34. De esa diferencia, sitio y fotosíntesis ponen cada uno más o menos la mitad, sin que se pueda separar con
8 semillas, y la fotosíntesis que falta con 34 letras es en parte la que le quitan las otras capacidades. La pregunta salía
de que en la tercera parte no cruzara ninguna de 6 en 100 años, y eso no se ha repetido (abajo, «Fuera de criterio»).

#### Resultados frente a las predicciones

1. «Con 34 letras cruzan de 0 a 3 de 8 en 300 años; que cruzaran 7 me sorprendería mucho»: **falló**, cruzan 6. «Con 51, de 4 a
   7»: acertó, 7.
2. «El alivio acelera el cruce con 34 letras (la mitad de las veces); si no, no concluyente. Con 150 no se nota»: no concluyente,
   dentro de lo previsto. Con 150 no se ve, pero el intervalo no lo descarta.
3. «Sobre todo la fotosíntesis»: **falló**; no concluyente, con el sitio y la fotosíntesis a medias. 3 bis, «la fotosíntesis
   sube con el alivio»: acertó.
4. «La zona exigente sube la fotosíntesis más de 1 nivel, pero no da un sí»: acertó (+2,1, no concluyente).
5. «No se podrá decir: con 34 letras nacerán menos de 20 crías capaces»: **falló**, nacieron 36, y se ha podido aplicar el
   criterio (no concluyente).

#### Hallazgos de los cromosomas cortos (sin revisar por Juan Luis)

- **8.38. Con 34 letras también se pueblan las zonas con tóxico: es cuestión de tiempo.** En 300 años cruzan 6 de 8
  simulaciones, 5 de ellas antes del año 55; con 51 letras, 7 de 8 (criterio 1: «basta con esperar»). Lo hacen con la
  fotosíntesis casi entera y poco más que el código de la resistencia.
- **8.39. El «nadie sale» del 8.21 no se repite con otras semillas.** En las mismas condiciones que la serie 15 (tabla de la
  nota, 64 × 32, luz 4) y con las semillas 301 a 308, cruzan 5 de 8 antes del año 100, frente a 0 de 6 con las semillas 1 a
  6. Si las dos muestras salieran de lo mismo, una diferencia así se daría el 3 % de las veces (Fisher, una cola). No es el
  código ni la herramienta: comprobado (abajo).
- **8.40. Cuanto más corto, más lento, y no porque nazcan menos.** Por millón de nacimientos se cruza 0,48 veces con 34
  letras, 0,99 con 51 y 2,5 con 150. Nacen al año casi los mismos; el ritmo de nacimientos pone como mucho el 17 % de la
  diferencia entre 34 y 150 letras.
- **8.41. Con poco sitio, la fotosíntesis alta compite con las otras capacidades.** Con 34 letras, quitar del cromosoma el
  ataque, la defensa, la movilidad y la reproducción lleva a las madres con fotosíntesis de 13 o más del 5 al 23 %
  (p = 0,001). Con 150 letras el mismo cambio no la sube de forma clara (11 frente a 9 %, p = 0,45; mirado después). Aun así,
  dejar ese sitio libre no hace cruzar antes de una forma que se vea con 8 semillas (8 frente a 6 cruces, p = 0,35).

#### Fuera de criterio

- **La serie publicada con 34 letras no se repite (8.39).** Antes de escribirlo se comprobó: (1) el código de esta rama repite
  byte a byte los 6 primeros años de la semilla 1 publicada (`sustancias-L34.csv`, con `cromosoma-capacidades.mjs`), así que
  el motor no ha cambiado para esta configuración; (2) la semilla 301 da exactamente el mismo mundo a los 1 200 días con el
  rastro de linaje que lleva `cromosoma-cruce.mjs` y sin él, así que medir no cambia la simulación; (3) en los CSV publicados
  ninguna de las 6 semillas pasa del 7 % de ocupación en las zonas con un tóxico en 100 años. Cruzar es lo mismo en las dos
  herramientas (pasar del 50 %, mirado cada 20 días).
- **Toca también a `comprobaciones-8` (1A).** Allí se atribuyó a la tabla de código que con las tablas 1 y 2 cruzaran 6 y 5 de
  8 frente a 0 de 6 con la de la nota (p = 0,01 y 0,03). Con la tabla de la nota y semillas nuevas cruzan 5 de 8 en 100 años,
  así que esa diferencia puede ser de las semillas y no de la tabla.
- **Con el alivio se ganan muchos menos códigos** (140 por millón de nacimientos, frente a 720 sin él) aunque quedan más
  letras libres (19 frente a 9). Ya se vio en el piloto. Sin explicar.
- **Con 34 letras, la mayoría de las crías capaces vienen de mejorar un código que ya había**, pero solo en dos semillas (arriba,
  junto a los veredictos).

#### Notas y límites

- **Ocho semillas dan poca fuerza** (ver «Fuerza de la prueba 2»). Los «no concluyente» del 2 y del 4 no son un «no».
- **Cada simulación para al cruzar.** No dice si la población de la zona se mantiene; en la tercera parte, con ataque, se
  vaciaron 13 de 47 zonas pobladas.
- El control del 3 bis con 150 letras se miró después de ver los resultados, y le falta una simulación: la semilla 305 de
  `alivio-L150` cruzó en el año 1,6, antes de tener años medidos.
- Lo de la tanda `compC` (`comprobaciones-8`, otras tablas de código) se ha leído junto con esta: con códigos más corrientes,
  34 letras también cruzan (6 y 5 de 8). Lo que ninguna de las dos separa es cuánto pesa el sitio y cuánto encontrar el código.

#### Para el cierre con Juan Luis (propuesta)

No se ha tocado nada fuera de este apartado: lo publicado lo cambia el cierre.

- **8.21**, en `HALLAZGOS.md` y en la tercera parte de esta ficha: la frase «Con 34 nadie sale de la zona sin tóxicos; con
  51, en 2 semillas de 6» vale para las semillas 1 a 6 en 100 años. Propuesta: añadir «Con otras 8 semillas, 34 letras
  cruzan en 5 antes del año 100 y en 6 en 300 (8.38 y 8.39)».
- **Notas y límites de la tercera parte**, primera nota («No está separado por qué fallan los cromosomas cortos»): remitir a
  este apartado.
- **`sustancias/descripcion.html`**, línea 41 («Con 34 letras nadie sale del cuarto sin tóxicos»), 67 («con 34 deja a todos
  en el cuarto sin tóxicos») y el apartado «Lo que no se sabe todavía» (por qué los cromosomas cortos no salen de la zona sin
  tóxicos): lo mismo, en la app.
- **`comprobaciones-8`, 1A**: matizar que la diferencia con la tabla de la nota puede ser de las semillas.
- **`HALLAZGOS.md`**: los cuatro hallazgos nuevos, 8.38 a 8.41.

### Los nutrientes repartidos de forma desigual

**Estado (2026-12-30): tanda hecha (48 de 48 simulaciones) y leída; resultados y hallazgos 8.42 a 8.45 al final del
apartado, sin revisar por Juan Luis.** El diseño, los criterios y las predicciones se escribieron el 2026-12-26, antes de la
tanda y vistos cinco pilotos de menos de 8 años, y no se han cambiado. Diseño de Claude (Opus 5.6), sin revisar por Juan Luis. No hay reglas nuevas ni se toca el motor.

**Pregunta.** ¿Dan formas de vida distintas los nutrientes repartidos de forma desigual por el tablero, como las dieron los
tóxicos? Y dos más: ¿hace falta que la luz sea escasa?, ¿lo favorece que falte sitio en el cromosoma (la hipótesis de Juan Luis)?

**En qué se diferencia de los tóxicos.** Un tóxico cierra una zona a quien no lo resiste; un nutriente solo la hace mejor
para quien lo absorbe. Con luz bastante se vive igual en todas partes, así que lo único que puede seleccionar la
absorción es que quien gana más energía cría antes. Con el tablero lleno eso cuenta poco. La cuenta (es una cuenta, no una medida):
una cría nace con 70 de energía y necesita más de 180 para criar; rodeada de vecinos vive unos 3 570 ciclos de media.

| Luz | Fotosíntesis | Gana por ciclo, sin nutriente | Ciclos hasta poder criar | Con absorción de nivel 5 | Parte de la vida que se ahorra |
|---|---|---|---|---|---|
| 2,4 | 13 | 0,10 | 1 055 | 240 | 23 % |
| 4 | 11 | 0,56 | 195 | 120 | 2 % |

En contra tiene la mutación: con 0,005 por letra, cada nacimiento estropea el código de una absorción (4 letras) el 1,5 % de
las veces. De ahí la primera predicción: con luz 2,4 la absorción se mantiene de sobra y con luz 4 está en el límite.

#### Diseño

Base de la tercera parte (64 × 32, ataque, movilidad y reproducción en el cromosoma, mortalidad 3,5 · 10⁻⁵, mutación 0,005, tabla
de código 0), sin tóxicos, con `nutrientes=2` y `gananciaNutriente=1` (un nutriente entero da algo menos de lo que cuesta vivir: 1 frente a
1,01). Ocho semillas (301 a 308) en cada serie.

| Orden | Serie | Qué cambia | Para qué |
|---|---|---|---|
| 1 | `zonas-l2.4-L75` | luz 2,4, 75 letras | La principal |
| 1 | `uniforme-l2.4-L75` | además, `repartoSustancias=uniforme` | Control: la misma cantidad de nutrientes, por igual |
| 2 | `zonas-l2.4-L300` | 300 letras | El sitio: en 75 no caben enteras las seis capacidades que se usan (102 letras); en 300, de sobra |
| 3 | `zonas-l4-L75` | luz 4 | La escasez |
| 4 | `zonas-l2.4-L51` | 51 letras | Apoyo: aún menos sitio. No decide nada |
| 5 | `toxicos-l4-L75` | luz 4 y además `toxicos=2` | Apoyo: las dos cosas a la vez. No decide nada |

- **Todas evolucionan el mismo tiempo: 50 años desde que acaba el arranque.** Con poca luz la vida tarda en encenderse entre medio año
  y varios, y contar desde el año 0 mezclaría esa suerte con lo que se mide. Se espera al arranque 60 años como mucho.
- **Ventana:** de los 25 a los 50 años después del arranque. Una muestra cada 100 días.
- Las series son **muestras independientes** aunque compartan números de semilla.

#### Medidas

Están en `herramientas/medidas-nutrientes.mjs`, con tests de respuesta conocida (`tests/medidas-nutrientes.test.js`).

- **Aprovechar un nutriente:** que su absorción le diera al menos 0,1 de energía por ciclo donde el nutriente está entero, la
  décima parte de lo que cuesta vivir. Con ganancia 1 es un nivel de 1,4 o más: el código suelto (nivel 1) no cuenta.
- **Forma** de un organismo: no aprovecha ninguno, solo el 1, solo el 2 o los dos. Sale de sus genes, no de dónde está, y
  por eso el control uniforme también puede tener varias. Es lo que no pasaba con los «nichos» de los tóxicos (hallazgo 8.20): allí el control solo podía dar uno.
- **Conviven los dos especialistas:** en la misma muestra, «solo 1» y «solo 2» son el 10 % de la población o más cada uno. Una
  simulación cuenta si pasa en más de la mitad de las muestras de la ventana.
- **Separación** (de −1 a 1): cuánto más frecuente es cada especialista donde solo está su nutriente que donde solo está el otro.
  Es la media de dos restas: «solo 1» en el suroeste menos en el noreste, y «solo 2» en el noreste menos en el suroeste. Vale 1 si cada
  zona es solo de los suyos y 0 si la zona da igual. Cada organismo pesa lo mismo en toda la ventana. Las dos zonas
  tocan un polo cada una, así que el refugio de los polos no la inclina hacia ningún lado.
- **Dependen de su nutriente** (la medida que se parece a la de los tóxicos): además de convivir, al menos un 10 % solo podría vivir en el oeste
  (nicho `NO+SO`) y otro 10 % solo en el norte (`NO+NE`), contando luz y nutrientes y sin cazar. Se calcula siempre con los nutrientes por zonas,
  también en el control. Es una estimación, sin veredicto: la referencia son 3 de 6 semillas con tóxicos y 75 letras.
- **Capacidad sin efecto:** su nivel en cada zona se resta del de la absorción, y se da qué parte de la población la «aprovecharía». Lo que no la supere no está seleccionado.
- Para describir: número efectivo de formas, generalistas en el noroeste (donde están los dos nutrientes), fotosíntesis y ocupación por zona, año en que cada código llega
  al 5 % de la población, energía que viene de los nutrientes y muertes por depredación (cocientes de totales).

#### Criterios

Los aplica `nutrientes/analiza.mjs`. Ningún veredicto sale con menos de 8 simulaciones terminadas en cada serie que usa. Una simulación que no se enciende o se
extingue cuenta como «no conviven» y no entra en la separación; con más de 2 así en una serie, no concluyente. Intervalos del 95 % entre simulaciones.

**N1. ¿Dan formas de vida distintas?** (series del orden 1)

| Veredicto | Qué tiene que pasar |
|---|---|
| **Sí** | Conviven en 5 simulaciones de 8 o más con zonas, y en más que en el control con p < 0,05 (Fisher, dos colas: 5 frente a 0, 6 a 1, 7 a 2 u 8 a 3); **y** el intervalo de la separación, entero por encima de 0,25 |
| **El reparto las ordena, pero no las crea** | La separación, como en el «sí», pero también conviven en 5 o más del control |
| **No** | Los dos códigos han llegado al 5 % de la población en 6 simulaciones o más **y** el intervalo de la separación, entero por debajo de 0,25 |
| **No concluyente** | Lo demás. En particular, si no se han encontrado los dos códigos: no haberlos encontrado no dice que no sirvan |

Si de verdad convivieran en 8 de cada 10 simulaciones, y en 1 de cada 20 con el reparto por igual, el recuento saldría bien el 88 % de las veces; si fuera en 6 de cada 10, el 49 %.

**N2. ¿Hace más la escasez?** Separación con luz 2,4 menos con luz 4 (Welch). **Sí** si el intervalo queda entero por encima de 0; **al revés**, entero por debajo; **no
cambia**, entero entre −0,25 y 0,25; lo demás, no concluyente. **N3. ¿Lo favorece que falte sitio?** Lo mismo con 75 letras menos 300. «Sí» apoya la hipótesis de Juan Luis.
En las dos, si en ninguna de las dos series el intervalo de la separación queda por encima de 0, no concluyente: no habría nada que comparar.

**Lo que no podrán decir.** Son dos valores de luz y dos longitudes: dan el sentido del cambio, no un umbral. En N3, alargar el cromosoma también hace más fácil
encontrar un código; eso juega a favor del largo, así que un «sí» sería más sólido que un «al revés». El control uniforme tiene separación 0 por simetría: lo que
pone a prueba es la convivencia. Y que sean dos zonas con premio distinto está puesto en el tablero: lo que no está puesto es que salga un especialista para cada una y no
un generalista para todas, ni que el premio baste para que se note.

#### Pilotos

Cinco simulaciones de 100 s de reloj, con semillas que no se usan en las series. Están en `nutrientes/pilotos/`. **Vistos antes de escribir las predicciones.**

| Piloto | Acaba el arranque (año) | Llega al año | Qué se ve al final |
|---|---|---|---|
| luz 2,4, 75 letras, s401 | 2,0 | 5,6 | «Solo 1» es el 85 %, en las cuatro zonas; nadie aprovecha el 2 |
| luz 2,4, 75 letras, s402 | 3,2 | 7,5 | «Solo 2» es el 27 % en el noroeste y el 41 % en el noreste, 0 % en el suroeste y 1 % en el sureste |
| luz 2,4, 300 letras, s401 | 0,5 | 3,6 | Hay de las cuatro formas. «Solo 2» (4 %), casi todos en el noreste; «solo 1» (36 %), en las cuatro zonas |
| luz 4, 75 letras, s401 | 0,3 | 4,4 | «Solo 1», el 29 %, sin relación con la zona |
| luz 2,4, 75 letras, por igual, s401 | 1,0 | 5,3 | «Solo 1», el 6 %; el 2 lo aprovechan 3 organismos |

La vida se enciende con luz 2,4 y el tablero se llena (de 1 700 a 1 900 organismos). En la s401 el nutriente 1 se extiende también adonde no está. Con tan pocos años no dicen nada de la respuesta.

**Coste.** Con el tablero lleno, un año son unos 5 o 6 s de procesador (algo más con 300 letras), que con el Mac saturado de esa noche (carga de 330 a 400) fueron de 20 a 40 s
de reloj. Una simulación de 50 años serían entre 5 minutos, con el núcleo libre, y de 17 a 33, así de saturado. Las 32 que deciden, con 6 hilos: unos 90 minutos con la
máquina a medias, y de 100 a 180 si sigue saturada; entonces harían falta dos tandas. No se ha medido con seis simulaciones a la vez.

#### Predicciones (de Claude, vistos los pilotos)

- **N1:** sí, 60 %; no concluyente, 25 %; no, 10 %; las ordena pero no las crea, 5 %. Con zonas, separación de 0,4 a 0,7. En el control, generalistas o un solo especialista en todo el tablero.
- **N1, dependen de su nutriente:** en menos simulaciones que la convivencia, 2 o 3 de 8, porque nada obliga a perder la fotosíntesis.
- **N2:** sí, 65 %. Con luz 4, separación por debajo de 0,3.
- **N3:** no concluyente, 50 %; al revés (más con 300), 30 %; sí, 15 %. Como con los tóxicos (8.22), espero que cada zona pierda por mutación lo que no le sirve, quepa o no quepa.

#### Órdenes

Desde la raíz, en `bash`. Es una sola lista, de más a menos necesaria, y reanudable: la segunda vez es la misma orden y sigue donde se quedó.

```
bash experimentos/08-cromosoma-circular/nutrientes/lanza.sh 6 138          # 6 hilos; no empieza nada que no fuera a acabar en 138 minutos
LISTA=1 bash experimentos/08-cromosoma-circular/nutrientes/lanza.sh        # lo que queda, sin simular
node experimentos/08-cromosoma-circular/nutrientes/analiza.mjs             # el informe con los veredictos (se rehace solo tras cada simulación)
```

Cada simulación es:

```
node herramientas/formas-nutrientes.mjs --parametros experimentos/08-cromosoma-circular/parametros.json --semilla S --despues 50 --salida …/SERIE-sS
  columnas=64 filas=32 poblacionArranque=125 ataqueCromosoma=si movilidadCromosoma=si reproduccionCromosoma=si mortalidad=3.5e-5
  mutacionLetra=0.005 nutrientes=2 gananciaNutriente=1 ganancia=G longitudCromosoma=L [repartoSustancias=uniforme] [toxicos=2 costeToxico=1]
```

Guarda las muestras (`.csv`), el nivel de cada capacidad de cada organismo al final (`-censo.csv`) y los datos de la simulación (`.json`).

#### Decisiones

| Decisión | Quién | Alternativa |
|---|---|---|
| Luz 2,4 como caso principal, y luz 4 para comparar | Claude, 2026-12-26 | Luz 3, a medio camino |
| `gananciaNutriente` = 1 | Claude, 2026-12-26 | 2: se podría vivir solo del nutriente, sin luz, pero la ventaja estaría más puesta en las reglas |
| 50 años desde el arranque, y no 100 desde el principio | Claude, 2026-12-26 | 100: el doble de máquina. Si algo sigue cambiando a los 50, se dirá |
| 300 letras como caso largo | Claude, 2026-12-26 | 150, donde encontrar un código es menos distinto que con 75 |
| Aprovechar = 0,1 por ciclo; separación mínima, 0,25 | Claude, 2026-12-26 | Son cortes elegidos a ojo; el censo permite mirar otros, y se diría que es posterior |
| Sin control uniforme para luz 4 ni para 300 letras | Claude, por presupuesto | Dos series más |

#### Resultados

Dos vueltas por la cola común, con el código de `4aa115dc` (la segunda, sobre `9fb8d9ad`, que solo añade resultados): el 30-12-2026
de 01:16 a 03:56 (hora peninsular), 25 de las 32 que deciden, y de 05:59 a 06:21, las 7 que faltaban de `zonas-l4-L75` y las 16 de
apoyo. Las 48 acabaron. Ninguna se extinguió ni se quedó sin encender. El informe entero es `nutrientes/resultados/informe.txt`, y
los veredictos son los de `nutrientes/analiza.mjs`, sin tocar.

| Serie | Conviven los dos | Separación | Formas efectivas | No aprovechan ninguno | Energía de los nutrientes | Absorción sobre la sin efecto (1 · 2) |
|---|---|---|---|---|---|---|
| `zonas-l2.4-L75` | 2 de 8 | 0,17 [−0,01 a 0,35] | 1,62 | 51 % | 22 % | 3,59 [−1,30 a 8,48] · 0,81 [−0,02 a 1,63] |
| `uniforme-l2.4-L75` (control) | 1 de 8 | −0,01 [−0,10 a 0,08] | 1,59 | 63 % | 8 % | 1,87 [−1,63 a 5,37] · 0,71 [−0,55 a 1,97] |
| `zonas-l2.4-L300` | 1 de 8 | **0,31 [0,17 a 0,45]** | 2,26 | 57 % | 6 % | **1,40 [0,59 a 2,20] · 1,00 [0,28 a 1,72]** |
| `zonas-l4-L75` | 0 de 8 | 0,02 [−0,02 a 0,06] | 1,22 | 90 % | 1 % | 0,09 [−0,04 a 0,22] · 0,18 [−0,19 a 0,56] |
| `zonas-l2.4-L51` (apoyo) | 1 de 8 | 0,18 [−0,01 a 0,37] | 1,61 | 72 % | 7 % | 1,48 [−0,85 a 3,82] · 0,83 [0,04 a 1,63] |
| `toxicos-l4-L75` (apoyo) | 3 de 8 | 0,44 [0,28 a 0,60] | 2,21 | 52 % | 7 % | 3,18 [1,40 a 4,96] · 1,25 [−0,01 a 2,51] |

En la ventana (de los 25 a los 50 años después del arranque). «No aprovechan ninguno» y «energía de los nutrientes», medias de las 8
simulaciones; lo demás, como en el informe. «Dependen de su nutriente» sale 0 de 8 en todas las series menos la de los tóxicos (5 de 8).

**Los veredictos.**

| Nº | Veredicto | Con qué |
|---|---|---|
| N1 (formas distintas) | No concluyente | Conviven en 2 de 8 por zonas y en 1 de 8 por igual (p = 1); separación 0,17 [−0,01 a 0,35]. Los dos códigos se encontraron en las 8 |
| N2 (escasez) | No concluyente | En ninguna de las dos series la separación queda entera por encima de 0, así que no hay nada que comparar |
| N3 (sitio) | No concluyente | 75 menos 300 letras: −0,14 [−0,35 a 0,07] |

**Lo que se ve debajo de los veredictos.**

- **Con luz 4 los nutrientes no se seleccionan.** La absorción no queda por encima de la capacidad sin efecto, de los nutrientes viene
  el 1 % de la energía y el 90 % no aprovecha ninguno. Es lo que decía la cuenta de arriba (con luz 4 la absorción ahorra el 2 % de la
  vida antes de criar). Por eso la separación es 0 y el N2 no puede salir: con luz 2,4 tampoco queda entera por encima de 0.
- **Con luz 2,4 y 75 letras salen tres cosas distintas según la semilla.** En 3 (301, 303, 307) casi nadie usa los nutrientes
  (85-98 % «ninguno»); en otras 3 (302, 305, 308) hay especialistas, algo ordenados por zonas (separación de 0,21 a 0,53); y en 2 (304 y
  306) la vida sale del nutriente 1, sin apenas fotosíntesis, y se queda en su mitad del tablero (abajo).
- **Con 300 letras los especialistas están más ordenados por zonas que con 75**, y en las 8 simulaciones (separación de 0,09 a 0,63),
  y las dos absorciones quedan por encima de la capacidad sin efecto. Pero conviven, con el criterio de N1, solo en 1 de 8: en las demás
  uno de los dos especialistas no llega al 10 % más de la mitad del tiempo.
- **La mitad del tablero vacía (mirado después de ver los datos).** En `zonas-l2.4-L75`, semillas 304 y 306, el linaje que sale del arranque vive del
  nutriente 1 (absorción de nivel 14 y 12) con fotosíntesis 2 y 5, que con luz 2,4 no basta para vivir sin nutriente. De los
  nutrientes le viene el 85 % y el 67 % de la energía. Ocupa el oeste, donde está el nutriente 1 (unos 1 030 organismos, la mitad que
  en las demás), y **el este se queda vacío los 50 años**: 7 y 18 organismos de media en sus 1 024 casillas. En la ventana, el 98 y el 99 %
  solo podría vivir en el oeste; en 36 de las otras 38 simulaciones sin tóxicos, del 79 al 100 % podría vivir en las cuatro zonas (las otras
  dos son la de 51 letras y la 305 del control, de las que se habla a continuación).
  Pasa desde el arranque: a los 3 años ya están así. En la de apoyo con 51 letras le pasa a una (304) hasta el año 37 más o menos, y
  hacia el 40 se puebla el este con fotosíntesis de 10 a 13. Con 300 letras y con luz 4, en ninguna de 8. En el control uniforme, la 305 tiene
  algo parecido sin mitad vacía: generalistas con fotosíntesis 7 que sacan de los nutrientes la mitad de la energía, en todo el tablero.
- **Con tóxicos (apoyo)** sí hay especialistas de nutriente en su zona y que dependen de ella (separación 0,44; dependen en 5 de 8). No se puede
  atribuir a los nutrientes: el nutriente 1 está en el suroeste con el tóxico 2, y el 2 en el noreste con el tóxico 1, así que quien
  resiste el tóxico de una zona vive donde está uno de los nutrientes (8.20).

#### Resultados frente a las predicciones

1. **N1**: «sí, 60 %; no concluyente, 25 %»: **falló**, no concluyente. «Con zonas, separación de 0,4 a 0,7»: **falló**, 0,17. «En el
   control, generalistas o un solo especialista en todo el tablero»: a medias; en 6 de 8 casi nadie usa los nutrientes, en una hay
   generalistas (305) y en una conviven los dos especialistas (307).
2. **Dependen de su nutriente**, «2 o 3 de 8»: **falló**, 0 de 8. Nadie perdió la fotosíntesis en una población con los dos
   especialistas (en las dos con zonas en que conviven, el 1 % solo podría vivir en el oeste); cuando se perdió (304 y 306), fue
   en toda la población.
3. **N2**: «sí, 65 %»: no concluyente. «Con luz 4, separación por debajo de 0,3»: acertó (0,02), pero con luz 2,4 tampoco salió
   separación clara.
4. **N3**: «no concluyente, 50 %; al revés, 30 %»: no concluyente, con la diferencia del lado de «al revés» (más orden con 300 letras).

#### Hallazgos de los nutrientes (sin revisar por Juan Luis)

- **8.42. Los nutrientes repartidos por zonas no dan, en 50 años, más formas de vida que repartidos por igual.** Los dos
  especialistas conviven en 2 simulaciones de 8 con zonas y en 1 de 8 con los nutrientes por igual, y el número efectivo de formas es el
  mismo (1,62 y 1,59). Con luz 2,4 y 75 letras, la separación por zonas es 0,17 [−0,01 a 0,35] y nadie pasa a depender de su
  nutriente (0 de 8). Con los tóxicos, en el mismo tablero y con luz 4, sí salían (8.19 y 8.20). Criterio N1, no concluyente.
- **8.43. Con luz bastante, los nutrientes no se seleccionan.** Con luz 4 la absorción no queda por encima de la capacidad sin efecto
  (0,09 [−0,04 a 0,22] y 0,18 [−0,19 a 0,56] niveles), de los nutrientes viene el 1 % de la energía y el 90 % no aprovecha ninguno. Lo
  predecía la cuenta del diseño: con luz 4 un nutriente ahorra el 2 % de la vida antes de criar; con luz 2,4, el 23 %.
- **8.44. Con más sitio en el cromosoma, más orden por zonas, no menos.** Con 300 letras la separación es 0,31 [0,17 a 0,45],
  positiva en las 8 simulaciones, y las dos absorciones quedan por encima de la capacidad sin efecto; con 75, 0,17 [−0,01 a 0,35]. La
  diferencia, −0,14 [−0,35 a 0,07], no llega a ser clara (criterio N3, no concluyente), pero va en contra de que la falta de sitio
  favorezca la diversidad, como con los tóxicos (8.21 y 8.22). Con 300 letras también es más fácil encontrar un código.
- **8.45. Con poca luz y poco sitio, a veces la vida sale del nutriente y deja la mitad del tablero vacía.** Con luz 2,4 y 75 letras,
  en 2 simulaciones de 8 el linaje que sale del arranque vive del nutriente 1, con fotosíntesis 2 y 5, ocupa solo su mitad del tablero
  y la otra mitad se queda vacía los 50 años (7 y 18 organismos en 1 024 casillas). En otra, con 51 letras, pasa lo mismo hasta el año 37 y
  después se puebla la otra mitad. Con 300 letras y con luz 4, en ninguna de 8. Mirado después de ver los datos: la separación no
  lo ve, porque la mitad vacía no tiene especialistas.

#### Fuera de criterio

- **8.45 entero.** Ninguna medida lo buscaba. Es una forma de vida distinta, la que más de todo el apartado, pero no convive con
  otra: ocupa una mitad y la otra queda vacía. Para poblar el este haría falta subir la fotosíntesis de 2 a unos 13 niveles, y los
  pasos intermedios no viven allí; lo más probable es que sea eso, y no está medido. Que con 51 letras se saliera hacia el año 40 recuerda a
  los callejones con puerta trasera del artículo; no se ha comprobado que sea lo mismo.
- **La separación no ve una población de un solo especialista confinada en su zona** (fuera de su zona no hay casi nadie, y los
  pocos que hay son de la misma forma), y «dependen de su nutriente» solo se cuenta cuando conviven los dos. Las dos son como se
  fijaron; no se han cambiado.
- **Las de apoyo con tóxicos** dan la separación más alta de todas (0,44), pero los nutrientes y los tóxicos comparten zonas (arriba).

#### Notas y límites

- **Ocho semillas y dos vueltas por la cola.** Las simulaciones no se reanudan: en la primera vuelta una de luz 4 tardó 94 minutos y
  el corte por tiempo dejó 7 para la segunda, donde tardaron 8. Ninguna se repitió ni se descartó.
- **El redondeo de `nivelesDe`** (los niveles de absorción, a enteros) apenas toca a estas medidas: cambia de forma el 1,3 % de los niveles
  posibles con letras al azar. Mirado sin simular el 2026-12-26; no se ha corregido.
- **Cincuenta años.** La simulación con 51 letras que salió de la mitad vacía lo hizo hacia el año 40: con más años, las dos de 75
  podrían hacer lo mismo.
- Sin control uniforme para luz 4 ni para 300 letras (decidido por presupuesto). Para 8.44, eso quiere decir que con 300 letras no se
  sabe si los especialistas conviven más que con los nutrientes por igual.

#### Para el cierre con Juan Luis (propuesta)

No se ha tocado nada fuera de este apartado, salvo las dos líneas de estado (al principio de la ficha y de la tercera parte).

- **`experimentos/HALLAZGOS.md`**: los cuatro hallazgos nuevos, 8.42 a 8.45.
- **Notas y límites de la tercera parte**, última nota («Los nutrientes solo se han visto en pilotos de 20 años»): remitir a este apartado.
- **`sustancias/descripcion.html`**, línea 75 («Si pasa lo mismo con nutrientes […] solo se han hecho pruebas de 20 años»): decir
  lo que ha salido (8.42 a 8.45), en la app.
- **8.45, para decidir**: si merece una tanda propia (más años, más semillas, mirar cuándo y cómo se sale de la mitad vacía) y si
  entra en el artículo de los callejones. No se ha lanzado nada.

## Lo que queda para después

Lo que la nota trae de más, en el orden en que parecía razonable añadirlo (propuesta de Claude,
vista con Juan Luis el 2026-12-25). Los puntos 1 y 2 están hechos en la segunda parte, menos las
cuatro lecturas:

1. **Movimiento** (el nivel da la velocidad): hecho. **Las cuatro lecturas** del cromosoma (al
   derecho, al revés, las posiciones impares y, al revés, las múltiplos de 3): sin hacer. Con
   varias capacidades, hacen que una misma letra sirva a dos cosas: es otra manera de que
   compitan.
2. **Ataque y defensa por niveles**, con el combate del experimento 6: hecho. No ha salido nadie
   que viva sin fotosíntesis.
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
