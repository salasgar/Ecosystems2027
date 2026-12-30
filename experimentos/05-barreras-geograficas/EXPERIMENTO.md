# Experimento 5: barreras geográficas

**Estado (2026-12-30): terminado. Las dos tandas, corridas y analizadas; las conclusiones las redactó Claude y se dieron por
buenas el 2026-12-30 (Juan Luis dejó la decisión en sus manos).** Las cifras de «Piloto» son de una sola semilla y dos años: sirven para elegir tamaños y
duraciones, no como resultado.

La pregunta es de Juan Luis (nota del 2026-12-09, `notas/Barreras geográficas/`):

> Si divido el ecosistema en regiones semiaisladas, ¿se vuelve el ecosistema más estable o más inestable? ¿Favorecen las
> barreras geográficas la deriva genética?

## Respuesta corta

- **¿Más estable o más inestable?** Depende del mundo, y en general **no más estable**. En 40 años no se extingue nada, con
  barreras ni sin ellas, así que «tardar más en extinguirse» no se ha podido medir. En cuanto a convivir muchas estrategias:
  sin estaciones, las barreras no cambian casi nada (un 6 % más, y solo con las regiones más pequeñas y cerradas); con
  estaciones, el tablero dividido acaba con **bastantes menos estrategias**: 5,0 en vez de 8,2 con regiones de 16, en las
  seis semillas, y 5,2 en vez de 8,2 con regiones de 8, en cinco de seis.
- **¿Favorecen la deriva?** **Sí, en el sentido acordado (que las regiones se separen entre sí)**: en las 60 parejas de
  simulaciones, las regiones acaban más distintas con barreras en los genes que no hacen nada. Pero la mayor parte de esa
  diferencia está ya en el año 1: la ponen los fundadores que tocan a cada región. Después, sin estaciones, la diferencia
  no crece; con estaciones sí, porque las barreras conservan la separación mientras que sin ellas se va borrando.

## Preguntas

1. **Estabilidad.** Con barreras, ¿conviven más estrategias distintas y tardan más en desaparecer?
2. **Permeabilidad.** ¿Cómo cambia la respuesta de barreras con muchos huecos a barreras con pocos?
3. **Cantidad.** ¿Y con más o menos barreras?
4. **Deriva.** Con barreras, ¿se separan más unas regiones de otras en los genes que no hacen nada?

## El modelo

El del [experimento 6](../06-ataque-fotosintesis-defensa/EXPERIMENTO.md) (ataque, fotosíntesis y defensa que suman 100;
solo errantes) con dos cambios:

- **Barreras.** Casillas prohibidas. `saltarBarreras = no` y `criasTrasBarrera = no`: ni los saltos ni las crías cruzan
  una pared; solo se pasa por los huecos. Sí se puede atacar a un vecino en diagonal junto a la esquina de una pared.
- **Un testigo por gen, gratis** (`testigos = cinco`, `costeTestigos = no`). Mutan igual que su gen y no hacen nada: miden
  la deriva. Como gastan números al azar, la simulación sin barreras no es, número a número, la del experimento 6.
  El testigo de la fidelidad no se usa, porque solo lo tienen los herederos.

### Las barreras

Cuadrículas de paredes de una casilla de grosor, con huecos de una casilla. Cambian dos cosas por separado:

| | Hueco 4 % | Hueco 8 % | Hueco 16 % |
|---|---|---|---|
| **Regiones de 32** (8 regiones, 380 casillas de pared) | 15 huecos | 30 | 61 |
| **Regiones de 16** (32 regiones, 872 casillas de pared) | 35 | 70 | 140 |
| **Regiones de 8** (128 regiones, 1808 casillas de pared) | imposible | 145 | 289 |

Más el **control: el tablero sin barreras**. Son 9 disposiciones.

- El hueco es el tanto por ciento de **todas** las casillas de pared, repartido al azar.
- **Todo el tablero es un único ecosistema**: de cualquier región se llega a cualquier otra, aunque sea dando un rodeo.
  Por eso no hay cuadrículas cerradas, y por eso falta la de regiones de 8 con el 4 %: unir 128 regiones pide al menos
  127 huecos, un 7 %. La del 8 % está casi en el mínimo.
- Cada semilla de la simulación tiene su propio reparto de huecos: `barreras/r<lado>-h<hueco>-s<semilla>.txt`.
- [barreras.txt](barreras.txt) es una copia de `r16-h08-s1.txt`. Es la que carga la app con el experimento, y también las
  herramientas si no se les dice otra cosa: **el control necesita `--barreras ninguna`**.

## Qué se mide (fijado antes de correr)

Cada 30 días, y siempre con las mismas regiones en el tablero con barreras y en el control, sin contar en ninguno de los
dos a los organismos que están en sitio de pared. El control se mide tres veces, con regiones de 32, de 16 y de 8.

**Estrategias.** Cada organismo cae en una clase según su reparto: ataque y defensa en tramos de 10 unidades (la
fotosíntesis es el resto). Con la distribución entre clases se calcula el *número efectivo de estrategias*: la exponencial
de la entropía de Shannon. Vale 1 si todos son de la misma clase y k si hay k clases igual de abundantes.

