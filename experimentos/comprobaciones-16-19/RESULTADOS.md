# Comprobaciones de los hallazgos 19.1 y 19.5, del experimento 16 y del artículo «Callejones con puerta trasera»: resultados

**Hechas el 27 y el 28-12-2026.** Preguntas, criterios y predicciones: [PLAN.md](PLAN.md), comiteado antes de simular (`09d32fc`). Después solo se ha cambiado en él la hora
límite. Sin revisar por Juan Luis.

| | Qué se ponía a prueba | Veredicto, con el criterio escrito antes | Simulaciones |
|---|---|---|---|
| C1 | 19.5: con tóxicos, el cromosoma es más corto | **No concluyente.** 3,3 letras menos [−2,5, 9,1]; lo publicado era 17,5 | 12 por serie |
| C1b | Un gasto parecido basta para acortarlo | **Sin veredicto:** C1 no confirma que haya acortamiento | 12 |
| C2 | Artículo: las tres formas de vida conviven de forma prolongada en el mundo de las 03:32 | **No se repite:** 0 de 12 mundos (intervalo, de 0 a 26 %) | 12 |
| C2b | Las plantas expuestas y las protegidas son dos grupos | **No concluyente:** 2 de 11 mundos (de 2 a 52 %) | 11 |
| C3 | Conviven con otras tablas de código | **Poco frecuente:** 1 de 12 (de 0 a 38 %) | 4 por tabla, 3 tablas |
| C3b | Depende de la tabla | **No concluyente** (p = 0,5) | 12, 4, 4 y 4 |
| C4 | 19.1: en 120 años no hay una longitud única | **Se confirma** | 12 por partida |
| C4 | 19.1: la longitud de partida deja huella | **De 20 a 40 letras, sí. De 40 a 80, no concluyente** | 12 por partida |
| C5 | 16: hay persecución entre armas y talones | **Se confirma con γ = 1.** Con γ = 1,5 falta simular | 12 |

**Lo que usa el artículo (C2, C2b y C3) está completo.** Solo falta C5 con γ = 1,5, que es del experimento 16.

Los intervalos son del 95 % salvo donde se dice otra cosa. «Posterior» marca lo que se ha mirado después de ver los datos: ayuda a leerlos, pero no cambia ningún veredicto.

## C1. ¿Es más corto el cromosoma con tóxicos?

**Medido** (letras de media en los años 20 a 40, semillas 7 a 18):

| Serie | Letras | Nivel de fotosíntesis | Tablero ocupado |
|---|---|---|---|
| Base | 51,3 [46,6, 56,1] | 10,5 | 100 % |
| Dos tóxicos | 48,0 [44,2, 51,9] | 13,0 | 76 % |
| Más gasto para todos (`mantenimiento=1.67`) | 49,5 [45,4, 53,6] | 12,9 | 100 % |

Base menos tóxicos: 3,3 letras [−2,5, 9,1]. Para confirmarlo, el intervalo tenía que quedar por encima de 0; para decir «no se repite», por debajo de 8,75. No cumple ninguna de las dos cosas.

**Lectura.** Las semillas nuevas no confirman el 19.5 ni lo desmienten. Si hay acortamiento, con estos datos es de 9 letras como mucho, no de 17,5. Lo que sí se repite
es que con tóxicos hace falta más fotosíntesis y queda vacío un cuarto del tablero.

**Posterior.** La diferencia con lo publicado está sobre todo en la base, no en los tóxicos: 61,6 letras con las semillas 1 a 6 y 51,3 con las nuevas (10,2 [3,1, 17,4]). Seis
semillas eran pocas. Juntando las 18, la diferencia es de 8,0 [2,9, 13,1], pero ahí están las seis que dieron la idea, así que no sirve de prueba.

**Predicción** (se confirma, con unas 17 letras): fallada.

## C2. ¿Se repite la convivencia del mundo de las 03:32?

**Medido.** En ninguno de los 12 mundos nuevos cada forma llega al 5 % de la población durante más de la mitad de los años 10 a 20. El que más se acerca está así el 24 % del tiempo.
Sale 0 de 12 de todas las maneras previstas:

- con el 5 % y con el 10 %;
- decidiendo quién vive de la luz con lo que hace falta en su latitud, como aquí, o en el ecuador, como en el artículo;
- buscando una racha de dos años seguidos en cualquier momento (la más larga es de 1,5).

**El mundo del artículo** (semilla 1, no cuenta para el veredicto) convive el 63 % del tiempo con el umbral del ecuador y **el 47 % con el de cada latitud**: con este deja de cumplir. Su racha más
larga es de 3 años. El artículo ya lo dice en «Límites».

**Los linajes duraderos de cazadores sí se repiten:** en 4 de 12 mundos (de 10 a 65 %).

**Lectura.** El mundo que vio Juan Luis es un caso real, pero no es lo típico ni con sus propios parámetros. El resultado vale para este juego de parámetros, tablero y plazo.

**Posterior: qué forma falta y quiénes son esos «cazadores».** Casi siempre faltan los cazadores: en 11 de los 12 mundos no llegan al 5 % en más de tres cuartas partes de las muestras.
Además, con el umbral por latitud muchos de los que cuentan como cazadores son **plantas con algo de ataque que viven demasiado cerca del polo**; en el ecuador cubrirían gastos con su luz. Son más de
la mitad de los «cazadores» en 16 de los 24 mundos nuevos de C2 y C3 (mediana, 77 %), y solo el 4 % en el mundo del artículo. No se sabe de qué viven. El 0 de 12
no depende de ellas: con el umbral del ecuador, que no las cuenta como cazadores, sale lo mismo.

**Predicción** (1 o 2 de 12 con el 5 %, ninguno con el 10 %): fallada por poco en lo primero y acertada en lo segundo.

### C2b. ¿Son dos grupos de plantas?

**Medido.** La defensa tiene dos montones separados por el ataque típico de los cazadores, más de la mitad del tiempo, en 2 de los 11 mundos con cazadores suficientes
(de 2 a 52 %). En el mundo del artículo, el 41 % del tiempo.

**Lectura.** No concluyente. Según el plan, la frase no puede decir «tres formas de vida», sino **«cazadores y plantas a los dos lados de su ataque típico»**.

**Predicción** (no concluyente, por falta de mundos con cazadores): acertada en el veredicto, no en el motivo.

## C3. ¿Y con otras tablas de código?

**Medido.** Cumple 1 de 12: la semilla 5 con la tabla 1, el 51 % del tiempo (37 % con el umbral del ecuador). Con el 10 %, ninguno. Por tablas: la 0, 0 de 12; la 1, 1 de 4; la 2, 0 de 4; la 10,
0 de 4. Hay linajes duraderos de cazadores en 4 de 12 (de 10 a 65 %).

**Lectura.** También con otras tablas la convivencia prolongada es poco frecuente. Si depende de la tabla no se puede saber con cuatro mundos en cada una.

**Predicción** (2 o 3 de 12, y C3b no concluyente): cumplió uno menos; C3b, acertada.

## C4. ¿Hay una longitud óptima? ¿Deja huella la de partida?

**Medido** (120 años, semillas 7 a 18):

| Se empieza con | Letras, años 90-120 |
|---|---|
| 20 | 59,7 [55,6, 63,8] |
| 40 | 75,1 [67,8, 82,5] |
| 80 | 86,4 [76,9, 96,0] |

| Diferencia | Años 50-60 | Años 90-120 (98,3 %) | Cambio de los años 50-60 a los 110-120 | Veredicto |
|---|---|---|---|---|
| 40 menos 20 | 14,9 [9,2, 20,6] | 15,4 [5,3, 25,6] | −0,5 [−8,7, 7,8] | distintas; deja huella |
| 80 menos 40 | 25,4 [18,4, 32,5] | 11,3 [−3,0, 25,6] | −13,9 [−24,3, −3,4] | no concluyente; se acercan |
| 80 menos 20 | 40,3 [33,2, 47,5] | 26,7 [14,0, 39,5] | −14,3 [−25,0, −3,7] | distintas; deja huella; se acercan |

