# Experimento 3: herencia del rumbo

**Característica:** 10, dispersión y migración ([FILOSOFIA.md](../../FILOSOFIA.md)).

## La pregunta

A las dos especies del experimento 2 se les añade una tercera que puede heredar el rumbo de
su progenitor. ¿Cuál de las tres tiene más éxito? ¿Hacia qué valor evoluciona el gen que
decide si el rumbo se hereda?

## El modelo

Tres especies, iguales en todo salvo en cómo se mueven
([ESPECIFICACION.md](../../ESPECIFICACION.md), «Las especies»):

- **Errantes:** saltan a ciegas (experimento 1).
- **Con rumbo:** avanzan en línea recta; el rumbo de cada cría se sortea (experimento 2).
- **Herederos:** avanzan en línea recta, y tienen un gen más, la **fidelidad**, entre 0 y 1:
  es la probabilidad de que la cría nazca con exactamente el mismo rumbo que su progenitor.
  Si no lo hereda, se le sortea. Un heredero con fidelidad 0 se comporta como uno con rumbo.

La fidelidad muta como los demás genes: a la del progenitor se le suma una normal de
desviación `sigmaFidelidad = 0,03`, y lo que se salga de 0 o de 1 rebota hacia dentro. La
cría decide si hereda el rumbo con su propia fidelidad, ya mutada. Con este rebote, un gen
sin efecto acabaría repartido por igual entre 0 y 1, con media 0,5.

En [parametros.json](parametros.json): `fraccionConRumbo = 0,33`, `fraccionHerederos = 0,33`
(el 34 % restante son errantes) y fidelidad inicial uniforme entre 0 y 1. Lo demás, igual
que en los experimentos 1 y 2.

## Cómo repetirlo

Desde la raíz del repositorio. Cada orden escribe por la salida estándar el `.txt` indicado
y, con `--salida`, el `.csv` con una fila por semilla y año.

```
# 1. Las tres especies, 60 años → resultados/tres-especies.txt y .csv
node herramientas/especies.mjs --parametros experimentos/03-herencia-del-rumbo/parametros.json \
     --semillas 1,2,3,4,5,6 --anios 60 --salida experimentos/03-herencia-del-rumbo/resultados/tres-especies.csv

# 2. Hasta que queda una sola, en un tablero de 64 × 32 → resultados/tablero-pequeno.txt y .csv
node herramientas/especies.mjs --parametros experimentos/03-herencia-del-rumbo/parametros.json \
     --semillas 1,2,3,4,5,6 --anios 500 columnas=64 filas=32 \
     --salida experimentos/03-herencia-del-rumbo/resultados/tablero-pequeno.csv

# 3. Solo herederos, 200 años: el gen sin competencia de otras especies → resultados/solo-herederos.txt y .csv
node herramientas/especies.mjs --parametros experimentos/03-herencia-del-rumbo/parametros.json \
     --semillas 1,2,3,4,5,6 --anios 200 fraccionConRumbo=0 fraccionHerederos=1 \
     --salida experimentos/03-herencia-del-rumbo/resultados/solo-herederos.csv

# 4. Solo herederos por franjas de latitud, con y sin estaciones, 64 × 32, 200 años → latitud/
node experimentos/03-herencia-del-rumbo/latitud/fidelidad-por-latitud.mjs . \
     experimentos/03-herencia-del-rumbo/latitud/fidelidad-por-latitud.csv
node experimentos/03-herencia-del-rumbo/latitud/analiza.mjs \
     experimentos/03-herencia-del-rumbo/latitud/fidelidad-por-latitud.csv > experimentos/03-herencia-del-rumbo/latitud/resumen.txt
```

Con seis hilos, entre 10 y 30 minutos cada una según lo cargada que esté la máquina.

**En la app:** selector «Experimento» → «3 · Herencia del rumbo». En la pestaña «Especies» se
ve la fidelidad media de los herederos a lo largo del tiempo.

