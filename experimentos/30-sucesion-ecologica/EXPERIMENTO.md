# Experimento 30: sucesión ecológica en tierra nueva

**Característica:** 6 (complejidad de los ecosistemas).

**Estado:** diseño comiteado antes de la tanda. Sin resultados.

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

**No hay tipos de organismo.** «Los que piden mucho» son, en esta ficha, los que piden 0,4 o más. No es un corte a ojo: en
la roca pelada, quien pide q gana 1,1 + 0,1 − 1 − 0,5·q por ciclo, que es negativo a partir de q = 0,4. Esos no pueden
mantenerse en la roca. «Los que piden poco» están por debajo de 0,2.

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
- **De quién descienden:** de los que piden mucho en el momento del relevo, cuántos vienen de los primeros que hubo en esa
  franja y cuántos de fuera.

**El azar, dentro de cada simulación.** Cada organismo lleva un gen testigo que se sortea y muta igual y no hace nada. Se le aplica
la misma definición de relevo, con el corte en la mitad de lo sembrado y en cualquiera de los dos sentidos.

### Las series

Están en [`series.json`](series.json), de más a menos necesaria. Son 20 series y 172 simulaciones. La unidad es la semilla. Las series se comparan como muestras
independientes, aunque usen los mismos números de semilla.

| serie | qué cambia | semillas | ciclos |
|---|---|---|---|
| `base` | nada: la serie principal | 12 | 150 000 |
| `restos-0` | en la tierra nueva, los muertos no dejan nada; en la vieja, sí | 12 | 100 000 |
| `suelo-hecho` | la tierra nueva empieza con 1000 de suelo, como la vieja | 12 | 60 000 |
| `no-sirve` | pedir cuesta igual, pero no deja aprovechar más luz | 8 | 80 000 |
| `con-X` y `solos-X`, X = 0,5; 0,7; 0,9; 1,1; 1,3 | sin mutación; se siembran los que piden 0,1 y los que piden X, o solo los que piden X | 8 cada una | 110 000 |
| `restos-0.5`, `-0.7`, `-0.8`, `-0.95` | la parte que dejan los muertos en la tierra nueva | 8 cada una | 80 000 a 150 000 |
| `lava` | el tablero entero se puebla 60 000 ciclos; entonces la lava borra a los organismos y el suelo de la tierra nueva | 8 | 70 000 desde la lava |
| `sin-efecto` | pedir ni cuesta ni sirve | 8 | 80 000 |

`sin-efecto` hace de «regla apagada»: con la regla apagada de verdad no hay tierra nueva ni nada que pedir, y no se podría medir.
Que la regla apagada no cambia nada en los demás experimentos se comprueba aparte.

En `restos-0` la tierra vieja sigue normal a propósito. Si los muertos no dejaran nada en ninguna parte, los que piden mucho desaparecerían
también de la tierra vieja y no se sabría si no entran por falta de suelo o por falta de alguien que entre.

## Criterios, escritos antes de la tanda

Los aplica `herramientas/sucesion-analisis.mjs`. Hacen falta al menos 8 semillas; si no, «sin datos suficientes». Una serie a medias
no se analiza. Los intervalos son del 95 % entre semillas. «Casi todas» es el 80 % o más; «casi ninguna», el 25 % o menos.
Una semilla tiene relevo si lo hay en al menos 4 de las 5 franjas interiores.

- **A. ¿Hay relevo, siempre en el mismo orden?** SÍ: lo tienen casi todas las semillas de `base` y casi ninguna en el testigo. NO: casi ninguna.
  Lo demás, no concluyente.
- **B1. ¿Hace falta lo que dejan los muertos?** Solo se evalúa si A es SÍ y al final de `base` los que piden mucho tienen más de la mitad de las casillas
  interiores (intervalo entero). SÍ: en `restos-0` tienen menos del 5 % (intervalo entero). NO: más de la mitad (intervalo entero).
- **B2. Con el suelo ya hecho, ¿sobra la espera?** Solo si A es SÍ. SÍ: el retraso entre llegada y relevo en `suelo-hecho` queda entero por debajo de la
  cuarta parte del extremo inferior del de `base`. NO: entero por encima de tres cuartos del extremo superior.
- **B3 y B4.** El criterio A en `no-sirve` y `sin-efecto`. Se espera NO. Con SÍ, A no valdría como prueba de la regla.
- **B5. ¿Abren la puerta los primeros?** Para cada X, razón entre las velocidades a las que avanzan los que piden X con los de 0,1
  y sin ellos. Se mide desde la franja 1 hasta la última a la que llegan todas las simulaciones de las dos series; si es anterior a la 3, no concluyente.
  *Abren la puerta*: intervalo por encima de 1,25. *Estorban*: por debajo de 0,8. *Da igual*: entero entre los dos.
  La conclusión se da para cada X, no en general. El tiempo de llegada se da aparte y no decide.
- **C. Gradación.** Para cada parte que dejan los muertos: lo pedido al final comparado con r/(1 − f), y si los que piden mucho son mayoría (intervalo entero
  por encima o por debajo de la mitad). El umbral se da como el hueco entre el último valor con «no» y el primero con «sí». Si lo pedido
  ha cambiado más de un 5 % entre las dos últimas tandas de 10 muestras, se dice que no se ha estabilizado.
- **D. ¿Pasa también con una población asentada?** El criterio A en `lava`.
- **E. ¿Etapas separadas o cambio gradual?** Grupos en el histograma de lo pedido en la tierra nueva (cajas de 0,1; dos máximos con un valle de la
  mitad del menor, y al menos el 10 % de los individuos cada uno). SÍ, hay dos grupos a la vez: duran 10 muestras seguidas en casi todas las semillas
  y en casi ninguna en el testigo. NO: casi en ninguna.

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
  que piden poco ocupan el sitio. Espero que los primeros estorben o den igual con X = 0,5 y 0,7, y que abran la puerta con X = 1,1 (con/sin hacia 1,8) y 1,3 (más de 2).
  El cambio, hacia 0,9.
- **Por eso el criterio B5 tiene tres salidas** y la gradación de X. Los pilotos con X = 0,8 y 1,1 han servido para elegir la velocidad como medida, en
  vez del tiempo de llegada, que depende de lo ancha que sea la tierra nueva.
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
| Velocidad del avance, y no tiempo de llegada, para decidir B5 | el tiempo de llegada, que se da aparte |
| Todos los demás genes iguales y sin mutación | dejarlos evolucionar |
| Que los muertos no dejen nada solo en la tierra nueva | en todo el tablero |
