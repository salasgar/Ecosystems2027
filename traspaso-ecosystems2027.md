# Traspaso — Ecosystems2027

Actualizado: 2026-12-24 · Sesiones previas: al menos 5

## Objetivo

Aplicación web de Juan Luis Salas para simular ecosistemas y hacer experimentos de evolución.
Los experimentos 1-3 (coste de moverse, dos especies, herencia del rumbo) están en `main`. El
experimento 4 (plantas, herbívoros y carnívoros) está hecho, pero su resultado no distingue
nada. La línea nueva son las **barreras geográficas**, que se están programando en un reparto
que lleva el lanzador. Las ideas de experimentos futuros están en `experimentos/IDEAS.md`.

## Estado actual

**En `main` y en GitHub** (último commit `7c15ac7`, del 2026-12-24):
- Experimentos 1-3, la interfaz y los testigos de linaje (`fc3ee28`).
- El PR #1 de la interfaz, fusionado el 2026-12-24 (`2ba0041` y `96f200a`): experimento cargado,
  altura del mapa, paradas y extinciones, y la opción de ver el mapa sin día ni noche.
- **`experimentos/IDEAS.md`** (2026-12-24): todas las ideas de experimentos que había repartidas.
  Reúne la nota de las barreras, el experimento 4, las preguntas abiertas de `HALLAZGOS.md`, el
  documento de 2015 de `~/Documents/git/Archivos-de-Ecosistems/` y unas 60 notas de 2003-2015
  de la carpeta antigua del proyecto en iCloud. Están ordenadas por temas, con su origen y con
  marcas de lo que ya está hecho o tiene relación con algo hecho. Se enlaza desde
  `experimentos/README.md`.
- La nota original de las barreras (`experimentos/Barreras geográficas/`), los parámetros de
  «Ventaja de la velocidad» (`experimentos/Ventaja de la velocidad/`, sin nota escrita) y este
  traspaso.

**Trabajo suelto, sin commitear o sin fusionar:**
1. **Experimento 4**, en la rama `experimento-4` (worktree `.claude/worktrees/experimento-4/`).
   Tiene 5 commits sobre `main`, sin fusionar ni subir. El último, `a2e286f`, trae la reposición
   en el arranque, el barrido con semillas 101-106, las semillas del experimento 201-240 y el modo
   de color «Cadena trófica». **Sin commitear** quedan la ficha `EXPERIMENTO.md` con los resultados
   y la carpeta `resultados/experimento/` (5,1 MB, con siete `.csv.gz`). Resultado: en 40 parejas
   × 50 años **ninguna rama se queda sin herbívoros**, con o sin carnívoros (McNemar, p = 1). La
   hipótesis no se puede probar con esta configuración, porque el sistema sin carnívoros ya es
   estable con luz uniforme. La ficha dice «falta decidir cómo seguir». La fase 5 (robustez, con
   estaciones y otros niveles de luz) está sin hacer.
2. **Rama `testigos-con-coste`** (worktree `.claude/worktrees/testigos-con-coste/`, árbol limpio).
   Tiene 2 commits sobre `main` (`5650c6b` y `d45101d`, del 2026-12-09, hechos con Fable). Hay un
   gen testigo por cada gen, que paga los mismos costes sin hacer nada. El parámetro `costeTestigos`
   vale `'si'` por defecto. El formato `.eco` pasa a la versión 2. Hay herramientas y resultados
   por latitud. Está sin fusionar ni subir.
3. **Experimento 3, fidelidad por latitud**, sin commitear en el árbol principal:
   `experimentos/03-herencia-del-rumbo/EXPERIMENTO.md` (47 líneas nuevas),
   `experimentos/HALLAZGOS.md` (hallazgo 22 nuevo, «sin estaciones, la fidelidad baja», que
   renumera el 22-23 a 23-24) y la carpeta `experimentos/03-herencia-del-rumbo/latitud/` (archivos
   del 2026-12-09, con un CSV de 1,9 MB).

