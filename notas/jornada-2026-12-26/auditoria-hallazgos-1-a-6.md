# Auditoría de los hallazgos de los experimentos 1, 2, 3, 4 y 6

Hecha el 2026-12-26, solo leyendo código, fichas y resultados guardados. No se ha simulado nada.

## Resumen

1. De 43 hallazgos (1-24, 4.1-4.8 y 6.1-6.11): **17 sólidos, 17 se sostienen con matices, 8 dicen más que los datos y 1 no es comprobable** sin simular.
2. **Las cifras están bien copiadas.** Todas las principales que he podido recalcular coinciden con lo publicado. Lo que falla es la lectura: causas sin control, ausencias de efecto sin intervalo y datos propios que matizan el titular y no se citan.
3. **Problema 1: causas sin control en el experimento 2** (12 y 14). Que los de rumbo ganen «colonizando» se apoya solo en el reparto por latitud; falta la competencia sin estaciones. Y el «precio de colonizar» lo pagan igual los errantes cuando están solos (experimento 1: 92 días y 75 % de inanición, casi lo mismo que los de rumbo en el 2).
4. **Problema 2: en el experimento 4 hay una comparación vacía y un titular que sus propios datos desmienten.** El «no hay diferencia» de 4.3 con estaciones a 45° mide un tramo en que los carnívoros ya han muerto (viven el 4,8 % de la ventana, mediana). El «ningún caso» de 4.1 tiene al menos una excepción en la calibración. Además, el tamaño del tablero cambia el resultado (4.2) y no se dice.
5. **Problema 3: el umbral de parentesco (6.11).** Con luz 4 el umbral medio no se distingue del azar (15,2; intervalo 10,2 a 20,2; azar 16,5), y el «30-75 % de encuentros sin ataque» no mide la paz.
6. También: la bajada inicial de la fidelidad (20) sale en un montaje de cuatro; el relevo «constante» (9) pierde el 41 % del terreno en la primera década; 6.9 calla rebrotes de hasta 6 059 muertes al año.
7. Buena noticia para el artículo: la pregunta «¿dónde se detiene la fidelidad?» (19) tiene ya media respuesta guardada. En el tablero pequeño se para en torno a 0,70 desde el año 100.
8. Criterios fijados antes: consta en git para el experimento 4. Para el 1, el 2 y el 3 no consta (ficha, datos y hallazgos entraron en el mismo commit, `1ce5542`). En el 6, el corte de «equilibrio» se fijó después, y la ficha lo dice.
9. Los «±» del experimento 6 son errores típicos calculados dividiendo por n y no por n − 1: salen un 9 % pequeños. No cambia ninguna conclusión.
10. Lo que más ganaría el artículo cuesta poco: las cuatro primeras simulaciones del final suman entre hora y media y tres horas y media con 6 hilos.

## Cómo leer esto

- **Recalculado:** «sí», desde el CSV o el informe por semilla, con programa propio. «Del informe», solo he podido cotejar la cifra con la salida guardada, porque los datos de cada organismo no se guardaron.
- **Intervalos:** al 95 %, con la t de Student entre semillas (la semilla es la unidad, no el organismo). «Signos» es la prueba de los signos bilateral. Con 6 semillas, lo más que puede dar es p = 0,031.
- Mis cuentas son **análisis posteriores a los datos**: sirven para calibrar lo publicado, no como prueba nueva.
- Los programas están en `/private/tmp/claude-501/s/779390949202/scratchpad/auditoria-a/` (carpeta temporal): `e123.mjs`, `e3b.mjs`, `e4.mjs`, `e4cal.mjs`, `e6.mjs`, `e6b.mjs` y `resto.mjs`.

## Tabla

