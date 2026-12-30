#!/bin/bash
# Series del experimento 23 (reproducción sexual en el cromosoma). Desde la raíz del repositorio:
#   bash experimentos/23-sexo-en-el-cromosoma/lanza.sh [hilos]
# Cada semilla deja su JSON en CRUDOS y no se repite si ya está: se puede cortar y volver a lanzar.
set -u
cd "$(dirname "$0")/../.." || exit 1
export PATH="/opt/homebrew/bin:$PATH"
HILOS="${1:-6}"
E=experimentos/23-sexo-en-el-cromosoma
CRUDOS="${CRUDOS:-/tmp/eco-cola/exp23-crudos}"
ESTADOS="${ESTADOS:-/tmp/eco-cola/exp23-estados}"
SEMILLAS="${SEMILLAS:-1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16}"
trap 'echo Cortado; exit 130' INT TERM

serie() {
  local n="$1"; shift
  nice -n 5 node herramientas/sexo-cromosoma.mjs --parametros "$E/parametros.json" --serie "$n" --salida "$CRUDOS" \
    --estados "$ESTADOS" --hilos "$HILOS" --semillas "$SEMILLAS" "$@" || echo "$n: ERROR"
}
CAMBIA="aniosAmbiente=1"
COMP="--siembra competencia --origen origen-no --anios 8 sexo=gen"

# 1. Desde cero, 40 años: sin sexo (y de aquí salen las poblaciones adaptadas) y con sexo.
serie origen-no --anios 40 --guardar 1 sexo=no
serie origen-siempre --anios 40 --guardar 1 sexo=siempre
# 2. Competencia entre el gen del sexo y el que no hace nada.
for amb in estable cambia; do
  [ $amb = cambia ] && A="$CAMBIA" || A="aniosAmbiente=0"
  serie comp-$amb-nulo $COMP sexo=no $A
  serie comp-$amb-cualquiera-0 $COMP $A
  for c in 0 50 100 200; do serie comp-$amb-dispuesta-$c $COMP parejaSexo=dispuesta costeSexo=$c $A; done
done
# 3. La misma población adaptada, con sexo y sin él, en un ambiente que cambia y en uno que no; y el
#    control sin mezcla (la cría lleva el cromosoma entero de uno de los dos).
for s in no siempre; do
  serie sigue-cambia-$s --siembra seguir --origen origen-no --anios 20 sexo=$s $CAMBIA
  serie sigue-estable-$s --siembra seguir --origen origen-no --anios 10 sexo=$s
done
serie sigue-cambia-entero --siembra seguir --origen origen-no --anios 20 sexo=siempre mezclaSexo=entero $CAMBIA
serie origen-entero --anios 40 sexo=siempre mezclaSexo=entero
for amb in estable cambia; do
  [ $amb = cambia ] && A="$CAMBIA" || A="aniosAmbiente=0"
  serie comp-$amb-entero-0 $COMP parejaSexo=dispuesta mezclaSexo=entero $A
done
# 4. Dos mitades del tablero en contacto: con los genes en los mismos sitios y en otros.
serie contacto-mismos --siembra contacto --origen origen-no --anios 8 sexo=siempre
serie contacto-girado --siembra contacto-girado --origen origen-no --anios 8 sexo=siempre
serie contacto-girado-sin-sexo --siembra contacto-girado --origen origen-no --anios 8 sexo=no
# 5. El gen del sexo desde cero, frente a la capacidad sin efecto.
serie cero-cualquiera --anios 20 sexo=gen
serie cero-dispuesta --anios 20 sexo=gen parejaSexo=dispuesta
# 6. Otro ritmo del ambiente (si queda tiempo).
R="aniosAmbiente=0.5"
serie comp-rapido-nulo $COMP sexo=no $R
serie comp-rapido-dispuesta-0 $COMP parejaSexo=dispuesta $R
serie comp-rapido-dispuesta-100 $COMP parejaSexo=dispuesta costeSexo=100 $R
for s in no siempre; do serie sigue-rapido-$s --siembra seguir --origen origen-no --anios 10 sexo=$s $R; done
