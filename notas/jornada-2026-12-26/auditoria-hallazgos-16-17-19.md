# Auditoría de los hallazgos 16, 17 y 19 y del artículo «Callejones con puerta trasera» (biodiversidad)

Hecha el 2026-12-26 por un agente independiente, solo leyendo. No se ha simulado nada ni se ha tocado ningún archivo del repositorio.

## Resumen

1. Revisadas 24 afirmaciones: **8 sólidas, 10 se sostienen con matices, 6 dicen más que los datos, 0 no comprobables.**
2. Todas las cifras principales recalculadas coinciden con las publicadas. Los fallos están en lo que se dice que significan.
3. **Problema 1, experimento 16 (sin fusionar ni en `HALLAZGOS.md`: se está a tiempo).** Tres veredictos no miden lo que dicen. «Niveles tróficos: sí»
   sale igual que atacando al azar (con 3 armas y γ = 1, el 13,0 % de las presas eran cazadores y los cazadores son el 12,9 % de la población). «Persecución: sí» da los mismos
   cambios que sortear el arma cada año (unos 21 de 30; por sorteo, 20). Y «no conviven» es falso tal como se lee: con 3 armas y γ = 1 y 1,5,
   los dos grupos pasan del 10 % en las seis semillas.
4. **Problema 2, el artículo.** «Tres formas de vida» conviviendo sale en 1 mundo de 18, sin ninguna repetición de ese mundo, y depende del corte: con el 5 %
   conviven el 63 % del tiempo; con el 10 %, el 15 %. «Expuesta» y «protegida» son dos lados de un corte móvil, no dos grupos demostrados.
5. **Problema 3, controles que faltan o cuentas mal leídas en el 17 y el 19.** El 17.4 afirma que en la tabla 88 la mejor cadena no es la más fácil de
   encontrar por azar, y sí lo es (54,6 %). El 19.1 dice que la longitud de partida «deja huella», pero las series de 40 y de 80 letras coincidieron en los
   años 50 a 60 (diferencia 0,6) y se separaron después. El 19.5 atribuye a los tóxicos un acortamiento que con nutrientes también aparece.
6. Alcance común: una sola tabla de código (`semillaCodigo=0`) en todo el 19 y en los 18 mundos del artículo.

## Tabla

«Recalculado» quiere decir: con un script propio, a partir de los CSV o JSON guardados, o de los valores por semilla de los informes.

