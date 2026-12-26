#!/bin/bash
# Espera a que no quede ninguna simulación en marcha en el Mac y entonces ejecuta una orden.
#
#   bash herramientas/esperar-mac-libre.sh ORDEN [ARGUMENTOS…]
#   bash herramientas/esperar-mac-libre.sh bash herramientas/series-tipos-ataque.sh 6
#
# Cuenta como simulación cualquier «node …herramientas/….mjs», de la sesión o del worktree que sea,
# menos los servidores. Tienen que pasar LIBRE segundos seguidos sin ninguna (600 por defecto), porque
# otras sesiones las encadenan y entre dos hay huecos. Si en MAXIMO segundos (12 horas) no se
# ha dado, acaba sin ejecutar nada y lo dice. No para ni toca las simulaciones ajenas.
set -u
LIBRE="${LIBRE:-600}"; MAXIMO="${MAXIMO:-43200}"; CADA="${CADA:-30}"
[ $# -gt 0 ] || { echo "Falta la orden que hay que ejecutar."; exit 2; }

enMarcha() { ps -axo command= | grep -E "$PATRON" | grep -vcE 'servidor|servir'; }
PATRON="${PATRON:-^([^ ]*/)?node .*herramientas/[^ ]*\.mjs}"

# Que el Mac no entre en reposo mientras dure esto, espera y orden incluidas. Con la tapa cerrada, sí.
caffeinate -i -w $$ &

inicio=$(date +%s); desde=$inicio; antes=-1
while :; do
  ahora=$(date +%s); n=$(enMarcha)
  if [ "$n" -ne "$antes" ]; then echo "$(date '+%d-%m %H:%M') simulaciones en marcha: $n"; antes=$n; fi
  [ "$n" -gt 0 ] && desde=$ahora
  if [ "$n" -eq 0 ] && [ $((ahora - desde)) -ge "$LIBRE" ]; then break; fi
  if [ $((ahora - inicio)) -ge "$MAXIMO" ]; then
    echo "$(date '+%d-%m %H:%M') se acabó la espera sin que quedara libre: NO se ha lanzado nada."; exit 3
  fi
  sleep "$CADA"
done
echo "$(date '+%d-%m %H:%M') Mac libre: empieza $*"
exec "$@"
