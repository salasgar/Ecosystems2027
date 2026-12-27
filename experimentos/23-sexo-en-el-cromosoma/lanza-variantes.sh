#!/bin/bash
# Medida añadida DESPUÉS de la tanda principal del experimento 23: cuántas variantes buenas compiten a la vez
# (Cooper 2007) y si la pareja es peor que quien cría (Croucher 2016). Repite los primeros años de mundos de la
# tanda, que salen iguales número a número, guardando más cosas. Desde la raíz del repositorio:
#   bash experimentos/23-sexo-en-el-cromosoma/lanza-variantes.sh [hilos]
set -u
cd "$(dirname "$0")/../.." || exit 1
export PATH="/opt/homebrew/bin:$PATH"
E=experimentos/23-sexo-en-el-cromosoma
trap 'echo Cortado; exit 130' INT TERM
serie() {
  local n="$1"; shift
  nice -n 5 node herramientas/sexo-cromosoma.mjs --parametros "$E/parametros.json" --serie "$n" --variantes 1 \
    --salida "${CRUDOS:-/tmp/eco-cola/exp23-variantes}" --estados "${ESTADOS:-/tmp/eco-cola/exp23-estados}" \
    --hilos "${HILOS:-6}" --semillas 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16 "$@" || echo "$n: ERROR"
}
HILOS="${1:-6}"
SEGUIR="--siembra seguir --origen origen-no --anios 8 aniosAmbiente=1"
serie sigue-cambia-siempre $SEGUIR sexo=siempre
serie sigue-cambia-entero $SEGUIR sexo=siempre mezclaSexo=entero
serie sigue-cambia-no $SEGUIR sexo=no
serie origen-siempre --anios 10 sexo=siempre
serie origen-entero --anios 10 sexo=siempre mezclaSexo=entero
serie origen-no --anios 10 sexo=no
COMP="--siembra competencia --origen origen-no --anios 1 sexo=gen"
serie comp-estable-cualquiera-0 $COMP
serie comp-estable-dispuesta-0 $COMP parejaSexo=dispuesta
