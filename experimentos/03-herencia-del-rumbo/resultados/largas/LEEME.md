# Fidelidad a 1 000 años

Ampliación del [experimento 3](../../EXPERIMENTO.md). Característica 10, dispersión y migración. Simulada entre el 28-12-2026 y el
2-1-2027 y analizada el 2-1-2027. **Sin revisar por Juan Luis.** Las medidas y los criterios se fijaron el 25-12-2026, antes de simular.

## La pregunta

¿Hasta dónde sube la fidelidad (la probabilidad de que la cría herede el rumbo)? ¿Hasta 1 o hasta un valor intermedio?

## Respuesta corta

- **Con el criterio fijado: no concluyente.** Ninguna semilla llega a 0,95, así que «llega a 1» queda descartado en este tablero y en 1 000
  años. Tampoco se cumple «se para en un valor intermedio» (2 semillas de 6; hacían falta 5) ni «sigue subiendo» (0 de 6).
- **Exploratorio:** desde el año 500 la fidelidad se mueve en torno a 0,74, sin quedarse quieta, y por encima de su testigo.

## Cómo repetirlo

Desde la raíz del repositorio, con el motor del commit `c292ec1f`. Cada tramo para a los 8 minutos; se repite la misma orden mientras
salga con código 3.

```
node herramientas/tanda.mjs --parametros experimentos/03-herencia-del-rumbo/parametros.json \
     columnas=64 filas=32 fraccionConRumbo=0 fraccionHerederos=1 testigos=cinco costeTestigos=no \
     --semillas 1,2,3,4,5,6 --anios 1000 --muestra 89 --franjas 8 --bloque 100 --hilos 4 \
     --estado /tmp/exp-estado/T02/fidelidad --limite-minutos 8 \
     --salida experimentos/03-herencia-del-rumbo/resultados/largas/fidelidad
node experimentos/03-herencia-del-rumbo/resultados/largas/analiza.mjs
```

| Archivo | Qué es |
|---|---|
| `fidelidad.csv.gz` | Cuatro muestras al año por semilla: total, especie y 8 franjas de latitud |
| `fidelidad.txt` | Informe de la tanda, con todos los parámetros |
| `resumen.txt` | Las medidas fijadas, calculadas por `analiza.mjs` |

Tablero de 64 × 32, solo herederos, seis semillas, 1 000 años. Ninguna se extingue. Un gen sin efecto que muta igual, el **testigo de la
fidelidad**, sirve de control. No hubo parada anticipada.

## Medidas fijadas (`resumen.txt`)

Fidelidad, media de los 20 años que acaban en el que se indica:

| Semilla | Año 200 | 400 | 600 | 800 | 1000 | Pendiente, años 701-1000 (por siglo) |
|---|---|---|---|---|---|---|
| 1 | 0,699 | 0,582 | 0,758 | 0,785 | 0,726 | −0,015 |
| 2 | 0,578 | 0,735 | 0,738 | 0,751 | 0,558 | −0,092 |
| 3 | 0,562 | 0,619 | 0,752 | 0,814 | 0,617 | −0,046 |
| 4 | 0,620 | 0,532 | 0,758 | 0,772 | 0,770 | −0,003 |
| 5 | 0,616 | 0,704 | 0,811 | 0,785 | 0,759 | −0,001 |
| 6 | 0,711 | 0,717 | 0,750 | 0,772 | 0,686 | −0,048 |
| **Media** | **0,631** | **0,648** | **0,761** | **0,780** | **0,686** | **−0,034** |
| Desviación entre semillas | 0,062 | 0,083 | 0,026 | 0,021 | 0,084 | 0,035 |

Testigo de la fidelidad, igual:

| Semilla | Año 200 | 400 | 600 | 800 | 1000 |
|---|---|---|---|---|---|
| 1 | 0,771 | 0,585 | 0,403 | 0,502 | 0,292 |
| 2 | 0,628 | 0,511 | 0,697 | 0,640 | 0,624 |
| 3 | 0,497 | 0,463 | 0,658 | 0,468 | 0,578 |
| 4 | 0,696 | 0,762 | 0,593 | 0,690 | 0,573 |
| 5 | 0,582 | 0,568 | 0,380 | 0,485 | 0,817 |
| 6 | 0,461 | 0,278 | 0,677 | 0,800 | 0,657 |
| **Media** | **0,606** | **0,528** | **0,568** | **0,597** | **0,590** |
| Desviación entre semillas | 0,118 | 0,159 | 0,141 | 0,134 | 0,171 |

