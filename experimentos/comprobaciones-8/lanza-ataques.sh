#!/bin/bash
# Cuarta comprobación (8.26): uno y cuatro tipos de ataque, con semillas nuevas. Plan y criterios: PLAN.md
#
#   bash experimentos/comprobaciones-8/lanza-ataques.sh [hilos] [minutos]      (6 hilos y 112 minutos por defecto)
#
# Un proceso de un hilo por simulación, por orden de semilla. No se empieza ninguna que no fuera a acabar dentro de los
# minutos dados, ni pasada la hora límite (HASTA=AAAAMMDDhhmm). Reanudable: las terminadas se saltan.
# Sin simular nada: LISTA=1 bash …/lanza-ataques.sh   escribe lo que queda.
set -u
cd "$(dirname "$0")/../.." || exit 1
export PATH=/opt/homebrew/bin:$PATH
HILOS="${1:-6}"
export MINUTOS="${2:-112}"
export HASTA="${HASTA:-202612301330}"
export INICIO; INICIO=$(date +%s)
export E=experimentos/comprobaciones-8
export R="$E/resultados/ataques"
export P=experimentos/08-cromosoma-circular/capacidades/parametros.json
export TARDA="${TARDA:-25}"   # minutos que puede tardar una con el Mac cargado; libre, unos 12
mkdir -p "$R"

lista() {
  local s l t
  for s in 201 202 203 204 205 206 207 208; do for l in 150 300; do for t in 1 4; do echo "$l $t $s"; done; done; done
  for s in 209 210 211 212; do for l in 150 300; do echo "$l 4 $s"; done; done
}
una() {
  local l="$1" t="$2" s="$3"
  local f="$R/L$l-t$t-s$s" t0
  [ -s "$f.txt" ] && return 0
  t0=$(date +%s)
  if [ $(( t0 - INICIO + TARDA * 60 )) -gt $(( MINUTOS * 60 )) ]; then echo "L$l-t$t-s$s: no cabe, queda para otra tanda"; return 0; fi
  if [ "$(date -v+"${TARDA}"M +%Y%m%d%H%M)" -gt "$HASTA" ]; then echo "L$l-t$t-s$s: pasaría de la hora límite, no se empieza"; return 0; fi
  if node herramientas/cromosoma-capacidades.mjs --parametros "$P" --hilos 1 --semillas "$s" --anios 100 --cadaCsv 10 --detalle si --armas 1 \
      --salida "$f.csv.parcial" mutacionLetra=0.005 longitudCromosoma="$l" tiposAtaqueCromosoma="$t" > "$f.txt.parcial" 2> "$f.seguimiento"; then
    mv "$f.csv.parcial" "$f.csv" && mv "$f.txt.parcial" "$f.txt" && rm -f "$f.seguimiento"
    echo "$(date '+%d-%m %H:%M') L$l-t$t-s$s: $(( ($(date +%s) - t0) / 60 )) min"
  else
    echo "$(date '+%d-%m %H:%M') L$l-t$t-s$s: ERROR, ver $f.seguimiento"
  fi
}
export -f una

if [ -n "${LISTA:-}" ]; then lista | while read -r l t s; do [ -s "$R/L$l-t$t-s$s.txt" ] || echo "$l $t $s"; done; exit 0; fi
lista | tr '\n' '\0' | xargs -0 -n 1 -P "$HILOS" bash -c 'una $0'
node "$E/ataques.mjs" > "$R/informe.txt"
echo "Quedan $(LISTA=1 bash "$E/lanza-ataques.sh" | wc -l | tr -d ' ') simulaciones · $(( ($(date +%s) - INICIO) / 60 )) min"
