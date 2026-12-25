# Experimento 8: cromosoma circular

**Característica:** 5, orden a partir del caos ([FILOSOFIA.md](../../FILOSOFIA.md)).

**Estado (2026-12-25): PENDIENTE DE RESULTADOS.**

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
   vivir, y con él cuántos cromosomas al azar valen: de 1 de cada 50 a ninguno.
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
  `mutacionLetra`** (0,002: una letra cada tres o cuatro nacimientos). La letra nueva se sortea con
  las frecuencias de arriba, así que puede salir la misma que había.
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
| Base sin ciclos de luz (`modoLuz = uniforme`) y con `ganancia = 4` | Claude, revisable | Es la base del experimento 6. Con luz 4 ningún cromosoma al azar basta, que es el caso interesante |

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
COMUN="--parametros $P --hilos 5 --semillas 1,2,3,4,5,6 --anios 20 --despues 1"
```

`--anios 20` es el máximo que se simula; `--despues 1` para cada semilla un año después de que
acabe su arranque, que es cuando ya no hay más que ver de cómo se enciende.

**Ojo con `zsh`** (la terminal por defecto de macOS): no parte `$PEQ` ni `$COMUN` en palabras, la
herramienta recibe un solo argumento que no entiende y **simula el tablero grande sin avisar**.
Hay que ejecutar las órdenes en `bash`, o escribir antes `setopt shwordsplit`. La cabecera del
informe dice el tablero que se ha simulado de verdad: conviene mirarla.

| Nº | Orden | Salida en `resultados/` |
|---|---|---|
| 1 | `node herramientas/cromosoma.mjs $COMUN $PEQ ganancia=G`, con G = 20, 10, 6, 4, 3 y 2.4 | `luz-gG.txt` |
| 2 | la 1 con `clonesArranque=no`, con G = 20, 10, 6 y 4 | `sin-clones-gG.txt` |
| 3 | la 1 con `herenciaCromosoma=no`, con G = 20, 10, 6 y 4 | `sin-herencia-gG.txt` |
| 4 | `node herramientas/cromosoma.mjs $COMUN $PEQ semillaCodigo=T`, con T = 1 a 6 | `tabla-T-g4.txt` |
| 5 | `node herramientas/cromosoma.mjs $COMUN $PEQ mutacionLetra=M`, con M = 0.0005, 0.008 y 0.03 | `mutacion-M-g4.txt` |
| 6 | `node herramientas/cromosoma.mjs --parametros $P --hilos 4 --semillas 1,2,3,4 --anios 20 --despues 1` | `tablero-grande-g4.txt` |
| 7 | `node herramientas/cromosoma.mjs --parametros $P --hilos 4 --semillas 1,2,3,4 --anios 40 --muestra 20 --salida largo-g4.csv $PEQ` | `largo-g4.txt` y `.csv` |
| 8 | la 7 con `mortalidad=3.5e-5` (y `--salida largo-recambio-g4.csv`) | `largo-recambio-g4.txt` y `.csv` |

Cómo leer los informes. Los días se cuentan desde 0. «primer nac.» es el día del primer
nacimiento: como solo cría quien cubre gastos, es el día en que la vida se enciende. «fin
arranque» es el día en que el motor deja de reponer. «fundador» es el día en que se creó el
organismo al azar del que desciende el primer nacido, y «días clon.», los días que ese linaje pasó
sin criar, mantenido solo por la clonación. La cabecera da la referencia: de 20 000 cromosomas al
azar, cuántos traen el código y cuántos llegan al nivel que hace falta con esa luz.
