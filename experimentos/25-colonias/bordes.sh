#!/bin/bash
# Ampliación del experimento 25: ¿son los bordes del tablero los que hacen subir el apego en r8-ancla?
# Las mismas casillas en otra forma. Desde la raíz del repositorio:
#   bash experimentos/25-colonias/bordes.sh [hilos]
# Como lanza.sh, no repite la semilla que ya tenga su JSON. Carpeta propia, para no mezclarse con la tanda.
set -u
cd "$(dirname "$0")/../.." || exit 1
export PATH="/opt/homebrew/bin:$PATH"
HILOS="${1:-6}"
NODE="${NODE:-node}" # NODE=echo enseña las órdenes sin ejecutarlas
E=experimentos/25-colonias
CRUDOS="${CRUDOS:-/tmp/eco-cola/exp25-bordes}"
S=21,22,23,24,25,26 # semillas sin usar: de la 1 y la 2 ya se había visto una prueba corta
mkdir -p "$CRUDOS"
trap 'echo Cortado; exit 130' INT TERM

for forma in "128 16" "32 64"; do
  read -r columnas filas <<< "$forma"
  nice -n 5 "$NODE" herramientas/colonias.mjs --parametros "$E/parametros.json" --serie "r8-ancla-${columnas}x${filas}" --salida "$CRUDOS" \
    --hilos "$HILOS" --semillas "$S" --anios 30 --desde 0 radioCria=8 defensaUnida=no "columnas=$columnas" "filas=$filas" || echo "${columnas}x${filas}: ERROR"
done
"$NODE" herramientas/colonias-bordes.mjs "$CRUDOS" "$CRUDOS/bordes.txt"
