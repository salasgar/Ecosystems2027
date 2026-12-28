# Experimento 25: colonias. ¿Evoluciona el quedarse pegado a la madre?

**Característica:** 4, el camino hacia la pluricelularidad ([FILOSOFIA.md](../../FILOSOFIA.md#4-el-camino-hacia-la-pluricelularidad)).
Toca de refilón la 2 (cooperación entre parientes).

**Estado (2026-12-28):** tanda hecha (132 simulaciones), analizada y corregida tras una revisión independiente de las conclusiones. También está hecha la ampliación de los bordes (12 simulaciones). **Resultados sin revisar por Juan Luis.**

**En resumen.** Si los que están unidos se defienden unos a otros, quedarse pegado a la madre evoluciona: el apego sube de 0 a 0,89 en las 12 semillas. Sin esa defensa, o si nadie ataca, no.
Con una defensa tan grande y gratis, ese sí era casi seguro. Dice más lo que pasa al debilitarla: cuanto más defienden los unidos, más sube el apego, sin un salto. Con el 10 % de las veces ya se cumple el criterio fijado, por poco; con el 3 %, no.
La defensa está puesta en las reglas; lo que sale solo es que la unión se extienda y que la mayoría acabe viviendo en colonias. Las muertes por ataque casi desaparecen, aunque se ataca igual. Una cosa salió al revés de lo previsto:
si las hijas sueltas nacen a 8 casillas o menos, el apego sube algo aunque unirse no dé nada. La causa principal son los bordes del tablero: con las mismas casillas y la mitad de borde, no se distingue de un gen que no hace nada.

Es solo el **primer paso**: vivir en colonia. Que los miembros de una colonia se repartan el trabajo queda fuera (ver «Lo que queda para después»).
La idea viene de las notas de Juan Luis recogidas en [IDEAS.md](../IDEAS.md#superorganismos-y-pluricelulares).

## Preguntas

1. Si a los organismos se les da la posibilidad de quedarse unidos a su madre al nacer, **¿la selección natural hace subir esa tendencia?**
2. ¿Hace falta que haya quien ataque?
3. ¿Cuesta algo nacer unido, si no da ninguna ventaja?
4. En el mismo mundo y momento, ¿le va mejor al que nace unido que al que nace suelto?
5. ¿Se llega a lo mismo empezando con todos unidos?
6. **¿Hasta dónde aguanta?** ¿Cómo de grande tiene que ser la ventaja para que compense?

## La base

El [experimento 6](../06-ataque-fotosintesis-defensa/EXPERIMENTO.md): cada organismo reparte 100 unidades entre ataque, fotosíntesis y defensa.
No hay plantas ni cazadores definidos de antemano. Se usa con **combate al azar** (`combate = azar`), tablero de 64 × 32, luz uniforme de 4 y
arranque con 125 organismos. Por qué esta y no otra:

- Con el combate determinista los ataques se apagan solos (la «paz armada», hallazgo 6.2). Con el combate al azar no se apagan: a cada
  organismo se lo comen a los dos o tres días de media (127 muertes por organismo y año, según los informes del 6).
- Es más barata que el cromosoma del experimento 8, y su recambio da más de cien generaciones por año.

## En qué cambia el modelo

El código está en `js/motor/uniones.js`. Todo se enciende con `uniones = si`. Apagado, no se gasta azar y todo da lo mismo número a número.

- **Un gen, `apego`, entre 0 y 1**: la probabilidad de que cada hija de ese organismo nazca **unida** a él. Decide el gen de la madre. Muta sumándole una
  normal de desviación 0,05 y rebota en 0 y en 1.
- **Un testigo, `testigoApego`**, que muta igual y no hace nada. Va en todos los mundos.
- La hija unida nace en una de las 8 casillas vecinas de su madre. La suelta nace donde diga `radioCria`, como siempre.
- **La unión se deshace** al morir uno de los dos, o si uno cambia de casilla.
- **Una colonia** es un grupo de organismos conectados por uniones. Como solo se unen madre e hija, **son parientes por construcción**, y dos
  colonias no se juntan nunca. Al morir una madre, sus hijas quedan en trozos separados.
- Todos empiezan con apego 0: solitarios.

La unión sola no hace nada. Lo que hace va en dos opciones:

- **`defensaUnida` (la ventaja).** Para comerse a un organismo hay que ganarle a él **y a cada uno de los que están unidos directamente a él**. Cada uno
  saca su número entre 0 y su defensa, y cuenta el mayor, no la suma: por muchos que sean, nunca pasa de la defensa del mejor. Si el ataque A es menor que
  todas las defensas, con k unidos se gana con probabilidad A^(k+1) / ((k+2) · producto de las k+1 defensas). Con ataque 4,7 y defensa 33, un 7 %
  suelto y un 0,7 % con un solo unido. Con el ataque y la defensa a los que se llega en los pilotos con colonias (1,6 y 38), el riesgo del unido es el 3 % del de un suelto.
  - **`probDefensaUnida` (q) gradúa la ventaja:** en cada ataque, cada unido defiende con probabilidad q. Con ataque 4,7 y defensa 33, tener un unido deja el riesgo en el
    97 % del de un suelto con q = 0,03, en el 91 % con 0,1, en el 73 % con 0,3 y en el 10 % con 1.
  - **Defender no le cuesta nada al que defiende.** No se pone a prueba si alguien paga por ayudar, que es la característica 2.
- **`anclaUnida`.** Quien está unido a alguien no se mueve, y tampoco paga el salto.

**Nadie reconoce a su colonia**: un organismo puede atacar y comerse a otro de la suya. En ese caso el atacante no cuenta como defensor.

### De dónde sale el coste

No hay ninguna multa por estar unido. Esto es lo que el motor cobra ya, mirado en el código:

| Coste imaginable | ¿Existe? |
|---|---|
| El del interior no tiene casilla libre para criar | Existe, pero le pasa igual a un suelto rodeado de vecinos, y el tablero está lleno al 99 %. Solo es un coste **de estar unido** si las sueltas pueden nacer más lejos |
| Las hijas unidas compiten por el sitio con su madre y sus hermanas | Lo mismo: solo cuenta si las sueltas se alejan |
| Darse sombra | **No existe.** Cada casilla recibe su luz, haya quien haya alrededor |
| No poder moverse | Existe con `anclaUnida`, pero casi nadie se mueve en un tablero lleno: en los pilotos no se nota |

Con las crías siempre al lado (`radioCria = 1`, como en el 6), nacer unida o suelta es nacer en el mismo sitio, y **la unión sale gratis**. Que un gen gratis y
útil suba enseña poco. Por eso hay dos familias de series:

- **`cerca`** (`radioCria = 1`): unidas y sueltas nacen al lado. Aquí está el control neutro.
- **`lejos`** (`radioCria = 3`): las sueltas nacen en cualquiera de las 48 casillas a tres pasos o menos; las unidas, en las 8 de al lado. **Aquí quedarse
  pegado tiene un precio que sale de las reglas, y es la familia que decide.**

## Series

30 años cada una. El orden es el de [lanza.sh](lanza.sh). Si falta tiempo, falta lo último.

| Serie | Radio | Defensa unida | Ancla | Otros | Semillas |
|---|---|---|---|---|---|
| `cerca-neutro` | 1 | no | no | **control neutro**: la unión existe y no hace nada | 12 |
| **`lejos-defensa`** | 3 | sí | sí | **la que decide** | 12 |
| `lejos-ancla` | 3 | no | sí | el coste sin la ventaja | 12 |
| `lejos-sin-ataque` | 3 | sí | sí | nadie ataca; mortalidad al azar de 4,5 · 10⁻⁴ | 12 |
| `cerca-defensa` | 1 | sí | sí | la ventaja casi gratis | 12 |
| `cerca-ancla` | 1 | no | sí | solo no poder moverse | 12 |
| **`lejos-def0.1`, `lejos-def0.03`, `lejos-def0.3`** | 3 | a veces | sí | q = 0,1, 0,03 y 0,3: **la ventaja, graduada** | 6 |
| `cerca-sin-ataque` | 1 | sí | sí | nadie ataca; la misma mortalidad | 6 |
| `lejos-desde1` | 3 | sí | sí | todos empiezan con apego 1 | 6 |
| `lejos-ataque-bajo`, `-alto` | 3 | sí | sí | 0,005 y 0,2 intentos de ataque por ciclo, en vez de 0,05 | 6 |
| `r8-ancla`, `r8-defensa` | 8 | no / sí | sí | las sueltas nacen a 8 pasos o menos | 6 |
| `lejos-sin-ancla` | 3 | sí | no | los unidos pueden moverse, y al hacerlo se sueltan | 6 |

- **12 semillas donde se decide** (preguntas 0 a 4, con `lejos-defensa` y `cerca-defensa`) y **6 en lo demás**. Con 6 semillas los intervalos son más anchos y será más fácil quedarse en «no concluyente»:
  afecta a las preguntas 2b, 5 y 6 y a `r8-ancla`.
- **Sin ataques** nadie muere apenas, y habría una generación por año. Por eso la mortalidad al azar se sube hasta dar el mismo recambio que ponían
  los ataques (unas 125 muertes por organismo y año). Iguala el recambio del mundo **sin** defensa; el de `lejos-defensa` acaba en unas 5. Además, un ataque deja el hueco al lado
  del atacante, lo que ayuda a su próxima hija unida, y la muerte al azar no. Por eso el efecto de la defensa se lee en `lejos-defensa` frente a `lejos-ancla`, que solo se diferencian en eso.
- **El mundo sin la regla** (tercer control) no necesita tanda: con `uniones = no` y estos mismos parámetros, dos años, radios 1 y 3 y
  semillas 1 y 2, el motor da **lo mismo, número a número,** que el de `origin/main` (commit `571a5e5`).
- **Presupuesto:** 132 simulaciones de 30 años en 22 rondas de 6 hilos, porque cada serie espera a la anterior. En los pilotos un año costó entre 6 y 8,6 segundos: entre 66 y 95 minutos.
  El tope es de 120. Pasados 105 no se empieza otra serie, y el informe se rehace tras cada una, así que siempre lo hay.

## Medidas

Cada 36 días: población, genes con su reparto en décimas, muertes por causa y tamaños de las colonias. Las medias son de los años 21 a 30.

- **Exceso:** apego medio menos testigo medio, en el mismo mundo. Descuenta la deriva, el empujón de la mutación (que lleva de 0 a 0,5 a cualquier gen sin
  efecto) y el número de generaciones, que cambia mucho de un mundo a otro.
- **Colonias:** parte de la población en colonias de 2 o más y de 5 o más; tamaño de la colonia en la que vive un organismo cualquiera.
- **Cuánto duran.** Una colonia de 5 o más sigue si alguno de los que estaban en ella vive y está en una de 5 o más, a los 3, 10, 30 y 90 días. Se queda corta: si los miembros se van
  relevando y mueren todos los del principio, cuenta como acabada. Al lado se da la misma cuenta con los descendientes, que se pasa de larga, porque incluye las colonias
  que fundan las hijas nacidas sueltas.
- **Unidos frente a sueltos.** Cada 108 días se marcan los nacidos en dos días y se mira cuántos viven y cuántos descendientes vivos
  tienen (ellos incluidos) a los 3, 10, 30 y 90 días. No entran las hijas de otra ya marcada ni quien muere en el mismo ciclo en que nace. Se comparan **dentro de cada décima del apego
  de la madre**, donde quién nace unido lo decide un sorteo, en el mismo mundo y el mismo día. **Ventaja** es la diferencia de descendientes a los 30 días, en los años 21 a 30.
  La del primer año, cuando los unidos son raros y se decide si se extienden, se da aparte y sin criterio.
  - En `cerca` el sorteo es limpio. En `lejos` no del todo: si la casilla sorteada está ocupada no nace nadie y se vuelve a sortear, así que nacer unida depende también de que haya hueco al
    lado. El revisor calcula un sesgo de 0,01 a 0,02. Además, ahí la ventaja incluye la del sitio en que se nace.
  - **No se puede comparar la ventaja de unas series con la de otras:** 30 días son unas diez generaciones sin defensa y menos de media con ella.

## Revisión independiente, antes de la tanda

El 2026-12-26, con los pilotos vistos y **antes de que corriera la tanda**, un revisor independiente (otro agente) leyó la ficha, las herramientas y el motor. Dio por bueno el mecanismo.
**Los criterios de abajo son los corregidos**; los primeros están en el commit `fddf661`. Lo que cambió:

- **Pregunta 2.** Podía salir «sí, hace falta quien ataque» aunque no evolucionara nada. Ahora solo se contesta si la 1 (o la 1b) ha dado sí.
- **Pregunta 6, nueva.** No había ninguna serie en la que la ventaja pudiera fallar, y el sí de la 1 estaba casi cantado. Se añaden `probDefensaUnida` y tres series.
- **Pregunta 1b.** Se compara con `cerca-ancla`, que solo se diferencia en la defensa, y no con `cerca-neutro`, que se diferencia en dos cosas.
- **Pregunta 3.** Mide nacer al lado y no poder moverse, no «estar unido» a secas.
- **Duración de las colonias.** La cuenta seguía a los descendientes, también a los nacidos sueltos, y daba por vivas colonias acabadas.
- **Semillas y tiempo.** Las rondas estaban mal contadas. Con el tope se podía perder el informe.
- **Se quita** la comparación entre la defensa de los unidos y la de los sueltos: los unidos son más viejos, y no sirve para saber si alguien se aprovecha.

## Criterios, fijados antes de la tanda

Las cuentas están en `herramientas/colonias-analisis.mjs`, comiteado a la vez que esta ficha. Los intervalos son del 95 % entre semillas (t de Student;
Welch para las diferencias).

**Cuándo hay datos.** Una semilla vale si llega viva al final y el gen ha tenido 50 generaciones o más. Hacen falta dos tercios de las semillas previstas, y
nunca menos de 5. Si no, la respuesta es «sin contestar», que no es un no.

**0. El control neutro** tiene que dar un exceso con su intervalo dentro de ±0,10. Si no, el testigo no sirve de vara de medir, y las preguntas 1 y 2 se quedan sin contestar.

**1. Evoluciona**, en `lejos-defensa`, si se cumplen las tres:
- el exceso medio es de 0,15 o más, y su intervalo queda por encima de 0;
- es 0,15 mayor que el de `lejos-ancla`, con el intervalo de la diferencia por encima de 0;
- el intervalo del apego queda por encima de 0,5, que es a donde tiende, sin pasar, un gen sin efecto que empieza en 0.

**No evoluciona** si el intervalo del exceso, o el de la diferencia, queda entero por debajo de 0,15, o el del apego por debajo de 0,5. **Cualquier otra cosa es «no concluyente».**
Subir por selección es cumplir las tres. Subir igual que en el control es quedarse con un exceso cercano a 0 aunque el apego haya subido de 0 a 0,5.
La misma cuenta con `cerca-defensa` frente a `cerca-ancla` (1b) dice qué pasa cuando sale gratis.

**2. Hace falta quien ataque** si en `lejos-sin-ataque` el intervalo del exceso queda por debajo de 0,15 y `lejos-defensa` lo supera en 0,15, con el intervalo por encima de 0.
Solo se contesta si la 1 ha dado sí; si no, la pregunta no procede. Lo mismo con las series `cerca` (2b).

**3. Nacer unido cuesta** (nacer al lado y no poder moverse) si, sin defensa, el exceso es de −0,05 o menos y su intervalo queda por debajo de 0. No cuesta si el intervalo queda por encima
de −0,05. Se mira en `cerca-ancla`, `lejos-ancla` y `r8-ancla`.

**4. Nacer unido da ventaja** si son 0,10 descendientes más a los 30 días, con el intervalo por encima de 0. En `cerca-neutro` el intervalo tiene que quedar dentro de ±0,10: es la prueba
de que la medida no inventa ventajas.

**5. Se llega a lo mismo** desde los dos extremos si la diferencia de apego entre `lejos-desde1` y `lejos-defensa` queda dentro de ±0,10.

**6. Hasta dónde aguanta.** A cada q (0,03, 0,1, 0,3 y 1) se le aplican las tres condiciones de la 1, frente a `lejos-ancla`, que hace de q = 0. El umbral está entre la mayor q que da no y la menor
que da sí. Si ninguna da no, el umbral no se ha encontrado, y se dirá así. Una q que dé no puede subir algo el apego: por eso se da también su diferencia con `lejos-ancla`.

**7.** `lejos-ataque-bajo`, `-alto`, `lejos-sin-ancla` y `r8-defensa` son exploratorias: se dan sus cifras, sin veredicto.

## Pilotos

Semilla 101, de 6 a 10 años, una por caso. Las dos últimas filas, añadidas tras la revisión, son medias aproximadas de los años 5 a 8; las demás, el último día. No cuentan como resultado, pero las predicciones están escritas **después** de verlos:

| Piloto | Apego al acabar | Testigo | Muertes por ataque, por organismo y año |
|---|---|---|---|
| neutro, radio 1 | 0,52 | 0,54 | 128 |
| ancla, radio 1 | 0,49 | 0,55 | 125 |
| defensa, radio 1 | 0,88 | 0,26 | 4 |
| sin ataque, radio 1 | 0,43 | 0,51 | 0 |
| ancla, radio 3 | 0,35 | 0,47 | 134 |
| **defensa, radio 3** | **0,88** | 0,28 | 4 |
| sin ataque, radio 3 | 0,36 | 0,61 | 0 |
| defensa, radio 3, ataque 0,005 | 0,82 | 0,29 | 2 |
| defensa, radio 3, ataque 0,2 | 0,90 | 0,25 | 9 |
| defensa, radio 3, desde apego 1 | 0,89 | 0,72 | 4 |
| defensa a veces, q = 0,03, radio 3 | 0,53 | 0,53 | 117 |
| defensa a veces, q = 0,1, radio 3 | 0,71 | 0,45 | 111 |

La decisión de poner la familia `lejos` como la que decide se tomó con estos pilotos: con radio 1 no se veía ningún coste.

## Predicciones

1. Evoluciona, en las dos familias: apego entre 0,85 y 0,92 con defensa. No llega a 1 porque la mutación lo empuja hacia abajo.
2. Hace falta quien ataque: sin ataques, el exceso es negativo con radio 3 (entre −0,10 y −0,25) y casi cero con radio 1.
3. Nacer unido no cuesta con radio 1 y sí con radio 3 (exceso entre −0,05 y −0,15). Con radio 8, algo más.
4. Con defensa, el que nace unido deja a los 30 días unos 0,6 descendientes más. Sin defensa y con radio 3, algo menos que el suelto.
5. Se llega a lo mismo desde los dos extremos.
6. **Las colonias casi acaban con los ataques** (de unas 125 muertes por organismo y año a menos de 10), y aun así el apego no baja, porque al que nace
   suelto se lo comen. Entre el 65 % y el 80 % de los organismos vive en colonias de 5 o más. Las mayores no pasan de unas decenas: se parten cuando muere alguien del medio.
7. **El umbral de la ventaja está entre q = 0,03 y q = 0,1:** con 0,03 no, con 0,1 y 0,3 sí. Basta, pues, con que tener un unido quite cerca de un 10 % del riesgo. Lo escribí por cálculo antes
   de los dos pilotos de ventaja débil: en `lejos-ancla` nacer unido cuesta alrededor de un 1,5 % por generación, y cada unido ahorra más o menos 0,9 · q del riesgo de ser comido, así que se
   compensan hacia q = 0,02. Los dos pilotos salieron como el cálculo. Con 0,1 y 0,3 el apego se queda por debajo del de `lejos-defensa`, y los ataques apenas bajan con 0,1.

**Qué me haría concluir que no evoluciona:** que en `lejos-defensa` el apego se quedara al nivel de su testigo, o no pasara de 0,5, con los datos suficientes. **Un sí tiene un alcance corto:** la
defensa compartida está puesta en las reglas. Lo que se pone a prueba es si basta para que la unión se extienda desde cero y pagando su precio, no que la ventaja aparezca sola.

## Límites conocidos de antemano

- La ventaja la hemos diseñado nosotros. Con q = 1 es muy grande, y en los mundos sin defensa los ataques son el 99 % de las muertes: un sí en la 1 dice poco por sí solo. Lo informativo es la 6.
- Nadie paga por defender, así que esto no es una prueba de cooperación.
- Los mundos con colonias tienen unas 5 generaciones por año, y los demás más de 100. Por eso el testigo de `lejos-defensa` va atrasado hacia su 0,5 y el exceso sale algo mayor
  de lo que sería a la larga. De ahí la tercera condición del criterio 1, que no depende del testigo.
- La ventaja del criterio 4 es la del que nace. La madre también gana una defensora, y eso no se mide aparte.

## Resultados

La tanda corrió entera el 2026-12-28: 132 simulaciones de 30 años en 105 minutos con 6 hilos. No se extinguió ninguna y las 132 valen. Este apartado aplica los criterios de arriba sin cambiarlos.
Las cuentas añadidas tras la revisión de las conclusiones (el apego sin restar el testigo, el q en que el exceso se hace 0, los ataques y los que paran los unidos, y los descendientes sin contar al propio organismo) son posteriores y no deciden nada: están en el
apartado 4 de [posterior.txt](resultados/posterior.txt).
La salida literal está en [resultados/informe.txt](resultados/informe.txt), y las cifras de cada semilla, en [semillas.csv](resultados/semillas.csv). Entre paréntesis, el
intervalo del 95 %. Las medias son de los años 21 a 30.

| Pregunta | Veredicto | Cifras | Semillas |
|---|---|---|---|
| 0. ¿Vale el testigo como vara de medir? | **Sí** | exceso del control neutro 0,006 (−0,009 a 0,021) | 12 |
| 1. ¿Evoluciona el quedarse pegado? | **Sí** | apego 0,893 (0,891 a 0,896); exceso 0,515 (0,468 a 0,562); 0,590 más que en `lejos-ancla` (0,539 a 0,641) | 12 y 12 |
| 1b. ¿Y con las crías siempre al lado? | **Sí** | apego 0,893 (0,890 a 0,895); exceso 0,483 (0,446 a 0,519); 0,479 más que en `cerca-ancla` (0,439 a 0,518) | 12 y 12 |
| 2. ¿Hace falta quien ataque? | **Sí** | sin ataques, exceso −0,136 (−0,154 a −0,119) | 12 y 12 |
| 2b. ¿Y con las crías siempre al lado? | **Sí** | sin ataques, exceso −0,043 (−0,064 a −0,022) | 6 y 12 |
| 3. ¿Cuesta nacer unido, si no da defensa? | Radio 1: **no**. Radio 3: **sí**. Radio 8: **no; al revés** | excesos 0,004 (−0,015 a 0,023), −0,075 (−0,101 a −0,050) y 0,111 (0,088 a 0,135) | 12, 12 y 6 |
| 4. ¿Le va mejor al que nace unido? | **Sí** con defensa. **No** sin ella ni sin ataques | vivos de más a los 30 días, contando al propio organismo: 0,626 (0,594 a 0,658) en `lejos-defensa`, 0,632 (0,607 a 0,657) en `cerca-defensa` | 12 |
| 5. ¿Se llega a lo mismo desde los dos extremos? | **Sí** | apego 0,897 empezando en 1 y 0,893 empezando en 0; diferencia 0,004 (−0,0004 a 0,008) | 6 y 12 |
| 6. ¿Hasta dónde aguanta? | **El umbral está entre q = 0,03 (no) y q = 0,1 (sí)** | abajo | 6 en cada q intermedia |

### 1 y 2. Evoluciona, y hace falta quien ataque

![El apego con los años](imagenes/apego.svg)

El apego sube casi del todo en los cinco primeros años y se queda en 0,89. Un gen sin efecto que empieza en 0 tiende a 0,5 y, en promedio, no pasa de ahí (en una semilla suelta, sí: 0,546 en `cerca-neutro`): el testigo de `lejos-ancla` está en 0,503.
Sin defensa, el apego se queda en 0,427; sin ataques, en 0,355.

- **Que sin ataques no evolucione es así por construcción:** la defensa solo actúa cuando alguien ataca, y en esas series no llega a usarse nunca. Si la pregunta 1 daba sí, la 2 no podía dar otra cosa.
- **Cuánto pone la defensa.** El testigo descuenta la deriva y el empujón de la mutación, pero no los bordes ni el sitio en que se nace; eso lo descuenta la comparación con `lejos-ancla`. Los 0,590 de la tabla llevan dentro el retraso del testigo,
  que en `lejos-defensa` está 0,124 más abajo (0,074 a 0,175) porque hay muchas menos generaciones. Con el apego solo, la diferencia es 0,466 (0,459 a 0,473): de los 0,893, unos 0,43 salen sin defensa y 0,47 los pone la defensa.

![Exceso de apego en los controles](imagenes/controles.svg)

### 6. Hasta dónde aguanta

![Exceso según cuántas veces defiende cada unido](imagenes/umbral.svg)

| Cada unido defiende | Apego | Exceso | Más que sin defensa (`lejos-ancla`) | ¿Evoluciona? | Semillas |
|---|---|---|---|---|---|
| nunca | 0,427 (0,421 a 0,434) | −0,075 (−0,101 a −0,050) | — | — | 12 |
| el 3 % de las veces | 0,525 (0,508 a 0,542) | 0,015 (−0,019 a 0,050) | 0,091 (0,052 a 0,129) | **No** | 6 |
| el 10 % | 0,684 (0,677 a 0,691) | 0,172 (0,150 a 0,194) | 0,247 (0,217 a 0,278) | **Sí** | 6 |
| el 30 % | 0,821 (0,818 a 0,824) | 0,317 (0,272 a 0,362) | 0,392 (0,345 a 0,440) | **Sí** | 6 |
| siempre | 0,893 (0,891 a 0,896) | 0,515 (0,468 a 0,562) | 0,590 (0,539 a 0,641) | **Sí** | 12 |

- **Es una subida gradual, no un escalón.** Lo que hay entre el 3 % y el 10 % es el corte de 0,15 que elegimos. El exceso pasa de negativo a positivo hacia q = 0,025, si se interpola.
- Con el 10 % de las veces, cada unido quita alrededor de un 9 % del riesgo de ser comido (cuenta hecha con la fórmula de arriba). En toda la población, los unidos paran el 5,4 % de los ataques que habrían ganado. El criterio se cumple por poco: el
  exceso es 0,172 y se pedía 0,15. Que esa defensa empuja el gen hacia arriba sí es claro: el apego queda 0,257 por encima del de `lejos-ancla` (0,248 a 0,265), que tiene los mismos bordes.
- **Que con el 3 % el criterio dé no, no significa que no haga nada:** el apego queda 0,098 por encima del de `lejos-ancla` (0,080 a 0,115). Compensa el coste de nacer unido, y poco más.

### 3. El coste

- Con las hijas sueltas a 3 casillas o menos, el apego queda por debajo de su testigo en las 12 semillas de `lejos-ancla`. Es un coste pequeño.
- **Esto vale con ataques. Sin ellos el exceso es menor,** aunque tampoco haya defensa: 0,061 menos con radio 3 (0,032 a 0,090) y 0,047 menos con radio 1 (0,022 a 0,072). Así que nacer unido al lado no cuesta nada en `cerca-ancla`, y algo sí en
  `cerca-sin-ataque` (−0,043; por debajo de 0 en las 6 semillas). Una causa posible, sin comprobar: el que ataca deja un hueco a su lado, que ayuda a su próxima hija unida; la muerte al azar, no.
- **Con 8 casillas esperaba más coste, y salió lo contrario:** el apego sube a 0,602 (0,587 a 0,616) sin dar ninguna ventaja, en las 6 semillas. No llega al 0,15 que se pide para decir que evoluciona. La causa principal
  son los bordes del tablero (ver «Ampliación»).

### 4. Unidos y sueltos

Nacidos el mismo día en el mismo mundo, de madres con el mismo apego (por décimas):

| Serie | Viven a los 30 días: unidos y sueltos | Vivos a los 30 días, contando al propio organismo y a sus descendientes: unidos y sueltos | Diferencia |
|---|---|---|---|
| `lejos-defensa` | 55 % y 7 % | 0,783 y 0,157 | 0,626 (0,594 a 0,658) |
| `cerca-defensa` | 54 % y 8 % | 0,779 y 0,147 | 0,632 (0,607 a 0,657) |
| `lejos-ancla` | menos del 0,1 % de unos y otros | 0,683 y 0,685 | −0,001 (−0,035 a 0,032) |
| `lejos-sin-ataque` | menos del 0,1 % de unos y otros | 0,865 y 0,876 | −0,011 (−0,040 a 0,018) |
| `cerca-neutro` | menos del 0,1 % de unos y otros | 0,673 y 0,673 | 0,000 (−0,014 a 0,014) |

**La mayor parte de esa diferencia es seguir vivo.** Sin contar al propio organismo, el unido deja 0,151 descendientes más en `lejos-defensa` (0,133 a 0,170) y 0,172 en `cerca-defensa` (0,154 a 0,190). A los 90 días, 0,309 en `lejos-defensa` (0,292 a 0,325).

La medida no ve el coste de `lejos-ancla`, aunque el gen sí lo nota. Es demasiado pequeño para ella: el que calculé antes de la tanda era de un 1,5 % por generación.

### Cómo son las colonias

Sin criterio. La primera tabla son las medidas que la ficha pedía dar; la segunda, la de los ataques, es una cuenta posterior.

| | `lejos-defensa` (12) | `lejos-def0.3` (6) | `lejos-def0.1` (6) | `lejos-ancla` (12) |
|---|---|---|---|---|
| Viven en colonias de 5 o más | 72 % | 22 % | 9 % | 3 % |
| Tamaño de la colonia en la que vive un organismo cualquiera | 7,9 | 3,2 | 2,3 | 1,7 |
| La mayor de los diez últimos años (de los 30 años) | 46 (61) | 24 (25) | 17 (19) | 17 (17) |
| De las de 5 o más, siguen a los 90 días con algún miembro original | 70 % | menos del 0,1 % | ninguna | ninguna |
| Comidos por organismo y año | 3,75 | 77 | 108 | 118 |

**Las muertes por ataque casi desaparecen, pero se ataca igual.** Por organismo y año:

| | `lejos-ancla` | `lejos-defensa` |
|---|---|---|
| Ataques a un vecino | 1 725 | 1 738 |
| Ganarían a la presa sola | 118 | 31,8 |
| De esos, los paran los unidos | 0 | 28,1 |
| Comidos | 118 | 3,75 |
| Gen de ataque y gen de defensa | 4,45 y 33,4 | 1,49 y 41,2 |

De las 114 muertes de menos, 86 son de ataques que ya no ganan ni a la presa sola, porque los genes son otros, y 28 de los que paran los unidos. Esa diferencia en los genes puede ser a su vez efecto de las colonias; no se ha separado.

Aun así el apego no baja: al que nace suelto se lo comen. Con el recambio baja también el número de generaciones: 168 en 25 años, frente a 3 030 en `lejos-ancla`.

### 7. Exploratorio, sin veredicto

Con defensa, el exceso sale parecido con diez veces menos ataques (0,542; ahí el apego es algo menor, 0,872, y el testigo va más atrasado), con cuatro veces más (0,509), si los unidos pueden moverse (0,459) y si las sueltas nacen a 8 casillas o menos (0,515).
Son 6 semillas en cada caso. Con más ataques las colonias son mayores (10,5 organismos en vez de 7,9), y con menos, menores (4,9).

### Las predicciones

- **Acertadas:** la 1 (0,893 en las dos familias); la 2 (−0,136 con radio 3; con radio 1, −0,043, pequeño pero por debajo de 0); la 5; la 7 (el umbral entre 0,03 y 0,1, el apego de 0,1 y 0,3 por debajo del de `lejos-defensa`, y los
  ataques casi iguales con 0,1); y de la 6, las muertes por ataque, la parte que vive en colonias de 5 o más y el tamaño de las mayores.
- **Fallada:** la 3 con radio 8, que salió al revés. Con radio 1 y 3 se cumplió.
- **A medias:** la 4. Con defensa, 0,63 de más, contando al propio organismo (predije unos 0,6). Sin defensa y con radio 3 no se ve que el unido deje menos.
- **Sin comprobar:** que las colonias se partan cuando muere alguien del medio. No se midió.

## Análisis posterior: pensado después de ver los datos

**Nada de este apartado decide un criterio**, ni tampoco las cuentas que pidió la revisión de las conclusiones y que se citan más arriba. Sale de `herramientas/colonias-posterior.mjs` ([posterior.txt](resultados/posterior.txt)).

**Semilla a semilla.** No hay medias que escondan dos comportamientos distintos: con defensa siempre, o con el 30 % de las veces, el exceso pasa de 0,15 en todas las semillas (12 de 12 en `lejos-defensa`, de 0,36 a 0,62). Con el 10 %
de las veces es positivo en las 6 y pasa de 0,15 en 5. Con el 3 %, va de −0,03 a 0,06.

**El tamaño de las colonias sube pronto y luego baja un poco.** En `lejos-defensa`, la colonia en la que vive un organismo cualquiera tiene 8,4 miembros en el segundo año y 7,9 en los diez últimos. En el mismo mundo, los años 2 y 3
menos los diez últimos dan 0,47 (0,28 a 0,67; 12 semillas). Si los unidos defienden solo a veces (del 3 al 30 %), no se ve esa bajada.

**¿Por qué sube el apego con radio 8 sin dar ventaja? Quizá por los bordes.** (Escrito antes de la ampliación, que lo ha puesto a prueba.) El tablero no tiene nada más allá de los polos. La casilla de una hija suelta se sortea en un cuadrado; si cae fuera, ese intento se pierde y
la madre tiene que volver a probar. A una hija unida, que nace al lado, le pasa menos.

| | Radio 1 | Radio 3 | Radio 8 |
|---|---|---|---|
| Sorteos de una hija suelta que caen fuera (de una unida, el 2,3 %) | 2,3 % | 5,5 % | 13,3 % |
| Intentos dentro del tablero de una unida, por cada uno de una suelta | 1 | 1,03 | 1,13 |
| Hijas nacidas unidas, entre las que tocarían por el apego de la madre (sin defensa) | 0,999 (0,996 a 1,001) | 1,023 (1,021 a 1,026) | 1,043 (1,037 a 1,050) |
| Lo mismo, si solo contaran los bordes | 1 | 1,014 | 1,036 |

- Con radio 8, los bordes explican la mayor parte del exceso de nacimientos unidos. Con radio 3, algo más de la mitad.
- El último día, el exceso de apego es mayor cerca de los polos (filas 0 a 3) que en el centro (filas 8 a 15): 0,069 más en `r8-ancla` (0,038 a 0,101; 6 semillas) y 0,055 más en `lejos-ancla` (0,017 a 0,094; 12). Con radio 1 no
  se ve diferencia. Pero en el centro de `r8-ancla` el apego también queda por encima del testigo (0,112; 0,039 a 0,185), donde ningún sorteo cae fuera. Puede ser que llegue de los polos, porque las hijas nacen lejos, o que haya otra causa.
- **Hay otras dos explicaciones posibles.** Una, el hueco que deja el ataque (ver «3. El coste»). Otra, que los polos sean un refugio, con menos vecinos que ataquen, del que la hija suelta se aleja y la unida no. En contra de esta: en `r8-ancla`, la que ya
  ha nacido unida no deja más a los 30 días (−0,014; −0,055 a 0,026). La ventaja parece estar en nacer más veces.
- **Es una hipótesis.** Se comprueba con las mismas casillas en otra forma, sin cambiar nada más: con 16 filas la ventaja de la unida sería de 1,30, y con 64, de 1,06. Si son los bordes, el apego tiene que subir más con 16 y menos con 64. Es lo que salió
  en una prueba corta del revisor, de 2 semillas por tablero. La ampliación, con 6, confirma que son los bordes, no cómo actúan.
- **Toca también a la pregunta 6, y sobre todo al 10 %.** En `lejos-def0.1`, el último día, el exceso es de 0,199 junto a los polos (0,135 a 0,263) y de 0,120 en el centro (0,072 a 0,168): 0,079 de diferencia (0,020 a 0,138; 6 semillas). En un tablero con
  menos borde podría no llegar al 0,15. Una prueba corta del revisor (16 × 128, 3 semillas, años 4 a 8) dio 0,145, frente a 0,203 en la tanda en esos mismos años; con tan pocas semillas no es concluyente. La comparación con `lejos-ancla` tiene los mismos bordes en las dos series, así que el sí de la 1 no depende de esto.

## Ampliación: ¿son los bordes?

**Escrita el 2026-12-28, antes de simularla pero después de ver la tanda.** No cambia ningún veredicto de los de arriba. Sirve para saber cómo hay que leer el +0,111 de `r8-ancla`.

**Qué se simula** (`bordes.sh`): `r8-ancla` con las mismas 2 048 casillas en otra forma, 128 × 16 y 32 × 64. Son 6 semillas por tablero (21 a 26, sin usar) y 30 años, y se mira el exceso de los años 21 a 30, como en la tanda. Con
16 filas hay el doble de borde que en la tanda, y con 64, la mitad.

**Qué espero.** Más exceso cuanto más borde: hacia 0,25 con 16 filas y cerca de 0 con 64. No es una predicción a ciegas. El revisor de las conclusiones hizo antes una **prueba corta** (8 años, media de los años 4 a 8, 2 semillas por
tablero) y le salió 0,249 con 16 filas y 0,000 con 64; la tanda, en esos años, da 0,102 con 32 filas (6 semillas).

**Cómo se leerá** (`herramientas/colonias-bordes.mjs`; intervalos del 95 %, los tableros comparados como muestras independientes):

- **a.** El exceso de 128 × 16 es mayor que el de 32 × 64: el intervalo de la diferencia queda entero por encima de 0.
- **b.** El de 32 × 64 es menor que el de 64 × 32, también con el intervalo entero por encima de 0, y su media es la mitad o menos.
- **Los bordes son la causa principal** si se cumplen a y b. **Influyen**, sin que se vea que sean la principal, si solo se cumple a. **No son los bordes** si el intervalo de la diferencia de a cabe entre −0,05 y 0,05. Si queda entero
  por debajo de 0, es al revés de lo previsto. Con cualquier otro resultado, no concluyente.
- **Si se cumplen dos a la vez, manda la primera de esta lista:** causa principal, influyen, no son los bordes, al revés. Así, una diferencia pequeña pero segura, por ejemplo de 0,01 a 0,04, se lee como «influyen»; con el signo contrario, como «no son los
  bordes».
- **Si falta alguna de las 6 semillas de un tablero, o se extingue, no hay respuesta:** sin datos bastantes.

**Lo que no dirá:** si los bordes actúan por los intentos de cría que se pierden fuera o porque junto a los polos hay menos vecinos que ataquen. Tampoco dónde queda el umbral de la pregunta 6 en un tablero con menos borde.

**Estado:** simulada el 2026-12-28, después de escribir lo anterior (commits `473c3c4` y `72e7126`).

### Resultado de la ampliación

**Los bordes son la causa principal**, según el criterio de arriba, aplicado tal cual. Se cumplen a y b. Las 12 simulaciones acabaron sus 30 años y no se extinguió ninguna ([bordes.txt](resultados/bordes.txt)).

| Tablero | Borde | Apego | Exceso | Semillas |
|---|---|---|---|---|
| 128 × 16 | el doble | 0,718 (0,712 a 0,724) | 0,223 (0,200 a 0,245) | 6 (21 a 26) |
| 64 × 32, el de la tanda | — | 0,602 (0,587 a 0,616) | 0,111 (0,088 a 0,135) | 6 (1 a 6) |
| 32 × 64 | la mitad | 0,499 (0,478 a 0,521) | 0,000 (−0,045 a 0,045) | 6 (21 a 26) |

- **a.** 128 × 16 menos 32 × 64: 0,223 (0,176 a 0,269). **Sí.**
- **b.** 64 × 32 menos 32 × 64: 0,111 (0,064 a 0,158), y el exceso de 32 × 64 es menos de la mitad del de 64 × 32. **Sí.**
- **Las semillas de 64 × 32 son otras,** las de la tanda. Estaba previsto: los tableros se comparan como muestras independientes, no por parejas. Pero ese 0,111 ya se conocía al fijar el criterio, así que b se apoya en un dato visto. En a, los dos tableros son nuevos.
- **El veredicto de la pregunta 3 con radio 8 no cambia.** Tampoco se cumple con menos borde lo que yo esperaba, un coste algo mayor que con radio 3: con 32 × 64 el exceso no baja de 0 de forma clara. Ese tablero también tiene bordes; sin ninguno no se ha probado.
- **Un aviso para el criterio principal:** con 16 filas, el exceso pasa de 0,15 sin que los unidos se defiendan. Solo con el testigo habría parecido un sí. Por eso hace falta comparar con el mismo tablero sin defensa, como se hizo con `lejos-ancla`.

**Hasta dónde llega.** Son las mismas 2 048 casillas en tres formas, con un solo radio (8), una sola condición (sin defensa y con ancla), 30 años y 6 semillas por forma. Con radio 3, que es el de las series que deciden, no se ha cambiado la forma del tablero.

**Por qué ayudan los bordes: hipótesis.** Lo que sigue es posterior y no decide nada ([bordes-posterior.txt](resultados/bordes-posterior.txt)). La explicación de los intentos perdidos da cuenta de la mayor parte en las tres formas: nacen más hijas unidas de las que tocarían por el apego de la madre, y tanto más cuanto más borde.

| | 128 × 16 | 64 × 32 | 32 × 64 |
|---|---|---|---|
| Sorteos de una hija suelta que caen fuera | 26,6 % | 13,3 % | 6,6 % |
| Hijas nacidas unidas, entre las que tocarían | 1,059 (1,057 a 1,061) | 1,043 (1,037 a 1,050) | 1,031 (1,024 a 1,038) |
| Lo mismo, si solo contaran los intentos perdidos | 1,058 | 1,036 | 1,021 |

Con 32 y 64 filas nacen algunas más de las que da esa cuenta, así que puede haber algo más. Que los polos sean además un refugio, con menos vecinos que ataquen, no se ha separado.

## Hallazgos

Sin revisar por Juan Luis. Todo vale para 64 × 32 casillas, salvo donde se dice otra forma, 30 años y un solo tamaño de mutación del apego (0,05).

- **25.1. Si los unidos se defienden unos a otros, quedarse pegado a la madre evoluciona desde cero:** el apego sube de 0 a 0,893 (0,891 a 0,896) en las 12 semillas, y se llega a lo mismo empezando en 1 (6 semillas). Sin esa defensa, y con las hijas sueltas a 3 casillas o menos, se queda
  en 0,427 (12 semillas), por debajo de un gen que no hace nada (0,503). Si las hijas sueltas nacen siempre al lado, sale igual (0,893; 12 semillas).
- **25.2. Cuanto más defienden los unidos, más sube el apego, sin un salto.** Con el 10 % de las veces ya se cumple el criterio fijado, por poco (0,172 por encima del gen que no hace nada; se pedía 0,15); con el 3 %, no: compensa el
  coste de nacer unido y poco más (6 semillas en cada caso). Con el 10 %, cada unido quita alrededor de un 9 % del riesgo de ser comido. En un tablero con menos borde, el 10 % podría no llegar.
- **25.3. Como era de esperar, porque la ventaja solo existe si alguien ataca, sin ataques no evoluciona:** el apego queda por debajo de su testigo (−0,136 si las sueltas nacen a 3 casillas o menos, 12 semillas; −0,043 si nacen al lado, 6).
- **25.4. Si los unidos se defienden y hay ataques, al que nace unido le va mucho mejor:** a los 30 días vive el 55 %, frente al 7 % de los que nacen sueltos. Contándolo a él, quedan 0,63 vivos más (0,59 a 0,66), de los que 0,15 son
  descendientes (12 semillas).
- **25.5. Con colonias, las muertes por ataque casi desaparecen:** de 118 comidos por organismo y año en los mundos sin esa defensa a 3,75 en los que la tienen. Se ataca igual, pero casi nunca sale bien: en parte porque los unidos paran el
  ataque y en parte porque los genes acaban siendo otros (el de ataque, 1,49 en vez de 4,45; el de defensa, 41 en vez de 33). El 72 % vive en colonias de 5 o más; la mayor de los diez últimos años tiene 46, y la mayor de los 30 años, 61 (12 semillas).
- **25.6. Nacer unido, sin defensa pero con ataques, no cuesta nada si las sueltas nacen al lado y cuesta poco si nacen a 3 casillas o menos (−0,075; 12 semillas en cada caso). Si nacen a 8 o menos, al revés de lo previsto, el apego sube algo (+0,111; 6 semillas), y la causa principal son los bordes del tablero.**
  Con las mismas casillas y el doble de borde (128 × 16) sube +0,223; con la mitad (32 × 64) no se distingue de un gen que no hace nada (0,000; −0,045 a 0,045; 6 semillas en cada forma). El criterio se fijó antes de simularlo, pero después de ver el 0,111 y una prueba corta con el mismo resultado. Cómo ayudan los bordes es una
  hipótesis: los intentos de poner una hija suelta más allá de un polo se pierden, y a las unidas les pasa menos. Sin ataques, el apego queda algo más bajo que con ellos, también con las sueltas al lado (25.3), y no se sabe por qué.

## Límites de los resultados

- **La defensa compartida está puesta en las reglas, y defender es gratis.** No se ha visto aparecer la cooperación, sino extenderse la unión cuando unirse protege.
- **Es vivir en colonia, no ser pluricelular.** No hay reparto del trabajo, ni diferencias entre el borde y el interior, ni colonias que se reproduzcan como tales.
- **Un solo tablero, pequeño** (64 × 32), y con bordes, que pesan mucho cuando las hijas nacen a 8 casillas o menos (ver «Ampliación»). Con radio 3 no se ha probado otra forma, y no se ha repetido en un tablero mayor.
- **Un solo tamaño de mutación** del apego (0,05). El umbral puede depender de él.
- **Pocas semillas en el umbral:** 6 por cada q intermedia, y solo tres valores. El encargo pedía 8 en toda serie que decida. No se amplía, porque no puede cambiar el veredicto en la práctica: para que el 10 % bajara de 0,15, las dos semillas nuevas tendrían que
  dar 0,084 de media, y la menor de las seis da 0,129. También `r8-ancla` tiene solo 6 en cada forma del tablero.
- **El sí del 10 % es por poco y en un tablero con mucho borde.** Con menos borde podría no llegar.
- **Una sola base:** el experimento 6 con combate al azar, donde a cada organismo se lo comen a los pocos días. Con menos ataques (`lejos-ataque-bajo`) sale lo mismo, pero con toda la defensa.
- El testigo de `lejos-defensa` (0,379) no ha llegado a su 0,5, porque hay pocas generaciones. Por eso su exceso sale algo mayor de lo que sería a la larga; el apego, 0,893, no depende de eso.
- Que estén unidos parientes no se ha medido: es así por construcción.

## Antecedentes

Buscados el 2026-12-26. He leído las fichas y los resúmenes, no los artículos.

- **Un depredador basta para que aparezcan grupos.** Boraas, Seale y Boxhorn (1998), «Phagotrophy by a flagellate selects for colonial prey: a possible origin of multicellularity», *Evolutionary Ecology*
  12, 153-164 ([ficha](https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_miscellaneous_16518616)). Un alga que llevaba miles de generaciones viviendo suelta (*Chlorella*) formó grupos en menos de 100 generaciones al añadir un
  flagelado que se la come. **Predice** que aquí el apego suba cuando hay ataques y no cuando no los hay. Diferencia: allí el que ataca es otra especie y no cabe el grupo en su boca; aquí
  atacan los propios organismos, y el grupo se defiende.
- **Grupos hechos de madres e hijas que no se separan.** Ratcliff, Denison, Borrello y Travisano (2012), «Experimental evolution of multicellularity», *PNAS* 109, 1595-1600
  ([doi](https://doi.org/10.1073/pnas.1115323109)). Levaduras seleccionadas por hundirse deprisa: en 60 pases, las diez poblaciones formaron grupos «copo de nieve», por divisiones sucesivas y no por
  juntarse células sueltas. **Predice** que la unión entre madre e hija basta para formar colonias si ser grande tiene premio, sea cual sea. Aquí el premio no crece con el tamaño de la colonia, solo con tener a alguien unido.

Añadidos el 2026-12-28, con los resultados ya vistos. Los tres primeros los leyó otro agente (enteros, salvo algún apartado final), no yo.

- **Herron y otros (2019)**, «De novo origins of multicellularity in response to predation», *Scientific Reports* 9, 2328 ([texto](https://europepmc.org/article/PMC/PMC6382799)). Un alga con un depredador unas 750 generaciones: aparecen formas pluricelulares en 2 de 5 poblaciones, y en
  0 de 3 sin él. Allí hizo falta un depredador; aquí es así por construcción, porque la ventaja solo existe si alguien ataca. No coincide en lo que pesa el azar: aquí las semillas de una misma serie salen todas parecidas. Allí la capacidad de agruparse tenía que aparecer; aquí el gen ya está.
- **Moreno y Ofria (2022)**, «Exploring evolved multicellular life histories in an open-ended digital evolution system», *Frontiers in Ecology and Evolution* 10, 750837 ([texto](https://www.frontiersin.org/articles/10.3389/fevo.2022.750837/pdf)). En su simulador, las células reparten más con sus parientes y crían menos dentro del grupo **también cuando
  agruparse no da ninguna ventaja**. Aquí, sin defensa, el apego no sube con radio 1 ni 3; con radio 8 sube algo.
- **Olson y otros (2015)**, «Exploring the evolution of a trade-off between vigilance and foraging in group-living organisms», *Royal Society Open Science* 2, 150135 ([doi](https://doi.org/10.1098/rsos.150135); leído en la prepublicación). La vigilancia compartida basta para agruparse si es gratis; con un coste pequeño, solo si son
  parientes y crían una sola vez al final de la vida. Aquí son parientes, crían varias veces y también compensa.
- El alga de Boraas y otros empezó con grumos grandes y acabó en colonias de ocho células (de segunda mano, por un resumen). Aquí el tamaño también baja después de subir, pero poco. Que las dos cifras se parezcan (ocho y 7,9) no quiere decir nada: aquel tamaño lo decide la boca del depredador.

## Cómo repetirlo

```
node --test tests/uniones.test.js
bash experimentos/25-colonias/lanza.sh 6     # tardó 105 minutos con 6 hilos; deja los datos en /tmp/eco-cola/exp25-crudos
node herramientas/colonias-analisis.mjs /tmp/eco-cola/exp25-crudos
```

**Sin volver a simular**, desde las medidas guardadas en git (los 132 JSON de la tanda, sin lo que no usa ninguna cuenta):

```
mkdir -p /tmp/exp25-medidas && tar -xzf experimentos/25-colonias/resultados/medidas.tar.gz -C /tmp/exp25-medidas
node herramientas/colonias-analisis.mjs /tmp/exp25-medidas experimentos/25-colonias/resultados     # informe.txt, semillas.csv y anios.csv
node herramientas/colonias-posterior.mjs /tmp/exp25-medidas                                        # posterior.txt y tamanos.csv
node herramientas/graficas-colonias.mjs                                                            # las gráficas, desde los CSV
```

Las medidas salen de los crudos con `herramientas/colonias-medidas.mjs`, y con ellas el informe sale idéntico al de la tanda. Los crudos enteros (`crudos.tar.gz`, junto a esta ficha) y los mundos finales (`.eco`, en `/tmp`) son
temporales y no están en git. No hacen falta para rehacer ninguna cifra.

La ampliación de los bordes: `bash experimentos/25-colonias/bordes.sh 6` (tardó 8 minutos; deja los datos en `/tmp/eco-cola/exp25-bordes`, con los mundos finales `.eco`, que no están en git). Sin volver a simular:

```
mkdir -p /tmp/exp25-bordes && tar -xzf experimentos/25-colonias/resultados/medidas-bordes.tar.gz -C /tmp/exp25-bordes
node herramientas/colonias-bordes.mjs /tmp/exp25-bordes                                 # bordes.txt
node herramientas/colonias-bordes-posterior.mjs /tmp/exp25-bordes /tmp/exp25-medidas    # bordes-posterior.txt
```

Se puede cortar y volver a lanzar: no repite lo que ya está. Una semilla suelta:
`node herramientas/colonias.mjs --parametros experimentos/25-colonias/parametros.json --serie prueba --semillas 1 --anios 10 --desde 5 --salida /tmp/prueba`.

## Decisiones tomadas

Las tres primeras vienen del encargo de la sesión coordinadora de la jornada. Todas son de Claude, 2026-12-26, **sin revisar por Juan Luis**.

| Decisión | Por qué | Alternativa |
|---|---|---|
| Un gen de apego y uniones entre madre e hija | Lo más simple que forma colonias | Que se unan también vecinos sin parentesco |
| Ventajas en opciones aparte y sin tipos de organismo | `FILOSOFIA.md` | — |
| Controles: neutro, sin ataques y sin la regla | Separar selección, deriva y mutación | — |
| Base: experimento 6 con combate al azar | Es la barata que mantiene los ataques | Segunda parte del 8 |
| Cuenta la mejor defensa de los unidos, no la suma | Tiene tope y no añade parámetros | Suma con tope, o media |
| Tres ventajas más débiles (`probDefensaUnida` 0,03, 0,1 y 0,3) | Las propuso el revisor y las pidió la coordinación; el cálculo y dos pilotos dicen que rodean el umbral | Otros valores |
| Medidas de la tanda en git (3,9 MB) | Para rehacer cada cifra sin simular | Solo los CSV |
| Decide la familia `lejos` (radio 3) | Con radio 1 estar unido es gratis | Decidir con radio 1 |
| Decide el gen de la madre | El sorteo se hace antes de que nazca la hija, porque de él depende dónde nace | El de la hija |
| Quien está unido no se mueve; sin ancla, quien se mueve se suelta | Lo más simple | Que la colonia se mueva entera |
| Sin reparto de energía entre unidos | Una regla cada vez, y el reparto EXP tiene reservado el 14, sobre donar energía | Añadirlo después |

## Lo que queda para después

- **Cómo ayudan los bordes:** separar los intentos de cría perdidos del refugio de los polos, por ejemplo volviendo a sortear la casilla que cae fuera. Haría falta una opción nueva.
- **Repetir el sí y el umbral en un tablero mayor o con menos borde, y con otra mutación**, con más semillas y valores entre el 3 % y el 10 %.
- **Quitar los ataques al final**, para ver si las colonias se mantienen sin lo que las trajo (en el alga de Herron y otros se mantuvieron).
- **Borde e interior:** si crían igual unos y otros. No se midió.
- **Que se repartan el trabajo:** si el del borde y el del interior acaban con genes o conductas distintas. Con un gen de defensa que dependa de cuántos unidos se tienen podría verse.
- **Que defender cueste:** que quien defiende pague energía o se arriesgue. Ahí sí podría haber quien se aprovechara.
- **Reparto de energía** entre unidos, cuando esté hecho el experimento 14.
- **Colonias que se reproducen como colonias**, y no miembro a miembro.
- **El anclaje al fondo** de la idea del ecosistema lacustre: que la ventaja sea llegar a la luz, y no defenderse.