| Medida | Qué dice |
|---|---|
| **Estrategias en el tablero** (principal de la pregunta 1) | número efectivo con todos los organismos juntos, media de los últimos 10 años |
| Estrategias por región | lo mismo dentro de cada región, promediado. Si el tablero gana y la región pierde, la convivencia viene de que cada región se queda con lo suyo |
| **Duración de cada tipo** | año en que planta, cazador, acorazado y mixto (los tipos de `herramientas/capacidades.mjs`) bajan del 0,1 % de la población y no vuelven a superarlo |
| Extinciones de la población | en el experimento 6 no hubo ninguna en 130 ejecuciones con luz fija (la base sin día ni noche, en `main`; las 52 que se citaban aquí eran de la base anterior); se anota si la hay |
| Muertes por depredación, por organismo y año | si las barreras acortan o alargan la llegada de la «paz armada» |

**Deriva.** Para cada testigo (velocidad, y los logaritmos de capacidad, umbral y reserva), la *separación entre regiones*:
la parte de la varianza que está entre regiones y no dentro de ellas (componentes de la varianza, corregida por el
número de organismos de cada región). Va de 0, todas iguales, a 1.

- **Principal de la pregunta 4:** media de los cuatro testigos en el año 40, con barreras menos sin ellas.
- Se da también en los años 1, 10, 20 y 30. **Lo que ya está en el año 1 es efecto de los fundadores del arranque; lo que
  crece después es deriva.** Se informan por separado.
- La misma medida con los genes de verdad (velocidad, capacidad, umbral, reserva, ataque y defensa): si un gen se separa
  menos que su testigo, la selección lo sujeta igual en todas las regiones.

**Comparaciones.** Cada disposición contra el control con la misma semilla: diferencia por semilla, media e intervalo entre
semillas. Con 6 semillas, solo se llama efecto a lo que va en el mismo sentido en las seis (prueba de los signos,
p = 0,03). Son 8 comparaciones por medida: lo que salga en una sola disposición aislada se trata como indicio.

## Las dos tandas

1. **Con los parámetros de la ficha 6** ([parametros.json](parametros.json)): 128 × 64, luz uniforme de 4, sin estaciones
   ni latitud. Todas las regiones reciben lo mismo, así que lo que las separe no puede ser el clima. 9 disposiciones,
   semillas 1-6, 40 años.
2. **Con los que Juan Luis guardó el 2026-12-25 a las 00:47** ([parametros-tanda-2.json](parametros-tanda-2.json)):
   228 × 164, luz de 8 según la altura del sol, inclinación 10, parentesco y dos tipos de ataque con un gen que elige.
   Solo el control y las disposiciones más interesantes de la primera. Aquí las regiones de latitudes distintas tienen
   climas distintos: la separación de los genes puede ser adaptación, y hay que compararla con la de los testigos.
   Con cinco cifras en el reparto, las clases de estrategia son tramos de 20 unidades de los dos ataques y las dos
   defensas. Los cuatro tipos se deciden con la suma de los dos ataques y la de las dos defensas, y la separación se da
   también para el segundo ataque y la segunda defensa.

**Cuáles son las más interesantes** (regla fijada de antemano): la disposición que más se aleja del control en estrategias
en el tablero, la que más se aleja en separación de los testigos y, si es la misma, la segunda en separación.

**Aplicada a la primera tanda (2026-12-26): salen regiones de 8 con hueco del 8 % (`r08-h08`) y regiones de 16 con hueco
del 4 % (`r16-h04`).** La `r08-h08` es la que más se aleja en las dos medidas (+0,30 estrategias en el tablero y +0,30 de
separación de los testigos en el año 40), así que entra la segunda en separación: `r16-h04`, con +0,2326, casi empatada
con `r08-h16`, +0,2318 (la diferencia es cien veces menor que el intervalo). La regla da `r16-h04`, que además es de otro
tamaño de región. En 228 × 164 la cuadrícula de 8 tiene 609 regiones y 699 huecos (el mínimo para unirlas son 608): como
en la primera tanda, casi en el mínimo. La de 16 tiene 140 regiones y 169 huecos. Mapas en `barreras-tanda-2/`.

## Cómo repetirlo

```
node experimentos/05-barreras-geograficas/hacer-barreras.mjs      # rehace los 48 mapas de barreras/
```

**Tanda 1** (9 disposiciones, 6 semillas, 40 años; salida en `resultados/tanda-1/`). Una disposición, por ejemplo `r16-h08`
(`--lados` es el de la disposición: `r32` → 32, `r16` → 16, `r08` → 8):

```
node herramientas/regiones.mjs --parametros experimentos/05-barreras-geograficas/parametros.json \
  --barreras "experimentos/05-barreras-geograficas/barreras/r16-h08-s{s}.txt" --lados 16 \
  --semillas 1,2,3,4,5,6 --anios 40 --muestra 30 --hilos 6 \
  --estado /tmp/eco5-estado/r16-h08 --limite-minutos 8 \
  --salida experimentos/05-barreras-geograficas/resultados/tanda-1/r16-h08
```

Sale con código 3 si se para por el límite de tiempo: repetir la misma orden hasta que salga 0. Una carpeta de `--estado`
por disposición. El control: `--barreras ninguna --lados 32,16,8` y `--salida .../control` (su `.csv` va comprimido, `.csv.gz`).
Corridas con el commit `127da92` (`regiones.mjs` cambió en `68a7012`, sin efecto en la salida con un solo tipo de ataque).

**Análisis:** `node experimentos/05-barreras-geograficas/analisis/analiza.mjs --tanda 1 > experimentos/05-barreras-geograficas/analisis/tanda-1.md`
(con `--tanda 2`, lo mismo para la segunda). Las gráficas de la descripción:
`node experimentos/05-barreras-geograficas/analisis/graficas.mjs`. Los mapas, con la misma orden para cada tablero
(tanda 1: semilla 1, año 5, `--escala 4`; tanda 2, con `parametros-tanda-2.json`: semilla 2, año 3, `--escala 3`):