**Código:** etiqueta de git `experimento-3`. Cifras obtenidas con Node 26.5.0.

## Resultados

### Las tres especies, 60 años (orden 1)

Media de las seis semillas; entre paréntesis, el mínimo y el máximo entre semillas.

| Año | Errantes | Con rumbo | Herederos | Herederos entre los dos que tienen rumbo | Fidelidad media |
|---|---|---|---|---|---|
| 0 | 33,9 % | 33,2 % | 33,0 % | 49,8 % | 0,50 (0,49–0,51) |
| 5 | 21,4 % | 39,2 % | 39,4 % | 50,9 % | 0,47 (0,36–0,65) |
| 10 | 19,0 % | 42,7 % | 38,3 % | 47,5 % | 0,46 (0,36–0,61) |
| 20 | 14,1 % | 42,3 % | 43,6 % | 51,1 % | 0,45 (0,38–0,54) |
| 30 | 10,9 % | 43,8 % | 45,3 % | 51,1 % | 0,47 (0,39–0,57) |
| 40 | 9,1 % | 45,5 % | 45,4 % | 50,2 % | 0,45 (0,42–0,55) |
| 50 | 6,9 % | 46,6 % | 46,5 % | 50,2 % | 0,48 (0,43–0,59) |
| 60 | 5,7 % | 50,1 % | 44,3 % | 47,2 % | 0,49 (0,41–0,66) |

A los 60 años, por semilla: errantes 3,5 · 8,6 · 5,5 · 4,0 · 1,2 · 11,5 %; con rumbo 62,9 ·
51,8 · 44,6 · 43,2 · 63,3 · 34,5 %; herederos 33,7 · 39,6 · 49,9 · 52,8 · 35,5 · 54,0 %.
El reparto de la fidelidad en los años 51 a 60 es casi plano: entre el 8,8 % y el 12,0 % de
los herederos en cada décima parte del intervalo.

### Hasta que queda una sola (orden 2)

Tablero de 64 × 32, unos 1600 organismos. En las seis semillas se extinguen primero los
errantes, después los que tienen rumbo, y quedan los herederos:

| Semilla | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Año en que se extinguen los errantes | 57 | 117 | 104 | 50 | 30 | 113 |
| Año en que se extinguen los que tienen rumbo | 370 | 325 | 255 | 297 | 297 | 358 |
| Fidelidad media de los herederos en ese momento | 0,69 | 0,79 | 0,67 | 0,64 | 0,81 | 0,71 |

Al final casi no quedan herederos de fidelidad baja: por debajo de 0,3 hay entre el 0 % y el
14 % según la semilla, cuando sin selección habría un 30 %.

### Solo herederos, 200 años (orden 3)

Tablero por defecto, toda la población de herederos. Fidelidad media por semilla:

| Año | Semilla 1 | 2 | 3 | 4 | 5 | 6 | Media |
|---|---|---|---|---|---|---|---|
| 0 | 0,50 | 0,50 | 0,49 | 0,50 | 0,51 | 0,50 | 0,50 |
| 10 | 0,44 | 0,44 | 0,41 | 0,46 | 0,46 | 0,43 | 0,44 |
| 25 | 0,45 | 0,50 | 0,44 | 0,48 | 0,42 | 0,47 | 0,46 |
| 50 | 0,51 | 0,49 | 0,47 | 0,43 | 0,43 | 0,48 | 0,47 |
| 100 | 0,52 | 0,46 | 0,57 | 0,44 | 0,57 | 0,57 | 0,52 |
| 150 | 0,49 | 0,56 | 0,66 | 0,50 | 0,61 | 0,56 | 0,57 |
| 200 | 0,62 | 0,68 | 0,72 | 0,61 | 0,58 | 0,61 | 0,64 |

Reparto de la fidelidad en los años 151 a 200, de la décima más baja a la más alta: 6,5 ·
6,1 · 6,7 · 7,5 · 8,1 · 8,9 · 10,8 · 13,1 · 15,6 · 16,9 %. La velocidad media se queda en
0,045–0,049, como en los otros experimentos.