| Nº | Afirmación | Clase | Semillas | Recalculado y cifra | Matiz |
|---|---|---|---|---|---|
| 1 | Se acaba a menos de una casilla de donde se nació | sólido | 3 | Sí, la media: 0,781 [0,66, 0,90]. Mediana y 61 %, del informe | El 23 % sí se aleja más de una casilla |
| 2 | Suman 520 casillas para alejarse 0,78 | con matices | 3 | Del informe | La mediana del camino es 20,5 |
| 3 | Tablero lleno; se alejan ocho veces menos que en uno vacío | con matices | 3 | Del informe: 0,0091-0,0097; 11,3 / 1,37 = 8,2 | El 11,3 es una cuenta, no una simulación |
| 4 | Hay selección contra moverse | sólido | 3 | Sí: −0,220 [−0,274, −0,166] frente al testigo | Control: gen testigo |
| 5 | Moverse a ciegas perjudica incluso gratis | sólido | 3 | Sí: −0,106 [−0,128, −0,085] | La causa no está medida, y se dice |
| 6 | El coste explica la bajada de 0,146 a 0,058 | con matices | 3 | Sí: 0,087 [0,078, 0,096] | Compara 25 años con 50 |
| 7 | La mayoría muere joven y de hambre | sólido | 3 | Del informe. Otra tanda (años 8-10) da 72-74 % de inanición | — |
| 8 | Los errantes se extinguen | con matices | 6 + 6 | Sí: 9,7 % [5,1, 14,3] a los 60 años; extinción en los años 67-149 | La extinción solo se ha visto en 64 × 32 |
| 9 | Relevo lento y constante | **dice más** | 6 | Sí: 16,4 de los 39,9 puntos se pierden en la primera década | No es constante |
| 10 | La ventaja viene de moverse | sólido | 6 | Sí: control 51,1 % [36,7, 65,6]; diferencia −41 puntos [−56, −27] | — |
| 11 | Medio tablero se vacía y se repuebla | sólido | 6 | Del informe: 0,03-2,2 % en invierno, 100 % en verano | En el experimento 3 llega al 3,6 % |
| 12 | Los de rumbo ganan colonizando esa tierra | **dice más** | 6 | Del informe: 99,5 % y 98,3 % | Falta la competencia sin estaciones |
| 13 | La ventaja está en unos pocos que llegan lejos | con matices | 3 | Del informe: 3,04 % y 0,092 % | Medida la distancia, no la descendencia |
| 14 | Colonizar tiene un precio | **dice más** | 3 | Del informe: 88 y 115 días; 75,9 y 68,9 % | Sin separar por latitud |
| 15 | Ninguna especie evoluciona hacia moverse más | sólido | 6 | Sí: 0,050 [0,044, 0,056] y 0,046 [0,046, 0,047] | — |
| 16 | A la larga ganan los herederos | con matices | 6 | Sí: 6 de 6 | Bilateral, p = 0,031; solo en 64 × 32 |
| 17 | La ventaja de heredar es pequeña | con matices | 6 | Sí: 47 % [36, 58] de los dos con rumbo | Hay empate; «pequeña» no se deduce de él |
| 18 | La fidelidad evoluciona hacia valores altos | sólido | 6 | Sí: 0,635 [0,580, 0,690] | Sin gen testigo; la referencia (0,5) es teórica |
| 19 | No se sabe dónde se detiene | con matices | 6 | Sí: +0,125 por siglo [0,066, 0,185] | En 64 × 32 ya se ha parado, en 0,70 |
| 20 | Al principio baja | **dice más** | 6 | Sí: −0,059 [−0,075, −0,044] | No sale en los otros tres montajes |
| 21 | En 60 años el efecto no se ve | con matices | 6 | Sí: 0,493 [0,404, 0,582] | Sin intervalo; choca con el 20 |
| 22 | Sin estaciones, la fidelidad baja | sólido | 6 + 6 | Sí: 0,40 [0,32, 0,48]; diferencia 0,29 [0,20, 0,38], 6 de 6 | Una semilla acaba en 0,53 |
| 23 | Con `costeMovimiento = 0` nadie salta | sólido | 3 | Comprobado en `js/motor/ciclo.js:345` y en `sin-salto.txt` | — |
| 24 | Los experimentos se repiten al número | no comprobable | — | No: la segunda ejecución no se guardó | Lo vigila `tests/replicabilidad.test.js`; no lo he ejecutado |
| 4.1 | Ningún caso en que los carnívoros eviten extinciones | **dice más** | 40 + 120 parejas | Sí: 0 de 160 en el experimento y **1 de 264** en la calibración | Falta la cota |
| 4.2 | Con día y noche los carnívoros acaban con los herbívoros | con matices | 40 parejas | Sí: 40-0; día 710 | En 64 × 32 también pasa sin día y noche |
| 4.3 | Con carnívoros los herbívoros oscilan más | con matices | 40 + 65 parejas | Sí: 39 de 40 y 65 de 65 | La frase de las estaciones no vale |
| 4.4 | La luz de más se la llevan los carnívoros | **dice más** | 40 y 20 | Sí: herbívoros +23, carnívoros +85, **plantas +2 370** | No se ha medido energía |
| 4.5 | Con carnívoros hay más plantas | sólido | 40 parejas | Sí: ×1,53 [1,47, 1,60]; herbívoros ×0,81 [0,79, 0,83] | — |
| 4.6 | Queda una sola modalidad; la errante, nunca | sólido | 40 + 120 parejas | Sí | No ganan por igual (ver abajo) |
| 4.7 | La fidelidad de los herbívoros baja a 0,085, al revés que en el 3 | con matices | 8 y 13 ramas | Sí: 0,085 y 0,086 (de 0,047 a 0,205) | Sin estaciones, en el 3 también baja |
| 4.8 | La fuerza sube sin que se vea dónde para | sólido | 39 | Sí: 1,87 → 4,05; sube en 37 de 37 | Se va frenando |
| 6.1 | Con luz fija, ni ciclos ni extinciones | sólido | 130 ejecuciones | Sí: 120 equilibrio, 10 irregulares, 0 ciclos | Son las que arrancan; 40 años |
| 6.2 | Se selecciona la defensa, no el ataque | sólido | 6 por luz | Sí: 0,15 [−0,33, 0,64]; defensa +22,1 [21,2, 23,0] | Dar el intervalo |
| 6.3 | Con mucha luz el ataque queda por encima | sólido | 6 por luz | Sí: 1,34 [0,42, 2,26] y 5,64 [2,06, 9,22] | La duda ya está escrita |
| 6.4 | Con más luz, menos fotosíntesis y más defensa | sólido | 6 por luz | Sí: 75,6 → 32,8 y 20,0 → 54,8 | — |
| 6.5 | Arrancar exige más luz que mantenerse | con matices | 6 | Sí: 2 043-2 047 a 2,43 | Pasa por 2,43, no se queda en 2,43 |
| 6.6 | El reparto depende de la historia | con matices | 6 | Sí: 43,8 [40,5, 47,1]; al final, 43,0 | Diez años y un solo ritmo |
| 6.7 | Con combate al azar el ataque se selecciona | con matices | 6 | Sí: 1,18 [1,14, 1,21] | Da por hecha una explicación sin comprobar |
| 6.8 | Con dos ataques, las dos defensas quedan iguales | con matices | 6 por luz | Sí: −0,2 [−1,4, 1,0] y −0,2 [−3,1, 2,8] | «Iguales» necesita su margen |
| 6.9 | La paz no depende del tamaño ni del recambio | **dice más** | 4 y 6 | Sí: razón 1,3 [0,35, 4,9]; recambio, ×9,3 | Calla los rebrotes |
| 6.10 | Carrera de tamaño sin techo; con freno, techo | con matices | 6 | Sí: 90-93 % y 17-39 % del techo | Sin ataques aún crece en 4 de 6 |
| 6.11 | El umbral no llega a un grado; parte de la paz es no querer | **dice más** | 6 por luz | Sí: 15,2 [10,2, 20,2] y 12,2 [8,5, 15,9] | Luz 4 no se distingue del azar |

