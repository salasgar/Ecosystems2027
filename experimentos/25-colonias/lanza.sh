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
S=1,2,3,4,5,6 # las demás. Cada serie espera a la anterior: con 6 hilos, 8 semillas tardan lo mismo que 12
SIN_ATAQUE="frecuenciaAtaque=0 mortalidad=4.5e-4" # la muerte al azar pone el mismo recambio que ponían los ataques

serie cerca-neutro      $D radioCria=1 defensaUnida=no anclaUnida=no
serie lejos-defensa     $D
serie lejos-ancla       $D defensaUnida=no
serie lejos-sin-ataque  $D $SIN_ATAQUE
serie cerca-defensa     $D radioCria=1
serie cerca-ancla       $D radioCria=1 defensaUnida=no
# Hasta dónde aguanta: cada unido defiende solo con esa probabilidad.
serie lejos-def0.1      $S probDefensaUnida=0.1
serie lejos-def0.03     $S probDefensaUnida=0.03
serie lejos-def0.3      $S probDefensaUnida=0.3
serie cerca-sin-ataque  $S radioCria=1 $SIN_ATAQUE
serie lejos-desde1      $S apegoInicialMin=1 apegoInicialMax=1
serie lejos-ataque-bajo $S frecuenciaAtaque=0.005
serie lejos-ataque-alto $S frecuenciaAtaque=0.2
serie r8-ancla          $S radioCria=8 defensaUnida=no
serie r8-defensa        $S radioCria=8
serie lejos-sin-ancla   $S anclaUnida=no

analiza() { "$NODE" herramientas/colonias-analisis.mjs "$CRUDOS" "$E/resultados" > /dev/null || echo "análisis: ERROR"; }
for s in "${SERIES[@]}"; do
  # Pasados 105 minutos no se empieza otra serie: la cola mata la tanda a los 120, y tiene que quedar hecho el informe.
  [ $SECONDS -gt 6300 ] && { echo "Sin tiempo para $s y las siguientes"; break; }
  read -r nombre semillas resto <<< "$s"
  # shellcheck disable=SC2086
  nice -n 5 "$NODE" herramientas/colonias.mjs --parametros "$E/parametros.json" --serie "$nombre" --salida "$CRUDOS" \
    --hilos "$HILOS" --semillas "$semillas" --anios "$ANIOS" --desde 0 $resto || echo "$nombre: ERROR"
  analiza # tras cada serie, por si la tanda se corta
done

# Los JSON por semilla, en un solo archivo junto a la ficha (no va a git): /tmp se borra al reiniciar.
tar -czf "$E/crudos.tar.gz" -C "$CRUDOS" --exclude '*.eco' . && ls -la "$E/crudos.tar.gz"