```
node herramientas/capturas.mjs --parametros experimentos/05-barreras-geograficas/parametros.json --semilla 1 \
  --fechas 5 --color rgb --escala 4 --barreras experimentos/05-barreras-geograficas/barreras/r08-h08-s1.txt \
  --salida experimentos/05-barreras-geograficas/imagenes/sin-estaciones-r08-h08
```

**Tanda 2** (control y dos disposiciones, 6 semillas, 40 años; salida en `resultados/tanda-2/`). Los mapas, de 228 × 164:

```
node experimentos/05-barreras-geograficas/hacer-barreras.mjs --columnas 228 --filas 164 --lados 8 --huecos 8 \
  --carpeta experimentos/05-barreras-geograficas/barreras-tanda-2
node experimentos/05-barreras-geograficas/hacer-barreras.mjs --columnas 228 --filas 164 --lados 16 --huecos 4 \
  --carpeta experimentos/05-barreras-geograficas/barreras-tanda-2
```

Las tres corridas. **Siempre con `--barreras`**: el `barreras.txt` de la carpeta es de 128 × 64 y no vale aquí.

```
node herramientas/regiones.mjs --parametros experimentos/05-barreras-geograficas/parametros-tanda-2.json \
  --barreras ninguna --lados 16,8 \
  --semillas 1,2,3,4,5,6 --anios 40 --muestra 30 --hilos 6 \
  --estado /tmp/eco5-estado-t2/control --limite-minutos 8 \
  --salida experimentos/05-barreras-geograficas/resultados/tanda-2/control

node herramientas/regiones.mjs --parametros experimentos/05-barreras-geograficas/parametros-tanda-2.json \
  --barreras "experimentos/05-barreras-geograficas/barreras-tanda-2/r08-h08-s{s}.txt" --lados 8 \
  --semillas 1,2,3,4,5,6 --anios 40 --muestra 30 --hilos 6 \
  --estado /tmp/eco5-estado-t2/r08-h08 --limite-minutos 8 \
  --salida experimentos/05-barreras-geograficas/resultados/tanda-2/r08-h08

node herramientas/regiones.mjs --parametros experimentos/05-barreras-geograficas/parametros-tanda-2.json \
  --barreras "experimentos/05-barreras-geograficas/barreras-tanda-2/r16-h04-s{s}.txt" --lados 16 \
  --semillas 1,2,3,4,5,6 --anios 40 --muestra 30 --hilos 6 \
  --estado /tmp/eco5-estado-t2/r16-h04 --limite-minutos 8 \
  --salida experimentos/05-barreras-geograficas/resultados/tanda-2/r16-h04
```

Como en la primera: código 3 si se para por tiempo, y se repite la misma orden hasta que salga 0.

Corridas hechas el 2026-12-26 con el commit `9952644` (tarea 09): control `29517db`, `r08-h08` `da5665a`, `r16-h04` `b87930e`. Salida: `resultados/tanda-2/` (los `.csv` van comprimidos, `.csv.gz`). Tiempo real: unos 5 años por tramo de 8 min con las seis semillas a la vez, es decir unos 60 min por disposición (≈ 90 s por año con las seis, ≈ 15 s por año y semilla), menos que los 75 min previstos. Ninguna extinción.

**Cuánto tarda** (medido el 2026-12-26, máquina sin otra carga, 6 hilos con `nice 10`, control con regiones de 16): los
dos primeros años, 102 y 112 s con las seis semillas a la vez. La misma medida con la tanda 1 dio 26 y 29 s, y su media en
los 40 años fue de unos 25 s por año: los primeros años no engañan. Son unos 110 s por año, unos 75 minutos por
disposición y **unas 3,7 horas la tanda**, por debajo de las 6: no se recortan años. Es unas 4,4 veces la tanda 1: 4,6
veces más casillas y 1,8 veces más días por año (656 frente a 356), pero la mitad de ciclos por día (50 frente a 100) y el
tablero sin llenar (entre 13 000 y 29 000 organismos en 37 392 casillas en los dos primeros años, subiendo y bajando con
las estaciones, y mucha depredación: entre 75 y 171 muertes por organismo y año según la semilla, frente a menos de 1 en
la tanda 1). Si el ecosistema cambia de régimen más adelante, puede tardar más o menos.

**En la app:** «Importar parámetros» con `parametros.json`, «Importar barreras» con cualquiera de los mapas, y «Reiniciar».

## Resultados de la primera tanda (2026-12-26)

Corridas por la tarea 07 con el commit `127da92`: 8 disposiciones y el control, semillas 1-6, 40 años
(`resultados/tanda-1/`). Todas las cifras de esta sección salen de
`node experimentos/05-barreras-geograficas/analisis/analiza.mjs --tanda 1`; su salida entera, con la diferencia de cada
semilla, está en [analisis/tanda-1.md](analisis/tanda-1.md). «Diferencia»: disposición menos control, con la misma semilla
y medidas con las mismas regiones; media ± intervalo del 95 % y, entre paréntesis, en cuántas semillas sale positiva y en
cuántas negativa. **Efecto** solo si van las seis en el mismo sentido.

