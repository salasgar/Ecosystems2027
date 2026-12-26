#!/bin/bash
# Completa lo que falte de lanza.sh, sin mirar la carga. SOLO desde la cola de simulaciones (notas/jornada-2026-12-26/cola.sh).
#   bash acaba.sh [procesos]
export PATH=/opt/homebrew/bin:$PATH; cd "$(dirname "$0")" || exit 1
una() {
  n=$1; s=$2; L=$3; shift 3; f="resultados/$n-L$L-s$s.json"
  [ -s "$f" ] || nice -n 10 perl -e 'alarm shift; exec @ARGV' 960 node optimo.mjs "$f" "$s" 8000 900 longitudCromosoma=$L "$@"
}
export -f una
eval "$(sed -n '/^lista() {/,/^}/p' lanza.sh)"   # la misma lista que lanza.sh (el bash de macOS no admite source <(…))
lista | xargs -P "${1:-4}" -L 1 bash -c 'una "$@"' _ >> resultados/lanza.log 2>&1
echo "FIN $(date '+%d-%m %H:%M') · $(ls resultados/*.json | wc -l) de 80" >> resultados/lanza.log
