#!/bin/bash
# Tandas del experimento 20, desde la raíz del repositorio:
#   bash experimentos/20-automatas-presa-depredador/lanza.sh [hilos]
# Unos 60 minutos con 6 hilos. Si se corta, la misma orden sigue por donde iba.
set -eu
H="${1:-6}"; R=experimentos/20-automatas-presa-depredador/resultados
for orden in barrido seleccion conway tamanos censo sensibilidad duracion ondas construir semillas; do
  echo "$(date '+%H:%M:%S') $orden"
  nice -n 10 node herramientas/automata.mjs "$orden" --carpeta "$R" --hilos "$H"
done
