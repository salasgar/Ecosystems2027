# Traspaso — Artículo «Callejones con puerta trasera» (Ecosystems2027)

Actualizado: 2026-12-28 (07:48, hora de Madrid) · Sesiones previas: 3 (la última, EXP T33 del lanzador, s-20261228T063853-53632904)

El traspaso general del proyecto es `traspaso-ecosystems2027.md`, y el del experimento 8,
`traspaso-experimento-8.md`. Este archivo lleva solo el artículo.

## Objetivo

Comprobar una afirmación de Juan Luis sobre los mundos del experimento 8 que guardó el 2026-12-26: que hay
biodiversidad y callejones evolutivos (linajes de depredadores que evolucionan sin dejar de serlo, plantas de
bajas defensas y plantas muy defendidas), sacar conclusiones y contarlo en un artículo de divulgación.

## Estado actual

- Primera versión: 2026-12-26, `4a5b014`. Segunda, corregida tras las auditorías: `6a4b3d4`, firmada en `de85ccf`.
- **Tercera versión, con la comprobación**, el 2026-12-28: commit `ca1a64a`, en `origin/main` (el `main` local va por detrás). Hecha por la
  tarea 33 del reparto EXP. Recoge las dos tandas que estaban en la cola, ya analizadas por sus sesiones y fusionadas en `main`:
  - **Réplica de la puerta trasera** (`experimentos/08-cromosoma-circular/replica-puerta-trasera/`, hallazgos 8.P1 a 8.P5): en 10 de 25 mundos
    nuevos se sale del techo por la caza; con la puerta abierta salen 15, tapiada 7 (p = 0,004). No se demuestra que sea el camino habitual
    (10 de 15, p = 0,15) ni que haga falta. Sus cifras solo existen con el umbral de luz de cada fila, y así se dice.
  - **Convivencia, C2 y C3** (`experimentos/comprobaciones-16-19/`): con el umbral del ecuador, 0 de 12 semillas nuevas y 0 de 12 con otras
    tablas. Linajes duraderos, 4 de 12 en cada caso. C2b no concluyente → el artículo ya no dice «tres formas de vida», sino «cazadores y plantas
    a los dos lados de su ataque típico» (o «los tres grupos»).
  - Lo comprobado está separado de lo explorado (respuesta corta, apartados `#comprobacion` y `#convivencia`, «Qué se puede concluir»).
    Informes copiados en `datos/` (`replica-puerta-trasera*.txt`, `convivencia-repetida*.txt`). Resultado añadido al final de `PROTOCOLO.md`.
  - Citas añadidas: Steinberg y Ostermeier (2016) y de Vos y otros (2015), comprobadas en Crossref. Ofria y Adami (1999) y Weissman y otros
    (2009) no hacían falta para lo que dice el texto.
  - Título y cabecera se sostienen (la puerta trasera existe): no se ha propuesto otro.
- **Artifact privado SIN ACTUALIZAR**: sigue con la segunda versión. https://claude.ai/artifact/AETHdJuyxKE6YtDKBd2Y7q
  (slug `4ac31dde-8973-42fc-ac8b-8b367b094510`, versión `1798324835-0a0c`). La sesión de la tarea 33 no tenía `publish_files` ni `get_artifact`.
- Comprobado: claro, oscuro y 375 px (sin desbordamiento); 767 tests en verde; el motor (`js/`) no cambia.
- La cola ya no tiene nada del artículo. La rama `articulo-callejones` (worktree `.claude/worktrees/articulo-callejones`) queda igual que `main`.

## Siguiente paso

1. **Publicar la tercera versión en el artifact**, desde una sesión que tenga `publish_files`: comprobar con `get_artifact` que la versión
   sigue siendo `1798324835-0a0c` y subir `articulos/callejones-evolutivos/index.html` de `origin/main` al mismo slug. No crear otro ni cambiar quién lo ve.
2. Que Juan Luis lea la tercera versión (los hallazgos 8.P y C1 a C5 siguen «sin revisar por Juan Luis»).
3. Al fusionar `tests-herramientas`: quitar de «Cómo repetirlo» que la versión de `analizar-genealogia.mjs` del umbral por latitud no está en
   la rama principal (lo de `puerta-trasera-genealogia.mjs` ya se quitó: está en `main`).

Banda de modelo para retomar: MEDIO para publicar el artifact; ALTO (Opus, esfuerzo Alto) si hay que reescribir conclusiones.

## Decisiones tomadas

