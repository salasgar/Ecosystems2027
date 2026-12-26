# Experimento 27: competencia por la luz. ¿Acaparar o dejar pasar?

**Característica:** 3, el medio físico, y 2, la cooperación ([FILOSOFIA.md](../../FILOSOFIA.md#las-características-que-queremos-reproducir)).

**Estado (2026-12-26):** motor, tests, herramientas y diseño hechos. Falta la tanda.

La idea es de Juan Luis (documento de 2015 y nota de 2013, en [IDEAS.md](../IDEAS.md#competencia-por-la-luz)): la luz no llega a cada punto, sino a cada
**zona**; cada planta absorbe una parte de la que queda y deja el resto; unas actúan antes que otras; y hay plantas que acaparan y plantas que dejan luz a sus congéneres.

## Preguntas

1. ¿La selección lleva a capturar más luz de la que conviene al conjunto?
2. Si se captura de más, ¿es **para** quitársela a los demás, o solo porque a uno mismo le conviene tener la captura alta?
3. ¿Depende de que los vecinos sean parientes?
4. ¿Hay una carrera por ser el primero, aunque cueste? ¿Qué la para?
5. ¿Le sale cara esa carrera al conjunto?

## En qué cambia el modelo

El código está en `js/motor/luz.js` y se enciende con `zonasLuz = si`. Apagado no gasta azar y todo da lo mismo número a número.

- El tablero se parte en zonas de 4 × 4 casillas. A cada zona llega en cada ciclo la luz de sus 16 casillas, estén ocupadas o no: 32 unidades.
- Los que viven en la zona la toman **por orden**. Cada uno captura una fracción de la que han dejado los anteriores.
- **De lo que captura aprovecha 4 unidades como mucho.** Es la forma más simple de que capturar de más no sirva: hasta 4 cuenta todo, y a partir de ahí, nada. Lo que
  sobra se pierde: para los de detrás es sombra. Vivir cuesta 1 por ciclo.
- **Dos genes, los mismos para todos:** la **captura** (la fracción, de 0 a 1) y la **altura** (0 o más), que decide el orden y cuesta 0,5 por unidad y ciclo. No hay tipos de planta.
- Los dos mutan al nacer (desviación 0,05 y 0,1). Cada uno lleva un **testigo** que muta igual, no hace nada y es gratis.

Las variantes son opciones:

| Opción | Qué hace | Para qué |
|---|---|---|
| `ordenLuz = sorteo` | El orden sale de un número sacado al nacer, para toda la vida | La prioridad no se hereda: aísla la captura, y la altura cuesta sin servir |
| `ordenLuz = edad` | El más viejo primero (la idea de 2015) | Variante: tampoco se hereda |
| `excesoLuz = vuelve` | Lo capturado de más queda para los siguientes | Capturar mucho le sirve a uno lo mismo, pero ya no hace sombra |
| `capturaFija` | Todos capturan esa fracción | Buscar la que conviene al conjunto; y, con sorteo y altura gratis, control neutro |
| `suerteAltura` = W | Al orden se suma W por el número sacado al nacer | **Gradúa la ventaja** de ser alto |

**Por qué hace falta `suerteAltura`.** El encargo era graduar el coste de la altura hasta que la carrera se parase. Pero en el orden solo cuenta quién es más alto que quién, no cuánto: si la altura
cuesta el doble, basta con que todos midan la mitad para que todo siga igual. El coste solo cambia las unidades (se comprueba en la 4b). Lo que puede parar la carrera es que un poco más de altura
valga menos, y eso es lo que hace la suerte.

## La base

Lo más simple que tiene el motor: organismos que viven de la luz, sin ataques, inmóviles, con luz uniforme (sin noche ni estaciones), en un tablero de 64 × 32 (128 zonas).
**Los demás genes están quietos** (capacidad 200, umbral 100, reserva de la cría 40): solo evolucionan la captura y la altura. Dos series los sueltan. Las crías nacen en una de las 8 casillas vecinas. Muerte al azar, 10⁻⁴ por vecino y ciclo.
Todos empiezan con altura 0 y con una captura sacada al azar entre 0 y 1.

## Series

El orden es el de [lanza.sh](lanza.sh). Si falta tiempo, falta lo último. «Años» incluye la ventana final sobre la que se promedia.

| Serie | En qué se diferencia de `altura` | Años (ventana) | Semillas |
|---|---|---|---|
| **`altura`** | — | 12 (4) | 12 |
| **`sorteo`** | orden por sorteo | 8 (3) | 12 |
| `sorteo-vuelve` | sorteo; el exceso vuelve | 8 (3) | 12 |
| `sorteo-r16`, `sorteo-vuelve-r16` | lo mismo con las crías a 16 casillas o menos: vecinos sin parentesco | 8 (3) | 12 |
| `neutro` | sorteo, captura fija 0,125, altura gratis: **los dos genes sin efecto** | 4 (2) | 18 |
| `altura-gratis` | la altura no cuesta | 5 (2) | 12 |
| `fija0.05` a `fija0.9` | sorteo; captura igual para todos: 0,05, 0,1, 0,15, 0,2, 0,3, 0,5, 0,7 y 0,9 | 2,5 (1) | 6 |
| `suerte16`, `64`, `128`, `256`, `1024` | la ventaja de la altura, graduada | 12 o 16 (4) | 12 |
| `lado1` | zonas de una casilla: **nadie con quien competir** | 4 (2) | 12 |
| `coste0.1`, `coste5` | la altura cuesta 0,1 y 5 | 12 (4) | 12 |
| `edad` | el más viejo primero | 8 (3) | 12 |
| `altura-r16`, `altura-fija`, `altura-vuelve` | crías lejos; captura fija 0,125; el exceso vuelve | 12 (4) | 12 |
| De apoyo, sin veredicto | sorteo con radio 2 y 4; con captura inicial casi 0 y casi 1; zonas de 2 × 2 y de 8 × 8, con altura y con sorteo; captura que cuesta 0,5, con exceso perdido y devuelto; los demás genes sueltos, con altura y con sorteo | 8 o 12 | 6 |

- **El mundo sin la regla** no necesita tanda: con `zonasLuz = no`, estos parámetros y los de los 12 archivos de experimentos anteriores dan lo mismo, número a número, que el motor de `origin/main`
  (commit `3cd49dd`; tablero de 48 × 24, 90 días, semillas 1 y 2).
- **Presupuesto.** Contado por rondas de 6 hilos y con lo que tardaron los pilotos (de 1 a 17 segundos por año, según cuánta gente viva), salen unos 65 minutos. Pasados 90 no se empieza otra
  serie, y tampoco después de las 10:45 del lunes 28 (`LIMITE=0` lo quita); el tope es de 110. El informe se rehace tras cada serie y la tanda se puede cortar y seguir.

## Medidas

Cada 36 días, y ciclo a ciclo en la ventana final. Las semillas de dos series distintas son muestras independientes: no se emparejan.

- **Los dos genes**: media, desviación y reparto.
- **Luz aprovechada**: parte de la que llega a todo el tablero que acaba sirviendo a alguien. **Capturada de más**: la que se captura y se pierde. Al lado, población y energía total.
  Desde que un mundo se extingue cuentan 0, para no quedarse solo con los que sobreviven.
- **Lo mejor para el conjunto**: la luz aprovechada con la mejor de las ocho capturas fijas.
- **Gasto en altura**: parte de lo que le sobra por ciclo a quien aprovecha las 4 unidades (2,996, después de pagar por vivir) que se va en mantener la altura. Con 1 no queda nada para criar.
- **Parentesco en la zona**: cuánto se parecen dos vecinos de zona en los genes testigo, respecto a la población entera. 0 es lo que se parecen dos cualesquiera.
- **Selección dentro de la zona y entre zonas** (ecuación de Price). Cada nacimiento y cada muerte mueve la media de un gen. Ese cambio se parte en lo que el organismo se aparta de la media de su zona
  y lo que su zona se aparta de la de todos. Un test comprueba que, sin mutación, las dos partes suman exactamente lo que cambia la media.
- **Crías y muertes según el puesto**, comparando a igual número de vecinos. Cada zona con k organismos pone en cada ciclo uno en cada puesto, así que se compara dentro del mismo mundo, zona y momento.
- **Parte que vive en los polos**: ahí hay menos vecinas y menos muerte al azar.

## Pilotos

Una semilla (101), de 2 a 5 años. No cuentan como resultado, pero **las predicciones están escritas después de verlos**. Cifras del último cuarto:

| Piloto | Captura | Gasto en altura | Luz aprovechada | Población |
|---|---|---|---|---|
| `altura` | 0,60 | 0,99 | 0,10 | 105 |
| `sorteo` | 0,71 | 0,06 | 0,30 | 749 |
| `sorteo` con altura gratis | 0,70 | — | 0,32 | 900 |
| `sorteo-vuelve` (altura gratis) | 0,77 | — | 1,00 | 1987 |
| `sorteo-r16` (altura gratis) | 0,86 | — | 0,23 | 638 |
| `sorteo-vuelve-r16` (altura gratis) | 0,82 | — | 1,00 | 1979 |
| `altura-gratis` | 0,54 | — | 0,42 | 1264 |
| captura fija 0,05 / 0,125 / 0,2 / 0,7 | — | — | 0,55 / 0,81 / 0,86 / 0,34 | 1970 / 2041 / 2010 / 971 |
| `lado1` (coste 0,1) | 0,86 | 0,07 | 0,86 | 2047 |
| `coste5`; coste 20; coste 100 | 0,62; 0,65; 0,63 | 0,92; 0,76; 0,80 | 0,16; 0,22; 0,21 | 168; 263; 241 |
| suerte 16 / 64 / 256 (los dos primeros, todavía subiendo) | 0,77 / 0,76 / 0,68 | 0,85 / 0,52 / 0,12 | 0,22 / 0,27 / 0,32 | 241 / 375 / 727 |
| `edad` (altura gratis) | 0,90 | — | 0,20 | 568 |
| `altura-fija` | — | 0,99 | 0,005 | 5 |

## Criterios, fijados antes de la tanda

Las cuentas están en `herramientas/luz-analisis.mjs`, comiteado a la vez que esta ficha. Intervalos del 95 % entre semillas (t de Student; Welch entre series).

**Cuándo hay datos.** Para los genes, una semilla vale si llega viva al final y ha tenido 50 generaciones o más. Hacen falta dos tercios de las previstas, y nunca menos de 8. Si no, «sin contestar».
Lo que no cumple ni el sí ni el no es «no concluyente».

**0. Control neutro.** En `neutro`, la captura media queda a menos de 0,10 de 0,5 y la altura a menos de 0,5 de su testigo, con el intervalo entero dentro.

**1. Se captura de más** si en `sorteo` la captura queda por encima de la mejor captura fija y se deja de aprovechar **más de un 10 %** de la luz que llega respecto a ella, con los dos intervalos enteros
por encima. Es la tragedia de los comunes: lo que conviene a cada uno perjudica al conjunto.

**2. ¿Para quitársela a otros?** Captura de `sorteo` menos la de `sorteo-vuelve`, con las crías al lado y con las crías lejos:
- **acaparan** si es de +0,05 o más, con el intervalo por encima de 0;
- **dejan pasar** si es de −0,05 o menos, con el intervalo por debajo de 0;
- **la sombra no cuenta** si el intervalo queda entero entre −0,05 y +0,05.

**3. Depende de los parientes** si esa diferencia es 0,05 mayor con las crías lejos que al lado, con el intervalo por encima de 0. Solo se contesta si se cumple la premisa: que el parentesco en la zona sea
al menos 0,2 mayor con las crías al lado. **Dejan luz a los parientes** si además, con las crías al lado, la 2 dice «dejan pasar».

**4. Hay carrera** si en `altura` el intervalo del gasto en altura queda por encima de 0,5 y además supera en 0,25 al de `sorteo`, donde la altura cuesta lo mismo y no sirve.
- **4b.** El coste solo cambia las unidades si con 0,1 y con 5 el gasto es el mismo que con 0,5, a menos de 0,10.
- **4c.** Con cada suerte: hay carrera (por encima de 0,5), se queda a medias (por debajo de 0,5) o no la hay (por debajo de 0,15). Para las dos últimas se pide que el gasto no esté subiendo todavía: menos de 0,05
  desde la ventana anterior. Solo se contesta si la 4 da sí.

**5. La carrera sale cara al conjunto** si con altura gratis se aprovecha al menos un 10 % más de la luz que llega que con altura que cuesta. El orden es el mismo; cambia solo lo que se gasta. Solo se contesta si la 4 da sí.

**6. Sin competencia no hay carrera** si en `lado1` el gasto en altura queda por debajo de 0,15.

**7. El primero cría más que el último**, a igual número de vecinos, si el intervalo de la diferencia queda por encima de 0. Que reciba más luz está puesto en las reglas: en `sorteo` y `edad`, donde
ir delante no cuesta, esto comprueba el mecanismo y no es un hallazgo. En `altura` sí se pone algo a prueba, porque el primero es el que más gasta. Al lado se da la misma diferencia descontando las muertes.

**8. Acaparar gana dentro de la zona y pierde entre zonas** si la selección de la captura, menos la de su testigo en el mismo mundo, es positiva dentro y negativa entre zonas, con los intervalos enteros a cada lado de 0.

**9.** Lo demás es exploratorio: se dan las cifras, sin veredicto.

## Predicciones

1. **Se captura de más, y mucho:** captura entre 0,65 y 0,75 en `sorteo`, frente a una mejor captura fija de 0,15 o 0,2. Se aprovecha un tercio de la luz, cuando se podría aprovechar más del 85 %.
2. **Pero no para quitársela a nadie.** Con las crías al lado, **dejan pasar**: entre 0,05 y 0,12 menos de captura cuando el exceso hace sombra. Con las crías lejos, entre 0 y +0,05: la sombra no cuenta, o no se puede decir. Se captura
   mucho porque a cada uno le conviene por si le toca ir detrás, no por dañar.
3. **Depende de los parientes:** sí, con una diferencia de entre 0,08 y 0,15.
4. **Hay carrera y se lo lleva todo:** gasto en altura de 0,95 o más. Con coste 0,1 y 5, lo mismo.
   La suerte la para entre 64 y 256: con 16 y 64, carrera; con 128, a medias; con 256 y 1024, no la hay.
   *Antes de los pilotos con suerte esperaba que bastase con 6 (cuando ganar una unidad de suerte costase todo lo que le sobra al primero). Me equivoqué por más de diez veces: con 16 la carrera sigue. Nacen cientos de crías por
   organismo y año, y una ventaja minúscula, repetida tantas veces, basta.*
5. **Sale muy cara:** con altura gratis se aprovecha alrededor del 42 % de la luz; con altura que cuesta, el 10 %.
6. En `lado1`, sin carrera: gasto por debajo de 0,10.
7. Sí en `sorteo` y `edad`. En `altura`, **no**: el primero criará lo mismo o menos que el último, porque se gasta en altura lo que tendría para criar; lo que gana es no morir. *(Cambiada el
   2026-12-26, antes de la tanda: había escrito que sí, y la última prueba de la herramienta, con dos semillas y tres años, dio 6 crías por año del primero y 21 del último, con 8 y 155 muertes.)*
8. Sí en las tres; en `altura`, las dos fuerzas mucho más flojas, porque casi no hay zonas con varios.

**Qué me haría decir lo contrario.** De «dejan luz a los parientes»: que la diferencia de la 2 fuera la misma con las crías lejos. De «hay carrera»: que en `altura` el gasto se quedara como en `sorteo`.

## Antecedentes

Buscados el 2026-12-26. Salvo que se diga otra cosa, he leído resúmenes o fichas a través del buscador, **no los artículos**.

- **La altura como juego.** Givnish (1982), «On the adaptive significance of leaf height in forest herbs», *American Naturalist* 120, 353-381 ([resumen](https://scilit.net/publications/0b7659a0e505e866c71dfddc18a1d594)): la altura
  estable sopesa el coste del soporte y la luz que se gana al sobrepasar a los vecinos, y es mayor cuanto más densa es la vegetación. **Predice** carrera en `altura` y ninguna en `lado1`. En su modelo la carrera se para
  en una altura intermedia; aquí se espera que se lo coma todo, porque ser un poco más alto da toda la prioridad.
- **Una carrera de armamentos.** Falster y Westoby (2003), «Plant height and evolutionary games», *Trends in Ecology & Evolution* 18, 337-343 ([ficha](https://search.isc.ac/inventory/10/771407.htm)): la estructura de la vegetación, cara
  para el crecimiento, como resultado de una carrera. De los 14 modelos que repasan, solo uno predice que convivan alturas distintas. **Predice** una sola altura, con poca variación, y no una mezcla.
- **Tragedia de los comunes en las hojas.** Schieving y Poorter (1999), *New Phytologist* ([ficha](https://cambridge.org/core/journals/new-phytologist/article/carbon-gain-in-a-multispecies-canopy-the-role-of-specific-leaf-area-and-photosynthetic-nitrogenuse-efficiency-in-the-tragedy-of-the-commons/B08F7BE3D3A62102FD1DDB1EEC7BB054)):
  la selección lleva a más superficie de hoja de la que hace máxima la fotosíntesis del conjunto. **Predice** el sí de la 1.
- **Los parientes cercanos también compiten.** Taylor (1992), «Altruism in viscous populations», *Evolutionary Ecology* 6, 352-356 ([doi](https://doi.org/10.1007/BF02270971)): si las crías se quedan cerca, el beneficio de ayudar a parientes se
  compensa con que son ellos los que compiten por el sitio. **Predice** que criar al lado **no** lleve a dejar pasar luz. Es lo contrario de lo que he predicho a la vista de los pilotos. Aquí la población no es de tamaño fijo, que es uno de los supuestos con
  los que se discute ese resultado (cita sin comprobar en el artículo).

## Límites conocidos de antemano

- **La recompensa del primero está en las reglas, y es total:** un pelo más alto y va delante. Por eso la carrera estaba casi cantada, y lo informativo es cuánta suerte hace falta para pararla.
- **La altura se tiene entera al nacer.** No se crece.
- **Capturar no cuesta nada** (salvo en dos series de apoyo). La captura tiene un techo de unos 0,86: el que alcanza cuando no hay competencia (`lado1`), por el rebote de las mutaciones en 1.
- **Devolver el exceso cambia más cosas que la sombra:** hay más del doble de población. Por eso la 2 sola no basta, y la 3 compara la diferencia con las crías cerca y lejos, donde ese efecto está en las dos.
- **Criar lejos cambia el parentesco y también dónde se compite por el sitio.** No se separan.
- En `altura` queda un organismo por zona, más o menos: poblaciones de unos 100, con mucha deriva, donde la captura casi no se pone a prueba. La pregunta de acaparar se contesta con `sorteo`.
- Los polos tienen menos vecinas y menos muerte al azar. Es igual en todas las series, y se mide cuánta gente vive allí.

## Cómo repetirlo

```
node --test tests/luz.test.js
LIMITE=0 bash experimentos/27-competencia-por-la-luz/lanza.sh 6     # alrededor de una hora con 6 hilos; deja los datos en /tmp/eco-cola/exp27-crudos
node herramientas/luz-analisis.mjs /tmp/eco-cola/exp27-crudos
```

Se puede cortar y volver a lanzar: no repite lo que ya está. Una semilla suelta:
`node herramientas/luz.mjs --parametros experimentos/27-competencia-por-la-luz/parametros.json --serie prueba --semillas 1 --anios 5 --ventana 2 --salida /tmp/prueba`.

## Decisiones tomadas

Las cinco primeras vienen del encargo de la sesión coordinadora. Todas son de Claude, 2026-12-26, **sin revisar por Juan Luis**.

| Decisión | Por qué | Alternativa |
|---|---|---|
| Zonas, reparto por orden y dos genes | Es la idea de 2015, con la prioridad en los genes para que pueda evolucionar | — |
| El orden por edad, como variante | La edad no se hereda | Que sea el principal |
| Sin tipos de planta | `FILOSOFIA.md` | — |
| Controles: neutro, coste graduado, zona de una casilla, parientes lejos, sin la regla | Separar selección, deriva y mecanismo | — |
| Una tanda, 6 hilos | Presupuesto | — |
| A la zona llega también la luz de sus casillas vacías | Si no, al morir uno los demás no ganarían nada | Solo la de las ocupadas |
| Se aprovechan 4 unidades como mucho, con corte seco | Lo más simple: separa lo que sirve de lo que solo hace sombra | Una curva que se vaya aplanando |
| Control «el exceso vuelve» | Es la única forma de saber si la sombra importa | Medirlo solo por dentro y entre zonas |
| La captura, gratis | Un parámetro menos, y así cualquier contención se debe a los demás | Que cueste (dos series de apoyo) |
| Graduar la ventaja con suerte, además del coste | El coste solo cambia las unidades | Que la prioridad dependa de la diferencia de altura |
| Los demás genes, quietos | Una cosa cada vez | Sueltos (dos series de apoyo) |

## Lo que queda para después

- **Crecer:** que la altura se gane con la edad y cueste energía (la nota de 2013: plantas que crecen hasta que mantenerse cuesta más de lo que da el sol).
- **Hibernar** en la época oscura, también de la nota de 2013, con estaciones y noche.
- **Las nubes** del documento de 2015: luz que cambia al azar.
- **Reconocer a los parientes:** capturar menos solo si el de detrás se parece a uno.
