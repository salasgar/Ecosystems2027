# Experimento 2: dos especies

**Característica:** 10, dispersión y migración ([FILOSOFIA.md](../../FILOSOFIA.md)).

## La pregunta

A los errantes del experimento 1 se les añade una segunda especie que avanza en línea recta.
¿Se extingue una de las dos?

## El modelo

Dos especies, iguales en todo salvo en cómo se mueven
([ESPECIFICACION.md](../../ESPECIFICACION.md), «Las especies»):

- **Errantes:** saltan a ciegas, una normal de desviación `v` en cada eje (los del
  experimento 1).
- **Con rumbo:** nacen con una dirección y toda su vida avanzan `v` casillas por ciclo en
  ella, sin azar, cuando pueden. Si la casilla de delante está ocupada (o es el borde de un
  polo) se quedan donde están y lo reintentan al ciclo siguiente. El rumbo de cada cría se
  sortea: no se hereda.

Las dos pagan lo mismo por moverse (`costeMovimiento · v³ · peso²` por ciclo, se muevan o no)
y la especie se hereda sin cambios. En [parametros.json](parametros.json):
`fraccionConRumbo = 0,5` (la mitad de la población inicial es de cada especie) y
`fraccionHerederos = 0`; lo demás, igual que en el experimento 1.

## Cómo repetirlo

Desde la raíz del repositorio. Cada orden escribe por la salida estándar el `.txt` indicado
y, con `--salida`, el `.csv` con una fila por semilla y año.

```
# 1. La competencia, 60 años → resultados/dos-especies.txt y .csv
node herramientas/especies.mjs --parametros experimentos/02-dos-especies/parametros.json \
     --semillas 1,2,3,4,5,6 --anios 60 --salida experimentos/02-dos-especies/resultados/dos-especies.csv

# 2. Hasta la extinción, en un tablero de 64 × 32 → resultados/tablero-pequeno.txt y .csv
node herramientas/especies.mjs --parametros experimentos/02-dos-especies/parametros.json \
     --semillas 1,2,3,4,5,6 --anios 500 columnas=64 filas=32 \
     --salida experimentos/02-dos-especies/resultados/tablero-pequeno.csv

# 3. Control: nadie se mueve → resultados/control-inmoviles.txt y .csv
node herramientas/especies.mjs --parametros experimentos/02-dos-especies/parametros.json \
     --semillas 1,2,3,4,5,6 --anios 60 velocidadInicialMax=0 sigmaVelocidad=0 \
     --salida experimentos/02-dos-especies/resultados/control-inmoviles.csv

# 4. Cuánto se desplaza en vida cada especie → resultados/desplazamiento.txt
node herramientas/desplazamiento.mjs --parametros experimentos/02-dos-especies/parametros.json \
     --semillas 1,2,3 --anios 30 --medida 10
```

Con seis hilos, la orden 1 tarda entre 10 y 30 minutos según lo cargada que esté la máquina.

**En la app:** selector «Experimento» → «2 · Dos especies». Con «Color: Especie» se ve el
reparto en el mapa, y en la pestaña «Especies», cómo cambia con los años.

**Código:** etiqueta de git `experimento-2`. Cifras obtenidas con Node 26.5.0. La orden 1 se
ejecutó dos veces, con dos versiones de la herramienta, y dio los mismos recuentos año a año
en las seis semillas.

## Resultados

### La competencia (orden 1)

Errantes sobre el total de organismos, en tanto por ciento:

| Año | Semilla 1 | 2 | 3 | 4 | 5 | 6 | Media |
|---|---|---|---|---|---|---|---|
| 0 | 49,3 | 49,1 | 49,1 | 51,5 | 49,9 | 48,5 | 49,6 |
| 1 | 39,7 | 48,1 | 39,2 | 58,6 | 58,3 | 51,1 | 49,2 |
| 5 | 31,0 | 44,2 | 25,0 | 54,4 | 43,2 | 33,9 | 38,6 |
| 10 | 28,2 | 42,9 | 17,1 | 44,4 | 38,7 | 27,9 | 33,2 |
| 20 | 20,6 | 34,4 | 15,6 | 42,1 | 39,7 | 22,2 | 29,1 |
| 30 | 14,7 | 28,9 | 10,4 | 31,4 | 35,9 | 10,7 | 22,0 |
| 40 | 9,6 | 23,6 | 11,5 | 27,3 | 30,9 | 10,1 | 18,8 |
| 50 | 6,5 | 19,4 | 8,6 | 15,3 | 23,6 | 5,5 | 13,2 |
| 60 | 5,1 | 13,5 | 5,3 | 11,2 | 15,7 | 7,4 | 9,7 |

