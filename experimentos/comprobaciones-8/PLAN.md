# Comprobaciones de los hallazgos del experimento 8

Plan escrito el 2026-12-26, **antes de simular**, por Claude (Opus 5.6), sin revisar por Juan Luis. Sale de la
auditoría de los hallazgos 8.1 a 8.25 (`notas/jornada-2026-12-26/auditoria-hallazgos-8.md`, en el árbol principal).
**Corregido ese mismo día, también antes de simular**, tras una revisión independiente (`notas/jornada-2026-12-26/revisiones/diseno-compC.md`) y la auditoría de las
herramientas (`auditoria-herramientas.md`): ver [Qué cambió tras la revisión](#qué-cambió-tras-la-revisión). La versión anterior es el commit `9e809e6`.
No hay ninguna regla nueva ni se toca el motor: son las mismas simulaciones del
[experimento 8](../08-cromosoma-circular/EXPERIMENTO.md) con otra tabla de código y otras semillas.

Los textos de `HALLAZGOS.md` y de la ficha no se cambian aquí: el resultado será una propuesta de redacción.

## La duda principal

Todo lo que se sabe de la segunda y la tercera parte sale de **una sola tabla de código**, la de la nota, en la que los
códigos son raros: cada uno lo trae el 3,5 % de los cromosomas de 150 letras al azar. Alargar el cromosoma cambia entonces
dos cosas a la vez: da **más sitio** y hace **más fácil encontrar** un código nuevo. Los hallazgos 8.10, 8.11, 8.13 y 8.21
hablan del sitio, pero no lo separan de lo otro.

Con las tablas 1 y 2 los códigos son 9 y 13,5 veces más corrientes. La cuenta (letra a letra, con las frecuencias del motor):

| Tabla | Probabilidad de un código en una posición | Lo trae un cromosoma al azar de 34 / 75 / 150 letras | Veces que aparece por mutación en cada nacimiento, con 34 / 75 / 150 letras (mutación 0,005) |
|---|---|---|---|
| 0, la de la nota | 0,00024 | 0,8 % / 1,8 % / 3,5 % | 0,00013 / 0,00028 / **0,00056** |
| 1 | 0,00216 | 7,1 % / 15 % / 28 % | **0,0011** / 0,0024 / 0,0049 |
| 2 | 0,00324 | 10 % / 22 % / 39 % | **0,0016** / 0,0035 / 0,0071 |

(La última columna cuenta los cambios de una sola letra que completan el código, con todas las letras al azar.) Contando que hay genes que la selección
no deja cambiar sale algo menos: con 34 letras y la fotosíntesis fija quedan 17 libres, y cada resistencia aparece 0,00055 (tabla 1) o 0,0008 (tabla 2) veces por
nacimiento; con 150 letras, la tabla de la nota y la fotosíntesis, la defensa y la reproducción fijas, 0,00047. O sea: **con 34 letras y las tablas 1 y 2, encontrar el
código de una resistencia es al menos tan fácil como con 150 letras y la tabla de la nota** (de 1,2 a 3 veces más), y allí, con 150, las zonas con tóxico sí se
poblaban. Si con 34 letras siguen vacías, no es porque el código sea raro. Si además se conserva la reproducción, con 34 letras ya no quedan libres: eso es falta de sitio.
Las cuentas, en `codigos.mjs`.

**Comprobado, y es como decía el auditor:** en las tablas 0, 1 y 2 las ocho capacidades que se usan tienen las mismas letras, así que
todas son igual de probables. En las tablas 3 a 9, 11 y 12, no: en cada una hay entre una y cinco con otras letras (en la 4, el código del ataque
es 40 veces más raro que el de la fotosíntesis). De las miradas, la 10 también cumple; no se usa, por seguir el encargo.

La auditoría del motor (`auditoria-motor.md`, punto 2) avisa de que, aun con las mismas letras, los códigos no salen exactamente igual: algunos genes conservados
llevan trozos a falta de una letra. Con la tabla 1 la resistencia 1 aparece así casi el doble que la 2 en un cromosoma de 150 letras; con la tabla 2, igual. Por eso la
especialización se mide restando zonas, que quita ese fondo.

**Las dos tablas no son equivalentes.** También cambian las letras de la secuencia de nivel. La de la tabla 1 es tan probable como la de la nota, así que cambia casi solo lo raro
del código: **es la prueba limpia**. La de la tabla 2 es unas diez veces más probable, y mezcla las dos cosas. Si no coinciden, se dan las dos respuestas y pesa la de la tabla 1.

**Qué quiere decir «sitio» aquí.** Encontrar el código no basta para vivir en una zona con un tóxico: hace falta que 2 · fotosíntesis + resistencia pase de 28,14. Con la
fotosíntesis en 10 u 11, la resistencia tiene que ser de 6 a 8, y un código suelto da unos 2. «Falta sitio» se leerá, pues, como «no cabe una resistencia suficiente junto a lo demás».

## Reglas comunes

- **Semillas: 201 a 208**, sin usar hasta ahora en el experimento 8. Ocho por condición. (La sesión del experimento 8 usa la tabla 0.)
- Tablero de 64 × 32 y lo demás como en la segunda y la tercera parte. Con la semilla 1, 75 letras y la tabla 0 el
  programa de hoy repite la serie guardada, muestra a muestra (13 filas comparadas, 14 años).
- Las medidas y los criterios están programados en `analiza.mjs`, comiteado con este plan. Sobre las series ya publicadas
  (`--referencia`) da lo mismo que la auditoría: los dos especialistas a la vez en 1, 3, 3, 4 y 5 semillas de 6 con 51, 75, 102, 150 y 300 letras.
- **Se exige lo mismo a las dos tablas.** Si las dos deciden y dicen cosas distintas, el veredicto es «depende de la tabla». Si con alguna no se puede decidir, «no concluyente».
- Las dos condiciones de una comparación son **muestras independientes** aunque compartan números de semilla.
- Las **muertes por depredación** y la energía de presas se calculan dividiendo totales, no promediando los porcentajes de cada muestra, que las deja cortas. No se pueden
  comparar con las publicadas, que son promedios. El **número efectivo de nichos** no cuenta a los que no podrían vivir en ninguna zona. Los **niveles por zona** pesan por organismos.
- **No hay veredicto con menos de 8 semillas completas** en todas las condiciones de esa comprobación. Si el tope corta antes, el informe usa solo las
  semillas que lo tienen todo, nunca las simulaciones sueltas que hayan acabado antes.
- Una simulación que se extinga o que no acabe el arranque cuenta como «no pasa» en los recuentos y se excluye de las medias, y se dirá.
- Los intervalos son del 95 % entre semillas (t de Student o Welch en las medias; Clopper y Pearson en los recuentos). No se corrigen
  por hacer nueve pruebas; pedir lo mismo en dos tablas independientes hace de freno.

## Primera comprobación: los tóxicos por zonas con las tablas 1 y 2 (8.19, 8.20, 8.21 y 8.23)

Series: 34, 75 y 150 letras, 100 años, y el control con los tóxicos por igual, 150 letras y **60 años** (con el tablero entero poblado cuesta el doble por
año). Ventana: años 50 a 100, y para comparar con el control, años 30 a 60 en los dos.

**Textos actuales** (`HALLAZGOS.md`): 8.19, «Un tablero desigual da formas de vida distintas. Con 75 letras o más, en 5 o 6 semillas de 6 conviven dos
nichos o más: especialistas del tóxico 1 y especialistas del tóxico 2, cada uno en su zona y casi sin la otra resistencia». 8.20, «Lo que la da es que el
tablero sea desigual, no que haya más capacidades. Con los mismos tóxicos repartidos por igual hay un solo nicho en las 12 simulaciones». 8.21, «La falta de
sitio en el cromosoma no la favorece: es al revés. El número efectivo de nichos sube de 1,02 con 34 letras a 3,42 con 300. Con 34 letras nadie sale de la
zona sin tóxicos». 8.23, «El cuarto con los dos tóxicos solo se puebla con el cromosoma más largo […]. Con 150 o menos no pasa del 4 %».

**Definiciones fijadas ahora**

- *Zona poblada*: ocupación media de más del 50 % en la ventana.
- *Conviven los dos especialistas*: en la misma muestra de la misma semilla, los que pueden vivir en la zona del tóxico 1 y no en la del 2 (nicho `NO+NE`)
  son el 10 % o más, y los contrarios (`NO+SO`), también. Una simulación cuenta si eso pasa en más de la mitad de las muestras. Las dos fracciones
  se guardan exactas (`--detalle si`, opción nueva de `cromosoma-capacidades.mjs`, que apagada no cambia nada); las series publicadas solo guardan los tres nichos más frecuentes.
- *Especialización*: media de dos restas, la resistencia 1 en el noreste menos en el suroeste y la resistencia 2 en el suroeste menos en el noreste. Es la
  medida que rescató el auditor; allí era posterior a los datos y aquí queda fijada. Su control de azar es la misma resta con la capacidad sin efecto.
  Cada nivel es la media de los organismos de la zona en toda la ventana. Con la tabla de la nota da 4,6 [3,5 a 5,7] con 150 letras y 3,0 [1,3 a 4,7] con 75.

| Nº | Pregunta | Se confirma | Hay que cambiar la frase | No concluyente |
|---|---|---|---|---|
| 1A (8.21) | Con 34 letras y códigos corrientes, ¿se puebla alguna zona con un tóxico? | 1 de 8 o menos → «falta sitio», si se cumple la premisa: con 150 letras se pueblan en 6 o más, y con 34 el código llega al 5 % de la población en 6 o más | 6 de 8 o más → «con códigos corrientes, 34 letras sí bastan» | Lo demás |
| 1B (8.21) | Nichos efectivos, 150 letras menos 34 | El intervalo entero por encima de 0,5 → sigue como está | Entero por debajo de 0 → «la falta de sitio sí la favorece»; entero entre −0,5 y 0,5 → «no cambia» | Lo demás |
| 1C (8.19) | ¿En cuántas simulaciones conviven los dos especialistas? Aparte con 75 y con 150 letras. **Es una estimación**: k de 8 por tabla y k de 16, con su intervalo | «Es lo normal», solo si el límite inferior de las 16 pasa del 50 % (13 o más) | «Es minoritario», solo si el superior no llega al 50 % (3 o menos). Si una tabla da 7 u 8 y la otra 0 o 1, «depende de la tabla» | De 4 a 12: se escribe la frecuencia con su intervalo, sin calificarla |
| 1D (8.20) | Especialización con los tóxicos por zonas (años 50 a 100) menos con los tóxicos por igual (30 a 60) | Intervalo de la diferencia entero por encima de 1 nivel, el control entre −1 y 1, y por encima de la capacidad sin efecto → «la especialización por zonas sale con el tablero desigual» | Entero por debajo de 1 → «apenas especializa» | Lo demás, o si en más de dos simulaciones no hay nadie en una de las dos zonas |
| 1E (8.23) | ¿Se puebla el cuarto con los dos tóxicos con 75 o 150 letras? (Con 34 es casi imposible por aritmética: no se cuenta) | Ninguna de 32, y se dirá el límite: hasta el 21 % con cada longitud | 2 o más, juntando las dos tablas → «solo con 300 letras» vale solo para la tabla de la nota | Una sola |

**Lo que 1D no prueba.** Con los tóxicos por igual, las cuatro zonas son idénticas y la diferencia esperada es 0 por simetría, en cualquier año: el control solo dice cuánto ruido hay. Es la
misma pega que la auditoría puso al texto de 8.20. Lo que aporta 1D es el tamaño de la especialización con otras tablas. La comparación en los mismos años (30 a 60) se da como secundaria.

Además, sin criterio y solo para describir: el nivel de resistencia de quienes la llevan con 34 letras (para 1A: que el código llegue al 5 % es exigir poco, ya pasaba en 5 de 6 semillas con la tabla de la nota), si en el control conviven varias clases de resistencia (para «aunque no una sola», 8.20), 150 letras menos 75, y
cuántas zonas pobladas se vacían.

**Fuerza de 1C:** por eso es una estimación. Saldría «es lo normal» el 1 % de las veces si la frecuencia real fuera 1/2, el 17 % si fuera 2/3 (lo visto con la tabla de la nota y
150 letras), el 41 % si 3/4 y el 93 % si 9/10.

**Predicciones de Claude** (vistos solo los pilotos de coste, abajo): 1A, se confirma que falta sitio (dos de cada tres). 1B, se confirma. 1C, alrededor de la mitad con 75
letras y de dos tercios a tres cuartos con 150. 1D, se confirma (nueve de cada diez). 1E, hay que cambiarla (la mitad): con los códigos a mano, 150 letras dan de sobra para las tres
capacidades que hacen falta en ese cuarto.

## Segunda comprobación: las capacidades sin tóxicos con las tablas 1 y 2 (8.10 a 8.13)

Series: 34, 51 y 150 letras, 40 años, mutación 0,002, ventana de los años 20 a 40. Todo igual que en la segunda parte salvo la tabla y las semillas.

**Textos actuales:** 8.10, «Las capacidades compiten por el sitio del cromosoma. La suma de los niveles de las cinco va de 15 con 34 letras a 37 con 300 […]».
8.11, «Con poco sitio, todos renuncian a lo mismo. La fotosíntesis se queda entre 10 y 11 […]; la defensa baja de 12,0 a 1,1 (34), y la reproducción, de 10,0
a 3,5». 8.12, «Esa competencia no da formas de vida distintas […]. Los cazadores no pasan del 0,7 %». 8.13, «Hay más tipos con el cromosoma largo que con el corto».

| Nº | Pregunta | Se confirma | Hay que cambiar la frase | No concluyente |
|---|---|---|---|---|
| 2A (8.10) | Suma de los niveles con 34 letras y resta 150 menos 34, por tabla, con intervalo y capacidad a capacidad. **Sin veredicto** | — | — | Se dirá cuánto sube la suma con 34 letras respecto a 15,1 |
| 2B (8.11) | A qué se renuncia con 34 letras: defensa y reproducción, aparte | Defensa: por debajo de la mitad de la que hay con 150 letras (intervalo de la resta entero sobre 0) | Defensa: resta entera bajo 0, «conserva más de la mitad». Reproducción: 7 de 8 o más por encima de 5, «la conservan»; 7 o más por debajo de 2, «la pierden»; al menos 2 por encima de 5 y 2 por debajo de 2, «depende de la semilla» | Lo demás |
| 2C (8.12) | ¿Hay simulaciones con un 10 % de cazadores durante más de la mitad del tiempo? | Ninguna de las 32 de 34 y 150 letras, ni de las 16 de 51 si da tiempo a tenerlas todas | 2 o más de 8 en alguna condición | Lo demás |
| 2D (8.13) | Número efectivo de tipos, 150 letras menos 34 | Intervalo entero sobre 0 en las dos, siempre con «la medida cuenta códigos» | Entero bajo 0, «es al revés»; entero entre −0,3 y 0,3, «no hay diferencia» | Lo demás |

**Por qué 2A no tiene veredicto.** Con 34 letras solo caben dos genes enteros, así que la suma casi no puede pasar de la de esos dos, por muy a mano que estén los códigos: no hay
resultado que pudiera hacer cambiar la frase. Y con la tabla 2, dentro de esos genes se leen además trozos de movilidad y de defensa, que inflan la suma sin que se haya encontrado nada.
**Por qué 2B no juzga la fotosíntesis.** Sin un nivel de 7,07 no se vive de la luz: que «se conserve» no puede salir de otra manera. Se dan su media y su mínimo.

**Predicciones:** 2A, sumas de 17 a 21 con 34 letras (no es una prueba). 2B, defensa perdida y reproducción conservada en más semillas que con la tabla de
la nota. 2C y 2D, se confirman.

## Tercera comprobación: la depredación que vacía zonas (8.24). Preparada, pero NO encolada

No cabe en las dos tandas de esta jornada. Queda escrita para quien quiera lanzarla.

- **Texto actual:** «La depredación puede deshacer la diversidad. De las 47 zonas con un tóxico que se pueblan con ataque, 13 se vacían después; de las 22 sin ataque, ninguna».
- **Orden:** semillas 209 a 226, tabla 0, 75 letras, 100 años, con `ataqueCromosoma=si` y con `ataqueCromosoma=no` (lo demás, como en la primera comprobación).
  Unos 75 minutos con 6 hilos.
- **Medida:** simulaciones, no zonas, en las que alguna zona con un tóxico pasa del 50 % de ocupación y después baja del 10 %.
- **Criterio:** «se confirma» si con ataque son 5 o más de 18 y sin él ninguna, o cualquier otro reparto con p < 0,05 en la prueba exacta de Fisher de una
  cola; «hay que cambiar la frase» si sin ataque pasa en tantas como con él o en más; lo demás, no concluyente. Si la frecuencia real fuera la vista hasta ahora (3 de 11), saldría que sí el
  57 % de las veces: con 18 semillas la prueba es floja, y eso también es una razón para no darle prioridad.

## Cuarta comprobación: la depredación con uno y con cuatro tipos de ataque (8.26)

**Añadida el 2026-12-28, después de ver los resultados de las dos primeras y antes de simular esta.** No depende de ellas: sale de la auditoría de 8.26 a 8.30 (`notas/jornada-2026-12-26/auditoria-hallazgos-8-26-a-30.md`).

- **Texto actual:** «Cada tipo de ataque añade depredación. Las muertes por depredación pasan del 5-6 % con un tipo al 31 ± 3 % con cuatro y 150 letras, y al 25 ± 1 % con 300. Todos siguen viviendo de la luz».
- **La duda** no es si sube, que se ve de sobra, sino **cuánto**. Lo publicado promedia los porcentajes de cada muestra, y eso deja corta la cifra cuando hay oleadas. La auditoría estimó un 46 % [33 a 59] y un 36 % [31 a 42] con 1 muestra de
  cada 20 y solo 5 y 4 simulaciones supervivientes.
- **Por qué semillas nuevas.** Repetir las publicadas guardando todas las muestras daría la cifra exacta de esas mismas simulaciones, pero ninguna información sobre otras. Con semillas nuevas y los acumulados exactos (`--detalle si`) se contestan las dos cosas.
- **Series:** la misma orden que las publicadas (tabla de la nota, mutación 0,005, 100 años, ventana de los años 50 a 100), con 150 y 300 letras. Un tipo, semillas 201 a 208. **Cuatro tipos, 201 a 212**, porque una de cada cuatro se extinguía. Son 40, y no se añadirán más según lo que salga.
- **Medidas** (`ataques.mjs`, comiteado con esto): entre la primera y la última muestra de la ventana, comidos y demás muertes por día; su cociente es la parte de las muertes por depredación. Media entre las simulaciones que no se extinguen.

| Nº | Pregunta, aparte con 150 y con 300 letras | Respuestas |
|---|---|---|
| 4A | Puntos que añaden cuatro tipos sobre uno | «Se confirma» si el intervalo de la diferencia queda entero sobre 0; «es al revés», entero bajo 0; si no, no concluyente. **Casi seguro que se confirma**: es una repetición, no una prueba dura |
| 4B | ¿Se queda corta la cifra publicada con cuatro tipos (31 % y 25 %)? | «Se queda corta» si el intervalo queda entero por encima; «se pasa», entero por debajo. Si la contiene y también la de la auditoría (46 % y 36 %), no concluyente; si solo contiene la publicada, «la publicada cabe» |
| 4C | Comidos al día, cuatro tipos entre uno | Estimación. Se dirá si caben en el intervalo las 15 y las 7 veces de la auditoría |
| 4D | Las demás muertes al día, cuatro tipos entre uno | «No cambian» si el intervalo del cociente cabe entre 0,9 y 1,1; «cambian» si queda entero fuera; si no, no concluyente |

No hay veredicto con una longitud si faltan simulaciones suyas o si en alguna condición sobreviven menos de 6. Sin criterio, para describir: la parte que vive de la luz, la energía de presas, y cuántas se extinguen ya asentadas (8.30). *Arranque fallido*: no llegar nunca a 1 000
organismos en las muestras guardadas (1 de cada 10); es la definición que propuso la auditoría.

**Añadido el 2026-12-28 por la revisión independiente** (`notas/jornada-2026-12-26/revisiones/conclusiones-compC.md`), **antes de que empezara la tanda; no cambia las simulaciones, los criterios ni las predicciones.** 4B compara con lo publicado, y ahí se mezclan dos cosas: otras semillas y otra forma de medir. Por eso se
da también, sin veredicto, la medida antigua (la media de los porcentajes de cada muestra, que ya viene en el informe de cada simulación) sobre las mismas simulaciones. La resta entre las dos medidas dice cuánto rebaja la antigua; la antigua frente al 31 % y al 25 %, cuánto se debe a las semillas.
Y junto a las cifras se dirá que son de las simulaciones que sobreviven: las que se extinguen ya asentadas pueden ser las de más depredación (suposición, por el caso del 8.30).

**Motor de esta tanda** (añadido el 2026-12-28, antes de que empezara): el `js/` de `main` en `696786a`, con el tamaño del experimento 31 apagado; `capacidades/parametros.json` gana sus 10 líneas, con el valor por defecto. Cuatro simulaciones cortas (150 y 300 letras, 1 y 4 tipos, 3 o 6 años) dan lo mismo, número a número, antes y después de juntarlo.

**Límites que ya se saben.** Pasar de uno a cuatro tipos trae dos cosas juntas: más ataques posibles y más defensas que mantener. Una sola tabla de código: con las otras, los tipos 2 a 4 no son igual de fáciles de encontrar que el 1.

**Predicciones de Claude** (vistas las cifras publicadas y las de la auditoría; de estas semillas, solo los dos primeros años de cuatro condiciones, para probar el programa): 4A se confirma en las dos. 4B, «se queda corta» en las dos (ocho de cada diez con 150 letras, nueve de cada diez con 300), con un 40 a 50 % y
un 32 a 40 %. 4C, de 11 a 18 veces y de 6 a 9. 4D, no cambian (siete de cada diez). Extinguidas ya asentadas, de 2 a 5 de las 24 con cuatro tipos.

```
HASTA=202612301330 bash cola.sh compC-3 120 -- bash experimentos/comprobaciones-8/lanza-ataques.sh 6 112
```

**Coste:** unos 80 minutos con el Mac libre (con cuatro tipos y 150 letras, 14 años en 100 s con un hilo). No empieza ninguna que no fuera a acabar dentro de los 112 minutos o antes de la hora límite. Va por semillas: si no cabe todo, falta lo último y se repite la misma orden.

## Tandas y coste

Una sola lista, en `lanza.sh`, por semillas completas: primero toda la primera comprobación, después la segunda con 34 y 150 letras, y al final la de 51 letras, que solo usa 2C (si no se completa, no se usa). Es reanudable: `compC-1` y `compC-2` son la
misma orden y la segunda sigue donde se quede la primera. No se empieza ninguna simulación que no fuera a acabar dentro de los 112 minutos (el tope de la cola es 120), y el
informe se rehace tras cada una.

```
bash cola.sh compC-1 120 -- bash experimentos/comprobaciones-8/lanza.sh 6 112
bash cola.sh compC-2 120 -- bash experimentos/comprobaciones-8/lanza.sh 6 112
```

La orden de cada simulación (`lista` y `una`, en `lanza.sh`), con `T` 1 o 2 y `S` de 201 a 208:

```
node herramientas/cromosoma-capacidades.mjs --parametros experimentos/08-cromosoma-circular/parametros.json --hilos 1 --semillas S --anios 100 --cadaCsv 10 --detalle si
  --salida …/sustancias-tablaT-LN-sS.csv columnas=64 filas=32 poblacionArranque=125 ataqueCromosoma=si movilidadCromosoma=si reproduccionCromosoma=si
  mortalidad=3.5e-5 mutacionLetra=0.005 toxicos=2 costeToxico=1 longitudCromosoma=N semillaCodigo=T
```

El control añade `repartoSustancias=uniforme` y lleva `--anios 60`. La segunda comprobación quita `mutacionLetra`, `toxicos` y `costeToxico`, y lleva `--anios 40 --cadaCsv 4`.

**Pilotos de coste** (semilla 101, un hilo, con otras seis simulaciones en marcha): la tabla 1 con 150 letras hizo 19 años en 106 s (unos 1 050
organismos, 7 s por año); el control, 7 años en 100 s (2 046 organismos, 14 a 24 s por año); la tabla 2 con 34 letras, 35 años en 113 s (530 organismos, 3 s por año), y con 75
letras, 16 años en 106 s (de 550 a 1 550 organismos, de 5 a 14 s por año). Lo que dejaron ver, y por tanto ya se sabía al escribir las predicciones: con 34 letras
nadie había salido de la zona sin tóxicos en 35 años; con 150, una zona con tóxico se pobló hacia el año 10; con 75, al menos una hacia el 12 y otra hacia el 15.

**Margen:** la primera comprobación, que es la que decide, cabe con un 28 % o más. Todo junto no lo tiene: si se alarga, lo que se queda sin las ocho semillas, y sin veredicto, es la
segunda. Haría falta entonces otra tanda con la misma orden. No se encola ahora: contando los topes de lo que tiene delante, no acabaría antes de la hora límite. (Esa hora era el lunes 28 a las 11:00 y se amplió
después al miércoles 30-12 a las 13:30. No hizo falta: las dos tandas acabaron el 28 a las 14:30 con las 112 simulaciones hechas. El nombre `compC-3` es ahora el de la [cuarta comprobación](#cuarta-comprobación-la-depredación-con-uno-y-con-cuatro-tipos-de-ataque-826).)

Son 112 simulaciones: 64 de la primera comprobación (de 130 a 155 minutos con 6 hilos), 32 de la segunda (unos 45) y 16 de 51 letras (unos 25). Entre 200 y 225 minutos,
para unos 215 útiles: lo que puede quedarse sin hacer son las de 51 letras. Son estimaciones, hechas con el Mac cargado.

## Decisiones tomadas

| Decisión | Quién | Alternativa |
|---|---|---|
| Ocho semillas y no doce | Claude, 2026-12-26 | Doce, dejando fuera la segunda comprobación. Repartiendo las simulaciones sueltas entre los hilos, ocho cuestan dos tercios que doce |
| El control, de 60 años | Claude, 2026-12-26 | 100 años, 25 minutos más. Con los tóxicos por igual, la diferencia entre zonas no tiene por qué crecer con el tiempo |
| La cuarta comprobación, con semillas nuevas y 12 de cuatro tipos | Claude, 2026-12-28 | Repetir las publicadas con todas las muestras (50 minutos): recalcula la cifra, pero no la comprueba |
| La tercera comprobación, fuera | Claude, según las prioridades del encargo | Encolarla otro día |
| Exigir lo mismo a las dos tablas | Claude, 2026-12-26 | Juntarlas: más fuerza, pero taparía que dependiera de la tabla |

## Qué cambió tras la revisión

Ninguna simulación había empezado y no se ha visto ningún resultado. Las simulaciones son las mismas; cambian lo que se guarda y los criterios.

| Qué | Antes | Ahora | De dónde sale |
|---|---|---|---|
| 1C | Umbral: se confirmaba con 12 de 16 y 5 por tabla (con esa condición, el 33 % de las veces si la frecuencia es 2/3; el plan decía 35 % porque no la contaba) | Estimación con intervalo; «lo normal» desde 13 de 16 | Revisión |
| 1C, datos | Los tres nichos más frecuentes, con muestras dudosas | Las dos fracciones exactas, en columnas nuevas | Revisión |
| 1D | Años 30 a 60 en las dos series | Zonas en los años 50 a 100, control en 30 a 60 | Revisión: en los años 30 a 60 la especialización aún está creciendo, y habría confirmado poco más de la mitad de las veces |
| 1E | 48 simulaciones, con las de 34 letras; dos sueltas, una en cada tabla, eran «no concluyente» | 32, sin las de 34; dos cuentan aunque sean de tablas distintas | Revisión |
| 2A | Umbral en 23,7 | Sin veredicto | Revisión |
| 2B, fotosíntesis | 9 o más en 7 de 8 | No se juzga | Revisión (el corte estaba pegado a lo ya visto) y Claude (no podía salir que no) |
| Tablas que discrepan | «No concluyente» | «Depende de la tabla», y pesa la 1 | Revisión |
| Nichos, niveles por zona y depredación | Como en los informes del experimento 8 | Sin «ninguna», con peso por organismos y con totales | Auditoría de las herramientas, puntos 2, 6 y 7 |