### El rumbo de los supervivientes

En ninguna de las tres órdenes hay rumbos preferidos entre los herederos vivos al acabar el
año: la media de `|sen rumbo|` va de 0,60 a 0,68 (al azar, 0,637) y la de `cos rumbo`, de
−0,05 a 0,09 (al azar, 0).

### La fidelidad por latitud, con y sin estaciones (orden 4, 2026-12-09)

Pregunta de Juan Luis: ¿la fidelidad sube también cerca del ecuador o solo en las zonas frías?
Montaje «solo herederos» en el tablero de 64 × 32, semillas 1-6, 200 años, con cuatro censos al
año. Se mide la fidelidad media en 8 franjas de 22,5° de latitud. Como control, el mismo montaje
**sin estaciones** (inclinación 0): no hay noche polar ni tierra que se vacíe cada año. Script,
datos y resumen en [latitud/](latitud/). Se corrió con el motor de la rama `experimento-4`, que
da lo mismo que el de esta ficha, número a número, en los experimentos 1-3.

Fidelidad media del año 199, por franja (media de las seis semillas):

| Montaje | 67,5-90 N | 45-67,5 N | 22,5-45 N | 0-22,5 N | 0-22,5 S | 22,5-45 S | 45-67,5 S | 67,5-90 S | Total |
|---|---|---|---|---|---|---|---|---|---|
| Con estaciones | 0,54 | 0,63 | 0,69 | 0,69 | 0,72 | 0,75 | 0,74 | 0,68 | 0,69 |
| Sin estaciones | 0,39 | 0,38 | 0,40 | 0,42 | 0,40 | 0,40 | 0,40 | 0,40 | 0,40 |

En el año 0 todas las franjas están entre 0,39 y 0,56.

- **Medido:** con estaciones, la fidelidad sube en las seis semillas (0,64-0,78 en el año 199)
  y sube **también cerca del ecuador**, tanto como en las franjas templadas. En las polares
  sube algo menos.
- **Medido:** sin estaciones, la fidelidad **baja** en todas las franjas: en el año 199 queda
  entre 0,33 y 0,43 en cinco semillas, y en 0,53 en la otra, que había empezado en 0,52. El
  tablero está lleno todo el tiempo (2048 organismos en 2048 casillas); con estaciones hay unos
  1540 de media a lo largo del año.
- **Hipótesis:** heredar el rumbo compensa cuando hay tierra vacía que colonizar, y es el ciclo
  de vaciarse y repoblarse cada año lo que hace subir la fidelidad. En un tablero siempre lleno
  perjudica un poco, como en los herbívoros del modelo de juguete del experimento 4.
- **Hipótesis:** que suba en el ecuador puede ser selección local o simple flujo de genes. En un
  tablero de 32 filas, en 200 años los descendientes de los colonizadores polares llegan a
  cualquier latitud. Estos datos no distinguen una cosa de otra; el control sin estaciones sí
  muestra que, sin el ciclo, no sube en ninguna parte.
- **Reservas:** tablero pequeño y 6 semillas; las franjas polares tienen pocos organismos en
  invierno.

## Hallazgos

1. **A la larga ganan los herederos, en el tablero pequeño.** Allí, donde da tiempo a verlo,
   quedan solos en las seis semillas: primero desaparecen los errantes (años 30 a 117) y después
   los que tienen rumbo (años 255 a 370). Si entre estas dos últimas no hubiera diferencia, lo
   esperable sería que ganara cada una en la mitad de las semillas.
2. **La ventaja de heredar el rumbo tarda en verse.** En el tablero por defecto, a los 60 años no
   se distingue: los que tienen rumbo y los herederos ganan en tres semillas cada uno, y los
   herederos son el 47 % de los dos (intervalo del 95 %, del 36 % al 58 %). En el tablero pequeño,
   los que tienen rumbo tardan entre dos y diez veces más en extinguirse que los errantes.
