# Experimento 22: ¿muchas crías baratas o pocas caras, según la latitud?

**Característica:** 9, ciclo vital; y, si conviven dos estrategias, 1, biodiversidad. La segunda pregunta es un
criterio con cifras para la 1 y la 3 ([FILOSOFIA.md](../../FILOSOFIA.md), «Otras características posibles» E y B).

## Las preguntas

1. El gen de la **reserva** que se da a cada cría, ¿se queda en valores distintos según la latitud: crías baratas
   donde la tierra se vacía y se repuebla cada año, y caras donde el tablero está siempre lleno?
2. ¿Gana una de las dos maneras o conviven dos en el mismo sitio?
3. ¿Hay más variedad genética cerca del ecuador que cerca de los polos?

## En qué cambia el modelo

En nada: no hay ninguna regla nueva. Es el ecosistema del [experimento 1](../01-coste-de-moverse/EXPERIMENTO.md)
(solo errantes) con `testigos = cinco` y `costeTestigos = no` (un gen testigo gratis por cada gen) y el tablero de
**64 columnas × 64 filas** (la mitad de ancho que el de la ficha 1, para que quepan las corridas; la latitud va por
filas).

Por qué el experimento 1 y no el 2 o el 3: en los tres se vacía cada invierno la tierra de más de 45° (hallazgo 11),
pero en el 2 y el 3 cambia además la mezcla de especies según la latitud (hallazgo 12), y el gen de la reserva
quedaría confundido con ella.

Ya medido antes (`resultados/latitud/`, una semilla, con un motor anterior a las especies): la mediana de la reserva
era más baja hacia el polo que en el ecuador (D, la diferencia de logaritmos, entre −0,2 y −0,3). Con testigos
gratis, el polo quedaba igual que su testigo (72,5 y 72,4) y era el ecuador el que subía (92,2 frente a 74,6). Así
que la predicción 1 **no se hace a ciegas**. Lo nuevo aquí: varias semillas, los controles sin estaciones y con noches
cortas, las crías a lo largo de la vida de cada organismo, cuál de las reservas deja más descendencia, la forma del
reparto (una joroba o dos) y la variedad y los linajes por latitud.

**La otra explicación posible: la noche.** Una cría del ecuador tiene que pagar una noche de unos 50 ciclos (a 1 de
energía por ciclo), y en el polo hay sol de medianoche: eso ya daría una reserva menor hacia el polo sin que importe
que la tierra se vacíe (en `resultados/duracion-del-dia_anio-fijo-en-ciclos.csv`, con el mismo año en ciclos, la
mediana de la reserva sigue a la duración del día: 45-50 con días de 10 ciclos, 66-70 con 100, 222-234 con 400). El
control sin estaciones quita a la vez el vaciado y el sol de medianoche, y no las distingue. Por eso hay una
condición con días de 10 ciclos, en la que la noche cuesta unas 5 unidades.

Una advertencia sobre lo que puede pasar: en los polos **todos mueren cada invierno**, así que lo que allí se
seleccione en verano desaparece con ellos; cada primavera llega gente de latitudes medias. Una diferencia por latitud
tiene que rehacerse cada año.

## Diseño

- Cuatro condiciones, 6 semillas (1-6), 120 años:
  `base`; `sinest` (`inclinacion=0`: sin estaciones, todo el tablero igual); `diacorto`
  (`ciclosPorDia=10 diasPorAnio=3560`: el año dura los mismos 35 600 ciclos y la noche cuesta unas 5 unidades) y
  `diacorto-sinest`.
- Cuatro franjas de |latitud| (0-22,5° · 22,5-45° · 45-67,5° · 67,5-90°), norte y sur juntos, cada hemisferio en su
  estación. Se mira en los solsticios y equinoccios.
- Se miden los **años 91-120**. La comparación principal es en el **equinoccio de otoño** local, cuando todas las
  franjas están llenas.
- El parentesco se sigue sin tocar el motor, con el rastro de linaje (`herramientas/crias.mjs`): identificador,
  fundador y una marca distinta por organismo que se reparte de nuevo cada 10 años.

## Medidas, criterios y predicciones (escritos antes de la tanda principal)