## Los que no son «sólidos», uno a uno

Las líneas son de `experimentos/HALLAZGOS.md` salvo que se diga otra cosa.

### Experimento 1

**2 (l. 14).** Verificado: media 520 y mediana 20,5 (`desplazamiento.txt`). La media la inflan los pocos que viven mucho. *Propuesta:* «Suman 520 casillas de media (mediana, 20,5) para alejarse 0,78 (mediana, 0,47)».

**3 (l. 16-17).** El 1 % de saltos con sitio está medido. Las 11,3 casillas «de un tablero vacío» salen de una fórmula con la velocidad y la vida de cada uno (`desplazamiento.mjs`, línea «sin estorbos»); no se ha simulado un tablero vacío, donde también cambiaría la vida. *Propuesta:* «…ocho veces menos de lo que darían su velocidad y su vida sin estorbos (cuenta teórica)».

**6 (l. 22).** La diferencia es muy clara, pero compara 25 años (casi gratis) con 50 (con coste). La ficha (l. 99) dice que la velocidad no cambia desde el año 5, y eso **no se puede comprobar**: el experimento 1 no guardó la serie por años. *Propuesta:* añadir «(25 años frente a 50)» o repetir la variante a 50 años.

### Experimento 2

**8 (l. 31).** La bajada está fuera de toda duda: ninguna semilla del experimento (5-16 %) se solapa con el control (28-64 %). Lo que no se ha visto es la extinción en el tablero por defecto. *Propuesta de titular:* «Los errantes pierden terreno, y en el tablero pequeño se extinguen».

