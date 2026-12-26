# Traspaso: Ecosystems2027, experimento 29 (recursos que se agotan)

Actualizado: 2026-12-26 · Worktree `/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-29`, rama `experimento-29`.

## Objetivo

Ver si en un tablero igual en todas partes, con tres recursos que se agotan, la población se parte sola en varios oficios que conviven, y qué
ingredientes hacen falta. Característica 1 de `FILOSOFIA.md`.

## Estado actual

- **Hecho y comiteado:** mecanismo (`js/motor/recursos.js`, apagado por defecto), tests (`tests/recursos.test.js`), herramientas
  (`herramientas/recursos.mjs`, `recursos-grupos.mjs`, `recursos-analisis.mjs`), ficha con preguntas, criterios y predicciones, plan de series y guion.
- **En la cola:** la tanda `exp29-principal`. Mientras no haya corrido no hay resultados. Se mira con
  `bash /Users/salasgar/Documents/git/Ecosystems2027/notas/jornada-2026-12-26/cola.sh --estado`; su salida va a `/tmp/eco-cola/salida-exp29-principal.txt`.
- **Nada fusionado ni subido.**

## Siguiente paso

1. Si hay una revisión del diseño, atenderla **antes** de que corra la tanda. El guion lee los archivos del worktree al arrancar: basta con cambiarlos y
   comitear, sin volver a encolar.
2. Al acabar la tanda: leer `experimentos/29-recursos-que-se-agotan/resultados/informe.md`. Si faltan series, se relanza el mismo guion y sigue donde estaba.
3. Resultados en la ficha, `HALLAZGOS.md`, `IDEAS.md`, `README.md`, descripción en la app y selector de `index.html`.
4. Juntar `origin/main`, `npm test`, huellas de los experimentos anteriores, fusionar y subir.

## Trampas

- Los datos crudos están en `/tmp/eco-cola/exp29-crudos` y se borran al reiniciar. El guion los empaqueta al acabar en `crudos.tar.gz`, junto a la ficha, fuera de git.
- La semilla 901 es la de los pilotos. No cuenta como resultado.
- Con s = 3 los generalistas del principio se mueren de hambre.
- La misma semilla en dos series no da mundos emparejados.
- Los criterios de `recursos-analisis.mjs` no se tocan después de ver los datos. Lo que se añada, marcado como posterior.
