#!/bin/bash
# Tanda del experimento 31. Desde la raíz del repositorio:
#   bash experimentos/31-tamano-superficie-volumen/lanza.sh [hilos] [segundos]
# Cada simulación deja su JSON en CRUDOS y no se repite si ya está: se puede cortar y volver a lanzar.
# No empieza simulaciones nuevas pasados esos segundos (4800 si no se dice) ni después de HASTA (AAAAMMDDhhmm).
# Va por bloques, de más a menos importante, y rehace el informe al acabar cada uno.
set -u
[ "${HASTA:-}" = 202612281330 ] && HASTA=202612301330 # la cola estuvo retenida el 27-12; hora límite ampliada por la coordinadora
cd "$(dirname "$0")/../.." || exit 1
export PATH="/opt/homebrew/bin:$PATH"
HILOS="${1:-6}"
E=experimentos/31-tamano-superficie-volumen
export CRUDOS="${CRUDOS:-/tmp/eco-cola/exp31-crudos}"
export ANIOS="${ANIOS:-6}"
export HASTA="${HASTA:-202612301330}"
export NODE="${NODE:-node}" # se cambia solo para ensayar la tanda sin simular
R="${RESULTADOS:-$E/resultados}"
export FIN=$(( $(date +%s) + ${2:-4800} ))
mkdir -p "$CRUDOS"
trap 'echo Cortado; exit 130' INT TERM

for bloque in ${BLOQUES:-1 2 3 4}; do
  # Las semillas, por rondas: así, si se corta, todas las series del bloque quedan con las mismas.
  "$NODE" herramientas/tamano-series.mjs --lista "$bloque" | xargs -n 3 -P "$HILOS" bash -c '
    [ -e "$CRUDOS/$0_$1_$2.json" ] && exit 0
    [ "$(date +%s)" -gt "$FIN" ] && exit 0
    [ "$(date +%Y%m%d%H%M)" -ge "$HASTA" ] && exit 0
    nice -n 5 "$NODE" herramientas/tamano.mjs --serie "$0" --arranque "$1" --semilla "$2" --anios "$ANIOS" --salida "$CRUDOS" || echo "$0 $1 $2: ERROR"'
  echo "bloque $bloque: a los $((SECONDS / 60)) min"
  "$NODE" herramientas/tamano-analisis.mjs "$CRUDOS" "$R" > /dev/null || echo "análisis: ERROR"
done
tar -czf "$R/../crudos.tar.gz" -C "$CRUDOS" . && ls -la "$R/../crudos.tar.gz" # no va a git: /tmp se borra al reiniciar
head -3 "$R/informe.txt"
