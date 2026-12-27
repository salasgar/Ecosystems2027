#!/bin/bash
# La tanda del experimento 32: 10 tablas × 4 mundos × 8 semillas = 320 simulaciones de 5 años.
# Se puede cortar y volver a lanzar: las que ya están en corridas.jsonl no se repiten.
#
#   bash experimentos/32-nutrientes-y-toxicos/lanza.sh        (desde la raíz del repositorio)
set -eu
D=experimentos/32-nutrientes-y-toxicos
mkdir -p $D/resultados
node herramientas/rutas-zonas.mjs --parametros $D/parametros.json --salida $D/resultados/corridas.jsonl \
  --tablas 23,60,87,168,203,2,8,14,71,81 --mundos completo,uniforme,nutrientes,toxico \
  --semillas 1,2,3,4,5,6,7,8 --anios 5 --hilos 6
node herramientas/rutas-zonas-informe.mjs $D/resultados/corridas.jsonl --detalle > $D/resultados/informe.md
