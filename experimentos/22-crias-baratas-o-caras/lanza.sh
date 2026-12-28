#!/bin/bash
# Tanda principal del experimento 22: 24 corridas de 120 años, 6 a la vez.
# Si salta el tope de tiempo, se relanza la misma orden (una corrida a medias empieza de cero).
# Se llama desde la raíz del repositorio, a través de la cola:
#   bash notas/jornada-2026-12-26/cola.sh exp22-principal 170 -- bash experimentos/22-crias-baratas-o-caras/lanza.sh
# Se puede repetir: las corridas ya terminadas se saltan.
set -u
export PATH=/opt/homebrew/bin:$PATH
E=experimentos/22-crias-baratas-o-caras
R=$E/resultados/corridas
mkdir -p $R /tmp/eco-cola
for cond in base sinest diacorto diacorto-sinest; do
  for s in 1 2 3 4 5 6; do echo "$cond $s"; done
done | xargs -n 2 -P 6 bash -c '
  case "$0" in
    base) extra="" ;;
    sinest) extra="inclinacion=0" ;;
    diacorto) extra="ciclosPorDia=10 diasPorAnio=3560" ;;
    diacorto-sinest) extra="ciclosPorDia=10 diasPorAnio=3560 inclinacion=0" ;;
  esac
  node herramientas/crias.mjs --parametros '"$E"'/parametros.json --semilla "$1" --anios 120 --ventana 30 \
    --salida '"$R"'/"$0"_s"$1".json columnas=64 $extra 2>> /tmp/eco-cola/exp22-principal-seguimiento.log
'
