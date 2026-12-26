# Traspaso — Ecosystems2027, experimento 17 (rutas metabólicas al azar)

Actualizado: 2026-12-26 · Sesiones previas: 1

## Objetivo

Hacer el experimento 17 de Ecosystems2027, idea de Juan Luis (2026-12-25, sobre su nota de 2011):
el mundo tiene una tabla de rutas metabólicas sorteada al azar (el caos); los organismos, al
principio inviables, se quedan con los subconjuntos de rutas que los hacen viables. Se quiere ver
si de ahí se enciende una población que se mantiene sola, y si ejecuciones distintas llegan al
mismo subconjunto. Sirve a la característica 5 (orden a partir del caos) de `FILOSOFIA.md`. Es el
experimento 8 (cromosoma circular) con el caos en la química del mundo en vez de en el genoma.

## Estado actual

Todo está en la rama `experimento-17` (creada desde `origin/main` = `7501d99`, sin upstream), en el
worktree `/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-17`.
**Nada commiteado, nada fusionado, nada subido.** Lo nuevo está sin seguimiento de git y lo
modificado, sin confirmar (`git status --short`).

Hecho:

- **Diseño**, aprobado por Juan Luis el 2026-12-25: modelo, base, las cuatro tablas y las medidas
  con su criterio y su control. Está entero en la ficha (`experimentos/17-rutas-metabolicas/EXPERIMENTO.md`).
- **Cálculo previo, sin simular** (ficha, «Lo que da el azar solo»).
- **El mecanismo en el motor**, apagado por defecto (`rutas = no`): `js/motor/rutas.js` y
  enganches en `ciclo.js`, `mundo.js`, `parametros.js` y `serializar.js`. El metabolismo de todos
  los organismos se hace en una pasada al principio de cada ciclo (`metabolizarTodos`) y el bucle
  de turnos no cambia: lo que cuestan las rutas va dentro del `gastoFijo` de cada organismo.
  Cotejado con la fórmula del régimen estacionario (diferencia máxima 6 · 10⁻¹¹).
- **Tests:** `tests/rutas.test.js`, 41 tests escritos por un subagente a partir de la ficha. La
  suite entera da 357 de 357 (2026-12-25), con la replicabilidad de los experimentos anteriores en
  verde. Los nueve parámetros nuevos están añadidos al `parametros.json` de cada experimento
  (detrás de `diasEstablesArranque`, no al final, para no chocar con el experimento 16 ni con
  `origin/main`, que añaden los suyos en otros puntos).
- `experimentos/17-rutas-metabolicas/parametros.json`: la base (64 × 32, arranque 125,
  `ganancia = 8`, tabla 88).
- **Herramientas:** `herramientas/rutas-maneras.mjs` (recuento de viables, maneras mínimas y
  coincidencia por azar) y `herramientas/rutas.mjs` (las corridas, con informe y CSV).
- **Interfaz y documentación:** entrada en el selector de `index.html`, ficha del organismo en la
  app (`js/ui/rutas.js`), apartado en `ESPECIFICACION.md` y fila en `experimentos/README.md`.

**Simulado y juzgado (2026-12-26).** Todas las tandas acabaron con salida 0 y sus `.txt` terminan
en «## Resumen»: `corridas` (4 tablas × 12 semillas, 20 años después del arranque), `sin-clones`,
`sin-herencia` y `luz-g12`, `luz-g10`, `luz-g6`, `luz-g5`, `luz-g4`, en
`experimentos/17-rutas-metabolicas/resultados/`. Los resultados, con las órdenes exactas, están en
el apartado «Resultados» de la ficha. En corto:

- Se enciende en 46 de 48 y dura 20 años sin siembra en las 46.
- Medida 2: de 5 a 15 veces menos organismos que sorteando. **El criterio fijado (la décima parte en
  3 de 4 tablas) no se cumple**: solo la tabla 4 con las semillas 1 a 6. Los dos controles, bien.
- Medida 4: 42 de 46 acaban en la manera de más margen; solo la tabla 88 lo distingue del azar (11
  de 12 frente a 6,6 esperadas). Dos poblaciones llevan 20 años en la peor manera de su tabla.
- Las poblaciones arrastran rutas de sobra y testigos mientras tienen margen para pagarlos.
- Con menos luz la selección pesa mucho más (tabla 88, luz 2: 294 veces menos que sorteando).
- **Imprevisto:** organismos que ni mueren ni crían (cadena completa más una ruta que quema
  reserva). Son más corrientes que los viables, la reposición los copia y, si llenan los 125 del
  arranque, lo atascan: 2 de 48 con la base, 3 de 6 con luz 6. Contados con
  `herramientas/rutas-ni-mueren.mjs` (salida en `resultados/ni-mueren-ni-crian.csv`).

