#!/bin/bash
# Corridas del experimento 18, por orden de importancia. Desde la raíz del repositorio:
#   bash experimentos/18-callejones/lanza.sh [HILOS] [BLOQUE …]
# Bloques: d10 largo d12 d14 azar tabla-1 tabla-2 tabla-5 (por defecto, todos) y, aparte, largo-suma.
# Cada bloque escribe su informe (.txt) y su serie (.csv) solo al acabar; los ya hechos se saltan,
# así que se puede cortar y repetir la misma orden.
set -u
C=experimentos/18-callejones; R=$C/resultados
HILOS=${1:-6}; [ $# -gt 0 ] && shift
[ $# -gt 0 ] || set -- d10 largo d12 d14 azar tabla-1 tabla-2 tabla-5
mkdir -p "$R"
bloque() { # nombre, argumentos de la herramienta
  local n=$1; shift
  [ -s "$R/$n.txt" ] && { echo "$n: ya estaba"; return; }
  local inicio; inicio=$(date +%s)
  echo "$(date '+%d-%m %H:%M:%S') empieza $n (commit $(git rev-parse --short HEAD))"
  nice -n 5 node herramientas/callejones.mjs --parametros $C/parametros.json --hilos "$HILOS" --anios 40 "$@" \
    --salida "$R/$n.csv.parcial" > "$R/$n.txt.parcial" || { echo "$n: ha fallado"; return 1; }
  mv "$R/$n.csv.parcial" "$R/$n.csv"; mv "$R/$n.txt.parcial" "$R/$n.txt"
  echo "$(date '+%d-%m %H:%M:%S') acaba $n · $(( ($(date +%s) - inicio) / 60 )) min"
}
for b in "$@"; do
  case $b in
    d10) bloque d10 --semillas 1,2,3,4,5,6,7,8,9,10;;
    d12|d14) bloque "$b" --distancia "${b#d}" --semillas 1,2,3,4,5,6;;
    azar) bloque azar --historias azar --semillas 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16 longitudCromosoma=68;;
    tabla-*) bloque "$b" --semillas 1,2,3,4 semillaCodigo="${b#tabla-}";;
    largo) bloque largo --reglas mejor --semillas 11,12,13,14,15,16,17,18,19,20 --anios 100;;
    largo-suma) bloque largo-suma --reglas suma --semillas 11,12,13,14 --anios 100;;
    *) echo "No hay bloque $b"; exit 1;;
  esac
done