| Decisión | Por qué |
|---|---|
| Medidas y criterios en `PROTOCOLO.md`, escritos antes de las semillas de comprobación | Es el método del proyecto. En git no se puede demostrar, porque protocolo y datos entraron en el mismo commit; conviene decirlo |
| Solo cuentan como comprobación 02:23 semillas 2-6 y 02:57 semillas 4-8 | Las demás sirvieron para explorar |
| La hipótesis «el gen de la fotosíntesis en un sitio nuevo viene siempre de cazadores» se da por desmentida | 4 de 12 casos vienen de plantas |
| Lo firma Juan Luis Salas García («Simulador e hipótesis»); «Análisis y redacción: Claude» se mantiene | Lo pidió el 2026-12-26 |
| El umbral que decide quién «vive de la luz» es el del ecuador; el resultado con el de cada latitud va en «Límites» | Lo decidió Juan Luis el 2026-12-26. Con el de cada latitud, la convivencia del 03:32 baja del 63,2 al 47,4 % (`datos/umbral-por-latitud.txt`) |
| Artículo generado por un guion a partir de los JSON | Que las gráficas y la tabla salgan de los datos |

## Pendiente de Juan Luis

Nada.

## Descartado — no volver a proponer

| Se descartó | Motivo |
|---|---|
| Reproducir desde su archivo el mundo de las 02:57 que vio Juan Luis | Su serie no corresponde a la mortalidad del archivo; probablemente se cambió en marcha (deducción por las cifras, sin confirmar por él) |
| Analizar los 11 archivos del 24 y 25 de diciembre | No llevan cromosoma: no son del experimento 8 |
| Presentar el mundo 02:23 semilla 1 como típico de esas reglas | En las semillas 2 a 6 los cazadores no pasan del 0,54 % |

## Archivos

En `articulos/callejones-evolutivos/`:
- `generar.mjs` (texto y estilos), `figuras.mjs` (gráficas), `index.html` (resultado; no se edita a mano).
- `PROTOCOLO.md`: definiciones, hipótesis H1 a H3 y resultado de cada una.
- `datos/salidas-del-techo.txt` y `datos/umbral-por-latitud.txt`: las dos medidas añadidas en la segunda versión.
- `datos/replica-puerta-trasera.txt`, `datos/convivencia-repetida.txt` y sus `-posterior.txt`: informes de la comprobación (tercera versión), copiados con una cabecera que dice de dónde salen.
- `datos/`: informe (`.txt`) y datos (`.json`) de cada mundo. `HHMM-sN` es la hora del archivo de parámetros y la semilla.

Herramientas: `herramientas/genealogia-cromosoma.mjs` (simula y guarda la genealogía) y
`herramientas/analizar-genealogia.mjs` (informe y JSON). La rama `tests-herramientas`, sin fusionar, las cambia.

Para rehacer `datos/`: `--desde 10`, salvo 0124 (`--desde 1`), 0102 (`--desde 2`) y 0045 (`--desde 3`);
`0332-s1-exportado` es `--desde 5 --hasta 10.61`. Al JSON se le quita `arbol`, menos al de `0257-s1`, que se dibuja.

Genealogías completas de los 18 mundos (4,6 GB, fuera de git): `~/eco-respaldo-genealogias-2026-12-26/gen/`.
Unas carpetas empiezan por `r` y otras no; es la misma clase de datos.

En `notas/jornada-2026-12-26/`, que no está en git: `LEEME.md` (índice), `auditoria-hallazgos-16-17-19.md`,
`auditoria-herramientas.md` (punto 4), `correcciones-auditoria.md` (lista de propuestas para el artículo),
`18-callejones.md` (el experimento 18, el mismo tema sin caza) y `bibliografia-a-fondo.md` (apartados 4 y 8: citas que
propone añadir).

## Preferencias para este proyecto

- Contar también lo que no salió y separar exploración de comprobación.
- No clasificar de antemano en plantas y cazadores: definir la medida, no los grupos.
- Nada de simulaciones desatendidas sin condición de parada. Las nuevas van por la cola de la jornada.

## Contexto que no está en los archivos

- Los `parametros-20261226-*.json` y las `series-*.csv` de `experimentos/` son de Juan Luis y no están en git: no
  tocarlos. El artículo cita esos parámetros, así que quien clone el repositorio no podrá repetirlo hasta que se suban.
- Varias sesiones trabajan en el mismo árbol: para tocar código, worktree propio.
- Para republicar: `publish_files` con el slug y `base_version`, comprobando antes con `get_artifact` que la versión
  no ha cambiado.