**1. La reserva por latitud.** En cada semilla, D = media de los años 91-120 de la mediana de ln(reserva) en la franja
67,5-90° menos la de la franja 0-22,5°, en el equinoccio de otoño. Dt es lo mismo con el testigo. **Decide D − Dt.**
- *Hay diferencia por latitud* si, con estaciones, D − Dt tiene el mismo signo en las 6 semillas (por azar, 3 %),
  |media de D − Dt| ≥ 0,10 (un 10 %, lo que cambia una mutación típica) y en el control sin estaciones |media| es
  menos de la mitad.
- Se da además ln(reserva) − ln(testigo) en cada franja. Solo se dirá que **se seleccionan crías baratas** si es
  negativo en las franjas que se vacían; si D − Dt < 0 solo porque en el ecuador está por encima, lo que se dice es que
  se seleccionan crías caras donde el tablero está lleno.
- **Predicción de la hipótesis:** D − Dt < 0 (crías más baratas hacia el polo). **La desmiente:** |D − Dt| < 0,10,
  signo positivo o la misma diferencia sin estaciones.
- **Lectura de `diacorto`, fijada antes:** si D − Dt < 0 se mantiene (mismo criterio, con `diacorto-sinest` de
  control), apoya que la causa es el vaciado; si desaparece, era la noche. Antes de leerlo se comprueba con la
  ocupación por franja que en `diacorto` los polos se siguen vaciando en invierno.

**2. El compromiso y quién deja más descendencia.** De los nacidos en los años 91-115, por franja de nacimiento: crías
por organismo en toda su vida, fracción que llega a criar y, por quintiles de reserva, cuántos de sus hijos llegan a
criar (nietos, en la práctica).
- **Predicción:** en todas las franjas, más reserva es menos hijos; y el quintil que más hijos que crían deja es más
  bajo (reserva menor) en las franjas 3 y 4 que en la 1. **La desmiente:** el mismo quintil gana en todas las franjas.
  Ojo: esta medida mezcla lo que hace el gen con dónde y cuándo se ha nacido, y tiene la misma confusión con la
  noche que la medida 1: se lee igual, comparando con `diacorto`.

**3. ¿Una joroba o dos?** En cada muestra (años 91-120) se mira el reparto de ln(reserva) de una franja en una fecha:
histograma de anchura 0,1 suavizado; hay *dos jorobas* si entre dos máximos hay un fondo de como mucho el 70 % del
menor, con al menos el 10 % de los organismos a cada lado.
- *Conviven dos estrategias* en una franja si hay dos jorobas en al menos la mitad de las muestras y 20 puntos más que
  en el testigo. **Predicción:** no las habrá (no hay nada en las reglas que premie dos extremos a la vez).

**4. Variedad por latitud.** En el equinoccio de otoño, años 91-120, por franja.
- **Medida principal, la única que decide:** desviación típica de ln de los **testigos** de la reserva, la capacidad y
  el umbral (media de las tres), la medida neutra.
- **Predicción:** razón franja 0-22,5° / franja 67,5-90° ≥ 1,2 en al menos 5 de las 6 semillas en `base`, y no sin
  estaciones. **La desmiente:** razón menor de 1,2 o de signo contrario, o el mismo gradiente sin estaciones.
- Descriptivas, sin umbral que decida: número de **marcas** distintas esperadas en 100 organismos, medio año después
  de repartirlas (solo con el otoño del norte: el del sur cae el mismo día del reparto) y unos nueve años después (9,5
  en el norte y 9 en el sur); **fundadores** distintos en 100; desviación de los genes útiles.

## Cambios anteriores a los datos

El 2026-12-26, con la tanda principal todavía en cola y sin ningún resultado, un revisor independiente leyó el diseño.
Se corrigió: (1) la variante `costeCriaFijo=5` se cambia por `diacorto`, para separar la noche del vaciado; (2) las
marcas a corto plazo usaban el otoño del sur, que cae el día del reparto; (3) el criterio 1 pasa a decidirse con D − Dt
en las 6 semillas; (4) el criterio 4 tiene una sola medida que decide; además, las historias de vida dejan 5 años de
margen en vez de 2.

## Notas y límites

- Seis semillas; la jornada recomendó después un mínimo de ocho para lo que decide un criterio.
- Un solo tamaño de tablero, y estrecho (64 columnas), lo que aumenta la deriva.
- Las filas de los polos tienen 5 vecinas en vez de 8 (menos muerte al azar); el control sin estaciones tiene las
  mismas filas.
- El modelo no tiene temperatura ni desarrollo: ni un «sí» ni un «no» confirma o desmiente los patrones de tamaño de
  las crías con la latitud que describe Marshall y otros (2018), que se atribuyen a la temperatura.