**9 (l. 33; ficha 02, l. 138; `descripcion.html`, l. 53).** Puntos perdidos por década: 16,4 · 4,1 · 7,1 · 3,2 · 5,7 · 3,5. En la escala en que se extrapola (el logaritmo de la razón entre especies), −0,72 en la primera década y −0,32 de media en las otras cinco; la diferencia, −0,40 [−0,94, 0,13], no es significativa. Es decir, ni «constante» está demostrado ni se puede decir «no un golpe inicial». La extrapolación sí la reproduzco: años 187 a 378 ajustando los 60 años, y 194 a 355 sin la primera década. *Propuesta:* «El relevo es más rápido en la primera década y después lento. Si siguiera al mismo ritmo…».

**12 (l. 39).** Verificado que los polos son casi solo de los de rumbo, y que en el control inmóvil no lo son (47-49 % de errantes). Pero también pierden en el ecuador, que nunca se vacía: del 50 % al 11,5 % (norte) y 17,6 % (sur). Eso puede ser ventaja local o llegada de descendientes de los colonizadores; estos datos no lo distinguen. Falta el control natural: la misma competencia con `inclinacion=0`. La ficha (l. 168) reconoce que falta la prueba directa; HALLAZGOS no. *Propuesta:* «Los que tienen rumbo dominan la tierra que se vacía cada año (…). Es lo que se espera si ganan colonizándola; falta comprobarlo sin estaciones».

**13 (l. 41).** Lo medido es que más organismos con rumbo llegan lejos. Que «la ventaja está» ahí pediría contar sus crías. *Propuesta:* «Lo que distingue a los de rumbo son unos pocos que llegan lejos…».

**14 (l. 44; ficha 02, l. 157; `descripcion.html`, l. 71).** Los errantes del experimento 1, solos en el mismo mundo, viven 91,6 días y mueren de hambre el 75,0 %: casi lo mismo que los de rumbo del experimento 2 (88 y 75,9 %). Cuando compiten, los errantes viven 115 días porque quedan sobre todo donde nada se vacía (interpretación mía; las ventanas son de años distintos, 41-50 y 21-30). La diferencia parece del **sitio** y no de la especie. *Propuesta:* «Los que tienen rumbo viven menos (…). Lo más probable es que se deba a dónde vive cada especie: los errantes solos, en el experimento 1, viven y mueren como ellos. Falta compararlos en la misma latitud».

### Experimento 3

**16 (l. 53).** La ficha (l. 199-202) da 1 entre 64 y lo llama «indicio fuerte». Es la probabilidad de un solo lado; sin haber predicho quién ganaría, son 2 entre 64 (p = 0,031). HALLAZGOS no da nada. El hallazgo 22 lo apoya por otra vía. *Propuesta:* «En un tablero de 64 × 32, los herederos quedan solos en las seis semillas (p = 0,03). En el tablero por defecto no se ha simulado hasta el final».

**17 (l. 56).** Los herederos son el 47 % de los dos con rumbo, con intervalo del 36 al 58 %: cabe desde una desventaja hasta una ventaja apreciable. *Propuesta:* «A los 60 años no se distingue la ventaja de heredar (47 %, intervalo 36-58 %)».

**19 (l. 61).** Es cierto en el tablero por defecto. Pero en `latitud/fidelidad-por-latitud.csv` (64 × 32, con estaciones) la fidelidad sube 0,19 por siglo hasta el año 100 y después se para: 0,015 por siglo [−0,08, 0,11], en torno a 0,70. En el tablero pequeño con tres especies, la media se estabiliza cerca de 0,76 hacia el año 200, y en los últimos cien años baja en 5 de 6 semillas. *Propuesta:* «En el tablero por defecto sigue subiendo a los 200 años; en el de 64 × 32 se detiene en torno a 0,7 desde el año 100». Hay que cambiar también la pregunta abierta de la l. 274.

**20 (l. 62).** Cambio de la fidelidad entre los años 0 y 10:

| Montaje | Cambio | Semillas en que baja |
|---|---|---|
| Solo herederos, 128 × 64 (el del hallazgo) | −0,059 [−0,075, −0,044] | 6 de 6 |
| Tres especies, 128 × 64 | −0,041 [−0,138, 0,057] | no concluyente |
| Tres especies, 64 × 32 | −0,014 [−0,206, 0,177] | no concluyente |
| Solo herederos, 64 × 32 | +0,008 [−0,070, 0,085] | no concluyente |

Los tres últimos tienen tanta dispersión que no lo desmienten, pero tampoco lo confirman. No consta que se buscara de antemano. *Propuesta:* «Con solo herederos en el tablero por defecto baja a 0,44 en los primeros 10 años, en las seis semillas; en los otros tres montajes no se distingue».

