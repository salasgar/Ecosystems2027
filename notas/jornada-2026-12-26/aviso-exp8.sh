#!/bin/bash
# Vigilante del experimento 8 (cortos y nutrientes), pedido por Juan Luis el 2026-12-27. Va por la cola común, detrás de
# exp8nut-principal y exp8cortos-principal, y no simula nada: cuando ninguna de las dos tiene ya turno (han acabado, se
# han cortado o han desaparecido), deja la señal que espera la tarea 31 del reparto EXP, y el lanzador abre la sesión.
# Si le toca antes que a ellas (por una reordenación), se vuelve a poner al final.
set -u
D="${D:-/tmp/eco-cola}"; AQUI="$(cd "$(dirname "$0")" && pwd)"
SENAL="${SENAL:-$AQUI/../../reparto-experimentos/salidas/exp8-tandas-acabadas.txt}"
if ls "$D/turnos" 2>/dev/null | grep -qE -- '-(exp8cortos|exp8nut)-principal$'; then
  sleep "${PAUSA:-60}"
  unset ECO_COLA_SUELTA
  exec ${COLA:-bash "$AQUI/cola.sh"} exp8-aviso 5 -- bash "$AQUI/aviso-exp8.sh"
fi
{ echo "Señal del $(date '+%Y-%m-%d %H:%M'): las tandas exp8cortos-principal y exp8nut-principal ya no están en la cola."
  echo "Cómo quedaron, según $D/registro.txt:"
  grep -E '(exp8cortos|exp8nut)-principal' "$D/registro.txt"; } > "$SENAL.parcial"
mv "$SENAL.parcial" "$SENAL"
