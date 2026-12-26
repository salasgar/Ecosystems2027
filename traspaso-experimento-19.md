# Traspaso — Ecosystems2027, experimento 19 (longitud del cromosoma)

Actualizado: 2026-12-26 · Sesiones previas en este experimento: 1

El traspaso general del proyecto es `traspaso-ecosystems2027.md`. Este archivo lleva solo el experimento 19,
que se trabaja en el worktree `/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-19`
(rama `experimento-19`).

## Objetivo

Responder a la pregunta de Juan Luis: si una mutación inserta o borra letras del cromosoma y cada letra cuesta
energía, ¿cuál es la longitud óptima en cada ecosistema?

## Estado actual

- **Hecho y publicado en `main`:** motor, app (mapa, gráfica y entrada en el selector), tests, 13 series de 40
  años con 6 semillas, ficha, descripción y hallazgos 19.1 a 19.5.
- **La pregunta queda a medias:** con cinco capacidades no aparece un óptimo único. Desde 20, 40 y 80 letras se
  llega a 38, 65 y 72, y las dos primeras seguían creciendo. Con solo fotosíntesis, la longitud seguía bajando.
- Los hallazgos están **sin revisar por Juan Luis**.
- No queda ninguna simulación de este experimento en marcha.

## Siguiente paso

Propuesto a Juan Luis, sin respuesta todavía: **corridas de 120 años de `base`, `desde-20`, `desde-80` y
`solo-luz`**, para ver si se juntan. Si dice que sí:

1. Añadir a `herramientas/series-longitud.sh` una forma de elegir series (hoy lanza las trece).
2. Lanzarlas con `ANIOS=120` y `SALIDA` en otra carpeta; si no, las salta porque ya existen los `.json`. A 40 años
   tardaron de 4 a 7 minutos cada una con 6 hilos: las cuatro, algo más de una hora. El tope por serie es de 40 minutos.
3. Juzgar con el mismo criterio de óptimo de la ficha, sin cambiarlo. `herramientas/comparar-longitud.mjs` acepta
   otra carpeta de resultados y otra de imágenes; el título de las barras dice «años 20 a 40» y habría que ajustarlo.

Después, por orden: `gratis` con más semillas y otra tasa de `mutacionLongitud` (ficha, «Lo que queda»).

Banda de modelo para retomar: MEDIO (Sonnet 5.6, esfuerzo Medio) — las corridas y el criterio ya están definidos.

## Decisiones tomadas

| Decisión | Por qué |
|---|---|
| La mutación de longitud es por letra, no por cromosoma | Si fuera por cromosoma, uno largo protegería a sus genes solo por ser largo |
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
