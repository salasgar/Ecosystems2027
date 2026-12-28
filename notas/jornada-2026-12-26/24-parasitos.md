# Experimento 24: parásitos con un hospedador modelo

**Estado (27-12, noche):** terminado, revisado en dos pasadas por un revisor independiente y **fusionado en `main` y subido** (`8691bb2`, 716 tests en verde).
**Resultados sin revisar por Juan Luis.**

## Qué se ha hecho

- Rama `experimento-24`, worktree `.claude/worktrees/experimento-24`. El mecanismo está en `js/motor/parasitos.js`, apagado por
  defecto. Apagado, los trece juegos de parámetros guardados dan lo mismo número a número que `main`. Los 506 tests de entonces pasaban (ahora son 716).
- La ficha (`experimentos/24-parasitos/EXPERIMENTO.md`) lleva las predicciones, los criterios con su cifra y los antecedentes. Es una
  reproducción con controles de lo que ya se vio en Avida.
- Las cuentas también están escritas antes de la tanda (`herramientas/parasitos-analisis.mjs`).
- Un revisor independiente leyó el diseño antes de la tanda. El mecanismo le pareció bien y pidió cinco cambios, que he hecho todos: separar
  «ser raro» de «tener mejor fotosíntesis», pedir que la carrera siga en los años 31 a 50, no cortar las corridas principales
  si se extinguen los parásitos, pasar de 8 a 12 semillas en las series que deciden y poner un criterio para la mortalidad. La ficha
  dice que los criterios se cambiaron entonces, con los pilotos vistos y sin datos de la tanda.
- Hay tres controles: sin parásitos, parásitos que infectan a cualquiera y parásitos cuyo modelo no muta.
- La tanda ha corrido entera, y los criterios se han aplicado como estaban escritos. Lo pensado después de ver los datos va en un apartado aparte de la ficha.
- En la app: entrada «24 · Parásitos con un hospedador modelo», color «Parásitos» en el mapa y, al pulsar una casilla, los datos del parásito.
- Todas las cifras se rehacen desde `resultados/medidas.tar.gz`, sin volver a simular (comprobado).

## Conclusiones

Valen para una sola tasa de mutación, elegida baja, y para una tabla del código.

- **Los parásitos que solo infectan a los que se parecen a su modelo se extinguen** con umbrales de 0,05 a 0,2 y la mortalidad normal (36 semillas de 36). Cuanto más ancho es el umbral, más tardan. Con 0,3
  siguen a los 50 años en 4 de 8, y en 3 de esas 4 iban a menos.
- **Tu pregunta principal queda sin contestar.** Para decir si ser raro protege, si da biodiversidad y si hay carrera sin fin, pedí de antemano que los parásitos siguieran vivos
  al final con umbral 0,2, y no siguen en ninguna de las 12. Elegí ese umbral con pilotos de 14 años, y se extinguen casi siempre entre el 23 y el 33.
- **Con umbral 0,2 no se ha visto más diversidad que sin parásitos.** Con umbrales más estrechos (0,05 a 0,15) sí hay más tipos de cromosoma los primeros años, de 1,3 a 1,8 veces. Con 0,1 y 0,15,
  los mundos sin parásitos los alcanzan después; con 0,05 no se sabe, porque las corridas se cortaron antes. Lo encontró el revisor, con los datos ya vistos: es la mejor pista para seguir.
- **Una pista, mirada después de ver los datos:** mientras hay parásitos, los raros sí dejan más descendencia que los comunes, y las letras que no sirven cambian un 20 % más deprisa.
- **El robo se queda en un valor intermedio, como decía tu nota:** 1,64 % de la energía por ciclo, el mismo en las 12 semillas, si infectan a cualquiera.
- **Con más mortalidad no roban más**: con menos que la normal no se nota diferencia, y al cuádruple roban un 10 % menos. Si contagian más lejos, también roban menos. Es al revés de lo que yo había predicho para la mortalidad y de lo que dicen Boots y Sasaki para el alcance. No sé por qué.
- **Los parásitos pueden acabar con todo**: pasó en 7 corridas, siempre en menos de un año.

## Decisiones que he tomado yo y que puedes cambiar

- **Hay día y noche** (con días de 12 horas en todas partes). Con luz constante, un parásito que roba un porcentaje nunca mata a su
  hospedador: lo deja sin energía para criar, pero vivo. Con noches, el hospedador necesita reservas para llegar a la mañana, y quien
  roba demasiado lo mata, que es lo que dice tu nota. Alternativa: robar una cantidad fija, que también se prueba.
- **Todos mueren con la misma probabilidad, tengan vecinos o no** (parámetro nuevo `vecinasMinimas = 8`). Con la regla de siempre, un
  organismo aislado no muere nunca por azar, y los pilotos acababan en un tablero con 250 organismos infectados que ni morían ni
  criaban. Alternativa: `vecinasMinimas = 0`.
- **La serie principal es la de umbral 0,2**, elegida antes de la tanda. Las de los otros umbrales son exploratorias.
- **La app abre la semilla 10**, que es donde antes se ve todo: los parásitos se extinguen en el año 15. No es la típica.
- **Las letras mutan poco** (0,0005 por letra). Con más, los cromosomas se vuelven muy distintos sin ayuda de los parásitos y no se
  vería lo que ellos añaden.

## Ideas que han surgido

Están en `experimentos/IDEAS.md`, en la entrada de los parásitos. Las que haría primero:

- Umbrales estrechos, con un criterio nuevo puesto en los primeros años.
- Barrer la mutación, con corridas de 100 años, y medir mientras hay parásitos en vez de pedir que lleguen al final.
- Que el umbral de cada parásito sea un gen: ¿se vuelven todos generalistas?
- Que esconderse cueste. Ahora se escapa cambiando letras que no sirven para nada.
- Repetirlo con varias capacidades útiles, para que puedan salir formas de vida distintas y no solo cromosomas distintos.
- Sumar parásitos y sexo (experimento 23).

## Pendiente

- Que lo revises tú: la ficha es `experimentos/24-parasitos/EXPERIMENTO.md`, y en la app está en «Biodiversidad».
- **Datos temporales, fuera de git:** `crudos.tar.gz` (en `experimentos/24-parasitos/` del worktree `experimento-24`) y los mundos finales `.eco` (en `/tmp/eco-cola/exp24-crudos`, 332 MB; se
  borran al reiniciar el Mac). No hacen falta para rehacer ninguna cifra: basta `resultados/medidas.tar.gz`, que sí está en git.
