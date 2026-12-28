# Experimento 26: ¿evoluciona el trueque?

**Característica:** 2, la cooperación, en su parte de comercio ([FILOSOFIA.md](../../FILOSOFIA.md#2-la-cooperación)). Es el primer paso.

**Estado (2026-12-28):** tanda hecha (198 simulaciones) y analizada. Sin revisar por Juan Luis. El diseño se corrigió tras una revisión independiente, antes de la tanda ([qué cambió](#cambios-tras-la-revisión)).

**En pocas líneas.** Con el tablero lleno y mucho contraste entre las dos mitades (0,8), la disposición a cambiar minerales sube desde cero, pero solo junto a la frontera. Empieza a compensar con un contraste entre 0,7 y 0,8 (0,75 si se unen con una recta). Con 0,8 y con 0,6 da igual que se empiece sin
comerciar o con todos comerciando. Con huecos sube en todo el tablero, pero ahí ofrecer casi no cuesta: los minerales cruzan a pie y parte se cambia después al otro lado. No se ha medido si alguien se especializa en llevarlos.

La idea es de Juan Luis («Comercio y aparición del dinero», en [IDEAS.md](../IDEAS.md#comercio-y-aparición-del-dinero)). El dinero, las órdenes de venta, las empresas y los seguros
quedan fuera (ver «Lo que queda para después»). Tampoco es donar energía, que está reservado al experimento 14: aquí nadie da sin recibir.

## Preguntas

1. Si hacen falta dos minerales, cada uno abunda en una mitad del tablero y se pueden cambiar con un vecino, **¿sube la disposición a cambiarlos?**
2. ¿Deja de subir si los minerales están repartidos por igual?
3. ¿Desde qué contraste entre las dos mitades compensa?
4. ¿Cuesta algo ofrecer, si no se saca nada?
5. Si el trueque ya está extendido, **¿se mantiene?** ¿Se llega a lo mismo que empezando desde cero?
6. En el mismo sitio y momento, ¿deja más descendientes el más dispuesto? ¿Y el que comercia?
7. ¿Se cría más junto a la frontera?
8. ¿Y si en el tablero hay huecos por los que moverse? ¿Sube también lejos de la frontera?
9. ¿Se corre entonces más para ir a buscar minerales? ¿Y es por el trueque?
10. ¿Caben más organismos gracias al trueque?

## La base

El motor sin ataques, sin plantas ni animales definidos y sin cromosoma: todos viven de la luz, que es uniforme (4) y sin estaciones. Tablero de 64 × 32. Es lo más simple que tiene
genes, vecinos y movimiento. No se usa el experimento 6 porque comerse al vecino es otra manera de quitarle lo que tiene, y aquí se pregunta por el intercambio pacífico.

## En qué cambia el modelo

El código está en `js/motor/trueque.js` y se enciende con `trueque = si`. Apagado no gasta azar y todo da lo mismo número a número. Las reglas son iguales para todos.

- **Dos minerales, A y B.** Cada casilla da en cada ciclo un poco de cada uno. En medio tablero (32 columnas) da más A, y en el otro medio, más B. El **contraste** c dice cuánto:
  0,1 · (1 + c) del que abunda y 0,1 · (1 − c) del otro. La suma no cambia con c. Como el tablero da la vuelta, hay **dos fronteras**.
- **Hacen falta los dos para criar:** 10 de cada uno por cría. No tenerlos no mata. La cría nace sin nada. De cada mineral se guardan 40 como mucho.
- **Un gen, `disposicion`, entre 0 y 1**, que hace dos cosas. *Ofrecer*: en cada ciclo, con probabilidad 0,1 · disposición, se prueba con una de las 8 vecinas al azar. *Aceptar*: a quien le
  ofrecen dice que sí con probabilidad igual a su disposición. Muta con una normal de desviación 0,05 y rebota en 0 y en 1. Todos empiezan con 0.
- **Un testigo**, que muta igual y no hace nada.
- **El trato** es de 2 unidades por 2. Solo se cierra si los dos quieren, a uno le sobra A (tiene más A que B) y al otro le sobra B, y a los dos les cabe lo que reciben.
- **Nadie sabe en qué zona está**, ni busca a quien le convenga, ni recuerda a nadie. Moverse es lo de siempre: a ciegas, según el gen de velocidad, y se paga.

Para la serie `precio`, con `tipoCambio = heredable`, hay un segundo gen con su testigo: cuánto pide cada uno por unidad que da. Hay trato si lo que piden los dos es compatible, y se cierra en
el punto medio. Todos empiezan pidiendo 0,5.

### De dónde sale el coste

| Coste imaginable | ¿Existe? |
|---|---|
| El turno | **Sí, y es el único puesto para esto.** El que ofrece no puede criar en ese ciclo, tenga suerte o no: con disposición 1 pierde uno de cada diez. Aceptar es gratis |
| Ayudar a un competidor | Sí, sale solo: el vecino que recibe lo que le falta se disputa las mismas casillas libres |
| Dar lo que uno necesitaba | A veces: se da de lo que se tiene más, pero si la diferencia es menor de 2 unidades, el trato le da la vuelta y puede deshacerse en el siguiente |
| Vivir en la frontera | No. La frontera no da menos que el resto |
| Que te engañen | No existe: el trato es simultáneo |

El turno solo cuesta cuando se tiene todo lo demás para criar. **Por eso el coste es menor cuanto más escasean los minerales**, y en el mundo con huecos es casi nulo:
en el piloto solo un 3 % estaba listo para criar, así que perder uno de cada diez turnos cuesta alrededor de un 0,3 %. Con el tablero lleno y sin contraste lo está el 90 %, y cuesta un 9 %.

**La ventaja está puesta en las reglas:** si falta un mineral y el vecino lo cambia, se cría antes. Lo que se pone a prueba es si basta para que una disposición que empieza en 0 se extienda. Al
principio no hay con quién tratar, y la ventaja de cada uno depende de cuánto quieran los demás.

## Series

12 años, que son unas 420 generaciones en el tablero lleno. El orden es el de [lanza.sh](lanza.sh). Si falta tiempo, falta lo último.

| Serie | Qué cambia | Semillas |
|---|---|---|
| **`c0.8`** | la de referencia: contraste 0,8 | 12 |
| `sin-efecto` | los tratos se hacen y cuestan el turno, pero no mueven nada | 12 |
| `neutro` | ni mueven nada ni cuestan: **control de azar** | 12 |
| `c0` | contraste 0: **los minerales por igual en todas partes** | 12 |
| **`huecos`** | se muere ocho veces más (`mortalidad` 0,001) y el tablero queda a un 40 % | 12 |
| `huecos-nada` | lo mismo, y los tratos no mueven nada | 12 |
| `huecos-ralo` | como `huecos`, con contraste 0 y menos mineral (`aporteMineral` 0,045), para que haya **los mismos organismos sin nada que ir a buscar** | 12 |
| `c0.6`, `c0.7`, `c0.9`, `c0.4` | **el contraste, graduado** | 12 |
| `huecos-c0.4` | `huecos` con la mitad de contraste | 12 |
| `desde1-c0.8`, `desde1-c0.6` | todos empiezan con disposición 1 | 12 |
| `huecos-c0` | `huecos` con contraste 0 y el mismo mineral: caben el doble de organismos | 6 |
| `precio` | con el gen del tipo de cambio | 6 |
| `huecos-quietos` | con huecos, y nadie puede moverse | 6 |
| `franjas8` | 16 zonas de 4 columnas en vez de 2 de 32 | 6 |
| `lote8` | tratos de 8 en vez de 2 | 6 |

- Todas las series que deciden algo llevan 12 semillas. Las de 6 son exploratorias y no llevan veredicto.
- **La misma semilla en dos series no da mundos emparejados**, así que las series se comparan como muestras independientes.
- **El mundo sin la regla** no necesita tanda: con `trueque = no` el motor da lo mismo que `origin/main` (`3cd49dd`), número a número, en los 10 `parametros.json` anteriores
  (un año, tablero de 32 × 16, semillas 7 y 8) y en el de este experimento (dos años, semillas 1 y 2).
- **Presupuesto, por el reloj:** con la máquina ocupada, los pilotos tardaron entre 19 y 30 segundos por año con el tablero lleno y unos 12 con huecos. Una ronda de 6 semillas y 12 años son unos 6 y 2,4 minutos en el
  peor caso. Las 198 simulaciones son 33 rondas: entre 105 y 160 minutos. Por eso va en **dos tandas** con la misma orden y 130 minutos de tope cada una. Pasados 100 no se empieza otra serie, y la segunda
  tanda sigue donde se quedó la primera. En la primera caben las siete primeras series (unos 62 minutos, 78 con un 25 % de margen), que contestan a todas las preguntas menos la 3 y la 5 (y la 8 con contraste 0,4), y seguramente los contrastes 0,6 y 0,7.
  El informe se rehace tras cada serie.

## Medidas

Medias de los años 8 a 12. **Junto a la frontera (F)** son las columnas a distancia 1 y 2: 8 de 64. **Dentro (D)**, las de distancia 9 a 16: la mitad del tablero.

- **Exceso:** disposición media menos testigo medio, en el mismo mundo y las mismas columnas.
- **Tratos** por organismo y año, y a qué distancia. **Reventa:** los que se hacen entre dos de la misma zona, donde uno de los dos da el mineral que allí escasea.
  **Han dado de los dos:** quienes han dado A y también B a lo largo de su vida. Ninguna de las dos cosas prueba que haya transportistas: un trato que se deshace en el siguiente también cuenta.
- **Cuánto aporta el trueque**, como mucho: lo que reciben los dos en cada trato, entre lo que piden las crías del mineral que escasea.
- **Lo que pasa la frontera** de cada mineral, por trueque y a pie (lo que llevan encima los que cruzan).
- **Descendientes:** nueve veces al año, desde el año 4 hasta el 12, se marca a todos los vivos. Durante un día se mira quién hace algún trato, y en los 10 siguientes, cuántas crías tiene cada uno y si sigue vivo.
  Todo se compara **dentro de cada columna y clase de edad, en el mismo mundo y el mismo momento**. Salen dos cosas:
  - la **pendiente** de los descendientes sobre la disposición, con la del testigo al lado;
  - quien ha comerciado frente a quien no. **Esta comparación está sesgada**, porque para comerciar hace falta tener algo que sobre: en el piloto sin efecto ya salía a favor de los que comercian. Por eso
    solo cuenta la diferencia con `sin-efecto`.
- **Movimiento:** velocidad menos su testigo, y qué parte de los que están en una zona nació en la otra.
- **Residencia:** crías por organismo en F y en D, y cuántos de los vivos descienden de los que hace dos años estaban en F.

## Criterios, fijados antes de la tanda

Las cuentas están en `herramientas/trueque-analisis.mjs`, comiteado a la vez que esta ficha. Intervalos del 95 % entre semillas (t de Student; Welch para las diferencias). Hacen falta dos tercios de las
semillas previstas; si no, la respuesta es «sin contestar».

**«Sube»** se mira con tres cifras: el exceso, la diferencia de disposición con el control y lo que la disposición pasa de 0,5, que es a donde tiende un gen sin efecto. Hay cuatro respuestas:

| Respuesta | Cuándo |
|---|---|
| **Sí** | las tres tienen el intervalo por encima de 0, y el exceso y la diferencia son de 0,15 o más |
| **Sí, pero sin llegar a lo pedido** | las tres tienen el intervalo por encima de 0, pero el exceso o la diferencia no llega a 0,15 |
| **No** | alguna tiene el intervalo entero por debajo de 0,05 (y no se cumple lo anterior) |
| **No concluyente** | lo demás |

Las dos primeras quieren decir que hay selección a favor. Los 0,15 solo separan un efecto grande de uno pequeño. Empezar en 0 y subir no prueba nada, porque la mutación sola lo lleva a 0,5: la prueba es
quedarse por encima. Cuentas hechas con una dispersión entre semillas supuesta de 0,04: con una disposición real de 0,50 sale «no» el 97 % de las veces; con 0,53, de todo; con 0,56 o 0,60, «sí, sin
llegar» el 98 %; con 0,67, «sí» el 97 %. Si la dispersión fuera de 0,08, entre 0,50 y 0,56 saldría a menudo «no concluyente».

- **0. El testigo vale** si en `neutro` el intervalo del exceso en F queda dentro de ±0,10. Si queda entero fuera, 1, 2, 3 y 8 se quedan sin contestar. En `neutro` el gen y el testigo son iguales por
  construcción, así que solo puede fallar por azar o por un error: sirve sobre todo para medir la dispersión.
- **1. Evoluciona** si sube en F, en `c0.8` frente a `sin-efecto`. **Es la que contesta a la pregunta del título.**
- **2. Hace falta el contraste** si en `c0` el intervalo del exceso en F queda por debajo de 0,05 y el de la diferencia entre `c0.8` y `c0`, por encima de 0. Solo se contesta si la 1 da sí, llegue o no.
- **3. El umbral** se da de tres maneras, siempre frente a `sin-efecto` y del gen que hace las dos cosas, ofrecer y aceptar:
  - el contraste desde el que **sube algo**: entre el mayor que da no y el menor que da sí, llegue o no;
  - el contraste desde el que **sube 0,15 o más**;
  - el contraste en el que **empieza a compensar**: donde el exceso pasa de negativo a positivo, uniendo con rectas las medias de los seis contrastes, con un intervalo por remuestreo de las semillas.

  Si los veredictos no van en orden, o el exceso no cruza una sola vez, no se da.
- **4. Ofrecer cuesta** si en `sin-efecto` y en `c0` el exceso en todo el tablero es de −0,05 o menos, con el intervalo por debajo de 0. No cuesta si el intervalo queda por encima de −0,05.
- **5. Se llega a lo mismo** si la diferencia de disposición en F entre `desde1` y su pareja queda dentro de ±0,10. **Se mantiene** si `desde1` cumple lo mismo que se pide para que suba: su
  exceso, su diferencia con `sin-efecto` y lo que pasa de 0,5. No basta con que siga alta, porque el gen sin efecto que sale de 1 también tarda en bajar; por eso se compara con su testigo, que sale
  igualmente de 1. Junto con las series que salen de 0, contesta por separado a «¿aparece?» y «¿se mantiene?», con contraste 0,8 y con 0,6:

  | Aparece desde 0 | Se mantiene desde 1 | Qué se dirá |
  |---|---|---|
  | sí | sí | Compensa tanto si los demás comercian como si no |
  | no | sí | Compensa si ya está extendido: lo difícil es arrancar |
  | no | no | No compensa con ese contraste, ni aunque todos empiecen comerciando |
  | sí | no | Contradictorio: se buscará el fallo antes de concluir nada |
- **6. El más dispuesto deja más descendientes** si en F la pendiente y su diferencia con la del testigo tienen el intervalo por encima de 0. **Comerciar da ventaja** si la de `c0.8` supera la de
  `sin-efecto` en 0,05 descendientes o más en 10 días, con el intervalo por encima de 0; por debajo de 0,025, no. Esto último es un indicio, porque el sesgo que se resta puede no ser igual en las dos.
- **7. Se cría más en la frontera** si en F hay un 10 % o más de crías por organismo que en D, y esa cifra supera en 10 puntos la de `sin-efecto`, con los intervalos por encima de 0. Con los intervalos
  por encima de 0 y menos de un 10 %, «sí, pero sin llegar». «No», si alguno queda entero por debajo de un 3 %.
- **8. Con huecos** se pide lo mismo que en la 1, en todo el tablero y frente a `huecos-nada`, con contraste 0,8 y con 0,4. Con 0,4 el control no es exacto: `huecos-nada` tiene contraste 0,8 y menos organismos (724 frente a 1191 en los pilotos). Por eso ahí
  pesan más las otras dos condiciones, el exceso y pasar de 0,5.
- **9. Se corre más para ir a buscar minerales** si en `huecos` la velocidad supera a su testigo en 0,15 o más, y a la de `huecos-ralo` en otro tanto, con los intervalos por encima de 0 (y las mismas
  cuatro respuestas). No se contesta si una de las dos series tiene más de 1,25 veces los organismos de la otra. **No es por el trueque** si la diferencia de velocidad entre `huecos` y `huecos-nada` cabe en ±0,10.
  Un sí en la 9 habla de moverse, **no de transportistas**.
- **10. Caben más** si en `huecos` hay un 10 % más de organismos que en `huecos-nada`, con el intervalo por encima de 0. Entre medias, «sí, pero sin llegar». «No», si el intervalo queda por debajo de un
  3 %. Solo se contesta si la 8 da sí, llegue o no.

**Si las dos familias no dicen lo mismo.** Con el tablero lleno, ofrecer cuesta; con huecos, casi nada. Por eso la 8 no puede sustituir a la 1:

| 1 (lleno) | 8 (huecos) | Qué se dirá |
|---|---|---|
| sí | sí | El trueque evoluciona junto a la frontera aunque cueste, y en todo el tablero cuando hay huecos y casi no cuesta |
| sí | no | Evoluciona junto a la frontera de un tablero lleno. Con huecos no, aunque sea casi gratis: cada uno va a buscar lo suyo |
| no | sí | **No evoluciona pagando el turno.** Solo se extiende donde casi no cuesta, que dice poco más que «algo útil y gratis se extiende» |
| no | no | No evoluciona en ninguno de los dos mundos, con este plazo y este tablero |

Un «sí, pero sin llegar» cuenta como sí, añadiendo cuánto. Un «no concluyente» se dice tal cual y no se cuenta como no.

## Pilotos

Semilla 1, 4 años (6 en `contraste 0`), último año. Las cifras, en [pilotos.csv](pilotos.csv). No cuentan como resultado, pero los criterios y las predicciones están escritos **después** de verlos:

| Piloto | Disposición en F (testigo) | Disposición en D (testigo) | Tratos por organismo y año |
|---|---|---|---|
| **contraste 0,8** | **0,64** (0,36) | 0,33 (0,35) | 15 |
| sin efecto | 0,30 (0,31) | 0,32 (0,32) | 8 |
| neutro | 0,31 (0,34) | 0,41 (0,35) | 8 |
| contraste 0 | 0,25 (0,51) | 0,25 (0,44) | 0 |
| contraste 0,2 | 0,23 (0,39) | 0,29 (0,43) | 1 |
| contraste 0,4 | 0,17 (0,35) | 0,31 (0,44) | 1 |
| contraste 0,5 | 0,32 (0,40) | 0,27 (0,37) | 3 |
| contraste 0,6 | 0,25 (0,42) | 0,25 (0,38) | 3 |
| contraste 0,8, desde 1 | 0,66 (0,66) | 0,56 (0,59) | 14 |
| contraste 0,5, desde 1 | 0,43 (0,54) | 0,38 (0,59) | 5 |
| con precio | 0,58 (0,33) | 0,30 (0,39) | 12 |
| tratos de 8 | 0,58 (0,48) | 0,39 (0,33) | 7 |
| 16 zonas de 4 columnas | 0,71 (0,31) | — | 128 |
| **huecos** | **0,83** (0,49) | **0,83** (0,48) | 117 |
| huecos, sin efecto | 0,59 (0,40) | 0,58 (0,42) | 86 |
| huecos, contraste 0,4 | 0,75 (0,50) | 0,74 (0,47) | 75 |
| huecos, contraste 0 | 0,48 (0,60) | 0,47 (0,58) | 0 |
| huecos, sin moverse | 0,69 (0,49) | 0,40 (0,46) | 13 |

- **Con una semilla, un gen sin efecto puede separarse 0,17 de su testigo** (huecos, sin efecto): por eso hay 12 semillas y se compara con un control.
- Con huecos, la velocidad media fue de 0,73 (testigo 0,38). Sin contraste, de 0,44 (testigo 0,55). La población media fue de 761 con trueque, 724 con tratos que no mueven nada, 419 si nadie
  puede moverse y 1722 sin contraste.
- **Para `huecos-ralo`** se probaron cinco aportes de mineral: con 0,02, 0,03, 0,04 y 0,05 (3 años) quedaron 436, 561, 691 y 913 organismos, y con 0,045 (4 años), 821, un 8 % más que en `huecos`.
- Los pilotos de contraste 0,8 y sin efecto se han repetido para guardar sus datos. El primero da lo mismo. Del segundo, antes se citaba el año 6, y ahora el 4, como en los demás.
- **Con huecos se corre igual cuando los tratos no mueven nada** (velocidad 0,76, frente a 0,73). Lo que hace correr es ir a buscar el mineral.
- Junto a la frontera se criaba un 7 % más que dentro, con contraste 0,8 empezando en 1 (37,4 frente a 34,8 crías por organismo al año), y un 9 % empezando en 0. Con huecos cabían un 5 % más de
  organismos que si los tratos no mueven nada.
- El trueque aportó con huecos, como mucho, un 45 % del mineral escaso que pedían las crías.

La familia `huecos` empezó como exploratoria. Pasó a decidir (preguntas 8 a 10) al ver en el piloto que los organismos corrían y que el trueque subía en todo el tablero. Los contrastes que
se gradúan se eligieron también por los pilotos.

## Predicciones

1. Evoluciona junto a la frontera: disposición entre 0,65 y 0,80 en F, con el testigo cerca de 0,5.
2. Con contraste 0 no sube: queda por debajo de su testigo.
3. **El umbral, entre 0,6 y 0,7. No es una predicción, sino una lectura de los pilotos**, donde con 0,5 y 0,6 no subía y con 0,8 sí. Mi predicción de antes de los pilotos era 0,5: con contraste 0,4, un
   organismo pasa el 84 % del tiempo listo para criar aunque no comercie, y queda poco que ganar. Si sale entre 0,6 y 0,7, **no contará como acierto**. Lo nuevo es lo que pase con 0,7 y con 0,9: con 0,7
   espero que suba sin llegar a 0,15, y con 0,9, más que con 0,8.
4. Ofrecer cuesta: exceso entre −0,05 y −0,20 con contraste 0, donde casi siempre se está listo para criar, y menos en `sin-efecto`.
5. Se llega a lo mismo desde los dos extremos con 0,8. Con 0,6 no lo sé: si cada uno gana más cuanto más dispuestos están los demás, podría mantenerse alto si empieza alto.
   Añadido el 27, antes de la tanda: con 0,8 se mantiene. Con 0,6 apuesto a que no, porque en el piloto con 0,5 desde 1, a los 4 años, ya estaba por debajo de su testigo (0,43 frente a 0,54).
6. El más dispuesto deja más descendientes, pero con la disposición ya alta la pendiente será pequeña, y es fácil que salga «no concluyente».
7. Se cría entre un 20 % y un 40 % más pegado a la frontera (distancia 1). En F, que incluye la distancia 2, entre un 5 % y un 10 %: «sí, pero sin llegar» (los
   pilotos dieron un 7 y un 9 %).
8. Con huecos la disposición sube en todo el tablero, hasta 0,8 o más. Con contraste 0,4 también, porque ofrecer casi no cuesta (escrito antes de su
   piloto, que dio 0,75).
9. Con huecos se corre más que en `huecos-ralo`, y lo mismo que en `huecos-nada`: no es por el trueque. **Lo que cruza la frontera a pie es más de diez veces lo que cruza por trueque**: cada uno va a buscar lo suyo. Eso no es un oficio de transportista, porque
   lo hacen todos.
10. Caben más, pero por poco: entre un 3 % y un 10 % (el piloto dio un 5 %).
11. Con el tablero lleno el trueque no pasa de la distancia 2 o 3. **No aparecen cadenas de reventa que lleven los minerales al interior.** No lleva
    criterio: se describirá con los tratos por distancia.
12. El precio sube desde 0,5 hacia 1 sin llegar: a quien pide poco le dan poco, y dos que piden más de 1 no se entienden.

**Qué me haría concluir que no evoluciona:** que con contraste 0,8 la disposición junto a la frontera se quedara al nivel de su testigo o de `sin-efecto`, con los datos suficientes.

## Límites conocidos de antemano

Escritos antes de la tanda.

- **La ventaja está puesta por nosotros.** Un sí en la 1 dice que basta, no que el comercio aparezca de la nada: el acto de trocar ya existe en las reglas. Lo informativo es el umbral, el control y qué
  papeles salen.
- Con contraste 0 nadie llega a tener más de un mineral que del otro, así que **no hay tratos por construcción**. La 2 comprueba que entonces el coste manda, no que los organismos «sepan» que no hay motivo.
- Un solo gen decide ofrecer y aceptar. No puede salir quien acepte siempre y no ofrezca nunca, que se ahorraría el coste. Y **el umbral es del gen conjunto**: junta dos
  beneficios (tratos que se ofrecen y tratos que se aceptan) con un solo coste. Con dos genes, ofrecer compensaría desde un contraste mayor.
- Los minerales no se agotan: la casilla da lo suyo haya quien haya. No hay sobreexplotación.
- Las filas de los polos tienen menos vecinas y en ellas se muere menos al azar. Las comparaciones son entre columnas, y todas llegan a los dos polos, así que les afecta a todas por igual.
- Solo se ha probado un tamaño de tablero.

## Resultados

La tanda está completa: las 19 series y las 198 semillas previstas, de 12 años, sin cortes, errores ni extinciones. Tardó 54 minutos con 6 hilos; el segundo turno no encontró nada por hacer. Las cifras son medias de los años 8 a 12 con su
intervalo del 95 % entre semillas. El informe entero está en [resultados/informe.txt](resultados/informe.txt), y cada semilla, en `semillas.csv`.

**Comprobación del análisis.** He rehecho las cifras de partida de las preguntas 1, 3, 5, 6, 7, 8 y 10, y la diferencia de velocidad de la 9, con otro programa escrito desde esta ficha: dan lo mismo. No rehace la cuenta completa de cada una (faltan, por ejemplo, el cruce de la 3 y el «comerciar da ventaja» de la 6); esa la rehízo el revisor con su propio guion, y coincide. Es [comprobacion.py](comprobacion.py), junto a la ficha (lo guardé después de la revisión de las conclusiones). En cuatro mundos guardados he medido la disposición directamente, y encaja con
las medias del último año; ese guion era de usar y tirar y no está guardado. No ha salido ningún fallo, y el programa de análisis es el que se comiteó antes de la tanda.

| Criterio | Cifra | Veredicto |
|---|---|---|
| 0. El testigo vale | exceso en `neutro` +0,023 [−0,017; 0,064] | **sí** |
| 1. Evoluciona, con el tablero lleno y contraste 0,8 | disposición en F 0,633 [0,613; 0,653]; 0,159 [0,111; 0,206] sobre su testigo y 0,303 [0,276; 0,329] sobre `sin-efecto` | **sí** |
| 2. Hace falta el contraste | sin contraste, exceso de −0,195 [−0,228; −0,162] | **sí** |
| 3. El umbral | exceso con 0,4, 0,6, 0,7, 0,8 y 0,9: −0,196, −0,165, −0,150, +0,159 y +0,324 | **no, no, no, sí, sí**. Sube algo, y también 0,15 o más, **entre 0,7 y 0,8**. Empieza a compensar en **0,749** [0,742; 0,757], uniendo con una recta las medias de 0,7 y 0,8. El intervalo solo recoge el azar entre semillas, no el error de suponer una recta: entre los dos no se simuló nada |
| 4. Ofrecer cuesta | exceso en todo el tablero: `sin-efecto` −0,145 [−0,172; −0,118]; `c0` −0,200 [−0,226; −0,174] | **sí** en las dos |
| 5. Se llega a lo mismo desde 1 | con 0,8, +0,022 [−0,006; 0,050]; con 0,6, +0,001 [−0,023; 0,025] | **sí** en las dos |
| 5. Se mantiene si ya está extendido | con 0,8, exceso de 0,127 [0,084; 0,169] y disposición de 0,655; con 0,6, −0,203 [−0,237; −0,169] y 0,308 | con 0,8, **sí, pero sin llegar a lo pedido**; con 0,6, **no** |
| 6. El más dispuesto deja más descendientes | `c0.8`, +0,001 [−0,021; 0,023]; `sin-efecto`, −0,048 [−0,074; −0,021] | `c0.8`, **no concluyente**; `sin-efecto`, **deja menos** |
| 6. Comerciar da ventaja | 0,081 [0,057; 0,106] descendientes más en 10 días que en `sin-efecto` | **sí** (indicio) |
| 7. Se cría más en la frontera | 8,0 % [7,6; 8,3] más que dentro, 5,3 puntos [4,7; 5,8] más que en `sin-efecto` | **sí, pero sin llegar a lo pedido** |
| 8. Con huecos, sube en todo el tablero | contraste 0,8: disposición 0,792 [0,787; 0,797], exceso 0,274 [0,245; 0,303]; contraste 0,4: 0,717 [0,711; 0,724] y 0,214 [0,192; 0,237] | **sí** en los dos |
| 9. Se corre más para buscar minerales | 0,286 [0,275; 0,296] más que en `huecos-ralo`, pero −0,04 [−0,30; 0,21] respecto al testigo | **no concluyente** |
| 9. No es por el trueque | `huecos` menos `huecos-nada`, −0,043 [−0,050; −0,036] | **sí**: no se corre por el trueque |
| 10. Caben más | 4,2 % [3,8; 4,6] más organismos que en `huecos-nada` | **sí, pero sin llegar a lo pedido** |

Todas las cifras de la tabla son de 12 semillas por serie.

**Lo que se dijo que se diría.** La 1 y la 8 dan sí: *el trueque evoluciona junto a la frontera aunque cueste, y en todo el tablero cuando hay huecos y casi no cuesta.* Con contraste 0,8 aparece y se mantiene: *compensa tanto si los demás comercian como si
no.* Con 0,6, ni aparece ni se mantiene: *no compensa con ese contraste, ni aunque todos empiecen comerciando.*

**En la 3, el control no es exacto.** `sin-efecto` tiene contraste 0,8 y hace de control de todos. Con menos contraste hay más organismos listos para criar (con 0,4, el 84 % en F; en `sin-efecto`, el 47 %), y ofrecer cuesta más. No cambia ningún veredicto: con 0,4, 0,6 y 0,7 el exceso sobre el testigo ya da «no».

**La 9 no se contesta por culpa del criterio.** Pedía que la velocidad superase a su testigo, y el testigo de la velocidad no tiene techo: en `huecos` va de 0,37 a 1,7 según la semilla (contando las otras dos series, de 0,21 a 2,2), mientras que la velocidad de verdad está siempre
entre 0,74 y 0,78. Es una mala vara. La otra mitad del criterio, la comparación con `huecos-ralo`, sí se cumple.

**Exploratorias, sin veredicto** (6 semillas cada una):

- **El precio no se mueve** hacia 1: junto a la frontera, donde se hacen los tratos, 0,46 [0,42; 0,51], con su testigo en 0,51 [0,30; 0,72]. La disposición en F queda en 0,61.
- **Con huecos y sin poder moverse** (`huecos-quietos`), la disposición sube junto a la frontera (0,78, testigo 0,49) y apenas dentro.
- **Con huecos, sin contraste y con el mismo mineral** (`huecos-c0`) no hay tratos, y la disposición se queda como su testigo: en todo el tablero, 0,475 y 0,496.
- **Con 16 zonas de 4 columnas**, 0,73 (testigo 0,49). **Con tratos de 8**, 0,60 en F (testigo 0,48).

### Qué sale de las propias reglas y qué no

**Sale de las reglas, por aritmética:**

- Sin contraste no hay tratos, porque a nadie le sobra más de uno que del otro. Solo queda el coste, y la disposición tiene que bajar. La 2 y la mitad de la 4 comprueban el programa, no descubren nada.
- Con el tablero lleno casi nadie se mueve, y dos vecinos solo tienen sobras distintas cerca de la frontera. Que los tratos se queden en las dos primeras columnas es lo que tenía que pasar.
- Cuanto más contraste, más tarda en juntarse el mineral escaso y más ayuda que te lo cambien. Que haya *algún* umbral está puesto. Con contraste 0,9 hacen falta 1000 ciclos por cría para juntarlo, casi lo mismo que pasa entre cría y cría
  con el tablero lleno (unos 1025): probablemente por eso el interior ya no se llena.
- Con huecos, ofrecer cuesta un 0,3 %. Que algo útil y casi gratis se extienda es lo esperable.

**No sale de una cuenta sencilla,** o la que hice falló: dónde está el umbral (calculé 0,5 y está entre 0,7 y 0,8); que se llegue a lo mismo desde los dos extremos; hasta dónde se nota la frontera tablero adentro, y cuánto se cría y cabe de más.

### Las predicciones, una a una

Estaban escritas después de ver los pilotos, así que acertar tiene poco mérito.

| | Predicción | Resultado |
|---|---|---|
| 1 | entre 0,65 y 0,80 en F, testigo cerca de 0,5 | que sube, **acertado**; la cifra, **fallada** por poco: 0,633 (testigo 0,475) |
| 2 | sin contraste queda por debajo de su testigo | **acertada**: 0,28 frente a 0,48 |
| 3 | umbral entre 0,6 y 0,7 (lectura de los pilotos; antes, 0,5). Con 0,7 sube sin llegar a 0,15; con 0,9, más que con 0,8 | **falladas** las dos cifras: está entre 0,7 y 0,8. Con 0,7, **fallada**: no sube. Con 0,9, **acertada** |
| 4 | exceso entre −0,05 y −0,20 sin contraste, y menos en `sin-efecto` | **acertada**, en el límite: −0,200 y −0,145 |
| 5 | a lo mismo con 0,8; con 0,8 se mantiene y con 0,6 no | **acertada**, aunque con 0,8 el exceso se queda en 0,127 |
| 6 | que deja más descendientes, con facilidad de salir «no concluyente» | **sin demostrar**: no concluyente |
| 7 | entre un 20 y un 40 % más en la primera columna; entre un 5 y un 10 % en F | **acertada**: 25 % (mirado después) y 8 % |
| 8 | hasta 0,8 o más; también con contraste 0,4 | que sube, **acertado** en los dos; la cifra, **fallada** por poco: 0,792 [0,787; 0,797] |
| 9 | se corre más que en `huecos-ralo` y lo mismo que en `huecos-nada`; a pie cruza más de diez veces lo que cruza por trueque | que se corre más que en `huecos-ralo` y las veces a pie (46), **acertado**. «Lo mismo que en `huecos-nada`», dentro del margen de ±0,10, pero hay una diferencia pequeña: se corre 0,043 menos. El criterio completo queda **no concluyente** |
| 10 | entre un 3 y un 10 % más de organismos | **acertada**: 4,2 % |
| 11 | con el tablero lleno, el trueque no pasa de la distancia 2 o 3, y no hay cadenas de reventa | **acertada**: a distancia 3 o más, menos de 1 trato de cada 1000 |
| 12 | el precio sube desde 0,5 hacia 1 | **fallada**: no se mueve |

### Mirado después (posterior a los datos)

No cambia ningún veredicto. Sale de `herramientas/trueque-posterior.mjs` y está en [resultados/posterior.txt](resultados/posterior.txt). 12 semillas por serie.

- **La frontera se nota más lejos que los tratos.** Con contraste 0,8, el 99,95 % de los tratos se hace en las dos primeras columnas, pero la disposición supera a su testigo hasta la quinta. En la 12 ya está por debajo. *Hipótesis:* son descendientes de los de
  la frontera, que se extienden hacia dentro. Encaja con que los de la frontera dejan 1,8 veces los descendientes que les tocarían (1,2 en `sin-efecto`).
- **Con huecos, la mayoría de los tratos se hace dentro de una zona.** Son el 89 % con contraste 0,8 y el 82 % con 0,4, y uno de los dos da el mineral que allí escasea. Con 0,8, más de la mitad (51 %) se hace a 3 columnas o más de la frontera; con 0,4, el 33 %. El trueque aporta como mucho el 42 % y el 19 % del mineral escaso que piden las crías.
  Las 46 veces (10 con 0,4) comparan lo que cruza a pie con lo que cruza en un trato entre zonas, y no cuentan lo que uno pasa a pie y cambia después. El revisor siguió una semilla 60 días: quien más cruza da más veces el mineral escaso (correlación de 0,61; 0,34 si los tratos no mueven nada), pero no vio un grupo aparte que se
  dedique a eso. Es una prueba pequeña y suya, que no he repetido.
- **Con contraste 0,9 la disposición es alta también dentro (0,25 sobre su testigo), y dentro no hay ni un trato.** El interior solo está lleno al 71 %, solo un 1 % está listo para criar, así que ofrecer casi no cuesta, y los de la frontera dejan 5,8 veces los
  descendientes que les tocarían. *Hipótesis:* el gen llega con la familia, no porque allí sirva.
- **La primera columna gana y la segunda pierde.** La que toca la frontera cría un 25 % más que el interior; la siguiente, un 9 % menos. En `sin-efecto`, un 7 % más y un 2 % menos: el trueque añade 18,3 puntos [17,3; 19,2] a la primera y quita 7,8 [7,1; 8,5] a la segunda.
- **El conjunto no gana con el tablero lleno:** nacen los mismos con trueque que sin él (70 700 al año; diferencia del 0,03 % [−0,12; 0,18]), porque solo hay sitio cuando alguien muere. Con huecos nace un 9,6 % más [8,9; 10,2].
- **Había dado tiempo:** con contraste 0,8, la disposición en la frontera está quieta desde el año 8 (0,634, 0,632 y 0,634 en los años 8, 10 y 12).
- **No todas las semillas son iguales.** En `c0.8` el exceso va de 0,01 a 0,28. En las dos más bajas, el que subió fue el testigo.

## Hallazgos

Sin revisar por Juan Luis. Valen para 64 × 32 casillas, luz uniforme, 12 años, un solo gen que decide a la vez ofrecer y aceptar, y tratos de uno por uno.

- **26.1. Con el tablero lleno y mucho contraste (0,8), la disposición al trueque sube desde cero junto a la frontera, aunque ofrecer cueste el turno de criar.** 0,633 [0,613; 0,653], frente a 0,475 de un gen que no hace nada y 0,330 si los tratos cuestan y no mueven nada (12 semillas en
  cada caso). En el interior no compensa, y queda por debajo de su testigo.
- **26.2. El trueque empieza a compensar con un contraste entre 0,7 y 0,8.** Con 0,8 la disposición supera a su testigo y con 0,7 o menos queda por debajo (12 semillas en cada uno de los seis contrastes). Entre los dos no se ha simulado nada; si se unen con una recta, el cruce cae en 0,75.
  Que haya un umbral sale de las reglas; dónde está, no lo habíamos calculado bien.
- **26.3. Con contraste 0,8 el trueque aparece y se mantiene; con 0,6, ni una cosa ni la otra.** Empezando con todos dispuestos se acaba igual que empezando en cero: con 0,8, 0,655 y 0,633; con 0,6, 0,308 y 0,307 (12 semillas en cada caso). Cerca del umbral, que es donde más podría depender de cómo
  se empieza, no se ha probado. Con 0,8, el que aparece supera a su testigo en 0,159 [0,111; 0,206] y el que se mantiene, en 0,127 [0,084; 0,169]. Se pedían 0,15: el primero pasa por muy poco y el segundo no llega, pero la diferencia entre los dos cabe en el azar (−0,032 [−0,095; 0,032], mirado después).
- **26.4. Con huecos sube en todo el tablero, incluso con la mitad de contraste:** 0,792 con 0,8 y 0,717 con 0,4 (12 semillas en cada caso). Ahí ofrecer casi no cuesta (un 0,3 %), así que dice poco más que «algo útil y casi gratis se extiende».
- **26.5. Con el tablero lleno no hay cadenas que lleven los minerales tierra adentro. Con huecos se llevan a pie, y parte se cambia después al otro lado.** Con contraste 0,8 cruza la frontera a pie 46 veces más mineral que en tratos entre las dos zonas (con 0,4, 10 veces), y si los tratos no mueven
  nada se corre algo más, no menos. Pero el 89 % de los tratos se hace dentro de una misma zona, donde uno de los dos da el mineral que allí escasea, y el trueque aporta como mucho el 42 % del mineral escaso de las crías (con 0,4, el 82 % y el 19 %). No se ha medido si alguien se especializa en llevarlo (12 semillas en cada caso).
- **26.6. Con el tablero lleno y contraste 0,8, el trueque beneficia a la columna que toca la frontera y perjudica a la siguiente.** En las dos juntas se cría un 8,0 % más que dentro, pero un 2,7 % ya sale cuando los tratos no mueven nada: el trueque añade 5,3 puntos [4,7; 5,8]. Por separado (mirado después), añade 18,3 puntos [17,3; 19,2] en la primera
  columna y quita 7,8 [7,1; 8,5] en la segunda. Con el tablero lleno, el conjunto no cría más (mirado después). Con huecos caben un 4 % más de organismos (12 semillas en cada caso).

## Antecedentes

Buscados el 2026-12-26. De los artículos he visto lo que recogen los resultados de búsqueda, no el texto entero.

- **Mercados biológicos.** Noë y Hammerstein (1994), «Biological markets: supply and demand determine the effect of partner choice in cooperation, mutualism and mating», *Behavioral Ecology and
  Sociobiology* 35, 1-11 ([doi](https://doi.org/10.1007/BF00167053)). Los tipos de cambio entre seres vivos dependen de la oferta y la demanda, porque se puede elegir socio. Se limita a los mercados donde lo ajeno no se
  puede tomar por la fuerza, que es el caso de aquí. **Predice** que, con dos mitades simétricas, el precio acabe cerca de 1 por 1. Diferencia: aquí no se elige socio, se prueba con un vecino al azar.
- **Comercio entre microbios.** Tasoff, Mee y Wang (2015), «An economic framework of microbial trade», *PLOS ONE* 10, e0132907 ([doi](https://doi.org/10.1371/journal.pone.0132907)). Lleva a los microbios la
  teoría económica del equilibrio general: para que comerciar convenga a los dos hace falta ventaja comparativa. **Predice** que el trueque compense solo si hay contraste, y más cuanto mayor sea.
- **Agentes que aprenden a comerciar.** Johanson y otros (2022), *arXiv* 2205.06760. Aprenden, no evolucionan, a producir y cambiar dos frutas en un mapa con una región rica en cada una. Con paso libre llevan la fruta a una zona neutral para cambiarla; con muros por los que se puede tratar pero no
  pasar, casi todos los tratos ocurren en la frontera, y algunos se hacen intermediarios. Leído en parte por otra sesión de Claude. Se parece en parte: con el tablero lleno, aquí también se trata en la frontera, pero sin cadenas hacia dentro; con huecos, los minerales cruzan a pie y la mayoría de los tratos se hace después dentro de una zona. No hemos mirado si alguien hace de intermediario.
- **Trueque, no mercado.** Werner y otros (2014), *PNAS* 111, 1237: para hablar de mercado piden poder elegir socio y precios que varíen. Aquí no se elige, y el precio solo puede variar en una serie. Leído por otra sesión de Claude.
- **Sugarscape.** Epstein y Axtell (1996), *Growing Artificial Societies*. Agentes que necesitan azúcar y especia, abundantes en sitios distintos, y las cambian con sus vecinos; los precios
  convergen. No he leído el libro. Diferencia: allí comercian porque la regla dice que lo hagan si ganan los dos. Aquí la disposición a hacerlo es lo que evoluciona.
- **Intercambio entre bacterias.** Preussger y otros (2020), *Current Biology*: en cultivos mixtos de *E. coli* a las que les falta fabricar algún aminoácido evolucionó un intercambio que cuesta, y no en los cultivos
  de una sola cepa. Visto solo en resúmenes. **Predice** que el gen suba donde se tocan los que tienen cosas distintas.
- **Mantenerse no es aparecer.** Vostinar y Ofria (2019), *Artificial Life* 24, 229-249: hospedadores y simbiontes digitales. Partiendo de una población variada cooperan con facilidad; partiendo de
  neutros, casi nunca. Leído por otra sesión de Claude, no por mí. Por eso la pregunta 5 separa las dos cosas. Aquí no pasa: en los dos contrastes probados,
  donde se mantiene también aparece.
- No he encontrado ningún trabajo de vida artificial en el que la disposición al trueque evolucione desde cero. La búsqueda fue corta, y no quiere decir que no lo haya.

## Cómo repetirlo

```
node --test tests/trueque.test.js
bash experimentos/26-trueque/lanza.sh 6     # 54 minutos con 6 hilos (si pasa de 100, no empieza más series: se vuelve a lanzar); datos en /tmp/eco-cola/exp26-crudos
node herramientas/trueque-analisis.mjs /tmp/eco-cola/exp26-crudos experimentos/26-trueque/resultados
node herramientas/trueque-posterior.mjs /tmp/eco-cola/exp26-crudos experimentos/26-trueque/resultados
node herramientas/graficas-trueque.mjs
```

Se puede cortar y volver a lanzar: no repite lo que ya está. Los JSON de cada semilla (2,7 MB) no van a git: están en `crudos.tar.gz`, junto a la ficha. Una semilla suelta:
`node herramientas/trueque.mjs --parametros experimentos/26-trueque/parametros.json --serie prueba --semillas 1 --anios 4 --salida /tmp/prueba`.

## Decisiones tomadas

Las cuatro primeras vienen del encargo de la sesión coordinadora. Todas son de Claude, 2026-12-26, **sin revisar por Juan Luis**.

| Decisión | Por qué | Alternativa |
|---|---|---|
| Dos minerales, cada uno abundante en medio tablero | Lo mínimo para que haya motivo | Tres o más, como en la nota original |
| Trueque mutuo y voluntario, nunca regalos | No pisar el experimento 14 | — |
| Sin tipos de organismo | `FILOSOFIA.md` | — |
| Controles: neutro, sin contraste, sin la regla, y contraste graduado | Separar selección, deriva y coste | — |
| Los minerales hacen falta para criar, no para vivir | Más simple, y sin hambrunas | Que falte uno acabe matando, como las enfermedades de la nota original |
| El coste es perder el turno de criar | Sale de la acción misma | Un coste en energía, que aquí sobra y no se notaría |
| «Sobra» es tener más de uno que del otro | No añade parámetros | Un gen que diga cuánto guardar |
| Un solo gen para ofrecer y aceptar | Lo más simple | Dos genes |
| Uno por uno; el precio, en una serie aparte | Con el precio hay otra forma de negarse | Que decida la serie con precio |
| La familia con huecos también decide | Con el tablero lleno casi nadie puede moverse, y no podría salir ningún transportista | Dejarla exploratoria |

## Cambios tras la revisión

El 2026-12-26 por la noche, **antes de que corriera la tanda y sin más datos que los pilotos**, otra sesión de Claude revisó el diseño. Lo que cambió:

| Antes | Ahora | Por qué |
|---|---|---|
| «Sube» solo tenía sí, no y no concluyente, y daba «no» por no llegar a 0,15 | Una cuarta respuesta, «sí, pero sin llegar a lo pedido». Lo mismo en 7, 9 y 10 | Con una disposición real de 0,56, por encima de su testigo, salía «no», y el umbral se desplazaba hacia arriba |
| Un solo umbral | Tres: sube algo, sube 0,15 y empieza a compensar | Ídem |
| La 9 comparaba con `huecos-c0`, con el doble de organismos | Con `huecos-ralo`, con los mismos, y también con `huecos-nada` | Donde no hay sitio, correr sirve de poco |
| Nada decía qué concluir si la 1 y la 8 no coinciden | La tabla de los cuatro casos, y `huecos-c0.4` | Con huecos, ofrecer es casi gratis |
| Tres seguimientos al año, años 8 a 12 | Nueve, años 4 a 12 | La pregunta 6 tenía un 13 % de probabilidad de ver una pendiente de 0,05 |
| Presupuesto en tiempo de procesador, una tanda | Por el reloj, en dos tandas | Con la máquina ocupada, los pilotos tardaron el doble o más |
| La 5 solo miraba si se llega a lo mismo (cambiado el 27, sin series nuevas) | También si se mantiene | Que no aparezca no dice si se mantendría |
| El umbral entre 0,6 y 0,7, como predicción | Como lectura de los pilotos | Es lo que era |

## Lo que queda para después

- **Un muro de una casilla** por el que se pueda tratar y no pasar, en el mundo con huecos: separa «no compensa el trueque» de «es más fácil ir andando».
- **El umbral con otros costes:** que ofrecer cueste medio turno o dos, para ver si el umbral se mueve como diga una cuenta hecha antes.
- **Medir mejor el ir y venir:** sin el testigo de la velocidad, que no tiene techo; por ejemplo, contando cuántas veces cruza cada uno la frontera cargado de lo que falta al otro lado.
- **¿Hay transportistas?** Medir, con huecos, si unos pocos hacen casi todo el transporte y si eso va en sus genes.
- **Contrastes de 0,72 a 0,78,** para medir el umbral en vez de interpolarlo, y un mundo sin efecto con contraste 0,9: no lo hay, y por eso no se puede decir si ahí el trueque aumenta la población.
- **El dinero:** un tercer mineral que no sirva para nada, que se guarde sin límite, y ver si se acepta.
- **Elegir socio:** recordar con quién se ha tratado bien, o preferir a quien ofrece mejor precio.
- **Dos genes,** uno para ofrecer y otro para aceptar: ¿sale quien espera a que le ofrezcan?
- **Poder engañar:** entregar primero uno y luego el otro.
- **Más distancia entre zonas,** con una franja en medio en la que no haya ninguno de los dos: ahí sí haría falta alguien que llevara cosas.
