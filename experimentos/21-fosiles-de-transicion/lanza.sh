#!/bin/bash
# Tanda principal del experimento 21. Reanudable: lo que ya está en $CRUDOS no se repite.
# Analiza al acabar cada serie: si se corta, queda el resumen de lo hecho.
#   bash experimentos/21-fosiles-de-transicion/lanza.sh [hilos]
set -u
cd "$(dirname "$0")/../.." || exit 1
HILOS=${1:-6}
CRUDOS=${CRUDOS:-/tmp/eco-exp21}
R=experimentos/21-fosiles-de-transicion/resultados
TODAS=control:0:0,golpe:1.5:0,lenta:1.5:20,limite:2.4:20
DOS=control:0:0,limite:2.4:20
mkdir -p "$R"
echo "commit $(git rev-parse --short HEAD) · $(date '+%F %H:%M')" | tee -a "$R/registro.txt"
correr() { # nombre ramas semillas [clave=valor …]
  local nombre=$1 ramas=$2 semillas=$3; shift 3
  node herramientas/fosiles.mjs --parametros experimentos/21-fosiles-de-transicion/parametros.json \
    --salida "$CRUDOS" --nombre "$nombre" --semillas "$semillas" --anios 40 --ramas "$ramas" --hilos "$HILOS" "$@"
  echo "$nombre $semillas · código $? · $(date '+%F %H:%M')" | tee -a "$R/registro.txt"
  node herramientas/analizar-fosiles.mjs --entrada "$CRUDOS" --salida "$R" > "$R/resumen.txt"
}
correr mediano $TODAS 1,2,3,4,5,6,7,8,9,10,11,12
correr mediano $DOS 13,14,15,16,17,18,19,20,21,22,23,24
correr chico $TODAS 1,2,3,4,5,6,7,8,9,10,11,12 columnas=32 filas=16
correr chico $DOS 13,14,15,16,17,18,19,20,21,22,23,24 columnas=32 filas=16
correr grande $DOS 1,2,3,4,5,6 columnas=128 filas=64
correr ataque $TODAS 1,2,3,4,5,6 ataqueCromosoma=si