| Nº | Afirmación | Clase | Semillas | Recalculado | Matiz |
|---|---|---|---|---|---|
| 16-a | No conviven especialistas y generalistas | **Dice más** | 6 × 10 comb. | Sí: 0 de 6 en las diez | El criterio mide otra cosa: que los dos superen al testigo |
| 16-b | Hay persecución en las diez | **Dice más** | 6 × 10 | Sí: de 9 a 28 cambios en 30 años | Igual que sortear el arma cada año, salvo con 5 armas y γ = 3 |
| 16-c | El talón no coincide con el arma propia | Sólido | 6 × 10 | Sí: de −0,36 a −0,69, negativa en las 60 | «Tiende a no coincidir», no «nadie» |
| 16-d | Hay niveles tróficos, salvo con γ = 0,5 | **Dice más** | 6 × 10 | Sí: razón con el azar, de 0,81 a 1,16 | Es lo que da atacar a un vecino cualquiera |
| 16-e | Hay quien vive de cazar solo con γ ≤ 1 | Matices | 6 × 10 | Sí: 15,3 % y 12,3 % (3 armas, γ 1 y 1,5) | Mide el ingreso de toda la población, no que haya cazadores |
| 16-f | De γ = 1 en adelante, solo los especialistas superan al testigo | Matices | 6 × 10 | Sí | En tres celdas en negrita el intervalo incluye 0 |
| 17.1 | Con una química sorteada, la vida se enciende (46 de 48) | Matices | 12 × 4 tablas | Sí: 46/48 (IC 86-99 %) | Las tablas no se sortearon: se eligieron 4 de 100 |
| 17.2 | Antes que sorteando, pero menos que el criterio | Matices | 6 y 12 | Sí: 0,073, 0,088, 0,176 y 0,119 | Los cuatro intervalos incluyen 0,1: ni se cumple ni se incumple |
| 17.3 | Cuanto más improbable, más pesa la selección | Matices | 6 × 6 luces | Sí: 294 veces (IC 145-675) con luz 2 | Una tabla; la cifra de luz 6 deja fuera 3 de 6 ejecuciones |
| 17.4 | Casi todas en la mejor cadena; solo una tabla lo distingue del azar | **Dice más** | 12 × 4 | Sí: 11 de 12, p = 0,008 | Es falso que en la 88 no sea la más fácil por azar |
| 17.5 | La cadena se decide en el arranque | Sólido | 46 | Sí: ningún cambio en 20 años, muestra cada 20 días | — |
| 17.6 | Lo que sobra no se limpia | Sólido | 46 | Sí; además los testigos suben 0,007 por año (± 0,002) | Añadir «en 20 años» |
| 17.7 | Hay organismos que ni mueren ni crían y atascan | Sólido | 48 + 200 000 al azar | Sí: 94 frente a 18; 2 de 48 | 3 de 6 con luz 6 tiene IC 12-88 % |
| 19.1 | No hay longitud óptima única ni en 120 años; la partida deja huella | Matices | 6 | Sí: 57,1, 71,3 y 83,5 | «Deja huella» no está demostrado entre 40 y 80 |
| 19.2 | Con un gen, más gasto, más corto | Sólido | 6 | Sí: 43,0, 32,4 y 23,1 | Son cifras a los 40 años, no de equilibrio |
| 19.3 | Con cinco capacidades se alarga aunque cueste | Matices | 6 | Sí: 59,8, 56,0, 64,6 y 46,3 | Depende de empezar en 40; el efecto del gasto no queda acotado |
| 19.4 | El cromosoma puede acabar más corto que el gen | Sólido | 6 | Sí: 18,5 en los años 110-120; baja 1,05 ± 0,34 por década | 2 de 6 semillas por debajo de 17 |
| 19.5 | Con tóxicos, más corto | Matices | 6 | Sí: 44,1 y 61,6; diferencia 17,5 [9,3, 25,8] | Falta el control con tóxico que no cueste |
| A1 | Linajes duraderos de cazadores en 8 de 18 mundos | Matices | 18 mundos | Sí: 8; en los de comprobación, 3 de 10 | Mezcla mundos elegidos por el autor con los de comprobación |
| A2 | En 5 de esos 8, al menos el 94 % sigue cazando al año | Sólido | 8 mundos | Sí: 97, 99, 94, 95 y 94 | Pocos linajes por mundo |
| A3 | Las tres formas conviven de forma prolongada en un mundo | **Dice más** | 1 mundo, 1 semilla | Sí: 63 % | Depende del corte; no hay repetición |
| A4 | Las protegidas son la forma menos estable; las expuestas no bajan del 67 % | **Dice más** | 8 mundos | Sí en esos 8; falso en otros 3 | Sin corregir por el tamaño del grupo |
| A5 | Los cazadores viven casi siempre de la caza | Matices | 5 de 8 mundos | Sí: 98-100 %, 89 % y 43 % | En los otros tres no se midió, y no se dice |
| A6 | La vuelta a la luz se cierra en unos mundos y en otros no | Sólido | 3 de comprobación | Sí: 0,37, 0,70 y 0,29; 1,34 en el de las 03:32 | — |

Sobre lo guardado: del artículo quedan los resúmenes JSON, no las genealogías. He comprobado las cifras contra esos resúmenes; el paso de la genealogía
al resumen no se puede rehacer sin repetir la simulación (la orden está en «Cómo repetirlo» del artículo).

## ¿Se fijaron los criterios antes de ver los datos?

- **16: sí, comprobado en git.** Los criterios están en el commit `48f2b39` (25-12, 19:11), antes del piloto y del barrido. La combinación del barrido se
  eligió después de ver el piloto, y la ficha lo dice.