**21 (l. 64).** Falta el intervalo: 0,49 [0,40, 0,58]. Con eso no se puede decir que «parece un gen sin efecto», sino que no se ve. Y el hallazgo 20 sí ve un efecto a los 10 años con más herederos. *Propuesta:* «Con las tres especies, a los 60 años no se distingue de un gen sin efecto (0,49, intervalo 0,40-0,58)».

**24 (l. 262).** La segunda ejecución del experimento 2 no está guardada. Se repetiría con la orden 1 de la ficha 02 y un `diff` contra `dos-especies.csv` (10-30 minutos).

### Experimento 4

**4.1 (l. 78).** En los cinco puntos del experimento es exacto: 0 parejas de 160. Fuera de ellos hay al menos una excepción:
- `calibracion-robustez/b-g1.2`, semilla 111: sin carnívoros, los herbívoros se extinguen el día 40; con ellos queda uno a los 10 años. (Los carnívoros mueren el día 50: es un caso, no una prueba a favor.)
- La propia ficha (l. 370-374) cuenta dos ejecuciones más de la primera calibración en que la rama sin carnívoros los pierde antes del día 36 y la otra los conserva a los 2 años. Sus datos no se guardaron.

En la calibración, el recuento es 83 parejas en que solo se extinguen con carnívoros frente a 1 en que solo sin ellos (264 parejas; mezcla puntos y tableros distintos, así que es descriptivo). Además, «ninguna de 40» deja una cota: hasta un 8,8 % de extinciones cabría en el punto base. *Propuesta:* «En ninguno de los cinco puntos evitan los carnívoros una extinción (0 de 160 parejas). En tres de ellos casi no hay extinciones que evitar, y en otro se extinguen todos».

**4.2 (l. 81).** La cifra es sólida en ese punto. El matiz es el tamaño: en la tabla de calibración (ficha, l. 460-461), con **luz uniforme** y tablero de 64 × 32, los carnívoros acaban con los herbívoros en 5, 6, 6 y 6 de 6 semillas, y sin ellos en 1, 0, 0 y 0. O sea, el hundimiento también sale sin día y noche si el tablero es pequeño, y cabe que en uno mayor que 128 × 64 no saliera con ellos. La ficha dice que en los pequeños muchas extinciones caen justo tras el arranque. La pregunta abierta de la l. 286 («con día y noche y no con luz uniforme») solo vale para 128 × 64. *Propuesta:* añadir «En un tablero de 64 × 32 pasa también con luz uniforme: puede depender del tamaño».

**4.3 (l. 85-87).** El titular es muy sólido. La medida de la fase 4 mezclaba oscilación con tamaño; con la medida corregida de la fase 5 sale lo mismo: 39 de 40, de 1,48 a 1,94 (diferencia 0,39 [0,31, 0,46]). **La última frase no se sostiene.** Con estaciones a 45° los carnívoros mueren hacia el día 210 y la ventana empieza el 100: están vivos el 4,8 % de ella (mediana; máximo, 37 %). Se comparan dos ramas casi siempre sin carnívoros. *Propuesta:* «Con estaciones a 45° no se puede medir: los carnívoros mueren hacia el día 210». Lo mismo en la tabla de la ficha (l. 605).

**4.4 (l. 88).** Medias de los últimos 10 años, con carnívoros, al pasar de luz 2,4 a 4,8: herbívoros de 89 a 112, carnívoros de 49 a 135, **plantas de 3 886 a 6 256**. Sin carnívoros las plantas no cambian (2 519 y 2 582). En número, quien más gana son las plantas; en energía no se ha medido. Las semillas de los dos puntos son distintas (201-240 y 241-260) y la comparación no estaba en el plan. *Propuesta:* «Con carnívoros, los herbívoros apenas aprovechan la luz de más: al doblarla pasan de 91 a 111 (de 110 a 288 si están solos). Crecen los carnívoros (de 52 a 129) y las plantas (de 3 920 a 6 243)».

**4.7 (l. 94).** Faltan los casos: son 8 ramas sin carnívoros y 13 con ellos, las únicas en que ganan los herederos. Baja en las 21, y el modelo de juguete, con gen testigo, lo confirma (lo he recalculado: 0,11 frente a 0,40). Lo que confunde es «al revés que en el experimento 3»: el 4 no tiene estaciones, y sin estaciones la fidelidad del 3 **también baja**, a 0,40 (hallazgo 22). *Propuesta:* «…baja a 0,085 (21 ramas), mucho más que en el experimento 3 sin estaciones (0,40); con estaciones, allí subía».