3. **La fidelidad evoluciona hacia valores altos.** Con solo herederos pasa de 0,50 a 0,64 en 200
   años y sube en las seis semillas; en el tablero pequeño acaba entre 0,64 y 0,81. Los herederos
   de fidelidad baja van desapareciendo. La referencia de 0,5 es la que daría la teoría sin
   selección: no hay un gen testigo de la fidelidad.
4. **No se sabe todavía dónde se detiene.** A los 200 años la fidelidad sigue subiendo, a razón de
   una décima por siglo. Estos datos no distinguen entre que tienda a 1 (heredar siempre) o a un
   valor intermedio alto. *En revisión (auditoría del 26-12-2026): en el tablero de 64 × 32 los
   datos de `latitud/` parecen pararse en torno a 0,70 desde el año 100 (pendiente de 0,015 por
   siglo, intervalo del 95 % de −0,08 a 0,11: no se descarta que siga subiendo). Falta ver si allí
   baja cuando empieza cerca de 1 (tanda `comprobaciones-1-a-6`).*
5. **Al principio pasa lo contrario.** En los primeros 10 años la fidelidad baja a 0,44, y lo hace
   en las seis semillas. Es la fase en que la población inicial, que parte con velocidades altas,
   se reparte por el tablero. Después se recupera y sigue subiendo. *En revisión (auditoría del
   26-12-2026): solo se ha visto en este montaje (−0,059, intervalo del 95 % de −0,075 a −0,044).
   En los otros tres no se puede decir, porque sus intervalos incluyen tanto el cero como una
   bajada igual: con las tres especies, de −0,138 a 0,057 en 128 × 64 y de −0,206 a 0,177 en
   64 × 32; con solo herederos en 64 × 32, de −0,070 a 0,085. Falta repetirlo con 12 semillas
   nuevas (tanda `comprobaciones-1-a-6`).*
6. **En 60 años este efecto no se ve.** Con las tres especies la fidelidad no se distingue de la
   de un gen sin efecto (media 0,49, intervalo del 95 % de 0,40 a 0,58; reparto plano). Hacen
   falta siglos para que asome: sirve de aviso para no dar por neutro un gen con una sola tanda
   corta.
7. **Los errantes pierden igual que en el experimento 2**, con tres especies y al mismo
   ritmo: del 34 % al 6 % en 60 años.
8. **Sin estaciones, la fidelidad baja.** En el tablero pequeño, con estaciones sube en todas
   las franjas de latitud, ecuador incluido (0,69 de media en el año 199); sin estaciones baja
   a 0,40 en todas. Lo que la hace subir es el ciclo anual de vaciarse y repoblarse, no la
   latitud en sí.

## Notas y límites

- **No se sabe por qué heredar el rumbo ayuda.** La explicación más natural es que el rumbo
  de quien ha conseguido criar en tierra recién liberada apunta hacia donde sigue habiendo
  tierra libre, y a su cría le conviene seguir por ahí. Pero no está medido, y los rumbos de
  los supervivientes no muestran ninguna preferencia. Sí está medido que sin estaciones, y por
  tanto sin tierra que se vacíe, la fidelidad no sube sino que baja (hallazgo 8). Esa medida junta los dos hemisferios y
  se toma siempre en el equinoccio de marzo; habría que mirar el rumbo respecto al polo más
  cercano, por hemisferio y por estación.
- Tampoco está explicada la bajada inicial de la fidelidad (hallazgo 5).
- El hallazgo 1 sale de seis semillas en el tablero pequeño. Que ganen los herederos en las seis
  tendría una probabilidad de 1 entre 64 si las dos especies con rumbo fueran equivalentes (que
  ganara la misma en las seis, fuera la que fuera, 1 entre 32: p = 0,03); es un indicio, no una
  certeza. En el tablero por defecto no se ha simulado lo bastante para ver extinguirse a los que
  tienen rumbo.
- No se ha medido el desplazamiento en vida de los herederos por separado.
