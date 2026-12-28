# Experimento 19: la longitud del cromosoma

**Característica:** 8, el ritmo de la evolución ([FILOSOFIA.md](../../FILOSOFIA.md)): qué tamaño de
cromosoma sale de la mutación y del coste. Es una variante del
[experimento 8](../08-cromosoma-circular/EXPERIMENTO.md), propuesta por Juan Luis el 2026-12-26.

**Estado (2026-12-26): hecho.** Motor, tests, trece series de 40 años y cuatro de 120. Con 120 años tampoco
aparece una longitud óptima única ([corridas largas](#corridas-de-120-años)).

**Comprobado el 28-12-2026 con 12 semillas nuevas** ([informe](../comprobaciones-16-19/RESULTADOS.md)): la
base de las semillas 1 a 6 salió más larga de lo normal (62 letras; 51 con las nuevas), y lo que se
comparaba con ella se afloja. Los hallazgos ya lo recogen; las tablas de «Resultados» siguen siendo las de las seis semillas.

**La pregunta.** Se añade una mutación que inserta o borra una letra del cromosoma, y un gasto de energía
por cada letra. ¿Cuál es la longitud óptima del cromosoma en cada ecosistema?

## En qué cambia el modelo

Todo lo del experimento 8, segunda parte, sigue igual. Lo nuevo:

- **`mutacionLongitud`** (0: apagada). En cada nacimiento, después de las mutaciones de letra, cada letra
  tiene esa probabilidad de provocar un cambio: la mitad de las veces se borra y la otra mitad se inserta
  delante de ella una letra al azar, con las frecuencias de siempre. Va por letra, como la otra mutación:
  si fuera por cromosoma, uno largo protegería a sus genes solo por ser largo.
- Insertar y borrar son igual de probables: **la mutación sola no alarga ni acorta de media**. Si la
  longitud media se mueve siempre hacia el mismo lado, es selección.
- Una letra insertada o borrada dentro de un gen corre a las de detrás y suele estropearlo.
- **`costeLetra`** (0: gratis). Cada letra cuesta esa energía por ciclo, haga algo o no.
- **`longitudMaxima`** (1000): sitio reservado en memoria. El mínimo son 4 letras, las de un código.
- `longitudCromosoma` pasa a ser la longitud de los organismos al azar del arranque.

Con los dos primeros a 0, los experimentos anteriores dan lo mismo, número a número.

## Pilotos

Semilla 101, de 6 a 12 años; no cuentan como resultado. Sirvieron para elegir la base:

- Con luz 4 y gastos de 0,001 a 0,003 por letra, 150 letras se quedan en unas 150 con más de 90 inútiles.
  Con el tablero lleno, casi todos tienen la reserva llena: la energía que ahorra un cromosoma corto se
  desperdicia, y cría quien tiene al lado un hueco. Subir la mortalidad cambia poco.
- Con luz 6 y 0,02 por letra, 40 letras bajan a unas 35, casi todas útiles.

Por eso la base usa gastos de ese orden, que hacen que las letras pesen en el balance.

## Corridas

Base (`parametros.json`): tablero de 64 × 32, cinco capacidades (fotosíntesis, ataque, defensa,
movilidad y reproducción), luz 6, mortalidad 10⁻⁴, 40 letras al empezar, las dos mutaciones a
0,005 y gasto de 0,01 por letra. Seis semillas (1 a 6) y 40 años, unas 1 300 generaciones (la
semilla 3, bastantes más, y por eso la media es 1 611). Todas con
`bash herramientas/series-longitud.sh`.

| Serie | Qué cambia respecto a la base |
|---|---|
| `base` | nada |
| `solo-luz` | solo la fotosíntesis: sin ataque, defensa, movilidad ni reproducción |
| `toxicos` | dos tóxicos por mitades cruzadas del tablero (`toxicos=2`) |
| `nutrientes` | dos nutrientes por mitades cruzadas (`nutrientes=2`) |
| `mas-luz` | luz 12 |
| `poco-recambio` | mortalidad 3,5 · 10⁻⁵ |
| `gratis`, `coste-0.005`, `coste-0.02` | gasto por letra 0, 0,005 y 0,02 |
| `desde-20`, `desde-80` | 20 y 80 letras al empezar |
| `solo-luz-coste-0.02` | solo la fotosíntesis, con gasto 0,02 |
| `solo-luz-gratis` | solo la fotosíntesis, con gasto 0. **Añadida después de ver las otras doce**: faltaba para saber si lo que acorta a `solo-luz` es el gasto |

## Medidas, fijadas antes de las corridas

Muestra cada 20 días; el resumen de cada semilla es la media de los años 20 a 40, y el de cada serie, la
media de las semillas ± error típico.

- **Letras:** longitud media de los cromosomas de la población.
- **Útiles:** letras que ocupan las copias que cuentan (17 cada una) de las capacidades que tiene el
  organismo, sin la que no hace nada. Las compartidas se cuentan una vez.
- **De más:** las demás.
- **Deriva:** letras en el último cuarto menos letras en el tercero.

**Qué se llamará longitud óptima.** Aquella a la que se llega se parta de donde se parta: `desde-20`,
`base` y `desde-80` tienen que coincidir en el último cuarto, con diferencias menores que el doble de su
error típico combinado y que el 15 %. Si no coinciden, no se ha encontrado un óptimo: o no existe uno solo, o
no ha dado tiempo, y se dará el intervalo.

**Predicciones de Claude, antes de las corridas:** (1) gratis, la longitud vaga sin rumbo y cada semilla
acaba en un sitio; (2) cuanto más cuesta la letra, más corto y con menos letras de más; (3) solo luz < cinco
capacidades < tóxicos o nutrientes; (4) con más luz, más largo; (5) con menos recambio, más largo; (6) ni con
solo luz se queda en 17: siempre sobra algo.

Predicción para `solo-luz-gratis`, escrita antes de verla: si el empuje de la mutación que se explica en
«Por qué crece» existe, la longitud sube unas 2 o 3 letras en vez de bajar.

## Resultados

Las 78 simulaciones se encienden y ninguna se extingue. «Letras», «útiles» y «de más» son de los años 20 a
40; «años 30-40», del último cuarto. Tabla completa: `resultados/comparacion.txt`; cada serie, en
`resultados/NOMBRE.txt` y `.csv`.

| Ecosistema | Letras | Útiles | De más | Años 30-40 | Nivel de fotosíntesis |
|---|---|---|---|---|---|
| Solo fotosíntesis | 33,4 ± 1,4 | 17,0 | 16,5 ± 1,4 | 32,4 ± 1,4 | 10,4 |
| Cinco capacidades (base) | 61,6 ± 2,5 | 47,2 ± 1,6 | 14,3 ± 1,4 | 64,6 ± 2,7 | 10,9 |
| Con dos tóxicos | 44,1 ± 2,7 | 38,6 ± 2,1 | 5,5 ± 1,4 | 44,2 ± 2,5 | 12,9 |
| Con dos nutrientes | 51,2 ± 1,6 | 44,3 ± 0,6 | 6,9 ± 1,3 | 53,5 ± 2,2 | 10,3 |
| Doble de luz | 62,8 ± 3,8 | 46,3 ± 1,8 | 16,5 ± 2,8 | 65,1 ± 4,2 | 6,6 |
| Poca mortalidad | 42,4 ± 1,8 | 38,7 ± 0,9 | 3,7 ± 1,1 | 43,1 ± 1,8 | 9,2 |
| Letras gratis | 57,4 ± 4,9 | 45,4 ± 1,7 | 12,0 ± 3,7 | 59,7 ± 5,7 | 8,4 |
| Gasto 0,005 | 53,5 ± 1,2 | 44,7 ± 1,1 | 8,8 ± 1,2 | 56,0 ± 1,1 | 9,3 |
| Gasto 0,02 | 45,9 ± 2,7 | 40,4 ± 1,3 | 5,5 ± 1,5 | 46,3 ± 2,2 | 12,2 |
| Solo fotosíntesis, gasto 0,02 | 24,7 ± 1,0 | 16,9 | 7,8 ± 1,0 | 23,1 ± 0,8 | 11,0 |
| Solo fotosíntesis, letras gratis | 42,9 ± 1,1 | 17,0 | 25,9 ± 1,1 | 43,0 ± 1,3 | 8,8 |
| Empezando en 20 letras | 35,6 ± 2,1 | 34,1 ± 2,0 | 1,5 ± 0,3 | 37,8 ± 1,7 | 9,9 |
| Empezando en 80 letras | 72,2 ± 4,3 | 49,5 ± 0,8 | 22,7 ± 4,1 | 72,2 ± 4,5 | 11,3 |

![Letras útiles y de más en cada ecosistema](imagenes/ecosistemas.svg)

### ¿Hay una longitud óptima?

**Con el criterio fijado, no se ha encontrado.** En los años 30 a 40, desde 20 letras se está en 37,8 ± 1,7;
desde 40, en 64,6 ± 2,7, y desde 80, en 72,2 ± 4,5. Las dos últimas coinciden; la primera, no. Pero la de
20 y la de 40 seguían subiendo (4,4 y 6,1 letras del tercer cuarto al último), así que **no está claro si
no hay un óptimo o si 40 años no bastan**. Lo que se puede decir es que, con cinco capacidades, la longitud
crece desde 20 y desde 40, y desde 80 baja a unas 72 y ahí se queda (deriva del último cuarto, −0,1 ± 2,2).

![Longitud según la de partida](imagenes/partidas.svg)

### Con un solo gen que sirva, el gasto acorta el cromosoma

Cuando la única capacidad que hay es la fotosíntesis, basta un gen de 17 letras y todo lo demás sobra. La
longitud depende entonces del gasto (años 30-40, partiendo de 40 letras):

| Gasto por letra | Letras | Nivel de fotosíntesis |
|---|---|---|
| 0 | 43,0 ± 1,3 | 8,8 |
| 0,01 | 32,4 ± 1,4 | 10,4 |
| 0,02 | 23,1 ± 0,8 | 11,0 |

Con gasto, las doce simulaciones acaban por debajo de 40 letras, y de media seguían bajando; sin gasto, cinco
de seis acaban por encima.

### Con cinco capacidades, los genes que sirven pesan más que el gasto

Los organismos se quedan con tres capacidades: fotosíntesis (99,8 %), reproducción (97 %) y
defensa (94 %). El ataque lo tiene el 28 % y la movilidad, el 3 %. Tres genes son 51 letras, y las
útiles son 47. El cromosoma **crece** desde 40 letras en las seis semillas de la base aunque cada
letra cueste (desde 80, baja a 72), y el gasto se compensa con más fotosíntesis: el nivel que hace
falta para cubrir gastos sube, y el que tienen sube con él.

| Gasto por letra | Letras (años 30-40) | Nivel que hace falta | Nivel que tienen | Margen |
|---|---|---|---|---|
| 0 | 59,7 ± 5,7 | 4,7 | 8,4 | 3,6 |
| 0,005 | 56,0 ± 1,1 | 6,0 | 9,3 | 3,3 |
| 0,01 | 64,6 ± 2,7 | 7,6 | 10,9 | 3,3 |
| 0,02 | 46,3 ± 2,2 | 9,0 | 12,2 | 3,2 |

Hasta 0,01 no se ve que el gasto acorte el cromosoma, pero con seis semillas tampoco se puede
descartar: entre gratis y 0,01 hay −4,9 letras, con un intervalo del 95 % de [−19,8; 10,0]. Con
0,02 también crece, pero se queda más corto (con las 12 semillas nuevas de la base no se distingue:
ver 19.3), y ahí la fotosíntesis ya está cerca de su tope de 14:
queda poco con que compensar. Que sea esa la causa no está comprobado.

### Por qué crece aunque cueste

Dos explicaciones, ninguna comprobada del todo:

1. **Hace falta sitio para los genes nuevos.** Desde 20 letras se pasa de un gen a dos o tres.
2. **La mutación inofensiva no es simétrica.** Insertar y borrar son igual de probables, pero no igual de
   inofensivos: si hay J letras de más, se pueden borrar J sin daño e insertar en J sitios y además
   justo delante de cada gen. Entre los que sobreviven, la longitud sube de media la mitad de `mutacionLongitud` por
   nacimiento y por gen: unas 3 letras en 40 años con un gen y unas 10 con tres. En `gratis` sube 20 ± 6.

   El control `solo-luz-gratis` cuadra con la segunda: con un gen y letras gratis sube 3,0 ± 1,3 letras
   (predicción: 2 o 3). Con cinco capacidades sube el doble de lo que daría esa cuenta, así que ahí debe de contar
   también la primera.

### Los demás ecosistemas

- **Tóxicos: no está confirmado que sea más corto.** Con estas seis semillas lo es; con otras 12 la
  diferencia es de 3,3 letras [−2,5; 9,1]. Las resistencias apenas aparecen (las tienen el 16 % y el
  5 %, con un nivel medio de 0,2 a 0,3). Aguantan el tóxico con una fotosíntesis casi entera
  (12,9), y puede que les sobre poca energía para letras; no está comprobado. Si algo
  acorta, es que los tóxicos cuesten, no que haya dos capacidades más en el código: con `costeToxico=0` la simulación sale idéntica a la base (comprobado con las
  semillas 1, 250 días, y 101, 2 años, en la revisión y en `comprobaciones-16-19`). Al final la
  longitud ya casi no se mueve (deriva 0,1 ± 0,9).
- **Nutrientes:** apenas se usan (los absorbe el 3 % y el 10 %). Con nutrientes no está claro que
  sea más corto: la diferencia sale de una base más larga de lo normal (10,4 letras con la base
  publicada, 0,1 [−5,6; 5,9] con la nueva y 3,5 [−1,9; 9,0] con las 18 semillas). Entre tóxicos y nutrientes hay 7,2
  letras [−0,1; 14,5] (en los años 30 a 40, 9,5 [2,0; 16,9]).
- **Doble de luz:** no se sabe si es más largo: 11,5 letras más [1,4; 21,5] con la base nueva y 8,1
  [−1,9; 18,0] con las 18 semillas. La luz de más no se gasta en letras, sino en dejar caer la fotosíntesis
  a 6,6.
- **Poca mortalidad:** 43 letras, pero en 40 años hay 595 generaciones y no 1 611. En la misma
  ventana de generaciones la base tenía 47,5: la diferencia es de 4,3 letras [−1,4; 10,0]. **Es
  compatible con que vaya más despacio y no a otro sitio**, pero no lo demuestra.

### Las predicciones

(1) *Gratis, vaga sin rumbo*: a medias. Cada semilla acaba en un sitio (de 47 a 85), pero las seis suben.
(2) *Más gasto, más corto*: con solo fotosíntesis, sí; con cinco capacidades, solo de 0,01 a 0,02. (3) *Solo luz < cinco < tóxicos o nutrientes*: lo primero sí;
lo segundo, no: ni con tóxicos ni con nutrientes sale más largo. (4) *Más luz, más largo*: no se sabe. (5) *Menos recambio, más largo*: no. (6) *Con solo luz
no se queda en 17*: sí, de momento. El control `solo-luz-gratis`: acertada.

## Corridas de 120 años

Hechas el 2026-12-26, después de ver las de 40, para saber si es que no daba tiempo. Cuatro series (`base`,
`desde-20`, `desde-80` y `solo-luz`), las mismas semillas y el mismo criterio de óptimo. Aquí «letras», «útiles»
y «de más» son de los años 60 a 120, y el último cuarto, de los años 90 a 120. Los primeros 40 años salen
idénticos a las corridas de 40.

```
ANIOS=120 TOPE=5400 SOLAS="base desde-20 desde-80 solo-luz" \
  SALIDA=experimentos/19-longitud-del-cromosoma/resultados-120 bash herramientas/series-longitud.sh
```

| Serie | Letras | Útiles | De más | Años 90-120 |
|---|---|---|---|---|
| Empezando en 20 letras | 53,8 ± 4,3 | 44,2 ± 2,0 | 9,6 ± 2,5 | 57,1 ± 3,7 |
| Base (40 letras) | 72,7 ± 3,6 | 50,7 ± 0,9 | 22,0 ± 3,0 | 71,3 ± 3,6 |
| Empezando en 80 letras | 83,1 ± 3,8 | 52,0 ± 0,3 | 31,1 ± 3,9 | 83,5 ± 3,5 |
| Solo fotosíntesis | 21,8 ± 1,2 | 16,2 ± 0,2 | 5,6 ± 1,0 | 19,5 ± 1,1 |

![Longitud según la de partida, 120 años](imagenes-120/partidas.svg)

- **Siguen sin juntarse.** Ninguna de las tres parejas cumple el criterio: 57, 71 y 84 letras.
- **Se han frenado.** La de 20 todavía sube, cada vez más despacio. Media de las seis semillas al final de cada tramo de 10 años, del año 50 al 120: desde 20,
  40 · 44 · 48 · 51 · 53 · 56 · 57 · 58; base, 72 · 75 · 76 · 74 · 72 · 71 · 71 · 72; desde 80, 74 · 76 · 79 ·
  84 · 86 · 83 · 83 · 84.
- **Entre la base y la de 80, la diferencia va y viene.** En los años 50 a 60 es de 0,6 letras,
  con un intervalo del 95 % de [−12,8; 14,0]; en los años 110 a 120, de 11,9 [0,7; 23,1]. La de 80
  no se quedaba en 72, como parecía a los 40 años: después sube.
- **La de 20 se acerca a la base:** de 31,4 letras de diferencia [21,7; 41,1] en los años 50 a 60
  a 14,1 [1,6; 26,5] en los años 110 a 120.
- **La diferencia está sobre todo en las letras de más** (10, 22 y 31). Las útiles se parecen
  mucho más (44, 51 y 52), y las capacidades que se tienen son las mismas. No sabemos si es que se
  juntan mucho más despacio, que hay toda una franja de longitudes igual de buenas por la que las
  poblaciones vagan o que la longitud de partida deja huella.
- **Con 12 semillas nuevas por partida** no se ve ese ir y venir: las distancias se reducen poco a
  poco. Con las 18, en los años 90 a 120 hay 59, 74 y 85 letras. La partida deja huella de 20 a 40.
- **Con solo fotosíntesis, sigue bajando:** de 32 letras a los 40 años a una media de 18 en los años 110-120.
  Una semilla acaba con 15, menos de lo que mide un gen.

**Por debajo de 17 letras.** No es un error: el motor lee un cromosoma más corto que la secuencia dando más de una
vuelta, así que 17 no es el mínimo para tener la fotosíntesis. Esos organismos la tienen incompleta (nivel
medio 9,6).

## Longitud óptima según el gasto por letra

Pedido por Juan Luis el 2026-12-26: «Me interesa saber cuál es la longitud óptima del cromosoma en función de cuánto
cuesta mantener cada letra». Plan, criterios y predicciones, escritos antes de simular, y resultados completos:
[`optimo-por-gasto/PLAN.md`](optimo-por-gasto/PLAN.md). Analizado el 2026-12-27; sin revisar por Juan Luis.

**Otro mundo, para que la evolución vaya más deprisa:** el de este experimento con mortalidad 0,001, luz 12 y mutación de
longitud 0,02. Siete gastos por letra, de 0,00125 a 0,08, partiendo de 20 y de 80 letras, 8000 generaciones (unos 25
años). Se hicieron 57 de las 80 simulaciones: tres semillas por partida en cada gasto. Se mide el último cuarto.

| Gasto por letra | Letras | ¿Desde 20 y desde 80 se juntan? | Útiles | De más |
|---|---|---|---|---|
| 0,00125 | 286 ± 62 | no, y siguen creciendo | 55 | 231 |
| 0,0025 | 198 ± 34 | no, y siguen creciendo | 53 | 145 |
| 0,005 | 188 ± 25 | no, y siguen creciendo | 53 | 135 |
| 0,01 | 100 ± 7 | sí (diferencia −4 ± 15) | 51,5 | 49 |
| 0,02 | 71 ± 3 | sí (−1 ± 7) | 47,6 | 23 |
| 0,04 | 47,5 ± 0,5 | sí (−1,2 ± 1,0) | 41,3 | 6 |
| 0,08 | 31,9 ± 0,5 | sí (−0,9 ± 1,0) | 30,3 | 1,6 |

![Longitud del cromosoma según el gasto por letra](optimo-por-gasto/longitud-segun-gasto.svg)

- **Con 0,01 por letra o más, hay longitud óptima, y es más corta cuanto más cuesta la letra.** Se ajusta a unas
  8,1 × gasto^−0,55: al doblar el gasto, el cromosoma se acorta casi un tercio. Es un ajuste a cuatro gastos, no una ley.
  Con 0,01 el acuerdo entre partidas es débil (no se descarta una diferencia de 30 letras), y en todos el óptimo es una
  franja por la que la longitud va y viene (de 65 a 150 letras con 0,01; de 28 a 35 con 0,08).
- **Con 0,005 o menos, no hay óptimo en 8000 generaciones:** 16 de las 18 simulaciones seguían creciendo.
- **El gasto quita sobre todo letras de más** (de 231 a 2). Las útiles bajan menos (de 55 a 30): los genes se solapan
  más y menos organismos tienen defensa y ataque.
- **Depende también de la mutación de longitud y de la luz, al revés de lo que predije para la mutación.** Con 0,01 por
  letra: mutación de longitud 0,05, 51 letras (frente a 100), con menos genes útiles y menos organismos; luz 6, 46. Con
  0,005, la tasa publicada, no se distingue y tampoco se juntan en 8000 generaciones, como en las corridas de 120 años.

## Hallazgos

- **19.1. No se ha encontrado una longitud óptima única, ni en 120 años.** Con cinco capacidades,
  empezando en 20, 40 y 80 letras, en los años 90 a 120 hay 59, 74 y 85 (18 semillas por partida:
  las 6 de antes y 12 nuevas), y las dos primeras siguen creciendo. La diferencia está sobre todo
  en las letras de más. La de partida deja huella de 20 a 40; la de 80 se va acercando a las
  otras, y no se sabe si acaban juntándose.
- **19.2. Con un solo gen que sirva, cuanto más cuesta la letra, más corto el cromosoma.** A los
  40 años, 43, 32 y 23 letras con gastos de 0, 0,01 y 0,02. No son cifras de equilibrio: con gasto
  seguían bajando.
- **19.3. Con cinco capacidades y partiendo de 40 letras, el cromosoma crece en 40 años con
  cualquier gasto probado.** Los organismos se quedan con tres genes y compensan el gasto con más
  fotosíntesis (del nivel 8,4 al 12,2). Con 0,02 queda más corto que con 0,01: 8,8 letras [1,3;
  16,3] con las 18 semillas de la base, pero 5,4 [−2,3; 13,1] solo con las 12 nuevas, que no se
  distingue de cero. Con gastos menores no se ve que se acorte.
- **19.4. Con un solo gen que sirva, el cromosoma puede acabar más corto que el gen.** A los 120 años la media es de
  unas 18 letras y sigue bajando; una semilla está en 15. Se lee dando más de una vuelta. (A los 40 años parecía
  que siempre sobraban letras.)
- **19.5. No está confirmado que con tóxicos el cromosoma sea más corto.** Salió con las semillas
  1 a 6 (44 letras frente a 62), pero con otras 12 la diferencia es de 3 letras, y puede ser cero
  (48 frente a 51; 3,3 [−2,5; 9,1]). Sí hace falta más fotosíntesis: 13 frente a 10,5. Tener dos
  capacidades más en el código no acorta nada por sí solo: con tóxicos que no cuestan, la
  simulación sale idéntica a la base.

Ampliación del 2026-12-27, [longitud según el gasto](#longitud-óptima-según-el-gasto-por-letra), sin revisar por Juan Luis:

- **19.6. Con letras caras hay una longitud óptima, y es más corta cuanto más cuesta la letra.** En un mundo de más
  recambio (mortalidad 0,001, luz 12, mutación de longitud 0,02), desde 20 y desde 80 letras se llega a 100, 71, 47,5 y
  32 letras con gastos de 0,01, 0,02, 0,04 y 0,08. Se ajusta a unas 8 × gasto^−0,55. Con 0,005 o menos, en 8000
  generaciones no se juntan y siguen creciendo.
- **19.7. El gasto quita sobre todo letras de más:** de 231 a 2. Las útiles bajan de 55 a 30, porque los genes se
  solapan más y se pierden en parte la defensa y el ataque.
- **19.8. Con más mutación de longitud, el cromosoma queda más corto, no más largo:** con 0,05 por letra, 51 letras
  frente a 100, y con menos letras útiles y menos organismos. Con luz 6 también queda más corto (46). Por qué, no está
  comprobado.

## Notas y límites

- **Entre series hay más diferencia de la que dice el error típico.** El gasto de 0,005 da 56,0 ± 1,1 y el de 0,01,
  64,6 ± 2,7, al revés de lo que cabría esperar. Con seis semillas, no hay que fiarse de diferencias de unas
  10 letras entre dos series.
- Al comparar diez parejas de series, alguna diferencia puede salir por azar.
- «Útiles» cuenta las 17 letras enteras de cada gen que se lee, aunque algunas de ellas no sumen nivel.
- Todo es con un tablero de 64 × 32, una sola tabla de código y una sola tasa de mutación de longitud.

## Lo que queda

1. **Por qué no se juntan:** ver si las letras de más se mueven al azar una vez que la población está en una
   longitud, o si hay algo que las sujeta. Las corridas largas de 120 años ya están hechas.
2. `gratis` con más semillas, para separar las dos explicaciones de por qué crece.
3. Otra tasa de `mutacionLongitud`: si las letras de más dependen de ella, son cosa de la mutación. (Probadas 0,005 y 0,05 en otro mundo, con 0,01 por letra: hallazgo 19.8.)
