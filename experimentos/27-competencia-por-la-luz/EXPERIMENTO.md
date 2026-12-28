# Experimento 27: competencia por la luz. ¿Acaparar o dejar pasar?

**Característica:** 3, el medio físico, y 2, la cooperación ([FILOSOFIA.md](../../FILOSOFIA.md#las-características-que-queremos-reproducir)).

**Estado (2026-12-28):** tanda hecha (354 simulaciones, 39 series, 40 minutos) y analizada con los criterios que se fijaron antes. **Resultados sin revisar por Juan Luis.**

**En resumen.** Si la luz se reparte por zonas y cada uno toma una parte de la que queda, la selección lleva a capturar 0,69 de la luz, cuando la captura que más luz aprovecha es 0,15: se aprovecha el 32 % en vez del 90 %. Pero **se
contienen cuando las crías nacen al lado y los que quedan a la sombra son parientes**: capturan menos si el exceso se pierde que si vuelve a la zona (−0,10), y con las crías lejos, más (+0,07). Criar lejos cambia también dónde se compite por el sitio, y eso no está separado del parentesco. Si además se puede ser más
alto que el vecino para ir delante, la carrera por la altura se come el 99 % de lo que les sobra y, con el exceso perdido, queda menos de la décima parte de la gente que habría si la altura fuera gratis. Si la altura decide sola el orden, subir su coste no para la carrera, por las propias reglas; que ser más alto no asegure ir
delante, sí. Que el primero se lleve la luz está puesto en las reglas.

La idea es de Juan Luis (documento de 2015 y nota de 2013, en [IDEAS.md](../IDEAS.md#-competencia-por-la-luz)): la luz no llega a cada punto, sino a cada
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
| `excesoLuz = vuelve` | Lo capturado de más queda para los siguientes | Desaparece la sombra del exceso. Sigue habiendo la de lo que cada uno aprovecha, y cambia también lo que uno gana para sí al capturar más |
| `capturaFija` | Todos capturan esa fracción | Buscar la que conviene al conjunto; y, con sorteo y altura gratis, control neutro |
| `suerteAltura` = W | Al orden se suma W por el número sacado al nacer | **Gradúa la ventaja** de ser alto |

**Por qué hace falta `suerteAltura`.** El encargo era graduar el coste de la altura hasta que la carrera se parase. Pero en el orden solo cuenta quién es más alto que quién, no cuánto: si la altura
cuesta el doble, basta con que todos midan la mitad, y muten la mitad, para que todo siga igual. **Sin suerte, el coste no puede parar la carrera**: cambiarlo dejando igual el tamaño de las mutaciones equivale a cambiar ese tamaño
(4b). Lo que puede pararla es que un poco más de altura valga menos, y eso es lo que hace la suerte. Con suerte, el coste sí cuenta: lo que decide es coste × suerte. En los pilotos con W = 1, lo que gasta cada uno en altura baja de 2,92 a 1,96
unidades por ciclo al pasar el coste de 0,5 a 8.

**W no es la ventaja.** Nacen cientos de crías por cada una que se queda, y se quedan las que sacaron un número alto: en los pilotos, la mediana del primero de cada zona es 0,990, 0,995 y 0,996 con W = 16, 64 y 256. A ese primero la suerte
ya solo le puede sacar W · (1 − 0,990) = 0,14 unidades de altura, 0,31 y 0,93. A eso lo llamo **suerte efectiva**, y el umbral se da también en esas unidades.

## La base

Lo más simple que tiene el motor: organismos que viven de la luz, sin ataques, inmóviles, con luz uniforme (sin noche ni estaciones), en un tablero de 64 × 32 (128 zonas).
**Los demás genes están quietos** (capacidad 200, umbral 100, reserva de la cría 40): solo evolucionan la captura y la altura. Dos series los sueltan. Las crías nacen en una de las 8 casillas vecinas. Muerte al azar, 10⁻⁴ por vecino y ciclo.
Todos empiezan con altura 0 y con una captura sacada al azar entre 0 y 1.

## Series

El orden es el de [lanza.sh](lanza.sh). Si falta tiempo, falta lo último. «Años» incluye la ventana final sobre la que se promedia.

| Serie | En qué se diferencia de `altura` | Años (ventana) | Semillas |
|---|---|---|---|
| **`altura`** | — | 12 (4) | 12 (de la 3 a la 14) |
| **`sorteo`** | orden por sorteo | 8 (3) | 12 |
| `sorteo-vuelve` | sorteo; el exceso vuelve | 8 (3) | 12 |
| `sorteo-r16`, `sorteo-vuelve-r16` | lo mismo con las crías a 16 casillas o menos: vecinos sin parentesco | 8 (3) | 12 |
| `fija0.05` a `fija0.9` | sorteo; captura igual para todos: 0,05, 0,1, 0,15, 0,2, 0,3, 0,5, 0,7 y 0,9 | 2,5 (1) | 6 |
| `altura-gratis` | la altura no cuesta | 5 (2) | 12 |
| `neutro` | sorteo, captura fija 0,125, altura gratis: **los dos genes sin efecto** | 4 (2) | 18 |
| `lado1` | zonas de una casilla: **nadie con quien competir** | 4 (2) | 12 |
| `suerte16`, `64`, `128`, `256`, `1024` | la ventaja de la altura, graduada | 12 o 16 (4) | 12 |
| `edad` | el más viejo primero | 8 (3) | 12 |
| `altura-r16`, `altura-fija`, `altura-vuelve` | crías lejos; captura fija 0,125; el exceso vuelve | 12 (4) | 12 |
| De apoyo, sin veredicto | sorteo con radio 2 y 4; con captura inicial casi 0 y casi 1; zonas de 2 × 2 y de 8 × 8, con altura y con sorteo; captura que cuesta 0,5, con exceso perdido y devuelto; los demás genes sueltos, con altura y con sorteo | 8 o 12 | 6 |
| `coste5`, `coste0.1` | la altura cuesta 5 y 0,1: equivale a mutaciones 10 veces mayores y 5 veces menores | 12 (4) | 12 |

- **El mundo sin la regla** no necesita tanda: con `zonasLuz = no`, estos parámetros y los de los 12 archivos de experimentos anteriores dan lo mismo, número a número, que el motor de `origin/main`
  (commit `3cd49dd`; tablero de 48 × 24, 90 días, semillas 1 y 2).
- **Presupuesto.** Contado por rondas de 6 hilos y con lo que tardaron los pilotos (de 1 a 17 segundos por año, según cuánta gente viva), salen unos 65 minutos. Pasados 90 no se empieza otra
  serie, y tampoco después de las 13:30 del miércoles 30-12-2026 (`LIMITE=0` lo quita); el tope es de 110. El informe se rehace tras cada serie y la tanda se puede cortar y seguir.

## Medidas

Cada 36 días, y ciclo a ciclo en la ventana final. Las semillas de dos series distintas son muestras independientes: no se emparejan.

- **Los dos genes**: media, desviación y reparto.
- **Luz aprovechada**: parte de la que llega a todo el tablero que acaba sirviendo a alguien. **Capturada de más**: la que se captura y se pierde. Al lado, población y energía total.
  Desde que un mundo se extingue cuentan 0, para no quedarse solo con los que sobreviven.
- **Lo mejor para el conjunto**: la luz aprovechada con la mejor de las ocho capturas fijas.
- **Gasto en altura**: parte de lo que le sobra por ciclo a quien aprovecha las 4 unidades (2,996, después de pagar por vivir) que se va en mantener la altura. Con 1 no queda nada para criar.
- **Suerte efectiva**: W · (1 − mediana del número de los primeros de cada zona). Es lo más que la suerte le puede sacar, en unidades de altura, al primero de una zona corriente. Se guardan los deciles del número de todos y de los primeros.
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
| captura fija 0,05 / 0,1 / 0,2 / 0,7 | — | — | 0,55 / 0,81 / 0,86 / 0,34 | 1970 / 2041 / 2010 / 971 |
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

**1. Se captura de más** si en `sorteo` la captura queda por encima de la mejor captura fija, se deja de aprovechar **más de un 10 %** de la luz que llega respecto a ella, y además **la captura pasa de la de su testigo en el mismo mundo**, con
los tres intervalos enteros por encima. Lo tercero hace falta porque un gen que no hace nada se queda hacia 0,5, y ahí ya se pierde casi la mitad de la luz: sin selección, las dos primeras condiciones se cumplen igual. Es la tragedia de los
comunes: lo que conviene a cada uno perjudica al conjunto. Las capturas fijas llevan solo 6 semillas aunque intervengan en un criterio (la norma son 8), porque apenas varían y el margen es grande; si a alguna le falta una, «sin contestar».
Al lado se da la luz de `sorteo` frente a la de `fija0.5`, donde la dejaría el azar.

**2. ¿Se captura más o menos cuando el exceso se pierde?** Captura de `sorteo` menos la de `sorteo-vuelve`, con las crías al lado y con las crías lejos:
- **capturan más** si es de +0,05 o más, con el intervalo por encima de 0;
- **capturan menos** si es de −0,05 o menos, con el intervalo por debajo de 0;
- **lo mismo** si el intervalo queda entero entre −0,05 y +0,05.

Esta sola **no dice por qué**: al devolver el exceso cambia también lo que uno gana para sí, así que la diferencia no tendría que ser 0 aunque los demás no importaran. Lo que uno gana para sí apenas cambia con el radio de las crías
(cuentas del revisor con la ocupación de los pilotos), y por eso la 3, que resta las dos diferencias, sí lo quita en buena parte. *(Después de la tanda se ha visto que no lo quita del todo: ver «Mirado después».)*

**3. Depende de los parientes** si esa diferencia es 0,05 mayor con las crías lejos que al lado, con el intervalo por encima de 0. Solo se contesta si se cumple la premisa: que el parentesco en la zona sea
al menos 0,2 mayor con las crías al lado. Si la diferencia es de −0,05 o menos, con el intervalo por debajo de 0, sale **al revés**. Solo la 3 permite hablar de acaparar o de dejar pasar:
- **dejan pasar luz a los parientes** si la 3 da sí y, con las crías al lado, la 2 dice «capturan menos». Con el sí de la 3 a secas, solo que se contienen **más** entre parientes;
- **acaparan más entre parientes** si la 3 sale al revés y, con las crías al lado, la 2 dice «capturan más»;
- que entre desconocidos se capture más **para** hacer sombra no se puede afirmar con este diseño.

La 2 y la 3 no se contestan mientras la captura pueda estar cambiando: en cada serie, la diferencia con la ventana anterior tiene que quedar, con el intervalo entero, entre −0,05 y +0,05.

**4. Hay carrera** si en `altura` el intervalo del gasto en altura queda por encima de 0,5 y además supera en 0,25 al de `sorteo`, donde la altura cuesta lo mismo y no sirve.
- Al lado se dice cuántos mundos de `altura` se han extinguido, porque esos no entran en el gasto.
- **4b.** El gasto no depende del tamaño de las mutaciones si con coste 0,1 y con 5 es el mismo que con 0,5, a menos de 0,10. No es una prueba de si el coste para la carrera.
- **4c.** Con cada suerte: hay carrera (por encima de 0,5), se queda a medias (por debajo de 0,5) o no la hay (por debajo de 0,15). Para las dos últimas se pide que el gasto no esté subiendo todavía: menos de 0,05
  desde la ventana anterior. Solo se contesta si la 4 da sí. El umbral se da en W y en suerte efectiva. Como dato, el gasto menos el de `sorteo`: por debajo de 0,15 puede quedar todavía algo de ventaja.

**5. La carrera sale cara al conjunto** si con altura gratis se aprovecha al menos un 10 % más de la luz que llega que con altura que cuesta. El orden es el mismo; cambia solo lo que se gasta. Solo se contesta si la 4 da sí.

**6. Sin competencia no hay carrera** si en `lado1` la altura no pasa en 0,2 de la de su testigo en el mismo mundo (el intervalo de la diferencia, entero por debajo de 0,2); la hay si queda entero por encima. No sirve el gasto: a una casilla le llegan 2 unidades y
sobran 0,996 en vez de 2,996, así que la misma altura da un gasto tres veces mayor, y solo por mutación ya no puede ser 0.

**7. El primero cría más que el último**, a igual número de vecinos, si el intervalo de la diferencia queda por encima de 0. Que reciba más luz está puesto en las reglas: en `sorteo` y `edad`, donde
ir delante no cuesta, esto comprueba el mecanismo y no es un hallazgo. En `altura` sí se pone algo a prueba, porque el primero es el que más gasta. Al lado se da la misma diferencia descontando las muertes. El criterio usa las
zonas con tres o más, que en `altura` son del 5 al 10 %; las de dos se dan como dato.

**8. Acaparar gana dentro de la zona y pierde entre zonas** si la selección de la captura, menos la de su testigo en el mismo mundo, es positiva dentro y negativa entre zonas, con los intervalos enteros a cada lado de 0.
No son dos pruebas independientes: cuando la captura ya no cambia, ganar dentro obliga casi a perder entre zonas.

**9.** Lo demás es exploratorio: se dan las cifras, sin veredicto.

## Predicciones

1. **Se captura de más, y mucho:** captura entre 0,65 y 0,75 en `sorteo`, frente a una mejor captura fija de 0,15 o 0,2. Se aprovecha un tercio de la luz, cuando se podría aprovechar más del 85 %.
2. Con las crías al lado, **capturan menos** cuando el exceso se pierde: entre 0,05 y 0,12. Con las crías lejos, entre 0 y +0,05: lo mismo, o no se puede decir.
3. **Depende de los parientes:** sí, con una diferencia de entre 0,08 y 0,15. **Dejan pasar luz a los parientes.** Se captura mucho porque a cada uno le conviene por si le toca ir detrás.
4. **Hay carrera y se lo lleva todo:** gasto en altura de 0,95 o más. Con coste 0,1, lo mismo; con 5, algo menos (0,92), sin llegar a los 0,10 de diferencia.
   La suerte la para entre 64 y 256: con 16 y 64, carrera; con 128, a medias; con 256 y 1024, no la hay. En suerte efectiva, entre 0,3 y 1 unidades de altura. Esto describe los pilotos; lo nuevo son 128 y 1024.
   *Antes de los pilotos con suerte esperaba que bastase con 6 (cuando ganar una unidad de suerte costase todo lo que le sobra al primero). Con W = 16 la carrera sigue. Pero W no es la ventaja: en suerte
   efectiva, el umbral de los pilotos queda por debajo de esas 6 unidades, no por encima.*
5. **Sale muy cara:** con altura gratis se aprovecha alrededor del 42 % de la luz; con altura que cuesta, el 10 %.
6. En `lado1`, sin carrera: la altura, unas décimas por debajo de la de su testigo; altura alrededor de 0,35, que son un gasto de 0,18. *(Corregida el 2026-12-26, antes de la tanda: ponía un gasto por debajo de 0,10,
   sacado de un piloto con coste 0,1.)*
7. Sí en `sorteo` y `edad`. En `altura`, **no**: el primero criará lo mismo o menos que el último, porque se gasta en altura lo que tendría para criar; lo que gana es no morir. *(Cambiada el
   2026-12-26, antes de la tanda: había escrito que sí, y la última prueba de la herramienta, con dos semillas y tres años, dio 6 crías por año del primero y 21 del último, con 8 y 155 muertes.)*
8. Sí en las tres; en `altura`, las dos fuerzas mucho más flojas, porque casi no hay zonas con varios.

**Qué me haría decir lo contrario.** De «dejan pasar luz a los parientes»: que la diferencia de la 2 fuera la misma con las crías lejos. De «hay carrera»: que en `altura` el gasto se quedara como en `sorteo`.

## Cambios tras la revisión independiente

Otro agente revisó el diseño el 2026-12-26 (`notas/jornada-2026-12-26/revisiones/diseno-27.md`, en el árbol principal). Los cambios son **anteriores a la tanda**, y los criterios de arriba ya los llevan. No cambia el motor ni lo que simula cada serie, salvo las semillas de `altura`.

| Qué | Antes | Ahora |
|---|---|---|
| Criterio 1 | Bastaba con pasar de la mejor captura fija y perder luz. Con un gen neutro también salía «sí» | Además, pasar de su testigo. Las capturas fijas, con sus 6 semillas o «sin contestar» (se daban por buenas con 2) |
| Criterio 2 | Decía «acaparan» o «dejan pasar» | Solo «capturan más» o «menos». Las otras palabras dependen de la 3 |
| Criterios 2 y 3 | No miraban si la captura seguía cambiando | Si puede estar cambiando, «no concluyente». La 3 puede salir al revés |
| Criterio 4b | Se leía como «el coste solo cambia las unidades» | Se lee como sensibilidad al tamaño de las mutaciones. Las dos series, al final |
| Criterio 4c | El umbral, solo en W | También en suerte efectiva (se guardan los deciles del número), y el gasto frente a `sorteo` |
| Criterio 6 | Gasto en altura por debajo de 0,15 | Altura frente a su testigo |
| Semillas de `altura` | De la 1 a la 12 | De la 3 a la 14: con la 1 y la 2 se había hecho la prueba que cambió la predicción 7 |
| Orden y límite | `neutro` antes que las fijas; hasta las 10:45 del lunes 28 | Las fijas antes, `lado1` antes que las suertes; hasta las 13:30 del lunes 28, y después, porque la cola se retrasó, hasta las 13:30 del miércoles 30 |

## Resultados

La tanda está completa: las 39 series y las 354 semillas previstas, sin cortes ni errores. Todas valen para los genes menos 6 mundos de `altura-fija`, que se extinguieron. Las cifras son medias de la ventana final con su intervalo del 95 % entre semillas.
El informe entero está en [resultados/informe.txt](resultados/informe.txt), y cada semilla, en `semillas.csv`.

| Criterio | Cifra | Veredicto |
|---|---|---|
| 0. Los genes sin efecto se quedan quietos | captura −0,003 [−0,026; 0,020] respecto a 0,5; altura +0,03 [−0,01; 0,07] respecto a su testigo (18 semillas) | **sí** |
| 1. Se captura de más | captura 0,689 [0,676; 0,701], 0,54 por encima de la fija que más luz aprovecha (0,15) y 0,178 [0,138; 0,218] por encima de su testigo; se deja de aprovechar 0,575 [0,567; 0,583] de la luz (12 semillas; 6 en cada captura fija) | **sí** |
| 2. Captura con el exceso perdido menos con el exceso devuelto | crías al lado, −0,104 [−0,117; −0,091]; crías lejos, +0,066 [0,058; 0,073] (12 en cada serie) | al lado, **capturan menos**; lejos, **capturan más** |
| 3. Depende de los parientes | parentesco 0,69 mayor con las crías al lado; diferencia de las dos de arriba, 0,169 [0,155; 0,184] | **sí: dejan pasar luz a los parientes** |
| 4. Hay carrera por la altura | gasto 0,991 [0,990; 0,991]; en `sorteo`, 0,060 (12 y 12, sin extinciones) | **sí** |
| 4b. Tamaño de las mutaciones | coste 0,1, +0,005; coste 5, −0,070 [−0,073; −0,067] (12 y 12) | el gasto **no depende**, con el margen fijado de 0,10; con coste 5 baja algo |
| 4c. Cuánta suerte la para | gasto con W = 16, 64, 128, 256 y 1024: 0,892, 0,729, 0,376, 0,123 y 0,069 (12 en cada una) | **carrera hasta 64; a medias con 128; no la hay con 256 ni con 1024**. En suerte efectiva, el gasto baja de la mitad entre 0,38 y 0,56 unidades de altura, y deja de haberla entre 0,56 y 0,94 |
| 5. La carrera sale cara | luz aprovechada: 0,429 con altura gratis y 0,106 con altura que cuesta; diferencia 0,322 [0,313; 0,331] (12 y 12) | **sí** |
| 6. Sin nadie con quien competir | altura menos testigo, −0,343 [−0,383; −0,303] (12) | **no hay carrera** |
| 7. El primero cría más que el último | `sorteo` y `edad`, unas 1 300 crías más al año; `altura`, −16 [−17,5; −15] (12 en cada una) | en `sorteo` y `edad` **sí**; en `altura` **no**. En `altura`, las zonas de tres o más son el 11 % de las ocupadas [9; 13], algo más de lo que ponía el criterio (del 5 al 10 %) |
| 8. Acaparar gana dentro de la zona y pierde entre zonas | `sorteo`, +6,4 y −5,7 por año; `sorteo-r16`, +5,4 y −2,2; `altura`, +0,17 y −0,17 | **sí** en las tres |

En las cuatro series de la 2 y la 3 la captura ya estaba quieta: entre las dos últimas ventanas cambia menos de 0,01 de media.

Con la captura fija que más luz aprovecha (0,15) viven 2 015 organismos; en `sorteo`, 800; en `altura`, 109. En población y en energía acumulada gana la captura 0,1, por poco en lo primero: 2 033 organismos, y 213 000 unidades frente a 188 000 (6 semillas cada una). El criterio 1 se fijó con la luz.

**Exploratorio, sin veredicto** (criterio 9):

- Se llega a lo mismo empezando casi en 0 (0,699) que casi en 1 (0,706), con 6 semillas cada una. Con los demás genes sueltos tampoco cambia: 0,715 en `sorteo`, y un gasto en altura de 0,991 en `altura` (6 y 6).
- Si va delante el más viejo, la captura sube a 0,907 y se aprovecha el 19,5 % de la luz (12 semillas): es el orden en el que más se acapara de los tres.
- **Si el exceso vuelve a la zona, la carrera se lleva casi lo mismo, pero vive mucha más gente** (`altura-vuelve`): gasto de 0,980, 851 organismos y el 83 % de la luz aprovechada (12 semillas). Con las crías lejos y el exceso perdido (`altura-r16`): 0,986, 147 y 14 % (12).
- Que capturar cueste 0,5 baja la captura a 0,64 (6 semillas).
- **Con la captura fija en 0,125 y carrera de altura, la población se hunde:** de unos 215 organismos de media el primer año a tres o menos en los 12 mundos, y 6 se extinguen. Sin carrera, con esa misma captura viven 2 040 (`neutro`, 18 semillas).

### Las predicciones, una a una

Estaban escritas después de ver los pilotos de una semilla, así que acertar tiene poco mérito.

| | Predicción | Resultado |
|---|---|---|
| 1 | captura de 0,65 a 0,75; un tercio de la luz frente a más del 85 % | **acertada**: 0,69; 32 % frente a 90 % |
| 2 | crías al lado, de 0,05 a 0,12 menos; crías lejos, entre 0 y +0,05 | la primera, **acertada** (0,104); la segunda, **fallada**: +0,066, y capturan más |
| 3 | sí, con una diferencia de 0,08 a 0,15 | el sí, **acertado**; la cifra, **fallada** por quedarse corta: 0,169 |
| 4 | gasto de 0,95 o más; igual con coste 0,1 y algo menos con 5; la suerte la para entre 64 y 256 | **acertada** en todo |
| 5 | 42 % de la luz con altura gratis y 10 % si cuesta | **acertada**: 43 % y 11 % |
| 6 | `lado1`: altura de 0,35, unas décimas por debajo de su testigo | **acertada**: 0,356, y 0,34 por debajo |
| 7 | sí en `sorteo` y `edad`; en `altura`, no, y lo que gana el primero es no morir | el sí y el no, **acertados**; lo de no morir, **solo en parte**: vale frente al último en zonas de tres o más, no en las de dos (mirado después) |
| 8 | sí en las tres, más flojo en `altura` | **acertada** |

### Mirado después (posterior a los datos)

No cambia ningún veredicto. Sale de `herramientas/luz-posterior.mjs` y está en [resultados/posterior.txt](resultados/posterior.txt).

- **¿Y si capturaran menos por interés propio?** En los mundos finales he cambiado un poco la captura de cada uno, sin tocar a los demás, para ver cuánta luz gana. Con las crías al lado, subirla da **más** cuando el exceso se pierde (0,79 unidades de luz por
  ciclo y unidad de captura) que cuando vuelve (0,37); si se pone a todos la misma captura (0,75), 0,40 y 0,35. Medido así, el interés propio empuja, pues, **al revés de lo que se ve**. Con las crías lejos también da más si se pierde
  (0,44 y 0,35), y ahí **empuja en el mismo sentido que lo que se ve, así que no hace falta suponer que sea por dañar a nadie**.
  Es luz por ciclo en la foto final y con los vecinos quietos, no descendencia: no sé qué diferencia de captura saldría de ahí.
- **La 3 no está limpia del todo.** A igual captura, lo que gana uno mismo también es mayor con las crías lejos (0,51 frente a 0,40 cuando se pierde; igual cuando vuelve). Una parte de los 0,169 puede venir de ahí; no sé cuánta. El argumento más fuerte
  es el signo de la 2 con las crías al lado.
- **Va por grados.** Cuanto más lejos nacen las crías, menos parientes hay en la zona y más se captura: con radio 1, 2, 4 y 16, parentesco 0,70, 0,60, 0,37 y 0,01, y captura 0,69, 0,77, 0,84 y 0,88 (12, 6, 6 y 12 semillas). Es solo con el exceso perdido: con radio 2 y 4 no hay serie con el exceso devuelto.
- **La selección, por partes.** Con las crías al lado, acaparar gana 6,4 al año dentro de la zona y pierde 5,7 entre zonas; con las crías lejos, 5,4 y 2,2 (12 y 12). Encaja con que las frene lo que pierden las zonas de acaparadores, pero no lo demuestra: son mundos ya asentados, con otra
  captura y otra variedad.

- **Quién muere en plena carrera** (pedido por la revisión de las conclusiones; `resultados/tamano-de-zona.csv`). En `altura`, el 77 % [74; 80] de las zonas compartidas son de dos, y ahí vive el 45 % de los organismos; en las de tres o más, el 21 %. 12 semillas.

  | Zonas de | Crías al año: primero, segundo, último | Muertes al año: primero, segundo, último | Crías por cada muerte: primero, segundo, último |
  |---|---|---|---|
  | dos | 7,0; 20,6 | 6,0; 6,4 | 1,2; 3,3 |
  | tres o más | 9,6; 18,7; 25,8 | 7,7; 6,5; 120 | 1,2; 2,9; 0,22 |

  En las de dos, las muertes del primero menos las del segundo son −0,37 [−0,89; 0,14]: ir delante no se nota en no morir. En las de tres o más, el primero muere incluso algo más que el segundo (+1,24 [0,74; 1,74]); el que muere es el último. Son tasas mientras se ocupa el puesto, no vidas enteras.

## Hallazgos

Sin revisar por Juan Luis. Valen para un tablero de 64 × 32 con luz uniforme, de 2,5 a 16 años, un solo tamaño de mutación de la captura y los demás genes quietos.

- **27.1. La selección lleva a capturar mucha más luz de la que conviene a todos.** Captura 0,689, cuando, de las ocho capturas fijas probadas, la que más luz aprovecha es 0,15; se aprovecha el 32 % de la luz en vez del 90 %. No es el azar: un gen que no hace nada se queda en 0,51 (12 semillas; 6 en cada captura fija).
- **27.2. Se contienen cuando las crías nacen al lado y la sombra cae sobre parientes.** Con las crías al lado capturan 0,104 menos si lo capturado de más se pierde que si vuelve a la zona; con las crías lejos, 0,066 más (12 semillas en cada una de las cuatro series). Se contienen, pero siguen capturando
  más de cuatro veces lo que convendría. Criar lejos cambia a la vez el parentesco y dónde se compite por el sitio, y este diseño no los separa; una parte de la diferencia puede venir del interés propio. Con las crías al lado, medido en luz por ciclo en el mundo final, el interés propio empuja
  al revés de lo que se ve (mirado después). *Hipótesis:* donde se acapara vive menos gente, y si los de la zona son familia, eso lo paga el propio gen.
- **27.3. La carrera por la altura se come el 99 % de lo que les sobra,** y, con el exceso perdido, la población cae a 109 organismos, frente a 1 260 si la altura es gratis. Se aprovecha el 11 % de la luz en vez del 43 % (12 semillas en cada caso). Si el exceso vuelve a la zona, la misma carrera se lleva el 98 % y deja 851
  organismos (exploratorio, 12 semillas): la caída a 109 necesita las dos cosas. Ir delante por ser más alto está puesto en las reglas y la ventaja es total: que hubiera carrera era casi seguro.
- **27.4. Si la altura decide sola el orden, subir su coste no para la carrera; la para que ser más alto no asegure ir delante.** Lo primero sale de las propias reglas: solo cuenta quién es más alto, y basta con que todos midan menos. Las series con coste 0,1, 0,5 y 5 encajan (gastan el 99,6, el 99,1 y el 92 %, y viven
  80, 109 y 175 organismos), pero no son una prueba aparte. Con suerte en el orden, el gasto baja de la mitad cuando la suerte puede sacarle al primero entre 0,38 y 0,56 unidades de altura (W entre 64 y 128), y deja de haber carrera entre 0,56 y 0,94 (W entre 128 y 256). Si no hay nadie más en la zona, no la hay (12 semillas en cada caso).
- **27.5. En plena carrera, el más alto cría menos al año que el último:** 10 crías frente a 26 en zonas de tres o más, y 7 frente a 21 en las de dos. En las de tres o más muere mucho menos que el último (8 muertes por organismo y año frente a 120), pero no menos que el segundo (6,5). En las de dos, que son tres de cada cuatro zonas
  compartidas, las muertes no se distinguen (6,0 y 6,4; diferencia −0,37 [−0,89; 0,14]). 12 semillas; las muertes en zonas de dos y la comparación con el segundo, miradas después.
- **27.6 (exploratorio). Si todos capturan poco y siempre lo mismo (0,125), la carrera acaba con la población:** quedan tres organismos o menos en 12 mundos de 12, y 6 se extinguen. Por qué ahí es peor que cuando la captura evoluciona no está medido.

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

**Con los resultados delante:** sale lo que predecían Givnish (carrera en `altura`, ninguna en `lado1`), Falster y Westoby (una sola altura: 5,94 de media y 0,08 de desviación dentro de cada mundo) y Schieving y Poorter (la 1). Es, por tanto, una **reproducción** con reglas muy simples, no un
descubrimiento. En 27.2 sale lo contrario de lo que esperaba leyendo a Taylor. No lo desmiente: aquí la población no tiene un tamaño fijo, y una zona que desperdicia menos luz sostiene a más gente. Que esa sea la razón es una hipótesis. A lo de 27.6, una selección que lleva a la población a desaparecer, la teoría lo llama suicidio evolutivo (Parvinen, 2005, *Acta Biotheoretica* 53, 241-264,
[doi](https://doi.org/10.1007/s10441-005-2531-5); leída solo la ficha).

## Límites

Los seis primeros y el último estaban escritos antes de la tanda; el tercero y el cuarto se han corregido después, y al último se le ha añadido la cifra.

- **La recompensa del primero está en las reglas, y es total:** un pelo más alto y va delante. Por eso la carrera estaba casi cantada, y lo informativo es cuánta suerte hace falta para pararla.
- **La altura se tiene entera al nacer.** No se crece.
- **Capturar no cuesta nada** (salvo en dos series de apoyo). La captura no llega a 1, por el rebote de las mutaciones en 1: sin competencia (`lado1`) se queda en 0,874, y lo más alto de todas las series es 0,907 (`edad`). *(Corregido tras la tanda: ponía un techo de 0,86, la cifra del piloto.)*
- **Devolver el exceso cambia más cosas que la sombra:** hay más del doble de población y cambia lo que uno gana para sí. Con el exceso devuelto también se puede ceder luz a parientes, y eso haría que la 3 se quedara corta; pero una parte puede venir del interés propio, y eso haría que se pasara (visto después). Puede desviarse en los dos sentidos. Por eso la 2 sola no basta, y la 3 compara la diferencia con las crías cerca y lejos, donde ese efecto está en las dos.
- **Criar lejos cambia el parentesco y también dónde se compite por el sitio.** No se separan.
- En `altura` queda un organismo por zona, más o menos: poblaciones de unos 100, con mucha deriva, donde la captura casi no se pone a prueba. La pregunta de acaparar se contesta con `sorteo`.
- **Con las crías lejos, «capturan más» no quiere decir que lo hagan para dañar.** Este diseño no lo separa del interés propio.
- **El óptimo es el mejor de ocho valores,** con todos iguales, y mirando la luz aprovechada; en población y en energía gana 0,1. Podría haber algo mejor entre 0,1 y 0,2, o repartiendo capturas distintas.
- Los polos tienen menos vecinas y menos muerte al azar. Es igual en todas las series, y se mide cuánta gente vive allí: en las series con criterio, entre 0,85 y 1 veces lo que les toca por superficie.

## Cómo repetirlo

```
node --test tests/luz.test.js
LIMITE=0 bash experimentos/27-competencia-por-la-luz/lanza.sh 6     # alrededor de una hora con 6 hilos; deja los datos en /tmp/eco-cola/exp27-crudos
node herramientas/luz-analisis.mjs /tmp/eco-cola/exp27-crudos
node herramientas/luz-posterior.mjs /tmp/eco-cola/exp27-crudos experimentos/27-competencia-por-la-luz/resultados   # lo mirado después
node herramientas/graficas-luz.mjs                                      # las gráficas
```

Con `resultados/semillas.csv` se rehacen todos los veredictos; `anios.csv` y `puestos.csv` dan la evolución y el detalle por puesto, y `tamano-de-zona.csv`, las crías y las muertes según cuántos hay en la zona. Los JSON de cada semilla están en `crudos.tar.gz`, junto a la ficha y fuera de git (11 MB); los mundos finales, solo en `/tmp/eco-cola/exp27-crudos`.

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
| Graduar la ventaja con suerte, además del coste | Sin suerte, el coste no puede parar la carrera | Que la prioridad dependa de la diferencia de altura |
| Los demás genes, quietos | Una cosa cada vez | Sueltos (dos series de apoyo) |

## Lo que queda para después

- **Por qué se hunde la población con captura fija y carrera** (27.6), con más valores de captura y midiendo cuándo caen.
- **Un control más limpio de la sombra** (idea del revisor): que el exceso se reste de otra zona al azar. A uno mismo le daría igual, y no caería sobre sus parientes.
- **Crecer:** que la altura se gane con la edad y cueste energía (la nota de 2013: plantas que crecen hasta que mantenerse cuesta más de lo que da el sol).
- **Hibernar** en la época oscura, también de la nota de 2013, con estaciones y noche.
- **Las nubes** del documento de 2015: luz que cambia al azar.
- **Reconocer a los parientes:** capturar menos solo si el de detrás se parece a uno.