**Ninguna extinción** en las 54 simulaciones. Es lo esperable: con esta base (luz fija, sin día ni noche) el experimento 6
no tuvo ninguna en 130 ejecuciones (`git show main:experimentos/06-ataque-fotosintesis-defensa/EXPERIMENTO.md`, hallazgo
1). El control reproduce el 6 con luz 4: reparto A / F / D de 6,36 / 63,6 / 30,1 en los últimos 10 años (allí, 6,42 /
63,8 / 29,7), y la depredación se apaga en 3-5 años.

**El tablero está lleno en todas.** La población de los últimos 10 años es exactamente el número de casillas libres, en
las seis semillas: 8 192 sin barreras, y con barreras 8 192 menos las casillas de pared sin hueco (de 319 menos con
regiones de 32 y hueco del 16 % a 1 663 menos con regiones de 8 y hueco del 8 %).

### Pregunta 1: estabilidad

Estrategias (número efectivo), media de los últimos 10 años. Control: 4,73 en el tablero; por región, 4,63, 4,37 y 3,70
con regiones de 32, 16 y 8.

| Disposición | En el tablero | Diferencia | Por región | Diferencia |
|---|---:|---:|---:|---:|
| Regiones de 32, hueco 4 % | 4,74 | +0,003 ± 0,095 (3+ 3−) | 4,60 | −0,035 ± 0,09 (2+ 4−) |
| Regiones de 32, hueco 8 % | 4,75 | +0,014 ± 0,18 (3+ 3−) | 4,62 | −0,008 ± 0,16 (2+ 4−) |
| Regiones de 32, hueco 16 % | 4,78 | +0,05 ± 0,087 (4+ 2−) | 4,66 | +0,027 ± 0,08 (4+ 2−) |
| Regiones de 16, hueco 4 % | 4,75 | +0,023 ± 0,076 (4+ 2−) | 4,22 | −0,15 ± 0,10 (1+ 5−) |
| Regiones de 16, hueco 8 % | 4,71 | −0,021 ± 0,15 (2+ 4−) | 4,17 | **−0,20 ± 0,16 (0+ 6−)** |
| Regiones de 16, hueco 16 % | 4,75 | +0,02 ± 0,16 (3+ 3−) | 4,29 | −0,085 ± 0,15 (2+ 4−) |
| Regiones de 8, hueco 8 % | 5,03 | **+0,30 ± 0,065 (6+ 0−)** | 3,30 | **−0,40 ± 0,06 (0+ 6−)** |
| Regiones de 8, hueco 16 % | 4,85 | +0,12 ± 0,13 (5+ 1−) | 3,32 | **−0,38 ± 0,049 (0+ 6−)** |

- **Más estrategias en el tablero solo con las regiones más pequeñas y menos huecos** (regiones de 8, hueco 8 %): +0,30,
  un 6 % más, en las seis semillas. Con hueco del 16 %, +0,12 en cinco de seis (indicio). Con regiones de 16 o de 32, nada.
- Por región hay **menos** estrategias que en las mismas regiones del control. Es el caso que «Qué se mide» dejó previsto:
  el tablero gana y la región pierde, así que lo que convive de más convive porque cada región se queda con lo suyo.
- **Duración de los tipos: no sale nada.** Aquí casi todos son «mixtos» (F la mayor, pero por debajo de 80): entre el 97
  y el 99,8 % al final. Las plantas (entre el 0,2 y el 3 % al final) y los mixtos no bajan del 0,1 % en ninguna simulación. Cazadores y acorazados
  desaparecen en los primeros años con barreras y sin ellas (control: años 2,1 y 2,4 de media; con barreras, entre 0,9 y
  10 de media, pero en ninguna disposición van las seis semillas en el mismo sentido).
- **Depredación: las barreras suavizan la guerra del principio.** De 0 a 40 años hay 0,92 muertes por depredación por
  organismo y año sin barreras; con barreras, menos en todas las disposiciones, y en las seis semillas con regiones de 8
  (0,23; −0,69 ± 0,27) y con regiones de 16 y huecos del 4 y del 8 % (0,33 y 0,42). Casi todo es de los cinco primeros
  años: 7,2 sin barreras, 1,4-1,6 con regiones de 8.
- *Exploratorio:* **pero alargan la guerra.** Sin barreras, la depredación cae de unas 25 muertes por organismo en el
  primer año a 0,02 hacia el quinto y se queda ahí: ningún año pasa de 0,1 después del quinto, en ninguna semilla. Con
  barreras el primer año es mucho más suave (unas 6 muertes por organismo con regiones de 8, de 10 a 16 con regiones de
  16 y de 20 a 23 con regiones de 32), pero siguen brotes durante años: con regiones de 8 y hueco del 8 %, entre 3 y 8
  años por semilla pasan de 0,1 después del quinto. La última vez que un año pasa de 0,1 muertes por organismo es más tarde que en el control en las
  seis semillas con la barrera menos permeable de cada tamaño (regiones de 32 y 16 con hueco del 4 %; de 8 con el 8 %):
  de 17 a 25 años más tarde de media. De los años 20 a 40 hay más depredación con regiones de 8 y hueco del 8 % y con
  regiones de 16 y hueco del 4 % (+0,018, seis de seis), aunque sigue siendo muy poca (0,04).

### Pregunta 4: deriva

Separación de los testigos (media de los cuatro) entre regiones:

| Tablero | Año 1 | Año 40 | Diferencia en el año 1 | Diferencia en el año 40 (principal) |
|---|---:|---:|---:|---:|
| Sin barreras, regiones de 32 | 0,20 | 0,16 | | |
| Regiones de 32, hueco 4 % | 0,33 | 0,25 | +0,13 ± 0,093 (5+ 1−) | **+0,082 ± 0,055 (6+ 0−)** |
| Regiones de 32, hueco 8 % | 0,35 | 0,29 | +0,15 ± 0,084 (5+ 1−) | **+0,12 ± 0,061 (6+ 0−)** |
| Regiones de 32, hueco 16 % | 0,27 | 0,23 | +0,072 ± 0,057 (5+ 1−) | **+0,062 ± 0,035 (6+ 0−)** |
| Sin barreras, regiones de 16 | 0,31 | 0,25 | | |
| Regiones de 16, hueco 4 % | 0,62 | 0,49 | **+0,31 ± 0,071 (6+ 0−)** | **+0,23 ± 0,066 (6+ 0−)** |
| Regiones de 16, hueco 8 % | 0,51 | 0,42 | **+0,19 ± 0,039 (6+ 0−)** | **+0,16 ± 0,076 (6+ 0−)** |
| Regiones de 16, hueco 16 % | 0,45 | 0,38 | **+0,14 ± 0,02 (6+ 0−)** | **+0,12 ± 0,022 (6+ 0−)** |
| Sin barreras, regiones de 8 | 0,45 | 0,37 | | |
| Regiones de 8, hueco 8 % | 0,76 | 0,67 | **+0,31 ± 0,05 (6+ 0−)** | **+0,30 ± 0,045 (6+ 0−)** |
| Regiones de 8, hueco 16 % | 0,65 | 0,60 | **+0,21 ± 0,05 (6+ 0−)** | **+0,23 ± 0,037 (6+ 0−)** |

- **Con barreras las regiones se separan más, en las 8 disposiciones y en las 48 parejas de simulaciones**: de +0,06 a
  +0,30 en el año 40.
- **Pero es efecto de los fundadores, no deriva.** La diferencia con el control ya está casi entera en el año 1, y después
  no crece. La separación **baja** del año 1 al 40 en los 54 tableros, con barreras y sin ellas (sin barreras, de −0,036 a
  −0,078 según el tamaño de región), y con barreras baja lo mismo o más: −0,073 ± 0,03 más que el control con regiones
  de 16 y hueco del 4 %, en las seis semillas; en las demás disposiciones, sin efecto.
- Sin barreras ya hay separación (de 0,16 a 0,37 en el año 40): las crías nacen junto a sus padres, y vecinos de casilla
  son parientes. Las barreras la suben por encima de eso.
- **Genes de verdad.** Con barreras se separan más que sin ellas (con regiones de 8, los seis genes en las seis semillas;
  con regiones de 32, casi ninguno), pero menos que sus testigos: la velocidad y la capacidad, en casi todos los tableros
  y también sin barreras (de −0,06 a −0,31; la selección las sujeta igual en todas las regiones). El umbral y la reserva se
  separan como sus testigos sin barreras y algo menos con algunas barreras (tabla «Genes de verdad frente a su testigo»
  de `analisis/tanda-1.md`). El ataque y la defensa, que no tienen testigo con que compararlos, se separan poco sin
  barreras (0,10 y 0,14 en el año 40, con regiones de 8) y más con ellas (0,23 y 0,33 con regiones de 8 y hueco del 8 %).

### Pregunta 2: permeabilidad (huecos, con el mismo tamaño de región)

Comparación limpia: de un hueco a otro la pared cambia en menos del 2 % del tablero.

- **Menos huecos, más separación**, sobre todo en el año 1: con regiones de 16, hueco 4 % menos hueco 16 %, +0,17 en el
  año 1 y +0,11 en el año 40; hueco 4 % menos 8 %, +0,068 en el año 40; con regiones de 8, hueco 8 % menos 16 %, +0,067.
  Todas en las seis semillas. Con regiones de 32 no sale (cinco de seis como mucho).
- **Estrategias: solo con regiones de 8** cambia algo: con hueco del 8 %, +0,19 ± 0,092 en el tablero frente al hueco del
  16 %, en las seis semillas. Con 16 y 32, nada.
- Depredación de 0 a 40 años, de menos a más huecos: 0,33 / 0,42 / 0,53 con regiones de 16 y 0,67 / 0,70 / 0,85 con
  regiones de 32 (sin barreras, 0,92). Va en orden, pero las diferencias entre huecos no llegan a seis de seis.

### Pregunta 3: cantidad (tamaños de región, con el mismo hueco)

Comparación no del todo limpia: más barreras es también menos sitio (las de 8 quitan un 20 % del tablero; las de 32, un 4 %).

- **Regiones más pequeñas, más separación**: 8 frente a 32, +0,37 y +0,38 en el año 40; 8 frente a 16, +0,22 y +0,25; 16
  frente a 32, de +0,13 a +0,24. Seis de seis en todas salvo 16 frente a 32 con hueco del 8 % (cinco de seis).
- **Regiones más pequeñas, menos estrategias por región** (seis de seis en todas las comparaciones; de 32 a 8, −1,3).
- **En el tablero, más estrategias solo con regiones de 8 y hueco del 8 %**: +0,29 frente a regiones de 32 y +0,32 frente a
  16, seis de seis. Con hueco del 16 % las diferencias entre tamaños no llegan a seis de seis.
- **Regiones más pequeñas, menos depredación** de 0 a 40 años: seis de seis en cinco de las siete comparaciones (de −0,20
  a −0,61 muertes por organismo y año).

### Hipótesis (no medidas)