**4.6, un añadido (sólido).** La modalidad que gana no es indiferente. Sin carnívoros: giro 26, tramos 12 y heredera 2 con día y noche (p < 0,001 frente a un reparto por igual); 14, 5 y 1 con luz 4,8 (p = 0,001). En el punto base (17, 15 y 8) no se distingue (p = 0,19). Es un análisis posterior.

### Experimento 6

**6.5 (l. 121).** Con la luz bajando 0,22 unidades al año, la población pasa por 2,43 en semanas; no se ha dejado la luz quieta ahí. La cuenta de energía hace plausible que aguante (basta F > 83), pero no está simulado. Además, «no arranca» es con un arranque que repone unos 675 000 organismos al azar por semilla, con mucho ataque: el propio arranque puede impedirlo. *Propuesta:* «Con luz 2,4 no arranca desde el azar en 40 años; una población ya formada sigue llena cuando la luz pasa por 2,43…».

**6.6 (l. 124).** «Diez años después… 43,8» es la media de esos diez años; en el último es 43,0. La referencia aguanta: con luz 20 desde el principio, la F es 33,8 ya en el año 2 y 32,0 en los años 15-20. La F sigue bajando 0,10 por año, sin distinguirse de cero [−0,24, 0,04]: puede ser dependencia de la historia o un retraso muy largo. *Propuesta:* «…en los diez años siguientes, fotosíntesis 43,8 de media, frente a 32,8…; no se sabe si acabaría alcanzándola».

**6.7 (l. 127-129).** El 1,18 es muy sólido. La segunda parte, «la selección, mucho más fuerte, baja todas las cifras inútiles», está en la ficha (l. 407-411) como «explicación probable, sin comprobar», y HALLAZGOS la da por hecha. *Propuesta:* «…probablemente porque la selección es mucho más fuerte (sin comprobar)».

**6.8 (l. 130).** Con luz 4 la diferencia cabe entre −1,4 y 1,0 sobre 17,8; con luz 10, entre −3,1 y 2,8 sobre 29,3. «Iguales» vale con ese margen. Lo de la fotosíntesis se sostiene: de los 6,8 puntos que baja con luz 4, 6,0 van a defensa y 0,8 a ataque. *Propuesta:* «…las dos defensas no se distinguen (diferencia menor de 1,4 unidades con luz 4 y de 3,1 con luz 10)».

**6.9 (l. 132).** Dos problemas:
- **Tamaño:** 4 semillas frente a 6. La razón de muertes entre los dos tableros es 1,3, con intervalo de 0,35 a 4,9. No se puede decir que «no depende». El reparto sí es igual (F, diferencia 0,05 [−0,8, 0,9]).
- **«Se apaga en 3-5 años»:** en 2 de las 4 semillas hay rebrotes en los años 28, 33, 34 y 35, de hasta 6 059 muertes al año, cuando lo normal son 100-500. La ficha los cuenta (l. 505-515); HALLAZGOS no.

*Propuesta:* «En el tablero de 128 × 64 el reparto es el mismo y la depredación cae en 3-5 años, con rebrotes sueltos en dos de cuatro semillas; no se ve diferencia con el pequeño, pero el margen es amplio. Con diez veces más muerte al azar se multiplica por 9».

**6.10 (l. 135-140).** Tres matices: «a unos cientos» es de 518 a 1 527 al acabar el quinto año; «sin techo» son 5 años; y «nadie se acerca a ese techo» es la **media** de la población (17-39 % del techo), que en 4 de 6 semillas seguía creciendo entre un 6 y un 15 % por década. *Propuesta:* «sin ataques, entre 500 y 1 500» y «Sin ataques, la reserva media no pasa del 39 % de ese techo en 40 años, aunque en cuatro semillas aún crecía».

**6.11 (l. 141-144; `descripcion.html`, l. 106).** Tres problemas:
- **El 29,6 % frente al 39,4 %** junta los organismos de seis semillas como si fueran independientes. Lo son las semillas: el umbral medio con luz 4 es 15,2 [10,2, 20,2], que incluye el 16,5 del azar (p = 0,53). Con luz 10 sí queda por debajo (12,2 [8,5, 15,9], p = 0,03). Juntando las 24 ejecuciones, también las de día y noche, queda en 13,5 [11,9, 15,1] (p < 0,001): la dirección es buena, pero no se ve con luz 4 sola. Es una cuenta posterior.
- **El 30-75 % de encuentros «sin ataque por parentesco» no mide la paz.** El motor mira el parentesco antes que las cifras, así que cuenta también a los que no habrían podido comerse al otro, que son la inmensa mayoría: como mucho el 3,3 % de las parejas son comestibles. La medida buena es esa: 0,4-3,3 % con el gen y menos del 0,009 % sin él.
- Con el gen no hay menos muertes: 0,29 por organismo y año frente a 0,039 sin él, con luz 4 (diferencia no significativa, p = 0,24).

