# Experimento 30: sucesión ecológica en tierra nueva

**Característica:** 6 (complejidad de los ecosistemas).

**Estado:** diseño corregido tras una revisión independiente, antes de la tanda. Sin resultados.

## La pregunta

Una isla volcánica nueva la colonizan primero los líquenes y al final los árboles ([la idea](../IDEAS.md#sucesión-ecológica-en-tierra-nueva)).
Con un suelo que al principio no da casi nada y que los propios organismos van haciendo al morir:

- ¿La colonización pasa sola por etapas, en un orden que se repite: primero los que piden poco y después los que piden
  mucho y rinden más?
- ¿Es el suelo que hacen los primeros lo que abre la puerta a los siguientes?

## En qué cambia el modelo

Una regla nueva, `suelo` (apagada por defecto; `js/motor/suelo.js`):

- **El suelo.** Cada casilla tiene una cantidad de suelo. Debajo está la roca, que suelta 0,1 unidades por ciclo. Las coge
  quien ocupa la casilla; lo que no se coge en ese ciclo se lo lleva la lluvia. Una casilla vacía no acumula nada.
- **Lo que se pide.** Cada organismo hereda, con una mutación pequeña, cuántas unidades intenta coger por ciclo. Coge
  primero de la roca y luego del suelo de su casilla, y nunca más de lo que hay.
- **Para qué sirve.** El suelo no da energía: deja aprovechar la luz. Llegan 2,75 unidades de luz por ciclo. Sin suelo se
  aprovechan 1,1; cada unidad cogida permite aprovechar una más, hasta las 2,75.
- **Lo que cuesta.** Seguir vivo cuesta 1 por ciclo, y pedir cuesta 0,5 por unidad pedida, se encuentre o no.
- **Los muertos.** Lo cogido se queda en el cuerpo. Al morir, por lo que sea, el 90 % pasa al suelo de su casilla y el
  10 % se pierde. Las crías nacen sin nada.

La cuenta tiene que cuadrar: *suelo + cuerpos = suelo del principio + cogido de la roca − perdido al morir*. La energía sale
toda de la luz. Las dos cosas las comprueban `tests/suelo.test.js` y `comprobarInvariantes`.

**No hay tipos de organismo en las reglas.** (Las series `con-X`, `solos-X` y `mudos-X` sí siembran dos valores fijos o uno solo, sin mutación: son pruebas para quitar o cambiar a los primeros.) «Los que piden mucho» son, en esta ficha, los que piden 0,4 o más. No es un corte a ojo: en
la roca pelada, quien pide q gana 1,1 + 0,1 − 1 − 0,5·q por ciclo, que es negativo a partir de q = 0,4. Esos no pueden
mantenerse en la roca. «Los que piden poco» están por debajo de 0,2. En `no-sirve`, donde la roca tampoco ayuda, la misma cuenta da un corte de 0,2.

**Lo que está puesto en las reglas y lo que no.** Está puesto que en la roca pierde quien pide mucho y que con suelo rinde
más. No está puesto que el suelo llegue a formarse, que haya relevo, que sea ordenado, ni que los primeros ayuden a los
segundos: también ocupan el sitio.

## Diseño

**El tablero.** 96 × 40 casillas. Las 24 primeras columnas son la tierra vieja, con 1000 unidades de suelo y la mitad de las casillas
sembradas con organismos que piden de 0 a 1,65, al azar. Las otras 72 son la tierra nueva: roca pelada y nadie. Como la longitud da la
vuelta, linda con la vieja por los dos lados y el centro queda a 36 columnas.

**Lo que se ha quitado para aislar la regla.** Luz uniforme (sin día, estaciones ni latitud), nadie se mueve ni ataca, y todos tienen
la misma capacidad (120), umbral de reproducción (100) y reserva para la cría (60), sin mutación. Solo difieren en lo que piden.
Las crías nacen en una casilla de al lado. Una vida en un sitio lleno dura unos 1000 ciclos.

**Los polos** son un refugio (menos vecinos, menos muertes). La frontera va de polo a polo, así que los dos lados tienen el
mismo trozo de polo, y las 5 filas de cada extremo no se miden.

**La medida.** Cada 1000 ciclos, por franjas de 6 columnas según la distancia a la tierra vieja: casillas ocupadas, suelo,
lo que se pide y cuántos piden poco, algo o mucho. La franja 1 linda con la tierra vieja y no cuenta para los veredictos;
las cinco siguientes son las *interiores*. En cada franja:

- **Llegada:** primera muestra con la mitad de las casillas ocupadas.
- **Relevo:** primera muestra, desde la llegada, en que los que piden mucho tienen la mitad de las casillas durante tres
  muestras seguidas. Hay relevo si a la llegada eran menos de la mitad y pasan al menos 3000 ciclos.
- **Histogramas** de lo pedido y del testigo en cada franja, con cajas de 0,1: permiten repetir las cuentas con otro corte.
- **De quién descienden:** de los que piden mucho en el momento del relevo, cuántos vienen de los primeros que hubo en esa
  franja y cuántos de fuera.

**El azar, dentro de cada simulación.** Cada organismo lleva un gen testigo que se sortea y muta igual y no hace nada. Se le aplica
la misma definición de relevo, con el corte en la mitad de lo sembrado y en cualquiera de los dos sentidos.

### Las series

Están en [`series.json`](series.json), con las que deciden lo principal delante. Son 36 series y 432 simulaciones, todas con 12 semillas. La unidad es la semilla. Las series se
comparan como muestras independientes, aunque usen los mismos números de semilla.

| serie | qué cambia | semillas | ciclos |
|---|---|---|---|
| `base` | nada: la serie principal | 12 | 150 000 |
| `restos-0` | en la tierra nueva, los muertos no dejan nada; en la vieja, sí | 12 | 80 000 |
| `suelo-hecho` | la tierra nueva empieza con 1000 de suelo, como la vieja | 12 | 60 000 |
| `con-X`, X = 0,5; 0,7; 0,9; 1,1; 1,3 | sin mutación; la mitad de los sembrados pide 0,1 y la otra mitad X | 12 cada una | 90 000 |
| `solos-X`, los mismos X | lo mismo sin los de 0,1: se siembra la mitad, para que haya los mismos X | 12 cada una | 90 000 a 120 000 |
| `mudos-X`, X = 0,7 y 1,1 | como `con-X`, pero los que piden 0,1 no dejan suelo al morir: solo ocupan el sitio | 12 cada una | 90 000 |
| `restos-0.5`, `-0.7`, `-0.8`, `-0.95` | la parte que dejan los muertos en la tierra nueva | 12 cada una | 80 000 a 150 000 |
| `no-sirve` | pedir cuesta igual, pero no deja aprovechar más luz | 12 | 80 000 |
| `pocos-X`, X = 0,7 y 1,1 | no hay tierra vieja: 12 colonos sueltos que piden X en un tablero entero de roca pelada | 12 cada una | 30 000 |
| `muchos-X`, los mismos X | lo mismo, con medio tablero sembrado | 12 cada una | 30 000 |
| `tras-T-X`, T = 5000, 7500, 10 000 y 20 000 con X = 1,1; 5000 y 20 000 con X = 0,7 | los que piden 0,1 viven solos T ciclos en ese tablero, sin tierra vieja, y entonces 12 colonos que piden X ocupan sitios al azar | 12 cada una | 30 000 desde que llegan |
| `tras-5000-muchos-X`, X = 0,7 y 1,1 | como `tras-5000-X`, con 1440 colonos en vez de 12: la mitad de las casillas que se miden | 12 cada una | 30 000 desde que llegan |
| `borrada-X`, X = 0,7 y 1,1 | como `solos-X`, y se borran los organismos y el suelo de la tierra vieja, en el ciclo 20 000 (X = 0,7) o 30 000 (X = 1,1) | 12 cada una | 90 000 y 110 000 |
| `borrada-pronto-1.1` | lo mismo, borrándola en el ciclo 5000, con los primeros recién entrados | 12 | 60 000 |
| `lava` | el tablero entero se puebla 60 000 ciclos; entonces la lava borra a los organismos y el suelo de la tierra nueva | 12 | 80 000 desde la lava |

**La regla apagada no puede ser una serie:** sin ella no hay tierra nueva ni nada que pedir. El control del azar es el gen testigo de `base`, que deriva y viaja
con el frente igual que lo pedido. Que la regla apagada no cambia nada en los demás experimentos se comprueba aparte.

En `restos-0` la tierra vieja sigue normal a propósito. Si los muertos no dejaran nada en ninguna parte, los que piden mucho desaparecerían
también de la tierra vieja y no se sabría si no entran por falta de suelo o por falta de alguien que entre.

## Criterios, escritos antes de la tanda

Los aplica `herramientas/sucesion-analisis.mjs`. Hacen falta al menos 8 semillas; si no, «sin datos suficientes». Una serie a medias
no se analiza. Los intervalos son del 95 % entre semillas. «Casi todas» es el 80 % o más; «casi ninguna», el 25 % o menos.
Una semilla tiene relevo si lo hay en al menos 4 de las 5 franjas interiores.

Estos criterios son **anteriores a la tanda, pero no todos a los pilotos**, y varios vienen de la revisión independiente (ver «Cambios tras la revisión»).

- **A. ¿Hay relevo, siempre en el mismo orden?** SÍ: lo tienen casi todas las semillas de `base` y casi ninguna en el testigo. NO: casi ninguna,
  y además al final no son mayoría (intervalo entero) y lo pedido ya no cambia; si cambia, «no en este plazo». Lo demás, no concluyente.
  Se repite con los cortes 0,3; 0,6 y 0,8, sin que decidan.
- **B1. ¿Hace falta lo que dejan los muertos?** Un SÍ confirma la regla más que descubrir algo: sin suelo, quien pide 0,4 o más pierde energía. Solo se evalúa si A es SÍ y al final de `base` los que piden mucho tienen más de la mitad de las casillas
  interiores (intervalo entero). SÍ: en `restos-0` tienen menos del 5 % (intervalo entero). NO: más de la mitad (intervalo entero).
- **B2. Con el suelo ya hecho, ¿sobra la espera?** Solo si A es SÍ. SÍ: el retraso entre llegada y relevo en `suelo-hecho` queda entero por debajo de la
  cuarta parte del extremo inferior del de `base`. NO: entero por encima de tres cuartos del extremo superior.
- **B3.** El criterio A en `no-sirve`. Se espera NO. Con SÍ, A no valdría como prueba de la regla.
- **B4. ¿Abren la puerta los primeros?** Para cada X se comparan `con-X` y `solos-X` hasta la franja 5 (de 25 a 30 columnas), con dos razones: la de las
  **velocidades** (de la franja 1 a la 5) y **cuántas veces antes llegan** (tiempo desde el principio hasta tener la mitad de la franja 5). Hacen falta las dos,
  porque la velocidad sola no cuenta lo que los primeros estorban al principio:
  - *abren la puerta*: velocidad por encima de 1,25 y llegada por encima de 1 (intervalos enteros);
  - *estorban*: velocidad por debajo de 0,8 y llegada por debajo de 1;
  - *estorban al principio y ayudan después*: velocidad por encima de 1,25 y llegada por debajo de 1;
  - *avanzan más deprisa, pero no está claro que lleguen antes*: velocidad por encima de 1,25 y la llegada no se separa de 1;
  - *da igual*: las dos entre 0,8 y 1,25. Lo demás, no concluyente.

  Quien no llega a la franja 5 cuenta como si llegara al final, que es una cota: solo se admite el veredicto que esa cota apoya. Con las franjas 3, 4 y 6 se repite sin que decida.
  La conclusión se da para cada X. Aquí no hay mutación, así que esto no describe todo lo que pasa en `base`, donde parte de los que piden mucho descienden de los primeros.
- **B5. ¿Es el suelo de los primeros lo que ayuda?** `con-X` y `mudos-X` tienen los mismos primeros ocupando el sitio, y solo cambia si dejan suelo. SÍ: con suelo llegan más de
  1,25 veces antes a la franja 5 (intervalo entero). NO: entre 0,8 y 1,25. Lo demás, no concluyente.
- **B6. ¿Pueden entrar sin una tierra vieja que los mande?** Una semilla se *instala* si al final los que piden X tienen al menos diez veces las casillas con que llegaron (120 o más); en `muchos-X`, si
  queda alguno, y en `tras-5000-muchos-X`, si tienen al menos tantas como al llegar (1440). SÍ: casi todas las semillas; NO: casi ninguna.
  Que *no entran siendo pocos y se mantienen siendo muchos* exige, con el mismo X, NO en `tras-5000-X` y SÍ en `tras-5000-muchos-X`. En roca pelada esa pregunta no se puede contestar: las dos dan cero por las reglas. Que *los primeros abren la puerta a los que llegan siendo pocos* exige NO en `pocos-X` y SÍ en `tras-20000-X`. El tiempo que hace
  falta se da como el hueco entre la última T con NO y la primera con SÍ.
- **B7. Una vez dentro, ¿siguen necesitando la tierra vieja?** En `borrada-X`. *Siguen avanzando solos*: casi todas las semillas llegan a la franja 5 y al final no tienen menos casillas de la tierra nueva que al borrar la vieja. *Pierden terreno*: casi todas acaban con menos
  casillas de la tierra nueva que al borrar la vieja. Lo demás, no concluyente.
- **C. Gradación.** Es, con B4 y B5, lo más informativo. Para cada parte f que dejan los muertos: ¿lo pedido al final está a menos de un 20 % de r/(1 − f)? Sí o no, con el
  intervalo entero dentro o fuera. Si aún cambia más de un 5 %, «sin estabilizar». Y si los que piden mucho son mayoría (intervalo entero por encima o por debajo de la
  mitad). El umbral se da como el hueco entre el último valor con «no» y el primero con «sí».
- **D. ¿Pasa también con una población asentada?** El criterio A en `lava`.
- **E. ¿Etapas separadas o cambio gradual?** Grupos en el histograma de lo pedido en la tierra nueva (cajas de 0,1; dos máximos con un valle de la
  mitad del menor, y al menos el 10 % de los individuos cada uno). SÍ, hay dos grupos a la vez: duran 10 muestras seguidas en casi todas las semillas
  y en casi ninguna en el testigo. NO: casi en ninguna.

## Cambios tras la revisión independiente (26-12, antes de la tanda)

El informe está en `notas/jornada-2026-12-26/revisiones/diseno-30.md`. Lo que ha cambiado:

- **Fuera la serie `sin-efecto`.** Si pedir no cuesta, el corte es infinito y nadie pide mucho: daba NO por construcción. No controlaba nada.
- **B4 se decidía solo con la velocidad**, elegida después de ver los pilotos con X = 0,8 y 1,1, y dejaba fuera la fase en que los primeros estorban. Ahora hacen falta también la
  llegada y una franja fija. La franja 5 está elegida con los pilotos a la vista, porque es la última a la que creo que llegan todas.
- **`solos-X` siembra la mitad**, para que solo se diferencie de `con-X` en los primeros.
- **`mudos-X` es nueva y mía, no de la revisión.** `con` frente a `solos` mezcla dos efectos de los primeros, hacer suelo y ocupar el sitio. `mudos` los separa.
- Histogramas por franja; el NO de A y D exige que lo pedido ya no cambie; margen del 20 % en C; orden de las series.
- La predicción 5 («al menos el doble de despacio») se juzga comparando la razón de velocidades con 2, para cada X.

**Predicción para `mudos`, escrita antes de ningún piloto suyo:** sin el suelo de los primeros, los que piden mucho avanzan más despacio que con él y también más despacio que solos, con
los dos X. Espero B5 = SÍ con 1,1 y con 0,7.

## Ampliación por la bibliografía (27-12, antes de la tanda)

En el modelo de Koffel y otros (2018, *Ecology Letters* 21, 1010-1021) hay especies tardías que no entran en la roca si son pocas y se mantienen si son muchas, porque se hacen su propio suelo. En mis pilotos
«los que piden mucho entran solos», pero tenían al lado una franja vieja que les mandaba crías sin parar. B6 y B7 separan las dos cosas. Predicciones, **escritas antes de simular ninguna de estas series**:

- **`pocos` y `muchos`: no queda nadie, con ningún X.** Es una cuenta, no un descubrimiento: en la roca pierden 0,15 (X = 0,7) o 0,35 (X = 1,1) por ciclo, nacen con 60 de energía y necesitan 100 para criar. Mueren
  en 400 o 171 ciclos sin haber criado, sean cuantos sean. Así que a quien llega una sola vez a la roca pelada no le basta con ser muchos: hace falta suelo de partida o alguien de fuera que siga mandando crías.
  (La prueba automática comiteada con esta predicción ya simulaba los dos casos en un tablero pequeño.)
- **`tras-20000`: se instalan en casi todas las semillas**, con los dos X. **`tras-2500`: en casi ninguna.** El cambio, entre 5000 y 10 000 ciclos con X = 1,1. Los que piden 0,1 dejan unas 0,09 unidades por
  ciclo; con menos de 500, un colono gasta el suelo antes de que se quede libre un sitio al lado.
- **`borrada`: siguen avanzando solos**, con los dos X, porque ya tienen suelo hecho.

**Lectura de cuatro pilotos posteriores a esas predicciones** (commit 6d2fc5d; una semilla cada uno): en `pocos-1.1` y `muchos-0.7` no queda nadie; en `tras-20000-1.1` (1678 de suelo por casilla) pasan de 12 a 2321
casillas; en `tras-5000-1.1` (333 de suelo) no queda ninguno. No he cambiado nada por ellos, salvo subir de 8 a 12 semillas, porque con el Mac descargado la tanda tarda menos de lo que calculé.

### Segunda ampliación, tras otra revisión (27-12, antes de la tanda)

El informe está en `notas/jornada-2026-12-26/revisiones/diseno-30-ampliacion.md`. Faltaba comparar pocos y muchos donde el resultado pudiera ser distinto, es decir, con algo de suelo, y borrar la tierra vieja cuando casi no han entrado.
`tras-2500-1.1` pasa a ser `tras-7500-1.1`: si con 5000 no quedaba nadie, con 2500 no iba a decir nada. Predicciones, **escritas antes de simular estas series**. La de `tras-5000-1.1` ya no es a ciegas, por el piloto de arriba.

- **`tras-5000-muchos-1.1`: se mantienen (SÍ).** Al morir devuelven el 90 % de lo que cogieron, y las crías de unos caen en lo que dejaron otros. Con 12 sueltos, ese suelo se lo quedan los que piden 0,1. Es la predicción de la que menos seguro estoy.
- **`tras-5000-0.7`: se instalan (SÍ) también siendo 12**, porque con 0,7 el suelo les dura casi el doble y luego aguantan 800 ciclos de lo guardado. **`tras-5000-muchos-0.7`: SÍ.** Si es así, el número solo importaría con X = 1,1.
- **`tras-7500-1.1` y `tras-10000-1.1`: se instalan (SÍ).**
- **`borrada-pronto-1.1`: pierden terreno.** En el ciclo 5000 hay unas 30 unidades de suelo por casilla en la franja 1, y ellos gastan una por ciclo.

El colono que ocupa el sitio de otro se queda con lo que aquel llevaba en el cuerpo, que es poco al lado del suelo, y no tiene que esperar a que haya un hueco.

Si `borrada-pronto` pierde terreno, la frase correcta no es «entran solos», sino «entran sin los primeros si una población con suelo los empuja desde al lado». Si no lo pierde, solo se podrá decir que «no entran de una sola vez en roca pelada; sí con
una tierra vieja al lado que manda crías».

## Predicciones escritas antes de simular nada (2026-12-26, commit d767cb8)

Con r = lo que suelta la roca por ciclo, f = la parte de lo cogido que queda en el suelo al morir, y T = lo que dura
una vida, si cada casilla está siempre ocupada y todo el suelo se usa, lo que hay en una casilla pasa de I a f·I + r·T
en cada vida. Se estabiliza en r·T/(1 − f), que da para coger r/(1 − f) por ciclo. De ahí salen las predicciones:

1. **Orden.** Con r = 0,1 y f = 0,9, la tierra nueva la ocupan primero organismos que piden poco (menos de 0,3) y al
   final piden alrededor de 1. El relevo tarda del orden de diez vidas (1/(1 − f)).
2. **Los muertos no dejan nada (f = 0).** Lo pedido se queda en torno a 0,1 y los que piden mucho no llegan nunca.
3. **Tierra nueva con el suelo ya hecho.** Los que piden mucho entran desde el principio: sin retraso.
4. **Pedir no sirve de nada (igual de caro).** Lo pedido baja a 0 en todas partes. No hay relevo.
5. **Sin los que piden poco.** Los que piden mucho avanzan solos sobre la roca, porque cada cría que muere en ella deja
   algo de suelo, pero al menos el doble de despacio que detrás de los otros.
6. **Gradación de f** (0; 0,5; 0,8; 0,9; 0,95). Lo pedido al final sigue a r/(1 − f): 0,1; 0,2; 0,5; 1; 1,8 (el tope de luz).
   Quien pide más de 0,6 no puede mantenerse en la roca pelada; que sean mayoría al final exige f entre 0,8 y 0,9.
7. **Sin grupos separados.** Espero un cambio gradual de lo pedido, no dos grupos con un hueco en medio.

## Lectura de los pilotos (escrito después de verlos, antes de la tanda)

Los pilotos son de **una semilla cada uno** y sus datos están en [`pilotos/pilotos.csv`](pilotos/pilotos.csv). Después del primero bajé la luz de 6 a 5,5 (y
el máximo sembrado de 1,8 a 1,65), para que pedir poco y pedir mucho se diferenciaran más. Con eso el corte de 0,6 de arriba pasa a ser 0,4, y el
umbral que predice r/(1 − f) = 0,4 pasa a f = 0,75. Ese primer piloto no está en el archivo.

- **La serie principal hace lo esperado:** llegan pidiendo 0,13 y unos 20 000 ciclos después son mayoría los que piden mucho. No es una predicción a
  ciegas: espero A = SÍ, B1 = SÍ y B2 = SÍ porque ya lo he visto en una semilla.
- **La predicción 5 parece falsa.** Los que piden mucho entran solos en la roca, y no siempre van más despacio. Los que mueren en ella van haciendo suelo, y los
  que piden poco ocupan el sitio. Con X = 0,8 los primeros retrasan la entrada (18 000 ciclos en llenar media franja 1, frente a 4000) y luego la velocidad es 1,37 veces mayor: a la franja 6
  llegan a la vez. Con X = 1,1 la velocidad es 1,87 veces mayor. Espero que abran la puerta con 1,1 y 1,3, que estorben con 0,5, y que con 0,7 y 0,9 se junten las dos cosas.
- **`mudos-1.1`** (piloto posterior a su predicción y al commit 3afceda): en 60 000 ciclos los que piden 1,1 no pasan de la franja 1. Con primeros que dejan suelo habían llegado a la 6 en 51 000.
  Parece que ocupar el sitio sin dejar suelo los cierra del todo. Como espero que casi ninguna llegue a la franja 5, la razón de B5 será una cota inferior.
- **Con f = 0,5** lo pedido se quedó en 0,23, algo por encima de los 0,2 que da la cuenta.
- **Con el suelo ya hecho** los que más piden son los primeros en llegar, y después lo pedido baja: el orden contrario.
- **E.** En el piloto 101 el testigo forma dos grupos durante 17 muestras seguidas, por los linajes. Si en lo pedido aparecen grupos, no bastará con verlos.

## Límites que ya se conocen

- El orden es el esperable por cómo están hechas las reglas. Lo que la tanda puede decir es si el suelo se hace, si basta, quién lo hace y con qué valores deja de pasar.
- Los que piden mucho salen de una tierra vieja que ya los tiene. No se estudia de dónde salen la primera vez.
- Solo se varían la parte que dejan los muertos y lo que piden los segundos. El ritmo de la roca, el coste y el tamaño del tablero están fijos.
- La cría no hereda nada del suelo del padre, y nadie coge de la casilla de al lado.
- «Líquenes» y «árboles» son una comparación: aquí solo cambia un número.

## Cómo repetirlo

```
bash experimentos/30-sucesion-ecologica/lanza.sh 6
```

Se puede cortar y volver a lanzar. El informe solo: `node herramientas/sucesion-analisis.mjs /tmp/eco-cola/exp30-crudos experimentos/30-sucesion-ecologica/resultados experimentos/30-sucesion-ecologica/series.json`.
Una serie suelta: `node herramientas/sucesion.mjs --parametros experimentos/30-sucesion-ecologica/parametros.json --plan experimentos/30-sucesion-ecologica/series.json --solo base --salida CARPETA`.

## Decisiones tomadas

Todas de Claude, 2026-12-26, sin revisar por Juan Luis.

| decisión | alternativa |
|---|---|
| Lo que suelta la roca y nadie coge se pierde; el suelo solo lo hacen los muertos | que la roca lo acumule sola y se lave despacio: con los años, la tierra vacía tendría tanto suelo como la ocupada |
| El suelo es materia que da la vuelta, no energía | que los muertos dejen energía aprovechable (eso es el experimento 28) |
| Beneficio proporcional a lo cogido, con el tope de la luz | un beneficio que crezca cada vez menos |
| Tierra vieja sembrada con todos los valores por igual | solo con una población asentada: es la serie `lava` |
| Velocidad y llegada juntas para decidir si los primeros abren la puerta | solo una de las dos |
| Colonos sueltos en un tablero de roca sin tierra vieja, solos o donde ya hubo otros | sembrarlos en el centro de la tierra nueva, con la vieja al lado mandando crías |
| Quitar el suelo de los primeros sin quitarlos a ellos (`mudos-X`, parámetro `restosDesde`) | conformarse con tenerlos o no tenerlos |
| Todos los demás genes iguales y sin mutación | dejarlos evolucionar |
| Que los muertos no dejen nada solo en la tierra nueva | en todo el tablero |
