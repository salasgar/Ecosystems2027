# Traspaso — jornada autónoma de Ecosystems2027 (26 al 28 de diciembre de 2026)

Actualizado: 2026-12-26, 23:15 · Sesiones previas: 1 (la coordinadora, compactada varias veces)

## Objetivo

Juan Luis está fuera el sábado 26 y el domingo 27 y dejó a una sesión coordinadora trabajando sola en el
repositorio `/Users/salasgar/Documents/git/Ecosystems2027`: lanzar experimentos nuevos tomando las decisiones
de diseño, auditar lo ya publicado y dejarlo todo anotado para que él lo revise. Quiere aprovechar la cuota
semanal de tokens, que se renueva el lunes 28 a las 13:00. Vuelve el lunes.

## Estado actual

**El tablón vivo es `notas/jornada-2026-12-26/ESTADO-AGENTES.md`**: qué agente lleva cada cosa, su
identificador, qué tanda espera y qué hay pendiente con cada uno. Este archivo no lo repite.

- **Doce experimentos nuevos** (18, 20 a 31) y una réplica (puerta trasera del 8), cada uno en su rama y su
  worktree (`.claude/worktrees/experimento-NN`), con ficha, criterios y predicciones comiteados antes de
  simular, y diseño revisado por un revisor independiente y corregido. **Ninguno fusionado ni subido.**
  Resultados solo hay del 18 (tanda principal casi entera) y del 22 (tres de cuatro condiciones).
- **Cola de simulaciones** (`notas/jornada-2026-12-26/cola.sh`): 31 turnos a las 23:10 del 26-12. Corre la
  última condición de `exp22-principal`. No depende de VS Code ni de ninguna sesión. El orden está en
  `notas/jornada-2026-12-26/prioridades.txt`.
- **Ramas que no son experimentos, terminadas y revisadas, pendientes de que Juan Luis decida si se fusionan:**
  `correcciones-auditoria` (15 commits), `tests-herramientas` (35 commits, «se puede fusionar entera» según su
  revisor), `enlaces-url`, `arreglo-clonar-vivos`.
- **Auditorías y bibliografía**, terminadas, en `notas/jornada-2026-12-26/`.
- **Nada a medias a las 23:50 del 26-12:** el ensayo de fusión entregó `notas/jornada-2026-12-26/ensayo-fusion.md` (rama local `ensayo-fusion`, sin subir; 955 de 955 tests). Juan Luis está avisado de que puede cerrar la sesión.
- **Encargo de otra sesión, cogido:** corridas del experimento 19 con la regla nueva
  (`notas/pendiente-corridas-19-regla-nueva.md`): encoladas las últimas, predicciones escritas en la ficha del
  worktree `mutacion-longitud-por-ciclo` (cambios SIN COMMIT de otra sesión), y el análisis posterior es de la
  coordinadora.

## Siguiente paso

Lo primero al retomar, por este orden:

1. Leer `ESTADO-AGENTES.md` entero y mirar la cola: `bash notas/jornada-2026-12-26/cola.sh --estado` y
   `grep -E "^[0-9-]+ [0-9:]+ (ACABA|TOPE) " /tmp/eco-cola/registro.txt`.
2. Por cada tanda acabada que en el tablón siga en `espera:`, poner a un agente a analizarla (ver «Contexto»:
   depende de si se retoma en la misma conversación o en una nueva).
3. Reenviar a los agentes del 26, 28 y 30 lo que pide la bibliografía, **antes de que corran sus tandas**
   (apartado «Pendiente de reenviar» del tablón).
4. Al reanudar a cada agente para fusionar, pasarle lo suyo del apartado «Qué sale del ensayo de fusión» de `ESTADO-AGENTES.md` (detalle en `ensayo-fusion.md`).
5. El domingo por la noche: comprobar si las últimas tandas (30, 31) llegan antes de su límite del lunes a las
   13:30; si no, adelantarlas en `prioridades.txt` y pasar `reordenar-cola.sh`.
6. Al final: rellenar «Cómo quedó» en `LEEME.md`, comprobar con `pgrep -fl` que no queda nada propio corriendo y
   dar a Juan Luis el resumen (qué se fusionó, qué no, qué decisiones de diseño tiene que revisar).

Banda de modelo para retomar: ALTO (Opus 5.6, esfuerzo Alto) — coordinar agentes, juzgar revisiones y decidir
fusiones pide criterio; Fable no hace falta para coordinar.

## Decisiones tomadas

| Decisión | Por qué |
|---|---|
| Cada experimento: ficha con criterios y predicciones comiteada ANTES de simular; revisor independiente del diseño antes de correr y de las conclusiones después | Las auditorías del día 26 encontraron que en lo publicado las cifras estaban bien y fallaba la interpretación |
| Una sola cola de simulaciones para todo el Mac, suelta del editor (doble fork) | El Mac tiene 8 núcleos y 8 GB; a las 20:35 del 26-12 se cerró VS Code y murió todo lo que colgaba de él |
| Los topes de la cola se multiplican por `/tmp/eco-cola/factor-tope` (200 desde las 22:55 del 26-12) | Otras sesiones de Juan Luis saturaron el Mac y las corridas iban 2-3 veces más lentas; un tope corto mata corridas a medias |
| Orden de la cola: primero las tandas principales de todos los experimentos y la primera de cada comprobación; las de biodiversidad (de otra sesión) y las del 19 con la regla nueva, al final | Que lo propio acabe antes del lunes; el encargo del 19 pedía ir detrás de todo |
| La tanda `saltos-piloto` (de otra sesión de Juan Luis) va la primera de las que esperan | Es trabajo suyo de esa misma noche |
| Ramas que cambian motor, herramientas o textos publicados fuera de un experimento NO se fusionan | Lo decide Juan Luis; solo los experimentos terminados se fusionan sin preguntar |
| Los dos arreglos dudosos de `tests-herramientas` (umbral de luz por fila, linajes por fundador) quedan como opciones apagadas | Encendidos cambian las cifras del artículo de los callejones (convivencia del mundo 03:32: de 63,2 a 47,4 %) y su definición es discutible |
| Tercera ola con solo dos experimentos (30 y 31) y trabajo que no carga la CPU (auditoría, tests, ensayo de fusión, lecturas) | La cola ya llega al lunes; más experimentos no correrían antes de la renovación de la cuota |