*Propuesta:* «El umbral no se fija en un grado concreto y cambia mucho entre semillas; juntando las 24 ejecuciones queda algo por debajo del azar (13,5 frente a 16,5). Con el gen hay muchas más parejas en que uno podría comerse al otro y no lo hace (0,4-3,3 %, frente a menos del 0,01 %)».

## Problemas comunes a varios

- **HALLAZGOS no dice cuántas semillas hay** en los experimentos 1-3 («varias», l. 6). En el 1 y en los hallazgos 13 y 14 son tres.
- **Los «±» del experimento 6** no se explican en HALLAZGOS. Son errores típicos con la desviación dividida por n (`herramientas/capacidades.mjs`, función `desviacion`). Con n − 1 serían 0,19, 0,36, 1,39 y 0,015 en vez de 0,17, 0,33, 1,3 y 0,013.
- **Un solo juego de parámetros** en los experimentos 1-3 (luz todo o nada, ganancia 2,4). Está dicho en la ficha 01 (l. 122) y en las preguntas abiertas.
- **Datos que solo están en este Mac:** `fidelidad-por-latitud.csv`, que sostiene el hallazgo 22, está excluido de git. Se puede regenerar con la orden 4 de la ficha 03, pero para un artículo convendría publicarlo.
- **Series sin guardar:** el experimento 1 entero y casi todo el 6 solo tienen el informe final. Sin repetir no se puede ver, por ejemplo, si la diferencia de `neutra-g20` se va cerrando.

## Incoherencias entre documentos

| Dónde | Qué dice | Qué choca |
|---|---|---|
| `HALLAZGOS.md`, l. 78 | «Ningún caso» en que eviten extinciones | Ficha 04, l. 370-374, y calibración `b-g1.2` |
| `HALLAZGOS.md`, l. 128 | La causa, como hecho | Ficha 06, l. 408: «sin comprobar» |
| `HALLAZGOS.md`, l. 133 | Se apaga en 3-5 años | Ficha 06, l. 505-515: rebrotes en dos semillas |
| `HALLAZGOS.md`, l. 137 | «Unos cientos» | Ficha 06, l. 523: de 498 a 1 530 |
| `HALLAZGOS.md`, l. 39 | «Ganan colonizando» | Ficha 02, l. 168: falta la prueba directa |
| `HALLAZGOS.md`, l. 62 y 64 | Hay efecto a los 10 años / no se ve a los 60 | Son montajes distintos y no se dice en el 20 |
| `HALLAZGOS.md`, l. 286 | Con luz uniforme no se hunden | Ficha 04, l. 460: en 64 × 32, sí |
| `04-depredadores/descripcion.html`, l. 120 y 125 | La robustez «falta por hacer» | Hecha el 2026-12-25. Faltan los hallazgos 4.2 y 4.4 en la app |
| `IDEAS.md`, l. 106 | El experimento 4, «sin fusionar con `main`» | Está en `main` desde el 2026-12-24 |
| `IDEAS.md`, l. 40 | Solo cuenta el experimento principal | Falta la robustez: con día y noche, lo contrario de la hipótesis |
| Ficha 04, l. 549 y 604-607 | Oscilación 0,030 y 0,047 / de 1,2 a 5,7 | Son dos medidas distintas con el mismo nombre |
| `FILOSOFIA.md`, l. 362 | Las plantas acaban dando menos reserva a la semilla con herbívoros | Ficha 04, l. 352-357: una sola semilla |

En `experimentos/README.md` no he encontrado cifras que choquen.

## Qué simulaciones harían falta para cerrar las dudas

Por orden de lo que más ganaría el artículo. No he lanzado ninguna. Los costes son estimaciones con 6 hilos y la máquina libre, a partir de los tiempos que dan las fichas (128 × 64: 6-25 s por año y semilla; 64 × 32, la cuarta parte; experimento 6: 5-6 minutos por orden de 40 años; experimento 4: 76 minutos por 40 parejas de 50 años). Todas van desde la raíz y por la cola.

