# Traspaso — Ecosystems2027, experimento 16 (especialistas y generalistas)

Actualizado: 2026-12-25 · Sesiones previas: 1

## Objetivo

Diseñar y hacer el experimento 16 de Ecosystems2027: un ecosistema en el que, con las mismas reglas
para todos los organismos, la selección natural dé cazadores especialistas, generalistas e
intermedios que convivan. La idea es de Juan Luis (2026-12-25): varias armas y varias defensas, con
un «talón de Aquiles» obligado. Sirve a la característica 1 (biodiversidad) de `FILOSOFIA.md`.

## Estado actual

Todo está en la rama `experimento-16`, en el worktree
`/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-16`. Nada se ha fusionado
en `main` ni se ha hecho push.

Hecho y confirmado (commits `e9f1d11`, `bcf08a5` y `48f2b39`):

- Ficha del experimento, con reglas, predicciones, cinco fases de corridas, medidas y criterios
  fijados antes de simular, y tabla de decisiones.
- Motor: mecanismo en `js/motor/armas.js`, apagado por defecto (`armas = 0`); con él apagado los
  experimentos 1, 2, 3, 4 y 6 dan lo mismo, número a número.
- Tests: `tests/armas.test.js`, 39 tests escritos por un subagente a partir de la ficha. La suite
  entera da 313 de 313.
- Nueve parámetros nuevos, añadidos al final de los `parametros.json` de todos los experimentos.
- Idea apuntada en `experimentos/IDEAS.md`, fila en `experimentos/README.md` y apartado en
  `ESPECIFICACION.md`.

Añadido después, también **sin confirmar** (2026-12-25, al aplicar las respuestas de Juan Luis a
`notas/decisiones-pendientes-2026-12-25.txt`): gen de parentesco opcional, apagado por defecto
(`js/motor/armas.js`, `js/motor/mundo.js`, la ayuda en `js/motor/parametros.js`, `ESPECIFICACION.md` y
4 tests más en `tests/armas.test.js`). La suite da 317 de 317 y, con la opción apagada, los experimentos
1, 2, 3, 4, 6 y 16 dan lo mismo, número a número, que en `48f2b39`.

Hecho y **sin confirmar** (están en disco, en el worktree; Juan Luis no ha dicho todavía que se haga
el commit):

- `herramientas/armas.mjs`: la herramienta de medida. Probada con 3 semillas y 3 años; repetida da
  el mismo informe, letra a letra.
- Cambios en `experimentos/16-especialistas-y-generalistas/EXPERIMENTO.md` (órdenes de las fases 0 y
  1, dos medidas añadidas) y en su `parametros.json` (`poblacionArranque` de 500 a 125).
- Este archivo.

No hay nada simulado: ni la fase 0. No queda ningún proceso corriendo (comprobado con `pgrep`).

Lo único visto son pruebas de humo de 2 o 3 años, que **no son resultados**: el tablero se llena,
nadie se extingue, entre el 8 % y el 12 % del ingreso de energía viene de las presas, y casi nadie
llega a cazador según la ficha (`W ≥ 50`): todos son plantas con algo de armamento (fotosíntesis
media de 72 a 77).

## Siguiente paso

1. **Preguntar a Juan Luis si se confirma** (commit en `experimento-16`) la herramienta, la ficha, el
   `parametros.json` y este archivo. La sesión anterior se lo preguntó y él pidió el traspaso sin
   contestar.
2. **Lanzar la fase 0** (piloto), con las órdenes del apartado «Órdenes» de la ficha: 8 combinaciones,
   3 semillas, 20 años. Tampoco ha dicho todavía que se lance. Hay que crear antes la carpeta
   `resultados/`. Cada año y semilla tarda unos 5 s en este Mac, así que serán unos 15 o 20 minutos.
3. Con los informes, elegir la combinación para la fase 1 con el criterio de la ficha (la más
   cercana a la base que pase «hay quien vive de cazar») y apuntar lo que salga en la ficha.

Banda de modelo para retomar: MEDIO (Sonnet 5.5, esfuerzo Medio) — lanzar corridas ya escritas y leer
informes con criterios ya fijados. Si hay que replantear el criterio de convivencia o analizar la
fase 1, eso es ALTO (Opus 5.5, esfuerzo Alto).

## Decisiones tomadas

