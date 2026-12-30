#!/bin/bash
# Envoltorio de la tanda exp19-por-ciclo-120 (pedida por otra sesión de Juan Luis; ver
# notas/pendiente-corridas-19-regla-nueva.md). Existe solo para que la orden encolada no lleve espacios
# dentro de un argumento: reordenar-cola.sh repone los turnos a partir del registro y los perdería.
# Se llama desde la raíz del worktree mutacion-longitud-por-ciclo.
X=experimentos/19-longitud-del-cromosoma
exec env PARAMETROS=parametros.json SALIDA=$X/resultados-por-ciclo-120 ANIOS=120 TOPE=7200 \
  SOLAS="base desde-20 desde-80 solo-luz" bash herramientas/series-longitud.sh 6