**1. ¿Ganan los de rumbo sin estaciones?** (12, 13 y 14). 12 semillas, 150 años, 64 × 32: 8-30 minutos.
```
node herramientas/especies.mjs --parametros experimentos/02-dos-especies/parametros.json \
     --semillas 1,2,3,4,5,6,7,8,9,10,11,12 --anios 150 columnas=64 filas=32 inclinacion=0 --salida …
```
Lo mismo con estaciones para las semillas 7-12 (4-15 minutos más). Si sin estaciones los errantes no pierden, el 12 queda demostrado; si pierden igual, hay que retirarlo.

**2. ¿Depende el hundimiento del tamaño del tablero?** (4.2). 10 parejas, 20 años, 256 × 128 (en 128 × 64 la última extinción fue el día 2 520): unos 30 minutos.
```
node herramientas/cadena.mjs --parametros experimentos/04-depredadores/parametros.json \
     --semillas 281,282,283,284,285,286,287,288,289,290 --anios 20 --censo-dias 10 \
     --pareja-anio 0 --pareja-densidad 0.01 densidadCarnivoros=0 \
     modoLuz=binaria ganancia=3.6 columnas=256 filas=128 --salida …
```
Y 20 parejas a 50 años con luz uniforme 2,4 en 64 × 32 (unos 10 minutos), que hoy solo tiene 6.

**3. ¿Está seleccionado el umbral de parentesco?** (6.11). El control que falta es el gen sin ataques. 12 semillas, 40 años, con luz 4 y 10, más las semillas 7-12 con ataques: unos 35 minutos.
```
node herramientas/capacidades.mjs --parametros experimentos/06-ataque-fotosintesis-defensa/parametros.json \
     --semillas 1,2,3,4,5,6,7,8,9,10,11,12 --anios 40 --muestra 10 --media 10 \
     columnas=64 filas=32 poblacionArranque=125 parentesco=si frecuenciaAtaque=0 ganancia=4 --salida …
```

**4. ¿Dónde se detiene la fidelidad?** (19). Empezar por arriba y por abajo y ver si se juntan. 6 semillas por punto de partida, 400 años, 64 × 32: 20-80 minutos en total.
```
node herramientas/especies.mjs --parametros experimentos/03-herencia-del-rumbo/parametros.json \
     --semillas 1,2,3,4,5,6 --anios 400 columnas=64 filas=32 fraccionConRumbo=0 fraccionHerederos=1 \
     fidelidadInicialMin=0.9 fidelidadInicialMax=1 --salida …      # y otra con 0 y 0.1
```

**5. ¿Baja la fidelidad al principio?** (20). Semillas nuevas en el tablero por defecto. 12 semillas, 15 años: 3-13 minutos. Es la más barata.
```
node herramientas/especies.mjs --parametros experimentos/03-herencia-del-rumbo/parametros.json \
     --semillas 7,8,9,10,11,12,13,14,15,16,17,18 --anios 15 fraccionConRumbo=0 fraccionHerederos=1 --salida …
```

**6. ¿Es resto o selección el ataque con mucha luz?** (6.3). 6 semillas, 150 años, guardando la serie: unos 20 minutos.
```
node herramientas/capacidades.mjs --parametros experimentos/06-ataque-fotosintesis-defensa/parametros.json \
     --semillas 1,2,3,4,5,6 --anios 150 --muestra 10 --media 10 \
     columnas=64 filas=32 poblacionArranque=125 caracteristicaNeutra=si ganancia=20 --salida …
```

**7. ¿Se mantiene de verdad una población con luz 2,4?** (6.5). Bajar hasta 2,4 y quedarse 60 años. 6 semillas, 100 años: unos 14 minutos.
```
… la 6 sin caracteristicaNeutra, con --anios 100 ganancia=4 gananciaFinal=2.4 inicioCambioLuz=20 aniosCambioLuz=20
```

**8. Más semillas de la victoria de los herederos** (16). Orden 2 de la ficha 03 con las semillas 7-18: 18-75 minutos. Con 18 semillas el resultado dejaría de depender de un p = 0,03.

**9. Experimento 1 con más semillas y la serie guardada** (4, 5 y 6). Las tres órdenes con las semillas 4-8, todas a 50 años: alrededor de una hora. Hay que añadir antes a `desplazamiento.mjs` la salida por años. Es la menos urgente: el efecto es muy claro con tres.

Sin simular se pueden corregir ya 4.1, 4.3, 4.4, 4.7, 6.7, 6.9, 9, 14, 17, 20 y 21: basta con cambiar la redacción.