- **19: sí, comprobado en git** (commit `8d88cd6`, 04:47; primera serie terminada a las 04:54). `solo-luz-gratis` y las corridas de 120 años son posteriores, y la ficha lo dice.
- **17: no consta en git.** Diseño y resultados entraron en el mismo commit (`d36fb52`). La ficha y el traspaso dicen que se aprobaron el 25-12.
- **Artículo: no consta en git.** Protocolo, datos y texto entraron juntos (`4a5b014`). El protocolo separa con honradez lo previo de lo posterior, pero un
  revisor externo no puede comprobarlo.

## Lo que no es sólido

Las líneas de `HALLAZGOS.md` son las de `origin/main`.

### 16-a. «No salen especialistas y generalistas conviviendo»
`EXPERIMENTO.md` del 16, líneas 6 y 429. El criterio pide que cada grupo sea al menos el 10 % de los cazadores **y** que los dos superen a su testigo. Lo
primero se cumple en 6 de 6 semillas con 3 armas y γ = 1 (17,6 % y 20,2 %) y γ = 1,5 (31,2 % y 12,2 %), y en las 3 semillas de las cuatro combinaciones del
piloto con luz 10. Lo que falla es lo segundo, que pregunta si la selección favorece a los dos extremos a la vez. Además, con 5 armas el 10 % de especialistas es casi
inalcanzable sin selección muy fuerte: en un reparto uniforme son el 0,8 %.
**Redacción:** «La selección no favorece a la vez a especialistas y generalistas en ninguna de las diez combinaciones. Con 3 armas y γ de 1 a 1,5 los dos
están presentes 40 años (cada uno, más del 10 % de los cazadores), pero los generalistas son menos de los que habría sin selección.»

### 16-b. «Persecución: sí, en las diez»
Líneas 386 y 431. El criterio pide 2 cambios del arma más eficaz en 30 años. Sorteando el arma cada año saldrían 20 con 3 armas y 24 con 5; salen de 15 a 26 y de
21 a 28 (con 5 armas y γ = 3, de 9 a 15). La eficacia relativa de un año no guarda relación con la del siguiente (autocorrelación entre −0,26 y 0,03, salvo
en esa misma combinación, 0,54). Esto es compatible con una persecución de menos de un año y también con fluctuaciones sin persecución. La serie anual del
testigo no se guardó, así que con estos datos no se distingue. El otro indicio, el mosaico, supera al testigo con 3 armas (de 3,1 a 5,8 puntos, intervalos por encima
de 0), pero con 5 armas los cinco intervalos incluyen el 0.
**Redacción:** «El arma más eficaz cambia casi cada año, tanto como si se sorteara. No sabemos si es persecución: falta el control.»

### 16-d. «Niveles tróficos: sí, salvo con γ = 0,5»
Línea 435, y 392 en el piloto. Se ataca a un vecino al azar, así que la parte de presas que eran cazadores tiene que parecerse a la parte de
cazadores en la población. Es lo que sale:

| Armas, γ | Cazadores en la población | Presas que eran cazadores | Razón |
|---|---|---|---|
| 3, 0,5 | 1,8 % | 2,0 % | 1,16 |
| 3, 1 | 12,9 % | 13,0 % | 1,01 |
| 3, 1,5 | 27,9 % | 25,8 % | 0,92 |
| 3, 2 | 35,2 % | 30,8 % | 0,87 |
| 3, 3 | 40,2 % | 32,5 % | 0,81 |
| 5, 1 | 22,0 % | 23,0 % | 1,05 |
| 5, 3 | 83,6 % | 82,0 % | 0,98 |

El criterio (5 %) solo dice si hay más o menos de un 5 % de cazadores. **Redacción:** «No hay señal de niveles tróficos: a los cazadores se los comen en
proporción a los que hay, o algo menos.»

