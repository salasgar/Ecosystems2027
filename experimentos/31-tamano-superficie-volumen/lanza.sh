#!/bin/bash
# Tanda del experimento 31. Desde la raíz del repositorio:
#   bash experimentos/31-tamano-superficie-volumen/lanza.sh [hilos] [segundos]
# Cada simulación deja su JSON en CRUDOS y no se repite si ya está: se puede cortar y volver a lanzar.
# No empieza simulaciones nuevas pasados esos segundos (5100 si no se dice) ni después de HASTA (AAAAMMDDhhmm).
# Va por bloques, de más a menos importante, y rehace el informe al acabar cada uno.
set -u
cd "$(dirname "$0")/../.." || exit 1
export PATH="/opt/homebrew/bin:$PATH"
HILOS="${1:-6}"
E=experimentos/31-tamano-superficie-volumen
export CRUDOS="${CRUDOS:-/tmp/eco-cola/exp31-crudos}"
export ANIOS="${ANIOS:-6}"
export HASTA="${HASTA:-202612281330}"
export FIN=$(( $(date +%s) + ${2:-5100} ))
mkdir -p "$CRUDOS"
trap 'echo Cortado; exit 130' INT TERM

for bloque in ${BLOQUES:-1 2 3 4}; do
  # Las semillas, por rondas: así, si se corta, todas las series del bloque quedan con las mismas.
  node -e 'import("./herramientas/tamano-series.mjs").then(({ SERIES }) => {
    const b = SERIES.filter((s) => s.bloque === Number(process.argv[1]));
    for (let k = 1; k <= Math.max(...b.map((s) => s.semillas)); k++) for (const s of b) if (k <= s.semillas) for (const ar of ["p", "g"]) console.log(s.nombre, ar, k);
  })' "$bloque" | xargs -n 3 -P "$HILOS" bash -c '
    [ -e "$CRUDOS/$0_$1_$2.json" ] && exit 0
    [ "$(date +%s)" -gt "$FIN" ] && exit 0
    [ "$(date +%Y%m%d%H%M)" -ge "$HASTA" ] && exit 0
    nice -n 5 node herramientas/tamano.mjs --serie "$0" --arranque "$1" --semilla "$2" --anios "$ANIOS" --salida "$CRUDOS" || echo "$0 $1 $2: ERROR"'
  echo "bloque $bloque: a los $((SECONDS / 60)) min"
  node herramientas/tamano-analisis.mjs "$CRUDOS" "$E/resultados" > /dev/null || echo "análisis: ERROR"
done
tar -czf "$E/crudos.tar.gz" -C "$CRUDOS" . && ls -la "$E/crudos.tar.gz" # no va a git: /tmp se borra al reiniciar
head -3 "$E/resultados/informe.txt"
