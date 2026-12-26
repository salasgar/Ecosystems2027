#!/bin/bash
# Tanda principal del experimento 21. Reanudable: lo que ya está en $CRUDOS no se repite.
#   bash experimentos/21-fosiles-de-transicion/lanza.sh [hilos]
set -u
cd "$(dirname "$0")/../.." || exit 1
HILOS=${1:-6}
CRUDOS=${CRUDOS:-/tmp/eco-exp21}
R=experimentos/21-fosiles-de-transicion/resultados
RAMAS=control:0:0,golpe:1.5:0,lenta:1.5:20,limite:2.4:20
echo "commit $(git rev-parse --short HEAD) · $(date '+%F %H:%M')" | tee -a "$R/registro.txt"
correr() { # nombre semillas [clave=valor …]
  local nombre=$1 semillas=$2; shift 2
  node herramientas/fosiles.mjs --parametros experimentos/21-fosiles-de-transicion/parametros.json \
    --salida "$CRUDOS" --nombre "$nombre" --semillas "$semillas" --anios 40 --ramas "$RAMAS" --hilos "$HILOS" "$@"
  echo "$nombre acabada · $(date '+%F %H:%M')" | tee -a "$R/registro.txt"
}
correr mediano 1,2,3,4,5,6,7,8,9,10,11,12
correr chico 1,2,3,4,5,6,7,8,9,10,11,12 columnas=32 filas=16
correr ataque 1,2,3,4,5,6 ataqueCromosoma=si
correr grande 1,2,3,4,5,6 columnas=128 filas=64
node herramientas/analizar-fosiles.mjs --entrada "$CRUDOS" --salida "$R" > "$R/resumen.txt"