**Decisión pendiente de Juan Luis** (planteada el 2026-12-26, sin respuesta todavía): qué hacer con
esos organismos. Las tres salidas están en la ficha, «Lo que no estaba previsto»: dejar la regla y
contarlo como resultado; cambiar la reposición para que no se atasque; o cambiar la química para
que quien quema reserva muera. Con cualquier cambio hay que repetir las corridas.

Fusión de prueba del 2026-12-25 (`git merge-tree` contra `origin/main` = `ebfdb97`, que ya lleva la
segunda parte del experimento 8 y la distancia de nacimiento): chocan `ESPECIFICACION.md`,
`experimentos/README.md`, `js/motor/mundo.js` y `js/ui/app.js`, todos por inserciones en el mismo
punto. Al fusionar habrá que añadir además los parámetros nuevos de `origin/main` al
`parametros.json` del 17 y volver a pasar los tests. Con `experimento-16` chocan `ciclo.js`,
`mundo.js` y `serializar.js`.

Sin hacer:

- `descripcion.html` y la entrada en `experimentos/HALLAZGOS.md` (archivo compartido). Se dejaron
  para después de la decisión pendiente, por si hay que repetir las corridas.
- Commit, fusión y subida: esperan a que Juan Luis lo pida.
- Ojo: en una prueba de humo anterior a las corridas se ejecutó la tabla 88 con las semillas 1 y
  101; no se usó para ajustar nada.

Rendimiento con las rutas apagadas, medido el 2026-12-26 con la máquina tranquila (8 alternancias
entre una copia limpia del motor de `HEAD` y este worktree, mínimos en ns por paso): inmóviles sin
reproducción, 35,6 y 33,1; inmóviles con el tablero lleno, 60,1 y 58,7; móviles, 88,6 y 84,0. El
motor no va más lento. Tests del 2026-12-26: 357 de 357.

## Siguiente paso

1. **Esperar la respuesta de Juan Luis a la decisión pendiente** (va primero). Si cambia la regla:
   programarlo como opción apagada por defecto, repetir las tandas con las órdenes de la ficha y
   rehacer «Resultados».
2. Cuando lo pida: commit con rutas explícitas, fusión con `origin/main` (probarla antes con
   `git merge-tree`; ver arriba los archivos que chocan) y subida.
3. `descripcion.html` (formato del experimento 8, con `<h3>` y `class="resumen"`) y
   `experimentos/HALLAZGOS.md`.
4. Ofrecerle publicar el experimento en la web y proponerle anotar en `experimentos/IDEAS.md` su
   apunte de mezclar el cromosoma circular con las rutas.

Banda de modelo para retomar: ALTO (Opus 5.5, esfuerzo Alto) — si cambia la regla hay que tocar
el motor sin alterar los experimentos anteriores y volver a juzgar resultados contra los criterios;
si solo queda commitear y fusionar, vale MEDIO (Sonnet 5.5, esfuerzo Medio).

## Decisiones tomadas

Las del modelo están en la tabla «Decisiones» de la ficha, con quién decidió cada una. Las que no
están ahí:

| Decisión | Por qué |
|---|---|
| Base con luz 4 por ciclo (`ganancia = 8`), `capacidadRuta = 4`, `costeRuta = 0,1`, `mutacionRuta = 0,01`; aprobada por Juan Luis el 2026-12-25 | Con la luz del experimento 8 (2 por ciclo) casi solo es viable tener una ruta directa de luz a energía, y no habría subconjuntos que escoger |
| El experimento se hace con las tablas 4, 7, 14 y 88; aprobado por Juan Luis el 2026-12-25 | Son todas las que, de las 100 primeras, solo admiten cadenas de dos o más rutas, tienen tres o más maneras mínimas de vivir y una fracción viable entre 10⁻⁴ y 10⁻⁷. La regla se fijó antes de simular |
| Semillas 1 a 12 para el experimento; tablas y semillas de la 101 en adelante para calibrar | Para no ajustar nada mirando los casos con los que luego se mide |
| La rama no tiene upstream (`git branch --unset-upstream`) | Se creó desde `origin/main` y un `git push` habría ido a `main` |
| El traspaso del experimento va en este archivo y no en `traspaso-ecosystems2027.md` | Ese es el del proyecto entero y lo escriben otras sesiones |