### 16-e. «Hay quien vive de cazar: solo con γ ≤ 1»
Línea 436. La medida es la parte del ingreso de toda la población que viene de presas, no que alguien viva de ello. Con γ = 0,5 se cumple con un 1,8 % de cazadores:
las presas se las comen plantas armadas. Con 3 armas y γ = 1,5 la media es del 12,3 % y falla una semilla de seis.
**Redacción:** «La caza aporta más del 10 % de la energía en todas las semillas solo con γ ≤ 1; con γ = 0,5 la hacen casi toda plantas armadas.»

### 16-f. «De γ = 1 en adelante, solo los especialistas»
Líneas 424 y 430. Las celdas en negrita no llevan intervalo. Diferencia con el testigo, en puntos: 5 armas y γ = 1, +0,3 [−0,2, +0,8]; 5 armas y γ = 2, +3,2
[−0,3, +6,7]; 3 armas y γ = 0,5 (generalistas), +3,7 [−0,9, +8,4]. En esas tres no se puede decir que lo superen.

### 17.1. «Con una química sorteada, la vida se enciende»
Línea 260, y 256: «cuatro tablas de rutas sorteadas». Las cuatro son todas las que, de 100, cumplen una regla. De esas 100, 21 no admiten ningún organismo viable y
47 tienen atajo. **Redacción:** «En las 4 tablas de cada 100 que exigen cadenas de varias rutas y donde vivir es muy improbable, la vida se enciende en 46 de
48 ejecuciones.»

### 17.2. «Menos de lo que se fijó como criterio»
Línea 262; ficha, línea 278. Cocientes con 12 semillas e intervalo del 95 % (remuestreo): 0,073 [0,05, 0,17], 0,088 [0,06, 0,13], 0,176 [0,08, 0,25] y 0,119
[0,07, 0,21]. Todos contienen el 0,1. Que se adelanta está claro: 46 de las 48 ejecuciones van por debajo de la mediana del sorteo. «Solo lo cumple una» vale para las 6
semillas fijadas; con 12, dos. «Sin clonar tarda como sorteando» sí se sostiene al juntar las 24: 1,06 ± 0,22 veces lo esperado.
**Redacción:** «…de 5 a 15 veces menos; con estas semillas no se puede decir si se llega a las 10 que pedía el criterio.»

### 17.3. «Con luz 6, 3 veces menos»
Línea 266; ficha, línea 369. Esa mediana (561) es la de las 3 ejecuciones que se encendieron. Las otras 3 se atascaron y no crían en 20 años; contándolas, la mediana
no existe. Con luz 6, clonar acelera la mitad de las veces y lo impide la otra mitad. Con luz 5 y luz 3 también quedan fuera 2 y 1. La tendencia aguanta con luz
baja, pero es de una sola tabla. **Redacción:** «En la tabla 88, la ventaja pasa de unas 8 veces con luz 4 a unas 300 con luz 2. Con luz 5 o 6 se
enciende antes cuando se enciende, pero de 2 a 3 de cada 6 ejecuciones se atascan.»

### 17.4. «En tres tablas esa cadena es también la más fácil de encontrar por azar; en la 88 no»
Líneas 268-270; `descripcion.html`, línea 25; ficha, línea 467. **Es un error.** Según `corridas.txt`, en la 88 la probabilidad por azar de M1 es 0,546, la mayor de las cinco (la
siguiente, 0,241). Lo que ocurre es que en la 88 el azar la da menos veces que en las otras (55 % frente a 67, 92 y 99,7 %) y queda sitio para ver una diferencia. La
diferencia existe: 11 de 12, p = 0,008. Los controles sin clones, que la ficha no usa para esto, la refuerzan: acaban en M1 las 6 de la tabla 88
(por azar, 0,026) y 24 de 24 en total. Juntando las dos tandas, 17 de 18 (p = 0,0003; análisis mío, posterior a los datos). Como sale igual sin clonar, no
se debe a la clonación del arranque.
**Redacción:** «En la 88, donde por azar caería en ella el 55 %, la llevan 11 de 12. En las otras tres el azar ya la da entre el 67 y el 99,7 % y no se
distingue.»

### 19.1. «La longitud de partida deja huella»
Líneas 287-288; ficha, líneas 208-211 y 223. Diferencias entre series por década, con intervalo del 95 %:

| Años | De 80 menos de 40 letras | De 40 menos de 20 letras |
|---|---|---|
| 30-40 | 7,6 [−4,5, 19,7] | 26,8 [19,5, 34,1] |
| 50-60 | **0,6 [−12,8, 14,0]** | 31,4 [21,7, 41,1] |
| 80-90 | 13,5 [−3,3, 30,3] | 19,5 [3,4, 35,7] |
| 110-120 | 11,9 [0,7, 23,1] | **14,1 [1,6, 26,5]** |

Las de 40 y 80 se juntaron y se separaron después: eso no es un resto de la partida, sino poblaciones que vagan. Dentro de una misma semilla la longitud se mueve de 11 a 37 letras entre los años 60 y 120.
La distancia de la de 20 a la de 40 se ha reducido a menos de la mitad. Además, el criterio de «óptimo único» falla un 18 % de las veces aunque las tres
medias sean iguales (simulación numérica mía, con 6 semillas y la dispersión observada), y el par 40-80 lo incumple por muy poco (2,4 errores típicos y 16 %, con límites de 2 y 15 %).
**Redacción:** «En 120 años no se ha encontrado una longitud óptima única. La serie que empieza en 20 letras sigue más corta, aunque la distancia se ha
reducido a la mitad; entre las de 40 y 80 la diferencia va y viene.»

### 19.3. «Se alarga aunque las letras cuesten… Solo con el gasto más alto crece menos»
Líneas 291-293; ficha, línea 147. Tres matices. (1) Crece desde 20 y 40; desde 80 baja a 72 en los primeros 40 años. (2) Con 0,005 también crece menos que con 0,01
(8,6 letras [1,6, 15,6]), al revés de lo que diría el gasto. (3) «Hasta 0,01 no se ve que acorte» no lleva intervalo: entre gratis y 0,01 hay −4,9
[−19,8, 10,0], así que un acortamiento de 10 letras no está descartado. Entre gratis y 0,02 hay 13,4 [−1,3, 28,1]. La subida de la fotosíntesis con el gasto sí es
firme (8,3, 9,3, 10,9 y 12,2, con errores de 0,2 como mucho).
**Redacción:** «Partiendo de 40 letras, el cromosoma crece en 40 años con cualquier gasto probado. Con 0,02 queda más corto que con 0,005 y 0,01. Con seis semillas no se
puede medir el efecto de los gastos menores.»

### 19.5. «Con tóxicos, el cromosoma es más corto»
Líneas 297-298; ficha, líneas 166 y 169. La diferencia es firme. La causa no: con nutrientes, que apenas se usan, también sale más corto (10,3 letras [3,5, 17,2]).
Las dos variantes añaden dos capacidades al código, y ninguna corrida separa eso del coste del tóxico. Entre tóxicos y nutrientes la diferencia es de 7,2 [−0,1, 14,5].
Además, 5 de las 6 semillas ocupan solo tres cuartas partes del tablero (unos 1 560 de 2 048), lo que encaja con que el cuarto con los dos tóxicos quede vacío
(supuesto: no está medido por zonas).
**Redacción:** «Con dos tóxicos sale más corto (44 letras frente a 62), pero con dos nutrientes también (51): parte del efecto puede venir de añadir
capacidades al código.»

**Sin número, ficha del 19, línea 174:** «va más despacio, no a otro sitio» (poca mortalidad). En la misma ventana de generaciones la base tiene 47,5 letras y
no 46, y la diferencia es de 4,3 [−1,4, 10,0]. Es compatible con lo que dice, no lo demuestra.

### A1. «Aparecen en 8 de los 18»
`index.html`, línea 52. Los mundos de exploración se guardaron porque ya se veía algo en ellos. La tasa sin ese sesgo es la de comprobación: 3 de 10 (IC 7-65 %), 0 de 5
con un archivo y 3 de 5 con el otro. **Redacción:** añadir «en 3 de los 10 mundos simulados para comprobarlo».

