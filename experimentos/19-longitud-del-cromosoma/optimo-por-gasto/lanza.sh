#!/bin/bash
# bash lanza.sh [procesos]   Salta las hechas. Prioridad baja y tope por simulación (15 min). No empieza ninguna si la carga llega a 5
# (el lanzador de sesiones se para con 6), si hay otra simulación de herramientas/ sin pausar, o pasada la hora HASTA (AAAAMMDDhhmm).
export PATH=/opt/homebrew/bin:$PATH; cd "$(dirname "$0")" || exit 1
export HASTA="${HASTA:-202612270745}"
una() {
  n=$1; s=$2; L=$3; shift 3; f="resultados/$n-L$L-s$s.json"
  [ -s "$f" ] && return
  while :; do
    [ "$(date +%Y%m%d%H%M)" -ge "$HASTA" ] && { echo "$f: sin hacer, pasada la hora"; return; }
    ocupado=$(ps -axo stat=,command= | grep -E '^[^T][^ ]* +([^ ]*/)?node .*herramientas/[^ ]*\.mjs' | grep -vc servi)
    [ "$ocupado" -eq 0 ] && sysctl -n vm.loadavg | tr , . | awk '{exit !($2 < 5)}' && break
    sleep 20
  done
  nice -n 10 perl -e 'alarm shift; exec @ARGV' 960 node optimo.mjs "$f" "$s" 8000 900 longitudCromosoma=$L "$@"
}
export -f una
lista() {
  for s in 1 2 3 4; do for L in 20 80; do
    for c in 0.01 0.0025 0.04 0.005 0.02 0.00125 0.08; do echo "c$c $s $L costeLetra=$c mutacionLongitud=0.02"; done
    echo "mu005 $s $L costeLetra=0.01 mutacionLongitud=0.005"
    echo "mu05 $s $L costeLetra=0.01 mutacionLongitud=0.05"
    echo "luz6 $s $L costeLetra=0.01 mutacionLongitud=0.02 ganancia=6"
  done; done
}
lista | xargs -P "${1:-2}" -L 1 bash -c 'una "$@"' _
echo "FIN $(date '+%d-%m %H:%M') · $(ls resultados/*.json | wc -l) de 80"
