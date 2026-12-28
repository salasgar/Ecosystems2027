#!/bin/bash
# Vigilante del artículo «Callejones con puerta trasera», pedido por Juan Luis el 2026-12-27. Copia del de aviso-exp8.sh:
# va por la cola común y no simula nada. Cuando ninguna tanda de la réplica (exp8pt-principal, -2, -3…) ni de las
# comprobaciones del artículo (compB-N) tiene ya turno, deja la señal que espera la tarea 33 del reparto EXP, y el
# lanzador abre la sesión. Si le toca antes que a ellas, se vuelve a poner al final.
set -u
D="${D:-/tmp/eco-cola}"; AQUI="$(cd "$(dirname "$0")" && pwd)"
SENAL="${SENAL:-$AQUI/../../reparto-experimentos/salidas/articulo-tandas-acabadas.txt}"
TANDAS='(exp8pt-principal(-[0-9]+)?|compB-[0-9]+)'
if ls "$D/turnos" 2>/dev/null | grep -qE -- "-$TANDAS\$"; then
  sleep "${PAUSA:-60}"
  unset ECO_COLA_SUELTA
  exec ${COLA:-bash "$AQUI/cola.sh"} articulo-aviso 5 -- bash "$AQUI/aviso-articulo.sh"
fi
{ echo "Señal del $(date '+%Y-%m-%d %H:%M'): las tandas exp8pt-principal* y compB-* ya no están en la cola."
  echo "Cómo quedaron, según $D/registro.txt:"
  grep -E " $TANDAS( |:|\$)" "$D/registro.txt"; } > "$SENAL.parcial"
mv "$SENAL.parcial" "$SENAL"
