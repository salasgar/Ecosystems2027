# Comprobaciones de los hallazgos 16 y 19 y del artículo «Callejones con puerta trasera»

## Estado

**Terminado: todo simulado, revisado por un revisor independiente, fusionado en `main` y subido (28-12-2026, commit `975882b`).** 767 tests en verde. El último trozo, C5 (experimento 16) con γ = 1,5, corrió el 28
y **también confirma la persecución**.

El artículo ya recoge en su tercera versión lo de la convivencia (C2, C2b y C3).

Informe: `experimentos/comprobaciones-16-19/RESULTADOS.md`. En `experimentos/HALLAZGOS.md`, una entrada nueva (C1 a C5), sin revisar por ti.

## Qué se ha hecho

- Rama `comprobaciones-16-19`, worktree `.claude/worktrees/comprobaciones-16-19`, desde `origin/main` (`3cd49dd`). El motor no se ha tocado.
- Todo está en `experimentos/comprobaciones-16-19/`: `PLAN.md` (qué frase pone a prueba cada comprobación, órdenes, criterios con cifras y mis predicciones),
  `lanza.sh` y `analisis.mjs`, que aplica los criterios y escribe `resultados/informe.txt`. Las cuentas tienen tests.
- Lo que se comprueba, por orden:

| | Frase | Simulaciones nuevas |
|---|---|---|
| C1 | 19.5: con tóxicos, el cromosoma es más corto. ¿Se repite? ¿Basta para acortarlo un gasto parecido que no se pueda resistir? | 3 series × 12 semillas, 40 años |
| C2 | Artículo: las tres formas de vida conviven en un mundo. ¿Se repite con otras semillas? ¿Son grupos de verdad? | 12 mundos, 20 años |
| C3 | Lo mismo con las tablas de código 1, 2 y 10 | 4 mundos por tabla |
| C4 | 19.1: no hay una longitud óptima y la de partida deja huella | 3 partidas × 12 semillas, 120 años |
| C5 | 16: hay persecución entre armas y talones | 2 combinaciones × 12 semillas, 40 años |

- **El motor de hoy repite el mundo del artículo:** la semilla 1 da la misma población, muestra a muestra, en los 20 años.
- El 16 se simula desde una copia congelada de su rama (`/tmp/comp16-copia`, commit `0e4a79d`), con un parche en la herramienta que solo guarda más datos. Da los
  mismos dos primeros años que su barrido. Su rama no se ha tocado.

## Conclusiones

| | Frase | Resultado con semillas nuevas | Simulaciones |
|---|---|---|---|
| C1 | 19.5: con tóxicos, el cromosoma es más corto | **No concluyente:** 3 letras menos [−2,5, 9,1]; lo publicado era 17,5 | 12 por serie |
| C1b | Basta un gasto parecido para acortarlo | **Sin veredicto:** no está confirmado que se acorte | 12 |
| C2 | Artículo: las tres formas de vida conviven en el mundo de las 03:32 | **No se repite:** 0 de 12 (el intervalo llega al 26 %), con el umbral de luz de cada latitud y con el del ecuador | 12 |
| C2b | Las plantas expuestas y protegidas son dos grupos | **No concluyente:** 2 de 11 con el umbral de latitud; 1 de 8 con el del ecuador | 11 |
| C3 | Conviven con otras tablas de código | **Poco frecuente:** 1 de 12 con el umbral de latitud, el del plan; **0 de 12** con el del ecuador, el del artículo. Si depende de la tabla, no concluyente | 4 por tabla |
| C4 | 19.1: no hay una longitud única en 120 años y la de partida deja huella | **Confirmado** lo primero. La huella, de 20 a 40 letras; de 40 a 80, no concluyente | 12 por partida |
| C5 | 16: hay persecución entre armas y talones | **Confirmado con γ = 1 y con γ = 1,5** | 12 por γ |

- **El mundo que viste es real, pero no es lo típico ni con sus propios parámetros.** Lo que sí se repite son los linajes duraderos de cazadores: en 4 de 12 mundos.
- **Los dos umbrales no se pueden mezclar:** el mundo que viste cumple con el del ecuador (63 % del tiempo) y no con el de latitud (47 %). Las frases que propongo para el artículo van con el del ecuador, el que elegiste.
- **El mundo de las 02:57, casi igual, tampoco cumple en ninguna de sus 8 semillas:** como mucho, el 15 % del tiempo con el umbral del ecuador y el 46 % con el de latitud.
- **El 19.5 salía de seis semillas con la base más larga de lo normal:** 62 letras, y 51 con las nuevas (visto después). Si los tóxicos acortan, es 9 letras como mucho. Esa base afecta también al 19.3, que aguanta más flojo, y al
  acortamiento con nutrientes, que deja de verse.
