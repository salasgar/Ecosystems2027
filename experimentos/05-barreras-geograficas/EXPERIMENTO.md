# Experimento 5: barreras geográficas

**Estado (2026-12-25): diseñado, sin correr.** Las cifras de «Piloto» son de una sola semilla y dos años: sirven para
elegir tamaños y duraciones, no como resultado.

La pregunta es de Juan Luis (nota del 2026-12-09, `notas/Barreras geográficas/`):

> Si divido el ecosistema en regiones semiaisladas, ¿se vuelve el ecosistema más estable o más inestable? ¿Favorecen las
> barreras geográficas la deriva genética?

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
| Extinciones de la población | en el experimento 6 no hubo ninguna en 52 ejecuciones; se anota si la hay |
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

**En la app:** «Importar parámetros» con `parametros.json`, «Importar barreras» con cualquiera de los mapas, y «Reiniciar».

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

## Límites

- **Más barreras es también menos sitio.** Las paredes ocupan, según la disposición, entre el 4 y el 20 % del tablero, y
  sin nubes de puntos no se puede separar ese efecto del de aislar. Comparar huecos dentro de un mismo tamaño de región
  sí es limpio: la pared apenas cambia. Comparar tamaños entre sí no lo es del todo.
- En las barreras de regiones de 8, el 8 % está casi en el mínimo que une todo: los caminos entre regiones lejanas son muy
  largos.
- Los mutantes reponen las clases de estrategia perdidas, así que «desaparecer» aquí nunca es definitivo; de ahí el corte
  del 0,1 %.
