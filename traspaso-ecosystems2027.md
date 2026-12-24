# Traspaso — Ecosystems2027

Actualizado: 2026-12-09 · Sesiones previas: 3

## Objetivo

Aplicación web para simular ecosistemas, de Juan Luis Salas, para hacer experimentos de
evolución. Los experimentos 1-3 (coste de moverse, dos especies, herencia del rumbo) están
hechos y en `main`. **El trabajo en curso es el experimento 4: plantas, herbívoros y
carnívoros.** Pone a prueba su hipótesis: «un ecosistema con carnívoros es más estable que uno
sin carnívoros; sin ellos es más probable que se extinga alguna especie». También pregunta qué
modalidad de movimiento prevalece, hacia dónde evolucionan la fidelidad, la fuerza de los
carnívoros y la distancia de la semilla.

## Estado actual

- **Rama `experimento-4`**, en el worktree `.claude/worktrees/experimento-4/`, 4 commits sobre
  `main` (último `3a5c83a`), **sin fusionar con `main` ni subir**. Árbol limpio. Ahí está todo lo
  del experimento 4; en `main` no hay nada de él.
- **Motor hecho y probado**: 147 tests en verde (`npm test` en el worktree); los experimentos
  1-3 dan lo mismo, número a número (`tests/replicabilidad.test.js`). Todo lo nuevo está
  apagado por defecto (`cadenaTrofica = 'no'`).
- **Ficha del experimento al día**: `experimentos/04-depredadores/EXPERIMENTO.md` en el
  worktree. Tiene el modelo, todas las decisiones con quién las tomó, las medidas fijadas, el
  registro de la calibración (7 barridos) y los resultados del modelo de juguete. **Léela
  entera antes de tocar nada.**
- **Calibración a medias.** Régimen con carnívoros viables encontrado en el tablero de 128 × 64:
  mantenimiento de los carnívoros 0,5 (sobreviven 3 años en 5 de 6 semillas). Configuración en
  `experimentos/04-depredadores/resultados/calibracion/base.json` más los `clave=valor` de cada
  archivo. **El `parametros.json` del experimento 4 sigue siendo el provisional**, sin los
  valores calibrados.
- **Decidido y sin implementar: la reposición en el arranque** (ver «Siguiente paso»).
- **La interfaz no enseña la cadena trófica**: ni las dos capas ni las especies nuevas (el mapa
  pinta una sola capa). Los resultados salen de la herramienta `herramientas/cadena.mjs`.
- Otros worktrees: `experimento-2` (rama `especies`, ya fusionada en `main`, limpio) y
  `testigos-con-coste` (rama de otra sesión, en `fc3ee28`, con 17 archivos cambiados sin
  commitear: no tocar sin preguntar).

## Siguiente paso

1. **Implementar la reposición en el arranque** en el motor de la rama `experimento-4`. Lo
   acordado con Juan Luis el 2026-12-09:
   - parámetro «días de arranque», ≈30;
   - durante el arranque, cada especie de animal (nivel × modalidad) que baje de 10 individuos
     se repone hasta 10;
   - igual en las dos ramas de cada pareja: los herbívoros en las dos, los carnívoros solo en
     la suya;
   - los repuestos, con genes nuevos al azar de los rangos iniciales (como `introducir`), y su
     energía en `cont.introducido`;
   - apagado por defecto; con tests; las extinciones se cuentan desde que acaba el arranque
     (`cadena.mjs` tiene que saberlo).
2. Repetir el barrido del tablero grande con la reposición y fijar los parámetros calibrados en
   `experimentos/04-depredadores/parametros.json`.
3. Decidir `T` y el número de parejas, y lanzar el experimento con semillas distintas de las de
   la calibración (la ficha dice: calibración con semillas 101 en adelante, experimento 1-40).
   La calibración hecha hasta ahora usó las semillas 1-6: **hay que cambiarlo**, a la calibración
   a 101+ o el experimento a otras.

Banda de modelo para retomar: ALTO (Opus 5.5, esfuerzo Alto) — implementar es sencillo, pero lo
que viene después es interpretar barridos y fijar la calibración sin sesgar la hipótesis.

## Decisiones tomadas

Las del experimento 4 están todas, con su porqué y quién las tomó, en la tabla «Decisiones
tomadas» de la ficha. Las más importantes:

| Decisión | Por qué |
|---|---|
| Dos capas: una planta y un animal por casilla | Para que el herbívoro pueda estar encima de la planta que se come |
| El herbívoro se come la planta entera de su casilla; la semilla se paga aunque se pierda; la fuerza es un gen | Decisiones de Juan Luis, 2026-12-08 |
| El carnívoro ataca a un herbívoro de una casilla vecina al azar, éxito F/(1+F), cada intento cuesta energía | Regla de Juan Luis. Sin el coste por intento, los intentos repetidos hacen inútil la fuerza |
| Coste del salto `k·v^α·peso^β`, con α = 3 y β = 2 | Juan Luis temía que v³ fuera demasiado duro. Con v < 1 es al revés, y α = 1 no da varias casillas por salto (probado en el modelo de juguete) |
| Cuatro modalidades de movimiento para los animales: errante, heredero, por tramos (gen `tramo`) y con giro (gen `giro`) | Las dos últimas las pidió Juan Luis, para ver cuál prevalece |
| Luz «uniforme» (g/2 en cada ciclo y casilla), sin estaciones ni ciclo día/noche, en el experimento principal | Juan Luis: el invierno sería otra causa de extinción. Las estaciones quedan como prueba de robustez |
| No estabilizar el sistema sin carnívoros; calibrar solo con parámetros, sin reglas nuevas | Juan Luis: interesa que tienda a la extinción, para ver si los carnívoros lo estabilizan. Lo que sí hace falta es que no se hunda en dos días |
| Parejas que se separan en el instante 0: misma siembra, carnívoros solo en una rama | Un sistema que tiende a la extinción no aguanta un calentamiento previo |
| Medida principal: cuántas de las 4 especies de herbívoros quedan a los T años, pareja a pareja | La anterior («se extingue alguna») no distingue nada: los herbívoros errantes mueren siempre, en las dos ramas, en 4-8 días |
| Genes iniciales al azar con rangos anchos | Juan Luis quiere mucha diversidad inicial y que la selección elija. El riesgo (extinciones por la siembra) lo cubre la reposición |
| Todo lo nuevo del motor, apagado por defecto y sin alterar los experimentos 1-3 | Lo exige `tests/replicabilidad.test.js`. Al añadir un parámetro hay que añadirlo también a los cuatro `parametros.json` (lo exige `tests/experimentos.test.js`) |
| Commits locales con rutas explícitas, en la rama `experimento-4` | Juan Luis los ha ido pidiendo uno a uno. No fusionar con `main` ni subir sin que lo pida |

Las de los experimentos 1-3 están en sus fichas y en `experimentos/HALLAZGOS.md`.

## Descartado — no volver a proponer

| Se descartó | Motivo |
|---|---|
| Comer a bocados (la planta sobrevive) | Juan Luis eligió la planta entera |
| Atacar saltando a la casilla de la presa | Juan Luis prefirió la adyacencia |
| Huida del herbívoro tras un ataque fallido | Se prefirió el coste por intento, más sencillo. Solo vuelve si la fuerza no se comporta como se espera |
| Exponente 1 de la velocidad | Probado: la velocidad se queda por debajo de 1 casilla por ciclo, y hubo más extinciones al arrancar. Juan Luis decidió mantener v³ |
| Reglas que estabilicen el sistema planta-herbívoro (lluvia de semillas, tamaño mínimo para comerse una planta…) | Juan Luis no quiere estabilizarlo: la inestabilidad es lo que se pone a prueba |
| Reponer solo durante 100-200 ciclos | Son 1-2 días; los errantes caen hacia el día 4-8 y los carnívoros hacia el 10-30. Se acordó un arranque de ≈30 días |
| Reponer con copias de los supervivientes | No sirve si la especie llega a 0. Genes nuevos de los rangos iniciales |
| Reutilizar código de sus proyectos antiguos (Ecosystems 2015, `pruebas_cpp` 2020, ecosystem 2016-19) | Arrastraba lo que los hundió (settings interpretados, organismos como diccionarios, orden fijo, toro) |
| Generador mulberry32 | Agota su periodo; se usa sfc32 |
| Licencia puesta por Claude | La decisión es de Juan Luis y no la ha tomado |

## Archivos

Del experimento 4, todo en `/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-4/`:

- `experimentos/04-depredadores/EXPERIMENTO.md` — la ficha: modelo, decisiones, medidas, diseño,
  órdenes, registro de calibración y resultados.
- `experimentos/04-depredadores/parametros.json` — provisional, sin calibrar.
- `experimentos/04-depredadores/resultados/calibracion/` — `base.json` y la salida del barrido
  del tablero grande (un `.txt` y un `.csv` por punto; los nombres dicen mantenimiento y coste
  del intento de los carnívoros).