**Lectura.** El 19.1 se sostiene: tras 120 años el sitio al que se llega depende de dónde se empezó. La serie de 80 se va acercando a las otras, así que esto no dice que no acaben juntándose.
La auditoría veía que las de 40 y 80 se juntaban y luego se separaban; con estas semillas no pasa: se acercan poco a poco. Encaja con Wagenaar y Adami (2004): en su mundo digital la longitud del genoma también
depende del azar y de la historia (cotejado en `notas/jornada-2026-12-26/bibliografia-a-fondo.md`).

**Posterior.** La diferencia está sobre todo en las letras de más, como dice el 19.1: de 20 a 80, 24,6 [17,3, 31,9] letras de más y 6,2 [4,6, 7,9] útiles (años 60 a 120). Con las 18
semillas por partida, publicadas y nuevas, se llega a 59, 74 y 85 letras, y también se distinguen la de 40 y la de 80: 11,6 [1,6, 21,6], al 98,3 %.

**Predicción.** Acertada en los veredictos; fallada en que la de 20 y la de 40 se fueran acercando.

**Con qué regla.** C1 y C4 corrieron con la regla publicada, `mutacionLongitud = 0,005`: al nacer, y por cada letra. La regla nueva (`mutacionLongitudCiclo`: por individuo y ciclo, tenga las letras que
tenga) está pendiente del visto bueno de Juan Luis y no está en `main`. **Nada de esto vale sin más para ella.**

## C5. Experimento 16: ¿hay persecución entre armas y talones?

**Medido con γ = 1** (3 armas, últimos 30 de 40 años, semillas 7 a 18). El *giro* mide si el arma sube después de que suba el talón que aprovecha y si el talón baja después de que suba el arma; 0 es
que no hay orden en el tiempo.

| Retrasos de hasta | Giro | En los repartos testigo |
|---|---|---|
| **60 días (decide)** | 0,702 [0,686, 0,718] | −0,013 [−0,033, 0,007] |
| 120 días | 0,499 [0,487, 0,512] | −0,019 [−0,050, 0,012] |
| 360 días | 0,146 [0,139, 0,154] | −0,043 [−0,098, 0,012] |

El arma más eficaz cambia de un año al siguiente 20,0 veces de 29 [18,0, 22,0]. Sorteándola saldrían 19,3; en los testigos, 11,8 [9,4, 14,1].

**Lectura.** Hay persecución, y clara. Va más deprisa que un año: por eso, mirando de año en año, parecía un sorteo. La auditoría tenía razón en que contar cambios anuales no lo demostraba; la conclusión de la
ficha era correcta, pero no por el motivo que daba.

**Posterior.** El arma va unos 39 días detrás del talón [37, 41]. No se ve una vuelta de duración fija.

**Predicción** (giro de 0,05 a 0,2): el signo, acertado; el tamaño, muy corto.

**γ = 1,5: sin veredicto, porque no se ha simulado.** No cupo en la tercera tanda. El plan le da veredicto propio, así que está en la cola como `comp16-19-resto`, detrás de las demás. No la usa el artículo.

**Posterior: dos cosas más del 16 con estas 12 simulaciones** (γ = 1):

- **Especialistas y generalistas están presentes a la vez en las 12:** el 19,3 % y el 19,0 % de los cazadores. Pero los generalistas son menos que en su testigo (30,7 %) y los especialistas, más (10,7 %).
- **A los cazadores se los comen en proporción a los que hay:** son el 13,4 % de la población y el 13,4 % de las presas (razón, 1,00 [0,99, 1,01]). No hay señal de niveles tróficos.

## Cambios que propongo en los hallazgos 16.x a 19.x

No he tocado ninguno: lo decide Juan Luis. «Auditoría» es `notas/jornada-2026-12-26/auditoria-hallazgos-16-17-19.md`, que da las cifras completas.

