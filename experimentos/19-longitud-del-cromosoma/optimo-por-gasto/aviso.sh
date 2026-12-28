#!/bin/bash
# Espera a que acabe lanza.sh (o acaba.sh) y deja la señal que abre la tarea EXP 32 del lanzador. Tope: 48 horas.
cd "$(dirname "$0")" || exit 1
S=/Users/salasgar/Documents/git/Ecosystems2027/reparto-experimentos/salidas/exp19-optimo-acabado.txt
fin=$(( $(date +%s) + 172800 ))
while pgrep -f 'optimo-por-gasto/(lanza|acaba)\.sh' >/dev/null || pgrep -f 'node optimo\.mjs' >/dev/null; do [ "$(date +%s)" -gt "$fin" ] && break; sleep 30; done
mkdir -p "$(dirname "$S")"
{ echo "Acabado: $(date '+%Y-%m-%d %H:%M')"; echo "Hechas: $(ls resultados/*.json | wc -l | tr -d ' ') de 80"; tail -3 resultados/lanza.log; } > "$S.parcial" && mv "$S.parcial" "$S"
