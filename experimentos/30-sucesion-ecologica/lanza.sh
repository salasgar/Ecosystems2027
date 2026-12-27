#!/bin/bash
# Tanda del experimento 30 (sucesión en tierra nueva). Desde la raíz del repositorio:
#   bash experimentos/30-sucesion-ecologica/lanza.sh [hilos]
# Las series y su orden están en series.json: si se acaba el tiempo, falta lo último.
# Cada simulación deja su JSON en CRUDOS y no se repite si ya está: se puede cortar y volver a lanzar.
# El informe se rehace al completarse cada serie; una serie a medias no se analiza.
#   TOPE   minutos: pasados estos no empieza ninguna simulación más (acaban las que estén en marcha)
#   HASTA  AAAAMMDDHHMM: a partir de esa hora tampoco empieza ninguna
set -u
[ "${HASTA:-}" = 202612281330 ] && HASTA=202612301330 # la cola estuvo retenida el 27-12; hora límite ampliada por la coordinadora
cd "$(dirname "$0")/../.." || exit 1
export PATH="/opt/homebrew/bin:$PATH"
HILOS="${1:-6}"
E=experimentos/30-sucesion-ecologica
CRUDOS="${CRUDOS:-/tmp/eco-cola/exp30-crudos}"
TOPE="${TOPE:-88}"
if [ -n "${HASTA:-}" ]; then
  quedan=$(( ($(date -j -f %Y%m%d%H%M "$HASTA" +%s) - $(date +%s)) / 60 ))
  [ "$quedan" -lt "$TOPE" ] && TOPE=$quedan
  [ "$TOPE" -le 0 ] && { echo "Pasada la hora límite ($HASTA): no se empieza nada"; exit 0; }
fi
trap 'echo Cortado; exit 130' INT TERM
mkdir -p "$CRUDOS"
git rev-parse --short HEAD >> "$CRUDOS/commits.txt"
nice -n 5 node herramientas/sucesion.mjs --parametros "$E/parametros.json" --plan "${PLAN:-$E/series.json}" --salida "$CRUDOS" \
  --informe "${INFORME:-$E/resultados}" --hilos "$HILOS" --tope "$TOPE" || echo "simulaciones: ERROR"
# Los JSON, en un solo archivo junto a la ficha (no va a git): /tmp se borra al reiniciar.
[ -n "${PLAN:-}" ] || { tar -czf "$E/crudos.tar.gz" -C "$CRUDOS" --exclude '*.tmp' . && ls -la "$E/crudos.tar.gz"; }