- **Por qué baja la separación.** Los fundadores dejan a cada región con su media; después la mutación añade variedad
  dentro de cada región y los que cruzan por los huecos mezclan las medias. La separación tendería a un equilibrio entre
  las dos cosas. En 40 años no ha llegado: no se sabe si en el equilibrio las barreras la dejarían por encima del control
  ni cuánto. Haría falta correr mucho más tiempo.
- **Por qué hay más estrategias en el tablero con regiones de 8.** Cada región se queda con lo que tenía y en el tablero se
  suman. Que con el mismo tamaño el hueco del 8 % dé más que el del 16 % apunta a que es el aislamiento y no solo el sitio
  que se quita.
- **Por qué la guerra es más suave y más larga.** Una pared corta el avance de quien ataca: cada región tiene su guerra,
  pequeña, y la paz llega a cada una a su tiempo; de vez en cuando uno cruza un hueco y empieza un brote en la región de al
  lado.

### Lo que no sale

- Ninguna disposición cambia la duración de los tipos, y ninguna simulación se extingue: en esta base, la estabilidad en
  ese sentido no tiene margen para cambiar.
- Con regiones de 32 no cambia nada salvo la separación (pequeña) y la depredación del principio (sin llegar a seis de seis).
- No hay deriva que se acumule después del año 1.

## Resultados de la segunda tanda (corrida el 2026-12-26, analizada el 2026-12-29)

Control y dos disposiciones, semillas 1-6, 40 años, tablero de 228 × 164 con estaciones, latitud, parentesco y dos tipos de
ataque (`resultados/tanda-2/`). Todas las cifras, en [analisis/tanda-2.md](analisis/tanda-2.md); las mismas reglas que en
la primera: diferencia con el control de la misma semilla, y **efecto** solo si van las seis en el mismo sentido.

**Es otro mundo que el de la primera tanda.** Aquí la paz no llega: el control tiene 43 muertes por depredación por
organismo y año (0,92 en la primera), y sigue por 24 entre los años 20 y 40. **Ninguna extinción** en las 18 simulaciones.

### Pregunta 1: estabilidad

Estrategias (número efectivo), media de los últimos 10 años:

| Disposición | En el tablero | Control | Diferencia | Por región | Control | Diferencia |
|---|---:|---:|---:|---:|---:|---:|
| Regiones de 16, hueco 4 % | 5,04 | 8,21 | **−3,18 ± 1,98 (0+ 6−)** | 1,28 | 3,06 | **−1,77 ± 0,23 (0+ 6−)** |
| Regiones de 8, hueco 8 % | 5,22 | 8,20 | −2,98 ± 1,97 (1+ 5−) | 1,09 | 2,30 | **−1,21 ± 0,14 (0+ 6−)** |

- **Con barreras hay menos estrategias en todo el tablero**, lo contrario que en la primera tanda. Con regiones de 16 es un
  efecto (seis de seis); con regiones de 8, un indicio (cinco de seis: la semilla 1 acaba con 0,72 más que su control).
- **Cada región se queda casi con una sola estrategia**: 1,09 con regiones de 8 y 1,28 con regiones de 16.
- *Exploratorio:* **sin barreras la variedad crece con los años y con ellas baja.** El primer año están parecidos (5,8 sin
  barreras; 6,4 y 6,0 con ellas). El control sube hasta 8,2 en la última década; con barreras se baja a 5,2 y 5,0.
- **Tipos.** Los cazadores acaban por debajo del 0,1 % en tres de seis semillas con regiones de 8 y en dos de seis con
  regiones de 16; en el control, en ninguna. No llega a efecto. Acorazados y mixtos no bajan en ninguna; las plantas
  desaparecen casi siempre, también sin barreras.
- **Depredación.** Con regiones de 8 baja de 43 a 11 muertes por organismo y año, en las seis semillas. Con regiones de 16,
  a 28, pero solo en cuatro de seis. La «paz armada» no se alcanza ni con barreras ni sin ellas.
- *Exploratorio:* **hay menos organismos de los que explica el sitio perdido.** Las paredes quitan el 11 % del tablero con
  regiones de 16 y el 21 % con regiones de 8; la población baja un 16 % y un 24 %, en las seis semillas.

### Pregunta 4: deriva

| Tablero | Año 1 | Año 40 | Diferencia en el año 1 | Diferencia en el año 40 (principal) | Lo que crece la diferencia |
|---|---:|---:|---:|---:|---:|
| Sin barreras, regiones de 16 | 0,48 | 0,37 | | | |
| Regiones de 16, hueco 4 % | 0,88 | 0,91 | **+0,40 ± 0,098 (6+ 0−)** | **+0,54 ± 0,11 (6+ 0−)** | **+0,14 ± 0,065 (6+ 0−)** |
| Sin barreras, regiones de 8 | 0,62 | 0,47 | | | |
| Regiones de 8, hueco 8 % | 0,91 | 0,95 | **+0,30 ± 0,098 (6+ 0−)** | **+0,48 ± 0,12 (6+ 0−)** | **+0,18 ± 0,081 (6+ 0−)** |

- **Las regiones se separan mucho más que sin barreras**, en las 12 parejas, y más que en la primera tanda: casi toda la
  variación de los testigos está entre regiones y casi nada dentro.
- **Casi todo lo ponen otra vez los fundadores** (entre el 60 y el 75 % de la diferencia del año 40 está ya en el año 1),
  **pero aquí la diferencia sí crece después**, en las seis semillas. Crece sobre todo porque sin barreras la separación
  baja (−0,11 y −0,14, seis de seis) y con ellas se conserva: +0,041 con regiones de 8 (seis de seis) y +0,028 con
  regiones de 16 (cuatro de seis). Con 0,9 en el año 1 queda poco margen para subir.