**Barreras geográficas: el reparto ECO**, en `reparto/` (no se comitea, está en
`.git/info/exclude`). El tablón es `reparto/_ESTADO.md` y la ficha `reparto/proyecto.md`. El
lanzador lo tiene dado de alta. El código va en la rama `barreras` (worktree
`.claude/worktrees/barreras/`):
- La tarea 01 (motor) está terminada (`0c45eab`).
- La 02 (pincel en la interfaz) y la 03 (herramientas) están pendientes y las abrirá el lanzador.
- La 04 (diseñar el experimento con Juan Luis) es manual y espera a la 02 y la 03.

## Siguiente paso

Ordenar lo suelto, punto por punto y **preguntándole a Juan Luis antes de cada fusión** (en este
proyecto no se fusiona ni se sube sin que lo pida):

1. **Experimento 4.** Commitear en la rama `experimento-4` la ficha y `resultados/experimento/`.
   Antes, preguntarle si quiere los `.csv.gz` en git (5 MB) o solo los resúmenes.
2. **Experimento 3, latitud.** Averiguar de qué sesión es (todo es del 2026-12-09) y commitearlo
   en `main` con rutas explícitas. Antes, preguntarle por el CSV de 1,9 MB.
3. **Fusiones.** Proponerle el orden y fusionar lo que diga:
   - A `experimento-4` le faltan 7 commits de `main` (a 2026-12-24). Es probable que choque en
     `js/ui/` con el PR #1 y en los cuatro `parametros.json`.
   - A `testigos-con-coste` le faltan 13. Además cambia el modelo por defecto: hay que comprobar
     con `tests/replicabilidad.test.js` si los experimentos 1-3 siguen dando lo mismo.
   - `barreras` **no**: es del reparto, y se fusiona cuando el reparto lo diga.
   - En cada fusión, `npm test` en verde.
4. Después, decidir con él la siguiente línea de experimentos: la fase 5 del experimento 4, el
   experimento de las barreras (tarea 04 del reparto) o algo de `experimentos/IDEAS.md`.

Banda de modelo para retomar: MEDIO (Sonnet 5.5, esfuerzo Medio). Ordenar y fusionar con tests
es trabajo bien especificado. Para el punto 4, decidir la línea de experimentos, sube a ALTO.

## Decisiones tomadas

Las del experimento 4 están todas, con su porqué y quién las tomó, en la tabla «Decisiones
tomadas» de su ficha (`experimentos/04-depredadores/EXPERIMENTO.md` en la rama `experimento-4`).
Las de las barreras están en `reparto/proyecto.md` («Reglas del modelo decididas por Juan Luis
(2026-12-24)»). Las más importantes:

| Decisión | Por qué |
|---|---|
| Dos capas: una planta y un animal por casilla | Para que el herbívoro pueda estar encima de la planta que se come |
| El herbívoro se come la planta entera de su casilla; la semilla se paga aunque se pierda; la fuerza es un gen | Decisiones de Juan Luis, 2026-12-08 |
| El carnívoro ataca a un herbívoro de una casilla vecina al azar, éxito F/(1+F), cada intento cuesta energía | Regla de Juan Luis. Sin el coste por intento, los intentos repetidos hacen inútil la fuerza |
| Coste del salto `k·v^α·peso^β`, con α = 3 y β = 2 | Juan Luis temía que v³ fuera demasiado duro. Con v < 1 es al revés, y α = 1 no da varias casillas por salto (probado en el modelo de juguete) |
| Luz «uniforme» en el experimento 4, sin estaciones ni ciclo día/noche | Juan Luis: el invierno sería otra causa de extinción. Las estaciones quedan para la fase de robustez |
| No estabilizar el sistema sin carnívoros; calibrar solo con parámetros | Juan Luis: interesa que tienda a la extinción, para ver si los carnívoros lo estabilizan |
| Reposición en el arranque: `diasArranque` (0 por defecto) y `minimoArranque` (10), con genes nuevos de los rangos iniciales | Acordado el 2026-12-09, para que la siembra al azar no extinga especies antes de empezar |
| Medida principal del experimento 4: si la rama se queda sin ningún herbívoro antes de T = 50 años (McNemar, pareja a pareja) | Juan Luis, 2026-12-09, a propuesta de Claude, antes de correr el experimento. Las dos medidas anteriores no distinguían nada |
| Carnívoros con mantenimiento 0,5 y coste del intento 0,5; semillas de calibración 101 en adelante y del experimento 201-240 | Juan Luis, 2026-12-09 |
| Todo lo nuevo del motor, apagado por defecto y sin alterar los experimentos 1-3 | Lo exige `tests/replicabilidad.test.js`. Un parámetro nuevo se añade a todos los `parametros.json` (lo exige `tests/experimentos.test.js`) |
| Commits con rutas explícitas; nunca `git add .`, `-A` ni `commit -a` | Varias sesiones comparten el árbol principal y su índice |
| No fusionar ni subir sin que lo pida Juan Luis | Los ha ido pidiendo uno a uno. El 2026-12-24 pidió subir a `main` directamente, sin PR, `IDEAS.md`, las dos carpetas y el traspaso |
| Las ideas de experimentos futuros van en `experimentos/IDEAS.md`. Cuando una pase a ser experimento, se le pone carpeta numerada y se marca allí con enlace | Juan Luis, 2026-12-24 |

Las de los experimentos 1-3 están en sus fichas y en `experimentos/HALLAZGOS.md`.

## Descartado — no volver a proponer

| Se descartó | Motivo |
|---|---|
| Comer a bocados (la planta sobrevive) | Juan Luis eligió la planta entera |
| Atacar saltando a la casilla de la presa | Juan Luis prefirió la adyacencia |
| Huida del herbívoro tras un ataque fallido | Se prefirió el coste por intento, más sencillo. Solo vuelve si la fuerza no se comporta como se espera |
| Exponente 1 de la velocidad | Probado: la velocidad se queda por debajo de 1 casilla por ciclo y hubo más extinciones al arrancar. Juan Luis decidió mantener v³ |
| Reglas que estabilicen el sistema planta-herbívoro (lluvia de semillas, tamaño mínimo para comerse una planta…) | Juan Luis no quiere estabilizarlo: la inestabilidad es lo que se pone a prueba |
| Reponer solo durante 100-200 ciclos, o con copias de los supervivientes | Son 1-2 días y las extinciones llegan hasta el día 30. Las copias no sirven si la especie llega a 0 |
| Medidas «se extingue alguna especie» y «cuántas modalidades de herbívoros quedan» como medida principal | No distinguen: los errantes mueren siempre, y con reposición queda una modalidad en casi todas las ejecuciones |
| Reutilizar código de sus proyectos antiguos (Ecosystems 2015, `pruebas_cpp` 2020, ecosystem 2016-19) | Arrastraba lo que los hundió (settings interpretados, organismos como diccionarios, orden fijo, toro). Las *ideas* de esos proyectos sí sirven: están en `IDEAS.md` |
| Generador mulberry32 | Agota su periodo; se usa sfc32 |
| Licencia puesta por Claude | La decisión es de Juan Luis y no la ha tomado |

## Archivos

En `/Users/salasgar/Documents/git/Ecosystems2027/`:
- `README.md`, `ESPECIFICACION.md` (no recoge el experimento 4 ni las barreras).
- `experimentos/README.md` (índice), `experimentos/HALLAZGOS.md` (hallazgos numerados y preguntas
  abiertas) y `experimentos/IDEAS.md` (ideas de experimentos futuros).
- `experimentos/01-coste-de-moverse/`, `02-dos-especies/`, `03-herencia-del-rumbo/`: ficha,
  `parametros.json` y resultados de cada uno.
- `experimentos/Barreras geográficas/Barreras geográficas.txt`: el encargo original de las
  barreras.
