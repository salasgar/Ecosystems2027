# Traspaso: Ecosystems2027, experimento 29 (recursos que se agotan)

Actualizado: 2026-12-28 · Worktree `/Users/salasgar/Documents/git/Ecosystems2027/.claude/worktrees/experimento-29`, rama `experimento-29`.

## Objetivo

Ver si en un tablero igual en todas partes, con tres recursos que se agotan, la población se parte sola en varios oficios que conviven, y qué
ingredientes hacen falta. Característica 1 de `FILOSOFIA.md`.

## Estado actual

- **Hecho y comiteado en la rama:** mecanismo, tests, herramientas, tanda completa (21 series, 168 simulaciones, 28-12), análisis con los criterios fijados antes, ficha con resultados,
  hallazgos 29.1 a 29.5, ideas, descripción, gráficas y el color «Aptitudes para cada recurso» en el mapa de la app. `origin/main` (`4623f12`) está juntado.
- **Resultado:** tres oficios en equilibrio en 8 semillas de 8; sin que cada recurso se agote por su lado, los que escasean no vuelven.
- **Nada fusionado ni subido.** Falta la revisión de las conclusiones.

## Siguiente paso

1. Atender la revisión de las conclusiones.
2. Si `main` se ha movido, juntarlo, completar los parámetros (`herramientas/completar-parametros.mjs`), `npm test` y comprobar que con la regla apagada todo da lo mismo.
3. Fusionar y subir.

## Trampas

- Los datos crudos, con los mundos del final, están en `/tmp/eco-cola/exp29-crudos` y se borran al reiniciar. Las medidas están a salvo en `resultados/medidas.tar.gz`, y las simulaciones se repiten exactas con la misma semilla.
- La semilla 901 es la de los pilotos. No cuenta como resultado.
- La misma semilla en dos series no da mundos emparejados.
- Los criterios de `recursos-analisis.mjs` no se tocan. Lo añadido después va en `recursos-posterior.mjs`.
- `ponerRecursos` tiene que ir en `mundo.js` antes de recortar la energía con la capacidad.