- `experimentos/04-depredadores/juguete/juguete-herbivoros.mjs` — modelo de juguete de
  herbívoros (prueba de α = 1), con su salida.
- `experimentos/04-depredadores/juguete/fidelidad/` — investigación de la fidelidad
  (`sim.mjs`, `run.sh`, `analiza.mjs` y `salida/`).
- `js/motor/mundo.js`, `ciclo.js`, `parametros.js` — la cadena trófica (`rejillaAnimal`,
  `introducir`, `censoCadena`, niveles `PLANTA`/`HERBIVORO`/`CARNIVORO`, especies `POR_TRAMOS` y
  `CON_GIRO`), grupo de parámetros «cadena».
- `herramientas/cadena.mjs` — censo de las 9 especies y genes, extinciones, parejas
  (`--pareja-anio 0 --pareja-densidad 0.01`), censos cada N días (`--censo-dias`), CSV.
- `tests/cadena.test.js` — 20 tests de la cadena trófica.

Del proyecto: `README.md`, `ESPECIFICACION.md` (**no recoge todavía el experimento 4**: está en la
ficha), `experimentos/README.md`, `experimentos/HALLAZGOS.md`.

## Preferencias para este proyecto

- Respuestas en español; identificadores, comentarios e interfaz, también.
- Los resultados se cuentan separando lo medido de lo que es hipótesis, con sus reservas
  (cuántas semillas, qué no se ha comprobado).
- CSV con `;` y coma decimal.
- Puede delegarse en subagentes con modelo más barato lo separable (memoria del proyecto). La
  investigación de la fidelidad se hizo así con Sonnet, y se comprobaron sus cifras.
- Los lotes largos, en segundo plano. El shell es zsh: no meter varios argumentos en una
  variable (`$args` no se parte), y los procesos lanzados con `&` tienen que esperarse con
  `wait` en la misma orden.
- Juan Luis va proponiendo ideas a mitad de trabajo; se discuten, se le propone una versión
  afinada y se apunta en la ficha quién decidió qué.

## Contexto que no está en los archivos

**Rendimiento.** En 128 × 64 con la cadena trófica, un barrido de 6 puntos × 6 semillas × 3 años,
en parejas, tardó unos 20-30 minutos con 6 procesos. Las ejecuciones en que mueren todos los
animales se paran solas (`cadena.mjs` deja de simular cuando no queda ninguno). La máquina tiene
8 núcleos.

**Lo aprendido al calibrar** (detalle en la ficha):
- El sistema planta-herbívoro explota y se hunde en días: el herbívoro se reproduce cada
  10-15 ciclos y a una planta le cuesta más de 200 ciclos rehacerse.
- Con herbívoros, **las plantas evolucionan hacia ser mala comida** (el umbral baja de 175 a 35;
  la reserva que dan a la semilla, de 70 a 7; la distancia de la semilla, de 4,3 a 2,2). Sin
  herbívoros no cambian. Es un resultado en sí mismo, con una sola semilla.
- Los carnívoros que gastan poco acaban con los herbívoros en 1-4 semanas y después mueren de
  hambre; en esos casos la rama con carnívoros pierde sus herbívoros antes que la rama sin
  ellos. Con mantenimiento 0,5 sobreviven más.
- Sin carnívoros suelen quedar herbívoros de una sola modalidad, «con giro» o «por tramos».

**Fidelidad (modelo de juguete, 7 variantes × 8 semillas):** en herbívoros la fidelidad baja a
≈0,1 por selección (el gen testigo, no); heredar el rumbo deja un 15-25 % menos de hijos; el
atasco no es la causa; con comida inagotable deja de bajar. Hipótesis: la cría que sigue a su
madre recorre una franja ya comida. Falta repetirlo con el motor.

**Otras líneas abiertas del experimento 1** (del traspaso del 2026-12-08; no se ha comprobado si
la sesión de especies las cerró): diagrama de fases «almacenar o emigrar» (barrido de g, b, k y
duración del año), linajes con más semillas, y por qué la velocidad baja con días de 10 ciclos.

**Bandas de modelo** comprobadas por Juan Luis el 2026-12-08: ALTO = Opus 5.5 · Alto;
MEDIO = Sonnet 5.5 · Medio; BAJO = Haiku 5.5 · Medio; reserva dentro de ALTO = Fable 5.2 · Alto.