- **¿Se adapta cada región a su clima? No se ve en los genes que tienen testigo.** Ninguno de los cuatro (velocidad,
  capacidad, umbral y reserva) se separa más que su testigo con barreras; la reserva se separa menos (−0,27 y −0,10, seis de
  seis).
- **¿Y en ataque y defensa?** *Exploratorio*, porque no tienen testigo propio y se comparan con la media de los otros cuatro.
  Se separan muchísimo más que sin barreras (de +0,53 a +0,70, seis de seis), pero casi lo mismo que los testigos: con
  regiones de 8, solo 0,02 más (los dos ataques, seis de seis; las dos defensas, cinco de seis); con regiones de 16, nada.
  Es decir: **las regiones acaban con estrategias distintas, pero con el azar de los fundadores basta para explicar casi
  toda la diferencia.** En la primera tanda era al revés: el ataque y la defensa se separaban bastante *menos* que los
  testigos (de −0,21 a −0,44, seis de seis en todas las disposiciones), porque la selección llevaba a todas las regiones
  hacia el mismo reparto.

### Preguntas 2 y 3: permeabilidad y cantidad

Esta tanda no las contesta: las dos disposiciones cambian a la vez el tamaño y el hueco.

### Qué regiones acaban con estrategias más distintas (para el experimento 15)

Separación del ataque y de la defensa en el año 40, menos la del control:

- **Primera tanda** (la de `parametros.json`): `r08-h08` (+0,12 y +0,20) y `r08-h16` (+0,09 y +0,14), las dos en las seis
  semillas. La `r16-h04` se queda en +0,022 y +0,042, cinco de seis.
- **Segunda tanda**: `r08-h08` y `r16-h04`, de +0,53 a +0,70 en los cuatro genes, seis de seis.

### Hipótesis (no medidas)

- **Por qué hay menos estrategias con estaciones y barreras.** En una región pequeña cabe poco más que un linaje: el que
  gana se la queda entera, y lo que se pierde no vuelve hasta que alguien cruza un hueco. Sin barreras, atacantes y
  defensores se encuentran por todo el tablero y siempre queda sitio donde una estrategia rara tiene ventaja.
- **Por qué en la primera tanda no pasaba.** Allí el tablero está lleno, casi nadie come a nadie y todas las regiones
  acaban con repartos parecidos, así que aislar solo añade un poco de variedad.
- **Por qué con estaciones se conserva la separación.** Si cada invierno se vacían regiones enteras, las repueblan unos
  pocos del lado, y cada una vuelve a empezar con un solo linaje.

### Lo que no se puede decir

- Qué parte del cambio es por el clima y cuál por lo demás: entre las dos tandas cambian a la vez el tamaño del tablero, la
  luz, el parentesco y los tipos de ataque. «Con estaciones» es un nombre corto para todo eso.
- Si las regiones de una misma latitud se parecen más entre sí: los resultados guardan medias de todas las regiones, no los
  datos de cada una. En el mapa de `r16-h04` (semilla 2, año 3) las del norte son casi todas más verdes, con más
  fotosíntesis, pero es un solo mapa: puede ser el clima o un mismo linaje que ha ido pasando de una a otra.
- Que las barreras quiten variedad solo por aislar: también quitan sitio, y en esta tanda hay menos organismos.

## Hallazgos

Los 1 a 5 son de la primera tanda; los 6 a 9, de la segunda. En `HALLAZGOS.md` están resumidos como 5.1 a 5.7.

1. **Las barreras separan las regiones, pero por los fundadores, no por deriva.** En el año 40 la separación de los testigos
   es mayor que sin barreras en las 8 disposiciones y en las seis semillas (de +0,06 a +0,30); casi toda esa diferencia ya
   está en el año 1, y después la separación baja, con barreras y sin ellas (`analisis/tanda-1.md`).
2. **Cuanto más aíslan, más separan**: menos huecos o regiones más pequeñas, más separación, en seis de seis en casi todas
   las comparaciones. El tamaño pesa más que el hueco.
3. **Más estrategias en todo el tablero solo con mucho aislamiento** (regiones de 8, hueco del 8 %: +0,30, un 6 %), y
   porque cada región se queda con lo suyo: dentro de cada región hay menos estrategias que sin barreras.
4. **Las barreras hacen la guerra del principio más suave y más larga.** Con regiones de 8, la depredación de los cinco
   primeros años baja de 7,2 a 1,4-1,6 muertes por organismo y año, en las seis semillas; pero la paz llega de 17 a 25 años más tarde con la barrera
   menos permeable de cada tamaño (exploratorio).
5. **Ninguna extinción y ningún cambio en los tipos**: con esta base, la estabilidad en el sentido de «tardar más en
   extinguirse» no se puede medir, porque nada se extingue.
6. **En el mundo con estaciones, las barreras quitan variedad.** Con regiones de 16 y hueco del 4 % conviven 5,0 estrategias
   en el tablero en vez de 8,2 (seis de seis semillas); con regiones de 8 y hueco del 8 %, 5,2 (cinco de seis). Es lo
   contrario del hallazgo 3 (`analisis/tanda-2.md`).
7. **Cada región se queda casi con una sola estrategia** (1,1-1,3, frente a 2,3-3,1 en las mismas regiones sin barreras;
   seis de seis).