## Lo que queda

- La variante con el coste fijo de reproducirse a 5 en vez de 30 (`costeCriaFijo=5`, con y sin estaciones).
- Separar el vaciado del invierno flaco: por ejemplo, con una inclinación pequeña o con luz de sobra (`ganancia`
  mayor), que cambian uno sin cambiar el otro.
- Medir qué reserva conviene sin la confusión con el sitio y la fecha: sembrar en un mundo ya formado dos reservas
  distintas y ver cuál aumenta.
- Alargar las corridas: en `diacorto` la reserva del ecuador no había dejado de subir.

## Resultados

Sin revisar por Juan Luis. Las 24 corridas llegaron a los 120 años (la tanda se cortó una vez y se relanzó, y estuvo
parada casi dos horas; ninguna quedó a medias). Cifras de los años 91-120 en el equinoccio de otoño, medias de 6
semillas. Todo está en [resultados/informe.txt](resultados/informe.txt); lo hecho después de ver los datos, en
[resultados/posterior.txt](resultados/posterior.txt).

![Reserva por latitud](imagenes/reserva.svg)

Reserva al nacer (mediana) y, entre paréntesis, su gen testigo:

| Condición | 0-22,5° | 22,5-45° | 45-67,5° | 67,5-90° |
|---|---|---|---|---|
| `base` (noches de 50 ciclos) | 95 (66) | 86 (56) | 76 (56) | 71 (55) |
| `sinest` | 98 (63) | 94 (58) | 93 (62) | 97 (66) |
| `diacorto` (noches de 5 ciclos) | 127 (61) | 96 (68) | 57 (75) | 41 (72) |
| `diacorto-sinest` | 39 (77) | 34 (77) | 33 (79) | 37 (67) |

En `base` y en `diacorto` la zona de más de 45° se vacía cada invierno: ocupación de 0 en la franja del polo y de 0,04
y 0,16 en la de 45-67,5°.

### Frente a los criterios fijados antes

| Pregunta | Criterio | Resultado |
|---|---|---|
| 1. Reserva por latitud, `base` | D − Dt con el mismo signo en 6 de 6, ≥ 0,10, control < mitad | **No se cumple:** −0,12 ± 0,07, negativo en 5 de 6, y sin estaciones −0,06 |
| 1. Reserva por latitud, `diacorto` | el mismo | **Se cumple:** −1,32 ± 0,06, 6 de 6; sin estaciones +0,07 |
| 2. Quintil que más hijos que crían deja | más bajo hacia el polo | **Desmentida la predicción:** en el polo gana el quintil de más reserva (en `base`, en 5 de 6; en `diacorto`, en 6 de 6) |
| 3. Dos jorobas | ≥ 50 % de las muestras y 20 puntos más que el testigo | **En ninguna franja** (el testigo tiene dos jorobas mucho más a menudo que el gen) |
| 4. Variedad (desv. de los testigos), ecuador / polo | ≥ 1,2 en 5 de 6 | **No se cumple:** `base` 1,21 de media, en 3 de 6; `diacorto` 1,27, en 4 de 6 |

Según la lectura fijada antes, que la diferencia se mantenga en `diacorto` apoya que no es la duración de la noche lo
que la produce. Esa lectura se quedaba corta, por lo que se ve a continuación.

### Qué se ve además (descriptivo o posterior)

- **En `base`, el gen solo sí cambia con la latitud en las 6 semillas** (D entre −0,19 y −0,36; sin estaciones, entre
  −0,15 y +0,11; los dos grupos no se solapan, permutación p = 2/924). El criterio no se cumplió porque el testigo,
  que deriva, hizo lo mismo en varias semillas (Dt de −0,54 a +0,09). Es un análisis **posterior** y no cambia el
  veredicto.
- **La diferencia no es «crías más baratas en los polos» en los dos casos.** Comparando con el mundo sin estaciones de
  la misma noche: con noches largas, el polo queda por debajo (71 frente a 97) y el ecuador igual (95 frente a 98);
  con noches cortas, el polo queda **igual** (41 frente a 37) y es el ecuador el que sube mucho (127 frente a 39).
- **Sin estaciones, el nivel de la reserva lo pone la noche:** 93-98 con noches de 50 ciclos y 33-39 con noches de 5.
- **Los testigos no son la referencia del cero que se esperaba:** la reserva acaba por encima de su testigo en unas
  condiciones (`base`, `sinest`) y por debajo en otras (`diacorto-sinest`, en las cuatro franjas).