| Decisión | Por qué |
|---|---|
| Restricción (repartos que suman 100) en vez de función de costes. Aprobada por Juan Luis | Ya está montada en el experimento 6, con `γ = 1` se compara con él, y el total no puede dispararse (hallazgo 6.10) |
| Vulnerabilidades que suman 100: se reparten entre las armas pero no se eliminan. Aprobada | Es la idea de Juan Luis para las defensas. Prohíbe por construcción la «paz armada» del experimento 6 (hallazgos 6.2 y 6.8) |
| Combate por probabilidad: `Σ eᵢ · v′ᵢ / 100`. Aprobada | El combate `A > D′` del experimento 6 no da pendiente: un poco más de ataque no vale nada |
| Eficacia `eᵢ = (W/100)^γF · (wᵢ/W)^γ`: el exponente `γ` actúa sobre el reparto entre armas. Aprobada | Con `(wᵢ/100)^γ` y `γ > 1`, los primeros puntos de armamento de una planta no valen nada y le quitan luz: nunca saldrían cazadores por mutación |
| `γF` aparte, con valor 1 en las fases 0 y 1. Aprobada | Aísla la pregunta de especialistas y generalistas de la de plantas y animales, que va en la fase 2 |
| La defensa de pago (idea de Juan Luis) es la fase 3, con `V = 1/(1 + m/k)`. Aprobada | Añade la carrera de «más arma, más escudo». Forma suave porque un umbral no deja pendiente |
| Número 16 | Del 9 al 15 están reservados para el reparto EXP (`/Users/salasgar/Documents/git/Ecosystems2027/reparto-experimentos/proyecto.md`, solo en el árbol principal); el 7 quedó sin dueño claro y el 8 es el cromosoma circular |
| Todo en worktree y rama propios, no en `main` | Una carpeta numerada sin `parametros.json` completo hace fallar `tests/experimentos.test.js` en `main`, donde trabajan otras sesiones y el lanzador |
| Los enganches en los archivos compartidos, en puntos distintos de los de `experimento-8` y `barreras` | La fusión de prueba daba conflictos por insertar en el mismo sitio; ahora da cero |
| Tests escritos por un subagente a partir de la ficha | Comprobación independiente del motor, como en el experimento 6 |
| Opción `siembraArmas = plantas`; `costeDefensaMitad = 0,2` y `sigmaGastoDefensa = 0,02` por defecto; hasta 8 armas. Aceptadas por Juan Luis | Contestó el 2026-12-25 en `notas/decisiones-pendientes-2026-12-25.txt` |
| Gen de parentesco como opción apagada por defecto. Decidido por Juan Luis | Lo mismo, punto 16.4 |
| En la herramienta, **sin revisar por Juan Luis**: medidas de los «armados» (`W ≥ 10`) y mosaico del reparto testigo | Casi nadie llega a `W ≥ 50`, y los vecinos se parecen también solo por ser parientes |

## Descartado — no volver a proponer

| Se descartó | Motivo |
|---|---|
| Las fórmulas de coste o restricción tal cual (`A + (F·A)²`, `F = 1/(1+A)²`) | Les falta un freno: en la primera nada limita `F` sola, y en la segunda nada limita `A`. Su idea se recoge en los exponentes |
| La defensa de pago como remedio si nadie vive de cazar | En este diseño la defensa no puede ser completa: comprar defensa solo quita oportunidades a los cazadores |
| Cambiar por cuenta propia el criterio de convivencia (cazadores con `W ≥ 50`) | Los criterios se fijaron antes de simular. Si no hay cazadores, lo decide Juan Luis, después de ver la fase 0 |
| Reordenar las claves de los `parametros.json` al añadir parámetros | Cambia líneas de más y da conflictos con las otras ramas; lo nuevo va al final |
| Concluir algo de las pruebas de humo | Son 2 o 3 años y pocas semillas |

## Archivos

Rutas relativas al worktree `/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-16/`.

| Archivo | Qué es |
|---|---|
| `experimentos/16-especialistas-y-generalistas/EXPERIMENTO.md` | La ficha: reglas, parámetros, predicciones, corridas, órdenes, medidas, criterios, decisiones y lo que falta |
| `experimentos/16-especialistas-y-generalistas/parametros.json` | La base de las corridas: la del experimento 6 con tablero de 64 × 32, tres armas y repartos testigo |
| `js/motor/armas.js` | El mecanismo entero |
| `js/motor/ciclo.js`, `js/motor/mundo.js`, `js/motor/parametros.js`, `js/motor/serializar.js` | Enganches pequeños (buscar `armas` o `conArmas`) |
| `tests/armas.test.js` | Los 39 tests |
| `herramientas/armas.mjs` | La herramienta de medida; su cabecera dice cómo se usa |
| `experimentos/IDEAS.md`, `experimentos/README.md`, `ESPECIFICACION.md` | La idea, la fila de la tabla y el apartado del mecanismo |

## Preferencias para este proyecto

- Los commits, solo cuando Juan Luis lo diga. Hasta ahora ha dicho que sí cada vez que se le ha
  preguntado, siempre en la rama `experimento-16`.
- Lo que se decide sin consultarle se marca en la tabla «Decisiones» de la ficha como «sin revisar
  por Juan Luis».
- En la ficha y en los informes se separa siempre lo medido de lo que es predicción o prueba de humo.
- Ninguna simulación corriendo desatendida: con condición de parada, y comprobar con `pgrep` antes
  de decir que no queda nada.

## Contexto que no está en los archivos

- **Otras sesiones trabajan a la vez en el repositorio**, en el árbol principal y en otros worktrees
  (`barreras`, `descripciones`, `experimento-2`, `experimento-6`, `experimento-8`, `experimento-17`),
  y el lanzador abre sesiones del reparto EXP en el árbol principal. No tocar `main` ni usar
  `git stash` a secas.
- **`main` avanza durante la sesión.** Antes de entregar, repetir la fusión de prueba, que no toca
  nada: `c=$(git stash create x); git merge-tree --write-tree --name-only $c <rama>`. El conflicto en
  `index.html` con `barreras` ya existe entre `main` y esa rama: no es de esta.
- **Node no está en el PATH**: `export PATH=/opt/homebrew/bin:$PATH`. Los tests, con `npm test`.
- **Aviso sobre la vara de medir** (está en la ficha): el reparto testigo de las armas acaba con la
  misma distribución que el de verdad si no hay selección, pero se mueve más despacio; la
  comparación vale en el equilibrio, no en linajes jóvenes.
- **Falta también la interfaz**: los parámetros ya salen en el panel de la app, pero no hay modos del
  mapa para armas y talones, ni opción en el selector «Experimento», ni `descripcion.html`. Juan Luis
  tiene pedido que, si se montan reglas que la web publicada no permite probar, se le ofrezca
  incluirlas allí.