### Experimento 16 (ficha sin fusionar; el resultado del barrido está sin comitear en su worktree)

| Frase actual | Propuesta | En qué se apoya |
|---|---|---|
| «no salen especialistas y generalistas conviviendo en ninguna de las diez combinaciones» | «La selección no favorece a la vez a especialistas y generalistas en ninguna de las diez. Con 3 armas y γ de 1 a 1,5 los dos están presentes (más del 10 % de los cazadores cada uno), pero hay menos generalistas de los que habría sin selección» | Auditoría, 6 semillas; con γ = 1, 12 de 12 semillas nuevas (posterior) |
| «Persecución: sí, en las diez. Sigue sin comprobarse cuántos cambios de arma daría el azar solo» | «Persecución: confirmada con 3 armas y γ = 1 (giro de 0,70 frente a −0,01 en los testigos). Los cambios anuales no la demuestran: son los de un sorteo. En las otras nueve no está comprobada» | C5, 12 semillas |
| «Niveles tróficos: sí, salvo con γ = 0,5» | «No hay señal de niveles tróficos: a los cazadores se los comen en proporción a los que hay, o algo menos» | Auditoría, razones de 0,81 a 1,16; con γ = 1, 1,00 [0,99, 1,01] en 12 semillas nuevas (posterior) |
| «Hay quien vive de cazar: solo con γ ≤ 1» | «La caza aporta más del 10 % de la energía en todas las semillas solo con γ ≤ 1; con γ = 0,5 la hacen casi toda plantas armadas» | Auditoría |
| «de γ = 1 en adelante, solo los especialistas» | Añadir: «con 5 armas y γ = 1 o 2, la diferencia con el testigo no se distingue de cero» | Auditoría: +0,3 [−0,2, 0,8] y +3,2 [−0,3, 6,7] puntos |

### Experimento 17 (no se ha simulado nada; son las redacciones de la auditoría)

| Frase actual | Propuesta | En qué se apoya |
|---|---|---|
| 17.1: «Con una química sorteada, la vida se enciende» | «En las 4 tablas de cada 100 que exigen cadenas de varias rutas y donde vivir es muy improbable, la vida se enciende en 46 de 48 ejecuciones» | Las 4 no se sortearon: son las que cumplen una regla |
| 17.2: «menos de lo que se fijó como criterio» | «…de 5 a 15 veces menos; con estas semillas no se puede decir si llega a las 10 que pedía el criterio» | Con 12 semillas, los cuatro intervalos contienen las 10 veces |
| 17.3: «con luz 6, 3 veces menos» | «En la tabla 88, la ventaja pasa de unas 8 veces con luz 4 a unas 300 con luz 2. Con luz 5 o 6, de 2 a 3 de cada 6 ejecuciones se atascan» | La cifra de luz 6 deja fuera 3 de 6 ejecuciones |
| **17.4: «en la 88 no [es la más fácil por azar]». Es un error** | «En la 88, donde por azar caería en ella el 55 %, la llevan 11 de 12. En las otras tres el azar ya la da entre el 67 y el 99,7 % y no se distingue» | En la 88 también es la más fácil: 0,546; la siguiente, 0,241 |

### Experimento 18

Ninguno: no estaba en la auditoría ni lo he comprobado.

### Experimento 19