## Descartado — no volver a proponer

| Se descartó | Motivo |
|---|---|
| La luz del experimento 8 (2 por ciclo) y `capacidadRuta = 2` como base | Diseño degenerado: 59 de 100 tablas no admiten vida y, de las 41 que sí, 31 tienen atajo |
| `costeRuta` 0,05 y 0,2 | Con 0,05 la fracción viable sube demasiado (más de 1 de cada 10 000 en 19 de 37 tablas de solo cadenas); con 0,2 solo el 0,13 % de los organismos al azar llega vivo al día siguiente y la clonación no tendría a quién copiar |
| Sustancias elementales y núcleo de la matriz de composición en esta versión | Solo aportan algo con dos o más elementales, y eso pide materias primas del suelo. Queda en «Lo que queda para después» |
| Capacidad graduable por ruta | Lo que se quiere ver es qué subconjunto queda |
| Añadir tablas con atajo o de una sola manera como referencia | Juan Luis aprobó hacerlo solo con las cuatro; alargaría las corridas |

## Archivos

En el worktree `/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-17`:

- `experimentos/17-rutas-metabolicas/EXPERIMENTO.md`: la ficha. Modelo, parámetros previstos,
  decisiones, resultado del cálculo, medidas, límites y lo que queda para después.
- `experimentos/17-rutas-metabolicas/resultados/al-azar.txt.gz`: salida sin retocar de
  `node herramientas/rutas-al-azar.mjs --detalle 2 --muestra 20000`.
- `herramientas/rutas-al-azar.mjs`: el cálculo sin simular (recuento exacto, maneras mínimas,
  muestra sorteada). Los valores por defecto de sus opciones son la base.
- `herramientas/rutas-maneras.mjs` y `herramientas/rutas.mjs`: ver «Estado actual».
- `herramientas/rutas-ni-mueren.mjs`: cuenta, en una muestra de organismos al azar, los que ni
  mueren ni crían.
- `experimentos/17-rutas-metabolicas/resultados/`: informes (`.txt`) y series (`.csv`) de cada tanda.
- `js/motor/rutas.js`: la tabla de rutas, el genoma (máscara de bits), `metabolizar`,
  `metabolizarTodos`, `energiaNeta` y `margenDe`. `js/ui/rutas.js`: la ficha del organismo en la app.
- `tests/rutas.test.js`: los tests del mecanismo.
- `traspaso-experimento-17.md`: este archivo.

Para orientarse en el motor: `js/motor/cromosoma.js` y `experimentos/08-cromosoma-circular/` (el
experimento del que este copia la reposición y la forma de las medidas), y
`experimentos/README.md`, apartado «Cómo añadir un experimento».

## Preferencias para este proyecto

- Todo en español: identificadores, comentarios, interfaz y fichas.
- Cada mecanismo nuevo es una opción apagada por defecto que no gasta azar; los experimentos
  anteriores tienen que dar lo mismo número a número.
- Fijar qué se mide y con qué criterio y control antes de simular; separar lo medido de lo
  hipotético; anotar también los resultados negativos.
- No clasificar los organismos en tipos antes de mirar.
- Ninguna simulación desatendida: todas con condición de parada, y `pgrep` antes de decir que se
  ha terminado.
- Commits con rutas explícitas (nunca `git add .`, `-A` ni `commit -a`). Commitear y subir solo
  cuando Juan Luis lo pida. Nunca `git stash` a secas: la pila es común a todos los worktrees.
- CSV con `;` y coma decimal.

## Contexto que no está en los archivos

- `node` está en `/opt/homebrew/bin`: anteponer `export PATH=/opt/homebrew/bin:$PATH`.
- Hay otras sesiones trabajando en el mismo repositorio, cada una en su worktree. No tocar ni
  commitear lo que no sea de este experimento. El `main` local puede ir por detrás de
  `origin/main`.
- La instrucción de Juan Luis del 2026-12-25 para este experimento fue «commitea y sube solo cuando
  yo lo pida». Su norma general del mismo día dice que un experimento terminado, con tests en
  verde y los anteriores iguales, se fusiona en `main` sin preguntar; para este manda la
  instrucción concreta mientras no diga otra cosa.
- Apunte de Juan Luis para una versión futura: mezclar el cromosoma circular del experimento 8 con
  las rutas metabólicas. Está en la ficha; no se ha tocado `experimentos/IDEAS.md`, que es una
  lista compartida: proponérselo al fusionar.