## Descartado — no volver a proponer

| Se descartó | Motivo |
|---|---|
| Abrir sesiones en segundo plano o programar `launchd`/`cron` del sistema para que los agentes sigan solos | Regla de Juan Luis (eso es del lanzador). La ronda de vigilancia es un aviso interno de la sesión (`CronCreate`), que él pidió |
| Editar `cola.sh` en su sitio | Los turnos que esperan lo están leyendo; se sustituye con un archivo nuevo y `mv`, y luego `reordenar-cola.sh` |
| Tocar las copias « 2» de iCloud en `.git/refs` | No son nuestras; `git fetch` falla por ellas, se usa el `origin/main` local o `git ls-remote` |
| Tocar los repartos `reparto/` y `reparto-experimentos/` o sus tareas | Son del lanzador y de otras sesiones |
| Fusionar o comitear en el worktree `mutacion-longitud-por-ciclo` | Cambios sin commit de otra sesión; el cambio de regla espera el visto bueno de Juan Luis |
| Fijar tipos de organismo («plantas», «cazadores») en el código o en la medida | Regla del proyecto: los grupos se buscan después, con un método fijado antes |

## Archivos

Todo en `/Users/salasgar/Documents/git/Ecosystems2027/notas/jornada-2026-12-26/` (carpeta fuera de git):

- `ESTADO-AGENTES.md` — tablón: agentes, tandas que esperan, ronda de vigilancia, pendientes.
- `LEEME.md` — para Juan Luis: qué se lanzó y por qué. Falta el apartado «Cómo quedó».
- `INSTRUCCIONES-AGENTES.md` — reglas comunes de los agentes y 13 lecciones de las revisiones.
- `ENCARGO-REVISOR.md` — encargo común de los revisores (A: diseño; B: conclusiones).
- `cola.sh`, `reordenar-cola.sh`, `prioridades.txt`, `exp19-por-ciclo-120.sh` — la cola.
- `NN-tema.md` (18, 20 a 31, réplica) — notas de cada experimento, con lo que su agente hará al acabar la tanda.
- `revisiones/` — informes de los revisores.
- `auditoria-*.md`, `comprobaciones-*.md`, `correcciones-auditoria.md`, `tests-herramientas.md`,
  `bibliografia*.md`, `enlaces-url.md`, `arreglo-clonar-vivos.md` — informes de los demás agentes.

Fuera de esa carpeta: `/tmp/eco-cola/` (turnos, `registro.txt`, `factor-tope`; se pierde si el Mac se
reinicia), `/Users/salasgar/eco-respaldo-genealogias-2026-12-26/gen/` (respaldo de las genealogías del
artículo) y `/Users/salasgar/Documents/git/Ecosystems2027/notas/pendiente-corridas-19-regla-nueva.md`.

## Preferencias para este proyecto

- Informes a Juan Luis cortos, con lo medido separado de lo que es hipótesis, y diciendo con cuántas semillas.
- Todo hallazgo nuevo, marcado «sin revisar por Juan Luis».
- Los agentes entregan 15 líneas como mucho a la coordinadora; el detalle va a sus notas.
- Cada agente, su carpeta temporal propia; nada de simulaciones fuera de la cola.

## Contexto que no está en los archivos

- **Los agentes viven dentro de la conversación coordinadora.** Si se retoma **esa misma conversación**
  (reabrirla y escribir «sigue»), cada agente se reanuda con `SendMessage` y conserva su contexto; hay que
  volver a crear la ronda de vigilancia (`CronCreate`, «13,43 * * * *», texto en el tablón) y el vigilante de la
  cola. Si se retoma en **una sesión nueva**, esos identificadores no sirven: hay que lanzar agentes nuevos que
  partan de la ficha, las notas `NN-tema.md` y los informes de revisión de cada experimento. Es más caro y se
  pierde detalle, pero todo lo necesario está escrito.
- El Mac está protegido contra el reposo hasta el lunes 28 a las 14:00 (`caffeinate -i -s`, suelto). Con la tapa
  cerrada se duerme igual.
- `origin/main` avanzó la noche del 26 (iba por `4ace9fd` a las 22:45; las ramas de la jornada salen de
  `3cd49dd`): al fusionar, juntar `origin/main` y repetir tests y huellas.
- La noche del 26 el disco llegó a 3,3 GB libres por el intercambio de memoria (VS Code con muchas ventanas);
  a las 23:10 había 17 GB.
- `exp22-principal` está PAUSADA desde las 23:33 del 26-12 por orden de Juan Luis (para el lanzador); se reanuda sola,
  a las 8:00 del 27-12 como tarde, y toda la cola espera detrás. Detalle en el apartado «PAUSA» del tablón. El guardián
  de su tope es un proceso suelto con límite a las 12:00 del 27-12.