- **No estaba asentado.** En `diacorto` la reserva del ecuador seguía subiendo al acabar (98 en los años 91-100, 131 en
  los 101-120), y sin estaciones con noches largas, también, más despacio. La del polo en `base` está en unas 70 desde
  el año 30.
- **El número de crías apenas depende de la reserva.** Entre los quintiles (reservas que difieren en un factor de 4 a
  9), las crías por organismo cambian como mucho un 20 %. La fracción que llega a criar sube con la reserva en las
  franjas altas. Las dos cifras mezclan el efecto del gen con el sitio y la fecha de nacimiento (los nacidos en
  primavera tienen más reserva y además crían mucho más), así que **no miden** qué reserva conviene.
- **En los polos, los nacidos en otoño no crían nunca** (0,000 en la franja del polo) y los de verano, poco: solo dejan
  descendencia los de primavera.
- **Los linajes sí escasean hacia los polos.** Nueve años después de marcarlos, en 100 organismos quedan 50 linajes
  distintos en el ecuador y 8 en el polo (`base`); sin estaciones, 50 y 46. Fundadores: 12 y 5 (sin estaciones, 15 y
  11). Eran medidas descriptivas, sin criterio; la medida que decidía (la variedad de los testigos) solo baja de 1,11 a
  0,93.

## Hallazgos

Sin revisar por Juan Luis. 6 semillas, tablero de 64 × 64, 120 años.

- **22.1.** Con noches cortas (5 ciclos), la reserva que se da a cada cría es tres veces mayor en el ecuador que en el
  polo (127 frente a 41), cosa que sin estaciones no pasa. Con noches de 50 ciclos la diferencia es menor (95 frente a
  71) y **no pasa el criterio fijado** (5 de 6 frente al testigo).
- **22.2.** La duración de la noche pone el nivel de la reserva donde no hay estaciones (33-39 con noches de 5 ciclos,
  93-98 con 50), pero no explica la diferencia por latitud, que es mayor con la noche corta.
- **22.3.** No conviven dos estrategias: en ninguna franja ni condición el reparto de la reserva tiene dos jorobas más
  a menudo que su testigo.
- **22.4.** Donde la tierra se vacía cada año quedan muchos menos linajes (8 frente a 50 en 100 organismos, nueve años
  después), pero la variedad de los genes neutros baja poco y no pasa el criterio (razón ecuador/polo 1,21, en 3 de 6).

### Lo que es hipótesis, sin medir

- Con noches cortas, la reserva del ecuador puede subir por el **invierno flaco** de las latitudes bajas: a 22° el
  día baja al 44 % y hace falta un 42 % para cubrir el gasto. No es lo mismo que el vaciado, y este diseño no los
  separa.
- El número de crías apenas depende de la reserva probablemente porque lo que limita es **el sitio libre** y no la
  energía. Si es así, no se cumple el supuesto del modelo clásico de Smith y Fretwell (1974), que reparte una energía
  fija entre las crías.

## Cómo repetirlo

Desde la raíz del repositorio (unas 2 horas con 6 hilos):

```
bash experimentos/22-crias-baratas-o-caras/lanza.sh      # si se corta, la misma orden: salta las terminadas
node herramientas/resumen-crias.mjs
node herramientas/posterior-crias.mjs      # análisis posteriores y gráficas
```

Las corridas guardadas están comprimidas (`resultados/corridas/*.json.gz`) y las dos herramientas las leen así.
`lanza.sh` solo salta las que encuentre sin comprimir: repetido sobre este árbol, vuelve a simular las 24.
`parametros.json` lleva ya el tablero de 64 × 64 y los testigos, así que la app abre la condición `base`; la tanda se
corrió pasando esos mismos valores como argumentos.

## Decisiones tomadas

| Decisión | Quién |
|---|---|
| Sin reglas nuevas; control sin estaciones; al menos 6 semillas | la coordinadora de la jornada, 2026-12-26, sin revisar por Juan Luis |
| Base = experimento 1; tablero 64 × 64; 120 años; testigos gratis; criterios numéricos | Claude, 2026-12-26, sin revisar por Juan Luis |
| Variante `diacorto` en vez de `costeCriaFijo=5`, D − Dt en 6 de 6, una sola medida de variedad | revisor independiente y coordinadora; aplicado por Claude, 2026-12-26, sin revisar por Juan Luis |