- `experimentos/Ventaja de la velocidad/`: seis `parametros-*.json` del 9 y 10 de diciembre.
- `resultados/linajes/`, `resultados/muertes-y-cria/`: medidas sueltas del modelo.
- `reparto/`: el reparto ECO de las barreras (tablón, ficha, tareas y `hechos/`).

En la rama `experimento-4` (`.claude/worktrees/experimento-4/`):
- `experimentos/04-depredadores/EXPERIMENTO.md`: la ficha completa, con resultados sin
  commitear.
- `experimentos/04-depredadores/resultados/`: calibración, `calibracion-arranque/` y
  `experimento/` (`lanza.sh`, `analiza.mjs`, `resumen.txt`, tandas `s*.txt` y `s*.csv.gz`).
- `herramientas/cadena.mjs` y `tests/cadena.test.js`.

Fuera del repositorio, el material antiguo del que salen las ideas de `IDEAS.md`:
- `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/PERSONAL/PROGRAMACIÓN/ECOSISTEMAS/`
  (sobre todo `DESCRIPCION DE EXPERIMENTOS/` y `Más cosas/ANTIGUO ECOSISTEMAS/`).
- `~/Documents/git/Archivos-de-Ecosistems/Ideas para nuevos experimentos.docx`.

## Preferencias para este proyecto

- Respuestas en español; identificadores, comentarios e interfaz, también.
- Los resultados se cuentan separando lo medido de lo que es hipótesis, con sus reservas
  (cuántas semillas, qué no se ha comprobado).
- CSV con `;` y coma decimal.
- Puede delegarse en subagentes con modelo más barato lo separable (memoria del proyecto).
- Los lotes largos, en segundo plano. El shell es zsh: no meter varios argumentos en una
  variable (`$args` no se parte), y los procesos lanzados con `&` hay que esperarlos con `wait`
  en la misma orden.
- Juan Luis va proponiendo ideas a mitad de trabajo; se discuten, se le propone una versión
  afinada y se apunta en la ficha quién decidió qué.
- Las notas antiguas de Juan Luis, cuando se recogen, se citan con el archivo de origen. Las que
  son cortas se copian literalmente.

## Contexto que no está en los archivos

**Varias sesiones a la vez.** El lanzador abre sesiones del reparto ECO en el árbol principal.
Antes de tocar nada, mirar `git status` y los worktrees, y no commitear lo que no sea propio.

**Rendimiento.** El experimento 4 completo (40 parejas × 50 años, 128 × 64) tardó 76 minutos con
6 hilos, unos 7 s por pareja y año. La máquina tiene 8 núcleos.

**Lo aprendido en el experimento 4** (detalle en la ficha):
- Con herbívoros, las plantas evolucionan hacia ser mala comida: baja su umbral, la reserva que
  dan a la semilla y la distancia de la semilla.
- Hacia el día 40 queda una sola modalidad de herbívoros, con carnívoros y sin ellos.
- La velocidad de los herbívoros sube a ≈0,79 casillas por ciclo.
- Con carnívoros, los herbívoros oscilan algo más (0,047 frente a 0,030). Es la hipótesis de la
  «paradoja del enriquecimiento», sin comprobar.
- La fidelidad, en el modelo de juguete, baja a ≈0,1 en herbívoros. Hipótesis: la cría que sigue
  a su madre recorre una franja ya comida. No se ha repetido con el motor.

**Material antiguo dañado.** En la carpeta de iCloud, las notas «ECOSISTEMAS 44 Más sobre
reproducción sexual», «48 Virus», «49 Color» y «52 Atracción sexual» de `Más cosas/DIR393/` no se
pueden leer y no tienen otra copia.

**Bandas de modelo**, comprobadas por Juan Luis el 2026-12-08: ALTO = Opus 5.5 · Alto;
MEDIO = Sonnet 5.5 · Medio; BAJO = Haiku 5.5 · Medio; reserva dentro de ALTO = Fable 5.2 · Alto.