Por franjas de latitud en el año 1000, de la 0 a la 7 (las de los extremos son las polares), media de las seis semillas: 0,645 · 0,690 ·
0,707 · 0,675 · 0,675 · 0,729 · 0,698 · 0,631. Las semillas, una a una, en `resumen.txt`.

## Lectura con el criterio del diseño

| Lectura | Qué pedía | Qué sale |
|---|---|---|
| Llega a 1 | Más de 0,95 en el año 1000, en al menos 5 de 6 | 0 de 6 |
| Se para en un valor intermedio | Pendiente final entre −0,01 y +0,01 por siglo, en al menos 5 de 6 | 2 de 6 (semillas 4 y 5) |
| Sigue subiendo | Pendiente final positiva en las 6 | 0 de 6: las seis son negativas |
| **No concluyente** | Lo demás | **Esto** |

**El testigo se aleja de 0,5**, como el diseño pedía avisar: en el año 1000 está a más de 0,1 en cuatro semillas (1, 2, 5 y 6), entre 0,29
y 0,82. La deriva sola mueve mucho un gen en un tablero de unos 1 540 organismos.

## Exploratorio, decidido después de ver los datos

Todo sale de las columnas `fidelidad_media` y `testFidelidad_media` de `fidelidad.csv.gz` (grupo `esp:Herederos`): media de cada año y
después media de los años que se indican, por semilla. Entre corchetes, intervalo del 95 % con 6 semillas (t de Student). Los tramos se
eligieron mirando las series, así que estos intervalos son optimistas.

| Años | Fidelidad | Testigo | Diferencia | Semillas con diferencia positiva |
|---|---|---|---|---|
| 1-100 | 0,496 | 0,579 | −0,083 [−0,172, 0,007] | 1 de 6 |
| 101-200 | 0,612 | 0,598 | 0,014 [−0,089, 0,117] | 3 de 6 |
| 201-1000 | 0,709 [0,676, 0,741] | 0,548 | 0,160 [0,093, 0,228] | 6 de 6 |
| 501-1000 | 0,741 [0,720, 0,762] | 0,558 | 0,183 [0,082, 0,283] | 6 de 6 |
| 981-1000 | 0,686 [0,598, 0,774] | 0,590 | 0,096 [−0,105, 0,296] | 4 de 6 |

- **Nunca se acerca a 1.** La media anual más alta de toda la corrida es 0,858 (semilla 5, año 636).
- **La selección se ve promediando siglos, no en un momento suelto.** En los últimos 20 años la diferencia con el testigo no se distingue
  de cero; en 800 años de media, sí.
- **Coincide con lo que salió bajando desde arriba.** En la [comprobación del hallazgo 19](../../../comprobaciones-1-a-6/RESULTADOS.md),
  con otras semillas y empezando en 0,95, la fidelidad iba por 0,749 [0,721, 0,777] a los 131-150 años. Aquí, empezando repartida entre
  0 y 1, va por 0,741 en los años 501-1000.
- **La bajada final no se sabe qué es.** Las seis pendientes de los años 701-1000 son negativas, pero las seis de los años 501-800 son
  positivas (media +0,021 por siglo). En los años 701-1000, las del testigo, que no tiene selección, van de −0,040 a +0,172.
- **El criterio de «se para» era demasiado estricto para este tablero.** Pedía pendientes de menos de 0,01 por siglo, y el testigo pasa de
  ahí en las seis semillas solo por azar. Con 2 048 casillas, es probable que una fidelidad en equilibrio tampoco lo cumpla.

## Hipótesis, sin comprobar

Lo más sencillo que encaja es que la selección empuje hacia arriba, la mutación (que rebota en 0 y en 1) hacia el centro, y el equilibrio
quede cerca de 0,74, con vaivenes de siglos por el azar. No se ha descartado una bajada lenta a partir del año 800.

## Límites

- Solo vale para 64 × 32, hasta el año 1000 y con seis semillas. En el tablero por defecto (128 × 64), donde a los 200 años seguía
  subiendo, no se ha alargado.
- Las franjas polares se quedan vacías en parte del año: sus medias salen solo de las muestras en que hay alguien.
