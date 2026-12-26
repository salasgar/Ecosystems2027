# Traspaso — Ecosystems2027, experimento 18 (callejones evolutivos en el cromosoma)

Actualizado: 2026-12-26

Se trabaja en el worktree `/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-18` (rama `experimento-18`).

## Estado

- Hecho: motor (`copiasGen`), tests, siete de los ocho bloques, análisis, ficha, hallazgos 18.1 a 18.6 (sin revisar por Juan Luis), descripción de la app.
- **Falta el bloque `tabla-5`**, en la cola de la jornada como `exp18-principal-2` (unos 11 minutos con 6 hilos).
- Sin fusionar en `main`.

## Siguiente paso

1. Con `resultados/tabla-5.txt` y `.csv`: `gzip -9` al `.csv` y `node herramientas/callejones-analisis.mjs > experimentos/18-callejones/resultados/analisis.txt`
   (en la jornada del 26, con `cola.sh --prueba 100 --`).
2. Rellenar la fila de la tabla 5 y ajustar el hallazgo 18.5, el estado de la ficha, `HALLAZGOS.md`, `IDEAS.md` y este archivo. En `README.md`, poner «está en `main`».
   La tabla 5 añade un caso; no decide si el callejón está cerrado (4 linajes son pocos).
3. Juntar `origin/main`, `npm test`, `herramientas/huellas.mjs` aquí y con `--raiz` en un worktree de `origin/main`, y subir a `main`.

## Decisiones que no hay que rehacer

- Los criterios se reforzaron tras una revisión independiente, antes de tener datos. Los antiguos se siguen dando; mandan los reforzados.
- `largo-suma` no se corre: el hueco con `suma` ya no cambiaba al acabar `d10`.
- Con `suma`, dos copias no comparten letras y la fotosíntesis, la reproducción y las sustancias no pasan de 14.