- **En el 16 la persecución existe y va más deprisa que un año,** con 3 armas y γ de 1 y 1,5; las otras ocho combinaciones no están comprobadas. La ficha acertaba, pero no por el motivo que daba: los cambios de un año a otro son los de un sorteo.
- **Muchos de los «cazadores» que salen al decidir por latitud son plantas con algo de ataque demasiado cerca del polo:** más de la mitad en 16 de los 24 mundos nuevos (visto después). Con cualquiera de las dos
  formas de decidirlo, la convivencia no se repite.

## Lo que tienes que decidir

1. **Si cambio los hallazgos.** La lista, con la frase actual, la propuesta y la cifra, está en el informe («Cambios que propongo»). Lo más importante: el **19.5** deja de estar confirmado, y el **17.4** tiene un
   error (en la tabla 88 la mejor cadena también es la más fácil por azar), que está también en la ficha del 17 y en su descripción. No he tocado ninguno.
2. **La regla nueva de mutación de longitud:** C1 y C4 son con la publicada. Si la apruebas, hay que repetirlas con ella.

## Decisiones que he tomado yo y que puedes cambiar

- **Cuándo «conviven» las tres formas:** cada una es al menos el 5 % de la población en más de la mitad del tiempo entre los años 10 y 20. Es el criterio del artículo;
  se da también con el 10 % (alternativa: que decida el 10 %, más exigente).
- **De 12 mundos:** 0, no se repite; 1 o 2, poco frecuente; de 3 a 9, a veces, sin poder precisar; 10 o más, en más de la mitad. Salen del intervalo de confianza.
- **«Tres formas de vida» solo se escribirá si las plantas forman dos grupos** separados justo por el ataque de los cazadores. Si no, «cazadores y plantas a los dos lados
  de su ataque típico».
- **Quién «vive de la luz»** se decide con lo que hace falta en su latitud, y no en el ecuador como en el artículo. Se dan los dos resultados (alternativa: que
  decida el del artículo).
- **Tablas de código 1, 2 y 10 con 4 semillas cada una** (la 3 que pedía la auditoría tiene un código más raro que los demás; alternativa: 12 tablas distintas, que diría más sobre las tablas en general).
- **Para la persecución del 16 mido el orden en el tiempo**: si el arma sube después de que suba el talón, y no solo cuántas veces cambia (alternativa: contar
  cambios frente al sorteo, que también se da pero no distingue nada).
- Los datos para volver a clasificar los mundos (latitud y niveles de cada organismo) se quedan en el disco, fuera de git. Las genealogías no se guardan: medio
  giga por mundo; se rehacen repitiendo la orden.

## La revisión independiente

`revisiones/diseno-compB.md`. He aplicado todos los puntos serios; la tabla está al final del `PLAN.md`. Antes de aplicarlos comprobé los tres que cambiaban más: que la serie
sin coste es idéntica a la base, que el mundo de las 02:57 solo difiere en los días del año, y que casi nadie lleva la capacidad sin efecto. Lo que **no** he aplicado:

- **No repetir los primeros 40 años de la base**, que también salen en C4. Son 8 minutos, y así C1 no depende de que C4 llegue a correr.
- **La serie opcional con el tóxico a mitad de coste.** Diría si hay gradación, pero no por qué vía acorta. En su lugar va una serie con un gasto parecido al que nadie se puede
  resistir (`mantenimiento=1.67`).

**Las conclusiones** (`revisiones/conclusiones-compB.md`, dos pasadas): los veredictos se sostienen; en la primera había cuatro cosas de texto que corregir y siete menores, y en la segunda, cuatro retoques. Las he comprobado una por una, todas eran
ciertas y están corregidas. La más importante: mezclaba los dos umbrales de luz en C3 y en las frases para el artículo.

## Ideas que han surgido

- **Decidir el 19.5 con más semillas:** haría falta un plan nuevo con el número fijado antes. Doce más por serie son unos 25 minutos.
- **Qué son las plantas con ataque cerca de los polos:** si viven de presas o se mueren despacio. Habría que guardar la energía de cada organismo.
- Repetir el mundo de las 03:32 con 12 tablas de código, una semilla cada una: diría si las tres formas dependen de la tabla mejor que tres tablas con cuatro.
- La medida de la persecución sirve para cualquier par que se persiga: parásitos y huéspedes (24), o presas y depredadores (20).

## Pendiente

1. Tus decisiones de arriba. Las simulaciones están todas hechas.
2. Limpieza, que hace la coordinadora: la copia del 16 (`git worktree remove --force /tmp/comp16-copia`), el worktree y los datos crudos de los mundos (139 MB, solo en ese worktree).
3. Fuera por falta de tiempo: el 19.2 y el 19.3 con otras tablas, y el 17.3 y el 17.4 con más semillas.