### A3. «Las tres formas de vida conviven de forma prolongada en un solo mundo»
Líneas 53 y 84. El artículo dice bien que es 1 de 18. Falta decir:
- **El corte decide.** Conviven, en los años 10 a 20: el 82 % del tiempo si se pide un 3 % de cada forma, el 63 % con el 5 %, el 34 % con el 7 % y el 15 % con el 10 %. Entre los años 11 y
  16 las protegidas son del 3 al 7 %.
- **«Expuesta» y «protegida» no están demostradas como grupos.** Las separa el ataque mediano de los cazadores de cada muestra, que se mueve de 3,3 a 3,8.
  Las dos tienen el gen de la fotosíntesis en el mismo sitio, y sus cromosomas más comunes difieren en 5 letras de 30. No se ha mirado si la defensa tiene dos
  montones o uno.
- **El mundo de las 03:32 no tiene ninguna repetición con otra semilla.** Es el único que cumple.

**Redacción:** «En un mundo de 18 coinciden durante unos nueve años cazadores y plantas a los dos lados del ataque típico de esos cazadores. No sabemos si se repite con otra
semilla ni si las plantas forman dos grupos separados.»

### A4. «Las plantas muy defendidas son la menos estable… en las expuestas nunca baja del 67 %»
Línea 88. Vale para los 8 mundos de la tabla. En los propios datos hay tres que lo desmienten: 02:57 semilla 2 (47 %, con 289 000 descendientes), 02:57
semilla 5 (11 %) y 01:02 (5 %, solo 491). Tampoco se descuenta el tamaño del grupo: en 02:57 semilla 3 las expuestas siguen al 100 %, pero son el 99 %
de la población. Descontándolo (0 = no se hereda, 1 = siempre), en el mundo de las 03:32 las dos quedan en 0,90, y en 02:57 semilla 1, en 0,95 y 0,93. En los otros seis
de la tabla las protegidas sí quedan por debajo.
**Redacción:** «En seis de los ocho mundos con cazadores asentados la defensa se hereda peor; en los otros dos, incluido el de las 03:32, igual.»

### A5. «¿Viven de verdad de la caza? Casi siempre»
Línea 87. En las semillas 1 y 3 de las 02:57 y en el mundo de las 01:24 la energía no se midió (`partePresas` vacío en el JSON). Falta decirlo.

### ¿Separa el artículo lo observado de lo interpretado?
En general, sí: marca las comprobaciones, cuenta la hipótesis H3 desmentida y dice «es una pista, no una confirmación». Fallan tres sitios:
- Línea 54, «Los callejones son reales»: lo calculado es un techo de defensa si los genes no cambian de sitio, no que ningún linaje quede atrapado.
- Línea 105, «para una planta eso es peligroso… Un cazador no tiene ese problema»: se cuenta como un hecho y es una interpretación; en los mismos datos, cuatro sitios nuevos
  vienen de plantas.
- «De los doce sitios nuevos»: hubo 17; los otros 5 vienen de organismos sembrados al principio. Excluirlos es razonable, pero no se dice.

## Incoherencias entre documentos

- **`HALLAZGOS.md`, línea 350** (preguntas abiertas): dice que faltan corridas de 120 años del 19. Ya están hechas, y el 19.1 las usa.
- **`HALLAZGOS.md`, cabecera del 19:** «40 años por ecosistema», pero el 19.1 y el 19.4 son de 120.
- **`main` local va por detrás de `origin/main`:** todavía tiene el 19.1 y el 19.4 antiguos (38, 65 y 72 letras; «siempre sobran letras»).
- **`IDEAS.md`:** la línea 246 da el 17 por «en diseño», la 36 no lo cita entre lo hecho para la característica 5 y la 64 dice «nada medido» de los callejones, con el artículo ya publicado.
  `README.md`, línea 38, dice «ninguno todavía».