8. **Las barreras conservan la separación entre regiones.** En ese mundo, la de los testigos se queda en 0,91-0,95, y sin
   barreras baja a 0,37-0,47. Entre el 60 y el 75 % de la diferencia la ponen los fundadores; el resto aparece después, en
   las seis semillas.
9. **Las regiones acaban con estrategias distintas, pero no hay señal clara de que sea por adaptarse a su clima**: el ataque
   y la defensa se separan casi lo mismo que los genes que no hacen nada (exploratorio).

## Piloto (2026-12-25; semilla 1, año 2)

| Tablero | Organismos | Separación de los testigos (de menor a mayor) | Sin barreras, mismas regiones | Estrategias en el tablero | Por región |
|---|---|---|---|---|---|
| Sin barreras | 8179 | — | — | 5,0 | 4,5 / 4,0 / 3,2 (regiones de 32, 16 y 8) |
| Regiones de 32, hueco 8 % | 7840 | 0,21 a 0,50 | 0,07 a 0,20 | 4,4 | 4,0 |
| Regiones de 16, hueco 4 % | 7355 | 0,56 a 0,73 | 0,17 a 0,34 | 4,7 | 3,4 |
| Regiones de 8, hueco 8 % | 6521 | 0,71 a 0,81 | 0,30 a 0,43 | 6,1 | 2,6 |

- La separación de los testigos es mayor con barreras, y casi toda está ya en el año 1.
- El número de estrategias no sube siempre: con una semilla solo es mayor con las regiones de 8.
- **Coste:** entre 35 y 43 segundos por año simulado y semilla, con la máquina muy cargada.
- **Por qué no se parte del experimento 4** (piloto de un año, semillas 1 y 2): tiene unos 80 herbívoros en todo el tablero.
  Con regiones cerradas de 32 o de 16 no queda ningún carnívoro y quedan entre 0 y 25 herbívoros.

## Decisiones

| Decisión | Quién | Por qué |
|---|---|---|
| La pregunta; barreras más y menos permeables, y más y menos barreras | Juan Luis, 2026-12-09 y 2026-12-25 | Es el experimento |
| Estable = tarda más en extinguirse y deja convivir muchas estrategias distintas | Juan Luis, 2026-12-25 | |
| Partir del experimento 6; primero sus parámetros y luego los de anoche | Juan Luis, 2026-12-25 | |
| Contar como «especies» solo las estrategias (reparto de ataque, fotosíntesis y defensa) | Juan Luis, 2026-12-25 | |
| Favorecer la deriva = que las regiones se separen entre sí | Juan Luis, 2026-12-25 | |
| Huecos del 4, 8 y 16 %, sueltos al azar, con todas las regiones unidas en un único ecosistema | Juan Luis, 2026-12-25 | |
| Sin nubes de puntos como control | Juan Luis, 2026-12-25 | Ver «Límites» |
| Regiones de 32, 16 y 8 | Claude; aceptado por Juan Luis | Dividen exactamente el tablero de 128 × 64 |
| Sin cuadrículas cerradas | Claude, revisable | Se sigue de «un único ecosistema» |
| Un reparto de huecos distinto por semilla | Claude, revisable | Que el resultado no dependa de un mapa concreto |
| Las opciones de saltar y criar a través, en «no» | Claude, revisable | Que solo se pase por los huecos |
| Las medidas concretas, 6 semillas y 40 años | Claude, revisable | Lo mismo que en el experimento 6; hay testigos para cuatro genes |
| Segunda tanda: `r08-h08` y `r16-h04` | La regla fijada de antemano, aplicada por Claude el 2026-12-26; revisable | `r16-h04` y `r08-h16` quedan casi empatadas en separación (0,2326 y 0,2318); la regla da la primera |
| «Paz armada»: desde el año en que todos los años tienen menos de 0,1 muertes por depredación por organismo | Claude, 2026-12-26; exploratorio | No estaba en «Qué se mide»; el umbral queda entre la depredación de fondo (0,02-0,04) y los brotes |
| Medidas añadidas al analizar la segunda tanda: estrategias por tramos de años, veces que el tablero tiene más estrategias que una región, y ataque y defensa frente a la media de los testigos | Claude, 2026-12-29; exploratorio | No estaban en «Qué se mide»; la última, porque el ataque y la defensa no tienen testigo |
| Dar por buenas las conclusiones y pasarlas a `HALLAZGOS.md` | Claude, 2026-12-30, por encargo de Juan Luis | Él pidió a la sesión que contestara ella misma a las preguntas de cierre |
| No seguir con más corridas de barreras; lo siguiente es el experimento 15 (quitar las barreras y ver quién invade), en el mundo con estaciones | Claude, 2026-12-30, por encargo de Juan Luis | En ese mundo es donde las regiones acaban con estrategias claramente distintas |

## Límites

- **Más barreras es también menos sitio.** Las paredes ocupan, según la disposición, entre el 4 y el 20 % del tablero, y
  sin nubes de puntos no se puede separar ese efecto del de aislar. Comparar huecos dentro de un mismo tamaño de región
  sí es limpio: la pared apenas cambia. Comparar tamaños entre sí no lo es del todo.
- En las barreras de regiones de 8, el 8 % está casi en el mínimo que une todo: los caminos entre regiones lejanas son muy
  largos.
- Los mutantes reponen las clases de estrategia perdidas, así que «desaparecer» aquí nunca es definitivo; de ahí el corte
  del 0,1 %.