| Frase actual | Propuesta | En qué se apoya |
|---|---|---|
| 19.1: «desde 20, 40 y 80 letras se llega a 57, 71 y 84. […] la longitud de partida deja huella» | «desde 20, 40 y 80 letras se llega a 59, 74 y 85 (18 semillas por partida: las 6 de antes y 12 nuevas). La diferencia está sobre todo en las letras de más. La de partida deja huella de 20 a 40; la de 80 se va acercando a las otras, y no se sabe si acaban juntándose» | C4 |
| 19.3: «el cromosoma se alarga aunque las letras cuesten […] Solo con el gasto más alto crece menos» | «Partiendo de 40 letras, el cromosoma crece en 40 años con cualquier gasto probado. Con 0,02 queda más corto que con 0,005 y 0,01. Con seis semillas no se puede medir el efecto de los gastos menores» | Auditoría |
| **19.5: «Con tóxicos, el cromosoma es más corto: 44 letras frente a 62»** | «No está confirmado que con tóxicos el cromosoma sea más corto. Salió con las semillas 1 a 6 (44 letras frente a 62), pero con otras 12 la diferencia es de 3 letras, y puede ser cero (48 frente a 51). Sí hace falta más fotosíntesis: 13 frente a 10,5» | C1 |
| Cabecera del 19: «Seis semillas y 40 años por ecosistema» | Añadir que el 19.1 y el 19.4 son de 120 años | Auditoría |
| Preguntas abiertas: «Hacen falta corridas de 120 años o más» | «A los 120 años tampoco, aunque la de 80 se va acercando. Hacen falta corridas más largas» | C4 |

El 19.2 y el 19.4 se quedan como están (sólidos en la auditoría). Los 19.6 a 19.8 son posteriores a ella y no los he comprobado. Si se aprueba el cambio del 19.5, hay que cambiarlo también en la ficha y en la
gráfica de `descripcion.html`, que lo dan por hecho.

### Artículo «Callejones con puerta trasera» (`articulos/callejones-evolutivos/index.html`)

| Frase actual | Propuesta |
|---|---|
| Línea 54: «Las tres formas de vida conviven de forma prolongada en un solo mundo […] y ese mundo no se ha repetido con otra semilla» | «Cazadores y plantas a los dos lados de su ataque típico conviven de forma prolongada en un solo mundo […]. Repetido con otras 12 semillas, no vuelve a pasar en ninguna (el intervalo del 95 % llega al 26 %)» |
| Línea 86: «es una sola semilla: no se sabe si otro mundo con los mismos parámetros haría lo mismo» | «Otros 12 mundos con los mismos parámetros no hicieron lo mismo: el que más, convivió el 24 % del tiempo. Con otras tres tablas de código lo hizo 1 de 12, y por poco (51 %)» |
| Línea 128: «Lo cumplió uno de los 15 mundos que llegaron al año 10, y ninguno de los diez de comprobación» | Añadir: «ni ninguno de otros 12 con sus mismos parámetros» |
| Línea 134: «Queda por saber si las plantas protegidas y las expuestas son dos grupos o los extremos de uno solo» | Añadir: «En 12 mundos nuevos tampoco se ha podido decidir: la defensa forma dos montones en 2 de 11» |
| Primer punto de la respuesta corta: linajes duraderos «en 3 de los 10 que se simularon para comprobarlo» | Añadir: «y en 4 de otros 12 con los parámetros de las 03:32» |

Las cifras de la tabla nueva usan el umbral de cada latitud, y las del artículo, el del ecuador; con el del ecuador el 24 % es un 4 % (otro mundo) y el 51 %, un 37 %. Hay que decir cuál se usa.

## Límites

- C2 y C3 son un solo juego de parámetros, con cromosomas de 30 letras. C1 y C4, el tablero de 64 × 32 y la tabla de código 0. C5, una combinación de las diez del 16.
- Lo de «cazador», «expuesta» y «protegida» son cortes puestos por nosotros, no grupos encontrados en los datos.
- C1 podría decidirse con más semillas, pero no las he añadido: seguir hasta que salga algo favorece que salga. Haría falta un plan nuevo con el número fijado antes.

## Cómo rehacer las cifras

    node experimentos/comprobaciones-16-19/analisis.mjs     # los veredictos: resultados/informe.txt
    node experimentos/comprobaciones-16-19/posterior.mjs    # lo marcado «posterior»: resultados/posterior.txt

Las simulaciones se repiten con `lanza.sh` (se salta lo hecho). En `resultados/` está todo lo que leen esos dos guiones. Los niveles de cada organismo (`*-crudo.br`, 139 MB) no van en git; solo sirven para volver a clasificar los mundos
con otros criterios. El 16 se simuló desde una copia de su rama (`0e4a79d`) con `armas-series.patch`, que solo guarda más datos.