A los 60 años conviven en las seis semillas; quedan entre 312 y 959 errantes de unos 6100
organismos. La velocidad media es parecida en las dos especies (errantes 0,050 y con rumbo
0,047, media de los años 41 a 60) y en ambas uno de cada cinco es inmóvil.

### Hasta la extinción (orden 2)

En un tablero de 64 × 32 (la cuarta parte de casillas, unos 1600 organismos) los errantes se
extinguen en las seis semillas:

| Semilla | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Año en que se extinguen los errantes | 149 | 81 | 67 | 119 | 90 | 111 |

### Control: nadie se mueve (orden 3)

Con velocidad 0 y sin mutación de la velocidad, las dos especies son idénticas. A los 60
años, los errantes son el 27,7 %, 56,2 %, 63,9 %, 50,4 %, 64,0 % y 44,5 % (media 51,1 %):
unas semillas suben y otras bajan.

### Dónde vive cada especie (orden 1)

Franjas de 22,5° de latitud, media de los años 56 a 60 de las seis semillas. Los errantes
son entonces el 10 % del total.

| Franja | Ocupación en su invierno | Ocupación en su verano | Errantes entre sus habitantes, en su verano |
|---|---|---|---|
| 67,5–90° N | 0,04 % | 100 % | 0,5 % |
| 45–67,5° N | 2,0 % | 100 % | 6,5 % |
| 22,5–45° N | 90 % | 100 % | 6,9 % |
| 0–22,5° N | 100 % | 100 % | 11,5 % |
| 0–22,5° S | 100 % | 100 % | 17,6 % |
| 22,5–45° S | 91 % | 100 % | 13,8 % |
| 45–67,5° S | 2,2 % | 100 % | 13,2 % |
| 67,5–90° S | 0,03 % | 100 % | 1,7 % |

El rumbo de los supervivientes con rumbo no está sesgado: la media de `|sen rumbo|` va de
0,625 a 0,642 (al azar, 0,637) y la de `cos rumbo`, de −0,027 a 0,004 (al azar, 0).

### Cuánto se desplazan en vida (orden 4)

Muertes de los años 21 a 30, tres semillas: 121 361 errantes y 609 491 con rumbo.

| Desplazamiento neto, del nacimiento a la muerte | Errantes | Con rumbo |
|---|---|---|
| Media | 0,67 casillas | 1,61 casillas |
| Mediana | 0,41 | 0,59 |
| Percentil 90 / percentil 99 | 1,6 / 5,0 | 4,1 / 16,6 |
| Máximo | 21,6 | 192 |
| Se alejan más de 5 casillas | 1,0 % | 8,0 % |
| Se alejan más de 10 casillas | 0,09 % | 3,0 % |
| Camino recorrido, media | 559 casillas | 1,61 casillas |
| Vida, media / mediana | 115 / 10,9 días | 88 / 5,8 días |
| Mueren de inanición | 68,9 % | 75,9 % |

## Hallazgos

1. **Sí: los errantes pierden terreno, y en el tablero pequeño se extinguen.** En el tablero por
   defecto pasan del 50 % al 10 % en 60 años, bajando en las seis semillas; en el tablero pequeño,
   donde da tiempo a verlo, desaparecen en las seis, entre el año 67 y el 149.
