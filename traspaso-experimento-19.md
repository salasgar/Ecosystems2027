# Traspaso — Ecosystems2027, experimento 19 (longitud del cromosoma)

Actualizado: 2026-12-26 · Sesiones previas en este experimento: 2

El traspaso general del proyecto es `traspaso-ecosystems2027.md`. Este archivo lleva solo el experimento 19,
que se trabaja en el worktree `/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-19`
(rama `experimento-19`).

## Objetivo

Responder a la pregunta de Juan Luis: si una mutación inserta o borra letras del cromosoma y cada letra cuesta
energía, ¿cuál es la longitud óptima en cada ecosistema?

## Estado actual

- **Hecho:** motor, app, tests, 13 series de 40 años y 4 de 120 (`base`, `desde-20`, `desde-80`, `solo-luz`),
  ficha, descripción y hallazgos 19.1 a 19.5, ya corregidos con las corridas largas.
- **Respuesta:** ni a 120 años hay un óptimo único (57, 71 y 84 letras desde 20, 40 y 80). La diferencia está
  en las letras de más. Con solo fotosíntesis la longitud sigue bajando, ya por debajo de los 17 de un gen.
- Los hallazgos están **sin revisar por Juan Luis**.
- No queda ninguna simulación de este experimento en marcha.

## Siguiente paso

**Hecho (2027-01-01):** las corridas con la regla nueva (`mutacionLongitudCiclo`) están analizadas y fusionadas en `main`
(ficha, «Resultados con la regla nueva», hallazgos 19.R1 a 19.R3). Queda por repetir con ella la longitud según el gasto (19.6).

Otras ideas, sin proponer todavía fecha (ficha, «Lo que queda»): ver por qué las tres series no se
juntan; `gratis` con más semillas; otra tasa de `mutacionLongitud`.

Banda de modelo: MEDIO (Sonnet 5.6, esfuerzo Medio) para las corridas; ALTO si se trata de diseñar una prueba de
por qué no se juntan.

## Decisiones tomadas

| Decisión | Por qué |
|---|---|
| La mutación de longitud es por individuo y ciclo, y cambia al organismo en vida (Juan Luis, 2026-12-26). La de por letra al nacer queda como «regla antigua» | Lo decidió Juan Luis; la antigua hace falta para repetir las corridas ya hechas |
| Mitad insertar y mitad borrar | Para que la mutación, por sí sola, no empuje la longitud media |
| Todo apagado por defecto y sin gastar azar | Los experimentos anteriores tienen que salir iguales número a número |
| El criterio de óptimo se fijó antes de las corridas | Para no elegirlo a la vista de los datos |
| `solo-luz-gratis` se añadió después | Faltaba el control de si es el gasto lo que acorta; está dicho en la ficha |

## Descartado — no volver a proponer

| Se descartó | Motivo |
|---|---|
| Decir que la longitud no depende del gasto | El control lo desmiente: con un solo gen, 43, 32 y 23 letras con gastos de 0, 0,01 y 0,02 |
| Comparar `poco-recambio` con la base a los mismos años | Tiene unas 3 veces menos generaciones; a igual número de generaciones salen casi iguales |

## Archivos

- `experimentos/19-longitud-del-cromosoma/EXPERIMENTO.md`: ficha con reglas, criterio, resultados y límites.
- `experimentos/19-longitud-del-cromosoma/resultados/`: datos por serie y `comparacion.txt`.
- `herramientas/longitud-cromosoma.mjs`: una serie. `herramientas/series-longitud.sh`: el lote.
- `herramientas/comparar-longitud.mjs`: tabla, veredicto y gráficas.
- `js/motor/cromosoma.js` y `tests/cromosoma-longitud.test.js`: la mutación, el gasto y sus pruebas.

## Contexto que no está en los archivos

- Otras sesiones trabajan en este repositorio y tienen lotes en espera: mirar `pgrep` antes de lanzar y no tocar sus
  procesos ni sus árboles.
- `node` está en `/opt/homebrew/bin`; la suite se pasa con `node --test`, sin carpeta.
- Un experimento terminado y con los tests en verde se sube a `main` sin preguntar, juntando antes `origin/main` y sin forzar.