- **El artículo no se cita** ni en `HALLAZGOS.md`, ni en `IDEAS.md`, ni en `README.md`.
- **Experimento 16:** no está en `HALLAZGOS.md`. El README de su rama dice todavía «motor montado y piloto hecho», y los resultados del barrido están sin comitear.
- **Ficha del 19:** «unas 1 200 generaciones» (línea 45) y «1 611» (línea 173) para lo mismo. La segunda la infla la semilla 3, con el doble de nacimientos (71 por
  organismo y año frente a unos 34). Las otras cinco rondan las 1 300.
- **17:** «solo lo cumple una» (6 semillas) y «bajan dos» (12) están las dos en la ficha; `HALLAZGOS.md` solo da la primera.

## Qué simulaciones harían falta

Por orden de lo que más ganaría el artículo. Los costes salen de las horas de los archivos guardados, con 6 hilos y la máquina libre, salvo donde digo «supuesto». Todas, por la cola.

1. **Repetir el mundo de las 03:32 con semillas nuevas** (A3 y A1). Es la única base de «conviven las tres formas». Semillas 2 a 13, 20 años:
   `node herramientas/genealogia-cromosoma.mjs --parametros experimentos/parametros-20261226-0332.json --semilla S --anios 20 --muestra 40 --salida CARPETA`, y luego
   `analizar-genealogia.mjs --desde 10`. Antes de lanzarlas, fijar el corte (5 % y 10 %) y añadir una medida de si la defensa tiene dos montones.
   Coste supuesto: de 1 a 2 horas por cada 6 semillas; hay que medirlo con una prueba y vigilar la memoria (8 GB).
2. **El mismo mundo con otras tablas de código:** `semillaCodigo=1`, `2` y `3`, 4 semillas cada una. Mismo coste por semilla. Sin esto no se puede decir nada fuera de la tabla 0.
3. **Control del 19.5:** serie `toxicos=2 costeToxico=0`, semillas 1 a 6, 40 años. **Unos 4 minutos.** Es la de mejor relación entre coste y resultado.
4. **Las tres partidas del 19.1 con 12 semillas nuevas** (7 a 18), 120 años: `base`, `desde-20` y `desde-80`. Unos 90 minutos. `series-longitud.sh` lleva las semillas fijas:
   hay que llamar a `longitud-cromosoma.mjs` directamente. Conviene cambiar el criterio por un intervalo de la diferencia y de su tendencia.
5. **19.2 y 19.3 con otras tablas de código** (`semillaCodigo=1` y `2`): solo fotosíntesis con gasto 0 y 0,02, y cinco capacidades con 0 y 0,02. Ocho series de 40
   años, unos 35 minutos.
6. **Control del 16-b.** Primero hay que guardar en el CSV la serie anual del testigo (cambio pequeño en `armas.mjs`) y contar sus cambios de arma. Después, repetir 3 armas con
   γ = 1 y 1,5: unos 15 minutos por combinación. El 16-a y el 16-d no necesitan simular, solo cambiar el texto.
7. **17.4 con más tablas:** buscar entre las 101 a 400 las que tengan probabilidad por azar de M1 menor del 50 % y correr 12 semillas con `--despues 1` (la cadena
   no cambia después del arranque). La simulación son unos minutos por tabla (supuesto); el recuento previo de las tablas no lo he podido estimar.
8. **17.3 con luz 5 y 6, 24 semillas** (`--tablas 88 ganancia=10` y `12`), contando los atascos como tales. Unos 10 minutos (supuesto a partir de las 6 semillas, que
   tardaron alrededor de un minuto).

## Cómo se ha comprobado

Scripts en `/private/tmp/claude-501/s/779390949202/scratchpad/auditoria-c/` (carpeta temporal): `e16.py`, `e17.py`, `e17b.py`, `e19.py`, `extra.py`, `extra2.py` y `art.py`. Los intervalos son del 95 %: de Welch
entre series, de Student contra el testigo, por remuestreo en los cocientes del 17 y binomiales exactos en las proporciones. No están corregidos por el número de
comparaciones. Las comparaciones que no estaban en las fichas (tablas por década, 17.4 con los controles, cortes del 3 al 10 %, razón de niveles tróficos) son mías y
posteriores a los datos: sirven para señalar dudas, no como hallazgos nuevos.