2. **Es un relevo lento: más rápido en la primera década y despacio después.** Los errantes
   pierden 16,4 puntos en la primera década y 4,1, 7,1, 3,2, 5,7 y 3,5 en las siguientes. (En
   escala logarítmica, la primera no se distingue de las demás: diferencia −0,40, intervalo del 95
   % de −0,94 a 0,13.) Extrapolando ese ritmo en el tablero por defecto, el último desaparecería
   entre el año 190 y el 390 según la semilla (esto es una proyección: no se ha simulado tanto
   tiempo en ese tablero).
3. **La ventaja viene de moverse, no de un fallo del modelo.** En el control en que nadie se
   mueve no gana ninguna de las dos: unas semillas acaban con más errantes y otras con menos.
4. **Los que tienen rumbo ganan también sin tierra que se vacíe.** Por encima de
   45° de latitud no queda casi nadie en invierno y está todo lleno en verano: medio tablero se
   repuebla cada año. Los casquetes polares, que es adonde hay que llegar desde más lejos, son
   casi solo de los que tienen rumbo (99,5 % en el norte y 98,3 % en el sur); los errantes
   resisten mejor cuanto más cerca del ecuador, donde nada se vacía. Pero no hace falta que se vacíe una franja entera: en 64 × 32 y 60 años (12 semillas), los
   errantes pierden también sin estaciones, aunque menos (−1,40 frente a −2,97 en el cambio del
   logaritmo de la razón; no se sabe si más o menos de la mitad), y con la muerte al azar subida
   para dejar huecos sueltos desaparecen antes del año 60 en las 12 (entre el 17 y el 57)
   ([comprobación](../comprobaciones-1-a-6/RESULTADOS.md)).
5. **Lo que distingue a los que tienen rumbo no es el organismo típico, sino unos pocos que llegan
   lejos.** La mediana del desplazamiento no llega a una casilla en ninguna de las dos especies.
   Pero uno de cada 33 con rumbo se aleja más de 10 casillas; entre los errantes, uno de cada mil.
   En terreno vacío, con la velocidad típica de 0,05, uno con rumbo avanza 5 casillas al día y un
   errante se aleja menos de una.
6. **Los que tienen rumbo no desperdician camino.** Pagan lo mismo por ciclo que un errante
   de su velocidad, pero cada paso que consiguen dar suma distancia: recorren 1,61 casillas
   para alejarse 1,61. El errante suma 559 casillas de vaivén para alejarse 0,67.
7. **No está claro que colonizar tenga un precio.** En el tablero por defecto, los que tienen rumbo
   viven menos (88 días frente a 115; 3 semillas). En 64 × 32, con 12 semillas nuevas, la
   diferencia no aparece: 84,9 frente a 85,8 (−0,8 [−6,4, 4,8]); y cada especie sola, los de rumbo
   viven más (85,5 frente a 75,8). Tampoco sale que mueran más de hambre (77,0 % frente a 77,3 %)
   ([comprobación](../comprobaciones-1-a-6/RESULTADOS.md)).
8. **Ninguna de las dos especies evoluciona hacia moverse más.** Las dos acaban con la misma
   velocidad, baja, y la misma proporción de inmóviles que en el experimento 1.
9. **No hay rumbos mejores que otros entre los supervivientes.** Apuntan por igual en todas
   direcciones. Como el rumbo no se hereda, la selección no tiene dónde acumularse: es lo
   que explora el experimento 3.

## Notas y límites

- **Con la misma `v`, el errante da pasos algo más largos por el mismo precio:** su salto es una
  normal de desviación `v` en cada eje, que mide de media 1,25 · `v`; el que tiene rumbo avanza
  `v` exactas. La diferencia favorece al errante, así que no explica que pierda.
- La ventaja al colonizar del hallazgo 4 se apoya en el reparto por latitud, que es lo que predecía la explicación
  antes de medirlo. No se ha seguido a los colonizadores uno a uno (cuántas crías deja el que
  llega primero), que sería la prueba directa.
- En el tablero pequeño hay menos organismos y el azar pesa más, así que los años de
  extinción no se pueden trasladar tal cual al tablero por defecto.
- El control muestra cuánto puede variar el reparto solo por azar en 60 años (del 28 % al
  64 % de errantes). La caída de los errantes con movimiento, hasta el 5–16 % y en las seis
  semillas, queda muy fuera de ese margen.
