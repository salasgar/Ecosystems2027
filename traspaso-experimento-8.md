# Traspaso — Ecosystems2027, experimento 8 (cromosoma circular)

Actualizado: 2026-12-26 · Sesiones previas en este experimento: varias

El traspaso general del proyecto es `traspaso-ecosystems2027.md`. Este archivo lleva solo el
experimento 8, que se trabaja en el worktree
`/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-8` (rama `experimento-8`).

## Objetivo

Comprobar la hipótesis de Juan Luis: que las capacidades compitan por el sitio del cromosoma puede
dar biodiversidad. Primera parte: encender la vida desde cromosomas al azar. Segunda: varias
capacidades que compiten. Tercera: tóxicos (y nutrientes) repartidos de forma desigual. Desde el
2026-12-26, además: varios tipos de ataque, cada uno con su defensa.

## Estado actual

- **Primera, segunda y tercera parte (tóxicos), terminadas:** motor, tests, corridas, gráficas, hallazgos
  8.1 a 8.25 y entradas en el selector de la app.
- **Resultado de la tercera parte:** un tablero desigual da especialistas de cada zona que conviven, pero
  no hace falta que falte sitio: hay más nichos cuanto más largo es el cromosoma, y no se sabe si es por el sitio.
- **Comprobado con otras dos tablas de código el 28-12-2026** (8.10 a 8.13 y 8.19 a 8.23): Juan Luis aprobó
  los cambios y están en los hallazgos ([informe](experimentos/comprobaciones-8/RESULTADOS.md)).
- Los hallazgos 8.19 a 8.25 están **sin revisar por Juan Luis**.
- **Nutrientes:** reglas y tests hechos; solo pilotos de 20 años.
- El umbral de parentesco con cromosoma lo lleva otra sesión (apartado propio en la ficha).
- **Varios tipos de ataque, cada uno con su defensa** (`tiposAtaqueCromosoma`, `usoAtaques`): opción
  terminada, en `main` y en la web, apagada por defecto.
- **Comparación de 1, 2, 3 y 4 tipos: hecha y analizada (2026-12-26).** 12 series de 100 años con
  6 semillas. Más tipos dan más depredación (del 6-7 % a cerca del 36-46 % de las muertes,
  estimado; en revisión), pero no una biodiversidad de armas que dure. Hallazgos 8.26 a 8.30,
  **sin revisar por Juan Luis**; en la ficha, «Resultados de los tipos de ataque».

## Siguiente paso

Que Juan Luis elija. Propuestas, en orden de recomendación:

1. Averiguar por qué los cromosomas de 34 y 51 letras no pueblan las zonas con tóxico: ¿falta de letras
   libres donde ensayar un código nuevo, o solo tiempo? Es lo que queda de la hipótesis del sitio.
2. La serie de nutrientes (`nutrientes=2`, sola y con los tóxicos), con 100 años y mutación 0,005.
3. Lo de la ficha, «Lo que queda para después»: duplicación de genes, envejecimiento, sexo.
4. Tipos de ataque: por qué se aflojan las defensas cuando sobra sitio. Repetir la serie de 300 letras con una
   mutación menor diría si es el coste de mantener muchas capacidades a la vez.

Banda de modelo para retomar: ALTO (Opus 5.6, esfuerzo Alto) — diseñar la comprobación e interpretar.

## Decisiones tomadas

| Decisión | Por qué |
|---|---|
| 100 años, 75 letras de base y mutación 0,005, sin tocar las reglas (Juan Luis, 2026-12-26) | Dar tiempo y ocasiones a que aparezcan los códigos |
| Coste del tóxico 1 | Con menos, las zonas se pueblan sin resistencia |
| Hasta dos tóxicos y dos nutrientes, por mitades cruzadas del tablero | Lo más simple que da zonas con ninguna, una y dos sustancias, del mismo tamaño. De Claude, revisable |
| Control `repartoSustancias=uniforme` | Separa el efecto del tablero desigual del de tener más capacidades |
| Medir «nichos»: las zonas en las que cada organismo ganaría energía sin cazar | Juan Luis pidió el 2026-12-25 fijar el método para encontrar grupos, no los grupos |
| Pilotos con semillas 101-103; las series, con 1-6 | Que los pilotos no sean las mismas simulaciones que luego se cuentan |
| Tipos de ataque: contar armas que sirven, no códigos, y comparar con un control sin ataques | El número de tipos de organismo sube solo con que haya más códigos (hallazgo 8.13) |
| Tipos de ataque: 150 y 300 letras | En 150 no caben las capacidades de 3 y 4 tipos; en 300 caben todas |
| Ataque al azar entre los que se tienen, por defecto; `mejor` como opción | Es lo más parecido al experimento 6. De Claude, revisable |
| La distancia genética no decide sobre los tipos de ataque | Baja solo con que haya más letras que conservar; habría que medirla en las que no codifican nada |
| Los CSV de la tercera parte llevan una muestra de cada 20 (`--cadaCsv 20`) | Con todas ocupan 61 MB |

## Descartado — no volver a proponer

| Se descartó | Motivo |
|---|---|
| Empezar con las capacidades ya puestas en los organismos del arranque | Juan Luis prefirió no tocar las reglas (2026-12-26) |
| Coste del tóxico 0,5 o 0,75 | Las zonas se pueblan subiendo la fotosíntesis y la resistencia no aparece |
| Tóxicos con 20-40 años | No da tiempo: las zonas empiezan a poblarse entre los años 6 y 99 |

## Archivos

- `experimentos/08-cromosoma-circular/EXPERIMENTO.md`: la ficha de las tres partes.
- `experimentos/08-cromosoma-circular/resultados/sustancias-*.txt` y `.csv`: las series de la tercera parte.
- `experimentos/08-cromosoma-circular/sustancias/`: parámetros y descripción de la entrada de la app.
- `herramientas/cromosoma-capacidades.mjs` (medidas) y `herramientas/graficas-cromosoma-sustancias.mjs`.
- `herramientas/series-tipos-ataque.sh` (el lote), `herramientas/esperar-mac-libre.sh` (la espera),
  `herramientas/comparar-tipos-ataque.mjs` (tabla y veredictos) y `herramientas/armas.mjs` (medidas).
- `experimentos/08-cromosoma-circular/resultados/tipos/`: salidas del lote. Los `.log` no van a git.
- `tests/cromosoma-sustancias.test.js`, `tests/cromosoma-tipos-ataque.test.js`, `tests/armas.test.js`.

## Contexto que no está en los archivos

- Doce series de 100 años con 6 semillas tardaron 2 h 24 min con 6 hilos y el Mac libre.
- Pilotos de los tipos de ataque (semillas 101 y 102, 12 años; no cuentan como resultado): 1,83 armamentos
  efectivos con ataques y 1,11 sin ellos.
- La rama `experimento-18` chocará con los tipos de ataque en los `parametros.json`, `cromosoma.js` y
  `parametros.js` cuando se fusione. No se ha tocado.
- En `.git/refs` hay referencias duplicadas por iCloud («experimento-19 2» y otras) que hacen fallar `git fetch`.
  No se han tocado.
- En el árbol principal trabajan otras sesiones y tienen cambios sin guardar: no tocarlo.
- Node está en `/opt/homebrew/bin`; no hay `timeout` en macOS. Para probar la app sin ventana, ver la
  memoria «Entorno: node e iCloud».
