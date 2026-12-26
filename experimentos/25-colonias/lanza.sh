#!/bin/bash
# Series del experimento 25 (colonias). Desde la raíz del repositorio:
#   bash experimentos/25-colonias/lanza.sh [hilos]
# Cada semilla deja su JSON en CRUDOS y no se repite si ya está: se puede cortar y volver a lanzar.
# El orden es el de importancia: si la tanda llega a su tope, falta lo último.
set -u
cd "$(dirname "$0")/../.." || exit 1
export PATH="/opt/homebrew/bin:$PATH"
HILOS="${1:-6}"
NODE="${NODE:-node}" # NODE=echo enseña las órdenes sin ejecutarlas
E=experimentos/25-colonias
CRUDOS="${CRUDOS:-/tmp/eco-cola/exp25-crudos}"
ANIOS=30
mkdir -p "$CRUDOS"; : > "$CRUDOS/previstas.txt"
trap 'echo Cortado; exit 130' INT TERM

SERIES=() # se apuntan todas antes de empezar, para que el análisis sepa cuáles faltan
serie() { SERIES+=("$*"); echo "$1 $(echo "$2" | tr ',' '\n' | grep -c .)" >> "$CRUDOS/previstas.txt"; }
D=1,2,3,4,5,6,7,8,9,10,11,12 # las que deciden
O=1,2,3,4,5,6,7,8
SIN_ATAQUE="frecuenciaAtaque=0 mortalidad=4.5e-4" # la muerte al azar pone el mismo recambio que ponían los ataques

serie cerca-neutro      $D radioCria=1 defensaUnida=no anclaUnida=no
serie lejos-defensa     $D
serie lejos-ancla       $D defensaUnida=no
serie lejos-sin-ataque  $D $SIN_ATAQUE
serie cerca-defensa     $D radioCria=1
serie cerca-sin-ataque  $O radioCria=1 $SIN_ATAQUE
serie cerca-ancla       $O radioCria=1 defensaUnida=no
serie lejos-desde1      $O apegoInicialMin=1 apegoInicialMax=1
serie lejos-ataque-bajo $O frecuenciaAtaque=0.005
serie lejos-ataque-alto $O frecuenciaAtaque=0.2
serie r8-ancla          $O radioCria=8 defensaUnida=no
serie r8-defensa        $O radioCria=8
serie lejos-sin-ancla   $O anclaUnida=no

for s in "${SERIES[@]}"; do
  read -r nombre semillas resto <<< "$s"
  # shellcheck disable=SC2086
  nice -n 5 "$NODE" herramientas/colonias.mjs --parametros "$E/parametros.json" --serie "$nombre" --salida "$CRUDOS" \
    --hilos "$HILOS" --semillas "$semillas" --anios "$ANIOS" --desde 20 $resto || echo "$nombre: ERROR"
done

"$NODE" herramientas/colonias-analisis.mjs "$CRUDOS" "$E/resultados" > /dev/null || echo "análisis: ERROR"
# Los JSON por semilla, en un solo archivo junto a la ficha (no va a git): /tmp se borra al reiniciar.
tar -czf "$E/crudos.tar.gz" -C "$CRUDOS" --exclude '*.eco' . && ls -la "$E/crudos.tar.gz"
