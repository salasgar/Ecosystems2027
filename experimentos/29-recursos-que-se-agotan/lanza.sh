#!/bin/bash
# Tanda del experimento 29 (recursos que se agotan). Desde la raíz del repositorio:
#   bash experimentos/29-recursos-que-se-agotan/lanza.sh [hilos]
# Las series y su orden están en series.json: si se acaba el tiempo, falta lo último.
# Cada simulación deja su JSON en CRUDOS y no se repite si ya está: se puede cortar y volver a lanzar.
# El informe se rehace al completarse cada serie.
#   TOPE   minutos: pasados estos no empieza ninguna simulación más (acaban las que estén en marcha)
#   HASTA  AAAAMMDDHHMM: 15 minutos antes de esa hora tampoco empieza ninguna
set -u
[ "${HASTA:-}" = 202612281330 ] && HASTA=202612301330 # la cola estuvo retenida el 27-12; hora límite ampliada por la coordinadora
cd "$(dirname "$0")/../.." || exit 1
export PATH="/opt/homebrew/bin:$PATH"
HILOS="${1:-6}"
E=experimentos/29-recursos-que-se-agotan
CRUDOS="${CRUDOS:-/tmp/eco-cola/exp29-crudos}"
TOPE="${TOPE:-105}"
if [ -n "${HASTA:-}" ]; then
  quedan=$(( ($(date -j -f %Y%m%d%H%M "$HASTA" +%s) - $(date +%s)) / 60 - 15 ))
  [ "$quedan" -lt "$TOPE" ] && TOPE=$quedan
  [ "$TOPE" -le 0 ] && { echo "Pasada la hora límite ($HASTA): no se empieza nada"; exit 0; }
fi
trap 'echo Cortado; exit 130' INT TERM
mkdir -p "$CRUDOS"
nice -n 5 node herramientas/recursos.mjs --parametros "$E/parametros.json" --plan "$E/series.json" --salida "$CRUDOS" \
  --informe "$E/resultados" --hilos "$HILOS" --tope "$TOPE" || echo "simulaciones: ERROR"
# Los JSON, en un solo archivo junto a la ficha (no va a git): /tmp se borra al reiniciar.
tar -czf "$E/crudos.tar.gz" -C "$CRUDOS" --exclude '*.eco' --exclude '*.tmp' . && ls -la "$E/crudos.tar.gz"
